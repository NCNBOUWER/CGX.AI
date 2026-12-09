import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {read} from '../src/local-io.mjs';
import {mergeSources,verifyQueue,nextReview} from '../src/source-queue.mjs';
const get=(p,n=2621440)=>read(p,n).toString('utf8');
function html(m){
 const list=o=>Object.entries(o).map(([k,v])=>'<li>'+k+': '+v+'</li>').join('');
 return '<!doctype html><html lang="en" charset="utf-8"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CGX source queue</title><style>body{font:17px system-ui;max-width:46rem;margin:2rem auto;padding:1rem}h1{color:#175551}</style><h1>CGX source queue</h1>'+
 '<p>'+m.records+' records. '+m.backlog+' outstanding discovery listings are not included as source records.</p><h2>Sources</h2><ul>'+list(m.counts)+'</ul><h2>Review states</h2><ul>'+list(m.states)+'</ul>'+
 '<h2>Candidate function families (not admitted)</h2><ul>'+list(m.proposalFunctions)+'</ul><h2>How intake progresses</h2><p>Resolve the listed source, verify its evidence and rights, compare the reusable capability with the baseline, then record a decision. Held records stay out of next review. This view is aggregate only. It grants no permission and runs no sources.</p></html>\n';
}
try{
 const [op,dir,...args]=process.argv.slice(2);
 if(!dir)throw Error('Expected build FOLDER BACKLOG TYPE=INPUT... | verify FOLDER | next FOLDER [KIND] [LIMIT]');
 if(op==='build'&&args.length>=2){
  const backlog=Number(args.shift());
  const inputs=args.map(x=>{const i=x.indexOf('=');if(i<1)throw Error('Expected TYPE=INPUT');const type=x.slice(0,i);return {type,raw:get(x.slice(i+1),type==='drive'?16777216:2621440)};});
  const q=mergeSources(inputs,backlog);
  mkdirSync(dir,{mode:0o700});
  for(const [path,body] of q.files)writeFileSync(join(dir,path),body,{flag:'wx',mode:0o600});
  const checked=verifyQueue(path=>get(join(dir,path)));
  writeFileSync(join(dir,'index.html'),html(checked.manifest),{flag:'wx',mode:0o600});
  console.log(JSON.stringify(checked.manifest,null,2));
 }else if((op==='verify'&&!args.length)||(op==='next'&&args.length<=2)){
  const q=verifyQueue(path=>get(join(dir,path)));
  console.log(JSON.stringify(op==='verify'?q.manifest:nextReview(q.rows,args[0]??null,args[1]===undefined?12:Number(args[1])),null,2));
 }else throw Error('Unknown queue operation');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
