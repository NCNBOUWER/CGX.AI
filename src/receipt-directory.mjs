import {randomUUID} from 'node:crypto';
import {constants,closeSync,fstatSync,fsyncSync,linkSync,lstatSync,mkdirSync,openSync,readSync,realpathSync,unlinkSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {sha256} from './reference.mjs';
import {receiptVerifier} from './receipt-profile.mjs';

const LIMIT=2621440;
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const hash=x=>sha256(Buffer.from(x,'ascii'));
function expectedBody(x){return typeof x==='string'&&x.length>0&&x.length<=LIMIT&&/^[012]+$/.test(x);}
export function openReceiptDirectory(path,profile){
 const verify=receiptVerifier(profile),root=resolve(path);
 try{mkdirSync(root,{mode:0o700});}catch(e){if(e.code!=='EEXIST')throw e;}
 const st=lstatSync(root);
 if(!st.isDirectory()||st.isSymbolicLink())throw Error('Choose a regular receipt directory');
 const real=realpathSync(root);
 function checkRoot(){
  const now=lstatSync(real);
  if(!now.isDirectory()||now.isSymbolicLink()||now.dev!==st.dev||now.ino!==st.ino)throw Error('Receipt directory changed');
 }
 const file=id=>join(real,id+'.ft5');
 function stored(id){
  checkRoot();
  let entry;
  try{entry=lstatSync(file(id));}catch(e){if(e.code==='ENOENT')return null;throw e;}
  if(!entry.isFile()||entry.isSymbolicLink()||entry.size>LIMIT)throw Error('Invalid stored receipt entry');
  const fd=openSync(file(id),constants.O_RDONLY|(constants.O_NOFOLLOW??0));
  try{
   const opened=fstatSync(fd);
   if(!opened.isFile()||entry.ino!==opened.ino||entry.dev!==opened.dev||entry.size!==opened.size)throw Error('Receipt entry changed');
   const body=Buffer.alloc(entry.size+1);let at=0,n;
   while(at<body.length&&(n=readSync(fd,body,at,body.length-at,null))>0)at+=n;
   if(at!==entry.size)throw Error('Receipt size changed');
   return body.subarray(0,at).toString('latin1');
  }finally{closeSync(fd);}
 }
 let closed=false;
 const check=()=>{if(closed)throw Error('Receipt directory is closed');checkRoot();};
 return {
  async add(body){
   check();
   if(!expectedBody(body)||!await verify(body))throw Error('Fixture replay failed');
   check();
   const id=hash(body);
   if(stored(id)===body)return id;
   const draft=join(real,'.pending-'+randomUUID());
   const fd=openSync(draft,'wx',0o600);
   try{
    try{writeFileSync(fd,body,'ascii');fsyncSync(fd);}finally{closeSync(fd);}
    check();
    try{linkSync(draft,file(id));}catch(e){if(e.code!=='EEXIST')throw e;}
    if(stored(id)!==body)throw Error('Stored receipt conflict');
    return id;
   }finally{unlinkSync(draft);}
  },
  async read(id){
   check();
   if(!valid(id))throw Error('Invalid receipt digest');
   const body=stored(id);
   if(body===null)return null;
   if(!expectedBody(body)||hash(body)!==id||!await verify(body))throw Error('Stored replay failed');
   return body;
  },
  close(){closed=true;}
 };
}
