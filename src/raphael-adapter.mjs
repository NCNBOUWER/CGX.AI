import { FiveTritObject,sha256 } from './reference.mjs';
import { E,TG } from './raphael-fixture-core.mjs';
const hash=s=>sha256(Buffer.from(s));
export function runRaphael(body){
 const q=FiveTritObject.decode(body);
 if(q.schema!=='cgx.raphael.fixture-query/1')throw Error('Not a Raphaël fixture query');
 // Static synthetic scene only. Neither a requested hydration value nor this fixture grants permissions.
 const {p,t,requestedDepth}=q;
 const input={p,t,requestedDepth,allowedDepth:3,requestedH:3,allowedH:3,profile:'fixture'};
 return TG.receipt(input,hash).then(r=>FiveTritObject.encode(r));
}
export async function replayRaphael(body){
 const r=FiveTritObject.decode(body);
 if(r.schema!=='cgx.environment60.hydration-receipt/0.1')return false;
 return TG.replay(r,{requestedH:3,allowedH:3,allowedDepth:3,profile:'fixture'},hash);
}
export function exampleQuery(){
 const f=E.childFrame(0),p=E.add(f.centre,E.scale(E.childFrame(12).centre,f.factor));
 return FiveTritObject.encode({schema:'cgx.raphael.fixture-query/1',p,t:12,requestedDepth:2});
}
