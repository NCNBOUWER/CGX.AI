import assert from 'node:assert/strict';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
import {makeIntakeSession} from '../src/intake-session-core.mjs';
import {mergeSources,verifyQueue,nextReview} from '../src/source-queue.mjs';
const a=makeCapacityIntake(F),s=makeIntakeSession(F,a);
const url=id=>'https://docs.google.com/document/d/'+id+'/edit';
const drive={type:'drive',raw:JSON.stringify({schema:'cgx.drive.private-inventory/1',entries:[
 {id:'drive_001',url:url('drive_001'),title:'Shared name',disposition:'held-restricted-or-sensitive'},
 {id:'drive_002',url:url('drive_002'),title:'Shared name',disposition:'staged-reference-only'}
]})};
const session={type:'session',raw:s.make(a.batch([a.fromHint('fixture.cgx')]),[url('drive_001'),url('drive_002'),url('drive_001')])};
const localGit={type:'identities',raw:JSON.stringify({schema:'cgx.source.queue.identities/1',identities:[
 {kind:'local',host:'fixture',path:'/example/data',label:'Selected fixture'},
 {kind:'git',repo:'example/repo',revision:'a'.repeat(40),label:'Pinned fixture'}
]})};
test('one Five-Trit queue joins sources without double-counting or undoing holds',()=>{
 const q=mergeSources([drive,session,localGit],7);
 const v=verifyQueue(k=>q.files.get(k));
 assert.equal(v.manifest.records,5);assert.equal(v.manifest.backlog,7);assert.equal(v.manifest.execution,false);
 assert.equal(q.files.get('manifest.ft5'),mergeSources([session,localGit,drive],7).files.get('manifest.ft5'));
 const h=v.rows.find(x=>x.key==='drive_001');assert.equal(h.state,'held');assert.equal(h.locator,null);
 assert.equal(nextReview(v.rows,'drive').length,1);
 assert.equal(nextReview(v.rows,'proposal')[0].state,'review-proposal');
 assert.equal(nextReview(v.rows,'git')[0].next,'review-pinned-revision');
});
test('many sources shard deterministically, and a corrupted part fails readback',()=>{
 const rows=Array.from({length:210},(_,i)=>{
  const id='test_drive_'+i;return {id,url:url(id),title:'source '+i,disposition:'staged-reference-only'};
 });
 const q=mergeSources([{type:'drive',raw:JSON.stringify({schema:'cgx.drive.private-inventory/1',entries:rows})}],0);
 assert.equal(q.manifest.parts.length,3);
 assert.equal(verifyQueue(k=>q.files.get(k)).rows.length,210);
 const path=q.manifest.parts[1].path;
 q.files.set(path,q.files.get(path).replace(/^./,'2'));
 assert.throws(()=>verifyQueue(k=>q.files.get(k)));
 assert.throws(()=>nextReview(q.rows,null,65),/limit/);
});
