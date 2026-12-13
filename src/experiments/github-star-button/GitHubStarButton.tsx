import { motion, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useId, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import "./github-star-button.css";

export type GitHubStarButtonProps = {
  repositoryUrl: string;
  radius?: CSSProperties["borderRadius"];
};

const starPath = "M12 2.8 14.8 8.5 21.1 9.4 16.55 13.86 17.63 20.15 12 17.18 6.37 20.15 7.45 13.86 2.9 9.4 9.2 8.5Z";
const sectionHover = "transition-colors duration-180 ease-out hover:bg-white/[0.04] motion-reduce:transition-none";

function useMediaQuery(query: string) {
  const subscribe = useCallback((notify: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

const sparks = [
  { x: -13, y: -13, size: 3, delay: 0 },
  { x: 5, y: -17, size: 2, delay: 18 },
  { x: 15, y: -9, size: 4, delay: 36 },
  { x: 17, y: 5, size: 2, delay: 12 },
  { x: 9, y: 14, size: 2, delay: 28 },
  { x: -11, y: 13, size: 3, delay: 36 },
  { x: -16, y: 3, size: 2, delay: 20 },
];

type SparkStyle = CSSProperties & {
  "--spark-x": string;
  "--spark-y": string;
};

export function GitHubStarButton({ repositoryUrl, radius = 9999 }: GitHubStarButtonProps) {
  const [starred, setStarred] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const hoverless = useMediaQuery("(hover: none)");
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const expanded = hoverless || hovered || keyboardFocus;
  const reveal = useSpring(expanded ? 1 : 0, { stiffness: 300, damping: 32, mass: 0.85, restDelta: 0.001 });
  const width = useTransform(reveal, [0, 1], [102, 146]);
  const dividerOpacity = useTransform(reveal, [0.08, 0.78], [0, 1]);
  // Keep the icon transparent until its full outline fits within the widening pill.
  const starOpacity = useTransform(reveal, [0.73, 0.98], [0, 1]);
  const starSlide = useTransform(reveal, [0, 1], ["translateX(-5px)", "translateX(0px)"]);
  const gradient = useId();

  useEffect(() => {
    if (reduceMotion || hoverless) reveal.jump(expanded ? 1 : 0);
    else reveal.set(expanded ? 1 : 0);
  }, [expanded, hoverless, reduceMotion, reveal]);

  return (
    <div className="inline-block h-12 w-[146px] max-w-full align-middle">
      <motion.div
        style={{ borderRadius: radius, width }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
        }}
        className="relative isolate flex h-full max-w-full overflow-hidden
          bg-linear-to-b from-[#202021] to-[#181819] shadow-[0_5px_14px_#00000040]
          after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]
          after:shadow-[inset_0_0_0_1px_#ffffff09,inset_0_1px_0_#ffffff0b]"
      >
        <a
          href={repositoryUrl}
          target="_blank"
          rel="noreferrer"
          className={`relative z-10 inline-flex h-full w-[102px] shrink-0 items-center justify-end gap-2.5 pr-3
            whitespace-nowrap text-base font-medium tracking-[-0.025em] text-white
            focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-neutral-400 ${sectionHover}`}
        >
          {/* GitHub mark from Primer Octicons. */}
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-3.5 shrink-0">
            <path d="M8 0C3.58 0 0 3.64 0 8.13c0 3.59 2.29 6.63 5.47 7.7.4.07.55-.18.55-.39 0-.19-.01-.83-.01-1.51-2.01.38-2.53-.5-2.69-.96-.09-.23-.48-.96-.82-1.16-.28-.15-.68-.53-.01-.54.63-.01 1.08.59 1.23.83.72 1.23 1.87.88 2.33.67.07-.53.28-.88.51-1.08-1.78-.2-3.64-.91-3.64-4.02 0-.89.31-1.62.82-2.19-.08-.2-.36-1.03.08-2.15 0 0 .67-.22 2.2.84a7.38 7.38 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.07 2.2-.84 2.2-.84.44 1.12.16 1.95.08 2.15.51.57.82 1.29.82 2.19 0 3.12-1.87 3.82-3.65 4.02.29.25.54.73.54 1.5 0 1.08-.01 1.96-.01 2.23 0 .22.15.47.55.39A8.13 8.13 0 0 0 16 8.13C16 3.64 12.42 0 8 0Z" />
          </svg>
          GitHub
        </a>

        <button
          type="button"
          aria-label="Star repository (preview)"
          aria-pressed={starred}
          onClick={() => setStarred((value) => !value)}
          className={`relative grid h-full w-11 shrink-0 cursor-pointer place-items-center
            focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-neutral-400 ${sectionHover}`}
        >
          <motion.span
            aria-hidden="true"
            style={{ opacity: dividerOpacity }}
            className="pointer-events-none absolute top-1/2 left-0 z-10 h-5 w-px -translate-1/2 bg-white/[0.09]"
          />
          <motion.span
            aria-hidden="true"
            style={{ opacity: starOpacity, transform: starSlide }}
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 left-1/2 size-9 -translate-1/2 rounded-full
                bg-[radial-gradient(circle,#f3bb5740,transparent_70%)] transition-opacity duration-230
                ${starred ? "opacity-100" : "opacity-0"}`}
            />
            <span
              aria-hidden="true"
              className={`relative block size-5 ${starred ? "motion-safe:animate-[github-star-pop_280ms_cubic-bezier(.23,1,.32,1)]" : ""}`}
            >
              <svg viewBox="2 2 20 20" className="size-full overflow-visible">
                <defs>
                  <linearGradient id={gradient} x2="0" y2="1">
                    <stop stopColor="#ffe69c" />
                    <stop offset="1" stopColor="#f4be55" />
                  </linearGradient>
                </defs>
                <path
                  d={starPath}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  className={`text-white transition-opacity duration-180 ${starred ? "opacity-0" : "opacity-100"}`}
                />
                <g className={`transition-opacity duration-180 ${starred ? "opacity-100" : "opacity-0"}`}>
                  <path d={starPath} fill={`url(#${gradient})`} stroke="#f2c366" strokeWidth="1.6" strokeLinejoin="round" />
                </g>
                <g className={`transition-colors duration-180 ${starred ? "text-[#604014]" : "text-white/85"}`}>
                  <circle cx="9.6" cy="11.7" r="0.65" fill="currentColor" />
                  <circle cx="14.4" cy="11.7" r="0.65" fill="currentColor" />
                  <path d="M11 13.1q1 1.2 2 0" fill="none" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                </g>
              </svg>
            </span>
            {starred && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
                {sparks.map(({ x, y, size, delay }) => {
                  const style: SparkStyle = {
                    "--spark-x": `${x}px`,
                    "--spark-y": `${y}px`,
                    width: size,
                    height: size,
                    animationDelay: `${delay}ms`,
                  };

                  return (
                    <span
                      key={x}
                      style={style}
                      className="absolute top-1/2 left-1/2 animate-[github-star-spark_360ms_ease-out_both]
                        bg-[#ffe1a0] [clip-path:polygon(50%_0,62%_38%,100%_50%,62%_62%,50%_100%,38%_62%,0_50%,38%_38%)]"
                    />
                  );
                })}
              </span>
            )}
          </motion.span>
        </button>
      </motion.div>
    </div>
  );
}

export default function GitHubStarButtonDemo() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#131314] px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#ffffff15_1px,transparent_1.5px)] bg-size-[20px_20px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="relative">
        <GitHubStarButton repositoryUrl="https://github.com/im-pira/micro_ui" />
      </div>
    </main>
  );
}
