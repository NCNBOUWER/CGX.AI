import {readFileSync} from 'node:fs';
import {FiveTritObject as F,sha256} from './reference.mjs';
const text=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max;
const identifier=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(v);
const required=['id','label','owner','purpose','local','web','status','proposedPath','liveVerified'];
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export const loadSurfaceAsset=()=>readFileSync(new URL('../definitions/web2-surfaces.ft5',import.meta.url),'utf8');
export function parseSurfaceMap(body){
 const d=F.decode(body);
 if(!exact(d,['schema','state','repo','site','groups','relations'])||d.schema!=='cgx.web2.surface-map/1'||d.state!=='review-contract'||d.repo!=='NCNBOUWER/CGX.AI'||d.site!=='https://romer.industries/'||!Array.isArray(d.groups)||!d.groups.length||d.groups.length>16||!Array.isArray(d.relations)||d.relations.length>160)throw Error('Invalid review surface map');
 const groupIds=new Set(),routeIds=new Set(),paths=new Set();
 for(const g of d.groups){
  if(!exact(g,['id','title','routes'])||!identifier(g.id)||groupIds.has(g.id)||!text(g.title,120)||!Array.isArray(g.routes)||!g.routes.length||g.routes.length>64)throw Error('Invalid surface group');
  groupIds.add(g.id);
  for(const r of g.routes){
   if(!exact(r,required)||!identifier(r.id)||routeIds.has(r.id)||!['review-only','planned'].includes(r.status)||r.liveVerified!==false||!['label','owner','purpose','local','web'].every(k=>text(r[k],500)))throw Error('Invalid or overstated surface route');
   if(r.proposedPath!==null){
    if(typeof r.proposedPath!=='string'||!/^\/[a-zA-Z0-9-]+(?:\/[a-zA-Z0-9-]+)*$/.test(r.proposedPath)||paths.has(r.proposedPath.toLowerCase()))throw Error('Invalid or duplicate proposed path');
    paths.add(r.proposedPath.toLowerCase());
   }
   routeIds.add(r.id);
  }
 }
 const relations=new Set();
 for(const edge of d.relations){
  if(!Array.isArray(edge)||edge.length!==2||edge[0]===edge[1]||!edge.every(id=>routeIds.has(id)))throw Error('Unknown surface relation');
  const k=edge.join('/');if(relations.has(k))throw Error('Duplicate relation');relations.add(k);
 }
 return d;
}
export function inspectSurface(id, mode='web',body=loadSurfaceAsset()){
 if(!['local','web'].includes(mode))throw Error('Use local or web mode');
 const d=parseSurfaceMap(body);
 const route=d.groups.flatMap(g=>g.routes).find(r=>r.id===id);
 if(!route)throw Error('Unknown surface');
 return F.encode({schema:'cgx.web2.surface-receipt/1',id,mode,owner:route.owner,status:route.status,
  projection:route[mode],related:d.relations.filter(([a])=>a===id).map(([,b])=>b),proposedPath:route.proposedPath,
  mapSHA256:sha256(Buffer.from(body)),liveVerified:false,authority:'none',executed:false});
}
