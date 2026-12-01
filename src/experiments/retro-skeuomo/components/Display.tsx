import { useEffect, useState } from "react";
import type { Track } from "../tracks";

function formatTime(seconds: number) {
    const wholeSeconds = Math.floor(seconds);
    return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

const clockFormat = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

function Clock() {
    const [time, setTime] = useState(() => clockFormat.format(new Date()));

    useEffect(() => {
        let timer: number;
        function update() {
            const now = new Date();
            setTime(clockFormat.format(now));
            timer = window.setTimeout(update, 60_000 - now.getTime() % 60_000);
        }
        update();
        return () => window.clearTimeout(timer);
    }, []);

    return <time aria-label="Local time" className="tabular-nums">{time}</time>;
}

function Artwork({ track }: { track: Track }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className="grid size-8 shrink-0 place-items-center overflow-hidden border border-[#b8c2ad30] bg-[#b8c2ad10]">
            {failed ? (
                <span aria-hidden="true">♫</span>
            ) : (
                <img className="size-full object-cover [image-rendering:pixelated]" src={track.artwork}
                    alt="" width={20} height={20} onError={() => setFailed(true)} />
            )}
        </div>
    );
}

export function Display({ track, playing, elapsed, duration, error }: {
    track: Track;
    playing: boolean;
    elapsed: number;
    duration: number;
    error: boolean;
}) {
    return (
        <div className="
            relative isolate h-[66px] min-w-0 flex-1 overflow-hidden rounded-[5px] p-2
            bg-[linear-gradient(145deg,#1c1e1b,#111310)] font-mono text-[9px] text-[#b8c2ad]
            shadow-[inset_0_3px_6px_#000,inset_0_0_12px_#0008,0_1px_1px_#ffffff35]
            [text-shadow:0_0_4px_#b8c2ad40]
        ">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-[repeating-linear-gradient(0deg,#00000030_0px,#00000030_1px,transparent_1px,transparent_3px)]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(135deg,#ffffff08,transparent_45%)]" />

            <div className="flex items-center justify-between gap-1 text-[8px] tracking-widest">
                <Clock />
                <span role="status">{error ? "UNAVAILABLE" : playing ? "● PLAY" : "Ⅱ PAUSE"}</span>
                <div aria-hidden="true" className="h-[6px] w-[12px] shrink-0 border border-current p-px">
                    <div className="h-full bg-current" style={{ width: duration ? `${Math.min(100, elapsed / duration * 100)}%` : 0 }} />
                </div>
            </div>

            <div className="mt-1.5 flex items-center gap-2">
                <Artwork key={track.artwork} track={track} />
                <div className="min-w-0 uppercase leading-[11px]">
                    <div aria-live="polite">
                        <p className="truncate text-[7px] tracking-widest opacity-70" title={track.artist}>{track.artist}</p>
                        <p className="truncate font-bold tracking-wider" title={track.title}>{track.title}</p>
                    </div>
                    <p aria-label="Playback time" className="whitespace-nowrap text-[8px] tabular-nums opacity-80">
                        {formatTime(elapsed)} / {duration ? formatTime(duration) : "–:––"}
                    </p>
                </div>
            </div>
        </div>
    );
}
