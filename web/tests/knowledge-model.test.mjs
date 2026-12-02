import test from 'node:test';
import assert from 'node:assert/strict';
import {buildKnowledgeGraph,validateKnowledgeGraph,projectKnowledgeGraph,graphArcPoints} from '../worker/knowledge-model.js';
import {countryMentions} from '../worker/atlas.js';
import seed from '../worker/case-study.json' with {type:'json'};
const countries=[{id:'US',name:'United States',center:[-98,39]},{id:'CN',name:'China',center:[105,35]},{id:'IE',name:'Ireland',center:[-8,53]}];
const rows=Array.from({length:20},(_,i)=>({id:'news-'+i,title:'US and China talks',url:'https://example.org/'+i,category:'Politics & Policy',region:'Global context',publisher:'Fixture',published_at:'2026-11-25T12:00:00Z',retrieved_at:'2026-11-25T13:00:00Z'}));
const build=()=>buildKnowledgeGraph([{payload:seed,version:1,status:'research_preview'}],rows,countries,countryMentions);
test('headline co-mentions never assert a mechanism or invent an event date',()=>{const g=validateKnowledgeGraph(build());const links=g.relationships.filter(r=>r.kind==='mentioned_together');assert.equal(links.length,20);assert.ok(links.every(r=>r.status==='mention'&&r.event_date===null&&r.event_ids.length===0));});
test('known dated research preserves source support, preview status and provenance',()=>{const g=build(),r=g.relationships.find(r=>r.kind==='negotiations');assert.equal(r.event_date,'2026-07-20');assert.match(r.explanation,/not a final lease award/);assert.equal(g.events.length,5);assert.ok(g.evidence.every(e=>e.retrieved_at));assert.equal(g.articles.find(a=>a.id===seed.id).status,'research_preview');});
test('twenty reports cannot become twenty known events; unknown coverage is explicit',()=>{const p=projectKnowledgeGraph(build(),{},null,'US');assert.equal(p.stats.byCountry.US.stories,21);assert.equal(p.stats.byCountry.US.events,5);assert.equal(p.stats.byCountry.US.unassigned,20);assert.equal(p.stats.known_events,5);});
test('URL syndication is deduplicated before heat counting',()=>{const g=buildKnowledgeGraph([],rows.concat({...rows[0],id:'duplicate'}),countries,countryMentions);assert.equal(g.articles.length,20);});
test('region/category/date filters simultaneously gate articles, events, heat and relationships',()=>{const p=projectKnowledgeGraph(build(),{region:'United States',from:'2026-07-01',to:'2026-08-01'},['AI Infrastructure & Policy'],'US');assert.equal(p.articles.length,1);assert.equal(p.relations.length,1);assert.equal(p.stats.byCountry.US.events,1);assert.equal(p.events[0].event_date,'2026-07-20');});
test('timeline event cutoff never substitutes publication date or shows future links',()=>{const g=build(),e=g.events[1];const p=projectKnowledgeGraph(g,{view:'timeline',event:e.id},null,'',seed.id);assert.equal(p.visibleEvents.length,2);assert.equal(p.relations.length,0);assert.equal(p.stats.byCountry.US.events,2);assert.equal(p.stats.unassigned,0);});
test('all-news empty and no-category selections produce zero heat and no arcs',()=>{const p=projectKnowledgeGraph(build(),{},[]);assert.equal(p.articles.length,0);assert.equal(p.relations.length,0);assert.equal(p.stats.max,0);});
for(const [name,change] of [['unknown endpoint',g=>g.relationships[0].from_id='unknown'],['unknown evidence',g=>g.relationships[0].evidence_ids=['unknown']],['false co-mention mechanism',g=>g.relationships[0].status='source_supported'],['invalid calendar day',g=>g.events[0].event_date='2026-02-30'],['unsafe URL',g=>g.evidence[0].url='javascript:alert(1)'],['missing coordinate precision',g=>delete g.entities[0].precision],['undated supported link',g=>g.relationships.at(-1).event_date=null]])test('rejects '+name,()=>{const g=build();change(g);assert.throws(()=>validateKnowledgeGraph(g));});
test('arcs rise above the sphere and handle antipodal and coincident anchors without NaNs',()=>{for(const [a,b] of [[[179,20],[-179,20]],[[0,0],[180,0]],[[0,0],[0,0]]]){const p=graphArcPoints(a,b);assert.equal(p.length,49);assert.ok(p.flat().every(Number.isFinite));assert.ok(Math.hypot(...p[24])>1.1);assert.ok(Math.abs(Math.hypot(...p[0])-1.025)<1e-9);}});

test('several reports explicitly assigned to one canonical event count once',()=>{const g=build();const e={id:'canonical-talks',title:'Fixture event',event_date:'2026-11-25',status:'observed',article_ids:rows.map(x=>x.id),entity_ids:['country:US','country:CN'],evidence_ids:['headline:news-0']};g.events.push(e);for(const a of g.articles.filter(a=>a.atlasKind==='headline'))a.event_ids=[e.id];validateKnowledgeGraph(g);const p=projectKnowledgeGraph(g,{},['Politics & Policy']);assert.equal(p.stats.byCountry.US.stories,20);assert.equal(p.stats.byCountry.US.events,1);assert.equal(p.stats.unassigned,0);});
test('research participants retain organisations and people without converting shared entities into causes',()=>{const g=build();assert.ok(g.entities.some(e=>e.kind==='person'&&e.name==='Senator Heinrich'));assert.ok(g.entities.some(e=>e.kind==='organisation'&&e.name==='Department of Energy'));validateKnowledgeGraph(g);assert.equal(g.relationships.filter(r=>r.status==='source_supported').length,1);});

test('metadata cannot corrupt country-map keys or detach canonical event identities',()=>{const g=build();g.entities[0].code='__proto__';assert.throws(()=>validateKnowledgeGraph(g));const h=build();h.articles[0].event_ids=[h.events[0].id];assert.throws(()=>validateKnowledgeGraph(h));});
test('future dated event relationships require a conditional label',()=>{const g=build();const r=g.relationships.find(r=>r.kind==='negotiations'),e=g.events.find(e=>r.event_ids.includes(e.id));e.status='conditional';e.condition='If negotiations advance';assert.throws(()=>validateKnowledgeGraph(g));r.status='conditional';r.condition=e.condition;validateKnowledgeGraph(g);assert.ok(!projectKnowledgeGraph(g,{view:'timeline'}).relations.some(x=>x.id===r.id));});

test('legacy research geography resolves from the exact version-bound negotiation source',()=>{
 const payload={...seed,title:'Federal AI infrastructure',subtitle:'Research timeline',summary:'Federal land and infrastructure'};
 delete payload.region;
 const graphFor=payload=>validateKnowledgeGraph(buildKnowledgeGraph([{payload,version:1,status:'research_preview'}],[],countries,countryMentions));
 const graph=graphFor(payload);
 const relationship=graph.relationships.find(r=>r.kind==='negotiations');
 assert.ok(relationship);
 assert.ok(graph.events.find(event=>relationship.event_ids.includes(event.id)).entity_ids.includes('country:US'));
 assert.equal(graph.articles[0].region,'United States');
 assert.equal(graphFor({...payload,sources:payload.sources.map(source=>({...source,url:'https://example.org'}))}).relationships.length,0);
});
