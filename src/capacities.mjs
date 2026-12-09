import { FiveTritObject,sha256 } from './reference.mjs';
import { facetAddress, hydrationLabel,clockSample,stopwatch,trainingModules } from './toolkit.mjs';
import { compose } from './templates/catalog.mjs';
import { crosswalk } from './crosswalk.mjs';

const stages=[
 ['product-identity','canonical-reference','lifespan-capacity'],
 ['source-intake','file-format','byte-provenance'],
 ['file-reassembly','typed-conversion','hybrid-carrier'],
 ['facet-address','nested-object','selective-hydration'],
 ['semantic-type','relationship','contract-shape'],
 ['capability-routing','skill-descriptor','plugin-descriptor'],
 ['surface-contract','unispace-view','language-projection'],
 ['typed-record','event-chronology','data-receipt'],
 ['node-reference','peer-exchange-contract','network-projection'],
 ['handshake-descriptor','approval-state','expiry-check'],
 ['clock-sample','elapsed-time','raphael-fixture'],
 ['shell-navigation','atlas-lookup','human-training'],
 ['realization-descriptor','qualification-evidence','print-projection'],
 ['cognigrex-reference','intelligence-profile','workflow-task'],
 ['composite-compile','revision-lineage','mint-readiness'],
 ['local-replay','verification-policy','lifecycle-review']
];
const callable={
 'facet-address':{input:'slot-list',output:'five-trit-address',fn:x=>facetAddress(x.slots)},
 'clock-sample':{input:'clock-fields',output:'clock-sample',fn:x=>clockSample(x)},
 'elapsed-time':{input:'sample-pair',output:'duration',fn:x=>stopwatch(x.start,x.end)},
 'human-training':{input:'empty',output:'training-modules',fn:()=>trainingModules()},
 'composite-compile':{input:'structural-blank',output:'composition',fn:x=>compose(x.components)}
};
const external={
 'source-intake':'toolkit.mjs intake','file-reassembly':'toolkit.mjs reassemble','typed-conversion':'cgx.mjs encode-json',
 'raphael-fixture':'raphael.mjs run','local-replay':'raphael.mjs read','atlas-lookup':'capacities.mjs describe'
};
export function capacityAtlas(){
 const labels=crosswalk().families.find(x=>x.name==='S').entries;
 return {schema:'cgx.capacity-atlas/1',language:'cgx.ft5.object/1',series:'T173',families:stages.map((names,i)=>({
  ...labels[i],slot:i+1,address:facetAddress([i+1]),capacities:names.map((name,j)=>({
   id:'cgx:capacity:'+name,name,stage:'S'+i,address:facetAddress([i+1,j+1]),
   status:Object.hasOwn(callable,name)?'local-call':Object.hasOwn(external,name)?'cli-reference':'descriptor',
   input:Object.hasOwn(callable,name)?callable[name].input:null,output:Object.hasOwn(callable,name)?callable[name].output:null,
   entry:Object.hasOwn(external,name)?external[name]:null,authority:'none'
  }))
 })),provenance:[
  {scope:'peer-exchange-contract',revision:'5f041fb7d687f3439acf6cce6ad6870ecba186d8',blob:'5ac9dee791cc6d653007360dee49d40c57e6ccab',url:'https://github.com/achillesromer-coder/LightSpeed/blob/5f041fb7d687f3439acf6cce6ad6870ecba186d8/cgx/domain_templates/node_exchange_contract.json',use:'contract reference; not a live adapter'},
  {scope:'S0–S15 ordering',use:'CGX.AI recovered crosswalk'},
  {scope:'capability decomposition and lifecycle',use:'design synthesis; not a training dataset import'}
 ],context:{
  cognigrex:{kind:'collective identity reference',links:['S0','S5','S8','S13','S15'],admission:'not verified by this atlas'},
  lifespan:{kind:'capacity lifecycle, not a clinical profile',states:['proposed','qualified','active','review-held','retired'],links:['S0','S13','S14','S15']},
  contract:{kind:'structural fields only',rows:['parties','authority','obligation','condition','evidence','revision','jurisdiction'],advice:false},
  task:{kind:'single scoped work description',links:['S5','S7','S13','S15'],authority:'none'}
 }};
}
export function describeCapacity(id){
 const x=capacityAtlas().families.flatMap(f=>f.capacities).find(y=>y.id===id);
 if(!x)throw Error('Unknown capacity');return x;
}
export function callCapacity(query){
 const q=FiveTritObject.decode(query);
 if(q?.schema!=='cgx.capacity-query/1'||!q.input||typeof q.input!=='object'||Array.isArray(q.input))throw Error('Invalid query');
 const e=describeCapacity(q.id);
 if(e.status!=='local-call')throw Error('No callable local binding');
 const result=callable[e.name].fn(q.input);
 return FiveTritObject.encode({schema:'cgx.capacity-result/1',id:e.id,querySHA256:sha256(Buffer.from(query)),result,nativeExecution:false,authority:'none'});
}
export const encodeCapacityAtlas=()=>FiveTritObject.encode(capacityAtlas());
