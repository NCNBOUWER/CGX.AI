import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {FiveTritObject as F} from '../src/reference.mjs';
import {parseSurfaceMap,loadSurfaceAsset,inspectSurface} from '../src/surfaces.mjs';
test('all discussed routes resolve separately from the host, connecting only named references',()=>{
 const d=parseSurfaceMap(loadSurfaceAsset()),all=d.groups.flatMap(g=>g.routes);
 assert.equal(all.length,23);
 assert.ok(all.every(r=>r.liveVerified===false));
 for(const id of ['unispace','psy-baseline','cgx-download','ccc'])assert.ok(d.relations.some(([a,b])=>a===id&&b==='load'));
 assert.ok(d.relations.some(([a,b])=>a==='game-portal'&&b==='doom'));
 assert.ok(d.relations.some(([a,b])=>a==='operations-portfolio'&&b==='docs-dash'));
 const x=F.decode(inspectSurface('dataspace','local')),y=F.decode(inspectSurface('dataspace','web'));
 assert.notEqual(x.projection,y.projection);assert.equal(x.mapSHA256,y.mapSHA256);
 assert.equal(y.authority,'none');assert.equal(y.executed,false);
 assert.match(x.projection,/owner/);assert.match(y.projection,/fallback/);
});
test('an invented live admission, injected scheme, or unknown relationship is not a valid contract',()=>{
 for(const change of [
  d=>{d.groups[0].routes[0].liveVerified=true;},
  d=>{d.groups[0].routes[0].proposedPath='https://unknown.invalid';},
  d=>{d.relations.push(['game-portal','wrong-route']);}
 ]){const d=parseSurfaceMap(loadSurfaceAsset());change(d);assert.throws(()=>parseSurfaceMap(F.encode(d)));}
 assert.throws(()=>inspectSurface('unlisted','web'));
});
test('offline browser renders the typed payload and filters to the operational portfolio',()=>{
 const html=readFileSync(new URL('../browser/surface-map.html',import.meta.url),'utf8'), m=html.match(/id="map" type="application\/octet-stream">([012]+)</)[1];
 assert.equal(m,loadSurfaceAsset());
 const nodes=new Map();
 const make=()=>({value:'',children:[],listeners:{},append(...a){this.children.push(...a);},replaceChildren(){this.children=[];},addEventListener(k,f){this.listeners[k]=f;}});
 const document={getElementById(k){if(!nodes.has(k))nodes.set(k,make());return nodes.get(k);},createElement:make},get=document.getElementById;
 get('map').textContent=m;
 vm.runInNewContext(html.match(/<script>\n([\s\S]+?)<\/script>/)[1],{document,TextEncoder,TextDecoder});
 assert.equal(get('routes').children.length,29);
 get('filter').value='operations-portfolio';get('filter').listeners.input();
 assert.equal(get('routes').children.length,2);
 assert.equal(get('routes').children[1].id,'operations-portfolio');
});
