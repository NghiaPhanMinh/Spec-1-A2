// What the Ink Cannot Erase. Combinatorial generative painting with handcrafted tactile desk tools
// inked, grained and shaded in the site's own printmaking style (matching Afghanistan's brush & scissors,
// Vietnam's washi roll & torn scraps, and Iceland's rangefinder camera), top-edge landscape blending,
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
  const s=draw(0,9,3),a=draw(1,8,3),g=draw(2,2,1),intensity=draw(3,4,1)
  recent.push([s,a,g,intensity]);if(recent.length>3)recent.shift()
  return roll(7456540)*576+intensity*144+g*72+a*9+s
 }
})()

// Handcrafted desk-object SVG helpers using the site's exact 3-filter print pipeline:
//   -ink (organic displacement wobble), -tooth (paper/wood grain), -soft (directional shade & highlight).
const americaObjects=(()=>{
 const defs=(id,wobble=1.7,grain=1.0)=>`<defs>
  <filter id="${id}-ink" x="-8%" y="-12%" width="116%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".048" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${wobble}"/></filter>
  <filter id="${id}-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
  <filter id="${id}-soft" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="${(wobble*.85).toFixed(2)}"/></filter>
  <linearGradient id="${id}-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE6D8"/><stop offset=".45" stop-color="#DFD2C2"/><stop offset=".55" stop-color="#B49E7E"/><stop offset="1" stop-color="#E4D6BD"/></linearGradient>
  <linearGradient id="${id}-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B5875C"/><stop offset=".48" stop-color="#8A5E42"/><stop offset="1" stop-color="#5A3A2C"/></linearGradient>
  <linearGradient id="${id}-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8D196"/><stop offset=".5" stop-color="#C3AD5D"/><stop offset="1" stop-color="#7B5E32"/></linearGradient>
  <pattern id="${id}-leather" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#3a231c"/><circle cx="2" cy="2" r="1.2" fill="#2a1914"/><circle cx="5" cy="4.6" r="1" fill="#4a2e24"/></pattern>
 </defs>`

 // Ragged torn-paper polygon helper (matching custom/vietnam/washi.js)
 const edge=(x0,y0,x1,y1,n)=>Array.from({length:n},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n])
 const ragged=(pts,k)=>pts.map(([x,y],i)=>`${(x+Math.sin(i*7.3+k)*1.6).toFixed(1)},${(y+Math.cos(i*5.1+k)*1.6).toFixed(1)}`).join(' ')

 // 1. Top-right postcard camera object ("Take the picture of the painting") — styled after Iceland's vintage rangefinder
 function cameraArt(){
  const id='am-cam'
  return `<svg viewBox="0 0 260 172" aria-hidden="true">${defs(id,2.0,.95)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke="#472C23" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
     <rect x="34" y="18" width="34" height="16" rx="3" fill="url(#${id}-chrome)"/>
     <path d="M40 21v10M47 21v10M54 21v10M61 21v10" stroke="#74503D" stroke-width=".9" opacity=".6"/>
     <rect x="178" y="15" width="26" height="16" rx="3" fill="url(#${id}-chrome)"/>
     <circle cx="218" cy="22" r="7" fill="#823730" stroke="#5a221d"/>
     <path d="M22 52 Q24 30 48 30 H212 Q236 30 238 52 Z" fill="url(#${id}-chrome)"/>
     <rect x="18" y="52" width="224" height="96" rx="10" fill="url(#${id}-leather)"/>
     <rect x="18" y="136" width="224" height="12" rx="4" fill="url(#${id}-chrome)"/>
     <rect x="44" y="36" width="38" height="14" rx="2" fill="#2a1914" stroke="#74503D"/>
     <rect x="48" y="39" width="12" height="8" rx="1" fill="#9298AD" opacity=".55" stroke="none"/>
     <circle cx="136" cy="96" r="46" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width="1.6"/>
     <circle cx="136" cy="96" r="37" fill="#2a1914" stroke="#74503D" stroke-width="1.1"/>
     <circle cx="136" cy="96" r="29" fill="#3a4563" stroke="#946C52" stroke-width="1"/>
     <circle cx="136" cy="96" r="20" fill="#1e2538" stroke="none"/>
     <path d="M120 82 A20 20 0 0 1 148 79" fill="none" stroke="#EFE6D8" stroke-width="3" opacity=".55"/>
     <circle cx="146" cy="106" r="5" fill="#BE847F" opacity=".35" stroke="none"/>
    </g>
    <g opacity=".48" filter="url(#${id}-soft)">
     <path d="M28 54 H232" stroke="#FFF8EA" stroke-width="2.2" fill="none"/>
     <path d="M24 146 H236" stroke="#1A0D0B" stroke-width="2.6" fill="none"/>
    </g>
    <g fill="none" stroke="#823730" stroke-width="1.1" opacity=".28" transform="translate(2 1.4)" filter="url(#${id}-ink)">
     <circle cx="136" cy="96" r="46"/><rect x="18" y="52" width="224" height="96" rx="10"/>
    </g>
   </g></svg>`
 }

 // 2. Antique Typewriter (warm leather/espresso body, aged chrome platen, ragged paper sheet emerging)
 function typewriterArt(){
  const id='am-tw'
  const sheetPts=[...edge(66,6,174,10,8),...edge(174,10,170,60,6),...edge(170,60,64,58,8),...edge(64,58,66,6,6)]
  const keys1=[56,78,100,122,144,166,188].map(x=>`<circle cx="${x}" cy="108" r="8.2" fill="#EFE6D8" stroke="#8A6E4E" stroke-width="1.5"/><circle cx="${x}" cy="108" r="5.8" fill="none" stroke="#B49E7E" stroke-width=".7"/>`).join('')
  const keys2=[66,88,110,132,154,176].map(x=>`<circle cx="${x}" cy="128" r="8.2" fill="#EFE6D8" stroke="#8A6E4E" stroke-width="1.5"/><circle cx="${x}" cy="128" r="5.8" fill="none" stroke="#B49E7E" stroke-width=".7"/>`).join('')
  return `<svg viewBox="0 0 244 176" aria-hidden="true">${defs(id,1.7,.95)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <polygon points="${ragged(sheetPts,3)}" fill="#F5EFE3" stroke="#B9A589" stroke-width=".9"/>
     <path d="M78 22 H158 M78 30 H148 M78 38 H154 M78 46 H134" stroke="#472C23" stroke-width="1.3" opacity=".62" stroke-dasharray="14 4 22 3"/>
     <rect x="30" y="42" width="184" height="22" rx="6" fill="#2a1914" stroke="#472C23" stroke-width="1.1"/>
     <rect x="14" y="47" width="18" height="12" rx="3" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width="1"/>
     <rect x="212" y="47" width="18" height="12" rx="3" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width="1"/>
     <path d="M44 48 H200" stroke="url(#${id}-chrome)" stroke-width="3"/>
     <path d="M28 62 H216 L228 152 Q228 164 214 164 H30 Q16 164 16 152 Z" fill="url(#${id}-leather)" stroke="#472C23" stroke-width="1.3"/>
     <path d="M40 68 H204 L212 92 H32 Z" fill="#4f3429" stroke="#2a1914" stroke-width=".9"/>
     <rect x="92" y="75" width="60" height="10" rx="2" fill="url(#${id}-brass)" stroke="#5a3a2c" stroke-width=".8"/>
     ${keys1}${keys2}
     <rect x="70" y="144" width="104" height="9" rx="4" fill="#3a231c" stroke="url(#${id}-chrome)" stroke-width="1.4"/>
    </g>
    <g opacity=".46" filter="url(#${id}-soft)">
     <path d="M36 65 H208" stroke="#FFF8EA" stroke-width="2" fill="none"/>
     <path d="M26 160 H218" stroke="#1A0D0B" stroke-width="3" fill="none"/>
    </g>
    <g fill="none" stroke="#823730" stroke-width="1" opacity=".24" transform="translate(1.8 1.2)" filter="url(#${id}-ink)">
     <path d="M28 62 H216 L228 152 Q228 164 214 164 H30 Q16 164 16 152 Z"/>
    </g>
   </g></svg>`
 }

 // 3. Apothecary Glass Inkwell + soft watercolour ink puddle (matching site palette, cork stopper, ragged label)
 function inkBottleArt(){
  const id='am-ink'
  const lbl=[...edge(60,94,132,92,6),...edge(132,92,130,136,5),...edge(130,136,58,138,6),...edge(58,138,60,94,5)]
  return `<svg viewBox="0 0 192 184" aria-hidden="true">${defs(id,1.9,.95)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <path d="M22 152 C10 138 24 122 44 128 C58 118 76 132 66 150 C58 166 32 168 22 152 Z" fill="#232c45" opacity=".76"/>
     <circle cx="15" cy="124" r="5" fill="#232c45" opacity=".62"/>
     <circle cx="30" cy="112" r="2.8" fill="#414D70" opacity=".55"/>
     <path d="M76 16 Q96 12 116 16 L112 42 H80 Z" fill="url(#${id}-wood)" stroke="#472C23" stroke-width="1.1"/>
     <rect x="74" y="40" width="44" height="14" rx="4" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width="1.1"/>
     <path d="M74 54 H118 L146 82 V154 Q146 166 132 166 H60 Q46 166 46 154 V82 Z" fill="#20283E" stroke="#472C23" stroke-width="1.3"/>
     <path d="M52 84 L78 58 H114 L140 84 V98 H52 Z" fill="#59688C" opacity=".42"/>
     <polygon points="${ragged(lbl,5)}" fill="#EFE6D8" stroke="#946C52" stroke-width=".9"/>
     <rect x="65" y="99" width="60" height="31" fill="none" stroke="#823730" stroke-width="1" opacity=".75"/>
     <text x="96" y="120" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="14" letter-spacing="2" fill="#472C23">INK</text>
     <path d="M72 126 H120" stroke="#74503D" stroke-width=".9" opacity=".6"/>
    </g>
    <g opacity=".55" filter="url(#${id}-soft)">
     <path d="M56 84 L78 62" stroke="#FFF8EA" stroke-width="4" stroke-linecap="round" fill="none"/>
     <path d="M54 94 V150" stroke="#FFF8EA" stroke-width="2.5" stroke-linecap="round" opacity=".55" fill="none"/>
     <path d="M52 162 H140" stroke="#1A0D0B" stroke-width="3" fill="none"/>
    </g>
   </g></svg>`
 }

 // 4. Heavy Felt Redaction Marker (slender real-scale hand-painted tool styled directly like Afghanistan's brush!)
 function markerArt(){
  const id='am-mk'
  return `<svg viewBox="0 -4 284 56" aria-hidden="true">${defs(id,1.5,1.05)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <path d="M6 25 L34 15 V35 L6 31 Z" fill="#1A0D0B" stroke="#100c0a" stroke-width=".8"/>
     <path d="M33 13 H52 V37 H33 Z" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width=".9"/>
     <path d="M52 8 H258 Q272 8 274 25 Q272 42 258 42 H52 Z" fill="#2B211E" stroke="#472C23" stroke-width="1"/>
     <rect x="78" y="12" width="140" height="26" rx="2" fill="#EFE6D8" stroke="#946C52" stroke-width=".9"/>
     <path d="M88 22 H208" stroke="#1A0D0B" stroke-width="7.5" stroke-linecap="butt"/>
     <path d="M88 32 H166" stroke="#823730" stroke-width="1.3" opacity=".75"/>
     <path d="M242 9 V41" stroke="url(#${id}-brass)" stroke-width="3.2"/>
    </g>
    <g opacity=".5" filter="url(#${id}-soft)">
     <path d="M56 12 H256" stroke="#FFF8EA" stroke-width="2.2" stroke-linecap="round" fill="none"/>
     <path d="M54 39 H258" stroke="#1A0D0B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    </g>
   </g></svg>`
 }

 // 5. Turned-Wood Institutional Rubber Stamp (matching America's own wood stamp & Vietnam's tile stamp!)
 function stampArt(){
  const id='am-st'
  return `<svg viewBox="0 0 216 144" aria-hidden="true">${defs(id,1.7,.98)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <ellipse cx="108" cy="24" rx="24" ry="15" fill="url(#${id}-wood)" stroke="#472C23" stroke-width="1.1"/>
     <path d="M88 28 Q108 38 128 28 L120 74 H96 Z" fill="url(#${id}-wood)" stroke="#472C23" stroke-width="1.1"/>
     <rect x="92" y="68" width="32" height="8" rx="2" fill="url(#${id}-brass)" stroke="#5a3a2c" stroke-width=".9"/>
     <path d="M32 76 H184 L194 106 H22 Z" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width="1.1"/>
     <rect x="22" y="104" width="172" height="14" rx="2" fill="url(#${id}-wood)" stroke="#472C23" stroke-width="1.1"/>
     <rect x="28" y="118" width="160" height="15" rx="2" fill="#823730" stroke="#53201b" stroke-width="1.1"/>
     <path d="M44 92 H172" stroke="#823730" stroke-width="1.4" opacity=".62" stroke-dasharray="28 6 18 6"/>
    </g>
    <g opacity=".5" filter="url(#${id}-soft)">
     <path d="M94 18 Q108 12 122 18" stroke="#FFF8EA" stroke-width="2.2" fill="none"/>
     <path d="M34 80 H182" stroke="#FFF8EA" stroke-width="2" fill="none"/>
     <path d="M28 132 H188" stroke="#1A0D0B" stroke-width="2.6" fill="none"/>
    </g>
   </g></svg>`
 }

 // 6. Torn Herbarium Slip with Pressed Bluebonnet & Translucent Washi Strip (like Vietnam's torn scraps!)
 function herbariumArt(){
  const id='am-hb'
  const slip=[...edge(14,16,134,12,9),...edge(134,12,138,142,9),...edge(138,142,10,146,9),...edge(10,146,14,16,9)]
  return `<svg viewBox="0 0 152 160" aria-hidden="true">${defs(id,1.6,1.05)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <polygon points="${ragged(slip,2)}" fill="#F4EDE0" stroke="#C5B59C" stroke-width=".9"/>
     <path d="M74 128 C72 100 74 72 80 34" stroke="#505B3F" stroke-width="2.6" fill="none"/>
     <path d="M73 98 L50 86 M73 98 L54 103 M74 102 L98 90 M74 102 L93 108" stroke="#505B3F" stroke-width="2" fill="none"/>
     <g fill="#59688C" opacity=".9">
      <ellipse cx="79" cy="42" rx="6" ry="9"/><ellipse cx="71" cy="54" rx="7.5" ry="6"/><ellipse cx="86" cy="55" rx="7.5" ry="6"/>
      <ellipse cx="69" cy="68" rx="8.5" ry="6.5"/><ellipse cx="86" cy="68" rx="8.5" ry="6.5"/>
      <ellipse cx="79" cy="31" rx="4.5" ry="5.5" fill="#EFE6D8"/>
     </g>
     <rect x="44" y="6" width="60" height="16" rx="1" fill="#CAB277" opacity=".72" transform="rotate(-4 74 14)"/>
    </g>
   </g></svg>`
 }

 return {cameraArt,typewriterArt,inkBottleArt,markerArt,stampArt,herbariumArt}
})()

function notebookIllustration(host,studio){
 const W=1536,H=960,title='What the Ink Cannot Erase'
 const families=['Monumental Specimen','Macro Botanical','Diagonal Flow','Rising Botanical Rhythm',
  'Botanical Enclosure','Framed Path','Asymmetrical Clusters','Meadow Drift']

 // Place the handcrafted camera / postcard capture trigger at top-right, opposite the top-left wooden BANNED stamp.
 const stampSocket=host.querySelector('.banned-stamp-socket')
 const snapBtn=document.createElement('button')
 snapBtn.type='button'
 snapBtn.className='america-postcard-cta'
 snapBtn.setAttribute('aria-label','Take the picture of the painting')
 snapBtn.innerHTML=`<span class="pc-cam">${americaObjects.cameraArt()}</span><span class="pc-cta-label">Take the picture of the painting</span>`
 if(stampSocket)stampSocket.append(snapBtn)

 const section=document.createElement('div')
 section.className='field-illustration'
 section.innerHTML=`
 <div class="field-stage">
  <canvas width="1536" height="960" role="img" aria-label="${title}"></canvas>
  <div class="field-tools" role="toolbar" aria-label="Painting desk tools">
   <button type="button" class="desk-tool tool-type" data-tool="type" aria-label="Use typewriter to apply legal text">
    ${americaObjects.typewriterArt()}
    <span class="tool-whisper" aria-hidden="true">typewriter</span>
   </button>
   <button type="button" class="desk-tool tool-ink" data-tool="ink" aria-label="Pour ink spill wash">
    ${americaObjects.inkBottleArt()}
    <span class="tool-whisper" aria-hidden="true">ink spill</span>
   </button>
   <button type="button" class="desk-tool tool-redact" data-tool="redact" aria-label="Use redacting marker">
    ${americaObjects.markerArt()}
    <span class="tool-whisper" aria-hidden="true">redact</span>
   </button>
   <button type="button" class="desk-tool tool-stamp" data-tool="stamp" aria-label="Use institutional stamp">
    ${americaObjects.stampArt()}
    <span class="tool-whisper" aria-hidden="true">stamp</span>
   </button>
   <button type="button" class="desk-tool tool-mix" data-tool="mix" aria-label="Paint a new generative print">
    ${americaObjects.herbariumArt()}
    <span class="tool-whisper" aria-hidden="true">new print</span>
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

 // Souvenir Postcard Modal ("Take the picture of the painting")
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
  pcImg.src=canvas.toDataURL('image/png')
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
