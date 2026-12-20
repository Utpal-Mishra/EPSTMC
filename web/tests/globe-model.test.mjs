import {test} from 'node:test';
import assert from 'node:assert/strict';
import {countryNewsStats,categorySelection,categoryColor,heatColor,globeVector,globeBasis,sphereSurface,globeStoryPose,graphArcPoints,globeArcLabelId,globePixelRatio} from '../worker/globe-model.js';
import {countryMentions} from '../worker/atlas.js';
const countries=[{id:'US',name:'United States',center:[-98,39]},{id:'CN',name:'China',center:[105,35]},{id:'IE',name:'Ireland',center:[-8,53]}];
const items=[{id:'a',title:'US and China trade talks',url:'https://example.com/a',category:'Politics & Policy'},{id:'syndicated',title:'US and China trade talks',url:'https://example.com/a',category:'Politics & Policy'},{id:'b',title:'Irish energy research',category:'Climate & Science'},{id:'c',title:'A global outlook',region:'Europe',category:'Economy & Markets'}];
test('heat counts deduplicate a report, support several countries and retain unmapped reports',()=>{const stats=countryNewsStats(items,countries,countryMentions);assert.equal(stats.total,3);assert.equal(stats.mapped,2);assert.equal(stats.unmapped,1);assert.equal(stats.byCountry.US.total,1);assert.equal(stats.byCountry.CN.total,1);assert.equal(stats.byCountry.IE.total,1);assert.equal(stats.byCountry.US.categories['Politics & Policy'],1);assert.equal(Object.values(stats.byCountry).reduce((s,x)=>s+x.total,0),3);});
test('category filters change heat counts and support all, none and a bounded set',()=>{const available=['Politics & Policy','Climate & Science','Economy & Markets'];assert.deepEqual(categorySelection('#/explore',available),available);assert.deepEqual(categorySelection('#/explore?cats=',available),[]);assert.deepEqual(categorySelection('#/explore?cats=Health',available),[]);const selected=categorySelection('#/explore?cats='+encodeURIComponent('Climate & Science|Climate & Science|bogus'),available);assert.deepEqual(selected,['Climate & Science']);const stats=countryNewsStats(items.filter(x=>selected.includes(x.category)),countries,countryMentions);assert.equal(stats.byCountry.IE.total,1);assert.equal(stats.byCountry.US.total,0);const empty=countryNewsStats([],countries,countryMentions);assert.equal(empty.max,0);assert.equal(empty.total,0);});
test('zero is visually distinct from measured heat, palette is stable and high counts remain finite',()=>{assert.notEqual(heatColor(0,10),heatColor(1,10));assert.notEqual(heatColor(1,10),heatColor(10,10));assert.match(heatColor(1e6,1e6),/^#[0-9a-f]{6}$/);assert.equal(heatColor(0,0),'#284641');assert.notEqual(categoryColor('Health'),categoryColor('Technology & AI'));assert.equal(categoryColor('Unmapped'),'#7ce2df');});
test('3D locations stay on the sphere and place antipodes on opposite sides',()=>{for(const [lon,lat] of [[0,0],[-98,39],[180,-45]]){const v=globeVector(lon,lat,2);assert.ok(Math.abs(Math.hypot(...v)-2)<1e-10);}const a=globeVector(0,0),b=globeVector(180,0);assert.ok(a.reduce((s,x,i)=>s+x*b[i],0)<-.9999);});

test('perspective picking intersects the visible sphere with the correct longitude and misses outside it',()=>{const basis=globeBasis(globeVector(0,0,3.1)),center=sphereSurface(300,300,600,600,basis);assert.ok(Math.abs(center[0]-1)<1e-9);assert.ok(Math.abs(center[1])<1e-9);assert.ok(Math.abs(center[2])<1e-9);const east=sphereSurface(400,300,600,600,basis);assert.ok(east[2]<0);assert.equal(sphereSurface(0,0,600,600,basis),null);});

test('story focus frames local places at regional scale and follows the short path across the dateline',()=>{
 const scotland=globeStoryPose([[-3.98,55.87],[-4.1,56.5]]);
 assert.ok(Math.hypot(...scotland)<1.3);
 const dateline=globeStoryPose([[179,52],[-179,52]]);
 assert.ok(dateline[0]<0);
 assert.ok(Math.hypot(...globeStoryPose([[-6,53],[140,35]]))>Math.hypot(...scotland));
 assert.equal(globeStoryPose([]),null);
});

test('nearby routes stay close to the map and only one connection gets an on-map label',()=>{
 const local=graphArcPoints([-3.98,55.87],[-4.1,56.5]);
 assert.ok(Math.max(...local.map(p=>Math.hypot(...p)))<1.01);
 const global=graphArcPoints([-3.98,55.87],[139.7,35.6]);
 assert.ok(Math.max(...global.map(p=>Math.hypot(...p)))>1.15);
 const arcs=[{id:'early',earlier:true},{id:'first'},{id:'chosen',selected:true}];
 assert.equal(globeArcLabelId(arcs),'chosen');
 assert.equal(globeArcLabelId(arcs.slice(0,2)),'first');
 assert.equal(globeArcLabelId(arcs.slice(0,1)),undefined);
 assert.equal(globePixelRatio(450,450,1),1.5);
 assert.equal(globePixelRatio(450,450,4),3);
 assert.equal(globePixelRatio(2000,1500,3)*2000,2560);
});
