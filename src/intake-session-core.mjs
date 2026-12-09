export function makeIntakeSession(F,intake) {
 function reference(value){
  if(typeof value!=='string'||value.length>2048) throw Error('Source reference exceeds limit');
  const s=value.trim();
  if(/^registry:[a-z0-9][a-z0-9-]{0,63}$/.test(s)) return s;
  if(!/^https:\/\//i.test(s)||/[\u0000-\u0020\u007f\\]/.test(s))throw Error('Use an HTTPS link or registry:SOURCE-ID');
  const u=new URL(s);
  if(!u.hostname||u.username||u.password||s.includes('?')||s.includes('#'))throw Error('Links must not contain credentials, query strings or fragments');
  return u.href;
 }
 function make(batch,sources){
  const b=intake.verifyBatch(batch);
  if(!Array.isArray(sources)||sources.length>64)throw Error('List up to 64 source references');
  const references=[...new Set(sources.map(reference))].sort().map(locator=>({locator,state:'unresolved'}));
  return F.encode({schema:'cgx.intake.session/1',batch:b,references,authority:'none',fetched:false,autoApply:false});
 }
 function open(body){
  const x=F.decode(body);
  if(x?.schema!=='cgx.intake.session/1'||!Array.isArray(x.references)||
    make(F.encode(x.batch),x.references.map(r=>r.locator))!==body)throw Error('Invalid or noncanonical intake session');
  return x;
 }
 return {make,open};
}
