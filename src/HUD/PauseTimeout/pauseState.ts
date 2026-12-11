export type Side = 'T' | 'CT';
export type PauseKind = 'tactical' | 'technical' | 'unknown';
export interface PauseState {
  kind: PauseKind;
  side: Side | null;
  seconds: number | null;
  duration: number;
  remainingSlots: number | null;
  frozenClock: number | null;
}
type Dict = Record<string, unknown>;
const obj = (value: unknown): Dict => value && typeof value === 'object' ? value as Dict : {};
const number = (v: unknown): number | null => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null;
const norm = (v: unknown) => String(v ?? '').toLowerCase().trim().replace(/[\s-]+/g, '_');
const sideOf = (value: unknown, map: Dict): Side | null => {
  const o = obj(value);
  const v = norm(o.side ?? o.team ?? o.name ?? value);
  if (['ct','counter_terrorists','counterterrorists'].includes(v)) return 'CT';
  if (['t','terrorists','terrorist'].includes(v)) return 'T';
  for (const side of ['CT','T'] as const) {
    const team = obj(map[side === 'CT' ? 'team_ct' : 'team_t']);
    if (v && [team.name,team.id].some(x => x != null && norm(x) === v)) return side;
  }
  return null;
};
const count = (map: Dict, side: Side) => number(obj(map[side === 'CT' ? 'team_ct' : 'team_t']).timeouts_remaining);
export function pauseFraction(p: PauseState): number | null {
  return p.seconds === null ? null : Math.max(0, Math.min(1, p.seconds / p.duration));
}
export function pauseSlots(p: PauseState): {kind:'available'|'active'|'used'|'unknown'; fraction:number}[] {
  const n = p.remainingSlots;
  return Array.from({length:3}, (_,i) => n === null ? {kind:'unknown',fraction:0} : i < n ? {kind:'available',fraction:1} : i === n ? {kind:'active',fraction:pauseFraction(p) ?? 0} : {kind:'used',fraction:0});
}
export function pauseClock(seconds: number | null): string {
  if (seconds === null) return '—';
  const t=Math.ceil(Math.max(0,seconds));
  return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;
}
// Keep the clock and counters from the source, never create a fake countdown.
export class PauseTracker {
  private previous: PauseState | null = null;
  private lastClock: number | null = null;
  private counts: Record<Side, number|null> = {T:null,CT:null};
  private mapName = '';
  private scores = '';
  update(data: unknown): PauseState | null {
    const raw=obj(data), map=obj(raw.map), phase=obj(raw.phase_countdowns);
    const name=String(map.name ?? ''), scores=JSON.stringify([obj(map.team_t).score,obj(map.team_ct).score]);
    const newMap=!!name && !!this.mapName && name!==this.mapName;
    if (newMap || norm(map.phase)==='warmup' || norm(map.phase)==='gameover') {
      this.previous=null; this.lastClock=null; this.counts={T:null,CT:null}; this.scores='';
    }
    if (name) this.mapName=name;
    const current={T:count(map,'T'),CT:count(map,'CT')};
    const prev=this.previous, before=this.counts;
    const sameScore=this.scores===scores && scores!=='[null,null]';
    const drops=(['T','CT'] as const).filter(s => sameScore && before[s]!==null && current[s]!==null && current[s]! === before[s]! - 1);
    this.counts=current; this.scores=scores;
    const mapPhase=norm(map.phase);
    const p=norm(phase.phase ?? raw.phase ?? map.phase);
    const effectivePhase=['paused','pause','match_paused','technical_pause'].includes(mapPhase) && ['live','freezetime','over',''].includes(p) ? mapPhase : p;
    const explicit=norm(phase.pause_type ?? phase.timeout_type ?? raw.pause_type);
    const explicitSide=effectivePhase.endsWith('_ct')?'CT':effectivePhase.endsWith('_t')?'T':null;
    let side: Side|null = explicitSide ?? sideOf(phase.timeout_team ?? phase.pause_team ?? phase.team ?? raw.timeout_team ?? raw.pause_team,map);
    let kind: PauseKind|null=null;
    const technical=/^(technical(_(pause|timeout))?|tech(_(pause|timeout))?)(_(ct|t))?$/.test(effectivePhase) || (['paused','pause','timeout'].includes(effectivePhase) && /technical|^tech$/.test(explicit));
    const tactical=/^(tactical(_(timeout|pause))?|timeout)(_(ct|t))?$/.test(effectivePhase) || (['paused','pause'].includes(effectivePhase) && /tactical/.test(explicit));
    if (technical) kind='technical';
    else if (tactical) kind='tactical';
    else if (effectivePhase==='paused'||effectivePhase==='pause'||effectivePhase==='match_paused') {
      // Some server feeds expose only "paused" plus a consumed tactical timeout.
      if (drops.length===1) { kind='tactical'; side=drops[0]; }
      else if(prev?.kind==='tactical') {kind='tactical'; side=prev.side;}
      else if(prev?.kind==='technical') {kind='technical'; side=prev.side;}
      else kind='unknown';
    }
    if (!kind) {
      if (['live','freezetime','bomb','defuse','over'].includes(effectivePhase)) this.lastClock=number(phase.phase_ends_in) ?? this.lastClock;
      this.previous=null;
      return null;
    }
    if (kind==='tactical' && !side && drops.length===1) side=drops[0];
    if (kind==='unknown') side=null;
    const continuing=prev?.kind===kind && prev.side===side;
    // A generic pause's phase_ends_in can be the frozen round clock, NOT the timeout clock.
    const seconds=kind==='tactical' ? number(phase.timeout_remaining ?? phase.timeout_ends_in ?? (tactical && !['paused','pause','match_paused'].includes(effectivePhase) ? phase.phase_ends_in : undefined)) : null;
    const reportedDuration=number(phase.timeout_duration ?? phase.duration);
    const duration=Math.max(1, reportedDuration && reportedDuration>0 ? reportedDuration : continuing ? prev.duration : 30, seconds ?? 0);
    let remainingSlots: number|null=null;
    if (kind==='tactical' && side) {
      const n=current[side];
      if (n!==null && Number.isInteger(n) && n<=3) {
        const effective=continuing && prev.remainingSlots!==null ? Math.min(n,prev.remainingSlots) : n;
        remainingSlots=Math.min(2,Math.max(0,effective));
      } else if (continuing) remainingSlots=prev.remainingSlots;
    }
    const next={kind,side,seconds,duration,remainingSlots,frozenClock:this.lastClock};
    this.previous=next;
    return next;
  }
}
// Capture raw socket/IPC payloads before csgogsi normalizes them. An external
// store updates the overlay even if a parser drops a pause-only packet.
const rawTracker=new PauseTracker();
let snapshot: {state:PauseState|null}|null=null;
const listeners=new Set<()=>void>();
export function captureRawPause(data: unknown) {
  const raw=obj(data), phase=obj(raw.phase_countdowns);
  const valid=typeof phase.phase==='string' || typeof raw.phase==='string' || ['paused','pause','technical_pause'].includes(norm(obj(raw.map).phase));
  if (!valid) return; // partial packet: retain the last explicit phase
  const state=rawTracker.update(data);
  if (snapshot && JSON.stringify(snapshot.state)===JSON.stringify(state)) return;
  snapshot={state}; listeners.forEach(fn=>fn());
}
export function getRawPause() {return snapshot;}
export function subscribeRawPause(fn:()=>void) {listeners.add(fn);return ()=>{listeners.delete(fn);};}
