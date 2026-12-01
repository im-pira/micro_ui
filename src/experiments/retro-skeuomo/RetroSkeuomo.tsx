import { Controls } from "./components/Controls";
import { Display } from "./components/Display";
import { Speaker } from "./components/Speaker";
import { tracks } from "./tracks";
import { usePlayback } from "./usePlayback";

export default function RetroSkeuomo() {
    const { track, playing, elapsed, duration, error, toggle, step, audioProps } = usePlayback(tracks);

    return (
        <div className="flex min-h-screen items-center justify-center px-3">
            <div className="relative w-full max-w-[450px]">
                {/* Metallic enclosure */}
                <div className="
                    relative w-full rounded-full p-[10px]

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
                        overflow-hidden rounded-full px-6 py-4 max-[440px]:px-4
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
                        <Speaker />
                        <Display track={track} playing={playing} elapsed={elapsed} duration={duration} error={error} />
                        <Controls playing={playing} onToggle={toggle} onNext={() => step(1)} onPrevious={() => step(-1)} />
                    </div>
                </div>

                <audio {...audioProps} preload="metadata" />
                <div className="absolute inset-x-0 top-full mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-neutral-500">
                    <span>Previews provided courtesy of iTunes</span>
                    <a href={track.store} target="_blank" rel="noreferrer" aria-label={`Get ${track.title} on iTunes`}>
                        <img
                            src="https://tools.applemediaservices.com/api/badges/get-it-on-itunes/badge/en-us?size=250x83"
                            alt="Get it on iTunes"
                            width={90}
                            height={30}
                            className="h-[30px] w-auto"
                        />
                    </a>
                </div>
            </div>
        </div>
    );
}
