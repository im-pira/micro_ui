import { useEffect, useRef, useState } from "react";
import type { Track } from "./tracks";

export function usePlayback(tracks: readonly [Track, ...Track[]]) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const activeIndex = useRef(0);
    const playRequest = useRef({ id: 0 });
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [duration, setDuration] = useState(0);
    const [error, setError] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        const request = playRequest.current;
        return () => {
            request.id++;
            audio?.pause();
        };
    }, []);

    function play(audio: HTMLAudioElement) {
        const request = ++playRequest.current.id;
        setError(false);
        void audio.play().catch(() => {
            if (request === playRequest.current.id) setError(true);
        });
    }

    function select(next: number, autoplay: boolean) {
        const audio = audioRef.current;
        if (!audio) return;

        playRequest.current.id++;
        activeIndex.current = next;
        audio.src = tracks[next].audio;
        setIndex(next);
        setElapsed(0);
        setDuration(0);
        setPlaying(false);
        setError(false);
        if (autoplay) play(audio);
    }

    function step(offset: -1 | 1, autoplay = false) {
        const audio = audioRef.current;
        if (!audio) return;
        select((activeIndex.current + offset + tracks.length) % tracks.length, autoplay || !audio.paused);
    }

    function toggle() {
        const audio = audioRef.current;
        if (!audio) return;
        if (!audio.paused) {
            playRequest.current.id++;
            audio.pause();
        } else if (audio.error) {
            select(activeIndex.current, true);
        } else {
            play(audio);
        }
    }

    const syncPlaying = () => {
        const audio = audioRef.current;
        setPlaying(Boolean(audio && !audio.paused && !audio.ended && !audio.error));
    };
    const syncDuration = () => {
        const value = audioRef.current?.duration ?? 0;
        setDuration(Number.isFinite(value) ? value : 0);
    };

    return {
        track: tracks[index],
        playing,
        elapsed,
        duration,
        error,
        toggle,
        step,
        audioProps: {
            ref: audioRef,
            src: tracks[0].audio,
            onPlay: syncPlaying,
            onPause: syncPlaying,
            onTimeUpdate: () => setElapsed(audioRef.current?.currentTime ?? 0),
            onLoadedMetadata: syncDuration,
            onDurationChange: syncDuration,
            onEnded: () => step(1, true),
            onError: () => {
                setPlaying(false);
                setError(Boolean(audioRef.current?.error));
            },
        },
    };
}
