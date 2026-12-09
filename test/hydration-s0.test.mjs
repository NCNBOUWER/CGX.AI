import test from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F} from '../src/reference.mjs';
import {encodeObject} from '../src/t173.mjs';
import {evaluateIdentity,demoIdentity,verifyIdentity} from '../src/hydration-s0.mjs';
test('individual S0 stages have distinct projections and exact replay',()=>{
 const q=demoIdentity(), levels=Array.from({length:5},(_,i)=>F.decode(evaluateIdentity(q,i)));
 assert.deepEqual(levels.map(x=>x.hydration.level),[0,1,2,3,4]);
 assert.ok(!('revisions' in levels[0])&& !('comparison' in levels[1])&&!('receipt' in levels[2])&&!('qualification' in levels[3]));
 assert.equal(levels[4].qualification.state,'local-reference-qualified');
 assert.equal(levels[4].comparison.changes[0].change,'added');
 assert.equal(levels[4].comparison.changes[0].slot,5);
 assert.equal(levels[4].qualification.otherComponentsHydrated,false);
 assert.equal(verifyIdentity(q,evaluateIdentity(q,4)),true);
});
test('respects a lower ceiling, rejects forged reports and refuses H5',()=>{
 const q=demoIdentity(), lower=evaluateIdentity(q,4,2);
 assert.equal(F.decode(lower).hydration.level,2);
 assert.ok(verifyIdentity(q,lower,2));
 assert.equal(verifyIdentity(q,lower,4),false);
 assert.equal(verifyIdentity(q,evaluateIdentity(q,4),3),false);
 assert.throws(()=>evaluateIdentity(q,5),/only/);
 const report=F.decode(evaluateIdentity(q,4));report.qualification.canonicalPromotion=true;
 assert.equal(verifyIdentity(q,F.encode(report)),false);
});
test('renaming stable identity holds qualification without fetching siblings',()=>{
 const q=F.decode(demoIdentity());
 q.after=encodeObject({id:'cgx:example:renamed',type:1,children:[],links:[]});
 const r=F.decode(evaluateIdentity(F.encode(q),4));
 assert.equal(r.qualification.state,'held');
 assert.equal(r.qualification.checks.identityContinuous,false);
 assert.equal(r.authority,'none');
});
