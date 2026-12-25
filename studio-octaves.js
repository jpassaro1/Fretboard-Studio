/* Studio 4.2 — octave shapes and same-note discovery. */
window.StudioOctaves=(()=>{
'use strict';
const KEY='fbstudio-beta-octaves-v1',RANGES=[5,7,12,15,17,22],SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const pc=m=>((m%12)+12)%12, id=p=>p.s+':'+p.f, eq=(a,b)=>!!a&&!!b&&a.s===b.s&&a.f===b.f;
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const count=x=>Number.isSafeInteger(x)&&x>=0?Math.min(999999,x):0;
function clean(d){
 d=d&&typeof d==='object'?d:{};const scores={},tunings={};
 for(const [k,v] of Object.entries(d.scores||{}).slice(-600))if(/^[a-z0-9|_-]{1,100}$/.test(k)&&v&&typeof v==='object')scores[k]={answers:count(v.answers),correct:Math.min(count(v.answers),count(v.correct)),streak:Math.min(3,count(v.streak)),mastered:v.mastered===true};
 for(const [k,v] of Object.entries(d.tunings||{}))if(['gtr','uke','bari'].includes(k)&&typeof v==='string'&&/^[a-z0-9]{1,20}$/.test(v))tunings[k]=v;
 return {mode:d.mode==='recall'?'recall':'guided',exercise:d.exercise==='map'?'map':'shape',range:RANGES.includes(d.range)?d.range:12,note:Number.isInteger(d.note)&&d.note>=-1&&d.note<=11?d.note:9,shape:typeof d.shape==='string'&&/^[a-z0-9_-]{1,30}$/.test(d.shape)?d.shape:'mixed',tunings,scores};
}
let prefs;try{prefs=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){prefs=clean(null)}
let A,host,round=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
const label=(m,full=false)=>(A.flat()?FL:SH)[pc(m)]+(full?Math.floor(m/12)-1:'');
const str=(c,s)=>'String '+(c.m.length-s)+' ('+label(c.m[s])+')';
const place=(c,p)=>str(c,p.s)+' · '+(p.f?'fret '+p.f:'open');
const move=df=>df===0?'same fret':Math.abs(df)+' fret'+(Math.abs(df)===1?'':'s')+' '+(df>0?'toward the bridge (+'+df+')':'toward the nut (−'+Math.abs(df)+')');
const interval=d=>d===0?'unison (same pitch)':(Math.abs(d)/12===1?'one octave':Math.abs(d)/12+' octaves')+' '+(d>0?'higher':'lower');
function positions(m,max,n=-1){const out=[];for(let s=0;s<m.length;s++)for(let f=0;f<=max;f++)if(n===-1||pc(m[s]+f)===n)out.push({s,f,midi:m[s]+f});return out}
// Derive all shapes from exact open-string MIDI pitches. This also handles reentrant ukulele.
function shapes(m,max,n=-1){
 const result=[];
 function add(key,a,b,delta,title){
  const df=delta-(m[b]-m[a]),pairs=[];
  for(let f=0;f<=max;f++){const g=f+df;if(g<0||g>max||n!==-1&&pc(m[a]+f)!==n)continue;const p={s:a,f,midi:m[a]+f},q={s:b,f:g,midi:m[b]+g};if(eq(p,q))continue;pairs.push({from:p,to:q,shape:key});pairs.push({from:q,to:p,shape:key})}
  if(pairs.length)result.push({key,a,b,delta,df,title,pairs});
 }
 // Familiar two-string octave diagonals in guitar standard tuning, computed rather than hardcoded.
 for(let a=0;a<m.length-2;a++){
  const b=a+2,delta=m[b]>=m[a]?12:-12;
  add('pair-'+a,a,b,delta,'Strings '+(m.length-a)+' ↔ '+(m.length-b)+' · octave');
  // In tunings with a wide interval the opposite direction may be more useful.
  if(Math.abs(m[b]-m[a])>17)add('alt-'+a,a,b,delta*2,'Strings '+(m.length-a)+' ↔ '+(m.length-b)+' · two octaves');
 }
 for(let s=0;s<m.length;s++)add('line-'+s,s,s,12,'String '+(m.length-s)+' · 12-fret octave');
 const first=0,last=m.length-1;
 if(Math.abs(m[last]-m[first])>=18)add('outer',first,last,m[last]>=m[first]?24:-24,'Outer strings · two octaves');
 for(let a=0;a<m.length-1;a++)add('unison-'+a,a,a+1,0,'Strings '+(m.length-a)+' ↔ '+(m.length-a-1)+' · unison');
 return result;
}
function cfg(){
 const inst=A.inst(),choices=A.tunings(),tune=choices.find(t=>t.id===(prefs.tunings[inst]||A.tuner()))||choices[0],m=tune.m.slice(),max=prefs.range,patterns=shapes(m,max,prefs.note),shape=patterns.some(x=>x.key===prefs.shape)?prefs.shape:'mixed';
 const key=[inst,tune.id,max,prefs.exercise,prefs.exercise==='map'?'all':shape,prefs.note===-1?'random':prefs.note].join('|');
 return {inst,choices,tune,m,max,patterns,shape,key,signature:key+'|'+prefs.mode};
}
const rng=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function sequence(c){
 const groups=c.shape==='mixed'?shuffle(c.patterns.filter(p=>!p.key.startsWith('unison-'))):c.patterns.filter(p=>p.key===c.shape);
 if(!groups.length)return [];
 const bag=groups.map(p=>shuffle(p.pairs)),out=[];
 for(let i=0;i<8;i++){const g=i%groups.length;if(!bag[g].length)bag[g]=shuffle(groups[g].pairs);out.push(bag[g].pop())}
 return out;
}
function mapNote(c){return prefs.note===-1?rng([...new Set(positions(c.m,c.max).map(p=>pc(p.midi))) ]):prefs.note}
function reset(c,anchor=null,n=null){
 const note=n??mapNote(c),all=positions(c.m,c.max,note);
 const start=anchor&&all.find(p=>eq(p,anchor))||all.slice().sort((a,b)=>a.s-b.s||Math.abs(a.f-5)-Math.abs(b.f-5))[0]||null;
 round={signature:c.signature,seq:prefs.exercise==='shape'?sequence(c):[],i:0,errors:0,hints:0,shown:false,finished:false,note,all,anchor:start,done:[],msg:'',kind:''};
 render(c);
 scrollAnchor(c);
}
function q(){return round.seq[round.i]||null}
function score(c){return prefs.scores[c.key]||(prefs.scores[c.key]={answers:0,correct:0,streak:0,mastered:false})}
function record(c,ok){const s=score(c);s.answers++;if(ok)s.correct++;else round.errors++;save();A.answer(ok)}
function complete(c){
 if(round.finished)return;round.finished=true;
 if(prefs.mode==='recall'){const s=score(c);s.streak=round.errors||round.hints?0:Math.min(3,s.streak+1);if(s.streak===3)s.mastered=true;save()}
}
function missing(){return round.all.filter(p=>!eq(p,round.anchor)&&!round.done.some(d=>eq(d,p)))}
function closest(c,p){return [round.anchor,...round.done].filter(Boolean).sort((a,b)=>Math.abs(a.s-p.s)+Math.abs(a.f-p.f)*.65-(Math.abs(b.s-p.s)+Math.abs(b.f-p.f)*.65))[0]}
function explanation(c,a,b){return label(a.midi,true)+' → '+label(b.midi,true)+' · '+interval(b.midi-a.midi)+'. '+str(c,b.s)+', '+move(b.f-a.f)+'.'}
function check(c,s,f){
 if(round.finished||s<0||s>=c.m.length||f<0||f>c.max)return;
 const p={s,f,midi:c.m[s]+f},map=prefs.exercise==='map',cur=q(),a=map?round.anchor:cur?.from;
 if(!a)return;
 if(eq(p,a)||map&&round.done.some(d=>eq(d,p))){round.msg='That location is already marked. Find another copy.';round.kind='';render(c);return}
 const ok=map?pc(p.midi)===round.note:eq(p,cur.to);
 A.play(p.midi);record(c,ok);
 if(ok){
  round.kind='ok';round.shown=false;
  if(map){const near=closest(c,p);round.done.push(p);round.msg=explanation(c,near,p);if(!missing().length)complete(c)}
  else{round.msg=explanation(c,a,p);round.i++;if(round.i===round.seq.length)complete(c)}
 }else{
  const same=pc(p.midi)===pc(a.midi);
  round.kind='bad';round.msg=label(p.midi,true)+' — '+(same?'right note name, but not the requested string and octave.':'different note. Look for '+label(a.midi)+' again.');
 }
 render(c);if(ok&&!map&&!round.finished)scrollAnchor(c);
}
function opts(arr,sel){return arr.map(([v,n])=>'<option value="'+esc(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+esc(n)+'</option>').join('')}
function scrollFret(c,f){const b=host.querySelector('.oct-boardscroll'),cell=host.querySelector('[data-oct-f="'+f+'"]');if(!b||!cell)return;b.scrollLeft=Math.max(0,cell.offsetLeft-b.querySelector('.sb-board').offsetLeft-b.clientWidth/2+cell.offsetWidth/2)}
function scrollAnchor(c){const a=prefs.exercise==='map'?round.anchor:q()?.from;if(a)scrollFret(c,a.f)}
function board(c){
 const map=prefs.exercise==='map',current=q()||round.seq.at(-1),a=map?round.anchor:current?.from;
 const frets=Array.from({length:c.max+1},(_,i)=>i),strings=c.m.map((_,i)=>i);if(A.lefty())frets.reverse();if(!A.flip())strings.reverse();
 const hint=round.shown?(map?missing()[0]:current?.to):null;
 let h='<div class="sb-boardscroll oct-boardscroll" tabindex="0" aria-label="Scrollable octave fretboard"><div class="sb-board oct-board" style="--frets:'+frets.length+'"><div class="sb-axis oct-static">String</div>'+frets.map(f=>'<div class="sb-axis">'+f+'</div>').join('');
 for(const s of strings){h+='<div class="sb-string oct-static"><small>'+(c.m.length-s)+'</small><b>'+esc(label(c.m[s]))+'</b></div>';for(const f of frets){
   const p={s,f,midi:c.m[s]+f},anchor=eq(p,a),found=map?round.done.some(d=>eq(d,p)):round.finished&&eq(p,current?.to),suggest=eq(p,hint),visible=prefs.mode==='guided'||anchor||found||suggest,ink=visible?label(p.midi):'',sub=anchor?'start':found?p.midi===a.midi?'same':(p.midi-a.midi>0?'+':'')+(p.midi-a.midi)/12+' oct':suggest?'hint':'';
   h+='<button type="button" class="sb-fret'+(f===0?' sb-open':'')+(anchor?' oct-anchor':found?' oct-found':suggest?' suggested':'')+'" data-oct-s="'+s+'" data-oct-f="'+f+'" aria-label="'+esc(place(c,p)+(visible?' · '+label(p.midi,true):'')+(anchor?' · starting note':found?' · found':suggest?' · hint':''))+'" '+(round.finished||anchor||found?'disabled':'')+'><span>'+esc(ink)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>';
 }}return h+'</div></div>';
}
function render(c=cfg()){
 if(!host||!round)return;
 const scroll=host.querySelector('.oct-boardscroll')?.scrollLeft||0,focus=document.activeElement,sel=focus&&host.contains(focus)?focus.id?'#'+focus.id:focus.dataset.octS!==undefined?'[data-oct-s="'+focus.dataset.octS+'"][data-oct-f="'+focus.dataset.octF+'"]':focus.dataset.octMode?'[data-oct-mode="'+focus.dataset.octMode+'"]':focus.dataset.octAction?'[data-oct-action="'+focus.dataset.octAction+'"]':null:null;
 const map=prefs.exercise==='map',cur=q(),a=map?round.anchor:cur?.from,done=map?round.done.length:round.i,total=map?Math.max(0,round.all.length-1):round.seq.length,stats=score(c),guided=prefs.mode==='guided',valid=!!a||round.finished;
 const noteOpts=[[-1,'Random note'],...SH.map((_,i)=>[i,label(i)])],anchorOpts=round.all.map(p=>[id(p),place(c,p)+' · '+label(p.midi,true)]);
 const shapeOpts=[['mixed','Mixed octave shapes'],...c.patterns.map(p=>[p.key,p.title])];
 const pairs=shapes(c.m,22).filter(p=>p.key.startsWith('pair-')).map(p=>'<span><b>'+esc((c.m.length-p.a)+' → '+(c.m.length-p.b))+'</b><small>'+esc((p.df>0?'+':'')+p.df+' frets')+'</small></span>').join('');
 const prompt=map?(a&&total===0?'No other copy in this range':a?'Find every other '+label(a.midi)+' on the neck':'No matching notes in this range'):cur?'Find '+interval(cur.to.midi-cur.from.midi)+' on '+str(c,cur.to.s):'Octave shapes complete!';
 const rule=!map&&cur?(guided||round.shown?'Shape rule: '+move(cur.to.f-cur.from.f)+'.':'Recall the shape before checking a fret.'):map?'Some copies are the exact same pitch (unison), others are 12, 24 or more semitones apart.':'';
 host.innerHTML='<div class="sb-shell oct-shell"><section class="sb-rule"><h3>Octave shapes</h3><p>Start with one known note and use movable shapes to locate its copies. An octave is 12 semitones; a unison is the same pitch.</p><div class="oct-settings"><div class="sb-field"><label for="oct-exercise">Exercise</label><select id="oct-exercise">'+opts([['shape','Learn the shapes'],['map','Find every copy']],prefs.exercise)+'</select></div><div class="sb-field"><label for="oct-note">Note</label><select id="oct-note">'+opts(noteOpts,prefs.note)+'</select></div><div class="sb-field"><label for="oct-range">Search frets</label><select id="oct-range">'+opts(RANGES.map(n=>[n,'0–'+n]),c.max)+'</select></div><div class="sb-field"><label for="oct-tuning">Tuning</label><select id="oct-tuning">'+opts(c.choices.map(t=>[t.id,t.n]),c.tune.id)+'</select></div></div><div class="sb-field oct-choice">'+(map?'<label for="oct-anchor">Starting note</label><select id="oct-anchor">'+opts(anchorOpts,a?id(a):'')+'</select>':'<label for="oct-shape">Shape to practice</label><select id="oct-shape">'+opts(shapeOpts,c.shape)+'</select>')+'</div><div class="seg oct-modes" role="group" aria-label="Difficulty">'+[['guided','Guided · notes shown'],['recall','Recall · blank neck']].map(([v,n])=>'<button data-oct-mode="'+v+'" aria-pressed="'+(prefs.mode===v)+'">'+n+'</button>').join('')+'</div><p class="sb-muted">Fret range is independent of your usual drills.</p><details class="oct-reference"><summary>Octave shape reference</summary><p>Same string: ±12 frets. Two-string shapes depend on tuning; fret changes below are from the first numbered string to the second. Reverse the fret change to go back.</p><div class="oct-rules">'+(pairs||'<span>No two-string octave shapes fit this range.</span>')+'</div><p>In standard guitar tuning, strings 6→4 and 5→3 are +2 frets; 4→2 and 3→1 are +3 because of the B string. Outer E strings at the same fret are two octaves apart. Unisons on adjacent strings reach the same pitch; use the selected tuning rather than assuming all strings are equally spaced.</p></details></section>'+
 '<section class="sb-task"><div class="sb-taskhead"><div><small>'+(round.finished?'Round complete':map?'Same-note map':valid?'Shape '+(done+1)+' of '+total:'Adjust your settings')+'</small><h3>'+esc(round.finished?(map?'All copies found!':'Round complete!'):valid?prompt:'No shape fits this range')+'</h3></div><button class="chip" data-oct-action="restart">New round</button></div>'+
 (a&&!round.finished?'<div class="oct-anchortext"><b>'+esc(label(a.midi,true))+'</b><span>'+esc(place(c,a))+'</span></div><p class="sb-instruction">'+esc(rule)+'</p>':'')+
 '<div class="sb-progress"><div class="sb-track" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="'+Math.max(1,total)+'" aria-valuenow="'+done+'"><i style="width:'+(total?100*done/total:0)+'%"></i></div><span>'+done+'/'+total+(map?' copies':' shapes')+'</span></div>'+
 (valid&&total>0?'<div class="oct-jumps" aria-label="Jump to fret">'+[0,5,9,12,17,22].filter(f=>f<=c.max).map(f=>'<button class="chip" data-oct-jump="'+f+'">Fret '+f+'</button>').join('')+'</div>'+board(c)+'<div class="oct-legend"><span><i class="oct-key-start"></i> Starting note</span><span><i class="oct-key-found"></i> Found copy</span></div>':'<p class="sb-message bad">Try a different note, shape or a wider fret range.</p>')+
 '<div class="sb-actions">'+(!round.finished&&valid&&total>0?'<button class="btn" data-oct-action="hint">Hint</button><button class="btn" data-oct-action="hear">Hear starting note</button>':round.finished?'<button class="btn primary" data-oct-action="'+(guided?'recall':'restart')+'">'+(guided?'Try blank neck':'New round')+'</button>':'')+'</div><p class="sb-message '+esc(round.kind)+'" role="status" aria-live="polite">'+esc(round.msg)+'</p>'+(round.finished?'<p>'+(!round.errors&&!round.hints?'Perfect round — no mistakes or hints.':round.errors+' errors · '+round.hints+' hints')+'</p>':'')+'</section>'+
 '<div class="sb-mastery"><div><strong>'+(stats.mastered?'Mastered':'Recall mastery')+'</strong><small>Three flawless blank-neck rounds for this exercise. '+stats.correct+'/'+stats.answers+' correct lifetime.</small></div><div class="sb-mastery-dots" aria-label="'+stats.streak+' of 3 clean rounds">'+[1,2,3].map(i=>'<i class="'+(i<=stats.streak?'on':'')+'"></i>').join('')+'</div></div></div>';
 const b=host.querySelector('.oct-boardscroll');if(b)b.scrollLeft=scroll;
 if(sel){const el=host.querySelector(sel);if(el&&!el.disabled)el.focus({preventScroll:true})}
}
function mount(){if(!A||!host)return;const c=cfg();if(!round||round.signature!==c.signature)reset(c);else render(c)}
function init(api){
 A=api;host=document.getElementById('studio-octaves');if(!host)return;
 host.addEventListener('change',e=>{
  const i=e.target.id,v=e.target.value,c=cfg();
  if(i==='oct-anchor'){const p=round.all.find(x=>id(x)===v);if(p)reset(c,p,round.note);return}
  if(i==='oct-exercise')prefs.exercise=v;else if(i==='oct-note')prefs.note=+v;else if(i==='oct-range')prefs.range=+v;else if(i==='oct-tuning')prefs.tunings[c.inst]=v;else if(i==='oct-shape')prefs.shape=v;else return;
  prefs=clean(prefs);save();reset(cfg());
 });
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,c=cfg();
  if(d.octS!==undefined){check(c,+d.octS,+d.octF);return}
  if(d.octJump!==undefined){scrollFret(c,+d.octJump);return}
  if(d.octMode){if(prefs.mode!==d.octMode){prefs.mode=d.octMode;save();reset(cfg(),prefs.exercise==='map'?round.anchor:null,prefs.exercise==='map'?round.note:null)}return}
  const act=d.octAction, map=prefs.exercise==='map',a=map?round.anchor:q()?.from;
  if(act==='restart')reset(c);
  else if(act==='recall'){prefs.mode='recall';save();reset(cfg(),map?round.anchor:null,map?round.note:null)}
  else if(act==='hear'&&a)A.play(a.midi);
  else if(act==='hint'&&!round.finished){const p=map?missing()[0]:q()?.to;if(!p)return;round.hints++;round.shown=true;round.kind='hint';round.msg=map?explanation(c,closest(c,p),p):explanation(c,a,p);render(c);scrollFret(c,p.f)}
 });
}
return {init,mount,backup:()=>JSON.parse(JSON.stringify(prefs)),restore:d=>{prefs=clean(d);save();round=null},shapes,positions,clean};
})();
