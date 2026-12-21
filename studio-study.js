/* Fretboard Studio: progressive, instrument-aware music study and local song notebook. */
(function(){
'use strict';
const KEY='fbstudio-beta-study-v1', PC=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mod=n=>(n%12+12)%12;
const seg=(root,type)=>({root,type});
const suggestions={
 muse:['Falling Down','Muse','Intro / verse: use A-centered major and minor/blues colors; compare the chord tones before choosing a scale.','A'],
 wish:['Wish You Were Here','Pink Floyd','Intro: G major pentatonic; focus on the single-note fills.','G'],
 mygirl:['My Girl','The Temptations','Intro: C major pentatonic melody; transpose its five-note idea to A during practice.','C'],
 sunshine:['Sunshine of Your Love','Cream','Intro riff: D minor pentatonic with a blues note. Start with the smaller riff, not the solo.','D'],
 zombie:['Zombie','The Cranberries','Verse: E natural minor and a repeating chord progression. Learn the roots and chord tones.','E minor'],
 letitbe:['Let It Be','The Beatles','Study the C-major family of chords; learn the progression with open shapes.','C'],
 joy:['Pride and Joy','Stevie Ray Vaughan','E-centered blues shuffle; study how the dominant seventh chords and major/minor pentatonic colors interact.','E'],
 oye:['Oye Como Va','Santana','A Dorian vamp: listen for the major sixth, F♯, over the minor tonic.','A Dorian'],
 home:['Sweet Home Alabama','Lynyrd Skynyrd','Main D–C–G chord family: explore D Mixolydian as a possible lead sound, not a definitive key analysis.','D Mixolydian'],
 smooth:['Smooth','Santana','A-minor context: compare G with G♯ over E7; learn the harmony before the solo.','A minor'],
 comfortable:['Comfortably Numb','Pink Floyd','Second solo: study B minor pentatonic phrasing before attempting bends at speed.','B minor']
};
const lesson=(id,title,segments,why,rule,play,songs)=>({id,title,segments,why,rule,play,songs});
const levels=[
 {title:'Five-note foundations',sub:'Beginner · start with the scales you want to play',lessons:[
 lesson('a-major-pent','A major pentatonic',[seg(9,'Mp')],'Pentatonic means five notes. A is your home note. The major third C♯ gives it the bright major sound.','Start with degrees 1, 2, 3, 5, 6. Compared with the major scale, leave out 4 and 7. Every fret is one semitone. Two frets make a whole step.','Find A on the open A string, then follow the highlighted path. Say each note aloud as you play.', ['muse','mygirl','wish']),
 lesson('a-minor-pent','A minor pentatonic',[seg(9,'mp')],'Same home note, different color. C is a minor third above A. The scale feels darker and is widely used in blues and rock.','Degrees 1, ♭3, 4, 5, ♭7. A flat degree means lower that major-scale degree by one semitone.','Start on A. Play slowly, listen to A–C, and return to A.', ['muse','sunshine','comfortable']),
 lesson('a-pent-compare','Major and minor colors',[seg(9,'Mp'),seg(9,'mp')],'Both scales share A and E (root and fifth). C♯ versus C is the major/minor third contrast. The other different notes add color.','Major: A B C♯ E F♯. Minor: A C D E G. Treat the two as distinct note sets; mixing them is a blues technique, not a rule that every note fits every chord.','Play each scale; listen for how changing the third changes the mood. When the harmony is A major, listen especially to C♯ as a resting note.', ['muse','joy'])
 ]},
 {title:'Seven notes and chords',sub:'Beginner → intermediate · see why chords belong together',lessons:[
 lesson('a-major','A major scale',[seg(9,'ion')],'The major scale adds D and G♯ to your major pentatonic. D is the fourth and G♯ is the leading tone that pulls toward A.','Whole, whole, half, whole, whole, whole, half (2–2–1–2–2–2–1 semitones). Use each letter once.','Play up to the octave and down; say 1–7 as you move.', ['muse','letitbe']),
 lesson('a-natural-minor','A natural minor',[seg(9,'aeo')],'Add B and F to A minor pentatonic. The natural minor sound is defined by ♭3, ♭6 and ♭7.','Whole–half–whole–whole–half–whole–whole. A natural minor has the same notes as C major but A is home.','Listen for F and G; contrast C♯ from A major with C in minor.', ['zombie']),
 lesson('triads','Major and minor triads',[seg(9,'maj'),seg(9,'min')],'A chord is notes sounding together; an arpeggio plays them separately. A major contains A C♯ E; A minor contains A C E.','Major = 1–3–5 (4 then 3 semitones). Minor = 1–♭3–5 (3 then 4). Change only the third to change quality.','Play each chord-tone arpeggio, then hear its notes together with Hear chord.', ['muse','letitbe']),
 lesson('major-diatonic','Chords inside A major',[seg(9,'maj'),seg(2,'maj'),seg(4,'maj'),seg(6,'min')],'A major gets its chords by stacking every other scale note. I, IV, V and vi make an especially useful family. A, D, E and F♯m all use only notes from A major.','The major-key triad pattern is I major, ii minor, iii minor, IV major, V major, vi minor, vii° diminished. I feels like home; V pulls back toward I.','Play the chord tones of I, IV, V and vi, not just the roots. Identify the third of each chord.', ['letitbe','muse']),
 lesson('relative-minor','Relative major and minor',[seg(0,'ion'),seg(9,'aeo')],'C major and A natural minor contain the same seven pitches, but a different home note. That is why a riff alone can suggest several keys.','Find the sixth degree of a major scale to locate its relative minor. A new tonal center changes the role of every note.','Play C-to-C and A-to-A. Hear which note feels like the point of rest.', ['zombie','letitbe'])
 ]},
 {title:'Blues and rock harmony',sub:'Intermediate · turn the scale into musical choices',lessons:[
 lesson('a-blues','A blues scale',[seg(9,'bl')],'Add E♭ to A minor pentatonic. The blue note is a colorful passing tone between D and E.','1–♭3–4–♭5–5–♭7. The ♭5 is one fret below the perfect fifth, not necessarily a safe note to sustain.','Play D–E♭–E slowly. Hear the tension move toward E.', ['sunshine','joy','muse']),
 lesson('dominant7','Dominant seventh chords',[seg(9,'7'),seg(2,'7'),seg(4,'7')],'A7 contains A C♯ E G. C♯ is the major third and G is the minor seventh; their interval creates tension.','Dominant seventh = 1–3–5–♭7. In a blues, I7, IV7, V7 can all appear. In ordinary major harmony V7 points back to I.','Arpeggiate A7, D7 and E7. Focus on thirds and sevenths as each chord changes.', ['joy','muse']),
 lesson('chord-sevenths','Major and minor sevenths',[seg(9,'maj7'),seg(9,'m7'),seg(9,'7')],'Amaj7 has G♯; Am7 and A7 have G. Am7 uses C, while A7 uses C♯. Compare their distinct tension and color.','Major 7 = 1–3–5–7; minor 7 = 1–♭3–5–♭7; dominant 7 = 1–3–5–♭7.','Play all three arpeggios and listen for only the changed notes.', ['muse','oye'])
 ]},
 {title:'Modes and musical choices',sub:'Intermediate · extend your vocabulary',lessons:[
 lesson('a-dorian','A Dorian',[seg(9,'dor')],'Dorian is minor with a brighter natural sixth, F♯ rather than F. A minor pentatonic is contained inside it.','1–2–♭3–4–5–6–♭7. It shares pitches with G major, but A is home.','Play F♯ and return to E or A; listen to the lift in the minor sound.', ['oye']),
 lesson('a-mixolydian','A Mixolydian',[seg(9,'mix')],'Mixolydian sounds major with a lowered seventh. It includes all the notes of A7 and A major pentatonic.','1–2–3–4–5–6–♭7. G replaces G♯ from A major.','Hear G against A7. Compare the G♯ of A major with G.', ['home','joy','muse']),
 lesson('a-harmonic-minor','A harmonic minor',[seg(9,'hm')],'The raised seventh G♯ creates a strong pull toward A, while C and F remain minor-scale colors.','1–2–♭3–4–5–♭6–7. There is a three-semitone leap from F to G♯. E7 has G♯, which can resolve to A.','Play F–G♯–A slowly; then compare the natural-minor seventh G.', ['smooth']),
 lesson('transport','Move the scale to a new key',[seg(4,'mp'),seg(7,'Mp')],'Scale formulas do not change when the root changes. You are learning notes and intervals, not one memorized pattern.','E minor pentatonic: E G A B D. G major pentatonic: G A B D E. Same notes; different home tones.','Find the new root and use your first-position knowledge to play the formulas from memory.', ['wish','zombie','comfortable'])
 ]}
];
const all=levels.flatMap((l,i)=>l.lessons.map(o=>({...o,level:i}))), getLesson=id=>all.find(l=>l.id===id);
const seed=()=>({practicePlan:'',id:'muse-falling-down',title:'Falling Down',artist:'Muse',starter:'muse',notes:'My focus: A major and minor pentatonic. Add the tab excerpts I am learning.',excerpts:[]});
let state={v:1,tracks:{},songs:[seed()]};
function cleaned(x){
 const ret={v:1,tracks:{},songs:[]};if(!x||typeof x!=='object')return ret;
 for(const inst of ['gtr','uke','bari']){
  const a=x.tracks?.[inst];if(!a||typeof a!=='object')continue;
  ret.tracks[inst]={cur:getLesson(a.cur)?a.cur:all[0].id,records:{}};
  for(const l of all){const r=a.records?.[l.id];if(r&&typeof r==='object'){
    const passes=Math.max(0,Math.min(2,Math.floor(+r.passes||0))),attempts=Math.max(0,Math.min(100000,Math.floor(+r.attempts||0)));
    ret.tracks[inst].records[l.id]={guided:!!r.guided,passes,attempts,mastered:passes===2&&typeof r.mastered==='string'?r.mastered.slice(0,40):null};
  }}
 }
 const str=(s,n)=>String(typeof s==='string'?s:'').slice(0,n);
 if(Array.isArray(x.songs))ret.songs=x.songs.slice(0,200).filter(s=>s&&typeof s.id==='string'&&typeof s.title==='string'&&s.title.trim()).map(s=>({id:str(s.id,80),title:str(s.title,120),artist:str(s.artist,120),starter:s.starter==='muse'?'muse':null,notes:str(s.notes,8000),practicePlan:str(s.practicePlan,16000),excerpts:(Array.isArray(s.excerpts)?s.excerpts:[]).slice(0,50).filter(e=>e&&typeof e.id==='string'&&typeof e.text==='string').map(e=>({id:str(e.id,80),label:str(e.label,120),text:str(e.text,20000),comment:str(e.comment,3000),home:typeof e.home==='string'&&/^(auto|[0-9]{1,2}:(maj|min))$/.test(e.home)?e.home:'auto',saved:str(e.saved,40),attachments:(Array.isArray(e.attachments)?e.attachments:[]).slice(0,30).filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string'&&/^[-a-z0-9]+$/i.test(f.id)).map(f=>({id:str(f.id,80),name:str(f.name,240),type:str(f.type,100),size:Math.max(0,Math.min(25*1024*1024,+f.size||0))}))}))}));
 return ret;
}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved)state=cleaned(saved)}catch(e){}
let A,view='path',lessonId=null,phase='learn',run=null,notice='',activeSong=null,draft=null,pending=null,scanToken=0,scanBusy=false,saving=false,scanMsg='',libraryPrefill='',librarySource=null,lastInstrument=null,mic=null,micNonce=0,micMessage='',demoTimers=[];
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
// The actual source files live in IndexedDB. The normal study backup is metadata/text only.
const FILE_DB='fbstudio-beta-source-files-v1',FILE_STORE='files',MAX_FILE=25*1024*1024,MAX_ATTACH=30;
let dbPromise=null, previewUrl=null;
function fileDb(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(new Error('Local file storage is not available in this browser.'));return}
  const req=indexedDB.open(FILE_DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(FILE_STORE))req.result.createObjectStore(FILE_STORE,{keyPath:'id'})};
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();dbPromise=null};resolve(db)};
  req.onerror=()=>reject(req.error||new Error('Could not open local file storage.'));
  req.onblocked=()=>reject(new Error('Close other app tabs and try saving again.'));
 }).catch(e=>{dbPromise=null;throw e});
 return dbPromise;
}
async function fileWrite(records,remove=[]){
 if(!records.length&&!remove.length)return;
 const db=await fileDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(FILE_STORE,'readwrite'),store=tx.objectStore(FILE_STORE);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('Local file storage failed.'));tx.onabort=()=>reject(tx.error||new Error('Local file storage was interrupted.'));
  try{records.forEach(r=>store.put(r));remove.forEach(id=>store.delete(id))}catch(e){try{tx.abort()}catch(_){}reject(e)}
 });
}
async function fileRead(id){
 const db=await fileDb();
 return new Promise((resolve,reject)=>{const req=db.transaction(FILE_STORE,'readonly').objectStore(FILE_STORE).get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error||new Error('Could not open the saved file.'))});
}
function fileType(f){
 if(StudioScreenshot.isPDF(f))return 'application/pdf';
 const t=String(f?.type||'').toLowerCase();
 return /^image\/(?:png|jpeg|jpg|webp|gif|avif|bmp|heic|heif|tiff)$/.test(t)?t:'';
}
function fileSize(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function attachmentsHtml(files=[],editing=false){
 if(!files.length)return '';
 return '<div class="ss-attachments"><h4>Original files</h4>'+files.map(f=>{
  const added=editing&&draft?.newFiles?.has(f.id),label=f.type==='application/pdf'?'PDF':'Image';
  return '<div class="ss-file-row"><div><strong>'+esc(f.name)+'</strong><small>'+label+' · '+fileSize(f.size)+(added?' · Ready to save':' · Library attachment')+'</small></div><div class="ss-actions">'+btn('view-file','View '+label,'','data-id="'+esc(f.id)+'"')+(editing?btn('use-file','Use for theory','','data-id="'+esc(f.id)+'"')+btn('remove-file','Remove','warn','data-id="'+esc(f.id)+'"'):'')+'</div></div>';
 }).join('')+'</div>';
}
function closePreview(){
 const el=$('ss-file-dialog');if(el){if(el.open)el.close();el.remove()}
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
}
async function showFile(id){
 const s=song(activeSong),meta=draft?.attachments?.find(f=>f.id===id)||s?.excerpts.flatMap(e=>e.attachments||[]).find(f=>f.id===id);
 if(!meta)return;
 try{
  const staged=draft?.newFiles?.get(id);
  const record=staged?{blob:staged}:await fileRead(id);
  if(!record?.blob){notice='The original file is not on this device. Edit this excerpt and reattach the PDF or image.';render();return}
  const safeType=meta.type==='application/pdf'?'application/pdf':fileType({type:meta.type});
  if(!safeType)throw new Error('This saved file type cannot be previewed.');
  closePreview();previewUrl=URL.createObjectURL(new Blob([record.blob],{type:safeType}));
  const dialog=document.createElement('dialog');dialog.id='ss-file-dialog';dialog.className='ss-file-dialog';
  dialog.innerHTML='<header><div><b>'+esc(meta.name)+'</b><small>Original '+(safeType==='application/pdf'?'PDF':'image')+' · '+fileSize(meta.size)+'</small></div><button class="ss-btn" type="button" id="ss-file-close">Close</button></header><div class="ss-file-links"><a class="ss-btn primary" href="'+esc(previewUrl)+'" target="_blank" rel="noopener">Open original</a><a class="ss-btn" href="'+esc(previewUrl)+'" download="'+esc(meta.name)+'">Download file</a></div>'+(safeType==='application/pdf'?'<iframe title="Original PDF preview" src="'+esc(previewUrl)+'"></iframe><p class="ss-muted">If the embedded preview is blank, tap Open original or Download file.</p>':'<img src="'+esc(previewUrl)+'" alt="'+esc(meta.name)+'">');
  document.body.append(dialog);dialog.querySelector('#ss-file-close').onclick=closePreview;dialog.addEventListener('cancel',e=>{e.preventDefault();closePreview()});
  dialog.showModal();
 }catch(e){notice=e?.message||'Could not open the original file.';render()}
}
function discardDraft(){readDraft();return !draft||(!draft.text.trim()&&!draft.newFiles?.size)||confirm('Leave this unsaved excerpt? Unsaved files and edits will be discarded.')}
async function saveExcerpt(s){
 if(!draft||saving||scanBusy)return;
 readDraft();
 if(!draft.text.trim()&&!draft.attachments.length){scanMsg='Attach a PDF or image, or add notes/chords first.';render();return}
 const d=draft,x={id:d.id,label:d.label.trim()||'Excerpt',text:normalizeText(d.text,d.tuning),comment:d.comment,home:d.home,saved:new Date().toISOString(),attachments:d.attachments.map(f=>({...f}))};
 const index=s.excerpts.findIndex(e=>e.id===x.id),old=index>=0?s.excerpts[index]:null;
 const records=[...d.newFiles].filter(([id])=>x.attachments.some(f=>f.id===id)).map(([id,f])=>({id,blob:f}));
 const previous=new Set((old?.attachments||[]).map(f=>f.id)),removed=[...previous].filter(id=>!x.attachments.some(f=>f.id===id));
 saving=true;scanMsg='Saving original files on this device…';render();
 try{
  await fileWrite(records);
  if(index>=0)s.excerpts[index]=x;else s.excerpts.unshift(x);
  if(!persist()){
   if(index>=0)s.excerpts[index]=old;else s.excerpts.shift();
   throw new Error('Could not save the library entry. Your selection is still here; free device storage or try again.');
  }
  if(removed.length)fileWrite([],removed).catch(()=>{});
  if(records.length&&navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
  draft=null;pending=null;scanToken++;scanBusy=false;
  notice='Saved excerpt'+(x.attachments.length?' and '+x.attachments.length+' original file'+(x.attachments.length===1?'':'s'):'')+(x.text.trim()?' with theory':'')+'.';
 }catch(e){scanMsg='Not saved: '+(e?.message||'Local file storage failed. Free up space and try again.');}
 finally{saving=false;render()}
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){notice='Storage is full or unavailable. Copy a backup before closing.';return false}}
const track=()=>state.tracks[A.instId()]||(state.tracks[A.instId()]={cur:all[0].id,records:{}});
const rec=id=>track().records[id]||(track().records[id]={guided:false,passes:0,attempts:0,mastered:null});
const next=()=>all.find(l=>!rec(l.id).mastered);
const unlocked=id=>{const i=all.findIndex(l=>l.id===id),n=next();return i>=0&&(!n||i<=all.indexOf(n))};
function count(){return A?all.filter(l=>rec(l.id).mastered).length:0}
const name=s=>A.rootName(s.type,s.root)+' '+A.type(s.type).n;
const spec=s=>{const t=A.type(s.type);return {...s,t,notes:A.spell(s.type,s.root),degrees:t.d,pcs:t.iv.map(v=>mod(s.root+v))}};
function stopDemo(){demoTimers.forEach(clearTimeout);demoTimers=[]}
function stopMic(renderUI=false){
 micNonce++;if(mic){clearInterval(mic.timer);try{mic.stream.getTracks().forEach(t=>t.stop());mic.ctx.close()}catch(e){}mic=null}
 micMessage='';if(renderUI&&view==='lesson')updateRun();
}
function pause(){stopMic();stopDemo();scanToken++;scanBusy=false;if(draft&&!saving){scanMsg='Your selected files and editable text are still here. Save the excerpt to keep them.'}}
function buildPath(s,open,maxF){
 const t=spec(s),iv=t.t.iv,steps=[...iv,12],positions=[];
 const min=Math.min(...open),max=Math.max(...open)+maxF;
 let best=null;
 for(let base=min;base<=max-12;base++){
  if(mod(base)!==s.root)continue;
  const choices=steps.map(d=>open.map((o,i)=>({s:i,f:base+d-o,m:base+d})).filter(p=>p.f>=0&&p.f<=maxF));if(choices.some(x=>!x.length))continue;
  let paths=choices[0].map(p=>({cost:p.f*.4+(base-min)*.07,seq:[p]}));
  for(let j=1;j<choices.length;j++)paths=choices[j].map(p=>paths.map(x=>({cost:x.cost+Math.abs(p.f-x.seq.at(-1).f)*.55+Math.abs(p.s-x.seq.at(-1).s)*.25+p.f*.12,seq:[...x.seq,p]})).sort((a,b)=>a.cost-b.cost)[0]);
  const candidate=paths.sort((a,b)=>a.cost-b.cost)[0];if(!best||candidate.cost<best.cost)best=candidate;
 }
 if(!best)return null;
 return best.seq.map((p,i)=>({...p,pc:mod(p.m),degree:i===iv.length?'1′':t.degrees[i],note:i===iv.length?t.notes[0]:t.notes[i],section:name(s),seg:s}));
}
function sequence(l,memory=false,variation=0){
 const open=A.open(),limit=5;let maxF=limit,paths=[];
 for(let f=limit;f<=15;f++){paths=l.segments.map(s=>buildPath(s,open,f));if(paths.every(Boolean)){maxF=f;break}}
 if(paths.some(x=>!x))return null;
 const steps=paths.flatMap(p=>{
  if(!memory||variation===0)return [...p,...p.slice(0,-1).reverse()];
  // Alternating low/high degrees prevents relying only on an ascending motor pattern.
  const inner=p.slice(0,-1),ordered=[];let lo=0,hi=inner.length-1;
  while(lo<=hi){ordered.push(inner[lo++]);if(lo<=hi)ordered.push(inner[hi--])}
  return [...ordered,p.at(-1),...ordered.slice().reverse()];
 });
 return {steps,maxF};
}
function switchView(v){stopDemo();stopMic();if(view==='library'&&v!=='library'){scanToken++;scanBusy=false}view=v;notice='';render();A.scrollTop()}
function openLesson(id){if(!unlocked(id)){notice='Master the preceding lesson to unlock practice here.';render();return}
 stopDemo();stopMic();view='lesson';lessonId=id;track().cur=id;persist();phase='learn';run=null;notice='';render();A.scrollTop()}
function startRun(memory){
 const l=getLesson(lessonId);if(!l)return;
 if(memory&&!rec(l.id).guided){notice='Play the guided notes first.';render();return}
 const q=sequence(l,memory,rec(l.id).passes);if(!q){notice='Unable to find a playable path for this instrument.';render();return}
 stopDemo();stopMic();phase=memory?'recall':'guided';run={...q,i:0,errors:0,hints:false,showHint:false,complete:false,message:memory?'Play the requested degree. You may use any octave.':'Follow the highlighted note and say its name.',wrong:false};
 render();requestAnimationFrame(()=>$('study-run')?.scrollIntoView({block:'start',behavior:'smooth'}))
}
function typeMatch(p,pc){return p.pc===mod(pc)}
function answer(pc,source){
 if(!run||run.complete||!(phase==='guided'||phase==='recall'))return;
 if(source==='screen'&&mic){stopMic()}
 const p=run.steps[run.i];
 if(!typeMatch(p,pc)){run.errors++;run.wrong=true;run.message='That was '+PC[mod(pc)]+'. '+(phase==='guided'?'Follow '+p.note+' on the highlighted fret.':'Try that degree again, or reveal a hint.');updateRun();return}
 run.i++;run.showHint=false;run.wrong=false;
 if(run.i>=run.steps.length){
  run.complete=true;stopMic();stopDemo();
  const r=rec(lessonId);
  if(phase==='guided'){r.guided=true;notice='Guided practice complete. Listen again or try from memory.'}
  else {r.attempts++;if(!run.errors&&!run.hints){r.passes=Math.min(2,r.passes+1);if(r.passes===2&&!r.mastered)r.mastered=new Date().toISOString();notice=r.mastered?'Mastered! The next lesson is unlocked.':'One clean round! Try another pattern to make it stick.'}
  else{if(!r.mastered)r.passes=0;notice='Good practice. Review the formula and repeat; mastery needs two consecutive clean rounds.'}}
  persist();render();A.refresh();return
 }
 run.message='Good! Next note.';updateRun();
}
async function startMic(){
 if(!run||run.complete)return;if(mic||micMessage==='Requesting microphone…'){stopMic(true);return}
 stopDemo();const token=++micNonce;micMessage='Requesting microphone…';updateRun();
 let ctx,stream;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable.');
  ctx=new AC();await ctx.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  if(token!==micNonce||!run||run.complete||view!=='lesson'){stream.getTracks().forEach(t=>t.stop());ctx.close();return}
  const an=ctx.createAnalyser(),src=ctx.createMediaStreamSource(stream),gain=ctx.createGain();an.fftSize=4096;gain.gain.value=0;src.connect(an);an.connect(gain);gain.connect(ctx.destination);
  const buf=new Float32Array(an.fftSize);let candidate=null,stable=0,last=null,silent=0;
  mic={stream,ctx,timer:setInterval(()=>{
   if(!mic||token!==micNonce)return;
   an.getFloatTimeDomainData(buf);const f=A.detect(buf,ctx.sampleRate);
   if(!Number.isFinite(f)||f<65||f>1400){if(++silent>=3){last=null;candidate=null;stable=0}return}
   silent=0;const v=69+12*Math.log2(f/440),m=Math.round(v);
   if(Math.abs(v-m)>.45)return;
   if(candidate===m)stable++;else{candidate=m;stable=1}
   if(stable<3||m===last)return;last=m;
   micMessage='Heard '+PC[mod(m)]+' · play the next note';answer(m,'mic');
  },90)};
  stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(token===micNonce){stopMic();micMessage='Microphone disconnected.';updateRun()}}));
  micMessage='Listening — pluck one note at a time.';updateRun();
 }catch(e){try{stream?.getTracks().forEach(t=>t.stop());ctx?.close()}catch(_){}if(token===micNonce){micMessage='Microphone unavailable or blocked. You can tap the fretboard instead.';updateRun()}}
}
function demo(s){
 stopMic();stopDemo();const l={segments:[s]},q=sequence(l,false);if(!q)return;
 q.steps.forEach((p,i)=>demoTimers.push(setTimeout(()=>{A.play(p.m);const tile=$('study-demo-'+p.pc);if(tile){tile.classList.add('playing');setTimeout(()=>tile.classList.remove('playing'),300)}},i*420)));
}
const btn=(action,label,cls='',extra='')=>'<button class="btn '+cls+'" data-ss="'+action+'" '+extra+'>'+esc(label)+'</button>';
const ug=(title,artist)=>'https://www.ultimate-guitar.com/search.php?search_type=title&value='+encodeURIComponent(artist+' '+title);
const artistLink=(title,artist)=>'<a class="btn ss-link" target="_blank" rel="noopener noreferrer" href="'+ug(title,artist)+'">Find on Ultimate Guitar</a>';
function nav(){return '<div class="ss-nav" role="group" aria-label="Learning sections">'+['path','library','legacy'].map(v=>'<button class="chip" data-ss="nav" data-v="'+v+'" aria-pressed="'+(view===v||(view==='lesson'&&v==='path'))+'">'+({path:'Learning path',library:'Song library',legacy:'Practice routines'})[v]+'</button>').join('')+'</div>'}
function pathHtml(){
 const n=next(),done=count();
 return '<section class="ss-card ss-pathhero"><div class="ss-eyebrow">Your learning path</div><h2>Learn it. Play it. Remember it.</h2><p>Start with the notes and the rules, practice with hints, then play the notes back from memory. Two clean recall rounds unlock the next lesson.</p><div class="ss-progress"><span>'+done+' of '+all.length+' mastered · '+esc(A.instName())+'</span><progress max="'+all.length+'" value="'+done+'"></progress></div>'+(n?btn('lesson',done?'Continue: '+n.title:'Start: '+n.title,'primary','data-id="'+n.id+'"'): '<p>Course complete. Revisit any lesson or study a new song.</p>')+'</section>'+
 levels.map((L,i)=>{const list=all.filter(l=>l.level===i),completed=list.filter(l=>rec(l.id).mastered).length;return '<details class="ss-level" '+((!n||n.level===i)?'open':'')+'><summary><span><strong>'+esc(L.title)+'</strong><small>'+esc(L.sub)+'</small></span><span>'+completed+'/'+list.length+'</span></summary><div class="ss-lessons">'+list.map(l=>{const r=rec(l.id),locked=!unlocked(l.id);return '<button class="ss-lessonrow" data-ss="lesson" data-id="'+l.id+'" '+(locked?'disabled title="Master the previous lesson to unlock"':'')+'><span><b>'+esc(l.title)+'</b><small>'+(r.mastered?'Mastered · revisit':locked?'Unlock after previous lesson':r.guided?r.passes+'/2 clean rounds':'Ready to learn')+'</small></span><span class="ss-state">'+(r.mastered?'✓':locked?'Locked':'Open')+'</span></button>'}).join('')+'</div></details>'}).join('')+'<div class="ss-card"><h3>Put the theory into a song</h3><p>Save music you like and connect each excerpt to the scales and chords you know.</p>'+btn('nav','Open your song library','','data-v="library"')+'</div>';
}
function intervalWords(iv){return iv.concat(12).slice(1).map((n,i)=>{const d=n-iv[i];return d===1?'H':d===2?'W':String(d)+' frets'}).join(' · ')}
function theoryCard(s,i){
 const x=spec(s);
 return '<div class="ss-theory"><div class="ss-theory-head"><h3>'+esc(name(s))+'</h3>'+btn('demo','Hear '+(x.t.k==='c'?'arpeggio':'scale'),'','data-i="'+i+'"')+(x.t.k==='c'?btn('hear-chord','Hear chord','','data-i="'+i+'"'):'')+'</div><div class="ss-tiles" aria-label="Notes and scale degrees">'+x.notes.map((n,j)=>'<div '+(j===0?'class="ss-root"':'')+' id="study-demo-'+x.pcs[j]+'"><small>'+esc(x.degrees[j])+'</small><strong>'+esc(n)+'</strong></div>').join('')+'</div><p><b>Formula:</b> '+esc(x.degrees.join(' – '))+(x.t.k==='s'?'<br><b>Steps:</b> '+esc(intervalWords(x.t.iv))+' <span class="ss-muted">(W = whole, H = half)</span>':'<br><b>Semitones from root:</b> '+x.t.iv.join(' – '))+'</p>'+btn('map','Explore on full fretboard','','data-i="'+i+'"')+'</div>'
}
function songCards(ids){
 return ids.map(id=>{const s=suggestions[id];return '<div class="ss-song-suggestion"><strong>'+esc(s[0])+' <span class="ss-muted">· '+esc(s[1])+'</span></strong><p>'+esc(s[2])+'</p><div class="ss-actions">'+artistLink(s[0],s[1])+btn('save-suggestion','Open in library','','data-id="'+id+'"')+'</div></div>'}).join('')
}
function lessonHtml(){
 const l=getLesson(lessonId)||next()||all[0],r=rec(l.id);
 const recalling=phase==='recall'&&run&&!run.complete;
 return '<div class="ss-actions">'+btn('nav','‹ Learning path','','data-v="path"')+'</div><section class="ss-card ss-lessonhead"><div class="ss-eyebrow">'+esc(levels[l.level].title)+'</div><h2>'+esc(l.title)+'</h2><div class="ss-small-progress">'+(r.mastered?'Mastered ✓':r.passes+' / 2 clean recall rounds')+'</div><div class="ss-stage"><span class="'+(phase==='learn'?'on':'')+'">1 Learn</span><span class="'+(phase==='guided'?'on':'')+'">2 Play together</span><span class="'+(phase==='recall'?'on':'')+'">3 Remember</span></div>'+(recalling?'':'<p>'+esc(l.why)+'</p><p class="ss-rule"><b>The rule</b><br>'+esc(l.rule)+'</p><p>'+esc(l.play)+'</p>')+'</section>'+
 (phase==='recall'&&!run?.complete?'<details class="ss-level ss-reference"><summary>Study reference (counts as a hint)</summary><p>'+esc(l.rule)+'</p>'+l.segments.map(theoryCard).join('')+'</details>':l.segments.map(theoryCard).join(''))+
 '<section class="ss-card" id="study-run" aria-label="Practice the lesson">'+(run?runHtml():'<h3>Your turn</h3><p>Practice slowly with the notes visible. Play on your instrument with the microphone, or tap a fret on screen.</p><div class="ss-actions">'+btn('guided','Play together','primary')+btn('recall','Play from memory','',r.guided?'':'disabled')+'</div>')+'</section>'+(recalling?'':'<section class="ss-card"><h3>Songs to try</h3><p>Use the suggested section, not necessarily the entire song. Look up a version suited to your level.</p>'+songCards(l.songs)+'</section>')
}
function boardHtml(p){
 const open=A.open(),names=A.strings(),max=run.maxF,t=spec(p.seg),show=phase==='guided'||run.showHint,noteByPc=new Map(t.pcs.map((pc,i)=>[pc,t.notes[i]])),rows=[];
 const order=[...open.keys()].reverse();
 for(const s of order){
  let cells='<span class="ss-string">'+esc(names[s])+'</span>';
  for(let f=0;f<=max;f++){const pc=mod(open[s]+f),inScale=show&&noteByPc.has(pc),target=show&&s===p.s&&f===p.f;
   cells+='<button class="ss-fret '+(inScale?'tone ':'')+(target?'target ':'')+(f===0?'open ':'')+'" data-ss="fret" data-s="'+s+'" data-f="'+f+'" aria-label="'+esc(names[s])+' string, '+(f===0?'open':'fret '+f)+'" '+(mic?'disabled':'')+'><span>'+(inScale?esc(noteByPc.get(pc)):'·')+'</span></button>'
  }rows.push(cells);
 }
 return '<div class="ss-board-scroll"><div class="ss-board" style="--frets:'+String(max+1)+'"><span></span>'+Array.from({length:max+1},(_,i)=>'<span class="ss-fretlabel">'+(i===0?'Open':i)+'</span>').join('')+rows.join('')+'</div></div>'
}
function runHtml(){
 if(run.complete){const r=rec(lessonId),memory=phase==='recall',l=getLesson(lessonId),n=next();return '<h3>'+esc(memory?(r.mastered?'Lesson mastered':'Round complete'):'Guided round complete')+'</h3><p>'+esc(notice)+'</p><p><b>'+run.steps.length+' notes played</b> · '+run.errors+' wrong attempts'+(run.hints?' · hints used':'')+'</p><div class="ss-actions">'+btn('guided','Repeat guided practice')+btn('recall',r.mastered?'Review from memory':'Play from memory','primary')+(r.mastered&&n?btn('lesson','Next: '+n.title,'','data-id="'+n.id+'"'):'')+'</div>'}
 const p=run.steps[run.i],guided=phase==='guided';
 return '<div class="ss-runhead"><h3>'+esc(guided?'Play together':'Play from memory')+'</h3><span>'+run.i+' / '+run.steps.length+'</span></div><progress max="'+run.steps.length+'" value="'+run.i+'"></progress><div class="ss-target"><small>'+esc(p.section)+'</small><strong>'+esc(guided?p.note+' · '+p.degree:'Degree '+p.degree)+'</strong><p>'+(guided||run.showHint?esc(A.strings()[p.s]+' string · '+(p.f?'fret '+p.f:'open')+' · '+p.note):'Recall the note that belongs to this degree. Any octave counts.')+'</p></div>'+boardHtml(p)+'<div class="ss-actions">'+btn('mic',mic?'Stop microphone':micMessage==='Requesting microphone…'?'Cancel mic':'Play real instrument (mic)',mic?'':'primary')+(guided?btn('hear-target','Hear this note'):btn('hint','Show a hint'))+btn('restart','Restart round')+'</div><p class="ss-status '+(run.wrong?'bad':'')+'" role="status" aria-live="polite">'+esc(run.message)+'</p><p class="ss-muted" id="ss-mic-status">'+esc(micMessage||'Tap the fretboard or enable the microphone. Single notes only; no rhythm or technique grading.')+'</p>'+ (run.maxF>A.maxF()?' <p class="ss-muted">This position needs up to fret '+run.maxF+'; your drill settings remain unchanged.</p>':'');
}
function updateRun(){const el=$('study-run');if(el&&run&&!run.complete)el.innerHTML=runHtml()}
function song(id){return state.songs.find(s=>s.id===id)}
function findSuggestion(id){const s=suggestions[id];return state.songs.find(x=>x.title.toLowerCase()===s[0].toLowerCase()&&x.artist.toLowerCase()===s[1].toLowerCase())}
function saveSuggestion(id){
 const s=suggestions[id];if(!s)return;let x=findSuggestion(id);
 if(!x){x={id:uid(),title:s[0],artist:s[1],starter:id==='muse'?'muse':null,notes:s[2],excerpts:[]};state.songs.push(x);persist()}
 activeSong=x.id;draft=null;switchView('library')
}
function museGuide(){
 return '<section class="ss-card ss-muse"><div class="ss-eyebrow">Your current case study</div><h3>Why A major and A minor pentatonic?</h3><p>Chord charts for this song point toward A as home, with blues-influenced and borrowed minor harmony. Versions differ, so compare your actual tab with this guide.</p><div class="ss-compare"><div><b>A major pentatonic</b><p>A · B · C♯ · E · F♯</p>'+btn('scale','Show on fretboard','','data-root="9" data-type="Mp"')+'</div><div><b>A minor pentatonic</b><p>A · C · D · E · G</p>'+btn('scale','Show on fretboard','','data-root="9" data-type="mp"')+'</div></div><p><b>Listen for:</b> A and E are shared. C♯ is the major third of A; G fits A7. C natural is the minor-third blues color but can rub against an A major chord. Borrowed F or minor-IV sounds are not fully explained by either pentatonic scale.</p><p><b>Practice:</b> play A major pentatonic first, then A minor pentatonic. Over the chord changes, aim for chord tones; use occasional outside notes as passing colors, not an automatic rule.</p><div class="ss-actions">'+btn('scale','Compare both on the neck','','data-root="9" data-type="Mp" data-compare="mp"')+btn('lesson','Study A major pentatonic','','data-id="a-major-pent"')+'</div><p class="ss-muted">Reference chord charts: <a href="https://www.e-chords.com/chords/muse/falling-down" target="_blank" rel="noopener">E-Chords</a> · <a href="https://www.guitartabsexplorer.com/muse/falling-down-chords" target="_blank" rel="noopener">GuitarTabsExplorer</a>. No tab or recording is included.</p></section>'
}
function makeDraft(e=null,prefill='',source=null){draft={id:e?.id||uid(),label:e?.label||'Intro / riff',text:e?.text||prefill,comment:e?.comment||'',home:e?.home||(song(activeSong)?.starter==='muse'?'9:maj':'auto'),kind:'tab',tuning:'guitar',pageRange:'',attachments:(e?.attachments||[]).map(f=>({...f})),newFiles:new Map()};pending=null;scanMsg='';scanBusy=false;scanToken++;if(source){stageFiles([source]);pending=null;scanMsg='Original file attached from Key Finder. Save files & excerpt to keep it.'}render()}
function homeOptions(v){return '<option value="auto" '+(v==='auto'?'selected':'')+'>Estimate from excerpt</option>'+['maj','min'].flatMap(m=>PC.map((n,i)=>'<option value="'+i+':'+m+'" '+(v===i+':'+m?'selected':'')+'>'+esc(n+' '+(m==='maj'?'major':'minor'))+'</option>')).join('')}
function normalizeText(txt,tuning='guitar'){
 const s=String(txt||'').slice(0,20000);
 if(/(?:^|\n)\s*Notes\s*:/i.test(s))return s;
 const t=StudioScreenshot.TUNINGS[tuning]||StudioScreenshot.TUNINGS.guitar;
 const p=StudioScreenshot.tabFromText(s,t);return p.length?'Notes: '+p.map(n=>PC[n]).join(' '):s
}
function analysis(text,home){
 const p=A.parse(text),r=A.estimate(p),shift=A.shift(p,r),songShift=p.notes.length||p.chords.length?(p.capo||0)-(p.half?1:0):0;
 const forced=/^(\d{1,2}):(maj|min)$/.exec(home||'');
 const valid=forced&&+forced[1]<12;
 const root=valid?+forced[1]:r&&!r.err?mod(r.t+shift):null,mode=valid?forced[2]:r?.mode;
 if(root===null)return {p,r,empty:true};
 const notePcs=p.notes.map(n=>mod(n+songShift)),notes=[...new Set(notePcs)];
 const chords=[...new Map(p.chords.map(c=>[c.nm,c])).values()].slice(0,20);
 const degree=['I','♭II','II','♭III','III','IV','♭V','V','♭VI','VI','♭VII','VII'];
 const keySpec=spec(seg(root,mode==='min'?'aeo':'ion')),primary=spec(seg(root,mode==='min'?'mp':'Mp')),parallel=spec(seg(root,mode==='min'?'Mp':'mp'));
 const fit=s=>notes.filter(n=>s.pcs.includes(n));
 const outside=s=>notes.filter(n=>!s.pcs.includes(n));
 const chordRows=chords.map(c=>{
  const cr=mod(c.root+songShift),d=mod(cr-root),tones=c.iv.map(n=>mod(cr+n)),inside=tones.every(n=>keySpec.pcs.includes(n));
  let role=degree[d];if(c.k==='min'||c.k==='dim')role=role.toLowerCase();if(c.k==='dom')role+='7';if(c.k==='dim')role+='°';
  let why=inside?'Chord tones are in the '+(mode==='min'?'natural minor':'major')+' scale.':'Some chord tones are outside that scale; listen for borrowing, blues color, or a temporary key change.';
  if(d===0)why='Tonic: the home chord. '+(c.k==='dom'?'Its lowered seventh adds dominant/blues color.':why);
  else if(d===7&&['maj','dom'].includes(c.k))why='Dominant: often points back to the tonic. Aim for its third and fifth.';
  else if(mode==='maj'&&d===5&&c.k==='min')why='Borrowed minor IV: its lowered third creates a bittersweet pull toward the tonic.';
  else if(mode==='maj'&&d===8)why='Borrowed ♭VI color from the parallel minor; not diatonic to the major scale.';
  return {name:c.nm,role,tones,why,inside}
 });
 const alternatives=r?.evidence==='notes'?(r.alternatives||[]).map(x=>A.key(mod(x.t+shift),x.mode)):r&&!r.err?[...(r.relClose&&r.rel?[A.key(mod(r.rel.t+shift),r.rel.mode)]:[]),...(r.alt?[A.key(mod(r.alt.t+shift),r.alt.mode)]:[])]:[];
 return {p,r,root,mode,forced:!!valid,key:A.key(root,mode),notes,primary,parallel,keySpec,chordRows,fit,outside,alternatives};
}
function analysisHtml(text,home){
 const a=analysis(text,home);
 if(a.empty)return '<p class="ss-status">Not enough music for a useful key estimate. Add at least three distinct notes, two different chords, a printed key, or choose a known home key.</p>';
 const {primary,parallel,keySpec,notes,chordRows}=a;
 const noteName=n=>{const i=keySpec.pcs.indexOf(n);return i>=0?keySpec.notes[i]:PC[n]};
 const names=arr=>arr.map(noteName).join(' · ')||'None';
 const showSpec=s=>'<div><b>'+esc(name(s))+'</b><p>'+esc(s.notes.join(' · '))+'</p>'+(notes.length?'<small>'+a.fit(s).length+'/'+notes.length+' distinct recognized notes fit'+(a.outside(s).length?' · outside: '+esc(names(a.outside(s))):'')+'</small>':'')+btn('scale','Show on neck','','data-root="'+s.root+'" data-type="'+s.type+'"')+'</div>';
 return '<section class="ss-theory ss-analysis"><h3>'+esc(a.forced?'Home key selected: '+a.key:a.r?.evidence==='label'?'Printed key: '+a.key:'Possible key: '+a.key)+'</h3><p>'+esc(a.forced?'Theory below is interpreted against your chosen home key.':a.r?.evidence==='notes'?'A riff can fit more than one key. Use the harmony to verify which note feels like home.':'This estimate is based on the recognized chords or key label; verify against the song.')+'</p>'+(a.alternatives.length?'<p>Other possible readings: '+esc(a.alternatives.join(', '))+'.</p>':'')+
 (notes.length?'<p><b>Recognized pitch classes:</b> '+esc(names(notes))+'</p>':'')+'<p><b>Full '+(a.mode==='min'?'natural minor':'major')+' scale:</b> '+esc(keySpec.notes.join(' · '))+'</p><div class="ss-compare">'+showSpec(primary)+showSpec(parallel)+'</div><p><b>What connects them:</b> '+esc(names(primary.pcs.filter(n=>parallel.pcs.includes(n))))+' are common. Listen for major vs minor thirds and target the notes of the chord currently sounding. Notes outside a scale are not automatically wrong.</p>'+
 (chordRows.length?'<h4>Chord-by-chord theory</h4><div class="ss-chordrows">'+chordRows.map(c=>'<div><strong>'+esc(c.name)+' · '+esc(c.role)+'</strong><small>Core chord tones: '+esc(names(c.tones))+'</small><p>'+esc(c.why)+'</p></div>').join('')+'</div><p class="ss-muted">Chord tones show the core triad/seventh, not all extensions or inversions. Capo and half-step-down information adjust sounding notes if present.</p>':'<p class="ss-muted">This excerpt does not establish the underlying chords. Add a chord screenshot to explain the harmony, not merely the scale fit.</p>')+
 '<div class="ss-actions">'+btn('scale','Compare pentatonic scales','','data-root="'+a.root+'" data-type="'+primary.type+'" data-compare="'+parallel.type+'"')+'</div></section>'
}
function draftHtml(){
 if(!draft)return'';
 const d=draft;
 return '<section class="ss-card ss-excerpt" id="ss-editor"><h3>Study an excerpt</h3><label>Section<input id="ss-section" maxlength="120" value="'+esc(d.label)+'" placeholder="Intro, verse, solo…"></label><div class="ss-excerpt-fields"><label>File type<select id="ss-kind" '+(scanBusy?'disabled':'')+'><option value="tab" '+(d.kind==='tab'?'selected':'')+'>Tab / riff</option><option value="chords" '+(d.kind==='chords'?'selected':'')+'>Chord sheet / key</option></select></label><label>Tab tuning<select id="ss-tuning" '+(scanBusy?'disabled':'')+'>'+[['guitar','Guitar · standard'],['dropd','Guitar · Drop D'],['uke','Ukulele · GCEA'],['bari','Baritone · DGBE']].map(([v,n])=>'<option value="'+v+'" '+(d.tuning===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><p class="ss-muted">Attach your original PDF or pictures to keep them in this song. Reading the music for theory is optional. For a PDF scan, choose the pages for this section.</p><input id="ss-images" type="file" accept="image/*,application/pdf,.pdf" multiple hidden><div class="ss-actions">'+btn('pick','Choose images or PDF','',scanBusy||saving?'disabled':'')+btn('scan',scanBusy?'Reading…':'Read files','',scanBusy||saving||!pending?'disabled':'')+(pending?btn('clear-images','Clear scan selection'):'')+'</div><p id="ss-scanstatus" class="ss-status" aria-live="polite">'+esc(scanMsg||'Original files are saved on this device when you save the excerpt. You can save without scanning.')+'</p>'+attachmentsHtml(d.attachments,true)+(d.attachments.length&&!d.text.trim()?'<div class="ss-actions">'+btn('save-excerpt',saving?'Saving…':'Save original file'+(d.attachments.length===1?'':'s'),'primary',saving||scanBusy?'disabled':'')+'</div>':'')+(pending?'<p class="ss-muted">'+esc(pending.map(f=>f.name).join(', '))+'</p>':'')+(pending?.some(StudioScreenshot.isPDF)?'<label>PDF pages (blank = first six)<input id="ss-pages" value="'+esc(d.pageRange)+'" placeholder="1–3 or 1,3" '+(scanBusy?'disabled':'')+'></label>':'')+'<label>Recognized or pasted music<textarea id="ss-music" rows="5" maxlength="20000" placeholder="A F#m D E or Notes: A B C# E F#">'+esc(d.text)+'</textarea></label><label>Home key (optional)<select id="ss-home">'+homeOptions(d.home)+'</select></label><label>My theory notes<textarea id="ss-comment" rows="2" maxlength="3000" placeholder="What did I notice? What should I practice?">'+esc(d.comment)+'</textarea></label><div class="ss-actions">'+btn('analyze','Explain theory','')+btn('save-excerpt',saving?'Saving…':'Save files & excerpt','primary',saving||scanBusy?'disabled':'')+btn('cancel-excerpt','Cancel')+'</div><div id="ss-analysis">'+(d.text.trim()?analysisHtml(normalizeText(d.text,d.tuning),d.home):'')+'</div></section>';
}
function libraryHtml(){
 const s=song(activeSong);
 if(!s)return '<section class="ss-card"><h2>My song library</h2><p>Keep the music, theory and practice targets from every song you study. Original PDFs, images, practice plans and theory stay on this device.</p>'+btn('new-song','Add a song','primary')+'</section>'+state.songs.map(s=>'<button class="ss-songrow" data-ss="song" data-id="'+esc(s.id)+'"><span><strong>'+esc(s.title)+'</strong><small>'+esc(s.artist||'Unknown artist')+' · '+s.excerpts.length+' saved excerpt'+(s.excerpts.length===1?'':'s')+' · '+s.excerpts.reduce((n,e)=>n+(e.attachments||[]).length,0)+' files</small></span><span>Open</span></button>').join('')+(view==='library'&&activeSong==='new'?newSongHtml():'');
 return '<div class="ss-actions">'+btn('library-home','‹ My songs')+'</div><section class="ss-card"><h2>'+esc(s.title)+'</h2><p>'+esc(s.artist)+'</p>'+artistLink(s.title,s.artist)+'<label class="ss-song-notes">My practice notes<textarea id="ss-songnotes" rows="2" maxlength="8000">'+esc(s.notes)+'</textarea></label>'+btn('save-song-notes','Save notes')+'</section>'+'<details class="ss-level" '+(s.practicePlan?'open':'')+'><summary><span><b>ChatGPT practice plan</b><small>Personal coaching notes</small></span><span>Plan</span></summary><div class="ss-excerpt-saved"><p class="ss-muted">Upload a tab in your ChatGPT conversation, ask for a personalized plan, and paste the response here.</p><label>Practice plan<textarea id="ss-practice-plan" rows="6" maxlength="16000" placeholder="Paste your practice suggestions from ChatGPT…">'+esc(s.practicePlan||'')+'</textarea></label>'+btn('save-plan','Save practice plan','primary')+'</div></details>'+(s.starter==='muse'?museGuide():'')+
 '<section class="ss-card"><h3>Tab and chord excerpts</h3><p>Save a complete PDF or study each riff/section separately. Scan only when you want theory.</p>'+btn('add-excerpt','Add image / PDF / text excerpt','primary')+'</section>'+draftHtml()+
 s.excerpts.map(e=>'<details class="ss-level"><summary><span><b>'+esc(e.label)+'</b><small>Saved '+esc(e.saved.slice(0,10))+'</small></span><span>'+((e.attachments||[]).length?(e.attachments.length+' file'+(e.attachments.length===1?'':'s')):'Theory')+'</span></summary><div class="ss-excerpt-saved">'+attachmentsHtml(e.attachments)+(e.text.trim()?'<details class="ss-recognized"><summary>Recognized music</summary><pre>'+esc(e.text)+'</pre></details>':'')+(e.comment?'<p><b>My notes:</b> '+esc(e.comment)+'</p>':'')+(e.text.trim()?analysisHtml(e.text,e.home):'<p class="ss-muted">Original file saved. Edit excerpt to add notes or scan music for theory.</p>')+'<div class="ss-actions">'+btn('edit-excerpt','Edit excerpt','','data-id="'+esc(e.id)+'"')+btn('delete-excerpt','Remove excerpt','warn','data-id="'+esc(e.id)+'"')+'</div></div></details>').join('')+
 '<div class="ss-actions">'+btn('delete-song','Remove song','warn')+'</div>'
}
function newSongHtml(){return '<section class="ss-card" id="ss-new"><h3>Add a song</h3><label>Song title<input id="ss-title" maxlength="120" placeholder="Song title"></label><label>Artist<input id="ss-artist" maxlength="120" placeholder="Artist"></label><div class="ss-actions">'+btn('create-song','Create song','primary')+btn('library-home','Cancel')+'</div></section>'}
function readDraft(){if(!draft)return;for(const [id,k] of [['ss-section','label'],['ss-music','text'],['ss-comment','comment'],['ss-home','home'],['ss-kind','kind'],['ss-tuning','tuning'],['ss-pages','pageRange']])if($(id))draft[k]=$(id).value}
async function scan(){
 if(!draft||!pending?.length||scanBusy)return;readDraft();const token=++scanToken,files=pending.slice(),kind=draft.kind,tuning=draft.tuning,range=draft.pageRange;
 scanBusy=true;scanMsg='Preparing files…';render();
 const tell=m=>{if(token!==scanToken)return;scanMsg=m;if($('ss-scanstatus'))$('ss-scanstatus').textContent=m};
 const materials=[],info=[],errors=[];let failures=0;
 for(let i=0;i<files.length;i++){
  if(token!==scanToken)return;
  try{const report=m=>tell('File '+(i+1)+'/'+files.length+' · '+m),active=()=>token===scanToken;const r=StudioScreenshot.isPDF(files[i])?await StudioScreenshot.readPDF(files[i],kind,tuning,range,report,active):await StudioScreenshot.read(await StudioScreenshot.decode(files[i]),kind,tuning,report,active);if(r.text)materials.push(r.text);else failures++;if(r.info)info.push(r.info)}catch(e){if(token!==scanToken)return;failures++;errors.push(e.message);tell('File '+(i+1)+': '+e.message)}
 }
 if(token!==scanToken)return;
 readDraft();scanBusy=false;
 if(materials.length){
  const extracted=materials.join('\n');
  draft.text=(draft.text.trim()?draft.text.trim()+'\n':'')+extracted;
  scanMsg='Read '+materials.length+' of '+files.length+' files. '+info.join(' ')+(failures?' Some were unreadable. ':' ')+'Review and correct extracted music; the original files are still attached. Save files & excerpt to keep both.';
 }else scanMsg=errors.length?errors.join(' '):'No readable chords or tab notes. Try another page, a closer crop, another file type, or paste the text.';
 if(materials.length)pending=null;render();
}
function render(){
 if(!A||!$('studio-study-view'))return;
 if(lastInstrument!==null&&lastInstrument!==A.instId()&&view==='lesson'){stopMic();stopDemo();view='path';run=null;lessonId=null;phase='learn'}lastInstrument=A.instId();
 if(view==='lesson'&&!unlocked(lessonId)){view='path';run=null;phase='learn'}
 const root=$('studio-study-view'),legacy=$('studio-legacy-view');
 root.innerHTML=nav()+(notice&&view!=='lesson'?'<p class="ss-status" role="status">'+esc(notice)+'</p>':'')+(view==='legacy'?'<section class="ss-card"><h2>Practice routines</h2><p>Your original lesson routines and completion history are preserved here. The new learning path tracks mastery separately.</p></section>':view==='library'?libraryHtml():view==='lesson'?lessonHtml():pathHtml());
 if(legacy)legacy.hidden=view!=='legacy';
 if(view==='legacy')A.legacy();
 const ref=root.querySelector('.ss-reference');if(ref)ref.addEventListener('toggle',()=>{if(ref.open&&run&&!run.complete){run.hints=true;run.showHint=true;updateRun()}});
}
function handle(e){
 const b=e.target.closest('[data-ss]');if(!b)return;
 const a=b.dataset.ss,id=b.dataset.id,v=b.dataset.v,l=getLesson(lessonId);if(saving)return;
 if(a==='nav'){switchView(v);return}if(a==='lesson'){openLesson(id);return}
 if(a==='guided'||a==='recall'){startRun(a==='recall');return}
 if(a==='fret'){if(!run||run.complete)return;const m=A.open()[+b.dataset.s]+ +b.dataset.f;A.play(m);answer(m,'screen');return}
 if(a==='mic'){startMic();return}
 if(a==='hint'){if(run&&!run.complete){run.hints=true;run.showHint=true;run.message='Hint: '+run.steps[run.i].note;updateRun()}return}
 if(a==='restart'){startRun(phase==='recall');return}
 if(a==='hear-target'){if(run&&!run.complete){stopMic();A.play(run.steps[run.i].m);updateRun()}return}
 if(a==='demo'&&l){if(phase==='recall'&&run&&!run.complete){run.hints=true;run.showHint=true;updateRun()}demo(l.segments[+b.dataset.i]);return}
 if(a==='hear-chord'&&l){stopMic();if(run&&phase==='recall'&&!run.complete){run.hints=true;updateRun()}const s=l.segments[+b.dataset.i];A.type(s.type).iv.forEach((v,i)=>A.play(48+s.root+v));return}
 if(a==='map'&&l){const s=l.segments[+b.dataset.i];if(run&&phase==='recall'&&!run.complete)run.hints=true;pause();A.map(s.root,s.type,'');return}
 if(a==='scale'){const root=+b.dataset.root,type=b.dataset.type,cmp=b.dataset.compare||'';if(root>=0&&root<12&&A.type(type).id===type){pause();A.map(root,type,cmp)}return}
 if(a==='save-suggestion'){saveSuggestion(id);return}
 if(a==='library-home'){if(!discardDraft())return;scanToken++;scanBusy=false;activeSong=null;draft=null;pending=null;render();A.scrollTop();return}
 if(a==='new-song'){activeSong='new';render();requestAnimationFrame(()=>$('ss-new')?.scrollIntoView({block:'start'}));return}
 if(a==='create-song'){const title=$('ss-title')?.value.trim(),artist=$('ss-artist')?.value.trim();if(!title){notice='Enter a song title.';render();return}
 const existing=state.songs.find(s=>s.title.toLowerCase()===title.toLowerCase()&&s.artist.toLowerCase()===(artist||'').toLowerCase());
 const x=existing||{id:uid(),title,artist:artist||'',notes:'',excerpts:[]};if(!existing)state.songs.push(x);activeSong=x.id;const text=libraryPrefill,source=librarySource;libraryPrefill='';librarySource=null;persist();notice='';makeDraft(null,text,source);return}
 if(a==='song'){activeSong=id;draft=null;notice='';if(libraryPrefill||librarySource){const t=libraryPrefill,source=librarySource;libraryPrefill='';librarySource=null;makeDraft(null,t,source)}else render();A.scrollTop();return}
 const s=song(activeSong);if(!s)return;
 if(a==='save-plan'){s.practicePlan=$('ss-practice-plan').value.slice(0,16000);notice=persist()?'Practice plan saved.':'Practice plan could not be saved.';render();return}
 if(a==='view-file'){showFile(id);return}
 if(a==='use-file'&&draft&&!scanBusy){readDraft();const d=draft,meta=d.attachments.find(f=>f.id===id);if(!meta)return;(async()=>{try{const source=d.newFiles.get(id)|| (await fileRead(id))?.blob;if(draft!==d)return;if(!source)throw new Error('Original file is missing. Reattach it from Files.');pending=[new File([source],meta.name,{type:meta.type})];draft.pageRange='';scanMsg='Ready to read '+meta.name+'. Choose the pages and tap Read files.';render()}catch(e){scanMsg=e.message;render()}})();return}
 if(a==='remove-file'&&draft&&!scanBusy){readDraft();const f=draft.attachments.find(x=>x.id===id);if(f){draft.attachments=draft.attachments.filter(x=>x.id!==id);draft.newFiles.delete(id);if(pending){pending=pending.filter(x=>x.name!==f.name||x.size!==f.size);if(!pending.length)pending=null}scanMsg='File removed from this draft. Save to apply changes.';render()}return}
 if(a==='save-song-notes'){s.notes=$('ss-songnotes').value.slice(0,8000);persist();notice='Practice notes saved.';render();return}
 if(a==='add-excerpt'){if(draft&&!discardDraft())return;makeDraft();requestAnimationFrame(()=>$('ss-editor')?.scrollIntoView({block:'start'}));return}
 if(a==='edit-excerpt'){if(draft&&!discardDraft())return;const x=s.excerpts.find(e=>e.id===id);if(x){makeDraft(x);requestAnimationFrame(()=>$('ss-editor')?.scrollIntoView({block:'start'}))}return}
 if(a==='pick'){$('ss-images')?.click();return}if(a==='scan'){scan();return}
 if(a==='clear-images'){readDraft();scanToken++;scanBusy=false;pending=null;scanMsg='Scan selection cleared. Original attachments remain in the draft.';render();return}
 if(a==='analyze'&&draft){readDraft();draft.text=normalizeText(draft.text,draft.tuning);render();return}
 if(a==='save-excerpt'){saveExcerpt(s);return}
 if(a==='cancel-excerpt'){if(draft?.newFiles?.size&&!discardDraft())return;scanToken++;scanBusy=false;draft=null;pending=null;render();return}
 if(a==='delete-excerpt'&&confirm('Remove this saved excerpt, its theory and original files?')){const old=s.excerpts,removed=old.find(e=>e.id===id);s.excerpts=old.filter(e=>e.id!==id);if(persist()){fileWrite([], (removed?.attachments||[]).map(f=>f.id)).catch(()=>{});if(draft?.id===id){draft=null;pending=null;scanToken++;scanBusy=false}}else s.excerpts=old;render();return}
 if(a==='delete-song'&&confirm('Remove this song, its saved excerpts and original files?')){const old=state.songs;state.songs=old.filter(x=>x.id!==s.id);if(persist()){fileWrite([],s.excerpts.flatMap(e=>(e.attachments||[]).map(f=>f.id))).catch(()=>{});activeSong=null;draft=null;pending=null;scanToken++;scanBusy=false}else state.songs=old;render()}
}
function openLibrary(prefill='',source=null){
 if(view==='library'&&draft&&!discardDraft())return;pause();view='library';notice='';activeSong=prefill||source?'new':null;draft=null;pending=null;
 libraryPrefill=String(prefill||'').slice(0,20000);librarySource=source||null;
 A.enter();render();A.scrollTop()
}
function restore(raw){
 const x=cleaned(raw);
 for(const inst of Object.keys(x.tracks)){
  const b=state.tracks[inst]||(state.tracks[inst]=x.tracks[inst]);
  for(const [id,r] of Object.entries(x.tracks[inst].records)){const own=b.records[id];if(!own||r.mastered&&!own.mastered||r.passes>own.passes)b.records[id]=r;else if(r.guided)own.guided=true}
 }
 for(const s of x.songs){const own=state.songs.find(a=>a.id===s.id||a.title.toLowerCase()===s.title.toLowerCase()&&a.artist.toLowerCase()===s.artist.toLowerCase());if(!own)state.songs.push(s);else{if(!own.notes)own.notes=s.notes;if(!own.practicePlan)own.practicePlan=s.practicePlan;for(const e of s.excerpts)if(!own.excerpts.some(a=>a.id===e.id))own.excerpts.push(e)}}
 persist();render();
}
function stageFiles(selected){
   if(!draft||!selected.length)return;
   const pdf=selected.find(StudioScreenshot.isPDF),batch=pdf?[pdf]:selected.slice(0,6);
   pending=[];let skipped=0;
   for(const f of batch){
    const type=fileType(f);if(!type||f.size>MAX_FILE||!f.size){skipped++;continue}
    const existing=draft.attachments.find(x=>x.name===f.name&&x.size===f.size&&x.type===type);
    if(!existing&&draft.attachments.length>=MAX_ATTACH){skipped++;continue}
    const meta=existing||{id:uid(),name:f.name.slice(0,240),type,size:f.size};
    if(!existing)draft.attachments.push(meta);
    draft.newFiles.set(meta.id,f);pending.push(f);
   }
   if(!pending.length)pending=null;draft.pageRange='';
   scanMsg=pending?'Attached '+pending.length+' file'+(pending.length===1?'':'s')+' to this draft. Save files & excerpt to keep them, or read the files for theory.':'Choose a supported PDF or image under 25 MB.';
   if(skipped)scanMsg+=' '+skipped+' file(s) skipped (unsupported, too large, or excerpt limit).';
   if(pdf&&selected.length>1)scanMsg+=' Select other files in another batch.';else if(selected.length>6)scanMsg+=' Select remaining pictures in another batch.';
}
function init(adapter){
 A=adapter;const el=$('studio-study-view');el.addEventListener('click',handle);
 el.addEventListener('input',e=>{if(draft&&e.target.closest('#ss-editor'))readDraft()});
 el.addEventListener('change',e=>{
  if(e.target.id==='ss-images'&&draft){
   readDraft();stageFiles([...e.target.files]);
   render();
  }
  else if(draft&&e.target.closest('#ss-editor'))readDraft();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();stopDemo()}});
 render()
}
window.StudioStudy={init,render,pause,openLibrary,count,total:all.length,next:()=>A?next():null,backup:()=>state,restore,_test:{levels,all,buildPath,sequence,analysis,cleaned,fileType,fileWrite,fileRead}};
})();
