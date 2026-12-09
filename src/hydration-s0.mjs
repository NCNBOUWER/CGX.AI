import { FiveTritObject as F, sha256 } from './reference.mjs';
import { encodeObject, inspectObject, digestObject } from './t173.mjs';

const component='cgx:capacity:product-identity';
const schema='cgx.hydration.component/1';
const policy={component,profile:'local-s0-qualification',ceiling:4,promotion:false};
const hash=s=>sha256(Buffer.from(s));
const levels=[
 'identity reference','typed object and edge inventory','identity comparison',
 'replayable comparison receipt','component qualification and intermap'
];
const annotation=n=>({schema,component,level:n,word:n.toString(3).padStart(5,'0'),meaning:levels[n]});
const mapBySlot=x=>new Map(x.children.map(c=>[c.slot,c]));
const same=(a,b)=>F.encode(a)===F.encode(b);
function compare(a,b){
 const first=mapBySlot(a),second=mapBySlot(b);
 return [...new Set([...first.keys(),...second.keys()])].sort((x,y)=>x-y).flatMap(slot=>{
  const x=first.get(slot)??null,y=second.get(slot)??null;
  if(same(x,y))return [];
  const change=x===null?'added':y===null?'removed':x.id!==y.id?'rebound':x.digest!==y.digest?'revised':'ceiling-changed';
  return [{slot,change,before:x,after:y}];
 });
}
export function evaluateIdentity(body,level,limit=4){
 if(!Number.isInteger(level)||level<0||level>4||!Number.isInteger(limit)||limit<0||limit>4)throw Error('This component supports H0 through H4 only');
 const q=F.decode(body);
 if(q?.schema!=='cgx.identity-comparison/1'||q.component!==component||typeof q.before!=='string'||typeof q.after!=='string')throw Error('Invalid S0 request');
 const base=inspectObject(q.before),effective=Math.min(level,limit,policy.ceiling);
 const out={schema:'cgx.identity-hydration-result/1',component,requested:level,hydration:annotation(effective),identity:base.id,authority:'none',signed:false,nativeExecution:false};
 if(effective===0)return F.encode(out);
 const cand=inspectObject(q.after);
 out.revisions={before:digestObject(q.before),after:digestObject(q.after)};
 out.inventory={before:base.children.map(x=>x.slot),after:cand.children.map(x=>x.slot)};
 if(effective>=2){
  const continuous=base.id===cand.id, typeStable=base.type===cand.type;
  out.comparison={continuous,typeStable,changes:compare(base,cand),linksChanged:!same(base.links,cand.links)};
 }
 if(effective>=3)out.receipt={querySHA256:hash(body),comparisonSHA256:hash(F.encode(out.comparison)),reader:'cgx.hydration.s0/1'};
 if(effective>=4){
  const readback=F.decode(evaluateIdentity(body,3,3));
  const replayed=same(out.receipt,readback.receipt);
  out.qualification={
   state:out.comparison.continuous&&out.comparison.typeStable&&replayed?'local-reference-qualified':'held',
   checks:{identityContinuous:out.comparison.continuous,typeStable:out.comparison.typeStable,comparisonReplayed:replayed},
   intermap:[{stage:'S0',role:'identity contract'},{stage:'S3',role:'child edges only; no child hydration'},{stage:'S14',role:'revision lineage only'},{stage:'S15',role:'local replay only'}],
   otherComponentsHydrated:false,canonicalPromotion:false,next:'H5 not implemented; qualify other components separately'
  };
 }
 return F.encode(out);
}
export function verifyIdentity(body,result,ceiling=4){
 try{
  const r=F.decode(result);
  if(!Number.isInteger(r.requested)||!Number.isInteger(ceiling)||ceiling<0||ceiling>4||r.hydration.level>ceiling)return false;
  return evaluateIdentity(body,r.requested,ceiling)===result;
 }catch{return false;}
}
export function demoIdentity(){
 const leaf=encodeObject({id:'cgx:example:facet',type:3,children:[],links:[]});
 const before=encodeObject({id:'cgx:example:product',type:1,children:[],links:[]});
 const after=encodeObject({id:'cgx:example:product',type:1,children:[{slot:5,id:'cgx:example:facet',digest:digestObject(leaf),ceiling:1}],links:[]});
 return F.encode({schema:'cgx.identity-comparison/1',component,before,after});
}
