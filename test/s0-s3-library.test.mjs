import test from 'node:test';
import assert from 'node:assert/strict';
import { FiveTritObject as F, convert, sha256 } from '../src/reference.mjs';
import { intake,reassemble } from '../src/toolkit.mjs';
import { demoIdentity,evaluateIdentity } from '../src/hydration-s0.mjs';
import { nestedExample,resolveNested } from '../src/t173.mjs';
import { structureIndex,hydrateStructure,validateFields,exemplar } from '../src/s0-s3-library.mjs';
test('all 70 recovered structural entries open through H4 and have validating atomic checks',()=>{
 const I=F.decode(structureIndex());
 assert.deepEqual(I.stages,['S0','S1','S2','S3']);assert.equal(I.entries.length,70);
 assert.equal(new Set(I.entries.map(x=>x.id)).size,70);
 for(const e of I.entries){
  const views=Array.from({length:4},(_,i)=>F.decode(hydrateStructure(e.id,i+1)));
  assert.ok(!('fields' in views[0])&&!('contract' in views[1])&&!('atoms' in views[2]));
  assert.equal(views[3].atoms.length,3);
  assert.ok(views[3].atoms.every(a=>a.checks.every(c=>c.address.length===4)));
  const example=exemplar(e.id);assert.ok(validateFields(e.id,example).valid);
  delete example[Object.keys(example)[0]]; assert.equal(validateFields(e.id,example).valid,false);
 }
 assert.throws(()=>hydrateStructure('S001',5));
 assert.equal(validateFields('S001',{...exemplar('S001'),payload:'unwanted'}).valid,false);
});
test('adjudicates restoration, temporal ordering, and hydration constraints',()=>{
 assert.equal(validateFields('S033',{originalHash:'0'.repeat(64),restoredHash:'1'.repeat(64),exact:true}).valid,false);
 assert.equal(validateFields('S065',{...exemplar('S065'),start:2,end:1}).valid,false);
 assert.equal(validateFields('S068',{requested:4,ceiling:2,resolved:4}).valid,false);
});
test('one runnable reference per S0–S3 binds the existing runtime behavior',async()=>{
 const id=F.decode(evaluateIdentity(demoIdentity(),4));assert.equal(id.qualification.state,'local-reference-qualified');
 const bytes=Buffer.of(0,255,17);const x=intake(bytes),restored=reassemble(x.door,x.body);
 assert.ok(validateFields('S033',{originalHash:sha256(bytes),restoredHash:sha256(restored),exact:true}).valid);
 assert.equal(convert('binary','five-trit','10001'),'00122');
 const fixture=nestedExample(),objs=new Map(fixture.objects.map(x=>[x.digest,x.body]));
 assert.ok(validateFields('S064',{objectId:'cgx:demo:collective',frameId:'cgx:demo:frame',path:fixture.path}).valid);
 assert.equal((await resolveNested(fixture.root,fixture.path,3,3,d=>objs.get(d))).id,'cgx:demo:skill');
});
