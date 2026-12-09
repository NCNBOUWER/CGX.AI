import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {makeCapacityIntake} from './capacity-intake-core.mjs';
import {buildLibrary} from './baseline-library.mjs';
const intake=makeCapacityIntake(F);
const digest=x=>sha256(Buffer.from(x));
const isDigest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const policy=()=>F.decode(readFileSync(new URL('../definitions/intake-policy.ft5',import.meta.url),'utf8'));
const opNames=['hold','duplicate','ready-for-qualification','outside-baseline'];
const sort=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
function reviewCheck(value,proposal,keys){
 if(!exact(value,['disposition','target','evidence'])||!opNames.includes(value.disposition))throw Error('Invalid review decision');
 const {disposition,target,evidence}=value;
 if(disposition==='duplicate'){
  if(typeof target!=='string'||!keys.has(target)||evidence!==null)throw Error('Duplicate requires an existing baseline key and no evidence field');
 }else if(disposition==='ready-for-qualification'){
  if(target!==null||!isDigest(evidence)||proposal.profile!=='declared-interface'||proposal.interface.functions.length===0)throw Error('Qualification requires a declared function and evidence digest; a file hint is not enough');
 }else if(target!==null||evidence!==null)throw Error('This disposition cannot attach a target or evidence');
 return {disposition,target,evidence};
}
const model=(parent,entries)=>({schema:'cgx.capacity-queue/1',parent,entries:[...entries].sort(sort),promotion:false,authority:'none'});
export function openQueue(body){
 const d=F.decode(body);
 if(!exact(d,['schema','parent','entries','promotion','authority'])||d.schema!=='cgx.capacity-queue/1'||d.promotion!==false||d.authority!=='none'||!(d.parent===null||isDigest(d.parent))||!Array.isArray(d.entries)||d.entries.length>256)throw Error('Invalid queue');
 const used=new Set();
 let keys=null;
 for(const r of d.entries){
  if(!exact(r,['id','proposal','review'])||used.has(r.id))throw Error('Invalid or duplicate queue row');used.add(r.id);
  const raw=F.encode(r.proposal),p=intake.verify(raw);
  if(r.id!==digest(raw))throw Error('Proposal fingerprint mismatch');
  if(r.review!==null){
   if(!keys)keys=new Set(buildLibrary().index.entries.map(e=>e.key));
   reviewCheck(r.review,p,keys);
  }
 }
 if(F.encode(model(d.parent,d.entries))!==body)throw Error('Noncanonical queue order');
 return d;
}
export function addBatch(batchBody,previous=null){
 const incoming=intake.verifyBatch(batchBody),old=previous===null?model(null,[]):openQueue(previous);
 const entries=new Map(old.entries.map(r=>[r.id,r]));
 for(const proposal of incoming.proposals){
  const id=digest(F.encode(proposal));if(!entries.has(id))entries.set(id,{id,proposal,review:null});
 }
 if(entries.size>256)throw Error('Queue limit');
 if(previous!==null&&entries.size===old.entries.length)return previous;
 return F.encode(model(previous===null?null:digest(previous),entries.values()));
}
export function decideQueue(previous,id,value){
 const old=openQueue(previous),hit=old.entries.find(r=>r.id===id);
 if(!hit)throw Error('Unknown proposal fingerprint');
 const reviewed=reviewCheck(value,hit.proposal,new Set(buildLibrary().index.entries.map(e=>e.key)));
 if(hit.review&&F.encode(reviewed)===F.encode(hit.review))return previous;
 if(hit.review&&hit.review.disposition!=='hold')throw Error('Final dispositions cannot be overwritten; retain the previous snapshot');
 return F.encode(model(digest(previous),old.entries.map(r=>r.id===id?{...r,review:reviewed}:r)));
}
export function reviewReceipt(previous,id,decision,next){
 if(decideQueue(previous,id,decision)!==next||previous===next)throw Error('No replayable transition for this decision');
 return F.encode({schema:'cgx.capacity-review-receipt/1',previous:digest(previous),next:digest(next),proposal:id,disposition:decision.disposition,signed:false,admitted:false,execution:false});
}
export function intakePolicy(){
 const p=policy();
 if(p.schema!=='cgx.capacity.intake-policy/1'||p.ceiling!=='ready-for-qualification'||F.encode(p.dispositions)!==F.encode(opNames))throw Error('Intake policy mismatch');
 return p;
}
