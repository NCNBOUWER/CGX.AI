import {basename} from 'node:path';
import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {makeCapacityIntake} from '../src/capacity-intake-core.mjs';
const api=makeCapacityIntake(F);
try{
 const [op,a,b,...extra]=process.argv.slice(2);
 if(!a||extra.length)throw Error('Expected hint FILE_NAME NEW_FT5 | declare DECLARATION NEW_FT5 | inspect PROPOSAL | check-batch BATCH');
 if((op==='hint'||op==='declare')&&b){
  const out=op==='hint'?api.fromHint(basename(a)):api.fromDeclaration(new TextDecoder('utf8',{fatal:true}).decode(read(a,32768)));
  writeFileSync(b,out,{flag:'wx'});
 }else if(op==='inspect'&&!b)console.log(JSON.stringify(api.verify(read(a,65536).toString('latin1')),null,2));
 else if(op==='check-batch'&&!b)console.log(JSON.stringify(api.verifyBatch(read(a,2621440).toString('latin1')),null,2));
 else throw Error('Invalid command');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
