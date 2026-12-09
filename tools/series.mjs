import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {read} from '../src/local-io.mjs';
import {hydrateSeries,fullIndex,units,convertMeasure,raphaelAtlas,validateSeries,reflectance} from '../src/full-series.mjs';
const put=(p,s)=>writeFileSync(p,s,{flag:'wx'});
try{
 const [op,...x]=process.argv.slice(2);
 if(op==='open'&&x.length===3&&/^[1-4]$/.test(x[1]))put(x[2],hydrateSeries(x[0],Number(x[1])));
 else if(['index','units','raphael'].includes(op)&&x.length===1)put(x[0],op==='index'?fullIndex():F.encode(op==='units'?units():raphaelAtlas()));
 else if(op==='measure'&&x.length===3&&x[0].trim()!=='')console.log(convertMeasure(Number(x[0]),x[1],x[2]));
 else if(op==='reflectance'&&x.length===2&&x.every(s=>s.trim()!==''))console.log(reflectance(Number(x[0]),Number(x[1])));
 else if(op==='check'&&x.length===2){const v=validateSeries(x[0],F.decode(read(x[1],2621440).toString('latin1')));console.log(JSON.stringify(v));if(!v.valid)process.exitCode=1;}
 else throw Error('Usage: series.mjs open ID H NEW_FILE | index|units|raphael NEW_FILE | measure VALUE UNIT UNIT | reflectance N1 N2 | check ID FILE');
}catch(e){console.error('CGX:',e.message);process.exitCode=1;}
