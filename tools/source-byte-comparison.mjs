import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {compareSourceBytes,readExplicitSample} from '../src/source-byte-comparison.mjs';
try{
 const [op,req,out,...args]=process.argv.slice(2);
 if(!['build','replay'].includes(op)||!req||!out||args.length%2||args.length>32)
  throw Error('Expected build|replay REQUEST.ft5 RECEIPT.ft5 [ID FILE ...]');
 const request=F.decode(read(req,65536).toString('utf8')),valid=new Set((request.sources??[]).map(x=>x.id));
 // Reject invalid rows and unknown bindings before opening a chosen file.
 compareSourceBytes(request,new Map());
 const chosen=new Map();
 for(let i=0;i<args.length;i+=2){
  const [id,file]=args.slice(i,i+2);
  if(!valid.has(id)||chosen.has(id))throw Error('Unknown or repeated file binding');
  chosen.set(id,file);
 }
 const samples=new Map([...chosen].map(([id,path])=>[id,readExplicitSample(path)]));
 const receipt=compareSourceBytes(request,samples);
 if(op==='replay'){if(read(out,2621440).toString('utf8')!==receipt)throw Error('Comparison receipt did not replay');}
 else writeFileSync(out,receipt,{flag:'wx',mode:0o600});
 const result=F.decode(receipt);console.log(JSON.stringify({rows:result.rows.length,duplicateGroups:result.duplicates.length,authority:'none'}));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
