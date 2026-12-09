import { FiveTritObject } from '../reference.mjs';
import { facetAddress, hydrationLabel } from '../toolkit.mjs';

// name, software stage, allowed parent kinds, contract-row types.
const blueprint = [
 ['product','S0',[],['identity','purpose','lifecycle']],
 ['object','S0',['product','object','composite'],['identity','revision','source']],
 ['file','S1',['object','composite','product'],['byte-identity','format','occurrence']],
 ['file-type','S1',['product','object'],['media-type','representation','codec']],
 ['carrier','S2',['object','product','composite'],['transport','checksum','schema']],
 ['converter','S2',['object','facet','composite','product'],['input','output','loss','verification']],
 ['facet','S3',['object','product','facet','composite'],['address','frame','hydration']],
 ['geometry','S3',['object','facet','composite'],['frame','unit','boundary','children']],
 ['semantic-type','S4',['object','facet','product'],['meaning','value-type','unit','evidence']],
 ['relationship','S4',['object','facet','composite'],['source','target','predicate']],
 ['capability','S5',['product','object','facet','composite','intelligence'],['input','output','requirements','authority']],
 ['tool','S5',['capability','product','intelligence','composite'],['interface','operator','runtime']],
 ['skill','S5',['capability','intelligence','product','composite'],['competency','dependencies','acceptance']],
 ['plugin','S5',['capability','product','composite'],['exports','permissions','revision']],
 ['shell','S6',['product','composite'],['view','interaction','accessibility']],
 ['record','S7',['object','facet','composite','product'],['schema','revision','relations','provenance']],
 ['event','S7',['object','facet','composite','workflow'],['time','subject','origin']],
 ['node','S8',['product','composite'],['node-id','trust','exchange']],
 ['handshake','S9',['node','product','composite'],['requested-scope','validation','expiry']],
 ['operator','S10',['capability','tool','facet','product'],['equation','input','output','qualification']],
 ['view','S11',['shell','facet','product'],['projection','interaction','requirements']],
 ['realization','S12',['object','product','composite'],['geometry','constraints','qualification']],
 ['intelligence','S13',['product','composite'],['identity','skills','scope','lifecycle']],
 ['workflow','S13',['product','composite','intelligence','capability'],['steps','dependencies','review']],
 ['composite','S14',['product','object','composite'],['parts','relations','revision']],
 ['receipt','S15',['product','workflow','object','event','composite'],['subject','input-hash','result-hash','verification']]
];
const ns='cgx.template/1';
export const formatProfiles=Object.freeze([
 Object.freeze({id:'binary-door',media:'application/octet-stream',representation:'bytes',adapter:'cgx:toolkit:intake',loss:'byte-exact'}),
 Object.freeze({id:'cgx-five-trit',media:'application/vnd.cgx.five-trit',representation:'typed',adapter:'cgx.ft5.object/1',loss:'typed value round-trip'}),
 Object.freeze({id:'json',media:'application/json',representation:'typed-view',adapter:'cgx.mjs encode-json',loss:'formatting and source spelling not preserved'}),
 Object.freeze({id:'html',media:'text/html',representation:'presentation',adapter:null,loss:'not a semantic converter; retain bytes separately'})
]);
export function catalog(){
 return {schema:ns,templates:blueprint.map(([kind,stage,parentKinds,rows])=>({kind,stage,parentKinds:[...parentKinds],rows:rows.map(row=>({row,state:'unbound'})),state:'blank',authority:'none'})),formats:formatProfiles};
}
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const allowedKeys=new Set(['id','kind','path','hydration','requires']);
const isId=id=>typeof id==='string'&&/^cgx:[a-z0-9][a-z0-9:._-]{0,127}$/.test(id);
const isSlot=p=>integer(p,173)&&p>0;
const key=p=>p.join('/');
export function compose(structure){
 if(!Array.isArray(structure)||structure.length<1||structure.length>512)throw Error('Expected 1–512 components');
 const byId=new Map(),byPath=new Map(),types=new Map(catalog().templates.map(t=>[t.kind,t]));
 for(const input of structure){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!allowedKeys.has(k))||!isId(input.id)||!types.has(input.kind))throw Error('Invalid component descriptor');
  const {id,kind,path,hydration=0,requires=[]}=input;
  if(!Array.isArray(path)||path.length>24||!path.every(isSlot)||!integer(hydration,3)||!Array.isArray(requires)||requires.length>32||!requires.every(isId)||new Set(requires).size!==requires.length)throw Error('Invalid topology, hydration or dependencies');
  if(byId.has(id)||byPath.has(key(path)))throw Error('Duplicate component identity or path');
  const item={id,kind,path:[...path],address:path.length?facetAddress(path):[],hydration:hydrationLabel(hydration),requires:[...requires].sort(),stage:types.get(kind).stage,parent:null};
  byPath.set(key(path),item);byId.set(id,item);
 }
 const root=byPath.get('');
 if(root?.kind!=='product')throw Error('One S0 product root is required');
 const edges=new Map(), references=[];
 for(const item of byId.values()){
  if(item.path.length){
   const parent=byPath.get(key(item.path.slice(0,-1)));
   if(!parent||!types.get(item.kind).parentKinds.includes(parent.kind))throw Error('Invalid containment parent');
   item.parent=parent.id;
  }
  for(const dependency of item.requires){
   if(!byId.has(dependency))throw Error('Unresolved dependency');
   references.push({from:item.id,to:dependency,relation:'requires'});
  }
  edges.set(item.id,item.requires);
 }
 const visiting=new Set(),done=new Set();
 function walk(id){if(done.has(id))return;if(visiting.has(id))throw Error('Dependency cycle');visiting.add(id);for(const target of edges.get(id))walk(target);visiting.delete(id);done.add(id);}
 for(const id of byId.keys())walk(id);
 const order=(a,b)=>{for(let i=0;i<Math.min(a.path.length,b.path.length);i++){if(a.path[i]!==b.path[i])return a.path[i]-b.path[i]}return a.path.length-b.path.length};
 return {schema:'cgx.composition/1',root:root.id,components:[...byId.values()].sort(order),references:references.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:a.to<b.to?-1:a.to>b.to?1:0),authority:'none'};
}
export const encodeCatalog=()=>FiveTritObject.encode(catalog());
export const encodeComposition=x=>FiveTritObject.encode(compose(x));
export const sampleComposition=()=>[
 {id:'cgx:blank:product',kind:'product',path:[]},
 {id:'cgx:blank:object',kind:'object',path:[1]},
 {id:'cgx:blank:facet',kind:'facet',path:[1,3]},
 {id:'cgx:blank:semantic',kind:'semantic-type',path:[1,3,2]},
 {id:'cgx:blank:format',kind:'file-type',path:[2]},
 {id:'cgx:blank:file',kind:'file',path:[1,15],requires:['cgx:blank:format']},
 {id:'cgx:blank:capability',kind:'capability',path:[1,3,5],requires:['cgx:blank:semantic']},
 {id:'cgx:blank:tool',kind:'tool',path:[1,3,5,1]},
 {id:'cgx:blank:composite',kind:'composite',path:[4],requires:['cgx:blank:object','cgx:blank:capability']},
 {id:'cgx:blank:workflow',kind:'workflow',path:[4,2]}
];
