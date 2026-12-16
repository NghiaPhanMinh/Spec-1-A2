// Letterpress souvenir, with a small offset between the ink layers.
function greeting({random}){
 const offset=random(7,11)
 return `<svg viewBox="0 0 900 600" role="img" aria-label="Greetings from Texas">
 <rect width="900" height="600" fill="#efe6d8"/>
 <g fill="none" stroke="#823730"><rect x="17" y="17" width="866" height="566" stroke-width="3"/>
 <path d="M65 30H835Q835 65 870 65V535Q835 535 835 570H65Q65 535 30 535V65Q65 65 65 30Z" stroke-width="2"/>
 <path d="M112 194H192M708 194H788M295 466H605M355 475H545" stroke-width="3"/></g>
 <g text-anchor="middle" font-family="Georgia,serif" font-weight="bold">
 <text x="450" y="208" font-size="40" letter-spacing="6" fill="#472c23">GREETINGS FROM</text>
 <g font-size="214" stroke-width="4">
 <text x="450" y="409" textLength="736" lengthAdjust="spacingAndGlyphs" fill="#472c23" stroke="#472c23" transform="translate(${offset} ${offset})">TEXAS</text>
 <text x="450" y="409" textLength="736" lengthAdjust="spacingAndGlyphs" fill="#823730" stroke="#efe6d8">TEXAS</text>
 </g></g></svg>`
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
 ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" fill="${i%3?'#472c23':'#823730'}"/><text x="${x}" y="153" text-anchor="middle" font-family="Kiya Handwrite, Reenie Beanie, cursive" font-size="26">${[2020,2023,2024,2025][i]}</text>`).join('')}</svg>`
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
