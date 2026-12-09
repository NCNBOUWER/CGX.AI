import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {addBatch,decideQueue,openQueue,reviewReceipt,intakePolicy} from '../src/capacity-review.mjs';
const get=p=>read(p,2621440).toString('latin1');
const put=(p,x)=>writeFileSync(p,x,{flag:'wx'});
function decision(disposition,target,evidence){return {disposition,target:target==='-'?null:target,evidence:evidence==='-'?null:evidence};}
try{
 const [op,...x]=process.argv.slice(2);
 if(op==='ingest'&&x.length===3)put(x[2],addBatch(get(x[1]),x[0]==='-'?null:get(x[0])));
 else if(op==='list'&&x.length===1)console.log(JSON.stringify(openQueue(get(x[0])).entries,null,2));
 else if(op==='policy'&&x.length===1)put(x[0],F.encode(intakePolicy()));
 else if(op==='decide'&&x.length===6)put(x[5],decideQueue(get(x[0]),x[1],decision(x[2],x[3],x[4])));
 else if(op==='receipt'&&x.length===7)put(x[6],reviewReceipt(get(x[0]),x[2],decision(x[3],x[4],x[5]),get(x[1])));
 else throw Error('Expected ingest PREVIOUS|- BATCH NEW_QUEUE | list QUEUE | decide QUEUE ID STATUS TARGET|- EVIDENCE|- NEW_QUEUE | receipt PREVIOUS NEXT ID STATUS TARGET|- EVIDENCE|- NEW_RECEIPT | policy NEW_FT5');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
