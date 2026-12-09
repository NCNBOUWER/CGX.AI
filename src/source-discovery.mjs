import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {readPinnedBlob,retainDiscovery} from './capacity-inbox.mjs';
import {makeCapacityIntake} from './capacity-intake-core.mjs';
const api=makeCapacityIntake(F),decoder=new TextDecoder('utf8',{fatal:true});
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function discoveryRegistry(){
 const d=F.decode(readFileSync(new URL('../definitions/discovery-sources.ft5',import.meta.url),'utf8'));
 if(d.schema!=='cgx.source-discovery.registry/1'||!Array.isArray(d.sources)||d.sources.length>128||
    new Set(d.sources.map(x=>x.id)).size!==d.sources.length)throw Error('Invalid source discovery registry');
 return d;
}
export function assessSource(row,get){
 if(!row||typeof row.id!=='string'||!/^[-a-z0-9]{1,64}$/.test(row.id)||typeof row.revision!=='string'||!/^([a-f0-9]{40}|[a-f0-9]{64})$/.test(row.revision)||
   !digest(row.licenseSHA256)||!digest(row.interfaceSHA256)||row.scope!==(row.format==='evidence-limits-design-reference'?'design-pattern-only':'interface-metadata-only')||typeof get!=='function')throw Error('Invalid source review contract');
 const report={schema:'cgx.source-discovery.receipt/1',id:row.id,revision:row.revision,license:row.licenseId,scope:row.scope,sourceCopied:false,promoted:false,authority:'none'};
 if(row.licenseId!=='MIT')return {receipt:F.encode({...report,decision:'held-unsupported-license-label'}),batch:null};
 let license;
 try{license=get(row.licensePath);}catch{return {receipt:F.encode({...report,decision:'held-license-unavailable'}),batch:null};}
 const observedLicense=sha256(license);
 if(observedLicense!==row.licenseSHA256)return {receipt:F.encode({...report,decision:'held-license-mismatch',observedLicense}),batch:null};
 let source;
 try{source=get(row.interfacePath);}catch{return {receipt:F.encode({...report,decision:'held-interface-unavailable',observedLicense}),batch:null};}
 const observedInterface=sha256(source);
 if(observedInterface!==row.interfaceSHA256)return {receipt:F.encode({...report,decision:'held-interface-mismatch',observedLicense,observedInterface}),batch:null};
 let proposal;
 const design=row.format==='evidence-limits-design-reference';
 try{
  const text=decoder.decode(source);
  if(design){
   if(!/^# REA: Reverse Engineer Anything$/m.test(text)||!text.includes('evidence and limitations'))throw Error('Reviewed evidence-report pattern not found');
   proposal=api.fromDesignReference();
  }else proposal=api.fromInterfaceDescription(row.format,text);
 }
 catch{return {receipt:F.encode({...report,decision:'held-unrecognized-description',observedLicense,observedInterface}),batch:null};}
 const batch=api.batch([proposal]);
 return {receipt:F.encode({...report,decision:design?'design-reference-review-only':'documented-interface-review-only',observedLicense,observedInterface,batchSHA256:sha256(Buffer.from(batch,'ascii'))}),batch};
}
export function reviewPinnedSource(root,checkout,sourceId){
 const row=discoveryRegistry().sources.find(x=>x.id===sourceId);
 if(!row)throw Error('Source is not in the reviewed discovery registry');
 const result=assessSource(row,path=>readPinnedBlob(checkout,row.revision,path));
 return retainDiscovery(root,result.receipt,result.batch);
}
