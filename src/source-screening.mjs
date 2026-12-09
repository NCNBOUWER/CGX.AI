import {FiveTritObject as F,sha256} from './reference.mjs';
import {bindSourceEvidence} from './source-evidence.mjs';
import {runFiveTrit} from './five-trit-program.mjs';
const hash=s=>sha256(Buffer.from(s));
const schema='cgx.ft5.decision-input/1';
const cmp=(a,b)=>a<b?-1:a>b?1:0;

export function screenSourceQueue(queue,program,options={}){
 const {kind='drive',limit=12,witnesses=null,overlay=null}=options;
 if(!['drive','git','local','web','registry'].includes(kind)||!Number.isInteger(limit)||limit<1||limit>64||
   (overlay===null)!==(witnesses===null))throw Error('Invalid screening options');
 const observations=new Set();
 let observedSHA256=null;
 if(overlay!==null){
  if(bindSourceEvidence(queue,witnesses)!==overlay)throw Error('Evidence overlay failed replay');
  observedSHA256=hash(overlay);
  for(const row of F.decode(overlay).records)observations.add(row.sourceId);
 }
 const selected=queue.rows.filter(x=>x.kind===kind&&x.state==='unresolved').sort((a,b)=>
   Number(observations.has(b.id))-Number(observations.has(a.id))||cmp(a.id,b.id)).slice(0,limit);
 const counts=Object.create(null);
 const results=selected.map(row=>{
  const observed=observations.has(row.id);
  const input=F.encode({schema,values:{'source-identity':observed?'00001':'00000','rights-evidence':'00000','interface-evidence':'00000'}});
  const receipt=F.decode(runFiveTrit(program,input));
  counts[receipt.outcome.name]=(counts[receipt.outcome.name]??0)+1;
  return {sourceId:row.id,identityBasis:observed?'replayed-selected-observation':'locator-only',input,receipt};
 });
 return F.encode({schema:'cgx.source.screening-batch/1',queueSHA256:hash(F.encode(queue.manifest)),
  programSHA256:hash(program),observedSHA256,selection:{kind,limit},results,counts,
  queueStateChanged:false,sourceOpened:false,executionAuthorized:false,authority:'none'});
}
