import { Pause, Play, SkipForward, Sparkles, X } from "lucide-react";
import { useId, useRef, useState } from "react";

import { tracks } from "../retro-skeuomo/tracks";
import { usePlayback } from "../retro-skeuomo/usePlayback";
import callOutMyName from "../retro-skeuomo/video/assets/call-out-my-name.jpg";
import sawadika from "../retro-skeuomo/video/assets/sawadika.jpg";
import "./morphing-music-button.css";

const [lisa, weeknd] = tracks;
const playlist = [weeknd, lisa] as const;

export function MorphingMusicButton() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const playerId = useId();
  const { track, playing, elapsed, duration, error, toggle, step, audioProps } = usePlayback(playlist);
  const progress = duration > 0 ? Math.min(elapsed / duration, 1) : 0;
  const fallbackArtwork = track.audio === weeknd.audio ? callOutMyName : sawadika;

  function closePlayer() {
    const audio = audioProps.ref.current;
    if (audio && !audio.paused) toggle();
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div
      className="morph-music"
      data-open={open}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          closePlayer();
        }
      }}
    >
      <div className="morph-music__trigger">
        <div className="morph-music__bloom" aria-hidden="true">
          <div className="morph-music__shape"><div className="morph-music__light" /></div>
        </div>
        <button
          type="button"
          className="morph-music__orb morph-music__shape"
          aria-label={open ? "Close music player" : "Create"}
          aria-expanded={open}
          aria-controls={playerId}
          ref={trigger}
          onClick={() => open ? closePlayer() : setOpen(true)}
        >
          <span className="morph-music__light" aria-hidden="true" />
          <span className="morph-music__create" aria-hidden="true">
            <Sparkles size={15} strokeWidth={1.65} />
            Create
          </span>
          <span className="morph-music__close" aria-hidden="true">
            <X size={17} strokeWidth={1.65} />
          </span>
        </button>
      </div>

      <div className="morph-music__player-shell">
        <section
          className="morph-music__player"
          id={playerId}
          aria-label="Music player"
          inert={!open}
        >
          <img
            className="morph-music__cover"
            src={track.artwork.replace("20x20bb.jpg", "160x160bb.jpg")}
            alt=""
            width={39}
            height={39}
            onError={(event) => {
              const image = event.currentTarget;
              if (image.getAttribute("src") !== fallbackArtwork) image.src = fallbackArtwork;
            }}
          />
          <div className="morph-music__metadata" aria-live="polite">
            <div className="morph-music__title">{track.title}</div>
            <div className="morph-music__artist">{error ? "Preview unavailable" : track.artist}</div>
          </div>
          <div className="morph-music__controls">
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
              {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            </button>
            <button type="button" aria-label="Next track" onClick={() => step(1)}>
              <SkipForward size={16} fill="currentColor" />
            </button>
          </div>
          <div className="morph-music__progress" aria-hidden="true">
            <div style={{ transform: `scaleX(${progress})` }} />
          </div>
        </section>
      </div>
      <span className="sr-only" role="status">{error && open ? "Playback unavailable. Try again or skip to the next track." : ""}</span>
      <audio {...audioProps} preload="none" />
    </div>
  );
}

export default function MorphingMusicButtonDemo() {
  return (
    <main className="morph-music-stage">
      <MorphingMusicButton />
    </main>
  );
}
