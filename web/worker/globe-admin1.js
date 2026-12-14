// Public-domain Natural Earth v5.1.2 generalized Admin-1 linework.
import dataset from './atlas-admin1-lines.json' with {type:'json'};
export const admin1Source=dataset.source;
export function decodeAdminLine(encoded){
 const points=[];let index=0,lon=0,lat=0;
 const read=()=>{let value=0,shift=0,part;do{if(index>=encoded.length||shift>30)throw Error('Invalid administrative polyline');part=encoded.charCodeAt(index++)-63;if(part<0||part>63)throw Error('Invalid administrative polyline');value+=(part&31)*2**shift;shift+=5;}while(part>=32);return value%2?-(value+1)/2:value/2;};
 while(index<encoded.length){lon+=read();lat+=read();points.push([lon/1000,lat/1000]);}
 return points;
}
export function admin1Lines(code){
 const groups=code?[[code,dataset.groups[code]]]:Object.entries(dataset.groups);
 return groups.flatMap(([country,styles])=>styles?styles.flatMap((paths,style)=>paths.map(path=>({country,dashed:style===1,points:decodeAdminLine(path)}))):[]);
}
// Append open boundary segments, wrapping the antimeridian without introducing a closing edge.
export function appendAdminLine(ctx,points,width,height){
 if(points.length<2)return;
 let last=null;const unwrapped=points.map(([lon,lat])=>{if(last!==null){while(lon-last>180)lon-=360;while(lon-last< -180)lon+=360;}last=lon;return [lon,lat];});
 const min=Math.min(...unwrapped.map(p=>p[0])),max=Math.max(...unwrapped.map(p=>p[0]));
 for(const shift of [-360,0,360]){
  if(max+shift< -180||min+shift>180)continue;
  for(let i=0;i<unwrapped.length;i++){const [lon,lat]=unwrapped[i],x=(lon+shift+180)/360*width,y=(90-lat)/180*height;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
 }
}
let cached=null;
// One transparent atlas per active texture resolution, independent of filters or news counts.
export function admin1Texture(width,height,detail){
 const key=width+'x'+height+'@'+detail;if(cached?.key===key)return cached.canvas;
 const canvas=document.createElement('canvas');canvas.width=width*detail;canvas.height=height*detail;const ctx=canvas.getContext('2d');ctx.scale(detail,detail);ctx.lineJoin='round';ctx.lineCap='round';
 const lines=admin1Lines();
 for(const dashed of [false,true]){
  ctx.beginPath();
  for(const line of lines)if(line.dashed===dashed)appendAdminLine(ctx,line.points,width,height);
  ctx.setLineDash(dashed?[2,2]:[]);ctx.strokeStyle='rgba(16,44,40,.76)';ctx.lineWidth=1.1;ctx.stroke();
  ctx.strokeStyle='rgba(199,226,210,.56)';ctx.lineWidth=.48;ctx.stroke();
 }
 cached={key,canvas};return canvas;
}
