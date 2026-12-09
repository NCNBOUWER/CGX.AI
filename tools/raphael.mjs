import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {exampleQuery,runRaphael} from '../src/raphael-adapter.mjs';
import {crosswalkFT5} from '../src/crosswalk.mjs';
import {openFixtureStore} from '../src/fixture-store.mjs';
try{
 const [cmd,a,b,...extra]=process.argv.slice(2);
 if(extra.length||!a)throw Error('Expected example NEW_QUERY | run QUERY NEW_RECEIPT | store DB RECEIPT | read DB DIGEST | crosswalk NEW_ATLAS');
 if((cmd==='example'||cmd==='crosswalk')&&!b)writeFileSync(a,cmd==='example'?exampleQuery():crosswalkFT5(),{flag:'wx'});
 else if(cmd==='run'&&b)writeFileSync(b,await runRaphael(read(a,2621440).toString('latin1')),{flag:'wx'});
 else if((cmd==='store'||cmd==='read')&&b){const s=openFixtureStore(a);try{const out=cmd==='store'?await s.add(read(b,2621440).toString('latin1')):await s.read(b);if(out===null)throw Error('Receipt not found');console.log(out);}finally{s.close()}}
 else throw Error('Invalid command');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
