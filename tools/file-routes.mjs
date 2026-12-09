import {readFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {makeFileRoutes} from '../src/file-routes.mjs';
try {
 const [op,label,...extra]=process.argv.slice(2);
 const map=F.decode(readFileSync(new URL('../definitions/file-routes.ft5',import.meta.url),'utf8'));
 const route=makeFileRoutes(map);
 if(op==='list'&&label===undefined) console.log(JSON.stringify(map,null,2));
 else if(op==='suggest'&&label!==undefined&&!extra.length) console.log(JSON.stringify(route(label),null,2));
 else throw Error('Expected list | suggest NAME');
} catch(e) { console.error('CGX:',e.message); process.exitCode=1; }
