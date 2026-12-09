import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F} from '../src/reference.mjs';
import {mergeSources} from '../src/source-queue.mjs';
import {bindSourceEvidence} from '../src/source-evidence.mjs';
const source=(d,state)=>({id:d,url:'https://docs.google.com/document/d/'+d+'/edit',title:'Synthetic control',disposition:state});
const q=mergeSources([{type:'drive',raw:JSON.stringify({schema:'cgx.drive.private-inventory/1',entries:[
 source('test_doc_01','staged-reference-only'),source('test_doc_02','held-restricted-or-sensitive')
]})}],7);
const w={documentId:'test_doc_01',revisionId:'reported-revision',sourceTab:'t.0',paragraphs:[{start:1,end:23,text:'sample private witness'}],
 findings:[{facet:'source-provenance',summary:'A private source was observed.',starts:[1]}]};
test('selected Drive evidence hashes text, binds the private queue and has no authority',()=>{
 const a=bindSourceEvidence(q,[w]),d=F.decode(a);
 assert.equal(a,bindSourceEvidence(q,[w]));assert.equal(d.execution,false);assert.equal(d.authority,'none');
 assert.equal(d.records[0].contentCoverage,'selected-paragraphs');
 assert.doesNotMatch(JSON.stringify(d),/sample private witness/);
 assert.notEqual(bindSourceEvidence(q,[{...w,paragraphs:[{...w.paragraphs[0],text:'changed'}]}]),a);
 assert.throws(()=>bindSourceEvidence(q,[{...w,documentId:'test_doc_02'}]),/held/);
 assert.throws(()=>bindSourceEvidence(q,[{...w,findings:[{...w.findings[0],starts:[25]}]}]),/range/);
});
