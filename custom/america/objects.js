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
 const inside=sheet('note '+id,note(i,g),i===1?1.4:1)
 face=sheet('note note-fold '+id,noteCover(i,g),i===1?1.2:.9)
 open=fold(inside,face)
 sources=[[0],[1,8],[2,3]][i]
 }else if(id==='post'){
 face=sheet('front',greeting(g),.9)
 const verso=sheet('verso',back(g),.9)
 open='<div class="reverse">'+face+verso+'</div>'
 info='<button id="flip">Turn postcard over ↻</button>'
 files.postVerso=verso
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
 face=sheet('cover atlas','<div>'+map.split('<svg')[1].split('</svg>')[0].replace(/^ /,'<svg ')+'</svg></div>',.85)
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
 files[id]={face,kind,verso:id==='post'?files.postVerso:null,open:open||face,info:info+(foot?'<footer>'+foot+'</footer>':''),thumb:id==='map'?face.match(/<svg.*?<\/svg>/s)[0]:null}
}
function fold(page,cover){
 return `<div class="hinges"><div class="center">${page}</div><div class="panel first" aria-hidden="true">${page}</div><div class="panel last" aria-hidden="true">${page}</div><div class="lid" aria-hidden="true">${cover}</div></div>`
}
// One physical instance of each object. The reading column holds the
// postcard and taped notes. Only the five loose documents start on the desk.
const plans={
 post:['Greetings from Texas',1.5],
 c:['Crossing state lines'],a:['Maternal health'],b:['Preventable deaths'],
 map:['Travel from Texas',1.04,[47,18,26,5],[75,9,41,6]],
 law:['Texas Health and Safety Code',2.318,[37,39,42,3],[44,24,77,3]],
 pay:['Annual earnings',1.19,[66,35.5,29,-2.5],[67,46,48,-4]],
 CO:['Dallas to Denver',2.65,[45,17,29,-2],[56,10,50,-3]],
 KS:['Dallas to Wichita',2.65,[35,28,29,2.5],[32,20,50,2]],
 NM:['Dallas to Albuquerque',2.65,[37,39,29,-4],[34,34,50,-5]]
}
let preparing
function ready(){
 return preparing??=document.fonts.load('66px "Reenie Beanie"').catch(()=>{}).then(()=>{
   for(const id of Object.keys(plans))generate(id)
 })
}
function passages(list){
 return list.length>=4?list:[...list[0].split(/ (?=Doctors there)/),...list.slice(1)]
}
const beside=[['post'],['map','c'],['a','b'],['law']]
function flagCard(){   // the flag painted for About (custom/world-map.js)
 const flag=titleFlag('America',1)
 flag.classList.add('america-flag-card')
 movable(flag,flag)
 return flag
}
const bluebonnetUrls={}
function pressedBluebonnetDataUrl(horizontal=false){
 const key=horizontal?'h':'v'
 if(bluebonnetUrls[key])return bluebonnetUrls[key]
 // Both bluebonnets rendered at IDENTICAL physical scale (1040px long stem & same bloom size)
 const W=horizontal?1040:560,H=horizontal?460:1040
 const c=document.createElement('canvas');c.width=W;c.height=H
 const ctx=c.getContext('2d')
 let s=horizontal?1702099:1702025
 const r=(a=1,b)=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;const v=((t^t>>>14)>>>0)/4294967296;return b===undefined?v*a:a+v*(b-a)}
 const pick=a=>a[Math.floor(r(a.length))],jitter=n=>(r()+r()-1)*n
 const {sin,PI:pi}=Math
 const indigo='#414D70',blue='#59688C',dust='#687B98',violet='#734358',lavender='#9298AD'
 const moss='#505B3F',spruce='#2F3B2D',sage='#697754',straw='#CAB277',brass='#C3AD5D',paper='#EFE6D8',mist='#D8D4D8',cream='#DFD2C2'
 const hex=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}
 function deform(q,n,v){
  let p=q
  for(let k=0;k<n;k++){
   const out=[]
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])*v*.18
    out.push(a,[(a[0]+b[0])/2+jitter(d),(a[1]+b[1])/2+jitter(d)])
   }
   p=out
  }
  return p
 }
 function wash(q,col,a){
  ctx.fillStyle=hex(col,a*.58)
  for(let k=0;k<4;k++){
   const pts=deform(q,2,.42)
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1])
   for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
   ctx.closePath();ctx.fill()
  }
  ctx.strokeStyle=hex(col,a*.36);ctx.lineWidth=.9;ctx.stroke()
 }
 function line(x,y,u,v,w,col,a){
  ctx.strokeStyle=hex(col,a);ctx.lineWidth=w;ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 ctx.save()
 if(horizontal){
  ctx.translate(W*.73,H*.50);ctx.rotate(pi/2-0.02);ctx.scale(1.10,1.10)
 }else{
  ctx.translate(W*.52,H*.26);ctx.scale(1.10,1.10)
 }
 ctx.lineCap='round'
 const bend=horizontal?34:-28,sway=horizontal?-18:22
 const axis=y=>bend*sin(y/248)+sway*y/787+1.8*sin(y/26)
 function stalk(x,y,u,v,width,bow){
  let a=x,b=y
  for(let i=1;i<=15;i++){
   const t=i/15,X=x+(u-x)*t+sin(pi*t)*bow+jitter(.9),Y=y+(v-y)*t
   line(a,b,X,Y,width*r(.88,1.12),moss,.92)
   line(a-1,b,X-1,Y,width*.32,straw,.55)
   a=X;b=Y
  }
 }
 for(let y=-140;y<720;y+=13){
  const x=axis(y),u=axis(y+13),w=4.9+(y+150)*.005
  line(x,y,u,y+13,w,spruce,.96);line(x-1,y,u-1,y+13,w*.36,sage,.82)
 }
 // Keep only 2 compact palmate leaf clusters tucked cleanly close to the main stem (no long protruding side branches)
 for(let j=0;j<2;j++){
  const y=260+j*175,side=j%2?1:-1,x=axis(y),u=x+side*34,v=y-26
  stalk(x,y,u,v,3.8,jitter(8))
  const n=5,theta=side*r(.45,.95)
  for(let i=0;i<n;i++){
   ctx.save();ctx.translate(u,v);ctx.rotate(theta+(i-(n-1)/2)*.36+jitter(.08))
   const l=r(58,92)*(1-.3*Math.abs(2*i/(n-1)-1)),w=l*r(.14,.175),k=jitter(w)
   wash([[0,0],[-w,-l*.53],[k-w*.78,-l*.82],[k,-l],[k+w,-l*.77],[w,-l*.45]],pick([moss,spruce,moss]),.52)
   wash([[0,0],[k,-l*.92],[k+w,-l*.69],[w*.68,-l*.41]],sage,.34)
   line(0,0,k,-l*.94,1.35,cream,.62)
   ctx.restore()
  }
 }
 function floret(x,y,side,angle,size,bud){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(side*size,size*r(.88,1.1))
  const col=bud?pick([cream,mist,sage]):pick([indigo,blue,blue,dust,violet])
  const shade=bud?lavender:indigo
  wash([[0,3],[4,-19],[17,-42],[33,-51],[49,-43],[51,-27],[41,-11],[22,2]],col,.56)
  wash([[2,2],[16,-29],[31,-43],[28,-28],[32,-12]],bud?paper:pick([lavender,mist]),.28)
  if(!bud){
   wash([[13,-14],[20,-31],[32,-35],[38,-28],[33,-18],[23,-13]],paper,.76)
   line(18,-16,29,-26,2.1,brass,.74)
  }
  wash([[0,-5],[21,-16],[49,-12],[62,-5],[53,8],[27,13],[9,9]],shade,.52)
  wash([[5,3],[25,0],[54,6],[46,19],[31,23],[12,15]],col,.56)
  line(9,1,47,6,2.1,mist,.72)
  wash([[-5,5],[1,-6],[17,6],[8,14]],moss,.5)
  ctx.restore()
 }
 const tiers=12,length=375
 for(let j=0;j<tiers;j++){
  const t=j/(tiers-1),y=length*(.5-t**.79),size=(1.54-1.06*t)*r(.93,1.06)
  for(const side of [1,-1]){
   if(j>0&&r()<.06)continue
   floret(axis(y),y+jitter(10),side,-side*r(.04,.52),size,t>.82)
  }
  if(j%2===0)floret(axis(y)-10*size,y+8,1,-.08,size*.76,t>.81)
 }
 ctx.restore()
 return bluebonnetUrls[key]=c.toDataURL('image/png')
}
// Single pressed Texas bluebonnet petal/floret rendered directly from the original watercolor floret asset!
function pressedBluebonnetPetalDataUrl(){
 if(bluebonnetUrls.petal)return bluebonnetUrls.petal
 const W=250,H=190
 const c=document.createElement('canvas');c.width=W;c.height=H
 const ctx=c.getContext('2d')
 let s=1702077
 const r=(a=1,b)=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;const v=((t^t>>>14)>>>0)/4294967296;return b===undefined?v*a:a+v*(b-a)}
 const jitter=n=>(r()+r()-1)*n
 const indigo='#414D70',blue='#59688C',dust='#687B98',lavender='#9298AD'
 const moss='#505B3F',brass='#C3AD5D',paper='#EFE6D8',mist='#D8D4D8'
 const hex=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}
 function deform(q,n,v){
  let p=q
  for(let k=0;k<n;k++){
   const out=[]
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])*v*.18
    out.push(a,[(a[0]+b[0])/2+jitter(d),(a[1]+b[1])/2+jitter(d)])
   }
   p=out
  }
  return p
 }
 function wash(q,col,a){
  ctx.fillStyle=hex(col,a*.58)
  for(let k=0;k<4;k++){
   const pts=deform(q,2,.42)
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1])
   for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
   ctx.closePath();ctx.fill()
  }
  ctx.strokeStyle=hex(col,a*.36);ctx.lineWidth=.9;ctx.stroke()
 }
 function line(x,y,u,v,w,col,a){
  ctx.strokeStyle=hex(col,a);ctx.lineWidth=w;ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 ctx.save()
 ctx.translate(54,124);ctx.rotate(-0.14);ctx.scale(2.55,2.55)
 wash([[0,3],[4,-19],[17,-42],[33,-51],[49,-43],[51,-27],[41,-11],[22,2]],blue,.62)
 wash([[2,2],[16,-29],[31,-43],[28,-28],[32,-12]],lavender,.34)
 wash([[13,-14],[20,-31],[32,-35],[38,-28],[33,-18],[23,-13]],paper,.82)
 line(18,-16,29,-26,2.1,brass,.78)
 wash([[0,-5],[21,-16],[49,-12],[62,-5],[53,8],[27,13],[9,9]],indigo,.58)
 wash([[5,3],[25,0],[54,6],[46,19],[31,23],[12,15]],dust,.60)
 line(9,1,47,6,2.1,mist,.76)
 wash([[-5,5],[1,-6],[17,6],[8,14]],moss,.56)
 ctx.restore()
 return bluebonnetUrls.petal=c.toDataURL('image/png')
}
function markings(copy){
 const greetings=copy.querySelector('.set0')
 greetings.append(flagCard())
 const arrival=rubberStamp(['United States','America','arrived'])
 arrival.classList.add('america-arrival')
 const countryName=arrival.querySelector('textPath')
 countryName.setAttribute('textLength','188')
 countryName.setAttribute('lengthAdjust','spacingAndGlyphs')
 greetings.prepend(arrival)
 const article=copy.closest('article')
 const firstLeaf=copy.querySelector('.leaf')
 // 1. Tall pressed Texas bluebonnet anchored directly to the first paragraph leaf so it stays
 // fluidly above the top-left paper corner (z-index above paper) without ever covering the words!
 if(firstLeaf&&!firstLeaf.querySelector('.america-bluebonnet-tall')){
  const tall=document.createElement('div')
  tall.className='america-bluebonnet america-bluebonnet-tall'
  tall.setAttribute('aria-label','Pressed Texas bluebonnet stem')
  const img=new Image()
  img.src=pressedBluebonnetDataUrl(false)
  img.alt=''
  img.draggable=false
  const strip=tape()
  strip.dataset.hue='1'
  tall.append(img,strip)
  firstLeaf.append(tall)
  movable(tall,tall)
 }
 // 2. Horizontal pressed Texas bluebonnet centered in the middle, moveable & fluidly responsive
 if(article&&!article.querySelector('.america-bluebonnet-wide')){
  const wide=document.createElement('div')
  wide.className='america-bluebonnet america-bluebonnet-wide'
  wide.setAttribute('aria-label','Pressed horizontal Texas bluebonnet stem')
  const img=new Image()
  img.src=pressedBluebonnetDataUrl(true)
  img.alt=''
  img.draggable=false
  const strip=tape()
  strip.dataset.hue='2'
  wide.append(img,strip)
  copy.after(wide)
  movable(wide,wide)
 }
}
function margin(sheet,i){
 sheet.classList.add("wide")
 movable(sheet.querySelector('.text'),sheet.querySelector('.paper'))
 if(!beside[i])return
 sheet.classList.add(i===3?'law-layer':'paired')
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
 return Object.keys(plans).map(art=>{
   const slot=copy.querySelector('[data-slot="'+art+'"]')
   const asset={art,caption:plans[art][0],width:1,height:1,rest:[0,0,0]}
   if(slot)asset.fixed=slot
   return asset
 })
}
// Keep each note's place in the layout while moving the paper.
function movable(el,handle){
 let grip,dx=0,dy=0,dragged=false,raised=false
 handle.onpointerdown=e=>{
  if(e.button||grip)return
  dragged=false
  grip={x:e.clientX,y:e.clientY+scrollY,dx,dy,b:el.getBoundingClientRect(),id:e.pointerId}
  grip.edge=overhangRoom(grip.b,dx,dy,el.closest('.document')||el.closest('main'))   // up to 40% past the sheet, as everywhere (publication.js)
  handle.setPointerCapture(e.pointerId)
 }
 handle.onpointermove=e=>{
  if(grip?.id!==e.pointerId)return
  let x=e.clientX-grip.x,y=e.clientY+scrollY-grip.y
  if(!dragged&&Math.hypot(x,y)<6)return
  const [l,r,t,b]=grip.edge
  dx=Math.max(l,Math.min(r,grip.dx+x))
  dy=Math.max(t,Math.min(b,grip.dy+y))
  if(!dragged){
   if(!raised && !el.classList.contains('text') && !el.parentElement.matches('main')){
    const page=el.closest('main'), box=el.getBoundingClientRect(), bounds=page.getBoundingClientRect()
    const width=el.offsetWidth, height=el.offsetHeight
    if(getComputedStyle(el).position!=='absolute'){
     const blank=el.cloneNode(false)
     blank.style.height=height+'px'
     blank.style.visibility='hidden'
     blank.setAttribute('aria-hidden','true')
     el.before(blank)
    }
    page.append(el)
    Object.assign(el.style,{
     position:'absolute',margin:'0',right:'auto',bottom:'auto',
     width:width/bounds.width*100+'%',
     left:(box.x+box.width/2-width/2-bounds.left-dx)/bounds.width*100+'%',
     top:box.y+box.height/2-height/2-bounds.top-dy+'px'
    })
    handle.setPointerCapture(e.pointerId)
    raised=true
   }
   lift(el)
   el.classList.add('moving')
   dragged=true
  }
  el.style.translate=dx+'px '+dy+'px'
  el.closest('main').dispatchEvent(new Event('america-paper-moved'))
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
 button.querySelector('.piece.note')?.append(tape())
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
 if(info)caption.querySelector('.close').before(more)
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
   if(!exhibit.isConnected)return
   void exhibit.offsetWidth
   exhibit.classList.add('opened')
 })
}
return {ready,passages,margin,markings,bundle,decorate,layout,show,movable,petalUrl:pressedBluebonnetPetalDataUrl}
})()
