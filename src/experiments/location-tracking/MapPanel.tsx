import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LocateFixed, Maximize, Minus, Plus, X } from "lucide-react";
import CityMap from "./CityMap";
import Icon from "./AttachmentIcon";
import { CENTER, formatAddress, iconButton, primaryButton } from "./location";
import type { Point } from "./location";

export default function MapPanel({
    picker, point, onChange, onExpand, onClose, onRequest, onLive, onConfirm,
}: {
    picker: boolean;
    point: Point;
    onChange: (point: Point) => void;
    onExpand: () => void;
    onClose: () => void;
    onRequest: () => void;
    onLive: () => void;
    onConfirm: () => void;
}) {
    const [zoom, setZoom] = useState(1);
    const [accuracy, setAccuracy] = useState(650);
    const located = accuracy === 18;
    const [address, setAddress] = useState(() => formatAddress(point));

    useEffect(() => {
        if (picker) return;
        const start = performance.now();

        const timer = window.setInterval(() => {
            const progress = Math.min(1, (performance.now() - start) / 3000);
            setAccuracy(progress === 1 ? 18 : Math.max(19, Math.round(632 * (1 - progress) ** 3 + 18)));

            if (progress === 1) window.clearInterval(timer);
        }, 50);

        return () => window.clearInterval(timer);
    }, [picker]);

    function close() {
        if (picker) {
            setZoom(1);
            setAccuracy(650);
        }
        onClose();
    }

    function recenter() {
        setZoom(1);
        onChange({ ...CENTER });
        setAddress(formatAddress(CENTER));
    }

    return (
        <div className="rounded-xl border border-neutral-200">
            <motion.div
                layout
                layoutDependency={picker}
                className={`relative select-none overflow-hidden rounded-t-[11px] ${picker ? "h-[330px]" : "h-[235px]"}`}
            >
                <CityMap
                    point={point}
                    scanning={!picker && !located}
                    picker={picker}
                    zoom={picker ? zoom : 1}
                    onChange={onChange}
                    onAddressChange={setAddress}
                    onClick={onExpand}
                />

                <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md">
                    <p className="text-xs font-semibold text-neutral-800">
                        {picker ? "Choose a location" : located ? "Location found" : "Finding you"}
                    </p>
                    <p className="mt-1 text-[11px] text-neutral-500">
                        {picker ? "Drag the pin or tap the map" : `± ${accuracy} m`}
                    </p>
                </div>

                <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
                    <button
                        className={`${iconButton} bg-white/95 shadow-sm`}
                        onClick={close}
                        aria-label="Close map"
                    >
                        <X size={15} />
                    </button>

                    {picker ? <>
                        <button className={`${iconButton} bg-white/95 shadow-sm`}
                            onClick={() => setZoom(z => Math.min(2.5, z + .25))} aria-label="Zoom in">
                            <Plus size={16} />
                        </button>
                        <button className={`${iconButton} bg-white/95 shadow-sm`}
                            onClick={() => setZoom(z => Math.max(1, z - .25))} aria-label="Zoom out">
                            <Minus size={16} />
                        </button>
                        <button className={`${iconButton} bg-white/95 shadow-sm`}
                            onClick={recenter} aria-label="Recenter">
                            <LocateFixed size={15} />
                        </button>
                    </> : (
                        <button className={`${iconButton} bg-white/95 shadow-sm`}
                            onClick={onExpand} aria-label="Expand map">
                            <Maximize size={14} />
                        </button>
                    )}
                </div>

                {!picker && (
                    <div className="absolute inset-x-3 bottom-3 flex gap-2">
                        <button
                            onClick={onRequest}
                            className="flex-1 cursor-pointer rounded-lg bg-white/95 py-2.5 text-xs font-medium text-neutral-700 shadow-sm backdrop-blur-md active:scale-[.97]"
                        >
                            Request location
                        </button>
                        <button
                            disabled={!located}
                            onClick={onLive}
                            className={`${primaryButton} flex-1`}
                        >
                            {located ? "Share live" : "Locating..."}
                        </button>
                    </div>
                )}
            </motion.div>

            <motion.div layout="position" layoutDependency={picker}>
                {picker ? (
                    <div className="flex items-center gap-3 p-3">
                        <div className="text-neutral-500"><Icon name="pin" size={20} /></div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-neutral-800">{address}</p>
                            <p className="mt-1 text-[11px] text-neutral-400">Selected location</p>
                        </div>
                        <button className={primaryButton} onClick={onConfirm}>
                            Confirm location
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={onExpand}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-50"
                    >
                        <Icon name="pin" size={13} /> Choose a different location
                    </button>
                )}
            </motion.div>
        </div>
    );
}
