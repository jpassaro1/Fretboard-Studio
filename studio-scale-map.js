// Original scale-coverage analysis. A note in both sets is counted exactly once.
(()=>{
'use strict';
const PC=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const TYPES=[['ion','Major',[0,2,4,5,7,9,11]],['aeo','Natural minor',[0,2,3,5,7,8,10]],['Mp','Major pentatonic',[0,2,4,7,9]],['mp','Minor pentatonic',[0,3,5,7,10]],['bl','Blues',[0,3,5,6,7,10]],['mbl','Major blues',[0,2,3,4,7,9]],['hm','Harmonic minor',[0,2,3,5,7,8,11]],['mm','Melodic minor',[0,2,3,5,7,9,11]],['dor','Dorian',[0,2,3,5,7,9,10]],['phr','Phrygian',[0,1,3,5,7,8,10]],['lyd','Lydian',[0,2,4,6,7,9,11]],['mix','Mixolydian',[0,2,4,5,7,9,10]],['loc','Locrian',[0,1,3,5,6,8,10]],['wt','Whole tone',[0,2,4,6,8,10]],['dimwh','Diminished whole-half',[0,2,3,5,6,8,9,11]]];
const COLORS=['#db303a','#2563d3','#8746b8','#bd790c'];
const ESC=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const build=(r,t)=>{const a=TYPES.find(x=>x[0]===t)||TYPES[0];return {root:+r,type:a[0],name:PC[r]+' '+a[1].toLowerCase(),pcs:a[2].map(n=>(n+ +r)%12)}};
const category=(pc,a,b)=>a.pcs.includes(pc)?b.pcs.includes(pc)?2:0:b.pcs.includes(pc)?1:3;
function tally(counts,a,b){const c=[0,0,0,0];counts.forEach((n,p)=>{if(p<12&&Number.isFinite(n)&&n>0)c[category(p,a,b)]+=n});return {c,n:c.reduce((x,y)=>x+y,0)}}
const pct=(n,total)=>total?(100*n/total).toFixed(1)+'%':'—';
function gauge(counts,a,b,scope='Recognized notes',small=false){
 const {c,n}=tally(counts,a,b),labels=[a.name+' only',b.name+' only','Shared by both','Outside both'];
 if(!n)return '<p class="ss-muted">No confidently located fret notes to compare yet.</p>';
 return '<div class="sc-map-gauge"><small>'+ESC(scope)+' · '+n+' note occurrences</small><div class="sc-map-bar" role="img" aria-label="'+ESC(labels.map((x,i)=>x+' '+pct(c[i],n)).join(', '))+'">'+c.map((v,i)=>v?'<i style="flex:'+v+';background:'+COLORS[i]+'"></i>':'').join('')+'</div><div class="sc-map-key">'+labels.map((x,i)=>'<div><i style="background:'+COLORS[i]+'"></i><span>'+ESC(x)+'</span><b>'+pct(c[i],n)+'</b></div>').join('')+'</div>'+(small?'':'<p class="ss-muted">Fit including shared notes: '+ESC(a.name)+' '+pct(c[0]+c[2],n)+' · '+ESC(b.name)+' '+pct(c[1]+c[2],n)+'. These totals may overlap.</p>')+'</div>';
}
function fits(counts,guide,root=0){
 const n=counts.reduce((a,b)=>a+b,0);if(!n)return '';
 const list=(guide?.scales||[]).filter(x=>TYPES.some(t=>t[0]===x[4])).map(x=>build(x[3],x[4]));
 const rows=(list.length?list:TYPES.map(t=>build(root,t[0]))).map(s=>{const hit=s.pcs.reduce((sum,p)=>sum+(counts[p]||0),0);return {s,hit}});
 return '<details class="sc-map-fits"><summary>Individual scale fit ('+rows.length+' scales)</summary><p class="ss-muted">Each total includes shared pitches, so these percentages do not add to 100%.</p>'+rows.map(({s,hit})=>'<div class="sc-map-fit-row"><span>'+ESC(s.name)+'</span><b>'+pct(hit,n)+'</b><progress max="'+n+'" value="'+hit+'"></progress></div>').join('')+'</details>';
}
const MUSE=[23,95,115,20,202,44,82,22,64,231,0,87]; // aggregate pitch counts only, from privately reviewed three-page tab.
const MUSE_MOMENTS=[['Page 1 · bars 1–2','C♯ establishes A major color. G natural with C♯ brings out A7 / Mixolydian.'],['Page 1 · bars 2, 4–5','Half-step bends let C approach C♯ and C♯ approach D. The fretted starting pitches are what the colors count.'],['Page 1 · bar 6','G♯ belongs to the E7 harmony, outside both A pentatonic scales. Listen for its pull toward A.'],['Page 1 · bars 25–27','F♯ minor → F major → A major: listen for F♯ versus F, and C versus C♯. F major borrows the minor-key color.']];
function seeds(g){const s=(g?.scales||[]).filter(x=>TYPES.some(t=>t[0]===x[4])).map(x=>[x[3],x[4]]);
 return s.length?[s[0],s[1]||[s[0][0],s[0][1]==='mp'?'Mp':'mp']]:[[0,'Mp'],[0,'mp']]}
function overview(g){
 if(!g)return '';
 const pair=seeds(g),a=build(...pair[0]),b=build(...pair[1]);
 return '<section class="ss-card sc-map-overview"><h3>Scale colors</h3>'+(g.key==='muse'?gauge(MUSE,a,b,'Reviewed Ultimate Guitar Pro tab · pages 1–3')+fits(MUSE,g)+'<p class="ss-muted">Printed fret-note counts, not elapsed time. Purple is shared; gold does not mean a mistake. Bend targets and rests are not counted.</p><details class="ss-level"><summary>Where the tone changes</summary><div class="ss-excerpt-saved">'+MUSE_MOMENTS.map(([ref,why])=>'<p><b>'+ESC(ref)+'</b><br>'+ESC(why)+'</p>').join('')+'</div></details>':'<p>Compare two scales in an attached tab PDF to see how often each pitch occurs. Shared notes count once.</p>')+'<p class="ss-muted">Open <b>Scale colors</b> on a saved PDF below to see the marked notes in your own edition.</p></section>';
}
const roots=v=>PC.map((n,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+n+'</option>').join('');
const types=v=>TYPES.map(([id,n])=>'<option value="'+id+'" '+(id===v?'selected':'')+'>'+n+'</option>').join('');
function open(blob,meta,{guide=null,page=1,cached=null,onSave=()=>{}}={}){
 document.getElementById('sc-map-dialog')?.remove();
 const d=document.createElement('dialog');d.id='sc-map-dialog';d.className='ss-file-dialog sc-map-dialog';
 const pair=seeds(guide);
 d.innerHTML='<header><div><b>Scale colors</b><small>'+ESC(meta.name)+'</small></div><button class="ss-btn" data-sm="close">Close</button></header><p class="ss-muted">Compare two scales against the written fret notes. This is pitch membership, not an automatic key-change or timing analysis.</p><div class="sc-map-selects">'+[0,1].map(i=>'<div><label>Scale '+(i+1)+' root<select aria-label="Scale '+(i+1)+' root" id="sm-root'+i+'">'+roots(pair[i][0])+'</select></label><label>Scale '+(i+1)+' type<select aria-label="Scale '+(i+1)+' type" id="sm-type'+i+'">'+types(pair[i][1])+'</select></label></div>').join('')+'</div><div class="sc-map-selects"><label>Tab tuning<select id="sm-tune"><option value="guitar">Standard guitar</option><option value="dropd">Drop D</option><option value="uke">Ukulele GCEA</option><option value="bari">Baritone DGBE</option></select></label><label>Pitch adjustment (capo / down-tuning)<select id="sm-shift">'+Array.from({length:14},(_,i)=>i-1).map(i=>'<option value="'+i+'" '+(i===0?'selected':'')+'>'+ (i>0?'+'+i:i)+' semitones</option>').join('')+'</select></label></div><div class="ss-file-links"><button class="ss-btn primary" data-sm="scan">Analyze original PDF</button></div><p id="sm-status" class="ss-muted" role="status"></p><div id="sm-gauge"></div><div id="sm-page-controls" class="ss-file-links" hidden><button class="ss-btn" data-sm="prev">Previous page</button><span id="sm-page"></span><button class="ss-btn" data-sm="next">Next page</button></div><div id="sm-sheet" hidden><div class="sc-map-sheet" id="sm-sheet-inner"><canvas id="sm-canvas"></canvas><canvas id="sm-overlay" aria-label="Color highlights over printed tab notes"></canvas></div></div><div id="sm-page-gauge"></div><p id="sm-limit" class="ss-muted"></p>';
 document.body.append(d);d.showModal();
 const get=id=>d.querySelector('#'+id),sel=()=>[build(+get('sm-root0').value,get('sm-type0').value),build(+get('sm-root1').value,get('sm-type1').value)];
 let result=cached?.v===1&&Array.isArray(cached.pages)&&Array.isArray(cached.counts)?cached:null,current=Math.max(1,page||1),epoch=0,closed=false,busy=false,shownPage=0;
 if(result){get('sm-tune').value=result.tuning;get('sm-shift').value=String(result.shift)}
 const status=m=>{if(!closed)get('sm-status').textContent=m};
 const close=()=>{closed=true;epoch++;d.close();d.remove()};
 d.addEventListener('cancel',e=>{e.preventDefault();close()});
 function update(){
  if(closed||!result)return;const [a,b]=sel(),pg=result.pages[current-1],read=result.pages.filter(x=>x.marks.length).length;
  const scope='Recognized fret notes · '+read+' of '+result.totalPages+' pages with located notes · '+result.tuning+' · pitch shift '+result.shift;
  get('sm-gauge').innerHTML=gauge(result.counts,a,b,scope)+fits(result.counts,guide,a.root);
  get('sm-page').textContent='Page '+current+' / '+result.pages.length;
  d.querySelector('[data-sm="prev"]').disabled=current<=1;d.querySelector('[data-sm="next"]').disabled=current>=result.pages.length;
  get('sm-page-controls').hidden=false;
  get('sm-limit').textContent='Approximate embedded-text analysis. Printed fret counts include chord notes and may include tied/courtesy frets; do not count time, bending targets or rests. Unlocated notes and image-only pages are excluded. Verify marks against the PDF.';
  if(!pg)return;const c=Array(12).fill(0);pg.marks.forEach(m=>c[m.pc]++);
  get('sm-page-gauge').innerHTML=gauge(c,a,b,'This page',true)+(pg.marks.length?'':'<p>No embedded fret notes located on this page; use the original or enter a text excerpt.</p>');
  if(shownPage!==current)return;
  const o=get('sm-overlay'),ctx=o.getContext('2d');ctx.clearRect(0,0,o.width,o.height);
  for(const m of pg.marks){
   const cat=category(m.pc,a,b),x=m.x*o.width,y=m.y*o.height,w=m.w*o.width,h=m.h*o.height;ctx.fillStyle=COLORS[cat];ctx.globalAlpha=.30;ctx.fillRect(x,y,w,h);ctx.globalAlpha=.85;ctx.strokeStyle=COLORS[cat];ctx.lineWidth=1.2;ctx.strokeRect(x,y,w,h);
  }
  ctx.globalAlpha=1;
 }
 async function show(){
  if(!result||closed)return;current=Math.max(1,Math.min(result.pages.length,current));shownPage=0;const token=++epoch;
  get('sm-sheet').hidden=true;update();status('Rendering page '+current+'…');
  try{const temp=document.createElement('canvas');await StudioScreenshot.renderPdfPage(blob,current,temp);if(closed||token!==epoch)return;
   const c=get('sm-canvas');c.width=temp.width;c.height=temp.height;c.getContext('2d').drawImage(temp,0,0);temp.width=1;temp.height=1;const o=get('sm-overlay');o.width=c.width;o.height=c.height;shownPage=current;get('sm-sheet').hidden=false;update();status('Tap a scale above to change the color comparison.');
  }catch(e){if(!closed&&token===epoch)status(e.message||'Could not render this page.')}
 }
 async function scan(){
  if(busy)return;busy=true;const token=++epoch;const trigger=d.querySelector('[data-sm="scan"]');trigger.disabled=true;
  const tuning=get('sm-tune').value,shift=+get('sm-shift').value;
  try{const r=await StudioScreenshot.readScaleMap(blob,tuning,shift,status,()=>!closed&&token===epoch);if(closed||token!==epoch)return;
   result=r;current=Math.min(current,r.pages.length);await onSave(r);if(closed)return;await show();
  }catch(e){if(!closed)status(e.message||'Could not read this PDF.')}finally{busy=false;if(!closed)trigger.disabled=false}
 }
 d.addEventListener('click',e=>{const b=e.target.closest('[data-sm]');if(!b)return;const a=b.dataset.sm;if(a==='close'){close();return}if(a==='scan'){scan();return}if(busy||!result)return;if(a==='prev'||a==='next'){current+=a==='prev'?-1:1;current=Math.min(result.pages.length,Math.max(1,current));show()}});
 d.addEventListener('change',e=>{if(e.target.id.startsWith('sm-root')||e.target.id.startsWith('sm-type'))update();else status('Tap Analyze original PDF again to apply the changed tuning or capo.')});
 if(result?.pages.length){current=Math.min(current,result.pages.length);show()}else status('Select the tuning and two scales, then analyze. The PDF stays on this device.');
}
window.StudioScaleMap={open,overview,build,gauge,tally,category,seeds,MUSE};
})();
