import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {buildLibrary} from '../src/baseline-library.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const read = path => readFileSync(join(root,path),'utf8');
test('one root shell and a Five-Trit entrypoint map agree with the checkout',()=>{
 const raw=read('definitions/repository-map.ft5'), map=F.decode(raw);
 assert.equal(F.encode(map),raw);
 assert.equal(map.authority,'none');
 assert.deepEqual(readdirSync(root,{withFileTypes:true}).filter(x=>x.isFile()&&x.name!=='.git').map(x=>x.name),[map.landing]);
 for(const {path} of map.directories) assert.ok(statSync(join(root,path)).isDirectory(),path);
 for(const path of [...map.entrypoints,map.guide,map.catalogue]) assert.ok(statSync(join(root,path)).isFile(),path);
 const lib=buildLibrary();
 for(const x of lib.index.entries.filter(x=>x.category==='tool')) assert.ok(map.entrypoints.includes(lib.open(x.key).definition.entry),x.key);
});
test('landing and secondary browser shells have no broken local links',()=>{
 for(const path of ['index.html',...readdirSync(join(root,'browser')).map(x=>'browser/'+x)]) {
  for(const [,href] of read(path).matchAll(/\bhref="([^"]+)"/g)){
   if(!href.startsWith('#')&&!/^[a-z]+:/i.test(href)) assert.ok(existsSync(resolve(root,dirname(path),href.split('#')[0])),path+': '+href);
  }
 }
});
