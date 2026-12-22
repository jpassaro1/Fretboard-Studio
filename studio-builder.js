/* Studio 3.8 — interval-rule construction, independent of the legacy timed games. */
window.StudioBuilder=(()=>{
'use strict';
const KEY='fbstudio-beta-builder-v1',SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const pc=n=>((n%12)+12)%12,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let A,host,round=null,prefs;
const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,999999):0;
function clean(d){
 d=d&&typeof d==='object'?d:{};const results={},tunings={};
 for(const [k,v] of Object.entries(d.results||{}).slice(-1000)){
  if(!/^[a-zA-Z0-9|_-]{1,100}$/.test(k)||!v||typeof v!=='object')continue;
  results[k]={guided:count(v.guided),recall:count(v.recall),streak:Math.min(3,count(v.streak)),mastered:v.mastered===true};
 }
 for(const [k,v] of Object.entries(d.tunings||{}))if(['gtr','uke','bari'].includes(k)&&typeof v==='string'&&/^[a-z0-9]{1,20}$/.test(v))tunings[k]=v;
 return {root:Number.isInteger(d.root)&&d.root>=0&&d.root<12?d.root:9,type:typeof d.type==='string'?d.type:'Mp',mode:d.mode==='recall'?'recall':'guided',cross:d.cross!==false,tunings,results};
}
try{prefs=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){prefs=clean(null)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
function cfg(){
 const instrument=A.inst(),choices=A.tunings(),tune=choices.find(t=>t.id===(prefs.tunings[instrument]||A.tuner()))||choices[0];
 const t=A.types.find(t=>t.id===prefs.type)||A.types.find(t=>t.id==='Mp'),max=A.maxF(),m=tune.m.slice();
 const key=[instrument,tune.id,max,t.id,prefs.root,prefs.cross?'cross':'free'].join('|');
 return {instrument,choices,tune,t,max,m,key,signature:key+'|'+prefs.mode,root:prefs.root};
}
function allPositions(c,pitch){const out=[];for(let s=0;s<c.m.length;s++)for(let f=0;f<=c.max;f++)if(pc(c.m[s]+f)===pitch)out.push({s,f});return out}
function target(c,i){return pc(c.root+c.t.iv[i])}
function options(c,i,prev){const all=allPositions(c,target(c,i)),other=prev&&prefs.cross?all.filter(p=>p.s!==prev.s):[];return other.length?other:all}
function stepName(n){return n===1?'H':n===2?'W':n===3?'W+H':n+'H'}
function reset(c=cfg()){round={signature:c.signature,i:0,done:[],selected:null,note:null,errors:0,hints:0,hint:null,msg:'',kind:'',finished:false};render(c)}
function place(c,p){return (c.m.length-p.s)+' ('+(A.flat()?FL:SH)[pc(c.m[p.s])]+') string · '+(p.f?'fret '+p.f:'open')}
function correctSpot(c,p){return p&&options(c,round.i,round.done.at(-1)).some(q=>q.s===p.s&&q.f===p.f)}
function status(c){return prefs.results[c.key]||{guided:0,recall:0,streak:0,mastered:false}}
function finish(c){
 round.finished=true;const r=status(c);
 if(prefs.mode==='guided')r.guided++;
 else{r.recall++;r.streak=round.errors||round.hints?0:Math.min(3,r.streak+1);if(r.streak===3)r.mastered=true}
 prefs.results[c.key]=r;save();
}
function check(c){
 if(round.finished||!round.selected||round.note===null)return;
 const p=round.selected,i=round.i,pitch=target(c,i),noteOK=round.note===pitch,whereOK=correctSpot(c,p),prev=round.done.at(-1),pitchOK=pc(c.m[p.s]+p.f)===pitch;
 if(noteOK&&whereOK){
  const name=A.spell(c.t.id,c.root)[i];round.done.push({...p,name,degree:c.t.d[i]});round.i++;round.selected=null;round.note=null;round.hint=null;
  round.msg='Correct — '+c.t.d[i]+' is '+name+' at '+place(c,p)+'.';round.kind='ok';A.answer(true);A.play(c.m[p.s]+p.f);
  if(round.i===c.t.iv.length)finish(c);
 }else{
  round.errors++;A.answer(false);round.kind='bad';
  round.msg=pitchOK&&prev&&p.s===prev.s&&!whereOK?'That pitch is right. Find it on another string for this challenge.':whereOK?'Right string and fret. Try naming the note again.':noteOK?'The note name is right, but not that fret/string. Find another location.':'Not quite. Count the semitones from the root using the rule above, then check the position and name.';
 }
 render(c);
}
function hint(c){
 if(round.finished)return;const list=options(c,round.i,round.done.at(-1));if(!list.length)return;
 round.hints++;round.hint=list[0];round.msg='Hint: degree '+c.t.d[round.i]+' is '+A.spell(c.t.id,c.root)[round.i]+'; try '+place(c,list[0])+'.';round.kind='hint';render(c);
}
function board(c){
 const rows=[...c.m.keys()];if(!A.flip())rows.reverse();
 const frets=[...Array(c.max+1).keys()];if(A.lefty())frets.reverse();
 const labels=A.flat()?FL:SH,active=round.selected;
 return '<div class="sb-boardscroll" tabindex="0" aria-label="Fretboard, scroll for more frets"><div class="sb-board" style="--frets:'+frets.length+'"><div class="sb-axis">String</div>'+frets.map(f=>'<div class="sb-axis'+(f===0?' sb-open':'')+'">'+(f===0?'0':f)+'</div>').join('')+
 rows.map(s=>'<div class="sb-string">'+(c.m.length-s)+'<b>'+labels[pc(c.m[s])]+'</b></div>'+frets.map(f=>{
  const selected=active&&active.s===s&&active.f===f,solved=round.done.find(d=>d.s===s&&d.f===f),suggested=round.hint&&round.hint.s===s&&round.hint.f===f;
  const visible=prefs.mode==='guided'?labels[pc(c.m[s]+f)]:'',content=solved?solved.degree:visible;
  return '<button type="button" class="sb-fret'+(f===0?' sb-open':'')+(solved?' solved':'')+(suggested?' suggested':'')+'" data-sb-s="'+s+'" data-sb-f="'+f+'" aria-label="'+esc(place(c,{s,f})+(visible?' · '+visible:'')+(solved?' · completed degree '+solved.degree:''))+'" aria-pressed="'+!!selected+'" '+(round.finished?'disabled':'')+'><span>'+esc(content||'')+'</span></button>';
 }).join('')).join('')+'</div></div>';
}
function render(c=cfg()){
 if(!host)return;
 const scroll=host.querySelector('.sb-boardscroll')?.scrollLeft||0,focused=host.contains(document.activeElement)?document.activeElement:null,focusAttrs=focused?['id','data-sb-s','data-sb-f','data-sb-note','data-sb-mode','data-sb-action'].map(k=>[k,focused.getAttribute(k)]).filter(([k,v])=>v!==null&&v!==''):[],t=c.t,done=round.done,prev=done.at(-1),pitch=target(c,round.i),list=round.finished?[]:options(c,round.i,prev),cross=!!(prev&&list.length&&list.every(p=>p.s!==prev.s)&&prefs.cross),stats=status(c),name=A.rootName(t.id,c.root),notes=A.spell(t.id,c.root),missing=t.iv.map((iv,i)=>allPositions(c,target(c,i)).length?null:t.d[i]).filter(Boolean);
 const gaps=t.iv.slice(1).map((iv,i)=>iv-t.iv[i]),step=t.k==='s'?gaps.concat(12-t.iv.at(-1)).map(stepName).join(' – '):gaps.join(' – ')+' semitones between chord tones';
 const pcButtons=SH.map((n,i)=>'<button type="button" data-sb-note="'+i+'" aria-pressed="'+(round.note===i)+'" '+(!round.selected||round.finished?'disabled':'')+'>'+esc(n)+(FL[i]!==n?'<small>'+esc(FL[i])+'</small>':'')+'</button>').join('');
 host.innerHTML='<div class="sb-shell"><div class="sb-settings"><div class="sb-field"><label for="sb-type">Build</label><select id="sb-type">'+[['s','Scales'],['c','Chords']].map(([k,l])=>'<optgroup label="'+l+'">'+A.types.filter(x=>x.k===k).map(x=>'<option value="'+x.id+'"'+(x.id===t.id?' selected':'')+'>'+esc(x.sh)+'</option>').join('')+'</optgroup>').join('')+'</select></div><div class="sb-field"><label for="sb-root">Root</label><select id="sb-root">'+SH.map((_,i)=>'<option value="'+i+'"'+(i===c.root?' selected':'')+'>'+esc(A.rootName(t.id,i))+'</option>').join('')+'</select></div><div class="sb-field"><label for="sb-tuning">Tuning</label><select id="sb-tuning">'+c.choices.map(x=>'<option value="'+x.id+'"'+(x.id===c.tune.id?' selected':'')+'>'+esc(x.n)+'</option>').join('')+'</select></div></div>'+
 '<div class="sb-modes"><div class="seg" role="group" aria-label="Difficulty"><button data-sb-mode="guided" aria-pressed="'+(prefs.mode==='guided')+'">Guided · notes shown</button><button data-sb-mode="recall" aria-pressed="'+(prefs.mode==='recall')+'">Recall · blank neck</button></div><label class="sb-cross"><input type="checkbox" id="sb-cross" '+(prefs.cross?'checked':'')+'> Switch strings when possible</label></div>'+
 '<section class="sb-rule"><div class="sb-rulehead"><div><small>Interval rule</small><h3>'+esc(name+' '+t.n)+'</h3></div><button class="chip" data-sb-action="restart">Restart</button></div><div class="sb-degrees">'+t.d.map((degree,i)=>'<div class="sb-degree'+(i<round.i?' complete':i===round.i?' current':'')+'"><b>'+esc(degree)+'</b><small>'+(i<round.i?esc(notes[i]):i===0?esc(name):'+'+t.iv[i]+' st')+'</small></div>').join('')+'</div><p><strong>'+(t.k==='s'?'Step pattern':'Chord intervals')+':</strong> '+esc(step)+'</p><p class="sb-muted">'+(t.k==='s'?'W = 2 semitones · H = 1 · the last step returns to the octave.':'Degrees are measured from the root. Find each chord tone; this is not a simultaneous chord fingering.')+' One semitone = one fret.</p><div class="sb-progress"><div class="sb-track" role="progressbar" aria-label="Completed degrees" aria-valuemin="0" aria-valuemax="'+t.iv.length+'" aria-valuenow="'+round.i+'"><i style="width:'+(round.i/t.iv.length*100)+'%"></i></div><span>'+round.i+'/'+t.iv.length+' degrees</span></div></section>'+
 (missing.length?'<div class="sb-message bad">Degrees '+esc(missing.join(', '))+' cannot be reached with these frets and tuning. Change the root, tuning or fret range in Settings.</div>':
 '<section class="sb-task"><div class="sb-taskhead"><div><small>'+ (round.finished?'Round complete': 'Degree '+(round.i+1)+' of '+t.iv.length)+'</small><h3>'+ (round.finished?'You built '+esc(name+' '+t.n)+'!':'Find degree '+esc(t.d[round.i]))+'</h3></div><span class="sb-muted">Frets 0–'+c.max+'</span></div><p class="sb-instruction">'+(round.finished?'Review your route below.':round.i===0?'Find the root '+esc(name)+' on any string.':cross?'Find this pitch on a different string from your last note.':'Find this pitch on any string.')+' '+(!round.finished?'Any octave counts.':'')+'</p>'+board(c)+
 (!round.finished?'<div class="sb-answer"><div class="sb-answerhead"><strong>1. Choose a string and fret</strong><span>'+ (round.selected?esc(place(c,round.selected)):'Tap the neck above')+'</span></div><div class="sb-answerhead"><strong>2. Name the note</strong><span>'+(!round.selected?'Select a fret first':'Choose its pitch name')+'</span></div><div class="sb-notes" role="group" aria-label="Note name">'+pcButtons+'</div><div class="sb-actions"><button class="btn primary" data-sb-action="check" '+(!round.selected||round.note===null?'disabled':'')+'>Check degree</button><button class="btn" data-sb-action="hint">Hint</button></div></div>':'<div class="sb-review"><strong>Your note route</strong><div>'+done.map(p=>'<span><b>'+esc(p.degree+' · '+p.name)+'</b><small>'+esc(place(c,p))+'</small></span>').join('')+'</div><p>'+ (round.errors||round.hints?round.errors+' incorrect checks · '+round.hints+' hints': 'Perfect round — no mistakes or hints.')+'</p><div class="sb-actions"><button class="btn primary" data-sb-action="'+(prefs.mode==='guided'?'recall':'restart')+'">'+(prefs.mode==='guided'?'Try blank neck':'Build again')+'</button><button class="btn" data-sb-action="hear">▶ Hear formula</button></div></div>')+
 '<p class="sb-message '+esc(round.kind)+'" role="status" aria-live="polite">'+esc(round.msg||'')+'</p></section>')+
 '<div class="sb-mastery"><div><strong>'+(stats.mastered?'Mastered':'Recall mastery')+'</strong><small>3 consecutive flawless Recall rounds for this root, formula, tuning and fret range.</small></div><div class="sb-mastery-dots" aria-label="'+stats.streak+' of 3 clean rounds">'+[1,2,3].map(i=>'<i class="'+(i<=stats.streak?'on':'')+'"></i>').join('')+'</div></div></div>';
 const b=host.querySelector('.sb-boardscroll');if(b)b.scrollLeft=scroll;
 if(focusAttrs.length){const sel=focusAttrs.map(([k,v])=>'['+k+'="'+CSS.escape(v)+'"]').join('');const el=host.querySelector(sel);if(el&&!el.disabled)el.focus({preventScroll:true})}
}
function mount(){
 if(!A)return;const c=cfg();if(!round||round.signature!==c.signature)reset(c);else render(c);
}
function init(api){
 A=api;host=document.getElementById('studio-builder');
 host.addEventListener('change',e=>{
  const id=e.target.id,c=cfg();if(id==='sb-type')prefs.type=e.target.value;else if(id==='sb-root')prefs.root=+e.target.value;else if(id==='sb-tuning')prefs.tunings[c.instrument]=e.target.value;else if(id==='sb-cross')prefs.cross=e.target.checked;else return;save();reset();
 });
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const c=cfg();
  if(b.dataset.sbMode){if(prefs.mode!==b.dataset.sbMode){prefs.mode=b.dataset.sbMode;save();reset()}return}
  if(b.dataset.sbS!==undefined){round.selected={s:+b.dataset.sbS,f:+b.dataset.sbF};round.note=null;round.msg='';round.kind='';render(c);return}
  if(b.dataset.sbNote!==undefined){round.note=+b.dataset.sbNote;render(c);return}
  const act=b.dataset.sbAction;
  if(act==='check')check(c);else if(act==='hint')hint(c);else if(act==='restart')reset(c);else if(act==='recall'){prefs.mode='recall';save();reset()}else if(act==='hear')A.sequence(toneSequence(c));
 });
}
function toneSequence(c){return c.t.iv.map(iv=>48+c.root+iv).concat(c.t.k==='s'?[60+c.root]:[])}
function backup(){return JSON.parse(JSON.stringify(prefs))}
function restore(d){prefs=clean(d);save();round=null}
return {init,mount,backup,restore};
})();
