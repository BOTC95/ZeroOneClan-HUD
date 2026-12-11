import { useState } from "react";
import "./healthVisual.css";
import { avatarSources } from "./agentFallback";
import PlayerCamera from "./../Camera/Camera";
import SidePortrait from "./SidePortrait";

import { Skull } from "./../../assets/Icons";
import { useConfig } from "../../API/contexts/actions";
import { apiUrl } from "../../API";

interface IProps {
  steamid: string;
  url: string | null;
  slot?: number;
  height?: number;
  width?: number;
  showSkull?: boolean;
  showCam?: boolean;
  sidePlayer?: boolean;
  fallbackAgent?: string;
  teamId?: string | null
}
const Avatar = (
  { steamid, url, height, width, showCam, showSkull, sidePlayer, teamId, fallbackAgent }: IProps,
) => {
  const data = useConfig("display_settings");

  const logo = teamId ? `${apiUrl}api/teams/logo/${teamId}` : undefined;
  const agent = fallbackAgent ? `${import.meta.env.BASE_URL}${fallbackAgent}` : undefined;
  const sources = avatarSources(url, agent, logo, data?.replace_avatars);
  const signature = JSON.stringify(sources);
  const [failure, setFailure] = useState({signature:'', index:0});
  const index = failure.signature === signature ? failure.index : 0;
  const avatarUrl = sources[index];
  const next = () => setFailure({signature, index:index+1});
  if(!avatarUrl && !showCam && !sidePlayer) return null;
  return (
    <div className="avatar">
      {showSkull
        ? <Skull height={height} width={width} />
        : (
          avatarUrl ? sidePlayer ? <SidePortrait key={avatarUrl} src={avatarUrl} onError={next} /> : <img
            key={avatarUrl}
            src={avatarUrl}
            onError={next}
            height={height}
            width={width}
            alt={"Avatar"}
          /> : null
        )}
      {(sidePlayer || showCam) && <div className="videofeed">
        <PlayerCamera steamid={steamid} visible={!!showCam} mirror={!sidePlayer} />
      </div>}

    </div>
  );
};
export default Avatar;