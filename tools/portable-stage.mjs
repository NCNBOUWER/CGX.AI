import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {FiveTritObject as FT} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {makePortableReader} from '../src/portable-reader-core.mjs';
const hash=s=>createHash('sha256').update(s,'ascii').digest('hex');
try{
 const [op,dir,a,...extra]=process.argv.slice(2);
 if(!dir||extra.length||!['verify','search','resolve','section'].includes(op))throw Error('Expected verify DIR [MANIFEST_SHA] | search DIR QUERY | resolve DIR KEY | section DIR S0.ft5');
 if(op!=='verify'&&a===undefined)throw Error('Missing query or key');
 const reader=await makePortableReader(FT,hash).open(name=>read(join(dir,name),2621440).toString('latin1'),op==='verify'?a??null:null);
 if(op==='verify')console.log(JSON.stringify(await reader.verifyAll(),null,2));
 else if(op==='section')console.log(FT.encode(await reader.load(a)));
 else {await reader.verifyAll();console.log(op==='search'?JSON.stringify(reader.search(a),null,2):FT.encode(reader.resolve(a)));}
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
