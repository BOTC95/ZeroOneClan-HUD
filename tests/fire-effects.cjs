const assert = require('node:assert/strict');
const {resolveFireStyle, playerFire, teamFire} = require(process.argv[2]);
for (const style of ['pixel']) {
  assert.equal(playerFire(2,style),false);
  assert.equal(playerFire(3,style),true);
  assert.equal(playerFire(5,style),true);
  assert.equal(playerFire(0,style),false);
  assert.equal(teamFire(5,style),false);
  assert.equal(teamFire(6,style),true);
  assert.equal(teamFire(0,style),false);
  assert.equal(playerFire(0,style,true),true);
  assert.equal(teamFire(0,style,true),true);
}
assert.equal(playerFire(5,'off',true),false);
assert.equal(teamFire(10,'off',true),false);
assert.equal(resolveFireStyle(undefined),'pixel');
assert.equal(resolveFireStyle('pgl'),'pixel');
assert.equal(resolveFireStyle('off'),'off');
assert.equal(playerFire(NaN,'pixel'),false);
console.log('PASS: fire effects thresholds, preview, reset, style selection and disabled state');
