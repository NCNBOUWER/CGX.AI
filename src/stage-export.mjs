import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {buildLibrary} from './baseline-library.mjs';

export const stageIds=Object.freeze(Array.from({length:16},(_,i)=>'S'+i));
const nameFor=s=>s+'.ft5';
const hash=x=>sha256(Buffer.from(x));
const policyPath=new URL('../definitions/stage-operation-contract.ft5',import.meta.url);
const rawPolicy=()=>readFileSync(policyPath,'utf8');
const maxFile=2621440;
const level=h=>{if(!Number.isInteger(h)||h<1||h>4)throw Error('Select H1 through H4');return h;};
function model(){
 const L=buildLibrary(),raw=rawPolicy(),p=F.decode(raw),entries=L.index.entries,byKey=new Map(entries.map(x=>[x.key,x]));
 if(p.schema!=='cgx.stage.operation-contract/1'||p.maxHydration!==4||!Array.isArray(p.stages)||p.stages.length!==16)throw Error('Stage contract mismatch');
 for(const [i,e] of p.stages.entries()){
  if(e.stage!==stageIds[i]||!Array.isArray(e.requires)||!e.requires.length||new Set(e.requires).size!==e.requires.length||!e.requires.every(k=>byKey.has(k))||!Array.isArray(e.pending)||!e.pending.length)throw Error('Unresolved stage prerequisite');
 }
 return {L,p,entries,byKey,indexSHA256:hash(F.encode(L.index)),policySHA256:hash(raw)};
}
function stageOut(ctx,id,h){
 const stage=ctx.p.stages.find(x=>x.stage===id);
 if(!stage)throw Error('Unknown S stage');
 const members=ctx.entries.filter(e=>e.stage===id).map(e=>ctx.L.open(e.key,e.category==='structure'?h:undefined));
 const requirements=stage.requires.map(k=>ctx.L.open(k));
 const payload={schema:'cgx.stage.package/1',stage:id,hydration:h,librarySHA256:ctx.indexSHA256,policySHA256:ctx.policySHA256,
  members,requirements,pending:stage.pending,qualification:'definitions and bounded local references only',authority:'none',execution:false};
 return F.encode(payload);
}
export function exportStage(id,h=4){
 return stageOut(model(),id,level(h));
}
export function buildBundle(h=4){
 level(h);
 const ctx=model(),files=new Map(stageIds.map(s=>[nameFor(s),stageOut(ctx,s,h)]));
 files.set('shared.ft5',F.encode({schema:'cgx.stage.shared/1',members:ctx.entries.filter(e=>e.stage===null).map(e=>ctx.L.open(e.key)),authority:'none',execution:false}));
 const manifest=F.encode({schema:'cgx.stage.bundle/1',hydration:h,librarySHA256:ctx.indexSHA256,policySHA256:ctx.policySHA256,
  files:[...files].map(([name,body])=>({name,sha256:hash(body),octets:body.length})),signed:false,authority:'none',execution:false});
 files.set('manifest.ft5',manifest);return files;
}
export function verifyBundle(fetch, againstCurrent=false){
 if(typeof fetch!=='function')throw Error('Supply a file reader');
 const manifestBody=fetch('manifest.ft5'),m=F.decode(manifestBody);
 const allowed=[...stageIds.map(nameFor),'shared.ft5'];
 if(m.schema!=='cgx.stage.bundle/1'||!Array.isArray(m.files)||m.files.length!==allowed.length||m.signed!==false||m.authority!=='none'||m.execution!==false)throw Error('Invalid bundle manifest');
 level(m.hydration);
 if(againstCurrent){
  const expected=buildBundle(m.hydration);
  if(expected.get('manifest.ft5')!==manifestBody)throw Error('Manifest differs from current definitions');
 }
 for(const [i,path] of allowed.entries()){
  const e=m.files[i];if(e.name!==path)throw Error('Manifest names are not canonical');
  const b=fetch(path);
  if(typeof b!=='string'||b.length>maxFile||e.octets!==b.length||hash(b)!==e.sha256)throw Error('Stage digest or size mismatch: '+path);
  const d=F.decode(b);
  if(d.authority!=='none'||d.execution!==false||!Array.isArray(d.members)||!d.members.every(x=>x?.executed===false&&x.authority==='none'))throw Error('Unsafe or malformed stage record');
  if(i<stageIds.length){
   if(d.schema!=='cgx.stage.package/1'||d.stage!==stageIds[i]||d.hydration!==m.hydration||d.librarySHA256!==m.librarySHA256||d.policySHA256!==m.policySHA256)throw Error('Stage and manifest mismatch');
  }else if(d.schema!=='cgx.stage.shared/1')throw Error('Invalid shared definitions');
 }
 return {schema:'cgx.stage.bundle-verification/1',hydration:m.hydration,stages:16,files:17,manifestSHA256:hash(manifestBody),matchesCurrent:againstCurrent,signed:false,execution:false};
}
