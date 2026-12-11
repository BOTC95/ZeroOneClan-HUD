// Round-scoped impact tracking. Only observed, winning-team performances qualify.
export type Orientation = 'left' | 'right';
export interface ImpactPlayer { id: string; side: Orientation; name: string; avatar: string | null; teamSide: 'CT' | 'T'; kills: number; damage: number; health: number; adr?: number | null }
export interface Frame { map: string; score: [number, number]; freeze: boolean; active: boolean; remaining: number | null; players: ImpactPlayer[] }
export interface MVP extends ImpactPlayer { clutch: number; label: string }
export interface Presentation { mode: 'none' | 'mvp' | 'utility'; mvp: MVP | null }
export const MVP_DURATION_SECONDS = 7;
export function validAdr(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
export function gaugeFraction(adr: number | null, segment: number): number {
  return Math.max(0, Math.min(1, (adr ?? 0) / 5 - segment));
}
const NONE: Presentation = {mode:'none',mvp:null};
export class ImpactTracker {
  private map = '';
  private score: [number,number] = [0,0];
  private baseline: [number,number] | null = null;
  private players = new Map<string,ImpactPlayer>();
  private clutch = new Map<string,number>();
  private seenMultiple = new Set<Orientation>();
  private winner: Orientation | null = null;
  private frozen = false;
  private freezeStart: number | null = null;
  private freezeAt = 0;
  private mvp: MVP | null = null;
  private resetRound() { this.baseline=null; this.players.clear(); this.clutch.clear(); this.seenMultiple.clear(); this.winner=null; }
  noteWinner(side: Orientation) { if(this.baseline && !this.frozen) this.winner=side; }
  private choose(frame: Frame): MVP | null {
    const winner = this.winner ?? (this.baseline && frame.score[0]+frame.score[1] === this.baseline[0]+this.baseline[1]+1 ? (frame.score[0]>this.baseline[0]?'left':'right') : null);
    if(!winner) return null;
    const candidates: MVP[]=[];
    for(const p of this.players.values()) {
      if(p.side!==winner) continue;
      const clutch=p.health>0 ? this.clutch.get(p.id)??0 : 0;
      if(p.kills<3 && !(p.kills>=2 && clutch>=2)) continue;
      const current=frame.players.find(q=>q.id===p.id);
      // At the freeze transition, prefer the updated map ADR. A zero for a
      // qualifying multi-kill is treated as unavailable, not a real zero.
      const currentAdr = validAdr(current?.adr);
      const previousAdr = validAdr(p.adr);
      const adr = currentAdr !== null && currentAdr > 0 ? currentAdr : previousAdr !== null && previousAdr > 0 ? previousAdr : null;
      candidates.push({...p,adr,avatar:current?.avatar??p.avatar, name:current?.name??p.name,teamSide:current?.teamSide??p.teamSide,clutch,label:clutch>=2?`${p.kills}K + 1v${clutch} CLUTCH`:p.kills===5?'ACE':`${p.kills}K`});
    }
    return candidates.sort((a,b)=>b.kills-a.kills || b.clutch-a.clutch || b.damage-a.damage || a.id.localeCompare(b.id))[0]??null;
  }
  update(frame: Frame, now: number): Presentation {
    const reset=frame.map!==this.map || frame.score[0]+frame.score[1]<this.score[0]+this.score[1] || (!frame.active&&!frame.freeze);
    if(reset){this.resetRound();this.frozen=false;this.mvp=null;this.map=frame.map;}
    this.score=[...frame.score];
    if(frame.freeze){
      // Large upward countdown jumps indicate a replay seek or restarted freeze.
      const seek=this.frozen && frame.remaining!==null && this.freezeStart!==null && frame.remaining>this.freezeStart+1;
      if(!this.frozen||seek){
        this.mvp=seek?null:this.choose(frame);
        this.resetRound(); this.frozen=true; this.freezeStart=frame.remaining; this.freezeAt=now;
      }
      const elapsed=this.freezeStart!==null&&frame.remaining!==null?Math.max(0,this.freezeStart-frame.remaining):Math.max(0,(now-this.freezeAt)/1000);
      // Keep utility visible until the actual end of freeze, even after an MVP.
      return {mode:this.mvp&&elapsed<MVP_DURATION_SECONDS?'mvp':'utility',mvp:this.mvp};
    }
    this.frozen=false;this.mvp=null;
    if(!frame.active) return NONE;
    if(!this.baseline) this.baseline=[...frame.score];
    for(const p of frame.players){
      const old=this.players.get(p.id);
      this.players.set(p.id,{...p,kills:Math.max(p.kills,old?.kills??0),damage:Math.max(p.damage,old?.damage??0),adr:validAdr(p.adr)??old?.adr??null});
    }
    for(const side of ['left','right'] as const){
      const own=frame.players.filter(p=>p.side===side&&p.health>0);
      const enemy=frame.players.filter(p=>p.side!==side&&p.health>0);
      if(own.length>1)this.seenMultiple.add(side);
      if(own.length===1&&enemy.length>=2&&this.seenMultiple.has(side))this.clutch.set(own[0].id,Math.max(enemy.length,this.clutch.get(own[0].id)??0));
    }
    return NONE;
  }
}
