import {readFileSync as read,writeFileSync as write} from 'node:fs';
const at=p=>new URL(p,import.meta.url),get=p=>read(at(p),'utf8');
const source=get('../src/reference.mjs');
const codec=source.slice(source.indexOf('export const FiveTritObject'),source.indexOf('const radix =')).replace('export ','');
const html=get('./file-routes.in.html').replace('__REGISTRY__',()=>get('../definitions/file-routes.ft5'))
 .replace('__ROUTER__',()=>codec+'\n'+get('../src/file-routes.mjs').replace('export function','function'));
write(at('../browser/file-routes.html'),html);
