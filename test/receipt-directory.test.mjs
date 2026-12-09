import assert from 'node:assert/strict';
import {mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import {openReceiptDirectory} from '../src/receipt-directory.mjs';
import {exampleSlice,resolveSlice} from '../src/capacity-slice.mjs';
import {exampleQuery,runRaphael} from '../src/raphael-adapter.mjs';

test('S7 directory stores both verified receipt profiles and detects corruption',async()=>{
 const root=mkdtempSync(join(tmpdir(),'cgx-s7-test-'));
 try{
  const dir=join(root,'store'),a=openReceiptDirectory(dir,'stage-slice'),b=openReceiptDirectory(dir,'stage-slice');
  const body=resolveSlice(exampleSlice()),optics=await runRaphael(exampleQuery());
  const [id,same]=await Promise.all([a.add(body),b.add(body)]);
  assert.equal(id,same);assert.deepEqual(readdirSync(dir),[id+'.ft5']);
  await assert.rejects(b.add(optics),/Fixture replay failed/);
  a.close();b.close();
  const c=openReceiptDirectory(dir,'stage-slice'),d=openReceiptDirectory(dir,'raphael');
  assert.equal(await c.read(id),body);
  assert.equal(await c.read('0'.repeat(64)),null);
  await assert.rejects(c.read('../other'),/Invalid receipt digest/);
  const rip=await d.add(optics);assert.equal(await d.read(rip),optics);
  await assert.rejects(d.read(id),/Stored replay failed/);
  writeFileSync(join(dir,id+'.ft5'),'01010');
  await assert.rejects(c.read(id),/Stored replay failed/);
  await assert.rejects(c.add(body),/Stored receipt conflict/);
  assert.equal(readFileSync(join(dir,id+'.ft5'),'utf8'),'01010');
  c.close();d.close();
 }finally{rmSync(root,{recursive:true,force:true});}
});
test('S7 CLI can add and reopen a receipt with the Node SQLite module disabled',()=>{
 const root=mkdtempSync(join(tmpdir(),'cgx-s7-cli-'));
 try{
  const dir=join(root,'store'),body=resolveSlice(exampleSlice()),input=join(root,'in.ft5'),output=join(root,'out.ft5');
  writeFileSync(input,body);
  const run=(...args)=>spawnSync(process.execPath,['--no-experimental-sqlite','tools/receipt-directory.mjs',...args],{cwd:new URL('../',import.meta.url),encoding:'utf8'});
  const add=run('add','stage-slice',dir,input);assert.equal(add.status,0,add.stderr);
  const read=run('read','stage-slice',dir,add.stdout.trim(),output);assert.equal(read.status,0,read.stderr);
  assert.equal(readFileSync(output,'utf8'),body);
 }finally{rmSync(root,{recursive:true,force:true});}
});
