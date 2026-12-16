function americaFlight(page, copy) {
  const papers = [...copy.querySelectorAll('.leaf > .text')];
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread','america-wire');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<defs><mask id="america-wire-text-mask" maskUnits="userSpaceOnUse"><rect fill="white"/></mask></defs><g mask="url(#america-wire-text-mask)"><path/><path/></g>';
  page.append(svg);
  const stroke = svg.querySelector('path');
  const mask = svg.querySelector('mask');
  const pins = papers.map(() => {
    const pin = document.createElement('i');
    pin.className = 'america-wire-pin';
    pin.setAttribute('aria-hidden','true');
    page.append(pin);
    return pin;
  });
  const slider = document.createElement('div');
  slider.className = 'america-plane';
  slider.setAttribute('aria-hidden','true');
  slider.innerHTML = `<span class="america-flight-tag"></span>
    <svg class="airplane-cutout" viewBox="0 0 120 80">
      <path class="cut-edge" d="M6 52 Q7 43 18 37 Q23 26 44 25 L35 16 Q30 9 36 10 Q48 13 64 23 L88 24 L99 12 Q102 6 112 8 L108 27 Q108 36 98 42 L84 48 Q102 60 107 69 Q102 76 89 72 L56 59 Q43 64 28 65 Q6 66 6 52Z"/>
      <path class="airplane-outline" d="M7 52 Q9 44 18 37 Q25 27 45 26 Q67 23 88 25 L99 13 Q104 7 111 9 L107 27 Q107 35 98 41 L83 48 M56 58 Q44 63 28 64 Q8 66 7 54Z M45 26 Q37 19 34 14 Q32 10 37 11 Q48 14 64 24 M43 48 Q48 42 62 43 Q69 43 76 46 Q95 56 106 69 Q108 74 98 73 Q90 73 85 70 L50 57 Q40 53 43 48Z"/>
      <path class="airplane-scribble" d="M17 39 Q24 43 33 42 Q36 40 33 37 Q26 38 22 35 M45 35 l4 -.4 .4 4.3 -3.8 .5z M56 33 l4 -.2 .4 4 -4 .4z M67 32 l4 -.1 .2 4 -3.9 .2z M78 32 l4 .1 .1 3.8 -4 .1z M96 31 Q103 29 110 32 L113 35 100 34 M14 52l3 -2m-1 6 5 -5m-1 8 4 -3m36 -8 5 -2m-1 4 6 -3m-2 6 6 -3m-2 6 6 -3m-1 5 5 -3m-1 6 5 -3m-1 5 5 -3m-1 5 4 -2 M100 20l3 -4m-3 9 4 -5"/>
    </svg>`;
  page.append(slider);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = 0, reflow = true, textBounds = [];

  // Test the open interior, so touching a corner or sliding along a safe
  // margin does not count as running through the paragraph.
  const contains = (r,p) => r.left < p.x && p.x < r.right && r.top < p.y && p.y < r.bottom;
  function crosses(a,b,r) {
    let entry = 0, exit = 1;
    for (const [start,delta,min,max] of [
      [a.x,b.x-a.x,r.left+.05,r.right-.05],
      [a.y,b.y-a.y,r.top+.05,r.bottom-.05]
    ]) {
      if (Math.abs(delta)<.001) {
        if (start<=min || start>=max) return false;
      } else {
        const t1 = (min-start)/delta, t2 = (max-start)/delta;
        entry = Math.max(entry,Math.min(t1,t2));
        exit = Math.min(exit,Math.max(t1,t2));
        if (entry>=exit) return false;
      }
    }
    return entry<exit;
  }

  function avoidText(start,end,boxes) {
    const points = [start,end,...boxes.flatMap(r => [
      {x:r.left,y:r.top}, {x:r.right,y:r.top}, {x:r.right,y:r.bottom}, {x:r.left,y:r.bottom}
    ]).filter(p => !boxes.some(r => contains(r,p)))];
    const costs = points.map((_,i) => i===0 ? 0 : Infinity);
    const from = points.map(() => -1);
    const open = new Set(points.keys());
    while(open.size) {
      let current = -1;
      for (const i of open) if (current===-1 || costs[i]<costs[current]) current=i;
      if (current===1 || !Number.isFinite(costs[current])) break;
      open.delete(current);
      for (const i of open) {
        const a = points[current], b = points[i];
        if (boxes.some(r => crosses(a,b,r))) continue;
        const cost = costs[current]+Math.hypot(a.x-b.x,a.y-b.y);
        if (cost<costs[i]) { costs[i]=cost; from[i]=current; }
      }
    }
    if (from[1]===-1) return [start,end]; // the text mask handles completely covered corners
    const chain = [];
    for (let i=1;i!==-1;i=from[i]) chain.unshift(points[i]);
    return chain;
  }

  function route() {
    const origin = page.getBoundingClientRect();
    const local = element => {
      const r = element.getBoundingClientRect();
      return {left:r.left-origin.left,right:r.right-origin.left,top:r.top-origin.top,bottom:r.bottom-origin.top};
    };
    textBounds = papers.flatMap(paper => [...paper.querySelectorAll('p')].map(local));
    const buffer = textBounds.map(r => ({left:r.left-14,right:r.right+14,top:r.top-16,bottom:r.bottom+16}));
    const pinInset = Math.min(26,Math.max(11,origin.width*.014));
    const points = papers.map((paper,index) => {
      const r=local(paper);
      const left=r.left+pinInset, right=r.right-pinInset;
      const top=r.top+pinInset, bottom=r.bottom-pinInset;
      const x=index%2 ? right:left, other=index%2 ? left:right;
      const corners=[{x,y:top},{x:other,y:top},{x,y:bottom},{x:other,y:bottom}];
      const point=corners.find(p=>!buffer.some(box=>contains(box,p))) ?? corners[0];
      pins[index].style.left=point.x+'px';
      pins[index].style.top=point.y+'px';
      return point;
    });
    const polyline = points.slice(1).flatMap((end,i) => avoidText(points[i],end,buffer).slice(i?1:0));
    const path = polyline.map(({x,y},i)=>(i?'L':'M')+x+','+y).join(' ');
    for (const line of svg.querySelectorAll('path')) line.setAttribute('d',path);

    // Fully overlapped sheets can leave no clear route out of a pin.
    // In that case, the wire yields to the paragraph ink.
    const rect = (box,fill) => {
      const el=document.createElementNS(svg.namespaceURI,'rect');
      const {left,top,right,bottom}=box;
      for (const [key,value] of Object.entries({x:left,y:top,width:right-left,height:bottom-top,fill})) el.setAttribute(key,value);
      return el;
    };
    mask.setAttribute('x',-40);mask.setAttribute('y',-40);
    mask.setAttribute('width',origin.width+80);mask.setAttribute('height',origin.height+80);
    mask.replaceChildren(rect({left:-40,top:-40,right:origin.width+40,bottom:origin.height+40},'white'),...buffer.map(r=>rect(r,'black')));
    reflow=false;
  }

  function draw() {
    pending=0;
    if(reflow) route();
    const range=copy.getBoundingClientRect();
    const progress=reducedMotion.matches?0:Math.max(0,Math.min(1,(innerHeight*.54-range.top)/Math.max(1,range.height)));
    const length=stroke.getTotalLength();
    const inset=Math.min(14,length*.15);
    const distance=inset+(length-2*inset)*progress;
    const point=stroke.getPointAtLength(distance);
    const ahead=stroke.getPointAtLength(Math.min(length,distance+4));
    const behind=stroke.getPointAtLength(Math.max(0,distance-4));
    const angle=Math.atan2(ahead.y-behind.y,ahead.x-behind.x)*180/Math.PI;
    // The hand-drawn jet points left in its paper cutout.
    slider.style.setProperty('--flight-angle',(angle+180)+'deg');
    slider.style.translate=point.x+'px '+point.y+'px';

    const origin=page.getBoundingClientRect();
    const cutout=slider.querySelector('.airplane-cutout');
    function coversText() {
      const r=slider.firstElementChild.getBoundingClientRect();
      const art=cutout.getBoundingClientRect();
      return [r,art].some(bounds=>textBounds.some(box=>
        bounds.left-origin.left<box.right && bounds.right-origin.left>box.left &&
        bounds.top-origin.top<box.bottom && bounds.bottom-origin.top>box.top));
    }
    slider.classList.remove('above-wire','compact-cutout');
    if(coversText()) slider.classList.add('above-wire');
    if(coversText()) {
      slider.classList.add('compact-cutout');
      if(coversText()) slider.classList.remove('above-wire');
    }
    slider.style.visibility=coversText()?'hidden':'visible';
  }
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(draw)};
  const reroute=()=>{reflow=true;schedule()};
  const sizes=new ResizeObserver(reroute);
  papers.forEach(paper=>sizes.observe(paper));
  sizes.observe(page);
  page.addEventListener('america-paper-moved',reroute);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',reroute);
  reducedMotion.addEventListener('change',schedule);
  draw();

  return ()=>{
    cancelAnimationFrame(pending);
    sizes.disconnect();
    page.removeEventListener('america-paper-moved',reroute);
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',reroute);
    reducedMotion.removeEventListener('change',schedule);
  };
}
