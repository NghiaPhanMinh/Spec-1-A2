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
 face=sheet('front',street(g),.9)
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
 info+=readingCopy(id,kind)
 let foot=sources.map(n=>`<a href="${evidence.sources[n]}" target="_blank" rel="noopener">${evidence.labels[n]} ↗</a>`).join(' ')
 files[id]={face,kind,open:open||face,info:info+(foot?'<footer>'+foot+'</footer>':''),thumb:id==='map'?face.match(/<svg.*?<\/svg>/s)[0]:null}
}
function fold(page,cover){
 return `<div class="hinges"><div class="center">${page}</div><div class="panel first" aria-hidden="true">${page}</div><div class="panel last" aria-hidden="true">${page}</div><div class="lid" aria-hidden="true">${cover}</div></div>`
}
function readingCopy(id,kind){
 let text=''
 if(kind==='law')text=evidence.law.map(([title,...lines])=>`<b>${title}</b><p>${lines.join(' ')}</p>`).join('')+'Quotation marks indicate statutory text. Other passages summarize the law.'
 if(kind==='map')text=evidence.map.join(' ')+'<br>'+Object.entries(evidence.dest).map(([k,[name,count]])=>`<button data-state="${k}">${name} · ${count}</button>`).join('')
 if(kind==='post')text=evidence.post.join('<br>')
 if(kind==='pass')text=evidence.dest[id][4].replaceAll('|',' ')
 if(kind==='pay')text='Male earnings benchmark $1,000.00<br>Female earnings comparison $840.00<br>$160 less.'
 if(!text)return ''
 return `<details><summary>Read as text</summary><div>${text}</div></details>`
}


// Coordinates are centres in the publication's 100 × 59 desk space.
const plans={
 post:['Dallas, Texas',1.5,[22,17,33,-6],[32,8,55,-5]],
 law:['Texas Health and Safety Code',2.318,[44,45,36,3],[41,51,62,3]],
 c:['Crossing state lines',.79,[79,19,22,5],[76,26,39,4]],
 map:['Travel from Texas',1.04,[62,26,22,-6],[34,30,42,-6]],
 a:['Maternal health',1.05,[45,15,23,4],[74,12,40,5]],
 b:['Preventable deaths',1.05,[34,26,19,-5],[29,18,36,-6]],
 pay:['Annual earnings',1.19,[19,36,28,-4],[29,40,49,-5]],
 NM:['Dallas to Albuquerque',2.65,[76,32,36,-5],[64,35,62,-4]],
 KS:['Dallas to Wichita',2.65,[75,38,36,-1],[64,40,62,-1]],
 CO:['Dallas to Denver',2.65,[73,44,36,3],[62,45,62,3]]
}
let preparing
function ready(){
 return preparing??=document.fonts.load('66px "Reenie Beanie"').catch(()=>{}).then(()=>{
   for(const id of Object.keys(plans))generate(id)
 })
}
function passages([opening,work,ending]){
 return [...opening.split(/ (?=Doctors there|More and more women)/),
         ...work.split(/ (?=Women who work full time)/),ending]
}
const beside=[['post'],['law'],['map','c','NM','KS','CO'],['a','b'],['pay'],[]]
function margin(sheet,i){
 const ids=beside[i]||[]
 if(!ids.length){sheet.classList.add('wide');return}
 sheet.classList.add('paired')
 if(i===0||i===2)sheet.classList.add('bare')
 const box=document.createElement('div')
 box.className='us-art beside set'+i
 box.setAttribute('aria-hidden','true')
 box.dataset.pieces=ids.join(' ')
 sheet.append(box)
}
function face(id){
 return '<div class="item '+files[id].kind+'">'+files[id].face+'</div>'
}
function fill(copy){
 for(const box of copy.querySelectorAll('.beside')){
   box.innerHTML=box.dataset.pieces.split(' ').map(face).join('')
 }
}
function bundle(){
 return Object.keys(plans).map(art=>({art,caption:plans[art][0],width:1,height:1,rest:[0,0,0]}))
}
function decorate(button,asset){
 button.classList.add('us-art')
 button.setAttribute('aria-label',asset.caption)
 button.innerHTML=face(asset.art)
}
function layout(button,asset){
 const plan=plans[asset.art]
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
return {ready,passages,margin,fill,bundle,decorate,layout,show}
})()
