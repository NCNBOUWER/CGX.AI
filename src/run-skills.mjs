import {FiveTritObject as F, convert,sha256} from './reference.mjs';
import {facetAddress} from './toolkit.mjs';
import {evaluateIdentity} from './hydration-s0.mjs';
import {hydrateSeries,validateSeries,convertMeasure} from './full-series.mjs';
import {makeCapacityIntake} from './capacity-intake-core.mjs';
import {inspectSurface} from './surfaces.mjs';
import {compose} from './templates/catalog.mjs';
import {readSkills} from './skill-contracts.mjs';
const proposal=makeCapacityIntake(F);
const digest=value=>sha256(Buffer.from(F.encode(value)));
const isKey=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,40}$/.test(x);
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
function fields(obj,keys){
 if(!exact(obj,['schema',...keys]))throw Error('Unexpected or missing skill input fields');return obj;
}
const verifyResult=(kind,v)=>({schema:'cgx.skill.readback/1',kind,sha256:digest(v),executionGranted:false});
const ops={
 'identity-review':(x)=>{fields(x,['body','hydration']);return F.decode(evaluateIdentity(x.body,x.hydration));},
 'series-check':(x,r)=>{fields(x,['component','value']);if(F.decode(hydrateSeries(x.component,1)).stage!==r.stage)throw Error('Component outside the declared skill stage');return {schema:'cgx.skill.structure-result/1',...validateSeries(x.component,x.value)};},
 'number-convert':x=>{fields(x,['from','to','digits']);return {schema:'cgx.skill.number-result/1',digits:convert(x.from,x.to,x.digits)};},
 'facet-address':x=>{fields(x,['path']);return {schema:'cgx.skill.address/1',path:[...x.path],words:facetAddress(x.path)};},
 'proposal':x=>{fields(x,['declaration']);return proposal.verify(proposal.fromDeclaration(x.declaration));},
 'surface':x=>{fields(x,['id','mode']);return F.decode(inspectSurface(x.id,x.mode));},
 'surface-replay':x=>{if(F.encode(x)!==inspectSurface(x.id,x.mode))throw Error('Surface receipt differs from current contract');return verifyResult('surface-projection',x);},
 'measure':x=>{fields(x,['value','from','to']);return {schema:'cgx.skill.measure-result/1',value:convertMeasure(x.value,x.from,x.to),unit:x.to};},
 'address-view':x=>{fields(x,['path','words']);if(F.encode(facetAddress(x.path))!==F.encode(x.words))throw Error('Address words do not match slots');return {schema:'cgx.skill.address-view/1',label:x.path.join(' → '),words:[...x.words]};},
 'compose':x=>{fields(x,['components']);return compose(x.components);},
 'composition-replay':x=>{
   if(!Array.isArray(x.components))throw Error('Invalid composition');
   const rebuilt=compose(x.components.map(w=>({id:w.id,kind:w.kind,path:w.path,hydration:w.hydration.level,requires:w.requires})));
   if(F.encode(rebuilt)!==F.encode(x))throw Error('Composition fails exact replay');return verifyResult('composition',x);
 },
 'proposal-replay':x=>{proposal.verify(F.encode(x));return verifyResult('proposal',x);}
};
export function planSkills(raw){
 const w=F.decode(raw),registry=new Map(readSkills().skills.map(s=>[s.id,s]));
 if(!exact(w,['schema','input','steps'])||w.schema!=='cgx.skill.workflow/1'||!w.input||typeof w.input.schema!=='string'||!Array.isArray(w.steps)||!w.steps.length||w.steps.length>16)throw Error('Invalid workflow');
 const available=new Map([['$input',w.input.schema]]),steps=[];
 for(const x of w.steps){
  if(!exact(x,['name','skill','from'])||!isKey(x.name)||available.has(x.name)||!registry.has(x.skill)||!available.has(x.from))throw Error('Invalid step or unresolved source');
  const s=registry.get(x.skill);if(s.input!==available.get(x.from))throw Error('Incompatible skill boundary');
  available.set(x.name,s.output);
  steps.push({name:x.name,from:x.from,...s});
 }
 return {input:w.input,steps,ready:steps.every(x=>x.status==='local-reference'&&Object.hasOwn(ops,x.operator))};
}
export function runSkills(raw){
 const p=planSkills(raw);
 if(!p.ready)throw Error('Workflow contains a skill without a local binding');
 const results=new Map([['$input',p.input]]),trace=[];
 for(const s of p.steps){
  const previous=results.get(s.from);
  if(previous.schema!==s.input)throw Error('Input contract changed');
  const out=ops[s.operator](previous,s);
  if(out?.schema!==s.output)throw Error('Output contract mismatch');
  results.set(s.name,out);
  trace.push({name:s.name,skill:s.id,stage:s.stage,inputSHA256:digest(previous),outputSHA256:digest(out)});
 }
 return F.encode({schema:'cgx.skill.workflow-result/1',trace,result:results.get(p.steps.at(-1).name),authority:'none',nativeExecution:false,promotion:false});
}
export const sampleSkills=()=>F.encode({schema:'cgx.skill.workflow/1',input:{schema:'cgx.skill.path-query/1',path:[8,173]},steps:[{name:'address',skill:'facet-address',from:'$input'},{name:'view',skill:'view-address',from:'address'}]});
