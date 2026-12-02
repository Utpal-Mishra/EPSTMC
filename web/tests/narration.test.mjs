import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {browserMedia} from '../worker/media-ui.js';

function setup({voices=[],stored=null,speech=true,intl=Intl}={}) {
  const elements=new Map(['speech-play','speech-pause','speech-stop','speech-caption','speech-chapter','speech-rate','speech-voice'].map(id=>['#'+id,{value:'',textContent:'',innerHTML:''}]));
  const spoken=[],timers=new Map(),events={},messages=[],store=new Map(stored?[['epstmc-narration-v1',JSON.stringify(stored)]]:[]);let timerID=0;
  const synth={getVoices:()=>voices,speak:u=>spoken.push(u),cancel(){},pause(){this.paused=true;},resume(){this.paused=false;},addEventListener:(name,fn)=>events[name]=fn};
  function Utterance(text){this.text=text;}
  const context=vm.createContext({window:speech?{speechSynthesis:synth,SpeechSynthesisUtterance:Utterance}:{},SpeechSynthesisUtterance:Utterance,
    document:{addEventListener(){},querySelectorAll:()=>[]},$:key=>elements.get(key)||null,
    localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)},
    setTimeout:(fn,delay)=>{const id=++timerID;timers.set(id,{fn,delay});return id;},clearTimeout:id=>timers.delete(id),
    Intl:intl,URL,URLSearchParams,h:x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;'),
    tell:(...x)=>messages.push(x),offlineMode:true,refs:()=>'',content:()=>({id:'story-1'})});
  vm.runInContext(browserMedia,context);
  const run=code=>vm.runInContext(code,context);
  run("mediaData={script:{scenes:[{title:'First chapter',text:'The evidence is limited. If conditions change, this could improve.',source_ids:[]},{title:'Second chapter',text:'A later passage.',source_ids:[]}]}};mediaMode='listen';speechControls();bindSpeech();");
  return {run,spoken,elements,synth,messages,store,events,timers,tick(){const [id,task]=timers.entries().next().value||[];if(task){timers.delete(id);task.fn();return task.delay;}}};
}
const voice=(name,lang='en-GB')=>({name,lang,voiceURI:name});

test('automatically picks a natural English voice and applies measured heading/body pace',()=>{
 const x=setup({voices:[voice('Basic Irish','en-IE'),voice('Natural English'),voice('Natural French','fr-FR')]});
 x.elements.get('#speech-play').onclick();assert.equal(x.spoken[0].voice.name,'Natural English');assert.equal(x.spoken[0].lang,'en-GB');assert.equal(x.spoken[0].rate,0.92);
 x.spoken[0].onend();assert.equal(x.tick(),430);assert.equal(x.spoken[1].rate,0.97);assert.equal(x.spoken[1].text,'The evidence is limited.');
});
test('voice availability arriving later refreshes selection without starting playback',()=>{
 const voices=[];const x=setup({voices});assert.equal(x.spoken.length,0);voices.push(voice('Neural English'));x.events.voiceschanged();
 assert.match(x.elements.get('#speech-voice').innerHTML,/Neural English/);assert.equal(x.spoken.length,0);
 x.elements.get('#speech-play').onclick();assert.equal(x.spoken[0].voice.name,'Neural English');
});
test('remembers an explicit voice and finer narration speed with no provider request',()=>{
 const x=setup({voices:[voice('Enhanced English'),voice('Basic English')],stored:{voice:'Basic English',rate:1.1}});
 x.elements.get('#speech-play').onclick();assert.equal(x.spoken[0].voice.name,'Basic English');assert.equal(x.spoken[0].rate,1.1*0.92);
 x.elements.get('#speech-rate').onchange({target:{value:'0.9'}});assert.equal(JSON.parse(x.store.get('epstmc-narration-v1')).rate,0.9);
});
test('changing speed mid-sentence preserves the queue and applies it to the next sentence',()=>{
 const x=setup();
 x.elements.get('#speech-play').onclick();
 x.spoken[0].onend();x.tick();
 const sentence=x.spoken[1];
 x.elements.get('#speech-rate').onchange({target:{value:'1.25'}});
 assert.equal(x.spoken.length,2);
 assert.equal(sentence.rate,0.97);
 assert.equal(typeof sentence.onend,'function');
 sentence.onend();x.tick();
 assert.equal(x.spoken[2].text,'If conditions change, this could improve.');
 assert.equal(x.spoken[2].rate,1.25*0.97);
 assert.equal(x.run('mediaScene'),0);
 x.spoken[2].onend();x.tick();x.tick();
 assert.equal(x.spoken[3].text,'Second chapter');
});
test('changing speed while paused keeps the same speech and waits for resume',()=>{
 const x=setup();
 x.elements.get('#speech-play').onclick();
 x.elements.get('#speech-pause').onclick();
 x.elements.get('#speech-rate').onchange({target:{value:'0.9'}});
 assert.equal(x.synth.paused,true);
 assert.equal(x.spoken.length,1);
 assert.equal(x.elements.get('#speech-play').textContent,'Resume');
 x.elements.get('#speech-play').onclick();
 x.spoken[0].onend();x.tick();
 assert.equal(x.spoken[1].text,'The evidence is limited.');
 assert.equal(x.spoken[1].rate,0.9*0.97);
});
test('keeps all words, numbers and qualifications in bounded passages',()=>{
 const x=setup();const text=('Dr. Smith reported a 3.5% change. The result is uncertain; it may reverse. ').repeat(35);
 x.contextText=text;x.run('globalThis.testText='+JSON.stringify(text));
 const parts=JSON.parse(x.run('JSON.stringify(narrationParts({title:"Heading",text:testText}))'));
 assert.equal(parts.slice(1).map(p=>p.text).join(' ').replace(/\s+/g,' ').trim(),text.replace(/\s+/g,' ').trim());
 assert.ok(parts.slice(1).every(p=>p.text.length<=320));
});
test('sentence fallback retains original content without Intl.Segmenter',()=>{
 const x=setup({intl:{}});const text='U.S. policy: uncertainty remains. If evidence changes, revise the view! “Do not assume causation.”';
 x.run('globalThis.testText='+JSON.stringify(text));
 const parts=JSON.parse(x.run('JSON.stringify(narrationParts({title:"Heading",text:testText}))'));
 assert.equal(parts.slice(1).map(p=>p.text).join(' ').replace(/\s+/g,' '),text);
});
test('pause/resume between passages does not skip or duplicate text',()=>{
 const x=setup();x.elements.get('#speech-play').onclick();x.spoken[0].onend();x.elements.get('#speech-pause').onclick();
 assert.equal(x.timers.size,0);assert.equal(x.elements.get('#speech-play').textContent,'Resume');
 x.elements.get('#speech-play').onclick();x.tick();assert.equal(x.spoken.length,2);assert.match(x.spoken[1].text,/evidence is limited/);
});
test('pause during an utterance resumes it without creating another utterance',()=>{
 const x=setup();x.elements.get('#speech-play').onclick();x.elements.get('#speech-pause').onclick();assert.equal(x.synth.paused,true);
 x.elements.get('#speech-play').onclick();assert.equal(x.synth.paused,false);assert.equal(x.spoken.length,1);
});
test('stop/navigation invalidates delayed utterance events and cancels passage timers',()=>{
 const x=setup();x.elements.get('#speech-play').onclick();const stale=x.spoken[0].onend;
 x.run('stopMedia()');stale();assert.equal(x.timers.size,0);assert.equal(x.spoken.length,1);
});
test('changing chapters while paused waits for resume and discards old completion',()=>{
 const x=setup();x.elements.get('#speech-play').onclick();const stale=x.spoken[0].onend;x.elements.get('#speech-pause').onclick();
 x.elements.get('#speech-chapter').onchange({target:{value:'1'}});stale();assert.equal(x.spoken.length,1);x.tick();assert.equal(x.spoken.length,1);
 x.elements.get('#speech-play').onclick();x.tick();assert.equal(x.spoken[1].text,'Second chapter');
});
test('voice failure leaves transcript available and stale errors cannot stop new playback',()=>{
 const x=setup();x.elements.get('#speech-play').onclick();x.spoken[0].onerror({error:'network'});
 assert.equal(x.run('mediaPlaying'),false);assert.match(x.messages.at(-1)[0],/different voice/);
});
test('no voice API keeps captioned watch mode available',()=>{
 const x=setup({speech:false});x.run("mediaMode='watch';bindSpeech()");x.elements.get('#speech-play').onclick();assert.equal(x.spoken.length,0);assert.equal(x.timers.size,1);
});
test('chapter completion cannot trigger speech after switching formats',()=>{
 const x=setup();x.elements.get('#speech-play').onclick();x.spoken[0].onend();x.run("stopMedia();mediaMode='read'");
 assert.equal(x.timers.size,0);assert.equal(x.run('mediaPlaying'),false);
});

test('chapter labels capitalize display words while preserving dates, acronyms and speech',()=>{
 const x=setup();
 x.run("mediaData.script.scenes[0].title='2025-04-07 · DOE seeks industry input'");
 const controls=x.run('speechControls()');
 assert.match(controls, /<option value="0">2025-04-07 · DOE Seeks Industry Input<\/option>/);
 x.elements.get('#speech-play').onclick();
 assert.equal(x.spoken[0].text,'2025-04-07 · DOE seeks industry input');
});

test('Watch speed and caption controls use native properties without seeking or restarting',()=>{
 const x=setup();
 const track={language:'en',kind:'captions',mode:'showing'};
 const tracks=Object.assign([track],{addEventListener:(name,fn)=>{tracks[name]=fn;}});
 const video={textTracks:tracks,currentTime:27.4,paused:false,playbackRate:1,addEventListener:(name,fn)=>{video[name]=fn;}};
 const speed={value:'1.5'},captions={value:'off'};
 x.elements.set('#story-video',video);
 x.elements.set('#watch-speed',speed);
 x.elements.set('#watch-captions',captions);
 x.run('bindWatchSettings()');
 speed.onchange();captions.onchange();
 assert.equal(video.playbackRate,1.5);
 assert.equal(track.mode,'disabled');
 assert.equal(video.currentTime,27.4);
 assert.equal(video.paused,false);
 video.playbackRate=0.75;video.ratechange();
 track.mode='showing';tracks.change();
 assert.equal(speed.value,'0.75');
 assert.equal(captions.value,'english');
});
