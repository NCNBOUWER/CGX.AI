import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {buildLibrary} from './baseline-library.mjs';
const hash=x=>sha256(Buffer.from(x));
const stable=x=>hash(F.encode(x));
const stageOrder=x=>Number(x.slice(1));
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const bounded=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const stages=/^S(?:[0-9]|1[0-5])$/;
const policy=()=>readFileSync(new URL('../definitions/stage-operation-contract.ft5',import.meta.url),'utf8');
const local=new Set(['local','local-review','local-fixture','local-reference','local-call','reference-implemented']);
function normalized(x){
 if(!exact(x,['schema','stages','referenceHops','maxNodes'])||x.schema!=='cgx.capacity-slice.query/1'||
   !Array.isArray(x.stages)||x.stages.length<1||x.stages.length>4||new Set(x.stages).size!==x.stages.length||
   !x.stages.every(s=>typeof s==='string'&&stages.test(s))||
   !bounded(x.referenceHops,0,3)||!bounded(x.maxNodes,1,128))throw Error('Invalid capacity slice bounds or stages');
 return {...x,stages:[...x.stages].sort((a,b)=>stageOrder(a)-stageOrder(b))};
}
export function resolveSlice(body){
 const q=normalized(F.decode(body)),library=buildLibrary(),index=library.index;
 const keys=new Map(index.entries.map(e=>[e.key,e])),raw=policy(),contracts=F.decode(raw);
 if(contracts.schema!=='cgx.stage.operation-contract/1'||!Array.isArray(contracts.stages))throw Error('Unexpected stage policy');
 const roots=new Map(),pending=[];
 for(const id of q.stages){
  const lane=contracts.stages.find(x=>x.stage===id);
  if(!lane||!Array.isArray(lane.requires)||!lane.requires.length||!Array.isArray(lane.pending))throw Error('Missing stage requirements');
  for(const key of lane.requires){
   if(!keys.has(key))throw Error('Unknown required key: '+key);
   if(!roots.has(key))roots.set(key,[]);
   roots.get(key).push(id);
  }
  pending.push({stage:id,gates:lane.pending});
 }
 if(roots.size>q.maxNodes)throw Error('Node budget cannot include all stage requirements');
 const visited=new Map([...roots.keys()].sort().map(k=>[k,0])),open=[...visited.keys()],edges=new Map(),omitted=new Set();
 const ordered=[...index.links].sort((a,b)=>cmp(a.from,b.from)||cmp(a.to,b.to)||cmp(a.relation,b.relation));
 for(let i=0;i<open.length;i++){
  const from=open[i],depth=visited.get(from);
  for(const link of ordered){
   if(link.from!==from)continue;
   if(!visited.has(link.to)){
    if(depth>=q.referenceHops||visited.size===q.maxNodes){omitted.add(link.to);continue;}
    visited.set(link.to,depth+1);open.push(link.to);omitted.delete(link.to);
   }
   edges.set(F.encode(link),link);
  }
 }
 const ids=[...visited.keys()].sort(),scopeHash=stable(ids);
 const nodes=ids.map(key=>{
  const p=library.open(key),status=p.item.state;
  return {key,requiredBy:roots.get(key)??[],hop:visited.get(key),availability:local.has(status)?'local-reference':status==='cli-reference'?'named-cli-reference':'definition-or-held',projection:p};
 });
 const receipt={schema:'cgx.capacity-slice.receipt/1',query:q,source:{catalogueSHA256:stable(index),policySHA256:hash(raw)},
  timeline:[{stage:'S4',method:'bounded prerequisite and reference selection',outputSHA256:scopeHash},{stage:'S5',method:'resolve the same exact catalogue keys',inputSHA256:scopeHash}],
  nodes,links:[...edges.values()],omittedReferences:[...omitted].sort(),pending,authority:'none',execution:false,signed:false};
 return F.encode(receipt);
}
export function verifySlice(receipt){
 try{const r=F.decode(receipt);return r?.schema==='cgx.capacity-slice.receipt/1'&&resolveSlice(F.encode(r.query))===receipt;}catch{return false;}
}
export function exampleSlice(){
 return F.encode({schema:'cgx.capacity-slice.query/1',stages:['S3','S4','S5'],referenceHops:1,maxNodes:32});
}
