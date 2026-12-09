import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {readSkills} from '../src/skill-contracts.mjs';
import {planSkills,runSkills,sampleSkills} from '../src/run-skills.mjs';
const get=p=>read(p,2621440).toString('latin1'),put=(p,b)=>writeFileSync(p,b,{flag:'wx'});
try{
 const [op,a,b,...extra]=process.argv.slice(2);
 if(extra.length)throw Error('Unexpected arguments');
 if(op==='list'&&!a)console.log(JSON.stringify(readSkills().skills,null,2));
 else if(op==='demo'&&a&&!b)put(a,sampleSkills());
 else if(op==='plan'&&a&&!b){const {steps,ready}=planSkills(get(a));console.log(JSON.stringify({steps,ready,executed:false},null,2));}
 else if(op==='run'&&a&&b)put(b,runSkills(get(a)));
 else if(op==='inspect'&&a&&!b)console.log(JSON.stringify(F.decode(get(a)),null,2));
 else throw Error('Expected list | demo NEW_FT5 | plan WORKFLOW | run WORKFLOW NEW_RESULT | inspect FT5');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
