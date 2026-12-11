import "../SideBoxes/sideboxes.scss";
import { useState } from "react";
import { assignAgents } from "../Players/agentFallback";
import TeamBox from "./../Players/TeamBox";
import MatchBar from "../MatchBar/MatchBar";
import Observed from "./../Players/Observed";
import RadarMaps from "./../Radar/RadarMaps";

import FreezeTime, { useFreezePresentation } from "../FreezeTime/FreezeTime";
import Killfeed from "../Killfeed/Killfeed";
import Overview from "../Overview/Overview";
import { CSGO } from "csgogsi";
import { Match } from "../../API/types";
import { useAction, useConfig } from "../../API/contexts/actions";
import Sponsors from "../Sponsors/Sponsors";

interface Props {
  game: CSGO,
  match: Match | null
}
/*
interface State {
  winner: Team | null,
  showWin: boolean,
  forceHide: boolean
}*/

const Layout = ({game,match}: Props) => {
  const [ forceHide, setForceHide ] = useState(false);

  useAction('boxesState', (state) => {
    if (state === "show") {
       setForceHide(false);
    } else if (state === "hide") {
      setForceHide(true);
    }
  });

  const left = game.map.team_ct.orientation === "left" ? game.map.team_ct : game.map.team_t;
  const right = game.map.team_ct.orientation === "left" ? game.map.team_t : game.map.team_ct;

  const agents = assignAgents(game.players);
  const leftPlayers = game.players.filter(player => player.team.side === left.side);
  const rightPlayers = game.players.filter(player => player.team.side === right.side);
  const isFreezetime = game.phase_countdowns.phase ? game.phase_countdowns.phase === "freezetime" : game.round?.phase === "freezetime";
  const settings = useConfig("display_settings");
  const hasEventText = !!String(settings?.scoreboard_event_text ?? "").trim();
  const presentation = useFreezePresentation(game);
  const showPresentation = !!isFreezetime && !forceHide && presentation.mode !== "none";
  return (
    <div className={`layout ${isFreezetime ? "z168-freeze" : ""} ${showPresentation ? "z12-presentation" : ""} ${hasEventText ? "z121-has-event" : ""}`}>
      <Sponsors />
      <Killfeed />
      <Overview match={match} map={game.map} players={game.players || []} />
      <RadarMaps match={match} map={game.map} game={game} />
      <MatchBar map={game.map} phase={game.phase_countdowns} bomb={game.bomb} match={match} isFreezetime={!!isFreezetime} showLossBonus={!!isFreezetime && !forceHide} />




      <Observed player={game.player} fallbackAgent={game.player ? agents[game.player.steamid] : undefined} />
      {showPresentation && <FreezeTime presentation={presentation} left={left} right={right} leftPlayers={leftPlayers} rightPlayers={rightPlayers} agents={agents} />}

      <TeamBox agents={agents} team={left} players={leftPlayers} side="left" current={game.player} />
      <TeamBox agents={agents} team={right} players={rightPlayers} side="right" current={game.player} />



    </div>
  );
}
export default Layout;
