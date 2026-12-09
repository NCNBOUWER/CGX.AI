import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {stageAtlasFiles} from '../src/stage-atlas-index.mjs';
import {buildLibrary} from '../src/baseline-library.mjs';

const at=p=>new URL('../'+p,import.meta.url);
const get=p=>readFileSync(at(p),'utf8');
test('all S stage files and baseline entries have owners, and all CLI tools are linked',()=>{
 const files=stageAtlasFiles(), atlas=F.decode(files.get('stages/atlas.ft5')), all=new Set(), entrypoints=[];
 assert.deepEqual(atlas.stages.map(x=>x.stage),Array.from({length:16},(_,i)=>'S'+i));
 for(const [path,body] of files)assert.equal(get(path),body,path);
 for(const row of atlas.stages){
  const stage=F.decode(files.get(row.index));assert.equal(stage.authority,'none');assert.equal(stage.deployment,false);
  for(const i of stage.items){assert.ok(!all.has(i.key));all.add(i.key);}
  for(const t of stage.tools)entrypoints.push(t.entry);
  for(const f of [stage.structure,...stage.training])assert.ok(existsSync(at(f)),f);
 }
 for(const i of atlas.shared){assert.ok(!all.has(i.key));all.add(i.key);}
 assert.equal(all.size,buildLibrary().index.entries.length);
 assert.deepEqual([...new Set(entrypoints)].sort(),readdirSync(at('tools')).map(p=>'tools/'+p).sort());
});
test('stage browser is script-free and links to every stage and existing owned artifact',()=>{
 const page=get('stages/index.html');assert.doesNotMatch(page,/<script\b/);
 for(const [,href] of page.matchAll(/href="([^"]+)"/g))assert.ok(existsSync(new URL(href,at('stages/index.html'))),href);
 assert.doesNotMatch(get('index.html'),/id="cgx-crosswalk"/);
});
