import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import {FiveTritObject as F} from '../src/reference.mjs';
import {makeFileRoutes} from '../src/file-routes.mjs';
const at=p=>new URL('../'+p,import.meta.url), read=p=>readFileSync(at(p),'utf8');
const raw=read('definitions/file-routes.ft5'), map=F.decode(raw), route=makeFileRoutes(map);

test('every file hint resolves to an existing bounded route, without disclosing the name',()=>{
 assert.equal(F.encode(map),raw);
 for(const row of map.rows)for(const suffix of row.suffixes){
  const name='private-directory/private-model'+suffix.toUpperCase(),r=route(name);
  assert.equal(r.family,row.kind);
  assert.equal(r.suffix,suffix);
  assert.equal(r.authority,'none');
  assert.equal(r.executed,false);
  assert.equal(r.read,false);
  assert.equal(r.verified,false);
  assert.ok(existsSync(at(r.entry.split('#')[0])));
  assert.ok(!JSON.stringify(r).includes('private-model'));
 }
 assert.equal(route('not-a-real-file.unknown').family,'opaque');
 assert.equal(route('thing.cgx.html').family,'hybrid-html');
 assert.equal(route('thing.schema.json').recommended,'maintainer-intake');
 assert.equal(route('thing.ft5').recommended,'five-trit-inspector');
});
test('published offline HTML uses the exact Five-Trit map and matches the CLI',()=>{
 const html=read('browser/file-routes.html'), items={};
 const get=id=>items[id]??(items[id]={addEventListener(type,fn){this[type]=fn}});
 const data=html.match(/id="registry">([012]+)<\/script>/)[1];
 assert.equal(data,raw);
 get('registry').textContent=data;
 get('label').value='apple.cgx.html';
 runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document:{getElementById:get},TextEncoder,TextDecoder});
 get('route').submit({preventDefault(){}});
 assert.match(get('result').textContent,/^hybrid-html/);
 const r=spawnSync(process.execPath,['tools/file-routes.mjs','suggest','apple.cgx.html'],{cwd:at(''),encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);
 assert.deepEqual(JSON.parse(r.stdout),route('apple.cgx.html'));
 assert.equal(get('target').href,'../'+route('apple.cgx.html').entry);
});
