import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {FiveTritObject} from '../src/reference.mjs';
import {encodeCatalog,encodeComposition,sampleComposition} from '../src/templates/catalog.mjs';
const output=(path,x)=>writeFileSync(path,x,{flag:'wx'});
try {
 const [op,a,b,...rest]=process.argv.slice(2);
 if(!a||rest.length)throw Error('Usage: templates.mjs catalog|example NEW_FILE | compile INPUT_JSON NEW_FT5 | inspect INPUT_FT5');
 if(op==='catalog'&&!b)output(a,encodeCatalog());
 else if(op==='example'&&!b)output(a,JSON.stringify(sampleComposition(),null,2)+'\n');
 else if(op==='compile'&&b)output(b,encodeComposition(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(read(a,131072)))));
 else if(op==='inspect'&&!b)console.log(JSON.stringify(FiveTritObject.decode(read(a,2621440).toString('latin1')),null,2));
 else throw Error('Invalid operation');
} catch(e){ console.error('CGX:',e.message);process.exitCode=1; }
