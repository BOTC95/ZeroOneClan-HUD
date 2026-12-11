import * as I from "csgogsi";
import "./matchbar.scss";
import TeamScore from "./TeamScore";
import { useConfig } from "../../API/contexts/actions";
import { C4 } from "../../assets/Icons";
import { MAX_TIMER, useBombTimer } from "./../Timers/Countdown";
import PauseOverlay, { usePauseState } from "../PauseTimeout/PauseOverlay";
import PauseClockFace from "../PauseTimeout/PauseClockFace";
import { Match } from './../../API/types';


function stringToClock(time: string | number, pad = true) {
  if (typeof time === "string") {
    time = parseFloat(time);
  }
  const countdown = Math.abs(Math.ceil(time));
  const minutes = Math.floor(countdown / 60);
  const seconds = countdown - minutes * 60;
  if (pad && seconds < 10) {
    return `${minutes}:0${seconds}`;
  }
  return `${minutes}:${seconds}`;
}

interface IProps {
  match: Match | null;
  isFreezetime: boolean;
  showLossBonus: boolean;
  map: I.Map;
  phase: I.CSGO["phase_countdowns"],
  bomb: I.Bomb | null,
}

export interface Timer {
  time: number;
  active: boolean;
  side: "left"|"right";
  type: "defusing" | "planting";
  player: I.Player | null;
}
const getRoundLabel = (mapRound: number) => {
  const round = mapRound + 1;
  if (round <= 24) {
    return `Round ${round}/24`;
  }
  const additionalRounds = round - 24;
  const OT = Math.ceil(additionalRounds/6);
  return `OT ${OT} (${additionalRounds - (OT - 1)*6}/6)`;
}

const TimerPanel = ({side, kind, remaining, total, hideNumber = false, kit}: {
    side: "left" | "right"; kind: "plant" | "bomb" | "defuse";
    remaining: number | null; total: number; hideNumber?: boolean; kit?: boolean;
}) => {
    const fraction = remaining === null ? 0 : Math.max(0, Math.min(1, remaining / total));
    const label = kind === "bomb" ? "TIME TO EXPLOSION" : kind === "plant" ? "PLANTING BOMB" : "DEFUSING BOMB";
    return <div className={`z11-timer-panel ${side} ${kind}`}>
        <div className="z11-timer-label">{label}{kind === "defuse" && <small>{kit ? "WITH KIT" : "WITHOUT KIT"}</small>}</div>
        <div className={`z11-seconds ${kind === "bomb" ? "z11-bomb-seconds" : ""} ${hideNumber ? "z11-hidden-number" : ""}`} aria-hidden={hideNumber}>{hideNumber ? <span className="z11-glitch-mask" aria-hidden="true" data-text={remaining === null ? "—" : `${((Math.floor(Math.max(0, remaining) * 10) * 17 + 36) % 400 / 10).toFixed(1)}s`}>{remaining === null ? "—" : `${((Math.floor(Math.max(0, remaining) * 10) * 23 + 83) % 400 / 10).toFixed(1)}s`}</span> : remaining === null ? "—" : `${Math.max(0, remaining).toFixed(1)}s`}</div>
        <div className="z11-track"><div className="z11-fill" style={{width: `${fraction * 100}%`}} /></div>
    </div>;
};

const LossBonus = ({team}: {team: I.Team}) => {
    const losses = Math.max(0, Number(team.consecutive_round_losses) || 0);
    const amount = Math.min(1400 + losses * 500, 3400);
    return <div className="z121-loss"><small>LOSS BONUS</small><strong>${amount.toLocaleString("en-US")}</strong></div>;
};

const Matchbar = (props: IProps) => {
    const { bomb, match, map, phase } = props;
    const pause = usePauseState(phase, map);
    const time = pause ? (pause.frozenClock === null ? "—" : stringToClock(pause.frozenClock)) : stringToClock(phase.phase_ends_in);
    const left = map.team_ct.orientation === "left" ? map.team_ct : map.team_t;
    const right = map.team_ct.orientation === "left" ? map.team_t : map.team_ct;
    const bombData = useBombTimer();
    const state = bomb?.state;
    const mapOver = String(map.phase) === "gameover" || String(phase.phase) === "gameover";
    const planting = state === "planting";
    const defusing = state === "defusing";
    const planted = state === "planted" || defusing;
    const bombPhase = !pause && (planting || planted);
    const tSide = left.side === "T" ? "left" : "right";
    const ctSide = tSide === "left" ? "right" : "left";
    const kit = !!(bomb?.player || bombData.player)?.state.defusekit;
    const settings = useConfig("display_settings");
    const override = settings?.scoreboard_match_format;
    const format = override && override !== "auto" ? override : match?.matchType || "bo1";
    const bo = Number(format.slice(-1));
    const slots = bo === 2 ? 2 : Math.floor(bo / 2) + 1;
    const eventText = String(settings?.scoreboard_event_text ?? "").trim();
    const wins = (team: I.Team) => {
        const entry = team.id && match ? [match.left, match.right].find(t => t.id === team.id) : undefined;
        return Math.max(0, Number(entry?.wins ?? team.matches_won_this_series) || 0);
    };
    const streakFor = (team: I.Team) => {
        const opponent = team.side === left.side ? right : left;
        return Math.max(0, Number(opponent?.consecutive_round_losses) || 0);
    };
    const pips = (team: I.Team) => Array.from({length: slots}, (_, i) => <span key={i} className={`z115-pip ${i < wins(team) ? "won" : ""}`} />);
    // Valve GSI round history may arrive after the roundEnd event.
    const history = (map as unknown as {round_wins?: Record<string, string>}).round_wins;
    const outcome = String(history?.[String(left.score + right.score)] ?? '').toLowerCase();
    const outcomeReason = /defus/.test(outcome) ? 'defuse' : /bomb|explos/.test(outcome) ? 'bomb' : /time/.test(outcome) ? 'time' : /^(ct|t)_win$|elimin|kill/.test(outcome) ? 'elimination' : undefined;
    const reasonFor = (team: I.Team) => outcome.startsWith(`${team.side.toLowerCase()}_`) || (team.side === 'T' && outcome === 'terrorists_win') ? outcomeReason : undefined;
    const bombRemaining = bombData.hasBombTime ? bombData.bombTime : null;
    return (
        <div id="matchbar" className={`z11-matchbar ${bombPhase ? "z11-bomb-phase" : ""} ${pause ? "z166-paused" : ""}`}>
          <div className={`z11-team-panel ${left.side} left`}>
            {props.showLossBonus && !bombPhase && !mapOver && <LossBonus team={left}/> }
            <TeamScore team={left} roundWinReason={reasonFor(left)} orientation="left" timer={null} mapOver={mapOver} bombState={state} roundNumber={map.round} isFreezetime={props.isFreezetime} isPaused={!!pause} winStreak={streakFor(left)}/>
            <div className={`score left ${left.side}`}>{left.score}</div>
          </div>
          <div id="timer" className={bo === 0 ? 'no-bo' : ''}>
            {bombPhase ? <div className={`z11-bomb-status ${planting ? "planting" : ""}`}><C4 fill="currentColor"/><span>{planting ? "BOMB PLANTING" : "BOMB PLANTED"}</span></div> : <>
              <div id="round_timer_text"><PauseClockFace time={time} kind={pause?.kind ?? null}/></div>
              <div id="round_now">{pause ? getRoundLabel(map.round) : props.isFreezetime ? "FREEZETIME" : getRoundLabel(map.round)}</div>
            </>}
          </div>
          <div className={`z11-team-panel ${right.side} right`}>
            <div className={`score right ${right.side}`}>{right.score}</div>
            <TeamScore team={right} roundWinReason={reasonFor(right)} orientation="right" timer={null} mapOver={mapOver} bombState={state} roundNumber={map.round} isFreezetime={props.isFreezetime} isPaused={!!pause} winStreak={streakFor(right)}/>
            {props.showLossBonus && !bombPhase && !mapOver && <LossBonus team={right}/> }
          </div>
          <div className={`z115-series-row ${bombPhase ? "is-hidden" : ""}`} aria-hidden={bombPhase}>
            <div className={`z115-info ${left.side}`} aria-label={`${wins(left)} maps won`}>{pips(left)}</div>
            <div className="z115-info z115-format">{format.toUpperCase()}</div>
            <div className={`z115-info ${right.side}`} aria-label={`${wins(right)} maps won`}>{pips(right)}</div>
          </div>
          {eventText && <div className={`z115-event-row ${props.isFreezetime && !bombPhase && !pause ? "is-visible" : ""}`} aria-hidden={!props.isFreezetime || bombPhase || !!pause}><div className="z115-event">{eventText}</div></div>}
          <PauseOverlay state={pause} teamName={pause?.side ? (pause.side === left.side ? left.name : right.name) || pause.side : ""}/>
          <div className="z11-timer-row">
            {bombPhase && planting && <TimerPanel side={tSide} kind="plant" remaining={bombData.plantTime} total={MAX_TIMER.planting}/>}
            {bombPhase && planted && <TimerPanel side={tSide} kind="bomb" remaining={bombRemaining} total={MAX_TIMER.bomb} hideNumber={defusing}/>}
            {bombPhase && defusing && <TimerPanel side={ctSide} kind="defuse" remaining={bombData.defuseTime} total={kit ? MAX_TIMER.defuse_kit : MAX_TIMER.defuse_nokit} kit={kit}/>}
          </div>
        </div>
    );
}

export default Matchbar;
