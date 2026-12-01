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

    transition-[transform,filter,box-shadow] duration-150 motion-reduce:transition-none
    hover:brightness-105

    active:scale-[0.97]
    active:brightness-90
    active:shadow-[0_0_0_0.5px_#00000060,inset_0_1px_2px_#00000050,0_1px_2px_#00000040]
`;

const triangle = "bg-[linear-gradient(180deg,#242424,#484848)] [clip-path:polygon(0_0,100%_50%,0_100%)]";
const pauseBar = "h-[13px] w-[2.5px] rounded-[0.5px] bg-[linear-gradient(180deg,#242424,#484848)] shadow-[inset_0_1px_1px_#0008]";

export function Controls({ playing, onNext, onPrevious, onToggle }: {
    playing: boolean;
    onNext: () => void;
    onPrevious: () => void;
    onToggle: () => void;
}) {
    return (
        <div className="flex shrink-0 items-center gap-2">
            <div className="flex flex-col gap-1.5">
                {(["Next", "Previous"] as const).map((direction) => (
                    <button
                        key={direction}
                        type="button"
                        aria-label={`${direction} track`}
                        onClick={direction === "Next" ? onNext : onPrevious}
                        className={`${metalButton} size-7`}
                    >
                        <span aria-hidden="true" className={`relative z-10 flex -space-x-[2px] drop-shadow-[0_0.3px_0_#ffffff30] ${direction === "Previous" ? "rotate-180" : ""}`}>
                            <span className={`${triangle} h-[9px] w-[8px]`} />
                            <span className={`${triangle} h-[9px] w-[8px]`} />
                        </span>
                    </button>
                ))}
            </div>

            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={onToggle} className={`${metalButton} size-[52px]`}>
                <span aria-hidden="true" className="relative z-10 flex items-center gap-[2px] drop-shadow-[0_0.3px_0_#ffffff30]">
                    {playing ? (
                        <>
                            <span className={pauseBar} />
                            <span className={pauseBar} />
                        </>
                    ) : <span className={`${triangle} h-[13px] w-[12px]`} />}
                </span>
            </button>
        </div>
    );
}
