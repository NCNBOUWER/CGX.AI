import { FiveTritObject, pack, unpack, sha256 } from './reference.mjs';
import { isDeepStrictEqual } from 'node:util';
const MAX_DEPTH=48;
export const ATLAS='cgx.toolkit.atlas/1';
const word=n=>n.toString(3).padStart(5,'0');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const id=x=>typeof x==='string'&&/^cgx:[a-z0-9][a-z0-9:._-]{0,179}$/.test(x);
const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
// Geometry slots are 1-based. They have a namespace distinct from hydration words.
export function facetAddress(path){
 if(!Array.isArray(path)||path.length===0||path.length>MAX_DEPTH||!path.every(x=>count(x,173)&&x>0))throw Error('Facet path');
 return path.map(word);
}
export function hydrationLabel(level){
 if(!count(level,3))throw Error('Unsupported hydration level');
 return {schema:'cgx.hydration/1',level,word:word(level)};
}
export function intake(bytes){
 if(!(bytes instanceof Uint8Array))throw Error('Expected bytes');
 const sourceHash=sha256(bytes), door=pack(bytes), doorHash=sha256(door);
 const record={schema:'cgx.intake/1',id:'cgx:source:'+sourceHash,sourceHash,doorHash,octets:bytes.length,hydration:hydrationLabel(1),executable:false};
 return {door,record,body:FiveTritObject.encode(record)};
}
export function reassemble(door,body){
 const r=FiveTritObject.decode(body), {bytes}=unpack(door);
 const expected=intake(bytes);
 if(!digest(r.sourceHash)||r.doorHash!==sha256(door)||!isDeepStrictEqual({...r,hydration:{...r.hydration}},expected.record))throw Error('Intake receipt mismatch');
 return bytes;
}
function validSample(s){
 if(s?.schema!=='cgx.time.sample/1'||!id(s.clockId)||!id(s.epochId)||!count(s.monotonicMs,Number.MAX_SAFE_INTEGER)||
   (s.wallUnixMs!==null&&!Number.isSafeInteger(s.wallUnixMs)))throw Error('Invalid clock sample');
 return s;
}
export function clockSample({clockId,epochId,monotonicMs,wallUnixMs=null}){
 return validSample({schema:'cgx.time.sample/1',clockId,epochId,monotonicMs,wallUnixMs});
}
export function stopwatch(start,end){
 start=validSample(start);end=validSample(end);
 if(start.clockId!==end.clockId||start.epochId!==end.epochId||end.monotonicMs<start.monotonicMs)throw Error('Cannot compare independent or reversed readings');
 return {schema:'cgx.time.duration/1',clockId:start.clockId,epochId:start.epochId,elapsedMs:end.monotonicMs-start.monotonicMs};
}
export function taskDescriptor({taskId,identity,operator,inputSchema,inputHash}){
 if(![taskId,identity,operator].every(id)||typeof inputSchema!=='string'||!digest(inputHash))throw Error('Invalid task');
 return {schema:'cgx.task/1',taskId,identity,operator,inputSchema,inputHash,state:'described',authority:'none'};
}
const records=[
 ['file',[1],'facet','cgx.intake/1',1,[]],
 ['intake',[1,1],'converter','cgx.intake/1',1,['file']],
 ['reassemble',[1,2],'converter','cgx.intake/1',1,['intake']],
 ['time',[2],'facet','cgx.time.sample/1',2,[]],
 ['clock',[2,1],'function','cgx.time.sample/1',2,['time']],
 ['stopwatch',[2,2],'function','cgx.time.duration/1',2,['clock']],
 ['time-skill',[2,3],'skill','cgx.skill.descriptor/1',0,['clock','stopwatch']],
 ['time-plugin',[2,4],'plugin','cgx.plugin.descriptor/1',0,['clock','stopwatch']],
 ['identity',[3,1],'identity','cgx.identity.reference/1',0,[]],
 ['task',[3,2],'function','cgx.task/1',1,['identity']],
 ['intake-lesson',[4,1],'lesson','cgx.training/1',1,['intake','reassemble']],
 ['timing-lesson',[4,2],'lesson','cgx.training/1',1,['clock','stopwatch']]
];
export function makeAtlas(){
 const entries=records.map(([name,path,kind,contract,level,deps])=>({
  id:'cgx:toolkit:'+name,path,address:facetAddress(path),kind,contract,
  hydration:hydrationLabel(level),requires:deps.map(x=>'cgx:toolkit:'+x),
  status:['skill','plugin','identity','lesson','facet'].includes(kind)?'descriptor':'implemented'
 }));
 return {schema:ATLAS,sourceOfTruth:'cgx.toolkit.atlas/1',entries};
}
export function encodeAtlas(){return FiveTritObject.encode(makeAtlas());}
export function resolveFacet(body,key){
 const atlas=FiveTritObject.decode(body);
 if(FiveTritObject.encode(makeAtlas())!==body||atlas.schema!==ATLAS)throw Error('Unknown atlas revision');
 const hit=atlas.entries.find(e=>e.id===key||(Array.isArray(key)&&e.path.length===key.length&&e.path.every((x,i)=>x===key[i])));
 if(!hit)throw Error('Unknown facet');
 return hit;
}
export function trainingModules(){
 return {schema:'cgx.training/1',modules:[
  {lesson:'cgx:toolkit:intake-lesson',inputs:[0,255,10],expected:[0,255,10],goal:'Reassemble byte-exact data from its typed receipt.'},
  {lesson:'cgx:toolkit:timing-lesson',clockId:'cgx:clock:demo',epochId:'cgx:epoch:demo',startMs:200,endMs:350,expectedElapsedMs:150,goal:'Reuse one clock sample contract in a stopwatch.'}
 ]};
}
