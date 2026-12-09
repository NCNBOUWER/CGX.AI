export function makeCapacityIntake(F){
 const fixedTypes=['document','archive','cgx','skill','agent-model','opaque'];
 const declaredKinds=['document','skill','agent-model'];
 const knownPorts=['bytes','text','structured-record','typed-result','geometry-reference'];
 const knownFunctions=['read-document','parse-record','project-view','convert-representation','infer-result','compose-workflow','validate-structure'];
 const tag='cgx.capacity-proposal/1';
 const sorted=(xs,sv)=>[...new Set(xs.filter(x=>typeof x==='string'&&sv.includes(x)))].sort();
 function filenameHint(label){
  const n=String(label??'').toLowerCase().slice(-128);
  if(n.endsWith('.skill.md')||n.endsWith('.skill.json'))return 'skill';
  if(/\.(safetensors|gguf|onnx|pt|pkl)$/.test(n)||n.endsWith('.model.json'))return 'agent-model';
  if(n.endsWith('.cgx'))return 'cgx';
  if(/\.(zip|tar|gz)$/.test(n))return 'archive';
  if(/\.(txt|md|pdf|docx|html|json|csv)$/.test(n))return 'document';
  return 'opaque';
 }
 function draft(kind,profile='format-hint',input=[],output=[],functions=[]){
  if(!fixedTypes.includes(kind)||!['format-hint','declared-interface','documented-interface','design-reference'].includes(profile)||(['documented-interface','design-reference'].includes(profile)&&kind!=='document')||(profile==='declared-interface'&&!declaredKinds.includes(kind)))throw Error('Unknown proposal class');
  if(![input,output,functions].every(a=>Array.isArray(a)&&a.length<=24))throw Error('Interface bounds');
  if(profile==='format-hint'&&(input.length||output.length||functions.length))throw Error('A file hint cannot declare capabilities');
  return {schema:tag,kind,profile,interface:{inputs:sorted(input,knownPorts),outputs:sorted(output,knownPorts),functions:sorted(functions,knownFunctions)},status:'review-required',execution:false,sourceAttached:false};
 }
 function fromHint(label){return F.encode(draft(filenameHint(label)));}
 function fromDeclaration(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>32768)throw Error('Declaration too large');
  const x=JSON.parse(text);
  if(x?.schema!=='cgx.capacity-declaration/1'||!declaredKinds.includes(x.kind))throw Error('Unsupported declaration');
  return F.encode(draft(x.kind,'declared-interface',x.inputs??[],x.outputs??[],x.functions??[]));
 }
 function fromInterfaceDescription(kind,text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>32768)throw Error('Interface description too large');
  const x=JSON.parse(text),obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!obj(x))throw Error('Invalid interface description');
  if(kind==='openapi'){
   if(typeof x.openapi!=='string'||!/^3[.][01][.][0-9]+$/.test(x.openapi)||!obj(x.paths)||Object.keys(x.paths).length>128||
      !Object.values(x.paths).some(v=>obj(v)&&Object.keys(v).some(k=>['get','post','put','patch','delete','head','options'].includes(k)&&obj(v[k]))))
    throw Error('Unsupported OpenAPI description');
  }else if(kind==='json-schema'){
   if((x.type!=='object'&&!obj(x.properties))||(Object.hasOwn(x,'$schema')&&typeof x.$schema!=='string'))
    throw Error('Expected a declarative object schema');
  }else if(kind==='schema-test-suite'){
   if(!Array.isArray(x.tests)||!x.tests.length||x.tests.length>128||
      !x.tests.every(g=>obj(g)&&(obj(g.schema)||typeof g.schema==='boolean')&&Array.isArray(g.tests)))
    throw Error('Expected a declarative schema test suite');
  }else throw Error('Unknown description type');
  return F.encode(draft('document','documented-interface',['structured-record'],['typed-result'],['validate-structure']));
 }
 function fromDesignReference(){
  return F.encode(draft('document','design-reference',['structured-record'],['typed-result'],['project-view']));
 }
 function verify(body){
  const p=F.decode(body);
  if(p?.schema!==tag||F.encode(draft(p.kind,p.profile,p.interface?.inputs,p.interface?.outputs,p.interface?.functions))!==body)throw Error('Noncanonical capacity proposal');
  return p;
 }
 function batch(bodies){
  if(!Array.isArray(bodies)||bodies.length>256)throw Error('Batch bounds');
  return F.encode({schema:'cgx.capacity-batch/1',proposals:[...new Set(bodies)].sort().map(verify),review:'required',autoApply:false});
 }
 function verifyBatch(body){
  const d=F.decode(body);
  if(d?.schema!=='cgx.capacity-batch/1'||!Array.isArray(d.proposals)||d.proposals.length>256||batch(d.proposals.map(F.encode))!==body)throw Error('Noncanonical review batch');
  return d;
 }
 return Object.freeze({fromHint,fromDeclaration,fromInterfaceDescription,fromDesignReference,verify,batch,verifyBatch});
}
