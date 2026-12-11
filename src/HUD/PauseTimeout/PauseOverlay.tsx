import { useRef, useSyncExternalStore } from 'react';
import { PauseTracker, PauseState, getRawPause, subscribeRawPause, pauseClock, pauseFraction, pauseSlots } from './pauseState';
import './pauseOverlay.css';

export function usePauseState(phase: unknown, map: unknown): PauseState|null {
  const raw=useSyncExternalStore(subscribeRawPause,getRawPause,getRawPause);
  const fallback=useRef(new PauseTracker());
  // Prefer the raw phase; the parser can drop or normalize nonstandard pauses.
  if(raw) return raw.state;
  return fallback.current.update({phase_countdowns:phase,map});
}
export default function PauseOverlay({state, teamName}:{state:PauseState|null;teamName:string}) {
  // Retain the content during the 200ms exit transition.
  const previous=useRef<{state:PauseState;teamName:string}|null>(null);
  if(state) previous.current={state,teamName};
  const data=previous.current;
  const p=data?.state;
  const tactical=p?.kind==='tactical';
  const technical=p?.kind==='technical';
  const fraction=p ? pauseFraction(p) : null;
  const width=`${(fraction ?? 0)*100}%`;
  const title=tactical?'TACTICAL TIMEOUT':technical?'TECHNICAL PAUSE':'MATCH PAUSED';
  return <div className="z166-pause-row" aria-hidden={!state}>
    <div className={`z166-overlay ${state?'show':''}`} data-side={p?.side ?? ''} data-kind={p?.kind ?? 'unknown'}>
      <div className="z166-symbol" aria-hidden="true">{technical?'⚙':'Ⅱ'}</div>
      <div className="z166-copy"><b>{title}</b><strong>{data?.teamName || 'Match paused'}</strong></div>
      {tactical && p && <div className="z166-mini" aria-label={p.remainingSlots===null?'Timeout count unavailable':`${p.remainingSlots} timeouts remaining`}>
        {pauseSlots(p).map((slot,i)=><span key={i} className={`z166-slot ${slot.kind}`}><i style={{width:`${slot.fraction*100}%`}}/></span>)}
      </div>}
      <div className="z166-otime">{tactical?pauseClock(p?.seconds ?? null):'—'}</div>
      <div className="z166-track"><div className="z166-fill" style={{width}}/></div>
    </div>
  </div>;
}
