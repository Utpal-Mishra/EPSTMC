// Screen-space vector overlay, projected onto the same spherical surface as both renderers.
import regionalAnchors from 'atlas-region-anchors';
import {globeBasis,globeVector,globePixelRatio} from './globe-model.js';
import {detailPlan,detailProject,detailLevel,tileKey,globeLabelLayout} from './globe-detail-model.js';
const workerVersion=typeof document!=='undefined'&&document.currentScript?.src?new URL(document.currentScript.src).searchParams.get('v'):null;
const localRegionLabels=regionalAnchors.map(([name,lon,lat])=>({name,kind:'region',priority:499,point:globeVector(lon,lat)}));
const CACHE_LIMIT=48,CACHE_TTL=3600000,MAX_CONCURRENT=3;
const tileCache=new Map(),failures=new Map();
function cached(key){
 const item=tileCache.get(key);if(!item)return null;
 if(Date.now()-item.at>(item.detail.partial?30000:CACHE_TTL)){tileCache.delete(key);return null;}
 return item.detail;
}
function remember(key,detail){tileCache.delete(key);tileCache.set(key,{detail,at:Date.now()});while(tileCache.size>CACHE_LIMIT)tileCache.delete(tileCache.keys().next().value);}
function fail(key){failures.set(key,Date.now());while(failures.size>CACHE_LIMIT)failures.delete(failures.keys().next().value);}
function recentFailure(key){return Date.now()-(failures.get(key)||0)<30000;}
export function mountGlobeDetail(container,options={}){
 const canvas=document.createElement('canvas');canvas.className='globe-detail-overlay';canvas.setAttribute('aria-hidden','true');canvas.style.pointerEvents='none';container.append(canvas);
 const ctx=canvas.getContext('2d');
 const credit=document.createElement('div');credit.className='globe-detail-credit';
 const status=document.createElement('span');status.className='globe-detail-status';status.setAttribute('aria-live','polite');credit.append(status);
 const links=document.createElement('span');links.className='globe-detail-attribution';
 for(const [text,href] of [['Natural Earth','https://www.naturalearthdata.com/'],['OpenFreeMap','https://openfreemap.org/'],['© OpenMapTiles','https://openmaptiles.org/'],['© OpenStreetMap contributors','https://www.openstreetmap.org/copyright']]){
  if(links.childNodes.length)links.append(document.createTextNode(' · '));
  const a=document.createElement('a');a.textContent=text;a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
 }
 credit.append(links);container.append(credit);
 let worker=null,workerUnavailable=false,disposed=false,pose=null,plannedPose=null,plan={z:0,tiles:[]},w=0,h=0,ratio=1,timer=0,drawTimer=0,serial=0,lastDraw=0,lastStatus='',moving=false;
 const pending=new Map(),countryLabels=Object.values(options.stats?.byCountry||{}).filter(c=>c.center&&c.name).map(c=>({name:c.name,kind:'country',priority:c.id===options.selected?-100:Math.max(0,100-(c.total||0)),point:globeVector(...c.center)}));
 const featured=(options.featuredPlaces||[]).map(place=>({name:place.name,kind:place.kind,point:globeVector(...place.center),featured:true}));
 const setStatus=text=>{if(text!==lastStatus){status.textContent=text;lastStatus=text;}};
 function resize(){
  const width=container.clientWidth,height=container.clientHeight;
  const scale=globePixelRatio(width,height,globalThis.devicePixelRatio);
  if(w!==width||h!==height||ratio!==scale){w=width;h=height;ratio=scale;canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));ctx?.setTransform(ratio,0,0,ratio,0,0);return true;}
  return false;
 }
 function statusText(){
  if(!plan.tiles.length)return 'Country and Admin-1 boundaries · Zoom for local detail';
  const ready=plan.tiles.filter(t=>cached(tileKey(t))).length;
  const failed=plan.tiles.filter(t=>recentFailure(tileKey(t))||cached(tileKey(t))?.partial).length;
  return detailLevel(plan.z)+' · Z'+plan.z+(workerUnavailable?' · Detail unavailable':failed===plan.tiles.length?' · Source unavailable; base geography retained':failed?' · Partial geographic coverage':ready===plan.tiles.length?'':' · Loading visible detail…');
 }
 function draw(full=false){
  if(disposed||!ctx||!pose||document.hidden||!container.isConnected||!w||!h)return;
  const now=performance.now();if(!full&&now-lastDraw<40)return;lastDraw=now;
  ctx.clearRect(0,0,w,h);const basis=globeBasis(pose);
  const loaded=plan.tiles.map(t=>cached(tileKey(t))).filter(Boolean);
  const lines=loaded.flatMap(t=>t.lines).sort((a,b)=>(a.level===0?12:a.level)-(b.level===0?12:b.level));
  const groups=new Map();let total=0;const limit=full?48000:18000;
  for(const line of lines){const key=line.level+'|'+line.disputed;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(line);total+=line.coords.length/3;}
  const stride=Math.max(1,Math.ceil(total/limit));
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const [key,items] of groups){
   const [levelText,dispute]=key.split('|'),level=Number(levelText);
   ctx.beginPath();
   for(const {coords} of items){let open=false;const count=coords.length/3;
    for(let i=0;i<count;){const p=detailProject(coords.subarray(i*3,i*3+3),basis,w,h);
     if(!p||Math.abs(p[0]-w/2)>w*8||Math.abs(p[1]-h/2)>h*8){open=false;}
     else if(open)ctx.lineTo(...p);else{ctx.moveTo(...p);open=true;}
     if(i===count-1)break;i=Math.min(count-1,i+stride);
    }
   }
   ctx.strokeStyle=level===0?'#769caa99':level<=2?'#c5d8cbd9':level<=4?'#a0c1b6c7':level<=6?'#86ac9bb3':'#83aa9b90';
   ctx.lineWidth=level===0?.8:level<=2?1.5:level<=4?1.1:level<=6?.85:.6;
   ctx.setLineDash(dispute==='true'?[4,3]:[]);ctx.stroke();
  }
  ctx.setLineDash([]);
  const localRegions=basis.distance<2.45&&(plan.z<=7||!loaded.length||loaded.some(t=>t.partial))?localRegionLabels:[];
  const context=[...loaded.flatMap(t=>t.labels),...localRegions,...(plan.z<5||!loaded.length?countryLabels:[])].sort((a,b)=>a.priority-b.priority);
  const bottom=Math.max(26,credit.offsetHeight+6);
  const projected=[...featured,...context].flatMap(label=>{
   const point=detailProject(label.point,basis,w,h);
   if(!point)return [];
   const [x,y]=point;
   return x>=5&&x<=w-5&&y>=5&&y<=h-bottom?[{...label,x,y}]:[];
  });
  const featuredPins=[];
  for(const point of projected.filter(label=>label.featured)){
   if(featuredPins.some(p=>Math.hypot(p.x-point.x,p.y-point.y)<10))continue;
   featuredPins.push(point);
   ctx.beginPath();ctx.arc(point.x,point.y,5,0,Math.PI*2);
   ctx.lineWidth=3;ctx.strokeStyle='#102624';ctx.stroke();
   ctx.fillStyle='#ffeca9';ctx.fill();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  const setFont=label=>{
   const major=['country','state','province','region','city'].includes(label.kind);
   const size=label.featured?15:major?13:12;
   ctx.font=(label.featured?'700 ':major?'600 ':'500 ')+size+'px system-ui, sans-serif';
   return size;
  };
  const measure=label=>({size:setFont(label),width:ctx.measureText(label.name).width});
  const labelLimit=Math.min(full?42:25,Math.max(8,Math.floor(w*(h-bottom)/(featured.length?11000:8500))));
  for(const label of globeLabelLayout(projected,measure,w,h,bottom,labelLimit)){
   setFont(label);
   ctx.lineWidth=label.featured?5:3.5;ctx.strokeStyle='#102624';ctx.strokeText(label.name,label.textX,label.textY);
   ctx.fillStyle=label.featured?'#fff1c2':'#e0ece2';ctx.fillText(label.name,label.textX,label.textY);
  }
  setStatus(statusText());
 }
 function pump(){
  if(disposed||!plan.tiles.length||document.hidden)return;
  const next=plan.tiles.filter(t=>!cached(tileKey(t))&&!recentFailure(tileKey(t))&&![...pending.values()].some(p=>p.key===tileKey(t)));
  if(!next.length){setStatus(statusText());return;}
  if(!worker&&!workerUnavailable){
   try{
    worker=new Worker('/atlas-detail-worker.js'+(workerVersion?'?v='+encodeURIComponent(workerVersion):''),{name:'epstmc-geography'});
    worker.onmessage=({data})=>{
     const entry=pending.get(data.id);if(!entry||disposed)return;pending.delete(data.id);
     if(data.detail)remember(entry.key,data.detail);else if(data.error)fail(entry.key);
     // A timeout is a transient failure; a viewport cancellation is not.
     else if(data.cancelled&&!entry.cancelled)fail(entry.key);
     draw(true);pump();
    };
    worker.onerror=()=>{workerUnavailable=true;worker?.terminate();worker=null;pending.clear();draw(true);};
   }catch{workerUnavailable=true;}
  }
  if(!worker){setStatus(statusText());return;}
  for(const tile of next.slice(0,Math.max(0,MAX_CONCURRENT-pending.size))){
   const id=++serial,key=tileKey(tile);pending.set(id,{key,cancelled:false});worker.postMessage({id,tile});
  }
  setStatus(statusText());
 }
 function settle(){
  timer=0;if(disposed||!pose||document.hidden)return;moving=false;
  plannedPose=[...pose,w,h];plan=detailPlan(pose,w,h);const wanted=new Set(plan.tiles.map(tileKey));
  for(const [id,p] of pending)if(!wanted.has(p.key)&&!p.cancelled){p.cancelled=true;worker?.postMessage({id,cancel:true});}
  draw(true);pump();
 }
 function update(position,active=false){
  if(disposed||!ctx)return;const changedSize=resize();pose=[...position];moving=active;
  const d=Math.hypot(...position),diff=plannedPose?Math.hypot(...position.map((v,i)=>v-plannedPose[i])):Infinity;
  const changed=changedSize||diff>Math.max(.000003,(d-1)*.045)||!plannedPose||plannedPose[3]!==w||plannedPose[4]!==h;
  if(changed){
   clearTimeout(timer);
   if(d>2.45){if(plan.tiles.length||!plannedPose){plan={z:0,tiles:[]};for(const [id,p] of pending)if(!p.cancelled){p.cancelled=true;worker?.postMessage({id,cancel:true});}}plannedPose=[...pose,w,h];}
   else timer=setTimeout(settle,active?240:140);
  }
  draw(false);
  if(!active&&!changed&&!timer){clearTimeout(drawTimer);drawTimer=setTimeout(()=>{if(!moving){draw(true);pump();}},100);}
 }
 function visibility(){if(!document.hidden){resize();settle();}}
 document.addEventListener('visibilitychange',visibility);
 return {update,dispose(){disposed=true;clearTimeout(timer);clearTimeout(drawTimer);worker?.terminate();pending.clear();document.removeEventListener('visibilitychange',visibility);canvas.remove();credit.remove();}};
}
