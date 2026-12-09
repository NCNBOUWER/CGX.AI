// Extracted unchanged compute bodies from the prior synthetic fixture. SHA256 e3032292c1d15d4f7c31e38fa4583c2f70eebe0dfe5c6cbd57f359093f746570
const E=(()=>{
 const phi=(1+Math.sqrt(5))/2,a=1/phi,eps=1e-9;
 const V=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])V.push([x,y,z]);
 for(const x of [-1,1])for(const y of [-1,1])V.push([0,x*a,y*phi],[x*a,y*phi,0],[x*phi,0,y*a]);
 const add=(p,q)=>p.map((x,i)=>x+q[i]),sub=(p,q)=>p.map((x,i)=>x-q[i]),scale=(p,n)=>p.map(x=>x*n),dot=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0),norm=p=>Math.hypot(...p);
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],mean=l=>scale(l.reduce(add,[0,0,0]),1/l.length);
 const planes=new Map();
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)for(let k=j+1;k<V.length;k++){
   let n=cross(sub(V[j],V[i]),sub(V[k],V[i]));if(norm(n)<eps)continue;n=scale(n,1/norm(n));
   let offs=dot(n,V[i]), ds=V.map(v=>dot(n,v)-offs);
   if(ds.some(x=>x>eps)&&ds.some(x=>x<-eps))continue;
   if(offs<0){n=scale(n,-1);offs=-offs;}
   const ids=ds.map((x,p)=>Math.abs(x)<eps?p:-1).filter(p=>p>=0);if(ids.length!==5)continue;
   const key=ids.join(',');
   if(planes.has(key))continue;
   const centre=mean(ids.map(p=>V[p])),u=sub(V[ids[0]],centre),v=cross(n,u);
   const ordered=ids.slice().sort((p,q)=>{const ang=id=>Math.atan2(dot(sub(V[id],centre),v),dot(sub(V[id],centre),u));return ang(p)-ang(q)});
   planes.set(key,{n,offs,centre,ordered});
 }
 const faces=[...planes.values()].sort((x,y)=>{for(let i=0;i<3;i++){const d=x.centre[i]-y.centre[i];if(Math.abs(d)>eps)return d}return 0;});
 const cells=faces.flatMap((f,i)=>f.ordered.map((p,j)=>({index:i*5+j,face:i,sector:j,vertices:[f.centre,V[p],V[f.ordered[(j+1)%5]]]})));
 const trit=i=>{if(!Number.isInteger(i)||i<0||i>=60)throw Error('60-cell token out of range');return i.toString(3).padStart(5,'0')};
 const pathOf=is=>{if(!Array.isArray(is)||!is.length||is.length>8)throw Error('Bounded path required');return is.map(trit).join('/')};
 const det=(a,b,c)=>dot(a,cross(b,c));
 function pick(p){if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error('Finite 3D point required');
   if(faces.some(f=>dot(f.n,p)-f.offs>eps))return null;
   for(const c of cells){let [a,b,d]=c.vertices,k=det(a,b,d);const q=[det(p,b,d)/k,det(a,p,d)/k,det(a,b,p)/k];
     if(q.every(x=>x>=-eps)&&q.reduce((s,x)=>s+x,0)<=1+eps)return c.index;}
   return null;
 }
 function childFrame(i){const w=[[0,0,0],...cells[i].vertices];let weights=w.map((_,j)=>{const [p,q,r]=w.filter((_,k)=>k!==j);return norm(cross(sub(q,p),sub(r,p)))/2});
   const sum=weights.reduce((a,b)=>a+b,0),centre=w.map((v,j)=>scale(v,weights[j]/sum)).reduce(add,[0,0,0]);
   const volume=Math.abs(det(...cells[i].vertices))/6,inradius=3*volume/sum;
   return {centre,factor:inradius*.82/Math.sqrt(3)};
 }
 const obj={id:'urn:cgx:review:raphael-environment60',marker:174,schema:'cgx.environment60.review/0.1',boundary:'12 pentagons / 60 surface triangles / 60 interior tetrahedral volumes',clockDomain:[0,60],rootEnvironment:{medium:'air',n1:1,n2:1.5},operator:'raphael.optics.normal-incidence-reflectance/1',boundaryPolicy:'lowest ordinal wins shared faces or apex',maxLevels:3};
 function resolve(p,levels,t){if(!Number.isInteger(levels)||levels<1||levels>3||!Number.isFinite(t))throw Error('Invalid depth or time');
   let f=[],cursor=p.slice(),medium={...obj.rootEnvironment};
   if(t<0||t>=60)return {state:'OUTSIDE_TIME'};
   for(let l=0;l<levels;l++){const i=pick(cursor);if(i===null)break;
     f.push(i);
     if(i%5===2)medium={medium:'air to synthetic water',n1:1,n2:1.33};
     if(l+1<levels){const w=childFrame(i);cursor=scale(sub(cursor,w.centre),1/w.factor);}
   }
   if(!f.length)return {state:'OUTSIDE_VOLUME'};
   const reflectance=((medium.n1-medium.n2)/(medium.n1+medium.n2))**2;
   return {state:'EVALUATED',path:pathOf(f),levels:f.length,indices:f,medium,operator:obj.operator,reflectance,unit:'1',digitalContext:'factual operator / synthetic scene',nativeExecution:false};
 }
 const stable=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(stable).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';
 async function receipt(p,l,t,hash){return {schema:'cgx.environment60.receipt/0.1',object:obj.id,revision:await hash(stable({obj,V,faces,cells})),query:{p,l,t},result:resolve(p,l,t),signed:false}};
 async function replay(r,hash){try{return stable(r)===stable(await receipt(r.query.p,r.query.l,r.query.t,hash))}catch{return false}}
 return {phi,V,faces,cells,trit,pathOf,pick,childFrame,obj,resolve,receipt,replay,stable,det,add,scale,mean};
})();
const TG=(()=>{
const profiles={fixture:'Use the built-in evidence record',present:'Verified local override',absent:'Verified no local override',pending:'Not hydrated',conflict:'Conflicting records',withheld:'Withheld',unauthorized:'Not authorized'};
function route(p,t,limit){
 if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||!Number.isFinite(t))throw Error('A finite position and time are required');
 if(t<0||t>=60)return {state:'OUTSIDE_TIME',indices:[]};
 let q=p.slice(),is=[];
 for(let j=0;j<limit;j++){const i=E.pick(q);if(i===null)break;is.push(i);if(j+1<limit){const f=E.childFrame(i);q=q.map((x,d)=>(x-f.centre[d])/f.factor)}}
 return {state:is.length?'LOCATED':'OUTSIDE_VOLUME',indices:is};
}
function compute(q){
 const {p,t,requestedDepth,allowedDepth,requestedH,allowedH,profile}=q;
 if(![requestedDepth,allowedDepth].every(x=>Number.isInteger(x)&&x>=1&&x<=3)||![requestedH,allowedH].every(x=>Number.isInteger(x)&&x>=0&&x<=3)||!Object.hasOwn(profiles,profile))throw Error('Invalid scope or evidence profile');
 const effectiveH=Math.min(requestedH,allowedH),base={effectiveH,requestedH,allowedH,requestedDepth,allowedDepth,profile};
 if(effectiveH===0)return {...base,state:'IDENTITY_ONLY',claim:null,execution:false};
 if(effectiveH>=2&&(profile==='unauthorized'||profile==='withheld'))return {...base,state:'ACCESS_HELD',claim:{trit:0,status:profile==='unauthorized'?'NOT_AUTHORISED':'WITHHELD',scope:{object:E.obj.id,time:t,claim:'requested local environment override; cell withheld'}},execution:false};
 const depth=effectiveH===1?1:Math.min(allowedDepth,requestedDepth);
 const g=route(p,t,depth);if(g.state!=='LOCATED')return {...base,state:g.state,claim:null,execution:false};
 const indices=g.indices,path=E.pathOf(indices),scope={object:E.obj.id,path,time:t,claim:'local environment override present at finest requested cell'};
 if(effectiveH===1)return {...base,state:'GEOMETRY_ONLY',path,claim:null,execution:false};
 if(allowedDepth<requestedDepth)return {...base,state:'DEPTH_HELD',path,claim:null,execution:false};
 if(indices.length<requestedDepth)return {...base,state:'COARSE_CELL_ONLY',path,claim:null,execution:false,scope:{...scope,claim:'deeper cell not resolved; no deeper result claimed'}};
 const leaf=indices.at(-1);
 const evidence=profile==='fixture'?(leaf%5===2?'present':'absent'):profile;
 const trit={present:1,absent:-1,pending:0,conflict:0}[evidence];
 const status={present:'SUPPORTED',absent:'REFUTED',pending:'NOT_CACHED',conflict:'CONFLICT'}[evidence],claim={trit,status,scope};
 let medium={...E.obj.rootEnvironment};
 for(const i of indices.slice(0,-1))if(i%5===2)medium={medium:'air to synthetic water',n1:1,n2:1.33};
 if(trit===0)return {...base,state:'EVIDENCE_HELD',path,claim,execution:false,parentPreview:{...medium,status:'parent only; not evidence of child state'}};
 if(trit===1)medium={medium:'air to synthetic water',n1:1,n2:1.33};
 const reflectance=((medium.n1-medium.n2)/(medium.n1+medium.n2))**2;
 return {...base,state:'EVALUATED',path,claim,execution:true,origin:trit===1?'verified local override (fixture)':'override absent in scope; inherited parent',reflectance,unit:'1',operator:E.obj.operator,nativeExecution:false};
}
async function receipt(q,hash){
 const computed=compute(q);if(computed.effectiveH<3||computed.state!=='EVALUATED')throw Error('An H3 permitted computation is required to export a local replay receipt');
 return {schema:'cgx.environment60.hydration-receipt/0.1',object:E.obj.id,revision:await hash(E.stable({object:E.obj,cells:E.cells,policy:'typed-environment-review/0.1'})),query:q,result:computed,signed:false};
}
async function replay(r,scope,hash){try{if(Math.min(scope.allowedH,scope.requestedH)<3||r.query.allowedH>scope.allowedH||r.query.allowedDepth>scope.allowedDepth||r.query.profile!==scope.profile)return false;return E.stable(await receipt(r.query,hash))===E.stable(r)}catch{return false}}
function calibration(allowedH=3){if(!Number.isInteger(allowedH)||allowedH<0||allowedH>3)throw Error('Invalid calibration boundary');
 const base={facet:'calibration/normal-incidence-reference',allowedH,independent:true,source:'synthetic calibration only',nativeExecution:false};
 if(allowedH<2)return {...base,state:'CALIBRATION_HELD',execution:false};
 const n1=1,n2=1.5;return {...base,state:'CALIBRATION_EVALUATED',execution:true,reflectance:((n1-n2)/(n1+n2))**2,unit:'1'};}
return {profiles,route,compute,receipt,replay,calibration};
})();

export {E,TG};
