import type { ComponentPropsWithRef, CSSProperties } from "react";
import "./glow-button.css";

export type GlowButtonProps = ComponentPropsWithRef<"button"> & {
  /** A pixel value or any CSS border-radius value. */
  radius?: CSSProperties["borderRadius"];
  /** Time for one rotation, in milliseconds. */
  animationDurationMs?: number;
  /** Opacity of the soft glow, from 0 to 1. */
  glowIntensity?: number;
};

type GlowButtonStyle = CSSProperties & {
  "--glow-button-radius"?: string;
  "--glow-button-duration"?: string;
  "--glow-button-intensity"?: number;
};

export function GlowButton({
  radius,
  animationDurationMs,
  glowIntensity,
  children = "Get started",
  className = "",
  style,
  type = "button",
  ...props
}: GlowButtonProps) {
  const customStyle: GlowButtonStyle = {
    "--glow-button-radius": typeof radius === "number" ? `${radius}px` : radius,
    "--glow-button-duration": animationDurationMs === undefined ? undefined : `${animationDurationMs}ms`,
    "--glow-button-intensity": glowIntensity,
    ...style,
  };

  return (
    <button
      {...props}
      type={type}
      style={customStyle}
      className={`
        glow-button group/glow relative isolate inline-flex min-h-12 cursor-pointer items-center justify-center
        rounded-[var(--glow-button-radius,9999px)] bg-linear-to-b from-[#2a2a2c] to-[#1b1b1d] px-7 py-3
        text-sm font-medium tracking-tight text-neutral-100
        shadow-[inset_0_0_0_1px_#ffffff12,inset_0_1px_0_#ffffff0d,0_4px_12px_#00000040]
        transition-transform duration-150 ease-[cubic-bezier(.23,1,.32,1)] enabled:active:scale-[.97]
        focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400
        disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:enabled:active:scale-100
        ${className}
      `}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 ease-in-out
          pointer-fine:group-hover/glow:group-enabled/glow:opacity-100"
      >
        <span className="absolute inset-0 rounded-[inherit] opacity-[var(--glow-button-intensity,.85)] blur-[7px]">
          <span className="glow-button-rim absolute inset-0 overflow-hidden rounded-[inherit] p-[3px]" />
        </span>
        <span className="glow-button-rim absolute inset-0 overflow-hidden rounded-[inherit] p-[1.5px]" />
      </span>
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

export default function GlowButtonDemo() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0a0a0a] px-6">
      <GlowButton />
    </main>
  );
}
