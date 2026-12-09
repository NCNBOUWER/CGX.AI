import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FiveTritObject } from '../src/reference.mjs';
import { runRaphael,exampleQuery,replayRaphael } from '../src/raphael-adapter.mjs';
import { crosswalkFT5 } from '../src/crosswalk.mjs';
import { openFixtureStore } from '../src/fixture-store.mjs';
test('crosswalk preserves C0-C11, S0-S15 and B0-B15 and does not imply execution',()=>{
 const c=FiveTritObject.decode(crosswalkFT5());
 for(const [prefix,n] of [['S',16],['C',12],['B',16]])assert.deepEqual(c.families.find(x=>x.name===prefix).entries.map(e=>e.id),Array.from({length:n},(_,i)=>prefix+i));
 assert.equal(c.families[0].entries[12].label,'PrintSpace and physical realization');
 assert.equal(c.families[0].entries[12].bindings.length,0);
});
test('two nested geometry depths, real reference formula, altered replay rejected',async()=>{
 const q=FiveTritObject.decode(exampleQuery());
 const shallow=FiveTritObject.decode(await runRaphael(FiveTritObject.encode({...q,requestedDepth:1})));
 const body=await runRaphael(exampleQuery()),deep=FiveTritObject.decode(body);
 assert.equal(shallow.result.state,'EVALUATED');assert.ok(Math.abs(shallow.result.reflectance-0.04)<1e-10);
 assert.ok(Math.abs(deep.result.reflectance-(.33/2.33)**2)<1e-10);
 assert.equal(deep.result.path.split('/').length,2);
 assert.equal(await replayRaphael(body),true);
 deep.result.reflectance=.9;
 assert.equal(await replayRaphael(FiveTritObject.encode(deep)),false);
});
test('database closes and reopens an exact typed receipt',async()=>{
 const path=join(mkdtempSync(join(tmpdir(),'cgx-replay-')),'review.db');const body=await runRaphael(exampleQuery());
 const a=openFixtureStore(path);const digest=await a.add(body);assert.equal(await a.add(body),digest);a.close();
 const b=openFixtureStore(path);try{assert.equal(await b.read(digest),body);assert.equal(await b.read('0'.repeat(64)),null);}finally{b.close();}
});
