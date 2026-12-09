import { createHash, timingSafeEqual } from 'node:crypto';

export const FiveTritObject=(()=>{
 const WIDTH=5,RADIX=243,MAX_WORDS=524288,MAX_DEPTH=48,MAX_COLLECTION=131072;
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
 const tag=Object.freeze({nil:0,no:1,yes:2,integer:3,number:4,text:5,list:6,record:7});
 function encode(value){
  const out=[];
  const emit=n=>{if(!Number.isInteger(n)||n<0||n>=RADIX||out.length>=MAX_WORDS)throw Error('FT5 word bounds');out.push(n.toString(3).padStart(WIDTH,'0'));};
  function length(n){if(!Number.isInteger(n)||n<0||n>MAX_COLLECTION)throw Error('FT5 length bounds');emit(Math.floor(n/(RADIX*RADIX)));emit(Math.floor(n/RADIX)%RADIX);emit(n%RADIX);}
  function text(s){const bytes=enc.encode(s);if(dec.decode(bytes)!==s)throw Error('FT5 invalid Unicode');length(bytes.length);for(const b of bytes){emit(Math.floor(b/RADIX));emit(b%RADIX)}}
  function one(v,depth){
   if(depth>MAX_DEPTH)throw Error('FT5 depth bounds');
   if(v===null){emit(tag.nil);return}
   if(v===false||v===true){emit(v?tag.yes:tag.no);return}
   if(typeof v==='number'){
    if(!Number.isFinite(v)||Object.is(v,-0)||(Number.isInteger(v)&&!Number.isSafeInteger(v)))throw Error('FT5 unsupported number');
    emit(Number.isInteger(v)?tag.integer:tag.number);text(String(v));return;
   }
   if(typeof v==='string'){emit(tag.text);text(v);return;}
   if(Array.isArray(v)){emit(tag.list);length(v.length);for(const x of v)one(x,depth+1);return;}
   if(typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))){
     const keys=Object.keys(v).sort();emit(tag.record);length(keys.length);
     for(const k of keys){text(k);one(v[k],depth+1)}return;
   }
   throw Error('FT5 unsupported value');
  }
  emit(1);one(value,0);return out.join('');
 }
 function decode(stream){
  if(typeof stream!=='string'||stream.length%WIDTH!==0||stream.length>WIDTH*MAX_WORDS||!/^[012]+$/.test(stream))throw Error('FT5 invalid stream');
  let at=0;
  const read=()=>{if(at+WIDTH>stream.length)throw Error('FT5 truncated word');const n=Number.parseInt(stream.slice(at,at+=WIDTH),3);return n;};
  function length(){const n=read()*RADIX*RADIX+read()*RADIX+read();if(n>MAX_COLLECTION)throw Error('FT5 length bounds');return n;}
  function text(){const n=length();if(n*WIDTH*2>stream.length-at)throw Error('FT5 truncated text');const bytes=new Uint8Array(n);for(let i=0;i<n;i++){const b=read()*RADIX+read();if(b>255)throw Error('FT5 invalid byte');bytes[i]=b;}return dec.decode(bytes)}
  function one(depth){
   if(depth>MAX_DEPTH)throw Error('FT5 depth bounds');
   const t=read();
   if(t===tag.nil)return null;if(t===tag.no)return false;if(t===tag.yes)return true;
   if(t===tag.integer||t===tag.number){
    const s=text(),n=Number(s);
    if(!Number.isFinite(n)||String(n)!==s||Object.is(n,-0)||(t===tag.integer?!Number.isSafeInteger(n):Number.isInteger(n)))throw Error('FT5 noncanonical number');
    return n;
   }
   if(t===tag.text)return text();
   if(t===tag.list){const n=length(),r=[];for(let i=0;i<n;i++)r.push(one(depth+1));return r;}
   if(t===tag.record){
     const n=length(),r=Object.create(null);let previous=null;
     for(let i=0;i<n;i++){const k=text();if(previous!==null&&k<=previous)throw Error('FT5 duplicate or unordered key');r[k]=one(depth+1);previous=k}
     return r;
   }
   throw Error('FT5 unknown tag');
  }
  if(read()!==1)throw Error('FT5 unknown schema version');
  const v=one(0);if(at!==stream.length)throw Error('FT5 trailing words');return v;
 }
 return Object.freeze({schema:'cgx.ft5.object/1',encode,decode});
})();


const radix = { binary: 2n, ternary: 3n, 'five-trit': 3n };
export function convert(from, to, digits) {
  if (!Object.hasOwn(radix, from) || !Object.hasOwn(radix, to)) throw Error('Unknown representation');
  if (typeof digits !== 'string' || digits.length > 4096 ||
      !(from === 'binary' ? /^[01]+$/ : /^[012]+$/).test(digits) ||
      (from === 'five-trit' && digits.length !== 5)) throw Error('Invalid digits or width');
  let n = 0n;
  for (const d of digits) n = n * radix[from] + BigInt(d);
  const s = n.toString(Number(radix[to]));
  if (to !== 'five-trit') return s;
  if (s.length > 5) throw Error('A Five-Trit word represents 0-242; use two words for a raw octet');
  return s.padStart(5, '0');
}

export const sha256 = b => createHash('sha256').update(b).digest('hex');
export const MAX_BODY = 2097152;
const MAX_HEADER = 4096;
const MAGIC = Buffer.from('CGXDOOR1','ascii');
const utf8 = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const digest = (prefix,rest) => createHash('sha256').update(prefix).update(rest).digest();

export function pack(bytes, metadata = {media_type:'application/octet-stream',exec:false}) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > MAX_BODY) throw Error('Body bounds');
  if (metadata?.exec !== false || typeof metadata.media_type !== 'string') throw Error('Expected inert media metadata');
  const header = Buffer.from(JSON.stringify(metadata),'utf8');
  if (header.length > MAX_HEADER) throw Error('Header bounds');
  const prefix = Buffer.alloc(16);
  MAGIC.copy(prefix);
  prefix.writeUInt32BE(header.length,8);
  prefix.writeUInt32BE(bytes.byteLength,12);
  const rest = Buffer.concat([header,bytes]);
  return Buffer.concat([prefix,digest(prefix,rest),rest]);
}
export function unpack(wire) {
  if (!(wire instanceof Uint8Array) || wire.byteLength < 48 || wire.byteLength > 48+MAX_HEADER+MAX_BODY) throw Error('Door bounds');
  const buf = Buffer.from(wire.buffer,wire.byteOffset,wire.byteLength);
  if (!buf.subarray(0,8).equals(MAGIC)) throw Error('Door magic');
  const h=buf.readUInt32BE(8), n=buf.readUInt32BE(12);
  if (!h || h>MAX_HEADER || n>MAX_BODY || 48+h+n!==buf.length) throw Error('Door length mismatch');
  if (!timingSafeEqual(digest(buf.subarray(0,16),buf.subarray(48)),buf.subarray(16,48))) throw Error('Door digest mismatch');
  const header=JSON.parse(utf8.decode(buf.subarray(48,48+h)));
  if (header?.exec!==false || typeof header.media_type!=='string') throw Error('Expected inert media metadata');
  return {header,bytes:Buffer.from(buf.subarray(48+h))};
}
export function decodeDoorObject(wire) {
  const {header,bytes}=unpack(wire);
  if (header.media_type!=='application/vnd.cgx.five-trit') throw Error('Not a Five-Trit object');
  return FiveTritObject.decode(utf8.decode(bytes));
}
