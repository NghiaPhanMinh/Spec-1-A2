// A notebook illustration owns its canvas, drawing control and current drawing job.
function notebookIllustration(host,studio,{seed=35,duration=16500}={}){
 const W=1536,H=960;
 const families=['The Weight of Paper','The Endless Corridor','The Divided Landscape','The Empty Chamber','The Long Shadow'];
 const describe=n=>'The Architecture of Permission. '+families[n%families.length]+'. A woman-shaped opening reveals the sheet beneath the painted landscape.';
 const section=document.createElement('div');
 section.className='field-illustration';
 section.innerHTML=`<canvas width="1536" height="960" role="img" aria-label="The Architecture of Permission" aria-hidden="true"></canvas>
 <button type="button" aria-label="Grab your pencil to draw The Architecture of Permission">
  <i class="fountain-pen" hidden aria-hidden="true"><b></b><em></em><span></span></i>
  <i class="journal-pencil" aria-hidden="true"><b></b><em></em><span></span></i>
  <span class="draw-note">Grab your pencil</span>
 </button>`;
 host.append(section);
 const canvas=section.firstChild,pen=section.lastChild,view=canvas.getContext('2d',{willReadFrequently:true});
 let frame,raf,worker,active=false,closed=false;
 const url=URL.createObjectURL(new Blob(['(',studio.toString(),')()'],{type:'text/javascript'}));
 const backing=host.parentNode.querySelector('.background');
 function uncut(){backing.style.removeProperty('mask');backing.style.removeProperty('mask-composite')}
 // The same contour cuts both the watercolor and the physical notebook sheet.
 function cutPaper([x,y,s]){
  const outline=new Path2D('M-4 -134 Q5 -138 9 -130 L10 -125 13 -121 10 -120 9 -115 4 -114 4 -109 Q14 -107 15 -99 L16 -83 21 -69 Q23 -61 18 -63 L12 -76 9 -86 10 -74 Q16 -63 17 -54 L24 -31 13 -29 10 -11 10 -6 17 -3 17 0 5 0 3 -11 2 -29 -4 -29 -10 -10 -10 -6 -4 -3 -4 0 -16 0 -16 -6 -13 -29 -23 -32 Q-19 -57 -11 -72 L-10 -83 -15 -63 Q-15 -55 -19 -58 L-20 -68 -17 -92 Q-17 -105 -7 -109 L-7 -114 Q-14 -117 -13 -124 Q-20 -132 -11 -134 L-9 -132 Z')
  const shape=new Path2D()
  shape.addPath(outline,new DOMMatrix().translate(x,y).scale(s))
  const stencil=document.createElement('canvas')
  stencil.width=W;stencil.height=H
  stencil.getContext('2d').fill(shape)
  const hole='linear-gradient(black,black), url("'+stencil.toDataURL()+'") center bottom / 100% auto no-repeat'
  let opened=false
  return progress=>{
   view.save()
   view.strokeStyle='#493023';view.lineWidth=1.45
   view.setLineDash([520*s*progress,1000]);view.stroke(shape)
   if(progress>=1){
    if(!opened){backing.style.mask=hole;backing.style.maskComposite='exclude';opened=true}
    view.setLineDash([]);view.strokeStyle='#fff4d9';view.lineWidth=4;view.stroke(shape)
    view.globalCompositeOperation='destination-out';view.fill(shape)
    view.globalCompositeOperation='source-over';view.clip(shape)
    const surround=new Path2D();surround.rect(0,0,W,H);surround.addPath(shape)
    view.shadowColor='#2a120cd9';view.shadowBlur=5;view.shadowOffsetX=3;view.shadowOffsetY=4
    view.fill(surround,'evenodd')
   }
   view.restore()
  }
 }
 function start(n,animate){
  if(active||closed)return;
  active=true;
  section.classList.add('drawing-started');
  pen.setAttribute('aria-disabled','true');
  canvas.removeAttribute('aria-hidden');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const begin=performance.now();
  // A quick initial message contains only perspective and arch geometry.
  // Draw those lines immediately while the worker mixes the pigment.
  let intro,preview,guideEnd=begin;
  if(animate){
   preview=document.createElement('canvas');
   preview.width=W;preview.height=H;
   preview.getContext('2d').drawImage(canvas,0,0)
  }
  worker=new Worker(url);
  worker.onmessage=({data})=>{
   if(data.guides){
    uncut();
    const guides=data.guides;
    const draw=now=>{
     const t=Math.min(1,(now-begin)/(duration*.18));
     view.clearRect(0,0,W,H);
     if(t<.37){view.globalAlpha=1-t/.37;view.drawImage(preview,0,0)}
     view.strokeStyle='#544131';view.lineWidth=1.25;view.globalAlpha=.43;
     for(let j=0;j<guides.length;j++){
      const q=guides[j],progress=Math.min(1,(t-j/guides.length*.85)/.15);
      if(progress<=0)break;
      view.beginPath();
      for(let k=0;k<=progress*80;k++){
       let f=k/80*(q.length/2-1),i=Math.min(q.length-4,Math.floor(f)*2);
       let u=q[i]+(q[i+2]-q[i])*(f-i/2),v=q[i+1]+(q[i+3]-q[i+1])*(f-i/2);
       let strength=Math.min(1,v/260);
       if(v<80)view.moveTo(u,v);
       else view.lineTo(u+.74*Math.sin(k*5+j)*strength,v+.82*Math.sin(k*3+j)*strength)
      }
      view.stroke()
     }
     view.globalAlpha=1;
     if(t<1)raf=requestAnimationFrame(draw)
    };
    guideEnd=begin+duration*.18;
    raf=requestAnimationFrame(draw);
    return
   }
   worker.terminate();
   if(closed)return;
   const {plates,strokes,paper,flow,cut}=data;
   const carve=cutPaper(cut);
   const layer=(w=W,h=H)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})
   };
   let pencil=layer(),mask=layer(),buffer=layer(),pool=layer(W/4,H/4);
   const alpha=mask.createImageData(W,H),wet=pool.createImageData(W/4,H/4);
   for(let i=0;i<paper.length;i++)alpha.data[4*i+3]=paper[i];
   mask.putImageData(alpha,0,0);
   const clamp=t=>Math.max(0,Math.min(1,t));
   let count=0;
   function sketch(to){
    pencil.strokeStyle='#473930';pencil.lineCap='round';
    for(;count<to;count++){
     const q=strokes[count];
     pencil.globalAlpha=q[0];pencil.lineWidth=q[1];pencil.beginPath();
     for(let i=2;i<q.length;i+=2)pencil.lineTo(q[i],q[i+1]);
     pencil.stroke()
    }
   }
   // Each deposit has its own pencil range and wet leading edge. Keep
   // finished marks on a separate sheet so they never have to fade away.
   const painted=layer()
   // Budget time from the size and line count of each generated element.
   // Pencil leads the brush; the next drawing starts as this wash settles.
   let settled=0,total=0,previousEnd=0
   for(const p of plates){
    p.from=previousEnd
    p.start=total
    const area=p.image.width*p.image.height/(W*H)
    p.span=.42+.64*Math.sqrt(area)+Math.min(1.2,Math.sqrt((p.end-p.from)/270))
    previousEnd=p.end
    total+=p.span
   }
   const score=total+.55*plates.at(-1).span
   function spread({image,x,y,direction},progress){
    const {width:w,height:h}=image
    const across=direction==='left'||direction==='right'
    const reverse=direction==='up'||direction==='left'
    for(let row=0,k=0;row<H/4;row++)for(let col=0;col<W/4;col++,k++){
     let axis=across?(col*4-x)/w:(row*4-y)/h
     let cross=across?row:col
     const brush=.06*Math.sin(cross*.24)+.035*Math.sin(cross*.61)
     const edge=.69*(reverse?1-axis:axis)+.31*flow[k]+brush
     wet.data[k*4+3]=255*clamp((progress*1.46-.16-edge)/(calm?.28:.13))
    }
    pool.putImageData(wet,0,0)
    buffer.globalCompositeOperation='copy';buffer.drawImage(image,x,y)
    buffer.globalCompositeOperation='destination-in';buffer.drawImage(pool.canvas,0,0,W,H)
    view.drawImage(buffer.canvas,0,0)
   }
   const startTime=Math.max(guideEnd,performance.now());
   const length=Math.max(duration*.72,duration-(startTime-begin));
   let previous=-100;
   function paint(now){
    if(closed)return;
    if(now<guideEnd){frame=requestAnimationFrame(paint);return}
    if(animate&&!intro){cancelAnimationFrame(raf);intro=layer();intro.drawImage(canvas,0,0);preview=null}
    const t=animate?clamp((now-startTime)/length):1;
    if(t<1&&now-previous<32){frame=requestAnimationFrame(paint);return}
    previous=now;
    if(animate&&typeof paperSounds!=='undefined')paperSounds.hold('pencil-short',t<.89)   // the pencil on the paper, while it draws
    const time=t*score/.89
    for(const p of plates){
     const local=(time-p.start)/p.span
     if(local<0)break
     sketch(p.from+Math.floor((p.end-p.from)*clamp(local/.83)))
    }
    while(settled<plates.length){
     let p=plates[settled]
     if(time<p.start+1.55*p.span)break
     painted.drawImage(p.image,p.x,p.y)
     settled++
    }
    view.clearRect(0,0,W,H)
    view.drawImage(painted.canvas,0,0)
    for(let i=settled;i<plates.length;i++){
     const p=plates[i],wetTime=((time-p.start)/p.span-.25)/1.30
     if(wetTime>0)spread(p,wetTime)
    }

    if(animate&&t<.89){
     view.globalAlpha=clamp(1-t/.89);view.drawImage(intro.canvas,0,0)
    }
    buffer.globalCompositeOperation='copy';buffer.drawImage(pencil.canvas,0,0);
    buffer.globalCompositeOperation='destination-in';buffer.drawImage(mask.canvas,0,0);
    view.globalAlpha=1-.52*clamp((t-.36)/.64);view.drawImage(buffer.canvas,0,0);view.globalAlpha=1;
    if(t>.89)carve(clamp((t-.89)/.10));
    if(t<1){frame=requestAnimationFrame(paint);return}
    for(const plate of plates)plate.image.close();
    worker=null;
    canvas.setAttribute('aria-label',describe(n))
    section.dataset.family=families[n%families.length]
    active=false;seed=n;section.dataset.seed=n;pen.removeAttribute('aria-disabled')
   }
   frame=requestAnimationFrame(paint)
  };
  worker.onerror=e=>{console.error(e.message,e.lineno);active=false;pen.removeAttribute('aria-disabled');worker.terminate()};
  worker.postMessage({seed:n,animate})
 }
 // Keep the standalone seed-to-family mapping and visit all five before repeating.
 pen.onclick=()=>{
  if(active||closed)return
  const count=families.length
  const roll=crypto.getRandomValues(new Uint32Array(1))[0]
  const family=section.dataset.seed?(seed+1)%count:seed%count
  start(family+count*(roll%Math.floor(4294967296/count)),true)
 }
 return ()=>{closed=true;uncut();worker?.terminate();cancelAnimationFrame(raf);cancelAnimationFrame(frame);URL.revokeObjectURL(url);section.remove()}
}
