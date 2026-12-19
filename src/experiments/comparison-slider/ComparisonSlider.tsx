import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import comparisonSliderAsset from "./assets/comparison-slider.png";

export default function ComparisonSlider() {
  // Position is the percentage of the image showing the grayscale version.
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  const input = useRef<HTMLInputElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    startX: number;
    offset: number;
    waitingForTouch: boolean;
  } | null>(null);

  function moveDivider(event: PointerEvent<HTMLDivElement>, offset: number) {
    const { left, right, width } = event.currentTarget.getBoundingClientRect();
    if (width <= 0) return;

    // The pointer can still reach either endpoint when the grip is held off-center.
    const x = event.clientX <= left || event.clientX >= right
      ? event.clientX
      : event.clientX - offset;
    setPosition(Math.min(100, Math.max(0, ((x - left) / width) * 100)));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;

    event.preventDefault();
    const bounds = handle.current?.getBoundingClientRect();
    const onHandle = bounds && event.clientX >= bounds.left && event.clientX <= bounds.right
      && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
    const track = event.currentTarget.getBoundingClientRect();
    const offset = onHandle ? event.clientX - (track.left + track.width * position / 100) : 0;
    const waitingForTouch = event.pointerType === "touch";

    drag.current = { startX: event.clientX, offset, waitingForTouch };
    input.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    if (!onHandle && !waitingForTouch) moveDivider(event, 0);
  }

  function trackDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    if (gesture.waitingForTouch && Math.abs(event.clientX - gesture.startX) < 5) return;

    gesture.waitingForTouch = false;
    moveDivider(event, gesture.offset);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (gesture && event.currentTarget.hasPointerCapture(event.pointerId)) {
      moveDivider(event, gesture.offset);
    }
  }

  const viewButton =
    "absolute top-4 z-40 cursor-pointer rounded-full border border-white/25 bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xl hover:bg-black/75 aria-pressed:border-white/80 aria-pressed:bg-white aria-pressed:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out";

  return (
    <main className="grid min-h-svh place-items-center bg-[#f3f0e9] p-4 sm:p-6">
      <div className="w-full max-w-[360px] rounded-[28px] border border-black/10 bg-[linear-gradient(180deg,#fff_0%,#f8f8f6_100%)] p-[10px] ring-1 ring-white/80 shadow-[0_2px_3px_rgba(0,0,0,.08),0_8px_18px_rgba(0,0,0,.10),0_24px_50px_rgba(0,0,0,.16),0_48px_100px_-24px_rgba(0,0,0,.30)]">
        <div
          className="group relative isolate aspect-[4/5] overflow-hidden rounded-[20px] border border-black/15 bg-neutral-200"
          style={{ "--comparison-position": `${position}%` } as CSSProperties}
        >
          <img
            src={comparisonSliderAsset}
            alt="Crocheted flower bouquet"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover grayscale"
          />

          <img
            src={comparisonSliderAsset}
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{ clipPath: "inset(0 0 0 var(--comparison-position))" }}
          />

          <button
            type="button"
            className={`${viewButton} left-4`}
            aria-label="Show Before image"
            aria-pressed={position === 100}
            onClick={() => setPosition(100)}
          >
            Before
          </button>
          <button
            type="button"
            className={`${viewButton} right-4`}
            aria-label="Show After image"
            aria-pressed={position === 0}
            onClick={() => setPosition(0)}
          >
            After
          </button>

          <input
            ref={input}
            type="range"
            min="0"
            max="100"
            value={Math.round(position)}
            onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
            aria-label="Compare grayscale and color"
            aria-valuetext={`${Math.round(position)}% before, ${100 - Math.round(position)}% after`}
            className="peer pointer-events-none absolute inset-0 h-full w-full opacity-0"
          />
          <div
            aria-hidden="true"
            data-comparison-track
            onPointerDown={startDrag}
            onPointerMove={trackDrag}
            onPointerUp={finishDrag}
            onLostPointerCapture={() => {
              drag.current = null;
              setDragging(false);
            }}
            className={`absolute inset-0 z-30 touch-pan-y ${dragging ? "cursor-grabbing" : "cursor-ew-resize"}`}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2 bg-white/85 shadow-[0_0_4px_#0005]"
            style={{ left: "var(--comparison-position)" }}
          />
          <div
            ref={handle}
            data-comparison-handle
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 z-20 grid h-9 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-neutral-700 shadow-[0_2px_6px_#0002] peer-focus-visible:bg-sky-100 peer-focus-visible:text-sky-900 motion-safe:transition-[scale,background-color] motion-safe:duration-150 motion-safe:ease-out ${dragging ? "motion-safe:scale-95" : "pointer-fine:group-hover:bg-neutral-50"}`}
            style={{ left: "clamp(24px, var(--comparison-position), calc(100% - 24px))" }}
          >
            <svg
              viewBox="0 0 24 20"
              className="h-5 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 6-4 4 4 4m6-8 4 4-4 4" />
            </svg>
          </div>
        </div>

        <div className="flex items-center justify-between px-3 pb-2 pt-4">
          <p className="font-mono text-[13px] font-normal uppercase tracking-[0.14em] text-neutral-900">
            Image
          </p>

          <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-500">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="size-3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m7 6-4 4 4 4" />
              <path d="m13 6 4 4-4 4" />
            </svg>
            Drag to compare
          </div>
        </div>
      </div>
    </main>
  );
}
