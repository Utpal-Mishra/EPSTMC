import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GLOBAL_TIMELINE_ITEMS} from '../worker/global-timeline.js';
import {buildKnowledgeGraph,validateKnowledgeGraph,projectKnowledgeGraph,relatedCoverage} from '../worker/knowledge-model.js';
import {NEWS_SOURCES} from '../worker/news.js';
import countries from '../worker/atlas-geography.json' with {type:'json'};
const graph=()=>validateKnowledgeGraph(buildKnowledgeGraph([],GLOBAL_TIMELINE_ITEMS,countries,()=>false));
test('global candidates are distinct, dated, source-backed and not editorial publications',()=>{
 const g=graph();
 assert.equal(g.events.length,27);
 assert.equal(new Set(g.articles.map(a=>a.url)).size,27);
 assert.ok(g.articles.every(a=>a.editorial_status==='research_candidate'&&a.publication_precision==='day'));
 assert.ok(g.relationships.every(r=>r.kind==='documented_context'&&!r.directed));
 assert.equal(g.events.find(e=>e.id==='event:global:g20-atlanta').event_date,'2026-10-31');
 assert.equal(g.evidence.find(e=>e.article_id==='global:g20-atlanta').publication_date,'2026-11-11');
});
test('selecting a global event plays its whole thread in date order, not unrelated reports',()=>{
 const g=graph(),p=projectKnowledgeGraph(g,{view:'timeline'},null,'','global:cop31');
 assert.deepEqual(p.events.map(e=>e.id),['event:global:cop29','event:global:cop30','event:global:precop31','event:global:cop31']);
 const last=projectKnowledgeGraph(g,{view:'timeline',event:'event:global:cop31'},null,'','global:cop31');
 assert.equal(last.visibleEvents.length,4);
 assert.ok(last.relations.some(r=>r.from_id==='country:BR'&&r.to_id==='country:TR'));
 const related=relatedCoverage(g.articles.find(a=>a.id==='global:cop31'),g.articles,new Map(g.entities.map(e=>[e.id,e])));
 assert.equal(related.filter(r=>r.reason==='Same documented story timeline').length,3);
});
test('feed configuration covers all inhabited continents with bounded RSS intake',()=>{
 assert.equal(NEWS_SOURCES.length,17);
 for(const region of ['United States','Europe','Africa','Asia','Latin America & Caribbean','Middle East','Oceania'])assert.ok(NEWS_SOURCES.some(s=>s.region===region));
});

import seed from '../worker/case-study.json' with {type:'json'};
test('federal-land research and six source announcements share a chronological thread without changing editorial approval',()=>{
 const g=validateKnowledgeGraph(buildKnowledgeGraph([{payload:seed,version:1,status:'research_preview'}],GLOBAL_TIMELINE_ITEMS,countries,()=>false));
 const p=projectKnowledgeGraph(g,{view:'timeline',metric:'events'},null,'',seed.id);
 assert.equal(p.events.length,11);
 assert.equal(p.visibleEvents.length,1);
 assert.equal(p.timelineArticles.length,7);
 assert.equal(p.stats.known_events,1);
 assert.equal(p.relations.length,0);
 assert.equal(p.events.at(-1).id,'us-ai-federal-land:v1:oversight-request');
 assert.ok(p.events.every((e,i)=>!i||e.event_date>=p.events[i-1].event_date));
 const last=projectKnowledgeGraph(g,{view:'timeline',metric:'events',event:p.events.at(-1).id},null,'',seed.id);
 assert.equal(last.stats.known_events,11);
 assert.ok(last.relations.some(r=>r.id==='site-context:global:ai-paducah-environment'));
 assert.equal(last.relations.filter(r=>r.id.startsWith('priority-site:global:ai-site-selection:')).length,4);
 assert.ok(last.relations.every(r=>!r.directed));
 assert.equal(g.articles.find(a=>a.id===seed.id).status,'research_preview');
 const fromCandidate=projectKnowledgeGraph(g,{view:'timeline'},null,'','global:ai-paducah-partnership');
 assert.equal(fromCandidate.events.length,11);
});
