function americaStamp(page, desk) {
  const healthNotes = page.querySelector('.set2');
  const notes = [
    ['metrics', 'when will women get to decide their own metrics?', desk],
    ['law', 'The law values human life yet why the massive discrepancy for the people who create it?', desk],
    ['imagine', 'imagine if this is a someone you know or your close ones.', healthNotes]
  ];
  notes.forEach(([name, words, host], index) => {
    const note = document.createElement('p');
    note.className = 'america-remark remark-' + name;
    note.textContent = words;
    const strip = tape();
    strip.dataset.hue = index;
    note.append(strip);
    host.append(note);
    america.movable(note, note);
  });

  const tool = document.createElement('button');
  tool.type = 'button';
  tool.className = 'banned-stamp-tool';
  tool.setAttribute('aria-label', 'Banned stamp. Drag and release to stamp');
  // Handcrafted print-style wooden BANNED stamp matching all other desk objects (-ink, -tooth, -soft + crisp ink outline!)
  tool.innerHTML = `<svg class="stamp-craft-svg" viewBox="0 0 340 112" aria-hidden="true">
    <defs>
      <filter id="am-bst-ink" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.7"/></filter>
      <filter id="am-bst-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
      <filter id="am-bst-soft" x="-15%" y="-20%" width="130%" height="140%"><feGaussianBlur stdDeviation="1.3"/></filter>
      <linearGradient id="am-bst-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5635"/><stop offset=".45" stop-color="#B78355"/><stop offset="1" stop-color="#7B4B2E"/></linearGradient>
      <linearGradient id="am-bst-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DEC094"/><stop offset=".5" stop-color="#CE9F6E"/><stop offset="1" stop-color="#B58352"/></linearGradient>
    </defs>
    <g filter="url(#am-bst-tooth)">
      <g filter="url(#am-bst-ink)" stroke="#3A231C" stroke-linejoin="round" stroke-linecap="round">
        <!-- Rubber ink sole peeking under base -->
        <rect x="10" y="88" width="320" height="16" rx="5" fill="#6E281F" stroke-width="1.8"/>
        <!-- Wooden side wall -->
        <rect x="8" y="68" width="324" height="28" rx="6" fill="url(#am-bst-side)" stroke-width="1.8"/>
        <!-- Top bevelled wood face -->
        <rect x="8" y="10" width="324" height="72" rx="6" fill="url(#am-bst-top)" stroke-width="2"/>
        <!-- Subtle wood grain lines -->
        <path d="M16 18 H324 M16 74 H324" stroke="#6E4429" stroke-width=".9" opacity=".42"/>
        <!-- Recessed terracotta rubber relief plate -->
        <rect x="20" y="19" width="300" height="54" rx="4" fill="#7D3426" stroke="#472118" stroke-width="1.8"/>
        <rect x="27" y="25" width="286" height="42" rx="2" fill="none" stroke="#E28B50" stroke-width="2.4" opacity=".9"/>
        <rect x="33" y="30" width="274" height="32" rx="1" fill="none" stroke="#E28B50" stroke-width="1.1" opacity=".72"/>
        <!-- Carved-in orange BANNED lettering -->
        <text x="170" y="55" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="31" letter-spacing="8" fill="#E69358" stroke="#42160F" stroke-width=".9" paint-order="stroke">BANNED</text>
      </g>
      <g opacity=".45" filter="url(#am-bst-soft)">
        <path d="M16 14 H324" stroke="#FFF8EA" stroke-width="2.4" fill="none"/>
        <path d="M16 94 H324" stroke="#1A0D0B" stroke-width="2.6" fill="none"/>
      </g>
      <g fill="none" stroke="#823730" stroke-width="1.1" opacity=".26" transform="translate(2 1.4)" filter="url(#am-bst-ink)">
        <rect x="8" y="10" width="324" height="72" rx="6"/>
      </g>
    </g>
  </svg>`;
  desk.append(tool);

  // Hand-drawn pencil arrow + "use this" note pointing to the wooden stamp (Image 4 style)
  const hint = document.createElement('div');
  hint.className = 'america-desk-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = '<canvas></canvas><p>use this</p>';
  desk.append(hint);
  let hintFrame = 0;
  function drawStampHint() {
    if (!desk.isConnected || tool.parentNode !== desk) return;
    const W = desk.clientWidth, H = desk.clientHeight;
    if (!W || !H || typeof pencilArrows !== 'function') return;
    const dr = desk.getBoundingClientRect(), tr = tool.getBoundingClientRect();
    const label = hint.querySelector('p');
    const lx = Math.max(10, tr.left - dr.left + tr.width * .18);
    const above = tr.bottom - dr.top > H * .82;
    const ly = above
      ? Math.max(12, tr.top - dr.top - Math.max(36, H * .09))
      : Math.min(H - 28, tr.bottom - dr.top + Math.max(24, H * .07));
    label.style.left = lx + 'px';
    label.style.top = ly + 'px';
    const tx = tr.left - dr.left + tr.width * .36;
    const ty = above ? tr.top - dr.top - 4 : tr.bottom - dr.top + 6;
    const fx = lx + (label.offsetWidth || 64) * .52;
    const fy = above ? ly + (label.offsetHeight || 22) + 4 : ly - 4;
    pencilArrows(hint.querySelector('canvas'), [{ from: [fx, fy], to: [tx, ty], bow: above ? .1 : -.08 }], W, H);
  }
  const scheduleHint = () => { cancelAnimationFrame(hintFrame); hintFrame = requestAnimationFrame(drawStampHint); };
  const hintObserver = new ResizeObserver(scheduleHint);
  hintObserver.observe(desk);
  document.fonts?.ready.then(scheduleHint);
  scheduleHint();

  const notebookInk = document.createElement('div');
  notebookInk.className = 'america-stamp-marks';
  notebookInk.setAttribute('aria-hidden', 'true');
  page.prepend(notebookInk);

  const printable = '.sheet, .pinned-note, .leaf:not(.bare) .text, .america-remark, .america-flag-card';
  const layers = new WeakMap();
  let pointer = null;
  let currentPoint, scrollFrame, grabOffset, previousPosition;

  function inkLayer(surface) {
    if (!surface) return notebookInk;
    if (!layers.has(surface)) {
      const layer = document.createElement('span');
      layer.className = 'america-stamp-layer';
      layer.setAttribute('aria-hidden', 'true');
      surface.append(layer);
      layers.set(surface, layer);
    }
    return layers.get(surface);
  }

  // Three probes give the paper's local coordinate system, including the
  // rotation and drag offset of any enclosing document or note.
  function inverseSurfaceMatrix(layer) {
    const probes = [[0, 0], [100, 0], [0, 100]].map(([x, y]) => {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;width:0;height:0;left:' + x + 'px;top:' + y + 'px';
      layer.append(probe);
      return probe;
    });
    const [origin, right, down] = probes.map(probe => probe.getBoundingClientRect());
    probes.forEach(probe => probe.remove());
    return new DOMMatrix([
      (right.x - origin.x) / 100, (right.y - origin.y) / 100,
      (down.x - origin.x) / 100, (down.y - origin.y) / 100,
      origin.x, origin.y
    ]).inverse();
  }

  function makeImpression(width) {
    const height = Math.round(width * .36);
    const ink = document.createElement('canvas');
    ink.width = width * 2;
    ink.height = height * 2;
    const ctx = ink.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(width / 2, height / 2);
    ctx.strokeStyle = ctx.fillStyle = '#94352d';
    ctx.lineWidth = Math.max(1, width * .013);
    ctx.strokeRect(-width * .46, -height * .34, width * .92, height * .68);
    ctx.lineWidth *= .55;
    ctx.strokeRect(-width * .43, -height * .27, width * .86, height * .54);
    ctx.font = 'bold ' + height * .60 + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BANNED', 0, height * .04, width * .81);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#0007';
    for (let i = 0; i < width * height / 3; i++) {
      ctx.fillRect((Math.random() - .5) * width, (Math.random() - .5) * height, .8, .6);
    }

    return ink;
  }

  const impressionSource=makeImpression(360);
  let stampAngle=-10;
  function inkPrint(width,angle){
    const ink=document.createElement('canvas');
    ink.width=width*2;
    // Allow room for the rotated corners before splitting the print by surface.
    ink.height=Math.ceil(width*.54)*2;
    const context=ink.getContext('2d');
    context.translate(ink.width/2,ink.height/2);
    context.rotate(angle*Math.PI/180);
    const height=width*.36*2;
    context.drawImage(impressionSource,-width,-height/2,width*2,height);
    return ink;
  }

  function stamp(x, y) {
    const width = Math.round(tool.offsetWidth * .95);
    stampAngle=-stampAngle;
    typeof paperSounds !== 'undefined' && paperSounds.variant('stamp-big');   // custom/sounds.js: one of three recordings
    tool.style.rotate=stampAngle+'deg';
    // Allow for the thickness of the wood above the rubber sole.
    const offset=tool.offsetHeight*.09, angle=stampAngle*Math.PI/180;
    x-=Math.sin(angle)*offset;
    y+=Math.cos(angle)*offset;
    const ink = inkPrint(width,stampAngle);
    const height = ink.height / 2;
    const left = Math.round(x - width / 2);
    const top = Math.round(y - height / 2);

    // Sample the visible surface at each point before adding any ink. An
    // impression crossing an edge creates a separate mask on each surface.
    const fragments = new Map();
    const step = Math.max(2, Math.ceil(width / 110));
    for (let row = 0; row < height; row += step) {
      for (let col = 0; col < width; col += step) {
        const hit = document.elementFromPoint(left + col + step / 2, top + row + step / 2);
        if (!hit || !page.contains(hit)) continue;
        const surface = hit.closest(printable);
        if (!fragments.has(surface)) fragments.set(surface, new Path2D());
        fragments.get(surface).rect(col * 2, row * 2, step * 2, step * 2);
      }
    }

    for (const [surface, mask] of fragments) {
      const layer = inkLayer(surface);
      const tile = document.createElement('canvas');
      tile.className = 'america-stamp-impression';
      tile.width = ink.width;
      tile.height = ink.height;
      const fragment = tile.getContext('2d');
      fragment.clip(mask);
      fragment.drawImage(ink, 0, 0);
      tile.style.width = width + 'px';
      tile.style.height = height + 'px';
      tile.style.transform = inverseSurfaceMatrix(layer).translate(left, top).toString();
      layer.append(tile);
    }
  }

  function move(event) {
    const bounds = page.getBoundingClientRect();
    const halfWidth = tool.offsetWidth / 2, halfHeight = tool.offsetHeight / 2;
    const x = Math.max(halfWidth, Math.min(bounds.width - halfWidth, event.clientX - bounds.left + grabOffset.x));
    const y = Math.max(halfHeight, Math.min(bounds.height - halfHeight, event.clientY - bounds.top + grabOffset.y));
    tool.style.left = x / bounds.width * 100 + '%';
    tool.style.top = y / bounds.height * 100 + '%';
  }

  function scrollWithTool() {
    if (pointer === null) return;
    const edge = Math.min(innerHeight * .12, 82);
    const y = currentPoint.clientY;
    const distance = y < edge ? y - edge : Math.max(0, y - innerHeight + edge);
    if (distance) {
      window.scrollBy(0, distance * .18);
      move(currentPoint);
    }
    scrollFrame = requestAnimationFrame(scrollWithTool);
  }

  tool.onpointerdown = event => {
    if (pointer !== null || event.button !== 0) return;
    event.preventDefault();
    pointer = event.pointerId;
    const old = tool.getBoundingClientRect();
    grabOffset = {x:old.x + old.width / 2 - event.clientX, y:old.y + old.height / 2 - event.clientY};
    previousPosition = tool.getAttribute('style');
    if (tool.parentNode !== page) {
      hint.classList.add('is-used');
      page.append(tool);
    }
    tool.style.position = 'absolute';
    tool.style.translate = '-50% -50%';
    tool.style.pointerEvents = 'none';
    tool.classList.add('is-lifted');
    lift(tool);
    currentPoint = event;
    move(event);
    tool.setPointerCapture(pointer);
    scrollFrame = requestAnimationFrame(scrollWithTool);
  };
  tool.onpointermove = event => {
    if (event.pointerId !== pointer) return;
    currentPoint = event;
    move(event);
  };
  function release(event, print) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    cancelAnimationFrame(scrollFrame);
    if (print) {
      move(event);
      const bounds = tool.getBoundingClientRect();
      stamp(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      tool.animate([{scale:'.93'}, {scale:'1'}], {duration:140, easing:'ease-out'});
      tool.style.removeProperty('pointer-events');
      lift(tool);
    } else if (previousPosition === null) {
      tool.removeAttribute('style');
      desk.append(tool);
    } else tool.setAttribute('style', previousPosition);
    tool.classList.remove('is-lifted');
  }
  tool.onpointerup = event => release(event, true);
  tool.onpointercancel = tool.onlostpointercapture = event => release(event, false);
  tool.onclick = event => {
    if (event.detail) return;
    const bounds = tool.getBoundingClientRect();
    tool.style.pointerEvents = 'none';
    stamp(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    tool.style.removeProperty('pointer-events');
  };
  return () => { cancelAnimationFrame(scrollFrame); cancelAnimationFrame(hintFrame); hintObserver.disconnect(); hint.remove(); };
}
