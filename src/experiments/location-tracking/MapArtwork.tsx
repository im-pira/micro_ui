import { memo } from "react";
import { motion } from "framer-motion";

// Deterministic map geometry
const buildings = (() => {
    let seed = 47;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const blocks = [];

    for (let row = 0; row < 13; row++) {
        let x = -140;
        while (x < 860) {
            const w = 14 + random() * 64;
            blocks.push({
                x, y: row * 43 - 65 + random() * 9,
                w, h: 12 + random() * 25,
                fill: ["#d5dbe0", "#dce1e5", "#d2d8de"][Math.floor(random() * 3)],
            });
            x += w + 6 + random() * 16;
        }
    }
    return blocks;
})();

const roads = [
    "M-40 80L180 145 360 220 540 280 760 350",
    "M-40 180L140 235 300 290 460 340 760 435",
    "M-40 300L150 360 320 410",
    "M120-30L75 135 0 360",
    "M260-30L210 145 145 340 120 470",
    "M440-40L400 100 360 220 280 470",
    "M580-40L510 180 440 420",
    "M700-30L640 200 560 470",
    "M-20 410Q180 245 360 220T760 50",
    "M350-20Q450 80 600 110T760 190",
    "M0 20L170 70 300 110",
    "M480 370L620 410",
    "M85 260L160 285",
    "M465 85L550 110",
];

const beams = [
    "M-40 80L180 145 360 220",
    "M760 350L540 280 360 220",
    "M440-40L400 100 360 220",
    "M280 470L360 220",
    "M-20 410Q180 245 360 220",
    "M760 50Q540 195 360 220",
];


export const MapArtwork = memo(function MapArtwork() {
    return (
        <>
        <rect width="720" height="440" fill="#e6e9eb" />

        <g transform="rotate(17 360 220)">
            {buildings.map((b, i) => (
                <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h}
                    rx="1.2" fill={b.fill} stroke="#cbd1d6" strokeWidth=".4" />
            ))}
        </g>

        <path d="M0 0H160L120 80 0 105ZM490 300L610 340 575 440H450Z" fill="#d2e1d7" />
        <path d="M660-20Q570 100 670 200T730 450" fill="none" stroke="#cbdde6" strokeWidth="40" />

        <g fill="none" stroke="white" strokeLinejoin="round">
            {roads.map((d, i) => <path key={i} d={d} strokeWidth={i > 10 ? 4 : 7} />)}
            <path d="M-20 410Q180 245 360 220T760 50" strokeWidth="13" />
        </g>

        {/* Non-selectable map labels */}
        <g className="pointer-events-none select-none" fontSize="9" fill="#929ba3" fontFamily="system-ui">
            <text x="90" y="195" letterSpacing="2">WESTBROOK</text>
            <text x="430" y="85" letterSpacing="2">NORTH QUARTER</text>
            <text x="495" y="400" fill="#879b8d">Willow Park</text>
            <text x="170" y="130" transform="rotate(20 170 130)">Warren Street</text>
            <text x="430" y="245" transform="rotate(20 430 245)">Hawthorne Avenue</text>
            <text x="160" y="355" transform="rotate(18 160 355)">Dean Street</text>
            <text x="30" y="45" fill="#879b8d">Cedar Gardens</text>
        </g>
        </>
    );
});

export const MapScan = memo(function MapScan({ id }: { id: string }) {
    return (
        <>
            <motion.circle
                cx="360" cy="220" r="100"
                fill="#4385ed" fillOpacity=".1"
                stroke="#4385ed" strokeOpacity=".25"
                animate={{ r: 42 }}
                transition={{ duration: 3, ease: "easeOut" }}
            />
            {beams.map((d, i) => (
                <g key={i} className="pointer-events-none">
                    {[true, false].map((glow) => (
                        <motion.path
                            key={String(glow)}
                            d={d}
                            pathLength={1}
                            fill="none"
                            stroke={glow ? "#438aff" : "#3479ed"}
                            strokeWidth={glow ? 9 : 2.5}
                            strokeLinecap="round"
                            strokeDasharray=".14 .86"
                            filter={glow ? `url(#${id}-glow)` : undefined}
                            initial={{ strokeDashoffset: 1, opacity: 0 }}
                            animate={{
                                strokeDashoffset: [1, 0.14],
                                opacity: [0, 1, 1, 0],
                            }}
                            transition={{
                                duration: 1.5, repeat: 1,
                                ease: "linear",
                                opacity: { duration: 1.5, repeat: 1, times: [0, .15, .85, 1] },
                            }}
                        />
                    ))}
                </g>
            ))}
        </>
    );
});
