// What the Ink Cannot Erase. Self-contained because publication.js runs this in a Blob worker.
// Combinatorial generative grammar:
//   Ground (paper | landscape) × Botanical Architecture × Censorship Surface × Unified Pigment Family
function permissionStudio(){
 const W=1536,H=960,pi=Math.PI,{sin,cos,floor,atan2,hypot}=Math
 let state
 function r(a=0,b=1){
  state=(Math.imul(1664525,state)+1013904223)>>>0
  return a+(b-a)*state/4294967296
 }
 const pick=a=>a[floor(r(0,a.length))], sign=()=>pick([-1,1]), jitter=n=>r(-n,n)
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
 const sheet=(w=W,h=H)=>new OffscreenCanvas(Math.ceil(w),Math.ceil(h)).getContext('2d',{willReadFrequently:true})

 // Website theme pigments organized as unified physical ink families.
 const paper='#EFE6D8',cream='#DFD2C2',straw='#CAB277',clay='#946C52',wood='#74503D',brown='#472C23',
 soot='#1A0D0B',red='#823730',rust='#5E2520',plum='#734358',deepPlum='#482436',moss='#505B3F',
 brass='#C3AD5D',ochre='#AE964E',rose='#BE847F',sage='#9FAE84',indigo='#414D70',blue='#59688C',
 dust='#687B98',lavender='#9298AD',violet='#77718B',mist='#B3BECA',spruce='#647A76',
 deepIndigo='#20283E',charcoalIndigo='#192033',black='#100c0a'

 const PALETTES={
  dark:{name:'dark-botanical',primary:soot,secondary:brown,mid:wood,haze:'#3c2d26',type:soot},
  brick:{name:'brick-archive',primary:red,secondary:rust,mid:brown,haze:'#6e2d26',type:soot},
  indigo:{name:'indigo-landscape',primary:deepIndigo,secondary:indigo,warm:brown,meadowInk:charcoalIndigo,haze:'#303b59',type:'#1c2233'},
  plum:{name:'plum-botanical',primary:deepPlum,secondary:plum,mid:brown,haze:'#5a3346',type:soot},
  warm:{name:'warm-institutional',wash:[wood,brown,clay],clusterWash:[plum,red,wood,brown],stamps:[red,red,plum,brown,wood],type:[brown,wood,soot]},
  archival:{name:'archival-earth',stamps:[moss,moss,moss,wood,red,ochre,clay]},
  carbon:{name:'carbon-press',bar:black,stamp:black,type:black}
 }

 const SURFACES=['redaction','wash','typewall','stampwall','veiled','diagonal','clusters','cloud','meadow']
 const ARCHS=['monumental','macro','diagonal','rising','enclosure','corridor','clusters','drift']

 // Midpoint deformation, layered washes and broken lines adapted from the postcard kit.
 function deform(points,depth,rough){
  while(depth--){
   const next=[]
   points.forEach(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length],d=rough*hypot(x-u,y-v)
    next.push([x,y],[(x+u)/2+jitter(d),(y+v)/2+jitter(d)])
   })
   points=next
  }
  return points
 }
 // Trace each specimen path twice so the opaque mask is completely independent of paint alpha/wear.
 const footprints=new WeakMap()
 function trace(target,points){
  target.beginPath()
  for(const [x,y] of points)target.lineTo(x,y)
  target.closePath();target.fill()
 }
 function fill(c,points,col,alpha){
  c.fillStyle=col;c.globalAlpha=alpha;trace(c,points)
  const mask=footprints.get(c)
  if(mask){mask.setTransform(c.getTransform());trace(mask,points)}
 }
 function line(c,x,y,u,v,w,col,a){
  c.lineWidth=w;c.strokeStyle=col;c.globalAlpha=a;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  const mask=footprints.get(c)
  if(mask){
   mask.setTransform(c.getTransform());mask.lineWidth=w
   mask.beginPath();mask.moveTo(x,y);mask.lineTo(u,v);mask.stroke()
  }
 }
 function wash(c,p,col,a,detail){
  const base=deform(p,1,.086)
  for(let i=0;i<(detail?4:2);i++)fill(c,deform(base,detail?2:1,.145),col,a)
  if(detail){
   c.lineWidth=1.3;c.strokeStyle=col;c.globalAlpha=.29;c.stroke()
   const mask=footprints.get(c)
   if(mask){mask.lineWidth=1.3;mask.stroke()}
  }
 }

 // Tactile cotton-paper stock + reusable tooth matrix.
 let tooth
 function stock(warmTone){
  const c=sheet()
  c.fillStyle=warmTone?cream:paper;c.fillRect(0,0,W,H)
  for(let i=0;i<240;i++){
   const x=r(0,W),y=r(0,H),s=r(45,290)
   fill(c,deform([[x-s,y],[x,y-s*.5],[x+s,y],[x,y+s*.5]],4,.27),pick(warmTone?[paper,cream,straw,'#f5ebd8']:[cream,straw,'#fff8e8']),.042)
  }
  for(let i=0;i<22000;i++){
   const x=r(0,W),y=r(0,H)
   line(c,x,y,x+jitter(11),y+jitter(4),r(.25,.85),pick([wood,'#fffaf1']),r(.04,.16))
  }
  tooth=Float32Array.from({length:257*251},()=>r())
  const img=c.getImageData(0,0,W,H),d=img.data
  for(let i=0;i<d.length;i+=4){
   const n=jitter(8)+jitter(4)
   d[i]+=n;d[i+1]+=n;d[i+2]+=n
  }
  c.canvas.width=0
  return img
 }
 function print(c,wear=.04){
  const {width:w,height:h}=c.canvas,img=c.getImageData(0,0,w,h),d=img.data
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   if(!d[i+3])continue
   const t=tooth[(y%251)*257+x%257],dot=(x+2*y)%5===0?1:0
   const fade=(t-.5)*25+dot*9
   if(x+1<w&&d[i+7])d[i]=d[i]*.8+d[i+4]*.2
   d[i]+=fade;d[i+1]+=fade;d[i+2]+=fade
   d[i+3]*=t<wear?.25+t*2:.98-.07*dot
  }
  c.canvas.width=0
  return {image:img}
 }

 // ---------------------------------------------------------------------------
 // 1. COMBINATORIAL COMPOSITION PLANNER (4 orthogonal axes + compatibility grammar)
 // ---------------------------------------------------------------------------
 function planComposition(surfaceIdx,archIdx,groundBit,force,tool){
  let surface=SURFACES[surfaceIdx]
  const pureBluebonnet=tool==='bluebonnet'
  if(pureBluebonnet)surface='meadow'
  else if(tool==='redact')surface=pick(['redaction','redaction','diagonal','clusters'])
  else if(tool==='type')surface=pick(['typewall','typewall','cloud','diagonal','clusters'])
  else if(tool==='ink')surface=pick(['wash','wash','veiled','meadow'])
  else if(tool==='stamp')surface=pick(['stampwall','stampwall','clusters','diagonal'])
  surfaceIdx=SURFACES.indexOf(surface)
  const fullCoverage=surfaceIdx<5
  const mirror=sign(),offset=jitter(72)
  const mx=x=>mirror<0?W-x:x
  const ma=a=>a*mirror

  // Compatibility grammar:
  // - Full-coverage surfaces freely pair with any bold botanical architecture & either ground!
  // - Localized negative-space surfaces align their botanical architecture so ink/stamps & flowers share one skeleton.
  let arch=ARCHS[archIdx]
  if(pureBluebonnet){
   arch=pick(['rising','diagonal','enclosure','monumental','clusters','drift'])
  }else if(fullCoverage){
   // Clusters/drift have small delicate stems that get lost in high-frequency stamp/type walls;
   // remap only when contrast would break, preserving wide creative variety!
   if(arch==='clusters'||arch==='drift'){
    arch=pick(['macro','rising','diagonal','enclosure','monumental','corridor'])
   }
  }else{
   if(surface==='diagonal')arch='diagonal'
   else if(surface==='clusters')arch='clusters'
   else if(surface==='cloud')arch=arch==='macro'?'macro':'monumental'
   else if(surface==='meadow')arch=arch==='rising'?'rising':'drift'
  }

  // Decide Ground (paper vs Texas bluebonnet landscape)
  let scenic=groundBit===1
  if(pureBluebonnet)scenic=groundBit===1||r()<.65
  else if(surface==='meadow')scenic=true
  else if(surface==='diagonal'||surface==='clusters')scenic=false
  else if(surface==='cloud')scenic=groundBit===1&&r()<.28 // mostly crisp cream paper, occasional dramatic landscape cloud
  else if(surface==='veiled')scenic=groundBit===1||r()<.55 // often reveals landscape windows, also works on paper
  // redaction, wash, typewall, stampwall freely mix ~50/50 paper & painted landscape!

  // Choose unified Art-Directed Pigment Palette & Sub-Mode
  let palette=PALETTES.dark,mode='standard',kind='ink',warmStock=false,story='resistance'
  if(pureBluebonnet){
   palette=PALETTES.indigo;kind='bluebonnet';mode='bluebonnet-only';warmStock=!scenic;story='bloom'
  }else if(surface==='redaction'){
   palette=PALETTES.carbon;kind='marker';mode=scenic?'landscape-bars':'paper-bars'
   story=arch==='corridor'?'displacement':'administration'
  }else if(surface==='wash'){
   const washChoice=scenic
    ?pick(['brick','brick','indigo','dark','plum'])
    :pick(['dark','dark','brick','indigo','plum'])
   palette=PALETTES[washChoice];kind='ink';mode=washChoice
   story=washChoice==='brick'?'administration':'resistance'
  }else if(surface==='typewall'){
   palette=PALETTES.carbon;kind='type'
   mode=scenic&&r()<.55?'inset-sheet':'full-sheet'
   story='administration'
  }else if(surface==='stampwall'){
   // Archival earth stamps shine on crisp ivory paper; over busy painted landscapes use high-contrast carbon press!
   const archival=!scenic&&(force+archIdx)%2===0
   palette=archival?PALETTES.archival:PALETTES.carbon
   kind='stamp';mode=archival?'archival':'carbon'
   warmStock=archival;story='administration'
  }else if(surface==='veiled'){
   palette=PALETTES.indigo;kind='mixed';mode=scenic?'landscape-veil':'paper-veil'
   story='hidden'
  }else if(surface==='diagonal'){
   // Compositional principle (Diagonal Flow) realized across varied media: stamps, stepped redaction, or condensed type!
   const medium=tool==='redact'?'redaction':tool==='type'?'condensed-type':tool==='stamp'?'stamps':pick(['stamps','redaction','condensed-type'])
   if(medium==='redaction'){
    palette=PALETTES.carbon;kind='marker';mode='diagonal-redaction';warmStock=false;story='administration'
   }else if(medium==='condensed-type'){
    palette=PALETTES.dark;kind='type';mode='diagonal-type';warmStock=true;story='resistance'
   }else{
    palette=PALETTES.warm;kind='stamp';mode='warm-diagonal';warmStock=true;story='administration'
   }
  }else if(surface==='clusters'){
   // Compositional principle (Asymmetrical Balance) realized across varied media: stamps, condensed redaction, or condensed type!
   const medium=tool==='redact'?'redaction':tool==='type'?'condensed-type':tool==='stamp'?'stamps':pick(['stamps','redaction','condensed-type'])
   if(medium==='redaction'){
    palette=PALETTES.carbon;kind='marker';mode='cluster-redaction';warmStock=false;story='displacement'
   }else if(medium==='condensed-type'){
    palette=PALETTES.dark;kind='type';mode='cluster-type';warmStock=true;story='displacement'
   }else{
    palette=PALETTES.warm;kind='stamp';mode='warm-clusters';warmStock=true;story='displacement'
   }
  }else if(surface==='cloud'){
   const warm=r()<.35&&!scenic
   palette=scenic?PALETTES.indigo:(warm?PALETTES.warm:PALETTES.dark)
   kind='type';mode=scenic?'indigo-cloud':(warm?'warm-cloud':'soot-cloud')
   warmStock=!scenic;story='resistance'
  }else if(surface==='meadow'){
   palette=PALETTES.indigo;kind='mixed';mode='censored-meadow';story='hidden'
  }

  const plan={
   surface,surfaceIdx,arch,archIdx:ARCHS.indexOf(arch),fullCoverage,
   scenic,warmStock,palette,mode,kind,story,force,mirror,offset,
   horizon:r(265,370),pathMode:scenic&&arch==='corridor',
   axis:null,clusters:null,focus:null,flowers:[]
  }

  function add(x,y,h,a=0,depth=1,raw=false){
   plan.flowers.push({x:raw?x:mx(x),y,h,a:raw?a:ma(a),depth})
  }

  // High-frequency textured surfaces (stampwall, typewall, redaction) call for bold, crisp specimen silhouettes
  const boldTexture=surface==='stampwall'||surface==='typewall'||surface==='redaction'

  // Build Botanical Architecture (Axis B)
  switch(arch){
   case 'monumental':{
    // Single commanding specimen — can sit centered OR dramatically off-center, upright or gently leaning!
    const offCenter=fullCoverage&&r()<.48
    const fx=offCenter?pick([490,1040])+jitter(95):768+jitter(85)
    const fy=r(170,245),fh=boldTexture?r(860,1060):r(780,940)
    const lean=offCenter?(fx<W/2?r(.08,.28):r(-.28,-.08)):jitter(.16)
    plan.focus={x:mx(fx),y:fy+fh*.27,headY:fy+40,h:fh}
    add(fx,fy,fh,lean)
    if(!boldTexture&&r()<.78){
     // Subordinate echo specimen preserving unmistakable focal hierarchy
     const side=fx<W/2?1:-1
     add(fx+side*r(225,320),r(610,705),r(210,285),jitter(.18),.92)
    }
    break
   }

   case 'macro':{
    // Oversized cropped close-up specimen sweeping diagonally or framing edge-to-edge (New Refs 4, 6, 8!)
    const style=surface==='cloud'?'cloud-macro':pick(['diagonal-sweep','closeup-crop'])
    if(style==='cloud-macro'){
     // Dramatic oversized oblique specimen framed inside the soot/type cloud without top-edge clipping
     const fx=r(690,870),fy=r(215,295),fh=r(1040,1220)
     plan.focus={x:mx(fx),y:fy+210,headY:fy+35,h:fh}
     add(fx,fy,fh,r(-.68,-.32))
    }else if(style==='diagonal-sweep'){
     // Single monumental diagonal flower sweeping corner-to-corner (New Ref 4!)
     const fx=r(1040,1240),fy=r(195,285),fh=r(1280,1520)
     plan.focus={x:mx(820),y:480,headY:fy+60,h:fh}
     add(fx,fy,fh,r(.86,1.16))
    }else{
     // Colossal close-up petals & leaves spanning the canvas as luminous windows (New Refs 6 & 8!)
     const fx=r(620,940),fy=r(235,375),fh=r(1360,1640)
     plan.focus={x:mx(fx),y:fy+210,headY:fy+35,h:fh}
     add(fx,fy,fh,r(-.98,-.62))
     if(r()<.45)add(fx+r(360,480),r(520,660),r(760,960),r(.32,.68))
    }
    break
   }

   case 'diagonal':{
    const p0={x:115,y:865},p1={x:1430,y:155},bow=r(-75,75)
    const pt=t=>({x:(1-t)*p0.x+t*p1.x+sin(pi*t)*bow*.45,y:(1-t)*p0.y+t*p1.y-sin(pi*t)*bow})
    const dirAngle=atan2(p1.y-p0.y,p1.x-p0.x)+pi/2
    plan.axis={p0,p1,bow,pt,dirAngle}
    if(boldTexture){
     // Bold, clearly separated sweeping diagonal spray (New Ref 3 over horizontal redaction / stamp wall!)
     const count=pick([3,4,5])
     for(let i=0;i<count;i++){
      const t=.22+i*.64/Math.max(1,count-1)+jitter(.05),c=pt(clamp(t,.12,.92))
      const perp=jitter(85),h=i===count-1?r(760,960):r(520,760)
      add(c.x-sin(dirAngle)*perp,c.y+cos(dirAngle)*perp,h,dirAngle+jitter(.19))
     }
    }else{
     // Lush breathing river of collected specimens (Refs 2 & 4)
     const warm=surface==='diagonal'
     const count=warm?10+floor(force*.6):12+floor(force*.7)
     for(let i=0;i<count;i++){
      const t=clamp((i+r(.15,.85))/count,.04,.95),c=pt(t)
      const band=warm?105:148,wave=sin(t*pi*2.2)*band*.32
      const perp=wave+jitter(band)*(1-.22*Math.abs(2*t-1))
      const h=i%3===0?r(445,610):i%3===1?r(315,445):r(215,325)
      add(c.x-sin(dirAngle)*perp,c.y+cos(dirAngle)*perp,h,dirAngle+jitter(.26),r(.86,1))
     }
     if(!warm){
      const lead=pt(.88)
      add(lead.x-135+jitter(45),lead.y-35+jitter(35),r(265,365),dirAngle+jitter(.18),.92)
     }
    }
    break
   }

   case 'rising':{
    // Natural rhythm of 3 to 5 bold stems rising along lower edge, quiet upper space (Refs 3, 6, New Ref 2!)
    const threeStem=surface==='wash'||surface==='stampwall'||r()<.38
    if(threeStem){
     // 3 bold, generously spaced stems with unequal height rhythm (New Ref 2!)
     const slots=[[255,940,265],[665,610,515],[1135,980,295]]
     for(const [x,baseH,baseY] of slots){
      const h=baseH*r(.88,1.12)
      add(x+jitter(65),baseY+jitter(48),h,jitter(.26))
     }
    }else{
     // 4-5 varied stems across lower edge (Refs 3, 6, 9)
     const n=pick([4,5])
     for(let i=0;i<n;i++){
      const x=125+(W-250)*(i+r(.18,.82))/n
      const tall=i%2===1
      const h=tall?r(860,1180):r(620,860)
      const y=1015-h*.78+jitter(55)
      add(x,clamp(y,140,560),h,surface==='wash'&&mode==='dark'?r(-.48,-.12):jitter(.28))
     }
     if(surface==='wash'&&mode==='dark'&&r()<.55){
      add(1235+jitter(70),r(-15,35),r(640,820),r(2.15,2.55))
     }
    }
    break
   }

   case 'enclosure':{
    // Inward-pointing outer-edge perimeter framing an intentional center (Refs 1, 11, New Ref 1 & 7!)
    const sparse=boldTexture
    const topN=sparse?4:6+(force>=2?1:0),botN=sparse?4:6+(force>=2?1:0)
    const minH=sparse?430:295,maxH=sparse?580:475
    for(let i=0;i<topN;i++){
     const x=125+(W-250)*(i+r(.18,.82))/topN
     add(x,r(95,220),r(minH,maxH),pi+jitter(.34))
    }
    for(let i=0;i<botN;i++){
     const x=125+(W-250)*(i+r(.18,.82))/botN
     add(x,r(705,840),r(minH+20,maxH+20),jitter(.34))
    }
    const sideN=sparse?2:3
    for(let i=0;i<sideN;i++){
     const y=260+i*(460/Math.max(1,sideN-1))+jitter(42)
     add(r(115,220),y,r(minH-20,maxH-40),pi/2+jitter(.26))
     add(W-r(115,220),y+jitter(30),r(minH-20,maxH-40),-pi/2+jitter(.26))
    }
    break
   }

   case 'corridor':{
    // Framed Path / Split Corridor: two flanking pairs leaving an intentional open center (Ref 7!)
    for(const side of [-1,1]){
     add(768+side*565+jitter(32),r(105,220),r(910,1080),-side*r(.05,.16),1,true)
     add(768+side*335+jitter(35),r(405,520),r(655,795),-side*r(.22,.35),1,true)
    }
    break
   }

   case 'clusters':{
    // One visually dominant cluster + one smaller supporting cluster in opposite quadrants (Ref 5!)
    const dom={x:1155+jitter(62),y:595+jitter(55),rx:290,ry:245}
    const sup={x:375+jitter(58),y:305+jitter(50),rx:165,ry:120}
    plan.clusters={dom,sup}
    add(dom.x-48+jitter(36),dom.y-125+jitter(34),r(355,450),r(.16,.38))
    add(dom.x+168+jitter(38),dom.y-92+jitter(36),r(295,385),r(-.14,.18))
    if(force>=2)add(dom.x-195+jitter(30),dom.y+42+jitter(32),r(225,295),r(-.35,-.08))
    add(sup.x-14+jitter(28),sup.y-46+jitter(24),r(215,280),r(-.28,-.06))
    break
   }

   case 'drift':{
    // Multi-depth meadow drift rising along the lower half (Ref 8!)
    const midN=6+floor(force*.6)
    for(let i=0;i<midN;i++){
     const x=95+(W-190)*(i+r(.15,.85))/midN
     add(x,r(525,645),r(225,355),jitter(.28),.88)
    }
    const foreN=6+floor(force*.6)
    for(let i=0;i<foreN;i++){
     const x=85+(W-170)*(i+r(.15,.85))/foreN
     const tall=i%2===0
     add(x,tall?r(655,765):r(745,845),tall?r(510,695):r(395,525),jitter(.24),1)
    }
    break
   }
  }

  plan.flowers.sort((a,b)=>a.h-b.h)
  return plan
 }

 // ---------------------------------------------------------------------------
 // 2. PRESSED BOTANICAL SPECIMENS + OPAQUE MASK GEOMETRY
 // ---------------------------------------------------------------------------
 function specimen(p,accent){
  const scale=p.h/1000,c=sheet(660*scale,1080*scale),detail=p.h>245
  const footprint=sheet(c.canvas.width,c.canvas.height)
  footprint.lineCap='round';footprints.set(c,footprint)
  c.scale(scale,scale);c.translate(330,211);c.lineCap='round'
  const bend=jitter(58),sway=jitter(36),age=r(),deep=pick([indigo,blue,violet,dust]),green=pick([spruce,moss,moss,wood])
  const axis=y=>bend*sin(y/248)+sway*y/787+1.8*sin(y/26)
  function stalk(x,y,u,v,width,bow){
   let a=x,b=y
   for(let i=1;i<=15;i++){
    const t=i/15,X=x+(u-x)*t+sin(pi*t)*bow+jitter(.9),Y=y+(v-y)*t
    line(c,a,b,X,Y,width*r(.86,1.14),green,.91)
    line(c,a-1,b,X-1,Y,width*.32,straw,.57)
    a=X;b=Y
   }
  }
  for(let y=accent?0:-138;y<790;y+=13){
   const x=axis(y),u=axis(y+13),w=4.8+(y+150)*.005
   line(c,x,y,u,y+13,w,green,.96);line(c,x-1,y,u-1,y+13,w*.36,sage,.82)
  }
  const count=pick([3,4,5]),side=sign()
  for(let j=0;j<count;j++){
   const y=302+j*392/count+jitter(30),s=side*(-1)**j,x=axis(y),u=x+s*r(48,119),v=y-r(42,114)
   stalk(x,y,u,v,4.5,jitter(19))
   const n=accent?3:pick([5,5,6,7]),theta=s*r(.6,1.62)
   for(let i=0;i<n;i++){
    c.save();c.translate(u,v);c.rotate(theta+(i-(n-1)/2)*.43+jitter(.12))
    const l=r(73,145)*(1-.35*Math.abs(2*i/(n-1)-1)),w=l*r(.118,.165),k=jitter(w)
    wash(c,[[0,0],[-w,-l*.53],[k-w*.78,-l*.82],[k,-l],[k+w,-l*.77],[w,-l*.45]],pick([green,moss,spruce]),.43,detail)
    wash(c,[[0,0],[k,-l*.92],[k+w,-l*.69],[w*.68,-l*.41]],age>.73?straw:sage,.32,false)
    line(c,0,0,k,-l*.94,1.35,cream,.63)
    if(detail)for(let b=1;b<6;b++)line(c,k*b/7,-l*b/7,k*b/7+w*.76,-l*(b+.69)/7,.76,cream,.36)
    c.restore()
   }
  }
  function floret(x,y,s,angle,size,bud){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(s*size,size*r(.86,1.12))
   const col=bud?pick([cream,mist,sage]):pick([deep,deep,blue,dust,violet])
   const shade=bud?lavender:indigo
   wash(c,[[0,3],[4,-19],[17,-42],[33,-51],[49,-43],[51,-27],[41,-11],[22,2]],col,.51,detail)
   wash(c,[[2,2],[16,-29],[31,-43],[28,-28],[32,-12]],bud?paper:pick([lavender,mist,rose]),.24,detail)
   if(!bud){
    wash(c,[[13,-14],[20,-31],[32,-35],[38,-28],[33,-18],[23,-13]],age>.68&&y>50?rose:paper,.73,detail)
    line(c,18,-16,29,-26,2.1,brass,.72)
   }
   wash(c,[[0,-5],[21,-16],[49,-12],[62,-5],[53,8],[27,13],[9,9]],shade,.49,detail)
   wash(c,[[5,3],[25,0],[54,6],[46,19],[31,23],[12,15]],col,.52,detail)
   line(c,9,1,47,6,2.1,mist,.71)
   if(detail){
    for(let i=0;i<13;i++){
     const t=r(0,1)
     line(c,12+t*10,5,27+26*t,18-12*t+jitter(4),r(.43,1.6),pick([paper,shade]),r(.17,.5))
    }
    line(c,21,-43,32,-48,2.6,paper,.6)
   }
   wash(c,[[-5,5],[1,-6],[17,6],[8,14]],green,.47,false)
   c.restore()
  }
  if(accent){
   for(let i=0;i<17;i++){
    const y=113-i*12,s=1-i*.027
    c.save();c.translate(axis(y),y);c.rotate((-1)**i*r(.18,.94)*s);c.scale(s,s)
    wash(c,[[0,4],[-14,-36],[-16,-84],[-6,-71],[1,-95],[6,-68],[15,-79],[12,-39]],pick([red,rose,clay]),.64,detail)
    wash(c,[[0,3],[-9,-40],[3,-54],[9,-23]],moss,.44,detail)
    line(c,1,-31,1,-81,2.4,straw,.72)
    c.restore()
   }
  }
  const tiers=accent?0:pick([8,9,10,11]),length=r(271,337)
  for(let j=0;j<tiers;j++){
   const t=j/(tiers-1),y=length*(.5-t**.79),size=(1.32-.98*t)*r(.89,1.08)
   for(const s of [side,-side]){
    if(j>0&&r()<.092)continue
    floret(axis(y),y+jitter(11),s,-s*r(.02,.58),size,t>.81)
   }
   if(j%2===0)floret(axis(y)-12*size,y+8,1,-.08,size*.68,t>.8)
  }
  const mask=footprint.getImageData(0,0,footprint.canvas.width,footprint.canvas.height)
  footprint.canvas.width=0
  const {image}=print(c,.036)
  return {...p,image,mask,dx:-330*scale,dy:-211*scale}
 }

 // ---------------------------------------------------------------------------
 // 3. ANALOGUE MATERIAL GENERATORS
 // ---------------------------------------------------------------------------
 function deposit(c,kind,x,y,a,opacity,wear){
  return {kind,x,y,a,opacity,image:print(c,wear).image}
 }

 function spill(x,y,size,col,opacity,splatter=64){
  const d=Math.ceil(Math.min(540,size*2.68)),c=sheet(d,d)
  c.translate(d/2,d/2);c.scale(d/804,d/804)
  const base=deform(Array.from({length:25},(_,i)=>{
   const a=i*pi*2/25,l=r(146,305)
   return [l*cos(a),l*sin(a)*.85]
  }),3,.32)
  for(let i=0;i<16;i++){
   c.save();const k=1.24-i*.041;c.scale(k,k)
   fill(c,deform(base,3,.42),col,i<4?.085:.26)
   c.restore()
  }
  for(let j=0;j<splatter;j++){
   const [u,v]=pick(base),s=r(.68,1.52),l=r(1,3.2)+r()**5.5*19
   c.save();c.translate(u*s,v*s);c.rotate(r(0,pi))
   wash(c,Array.from({length:10},(_,i)=>[l*cos(i*pi/5),l*1.24*sin(i*pi/5)]),col,r(.24,.8),false)
   c.restore()
  }
  return {...deposit(c,'ink',x,y,jitter(1),opacity,.018),extent:size*2.68,beats:1}
 }

 function stampMark(x,y,w,a,col,opacity,word,mechanical=false){
  const label=word||pick(['PROHIBITED','DENIED','RESTRICTED','BANNED'])
  const h=w*(mechanical?(label.length>7?.242:.284):r(.232,.305)),c=sheet(w,h)
  c.fillStyle=col;c.strokeStyle=col
  for(const m of [.044,.108]){
   c.lineWidth=h*(m<.1?(mechanical?.064:.048):(mechanical?.022:.015))
   c.strokeRect(h*m,h*m,w-h*m*2,h*(1-2*m))
  }
  if(mechanical){
   c.font='900 '+h+'px Arial, sans-serif'
   c.translate(h*.22,h*.826);c.scale((w-h*.44)/c.measureText(label).width,.92)
   c.fillText(label,0,0);c.lineWidth=1.7;c.strokeText(label,0,0)
   c.resetTransform();c.globalCompositeOperation='destination-out'
   for(let j=0;j<w*.68;j++){
    c.globalAlpha=r(.12,.72);c.fillRect(r(0,w),r(0,h),r(.5,4),r(.5,2))
   }
   return {...deposit(c,'stamp',x,y,a,opacity,.06),beats:1,word:label}
  }
  c.font='900 '+h*.78+'px Georgia, serif';c.textAlign='center'
  c.translate(w/2,h*.768);c.scale((w-h*.42)/c.measureText(label).width,1)
  c.fillText(label,0,0);c.lineWidth=1.55;c.strokeText(label,0,0)
  c.globalAlpha=.44;c.fillText(label,jitter(2.2),jitter(1.2))
  c.resetTransform();c.globalCompositeOperation='destination-out'
  for(let j=0;j<w*1.5;j++){
   c.globalAlpha=r(.14,.84);c.fillRect(r(0,w),r(0,h),r(1,5),r(.6,2.6))
  }
  return {...deposit(c,'stamp',x,y,a,opacity,.14),beats:1,word:label}
 }

 function typePassage(phrases,x,y,width,count,size,angle,tone,opacity,wear=.045,bold=false){
  const rows=[],pitch=size*(bold?r(.76,.85):r(.90,1.14)),advance=size*.58
  const columns=Math.ceil(width/advance)
  const alphabet=[...new Set(phrases.join(' ')+' ')],cell=Math.ceil(advance)+4
  const ribbon=sheet(cell*alphabet.length,size+6)
  ribbon.font='bold '+size+'px "Courier New",monospace'
  ribbon.fillStyle=tone;ribbon.strokeStyle=tone;ribbon.lineWidth=bold?1.55:.55
  const offsets=new Map()
  alphabet.forEach((ch,index)=>{
   const gx=index*cell
   offsets.set(ch,gx)
   ribbon.fillText(ch,gx+2,size*.83);ribbon.strokeText(ch,gx+2,size*.83)
  })
  let copy='',piIdx=floor(r(0,phrases.length))
  for(let row=0;row<count;row++){
   const offset=(row-(count-1)*.5)*pitch+jitter(bold?.9:1.5)
   const top=y+offset*cos(angle)
   if(top<-60||top>H+60)continue
   while(copy.length<columns){
    copy+=phrases[piIdx]+'   '
    piIdx=(piIdx+1)%phrases.length
   }
   const text=copy.slice(0,columns)
   copy=copy.slice(columns)
   const c=sheet(width,size+6),height=ribbon.canvas.height
   for(let j=0;j<columns;j++){
    const u=Math.round(j*advance)-2,v=Math.round(1+jitter(bold?.55:.75)),sx=offsets.get(text[j])
    if(sx===undefined)continue
    c.globalAlpha=bold?r(.82,1):r(.68,1)
    c.drawImage(ribbon.canvas,sx,0,cell,height,u,v,cell,height)
    if(r()<.11){c.globalAlpha=.38;c.drawImage(ribbon.canvas,sx,0,cell,height,u+1,v+1,cell,height)}
   }
   rows.push({...deposit(c,'type',x-offset*sin(angle)+jitter(bold?2:4),top,angle,opacity,wear),advance,beats:width/W})
  }
  ribbon.canvas.width=0
  return rows
 }

 function markerBar(x,y,w,h,a=0,col=black,opacity=1){
  const c=sheet(w,h+8)
  const edge=(v,reverse)=>Array.from({length:45},(_,i)=>[(w-6)*(reverse?44-i:i)/44+3+jitter(2),v+jitter(1.07)])
  for(let i=0;i<3;i++)fill(c,[...edge(3,false),...edge(h+3,true)],col,.9)
  for(let i=0;i<13;i++){
   const v=pick([r(1,5),r(h+1,h+5)])
   line(c,r(0,w*.2),v,r(w*.8,w),v+jitter(.62),r(.4,1.2),col,.67)
  }
  return {...deposit(c,'marker',x,y,a,opacity,.013),beats:w/W}
 }

 function redactions(force){
  const pitch=pick([25,29,33,36]),marks=[]
  for(let y=4;y<H+pitch/2;y+=pitch){
   let x=r(-65,9)
   while(x<W-18){
    const w=Math.ceil(Math.min(W+35-x,r(315,1190))),h=pitch-4+force*.32
    marks.push(markerBar(x+w/2,y+jitter(.58),w,h,0,black,1))
    x+=w+r(1,14)
   }
  }
  return marks
 }

 // Localized stack of hand-drawn redaction bars concentrated around a focal region (for clusters & diagonals!)
 function redactionCluster(cx,cy,rx,ry,pitch,marks){
  const top=cy-ry,bot=cy+ry
  for(let y=top;y<=bot;y+=pitch){
   const ny=(y-cy)/Math.max(1,ry)
   const span=rx*2*Math.sqrt(Math.max(.18,1-ny*ny*.78))
   const barW=Math.max(130,span*r(.78,1.18))
   const barX=cx+jitter(rx*.24)
   // Split wider bars occasionally with a crisp staggered gap like redacted lines
   if(barW>420&&r()<.45){
    const split=barW*r(.36,.64),gap=r(5,13)
    marks.push(markerBar(barX-barW/2+split/2,y+jitter(.7),split,pitch-4,0,black,1))
    marks.push(markerBar(barX-barW/2+split+gap+(barW-split-gap)/2,y+jitter(.7),barW-split-gap,pitch-4,0,black,1))
   }else{
    marks.push(markerBar(barX,y+jitter(.7),barW,pitch-4,0,black,1))
   }
  }
 }

 // Full-bleed velvety watercolour pigment ground in ANY unified ink family (soot, brick red, indigo, plum)
 function fullBleedWash(stains,pal,opaqueBoost=false){
  // Subtle mottled atmospheric pockets for analogue depth
  stains.push(spill(r(140,460),r(140,420),r(360,480),pal.haze,.58,68))
  stains.push(spill(r(1040,1420),r(520,840),r(360,480),pal.secondary,.66,68))
  // 4x3 full-sheet overlapping pigment pools so there are zero accidental white holes
  const cols=4,rows=3
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=(i+.5)*W/cols+jitter(105),y=(j+.5)*H/rows+jitter(80)
   const deep=(i+j)%2===0
   const op=opaqueBoost?r(.92,.99):(deep?r(.90,.98):r(.83,.94))
   stains.push(spill(x,y,r(440,585),deep?pal.primary:pal.secondary,op,54))
  }
  // Extra rich center body
  stains.push(spill(W*.48+jitter(120),H*.52+jitter(85),r(510,640),pal.primary,opaqueBoost?.97:.95,44))
 }

 // ---------------------------------------------------------------------------
 // 4. CENSORSHIP SURFACE BUILDER (Full-Coverage + Composition-Responsive)
 // ---------------------------------------------------------------------------
 function buildCensorship(plan,flowers,phrases){
  const marks=[],stains=[],{surface,mode,arch,force,mirror,palette,scenic}=plan
  const mx=x=>mirror<0?W-x:x
  const ma=a=>a*mirror

  switch(surface){
   // 1. HORIZONTAL REDACTION BARS (works with ANY bold architecture over paper OR landscape!)
   case 'redaction':{
    marks.push(...redactions(force))
    break
   }

   // 2. FULL-BLEED PIGMENT WASH (soot/espresso, brick red #823730, deep indigo, or dark plum!)
   case 'wash':{
    // Brick red over landscape looks best velvety and rich (New Ref 2)
    fullBleedWash(stains,palette,scenic||mode==='brick')
    if(arch==='enclosure'){
     for(const [x,y] of [[180,150],[768,120],[1350,150],[120,480],[1410,480],[180,820],[768,845],[1350,820]]){
      stains.push(spill(x,y,r(340,440),pick([palette.primary,palette.secondary]),.92,50))
     }
    }else if(arch==='diagonal'){
     for(let i=0;i<4;i++){
      const p=plan.axis.pt((i+.5)/4)
      stains.push(spill(mx(p.x),p.y,r(320,430),i%2?palette.primary:palette.secondary,.93,64))
     }
    }
    // Subtle whisper-faint legal text tucked in one quiet pocket on dark/indigo washes
    if((mode==='dark'||mode==='indigo')&&!scenic&&r()<.65){
     marks.push(...typePassage(phrases,mx(arch==='diagonal'?1040:380),arch==='diagonal'?620:760,640,5,15,ma(jitter(.08)),soot,.24,.07))
    }
    break
   }

   // 3. DENSE FULL-PAGE LEGAL TYPEWRITER SHEET (High-density figure-ground legibility on BOTH paper & landscape!)
   case 'typewall':{
    if(scenic){
     // Over painted landscapes, pair dense multi-pass typography with a dark smoked-indigo undertone
     // so the revealed landscape silhouettes cut out with unmistakable clarity!
     const veilW=mode==='inset-sheet'?1320:W+120
     for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const vx=W/2+(i-1.5)*(veilW/4)+jitter(65),vy=H/2+(j-1)*(H*.3)+jitter(55)
      stains.push(spill(vx,vy,r(320,420),pick([charcoalIndigo,soot]),mode==='inset-sheet'?r(.44,.56):r(.52,.64),44))
     }
    }
    if(mode==='inset-sheet'){
     // Dense multi-layered condensed legal block spanning ~82% of the landscape so edges breathe (New Ref 6!)
     const cx=W*.47+jitter(55),cy=H*.46+jitter(35),w=r(1240,1400)
     marks.push(...typePassage(phrases,cx,cy,w,pick([44,48]),pick([18,20]),jitter(.01),black,.99,.015,true))
     marks.push(...typePassage(phrases,cx+jitter(42),cy+jitter(28),w*.95,pick([40,44]),pick([17,19]),jitter(.018),soot,.92,.025,true))
     marks.push(...typePassage(phrases,cx-jitter(38),cy-jitter(24),w*.88,pick([32,36]),pick([15,17]),jitter(.024),black,.76,.03,true))
    }else{
     // Edge-to-edge dense multi-pass typewriter wall (New Ref 8 — high silhouette contrast on paper & landscape!)
     const size=pick([17,19,21]),rows=Math.ceil(H/(size*.74))+8
     marks.push(...typePassage(phrases,W/2,H/2,W+56,rows,size,0,black,.99,.014,true))
     marks.push(...typePassage(phrases,W/2+jitter(65),H/2+size*.36,W+48,rows,size-1,jitter(.012),soot,scenic?.94:.82,.022,true))
     if(scenic||force>=1){
      marks.push(...typePassage(phrases,W/2+jitter(90),H/2+jitter(50),W*.96,floor(rows*.78),size-2,jitter(.02),black,scenic?.86:.64,.03,true))
     }
    }
    break
   }

   // 4. DENSE REPEATING STAMP WALL (High-contrast archival earth on paper; carbon + subtle dark veil over landscape!)
   case 'stampwall':{
    const word=pick(['PROHIBITED','DENIED','RESTRICTED','BANNED'])
    if(mode==='archival'){
     // Tighter, richer hand-stamped archival earth rows on clean cream paper (New Ref 5!)
     const w=r(280,340),stepY=w*.205,stepX=w*.85
     for(let y=12;y<H+45;y+=stepY){
      for(let x=r(-w*.3,w*.25);x<W+w*.35;x+=stepX){
       const col=pick(palette.stamps)
       marks.push(stampMark(x+jitter(15),y+jitter(12),w*r(.9,1.15),jitter(.075),col,r(.86,1),word,false))
      }
     }
    }else{
     // Bold carbon-black mechanical brickwork stamp grid (New Ref 7!)
     // Over painted landscapes, add a soft charcoal undertone so the revealed landscape silhouette pops cleanly!
     if(scenic){
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
       stains.push(spill((i+.5)*W/4+jitter(70),(j+.5)*H/3+jitter(60),r(340,440),charcoalIndigo,.52,42))
      }
     }
     const vertical=r()<.18
     const w=pick([240,268,296]),h=w*(word.length>7?.242:.284)
     const across=vertical?H:W,down=vertical?W:H
     for(let b=-h*.12;b<down+h*.6;b+=h*1.01){
      for(let u=r(-w*.45,0);u<across+w*.45;u+=w*.98){
       const x=(vertical?b:u)+jitter(1.5),y=(vertical?u:b)+jitter(1.5)
       marks.push(stampMark(x,y,w,vertical?pi/2:0,black,.99,word,true))
      }
     }
    }
    break
   }

   // 5. VEILED PIGMENT + LEGAL TYPE HYBRID (Ref 9 Landscape Windows & Ref 11 Landscape Enclosure!)
   case 'veiled':{
    if(arch==='enclosure'&&scenic){
     // Perimeter indigo/brown veil + dense typography across the framed landscape center (Ref 11)
     for(const [x,y] of [[155,135],[520,105],[1015,105],[1385,135],[110,490],[1425,490],[155,840],[520,860],[1015,860],[1385,840]]){
      stains.push(spill(x,y,r(285,375),pick([deepIndigo,brown]),r(.58,.72),48))
     }
     for(let j=0;j<5+force;j++){
      marks.push(...typePassage(phrases,W*.5+jitter(260),90+j*(H-160)/(4+force)+jitter(35),r(1100,1520),pick([8,10,12]),pick([16,18,20]),jitter(.03),pick([soot,brown,palette.type]),r(.72,.9),.055))
     }
    }else{
     // Full-canvas indigo & warm brown veil + dense legal text + sharp central statute line (Ref 9)
     for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=(i+.5)*W/4+jitter(95),y=(j+.5)*H/3+jitter(85)
      stains.push(spill(x,y,r(345,480),pick([deepIndigo,deepIndigo,indigo,brown]),r(.78,.92),62))
     }
     for(const p of flowers){
      stains.push(spill(p.x+jitter(35),clamp(p.y+190,170,H-95),r(295,385),deepIndigo,.88,52))
     }
     for(let j=0;j<5;j++){
      marks.push(...typePassage(phrases,W*.5+jitter(250),110+j*190+jitter(40),r(1100,1520),pick([9,11,13]),pick([15,17,19]),jitter(.04),pick([soot,charcoalIndigo]),r(.58,.82),.055))
     }
     marks.push(...typePassage(phrases,W*.54,H*.43+jitter(45),1180,2,21,jitter(.012),soot,.92,.035))
    }
    break
   }

   // 6. LOCALIZED DIAGONAL FLOW (Design principle: diagonal sweep + generous quiet corners — in stamps, redaction, or condensed type!)
   case 'diagonal':{
    const {pt,dirAngle}=plan.axis
    if(mode==='diagonal-redaction'){
     // Stepped dense horizontal redaction bars sweeping along the diagonal axis, keeping quiet corners open!
     const pitch=pick([24,28,31])
     for(let y=55;y<H-35;y+=pitch){
      const t=clamp((865-y)/(865-155),.02,.98)
      const c=pt(t),cx=mx(c.x)+jitter(42)
      const bandW=r(420,660)*(1-.18*Math.abs(2*t-1))
      marks.push(markerBar(cx,y+jitter(.7),bandW,pitch-4,0,black,1))
     }
    }else if(mode==='diagonal-type'){
     // Condensed dense legal typography + smoky ink wash hugging the diagonal sweep
     for(let i=0;i<5;i++){
      const t=.12+i*.19,c=pt(t)
      stains.push(spill(mx(c.x)+jitter(45),c.y+jitter(40),r(210,295),i%2?soot:brown,r(.68,.84),66))
     }
     for(let i=0;i<4;i++){
      const t=.16+i*.22,c=pt(t)
      marks.push(...typePassage(phrases,mx(c.x)+jitter(40),c.y+jitter(30),r(580,820),pick([12,15]),pick([15,17]),jitter(.04),soot,.94,.03,true))
     }
    }else{
     // Classic warm diagonal: smoky brown wash + brick-red/brown rubber stamps along the diagonal (Ref 4!)
     for(let i=0;i<6;i++){
      const t=.08+i*.168,c=pt(t)
      stains.push(spill(mx(c.x)+jitter(52),c.y+jitter(48),r(225,315),pick(palette.wash),r(.44,.68),72))
     }
     const stampCount=7+force
     for(let i=0;i<stampCount;i++){
      const t=.12+(i+r(.08,.92))/stampCount*.78,c=pt(t)
      const along=dirAngle-pi/2
      const tilt=i===stampCount-1?along+r(.85,1.25):along+jitter(.34)
      marks.push(stampMark(mx(c.x)+jitter(88),c.y+jitter(72),r(460,720),ma(tilt),i%3===0?brown:red,r(.76,.94)))
     }
    }
    break
   }

   // 7. ASYMMETRICAL CLUSTERS (Design principle: dominant mass + supporting echo + negative space — in stamps, redaction, or condensed type!)
   case 'clusters':{
    const {dom,sup}=plan.clusters
    const dx=mx(dom.x),sx=mx(sup.x)
    if(mode==='cluster-redaction'){
     // Dominant dense block of black redaction bars + smaller supporting redaction stack, crisp quiet cream paper between!
     const pitch=pick([24,28,31])
     redactionCluster(dx,dom.y,dom.rx*1.12,dom.ry*1.08,pitch,marks)
     redactionCluster(sx,sup.y,sup.rx*1.12,sup.ry*1.08,pitch,marks)
     // Subtle faint legal text whispering behind the negative space
     marks.push(...typePassage(phrases,mx(860),180,580,5,14,jitter(.02),wood,.20,.06))
    }else if(mode==='cluster-type'){
     // Dominant dense condensed legal-text mass + dark ink pool, echoed by a smaller condensed legal-text cluster!
     stains.push(spill(dx-25,dom.y+20,r(275,345),soot,.82,74))
     stains.push(spill(dx+95,dom.y-45,r(225,290),brown,.74,64))
     marks.push(...typePassage(phrases,dx,dom.y,r(640,780),pick([24,28]),pick([16,18]),jitter(.03),black,.96,.025,true))
     marks.push(...typePassage(phrases,dx+jitter(65),dom.y+jitter(45),r(520,660),pick([18,22]),pick([14,16]),jitter(.05),soot,.86,.035,true))
     // Smaller supporting condensed-type cluster echoing the exact same dark material
     stains.push(spill(sx-15,sup.y+12,r(155,205),brown,.68,52))
     marks.push(...typePassage(phrases,sx,sup.y,r(360,460),pick([12,15]),pick([14,16]),jitter(.03),black,.92,.03,true))
     marks.push(...typePassage(phrases,sx+jitter(35),sup.y+jitter(25),r(310,400),pick([9,11]),pick([13,15]),jitter(.05),soot,.78,.04,true))
    }else{
     // Classic warm asymmetrical clusters: plum/red/brown ink wash + overlapping rubber stamps (Ref 5!)
     marks.push(...typePassage(phrases,mx(1050),130,680,6,15,jitter(.03),wood,.24,.06))
     marks.push(...typePassage(phrases,mx(740),315,520,5,14,jitter(.03),wood,.21,.06))
     stains.push(spill(dx-40*mirror,dom.y+35,r(310,385),plum,.62,80))
     stains.push(spill(dx+55*mirror,dom.y-35,r(275,350),red,.54,70))
     stains.push(spill(dx-135*mirror,dom.y+120,r(215,285),wood,.48,68))
     const domCount=11+force
     for(let i=0;i<domCount;i++){
      const a=r(0,2*pi),rad=Math.sqrt(r())
      const px=dx+cos(a)*dom.rx*rad*.88,py=dom.y+sin(a)*dom.ry*rad*.88
      marks.push(stampMark(px,py,i<4?r(490,680):r(310,490),jitter(.68),pick(palette.stamps),r(.72,.94)))
     }
     stains.push(spill(sx-35*mirror,sup.y+30,r(175,225),wood,.52,58))
     stains.push(spill(sx+10*mirror,sup.y-8,r(155,205),plum,.46,52))
     const supCount=4+(force>=2?1:0)
     for(let i=0;i<supCount;i++){
      const px=sx+jitter(sup.rx*.58),py=sup.y+(i-(supCount-1)/2)*48+jitter(20)
      marks.push(stampMark(px,py,r(295,465),jitter(.42),pick(palette.stamps),r(.72,.92)))
     }
    }
    break
   }

   // 8. FOCAL INK CLOUD + RADIATING LEGAL TYPE (Localized — envelops monumental/macro focal flower, Ref 10!)
   case 'cloud':{
    const fx=plan.focus.x,fy=plan.focus.y,headY=plan.focus.headY
    const inkCol=mode==='indigo-cloud'?deepIndigo:(mode==='warm-cloud'?brown:soot)
    const inkMid=mode==='indigo-cloud'?indigo:(mode==='warm-cloud'?wood:brown)
    stains.push(spill(fx+jitter(35),headY+25,r(315,385),inkCol,.94,82))
    stains.push(spill(fx-15,fy+35,r(385,465),inkCol,.95,86))
    stains.push(spill(fx-175,fy+140,r(305,380),inkCol,.88,76))
    stains.push(spill(fx+175,fy-35,r(290,365),inkMid,.82,72))
    stains.push(spill(fx+55,fy+215,r(285,355),inkCol,.86,68))
    marks.push(...typePassage(phrases,fx,fy+10,r(1140,1420),pick([24,28,32]),pick([16,18,20]),jitter(.045),inkCol,.82,.05))
    marks.push(...typePassage(phrases,fx+jitter(130),headY+45,r(1020,1320),pick([12,15]),pick([14,16]),jitter(.06),inkMid,.66,.06))
    marks.push(...typePassage(phrases,fx-jitter(120),fy+210,r(1040,1340),pick([10,13]),pick([15,17]),jitter(.05),inkCol,.76,.05))
    break
   }

   // 9. HORIZON-SPLIT CENSORED MEADOW (Localized — translucent upper type + deep foreground indigo pool, Ref 8!)
   case 'meadow':{
    marks.push(...typePassage(phrases,W*.48+jitter(120),plan.horizon*.72,r(1040,1380),pick([9,11]),pick([16,18]),jitter(.025),palette.type,.56,.055))
    marks.push(...typePassage(phrases,W*.38+jitter(140),plan.horizon*1.32,r(1120,1480),pick([10,12]),pick([15,17]),jitter(.04),palette.type,.62,.055))
    marks.push(...typePassage(phrases,W*.82,plan.horizon*.92,620,6,21,jitter(.015),indigo,.62,.04))
    for(let i=0;i<5;i++){
     const x=110+i*330+jitter(75),y=r(675,865)
     stains.push(spill(x,y,r(305,425),i%2?charcoalIndigo:deepIndigo,r(.84,.95),70))
    }
    for(let i=0;i<3;i++){
     stains.push(spill(260+i*490+jitter(95),r(565,645),r(210,295),indigo,r(.52,.72),64))
    }
    marks.push(...typePassage(phrases,W*.48,795,1260,7,16,jitter(.02),soot,.34,.06))
    break
   }
  }

  const visible=marks.filter(m=>m.y-m.image.height/2<H+60&&m.y+m.image.height/2>-60&&m.x-m.image.width/2<W+60&&m.x+m.image.width/2>-60)
  return {marks:[...visible,...stains]}
 }

 // ---------------------------------------------------------------------------
 // 5. TEXAS BLUEBONNET LANDSCAPE (scenic grounds only — clean cotton paper otherwise!)
 // ---------------------------------------------------------------------------
 function countryside(plan){
  const {scenic,horizon,pathMode,mirror,offset}=plan
  const c=sheet(),v=sheet()
  if(!scenic){
   return {scenic:false,horizon,sky:print(c,.01).image,field:print(v,.01).image}
  }
  const phase=r(0,6),sky=pick([mist,dust,lavender]),grass=pick([brass,straw,sage])
  const roll=(x,t)=>horizon+(H-horizon)*t+(sin(x/237+phase+t*4)*36+sin(x/98+t*5)*12)*(1-t)
  const path=t=>W/2+mirror*(offset-18+144*sin(t*5.4))
  const gap=t=>pathMode?14+310*t*t:0

  function dab(g,x,y,w,h,col,a,tilt=0){
   fill(g,[[x-w,y-tilt],[x-w*.44,y-h-tilt*.4],[x+w*.58,y-h*r(.4,1.24)+tilt*.58],
    [x+w,y+tilt],[x+w*.39,y+h+tilt*.39],[x-w*.72,y+h*r(.25,1)-tilt*.72]],col,a)
  }
  function cloud(g,x,y,w,h,col,a){
   for(let i=0;i<5;i++){
    const pts=Array.from({length:14},(_,j)=>[x+w*cos(j*pi/7)*r(.61,1),y+h*sin(j*pi/7)*r(.6,1)])
    fill(g,deform(pts,3,.126),col,a)
   }
  }

  cloud(c,730,50,1760,horizon*1.23,sky,.156)
  for(let j=0;j<58;j++){
   const x=r(0,W),y=r(0,horizon),w=r(74,478)
   cloud(c,x,y,w,r(12,84),pick([paper,cream,sky,rose,'#fff8e4']),r(.011,.054))
   for(let i=0;i<36;i++)dab(c,x+jitter(w),y+jitter(45),r(4,95),r(1,9),paper,r(.02,.095),jitter(4))
  }
  for(let j=0;j<8;j++){
   const t=[-.19,-.093,-.045,0,.12,.29,.5,.72][j]
   const points=[]
   for(let x=-80;x<W+90;x+=24)points.push([x,roll(x,t)+sin(x/162+j)*22+jitter(4)])
   const col=[dust,violet,spruce,sage,grass,straw,grass,clay][j]
   for(let k=0;k<4;k++)fill(c,[...deform(points,2,.087).slice(0,-3),[W+100,H+120],[-100,H+120]],col,.09+j*.008)
   for(let i=0;i<250;i++){
    const [x,y]=pick(points)
    dab(c,x+jitter(26),y+r(0,95),r(5,89),r(1,9),pick([paper,moss,col]),r(.026,.116),jitter(6))
   }
  }
  if(pathMode){
   const bank=s=>Array.from({length:120},(_,i)=>{
    const t=i/115
    return [path(t)+s*gap(t)+jitter(6),horizon+(H-horizon)*t]
   })
   for(let i=0;i<5;i++)fill(c,[...bank(-1),...bank(1).reverse()],pick([paper,cream,straw]),.24)
   for(let i=0;i<1950;i++){
    const t=r(),x=path(t)+gap(t)*jitter(1.07),y=horizon+t*(H-horizon)
    dab(v,x,y,r(1,22)*(.24+t),r(.6,3),pick([clay,straw,wood,cream,paper]),r(.038,.21),jitter(1.5))
    if(i%3===0){
     const u=path(t)+sign()*gap(t)*r(.86,1.17)
     line(v,u,y,u+jitter(18)*t,y-r(4,59)*t,r(.4,1.7),pick([moss,straw,wood]),r(.24,.64))
    }
   }
  }
  function tree(x,y,h,a){
   cloud(v,x+h*.38,y,h*.91,h*.076,wood,a*.056)
   function branch(u,b,l,angle,n){
    const X=u+sin(angle)*l,Y=b-cos(angle)*l
    line(v,u,b,X,Y,l*.09,brown,a*.75)
    line(v,u+1,b,X+1,Y,l*.035,clay,a*.83)
    if(n){
     for(const s of [-1,1])branch(X,Y,l*r(.58,.83),angle+s*r(.14,.74),n-1)
    }else{
     const w=h*r(.118,.24)
     cloud(v,X,Y,w,w*.76,moss,a*.094)
     for(let k=0;k<104;k++){
      const theta=r(0,2*pi),radius=Math.sqrt(r())*w
      const col=pick([moss,moss,spruce,wood,sage,sin(theta)<0?straw:brown])
      dab(v,X+cos(theta)*radius,Y+sin(theta)*radius*.71,r(1,4)+h*.012,r(1,4)+h*.008,col,a*r(.16,.73),jitter(h*.019))
     }
    }
   }
   branch(x,y,h*.38,jitter(.26),h>95?4:2)
  }
  for(let i=0;i<100;i++){
   const x=r(0,W)
   tree(x,roll(x,.014),r(12,59),r(.26,.48))
  }
  const grove=pick([240,1220])
  for(let i=0;i<9;i++){
   const x=grove+jitter(224)
   tree(x,roll(x,.118),r(88,225),r(.56,.88))
  }
  for(let i=0;i<320;i++){
   const t=r(),x=r(0,W),y=roll(x,t),w=r(15,125)
   if(pathMode&&Math.abs(x-path(t))<gap(t))continue
   const col=pick([moss,clay,grass,sage,straw,spruce,cream])
   cloud(v,x,y,w,r(4,24),col,r(.019,.061))
   const flowers=r()<.19,petal=pick([dust,indigo,blue,rose,paper,red])
   for(let j=0;j<65;j++){
    const u=x+jitter(w),b=y+jitter(12+t*44),z=(b-horizon)/(H-horizon)
    if(pathMode&&Math.abs(u-path(z))<gap(z)*r(.87,1.08))continue
    const h=r(3,12)+t*t*r(8,115),X=u+h*(.23*sin(x/83)+jitter(.48)),Y=b-h
    const pigment=pick([moss,wood,sage,grass,cream,brass])
    line(v,u,b,X,Y,r(.45,1.61),pigment,.24+t*.39)
    if(t>.32)dab(v,(u+X)/2,b-h*.56,h*.082,h*.037,pigment,.54,jitter(h*.13))
    if(flowers&&j%3===0){
     for(let k=0;k<5;k++)dab(v,X+jitter(2+t*5),Y+jitter(1+t*6),r(1,3)+t*2,1+t*2,petal,r(.29,.72),jitter(2))
    }else if(j%4===0)line(v,X,Y,X+(X-u)*.26,Y-h*.22,r(1,3),straw,.8)
   }
  }
  const spikes=Array.from({length:18},(_,i)=>{
   const g=sheet(36,100),tone=pick([indigo,blue,blue,dust,violet])
   line(g,18,13,16,99,2,moss,.87)
   for(let j=0;j<7;j++){
    const y=58-j*8,w=13-j*1.43
    for(const s of [-1,1]){
     dab(g,18+s*w*.58,y+jitter(2),w*.68,6,j>5?mist:tone,.94,-s*3)
     dab(g,18+s*w*.49,y+3,w*.67,4,j>5?cream:indigo,.67,s*1.6)
     if(i>4)dab(g,18+s*w*.54,y-3,2.1,1.9,paper,.85)
    }
   }
   for(const s of [-1,1])dab(g,17+s*6,79+jitter(8),7,3,pick([moss,spruce]),.75,-s*6)
   return g.canvas
  })
  const abundance=96
  for(let j=0;j<abundance;j++){
   const x=r(0,W),t=r(.025,.98),y=roll(x,t),width=r(52,195),depth=10+t*49
   if(pathMode&&Math.abs(x-path(t))<gap(t)+width*.46)continue
   cloud(v,x,y,width,depth,pick([dust,violet,indigo]),.069+t*.06)
   for(let n=0;n<54;n++){
    const u=x+jitter(width),b=y+jitter(depth)*Math.sqrt(1-((u-x)/width)**2),z=(b-horizon)/(H-horizon)
    if(pathMode&&Math.abs(u-path(z))<gap(z))continue
    const h=(12+85*t*t)*r(.54,1.27)
    v.save();v.translate(u,b);v.rotate(.21*sin(x/124)+jitter(.26))
    v.globalAlpha=r(.49,.79)+t*.2
    v.drawImage(spikes[floor(r(0,6))+6*floor(3*t)],-h*.18,-h*.68,h*.36,h)
    v.restore()
   }
  }
  for(const spike of spikes)spike.width=0
  cloud(v,W/2,horizon-29,1320,104,paper,.057)
  return {scenic:true,horizon,sky:print(c,.018).image,field:print(v,.037).image}
 }

 // Delicate ink-resist edge variation along each mask contour without eroding interior opacity.
 function press(mask,scale){
  const {width:w,height:h,data:d}=mask,alpha=new Uint8Array(w*h)
  for(let i=0;i<alpha.length;i++)alpha[i]=d[i*4+3]
  const phase=r(0,6),reach=scale>530?2:1
  for(let y=reach;y<h-reach;y++)for(let x=reach;x<w-reach;x++){
   const i=y*w+x,a=alpha[i]
   if(!a)continue
   const outside=Math.min(alpha[i-reach],alpha[i+reach],alpha[i-w*reach],alpha[i+w*reach])
   if(outside>32)continue
   const wet=.33*sin(x*.079+phase)+.32*cos(y*.102)+.16*sin((x+y)*.39)
   if(wet>.19)d[i*4+3]=a*(1-(wet-.19)*.45*tooth[i%tooth.length])
  }
 }

 self.onmessage=({data:{seed,phrases,tool}})=>{
  state=seed
  // Unpack 4 independent shuffle-bag axes:
  // surfaceIdx (0..8), archIdx (0..7), groundBit (0..1), force (0..3)
  const surfaceIdx=seed%9
  const archIdx=floor(seed/9)%8
  const groundBit=floor(seed/72)%2
  const force=floor(seed/144)%4
  const plan=planComposition(surfaceIdx,archIdx,groundBit,force,tool)
  const pureBluebonnet=tool==='bluebonnet'
  const base=stock(plan.warmStock)
  const flowers=plan.flowers.map((p,i)=>specimen(p,!pureBluebonnet&&plan.scenic&&i<plan.flowers.length-1&&r()<.12))
  const {scenic,sky,field}=countryside(plan)
  for(const p of flowers)press(p.mask,p.h)
  const {marks}=pureBluebonnet?{marks:[]}:buildCensorship(plan,flowers,phrases)
  const pace=r(.84,1.22),lift=pick(['across','reverse','scatter','together'])
  const order=flowers.map((p,i)=>({i,key:lift==='across'?p.x:lift==='reverse'?-i:r()})).sort((a,b)=>a.key-b.key).map(o=>o.i)
  self.postMessage(
   {base,sky,field,scenic,pureBluebonnet,story:plan.story,flowers,marks,force,kind:plan.kind,
    f:plan.archIdx,surface:plan.surface,mode:plan.mode,palette:plan.palette.name,pace,lift,order},
   [base,sky,field,...flowers.flatMap(p=>[p.image,p.mask]),...marks.map(m=>m.image)].map(img=>img.data.buffer)
  )
 }
}
