import {replayRaphael} from './raphael-adapter.mjs';
import {verifySlice} from './capacity-slice.mjs';
export function receiptVerifier(profile) {
 if(profile==='raphael')return replayRaphael;
 if(profile==='stage-slice')return verifySlice;
 throw Error('Unknown fixture profile');
}
