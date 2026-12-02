import vm from 'node:vm';
import {test,beforeEach,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {Miniflare} from 'miniflare';
import {readFileSync,readdirSync} from 'node:fs';
import {scriptFor,speechChunks,pcmWav,timelineSvg,validateCaptions} from '../worker/media-model.js';
const seed=JSON.parse(readFileSync('worker/case-study.json','utf8'));
let mf,db,bucket,calls,fail,videoStatus,videoURL,videoPosts,videoFailPoll;
const renderID='12345678-1234-1234-1234-123456789012';
const origin='https://epstmc.test';
beforeEach(async()=>{calls=0;fail=false;videoStatus='queued';videoPosts=0;videoFailPoll=false;videoURL='https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/owner/'+renderID+'.mp4';mf=new Miniflare({modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-05-01',d1Databases:{DB:'media-test'},r2Buckets:['BUCKET'],bindings:{SHOTSTACK_API_KEY:'fixture-video-key',OPENAI_API_KEY:'fixture-key',EPSTMC_MEDIA_GENERATION:'enabled',EPSTMC_TTS_MODEL:'fixture-speech',EPSTMC_IMAGE_MODEL:'fixture-image',EPSTMC_MEDIA_DAILY_LIMIT:'2',EPSTMC_SERVICE_KEY:'fixture-service'},outboundService:async req=>{calls++;const u=new URL(req.url);
if(u.hostname==='api.shotstack.io'){
 assert.equal(req.headers.get('x-api-key'),'fixture-video-key');
 if(req.method==='POST'){videoPosts++;const body=await req.json();assert.equal(body.output.destinations[0].exclude,true);return Response.json({success:true,response:{id:renderID}});}
 if(videoFailPoll)return new Response('private video error',{status:503});
 return Response.json({success:true,response:{id:renderID,status:videoStatus,url:videoURL}});
}
if(u.hostname==='shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com'){
 assert.equal(req.headers.get('x-api-key'),null);const bytes=new Uint8Array(64);bytes.set(new TextEncoder().encode('ftyp'),4);return new Response(bytes,{headers:{'Content-Type':'video/mp4'}});
}
assert.equal(u.hostname,'api.openai.com');const body=await req.json();assert.ok(!body.input||body.input.length<=4096);if(fail)return new Response('private provider diagnostic',{status:500});if(new URL(req.url).pathname.endsWith('/images/generations'))return Response.json({data:[{b64_json:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNc8AAAAASUVORK5CYII='}]});return new Response(new Uint8Array(4800),{headers:{'Content-Type':'application/octet-stream'}});}});db=await mf.getD1Database('DB');bucket=await mf.getR2Bucket('BUCKET');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())for(const sql of readFileSync('drizzle/'+f,'utf8').split(/-->\s*statement-breakpoint/))if(sql.trim())await db.prepare(sql).run();await ok('/api/initialize',{});});
afterEach(async()=>{await mf.dispose();});
async function request(path,body,extra={}){const headers={'oai-authenticated-user-id':'fixture-owner',...extra};const options={headers};if(body!==undefined){options.method='POST';headers.Origin=extra.Origin||origin;if(body instanceof FormData)options.body=body;else{headers['Content-Type']='application/json';options.body=JSON.stringify(body);}}if(body instanceof FormData){const serialized=new Request(origin+path,{method:'POST',body});headers['Content-Type']=serialized.headers.get('content-type');options.body=await serialized.arrayBuffer();}return mf.dispatchFetch(origin+path,options);}
async function ok(path,body){const r=await request(path,body);const value=await r.json();assert.ok(r.ok,JSON.stringify(value));return value;}
const generate=(method,key)=>ok('/api/media/generate',{expected_version:1,method,request_key:key});
async function approved(version=1){const c=(await ok('/api/review')).draft.payload;await ok('/api/review',{expected_version:version,action:'submit',note:'Isolated test'});await ok('/api/review',{expected_version:version,action:'approve',note:'Isolated test only',review:{evidence_checked:true,scenarios_are_conditional:true,checked_source_ids:c.sources.map(s=>s.id),assessment:'Synthetic local test review only'}});}
async function release(j){return ok('/api/media/decision',{id:j.id,action:'approve',note:'Isolated media test review'});}
async function publish(version=1,seq=0){return ok('/api/publish',{expected_version:version,expected_sequence:seq,kind:seq?'correction':'initial',summary:'Synthetic test publication'});}
test('script preserves source IDs, conditional outlook and all limitations',async()=>{const s=await scriptFor(seed);assert.ok(s.transcript.includes(seed.scenarios[0].condition));assert.ok(s.transcript.includes(seed.history[0].limitations));assert.ok(s.transcript.includes(seed.gaps.at(-1)));assert.ok(s.scenes.every(x=>Array.isArray(x.source_ids)));assert.equal(s.hash,(await scriptFor(seed)).hash);assert.equal(speechChunks(s.transcript).join(''),s.transcript);const wav=pcmWav([new Uint8Array(4800),new Uint8Array(4800)]);assert.equal(new DataView(wav.buffer).getUint32(40,true),9600);assert.equal(new DataView(wav.buffer).getUint32(24,true),24000);});
test('diagram escapes text and keeps exact event dates',()=>{const c=structuredClone(seed);c.timeline[0].title='<script>alert(1)</script>';const svg=timelineSvg(c);assert.ok(svg.includes('&lt;script&gt;'));assert.ok(!svg.includes('<script>'));assert.ok(svg.includes('2025-01-14'));});
test('media endpoints require editor identity and reject cross-origin mutations',async()=>{const r=await mf.dispatchFetch(origin+'/api/media',{headers:{Authorization:'Bearer fixture-service'}});assert.equal(r.status,401);assert.equal((await request('/api/media/generate',{method:'diagram',expected_version:1,request_key:'bad-origin'},{Origin:'https://evil.invalid'})).status,403);});
test('diagram is source-derived without releasing a generated asset',async()=>{const r=await request('/api/media/diagram');assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/svg/);assert.ok((await r.text()).includes(seed.coverage_end));assert.equal((await ok('/api/media')).assets.length,0);});
test('private generation is idempotent and cannot auto-approve media',async()=>{const j=await generate('diagram','unique-diagram');assert.equal(j.status,'review');const again=await generate('diagram','unique-diagram');assert.equal(j.id,again.id);assert.equal((await ok('/api/media')).assets.length,0);assert.equal((await request(j.url)).status,404);assert.equal((await request(j.url+'?preview=1')).status,200);assert.equal((await request('/api/media/decision',{id:j.id,action:'approve',note:'test'})).status,409);await approved();await release(j);assert.equal((await ok('/api/media')).assets.length,1);assert.equal((await request(j.url)).status,200);});
test('media approval rolls back when the audit insert fails',async()=>{const j=await generate('diagram','atomic-media');await approved();await db.prepare('DROP TABLE htp_audit').run();assert.equal((await request('/api/media/decision',{id:j.id,action:'approve',note:'test'})).status,503);assert.equal((await db.prepare('SELECT status FROM htp_media WHERE id=?').bind(j.id).first()).status,'review');});
test('corrections isolate old assets; published historical versions keep their media',async()=>{const j=await generate('diagram','version-one');await approved();await release(j);await publish();const payload=structuredClone(seed);payload.summary='Synthetic corrected summary';await ok('/api/draft',{payload,expected_version:1,note:'Synthetic correction'});assert.equal((await ok('/api/media')).assets.length,1);await approved(2);await publish(2,1);assert.equal((await ok('/api/media')).version,2);assert.equal((await ok('/api/media')).assets.length,0);assert.equal((await request(j.url)).status,404);assert.equal((await request(j.url+'?version=1')).status,200);assert.equal((await ok('/api/media?version=1')).assets[0].id,j.id);});
test('revoking media withdraws both reader listing and bytes',async()=>{const j=await generate('diagram','revocable');await approved();await release(j);await ok('/api/media/decision',{id:j.id,action:'reject',note:'Synthetic withdrawal'});assert.equal((await ok('/api/media')).assets.length,0);assert.equal((await request(j.url)).status,404);assert.equal((await request(j.url+'?preview=1')).status,404);});
test('chunked speech becomes one WAV with a matching transcript and bounded paid jobs',async()=>{const j=await generate('openai-tts','speech-one');assert.equal(j.status,'review');assert.ok(calls>=1&&calls<=6);assert.equal(j.attempts,calls);const obj=await bucket.get((await db.prepare('SELECT object_key FROM htp_media WHERE id=?').bind(j.id).first()).object_key);const data=new Uint8Array(await obj.arrayBuffer());assert.equal(new TextDecoder().decode(data.slice(0,4)),'RIFF');assert.equal(new DataView(data.buffer).getUint32(40,true),calls*4800);const attempts=calls;await generate('openai-tts','speech-one');assert.equal(calls,attempts);await generate('openai-tts','speech-two');assert.equal((await request('/api/media/generate',{method:'openai-tts',expected_version:1,request_key:'speech-three'})).status,429);assert.equal(j.metadata.transcript,(await scriptFor(seed)).transcript);});
test('provider failure records failure without retry, release or leaking credentials',async()=>{fail=true;const r=await request('/api/media/generate',{method:'openai-tts',expected_version:1,request_key:'failed-speech'});assert.equal(r.status,502);assert.equal(calls,1);const text=await r.text();assert.ok(!text.includes('fixture-key'));assert.ok(!text.includes('private provider diagnostic'));const j=await generate('openai-tts','failed-speech');assert.equal(j.status,'failed');assert.equal(calls,1);assert.equal((await ok('/api/media')).assets.length,0);});
test('uploads validate bytes, credits, transcript and video captions',async()=>{const form=()=>{const f=new FormData();f.set('kind','image');f.set('expected_version','1');f.set('caption','Synthetic upload');f.set('credit','Test author');f.set('rights','Original test');f.set('alt','Test image');f.set('file',new File(['<script>bad</script>'],'bad.png',{type:'image/png'}));return f;};assert.equal((await request('/api/media/upload',form())).status,400);const f=form();const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNc8AAAAASUVORK5CYII='),c=>c.charCodeAt(0));f.set('file',new File([png],'tiny.png',{type:'image/png'}));const r=await request('/api/media/upload',f);assert.equal(r.status,201,await r.clone().text());assert.equal((await r.json()).status,'review');assert.throws(()=>validateCaptions('not captions'));assert.throws(()=>validateCaptions('WEBVTT\n\n00:00.000 --> 00:01.000\n<script>bad</script>'));assert.equal(validateCaptions('WEBVTT\n\n00:00.000 --> 00:01.000\nSynthetic caption').startsWith('WEBVTT'),true);});
test('released audio serves byte ranges with private caching',async()=>{const j=await generate('openai-tts','range-audio');await approved();await release(j);const r=await request(j.url,undefined,{Range:'bytes=0-43'});assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,44);assert.match(r.headers.get('cache-control'),/private/);assert.match(r.headers.get('content-range'),/^bytes 0-43\//);});
test('feedback is triaged without changing evidence; analytics require opt-in',async()=>{const before=await ok('/api/story');const f=await ok('/api/engagement/feedback',{version:1,category:'source',message:'Synthetic evidence suggestion',source_url:'https://example.org/evidence'});assert.equal(f.state,'pending');assert.equal((await request('/api/engagement/event',{version:1,event:'audio_start'})).status,400);await ok('/api/engagement/event',{version:1,event:'audio_start',consent:true});await ok('/api/engagement/resolve',{id:f.id,state:'accepted',note:'Synthetic review for further research'});const r=await ok('/api/engagement/review');assert.equal(r.feedback[0].state,'accepted');assert.equal(r.metrics[0].count,1);assert.deepEqual((await ok('/api/story')).content,before.content);});
test('concurrent decisions create one media review event and keep released content immutable',async()=>{const j=await generate('diagram','concurrent-decision');await approved();const data={id:j.id,action:'approve',note:'Synthetic simultaneous review'};const responses=await Promise.all([request('/api/media/decision',data),request('/api/media/decision',data)]);assert.deepEqual(responses.map(x=>x.status).sort(),[200,409]);assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM htp_audit WHERE action='media_approve'").first()).n,1);await assert.rejects(db.prepare("UPDATE htp_media SET metadata='{}' WHERE id=?").bind(j.id).run());});
test('unsatisfiable byte ranges return 416 rather than exposing internal storage errors',async()=>{const j=await generate('openai-tts','invalid-range');await approved();await release(j);for(const range of ['bytes=-','bytes=999999999-','bytes=10-1','bytes=-0'])assert.equal((await request(j.url,undefined,{Range:range})).status,416);});
test('export contains exact source-linked scenes and version provenance',async()=>{const r=await request('/api/media/export');assert.equal(r.status,200);assert.match(r.headers.get('content-disposition'),/storyboard.json/);const data=await r.json();assert.equal(data.story_version,1);assert.equal(data.story_id,seed.id);assert.equal(data.review_status,'draft');assert.equal(data.sources.length,seed.sources.length);assert.equal(data.script_hash,(await scriptFor(seed)).hash);});
test('an interrupted job can be closed after five minutes without another provider call',async()=>{const j=await generate('diagram','abandonable');await db.prepare("UPDATE htp_media SET status='generating',updated_at='2020-01-01T00:00:00Z' WHERE id=?").bind(j.id).run();const r=await ok('/api/media/abandon',{id:j.id});assert.equal(r.status,'failed');assert.equal(calls,0);assert.equal((await request(j.url)).status,404);});

test('provider image is labelled as an illustration and held for media review',async()=>{const j=await generate('openai-image','provider-image');assert.equal(j.status,'review');assert.equal(j.kind,'image');assert.equal(calls,1);assert.match(j.metadata.disclosure,/AI-generated illustration/);assert.match(j.metadata.caption,/not documentary evidence/);assert.equal((await ok('/api/media')).assets.length,0);});
test('unconfigured providers report setup without making external requests',async()=>{await mf.setOptions({modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-05-01',d1Databases:{DB:'media-test'},r2Buckets:['BUCKET'],bindings:{EPSTMC_SERVICE_KEY:'fixture-service'},outboundService:async()=>{calls++;return new Response('unexpected',{status:500});}});const config=await ok('/api/media/config');assert.equal(config.audio_generation,false);assert.equal(config.image_generation,false);const r=await request('/api/media/generate',{method:'openai-tts',expected_version:1,request_key:'not-configured'});assert.equal(r.status,503);assert.equal(calls,0);});
test('workspace readiness is editor-only and reflects independent operational states',async()=>{const r=await ok('/api/workspace');assert.equal(r.totals.stories,1);assert.equal(r.totals.published,0);assert.equal(r.capabilities.storage,true);assert.equal(r.stories[0].status,'draft');assert.ok(!JSON.stringify(r).includes('fixture-key'));assert.equal((await mf.dispatchFetch(origin+'/api/workspace',{headers:{Authorization:'Bearer fixture-service'}})).status,401);});
test('offline worker is a script and app shell marks safe cache eligibility',async()=>{const sw=await mf.dispatchFetch(origin+'/sw.js');assert.equal(sw.status,200);assert.match(sw.headers.get('content-type'),/javascript/);assert.ok((await sw.text()).includes("u.pathname!=='/'"));const root=await mf.dispatchFetch(origin+'/');assert.equal(root.headers.get('x-epstmc-shell'),'1');const api=await request('/api/story');assert.equal(api.headers.get('x-epstmc-shell'),null);});
test('browser WebM upload stays bound to the selected story hash and remains unapproved',async()=>{const review=await ok('/api/media/review');const f=new FormData();f.set('kind','video');f.set('expected_version','1');f.set('expected_story_hash','wrong-hash');f.set('file',new File([new Uint8Array([26,69,223,163,...Array(20).fill(0)])],'clip.webm',{type:'video/webm;codecs=vp9'}));for(const [k,v] of Object.entries({caption:'Synthetic clip',credit:'Test',rights:'Original test',disclosure:'Silent test visualization',transcript:'Synthetic complete transcript',captions:'WEBVTT\n\n00:00.000 --> 00:01.000\nSynthetic caption'}))f.set(k,v);assert.equal((await request('/api/media/upload',f)).status,409);f.set('expected_story_hash',review.story_hash);const r=await request('/api/media/upload',f);assert.equal(r.status,201,await r.clone().text());const j=await r.json();assert.equal(j.mime,'video/webm');assert.equal(j.status,'review');assert.equal((await ok('/api/media')).assets.length,0);});

test('built Worker delivers an executable browser program after bundling',async()=>{const response=await mf.dispatchFetch(origin+'/');const html=await response.text();const source=html.match(/<script>([\s\S]*)<\/script>/)?.[1];assert.ok(source);assert.doesNotThrow(()=>new Function(source));});

test('bundled browser helpers execute without missing bundler support functions',async()=>{const html=await (await mf.dispatchFetch(origin+'/')).text();const source=html.match(/<script>([\s\S]*)<\/script>/)[1].replace(/act\(load\);\s*$/,'');const context=vm.createContext({document:{addEventListener(){},documentElement:{dataset:{},style:{setProperty(){}}}},window:{addEventListener(){}},location:{hash:'#/'},setInterval(){},localStorage:{getItem(){return null;}},URL,URLSearchParams,TextEncoder,structuredClone,testStory:structuredClone(seed)});vm.runInContext(source,context);const plan=vm.runInContext('buildBrowserVideoPlan(storyScript(testStory),{duration:75})',context);assert.ok(plan.pages.length>0);const copy=vm.runInContext('offlineSnapshot({version:1,content:testStory},null,[])',context);assert.equal(copy.id,seed.id);});

async function ageVideo(id){await db.prepare("UPDATE htp_media SET updated_at='2020-01-01T00:00:00Z' WHERE id=?").bind(id).run();}
test('hosted render persists once, imports privately, then requires story and media approval',async()=>{
 const j=await generate('shotstack-video','hosted-one');assert.equal(j.status,'generating');assert.equal(j.kind,'video');assert.equal(j.metadata.provider_id,renderID);
 assert.equal((await generate('shotstack-video','hosted-one')).id,j.id);assert.equal(videoPosts,1);
 assert.equal((await request('/api/media/video/refresh',{id:j.id})).status,429);
 await ageVideo(j.id);videoStatus='rendering';assert.equal((await ok('/api/media/video/refresh',{id:j.id})).status,'generating');
 await ageVideo(j.id);videoStatus='done';const finished=await ok('/api/media/video/refresh',{id:j.id});assert.equal(finished.status,'review');
 assert.equal((await request(finished.url)).status,404);assert.equal((await request(finished.url+'?preview=1')).status,200);
 assert.equal((await request('/api/media/decision',{id:j.id,action:'approve',note:'test'})).status,409);
 await approved();await release(finished);assert.equal((await request(finished.url)).status,200);
 assert.match(await (await request('/api/media/captions/'+j.id)).text(),/WEBVTT/);assert.equal(videoPosts,1);
});
test('provider jobs share one daily cap across narration, images and hosted video',async()=>{
 await generate('shotstack-video','shared-video');await generate('openai-image','shared-image');
 assert.equal((await request('/api/media/generate',{method:'openai-tts',expected_version:1,request_key:'over-cap'})).status,429);assert.equal(videoPosts,1);
});
test('unsafe render URLs and transient status failures preserve reference without resubmission',async()=>{
 const j=await generate('shotstack-video','bad-output');await ageVideo(j.id);videoStatus='done';videoURL='https://evil.invalid/private';
 assert.equal((await request('/api/media/video/refresh',{id:j.id})).status,502);
 assert.equal((await db.prepare('SELECT status FROM htp_media WHERE id=?').bind(j.id).first()).status,'generating');
 await ageVideo(j.id);videoFailPoll=true;const r=await request('/api/media/video/refresh',{id:j.id});assert.equal(r.status,502);assert.ok(!(await r.text()).includes('private video error'));
 assert.equal(videoPosts,1);assert.equal((await ok('/api/media')).assets.length,0);
});
test('failed and closed render jobs do not import output or resubmit',async()=>{
 const j=await generate('shotstack-video','render-failure');await ageVideo(j.id);videoStatus='failed';assert.equal((await ok('/api/media/video/refresh',{id:j.id})).status,'failed');
 assert.equal((await generate('shotstack-video','render-failure')).status,'failed');assert.equal(videoPosts,1);
 const k=await generate('shotstack-video','render-closed');await ageVideo(k.id);await ok('/api/media/abandon',{id:k.id});videoStatus='done';
 assert.equal((await ok('/api/media/video/refresh',{id:k.id})).status,'failed');assert.equal(videoPosts,2);
});
test('video status is scoped to story and same-origin editor access',async()=>{
 const j=await generate('shotstack-video','scoped-render');await ageVideo(j.id);
 assert.equal((await request('/api/media/video/refresh?story=other',{id:j.id})).status,404);
 assert.equal((await request('/api/media/video/refresh',{id:j.id},{Origin:'https://evil.invalid'})).status,403);
 assert.equal((await mf.dispatchFetch(origin+'/api/media/video/refresh',{method:'POST',headers:{Authorization:'Bearer fixture-service','Content-Type':'application/json'},body:JSON.stringify({id:j.id})})).status,401);
 assert.equal(videoPosts,1);
});

test('animated study serves a private, seekable MP4 with captions for matching evidence',async()=>{
 const {study_animation:animation}=await ok('/api/media');
 assert.ok(animation?.poster);
 assert.equal((await mf.dispatchFetch(origin+animation.url)).status,401);
 const clip=await request(animation.url,undefined,{Range:'bytes=0-31'});
 assert.equal(clip.status,206);
 assert.equal(clip.headers.get('content-type'),'video/mp4');
 assert.match(clip.headers.get('content-range'),/^bytes 0-31\//);
 assert.equal(new TextDecoder().decode((await clip.arrayBuffer()).slice(4,8)),'ftyp');
 const tail=await request(animation.url,undefined,{Range:'bytes=-64'});
 assert.equal(tail.status,206);
 assert.equal((await tail.arrayBuffer()).byteLength,64);
 assert.equal((await request(animation.url,undefined,{Range:'bytes=99-0'})).status,416);
 const captions=await (await request(animation.captions)).text();
 assert.match(captions,/^WEBVTT/);
 const cues=captions.split(/\n\n/).slice(1).filter(Boolean);
 assert.ok(cues.length>5);
 for(const cue of cues) {
  const [timing,...lines]=cue.trim().split('\n');
  assert.match(timing,/line:83%,start position:50% align:center size:92%$/);
  assert.ok(lines.length>=1&&lines.length<=2);
 }
 assert.equal((await request(animation.poster)).headers.get('content-type'),'image/jpeg');
 const payload=structuredClone(seed);
 payload.summary='Synthetic revision removes the original evidence summary.';
 await ok('/api/draft',{payload,expected_version:1,note:'Check animation revision binding'});
 assert.equal((await ok('/api/media')).study_animation,null);
 assert.equal((await request(animation.url)).status,404);
});
