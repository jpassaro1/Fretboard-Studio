/* Chord Tone Navigator — tonal context and active recall. */
window.StudioChordNav=(()=>{
'use strict';
const KEY='fbstudio-beta-chord-nav-v1',pc=n=>((n%12)+12)%12;
const SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MODES={ion:{offsets:[0,2,4,5,7,9,11],roman:['I','ii','iii','IV','V','vi','vii°'],degrees:['1','2','3','4','5','6','7']},aeo:{offsets:[0,2,3,5,7,8,10],roman:['i','ii°','III','iv','v','VI','VII'],degrees:['1','2','♭3','4','5','♭6','♭7']}};
const REGIONS=[[0,5],[5,9],[9,12],[12,17],[0,12],[0,17]];
const PROGS={ion:[[0,3,4,0],[0,4,5,3],[1,4,0]],aeo:[[0,3,4,0],[0,5,2,6],[1,4,0]]};
const natural=['C','D','E','F','G','A','B'],natpc=[0,2,4,5,7,9,11];
function spellScale(root,mode){
 // Match the trainer's conventional tonic spelling, then use each letter once.
 const tonic=(mode==='aeo'?['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']:['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'])[root];
 const start=natural.indexOf(tonic[0]);return MODES[mode].offsets.map((iv,j)=>{const k=(start+j)%7,delta=pc(root+iv-natpc[k]);return natural[k]+({0:'',1:'♯',2:'♯♯',11:'♭',10:'♭♭'}[delta]||'')});
}
function harmony(root,mode){
 const {offsets,roman,degrees}=MODES[mode],names=spellScale(root,mode),scale=offsets.map((iv,i)=>({pc:pc(root+iv),name:names[i],degree:degrees[i]}));
 const chords=scale.map((tonic,i)=>{
  const tones=[i,(i+2)%7,(i+4)%7].map(j=>scale[j]),third=pc(tones[1].pc-tonic.pc),fifth=pc(tones[2].pc-tonic.pc);
  const quality=fifth===6?'diminished':third===3?'minor':'major',labels=['1',third===3?'♭3':'3',fifth===6?'♭5':'5'];
  return {index:i,roman:roman[i],name:tonic.name+(quality==='diminished'?'dim':quality==='minor'?'m':''),quality,tones:tones.map((t,j)=>({...t,role:labels[j]}))};
 });return {scale,chords};
}
const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(999999,n):0;
function clean(x){x=x&&typeof x==='object'?x:{};return {root:Number.isInteger(x.root)&&x.root>=0&&x.root<12?x.root:9,mode:x.mode==='aeo'?'aeo':'ion',region:Number.isInteger(x.region)&&REGIONS[x.region]?x.region:0,display:['explore','guided','recall'].includes(x.display)?x.display:'explore',progression:Number.isInteger(x.progression)&&x.progression>=0&&x.progression<3?x.progression:0,tunings:Object.fromEntries(Object.entries(x.tunings||{}).filter(([k,v])=>['gtr','uke','bari'].includes(k)&&typeof v==='string'&&/^[a-z0-9]{1,20}$/.test(v))),answers:count(x.answers),correct:Math.min(count(x.correct),count(x.answers))}}
let prefs;try{prefs=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){prefs=clean(null)}
let A,host,active=0,previous=null,step=0,solved=[],target=0,msg='',kind='',signature='',sessionN=0,sessionOK=0,hint=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
function cfg(){
 const instrument=A.inst(),choices=A.tunings(),tune=choices.find(t=>t.id===(prefs.tunings[instrument]||A.tuner()))||choices[0],m=tune.m.slice(),[from,to]=REGIONS[prefs.region];
 const h=harmony(prefs.root,prefs.mode);
 return {instrument,choices,tune,m,from,to,...h,progression:PROGS[prefs.mode][prefs.progression],signature:[instrument,tune.id,prefs.root,prefs.mode,prefs.region,prefs.display,prefs.progression].join('|')};
}
function positions(c,want){const out=[];for(let s=0;s<c.m.length;s++)for(let f=c.from;f<=c.to;f++)if(pc(c.m[s]+f)===want)out.push({s,f});return out}
function goals(c){return c.chords[active].tones.filter(t=>positions(c,t.pc).length)}
function clearRound(){solved=[];target=0;msg='';kind='';hint=false}
function reset(c){active=c.progression[0];step=0;previous=null;sessionN=0;sessionOK=0;clearRound();signature=c.signature}
function select(c,index,newStep){if(index!==active)previous=active;active=index;step=newStep;clearRound();render(c)}
function next(c){const n=(step+1)%c.progression.length;select(c,c.progression[n],n)}
const isQuiz=()=>prefs.display!=='explore';
function check(c,s,f){
 if(!Number.isInteger(s)||s<0||s>=c.m.length||!Number.isInteger(f)||f<c.from||f>c.to)return;
 const midi=c.m[s]+f,n=pc(midi);A.play(midi);
 const tones=c.chords[active].tones,found=tones.find(t=>t.pc===n),scale=c.scale.find(t=>t.pc===n);
 if(!isQuiz()){msg=(found?found.name+' · chord '+(found.role==='1'?'root':found.role):scale?scale.name+' · key degree '+scale.degree+' (not in this chord)':(A.flat()?FL:SH)[n]+' · outside this key');kind=found?'ok':'';render(c);return}
 const all=goals(c),goal=all[target];if(!goal)return;
 const ok=n===goal.pc;sessionN++;prefs.answers++;if(ok){sessionOK++;prefs.correct++}save();A.answer(ok);
 if(ok){solved.push({s,f,pc:n});target++;msg=goal.name+' — correct! '+(target===all.length?'Chord tones found. Move to the next chord.':'Find the next chord tone.');kind='ok';hint=false}
 else{msg=(scale?.name||(A.flat()?FL:SH)[n])+' is '+(found?'another chord tone':scale?'in the key, but not a chord tone':'outside this key')+'. Try the requested degree again.';kind='bad';hint=false}
 render(c);
}
function role(t){return t.role==='1'?'root':t.role.includes('3')?'third':'fifth'}
function mini(t){return '<span class="cn-tone '+(t.role==='1'?'cn-root':'cn-chord')+'"><b>'+esc(t.name)+'</b><small>'+esc(t.role)+'</small></span>'}
function board(c){
 const chord=c.chords[active],all=goals(c),goal=all[target],frets=Array.from({length:c.to-c.from+1},(_,i)=>c.from+i),rows=c.m.map((_,i)=>i);
 if(A.lefty())frets.reverse();if(!A.flip())rows.reverse();
 const labels=A.flat()?FL:SH;
 let h='<div class="sb-boardscroll cn-boardscroll" tabindex="0" aria-label="Scrollable fretboard"><div class="sb-board cn-board" style="--frets:'+frets.length+'"><div class="sb-axis">String</div>'+frets.map(f=>'<div class="sb-axis">'+(f||'Open')+'</div>').join('');
 for(const s of rows){
  h+='<div class="sb-string"><small>'+(c.m.length-s)+'</small><b>'+esc(labels[pc(c.m[s])])+'</b></div>';
  for(const f of frets){
   const n=pc(c.m[s]+f),ct=chord.tones.find(t=>t.pc===n),sc=c.scale.find(t=>t.pc===n),done=solved.some(p=>p.s===s&&p.f===f),reveal=hint&&goal&&n===goal.pc,show=prefs.display==='explore'||prefs.display==='guided'||done||reveal;
   let cls='sb-fret'+(f===0?' sb-open':'')+(done?' cn-found':'')+(reveal?' cn-hint':''),inside='';
   if(show&&(sc||prefs.display==='guided')){
    const category=prefs.display==='explore'?ct?.role==='1'?' cn-root':ct?' cn-chord':' cn-scale':done||reveal?ct?.role==='1'?' cn-root':' cn-chord':sc?' cn-neutral':' cn-outside';
    const name=sc?.name||labels[n];inside='<span class="cn-note'+category+'"><b>'+esc(name)+'</b>'+(prefs.display==='explore'&&sc?'<small>'+esc(ct?'c'+ct.role:'k'+sc.degree)+'</small>':done||reveal?'<small>'+esc(ct?.role||'')+'</small>':'')+'</span>';
   }else inside='<span></span>';
   const aria='String '+(c.m.length-s)+', '+(f?'fret '+f:'open')+(show&&sc?', '+sc.name:'')+(prefs.display==='explore'&&ct?', chord '+role(ct):'');
   h+='<button type="button" class="'+cls+'" data-cn-s="'+s+'" data-cn-f="'+f+'" aria-label="'+esc(aria)+'" '+(isQuiz()&&!goal?'disabled':'')+'>'+inside+'</button>';
  }
 }
 return h+'</div></div>';
}
function render(c=cfg()){
 const scroll=host.querySelector('.cn-boardscroll')?.scrollLeft||0,focus=document.activeElement,selector=focus&&host.contains(focus)?(focus.id?'#'+focus.id:focus.dataset.cnS!==undefined?'[data-cn-s="'+focus.dataset.cnS+'"][data-cn-f="'+focus.dataset.cnF+'"]':focus.dataset.cnChord!==undefined?'[data-cn-chord="'+focus.dataset.cnChord+'"]':focus.dataset.cnAction?'[data-cn-action="'+focus.dataset.cnAction+'"]':focus.dataset.cnMode?'[data-cn-mode="'+focus.dataset.cnMode+'"]':null):null;
 const chord=c.chords[active],all=goals(c),goal=all[target],prev=previous===null?null:c.chords[previous],shared=prev?chord.tones.filter(t=>prev.tones.some(p=>p.pc===t.pc)):[],quiz=isQuiz(),recall=prefs.display==='recall';
 const opts=(arr,sel)=>arr.map(([v,n])=>'<option value="'+esc(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+esc(n)+'</option>').join('');
 const roots=Array.from({length:12},(_,r)=>[r,spellScale(r,prefs.mode)[0]]);
 const progressionOptions=PROGS[prefs.mode].map((p,i)=>[i,p.map(x=>c.chords[x].roman).join(' – ')]);
 const keyName=c.scale[0].name+' '+(prefs.mode==='ion'?'major':'natural minor');
 host.innerHTML='<div class="sb-shell cn-shell"><section class="sb-rule"><h3>Chord Tone Navigator</h3><p>See which notes belong to the key and which ones belong to the chord sounding now. Find the root, third and fifth to turn scale knowledge into music.</p><div class="cn-settings"><div class="sb-field"><label for="cn-root">Key</label><select id="cn-root">'+opts(roots,prefs.root)+'</select></div><div class="sb-field"><label for="cn-keymode">Scale</label><select id="cn-keymode">'+opts([['ion','Major'],['aeo','Natural minor']],prefs.mode)+'</select></div><div class="sb-field"><label for="cn-region">Fret range</label><select id="cn-region">'+opts(REGIONS.map(([a,b],i)=>[i,a+'–'+b+(i===4||i===5?' · whole range':'')]),prefs.region)+'</select></div><div class="sb-field"><label for="cn-tuning">Tuning</label><select id="cn-tuning">'+opts(c.choices.map(t=>[t.id,t.n]),c.tune.id)+'</select></div></div><div class="cn-keynotes"><strong>'+esc(keyName)+'</strong><div>'+c.scale.map(t=>'<span><small>'+esc(t.degree)+'</small><b>'+esc(t.name)+'</b></span>').join('')+'</div></div><div class="seg cn-modes" role="group" aria-label="Practice mode">'+[['explore','Explore'],['guided','Guided quiz'],['recall','Blank neck']].map(([v,n])=>'<button data-cn-mode="'+v+'" aria-pressed="'+(prefs.display===v)+'">'+n+'</button>').join('')+'</div></section>'+
 '<section class="sb-rule"><div class="cn-heading"><h3>Choose a chord</h3><span class="sb-muted">Diatonic triads</span></div><div class="cn-chords" role="group" aria-label="Key chords">'+c.chords.map((x,i)=>'<button data-cn-chord="'+i+'" aria-pressed="'+(i===active)+'"><small>'+esc(x.roman)+'</small><b>'+esc(x.name)+'</b></button>').join('')+'</div><div class="cn-progression"><div class="sb-field"><label for="cn-progression">Practice progression</label><select id="cn-progression">'+opts(progressionOptions,prefs.progression)+'</select></div><div class="cn-steps">'+c.progression.map((x,i)=>'<button data-cn-step="'+i+'" aria-pressed="'+(i===step)+'">'+esc(c.chords[x].name)+'</button>').join('')+'</div><button class="btn" data-cn-action="next">Next chord →</button></div></section>'+
 '<section class="sb-task"><div class="cn-heading"><div><small class="sb-muted">'+esc(chord.roman)+' · '+esc(chord.quality)+' triad</small><h3>'+esc(chord.name)+'</h3></div><button class="btn" data-cn-action="hear">▶ Hear chord</button></div><div class="cn-tones">'+chord.tones.map(t=>recall?'<span class="cn-tone '+(t.role==='1'?'cn-root':'cn-chord')+'"><b>'+esc(t.role)+'</b><small>'+esc(role(t))+'</small></span>':mini(t)).join('')+'</div><p class="sb-muted">Chord formula: '+esc(chord.tones.map(t=>t.role).join(' – '))+' · Stack every other scale note.</p>'+(prev?'<p class="cn-shared"><strong>'+esc(prev.name)+' → '+esc(chord.name)+':</strong> '+(shared.length?(recall?shared.length+' shared chord tone'+(shared.length===1?'':'s'):'shared tones '+esc(shared.map(t=>t.name).join(', ')))+' — try keeping one ringing as you change.':'No shared chord tones — find the nearest new chord tone.')+'</p>':'')+
 (quiz?'<div class="cn-question"><strong>'+(goal?'Find the '+esc(role(goal))+' ('+esc(goal.role)+')'+(recall?'':' · '+esc(goal.name)):'Chord complete!')+'</strong><small>'+target+' / '+all.length+' tones found · '+(goal?'Tap any matching fret in this range':'Try another chord or the next progression chord')+'</small></div>':'<p class="sb-muted">Tap any fret to hear the note and see how it relates to the chord. Prefix c = chord degree; k = key degree.</p>')+
 board(c)+(prefs.display==='explore'?'<div class="cn-legend"><span><i class="cn-root"></i> Root</span><span><i class="cn-chord"></i> Chord tones</span><span><i class="cn-scale"></i> Other scale notes</span></div>':quiz?'<div class="cn-quizactions"><button class="btn" data-cn-action="hint" '+(!goal?'disabled':'')+'>Show hint</button><button class="btn" data-cn-action="reset">Retry chord</button>'+(!goal?'<button class="btn primary" data-cn-action="next">Next chord →</button>':'')+'</div>':'')+'<p role="status" aria-live="polite" class="sb-message '+esc(kind)+'">'+esc(msg)+'</p></section>'+
 '<div class="sb-mastery"><div><strong>Practice accuracy</strong><small>'+sessionOK+' / '+sessionN+' correct this session · '+prefs.correct+' / '+prefs.answers+' lifetime</small></div><b>'+ (prefs.answers?Math.round(prefs.correct/prefs.answers*100)+'%':'—')+'</b></div></div>';
 const scroller=host.querySelector('.cn-boardscroll');if(scroller)scroller.scrollLeft=scroll;
 if(selector){const el=host.querySelector(selector);if(el&&!el.disabled)el.focus({preventScroll:true})}
}
function hear(c){const root=c.chords[active].tones[0].pc,start=48+pc(root-48),m=c.chords[active].tones.map(t=>start+pc(t.pc-root));A.strum(m)}
function mount(){if(!A||!host)return;const c=cfg();if(signature!==c.signature)reset(c);render(c)}
function init(api){
 A=api;host=document.getElementById('studio-chordnav');if(!host)return;
 host.addEventListener('change',e=>{const id=e.target.id,v=e.target.value,c=cfg();if(id==='cn-root')prefs.root=+v;else if(id==='cn-keymode')prefs.mode=v;else if(id==='cn-region')prefs.region=+v;else if(id==='cn-tuning')prefs.tunings[c.instrument]=v;else if(id==='cn-progression')prefs.progression=+v;else return;prefs=clean(prefs);save();reset(cfg());render()});
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const c=cfg(),d=b.dataset;
  if(d.cnS!==undefined){check(c,+d.cnS,+d.cnF);return}
  if(d.cnMode){if(prefs.display!==d.cnMode){prefs.display=d.cnMode;save();signature=cfg().signature;clearRound();render()}return}
  if(d.cnChord!==undefined){const n=+d.cnChord;select(c,n,c.progression.indexOf(n));return}
  if(d.cnStep!==undefined){const n=+d.cnStep;select(c,c.progression[n],n);return}
  if(d.cnAction==='next')next(c);else if(d.cnAction==='reset'){clearRound();render(c)}else if(d.cnAction==='hint'){if(!goals(c)[target])return;hint=true;kind='hint';msg='Look for the marked '+role(goals(c)[target])+'.';render(c)}else if(d.cnAction==='hear')hear(c)
 });
}
return {init,mount,backup:()=>JSON.parse(JSON.stringify(prefs)),restore:x=>{prefs=clean(x);save();signature=''},harmony,positions,clean,spellScale};
})();
