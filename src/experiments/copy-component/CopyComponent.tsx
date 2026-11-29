"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "broken" | "linked";

type CopyComponentProps = {
    text?: string;
    label?: string;
    copiedLabel?: string;
    /** ms the "Copied" state stays before rolling back */
    resetAfter?: number;
    successColor?: string;
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
// how long the chain hangs apart before relinking
const BREAK_MS = 200;

function useWidth<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [width, setWidth] = useState<number>();

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => {
            setWidth(entry.borderBoxSize?.[0]?.inlineSize ?? el.offsetWidth);
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    return [ref, width] as const;
}

async function copyToClipboard(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
    }
}

export default function CopyComponent({
    text = "https://example.com/invite/abc123",
    label = "Copy link",
    copiedLabel = "Copied",
    resetAfter = 1600,
    successColor = "#16a34a",
}: CopyComponentProps) {
    const [phase, setPhase] = useState<Phase>("idle");
    const timers = useRef<number[]>([]);
    const [measureRef, width] = useWidth<HTMLSpanElement>();
    const reduce = useReducedMotion();

    const clearTimers = () => {
        timers.current.forEach(window.clearTimeout);
        timers.current = [];
    };
    useEffect(() => clearTimers, []);

    const handleClick = async () => {
        if (!(await copyToClipboard(text))) return;
        clearTimers();

        if (reduce) {
            setPhase("linked");
        } else {
            // snap apart, hang for a beat, then relink
            setPhase("broken");
            timers.current.push(window.setTimeout(() => setPhase("linked"), BREAK_MS));
        }
        timers.current.push(
            window.setTimeout(() => setPhase("idle"), BREAK_MS + resetAfter)
        );
    };

    const done = phase !== "idle";
    const current = done ? copiedLabel : label;
    // colour only lands once the chain has relinked
    const tint = phase === "linked" ? successColor : undefined;

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#0a0a0a] font-sans">
            <motion.button
                type="button"
                onClick={handleClick}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                animate={{ width: width ?? "auto" }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                style={{ color: tint }}
                className="relative h-11 cursor-pointer overflow-hidden rounded-xl bg-[#1c1c1c] text-[15px] font-medium tracking-tight text-neutral-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07),inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.6),0_6px_16px_-4px_rgba(0,0,0,0.5)] outline-none transition-[background-color,color] duration-200 [-webkit-tap-highlight-color:transparent] before:pointer-events-none before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/[0.05] before:to-transparent hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
            >
                <span
                    ref={measureRef}
                    className="relative flex h-full w-max items-center gap-2 pl-3.5 pr-4"
                >
                    <ChainIcon broken={phase === "broken"} />

                    {/* rolling label */}
                    <span className="relative overflow-hidden">
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                                key={current}
                                initial={{ y: "100%", opacity: 0, filter: "blur(2px)" }}
                                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                                exit={{ y: "-100%", opacity: 0, filter: "blur(2px)" }}
                                transition={{ duration: reduce ? 0 : 0.3, ease: EASE_OUT }}
                                className="block whitespace-nowrap"
                            >
                                {current}
                            </motion.span>
                        </AnimatePresence>
                    </span>
                </span>

                <span aria-live="polite" className="sr-only">
                    {done ? "Link copied to clipboard" : ""}
                </span>
            </motion.button>
        </div>
    );
}

// your original chain break, now inheriting the button colour
function ChainIcon({ broken }: { broken: boolean }) {
    const ease = "ease-[cubic-bezier(.34,1.35,.64,1)]";

    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`shrink-0 overflow-visible transition-transform ${ease} motion-reduce:transition-none ${broken
                    ? "-rotate-[25deg] scale-90 duration-200"
                    : "rotate-0 scale-100 duration-700"
                }`}
        >
            <path
                d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                className={`transition-transform ${ease} motion-reduce:transition-none ${broken
                        ? "translate-x-[3px] -translate-y-[3px] duration-200"
                        : "translate-x-0 translate-y-0 duration-700"
                    }`}
            />
            <path
                d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                className={`transition-transform ${ease} motion-reduce:transition-none ${broken
                        ? "-translate-x-[3px] translate-y-[3px] duration-200"
                        : "translate-x-0 translate-y-0 duration-700"
                    }`}
            />
        </svg>
    );
}