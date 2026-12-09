import test from 'node:test';
import assert from 'node:assert/strict';
import { FiveTritObject,sha256 } from '../src/reference.mjs';
import { intake,reassemble,clockSample,stopwatch,taskDescriptor,facetAddress,hydrationLabel,encodeAtlas,resolveFacet,trainingModules } from '../src/toolkit.mjs';
test('Five-Trit lessons replay: intake preserves bytes and timing reuses clock',()=>{
 const m=FiveTritObject.decode(FiveTritObject.encode(trainingModules())).modules;
 const r=intake(Buffer.from(m[0].inputs));assert.deepEqual([...reassemble(r.door,r.body)],m[0].expected);
 const sample=(ms)=>clockSample({clockId:m[1].clockId,epochId:m[1].epochId,monotonicMs:ms});
 assert.equal(stopwatch(sample(m[1].startMs),sample(m[1].endMs)).elapsedMs,m[1].expectedElapsedMs);
 assert.throws(()=>stopwatch(sample(450),sample(210)),/reversed/);
 assert.throws(()=>stopwatch(sample(150),{...sample(210),epochId:'cgx:epoch:other'}),/independent/);
});
test('source and envelope mismatch cannot reassemble; descriptors cannot grant authority',()=>{
 const first=intake(Buffer.from('source')),second=intake(Buffer.from('another'));
 assert.throws(()=>reassemble(first.door,second.body),/mismatch/);
 const inputHash=sha256(first.door);
 const t=taskDescriptor({taskId:'cgx:task:test',identity:'cgx:identity:demo',operator:'cgx:toolkit:clock',inputSchema:'cgx.time.sample/1',inputHash});
 assert.equal(t.authority,'none');
 assert.equal(t.inputHash,inputHash);
});
test('resolve atlas by ID or path; namespace and hydration stay separate',()=>{
 const a=encodeAtlas(),atlas=FiveTritObject.decode(a);
 assert.deepEqual(resolveFacet(a,[2,2]),resolveFacet(a,'cgx:toolkit:stopwatch'));
 assert.throws(()=>facetAddress([174]));
 assert.throws(()=>hydrationLabel(4));
 const ids=new Set(atlas.entries.map(x=>x.id));assert.equal(ids.size,atlas.entries.length);
 for(const f of atlas.entries){assert.deepEqual(f.address,facetAddress(f.path));assert.ok(f.requires.every(x=>ids.has(x)));}
 assert.throws(()=>resolveFacet(FiveTritObject.encode({...atlas,entries:[]}),[2,2]));
});
