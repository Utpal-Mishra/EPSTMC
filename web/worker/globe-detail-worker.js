import {decodeDetailTile} from './globe-detail-decode.js';
import anchors from 'atlas-region-anchors';
import {DETAIL_MAX_BYTES,tileKey,regionLabelsForTile} from './globe-detail-model.js';
import {boundedBytes} from './globe-tile-route.js';
const active=new Map();
self.onmessage=async({data})=>{
 if(data.cancel){active.get(data.id)?.abort();return;}
 const {id,tile}=data,controller=new AbortController();active.set(id,controller);
 const timer=setTimeout(()=>controller.abort(),11000);
 try{
  const response=await fetch('/api/map/tiles/'+tileKey(tile)+'.pbf',{credentials:'same-origin',signal:controller.signal});
  if(!response.ok)throw Error('Detail source unavailable');
  let bytes=await boundedBytes(response.body,DETAIL_MAX_BYTES);
  if(bytes[0]===31&&bytes[1]===139){
   if(typeof DecompressionStream==='undefined')throw Error('Compressed map data unsupported');
   bytes=await boundedBytes(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),DETAIL_MAX_BYTES);
  }
  const detail=decodeDetailTile(bytes,tile);detail.labels.push(...regionLabelsForTile(anchors,tile));
  if(!controller.signal.aborted)self.postMessage({id,detail},detail.lines.map(line=>line.coords.buffer));
 }catch{if(!controller.signal.aborted)self.postMessage({id,detail:{lines:[],labels:regionLabelsForTile(anchors,tile),partial:true}});}
 finally{clearTimeout(timer);active.delete(id);if(controller.signal.aborted)self.postMessage({id,cancelled:true});}
};
