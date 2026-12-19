import { useState, type CSSProperties } from "react";
import { Plus } from "lucide-react";

const bubbles = [
    { size: 72, x: -95, y: -105 },
    { size: 58, x: -39, y: -174 },
    { size: 102, x: 19, y: -97 },
    { size: 42, x: 49, y: -178 },
    { size: 60, x: -67, y: -29 },
];

const surface =
    "rounded-full bg-[radial-gradient(circle_at_35%_22%,#262626,#191919_58%,#111_100%)] shadow-[inset_0_0_0_1px_#ffffff0d,inset_0_1px_1px_#ffffff12,0_8px_18px_#0006]";

export default function ProfilePopup() {
    const [open, setOpen] = useState(false);

    return (
        <main className="grid min-h-svh place-items-center bg-[#080808] p-4">
            <div className="relative h-[252px] w-[248px]">
                <div aria-hidden="true" className="pointer-events-none absolute left-[150px] top-[217px]">
                    {bubbles.map(({ size, x, y }, index) => (
                        <span
                            key={size}
                            data-profile-placeholder
                            className={`absolute grid place-items-center text-white/40 motion-safe:transition-[transform,opacity] motion-safe:duration-[420ms,200ms] motion-safe:ease-(--bubble-ease) motion-safe:delay-(--bubble-delay) ${surface} ${open ? "opacity-100" : "opacity-0"}`}
                            style={{
                                // Closing mirrors both tracks, including the fade at the end of the travel.
                                "--bubble-delay": open
                                    ? `${index * 35}ms`
                                    : `${(bubbles.length - 1 - index) * 35}ms, ${(bubbles.length - 1 - index) * 35 + 220}ms`,
                                "--bubble-ease": open
                                    ? "cubic-bezier(.16,1,.3,1)"
                                    : "cubic-bezier(.7,0,.84,1)",
                                width: size,
                                height: size,
                                transform: open
                                    ? `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`
                                    : "translate(-50%, -50%) scale(.64)",
                            } as CSSProperties}
                        >
                            <Plus size={10} strokeWidth={1.5} />
                        </span>
                    ))}
                </div>

                <button
                    type="button"
                    aria-label={open ? "Close profile popup" : "Open profile popup"}
                    aria-expanded={open}
                    onClick={() => setOpen((current) => !current)}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") setOpen(false);
                    }}
                    className={`absolute left-[124px] top-[191px] grid size-[52px] cursor-pointer place-items-center text-white/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-95 ${surface}`}
                >
                    <Plus
                        aria-hidden="true"
                        size={20}
                        strokeWidth={1.5}
                        className={`motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-[cubic-bezier(.16,1,.3,1)] ${open ? "rotate-45" : ""}`}
                    />
                </button>
            </div>
        </main>
    );
}
