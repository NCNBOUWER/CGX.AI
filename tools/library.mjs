import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {encodeLibrary,buildLibrary,searchLibrary,verifyLibrary,auditLibrary} from '../src/baseline-library.mjs';
try{
 const [op,a,b,...x]=process.argv.slice(2);
 if(x.length)throw Error('Unexpected arguments');
 if(op==='audit'&&!a&&!b)console.log(JSON.stringify(auditLibrary(),null,2));
 else if(op==='search')console.log(JSON.stringify(searchLibrary(a??'',b??null),null,2));
 else if((op==='open'||op==='describe')&&a){
  if(b!==undefined&&!/^[1-4]$/.test(b))throw Error('Select hydration H1–H4');
  const out=buildLibrary().open(a,b===undefined?undefined:Number(b));
  console.log(op==='open'?F.encode(out):JSON.stringify(out,null,2));
 }else if(op==='export'&&a&&!b)writeFileSync(a,encodeLibrary(),{flag:'wx'});
 else if(op==='verify'&&a&&!b){
  if(!verifyLibrary(read(a,2621440).toString('latin1')))throw Error('Index does not match the checked-out baseline');
  console.log('Verified exact baseline index');
 }else throw Error('Expected audit | search [QUERY] [CATEGORY] | open|describe KEY [H] | export NEW_FT5 | verify FT5');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
