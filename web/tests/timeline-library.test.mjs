import {test} from 'node:test';
import assert from 'node:assert/strict';
import {timelineCatalogue,timelineMatches,threadLink,timelineChapters,timelineLibraryProgram} from '../worker/timeline-library.js';
import {GLOBAL_TIMELINE_ITEMS} from '../worker/global-timeline.js';
import {buildKnowledgeGraph,validateKnowledgeGraph} from '../worker/knowledge-model.js';
import countries from '../worker/atlas-geography.json' with {type:'json'};
import seed from '../worker/case-study.json' with {type:'json'};
import {page} from '../worker/ui.js';
const graph=()=>validateKnowledgeGraph(buildKnowledgeGraph([{payload:seed,version:1,status:'research_preview'}],GLOBAL_TIMELINE_ITEMS,countries,()=>false));
test('timeline catalogue combines original version and all multi-event threads',()=>{
 const groups=timelineCatalogue(graph());
 assert.equal(groups.length,7);
 assert.equal(groups.reduce((n,g)=>n+g.events.length,0),32);
 assert.equal(groups.find(g=>g.id===seed.id).events.length,11);
 assert.ok(groups.every(g=>g.events.every((e,i)=>e.sources.length&&(!i||e.event_date>=g.events[i-1].event_date))));
});
test('latest news indicators separate exact sources and narrow topic matches',()=>{
 const groups=timelineCatalogue(graph());
 assert.equal(timelineMatches(GLOBAL_TIMELINE_ITEMS.find(i=>i.id==='global:scotland-zone'),groups)[0].kind,'direct');
 const matched=timelineMatches({title:'Why are data centres such a big deal in Scotland?'},groups);
 assert.deepEqual(matched.map(x=>[x.group.id,x.kind]),[['scotland-data-centres','related']]);
 assert.equal(timelineMatches({title:'School trust fined for Russia sanction breach'},groups).length,0);
 assert.equal(timelineMatches({title:'Data centres are expanding'},groups).length,0);
 assert.equal(timelineMatches({title:'Woman dies after brick thrown at bus'},groups).length,0);
});
test('reading and listening use identical evidence dates and original sources',()=>{
 const group=timelineCatalogue(graph()).find(g=>g.id==='scotland-data-centres');
 const chapters=timelineChapters(group,'2026','09');
 assert.equal(chapters.length,1);
 assert.equal(chapters[0].date,'2026-09-17');
 assert.equal(chapters[0].sources[0].publication_date,'2026-09-16');
 assert.ok(chapters[0].narration.includes(chapters[0].text));
 assert.match(threadLink(group.id,'listen','2026','09'),/thread=scotland-data-centres&format=listen&year=2026&month=09/);
 assert.doesNotMatch(threadLink(group.id,'watch'),/watch/);
});
test('library browser program compiles and default Timeline navigation is not story-bound',()=>{
 assert.doesNotThrow(()=>new Function(timelineLibraryProgram));
 assert.match(page,/href="#\/timeline">Timeline/);
 assert.match(page,/setTimelineCatalogue\(g\);regionalData=n;renderTimelineLibrary\(\)/);
 assert.doesNotMatch(page,/href='#\/timeline\?story='\+encodeURIComponent\(selectedStory\)/);
});
