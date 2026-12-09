import {writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
import {stageAtlasFiles} from '../src/stage-atlas-index.mjs';
const at=p=>new URL('../'+p,import.meta.url);
const files=stageAtlasFiles();
for(const [path,body] of files)writeFileSync(at(path),body);
const atlas=F.decode(files.get('stages/atlas.ft5'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=new Map();
for(const row of atlas.stages)for(const i of F.decode(files.get(row.index)).items)label.set(i.key,i.label);
const html=atlas.stages.map(x=>{
 const d=F.decode(files.get(x.index));
 const list=xs=>'<ul>'+xs.map(i=>'<li>'+esc(label.get(i.key)??i.label??i.key)+' <small>('+esc(i.state)+')</small></li>').join('')+'</ul>';
 return '<details id="'+x.stage+'"><summary>'+x.stage+' · '+esc(x.label)+' · '+x.members+' entries</summary><p><a href="'+x.stage+'/index.ft5" download>Stage index</a> · <a href="../'+esc(d.structure)+'">Structural source</a>'+
 (d.programs.length?' · <a href="../'+esc(d.programs[0])+'" download>Five-Trit review program</a>':'')+
 (d.training.length?' · <a href="../'+esc(d.training[0])+'" download>Training vectors</a>':'')+'</p><h3>Skills</h3>'+list(d.skills)+'<h3>Tools</h3>'+list(d.tools)+
 '<h3>Still needed</h3><ul>'+d.pending.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>';
}).join('\n');
writeFileSync(at('stages/index.html'),'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CGX.AI stage atlas</title><style>body{font:16px system-ui;max-width:62rem;margin:2rem auto;padding:1rem}details{padding:.7rem;border-bottom:1px solid #bbb}summary{cursor:pointer}</style><p><a href="../index.html">CGX.AI home</a></p><h1>S0–S15 capability atlas</h1><p>Local reference bindings are not native deployment. Definitions and unbound skills are listed separately.</p><p><a href="atlas.ft5" download>Five-Trit atlas</a> · <a href="../docs/STAGE-ATLAS.md">Reader guide</a></p>'+html+'</html>\n');
