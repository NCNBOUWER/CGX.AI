import test from 'node:test';
import assert from 'node:assert/strict';
import { FiveTritObject as F } from '../src/reference.mjs';
import { catalog,compose,encodeCatalog,encodeComposition,sampleComposition } from '../src/templates/catalog.mjs';
test('all S stages have structural templates; every contract row is unbound',()=>{
 const a=F.decode(encodeCatalog());assert.equal(a.templates.length,26);
 assert.equal(new Set(a.templates.map(x=>x.stage)).size,16);
 assert.ok(a.templates.every(x=>x.rows.every(r=>r.state==='unbound')&&x.authority==='none'));
 assert.equal(catalog().formats.find(x=>x.id==='html').adapter,null);
});
test('top-down geometry, bottom-up composite and lateral references have one deterministic output',()=>{
 const blank=sampleComposition(),y=compose(blank);
 assert.equal(y.components[0].kind,'product');assert.equal(y.authority,'none');
 assert.deepEqual(y.components.find(x=>x.kind==='semantic-type').address,['00001','00010','00002']);
 assert.ok(y.references.some(x=>x.from==='cgx:blank:composite'&&x.to==='cgx:blank:capability'));
 assert.equal(encodeComposition(blank),encodeComposition([...blank].reverse()));
});
test('reject payloads, invalid containment, duplicate IDs, missing refs, reserved slot, and cycles',()=>{
 const x=sampleComposition();
 assert.throws(()=>compose([{...x[0],payload:'not structure'}]),/Invalid component/);
 assert.throws(()=>compose([x[0],{...x[1],path:[174]}]),/topology/);
 assert.throws(()=>compose([x[0],{...x[1],kind:'handshake',path:[1,2]}]),/containment/);
 assert.throws(()=>compose([x[0],x[1],{...x[1],path:[3]}]),/Duplicate/);
 assert.throws(()=>compose([x[0],{...x[1],requires:['cgx:not:available']}]),/Unresolved/);
 assert.throws(()=>compose([x[0],{...x[1],requires:[x[1].id]}]),/cycle/);
});
