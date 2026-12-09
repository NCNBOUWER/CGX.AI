import { FiveTritObject,sha256 } from './reference.mjs';
import { hydrationLabel,facetAddress } from './toolkit.mjs';

const idPattern=/^cgx:[a-z0-9][a-z0-9:._-]{0,127}$/;
const hex=/^[a-f0-9]{64}$/;
const isId=x=>typeof x==='string'&&idPattern.test(x);
const isHash=x=>typeof x==='string'&&hex.test(x);
const slot=x=>Number.isSafeInteger(x)&&x>=1&&x<=173;
const level=x=>Number.isSafeInteger(x)&&x>=0&&x<=3;
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));

export function encodeObject(def){
 if(!exact(def,['id','type','children','links'])||!isId(def.id)||!slot(def.type)||!Array.isArray(def.children)||!Array.isArray(def.links)||def.children.length>173||def.links.length>173)throw Error('Invalid T173 definition');
 const seen=new Set(), links=new Set();
 const children=def.children.map(c=>{
  if(!exact(c,['slot','id','digest','ceiling'])||!slot(c.slot)||seen.has(c.slot)||!isId(c.id)||!isHash(c.digest)||!level(c.ceiling))throw Error('Invalid containment edge');
  seen.add(c.slot);return {slot:c.slot,id:c.id,digest:c.digest,ceiling:c.ceiling,address:facetAddress([c.slot])[0]};
 }).sort((a,b)=>a.slot-b.slot);
 const rel=def.links.map(x=>{
  if(!exact(x,['relation','id'])||!['self','references','uses'].includes(x.relation)||!isId(x.id)||(x.relation==='self'&&x.id!==def.id))throw Error('Invalid link');
  const key=x.relation+' '+x.id;if(links.has(key))throw Error('Duplicate relation');links.add(key);return {relation:x.relation,id:x.id};
 }).sort((a,b)=>a.relation===b.relation?(a.id<b.id?-1:a.id>b.id?1:0):(a.relation<b.relation?-1:1));
 return FiveTritObject.encode({schema:'cgx.t173.object/1',id:def.id,type:def.type,typeWord:def.type.toString(3).padStart(5,'0'),children,links:rel,authority:'none'});
}
export const digestObject=body=>sha256(Buffer.from(body));
export function inspectObject(body){
 const d=FiveTritObject.decode(body);
 if(d.schema!=='cgx.t173.object/1'||!Array.isArray(d.children)||encodeObject({id:d.id,type:d.type,children:d.children.map(({slot,id,digest,ceiling})=>({slot,id,digest,ceiling})),links:d.links})!==body)throw Error('Noncanonical T173 object');
 return d;
}
export async function resolveNested(rootDigest,path,requested,policy,fetch){
 if(!isHash(rootDigest)||!Array.isArray(path)||path.length>24||!path.every(slot)||!level(requested)||!level(policy)||typeof fetch!=='function')throw Error('Invalid traversal');
 let cap=Math.min(requested,policy),digest=rootDigest,declaredId=null;
 const visitedIds=new Set(),visitedDigests=new Set(),trail=[];
 for(let depth=0;depth<=path.length;depth++){
  if(visitedDigests.has(digest))throw Error('Containment cycle');
  const body=await fetch(digest);
  if(typeof body!=='string'||body.length>2621440||digestObject(body)!==digest)throw Error('Missing or mismatched object bytes');
  const obj=inspectObject(body);
  if(declaredId!==null&&obj.id!==declaredId)throw Error('Declared child identity mismatch');
  if(visitedIds.has(obj.id))throw Error('Identity cycle in containment');
  visitedIds.add(obj.id);visitedDigests.add(digest);trail.push({id:obj.id,digest});
  if(depth===path.length)return {state:'resolved',id:obj.id,type:obj.type,hydration:hydrationLabel(cap),trail,object:cap>=1?obj:null,authority:'none'};
  if(cap<1)return {state:'held',reason:'hydration ceiling',trail,authority:'none'};
  const child=obj.children.find(c=>c.slot===path[depth]);if(!child)return {state:'absent',trail,authority:'none'};
  if(child.ceiling<1)return {state:'held',reason:'child hydration ceiling',trail,authority:'none'};
  digest=child.digest;declaredId=child.id;cap=Math.min(cap,child.ceiling);
 }
}
export function nestedExample(){
 const leaf=encodeObject({id:'cgx:demo:skill',type:4,children:[],links:[{relation:'self',id:'cgx:demo:skill'}]});
 const mid=encodeObject({id:'cgx:demo:task',type:9,children:[{slot:173,id:'cgx:demo:skill',digest:digestObject(leaf),ceiling:1}],links:[]});
 const root=encodeObject({id:'cgx:demo:collective',type:1,children:[{slot:8,id:'cgx:demo:task',digest:digestObject(mid),ceiling:2}],links:[]});
 return {schema:'cgx.nested-example/1',root:digestObject(root),objects:[root,mid,leaf].map(body=>({digest:digestObject(body),body})),path:[8,173]};
}
