import {basename} from 'node:path';
import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {frontier} from '../src/frontier.mjs';
const put=(p,b)=>writeFileSync(p,b,{flag:'wx'});
try{
 const [op,a,b,...extra]=process.argv.slice(2);
 if(!a||extra.length)throw Error('Usage: frontier.mjs file INPUT NEW_CGX | reference LOCATOR NEW_CGX | inspect CGX | restore CGX NEW_FILE');
 if(op==='file'&&b)put(b,await frontier.file(read(a,frontier.maxSource),basename(a)));
 else if(op==='reference'&&b)put(b,await frontier.reference(a));
 else if(op==='inspect'&&!b){const r=await frontier.inspect(read(a,2101296));console.log(JSON.stringify({manifest:r.manifest,wireSHA256:r.wireSHA256},null,2));}
 else if(op==='restore'&&b){const r=await frontier.inspect(read(a,2101296));if(r.manifest.source.mode!=='file')throw Error('An unresolved reference has no source bytes');put(b,r.bytes);}
 else throw Error('Invalid command');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
