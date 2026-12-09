import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
const py=process.env.CGX_PYTHON||'python3';
const run=(mode,path)=>spawnSync(py,['-I','-S','tools/python-inventory.py',mode,path],{cwd:new URL('../',import.meta.url),encoding:'utf8'});
test('Python inventory maps bounded reuse without importing or running source',t=>{
 if(spawnSync(py,['--version']).error?.code==='ENOENT') return t.skip('Python is required for this optional tool');
 const d=mkdtempSync(join(tmpdir(),'cgx-python-'));
 try{
  const p=join(d,'private.py'),marker=join(d,'must-not-exist');
  writeFileSync(p,'import sqlite3, math\nimport example_unbound\nfrom .path import sample\n__import__("not-resolved")\nopen('+JSON.stringify(marker)+',"w")\n');
  const r=run('py',p);assert.equal(r.status,0,r.stderr);
  const out=JSON.parse(r.stdout);
  assert.equal(out.sourceExecuted,false);assert.equal(out.held,1);
  assert.equal(out.dependencies.find(x=>x.name==='sqlite3').capability,'sqlite-receipts');
  assert.equal(out.dependencies.find(x=>x.name==='example_unbound').state,'dependency-unresolved');
  assert.ok(out.dependencies.some(x=>x.relative&&x.state==='local-reference-unresolved'));
  assert.equal(existsSync(marker),false);
  assert.doesNotMatch(r.stdout,/must-not-exist|not-resolved|private.py/);
  assert.equal(F.encode(F.decode(F.encode(out))),F.encode(out));
 }finally{rmSync(d,{recursive:true,force:true});}
});
test('freeze inventory holds links, includes and inferred installations',t=>{
 if(spawnSync(py,['--version']).error?.code==='ENOENT') return t.skip('Python is required for this optional tool');
 const d=mkdtempSync(join(tmpdir(),'cgx-freeze-'));
 try{
  const p=join(d,'requirements.txt');
  writeFileSync(p,'Some_Package==1.0\nunsafe @ https://example.com/private-wheel\n-r other.txt\nSome_Package==1.0\n');
  const r=run('freeze',p);assert.equal(r.status,0,r.stderr);
  const out=JSON.parse(r.stdout);assert.equal(out.held,2);assert.equal(out.installed,false);
  assert.deepEqual(out.dependencies.map(x=>[x.name,x.version]),[['some-package','1.0']]);
  assert.doesNotMatch(r.stdout,/private-wheel|other.txt/);
 }finally{rmSync(d,{recursive:true,force:true});}
});
