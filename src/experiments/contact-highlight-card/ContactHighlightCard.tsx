import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link2, Mail, User } from "lucide-react";
import "./contact-highlight-card.css";

type Part = "name" | "at" | "domain";
type Field = { key: string; label: string; parts: Part[]; icon: ReactNode };

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

const fields: Field[] = [
  { key: "name", label: "Name", parts: ["name"], icon: <User /> },
  { key: "website", label: "Website", parts: ["domain"], icon: <Link2 /> },
  { key: "email", label: "Email", parts: ["name", "at", "domain"], icon: <Mail /> },
  { key: "instagram", label: "Instagram", parts: ["at", "domain"], icon: <InstagramIcon /> },
];

export function ContactHighlightCard({ name = "alex", domain = "mailify.co" }: { name?: string; domain?: string }) {
  const [active, setActive] = useState<Field | null>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const previous = useRef<Field | null>(null);
  const parts = useRef<Record<Part, HTMLSpanElement | null>>({ name: null, at: null, domain: null });

  // Slide the dashed marker between fields; snap it into place when it was hidden.
  useLayoutEffect(() => {
    const was = previous.current;
    previous.current = active;
    const box = marker.current;
    const host = text.current;
    if (!active || !box || !host) return;

    const nodes = active.parts.map((part) => parts.current[part]).filter((node): node is HTMLSpanElement => !!node);
    const left = Math.min(...nodes.map((node) => node.offsetLeft));
    const right = Math.max(...nodes.map((node) => node.offsetLeft + node.offsetWidth));
    if (!was) {
      box.dataset.snap = "true";
      box.style.setProperty("--left", `${left}px`);
      box.style.setProperty("--width", `${right - left}px`);
      void box.offsetWidth;
      delete box.dataset.snap;
    } else {
      box.style.setProperty("--left", `${left}px`);
      box.style.setProperty("--width", `${right - left}px`);
    }
    if (label.current) label.current.textContent = active.label;
  }, [active]);

  const lit = (part: Part) => (active ? (active.parts.includes(part) ? "on" : "off") : undefined);

  return (
    <section className="chc" aria-label="Contact" data-active={active?.key}>
      <p className="chc__text" ref={text}>
        <span ref={(node) => { parts.current.name = node; }} data-lit={lit("name")}>{name}</span>
        <span ref={(node) => { parts.current.at = node; }} data-lit={lit("at")}>@</span>
        <span ref={(node) => { parts.current.domain = node; }} data-lit={lit("domain")}>{domain}</span>
        <span className="chc__marker" ref={marker} aria-hidden="true">
          <span className="chc__label" ref={label} />
        </span>
      </p>
      <div className="chc__icons" onPointerLeave={() => setActive(null)}>
        {fields.map((field) => (
          <button
            key={field.key}
            type="button"
            className="chc__icon"
            aria-label={field.label}
            data-state={active ? (active === field ? "on" : "off") : undefined}
            onPointerEnter={() => setActive(field)}
            onFocus={() => setActive(field)}
            onBlur={() => setActive(null)}
          >
            {field.icon}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function ContactHighlightCardDemo() {
  return (
    <main className="chc-stage">
      <ContactHighlightCard />
    </main>
  );
}
