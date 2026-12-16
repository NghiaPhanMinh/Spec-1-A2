function americaFlight(page, copy) {
  const papers = [...copy.querySelectorAll('.leaf > .text')];
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread','america-wire');
  svg.setAttribute('aria-hidden','true');
  page.append(svg);

  function wirePin() {
    const pin = document.createElement('i');
    pin.className = 'america-wire-pin';
    pin.setAttribute('aria-hidden','true');
    page.append(pin);
    return pin;
  }
  function paperAnchor(paper, edge, right) {
    const anchor = document.createElement('i');
    anchor.className = 'america-wire-anchor ' + edge + (right ? ' right' : '');
    anchor.setAttribute('aria-hidden','true');
    paper.append(anchor);
    return anchor;
  }
  const anchors = papers.map((paper,index) => ({
    top:paperAnchor(paper,'top',index%2),
    bottom:index<papers.length-1 ? paperAnchor(paper,'bottom',index%2) : null
  }));
  const leadPin = wirePin();
  const segments = papers.map((_,index) => {
    const string = [0,1].map(() => {
      const path = document.createElementNS(svg.namespaceURI,'path');
      svg.append(path);
      return path;
    });
    const slider = document.createElement('div');
    slider.className = 'america-plane';
    slider.setAttribute('aria-hidden','true');
    slider.innerHTML = `<span class="tag america-flight-tag">&#160;</span>
      <svg class="airplane-cutout" viewBox="0 0 120 80">
        <path class="cut-edge" d="M15 46Q20 32 43 29L37 16Q34 8 42 11L66 25L88 25L101 9L112 7L108 28L117 33L115 37L105 36Q96 45 84 48L106 62Q116 71 103 73Q95 74 87 70L54 57Q31 68 15 62Q5 58 15 46Z"/>
        <path class="airplane-outline" d="M14 47Q20 32 45 29Q61 26 89 27L100 11Q104 7 111 8L107 28Q106 34 101 39Q92 46 82 49M54 57Q30 66 16 61Q6 58 14 47ZM44 29 37 16Q34 9 42 12L65 26M43 51Q48 45 62 44Q72 43 80 48L105 63Q115 71 103 72Q95 73 86 69L49 56Q41 53 43 51Z"/>
        <path class="airplane-detail" d="M17 42Q25 47 34 43L32 39H22M96 32Q103 29 109 30L116 34L113 36 96 33Z"/>
        <path class="airplane-windows" d="M44 37h4v4h-4z M55 35h4v4h-4z M66 34h4v4h-4z M77 33h4v4h-4z"/>
      </svg>`;
    page.append(slider);
    return {string,slider,startPin:index ? wirePin() : leadPin,endPin:wirePin()};
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = 0;
  function draw() {
    pending = 0;
    const origin = page.getBoundingClientRect();
    const position = anchor => {
      const box = anchor.getBoundingClientRect();
      return {x:box.left+box.width/2-origin.left,y:box.top+box.height/2-origin.top};
    };
    const first = position(anchors[0].top);
    const lead = {
      x:first.x+Math.min(origin.width*.13,160),
      y:first.y-Math.min(origin.width*.105,124)
    };
    function placePin(pin,point) {
      pin.style.left = point.x + 'px';
      pin.style.top = point.y + 'px';
    }

    const range = copy.getBoundingClientRect();
    const progress = reducedMotion.matches ? 0 :
      Math.max(0,Math.min(1,(innerHeight*.54-range.top)/Math.max(1,range.height)));
    segments.forEach(({string,slider,startPin,endPin},index) => {
      const start = index ? position(anchors[index-1].bottom) : lead;
      const end = position(anchors[index].top);
      for (const line of string) line.setAttribute('d',`M${start.x},${start.y} L${end.x},${end.y}`);
      placePin(startPin,start);
      placePin(endPin,end);

      // Each tag stays on its own wire. Leave space at both pins so the
      // cutout never has to pass through one to reach the next section.
      const length = Math.hypot(end.x-start.x,end.y-start.y) || 1;
      const inset = Math.min(.32,Math.max(14,slider.offsetWidth*.24)/length);
      const localProgress = Math.max(0,Math.min(1,progress*segments.length-index));
      const travel = inset+(1-2*inset)*localProgress;
      slider.style.translate = (start.x+(end.x-start.x)*travel) + 'px ' + (start.y+(end.y-start.y)*travel) + 'px';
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
