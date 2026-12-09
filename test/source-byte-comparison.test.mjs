import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {FiveTritObject as F,sha256} from '../src/reference.mjs';
import {compareSourceBytes,readExplicitSample} from '../src/source-byte-comparison.mjs';
const a=Buffer.from('same bytes'), b=Buffer.from('different'),s=id=>({id,expectedDigest:null});
const req=(...sources)=>({schema:'cgx.source.byte-comparison/1',sources});
test('groups exact bytes and preserves unrelated and unresolved identities',()=>{
 const x=req(s('third'),s('first'),s('second'),s('unread'));
 const samples=new Map([['second',a],['first',Buffer.from(a)],['third',b]]);
 const enc=compareSourceBytes(x,samples),v=F.decode(enc);
 assert.deepEqual(v.duplicates.map(x=>x.ids),[['first','second']]);assert.equal(v.rows.find(x=>x.id==='unread').status,'not-read');
 assert.equal(v.identitiesMerged,false);assert.equal(v.authority,'none');assert.equal(compareSourceBytes(x,new Map([...samples].reverse())),enc);
});
test('digest mismatch is explicit; injected locator or unknown occurrence rejected',()=>{
 const x=req({...s('first'),expectedDigest:sha256(b)},s('second'));
 const v=F.decode(compareSourceBytes(x,new Map([['first',a],['second',a]])));
 assert.equal(v.rows[0].status,'expected-digest-mismatch');assert.equal(v.duplicates.length,0);
 assert.throws(()=>compareSourceBytes(req({...s('first'),path:'/unapproved'}),new Map()),/Invalid/);
 assert.throws(()=>compareSourceBytes(req(s('first')),new Map([['other',a]])),/not in request/);
});
test('only bounded explicit files are read',()=>{
 const dir=mkdtempSync(join(tmpdir(),'cgx-byte-check-'));
 try{const file=join(dir,'sample');writeFileSync(file,a);assert.deepEqual(readExplicitSample(file),a);assert.throws(()=>readExplicitSample(dir),/regular file/);
 if(process.platform!=='win32'){const link=join(dir,'link');symlinkSync(file,link);assert.throws(()=>readExplicitSample(link),/not a link/);}}
 finally{rmSync(dir,{force:true,recursive:true});}
});
