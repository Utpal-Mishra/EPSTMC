// Small, bounded Mapbox Vector Tile reader. Only boundary/place/water layers are decoded.
import {DETAIL_MAX_BYTES,boundaryVisible,placeVisible,tileVector,labelPriority} from './globe-detail-model.js';
const decoder=new TextDecoder();
class Pbf{
 constructor(bytes){this.b=bytes;this.p=0;}
 varint(){let value=0,shift=0;for(let i=0;i<10;i++){if(this.p>=this.b.length)throw Error('Truncated tile');const n=this.b[this.p++];value+=(n&127)*2**shift;if(!(n&128))return value;shift+=7;}throw Error('Invalid tile varint');}
 bytes(){const n=this.varint(),end=this.p+n;if(!Number.isSafeInteger(end)||end>this.b.length)throw Error('Truncated tile field');const part=this.b.subarray(this.p,end);this.p=end;return part;}
 skip(w){if(w===0)this.varint();else if(w===2)this.bytes();else if(w===1||w===5){this.p+=w===1?8:4;if(this.p>this.b.length)throw Error('Truncated tile field');}else throw Error('Unsupported tile field');}
 fields(fn){while(this.p<this.b.length){const tag=this.varint(),n=Math.floor(tag/8),w=tag%8;if(!n)throw Error('Invalid tile field');if(!fn(n,w,this))this.skip(w);}}
}
function value(bytes){let out;new Pbf(bytes).fields((n,w,r)=>{if(n===1&&w===2){out=decoder.decode(r.bytes());return true;}if(n>=4&&n<=7&&w===0){const v=r.varint();out=n===6?(v%2?-(v+1)/2:v/2):v;return true;}return false;});return out;}
function packed(bytes,max=200000){const r=new Pbf(bytes),out=[];while(r.p<r.b.length){if(out.length>=max)throw Error('Tile field exceeds budget');out.push(r.varint());}return out;}
function feature(bytes,keys,values){const out={type:0,props:Object.create(null),geometry:null};let tags=[];new Pbf(bytes).fields((n,w,r)=>{if(n===2&&w===2){tags=packed(r.bytes(),2048);return true;}if(n===3&&w===0){out.type=r.varint();return true;}if(n===4&&w===2){out.geometry=r.bytes();return true;}return false;});for(let i=0;i+1<tags.length;i+=2){const key=keys[tags[i]];if(key&&['admin_level','disputed','maritime','class','name','name:en','name_en','rank'].includes(key))out.props[key]=values[tags[i+1]];}return out;}
function paths(bytes,type){if(!bytes)return [];const g=packed(bytes),out=[];let x=0,y=0,i=0,current=null;
 const delta=v=>v%2?-(v+1)/2:v/2;
 while(i<g.length){const cmd=g[i++],id=cmd%8,count=Math.floor(cmd/8);if(!count)throw Error('Invalid geometry command');
  if(id===1||id===2){if(i+count*2>g.length)throw Error('Truncated geometry');
   for(let j=0;j<count;j++){x+=delta(g[i++]);y+=delta(g[i++]);if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||Math.abs(x)>1e8||Math.abs(y)>1e8)throw Error('Invalid coordinates');
    if(id===1){current=[];out.push(current);}if(!current)throw Error('Missing MoveTo');current.push([x,y]);if(type===1)current=null;
   }
  }else if(id===7&&current&&type===3){current.push(current[0]);}else throw Error('Unsupported geometry command');
 }
 return out;
}
function layer(bytes){let name='',extent=4096,features=[],keys=[],values=[];new Pbf(bytes).fields((n,w,r)=>{if(n===1&&w===2){name=decoder.decode(r.bytes());return true;}if(n===2&&w===2){const f=r.bytes();if(features.length<5000)features.push(f);return true;}if(n===3&&w===2){keys.push(decoder.decode(r.bytes()));return true;}if(n===4&&w===2){values.push(value(r.bytes()));return true;}if(n===5&&w===0){extent=r.varint();return true;}return false;});return {name,extent,features,keys,values};}
function layerName(bytes){let name='';new Pbf(bytes).fields((n,w,r)=>{if(n===1&&w===2){name=decoder.decode(r.bytes());return true;}return false;});return name;}
const MAX_VERTICES=8000,MAX_PLACES=350;
function reducePath(path,limit){if(path.length<=limit)return path;const step=Math.ceil((path.length-1)/(limit-1)),result=[];for(let i=0;i<path.length-1;i+=step)result.push(path[i]);result.push(path.at(-1));return result;}
function waterPaths(path,extent){const out=[];let current=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];const edge=(a[0]<=0&&b[0]<=0)||(a[0]>=extent&&b[0]>=extent)||(a[1]<=0&&b[1]<=0)||(a[1]>=extent&&b[1]>=extent);if(edge){if(current.length>1)out.push(current);current=[];continue;}if(!current.length)current.push(a);current.push(b);}if(current.length>1)out.push(current);return out;}
export function decodeDetailTile(bytes,tile){
 if(!(bytes instanceof Uint8Array)||bytes.length>DETAIL_MAX_BYTES)throw Error('Tile exceeds size budget');
 const layers=[];new Pbf(bytes).fields((n,w,r)=>{if(n===3&&w===2){const part=r.bytes(),name=layerName(part);if(name==='boundary'||name==='place'||(name==='water'&&tile.z>=6))layers.push(layer(part));return true;}return false;});
 const result={lines:[],labels:[]};let vertices=0;
 layers.sort((a,b)=>({boundary:0,place:1,water:2}[a.name]-({boundary:0,place:1,water:2}[b.name])));
 for(const l of layers){if(!Number.isInteger(l.extent)||l.extent<256||l.extent>65536)continue;
  for(const raw of l.features){
   const f=feature(raw,l.keys,l.values),p=f.props;
   if(l.name==='place'){
    const kind=p.class,name=p['name:en']||p.name_en||p.name;
    if(f.type!==1||typeof name!=='string'||!name.trim()||!placeVisible(kind,tile.z)||result.labels.length>=MAX_PLACES)continue;
    for(const path of paths(f.geometry,f.type)){const [x,y]=path[0];if(x<0||x>=l.extent||y<0||y>=l.extent)continue;
     result.labels.push({name:name.trim().slice(0,100),kind,priority:labelPriority(kind,p.rank),point:tileVector(x,y,l.extent,tile)});if(result.labels.length>=MAX_PLACES)break;}
   }else{
    const level=Number(p.admin_level),water=l.name==='water';
    if(water?f.type!==3:f.type!==2||!boundaryVisible(level,tile.z)||Number(p.maritime)===1)continue;
    if(vertices>=MAX_VERTICES)continue;
    for(const path of paths(f.geometry,f.type).flatMap(path=>water?waterPaths(path,l.extent):[path])){
     const budget=Math.min(water?600:2400,MAX_VERTICES-vertices);
     if(path.length<2||budget<2)continue;
     const points=reducePath(path,budget),coords=new Float32Array(points.length*3);
     points.forEach(([x,y],i)=>coords.set(tileVector(x,y,l.extent,tile),i*3));
     vertices+=points.length;result.lines.push({level:water?0:level,disputed:Number(p.disputed)===1,coords});
    }
   }
  }
 }
 result.labels.sort((a,b)=>a.priority-b.priority);return result;
}
