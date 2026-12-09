import {writeFileSync as write,readFileSync as read} from 'node:fs';
import {loadSurfaceAsset,parseSurfaceMap} from '../src/surfaces.mjs';
const at=p=>new URL(p,import.meta.url);
const src=read(at('../src/reference.mjs'),'utf8');
const codec=src.slice(src.indexOf('export const FiveTritObject'),src.indexOf('const radix =')).replace('export ','');
const data=loadSurfaceAsset();parseSurfaceMap(data);
const s=read(at('./surface-map.in.html'),'utf8').replace('__MAP__',()=>data).replace('__CODEC__',()=>codec);
write(at('../browser/surface-map.html'),s);
