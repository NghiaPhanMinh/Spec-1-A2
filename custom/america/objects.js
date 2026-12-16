const america = (() => {
const seed=crypto.getRandomValues(new Uint32Array(1))[0]
const files={}, destinations=Object.keys(evidence.dest).slice(0,3)
function generate(id){
 const g=studio(id,seed),{hand,random,paperFill}=g
 function sheet(cls,html,wear=.55){
 return `<div class="piece ${cls}" style="${paperFill(wear)}"><div class="stock">${html}</div></div>`
 }
 let face,open,info='',sources=[],kind=id
 if('abc'.includes(id)){
 let i='abc'.indexOf(id)
 face=sheet('note '+id,note(i,g),i===1?1.4:1)
 sources=[[0],[1,8],[2,3]][i]
 }else if(id==='post'){
 face=sheet('front',greeting(g),.9)
 open=`<div class="reverse">${face}${sheet('verso',back(g),.9)}</div>`
 info='<button id="flip">Turn postcard over ↻</button>'
 }else if(id==='pay'){
 let slips=[0,1].map(i=>sheet('slip s'+i,pay(i,g)))
 face=open=slips.join('')
 info=evidence.payText;sources=[4]
 }else if(id==='law'){
 let [head,body]=statute(g)
 face=sheet('cover',head)
 open=fold(sheet('law',head+body),face)
 sources=[7]
 }else if(id==='map'){
 let map=atlas(g)
 face=sheet('cover atlas','<b>UNITED STATES</b><small>INTERSTATE TRAVEL &nbsp; / &nbsp; 2025</small><div>'+map.split('<svg')[1].split('</svg>')[0].replace(/^ /,'<svg ')+'</svg></div>'+hand('where did they go?',8,true),.85)
 open=fold(sheet('atlasFull',map,.82),face)
 info=`<div class="routes">${destinations.map(k=>`<button data-ticket="${k}">DFW → ${evidence.dest[k][2]}</button>`).join('')}</div><output aria-live="polite">Select a destination on the map.</output>${evidence.analysis} ${evidence.travel}`
 sources=[5,6]
 }else{
 kind='pass'
 face=sheet('ticket',pass(id,g),.32)
 const memo=sheet('memo',evidence.dest[id][4].split('|').map(t=>hand(t,7.3,true)).join(''),1.2)
 info=`<div class="attachment">${memo}<button data-map="${id}" aria-label="Open map, ${evidence.dest[id][0]}">${files.map.thumb}</button></div>${evidence.travel}`
 sources=[5]
 }
 let foot=sources.map(n=>`<a href="${evidence.sources[n]}" target="_blank" rel="noopener">${evidence.labels[n]} ↗</a>`).join(' ')
 files[id]={face,kind,open:open||face,info:info+(foot?'<footer>'+foot+'</footer>':''),thumb:id==='map'?face.match(/<svg.*?<\/svg>/s)[0]:null}
}
function fold(page,cover){
 return `<div class="hinges"><div class="center">${page}</div><div class="panel first" aria-hidden="true">${page}</div><div class="panel last" aria-hidden="true">${page}</div><div class="lid" aria-hidden="true">${cover}</div></div>`
}
// One physical instance of each object. The reading column holds the
// postcard and taped notes. Only the six loose documents start on the desk.
const plans={
 post:['Greetings from Texas',1.5],
 c:['Crossing state lines'],a:['Maternal health'],b:['Preventable deaths'],
 map:['Travel from Texas',1.04,[24,50,17,5],[28,57,42,6]],
 law:['Texas Health and Safety Code',2.318,[34,43,42,3],[44,22,77,3]],
 pay:['Annual earnings',1.19,[17,22,31,-6],[30,8,53,-6]],
 NM:['Dallas to Albuquerque',2.65,[75,15,30,-6],[51,43,76,-5]],
 KS:['Dallas to Wichita',2.65,[79,24,30,2],[46,49,76,2]],
 CO:['Dallas to Denver',2.65,[83,33,29,-3],[56,55,76,-3]]
}
let preparing
function ready(){
 return preparing??=document.fonts.load('66px "Reenie Beanie"').catch(()=>{}).then(()=>{
   for(const id of Object.keys(plans))generate(id)
 })
}
function passages([opening,work,ending]){
 return [...opening.split(/ (?=Doctors there)/),work,ending]
}
const beside=[['post'],['c'],['a','b'],['law']]
function flagCard(){   // the flag painted for About (custom/world-map.js)
 const flag=titleFlag('America',1)
 flag.classList.add('america-flag-card')
 return flag
}
function markings(copy){
 const heading=copy.previousElementSibling
 const header=document.createElement('div')
 header.className='america-heading'
 heading.replaceWith(header)
 header.append(flagCard(),heading)

 const [opening,travel,,closing]=copy.querySelectorAll('.leaf')
 // Choose two separate margins so the ink never lands over the article.
 const margins=[opening.querySelector('.text'),travel.querySelector('.beside'),closing]
 const arrival=rubberStamp(['United States','America','arrived'])
 arrival.classList.add('america-arrival')
 const countryName=arrival.querySelector('textPath')
 countryName.setAttribute('textLength','188')
 countryName.setAttribute('lengthAdjust','spacingAndGlyphs')
 const banned=document.createElement('span')
 banned.className='america-banned'
 banned.textContent='Banned'
 for(const stamp of [arrival,banned]){
  const [host]=margins.splice(Math.floor(Math.random()*margins.length),1)
  const mount=document.createElement('div')
  mount.className='america-stamp-space'
  mount.style.setProperty('--stamp-offset',Math.round(12+Math.random()*60)+'%')
  mount.style.setProperty('--stamp-angle',Math.round(-22+Math.random()*42)+'deg')
  mount.append(stamp)
  host.append(mount)
 }
}
function margin(sheet,i){
 if(i>0)movable(sheet.querySelector('.text'),sheet.querySelector('.paper'))
 if(!beside[i]){sheet.classList.add('wide');return}
 sheet.classList.add(i===3?'wide':'paired')
 if(i===3)sheet.classList.add('law-layer')
 if(i===0)sheet.classList.add('bare')
 const box=document.createElement('div')
 box.className='us-art beside set'+i
 for(const id of beside[i]){
   const slot=document.createElement('div')
   slot.dataset.slot=id
   box.append(slot)
 }
 sheet.append(box)
}
function face(id){
 return '<div class="item '+files[id].kind+'">'+files[id].face+'</div>'
}
function bundle(copy){
 const documents=Object.keys(plans).map(art=>{
   const slot=copy.querySelector('[data-slot="'+art+'"]')
   const asset={art,caption:plans[art][0],width:1,height:1,rest:[0,0,0]}
   if(art==='post')asset.spot=slot
   else if(slot)asset.fixed=slot
   return asset
 })
 return [...documents,{
   image:'assets/america/permission-background.png',
   caption:'The Architecture of Permission',
   tone:'#EFE6D8', tapeHue:2, width:23, height:23*960/1536,
   rest:[49,33,-1], phone:[50,28,-1,57], level:3
 }]
}
// Keep each note's place in the layout while moving the paper.
let level=6
function movable(el,handle){
 let grip,dx=0,dy=0,dragged=false
 handle.onpointerdown=e=>{
  if(e.button||grip)return
  dragged=false
  grip={x:e.clientX,y:e.clientY+scrollY,dx,dy,b:el.getBoundingClientRect(),p:el.closest('main').getBoundingClientRect(),id:e.pointerId}
  handle.setPointerCapture(e.pointerId)
 }
 handle.onpointermove=e=>{
  if(grip?.id!==e.pointerId)return
  let x=e.clientX-grip.x,y=e.clientY+scrollY-grip.y
  if(!dragged&&Math.hypot(x,y)<6)return
  let {b,p}=grip
  dx=grip.dx+Math.max(p.left-b.left,Math.min(p.right-b.right,x))
  dy=grip.dy+Math.max(p.top-b.top,Math.min(p.bottom-b.bottom,y))
  if(!dragged){el.style.zIndex=++level;el.classList.add('moving');dragged=true}
  el.style.translate=dx+'px '+dy+'px'
 }
 handle.onlostpointercapture=()=>{el.classList.remove('moving');grip=null}
 handle.addEventListener('click',e=>{
  if(dragged&&e.detail){e.stopImmediatePropagation();dragged=false}
 },true)
}
function decorate(button,asset){
 if(asset.fixed)movable(asset.fixed,button)
 button.classList.add('us-art')
 button.setAttribute('aria-label',asset.caption)
 button.innerHTML=face(asset.art)
}
function layout(button,asset){
 const plan=plans[asset.art]
 if(asset.spot){asset.height=asset.width/plan[1];button.style.aspectRatio=plan[1];return}
 const [x,y,w,angle]=plan[matchMedia('(max-width:760px)').matches?3:2]
 asset.width=w
 asset.height=w/plan[1]
 asset.rest=[x,y,angle]
 button.style.width=w+'%'
 button.style.aspectRatio=plan[1]
}
function show(dialog,asset,go){
 const id=asset.art,{kind,open,info}=files[id]
 const exhibit=dialog.querySelector('.exhibit'),caption=dialog.querySelector('.caption')
 dialog.classList.add('usa-view')
 dialog.dataset.kind=kind
 dialog.scrollTop=0
 exhibit.classList.add('us-art')
 caption.classList.add('us-art')
 exhibit.classList.remove('opened')
 exhibit.innerHTML='<div class="display '+kind+'">'+open+'</div>'
 caption.querySelector('.words').textContent=asset.caption
 caption.querySelector('.more')?.remove()
 const more=document.createElement('div')
 more.className='more'
 more.innerHTML=info
 caption.querySelector('.close').before(more)
 const select=k=>{
   dialog.querySelectorAll('[data-state]').forEach(el=>el.classList.toggle('chosen',el.dataset.state===k))
   const out=dialog.querySelector('output')
   if(out)out.textContent=evidence.dest[k].slice(0,2).join(' — ')+' · From Texas, 2025'
 }
 if(kind==='pass')select(id)
 if(kind==='map'){
   const right=exhibit.querySelector('.last')
   right.removeAttribute('aria-hidden')
   right.querySelector('.mapPrint').setAttribute('aria-hidden','true')
   exhibit.querySelector('.center .mapKey').setAttribute('aria-hidden','true')
   exhibit.querySelectorAll('[aria-hidden] button').forEach(el=>el.tabIndex=-1)
 }
 function action(e){
   const button=e.target.closest('button')
   if(button?.dataset.ticket)return go(button.dataset.ticket)
   if(button?.dataset.map){go('map');select(id);return}
   const key=e.target.closest('[data-state]')?.dataset.state
   if(evidence.dest[key])select(key)
   if(kind==='post'&&(button?.id==='flip'||exhibit.contains(e.target)))exhibit.querySelector('.reverse').classList.toggle('frontUp')
   if(kind==='pay'&&exhibit.contains(e.target))exhibit.classList.toggle('opened')
 }
 if(dialog.open && !dialog.contains(document.activeElement))dialog.querySelector('.next').focus({preventScroll:true})
 more.onclick=exhibit.onclick=action
 requestAnimationFrame(()=>{
   if(!more.isConnected)return
   void exhibit.offsetWidth
   exhibit.classList.add('opened')
 })
}
return {ready,passages,margin,markings,bundle,decorate,layout,show}
})()
