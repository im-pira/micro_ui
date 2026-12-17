import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

import newCraft from "./assets/new-craft.jpg";
import specimen from "./assets/specimen.jpg";
import lightUpperLeft from "./assets/craft-light-0.jpg";
import lightUpperRight from "./assets/craft-light-1.jpg";
import lightLowerLeft from "./assets/craft-light-2.jpg";
import lightLowerRight from "./assets/craft-light-3.jpg";
import "./stamp-gallery.css";

type Stamp = {
  id: string;
  name: string;
  artwork?: string;
  lighting?: readonly string[];
};

const collection: readonly [Stamp, Stamp, Stamp] = [
  { id: "specimen", name: "Specimen", artwork: specimen },
  { id: "kensho", name: "Kensho Technologies" },
  { id: "new-craft", name: "New Craft Society", artwork: newCraft,
    lighting: [lightUpperLeft, lightUpperRight, lightLowerLeft, lightLowerRight] },
];

type Preview = {
  stamp: Stamp;
  trigger: HTMLButtonElement;
  lighting: CSSProperties;
};

const lightAxes = ["--stamp-light-x", "--stamp-light-y", "--stamp-light-u", "--stamp-light-v"] as const;

function followPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
  const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
  const style = event.currentTarget.style;
  style.setProperty("--stamp-light-x", `${x * 100}%`);
  style.setProperty("--stamp-light-y", `${y * 100}%`);
  style.setProperty("--stamp-light-u", String(x));
  style.setProperty("--stamp-light-v", String(y));
  style.setProperty("--stamp-pitch", `${(.5 - y) * 9}deg`);
  style.setProperty("--stamp-yaw", `${(x - .5) * 11}deg`);
}

function resetPointer(event: PointerEvent<HTMLElement>) {
  for (const property of [...lightAxes, "--stamp-pitch", "--stamp-yaw"]) {
    event.currentTarget.style.removeProperty(property);
  }
}

function StampFace({ stamp }: { stamp: Stamp }) {
  return (
    <span className="stamp-gallery__face" data-art={stamp.id} aria-hidden="true">
      {stamp.artwork ? <img src={stamp.artwork} alt="" draggable={false} /> : (
        <span className="stamp-gallery__kensho">
          <span className="stamp-gallery__wordmark">Kensho<span>Technologies</span></span>
          <span className="stamp-gallery__figures"><span>05</span><span>2025</span></span>
          <span className="stamp-gallery__ring" />
          <span className="stamp-gallery__edition">08</span>
        </span>
      )}
      {stamp.lighting && (
        <span className="stamp-gallery__sampled-light">
          {stamp.lighting.map((source) => <img src={source} key={source} alt="" draggable={false} />)}
        </span>
      )}
      <span className="stamp-gallery__flecks" />
    </span>
  );
}

export function StampGallery() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const destination = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const motion = useRef<Animation[]>([]);
  const closing = useRef(false);
  const active = hovered ?? focused;

  useLayoutEffect(() => {
    const modal = dialog.current;
    const anchor = destination.current;
    const backdrop = veil.current;
    const instruction = hint.current;
    if (!preview || !modal || !anchor || !backdrop || !instruction) return;

    const source = preview.trigger.querySelector(".stamp-gallery__tilt");
    const from = preview.trigger.parentElement?.getBoundingClientRect();
    const rotation = new DOMMatrix(getComputedStyle(preview.trigger).transform);
    const tilt = source ? new DOMMatrix(getComputedStyle(source).transform) : new DOMMatrix();
    modal.showModal();
    modal.focus({ preventScroll: true });
    if (from && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const to = anchor.getBoundingClientRect();
      const pose = rotation.multiply(tilt);
      const startX = from.left + from.width / 2 - to.left - to.width / 2;
      const startY = from.top + from.height / 2 - to.top - to.height / 2;
      const start = `translate3d(${startX}px,${startY}px,0) ${pose} scale(${from.width / to.width})`;
      motion.current = [
        anchor.animate([{ transform: start }, { transform: "none" }], {
          duration: 410, easing: "cubic-bezier(.22,.74,.23,1)", fill: "both",
        }),
        backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 355, easing: "cubic-bezier(.22,.61,.36,1)", fill: "both",
        }),
        instruction.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 350, easing: "ease-out", fill: "both",
        }),
      ];
    }

    return () => {
      motion.current.forEach((animation) => animation.cancel());
      motion.current = [];
      closing.current = false;
      if (modal.open) modal.close();
      if (preview.trigger.isConnected) preview.trigger.focus({ preventScroll: true });
    };
  }, [preview]);

  function dismiss() {
    if (!preview || closing.current) return;
    closing.current = true;
    const [flight] = motion.current;
    if (!flight || flight.currentTime === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPreview(null);
      return;
    }

    for (const animation of motion.current) {
      const time = animation.currentTime;
      if (typeof time === "number" && time > 0) {
        animation.updatePlaybackRate(-1);
        animation.play();
      } else {
        animation.pause();
      }
    }

    void flight.finished.then(() => setPreview(null), () => {});
  }

  return (
    <main className="stamp-gallery" aria-label="Stamp Gallery">
      <div className="stamp-gallery__scene" data-inspecting={active ? true : undefined}>
        {collection.map((stamp, index) => (
          <div className="stamp-gallery__item" data-slot={index} data-active={active === stamp.id || undefined}
            data-source={preview?.stamp.id === stamp.id || undefined} key={stamp.id}>
            <button
              className="stamp-gallery__trigger"
              type="button"
              aria-label={`View ${stamp.name} stamp`}
              aria-haspopup="dialog"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" || event.pointerType === "pen") {
                  setHovered(stamp.id);
                  followPointer(event);
                }
              }}
              onPointerMove={followPointer}
              onPointerLeave={(event) => {
                setHovered((current) => current === stamp.id ? null : current);
                resetPointer(event);
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) setFocused(stamp.id);
              }}
              onBlur={() => setFocused(null)}
              onClick={(event) => {
                const trigger = event.currentTarget;
                const lighting = Object.fromEntries(lightAxes.map((axis) => [axis, trigger.style.getPropertyValue(axis)]));
                setPreview({ stamp, trigger, lighting });
              }}
            >
              <span className="stamp-gallery__tilt">
                <StampFace stamp={stamp} />
                <span className="stamp-gallery__tag" aria-hidden="true">{stamp.name}</span>
              </span>
            </button>
          </div>
        ))}
      </div>
      <dialog
        className="stamp-gallery__dialog"
        ref={dialog}
        aria-label={preview ? `${preview.stamp.name} stamp preview` : "Stamp preview"}
        aria-describedby="stamp-gallery-hint"
        onClick={dismiss}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
      >
        {preview && (
          <>
            <div className="stamp-gallery__veil" ref={veil} />
            <div className="stamp-gallery__destination" ref={destination}>
              <div className="stamp-gallery__preview-tilt" style={preview.lighting}
                onPointerMove={followPointer} onPointerLeave={resetPointer}>
                <StampFace stamp={preview.stamp} />
              </div>
            </div>
            <p className="stamp-gallery__hint" ref={hint} id="stamp-gallery-hint">Click anywhere or press Esc.</p>
          </>
        )}
      </dialog>
    </main>
  );
}

export default StampGallery;
