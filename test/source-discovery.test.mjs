import test from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F,sha256} from '../src/reference.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
import {assessSource,discoveryRegistry} from '../src/source-discovery.mjs';
import {addBatch,decideQueue,openQueue} from '../src/capacity-review.mjs';
const api=makeCapacityIntake(F);
const license=Buffer.from('synthetic test evidence, not a license grant');
const iface=Buffer.from(JSON.stringify({tests:[{schema:{type:'object'},description:'SOURCE_DESCRIPTION',tests:[{data:{private:'SOURCE_VALUE'},valid:true}]}]}));
const row={id:'test-shape',revision:'a'.repeat(40),licenseId:'MIT',licensePath:'LICENSE',licenseSHA256:sha256(license),interfacePath:'type.json',interfaceSHA256:sha256(iface),format:'schema-test-suite',scope:'interface-metadata-only'};
test('holds before reading interface when license digest does not match',()=>{
 const calls=[],out=assessSource(row,p=>{calls.push(p);return Buffer.from('mismatch');});
 assert.deepEqual(calls,['LICENSE']);assert.equal(out.batch,null);assert.equal(F.decode(out.receipt).decision,'held-license-mismatch');
 const held=assessSource(row,()=>{throw Error('Not present')});
 assert.equal(F.decode(held.receipt).decision,'held-license-unavailable');
});
test('checked bytes yield only a prior-review interface shape and digest evidence',()=>{
 const out=assessSource(row,p=>p==='LICENSE'?license:iface);
 const b=api.verifyBatch(out.batch),e=F.decode(out.receipt);
 assert.equal(b.proposals[0].profile,'documented-interface');
 assert.deepEqual(b.proposals[0].interface.functions,['validate-structure']);
 assert.equal(e.decision,'documented-interface-review-only');assert.equal(e.promoted,false);
 assert.ok(!/SOURCE_|type.json|license grant/.test(JSON.stringify(b)));
 const q=addBatch(out.batch);
 assert.throws(()=>decideQueue(q,openQueue(q).entries[0].id,{disposition:'ready-for-qualification',target:null,evidence:sha256(Buffer.from(out.receipt))}),/declared function/);
 const mismatch=assessSource(row,p=>p==='LICENSE'?license:Buffer.from('modified'));
 assert.equal(F.decode(mismatch.receipt).decision,'held-interface-mismatch');
 assert.equal(discoveryRegistry().sources[0].id,'json-schema-types');
});
