import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
import {makeIntakeSession} from '../src/intake-session-core.mjs';
import {decideQueue,openQueue} from '../src/capacity-review.mjs';
import {prepareProposalPatch} from '../src/capacity-inbox.mjs';

const api=makeCapacityIntake(F),sessions=makeIntakeSession(F,api);
test('reference-only intake deduplicates without making a knowledge claim',()=>{
 const raw=sessions.make(api.batch([]),['https://EXAMPLE.com/doc','https://example.com/doc','registry:json-schema-types']);
 const s=sessions.open(raw);
 assert.equal(s.references.length,2);assert.deepEqual(s.batch.proposals,[]);assert.equal(s.fetched,false);
 assert.ok(s.references.every(r=>r.state==='unresolved'));
 for(const ref of ['https://user:secret@example.com','https://example.com/?token=secret','file:///private','http://example.com','https://example.com/#temp'])
  assert.throws(()=>sessions.make(api.batch([]),[ref]));
 assert.throws(()=>sessions.open(F.encode({...s,fetched:true})),/noncanonical/);
});
test('browser drop plus source list ingests offline and prepares a source-free Git patch',async()=>{
 const box=mkdtempSync(join(tmpdir(),'cgx-intake-session-'));
 try{
  const elements=new Map(),make=()=>({value:'',handlers:{},addEventListener(k,f){this.handlers[k]=f}});
  const get=id=>{if(!elements.has(id))elements.set(id,make());return elements.get(id);};
  let download;
  class BrowserURL extends URL { static createObjectURL(blob){download=blob;return 'blob:test';} static revokeObjectURL(){} }
  const html=readFileSync(new URL('../browser/maintainer-intake.html',import.meta.url),'utf8');
  vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document:{getElementById:get,createElement:()=>({click(){}})},TextEncoder,TextDecoder,URL:BrowserURL,Blob,setTimeout:fn=>fn()});
  const declaration=JSON.stringify({schema:'cgx.capacity-declaration/1',kind:'skill',inputs:['text'],outputs:['typed-result'],functions:['validate-structure'],privatePath:'not-for-repo'});
  await get('drop').handlers.drop({preventDefault(){},dataTransfer:{files:[{name:'private.capability.json',size:declaration.length,text:async()=>declaration}]}});
  get('references').value='https://example.com/private-reference\nregistry:json-schema-types';
  get('session-export').handlers.click();
  const raw=await download.text(),s=sessions.open(raw);assert.equal(s.references.length,2);
  assert.doesNotMatch(JSON.stringify(s.batch),/not-for-repo|private/);
  const emit=await import('node:fs/promises');const fixture=join(box,'session.ft5'),q=join(box,'queue.ft5');
  await emit.writeFile(fixture,raw);
  const r=spawnSync(process.execPath,['tools/intake-session.mjs','ingest','-',fixture,q],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).unresolvedReferences,2);
  const queued=readFileSync(q,'utf8'),id=openQueue(queued).entries[0].id;
  assert.throws(()=>prepareProposalPatch(box,queued,id),/reviewed/);
  const reviewed=decideQueue(queued,id,{disposition:'ready-for-qualification',target:null,evidence:'a'.repeat(64)});
  const p=prepareProposalPatch(box,reviewed,id);
  const patch=join(box,'capacities',p.filename);
  const applied=spawnSync('git',['-C',box,'apply',patch],{encoding:'utf8'});assert.equal(applied.status,0,applied.stderr);
  const outcome=F.decode(readFileSync(join(box,p.path),'utf8'));
  assert.equal(outcome.proposalId,id);assert.equal(outcome.authority,'none');assert.equal(outcome.sourceAttached,false);
  assert.doesNotMatch(JSON.stringify(outcome),/private|registry:|https:|aaaaaaa/);
 }finally{rmSync(box,{recursive:true,force:true});}
});
