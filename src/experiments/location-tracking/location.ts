export type Stage = "idle" | "menu" | "location" | "picker" | "duration" | "preview";
export type Mode = "pin" | "request" | "live";
export type Point = { x: number; y: number };

export const CENTER = { x: 360, y: 220 };
export const spring = { type: "spring" as const, stiffness: 380, damping: 34, mass: 0.8 };
export const iconButton = "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 active:scale-95";
export const primaryButton = "cursor-pointer rounded-lg bg-gradient-to-b from-neutral-700 to-neutral-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm ring-1 ring-black/10 transition-transform active:scale-[0.97] disabled:cursor-default disabled:opacity-40";

export function getAddress(point: Point) {
    if (point.x < 240) return ["Warren Street", "Westbrook"];
    if (point.x > 480) return ["Willow Park", "North Quarter"];
    if (point.y > 300) return ["Dean Street", "Westbrook"];
    return ["Hawthorne Avenue", "Westbrook"];
}


export const easeOut = [0.23, 1, 0.32, 1] as const;

export function formatTime(timestamp: number) {
    return new Date(timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatAddress(point: Point) {
    return getAddress(point).join(", ");
}
