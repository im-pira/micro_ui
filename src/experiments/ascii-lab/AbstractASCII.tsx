import ASCIIVideoRenderer from "./ASCIIVideoRenderer";
import smokeAsset from "./assets/smoke.mov";

export default function AbstractASCII() {
    return (
        <ASCIIVideoRenderer
            src={smokeAsset}
            chars=".+/7135"
            color="#6f6cff"
            cellSize={4}
            threshold={25}
        />
    );
}
