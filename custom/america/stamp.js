function americaStamp(page, desk) {
  const remarks = document.createElement('div');
  remarks.className = 'america-remarks';
  for (const words of [
    'when will women get to decide their own metrics?',
    'The law value human life yet why the massive discrepancy for the people who create it?',
    'imagine if this is a someone you know or your close ones.'
  ]) {
    const note = document.createElement('p');
    note.className = 'america-remark';
    note.textContent = words;
    const strip = tape();
    strip.dataset.hue = remarks.children.length;
    note.append(strip);
    remarks.append(note);
  }

  const socket = document.createElement('div');
  socket.className = 'banned-stamp-socket';
  const tool = document.createElement('button');
  tool.type = 'button';
  tool.className = 'banned-stamp-tool';
  tool.setAttribute('aria-label', 'Banned stamp. Drag and release to stamp');
  tool.innerHTML = '<span class="grip"></span><span class="wood"></span><span class="label">BANNED</span>';
  socket.append(tool);
  remarks.append(socket);
  desk.after(remarks);

  const notebookInk = document.createElement('div');
  notebookInk.className = 'america-stamp-marks';
  notebookInk.setAttribute('aria-hidden', 'true');
  page.prepend(notebookInk);

  const printable = '.sheet, .pinned-note, .leaf:not(.bare) .text, .america-remark, .america-flag-card';
  const layers = new WeakMap();
  let pointer = null;
  let currentPoint, scrollFrame;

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

  function stamp(x, y) {
    const width = Math.round(tool.offsetWidth * .92);
    const height = Math.round(width * .4);
    const left = Math.round(x - width / 2);
    const top = Math.round(y - height / 2);
    const ink = document.createElement('canvas');
    ink.width = width * 2;
    ink.height = height * 2;
    const ctx = ink.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(width / 2, height / 2);
    ctx.rotate((Math.random() - .5) * .15);
    ctx.strokeStyle = ctx.fillStyle = '#94352d';
    ctx.lineWidth = Math.max(1, width * .013);
    ctx.strokeRect(-width * .46, -height * .34, width * .92, height * .68);
    ctx.lineWidth *= .55;
    ctx.strokeRect(-width * .43, -height * .27, width * .86, height * .54);
    ctx.font = 'bold ' + height * .45 + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BANNED', 0, height * .04, width * .77);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#0007';
    for (let i = 0; i < width * height / 3; i++) {
      ctx.fillRect((Math.random() - .5) * width, (Math.random() - .5) * height, .8, .6);
    }

    // Sample the visible surface at each point before adding any ink. An
    // impression crossing an edge creates a separate mask on each surface.
    const fragments = new Map();
    for (let row = 0; row < height; row += 2) {
      for (let col = 0; col < width; col += 2) {
        const hit = document.elementFromPoint(left + col + 1, top + row + 1);
        if (!hit || !page.contains(hit)) continue;
        const surface = hit.closest(printable);
        if (!fragments.has(surface)) fragments.set(surface, new Path2D());
        fragments.get(surface).rect(col * 2, row * 2, 4, 4);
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
    tool.style.left = event.clientX - bounds.left + 'px';
    tool.style.top = event.clientY - bounds.top + 'px';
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
    page.append(tool);
    tool.style.cssText = 'position:absolute;translate:-50% -50%;pointer-events:none';
    tool.classList.add('is-lifted');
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
    if (print) stamp(event.clientX, event.clientY);
    tool.removeAttribute('style');
    tool.classList.remove('is-lifted');
    socket.append(tool);
  }
  tool.onpointerup = event => release(event, true);
  tool.onpointercancel = tool.onlostpointercapture = event => release(event, false);
  tool.onclick = event => {
    if (event.detail) return;
    const bounds = tool.getBoundingClientRect();
    stamp(bounds.x + bounds.width / 2, bounds.y - 12);
  };
  return () => cancelAnimationFrame(scrollFrame);
}
