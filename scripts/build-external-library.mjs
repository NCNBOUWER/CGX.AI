import {readFileSync,writeFileSync} from 'node:fs';
import {FiveTritObject as F} from '../src/reference.mjs';
const at=p=>new URL('../external-libraries/'+p,import.meta.url);
const c=F.decode(readFileSync(at('catalog.ft5'),'utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);
const style=':root{color-scheme:dark;font:16px system-ui;background:#101a20;color:#e5f4ee}main{max-width:54rem;margin:2rem auto;padding:1rem}a{color:#9ee6d3}code{overflow-wrap:anywhere}li{margin:.6rem 0}';
const page=(title,body)=>'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+style+'</style><main>'+body+'</main></html>\n';
const ccc='<p><a href="https://github.com/NCNBOUWER/CGX.CCC">CGX.CCC repository</a>: intended home for complete approved packages. No verified package link.</p>';
for(const x of c.libraries){
 if(!/^[a-z0-9-]{1,64}$/.test(x.id))throw Error('Invalid library path');
 writeFileSync(at(x.id+'/index.html'),page(x.title,'<p><a href="../index.html">External libraries</a></p><h1>'+esc(x.title)+'</h1><p>'+esc(x.summary)+'</p><p><strong>Review shelf only</strong> · No active tool or package</p><p>Source revision: <code>'+esc(x.revision)+'</code></p><ul>'+x.keys.map(k=>'<li><code>'+esc(k.id)+'</code> · '+esc(k.label)+' <small>(retained, not integrated)</small></li>').join('')+'</ul>'+(x.workflow?'<p><a href="WORKFLOW.md">Run the local evidence-review view</a> · <a href="coverage.ft5" download>Five-Trit coverage</a></p>':'')+'<p><a href="README.md">Analysis</a> · <a href="BIBLIOGRAPHY.md">Bibliography</a> · <a href="review-receipt.ft5" download>Unsigned review receipt</a> · <a href="review-batch.ft5" download>Five-Trit proposal</a></p>'+ccc));
}
writeFileSync(at('index.html'),page('External libraries','<p><a href="../index.html">CGX.AI</a></p><h1>External libraries</h1><p>Analysed sources and reusable concepts kept outside the built-in capacity catalogue.</p><ul>'+c.libraries.map(x=>'<li><a href="'+esc(x.id)+'/index.html">'+esc(x.title)+'</a> · '+esc(x.summary)+'</li>').join('')+'</ul><p><a href="README.md">Shelf guide</a> · <a href="SEEDS.md">Next seed sources</a> · <a href="seed-map.ft5" download>Five-Trit seed map</a> · <a href="catalog.ft5" download>Five-Trit catalogue</a></p>'+ccc));
