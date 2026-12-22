/* Studio 3.9 — build playable octave paths and strummable chord voicings. */
window.StudioBuilder=(()=>{
'use strict';
const KEY='fbstudio-beta-builder-v1',SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const pc=n=>((n%12)+12)%12,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let A,host,round=null,prefs,planCache=null;
const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,999999):0;
function clean(d){
 d=d&&typeof d==='object'?d:{};const results={},tunings={};
 for(const [k,v] of Object.entries(d.results||{}).slice(-1000)){
  if(!/^[a-zA-Z0-9|_-]{1,100}$/.test(k)||!v||typeof v!=='object')continue;
  results[k]={guided:count(v.guided),recall:count(v.recall),streak:Math.min(3,count(v.streak)),mastered:v.mastered===true};
 }
 for(const [k,v] of Object.entries(d.tunings||{}))if(['gtr','uke','bari'].includes(k)&&typeof v==='string'&&/^[a-z0-9]{1,20}$/.test(v))tunings[k]=v;
 return {root:Number.isInteger(d.root)&&d.root>=0&&d.root<12?d.root:9,type:typeof d.type==='string'?d.type:'Mp',mode:d.mode==='recall'?'recall':'guided',octaves:d.octaves===2?2:1,tunings,results};
}
try{prefs=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){prefs=clean(null)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
// Search exact ascending MIDI pitches, not pitch classes. Each state is a string/fret
// and comfortable four-fret hand position. Rank same-position, adjacent-string, low-fret routes.
function scalePlan(c){
 const offsets=[];for(let o=0;o<c.octaves;o++)c.t.iv.forEach((v,i)=>offsets.push({v:v+12*o,di:i,oct:o}));
 offsets.push({v:12*c.octaves,di:0,oct:c.octaves});
 const m=c.m,lower=Math.min(...m),upper=Math.max(...m)+c.max,sorted=[...m.keys()].sort((a,b)=>m[a]-m[b]);
 function search(order,allowStretch){
  const rank=new Map(order.map((s,i)=>[s,i])),byMidi=new Map();
  for(const s of order)for(let f=0;f<=c.max;f++){
   const midi=m[s]+f,ps=byMidi.get(midi)||[];
   if(f===0)ps.push({s,f,midi,anchor:1,stretch:false});
   else for(let a=Math.max(1,f-(allowStretch?4:3));a<=f;a++)ps.push({s,f,midi,anchor:a,stretch:f-a===4});
   byMidi.set(midi,ps);
  }
  let best=null;for(let base=lower;base+12*c.octaves<=upper;base++){
   if(pc(base)!==c.root)continue;
   let states=[];
   for(let i=0;i<offsets.length;i++){
    const off=offsets[i],pot=byMidi.get(base+off.v)||[],next=[];
    for(const p of pot){
     let winner=null;const local=p.f*.18+(p.anchor-1)*.12+(p.stretch?3:0);
     if(!i)winner={path:[{...p,...off}],cost:local+(base-lower)*.7};
     else for(const prev of states){
      const q=prev.path.at(-1),diff=rank.get(p.s)-rank.get(q.s),shift=Math.abs(p.anchor-q.anchor);
      if(diff<0||diff>2||shift>4||(!diff&&p.f<=q.f))continue;
      // On a reentrant ukulele the pitch-sorted order may skip the high G; physical melody stays nearby.
      const cost=prev.cost+local+(diff===2?9:diff===1?1:0)+(shift?5+shift*2:0)+Math.abs(p.f-q.f)*.14;
      if(!winner||cost<winner.cost)winner={path:prev.path.concat({...p,...off}),cost};
     }
     if(winner)next.push(winner);
    }
    states=next;if(!states.length)break;
   }
   for(const state of states)if(state.path.length===offsets.length&&(!best||state.cost<best.cost))best=state;
  }
  return best;
 }
 // High-G uke: first prefer the conventional C–E–A melody strings.
 const reentrant=m[0]>m[1],melody=reentrant?sorted.filter(s=>s!==0):sorted;
 const best=search(melody,false)||search(melody,true)||(reentrant?(search(sorted,false)||search(sorted,true)):null);
 return best?{steps:best.path,fr:null}:null;
}
const COMMON={
 maj:{0:[null,3,2,0,1,0],2:[null,null,0,2,3,2],4:[0,2,2,1,0,0],5:[null,null,3,2,1,1],7:[3,2,0,0,0,3],9:[null,0,2,2,2,0],11:[null,2,4,4,4,2]},
 min:{2:[null,null,0,2,3,1],4:[0,2,2,0,0,0],9:[null,0,2,2,1,0],11:[null,2,4,4,3,2]},
 '7':{0:[null,3,2,3,1,0],2:[null,null,0,2,1,2],4:[0,2,0,1,0,0],7:[3,2,0,0,0,1],9:[null,0,2,0,2,0],11:[null,2,1,2,0,2]}
};
function chordPlan(c,known=[]){
 const need=c.t.iv.map(v=>pc(c.root+v)),n=c.m.length;
 if(need.length>n)return null;
 function inspect(fr){
  if(!Array.isArray(fr)||fr.length!==n||fr.some(f=>f!==null&&(!Number.isInteger(f)||f<0||f>c.max)))return null;
  const steps=fr.flatMap((f,s)=>f===null?[]:[{s,f,midi:c.m[s]+f,di:need.indexOf(pc(c.m[s]+f))}]);
  if(steps.some(p=>p.di<0)||!need.every((_,i)=>steps.some(p=>p.di===i)))return null;
  const fretted=steps.filter(p=>p.f>0),lo=fretted.length?Math.min(...fretted.map(p=>p.f)):0,hi=fretted.length?Math.max(...fretted.map(p=>p.f)):0;
  if(hi-lo>3)return null;
  let fingers=fretted.length;
  // A lowest-fret barre can pass under higher frets, but never underneath an open note.
  let group=0;for(let s=0;s<=n;s++){
   if(s===n||fr[s]===null||fr[s]===0){fingers-=Math.max(0,group-1);group=0}
   else if(fr[s]===lo)group++;
  }
  if(fingers>4)return null;
  const bass=steps.reduce((a,b)=>a.midi<b.midi?a:b),inverted=pc(bass.midi)!==c.root;
  const opens=steps.filter(p=>p.f===0).length,internal=steps.at(-1).s-steps[0].s+1-steps.length;
  const score=(inverted?12:0)+lo*.65+(hi-lo)*.8+hi*.16+fingers*.85-opens*.7-steps.length*1.1+internal*3;
  return {steps,fr:fr.slice(),bass,inverted,score};
 }
 const standard=c.instrument==='gtr'&&c.tune.id==='std';
 if(standard){
  const common=COMMON[c.t.id]?.[c.root],p=common&&inspect(common);if(p)return p;
  const options=known.map(v=>inspect(v.fr)).filter(Boolean).sort((a,b)=>a.score-b.score);
  if(options.length)return options[0];
 }
 // Alternate tunings/ukuleles and types without a predefined shape:
 // search contiguous string groups, one note per string; require every formula tone.
 let best=null;
 const pos=c.m.map(m=>Array.from({length:c.max+1},(_,f)=>f).filter(f=>need.includes(pc(m+f))));
 function walk(s,fr,started,ended,lo,hi){
  if(s===n){const v=inspect(fr);if(v&&(!best||v.score<best.score))best=v;return}
  walk(s+1,fr.concat(null),started,ended||started,lo,hi);
  if(ended)return;
  for(const f of pos[s]){
   const low=f?Math.min(lo,f):lo,high=Math.max(hi,f);
   if(high&&high-low>3)continue;
   walk(s+1,fr.concat(f),true,false,low,high);
  }
 }
 walk(0,[],false,false,Infinity,0);
 return best;
}
function cfg(){
 const instrument=A.inst(),choices=A.tunings(),tune=choices.find(t=>t.id===(prefs.tunings[instrument]||A.tuner()))||choices[0];
 const t=A.types.find(t=>t.id===prefs.type)||A.types.find(t=>t.id==='Mp'),max=A.maxF(),m=tune.m.slice(),octaves=prefs.octaves;
 const key=[instrument,tune.id,max,t.id,prefs.root,t.k==='s'?'played'+octaves:'shape'].join('|');
 const c={instrument,choices,tune,t,max,m,key,signature:key+'|'+prefs.mode,root:prefs.root,octaves};
 if(!planCache||planCache.key!==key){
  const known=t.k==='c'&&instrument==='gtr'&&tune.id==='std'?(A.voicings?.(t.id,c.root,max)||[]):[];
  planCache={key,value:t.k==='s'?scalePlan(c):chordPlan(c,known)};
 }
 c.plan=planCache.value;return c;
}
function stepName(n){return n===1?'H':n===2?'W':n===3?'W+H':n+'H'}
function reset(c=cfg()){round={signature:c.signature,i:0,done:[],selected:null,note:null,errors:0,hints:0,hint:null,msg:'',kind:'',finished:false};render(c)}
const label=(c,s)=>(A.flat()?FL:SH)[pc(c.m[s])];
const sn=(c,s)=>(c.m.length-s)+' ('+label(c,s)+')';
function place(c,p){return 'String '+sn(c,p.s)+' · '+(p.f?'fret '+p.f:'open')}
function noteName(c,p){return A.spell(c.t.id,c.root)[p.di]}
function degree(c,p){return c.t.d[p.di]}
function stepLabel(c,p){return c.t.k==='s'&&p.di===0&&p.oct?'Root · +'+p.oct+' octave'+(p.oct===1?'':'s'):'Degree '+degree(c,p)+(c.t.k==='s'&&p.oct?' · octave '+(p.oct+1):'')}
function status(c){return prefs.results[c.key]||{guided:0,recall:0,streak:0,mastered:false}}
function finish(c){
 round.finished=true;const r=status(c);
 if(prefs.mode==='guided')r.guided++;
 else{r.recall++;r.streak=round.errors||round.hints?0:Math.min(3,r.streak+1);if(r.streak===3)r.mastered=true}
 prefs.results[c.key]=r;save();
}
function check(c){
 if(round.finished||!round.selected||round.note===null||!c.plan)return;
 const p=round.selected,goal=c.plan.steps[round.i],pitch=pc(goal.midi),noteOK=round.note===pitch,whereOK=p.s===goal.s&&p.f===goal.f,actual=c.m[p.s]+p.f;
 if(noteOK&&whereOK){
  const name=noteName(c,goal);round.done.push({...goal,name,degree:degree(c,goal)});round.i++;round.selected=null;round.note=null;round.hint=null;
  round.msg='Correct — '+stepLabel(c,goal)+' is '+name+' at '+place(c,p)+'.';round.kind='ok';A.answer(true);A.play(goal.midi);
  if(round.i===c.plan.steps.length)finish(c);
 }else{
  round.errors++;A.answer(false);round.kind='bad';
  round.msg=whereOK?'Right string and fret. Try naming the note again.':pc(actual)===pitch?(actual!==goal.midi?'Right note name, wrong octave. Stay in the indicated fingering.':'That pitch is right at another location. Use string '+sn(c,goal.s)+' for this fingering.'):noteOK?'The note name is right, but not that fret/string. Use string '+sn(c,goal.s)+'.':'Not quite. Use the degree rule and the indicated string to find the note.';
 }
 render(c);
}
function hint(c){
 if(round.finished||!c.plan)return;const goal=c.plan.steps[round.i];if(!goal)return;
 round.hints++;round.hint=goal;round.msg='Hint: '+stepLabel(c,goal)+' is '+noteName(c,goal)+'; try '+place(c,goal)+'.';round.kind='hint';render(c);
}
function board(c){
 const rows=[...c.m.keys()];if(!A.flip())rows.reverse();
 const frets=[...Array(c.max+1).keys()];if(A.lefty())frets.reverse();
 const labels=A.flat()?FL:SH,active=round.selected,goal=!round.finished?c.plan.steps[round.i]:null;
 return '<div class="sb-boardscroll" tabindex="0" aria-label="Fretboard, scroll for more frets"><div class="sb-board" style="--frets:'+frets.length+'"><div class="sb-axis">String</div>'+frets.map(f=>'<div class="sb-axis'+(f===0?' sb-open':'')+'">'+(f===0?'0':f)+'</div>').join('')+
 rows.map(s=>{
  const muted=c.plan.fr&&c.plan.fr[s]===null,target=goal&&goal.s===s;
  return '<div class="sb-string'+(target?' sb-target':'')+(muted?' sb-muted-string':'')+'">'+(c.m.length-s)+'<b>'+labels[pc(c.m[s])]+'</b>'+(muted?'<small title="Muted string">×</small>':'')+'</div>'+frets.map(f=>{
   const selected=active&&active.s===s&&active.f===f,solved=round.done.find(d=>d.s===s&&d.f===f),suggested=round.hint&&round.hint.s===s&&round.hint.f===f;
   const visible=prefs.mode==='guided'?labels[pc(c.m[s]+f)]:'',content=solved?solved.degree:visible;
   return '<button type="button" class="sb-fret'+(f===0?' sb-open':'')+(solved?' solved':'')+(suggested?' suggested':'')+(target?' sb-target':'')+(muted?' sb-muted-string':'')+'" data-sb-s="'+s+'" data-sb-f="'+f+'" aria-label="'+esc(place(c,{s,f})+(visible?' · '+visible:'')+(solved?' · completed degree '+solved.degree:'')+(muted?' · muted':''))+'" aria-pressed="'+!!selected+'" '+(round.finished||muted?'disabled':'')+'><span>'+esc(content||'')+'</span></button>';
  }).join('');
 }).join('')+'</div></div>';
}
function instructions(c,goal,prev){
 if(round.finished)return c.t.k==='s'?'Play the completed path on your instrument, then try it without note labels.':'Hold the completed shape and strum the marked strings together.';
 if(c.t.k==='c')return 'On string '+sn(c,goal.s)+', find '+(goal.di===0?'the root':'degree '+degree(c,goal))+'. '+(prev?'Keep the previous notes in place.':'Build the shape one string at a time.');
 if(!prev)return 'Start on string '+sn(c,goal.s)+'. Find the root '+A.rootName(c.t.id,c.root)+'.';
 const movement=goal.s===prev.s?'Stay on string '+sn(c,goal.s):'Move to string '+sn(c,goal.s);
 return movement+'. '+(goal.anchor!==prev.anchor?'Shift your hand to position '+goal.anchor+'. ':goal.stretch?'Reach one fret beyond the four-fret position. ':'')+(goal.di===0&&goal.oct?'Arrive at the root '+goal.oct+' octave'+(goal.oct===1?'':'s')+' above your start.':'Play the next note in ascending order.');
}
function planDetail(c){
 if(c.t.k==='c'){
  const muted=c.plan.fr.flatMap((f,s)=>f===null?[String(c.m.length-s)]:[]);
  return (muted.length?'Mute string'+(muted.length===1?' ':'s ')+muted.join(', ')+'. ':'Play all strings. ')+(c.plan.inverted?'Inversion: '+noteName(c,c.plan.bass)+' is the lowest sounding note.':'Root in the bass.');
 }
 const first=c.plan.steps[0],last=c.plan.steps.at(-1),start=Math.min(...c.plan.steps.map(p=>p.f)),end=Math.max(...c.plan.steps.map(p=>p.f)),shifts=c.plan.steps.slice(1).filter((p,i)=>p.anchor!==c.plan.steps[i].anchor).length;
 return 'Frets '+start+'–'+end+' · '+(shifts?shifts+' hand position shift'+(shifts===1?'':'s'):'One hand position')+' · '+labelMidi(first.midi)+' to '+labelMidi(last.midi);
}
function labelMidi(m){return (A.flat()?FL:SH)[pc(m)]+(Math.floor(m/12)-1)}
function render(c=cfg()){
 if(!host)return;
 const scroll=host.querySelector('.sb-boardscroll')?.scrollLeft||0,focused=host.contains(document.activeElement)?document.activeElement:null,focusAttrs=focused?['id','data-sb-s','data-sb-f','data-sb-note','data-sb-mode','data-sb-action'].map(k=>[k,focused.getAttribute(k)]).filter(([k,v])=>v!==null&&v!==''):[],t=c.t,done=round.done,prev=done.at(-1),goal=c.plan?.steps[round.i],total=c.plan?.steps.length||0,stats=status(c),name=A.rootName(t.id,c.root),notes=A.spell(t.id,c.root),gaps=t.iv.slice(1).map((iv,i)=>iv-t.iv[i]),step=t.k==='s'?gaps.concat(12-t.iv.at(-1)).map(stepName).join(' – '):gaps.join(' – ')+' semitones between chord tones';
 const pcButtons=SH.map((n,i)=>'<button type="button" data-sb-note="'+i+'" aria-pressed="'+(round.note===i)+'" '+(!round.selected||round.finished?'disabled':'')+'>'+esc(n)+(FL[i]!==n?'<small>'+esc(FL[i])+'</small>':'')+'</button>').join('');
 const noun=t.k==='s'?'notes':'strings',finished=round.finished;
 host.innerHTML='<div class="sb-shell"><div class="sb-settings"><div class="sb-field"><label for="sb-type">Build</label><select id="sb-type">'+[['s','Scales'],['c','Chords']].map(([k,l])=>'<optgroup label="'+l+'">'+A.types.filter(x=>x.k===k).map(x=>'<option value="'+x.id+'"'+(x.id===t.id?' selected':'')+'>'+esc(x.sh)+'</option>').join('')+'</optgroup>').join('')+'</select></div><div class="sb-field"><label for="sb-root">Root</label><select id="sb-root">'+SH.map((_,i)=>'<option value="'+i+'"'+(i===c.root?' selected':'')+'>'+esc(A.rootName(t.id,i))+'</option>').join('')+'</select></div><div class="sb-field"><label for="sb-tuning">Tuning</label><select id="sb-tuning">'+c.choices.map(x=>'<option value="'+x.id+'"'+(x.id===c.tune.id?' selected':'')+'>'+esc(x.n)+'</option>').join('')+'</select></div></div>'+
 '<div class="sb-modes"><div class="seg" role="group" aria-label="Difficulty"><button data-sb-mode="guided" aria-pressed="'+(prefs.mode==='guided')+'">Guided · notes shown</button><button data-sb-mode="recall" aria-pressed="'+(prefs.mode==='recall')+'">Recall · blank neck</button></div>'+(t.k==='s'?'<label class="sb-octave">Range <select id="sb-octaves" aria-label="Scale octave range"><option value="1" '+(c.octaves===1?'selected':'')+'>One octave</option><option value="2" '+(c.octaves===2?'selected':'')+'>Two octaves · advanced</option></select></label>':'<span class="sb-muted">Playable chord shape</span>')+'</div>'+
 '<section class="sb-rule"><div class="sb-rulehead"><div><small>Interval rule</small><h3>'+esc(name+' '+t.n)+'</h3></div><button class="chip" data-sb-action="restart">Restart</button></div><div class="sb-degrees">'+t.d.map((d,i)=>{const solved=done.some(p=>p.di===i),current=goal?.di===i;return '<div class="sb-degree'+(solved?' complete':'')+(current?' current':'')+'"><b>'+esc(d)+'</b><small>'+(solved?esc(notes[i]):i===0?esc(name):'+'+t.iv[i]+' st')+'</small></div>'}).join('')+'</div><p><strong>'+(t.k==='s'?'Step pattern':'Chord intervals')+':</strong> '+esc(step)+'</p><p class="sb-muted">'+(t.k==='s'?'W = 2 semitones · H = 1 · return to the root an octave higher.':'Degrees are relative to the root. Chord shapes may repeat notes in different octaves.')+'</p>'+(c.plan?'<div class="sb-progress"><div class="sb-track" role="progressbar" aria-label="Completed '+noun+'" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+round.i+'"><i style="width:'+(round.i/total*100)+'%"></i></div><span>'+round.i+'/'+total+' '+noun+'</span></div>':'')+'</section>'+
 (!c.plan?'<div class="sb-message bad">'+(t.k==='s'?'No comfortable '+(c.octaves===2?'two-octave':'one-octave')+' ascending route fits frets 0–'+c.max+' in this tuning. Try '+(c.octaves===2?'one octave, ': '')+'a different root or a wider fret range in Settings.':'No complete comfortable chord shape fits this tuning and fret range. Try another root or a wider range. Chords requiring more notes than strings cannot include every tone.')+'</div>':
 '<section class="sb-task"><div class="sb-taskhead"><div><small>'+(finished?'Round complete':(t.k==='s'?'Note ':'String ')+(round.i+1)+' of '+total)+'</small><h3>'+(finished?'You built '+esc(name+' '+t.n)+'!':esc('Find '+stepLabel(c,goal)))+'</h3></div><span class="sb-muted">Frets 0–'+c.max+'</span></div><p class="sb-instruction">'+esc(instructions(c,goal,prev))+'</p><p class="sb-muted sb-plan-detail">'+esc(planDetail(c))+'</p>'+board(c)+
 (!finished?'<div class="sb-answer"><div class="sb-answerhead"><strong>1. Choose a string and fret</strong><span>'+(round.selected?esc(place(c,round.selected)):'Tap the neck above')+'</span></div><div class="sb-answerhead"><strong>2. Name the note</strong><span>'+(!round.selected?'Select a fret first':'Choose its pitch name')+'</span></div><div class="sb-notes" role="group" aria-label="Note name">'+pcButtons+'</div><div class="sb-actions"><button class="btn primary" data-sb-action="check" '+(!round.selected||round.note===null?'disabled':'')+'>Check note</button><button class="btn" data-sb-action="hint">Hint</button></div></div>':'<div class="sb-review"><strong>'+(t.k==='s'?'Your ascending fingering':'Your chord shape')+'</strong>'+(c.plan.fr?'<p class="sb-chord-tab">String order '+c.m.length+' → 1: <b>'+c.plan.fr.map(f=>f===null?'×':f).join(' – ')+'</b></p>':'')+'<div>'+done.map(p=>'<span><b>'+esc(stepLabel(c,p)+' · '+p.name)+'</b><small>'+esc(place(c,p))+'</small></span>').join('')+'</div><p>'+(round.errors||round.hints?round.errors+' incorrect checks · '+round.hints+' hints':'Perfect round — no mistakes or hints.')+'</p><div class="sb-actions"><button class="btn primary" data-sb-action="'+(prefs.mode==='guided'?'recall':'restart')+'">'+(prefs.mode==='guided'?'Try blank neck':'Build again')+'</button><button class="btn" data-sb-action="hear">▶ Hear '+(t.k==='s'?'fingering':'chord')+'</button></div></div>')+
 '<p class="sb-message '+esc(round.kind)+'" role="status" aria-live="polite">'+esc(round.msg||'')+'</p></section>')+
 '<div class="sb-mastery"><div><strong>'+(stats.mastered?'Mastered':'Recall mastery')+'</strong><small>3 consecutive flawless Recall rounds for this playable '+(t.k==='s'?'range':'shape')+'. Previous pitch-location results are retained separately.</small></div><div class="sb-mastery-dots" aria-label="'+stats.streak+' of 3 clean rounds">'+[1,2,3].map(i=>'<i class="'+(i<=stats.streak?'on':'')+'"></i>').join('')+'</div></div></div>';
 const b=host.querySelector('.sb-boardscroll');if(b)b.scrollLeft=scroll;
 if(focusAttrs.length){const sel=focusAttrs.map(([k,v])=>'['+k+'="'+CSS.escape(v)+'"]').join('');const el=host.querySelector(sel);if(el&&!el.disabled)el.focus({preventScroll:true})}
}
function mount(){if(!A)return;const c=cfg();if(!round||round.signature!==c.signature)reset(c);else render(c)}
function init(api){
 A=api;host=document.getElementById('studio-builder');
 host.addEventListener('change',e=>{
  const id=e.target.id,c=cfg();if(id==='sb-type')prefs.type=e.target.value;else if(id==='sb-root')prefs.root=+e.target.value;else if(id==='sb-tuning')prefs.tunings[c.instrument]=e.target.value;else if(id==='sb-octaves')prefs.octaves=+e.target.value===2?2:1;else return;save();reset();
 });
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const c=cfg();
  if(b.dataset.sbMode){if(prefs.mode!==b.dataset.sbMode){prefs.mode=b.dataset.sbMode;save();reset()}return}
  if(b.dataset.sbS!==undefined){round.selected={s:+b.dataset.sbS,f:+b.dataset.sbF};round.note=null;round.msg='';round.kind='';render(c);return}
  if(b.dataset.sbNote!==undefined){round.note=+b.dataset.sbNote;render(c);return}
  const act=b.dataset.sbAction;
  if(act==='check')check(c);else if(act==='hint')hint(c);else if(act==='restart')reset(c);else if(act==='recall'){prefs.mode='recall';save();reset()}else if(act==='hear'&&c.plan){const ms=c.plan.steps.map(p=>p.midi);(c.t.k==='s'?A.sequence:A.strum)(ms)}
 });
}
function backup(){return JSON.parse(JSON.stringify(prefs))}
function restore(d){prefs=clean(d);save();round=null;planCache=null}
return {init,mount,backup,restore,scalePlan,chordPlan};
})();
