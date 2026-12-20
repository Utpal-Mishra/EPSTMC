import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {atlasProgram,countryMentions} from '../worker/atlas.js';
import {buildKnowledgeGraph} from '../worker/knowledge-model.js';
import {GLOBAL_TIMELINE_ITEMS} from '../worker/global-timeline.js';
import {sourceLinkProgram} from '../worker/source-links.js';
import {parseRoute} from '../worker/reader-tools.js';
import seed from '../worker/case-study.json' with {type:'json'};
const countries=[{id:'US',name:'United States',center:[-98,39]},{id:'CN',name:'China',center:[105,35]}];
function harness(hash='#/explore', reducedMotion=false){
 const nodes=new Map();const element=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',textContent:''});return nodes.get(id);};
 const timers=new Map();let timer=0;const location={hash};
 const g=buildKnowledgeGraph([{payload:seed,version:1,status:'research_preview'}],[{id:'news-1',title:'US and China talks',url:'https://example.org/article',publisher:'Fixture',region:'Global context',category:'Politics & Policy',published_at:'2026-11-25T10:00:00Z'}],countries,countryMentions);g.coverage={headline_country_method:'Headline only',event_method:'Dated events only'};
 const sandbox={testGraph:g,window:{history:{pushState(_a,_b,url){location.hash=url;},replaceState(_a,_b,url){location.hash=url;}}},location,URL,URLSearchParams,parseRoute,localStorage:{getItem(){return null;}},document:{documentElement:{dataset:{}},querySelectorAll:()=>[],querySelector:()=>null},$:element,h:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),newsWhen:x=>x||'unknown',syncLocation(){},updateNavigation(){},matchMedia:query=>({matches:reducedMotion&&query.includes('prefers-reduced-motion')}),setTimeout(fn,delay){const id=++timer;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),tell(){}};
 const ctx=vm.createContext(sandbox);vm.runInContext(sourceLinkProgram+'\n'+atlasProgram,ctx);const run=s=>vm.runInContext(s,ctx);run('atlasGraph=testGraph;renderAtlas()');return {run,nodes,location,timers,tick(){const entry=timers.entries().next().value;if(entry){timers.delete(entry[0]);entry[1]();}}};
}
test('exploration scopes render with country/story counts and explicit co-mention labels',()=>{const x=harness();const html=x.nodes.get('#content').innerHTML;for(const text of ['All news','Individual story','Related news','News timeline','known unique events','Exact country counts'])assert.ok(html.includes(text),text);assert.doesNotMatch(html,/Headline co-mention/);x.run("graphGo({country:'CN'})");assert.match(x.nodes.get('#content').innerHTML,/Headline co-mention/);});
test('shared deep link keeps region/date/category scope when selecting a story',()=>{const x=harness('#/explore?region=United%20States&from=2026-01-01&to=2026-12-01&cats=AI%20Infrastructure%20%26%20Policy');x.run("graphGo({item:'us-ai-federal-land',view:'story'})");const p=new URLSearchParams(x.location.hash.split('?')[1]);assert.equal(p.get('region'),'United States');assert.equal(p.get('from'),'2026-01-01');assert.equal(p.get('cats'),'AI Infrastructure & Policy');assert.match(x.nodes.get('#content').innerHTML,/NNSA–Amentum/);});
test('empty category selection clears heat/list/relationships rather than resetting to all',()=>{const x=harness('#/explore?cats=');const html=x.nodes.get('#content').innerHTML;assert.match(html,/No matching stories/);assert.match(html,/No evidence-linked geographic relationship/);});
test('relationship selection reveals explanation, dates and original source evidence',()=>{const x=harness('#/explore?item=us-ai-federal-land&view=story');x.run("graphGo({relation:atlasGraph.relationships.find(r=>r.kind==='negotiations').id})");const html=x.nodes.get('#content').innerHTML;assert.match(html,/not a final lease award/);assert.match(html,/2026-07-20/);assert.match(html,/href="https:\/\/www\.energy\.gov\/nnsa\/articles\//);assert.match(html,/Research preview/);});
export {harness};

test('timeline starts at the first event and advances connections with dated evidence',()=>{const x=harness('#/explore?view=timeline&item=us-ai-federal-land');assert.match(x.nodes.get('#content').innerHTML,/Selected event 1 of 5/);x.nodes.get('#graph-play').onclick();assert.equal(x.run('graphPlaying'),true);x.tick();assert.equal(new URLSearchParams(x.location.hash.split('?')[1]).get('event'),'us-ai-federal-land:v1:doe-rfi');assert.match(x.nodes.get('#content').innerHTML,/Selected event 2 of 5/);});
test('pausing timeline and changing category filters cancels pending event changes',()=>{const x=harness('#/explore?view=timeline&item=us-ai-federal-land');x.nodes.get('#graph-play').onclick();assert.equal(x.timers.size,1);x.nodes.get('#graph-play').onclick();assert.equal(x.timers.size,0);x.nodes.get('#graph-play').onclick();x.run("graphGo({cats:''})");assert.equal(x.timers.size,0);assert.equal(x.run('graphPlaying'),false);});
test('moving to the final event reveals negotiations without changing event dates',()=>{const x=harness('#/explore?view=timeline&item=us-ai-federal-land');x.run("graphGo({event:'us-ai-federal-land:v1:lease-negotiations'})");assert.match(x.nodes.get('#content').innerHTML,/Selected event 4 of 5/);assert.match(x.nodes.get('#content').innerHTML,/NNSA–Amentum/);assert.match(x.nodes.get('#content').innerHTML,/2026-07-20/);});
test('timeline playback stops at the last event rather than looping or inventing later events',()=>{const x=harness('#/explore?view=timeline&item=us-ai-federal-land');x.nodes.get('#graph-play').onclick();for(let i=0;i<4;i++)x.tick();assert.equal(x.run('graphPlaying'),false);assert.equal(x.timers.size,0);assert.match(x.nodes.get('#content').innerHTML,/Selected event 5 of 5/);});

test('timeline keeps earlier arcs visible after the current event changes',()=>{
 const x=harness('#/explore?view=timeline&item=us-ai-federal-land');
 x.run("graphGo({event:atlasGraph.events.at(-1).id})");
 assert.match(x.nodes.get('#content').innerHTML,/Selected event 5 of 5/);
 assert.match(x.nodes.get('#content').innerHTML,/data-graph-relation[^>]+negotiation/);
 assert.match(x.nodes.get('#content').innerHTML,/Earlier step · 2026-07-20/);
});

test('connections expand in batches beyond the initial five',()=>{
 const x=harness('#/explore?country=US');
 x.run("atlasGraph.relationships.push(...Array.from({length:35},(_,i)=>({...atlasGraph.relationships[0],id:'fixture-'+i})));renderAtlas()");
 assert.match(x.nodes.get('#content').innerHTML,/5 of 37 connections/);
 for(let i=0;i<6;i++)x.nodes.get('#atlas-expand-links').onclick();
 assert.match(x.nodes.get('#content').innerHTML,/35 of 37 connections/);
 x.nodes.get('#atlas-expand-links').onclick();
 assert.match(x.nodes.get('#content').innerHTML,/37 of 37 connections/);
});

test('country selection defaults to regional heat and place selection filters the visible stories',()=>{
 const x=harness();
 x.nodes.get('#atlas-country').onchange({target:{value:'US'}});
 const regional=x.nodes.get('#content').innerHTML;
 assert.match(regional,/Regional heat/);
 assert.match(regional,/Exact region counts/);
 assert.match(regional,/1 of 2 matching distinct stories have a regional link/);
 x.run("graphGo({place:'location:savannah-river'})");
 assert.match(x.nodes.get('#content').innerHTML,/Clear place filter/);
 assert.doesNotMatch(x.nodes.get('#content').innerHTML,/US and China talks/);
 x.nodes.get('#graph-clear-place').onclick();
 assert.match(x.nodes.get('#content').innerHTML,/US and China talks/);
 x.run("graphGo({geography:'city'})");
 assert.match(x.nodes.get('#content').innerHTML,/City heat/);
 assert.match(x.nodes.get('#content').innerHTML,/No matches at this geography level/);
});


test('default globe rotates and story focus and reduced motion start still',()=>{
 assert.match(harness().nodes.get('#content').innerHTML,/Pause Globe/);
 assert.match(harness('#/explore?country=US').nodes.get('#content').innerHTML,/Resume Globe/);
 assert.match(harness('#/explore?view=timeline').nodes.get('#content').innerHTML,/Resume Globe/);
 assert.match(harness('#/explore',true).nodes.get('#content').innerHTML,/Resume Globe/);
});


test('related scope displays similarity reasons and links to both publishers',()=>{
 const x=harness('#/explore?view=related&item=news-1');
 x.run(`atlasGraph.articles.find(a=>a.id==='news-1').title='US reviews lithium tariffs';atlasGraph.articles.find(a=>a.id==='news-1').entity_ids=['country:US'];
 atlasGraph.articles.push({id:'china',title:'China reviews lithium tariffs',category:'Politics & Policy',entity_ids:['country:CN'],event_ids:[],published_at:'2026-11-25'});
 atlasGraph.evidence.push({id:'headline:china',article_id:'china',title:'Chinese coverage',url:'https://example.org/china'});
 renderAtlas()`);
 assert.match(x.nodes.get('#content').innerHTML,/Similar headline terms/);
 x.run("graphGo({relation:'coverage:china'})");
 const html=x.nodes.get('#content').innerHTML;
 assert.match(html,/United States · China/);
 assert.match(html,/href="https:\/\/example.org\/article"/);
 assert.match(html,/href="https:\/\/example.org\/china"/);
});

test('show more stories extends the news list and keeps its scroll position',()=>{
 const x=harness();
 x.run("atlasGraph.articles.push(...Array.from({length:23},(_,i)=>({...atlasGraph.articles.find(a=>a.id==='news-1'),id:'extra-'+i,title:'Extra story '+i})));renderAtlas()");
 const content=x.nodes.get('#content'),list=x.run("$('#atlas-story-list')");
 let html=content.innerHTML;
 assert.equal((html.match(/data-atlas-item=/g)||[]).length,20);
 assert.match(html,/Show more stories/);
 Object.defineProperty(content,'innerHTML',{get:()=>html,set:value=>{html=value;list.scrollTop=0;}});
 list.scrollTop=380;
 x.nodes.get('#atlas-more-news').onclick();
 assert.equal((html.match(/data-atlas-item=/g)||[]).length,25);
 assert.equal(list.scrollTop,380);
 assert.doesNotMatch(html,/Show more stories/);
});

test('timeline side panels show later recorded developments without advancing the map or counts',()=>{
 const x=harness('#/explore?view=timeline&item=us-ai-federal-land');
 const html=x.nodes.get('#content').innerHTML;
 const left=html.slice(html.indexOf('id="atlas-story-list"'),html.indexOf('data-atlas-pane="globe"'));
 assert.equal((left.match(/class="atlas-event-card"/g)||[]).length,5);
 assert.match(left,/Current step/);
 assert.match(left,/Later in recorded timeline/);
 assert.match(left,/Savannah River negotiations announced/);
 assert.match(left,/Original source/);
 assert.match(html,/Related news in this timeline/);
 assert.match(html,/1 dated developments through this step/);
 assert.match(html,/0 of 0 connections shown/);
});

test('Scotland timeline frames the current mapped location when consecutive events reuse it',()=>{
 const rows=GLOBAL_TIMELINE_ITEMS.filter(item=>item.thread_id==='scotland-data-centres');
 const graph=buildKnowledgeGraph([],rows,[{id:'GB',name:'United Kingdom',center:[-2,54]}],()=>false);
 const x=harness('#/explore?view=timeline&item=global:scotland-zone');
 x.run(`atlasGraph={...${JSON.stringify(graph)},coverage:atlasGraph.coverage};renderAtlas()`);
 x.run(`window.EPSTMCGlobe={
  mount(_element,options){
   window.lastGlobe=options;
   return {getPose(){return {position:[1,1,1]};},dispose(){}};
  }
 };renderAtlas()`);
 const currentPlaces=()=>JSON.parse(x.run('JSON.stringify(window.lastGlobe.featuredPlaces.map(p=>p.name))'));
 assert.deepEqual(currentPlaces(),['Airdrie']);
 assert.equal(x.run('window.lastGlobe.focusCenters.length'),1);
 x.run(`graphGo({event:atlasGraph.events[1].id})`);
 assert.deepEqual(currentPlaces(),['Airdrie']);
 assert.ok(x.run('window.lastGlobe.pose'));
 x.run(`graphGo({event:atlasGraph.events[2].id})`);
 assert.deepEqual(currentPlaces(),['Scotland area']);
 assert.equal(x.run('window.lastGlobe.pose'),null);
});
