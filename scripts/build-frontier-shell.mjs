import {readFileSync as read,writeFileSync as write} from 'node:fs';
const input=p=>read(new URL(p,import.meta.url),'utf8');
const reference=input('../src/reference.mjs');
const ft=reference.slice(reference.indexOf('export const FiveTritObject'),reference.indexOf('const radix =')).replace('export ','');
const core=input('../src/frontier-core.mjs').replace('export function','function');
const html=input('./frontier-shell.in.html').replace('__FRONTIER_MODULE__',()=>ft+'\n'+core);
write(new URL('../browser/front-door.html',import.meta.url),html);
