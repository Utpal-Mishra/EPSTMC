import {test} from 'node:test';
import assert from 'node:assert/strict';
import {admin1Lines,decodeAdminLine,appendAdminLine,admin1Texture,admin1Source} from '../worker/globe-admin1.js';
test('bundled administrative linework includes India, Ireland, US and global regions without network requests',()=>{
 assert.match(admin1Source,/Natural Earth v5\.1\.2/);
 for(const code of ['IND','IRL','USA','BRA','ZAF','AUS','CHN','CAN']){
  const lines=admin1Lines(code);assert.ok(lines.length>20,code);
  assert.ok(lines.every(l=>l.points.length>=2&&l.points.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=180.001&&Math.abs(y)<=90.001)));
 }
 const india=admin1Lines('IND');
 assert.ok(india.some(l=>l.points.some(([x,y])=>x>72&&x<80&&y>16&&y<28)));
 assert.ok(new Set(admin1Lines().map(l=>l.country)).size>=190);
 assert.deepEqual(admin1Lines('ZZZ'),[]);
 assert.throws(()=>decodeAdminLine('~'));
});
test('open lines do not close and the antimeridian is wrapped without a world-spanning stroke',()=>{
 const paths=[];const ctx={moveTo(x,y){paths.push([[x,y]]);},lineTo(x,y){paths.at(-1).push([x,y]);}};
 appendAdminLine(ctx,[[179,0],[-179,1]],360,180);
 assert.equal(paths.length,2);
 for(const path of paths)assert.ok(Math.abs(path[1][0]-path[0][0])<3);
});
test('administrative overlay is rendered once at a given resolution, independent of filters',()=>{
 const old=globalThis.document;let canvases=0,strokes=0;
 globalThis.document={createElement(tag){assert.equal(tag,'canvas');canvases++;return {getContext(){return {scale(){},beginPath(){},moveTo(){},lineTo(){},setLineDash(){},stroke(){strokes++;}};}};}};
 try{const first=admin1Texture(2048,1024,1);assert.equal(first.width,2048);assert.equal(first.height,1024);assert.equal(admin1Texture(2048,1024,1),first);assert.equal(canvases,1);assert.equal(strokes,4);const second=admin1Texture(2048,1024,2);assert.notEqual(first,second);assert.equal(second.width,4096);assert.equal(canvases,2);}
 finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
