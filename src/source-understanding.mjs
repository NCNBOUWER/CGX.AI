import {FiveTritObject as F,sha256} from './reference.mjs';
import {bindSourceEvidence} from './source-evidence.mjs';
import {buildLibrary} from './baseline-library.mjs';
const hash=s=>sha256(Buffer.from(s)), text=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
const modes=['reuse-reference','needs-comparison','outside-baseline','held'];
export function mapSourceUnderstanding(queue,witnesses,overlay,annotations){
 const raw=bindSourceEvidence(queue,witnesses);
 if(raw!==overlay)throw Error('Selected observations did not replay');
 const catalog=buildLibrary(),keys=new Map(catalog.index.entries.map(x=>[x.key,x]));
 const evidence=F.decode(raw).records;
 if(!Array.isArray(annotations)||annotations.length>1024)throw Error('Invalid annotation list');
 const pending=new Map();
 for(const r of evidence)r.findings.forEach((f,i)=>pending.set(r.documentId+':'+i,{sourceId:r.sourceId,index:i,f}));
 const total=pending.size, mapped=[];
 for(const a of annotations){
  const key=a.documentId+':'+a.findingIndex, orig=pending.get(key);
  if(!orig||!text(a.context,900)||!text(a.function,400)||!text(a.limit,900)||!modes.includes(a.disposition)||
     !Array.isArray(a.baselineKeys)||new Set(a.baselineKeys).size!==a.baselineKeys.length||a.baselineKeys.length>8||
     !a.baselineKeys.every(x=>keys.has(x))||(a.disposition==='reuse-reference'&&!a.baselineKeys.length))throw Error('Invalid or duplicate source annotation');
  pending.delete(key);
  mapped.push({sourceId:orig.sourceId,findingIndex:orig.index,reportedFinding:orig.f.summary,sourceRanges:orig.f.starts,
   context:a.context,function:a.function,limit:a.limit,disposition:a.disposition,baseline:a.baselineKeys.map(k=>keys.get(k)),
   equivalenceVerified:false});
 }
 mapped.sort((a,b)=>a.sourceId===b.sourceId?a.findingIndex-b.findingIndex:a.sourceId<b.sourceId?-1:1);
 return F.encode({schema:'cgx.source.understanding/1',overlaySHA256:hash(raw),baselineSHA256:hash(F.encode(catalog.index)),rows:mapped,
   coverage:{mapped:mapped.length,ofSelectedFindings:total,remaining:pending.size,allSourcesUnderstood:false},
   promoted:false,authority:'none'});
}
