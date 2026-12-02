export const categoryColors={'Politics & Policy':'#d8b4fe','Economy & Markets':'#ffcd70','Climate & Science':'#7ee5ad','Health':'#ff92b2','Technology & AI':'#77bfff','AI Infrastructure & Policy':'#a59bff','General':'#f2f0e8'};
export function categoryColor(category){return categoryColors[category]||'#7ce2df';}
export function categorySelection(hash,available){const p=new URLSearchParams(hash.split('?')[1]||'');if(!p.has('cats'))return [...available];return (p.get('cats')||'').split('|').filter((v,i,a)=>available.includes(v)&&a.indexOf(v)===i);}
export function countryNewsStats(items,countries,matches){
 const unique=[...new Map(items.map(x=>[x.atlasKind==='research'?'research:'+x.id:x.url||x.id,x])).values()];
 const byCountry=Object.fromEntries(countries.map(c=>[c.id,{id:c.id,name:c.name,center:c.center,total:0,categories:{}}]));let mapped=0;
 for(const item of unique){let linked=false;for(const c of countries)if(matches(item,c)){linked=true;const s=byCountry[c.id];s.total++;const category=item.category||'General';s.categories[category]=(s.categories[category]||0)+1;}if(linked)mapped++;}
 return {byCountry,total:unique.length,mapped,unmapped:unique.length-mapped,max:Math.max(0,...Object.values(byCountry).map(x=>x.total))};
}
export function heatColor(count,max){
 if(!count||max<=0)return '#284641';
 const t=Math.log1p(count)/Math.log1p(max),stops=[[39,102,120],[71,181,183],[245,201,117],[244,129,72]],v=t*(stops.length-1),a=Math.floor(v),b=Math.min(stops.length-1,a+1),f=v-a;
 return '#'+stops[a].map((x,i)=>Math.round(x+(stops[b][i]-x)*f).toString(16).padStart(2,'0')).join('');
}
export function globeVector(lon,lat,radius=1){const a=lon*Math.PI/180,b=lat*Math.PI/180;return [radius*Math.cos(a)*Math.cos(b),radius*Math.sin(b),-radius*Math.sin(a)*Math.cos(b)];}
export function globeBasis(position){const distance=Math.hypot(...position),n=position.map(x=>x/distance),horizontal=Math.hypot(n[0],n[2])||1;const right=[n[2]/horizontal,0,-n[0]/horizontal],up=[-n[0]*n[1]/horizontal,horizontal,-n[2]*n[1]/horizontal];return {position,distance,n,right,up};}
export function sphereSurface(x,y,width,height,basis){const {position:p,n,right,up,distance}=basis,scale=Math.tan(21*Math.PI/180),sx=(x/width*2-1)*width/height*scale,sy=(1-y/height*2)*scale,dx=-n[0]+right[0]*sx+up[0]*sy,dy=-n[1]+right[1]*sx+up[1]*sy,dz=-n[2]+right[2]*sx+up[2]*sy,a=dx*dx+dy*dy+dz*dz,b=p[0]*dx+p[1]*dy+p[2]*dz,disc=b*b-a*(distance*distance-1);if(disc<0)return null;const t=(-b-Math.sqrt(disc))/a;return [p[0]+dx*t,p[1]+dy*t,p[2]+dz*t];}
