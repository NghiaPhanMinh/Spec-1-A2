// What the Ink Cannot Erase. Combinatorial generative painting on the website's own paper sheet
// rising out of a bottom-cropped antique typewriter, surrounded by physical desk tools (Draw/retry note,
// carved orange BANNED stamp, apothecary inkwell, edge-cropped redacting marker) with sketchy pencil
// arrows, and click-painting to open the native Afghanistan-style 3D postcard + stamper studio.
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
 </defs>`

 const edge=(x0,y0,x1,y1,n)=>Array.from({length:n},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n])
 const ragged=(pts,k)=>pts.map(([x,y],i)=>`${(x+Math.sin(i*7.3+k)*1.7).toFixed(1)},${(y+Math.cos(i*5.1+k)*1.7).toFixed(1)}`).join(' ')

 // Bottom-cropped full-width Antique Typewriter extended down through the 3rd keyboard row
 // (1-0, QWERTYUIOP, ASDFGHJKL;), cropped cleanly at the bottom edge of the screen.
 function croppedTypewriterArt(){
  const id='am-ftw'
  const cx=600,cy=96
  const bars=Array.from({length:29},(_,i)=>{
   const t=i/28,ang=Math.PI*(.11+.78*t)
   const x1=cx+Math.cos(ang)*52,y1=cy+Math.sin(ang)*36
   const x2=cx+Math.cos(ang)*218,y2=cy+Math.sin(ang)*122
   return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="url(#${id}-steel)" stroke-width="3.6"/>
    <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.4" fill="#DFD2C2" stroke="#3a231c" stroke-width="1"/>`
  }).join('')

  // 3 full rows of vintage rimmed QWERTY typewriter keys (1-0, Q-P, A-;)
  const keyRows=[
   {y:238,keys:'1234567890',x0:226,step:82},
   {y:288,keys:'QWERTYUIOP',x0:246,step:78},
   {y:338,keys:'ASDFGHJKL;',x0:268,step:74}
  ]
  const keysSvg=keyRows.map(row=>[...row.keys].map((ch,i)=>{
   const x=row.x0+i*row.step,y=row.y
   return `<g class="tw-key">
    <line x1="${x}" y1="${y+12}" x2="${x}" y2="${y+32}" stroke="#5a4538" stroke-width="4.2"/>
    <ellipse cx="${x}" cy="${y+4}" rx="23" ry="18" fill="#1A0D0B" opacity=".45"/>
    <ellipse cx="${x}" cy="${y}" rx="22" ry="17" fill="url(#${id}-chrome)" stroke="#472C23" stroke-width="1.4"/>
    <ellipse cx="${x}" cy="${y-1}" rx="17" ry="13" fill="#2A1C16" stroke="#74503D" stroke-width="1"/>
    <text x="${x}" y="${y+4.5}" text-anchor="middle" font-family="'Courier New',monospace" font-weight="bold" font-size="16" fill="#EFE6D8">${ch}</text>
   </g>`
  }).join('')).join('')

  return `<svg viewBox="0 0 1200 368" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${defs(id,1.5,.85)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
     <rect x="64" y="24" width="1072" height="38" rx="8" fill="#251B18" stroke="#140D0B" stroke-width="1.8"/>
     <rect x="96" y="16" width="1008" height="26" rx="5" fill="#1E1715" stroke="#472C23" stroke-width="1.4"/>
     <path d="M64 36 H22 Q14 36 14 48 V126 Q14 136 26 132 L40 122" fill="none" stroke="url(#${id}-chrome)" stroke-width="12"/>
     <path d="M64 36 H22 Q14 36 14 48 V126" fill="none" stroke="#472C23" stroke-width="1.5"/>
     <rect x="1136" y="20" width="44" height="44" rx="7" fill="#2C201C" stroke="#472C23" stroke-width="1.6"/>
     <path d="M1146 24v36M1156 24v36M1166 24v36" stroke="#74503D" stroke-width="1.4" opacity=".7"/>
     <rect x="116" y="28" width="968" height="9" rx="3" fill="url(#${id}-chrome)" stroke="#472C23" stroke-width="1"/>
     <rect x="272" y="23" width="52" height="19" rx="5" fill="#251B18" stroke="#5a3a2c" stroke-width="1.2"/>
     <rect x="876" y="23" width="52" height="19" rx="5" fill="#251B18" stroke="#5a3a2c" stroke-width="1.2"/>

     <path d="M124 62 H1076 L1148 424 H52 Z" fill="url(#${id}-bronze)" stroke="#24140E" stroke-width="2.2"/>
     <path d="M168 88 H1032 L1086 426 H114 Z" fill="#1D130F" stroke="#472C23" stroke-width="1.6"/>
     <g>
      <ellipse cx="268" cy="116" rx="74" ry="26" fill="#2A1D18" stroke="url(#${id}-chrome)" stroke-width="2.2"/>
      <ellipse cx="268" cy="114" rx="58" ry="18" fill="#3D2B23" stroke="#74503D" stroke-width="1.2"/>
      <circle cx="268" cy="114" r="9" fill="url(#${id}-brass)"/>
      <ellipse cx="932" cy="116" rx="74" ry="26" fill="#2A1D18" stroke="url(#${id}-chrome)" stroke-width="2.2"/>
      <ellipse cx="932" cy="114" rx="58" ry="18" fill="#3D2B23" stroke="#74503D" stroke-width="1.2"/>
      <circle cx="932" cy="114" r="9" fill="url(#${id}-brass)"/>
     </g>
     <path d="M294 102 Q445 64 568 74 H632 Q755 64 906 102 L900 116 Q752 80 632 90 H568 Q448 80 300 116 Z" fill="#14100E" stroke="#3a2c26" stroke-width="1"/>
     <path d="M368 112 A242 138 0 0 0 832 112 L790 100 A194 108 0 0 1 410 100 Z" fill="#2E221D" stroke="#74503D" stroke-width="1.4"/>
     <g class="tw-typebars">${bars}</g>
     <path d="M558 58 L576 118 Q600 128 624 118 L642 58 L620 58 L610 92 H590 L580 58 Z" fill="url(#${id}-chrome)" stroke="#3a231c" stroke-width="1.5"/>
     <path class="tw-striker" d="M594 114 L597 46 H603 L606 114 Z" fill="url(#${id}-chrome)" stroke="#2a1914" stroke-width="1.2"/>
     <path d="M126 174 Q360 226 600 226 Q840 226 1074 174 L1106 436 H94 Z" fill="none" stroke="url(#${id}-bronze)" stroke-width="26"/>
     <rect x="168" y="216" width="864" height="214" rx="14" fill="#17100D" stroke="#472C23" stroke-width="1.6"/>
     ${keysSvg}
    </g>
    <g opacity=".45" filter="url(#${id}-soft)">
     <path d="M138 66 H1062" stroke="#FFF8EA" stroke-width="2.5" fill="none"/>
    </g>
    <g fill="none" stroke="#823730" stroke-width="1.2" opacity=".22" transform="translate(2 1.4)" filter="url(#${id}-ink)">
     <path d="M124 62 H1076 L1148 424 H52 Z"/>
    </g>
   </g></svg>`
 }

 // Apothecary glass inkwell + irregular watercolour ink spill
 function inkBottleArt(){
  const id='am-ink'
  return `<svg viewBox="0 0 210 218" aria-hidden="true">${defs(id,2.2,.9)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)">
     <path d="M22 152 C14 134 38 118 58 124 C78 130 82 162 62 178 C40 190 26 172 22 152 Z" fill="#414D70" opacity=".82"/>
     <circle cx="14" cy="128" r="5" fill="#414D70" opacity=".7"/>
     <circle cx="32" cy="112" r="3.4" fill="#2c3550" opacity=".68"/>
     <circle cx="52" cy="192" r="3.8" fill="#414D70" opacity=".55"/>
    </g>
    <g filter="url(#${id}-ink)" stroke="#3a231c" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
     <path d="M84 18 L126 18 L121 48 L89 48 Z" fill="url(#${id}-wood)"/>
     <path d="M92 22v22M104 20v24M116 22v22" stroke="#5a3a2c" stroke-width=".9" opacity=".55"/>
     <rect x="78" y="45" width="54" height="14" rx="4" fill="url(#${id}-chrome)"/>
     <path d="M84 59 L126 59 L158 92 L162 184 Q162 198 148 198 L62 198 Q48 198 48 184 L52 92 Z" fill="#2d3448" stroke="#1e2230" stroke-width="1.7"/>
     <path d="M56 102 L154 102 L157 182 Q157 192 146 192 L64 192 Q53 192 53 182 Z" fill="#1e2436" stroke="none"/>
     <path d="M68 106 L142 106 L144 166 L66 166 Z" fill="#EFE6D8" stroke="#74503D" stroke-width="1.1"/>
     <rect x="74" y="112" width="62" height="48" fill="none" stroke="#946C52" stroke-width=".9"/>
     <text x="105" y="143" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="21" letter-spacing="3" fill="#472C23" stroke="none">INK</text>
     <path d="M78 153 H132" stroke="#823730" stroke-width="1.2" opacity=".75"/>
    </g>
    <g opacity=".45" filter="url(#${id}-soft)">
     <path d="M62 96 L84 65" stroke="#EFE6D8" stroke-width="4" stroke-linecap="round"/>
     <path d="M60 112 V180" stroke="#EFE6D8" stroke-width="2.8" stroke-linecap="round" opacity=".5"/>
    </g>
   </g></svg>`
 }

 // Long felt-tip redacting marker extending all the way past the right edge of the screen (Afghanistan-style!)
 function markerArt(){
  const id='am-mrk'
  return `<svg viewBox="0 0 460 76" aria-hidden="true">${defs(id,1.7,.95)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke="#241510" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
     <path d="M12 36 L36 25 L38 51 L12 42 Z" fill="#1A0D0B"/>
     <path d="M36 24 L74 19 L74 57 L36 52 Z" fill="#472C23"/>
     <rect x="74" y="18" width="16" height="40" fill="url(#${id}-chrome)"/>
     <path d="M90 17 L446 19 Q456 21 456 38 Q456 55 446 57 L90 59 Z" fill="#2c1d18"/>
     <rect x="112" y="25" width="196" height="26" rx="2" fill="#EFE6D8" stroke="#74503D" stroke-width="1"/>
     <rect x="122" y="34" width="176" height="8" fill="#1A0D0B" stroke="none"/>
    </g>
    <g opacity=".48" filter="url(#${id}-soft)">
     <path d="M94 22 L440 23" stroke="#EFE6D8" stroke-width="2.4" stroke-linecap="round"/>
     <path d="M94 55 L440 53" stroke="#1A0D0B" stroke-width="3" stroke-linecap="round"/>
    </g>
   </g></svg>`
 }

 // Torn paper note: initially says "Draw" (before first drawing), then switches to circular retry arrow
 function drawNoteArt(){
  const id='am-mix'
  const pts=[...edge(14,18,146,18,12),...edge(146,18,146,144,12),...edge(146,144,14,144,12),...edge(14,144,14,18,12)]
  const poly=ragged(pts,3.1)
  return `<svg viewBox="0 0 160 160" aria-hidden="true">${defs(id,1.9,.9)}
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)">
     <polygon points="${poly}" fill="#E9D8B8" stroke="#946C52" stroke-width="1.2"/>
     <rect x="46" y="4" width="68" height="20" fill="#CAB277" opacity=".76" transform="rotate(-3 80 14)"/>
     <g class="note-state-draw">
      <text x="80" y="96" text-anchor="middle" font-family="'Reenie Beanie', 'Kiya Handwrite', cursive" font-size="56" fill="#321e18">Draw</text>
     </g>
     <g class="note-state-retry">
      <path d="M111 76 A34 34 0 1 1 94 49" fill="none" stroke="#321e18" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M81 36 L98 48 L83 62" fill="none" stroke="#321e18" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
     </g>
    </g>
   </g></svg>`
 }

 // Handcrafted print-style wooden scales stamp matching all other desk objects (-ink, -tooth, -soft + crisp ink outline!)
 function bannedStampReplica(){
  const id='am-stmp'
  return `<svg viewBox="0 0 340 112" aria-hidden="true">${defs(id,1.7,.95)}
   <defs>
    <linearGradient id="${id}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5635"/><stop offset=".45" stop-color="#B78355"/><stop offset="1" stop-color="#7B4B2E"/></linearGradient>
    <linearGradient id="${id}-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DEC094"/><stop offset=".5" stop-color="#CE9F6E"/><stop offset="1" stop-color="#B58352"/></linearGradient>
   </defs>
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke="#3A231C" stroke-linejoin="round" stroke-linecap="round">
     <rect x="10" y="88" width="320" height="16" rx="5" fill="#6E281F" stroke-width="1.8"/>
     <rect x="8" y="68" width="324" height="28" rx="6" fill="url(#${id}-side)" stroke-width="1.8"/>
     <rect x="8" y="10" width="324" height="72" rx="6" fill="url(#${id}-top)" stroke-width="2"/>
     <path d="M16 18 H324 M16 74 H324" stroke="#6E4429" stroke-width=".9" opacity=".42"/>
     <rect x="20" y="19" width="300" height="54" rx="4" fill="#843E30" stroke="#472118" stroke-width="1.8"/>
     <rect x="26" y="24" width="288" height="44" rx="2" fill="none" stroke="#C57B5A" stroke-width="1.3" opacity=".82"/>
     <!-- Engraved scales-of-justice emblem -->
     <g transform="translate(142 18) scale(.88)" stroke="#DF9873" fill="#DF9873">
      <circle cx="32" cy="32" r="26" fill="none" stroke-width="2.2"/>
      <path d="M32 14v31M17 23h30M17 23l-6.5 14h13l-6.5-14m30 0-6.5 14h13l-6.5-14" fill="none" stroke-width="2"/>
      <path d="M10.5 37h13a6.5 6.5 0 0 1-13 0Zm30 0h13a6.5 6.5 0 0 1-13 0ZM32 43l-9.5 6.5h19Z" stroke="none"/>
     </g>
    </g>
    <g opacity=".45" filter="url(#${id}-soft)">
     <path d="M16 14 H324" stroke="#FFF8EA" stroke-width="2.4" fill="none"/>
     <path d="M16 94 H324" stroke="#1A0D0B" stroke-width="2.6" fill="none"/>
    </g>
    <g fill="none" stroke="#823730" stroke-width="1.1" opacity=".26" transform="translate(2 1.4)" filter="url(#${id}-ink)">
     <rect x="8" y="10" width="324" height="72" rx="6"/>
    </g>
   </g></svg>`
 }

 // Single handcrafted Texas bluebonnet petal in the site's printmaking SVG style (-ink, -tooth, -soft + ink outline)
 function bluebonnetPetalArt(){
  const id='am-pet'
  return `<svg viewBox="0 0 150 118" aria-hidden="true">${defs(id,1.8,.92)}
   <defs>
    <linearGradient id="${id}-petal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#687B98"/><stop offset=".48" stop-color="#4A5A82"/><stop offset="1" stop-color="#354063"/></linearGradient>
    <linearGradient id="${id}-lip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#59688C"/><stop offset="1" stop-color="#414D70"/></linearGradient>
   </defs>
   <g filter="url(#${id}-tooth)">
    <g filter="url(#${id}-ink)" stroke="#2F2320" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
     <!-- Small moss calyx stem base -->
     <path d="M14 78 C20 71 28 69 36 72 C32 82 23 86 14 78 Z" fill="#505B3F"/>
     <!-- Upper bluebonnet banner petal -->
     <path d="M28 68 C34 34 62 12 96 14 C122 16 136 32 134 52 C131 70 108 78 78 76 C56 75 40 72 28 68 Z" fill="url(#${id}-petal)"/>
     <!-- Lower wing petal -->
     <path d="M32 70 C54 62 96 64 128 74 C118 96 92 104 66 98 C46 93 36 82 32 70 Z" fill="url(#${id}-lip)"/>
     <!-- Signature cream-white bluebonnet banner heart + golden pollen fleck -->
     <path d="M62 48 C72 30 92 26 105 34 C112 40 108 52 94 56 C80 60 68 56 62 48 Z" fill="#EFE6D8" stroke="#414D70" stroke-width="1"/>
     <path d="M74 44 C82 37 92 36 97 41" fill="none" stroke="#C3AD5D" stroke-width="3.2"/>
     <!-- Delicate petal veins -->
     <path d="M40 62 Q72 44 120 38 M44 74 Q78 76 116 80" fill="none" stroke="#D8D4D8" stroke-width="1.1" opacity=".55"/>
    </g>
    <g opacity=".42" filter="url(#${id}-soft)">
     <path d="M52 24 Q86 16 118 26" stroke="#FFF8EA" stroke-width="2.6" fill="none"/>
     <path d="M48 92 Q86 98 114 88" stroke="#1A0D0B" stroke-width="2.4" fill="none"/>
    </g>
    <g fill="none" stroke="#823730" stroke-width="1" opacity=".24" transform="translate(1.8 1.2)" filter="url(#${id}-ink)">
     <path d="M28 68 C34 34 62 12 96 14 C122 16 136 32 134 52 C131 70 108 78 78 76"/>
    </g>
   </g></svg>`
 }

 // Coloured-pencil perforated Texas bluebonnet postage stamp (same filter pipeline as Afghanistan's afghanStamp!)
 function texasPostageStamp(){
  const holes=[]
  for(let k=0;k<=12;k++)holes.push([k*100/12,0],[k*100/12,124])
  for(let k=1;k<15;k++)holes.push([0,k*124/15],[100,k*124/15])
  const bluebonnet=(x,y,s,turn)=>`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">
   <path d="M0 0 C-1 10 -.6 20 0 32" stroke="#505B3F" stroke-width="1.6" fill="none"/>
   <path d="M0 24 C-7 18 -10 11 -9 5 C-5 10 -2 16 0 24Z" fill="#505B3F"/>
   <path d="M0 28 C6 22 9 15 9 10 C5 15 2 20 0 28Z" fill="#5F6A48"/>
   <ellipse cx="0" cy="-6" rx="5.5" ry="12" fill="#414D70"/>
   <ellipse cx="-2.2" cy="-2" rx="3.4" ry="6.5" fill="#59688C"/>
   <ellipse cx="2.4" cy="-3" rx="3.2" ry="6.2" fill="#687B98"/>
   <ellipse cx="0" cy="-16" rx="2.6" ry="3.8" fill="#EFE6D8"/>
  </g>`
  return `<svg class="af-stamp tx-stamp" viewBox="0 0 100 124" role="img" aria-label="A postage stamp of Texas: roadside bluebonnets">
   <defs>
    <style>.tx-stamp .art :is(path,circle,ellipse,rect):not([stroke]):not([fill^="url"]){stroke:#472C23;stroke-opacity:.52;stroke-width:.5;stroke-linejoin:round;stroke-linecap:round}</style>
    <mask id="tx-stamp-edge"><rect width="100" height="124" fill="#fff"/>${holes.map(([x,y])=>`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.1"/>`).join('')}</mask>
    <pattern id="tx-stamp-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 .6 H2.2" stroke="#472C23" stroke-width=".32"/></pattern>
    <filter id="tx-stamp-print" x="-5%" y="-5%" width="110%" height="110%">
     <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="4" result="wobble"/>
     <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="drawn"/>
     <feTurbulence type="fractalNoise" baseFrequency="1.1 .55" numOctaves="2" seed="9" result="grain"/>
     <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.8 0 0 0 1.9" result="tooth"/>
     <feComposite in="drawn" in2="tooth" operator="in"/>
    </filter>
    <filter id="tx-stamp-type" x="-5%" y="-5%" width="110%" height="110%">
     <feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="1" seed="2" result="w"/>
     <feDisplacementMap in="SourceGraphic" in2="w" scale=".8" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <linearGradient id="tx-stamp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9EB0C4"/><stop offset="1" stop-color="#EFE6D8"/></linearGradient>
   </defs>
   <g mask="url(#tx-stamp-edge)">
    <rect width="100" height="124" fill="#F3ECDF"/>
    <g filter="url(#tx-stamp-print)">
     <g class="art">
      <rect x="9" y="9" width="82" height="90" fill="url(#tx-stamp-sky)"/>
      <path d="M9 68 C28 60 56 64 91 58 V99 H9Z" fill="#B9A777"/>
      <path d="M9 78 C32 72 64 76 91 72 V99 H9Z" fill="#505B3F"/>
      ${bluebonnet(28,74,1.15,-8)}${bluebonnet(51,68,1.35,2)}${bluebonnet(72,76,1.1,9)}
     </g>
     <rect x="9" y="9" width="82" height="90" fill="url(#tx-stamp-hatch)" opacity=".15"/>
     <rect x="9" y="99" width="82" height="16" fill="#F3ECDF"/>
     <rect x="9" y="9" width="82" height="106" fill="none" stroke="#823730" stroke-width=".9"/>
    </g>
    <g filter="url(#tx-stamp-type)">
     <text x="50" y="110.6" text-anchor="middle" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="9.4" letter-spacing="1.4" fill="#823730">TEXAS · USA</text>
     <text x="13" y="21" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="10" fill="#472C23">73¢</text>
    </g>
   </g>
  </svg>`
 }

 // Postmark struck when "Take the piece" is clicked (direct copy of Afghanistan's postmarkSvg!)
 function texasPostmarkSvg(strike=1){
  const day=new Date(),months=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
  const date=`${day.getDate()} ${months[day.getMonth()]} ${String(day.getFullYear()).slice(2)}`
  const wave=y=>`M150,${y} q11,-10 22,0 t22,0 t22,0 t22,0 t22,0 t22,0`
  const tilt=(strike*47)%60-30
  return `<svg class="pm" viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <filter id="tx-pm-ink-${strike}" x="-5%" y="-5%" width="110%" height="110%">
     <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${strike*13}" result="grain"/>
     <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.75" result="spots"/>
     <feComposite in="SourceGraphic" in2="spots" operator="in" result="inked"/>
     <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="1" seed="${strike*5}" result="wob"/>
     <feDisplacementMap in="inked" in2="wob" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <linearGradient id="tx-pm-press-${strike}" gradientTransform="rotate(${tilt} .5 .5)"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".82"/></linearGradient>
    <mask id="tx-pm-mask-${strike}"><rect width="300" height="180" fill="url(#tx-pm-press-${strike})"/></mask>
    <path id="tx-pm-top-${strike}" d="M38,90a52,52 0 0 1 104,0"/><path id="tx-pm-bot-${strike}" d="M26,90a64,64 0 0 0 128,0"/>
   </defs>
   <g mask="url(#tx-pm-mask-${strike})"><g filter="url(#tx-pm-ink-${strike})" fill="none" stroke="#823730" style="font-family:'Darker Grotesque', sans-serif">
    <circle cx="90" cy="90" r="78" stroke-width="4"/><circle cx="90" cy="90" r="70" stroke-width="1.6"/>
    ${[42,66,90,114,138].map(y=>`<path d="${wave(y)}" stroke-width="3.4" stroke-linecap="round"/>`).join('')}
    <text fill="#823730" stroke="none" font-size="17" font-weight="800" letter-spacing="3" text-anchor="middle"><textPath href="#tx-pm-top-${strike}" startOffset="50%">AUSTIN</textPath></text>
    <text fill="#823730" stroke="none" font-size="15" font-weight="800" letter-spacing="2.4" text-anchor="middle"><textPath href="#tx-pm-bot-${strike}" startOffset="50%">TEXAS · USA</textPath></text>
    <text x="90" y="86" fill="#823730" stroke="none" font-size="22" font-weight="800" text-anchor="middle">${date}</text>
    <text x="90" y="108" fill="#823730" stroke="none" font-size="12" font-weight="800" letter-spacing="3.5" text-anchor="middle">TAKEN</text>
   </g></g>
  </svg>`
 }

 // Wooden-knob rubber stamper that strikes the postcard back (identical to Afghanistan's STAMPER!)
 const STAMPER=`<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
   <radialGradient id="tx-knob" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#C08A5A"/><stop offset=".55" stop-color="#8A5A36"/><stop offset="1" stop-color="#5A3620"/></radialGradient>
   <linearGradient id="tx-block" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9764A"/><stop offset="1" stop-color="#6E4528"/></linearGradient>
  </defs>
  <rect x="22" y="40" width="156" height="128" rx="10" fill="#6B2620"/>
  <rect x="18" y="30" width="164" height="128" rx="12" fill="url(#tx-block)"/>
  <rect x="18" y="30" width="164" height="128" rx="12" fill="none" stroke="#4A2C18" stroke-width="2" opacity=".5"/>
  <path d="M30 44 H170" stroke="#E7C49B" stroke-width="2" opacity=".35"/>
  <ellipse cx="100" cy="104" rx="34" ry="14" fill="#4A2C18" opacity=".45"/>
  <path d="M76 98 C78 70 122 70 124 98 Z" fill="#7A4C2C"/>
  <circle cx="100" cy="62" r="40" fill="url(#tx-knob)"/>
  <ellipse cx="88" cy="48" rx="14" ry="8" fill="#F1D3AE" opacity=".35"/>
 </svg>`

 return {croppedTypewriterArt,inkBottleArt,markerArt,drawNoteArt,bannedStampReplica,bluebonnetPetalArt,texasPostageStamp,texasPostmarkSvg,STAMPER}
})()

function notebookIllustration(page,studio){
 const W=1536,H=960
 const still=matchMedia('(prefers-reduced-motion:reduce)')
 const title='What the Ink Cannot Erase'
 const phrases=typeof evidence!=='undefined'
  ?[evidence.title,evidence.chapter,evidence.law[0][0],evidence.law[0][1].split('“')[1].split('”')[0],...evidence.law.slice(1,4).map(line=>line[0])]
  :['TEXAS HEALTH AND SAFETY CODE','CHAPTER 170A. PERFORMANCE OF ABORTION','Sec. 170A.002. PROHIBITED ABORTION; EXCEPTIONS.']

 const figure=document.createElement('figure')
 figure.className='field-illustration'
 figure.dataset.phase='idle'
 figure.dataset.drawn='false'
 figure.innerHTML=`
  <div class="field-studio-arena">
   <div class="studio-arrows" aria-hidden="true">
    <canvas></canvas>
    <p class="hint-draw">press to draw.</p>
    <p class="hint-petal">press for bluebonnet only.</p>
    <p class="hint-stamp">press to stamp.</p>
    <p class="hint-ink">press for ink.</p>
    <p class="hint-redact">press to redact.</p>
    <p class="hint-card" hidden>click painting for postcard</p>
   </div>
   <div class="studio-left-tools">
    <button class="desk-tool tool-mix" type="button" data-tool="mix" aria-label="Draw a new painting">${americaObjects.drawNoteArt()}</button>
    <button class="desk-tool tool-petal" type="button" data-tool="bluebonnet" aria-label="Generate Texas bluebonnets only">${americaObjects.bluebonnetPetalArt()}</button>
    <button class="desk-tool tool-stamp" type="button" data-tool="stamp" aria-label="Stamp with BANNED block">${americaObjects.bannedStampReplica()}</button>
   </div>
   <div class="field-paper-shadow">
    <i class="tape field-tape" data-hue="0" aria-hidden="true"></i>
    <div class="field-paper" role="button" tabindex="0" aria-label="Press Draw to begin painting, or press the finished painting to open the postcard">
     <canvas class="field-canvas" width="${W}" height="${H}" role="img" aria-label="${title}"></canvas>
    </div>
   </div>
   <div class="studio-right-tools">
    <button class="desk-tool tool-ink" type="button" data-tool="ink" aria-label="Spill dark ink wash">${americaObjects.inkBottleArt()}</button>
    <button class="desk-tool tool-redact" type="button" data-tool="redact" aria-label="Redact across the sheet">${americaObjects.markerArt()}</button>
   </div>
   <button class="desk-tool tool-typewriter" type="button" data-tool="type" aria-label="Type legal statute onto the sheet">${americaObjects.croppedTypewriterArt()}</button>
  </div>`
 page.append(figure)

 const arena=figure.querySelector('.field-studio-arena')
 const paperEl=figure.querySelector('.field-paper')
 const canvas=figure.querySelector('.field-canvas')
 const ctx=canvas.getContext('2d')
 const tools=[...figure.querySelectorAll('.desk-tool')]
 const arrowsHost=figure.querySelector('.studio-arrows')
 const arrowsCanvas=arrowsHost.querySelector('canvas')
 const hintDraw=arrowsHost.querySelector('.hint-draw')
 const hintPetal=arrowsHost.querySelector('.hint-petal')
 const hintStamp=arrowsHost.querySelector('.hint-stamp')
 const hintInk=arrowsHost.querySelector('.hint-ink')
 const hintRedact=arrowsHost.querySelector('.hint-redact')
 const hintCard=arrowsHost.querySelector('.hint-card')

 // Apply the website's own torn paper helper to the drawing sheet
 const closeTorn=typeof tornEdge==='function'?tornEdge(paperEl,4.2,11):()=>{}

 // Clean blank white/ivory website paper sheet — replaced fresh on every Draw / tool press!
 function clearToBlankSheet(animateFeed=false){
  ctx.clearRect(0,0,W,H)
  ctx.fillStyle='#FAF6EE'
  ctx.fillRect(0,0,W,H)
  if(animateFeed&&!still.matches){
   paperEl.animate([
    {transform:'translateY(14px)',opacity:.72},
    {transform:'translateY(0)',opacity:1}
   ],{duration:260,easing:'cubic-bezier(.22,.72,.24,1)'})
  }
 }
 clearToBlankSheet(false)

 // Synchronized studio foley controller (plays each sound ONLY when that exact visual phase/element is active!)
 const strikerEl=figure.querySelector('.tw-striker')
 function stopStudioAudio(){
  if(typeof paperSounds==='undefined')return
  paperSounds.hold?.('water-brush',false)
  paperSounds.hold?.('highlighter',false)
  paperSounds.hold?.('pencil-short',false)
 }

 // Sketchy plum pencil arrows pointing to the objects (Image 4 style via site's pencilArrows!)
 let arrowFrame=0
 function drawStudioArrows(){
  if(!arena.isConnected||typeof pencilArrows!=='function')return
  const Wbox=arena.clientWidth,Hbox=arena.clientHeight
  if(!Wbox||!Hbox)return
  const ar=arena.getBoundingClientRect()
  const rel=el=>{const r=el.getBoundingClientRect();return {l:r.left-ar.left,t:r.top-ar.top,r:r.right-ar.left,b:r.bottom-ar.top,w:r.width,h:r.height}}
  const mix=rel(figure.querySelector('.tool-mix'))
  const petal=rel(figure.querySelector('.tool-petal'))
  const stamp=rel(figure.querySelector('.tool-stamp'))
  const ink=rel(figure.querySelector('.tool-ink'))
  const redact=rel(figure.querySelector('.tool-redact'))
  const tw=rel(figure.querySelector('.tool-typewriter'))
  const mobile=matchMedia('(max-width:760px)').matches
  const arrows=[]

  if(mobile){
   hintDraw.style.left=Math.max(8,mix.l+2)+'px'
   hintDraw.style.top=Math.max(4,mix.t-30)+'px'
   hintPetal.hidden=true
   hintStamp.hidden=true
   hintInk.hidden=true
   hintRedact.hidden=true
   arrows.push({from:[mix.l+42,mix.t-8],to:[mix.l+mix.w*.5,mix.t+4],bow:.08})
  }else{
   hintPetal.hidden=false
   hintStamp.hidden=false
   hintInk.hidden=false
   hintRedact.hidden=false
   const lw=el=>el.offsetWidth||110

   // 1. "press to draw." above the Draw/retry sticky note
   const dlx=Math.max(10,mix.l+mix.w*.5-lw(hintDraw)*.5),dly=Math.max(2,mix.t-44)
   hintDraw.style.left=dlx+'px';hintDraw.style.top=dly+'px'
   arrows.push({from:[dlx+lw(hintDraw)*.5,dly+26],to:[mix.l+mix.w*.48,mix.t+4],bow:-.1})

   // 2. "press for bluebonnet only." cleanly above the single bluebonnet petal
   const plx=Math.max(8,petal.l+petal.w*.46-lw(hintPetal)*.5),ply=Math.max(mix.b+6,petal.t-36)
   hintPetal.style.left=plx+'px';hintPetal.style.top=ply+'px'
   arrows.push({from:[plx+lw(hintPetal)*.5,ply+26],to:[petal.l+petal.w*.52,petal.t+10],bow:.08})

   // 3. "press to stamp." neatly below the bigger wooden scales stamp
   const slx=Math.max(12,stamp.l+stamp.w*.46-lw(hintStamp)*.5),sly=Math.min(tw.t-36,stamp.b+20)
   hintStamp.style.left=slx+'px';hintStamp.style.top=sly+'px'
   arrows.push({from:[slx+lw(hintStamp)*.5,sly-4],to:[stamp.l+stamp.w*.5,stamp.b-4],bow:.1})

   // 4. "press for ink." cleanly above the bigger INK bottle
   const ilx=Math.min(Wbox-lw(hintInk)-8,Math.max(ink.l+ink.w*.5-lw(hintInk)*.5,ink.l-16)),ily=Math.max(2,ink.t-44)
   hintInk.style.left=ilx+'px';hintInk.style.top=ily+'px'
   arrows.push({from:[ilx+lw(hintInk)*.5,ily+26],to:[ink.l+ink.w*.46,ink.t+6],bow:.1})

   // 5. "press to redact." cleanly above the redacting marker pointing DOWN to the marker body/tip
   const redTipY=redact.t+redact.h*.54
   const rlx=Math.min(Wbox-lw(hintRedact)-10,Math.max(ink.l-12,redact.l+10)),rly=Math.min(redTipY-64,Math.max(ink.b+18,(ink.b+redTipY)*.5-28))
   hintRedact.style.left=rlx+'px';hintRedact.style.top=rly+'px'
   arrows.push({from:[rlx+lw(hintRedact)*.45,rly+28],to:[redact.l+redact.w*.24,redTipY-6],bow:-.08})
  }

  // Subtle postcard cue cleanly aligned over the left-center top of the painting (miles away from "press for ink.")
  const drawn=figure.dataset.drawn==='true'
  hintCard.hidden=!drawn||mobile
  if(drawn&&!mobile){
   const pr=rel(paperEl)
   const clx=Math.max(pr.l+10,pr.l+pr.w*.06),cly=Math.max(2,pr.t-34)
   hintCard.style.left=clx+'px';hintCard.style.top=cly+'px'
  }
  pencilArrows(arrowsCanvas,arrows,Wbox,Hbox)
 }
 const scheduleArrows=()=>{cancelAnimationFrame(arrowFrame);arrowFrame=requestAnimationFrame(drawStudioArrows)}
 const arrowObserver=new ResizeObserver(scheduleArrows)
 arrowObserver.observe(arena)
 document.fonts?.ready.then(scheduleArrows)
 scheduleArrows()

 // -------------------------------------------------------------------------
 // EXACT Original Offscreen Worker Painting + Step-by-Step Playback (restored verbatim!)
 // -------------------------------------------------------------------------
 const url=URL.createObjectURL(new Blob(['(',studio.toString(),')()'],{type:'text/javascript'}))
 const ARCH_NAMES=['Monumental Specimen','Macro Botanical','Diagonal Flow','Asymmetrical Clusters','Rising Botanical Rhythm','Botanical Enclosure','Framed Path','Scattered Field']
 let worker=null,frame=0,dispose=null,current=null,hasDrawn=false,onReadyCallback=null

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
 const setBusy=busy=>{
  for(const btn of tools){
   if(busy)btn.setAttribute('aria-disabled','true')
   else btn.removeAttribute('aria-disabled')
  }
 }

 const play=(job,quick)=>{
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

  const family=ARCH_NAMES[f]||'Texas Bluebonnets'
  const meta={scenic:!!job.scenic,surface:job.surface||'',family}
  Object.assign(figure.dataset,{
   family,surface:job.surface||'',ground:job.scenic?'landscape':'paper',
   palette:job.palette||'',treatment:kind||'',intensity:job.force,lift,story:job.story||'',drawn:'true'
  })
  canvas.setAttribute('aria-label',`${title}. ${family}. Pressed Texas wildflowers protect the painting beneath ${kind} marks.`)
  hasDrawn=true
  scheduleArrows()

  const specimens=layer(),ink=layer(),ground=base.getContext('2d'),scratch=layer(),resist=layer()
  const count=flowers.length
  const opening=(job.scenic?(quick?520:1180):(quick?240:460))
  const preserve=opening+(quick?580+count*26:1280+count*52)*(.65+.35*pace)
  const pause=quick?180:400
  const reveal=(lift==='together'?(quick?680:1320):(quick?920:1880))*(.65+.35*pace)

  figure.dataset.phase='preservation'
  const start=performance.now(),calm=still.matches
  let merged=false,landscapeReady=false,built=0,lifted=0,last=-100
  // Per-channel foley throttle timers so sounds fire IN EXACT SYNC with on-screen marks
  let lastStampSfx=0,lastTypeSfx=0,lastFlowerSfx=0,lastLiftSfx=0,strikerKick=0
  const sfx=typeof paperSounds!=='undefined'?paperSounds:null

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
   ctx.clearRect(0,0,W,H)
   if(elapsed<opening){
    // Synchronized watercolor brush sound ONLY while the landscape sky & meadow are actively painting!
    if(sfx&&job.scenic)sfx.hold?.('water-brush',true)
    ctx.globalAlpha=clamp(elapsed/(opening*.28));ctx.drawImage(ground.canvas,0,0)
    const skyP=clamp(elapsed/(opening*.62))
    if(skyP>0){
     ctx.save();ctx.globalAlpha=skyP
     ctx.beginPath();ctx.rect(0,0,W*clamp(skyP*1.25),H);ctx.clip()
     ctx.drawImage(sky,0,0);ctx.restore()
    }
    const fieldP=clamp((elapsed/opening-.32)/.68)
    if(fieldP>0){
     ctx.save();ctx.globalAlpha=fieldP
     ctx.beginPath();ctx.rect(0,H*(1-fieldP),W,H*fieldP);ctx.clip()
     ctx.drawImage(field,0,0);ctx.restore()
    }
    ctx.globalAlpha=1
    frame=requestAnimationFrame(draw);return
   }
   ctx.drawImage(ground.canvas,0,0)

   const n=t*(count+1)
   while(built<count&&built+2<=n){
    const p=flowers[built++]
    specimens.save();specimens.shadowColor='#472c2344';specimens.shadowBlur=3;specimens.shadowOffsetY=2
    place(specimens,p,p.image,p.depth);specimens.restore()
    // Soft paper/botanical placement sound right as pressed specimens land on the sheet
    if(sfx&&!calm&&now-lastFlowerSfx>240){lastFlowerSfx=now;sfx.play?.('soft')}
   }
   if(job.pureBluebonnet){
    // Pure Texas bluebonnet-only artwork: keep the blooming watercolor specimens on the painting with ZERO censorship!
    ctx.drawImage(specimens.canvas,0,0)
    for(let i=built;i<Math.min(n,count);i++){
     const p=flowers[i],a=clamp((n-i)/2)
     place(ctx,p,p.image,p.depth*a,-22*(1-a),.08*(1-a))
    }
    if(t<1){frame=requestAnimationFrame(draw);return}
    stopStudioAudio()
    figure.dataset.phase='afterimage'
    current={meta:{scenic:!!job.scenic,surface:'bluebonnet-only',family:'Texas Bluebonnets Only'},seed:job.seed,url:canvas.toDataURL('image/png')}
    setBusy(false);dispose();dispose=null
    for(const c of [specimens,ink,ground,scratch,resist])c.canvas.width=0
    if(onReadyCallback){const fn=onReadyCallback;onReadyCallback=null;fn(current)}
    return
   }
   for(const m of marks)if(m.image&&time>=m.start+m.span)apply(m.kind==='ink'?scratch:ink,m,1)
   if(!merged&&settle>=0){
    ink.globalCompositeOperation='destination-over';ink.drawImage(scratch.canvas,0,0)
    ink.globalCompositeOperation='source-over';merged=true
   }
   if(!v){
    figure.dataset.phase=time>=0?'interference':'preservation'
    ctx.drawImage(specimens.canvas,0,0)
    for(let i=built;i<Math.min(n,count);i++){
     const p=flowers[i],a=clamp((n-i)/2)
     place(ctx,p,p.image,p.depth*a,-22*(1-a),.08*(1-a))
    }
    let activeInk=false,activeMarker=false
    if(!merged){
     ctx.drawImage(scratch.canvas,0,0)
     for(const m of drops)if(m.image&&time>m.start){
      activeInk=true
      apply(ctx,m,clamp((time-m.start)/m.span))
     }
    }
    ctx.drawImage(ink.canvas,0,0)
    for(const m of lines)if(m.image&&time>m.start){
     if(m.kind==='marker'){
      activeMarker=true
     }else if(m.kind==='stamp'&&!m.sfxDone){
      m.sfxDone=true
      if(sfx&&!calm&&now-lastStampSfx>150){
       lastStampSfx=now
       sfx.variant?.(lines.length>18?'stamp-small':'stamp-big',{passive:true})
      }
     }else if(m.kind==='type'){
      if(sfx&&!calm&&now-lastTypeSfx>88){
       lastTypeSfx=now
       sfx.play?.('click')
       if(strikerEl&&now-strikerKick>95){
        strikerKick=now
        strikerEl.style.transform='translateY(-11px)'
        setTimeout(()=>{if(strikerEl)strikerEl.style.transform=''},62)
       }
      }
     }
     apply(ctx,m,clamp((time-m.start)/m.span))
    }
    if(sfx&&!calm){
     sfx.hold?.('water-brush',activeInk)
     sfx.hold?.('highlighter',activeMarker)
    }
   }else{
    if(sfx&&!calm){
     sfx.hold?.('water-brush',false)
     sfx.hold?.('highlighter',false)
    }
    figure.dataset.phase='revelation'
    const span=lift==='together'?.74:Math.min(.42,.14+1/count)
    const at=i=>clamp((v-(1-span)*i/Math.max(1,count-1))/span)
    while(lifted<count&&at(lifted)>=.9999){
     const p=flowers[order[lifted++]]
     place(resist,p,p.mask)
     if(sfx&&!calm&&now-lastLiftSfx>210){
      lastLiftSfx=now
      sfx.variant?.('peel-sticky-note',{passive:true})
     }
    }
    scratch.clearRect(0,0,W,H)
    for(let i=lifted;i<count;i++){
     const p=flowers[order[i]],a=at(i)
     if(a===0)place(ctx,p,p.image,p.depth)
    }
    scratch.drawImage(ink.canvas,0,0)
    scratch.globalCompositeOperation='destination-out';scratch.drawImage(resist.canvas,0,0)
    for(let i=lifted;i<count&&at(i)>0;i++){
     const p=flowers[order[i]]
     place(scratch,p,p.mask,clamp(at(i)*5))
    }
    scratch.globalCompositeOperation='source-over';ctx.drawImage(scratch.canvas,0,0)
    for(let i=lifted;i<count&&at(i)>0;i++){
     const p=flowers[order[i]],a=at(i)
     place(ctx,p,p.image,p.depth*(1-a),-a*a*143,a*.17)
    }
   }
   if(v<1){frame=requestAnimationFrame(draw);return}
   stopStudioAudio()
   figure.dataset.phase='afterimage'
   current={meta,seed:job.seed,url:canvas.toDataURL('image/png')}
   setBusy(false);dispose();dispose=null
   for(const c of [specimens,ink,ground,scratch,resist])c.canvas.width=0
   if(onReadyCallback){const fn=onReadyCallback;onReadyCallback=null;fn(current)}
  }
  frame=requestAnimationFrame(draw)
 }

 const runPrint=(tool=null,quick=false,cb=null)=>{
  cancelAnimationFrame(frame)
  stopStudioAudio()
  dispose?.();dispose=null
  worker?.terminate();worker=null
  onReadyCallback=cb
  // Always swap to a brand-new clean blank white paper sheet + play paper replacement sound right on swap!
  clearToBlankSheet(true)
  if(typeof paperSounds!=='undefined'){
   paperSounds.play?.('open')
   paperSounds.variant?.('paper-sliding')
  }
  const seed=nextAmericaPrint()
  figure.dataset.phase='preparing'
  figure.dataset.drawn='true'
  hasDrawn=true
  scheduleArrows()
  setBusy(true)
  worker=new Worker(url)
  worker.onmessage=({data})=>{worker.terminate();worker=null;play(data,quick)}
  worker.onerror=e=>{console.error(e.message,e.lineno);stopStudioAudio();setBusy(false);worker.terminate();worker=null}
  worker.postMessage({seed,phrases,tool:tool==='mix'?null:tool})
 }

 for(const btn of tools){
  btn.onclick=()=>{
   if(btn.hasAttribute('aria-disabled'))return
   btn.classList.add('is-acting')
   setTimeout(()=>btn.classList.remove('is-acting'),320)
   // Paper-swap sound plays immediately in runPrint(); each visual element's own sound plays in sync inside play()!
   runPrint(btn.dataset.tool,hasDrawn)
  }
 }

 // -------------------------------------------------------------------------
 // Authentic Afghanistan-style .viewer.studio.paint-studio Postcard Modal
 // (exact fonts, 3D flip, initial "Texas Bluebonnets" note, stamper animation, 2400px PNG export!)
 // -------------------------------------------------------------------------
 const bandFor=w=>Math.round(Math.max(18,Math.min(44,w*.042)))
 // Paint ONLY the decorative border band (leaving the interior transparent, just like Afghanistan's Kilim.paint!)
 function paintTexasBorder(c,bw,bh,band){
  c.save()
  c.strokeStyle='#472C23';c.lineWidth=Math.max(1.2,band*.08)
  c.strokeRect(band*.22,band*.22,bw-band*.44,bh-band*.44)
  c.strokeStyle='#823730';c.lineWidth=Math.max(1,band*.06)
  c.strokeRect(band*.48,band*.48,bw-band*.96,bh-band*.96)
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
  c.restore()
 }

 let stampFontPromise=null
 function stampFontFace(){
  stampFontPromise??=fetch('fonts/DarkerGrotesque.ttf').then(r=>r.blob()).then(b=>new Promise(done=>{
   const rd=new FileReader();rd.onload=()=>done(`@font-face{font-family:'Darker Grotesque';src:url(${rd.result}) format('truetype');font-weight:300 900}`);rd.readAsDataURL(b)
  })).catch(()=>'')
  return stampFontPromise
 }
 function svgImage(svg,w,h,css=''){
  const text=svg.replace(/<svg([^>]*)>/,(m,a)=>`<svg${a.includes('xmlns=')?a:a+' xmlns="http://www.w3.org/2000/svg"'} width="${w}" height="${h}">${css?`<style>${css}</style>`:''}`)
  return new Promise((done,fail)=>{
   const img=new Image();img.onload=()=>done(img);img.onerror=fail
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(text)
  })
 }

 const SPREAD_WORD='Wildflowers pressed onto the page protect what lies underneath—even after legal code, stamps, and redaction sweep across the sheet. Write a line on the back to someone you care about and take this print with you.'

 const dialog=document.createElement('dialog')
 dialog.className='viewer studio paint-studio america-studio'
 dialog.setAttribute('aria-label','Texas Bluebonnets')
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
      <textarea class="pc-message" aria-label="Your note" maxlength="600" placeholder="Write a few lines from this place…">Texas Bluebonnets</textarea>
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
   <h2>Where the Blue Endures</h2>
   <p class="which" aria-live="polite"></p>
   <div class="pc-story">
    <p class="pc-theme">Where the Blue Endures<i>still blooming beneath the ink</i></p>
    <p class="pc-tale">Texas claims the bluebonnet for its beauty—growth, and the women who carry life. Laying the law over it is literal by design: one hand praises the flower, the other fences off the soil. Yet ink cannot unmake what endures. Even in shadow, the bluebonnet holds its unmistakable spire—echoing women who remain unbent, whole, and entirely their own.</p>
    <button class="pc-turn" type="button" data-stroke>Turn it over and spread your word</button>
   </div>
   <div class="pc-word" hidden>
    <p class="pc-theme">Spread your word</p>
    <p class="pc-tale">${SPREAD_WORD}</p>
   </div>
   <div class="tools">
    <button class="new" type="button" data-stroke>Take new one</button>
    <button class="take" type="button" data-stroke>Take the piece</button>
   </div>
   <button class="close" type="button" data-stroke>Back</button>
  </div>`
 document.body.append(dialog)

 const find=s=>dialog.querySelector(s)
 const postcard=find('.postcard'),front=find('.front'),back=find('.back'),holder=find('.canvas'),pcImg=find('.canvas img')
 const pcStory=find('.pc-story'),pcWord=find('.pc-word'),pcWhich=find('.which'),printed=find('.pc-place')
 const make=find('.new'),take=find('.take')
 let flipped=false,stamping=false,busy=false,strikes=0
 const wait=ms=>new Promise(done=>setTimeout(done,ms))

 function fade(el,from,to,duration,pseudoElement){
  if(still.matches)return Promise.resolve()
  const run=el.animate([{opacity:from},{opacity:to}],{duration,easing:'ease-in-out',fill:'forwards',pseudoElement})
  return Promise.race([run.finished.catch(()=>{}),new Promise(done=>setTimeout(done,duration+80))])
 }
 const both=(from,to,duration)=>Promise.all([fade(dialog,from,to,duration),fade(dialog,from,to,duration,'::backdrop')])

 function strikePlace(){
  const s=find('.pc-stamp'),w=s.offsetWidth*1.02*300/156
  return {left:s.offsetLeft-w*.3,top:s.offsetTop+s.offsetHeight*.62-w*.3,width:w}
 }

 function drawBorders(){
  const w=front.offsetWidth||720,band=bandFor(w),dpr=Math.min(2,devicePixelRatio||1)
  postcard.style.setProperty('--band',band+'px')
  for(const bc of dialog.querySelectorAll('.pc-border')){
   const face=bc.parentElement,fw=face.offsetWidth,fh=face.offsetHeight
   if(!fw||!fh)continue
   bc.width=Math.round(fw*dpr);bc.height=Math.round(fh*dpr)
   const bx=bc.getContext('2d');bx.setTransform(dpr,0,0,dpr,0,0);bx.clearRect(0,0,fw,fh)
   paintTexasBorder(bx,fw,fh,band)
  }
  const mark=back.querySelector('.pc-postmark')
  if(mark&&!stamping){const at=strikePlace();Object.assign(mark.style,{left:at.left+'px',top:at.top+'px',width:at.width+'px'})}
 }
 let woven=0
 const borderObserver=new ResizeObserver(()=>{cancelAnimationFrame(woven);woven=requestAnimationFrame(drawBorders)})
 borderObserver.observe(front)

 function flip(over=!flipped){
  if(over===flipped||stamping)return
  flipped=over
  postcard.classList.toggle('flipped',over)
  back.inert=!over;front.inert=over
  pcWord.hidden=!over;pcStory.hidden=over
  dialog.classList.toggle('writing',over)
  if(typeof paperSounds!=='undefined')paperSounds.variant?.('paper-sliding')
  if(!still.matches)postcard.animate([{transform:'none'},{transform:'translateY(-1.2%) scale(1.035)',offset:.45},{transform:'none'}],{duration:900,easing:'ease-in-out'})
 }

 // Exact Afghanistan stamper impact animation on the back of the postcard
 async function strike(){
  back.querySelectorAll('.pc-postmark').forEach(m=>m.remove())
  const at=strikePlace(),turn=-8-Math.random()*10
  const mark=document.createElement('div')
  mark.className='pc-postmark';mark.innerHTML=americaObjects.texasPostmarkSvg(++strikes)
  Object.assign(mark.style,{left:at.left+'px',top:at.top+'px',width:at.width+'px',rotate:turn+'deg'})
  back.append(mark)
  if(still.matches)return
  const tool=document.createElement('div'),size=at.width*156/300*1.24
  const cx=at.left+at.width*.3,cy=at.top+at.width*.3
  tool.className='pc-stamper';tool.innerHTML=americaObjects.STAMPER
  Object.assign(tool.style,{left:cx-size/2+'px',top:cy-size*.47+'px',width:size+'px'})
  back.append(tool)
  setTimeout(()=>{typeof paperSounds!=='undefined'&&paperSounds.variant?.('stamp-big')},520)
  const T=1250,ease='cubic-bezier(.5,0,.75,0)'
  const fall=tool.animate([
   {transform:`translate(18%,-150%) scale(1.45) rotate(${turn-16}deg)`,opacity:0,easing:ease},
   {transform:`translate(8%,-70%) scale(1.25) rotate(${turn-9}deg)`,opacity:1,offset:.22,easing:'cubic-bezier(.55,0,1,.45)'},
   {transform:`translate(0,0) scale(1) rotate(${turn-4}deg)`,opacity:1,offset:.42},
   {transform:`translate(0,1%) scale(1.04,.9) rotate(${turn-4}deg)`,opacity:1,offset:.48},
   {transform:`translate(0,0) scale(.98) rotate(${turn-4}deg)`,opacity:1,offset:.6,easing:'cubic-bezier(.2,.6,.3,1)'},
   {transform:`translate(-10%,-140%) scale(1.4) rotate(${turn+4}deg)`,opacity:0}
  ],{duration:T,fill:'forwards'})
  const ink=mark.animate([
   {opacity:0,transform:'scale(1.06)',filter:'blur(1.2px)'},
   {opacity:0,transform:'scale(1.06)',filter:'blur(1.2px)',offset:.45},
   {opacity:.95,transform:'scale(1.01)',filter:'blur(.5px)',offset:.5},
   {opacity:.9,transform:'scale(1)',filter:'blur(0)',offset:.7},
   {opacity:.9,transform:'scale(1)',filter:'blur(0)'}
  ],{duration:T,fill:'forwards'})
  const bump=postcard.animate([{translate:'0 0'},{translate:'0 0',offset:.42},{translate:'0 .35%',offset:.48},{translate:'0 0',offset:.62},{translate:'0 0'}],{duration:T})
  await Promise.all([fall.finished,ink.finished,bump.finished].map(a=>a.catch(()=>{})))
  tool.remove()
  ink.commitStyles?.();ink.cancel()
 }

 async function cardPaper(x,bw,bh){
  x.fillStyle='#F2EADC';x.fillRect(0,0,bw,bh)
  const grain=getComputedStyle(document.documentElement).getPropertyValue('--grain').trim().match(/url\("?(.*?)"?\)$/s)?.[1]
  if(grain){
   const g=await new Promise(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=grain.replace(/\\"/g,'"')})
   if(g){x.fillStyle=x.createPattern(g,'repeat');x.fillRect(0,0,bw,bh)}
  }
  paintTexasBorder(x,bw,bh,bandFor(front.offsetWidth))
 }

 async function frontPicture(){
  const bw=front.offsetWidth,bh=front.offsetHeight,S=2400/bw
  const out=document.createElement('canvas');out.width=Math.round(bw*S);out.height=Math.round(bh*S)
  const x=out.getContext('2d');x.scale(S,S)
  await cardPaper(x,bw,bh)
  let l=0,t=0,e=holder;while(e&&e!==front){l+=e.offsetLeft;t+=e.offsetTop;e=e.offsetParent}
  const w=holder.offsetWidth,h=holder.offsetHeight,k=Math.max(w/canvas.width,h/canvas.height)
  x.save();x.beginPath();x.rect(l,t,w,h);x.clip()
  x.fillStyle='#E8DCC8';x.fillRect(l,t,w,h)
  x.drawImage(canvas,l+(w-canvas.width*k)/2,t+(h-canvas.height*k)/2,canvas.width*k,canvas.height*k)
  x.restore()
  return out
 }

 async function backPicture(){
  await document.fonts.ready
  const bw=back.offsetWidth,bh=back.offsetHeight,S=2400/bw
  const out=document.createElement('canvas');out.width=Math.round(bw*S);out.height=Math.round(bh*S)
  const x=out.getContext('2d');x.scale(S,S)
  await cardPaper(x,bw,bh)
  const box=el=>{let l=0,t=0,e=el;while(e&&e!==back){l+=e.offsetLeft;t+=e.offsetTop;e=e.offsetParent}return {l,t,w:el.offsetWidth,h:el.offsetHeight}}
  const px=v=>parseFloat(v)||0
  function lines(el,text,{wrap=true,maxLines=Infinity}={}){
   const st=getComputedStyle(el),b=box(el)
   const size=px(st.fontSize),lh=st.lineHeight==='normal'?size*1.2:px(st.lineHeight)
   x.save();x.font=`${st.fontStyle} ${st.fontWeight} ${size}px ${st.fontFamily}`
   x.letterSpacing=st.letterSpacing==='normal'?'0px':st.letterSpacing
   x.fillStyle=st.color;x.globalAlpha*=px(st.opacity)||1
   if(st.textTransform==='uppercase')text=text.toUpperCase()
   const left=b.l+px(st.paddingLeft),width=b.w-px(st.paddingLeft)-px(st.paddingRight),rows=[]
   text.split('\n').forEach(par=>{
    if(!wrap)return rows.push(par)
    let line=''
    par.split(/(\s+)/).forEach(word=>{
     const next=line+word
     if(line&&x.measureText(next.trimEnd()).width>width){rows.push(line.trimEnd());line=word.trimStart()}else line=next
    })
    rows.push(line.trimEnd())
   })
   const m=x.measureText('Hg'),asc=m.fontBoundingBoxAscent??size*.8,desc=m.fontBoundingBoxDescent??size*.2
   const align=st.textAlign==='end'||st.textAlign==='right'?'right':st.textAlign==='center'?'center':'left'
   x.textAlign=align;x.textBaseline='alphabetic'
   const ax=align==='right'?left+width:align==='center'?left+width/2:left
   rows.slice(0,maxLines).forEach((ln,i)=>x.fillText(ln,ax,b.t+px(st.paddingTop)+i*lh+(lh-asc-desc)/2+asc))
   x.restore()
  }
  lines(find('.pc-head'),'Post card')
  const note=find('.pc-message'),ns=getComputedStyle(note)
  lines(note,note.value,{maxLines:Math.floor((note.clientHeight-px(ns.paddingTop))/(px(ns.lineHeight)||30))})
  const ps=getComputedStyle(printed),pb=box(printed)
  x.save();x.strokeStyle='rgba(71,44,35,.55)';x.lineWidth=1
  if(ps.writingMode.startsWith('vertical')){
   x.beginPath();x.moveTo(pb.l+.5,pb.t);x.lineTo(pb.l+.5,pb.t+pb.h);x.stroke()
   x.font=`${ps.fontStyle} ${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`;x.letterSpacing=ps.letterSpacing
   x.fillStyle=ps.color;x.globalAlpha=px(ps.opacity)||1;x.textAlign='right';x.textBaseline='middle'
   x.translate(pb.l+px(ps.paddingLeft)+(pb.w-px(ps.paddingLeft))/2,pb.t);x.rotate(-Math.PI/2)
   x.fillText(printed.textContent,0,0);x.restore()
  }else{
   x.beginPath();x.moveTo(pb.l,pb.t+.5);x.lineTo(pb.l+pb.w,pb.t+.5);x.stroke();x.restore()
   lines(printed,printed.textContent)
  }
  dialog.querySelectorAll('.pc-line').forEach(label=>{
   const b=box(label)
   x.save();x.strokeStyle='rgba(71,44,35,.5)';x.lineWidth=1;x.beginPath();x.moveTo(b.l,b.t+b.h-.5);x.lineTo(b.l+b.w,b.t+b.h-.5);x.stroke();x.restore()
   const span=label.querySelector('span'),input=label.querySelector('input')
   lines(span,span.textContent,{wrap:false})
   if(input.value)lines(input,input.value,{wrap:false})
  })
  lines(find('.pc-cta'),'Pressed stems,\nkept against the ink.',{wrap:false})
  const css=await stampFontFace()
  const drawSvg=async(el,svg,shadow)=>{
   const b=box(el),st=getComputedStyle(el),turn=px(st.rotate)*Math.PI/180
   const h=svg.offsetHeight||b.h,img=await svgImage(svg.outerHTML,Math.round(b.w*S),Math.round(h*S),css)
   x.save();x.translate(b.l+b.w/2,b.t+h/2);x.rotate(turn)
   if(shadow){x.shadowColor='rgba(26,13,11,.35)';x.shadowBlur=S;x.shadowOffsetY=S}
   x.globalAlpha=px(st.opacity)||1
   if(!shadow)x.globalCompositeOperation='multiply'
   x.drawImage(img,-b.w/2,-h/2,b.w,h);x.restore()
  }
  const stEl=find('.pc-stamp')
  await drawSvg(stEl,stEl.querySelector('svg'),true)
  const mark=back.querySelector('.pc-postmark')
  if(mark)await drawSvg(mark,mark.querySelector('svg'),false)
  return out
 }

 async function dualPicture(){
  const [face,rear]=await Promise.all([frontPicture(),backPicture()])
  const across=rear.height>rear.width,gap=Math.round(rear.width*(across?.06:.04)),pad=gap
  const c=document.createElement('canvas')
  c.width=across?face.width+rear.width+gap+pad*2:Math.max(face.width,rear.width)+pad*2
  c.height=across?Math.max(face.height,rear.height)+pad*2:face.height+rear.height+gap+pad*2
  const x=c.getContext('2d')
  x.fillStyle='#E4DACB';x.fillRect(0,0,c.width,c.height)
  const lay=(img,l,t)=>{x.save();x.shadowColor='rgba(26,13,11,.28)';x.shadowBlur=gap*.35;x.shadowOffsetY=gap*.12;x.drawImage(img,l,t);x.restore()}
  lay(face,pad,pad)
  if(across)lay(rear,pad+face.width+gap,pad);else lay(rear,pad,pad+face.height+gap)
  return new Promise(done=>c.toBlob(done,'image/png'))
 }

 function syncPostcardImage(){
  pcImg.src=current?.url||canvas.toDataURL('image/png')
  const fam=current?.meta?.family||'Texas Bluebonnets'
  const ground=current?.meta?.scenic?'Texas bluebonnet meadow':'cotton paper'
  pcWhich.textContent=`${fam} · ${ground}`
 }

 function setModalBusy(on){busy=on;make.disabled=take.disabled=on}

 async function takePiece(){
  if(busy||stamping)return
  setModalBusy(true)
  const label='Take the piece',say=t=>{take.textContent=t}
  try{
   if(!flipped){flip(true);await wait(still.matches?0:950)}
   stamping=true;postcard.classList.add('stamping')
   say('Stamping…')
   await strike()
   say('Saving…')
   const blob=await dualPicture()
   if(!blob)throw new Error('no picture')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download='Texas-Bluebonnets.png'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),20000)
   say('Taken')
  }catch(e){console.error(e);say('Could not save')}
  stamping=false;postcard.classList.remove('stamping')
  setModalBusy(false)
  setTimeout(()=>{if(!busy)say(label)},2200)
 }

 async function freshPiece(){
  if(busy||stamping)return
  setModalBusy(true)
  if(flipped){flip(false);await wait(still.matches?0:650)}
  back.querySelectorAll('.pc-postmark').forEach(m=>m.remove())
  await fade(holder,1,0,200)
  runPrint('mix',true,()=>{
   syncPostcardImage()
   holder.getAnimations().forEach(a=>a.cancel())
   fade(holder,0,1,240).then(()=>setModalBusy(false))
  })
 }

 async function openPostcard(){
  if(!hasDrawn){
   if(typeof paperSounds!=='undefined')paperSounds.variant?.('paper-sliding')
   runPrint('mix',false)
   return
  }
  syncPostcardImage()
  flipped=false
  postcard.classList.remove('flipped','stamping')
  back.inert=true;front.inert=false
  pcWord.hidden=true;pcStory.hidden=false
  dialog.classList.remove('writing')
  back.querySelectorAll('.pc-postmark').forEach(m=>m.remove())
  dialog.showModal()
  requestAnimationFrame(drawBorders)
  await both(0,1,280)
 }

 async function closePostcard(){
  if(stamping)return
  if(typeof paperSounds!=='undefined')paperSounds.variant?.('back-button')
  await both(1,0,220)
  dialog.close()
  dialog.getAnimations({subtree:true}).forEach(a=>a.cancel())
  paperEl.focus({preventScroll:true})
 }

 paperEl.onclick=openPostcard
 paperEl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPostcard()}}
 front.onclick=()=>flip(true)
 front.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip(true)}}
 back.onclick=e=>{if(!e.target.closest('input,textarea,label'))flip(false)}
 find('.pc-turn').onclick=()=>flip(true)
 make.onclick=freshPiece
 take.onclick=takePiece
 find('.close').onclick=closePostcard
 dialog.oncancel=e=>{e.preventDefault();closePostcard()}
 dialog.onclick=e=>{if(e.target===dialog)closePostcard()}
 dialog.onkeydown=e=>{
  if(e.target.matches('input,textarea'))return
  if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return
  if(e.key==='n'||e.key==='N')freshPiece()
  if(e.key==='s'||e.key==='S')takePiece()
 }

 return ()=>{
  cancelAnimationFrame(frame)
  cancelAnimationFrame(arrowFrame)
  stopStudioAudio()
  dispose?.()
  worker?.terminate()
  URL.revokeObjectURL(url)
  closeTorn()
  arrowObserver.disconnect()
  borderObserver.disconnect()
  dialog.remove()
  figure.remove()
 }
}
