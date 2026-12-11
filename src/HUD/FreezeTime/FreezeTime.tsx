import Utility from '../Weapon/Utility';
import { useEffect, useRef, useState } from 'react';
import { CSGO, Player, Team } from 'csgogsi';
import { GSI } from '../../API/HUD';
import { AGENT_IDS } from '../Players/agentFallback';
import { ImpactTracker, Presentation, Frame, MVP, validAdr, gaugeFraction } from './impact';
import './freezetime.css';

export function useFreezePresentation(game: CSGO) {
  const tracker=useRef(new ImpactTracker());
  const [presentation,setPresentation]=useState<Presentation>({mode:'none',mvp:null});
  useEffect(()=>{
    const onEnd = (event: {winner: Team}) => {
      const side=event.winner.orientation;
      if(side==='left'||side==='right') tracker.current.noteWinner(side);
    };
    GSI.on('roundEnd',onEnd);
    return ()=>{GSI.off('roundEnd',onEnd);};
  },[]);
  useEffect(()=>{
    const left=game.map.team_ct.orientation==='left'?game.map.team_ct:game.map.team_t;
    const right=left.side==='CT'?game.map.team_t:game.map.team_ct;
    const phase=String(game.phase_countdowns.phase);
    const roundPhase=String(game.round?.phase);
    const mapPhase=String(game.map.phase);
    const liveMap=mapPhase==='live';
    const freeze=liveMap&&(phase==='freezetime'||((phase==='undefined'||phase==='null'||phase==='')&&roundPhase==='freezetime'));
    const seconds=Number(game.phase_countdowns.phase_ends_in);
    const frame:Frame={map:game.map.name,score:[left.score,right.score],freeze,active:liveMap&&(roundPhase==='live'||roundPhase==='over'||['live','bomb','defuse','over'].includes(phase)),remaining:phase==='freezetime'&&Number.isFinite(seconds)?seconds:null,players:game.players.map(p=>({id:p.steamid,side:p.team.side===left.side?'left':'right',teamSide:p.team.side,name:p.name,avatar:p.avatar??null,kills:Number(p.state.round_kills)||0,damage:Number(p.state.round_totaldmg)||0,health:p.state.health,adr:validAdr(p.state.adr)}))};
    const next=tracker.current.update(frame,performance.now());
    setPresentation(prev=>prev.mode===next.mode&&prev.mvp===next.mvp?prev:next);
  },[game]);
  return presentation;
}

function UtilityTeam({team,players}:{team:Team;players:Player[]}){
  const counts:Record<string,number>={flashbang:0,smokegrenade:0,hegrenade:0,fire:0};
  for(const p of players)for(const w of p.weapons){
    if(w.type!=='Grenade')continue;
    const name=w.name.replace('weapon_','');
    const key=name==='molotov'||name==='incgrenade'?'fire':name;
    if(key in counts)counts[key]+=Math.max(1,Number(w.ammo_reserve)||0);
  }
  const entries=[['flashbang','FLASH',counts.flashbang],['smokegrenade','SMOKE',counts.smokegrenade],['hegrenade','HE',counts.hegrenade],[team.side==='CT'?'incgrenade':'molotov','FIRE',counts.fire]] as const;
  return <section className={`z12-utility-team ${team.side}`}>
    <header>{team.name||team.side} <span>UTILITY</span></header>
    <div className="z12-grenades">{entries.map(([weapon,label,n])=><div key={weapon} className="z12-grenade" title={label}><Utility weapon={weapon} active={false} /><strong>x{n}</strong><small>{label}</small></div>)}</div>
  </section>;
}
// A 270-degree dial with 30 independently filled five-ADR segments.
function gaugeArc(start: number,end: number,radius=73){
  const point=(a:number)=>[100+radius*Math.cos(a*Math.PI/180),94+radius*Math.sin(a*Math.PI/180)];
  const [x1,y1]=point(start),[x2,y2]=point(end);
  return `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`;
}
function ADRGauge({adr}:{adr:number|null}){
  const display=adr===null?'—':String(Math.round(adr));
  return <div className="z122-adr" role="img" aria-label={adr===null?'ADR unavailable':`${display} average damage per round`}>
    <svg viewBox="0 0 200 182" className="z122-dial" aria-hidden="true">
      {Array.from({length:30},(_,i)=>{
        const start=135+i*9+1.05,end=start+6.9,fill=gaugeFraction(adr,i);
        return <g key={i}><path className="z122-dial-track" d={gaugeArc(start,end)} />{fill>0&&<path className="z122-dial-fill" d={gaugeArc(start,start+(end-start)*fill)} style={{animationDelay:`${i*15}ms`}}/>}</g>;
      })}
      <g className="z122-dial-label" textAnchor="middle"><text x="32" y="158">0</text><text x="30" y="32">50</text><text x="170" y="32">100</text><text x="168" y="158">150</text></g>
      <text className="z122-dial-number" x="100" y="103" textAnchor="middle">{display}</text>
      <text className="z122-dial-caption" x="100" y="123" textAnchor="middle">ADR</text>
      <text className="z122-dial-scale" x="100" y="170" textAnchor="middle">{adr===null?'NOT AVAILABLE':adr>150?'150+ SCALE':'MAP AVERAGE'}</text>
    </svg>
  </div>;
}
function MVPCard({mvp,agent}:{mvp:MVP;agent?:string}){
  const fallback=agent||`agents/${AGENT_IDS[mvp.teamSide][0]}.png`;
  const sources=[mvp.avatar,`${import.meta.env.BASE_URL}${fallback}`].filter((value):value is string=>typeof value==='string'&&!!value.trim());
  const [index,setIndex]=useState(0);
  const source=sources[index];
  const adr=validAdr(mvp.adr);
  const kills=mvp.kills>=5?'ACE':`${mvp.kills}K`;
  return <div className={`z12-mvp z122-mvp ${mvp.teamSide}`}>
    <div className="z12-mvp-photo">{source?<img key={source} src={source} alt="" onError={()=>setIndex(i=>i+1)}/>:<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="21" r="13" fill="currentColor"/><path d="M8 62v-9c0-13 11-20 24-20s24 7 24 20v9Z" fill="currentColor"/></svg>}</div>
    <div className="z12-mvp-copy">
      <small className="z122-mvp-heading">ROUND MVP</small><strong>{mvp.name}</strong>
      <div className="z122-stat"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/></svg><span>{kills}</span></div>
      {mvp.clutch>=2&&<div className="z122-stat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 6 5 5 5-8 5 8 5-5-3 14H5Z"/></svg><span>1v{mvp.clutch} CLUTCH</span></div>}
      <div className="z122-stat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 5 2-3 2 3v16H4Zm6 0 2-3 2 3v16h-4Zm6 0 2-3 2 3v16h-4Z"/></svg><span>{mvp.damage} DAMAGE</span></div>
    </div>
    <ADRGauge adr={adr}/>
  </div>;
}
export default function FreezeTime({presentation,left,right,leftPlayers,rightPlayers,agents}:{presentation:Presentation;left:Team;right:Team;leftPlayers:Player[];rightPlayers:Player[];agents:Record<string,string>}){
  if(presentation.mode==='none')return null;
  return <div className={`z12-freeze ${presentation.mode === "utility" ? "z121-utility" : ""}`} key={presentation.mode}>{presentation.mode==='mvp'&&presentation.mvp?<MVPCard key={`${presentation.mvp.id}:${presentation.mvp.avatar}:${agents[presentation.mvp.id]}`} mvp={presentation.mvp} agent={agents[presentation.mvp.id]}/>:<div className="z12-utility"><UtilityTeam team={left} players={leftPlayers}/><UtilityTeam team={right} players={rightPlayers}/></div>}</div>;
}
