import { memo } from "react";
import { motion } from "framer-motion";
import { Maximize, Radio, X } from "lucide-react";
import CityMap from "./CityMap";
import Icon from "./AttachmentIcon";
import { easeOut, getAddress, iconButton, spring } from "./location";
import type { Mode, Point } from "./location";

export default memo(function LocationCard({
    mode, point, until, sent = false, onRemove, onEdit,
}: {
    mode: Mode; point: Point; until: string; sent?: boolean;
    onRemove?: () => void; onEdit?: () => void;
}) {
    const [street, area] = getAddress(point);

    return (
        <motion.div
            layoutId="location-attachment"
            initial={sent ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ layout: spring, opacity: { duration: .16, ease: easeOut } }}
            className={`relative overflow-hidden rounded-xl border border-neutral-200 bg-[#fafaf9] ${
                sent ? "ml-auto w-[300px] max-w-full shadow-sm" : "w-full"
            }`}
        >
            {/* Full-width preview for every attachment type */}
            <div className={`relative w-full overflow-hidden ${sent ? "h-36" : "h-44"}`}>
                <CityMap point={point} request={mode === "request"} onClick={onEdit} />

                {!sent && (
                    <button
                        onClick={onRemove} aria-label="Remove attachment"
                        className="absolute right-2.5 top-2.5 flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/95 text-neutral-500 shadow-sm backdrop-blur-md transition-transform hover:scale-105 active:scale-90"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            <div className="flex items-center gap-3 px-3.5 py-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
                    {mode === "live" ? <Radio size={18} /> : <Icon name="pin" />}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold tracking-tight text-neutral-800">
                        {mode === "request"
                            ? sent ? "Location requested" : "Request location"
                            : mode === "live" ? "Live location" : street}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                        {mode === "request"
                            ? sent ? "Waiting for a response" : "Ask them to share their location"
                            : mode === "live" ? `Sharing until ${until}` : `${area} · Pinned location`}
                    </p>
                </div>

                {!sent && mode === "pin" && (
                    <button className={iconButton} onClick={onEdit} aria-label="Edit location">
                        <Maximize size={14} />
                    </button>
                )}
            </div>
        </motion.div>
    );
});
