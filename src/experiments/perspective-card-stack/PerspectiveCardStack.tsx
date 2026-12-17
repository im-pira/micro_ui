import { useEffect, useLayoutEffect, useRef, useState } from "react";

import paperLamp from "./assets/paper-lamp.jpg";
import bluePavilion from "./assets/blue-pavilion.jpg";
import copperStairwell from "./assets/copper-stairwell.jpg";
import "./perspective-card-stack.css";

type PerspectiveCard = {
  id: string;
  image: string;
  label: string;
};

type PerspectiveCardStackProps = {
  cards: readonly [PerspectiveCard, PerspectiveCard, PerspectiveCard];
};

const motionDuration = 540;
const liftEnd = .51;
const restingLayers = [3, 2, 1] as const;

function useCardMotion(index: number, active: boolean) {
  const slot = useRef<HTMLDivElement>(null);
  const motion = useRef<Animation>(null);

  useLayoutEffect(() => {
    const element = slot.current;
    if (!element) return;

    const zIndex = restingLayers[index];
    const animation = element.animate([
      { "--perspective-rise": 0, "--perspective-forward": 0, zIndex, offset: 0, easing: "cubic-bezier(.22,.8,.25,1)" },
      { "--perspective-rise": 1, "--perspective-forward": 0, zIndex, offset: liftEnd },
      { "--perspective-rise": 1, "--perspective-forward": 0, zIndex: 6, offset: liftEnd + .01, easing: "cubic-bezier(.35,0,.28,1)" },
      { "--perspective-rise": 1, "--perspective-forward": 1, zIndex: 6, offset: 1 },
    ], { duration: motionDuration, fill: "both" });
    animation.pause();
    animation.currentTime = 0;
    animation.onfinish = () => {
      if (animation.playbackRate < 0) delete element.dataset.inMotion;
    };
    motion.current = animation;

    return () => {
      animation.cancel();
      motion.current = null;
      delete element.dataset.inMotion;
    };
  }, [index]);

  useLayoutEffect(() => {
    const element = slot.current;
    const animation = motion.current;
    if (!element || !animation) return;

    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const endpoint = active ? motionDuration : 0;

    function syncMotion() {
      if (!element || !animation) return;
      if (active) element.dataset.inMotion = "true";

      if (preference.matches || animation.currentTime === endpoint) {
        animation.pause();
        animation.currentTime = endpoint;
        if (!active) delete element.dataset.inMotion;
        return;
      }

      // Reverse the same timeline from its current position, including mid-lift exits.
      animation.updatePlaybackRate(active ? 1 : -1);
      animation.play();
    }

    syncMotion();
    preference.addEventListener("change", syncMotion);
    return () => preference.removeEventListener("change", syncMotion);
  }, [index, active]);

  return slot;
}

type StackCardProps = {
  card: PerspectiveCard;
  index: number;
  active: boolean;
  selected: boolean;
  onHover: (id: string, inside: boolean) => void;
  onFocus: (id: string | null) => void;
  onSelect: (id: string) => void;
};

function StackCard({ card, index, active, selected, onHover, onFocus, onSelect }: StackCardProps) {
  const slot = useCardMotion(index, active);

  return (
    <div className="perspective-stack__slot" data-slot={index} ref={slot}>
      <button
        className="perspective-stack__card"
        type="button"
        aria-pressed={selected}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" || event.pointerType === "pen") onHover(card.id, true);
        }}
        onPointerLeave={() => onHover(card.id, false)}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) onFocus(card.id);
        }}
        onBlur={() => onFocus(null)}
        onClick={() => onSelect(card.id)}
      >
        <span className="perspective-stack__face">
          <img className="perspective-stack__image" src={card.image} alt="" draggable={false} />
          <span className="perspective-stack__label">{card.label}</span>
        </span>
      </button>
    </div>
  );
}

export function PerspectiveCardStack({ cards }: PerspectiveCardStackProps) {
  const stack = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const activeId = hoveredId ?? focusedId ?? selectedId;

  useEffect(() => {
    if (selectedId === null) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !stack.current?.contains(event.target)) {
        setSelectedId(null);
      }
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [selectedId]);

  function handleHover(id: string, inside: boolean) {
    setHoveredId((current) => inside ? id : current === id ? null : current);
    if (inside) setSelectedId((current) => current === id ? current : null);
  }

  return (
    <section
      className="perspective-stack"
      aria-label="Perspective card stack"
      ref={stack}
      onKeyDown={(event) => {
        if (event.key === "Escape") setSelectedId(null);
      }}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") setHoveredId(null);
        setFocusedId(null);
        if (!(event.target instanceof Element) || !event.target.closest("button")) {
          setSelectedId(null);
        }
      }}
    >
      <div
        className="perspective-stack__interaction"
        data-expanded={selectedId !== null || undefined}
        onPointerLeave={(event) => {
          setHoveredId(null);
          if (event.pointerType === "mouse") setSelectedId(null);
        }}
      >
        {cards.map((card, index) => (
          <StackCard
            key={card.id}
            card={card}
            index={index}
            active={activeId === card.id}
            selected={selectedId === card.id}
            onHover={handleHover}
            onFocus={setFocusedId}
            onSelect={(id) => setSelectedId((current) => current === id ? null : id)}
          />
        ))}
      </div>
    </section>
  );
}

const backgrounds = [
  { id: "paper-lamp", image: paperLamp, label: "Paper Lamp" },
  { id: "blue-pavilion", image: bluePavilion, label: "Blue Pavilion" },
  { id: "copper-stairwell", image: copperStairwell, label: "Copper Stairwell" },
] as const;

export default function PerspectiveCardStackDemo() {
  return (
    <main className="perspective-stack-page">
      <PerspectiveCardStack cards={backgrounds} />
    </main>
  );
}
