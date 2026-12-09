import test from 'node:test';
import assert from 'node:assert/strict';
import {FiveTritObject as F} from '../src/reference.mjs';
import {fullIndex,hydrateSeries,validateSeries,exampleFields,convertMeasure,raphaelAtlas,units,reflectance} from '../src/full-series.mjs';
import {runRaphael,exampleQuery} from '../src/raphael-adapter.mjs';
test('all 300 recovered entries preserve IDs through H1–H4',()=>{
 const index=F.decode(fullIndex());
 assert.deepEqual(index.entries.map(x=>x.id),Array.from({length:300},(_,i)=>'S'+String(i+1).padStart(3,'0')));
 for(const e of index.entries){
  const views=Array.from({length:4},(_,i)=>F.decode(hydrateSeries(e.id,i+1)));
  assert.deepEqual(views.map(v=>v.hydration.level),[1,2,3,4]);assert.equal(views[3].atoms.length,3);
  assert.ok(views[3].atoms.every(a=>a.checks.every(c=>c.address.length===4)));
  const value=exampleFields(e.id);assert.equal(validateSeries(e.id,value).valid,true,e.id);
  delete value[Object.keys(value)[0]];assert.equal(validateSeries(e.id,value).valid,false,e.id);
 }
 assert.throws(()=>hydrateSeries('S300',5));
 assert.equal(validateSeries('S281',{...exampleFields('S281'),payload:'denied'}).valid,false);
});
test('unit definitions are deduplicated; temperature intervals do not accept absolute offsets',()=>{
 const unit=units();
 assert.equal(new Set(unit.records.map(x=>x.id)).size,unit.records.length);
 assert.ok(Math.abs(convertMeasure(0,'Cel','K')-273.15)<1e-12);
 assert.ok(Math.abs(convertMeasure(32,'degF','Cel'))<1e-12);
 assert.equal(convertMeasure(18,'deltaF','deltaCel'),10);
 assert.throws(()=>convertMeasure(1,'Cel','deltaF'));
 assert.throws(()=>convertMeasure(-1,'K','Cel'));
 assert.throws(()=>convertMeasure(1,'s','m'));
});
test('recovered Raphaël vocabulary is preserved; only the actual fixture claims a tested operator',async()=>{
 const a=raphaelAtlas(), ids=new Set(a.nodes.map(n=>n.id));
 assert.equal(a.terms.length,173);
 assert.equal(new Set(a.terms.map(t=>t.id)).size,173);
 assert.equal(ids.size,54);
 assert.equal(a.nodes.reduce((n,x)=>n+x.dependencies.length,0),117);
 assert.ok(a.nodes.every(n=>n.dependencies.every(d=>ids.has(d))));
 const registry=F.decode(hydrateSeries('S185',3));assert.ok(registry.references.includes('cgx:raphael:operator-registry'));
 const r=F.decode(await runRaphael(exampleQuery()));assert.equal(a.operators.length,1);
 assert.equal(r.result.operator,a.operators[0].id);assert.ok(Math.abs(reflectance(1,1.33)-r.result.reflectance)<1e-12);assert.throws(()=>reflectance(0,1));assert.ok(Math.abs(r.result.reflectance-(.33/2.33)**2)<1e-12);
});
