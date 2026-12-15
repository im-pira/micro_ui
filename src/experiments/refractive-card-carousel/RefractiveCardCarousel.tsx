import { useEffect, useId, useRef, useState } from "react";

import { carouselCards } from "./cardArtwork";
import type { CarouselCard } from "./cardArtwork";
import { CarouselMotion, wrap } from "./carouselMotion";
import { createCarouselRenderer } from "./carouselRenderer";
import "./refractive-card-carousel.css";

export type { CarouselCard } from "./cardArtwork";

export type RefractiveCardCarouselProps = {
  cards?: readonly CarouselCard[];
  autoPlay?: boolean;
  /** Playback speed multiplier. */
  speed?: number;
  /** Lens strength between zero (flat edges) and one. */
  distortion?: number;
  className?: string;
  label?: string;
};

export function RefractiveCardCarousel({
  cards = carouselCards,
  autoPlay = true,
  speed = 1,
  distortion = 1,
  className = "",
  label = "Refractive card carousel",
}: RefractiveCardCarouselProps) {
  const keyboardHint = useId();
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const motionRef = useRef<CarouselMotion | null>(null);
  const wake = useRef<() => void>(() => {});
  const stepMotion = useRef<(direction: number, reduced: boolean) => void>(() => {});
  const [active, setActive] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const rotating = cards.length > 1 && (playing ?? (autoPlay && !reduced));
  const settings = useRef({ rotating, reduced, speed, distortion });

  useEffect(() => {
    settings.current = {
      rotating,
      reduced,
      speed: Number.isFinite(speed) ? Math.max(.1, speed) : 1,
      distortion: Number.isFinite(distortion) ? Math.max(0, Math.min(1, distortion)) : 1,
    };
    wake.current();
  }, [distortion, reduced, rotating, speed]);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!canvas.current || !stage.current || cards.length === 0) return;
    const element = canvas.current;
    const container = stage.current;

    const motion = motionRef.current ?? new CarouselMotion();
    motionRef.current = motion;
    let renderer = createCarouselRenderer(element, cards);
    setFallback(!renderer);
    let frame = 0;
    let lastActive = -1;
    let previous: number | undefined;
    let resolution = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);

    function draw() {
      const current = wrap(Math.round(motion.phase), cards.length);
      if (current !== lastActive) {
        lastActive = current;
        setActive(current);
      }
      renderer?.draw(motion.phase, settings.current.distortion);
    }

    function tick(now: number) {
      frame = 0;
      const { rotating, speed, reduced } = settings.current;
      const delta = previous === undefined ? 0 : (now - previous) / 1000;
      previous = now;
      motion.advance(delta, rotating, speed, reduced);
      draw();
      if (rotating || motion.moving) frame = requestAnimationFrame(tick);
    }

    function onVisibilityChange() {
      previous = undefined;
    }

    function resize() {
      const { clientWidth, clientHeight } = container;
      const ratio = Math.min(devicePixelRatio, 2);
      const width = Math.round(clientWidth * ratio);
      const height = Math.round(clientHeight * ratio);
      if (element.width !== width) element.width = width;
      if (element.height !== height) element.height = height;
      draw();
    }

    function onResolutionChange() {
      resolution.removeEventListener("change", onResolutionChange);
      resolution = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
      resolution.addEventListener("change", onResolutionChange);
      resize();
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      renderer = null;
      setFallback(true);
    }

    function onContextRestored() {
      renderer = createCarouselRenderer(element, cards);
      setFallback(!renderer);
      draw();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resolution.addEventListener("change", onResolutionChange);
    element.addEventListener("webglcontextlost", onContextLost);
    element.addEventListener("webglcontextrestored", onContextRestored);
    document.addEventListener("visibilitychange", onVisibilityChange);
    resize();
    stepMotion.current = (direction, immediate) => motion.step(direction, immediate);
    wake.current = () => {
      if (frame) return;
      previous = undefined;
      frame = requestAnimationFrame(tick);
    };
    wake.current();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resolution.removeEventListener("change", onResolutionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      wake.current = () => {};
      stepMotion.current = () => {};
      element.removeEventListener("webglcontextlost", onContextLost);
      element.removeEventListener("webglcontextrestored", onContextRestored);
      renderer?.dispose();
    };
  }, [cards]);

  function step(direction: number) {
    settings.current.rotating = false;
    setPlaying(false);
    stepMotion.current(direction, reduced);
    wake.current();
  }

  const current = cards[wrap(active, cards.length)];
  if (!current) return null;

  return (
    <section
      ref={stage}
      className={`refractive-carousel ${className}`.trim()}
      aria-label={label}
      aria-describedby={cards.length > 1 ? keyboardHint : undefined}
      tabIndex={cards.length > 1 ? 0 : undefined}
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (cards.length < 2) return;
        if (event.key === " ") {
          event.preventDefault();
          if (!event.repeat) setPlaying(!rotating);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <canvas ref={canvas} className="refractive-carousel__canvas" aria-hidden="true" />
      {fallback && (
        <div
          aria-hidden="true"
          className="refractive-carousel__fallback"
          style={{
            backgroundColor: current.palette.base,
            color: current.palette.ink,
            backgroundImage: current.palette.lights.map(({ x, y, radius, color }) =>
              `radial-gradient(circle at ${x * 100}% ${y * 100}%, ${color}, transparent ${radius * 100}%)`,
            ).reverse().join(","),
          }}
        >
          {current.value && <strong>{current.value}{current.suffix}</strong>}
          {current.title}
        </div>
      )}
      <span className="sr-only" aria-live={rotating ? "off" : "polite"}>
        {current.title} {current.value}{current.suffix} {current.footer}
      </span>
      {cards.length > 1 && (
        <span id={keyboardHint} className="sr-only">
          Use the left and right arrow keys to change cards. Press Space to pause or resume.
        </span>
      )}
    </section>
  );
}

export default function RefractiveCardCarouselDemo() {
  return (
    <main className="refractive-carousel-stage">
      <RefractiveCardCarousel />
    </main>
  );
}
