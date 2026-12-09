import {readFileSync} from 'node:fs';
import {FiveTritObject as F} from './reference.mjs';
import {catalog} from './templates/catalog.mjs';
const validId=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,55}$/.test(x);
const schema=x=>typeof x==='string'&&/^cgx\.[a-z0-9.-]+\/1$/.test(x)&&x.length<=100;
const stage=x=>typeof x==='string'&&/^S(?:[0-9]|1[0-5])$/.test(x);
const operators=new Set(['identity-review','series-check','number-convert','facet-address','proposal','surface','surface-replay','measure','address-view','compose','composition-replay','proposal-replay']);
export function readSkills(){
 const raw=readFileSync(new URL('../definitions/skills.ft5',import.meta.url),'utf8'),d=F.decode(raw);
 if(d.schema!=='cgx.skill.registry/1'||d.authority!=='none'||d.promotion!==false||!Array.isArray(d.skills)||!d.skills.length||d.skills.length>1000)throw Error('Invalid skill registry');
 const templates=new Set(catalog().templates.map(t=>t.kind)),ids=new Set(),mapped=new Set(),stages=new Set();
 for(const r of d.skills){
  if(!validId(r.id)||ids.has(r.id)||!stage(r.stage)||typeof r.label!=='string'||!r.label||r.label.length>120||!schema(r.input)||!schema(r.output)||
     !Array.isArray(r.templates)||!r.templates.every(t=>templates.has(t))||!Array.isArray(r.requires)||
     !(r.operator===null&&r.status==='unbound'&&r.requires.length>0||operators.has(r.operator)&&r.status==='local-reference'&&r.requires.length===0))throw Error('Invalid skill definition');
  ids.add(r.id);stages.add(r.stage);for(const t of r.templates)mapped.add(t);
 }
 if(stages.size!==16||mapped.size!==templates.size)throw Error('Unmapped stage or template');
 return d;
}
