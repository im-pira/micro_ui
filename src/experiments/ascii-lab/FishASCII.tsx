import ASCIIVideoRenderer from "./ASCIIVideoRenderer";
import fishAsset from "./assets/fish.mov";

export default function FishASCII() {
    return (
        <ASCIIVideoRenderer
            src={fishAsset}
            chars="01"
            color="#333"
            cellSize={7}
            threshold={55}
        />
    );
}