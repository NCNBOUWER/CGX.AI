import {writeFileSync} from 'node:fs';
import {read} from '../src/local-io.mjs';
import {FiveTritObject as F,sha256} from '../src/reference.mjs';
import {localFixture} from '../src/offline-handoff.mjs';
import {claimReviewReceipt} from '../src/offline-handoff-claims.mjs';
const put=(p,b)=>writeFileSync(p,b,{flag:'wx'});
try{
 const [op,a,b,c,...extra]=process.argv.slice(2);
 if(op!=='fixture'||!a||!b||!c||extra.length)throw Error('Expected fixture INPUT LOCAL_DB NEW_RECEIPT');
 const payload=read(a,2097152),input=localFixture(sha256(payload),Math.floor(Date.now()/1000));
 // Private fixture keys stay in memory. No lookup or write to real host trust.
 const receipt=claimReviewReceipt(b,input);
 put(c,F.encode({schema:'cgx.handoff.local-fixture/1',fixtureOnly:true,trust:input.trustBody,challenge:input.challengeBody,response:input.responseBody,receipt,independentNode:false,authority:'none'}));
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
