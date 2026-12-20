import {admin1Texture} from './globe-admin1.js';
import {softwareGlobe} from './globe-software.js';
import {mountGlobeDetail} from './globe-detail-overlay.js';
import {DETAIL_MIN_DISTANCE,detailZoomDistance,detailRotateScale} from './globe-detail-model.js';
import {Scene,PerspectiveCamera,WebGLRenderer,CanvasTexture,SRGBColorSpace,Mesh,MeshPhongMaterial,MeshBasicMaterial,ConeGeometry,SphereGeometry,AmbientLight,DirectionalLight,ShaderMaterial,BackSide,Raycaster,Vector2,Vector3,BufferGeometry,Line,LineBasicMaterial,LineDashedMaterial} from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import boundaries from './atlas-boundaries.json';
import {heatColor,categoryColor,globeVector,globeHeatRows,globeCategoryMarkers,globeMapHit,graphArcPoints,graphArcStyle,graphArcStatus,globeStoryPose,globeArcLabelId,globePixelRatio} from './globe-model.js';

const WIDTH=2048,HEIGHT=1024;
function ringPath(ctx,ring,shift){let last=null;ring.forEach(([lon,lat],i)=>{let x=lon+shift;if(last!==null){while(x-last>180)x-=360;while(x-last< -180)x+=360;}last=x;const px=(x+180)/360*WIDTH,py=(90-lat)/180*HEIGHT;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);});ctx.closePath();}
function polygonPath(ctx,poly,shift){ctx.beginPath();for(const ring of poly)ringPath(ctx,ring,shift);}
function drawMaps(stats,selected,detail=1,focus=false){
 const visual=document.createElement('canvas'),hit=document.createElement('canvas');
 visual.width=WIDTH*detail;
 visual.height=HEIGHT*detail;
 hit.width=WIDTH;
 hit.height=HEIGHT;
 const ctx=visual.getContext('2d'),pick=hit.getContext('2d',{willReadFrequently:true});
 ctx.scale(detail,detail);
 const local=stats.heat&&stats.heat.level!=='country';
 const targets=boundaries.map(country=>({country:country.id}));
 const hitColor=code=>'rgb('+(code&255)+','+((code>>8)&255)+',0)';ctx.fillStyle='#102e31';ctx.fillRect(0,0,WIDTH,HEIGHT);pick.clearRect(0,0,WIDTH,HEIGHT);
 ctx.strokeStyle='#28474a';ctx.lineWidth=.5;for(let x=0;x<WIDTH;x+=WIDTH/12){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,HEIGHT);ctx.stroke();}for(let y=0;y<HEIGHT;y+=HEIGHT/6){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WIDTH,y);ctx.stroke();}
 boundaries.forEach((c,i)=>{const s=stats.byCountry[c.id],code=i+1;ctx.fillStyle=heatColor(local?0:s?.total||0,stats.max,focus ? .64 : 1);pick.fillStyle=hitColor(code);for(const poly of c.polygons)for(const shift of [-360,0,360]){polygonPath(ctx,poly,shift);ctx.fill('evenodd');ctx.strokeStyle=c.id===selected?'#fff3ce':'#90b1a3';ctx.lineWidth=c.id===selected?2.4:.65;ctx.stroke();polygonPath(pick,poly,shift);pick.fill('evenodd');}});
 if(local){
  const rows=globeHeatRows(stats).filter(place=>place.total>0).sort((a,b)=>a.total-b.total);
  for(const place of rows){
   const [lon,lat]=place.center;
   const x=(lon+180)/360*WIDTH,y=(90-lat)/180*HEIGHT;
   const color=heatColor(place.total,stats.heat.max,focus ? .72 : 1);
   const radius=(stats.heat.level==='region'?13:8)+5*Math.log1p(place.total)/Math.log1p(stats.heat.max);
   pick.fillStyle=hitColor(targets.push({country:place.country,place:place.id}));
   for(const shift of [-WIDTH,0,WIDTH]){
    const dx=x+shift;
    const gradient=ctx.createRadialGradient(dx,y,1,dx,y,radius);
    gradient.addColorStop(0,color);
    gradient.addColorStop(.35,color+'dd');
    gradient.addColorStop(1,color+'00');
    ctx.fillStyle=gradient;
    ctx.fillRect(dx-radius,y-radius,radius*2,radius*2);
    pick.beginPath();pick.arc(dx,y,radius*.7,0,Math.PI*2);pick.fill();
   }
  }
 }
 ctx.drawImage(admin1Texture(WIDTH,HEIGHT,detail),0,0,WIDTH,HEIGHT);
 return {visual,pick,targets};}
function mount(container,options){
 container.replaceChildren();
 const focus=!!options.focusCenters?.length;
 let renderer;try{renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{return softwareGlobe(container,options,drawMaps(options.stats,options.selected,2,focus));}
 const scene=new Scene(),camera=new PerspectiveCamera(42,1,.1,30),canvas=renderer.domElement;renderer.outputColorSpace=SRGBColorSpace;canvas.dataset.renderer='webgl-3d';canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-label','3D news globe. Drag to rotate, scroll or pinch to zoom. Arrow keys rotate; plus and minus zoom. Select a country by clicking it or using the country menu.');container.append(canvas);
 const tooltip=document.createElement('div');tooltip.className='globe-tooltip';tooltip.hidden=true;tooltip.setAttribute('aria-hidden','true');container.append(tooltip);
 const maps=drawMaps(options.stats,options.selected,renderer.capabilities.maxTextureSize>=4096?2:1,focus),map=new CanvasTexture(maps.visual);map.colorSpace=SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const sphereGeo=new SphereGeometry(1,renderer.capabilities.maxTextureSize>=4096?256:160,renderer.capabilities.maxTextureSize>=4096?192:112),earth=new Mesh(sphereGeo,new MeshPhongMaterial({map,shininess:9,specular:0x264845}));scene.add(earth);scene.add(new AmbientLight(0xffffff,1.45));const sun=new DirectionalLight(0xe4fff3,1.6);sun.position.set(4,3,5);camera.add(sun);scene.add(camera);
 const atmosphereMaterial=new ShaderMaterial({side:BackSide,transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec3 n; void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec3 n; void main(){float f=pow(1.0-abs(n.z),4.0);gl_FragColor=vec4(0.32,0.78,0.69,f*0.32);}'});const atmosphere=new Mesh(new SphereGeometry(1.025,64,48),atmosphereMaterial);scene.add(atmosphere);
 const controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.09;controls.rotateSpeed=.65;controls.autoRotateSpeed=.55;controls.minDistance=DETAIL_MIN_DISTANCE;controls.maxDistance=5;controls.enableZoom=false;controls.minPolarAngle=.08;controls.maxPolarAngle=Math.PI-.08;controls.zoomToCursor=false;
 const home=globeStoryPose(options.focusCenters||[])||globeVector(...(options.center||[-20,20]),options.selected?2.1:3.1);
 const initial=options.pose?.position||home;camera.position.fromArray(initial);controls.update();
 const detail=mountGlobeDetail(container,options);
 const markers=[],markerGeo=new SphereGeometry(1,12,10),materials=new Map();
 for(const data of globeCategoryMarkers(options.stats,options.featuredPlaces)){
  if(!materials.has(data.category))materials.set(data.category,new MeshBasicMaterial({color:categoryColor(data.category)}));
  const marker=new Mesh(markerGeo,materials.get(data.category));
  marker.scale.setScalar(.011+Math.min(.013,Math.log1p(data.count)*.003));
  marker.position.fromArray(data.point);
  marker.userData=data;
  markers.push(marker);
  scene.add(marker);
 }
 const arcMeshes=[],arcLabels=[],accents=[];
 const arcs=options.arcs||[],labelId=globeArcLabelId(arcs);
 for(const arc of arcs){
  const points=graphArcPoints(arc.from,arc.to).map(point=>new Vector3(...point));
  const geometry=new BufferGeometry().setFromPoints(points);
  const {color,opacity,dashed}=graphArcStyle(arc);
  const style={color,transparent:true,opacity};
  const material=dashed?new LineDashedMaterial({...style,dashSize:.035,gapSize:.025}):new LineBasicMaterial(style);
  const line=new Line(geometry,material);
  line.computeLineDistances();
  line.userData={relationship:arc.id,label:arc.label,status:arc.status};
  scene.add(line);
  arcMeshes.push(line);
  if(arc.directed){
   const tipIndex=Math.floor(points.length*.76),tip=points[tipIndex];
   const size=Math.min(.025,points[0].distanceTo(points.at(-1))*.13);
   const arrow=new Mesh(new ConeGeometry(size*.31,size,10),new MeshBasicMaterial(style));
   arrow.position.copy(tip);
   arrow.quaternion.setFromUnitVectors(new Vector3(0,1,0),tip.clone().sub(points[tipIndex-1]).normalize());
   scene.add(arrow);
   accents.push(arrow);
  }
  if(arc.id!==labelId)continue;
  const label=document.createElement('button');
  label.className='globe-arc-label';
  label.textContent=arc.label;
  label.title=arc.label;
  label.setAttribute('aria-label','Connection: '+arc.label);
  label.addEventListener('pointerdown',event=>event.stopPropagation());
  label.onclick=()=>options.onRelationship?.(arc.id);
  container.append(label);
  arcLabels.push({element:label,point:points[Math.floor(points.length/2)]});
 }
 const zoomPointers=new Map();let pinchDistance=0,multiGesture=false;
 const raycaster=new Raycaster(),pointer=new Vector2();let disposed=false,frame=null,down=null,lastHover='',dirty=true,interacting=false,hasDragged=false,rotating=options.rotate,lastFrame=0;
 function resize(){if(disposed)return;const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setPixelRatio(globePixelRatio(w,h,globalThis.devicePixelRatio));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;}
 const observer=new ResizeObserver(resize);observer.observe(container);resize();
 function findAt(event){const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);raycaster.params.Line.threshold=Math.min(.025,(camera.position.length()-1)*.025);const land=raycaster.intersectObject(earth)[0];const connection=raycaster.intersectObjects(arcMeshes.filter(x=>x.visible)).find(x=>!land||x.distance<land.distance+.015);if(connection)return connection.object.userData;if(!land)return null;const dot=raycaster.intersectObjects(markers.filter(x=>x.visible)).find(x=>x.distance<=land.distance+.035);if(dot)return dot.object.userData;const u=land.uv,x=Math.max(0,Math.min(WIDTH-1,Math.floor(u.x*WIDTH))),y=Math.max(0,Math.min(HEIGHT-1,Math.floor((1-u.y)*HEIGHT)));return globeMapHit(maps,x,y);}
 function hover(e){if(zoomPointers.has(e.pointerId)){zoomPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(zoomPointers.size>1){const [a,b]=[...zoomPointers.values()],next=Math.hypot(a.x-b.x,a.y-b.y);if(next>1&&pinchDistance>1)zoom(pinchDistance/next);pinchDistance=next;tooltip.hidden=true;return;}}if(down){if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)hasDragged=true;tooltip.hidden=true;return;}const hit=findAt(e);if(!hit){tooltip.hidden=true;return;}if(hit.relationship){tooltip.textContent=hit.label+' · '+graphArcStatus(hit.status);tooltip.hidden=false;const rect=container.getBoundingClientRect();tooltip.style.left=Math.max(8,Math.min(e.clientX-rect.left+14,rect.width-240))+'px';tooltip.style.top=Math.max(8,e.clientY-rect.top+14)+'px';lastHover='';return;}const c=hit.place?options.stats.heat.places[hit.place]:options.stats.byCountry[hit.country];if(!c){tooltip.hidden=true;return;}const key=(hit.place||hit.country)+'|'+(hit.category||'');if(key!==lastHover){tooltip.replaceChildren();const title=document.createElement('strong');title.textContent=c.name;const count=document.createElement('span');count.textContent=(c.stories??c.total)+' stories · '+(c.events??0)+' known events'+(hit.category?' · '+hit.category+': '+hit.count:'');tooltip.append(title,count);lastHover=key;}tooltip.hidden=false;const r=container.getBoundingClientRect();tooltip.style.left=Math.max(8,Math.min(e.clientX-r.left+14,r.width-240))+'px';tooltip.style.top=Math.max(8,Math.min(e.clientY-r.top+14,r.height-85))+'px';}
 function start(e){zoomPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(zoomPointers.size>1){multiGesture=true;down=null;const [a,b]=[...zoomPointers.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);}else{multiGesture=false;down={x:e.clientX,y:e.clientY,id:e.pointerId};hasDragged=false;}tooltip.hidden=true;}
 function end(e){zoomPointers.delete(e.pointerId);if(multiGesture){if(!zoomPointers.size){multiGesture=false;pinchDistance=0;}down=null;return;}if(!down||down.id!==e.pointerId)return;const click=!hasDragged&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=6;down=null;if(click){const found=findAt(e);if(found?.relationship)options.onRelationship?.(found.relationship);else if(found?.place)options.onPlace?.(found.place);else if(found&&found.country!==options.selected)options.onSelect(found.country);}}
 function cancel(e){if(e)zoomPointers.delete(e.pointerId);if(!zoomPointers.size){multiGesture=false;pinchDistance=0;}down=null;hasDragged=false;tooltip.hidden=true;}
 function zoom(factor){const distance=camera.position.length(),next=detailZoomDistance(distance,factor);camera.position.multiplyScalar(next/distance);controls.update();dirty=true;tooltip.hidden=true;}
 function wheel(e){e.preventDefault();zoom(Math.exp(Math.max(-.35,Math.min(.35,e.deltaY*(e.deltaMode===1 ? .035 : e.deltaMode===2 ? .18 : .0018)))));}
 function keyboard(e){if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();const radius=camera.position.length(),lon=Math.atan2(-camera.position.z,camera.position.x)*180/Math.PI,lat=Math.asin(camera.position.y/radius)*180/Math.PI;let a=lon,b=lat,r=radius;const scale=detailRotateScale(radius);if(e.key==='ArrowLeft')a-=12*scale;if(e.key==='ArrowRight')a+=12*scale;if(e.key==='ArrowUp')b=Math.min(85,b+10*scale);if(e.key==='ArrowDown')b=Math.max(-85,b-10*scale);if(e.key==='+'||e.key==='=')r=detailZoomDistance(r,.72);if(e.key==='-')r=detailZoomDistance(r,1/.72);camera.position.fromArray(globeVector(a,b,r));controls.update();dirty=true;}
 const onContextLost=e=>{e.preventDefault();tooltip.hidden=true;container.classList.add('globe-context-lost');};const onContextRestored=()=>{container.classList.remove('globe-context-lost');dirty=true;};
 canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('pointermove',hover);canvas.addEventListener('pointerleave',()=>{tooltip.hidden=true;});canvas.addEventListener('keydown',keyboard);canvas.addEventListener('wheel',wheel,{passive:false});canvas.addEventListener('webglcontextlost',onContextLost);canvas.addEventListener('webglcontextrestored',onContextRestored);
 controls.addEventListener('change',()=>{dirty=true;});controls.addEventListener('start',()=>{interacting=true;options.onInteraction?.(true);});controls.addEventListener('end',()=>{interacting=false;options.onInteraction?.(false);});
 const visibility=()=>{dirty=true;};document.addEventListener('visibilitychange',visibility);
 function animate(now=0){if(disposed)return;frame=requestAnimationFrame(animate);
 const seconds=Math.min(.05,(now-lastFrame)/1000);
 lastFrame=now;
 if(!container.isConnected||document.hidden||!container.clientHeight)return;
 const distance=camera.position.length();
 controls.rotateSpeed=.65*detailRotateScale(distance);controls.autoRotate=rotating&&distance>2.45&&!interacting&&!container.matches(':hover, :focus-within');
 controls.update(seconds);if(dirty||interacting){const d=camera.position.length(),a=d-1,local=d<1.08;const near=Math.max(.00002,Math.min(.1,a*.025));if(Math.abs(camera.near-near)>near*.03){camera.near=near;camera.updateProjectionMatrix();}
 atmosphere.visible=!local;for(const line of arcMeshes)line.visible=!local;for(const mesh of accents)mesh.visible=!local;
 for(const marker of markers){const scale=Math.min(1,a/.4),r=1+Math.min(.019,a*.12);marker.position.fromArray(marker.userData.point).normalize().multiplyScalar(r);marker.scale.setScalar((.011+Math.min(.013,Math.log1p(marker.userData.count)*.003))*scale);}
 renderer.render(scene,camera);detail.update(camera.position.toArray(),interacting||zoomPointers.size>0||controls.autoRotate);for(const item of arcLabels){const p=item.point.clone().project(camera),visible=!local&&item.point.dot(camera.position)>1.01&&Math.abs(p.x)<1&&Math.abs(p.y)<1;item.element.hidden=!visible;if(visible){item.element.style.left=(p.x*.5+.5)*container.clientWidth+'px';item.element.style.top=(-p.y*.5+.5)*container.clientHeight+'px';}}dirty=false;}}animate();
 return {setRotation(active){rotating=active;},getPose(){return {position:camera.position.toArray()};},reset(){camera.position.fromArray(home);controls.update();dirty=true;},dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();detail.dispose();map.dispose();sphereGeo.dispose();earth.material.dispose();atmosphere.geometry.dispose();atmosphereMaterial.dispose();markerGeo.dispose();for(const m of materials.values())m.dispose();for(const line of arcMeshes){line.geometry.dispose();line.material.dispose();}for(const mesh of accents){if(mesh.geometry!==markerGeo)mesh.geometry.dispose();mesh.material.dispose();}renderer.dispose();document.removeEventListener('visibilitychange',visibility);container.replaceChildren();}};
}
window.EPSTMCGlobe={mount};
