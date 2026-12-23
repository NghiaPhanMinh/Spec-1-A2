// India: hand-written notes round the two arts, each with a thin arrow to the thing it names.
// The way of placing them (words outside the frame, a curved line across it; numbers and a list on a phone)
// comes from our group's Vietnam page: placeNotes() in countries/vietnam/postcard.js.
// Code written with AI help (Claude). Nothing here uses random(), so the pictures stay exactly as they were.

const Notes = (() => {
  const Date = { now: () => 0 };   // the p5 editor breaks a loop off after 0.1 s: here its clock stands still, so nothing is cut
  const NARROW = matchMedia('(max-width:900px) and (orientation:portrait), (max-width:760px)');
  const CALM = matchMedia('(prefers-reduced-motion: reduce)');
  const MID = [540, 1380];   // the part of the picture that a phone still shows (x, in canvas pixels)
  const stage = document.getElementById('stage'), holder = document.getElementById('taj');
  const make = (tag, name, home) => { const e = document.createElement(tag); e.className = name; home.append(e); return e; };
  const layer = make('div', 'notes', stage), key = document.createElement('ol');
  layer.setAttribute('aria-hidden', 'true'); key.className = 'note-key'; stage.querySelector('.mail').after(key);

  let list = [], now = 0, over = false, parts = [], soon = 0;   // list = the notes of this picture, now = the second of its painting, parts = the elements of each note

  // ---------- showing ----------
  // called every frame: list = the notes of the picture, t = how far its painting is
  function tick(notes, t) {
    now = t;
    if (notes !== list) { list = notes || []; place(); } else { show(true); }
  }
  function show(draw) {
    parts.forEach((els, i) => els.forEach(e => {
      if (now >= list[i].from && !e.classList.contains('on')) { e.classList.add('on'); if (draw && !CALM.matches) { e.classList.add('fresh'); } }
    }));
  }
  function empty() {
    layer.replaceChildren(); key.replaceChildren(); parts = [];
    const art = holder.querySelector('canvas'); if (art) { art.style.objectPosition = ''; }
  }
  function clear() { list = []; empty(); }
  // the card is turned over to write: the notes go at once, and come back when the picture is on top again
  function turned(isOver) {
    over = isOver; clearTimeout(soon);
    if (over) { empty(); } else { soon = setTimeout(place, CALM.matches ? 0 : 920); }
  }

  // ---------- where things are on the screen ----------
  // x, y in canvas pixels -> place in the dialog. A small probe in the picture also follows the tilt of the card
  function onStage([x, y], at) {
    const w = holder.offsetWidth, h = holder.offsetHeight, z = Math.max(w / 1920, h / 1080), probe = make('i', 'probe', holder);
    probe.style.left = (w - 1920 * z) * at + x * z + 'px'; probe.style.top = (h - 1080 * z) / 2 + y * z + 'px';
    const p = probe.getBoundingClientRect(), s = stage.getBoundingClientRect();
    probe.remove();
    return [p.left - s.left + stage.scrollLeft, p.top - s.top + stage.scrollTop];
  }
  // a narrow screen cuts the sides off: take the target in the middle part. Only if there is none, the picture slides a little inside its window
  function targets() {
    const w = holder.offsetWidth, h = holder.offsetHeight, z = Math.max(w / 1920, h / 1080), spare = w - 1920 * z, edge = 16;
    const inside = (p, at) => { const x = spare * at + p[0] * z; return x > edge && x < w - edge; };
    let at = .5;
    list.forEach(n => {
      if (spare < -1 && !inside(n.at, .5) && !(n.mid && inside(n.mid, .5))) { at = Math.min(1, Math.max(0, (w * .1 + (n.at[0] < 960 ? 0 : w * .8) - n.at[0] * z) / spare)); }
    });
    const art = holder.querySelector('canvas'); if (art) { art.style.objectPosition = at === .5 ? '' : at * 100 + '% 50%'; }
    return list.map(n => onStage(inside(n.at, at) || !n.mid ? n.at : n.mid, at));
  }

  // ---------- placing ----------
  function place() {
    empty();
    if (!list.length || over || !stage.open || !holder.offsetWidth) return;
    const narrow = NARROW.matches;
    parts = list.map(n => { const li = make('li', 'note-line', key); li.textContent = n.text; return [li]; });
    const tips = targets();   // measured after the list is there: on a phone it moves the picture
    if (narrow) {
      tips.forEach(([x, y], i) => {
        const m = make('span', 'note-mark', layer); m.textContent = i + 1;
        m.style.left = x + 'px'; m.style.top = y + 'px';
        parts[i].push(m);
      });
    } else { beside(tips); }
    show(false);
    stood = where();
  }
  // words outside the frame: every mix of sides is tried, the one with short lines that do not cross wins
  function beside(tips) {
    const S = stage.getBoundingClientRect(), rel = e => { const r = e.getBoundingClientRect(); return { l: r.left - S.left + stage.scrollLeft, t: r.top - S.top + stage.scrollTop, r: r.right - S.left + stage.scrollLeft, b: r.bottom - S.top + stage.scrollTop }; };
    const card = rel(stage.querySelector('.pc-front')), words = rel(key.nextElementSibling), W = stage.clientWidth, H = stage.clientHeight;
    const gap = Math.max(14, W * .012), end = Math.min(W - 8, words.l - 12);
    const wide = { top: Math.min(330, W * .22), bottom: Math.min(330, W * .22), left: Math.min(270, card.l - gap - 10), right: Math.min(250, end - card.r - gap) };
    const els = list.map(n => { const p = make('p', 'note-text', layer); p.textContent = n.text; return p; });
    // every note measured once for every side it could go to (null = no room there)
    const sizes = els.map(el => Object.fromEntries(Object.entries(wide).map(([side, w]) => {
      if (w < 120) return [side, null];
      el.style.maxWidth = w + 'px'; el.style.width = 'max-content';
      // the box is only as wide as its longest line, so the arrow starts at the words
      const words = document.createRange(); words.selectNodeContents(el);
      const across = Math.ceil(Math.max(...[...words.getClientRects()].map(r => r.width))) + 4;
      el.style.width = across + 'px';
      const s = { w: el.offsetWidth, h: el.offsetHeight };
      const fits = side === 'top' ? card.t - gap - s.h >= 2 : side === 'bottom' ? card.b + gap + s.h <= H - 2 : true;
      return [side, fits ? s : null];
    })));
    let best = null;
    const tried = (i, sides) => {
      if (i === list.length) {
        const got = arrange(sides, sizes, tips, card, gap, end, H);
        if (!best || got.cost < best.cost) { best = got; }
        return;
      }
      Object.keys(wide).forEach(side => { if (sizes[i][side]) { tried(i + 1, [...sides, side]); } });
    };
    tried(0, []);
    if (!best) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'note-leads'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); layer.prepend(svg);
    // the pencil of the Afghanistan page: its filter and two loose passes, from our group's custom/document-viewer.js
    svg.innerHTML = '<filter id="note-pencil" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">'
      + '<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="wave"/><feDisplacementMap in="SourceGraphic" in2="wave" scale="2.2" result="line"/>'
      + '<feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="9" result="tooth"/><feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.6" result="grain"/>'
      + '<feComposite in="line" in2="grain" operator="in"/></filter><g filter="url(#note-pencil)"></g>';
    best.boxes.forEach((b, i) => {
      const el = els[i];
      el.classList.add(b.side);
      Object.assign(el.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', maxWidth: '' });
      parts[i].push(el);
      ['line', 'head'].forEach(part => ['', ' again'].forEach(pass => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', best.leads[i][part]); path.setAttribute('pathLength', '1'); path.setAttribute('class', part + pass);
        svg.lastChild.append(path); parts[i].push(path);
      }));
    });
  }
  // one mix of sides: the boxes, their lines and what it costs
  function arrange(sides, sizes, tips, card, gap, end, H) {
    const boxes = sides.map((side, i) => {
      const { w, h } = sizes[i][side], [tx, ty] = tips[i], lean = tx < (card.l + card.r) / 2 ? -1 : 1;
      const across = side === 'top' || side === 'bottom';
      const x = across ? Math.min(end - w, Math.max(8, tx + lean * 50 - w / 2)) : side === 'left' ? card.l - gap - w : card.r + gap;
      const y = side === 'top' ? card.t - gap - h : side === 'bottom' ? card.b + gap : Math.min(H - h - 4, Math.max(4, ty - h / 2 - 26));
      return { side, x, y, w, h };
    });
    // notes on the same side move apart
    ['top', 'bottom', 'left', 'right'].forEach(side => {
      const k = side === 'top' || side === 'bottom' ? 'x' : 'y', size = k === 'x' ? 'w' : 'h', low = k === 'x' ? 8 : 4;
      const same = boxes.filter(b => b.side === side).sort((a, b) => a[k] - b[k]);
      let from = low, to = k === 'x' ? end : H - 4;
      same.forEach(b => { b[k] = Math.max(b[k], from); from = b[k] + b[size] + 26; });
      [...same].reverse().forEach(b => { b[k] = Math.min(b[k], to - b[size]); to = b[k] - 26; });
    });
    let cost = 0;
    const leads = boxes.map((b, i) => {
      const [tx, ty] = tips[i], mid = (v, a, z) => Math.min(z, Math.max(a, v));
      const from = b.side === 'top' ? [mid(tx, b.x + b.w * .25, b.x + b.w * .75), b.y + b.h + 3]
        : b.side === 'bottom' ? [mid(tx, b.x + b.w * .25, b.x + b.w * .75), b.y - 3]
        : [b.side === 'left' ? b.x + b.w + 5 : b.x - 5, mid(ty, b.y + 8, b.y + b.h - 8)];
      const dx = tx - from[0], dy = ty - from[1], len = Math.hypot(dx, dy) || 1, bend = (dx * dy > 0 ? -1 : 1) * len * .1;
      const c = [from[0] + dx / 2 - dy / len * bend, from[1] + dy / 2 + dx / len * bend];
      const way = Math.atan2(ty - c[1], tx - c[0]), tail = a => (tx - Math.cos(way + a) * 16).toFixed(1) + ' ' + (ty - Math.sin(way + a) * 16).toFixed(1);
      cost += len;
      return {
        line: 'M' + from[0].toFixed(1) + ' ' + from[1].toFixed(1) + 'Q' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1),
        head: 'M' + tail(-.5) + 'L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + 'L' + tail(.45),
        points: Array.from({ length: 21 }, (_, j) => { const t = j / 20, u = 1 - t; return [u * u * from[0] + 2 * u * t * c[0] + t * t * tx, u * u * from[1] + 2 * u * t * c[1] + t * t * ty]; })
      };
    });
    const turn = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    const cross = (p, q) => p.some((a, i) => i && q.some((c, j) => j && turn(p[i - 1], a, q[j - 1]) !== turn(p[i - 1], a, c) && turn(q[j - 1], c, p[i - 1]) !== turn(q[j - 1], c, a)));
    boxes.forEach((a, i) => {
      if (a.x < 4 || a.x + a.w > end + 1 || a.y < 0 || a.y + a.h > H) { cost += 1e6; }
      boxes.forEach((b, j) => {
        if (i === j) return;
        if (i < j && a.x < b.x + b.w + 8 && b.x < a.x + a.w + 8 && a.y < b.y + b.h + 4 && b.y < a.y + a.h + 4) { cost += 1e6; }
        if (i < j && cross(leads[i].points, leads[j].points)) { cost += 1e5; }
        if (leads[i].points.some(([x, y]) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)) { cost += 1e5; }   // a line through other words
        if (leads[i].points.some(([x, y]) => Math.hypot(x - tips[j][0], y - tips[j][1]) < 30)) { cost += 2000; }   // or over another target
      });
    });
    return { boxes, leads, cost };
  }
  // place them again only if the picture really moved or changed its size (or the letters have just arrived)
  let waiting = 0, stood = '';
  const where = () => [stage.clientWidth, stage.clientHeight, holder.offsetWidth, ...['left', 'top'].map(side => Math.round(holder.getBoundingClientRect()[side] - stage.getBoundingClientRect()[side] + (side === 'top' ? stage.scrollTop : 0)))].join();
  const again = () => { cancelAnimationFrame(waiting); waiting = requestAnimationFrame(() => { if (where() !== stood) { place(); } }); };
  const watch = new ResizeObserver(again);
  [stage, stage.querySelector('.mail'), key, key.nextElementSibling].forEach(e => watch.observe(e));
  document.fonts.addEventListener('loadingdone', place);

  // ---------- finding the things: the saree ----------
  // pic = the painting, w = the wall, z = the hanging cloth, hung = which cell of the flat saree every pixel of the picture shows
  function saree(pic, w, z, hung) {
    const { half, cell, dark, box, sw, src, bare, F: { fa, fb } } = hung, k = z.k, cw = Math.ceil(sw / 2);
    const pen = document.createElement('canvas').getContext('2d');
    const shown = (i, j) => (i >= 0 && j >= 0 && i < half.w && j < half.h ? cell[j * half.w + i] : -1);
    const flat = c => [(c % cw) * 2, Math.floor(c / cw) * 2];   // in the pixels of src; divided by k = in the design
    // where this half pixel lies in the finished picture (the watercolour moved it a little)
    const spot = (i, j) => {
      const x = (i + half.x) * 2, y = (j + half.y) * 2, o = Math.min(box[3] - 1, Math.max(0, y - box[1])) * box[2] + Math.min(box[2] - 1, Math.max(0, x - box[0]));
      return [Math.round(x - fa[o]), Math.round(y - fb[o])];
    };
    const onPaper = ([x, y]) => x > 60 && x < 1860 && y > 70 && y < 1010;
    const inMid = ([x]) => x > MID[0] && x < MID[1];

    // 1. a woman: all pixels of the picture that show her; the arrow ends on her upper body
    const differs = c => { const [u, v] = flat(c), q = (v * sw + u) * 4; return Math.abs(src[q] - bare[q]) + Math.abs(src[q + 1] - bare[q + 1]) + Math.abs(src[q + 2] - bare[q + 2]); };
    const women = z.women.map(({ o, shapes }) => {
      const mine = new Map(), all = [];
      for (let j = 0; j < half.h; j += 2) {
        for (let i = 0; i < half.w; i += 2) {
          const c = shown(i, j);
          if (c < 0 || dark[j * half.w + i] > 2.2) continue;
          const [u, v] = flat(c);
          if (Math.abs(u / k - o.x) < 260 * o.s && Math.abs(v / k - o.y) < 390 * o.s && pen.isPointInPath(shapes, u / k, v / k)) { mine.set(i + ',' + j, Math.min(90, differs(c))); all.push([i, j]); }
        }
      }
      // how clearly she shows round one place: the middle of the arrow tip must not lie on a flower that hides her
      const clear = (i, j) => [-6, -4, -2, 0, 2, 4, 6].reduce((t, a) => t + [-6, -4, -2, 0, 2, 4, 6].reduce((u, b) => u + (mine.get((i + a) + ',' + (j + b)) || 0), 0), 0) / 49;
      const onHer = all.filter(([i, j]) => onPaper(spot(i, j))), deep = onHer.filter(([i, j]) => clear(i, j) > 28);
      const pool = deep.length ? deep : onHer;
      const xs = all.map(p => p[0]), ys = all.map(p => p[1]), cx = xs.reduce((a, b) => a + b, 0) / (all.length || 1), top = ys.reduce((a, b) => Math.min(a, b), 1e9), tall = ys.reduce((a, b) => Math.max(a, b), 0) - top;
      const near = list => list.reduce((best, p) => (!best || Math.hypot(p[0] - cx, p[1] - top - tall * .4) < Math.hypot(best[0] - cx, best[1] - top - tall * .4) ? p : best), null);
      const at = near(pool), mid = near(pool.filter(([i, j]) => inMid(spot(i, j))));
      return { o, shapes, worth: all.reduce((t, [i, j]) => t + mine.get(i + ',' + j), 0), at: at && spot(...at), mid: mid && spot(...mid) };
    });
    const bestOf = key2 => women.filter(m => m[key2]).reduce((a, b) => (!a || b.worth > a.worth ? b : a), null);
    const her = bestOf('at'), herMid = bestOf('mid');

    // 2. the fabric: a busy bit of pattern, well inside the cloth and away from the women
    const [fx, fy, fw, fh] = z.pieces[3].r;
    const busy = (u, v) => {
      let sum = 0, squares = 0, n = 0, same = 0;
      for (let a = -14; a <= 14; a += 4) {
        for (let b = -14; b <= 14; b += 4) {
          const o = (Math.round(v + b) * sw + Math.round(u + a)) * 4, l = src[o] * .3 + src[o + 1] * .59 + src[o + 2] * .11;
          sum += l; squares += l * l; n++; same += Math.abs(src[o] - bare[o]) + Math.abs(src[o + 1] - bare[o + 1]) < 12 ? 1 : 0;
        }
      }
      return same < n * .97 ? 0 : Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2));
    };
    const clearOfWomen = (u, v) => women.every(m => [[0, 0], [-50, 0], [50, 0], [0, -50], [0, 50], [-35, -35], [35, 35], [35, -35], [-35, 35]].every(([a, b]) => !pen.isPointInPath(m.shapes, u / k + a, v / k + b)));
    const cloths = [];   // deep = how far round it there must still be cloth
    for (let j = 0; j < half.h; j += 7) {
      for (let i = 0; i < half.w; i += 7) {
        const c = shown(i, j), p = spot(i, j);
        if (c < 0 || !onPaper(p) || dark[j * half.w + i] > 1.6 || dark[j * half.w + i] < -1.5) continue;
        const deep = [45, 30, 18].find(r => [[-r, 0], [r, 0], [0, -r], [0, r]].every(([a, b]) => shown(i + a, j + b) >= 0));
        if (!deep) continue;
        const [u, v] = flat(c);
        if (u / k < fx + 45 || u / k > fx + fw - 45 || v / k < fy + z.over + 30 || v / k > fy + fh - 45 || !clearOfWomen(u, v)) continue;
        cloths.push({ p, rich: busy(u, v) + deep / 2 });
      }
    }
    const richest = (list2, from) => list2.reduce((best, c) => { const score = c.rich + (from ? Math.min(380, Math.hypot(c.p[0] - from[0], c.p[1] - from[1])) / 30 : 0); return !best || score > best.score ? { p: c.p, score } : best; }, null);
    const fab = richest(cloths, her && her.at), fabMid = richest(cloths.filter(c => inMid(c.p)), herMid && herMid.mid);

    // 3. a white drawing on the wall that the cloth leaves free; on a narrow screen it may be the one on the ground
    const small = Object.assign(document.createElement('canvas'), { width: 960, height: 540 }).getContext('2d', { willReadFrequently: true });
    small.drawImage(pic.cloth.canvas, 0, 0, 960, 540);
    const px = small.getImageData(0, 0, 960, 540).data, light = (x, y) => { const o = (Math.round(y / 2) * 960 + Math.round(x / 2)) * 4; return px[o] * .3 + px[o + 1] * .59 + px[o + 2] * .11; };
    const free = (x, y) => [[0, 0], [-44, 0], [44, 0], [0, -44], [0, 44]].every(([a, b]) => shown(((x + a) >> 1) - half.x, ((y + b) >> 1) - half.y) < 0);
    function drawing(strokes, inArea) {
      const points = strokes.flatMap(s => s.p).filter(([x, y]) => x > 70 && x < 1850 && y > 80 && y < 1000 && inArea(x, y));
      const near = new Map(), key3 = (x, y) => Math.floor(x / 40) + ',' + Math.floor(y / 40);
      points.forEach(([x, y]) => near.set(key3(x, y), (near.get(key3(x, y)) || 0) + 1));
      let best = null;
      points.forEach(([x, y]) => {
        if (!free(x, y)) return;
        let many = 0;
        [-40, 0, 40].forEach(a => [-40, 0, 40].forEach(b => { many += near.get(key3(x + a, y + b)) || 0; }));
        const around2 = [[-9, 0], [9, 0], [0, -9], [0, 9], [-7, -7], [7, 7]].reduce((t, [a, b]) => t + light(x + a, y + b), 0) / 6;
        let filled = 0;   // a whole motif fills a wide square, a border only a thin line of it
        for (let a = -2; a <= 2; a++) {
          for (let b = -2; b <= 2; b++) { filled += near.has(key3(x + a * 40, y + b * 40)) ? 1 : 0; }
        }
        const score = (light(x, y) - around2 * .6) * Math.sqrt(Math.min(many, 70)) * (.2 + (filled / 25) ** 2);
        if (!best || score > best.score) { best = { p: [Math.round(x), Math.round(y)], score }; }
      });
      return best;
    }
    const onWall = (x, y) => x > w.x0 + 12 && x < w.x1 - 12 && y > w.top(x) + 26 && y < w.floorY - 16;
    const ground = pic.white.filter(s => !pic.wallWhite.includes(s));
    const wall = drawing(pic.wallWhite, onWall) || drawing(ground, () => true);
    const wallMid = drawing(pic.wallWhite, (x, y) => onWall(x, y) && inMid([x])) || drawing(ground, x => inMid([x]));

    const note = (text, from, a, b) => a && { text, from, at: a, mid: b };
    return [
      note('Mandana art on the wall and the ground, drawn by the women of the house to protect the home.', 11.6, wall && wall.p, wallMid && wallMid.p),
      note('Beautiful, extravagant fabric, made by women. About 72% of India\u2019s handloom workers are women.', 22.6, fab && fab.p, fabMid && fabMid.p),
      note('The women go unnoticed in the midst of the patterns.', 24.4, her && her.at, herMid && herMid.mid)
    ].filter(Boolean);
  }

  // ---------- finding the things: the Diwali sky ----------
  // art.list = the marks of the sky, art.seen = where every woman stands, art.flames = the clay lamps; start, sky = when the sky is painted
  function sky(art, start, long) {
    const marks = art.list, inMid = ([x]) => x > MID[0] && x < MID[1];
    const covered = (p, i) => marks.some((m, j) => {
      if (j <= i) return false;
      const dx = p.x - m.x, dy = p.y - m.y, c = Math.cos(m.ang), s = Math.sin(m.ang);
      return ((dx * c + dy * s) / (m.l * .5)) ** 2 + ((dy * c - dx * s) / (m.th * .5)) ** 2 < 1;
    });
    const bright = marks.map((m, i) => ({ m, i, p: [Math.round(m.x), Math.round(m.y)], score: lum(m.col) * m.al + Math.min(70, m.th) / 260 - m.y / 2400 }))
      .filter(({ m }) => (m.k === 'dab' || m.k === 'brush' || m.k === 'flick') && m.x > 130 && m.x < 1790 && m.y > 80 && m.y < 430 && m.th > 16).sort((a, b) => b.score - a.score);
    const top = list2 => { const hit = list2.find(c => !covered(c.m, c.i)) || list2[0]; return hit && hit.p; };

    const women = art.seen, lamp = women.findIndex(m => m.k === 'lamps');
    const free = (p, from) => women.every((m, j) => j <= from || Math.hypot(p[0] - m.at[0], (p[1] - m.at[1]) * .7) > 95 * m.s);   // not hidden behind a nearer woman
    const flames = art.flames.filter(p => p[0] > 50 && p[0] < 1870 && free(p, lamp));
    const flame = list2 => list2[Math.floor(list2.length / 2)];
    const fire = flame(flames) || art.flames[2], fireMid = flame(flames.filter(inMid));
    // one of the other women: near, in the open, and not right beside the lamps
    const worth = (m, i, at) => m.s + (free(m.at, i) ? 1 : 0) + Math.min(1, Math.abs(m.at[0] - at[0]) / 500);
    const pick2 = (ok, at) => women.map((m, i) => ({ m, worth: worth(m, i, at) })).filter(({ m }) => m.k !== 'lamps' && ok(m)).sort((a, b) => b.worth - a.worth)[0];
    const her = pick2(m => m.at[0] > 90 && m.at[0] < 1830, fire), herMid = pick2(m => inMid(m.at), fireMid || fire);

    const up = top(bright), round3 = p => p && p.map(Math.round);
    return [
      up && { text: 'The sky everyone looks up at.', from: start + long * .9, at: up, mid: top(bright.filter(c => inMid(c.p))) },
      { text: 'Clay lamps, filled and lit by hand, one by one.', from: women[lamp].done, at: round3(fire), mid: round3(fireMid) },
      her && { text: 'The women who made this night, as brown as the earth. Nobody looks down.', from: her.m.done, at: round3(her.m.at), mid: herMid && round3(herMid.m.at) }
    ].filter(Boolean);
  }

  return { tick, clear, turned, saree, sky };
})();
