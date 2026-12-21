/* Fretboard Studio personal equipment collection and song-specific tone recipes.
   Settings are listening-based starting points, not reproductions of artists' actual rigs. */
(function(){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AMPS=[
 {id:'gtx',name:'Fender Mustang GTX50',short:'Mustang GTX50',spec:'50W modeling combo · 12″ speaker',role:'Flexible, full-range home guitar tone with Fender models and onboard effects.',manual:'https://www.fmicassets.com/Damroot/Original/10001/OM_2310700000_Mustang_GTX_expanded_manual_ENGLISH.pdf'},
 {id:'champion',name:'Fender Champion 20',short:'Champion 20',spec:'20W combo · 8″ speaker',role:'Fast, simple practice tones with physical voice and effects controls.',manual:'https://www.fmicassets.com/Damroot/Original/10001/OM_233020XX00_Champion_20_EU.pdf'},
 {id:'katana',name:'BOSS Katana Head MkII',short:'Katana Head MkII',spec:'Built-in 5″ monitor · no external cab',role:'Quiet home lead practice with adjustable gain, EQ and onboard effects.',manual:'https://www.boss.info/us/products/katana-head_mk2/'}
];
const amp=id=>AMPS.find(a=>a.id===id);
const r=(id,voice,settings,fx,why,setup,tweak)=>({id,voice,settings,fx,why,setup,tweak});
const RECIPES={
 muse:{
  guitar:'Fender Player II Stratocaster HSS · Ocean Turquoise',short:'Stratocaster HSS',pickup:'Neck single-coil for the intro and verse; try the bridge humbucker for a thicker chorus.',controls:'Volume 8–9, tone 7–8 for softer highs.',
  why:'The clean neck pickup preserves the space between the sustained bass and the high notes. A near-clean amp gives the A-major/minor blues colors room to breathe; a touch of grit responds to stronger picking.',
  alt:'Mahogany Telecaster, neck pickup (if fitted): keep the gain low and reduce treble if it sounds sharp. An acoustic is fine unplugged for note and chord drills, but will not reproduce the electric tone.',
  technique:'Play the quieter picked notes first. Let the bass ring, then listen for the change from C to C♯; use the slight crunch only to emphasize bigger attacks.',
  presets:[
   r('gtx',"'65 Deluxe Reverb",[['Gain',3],['Bass',4],['Middle*',5],['Treble',5]],'Spring-style reverb, low amount (about 2/10). Delay and heavy drive off.','The clear, rounded Fender model keeps the intro articulate without flattening the dynamics. The 12″ combo gives the lower notes more body.','Choose the amp model on the GTX or in Fender Tone. *Set Middle only if exposed by the model. Start master low. Save a copy as “Falling Down – Clean Blues.”','If the bass overwhelms the upper notes, reduce Bass first; if the chorus needs a little bite, raise Gain by one step.'),
   r('champion',"'65 Deluxe · Voice 05",[['Gain',3],['Bass',4],['Treble',5],['FX Level',2]],'FX Select: Spring Reverb (04).','A quick practice setting that emphasizes definition and the guitar’s own dynamics.','Use the Voice and FX Select knobs on the panel. Begin with Volume low. The Champion has no separate middle knob.','If it becomes too bright, turn the guitar tone down slightly before adding gain.'),
   r('katana','CLEAN · Variation off',[['Gain',3],['Bass',4],['Middle',5],['Treble',5],['Presence',4],['Reverb',2]],'Booster, Mod, FX and Delay off. Light reverb only.','The clean character supports delicate chord tones and controlled bends at low room volume.','Use PANEL, 0.5 W and the built-in speaker; start Master low and raise gently. No cabinet needed.','Try CRUNCH at low gain only for a stronger chorus; go back to CLEAN for the intro.')
  ]
 },
 bon:{
  guitar:'Gibson Les Paul Studio',short:'Les Paul Studio',pickup:'Bridge humbucker, tone slightly rolled back. Try the neck pickup for a rounder, softer intro.',controls:'Volume 9–10, tone 6–8.',
  why:'Humbuckers provide fuller mids and help the long bends sustain. Moderate lead gain and subtle delay/reverb support the singing lead without hiding pitch errors, releases and rests.',
  alt:'Ocean Turquoise Stratocaster HSS: use its bridge humbucker with tone around 7 for a brighter, clearer lead. A Martin or PRS acoustic works for straight-note practice; use unbent target notes when high-fret bends are difficult.',
  technique:'Match the target fret before bending; establish a steady pitch before adding vibrato. Dial effects back during bend practice so pitch and unwanted string noise stay audible.',
  presets:[
   r('katana','LEAD · Variation off',[['Gain',4.5],['Bass',4],['Middle',7],['Treble',5],['Presence',4],['Reverb',2],['Delay',2]],'Low-mix delay around 300 ms (tap or set in BOSS Tone Studio) and a little plate/room reverb. Leave Booster, Mod and FX off initially.','LEAD supplies enough sustain for held notes; the midrange keeps the bend audible through the small internal monitor.','Use PANEL, 0.5 W and the built-in speaker, no external cabinet. Begin with Master low. Save to a channel only after listening and choosing an unused slot.','If a note sounds harsh, lower Presence or guitar tone. If gain masks the start of each note, lower Gain; use less delay during drills.'),
   r('gtx','Super-Sonic',[['Gain',4.5],['Bass',4],['Middle*',7],['Treble',5]],'Light digital delay (about 300 ms, low mix) and plate/room-style reverb (2/10).','The smooth lead model and 12″ combo provide body and a spacious ballad sound.','Choose Super-Sonic in the amp model menu, then add delay and reverb on the GTX/Fender Tone. *Set Middle if present. Start master low; save as “Bed of Roses – Lead.”','Keep repeats quiet enough that you hear the first note clearly; raise sustain with technique rather than large gain increases.'),
   r('champion',"80s British · Voice 09",[ ['Gain',4],['Bass',4],['Treble',5],['FX Level',2]],'FX Select: Delay + Reverb (10). Tap a short-to-moderate delay time around 300 ms.','British-style drive is a useful compact-amp approximation of a sustained rock-ballad lead.','Set the Voice and FX Select knobs; start Volume low. There is no separate middle or independent delay/reverb mix on this amp.','If the tone is too compressed, lower Gain or try the 70s British voice (08).')
  ]
 },
 santana:{
  guitar:'Gibson Les Paul Studio',short:'Les Paul Studio',pickup:'Neck humbucker. Keep the bridge pickup as an optional brighter solo or rhythmic contrast.',controls:'Volume 9–10, tone 6–7.',
  why:'A neck humbucker and mid-forward amp emphasize the rounded, vocal D-minor lead. Controlled overdrive supports sustained bends and vibrato without smearing the rhythm. These are practical Santana-inspired tones, not a claim about his recorded equipment.',
  alt:'Ocean Turquoise Stratocaster HSS: use its bridge humbucker, roll the tone back and lower treble for a similar fuller lead. Use an acoustic unplugged to learn the D-minor note and chord relationships first.',
  technique:'Let the notes sing; check bent notes against their unbent targets and add slow, controlled vibrato. Avoid excessive gain—the repeated minor-key melody needs clarity.',
  presets:[
   r('katana','LEAD · Variation off',[['Gain',4.5],['Bass',4],['Middle',8],['Treble',4],['Presence',3],['Reverb',2]],'Small-room/plate-style reverb. Start with Booster, Mod, FX and Delay off; add a tiny delay only if a longer note needs space.','The high mids and softened top end bring out the singing lead with controlled sustain.','Use PANEL, 0.5 W, built-in speaker only, and low Master. Dial in the LEAD character before adding effects. Save as a new channel only if desired.','If the internal speaker sounds boxy, reduce Middle slightly rather than boosting Bass. For the rhythm part try CLEAN or CRUNCH with lower gain.'),
   r('gtx','Super-Sonic',[['Gain',4.5],['Bass',4],['Middle*',8],['Treble',4]],'Light room/plate-style reverb, around 2/10; very light delay optional. No heavy fuzz.','Fuller combo speaker with a mid-rich, smooth lead voice for the slow phrases and solos.','Choose Super-Sonic as a starting amp model. *Set Middle if available. Start master low; save a copy as “Black Magic Woman – Warm Lead.”','If it sounds too distorted, lower Gain until a softly picked note cleans up; tweak the guitar tone before boosting bass.'),
   r('champion',"70s British · Voice 08",[ ['Gain',4],['Bass',4],['Treble',4],['FX Level',2]],'FX Select: Reverb Hall (03) or Spring Reverb (04), low level.','A warm drive approximation with simple EQ; concentrate on phrasing and bend pitch.','Select the British voice on the panel, start Volume low, and use the guitar tone knob for warmth. The Champion lacks a separate middle control.','If sustain is weak, raise Gain a small amount; if the top end gets sharp, turn guitar tone down slightly.')
  ]
 }
};
function ampCard(a,i){
 return '<article class="studio-amp-card"><div class="studio-amp-photo" style="--amp-x:'+i*50+'%" role="img" aria-label="'+esc(a.name)+' studio portrait"></div><div class="studio-amp-body"><h3>'+esc(a.name)+'</h3><small>'+esc(a.spec)+'</small><p>'+esc(a.role)+'</p></div></article>';
}
function home(){
 const rack=document.getElementById('studio-amp-rack');if(rack)rack.innerHTML=AMPS.map(ampCard).join('');
}
function preset(p,index){
 const a=amp(p.id);if(!a)return '';
 const knobs=p.settings.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'<small>/10</small></dd><span aria-hidden="true" class="sg-meter"><i style="width:'+value*10+'%"></i></span></div>').join('');
 return '<details class="ss-level sg-preset" '+(index===0?'open':'')+'><summary><span><b>'+esc(a.name)+'</b><small>'+esc(p.voice)+'</small></span><span class="sg-rec">'+(index===0?'Recommended':'Alternative')+'</span></summary><div class="sg-preset-body"><p class="sg-description">'+esc(p.why)+'</p><dl class="sg-knobs">'+knobs+'</dl><p><strong>Effects:</strong> '+esc(p.fx)+'</p><p><strong>How to set it:</strong> '+esc(p.setup)+'</p><p><strong>Listen and adjust:</strong> '+esc(p.tweak)+'</p><a class="sg-manual" target="_blank" rel="noopener noreferrer" href="'+esc(a.manual)+'">Amp reference</a></div></details>';
}
function renderSong(key){
 const g=RECIPES[key];if(!g)return '';
 const recommended=amp(g.presets[0].id);
 return '<details class="ss-level sg-card" aria-label="Gear and tone"><summary><span><b>Gear &amp; tone</b><small>'+esc(g.short+' + '+recommended.short)+'</small></span></summary><div class="sg-content"><div class="sg-heading"><h4>Your guitar</h4><strong>'+esc(g.guitar)+'</strong></div><div class="sg-guitar-row"><div><small>Pickup selection</small><p>'+esc(g.pickup)+'</p></div><div><small>Guitar controls</small><p>'+esc(g.controls)+'</p></div></div><p><strong>Why this works:</strong> '+esc(g.why)+'</p><h4>Choose your amplifier</h4><p class="ss-muted sg-note">These are suggested starting settings on a 0–10 scale, not factory presets or exact studio settings. Use onboard effects; start volume/master low and adjust by ear. On the Katana, use its built-in speaker only.</p>'+g.presets.map(preset).join('')+'<div class="sg-alternate"><p><strong>Another guitar:</strong> '+esc(g.alt)+'</p><p><strong>Technique tip:</strong> '+esc(g.technique)+'</p></div></div></details>';
}
window.StudioGear={renderSong,home,_test:{AMPS,RECIPES}};
home();
})();
