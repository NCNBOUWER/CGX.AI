import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
const run=(...args)=>spawnSync(process.execPath,['tools/seed-library.mjs',...args],{cwd:new URL('../',import.meta.url),encoding:'utf8'});
test('seed graph separates reviewed evidence, public inventory and candidate state',()=>{
 const v=run('verify');assert.equal(v.status,0,v.stderr);
 assert.deepEqual(JSON.parse(v.stdout),{branches:11,reviewed:2,candidates:20,knownPublic:9,authority:'none'});
 const m=JSON.parse(run('list').stdout);
 assert.ok(m.branches.flatMap(b=>b.candidates).every(x=>x.revision===null&&x.rights==='not-reviewed'&&x.execution===false));
 assert.ok(!JSON.stringify(m).includes('Achilles.Local'));
});
test('stages exact requested candidates as unresolved, and no capabilities',()=>{
 const d=mkdtempSync(join(tmpdir(),'cgx-seed-map-'));
 try{
  const p=join(d,'session.ft5'),r=run('stage',p,'prov-o','langgraph','onnx','gltf','gltf');
  assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).references,4);
  const s=F.decode(readFileSync(p,'utf8'));assert.equal(s.fetched,false);assert.equal(s.autoApply,false);
  assert.ok(s.references.every(x=>x.state==='unresolved'));
  assert.deepEqual(s.batch.proposals,[]);
  assert.notEqual(run('stage',p,'prov-o').status,0);
  assert.notEqual(run('stage',join(d,'other.ft5'),'not-listed').status,0);
 }finally{rmSync(d,{recursive:true,force:true});}
});
