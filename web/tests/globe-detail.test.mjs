import {test} from 'node:test';
import assert from 'node:assert/strict';
import {globeBasis,globeVector,sphereSurface} from '../worker/globe-model.js';
import {detailPlan,detailProject,detailZoomDistance,detailRotateScale,DETAIL_MIN_DISTANCE,DETAIL_MAX_TILES,placeVisible,boundaryVisible,mercatorTile,tileVector,regionLabelsForTile,globeLabelLayout} from '../worker/globe-detail-model.js';
import {decodeDetailTile} from '../worker/globe-detail-decode.js';
import {mapTileRoute,parseTilePath,boundedBytes} from '../worker/globe-tile-route.js';
import {siteAssets} from '../worker/site-assets.js';
import {Miniflare} from 'miniflare';

test('detail progression reaches village-level tiles while the world view has no remote requests',()=>{
 const levels=[3.1,2.1,1.1,1.02,1.005,DETAIL_MIN_DISTANCE].map(d=>detailPlan(globeVector(-8,53,d),600,600));
 assert.equal(levels[0].tiles.length,0);
 assert.ok(levels[1].z>=3);
 assert.ok(levels[2].z>=6);
 assert.ok(levels[3].z>=8);
 assert.ok(levels[4].z>=10);
 assert.equal(levels[5].z,14);
 assert.ok(levels.every(p=>p.tiles.length<=DETAIL_MAX_TILES));
 assert.ok(levels.every(p=>p.tiles.every(t=>t.x>=0&&t.x<2**t.z&&t.y>=0&&t.y<2**t.z)));
 assert.equal(detailZoomDistance(1.005,.001),DETAIL_MIN_DISTANCE);
 assert.equal(detailZoomDistance(4,100),5);
 assert.ok(detailRotateScale(DETAIL_MIN_DISTANCE)<.001);
});
test('dateline, high latitude, wide screen and narrow screen plans remain unique and bounded',()=>{
 for(const [lon,lat] of [[179.99,0],[-179.99,53],[20,75],[179,84],[-45,-80]]){
  for(const [w,h] of [[320,400],[1920,1080],[3200,500]]){
   for(const d of [2.4,1.65,1.1,1.02,1.001,DETAIL_MIN_DISTANCE]){
    const p=detailPlan(globeVector(lon,lat,d),w,h);
    assert.ok(p.tiles.length<=DETAIL_MAX_TILES);
    assert.equal(new Set(p.tiles.map(t=>t.z+'/'+t.x+'/'+t.y)).size,p.tiles.length);
   }
  }
 }
 assert.equal(detailPlan(globeVector(0,89,1.01),600,600).tiles.length,0);
});
test('vector labels and boundaries progressively appear and preserve spherical alignment',()=>{
 assert.ok(boundaryVisible(4,4));assert.ok(!boundaryVisible(6,4));
 assert.ok(boundaryVisible(6,8));assert.ok(boundaryVisible(8,10));
 assert.ok(placeVisible('city',5));assert.ok(!placeVisible('town',5));
 assert.ok(placeVisible('town',8));assert.ok(!placeVisible('village',8));
 assert.ok(placeVisible('village',10));assert.ok(placeVisible('hamlet',12));
 for(const [lon,lat] of [[-8,53],[179.8,0],[20,75]]){
  const pos=globeVector(lon,lat,1.001),basis=globeBasis(pos);
  const surface=sphereSurface(300,300,600,600,basis),projected=detailProject(surface,basis,600,600);
  assert.ok(Math.abs(projected[0]-300)<1e-6&&Math.abs(projected[1]-300)<1e-6);
  assert.equal(detailProject(globeVector(lon+180,-lat),basis,600,600),null);
  const z=8,[x,y]=mercatorTile(lon,lat,z),tile={z,x:Math.floor(x),y:Math.floor(y)},point=tileVector(x-tile.x,y-tile.y,1,tile);
  assert.ok(point.every((v,i)=>Math.abs(v-globeVector(lon,lat)[i])<1e-9));
  assert.equal(regionLabelsForTile([['Region',lon,lat]],tile).length,1);
 }
});
const varint=n=>{const out=[];while(n>=128){out.push((n%128)+128);n=Math.floor(n/128);}out.push(n);return out;};
const bytes=(field,payload)=>[...varint(field*8+2),...varint(payload.length),...payload];
const scalar=(field,n)=>[...varint(field*8),...varint(n)];
const string=(field,s)=>bytes(field,[...new TextEncoder().encode(s)]);
const packed=(field,values)=>bytes(field,values.flatMap(varint));
function fixture(){
 const line=[...packed(2,[0,0,1,1]),...scalar(3,2),...packed(4,[9,200,200,18,200,0,0,200])];
 const layer1=[...string(1,'boundary'),...bytes(2,line),...string(3,'admin_level'),...string(3,'disputed'),...bytes(4,scalar(4,6)),...bytes(4,scalar(4,1)),...scalar(5,4096),...scalar(15,2)];
 const village=[...packed(2,[0,0,1,1]),...scalar(3,1),...packed(4,[9,4096,4096])];
 const layer2=[...string(1,'place'),...bytes(2,village),...string(3,'class'),...string(3,'name'),...bytes(4,string(1,'village')),...bytes(4,string(1,'Example Village')),...scalar(5,4096),...scalar(15,2)];
 return Uint8Array.from([...bytes(3,layer1),...bytes(3,layer2)]);
}
test('real MVT wire-format fixture decodes lower administrative lines and settlement labels only at their detail levels',()=>{
 const lower=decodeDetailTile(fixture(),{z:4,x:2,y:3});assert.equal(lower.lines.length,0);assert.equal(lower.labels.length,0);
 const county=decodeDetailTile(fixture(),{z:8,x:2,y:3});assert.equal(county.lines[0].level,6);assert.equal(county.lines[0].disputed,true);assert.equal(county.labels.length,0);
 const local=decodeDetailTile(fixture(),{z:12,x:2,y:3});assert.equal(local.labels[0].name,'Example Village');assert.equal(local.labels[0].kind,'village');assert.equal(local.lines[0].coords.length,9);assert.ok(local.lines[0].coords.every(Number.isFinite));
 assert.throws(()=>decodeDetailTile(Uint8Array.from([26,200]),{z:12,x:2,y:3}));
});
test('private proxy forwards only bounded tile coordinates and rejects malformed requests',async()=>{
 assert.deepEqual(parseTilePath('/api/map/tiles/14/16383/0.pbf'),{z:14,x:16383,y:0});
 for(const path of ['/api/map/tiles/15/1/1.pbf','/api/map/tiles/8/256/0.pbf','/api/map/tiles/8/-1/0.pbf','/api/map/tiles/8/0/0.json'])assert.equal(parseTilePath(path),null);
 let forwarded;
 const req=new Request('https://private.example/api/map/tiles/10/12/14.pbf',{headers:{cookie:'secret',authorization:'secret','oai-authenticated-user-id':'private'}});
 const response=await mapTileRoute(req,async(url,init)=>{forwarded={url,init};return new Response(fixture(),{headers:{'content-type':'application/x-protobuf'}});});
 assert.equal(response.status,200);assert.match(response.headers.get('cache-control'),/^private/);
 assert.equal(forwarded.url,'https://tiles.openfreemap.org/planet/latest/10/12/14.pbf');assert.equal(forwarded.init.redirect,'manual');
 assert.ok(!new Headers(forwarded.init.headers).has('cookie'));assert.ok(!new Headers(forwarded.init.headers).has('authorization'));assert.ok(!new Headers(forwarded.init.headers).has('oai-authenticated-user-id'));
 assert.equal((await mapTileRoute(new Request(req.url+'?story=private'),()=>{throw Error('must not fetch');})).status,400);
 assert.equal((await mapTileRoute(req,async()=>new Response('error',{status:503}))).status,502);
 assert.equal((await mapTileRoute(req,async()=>new Response(null,{status:302,headers:{Location:'https://other-host.example/tile'}}))).status,502);
 await assert.rejects(boundedBytes(new Response(new Uint8Array(20)).body,10));
 let calls=0;
 const mf=new Miniflare({modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-05-01',d1Databases:{DB:'globe-detail-test'},outboundService:async request=>{calls++;assert.equal(request.url,'https://tiles.openfreemap.org/planet/latest/10/12/14.pbf');assert.ok(!request.headers.has('cookie'));return new Response(fixture(),{headers:{'content-type':'application/x-protobuf'}});}});
 try{
  assert.equal((await mf.dispatchFetch(req.url)).status,401);assert.equal(calls,0);
  const authed=await mf.dispatchFetch(req.url,{headers:{'oai-authenticated-user-id':'owner'}});assert.equal(authed.status,200,await authed.clone().text());assert.equal(calls,1);
 }finally{await mf.dispose();}
});
test('worker asset is bundled as a same-origin script',()=>{
 assert.ok(siteAssets['/atlas-detail-worker.js'].body.length>1000);
 assert.match(siteAssets['/atlas-detail-worker.js'].type,/javascript/);
});

test('story location labels take precedence over duplicate and overlapping map context',()=>{
 const labels=[
  {name:'Airdrie',x:120,y:80,featured:true},
  {name:'Airdrie',x:120,y:81},
  {name:'North Lanarkshire',x:130,y:66},
  {name:'Edinburgh',x:220,y:110},
  {name:'Hidden under attribution',x:150,y:244},
 ];
 const layout=globeLabelLayout(labels,label=>({width:label.name.length*7,size:13}),300,260,32,8);
 assert.deepEqual(layout.map(label=>label.name),['Airdrie','Edinburgh']);
 assert.equal(layout[0].textY,63);
});
