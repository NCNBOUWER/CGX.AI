import {read} from '../src/local-io.mjs';
import {initInbox,refreshInbox,importPinned,prepareProposalPatch} from '../src/capacity-inbox.mjs';
try{
 const [op,...x]=process.argv.slice(2);let out;
 if(op==='init'&&x.length===1)out=initInbox(x[0]);
 else if(op==='refresh'&&x.length===1)out=refreshInbox(x[0]);
 else if(op==='git-import'&&x.length===4)out=importPinned(...x);
 else if(op==='prepare-pr'&&x.length===3)out=prepareProposalPatch(x[0],read(x[1],2621440).toString('latin1'),x[2]);
 else throw Error('Expected init|refresh INBOX | git-import INBOX CHECKOUT EXACT_SHA PATH | prepare-pr INBOX QUEUE PROPOSAL_ID');
 console.log(JSON.stringify(out,null,2));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
