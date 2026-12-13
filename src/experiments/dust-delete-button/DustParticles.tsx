import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

export const DISSOLVE_MS = 1550;
const SWEEP_MS = 1000;

function cornerRadius(value: string, width: number, height: number) {
  const [horizontal, vertical = horizontal] = value.split(" ");
  const length = (part: string, size: number) =>
    parseFloat(part) * (part.endsWith("%") ? size / 100 : 1);

  return { x: length(horizontal, width), y: length(vertical, height) };
}

function sampleSurface(surface: HTMLElement, bounds: DOMRect) {
  const sample = document.createElement("canvas");
  sample.width = Math.ceil(bounds.width);
  sample.height = Math.ceil(bounds.height);
  const context = sample.getContext("2d");
  if (!context || !sample.width || !sample.height) return;

  const { width, height } = sample;
  const style = getComputedStyle(surface);
  const corners = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius];
  context.beginPath();
  context.roundRect(0, 0, width, height, corners.map((corner) => cornerRadius(corner, width, height)));
  context.fillStyle = style.backgroundColor;
  context.fill();
  context.clip();

  const label = surface.querySelector('[data-active="true"] span');
  if (label) {
    const position = label.getBoundingClientRect();
    const text = getComputedStyle(label);
    context.save();
    context.beginPath();
    context.rect(position.left - bounds.left, 0, position.width, height);
    context.clip();
    context.fillStyle = text.color;
    context.font = `${text.fontWeight} ${text.fontSize} ${text.fontFamily}`;
    context.textBaseline = "middle";
    context.fillText(label.textContent ?? "", position.left - bounds.left, position.top - bounds.top + position.height / 2);
    context.restore();
  }

  const icon = surface.querySelector('[data-active="true"] svg');
  if (icon) {
    const position = icon.getBoundingClientRect();
    context.translate(position.left - bounds.left, position.top - bounds.top);
    context.scale(position.width / 24, position.height / 24);
    context.strokeStyle = getComputedStyle(icon).color;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 2.2;
    context.stroke(new Path2D("m20 6-11 11-5-5"));
  }

  return context.getImageData(0, 0, width, height);
}

type Particle = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  releaseAt: number;
  releasedAt?: number;
  life: number;
  color: string;
};

export function DustParticles({ surface }: { surface: RefObject<HTMLDivElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const element = surface.current;
    const layer = canvas.current;
    const context = layer?.getContext("2d");
    if (!element || !layer) return;

    const bounds = element.getBoundingClientRect();
    const buffer = context ? sampleSurface(element, bounds) : undefined;
    if (!context || !buffer) {
      element.setAttribute("data-dust-fallback", "");
      return () => element.removeAttribute("data-dust-fallback");
    }

    const area = layer.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    layer.width = Math.ceil(area.width * ratio);
    layer.height = Math.ceil(area.height * ratio);
    context.scale(ratio, ratio);

    const { width, height, data } = buffer;
    const offsetX = bounds.left - area.left;
    const offsetY = bounds.top - area.top;
    const step = Math.max(2, Math.ceil(Math.sqrt(width * height / 1800)));
    const particles: Particle[] = [];

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const pixelX = Math.min(width - 1, x + Math.floor(Math.random() * step));
        const pixelY = Math.min(height - 1, y + Math.floor(Math.random() * step));
        const index = (pixelY * width + pixelX) * 4;
        if (data[index + 3] < 100) continue;

        // Lift the graphite tones so individual fragments stay visible as they separate.
        const channel = (offset: number) => Math.min(255, data[index + offset] + 28);
        particles.push({
          x: offsetX + pixelX,
          y: offsetY + pixelY,
          dx: 12 + Math.random() * 74,
          dy: -9 - Math.random() * 48 + (pixelY - height / 2) * 0.4,
          size: 0.55 + Math.random() * 1.15,
          releaseAt: pixelX / width + (Math.random() - 0.5) * 0.16,
          life: 390 + Math.random() * 280,
          color: `rgb(${channel(0)} ${channel(1)} ${channel(2)})`,
        });
      }
    }

    let frame: number;
    const start = performance.now();

    function draw(now: number) {
      if (!context) return;
      const elapsed = now - start;
      const sweep = Math.min(1, Math.max(0, elapsed / SWEEP_MS));
      const easedSweep = sweep * sweep * (3 - 2 * sweep);
      // The center of the feather spans -25% to 125% with the 250% mask.
      const edge = easedSweep * 1.5 - 0.25;
      element?.style.setProperty("--dust-mask-position", `${(1 - easedSweep) * 100}%`);
      context.clearRect(0, 0, area.width, area.height);

      for (const particle of particles) {
        if (edge < particle.releaseAt) continue;
        particle.releasedAt ??= elapsed;
        const progress = (elapsed - particle.releasedAt) / particle.life;
        if (progress >= 1) continue;
        const drift = progress * progress * (3 - 2 * progress);
        const size = particle.size * (1 - progress * 0.45);
        context.globalAlpha = Math.min(1, progress * 5) * (1 - progress) ** 1.4;
        context.fillStyle = particle.color;
        context.fillRect(particle.x + particle.dx * drift, particle.y + particle.dy * drift, size, size);
      }

      if (elapsed < DISSOLVE_MS) frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      element.style.removeProperty("--dust-mask-position");
    };
  }, [surface]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute -top-20 -left-28 z-10 h-[calc(100%+10rem)] w-[calc(100%+14rem)]"
    />
  );
}
