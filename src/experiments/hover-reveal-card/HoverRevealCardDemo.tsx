import { useState, useSyncExternalStore } from "react";

import { experiments } from "../experiments";
import { FrostedCubes } from "./FrostedCubes";
import { HoverRevealCard } from "./HoverRevealCard";

const libraryMeasurements = [
  { label: "Experiments", value: String(experiments.length) },
  { label: "Categories", value: String(new Set(experiments.map(({ category }) => category)).size) },
];

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(motionQuery).matches;
}

export default function HoverRevealCardDemo() {
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => true);

  return (
    <main className="hover-reveal-stage">
      <HoverRevealCard
        cover={{ artwork: <FrostedCubes paused={paused} />, alt: "Frosted glass cubes lit by a coral and gold gradient" }}
        title="Experiment Library"
        titleTo="/"
        measurements={libraryMeasurements}
        action={reducedMotion ? undefined : {
          label: paused ? "Resume colors" : "Pause colors",
          onSelect: () => setPaused((current) => !current),
        }}
      />
    </main>
  );
}
