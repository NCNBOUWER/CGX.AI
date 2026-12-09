import {createPublicKey,randomBytes,sign,verify,generateKeyPairSync} from 'node:crypto';
import {FiveTritObject as F,sha256} from './reference.mjs';

const shape=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const id=x=>typeof x==='string'&&/^cgx:node:[a-z0-9][a-z0-9-]{0,45}$/.test(x);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const clock=x=>Number.isSafeInteger(x)&&x>=0;
const scope='offline-review-readback';
const digest=raw=>sha256(Buffer.from(raw,'ascii'));
function b64(s,n){
 if(typeof s!=='string'||s.length>120||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('Invalid signature or key encoding');
 const b=Buffer.from(s,'base64url');if(b.length!==n||b.toString('base64url')!==s)throw Error('Noncanonical signature or key encoding');
 return b;
}
function signingBytes(kind,body){return Buffer.from('CGX/OFFLINE-HANDOFF/1/'+kind+'\0'+body,'ascii');}
function seal(kind,v,key){
 if(key?.type!=='private'||key.asymmetricKeyType!=='ed25519')throw Error('Expected an Ed25519 private key');
 const body=F.encode(v),signature=sign(null,signingBytes(kind,body),key).toString('base64url');
 return F.encode({schema:'cgx.handoff.signed/1',kind,body,signature});
}
export function exportPeer(node,role,key,revoked=false){
 if(!id(node)||!['issuer','peer'].includes(role)||typeof revoked!=='boolean'||key?.type!=='public'||key.asymmetricKeyType!=='ed25519')throw Error('Invalid public peer');
 const der=key.export({type:'spki',format:'der'});
 return {node,role,publicKey:der.toString('base64url'),fingerprint:sha256(der),revoked};
}
function trustFor(s){
 const r=F.decode(s);
 if(!shape(r,['schema','records'])||r.schema!=='cgx.handoff.trust/1'||!Array.isArray(r.records)||r.records.length<2||r.records.length>64)throw Error('Invalid trust registry');
 const map=new Map(),fingerprints=new Set();
 for(const p of r.records){
  if(!shape(p,['node','role','publicKey','fingerprint','revoked'])||!id(p.node)||!['issuer','peer'].includes(p.role)||typeof p.revoked!=='boolean'||map.has(p.node)||fingerprints.has(p.fingerprint))throw Error('Duplicate or invalid trust pin');
  const bytes=b64(p.publicKey,44),key=createPublicKey({key:bytes,format:'der',type:'spki'});
  if(key.asymmetricKeyType!=='ed25519'||p.fingerprint!==sha256(bytes)||!bytes.equals(key.export({format:'der',type:'spki'})))throw Error('Public key fingerprint mismatch');
  fingerprints.add(p.fingerprint);map.set(p.node,{...p,key});
 }
 return map;
}
function readSigned(raw,kind,trust,role,signer){
 const e=F.decode(raw);
 if(!shape(e,['schema','kind','body','signature'])||e.schema!=='cgx.handoff.signed/1'||e.kind!==kind||typeof e.body!=='string'||e.body.length>32768)throw Error('Invalid signed handoff');
 const p=F.decode(e.body),node=signer(p),record=trust.get(node);
 if(!record||record.role!==role||record.revoked)throw Error('Untrusted or revoked signing node');
 if(!verify(null,signingBytes(kind,e.body),record.key,b64(e.signature,64)))throw Error('Invalid handoff signature');
 return p;
}
export function issueChallenge({issuer,peer,payloadSHA256,now,ttl=120},key){
 if(!id(issuer)||!id(peer)||issuer===peer||!hex(payloadSHA256)||!clock(now)||!Number.isInteger(ttl)||ttl<1||ttl>300||!clock(now+ttl))throw Error('Invalid challenge scope or ttl');
 return seal('challenge',{schema:'cgx.handoff.challenge/1',scope,issuer,peer,nonce:randomBytes(32).toString('hex'),payloadSHA256,issued:now,expires:now+ttl},key);
}
function challenge(raw,trust,now){
 const c=readSigned(raw,'challenge',trust,'issuer',p=>p.issuer);
 if(!shape(c,['schema','scope','issuer','peer','nonce','payloadSHA256','issued','expires'])||c.schema!=='cgx.handoff.challenge/1'||c.scope!==scope||!id(c.issuer)||!id(c.peer)||c.peer===c.issuer||
   !hex(c.nonce)||!hex(c.payloadSHA256)||!clock(c.issued)||!clock(c.expires)||c.expires<=c.issued||c.expires-c.issued>300||!clock(now)||now<c.issued||now>=c.expires)throw Error('Invalid, premature, or expired challenge');
 const recipient=trust.get(c.peer);
 if(!recipient||recipient.role!=='peer'||recipient.revoked)throw Error('Untrusted or revoked named peer');
 return c;
}
export function respondToChallenge({challengeBody,trustBody,peer,observedSHA256,now},key){
 const trust=trustFor(trustBody),c=challenge(challengeBody,trust,now);
 if(peer!==c.peer||observedSHA256!==c.payloadSHA256)throw Error('Peer or observed payload mismatch');
 const raw=seal('response',{schema:'cgx.handoff.response/1',scope,issuer:c.issuer,peer:c.peer,
  challengeSHA256:digest(challengeBody),observedSHA256,observedAt:now},key);
 readSigned(raw,'response',trust,'peer',r=>r.peer);
 return raw;
}
export function verifyHandoff({challengeBody,responseBody,trustBody,issuer,observedSHA256,now}){
 const trust=trustFor(trustBody),c=challenge(challengeBody,trust,now);
 if(issuer!==c.issuer||observedSHA256!==c.payloadSHA256)throw Error('Issuer or observed payload mismatch');
 const r=readSigned(responseBody,'response',trust,'peer',p=>p.peer);
 if(!shape(r,['schema','scope','issuer','peer','challengeSHA256','observedSHA256','observedAt'])||r.schema!=='cgx.handoff.response/1'||r.scope!==scope||r.issuer!==c.issuer||r.peer!==c.peer||r.challengeSHA256!==digest(challengeBody)||
   r.observedSHA256!==c.payloadSHA256||!clock(r.observedAt)||r.observedAt<c.issued||r.observedAt>now||r.observedAt>=c.expires)throw Error('Response does not bind to challenge and payload');
 return {schema:'cgx.handoff.verified/1',scope,issuer:c.issuer,peer:c.peer,nonce:c.nonce,payloadSHA256:c.payloadSHA256,expires:c.expires,
  challengeSHA256:digest(challengeBody),responseSHA256:digest(responseBody),signaturesVerified:true,authority:'none',nativeExecution:false};
}
export function localFixture(payloadSHA256,now){
 const issuer='cgx:node:fixture-issuer',peer='cgx:node:fixture-peer';
 const a=generateKeyPairSync('ed25519'),b=generateKeyPairSync('ed25519');
 const trustBody=F.encode({schema:'cgx.handoff.trust/1',records:[exportPeer(issuer,'issuer',a.publicKey),exportPeer(peer,'peer',b.publicKey)]});
 const challengeBody=issueChallenge({issuer,peer,payloadSHA256,now},a.privateKey);
 const responseBody=respondToChallenge({challengeBody,trustBody,peer,observedSHA256:payloadSHA256,now},b.privateKey);
 return {challengeBody,responseBody,trustBody,issuer,observedSHA256:payloadSHA256,now};
}
