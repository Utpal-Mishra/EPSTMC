import {test} from 'node:test';
import assert from 'node:assert/strict';
import {editionConnections,editionMapMarkup,worldMapBackdrop} from '../worker/editorial-globe.js';
import {filterRegionalNews,newsRegionMatches,prioritizeTimelineNews,regionalProgram} from '../worker/news-ui.js';
import {timelineMatches} from '../worker/timeline-library.js';
const country=(id,center)=>({id:'country:'+id,kind:'country',name:id,center});
const graph={entities:[country('US',[-100,40]),country('BR',[-50,-10]),country('FJ',[178,-17])],articles:[{id:'a',entity_ids:['country:US','country:BR']},{id:'b',entity_ids:['country:BR','country:FJ']}],evidence:[{id:'e',article_id:'a',url:'https://example.org/a'},{id:'f',article_id:'b',url:'https://example.org/b'}],relationships:[{id:'r',from_id:'country:US',to_id:'country:BR',status:'source_supported',label:'Context',explanation:'Source-backed context',article_ids:['a'],evidence_ids:['e'],event_date:'2026-12-01'},{id:'s',from_id:'country:BR',to_id:'country:FJ',status:'mention',label:'Mentioned together',explanation:'Not causal',article_ids:['b'],evidence_ids:['f']},{id:'t',from_id:'country:US',to_id:'country:FJ',status:'conditional',article_ids:['a'],evidence_ids:['e']}]};
test('map shows only scoped cross-country evidence and labels co-mentions distinctly',()=>{
 const selected=editionConnections(graph,[{id:'a'}]);assert.equal(selected.edges.length,1);assert.equal(selected.pins.length,2);
 const all=editionConnections(graph,[{id:'a'},{id:'b'}]);assert.equal(all.edges.length,2);assert.equal(all.pins.length,3);
 const html=editionMapMarkup(graph,[{id:'a'},{id:'b'}],worldMapBackdrop,String);
 assert.match(html,/stroke-dasharray="4 4"/);assert.match(html,/https:\/\/example.org\/a/);assert.match(html,/Mentioned together only/);assert.doesNotMatch(html,/NaN|Infinity/);
 assert.equal(editionConnections(null,[{id:'a'}]).edges.length,0);
});
test('continent filters respect country metadata, preserve feed labels and exclude unassigned headlines',()=>{
 const date='2026-12-02T00:00:00Z',rows=[{id:'a',region:'International context',published_at:date},{id:'b',region:'Latin America & Caribbean',published_at:date},{id:'c',region:'Latin America & Caribbean',curated_event:{country:'MX'},published_at:date}];
 assert.deepEqual(filterRegionalNews(rows,{region:'South America',period:'all'},new Date('2026-12-14'),graph).map(x=>x.id),['a','b']);
 assert.equal(newsRegionMatches(rows[2],'North America'),true);
 assert.equal(newsRegionMatches({region:'United States'},'North America'),true);
 assert.equal(newsRegionMatches({region:'International context'},'Antarctica'),false);
});
test('exact timeline members rank before topic matches and ordinary news without changing within-group chronology',()=>{
 const catalogue=[{id:'eu-ai-act',articleIds:['d','e'],urls:[]}];
 const rows=[{id:'x',title:'Unrelated'},{id:'r',title:'EU AI Act updates'},{id:'d',title:'New member'},{id:'e',title:'Older member'},{id:'y',title:'Other'}];
 assert.deepEqual(prioritizeTimelineNews(rows,x=>timelineMatches(x,catalogue)).map(x=>x.id),['d','e','r','x','y']);
 new Function(regionalProgram);
});
