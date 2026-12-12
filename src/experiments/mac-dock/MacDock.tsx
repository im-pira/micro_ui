import { useEffect, useLayoutEffect, useRef, useState } from "react";
import MacDockPanel from "./MacDockPanel";
import chromeAsset from "./assets/chrome.png";
import cursorAsset from "./assets/cursor.png";
import dockerAsset from "./assets/docker.png";
import insomniaAsset from "./assets/insomnia.png";
import instagramAsset from "./assets/instagram.png";
import musicAsset from "./assets/music.png";
import phantomAsset from "./assets/phantom.png";
import twitchAsset from "./assets/twitch.png";
import whatsappAsset from "./assets/whatsapp.png";
import youtubeAsset from "./assets/youtube.png";

export default function MacDock() {
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const frame = useRef<number | null>(null);
  const targetX = useRef<number | null>(null);

  const [mouseX, setMouseX] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const [magnification, setMagnification] = useState(0.48);
  const [dockSize, setDockSize] = useState(1.7);

  const apps = [
    { name: "Chrome", icon: chromeAsset, scale: "scale-[1.4]" },
    { name: "Music", icon: musicAsset, scale: "scale-[1.72]" },
    { name: "Cursor", icon: cursorAsset, scale: "scale-[2.6]" },
    { name: "Docker", icon: dockerAsset, scale: "scale-[0.70]" },
    { name: "Youtube", icon: youtubeAsset, scale: "scale-[0.70]" },
    { name: "Twitch", icon: twitchAsset, scale: "scale-[0.8]", bg: "h-[24px] w-[21px] rounded-[6px]" },
    { name: "Whatsapp", icon: whatsappAsset, scale: "scale-[1.20]", bg: "h-[22px] w-[22px] rounded-[7px]" },
    { name: "Phantom", icon: phantomAsset, scale: "scale-[0.6]", bg: "h-[24px] w-[21px] rounded-[6px]" },
    { name: "Instagram", icon: instagramAsset, scale: "scale-[0.9]", bg: "h-[24px] w-[21px] rounded-[6px]" },
    { name: "Insomnia", icon: insomniaAsset, scale: "scale-[0.8]", bg: "h-[24px] w-[21px] rounded-[6px]" },
  ];

  const animate = () => {
    setMouseX((current) => {
      if (targetX.current === null) return null;
      if (current === null) return targetX.current;

      const next = current + (targetX.current - current) * 0.12;

      return Math.abs(next - targetX.current) < 0.1 ? targetX.current : next;
    });

    frame.current = requestAnimationFrame(animate);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    targetX.current = e.clientX;

    if (!frame.current) frame.current = requestAnimationFrame(animate);
  };

  const resetDock = () => {
    targetX.current = null;
    setMouseX(null);
    setHovered(null);

    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  };

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  useLayoutEffect(() => {
    const icons = iconRefs.current;
    const zooms = icons.map((icon) => {
      if (!icon || mouseX === null) return 1;
      const rect = icon.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const influence = Math.max(0, 1 - Math.abs(mouseX - center) / 120);
      const smooth = influence * influence * (3 - 2 * influence);
      return 1 + smooth * magnification;
    });

    icons.forEach((icon, index) => {
      if (!icon) return;
      const zoom = zooms[index];
      icon.style.transform = `translateY(-${(zoom - 1) * 24}px) scale(${zoom})`;
    });
  }, [mouseX, magnification, dockSize, hovered]);

  return (
    <main className="relative h-screen overflow-hidden bg-[#0d0d0f]">
      <div className="absolute left-1/2 top-[28%] -translate-x-1/2">
        <MacDockPanel
          magnification={magnification}
          setMagnification={setMagnification}
          size={dockSize}
          setSize={setDockSize}
        />
      </div>

      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetDock}
        style={{
          transform: `translateX(-50%) scale(${dockSize})`,
        }}
        className="absolute bottom-8 left-1/2 w-fit inline-flex origin-bottom items-center gap-1 rounded-[12px] border border-white/10 bg-gradient-to-b from-white/[0.14] via-white/[0.07] to-black/20 px-2 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-2xl"
      >
        <span className="pointer-events-none absolute inset-x-1 top-1 h-[32%] rounded-[9px] bg-gradient-to-b from-white/[0.10] to-transparent blur-[0.3px]" />

        {apps.map((app, index) => {
          return (
            <button
              key={app.name}
              ref={(el) => {
                iconRefs.current[index] = el;
              }}
              aria-label={app.name}
              onMouseEnter={() => setHovered(index)}
              className="group relative z-10 flex h-5 w-8 shrink-0 origin-bottom items-center justify-center"
              style={{
                transition: "transform 100ms cubic-bezier(0.16,1,0.3,1)",
              }}
            >
              <div className="relative flex items-center justify-center">
                {app.bg && (
                  <span className={`absolute bg-[#fff] ${app.bg}`} />
                )}

                <img
                  src={app.icon}
                  alt={app.name}
                  className={`relative z-10 h-10 w-10 max-w-none object-contain ${app.scale}`}
                />
              </div>

              <span
                className={`pointer-events-none absolute -top-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 whitespace-nowrap transition-all duration-150 ${hovered === index
                  ? "opacity-100 -translate-y-1"
                  : "opacity-0"
                  }`}
              >
                <span className="mt-2 text-[4px] font-light tracking-wide text-white/65">
                  {app.name}
                </span>

                <span className="h-[2px] w-[2px] rounded-full bg-white/55 shadow-[0_0_1px_rgba(255,255,255,0.25)]" />
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
