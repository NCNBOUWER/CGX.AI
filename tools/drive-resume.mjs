import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {read} from '../src/local-io.mjs';
import {readDriveResume,chooseDriveFolders,closeDrivePass} from '../src/drive-resume.mjs';
const get=p=>read(p,2621440).toString('utf8');
try{
 const [op,dir,arg,out,...extra]=process.argv.slice(2);
 if(!dir||extra.length)throw Error('Expected inspect DIR | pick DIR LIMIT | close DIR OBSERVATIONS.json OUTPUT_DIR');
 const q=readDriveResume(p=>get(join(dir,p)));
 if(op==='inspect'&&!arg)console.log(JSON.stringify(q.manifest));
 else if(op==='pick'&&arg&&!out)console.log(JSON.stringify(chooseDriveFolders(q,Number(arg))));
 else if(op==='close'&&arg&&out){
  const next=closeDrivePass(q,JSON.parse(get(arg)));
  mkdirSync(out,{mode:0o700});
  for(const [path,body] of next.out)writeFileSync(join(out,path),body,{flag:'wx',mode:0o600});
  readDriveResume(p=>get(join(out,p)));
  console.log(JSON.stringify(next.manifest));
 }else throw Error('Unknown manual resume operation');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
