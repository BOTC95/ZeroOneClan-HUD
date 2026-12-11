const assert = require('node:assert/strict');
const {portraitBounds}=require(process.argv[2]);
function pixels(w,h,rect,alpha=255){const p=new Uint8ClampedArray(w*h*4);if(rect)for(let y=rect.y;y<rect.y+rect.height;y++)for(let x=rect.x;x<rect.x+rect.width;x++)p[(y*w+x)*4+3]=alpha;return p;}
assert.deepEqual(portraitBounds(pixels(20,30,{x:4,y:6,width:10,height:21}),20,30),{x:3,y:5,width:12,height:23});
assert.deepEqual(portraitBounds(pixels(20,30,{x:0,y:0,width:20,height:30}),20,30),{x:0,y:0,width:20,height:30});
assert.deepEqual(portraitBounds(pixels(20,30,{x:4,y:0,width:10,height:30}),20,30),{x:3,y:0,width:12,height:30});
assert.equal(portraitBounds(pixels(20,30,null),20,30),null);
assert.equal(portraitBounds(pixels(20,30,{x:0,y:0,width:20,height:30},10),20,30),null);
assert.equal(portraitBounds(new Uint8ClampedArray(3),20,30),null);
console.log('PASS: transparent margins, opaque photographs, edge-touching subject, fully transparent, faint alpha, invalid data');
