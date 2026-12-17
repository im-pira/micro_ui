import { useEffect, useId, useRef, type PointerEvent } from "react";
import { clamp, intact, mix, paintTear, tornEdge, tugPose, type PaperPose, type TicketBounds } from "./paper-tear";
import "./tear-off-boarding-pass.css";

export type BoardingPassDetails = {
  origin: string;
  destination: string;
  flight: string;
  gate: string;
  boards: string;
  seat: string;
};

type ActivePull = {
  pointer: number;
  startX: number;
  startY: number;
  previousX: number;
  previousY: number;
  timestamp: number;
  vx: number;
  vy: number;
  tension: number;
  vertical: number;
  separated?: { pose: PaperPose; x: number; y: number };
};

const barcodeWidths = [3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 3, 2, 1, 2, 3];

export function TearOffBoardingPass({ details }: { details: BoardingPassDetails }) {
  const scene = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const stub = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bounds = useRef<TicketBounds>(null);
  const pose = useRef<PaperPose>(intact);
  const frame = useRef(0);
  const pull = useRef<ActivePull | null>(null);
  const dropping = useRef(false);
  const description = useId();

  function show(next: PaperPose) {
    pose.current = next;
    const part = stub.current;
    const wrapper = ticket.current;
    const layer = canvas.current;
    const box = bounds.current;
    if (!part || !wrapper || !layer || !box) return;

    part.style.transform = `translate3d(${next.x}px,${next.y}px,0) rotate(${next.angle}rad)`;
    part.style.clipPath = tornEdge(next.tear);
    part.style.opacity = String(next.opacity);
    wrapper.style.setProperty("--perforation-opacity", String(next.tear >= 1 ? 0 : next.opacity));
    wrapper.style.setProperty("--join-opacity", String(next.tear > .008 ? 0 : next.opacity));

    const context = layer.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, layer.clientWidth, layer.clientHeight);
    paintTear(context, next, box);
  }

  useEffect(() => {
    const layer = canvas.current;
    const wrapper = ticket.current;
    const stage = scene.current;
    const part = stub.current;
    if (!layer || !wrapper || !stage || !part) return;

    function resize() {
      if (!layer || !wrapper || !part) return;
      const rect = wrapper.getBoundingClientRect();
      const overlay = layer.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      layer.width = Math.max(1, Math.round(overlay.width * density));
      layer.height = Math.max(1, Math.round(overlay.height * density));
      layer.getContext("2d")?.setTransform(density, 0, 0, density, 0, 0);
      bounds.current = { x: rect.left - overlay.left, y: rect.top - overlay.top,
        width: rect.width, height: rect.height, seam: rect.width - Number.parseFloat(getComputedStyle(part).width) };
      show(pose.current);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    observer.observe(wrapper);
    resize();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  function animate(duration: number, render: (time: number) => void, complete?: () => void) {
    cancelAnimationFrame(frame.current);
    let start: number | undefined;
    function tick(now: number) {
      start ??= now;
      const elapsed = Math.min(duration, now - start);
      render(elapsed);
      if (elapsed < duration) frame.current = requestAnimationFrame(tick);
      else {
        frame.current = 0;
        complete?.();
      }
    }
    frame.current = requestAnimationFrame(tick);
  }

  function startPull(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || pull.current || dropping.current || !bounds.current) return;

    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const { clientX: x, clientY: y } = event;
    const previous = pose.current;
    pull.current = {
      pointer: event.pointerId, startX: x, startY: y, previousX: x, previousY: y,
      timestamp: event.timeStamp, vx: 0, vy: 0,
      tension: previous.tear * bounds.current.width * .32,
      vertical: (previous.y - bounds.current.height * .037 * previous.tear) / .29,
    };
    event.currentTarget.dataset.pulling = "true";
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePull(event: PointerEvent<HTMLButtonElement>) {
    const current = pull.current;
    const box = bounds.current;
    if (!current || current.pointer !== event.pointerId || !box) return;
    const { clientX: x, clientY: y } = event;
    const dt = Math.max(8, event.timeStamp - current.timestamp);
    current.vx = mix(current.vx, clamp((x - current.previousX) / dt, -2, 2), .65);
    current.vy = mix(current.vy, clamp((y - current.previousY) / dt, -2, 2), .65);
    current.previousX = x;
    current.previousY = y;
    current.timestamp = event.timeStamp;

    if (current.separated) {
      const released = current.separated;
      const dx = x - released.x;
      const dy = y - released.y;
      show({ ...released.pose, x: released.pose.x + dx, y: released.pose.y + dy,
        angle: clamp(released.pose.angle + dx / box.width * .24 + dy / box.height * .19, -.45, .94) });
      return;
    }

    const distance = x - current.startX;
    const vertical = clamp(current.vertical + y - current.startY, -box.height * .55, box.height * .68);
    const threshold = box.width * .32;
    const progress = clamp((distance + current.tension + Math.abs(vertical) * .24) / threshold);
    const next = tugPose(progress, vertical, box);
    if (progress >= 1) {
      const separated = { ...next, x: next.x + Math.max(0, distance + current.tension - threshold) * .45 };
      current.separated = { pose: separated, x, y };
      show(separated);
    } else {
      show(next);
    }
  }

  function drop(vx = 0, vy = 0) {
    const part = stub.current;
    const box = bounds.current;
    if (!part || !box) return;
    dropping.current = true;
    part.dataset.dropping = "true";
    const from = pose.current;

    function finish() {
      show(intact);
      dropping.current = false;
      if (part) delete part.dataset.dropping;
    }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show({ ...intact, tear: 1, opacity: 0 });
      animate(180, () => {}, finish);
      return;
    }

    animate(930, (time) => {
      if (time < 455) {
        const fall = time / 455;
        show({ tear: 1, x: from.x + vx * time * .35 - box.width * .085 * fall,
          y: from.y + Math.max(0, vy * time * .17) + box.height * 1.47 * fall * fall,
          angle: from.angle - fall * 1.03, opacity: 1 - clamp((time - 90) / 320) });
      } else {
        const resume = clamp((time - 640) / 290);
        const ease = 1 - Math.pow(1 - resume, 3);
        show({ ...intact, x: box.width * .038 * (1 - ease),
          y: box.height * .026 * (1 - ease), opacity: ease });
      }
    }, finish);
  }

  function finishPull(event: PointerEvent<HTMLButtonElement>) {
    const current = pull.current;
    if (!current || current.pointer !== event.pointerId) return;
    pull.current = null;
    delete event.currentTarget.dataset.pulling;
    if (current.separated) {
      const freshness = clamp(1 - (event.timeStamp - current.timestamp) / 115);
      drop(current.vx * freshness, current.vy * freshness);
      return;
    }

    const from = pose.current;
    if (from.tear === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(intact);
      return;
    }
    animate(355, (time) => {
      const t = time / 355;
      const spring = Math.exp(-6.4 * t) * Math.cos(t * 5.25) * (1 - t * t);
      show({ x: from.x * spring, y: from.y * spring, angle: from.angle * spring,
        tear: from.tear * clamp(spring), opacity: 1 });
    }, () => show(intact));
  }

  function keyboardTear() {
    const part = stub.current;
    const box = bounds.current;
    if (!part || !box || dropping.current || pull.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drop();
      return;
    }
    dropping.current = true;
    part.dataset.dropping = "true";
    animate(270, (time) => show(tugPose(time / 270, 0, box)), () => drop());
  }

  return (
    <div className="tear-pass" ref={scene}>
      <section className="tear-pass__ticket" ref={ticket} aria-label="Boarding pass">
        <div className="tear-pass__main">
          <p className="tear-pass__heading">Boarding pass</p>
          <p className="tear-pass__route" aria-label={`${details.origin} to ${details.destination}`}>
            <span>{details.origin}</span><span className="tear-pass__arrow" aria-hidden="true">→</span><span>{details.destination}</span>
          </p>
          <dl className="tear-pass__details">
            <div><dt>Flight</dt><dd>{details.flight}</dd></div>
            <div><dt>Gate</dt><dd>{details.gate}</dd></div>
            <div><dt>Boards</dt><dd>{details.boards}</dd></div>
          </dl>
        </div>
        <button
          className="tear-pass__stub"
          type="button"
          ref={stub}
          aria-label={`Tear off seat ${details.seat}`}
          aria-describedby={description}
          onPointerDown={startPull}
          onPointerMove={movePull}
          onPointerUp={finishPull}
          onPointerCancel={finishPull}
          onLostPointerCapture={finishPull}
          onClick={(event) => { if (event.detail === 0) keyboardTear(); }}
        >
          <span className="tear-pass__seat-label">Seat</span>
          <span className="tear-pass__seat">{details.seat}</span>
          <span className="tear-pass__barcode" aria-hidden="true">
            {barcodeWidths.map((width, index) => <span key={index} style={{ flexGrow: width }} />)}
          </span>
        </button>
        <div className="tear-pass__perforation" aria-hidden="true" />
      </section>
      <canvas className="tear-pass__fibers" ref={canvas} aria-hidden="true" />
      <p className="tear-pass__sr" id={description}>Pull the seat stub to the right. Press Enter or Space to tear it with the keyboard.</p>
    </div>
  );
}

const samplePass: BoardingPassDetails = { origin: "LIS", destination: "TYO", flight: "BN 218", gate: "12", boards: "09:45", seat: "4A" };

export default function TearOffBoardingPassDemo() {
  return <main><TearOffBoardingPass details={samplePass} /></main>;
}
