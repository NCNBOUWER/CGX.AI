import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {buildLibrary} from '../src/baseline-library.mjs';
const at=p=>new URL('../external-libraries/'+p,import.meta.url);
const read=p=>readFileSync(at(p),'utf8');
const run=(...args)=>{
 const r=spawnSync(process.execPath,['tools/external-library.mjs',...args],{cwd:new URL('../',import.meta.url),encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);
};
test('external links, source pins and receipts resolve without installing or promoting capacities',()=>{
 const summary=run('verify');assert.equal(summary.libraries,2);assert.equal(summary.receiptsVerified,2);assert.equal(summary.integrated,0);
 const txt=read('catalog.ft5'), c=F.decode(txt);assert.equal(F.encode(c),txt);
 assert.equal(c.ccc.package,null);
 const active=new Set(buildLibrary().index.entries.map(x=>x.key));
 for(const l of c.libraries){
  assert.match(read('index.html'),new RegExp(l.id+'/index.html'));
  assert.ok(existsSync(at(l.id+'/index.html')));
  assert.equal(l.package,null);
  for(const k of l.keys)assert.ok(!active.has(k.id));
 }
 assert.equal(run('find','evidence')[0].state,'retained-not-integrated');
});
