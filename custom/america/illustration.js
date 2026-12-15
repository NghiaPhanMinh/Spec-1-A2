// A notebook illustration owns only its canvas, pen and current drawing job.
function notebookIllustration(host,studio,{seed=35,duration=10000}={}){
 const W=1536,H=960;
 const section=document.createElement('div');
 section.className='field-illustration';
 section.innerHTML='<canvas width="1536" height="960" role="img" aria-label="The Architecture of Permission. A woman stands between two approaches to a courthouse. Falling papers build a barrier across one arch."></canvas><button type="button" aria-label="Draw a new variation of The Architecture of Permission"><i><b></b><em></em><span></span></i></button>';
 host.append(section);
 const canvas=section.firstChild,pen=section.lastChild,view=canvas.getContext('2d');
 let frame,raf,worker,observer,active=false,closed=false;
 const url=URL.createObjectURL(new Blob(['(',studio.toString(),')()'],{type:'text/javascript'}));
 const edge=tornEdge(section,3);
 function start(n,animate){
  if(active||closed)return;
  active=true;
  pen.setAttribute('aria-disabled','true');
  animate=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    const guides=data.guides;
    const draw=now=>{
     const t=Math.min(1,(now-begin)/(duration*.24));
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
    guideEnd=begin+duration*.24;
    raf=requestAnimationFrame(draw);
    return
   }
   worker.terminate();
   if(closed)return;
   const {plates,strokes,paper,flow}=data;
   const layer=(w=W,h=H)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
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
   // Spread each successive deposit in separate pools. Leave graphite visible.
   function spread(image,t,pass){
    if(t<=0)return;
    if(t>=1){view.drawImage(image,0,0);return}
    for(let i=0;i<flow.length;i++){
     let f=flow[pass===1?flow.length-i-1:i];
     wet.data[i*4+3]=255*clamp((t*1.64-.63*clamp(pass===2?1-f:f))*1.03)
    }
    pool.putImageData(wet,0,0);
    buffer.globalCompositeOperation='copy';buffer.drawImage(image,0,0);
    buffer.globalCompositeOperation='destination-in';buffer.drawImage(pool.canvas,0,0,W,H);
    view.drawImage(buffer.canvas,0,0)
   }
   const startTime=Math.max(guideEnd,performance.now());
   const length=Math.max(duration*.62,duration-(startTime-begin));
   let previous=-100;
   function paint(now){
    if(closed)return;
    if(now<guideEnd){frame=requestAnimationFrame(paint);return}
    if(animate&&!intro){cancelAnimationFrame(raf);intro=layer();intro.drawImage(canvas,0,0);preview=null}
    const t=animate?clamp((now-startTime)/length):1;
    if(t<1&&now-previous<32){frame=requestAnimationFrame(paint);return}
    previous=now;
    sketch(Math.floor(strokes.length*clamp(t/.62)));
    view.clearRect(0,0,W,H);
    // The three actual paint passes are cumulative. Replace each earlier
    // state with its successor rather than laying down its ink twice.
    if(t<1){
     spread(plates[0],(t-.10)/.41,0);
     spread(plates[1],(t-.31)/.43,1);
     view.globalAlpha=1-clamp((t-.72)/.28);
     if(t>.72){
      view.globalCompositeOperation='destination-in';
      view.fillRect(0,0,W,H);view.globalCompositeOperation='source-over'
     }
     view.globalAlpha=1;
    }
    spread(plates.at(-1),(t-.52)/.48,2);
    if(animate&&t<.89){
     view.globalAlpha=clamp(1-t/.89);view.drawImage(intro.canvas,0,0)
    }
    buffer.globalCompositeOperation='copy';buffer.drawImage(pencil.canvas,0,0);
    buffer.globalCompositeOperation='destination-in';buffer.drawImage(mask.canvas,0,0);
    view.globalAlpha=1-.52*clamp((t-.36)/.64);view.drawImage(buffer.canvas,0,0);view.globalAlpha=1;
    if(t<1){frame=requestAnimationFrame(paint);return}
    for(const plate of plates)plate.close();
    active=false;seed=n;section.dataset.seed=n;pen.removeAttribute('aria-disabled')
   }
   frame=requestAnimationFrame(paint)
  };
  worker.onerror=e=>{console.error(e.message,e.lineno);active=false;pen.removeAttribute('aria-disabled');worker.terminate()};
  worker.postMessage({seed:n,animate})
 }
 pen.onclick=()=>{if(!active)start((seed+5)>>>0,true)};
 observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){observer.disconnect();start(seed,false)}
 },{rootMargin:'1400px 0px'});
 observer.observe(section);
 return ()=>{closed=true;observer.disconnect();edge();worker?.terminate();cancelAnimationFrame(raf);cancelAnimationFrame(frame);URL.revokeObjectURL(url);section.remove()}
}
