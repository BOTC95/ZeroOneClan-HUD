const assert = require('node:assert/strict');
const {DEATH_REACTION_MS,startsDeathReaction,showsDeathReaction}=require(process.argv[2]);
const live={steamid:'a',alive:true}, dead={steamid:'a',alive:false}, otherLive={steamid:'b',alive:true},otherDead={steamid:'b',alive:false},none={steamid:null,alive:false};
assert.equal(DEATH_REACTION_MS,2500);
assert.equal(startsDeathReaction(live,dead),true);
assert.equal(showsDeathReaction(live,dead,null),true); // first dead frame: retain canvas
assert.equal(showsDeathReaction(dead,dead,'a'),true); // during hold
assert.equal(showsDeathReaction(dead,dead,null),false); // expired; no re-trigger
assert.equal(startsDeathReaction(dead,dead),false);
assert.equal(showsDeathReaction(dead,otherDead,'a'),false); // switched to dead target
assert.equal(showsDeathReaction(dead,otherLive,'a'),false); // switched to live target
assert.equal(showsDeathReaction(dead,live,'a'),false); // respawn
assert.equal(showsDeathReaction(none,dead,null),false); // joined on dead target
assert.equal(showsDeathReaction(dead,none,'a'),false); // no target
assert.equal(startsDeathReaction(otherLive,dead),false); // switching is not a death
assert.equal(startsDeathReaction(otherLive,otherDead),true); // next genuine death
console.log('PASS: 2500ms hold, first death frame, expiry, no retrigger, switch, respawn, null and second player');
