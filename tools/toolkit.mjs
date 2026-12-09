#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { read } from '../src/local-io.mjs';
import { FiveTritObject, MAX_BODY } from '../src/reference.mjs';
import { encodeAtlas, trainingModules, resolveFacet, intake, reassemble } from '../src/toolkit.mjs';
try {
 const [op,arg,...extra]=process.argv.slice(2);
 if((op==='intake'||op==='reassemble')&&arg&&extra.length===2){
  if(op==='intake') { const out=intake(read(arg,MAX_BODY)); writeFileSync(extra[0],out.door,{flag:'wx'});writeFileSync(extra[1],out.body,{flag:'wx'}); }
  else writeFileSync(extra[1],reassemble(read(arg,MAX_BODY+4144),read(extra[0],4096).toString('latin1')),{flag:'wx'});
 } else {
 if(extra.length||!arg)throw Error('Usage: toolkit.mjs atlas|training NEW_FILE | describe FACET_ID');
 if(op==='atlas'||op==='training')writeFileSync(arg,op==='atlas'?encodeAtlas():FiveTritObject.encode(trainingModules()),{flag:'wx'});
 else if(op==='describe')console.log(JSON.stringify(resolveFacet(encodeAtlas(),arg),null,2));
 else throw Error('Unknown toolkit command');
 }
} catch(e) {console.error('CGX:',e.message);process.exitCode=1;}
