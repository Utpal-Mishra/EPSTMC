import {globeVector,globeBasis,sphereSurface,categoryColor,globeCategoryMarkers,globeMapHit,graphArcPoints,graphArcStyle,graphArcStatus,globeStoryPose,globeArcLabelId} from './globe-model.js';
import {mountGlobeDetail} from './globe-detail-overlay.js';
import {detailZoomDistance,detailRotateScale} from './globe-detail-model.js';
// Perspective ray/sphere intersection and texture mapping use the same 3D coordinates as WebGL.
export function softwareGlobe(container,options,maps){
 const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-label','3D news globe. Drag to rotate; scroll or pinch to zoom. Arrow keys rotate; plus and minus zoom. Click a country or use the country menu.');canvas.dataset.renderer='software-3d';container.append(canvas);
 const ctx=canvas.getContext('2d'), textureWidth=maps.visual.width, textureHeight=maps.visual.height;
 const texture=maps.visual.getContext('2d').getImageData(0,0,textureWidth,textureHeight).data;
 const detail=mountGlobeDetail(container,options);
 const tooltip=document.createElement('div');tooltip.className='globe-tooltip';tooltip.hidden=true;tooltip.setAttribute('aria-hidden','true');container.append(tooltip);
 const home=globeStoryPose(options.focusCenters||[])||globeVector(...(options.center||[-20,20]),options.selected?2.1:3.1);
 let position=options.pose?.position||home,disposed=false,frame=0,down=null,dragged=false,hadMulti=false,pinch=0;const pointers=new Map();let rotating=options.rotate,spinFrame=0,lastSpin=0,markerHits=[],arcHits=[];const arcs=(options.arcs||[]).map(a=>({...a,points:graphArcPoints(a.from,a.to)}));
 const markers=globeCategoryMarkers(options.stats,options.featuredPlaces),labelId=globeArcLabelId(arcs);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 function render(){frame=0;if(disposed||!container.isConnected||!container.clientWidth||!container.clientHeight)return;const basis=globeBasis(position),active=pointers.size>0||(rotating&&basis.distance>2.45&&!container.matches(':hover, :focus-within'));const cap=active?512:1024,width=container.clientWidth,height=container.clientHeight,scale=Math.min(Math.max(1,globalThis.devicePixelRatio||1),cap/Math.max(width,height));const w=Math.round(width*scale),h=Math.round(height*scale);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}const image=ctx.createImageData(w,h),pixels=image.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const surface=sphereSurface(x+.5,y+.5,w,h,basis);
  if(!surface)continue;
  const lon=Math.atan2(-surface[2],surface[0]),lat=Math.asin(Math.max(-1,Math.min(1,surface[1])));
  const tx=(lon/(Math.PI*2)+.5)*textureWidth-.5;
  const ty=Math.max(0,Math.min(textureHeight-1,(.5-lat/Math.PI)*textureHeight-.5));
  const left=Math.floor(tx),top=Math.floor(ty),bottom=Math.min(textureHeight-1,top+1);
  const x0=(left+textureWidth)%textureWidth,x1=(x0+1)%textureWidth;
  const fx=tx-left,fy=ty-top;
  const a=(top*textureWidth+x0)*4,b=(top*textureWidth+x1)*4;
  const c=(bottom*textureWidth+x0)*4,d=(bottom*textureWidth+x1)*4;
  const to=(y*w+x)*4,light=.66+.34*Math.max(0,dot(surface,basis.n));
  for(let channel=0;channel<3;channel++){
   const upper=texture[a+channel]*(1-fx)+texture[b+channel]*fx;
   const lower=texture[c+channel]*(1-fx)+texture[d+channel]*fx;
   pixels[to+channel]=(upper*(1-fy)+lower*fy)*light;
  }
  pixels[to+3]=255;
 }
 ctx.putImageData(image,0,0);
 const focal=h/(2*Math.tan(21*Math.PI/180));
 const project=point=>{
  const normal=point.map(value=>value/Math.hypot(...point));
  if(dot(normal,basis.n)<=1/basis.distance)return null;
  const rel=point.map((value,i)=>value-position[i]),depth=-dot(rel,basis.n);
  return {x:w/2+dot(rel,basis.right)*focal/depth,y:h/2-dot(rel,basis.up)*focal/depth};
 };
 arcHits=[];
 for(const arc of (basis.distance<1.08?[]:arcs)){
  const projected=arc.points.map(project),visible=projected.filter(Boolean),style=graphArcStyle(arc);
  ctx.beginPath();
  for(const [i,p] of projected.entries()){
   if(!p)continue;
   if(projected[i-1])ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
   arcHits.push({...p,relationship:arc.id,label:arc.label,status:arc.status});
  }
  ctx.strokeStyle=style.color;
  ctx.fillStyle=style.color;
  ctx.globalAlpha=style.opacity;
  ctx.lineWidth=arc.selected?2.8:1.7;
  ctx.setLineDash(style.dashed?[5,4]:[]);
  ctx.stroke();
  ctx.setLineDash([]);
  if(arc.directed){
   const i=Math.floor(projected.length*.76),tip=projected[i],tail=projected[i-1];
   if(tip&&tail){
    const first=visible[0],last=visible.at(-1);
    const length=Math.min(9,Math.hypot(last.x-first.x,last.y-first.y)*.18);
    const angle=Math.atan2(tip.y-tail.y,tip.x-tail.x);
    ctx.beginPath();
    ctx.moveTo(tip.x,tip.y);
    for(const side of [-.5,.5])ctx.lineTo(tip.x-length*Math.cos(angle+side),tip.y-length*Math.sin(angle+side));
    ctx.fill();
   }
  }
  ctx.globalAlpha=1;
  if(arc.id===labelId&&visible.length>8){
   const middle=visible[Math.floor(visible.length/2)];
   ctx.font='14px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#10201f';
   ctx.strokeText(arc.label.slice(0,38),middle.x,middle.y-10);ctx.fillStyle='#f2e4be';ctx.fillText(arc.label.slice(0,38),middle.x,middle.y-10);
  }
 }
 markerHits=[];const altitude=basis.distance-1,markerRadius=1+Math.min(.019,altitude*.12),markerScale=Math.min(1,altitude/.4);for(const m of markers){const normal=m.point.map(v=>v/1.019),p=normal.map(v=>v*markerRadius);if(dot(normal,basis.n)<=1/basis.distance+Math.min(.01,altitude*.1))continue;const rel=p.map((v,i)=>v-position[i]),depth=-dot(rel,basis.n);if(depth<=0)continue;const sx=w/2+dot(rel,basis.right)*focal/depth,sy=h/2-dot(rel,basis.up)*focal/depth;markerHits.push({...m,x:sx,y:sy,depth,radius:(.011+Math.min(.013,Math.log1p(m.count)*.003))*markerScale*focal/depth});}markerHits.sort((a,b)=>b.depth-a.depth);for(const m of markerHits){ctx.beginPath();ctx.arc(m.x,m.y,Math.max(2.3,m.radius),0,Math.PI*2);ctx.fillStyle=categoryColor(m.category);ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=4;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#081c1c';ctx.lineWidth=.8;ctx.stroke();}detail.update(position,active);}
 function requestRender(){if(!frame&&!disposed)frame=requestAnimationFrame(render);}
 function resize(){requestRender();}
 const observer=new ResizeObserver(resize);observer.observe(container);resize();
 function at(e){const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*canvas.width,y=(e.clientY-rect.top)/rect.height*canvas.height;for(const a of arcHits)if(Math.hypot(x-a.x,y-a.y)<=7)return a;for(const m of markerHits.slice().reverse())if(Math.hypot(x-m.x,y-m.y)<=Math.max(6,m.radius+3))return m;const s=sphereSurface(x,y,canvas.width,canvas.height,globeBasis(position));if(!s)return null;const lon=Math.atan2(-s[2],s[0]),lat=Math.asin(Math.max(-1,Math.min(1,s[1]))),px=Math.min(2047,Math.max(0,Math.floor((lon/(Math.PI*2)+.5)*2048))),py=Math.min(1023,Math.max(0,Math.floor((.5-lat/Math.PI)*1024)));return globeMapHit(maps,px,py);}
 function orient(dx,dy,zoom=1){const d=Math.hypot(...position),lon=Math.atan2(-position[2],position[0])*180/Math.PI,lat=Math.asin(position[1]/d)*180/Math.PI;const scale=detailRotateScale(d);position=globeVector(lon+dx*scale,Math.max(-85,Math.min(85,lat+dy*scale)),detailZoomDistance(d,zoom));requestRender();}
 function begin(e){canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){down={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;hadMulti=false;}else{hadMulti=true;const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}tooltip.hidden=true;options.onInteraction?.(true);requestRender();}
 function move(e){if(pointers.has(e.pointerId)){const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>1){const [a,b]=[...pointers.values()],next=Math.hypot(a.x-b.x,a.y-b.y);if(next>1&&pinch>1)orient(0,0,pinch/next);pinch=next;}else{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)dragged=true;if(dragged)orient(-(e.clientX-old.x)*.4,(e.clientY-old.y)*.4);}return;}
 const found=at(e);if(found?.relationship){tooltip.textContent=found.label+' · '+graphArcStatus(found.status);tooltip.hidden=false;const rect=container.getBoundingClientRect();tooltip.style.left=Math.max(8,Math.min(e.clientX-rect.left+14,rect.width-240))+'px';tooltip.style.top=Math.max(8,e.clientY-rect.top+14)+'px';return;}const c=found?.place?options.stats.heat.places[found.place]:options.stats.byCountry[found?.country];if(!c){tooltip.hidden=true;return;}tooltip.replaceChildren();const title=document.createElement('strong'),count=document.createElement('span');title.textContent=c.name;count.textContent=(c.stories??c.total)+' stories · '+(c.events??0)+' known events'+(found.category?' · '+found.category+': '+found.count:'');tooltip.append(title,count);tooltip.hidden=false;const r=container.getBoundingClientRect();tooltip.style.left=Math.max(8,Math.min(e.clientX-r.left+14,r.width-240))+'px';tooltip.style.top=Math.max(8,Math.min(e.clientY-r.top+14,r.height-85))+'px';}
 function end(e){const click=down?.id===e.pointerId&&!dragged&&!hadMulti&&e.type!=='pointercancel';pointers.delete(e.pointerId);if(!pointers.size){down=null;options.onInteraction?.(false);requestRender();}if(click){const found=at(e);if(found?.relationship)options.onRelationship?.(found.relationship);else if(found?.place)options.onPlace?.(found.place);else if(found&&found.country!==options.selected)options.onSelect(found.country);}}
 function wheel(e){e.preventDefault();tooltip.hidden=true;orient(0,0,Math.exp(Math.max(-.35,Math.min(.35,e.deltaY*(e.deltaMode===1 ? .035 : e.deltaMode===2 ? .18 : .0018)))));}
 function key(e){const keys={ArrowLeft:[-12,0,1],ArrowRight:[12,0,1],ArrowUp:[0,10,1],ArrowDown:[0,-10,1],'+':[0,0,.72],'=':[0,0,.72],'-':[0,0,1/.72]};if(keys[e.key]){e.preventDefault();orient(...keys[e.key]);}}
 canvas.addEventListener('pointerdown',begin);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('pointerenter',requestRender);canvas.addEventListener('pointerleave',()=>{tooltip.hidden=true;requestRender();});canvas.addEventListener('wheel',wheel,{passive:false});canvas.addEventListener('keydown',key);
 function spin(now){
  spinFrame=requestAnimationFrame(spin);
  if(now-lastSpin<83)return;
  const seconds=Math.min(.1,(now-lastSpin)/1000);
  lastSpin=now;
  if(rotating&&Math.hypot(...position)>2.45&&!pointers.size&&!document.hidden&&container.clientHeight&&!container.matches(':hover, :focus-within'))orient(3.3*seconds,0);
 }
 spinFrame=requestAnimationFrame(spin);
 return {setRotation(active){rotating=active;},getPose(){return {position:[...position]};},reset(){position=home;requestRender();},dispose(){disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(spinFrame);observer.disconnect();detail.dispose();options.onInteraction?.(false);container.replaceChildren();}};
}
