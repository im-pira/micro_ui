import { useId, useLayoutEffect, useRef, useState } from "react";

import lighthouse from "./assets/lighthouse.jpg";
import cat from "./assets/cat.jpg";
import torii from "./assets/torii.jpg";
import "./photo-box.css";

export type PhotoPrint = {
  src: string;
  caption: string;
  captionLang?: string;
  description: string;
};

type PhotoBoxProps = {
  prints: readonly [PhotoPrint, PhotoPrint, PhotoPrint];
};

type Preview = {
  print: PhotoPrint;
  index: number;
  source: HTMLButtonElement;
  origin: ReturnType<typeof measurePrint>;
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const flightEasing = "cubic-bezier(.2,.8,.23,1)";
const liftDistance = 44;

function measurePrint(element: HTMLElement) {
  const bounds = element.getBoundingClientRect();
  const transform = new DOMMatrixReadOnly(getComputedStyle(element).transform);
  return {
    x: bounds.left + bounds.width / 2,
    y: bounds.top + bounds.height / 2,
    width: element.offsetWidth * Math.hypot(transform.a, transform.b),
    rotation: Math.atan2(transform.b, transform.a) * 180 / Math.PI,
  };
}

function sourceTransform(origin: ReturnType<typeof measurePrint>, destination: DOMRect) {
  const x = origin.x - destination.left - destination.width / 2;
  const y = origin.y - destination.top - destination.height / 2;
  return `translate(${x}px, ${y}px) rotate(${origin.rotation}deg) scale(${origin.width / destination.width})`;
}

function PrintFace({ print }: { print: PhotoPrint }) {
  return (
    <>
      <img src={print.src} alt="" draggable={false} />
      <span lang={print.captionLang}>{print.caption}</span>
    </>
  );
}

export function PhotoBox({ prints }: PhotoBoxProps) {
  const trayId = useId();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const sleeve = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const enlarged = useRef<HTMLButtonElement>(null);
  const figure = useRef<HTMLElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLElement>(null);
  const animations = useRef<Animation[]>([]);
  const closing = useRef(false);

  useLayoutEffect(() => {
    if (!preview || !dialog.current || !enlarged.current || !figure.current || !scrim.current || !caption.current) return;

    const modal = dialog.current;
    modal.showModal();
    enlarged.current.focus({ preventScroll: true });
    const photo = enlarged.current;
    const veil = scrim.current;
    const label = caption.current;
    const destination = figure.current.getBoundingClientRect();

    if (!matchMedia(reducedMotionQuery).matches) {
      const lifted = { ...preview.origin, y: preview.origin.y - liftDistance, rotation: 0 };
      animations.current = [
        photo.animate([
          { transform: sourceTransform(preview.origin, destination), offset: 0, easing: "ease-out" },
          { transform: sourceTransform(lifted, destination), offset: .25, easing: flightEasing },
          { transform: "none", offset: 1 },
        ], { duration: 420 }),
        veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 85, easing: "ease-out", fill: "backwards" }),
        label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 135, delay: 275, fill: "backwards" }),
      ];
    }

    return () => {
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      if (modal.open) modal.close();
    };
  }, [preview]);

  function dismissPreview() {
    if (!preview || !enlarged.current || !figure.current || !scrim.current || !caption.current || closing.current) return;

    function finish() {
      closing.current = false;
      setPreview(null);
    }

    if (matchMedia(reducedMotionQuery).matches) {
      finish();
      return;
    }

    closing.current = true;
    const photo = enlarged.current;
    const veil = scrim.current;
    const label = caption.current;
    const opening = animations.current[0]?.playState === "running";
    const transform = getComputedStyle(photo).transform;
    const veilOpacity = getComputedStyle(veil).opacity;
    const labelOpacity = getComputedStyle(label).opacity;
    animations.current.forEach((animation) => animation.cancel());

    const source = measurePrint(preview.source);
    const destination = figure.current.getBoundingClientRect();
    const landing = { transform: sourceTransform(source, destination) };
    const lifted = sourceTransform({ ...source, y: source.y - liftDistance, rotation: 0 }, destination);
    const returnFrames = opening
      ? [{ transform, easing: flightEasing }, landing]
      : [
          { transform, easing: "cubic-bezier(.52,.05,.27,1)" },
          { transform: lifted, offset: .70, easing: "ease-in-out" },
          landing,
        ];
    const duration = opening ? 225 : 370;
    const flight = photo.animate(returnFrames, { duration, fill: "forwards" });
    animations.current = [
      flight,
      veil.animate([{ opacity: veilOpacity }, { opacity: 0 }], { duration: Math.min(duration, 275), fill: "forwards" }),
      label.animate([{ opacity: labelOpacity }, { opacity: 0 }], { duration: 135, fill: "forwards" }),
    ];
    void flight.finished.then(finish, () => { closing.current = false; });
  }

  return (
    <section
      className="photo-box"
      aria-label="Photo Box"
      data-open={open || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && !preview) {
          setOpen(false);
          sleeve.current?.focus();
        }
      }}
    >
      <button
        className="photo-box__sleeve"
        type="button"
        ref={sleeve}
        aria-label={open ? "Close Photo Box" : "Open Photo Box"}
        aria-expanded={open}
        aria-controls={trayId}
        onClick={() => setOpen(!open)}
      >
        <span className="photo-box__wordmark" lang="ja">写真箱</span>
        <span className="photo-box__subtitle">Photo Box · {prints.length} prints</span>
      </button>

      <div className="photo-box__drawer">
        <div className="photo-box__prints" id={trayId} inert={!open}>
          {prints.map((print, index) => (
            <button
              className="photo-box__print photo-box__thumbnail"
              data-slot={index}
              data-selected={preview?.index === index || undefined}
              key={index}
              type="button"
              aria-label={`Enlarge print: ${print.description}`}
              onClick={(event) => {
                const source = event.currentTarget;
                setPreview({ print, index, source, origin: measurePrint(source) });
              }}
            >
              <PrintFace print={print} />
            </button>
          ))}
        </div>

        <div className="photo-box__lip" aria-hidden="true">
          <span>Prints · {prints.length}</span>
        </div>
        <button
          type="button"
          className="photo-box__tab"
          tabIndex={-1}
          aria-label={open ? "Close photo tray" : "Open photo tray"}
          aria-expanded={open}
          aria-controls={trayId}
          onClick={() => setOpen(!open)}
        />
      </div>

      <dialog
        className="photo-box__preview"
        aria-label={preview?.print.description}
        ref={dialog}
        onCancel={(event) => {
          event.preventDefault();
          dismissPreview();
        }}
      >
        {preview && (
          <>
            <div className="photo-box__scrim" ref={scrim} onClick={dismissPreview} />
            <figure className="photo-box__figure" ref={figure}>
              <button
                className="photo-box__print photo-box__enlarged"
                ref={enlarged}
                type="button"
                aria-label="Close print preview"
                onClick={dismissPreview}
              >
                <PrintFace print={preview.print} />
              </button>
              <figcaption ref={caption} lang={preview.print.captionLang}>{preview.print.caption}</figcaption>
            </figure>
          </>
        )}
      </dialog>
    </section>
  );
}

const demoPrints = [
  { src: lighthouse, caption: "夕暮れの海", captionLang: "ja", description: "A lighthouse over the sea at dusk" },
  { src: cat, caption: "ねこ", captionLang: "ja", description: "A ginger cat at a window" },
  { src: torii, caption: "旅", captionLang: "ja", description: "A red torii gate in the snow" },
] as const;

export default function PhotoBoxDemo() {
  return (
    <main className="photo-box-page">
      <div className="photo-box-stage">
        <PhotoBox prints={demoPrints} />
      </div>
    </main>
  );
}
