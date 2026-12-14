// Graph-derived timeline catalogue. Ordinary feed dates never become event dates.
export function timelineCatalogue(graph){
 const articles=new Map(graph.articles.map(a=>[a.id,a])), evidence=new Map(graph.evidence.map(e=>[e.id,e])), groups=new Map();
 const titles={'us-ai-federal-land':'US federal-land AI infrastructure','climate-negotiations':'Global climate negotiations','pandemic-agreement':'WHO pandemic agreement','g20-africa':'G20 and African participation','el-nino':'El Niño and climate impacts','scotland-data-centres':'Scotland data centres: investment and planning','eu-ai-act':'EU AI Act: regulation and implementation'};
 for(const event of graph.events){
  if(event.status!=='observed')continue;
  const linked=event.article_ids.map(id=>articles.get(id)).filter(Boolean);
  const keys=new Set(linked.map(a=>a.thread_id||a.id));
  for(const key of keys){
   const group=groups.get(key)||{id:key,title:titles[key]||linked[0]?.title||key,events:[],articleIds:[],urls:[],research:true};
   const sources=event.evidence_ids.map(id=>evidence.get(id)).filter(Boolean);
   if(!sources.length)continue;
   group.events.push({...event,sources});
   group.articleIds.push(...linked.map(a=>a.id));group.urls.push(...sources.map(s=>s.url),...linked.map(a=>a.url).filter(Boolean));
   groups.set(key,group);
  }
 }
 return [...groups.values()].filter(g=>g.events.length>1).map(g=>{
  g.events.sort((a,b)=>a.event_date.localeCompare(b.event_date)||a.id.localeCompare(b.id));g.articleIds=[...new Set(g.articleIds)];g.urls=[...new Set(g.urls)];
  g.start=g.events[0].event_date;g.end=g.events.at(-1).event_date;
  g.globeArticleId=g.articleIds.includes(g.id)?g.id:g.articleIds[0];return g;
 }).sort((a,b)=>b.end.localeCompare(a.end)||a.id.localeCompare(b.id));
}
export function timelineMatches(item,catalogue){
 const text=(item.title||'')+' '+(item.summary||'');
 // Narrow named topic matches are discovery cues, not verified membership.
 const rules={
 'us-ai-federal-land':/\b(?:federal lands?|federal sites?|savannah river|paducah|idaho national laboratory)\b/i.test(text)&&/\b(?:data cent(?:er|re)s?|AI infrastructure|AI energy|AI projects?)\b/i.test(text),
 'scotland-data-centres':/\b(?:scotland|scottish|lanarkshire|airdrie)\b/i.test(text)&&/\b(?:data cent(?:er|re)s?|AI growth zones?)\b/i.test(text),
 'eu-ai-act':/\b(?:EU AI Act|European AI Act|artificial intelligence act|AI omnibus)\b/i.test(text),
 'climate-negotiations':/\b(?:COP29|COP30|COP31|UN climate summit|UN climate conference)\b/i.test(text),
 'pandemic-agreement':/\b(?:pandemic agreement|pathogen access and benefit.sharing|PABS annex)\b/i.test(text),
 'g20-africa':/\bG20\b/i.test(text)&&/\b(?:African Union|South Africa|Johannesburg)\b/i.test(text),
 'el-nino':/\bEl Ni(?:ñ|n)o\b/i.test(text)
 };
 const urlKey=timelineSourceKey(item.url);
 return catalogue.flatMap(group=>{
  const events=(group.events||[]).filter(event=>event.article_ids?.includes(item.id)||
   (urlKey&&event.sources?.some(source=>timelineSourceKey(source.url)===urlKey)));
  const direct=events.length||group.articleIds.includes(item.id)||item.thread_id===group.id||
   (urlKey&&group.urls.some(url=>timelineSourceKey(url)===urlKey));
  if(direct)return [{group,kind:'direct',event:events.length===1?events[0].id:''}];
  return rules[group.id]?[{group,kind:'related',event:''}]:[];
 });
}
export const timelineSourceKey=url=>{try{const u=new URL(url);u.hash='';for(const key of [...u.searchParams.keys()])if(key.startsWith('utm_')||['at_medium','at_campaign','trk'].includes(key))u.searchParams.delete(key);u.searchParams.sort();return u.hostname.replace(/^www\./,'').replace(/^bbc\.co\.uk$/,'bbc.com')+u.pathname.replace(/\/$/,'')+u.search;}catch{return '';}};
export function threadLink(id,format='',year='',month='',event='',headline=''){
 const params=new URLSearchParams({thread:id});
 if(format==='listen')params.set('format','listen');
 if(year)params.set('year',year);
 if(month)params.set('month',month);
 if(event)params.set('event',event);
 if(headline)params.set('headline',headline);
 return '#/timeline?'+params;
}
export function timelineGlobeLink(group,event=''){
 const params=new URLSearchParams({view:'timeline',item:group.globeArticleId});
 if(event)params.set('event',event);
 return '#/explore?'+params;
}

export function timelineChapters(group,year='',month=''){
 return group.events.filter(e=>(!year||e.event_date.startsWith(year))&&(!month||e.event_date.slice(5,7)===month)).map(e=>({id:e.id,articleIds:e.article_ids,title:e.title,date:e.event_date,text:e.text||e.title,sources:e.sources,narration:e.event_date+'. '+e.title+'. '+(e.text||'')+' Source: '+e.sources.map(s=>s.publisher).join(', ')+'.'}));
}
export const timelineLibraryCSS='.timeline-library-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px;margin-block:20px}.timeline-indicator{display:inline-flex;align-items:center;gap:6px;border:1px solid currentColor;border-radius:5px;padding:4px 8px;font-size:.8rem;font-weight:600;text-decoration:none;margin:8px 4px 4px 0}.timeline-indicator svg{width:15px;height:15px;flex:none}.thread-controls{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:16px 0}.thread-chapter{padding:16px 0;border-bottom:1px solid var(--line)}.thread-chapter[aria-current=true]{border-left:3px solid #548b6e;padding-left:12px}.thread-chapter h4{margin-bottom:4px}#thread-selected-headline{outline:2px solid currentColor;outline-offset:4px}#thread-event{max-inline-size:min(100%,36rem)}.thread-source{display:block;overflow-wrap:anywhere;margin-top:5px}';
const browser=String.raw`
let timelineGroups=[],timelineArticles=[],threadVoiceToken=0;
function setTimelineCatalogue(graph){timelineGroups=timelineCatalogue(graph);timelineArticles=graph.articles;}
function timelineIndicators(item){
 const symbol='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 2v12M3 3h10M3 8h7M3 13h10"/><circle cx="3" cy="3" r="1.4"/><circle cx="3" cy="8" r="1.4"/><circle cx="3" cy="13" r="1.4"/></svg>';
 return timelineMatches(item,timelineGroups).map(({group,kind,event})=>'<a class="timeline-indicator" data-timeline-kind="'+kind+'" href="'+h(threadLink(group.id,'','','',event,kind==='related'?item.id:''))+'" title="'+(kind==='direct'?'Open source-linked dated developments':'Topic match only; not an independently established event')+'">'+symbol+(kind==='direct'?'Timeline':'Related timeline')+' · '+group.events.length+'</a>').join('');
}
function renderTimelineLibrary(){
 mediaMode='read';
 const p=new URLSearchParams(location.hash.split('?')[1]||''),id=p.get('thread')||p.get('story');
 const g=timelineGroups.find(x=>x.id===id||x.articleIds.includes(id));
 if(g){renderTimelineThread(g,p);return;}
 $('#content').innerHTML='<div class="toolbar"><a href="#/news">Latest News</a><a href="#/explore">Explore Globe</a></div><h1>News timelines</h1><p>Explore connected, source-backed developments by event date. Research candidates await editorial approval. A related headline is not automatically a dated event.</p><p class="meta">'+timelineGroups.length+' timelines · '+timelineGroups.reduce((n,x)=>n+x.events.length,0)+' dated developments</p><div class="timeline-library-grid">'+timelineGroups.map(x=>'<article class="card"><p class="meta">'+h(x.start)+' – '+h(x.end)+'</p><h2>'+h(x.title)+'</h2><p>'+x.events.length+' dated developments</p><div class="thread-controls"><a class="format-action" href="'+h(threadLink(x.id))+'">Read</a><a class="format-action" href="'+h(threadLink(x.id,'listen'))+'">Listen</a><a href="#/explore?view=timeline&amp;item='+encodeURIComponent(x.globeArticleId)+'">Explore on globe</a></div></article>').join('')+'</div>'+(id?'<p class="notice">No multi-event timeline was found for the requested story. <a href="'+h(storyLink(id))+'">Open the original story</a>.</p>':'');
}
function renderTimelineThread(g,p){
 const mode=p.get('format')==='listen'?'listen':'read';mediaMode=mode;
 const y=p.get('year')||'',m=p.get('month')||'',chapters=timelineChapters(g,y,m),years=[...new Set(g.events.map(e=>e.event_date.slice(0,4)))],months=[...new Set(g.events.filter(e=>!y||e.event_date.startsWith(y)).map(e=>e.event_date.slice(5,7)))];
 const opts=(values,selected,all)=>'<option value="">'+all+'</option>'+values.map(v=>'<option value="'+h(v)+'" '+(selected===v?'selected':'')+'>'+h(v)+'</option>').join('');
 const sourceMarkup=c=>c.sources.map(s=>'<a class="thread-source" href="'+h(s.url)+'" target="_blank" rel="noopener noreferrer">'+h(s.title)+' · '+h(s.publisher)+'</a><span class="meta">Published '+h(s.publication_date||'unknown')+'</span>').join('');
 const selectedHeadline=p.get('headline')||'';
 const coverage=(regionalData?.items||[]).flatMap(item=>{
  const match=timelineMatches(item,[g])[0];
  return match?[{item,...match}]:[];
 }).sort((a,b)=>(b.item.published_at||'').localeCompare(a.item.published_at||''));
 const storyById=new Map(timelineArticles.map(item=>[item.id,item]));
 const articleMarkup=(item)=>publisherLink(item.url,item.title)+'<span class="meta"> · '+h(item.publisher)+' · '+h(newsWhen(item.published_at,item.publication_precision))+'</span>';
 const eventCoverage=c=>{
  const sourceKeys=new Set(c.sources.map(source=>timelineSourceKey(source.url)));
  const candidates=[...c.articleIds.map(id=>storyById.get(id)),...coverage.filter(entry=>entry.event===c.id).map(entry=>entry.item)];
  const linked=new Map();
  for(const item of candidates){
   const key=timelineSourceKey(item?.url);
   if(key&&!sourceKeys.has(key)&&!linked.has(key))linked.set(key,item);
  }
  return linked.size?'<h4>News linked to this event</h4><ul>'+[...linked.values()].map(item=>'<li>'+articleMarkup(item)+'</li>').join('')+'</ul>':'';
 };
 const related=coverage.filter(entry=>entry.kind==='related');
 const initial=Math.max(0,chapters.findIndex(chapter=>chapter.id===p.get('event')));
 const link=(format,event)=>threadLink(g.id,format,y,m,event,selectedHeadline);
 const formatActions='<div class="thread-controls"><a id="thread-read-mode" class="format-action" aria-current="'+(mode==='read'?'page':'false')+'" href="'+h(link('',chapters[initial]?.id))+'">Read</a><a id="thread-listen-mode" class="format-action" aria-current="'+(mode==='listen'?'page':'false')+'" href="'+h(link('listen',chapters[initial]?.id))+'">Listen</a></div>';
 const selector=chapters.length?'<label>Timeline event <select id="thread-event">'+chapters.map((c,i)=>'<option value="'+i+'">'+h(c.date+' · '+c.title)+'</option>').join('')+'</select></label>':'';
 const narration='<h2>Listen to dated evidence</h2><div class="thread-controls"><button id="thread-play">Start listening</button><button id="thread-pause" class="secondary">Pause</button><button id="thread-prev" class="secondary">Previous</button><button id="thread-next" class="secondary">Next</button><label>Speed <select id="thread-rate"><option value=".75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div><p id="thread-progress" role="status"></p>';
 const cards=chapters.map((c,i)=>'<article class="thread-chapter" data-thread-chapter="'+i+'"><p class="meta">'+h(c.date)+'</p><h3>'+h(c.title)+'</h3><p>'+h(c.text)+'</p><h4>Sources and reporting</h4>'+sourceMarkup(c)+eventCoverage(c)+'<p><a href="'+h(timelineGlobeLink(g,c.id))+'">Show this event on globe</a></p></article>').join('');
 const relatedMarkup=related.length?'<section class="card"><h2>Related news ('+related.length+')</h2><p class="meta">Coverage matched by topic, ordered by publication date.</p><ul>'+related.map(({item})=>'<li'+(item.id===selectedHeadline?' id="thread-selected-headline"':'')+'>'+articleMarkup(item)+'</li>').join('')+'</ul></section>':'';
 $('#content').innerHTML='<div class="toolbar"><a href="#/timeline">All timelines</a><a href="#/news">Latest News</a><a id="thread-globe" href="'+h(timelineGlobeLink(g))+'">Explore on globe</a></div><h1>'+h(g.title)+'</h1><p class="notice">Source-linked research preview. Editorial review pending.</p><p class="meta">'+h(g.start)+' – '+h(g.end)+' · '+g.events.length+' recorded developments</p><section class="card">'+formatActions+'<div class="thread-controls"><label>Year <select id="thread-year">'+opts(years,y,'All years')+'</select></label><label>Month <select id="thread-month">'+opts(months,m,'All months')+'</select></label><a href="'+h(threadLink(g.id,mode,'','','',selectedHeadline))+'">Reset dates</a></div>'+selector+(mode==='listen'?narration:'<h2>Read the evidence timeline</h2>')+'<div id="thread-chapters">'+(cards||'<p>No recorded developments match these dates.</p>')+'</div></section>'+relatedMarkup;
 $('#thread-year').onchange=e=>location.hash=threadLink(g.id,mode,e.target.value,'','',selectedHeadline);
 $('#thread-month').onchange=e=>location.hash=threadLink(g.id,mode,y,e.target.value,'',selectedHeadline);
 const selectChapter=(index,updateUrl=true)=>{
  const event=chapters[index]?.id;
  document.querySelectorAll('[data-thread-chapter]').forEach(element=>element.setAttribute('aria-current',String(Number(element.dataset.threadChapter)===index)));
  if($('#thread-event'))$('#thread-event').value=String(index);
  $('#thread-read-mode').href=link('',event);
  $('#thread-listen-mode').href=link('listen',event);
  $('#thread-globe').href=timelineGlobeLink(g,event);
  if(event&&updateUrl){window.history.replaceState(null,'',link(mode,event));syncLocation();}
 };
 selectChapter(initial,false);
 if(mode==='listen')bindThreadSpeech(chapters,initial,selectChapter);
 else if($('#thread-event'))$('#thread-event').onchange=e=>selectChapter(Number(e.target.value));
 if(selectedHeadline&&!p.get('event'))$('#thread-selected-headline')?.scrollIntoView({block:'center'});
 if(p.get('event')&&chapters[initial]?.id===p.get('event')&&mode==='read')$('#thread-event')?.scrollIntoView({block:'center'});
}
function bindThreadSpeech(chapters,initial,selectChapter){
 let index=initial,playing=false,paused=false,rate=1;
 const supported=!!window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined';
 const status=()=>{if(!$('#thread-progress'))return;$('#thread-progress').textContent=!supported?'Speech is unavailable in this browser. Read the transcript below.':chapters.length?'Chapter '+(index+1)+' of '+chapters.length+' · '+chapters[index].title:'No chapters available.';selectChapter(index);$('#thread-play').textContent=paused?'Resume':playing?'Playing…':'Start listening';};
 const cancel=()=>{threadVoiceToken++;window.speechSynthesis?.cancel();playing=false;paused=false;};
 const speak=()=>{if(!supported||!chapters[index])return;const token=++threadVoiceToken;const u=new SpeechSynthesisUtterance(chapters[index].narration);u.lang='en-GB';u.rate=rate;playing=true;paused=false;status();u.onend=()=>{if(token!==threadVoiceToken||!$('#thread-play')||mediaMode!=='listen')return;if(index<chapters.length-1){index++;speak();}else{playing=false;status();}};u.onerror=()=>{if(token===threadVoiceToken){playing=false;status();}};window.speechSynthesis.speak(u);};
 $('#thread-play').disabled=!supported||!chapters.length;
 $('#thread-play').onclick=()=>{if(paused){paused=false;window.speechSynthesis.resume();status();}else if(!playing)speak();};
 $('#thread-pause').onclick=()=>{if(playing){window.speechSynthesis.pause();paused=true;status();}};
 const move=next=>{
  if(!chapters[next]||next===index)return;
  const wasPlaying=playing&&!paused;
  cancel();index=next;status();if(wasPlaying)speak();
 };
 $('#thread-prev').onclick=()=>move(index-1);$('#thread-next').onclick=()=>move(index+1);
 if($('#thread-event'))$('#thread-event').onchange=e=>move(Number(e.target.value));
 $('#thread-rate').onchange=e=>{rate=Number(e.target.value);if(playing)$('#thread-progress').textContent+=' · New speed applies from the next chapter.';};status();
}
`;
export const timelineLibraryProgram=[timelineCatalogue,timelineMatches,threadLink,timelineGlobeLink,timelineChapters].map(f=>f.toString()).concat('const timelineSourceKey='+timelineSourceKey.toString()).join('\n')+'\n'+browser;
