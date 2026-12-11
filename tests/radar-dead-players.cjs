// Test actual radar modules in isolation, without React or the live Praxis feed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require(process.env.TYPESCRIPT_PATH || 'typescript');
const root = path.resolve(__dirname, '../src/HUD/Radar/LexoRadar');
const scale = {origin:{x:0,y:0},pxPerUX:1,pxPerUY:1};
const maps = {single:{config:scale,file:'map.png'},multi:{configs:[{id:'low',config:scale,isVisible:z=>z<100},{id:'high',config:scale,isVisible:z=>z>=100}],file:'map.png'}};
const modules = new Map();
const jsx = (type,props,key) => ({type,props,key});
function load(file) {
  if (modules.has(file)) return modules.get(file).exports;
  const mod = {exports:{}}; modules.set(file,mod);
  const src = fs.readFileSync(file,'utf8');
  const out = ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true},reportDiagnostics:true,fileName:file});
  assert(!out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error));
  const req = id => {
    if (id==='./maps') return {__esModule:true,default:maps,normalizeMapName:n=>n,loadMaps:async()=>{},mapLoadStatus:'ready'};
    if (id==='react/jsx-runtime') return {jsx,jsxs:jsx};
    if (id==='react') return {useState:()=>[0,()=>{}],useEffect:()=>{}};
    if (id==='../../../API/HUD') return {GSI:{prependListener:()=>{}}};
    if (id.endsWith('.scss')) return {};
    if (id==='./config') return {__esModule:true,default:{playerSize:30}};
    const base=path.resolve(path.dirname(file),id);
    for(const ext of ['.ts','.tsx']) if(fs.existsSync(base+ext)) return load(base+ext);
    throw new Error('Unexpected dependency '+id);
  };
  new Function('require','module','exports',out.outputText)(req,mod,mod.exports);
  return mod.exports;
}
const {extendPlayer,playersStates}=load(path.join(root,'utils.ts'));
const Radar=load(path.join(root,'LexoRadar.tsx')).default;
const Container=load(path.join(root,'LexoRadarContainer.tsx')).default;
function player(id,health,x=10,y=20,z=0,side='T') {return {steamid:String(id),observer_slot:id,state:{health,flashed:0},position:[x,y,z],forward:[0,1,0],team:{side},weapons:{}};}
const extend=(p,mapName='single',steamId='1')=>extendPlayer({player:p,mapName,steamId});
const p1=player(1,100),p4=player(4,50,40,80),p5=player(5,100,90,90);
playersStates.unshift([p1,p4,p5]);
assert.equal(extend(p5).isAlive,true);
for(const mapName of ['single','multi']) {
  for(const target of [p4,p1,p4,p1]) {
    const dead=player(5,0,...target.position);
    playersStates.unshift([p1,p4,dead]); playersStates.splice(5);
    assert.equal(extend(dead,mapName,target.steamid),null);
    assert.equal(extend(dead,mapName,'5'),null);
    assert.notEqual(extend(target,mapName,target.steamid),null);
  }
}
const respawn=player(5,100,200,300);
assert.deepEqual(extend(respawn).position.slice(0,2),[200,300]);
playersStates.unshift([p1,p4,respawn]);
assert.deepEqual(extend(respawn).position.slice(0,2),[200,300]);
const moved=player(5,99,204,304); playersStates.unshift([moved]);
assert.deepEqual(extend(moved).position.slice(0,2),[202,302]);
assert.equal(extend(player(2,-1)),null);
assert.equal(extend(player(2,1)).isAlive,true);
const aliveMarker=extend(p1), stale={...aliveMarker,id:'5',isAlive:false};
const invalid={...aliveMarker,id:'6',player:player(6,0)};
const rendered=Radar({players:[aliveMarker,stale,invalid],grenades:[],mapConfig:maps.single,mapName:'single',reverseZoom:'1'});
assert.equal(rendered.props.children[0].length,1);
assert.equal(rendered.props.children[0][0].key,'1');
// A T grenade continues to be rendered as T after the owner dies.
const result=Container({players:[p1,p4,player(5,0)],player:p1,grenades:[{id:'smoke5',owner:'5',type:'smoke',position:[5,10,0],effecttime:1}],mapName:'single'});
const radarProps=result.props.children.props.children.props;
assert.deepEqual(radarProps.players.map(p=>p.steamid),['1','4']);
assert.equal(radarProps.grenades[0].side,'T');
assert.equal(radarProps.players[0].isActive,true);
assert.equal(radarProps.players[1].isActive,false);
console.log('PASS: death, spectating 4→1, multi-level maps, respawn history, live markers, render guard, grenade owner side');
