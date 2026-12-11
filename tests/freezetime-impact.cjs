// Run after compiling impact.ts with tsc --module commonjs --target ES2020 --outDir <dir>
const assert=require('node:assert/strict');
const {ImpactTracker,validAdr,gaugeFraction,MVP_DURATION_SECONDS}=require(process.argv[2]);
const p=(id,side,kills=0,health=100,damage=kills*100)=>({id,side,name:id,avatar:null,teamSide:side==='left'?'CT':'T',kills,damage,health,adr:kills?98:null});
const frame=(players,score=[0,0],freeze=false,remaining=15,active=!freeze)=>({map:'de_anubis',score,freeze,active,remaining,players});
const base=[p('a','left'),p('b','left'),p('x','right'),p('y','right'),p('z','right')];
function scenario(end,expected,score=[1,0]){
 const t=new ImpactTracker();t.update(frame(base),0);t.update(frame(end,[0,0]),1000);let r=t.update(frame(base,score,true),2000);assert.equal(r.mode,expected?'mvp':'utility');if(expected)assert.equal(r.mvp.label,expected);assert.equal(t.update(frame(base,score,true,12),5000).mode,expected?'mvp':'utility');assert.equal(t.update(frame(base,score,true,8.1),8900).mode,expected?'mvp':'utility');assert.equal(t.update(frame(base,score,true,8),9000).mode,'utility');assert.equal(t.update(frame(base,score,true,5),12000).mode,'utility');assert.equal(t.update(frame(base,score,true,0.1),16900).mode,'utility');assert.equal(t.update(frame(base,score,false),13000).mode,'none');return t;
}
scenario([p('a','left',2),p('b','left'),p('x','right',0,0),p('y','right',0,0),p('z','right',0,0)],null);
scenario([p('a','left',3),p('b','left'),p('x','right',0,0),p('y','right',0,0),p('z','right',0,0)],'3K');
scenario([p('a','left',4),p('b','left'),p('x','right',0,0),p('y','right',0,0),p('z','right',0,0)],null,[0,1]);
scenario([p('a','left',5),p('b','left'),p('x','right',0,0),p('y','right',0,0),p('z','right',0,0)],'ACE');
const t=new ImpactTracker();t.update(frame(base),0);t.update(frame([p('a','left',0),p('b','left',0,0),p('x','right'),p('y','right'),p('z','right',0,0)]),500);t.update(frame([p('a','left',2),p('b','left',0,0),p('x','right',0,0),p('y','right',0,0),p('z','right',0,0)]),1000);t.noteWinner('left');assert.equal(t.update(frame(base,[1,0],true),2000).mvp.label,'2K + 1v2 CLUTCH');
const joined=new ImpactTracker();assert.equal(joined.update(frame(base,[3,2],true),0).mode,'utility');
console.log('PASS: 2K, 3K, losing 4K, ace, 2K clutch, join during freeze; MVP duration and full freeze utility');

const longFreeze=new ImpactTracker();
longFreeze.update(frame(base,[0,0]),0);
assert.equal(longFreeze.update(frame(base,[0,0],true,20),1000).mode,'utility');
assert.equal(longFreeze.update(frame(base,[0,0],true,9),12000).mode,'utility');
assert.equal(longFreeze.update(frame(base,[0,0],true,0),21000).mode,'utility');
assert.equal(longFreeze.update(frame(base,[0,0],false,115),21100).mode,'none');
console.log('PASS: 20-second freeze, utility through zero, hide at live transition');

assert.equal(MVP_DURATION_SECONDS,7);
assert.equal(validAdr(undefined),null);assert.equal(validAdr(null),null);assert.equal(validAdr(''),null);assert.equal(validAdr(-1),null);assert.equal(validAdr('98.2'),98.2);assert.equal(validAdr(180),180);
assert.equal(gaugeFraction(0,0),0);assert.equal(gaugeFraction(150,29),1);assert.equal(gaugeFraction(180,29),1);assert.ok(Math.abs(gaugeFraction(98,19)-0.6)<1e-9);assert.equal(gaugeFraction(98,20),0);
const adrTest=new ImpactTracker();adrTest.update(frame(base),0);adrTest.update(frame([p('a','left',3),p('b','left'),p('x','right',0,0),p('y','right',0,0),p('z','right',0,0)]),1000);
const freezePlayers=base.map(x=>x.id==='a'?{...x,adr:104}:x);
assert.equal(adrTest.update(frame(freezePlayers,[1,0],true),2000).mvp.adr,104);
console.log('PASS: seven-second MVP, ADR normalization, segment clipping, latest ADR snapshot');
