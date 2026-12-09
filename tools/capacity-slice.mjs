import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {exampleSlice,resolveSlice,verifySlice} from '../src/capacity-slice.mjs';
import {openFixtureStore} from '../src/fixture-store.mjs';
const get=p=>read(p,2621440).toString('latin1');
const put=(p,b)=>writeFileSync(p,b,{flag:'wx'});
try{
 const [op,a,b,...extra]=process.argv.slice(2);
 if(!a||extra.length)throw Error('Expected example NEW_QUERY | resolve QUERY NEW_RECEIPT | verify RECEIPT | store DB RECEIPT | read DB DIGEST');
 if(op==='example'&&!b)put(a,exampleSlice());
 else if(op==='resolve'&&b)put(b,resolveSlice(get(a)));
 else if(op==='verify'&&!b){if(!verifySlice(get(a)))throw Error('Capacity slice replay failed');console.log('Verified exact local slice receipt');}
 else if((op==='store'||op==='read')&&b){
  const s=openFixtureStore(a,'stage-slice');
  try{const r=op==='store'?await s.add(get(b)):await s.read(b);if(r===null)throw Error('Receipt absent');console.log(r);}finally{s.close();}
 }else throw Error('Invalid operation');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
