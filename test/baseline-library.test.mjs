import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {buildLibrary,encodeLibrary,searchLibrary,verifyLibrary,auditLibrary} from '../src/baseline-library.mjs';
test('one baseline resolves all existing structural and tool categories without applied work',()=>{
 const L=buildLibrary(),map=new Map(L.index.entries.map(x=>[x.key,x]));
 assert.equal(L.index.entries.length,427);assert.equal(map.size,427);assert.equal(auditLibrary().retrievable,427);
 assert.equal(L.index.entries.filter(x=>x.category==='structure').length,300);
 assert.equal(L.index.entries.filter(x=>x.category==='capacity').length,48);
 for(const link of L.index.links)assert.ok(map.has(link.from)&&map.has(link.to));
 for(const x of map.values())assert.equal(L.open(x.key).executed,false,x.key);
 const x=L.open('structure:S033',4);assert.equal(x.definition.hydration.level,4);
 assert.throws(()=>L.open('profile:psy',4),/Only S structures/);
 const p=L.open('profile:psy');assert.equal(p.definition.operational,false);assert.equal(p.authority,'none');
 assert.equal(L.index.owners.find(x=>x.id==='knowledge').owner,'LOAD');
 assert.ok(searchLibrary('frontier','tool').some(x=>x.key==='tool:frontier'));
});
test('index verifies exact canonical Five-Trit without granting execution',()=>{
 const v=encodeLibrary();assert.ok(verifyLibrary(v));
 const a=F.decode(v);a.entries[0].state='live';
 assert.equal(verifyLibrary(F.encode(a)),false);
});
test('existing gateway imports an exported baseline and searches it without running a tool',async()=>{
 const src=readFileSync(new URL('../browser/gateway.html',import.meta.url),'utf8');
 const known=src.match(/id="atlas" type="application\/octet-stream">([012]+)</)[1];
 const map=new Map();
 const node=()=>({value:'',children:[],handlers:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},addEventListener(k,f){this.handlers[k]=f;}});
 const doc={getElementById(k){if(!map.has(k))map.set(k,node());return map.get(k)},createElement:node};
 const get=doc.getElementById;get('atlas').textContent=known;
 vm.runInNewContext(src.match(/<script>\n([\s\S]+?)<\/script>/)[1],{document:doc,TextEncoder,TextDecoder});
 const file=encodeLibrary();
 await get('baseline-file').handlers.change({target:{files:[{size:file.length,text:async()=>file}]}});
 get('query').value='profile:psy';get('query').handlers.input();
 assert.equal(get('results').children.length,1);assert.match(get('results').children[0].textContent,/contract-only/);
});
