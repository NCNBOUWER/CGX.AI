import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {verifyQueue} from '../src/source-queue.mjs';
import {bindSourceEvidence} from '../src/source-evidence.mjs';
const get=p=>read(p,2621440).toString('utf8');
try{
 const [op,dir,input,overlay,...rest]=process.argv.slice(2);
 if(!['build','replay'].includes(op)||!dir||!input||!overlay||rest.length)
  throw Error('Expected build|replay QUEUE SELECTED_WITNESSES.json OVERLAY.ft5');
 const queue=verifyQueue(path=>get(join(dir,path)));
 const body=bindSourceEvidence(queue,JSON.parse(get(input)));
 if(op==='build')writeFileSync(overlay,body,{flag:'wx',mode:0o600});
 else if(body!==get(overlay))throw Error('Source evidence did not replay exactly');
 const result=F.decode(body);console.log(JSON.stringify({records:result.records.length,findings:result.records.reduce((n,x)=>n+x.findings.length,0),coverage:'selected-paragraphs',authority:'none',queueSHA256:result.queueSHA256,replay:op==='replay'}));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
