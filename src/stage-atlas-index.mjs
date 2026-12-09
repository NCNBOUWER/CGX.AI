import {readFileSync,existsSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
import {buildLibrary} from './baseline-library.mjs';
import {stageIds} from './stage-export.mjs';
import {crosswalkFT5} from './crosswalk.mjs';
const root=p=>new URL('../'+p,import.meta.url);
const get=p=>readFileSync(root(p),'utf8');
const hash=x=>sha256(Buffer.from(x));
export function stageAtlasFiles(){
 const lib=buildLibrary(), cross=F.decode(crosswalkFT5()).families.find(x=>x.name==='S');
 const rawPolicy=get('definitions/stage-operation-contract.ft5'),policy=F.decode(rawPolicy);
 const supplemental=F.decode(get('stages/tool-bindings.ft5'));
 if(supplemental.schema!=='cgx.stage.supplemental-tools/1'||supplemental.authority!=='none'||
    new Set(supplemental.tools.map(x=>x.entry)).size!==supplemental.tools.length||
    !supplemental.tools.every(x=>stageIds.includes(x.stage)&&x.state==='local-reference'))throw Error('Invalid supplemental tool registry');
 const files=new Map(),stages=[];
 for(const [i,stage] of stageIds.entries()){
  const label=cross.entries.find(x=>x.id===stage).label;
  const items=lib.index.entries.filter(x=>x.stage===stage), required=policy.stages[i];
  if(required.stage!==stage)throw Error('Stage policy mismatch');
  const skills=items.filter(x=>x.category==='skill').map(x=>{
   const d=lib.open(x.key).definition;return {key:x.key,state:d.status,input:d.input,output:d.output,operator:d.operator,requires:d.requires};
  });
  const tools=items.filter(x=>x.category==='tool').map(x=>{
   const d=lib.open(x.key).definition;return {key:x.key,state:x.state,entry:d.entry};
  });
  const index='stages/'+stage+'/index.ft5';
  const structure=i>=4?'stages/'+stage+'/structures.ft5':'src/s0-s3-library.mjs';
  tools.push(...supplemental.tools.filter(x=>x.stage===stage));
  const training=i===2?['stages/S2/training/training.ft5']:i===5?['stages/S5/training/address-view.request.ft5','stages/S5/training/address-view.input.ft5','stages/S5/training/peer-handoff.request.ft5']:[];
  const programs=i===15?['stages/S15/source-review.program.ft5','stages/S15/source-review.example.ft5']:[];
  for(const p of [structure,...training,...programs,...tools.map(t=>t.entry)])if(!existsSync(root(p)))throw Error('Missing stage artifact: '+p);
  const map={schema:'cgx.stage.atlas.index/1',stage,label,structure,training,programs,items,skills,tools,requirements:required.requires,pending:required.pending,
    structuralHydration:[1,2,3,4],authority:'none',deployment:false};
  const text=F.encode(map);
  files.set(index,text);stages.push({stage,label,index,sha256:hash(text),members:items.length,skills:skills.length,tools:tools.length});
 }
 const shared=lib.index.entries.filter(x=>x.stage===null);
 const content=F.encode({schema:'cgx.stage.atlas.manifest/1',stages,shared,librarySHA256:hash(F.encode(lib.index)),policySHA256:hash(rawPolicy),
  extension:{registeredBeyondS15:false,note:'Extension stages require a separate contract; hydration levels are not S stages.'},authority:'none',deployment:false});
 files.set('stages/atlas.ft5',content);
 return files;
}
