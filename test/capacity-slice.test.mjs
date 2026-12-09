import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {FiveTritObject as F} from '../src/reference.mjs';
import {exampleSlice,resolveSlice,verifySlice} from '../src/capacity-slice.mjs';
import {openFixtureStore} from '../src/fixture-store.mjs';
import {runRaphael,exampleQuery} from '../src/raphael-adapter.mjs';
test('S4 selects and deduplicates exact keys that S5 rereads without execution',()=>{
 const q=exampleSlice(),receipt=resolveSlice(q),r=F.decode(receipt);
 assert.equal(r.timeline[0].outputSHA256,r.timeline[1].inputSHA256);
 assert.deepEqual(r.nodes.find(x=>x.key==='tool:facet-resolver').requiredBy,['S3','S4']);
 assert.ok(r.nodes.some(x=>x.availability==='definition-or-held'));
 assert.equal(new Set(r.nodes.map(x=>x.key)).size,r.nodes.length);
 assert.ok(r.nodes.every(x=>x.projection.executed===false&&x.projection.authority==='none'));
 const reordered=F.decode(q);reordered.stages.reverse();
 assert.equal(resolveSlice(F.encode(reordered)),receipt);
 assert.ok(verifySlice(receipt));r.pending=[];assert.equal(verifySlice(F.encode(r)),false);
});
test('S4 reports omitted references and refuses an inadequate prerequisite budget',()=>{
 const q=F.decode(exampleSlice());q.referenceHops=0;
 const r=F.decode(resolveSlice(F.encode(q)));assert.ok(r.omittedReferences.includes('structure:S064'));
 q.maxNodes=1;assert.throws(()=>resolveSlice(F.encode(q)),/budget/);
 q.stages=['S999'];assert.throws(()=>resolveSlice(F.encode(q)),/bounds or stages/);
});
test('S7 fixture store reopens the exact slice and keeps proof profiles distinct',async()=>{
 const path=join(mkdtempSync(join(tmpdir(),'cgx-slice-db-')),'review.db');
 const slice=resolveSlice(exampleSlice()),optics=await runRaphael(exampleQuery());
 let s=openFixtureStore(path,'stage-slice');const id=await s.add(slice);
 assert.equal(await s.add(slice),id);
 await assert.rejects(s.add(optics),/replay failed/);s.close();
 let r=openFixtureStore(path);const other=await r.add(optics);
 await assert.rejects(r.read(id),/Stored replay failed/);r.close();
 s=openFixtureStore(path,'stage-slice');
 assert.equal(await s.read(id),slice);await assert.rejects(s.read(other),/Stored replay failed/);s.close();
});
