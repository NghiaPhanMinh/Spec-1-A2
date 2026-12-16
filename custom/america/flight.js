function americaFlight(page, copy) {
  const papers=[...copy.querySelectorAll('.leaf > .text')];
  const desk=page.querySelector('.desk');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread','america-wire');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path/><path/>';
  page.append(svg);
  const pins=[...papers,null].map(()=>{
    const pin=document.createElement('i');
    pin.className='america-wire-pin';
    pin.setAttribute('aria-hidden','true');
    page.append(pin);
    return pin;
  });
  const slider=document.createElement('div');
  slider.className='america-plane';
  slider.setAttribute('aria-hidden','true');
  slider.innerHTML = `<span class="america-flight-tag"></span>
    <svg class="airplane-cutout" viewBox="0 0 120 80">
      <path class="cut-edge" d="M6 52 Q7 43 18 37 Q23 26 44 25 L35 16 Q30 9 36 10 Q48 13 64 23 L88 24 L99 12 Q102 6 112 8 L108 27 Q108 36 98 42 L84 48 Q102 60 107 69 Q102 76 89 72 L56 59 Q43 64 28 65 Q6 66 6 52Z"/>
      <path class="airplane-outline" d="M7 52 Q9 44 18 37 Q25 27 45 26 Q67 23 88 25 L99 13 Q104 7 111 9 L107 27 Q107 35 98 41 L83 48 M56 58 Q44 63 28 64 Q8 66 7 54Z M45 26 Q37 19 34 14 Q32 10 37 11 Q48 14 64 24 M43 48 Q48 42 62 43 Q69 43 76 46 Q95 56 106 69 Q108 74 98 73 Q90 73 85 70 L50 57 Q40 53 43 48Z"/>
      <path class="airplane-scribble" d="M17 39 Q24 43 33 42 Q36 40 33 37 Q26 38 22 35 M45 35 l4 -.4 .4 4.3 -3.8 .5z M56 33 l4 -.2 .4 4 -4 .4z M67 32 l4 -.1 .2 4 -3.9 .2z M78 32 l4 .1 .1 3.8 -4 .1z M96 31 Q103 29 110 32 L113 35 100 34 M14 52l3 -2m-1 6 5 -5m-1 8 4 -3m36 -8 5 -2m-1 4 6 -3m-2 6 6 -3m-2 6 6 -3m-1 5 5 -3m-1 6 5 -3m-1 5 5 -3m-1 5 4 -2 M100 20l3 -4m-3 9 4 -5"/>
    </svg>`;
  page.append(slider);

  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let pending=0, dirty=true, scrollStart=0, scrollDistance=1, length=0, samples=[];
  let artwork=desk.querySelector('.sheet.has-image');
  function route() {
    const origin=page.getBoundingClientRect();
    const point=(element,x,y)=>{
      const r=element.getBoundingClientRect();
      return {x:r.left-origin.left+r.width*x,y:r.top-origin.top+r.height*y};
    };
    // Match the reference: first left edge, second left edge, third left edge,
    // fourth right edge, then down to the print.
    const sides=[[.012,.48],[.015,.29],[.012,.35],[.985,.27]];
    const anchors=papers.map((paper,i)=>point(paper,...sides[i]));
    anchors.push(artwork ? point(artwork,.5,.038) : point(desk,.51,.12));
    pins.forEach((pin,i)=>{
      pin.style.left=anchors[i].x+'px';
      pin.style.top=anchors[i].y+'px';
    });
    const range=copy.getBoundingClientRect();
    const first=anchors[0], last=anchors.at(-1);
    scrollStart=scrollY+origin.top+first.y-innerHeight*.47;
    scrollDistance=Math.max(range.height*.85,last.y-first.y);
    samples=[{...first,distance:0}];
    length=0;
    let path='M'+first.x+','+first.y;
    for(let i=1;i<anchors.length;i++){
      const a=anchors[i-1], b=anchors[i], dx=b.x-a.x, dy=b.y-a.y;
      const c={x:a.x+dx*.16,y:a.y+dy*.56};
      const d={x:b.x-dx*.18,y:b.y-dy*.22};
      path+=` C${c.x},${c.y} ${d.x},${d.y} ${b.x},${b.y}`;
      for(let step=1;step<=20;step++){
        const t=step/20, u=1-t;
        const x=u*u*u*a.x+3*u*u*t*c.x+3*u*t*t*d.x+t*t*t*b.x;
        const y=u*u*u*a.y+3*u*u*t*c.y+3*u*t*t*d.y+t*t*t*b.y;
        const previous=samples.at(-1);
        length+=Math.hypot(x-previous.x,y-previous.y);
        samples.push({x,y,distance:length});
      }
    }
    for(const line of svg.children) line.setAttribute('d',path);
    dirty=false;
  }
  function draw(){
    pending=0;
    if(dirty)route();
    const progress=reducedMotion.matches?0:Math.max(0,Math.min(1,(scrollY-scrollStart)/Math.max(1,scrollDistance)));
    const inset=Math.min(12,length*.12);
    const distance=inset+(length-2*inset)*progress;
    const next=Math.max(1,samples.findIndex(p=>p.distance>=distance));
    const a=samples[next-1], b=samples[next];
    const fraction=(distance-a.distance)/Math.max(.001,b.distance-a.distance);
    slider.style.translate=(a.x+(b.x-a.x)*fraction)+'px '+(a.y+(b.y-a.y)*fraction)+'px';
    slider.style.setProperty('--flight-angle',(Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+180)+'deg');
  }
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(draw)};
  const reroute=()=>{dirty=true;schedule()};
  const sizes=new ResizeObserver(reroute);
  papers.forEach(paper=>sizes.observe(paper));
  sizes.observe(desk);
  sizes.observe(page);
  const pictures=new MutationObserver(()=>{
    const image=desk.querySelector('.sheet.has-image');
    if(image===artwork)return;
    if(artwork)sizes.unobserve(artwork);
    artwork=image;
    if(artwork)sizes.observe(artwork);
    reroute();
  });
  pictures.observe(desk,{childList:true});
  page.addEventListener('america-paper-moved',reroute);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',reroute);
  reducedMotion.addEventListener('change',schedule);
  draw();
  return ()=>{
    cancelAnimationFrame(pending);
    sizes.disconnect();
    pictures.disconnect();
    page.removeEventListener('america-paper-moved',reroute);
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',reroute);
    reducedMotion.removeEventListener('change',schedule);
  };
}
