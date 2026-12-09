import {readFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {stageAtlasFiles} from '../src/stage-atlas-index.mjs';
const get=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
try{
 const [op,stage,...extra]=process.argv.slice(2);
 if(extra.length)throw Error('Too many arguments');
 const manifest=F.decode(get('stages/atlas.ft5'));
 let output;
 if(op==='list'&&!stage)output=manifest;
 else if(op==='open'&&manifest.stages.some(x=>x.stage===stage))output=F.decode(get('stages/'+stage+'/index.ft5'));
 else if(op==='verify'&&!stage){
  const files=stageAtlasFiles();
  for(const [path,expected] of files)if(get(path)!==expected)throw Error('Stale stage atlas file: '+path);
  output={stages:manifest.stages.length,entries:manifest.shared.length+manifest.stages.reduce((n,x)=>n+x.members,0),authority:'none',deployment:false};
 }else throw Error('Expected list | open S0…S15 | verify');
 console.log(JSON.stringify(output,null,2));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
