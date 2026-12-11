// Exercise the actual TeamScore component with deterministic hook and GSI mocks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require(process.env.TYPESCRIPT_PATH || 'typescript');
const source = path.join(__dirname, '../src/HUD/MatchBar/TeamScore.tsx');
const output = ts.transpileModule(fs.readFileSync(source,'utf8'), {fileName:source, reportDiagnostics:true, compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}});
assert(!output.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error));
let hooks=[], cursor=0, pending=[], handler;
const react={useState(initial){const i=cursor++;if(!(i in hooks))hooks[i]=initial;return [hooks[i],v=>{hooks[i]=typeof v==='function'?v(hooks[i]):v;}];},useRef(initial){const i=cursor++;if(!(i in hooks))hooks[i]={current:initial};return hooks[i];},useEffect(fn){pending.push(fn);}};
const jsx=(type,props)=>({type,props});
const mod={exports:{}};
new Function('require','module','exports',output.outputText)(id=>{
 if(id==='react')return react;
 if(id==='react/jsx-runtime')return {jsx,jsxs:jsx,Fragment:'fragment'};
 if(id.endsWith('/actions'))return {onGSI:(event,fn)=>{assert.equal(event,'roundEnd');handler=fn;},useConfig:()=>({})};
 if(id.endsWith('/fireLogic'))return {resolveFireStyle:()=> 'pixel',teamFire:()=>true};
 return {__esModule:true,default:id};
},mod,mod.exports);
const TeamScore=mod.exports.default;
function find(node,cls){if(!node)return undefined;if(Array.isArray(node)){for(const n of node){const r=find(n,cls);if(r)return r;}}else if(typeof node==='object'){if(node.props?.className?.split(' ').includes(cls))return node;return find(node.props?.children,cls);}}
function render(props){cursor=0;pending=[];const tree=TeamScore(props);const flip=find(tree,'z117-flip');assert(flip);const visible=flip.props.className.includes('is-flipped');assert.equal(find(tree,'z117-front').props['aria-hidden'],visible);assert.equal(find(tree,'z117-back').props['aria-hidden'],!visible);assert(find(tree,'z1521-team-fire'));pending.forEach(fn=>fn());return visible;}
for(const orientation of ['left','right'])for(const phase of ['freezetime','tactical','technical','unknown']){
 hooks=[];
 const live={orientation,team:{side:'CT',name:'Test'},timer:null,mapOver:false,roundNumber:4,isFreezetime:false,isPaused:false};
 assert.equal(render(live),false);
 handler({winner:{orientation:orientation==='left'?'right':'left'},reason:'elimination'});assert.equal(render(live),false);
 handler({winner:{orientation},reason:'elimination'});assert.equal(render(live),true);
 const stopped={...live,isFreezetime:phase==='freezetime',isPaused:phase!=='freezetime'};
 assert.equal(render(stopped),false,'reset on first render: '+phase);
 handler({winner:{orientation},reason:'elimination'});assert.equal(render(stopped),false,'ignore late roundEnd');
 assert.equal(render({...live,roundNumber:5}),false,'no stale result after resume');
 handler({winner:{orientation},reason:'defuse'});assert.equal(render({...live,roundNumber:5}),true,'next round winner works');
}
console.log('PASS: both teams; immediate freeze/tactical/technical/unknown pause reset; late event ignored; next round win and hot streak preserved.');
