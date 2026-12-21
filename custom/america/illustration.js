// What the Ink Cannot Erase. Combinatorial generative painting on a ripped-off notebook page
// emerging from a full-width antique typewriter, surrounded by big handcrafted desk tools
// (retry note, engraved BANNED stamp, apothecary inkwell, redacting marker), top-left draggable
// BANNED stamp, and top-right camera opening an authentic .paint-studio souvenir postcard modal.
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

// Handcrafted desk objects rendered with the website's 3-filter print pipeline (-ink, -tooth, -soft).
const americaObjects=(()=>{
 const defs=(id,wobble=1.6,grain=1.0)=>`<defs>
  <filter id="${id}-ink" x="-6%" y="-10%" width="112%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${wobble}"/></filter>
  <filter id="${id}-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
  <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${(wobble*.8).toFixed(2)}"/></filter>
  <linearGradient id="${id}-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE6D8"/><stop offset=".45" stop-color="#DFD2C2"/><stop offset=".55" stop-color="#B49E7E"/><stop offset="1" stop-color="#E4D6BD"/></linearGradient>
  <linearGradient id="${id}-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B5875C"/><stop offset=".48" stop-color="#8A5E42"/><stop offset="1" stop-color="#5A3A2C"/></linearGradient>
  <linearGradient id="${id}-bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B08152"/><stop offset=".45" stop-color="#7D5233"/><stop offset=".82" stop-color="#4A2D1E"/><stop offset="1" stop-color="#281710"/></linearGradient>
  <linearGradient id="${id}-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8D196"/><stop offset=".5" stop-color="#C3AD5D"/><stop offset="1" stop-color="#7B5E32"/></linearGradient>
  <linearGradient id="${id}-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A6B5C"/><stop offset=".48" stop-color="#EFE6D8"/><stop offset="1" stop-color="#58493D"/></linearGradient>
  <pattern id="${id}-leather" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#3a231c"/><circle cx="2" cy="2" r="1.2" fill="#2a1914"/><circle cx="5" cy="4.6" r="1" fill="#4a2e24"/></pattern>
 </defs>`

 const edge=(x0,y0,x1,y1,n)=>Array.from({length:n},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n])
 const ragged=(pts,k)=>pts.map(([x,y],i)=>`${(x+Math.sin(i*7.3+k)*1.7).toFixed(1)},${(y+Math.cos(i*5.1+k)*1.7).toFixed(1)}`).join(' ')

 // Top-right handcrafted rangefinder camera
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

 // Full-width Antique Typewriter at the bottom of the page (Image 7):
 // carriage rail & rubber platen, ribbon spools, semi-circular metal typebar fan & central striker,
 // 4 full rows of round cream-and-brass keys with real QWERTY letters + front spacebar.
 function fullTypewriterArt(){
  const id='am-ftw'
  const cx=600,cy=96
  // 29 radiating metal typebars converging toward the central ribbon guide & striker
  const bars=Array.from({length:29},(_,i)=>{
   const t=i/28,ang=Math.PI*(.11+.78*t)
   const x1=cx+Math.cos(ang)*52,y1=cy+Math.sin(ang)*36
   const x2=cx+Math.cos(ang)*218,y2=cy+Math.sin(ang)*122
   return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="url(#${id}-steel)" stroke-width="3.6"/>
    <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.4" fill="#DFD2C2" stroke="#3a231c" stroke-width="1"/>`
  }).join('')

  // 4 full rows of lettered QWERTY typewriter keys on metal stems
  const rows=[
   {y:236,keys:'1234567890',x0:226,step:82},
   {y:284,keys:'QWERTYUIOP',x0:246,step:78},
   {y:332,keys:'ASDFGHJKL;',x0:268,step:74},
   {y:380,keys:'ZXCVBNM,.',x0:312,step:72}
  ]
  const keysSvg=rows.map(row=>[...row.keys].map((ch,i)=>{
   const x=row.x0+i*row.step,y=row.y
   return `<g class="tw-key">
    <line x1="${x}" y1="${y+12}" x2="${x}" y2="${y+30}" stroke="#5a4538" stroke-width="4.2"/>
    <ellipse cx="${x}" cy="${y+4}" rx="23" ry="18" fill="#1A0D0B" opacity=".45"/>
    <ellipse cx="${x}" cy="${y}" rx="22" ry="17" fill="url(#${id}-chrome)" stroke="#472C23" stroke-width="1.4"/>
    <ellipse cx="${x}" cy="${y-1}" rx="17" ry="13" fill="#2A1C16" stroke="#74503D" stroke-width="1"/>
    <text x="${x}" y="${y+4.5}" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="16" fill="#EFE6D8">${ch}</text>
   </g>`
  }).join('')).join('')

  return `<svg viewBox="0 0 1200 472" aria-hidden="true">${defs(id,1.5,.85)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <!-- Full-width carriage bar, rubber platen roller & paper bail -->
     <rect x="64" y="24" width="1072" height="38" rx="8" fill="#251B18" stroke="#140D0B" stroke-width="1.8"/>
     <rect x="96" y="16" width="1008" height="26" rx="5" fill="#1E1715" stroke="#472C23" stroke-width="1.4"/>
     <!-- Left return lever & right platen knob -->
     <path d="M64 36 H22 Q14 36 14 48 V126 Q14 136 26 132 L40 122" fill="none" stroke="url(#${id}-chrome)" stroke-width="12"/>
     <path d="M64 36 H22 Q14 36 14 48 V126" fill="none" stroke="#472C23" stroke-width="1.5"/>
     <rect x="1136" y="20" width="44" height="44" rx="7" fill="#2C201C" stroke="#472C23" stroke-width="1.6"/>
     <path d="M1146 24v36M1156 24v36M1166 24v36" stroke="#74503D" stroke-width="1.4" opacity=".7"/>
     <!-- Paper bail scale bar & rollers -->
     <rect x="116" y="28" width="968" height="9" rx="3" fill="url(#${id}-chrome)" stroke="#472C23" stroke-width="1"/>
     <rect x="272" y="23" width="52" height="19" rx="5" fill="#251B18" stroke="#5a3a2c" stroke-width="1.2"/>
     <rect x="876" y="23" width="52" height="19" rx="5" fill="#251B18" stroke="#5a3a2c" stroke-width="1.2"/>

     <!-- Weathered bronze/espresso chassis body filling the bottom of the page -->
     <path d="M124 62 H1076 L1148 424 Q1154 456 1116 456 H84 Q46 456 52 424 Z" fill="url(#${id}-bronze)" stroke="#24140E" stroke-width="2.2"/>
     <!-- Inner dark mechanical well -->
     <path d="M168 88 H1032 L1086 426 H114 Z" fill="#1D130F" stroke="#472C23" stroke-width="1.6"/>
     <!-- Left & right vintage ribbon spools -->
     <g>
      <ellipse cx="268" cy="116" rx="74" ry="26" fill="#2A1D18" stroke="url(#${id}-chrome)" stroke-width="2.2"/>
      <ellipse cx="268" cy="114" rx="58" ry="18" fill="#3D2B23" stroke="#74503D" stroke-width="1.2"/>
      <circle cx="268" cy="114" r="9" fill="url(#${id}-brass)"/>
      <ellipse cx="932" cy="116" rx="74" ry="26" fill="#2A1D18" stroke="url(#${id}-chrome)" stroke-width="2.2"/>
      <ellipse cx="932" cy="114" rx="58" ry="18" fill="#3D2B23" stroke="#74503D" stroke-width="1.2"/>
      <circle cx="932" cy="114" r="9" fill="url(#${id}-brass)"/>
     </g>
     <!-- Black ink ribbon stretching across the platen -->
     <path d="M294 102 Q445 64 568 74 H632 Q755 64 906 102 L900 116 Q752 80 632 90 H568 Q448 80 300 116 Z" fill="#14100E" stroke="#3a2c26" stroke-width="1"/>

     <!-- Semi-circular metal typebar basket ("the metal thing that strike the thingy") -->
     <path d="M368 112 A242 138 0 0 0 832 112 L790 100 A194 108 0 0 1 410 100 Z" fill="#2E221D" stroke="#74503D" stroke-width="1.4"/>
     <g class="tw-typebars">${bars}</g>
     <!-- Central forked type guide & striking hammer -->
     <path d="M558 58 L576 118 Q600 128 624 118 L642 58 L620 58 L610 92 H590 L580 58 Z" fill="url(#${id}-chrome)" stroke="#3a231c" stroke-width="1.5"/>
     <path class="tw-striker" d="M594 114 L597 46 H603 L606 114 Z" fill="url(#${id}-chrome)" stroke="#2a1914" stroke-width="1.2"/>

     <!-- Weathered bronze front apron framing the keyboard -->
     <path d="M126 174 Q360 226 600 226 Q840 226 1074 174 L1106 436 Q1108 446 1094 446 H106 Q92 446 94 436 Z" fill="none" stroke="url(#${id}-bronze)" stroke-width="26"/>
     <!-- Keyboard tray dark base -->
     <rect x="168" y="216" width="864" height="214" rx="14" fill="#17100D" stroke="#472C23" stroke-width="1.6"/>
     ${keysSvg}
     <!-- Wide weathered wood & brass spacebar -->
     <rect x="336" y="408" width="528" height="24" rx="10" fill="url(#${id}-wood)" stroke="#2B1B14" stroke-width="1.6"/>
     <path d="M352 414 H848" stroke="#EFE6D8" stroke-width="2" opacity=".38"/>
    </g>
    <g opacity=".45" filter="url(#${id}-soft)">
     <path d="M138 66 H1062" stroke="#FFF8EA" stroke-width="2.5" fill="none"/>
     <path d="M108 450 H1092" stroke="#1A0D0B" stroke-width="4" fill="none"/>
    </g>
    <g fill="none" stroke="#823730" stroke-width="1.2" opacity=".22" transform="translate(2 1.4)" filter="url(#${id}-ink)">
     <path d="M124 62 H1076 L1148 424 Q1154 456 1116 456 H84 Q46 456 52 424 Z"/>
    </g>
   </g></svg>`
 }

 // Apothecary Glass Inkwell + watercolour puddle (right upper side)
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

 // Heavy Felt Redaction Marker (right lower side, styled like Afghanistan's paintbrush)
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

 // Torn Sticky Note with ONLY a hand-drawn circular retry arrow (no words!) — upper-left of painting
 function retryNoteArt(){
  const id='am-retry'
  const notePts=[...edge(14,18,144,14,10),...edge(144,14,148,142,10),...edge(148,142,12,146,10),...edge(12,146,14,18,10)]
  return `<svg viewBox="0 0 162 162" aria-hidden="true">${defs(id,1.7,1.05)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <polygon points="${ragged(notePts,4)}" fill="#E7D8B7" stroke="#BEA982" stroke-width=".9"/>
     <rect x="48" y="6" width="66" height="18" rx="1" fill="#CAB277" opacity=".72" transform="rotate(-3 81 15)"/>
     <path d="M110 74 A33 33 0 1 1 94 52" fill="none" stroke="#472C23" stroke-width="4.4"/>
     <path d="M84 40 L99 52 L83 63" fill="none" stroke="#472C23" stroke-width="4.4"/>
    </g>
   </g></svg>`
 }

 // Perforated Texas Bluebonnet Postage Stamp (for the authentic .paint-studio postcard back!)
 function texasPostageStamp(){
  const holes=[]
  for(let k=0;k<=12;k++)holes.push([k*100/12,0],[k*100/12,124])
  for(let k=1;k<15;k++)holes.push([0,k*124/15],[100,k*124/15])
  return `<svg class="am-post-stamp" viewBox="0 0 100 124" role="img" aria-label="A postage stamp of Texas: bluebonnets along a roadside">
   <defs>
    <mask id="am-st-edge"><rect width="100" height="124" fill="#fff"/>${holes.map(([x,y])=>`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.1"/>`).join('')}</mask>
    <filter id="am-st-print" x="-5%" y="-5%" width="110%" height="110%">
     <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="11" result="w"/>
     <feDisplacementMap in="SourceGraphic" in2="w" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
   </defs>
   <rect width="100" height="124" fill="#EFE6D8" mask="url(#am-st-edge)"/>
   <g filter="url(#am-st-print)">
    <rect x="9" y="9" width="82" height="90" fill="#B3BECA"/>
    <path d="M9 62 Q35 52 58 60 T91 56 V99 H9 Z" fill="#CAB277"/>
    <path d="M9 76 Q42 70 91 74 V99 H9 Z" fill="#505B3F"/>
    <g fill="#414D70">
     <ellipse cx="30" cy="64" rx="5" ry="13" transform="rotate(-8 30 64)"/>
     <ellipse cx="52" cy="58" rx="6" ry="16"/>
     <ellipse cx="73" cy="66" rx="5" ry="12" transform="rotate(9 73 66)"/>
    </g>
    <g fill="#EFE6D8">
     <ellipse cx="29" cy="52" rx="2.5" ry="3.5"/><ellipse cx="52" cy="43" rx="3" ry="4"/><ellipse cx="74" cy="55" rx="2.5" ry="3.5"/>
    </g>
    <rect x="9" y="99" width="82" height="16" fill="#F3ECDF"/>
    <rect x="9" y="9" width="82" height="106" fill="none" stroke="#823730" stroke-width="1"/>
   </g>
   <text x="50" y="111" text-anchor="middle" font-family="'Darker Grotesque',sans-serif" font-weight="800" font-size="11" letter-spacing="3" fill="#823730">TEXAS</text>
  </svg>`
 }

 return {cameraArt,fullTypewriterArt,inkBottleArt,markerArt,retryNoteArt,texasPostageStamp}
})()

function notebookIllustration(host,studio){
 const W=1536,H=960,title='What the Ink Cannot Erase'
 const families=['Monumental Specimen','Macro Botanical','Diagonal Flow','Rising Botanical Rhythm',
  'Botanical Enclosure','Framed Path','Asymmetrical Clusters','Meadow Drift']

 // Place the handcrafted camera at top-right inside .banned-stamp-socket, locked right via margin-left:auto
 // so dragging the top-left wooden BANNED stamp never shifts the camera!
 const stampSocket=host.querySelector('.banned-stamp-socket')
 const snapBtn=document.createElement('button')
 snapBtn.type='button'
 snapBtn.className='america-postcard-cta'
 snapBtn.setAttribute('aria-label','Take the picture of the painting')
 snapBtn.innerHTML=`<span class="pc-cam">${americaObjects.cameraArt()}</span><span class="pc-cta-label">Take the picture of the painting</span>`
 if(stampSocket)stampSocket.append(snapBtn)

 // Main America lower generative section: ripped-off paper page emerging from a full-width antique typewriter,
 // surrounded by big real-life desk tools (no bottom reflection text — fills cleanly to the bottom edge).
 const section=document.createElement('div')
 section.className='field-illustration'
 section.innerHTML=`
 <div class="field-studio-arena">
  <div class="field-paper-shadow">
   <i class="field-tape" aria-hidden="true"></i>
   <div class="field-paper">
    <canvas width="1536" height="960" role="img" aria-label="${title}"></canvas>
   </div>
  </div>

  <!-- Big handcrafted tools surrounding the ripped generative painting -->
  <button type="button" class="desk-tool tool-mix" data-tool="mix" aria-label="Paint a new generative composition">
   ${americaObjects.retryNoteArt()}
  </button>

  <button type="button" class="desk-tool tool-stamp" data-tool="stamp" aria-label="Apply institutional rubber stamps">
   <span class="banned-stamp-replica" aria-hidden="true">
    <span class="wood"></span>
    <span class="relief">
     <svg viewBox="0 0 64 64" fill="currentColor">
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M32 13v33M16 23h32M16 23l-7 15h14l-7-15m32 0-7 15h14l-7-15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 38h14a7 6 0 0 1-14 0Zm32 0h14a7 6 0 0 1-14 0ZM32 44l-10 7h20Z"/>
     </svg>
    </span>
   </span>
  </button>

  <button type="button" class="desk-tool tool-ink" data-tool="ink" aria-label="Pour ink spill wash">
   ${americaObjects.inkBottleArt()}
  </button>

  <button type="button" class="desk-tool tool-redact" data-tool="redact" aria-label="Apply horizontal redaction bars">
   ${americaObjects.markerArt()}
  </button>

  <!-- Full-width antique typewriter at the bottom holding the paper carriage -->
  <button type="button" class="desk-tool tool-typewriter" data-tool="type" aria-label="Use typewriter to apply legal text">
   ${americaObjects.fullTypewriterArt()}
  </button>
 </div>`
 host.append(section)

 const paperEl=section.querySelector('.field-paper')
 const untear=typeof tornEdge==='function'?tornEdge(paperEl,4.2,11):()=>{}
 const canvas=section.querySelector('canvas'),view=canvas.getContext('2d',{willReadFrequently:true})
 const tools=[...section.querySelectorAll('.desk-tool')]
 const url=URL.createObjectURL(new Blob(['(',studio.toString(),')()'],{type:'text/javascript'}))
 const phrases=[evidence.title,evidence.chapter,evidence.law[0][0],evidence.law[0][1].split('“')[1].split('”')[0],...evidence.law.slice(1,4).map(line=>line[0])]

 let worker,frame,dispose,started=false,lastJob=null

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

  lastJob={f,surface:job.surface,scenic:job.scenic,kind,palette:job.palette}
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
   setBusy(false);dispose();dispose=null
   for(const c of [specimens,ink,ground,scratch,resist])c.canvas.width=0
   if(dialog.open)refreshPostcard()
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
  setBusy(true)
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

 // -------------------------------------------------------------------------
 // Authentic website .paint-studio / .postcard modal (matches Afghanistan, Vietnam & Iceland!)
 // -------------------------------------------------------------------------
 function paintTexasBorder(c,bw,bh,band){
  c.fillStyle='#F2EADC';c.fillRect(0,0,bw,bh)
  c.strokeStyle='#472C23';c.lineWidth=Math.max(1.2,band*.08)
  c.strokeRect(band*.22,band*.22,bw-band*.44,bh-band*.44)
  c.strokeStyle='#823730';c.lineWidth=Math.max(1,band*.06)
  c.strokeRect(band*.48,band*.48,bw-band*.96,bh-band*.96)
  // Subtle indigo & brick diamond stitch motif along the border band
  const step=Math.max(14,band*.95)
  for(let x=band*1.1;x<bw-band;x+=step){
   for(const y of [band*.35,bh-band*.35]){
    c.fillStyle=Math.round(x/step)%2?'#414D70':'#823730'
    c.beginPath();c.moveTo(x,y-band*.13);c.lineTo(x+band*.13,y);c.lineTo(x,y+band*.13);c.lineTo(x-band*.13,y);c.closePath();c.fill()
   }
  }
  for(let y=band*1.1;y<bh-band;y+=step){
   for(const x of [band*.35,bw-band*.35]){
    c.fillStyle=Math.round(y/step)%2?'#505B3F':'#823730'
    c.beginPath();c.moveTo(x,y-band*.13);c.lineTo(x+band*.13,y);c.lineTo(x,y+band*.13);c.lineTo(x-band*.13,y);c.closePath();c.fill()
   }
  }
 }

 const dialog=document.createElement('dialog')
 dialog.className='viewer paint-studio america-studio'
 dialog.setAttribute('aria-label','A postcard from Texas: What the Ink Cannot Erase')
 dialog.innerHTML=`
  <div class="stage">
   <div class="postcard">
    <div class="card">
     <div class="face front" role="button" tabindex="0" aria-label="Turn the postcard over">
      <canvas class="pc-border" aria-hidden="true"></canvas>
      <div class="canvas"><img alt="${title}"></div>
     </div>
     <div class="face back" inert>
      <canvas class="pc-border" aria-hidden="true"></canvas>
      <p class="pc-head" aria-hidden="true">Post card</p>
      <textarea class="pc-message" aria-label="Your note" maxlength="600" placeholder="Spring blue never needed much room along a roadside shoulder to come back."></textarea>
      <p class="pc-place" aria-hidden="true">Texas · What the Ink Cannot Erase</p>
      <div class="pc-address">
       <div class="pc-stamp">${americaObjects.texasPostageStamp()}</div>
       <label class="pc-line pc-to"><span>To</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="someone far away"></label>
       <label class="pc-line pc-from"><span>From</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="your name"></label>
       <p class="pc-cta">Pressed stems,<br>kept against the ink.</p>
      </div>
     </div>
    </div>
   </div>
  </div>
  <div class="caption">
   <h2>What the Ink Cannot Erase</h2>
   <p class="which" aria-live="polite">Pressed Texas bluebonnets beneath institutional marks</p>
   <div class="pc-story">
    <p class="pc-theme">What remains<i>beneath the ink</i></p>
    <p class="pc-tale">Wildflowers pressed onto the page protect what lies underneath—whether quiet paper or a spring bluebonnet field—even after legal code, stamps, and redaction sweep across the sheet.</p>
    <button class="pc-turn" type="button" data-stroke>Turn it over and spread your word</button>
   </div>
   <div class="pc-word" hidden>
    <p class="pc-theme">Spread your word</p>
    <p class="pc-tale">Write a line on the back of this print, address it to someone you care about, and take the card with you.</p>
    <button class="pc-turn-front" type="button" data-stroke>Turn back to the painting</button>
   </div>
   <div class="tools">
    <button class="new" type="button" data-stroke>Take new one</button>
    <button class="take" type="button" data-stroke>Take the piece</button>
   </div>
   <button class="close" type="button" data-stroke>Back</button>
  </div>`
 document.body.append(dialog)

 const postcard=dialog.querySelector('.postcard')
 const front=dialog.querySelector('.front')
 const back=dialog.querySelector('.back')
 const pcImg=dialog.querySelector('.canvas img')
 const pcStory=dialog.querySelector('.pc-story')
 const pcWord=dialog.querySelector('.pc-word')
 const pcWhich=dialog.querySelector('.which')
 let flipped=false

 function drawBorders(){
  const w=front.offsetWidth||720,band=Math.round(Math.max(16,Math.min(34,w*.036)))
  postcard.style.setProperty('--band',band+'px')
  for(const bc of dialog.querySelectorAll('.pc-border')){
   const face=bc.parentElement,fw=face.offsetWidth,fh=face.offsetHeight
   if(!fw||!fh)continue
   const dpr=Math.min(2,devicePixelRatio||1)
   bc.width=Math.round(fw*dpr);bc.height=Math.round(fh*dpr)
   const ctx=bc.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0)
   paintTexasBorder(ctx,fw,fh,band)
  }
 }
 new ResizeObserver(drawBorders).observe(front)

 function refreshPostcard(){
  pcImg.src=canvas.toDataURL('image/png')
  if(lastJob)pcWhich.textContent=families[lastJob.f]+' · '+(lastJob.scenic?'Texas bluebonnet field':'cotton paper')
  requestAnimationFrame(drawBorders)
 }

 function flipCard(over=!flipped){
  flipped=over
  postcard.classList.toggle('flipped',over)
  back.inert=!over;front.inert=over
  pcWord.hidden=!over;pcStory.hidden=over
  dialog.classList.toggle('writing',over)
  typeof paperSounds!=='undefined'&&paperSounds.variant?.('paper-sliding')
 }

 snapBtn.onclick=()=>{
  if(!started)runPrint('mix',true)
  flipCard(false)
  refreshPostcard()
  typeof paperSounds!=='undefined'&&paperSounds.variant?.('paper-sliding')
  dialog.showModal()
  requestAnimationFrame(drawBorders)
 }
 front.onclick=()=>flipCard(true)
 front.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flipCard(true)}}
 back.onclick=e=>{if(!e.target.closest('textarea,input,label'))flipCard(false)}
 dialog.querySelector('.pc-turn').onclick=()=>flipCard(true)
 dialog.querySelector('.pc-turn-front').onclick=()=>flipCard(false)
 dialog.querySelector('.new').onclick=()=>{flipCard(false);runPrint('mix',true)}
 dialog.querySelector('.take').onclick=()=>{
  const out=document.createElement('canvas')
  out.width=1680;out.height=1080
  const ctx=out.getContext('2d')
  paintTexasBorder(ctx,out.width,out.height,44)
  ctx.drawImage(canvas,64,56,1552,968)
  const a=document.createElement('a')
  a.download='what-the-ink-cannot-erase-postcard.png'
  a.href=out.toDataURL('image/png')
  a.click()
  typeof paperSounds!=='undefined'&&paperSounds.variant?.('stamp-big')
 }
 dialog.querySelector('.close').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}

 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)&&!started){
   observer.disconnect()
   runPrint('mix',false)
  }
 },{rootMargin:'120px 0px'})
 observer.observe(section)

 return ()=>{
  observer.disconnect();untear()
  worker?.terminate();cancelAnimationFrame(frame);dispose?.();URL.revokeObjectURL(url)
  snapBtn.remove();dialog.remove();section.remove()
 }
}
