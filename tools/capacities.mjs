import {writeFileSync} from 'node:fs';
import {FiveTritObject as FT} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {encodeCapacityAtlas,describeCapacity,callCapacity} from '../src/capacities.mjs';
import {nestedExample,resolveNested} from '../src/t173.mjs';
const put=(p,v)=>writeFileSync(p,v,{flag:'wx'});
const get=p=>read(p,2621440).toString('latin1');
try{
 const [op,a,b,...rest]=process.argv.slice(2);
 if(!a||rest.length)throw Error('Expected atlas|nested-example NEW_FILE, describe ID, run QUERY NEW_RECEIPT, or resolve-fixture INPUT NEW_OUTPUT');
 if(op==='atlas'&&!b)put(a,encodeCapacityAtlas());
 else if(op==='describe'&&!b)console.log(JSON.stringify(describeCapacity(a),null,2));
 else if(op==='run'&&b)put(b,callCapacity(get(a)));
 else if(op==='nested-example'&&!b)put(a,FT.encode(nestedExample()));
 else if(op==='resolve-fixture'&&b){
  const o=FT.decode(get(a));
  if(o.schema!=='cgx.nested-example/1'||!Array.isArray(o.objects)||o.objects.length>512)throw Error('Invalid fixture');
  const store=new Map(o.objects.map(v=>[v.digest,v.body]));
  if(store.size!==o.objects.length)throw Error('Duplicate fixture object');
  put(b,FT.encode(await resolveNested(o.root,o.path,3,3,d=>store.get(d))));
 }else throw Error('Invalid command');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
