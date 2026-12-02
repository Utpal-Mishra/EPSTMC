import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {atlasProgram,countryMentions} from '../worker/atlas.js';
import {buildKnowledgeGraph} from '../worker/knowledge-model.js';
import {parseRoute} from '../worker/reader-tools.js';
import seed from '../worker/case-study.json' with {type:'json'};
const countries=[{id:'US',name:'United States',center:[-98,39]},{id:'CN',name:'China',center:[105,35]}];
function harness(hash='#/explore'){
 const nodes=new Map();const element=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',textContent:''});return nodes.get(id);};
 const timers=new Map();let timer=0;const location={hash};
 const g=buildKnowledgeGraph([{payload:seed,version:1,status:'research_preview'}],[{id:'news-1',title:'US and China talks',url:'https://example.org/article',publisher:'Fixture',region:'Global context',category:'Politics & Policy',published_at:'2026-11-25T10:00:00Z'}],countries,countryMentions);g.coverage={headline_country_method:'Headline only',event_method:'Dated events only'};
 const sandbox={testGraph:g,window:{history:{pushState(_a,_b,url){location.hash=url;},replaceState(_a,_b,url){location.hash=url;}}},location,URLSearchParams,parseRoute,localStorage:{getItem(){return null;}},document:{documentElement:{dataset:{}},querySelectorAll:()=>[],querySelector:()=>null},$:element,h:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),newsWhen:x=>x||'unknown',syncLocation(){},updateNavigation(){},matchMedia:()=>({matches:false}),setTimeout(fn,delay){const id=++timer;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),tell(){}};
 const ctx=vm.createContext(sandbox);vm.runInContext(atlasProgram,ctx);const run=s=>vm.runInContext(s,ctx);run('atlasGraph=testGraph;renderAtlas()');return {run,nodes,location,timers,tick(){const entry=timers.entries().next().value;if(entry){timers.delete(entry[0]);entry[1]();}}};
}
test('three scopes render with country/story counts and explicit co-mention labels',()=>{const x=harness();const html=x.nodes.get('#content').innerHTML;for(const text of ['All news','Individual story','News timeline','known unique events','Headline co-mention','Exact country counts'])assert.ok(html.includes(text),text);});
test('shared deep link keeps region/date/category scope when selecting a story',()=>{const x=harness('#/explore?region=United%20States&from=2026-01-01&to=2026-12-01&cats=AI%20Infrastructure%20%26%20Policy');x.run("graphGo({item:'us-ai-federal-land',view:'story'})");const p=new URLSearchParams(x.location.hash.split('?')[1]);assert.equal(p.get('region'),'United States');assert.equal(p.get('from'),'2026-01-01');assert.equal(p.get('cats'),'AI Infrastructure & Policy');assert.match(x.nodes.get('#content').innerHTML,/NNSA–Amentum/);});
test('empty category selection clears heat/list/relationships rather than resetting to all',()=>{const x=harness('#/explore?cats=');const html=x.nodes.get('#content').innerHTML;assert.match(html,/No matching stories/);assert.match(html,/No evidence-linked geographic relationship/);});
test('relationship selection reveals explanation, dates and original source evidence',()=>{const x=harness('#/explore?item=us-ai-federal-land&view=story');x.run("graphGo({relation:atlasGraph.relationships.find(r=>r.kind==='negotiations').id})");const html=x.nodes.get('#content').innerHTML;assert.match(html,/not a final lease award/);assert.match(html,/2026-07-20/);assert.match(html,/energy.gov/);assert.match(html,/Research preview/);});
export {harness};
