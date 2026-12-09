import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FiveTritObject as F,convert} from '../src/reference.mjs';
import {facetAddress,projectAddress,convertUnits} from '../src/portable-primitives.mjs';
import {makeOfflineWorkbench} from '../src/offline-workbench.mjs';
import {read} from '../src/local-io.mjs';
const profile=F.decode(readFileSync(new URL('../definitions/offline-profile.ft5',import.meta.url),'utf8'));
const units=F.decode(readFileSync(new URL('../definitions/units.ft5',import.meta.url),'utf8'));
const api=makeOfflineWorkbench(F,{convert,facetAddress,projectAddress,convertUnits},profile,units,s=>createHash('sha256').update(s,'ascii').digest('hex'));
const put=(p,x)=>writeFileSync(p,x,{flag:'wx'}),get=p=>read(p,2621440).toString('latin1');
try{
 const [op,...x]=process.argv.slice(2);
 if(op==='profile'&&x.length===0)console.log(JSON.stringify(profile,null,2));
 else if(op==='example'&&x.length===1)put(x[0],F.encode({schema:'cgx.offline.task/1',action:'address-view',input:{path:[8,173]}}));
 else if(op==='run'&&x.length===2)put(x[1],await api.run(get(x[0])));
 else if(op==='replay'&&x.length===3)put(x[2],await api.replay(get(x[0]),get(x[1])));
 else throw Error('Expected profile | example NEW_FT5 | run TASK NEW_RESULT | replay TASK RESULT NEW_REPLAY');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
