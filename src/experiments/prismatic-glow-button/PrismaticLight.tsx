import { useEffect, useRef } from "react";

const size = 128;
const center = size / 2;
const turn = Math.PI * 2;
const samples = 192;
const spectrum = [
  [24, 63, 219],
  [27, 94, 255],
  [68, 226, 255],
  [255, 252, 230],
  [255, 218, 87],
  [255, 103, 30],
  [189, 38, 31],
];
const reflectedSpectrum = [
  [21, 42, 152],
  [32, 87, 255],
  [24, 188, 246],
  [81, 228, 143],
  [255, 209, 72],
  [255, 99, 34],
  [166, 34, 27],
];
const reflectedTail = [
  [19, 34, 112],
  [32, 78, 248],
  [43, 171, 255],
  [225, 102, 33],
  [114, 29, 22],
];

function spill(
  context: CanvasRenderingContext2D,
  angle: number,
  radius: number,
  color: string,
  opacity: number,
) {
  const x = center + Math.cos(angle) * 30;
  const y = center + Math.sin(angle) * 30;
  const light = context.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, `rgb(${color} / ${opacity})`);
  light.addColorStop(0.32, `rgb(${color} / ${opacity * 0.6})`);
  light.addColorStop(0.7, `rgb(${color} / ${opacity * 0.15})`);
  light.addColorStop(1, `rgb(${color} / 0)`);
  context.fillStyle = light;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function paintLight(ring: CanvasRenderingContext2D, bloom: CanvasRenderingContext2D, time: number) {
  const prism = ring.createConicGradient(0, center, center);
  const flares = [
    { position: -1.70 + time * 0.47 + 0.22 * Math.sin(time * 1.1), width: 0.84, strength: 1, colors: spectrum },
    { position: 1.86 + time * 0.34 + 0.24 * Math.sin(time * 0.78), width: 0.8, strength: 0.98, colors: spectrum },
  ];
  const highlights = [
    ...flares,
    { position: -0.15 + time * 0.62 - 0.24 * Math.sin(time * 0.52), width: 0.82, strength: 0.76, colors: reflectedSpectrum },
    { position: 2.9 + time * 0.38, width: 0.62, strength: 0.42, colors: reflectedSpectrum },
    { position: flares[1].position - 0.93, width: 0.53, strength: 0.72, colors: reflectedTail },
  ];

  for (let index = 0; index <= samples; index++) {
    const fraction = index / samples;
    const angle = (index % samples) / samples * turn;
    // A faint reflection connects the flares without lighting up the whole bezel.
    const warmth = (1 + Math.cos(angle - time * 0.36)) / 2;
    const channels = [14 + warmth * 8, 18 + warmth * 2, 28 - warmth * 8];
    let totalEnergy = 0.14;
    let white = 0;

    for (const { position, width, strength, colors } of highlights) {
      const offset = angle - position;
      const distance = Math.atan2(Math.sin(offset), Math.cos(offset)) / width;
      const band = ((Math.tanh(distance * 1.25) + 1) / 2) * (colors.length - 1);
      const lower = Math.min(Math.floor(band), colors.length - 2);
      const blend = band - lower;
      const energy = strength * Math.exp(-3.2 * distance ** 2);
      totalEnergy += energy;
      for (let channel = 0; channel < channels.length; channel++) {
        const start = colors[lower][channel];
        const end = colors[lower + 1][channel];
        channels[channel] += (start + (end - start) * blend) * energy;
      }

      if (colors === spectrum) {
        white += strength * Math.exp(-((distance * 5.2) ** 2));
      }
    }

    const sheen = (1 - Math.exp(-white)) * 0.56;
    const [red, green, blue] = channels.map((channel) =>
      Math.round((channel / Math.max(1, totalEnergy)) * (1 - sheen) + 255 * sheen),
    );
    prism.addColorStop(fraction, `rgb(${red} ${green} ${blue})`);
  }

  for (const context of [ring, bloom]) {
    context.clearRect(0, 0, size, size);
    context.strokeStyle = prism;
    context.lineWidth = context === bloom ? 9 : 3.9;
    context.beginPath();
    context.arc(center, center, 29.7, 0, turn);
    context.stroke();
  }

  bloom.globalCompositeOperation = "lighter";
  for (const { position, strength } of flares) {
    spill(bloom, position - 0.17, 19, "54 157 255", strength * 0.61);
    spill(bloom, position + 0.18, 21, "255 145 48", strength * 0.52);
    spill(bloom, position, 12, "255 247 213", strength * 0.94);
  }
  bloom.globalCompositeOperation = "source-over";
}

export function PrismaticLight({ paused }: { paused: boolean }) {
  const core = useRef<HTMLCanvasElement>(null);
  const halo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ring = core.current?.getContext("2d");
    const bloom = halo.current?.getContext("2d");
    if (!ring || !bloom) return;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    for (const context of [ring, bloom]) {
      context.canvas.width = size * scale;
      context.canvas.height = size * scale;
      context.scale(scale, scale);
    }

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime: number | undefined;
    let elapsed = 0;
    let visible = false;

    const draw = (timestamp: number) => {
      elapsed += lastTime === undefined ? 0 : Math.min(timestamp - lastTime, 40) / 1000;
      lastTime = timestamp;
      paintLight(ring, bloom, elapsed);
      frame = requestAnimationFrame(draw);
    };

    function updateAnimation() {
      cancelAnimationFrame(frame);
      lastTime = undefined;
      if (visible && !paused && !motionPreference.matches && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    }

    paintLight(ring, bloom, elapsed);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateAnimation();
    });
    observer.observe(ring.canvas);
    motionPreference.addEventListener("change", updateAnimation);
    document.addEventListener("visibilitychange", updateAnimation);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motionPreference.removeEventListener("change", updateAnimation);
      document.removeEventListener("visibilitychange", updateAnimation);
    };
  }, [paused]);

  return (
    <>
      <canvas ref={halo} className="prismatic-button__halo" />
      <canvas ref={core} className="prismatic-button__light" />
    </>
  );
}
