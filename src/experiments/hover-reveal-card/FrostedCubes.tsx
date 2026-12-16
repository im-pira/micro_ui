import type { CSSProperties } from "react";

import "./frosted-cubes.css";

const glassGridSize = 6;
const glassLoopSeconds = 14;

const tiles = Array.from({ length: glassGridSize ** 2 }, (_, index) => (
  <span key={index} className="frosted-cubes__tile" />
));

const artworkStyle = {
  "--glass-grid-size": glassGridSize,
  "--glass-loop-duration": `${glassLoopSeconds}s`,
} as CSSProperties;

export function FrostedCubes({ paused = false }: { paused?: boolean }) {
  return (
    <span className="frosted-cubes" style={artworkStyle} data-paused={paused || undefined} aria-hidden="true">
      <span className="frosted-cubes__light">
        <span className="frosted-cubes__cloud frosted-cubes__cloud--coral" />
        <span className="frosted-cubes__cloud frosted-cubes__cloud--rose" />
        <span className="frosted-cubes__cloud frosted-cubes__cloud--gold" />
      </span>
      <span className="frosted-cubes__grid">{tiles}</span>
    </span>
  );
}
