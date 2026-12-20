// Progressive map detail. Public geography is deliberately independent of news evidence.
import {globeBasis,sphereSurface} from './globe-model.js';
export const DETAIL_MIN_DISTANCE=1.00025;
export const DETAIL_MAX_TILES=16;
export const DETAIL_MAX_ZOOM=14;
export const DETAIL_MIN_ZOOM=3;
export const DETAIL_MAX_BYTES=2*1024*1024;
const RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function detailZoomDistance(distance,factor){
 return clamp(1+(distance-1)*factor,DETAIL_MIN_DISTANCE,5);
}
export function detailRotateScale(distance){
 return Math.min(1,Math.max(.00025,(distance-1)/.65));
}
export function detailLevel(z){
 return z<3?'Countries':z<5?'Countries and regions':z<7?'States / provinces':z<9?'Counties / districts and cities':z<11?'Cities and towns':'Towns, villages and local boundaries';
}
export function mercatorTile(lon,lat,z){
 const n=2**z,phi=clamp(lat,-85.05112878,85.05112878)*RAD;
 return [(lon+180)/360*n,(1-Math.asinh(Math.tan(phi))/Math.PI)/2*n];
}
export function tileVector(x,y,extent,tile){
 const n=2**tile.z,lon=((tile.x+x/extent)/n*360-180)*RAD,lat=Math.atan(Math.sinh(Math.PI*(1-2*(tile.y+y/extent)/n)));
 return [Math.cos(lon)*Math.cos(lat),Math.sin(lat),-Math.sin(lon)*Math.cos(lat)];
}
export function detailPlan(position,width,height){
 const distance=Math.hypot(...position);
 if(!width||!height||distance>2.45)return {z:0,tiles:[]};
 const basis=globeBasis(position),focal=height/(2*Math.tan(21*RAD));
 let z=clamp(Math.floor(Math.log2(2*Math.PI*focal/Math.max(.00025,distance-1)/512))+1,DETAIL_MIN_ZOOM,DETAIL_MAX_ZOOM);
 const center=[Math.atan2(-position[2],position[0])/RAD,Math.asin(position[1]/distance)/RAD];
 if(Math.abs(center[1])>85.051)return {z:0,tiles:[]};
 const samples=[center];
 for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
  const p=sphereSurface(width*i/6,height*j/6,width,height,basis);if(!p)continue;
  const lon=Math.atan2(-p[2],p[0])/RAD,lat=Math.asin(clamp(p[1],-1,1))/RAD;
  const near=center[0]+((lon-center[0]+540)%360-180);samples.push([near,lat]);
 }
 while(z>=DETAIL_MIN_ZOOM){
  const n=2**z,xy=samples.map(p=>mercatorTile(...p,z)),c=mercatorTile(...center,z);
  const x0=Math.floor(Math.min(...xy.map(p=>p[0]))),x1=Math.floor(Math.max(...xy.map(p=>p[0])));
  const y0=clamp(Math.floor(Math.min(...xy.map(p=>p[1]))),0,n-1),y1=clamp(Math.floor(Math.max(...xy.map(p=>p[1]))),0,n-1);
  if((x1-x0+1)*(y1-y0+1)<=DETAIL_MAX_TILES){
   const tiles=[];
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tiles.push({z,x:((x%n)+n)%n,y,priority:(x+.5-c[0])**2+(y+.5-c[1])**2});
   return {z,tiles:[...new Map(tiles.sort((a,b)=>a.priority-b.priority).map(t=>[tileKey(t),t])).values()]};
  }
  z--;
 }
 return {z:0,tiles:[]};
}
export function tileKey(t){return t.z+'/'+t.x+'/'+t.y;}
export function detailProject(point,basis,width,height){
 const n=basis.n,d=basis.distance,front=point[0]*n[0]+point[1]*n[1]+point[2]*n[2];
 if(front<=1/d)return null;
 const depth=d-front;if(depth<.000001)return null;
 const f=height/(2*Math.tan(21*RAD)),right=basis.right,up=basis.up;
 return [width/2+(point[0]*right[0]+point[1]*right[1]+point[2]*right[2])*f/depth,height/2-(point[0]*up[0]+point[1]*up[1]+point[2]*up[2])*f/depth];
}
// Keep larger, high-priority labels separate from surrounding map context.
export function globeLabelLayout(labels,measure,width,height,bottomInset,limit){
 const layout=[];
 for(const label of labels){
  if(layout.length>=limit)break;
  const {name,x,y,featured}=label;
  const {width:measured,size}=measure(label);
  const halfWidth=measured/2+7,halfHeight=size/2+5;
  if(layout.some(other=>other.name.toLowerCase()===name.toLowerCase()&&Math.hypot(other.x-x,other.y-y)<72))continue;
  const positions=featured?[{x,y:y-17},{x,y:y+17}]:[{x,y}];
  for(const p of positions){
   const box=[p.x-halfWidth,p.y-halfHeight,p.x+halfWidth,p.y+halfHeight];
   if(box[0]<5||box[1]<5||box[2]>width-5||box[3]>height-bottomInset)continue;
   if(layout.some(other=>box[0]<other.box[2]&&box[2]>other.box[0]&&box[1]<other.box[3]&&box[3]>other.box[1]))continue;
   layout.push({...label,textX:p.x,textY:p.y,size,box});
   break;
  }
 }
 return layout;
}
const placeZoom={country:3,state:4,province:4,region:4,county:6,district:7,city:5,town:8,village:10,hamlet:12,borough:11,suburb:11,quarter:12,neighbourhood:13,isolated_dwelling:14,island:8};
export function placeVisible(kind,z){return Object.hasOwn(placeZoom,kind)&&z>=placeZoom[kind];}
export function boundaryVisible(level,z){return Number.isInteger(level)&&level>=2&&level<=(z<5?4:z<7?5:z<9?6:z<11?8:10);}
export function labelPriority(kind,rank){return (placeZoom[kind]??20)*100+Math.max(0,Math.min(99,Number(rank)||50));}

export function regionLabelsForTile(anchors,tile){if(tile.z<4||tile.z>10)return [];return anchors.filter(([name,lon,lat])=>name&&Number.isFinite(lon)&&Number.isFinite(lat)).flatMap(([name,lon,lat])=>{const [x,y]=mercatorTile(lon,lat,tile.z);return Math.floor(x)===tile.x&&Math.floor(y)===tile.y?[{name,kind:'region',priority:499,point:tileVector(x-tile.x,y-tile.y,1,tile)}]:[];}).slice(0,200);}
