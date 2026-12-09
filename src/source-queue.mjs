import {FiveTritObject as F,sha256} from './reference.mjs';
import {makeCapacityIntake} from './capacity-intake-core.mjs';
import {makeIntakeSession} from './intake-session-core.mjs';
const intake=makeCapacityIntake(F), sessions=makeIntakeSession(F,intake);
const hash=s=>sha256(Buffer.from(s)), text=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n&&!/[\u0000-\u001f\u007f]/.test(x);
const stateOrder={'unresolved':0,'inventory-only':1,'held':2,'review-proposal':0};
const schemas={queue:'cgx.source.queue/1',part:'cgx.source.queue.part/1',register:'cgx.source.queue.identities/1'};
const LIMIT=24000, SIZE=96;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const driveId=s=>{
 const match=s.match(/^https:\/\/(?:docs|drive)\.google\.com\/(?:document|spreadsheets|presentation|file|forms)\/d\/([a-zA-Z0-9_-]{6,160})(?:\/|$)/);
 return match?.[1]??null;
};
function make(kind,key,state,title=null,locator=null,body=null){
 if(!['drive','web','registry','local','git','proposal'].includes(kind)||!text(key,4096)||!Object.hasOwn(stateOrder,state)||
   (title!==null&&!text(title,500))||(locator!==null&&!text(locator,4096)))throw Error('Invalid source row');
 if((kind==='proposal')!==(state==='review-proposal')||(kind==='proposal')!==(body!==null))throw Error('Invalid proposal state');
 if(body!==null&&(intake.verify(F.encode(body)).execution!==false||hash(F.encode(body))!==key))throw Error('Invalid proposal body');
 return {id:hash(F.encode([kind,key])),kind,key,state,title,locator,body,authority:'none'};
}
const entryFile=i=>'part-'+String(i+1).padStart(4,'0')+'.ft5';
const titleOf=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,500)||null:null;
export function mergeSources(inputs,backlog=0){
 if(!Array.isArray(inputs)||inputs.length>256||!Number.isSafeInteger(backlog)||backlog<0)throw Error('Input bounds');
 const rows=new Map();
 const add=row=>{
  const old=rows.get(row.id);
  if(!old){if(rows.size>=LIMIT)throw Error('Queue size limit');rows.set(row.id,row);return;}
  const superior=stateOrder[row.state]>stateOrder[old.state]?row.state:old.state;
  const pick=(a,b)=>[a,b].filter(x=>x!==null).sort(cmp)[0]??null;
  // An inventory hold cannot be undone by a session containing the same ID.
  rows.set(row.id,make(row.kind,row.key,superior,pick(old.title,row.title), superior==='held'?null:pick(old.locator,row.locator),row.body));
 };
 for(const input of inputs){
  if(input.type==='session'){
   const s=sessions.open(input.raw);
   for(const {locator} of s.references){
    const drive=driveId(locator),k=drive?'drive':locator.startsWith('registry:')?'registry':'web';
    add(make(k,drive??locator,'unresolved',null,locator));
   }
   for(const body of s.batch.proposals)add(make('proposal',hash(F.encode(body)),'review-proposal',null,null,body));
  }else if(input.type==='drive'){
   const s=JSON.parse(input.raw);
   if(s?.schema!=='cgx.drive.private-inventory/1'||!Array.isArray(s.entries)||s.entries.length>LIMIT)throw Error('Invalid Drive inventory');
   for(const x of s.entries){
    if(typeof x.id!=='string'||!/^[A-Za-z0-9_-]{6,160}$/.test(x.id)||typeof x.disposition!=='string')throw Error('Invalid Drive inventory row');
    const state=x.disposition==='staged-reference-only'?'unresolved':x.disposition.startsWith('held-')?'held':'inventory-only';
    const url=state!=='held'&&typeof x.url==='string'&&driveId(x.url)===x.id?x.url:null;
    add(make('drive',x.id,state==='unresolved'&&!url?'inventory-only':state,titleOf(x.title),url));
   }
  }else if(input.type==='identities'){
   const s=JSON.parse(input.raw);
   if(s?.schema!==schemas.register||!Array.isArray(s.identities)||s.identities.length>LIMIT)throw Error('Invalid source register');
   for(const x of s.identities){
    if(!text(x.label,500))throw Error('Missing source label');
    if(x.kind==='local'&&text(x.host,100)&&text(x.path,1024))
     add(make('local',F.encode([x.host,x.path]),'unresolved',x.label,null));
    else if(x.kind==='git'&&typeof x.repo==='string'&&/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(x.repo)&&typeof x.revision==='string'&&/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(x.revision))
     add(make('git',x.repo.toLowerCase()+'@'+x.revision,'unresolved',x.label,null));
    else throw Error('Register supports explicit local identifiers or immutable Git revisions');
   }
  }else throw Error('Unknown input type');
 }
 return serialize([...rows.values()].sort((a,b)=>cmp(a.id,b.id)),backlog);
}
function serialize(rows,backlog){
 const files=new Map(), parts=[],counts={},states={},proposalFunctions={};
 for(const x of rows){counts[x.kind]=(counts[x.kind]??0)+1;states[x.state]=(states[x.state]??0)+1;for(const f of x.body?.interface.functions??[])proposalFunctions[f]=(proposalFunctions[f]??0)+1;}
 for(let i=0;i<rows.length;i+=SIZE){
  const slice=rows.slice(i,i+SIZE),p=entryFile(i/SIZE),body=F.encode({schema:schemas.part,rows:slice});
  files.set(p,body);parts.push({path:p,sha256:hash(body),records:slice.length});
 }
 const manifest={schema:schemas.queue,records:rows.length,backlog,counts,states,proposalFunctions,parts,execution:false,authority:'none'};
 files.set('manifest.ft5',F.encode(manifest));return {manifest,files,rows};
}
export function verifyQueue(read){
 const raw=read('manifest.ft5'),m=F.decode(raw);
 if(m?.schema!==schemas.queue||!Array.isArray(m.parts)||m.parts.length>LIMIT/SIZE||!Number.isSafeInteger(m.backlog)||m.backlog<0)throw Error('Invalid queue manifest');
 const rows=[];
 for(let i=0;i<m.parts.length;i++){
  const p=m.parts[i],path=entryFile(i),rawPart=read(path),decoded=F.decode(rawPart);
  if(p.path!==path||p.sha256!==hash(rawPart)||decoded?.schema!==schemas.part||!Array.isArray(decoded.rows)||p.records!==decoded.rows.length||p.records>SIZE)throw Error('Queue part does not verify');
  rows.push(...decoded.rows.map(x=>{
   const row=make(x.kind,x.key,x.state,x.title,x.locator,x.body);
   if(F.encode(row)!==F.encode(x)||row.id!==x.id)throw Error('Noncanonical source row');
   return row;
  }));
 }
 if(new Set(rows.map(r=>r.id)).size!==rows.length||rows.some((r,i)=>i&&cmp(rows[i-1].id,r.id)>=0))throw Error('Duplicate or unordered source rows');
 const expected=serialize(rows,m.backlog);
 if(expected.files.get('manifest.ft5')!==raw)throw Error('Noncanonical queue manifest');
 return expected;
}
export function nextReview(rows,kind=null,limit=12){
 if(!Number.isSafeInteger(limit)||limit<1||limit>64)throw Error('Review limit must be 1–64');
 const action={drive:'verify-selected-source-and-rights',local:'confirm-local-scope-and-fingerprint',git:'review-pinned-revision',web:'resolve-authorised-reference',registry:'resolve-registered-source',proposal:'compare-proposal-with-baseline'};
 return rows.filter(x=>(!kind||x.kind===kind)&&['unresolved','review-proposal'].includes(x.state)).slice(0,limit)
   .map(x=>({id:x.id,kind:x.kind,title:x.title,state:x.state,next:action[x.kind],execution:false}));
}
