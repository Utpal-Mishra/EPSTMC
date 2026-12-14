// Same-origin, owner-authenticated map proxy. Never forward cookies, identity or news text.
import {DETAIL_MAX_BYTES,DETAIL_MAX_ZOOM,DETAIL_MIN_ZOOM} from './globe-detail-model.js';
const failure=(status)=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function parseTilePath(path){
 const m=/^\/api\/map\/tiles\/(\d{1,2})\/(\d{1,5})\/(\d{1,5})\.pbf$/.exec(path);
 if(!m)return null;const [z,x,y]=m.slice(1).map(Number),n=2**z;
 return z>=DETAIL_MIN_ZOOM&&z<=DETAIL_MAX_ZOOM&&x<n&&y<n?{z,x,y}:null;
}
export async function boundedBytes(stream,max=DETAIL_MAX_BYTES){
 if(!stream)return new Uint8Array();
 const reader=stream.getReader(),parts=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw Error('Tile exceeds size budget');}parts.push(value);}}
 finally{reader.releaseLock();}
 const output=new Uint8Array(total);let offset=0;for(const part of parts){output.set(part,offset);offset+=part.byteLength;}return output;
}
export async function mapTileRoute(request,fetcher=fetch){
 if(request.method!=='GET')return failure(405);
 const url=new URL(request.url),tile=parseTilePath(url.pathname);if(!tile||url.search)return failure(400);
 try{
  const response=await fetcher('https://tiles.openfreemap.org/planet/latest/'+tile.z+'/'+tile.x+'/'+tile.y+'.pbf',{method:'GET',headers:{Accept:'application/vnd.mapbox-vector-tile, application/x-protobuf, application/octet-stream','User-Agent':'EPSTMC geographic detail'},redirect:'error',signal:AbortSignal.timeout(9000)});
  if(response.status===204||response.status===404)return new Response(new Uint8Array(),{headers:{'Content-Type':'application/vnd.mapbox-vector-tile','Cache-Control':'private, max-age=900','X-Content-Type-Options':'nosniff'}});
  if(!response.ok)return failure(502);
  const type=response.headers.get('content-type')||'';if(/html|json|text\//i.test(type))return failure(502);
  if(Number(response.headers.get('content-length'))>DETAIL_MAX_BYTES)return failure(413);
  const bytes=await boundedBytes(response.body);
  return new Response(bytes,{headers:{'Content-Type':'application/vnd.mapbox-vector-tile','Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'}});
 }catch{return failure(502);}
}
