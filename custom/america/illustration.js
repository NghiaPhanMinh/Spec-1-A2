// What the Ink Cannot Erase. Combinatorial generative painting with tactile desk tools
// (typewriter, ink spill, redaction marker, rubber stamp), top-edge landscape blending,
// step-by-step painting reveal (no pencil sketch), and souvenir postcard capture.
const nextAmericaPrint=(()=>{
 const recent=[],bags=[[],[],[],[]]
 const roll=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
 function draw(index,count,avoid){
  const bag=bags[index]
  if(!bag.length)for(let i=0;i<count;i++)bag.push(i)
  const choices=bag.filter(v=>!recent.slice(-avoid).some(row=>row[index]===v))
  const value=choices[roll(choices.length)]
  bag.splice(bag.indexOf(value),1)
  return value
 }
 return ()=>{
  // Independent non-repeating bags: surface (9), botanical architecture (8), ground (2), intensity (4)
  const s=draw(0,9,3),a=draw(1,8,3),g=draw(2,2,1),intensity=draw(3,4,1)
  recent.push([s,a,g,intensity]);if(recent.length>3)recent.shift()
  return roll(7456540)*576+intensity*144+g*72+a*9+s
 }
})()

function notebookIllustration(host,studio){
 const W=1536,H=960,title='What the Ink Cannot Erase'
 const families=['Monumental Specimen','Macro Botanical','Diagonal Flow','Rising Botanical Rhythm',
  'Botanical Enclosure','Framed Path','Asymmetrical Clusters','Meadow Drift']

 // Place the "Take the picture of the painting" postcard option at top-right, opposite the top-left BANNED stamp.
 const stampSocket=host.querySelector('.banned-stamp-socket')
 const snapBtn=document.createElement('button')
 snapBtn.type='button'
 snapBtn.className='america-postcard-cta'
 snapBtn.setAttribute('aria-label','Take the picture of the painting as a postcard')
 snapBtn.innerHTML=`<span class="pc-thumb" aria-hidden="true">
   <svg viewBox="0 0 120 80" fill="none">
    <rect x="3" y="3" width="114" height="74" rx="2" fill="#efe6d8" stroke="#472c23" stroke-width="2.2"/>
    <rect x="9" y="9" width="102" height="62" stroke="#823730" stroke-width="1.4" stroke-dasharray="3 2"/>
    <path d="M16 58 Q38 40 60 52 T104 46 V66 H16 Z" fill="#59688c" opacity=".55"/>
    <circle cx="88" cy="24" r="9" fill="#823730" opacity=".82"/>
    <path d="M40 62 C41 44 43 32 45 20 M45 20 L38 30 M45 20 L52 30 M43 36 L34 42 M44 38 L53 43" stroke="#efe6d8" stroke-width="2.4" stroke-linecap="round"/>
   </svg>
  </span>
  <span class="pc-cta-label">Take the picture of the painting</span>`
 if(stampSocket)stampSocket.append(snapBtn)

 const section=document.createElement('div')
 section.className='field-illustration'
 section.innerHTML=`
 <div class="field-stage">
  <canvas width="1536" height="960" role="img" aria-label="${title}"></canvas>
  <div class="field-tools" role="toolbar" aria-label="Painting effects">
   <button type="button" class="desk-tool tool-type" data-tool="type" aria-label="Apply typewriter legal text">
    <svg class="tool-art" viewBox="0 0 180 128" aria-hidden="true">
     <defs>
      <linearGradient id="tw-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c2a24"/><stop offset="1" stop-color="#1d120f"/></linearGradient>
      <linearGradient id="tw-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7ca84"/><stop offset=".5" stop-color="#b38840"/><stop offset="1" stop-color="#6b4a1e"/></linearGradient>
     </defs>
     <rect x="26" y="8" width="128" height="24" rx="5" fill="#2c221f" stroke="#160f0d" stroke-width="2"/>
     <rect x="14" y="14" width="14" height="12" rx="3" fill="url(#tw-brass)"/>
     <rect x="152" y="14" width="14" height="12" rx="3" fill="url(#tw-brass)"/>
     <rect x="44" y="4" width="92" height="30" rx="2" fill="#efe6d8" stroke="#946c52" stroke-width="1.4"/>
     <path d="M54 14 H124 M54 20 H116 M54 26 H120" stroke="#472c23" stroke-width="1.6" stroke-dasharray="14 4 22 4"/>
     <path d="M22 36 H158 L168 112 Q168 120 158 120 H22 Q12 120 12 112 Z" fill="url(#tw-body)" stroke="#120a08" stroke-width="2.2"/>
     <path d="M32 42 H148 L154 64 H26 Z" fill="#51382f" opacity=".75"/>
     <rect x="66" y="47" width="48" height="9" rx="2" fill="url(#tw-brass)"/>
     <g fill="#efe6d8" stroke="#8b6b45" stroke-width="1.8">
      <circle cx="42" cy="78" r="8"/><circle cx="62" cy="78" r="8"/><circle cx="82" cy="78" r="8"/><circle cx="102" cy="78" r="8"/><circle cx="122" cy="78" r="8"/><circle cx="142" cy="78" r="8"/>
      <circle cx="50" cy="96" r="8"/><circle cx="70" cy="96" r="8"/><circle cx="90" cy="96" r="8"/><circle cx="110" cy="96" r="8"/><circle cx="130" cy="96" r="8"/>
     </g>
     <rect x="52" y="109" width="76" height="7" rx="3.5" fill="#2c201c" stroke="url(#tw-brass)" stroke-width="1.4"/>
    </svg>
    <span class="tool-label">Typewriter</span>
   </button>

   <button type="button" class="desk-tool tool-ink" data-tool="ink" aria-label="Apply ink spill wash">
    <svg class="tool-art" viewBox="0 0 156 146" aria-hidden="true">
     <defs>
      <linearGradient id="ink-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a657f" stop-opacity=".65"/><stop offset=".5" stop-color="#222a40" stop-opacity=".95"/><stop offset="1" stop-color="#141724"/></linearGradient>
      <linearGradient id="ink-cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#754c33"/><stop offset=".5" stop-color="#c39864"/><stop offset="1" stop-color="#5c3823"/></linearGradient>
     </defs>
     <path d="M18 118 Q10 108 26 102 Q36 96 46 105 Q54 116 40 126 Q24 132 18 118 Z" fill="#222a40" opacity=".78"/>
     <circle cx="12" cy="95" r="4.5" fill="#222a40" opacity=".68"/>
     <rect x="58" y="10" width="40" height="22" rx="4" fill="url(#ink-cap)" stroke="#3e2416" stroke-width="2"/>
     <rect x="64" y="31" width="28" height="14" fill="#d9cab4" stroke="#472c23" stroke-width="1.8"/>
     <path d="M62 44 H94 L118 68 V124 Q118 134 106 134 H50 Q38 134 38 124 V68 Z" fill="url(#ink-glass)" stroke="#1a1210" stroke-width="2.4"/>
     <path d="M46 72 L64 52" stroke="#efe6d8" stroke-width="3.5" stroke-linecap="round" opacity=".32"/>
     <rect x="50" y="78" width="56" height="36" rx="2" fill="#efe6d8" stroke="#74503d" stroke-width="1.6"/>
     <rect x="54" y="82" width="48" height="28" fill="none" stroke="#823730" stroke-width="1.1"/>
     <text x="78" y="99" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="13" letter-spacing="1.5" fill="#472c23">INK</text>
     <path d="M60 105 H96" stroke="#823730" stroke-width="1.2"/>
    </svg>
    <span class="tool-label">Ink spill</span>
   </button>

   <button type="button" class="desk-tool tool-redact" data-tool="redact" aria-label="Apply redacting marker bars">
    <svg class="tool-art" viewBox="0 0 184 96" aria-hidden="true">
     <defs>
      <linearGradient id="mk-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3330"/><stop offset=".35" stop-color="#191513"/><stop offset="1" stop-color="#0d0a09"/></linearGradient>
     </defs>
     <path d="M18 46 L42 32 V64 L18 56 Z" fill="#100c0a" stroke="#000" stroke-width="1.5"/>
     <rect x="40" y="28" width="16" height="40" rx="2" fill="#4c433e" stroke="#181210" stroke-width="1.8"/>
     <rect x="54" y="20" width="114" height="56" rx="7" fill="url(#mk-body)" stroke="#0d0908" stroke-width="2.2"/>
     <rect x="66" y="30" width="84" height="36" rx="2" fill="#efe6d8" stroke="#74503d" stroke-width="1.4"/>
     <rect x="72" y="37" width="72" height="8" fill="#100c0a"/>
     <text x="108" y="60" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="11.5" letter-spacing="1" fill="#472c23">REDACT</text>
     <rect x="164" y="24" width="12" height="48" rx="4" fill="#2c2421"/>
    </svg>
    <span class="tool-label">Redact</span>
   </button>

   <button type="button" class="desk-tool tool-stamp" data-tool="stamp" aria-label="Apply institutional stamps">
    <svg class="tool-art" viewBox="0 0 176 120" aria-hidden="true">
     <defs>
      <linearGradient id="st-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2a472"/><stop offset=".55" stop-color="#a56c42"/><stop offset="1" stop-color="#6b3f24"/></linearGradient>
     </defs>
     <path d="M72 16 Q88 4 104 16 L98 54 H78 Z" fill="url(#st-wood)" stroke="#472c23" stroke-width="2.2"/>
     <ellipse cx="88" cy="18" rx="18" ry="11" fill="#c99864" stroke="#472c23" stroke-width="2"/>
     <rect x="22" y="54" width="132" height="30" rx="5" fill="url(#st-wood)" stroke="#472c23" stroke-width="2.2"/>
     <rect x="28" y="84" width="120" height="16" rx="2" fill="#823730" stroke="#4d1e19" stroke-width="2"/>
     <rect x="34" y="62" width="108" height="14" rx="2" fill="#efe6d8" opacity=".88" stroke="#74503d" stroke-width="1.2"/>
     <text x="88" y="73" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="10.5" letter-spacing="2" fill="#823730">PROHIBITED</text>
    </svg>
    <span class="tool-label">Stamp</span>
   </button>

   <button type="button" class="desk-tool tool-mix" data-tool="mix" aria-label="Paint a new generative composition">
    <svg class="tool-art" viewBox="0 0 132 132" aria-hidden="true">
     <rect x="14" y="10" width="104" height="112" rx="3" fill="#efe6d8" stroke="#946c52" stroke-width="2" transform="rotate(-3 66 66)"/>
     <path d="M66 106 C64 82 66 58 70 28" stroke="#505b3f" stroke-width="3.2" stroke-linecap="round" fill="none"/>
     <g fill="#59688c" stroke="#414d70" stroke-width="1.2">
      <ellipse cx="69" cy="34" rx="7" ry="10"/><ellipse cx="62" cy="46" rx="8" ry="7"/><ellipse cx="76" cy="46" rx="8" ry="7"/>
      <ellipse cx="59" cy="59" rx="9" ry="7"/><ellipse cx="77" cy="59" rx="9" ry="7"/><ellipse cx="68" cy="24" rx="5" ry="6" fill="#efe6d8"/>
     </g>
     <path d="M65 82 L44 70 M65 82 L47 84 M66 86 L88 76 M66 86 L84 90" stroke="#505b3f" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
    <span class="tool-label">New print</span>
   </button>
  </div>
 </div>
 <p class="field-reflection" aria-live="polite"></p>`
 host.append(section)

 const canvas=section.querySelector('canvas'),view=canvas.getContext('2d',{willReadFrequently:true})
 const tools=[...section.querySelectorAll('.desk-tool')]
 const note=section.querySelector('.field-reflection')
 const url=URL.createObjectURL(new Blob(['(',studio.toString(),')()'],{type:'text/javascript'}))
 const phrases=[evidence.title,evidence.chapter,evidence.law[0][0],evidence.law[0][1].split('“')[1].split('”')[0],...evidence.law.slice(1,4).map(line=>line[0])]

 let worker,frame,dispose,started=false,latestNote=''

 function reflection({f,surface,kind,story,force}){
  const observation=[
   'I kept coming back to the tall one in the middle.',
   'Up close, I could trace every fold in her petals.',
   'I can still see which way the wind was blowing.',
   'I needed a larger book for these.',
   'I left the middle open when I pressed them.',
   'I followed that empty path with my finger.',
   'I pressed them in opposite corners.',
   'I crossed patches of bluebonnets that day.'
  ][f]
  const traces={
   hidden:'I remembered how ordinary the streets looked before I knew the rules.',
   displacement:'I thought of the miles between a woman and the care she needed.',
   conditional:'A line on a map could change what her doctor could do.',
   resistance:'I kept hearing the women who went on speaking after they lost in court.',
   administration:'I wondered how long she waited while someone checked the rules.'
  }
  const detail={type:'I lost my place in the small print.',stamp:'I stopped counting the refusals.',
   marker:'I could follow a stem through the bars.',ink:'I thought the ink would take everything.',
   mixed:'I read the same sentence as the ink spread.'}
  const response={
   hidden:'I remembered what people were careful not to say.',
   displacement:'I wondered who could afford to make that trip.',
   conditional:'I thought of the same woman on either side of the state line.',
   resistance:'I could still trace the stems through the darkest ink.',
   administration:'I kept thinking of the doctor afraid to act.'
  }
  const closing=surface==='redaction'||(story==='administration'&&force===2)?detail[kind]:(force%2?response:traces)[story]
  return observation+' '+closing
 }

 const clamp=t=>Math.max(0,Math.min(1,t))
 function layer(w=W,h=H){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})
 }
 function place(c,p,image,alpha=1,dy=0,angle=0){
  c.save();c.translate(p.x,p.y+dy);c.rotate(p.a+angle);c.globalAlpha=alpha
  c.drawImage(image,p.dx,p.dy);c.restore()
 }
 function mark(c,m,t){
  const {image,kind}=m,w=image.width,h=image.height
  c.save();c.translate(m.x,m.y);c.rotate(m.a)
  if(m.extent)c.scale(m.extent/w,m.extent/h)
  c.translate(-w/2,-h/2);c.globalAlpha=m.opacity
  if(t<1){
   if(kind==='ink'){
    c.beginPath()
    for(let i=0;i<96;i++){
     const a=i*Math.PI/48
     const radius=w*(.82*Math.pow(t,.68))*(1+.064*Math.sin(a*7+m.x)+.041*Math.sin(a*17+m.y))
     c.lineTo(w/2+Math.cos(a)*radius,h/2+Math.sin(a)*radius)
    }
    c.closePath();c.clip();c.globalAlpha*=Math.min(1,t*1.55)
   }else if(kind==='stamp'){
    c.globalAlpha*=Math.min(1,t*5)
   }else{
    const width=kind==='type'?Math.floor(t*w/m.advance)*m.advance:t*w
    c.beginPath();c.rect(0,0,width,h);c.clip()
   }
  }
  c.drawImage(image,0,0);c.restore()
 }

 function setBusy(busy){
  for(const b of tools){
   if(busy)b.setAttribute('aria-disabled','true')
   else b.removeAttribute('aria-disabled')
  }
 }

 function play(job,quick){
  function plate(data){
   const c=layer(data.width,data.height)
   c.putImageData(data,0,0)
   return c.canvas
  }
  for(const k of ['base','sky','field'])job[k]=plate(job[k])
  for(const p of job.flowers){p.image=plate(p.image);p.mask=plate(p.mask)}
  const {flowers,marks,base,sky,field,f,kind,pace,order,lift}=job
  const lines=marks.filter(m=>m.kind!=='ink'),drops=marks.filter(m=>m.kind==='ink')
  const total=lines.reduce((v,m)=>v+m.beats,0)||1
  // Quick snappy animation when a side tool is clicked; graceful step-by-step painting on initial reveal!
  const speed=quick?.46:1
  const duration=Math.min(quick?2100:4600,Math.max(quick?1250:2900,lines.length*(kind==='stamp'?54:kind==='marker'?40:36)))*speed
  const run=duration*(.75+.25*pace)
  let cursor=0
  for(const m of lines){
   m.start=cursor;m.span=run*m.beats/total;cursor+=m.span
  }
  drops.forEach((m,i)=>{
   m.start=run*(.74*i/Math.max(1,drops.length)+(lines.length?.08:0))
   m.span=Math.min(run-m.start,run*.31)
  })
  function apply(target,m,t){
   if(m.image instanceof ImageData)m.image=plate(m.image)
   mark(target,m,t)
   if(t===1){m.image.width=0;m.image=null}
  }
  dispose=()=>[base,sky,field,...flowers.flatMap(p=>[p.image,p.mask]),...marks.map(m=>m.image).filter(i=>i instanceof HTMLCanvasElement)].forEach(i=>i.width=0)

  Object.assign(section.dataset,{
   family:families[f],surface:job.surface,ground:job.scenic?'landscape':'paper',
   palette:job.palette,treatment:kind,intensity:job.force,lift,story:job.story
  })
  canvas.setAttribute('aria-label',title+'. '+families[f]+'. Pressed Texas wildflowers protect the painting beneath '+kind+' marks.')

  const specimens=layer(),ink=layer(),ground=base.getContext('2d'),scratch=layer(),resist=layer()
  const count=flowers.length
  const opening=(job.scenic?(quick?520:1180):(quick?240:460))
  const preserve=opening+(quick?580+count*26:1280+count*52)*(.65+.35*pace)
  const pause=quick?180:400
  const reveal=(lift==='together'?(quick?680:1320):(quick?920:1880))*(.65+.35*pace)

  section.dataset.phase='preservation'
  const start=performance.now(),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
  let merged=false,landscapeReady=false,built=0,lifted=0,last=-100

  function draw(now){
   if(now-last<15){frame=requestAnimationFrame(draw);return}
   last=now
   const elapsed=calm?Infinity:now-start
   const t=clamp((elapsed-opening)/Math.max(1,preserve-opening))
   const time=elapsed-preserve-pause
   const settle=time-run
   const v=clamp((settle-pause)/Math.max(1,reveal))

   if(elapsed>=opening&&!landscapeReady){
    ground.drawImage(sky,0,0);ground.drawImage(field,0,0);landscapeReady=true
   }
   view.clearRect(0,0,W,H)
   // Step-by-step painting out of the background (sky wash -> hills & bluebonnet field) — no pencil sketch!
   if(elapsed<opening){
    view.globalAlpha=clamp(elapsed/(opening*.28));view.drawImage(ground.canvas,0,0)
    const skyP=clamp(elapsed/(opening*.62))
    if(skyP>0){
     view.save();view.globalAlpha=skyP
     view.beginPath();view.rect(0,0,W*clamp(skyP*1.25),H);view.clip()
     view.drawImage(sky,0,0);view.restore()
    }
    const fieldP=clamp((elapsed/opening-.32)/.68)
    if(fieldP>0){
     view.save();view.globalAlpha=fieldP
     view.beginPath();view.rect(0,H*(1-fieldP),W,H*fieldP);view.clip()
     view.drawImage(field,0,0);view.restore()
    }
    view.globalAlpha=1
    frame=requestAnimationFrame(draw);return
   }
   view.drawImage(ground.canvas,0,0)

   const n=t*(count+1)
   while(built<count&&built+2<=n){
    const p=flowers[built++]
    specimens.save();specimens.shadowColor='#472c2344';specimens.shadowBlur=3;specimens.shadowOffsetY=2
    place(specimens,p,p.image,p.depth);specimens.restore()
   }
   for(const m of marks)if(m.image&&time>=m.start+m.span)apply(m.kind==='ink'?scratch:ink,m,1)
   if(!merged&&settle>=0){
    ink.globalCompositeOperation='destination-over';ink.drawImage(scratch.canvas,0,0)
    ink.globalCompositeOperation='source-over';merged=true
   }
   if(!v){
    section.dataset.phase=time>=0?'interference':'preservation'
    view.drawImage(specimens.canvas,0,0)
    for(let i=built;i<Math.min(n,count);i++){
     const p=flowers[i],a=clamp((n-i)/2)
     place(view,p,p.image,p.depth*a,-22*(1-a),.08*(1-a))
    }
    if(!merged){
     view.drawImage(scratch.canvas,0,0)
     for(const m of drops)if(m.image&&time>m.start)apply(view,m,clamp((time-m.start)/m.span))
    }
    view.drawImage(ink.canvas,0,0)
    for(const m of lines)if(m.image&&time>m.start)apply(view,m,clamp((time-m.start)/m.span))
   }else{
    section.dataset.phase='revelation'
    const span=lift==='together'?.74:Math.min(.42,.14+1/count)
    const at=i=>clamp((v-(1-span)*i/Math.max(1,count-1))/span)
    while(lifted<count&&at(lifted)>=.9999){
     const p=flowers[order[lifted++]]
     place(resist,p,p.mask)
    }
    scratch.clearRect(0,0,W,H)
    for(let i=lifted;i<count;i++){
     const p=flowers[order[i]],a=at(i)
     if(a===0)place(view,p,p.image,p.depth)
    }
    scratch.drawImage(ink.canvas,0,0)
    scratch.globalCompositeOperation='destination-out';scratch.drawImage(resist.canvas,0,0)
    for(let i=lifted;i<count&&at(i)>0;i++){
     const p=flowers[order[i]]
     place(scratch,p,p.mask,clamp(at(i)*5))
    }
    scratch.globalCompositeOperation='source-over';view.drawImage(scratch.canvas,0,0)
    for(let i=lifted;i<count&&at(i)>0;i++){
     const p=flowers[order[i]],a=at(i)
     place(view,p,p.image,p.depth*(1-a),-a*a*143,a*.17)
    }
   }
   if(v<1){frame=requestAnimationFrame(draw);return}
   section.dataset.phase='afterimage'
   latestNote=reflection(job)
   note.textContent=latestNote
   setBusy(false);dispose();dispose=null
   for(const c of [specimens,ink,ground,scratch,resist])c.canvas.width=0
  }
  frame=requestAnimationFrame(draw)
 }

 function runPrint(tool='mix',quick=false){
  if(worker){worker.terminate();worker=null}
  cancelAnimationFrame(frame);dispose?.();dispose=null
  started=true
  const seed=nextAmericaPrint()
  section.dataset.seed=seed;section.dataset.phase='preparing'
  section.classList.add('drawing-started')
  setBusy(true);note.textContent=''
  worker=new Worker(url)
  worker.onmessage=({data})=>{worker.terminate();worker=null;play(data,quick)}
  worker.onerror=e=>{console.error(e.message,e.lineno);setBusy(false);worker.terminate();worker=null}
  worker.postMessage({seed,phrases,tool:tool==='mix'?null:tool})
 }

 // Wire the big real-life desk tools on the side
 for(const btn of tools){
  btn.onclick=()=>{
   if(btn.hasAttribute('aria-disabled'))return
   btn.classList.add('is-acting')
   setTimeout(()=>btn.classList.remove('is-acting'),320)
   if(typeof paperSounds!=='undefined'){
    const soundMap={stamp:'stamp-big',type:'stamp-small',redact:'paper-sliding',ink:'stamp-small',mix:'paper-sliding'}
    paperSounds.variant?.(soundMap[btn.dataset.tool]||'stamp-small')
   }
   runPrint(btn.dataset.tool,true)
  }
 }

 // Souvenir Postcard Capture Modal ("Take the picture of the painting")
 const dialog=document.createElement('dialog')
 dialog.className='america-pc-dialog'
 dialog.setAttribute('aria-label','Painting postcard')
 dialog.innerHTML=`<div class="america-pc-wrap">
  <div class="america-pc-stage">
   <div class="america-pc-card frontUp">
    <div class="america-pc-face america-pc-front">
     <div class="america-pc-frame"><img alt="${title} postcard snapshot"></div>
     <div class="america-pc-cap"><span>WHAT THE INK CANNOT ERASE</span><span>TEXAS · FIELD NOTEBOOK</span></div>
    </div>
    <div class="america-pc-face america-pc-back">
     <div class="america-pc-note"><p></p></div>
     <div class="america-pc-meta">
      <b>POST CARD</b>
      <span class="pc-us-stamp">USA<br>★<small>TEXAS</small></span>
      <span class="pc-us-cancel">DALLAS, TX<br>DEC 2026<br>✶</span>
      <div class="pc-us-lines">TO: MY NOTEBOOK<br>FIELD RESEARCH<br>UNITED STATES</div>
     </div>
    </div>
   </div>
  </div>
  <div class="america-pc-actions">
   <button type="button" class="pc-flip-btn">Turn postcard over ↻</button>
   <button type="button" class="pc-save-btn">Save postcard (PNG)</button>
   <button type="button" class="pc-close-btn">Close</button>
  </div>
 </div>`
 document.body.append(dialog)

 const pcCard=dialog.querySelector('.america-pc-card')
 const pcImg=dialog.querySelector('.america-pc-frame img')
 const pcNote=dialog.querySelector('.america-pc-note p')

 snapBtn.onclick=()=>{
  if(!started)runPrint('mix',true)
  const dataUrl=canvas.toDataURL('image/png')
  pcImg.src=dataUrl
  pcNote.textContent=latestNote||'Spring blue never needed much room along a roadside shoulder to come back.'
  pcCard.classList.add('frontUp')
  typeof paperSounds!=='undefined'&&paperSounds.variant?.('paper-sliding')
  dialog.showModal()
 }
 dialog.querySelector('.pc-flip-btn').onclick=()=>{
  pcCard.classList.toggle('frontUp')
  typeof paperSounds!=='undefined'&&paperSounds.variant?.('paper-sliding')
 }
 pcCard.onclick=()=>{
  pcCard.classList.toggle('frontUp')
  typeof paperSounds!=='undefined'&&paperSounds.variant?.('paper-sliding')
 }
 dialog.querySelector('.pc-save-btn').onclick=()=>{
  const out=document.createElement('canvas')
  out.width=1680;out.height=1120
  const ctx=out.getContext('2d')
  ctx.fillStyle='#efe6d8';ctx.fillRect(0,0,out.width,out.height)
  ctx.strokeStyle='#823730';ctx.lineWidth=3;ctx.strokeRect(24,24,out.width-48,out.height-48)
  ctx.drawImage(canvas,72,56,1536,960)
  ctx.fillStyle='#472c23';ctx.font='600 22px Georgia, serif';ctx.textAlign='left'
  ctx.fillText('WHAT THE INK CANNOT ERASE',72,1062)
  ctx.textAlign='right';ctx.fillStyle='#823730'
  ctx.fillText('TEXAS · FIELD NOTEBOOK',1608,1062)
  const a=document.createElement('a')
  a.download='what-the-ink-cannot-erase-postcard.png'
  a.href=out.toDataURL('image/png')
  a.click()
 }
 dialog.querySelector('.pc-close-btn').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}

 // Auto-paint step-by-step once the reader scrolls down to the America painting section (no pencil sketch!)
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)&&!started){
   observer.disconnect()
   runPrint('mix',false)
  }
 },{rootMargin:'120px 0px'})
 observer.observe(section)

 return ()=>{
  observer.disconnect()
  worker?.terminate();cancelAnimationFrame(frame);dispose?.();URL.revokeObjectURL(url)
  snapBtn.remove();dialog.remove();section.remove()
 }
}
