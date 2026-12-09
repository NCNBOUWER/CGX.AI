export function makeFileRoutes(map) {
 if (map?.schema!=='cgx.file.routes/1'||map.authority!=='none'||map.classification!=='suffix-hint-only') throw Error('Invalid file route map');
 const fallback=map.rows.find(x=>x.kind==='opaque');
 const suffixes=map.rows.flatMap(row=>row.suffixes.map(suffix=>({suffix,row}))).sort((a,b)=>b.suffix.length-a.suffix.length);
 if(!fallback||new Set(suffixes.map(x=>x.suffix)).size!==suffixes.length) throw Error('Missing fallback or duplicate suffix');
 return function route(label){
  if(typeof label!=='string'||label.length>4096) throw Error('Expected a file name of at most 4096 characters');
  const name=label.split(/[/\\]/).pop().toLowerCase();
  const match=suffixes.find(x=>name.endsWith(x.suffix));
  const row=match?.row??fallback;
  const p=map.routes[row.route];
  return {schema:'cgx.file.route/1',family:row.kind,suffix:match?.suffix??null,by:'name-only',
   recommended:row.route,entry:p.path,maxBytes:p.maxBytes,note:row.note,verified:false,
   authority:'none',read:false,executed:false};
 };
}
