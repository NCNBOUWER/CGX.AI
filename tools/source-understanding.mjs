import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {verifyQueue} from '../src/source-queue.mjs';
import {mapSourceUnderstanding} from '../src/source-understanding.mjs';
const get=p=>read(p,2621440).toString('utf8');
try{
 const [op,dir,witness,overlay,annotations,out,...extra]=process.argv.slice(2);
 if(!['build','replay'].includes(op)||!dir||!witness||!overlay||!annotations||!out||extra.length)
  throw Error('Expected build|replay QUEUE WITNESSES.json OVERLAY.ft5 ANNOTATIONS.json OUTPUT.ft5');
 const q=verifyQueue(p=>get(join(dir,p)));
 const s=mapSourceUnderstanding(q,JSON.parse(get(witness)),get(overlay),JSON.parse(get(annotations)));
 if(op==='build')writeFileSync(out,s,{flag:'wx',mode:0o600});
 else if(s!==get(out))throw Error('Source understanding did not replay');
 console.log(JSON.stringify({...F.decode(s).coverage,replayed:op==='replay',authority:'none'}));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
