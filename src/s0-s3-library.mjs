import { FiveTritObject as F } from './reference.mjs';
import { facetAddress } from './toolkit.mjs';

const source={
 "0": [
  [
   "S001",
   "Object-first architecture",
   "Information persists independently of applications",
   "objectId:id definitionHash:hash viewId:id"
  ],
  [
   "S002",
   "Application inversion",
   "Applications become temporary capability providers",
   "objectId:id providerId:id contractId:id"
  ],
  [
   "S003",
   "Representation independence",
   "One object supports multiple file and interface representations",
   "objectId:id representation:form decodedHash:hash"
  ],
  [
   "S004",
   "Universatile composition",
   "Reuse capabilities across otherwise independent domains",
   "objectId:id capabilityId:id consumerId:id"
  ],
  [
   "S005",
   "Sparse filespace",
   "Unused structures remain logical rather than physically allocated",
   "parentId:id slot:slot materialized:bool"
  ],
  [
   "S006",
   "Persistent object identity",
   "Identity survives revision, relocation and representation changes",
   "objectId:id fromRevision:hash toRevision:hash"
  ],
  [
   "S007",
   "Living object lifecycle",
   "Update an existing object instead of repeatedly replacing it",
   "objectId:id revision:hash state:lifecycle"
  ],
  [
   "S008",
   "Recursive object composition",
   "Objects contain or reference independently resolvable objects",
   "parentId:id childId:id childRevision:hash"
  ],
  [
   "S009",
   "Independent facets",
   "Different capabilities remain separately qualified",
   "objectId:id facetId:id ceiling:hydration"
  ],
  [
   "S010",
   "Contextual capability generation",
   "Generate the required interface or operation from object context",
   "objectId:id contextId:id requestedFacet:id"
  ],
  [
   "S011",
   "Local-first architecture",
   "Preserve useful functionality without continuous network access",
   "objectId:id offline:bool localReceipt:hash"
  ],
  [
   "S012",
   "Host negotiation",
   "Select available hardware, engines, permissions and representations",
   "nodeId:id contractId:id hostAvailable:bool"
  ],
  [
   "S013",
   "Open interoperability",
   "Bridge existing applications rather than require wholesale replacement",
   "sourceType:id targetType:id adapterId:id"
  ],
  [
   "S014",
   "Frontier",
   "Retain unresolved structure without fabricating its contents",
   "objectId:id questionId:id resolved:bool"
  ],
  [
   "S015",
   "Canonical reconciliation",
   "Resolve divergent implementations into one governed architecture",
   "objectId:id proposedRevision:hash decision:decision"
  ]
 ],
 "1": [
  [
   "S016",
   "Traditional source files",
   "Preserve readable Python, JavaScript, TypeScript, HTML and other languages",
   "sourceId:id sourceHash:hash octets:count"
  ],
  [
   "S017",
   "Machine-executable files",
   "Retain conventional compiled and interpreted execution",
   "sourceId:id media:mime executable:bool"
  ],
  [
   "S018",
   "Human–machine hybrid files",
   "Combine readable descriptions with executable capabilities",
   "sourceId:id viewId:id bodySchema:id"
  ],
  [
   "S019",
   "Self-contained HTML carriers",
   "Package interface, logic and selected data in a portable file",
   "sourceId:id media:mime offline:bool"
  ],
  [
   "S020",
   "Binary companion carriers",
   "Preserve machine-oriented object representation",
   "sourceId:id sourceHash:hash doorHash:hash"
  ],
  [
   "S021",
   "Hybrid CGX files",
   "Combine native payloads, manifests and semantic overlays",
   "sourceId:id semanticSchema:id doorHash:hash"
  ],
  [
   "S022",
   "Fractalized hybrid files",
   "Recursively compose independently resolvable hybrid objects",
   "sourceId:id childId:id ceiling:hydration"
  ],
  [
   "S023",
   "Native CGX carriers",
   "Persistent identity, source references, state and capability contracts",
   "objectId:id revision:hash authority:authority"
  ],
  [
   "S024",
   "Embedded source manifests",
   "Preserve original sources and dependencies",
   "sourceId:id manifestHash:hash entryCount:count"
  ],
  [
   "S025",
   "Embedded runtime descriptors",
   "Declare supported execution environments",
   "descriptorId:id runtimeId:id authority:authority"
  ],
  [
   "S026",
   "Embedded interface descriptors",
   "Generate or restore object-specific views",
   "descriptorId:id viewId:id representation:form"
  ],
  [
   "S027",
   "Embedded capability descriptors",
   "Declare reusable functions and required permissions",
   "descriptorId:id capabilityId:id revision:hash"
  ],
  [
   "S028",
   "Embedded provenance",
   "Preserve evidence and revision lineage",
   "sourceId:id originId:id sourceHash:hash"
  ],
  [
   "S029",
   "Embedded reconstruction instructions",
   "Reassemble source representations when required",
   "sourceId:id reconstructionId:id sourceHash:hash"
  ],
  [
   "S030",
   "Portable offline readers",
   "Open supported carriers without a dedicated network service",
   "sourceId:id readerId:id offline:bool"
  ],
  [
   "S031",
   "External payload references",
   "Avoid embedding large or restricted resources unnecessarily",
   "sourceId:id occurrenceId:id expectedHash:hash"
  ],
  [
   "S032",
   "Mixed embedded/referenced payloads",
   "Balance portability, rights, size and hydration cost",
   "sourceId:id embeddedCount:count referencedCount:count"
  ],
  [
   "S033",
   "Exact source restoration",
   "Reconstruct retained source bytes",
   "originalHash:hash restoredHash:hash exact:bool"
  ],
  [
   "S034",
   "Semantic restoration",
   "Reconstruct meaning under declared equivalence criteria",
   "inputSchema:id outputSchema:id valueHash:hash"
  ],
  [
   "S035",
   "Functional restoration",
   "Reconstruct behavior under qualified execution conditions",
   "sourceId:id behaviorId:id qualified:bool"
  ]
 ],
 "2": [
  [
   "S036",
   "`.cgx`",
   "General CGX carrier",
   "objectId:id revision:hash format:form"
  ],
  [
   "S037",
   "`.cgx.html`",
   "Browser-readable CGX projection",
   "objectId:id templateId:id media:mime"
  ],
  [
   "S038",
   "`.cgx.ai`",
   "CGX interface and intelligence carrier",
   "objectId:id modelDescriptor:id definitionHash:hash"
  ],
  [
   "S039",
   "`.ai.cgx`",
   "AI model represented as a CGX object",
   "objectId:id roleId:id definitionHash:hash"
  ],
  [
   "S040",
   "`.cgx.pdf`",
   "CGX overlay associated with a PDF",
   "objectId:id viewId:id media:mime"
  ],
  [
   "S041",
   "Compound extension semantics",
   "Distinguish carrier role from underlying payload",
   "sourceId:id formatId:id media:mime"
  ],
  [
   "S042",
   "Native-format preservation",
   "Retain the original file format where necessary",
   "sourceId:id sourceHash:hash declaredMedia:mime"
  ],
  [
   "S043",
   "Interfile conversion",
   "Translate between supported representations",
   "inputSchema:id outputSchema:id adapterId:id"
  ],
  [
   "S044",
   "Conversion registry",
   "Declare source and destination capabilities",
   "adapterId:id inputType:id outputType:id"
  ],
  [
   "S045",
   "Conversion planning",
   "Determine transformation before execution",
   "sourceType:id targetType:id requestedCeiling:hydration"
  ],
  [
   "S046",
   "Reversible conversion",
   "Preserve exact reconstruction where possible",
   "originalHash:hash recoveredHash:hash inverse:bool"
  ],
  [
   "S047",
   "Loss-aware conversion",
   "Explicitly identify unsupported or discarded information",
   "sourceId:id lossClass:loss declared:bool"
  ],
  [
   "S048",
   "Conversion lineage",
   "Link every derivative to its originating source",
   "sourceHash:hash adapterId:id resultHash:hash"
  ],
  [
   "S049",
   "Format negotiation",
   "Select a compatible representation for the host",
   "sourceFormat:id targetFormat:id available:bool"
  ],
  [
   "S050",
   "Cross-format object continuity",
   "Preserve identity despite representation changes",
   "objectId:id revision:hash representation:form"
  ]
 ],
 "3": [
  [
   "S051",
   "XY placement plane",
   "Organize objects by semantic and topological position",
   "objectId:id x:coordinate y:coordinate"
  ],
  [
   "S052",
   "Z-axis depth",
   "Navigate from representation toward meaning and function",
   "objectId:id depth:count ceiling:hydration"
  ],
  [
   "S053",
   "T-axis history",
   "Resolve current and historical states",
   "objectId:id sequence:count priorRevision:hash"
  ],
  [
   "S054",
   "G-axis graph",
   "Traverse dependencies and relationships",
   "sourceId:id targetId:id predicateId:id"
  ],
  [
   "S055",
   "R-axis provenance",
   "Resolve source and DBR evidence",
   "sourceId:id claimId:id evidenceHash:hash"
  ],
  [
   "S056",
   "C-axis capabilities",
   "Resolve functions, compute and permissions",
   "objectId:id capabilityId:id authority:authority"
  ],
  [
   "S057",
   "F-axis Frontier",
   "Preserve available growth and unresolved structure",
   "objectId:id questionId:id resolved:bool"
  ],
  [
   "S058",
   "Four-quadrant information basis",
   "Separate broad information behaviors",
   "objectId:id quadrant:quadrant basisId:id"
  ],
  [
   "S059",
   "Deterministic placement",
   "Reproduce object positions from declared rules",
   "objectId:id anchorId:id placementHash:hash"
  ],
  [
   "S060",
   "Sparse coordinates",
   "Avoid physically allocating empty regions",
   "objectId:id slot:slot materialized:bool"
  ],
  [
   "S061",
   "Top-down traversal",
   "Navigate from domain or object to components",
   "rootId:id targetId:id path:path"
  ],
  [
   "S062",
   "Bottom-up traversal",
   "Reconstruct from original sources and primitives",
   "objectId:id parentId:id lineageDepth:count"
  ],
  [
   "S063",
   "Lateral traversal",
   "Move between related objects without returning to root",
   "sourceId:id siblingId:id relationId:id"
  ],
  [
   "S064",
   "Geometric traversal",
   "Navigate using typed topology and adjacency",
   "objectId:id frameId:id path:path"
  ],
  [
   "S065",
   "Temporal traversal",
   "Navigate revisions and state transitions",
   "objectId:id start:count end:count"
  ],
  [
   "S066",
   "Functional traversal",
   "Resolve objects through available capabilities",
   "objectId:id capabilityId:id ceiling:hydration"
  ],
  [
   "S067",
   "Cross-domain traversal",
   "Reuse relationships between independent Grexes",
   "objectId:id domainId:id adapterId:id"
  ],
  [
   "S068",
   "Resolution-dependent traversal",
   "Increase detail only when required",
   "requested:hydration ceiling:hydration resolved:hydration"
  ],
  [
   "S069",
   "Human-readable projection",
   "Present understandable objects and relationships",
   "objectId:id viewId:id representation:form"
  ],
  [
   "S070",
   "Machine-verifiable projection",
   "Expose source, types, dependencies and exact state",
   "objectId:id schemaId:id resultHash:hash"
  ]
 ]
};
const forms=['reference','record','composite','projection'];
const levels=['identity','typed structure','contracts and relationships','atomic constraints and runnable checks'];
const ids=/^cgx:[a-z0-9][a-z0-9:._-]{0,127}$/;
const digest=/^[a-f0-9]{64}$/;
const media=/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i;
const enumOf=(...x)=>({detail:'One of: '+x.join(', '),sample:x[0],valid:v=>x.includes(v)});
const schema={
 id:{detail:'A stable CGX reference, not a credential',sample:'cgx:fixture:item',valid:v=>typeof v==='string'&&ids.test(v)},
 hash:{detail:'64 lowercase hexadecimal SHA-256 characters',sample:'0'.repeat(64),valid:v=>typeof v==='string'&&digest.test(v)},
 bool:{detail:'True or false, never an authority grant',sample:false,valid:v=>typeof v==='boolean'},
 count:{detail:'Nonnegative safe integer',sample:0,valid:v=>Number.isSafeInteger(v)&&v>=0},
 hydration:{detail:'Reference projection H1–H4',sample:1,valid:v=>Number.isInteger(v)&&v>=1&&v<=4},
 slot:{detail:'T173 child slot 1–173; not the T174 marker',sample:1,valid:v=>Number.isInteger(v)&&v>=1&&v<=173},
 mime:{detail:'Bare media type and subtype, without parameters',sample:'application/octet-stream',valid:v=>typeof v==='string'&&v.length<=127&&media.test(v)},
 coordinate:{detail:'Finite local coordinate within ±1e9',sample:0,valid:v=>Number.isFinite(v)&&Math.abs(v)<=1e9},
 path:{detail:'One to 24 T173 slots',sample:[1],valid:v=>Array.isArray(v)&&v.length>0&&v.length<=24&&v.every(x=>Number.isInteger(x)&&x>=1&&x<=173)},
 form:enumOf(...forms),lifecycle:enumOf('proposed','review','active','retired'),decision:enumOf('hold','candidate','reconciled-for-review'),
 authority:enumOf('none','external-verification-required'),loss:enumOf('none','representation-only','semantic-loss','unknown'),
 quadrant:enumOf('top-left','top-right','bottom-left','bottom-right')
};
const specialized={
 S033:{name:'an exact restoration claim requires equal byte digests',rule:x=>!x.exact||x.originalHash===x.restoredHash},
 S065:{name:'start does not follow end',rule:x=>x.start<=x.end},
 S068:{name:'resolved detail does not exceed requested detail or ceiling',rule:x=>x.resolved<=Math.min(x.requested,x.ceiling)}
};
const bindings={S006:"hydrate-s0.mjs",S033:"toolkit.mjs reassemble",S043:"cgx.mjs convert",S064:"capacities.mjs resolve-fixture"};
const rows=Object.entries(source).flatMap(([stage,entries])=>entries.map(([id,name,purpose,fields],i)=>({
 id,name,purpose,stage:'S'+stage,address:[Number(stage)+1,i+1],
 fields:fields.split(' ').map(s=>s.split(':'))
})));
const byId=new Map(rows.map(x=>[x.id,x]));
export function validateFields(id, input){
 const r=byId.get(id);
 if(!r)throw Error('Unknown structural component');
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Expected a structural record');
 const permitted=new Set(r.fields.map(([k])=>k));
 const errors=Object.keys(input).filter(k=>!permitted.has(k)).map(k=>({field:k,reason:'not declared; payloads are not accepted'}));
 for(const [k,type] of r.fields)if(!Object.hasOwn(input,k)||!schema[type].valid(input[k]))errors.push({field:k,reason:schema[type].detail});
 if(!errors.length&&specialized[id]&&!specialized[id].rule(input))errors.push({field:'relation',reason:specialized[id].name});
 return {valid:errors.length===0,errors,authority:'none'};
}
export function exemplar(id){
 const row=byId.get(id);if(!row)throw Error('Unknown structural component');
 return Object.fromEntries(row.fields.map(([k,t])=>[k,structuredClone(schema[t].sample)]));
}
export function hydrateStructure(id,h){
 if(!Number.isInteger(h)||h<1||h>4)throw Error('H1–H4 only');
 const r=byId.get(id);if(!r)throw Error('Unknown structural component');
 const out={schema:'cgx.structure.hydration/1',component:id,stage:r.stage,name:r.name,address:facetAddress(r.address),hydration:{level:h,word:h.toString(3).padStart(5,'0'),meaning:levels[h-1]},authority:'none'};
 if(h>=2){out.purpose=r.purpose;out.forms={reference:'Stable key; no source payload',record:'Named typed fields',composite:'Nested field slots',projection:'Read-only outside view'};out.fields=r.fields.map(([name])=>name);}
 if(h>=3){out.contract={schema:'cgx.structure.fields/1',fields:r.fields.map(([name,type],j)=>({name,type,address:facetAddress([...r.address,j+1])})),relationship:'Stage owns component; component owns field contract. Reuse moves by reference.',referenceBinding:bindings[id]??null};}
 if(h>=4){
  out.atoms=r.fields.map(([name,type],j)=>({name,type,checks:[
   {name:'required',address:facetAddress([...r.address,j+1,1]),rule:'The field must be explicitly present.'},
   {name:'type-or-value',address:facetAddress([...r.address,j+1,2]),rule:schema[type].detail}
  ]}));
  const sample=exemplar(id);out.verification={localShapeCheck:validateFields(id,sample).valid,relation:specialized[id]?.name??'none',scope:'sample shape only, not execution or production qualification'};
 }
 return F.encode(out);
}
export function structureIndex(){
 return F.encode({schema:'cgx.structure.index/1',stages:['S0','S1','S2','S3'],entries:rows.map(r=>({id:r.id,stage:r.stage,name:r.name,address:facetAddress(r.address),maxHydration:4}))});
}
