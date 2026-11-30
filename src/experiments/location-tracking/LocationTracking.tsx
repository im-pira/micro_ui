
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Images, Files, MapPin, Send, LocateFixed } from "lucide-react";

type Stage = "idle" | "menu" | "location" | "preview";
type Mode = "request" | "share";

const spring = { type: "spring", stiffness: 350, damping: 30 } as const;

const animation = {
    initial: { opacity: 0, y: 12, scale: 0.95, filter: "blur(5px)" },
    animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, y: 8, scale: 0.95, filter: "blur(5px)" },
    transition: spring,
};

const items = [
    { label: "Photos & videos", icon: Images },
    { label: "Files", icon: Files },
    { label: "Location", icon: MapPin },
];

export default function LocationTracking() {
    const [stage, setStage] = useState<Stage>("idle");
    const [mode, setMode] = useState<Mode>("request");
    const [sent, setSent] = useState<Mode | null>(null);
    const [message, setMessage] = useState("");

    const select = (type: Mode) => {
        setMode(type);
        setStage("preview");
    };

    const send = () => {
        setSent(mode);
        setStage("idle");
        setMessage("");
    };

    return (
        <div className="flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#0a0a0a] p-6">
            <motion.div layout className="flex min-h-[380px] w-full max-w-[380px] flex-col justify-end gap-3">

                <AnimatePresence mode="popLayout">
                    {sent && (
                        <motion.div {...animation} layout key="sent" className="self-end">
                            <LocationCard mode={sent} sent />
                        </motion.div>
                    )}

                    {stage === "menu" && (
                        <motion.div {...animation} key="menu"
                            className="w-[210px] origin-bottom-left rounded-2xl border border-white/10 bg-[#18181b] p-1.5 shadow-2xl">
                            {items.map(({ label, icon: Icon }, i) => (
                                <motion.button key={label}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.045 }}
                                    whileTap={{ scale: 0.96 }}
                                    disabled={label !== "Location"}
                                    onClick={() => setStage("location")}
                                    className="flex w-full items-center gap-3 rounded-xl p-2 text-sm text-zinc-300 hover:bg-white/[0.06] disabled:opacity-50">
                                    <span className="grid size-8 place-items-center rounded-lg bg-white/[0.06]">
                                        <Icon size={16} strokeWidth={1.6} />
                                    </span>
                                    {label}
                                </motion.button>
                            ))}
                        </motion.div>
                    )}

                    {stage === "location" && (
                        <motion.div {...animation} key="location"
                            className="overflow-hidden rounded-[22px] border border-white/10 bg-[#141416]">
                            <div className="relative">
                                <LocationMap scanning />

                                <div className="absolute left-4 top-4">
                                    <div className="flex items-center gap-2 text-sm text-zinc-200">
                                        <LocateFixed size={14} className="text-violet-400" />
                                        Finding you
                                    </div>
                                    <p className="mt-1 text-xs text-zinc-500">Approximate location</p>
                                </div>

                                <CloseButton onClick={() => setStage("idle")} />
                            </div>

                            <div className="grid grid-cols-2 gap-2 p-2.5">
                                <motion.button whileTap={{ scale: 0.95 }}
                                    onClick={() => select("request")}
                                    className="rounded-xl border border-white/10 bg-white/5 py-3 text-xs text-zinc-300 hover:bg-white/10">
                                    Request location
                                </motion.button>

                                <motion.button whileTap={{ scale: 0.95 }}
                                    onClick={() => select("share")}
                                    className="rounded-xl bg-zinc-100 py-3 text-xs font-medium text-black hover:bg-white">
                                    Share location
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Composer */}
                <motion.div layout transition={spring}
                    className="overflow-hidden rounded-[26px] border border-white/10 bg-[#171719] shadow-xl">

                    <AnimatePresence initial={false}>
                        {stage === "preview" && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={spring}
                                className="overflow-hidden">
                                <div className="p-2.5 pb-0">
                                    <LocationCard mode={mode} onRemove={() => setStage("idle")} />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.div layout="position" className="flex items-center gap-3 p-2.5">
                        <motion.button
                            animate={{ rotate: ["menu", "location"].includes(stage) ? 45 : 0 }}
                            transition={spring}
                            whileTap={{ scale: 0.85 }}
                            onClick={() => setStage(stage === "idle" ? "menu" : "idle")}
                            aria-label="Toggle attachments"
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10">
                            <Plus size={21} strokeWidth={1.6} />
                        </motion.button>

                        <input
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder={stage === "preview" ? "Add a comment..." : "Message"}
                            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
                        />

                        <motion.button whileTap={{ scale: 0.85 }}
                            onClick={send}
                            disabled={stage !== "preview"}
                            aria-label="Send location"
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-black transition-colors disabled:bg-white/5 disabled:text-zinc-600">
                            <Send size={16} />
                        </motion.button>
                    </motion.div>
                </motion.div>
            </motion.div>
        </div>
    );
}

function LocationCard({ mode, sent, onRemove }: {
    mode: Mode;
    sent?: boolean;
    onRemove?: () => void;
}) {
    const request = mode === "request";

    return (
        <motion.div layout transition={spring}
            className="w-[240px] max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1c1c20]">
            <div className="relative">
                <LocationMap compact />
                {onRemove && <CloseButton onClick={onRemove} />}
            </div>

            <div className="space-y-1 px-3.5 py-3">
                <p className="text-sm font-medium text-zinc-200">
                    {sent
                        ? request ? "Location requested" : "Location shared"
                        : request ? "Request location" : "Share location"}
                </p>

                <p className="text-xs text-zinc-500">
                    {sent
                        ? request ? "Waiting for a response..." : "Current location"
                        : request ? "Ask them to share their location" : "Send your current location"}
                </p>
            </div>
        </motion.div>
    );
}

function LocationMap({ compact = false, scanning = false }: {
    compact?: boolean;
    scanning?: boolean;
}) {
    return (
        <div className={`relative isolate overflow-hidden bg-[#151518] ${compact ? "h-28" : "h-56"}`}>
            <motion.svg
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                viewBox="0 0 380 240"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 size-full">

                <g transform="rotate(-28 190 120)">
                    {Array.from({ length: 81 }, (_, i) => (
                        <rect key={i}
                            x={(i % 9) * 65 - 130}
                            y={Math.floor(i / 9) * 43 - 90}
                            width="56" height="34" rx="3"
                            fill="#202024" stroke="#303036"
                        />
                    ))}
                    <path d="M-150 125H550 M195-150V400"
                        stroke="#3a3a42" strokeWidth="8" />
                </g>

                <path d="M-20 230Q140 80 400 65"
                    fill="none" stroke="#36363e" strokeWidth="10" />
            </motion.svg>

            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/30" />

            <div className="absolute inset-0 grid place-items-center">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={spring}
                    className={`relative grid place-items-center rounded-full border border-violet-400/30 bg-violet-500/10 ${
                        compact ? "size-12 border-dashed" : "size-32"
                    }`}>

                    {scanning && (
                        <>
                            {[0, 1, 2].map((i) => (
                                <motion.div key={i}
                                    animate={{ scale: [0.2, 1.4], opacity: [0.6, 0] }}
                                    transition={{ duration: 3, delay: i, repeat: Infinity, ease: "easeOut" }}
                                    className="absolute inset-0 rounded-full border border-violet-400/40"
                                />
                            ))}

                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 rounded-full bg-[conic-gradient(transparent_65%,rgba(167,139,250,0.25))]"
                            />
                        </>
                    )}

                    <motion.div
                        animate={{ boxShadow: ["0 0 8px #a78bfa55", "0 0 24px #a78bfa99", "0 0 8px #a78bfa55"] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                        className="relative z-10 size-3 rounded-full border-2 border-violet-200 bg-violet-400"
                    />
                </motion.div>
            </div>
        </div>
    );
}

function CloseButton({ onClick }: { onClick: () => void }) {
    return (
        <motion.button whileTap={{ scale: 0.85 }}
            onClick={onClick}
            aria-label="Close"
            className="absolute right-3 top-3 grid size-7 place-items-center rounded-full border border-white/10 bg-black/40 text-zinc-400 backdrop-blur-lg hover:text-white">
            <X size={14} />
        </motion.button>
    );
}
