import test from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F} from '../src/reference.mjs';
import {readSkills} from '../src/skill-contracts.mjs';
import {planSkills,runSkills,sampleSkills} from '../src/run-skills.mjs';
import {catalog,compose,sampleComposition} from '../src/templates/catalog.mjs';
import {demoIdentity} from '../src/hydration-s0.mjs';
import {exampleFields} from '../src/full-series.mjs';
import {inspectSurface} from '../src/surfaces.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
const declared=JSON.stringify({schema:'cgx.capacity-declaration/1',kind:'skill',functions:['validate-structure']});
const w=(input,steps)=>F.encode({schema:'cgx.skill.workflow/1',input,steps});
const inputs={
 'continuity-review':{body:demoIdentity(),hydration:4},
 'source-shape':{component:'S016',value:exampleFields('S016')},
 'numeric-translation':{from:'binary',to:'five-trit',digits:'10001'},
 'facet-address':{path:[8,173]},
 'semantic-shape':{component:'S071',value:exampleFields('S071')},
 'declare-capability':{declaration:declared},
 'describe-surface':{id:'dataspace',mode:'local'},
 'replay-surface-receipt':F.decode(inspectSurface('dataspace','local')),
 'convert-measure':{value:0,from:'Cel',to:'K'},
 'view-address':{path:[8,173],words:['00022','20102']},
 'compose-blank':{components:sampleComposition()},
 'readback-composite':compose(sampleComposition()),
 'verify-proposal':F.decode(makeCapacityIntake(F).fromDeclaration(declared))
};
test('all 16 stages and 26 structural templates are mapped, and every local binding runs',()=>{
 const active=readSkills().skills,local=active.filter(r=>r.status==='local-reference');
 assert.equal(active.length,16);assert.equal(local.length,13);
 assert.deepEqual([...new Set(active.flatMap(x=>x.templates))].sort(),catalog().templates.map(t=>t.kind).sort());
 for(const r of local){
  const input={schema:r.input,...inputs[r.id]};
  const result=F.decode(runSkills(w(input,[{name:'local',skill:r.id,from:'$input'}])));
  assert.equal(result.result.schema,r.output,r.id);assert.equal(result.authority,'none');
 }
});
test('cross-facet plans verify compatible schemas, retain trace, and replay identically',()=>{
 const chain=sampleSkills(),out=F.decode(runSkills(chain));
 assert.equal(out.result.label,'8 → 173');assert.deepEqual(out.trace.map(x=>x.stage),['S3','S11']);
 assert.equal(out.trace[0].outputSHA256,out.trace[1].inputSHA256);
 assert.equal(runSkills(chain),runSkills(chain));
 const c=w({schema:'cgx.skill.declaration-input/1',declaration:declared},
  [{name:'propose',skill:'declare-capability',from:'$input'},{name:'review',skill:'verify-proposal',from:'propose'}]);
 assert.equal(F.decode(runSkills(c)).result.kind,'proposal');
});
test('unbound, incompatible and forward-referenced skills cannot run',()=>{
 const r=w({schema:'cgx.skill.peer-scope/1'},[{name:'peer',skill:'peer-handoff',from:'$input'}]);
 assert.equal(planSkills(r).ready,false);assert.throws(()=>runSkills(r),/without a local binding/);
 assert.throws(()=>planSkills(w({schema:'cgx.skill.path-query/1',path:[8]},[{name:'r',skill:'view-address',from:'$input'}])),/Incompatible/);
 assert.throws(()=>planSkills(w({schema:'cgx.skill.path-query/1',path:[8]},[{name:'r',skill:'facet-address',from:'r'}])),/unresolved/);
});
