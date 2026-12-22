/* Local screenshot OCR for Fretboard Studio. No image or API key leaves the device.
   Tesseract's pinned runtime and English language data load on demand. */
(function (root) {
  'use strict';
  const VERSION='5.1.1';
  const CDN='https://cdn.jsdelivr.net/npm/';
  const NAMES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const TUNINGS={
    guitar:[4,11,7,2,9,4],dropd:[4,11,7,2,9,2],
    uke:[9,4,0,7],bari:[4,11,7,2]
  };
  let library=null;
  function loadOCR(){
    if(root.Tesseract)return Promise.resolve(root.Tesseract);
    if(!library)library=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=CDN+'tesseract.js@'+VERSION+'/dist/tesseract.min.js';
      script.async=true;
      const timer=setTimeout(()=>{script.remove();reject(new Error('The text reader did not load. Check your internet connection and try again.'));},25000);
      script.onload=()=>{clearTimeout(timer);root.Tesseract?resolve(root.Tesseract):reject(new Error('The text reader is unavailable.'))};
      script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('Could not download the text reader. Check your internet connection.'))};
      document.head.appendChild(script);
    }).catch(e=>{library=null;throw e});
    return library;
  }
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function decode(file){
    return new Promise((resolve,reject)=>{
      const url=URL.createObjectURL(file),im=new Image();
      im.onload=()=>{
        try{
          const scale=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=canvas(Math.max(1,Math.round(im.naturalWidth*scale)),Math.max(1,Math.round(im.naturalHeight*scale)));
          const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
          resolve(c);
        }catch(e){reject(e)}finally{URL.revokeObjectURL(url)}
      };
      im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('This image could not be opened. Try a PNG or JPEG screenshot.'))};im.src=url;
    });
  }
  // Normalize light/dark screenshots, preserve colored chord glyphs.
  function binary(c,colorOnly=false){
    const w=c.width,h=c.height,src=c.getContext('2d').getImageData(0,0,w,h).data;
    const gray=new Uint8Array(w*h);
    let dark=0,light=0;
    for(let i=0;i<gray.length;i++){
      const j=i*4,v=Math.round(.299*src[j]+.587*src[j+1]+.114*src[j+2]);
      gray[i]=v;if(v<100)dark++;if(v>155)light++;
    }
    const invert=dark>light;
    const out=canvas(w,h),ctx=out.getContext('2d',{willReadFrequently:true}),pixels=ctx.createImageData(w,h);
    let ink=0;
    for(let i=0;i<gray.length;i++){
      const j=i*4,r=src[j],g=src[j+1],b=src[j+2],sat=Math.max(r,g,b)-Math.min(r,g,b);
      const isInk=colorOnly?(sat>=45&&Math.max(r,g,b)>85&&r>b+12&&g>b-10):(invert?gray[i]>125:gray[i]<195);
      const v=isInk?0:255;if(isInk)ink++;
      pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=v;pixels.data[j+3]=255;
      gray[i]=isInk?1:0;
    }
    ctx.putImageData(pixels,0,0);
    return {canvas:out,ink:gray,w,h,fraction:ink/(w*h)};
  }
  function metadata(text){
    const result=[];const normalized=String(text||'').replace(/[♯]/g,'#').replace(/♭/g,'b');
    const key=normalized.match(/\bkey(?:\s*[:=]\s*|\s+)([A-G][#b]?(?:\s*(?:major|minor|maj|min|m))?)(?![a-z])/i);
    if(key)result.push('Key: '+key[1].trim().replace(/^([a-g])/i,m=>m.toUpperCase()));
    const capo=normalized.match(/\bcapo\s*(?::|on|at|=)?\s*(?:fret\s*)?(\d{1,2}|[ivx]{1,4})(?:st|nd|rd|th)?\b/i);
    if(capo)result.push('Capo: '+capo[1]);
    if(/half[\s-]*step\s*down|\b(?:Eb|E♭)\s*tuning|tuning\s*:\s*Eb\b/i.test(text))result.push('Half-step down');
    return result;
  }
  const CHORD=/^[A-G][#b♯♭]?(?:(?:maj|min|dim|aug|sus|add|m|M|°|ø|\+|-|Δ|[0-9]|[b#♭♯(),]){0,9})(?:\/[A-G][#b♯♭]?)?$/;
  function chordToken(s){
    s=String(s||'').replace(/^[\[({]+|[\]};:.,]+$/g,'').replace(/♯/g,'#').replace(/♭/g,'b');
    if(/^([A-G])(?:[♮])$/.test(s))s=s[0];
    return CHORD.test(s)?s:'';
  }
  function chordsFromText(text,isolated=false){
    const result=[];
    for(const line of String(text||'').split(/\r?\n/)){
      if(/\b(?:tuning|capo|key|tempo|bpm|difficulty|author|strumming|chords used)\b/i.test(line))continue;
      const inline=[...line.matchAll(/\[([^\]\s]+)\]/g)].map(m=>chordToken(m[1])).filter(Boolean);
      if(inline.length){result.push(...inline);continue}
      const tokens=line.trim().split(/[\s|]+/).filter(t=>t&&!/^(?:[-–—]+|x\d+|\d+x|N\.?C\.?|[()]+)$/i.test(t));
      const got=tokens.map(chordToken).filter(Boolean);
      // Prefer chord-only lines, exclude single-word lyric "A" unless using a color mask.
      if(got.length && (isolated ? got.length/tokens.length>=.5 : got.length/tokens.length>=.75 && (got.length>1||got[0]!=='A')))result.push(...got);
    }
    return result;
  }
  function tabFromText(text,tuning){
    const rows=[];let group=[];
    function flush(){
      if(group.length===tuning.length){
        const entries=[];
        group.forEach((line,row)=>{for(const m of line.matchAll(/\d{1,3}/g)){const fret=+m[0];if(fret<=24)entries.push({pos:m.index,n:(tuning[row]+fret)%12})}});
        entries.sort((a,b)=>a.pos-b.pos);rows.push(...entries.map(e=>e.n));
      }
      group=[];
    }
    for(const line of String(text||'').split(/\r?\n/)){
      const trimmed=line.trim().replace(/^[eEbBgGdDaAcCfF][#b]?\s*[|:]/,'').replace(/[—–_]/g,'-');
      if((trimmed.match(/-/g)||[]).length>=3&&/^[|:\s\-\d.xhpb\\/r~()]+$/i.test(trimmed)){
        group.push(trimmed);if(group.length===tuning.length)flush();
      }else if(trimmed)flush();
    }
    flush();return rows;
  }
  // Find groups of equally spaced horizontal string rows, not five-line music staves.
  function findRows(mask,count,minCoverage=.36){
    const {w,h,ink}=mask,peaks=[];
    for(let y=0;y<h;y++){
      let sum=0,run=0,longest=0;
      for(let x=Math.round(w*.025);x<w*.975;x++){
        if(ink[y*w+x]){sum++;run++;longest=Math.max(longest,run)}else run=0;
      }
      if(sum>=w*minCoverage&&(longest>=w*Math.min(.15,minCoverage*.6)||sum>=w*Math.max(minCoverage,.55))){
        const last=peaks[peaks.length-1];
        if(last&&y-last.end<=2){last.end=y;last.y=(last.start+y)/2;last.score=Math.max(sum,last.score)}
        else peaks.push({start:y,end:y,y,score:sum});
      }
    }
    const candidates=[];
    for(let i=0;i<peaks.length;i++){
      for(let j=i+1;j<peaks.length;j++){
        const spacing=peaks[j].y-peaks[i].y;
        if(spacing<8)continue;if(spacing>100)break;
        const group=[peaks[i],peaks[j]];
        for(let k=2;k<count;k++){
          const ideal=peaks[i].y+spacing*k;
          const next=peaks.find(p=>p.y>group[group.length-1].y+spacing*.5&&Math.abs(p.y-ideal)<=Math.max(2,spacing*.14));
          if(!next)break;group.push(next);
        }
        if(group.length!==count)continue;
        let score=group.reduce((s,p)=>s+p.score,0);
        const residual=group.reduce((s,p,k)=>s+Math.abs(p.y-group[0].y-k*spacing),0);
        score-=residual*w*.03;
        candidates.push({rows:group,spacing,score});
      }
    }
    const chosen=[];
    candidates.sort((a,b)=>b.score-a.score);
    for(const g of candidates){
      const low=g.rows[0].y,high=g.rows[count-1].y;
      if(!chosen.some(p=>p.rows[0].y<=high&&p.rows[count-1].y>=low))chosen.push(g);
      if(chosen.length>=10)break;
    }
    return chosen.sort((a,b)=>a.rows[0].y-b.rows[0].y);
  }
  function rowImage(mask,g,p){
    const {w,h,ink}=mask,half=Math.floor(g.spacing*.48),top=Math.max(0,Math.round(p.y)-half),bottom=Math.min(h,Math.round(p.y)+half+1);
    const out=canvas(w,bottom-top),ctx=out.getContext('2d'),im=ctx.createImageData(w,bottom-top);
    const bars=new Uint8Array(w),center=Math.round(p.y),dist=Math.round(g.spacing);
    for(let x=0;x<w;x++){
      let above=0,below=0;
      for(let k=2;k<=dist-2;k++){
        if(center-k>=0&&ink[(center-k)*w+x])above++;
        if(center+k<h&&ink[(center+k)*w+x])below++;
      }
      if(above>=dist*.72||below>=dist*.72)bars[x]=1;
    }
    for(let y=top;y<bottom;y++)for(let x=0;x<w;x++){
      let black=ink[y*w+x]&&!bars[x];
      // Remove string lines while keeping digit strokes where they cross the line.
      if(black&&y>=p.start-1&&y<=p.end+1){
        let nearby=false;
        for(let dx=-1;dx<=1&&!nearby;dx++){
          const xx=x+dx;if(xx<0||xx>=w)continue;
          for(let dy=2;dy<=Math.max(2,Math.min(5,half-1));dy++){
            if((p.start-dy>=top&&ink[(p.start-dy)*w+xx])||(p.end+dy<bottom&&ink[(p.end+dy)*w+xx])){nearby=true;break}
          }
        }
        if(!nearby)black=0;
      }
      // Remove vertical barlines (usually span several strings).
      if(black && y>=3&&y<h-3 && ink[(Math.max(0,Math.round(p.y-g.spacing*.43)))*w+x] && ink[(Math.min(h-1,Math.round(p.y+g.spacing*.43)))*w+x])black=0;
      const i=((y-top)*w+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=black?0:255;im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);return out;
  }
  // Pack glyphs separated on the music page into normal text spacing for OCR.
  function regions(c,minHeight=5){
    const w=c.width,h=c.height,src=c.getContext('2d').getImageData(0,0,w,h).data;
    const ink=(x,y)=>src[(y*w+x)*4]<100;
    const bands=[];let a=-1,last=-1;
    for(let y=0;y<h;y++){
      let n=0;for(let x=0;x<w;x++)if(ink(x,y))n++;
      if(n>=2){if(a<0)a=y;last=y}else if(a>=0&&y-last>2){if(last-a+1>=minHeight)bands.push([a,last]);a=-1}
    }
    if(a>=0&&last-a+1>=minHeight)bands.push([a,last]);
    const rows=[];
    for(const [y0,y1] of bands){
      const bh=y1-y0+1,maxGap=Math.max(3,Math.min(15,Math.round(bh*.4))),out=[];
      let start=-1,end=-1;
      function push(){
        if(start<0)return;
        let lo=y1,hi=y0;for(let x=start;x<=end;x++)for(let y=y0;y<=y1;y++)if(ink(x,y)){lo=Math.min(lo,y);hi=Math.max(hi,y)}
        if(hi-lo+1>=minHeight && end-start+1>=2 && end-start+1<bh*10)out.push({x:start,y:lo,w:end-start+1,h:hi-lo+1});
      }
      for(let x=0;x<w;x++){
        let n=0;for(let y=y0;y<=y1;y++)if(ink(x,y))n++;
        if(n){if(start<0)start=x;end=x}else if(start>=0&&x-end>maxGap){push();start=-1}
      }
      push();
      if(out.length)rows.push(out);
    }
    return rows;
  }
  function pack(c,rows){
    const rh=62,lines=[];let height=0,w=1;
    for(const row of rows){
      let x=16,packed=[];
      for(const b of row){const scale=Math.min(4,32/b.h),dw=Math.max(1,Math.round(b.w*scale));
        if(x+dw>2700&&packed.length){lines.push(packed);w=Math.max(w,x);x=16;packed=[]}
        packed.push({...b,px:x,pw:dw,ph:Math.round(b.h*scale)});x+=dw+32;
      }
      if(packed.length){lines.push(packed);w=Math.max(w,x)}
    }
    height=rh*lines.length||1;
    const out=canvas(w,height),ctx=out.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,out.width,out.height);
    lines.forEach((line,row)=>line.forEach(b=>ctx.drawImage(c,b.x,b.y,b.w,b.h,b.px,row*rh+15,b.pw,b.ph)));
    return out;
  }
  async function readChordRegions(worker,c,rows,active){
    const result=[];
    await worker.setParameters({tessedit_pageseg_mode:'8',tessedit_char_whitelist:'ABCDEFGabcdefg#bmsuiajdng+0123456789/()'});
    for(const b of rows.flat().filter(b=>b.w/b.h>=.2&&b.w/b.h<6).slice(0,80)){
      if(!active())break;
      const scale=Math.min(4,42/b.h),w=Math.round(b.w*scale),h=Math.round(b.h*scale),tile=canvas(w+40,h+40),ctx=tile.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,tile.width,tile.height);ctx.drawImage(c,b.x,b.y,b.w,b.h,20,20,w,h);
      const {data}=await worker.recognize(tile,{}, {text:true});
      const chord=chordToken(data.text.trim());
      if(chord&&data.confidence>=22)result.push(chord);
    }
    return result;
  }
  async function readDigits(worker,c,progress,isActive){
    const boxes=regions(c,5).flat().filter(b=>b.w/b.h>.18&&b.w/b.h<2.15&&b.h<c.height*.88).slice(0,100);
    if(!boxes.length)return [];
    // Each fret gets an independent crop; OCR may ignore a lone digit on a wide line.
    const found=[];
    for(const b of boxes){
      if(!isActive())break;
      const scale=Math.min(4,40/b.h),w=Math.max(1,Math.round(b.w*scale)),h=Math.max(1,Math.round(b.h*scale));
      const tile=canvas(w+36,h+36),ctx=tile.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,tile.width,tile.height);ctx.drawImage(c,b.x,b.y,b.w,b.h,18,18,w,h);
      const {data}=await worker.recognize(tile,{}, {text:true});
      const text=data.text.trim();
      if(/^\d{1,2}$/.test(text)&&+text<=24&&data.confidence>=26)found.push({x:b.x,f:+text});
    }
    return found;
  }
  async function graphicTab(worker,mask,tuning,progress,active){
    const groups=findRows(mask,tuning.length),notes=[];
    if(!groups.length)return notes;
    await worker.setParameters({tessedit_pageseg_mode:'8',tessedit_char_whitelist:'0123456789'});
    let budget=180;
    for(let gi=0;gi<groups.length&&budget>0;gi++){
      const g=groups[gi],entries=[];
      for(let row=0;row<g.rows.length&&budget>0;row++){
        if(!active())return notes;
        progress('Reading fret numbers ('+(gi+1)+'/'+groups.length+', string '+(row+1)+'/'+tuning.length+')…');
        const c=rowImage(mask,g,g.rows[row]);
        const frets=await readDigits(worker,c,progress,active);
        budget-=frets.length;
        frets.forEach(f=>entries.push({x:f.x,n:(tuning[row]+f.f)%12}));
      }
      entries.sort((a,b)=>a.x-b.x);notes.push(...entries.map(e=>e.n));
    }
    return notes;
  }
  async function read(c,kind,tuningId,progress,active=()=>true){
    const T=await loadOCR();if(!active())throw new Error('Scan cancelled.');
    let worker,timeout,expired=false;
    try {
      progress('Loading the on-device text reader…');
      const pending=T.createWorker('eng',1,{
        workerPath:CDN+'tesseract.js@'+VERSION+'/dist/worker.min.js',
        corePath:CDN+'tesseract.js-core@5.1.1',
        langPath:'https://tessdata.projectnaptha.com/4.0.0',
        logger:m=>{if(active()&&m.status==='recognizing text')progress('Reading screenshot… '+Math.round((m.progress||0)*100)+'%')}
      });
      pending.then(w=>{if(expired)w.terminate().catch(()=>{})}).catch(()=>{});
      worker=await Promise.race([pending,new Promise((_,rej)=>{timeout=setTimeout(()=>{expired=true;rej(new Error('The text reader took too long to load. Check your connection and try again.'))},75000)})]);
      clearTimeout(timeout);if(!active())throw new Error('Scan cancelled.');
      const mask=binary(c);
      await worker.setParameters({tessedit_pageseg_mode:'11',tessedit_char_whitelist:''});
      const {data}=await worker.recognize(mask.canvas,{}, {text:true,blocks:true});
      if(!active())throw new Error('Scan cancelled.');
      const meta=metadata(data.text);
      if(kind==='tab'){
        const tuning=TUNINGS[tuningId]||TUNINGS.guitar;
        let notes=tabFromText(data.text,tuning);
        if(notes.length<3)notes=await graphicTab(worker,mask,tuning,progress,active);
        const key=meta.find(x=>x.startsWith('Key:'));
        const result=[...meta,notes.length?'Notes: '+notes.map(n=>NAMES[n]).join(' '):''].filter(Boolean).join('\n');
        return {text:notes.length||key?result:'',count:notes.length,kind:'tab',key:!!key};
      }
      let chords=chordsFromText(data.text);
      const colors=binary(c,true);
      if(colors.fraction>.001&&colors.fraction<.16){
        progress('Checking highlighted chord names…');
        const rows=regions(colors.canvas,6);
        const packed=pack(colors.canvas,rows);
        await worker.setParameters({tessedit_pageseg_mode:'6'});
        const {data:colored}=await worker.recognize(packed,{}, {text:true});
        let candidates=chordsFromText(colored.text,true);
        const per=await readChordRegions(worker,colors.canvas,rows,active);
        if(per.length>candidates.length)candidates=per;
        if(candidates.length>=2&&new Set(candidates).size>=2 && candidates.length>=chords.length*.75)chords=candidates;
      }
      const key=meta.some(x=>x.startsWith('Key:'));
      return {text:chords.length||key?[...meta,chords.join(' ')].filter(Boolean).join('\n'):'',count:chords.length,kind:'chords',key};
    }finally{clearTimeout(timeout);if(worker)await worker.terminate().catch(()=>{})}
  }
  // PDF import stays local. Native PDF glyph positions avoid OCR guessing
  // when the score has an embedded text layer (as Ultimate Guitar Pro does).
  const PDF_CDN=CDN+'pdfjs-dist@4.10.38/build/';
  let pdfLoader=null;
  const isPDF=f=>f?.type==='application/pdf'||/\.pdf$/i.test(f?.name||'');
  function loadPDF(){
    if(!pdfLoader)pdfLoader=import(PDF_CDN+'pdf.min.mjs').then(p=>{
      p.GlobalWorkerOptions.workerSrc=PDF_CDN+'pdf.worker.min.mjs';return p;
    }).catch(()=>{pdfLoader=null;throw new Error('Could not load the PDF reader. Check your internet connection and try again.')});
    return pdfLoader;
  }
  function pageSelection(range,total){
    const raw=String(range||'').trim();
    if(!raw)return Array.from({length:Math.min(total,6)},(_,i)=>i+1);
    const selected=new Set();
    for(const part of raw.replace(/[–—]/g,'-').split(',')){
      const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if(!m)throw new Error('Enter PDF page numbers like 1-3 or 1,3.');
      const a=+m[1],b=+(m[2]||m[1]);
      if(a<1||b<a||b>total)throw new Error('This PDF has '+total+' pages. Choose pages 1–'+total+'.');
      if(b-a>=6)throw new Error('Read up to six pages per import. Create a new excerpt for more pages.');
      for(let i=a;i<=b;i++)selected.add(i);
    }
    if(selected.size>6)throw new Error('Read up to six pages per import.');
    return [...selected].sort((a,b)=>a-b);
  }
  function nativeTab(items,viewport,groups,tuning,w){
    const notes=[];
    // PDF.js text baseline is not glyph center. For ordinary fret digits
    // the center is roughly 0.35 em above baseline; reject numbers between rows.
    for(const group of groups){
      const entries=[];
      for(const item of items){
        if(!item.str||!item.transform)continue;
        const raw=item.str.trim();
        if(!/^\d{1,2}(?:\s+\d{1,2})*$/.test(raw))continue;
        const [x,y]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
        const height=Math.abs(item.height||Math.hypot(item.transform[2],item.transform[3]))*viewport.scale;
        if(height<group.spacing*.55||height>group.spacing*1.8||x<w*.04)continue;
        const center=y-height*.35;
        let row=-1,d=Infinity;
        group.rows.forEach((r,i)=>{const delta=Math.abs(r.y-center);if(delta<d){d=delta;row=i}});
        if(d>group.spacing*.20)continue;
        const nums=raw.split(/\s+/);
        nums.forEach((v,i)=>{if(+v<=24)entries.push({x:x+i*Math.max(1,item.width*viewport.scale/nums.length),n:(tuning[row]+ +v)%12})});
      }
      entries.sort((a,b)=>a.x-b.x);notes.push(...entries.map(e=>e.n));
    }
    return notes;
  }
  function nativeTabMarks(items,viewport,groups,tuning,w,h,shift=0){
    const marks=[],seen=new Set();
    for(let system=0;system<groups.length;system++){
      const group=groups[system];
      for(const item of items){
        const raw=item.str?.trim();if(!raw||!item.transform||!/^\(?\d{1,2}\)?(?:\s+\(?\d{1,2}\)?)*$/.test(raw))continue;
        const [x,y]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
        const height=Math.abs(item.height||Math.hypot(item.transform[2],item.transform[3]))*viewport.scale;
        if(height<group.spacing*.50||height>group.spacing*1.8||x<w*.025)continue;
        const center=y-height*.35;
        let row=-1,d=Infinity;group.rows.forEach((r,i)=>{const delta=Math.abs(r.y-center);if(delta<d){row=i;d=delta}});
        if(d>group.spacing*.23)continue;
        const spans=[...raw.matchAll(/\d{1,2}/g)],width=Math.max(height*.45,Math.abs(item.width||0)*viewport.scale),unit=width/Math.max(raw.length,1);
        for(const m of spans){const fret=+m[0];if(fret>24)continue;
          const left=x+m.index*unit,cy=group.rows[row].y,key=system+':'+row+':'+Math.round(left/(group.spacing*.12));
          if(seen.has(key))continue;seen.add(key);
          marks.push({pc:((tuning[row]+fret+shift)%12+12)%12,x:Math.max(0,(left-unit*.15)/w),y:Math.max(0,(cy-group.spacing*.40)/h),w:Math.max(2,unit*(m[0].length+.3))/w,h:group.spacing*.80/h,system:system+1});
        }
      }
    }
    return marks.sort((a,b)=>a.system-b.system||a.x-b.x||a.y-b.y);
  }
  async function readScaleMap(file,tuningId='guitar',shift=0,progress=()=>{},active=()=>true){
    const pdfjs=await loadPDF();if(!active())throw Error('Scan cancelled.');
    const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,enableXfa:false});
    try{
      const doc=await task.promise,pages=[],counts=Array(12).fill(0),max=Math.min(doc.numPages,30);
      for(let n=1;n<=max;n++){
        if(!active())throw Error('Scan cancelled.');progress('Reading page '+n+' of '+doc.numPages+'…');
        const p=await doc.getPage(n),base=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.min(4,2600/Math.max(base.width,base.height))}),c=canvas(Math.ceil(vp.width),Math.ceil(vp.height));
        const {items}=await p.getTextContent();await p.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport:vp,background:'white'}).promise;
        const tuning=TUNINGS[tuningId]||TUNINGS.guitar,mask=binary(c),strong=findRows(mask,tuning.length),extra=findRows(mask,tuning.length,.12);
        const similar=g=>!strong.length||strong.some(s=>Math.abs(s.spacing-g.spacing)/s.spacing<.15);
        const groups=[...strong,...extra.filter(g=>similar(g)&&!strong.some(s=>s.rows[0].y<=g.rows.at(-1).y&&s.rows.at(-1).y>=g.rows[0].y))].sort((a,b)=>a.rows[0].y-b.rows[0].y);
        const marks=nativeTabMarks(items,vp,groups,tuning,c.width,c.height,shift);
        marks.forEach(m=>counts[m.pc]++);pages.push({page:n,marks});
        c.width=1;c.height=1;p.cleanup();
      }
      return {v:1,counts,pages,totalPages:doc.numPages,tuning:tuningId,shift};
    }finally{await task.destroy().catch(()=>{})}
  }
  async function renderPdfPage(file,n,target){
    const pdfjs=await loadPDF(),task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,enableXfa:false});
    try{const doc=await task.promise,p=await doc.getPage(Math.max(1,Math.min(doc.numPages,n))),base=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.min(4,2400/Math.max(base.width,base.height))});
      target.width=Math.ceil(vp.width);target.height=Math.ceil(vp.height);await p.render({canvasContext:target.getContext('2d'),viewport:vp,background:'white'}).promise;p.cleanup();
    }finally{await task.destroy().catch(()=>{})}
  }
  function textLines(items,viewport){
    const rows=[];
    for(const item of items){
      if(!item.str?.trim()||!item.transform)continue;
      const [x,y]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
      const height=Math.abs(item.height||12)*viewport.scale;
      let row=rows.find(r=>Math.abs(r.y-y)<=Math.max(1,Math.min(5,height*.22)));
      if(!row){row={y,items:[]};rows.push(row)}
      row.items.push({x,text:item.str.trim()});
    }
    return rows.sort((a,b)=>a.y-b.y).map(r=>r.items.sort((a,b)=>a.x-b.x).map(i=>i.text).join(' ')).join('\n');
  }
  async function readPDF(file,kind,tuningId,range,progress,active=()=>true){
    progress('Opening PDF on your device…');
    const pdfjs=await loadPDF();if(!active())throw new Error('Scan cancelled.');
    const data=new Uint8Array(await file.arrayBuffer());
    const task=pdfjs.getDocument({data,isEvalSupported:false,enableXfa:false});
    let doc;
    try{
      doc=await task.promise;
      const selected=pageSelection(range,doc.numPages),materials=[],meta=new Set(),unreadable=[];
      let count=0,nativePages=0;
      const tuning=TUNINGS[tuningId]||TUNINGS.guitar;
      for(const n of selected){
        if(!active())throw new Error('Scan cancelled.');
        const report=m=>progress('PDF page '+n+'/'+doc.numPages+' · '+m);
        report('Reading music…');
        const page=await doc.getPage(n),base=page.getViewport({scale:1});
        const viewport=page.getViewport({scale:Math.min(4,2600/Math.max(base.width,base.height))});
        const {items}=await page.getTextContent();
        const lines=textLines(items,viewport);
        metadata(lines).forEach(m=>meta.add(m));
        let values=kind==='tab'?tabFromText(lines,tuning):chordsFromText(lines);
        let c=null;
        if(kind==='tab'&&values.length<3){
          c=canvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
          await page.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport,background:'white'}).promise;
          values=nativeTab(items,viewport,findRows(binary(c),tuning.length),tuning,c.width);
        }
        if(values.length>=2){
          nativePages++;count+=values.length;
          materials.push(kind==='tab'?'Notes: '+values.map(v=>NAMES[v]).join(' '):values.join(' '));
        }else{
          if(!c){c=canvas(Math.ceil(viewport.width),Math.ceil(viewport.height));await page.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport,background:'white'}).promise}
          const found=await read(c,kind,tuningId,report,active);
          if(found.text){materials.push(found.text);count+=found.count}else unreadable.push(n);
        }
        page.cleanup();
        if(c){c.width=1;c.height=1}
      }
      const text=[...meta,...materials].join('\n');
      const info='Pages '+selected.join(', ')+' of '+doc.numPages+'. '+(nativePages?'Used embedded text on '+nativePages+' page'+(nativePages===1?'':'s')+'. ':'')+(unreadable.length?'No music read on page(s) '+unreadable.join(', ')+'. ':'')+(!String(range||'').trim()&&doc.numPages>6?'Only the first six pages were scanned; choose another range for the rest. ':'');
      return {text:count||[...meta].some(m=>m.startsWith('Key:'))?text:'',count,kind,key:[...meta].some(m=>m.startsWith('Key:')),info};
    }finally{await task.destroy().catch(()=>{})}
  }
  root.StudioScreenshot={decode,read,readPDF,isPDF,metadata,chordsFromText,tabFromText,findRows,nativeTab,nativeTabMarks,readScaleMap,renderPdfPage,pageSelection,TUNINGS};
})(typeof window!=='undefined'?window:globalThis);
