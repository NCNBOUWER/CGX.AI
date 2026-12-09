import {FiveTritObject as F,sha256} from './reference.mjs';
import {readSkills} from './skill-contracts.mjs';
import {planSkills} from './run-skills.mjs';
const hash=s=>sha256(Buffer.from(s));
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const schema=x=>typeof x==='string'&&x.length<=100&&/^cgx\.[a-z0-9.-]+\/1$/.test(x);
function open(raw,fields,kind){
 if(typeof raw!=='string'||raw.length>65536)throw Error('Planner record exceeds bounds');
 const x=F.decode(raw);
 if(!exact(x,fields)||x.schema!==kind||F.encode(x)!==raw)throw Error('Invalid or noncanonical planner record');
 return x;
}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function path(edges,q){
 const queue=[{at:q.from,steps:[]}],seen=new Set([q.from]);
 const reachable=new Set([q.from]);
 if(q.from===q.to&&q.endSkill===null)return {steps:[],reachable};
 for(let i=0;i<queue.length;i++){
  const current=queue[i];
  if(current.steps.length>=q.maxSteps)continue;
  for(const e of edges){
   if(e.input!==current.at)continue;
   reachable.add(e.output);
   const steps=[...current.steps,e];
   if(e.output===q.to&&(q.endSkill===null||q.endSkill===e.id))return {steps,reachable};
   if(!seen.has(e.output)){seen.add(e.output);queue.push({at:e.output,steps});}
  }
 }
 return {steps:null,reachable};
}
export function planCapabilityPath(raw){
 const q=open(raw,['schema','from','to','endSkill','maxSteps'],'cgx.skill.path-request/1'), registry=readSkills();
 const edges=[...registry.skills].sort((a,b)=>cmp(a.id,b.id));
 if(!schema(q.from)||!schema(q.to)||!Number.isSafeInteger(q.maxSteps)||q.maxSteps<1||q.maxSteps>16||
   (q.endSkill!==null&&!edges.some(x=>x.id===q.endSkill&&x.output===q.to)))throw Error('Invalid path request');
 const l=path(edges.filter(e=>e.status==='local-reference'),q);
 const result=l.steps!==null?l:path(edges,q);
 const steps=result.steps?.map(x=>({skill:x.id,stage:x.stage,input:x.input,output:x.output,state:x.status,requires:x.requires}))??[];
 const blocked=steps.filter(x=>x.state!=='local-reference');
 const reached=l.steps!==null?'local-path':result.steps!==null?'blocked-path':'not-found-within-bound';
 return F.encode({schema:'cgx.skill.path-plan/1',requestSHA256:hash(raw),registrySHA256:hash(F.encode(registry)),state:reached,steps,blocked,
   localDiscovered:[...l.reachable].sort(cmp),bound:q.maxSteps,effectsExecuted:false,authority:'none'});
}
export function materializeCapabilityPath(request,plan,input){
 if(planCapabilityPath(request)!==plan)throw Error('Skill path plan did not replay exactly');
 const q=F.decode(request), p=F.decode(plan);
 if(p.state!=='local-path'||!p.steps.length)throw Error('No nonempty local path to materialize');
 const payload=F.decode(input);
 if(payload?.schema!==q.from||F.encode(payload)!==input)throw Error('Input does not match starting contract');
 const body=F.encode({schema:'cgx.skill.workflow/1',input:payload,steps:p.steps.map((x,i)=>({
  name:'step-'+String(i+1),skill:x.skill,from:i===0?'$input':'step-'+String(i)
 }))});
 if(!planSkills(body).ready)throw Error('Current host bindings cannot support this chain');
 return body;
}
