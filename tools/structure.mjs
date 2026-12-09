import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {structureIndex,hydrateStructure,validateFields,exemplar} from '../src/s0-s3-library.mjs';
const put=(path,x)=>writeFileSync(path,x,{flag:'wx'});
try{
 const [op,a,b,c,...extra]=process.argv.slice(2);
 if(!a||extra.length)throw Error('Expected index NEW_FILE | open COMPONENT H NEW_FILE | example COMPONENT NEW_FILE | check COMPONENT FILE');
 if(op==='index'&&!b&&!c)put(a,structureIndex());
 else if(op==='open'&&b&&c&&/^[1-4]$/.test(b))put(c,hydrateStructure(a,Number(b)));
 else if(op==='example'&&b&&!c)put(b,F.encode(exemplar(a)));
 else if(op==='check'&&b&&!c){const r=validateFields(a,F.decode(read(b,2621440).toString('latin1')));console.log(JSON.stringify(r));if(!r.valid)process.exitCode=1;}
 else throw Error('Invalid command');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
