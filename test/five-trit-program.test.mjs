import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F} from '../src/reference.mjs';
import {runFiveTrit} from '../src/five-trit-program.mjs';
const r=p=>readFileSync(new URL('../stages/S15/'+p,import.meta.url),'utf8');
const program=r('source-review.program.ft5'), example=r('source-review.example.ft5');
const input=(g,h,i)=>F.encode({schema:'cgx.ft5.decision-input/1',values:{'source-identity':g,'rights-evidence':h,'interface-evidence':i}});
test('Five-Trit program distinguishes unresolved, present and absent in all 27 input combinations',()=>{
 const words=['00000','00001','00002'];
 for(const a of words)for(const b of words)for(const c of words){
  const receipt=F.decode(runFiveTrit(program,input(a,b,c)));
  const firstNonPresent=[a,b,c].find(x=>x!=='00001');
  assert.equal(receipt.outcome.word,firstNonPresent??'00001');
  assert.equal(receipt.externalEffects,false);
  assert.equal(receipt.authority,'none');
 }
 const reference=runFiveTrit(program,example);
 assert.equal(runFiveTrit(program,example),reference);
});
test('the program supplies its own rule table; malformed opcodes or backward jumps fail closed',()=>{
 const x=F.decode(program), baseline=F.decode(runFiveTrit(program,example));
 x.steps[1].targets[0]=5;
 const altered=F.decode(runFiveTrit(F.encode(x),example));
 assert.notEqual(altered.outcome.word,baseline.outcome.word);
 assert.notEqual(altered.programSHA256,baseline.programSHA256);
 x.steps[1].targets[0]=0;
 assert.throws(()=>runFiveTrit(F.encode(x),example),/forward target/);
 const y=F.decode(program);y.steps[1].op='22222';
 assert.throws(()=>runFiveTrit(F.encode(y),example),/Unknown opcode/);
 assert.throws(()=>runFiveTrit(program,input('00001','10000','00001')),/recognised/);
});
