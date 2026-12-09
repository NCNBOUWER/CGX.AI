import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {planCapabilityPath,materializeCapabilityPath} from '../src/skill-planner.mjs';
const get=p=>read(p,65536).toString('latin1');
try{
 const [op,q,p,i,o,...extra]=process.argv.slice(2);
 if(op==='plan'&&q&&p&&!i){const raw=planCapabilityPath(get(q));writeFileSync(p,raw,{flag:'wx'});console.log(JSON.stringify(F.decode(raw),null,2));}
 else if(op==='replay'&&q&&p&&!i){if(planCapabilityPath(get(q))!==get(p))throw Error('Skill path plan did not replay exactly');console.log('Exact replay; no effects executed.');}
 else if(op==='materialize'&&q&&p&&i&&o&&!extra.length){writeFileSync(o,materializeCapabilityPath(get(q),get(p),get(i)),{flag:'wx'});}
 else throw Error('Expected plan|replay REQUEST PLAN | materialize REQUEST PLAN INPUT WORKFLOW');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
