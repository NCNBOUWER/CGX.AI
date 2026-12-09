import {lstatSync,openSync,readSync,fstatSync,closeSync,constants} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
const idPattern=/^[a-zA-Z0-9_-]{1,96}$/;
const hex=/^[0-9a-f]{64}$/;
const MAX=2097152;
const exact=(v,keys)=>v&&Object.keys(v).every(k=>keys.includes(k));
const order=(a,b)=>a<b?-1:a>b?1:0;
export function readExplicitSample(path){
 const s=lstatSync(path);
 if(!s.isFile()||s.size>MAX)throw Error('Expected a bounded regular file, not a link');
 const fd=openSync(path,constants.O_RDONLY|(constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0));
 try{
  const before=fstatSync(fd);
  if(!before.isFile()||before.size>MAX||before.size!==s.size||before.ino!==s.ino||before.dev!==s.dev)throw Error('Sample changed before read');
  const b=Buffer.alloc(before.size+1);let pos=0,n;
  while(pos<b.length&&(n=readSync(fd,b,pos,b.length-pos,null))>0)pos+=n;
  const after=fstatSync(fd);
  if(pos!==before.size||after.mtimeMs!==before.mtimeMs||after.ctimeMs!==before.ctimeMs||after.size!==before.size)throw Error('Sample changed during read');
  return b.subarray(0,pos);
 } finally{closeSync(fd);}
}
export function compareSourceBytes(request,samples){
 if(request?.schema!=='cgx.source.byte-comparison/1'||!exact(request,['schema','sources'])||!Array.isArray(request.sources)||
 request.sources.length<1||request.sources.length>32||!(samples instanceof Map)||samples.size>16)throw Error('Invalid comparison request');
 const seen=new Set(), groups=[];
 const rows=request.sources.map(x=>{
  if(!exact(x,['id','expectedDigest'])||typeof x.id!=='string'||!idPattern.test(x.id)||seen.has(x.id)||
  (x.expectedDigest!==null&&(typeof x.expectedDigest!=='string'||!hex.test(x.expectedDigest))))throw Error('Invalid or repeated source occurrence');
  seen.add(x.id);
  if(!samples.has(x.id))return {id:x.id,status:'not-read',sha256:null,bytes:null};
  const b=samples.get(x.id);if(!Buffer.isBuffer(b)||b.length>MAX)throw Error('Invalid explicit byte sample');
  const digest=sha256(b),status=x.expectedDigest!==null&&x.expectedDigest!==digest?'expected-digest-mismatch':'byte-read';
  if(status==='byte-read'){
   const match=groups.find(g=>g.sha256===digest&&g.bytes===b.length&&g.sample.equals(b));
   if(match)match.ids.push(x.id);else groups.push({sha256:digest,bytes:b.length,sample:b,ids:[x.id]});
  }
  return {id:x.id,status,sha256:digest,bytes:b.length};
 }).sort((a,b)=>order(a.id,b.id));
 for(const key of samples.keys())if(!seen.has(key))throw Error('Sample not in request');
 const duplicates=groups.filter(g=>g.ids.length>1).map(({sample,...g})=>({...g,ids:g.ids.sort(order)})).sort((a,b)=>order(a.ids[0],b.ids[0]));
 return F.encode({schema:'cgx.source.byte-comparison-receipt/1',requestDigest:sha256(F.encode(request)),rows,duplicates,
  identitiesMerged:false,sourceContentIncluded:false,disposition:'evidence-only',authority:'none'});
}
