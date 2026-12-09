import {FiveTritObject as F,sha256} from './reference.mjs';
const hash=x=>sha256(Buffer.from(x));
const text=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n;
const tags=['source-provenance','representation','review-authority','social-consent','runtime-verification'];
export function bindSourceEvidence(queue,witnesses){
 if(!Array.isArray(witnesses)||!witnesses.length||witnesses.length>32)throw Error('Evidence batch bounds');
 const drive=new Map(queue.rows.filter(x=>x.kind==='drive').map(x=>[x.key,x])), seen=new Set();
 const records=witnesses.map(w=>{
  const row=drive.get(w.documentId);
  if(!row||row.state!=='unresolved'||seen.has(row.id))throw Error('Evidence source is missing, held, or repeated');
  seen.add(row.id);
  if(!text(w.revisionId,512)||!text(w.sourceTab,128)||!Array.isArray(w.paragraphs)||!w.paragraphs.length||w.paragraphs.length>32||
    !Array.isArray(w.findings)||!w.findings.length||w.findings.length>32)throw Error('Invalid selected observation');
  let last=-1;
  const excerpts=w.paragraphs.map(p=>{
   if(!Number.isSafeInteger(p.start)||!Number.isSafeInteger(p.end)||p.start<last||p.end<=p.start||!text(p.text,4096))
    throw Error('Invalid or unordered text range');
   last=p.end;
   return {start:p.start,end:p.end,textSHA256:hash(p.text)};
  });
  const findings=w.findings.map(f=>{
   if(!tags.includes(f.facet)||!text(f.summary,500)||!Array.isArray(f.starts)||!f.starts.length||
     new Set(f.starts).size!==f.starts.length||!f.starts.every(n=>excerpts.some(p=>p.start===n)))
    throw Error('Finding needs a reviewed range');
   return {facet:f.facet,summary:f.summary,starts:f.starts};
  });
  return {sourceId:row.id,documentId:w.documentId,revisionReported:w.revisionId,sourceTab:w.sourceTab,excerpts,findings,
   contentCoverage:'selected-paragraphs',rawSourceDownloaded:false,queueStateChanged:false};
 }).sort((a,b)=>a.sourceId<b.sourceId?-1:a.sourceId>b.sourceId?1:0);
 return F.encode({schema:'cgx.source.evidence-overlay/1',queueSHA256:hash(F.encode(queue.manifest)),records,execution:false,authority:'none'});
}
