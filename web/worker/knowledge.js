import seed from './case-study.json' with {type:'json'};
import geography from './atlas-geography.json' with {type:'json'};
import {countryMentions} from './atlas.js';
import {newsData} from './news.js';
import {buildKnowledgeGraph,validateKnowledgeGraph} from './knowledge-model.js';
import {HttpError,must,cleanText,hash} from './model.js';

const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function readKnowledgeGraph(db){
 const rows=(await db.prepare(`SELECT s.id,v.version,v.payload,p.sequence,p.published_at FROM htp_stories s JOIN htp_versions v ON v.story_id=s.id AND v.version=COALESCE((SELECT version FROM htp_publications p2 WHERE p2.story_id=s.id ORDER BY sequence DESC LIMIT 1),s.latest) LEFT JOIN htp_publications p ON p.story_id=v.story_id AND p.version=v.version ORDER BY s.id LIMIT 100`).all()).results;
 const stories=rows.map(x=>({...x,payload:JSON.parse(x.payload),status:x.sequence?'published':'research_preview'}));if(!stories.some(x=>x.id===seed.id))stories.push({payload:seed,version:1,status:'not_saved'});
 const news=await newsData(db);let g=buildKnowledgeGraph(stories,[...news.items.filter(item=>item.curated_event),...news.items.filter(item=>!item.curated_event)].slice(0,1200),geography,countryMentions);
 const meta=await db.prepare('SELECT revision,payload FROM kg_metadata ORDER BY revision DESC LIMIT 1').first();
 if(meta){
  const override=JSON.parse(meta.payload);
  const current=new Map(g.articles.map(article=>[article.id,article]));
  const eligible=new Set(override.articles.filter(article=>current.has(article.id)&&(article.atlasKind!=='research'||article.version===current.get(article.id).version)).map(article=>article.id));
  const generated=new Map(g.entities.map(entity=>[entity.id,entity]));
  const legacyMetadata=!override.entities.some(entity=>entity.level);
  for(const key of ['entities','articles','events','evidence','relationships']){
   let extra=override[key];
   if(key==='entities'&&legacyMetadata)extra=extra.map(entity=>{
    const level=generated.get(entity.id)?.level;
    return level&&entity.kind==='location'&&entity.center&&entity.country_id?{...entity,level}:entity;
   });
   if(key==='articles')extra=extra.filter(article=>eligible.has(article.id)).map(article=>{
    if(!legacyMetadata||article.atlasKind!=='headline')return article;
    const countries=new Set(article.entity_ids.filter(id=>generated.get(id)?.kind==='country'));
    const local=current.get(article.id).entity_ids.filter(id=>{
     const place=generated.get(id);
     return place?.level&&(!countries.size||countries.has(place.country_id));
    });
    return {...article,entity_ids:[...new Set([...article.entity_ids,...local])].slice(0,100)};
   });
   if(key==='events'||key==='relationships')extra=extra.filter(item=>item.article_ids.every(id=>eligible.has(id)));
   if(key==='evidence')extra=extra.filter(item=>eligible.has(item.article_id));
   g[key]=[...new Map([...g[key],...extra].map(item=>[item.id,item])).values()];
  }
  // Preserve source-backed thread routing when older metadata predates the thread field.
  for(const article of g.articles){const fresh=current.get(article.id);if(fresh?.thread_id&&!article.thread_id)article.thread_id=fresh.thread_id;}
 }

 validateKnowledgeGraph(g);return {...g,metadata_revision:meta?.revision||0,coverage:{headline_country_method:'Unreviewed headline name or alias matching.',headline_geography_method:'Geography uses unreviewed place-name matches in headlines and available publisher summaries. Linked places can describe context, participants or an event location.',event_method:'Explicit dated research events, source-backed global research candidates or owner-linked metadata; no inferred event IDs for ordinary headlines.',source_status:'Selected feeds and version-bound research; publication/retrieval times are separate.',snapshot_id:await hash(g)}};
}
export async function persistKnowledgeGraph(db,g){
 const id=g.coverage.snapshot_id;if(await db.prepare('SELECT id FROM kg_snapshots WHERE id=?').bind(id).first())return false;
 const statements=[];for(const [key,table,cols] of [
 ['entities','kg_entities',['kind','name']],['articles','kg_articles',[]],['events','kg_events',['event_date']],['evidence','kg_evidence',['article_id']],['relationships','kg_relationships',['from_id','to_id','event_date','kind']]]){
 const fields=['snapshot_id','id',...cols,'payload'];
 statements.push(db.prepare('INSERT OR IGNORE INTO '+table+' ('+fields.join(',')+') SELECT ?,json_extract(value,\'$.id\')'+cols.map(c=>",json_extract(value,'$."+c+"')").join('')+',value FROM json_each(?)').bind(id,JSON.stringify(g[key])));
 }
 statements.push(db.prepare('INSERT OR IGNORE INTO kg_snapshots (id,created_at,article_count,relationship_count) VALUES (?,?,?,?)').bind(id,new Date().toISOString(),g.articles.length,g.relationships.length));
 await db.batch(statements);return true;
}
export async function knowledgeRoute(request,env,actor){
 const url=new URL(request.url),db=env.DB;
 if(url.pathname==='/api/graph'&&request.method==='GET')return json(await readKnowledgeGraph(db));
 if(url.pathname==='/api/graph/metadata'&&request.method==='GET'){const latest=await db.prepare('SELECT revision,payload,note,created_at FROM kg_metadata ORDER BY revision DESC LIMIT 1').first();return json({revision:latest?.revision||0,graph:latest?JSON.parse(latest.payload):null,note:latest?.note||''});}
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 must(actor&&request.headers.get('origin')===url.origin,'Same-origin editor required');
 if(url.pathname==='/api/graph/index'){const g=await readKnowledgeGraph(db);const created=await persistKnowledgeGraph(db,g);return json({...g,indexed:true,snapshot_created:created});}
 if(url.pathname==='/api/graph/metadata'){
 must((request.headers.get('content-type')||'').includes('application/json'),'Use JSON');must(Number(request.headers.get('content-length')||0)<=1048576,'Metadata is too large');const text=await request.text();must(new TextEncoder().encode(text).length<=1048576,'Metadata is too large');let input;try{input=JSON.parse(text);}catch{throw new HttpError(400,'Invalid graph JSON');}
 const g=validateKnowledgeGraph(input.graph);must(cleanText(input.note),'Explain the metadata change');must(Number.isSafeInteger(input.expected_revision)&&input.expected_revision>=0,'Expected revision required');const revision=input.expected_revision+1,time=new Date().toISOString(),token=crypto.randomUUID();
 try{const result=await db.batch([db.prepare('INSERT INTO kg_metadata (revision,payload,actor,note,created_at) SELECT ?,?,?,?,? WHERE COALESCE((SELECT MAX(revision) FROM kg_metadata),0)=?').bind(revision,JSON.stringify(g),actor,input.note,time,input.expected_revision),db.prepare("INSERT INTO htp_audit (id,story_id,version,action,actor,note,created_at) SELECT ?,NULL,NULL,'graph_metadata',?,?,? WHERE EXISTS (SELECT 1 FROM kg_metadata WHERE revision=? AND created_at=?)").bind(token,actor,input.note,time,revision,time)]);if(!result[0].meta.changes)throw new HttpError(409,'Graph metadata changed; reload');}catch(e){if(e instanceof HttpError)throw e;throw new HttpError(409,'Graph metadata changed; reload');}
 return json({revision,status:'saved',note:'Graph metadata saved. Story facts, versions and editorial approvals have not changed.'},201);
 }
 throw new HttpError(404,'Graph route not found');
}
