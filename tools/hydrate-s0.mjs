import { writeFileSync } from 'node:fs';
import { read } from '../src/local-io.mjs';
import { demoIdentity,evaluateIdentity,verifyIdentity } from '../src/hydration-s0.mjs';
const get=p=>read(p,2621440).toString('latin1');
const put=(p,x)=>writeFileSync(p,x,{flag:'wx'});
const lev=x=>{if(!/^[0-4]$/.test(x??''))throw Error('Expected a level from 0 through 4'); return Number(x);};
try{
 const [op,a,b,c,...extra]=process.argv.slice(2);
 if(!a||extra.length)throw Error('Expected example NEW_QUERY, run QUERY LEVEL NEW_RESULT, or verify QUERY RESULT MAX_LEVEL');
 if(op==='example'&&!b&&!c)put(a,demoIdentity());
 else if(op==='run'&&b&&c)put(c,evaluateIdentity(get(a),lev(b)));
 else if(op==='verify'&&b&&c){if(!verifyIdentity(get(a),get(b),lev(c)))throw Error('Readback failed');console.log('Verified exact Five-Trit result');}
 else throw Error('Invalid command');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
