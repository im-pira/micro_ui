import { useState } from "react";

export function useCameraControls() {
    const [dialValue, setDialValue] = useState(50);
    const [mode, setMode] = useState<"M" | "S" | "A">("S");
    const [aeLocked, setAeLocked] = useState(false);
    const [recording, setRecording] = useState(false);

    const rotateDial = (direction: "left" | "right") => {
        setDialValue((value) =>
            Math.max(0, Math.min(100, value + (direction === "right" ? 5 : -5))),
        );
    };

    const cycleMode = () => {
        setMode((current) => {
            if (current === "M") return "S";
            if (current === "S") return "A";
            return "M";
        });
    };

    return {
        dialValue,
        mode,
        aeLocked,
        recording,

        rotateDial,
        cycleMode,
        toggleAeLock: () => setAeLocked((value) => !value),
        toggleRecording: () => setRecording((value) => !value),
    };
}
