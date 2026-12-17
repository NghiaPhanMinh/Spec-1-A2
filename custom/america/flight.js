function americaFlight(page, copy) {
  const papers=[...copy.querySelectorAll('.leaf > .text')];
  const desk=page.querySelector('.desk');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread','america-wire');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path/><path/>';
  page.before(svg);
  const pins=[...papers,null].map(()=>{
    const pin=document.createElement('i');
    pin.className='america-wire-pin';
    pin.setAttribute('aria-hidden','true');
    svg.before(pin);
    return pin;
  });
  let pending=0;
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
    const first=anchors[0];
    let path='M'+first.x+','+first.y;
    for(let i=1;i<anchors.length;i++){
      const a=anchors[i-1], b=anchors[i], dx=b.x-a.x, dy=b.y-a.y;
      const c={x:a.x+dx*.16,y:a.y+dy*.56};
      const d={x:b.x-dx*.18,y:b.y-dy*.22};
      path+=` C${c.x},${c.y} ${d.x},${d.y} ${b.x},${b.y}`;
    }
    for(const line of svg.children) line.setAttribute('d',path);
  }
  const reroute=()=>{if(!pending)pending=requestAnimationFrame(()=>{pending=0;route()})};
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
  window.addEventListener('resize',reroute);
  route();
  // As the page is scrolled, each pinned paper on the wire comes by with the sound of paper sliding
  // (one of three recordings, custom/sounds.js). Not when the page first opens, and not too often.
  let heard=-1e9, first=true;
  const coming=new IntersectionObserver(entries=>{
    if(first){first=false;return}
    const now=performance.now();
    if(now-heard<600 || !entries.some(e=>e.isIntersecting))return;
    heard=now;
    if(typeof paperSounds!=='undefined')paperSounds.variant('paper-sliding',{passive:true});
  },{rootMargin:'-8% 0px'});
  pins.slice(0,-1).forEach(pin=>coming.observe(pin));
  return ()=>{
    coming.disconnect();
    svg.remove();
    pins.forEach(pin=>pin.remove());
    cancelAnimationFrame(pending);
    sizes.disconnect();
    pictures.disconnect();
    page.removeEventListener('america-paper-moved',reroute);
    window.removeEventListener('resize',reroute);
  };
}
