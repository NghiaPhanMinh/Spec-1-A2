/* =========================================================================
   FOLDED PAPER  (every sheet on Afghanistan's page but the large one)

   Some sheets were folded neatly, in halves, thirds or quarters, and some carelessly:
   those folds run aslant, and may die away where they meet another. Some were never
   folded; the printed law (.law-sheet) and the postcard (.paint-sheet) never are. A few of the careless ones were also caught at a corner, which left a crease
   across it and the corner a little out of line. A few sheets have one corner, or the
   whole of one edge, torn off, the pale inside of the paper showing along the tear.
   All of it falls differently on every visit.

   A fold is a low ridge (or a valley). From one map of its height come both the light
   on the paper (a picture laid over it) and the bend in whatever is written or printed
   there: an SVG filter moves the sheet's words and pictures as far as the paper under
   them is raised. The words stay real text, and no tear reaches them.

     foldedPapers(main)   folds the sheets, each as it comes near the window;
                          returns a function that opens them flat again
     foldedPapers.copy(sheet, copy)       a sheet opened in the viewer, as a copy of itself: the same folds
     foldedPapers.view(sheet, exhibit)    the same for a picture shown larger; returns a function that
                                          folds it again when its size changes

   To change the look: edit FOLD.
   ========================================================================= */
const FOLD = {
  height: .8,    // how far the paper and its words rise at a fold: 0 = flat
  shade: .62,    // how strong the light and shadow along it are: 0 = none
  flat: .3,      // what share of the sheets was never folded
  neat: .35,     // what share was folded neatly; the rest were folded carelessly
  corners: 3,    // how many of the careless ones have a corner that was caught and bent
  tears: 5       // how many sheets have a corner or an edge torn off
};
const foldedPapers = (() => {
  const PAPERS = '.leaf .text, .sheet:not(.law-sheet, .paint-sheet), .piece-flag, .piece-walls, .piece-swatch, .beside-note .sticky';
  const AROUND = 60;                       // the maps run on past the sheet, over its shadow
  const SCALE = 24;                        // the furthest a filter can move things, both ways together, in px
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, smooth = t => t * t * (3 - 2 * t);
  const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const wave = (t, s) => { const i = Math.floor(t), f = smooth(t - i); return hash(i + s) * (1 - f) + hash(i + 1 + s) * f; };
  const shuffled = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const between = (a, b) => a + (b - a) * Math.random(), either = () => Math.random() < .5 ? -1 : 1;

  // The folds of one sheet. x, y: a point it goes through (0 to 1 across and down); turn: its direction, in
  // radians; up: 1 a ridge, -1 a valley; stops: which way along it, from where it meets the first fold, it
  // dies away; corner: it was only that corner, [0 or 1, 0 or 1], and how much of the sheet's size it took.
  function crumple(bent, text) {
    const folds = [], n = bent ? (Math.random() < .5 ? 1 : 2) : 1 + Math.floor(Math.random() * 3);
    const first = either() * between(.16, .62) + (Math.random() < .5 ? Math.PI / 2 : 0);    // aslant: never square to the sheet
    folds.push({ x: between(.36, .64), y: between(.36, .64), turn: first, up: either() });
    for (let i = 1; i < n; i++) folds.push({ x: between(.25, .75), y: between(.25, .75), turn: first + either() * between(.55, 1.35), up: either(), stops: Math.random() < .65 ? either() : 0 });
    // across a text a fold is never nearly level: it would run through a whole line of words
    if (text) folds.forEach(f => { const t = f.turn - Math.PI * Math.round(f.turn / Math.PI); if (Math.abs(t) < .42) f.turn = (t < 0 ? -1 : 1) * between(.42, .7); });
    if (bent) folds.push({ corner: [Math.random() < .5 ? 0 : 1, Math.random() < .5 ? 0 : 1], took: [between(.3, .5), between(.3, .5)], up: 1 });
    return folds;
  }

  // A sheet folded with care: square to its edges, and as good as in the middle. cross: the fold turns from
  // ridge to valley where the first one meets it, as on a sheet folded in four.
  function neatly() {
    const up = either(), lean = () => between(-.008, .008), down = (x, u) => ({ x, y: .5, turn: Math.PI / 2 + lean(), up: u, neat: true }), level = (y, u) => ({ x: .5, y, turn: lean(), up: u, neat: true });
    return shuffled([
      [down(.5, up)], [level(.5, up)],
      [level(.334, -up), level(.667, up)], [down(.334, up), down(.667, -up)],
      [level(.5, up), { ...down(.5, up), cross: true }]
    ])[0];
  }

  // The same folds on a sheet w by h: a line each, its normal pointing down or to the right, away from the light.
  function lines(folds, w, h) {
    const size = Math.sqrt(w * h), list = [];
    for (const f of folds) {
      let px, py, c, s;
      if (f.corner) {                                                              // from one edge to the other, across the corner
        const [cx, cy] = f.corner, a = Math.min(f.most || 1e9, f.took[0] * size), b = Math.min(f.most || 1e9, f.took[1] * size), x0 = cx * w, y1 = cy * h;
        const dx = cx ? a : -a, dy = cy ? -b : b, l = Math.hypot(dx, dy);          // from (x0 -+ a, corner's y) to (corner's x, y1 +- b)
        px = x0 + (cx ? -a : a); py = y1; c = dx / l; s = dy / l;
      } else { px = f.x * w; py = f.y * h; c = Math.cos(f.turn); s = Math.sin(f.turn); }
      let nx = -s, ny = c;
      if (nx + ny * 1.3 < 0) { nx = -nx; ny = -ny; }
      const line = { px, py, c, s, nx, ny, up: f.up, lit: Math.max(.6, Math.abs(nx * .6 + ny * .8)), neat: f.neat, from: -1e9, to: 1e9, flap: 0 };
      if (f.corner) line.flap = Math.sign((f.corner[0] * w - px) * nx + (f.corner[1] * h - py) * ny) || 1;
      if (f.stops && list[0]) {                                                    // up to the first fold, and only a little past it
        const o = list[0], t = ((o.px - px) * o.nx + (o.py - py) * o.ny) / ((c * o.nx + s * o.ny) || 1e-6);
        if (Math.abs(t) < size) f.stops > 0 ? line.to = t : line.from = t;
      }
      if (f.cross) line.flip = ((list[0].px - px) * list[0].nx + (list[0].py - py) * list[0].ny) / (c * list[0].nx + s * list[0].ny);
      list.push(line);
    }
    return list;
  }

  // One fold over a picture w by h, each of its pixels `step` wide and starting at `from`: add(k, lift, light,
  // line, flap). What changes along the fold and what fades away from it are worked out once each.
  function trace(f, i, size, seed, from, step, w, h, add) {
    const s = seed + i * 57, slope = Math.min(46, Math.max(13, size * .075)) * (f.flap ? .6 : 1), wide = Math.min(150, size * .24) * (f.flap ? .5 : 1);
    const FINE = 4, far = Math.ceil(Math.hypot(w, h) * step * 1.5), n = far * FINE;
    const lifts = new Float32Array(n), lights = new Float32Array(n), broken = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const d = k / FINE;
      lifts[k] = Math.exp(-d / slope);
      lights[k] = (.62 * Math.exp(-d / wide) + .38 * Math.exp(-d / (slope * .3))) * Math.min(1, d / 1.2) * f.lit;
      broken[k] = Math.exp(-d * d / .55);                                           // the crease itself: the surface broken along it
    }
    const long = far * 2, worn = new Float32Array(long), crack = new Float32Array(long), bend = new Float32Array(long);
    for (let k = 0; k < long; k++) {
      const a = k - far, ends = smooth(clamp((f.to - a) / 70 + .3)) * smooth(clamp((a - f.from) / 70 + .3));
      worn[k] = f.up * (.72 + .5 * wave(a / 60, s + 20)) * ends;                    // it was not pressed as hard everywhere
      if (f.flip != null) worn[k] *= Math.tanh((a - f.flip) / (slope * .5));
      crack[k] = (.35 + .65 * wave(a / 4.5, s + 33)) * Math.abs(worn[k]);
      bend[k] = (f.neat ? 0 : (wave(a / 90, s + 5) - .5) * 7) + (wave(a / 26, s) - .5) * 2 + (wave(a / 7, s + 9) - .5) * .9;
    }
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      const X = from + x * step - f.px, Y = from + y * step - f.py, a = Math.max(0, Math.min(long - 1, X * f.c + Y * f.s + far | 0));
      const d = X * f.nx + Y * f.ny - bend[a], q = Math.min(n - 1, Math.abs(d) * FINE + .5 | 0), up = worn[a];
      add(k, up * lifts[q], d > 0 ? -up * lights[q] : up * lights[q], crack[a] * broken[q], f.flap && d * f.flap > 0 ? clamp(d * f.flap / 3) : 0);
    }
  }

  function pictures(folds, w, h, seed) {
    const size = Math.sqrt(w * h), rise = Math.min(6.5, Math.max(2.2, size * .0105)) * FOLD.height, list = lines(folds, w, h);
    // the light, at full size: the crease is a hair's width
    const lights = new Float32Array(w * h), cracks = new Float32Array(w * h);
    list.forEach((f, i) => trace(f, i, size, seed, 0, 1, w, h, (k, _, light, line, flap) => { lights[k] += light - flap * .22 * f.flap; cracks[k] += line; }));
    const shade = document.createElement('canvas'); shade.width = w; shade.height = h;
    let g = shade.getContext('2d'), img = g.createImageData(w, h), p = img.data;
    for (let i = 0, k = 0; i < lights.length; i++, k += 4) {
      const v = lights[i] * FOLD.shade, dark = Math.max(0, -v) * 62 + cracks[i] * 58 * FOLD.shade;
      if (dark > 1 && dark >= v * 90) { p[k] = 74; p[k + 1] = 50; p[k + 2] = 34; p[k + 3] = dark; }
      else { p[k] = 255; p[k + 1] = 253; p[k + 2] = 247; p[k + 3] = Math.max(0, v) * 118; }
    }
    g.putImageData(img, 0, 0);
    // the lift, at half size: green moves things up and down, red sideways, half-way is no move. A bent corner
    // never went back quite flat: all of it is drawn in towards its crease, so the sheet's edge has a jog there.
    const map = document.createElement('canvas'), mw = map.width = Math.ceil((w + AROUND * 2) / 2), mh = map.height = Math.ceil((h + AROUND * 2) / 2);
    const mx = new Float32Array(mw * mh), my = new Float32Array(mw * mh), pull = Math.min(6, Math.max(3, size * .012)) * (FOLD.height ? 1 : 0);
    list.forEach((f, i) => trace(f, i, size, seed, -AROUND, 2, mw, mh, (k, lift, _, __, flap) => {
      mx[k] += lift * rise * .3 + flap * pull * f.flap * f.nx; my[k] += lift * rise + flap * pull * f.flap * f.ny;
    }));
    g = map.getContext('2d'); img = g.createImageData(mw, mh); p = img.data;
    for (let i = 0, k = 0; i < mx.length; i++, k += 4) { p[k] = 127.5 + mx[i] / SCALE * 255; p[k + 1] = 127.5 + my[i] / SCALE * 255; p[k + 2] = 128; p[k + 3] = 255; }
    g.putImageData(img, 0, 0);
    return [shade.toDataURL(), map.toDataURL()];
  }

  // A tear: at a corner, or along the whole of one edge. Two pictures: what is left of the sheet, and the pale torn
  // fibres along it. free: how far in from each side it may go, [across, down], so that it never takes a word.
  function torn(tear, w, h, seed, free) {
    const W = w + AROUND * 2, H = h + AROUND * 2, size = Math.sqrt(w * h), k0 = Math.min(1, .35 + size / 900), rough = (a, s) => k0 * ((wave(a / 31, s) - .5) * 13 + (wave(a / 9, s + 40) - .5) * 5 + (wave(a / 2.6, s + 80) - .5) * 2.4);
    const [cx, cy] = tear.corner, side = tear.side, room = side === 'x' ? free[0] : free[1], length = side === 'x' ? h : w;
    const legs = free[2] ? Math.min((free[0] + free[1]) / 1.35, size * .3) : size * tear.legs, a = legs * tear.shape[0], b = legs * tear.shape[1];
    const deep = Math.min(room * .62, size * .058), slant = tear.slant;
    const gone = (x, y) => {                                                        // how far inside the missing piece, in px
      const dx = cx ? w - x : x, dy = cy ? h - y : y;
      if (!side) return (1 - dx / a - dy / b) * a * b / Math.hypot(a, b) + rough((dx - dy) * .7, seed) * .6;
      const along = side === 'x' ? y : x, off = side === 'x' ? dx : dy;
      const t = clamp(along / length), more = slant > 0 ? t : 1 - t;                // torn from end to end, deeper towards one of them
      return deep * (.35 + .5 * more + .4 * (wave(along / 70, seed + 7) - .5)) + rough(along, seed) * .4 - off;
    };
    const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const left = make(), fibres = make(), lg = left.getContext('2d'), fg = fibres.getContext('2d'), L = lg.createImageData(W, H), F = fg.createImageData(W, H);
    for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) {
      const X = x - AROUND, Y = y - AROUND, t = gone(X, Y);
      L.data[k + 3] = 255 * clamp(.5 - t);
      if (t > 1 || t < -13 || X < 0 || Y < 0 || X >= w || Y >= h) continue;       // no fibres on the shadow beside the sheet
      const strip = 1.8 + 6.5 * wave((X - Y) / 13 + (X + Y) / 21, seed + 21) * wave((X + Y) / 5, seed + 27) + 1.2 * hash(X * 3.1 + Y * 7.7), inn = -t;
      const pale = clamp(strip - inn + .5), under = clamp(1 - (inn - strip) / 3.5) * .2, tone = 238 + 14 * hash(X * 1.7 + Y * 9.3);
      if (pale > .02) { F.data[k] = tone + 3; F.data[k + 1] = tone - 3; F.data[k + 2] = tone - 14; F.data[k + 3] = 240 * pale; }
      else { F.data[k] = 74; F.data[k + 1] = 50; F.data[k + 2] = 34; F.data[k + 3] = 255 * under; }
    }
    lg.putImageData(L, 0, 0); fg.putImageData(F, 0, 0);
    return [left.toDataURL(), fibres.toDataURL()];
  }

  let views = 0, viewed = null;                       // the picture open in the viewer
  let desk = null;                         // the sheets on the page now, and how to fold one: for the viewer

  function foldedPapers(main) {
    const els = [...main.querySelectorAll(PAPERS)].filter(el => !el.hidden), texts = els.filter(el => el.matches('.text')), others = els.filter(el => !el.matches('.text'));
    // how each was folded, shared out among the texts and among the rest, so both have some of every kind
    const how = new Map();
    for (const group of [texts, others]) {
      const flat = Math.round(group.length * FOLD.flat), neat = Math.round(group.length * FOLD.neat);
      shuffled(group).forEach((el, i) => how.set(el, i < flat ? 'flat' : i < flat + neat ? 'neat' : 'careless'));
    }
    // which are torn, one of the texts among them, and which careless ones bent; never both on one sheet
    const whole = shuffled(others.filter(el => !el.matches('.grille-sheet')));
    const tears = new Set([shuffled(texts)[0], ...whole].slice(0, FOLD.tears));
    const bent = new Set(shuffled(els.filter(el => how.get(el) === 'careless' && !tears.has(el))).slice(0, FOLD.corners));
    const defs = document.createElement('div');
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    main.append(defs);
    const waiting = new Set();
    let turn = 0;
    const papers = els.map((el, i) => {
      const paper = { el, id: 'paper-fold-' + i, width: 0, height: 0, seed: Math.floor(Math.random() * 9000), folds: how.get(el) === 'flat' ? [] : how.get(el) === 'neat' ? neatly() : crumple(bent.has(el), el.matches('.text')) };
      paper.own = getComputedStyle(el).filter;                                     // its shadow, where that is a filter
      if (tears.has(el)) {
        const text = el.matches('.text'), side = Math.random() < .5 ? null : Math.random() < .5 ? 'x' : 'y';
        // on the desk the tape is at the top, and a notebook page has its own turned corner at the bottom right
        const corner = [el.matches('.lined-note') ? 0 : Math.random() < .5 ? 0 : 1, text ? (Math.random() < .5 ? 0 : 1) : 1];
        paper.tear = { corner, side, slant: either(), legs: between(.16, .25), shape: [between(.75, 1.15), between(.75, 1.15)] };
      }
      // the light lies on the paper: under a text's words, inside its torn edge; over a picture or a note
      const at = el.matches('.text') ? [el.querySelector('.paper i')] : el.matches('.grille-sheet') ? [...el.querySelectorAll('.grille, .uncut')] : [el];
      paper.lights = at.map(on => {
        const light = document.createElement('span'), tape = on === el && el.querySelector(':scope > .tape');
        light.className = 'fold-light';
        tape ? tape.before(light) : on.append(light);
        return light;
      });
      return paper;
    });
    function fold(paper) {
      const { el } = paper, w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h || w === paper.width && h === paper.height) return;
      paper.width = w; paper.height = h;
      if (!paper.folds.length && !paper.tear) return;
      // a neat fold across a text goes between two of its lines, not through one
      const words = el.matches('.text') && el.querySelector('p'), row = words ? parseFloat(getComputedStyle(words).lineHeight) : 0;
      // and a bent corner stays in the margin, since its crease swallows a few pixels
      const folds = paper.folds.map(f => words && f.corner ? { ...f, most: (words.offsetLeft + words.offsetTop) * .8 } : row && f.neat && Math.abs(f.turn) < .1 ? { ...f, y: (words.offsetTop + Math.round((f.y * h - words.offsetTop) / row) * row) / h } : f);
      const [light, map] = pictures(folds, w, h, paper.seed), box = `x="${-AROUND}" y="${-AROUND}" width="${w + AROUND * 2}" height="${h + AROUND * 2}"`;
      paper.lights.forEach(l => { l.style.backgroundImage = `url(${light})`; });
      let tear = '';
      if (paper.tear) {
        const p = el.matches('.text') && el.querySelector('p');
        const [left, fibres] = torn(paper.tear, w, h, paper.seed, p ? [p.offsetLeft, p.offsetTop, true] : [w * .16, h * .16]);
        tear = `<feImage href="${left}" ${box} preserveAspectRatio="none" result="left"/><feComposite in="bent" in2="left" operator="in" result="rest"/>
          <feImage href="${fibres}" ${box} preserveAspectRatio="none" result="fibres"/><feComposite in="fibres" in2="rest" operator="atop"/>
          <feDropShadow dx=".6" dy="1.4" stdDeviation="1.3" flood-color="#1A0D0B" flood-opacity=".3"/>`;
      }
      paper.svg?.remove();
      // a new name each time, or the browser goes on using the map it had
      paper.name = ''; const name = `${paper.id}-${w}-${h}`, holder = document.createElement('div');
      holder.innerHTML = `<svg width="0" height="0"><filter id="${name}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" ${box} color-interpolation-filters="sRGB">
${folds.length ? `
        <feImage href="${map}" ${box} preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="${SCALE}" xChannelSelector="R" yChannelSelector="G" result="bent"/>` : `<feOffset in="SourceGraphic" result="bent"/>`}${tear}</filter></svg>`;
      paper.svg = holder.firstElementChild;
      defs.append(paper.svg);
      paper.name = name;
      el.style.filter = `url(#${name})` + (paper.own && paper.own !== 'none' ? ' ' + paper.own : '');
    }
    desk = { papers, fold };
    const next = () => {                                                            // one at a time, so the page never stops
      turn = 0;
      const [paper] = waiting;
      if (!paper) return;
      waiting.delete(paper);
      if (paper.el.isConnected) fold(paper);
      if (waiting.size) turn = setTimeout(next, 30);
    };
    const ask = paper => { if (paper.near) { waiting.add(paper); turn ||= setTimeout(next, 60); } };
    const near = new IntersectionObserver(seen => seen.forEach(e => { const p = papers.find(q => q.el === e.target); p.near = e.isIntersecting; ask(p); }), { rootMargin: '700px 0px' });
    let timer = 0;
    const size = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => papers.forEach(ask), 200); });
    papers.forEach(({ el }) => { near.observe(el); size.observe(el); });
    return () => {
      clearTimeout(turn); clearTimeout(timer); near.disconnect(); size.disconnect(); defs.remove(); desk = null;
      papers.forEach(({ el, lights }) => { el.style.filter = ''; lights.forEach(l => l.remove()); });
    };
  }

  const known = sheet => desk?.papers.find(p => p.el === sheet);
  foldedPapers.copy = (sheet, copy) => {
    const paper = known(sheet);
    if (!paper) return;
    desk.fold(paper);                                                               // it may not have come near the window yet
    copy.querySelectorAll('.fold-light').forEach((l, i) => { l.style.backgroundImage = paper.lights[i]?.style.backgroundImage || ''; });
    if (paper.name) copy.style.filter = `url(#${paper.name})`;
  };
  foldedPapers.view = (sheet, exhibit) => {
    const paper = known(sheet);
    if (!paper || !paper.folds.length && !paper.tear) return () => {};
    const light = document.createElement('span');
    light.className = 'fold-light';
    exhibit.append(light);
    viewed?.svg?.remove();
    const large = viewed = { ...paper, el: exhibit, id: 'viewed-fold-' + ++views, svg: null, own: 'none', width: 0, height: 0, lights: [light] };
    return () => desk && desk.fold(large);
  };
  foldedPapers.clear = exhibit => { exhibit.style.filter = ''; viewed?.svg?.remove(); viewed = null; };
  return foldedPapers;
})();
