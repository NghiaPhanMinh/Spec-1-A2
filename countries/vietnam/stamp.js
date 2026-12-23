/* =========================================================================
   VIETNAM: A TILE STAMP BESIDE THE NEWSPAPER
   (as the BANNED stamp works on the America page: countries/america/stamp.js)

   A small block of pale wood with a raised dark red rubber face on top, cut
   as a patterned floor tile (gạch bông), like a box of hanko-style stamps. Drag it and let go to print a tile wherever it lands: on the
   page, a sheet of text, a sticky note, a picture on the desk. Laid one beside
   another, the prints make a floor; each time the pattern is one of four,
   and the ink takes a little differently. A click (or Enter) prints where it is.

   vietnamStamp(page) lays it beside the newspaper and returns a function that
   takes it away. Its look is in countries/vietnam/pieces.css.
   ========================================================================= */
function vietnamStamp(page) {
  const paper = [...page.querySelectorAll('.note-leaf')][2]?.querySelector('.spot-column');   // beside the newspaper
  if (!paper) return () => {};
  const INK = '#7E2E2A';                               // a dark brick red, from the page's palette

  // One tile, drawn in ink on a canvas: a square border, corner quarters (so tiles laid side by side
  // join into a larger figure, as a floor does), and an eight-fold flower in the middle.
  function tile(ctx, s, kind, ink = INK, gap = '#F4EEE3') {
    ctx.save(); ctx.translate(s / 2, s / 2);
    ctx.strokeStyle = ctx.fillStyle = ink; ctx.lineJoin = ctx.lineCap = 'round';
    const lw = s * .022;
    ctx.lineWidth = lw * 1.4; ctx.strokeRect(-s * .47, -s * .47, s * .94, s * .94);
    ctx.lineWidth = lw * .7; ctx.strokeRect(-s * .43, -s * .43, s * .86, s * .86);
    const petal = (a, r0, r1, w) => {
      ctx.save(); ctx.rotate(a); ctx.beginPath();
      ctx.moveTo(0, -r0); ctx.quadraticCurveTo(w, -(r0 + r1) / 2, 0, -r1); ctx.quadraticCurveTo(-w, -(r0 + r1) / 2, 0, -r0);
      ctx.fill(); ctx.restore();
    };
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {   // the corners: quarter flowers
      ctx.save(); ctx.translate(cx * s * .43, cy * s * .43); ctx.beginPath();
      ctx.arc(0, 0, s * .12, 0, Math.PI * 2); ctx.lineWidth = lw; ctx.stroke();
      for (let k = 0; k < 4; k++) petal(Math.atan2(-cy, -cx) + Math.PI / 2 + (k - 1.5) * .42, s * .13, s * .21, s * .03);
      ctx.restore();
    }
    ctx.lineWidth = lw;
    if (kind === 0) {                                                   // a star of eight petals round a ring
      for (let k = 0; k < 8; k++) petal(k * Math.PI / 4, s * .07, s * .3, s * .07);
      ctx.beginPath(); ctx.arc(0, 0, s * .06, 0, Math.PI * 2); ctx.fillStyle = gap; ctx.fill(); ctx.fillStyle = ink; ctx.stroke();
    } else if (kind === 1) {                                            // four big leaves and four buds between
      for (let k = 0; k < 4; k++) { petal(k * Math.PI / 2, s * .05, s * .32, s * .12); petal(k * Math.PI / 2 + Math.PI / 4, s * .14, s * .24, s * .04); }
      ctx.beginPath(); ctx.arc(0, 0, s * .045, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 2) {                                            // a diamond with a coin in it, the old cash shape
      ctx.beginPath(); ctx.moveTo(0, -s * .3); ctx.lineTo(s * .3, 0); ctx.lineTo(0, s * .3); ctx.lineTo(-s * .3, 0); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * .14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = gap; ctx.fillRect(-s * .04, -s * .04, s * .08, s * .08); ctx.fillStyle = ink;
      for (let k = 0; k < 4; k++) petal(k * Math.PI / 2 + Math.PI / 4, s * .2, s * .33, s * .05);
    } else {                                                            // a lotus seen from above: two rings of petals
      for (let k = 0; k < 8; k++) petal(k * Math.PI / 4 + Math.PI / 8, s * .12, s * .31, s * .09);
      ctx.fillStyle = gap;
      for (let k = 0; k < 8; k++) petal(k * Math.PI / 4 + Math.PI / 8, s * .15, s * .26, s * .045);
      ctx.fillStyle = ink;
      for (let k = 0; k < 8; k++) petal(k * Math.PI / 4, s * .06, s * .19, s * .05);
      ctx.beginPath(); ctx.arc(0, 0, s * .05, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // The print: the tile, turned a little, the ink broken up where the rubber did not quite touch.
  function inkPrint(size, kind = Math.floor(Math.random() * 4), turn = 0) {
    const ink = document.createElement('canvas');
    ink.width = ink.height = size * 2;
    const ctx = ink.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(size / 2, size / 2); ctx.rotate(turn * Math.PI / 180 + (Math.random() - .5) * .05); ctx.translate(-size / 2, -size / 2);
    tile(ctx, size, kind);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    const fade = ctx.createLinearGradient(Math.random() * size * 2, 0, Math.random() * size * 2, size * 2);   // pressed harder on one side
    fade.addColorStop(0, 'rgba(0,0,0,.35)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fade; ctx.fillRect(0, 0, size * 2, size * 2);
    ctx.fillStyle = '#0008';
    for (let i = 0; i < size * size / 2.4; i++) ctx.fillRect(Math.random() * size * 2, Math.random() * size * 2, 1.6, 1.2);
    return ink;
  }

  const socket = document.createElement('div');
  socket.className = 'vn-stamp-socket';
  const tool = document.createElement('button');
  tool.type = 'button';
  tool.className = 'vn-stamp-tool';
  tool.setAttribute('aria-label', 'A tile stamp. Drag it and let go to print a floor tile');
  tool.innerHTML = '<span class="side"></span><span class="top"></span><span class="rubber"></span>';
  // the rubber, seen from above: the tile cut in relief, its raised lines catching the light
  const face = document.createElement('canvas'); face.width = face.height = 200; face.setAttribute('aria-hidden', 'true');
  const fc = face.getContext('2d');
  fc.translate(2, 3); tile(fc, 196, 0, '#55201C', '#8A3630');            // the shadow side of each raised line
  fc.setTransform(1, 0, 0, 1, -1, -1); tile(fc, 196, 0, '#B4625A', '#8A3630');   // its lit edge
  fc.setTransform(1, 0, 0, 1, 0, 0); tile(fc, 196, 0, '#9A453E', '#8A3630');      // its top
  tool.querySelector('.rubber').append(face);
  socket.append(tool);
  paper.append(socket);

  const pageInk = document.createElement('div');
  pageInk.className = 'vn-stamp-marks';
  pageInk.setAttribute('aria-hidden', 'true');
  page.prepend(pageInk);

  const printable = '.sheet, .leaf .text';
  const layers = new WeakMap();
  const inkLayer = surface => {
    if (!surface) return pageInk;
    if (!layers.has(surface)) {
      const layer = document.createElement('span');
      layer.className = 'vn-stamp-layer';
      layer.setAttribute('aria-hidden', 'true');
      surface.append(layer);
      layers.set(surface, layer);
    }
    return layers.get(surface);
  };
  // the paper's own coordinates (it may be turned, or moved), found with three probes
  const inverse = layer => {
    const probes = [[0, 0], [100, 0], [0, 100]].map(([x, y]) => {
      const probe = document.createElement('span');
      probe.style.cssText = `position:absolute;width:0;height:0;left:${x}px;top:${y}px`;
      layer.append(probe);
      return probe;
    });
    const [o, r, d] = probes.map(p => p.getBoundingClientRect());
    probes.forEach(p => p.remove());
    return new DOMMatrix([(r.x - o.x) / 100, (r.y - o.y) / 100, (d.x - o.x) / 100, (d.y - o.y) / 100, o.x, o.y]).inverse();
  };
  // What the ink does on each surface, as on the America page each surface takes its own part of the
  // print, and here also its own ink: on a photograph it sits thin and beads; on a sticky note it soaks
  // in darker; on paper it prints as it is. Off the edge of a sheet, where the rubber was held up by the
  // sheet above, it barely touches.
  function material(surface) {
    if (!surface) return { opacity: .78, bead: 0 };
    if (surface.matches('.sticky-text')) return { opacity: .95, bead: 0 };
    const photo = surface.matches('.sheet') && surface.querySelector(':scope > img, :scope canvas, .vn-cup-art') && !surface.querySelector('.text, p');
    return photo ? { opacity: .55, bead: 1 } : { opacity: .84, bead: 0 };
  }
  // the stamp is set down a little turned, one way and then the other, as the America stamp is
  let turn = 7;
  // Print at (x, y) on the window: each surface under the print gets the part of it that lies on it.
  function stamp(x, y) {
    turn = -turn; tool.style.rotate = (turn - 6) + 'deg';
    typeof paperSounds !== 'undefined' && paperSounds.variant('stamp-small');                 // custom/sounds.js: one of three recordings
    const size = Math.round(tool.offsetWidth * .78), ink = inkPrint(size, undefined, turn);
    const middle = document.elementFromPoint(x, y)?.closest(printable) ?? null;   // the surface the rubber came down on
    const left = Math.round(x - size / 2), top = Math.round(y - size / 2);
    const parts = new Map(), step = Math.max(2, Math.ceil(size / 90));
    for (let row = 0; row < size; row += step) for (let col = 0; col < size; col += step) {
      const hit = document.elementFromPoint(left + col + step / 2, top + row + step / 2);
      if (!hit || !page.contains(hit) || hit.closest('.vn-stamp-tool')) continue;
      const surface = hit.closest(printable);
      if (!parts.has(surface)) parts.set(surface, new Path2D());
      parts.get(surface).rect(col * 2, row * 2, step * 2, step * 2);
    }
    for (const [surface, mask] of parts) {
      const layer = inkLayer(surface), piece = document.createElement('canvas');
      piece.className = 'vn-stamp-print';
      piece.width = piece.height = size * 2;
      const c = piece.getContext('2d'); c.clip(mask); c.drawImage(ink, 0, 0);
      const m = material(surface);
      if (m.bead) {                                            // on a photograph's coating: the ink gathers into beads
        c.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < size * size * 1.2; i++) { c.fillStyle = `rgba(0,0,0,${.4 + Math.random() * .6})`; c.beginPath(); c.arc(Math.random() * size * 2, Math.random() * size * 2, .6 + Math.random() * 1.4, 0, 7); c.fill(); }
        piece.style.filter = 'blur(.3px)';
      }
      piece.style.opacity = (m.opacity * (surface === middle ? 1 : .62)).toFixed(2);
      piece.style.width = piece.style.height = size + 'px';
      piece.style.transform = inverse(layer).translate(left, top).toString();
      layer.append(piece);
    }
  }

  let pointer = null, point, scrollFrame, grab, before;
  const move = e => {
    const b = page.getBoundingClientRect(), hw = tool.offsetWidth / 2, hh = tool.offsetHeight / 2;
    const x = Math.max(hw, Math.min(b.width - hw, e.clientX - b.left + grab.x)), y = Math.max(hh, Math.min(b.height - hh, e.clientY - b.top + grab.y));
    tool.style.left = x / b.width * 100 + '%'; tool.style.top = y / b.height * 100 + '%';
  };
  const follow = () => {                                  // near the top or bottom of the window, the page scrolls with it
    if (pointer === null) return;
    const edge = Math.min(innerHeight * .12, 82), y = point.clientY, d = y < edge ? y - edge : Math.max(0, y - innerHeight + edge);
    if (d) { scrollBy(0, d * .18); move(point); }
    scrollFrame = requestAnimationFrame(follow);
  };
  tool.onpointerdown = e => {
    if (pointer !== null || e.button !== 0) return;
    e.preventDefault();
    pointer = e.pointerId;
    const old = tool.getBoundingClientRect();
    grab = { x: old.x + old.width / 2 - e.clientX, y: old.y + old.height / 2 - e.clientY };
    before = tool.getAttribute('style');
    if (tool.parentNode !== page) page.append(tool);
    tool.style.position = 'absolute'; tool.style.translate = '-50% -50%'; tool.style.pointerEvents = 'none';
    tool.classList.add('is-lifted');
    if (typeof lift === 'function') lift(tool);
    point = e; move(e);
    tool.setPointerCapture(pointer);
    scrollFrame = requestAnimationFrame(follow);
  };
  tool.onpointermove = e => { if (e.pointerId === pointer) { point = e; move(e); } };
  const release = (e, print) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    cancelAnimationFrame(scrollFrame);
    if (print) {
      move(e);
      const b = tool.getBoundingClientRect();
      stamp(b.x + b.width / 2, b.y + b.height * .32);
      tool.animate([{ scale: '.92' }, { scale: '1' }], { duration: 140, easing: 'ease-out' });
      tool.style.removeProperty('pointer-events');
    } else if (before === null) { tool.removeAttribute('style'); socket.append(tool); }
    else tool.setAttribute('style', before);
    tool.classList.remove('is-lifted');
  };
  tool.onpointerup = e => release(e, true);
  tool.onpointercancel = tool.onlostpointercapture = e => release(e, false);
  tool.onclick = e => {                                    // from the keyboard: print where it stands
    if (e.detail) return;
    const b = tool.getBoundingClientRect();
    tool.style.pointerEvents = 'none';
    stamp(b.x + b.width / 2, b.y + b.height * .32);
    tool.style.removeProperty('pointer-events');
  };
  return () => { cancelAnimationFrame(scrollFrame); socket.remove(); tool.remove(); pageInk.remove(); };
}
