function americaFlight(page, copy) {
  const papers = [...copy.querySelectorAll('.leaf > .text')];
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread','america-wire');
  svg.setAttribute('aria-hidden','true');
  page.append(svg);

  const pins = papers.map((paper,index) => {
    const anchor = document.createElement('i');
    anchor.className = 'america-wire-anchor ' + (index===0 ? 'bottom' : 'top') + (index%2 ? ' right' : '');
    anchor.setAttribute('aria-hidden','true');
    paper.append(anchor);

    const pin = document.createElement('i');
    pin.className = 'america-wire-pin';
    pin.setAttribute('aria-hidden','true');
    page.append(pin);
    return {anchor,pin};
  });
  const segments = pins.slice(1).map(() => {
    const string = [0,1].map(() => {
      const path = document.createElementNS(svg.namespaceURI,'path');
      svg.append(path);
      return path;
    });
    const slider = document.createElement('div');
    slider.className = 'america-plane';
    slider.setAttribute('aria-hidden','true');
    slider.innerHTML = `<span class="america-flight-tag"></span>
      <svg class="airplane-cutout" viewBox="0 0 80 94">
        <path class="cut-edge" d="M35 6 24 14 23 22 35 21 33 37 8 53 5 61 16 61 34 54 Q34 83 40 88 Q48 81 48 53 L67 62 75 60 72 53 47 37 46 20 58 23 57 15 45 9 42 3Z"/>
        <path class="airplane-outline" d="M40 5 Q44 8 45 18 L47 39 70 53 73 59 65 59 46 51 Q47 71 43 83 L40 87 36 82 Q33 72 34 51 L14 59 7 59 10 53 34 38 36 19 Q36 10 40 5Z M35 13 25 15 24 21 35 19 M45 13 55 16 56 21 46 19 M35 70 Q40 66 45 70 M36 73 Q40 70 44 73"/>
        <path class="airplane-scribble" d="M39 8 42 13 39 15 44 17 38 19 M13 53 15 56 19 51 20 54 24 48 26 51 31 43 31 47 M50 44 53 51 55 48 59 54 61 51 65 56 M36 78 40 83 43 77 41 84 M37 25 40 27 38 29 41 30 M42 35 39 37 42 39 39 41 M38 47 41 49 39 52 42 54 M41 59 38 62"/>
      </svg>`;
    page.append(slider);
    return {string,slider};
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = 0;
  function draw() {
    pending = 0;
    const origin = page.getBoundingClientRect();
    const points = pins.map(({anchor,pin}) => {
      const box = anchor.getBoundingClientRect();
      const point = {x:box.left-origin.left,y:box.top-origin.top};
      pin.style.left = point.x + 'px';
      pin.style.top = point.y + 'px';
      return point;
    });
    const range = copy.getBoundingClientRect();
    const progress = reducedMotion.matches ? 0 :
      Math.max(0,Math.min(1,(innerHeight*.54-range.top)/Math.max(1,range.height)));
    segments.forEach(({string,slider},index) => {
      const start = points[index], end = points[index+1];
      const dx = end.x-start.x, dy = end.y-start.y;
      for (const line of string) line.setAttribute('d',`M${start.x},${start.y} L${end.x},${end.y}`);

      // Stop each tag just short of its pins before the next one starts sliding.
      const inset = Math.min(.32,Math.max(14,slider.offsetWidth*.3)/(Math.hypot(dx,dy)||1));
      const localProgress = Math.max(0,Math.min(1,progress*segments.length-index));
      const travel = inset+(1-2*inset)*localProgress;
      const angle = Math.max(-55,Math.min(55,Math.atan2(-dx,Math.max(1,dy))*180/Math.PI));
      slider.style.setProperty('--flight-angle',angle+'deg');
      slider.style.translate = (start.x+dx*travel) + 'px ' + (start.y+dy*travel) + 'px';
    });
  }
  const schedule = () => { if (!pending) pending = requestAnimationFrame(draw); };
  const sizes = new ResizeObserver(schedule);
  papers.forEach(paper => sizes.observe(paper));
  sizes.observe(page);
  page.addEventListener('america-paper-moved',schedule);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  reducedMotion.addEventListener('change',schedule);
  draw();

  return () => {
    cancelAnimationFrame(pending);
    sizes.disconnect();
    page.removeEventListener('america-paper-moved',schedule);
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
    reducedMotion.removeEventListener('change',schedule);
  };
}
