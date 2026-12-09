export function makeFrontier(FT,digest){
 const utf8=new TextEncoder(),read=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
 const magic=utf8.encode('CGXDOOR1'),kind='application/vnd.cgx.frontier-candidate';
 const maxBody=2097152,maxSource=2000000,maxManifest=65536;
 const schema='cgx.frontier.candidate/1';
 const keys=(o,list)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===list.length&&list.every(k=>Object.hasOwn(o,k));
 const cat=(...parts)=>{const b=new Uint8Array(parts.reduce((n,x)=>n+x.length,0));let j=0;for(const p of parts){b.set(p,j);j+=p.length;}return b;};
 const hex=x=>Array.from(x,n=>n.toString(16).padStart(2,'0')).join('');
 const sha=async x=>hex(await digest(x));
 const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const bytes=(x,max)=>x instanceof Uint8Array&&count(x.length,max);
 function boundedText(s,n,blank=false){
  if(typeof s!=='string'||(!blank&&!s.trim())||/[\u0000-\u001f\u007f]/.test(s))throw Error('Invalid or empty text');
  const b=utf8.encode(s);if(b.length>n||read.decode(b)!==s)throw Error('Text bounds or invalid encoding');return s;
 }
 function normalizedSource(s){
  if(!s||typeof s!=='object')throw Error('Missing source');
  if(s.mode==='file'&&keys(s,['mode','label','mediaType','size','sha256'])){
   if(!count(s.size,maxSource)||!(/^[a-f0-9]{64}$/).test(s.sha256))throw Error('Bad file metadata');
   return {mode:'file',label:boundedText(s.label,512),mediaType:boundedText(s.mediaType,256),size:s.size,sha256:s.sha256};
  }
  if(s.mode==='reference'&&keys(s,['mode','locator','locatorKind'])){
   const locator=boundedText(s.locator,4096);
   let locatorKind='opaque';
   if(/^https?:\/\//i.test(locator)){
    const url=new URL(locator);
    if(url.username||url.password)throw Error('Embedded URL credentials are not allowed');
    locatorKind='web-reference';
   }
   if(locatorKind!==s.locatorKind)throw Error('Locator kind mismatch');
   return {mode:'reference',locator,locatorKind};
  }
  throw Error('Invalid source schema');
 }
 async function record(source){
  const s=normalizedSource(source);
  const key=s.mode==='file'?s.sha256:await sha(utf8.encode(s.locator));
  // Type-specific IDs keep a locator hash from becoming a file identity.
  return {schema,id:'cgx:frontier:'+s.mode+':'+key,source:s,state:s.mode==='file'?'local-review':'unresolved',
   authority:'none',nativeMint:false,loadWrite:false};
 }
 const head=utf8.encode(JSON.stringify({media_type:kind,exec:false}));
 async function box(manifest,source){
  const b=utf8.encode(FT.encode(manifest));
  if(b.length>maxManifest||b.length+4+source.length>maxBody)throw Error('Candidate bounds');
  const len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,b.length);
  const payload=cat(len,b,source),p=new Uint8Array(16);
  p.set(magic);const v=new DataView(p.buffer);v.setUint32(8,head.length);v.setUint32(12,payload.length);
  const rest=cat(head,payload);
  return cat(p,await digest(cat(p,rest)),rest);
 }
 async function file(raw,label,mediaType='application/octet-stream'){
  if(!bytes(raw,maxSource))throw Error('File exceeds the local review limit');
  const source=Uint8Array.from(raw);
  return box(await record({mode:'file',label,mediaType:mediaType||'application/octet-stream',size:source.length,sha256:await sha(source)}),source);
 }
 async function reference(locator){
  boundedText(locator,4096);
  return box(await record({mode:'reference',locator,locatorKind:/^https?:\/\//i.test(locator)?'web-reference':'opaque'}),new Uint8Array());
 }
 async function inspect(input){
  if(!bytes(input,48+4096+maxBody)||input.length<52||!equal(input.subarray(0,8),magic))throw Error('Invalid candidate');
  const wire=Uint8Array.from(input),p=new DataView(wire.buffer),h=p.getUint32(8),n=p.getUint32(12);
  if(h!==head.length||n>maxBody||n<4||48+h+n!==wire.length||!equal(wire.subarray(48,48+h),head))throw Error('Candidate envelope mismatch');
  if(!equal(await digest(cat(wire.subarray(0,16),wire.subarray(48))),wire.subarray(16,48)))throw Error('Candidate digest mismatch');
  const m=p.getUint32(48+h);
  if(m<5||m>maxManifest||m+4>n)throw Error('Manifest bounds');
  const source=wire.subarray(52+h+m),body=read.decode(wire.subarray(52+h,52+h+m));
  const embedded=FT.decode(body);
  const expected=await record(embedded.source);
  if(FT.encode(expected)!==body)throw Error('Manifest is not the derived review record');
  if(expected.source.mode==='file'&&(expected.source.size!==source.length||expected.source.sha256!==await sha(source)))throw Error('Source bytes do not match manifest');
  if(expected.source.mode==='reference'&&source.length!==0)throw Error('Reference cannot contain provisioned bytes');
  return {manifest:expected,bytes:source,wireSHA256:await sha(wire)};
 }
 return Object.freeze({file,reference,inspect,maxSource});
}
