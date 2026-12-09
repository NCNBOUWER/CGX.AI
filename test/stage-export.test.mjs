import test from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F} from '../src/reference.mjs';
import {buildBundle,stageIds,exportStage,verifyBundle} from '../src/stage-export.mjs';
import {buildLibrary} from '../src/baseline-library.mjs';
test('all stage entries export at H4 with explicit required tools and gaps',()=>{
 const b=buildBundle(4),keys=[];
 assert.equal(b.size,18);
 for(const stage of stageIds){
  const r=F.decode(b.get(stage+'.ft5'));assert.equal(r.stage,stage);
  assert.ok(r.pending.length&&r.requirements.length);
  keys.push(...r.members.map(m=>m.item.key));
  const structures=r.members.filter(x=>x.item.category==='structure');
  assert.ok(structures.length>0&&structures.every(s=>s.definition.hydration.level===4&&s.definition.atoms.length>0));
  assert.ok(r.requirements.every(x=>x.executed===false&&x.authority==='none'));
 }
 keys.push(...F.decode(b.get('shared.ft5')).members.map(r=>r.item.key));
 assert.deepEqual(keys.sort(),buildLibrary().index.entries.map(x=>x.key).sort());
 assert.equal(verifyBundle(n=>b.get(n),true).matchesCurrent,true);
});
test('a portable stage can open at H1 and cannot request H5 or execute',()=>{
 const r=F.decode(exportStage('S0',1));
 const s=r.members.find(x=>x.item.key==='structure:S001');
 assert.equal(s.definition.hydration.level,1);assert.equal(Object.hasOwn(s.definition,'atoms'),false);
 assert.throws(()=>exportStage('S0',5),/H1 through H4/);
 assert.equal(r.execution,false);
});
test('full bundle refuses altered bytes and unexpected manifest paths',()=>{
 const b=buildBundle(2), orig=b.get('S15.ft5');
 b.set('S15.ft5',orig.slice(0,-1)+(orig.endsWith('1')?'2':'1'));
 assert.throws(()=>verifyBundle(n=>b.get(n)),/Stage digest/);
 b.set('S15.ft5',orig);
 const m=F.decode(b.get('manifest.ft5'));
 m.files[0].name='../unexpected';b.set('manifest.ft5',F.encode(m));
 assert.throws(()=>verifyBundle(n=>b.get(n)),/not canonical/);
});
