import {discoveryRegistry,reviewPinnedSource} from '../src/source-discovery.mjs';
try{
 const [op,...args]=process.argv.slice(2);
 if(op==='list'&&args.length===0)console.log(JSON.stringify(discoveryRegistry(),null,2));
 else if(op==='review'&&args.length===3)console.log(JSON.stringify(reviewPinnedSource(...args),null,2));
 else throw Error('Expected list | review INBOX LOCAL_CHECKOUT SOURCE_ID');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
