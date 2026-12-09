import {FiveTritObject as F,sha256} from './reference.mjs';

const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const matchName=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(x);
const word=x=>typeof x==='string'&&/^[012]{5}$/.test(x);
const values=Object.freeze(['00000','00001','00002']); // unresolved, present, absent
const hash=x=>sha256(Buffer.from(x,'ascii'));
function open(raw,schema){
 if(typeof raw!=='string'||raw.length>65536)throw Error('Five-Trit program packet limit');
 const x=F.decode(raw);
 if(x?.schema!==schema||F.encode(x)!==raw)throw Error('Noncanonical program packet');
 return x;
}
export function runFiveTrit(program,input){
 const p=open(program,'cgx.ft5.decision-program/1');
 if(!exact(p,['schema','inputs','outcomes','steps'])||!Array.isArray(p.inputs)||
   p.inputs.length<1||p.inputs.length>16||!p.inputs.every(matchName)||new Set(p.inputs).size!==p.inputs.length||
   !Array.isArray(p.outcomes)||!p.outcomes.length||p.outcomes.length>16||!p.outcomes.every(x=>exact(x,['word','name'])&&word(x.word)&&matchName(x.name))||
   new Set(p.outcomes.map(r=>r.word)).size!==p.outcomes.length||
   !Array.isArray(p.steps)||!p.steps.length||p.steps.length>64)throw Error('Invalid Five-Trit program contract');
 const outcomes=new Map(p.outcomes.map(x=>[x.word,x.name]));
 for(let i=0;i<p.steps.length;i++){
  const n=p.steps[i];
  if(n?.op==='00001'&&exact(n,['op','input','targets'])&&p.inputs.includes(n.input)&&
      Array.isArray(n.targets)&&n.targets.length===3&&n.targets.every(t=>Number.isInteger(t)&&i<t&&t<p.steps.length))continue;
  if(n?.op==='00002'&&exact(n,['op','word'])&&outcomes.has(n.word))continue;
  throw Error('Unknown opcode or invalid forward target');
 }
 const q=open(input,'cgx.ft5.decision-input/1');
 if(!exact(q,['schema','values'])||!exact(q.values,p.inputs)||!p.inputs.every(k=>values.includes(q.values[k])))
    throw Error('Input must bind every declared fact to a recognised Five-Trit state');
 const trace=[];
 let pc=0;
 while(true){
  const n=p.steps[pc];
  if(n.op==='00002'){
    trace.push({pc,op:n.op,word:n.word});
    return F.encode({schema:'cgx.ft5.decision-receipt/1',programSHA256:hash(program),inputSHA256:hash(input),
      outcome:{word:n.word,name:outcomes.get(n.word)},trace,nativeHardware:false,externalEffects:false,authority:'none'});
  }
  const state=q.values[n.input],target=n.targets[values.indexOf(state)];
  trace.push({pc,op:n.op,input:n.input,state,target});
  pc=target;
 }
}
