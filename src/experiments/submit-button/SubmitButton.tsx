import { useEffect, useRef, useState } from "react";

import "./submit-button.css";

type Phase = "idle" | "loading" | "celebrating" | "success";

const phaseTiming = {
  loading: { duration: 2450, next: "celebrating" },
  celebrating: { duration: 280, next: "success" },
  success: { duration: 2900, next: "idle" },
} satisfies Record<Exclude<Phase, "idle">, { duration: number; next: Phase }>;

const palette = ["#f2a9bc", "#b7a6e9", "#93bce7", "#98cdb3", "#ecc67e", "#f1ad91"];
const particleCount = 54;

function Confetti() {
  const layer = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!layer.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const spread = Math.min(1, window.innerWidth / 520);
    const animations = Array.from(layer.current.children, (particle, index) => {
      const angle = (index + Math.random()) / particleCount * Math.PI * 2;
      const reach = 95 + Math.random() * 145;
      const x = Math.cos(angle) * reach * spread;
      const y = Math.sin(angle) * reach * 0.6 - 48;
      const fall = 95 + Math.random() * 95;
      const spin = (120 + Math.random() * 425) * (index % 2 ? 1 : -1);
      const tilt = 170 + Math.random() * 375;
      const size = 4 + Math.random() * 5;

      (particle as HTMLElement).style.width = `${size}px`;

      const frames = Array.from({ length: 21 }, (_, frame) => {
        const time = frame / 20;
        const travel = 1 - (1 - time) ** 3;
        const drift = Math.sin(time * Math.PI * 2) * 10 * time;
        return {
          transform: `translate3d(${x * travel + drift}px, ${y * travel + fall * time ** 2}px, 0)
            rotateZ(${index * 19 + spin * time}deg) rotateY(${tilt * time}deg)`,
          opacity: Math.min(1, time * 20, (1 - time) * 4),
        };
      });

      return particle.animate(frames, {
        duration: 1850 + Math.random() * 950,
        delay: Math.random() * 135,
        fill: "both",
      });
    });

    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  return (
    <span className="submit-confetti" aria-hidden="true" ref={layer}>
      {Array.from({ length: particleCount }, (_, index) => (
        <span key={index} style={{ backgroundColor: palette[index % palette.length] }} />
      ))}
    </span>
  );
}

export function SubmitButton() {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (phase === "idle") return;

    const { duration, next } = phaseTiming[phase];
    const timer = window.setTimeout(() => setPhase(next), duration);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const isCelebrating = phase === "celebrating" || phase === "success";

  return (
    <div className="submit-button-wrap" data-phase={phase}>
      {isCelebrating && <Confetti />}
      <button
        type="button"
        className="submit-button"
        aria-disabled={phase !== "idle"}
        onClick={() => setPhase((current) => current === "idle" ? "loading" : current)}
      >
        <span className="sr-only">Submit</span>
        <span className="submit-viewport" aria-hidden="true">
          <span className="submit-face submit-face-label">Submit</span>
          <span className="submit-face submit-face-loading">
            <i />
            <i />
            <i />
          </span>
          <span className="submit-face submit-face-success">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="m3.25 8.25 3.1 3.1 6.4-6.7" pathLength="1" />
            </svg>
            Success
          </span>
        </span>
      </button>
      <span className="sr-only" role="status">
        {phase === "loading" || phase === "celebrating" ? "Submitting…" : phase === "success" ? "Success" : ""}
      </span>
    </div>
  );
}

export default function SubmitButtonDemo() {
  return (
    <main className="submit-stage">
      <SubmitButton />
    </main>
  );
}
