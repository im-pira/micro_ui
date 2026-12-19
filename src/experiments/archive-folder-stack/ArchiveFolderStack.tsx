import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import "./archive-folder-stack.css";

export type Folder = {
  id: string;
  label: string;
  color: string;
  ink?: string;
  code: string;
  note: string[];
  date: string;
  /** Tab column: 0 left, 1 middle, 2 right. Each level carries exactly one tab. */
  slot?: 0 | 1 | 2;
};

// Time the layout settles after a switch; hover changes are held until then so
// tabs sliding under a resting pointer cannot make the stack flicker.
const SETTLE_MS = 380;
const LEAVE_MS = 220;

const defaultFolders: Folder[] = [
  { id: "recordings", label: "Field Recordings", color: "#701751", code: "01A", date: "Jan 04, 1962", note: ["Tape reels, labelled by hand.", "Two of six reels survive."] },
  { id: "margins", label: "Margin Studies", color: "#ec6422", ink: "#1b1600", slot: 1, code: "07C", date: "Feb 19, 1962", note: ["Annotations found beside the", "printed text, later copied out."] },
  { id: "salt", label: "Salt Archive", color: "#d9302a", slot: 2, code: "12B", date: "Jun 21, 1964", note: ["Filed under coastal survey.", "Water damage along the spine,", "contents otherwise intact."] },
  { id: "hours", label: "Blue Hours", color: "#2c58e8", code: "12C", date: "Jun 23, 1964", note: ["Photographs taken before dawn.", "Sequence reconstructed from", "the negatives."] },
  { id: "maps", label: "Quiet Maps", color: "#ffdf1b", ink: "#1b1600", slot: 1, code: "16A", date: "Dec 13, 1965", note: ["Routes drawn without a legend.", "Place names read left to right.", "Author unknown."] },
  { id: "rose", label: "Rose Ledger", color: "#c3427f", slot: 2, code: "21E", date: "Aug 08, 1966", note: ["Accounts kept in two hands.", "The second begins mid-page."] },
  { id: "unsorted", label: "Unsorted", color: "#0e8a68", code: "15C", date: "Mar 18, 1966", note: ["Believed to be part of a", "larger set. No other", "parts located.", "", "Referent unknown.", "Source pending."] },
];

function Tab({ label }: { label: string }) {
  const gradient = useId();

  return (
    <>
      <svg className="afs__shape" viewBox="0 0 156 30" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop className="afs__tab-crown" />
            <stop className="afs__tab-seam" offset="1" />
          </linearGradient>
        </defs>
        <path d="M0 30C16 30 11 1 28 1H128C145 1 140 30 156 30Z" fill={`url(#${gradient})`} />
        <path className="afs__tab-edge" d="M7 27C16 20 15 1 28 1H128C141 1 140 20 149 27" />
      </svg>
      <span className="afs__label">{label}</span>
    </>
  );
}

export function ArchiveFolderStack({ folders = defaultFolders }: { folders?: Folder[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const stack = useRef<HTMLDivElement>(null);
  const openRef = useRef<string | null>(null);
  const locked = useRef(false);
  const pointer = useRef({ x: 0, y: 0 });
  const timers = useRef<{ settle?: number; leave?: number }>({});

  function choose(id: string | null) {
    openRef.current = id;
    setOpen(id);
  }

  function folderUnderPointer() {
    const { x, y } = pointer.current;
    const tab = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-folder]");
    return tab?.dataset.folder ?? null;
  }

  function switchTo(id: string) {
    if (id === openRef.current) return;
    choose(id);
    locked.current = true;
    window.clearTimeout(timers.current.settle);
    timers.current.settle = window.setTimeout(() => {
      locked.current = false;
      const under = folderUnderPointer();
      if (under && under !== openRef.current) switchTo(under);
    }, SETTLE_MS);
  }

  function hover(id: string) {
    window.clearTimeout(timers.current.leave);
    if (!locked.current) switchTo(id);
  }

  function leave() {
    window.clearTimeout(timers.current.leave);
    timers.current.leave = window.setTimeout(() => {
      locked.current = false;
      choose(null);
    }, LEAVE_MS);
  }

  useEffect(() => () => {
    window.clearTimeout(timers.current.settle);
    window.clearTimeout(timers.current.leave);
  }, []);

  return (
    <section
      className="afs"
      aria-label="Archive folders"
      style={{ "--n": folders.length } as CSSProperties}
      onPointerMove={(event) => { pointer.current = { x: event.clientX, y: event.clientY }; }}
      onPointerLeave={leave}
      onPointerEnter={() => window.clearTimeout(timers.current.leave)}
    >
      <div className="afs__stack" ref={stack}>
        {folders.map((folder, index) => {
          const last = index === folders.length - 1;
          const expanded = last || open === folder.id;
          return (
            <div
              key={folder.id}
              className="afs__card"
              data-open={open === folder.id || undefined}
              data-last={last || undefined}
              data-dark-ink={folder.ink ? true : undefined}
              style={{ "--c": folder.color, "--ink": folder.ink ?? "#fff" } as CSSProperties}
            >
              <div className="afs__body">
                <div className="afs__note" aria-hidden={!expanded}>
                  <span>{folder.code}</span>
                  <p>{folder.note.map((line, row) => <span key={row}>{line || "\u00a0"}</span>)}</p>
                  <time>{folder.date}</time>
                </div>
              </div>
              <button
                type="button"
                className="afs__tab"
                data-slot={folder.slot ?? 0}
                data-folder={folder.id}
                aria-expanded={expanded}
                onPointerEnter={() => hover(folder.id)}
                onFocus={() => { window.clearTimeout(timers.current.leave); choose(folder.id); }}
                onBlur={leave}
              >
                <Tab label={folder.label} />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function ArchiveFolderStackDemo() {
  return (
    <main className="afs-stage">
      <ArchiveFolderStack />
    </main>
  );
}
