import {readFileSync as read,writeFileSync as write} from 'node:fs';
const input=p=>read(new URL(p,import.meta.url),'utf8');
const reference=input('../src/reference.mjs');
const ft=reference.slice(reference.indexOf('export const FiveTritObject'),reference.indexOf('const radix =')).replace('export ','');
const core=input('../src/capacity-intake-core.mjs').replace('export function','function');
const flow=input('../src/intake-session-core.mjs').replace('export function','function');
const html=input('./capacity-intake.in.html').replace('__INTAKE_CODE__',()=>ft+'\n'+core+'\n'+flow);
write(new URL('../browser/maintainer-intake.html',import.meta.url),html);

const gateway=input('./gateway.in.html').replace('__ATLAS__',()=>input('../definitions/capacity-atlas.ft5')).replace('__CODEC__',()=>ft);
write(new URL('../browser/gateway.html',import.meta.url),gateway);
