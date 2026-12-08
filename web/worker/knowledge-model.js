import {must,day,cleanText} from './model.js';
import {headlinePlaces,placeCountryNames} from './place-geography.js';

export function graphDate(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;}
export function graphKey(value){return typeof value==='string'&&value.length>0&&value.length<=1600&&!/[\u0000-\u001f]/.test(value);}
export function graphSourceURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}}
export function validateKnowledgeGraph(g){
 must(g&&g.schema_version===1,'Graph schema version 1 required');
 const limits={entities:1500,articles:1500,events:2000,evidence:3000,relationships:4000};const sets={};
 for(const [key,max] of Object.entries(limits)){must(Array.isArray(g[key])&&g[key].length<=max,'Invalid graph '+key);sets[key]=new Set();for(const x of g[key]){must(x&&graphKey(x.id)&&!sets[key].has(x.id),'Invalid or duplicate '+key+' ID');sets[key].add(x.id);}}
 const refs=(xs,set,label,min=0)=>must(Array.isArray(xs)&&xs.length>=min&&xs.length<=100&&new Set(xs).size===xs.length&&xs.every(x=>set.has(x)),'Invalid '+label);
 for(const x of g.entities){must(['country','location','organisation','person'].includes(x.kind)&&cleanText(x.name),'Invalid entity');if(x.kind==='country')must(typeof x.code==='string'&&/^[A-Z]{2}(?:-[A-Z]{2})?$/.test(x.code),'Invalid country code');if(x.country_id!=null)must(sets.entities.has(x.country_id)&&g.entities.find(e=>e.id===x.country_id)?.kind==='country','Invalid entity country');if(x.level!=null)must(x.kind==='location'&&['region','city'].includes(x.level)&&x.country_id&&x.center,'Local geography requires a country and coordinates');if(x.center!=null)must(Array.isArray(x.center)&&x.center.length===2&&Number.isFinite(x.center[0])&&Math.abs(x.center[0])<=180&&Number.isFinite(x.center[1])&&Math.abs(x.center[1])<=90&&cleanText(x.precision),'Coordinates require precision');}
 for(const a of g.articles){must(cleanText(a.title)&&cleanText(a.category)&&cleanText(a.region),'Invalid article metadata');refs(a.entity_ids,sets.entities,'article entities');refs(a.event_ids,sets.events,'article events');for(const id of a.event_ids)must(g.events.find(e=>e.id===id).article_ids.includes(a.id),'Article/event identity mismatch');must(['research','headline'].includes(a.atlasKind),'Invalid article kind');if(a.atlasKind==='headline')must(graphSourceURL(a.url),'Invalid article URL');if(a.published_at!=null)must(Number.isFinite(Date.parse(a.published_at)),'Invalid publication timestamp');if(a.retrieved_at!=null)must(Number.isFinite(Date.parse(a.retrieved_at)),'Invalid retrieval timestamp');}
 for(const e of g.evidence){must(graphSourceURL(e.url)&&cleanText(e.title)&&cleanText(e.publisher),'Invalid evidence');must(sets.articles.has(e.article_id),'Unknown evidence article');if(e.publication_date!=null)must(graphDate(e.publication_date),'Invalid evidence publication date');if(e.retrieved_at!=null)must(Number.isFinite(Date.parse(e.retrieved_at)),'Invalid evidence retrieval time');}
 for(const e of g.events){must(graphDate(e.event_date)&&cleanText(e.title)&&['observed','conditional'].includes(e.status),'Invalid dated event');refs(e.article_ids,sets.articles,'event articles',1);refs(e.entity_ids,sets.entities,'event entities');refs(e.evidence_ids,sets.evidence,'event evidence',1);for(const id of e.evidence_ids)must(e.article_ids.includes(g.evidence.find(x=>x.id===id).article_id),'Event evidence must belong to an event article');if(e.status==='conditional')must(cleanText(e.condition),'Conditional event requires condition');}
 for(const r of g.relationships){must(sets.entities.has(r.from_id)&&sets.entities.has(r.to_id)&&r.from_id!==r.to_id,'Unknown relationship endpoints');must(['mentioned_together','negotiations','trade_restriction','investment','supply_route','documented_consequence','documented_context','information_flow'].includes(r.kind)&&cleanText(r.label)&&cleanText(r.explanation),'Invalid relationship');refs(r.article_ids,sets.articles,'relationship articles',1);refs(r.evidence_ids,sets.evidence,'relationship evidence',1);refs(r.event_ids,sets.events,'relationship events');if(r.actor_ids)refs(r.actor_ids,sets.entities,'relationship actors');must(['mention','source_supported','conditional'].includes(r.status),'Invalid relationship status');must(r.kind!=='mentioned_together'||r.status==='mention','Co-mentions must be labelled mention');must(r.kind==='mentioned_together'||r.status!=='mention','A mention cannot assert a mechanism');if(r.kind!=='mentioned_together')must(r.event_ids.length>0&&graphDate(r.event_date),'Supported links require dated events');if(r.event_date!=null)must(graphDate(r.event_date),'Invalid relationship date');for(const id of r.event_ids)must(g.events.find(x=>x.id===id).event_date===r.event_date,'Relationship/event date mismatch');for(const id of r.event_ids)must(g.events.find(e=>e.id===id).status!=='conditional'||r.status==='conditional','Future event relationships must be conditional');if(r.status==='conditional')must(cleanText(r.condition),'Conditional link requires condition');if(r.directed!==undefined)must(typeof r.directed==='boolean'&&(!r.directed||r.status==='source_supported'&&['information_flow','trade_restriction','investment','supply_route','documented_consequence'].includes(r.kind)),'Direction requires a recorded flow or consequence');if(r.kind==='information_flow')must(r.directed===true,'Information flow requires supported direction');for(const id of r.evidence_ids)must(g.evidence.find(x=>x.id===id)&&r.article_ids.includes(g.evidence.find(x=>x.id===id).article_id),'Evidence must belong to a linked article');}
 return g;
}

export function buildKnowledgeGraph(stories,items,countries,matches){
 const g={schema_version:1,entities:countries.map(c=>({id:'country:'+c.id,kind:'country',code:c.id,name:c.name,center:c.center,precision:'Approximate country anchor; not an event location'})),articles:[],events:[],evidence:[],relationships:[]};
 const entities=new Map(g.entities.map(entity=>[entity.id,entity]));
 const countryIds=x=>countries.filter(c=>matches(x,c)).map(c=>'country:'+c.id);
 const entitiesByCountry=new Set(entities.keys());
 const countryNames=placeCountryNames(g.entities);
 const unique=[...new Map(items.map(x=>[x.url||x.id,x])).values()];
 for(const item of unique){
 if(item.curated_event){
  const {event_date,country,place,center,links}=item.curated_event;
  const countryId='country:'+country, eventId='event:'+item.id, evidenceId='headline:'+item.id;
  const ids=new Set([countryId,...links.flatMap(([from,to])=>[from,to])].filter(id=>entities.has(id)));
  let localId=null;
  if(center&&entities.has(countryId)){
   const isArea=place.endsWith(' area');
   const id=place==='Savannah River area'?'location:savannah-river':(isArea?'region':'city')+':curated:'+country+':'+place.toLowerCase();
   if(!entities.has(id)){const entity={id,kind:'location',name:place,country_id:countryId,level:isArea?'region':'city',center,precision:'Approximate place anchor; not a precise event venue or facility boundary'};entities.set(id,entity);g.entities.push(entity);}
   ids.add(id);localId=id;
  }
  // This particular DOE announcement explicitly names four priority locations.
  const namedSites=item.id==='global:ai-site-selection'&&item.url==='https://www.energy.gov/articles/doe-announces-site-selection-ai-data-center-and-energy-infrastructure-development-federal'&&entities.has(countryId)?[
   ['region:curated:US:idaho national laboratory area','Idaho National Laboratory area','region',[-112.85,43.52]],
   ['city:curated:US:oak ridge','Oak Ridge','city',[-84.27,36.01]],
   ['city:curated:US:paducah','Paducah','city',[-88.6,37.08]],
   ['location:savannah-river','Savannah River area','region',[-81.7,33.3]]
  ]:[];
  for(const [id,name,level,center] of namedSites){
   if(!entities.has(id)){const entity={id,kind:'location',name,country_id:countryId,level,center,precision:'Approximate place anchor; not a facility boundary'};entities.set(id,entity);g.entities.push(entity);}
   ids.add(id);
   g.relationships.push({id:'priority-site:'+item.id+':'+id,from_id:localId||countryId,to_id:id,kind:'documented_context',status:'source_supported',label:'DOE priority site · '+name,explanation:'The 24 July 2025 DOE announcement identifies this location as one of four sites selected for prospective AI and energy development. The connection represents the selection, not a completed project or travel route.',article_ids:[item.id],event_ids:[eventId],event_date,evidence_ids:[evidenceId]});
  }
  const entity_ids=[...ids];
  g.articles.push({...item,atlasKind:'headline',entity_ids,event_ids:[eventId],event_date});
  g.evidence.push({id:evidenceId,article_id:item.id,title:item.title,publisher:item.publisher,url:item.url,publication_date:item.published_at.slice(0,10),retrieved_at:item.retrieved_at,retrieval_precision:item.retrieval_precision,scope:'Source-backed research candidate; editorial approval pending. Date precision: day.'});
  g.events.push({id:eventId,title:item.title,text:item.summary,event_date,status:'observed',article_ids:[item.id],entity_ids,evidence_ids:[evidenceId]});
  for(const [index,[from_id,to_id,explanation]] of links.entries())if(entities.has(from_id)&&entities.has(to_id))g.relationships.push({id:'context:'+item.id+':'+index,from_id,to_id,kind:'documented_context',status:'source_supported',label:'Documented context',explanation,article_ids:[item.id],event_ids:[eventId],event_date,evidence_ids:[evidenceId]});
  if(item.thread_id==='us-ai-federal-land'&&localId)g.relationships.push({id:'site-context:'+item.id,from_id:countryId,to_id:localId,kind:'documented_context',status:'source_supported',label:'Federal programme · '+place,explanation:'The original agency record places this announcement or project within the US federal-land AI programme. This is geographic context, not an inferred causal link or route.',article_ids:[item.id],event_ids:[eventId],event_date,evidence_ids:[evidenceId]});
  continue;
 }
 const direct=countryIds(item),places=headlinePlaces(item,direct,entitiesByCountry,countryNames);
 for(const place of places)if(!entities.has(place.id)&&g.entities.length<1400){entities.set(place.id,place);g.entities.push(place);}
 const georgiaIsState=places.some(place=>place.id==='region:US-GA');
 const countryMatches=direct.filter(id=>id!=='country:GE'||!georgiaIsState);
 const headlineCountries=item.summary?new Set(countryIds({...item,summary:undefined})):null;
 const mentioned=headlineCountries?countryMatches.filter(id=>headlineCountries.has(id)):countryMatches;
 const ids=[...new Set([...countryMatches,...places.map(place=>place.country_id)])];
 const placeIds=places.filter(place=>entities.has(place.id)).map(place=>place.id);
 const a={...item,atlasKind:'headline',category:item.category||'General',region:item.region||'Unspecified',entity_ids:[...ids,...placeIds],event_ids:[],event_date:null};g.articles.push(a);const evidence={id:'headline:'+a.id,article_id:a.id,title:a.title,publisher:a.publisher||'Publisher',url:a.url,publication_date:a.published_at?.slice(0,10)||null,retrieved_at:a.retrieved_at||null,scope:item.summary?'Headline and publisher summary; geographic extraction is unreviewed':'Headline only; geographic extraction is unreviewed'};g.evidence.push(evidence);
 for(let i=0;i<Math.min(mentioned.length,8);i++)for(let j=i+1;j<Math.min(mentioned.length,8);j++)g.relationships.push({id:'mention:'+a.id+':'+i+':'+j,from_id:mentioned[i],to_id:mentioned[j],kind:'mentioned_together',status:'mention',label:'Mentioned together',explanation:'Both places are named in this headline. No causal relationship or event date has been established.',article_ids:[a.id],evidence_ids:[evidence.id],event_ids:[],event_date:null});}
 for(const story of stories){const c=story.payload,version=story.version||1,ids=countryIds({...c,atlasKind:'research'}),a={id:c.id,title:c.title,summary:c.summary,atlasKind:'research',category:c.category||'Unspecified',region:c.region||'Unspecified',version,status:story.status,coverage_end:c.coverage_end,published_at:story.published_at||null,retrieved_at:c.research_checked_at,entity_ids:ids,event_ids:[]};if(c.id==='us-ai-federal-land'){
  a.thread_id=c.id;
  if(c.sources.some(s=>s.id==='fr-2025-01395'&&s.url==='https://www.govinfo.gov/content/pkg/FR-2025-01-17/html/2025-01395.htm')&&countries.some(country=>country.id==='US')){if(!ids.includes('country:US'))ids.push('country:US');a.region='United States';}
 }
 g.articles.push(a);
 const evidenceMap=new Map();for(const s of c.sources){const id='research:'+c.id+':v'+version+':'+s.id;evidenceMap.set(s.id,id);g.evidence.push({...s,id,article_id:c.id,title:s.title,publisher:s.publisher,scope:'Evidence attached to story version '+version+'; '+(story.status==='published'?'published':'research preview')});}
 for(const e of c.timeline){const participants=[];for(const [entityId,name,kind,pattern] of [['organisation:doe','Department of Energy','organisation',/\bDOE\b|Department of Energy/],['organisation:nnsa','NNSA','organisation',/\bNNSA\b/],['organisation:amentum','Amentum','organisation',/\bAmentum\b/],['organisation:blm','Bureau of Land Management','organisation',/\bBLM\b|Bureau of Land Management/],['person:senator-heinrich','Senator Heinrich','person',/Senator Heinrich/]])if(pattern.test(e.text)){participants.push(entityId);if(!g.entities.some(x=>x.id===entityId))g.entities.push({id:entityId,name,kind,...(ids.includes('country:US')?{country_id:'country:US'}:{})});}a.entity_ids=[...new Set([...a.entity_ids,...participants])];const id=c.id+':v'+version+':'+e.id;a.event_ids.push(id);g.events.push({id,title:e.title,text:e.text,event_date:e.event_date,status:e.kind==='planned'?'conditional':'observed',...(e.kind==='planned'?{condition:'Planned event; occurrence not verified'}:{}),article_ids:[c.id],entity_ids:[...ids,...participants],evidence_ids:e.source_ids.map(s=>evidenceMap.get(s)),story_version:version});
 // Bind this reviewed location to its primary source, including older stories without a region.
 const negotiationSource=c.sources.find(source=>source.id==='nnsa-2026-07-20'&&source.url==='https://www.energy.gov/nnsa/articles/nnsa-selects-amentum-ai-data-center-and-energy-project-savannah-river-site');
 if(c.id==='us-ai-federal-land'&&e.id==='lease-negotiations'&&negotiationSource&&e.source_ids.includes(negotiationSource.id)&&/NNSA selected Amentum/.test(e.text)&&countries.some(country=>country.id==='US')){
 const place='location:savannah-river';if(!g.entities.some(x=>x.id===place))g.entities.push({id:place,kind:'location',name:'Savannah River area',level:'region',country_id:'country:US',center:[-81.7,33.3],precision:'Approximate area named by the source; not a facility boundary'});
 for(const [id,name] of [['organisation:nnsa','NNSA'],['organisation:amentum','Amentum']])if(!g.entities.some(x=>x.id===id))g.entities.push({id,kind:'organisation',name,country_id:'country:US'});
 const event=g.events.at(-1);event.entity_ids=[...new Set([...event.entity_ids,'country:US',place,'organisation:nnsa','organisation:amentum'])];a.entity_ids=[...new Set([...a.entity_ids,...event.entity_ids])];if(a.region==='Unspecified')a.region='United States';
 g.relationships.push({id:'research:'+id+':negotiation',from_id:'country:US',to_id:place,kind:'negotiations',status:'source_supported',label:'NNSA–Amentum lease negotiations',explanation:e.text+' The arc links a national agency context to the named site area; it is not a transport route or proof of a completed lease.',article_ids:[c.id],event_ids:[id],event_date:e.event_date,evidence_ids:[evidenceMap.get(negotiationSource.id)],actor_ids:['organisation:nnsa','organisation:amentum']});
 }
 }
 }
 return g;
}

export function graphFilters(hash){const p=new URLSearchParams(hash.split('?')[1]||'');return {region:p.get('region')||'',geography:['country','region','city'].includes(p.get('geography'))?p.get('geography'):'',place:p.get('place')||'',from:graphDate(p.get('from'))?p.get('from'):'',to:graphDate(p.get('to'))?p.get('to'):'',view:['all','story','timeline','related'].includes(p.get('view'))?p.get('view'):'all',metric:p.get('metric')==='events'||(!p.has('metric')&&p.get('view')==='timeline')?'events':'stories',event:p.get('event')||'',relation:p.get('relation')||'',conditional:p.get('conditional')==='yes'};}
export function relatedCoverage(focus,articles,entities) {
 if(!focus)return [];
 const stop=new Set(['about','after','before','their','there','these','those','with','from','that','this','have','will','says','said','could','would','press','release','news','more','over','into','what','when','which','latest','report','reports','announces','announce']);
 const terms=title=>new Set((title.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).filter(word=>!stop.has(word)));
 const focusTerms=terms(focus.title);
 return articles.flatMap(article=>{
  if(article.id===focus.id)return [];
  const sameThread=Boolean(focus.thread_id&&article.thread_id===focus.thread_id);
  const event=article.event_ids.some(id=>focus.event_ids.includes(id));
  const participants=article.entity_ids.filter(id=>focus.entity_ids.includes(id)&&['organisation','person'].includes(entities.get(id)?.kind));
  const sharedTerms=[...terms(article.title)].filter(word=>focusTerms.has(word));
  const specificTerms=sharedTerms.filter(word=>![...article.entity_ids,...focus.entity_ids].some(id=>{
   const entity=entities.get(id);
   return entity?.center&&terms(entity.name).has(word);
  }));
  if(!sameThread&&!event&&!participants.length&&(article.category!==focus.category||specificTerms.length<2))return [];
  const reason=sameThread?'Same documented story timeline':event?'Shared recorded event':participants.length?'Shared participant · '+participants.map(id=>entities.get(id).name).join(', '):'Similar headline terms · '+specificTerms.join(', ');
  return [{article,reason,score:Number(sameThread)*200+Number(event)*100+participants.length*10+specificTerms.length}];
 }).sort((a,b)=>{const threadA=focus.thread_id&&a.article.thread_id===focus.thread_id,threadB=focus.thread_id&&b.article.thread_id===focus.thread_id;if(threadA&&threadB)return (a.article.event_date||'').localeCompare(b.article.event_date||'')||a.article.id.localeCompare(b.article.id);if(threadA!==threadB)return threadA?-1:1;return b.score-a.score||(b.article.published_at||'').localeCompare(a.article.published_at||'')||a.article.id.localeCompare(b.article.id);});
}

export function coverageComparisons(focus,related,entities,evidence) {
 const mappedPlace=article=>{
  const places=article.entity_ids.map(id=>entities.get(id)).filter(entity=>entity?.center);
  const local=places.filter(entity=>entity.kind==='location');
  const cities=local.filter(entity=>entity.level==='city');
  const best=cities.length?cities:local.length?local:places;
  const countries=new Set(places.map(entity=>entity.country_id||entity.id));
  return countries.size===1&&best.length===1?best[0]:null;
 };
 const source=focus&&evidence.find(item=>item.article_id===focus.id);
 if(!source)return [];
 return related.flatMap(({article,reason})=>{
  let origin=mappedPlace(focus),destination=mappedPlace(article);
  if(!origin||!destination){
   // A two-country report can extend a comparison anchored to its shared country.
   const left=focus.entity_ids.filter(id=>entities.get(id)?.kind==='country');
   const right=article.entity_ids.filter(id=>entities.get(id)?.kind==='country');
   const shared=left.filter(id=>right.includes(id));
   const added=[...left,...right].filter(id=>!shared.includes(id));
   if(shared.length===1&&added.length===1){
    origin=entities.get(shared[0]);
    destination=entities.get(added[0]);
   }
  }
  const support=evidence.find(item=>item.article_id===article.id);
  if(!origin||!destination||origin.id===destination.id||!support)return [];
  return [{id:'coverage:'+article.id,from_id:origin.id,to_id:destination.id,status:'comparison',label:'Related coverage',
   explanation:reason+'. Geographic associations come from the two reports. This comparison describes coverage similarity.',
   event_date:null,event_ids:[],article_ids:[focus.id,article.id],evidence_ids:[source.id,support.id]}];
 });
}

export function projectKnowledgeGraph(g,filters={},categories=null,country='',article=''){
 const es=new Map(g.entities.map(x=>[x.id,x]));
 const inRange=d=>(!filters.from||d>=filters.from)&&(!filters.to||d<=filters.to);
 let articles=g.articles.filter(a=>(!categories||categories.includes(a.category))&&(!filters.region||a.region===filters.region));
 const relatedView=filters.view==='related'&&!!article;
 const place=relatedView?null:es.get(filters.place);
 if(relatedView)country='';
 if(place?.level)articles=articles.filter(a=>a.entity_ids.includes(place.id));
 const selectedThread=g.articles.find(a=>a.id===article)?.thread_id;
 const timelineArticleIds=new Set(g.articles.filter(a=>a.id===article||selectedThread&&a.thread_id===selectedThread).map(a=>a.id));
 const eligibleIds=new Set(articles.map(x=>x.id));const events=g.events.filter(e=>e.article_ids.some(id=>eligibleIds.has(id))&&(filters.conditional||e.status!=='conditional')&&inRange(e.event_date)&&(!place?.level||e.entity_ids.includes(place.id))&&(!country||e.entity_ids.some(id=>es.get(id)?.code===country||es.get(id)?.country_id==='country:'+country))&&(!article||!['story','timeline'].includes(filters.view)||e.article_ids.some(id=>filters.view==='timeline'?timelineArticleIds.has(id):id===article))).sort((a,b)=>a.event_date.localeCompare(b.event_date)||a.id.localeCompare(b.id));
 const current=events.find(x=>x.id===filters.event)||(filters.view==='timeline'?events[0]:null)||null;
 const elapsedEvents=current?events.slice(0,events.indexOf(current)+1):events;
 const datedEvents=new Set(elapsedEvents.map(e=>e.id));
 const timelineArticleSet=new Set(events.flatMap(e=>e.article_ids));
 const timelineArticles=articles.filter(a=>timelineArticleSet.has(a.id));
 articles=articles.filter(a=>{const byCountry=!country||a.entity_ids.some(id=>es.get(id)?.code===country||es.get(id)?.country_id==='country:'+country);const scoped=filters.view!=='story'&&filters.view!=='timeline'||!article||(filters.view==='timeline'?timelineArticleIds.has(a.id):a.id===article);const dated=filters.view==='timeline'||filters.metric==='events'?a.event_ids.some(id=>datedEvents.has(id)):!filters.from&&!filters.to||a.event_ids.some(id=>datedEvents.has(id))||(!a.event_ids.length&&a.published_at&&inRange(a.published_at.slice(0,10)));return byCountry&&scoped&&dated;});
 const focus=articles.find(a=>a.id===article),related=relatedView?relatedCoverage(focus,articles,es):[];
 if(relatedView)articles=focus?[focus,...related.map(match=>match.article)]:[];
 const ids=new Set(articles.map(x=>x.id));
 const visibleEvents=elapsedEvents.filter(e=>e.article_ids.some(id=>ids.has(id)));
 const visibleEventIds=new Set(visibleEvents.map(e=>e.id));
 const relations=g.relationships.filter(r=>r.article_ids.some(id=>ids.has(id))&&(filters.conditional||r.status!=='conditional')&&(!r.event_ids.length?filters.view!=='timeline'&&filters.metric!=='events':r.event_ids.some(id=>visibleEventIds.has(id))));
 if(relatedView)relations.push(...coverageComparisons(focus,related,es,g.evidence));
 const geographicIds=event=>event.entity_ids.filter(id=>es.get(id)?.center);
 const earlierPlaces=new Set(visibleEvents.filter(e=>e!==current).flatMap(geographicIds));
 const newPlaces=current?geographicIds(current).filter(id=>!earlierPlaces.has(id)).map(id=>es.get(id)):[];
 const level=filters.geography||(country?'region':'country');
 const stats={byCountry:{},total:articles.length,mapped:0,unmapped:0,max:0,known_events:visibleEvents.length,unassigned:articles.filter(a=>!a.event_ids.length).length};
 const heat={level,places:Object.create(null),max:0,matched:0,withoutPlace:0};
 const counts=(id,name,center,country)=>({id,name,center,country,total:0,stories:0,events:0,unassigned:0,categories:Object.create(null)});
 for(const e of g.entities){
  if(e.kind==='country')stats.byCountry[e.code]=counts(e.code,e.name,e.center,e.code);
  if(e.level===level&&e.center&&(!country||e.country_id==='country:'+country)){
   heat.places[e.id]=counts(e.id,e.name,e.center,es.get(e.country_id)?.code);
  }
 }
 if(level==='country')heat.places=stats.byCountry;
 function tally(ids,category,hasEvent){
  const entities=ids.map(id=>es.get(id)).filter(Boolean);
  const countries=new Set(entities.map(e=>e.kind==='country'?e.code:e.kind==='location'?es.get(e.country_id)?.code:null).filter(Boolean));
  const count=(row)=>{
   if(category===null)row.events++;
   else{row.stories++;if(!hasEvent)row.unassigned++;row.categories[category]=(row.categories[category]||0)+1;}
  };
  for(const code of countries)if(stats.byCountry[code])count(stats.byCountry[code]);
  const local=level==='country'?[...countries]:ids.filter(id=>Object.hasOwn(heat.places,id));
  if(level!=='country')for(const id of new Set(local))count(heat.places[id]);
  if(category!==null){
   if(countries.size)stats.mapped++;else stats.unmapped++;
  }
  if((filters.metric==='events')===(category===null)){
   if(local.length)heat.matched++;else heat.withoutPlace++;
  }
 }
 const reachedByArticle=new Map();
 if(filters.view==='timeline')for(const event of visibleEvents)for(const id of event.article_ids){
  if(!reachedByArticle.has(id))reachedByArticle.set(id,new Set());
  for(const placeId of event.entity_ids)reachedByArticle.get(id).add(placeId);
 }
 for(const a of articles)tally(filters.view==='timeline'?[...(reachedByArticle.get(a.id)||[])]:a.entity_ids,a.category,a.event_ids.length>0);
 for(const event of visibleEvents)tally(event.entity_ids,null,true);
 for(const row of new Set([...Object.values(stats.byCountry),...Object.values(heat.places)]))row.total=filters.metric==='events'?row.events:row.stories;
 stats.max=Math.max(0,...Object.values(stats.byCountry).map(row=>row.total));
 heat.max=Math.max(0,...Object.values(heat.places).map(row=>row.total));
 stats.heat=heat;
 return {articles,events,current,visibleEvents,relations,stats,related,newPlaces,timelineArticles};
}
export {graphArcPoints} from './globe-model.js';
