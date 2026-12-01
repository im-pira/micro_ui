const holes = [1, 7, 14, 21].flatMap((count, ring) =>
    Array.from({ length: count }, (_, index) => {
        const angle = index / count * Math.PI * 2 + ring * 0.2;
        const radius = ring * 9;
        return {
            left: `${50 + Math.cos(angle) * radius / 64 * 100}%`,
            top: `${50 + Math.sin(angle) * radius / 64 * 100}%`,
        };
    }),
);

export function Speaker() {
    return (
        <div className="relative size-16 shrink-0 max-[440px]:size-9" aria-hidden="true">
            {holes.map((position, index) => (
                <span key={index} style={position} className="
                    absolute size-[8.6%] -translate-x-1/2 -translate-y-1/2 rounded-full
                    bg-[linear-gradient(180deg,#181916_0%,#292a27_55%,#30312e_100%)]
                    shadow-[inset_0_1.5px_1.5px_#000b,inset_0.8px_0.5px_1px_#0008,inset_-0.5px_0_0.5px_#0004,0_0.7px_0.5px_#ffffff45,0_-0.5px_0.5px_#0004]
                " />
            ))}
        </div>
    );
}
