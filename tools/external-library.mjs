import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {catalog,verifyShelf} from '../src/external-library.mjs';
import {readReaCoverage,runRea} from '../external-libraries/rea/review-projection.mjs';
const get=p=>read(p,65536).toString('latin1');
try{
 const [op,q,...rest]=process.argv.slice(2);
 if(rest.length&&op!=='run'&&op!=='replay')throw Error('Too many arguments');
 const c=catalog();let out;
 if(op==='verify'&&q===undefined)out=verifyShelf().summary;
 else if(op==='list'&&q===undefined)out=c;
 else if(op==='open'&&q)out=c.libraries.find(x=>x.id===q);
 else if(op==='find'&&q)out=c.libraries.flatMap(x=>x.keys).filter(k=>k.id.includes(q.toLowerCase())||k.label.toLowerCase().includes(q.toLowerCase()));
 else if(op==='coverage'&&q==='rea')out=readReaCoverage();
 else if(op==='run'&&q==='rea'&&rest.length===2){
  const [request,output]=rest, body=runRea(get(request));
  writeFileSync(output,body,{flag:'wx'});out=F.decode(body);
 }else if(op==='replay'&&q==='rea'&&rest.length===2){
  if(runRea(get(rest[0]))!==get(rest[1]))throw Error('Review projection does not replay');
  out={replay:'exact',sourceExecuted:false,authority:'none'};
 }else throw Error('Expected list | verify | open ID | find TERM | coverage rea | run rea REQUEST OUTPUT | replay rea REQUEST OUTPUT');
 if(out===undefined)throw Error('Unknown external library');
 console.log(JSON.stringify(out,null,2));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
