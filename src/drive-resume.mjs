import {FiveTritObject as F,sha256} from './reference.mjs';
const hash=x=>sha256(Buffer.from(x)), compare=(a,b)=>a<b?-1:a>b?1:0;
const groups=['uncrawled-project-listing','retry-listing','archive-held'];
export function resumeRow(x){
 if(x?.account!==0||typeof x.id!=='string'||!/^[a-zA-Z0-9_-]{6,160}$/.test(x.id)||
  !Array.isArray(x.path)||!x.path.length||x.path.length>50||
  !x.path.every(k=>typeof k==='string'&&k.length>0&&k.length<=500)||
  !groups.includes(x.group)||typeof x.pagePending!=='boolean')throw Error('Invalid Achilles folder row');
 return {account:0,id:x.id,path:x.path,group:x.group,pagePending:x.pagePending};
}
export function readDriveResume(read){
 const raw=read('manifest.ft5'),m=F.decode(raw),rows=[],seen=new Set();
 if(!['cgx.drive.scoped-delta/1','cgx.drive.resume-checkpoint/1'].includes(m.schema)||m.scope!=='achilles-drive'||
  m.authority!=='none'||!Array.isArray(m.pendingParts)||m.pendingParts.length>200)throw Error('Invalid Achilles resume manifest');
 for(const [i,p] of m.pendingParts.entries()){
  const name='resume-'+String(i+1).padStart(3,'0')+'.ft5';
  if(p.name!==name)throw Error('Unexpected resume part name');
  const text=read(name);
  if(p.sha256!==hash(text))throw Error('Resume part digest mismatch');
  const d=F.decode(text);
  if(d.schema!=='cgx.drive.resume-part/1'||d.scope!==m.scope||d.authority!=='none'||!Array.isArray(d.rows)||d.rows.length>70)throw Error('Invalid resume part');
  for(const value of d.rows){
   const row=resumeRow(value);
   if(seen.has(row.id))throw Error('Duplicate folder ID');
   seen.add(row.id);rows.push(row);
  }
 }
 if(rows.length!==m.remainingListings||rows.filter(x=>x.group==='archive-held').length!==m.pendingArchive)throw Error('Resume manifest count mismatch');
 return {manifest:m,previousSHA256:hash(raw),rows};
}
export function chooseDriveFolders(snapshot,limit){
 if(!Number.isSafeInteger(limit)||limit<1||limit>128)throw Error('Batch size must be 1–128');
 return snapshot.rows.filter(x=>x.group!=='archive-held').sort((a,b)=>a.path.length-b.path.length||compare(a.id,b.id)).slice(0,limit);
}
export function closeDrivePass(snapshot,observations){
 const input=new Map(snapshot.rows.map(x=>[x.id,x])),selected=observations.selected,done=observations.complete;
 if(!Array.isArray(selected)||!selected.length||selected.length>128||new Set(selected).size!==selected.length||
  !selected.every(k=>input.has(k)&&input.get(k).group!=='archive-held')||
  !Array.isArray(done)||new Set(done).size!==done.length||!done.every(k=>selected.includes(k))||
  !Array.isArray(observations.discovered)||observations.discovered.length>8000)throw Error('Invalid manual Drive observations');
 const seenClosed=new Set(done);
 for(const id of done)input.delete(id);
 for(const x of observations.discovered){
  const row=resumeRow(x);
  if(!seenClosed.has(row.id)&&!input.has(row.id))input.set(row.id,row);
 }
 const rows=[...input.values()].sort((a,b)=>compare(a.id,b.id));
 if(rows.length>14000)throw Error('Resume checkpoint size bound');
 const out=new Map(),pendingParts=[];
 for(let i=0;i<rows.length;i+=70){
  const name='resume-'+String(i/70+1).padStart(3,'0')+'.ft5',body=F.encode({schema:'cgx.drive.resume-part/1',scope:'achilles-drive',rows:rows.slice(i,i+70),authority:'none'});
  out.set(name,body);pendingParts.push({name,sha256:hash(body)});
 }
 const manifest={schema:'cgx.drive.resume-checkpoint/1',scope:'achilles-drive',previousManifest:snapshot.previousSHA256,
  observedComplete:done.length,selected:selected.length,remainingListings:rows.length,pendingArchive:rows.filter(x=>x.group==='archive-held').length,
  pendingParts,observationBasis:'operator-reported-folder-listings',contentsOpened:false,authority:'none'};
 out.set('manifest.ft5',F.encode(manifest));return {out,manifest};
}
