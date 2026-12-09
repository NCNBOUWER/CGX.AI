import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {verifyQueue} from '../src/source-queue.mjs';
import {screenSourceQueue} from '../src/source-screening.mjs';
const get=p=>read(p,2621440).toString('utf8');
try{
 const [op,dir,kind,limit,input,overlay,output,...extra]=process.argv.slice(2);
 if(!['run','replay'].includes(op)||!dir||!kind||!limit||!input||!overlay||!output||extra.length)
  throw Error('Expected run|replay QUEUE KIND LIMIT WITNESSES.json|- OVERLAY.ft5|- OUTPUT.ft5');
 const program=readFileSync(new URL('../stages/S15/source-review.program.ft5',import.meta.url),'utf8');
 const queue=verifyQueue(path=>get(join(dir,path)));
 const raw=screenSourceQueue(queue,program,{kind,limit:Number(limit),witnesses:input==='-'?null:JSON.parse(get(input)),overlay:overlay==='-'?null:get(overlay)});
 if(op==='run')writeFileSync(output,raw,{flag:'wx',mode:0o600});
 else if(get(output)!==raw)throw Error('Screening batch did not replay exactly');
 const b=F.decode(raw);
 console.log(JSON.stringify({screened:b.results.length,observed:b.results.filter(x=>x.identityBasis==='replayed-selected-observation').length,
  states:b.counts,executionAuthorized:b.executionAuthorized,replay:op==='replay'},null,2));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
