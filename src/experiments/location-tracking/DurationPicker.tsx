import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Radio, X } from "lucide-react";
import CityMap from "./CityMap";
import { formatTime, iconButton, primaryButton, spring } from "./location";

export default function DurationPicker({ onClose, onConfirm }: {
    onClose: () => void; onConfirm: (minutes: number) => void;
}) {
    const [minutes, setMinutes] = useState(390);
    const drag = useRef({ x: 0, minutes: 390, active: false });
    const [base] = useState(() => Date.now());
    const end = new Date(base + minutes * 60000);
    const time = formatTime(end.getTime());
    const reduced = useReducedMotion();

    const update = (value: number) => setMinutes(Math.max(15, Math.min(1440, value)));

    return (
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <div className="flex items-center gap-3">
                <div className="size-10 overflow-hidden rounded-lg">
                    <CityMap />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-neutral-800">Share live until</p>
                    <p className="mt-0.5 text-xs text-neutral-400">Your current location</p>
                </div>
                <button className={iconButton} onClick={onClose} aria-label="Close"><X size={16} /></button>
            </div>

            <div className="py-6 text-center">
                <p className="text-[38px] font-medium tracking-[-0.06em] tabular-nums text-neutral-900">
                    {time}
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                    {end.toDateString() === new Date(base).toDateString() ? "Today" : "Tomorrow"}
                </p>
            </div>

            <div
                role="slider" tabIndex={0} aria-label="Sharing duration"
                aria-valuemin={15} aria-valuemax={1440} aria-valuenow={minutes}
                className="relative h-16 cursor-grab select-none touch-none overflow-hidden active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]"
                onPointerDown={(e) => {
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = { x: e.clientX, minutes, active: true };
                }}
                onPointerMove={(e) => {
                    if (drag.current.active)
                        update(drag.current.minutes + Math.round((drag.current.x - e.clientX) / 12) * 15);
                }}
                onPointerUp={() => drag.current.active = false}
                onPointerCancel={() => drag.current.active = false}
                onLostPointerCapture={() => drag.current.active = false}
                onWheel={(e) => update(minutes + (e.deltaY + e.deltaX > 0 ? 15 : -15))}
                onKeyDown={(e) => {
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                        e.preventDefault();
                        update(minutes + (e.key === "ArrowRight" ? 15 : -15));
                    }
                }}
            >
                <motion.div
                    className="absolute left-1/2 flex h-12 items-end"
                    animate={{ x: -(minutes / 15) * 12 - 6 }}
                    transition={reduced ? { duration: 0 } : spring}
                >
                    {Array.from({ length: 97 }, (_, i) => (
                        <div key={i} className="relative flex h-12 w-3 shrink-0 items-end justify-center">
                            {i % 4 === 0 && (
                                <span className="absolute top-0 text-[10px] text-neutral-400">
                                    {i / 4}h
                                </span>
                            )}
                            <div className={`w-px ${i % 4 === 0 ? "h-5 bg-neutral-400" : "h-2.5 bg-neutral-200"}`} />
                        </div>
                    ))}
                </motion.div>
                <div className="pointer-events-none absolute bottom-4 left-1/2 h-8 w-[2px] rounded-full bg-neutral-900" />
            </div>

            <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-neutral-500">
                    For {Math.floor(minutes / 60)} hr {minutes % 60} min
                </span>
                <button className={`${primaryButton} flex items-center gap-2`} onClick={() => onConfirm(minutes)}>
                    <Radio size={14} /> Start sharing
                </button>
            </div>
        </div>
    );
}
