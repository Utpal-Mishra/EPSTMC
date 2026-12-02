import {test} from 'node:test';
import assert from 'node:assert/strict';
import {countryMentions,atlasSelection,atlasConnections} from '../worker/atlas.js';
import {parseRoute} from '../worker/reader-tools.js';
import {knownRoute} from '../worker/navigation.js';
const countries=[{id:'IE',name:'Ireland'},{id:'US',name:'United States'},{id:'IN',name:'India'}];
test('country filtering uses explicit mentions rather than broad feed regions or substrings',()=>{
 assert.equal(countryMentions({title:'Irish grid changes',region:'Europe'},countries[0]),true);
 assert.equal(countryMentions({title:'European energy update',region:'Europe'},countries[0]),false);
 assert.equal(countryMentions({title:'Business outlook',region:'United States'},countries[1]),false);
 assert.equal(countryMentions({title:'Indiana policy update'},countries[2]),false);
 assert.equal(countryMentions({title:'U.S. policy update'},countries[1]),true);
 assert.equal(countryMentions({title:'US announces tariffs'},countries[1]),true);
 assert.equal(countryMentions({title:'Federal land',region:'United States',atlasKind:'research'},countries[1]),true);
 assert.equal(countryMentions({title:'Unrelated',countries:['IE']},countries[0]),true);
 assert.equal(countryMentions({title:'Unrelated'},null),true);
});
test('deep links retain a shared country and selected story across mobile panels',()=>{
 for(const panel of ['news','globe','timeline','insights']){const hash='#/explore?country=IE&panel='+panel+'&item='+encodeURIComponent('bbc:https://example.com/story');assert.equal(knownRoute(hash),true);assert.equal(parseRoute(hash).view,'explore');const s=atlasSelection(hash,countries);assert.equal(s.country.id,'IE');assert.equal(s.panel,panel);assert.equal(s.item,'bbc:https://example.com/story');}
 assert.equal(atlasSelection('#/explore?country=bad&panel=bad',countries).country,null);
 assert.equal(atlasSelection('#/explore?panel=bad',countries).panel,'globe');
});
test('connection expansion retains only shared categories or headline terms and excludes selected article',()=>{
 const selected={id:'a',title:'Grid energy outlook',category:'Energy',publisher:'One'};
 const rows=[selected,...Array.from({length:10},(_,i)=>({id:'e'+i,title:'Regional energy update',category:'Energy',publisher:'Other'})),{id:'unrelated',title:'Football results',category:'Sport',publisher:'One'}];
 assert.equal(atlasConnections(rows,selected).length,3);assert.equal(atlasConnections(rows,selected,true).length,8);assert.ok(atlasConnections(rows,selected,true).every(x=>x.id!=='a'&&x.id!=='unrelated'));
});
