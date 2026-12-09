import {readFileSync,existsSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {makeCapacityIntake} from './capacity-intake-core.mjs';
import {discoveryRegistry} from './source-discovery.mjs';

const at=p=>new URL('../external-libraries/'+p,import.meta.url);
const get=p=>readFileSync(at(p),'utf8');
export const catalog=()=>F.decode(get('catalog.ft5'));
const api=makeCapacityIntake(F);
export function verifyShelf(){
 const reviewed=new Map();
 const c=catalog(), registry=discoveryRegistry().sources, ids=new Set(), sources=new Set(), keys=new Set();
 if(c.schema!=='cgx.external-library/1'||c.authority!=='none'||c.ccc.publication!=='unverified'||c.ccc.package!==null)throw Error('Unexpected catalogue contract');
 for(const x of c.libraries){
  if(!/^[a-z0-9-]{1,64}$/.test(x.id)||ids.has(x.id)||sources.has(x.sourceId)||x.active!==false||x.package!==null)throw Error('Unexpected external library entry');
  ids.add(x.id);sources.add(x.sourceId);
  const source=registry.find(y=>y.id===x.sourceId);
  if(!source||source.revision!==x.revision||source.repo!==x.repo)throw Error('Source pin does not match registry');
  for(const k of x.keys){
   if(!k.id.startsWith('external:'+x.id+':')||keys.has(k.id)||k.state!=='retained-not-integrated')throw Error('Unexpected external key');
   keys.add(k.id);
  }
  for(const p of ['README.md','BIBLIOGRAPHY.md','index.html'])if(!existsSync(at(x.id+'/'+p)))throw Error('Missing shelf material');
  const receipt=get(x.id+'/review-receipt.ft5'),batch=get(x.id+'/review-batch.ft5'),r=F.decode(receipt), b=api.verifyBatch(batch);
  if(x.receiptSHA256!==sha256(Buffer.from(receipt))||r.id!==source.id||r.revision!==source.revision||r.scope!==source.scope||
    r.observedLicense!==source.licenseSHA256||r.observedInterface!==source.interfaceSHA256||r.batchSHA256!==sha256(Buffer.from(batch))||
    r.sourceCopied!==false||r.promoted!==false||r.authority!=='none'||b.proposals.length!==1||b.proposals[0].execution!==false||
    r.decision!== (b.proposals[0].profile==='design-reference'?'design-reference-review-only':'documented-interface-review-only'))
    throw Error('Receipt mismatch for '+x.id);
  reviewed.set(x.id,{library:x,source,receipt:r,proposal:b.proposals[0]});
 }
 if(registry.length!==sources.size)throw Error('A registered source has no welcome record');
 return {reviewed,summary:{libraries:ids.size,retainedKeys:keys.size,receiptsVerified:ids.size,integrated:0,productionAuthority:'none'}};
}
