import { Ellipsis } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import "./hover-reveal-card.css";

export type HoverRevealCardProps = {
  cover: ({ src: string } | { artwork: ReactNode }) & { alt: string };
  title: string;
  titleTo?: string;
  measurements: readonly { label: string; value: string }[];
  action?: { label: string; onSelect: () => void };
  className?: string;
};

export function HoverRevealCard({
  cover,
  title,
  titleTo,
  measurements,
  action,
  className = "",
}: HoverRevealCardProps) {
  const panelId = useId();
  const contourFilterId = `${panelId}-contour`;
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const menuTrigger = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [panelFocused, setPanelFocused] = useState(false);
  const revealed = expanded || panelFocused || (hovered && !dismissed);

  function hideDetails() {
    if (menu.current) menu.current.open = false;
    setExpanded(false);
    setDismissed(true);
    setPanelFocused(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <article
      className={`hover-reveal-card ${className}`.trim()}
      data-revealed={revealed ? "" : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        setDismissed(false);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        setHovered(false);
        if (expanded || panelFocused) return;
        if (menu.current) menu.current.open = false;
        if (panel.current?.contains(document.activeElement)) {
          trigger.current?.focus({ preventScroll: true });
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && menu.current) menu.current.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !revealed) return;
        event.preventDefault();
        event.stopPropagation();
        if (menu.current?.open) {
          menu.current.open = false;
          menuTrigger.current?.focus({ preventScroll: true });
        } else {
          hideDetails();
        }
      }}
    >
      <div className="hover-reveal-card__viewport">
        <button
          className="hover-reveal-card__cover"
          type="button"
          ref={trigger}
          aria-label={`${revealed ? "Hide" : "Show"} details for ${title}`}
          aria-description={cover.alt}
          aria-controls={panelId}
          aria-expanded={revealed}
          onClick={() => {
            if (revealed) hideDetails();
            else setExpanded(true);
          }}
        >
          {"src" in cover
            ? <img src={cover.src} alt="" draggable={false} />
            : <span className="hover-reveal-card__artwork" aria-hidden="true">{cover.artwork}</span>}
        </button>

        <div
          ref={panel}
          id={panelId}
          className="hover-reveal-card__panel"
          inert={!revealed}
          onFocus={(event) => setPanelFocused(event.target.matches(":focus-visible"))}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPanelFocused(false);
          }}
        >
          <svg className="hover-reveal-card__filter" aria-hidden="true" width="0" height="0">
            <defs>
              <filter id={contourFilterId} x="-10%" y="-70%" width="120%" height="190%" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" />
                <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" result="bridge" />
                <feComposite in="SourceGraphic" in2="bridge" operator="over" />
              </filter>
            </defs>
          </svg>
          <div
            className="hover-reveal-card__edge"
            style={{ filter: `url("#${contourFilterId}")` }}
            aria-hidden="true"
          >
            <svg className="hover-reveal-card__contour" viewBox="0 0 320 44" preserveAspectRatio="none">
              <path d="M0 44V17C0 7 7 0 17 0H232C247 0 252 4 257 14C263 25 272 28 285 28H303C313 28 320 35 320 44Z" />
            </svg>
            <span className="hover-reveal-card__menu-surface" />
          </div>

          <details className="hover-reveal-card__menu" ref={menu}>
            <summary ref={menuTrigger} aria-label="Card options">
              <Ellipsis size={17} strokeWidth={2.25} aria-hidden="true" />
            </summary>
            <div className="hover-reveal-card__menu-items">
              {action && (
                <button type="button" onClick={() => {
                  if (menu.current) menu.current.open = false;
                  menuTrigger.current?.focus({ preventScroll: true });
                  action.onSelect();
                }}>
                  {action.label}
                </button>
              )}
              <button type="button" onClick={hideDetails}>Hide details</button>
            </div>
          </details>

          <div className="hover-reveal-card__info">
            <h2>{titleTo ? <Link to={titleTo}>{title}</Link> : title}</h2>
            {measurements.length > 0 && (
              <dl className="hover-reveal-card__measurements">
                {measurements.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
