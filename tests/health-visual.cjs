const assert=require('node:assert/strict');
const {healthPercent}=require(process.argv[2]);
for(const hp of [0,1,25,50,75,99,100]) assert.equal(healthPercent(hp),hp);
assert.equal(healthPercent(-1),0);assert.equal(healthPercent(110),100);assert.equal(healthPercent(NaN),100);assert.equal(healthPercent(undefined),100);
console.log('HP clamp tests passed.');
