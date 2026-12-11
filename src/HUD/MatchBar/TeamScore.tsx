import * as I from "csgogsi";
import { Timer } from "./MatchBar";
import TeamLogo from './TeamLogo';
import PlantDefuse from "../Timers/PlantDefuse"
import { onGSI } from "../../API/contexts/actions";
import WinAnnouncement from "./WinIndicator";
import { useConfig } from "../../API/contexts/actions";
import FireLayer from "../Fire/FireLayer";
import { resolveFireStyle, teamFire } from "../Fire/fireLogic";
import { useEffect, useRef, useState } from "react";

interface IProps {
  orientation: "left" | "right";
  timer: Timer | null;
  team: I.Team;
  mapOver: boolean;
  bombState?: string;
  roundNumber: number;
  isFreezetime: boolean;
  isPaused: boolean;
  roundWinReason?: string;
  winStreak?: number;
}

const TeamScore = ({orientation, timer, team, mapOver, bombState, roundNumber, isFreezetime, isPaused, roundWinReason, winStreak = 0}: IProps) => {
    const display = useConfig("display_settings");
    const fireStyle = resolveFireStyle(display?.fire_effect_style);
    const onFire = teamFire(winStreak, fireStyle, display?.fire_effect_test === "preview" && orientation === "left");
    const [ result, setResult ] = useState<{reason: string; round: number} | null>(null);
    const lastResult = useRef(result);
    if (result) lastResult.current = result;
    // End the win card at the start of any pause or freeze, not after its timer.
    const resetRoundWin = isFreezetime || isPaused;
    const visibleResult = resetRoundWin ? null : result;
    const latest = useRef({bombState, roundNumber, resetRoundWin});
    latest.current = {bombState, roundNumber, resetRoundWin};
    onGSI("roundEnd", event => {
      if(latest.current.resetRoundWin || event.winner.orientation !== orientation) return;
      const data = event as unknown as Record<string, unknown>;
      const nested = (data.round && typeof data.round === 'object' ? data.round : {}) as Record<string, unknown>;
      const reason = [data.reason, data.win_type, data.winType, data.win_reason, data.winReason, data.type, nested.win_type, nested.reason].filter(v => typeof v === 'string').join(' ').toLowerCase();
      const bomb = latest.current.bombState;
      const kind = reason.includes('defus') || bomb === 'defused' ? 'defuse' : /explod|explos|bomb/.test(reason) || bomb === 'exploded' ? 'bomb' : /time|timeout/.test(reason) ? 'time' : /elimin|kill|ct_win|t_win/.test(reason) ? 'elimination' : 'unknown';
      setResult({reason:kind, round:latest.current.roundNumber});
    }, [orientation]);
    useEffect(() => {
      if (result?.reason === 'unknown' && roundWinReason && !resetRoundWin) {
        setResult(previous => previous?.reason === 'unknown' ? {...previous, reason: roundWinReason} : previous);
      }
    }, [result, roundWinReason, resetRoundWin]);
    useEffect(() => {
      if (resetRoundWin && result) setResult(null);
    }, [resetRoundWin, result]);
    return (
      <>
        <div className={`team ${orientation} ${team.side || ''}`}>
          <div className={`z117-flip ${visibleResult ? 'is-flipped' : ''}`}>
            <div className={`z117-face z117-front ${onFire ? "z1521-team-fire" : ""}`} aria-hidden={!!visibleResult}>
              {onFire && <FireLayer style={fireStyle} kind="team" />}
              <div className="team-name"><span className="z1522-team-text">{team?.name || null}</span></div>
              <TeamLogo team={team} />
            </div>
            <div className="z117-face z117-back" aria-hidden={!visibleResult}>
              {lastResult.current && <WinAnnouncement team={team} reason={lastResult.current.reason === 'unknown' && roundWinReason && !resetRoundWin ? roundWinReason : lastResult.current.reason} mapOver={mapOver} />}
            </div>
          </div>
        </div>
        <PlantDefuse timer={timer} side={orientation} />
      </>
    );
}

export default TeamScore;