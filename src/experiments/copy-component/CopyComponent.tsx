import { useEffect, useRef, useState } from "react";

type CopyComponentProps = {
    text?: string;
    label?: string;
    copiedLabel?: string;
    resetAfter?: number;
};

// each face of the cube is rotated around the X axis and pushed out by half the height (h-7 = 28px → 14px)
const FACES = [
    "[transform:rotateX(0deg)_translateZ(14px)]",
    "[transform:rotateX(-90deg)_translateZ(14px)]",
    "[transform:rotateX(-180deg)_translateZ(14px)]",
    "[transform:rotateX(-270deg)_translateZ(14px)]",
];

export default function CopyComponent({
    text = "https://example.com/invite/abc123",
    label = "Copy link",
    copiedLabel = "Copied",
    resetAfter = 2000,
}: CopyComponentProps) {
    // every state change = one 90° roll forward; odd turns = "Copied"
    const [turns, setTurns] = useState(0);
    const [broken, setBroken] = useState(false);
    const resetTimer = useRef<number | null>(null);
    const breakTimer = useRef<number | null>(null);

    const copied = turns % 2 === 1;

    useEffect(() => {
        return () => {
            if (resetTimer.current) window.clearTimeout(resetTimer.current);
            if (breakTimer.current) window.clearTimeout(breakTimer.current);
        };
    }, []);

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.className = "fixed opacity-0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
        }
    };

    const handleClick = async () => {
        await copyToClipboard();

        if (!copied) {
            setTurns((t) => t + 1);
            setBroken(true);
            if (breakTimer.current) window.clearTimeout(breakTimer.current);
            breakTimer.current = window.setTimeout(() => setBroken(false), 200);
        }

        // roll back to "Copy link" after a delay (restarts if clicked again)
        if (resetTimer.current) window.clearTimeout(resetTimer.current);
        resetTimer.current = window.setTimeout(() => {
            setTurns((t) => (t % 2 === 1 ? t + 1 : t));
        }, resetAfter);
    };

    const ease = "ease-[cubic-bezier(.34,1.35,.64,1)]";

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#0a0a0a] font-sans">
            <button
                type="button"
                onClick={handleClick}
                aria-label={copied ? copiedLabel : label}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-[18px] border border-white/5 bg-[#1a1a1a] px-5 py-3.5 outline-none transition-[background-color,box-shadow,transform] duration-200 ease-out [-webkit-tap-highlight-color:transparent] hover:bg-[#212121] focus-visible:ring-[3px] focus-visible:ring-white/55 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] active:scale-[0.97]"
            >
                {/* chain icon */}
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`shrink-0 overflow-visible transition-[transform,color] ${ease} motion-reduce:transition-colors ${
                        broken
                            ? "-rotate-[25deg] scale-90 duration-200"
                            : "rotate-0 scale-100 duration-700"
                    } ${copied ? "text-green-400" : "text-neutral-200"}`}
                >
                    <path
                        d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                        className={`transition-transform ${ease} motion-reduce:transition-none ${
                            broken
                                ? "translate-x-[3px] -translate-y-[3px] duration-200"
                                : "translate-x-0 translate-y-0 duration-700"
                        }`}
                    />
                    <path
                        d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                        className={`transition-transform ${ease} motion-reduce:transition-none ${
                            broken
                                ? "-translate-x-[3px] translate-y-[3px] duration-200"
                                : "translate-x-0 translate-y-0 duration-700"
                        }`}
                    />
                </svg>

                {/* label area */}
                <span className="relative grid h-7 text-lg font-medium leading-7 tracking-[-0.01em] [perspective:600px]">
                    {/* invisible sizers: animate the pill width */}
                    <span
                        aria-hidden="true"
                        className={`invisible col-start-1 row-start-1 overflow-hidden whitespace-nowrap transition-[max-width] duration-500 ease-[cubic-bezier(.65,0,.35,1)] ${
                            copied ? "max-w-0" : "max-w-[200px]"
                        }`}
                    >
                        {label}
                    </span>
                    <span
                        aria-hidden="true"
                        className={`invisible col-start-1 row-start-1 overflow-hidden whitespace-nowrap transition-[max-width] duration-500 ease-[cubic-bezier(.65,0,.35,1)] ${
                            copied ? "max-w-[200px]" : "max-w-0"
                        }`}
                    >
                        {copiedLabel}
                    </span>

                    {/* the rolling cube */}
                    <span
                        aria-hidden="true"
                        style={{ transform: `rotateX(${turns * 90}deg)` }}
                        className={`absolute inset-0 [transform-style:preserve-3d] transition-transform duration-700 ${ease} motion-reduce:transition-none`}
                    >
                        {FACES.map((face, i) => {
                            const isCopiedFace = i % 2 === 1;
                            const isFront = turns % 4 === i;
                            return (
                                <span
                                    key={i}
                                    className={`absolute left-0 top-0 h-7 whitespace-nowrap [backface-visibility:hidden] transition-opacity duration-500 ${face} ${
                                        isCopiedFace ? "text-green-400" : "text-neutral-200"
                                    } ${isFront ? "opacity-100" : "opacity-40"}`}
                                >
                                    {isCopiedFace ? copiedLabel : label}
                                </span>
                            );
                        })}
                    </span>
                </span>

                <span aria-live="polite" className="sr-only">
                    {copied ? "Link copied to clipboard" : ""}
                </span>
            </button>
        </div>
    );
}