const assert=require('node:assert/strict');
const {PauseTracker,pauseSlots,pauseClock,pauseFraction,captureRawPause,getRawPause,subscribeRawPause}=require(process.argv[2]);
function frame(phase,seconds,t=3,ct=3,extra={},mapName='de_mirage'){
 return {map:{name:mapName,phase:'live',team_t:{score:9,name:'ZeroOneClan',timeouts_remaining:t},team_ct:{score:5,name:'Legacy',timeouts_remaining:ct}},phase_countdowns:{phase,phase_ends_in:seconds,...extra}};
}
for(const side of ['T','CT']){
 const tracker=new PauseTracker();
 for(let used=1;used<=3;used++){
  assert.equal(tracker.update(frame('freezetime',15,side==='T'?4-used:3,side==='CT'?4-used:3)),null);
  for(const seconds of [30,27.5,15,2,1,0]){
   const p=tracker.update(frame('timeout_'+side.toLowerCase(),seconds,side==='T'?3-used:3,side==='CT'?3-used:3));
   assert.equal(p.side,side);assert.equal(p.kind,'tactical');assert.equal(p.remainingSlots,3-used);
   const slots=pauseSlots(p); assert.equal(slots[3-used].kind,'active');assert.equal(slots[3-used].fraction,pauseFraction(p));
   assert.equal(slots.filter(s=>s.kind==='available').length,3-used);assert.equal(slots.filter(s=>s.kind==='used').length,used-1);
  }
  assert.equal(tracker.update(frame('freezetime',15,side==='T'?3-used:3,side==='CT'?3-used:3)),null);
 }
}
const a=new PauseTracker();a.update(frame('live',115));
let p=a.update(frame('paused',0));assert.equal(p.kind,'unknown');assert.equal(p.frozenClock,115);assert.equal(p.side,null);assert.equal(p.seconds,null);
a.update(frame('live',114));p=a.update(frame('technical_pause_ct',0));assert.equal(p.kind,'technical');assert.equal(p.side,'CT');assert.equal(p.seconds,null);
a.update(frame('freezetime',12));p=a.update(frame('paused',12,2,3));assert.equal(p.kind,'tactical');assert.equal(p.side,'T');assert.equal(p.seconds,null);assert.equal(p.remainingSlots,2);
p=a.update(frame('paused',12,2,3));assert.equal(p.kind,'tactical');assert.equal(p.seconds,null);
a.update(frame('live',100));p=a.update(frame('timeout',25,3,2,{timeout_team:'Legacy'}));assert.equal(p.side,'CT');assert.equal(p.seconds,25);
a.update(frame('live',100));p=a.update(frame('paused',10,3,2,{pause_type:'tactical',timeout_team:'CT',timeout_remaining:8,timeout_duration:10}));assert.equal(p.seconds,8);assert.equal(pauseFraction(p),.8);
a.update(frame('live',100));p=a.update(frame('timeout_t',45,2,3));assert.equal(p.duration,45);assert.equal(pauseFraction(p),1);
a.update(frame('live',100));p=a.update(frame('timeout_t',7,undefined,3));assert.equal(p.kind,'tactical');
const missing=new PauseTracker();p=missing.update({phase_countdowns:{phase:'timeout_t',phase_ends_in:8}});assert.equal(p.remainingSlots,null);assert(pauseSlots(p).every(x=>x.kind==='unknown'));
assert.equal(pauseClock(28.2),'00:29');assert.equal(pauseClock(0),'00:00');assert.equal(pauseClock(null),'—');
let events=0;const off=subscribeRawPause(()=>events++);captureRawPause(frame('live',100));captureRawPause(frame('timeout_ct',30,3,2));assert.equal(getRawPause().state.kind,'tactical');captureRawPause({allplayers:{}});assert.equal(getRawPause().state.kind,'tactical');captureRawPause(frame('freezetime',12,3,2));assert.equal(getRawPause().state,null);off();assert.equal(events,3);
console.log('Pause tests passed: both teams, all three slots, 0-second hold, technical, unknown, inferred timeout, raw updates, no fake countdown.');
