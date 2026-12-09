export function makePortableReader(FT,sha){
 const names=Object.freeze([...Array.from({length:16},(_,i)=>'S'+i+'.ft5'),'shared.ft5']);
 const max=2621440;
 const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
 const text=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;
 const inactive=x=>x?.authority==='none'&&x.execution===false;
 const isFT5=(body)=>typeof body==='string'&&body.length>=5&&body.length<=max&&/^[012]+$/.test(body);
 const decode=body=>{if(!isFT5(body))throw Error('Invalid Five-Trit bytes');return FT.decode(body);};
 const exact=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
 const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
 function entry(row){
  if(row?.authority!=='none'||row.executed!==false||!row.item||!text(row.item.key,200)||!text(row.item.label,240)||!text(row.item.state,120)||!text(row.item.category,80)||!Object.hasOwn(row,'definition'))throw Error('Invalid or active catalogue entry');
  return row.item.key;
 }
 async function open(read,expected=null){
  if(typeof read!=='function'||!(expected===null||hex(expected)))throw Error('Invalid source or expected digest');
  const raw=await read('manifest.ft5'),manifest=decode(raw),manifestSHA256=await sha(raw);
  if(manifest.schema!=='cgx.stage.bundle/1'||!inactive(manifest)||manifest.signed!==false||!hex(manifest.librarySHA256)||!hex(manifest.policySHA256)||
     !Number.isInteger(manifest.hydration)||manifest.hydration<1||manifest.hydration>4||!Array.isArray(manifest.files)||manifest.files.length!==names.length)throw Error('Invalid manifest structure');
  if(expected!==null&&manifestSHA256!==expected)throw Error('Manifest does not match the supplied digest');
  const opened=new Map(),located=new Map();
  for(const [i,n] of names.entries()){
   const f=manifest.files[i];
   if(!exact(f,['name','sha256','octets'])||f.name!==n||!hex(f.sha256)||!Number.isSafeInteger(f.octets)||f.octets<5||f.octets>max)throw Error('Invalid file manifest');
  }
  async function load(name){
   const i=names.indexOf(name);if(i<0)throw Error('Unknown bundle section');
   if(opened.has(name))return opened.get(name);
   const body=await read(name),stamp=manifest.files[i];
   if(!isFT5(body)||body.length!==stamp.octets||await sha(body)!==stamp.sha256)throw Error('Stage readback failed: '+name);
   if(opened.has(name))return opened.get(name);
   const p=freeze(decode(body)),id=name.slice(0,-4);
   if(!inactive(p)||!Array.isArray(p.members)||p.members.length>100)throw Error('Invalid stage payload');
   if(i<16){
    if(p.schema!=='cgx.stage.package/1'||p.stage!==id||p.hydration!==manifest.hydration||p.librarySHA256!==manifest.librarySHA256||p.policySHA256!==manifest.policySHA256||!Array.isArray(p.requirements)||!Array.isArray(p.pending)||p.requirements.length>50||p.pending.length>50)throw Error('Mixed stage revision or malformed record');
    for(const v of p.requirements)entry(v);
   }else if(p.schema!=='cgx.stage.shared/1')throw Error('Invalid shared definitions');
   const next=new Map();
   for(const m of p.members){
    const key=entry(m);
    if(next.has(key)||located.has(key)||m.item.stage!==(i<16?id:null))throw Error('Duplicate or misplaced catalogue identity');
    next.set(key,m);
   }
   for(const [key,m] of next)located.set(key,{section:name,projection:m});
   opened.set(name,p);return p;
  }
  async function verifyAll(){
   for(const n of names)await load(n);
   return {schema:'cgx.portable-readback/1',files:opened.size,entries:located.size,hydration:manifest.hydration,manifestSHA256,matchedExpected:expected!==null,signed:false,authority:'none',executed:false};
  }
  function search(query){
   if(typeof query!=='string'||query.length>160)throw Error('Query bounds');
   const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
   return {verifiedSections:opened.size,totalSections:names.length,entries:[...located.values()].filter(x=>{
    const d=x.projection.item,s=[d.key,d.label,d.category,d.stage??'',d.state].join(' ').toLowerCase();
    return terms.every(t=>s.includes(t));
   }).map(x=>({...x.projection.item,section:x.section}))};
  }
  function resolve(key){
   const hit=located.get(key);
   if(!hit)throw Error(opened.size<names.length?'Entry not found in loaded sections; verify the complete bundle first':'Unknown entry');
   return {...hit,authority:'none',executed:false};
  }
  return {load,verifyAll,search,resolve,names:[...names],hydration:manifest.hydration,manifestSHA256,matchedExpected:expected!==null};
 }
 return Object.freeze({open,names});
}
