import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
const manifest = JSON.parse(await readFile(new URL('./agents.json', import.meta.url), 'utf8'));
const folder = resolve('public/agents');
await mkdir(folder, {recursive:true});
const valid = b => b.length > 1024 && b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && b.subarray(12,16).toString() === 'IHDR';
async function download(agent) {
  const file = resolve(folder, agent.id + '.png');
  if (valid(await readFile(file).catch(()=>Buffer.alloc(0)))) return;
  let last;
  for (let i=0;i<3;i++) {
    try {
      const response = await fetch(agent.url, {signal:AbortSignal.timeout(20000)});
      if (!response.ok) throw Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!valid(bytes)) throw Error('Not a valid PNG image');
      await writeFile(file+'.tmp', bytes);
      await rename(file+'.tmp', file);
      console.log(`Agent: ${agent.name}`);
      return;
    } catch(e) { last=e; }
  }
  throw Error(`${agent.name}: ${last}`);
}
const results = await Promise.allSettled(manifest.map(download));
const errors = results.filter(x=>x.status==='rejected');
if (errors.length) {
  for(const e of errors) console.error(e.reason.message);
  console.error('Agent downloads failed. Check internet access to Steam CDN and run BUILD-Z1C.bat again.');
  process.exitCode=1;
} else console.log('All 10 agent portraits available locally.');
