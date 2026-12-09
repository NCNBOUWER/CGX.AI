import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { convert, pack, unpack, FiveTritObject, decodeDoorObject, sha256 } from '../src/reference.mjs';

test('fixed vectors and every Five-Trit word',()=>{
  assert.equal(convert('binary','ternary','11111111'),'100110');
  assert.equal(convert('ternary','five-trit','122'),'00122');
  for(let i=0;i<243;i++) {
    const s=i.toString(2), w=convert('binary','five-trit',s);
    assert.equal(w.length,5);
    assert.equal(convert('five-trit','binary',w),s);
  }
  assert.throws(()=>convert('ternary','five-trit','100110'));
  assert.throws(()=>convert('five-trit','binary','122'));
  assert.throws(()=>convert('binary','ternary','2'));
});
test('all 256 octets and fixed Binary Door field/hash vector',()=>{
  const bytes=Buffer.from(Array.from({length:256},(_,i)=>i));
  assert.deepEqual(unpack(pack(bytes)).bytes,bytes);
  assert.equal(sha256(bytes),'40aff2e9d2d8922e47afd4648e6967497158785fbd1da870e7110266bf944880');
  const door=pack(Buffer.alloc(0));
  assert.equal(door.readUInt32BE(12),0);
  assert.equal(door.subarray(16,48).toString('hex'),sha256(Buffer.concat([door.subarray(0,16),door.subarray(48)])));
});
test('typed canonical values and non-execution',()=>{
  const b={z:[null,false,true,'é💫',-17,1.25],a:'é'};
  const s=FiveTritObject.encode(b);
  assert.equal(FiveTritObject.encode({a:b.a,z:b.z}),s);
  assert.equal(FiveTritObject.encode(FiveTritObject.decode(s)),s);
  assert.equal(FiveTritObject.encode(null),'0000100000');
  const m={media_type:'application/vnd.cgx.five-trit',exec:false};
  assert.equal(decodeDoorObject(pack(Buffer.from(s),m)).z[3],'é💫');
  assert.throws(()=>pack(Buffer.from(s),{...m,exec:true}));
});
test('reject malformed input, checksum changes and unsupported values',()=>{
  const wire=pack(Buffer.of(42)), changed=Buffer.from(wire); changed[changed.length-1]^=1;
  assert.throws(()=>unpack(changed),/digest/);
  assert.throws(()=>unpack(wire.subarray(0,-1)),/length/);
  assert.throws(()=>unpack(Buffer.concat([wire,Buffer.of(0)])),/length/);
  for(const s of ['0000200000','00001','0000100022','000010000000000','0000100X00'])
    assert.throws(()=>FiveTritObject.decode(s));
  for(const v of [-0,Infinity,2**53,'\ud800']) assert.throws(()=>FiveTritObject.encode(v));
});
test('public CLI preserves a file and refuses overwrite',()=>{
  const root=mkdtempSync(join(tmpdir(),'cgx-reference-'));
  const input=join(root,'input'), door=join(root,'packed'), output=join(root,'output');
  const bytes=Buffer.of(0,255,13,10,1);
  writeFileSync(input,bytes);
  const invoke=(...args)=>spawnSync(process.execPath,['tools/cgx.mjs',...args],{encoding:'utf8'});
  assert.equal(invoke('convert','binary','five-trit','10001').stdout.trim(),'00122');
  assert.equal(invoke('pack',input,door).status,0);
  assert.equal(invoke('unpack',door,output).status,0);
  assert.deepEqual(readFileSync(output),bytes);
  assert.equal(invoke('unpack',door,output).status,1);
});
