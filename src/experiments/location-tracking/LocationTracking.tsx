import { useCallback, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import Icon from "./AttachmentIcon";
import AttachmentMenu from "./AttachmentMenu";
import DurationPicker from "./DurationPicker";
import LocationCard from "./LocationCard";
import MapPanel from "./MapPanel";
import { CENTER, easeOut, formatTime, spring } from "./location";
import type { Mode, Point, Stage } from "./location";

export default function LocationTracking() {
    const [stage, setStage] = useState<Stage>("idle");
    const [mode, setMode] = useState<Mode>("pin");
    const [point, setPoint] = useState<Point>(CENTER);
    const [message, setMessage] = useState("");
    const [until, setUntil] = useState("");
    const [sent, setSent] = useState<{
        mode: Mode | null; point: Point; until: string; message: string;
    } | null>(null);

    const reduced = useReducedMotion();
    const picker = stage === "picker";
    const mapOpen = picker || stage === "location";
    const attached = stage === "preview";
    const canSend = attached || Boolean(message.trim());
    const showSent = sent && stage === "idle";

    const openPicker = useCallback(() => setStage("picker"), []);
    const close = useCallback(() => setStage("idle"), []);

    function attach(type: Mode) {
        setMode(type);
        setStage("preview");
    }

    function send() {
        if (!canSend) return;
        setSent({ mode: attached ? mode : null, point, until, message: message.trim() });
        setStage("idle");
        setMessage("");
    }

    return (
        <MotionConfig reducedMotion="user" transition={{ layout: spring }}>
            <LayoutGroup>
                <div className="flex min-h-dvh w-full items-center justify-center bg-[#f5f5f4] px-5 py-12 font-sans text-neutral-900">
                    <motion.div
                        layout
                        layoutDependency={stage}
                        className={`max-w-full ${picker ? "w-[560px]" : "w-[390px]"}`}
                    >
                        {showSent && (
                            <div className="mb-3 flex flex-col items-end gap-2">
                                {sent.mode && (
                                    <LocationCard mode={sent.mode} point={sent.point} until={sent.until} sent />
                                )}
                                {sent.message && (
                                    <motion.div
                                        key={sent.message}
                                        initial={{ opacity: 0, transform: reduced ? "none" : "translateY(6px)" }}
                                        animate={{ opacity: 1, transform: "none" }}
                                        transition={{ duration: .18, ease: easeOut }}
                                        className="max-w-[85%] break-words rounded-xl bg-neutral-800 px-4 py-2.5 text-sm text-white"
                                    >
                                        {sent.message}
                                    </motion.div>
                                )}
                            </div>
                        )}

                        <div className="relative rounded-xl border border-[#dededc]/70 bg-white p-2 shadow-[0_1px_2px_#00000004,0_4px_12px_#00000006]">
                            <AnimatePresence mode="popLayout" initial={false}>
                                {stage !== "idle" && !attached && (
                                    <motion.div
                                        key={mapOpen ? "map" : stage}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, pointerEvents: "none" }}
                                        transition={{ duration: .16, ease: easeOut }}
                                    >
                                        {stage === "menu" && (
                                            <AttachmentMenu onLocation={() => {
                                                setPoint(CENTER);
                                                setStage("location");
                                            }} />
                                        )}
                                        {mapOpen && (
                                            <MapPanel
                                                picker={picker}
                                                point={point}
                                                onChange={setPoint}
                                                onExpand={openPicker}
                                                onClose={picker ? () => setStage("location") : close}
                                                onRequest={() => attach("request")}
                                                onLive={() => setStage("duration")}
                                                onConfirm={() => attach("pin")}
                                            />
                                        )}
                                        {stage === "duration" && (
                                            <DurationPicker
                                                onClose={() => setStage("location")}
                                                onConfirm={(minutes) => {
                                                    setUntil(formatTime(Date.now() + minutes * 60000));
                                                    attach("live");
                                                }}
                                            />
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {attached && (
                                <LocationCard
                                    mode={mode} point={point} until={until}
                                    onRemove={close}
                                    onEdit={mode === "pin" ? openPicker : undefined}
                                />
                            )}

                            <motion.div layout="position" layoutDependency={stage}>
                                <input
                                    value={message}
                                    onChange={e => setMessage(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && send()}
                                    placeholder="Write a message..."
                                    className="block w-full bg-transparent px-1.5 pb-1.5 pt-2 text-[13px]/5 text-neutral-800 outline-none placeholder:text-neutral-400"
                                />
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => setStage(stage === "idle" ? "menu" : "idle")}
                                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 active:scale-95"
                                        aria-label="Toggle attachments"
                                    >
                                        <motion.span
                                            animate={{ transform: stage === "idle" || reduced ? "rotate(0deg)" : "rotate(45deg)" }}
                                            transition={spring}
                                        >
                                            <Plus size={16} strokeWidth={1.8} />
                                        </motion.span>
                                    </button>
                                    <span className="select-none text-[10px] text-neutral-400">
                                        {attached ? "Location attached" : "Add attachment"}
                                    </span>
                                    <motion.button
                                        whileTap={reduced ? undefined : { scale: .96 }}
                                        transition={{ duration: .12, ease: easeOut }}
                                        onClick={send}
                                        disabled={!canSend}
                                        aria-label="Send message"
                                        className="ml-auto flex size-7 cursor-pointer items-center justify-center rounded-md bg-gradient-to-b from-neutral-700 to-neutral-900 text-white shadow-[inset_0_1px_1px_#ffffff40,0_1px_2px_#00000020] transition-colors disabled:cursor-default disabled:bg-none disabled:bg-neutral-100 disabled:text-neutral-400 disabled:shadow-none"
                                    >
                                        <Icon name="send" size={16} />
                                    </motion.button>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </LayoutGroup>
        </MotionConfig>
    );
}
