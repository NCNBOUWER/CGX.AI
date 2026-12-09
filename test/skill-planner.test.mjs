import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {planCapabilityPath,materializeCapabilityPath} from '../src/skill-planner.mjs';
import {runSkills} from '../src/run-skills.mjs';
const read=f=>readFileSync(new URL('../stages/S5/training/'+f,import.meta.url),'utf8');
const request=read('address-view.request.ft5'), input=read('address-view.input.ft5'), peer=read('peer-handoff.request.ft5');
test('discover and verify a reusable S3 to S11 typed skill chain',()=>{
 const p=planCapabilityPath(request),d=F.decode(p);
 assert.equal(planCapabilityPath(request),p);assert.equal(d.effectsExecuted,false);
 assert.deepEqual(d.steps.map(x=>x.stage),['S3','S11']);
 const r=F.decode(runSkills(materializeCapabilityPath(request,p,input)));
 assert.equal(r.result.label,'8 → 173');assert.equal(r.trace[0].outputSHA256,r.trace[1].inputSHA256);
 assert.throws(()=>materializeCapabilityPath(request,F.encode({...d,state:'pretend'}),input),/did not replay/);
});
test('report missing bindings, prohibit compilation, and respect a bounded incompatible query',()=>{
 const p=planCapabilityPath(peer),b=F.decode(p);
 assert.equal(b.state,'blocked-path');
 assert.deepEqual(b.blocked[0].requires,['approved peer','scoped transport','independent readback']);
 assert.throws(()=>materializeCapabilityPath(peer,p,input),/No nonempty local path/);
 const r=F.decode(request);
 assert.equal(F.decode(planCapabilityPath(F.encode({...r,maxSteps:1}))).state,'not-found-within-bound');
 assert.throws(()=>planCapabilityPath(F.encode({...r,endSkill:'verify-proposal'})),/Invalid path/);
});
