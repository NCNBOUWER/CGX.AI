const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const word=n=>n.toString(3).padStart(5,'0');
export function facetAddress(path){
 if(!Array.isArray(path)||path.length===0||path.length>48||!path.every(x=>count(x,173)&&x>0))throw Error('Facet path');
 return path.map(word);
}
export function projectAddress(path,words,FT){
 const expected=facetAddress(path);
 if(FT.encode(expected)!==FT.encode(words))throw Error('Address words do not match slots');
 return {schema:'cgx.skill.address-view/1',label:path.join(' → '),words:[...expected]};
}
export function convertUnits(registry,value,from,to){
 if(!Number.isFinite(value))throw Error('Finite reading required');
 const index=new Map(registry.records.map(r=>[r.id,r]));
 const a=index.get(from),b=index.get(to);
 if(!a||!b||a.dimension!==b.dimension)throw Error('Unknown or incompatible units');
 const x=a.toBase,y=b.toBase;
 let base=(value+x.offset)*x.numerator/x.denominator;
 if(a.dimension==='temperature-absolute'&&base<0){
  if(base < -1e-12)throw Error('Absolute temperature below zero');
  base=0;
 }
 const result=base*y.denominator/y.numerator-y.offset;
 if(!Number.isFinite(result))throw Error('Conversion overflow');
 return Object.is(result,-0)?0:result;
}
