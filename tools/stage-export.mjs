import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {read} from '../src/local-io.mjs';
import {exportStage,buildBundle,verifyBundle} from '../src/stage-export.mjs';
const max=2621440,get=p=>read(p,max).toString('latin1');
const put=(p,x)=>writeFileSync(p,x,{flag:'wx'});
const h=x=>{if(!/^[1-4]$/.test(x))throw Error('Select H1–H4');return Number(x);};
try {
 const [op,...args]=process.argv.slice(2);
 if(op==='stage'&&args.length===3)put(args[2],exportStage(args[0],h(args[1])));
 else if(op==='bundle'&&args.length===2){
  const files=buildBundle(h(args[0]));mkdirSync(args[1]);
  for(const [name,contents] of files)put(join(args[1],name),contents);
 }else if(op==='verify'&&(args.length===1||args.length===2&&args[1]==='--current')){
  const result=verifyBundle(name=>get(join(args[0],name)),args[1]==='--current');console.log(JSON.stringify(result,null,2));
 }else throw Error('Expected stage ID H NEW_FT5 | bundle H NEW_DIRECTORY | verify DIRECTORY [--current]');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
