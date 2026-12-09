import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {fullIndex,hydrateSeries,raphaelAtlas,units} from './full-series.mjs';
import {capacityAtlas} from './capacities.mjs';
import {catalog} from './templates/catalog.mjs';
import {readSkills} from './skill-contracts.mjs';
const profilePath=new URL('../definitions/baseline-profiles.ft5',import.meta.url);
const profileBytes=()=>readFileSync(profilePath,'utf8');
const profile=()=>F.decode(profileBytes());
const stage=/^S(?:[0-9]|1[0-5])$/;
const cmp=(a,b)=>a<b?-1:a>b?1:0;

export function buildLibrary(){
 const base=profile(),rec=new Map(),opens=new Map();
 if(base.schema!=='cgx.baseline.profiles/1')throw Error('Unsupported baseline profile');
 function add(key,category,label,stageId,state,open){
  if(rec.has(key)||typeof key!=='string'||typeof label!=='string'||(stageId!==null&&!stage.test(stageId)))throw Error('Duplicate or invalid baseline key');
  if(typeof open!=='function')throw Error('Missing resolver');
  rec.set(key,{key,category,label,stage:stageId,state});opens.set(key,open);
 }
 const main=fullIndex();
 for(const e of F.decode(main).entries)
  add('structure:'+e.id,'structure',e.name,e.stage,'structural-through-H4',h=>F.decode(hydrateSeries(e.id,h??1)));
 const cap=capacityAtlas();
 for(const g of cap.families)for(const c of g.capacities)
  add('capacity:'+c.name,'capacity',c.name,c.stage,c.status,()=>c);
 const templates=catalog();
 for(const t of templates.templates)
  add('template:'+t.kind,'template',t.kind,t.stage,t.state,()=>t);
 const skills=readSkills();
 for(const skill of skills.skills)add('skill:'+skill.id,'skill',skill.label,skill.stage,skill.status,()=>skill);
 const u=units();
 for(const item of u.records) add('unit:'+item.id,'unit',item.name,null,'definition',()=>item);
 const operators=raphaelAtlas().operators;
 for(const op of operators) add('operator:'+op.id,'operator',op.id,'S10',op.status,()=>op);
 for(const item of base.profiles){
  if(item.operational!==false)throw Error('Profile cannot be live');
  add(item.key,'profile',item.label,item.stage,'contract-only',()=>item);
 }
 for(const tool of base.tools){
  if(!['local','local-review','local-fixture'].includes(tool.state)||!(/^tools\/[a-z][a-z0-9-]*\.mjs$/).test(tool.entry))throw Error('Unexpected tool binding');
  const url=new URL('../'+tool.entry,import.meta.url);
  readFileSync(url,{encoding:'utf8'});
  add(tool.key,'tool',tool.label,tool.stage,tool.state,()=>tool);
 }
 for(const x of base.links)if(!rec.has(x.from)||!rec.has(x.to))throw Error('Broken baseline relation');
 const entries=[...rec.values()].sort((x,y)=>cmp(x.key,y.key));
 const index={schema:'cgx.baseline.index/1',owners:base.owners,links:base.links,
  basis:{skills:sha256(Buffer.from(F.encode(skills))),structures:sha256(Buffer.from(main)),capacity:sha256(Buffer.from(F.encode(cap))),templates:sha256(Buffer.from(F.encode(templates))),units:sha256(Buffer.from(F.encode(u))),operators:sha256(Buffer.from(F.encode(operators))),profiles:sha256(Buffer.from(profileBytes()))},
  entries,authority:'none'};
 return {index,open(key,h){
  if(!rec.has(key))throw Error('Unknown baseline key');
  const item=rec.get(key);
  if(h!==undefined&&item.category!=='structure')throw Error('Only S structures expose numbered H1–H4 views here');
  return {schema:'cgx.baseline.projection/1',item,definition:opens.get(key)(h),related:base.links.filter(x=>x.from===key||x.to===key),authority:'none',executed:false};
 }};
}
export const encodeLibrary=()=>F.encode(buildLibrary().index);
export function searchLibrary(query,category=null){
 if(typeof query!=='string'||query.length>200)throw Error('Query bounds');
 const q=query.toLowerCase().trim();
 return buildLibrary().index.entries.filter(x=>(!category||x.category===category)&&[x.key,x.label,x.stage??''].some(v=>v.toLowerCase().includes(q)));
}
export const verifyLibrary=body=>typeof body==='string'&&encodeLibrary()===body;

export function auditLibrary(){
 const lib=buildLibrary(),groups=Object.create(null);
 for(const item of lib.index.entries){
  const r=lib.open(item.key,item.category==='structure'?4:undefined);
  if(r.item.key!==item.key||r.authority!=='none'||r.executed!==false||!r.definition)throw Error('Unusable lookup '+item.key);
  groups[item.category]=(groups[item.category]??0)+1;
 }
 return {schema:'cgx.baseline.lookup-audit/1',total:lib.index.entries.length,retrievable:lib.index.entries.length,groups,authority:'none',executed:false};
}
