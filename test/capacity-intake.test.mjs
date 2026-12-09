import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {FiveTritObject as F} from '../src/reference.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
const api=makeCapacityIntake(F);
test('arbitrary files and model names yield hints, never content or behavior',()=>{
 const x=api.fromHint('/private/secret-model.safetensors'),p=api.verify(x);
 assert.equal(x,api.fromHint('unrelated.gguf'));assert.equal(p.kind,'agent-model');
 assert.equal(p.profile,'format-hint');assert.equal(p.execution,false);assert.equal(p.sourceAttached,false);
 assert.deepEqual(p.interface.functions,[]);assert.ok(!JSON.stringify(p).includes('secret'));
});
test('declarations are allowlisted, equivalent shapes deduplicate, forged review is rejected',()=>{
 const first={schema:'cgx.capacity-declaration/1',kind:'skill',inputs:['text','workspace-secret','text'],outputs:['typed-result'],functions:['validate-structure'],weights:'do not copy'};
 const a=api.fromDeclaration(JSON.stringify(first));
 const b=api.fromDeclaration(JSON.stringify({...first,inputs:['text'],weights:null,privatePath:'tmp'}));
 assert.equal(a,b);
 const batch=api.verifyBatch(api.batch([a,b,api.fromHint('readme.pdf')]));
 assert.equal(batch.proposals.length,2);assert.equal(batch.autoApply,false);
 assert.ok(!/privatePath|weights|workspace-secret/.test(JSON.stringify(batch)));
 assert.throws(()=>api.verify(F.encode({...api.verify(a),execution:true})),/Noncanonical/);
 assert.throws(()=>api.verifyBatch(F.encode({...batch,autoApply:true})),/Noncanonical/);
});
function fakeDOM(){
 const map=new Map();
 const create=()=>({value:'',children:[],handlers:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},addEventListener(k,f){this.handlers[k]=f}});
 const doc={getElementById(id){if(!map.has(id))map.set(id,create());return map.get(id)},createElement:create};return doc;
}
test('actual maintainer drop handler never reads an undocumented model',async()=>{
 const doc=fakeDOM();
 const html=readFileSync(new URL('../browser/maintainer-intake.html',import.meta.url),'utf8');
 vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document:doc,TextEncoder,TextDecoder});
 const files=[{name:'private.gguf',size:10,text:()=>{assert.fail('Opaque file was read');}},
  {name:'example.capability.json',size:100,text:async()=>JSON.stringify({schema:'cgx.capacity-declaration/1',kind:'agent-model',inputs:['text'],outputs:['typed-result'],secrets:'private'})}];
 await doc.getElementById('drop').handlers.drop({preventDefault(){},dataTransfer:{files}});
 const p=JSON.parse(doc.getElementById('preview').textContent);
 assert.equal(p.length,2);assert.equal(doc.getElementById('export').disabled,false);
 assert.ok(!JSON.stringify(p).includes('private'));
});
test('public search returns real capacity entries and embeds no maintenance controls',()=>{
 const doc=fakeDOM(),html=readFileSync(new URL('../browser/gateway.html',import.meta.url),'utf8');
 doc.getElementById('atlas').textContent=html.match(/id="atlas" type="application\/octet-stream">([012]+)</)[1];
 vm.runInNewContext(html.match(/<script>\n([\s\S]*?)<\/script>/)[1],{document:doc,TextEncoder,TextDecoder});
 doc.getElementById('query').value='elapsed-time';doc.getElementById('query').handlers.input();
 assert.equal(doc.getElementById('results').children.length,1);
 assert.ok(!html.includes('maintainer-intake'));
 assert.equal((html.match(/Pending a verified public release/g)??[]).length,3);
});
