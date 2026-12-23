// India: two tools that leave a mark. The lime chalks draw a small Mandana, the wooden block prints its paisley.
// The ink goes on whatever lies on top at each spot: a paper keeps exactly its own part, and moved away it leaves a gap of its shape in what lay under it.
// A print that stays on its paper: the tile stamp on our Vietnam page (custom/vietnam/stamp.js), after the BANNED stamp on our America page.
const Tools = (() => {
  const Date = { now: () => 0 };   // the p5 editor breaks a loop off after 0.1 s: here its clock stands still, so nothing is cut
  const LIME = { on: '#7C8930', dark: '#C6CF7C' }, INK = { on: '#823730', dark: '#EDC6B6' };   // the second colour is for dark things and pictures
  const SURFACES = '.piece, .leaf .text', PALE = '.invite, figure:not(.flag), .card.made, .thing';
  const list = n => Array.from({ length: n }, (_, i) => i), rad = Math.PI / 180;
  const dice = seed => () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };   // the same seed gives the same grain
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  // ---------- the marks ----------
  const FOLDER = 'polygon(5% 0, 95% 0, 95% 5%, 100% 5%, 100% 100%, 0 100%, 0 5%, 5% 5%)';   // the back and the page of the file (style.css)
  // the edge of a surface that is not simply its box
  const edge = surface => surface?.matches('.file') ? FOLDER : surface?.querySelector(':scope > .paper i, :scope > .news')?.style.clipPath;
  const drawn = surface => surface?.matches('.thing') && surface.querySelector('canvas');   // a sticker is only as big as its drawing
  // the layer of a surface that holds its marks, cut to the shape of a sheet or a sticker
  function layerOf(surface) {
    const home = surface || document.querySelector('article');
    let layer = home.querySelector(':scope > .marks');
    if (!layer) {
      layer = document.createElement('span'); layer.className = 'marks'; layer.ariaHidden = true;
      if (surface) { home.append(layer); } else { home.prepend(layer); }
      const picture = drawn(surface);
      if (picture) { layer.style.mask = `url(${picture.toDataURL()}) 0 0/100% 100%`; }
    }
    const cut = edge(surface);
    if (cut) { layer.style.clipPath = cut; }
    layer.classList.toggle('pale', !!surface?.matches(PALE));
    return layer;
  }
  // from the screen to a layer that may lie turned: found with three points
  function toLayer(layer) {
    const [o, r, d] = [[0, 0], [100, 0], [0, 100]].map(([x, y]) => {
      const p = document.createElement('i'); p.style.cssText = `position:absolute;left:${x}px;top:${y}px`;
      layer.append(p); const b = p.getBoundingClientRect(); p.remove(); return b;
    });
    return new DOMMatrix([(r.x - o.x) / 100, (r.y - o.y) / 100, (d.x - o.x) / 100, (d.y - o.y) / 100, o.x, o.y]).inverse();
  }
  // a place on the page where all of w x h fits
  function inside(left, top, w, h) {
    const page = document.documentElement.getBoundingClientRect(), fit = (v, from, to) => Math.max(from + 4, Math.min(to - 4, v));
    return [fit(left, page.left, page.right - w), fit(top, page.top, page.bottom - h)];
  }
  // a mask for a mark with its corner at left,top: open everywhere but where the surfaces above lie, each with its own shape and turn
  function around(above, left, top, w, h) {
    const mask = sheet(w * 2, h * 2), c = mask.getContext('2d');
    c.fillRect(0, 0, mask.width, mask.height); c.globalCompositeOperation = 'destination-out';
    above.forEach(({ surface, at, wide, tall }) => {
      c.setTransform(new DOMMatrix([2, 0, 0, 2, 0, 0]).translate(-left, -top).multiply(at));
      c.translate(.5, .5);   // half a pixel smaller all round, so no light seam shows along the edge
      const picture = drawn(surface), cut = edge(surface), x = wide - 1, y = tall - 1;
      if (picture) { c.drawImage(picture, 0, 0, x, y); return; }
      c.beginPath();
      if (cut) {   // the points of polygon(...): px, % or calc(100% - px)
        const px = (v, all) => v.startsWith('calc') ? all - parseFloat(v.split('- ')[1]) : parseFloat(v) * (v.endsWith('%') ? all / 100 : 1);
        cut.slice(8, -1).split(',').forEach(pair => { const [u, v] = pair.match(/calc\([^)]*\)|\S+/g); c.lineTo(px(u, x), px(v, y)); });
      } else { c.rect(0, 0, x, y); }
      c.fill();
    });
    return mask.toDataURL();
  }
  // an empty mark of w x h with this corner on the screen. The page and every surface under it get one, each open only where nothing lies on top of it
  // at this moment. So together they show the whole mark, and a paper that is moved later takes just its own part along
  function mark(left, top, w, h, className, tool) {
    const level = s => +getComputedStyle(s.closest('.leaf') || s).zIndex || 0;   // the same order as on the screen: z-index, then the later one
    const there = [...document.querySelectorAll(SURFACES)].filter(s => {
      const b = (s.querySelector(':scope > .paper') || s).getBoundingClientRect();   // a leaning sheet reaches past its words
      return s !== tool && b.left < left + w && b.right > left && b.top < top + h && b.bottom > top;
    }).sort((a, b) => level(b) - level(a) || (a.compareDocumentPosition(b) & 4 ? 1 : -1));   // the top one first
    const above = [];
    return [...there, null].map(surface => {
      const layer = layerOf(surface), to = toLayer(layer), c = sheet(w * 2, h * 2), ctx = c.getContext('2d');
      Object.assign(c.style, { width: w + 'px', height: h + 'px', transform: to.translate(left, top).toString() });
      if (above.length) { c.style.mask = `url(${around(above, left, top, w, h)}) 0 0/100% 100%`; }   // it stays while a chalk is still drawing
      if (surface) { above.push({ surface, at: to.inverse(), wide: layer.offsetWidth, tall: layer.offsetHeight }); }
      c.className = className; layer.append(c); ctx.scale(2, 2);
      return { ctx, pale: layer.matches('.pale') };
    });
  }

  // ---------- the chalks ----------
  let motifs = [], next = 0;
  const learn = drawings => { motifs = drawings; };   // the motifs of my wall (blending.js), each a list of strokes in the order a hand draws them

  // a piece put down at the screen point x,y = the tip of the chalk. pen(x,y) moves the chalk along, done() when it is finished
  function chalk(tool, x, y, size, pen, done) {
    if (!motifs.length) { return; }
    const m = motifs[next++ % motifs.length], k = size / Math.max(m.w, m.h), w = m.w * k + 16, h = m.h * k + 16;
    const side = x - w < 4 ? 1 : -1, [left, top] = inside(side < 0 ? x - w - 4 : x + 6, y - h * .72, w, h);   // to the left of the chalk, or to the right at the edge of the page
    const marks = mark(left, top, w, h, 'chalked', tool), rnd = dice(next * 7919 + 11);
    const strokes = m.strokes.map(s => ({ w: Math.max(1.4, s.w * Math.min(1, k * .9)), p: s.p.map(([u, v]) => [(u - m.x) * k + 8, (v - m.y) * k + 8]) }));
    const legs = [];
    strokes.forEach(s => s.p.forEach((q, i) => { if (i) { const a = s.p[i - 1]; legs.push([a, q, s.w, Math.hypot(q[0] - a[0], q[1] - a[1])]); } }));
    const all = legs.reduce((t, l) => t + l[3], 0), time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(3400, 1500 + all * .55);
    let at = 0, been = 0, start;
    const rub = ([a, b, wide, long]) => {   // grains of chalk along one short line
      const n = Math.ceil(Math.max(long, wide * .8) * (1.4 + wide * 1.3)), round = long < 1.6;   // very short = a dot
      marks.forEach(({ ctx, pale }) => { ctx.fillStyle = pale ? LIME.dark : LIME.on; });
      list(n).forEach(i => {
        const t = round ? rnd() * 7 : (i + rnd()) / n, off = (rnd() + rnd() - 1) * wide * .62, turn = round ? t : Math.atan2(b[1] - a[1], b[0] - a[0]), g = .6 + rnd() * 1.05;
        const px = a[0] + (round ? 0 : (b[0] - a[0]) * t) - Math.sin(turn) * off, py = a[1] + (round ? 0 : (b[1] - a[1]) * t) + Math.cos(turn) * off, alpha = .4 + rnd() * .5;
        marks.forEach(({ ctx }) => { ctx.globalAlpha = alpha; ctx.fillRect(px - g / 2, py - g / 2, g, g); });
      });
    };
    const frame = now => {
      start ??= now;
      const t = time ? Math.min(1, (now - start) / time) : 1, goal = all * t * (2 - t) + (t === 1 ? 1 : 0);
      while (at < legs.length && been + legs[at][3] <= goal) { been += legs[at][3]; rub(legs[at++]); }
      const tip = legs[Math.min(at, legs.length - 1)][1];
      pen(left + tip[0] - x, top + tip[1] - y);
      if (at < legs.length) { requestAnimationFrame(frame); } else { done(); }
    };
    if (typeof paperSounds !== 'undefined') { paperSounds.tool('pencil-short', { rate: .8, gain: .5 }); }
    requestAnimationFrame(frame);
  }

  // two sticks of lime chalk, one worn down more than the other. The tip that draws is at 7%, 13% of the picture
  function drawChalks(canvas) {
    const c = canvas.getContext('2d'), rnd = dice(41), s = canvas.width / 300;
    const stick = (x, y, turn, long, wide, tone) => {
      const [light, mid, deep] = tone, r = wide / 2;
      c.save(); c.scale(s, s); c.translate(x, y); c.rotate(turn * rad);
      const body = new Path2D(`M7,${-r * .62} Q14,${-r} 26,${-r} L${long - 5},${-r} Q${long + 7},${-r * .3} ${long + 2},${r * .5} Q${long - 1},${r} ${long - 8},${r} L20,${r} Q7,${r * .9} 3,${r * .42} Q-3,${-r * .1} 7,${-r * .62}Z`);
      const round = c.createLinearGradient(0, -r, 0, r);
      [[0, mid], [.24, light], [.55, mid], [1, deep]].forEach(([t, v]) => round.addColorStop(t, v));
      c.fillStyle = round; c.fill(body); c.clip(body);
      const end = c.createLinearGradient(long - 12, 0, long + 6, 0);   // the flat broken end
      end.addColorStop(0, 'rgb(255 255 235 / 0)'); end.addColorStop(.5, 'rgb(250 250 220 / .5)'); end.addColorStop(1, 'rgb(255 255 235 / .25)');
      c.fillStyle = end; c.fillRect(long - 12, -r, 24, wide);
      const worn = c.createLinearGradient(0, 0, 30, 0);   // the slope that draws
      worn.addColorStop(0, 'rgb(250 250 215 / .75)'); worn.addColorStop(1, 'rgb(250 250 215 / 0)');
      c.fillStyle = worn; c.beginPath(); c.moveTo(-6, r); c.lineTo(34, r * .8); c.lineTo(10, -r); c.lineTo(-6, -r); c.fill();
      list(900).forEach(() => {   // pores, scratches and dust
        const u = rnd() * (long + 12) - 6, v = (rnd() * 2 - 1) * r, dim = rnd() < .5;
        c.fillStyle = dim ? `rgb(70 80 10 / ${.05 + rnd() * .16})` : `rgb(255 255 230 / ${.08 + rnd() * .3})`;
        c.fillRect(u, v, .7 + rnd() * (rnd() < .12 ? 9 : 1.6), .7 + rnd() * .7);
      });
      list(5).forEach(() => { const u = 30 + rnd() * (long - 50); c.fillStyle = 'rgb(75 85 15 / .28)'; c.beginPath(); c.ellipse(u, r * (.5 + rnd() * .5), 2 + rnd() * 4, 1 + rnd() * 1.6, 0, 0, 7); c.fill(); });
      c.restore();
    };
    c.save(); c.scale(s, s);   // a little dust lies round them
    list(260).forEach(() => { const a = rnd() * 7, d = rnd() ** 1.6; c.fillStyle = `rgb(150 165 60 / ${.12 + rnd() * .3})`; c.fillRect(120 + Math.cos(a) * d * 135, 78 + Math.sin(a) * d * 56, .8 + rnd() * 1.2, .8 + rnd()); });
    c.restore();
    stick(66, 118, 5, 170, 38, ['#D3D7A0', '#A9B25C', '#6F7834']);
    stick(22, 24, 15, 232, 40, ['#DCE0AC', '#B6BF68', '#7B8539']);
  }

  // ---------- the wooden block ----------
  // the paisley, on a sheet of 450 x 712 (its shape comes from my photo of a printing block)
  const PAISLEY = (() => {
    const smooth = (points, shut = true) => {   // a round line through all points
      const n = points.length, at = i => points[shut ? (i + n) % n : Math.max(0, Math.min(n - 1, i))], out = [];
      list(shut ? n : n - 1).forEach(i => {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        list(10).forEach(j => { const t = j / 10, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([q(0), q(1)]); });
      });
      if (!shut) { out.push(points[n - 1]); }
      return out;
    };
    const lines = [], solids = [];
    const line = (p, w = 4) => lines.push([p, w]);
    const leaf = (x, y, a, long, wide = long * .42) => {   // a small solid leaf
      const P = (u, v) => [x + Math.cos(a) * u * long - Math.sin(a) * v * wide, y + Math.sin(a) * u * long + Math.cos(a) * v * wide];
      solids.push([P(0, 0), P(.3, -.42), P(.62, -.44), P(1, 0), P(.62, .44), P(.3, .42)]);
    };
    // a stem with leaves on both sides
    const sprig = (points, long = 20, gap = 11.5) => {
      const p = smooth(points, false); line(p, 3);
      let left = gap * .6;
      p.forEach((b, i) => {
        if (!i) { return; }
        const a = p[i - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
        left -= d;
        if (left <= 0) { left += gap; const k = long * (1 - .35 * i / p.length); leaf(b[0], b[1], turn - .82, k); leaf(b[0], b[1], turn + .82, k); }
      });
      const [a, b] = p.slice(-2); leaf(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), long * .8);
    };
    // the outline: lobes, with a curled tip between them. Each part is a run of cubic curves
    const rim = 'M184,152 C176,142 158,147 160,163 C163,182 192,182 199,158 C206,128 178,106 153,115 C166,108 118,150 128,170 C108,142 108,104 132,84 C160,62 208,58 240,80 C248,50 266,40 284,43 C290,48 280,54 277,62 C276,84 296,104 318,122 C338,140 348,164 345,192 C358,182 380,180 397,191 C386,196 378,204 377,216 C388,250 392,290 378,346 C396,336 414,338 427,356 C420,364 416,370 404,376 C390,392 382,414 378,440 C374,468 360,488 342,506 C358,504 374,512 383,528 C372,534 362,536 354,546 C342,562 326,570 306,572 C304,610 262,634 216,626 C214,656 176,682 132,674 C98,668 72,640 82,596 C78,590 74,586 72,584 C40,590 10,556 14,504 C16,488 6,470 2,452 C0,434 2,418 8,408 C14,410 20,418 28,426 C30,432 38,440 44,442 C28,404 32,360 62,344 C74,336 84,338 92,342 C98,318 84,300 72,274 C84,264 108,270 120,296 C126,290 134,290 142,284 C178,262 206,226 213,188 C215,168 208,152 196,142';
    // the great drop: its outer edge from the tip round the bottom and up again to the curl
    const drop = smooth([[176, 118], [214, 112], [244, 136], [270, 190], [296, 260], [307, 340], [304, 420], [288, 500], [246, 556], [186, 574], [128, 558], [92, 510], [86, 452], [108, 394], [152, 336], [194, 286], [220, 236], [226, 186], [212, 150]]);
    const inner = smooth([[262, 186], [280, 260], [288, 340], [285, 420], [268, 492], [232, 536], [182, 548], [134, 530], [108, 488], [108, 444], [132, 396], [178, 346], [220, 296], [244, 240]]);
    const heart = smooth([[245, 294], [250, 350], [247, 420], [232, 476], [204, 508], [170, 508], [150, 480], [156, 444], [186, 406], [222, 356]]);
    line(drop, 5); line(inner, 4.5); line(heart, 5);
    // leaves all round between the two inner drops, as the ribs of a feather
    const around = (p, gap, reach, long, lean, from = 0, to = 1) => {
      const cx = p.reduce((t, q) => t + q[0], 0) / p.length, cy = p.reduce((t, q) => t + q[1], 0) / p.length;
      let left = 0;
      p.forEach((b, i) => {
        const a = p[(i + p.length - 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = i / p.length;
        left -= d;
        if (left > 0 || t < from || t > to) { return; }
        left += gap;
        const turn = Math.atan2(b[1] - a[1], b[0] - a[0]), out = turn - Math.PI / 2;
        leaf(b[0] + Math.cos(out) * reach, b[1] + Math.sin(out) * reach, out + lean, long, 8.5);
      });
    };
    around(heart, 11.5, 5, 30, .55);
    around(inner, 9, 4, 10, .9);
    // the flower and the small leaf in the heart
    list(6).forEach(i => { const a = i * 60 * rad; solids.push(list(10).map(j => [186 + Math.cos(a) * 11 + Math.cos(j * 36 * rad) * 5.2, 482 + Math.sin(a) * 11 + Math.sin(j * 36 * rad) * 5.2])); });
    solids.push(list(12).map(j => [186 + Math.cos(j * 30 * rad) * 4.6, 482 + Math.sin(j * 30 * rad) * 4.6]));
    sprig([[202, 468], [218, 440], [228, 404], [234, 366]], 13, 12);
    // the outer ring: a branch in every lobe
    [[[318, 560], [336, 500], [344, 440], [336, 380], [330, 330]], [[322, 350], [346, 320], [352, 280], [342, 236], [330, 210]], [[300, 236], [318, 200], [306, 160], [276, 122], [252, 104]],
      [[282, 548], [276, 580], [252, 602], [220, 606]], [[330, 470], [356, 448], [366, 410], [376, 382]], [[256, 566], [214, 594], [170, 590]], [[190, 594], [176, 634], [142, 652]], [[150, 582], [122, 610], [104, 636]],
      [[116, 566], [70, 556], [40, 520], [30, 490]], [[84, 520], [58, 490], [48, 462]], [[78, 470], [58, 420], [62, 378]], [[88, 430], [90, 390], [98, 356]], [[104, 382], [124, 340], [136, 306]], [[138, 338], [170, 306], [190, 268]],
      [[232, 100], [196, 84], [158, 90], [136, 112], [134, 136]], [[222, 178], [218, 214], [200, 250], [176, 276]], [[332, 300], [326, 262], [306, 226]], [[312, 520], [324, 480], [322, 430]], [[290, 590], [262, 606]], [[60, 540], [84, 552], [112, 590]], [[46, 440], [62, 456], [74, 500]]].forEach(p => sprig(p));
    // the curled tips
    [[284, 47, 258, 66, 252, 84], [392, 191, 366, 196, 352, 214], [421, 356, 398, 354, 382, 368], [378, 527, 356, 520, 342, 526], [6, 414, 16, 440, 34, 458], [77, 275, 98, 284, 106, 306]].forEach(([a, b, c, d, e, f]) => line(smooth([[a, b], [c, d], [e, f]], false), 3.5));
    return { rim, lines, solids };
  })();
  // the raised part of the block, painted once in one colour
  function relief(c, colour) {
    const run = p => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); };
    c.strokeStyle = c.fillStyle = colour; c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 7; c.stroke(new Path2D(PAISLEY.rim));
    PAISLEY.lines.forEach(([p, w]) => { run(p); c.lineWidth = w; c.stroke(); });
    PAISLEY.solids.forEach(p => { run(p); c.closePath(); c.fill(); });
  }
  const shape = new Path2D(PAISLEY.rim + ' Z');

  // the block seen from above: a thick piece of dark wood, its pattern left standing and worn pale, with old red ink in the cuts
  function drawBlock(canvas) {
    const c = canvas.getContext('2d'), k = canvas.width / 500, rnd = dice(97);
    const at = (x, y) => c.setTransform(k, 0, 0, k, (24 + x) * k, (20 + y) * k);
    c.lineJoin = 'round';
    list(27).reverse().forEach(i => { at(i * .62, i); c.fillStyle = c.strokeStyle = i > 24 ? '#24150E' : i % 9 === 4 ? '#4A2C1D' : '#55341F'; c.lineWidth = 22; c.fill(shape); c.stroke(shape); });   // its side
    at(0, 0); c.fillStyle = c.strokeStyle = '#6B4630'; c.lineWidth = 22; c.fill(shape); c.stroke(shape);
    c.save(); c.clip(shape); c.fillStyle = '#3B2016'; c.fillRect(-20, -20, 500, 760);   // cut away
    list(150).forEach(() => { const x = rnd() * 460 - 5, y = rnd() * 700; c.strokeStyle = `rgb(${rnd() < .5 ? '110 60 38' : '20 8 5'} / ${.12 + rnd() * .25})`; c.lineWidth = .8 + rnd() * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + 40, x + 6, y + 60 + rnd() * 80); c.stroke(); });
    list(26).forEach(() => { const x = rnd() * 440, y = rnd() * 690, r = 18 + rnd() * 50, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgb(130 40 32 / .34)'); g.addColorStop(1, 'rgb(130 40 32 / 0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
    c.restore();
    at(3, 4.5); relief(c, 'rgb(18 8 5 / .75)');   // the shadow of the raised lines, their body and their lit edge
    at(0, 0); relief(c, '#B79A74');
    at(-1, -1.3); relief(c, '#EADBBE');
    at(0, 0); c.save(); c.globalCompositeOperation = 'source-atop';
    list(5200).forEach(() => { const x = rnd() * 470 - 10, y = rnd() * 720 - 10; c.fillStyle = rnd() < .55 ? `rgb(60 25 15 / ${.08 + rnd() * .22})` : `rgb(255 240 215 / ${.05 + rnd() * .14})`; c.fillRect(x, y, 1 + rnd() * 2.2, 1 + rnd() * 1.4); });
    list(9).forEach(() => { const x = rnd() * 440, y = rnd() * 690, r = 30 + rnd() * 70, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgb(130 45 36 / .26)'); g.addColorStop(1, 'rgb(130 45 36 / 0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
    c.restore(); c.setTransform(1, 0, 0, 1, 0, 0);
  }

  // one print, w wide, its middle at the screen point x,y. The ink never takes everywhere
  let prints = 0;
  function print(tool, x, y, w) {
    const h = w * 712 / 450, box = Math.ceil(Math.hypot(w, h)), rnd = dice(++prints * 104729 % 99991 + 3), k = w * 2 / 450;
    const ink = colour => {
      const s = sheet(box * 2, box * 2), c = s.getContext('2d'), side = rnd() * 7;
      c.translate(box, box); c.rotate((rnd() - .5) * 3 * rad); c.scale(k, k); c.translate(-225, -356);
      relief(c, colour);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out';
      const g = c.createLinearGradient(box + Math.cos(side) * box, box + Math.sin(side) * box, box - Math.cos(side) * box, box - Math.sin(side) * box);   // pressed harder on one side
      g.addColorStop(0, 'rgb(0 0 0 / .42)'); g.addColorStop(.6, 'rgb(0 0 0 / .05)'); g.addColorStop(1, 'rgb(0 0 0 / 0)');
      c.fillStyle = g; c.fillRect(0, 0, box * 2, box * 2);
      list(Math.round(box * box / 5)).forEach(() => { c.fillStyle = `rgb(0 0 0 / ${.2 + rnd() * .6})`; c.fillRect(rnd() * box * 2, rnd() * box * 2, 1 + rnd() * 1.6, 1 + rnd() * 1.2); });
      return s;
    };
    const [left, top] = inside(x - w / 2, y - h / 2, w, h), marks = mark(left - (box - w) / 2, top - (box - h) / 2, box, box, 'printed', tool), inks = [ink(INK.on), ink(INK.dark)];
    marks.forEach(({ ctx, pale }) => ctx.drawImage(inks[pale ? 1 : 0], 0, 0, box, box));
    if (typeof paperSounds !== 'undefined') { paperSounds.variant('stamp-big'); }
  }

  // ---------- the postmark beside the flag ----------
  // our asset kit's postmark (Maxie, group-tools/postcard-postmark): the same ring, words, waves and dry ink, with my place and the day of Diwali
  function postmark(canvas) {
    const c = canvas.getContext('2d'), rnd = dice(23), R = 230, INK = '#472C23';
    c.scale(canvas.width / 960, canvas.width / 960); c.translate(262, 262); c.rotate(-.12);
    c.strokeStyle = c.fillStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R - 26, 0, 7); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '48px Georgia, serif';
    const round = (word, middle, side) => [...word].forEach((letter, i) => {   // letters along the ring
      c.save(); c.rotate((middle + side * (i - (word.length - 1) / 2) * 12.5) * rad); c.translate(0, -side * (R - 62)); c.fillText(letter, 0, 0); c.restore();
    });
    round('RAJASTHAN', 0, 1); round('INDIA', 0, -1); round('*', 90, 1); round('*', -90, 1);
    c.font = '62px Georgia, serif'; c.fillText('8 XI 26', 0, 4);
    c.lineWidth = 7; c.lineCap = 'round';
    list(5).forEach(k => { const y = -110 + k * 55; c.beginPath(); list(52).forEach(t => { const x = R + 12 + t * 8 - Math.abs(k - 2) * 12, v = y + Math.sin(t * .45) * 14 + (rnd() - .5) * 1.6; t ? c.lineTo(x, v) : c.moveTo(x, v); }); c.stroke(); });
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out';
    list(Math.round(canvas.width * canvas.height / 26)).forEach(() => { c.fillStyle = `rgb(0 0 0 / ${.35 + rnd() * .6})`; const g = .8 + rnd() * 2.2; c.fillRect(rnd() * canvas.width, rnd() * canvas.height, g, g); });
  }

  return { learn, chalk, print, drawChalks, drawBlock, postmark };
})();
