import PlayerCamera from "./Camera";
import "./index.scss";

export default function CameraContainer({ observedSteamid }: { observedSteamid: string | null }) {
    return <div id="cameras-container">{observedSteamid && <PlayerCamera steamid={observedSteamid} visible={true} />}</div>;
}
