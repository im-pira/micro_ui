export default function RetroSkeuomo() {
    const metalButton = `
    relative flex shrink-0 items-center justify-center
    overflow-hidden rounded-full cursor-pointer

    border border-[#969696]

    bg-[conic-gradient(from_35deg,#a0a0a0,#dedede_12%,#b5b5b5_25%,#ededed_38%,#a3a3a3_50%,#d6d6d6_65%,#b0b0b0_80%,#dedede_92%,#a0a0a0)]

    before:pointer-events-none
    before:absolute before:inset-0
    before:rounded-full
    before:bg-[repeating-radial-gradient(circle,transparent_0px,#00000008_0.4px,transparent_0.8px)]
    before:opacity-40

    after:pointer-events-none
    after:absolute after:inset-0
    after:rounded-full
    after:shadow-[inset_0_0.5px_0.5px_#ffffff90,inset_0_-0.5px_0.5px_#00000040]

    shadow-[0_0_0_0.5px_#00000050,0_1px_1px_#00000090,0_2px_3px_#00000060,0_4px_8px_-1px_#00000040,inset_0_1px_1.5px_#ffffff60,inset_0_-1px_1.5px_#00000030]

    transition-all duration-150
    hover:brightness-105

    active:scale-[0.97]
    active:brightness-90
    active:shadow-[0_0_0_0.5px_#00000060,inset_0_1px_2px_#00000050,0_1px_2px_#00000040]
`;
    return (
        <div className="flex min-h-screen items-center justify-center">
            {/* Metallic enclosure */}
            <div className="
    relative w-[450px] rounded-full p-[10px]

    bg-[linear-gradient(180deg,#ffffff_0%,#f0f0f0_8%,#d9d9d9_25%,#c4c4c4_55%,#a8a8a8_80%,#858585_95%,#999999_100%)]

    shadow-[inset_0_2px_2px_#ffffff,inset_0_-2px_3px_#00000035,inset_1px_0_2px_#ffffff60,inset_-1px_0_2px_#00000015,0_0_0_0.5px_#00000015,0_3px_0_#999999,0_5px_4px_#00000025,0_15px_20px_-5px_#00000035,0_30px_40px_-8px_#00000040,0_50px_70px_-15px_#00000050]

    before:pointer-events-none
    before:absolute before:inset-[1px]
    before:rounded-full
    before:shadow-[inset_0_1px_1px_#ffffffb0]
">
                {/* Inner surface */}
                <div className="
                relative isolate flex items-center justify-between gap-3
                overflow-hidden rounded-full px-6 py-4
                bg-[linear-gradient(165deg,#454642_0%,#3b3c38_35%,#353632_70%,#30312e_100%)]
                shadow-[inset_0_3px_6px_#00000080,inset_0_1px_1px_#00000060,inset_0_-1px_2px_#ffffff25,0_1px_2px_#ffffff80]
            ">
                    {/* Premium micro-grain texture */}
                    <div className="
    pointer-events-none absolute inset-0 -z-10
    rounded-full opacity-[0.32] mix-blend-overlay
    bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22200%22%20height=%22200%22%3E%3Cfilter%20id=%22n%22%3E%3CfeTurbulence%20type=%22fractalNoise%22%20baseFrequency=%22.92%22%20numOctaves=%221%22%20stitchTiles=%22stitch%22/%3E%3CfeColorMatrix%20type=%22saturate%22%20values=%220%22/%3E%3CfeComponentTransfer%3E%3CfeFuncR%20type=%22linear%22%20slope=%223%22%20intercept=%22-1%22/%3E%3CfeFuncG%20type=%22linear%22%20slope=%223%22%20intercept=%22-1%22/%3E%3CfeFuncB%20type=%22linear%22%20slope=%223%22%20intercept=%22-1%22/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect%20width=%22100%25%22%20height=%22100%25%22%20filter=%22url(%23n)%22/%3E%3C/svg%3E')]
    bg-[length:200px_200px]
" />

                    {/* Ambient lighting */}
                    <div className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[radial-gradient(ellipse_at_35%_0%,#ffffff12_0%,transparent_65%)]" />

                    {/* Speaker */}
                    <div className="relative size-[64px] shrink-0">
                        {[
                            { count: 1, radius: 0 },
                            { count: 7, radius: 9 },
                            { count: 14, radius: 18 },
                            { count: 21, radius: 27 },
                        ].map(({ count, radius }, ring) =>
                            Array.from({ length: count }).map((_, i) => {
                                const angle = (i / count) * Math.PI * 2 + ring * 0.2;

                                return (
                                    <div
                                        key={`${ring}-${i}`}
                                        style={{
                                            left: `calc(50% + ${Math.cos(angle) * radius}px)`,
                                            top: `calc(50% + ${Math.sin(angle) * radius}px)`,
                                        }}
                                        className="
    absolute size-[5.5px] rounded-full
    -translate-x-1/2 -translate-y-1/2

    bg-[linear-gradient(180deg,#181916_0%,#292a27_55%,#30312e_100%)]

    shadow-[inset_0_1.5px_1.5px_#000b,inset_0.8px_0.5px_1px_#0008,inset_-0.5px_0_0.5px_#0004,0_0.7px_0.5px_#ffffff45,0_-0.5px_0.5px_#0004]
"
                                    />
                                );
                            })
                        )}
                    </div>

                    {/* Display */}
                    <div className="
    relative isolate h-[66px] min-w-0 flex-1
    overflow-hidden rounded-[5px] p-2
    bg-[linear-gradient(145deg,#1c1e1b,#111310)]
    font-mono text-[9px] text-[#b8c2ad]
    shadow-[inset_0_3px_6px_#000,inset_0_0_12px_#0008,0_1px_1px_#ffffff35]
    [text-shadow:0_0_4px_#b8c2ad40]
">
                        {/* LCD scanlines */}
                        <div className="
        pointer-events-none absolute inset-0 z-20
        bg-[repeating-linear-gradient(0deg,#00000030_0px,#00000030_1px,transparent_1px,transparent_3px)]
    " />

                        {/* Screen reflection */}
                        <div className="
        pointer-events-none absolute inset-0 z-20
        bg-[linear-gradient(135deg,#ffffff08,transparent_45%)]
    " />

                        {/* Status bar */}
                        <div className="flex items-center justify-between text-[8px] tracking-widest">
                            <span>20:10</span>
                            <span className="animate-pulse">● REC</span>
                            <div className="h-[6px] w-[12px] border border-current p-px">
                                <div className="h-full w-3/4 bg-current" />
                            </div>
                        </div>

                        {/* Display content */}
                        <div className="mt-1.5 flex items-center gap-2">
                            <div className="grid size-8 shrink-0 place-items-center border border-[#b8c2ad30] bg-[#b8c2ad10]">
                                <div className="flex h-5 items-center gap-[2px]">
                                    {[8, 15, 10, 19, 12, 6].map((height, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                height,
                                                animationDelay: `${i * 120}ms`,
                                            }}
                                            className="w-[2px] animate-pulse bg-[#b8c2ad]"
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="min-w-0 uppercase leading-[12px]">
                                <p className="text-[7px] tracking-[2px] opacity-60">
                                    Recording
                                </p>

                                <p className="
                relative font-bold tracking-wider
                before:absolute before:inset-0
                before:translate-x-[0.5px]
                before:text-[#b8c2ad40]
                before:content-['SYSTEM_01']
            ">
                                    SYSTEM_01
                                </p>

                                <p className="text-[8px] tracking-widest opacity-80">
                                    00:04:28
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex shrink-0 items-center gap-2">
                        <div className="flex flex-col gap-1.5">
                            {["Next", "Previous"].map((direction) => (
                                <button
                                    key={direction}
                                    aria-label={direction}
                                    className={`${metalButton} size-7`}
                                >
                                    <div className={`relative z-10 flex -space-x-[2px] drop-shadow-[0_0.3px_0_#ffffff30] ${direction === "Previous" ? "rotate-180" : ""
                                        }`}>
                                        {[0, 1].map((i) => (
                                            <div key={i} className="h-[9px] w-[8px] bg-[linear-gradient(180deg,#242424,#484848)] [clip-path:polygon(0_0,100%_50%,0_100%)]" />
                                        ))}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Play / Pause */}
                        <button
                            aria-label="Play or pause"
                            className={`${metalButton} size-[52px]`}
                        >
                            <div className="relative z-10 flex items-center gap-[3px] drop-shadow-[0_0.3px_0_#ffffff30]">
                                <div className="h-[13px] w-[12px] bg-[linear-gradient(180deg,#242424,#484848)] [clip-path:polygon(0_0,100%_50%,0_100%)]" />
                                <div className="flex gap-[2px]">
                                    {[0, 1].map((i) => (
                                        <div key={i} className="h-[13px] w-[2.5px] rounded-[0.5px] bg-[linear-gradient(180deg,#242424,#484848)] shadow-[inset_0_1px_1px_#0008]" />
                                    ))}
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}