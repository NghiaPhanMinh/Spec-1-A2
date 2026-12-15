// Original linen postcard street scene
function street({random,pick}){
 const red='#823730',dark='#472c23',sage='#505b3f',cream='#efe6d8',tan='#cab277'
 let s=`<svg viewBox="0 0 900 600" role="img" aria-label="Greetings from Texas. Women on a downtown street outside a diner.">`
 function rect(x,y,w,h,c){s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`}
 function path(d,c){s+=`<path d="${d}" fill="${c}"/>`}
 function type(x,y,t,size,c,spacing=0){s+=`<text x="${x}" y="${y}" font-family="Georgia,serif" font-weight="900" font-size="${size}" fill="${c}" letter-spacing="${spacing}">${t}</text>`}
 rect(0,0,900,600,'#e0cc9f')
 s+='<circle cx="656" cy="310" r="123" fill="#f3e3bf"/>'
 for(let y of [213,262,292])path(`M${random(60,420)} ${y}q50 -20 90 -13q50 -37 108 0l142 13`,cream)
 for(let x=0;x<900;x+=49)rect(x,random(300,390),50,170,'#a89570')
 function tower(x,y,w,h,col,step){
 rect(x,y,w,h,col);rect(x+w*.75,y,w*.25,h,dark);rect(x-3,y,w+6,6,dark)
 for(let yy=y+13;yy<y+h-10;yy+=step)for(let xx=x+6;xx<x+w-6;xx+=step*.76)rect(xx,yy,step*.38,step*.62,xx>x+w*.75?col:pick([dark,dark,sage,cream]))
 }
 tower(400,290,70,155,'#987054',14);tower(330,255,68,195,sage,15)
 tower(342,231,44,24,sage,12);rect(362,200,4,32,dark)
 tower(622,271,110,192,'#946c52',19);tower(730,215,173,257,sage,24)
 tower(0,181,182,310,'#a56249',32);tower(182,278,123,191,'#c9a570',24)
 rect(0,437,900,163,'#88735b');path('M0 438H502L88 600H0 M600 438H900V600H860', '#cfb78c')
 for(let i=0;i<6;i++)path(`M${398+49*i} 508h26l${-30+12*i} 25h-34Z`,cream)
 for(let x of [0,701]){
 rect(x,351,270,122,dark)
 for(let i=0;i<5;i++)rect(x+5+i*54,376,48,80,sage)
 rect(x,328,262,43,red);rect(x,328,262,3,cream)
 type(x+28,360,x?'CAFÉ':'DINER',34,cream,8)
 for(let i=0;i<16;i++)path(`M${x+i*17} 370h17l-12 25h-17Z`,i%2?red:cream)
 }
 for(let x of [290,680]){
 rect(x,333,6,155,dark);rect(x-7,314,104,6,dark);rect(x,318,5,25,dark);rect(x+69,314,20,49,dark)
 for(let i=0;i<3;i++)s+=`<circle cx="${x+79}" cy="${324+i*14}" r="5" fill="${[red,tan,sage][i]}"/>`
 }
 for(let i=0;i<7;i++)rect(255,269+i*5,58,5,i%2?cream:red)
 rect(255,269,24,19,sage);rect(252,265,3,74,dark)
 function person(x,y,k,c){
 s+=`<g transform="translate(${x} ${y}) scale(${k})">`
 path('M-6 -42L-15 -4L-8 0L-22 -1L-14 -46M5 -44L20 -7L28 -3L16 -2L-2 -38',dark)
 path('M-8 -86Q-3 -92 9 -86L12 -67L20 -36H-20L-10 -68Z',c)
 path('M-7 -86L-24 -53L-20 -52L0 -83M7 -85L24 -61L20 -57L3 -73',dark)
 rect(-29,-54,17,15,dark);s+='<circle cy="-98" r="10" fill="#946c52"/>'
 path('M7 -101Q-4 -99 -1 -87L-17 -85Q-16 -111 -3 -110Q9 -109 7 -101',dark)
 s+='</g>'
 }
 person(753,493,.72,cream);person(808,510,.97,red);person(314,475,.63,dark);person(116,565,1.56,sage);person(207,553,1.32,red)
 type(246,50,'GREETINGS FROM',35,dark,6)
 for(let i=10;i>=0;i-=2)s+=`<text x="${95+i}" y="${215+i}" font-family="Georgia,serif" font-weight="bold" textLength="710" lengthAdjust="spacingAndGlyphs" font-size="218" fill="${i?dark:red}" stroke="${i?dark:cream}" stroke-width="4">TEXAS</text>`
 type(590,576,'DALLAS  •  TX',19,cream,4)
 return s+'</svg>'
}
function back({hand,random}){
 return `<div class="message">${evidence.post.map(t=>t?hand(t,4.3):'<br>').join('')}</div>
 <div class="address"><b>POST CARD</b><span class="stamp" style="rotate:${random(-5,5)}deg">USA<br>★<small>SPECIMEN</small></span>
 <span class="cancel" style="rotate:${random(-24,-8)}deg">DALLAS, TX<br>DEC 2026<br>✶</span>
 <div>TO: MY NOTEBOOK<br>FIELD RESEARCH<br>UNITED STATES</div></div>`
}
function chart(random){
 let points=[[34,111],[268,22],[346,38],[424,50]]
 let line=points.map(([x,y],i)=>i?`Q${(x+points[i-1][0])/2} ${(y+points[i-1][1])/2+random(-4,4)} ${x} ${y}`:`M${x} ${y}`).join('')
 return `<svg viewBox="0 0 465 160"><path d="M19 12L18 125L451 126 M20 127L447 125" fill="none" stroke="#74503d" stroke-width="1.6"/>
 <path d="${line}" fill="none" stroke="#472c23" stroke-width="3"/>
 ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" fill="${i%3?'#472c23':'#823730'}"/><text x="${x}" y="153" text-anchor="middle" font-family="Reenie Beanie" font-size="26">${[2020,2023,2024,2025][i]}</text>`).join('')}</svg>`
}
function note(i,{hand,pick,random}){
 let rows=evidence.notes[i].map((s,j)=>{
 let red=i===2&&(j===1||j===4)
 let ring=i===0&&j===1?'22':i===1&&j===1?'80%':''
 return (i===2&&j===7?chart(random):'')+(s?hand(s,j===0?10:i===0&&j===7?6.4:i===2?7:8.1,red,ring):'<i></i>')
 })
 if(i===1)rows.push(hand(pick(evidence.thoughts),6.6,true))
 return rows.join('')
}
function pay(i,{hand}){
 return `<div class="print"><b>EARNINGS STATEMENT</b><hr>EMPLOYEE <strong>${i?'B':'A'}</strong><br>EMPLOYMENT STATUS <strong>FULL-TIME, YEAR-ROUND</strong><br>PAY PERIOD <strong>ANNUAL</strong><br>COMPARISON YEAR <strong>2025</strong><hr>
 NORMALIZED GROSS EARNINGS <strong class="amount">${evidence.pay[i]}</strong></div>
 <div class="pencil">${hand(evidence.pay[i+2],5.7,true)}${i?hand(evidence.pay[4],7,true):''}</div>`
}
function pass(id,{hand,random}){
 const [state,n,code,city]=evidence.dest[id]
 let bars=Array.from({length:35},(_,j)=>`<rect x="${j*4}" y="${random(0,5)}" width="${random(.6,3)}" height="${random(8,17)}"/>`).join('')
 return `<div class="print"><header>✈ &nbsp; PRAIRIE AIR <strong>BOARDING PASS</strong></header>
 <div class="stub" style="width:${random(25.6,26)}%">BOARDING PASS<h3>DFW / ${code}</h3>FLT — · GATE — · GRP —<svg viewBox="0 0 140 24">${bars}</svg>NOT VALID</div>
 <div class="trip">PASSENGER — &nbsp; DATE 2025 &nbsp; SEAT —
 <div class="air"><span>DEPARTURE<b>DFW</b>${evidence.origin[1]}</span><em>→</em><span>ARRIVAL<b><span class="circled">${code}</span></b>${city}, ${id}</span></div>
 <footer>ILLUSTRATIVE — NOT VALID FOR TRAVEL</footer></div></div>`
}
function atlas({hand,random,pick}){
 let paths='',routes='',names='',key=''
 for(let [id,[x,y,d]] of Object.entries(usaStates)){
 let target=evidence.dest[id],focus=target||id==='TX'
 paths+=`<path data-state="${id}" d="${d}" fill="${target?'#505b3f':focus?'#823730':'#e1d3b8'}"/>`
 if(id==='MD'){x=816;y=251}
 if(id==='DC')continue
 names+=`<text x="${x}" y="${y+5}" fill="${focus?'#efe6d8':'#472c23'}" font-size="${focus?21:15}">${id}</text>`
 if(target){
 routes+=`<path d="M434 447 Q${(x+434)/2+random(-40,40)} ${y-65} ${x} ${y+18}"/><ellipse data-state="${id}" cx="${x}" cy="${y}" rx="27" ry="${random(19,24)}" transform="rotate(${random(-16,16)} ${x} ${y})"/>`
 }
 }
 for(let [id,[name,value]] of Object.entries(evidence.dest))key+=`<button data-state="${id}">${name} <strong>${value}</strong></button>`
 return `<div class="mapPrint"><header>UNITED STATES &nbsp; / &nbsp; INTERSTATE TRAVEL &nbsp; • &nbsp; 2025</header><svg viewBox="-10 -8 990 638"><g stroke="#74503d" stroke-width="1.4">${paths}</g><g stroke="#823730" stroke-width="3" fill="none">${routes}</g><g pointer-events="none" font-family="Georgia" text-anchor="middle">${names}</g></svg>
 <small>Illustrative connections · All modes of travel · U.S. Census Bureau via US Atlas</small></div>
 <div class="mapKey">${evidence.map.map((t,i)=>hand(t,i===0?4.3:3)).join('')}${key}${pick(evidence.mapNotes).split('|').map(t=>hand(t,2.9,true)).join('')}</div>`
}
function statute({hand,pick}){
 let thought=hand(pick(evidence.legalNotes),5.2,true)
 return [`<h2>${evidence.title}</h2><h3>${evidence.chapter}</h3><small>SELECTED EXCERPTS &amp; RESEARCH SUMMARY &nbsp; / &nbsp; S.B. 31 · JUNE 2025</small>${thought}`,
 `<div class="lawtext">${evidence.law.map(([title,...rows],i)=>`<b>${title}</b>${rows.map((r,j)=>`<p class="l${i}${j}">${r}</p>`).join('')}`).join('')}</div><aside>${hand('?',10,true)}</aside>
 <small>Quotation marks indicate statutory text. Other passages summarize the law.</small>`]
}
