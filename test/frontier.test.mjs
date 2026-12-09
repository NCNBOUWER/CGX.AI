import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {frontier} from '../src/frontier.mjs';
import {FiveTritObject as F, pack,unpack} from '../src/reference.mjs';
test('one candidate embeds a Five-Trit manifest and restores the original bytes',async()=>{
 const data=Uint8Array.of(0,255,10,13);
 const x=await frontier.file(data,'fixture.bin'), r=await frontier.inspect(x);
 assert.deepEqual(r.bytes,data);
 assert.equal(r.manifest.nativeMint,false);assert.equal(r.manifest.loadWrite,false);
 const y=await frontier.inspect(await frontier.file(data,'renamed.bin'));assert.equal(y.manifest.id,r.manifest.id);
 assert.notEqual(y.wireSHA256,r.wireSHA256);
 const flipped=x.slice();flipped[flipped.length-1]^=1;await assert.rejects(frontier.inspect(flipped),/digest mismatch/);
});
test('an unresolved reference stays inert and an invented mint is rejected even after envelope rehash',async()=>{
 const wire=await frontier.reference('https://example.invalid/source');
 const r=await frontier.inspect(wire);assert.equal(r.manifest.state,'unresolved');assert.equal(r.bytes.length,0);
 const bare=unpack(wire);
 const fake=Buffer.from(F.encode({...r.manifest,nativeMint:true}));
 const len=Buffer.alloc(4);len.writeUInt32BE(fake.length);
 await assert.rejects(frontier.inspect(pack(Buffer.concat([len,fake]),bare.header)),/not the derived/);
 await assert.rejects(frontier.reference('https://user:secret@example.invalid/'),/credentials/);
 await assert.rejects(frontier.file(new Uint8Array(frontier.maxSource+1),'large'),/limit/);
});
test('standalone browser drop produces candidate bytes the Node reader can restore',async()=>{
 const html=readFileSync(new URL('../browser/front-door.html',import.meta.url),'utf8'), js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const nodes=new Map(),make=()=>({handlers:{},addEventListener(k,f){this.handlers[k]=f;},click(){}});
 const doc={getElementById(id){if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)},createElement:make};
 let saved;class LocalURL extends URL{static createObjectURL(blob){saved=blob;return 'blob:local';}static revokeObjectURL(){}}
 vm.runInNewContext(js,{document:doc,crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,DataView,URL:LocalURL,Blob,setTimeout:()=>{}});
 const drop=doc.getElementById('drop').handlers.drop;
 const d=Uint8Array.of(23,0,255);
 await drop({preventDefault(){},dataTransfer:{files:[{size:d.length,name:'file.bin',type:'',arrayBuffer:async()=>d.buffer}]}});
 assert.equal(doc.getElementById('save').disabled,false);
 doc.getElementById('save').handlers.click();
 const restored=await frontier.inspect(new Uint8Array(await saved.arrayBuffer()));assert.deepEqual(restored.bytes,d);
 await drop({preventDefault(){},dataTransfer:{files:[],getData(type){return type==='text/uri-list'?'https://example.invalid/': '';}}});
 assert.equal(doc.getElementById('restore').disabled,true);
 assert.match(doc.getElementById('message').textContent,/not fetched/);
});
