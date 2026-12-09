import {readFileSync as read,writeFileSync as write} from 'node:fs';
const p=x=>new URL(x,import.meta.url),r=x=>read(p(x),'utf8');
const ref=r('../src/reference.mjs');
const ft=ref.slice(ref.indexOf('export const FiveTritObject'),ref.indexOf('export const sha256')).replaceAll('export ','');
const shared=r('../src/portable-primitives.mjs').replaceAll('export ','');
const work=r('../src/offline-workbench.mjs').replaceAll('export ','');
const html=r('./offline-workbench.in.html').replace('__PROFILE__',()=>r('../definitions/offline-profile.ft5'))
 .replace('__UNITS__',()=>r('../definitions/units.ft5')).replace('__WORKBENCH__',()=>[ft,shared,work].join('\n'));
write(p('../browser/offline.html'),html);
