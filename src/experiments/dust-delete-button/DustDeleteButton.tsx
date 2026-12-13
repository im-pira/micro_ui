import { Check, Trash2 } from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { DISSOLVE_MS, DustParticles } from "./DustParticles";
import "./dust-delete-button.css";

const defaultLabels = {
  trigger: "Delete",
  pending: "Deleting…",
  deleted: "Deleted",
  error: "Couldn’t delete. Try again.",
};

const DEFAULT_HOLD_MS = 1100;
const holdEase = [0.14, 0, 0.86, 1] as const;
const easeOut = [0.23, 1, 0.32, 1] as const;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export type DustDeleteButtonProps = {
  radius?: CSSProperties["borderRadius"];
  holdDurationMs?: number;
  labels?: Partial<typeof defaultLabels>;
  onDelete?: () => void | Promise<void>;
};

type Phase = "idle" | "pending" | "deleted" | "dissolving" | "gone" | "restoring";
type HoldInput = { pointerId: number } | { key: " " | "Enter" };

function subscribeToReducedMotion(notify: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function DustDeleteButton({
  radius = 9,
  holdDurationMs = DEFAULT_HOLD_MS,
  labels,
  onDelete,
}: DustDeleteButtonProps) {
  const text = { ...defaultLabels, ...labels };
  const [phase, setPhase] = useState<Phase>("idle");
  const [failed, setFailed] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
  const hintId = useId();
  const surface = useRef<HTMLDivElement>(null);
  const heldInput = useRef<HoldInput | null>(null);
  const fillAnimation = useRef<ReturnType<typeof animate> | null>(null);
  const progress = useMotionValue(0);
  const waveX = useTransform(progress, [0, 1], ["-100%", "0%"]);

  const pending = phase === "pending";
  const succeeded = phase === "deleted" || phase === "dissolving" || phase === "gone";
  const holdMs = Number.isFinite(holdDurationMs) && holdDurationMs > 0 ? holdDurationMs : DEFAULT_HOLD_MS;

  const reverseFill = useCallback(() => {
    const velocity = Math.min(progress.getVelocity(), (1 - progress.get()) * 18);
    fillAnimation.current?.stop();
    fillAnimation.current = animate(progress, 0, reduceMotion
      ? { duration: 0.12, ease: easeOut }
      : { type: "spring", stiffness: 230, damping: 28, mass: 0.8, velocity, restDelta: 0.001 });
  }, [progress, reduceMotion]);

  const cancelHold = useCallback(() => {
    if (!heldInput.current) return;
    heldInput.current = null;
    reverseFill();
  }, [reverseFill]);

  const endPointerHold = useCallback((pointerId: number) => {
    const input = heldInput.current;
    if (input && "pointerId" in input && input.pointerId === pointerId) cancelHold();
  }, [cancelHold]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) cancelHold();
    };
    const handlePointerEnd = (event: globalThis.PointerEvent) => endPointerHold(event.pointerId);

    window.addEventListener("blur", cancelHold);
    window.addEventListener("pointerup", handlePointerEnd, true);
    window.addEventListener("pointercancel", handlePointerEnd, true);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("blur", cancelHold);
      window.removeEventListener("pointerup", handlePointerEnd, true);
      window.removeEventListener("pointercancel", handlePointerEnd, true);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [cancelHold, endPointerHold]);

  useEffect(() => () => {
    fillAnimation.current?.stop();
  }, []);

  const dissolveDuration = reduceMotion ? 240 : DISSOLVE_MS;
  useEffect(() => {
    if (phase === "deleted") {
      const timer = window.setTimeout(() => setPhase("dissolving"), 780);
      return () => window.clearTimeout(timer);
    }
    if (phase === "dissolving") {
      const timer = window.setTimeout(() => setPhase("gone"), dissolveDuration);
      return () => window.clearTimeout(timer);
    }
  }, [phase, dissolveDuration]);

  useEffect(() => {
    if (phase !== "gone") return;
    progress.set(0);
    const timer = window.setTimeout(() => setPhase("restoring"), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, progress]);

  async function completeHold(input: HoldInput) {
    if (heldInput.current !== input) return;

    heldInput.current = null;
    setPhase("pending");
    try {
      await onDelete?.();
      setPhase("deleted");
    } catch {
      reverseFill();
      setFailed(true);
      setPhase("idle");
    }
  }

  function startHold(input: HoldInput) {
    if ((phase !== "idle" && phase !== "restoring") || heldInput.current) return false;

    setFailed(false);
    heldInput.current = input;
    fillAnimation.current?.stop();
    // A fresh press always requires a full hold, even during the previous release animation.
    fillAnimation.current = animate(progress, 1, {
      duration: holdMs / 1000,
      ease: holdEase,
      onComplete: () => { void completeHold(input); },
    });
    return true;
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    if (startHold({ pointerId: event.pointerId })) event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && heldInput.current) {
      event.stopPropagation();
      cancelHold();
      return;
    }
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) startHold({ key: event.key });
  }

  function handleKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    const input = heldInput.current;
    if (input && "key" in input && input.key === event.key) cancelHold();
  }

  return (
    <div className="relative inline-block h-10 w-[116px] max-w-full align-middle">
      <span id={hintId} className="sr-only">Press and hold to delete.</span>
      <span role="status" className="sr-only">
        {succeeded ? text.deleted : pending ? text.pending : ""}
      </span>

      {phase !== "gone" && (
        <div className="absolute inset-0 drop-shadow-[0_3px_5px_#00000035]">
          <motion.div
            ref={surface}
            initial={phase === "restoring" ? { opacity: 0, scale: reduceMotion ? 1 : 0.97 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0.18 : 0.26, ease: easeOut }}
            onAnimationComplete={() => setPhase((current) => current === "restoring" ? "idle" : current)}
            style={{ borderRadius: radius }}
            data-dissolving={phase === "dissolving" || undefined}
            className="dust-delete-surface relative size-full overflow-clip bg-[#262427] text-sm font-medium tracking-tight text-neutral-100"
          >
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: succeeded ? 0 : 1 }}
              transition={{ duration: 0.18, ease: easeOut }}
              className="pointer-events-none absolute inset-0 overflow-hidden bg-linear-to-b from-[#EF233C] via-[#df1d33] to-[#cf162e]"
            >
              <motion.div
                data-hold-wave
                style={{ x: waveX }}
                className="absolute inset-y-0 left-0 w-[calc(100%+1.25rem)]"
              >
                <div className="dust-delete-wave absolute inset-0 bg-[#ff452d]/70" />
                <div className="dust-delete-wave absolute inset-y-0 left-0 right-1.5 bg-linear-to-b from-[#b5122b] to-[#900c23]" />
              </motion.div>
            </motion.div>

            <motion.button
              type="button"
              inert={succeeded}
              aria-disabled={pending}
              aria-label={pending ? text.pending : text.trigger}
              aria-describedby={hintId}
              title="Press and hold to delete"
              onPointerDown={handlePointerDown}
              onLostPointerCapture={(event) => endPointerHold(event.pointerId)}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onBlur={cancelHold}
              onContextMenu={(event) => event.preventDefault()}
              initial={false}
              animate={{ opacity: succeeded ? 0 : 1 }}
              transition={{ duration: 0.13, ease: easeOut }}
              className="absolute inset-0 flex size-full cursor-pointer touch-none select-none items-center justify-center gap-1.5 px-3 text-white
                focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-white/70
                aria-disabled:cursor-wait [-webkit-touch-callout:none]"
            >
              <Trash2 aria-hidden="true" size={14} strokeWidth={1.7} className="shrink-0" />
              <span className="truncate">{pending ? text.pending : text.trigger}</span>
            </motion.button>

            <motion.div
              aria-hidden="true"
              data-active={succeeded}
              initial={false}
              animate={{ opacity: succeeded ? 1 : 0 }}
              transition={{ duration: 0.18, delay: succeeded ? 0.13 : 0, ease: easeOut }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 px-3 text-neutral-200"
            >
              <Check aria-hidden="true" size={14} strokeWidth={2} className="shrink-0" />
              <span className="truncate">{text.deleted}</span>
            </motion.div>
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_#ffffff13,inset_0_1px_0_#ffffff19]" />
          </motion.div>
        </div>
      )}

      {phase === "dissolving" && !reduceMotion && <DustParticles surface={surface} />}
      {failed && (
        <p role="alert" className="absolute top-full left-1/2 mt-2 w-max max-w-56 -translate-x-1/2 text-center text-xs text-rose-300">
          {text.error}
        </p>
      )}
    </div>
  );
}

export default function DustDeleteButtonDemo() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0c0c0d] px-6">
      <DustDeleteButton />
    </main>
  );
}
