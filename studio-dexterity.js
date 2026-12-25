/* Studio 4.3: original finger-dexterity exercises. No song transcriptions. */
window.StudioDexterity=(()=>{
'use strict';
const KEY='fbstudio-beta-dexterity-v1',pc=n=>((n%12)+12)%12,SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EX={
 chromatic:{name:'Chromatic 1–2–3–4',skill:'Coordination',level:'Easy',instruction:'Use index, middle, ring and pinky in order, one fret each. Keep fingertips close to the strings, alternate down/up picking, and return with the reverse fingering.'},
 spider:{name:'Spider walk',skill:'Finger independence',level:'Medium',instruction:'Alternate between neighboring strings, using fingers 1, 2, 3, 4. Move only the finger needed next; release tension instead of forcing fingers to stay planted.'},
 permutation:{name:'Finger permutations',skill:'Independent movement',level:'Medium',instruction:'Play the selected finger order on each string. Use a slow, deliberate pick stroke and keep your unused fingertips near the fretboard.'},
 skipping:{name:'String skipping',skill:'Picking accuracy',level:'Medium',instruction:'Move between nonadjacent strings using fingers 1 and 3. Keep pick travel small, and avoid sounding the intervening string.'},
 shifting:{name:'Position shifts',skill:'Neck movement',level:'Medium',instruction:'Play a short four-finger pattern, release your grip, slide your hand two frets toward the bridge and repeat. Move the whole hand; do not stretch your pinky to the new position.'},
 legato:{name:'Hammer-ons & pull-offs',skill:'Legato',level:'Medium',instruction:'Pick the first note, hammer onto a higher fret, then pull off to the first note. Keep both pitches even and avoid using excessive force. Repeat using different fingers.'},
 scale:{name:'Scale-based dexterity',skill:'Musical coordination',level:'Medium',instruction:'Play one octave of your chosen scale ascending and descending, using a comfortable fingering and alternating the pick. Say note names or degrees aloud on a separate pass.'}
};
const PRESETS=[
 ['Let It Be','scale',0,'ion','C-major open-position coordination'],
 ['Let Her Cry','chromatic',7,'ion','Even, relaxed fretting before strumming'],
 ['Unwell','scale',9,'ion','A-major note coordination'],
 ['Hold My Hand','skipping',11,'ion','Picking accuracy across strings'],
 ['In My Life','shifting',9,'ion','Smooth position changes'],
 ['A Beautiful Mess','scale',4,'ion','Controlled E-major scale runs'],
 ['Falling Down','legato',9,'mp','Light hammer-ons and pull-offs'],
 ['Bed of Roses','shifting',10,'ion','Smooth movement for expressive lead technique'],
 ['Black Magic Woman','scale',2,'mp','D-minor pentatonic coordination']
];
const SCALE={ion:{label:'Major',iv:[0,2,4,5,7,9,11]},aeo:{label:'Natural minor',iv:[0,2,3,5,7,8,10]},Mp:{label:'Major pentatonic',iv:[0,2,4,7,9]},mp:{label:'Minor pentatonic',iv:[0,3,5,7,10]}};
const ORDERS=['1234','1324','1423','1243','2134','2413','3142','4321'];
const clamp=(n,a,b,d)=>Number.isFinite(Number(n))?Math.min(b,Math.max(a,Math.round(Number(n)))):d;
function clean(x){x=x&&typeof x==='object'?x:{};const records={},tunings={};for(const [k,v] of Object.entries(x.records||{}).slice(-500)){if(!/^[a-zA-Z0-9|_-]{1,100}$/.test(k)||!v||typeof v!=='object')continue;records[k]={best:clamp(v.best,0,160,0),pitchBest:clamp(v.pitchBest,0,160,0),passes:clamp(v.passes,0,999999,0),streak:clamp(v.streak,0,3,0),lastTempo:clamp(v.lastTempo,0,160,0)}}
 for(const [k,v] of Object.entries(x.tunings||{}))if(['gtr','uke','bari'].includes(k)&&typeof v==='string'&&/^[a-z0-9]{1,20}$/.test(v))tunings[k]=v;
 return {exercise:Object.hasOwn(EX,x.exercise)?x.exercise:'chromatic',bpm:clamp(x.bpm,40,160,60),sub:x.sub===2?2:1,start:clamp(x.start,1,12,5),order:ORDERS.includes(x.order)?x.order:'1324',root:clamp(x.root,0,11,9),scale:Object.hasOwn(SCALE,x.scale)?x.scale:'ion',mode:x.mode==='mic'?'mic':'guide',preset:Number.isInteger(x.preset)&&x.preset>=0&&x.preset<PRESETS.length?x.preset:-1,records,tunings};
}
let prefs;try{prefs=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){prefs=clean(null)}
let pendingContext=null;
let A,host,state='idle',c=null,idx=0,countIn=0,correct=0,hits=[],matched=false,stable=0,lastSeen=null,timer=null,mic=null,epoch=0,started=0,noteOn=0,pending=false,report='',heard='',completed=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
const note=(m,s,f,finger,tech='pick')=>({s,f,finger,tech,midi:m[s]+f});
function scalePath(m,start,root,scale){
 // Search nearby four-fret positions and ascending MIDI pitches. Adjacent strings are preferred.
 const offsets=[...SCALE[scale].iv,12],sorted=m.map((_,s)=>s).sort((a,b)=>m[a]-m[b]);
 const anchors=Array.from({length:13},(_,i)=>i+1).sort((a,b)=>Math.abs(a-start)-Math.abs(b-start));
 let best=null;
 for(const anchor of anchors){
  for(let base=Math.min(...m)+anchor;base<=Math.max(...m)+anchor+3-12;base++){
   if(pc(base)!==root)continue;
   let paths=[{points:[],cost:Math.abs(anchor-start)*15+(base-Math.min(...m))*0.12}];
   for(const offset of offsets){
    let next=[];
    for(const s of sorted){const f=base+offset-m[s];if(f<anchor||f>anchor+3)continue;const p=note(m,s,f,f-anchor+1);let winner=null;
     for(const q of paths){const last=q.points.at(-1),delta=last?sorted.indexOf(s)-sorted.indexOf(last.s):0;if(delta<0||delta>2||last&&delta===0&&f<=last.f)continue;
      const cost=q.cost+(delta===2?6:delta===1?0.6:0)+Math.abs(f-anchor)*0.08+(last?Math.abs(last.f-f)*0.06:0);if(!winner||cost<winner.cost)winner={points:[...q.points,p],cost};}
     if(winner)next.push(winner);
    }paths=next;if(!paths.length)break;
   }
   for(const p of paths)if(p.points.length===offsets.length&&(!best||p.cost<best.cost))best={...p,anchor};
  }
  if(best&&best.anchor===anchor&&Math.abs(anchor-start)===0)break;
 }
 if(!best)return null;
 return {steps:[...best.points,...best.points.slice(0,-1).reverse()],anchor:best.anchor};
}
function makePlan(m,p){
 const a=p.start,n=m.length,out=[],add=(s,f,finger,tech)=>out.push(note(m,s,f,finger,tech));
 if(p.exercise==='scale'){const plan=scalePath(m,a,p.root,p.scale);if(plan)return plan;return {steps:[],anchor:a}}
 if(p.exercise==='chromatic'){for(let s=0;s<n;s++)for(let f=1;f<=4;f++)add(s,a+f-1,f);for(let s=n-1;s>=0;s--)for(let f=s===n-1?3:4;f>=1;f--)add(s,a+f-1,f)}
 if(p.exercise==='spider'){for(let s=0;s<n-1;s++){add(s,a,1);add(s+1,a+1,2);add(s,a+2,3);add(s+1,a+3,4)}for(let s=n-2;s>=0;s--){add(s+1,a+3,4);add(s,a+2,3);add(s+1,a+1,2);add(s,a,1)}}
 if(p.exercise==='permutation'){const order=[...p.order].map(Number);for(let s=0;s<n;s++)for(const f of order)add(s,a+f-1,f)}
 if(p.exercise==='skipping'){for(let s=0;s<n-2;s++){for(const f of [1,3])add(s,a+f-1,f);for(const f of [1,3])add(s+2,a+f-1,f)}}
 if(p.exercise==='shifting'){for(let s=0;s<n;s++){for(let f=1;f<=4;f++)add(s,a+f-1,f);for(let f=1;f<=4;f++)add(s,a+2+f-1,f)}}
 if(p.exercise==='legato'){for(let s=0;s<n;s++)for(const finger of [2,3,4]){add(s,a,1,'pick');add(s,a+finger-1,finger,'hammer');add(s,a,1,'pull')}}
 let pick=0;for(const q of out){if(q.tech==='pick')q.dir=pick++%2?'Up ↑':'Down ↓';else q.dir=q.tech==='hammer'?'Hammer-on':'Pull-off'}
 return {steps:out,anchor:a};
}
function config(){
 const inst=A.inst(),choices=A.tunings(),tune=choices.find(x=>x.id===(prefs.tunings[inst]||A.tuner()))||choices[0],plan=makePlan(tune.m,prefs);
 let alternate=0;for(const q of plan.steps)if(!q.dir)q.dir=alternate++%2?'Up ↑':'Down ↓';
 const extra=prefs.exercise==='permutation'?prefs.order:prefs.exercise==='scale'?prefs.root+'-'+prefs.scale:'basic';
 return {inst,choices,tune,m:tune.m,plan,key:[inst,tune.id,prefs.exercise,prefs.sub,extra].join('|')};
}
function best(){return prefs.records[c.key]||{best:0,pitchBest:0,passes:0,streak:0,lastTempo:0}}
const name=m=>(A.flat()?FL:SH)[pc(m)]+(Math.floor(m/12)-1);
const el=id=>host.querySelector('#'+id);
const busy=()=>state==='count' || state==='play'||pending;
function cleanupMic(){if(pendingContext){try{pendingContext.close().catch(()=>{})}catch(e){}pendingContext=null}if(!mic)return;clearInterval(mic.interval);try{mic.stream?.getTracks().forEach(t=>t.stop());mic.context?.close().catch(()=>{})}catch(e){}mic=null}
function stop(message='',renderNow=true){epoch++;clearTimeout(timer);timer=null;cleanupMic();pending=false;state='idle';idx=0;countIn=0;completed=null;heard='';report=message;if(renderNow&&host&&c)render()}
function pause(){if(busy())stop('Practice paused.');else if(state==='done'&&!completed?.saved)stop('Unlogged pass was paused.')}
function setSettings(){stop('',false);c=config();render()}
function board(){
 const p=c.plan.steps,fs=p.length?p.map(q=>q.f):[prefs.start,prefs.start+3],lo=Math.min(...fs),hi=Math.max(...fs),frets=Array.from({length:hi-lo+1},(_,i)=>lo+i),rows=c.m.map((_,s)=>s);if(A.lefty())frets.reverse();if(!A.flip())rows.reverse();
 let h='<div class="sb-boardscroll dt-neckscroll"><div class="sb-board dt-neck" style="--frets:'+frets.length+'"><div class="sb-axis">String</div>'+frets.map(f=>'<div class="sb-axis">'+f+'</div>').join('');
 for(const s of rows){h+='<div class="sb-string"><small>'+(c.m.length-s)+'</small><b>'+esc((A.flat()?FL:SH)[pc(c.m[s])])+'</b></div>';for(const f of frets)h+='<div class="sb-fret dt-fret" data-dt-s="'+s+'" data-dt-f="'+f+'"><span></span></div>'}return h+'</div></div>';
}
function render(){
 const ex=EX[prefs.exercise],record=best(),opts=(arr,sel)=>arr.map(([v,n])=>'<option value="'+esc(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+esc(n)+'</option>').join(''),locked=busy()?' disabled':'',field=(id,label,options,selected)=>'<div class="sb-field"><label for="'+id+'">'+label+'</label><select id="'+id+'"'+locked+'>'+opts(options,selected)+'</select></div>';
 const roots=Array.from({length:12},(_,i)=>[i,(A.flat()?FL:SH)[i]]);
 const rate=prefs.sub===1?'quarter notes':'eighth notes',p=c.plan.steps;
 host.innerHTML='<div class="sb-shell dt-shell"><section class="sb-rule"><div class="dt-heading"><h3>Technique &amp; Dexterity</h3><span class="dt-tag">'+esc(ex.level)+'</span></div><p>Five-minute warm-up · play cleanly, then increase your tempo.</p><div class="dt-settings">'+field('dt-exercise','Exercise',Object.entries(EX).map(([k,v])=>[k,v.name]),prefs.exercise)+field('dt-preset','Song warm-up',[[-1,'Custom practice'],...PRESETS.map((v,i)=>[i,v[0]])],prefs.preset)+field('dt-start','Starting fret',Array.from({length:12},(_,i)=>[i+1,i+1]),prefs.start)+field('dt-tuning','Tuning',c.choices.map(t=>[t.id,t.n]),c.tune.id)+(prefs.exercise==='permutation'?field('dt-order','Finger sequence',ORDERS.map(v=>[v,[...v].join(' – ')]),prefs.order):'')+(prefs.exercise==='scale'?field('dt-root','Key',roots,prefs.root)+field('dt-scale','Scale',Object.entries(SCALE).map(([k,v])=>[k,v.label]),prefs.scale):'')+'</div>'+(prefs.preset>=0?'<p class="sb-muted">'+esc(PRESETS[prefs.preset][4])+' · original exercise, not the song tab.</p>':'')+
 '<p class="dt-coach"><strong>'+esc(ex.skill)+'</strong> · '+esc(ex.instruction)+'</p>'+(prefs.exercise==='scale'&&p.length&&c.plan.anchor!==prefs.start?'<p class="sb-muted">Closest playable four-fret position begins at fret '+c.plan.anchor+'.</p>':'')+'<div class="dt-settings dt-tempo">'+field('dt-bpm','Metronome (BPM)',Array.from({length:121},(_,i)=>[i+40,i+40]),prefs.bpm)+field('dt-sub','Subdivision',[[1,'1 note per beat'],[2,'2 notes per beat']],prefs.sub)+'</div><div class="seg dt-modes" role="group" aria-label="Practice mode"><button data-dt-mode="guide" aria-pressed="'+(prefs.mode==='guide')+'"'+locked+'>Visual guide</button><button data-dt-mode="mic" aria-pressed="'+(prefs.mode==='mic')+'"'+locked+'>Microphone pitch check</button></div><p class="sb-muted">'+(prefs.mode==='mic'?'Single-note pitch detection is approximate; headphones help prevent the click from interfering. It cannot verify fingers, pick attacks (especially repeated notes), picking direction or perfect timing.':'Follow the visual cues and metronome; report a clean pass yourself after playing.')+'</p></section>'+
 '<section class="sb-task"><div class="dt-heading"><div><small class="sb-muted">'+esc(ex.name)+'</small><h3 id="dt-now">Ready to practice</h3></div><div id="dt-count" class="dt-count">0 / '+p.length+'</div></div><div class="dt-currentinfo" id="dt-info"></div><div class="sb-progress"><div class="sb-track"><i id="dt-bar" style="width:0%"></i></div><span id="dt-beat">'+esc(rate)+'</span></div>'+board()+'<div class="dt-fingers" aria-label="Finger numbers"><span class="dt-f1">1 Index</span><span class="dt-f2">2 Middle</span><span class="dt-f3">3 Ring</span><span class="dt-f4">4 Pinky</span></div><div class="dt-actions"><button class="btn primary" data-dt-action="start"'+(busy()||!p.length?' disabled':'')+'>'+(pending?'Requesting mic…':state==='play'||state==='count'?'Running…':'Start exercise')+'</button><button class="btn" data-dt-action="stop"'+(!busy()?' disabled':'')+'>Stop</button><button class="btn" data-dt-action="step"'+(busy()||!p.length?' disabled':'')+'>Preview next note</button></div><p class="sb-message" id="dt-msg" role="status" aria-live="polite">'+esc(report)+'</p><p class="sb-muted" id="dt-mic">'+esc(heard)+'</p><div id="dt-result">'+(state==='done'&&completed?resultHTML():'')+'</div></section>'+
 '<section class="sb-mastery"><div><strong>Personal best</strong><small>'+esc(rate)+' · '+(record.best?record.best+' BPM clean (self-assessed)':'No clean pass yet')+' · '+(record.pitchBest?record.pitchBest+' BPM all pitches detected':'No microphone-perfect pass yet')+'</small><small>'+record.passes+' clean passes · '+record.streak+'/3 at latest tempo</small></div><button class="btn" data-dt-action="faster"'+(busy()||prefs.bpm>=160||record.streak<3||record.lastTempo!==prefs.bpm?' disabled':'')+'>+5 BPM</button></section></div>';
 refreshCue();
}
function resultHTML(){const r=completed;return '<div class="dt-result"><strong>Exercise finished</strong><p>'+(r.mode==='mic'?r.hits+' / '+r.total+' pitches detected in their cue windows.':'Did you play each note cleanly and keep the pulse?')+'</p><div class="dt-actions"><button class="btn primary" data-dt-action="clean" '+(r.saved?'disabled':'')+'>Clean pass</button><button class="btn" data-dt-action="retry">'+(r.saved?'Practice again':'Needs practice')+'</button></div><small>Only mark a clean pass if your fingering, timing and picking felt controlled.</small></div>'}
function refreshCue(){
 if(!host||!c)return;const p=c.plan.steps,q=p[Math.min(idx,p.length-1)];if(!q){if(el('dt-now'))el('dt-now').textContent='No playable fingering in this tuning';return}
 host.querySelectorAll('.dt-fret.dt-active').forEach(b=>{b.classList.remove('dt-active','dt-f1','dt-f2','dt-f3','dt-f4','dt-match');b.querySelector('span').textContent=''});
 const cell=host.querySelector('[data-dt-s="'+q.s+'"][data-dt-f="'+q.f+'"]');if(cell&&state!=='count'&&state!=='done'){cell.classList.add('dt-active','dt-f'+q.finger);if(matched&&state==='play')cell.classList.add('dt-match');cell.querySelector('span').textContent=q.finger}
 const title=el('dt-now'),info=el('dt-info'),ct=el('dt-count'),bar=el('dt-bar'),beat=el('dt-beat');if(!title)return;
 if(state==='count'){title.textContent='Get ready · '+countIn;info.textContent='Four-beat count-in';ct.textContent='0 / '+p.length;bar.style.width='0%'}
 else if(state==='done'){title.textContent='Round complete';info.textContent='Take a breath and review your pass.';ct.textContent=p.length+' / '+p.length;bar.style.width='100%'}
 else{title.textContent=name(q.midi)+' · String '+(c.m.length-q.s)+' · Fret '+q.f;info.textContent='Finger '+q.finger+' · '+q.dir;ct.textContent=(idx+1)+' / '+p.length;bar.style.width=(state==='play'?100*idx/p.length:0)+'%'}
 beat.textContent=state==='play'?'Beat '+(Math.floor(idx/prefs.sub)%4+1)+(prefs.sub===2&&idx%2?' &':''):prefs.bpm+' BPM';
}
function micTick(){
 if(!mic||state!=='play'||matched||performance.now()-noteOn<35)return;
 const p=c.plan.steps[idx];if(!p)return;
 try{
  mic.an.getFloatTimeDomainData(mic.buf);const f=A.detect(mic.buf,mic.context.sampleRate);
  if(!Number.isFinite(f)||f<60||f>1600){stable=0;lastSeen=null;return}
  const midi=69+12*Math.log2(f/440),rounded=Math.round(midi);
  if(rounded!==lastSeen){lastSeen=rounded;stable=1}else stable++;
  heard='Hearing '+name(rounded);if(el('dt-mic'))el('dt-mic').textContent=heard;
  if(stable>=2&&Math.abs(midi-p.midi)<0.43){matched=true;correct++;hits[idx]=true;heard='Detected '+name(p.midi)+' ✓';if(el('dt-mic'))el('dt-mic').textContent=heard;const cell=host.querySelector('.dt-active');if(cell)cell.classList.add('dt-match')}
 }catch(e){heard='Pitch detection interrupted; stop and retry.';if(el('dt-mic'))el('dt-mic').textContent=heard}
}
async function begin(){
 if(busy()||!c.plan.steps.length)return;stop('',false);const token=epoch;
 A.unlock();state='count';correct=0;hits=[];matched=false;idx=0;countIn=4;report='Count in, then follow the highlighted fret.';
 if(prefs.mode==='mic'){
  let context=null,stream=null;pending=true;render();
  try{
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable');
   context=new AC();pendingContext=context;await context.resume();if(token!==epoch)return;
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
   if(token!==epoch){stream.getTracks().forEach(t=>t.stop());context.close().catch(()=>{});return}
   const an=context.createAnalyser();an.fftSize=2048;const source=context.createMediaStreamSource(stream);source.connect(an);const gain=context.createGain();gain.gain.value=0;an.connect(gain);gain.connect(context.destination);
   pendingContext=null;mic={context,stream,source,gain,an,buf:new Float32Array(an.fftSize),interval:setInterval(micTick,40)};pending=false;
  }catch(e){try{stream?.getTracks().forEach(t=>t.stop());context?.close().catch(()=>{})}catch(_){}if(token!==epoch)return;pendingContext=null;state='idle';pending=false;report='Microphone could not start. Check browser permission or choose Visual guide.';render();return}
 }
 if(token!==epoch)return;
 render();started=performance.now();tick(token,0);
}
function tick(token,i){
 if(token!==epoch||!busy())return;
 const beatMs=60000/prefs.bpm,noteMs=beatMs/prefs.sub,countSlots=4*prefs.sub,p=c.plan.steps;
 const due=started+i*noteMs,now=performance.now();
 if(now-due>Math.max(95,noteMs*.8)){stop('Timing was interrupted. Restart the exercise.');return}
 if(i<countSlots){state='count';countIn=4-Math.floor(i/prefs.sub);if(i%prefs.sub===0)A.click(i===0);refreshCue()}
 else{const j=i-countSlots;if(j>=p.length){finish();return}state='play';idx=j;matched=false;stable=0;lastSeen=null;noteOn=now;heard=prefs.mode==='mic'?'Listening for '+name(p[j].midi)+'…':'';if(el('dt-mic'))el('dt-mic').textContent=heard;if(j%prefs.sub===0)A.click(Math.floor(j/prefs.sub)%4===0);refreshCue()}
 timer=setTimeout(()=>tick(token,i+1),Math.max(0,started+(i+1)*noteMs-performance.now()));
}
function finish(){
 clearTimeout(timer);timer=null;cleanupMic();state='done';pending=false;completed={mode:prefs.mode,hits:correct,total:c.plan.steps.length,bpm:prefs.bpm,key:c.key,saved:false};report='Round finished.';heard='';render();
}
function recordClean(){
 if(state!=='done'||!completed||completed.saved)return;const r=completed,s=best();s.best=Math.max(s.best,r.bpm);if(r.mode==='mic'&&r.hits===r.total)s.pitchBest=Math.max(s.pitchBest,r.bpm);s.passes++;s.streak=s.lastTempo===r.bpm?Math.min(3,s.streak+1):1;s.lastTempo=r.bpm;prefs.records[r.key]=s;r.saved=true;save();report=s.streak===3?'Three clean passes. Try +5 BPM when ready.':'Clean pass saved. Keep your hands relaxed.';render();
}
function retry(){
 if(state==='done'&&completed&&!completed.saved){const s=best();s.streak=0;s.lastTempo=prefs.bpm;prefs.records[c.key]=s;save()}
 stop('Repeat at a comfortable tempo.');
}
function mount(){if(!host)return;if(busy())stop('',false);c=config();state='idle';idx=0;completed=null;render()}
function init(api){
 A=api;host=document.getElementById('studio-dexterity');if(!host)return;
 host.addEventListener('change',e=>{if(busy())return;const id=e.target.id,v=e.target.value;
  if(id==='dt-preset'){prefs.preset=+v;if(prefs.preset>=0){const p=PRESETS[prefs.preset];prefs.exercise=p[1];prefs.root=p[2];prefs.scale=p[3];prefs.bpm=60;prefs.sub=1;}}
  else if(id==='dt-exercise'){prefs.exercise=v;prefs.preset=-1}else if(id==='dt-start')prefs.start=+v;else if(id==='dt-tuning')prefs.tunings[c.inst]=v;else if(id==='dt-order')prefs.order=v;else if(id==='dt-root'){prefs.root=+v;prefs.preset=-1}else if(id==='dt-scale'){prefs.scale=v;prefs.preset=-1}else if(id==='dt-bpm')prefs.bpm=+v;else if(id==='dt-sub')prefs.sub=+v;else return;
  prefs=clean(prefs);save();setSettings();
 });
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.dtMode&&!busy()){prefs.mode=d.dtMode;save();setSettings();return}const act=d.dtAction;
  if(act==='start')begin();else if(act==='stop')stop('Exercise stopped; no pass recorded.');else if(act==='clean')recordClean();else if(act==='retry')retry();else if(act==='step'&&!busy()){const p=c.plan.steps;if(!p.length)return;if(state==='done'){stop('',false);render()}A.play(p[idx].midi);report='Preview: '+name(p[idx].midi)+' · finger '+p[idx].finger;if(el('dt-msg'))el('dt-msg').textContent=report;refreshCue();idx=(idx+1)%p.length}
  else if(act==='faster'&&!busy()&&best().streak>=3){prefs.bpm=Math.min(160,prefs.bpm+5);save();setSettings()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',pause);
}
return {init,mount,pause,backup:()=>JSON.parse(JSON.stringify(prefs)),restore:d=>{stop('',false);prefs=clean(d);save();if(host)c=config()},makePlan,scalePath,clean};
})();
