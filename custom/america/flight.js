function americaFlight(page, copy) {
  const papers = [...copy.querySelectorAll('.leaf > .text')];
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread','america-wire');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<path/><path/>';
  page.prepend(svg);

  const leadPin = document.createElement('i');
  leadPin.className = 'america-wire-pin america-lead-pin';
  leadPin.setAttribute('aria-hidden','true');
  page.append(leadPin);
  const plane = document.createElement('div');
  plane.className = 'america-plane';
  plane.setAttribute('aria-hidden','true');
  plane.innerHTML = '<span class="tag america-flight-tag">&#160;</span><svg viewBox="0 0 100 57"><path d="M3 8 96 26 4 54 21 31Z" fill="#eee2c8"/><path d="M21 31 96 26 32 36 4 54Z" fill="#cbb488"/><path d="M3 8 96 26 4 54 21 31Z M21 31 96 26 M32 36 29 43" fill="none" stroke="#715649" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  page.append(plane);

  const anchors = papers.map((paper,index) => ['top','bottom'].map(edge => {
    const pin = document.createElement('i');
    pin.className = 'america-wire-pin ' + edge + (index % 2 ? ' right' : '');
    pin.setAttribute('aria-hidden','true');
    paper.append(pin);
    return pin;
  }));

  const stroke = svg.firstElementChild;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = 0;
  function draw() {
    pending = 0;
    const origin = page.getBoundingClientRect();
    const position = pin => {
      const r = pin.getBoundingClientRect();
      return {x:r.left+r.width/2-origin.left,y:r.top+r.height/2-origin.top};
    };
    const points = anchors.map(pair => pair.map(position));
    const first = points[0][0], final = points.at(-1)[1];
    const lead = {x:first.x + Math.min(origin.width*.085,110), y:first.y - Math.min(origin.width*.075,92)};
    leadPin.style.left = lead.x + 'px';
    leadPin.style.top = lead.y + 'px';
    const commands = [`M${lead.x},${lead.y} Q${first.x},${lead.y+24} ${first.x},${first.y}`];
    points.forEach(([top,bottom],i) => {
      if (i) {
        const prior = points[i-1][1];
        const dip = Math.min(30, Math.abs(top.x-prior.x)*.05);
        commands.push(`C${prior.x+(top.x-prior.x)*.35},${prior.y+dip} ${prior.x+(top.x-prior.x)*.75},${top.y-dip} ${top.x},${top.y}`);
      }
      const bow = (i % 2 ? 1 : -1)*Math.min(22,origin.width*.018);
      commands.push(`Q${(top.x+bottom.x)/2+bow},${(top.y+bottom.y)/2} ${bottom.x},${bottom.y}`);
    });
    const path = commands.join(' ');
    for (const line of svg.children) line.setAttribute('d',path);

    const total = stroke.getTotalLength();
    const progress = reducedMotion.matches ? 0 :
      Math.max(0,Math.min(1,(innerHeight*.54-origin.top-lead.y)/Math.max(1,final.y-lead.y)));
    const distance = progress*total;
    const point = stroke.getPointAtLength(distance);
    const behind = stroke.getPointAtLength(Math.max(0,distance-10));
    const ahead = stroke.getPointAtLength(Math.min(total,distance+10));
    const angle = Math.atan2(ahead.y-behind.y,ahead.x-behind.x)*180/Math.PI;
    plane.style.translate = point.x + 'px ' + point.y + 'px';
    plane.style.rotate = angle + 'deg';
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
