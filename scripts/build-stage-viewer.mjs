import {readFileSync as read,writeFileSync as write} from 'node:fs';
const file=(p)=>new URL(p,import.meta.url), ref=read(file('../src/reference.mjs'),'utf8');
const codec=ref.slice(ref.indexOf('export const FiveTritObject'),ref.indexOf('const radix =')).replace('export ','');
const core=read(file('../src/portable-reader-core.mjs'),'utf8').replace('export function','function');
const html=read(file('./stage-viewer.in.html'),'utf8').replace('__PORTABLE_MODULE__',()=>codec+'\n'+core);
write(file('../browser/stage-viewer.html'),html);
