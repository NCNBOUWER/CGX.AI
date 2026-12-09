import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {runRea,readReaCoverage} from '../external-libraries/rea/review-projection.mjs';
const example='external-libraries/rea/example-request.ft5';
const request=readFileSync(new URL('../'+example,import.meta.url),'utf8');
const run=(...args)=>spawnSync(process.execPath,['tools/external-library.mjs',...args],{cwd:new URL('../',import.meta.url),encoding:'utf8'});

test('selects source-checked findings with evidence and explicit limits',()=>{
 const coverage=readReaCoverage();assert.equal(coverage.parity,false);
 const report=F.decode(runRea(request));assert.deepEqual(report.findings.map(x=>x.id),['provenance','proposal','availability']);
 assert.ok(report.findings.every(x=>x.evidence.length&&x.limits.length));
 assert.equal(report.sourceExecuted,false);assert.equal(report.authority,'none');
 assert.equal(report.parity,false);
 const q=F.decode(request);
 const selective=F.decode(runRea(F.encode({...q,sections:['proposal']})));
 assert.deepEqual(selective.findings.map(x=>x.id),['proposal']);
 assert.throws(()=>runRea(F.encode({...q,path:'/tmp/unrelated'})),/pinned REA study/);
 assert.throws(()=>runRea(F.encode({...q,sections:['unknown']})),/pinned REA study/);
});
test('the public CLI replays exactly and rejects altered reports and overwrites',()=>{
 const d=mkdtempSync(join(tmpdir(),'cgx-rea-projection-'));
 try {
  const out=join(d,'out.ft5');
  const result=run('run','rea',example,out);assert.equal(result.status,0,result.stderr);
  assert.equal(readFileSync(out,'utf8'),runRea(request));
  assert.notEqual(run('run','rea',example,out).status,0);
  assert.equal(JSON.parse(run('replay','rea',example,out).stdout).replay,'exact');
  writeFileSync(out,F.encode({...F.decode(readFileSync(out,'utf8')),parity:true}));
  assert.match(run('replay','rea',example,out).stderr,/does not replay/);
 }finally{rmSync(d,{recursive:true,force:true});}
});
