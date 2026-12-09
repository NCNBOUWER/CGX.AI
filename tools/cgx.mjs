#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { convert, pack, unpack, FiveTritObject, MAX_BODY } from '../src/reference.mjs';

import { read } from '../src/local-io.mjs';
const utf8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const write=(path,data)=>writeFileSync(path,data,{flag:'wx'});
try {
  const [cmd,a,b,c,...rest]=process.argv.slice(2);
  if(cmd==='convert'&&a&&b&&c!==undefined&&!rest.length) console.log(convert(a,b,c));
  else if(a&&b&&c===undefined) {
    if(cmd==='pack') write(b,pack(read(a,MAX_BODY)));
    else if(cmd==='unpack') write(b,unpack(read(a,MAX_BODY+4144)).bytes);
    else if(cmd==='encode-json') write(b,FiveTritObject.encode(JSON.parse(utf8.decode(read(a,MAX_BODY)))));
    else if(cmd==='decode-json') write(b,JSON.stringify(FiveTritObject.decode(utf8.decode(read(a,5*524288))),null,2)+'\n');
    else throw Error('Unknown command');
  } else throw Error('Usage: cgx.mjs convert FROM TO DIGITS | pack|unpack|encode-json|decode-json INPUT NEW_OUTPUT');
} catch(e) { console.error('CGX:',e.message);process.exitCode=1; }
