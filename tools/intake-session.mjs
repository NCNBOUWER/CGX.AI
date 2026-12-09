import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
import {makeIntakeSession} from '../src/intake-session-core.mjs';
import {addBatch,openQueue} from '../src/capacity-review.mjs';
const session=makeIntakeSession(F,makeCapacityIntake(F));
const get=p=>read(p,2621440).toString('latin1');
const put=(name,body)=>writeFileSync(name,body,{flag:'wx'});
try{
 const [op,a,b,c,...extra]=process.argv.slice(2);
 if(op==='inspect'&&a&&!b) console.log(JSON.stringify(session.open(get(a)),null,2));
 else if(op==='pack'&&a&&b&&c&&!extra.length) {
  const lines=new TextDecoder('utf-8',{fatal:true}).decode(read(b,131072)).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  put(c,session.make(get(a),lines));
 }else if(op==='ingest'&&a&&b&&c&&!extra.length){
  const s=session.open(get(b)),body=addBatch(F.encode(s.batch),a==='-'?null:get(a));
  put(c,body);
  console.log(JSON.stringify({proposals:openQueue(body).entries.length,unresolvedReferences:s.references.length,fetched:false,promoted:false,committed:false}));
 }else throw Error('Expected inspect SESSION | pack BATCH SOURCES.txt OUTPUT | ingest PREVIOUS_QUEUE|- SESSION NEW_QUEUE');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
