function americaStamp(page, desk) {
  const healthNotes = page.querySelector('.set2');
  const notes = [
    ['metrics', 'when will women get to decide their own metrics?', desk],
    ['law', 'The law value human life yet why the massive discrepancy for the people who create it?', desk],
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
  tool.innerHTML = `<span class="wood"></span><span class="relief">
    <svg viewBox="0 0 260 66" aria-hidden="true">
      <rect x="6" y="6" width="248" height="54" rx="2" fill="none" stroke="currentColor" stroke-width="3.2" opacity=".88"/>
      <rect x="13" y="12" width="234" height="42" rx="1" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".72"/>
      <text x="130" y="45" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="34" letter-spacing="7" fill="currentColor">BANNED</text>
    </svg></span>`;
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
    const lx = Math.max(10, tr.left - dr.left + tr.width * .12);
    const ly = Math.min(H - 28, tr.bottom - dr.top + Math.max(24, H * .07));
    label.style.left = lx + 'px';
    label.style.top = ly + 'px';
    const tx = tr.left - dr.left + tr.width * .36;
    const ty = tr.bottom - dr.top + 6;
    const fx = lx + (label.offsetWidth || 64) * .52;
    const fy = ly - 4;
    pencilArrows(hint.querySelector('canvas'), [{ from: [fx, fy], to: [tx, ty], bow: -.08 }], W, H);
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
