import {constants,openSync,fstatSync,closeSync,readSync,lstatSync,realpathSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,dirname,basename,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {makeCapacityIntake} from './capacity-intake-core.mjs';
import {openQueue} from './capacity-review.mjs';
const api=makeCapacityIntake(F);
const hash=s=>sha256(Buffer.from(s));
const decode=new TextDecoder('utf8',{fatal:true});
const max=32768,limit=64;
function folder(p){
 if(!lstatSync(p).isDirectory()||lstatSync(p).isSymbolicLink())throw Error('Expected an actual local directory');
 return realpathSync(p);
}
function safeRead(p,limit){
 const l=lstatSync(p);if(l.isSymbolicLink()||!l.isFile()||l.size>limit)throw Error('Not a bounded regular file');
 const fd=openSync(p,constants.O_RDONLY|(process.platform==='win32'?0:(constants.O_NOFOLLOW??0)));
 try{
  const s=fstatSync(fd);if(!s.isFile()||s.size!==l.size||s.ino!==l.ino||s.dev!==l.dev)throw Error('File changed during selection');
  const b=Buffer.alloc(s.size+1);let i=0,n;
  while(i<b.length&&(n=readSync(fd,b,i,b.length-i,null))>0)i+=n;
  if(i!==s.size)throw Error('File size changed during read');
  return b.subarray(0,i);
 }finally{closeSync(fd);}
}
export function initInbox(root){
 if(typeof root!=='string'||!root)throw Error('Choose an inbox folder');
 const path=resolve(root);
 try{mkdirSync(path);}catch(e){if(e.code!=='EEXIST')throw e;}
 const actual=folder(path),target=join(actual,'capacities');
 try{mkdirSync(target);}catch(e){if(e.code!=='EEXIST')throw e;}
 const caps=folder(target);
 if(dirname(caps)!==actual||basename(caps)!=='capacities')throw Error('Capacity folder escapes the inbox');
 return {root:actual,capacities:caps};
}
function output(box,kind,body,ext='ft5'){
 const fp=hash(body),path=join(box.capacities,kind+'-'+fp+'.'+ext);
 if(folder(box.capacities)!==box.capacities)throw Error('Capacity path changed');
 try{writeFileSync(path,body,{flag:'wx'});}catch(e){
  if(e.code!=='EEXIST'||safeRead(path,2621440).toString('utf8')!==body)throw e;
 }
 return {filename:basename(path),sha256:fp};
}
function documentKind(label){
 const n=label.toLowerCase();
 if(n.endsWith('.capability.json'))return 'declaration';
 if(n==='openapi.json'||n.endsWith('.openapi.json'))return 'openapi';
 if(n.endsWith('.schema.json'))return 'json-schema';
 return null;
}
function propose(name,bytes){
 const kind=documentKind(name);
 return kind===null?api.fromHint(name):kind==='declaration'?api.fromDeclaration(decode.decode(bytes)):api.fromInterfaceDescription(kind,decode.decode(bytes));
}
export function refreshInbox(root){
 const box=initInbox(root),files=readdirSync(box.root,{withFileTypes:true}).filter(f=>f.isFile()&&!f.name.startsWith('.'));
 if(files.length>limit)throw Error('Review at most 64 root files at a time');
 let held=0;const found=[];
 for(const f of files){
  try{found.push(propose(f.name,documentKind(f.name)===null?null:safeRead(join(box.root,f.name),max)));}
  catch{held++;}
 }
 const batch=api.batch(found),written=output(box,'batch',batch);
 return {schema:'cgx.inbox.refresh/1',files:files.length,uniqueProposals:new Set(found).size,held,...written,sourceCopied:false,automaticApply:false};
}
function git(repo,args){
 const p=spawnSync('git',['--no-replace-objects','--no-lazy-fetch','-C',repo,...args],{encoding:null,maxBuffer:65536,timeout:5000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'},windowsHide:true});
 if(p.error||p.status!==0)throw Error('Cannot read the exact local Git reference; use a recent Git and an already available commit');
 return p.stdout;
}
export function readPinnedBlob(checkout,rev,path){
 const base=folder(resolve(checkout));
 if(typeof rev!=='string'||!(/^([a-f0-9]{40}|[a-f0-9]{64})$/).test(rev)||
   typeof path!=='string'||path.length>220||!(/^[a-zA-Z0-9_.\/-]+$/).test(path)||
   path.split('/').some(x=>!x||x==='.'||x==='..'||x.toLowerCase()==='.git'))throw Error('Use a full commit SHA and a bounded repository file path');
 if(git(base,['rev-parse','--verify',rev+'^{commit}']).toString('ascii').trim()!==rev)throw Error('A full commit, not a moving reference, is required');
 const mode=git(base,['ls-tree','-z',rev,'--',path]).toString('utf8');
 if(!/^100(?:644|755) blob [a-f0-9]{40,64}\t[^\0]+\0$/.test(mode))throw Error('Pinned descriptor must be a regular Git blob');
 const spec=rev+':'+path;
 const raw=git(base,['cat-file','blob',spec]);if(raw.length>max)throw Error('Pinned source is too large');return raw;
}
export function importPinned(root,checkout,rev,path){
 if(typeof path!=='string'||documentKind(basename(path))===null)throw Error('Use a declared interface file path');
 const raw=readPinnedBlob(checkout,rev,path);
 const proposal=propose(basename(path),raw),box=initInbox(root),written=output(box,'batch',api.batch([proposal]));
 return {schema:'cgx.inbox.git-review/1',...written,sourceCopied:false,fetched:false,automaticApply:false};
}
export function prepareProposalPatch(root,queueBody,proposalId){
 const q=openQueue(queueBody),r=q.entries.find(x=>x.id===proposalId);
 if(!r||r.review?.disposition!=='ready-for-qualification')throw Error('A reviewed ready-for-qualification declaration is required');
 const path='inbox-proposals/'+r.id+'.ft5';
 const p=F.encode({schema:'cgx.repository.capacity-review-request/1',proposal:r.proposal,proposalId:r.id,status:'review-request',sourceAttached:false,execution:false,authority:'none'});
 const patch=['diff --git a/'+path+' b/'+path,'new file mode 100644','--- /dev/null','+++ b/'+path,'@@ -0,0 +1 @@','+'+p,'\\ No newline at end of file',''].join('\n');
 const written=output(initInbox(root),'review',patch,'patch');
 return {...written,path,openedPullRequest:false,promoted:false};
}

export function retainDiscovery(root,receipt,batch){
 const v=F.decode(receipt),keys=['schema','id','revision','license','scope','sourceCopied','promoted','authority','decision','observedLicense','observedInterface','batchSHA256'];
 if(!v||typeof v!=='object'||Object.keys(v).some(k=>!keys.includes(k))||v.schema!=='cgx.source-discovery.receipt/1'||v.sourceCopied!==false||v.promoted!==false||v.authority!=='none')throw Error('Unexpected source evidence');
 if(batch!==null){
  if(!['documented-interface-review-only','design-reference-review-only'].includes(v.decision)||v.batchSHA256!==hash(batch))throw Error('Discovery batch evidence mismatch');
  const p=api.verifyBatch(batch).proposals;
  const expected=v.decision==='design-reference-review-only'?'design-reference':'documented-interface';
  if(!p.length||p.some(row=>row.profile!==expected))throw Error('Discovery decision and proposal profile do not match');
 }else if(typeof v.decision!=='string'||!v.decision.startsWith('held-'))throw Error('Missing discovery batch');
 const box=initInbox(root);
 return {decision:v.decision,receipt:output(box,'source-review',receipt),batch:batch===null?null:output(box,'batch',batch),sourceCopied:false,promoted:false};
}
