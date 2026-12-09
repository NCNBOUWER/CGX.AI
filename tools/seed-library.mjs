import {readFileSync,writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {catalog} from '../src/external-library.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
import {makeIntakeSession} from '../src/intake-session-core.mjs';

const get=()=>F.decode(readFileSync(new URL('../external-libraries/seed-map.ft5',import.meta.url),'utf8'));
function index(map){
 if(map.schema!=='cgx.external.seed-map/1'||map.authority!=='none')throw Error('Invalid seed map');
 const groups=new Map(), seeds=new Map(), reviewed=new Map(catalog().libraries.map(x=>[x.sourceId,x]));
 for(const b of map.branches){
  if(groups.has(b.id))throw Error('Duplicate branch');groups.set(b.id,b);
  for(const s of b.candidates){
   if(seeds.has(s.id)||s.state!=='candidate-only'||!/^https:\/\//.test(s.source)||s.revision!==null||s.rights!=='not-reviewed')throw Error('Invalid seed');
   seeds.set(s.id,{...s,branch:b.id});
  }
 }
 function dependencies(id,seen){
  if(seen.has(id)||!groups.has(id))throw Error('Invalid branch dependency');
  for(const target of groups.get(id).requires)dependencies(target,new Set([...seen,id]));
 }
 for(const id of groups.keys())dependencies(id,new Set());
 if(map.reviewed.length!==reviewed.size||new Set(map.reviewed.map(r=>r.sourceId)).size!==reviewed.size)throw Error('Reviewed seeds and shelf differ');
 for(const r of map.reviewed){const s=reviewed.get(r.sourceId);if(!s||s.revision!==r.revision||s.id!==r.shelf)throw Error('Reviewed seed differs from shelf');}
 return seeds;
}
try{
 const map=get(), seeds=index(map),[op,...args]=process.argv.slice(2);
 let result;
 if(op==='list'&&!args.length)result=map;
 else if(op==='verify'&&!args.length)result={branches:map.branches.length,reviewed:map.reviewed.length,candidates:seeds.size,knownPublic:map.knownPublic.length,authority:'none'};
 else if(op==='open'&&args.length===1){result=seeds.get(args[0]);if(!result)throw Error('Unknown seed');}
 else if(op==='stage'&&args.length>=2&&args.length<=65){
  const [output,...ids]=args;
  const refs=ids.map(id=>{const s=seeds.get(id);if(!s)throw Error('Unknown candidate: '+id);return s.source});
  const intake=makeCapacityIntake(F), session=makeIntakeSession(F,intake), packet=session.make(intake.batch([]),refs);
  writeFileSync(output,packet,{flag:'wx'});
  result={references:session.open(packet).references.length,proposals:0,authority:'none',fetched:false};
 }else throw Error('Expected list | verify | open SEED | stage OUTPUT SEED [SEED ...]');
 console.log(JSON.stringify(result,null,2));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
