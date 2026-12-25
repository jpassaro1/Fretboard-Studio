/* Studio 2.1: browser-local personalization and practice activity.
   The original trainer remains the authority for note geometry, tuning and mastery. */
window.StudioPlus=(()=>{
'use strict';
const $=id=>document.getElementById(id), KEY='fbstudio-beta-studio-v2';
const guitars=[
 ['mini','Mini Martin','Compact acoustic','rosewood','dots','#c4a06e'],
 ['lespaul','Les Paul Studio','Gibson · single-cut electric','ebony','trapezoid','#942d32'],
 ['tele','Mahogany Telecaster','Natural mahogany electric','maple','dots','#aa683d'],
 ['martin','Martin Road Series','Sapele grand auditorium','rosewood','dots','#b67c4a'],
 ['prs','PRS T60E','Acoustic · bird-inspired markers','ebony','birds','#cbad76'],
 ['hummingbird','Epiphone Hummingbird','Black dreadnought','rosewood','diamond','#9d9b91'],
 ['strat','Fender Stratocaster','Player II HSS · Ocean Turquoise','rosewood','dots','#167f89']
].map(([id,name,detail,wood,inlay,accent])=>({id,name,detail,wood,inlay,accent}));
const generic={id:'generic',name:'Standard guitar',detail:'Six-string guitar',wood:'rosewood',inlay:'dots',accent:'#d8a45e'};
const leolani={id:'uke',name:'Leolani ukulele',detail:'Four strings · reddish-brown finish',wood:'rosewood',inlay:'dots',accent:'#a34530'};
const profile=id=>id==='uke'?leolani:guitars.find(g=>g.id===id)||generic;
const woods={rosewood:['#59392b','#452a1e','#2d1b13','#e5d6b8'],ebony:['#36312f','#242222','#171616','#e9e0d2'],maple:['#d8b481','#c4a16d','#a67c4b','#513b26']};
const inlays=['dots','trapezoid','birds','diamond'];
const defaults=['name','map:scale','tuner','metro'];
let A=null,prefs;
const known=id=>id==='generic'||guitars.some(g=>g.id===id);
const validKeys=['today','name','find','steps','read','tempo','chords','games','games:navigator','games:octaves','games:dexterity','lessons','rules','theory','key','guitar','solos','tabs','tuner','metro','guide',...['notes','short','scale','shapes','build','caged','triads','keys','progress'].map(v=>'map:'+v)];
const key=(m,v)=>m==='map'?'map:'+(v||'scale'):m;
const parts=k=>String(k).split(':');
function clean(x){
 x=x&&typeof x==='object'?x:{};const skins={},log={};
 for(const id of ['generic',...guitars.map(g=>g.id)]){
  const s=x.skins?.[id]||(id==='strat'?x.skins?.jaguar:null),g=profile(id);if(s&&typeof s==='object')skins[id]={wood:Object.hasOwn(woods,s.wood)?s.wood:g.wood,inlay:inlays.includes(s.inlay)?s.inlay:g.inlay};
 }
 for(const [day,r] of Object.entries(x.log||{}).filter(([k,v])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&v&&typeof v==='object').sort(([a],[b])=>a.localeCompare(b)).slice(-370)){
  const n=Number.isSafeInteger(r.n)&&r.n>=0?Math.min(r.n,100000):0,ok=Number.isSafeInteger(r.ok)?Math.max(0,Math.min(n,r.ok)):0;log[day]={n,ok};
 }
 return {guitar:x.guitar==='jaguar'?'strat':known(x.guitar)?x.guitar:'generic',skins,pins:Array.isArray(x.pins)?[...new Set(x.pins.filter(k=>validKeys.includes(k)))].slice(0,6):defaults.slice(),goal:[10,20,30,50].includes(x.goal)?x.goal:20,log};
}
try{prefs=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){prefs=clean(null)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
function skin(isGtr=true){const id=isGtr?prefs.guitar:'generic',g=profile(id);return isGtr?(prefs.skins[id]||{wood:g.wood,inlay:g.inlay}):{wood:'rosewood',inlay:'dots'}}
function marker(x,y,kind,fill,vert,double){
 const art=kind==='trapezoid'?'<path d="M-13 -8 L13 -6 L13 6 L-13 8 Z"/>':kind==='diamond'?'<path d="M0 -9 L14 0 L0 9 L-14 0 Z"/>':kind==='birds'?'<path d="M-13 -3 Q-5 -6 0 1 Q5 -6 13 -3 L4 4 L0 2 L-4 4Z"/>':'<circle r="6.2"/>';
 return '<g transform="translate('+x+' '+y+') rotate('+(vert&&kind!=='dots'?90:0)+') scale('+(double?.68:1)+')" fill="'+fill+'" opacity=".88" aria-hidden="true">'+art+'</g>';
}
function localDay(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function today(){return prefs.log[localDay()]||{n:0,ok:0}}
function logAnswer(ok){
 const day=localDay(),r=prefs.log[day]||{n:0,ok:0};r.n++;if(ok)r.ok++;prefs.log[day]=r;
 const days=Object.keys(prefs.log).sort();for(const k of days.slice(0,Math.max(0,days.length-370)))delete prefs.log[k];save();syncGoal();
}
function goalHTML(){const d=today(),g=prefs.goal;return '<div class="studio-goal-label"><strong>Today’s goal</strong><span>'+d.n+' / '+g+' answers</span></div><div class="studio-goal-track" role="progressbar" aria-label="Daily answer goal" aria-valuemin="0" aria-valuemax="'+g+'" aria-valuenow="'+Math.min(g,d.n)+'"><i style="width:'+Math.min(100,100*d.n/g)+'%"></i></div><small class="studio-muted">'+(d.n>=g?'Daily goal reached. Nice work!':(g-d.n)+' answers to go')+'</small>'}
function syncGoal(){if(!A)return;$('studio-goal-home').innerHTML=goalHTML();const d=today();$('studio-work-goal').textContent=d.n+'/'+prefs.goal+' today'}
function activity(){
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push({name:d.toLocaleDateString(undefined,{weekday:'short'}),...(prefs.log[localDay(d)]||{n:0,ok:0}),today:i===0})}
 const n=days.reduce((a,d)=>a+d.n,0),ok=days.reduce((a,d)=>a+d.ok,0),max=Math.max(prefs.goal,...days.map(d=>d.n));
 $('studio-activity').innerHTML='<div class="studio-sectionhead"><h2>Practice this week</h2><button class="studio-textbutton" data-studio-page="settings">Edit goal</button></div><div class="studio-activity-summary"><strong>'+n+'</strong> answers <span>· '+(n?Math.round(ok/n*100)+'% correct':'no answers yet')+'</span></div><div class="studio-weekchart" aria-label="Answers over the last seven days">'+days.map(d=>'<div class="studio-day'+(d.today?' today':'')+'"><span>'+d.n+'</span><div class="studio-daytrack"><i style="height:'+Math.round(d.n/max*100)+'%"></i><b style="bottom:'+Math.round(prefs.goal/max*100)+'%"></b></div><small>'+d.name+'</small></div>').join('')+'</div>'+goalHTML()+'<p class="studio-muted studio-log-note">Activity counts begin with this update. Earlier mastery and lesson progress is preserved.</p>';
}
function activeLabel(){return A.isGtr()?profile(prefs.guitar).name:A.instId()==='uke'?leolani.name:A.instName()}
function syncGuitar(){
 if(!A)return;const g=profile(A.isGtr()?prefs.guitar:A.instId()),label=activeLabel();
 $('studio-inst').textContent=label;$('studio-work-guitar').textContent=label+' · change';
 document.body.style.setProperty('--guitar-accent',A.isGtr()||A.instId()==='uke'?g.accent:'#d8a45e');
}
function rack(){
 $('studio-active-guitar').innerHTML='<span><span class="studio-guitar-status" aria-hidden="true"></span>'+activeLabel()+'</span><small>'+(A.isGtr()||A.instId()==='uke'?'Selected for practice':'Choose an instrument to switch')+'</small>';
 $('studio-rack').innerHTML=[...guitars,leolani].map((g,i)=>{const uke=g.id==='uke',active=uke?A.instId()==='uke':A.isGtr()&&prefs.guitar===g.id;return '<button type="button" class="studio-guitar-card" data-guitar-id="'+g.id+'" aria-pressed="'+active+'" style="--rack-x:'+(uke?0:i/6*100)+'%;--instrument-accent:'+g.accent+'"><span class="studio-rack-photo'+(uke?' studio-leolani-photo':'')+'" aria-hidden="true"></span><span class="studio-guitar-card-copy"><strong>'+g.name+'</strong><small>'+g.detail+'</small></span><span class="studio-guitar-select-label">'+(active?'Selected':'Select')+'</span></button>'}).join('');
}
function selectGuitar(id,s){
 if(id==='uke'){if(!A.switchInstrument('uke'))return false;refresh();sync();A.draw();return true}
 if(!known(id))return false;
 if(!A.isGtr()&&!A.switchInstrument('gtr'))return false;
 prefs.guitar=id;if(s)prefs.skins[id]=s;save();syncGuitar();rack();A.draw();return true;
}
function available(k){const [m,v]=parts(k);return validKeys.includes(k)&&(A.isGtr()||!(m==='solos'||m==='map'&&['short','caged','triads'].includes(v)))}
function refresh(){
 if(!A)return;syncGoal();activity();rack();syncGuitar();
 $('studio-goal-setting').value=String(prefs.goal);
 const pins=prefs.pins.filter(available);$('studio-quick').innerHTML=pins.length?pins.map(k=>A.tile(...parts(k))).join(''):'<button class="chip" data-search-open>Add your favorite tools</button>';
}
function sync(){
 if(!A)return;syncGuitar();syncGoal();const k=A.currentKey(),p=prefs.pins.includes(k);
 const b=$('studio-pin');b.setAttribute('aria-pressed',String(p));b.setAttribute('aria-label',p?'Unpin current tool':'Pin current tool');b.textContent=p?'★':'☆';
}
function focus(on){document.body.dataset.focus=on?'true':'false';if(!A)return;const b=$('studio-focus');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Exit focus':'Focus';if(document.body.dataset.stage==='work')A.draw()}
function togglePin(k){
 if(!validKeys.includes(k))return false;if(prefs.pins.includes(k))prefs.pins=prefs.pins.filter(p=>p!==k);
 else if(prefs.pins.length<6)prefs.pins.push(k);else return false;save();refresh();sync();return true;
}
const synonyms={'games:dexterity':'technique fitness finger independence warm up picking spider chromatic hammer on pull off legato metronome practice tempo','games:octaves':'octave shapes same pitch unison repeated notes locate all copies fretboard pattern','games:navigator':'chord tone navigator harmony root third fifth improvisation chord progression scale degree',today:'routine workout daily',name:'note recognition memorize quiz',find:'fret locate notes',steps:'intervals half steps',read:'sheet music notation staff',tempo:'rhythm bpm time',chords:'strumming chord changes one minute',games:'ear training call response challenge',lessons:'course learn beginner music theory scale mastery song library screenshot',rules:'theory modes formulas',theory:'scale chord interval quiz',key:'song key chords',guitar:'microphone listen real instrument',solos:'lick solo loop',tabs:'tablature transcription record sheet music photo',tuner:'tune alternate tuning pitch mic',metro:'bpm timing rhythm click',guide:'help manual','map:scale':'pentatonic modes backing compare improvisation','map:short':'octaves shortcuts','map:shapes':'voicing chord diagrams tab','map:build':'chord root','map:caged':'CAGED shapes','map:triads':'inversions chord triad','map:keys':'progression chords keys','map:progress':'mastery weak spots heatmap'};
function renderSearch(message=''){
 const query=$('studio-search-input').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const rows=validKeys.filter(available).filter(k=>{const text=(A.toolInfo(...parts(k)).join(' ')+' '+(synonyms[k]||'')).toLowerCase();return query.every(t=>text.includes(t))});
 $('studio-search-hint').textContent=message||rows.length+' tools · '+prefs.pins.length+'/6 shortcuts pinned. Star a tool to keep it on your home screen.';
 $('studio-search-results').innerHTML=rows.map(k=>{const p=prefs.pins.includes(k),title=A.toolInfo(...parts(k))[0];return '<div class="studio-search-row">'+A.tile(...parts(k))+'<button class="studio-star" data-pin-key="'+k+'" aria-pressed="'+p+'" aria-label="'+(p?'Unpin ':'Pin ')+title+'">'+(p?'★':'☆')+'</button></div>'}).join('')||'<p class="studio-muted">No matching tools. Try a different term.</p>';
}
function openSearch(){const d=$('studio-search-dialog');if(d.open)return;$('studio-search-input').value='';renderSearch();d.showModal();$('studio-search-input').focus()}
function dialogSync(){
 const id=$('studio-guitar-select').value,other=['uke','bari'].includes(id),g=profile(id),s=prefs.skins[id]||g,i=guitars.findIndex(x=>x.id===id);
 $('studio-profile-name').textContent=id==='bari'?'Baritone ukulele':g.name;
 $('studio-profile-description').textContent=id==='bari'?'Four-string instrument':g.detail;
 const photo=$('studio-profile-photo');photo.hidden=i<0&&id!=='uke';photo.classList.toggle('studio-leolani-photo',id==='uke');if(i>=0)photo.style.setProperty('--rack-x',i/6*100+'%');
 $('studio-profile-note').textContent=id==='uke'?'Four-string practice with standard G–C–E–A tuning.':id==='bari'?'Four-string practice with D–G–B–E tuning.':'Visual style is customizable. Standard tuning and note positions are unchanged.';
 $('studio-skin-fields').hidden=other;$('studio-wood-select').value=s.wood;$('studio-inlay-select').value=s.inlay;
}
function openGuitar(){
 const d=$('studio-guitar-dialog'),s=$('studio-guitar-select');if(d.open)return;
 s.innerHTML='<option value="generic">Standard guitar</option>'+guitars.map(g=>'<option value="'+g.id+'">'+g.name+'</option>').join('')+'<option value="uke">Leolani ukulele</option><option value="bari">Baritone ukulele</option>';s.value=A.isGtr()?prefs.guitar:A.instId();dialogSync();d.showModal();
}
function init(adapter){
 A=adapter;
 // Preserve the approved cover photograph; the collection now uses its seven aligned photo crops.
 const old=$('studio-inst');old.outerHTML='<button class="chip studio-inst-button" id="studio-inst" data-guitar-picker aria-label="Choose your instrument"></button>';
 const top=document.querySelector('.studio-topright');
 top.insertAdjacentHTML('afterbegin','<button class="chip studio-iconbutton" data-search-open aria-label="Find and pin tools">⌕ <span>Find tools</span></button>');
 const ready=$('studio-quick').parentElement.querySelector('h2');ready.outerHTML='<div class="studio-sectionhead"><h2>Ready to play</h2><button class="studio-textbutton" data-search-open>Customize shortcuts</button></div>';
 $('studio-home-metrics').insertAdjacentHTML('beforebegin','<div id="studio-goal-home"></div>');
 const col=document.querySelector('.studio-collection');col.innerHTML='<div class="studio-sectionhead"><h2>My instruments</h2><button class="studio-textbutton" data-guitar-picker>Customize fretboard</button></div><div class="studio-active-guitar" id="studio-active-guitar"></div><div class="studio-rack" id="studio-rack" role="group" aria-label="Choose an instrument from your collection"></div><p class="studio-rack-note">Select the instrument you’re playing. Your six-string guitar mastery stays shared; ukulele mastery is tracked separately.</p>';
 $('studio-metrics').insertAdjacentHTML('beforebegin','<div id="studio-activity" class="studio-panel studio-activity"></div>');
 document.querySelector('.studio-worktop-spacer').outerHTML='<div class="studio-workactions"><button class="chip" id="studio-pin" aria-pressed="false" aria-label="Pin current tool" title="Pin current tool">☆</button><button class="chip" id="studio-focus" aria-pressed="false" title="Toggle focused practice">Focus</button><button class="chip studio-focus-settings" data-studio-page="settings" aria-label="Settings and backup" title="Settings">⚙</button></div>';
 document.querySelector('.studio-worktop').insertAdjacentHTML('afterend','<div class="studio-worksub"><button class="studio-textbutton" id="studio-work-guitar" data-guitar-picker>Choose instrument</button><button class="studio-textbutton" id="studio-fret-quick" data-studio-page="settings">Drill frets: 0–12</button><span id="studio-work-goal"></span></div>');
 $('studio-fret-section').insertAdjacentHTML('afterend','<div class="row"><span>Personal instrument</span><div><button class="chip" data-guitar-picker>Choose instrument &amp; neck style</button></div></div><div class="row"><span>Daily answer goal</span><div><select id="studio-goal-setting" aria-label="Daily answer goal"><option value="10">10 answers</option><option value="20">20 answers</option><option value="30">30 answers</option><option value="50">50 answers</option></select><p class="note">Counts submitted quiz answers from this update onward.</p></div></div>');
 document.body.insertAdjacentHTML('beforeend','<dialog id="studio-search-dialog" class="studio-dialog" aria-labelledby="studio-search-title"><div class="studio-dialog-head"><h2 id="studio-search-title">Find a tool</h2><button class="chip" data-close-dialog="studio-search-dialog" aria-label="Close search">×</button></div><label class="studio-search-input"><span aria-hidden="true">⌕</span><input id="studio-search-input" type="search" placeholder="Search notes, CAGED, tuner…" autocomplete="off" aria-label="Search tools"></label><p id="studio-search-hint" class="studio-muted" aria-live="polite"></p><div id="studio-search-results"></div></dialog><dialog id="studio-guitar-dialog" class="studio-dialog" aria-labelledby="studio-guitar-title"><div class="studio-dialog-head"><h2 id="studio-guitar-title">Your instrument</h2><button class="chip" data-close-dialog="studio-guitar-dialog" aria-label="Close instrument chooser">×</button></div><label class="studio-field">Instrument<select id="studio-guitar-select" aria-label="Choose instrument"></select></label><div class="studio-profile-preview"><div class="studio-profile-photo" id="studio-profile-photo" aria-hidden="true"></div><div><h3 id="studio-profile-name"></h3><p id="studio-profile-description"></p><p class="studio-muted" id="studio-profile-note">Visual style is customizable. Standard tuning and note positions are unchanged.</p></div></div><div id="studio-skin-fields"><label class="studio-field">Fretboard wood<select id="studio-wood-select"><option value="rosewood">Rosewood</option><option value="ebony">Ebony</option><option value="maple">Maple</option></select></label><label class="studio-field">Fret markers<select id="studio-inlay-select"><option value="dots">Dots</option><option value="trapezoid">Trapezoids</option><option value="birds">Bird-inspired</option><option value="diamond">Diamonds</option></select></label></div><button class="studio-cta studio-fullwidth" id="studio-use-guitar">Use this instrument</button></dialog>');
 document.addEventListener('click',e=>{
  const closing=e.target.closest('[data-close-dialog]');if(closing){$(closing.dataset.closeDialog).close();return}
  if(e.target.closest('[data-search-open]')){openSearch();return}
  if(e.target.closest('[data-guitar-picker]')){openGuitar();return}
  const g=e.target.closest('[data-guitar-id]');if(g){selectGuitar(g.dataset.guitarId);return}
  const p=e.target.closest('[data-pin-key]');if(p){const k=p.dataset.pinKey;const ok=togglePin(k);renderSearch(ok?'':'Six shortcuts pinned. Unpin one before adding another.');document.querySelector('[data-pin-key="'+k+'"]')?.focus();return}
  if(e.target.closest('#studio-search-dialog [data-studio-tool]'))$('studio-search-dialog').close();
 },true);
 $('studio-search-input').addEventListener('input',()=>renderSearch());
 $('studio-guitar-select').addEventListener('change',dialogSync);
 $('studio-use-guitar').addEventListener('click',()=>{const id=$('studio-guitar-select').value;if(['uke','bari'].includes(id)){if(!A.switchInstrument(id))return;refresh();sync()}else if(!selectGuitar(id,{wood:$('studio-wood-select').value,inlay:$('studio-inlay-select').value}))return;$('studio-guitar-dialog').close()});
 $('studio-goal-setting').addEventListener('change',e=>{prefs.goal=+e.target.value;save();refresh()});
 $('studio-focus').addEventListener('click',()=>focus(document.body.dataset.focus!=='true'));
 const toolbar=document.querySelector('.studio-worktop');
 if('ResizeObserver' in window){new ResizeObserver(entries=>{const h=entries[0].target.getBoundingClientRect().height;document.documentElement.style.setProperty('--studio-focus-toolbar',Math.ceil(h)+'px')}).observe(toolbar)}
 $('studio-pin').addEventListener('click',()=>{if(!togglePin(A.currentKey()))openSearch()});
 document.querySelectorAll('.studio-dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
 refresh();sync();
}
return {init,refresh,sync,focus,skin,woods,marker,logAnswer,backup:()=>prefs,restore:x=>{prefs=clean(x);save();refresh();sync()},hasDialog:()=>!!document.querySelector('dialog[open]')};
})();
