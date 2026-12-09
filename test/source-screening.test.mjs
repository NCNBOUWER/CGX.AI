import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {mergeSources} from '../src/source-queue.mjs';
import {bindSourceEvidence} from '../src/source-evidence.mjs';
import {screenSourceQueue} from '../src/source-screening.mjs';
const program=readFileSync(new URL('../stages/S15/source-review.program.ft5',import.meta.url),'utf8');
const make=(id,disposition)=>({id,url:'https://docs.google.com/document/d/'+id+'/edit',title:'safe fixture',disposition});
const q=mergeSources([{type:'drive',raw:JSON.stringify({schema:'cgx.drive.private-inventory/1',entries:[
 make('demo_act_1','staged-reference-only'),make('demo_act_2','staged-reference-only'),
 make('demo_hold_1','held-restricted-or-sensitive')
]})}],3);
const witnesses=[{documentId:'demo_act_2',revisionId:'reported-demo',sourceTab:'t.0',paragraphs:[{start:1,end:6,text:'demo'}],
 findings:[{facet:'source-provenance',summary:'Selected observation.',starts:[1]}]}];
test('screen replays observed data first, preserves unknown rights and skips held items',()=>{
 const overlay=bindSourceEvidence(q,witnesses),input={kind:'drive',limit:2,overlay,witnesses};
 const raw=screenSourceQueue(q,program,input),b=F.decode(raw);
 assert.equal(raw,screenSourceQueue(q,program,input));
 assert.equal(b.results.length,2);
 assert.equal(b.results[0].identityBasis,'replayed-selected-observation');
 assert.equal(b.results[0].receipt.trace[1].input,'rights-evidence');
 assert.equal(b.results[1].receipt.trace[0].state,'00000');
 assert.equal(b.counts['hold-unresolved'],2);
 assert.equal(b.queueStateChanged,false);assert.equal(b.executionAuthorized,false);
 assert.throws(()=>screenSourceQueue(q,program,{...input,overlay:overlay+'00000'}),/overlay failed replay/);
});
test('without a matching evidence overlay, every source remains a locator and cannot gain authority',()=>{
 const b=F.decode(screenSourceQueue(q,program,{kind:'drive',limit:1}));
 assert.equal(b.results.length,1);
 assert.equal(b.results[0].identityBasis,'locator-only');assert.equal(b.results[0].receipt.authority,'none');
 assert.throws(()=>screenSourceQueue(q,program,{kind:'drive',limit:100}),/options/);
});
