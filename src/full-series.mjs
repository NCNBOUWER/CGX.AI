import {readFileSync} from 'node:fs';
import {FiveTritObject as F} from './reference.mjs';
import {facetAddress} from './toolkit.mjs';
import {hydrateStructure,structureIndex,exemplar as earlyExample,validateFields as earlyValidate} from './s0-s3-library.mjs';
const idPattern=/^cgx:[a-z0-9][a-z0-9:._-]{0,127}$/;
const digestPattern=/^[a-f0-9]{64}$/;
const defs={
 id:{definition:'Stable CGX reference; it identifies, never authorizes.',is:x=>typeof x==='string'&&idPattern.test(x),fixture:'cgx:fixture:reference'},
 digest:{definition:'Lowercase SHA-256 digest, exactly 64 hexadecimal digits.',is:x=>typeof x==='string'&&digestPattern.test(x),fixture:'0'.repeat(64)},
 count:{definition:'Nonnegative safe integer; no units and no implicit measurement.',is:x=>Number.isSafeInteger(x)&&x>=0,fixture:0}
};
const starts=[1,16,36,51,71,86,106,121,141,161,181,201,221,241,261,281,301];
const cache=new Map();
const asset=path=>F.decode(readFileSync(new URL('../definitions/'+path,import.meta.url),'utf8'));
function stage(s){
 if(!Number.isInteger(s)||s<4||s>15)throw Error('Invalid stage');
 if(cache.has(s))return cache.get(s);
 const data=asset('S'+s+'.ft5');
 if(data.schema!=='cgx.structure.stage/2'||data.stage!=='S'+s||data.entries.length!==starts[s+1]-starts[s])throw Error('Stage asset mismatch');
 data.entries.forEach((r,i)=>{
  if(r.id!=='S'+String(starts[s]+i).padStart(3,'0')||r.fields.length!==3||new Set(r.fields.map(f=>f[0])).size!==3||r.fields.some(f=>!Object.hasOwn(defs,f[1])))throw Error('Component asset mismatch');
 });
 cache.set(s,data);
 return data;
}
function location(id){
 if(typeof id!=='string'||!/^S[0-9]{3}$/.test(id))throw Error('Unknown register ID');
 const number=Number(id.slice(1)),s=starts.findIndex((n,j)=>number>=n&&number<starts[j+1]);
 if(s<0)throw Error('Unknown register ID');return [s,number-starts[s]];
}
export function exampleFields(id){
 const [s,i]=location(id);
 return s<4?earlyExample(id):Object.fromEntries(stage(s).entries[i].fields.map(([k,t])=>[k,defs[t].fixture]));
}
export function validateSeries(id,value){
 const [s,i]=location(id);
 if(s<4)return earlyValidate(id,value);
 const fields=stage(s).entries[i].fields;
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Expected a structural record');
 const permitted=new Set(fields.map(f=>f[0]));
 const errors=Object.keys(value).filter(k=>!permitted.has(k)).map(k=>({field:k,reason:'undeclared field'}));
 for(const [k,t] of fields)if(!Object.hasOwn(value,k)||!defs[t].is(value[k]))errors.push({field:k,reason:defs[t].definition});
 return {valid:errors.length===0,errors,authority:'none'};
}
export function hydrateSeries(id,h){
 if(!Number.isInteger(h)||h<1||h>4)throw Error('H1–H4 only');
 const [s,i]=location(id);
 if(s<4)return hydrateStructure(id,h);
 const r=stage(s).entries[i],path=[s+1,i+1];
 const out={schema:'cgx.structure.hydration/2',component:id,stage:'S'+s,name:r.name,address:facetAddress(path),hydration:{level:h,word:h.toString(3).padStart(5,'0')},authority:'none'};
 if(h>=2){out.purpose=r.purpose;out.forms=['reference','record','composite','projection'];out.fields=r.fields.map(f=>f[0]);}
 if(h>=3){out.fields=r.fields.map(([name,type],j)=>({name,type,address:facetAddress([...path,j+1])}));out.references=r.referenceLinks;}
 if(h>=4){out.atoms=r.fields.map(([name,type],j)=>({name,type,checks:[
  {address:facetAddress([...path,j+1,1]),rule:'Field must be present.'},
  {address:facetAddress([...path,j+1,2]),rule:defs[type].definition}
 ]}));out.localShapeCheck=validateSeries(id,exampleFields(id)).valid;out.qualification='structural only';}
 return F.encode(out);
}
export function fullIndex(){
 const early=F.decode(structureIndex()).entries;
 const later=Array.from({length:12},(_,i)=>i+4).flatMap(s=>stage(s).entries.map((r,i)=>({id:r.id,stage:'S'+s,name:r.name,address:facetAddress([s+1,i+1]),maxHydration:4})));
 return F.encode({schema:'cgx.structure.index/2',entries:early.concat(later)});
}
export function units(){return asset('units.ft5');}
export function convertMeasure(value,from,to){
 if(!Number.isFinite(value))throw Error('Finite reading required');
 const index=new Map(units().records.map(r=>[r.id,r]));
 const a=index.get(from), b=index.get(to);
 if(!a||!b||a.dimension!==b.dimension)throw Error('Unknown or incompatible units');
 const x=a.toBase,y=b.toBase;
 let base=(value+x.offset)*x.numerator/x.denominator;
 if(a.dimension==='temperature-absolute'&&base<0){
  if(base < -1e-12)throw Error('Absolute temperature below zero');
  base=0;
 }
 const result=base*y.denominator/y.numerator-y.offset;
 if(!Number.isFinite(result))throw Error('Conversion overflow');
 return Object.is(result,-0)?0:result;
}
export function raphaelAtlas(){
 const shards=['terms-1','terms-2','terms-3','nodes'].map(n=>asset('raphael-'+n+'.ft5'));
 return {schema:'cgx.raphael.registry/1',sourceProfile:shards[3].sourceProfile,groups:shards[3].groups,humanIndex:shards[3].humanIndex,selectors:shards[3].selectors,nodes:shards[3].nodes,terms:shards.slice(0,3).flatMap(s=>s.terms),operators:asset('raphael-operators.ft5').operators};
}

export function reflectance(n1,n2){
 if(!Number.isFinite(n1)||!Number.isFinite(n2)||n1<=0||n2<=0)throw Error('Expected finite positive refractive indices');
 const max=Math.max(n1,n2),a=n1/max,b=n2/max;
 return ((a-b)/(a+b))**2;
}
