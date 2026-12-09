import {FiveTritObject as F} from '../src/reference.mjs';
import {inspectSurface,loadSurfaceAsset,parseSurfaceMap} from '../src/surfaces.mjs';
try{
 const [op,a,b,...extra]=process.argv.slice(2);
 if(extra.length)throw Error('Unexpected arguments');
 if(op==='list'&&!a)console.log(JSON.stringify(parseSurfaceMap(loadSurfaceAsset()).groups.map(({id,title,routes})=>({id,title,routes:routes.map(r=>({id:r.id,label:r.label,status:r.status}))})),null,2));
 else if(op==='route'&&a)console.log(inspectSurface(a,b??'web'));
 else if(op==='describe'&&a)console.log(JSON.stringify(F.decode(inspectSurface(a,b??'web')),null,2));
 else throw Error('Expected list or route|describe ID [local|web]');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
