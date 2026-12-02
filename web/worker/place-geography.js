import places from './atlas-places.json' with {type:'json'};

const words=text=>text.match(/[\p{L}\p{M}\p{N}]+/gu)||[];
const wordKey=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const nameKey=text=>words(text).map(wordKey).join(' ');
const commonWords=new Set(['area','central','city','county','district','federal','east','eastern','general','international','island','local','london city','market','metro','national','north','northern','state','south','southern','union','west','western']);
const needsContext=new Set(['bath','bond','brits','champagne','colon','deal','derry','dollar','georgia','hope','isabel','jordan','meta','mobile','nice','orange','reading','sale','turkey','victoria','washington']);
const cityNames=new Map([['dublin','1159151309'],['kyiv','1159151495'],['kiev','1159151495']]);
const lookup=new Map();
let maxWords=0;

function indexPlace(place,names){
 for(const alias of names){
  const key=nameKey(alias);
  if(key.length<4||commonWords.has(key))continue;
  if(!lookup.has(key))lookup.set(key,new Map());
  lookup.get(key).set(place.id,place);
  maxWords=Math.max(maxWords,key.split(' ').length);
 }
}

const regions=new Map(Object.entries(places.regions).map(([code,[name,lon,lat,aliases]])=>{
 const place={id:'region:'+code,kind:'location',level:'region',name,country_id:'country:'+code.slice(0,2),center:[lon,lat],precision:'Approximate region anchor'};
 indexPlace(place,[name,...aliases]);
 return [code,place];
}));

for(const [code,[name,country,lon,lat,population,region,aliases]] of Object.entries(places.cities)){
 const parent=regions.get(region);
 const place={id:'city:'+code,kind:'location',level:'city',name:name.replace(/\s+/g,' '),country_id:'country:'+country,center:[lon,lat],precision:'Approximate city anchor',population,region:parent};
 indexPlace(place,[name,...aliases,...(parent?.id==='region:US-DC'?['Washington DC']:[])]);
}

function resolvePlace({key,candidates,organisationName},countryIds,regionIds,countryNames){
 if(organisationName)return null;
 let options=candidates.filter(place=>regionIds.has(place.region?.id));
 if(options.length===1)return options[0];
 const countries=candidates.filter(place=>countryIds.has(place.country_id));
 if(countries.length)options=countries;
 else if(options.length===0)options=candidates;
 if(countryNames.has(key)&&!(key==='georgia'&&countryIds.has('country:US')))return null;
 if(needsContext.has(key)&&!countries.length&&!regionIds.size)return null;
 const preferred=options.find(place=>place.id==='city:'+cityNames.get(key));
 if(preferred)return preferred;
 if(options.length===1){
  const place=options[0];
  return place.level==='region'||place.population>=50000||countries.length?place:null;
 }
 const regions=options.filter(place=>place.level==='region');
 if(regions.length===1&&options.every(place=>place===regions[0]||place.region?.id===regions[0].id))return regions[0];
 const cities=options.filter(place=>place.level==='city').sort((a,b)=>b.population-a.population);
 if(!regions.length&&cities[0]?.population>=700000&&cities[0].population>10*(cities[1]?.population||0))return cities[0];
 return null;
}

export function placeCountryNames(entities){
 return new Set(entities.map(country=>nameKey(country.name)));
}

export function headlinePlaces(item,countryIds,countries,countryNames){
 const mentions=[];
 for(const text of [item.title,item.summary].filter(Boolean)){
  const raw=words(text);
  const keys=raw.map(wordKey);
  // Use name casing and longest phrases so New Delhi does not also match Delhi.
  for(let start=0;start<raw.length;start++){
   if(!/^\p{Lu}/u.test(raw[start])||raw[start]===raw[start].toUpperCase())continue;
   for(let size=Math.min(maxWords,raw.length-start);size>0;size--){
    const key=keys.slice(start,start+size).join(' ');
    const candidates=lookup.get(key);
    if(!candidates&&!countryNames.has(key))continue;
    if(candidates){
     const organisationName=keys[start-1]==='of'&&['bank','university'].includes(keys[start-2]);
     mentions.push({key,organisationName,candidates:[...candidates.values()].filter(place=>countries.has(place.country_id))});
    }
    start+=size-1;
    break;
   }
  }
 }
 const explicitCountries=new Set(countryIds);
 const firstPass=mentions.map(mention=>resolvePlace(mention,explicitCountries,new Set(),countryNames));
 const regionIds=new Set(firstPass.filter(place=>place?.level==='region').map(place=>place.id));
 const found=new Map();
 for(const [i,mention] of mentions.entries()){
  const place=resolvePlace(mention,explicitCountries,regionIds,countryNames)||firstPass[i];
  if(!place)continue;
  const {population,region,...entity}=place;
  found.set(entity.id,entity);
  if(region)found.set(region.id,region);
  if(found.size>=20)break;
 }
 return [...found.values()];
}
