import { memo, useId, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { MapArtwork, MapScan } from "./MapArtwork";
import { CENTER, formatAddress, spring } from "./location";
import type { Point } from "./location";

export default memo(function CityMap({
    point = CENTER, scanning = false, picker = false,
    request = false, zoom = 1, onChange, onAddressChange, onClick,
}: {
    point?: Point; scanning?: boolean; picker?: boolean;
    request?: boolean; zoom?: number;
    onChange?: (point: Point) => void;
    onAddressChange?: (address: string) => void; onClick?: () => void;
}) {
    const id = useId().replace(/:/g, "");
    const worldRef = useRef<SVGGElement>(null);
    const activePointer = useRef<number | null>(null);
    const offset = useRef({ x: 0, y: 0 });
    const [grabbed, setGrabbed] = useState(false);
    const reduced = useReducedMotion();
    const x = useMotionValue(point.x);
    const y = useMotionValue(point.y);
    const address = useRef(formatAddress(point));

    useLayoutEffect(() => {
        x.set(point.x);
        y.set(point.y);
        address.current = formatAddress(point);
    }, [point, x, y]);

    function coordinates(event: PointerEvent<SVGSVGElement>) {
        const matrix = worldRef.current?.getScreenCTM();
        if (!matrix) return null;
        const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        return Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
    }

    function movePin(p: Point) {
        const next = {
            x: Math.max(15, Math.min(705, p.x + offset.current.x)),
            y: Math.max(35, Math.min(425, p.y + offset.current.y)),
        };
        x.set(next.x);
        y.set(next.y);
        const nextAddress = formatAddress(next);
        if (nextAddress !== address.current) {
            address.current = nextAddress;
            onAddressChange?.(nextAddress);
        }
    }

    function startDrag(event: PointerEvent<SVGSVGElement>) {
        if (!picker || event.button !== 0 || activePointer.current !== null) return;
        const p = coordinates(event);
        if (!p) return;

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        activePointer.current = event.pointerId;
        offset.current = (event.target as Element).closest("[data-pin]")
            ? { x: x.get() - p.x, y: y.get() - p.y }
            : { x: 0, y: 0 };
        setGrabbed(true);
        movePin(p);
    }

    function stopDrag(event: PointerEvent<SVGSVGElement>) {
        if (activePointer.current !== event.pointerId) return;
        if (event.type === "pointerup") {
            const p = coordinates(event);
            if (p) movePin(p);
        }
        activePointer.current = null;
        setGrabbed(false);
        if (x.get() !== point.x || y.get() !== point.y) {
            onChange?.({ x: x.get(), y: y.get() });
        }
    }

    return (
        <div
            onClick={!picker ? onClick : undefined}
            onDragStart={(e) => e.preventDefault()}
            className={`relative h-full w-full select-none touch-none overflow-hidden bg-[#e6e9eb] ${
                picker ? grabbed ? "cursor-grabbing" : "cursor-crosshair" : onClick ? "cursor-pointer" : ""
            }`}
        >
            <svg
                viewBox="0 0 720 440"
                preserveAspectRatio="xMidYMid slice"
                className="block h-full w-full select-none touch-none"
                onPointerDown={startDrag}
                onPointerMove={(e) => {
                    if (activePointer.current !== e.pointerId) return;
                    const p = coordinates(e);
                    if (p) movePin(p);
                }}
                onPointerUp={stopDrag}
                onPointerCancel={stopDrag}
                onLostPointerCapture={stopDrag}
                onContextMenu={(e) => picker && e.preventDefault()}
            >
                <defs>
                    <filter id={`${id}-glow`} x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="3" />
                    </filter>
                    <filter id={`${id}-shadow`} x="-100%" y="-100%" width="300%" height="300%">
                        <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity=".18" />
                    </filter>
                </defs>

                <g ref={worldRef} transform={`translate(360 220) scale(${zoom}) translate(-360 -220)`}>
                    <MapArtwork />
                    {scanning && !reduced && <MapScan id={id} />}

                    {picker ? (
                        <motion.g
                            data-pin
                            style={{ x, y }}
                            className={grabbed ? "cursor-grabbing" : "cursor-grab"}
                        >
                            <circle cy="-18" r="30" fill="transparent" />
                            <motion.ellipse
                                rx="9" ry="3" fill="#222"
                                animate={{ opacity: grabbed ? .12 : .25, transform: grabbed && !reduced ? "scale(.7)" : "scale(1)" }}
                                transition={spring}
                            />
                            <motion.g
                                animate={{ transform: grabbed && !reduced ? "translateY(-10px) scale(1.08)" : "translateY(0px) scale(1)" }}
                                transition={spring}
                                filter={`url(#${id}-shadow)`}
                            >
                                <path
                                    d="M0 0C-5-8-14-16-14-26a14 14 0 0 1 28 0C14-16 5-8 0 0Z"
                                    fill="#3479ed" stroke="white" strokeWidth="2"
                                />
                                <circle cy="-26" r="5" fill="white" />
                            </motion.g>
                        </motion.g>
                    ) : request ? (
                        <g transform="translate(360 220)">
                            <circle r="24" fill="#3479ed" fillOpacity=".07" stroke="#3479ed"
                                strokeWidth="1.8" strokeDasharray="5 5" />
                            <circle r="6" fill="#3479ed" opacity=".35" />
                        </g>
                    ) : (
                        <circle cx={point.x} cy={point.y} r="7"
                            fill="#3479ed" stroke="white" strokeWidth="2.5" />
                    )}
                </g>
            </svg>
        </div>
    );
});
