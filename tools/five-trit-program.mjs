import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {runFiveTrit} from '../src/five-trit-program.mjs';
const get=p=>read(p,65536).toString('latin1');
try{
 const [op,program,input,receipt,...extra]=process.argv.slice(2);
 if(!['run','replay'].includes(op)||!program||!input||!receipt||extra.length)throw Error('Expected run|replay PROGRAM.ft5 INPUT.ft5 RECEIPT.ft5');
 const result=runFiveTrit(get(program),get(input));
 if(op==='run')writeFileSync(receipt,result,{flag:'wx'});
 else if(get(receipt)!==result)throw Error('Five-Trit decision receipt does not replay');
 const r=F.decode(result);console.log(JSON.stringify({outcome:r.outcome,steps:r.trace.length,authority:r.authority,replayed:op==='replay'},null,2));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
