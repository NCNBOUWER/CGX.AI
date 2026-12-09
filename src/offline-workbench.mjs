export function makeOfflineWorkbench(FT,{convert,facetAddress,projectAddress,convertUnits},profile,units,hash){
 const exact=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
 const actions=['address-view','numeric-translation','convert-measure'];
 if(profile?.schema!=='cgx.offline.profile/1'||!Array.isArray(profile.stages)||profile.stages.length!==16||profile.h6!=='requires-independent-qualification')throw Error('Invalid offline profile');
 async function run(body){
  const q=FT.decode(body);
  if(!exact(q,['schema','action','input'])||q.schema!=='cgx.offline.task/1'||!actions.includes(q.action))throw Error('Unknown offline action');
  const x=q.input,trace=[];let value;
  if(q.action==='address-view'){
   if(!exact(x,['path']))throw Error('Expected a T173 path');
   const words=facetAddress(x.path),address={path:x.path,words};
   trace.push({stage:'S3',outputSHA256:await hash(FT.encode(address))});
   value=projectAddress(x.path,words,FT);
   trace.push({stage:'S11',inputSHA256:await hash(FT.encode(address))});
  }else if(q.action==='numeric-translation'){
   if(!exact(x,['from','to','digits']))throw Error('Expected a numeral and two representations');
   value={digits:convert(x.from,x.to,x.digits)};trace.push({stage:'S2'});
  }else{
   if(!exact(x,['from','to','value']))throw Error('Expected a reading and two declared units');
   value={value:convertUnits(units,x.value,x.from,x.to),unit:x.to};trace.push({stage:'S10'});
  }
  return FT.encode({schema:'cgx.offline.result/1',action:q.action,requestSHA256:await hash(body),trace,value,authority:'none',nativeExecution:false,signed:false});
 }
 async function replay(body,result){
  if(await run(body)!==result)throw Error('Offline replay mismatch');
  const r=FT.decode(result),qualified=r.action==='address-view';
  return FT.encode({schema:'cgx.offline.replay/1',action:r.action,scope:qualified?'S3 to S11 local composition replay':'single local reference operation',
   hydration:qualified?5:4,resultSHA256:await hash(result),independentPeer:false,h6:false,authority:'none'});
 }
 return {run,replay,actions:Object.freeze(actions)};
}
