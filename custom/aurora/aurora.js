/* aurora.js - Iceland: the aurora seen in a dark lake, from above, painted with the group's brush (brush.js).

   Painted once, far to near, like the forest: dark water and ripples, the aurora curtains (a folded lower
   edge with hundreds of dry-brush rays above it), a few pieces of ice, a bare Icelandic shore in one corner.
   Then it moves: the curtain's layers brighten and fade on their own, the lake bends the reflection,
   reflected stars twinkle. Every painting step yields, so the page shows the painting as it grows. */

const Aurora = (() => {
  const { mark, wash, inkLine, C, ellPts } = Brush;
  const W = 1920, H = 1080;
  const P = {
    cream: [223, 210, 194], straw: [202, 178, 119], clay: [148, 108, 82], wood: [116, 80, 61], brick: [71, 44, 35], soot: [26, 13, 11],
    red: [130, 55, 48], plum: [115, 67, 88], moss: [80, 91, 63], brass: [195, 173, 93], rose: [190, 132, 127], paper: [239, 230, 216],
  };
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const m = (a, b, t) => mixc(P[a] || a, P[b] || b, t);
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

  // One aurora colour family per painting (guideline: 1–2 accents on the brown–cream base).
  // core: brightest wash, body: the band, edge: the lower rim, rays: streaks; leaves: the shore.
  const FAMILIES = {
    'moss green': { top: m('rose', 'paper', 0.15), core: m(m('moss', 'straw', .25), 'paper', 0.25), body: m('moss', 'straw', .2), edge: m('rose', 'paper', 0.05), rays: m('moss', 'paper', 0.25),
      tint: P.moss, leaves: ['moss', 'moss', 'clay', 'brick', 'straw', 'rose'] },
    'green and brass': { top: m('plum', 'paper', 0.20), core: m('brass', 'paper', 0.30), body: m('moss', 'brass', .5), edge: m('clay', 'red', .35), rays: m('brass', 'paper', 0.15),
      tint: P.moss, leaves: ['moss', 'brass', 'clay', 'wood', 'red'] },
    'green and rose': { top: m('rose', 'paper', 0.10), core: m(m('moss', 'straw', .2), 'paper', 0.25), body: P.moss, edge: m('rose', 'paper', 0.05), rays: m('rose', 'paper', 0.15),
      tint: P.moss, leaves: ['moss', 'rose', 'rose', 'clay', 'brick'] },
    'rose': { top: m('plum', 'paper', 0.15), core: m(m('rose', 'paper', 0.25), 'moss', .2), body: m('rose', 'wood', .3), edge: P.plum, rays: m('rose', 'paper', 0.20),
      tint: P.plum, leaves: ['rose', 'clay', 'plum', 'wood', 'moss'] },
    'plum dusk': { top: m('rose', 'paper', 0.05), core: m(m('plum', 'paper', 0.30), 'moss', .25), body: m('plum', 'wood', .35), edge: m('rose', 'clay', .3), rays: m('plum', 'paper', 0.15),
      tint: P.plum, leaves: ['plum', 'rose', 'brick', 'clay', 'moss'] },
    'pale gold': { top: m('rose', 'paper', 0.10), core: m('straw', 'paper', 0.35), body: m('straw', 'moss', .3), edge: m('red', 'clay', .4), rays: m('straw', 'paper', 0.20),
      tint: P.clay, leaves: ['straw', 'brass', 'clay', 'red', 'moss'] },
  };

  // Every painting mixes its own colours from the palette: which accents, how much light lifts them,
  // the water's tint, the moss and the autumn scrub. The six families above are only one way to start.
  const ACC = ['moss', 'moss', 'brass', 'rose', 'plum', 'red', 'straw', 'clay'];
  // the one colour added for the aurora only: a faded teal, so it reads as aurora and not fire
  P.teal = [104, 150, 132];
  const CORE = ['moss', 'moss', 'moss', 'teal', 'teal', 'mossstraw'], TOP = ['rose', 'plum', 'plum', 'teal', 'moss', 'red'], EDGE = ['rose', 'plum', 'red', 'rose'];
  // Light is brighter than pigment: keep a palette colour's hue, raise its strength and brightness.
  function glow(c, sat = 1.6, val = random(.72, .9)) {
    const [r, g, b] = c.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const S = Math.min(.75, (mx ? d / mx : 0) * sat + .08), V = val, C2 = V * S, X = C2 * (1 - Math.abs((h % 2 + 2) % 2 - 1)), m0 = V - C2;
    const [R, G, B] = h < 1 ? [C2, X, 0] : h < 2 ? [X, C2, 0] : h < 3 ? [0, C2, X] : h < 4 ? [0, X, C2] : h < 5 ? [X, 0, C2] : [C2, 0, X];
    return [(R + m0) * 255, (G + m0) * 255, (B + m0) * 255];
  }
  function randomFamily() {
    if (random() < 0) { const name = random(Object.keys(FAMILIES)), f = FAMILIES[name]; return { name, F: { ...f, core: glow(f.core, 1.5, .85), body: glow(f.body, 1.5, .6), top: glow(f.top, 1.5, .65), ...shoreColours(), wt: random(.05, .3) } }; }
    const ca = random(CORE), cA = ca === 'mossstraw' ? m('moss', 'straw', .3) : P[ca], tb = random(TOP), ec = random(EDGE);
    const a = ca === 'mossstraw' ? 'moss' : ca, b = tb, c = ec;
    const lift = (k, lo, hi) => m(k, 'paper', random(lo, hi));
    const F = {
      core: glow(cA, random(1.6, 2.2), random(.8, .92)),
      body: glow(mixc(cA, P.teal, random(0, .4)), random(1.5, 2), random(.52, .66)),
      top: glow(P[tb], random(1.4, 2), random(.55, .72)), edge: glow(P[ec], 1.5, random(.5, .66)), rays: glow(cA, 1.6, .75),
      tint: P[random(['moss', 'plum', 'clay', 'wood', 'brick', 'red', 'moss', 'plum'])], wt: random(.05, .35),
      ...shoreColours(),
    };
    return { name: `${a} · ${b} · ${c}`, F };
  }
  function shoreColours() {
    const moss = shuffle([m('moss', 'soot', random(.2, .45)), P.moss, m('moss', 'straw', random(.2, .45)), m('moss', 'brass', random(.3, .55)),
      m('moss', 'clay', random(.2, .45)), m('moss', 'plum', random(.15, .35)), m('straw', 'moss', random(.3, .6))]).slice(0, floor(random(3, 6)));
    const scrub = shuffle([P.red, m('red', 'clay', .5), P.brass, m('brass', 'clay', .4), P.rose, m('plum', 'red', .4), P.straw, P.plum, m('rose', 'brass', .5)]).slice(0, floor(random(3, 6)));
    return { moss, scrub };
  }

  const vary = (c, k = 10) => hex(c.map(v => v + random(-k, k)));

  // ---------- the scene: what this lake looks like ----------
  // The colours are held to the guideline, so the layouts carry the variety.
  // A curtain runs along a path (a straight line at an angle, or an arc around a point); its lower edge
  // folds along that path, and its rays lean toward the point V.
  const curtain = (o) => {
    const k1 = TWO_PI / (o.foldLen ?? random(380, 900)), fold = o.fold ?? random(.4, 1.2);
    return Object.assign({ kind: 'line', cx: W / 2, cy: H / 2, th: 0, u0: -1500, u1: 1500, back: false, k1, A: fold / k1, C: fold / k1 * random(.25, .7),
      ph: random(TWO_PI), k2: TWO_PI / random(900, 2200), B: random(40, 160), ph2: random(TWO_PI), len: random(260, 520), strength: 1, o: random(1000), gaps: 0,
      ws: random(.22, .55) * (random() < .5 ? 1 : -1), ws2: random(.04, .12), drift: random(-30, 30), warm: random() < .55 }, o);
  };
  const LAYOUTS = {
    // 1. the first one: two or three curtains across the lake
    'across the lake'() {
      const V = { x: W * random(.15, .85), y: random() < .7 ? -H * random(.5, 1.6) : H * random(1.5, 2.4) };
      const n = random() < .6 ? 2 : 3, bands = [];
      for (let i = 0; i < n; i++) bands.push(curtain({ cy: H * random(.3, .75), th: random(-.18, .18), back: i < n - 1,
        len: i < n - 1 ? random(160, 300) : random(260, 520), strength: i < n - 1 ? random(.45, .7) : 1 }));
      return { V, bands };
    },
    // 2. one long curtain corner to corner; the other half of the lake stays dark and quiet
    'diagonal'() {
      const sgn = random() < .5 ? 1 : -1, th = sgn * random(.42, .6), V = { x: W / 2 - Math.sin(th) * H * 2, y: H / 2 - Math.cos(th) * H * 2 };
      const bands = [curtain({ cx: W * random(.42, .58), cy: H * random(.42, .58), th, back: true, len: random(140, 240), strength: .5, cy2: 0 }),
        curtain({ cx: W * random(.45, .55), cy: H * random(.45, .6), th, len: random(380, 560), B: random(20, 70) })];
      bands[0].cx += Math.sin(th) * 160; bands[0].cy -= Math.cos(th) * 160;
      return { V, bands, side: sgn > 0 ? random(['tr', 'bl']) : random(['tl', 'br']) };
    },
    // (3. the corona, a round aurora straight overhead, was taken out: it read as fireworks)
    // 4. one great fold, close up: a single curtain with big hooks and curls fills the frame
    'great fold'() {
      const V = { x: W * random(.3, .7), y: -H * random(.8, 1.4) };
      return { V, bands: [curtain({ cy: H * random(.5, .66), th: random(-.12, .12), fold: random(1.6, 2.4), foldLen: random(520, 900), len: random(480, 700), B: random(30, 90) })] };
    },
    // 5. curtains stacked into the distance: small and faint at the top, big and near at the bottom
    'stacked'() {
      const V = { x: W * random(.35, .65), y: -H * random(1.2, 2) }, n = floor(random(3, 5)), bands = [];
      for (let i = 0; i < n; i++) {
        const z = (i + 1) / n;
        bands.push(curtain({ cy: H * (.14 + .72 * z) + random(-30, 30), th: random(-.08, .08), back: i < n - 1, len: 90 + 380 * z * z,
          strength: .35 + .65 * z, foldLen: 160 + 420 * z, B: 20 + 80 * z }));
      }
      return { V, bands };
    },
    // 6. far and small: a short, faint curtain high in the lake, wide dark water and big ice below (room for text)
    'far and small'() {
      const V = { x: W * random(.3, .7), y: -H * random(.6, 1.2) };
      const b = curtain({ cx: W * random(.3, .7), cy: H * random(.2, .3), th: random(-.1, .1), u0: -random(480, 720), u1: random(480, 720), len: random(220, 340), B: random(15, 40), foldLen: random(180, 320) });
      return { V, bands: [b], side: random(['bl', 'br']), floating: floor(random(5, 9)), bigIce: true };
    },
    // 7. broken: the curtain is there in pieces, with long gaps between (the day the women stopped)
    'broken'() {
      const V = { x: W * random(.2, .8), y: -H * random(.6, 1.6) };
      return { V, bands: [curtain({ cy: H * random(.4, .6), th: random(-.2, .2), gaps: random(.28, .4), len: random(360, 540), fold: random(.9, 1.6) }),
        curtain({ cy: H * random(.25, .4), th: random(-.2, .2), gaps: .5, back: true, len: random(140, 240), strength: .5 })].sort((p, q) => q.back - p.back) };
    },
  };

  // How much of the aurora lies inside the picture: the middle of each ray, where the curtain is there.
  function wellSeen(L) {
    let seen = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (const b of L.bands) {
      const lo = Math.max(b.u0, -3000), hi = Math.min(b.u1, 3000), V = b.V || L.V;
      for (let u = lo; u < hi; u += 24) {
        const e = amount(b, u); if (e < .25) continue;
        const [x, y] = edgeAt(b, u), ang = Math.atan2(V.y - y, V.x - x);
        const mx = x + Math.cos(ang) * b.len * .4, my = y + Math.sin(ang) * b.len * .4;
        if (mx < W * .07 || mx > W * .93 || my < H * .07 || my > H * .93) continue;
        seen += 24 * b.strength * Math.min(1, e);
        x0 = Math.min(x0, mx); x1 = Math.max(x1, mx); y0 = Math.min(y0, my); y1 = Math.max(y1, my);
      }
    }
    return seen >= W * .4 && Math.max(x1 - x0, y1 - y0) >= W * .3;
  }


  // ---------- colour moods: one is picked per lake and sets water, bank, path, prints and the light together ----------
  const MOODS = [
    { name: 'plum night', path: null, print: [92, 56, 72] },
    { name: 'brick red', avoid: [2, 6],
      F: () => ({ core: glow(m('brass', 'red', .3), 1.7, .86), body: glow(m('red', 'brass', .35), 1.6, .6), top: glow(P.rose, 1.6, .7), edge: glow(P.red, 1.6, .6), rays: glow(m('brass', 'rose', .3), 1.6, .8), tint: P.red,
        moss: [m('brick', 'wood', .4), m('clay', 'red', .3), m('wood', 'red', .35), m('clay', 'brick', .4)], scrub: [P.red, P.brass, m('red', 'rose', .4), P.straw] }),
      sky: { top: m('soot', 'red', .38), low: m('brick', 'red', .42), marks: [m('brick', 'red', .35), m('soot', 'clay', .3), m('wood', 'red', .3), m('brick', 'rose', .25)] },
      path: m('cream', 'rose', .28), print: [118, 52, 46] },
    { name: 'powder rose mist', avoid: [4],
      F: () => ({ core: glow(m('rose', 'paper', .5), 1.3, .9), body: glow(m('rose', 'straw', .35), 1.4, .66), top: glow(m('paper', 'plum', .35), 1.3, .72), edge: glow(P.plum, 1.4, .6), rays: glow(m('rose', 'paper', .4), 1.3, .84), tint: P.rose,
        moss: [m('moss', 'cream', .35), m('moss', 'straw', .45), m('moss', 'rose', .3), m('moss', 'cream', .55)], scrub: [P.rose, m('rose', 'cream', .4), P.brass, m('plum', 'rose', .4)] }),
      sky: { top: m('wood', 'rose', .4), low: m('clay', 'rose', .45), marks: [m('clay', 'rose', .4), m('wood', 'rose', .3), m('rose', 'plum', .4), m('clay', 'paper', .2)] },
      path: m('paper', 'rose', .2), print: [96, 62, 64] },
    { name: 'brass gold', avoid: [1],
      F: () => ({ core: glow(P.brass, 1.7, .9), body: glow(m('brass', 'straw', .4), 1.5, .64), top: glow(m('brass', 'rose', .4), 1.5, .7), edge: glow(P.clay, 1.5, .6), rays: glow(m('brass', 'paper', .3), 1.5, .84), tint: P.clay,
        moss: [m('moss', 'brass', .5), m('straw', 'moss', .4), m('clay', 'moss', .3), m('brass', 'wood', .4)], scrub: [P.brass, m('brass', 'clay', .4), P.red, P.straw] }),
      sky: { top: m('soot', 'wood', .55), low: m('brick', 'clay', .38), marks: [m('wood', 'clay', .3), m('brick', 'wood', .5), m('clay', 'brass', .2), m('soot', 'wood', .4)] },
      path: m('straw', 'cream', .5), print: [98, 66, 52] },
    { name: 'dark moss', avoid: [5],
      F: () => ({ core: glow(m('paper', 'moss', .25), 1.2, .92), body: glow(m('moss', 'paper', .3), 1.4, .62), top: glow(m('paper', 'teal', .4), 1.3, .7), edge: glow(P.moss, 1.5, .55), rays: glow(m('paper', 'moss', .3), 1.2, .86), tint: P.moss,
        moss: [m('moss', 'soot', .55), m('moss', 'soot', .35), P.moss, m('moss', 'brick', .3)], scrub: [P.brass, m('brass', 'clay', .4), P.rose, P.straw] }),
      sky: { top: m('soot', 'moss', .6), low: m('soot', 'moss', .38), marks: [m('soot', 'moss', .45), m('brick', 'moss', .4), m('soot', 'wood', .3), m('moss', 'soot', .5)] },
      path: m('cream', 'moss', .12), print: [86, 58, 78] },
  ];

  // the bank (grass) and the path are coloured on their own, so any water can meet any bank and any path
  const BANKS = [
    null,
    { under: [m('wood', 'soot', .45), m('clay', 'soot', .55)], list: [m('straw', 'wood', .5), m('clay', 'straw', .3), m('brass', 'wood', .5), m('clay', 'wood', .35), m('straw', 'clay', .5)] },
    { under: [m('brick', 'soot', .45), m('red', 'soot', .6)], list: [m('brick', 'red', .4), m('red', 'clay', .3), m('clay', 'brick', .5), m('wood', 'red', .3), m('rose', 'red', .3)] },
    { under: [m('plum', 'soot', .6), m('plum', 'soot', .75)], list: [m('plum', 'soot', .3), m('plum', 'wood', .4), m('rose', 'plum', .4), m('plum', 'moss', .3), m('plum', 'rose', .25)] },
    { under: [m('wood', 'rose', .3), m('clay', 'rose', .3)], list: [m('rose', 'clay', .3), m('rose', 'wood', .4), m('rose', 'cream', .3), m('clay', 'rose', .5), m('rose', 'straw', .3)] },
    { under: [m('moss', 'wood', .4), m('moss', 'clay', .4)], list: [m('moss', 'clay', .25), m('moss', 'cream', .22), m('moss', 'soot', .2), m('moss', 'rose', .25), m('moss', 'wood', .3)] },
    { under: [m('soot', 'wood', .3), m('soot', 'brick', .3)], list: [m('wood', 'soot', .3), m('wood', 'brick', .4), m('clay', 'wood', .4), m('brick', 'clay', .3), m('wood', 'moss', .25)] },
  ];
  const PATHS = [
    { base: m('cream', 'clay', .3), print: [92, 56, 72] },
    { base: m('paper', 'rose', .35), print: [100, 56, 62] },
    { base: m('straw', 'cream', .5), print: [96, 62, 56] },
    { base: m('moss', 'cream', .55), print: [86, 52, 70] },
    { base: m('rose', 'clay', .45), print: [72, 44, 50] },
    { base: m('wood', 'brick', .5), print: [226, 208, 186] },       // a dark path: the prints are the light ones
    { base: m('plum', 'wood', .5), print: [214, 190, 176] },
    { base: m('red', 'clay', .5), print: [230, 212, 190] },
  ];

  function plan(seed, layout) {
    const { name, F } = randomFamily();
    const mood = MOODS[(typeof window !== 'undefined' && window.__moodForce != null) ? window.__moodForce : Math.floor(rng(seed * 71 + 5)() * MOODS.length)];
    if (mood.F) Object.assign(F, mood.F(), { moody: true });
    const rr = rng(seed * 97 + 13), bi0 = (typeof window !== 'undefined' && window.__bankForce != null) ? window.__bankForce : Math.floor(rr() * BANKS.length), bi = (mood.avoid || []).includes(bi0) ? (bi0 + 2) % BANKS.length : bi0, bankPal = BANKS[bi], pi = (typeof window !== 'undefined' && window.__pathForce != null) ? window.__pathForce : Math.floor(rr() * PATHS.length), pathPal = PATHS[pi], bankName = ['moss', 'dry grass', 'rust', 'plum heather', 'blush', 'sage', 'dark wood'][bi], pathName = ['cream', 'pale rose', 'straw', 'sage', 'dusty rose', 'dark brown', 'dark plum', 'dark brick'][pi];
    if (bankPal) F.moss = bankPal.list;
    // a lake whose aurora would only show as a thin strip at the edge is drawn again (another layout,
    // unless one was asked for), so the light always reaches well into the picture
    let lay, L, tries = 0;
    do { lay = LAYOUTS[layout] ? layout : random(Object.keys(LAYOUTS)); L = LAYOUTS[lay](); } while (!wellSeen(L) && ++tries < 16);
    // the lake's banks: one or two of the four corners
    // a wide strip of land along the top or the bottom, room for people to walk across; sometimes a corner on the far side too
    const strip = random(['t', 'b']), banks = [strip, ...(random() < .4 ? [random(strip === 't' ? ['bl', 'br'] : ['tl', 'tr'])] : [])];
    const shore = random(['moss', 'moss', 'autumn', 'snow']);
    const front = L.bands[L.bands.length - 1], fp = front.kind === 'arc' ? edgeAt(front, front.u1 * .5) : [front.cx, front.cy];
    const light = { x: fp[0] + random(-120, 120), y: fp[1] + random(-80, 80) };
    return { seed, name, mood, bankPal, pathPal, bankName, pathName, layout: lay, F, bands: L.bands, V: L.V, banks, shore, light, bigIce: L.bigIce,
      floating: L.floating ?? floor(random(2, 7)), stars: floor(random(60, 160)) };
  }

  // The lower edge of a curtain is a folded ribbon along its path: it can run backwards, which makes hooks and curls.
  // t moves it: folds and S-ripples travel along the edge, the whole band sways slowly
  const edgeAt = (b, u, t = 0) => {
    let px, py, tx, ty;
    const wav = b.B * Math.sin(u * b.k2 + b.ph2 + t * b.ws2);
    if (b.kind === 'arc') {
      const a = b.p0 + u / b.R, r = b.R + wav;
      px = b.V.x + Math.cos(a) * r; py = b.V.y + Math.sin(a) * r * .85; tx = -Math.sin(a); ty = Math.cos(a);
    } else {
      tx = Math.cos(b.th); ty = Math.sin(b.th); px = b.cx + tx * u - ty * wav; py = b.cy + ty * u + tx * wav;
    }
    const ph = u * b.k1 + b.ph - t * b.ws + 3.2 * noise(u * .0021 + b.o, 5 + t * .02), f = .45 + 1.1 * noise(u * .0013 + b.o, 9 + t * .03);   // uneven folds
    return [px + tx * b.A * f * Math.sin(ph) - ty * b.C * f * Math.cos(ph), py + ty * b.A * f * Math.sin(ph) + tx * b.C * f * Math.cos(ph)];
  };
  // How much curtain hangs here: it thins, breaks, and comes back. 'gaps' cuts it into pieces.
  const amount = (b, u, t = 0) => {
    let e = Math.max(0, noise((u - t * b.drift) * .0017 + b.o, t * .01) * 1.9 - .45);
    if (b.gaps) e *= Math.max(0, (noise(u * .004 + b.o, 31) - b.gaps) * 4);
    if (b.u0 > -1500) { const d = Math.min(u - b.u0, b.u1 - u); e *= Math.max(0, Math.min(1, d / 260)); }   // short curtains fade at both ends
    return Math.min(1.6, e);
  };
  // ---------- layers ----------
  // The night the water reflects: each lake draws one of these (from its seed, so the same lake always
  // gets the same night). 'brown' is the first version, one dark brown; the others lay two or three
  // colours of night across the lake. ?sky=name shows only that one.
  const SKIES = {
    brown: null,
    plum: { top: m('soot', 'plum', .42), low: m('soot', 'brick', .5), marks: [m('soot', 'plum', .3), m('brick', 'plum', .45), m('soot', 'brick', .6), m('wood', 'plum', .4)] },
    moss: { top: m('soot', 'moss', .5), low: m('soot', 'brick', .55), marks: [m('soot', 'moss', .35), m('brick', 'moss', .4), m('soot', 'wood', .35), m('moss', 'wood', .5)] },
    dusk: { top: m('soot', 'brick', .4), low: m('brick', 'red', .35), marks: [m('brick', 'red', .3), m('soot', 'clay', .3), m('wood', 'brick', .5), m('brick', 'rose', .2)] },
    mixed: { top: m('soot', 'plum', .38), low: m('soot', 'moss', .42), marks: [m('soot', 'plum', .32), m('brick', 'plum', .4), m('soot', 'moss', .4), m('brick', 'moss', .35), m('soot', 'brick', .6), m('wood', 'clay', .3)] },
  };
  const skyAsked = (typeof location !== 'undefined' && (location.search.match(/sky=(\w+)/) || [])[1]) || '';
  function* water(s, gg) {
    if (s.mood && s.mood.sky) SKIES.mood = s.mood.sky;
    const c = gg.drawingContext, name = s.mood && s.mood.sky ? 'mood' : SKIES.hasOwnProperty(skyAsked) ? skyAsked : random(Object.keys(SKIES)), sky = SKIES[name];
    s.sky = name;
    if (!sky) {
      c.fillStyle = hex(mixc(m('soot', 'brick', random(.2, .55)), s.F.tint, random(.08, .3))); c.fillRect(0, 0, W, H);
    } else {
      // the night is not one colour: a slow change from one side of the lake to the other
      const a = random(TWO_PI), cx = W / 2, cy = H / 2, r = Math.hypot(W, H) / 2;
      const g = c.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.addColorStop(0, hex(mixc(sky.top, s.F.tint, .08))); g.addColorStop(1, hex(mixc(sky.low, s.F.tint, .08)));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      s._skyA = a;
    }
    // long low strokes along the water: never flat black, always brown
    for (let i = 0; i < 420; i++) {
      const x = random(-100, W + 100), y = random(-60, H + 60);
      let col;
      if (!sky) col = mixc(random() < .5 ? m('soot', 'brick', random(.2, .9)) : random() < .6 ? m('brick', s.F.tint, random(.1, .35)) : m('brick', 'wood', random(.2, .6)), s.F.tint, s.F.wt);
      else {
        // marks follow the change across the lake, so the colours sit in wide soft patches, not speckles
        const k = ((x - W / 2) * Math.cos(s._skyA) + (y - H / 2) * Math.sin(s._skyA)) / Math.hypot(W, H) + .5;
        const n = sky.marks.length, j = Math.max(0, Math.min(n - 1, Math.floor(k * n + randomGaussian() * .9)));
        col = mixc(sky.marks[j], s.F.tint, s.F.wt * .5);
      }
      const br = random() < .25;
      mark(gg, br ? 'bristle' : 'cloud', vary(col, 5), x, y, random(260, 620), br ? random(60, 140) : random(160, 380), br ? random(-.35, .35) : random(TWO_PI), br ? random(.08, .2) : random(.12, .3));
      if (i % 40 === 0) yield;
    }
    // one warm area of light under the aurora, the edges stay darker (guideline: one main light)
    for (let i = 0; i < 40; i++) {
      const r = random(220, 520);
      mark(gg, 'cloud', vary(m('wood', s.F.tint, .35), 6), s.light.x + randomGaussian() * 260, s.light.y + randomGaussian() * 140, r * 2, r * 1.2, random(-.2, .2), random(.1, .22));
    }
    yield;
  }

  function* aurora(s, layers) {
    const { F, V } = s, K = layers.length;
    const pick = (b, u) => layers[1 + Math.max(0, Math.min(K - 2, floor(noise(u * .006 + b.o * 3, 77) * (K - 1) * 1.5 - (K - 1) * .25 + random(-.5, .5))))];
    for (const b of s.bands) {
      const pts = [];
      for (let u = b.u0; u < b.u1; u += 3) {
        const [x, y] = edgeAt(b, u), e = amount(b, u);
        if (e <= 0.02 || x < -400 || y < -400 || x > W + 400 || y > H + 400) continue;
        const [x2, y2] = edgeAt(b, u + 1);
        // where the ribbon turns (seen edge-on) the light piles up into a bright knot
        const knot = Math.min(2.2, .35 / (.18 + Math.abs((x2 - x) * Math.cos(Math.atan2(V.y - y, V.x - x) + HALF_PI) + (y2 - y) * Math.sin(Math.atan2(V.y - y, V.x - x) + HALF_PI))));
        const ang = Math.atan2(V.y - y, V.x - x);
        pts.push({ x, y, e, knot, ang, u, g: pick(b, u), st: b.strength, len: b.len });
      }
      const st = b.strength, scale = b.back ? .75 : 1; (s._edges ||= []).push(...pts);
      // 1. haze: a soft breath of the curtain's colour above its edge
      for (let i = 0; i < pts.length; i += 14) {
        const p = pts[i], d = b.len * .45;
        mark(layers[0], 'cloud', vary(mixc(F.body, P.brick, .45), 6), p.x + Math.cos(p.ang) * d, p.y + Math.sin(p.ang) * d, b.len * 1.3, b.len * .9, p.ang, .1 * st * Math.min(1, p.e));
      }
      yield;
      yield;
    }
    soften(layers[0], .75, 4);
    s.sprites = makeSprites(F);
  }

  // Ray sprites, painted once with the brush: a soft streak with some dry texture, coloured from the
  // curtain's lower colour to its top colour and fading out toward its end. Drawn live, hundreds a frame.
  function makeSprites(F) {
    const out = [], g = createGraphics(512, 64); g.pixelDensity(1); g.unit = 1;
    // colour pairs (lower colour -> top colour): the scene's own, plus neighbours from the palette,
    // so one curtain moves through green, teal, straw-green, with rose, plum or brick-red tops
    let lows = [F.core, F.core, glow(P.teal, 1.9, .86), glow(m('moss', 'straw', .3), 1.9, .88), glow(P.moss, 2.1, .84)];
    let highs = [F.top, glow(P.rose, 1.8, .72), glow(P.plum, 2, .66), glow(P.red, 1.7, .62), glow(P.teal, 1.6, .6)];
    if (F.moody) { lows = [F.core, F.core, F.rays, F.body, mixc(F.core, F.rays, .5)]; highs = [F.top, F.top, F.edge, mixc(F.top, F.edge, .5), F.rays]; }
    const warm = [[glow(P.rose, 1.8, .78), glow(P.plum, 2, .6)], [glow(P.plum, 2, .7), glow(P.rose, 1.6, .62)], [glow(P.red, 1.8, .7), glow(P.plum, 1.8, .58)]];
    // each streak runs through 3–4 colours from bottom to top (a mixed combo, like real aurora:
    // a rosy fringe, a green body, teal, then plum or brick-red high up), different streak to streak
    const pick = (arr, not) => { let c; for (let k = 0; k < 6; k++) { c = random(arr); if (!not.includes(c)) break; } return c; };
    const pairs = [];
    for (let i = 0; i < 11; i++) {
      const warmOne = i >= 8, a1 = warmOne ? random(warm)[0] : random(lows), a2 = pick(warmOne ? highs : lows, [a1]), h1 = pick(highs, [a2]), h2 = pick(highs, [h1]);
      const stops = random() < .5 ? [a1, a2, h1] : [a1, a2, h1, h2];
      if (!warmOne && random() < .35) stops.unshift(glow(P[random(['rose', 'red'])], 1.8, .78));   // the pink lower fringe
      pairs.push(stops);
    }
    for (let i = 0; i < pairs.length; i++) {
      const stops = pairs[i];
      g.clear();
      for (let k = 0; k < 8; k++) mark(g, 'cloud', '#ffffff', random(100, 360), 32 + random(-6, 6), random(260, 440), random(30, 54), random(-.03, .03), random(.45, .75));
      for (let k = 0; k < 3; k++) mark(g, 'bristle', '#ffffff', random(140, 320), 32, random(220, 360), random(30, 50), 0, random(.25, .45));
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d');
      c.drawImage(g.elt, 0, 0);
      c.globalCompositeOperation = 'source-in';
      const gr = c.createLinearGradient(0, 0, 512, 0);
      gr.addColorStop(0, hex(mixc(stops[0], P.paper, .12)));
      stops.forEach((col, k) => gr.addColorStop(k === 0 ? .04 : .1 + .9 * k / (stops.length - 1), hex(col)));
      c.fillStyle = gr; c.fillRect(0, 0, 512, 64);
      c.globalCompositeOperation = 'destination-in';
      const fade = c.createLinearGradient(0, 0, 512, 0);
      fade.addColorStop(0, 'rgba(0,0,0,.5)'); fade.addColorStop(.06, 'rgba(0,0,0,1)'); fade.addColorStop(.45, 'rgba(0,0,0,.75)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = fade; c.fillRect(0, 0, 512, 64);
      out.push(cv);
    }
    // the glow that gathers along the lower edge
    const e = document.createElement('canvas'); e.width = e.height = 128; const ec = e.getContext('2d');
    const rg = ec.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, hex(mixc(F.core, P.paper, .3))); rg.addColorStop(.4, hex(F.core) + '88'); rg.addColorStop(1, hex(F.core) + '00');
    ec.fillStyle = rg; ec.fillRect(0, 0, 128, 128);
    const h = document.createElement('canvas'); h.width = h.height = 128; const hc = h.getContext('2d');
    const hg = hc.createRadialGradient(64, 64, 0, 64, 64, 64); hg.addColorStop(0, hex(glow(P[random(['rose', 'red', 'plum', 'rose'])], 1.9, .8)) + 'cc'); hg.addColorStop(1, hex(F.edge || F.core) + '00');
    hc.fillStyle = hg; hc.fillRect(0, 0, 128, 128);
    g.remove();
    return { rays: out.slice(0, 8), warm: out.slice(8), edge: e, hem: h };
  }

  // Draw the curtains as they are at time t: folds travel along the edge, rays flicker and flare upward,
  // patches brighten and dim on their own rhythm (lvl[k] also carries the strike).
  function liveAurora(o, c, t, lvl, calm) {
    const s = o.scene, V = s.V, sp = s.sprites, K = lvl.length;
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    o.edgePts = [];                                   // where the curtains' edges are this frame (for mending)
    const threads = [];
    for (const [bi, b] of s.bands.entries()) {
      const step = b.back ? 13 : 10, scale = b.back ? .75 : 1, M = mendOf(o, bi, b);
      let prev = null, thread = null;
      for (let u = b.u0; u < b.u1; u += step) {
        const e0 = amount(b, u, t), mv = M ? M[Math.max(0, Math.min(M.length - 1, Math.floor((u - b.u0) / MEND_BIN)))] : 0;
        let [x, y] = edgeAt(b, u, t);
        if (o.pulls?.length) { const [px, py] = pullAt(o, x, y, t); x += px; y += py; }
        const onScreen = !(x < -300 || y < -300 || x > W + 300 || y > H + 300);
        if (onScreen) o.edgePts.push([bi, u, x, y]);
        // mended light: where the sky leaves a gap, the touched water fills it, a little brighter
        const e = Math.max(e0, mv * 1.1), mended = Math.max(0, mv - e0);
        if (mended > .12 && onScreen) { (thread ||= []).push([x, y, mended]); } else if (thread) { threads.push(thread); thread = null; }
        if (e <= .03) { prev = null; continue; }
        if (!onScreen) { prev = null; continue; }
        const grp = 1 + Math.min(K - 2, Math.floor(noise(u * .004 + b.o * 3, 77) * (K - 1) * 1.4)), pulse = .6 + .6 * noise(grp * 9.7, t * .25);
        const lv = lvl[grp] * calm * pulse * (o.sparks?.length ? .08 + .92 * presence(o, bi, u) : 1) * (1 + .35 * mended); if (lv < .02) { prev = [x, y]; continue; }
        const ang = Math.atan2(V.y - y, V.x - x);
        let knot = 1;
        if (prev) { const dx = x - prev[0], dy = y - prev[1], across = Math.abs(dx * Math.cos(ang + HALF_PI) + dy * Math.sin(ang + HALF_PI)) / step; knot = Math.min(2.4, .3 / (.12 + across)); }
        prev = [x, y];
        // rays flicker and travel sideways; their length flares
        const fl = noise(u * .02 - t * .9 * Math.sign(b.ws), t * 1.3 + b.o);
        const L = b.len * (.5 + 1.9 * noise(u * .03 + t * .12, b.o) ** 1.3) * (.6 + .5 * Math.min(1, e)) * (.7 + .7 * fl);
        const a = Math.min(1, (.3 + .8 * fl * Math.min(1.3, e) * (.6 + .4 * knot)) * b.strength * lv);
        const set = b.back && b.warm ? sp.warm : sp.rays, zone = noise(u * .0022 + b.o * 2, t * .04), jit = (Math.floor(u / step) * 7919 & 0x7fffffff) % 3;
        const spr = set[Math.floor(Math.min(.999, Math.max(0, zone * 1.35 - .17)) * set.length)], hgt = (26 + 26 * fl) * scale;
        c.setTransform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), x, y);
        c.globalAlpha = a; c.drawImage(spr, -10, -hgt / 2, L, hgt);
        c.globalAlpha = Math.min(1, .5 * e * knot * b.strength * lv); c.drawImage(sp.edge, -24 * scale, -18 * scale, 48 * scale, 36 * scale);
        if (e > .25) { c.globalAlpha = .26 * b.strength * lv * (.5 + .5 * noise(u * .004 + b.o, 3)); c.drawImage(sp.hem, -30 * scale, -10 * scale, 36 * scale, 28 * scale); }
      }
      if (thread) threads.push(thread);
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // the thread that holds a mend: a fine warm line along the mended edge, glinting here and there
    for (const th of threads) {
      if (th.length < 2) continue;
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const [w, col] of [[5, 'rgba(195,173,93,'], [1.6, 'rgba(255,246,222,']]) {
        for (let i = 1; i < th.length; i++) {
          const a = Math.min(1, th[i][2] * 1.4) * (w > 3 ? .25 : .85);
          c.strokeStyle = col + a + ')'; c.lineWidth = w;
          c.beginPath(); c.moveTo(th[i - 1][0], th[i - 1][1] + 3); c.lineTo(th[i][0], th[i][1] + 3); c.stroke();
        }
      }
      for (let i = 0; i < th.length; i += 4) {
        const g = Math.max(0, Math.sin(t * 3 + i * 1.7)) ** 6 * th[i][2];
        if (g > .05) { c.fillStyle = `rgba(255,250,236,${g})`; c.beginPath(); c.arc(th[i][0], th[i][1] + 3, 2.4, 0, TWO_PI); c.fill(); }
      }
    }
  }

  function* surface(s, gg) {
    // reflected stars, tiny and warm
    s.glints = [];
    for (let i = 0; i < 140; i++) { const x = s.light.x + randomGaussian() * 420, y = s.light.y + randomGaussian() * 200; s.glints.push({ x, y, w: random(6, 22), p: random(TWO_PI), sp: random(1.5, 4) }); }
    s.starList = [];
    for (let i = 0; i < s.stars; i++) s.starList.push({ x: random(W), y: random(H), r: random() < .1 ? random(2.5, 3.6) : random(.8, 2.2), a: random(.35, .85), p: random(TWO_PI), sp: random(.6, 2) });
    // ripples: thin broken lines, a little lighter where they cross the light
    for (let i = 0; i < 70; i++) {
      const y = random(H), x0 = random(-100, W), len = random(120, 520), pts = [];
      for (let x = x0; x < x0 + len; x += 18) pts.push([x, y + Math.sin(x * .02 + i) * 2.5]);
      const lit = Math.exp(-((Math.hypot(x0 + len / 2 - s.light.x, (y - s.light.y) * 1.6) / 520) ** 2)) * .8;
      inkLine(gg, pts, random(.6, 1.2), hex(mixc(m('wood', 'clay', .4), s.F.core, Math.min(1, lit))), 25 + lit * 60, .9);
    }
    yield;
  }

  // The banks, as Icelandic lake shores look from a drone: moss grown over lava in round cushions with dark
  // cracks between them, a strip of black gravel at the water, stones half in the water, a pale band of
  // shallow water over drowned stones, tufts of sedge, and in autumn patches of red and gold scrub.
  // Colours mix across the whole palette, at different strengths for the details.
  const MOSS = [m('moss', 'soot', .35), P.moss, m('moss', 'straw', .3), m('moss', 'brass', .45), m('moss', 'clay', .3)];
  const SCRUB = [P.red, m('red', 'clay', .5), P.brass, m('brass', 'clay', .4), P.rose, m('plum', 'red', .4), P.straw];
  function* shore(s, gg) {
    for (const corner of s.banks) yield* bank(s, gg, corner);
  }
  function* bank(s, gg, corner) {
    // corner: 'tl', 'tr', 'bl', 'br' (a bank round a corner) or 't', 'b' (a strip of land along that whole edge)
    const strip = corner.length === 1;
    const o = random(1000), sx = corner[1] === 'l' ? 1 : -1, sy = corner[0] === 't' ? 1 : -1, cx = sx > 0 ? 0 : W, cy = sy > 0 ? 0 : H;
    const R0 = H * random(.38, .62) * (strip ? .8 : 1), stretch = random(1.2, 2);
    // the waterline: bays and capes around the corner, or a gentler shore along the strip
    const R = strip ? a => R0 * (.75 + .5 * noise(a * 1.4 + o)) + (noise(a * 4 + o, 2) - .5) * 150 + (noise(a * 9 + o, 4) - .5) * 80 + (noise(a * 25 + o, 6) - .5) * 26
      : a => R0 * (.45 + .9 * noise(a * 1.4 + o) ** 1.3) + (noise(a * 7 + o, 4) - .5) * 110 + (noise(a * 25 + o, 6) - .5) * 30;
    // a runs along the shore (0 .. HALF_PI), r is the distance from the frame's edge
    const pt = strip ? (a, r) => [-60 + (W + 120) * (a + .1) / (HALF_PI + .2), cy + sy * r] : (a, r) => [cx + sx * Math.cos(a) * r * stretch, cy + sy * Math.sin(a) * r];
    const line = []; for (let a = -.1; a <= HALF_PI + .1; a += .025) line.push(pt(a, R(a)));
    const land = strip ? [...line, [W + 60, cy], [-60, cy]] : [...line, [cx, cy]];
    const inside = (k = 1) => { const a = random(-.05, HALF_PI + .05), r = R(a) * (1 - random() ** k); return [...pt(a, r), R(a) - r, a]; };   // x, y, distance to water, angle
    const out = (a, d) => { const r = R(a) + d; return pt(a, r); };
    const toWater = strip ? () => Math.atan2(sy, 0) : a => Math.atan2(sy * Math.sin(a), sx * Math.cos(a) * stretch);
    walksAlong(s, corner, pt, R);
    (s.bankGeo ||= []).push({ pt, R, corner });

    // 1. in the water: the bank's soft reflection, then the pale shallows with drowned stones
    const far = []; for (let a = -.1; a <= HALF_PI + .1; a += .05) far.push(out(a, 10 + noise(a * 5 + o, 7) ** 2 * 190));
    wash(gg, [...line, ...far.reverse()], hex(m('soot', 'brick', .25)), 5, 14, 1.6, 0);
    const shal = []; for (let a = -.1; a <= HALF_PI + .1; a += .05) shal.push(out(a, 18 + noise(a * 4 + o, 9) * 50));
    wash(gg, [...line, ...shal.reverse()], hex(m('wood', 'moss', .45)), 10, 16, 1, .5);
    for (let i = 0; i < 40; i++) { const a = random(HALF_PI), [x, y] = out(a, random(4, 60)); mark(gg, 'dab', vary(m('soot', 'moss', .3), 8), x, y, random(14, 40), random(10, 26), random(TWO_PI), random(.2, .4)); }
    yield;
    // 2. the land: dark lava under everything
    wash(gg, land, hex(s.bankPal ? s.bankPal.under[0] : m('soot', 'brick', .3)), 18, 20, .8, 1);
    wash(gg, land, hex(s.bankPal ? s.bankPal.under[1] : m('soot', 'moss', .2)), 12, 16, .9, .6);
    // black gravel along the water
    for (let i = 0; i < 260; i++) {
      const a = random(-.05, HALF_PI + .05), d = random(0, 34), [x, y] = pt(a, R(a) - d);
      mark(gg, 'dab', vary(random([m('soot', 'wood', .3), m('soot', 'clay', .25), m('brick', 'wood', .5)]), 10), x, y, random(6, 16), random(5, 12), random(TWO_PI), random(.5, .85));
    }
    yield;
    // 3. moss cushions: shadow under each, a body, a lit top; crowded so dark cracks are left between them
    const cushions = s.shore === 'snow' ? 110 : 260;
    for (let i = 0; i < cushions; i++) {
      const [x, y, d] = inside(.8); if (d < 34) continue;
      const r = 10 * Math.exp(random(0, 2.3)), c = random(s.F.moss || MOSS), a = random(TWO_PI);
      mark(gg, 'dab', hex(m('soot', 'brick', .2)), x + 6, y + 8, r * 2.1, r * 1.7, a, .5);
      mark(gg, 'dab', vary(c, 10), x, y, r * 2, r * 1.6, a, .85);
      mark(gg, 'cloud', vary(mixc(c, P.straw, .35), 10), x - r * .3, y - r * .3, r * 1.2, r * .9, a, .45);
      if (i % 40 === 0) yield;
    }
    // autumn: patches of red and gold scrub (dwarf birch, bearberry, heather)
    if (s.shore === 'autumn' || random() < .4) for (let k = 0, n = s.shore === 'autumn' ? 9 : 3; k < n; k++) {
      const [x0, y0, d] = inside(.9); if (d < 40) continue;
      const c = random(s.F.scrub || SCRUB);
      for (let j = 0; j < 22; j++) mark(gg, random() < .6 ? 'spray' : 'dab', vary(c, 14), x0 + randomGaussian() * 40, y0 + randomGaussian() * 30, random(24, 60), random(20, 50), random(TWO_PI), random(.55, .85));
    }
    // snow: patches lying in the hollows
    if (s.shore === 'snow') for (let k = 0; k < 9; k++) {
      const [x, y, d] = inside(.7); if (d < 30) continue;
      wash(gg, ellPts(x, y, random(30, 85), random(20, 50), 12), vary(m(m('paper', 'cream', .5), 'wood', .35), 6), 14, 12, 1.4, .4);
    }
    yield;
    // 4. stones at the water's edge, half in it, lit from the top left
    for (let i = 0; i < 22; i++) {
      const a = random(-.02, HALF_PI + .02), [x, y] = pt(a, R(a) + random(-20, 16)), r = random(10, 30), q = random(TWO_PI);
      mark(gg, 'dab', hex(P.soot), x + 4, y + 6, r * 2.1, r * 1.5, q, .45);
      mark(gg, 'dab', vary(m('soot', 'brick', .5), 8), x, y, r * 2, r * 1.4, q, .9);
      mark(gg, 'dab', vary(m('clay', 'paper', .2), 10), x - r * .35, y - r * .35, r * .9, r * .45, q, .55);
    }
    // the wet line where the water meets the land
    inkLine(gg, line, 2.2, hex(m('paper', 'moss', .4)), 110, 1.5);
    yield;
    // small things on the moss: crowberry and willow leaves, cotton grass, crisp stalks
    for (let i = 0; i < 90; i++) {
      const [x, y, d] = inside(.6); if (d < 20) continue;
      mark(gg, 'spray', vary(random([...(s.F.scrub || SCRUB), ...(s.F.moss || MOSS)]), 12), x, y, random(18, 40), random(16, 34), random(TWO_PI), random(.6, .9));
    }
    for (let i = 0; i < 40; i++) {
      const [x, y, d] = inside(.5); if (d < 16) continue;
      const a = random(TWO_PI), L = random(14, 34);
      inkLine(gg, [[x, y], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y + Math.sin(a) * L, .4]], 1.2, hex(m('straw', 'clay', random())), 200, .6);
      if (random() < .5) mark(gg, 'dab', vary(m('paper', 'cream', .2), 5), x + Math.cos(a) * L, y + Math.sin(a) * L, 9, 8, random(TWO_PI), .9);
    }
    yield;
    // 5. sedge and lyme grass in tufts near the water, leaning out; their reflections already sit in the dark band
    for (let k = 0; k < 16; k++) {
      const a = random(-.02, HALF_PI + .02), [x0, y0] = pt(a, R(a) - random(6, 40)), ang = toWater(a), c = random(['straw', 'brass', 'clay', 'moss', 'rose', 'red', 'plum']), big = random(.7, 1.3);
      for (let j = 0, n = floor(random(6, 12)); j < n; j++) {
        const len = random(80, 170) * big, t = ang + random(-.8, .8);
        mark(gg, 'blade', hex(m('soot', c, .35)), x0 + Math.cos(t) * 10, y0 + Math.sin(t) * 10 + 30, len * .8, len * .15, t, .3);   // its reflection
        (s.blades ||= []).push({ col: vary(m(c, 'straw', random(0, .35)), 8), x: x0, y: y0, len, w: len * .15, ang: t, a: random(.7, .95), seed: floor(random(1e9)), head: random() < .04 });
      }
    }
    yield;
  }

  // ---------- footprints along the shore ----------
  // People have walked along the water. Their prints hold a little water, and in it the same aurora as the lake
  // (the prints are cut out of the front plane, so the living light shows through them and moves with the rest).
  // 1 to 3 walks a lake; some stop partway. They use their own random numbers, so nothing else in a lake changes.
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // Measured from real walking, in boot lengths (a boot ~27 cm): one step ~2.7 boot lengths (step 0.68–0.85 m),
  // each foot ~0.2 boot lengths either side of the line of walking (walking base ~10 cm), toes turned out ~7°.
  // Winter in Iceland, so boots: a separate heel and forefoot with the instep between, deepest under the heel and ball.
  // Two people walking together keep ~2.5 boot lengths apart, out of step.
  const MARCH_SEG = 6, MARCH_STEP = 1.15;                  // the march lights in 6 stretches, one step every 1.15 s
  const BOOT = 30;                                         // a boot print's length in print units (k scales it to pixels)
  // A march: two to four people crossing the strip of land from one side of the picture to the other, side by side,
  // all the same way. Now and then one of them stops partway (the gap), and the others walk on.
  function walksAlong(s, corner, pt, R) {
    s.prints ||= []; s.paths ||= [];
    if (corner.length !== 1) return;                                       // only on the strip
    const rnd = rng(s.seed * 7 + corner.charCodeAt(0) * 31);
    const sy = corner === 't' ? 1 : -1, cy = sy > 0 ? 0 : H;
    let minR = 1e9; for (let a = -.1; a <= Math.PI / 2 + .1; a += .01) minR = Math.min(minR, R(a));
    const k = 1.5 + rnd() * .18, L = BOOT * k, dir = rnd() < .5 ? 1 : -1;
    // a narrower path (water, moss bank, path to the frame's edge), full of people
    const ph0 = rnd() * 6, bow0 = 8 + rnd() * 12, lo = -70, hi = Math.max(150, Math.min(minR * .62, 240)), people = 9 + Math.floor(rnd() * 5);
    s.walk = { cy, sy, lo, hi, ph0, bow0 }; s.paths = [];
    const lamps = s.lamps = [], gap = 360 + rnd() * 140; let lx = -60 + rnd() * gap;
    const aOf = x => (x + 60) / (W + 120) * (Math.PI / 2 + .2) - .1;
    for (; lx < W + 60; lx += gap * (.9 + rnd() * .2)) {
      const f = Math.sin(lx * .0021 + ph0) * bow0, a = aOf(lx), d = Math.min(hi + 18, R(a) - 24);
      lamps.push({ x: lx, y: cy + sy * (d + f), toWater: d > (lo + hi) / 2 });
    }
    // A crowd, not a procession: everyone has their own pace, their own sway and their own stride, a stride that is never the same twice;
    // some join late, some stop, some hesitate, and they drift across the path as they go.
    const fpath = x => Math.sin(x * .0021 + ph0) * bow0;
    for (let j = 0; j < people; j++) {
      const r0 = rnd(), type = r0 < .26 ? 'boot' : r0 < .46 ? 'sneaker' : r0 < .6 ? 'heel' : r0 < .68 ? 'block' : r0 < .8 ? 'clog' : r0 < .9 ? 'flip' : 'flat';
      const pace = { boot: 1, sneaker: 1.03, flat: .98, heel: .84, block: .9, clog: .9, flip: .88 }[type];
      const kw = k * (.84 + rnd() * .12) * (type === 'heel' || type === 'block' ? .96 : 1), Lw = BOOT * kw, stepMean = Lw * (1.75 + rnd() * .5) * pace;
      const d0 = 38 + ((j + rnd()) / people) * (hi - 38 - 34);                // spread across the width of the path, but at random
      const swayA = 5 + rnd() * 14, swayF = .0012 + rnd() * .004, swayP = rnd() * 6, drift = 10 + rnd() * 22, driftP = rnd() * 100;
      const joins = rnd() < .35 ? rnd() * .55 : 0, stops = rnd() < .3 ? .45 + rnd() * .5 : 1;      // fractions of the way across
      const yAt = x => { const t = x * .003 + driftP; return Math.max(18, Math.min(hi - 18, d0 + swayA * Math.sin(x * swayF + swayP) + (noise(t) - .5) * 2 * drift)) + fpath(x); };
      let x = dir > 0 ? -80 + joins * (W + 160) : W + 80 - joins * (W + 160), side = rnd() < .5 ? 1 : -1;
      x += dir * rnd() * stepMean;
      for (let guard = 0; guard < 200; guard++) {
        const frac = dir > 0 ? (x + 80) / (W + 160) : 1 - (x + 80) / (W + 160);
        if (frac > stops || frac > 1.02 || frac < -.02) break;
        const y0 = cy + sy * yAt(x), y1 = cy + sy * yAt(x + dir * 6), ang = Math.atan2(y1 - y0, dir * 6), nx = -Math.sin(ang), ny = Math.cos(ang);
        side = -side;
        if (x > -30 && x < W + 30 && rnd() > .04) {
          const base = Lw * (.1 + rnd() * .12), kk = kw * (.94 + rnd() * .12);
          s.prints.push({ x: x + nx * side * base, y: y0 + ny * side * base, ang: ang + side * (.1 + (rnd() - .5) * .16) + (rnd() - .5) * .1, k: kk, type, side, wob: rnd() * 1000, row: j, shift: rnd() * .6, frac });
        }
        let sd = stepMean * (.72 + rnd() * .6); if (rnd() < .07) sd *= 1.8;      // a hesitation
        x += dir * sd;
      }
    }
  }
  // a boot print, heel at -15, toe at +15 along its own direction; +y is the outer side of this foot
  const FORE = [[-1, 4.4], [3, 6.4], [8, 6.9], [12, 5.8], [14.6, 3], [15, -.5], [13.8, -4], [10.5, -6.6], [5, -7], [0, -5.6], [-2, -4.4], [-2.4, 0]];
  const HEEL = [[-15, 0], [-14.3, 3.8], [-11.5, 5.3], [-7.4, 5.2], [-6.4, 2], [-6.4, -2.4], [-7.6, -5], [-11.5, -5.3], [-14.3, -3.8]];
  const ARCH = [[-6.4, 3.8], [-1, 4.4], [-2.4, 0], [-2, -4.4], [-6.4, -4.2]];
  // Other shoes, in the same frame (heel at -15, toe at +15): a trainer is one continuous sole, a flat or ballet shoe is slim and round,
  // a heel leaves a pointed forefoot and a small dot (stiletto) or a square (block heel), a clog is a thick rounded sole with a heel pad,
  // and a flip-flop leaves a thin sole with the Y of its strap between the big toe and the next.
  const SNEAKER = [[-15, 0], [-14, 3.4], [-11, 4.6], [-6, 3.6], [-2, 4], [3, 6], [8, 6.8], [12.5, 5.6], [14.8, 2.6], [15, -.5], [13.6, -4.2], [9, -6.4], [3, -6.2], [-2, -4], [-6, -3.4], [-11, -4.6], [-14, -3.4]];
  const FLAT = [[-14, 0], [-13.2, 2.8], [-10, 3.8], [-5, 3.4], [-1, 4], [4, 5.4], [9, 5.8], [13, 4.4], [14.8, 1.8], [14.8, -1.2], [13, -4], [9, -5.6], [4, -5.4], [-1, -3.8], [-5, -3.2], [-10, -3.8], [-13.2, -2.8]];
  const POINT = [[-2, 0], [-1, 3.2], [3, 4.6], [8, 4.2], [12.5, 2.2], [15.5, .2], [12.5, -1.6], [8, -3.6], [3, -4.2], [-1, -3]];
  const STILETTO = Array.from({ length: 8 }, (_, i) => [-12.5 + Math.cos(i / 8 * 6.283) * 1.4, Math.sin(i / 8 * 6.283) * 1.4]);
  const BLOCK = [[-14.6, -2.6], [-14.6, 2.6], [-10.6, 2.6], [-10.6, -2.6]];
  const CLOG = [[-14, 0], [-13.2, 4], [-9, 5.8], [-3, 5.6], [3, 6.4], [9, 6.8], [13.4, 5], [14.8, 1.5], [14.8, -2], [13, -5], [8, -6.8], [2, -6.6], [-3, -5.6], [-9, -5.6], [-13, -4]];
  const CLOGHEEL = [[-14, 3.2], [-8.5, 3.8], [-8.5, -3.8], [-14, -3.2]];
  const FLIPY = [[4.8, 0], [9.2, 5], [10.4, 3.9], [6, -.2], [10.4, -3.9], [9.2, -5]];
  const SHAPES = {
    boot: { F: FORE, H: HEEL, A: ARCH, nh: .8 }, sneaker: { F: SNEAKER, H: [], A: [], nh: 1 }, flat: { F: FLAT, H: [], A: [], nh: 1 },
    heel: { F: POINT, H: STILETTO, A: [], nh: 1 }, block: { F: POINT, H: BLOCK, A: [], nh: 1 }, clog: { F: CLOG, H: CLOGHEEL, A: [], nh: 1 }, flip: { F: FLAT, H: [], A: FLIPY, nh: 1 },
  };
  function printShape(p, part, grow = 1) {
    const sh = SHAPES[p.type || 'boot'], pts = sh[part] || [];
    if (!pts.length) return [];
    const k = p.k, ca = Math.cos(p.ang), sa = Math.sin(p.ang), sd = p.side || 1, cx = pts.reduce((a, q) => a + q[0], 0) / pts.length;
    return pts.map(([x, y], i) => { const j = 1 + (noise(p.wob + i * .4) - .5) * .3, gx = cx + (x - cx) * grow, gy = y * grow * (part === 'H' ? sh.nh : .93); const X = gx * k * j, Y = gy * sd * k * j; return [p.x + X * ca - Y * sa, p.y + X * sa + Y * ca]; });
  }
  // ---------- the paved path and its lamps (Tjörnin, Reykjavík: a path along the water, lamp posts, a dusting of snow) ----------
  // Drawn on the front plane only where there is land (source-atop), after the print look, from its own random numbers.
  // The lamps' glow lies on the path, the moss and the water nearby; the march walks on the path, and its prints catch the lamp light.
  function pave(s, gg) {
    const w = s.walk; if (!w) return;
    const c = gg.drawingContext, rnd = rng(s.seed * 29 + 3), rs = rng(s.seed * 53 + 11), { cy, sy, lo, hi, ph0, bow0 } = w;
    const q0 = rs(), season = q0 < .3 ? 'autumn' : q0 < .58 ? 'snow' : q0 < .84 ? 'moss' : 'plain'; s.pathSeason = season;
    const f = x => Math.sin(x * .0021 + ph0) * bow0;
    // torn, uneven edges, like the paper in the kit
    const edge = d => { const a = []; for (let x = -80; x <= W + 80; x += 8) a.push([x, cy + sy * (d + f(x) + (noise(x * .012 + d) - .5) * 40 + (noise(x * .035 + d, 7) - .5) * 22 + (noise(x * .08 + d, 3) - .5) * 9)]); return a; };
    const poly = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    const band = [...edge(lo), ...edge(hi).reverse()];
    const at = (d, x) => [x, cy + sy * (d + f(x))];
    const X = () => -60 + rnd() * (W + 120), D = () => lo + 70 + rnd() * (hi - lo - 70);       // a spot on the visible path
    const A = (col, al) => hex(col) + Math.round(al * 255).toString(16).padStart(2, '0');
    const leaf = (x, y, r, ang, col) => {
      c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = A(col, .92);
      c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * .2, -r * .75, r, 0); c.quadraticCurveTo(-r * .2, r * .75, -r, 0); c.fill();
      c.strokeStyle = 'rgba(46,26,20,.35)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-r * .9, 0); c.lineTo(r * .8, 0); c.stroke(); c.restore();
    };
    c.save(); c.globalCompositeOperation = 'source-atop';
    c.filter = 'blur(7px)'; c.fillStyle = 'rgba(26,13,11,.5)'; poly([...edge(lo - 10), ...edge(hi + 10).reverse()]); c.fill();   // a soft shadow where it sits in the moss
    // the path is lighter than the moss round it, so the two do not run together
    const base = season === 'snow' ? m('paper', 'clay', .1) : s.pathPal.base ? s.pathPal.base : season === 'autumn' ? m('cream', 'clay', .4) : m('cream', 'clay', .3);
    s.pathBaseCol = base; c.filter = 'blur(.8px)'; c.fillStyle = hex(base); poly(band); c.fill();
    c.save(); poly(band); c.clip();
    c.filter = 'blur(10px)';                                                      // trodden earth: broad soft patches, a little darker and lighter
    for (let i = 0; i < 60; i++) {
      const [x, y] = at(D(), X()), rr = 30 + rnd() * 60;
      c.fillStyle = rnd() < .5 ? A(m('clay', 'straw', .3 + rnd() * .3), .3) : A(m('wood', 'clay', .5), .22);
      c.beginPath(); c.ellipse(x, y, rr * 1.6, rr * .7, rnd() * .5 - .25, 0, 6.3); c.fill();
    }
    c.filter = 'blur(1px)';
    for (let i = 0; i < 240; i++) { const [x, y] = at(D(), X()), rr = 1.5 + rnd() * 4; c.fillStyle = A(rnd() < .5 ? m('clay', 'paper', .2) : m('soot', 'wood', .3), .3); c.beginPath(); c.ellipse(x, y, rr * 1.3, rr, rnd() * 3, 0, 6.3); c.fill(); }
    c.filter = 'blur(5px)';                                                       // snow: soft smudges, more of them in the snow lakes
    for (let i = 0, n = season === 'snow' ? 190 : 70; i < n; i++) {
      const [x, y] = at(rnd() < .4 ? (rnd() < .5 ? rnd() * 40 : hi - 8 - rnd() * 30) : D(), X()), rr = 9 + rnd() * 22;
      c.fillStyle = `rgba(239,230,216,${(season === 'snow' ? .4 : .22) + rnd() * .3})`; c.beginPath(); c.ellipse(x, y, rr * 2.1, rr * .75, rnd() * .6 - .3, 0, 6.3); c.fill();
    }
    if (season === 'autumn') {                                                    // leaves in drifts, thick near the kerb on the water side
      c.filter = 'blur(.5px)';
      const cols = [P.red, m('red', 'clay', .5), P.brass, m('brass', 'clay', .4), P.rose, m('plum', 'red', .4), P.straw];
      for (let g = 0; g < 9; g++) {
        const [gx, gy] = at(rnd() < .6 ? hi - 20 - rnd() * 50 : D(), X());
        for (let i = 0, n = 10 + (rnd() * 18 | 0); i < n; i++) leaf(gx + (rnd() - .5) * 120, gy + (rnd() - .5) * 46, 5 + rnd() * 6, rnd() * 6.3, cols[rnd() * cols.length | 0]);
      }
      for (let i = 0; i < 40; i++) { const [x, y] = at(D(), X()); leaf(x, y, 5 + rnd() * 5, rnd() * 6.3, cols[rnd() * cols.length | 0]); }
    }
    if (season === 'moss') {                                                      // moss creeping out from the bank over the edge of the path
      for (let i = 0; i < 26; i++) {
        const [x, y] = at(hi - 6 - rnd() * 40 + (rnd() < .3 ? -50 : 0), X()), rr = 12 + rnd() * 28, col = MOSS[rnd() * MOSS.length | 0];
        c.filter = 'blur(3px)'; c.fillStyle = A(m('soot', 'moss', .4), .5); c.beginPath(); c.ellipse(x + 3, y + 4, rr * 1.2, rr * .8, rnd() * 3, 0, 6.3); c.fill();
        c.filter = 'blur(1.4px)'; c.fillStyle = A(col, .9); c.beginPath(); c.ellipse(x, y, rr, rr * .72, rnd() * 3, 0, 6.3); c.fill();
        c.fillStyle = A(mixc(col, P.straw, .4), .5); c.beginPath(); c.ellipse(x - rr * .25, y - rr * .2, rr * .55, rr * .35, rnd() * 3, 0, 6.3); c.fill();
      }
    }
    c.restore();

    // the water-side edge: grass and moss creeping over it, a few pebbles, crumbs of earth spilling out
    {
      const bl = s.F.moss || MOSS, rr2 = rng(s.seed * 41 + 9), R2 = () => rr2();
      const E = (x, dd) => at(hi + dd + (noise(x * .012 + hi) - .5) * 40 + (noise(x * .035 + hi, 7) - .5) * 22, x);
      c.filter = 'blur(2.5px)';
      for (let i = 0; i < 160; i++) { const x = -40 + R2() * (W + 80), [px, py] = E(x, (R2() - .6) * 26), rr3 = 5 + R2() * 13; c.fillStyle = A(R2() < .5 ? bl[R2() * bl.length | 0] : (s.bankPal ? s.bankPal.under[0] : m('soot', 'brick', .3)), .5 + R2() * .35); c.beginPath(); c.ellipse(px, py, rr3 * 1.5, rr3 * .8, R2() * 3, 0, 6.3); c.fill(); }
      c.filter = 'blur(.7px)';
      for (let x = -30; x < W + 30; x += 7 + R2() * 12) {                              // grass: tapered blades, in tufts, soft
        if (noise(x * .02 + 5, hi) < .45) continue;
        const n = 3 + (R2() * 6 | 0), [bx, by] = E(x, (R2() - .5) * 14), col = bl[R2() * bl.length | 0], dir0 = R2() < .6 ? -sy : sy;
        for (let k = 0; k < n; k++) {
          const dir = R2() < .85 ? dir0 : -dir0, len = 10 + R2() * 24, a = (R2() - .5) * 1.7, w0 = 1.6 + R2() * 2.2, ox = (R2() - .5) * 9;
          const tx = bx + ox + Math.sin(a) * len, ty = by + dir * Math.cos(a) * len, mx = bx + ox + Math.sin(a) * len * .3 + (R2() - .5) * 7, my = by + dir * len * .5;
          c.fillStyle = A(mixc(col, P.straw, R2() * .4), .55 + R2() * .3);
          c.beginPath(); c.moveTo(bx + ox - w0, by); c.quadraticCurveTo(mx - w0 * .6, my, tx, ty); c.quadraticCurveTo(mx + w0 * .6, my, bx + ox + w0, by); c.fill();
        }
      }
      c.filter = 'none';
      for (let i = 0; i < 46; i++) {                                                // pebbles: uneven, flat, mixed sizes, in loose groups
        const x0 = -40 + R2() * (W + 80);
        for (let k = 0, n = 1 + (R2() * 4 | 0); k < n; k++) {
          const [px, py] = E(x0 + (R2() - .5) * 70, -4 + (R2() - .4) * 34), rw = R2() < .2 ? 7 + R2() * 6 : 2.5 + R2() * 4.5, ang = R2() * 3.14, rot = R2() * 6.3;
          const sh = []; for (let j = 0; j < 7; j++) { const t = j / 7 * 6.283, rad = rw * (.72 + R2() * .5); sh.push([Math.cos(t) * rad, Math.sin(t) * rad * (.5 + R2() * .2)]); }
          const put = (dx, dy) => { c.beginPath(); sh.forEach(([u, v], j) => { const X2 = px + dx + u * Math.cos(rot) - v * Math.sin(rot), Y2 = py + dy + u * Math.sin(rot) + v * Math.cos(rot); j ? c.lineTo(X2, Y2) : c.moveTo(X2, Y2); }); c.closePath(); c.fill(); };
          c.filter = 'blur(1.6px)'; c.fillStyle = 'rgba(26,13,11,.32)'; put(1.5, 2.5);
          c.filter = 'blur(.7px)'; c.fillStyle = A(R2() < .5 ? m('clay', 'cream', .35 + R2() * .3) : R2() < .6 ? m('wood', 'clay', .5) : m('cream', 'rose', .3), .78); put(0, 0);
          c.fillStyle = 'rgba(239,230,216,.18)'; put(-.8, -1);
        }
      }
      c.filter = 'none';
    }
    // things dropped on the path by the march: torn paper with a few words in brush, a cardboard sign, a ribbon
    const ink = P.plum, pale = [m('paper', 'cream', .3), m('rose', 'paper', .3), m('paper', 'rose', .55)];
    const rag = (cx, cy2, ww, hh, ang, jit) => {                                  // a torn rectangle: ragged edges
      const pts = [], n = 5, corners = [[-ww / 2, -hh / 2], [ww / 2, -hh / 2], [ww / 2, hh / 2], [-ww / 2, hh / 2]], ca = Math.cos(ang), sa = Math.sin(ang);
      for (let e = 0; e < 4; e++) { const [x0, y0] = corners[e], [x1, y1] = corners[(e + 1) % 4]; for (let i = 0; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + (rnd() - .5) * jit, y0 + (y1 - y0) * t + (rnd() - .5) * jit]); } }
      return pts.map(([x, y]) => [cx + x * ca - y * sa, cy2 + x * sa + y * ca]);
    };
    const words = (cx, cy2, ww, hh, ang, col) => {                                // brush lettering, not real words: wobbling strokes of different length
      const ca = Math.cos(ang), sa = Math.sin(ang), lines = 2 + (rnd() * 2 | 0); c.lineCap = 'round'; c.lineJoin = 'round';
      for (let l = 0; l < lines; l++) {
        const yy = -hh * .3 + l * hh * .55 / Math.max(1, lines - 1), len = ww * (.45 + rnd() * .4); let x = -len / 2;
        c.strokeStyle = A(col, .85); c.lineWidth = Math.max(3, hh * .12); c.beginPath();
        let first = true; while (x < len / 2) { const seg = 4 + rnd() * 7, y2 = yy + (rnd() - .5) * 5; const px = cx + x * ca - y2 * sa, py = cy2 + x * sa + y2 * ca; if (rnd() < .18 || first) { c.moveTo(px, py); first = false; } else c.lineTo(px, py); x += seg; }
        c.stroke();
      }
    };
    const nItems = 0;
    for (let it = 0; it < nItems; it++) {
      const [x, y] = at(50 + rnd() * (hi - 100), 80 + rnd() * (W - 160)), ang = rnd() * 6.3, kind = rnd() < .55 ? 'scrap' : 'ribbon';
      const colA = [m('plum', 'paper', .1), m('red', 'plum', .3), m('rose', 'plum', .15)][rnd() * 3 | 0];
      c.save(); c.filter = 'none';
      if (kind === 'scrap') {
        const ww = 90 + rnd() * 50, hh = 62 + rnd() * 34, shape = rag(x, y, ww, hh, ang, 7), pc = pale[rnd() * pale.length | 0];
        c.filter = 'blur(3px)'; c.fillStyle = 'rgba(26,13,11,.45)'; poly(shape.map(([px, py]) => [px + 4, py + 5])); c.fill();
        c.filter = 'blur(.6px)'; c.fillStyle = hex(pc); poly(shape); c.fill();
        c.strokeStyle = 'rgba(46,26,20,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - Math.cos(ang) * ww * .5, y - Math.sin(ang) * ww * .5); c.lineTo(x + Math.cos(ang + .3) * ww * .4, y + Math.sin(ang + .3) * ww * .4); c.stroke();   // a fold
        words(x, y, ww * .85, hh * .85, ang, colA);
      } else if (kind === 'sign') {
        const ww = 100 + rnd() * 40, hh = 72 + rnd() * 28, shape = rag(x, y, ww, hh, ang, 4), ca = Math.cos(ang), sa = Math.sin(ang);
        c.filter = 'blur(3px)'; c.fillStyle = 'rgba(26,13,11,.45)'; poly(shape.map(([px, py]) => [px + 5, py + 6])); c.fill();
        c.filter = 'blur(.6px)';
        c.strokeStyle = hex(m('wood', 'clay', .3)); c.lineWidth = 5; c.lineCap = 'round';                       // the stick it was held on
        c.beginPath(); c.moveTo(x - ca * ww * .5, y - sa * ww * .5); c.lineTo(x - ca * (ww * .5 + 90), y - sa * (ww * .5 + 90)); c.stroke();
        c.fillStyle = hex(m('straw', 'clay', .35)); poly(shape); c.fill();
        c.strokeStyle = 'rgba(46,26,20,.3)'; c.lineWidth = 1.4; poly(shape); c.stroke();
        words(x, y, ww * .8, hh * .8, ang, colA);
      } else {
        const len = 200 + rnd() * 140, pts = [], bend = (rnd() - .5) * 60;
        for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([x + (t - .5) * len * Math.cos(ang) - Math.sin(ang) * Math.sin(t * 5 + rnd()) * bend * .4, y + (t - .5) * len * Math.sin(ang) + Math.cos(ang) * Math.sin(t * 5) * bend * .4]); }
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.filter = 'blur(2.5px)'; c.strokeStyle = 'rgba(26,13,11,.4)'; c.lineWidth = 14; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px + 3, py + 4) : c.moveTo(px + 3, py + 4)); c.stroke();
        c.filter = 'blur(.5px)'; c.strokeStyle = hex(colA); c.lineWidth = 13; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
        c.strokeStyle = 'rgba(239,230,216,.28)'; c.lineWidth = 2; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py - 1.5) : c.moveTo(px, py - 1.5)); c.stroke();
      }
      c.restore();
    }
    c.restore();
    // the lamps: a soft gouache glow lying on the path, the moss and the water, and a small warm blot for the lamp itself
    c.save();
    for (const L of s.lamps || []) {
      const warm = '202,178,119', r = 210 + rnd() * 30;
      const g = c.createRadialGradient(L.x, L.y, 4, L.x, L.y, r); g.addColorStop(0, `rgba(${warm},.6)`); g.addColorStop(.32, `rgba(${warm},.26)`); g.addColorStop(1, `rgba(${warm},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(L.x, L.y, r, 0, 6.3); c.fill();
      if (L.toWater) {
        c.filter = 'blur(7px)';
        for (let k = 0; k < 8; k++) { const yy = L.y + sy * (50 + k * 26 + rnd() * 10), ww = 28 - k * 2.2 + rnd() * 10; c.fillStyle = `rgba(${warm},${.26 - k * .026})`; c.beginPath(); c.ellipse(L.x + (rnd() - .5) * 12, yy, ww, 5 + rnd() * 3, 0, 0, 6.3); c.fill(); }
      }
      c.filter = 'blur(1.6px)'; c.fillStyle = 'rgba(71,44,35,.55)'; c.beginPath(); c.arc(L.x, L.y, 10, 0, 6.3); c.fill();
      c.fillStyle = hex(m('straw', 'paper', .45)); c.beginPath(); c.arc(L.x, L.y, 5.5, 0, 6.3); c.fill();
      c.filter = 'none';
    }
    c.restore();
  }
  // Which stretch of the march is lit: two stretches with one dark between (1+3, then 2+4, then 3+5 ...), sliding forward.
  // A lit print fades out slowly once its turn has gone; rows are a little out of step.
  function marchLight(seg, t, row, shift) {
    const N = MARCH_SEG, u = t / MARCH_STEP - row * .17 - shift;
    const m = (((u - seg) % N) + N) % N;                          // steps since this stretch's own turn began
    let best = 0;
    for (const [a, b] of [[0, 1], [N - 2, N - 1]]) {
      if (m >= a && m < b) best = Math.max(best, Math.min(1, (m - a) / .22 + .0));
      else { const e = (((m - b) % N) + N) % N; best = Math.max(best, Math.exp(-e * 1.9)); }
    }
    return best;
  }
  function cutPrints(s, gg) {
    const c = gg.drawingContext, alpha = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : c.getImageData(x | 0, y | 0, 1, 1).data[3];
    s.prints = (s.prints || []).filter(p => [-11, 9].every(u => alpha(p.x + Math.cos(p.ang) * u * p.k, p.y + Math.sin(p.ang) * u * p.k) > 150));
    const path = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    c.save(); c.globalCompositeOperation = 'source-atop';               // everything here only on the land, never over the water
    // the way they walked: moss trodden flat and dark, softly
    c.filter = 'blur(7px)'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const w of s.paths || []) {
      if (w.pts.length < 2) continue;
      for (const [lw, a] of (s.walk ? [[w.w * 1.0, .07]] : [[w.w * 1.4, .22], [w.w * .85, .3]])) { c.strokeStyle = `rgba(26,13,11,${a})`; c.lineWidth = lw; c.beginPath(); w.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    }
    // each print: one soft, smudged stamp in muted brown, torn at the edge, with no ring round it
    c.filter = 'blur(1.2px)';
    for (const p of s.prints) {
      let I = 0; for (const L of s.lamps || []) I += Math.exp(-(((p.x - L.x) ** 2 + (p.y - L.y) ** 2) / (190 * 190)));
      I = Math.min(1, I);                                                   // the nearest lamp warms the print
      const bc = s.pathBaseCol || P.clay, lum = bc[0] * .3 + bc[1] * .59 + bc[2] * .11, pr = lum < 120 ? mixc(bc, P.paper, .4) : mixc(mixc(bc, P.plum, .25), P.soot, .4); c.fillStyle = `rgba(${pr[0] + I * 14 | 0},${pr[1] + I * 9 | 0},${pr[2] + I * 4 | 0},.62)`;
      for (const part of ['F', 'H', 'A']) { path(printShape(p, part, 1)); c.fill(); }
    }
    c.filter = 'none';
    c.restore();
    const mk = document.createElement('canvas'); mk.width = W; mk.height = H; const mc = mk.getContext('2d'); mc.fillStyle = '#fff';
    const mpath = pts => { mc.beginPath(); pts.forEach(([x, y], i) => i ? mc.lineTo(x, y) : mc.moveTo(x, y)); mc.closePath(); mc.fill(); };
    for (const p of s.prints) { mpath(printShape(p, 'F', .96)); mpath(printShape(p, 'H', .96)); mpath(printShape(p, 'A', .96)); }
    s.printMask = s.prints.length ? mk : null;
    s.printPolys = s.prints.map(p => ({ polys: [printShape(p, 'F', .96), printShape(p, 'H', .96), printShape(p, 'A', .96)], seg: Math.min(MARCH_SEG - 1, Math.floor(p.frac * MARCH_SEG)), row: p.row, shift: p.shift }));
    // the puddles reflect the sky above them: the same aurora, moved so its brightest band lies over the walkers
    const ys = s.prints.map(p => p.y).sort((a, b) => a - b), mid = ys[ys.length >> 1] ?? H / 2, band = s.bands[s.bands.length - 1];
    const xs = s.prints.map(p => p.x), yy = s.prints.map(p => p.y), pad = 40;
    s.printSky = { dy: mid - (band.cy ?? H / 2), box: ys.length ? [Math.max(0, Math.min(...xs) - pad) | 0, Math.max(0, Math.min(...yy) - pad) | 0, Math.min(W, Math.max(...xs) + pad) | 0, Math.min(H, Math.max(...yy) + pad) | 0] : [0, 0, W, H] };
  }

  // ---------- thin ice along the shore (some lakes) ----------
  // The open water stays open (it is what the hand bends and mends); only a pale rim of new ice holds to the bank,
  // cracked, with a few plates broken off. Drawn last on the front plane, from its own random numbers.
  function* shoreIce(s, gg) {
    const rnd = rng(s.seed * 13 + 5);
    if (rnd() > .45) return;
    s.iceRim = true;
    for (const { pt, R, corner } of s.bankGeo || []) {
      const o = rnd() * 1000, width = a => 26 + 70 * noise(a * 3 + o, 3) ** 1.4;
      const edge = [], shore = [];
      for (let a = -.12; a <= Math.PI / 2 + .12; a += .02) { shore.push(pt(a, R(a) - 4)); edge.push(pt(a, R(a) + width(a))); }
      wash(gg, [...shore, ...edge.slice().reverse()], hex(m('cream', 'clay', .15)), 9, 16, .9, 1.2, 2);       // the ice: thin, the light still shows through it
      wash(gg, [...shore, ...edge.map((p, i) => { const q = shore[i]; return [q[0] + (p[0] - q[0]) * .55, q[1] + (p[1] - q[1]) * .55]; }).reverse()], hex(m('paper', 'cream', .4)), 10, 12, .9, .4, 2);   // thicker and whiter by the bank
      // cracks: short broken lines running out from the bank
      for (let k = 0; k < 26; k++) {
        const a = -.1 + rnd() * (Math.PI / 2 + .2), r0 = R(a) + 2, r1 = R(a) + width(a) * (.5 + rnd() * .5), da = (rnd() - .5) * .05;
        inkLine(gg, [pt(a, r0), pt(a + da, (r0 + r1) / 2), pt(a + da * 2, r1, .4)], 1.3, hex(m('paper', 'cream', .2)), 120, 1.2);
      }
      for (let k = 0; k < 4; k++) inkLine(gg, Array.from({ length: 14 }, (_, i) => { const a = -.1 + (Math.PI / 2 + .2) * (i / 13); return pt(a, R(a) + width(a) * (.35 + .25 * k / 3) + (noise(a * 9 + k + o) - .5) * 12); }), .9, hex(m('paper', 'cream', .3)), 70, 1.2);
      // plates broken off, floating just outside the rim
      for (let k = 0; k < 7; k++) {
        const a = rnd() * Math.PI / 2, [x, y] = pt(a, R(a) + width(a) + 18 + rnd() * 50), r = 10 + rnd() * 22, q = rnd() * Math.PI * 2;
        const plate = []; for (let i = 0; i < 6; i++) { const t = q + i / 6 * Math.PI * 2, rr = r * (.7 + rnd() * .5); plate.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr * .7]); }
        wash(gg, plate.map(([px, py]) => [px + 4, py + 5]), hex(m('soot', 'brick', .3)), 14, 8, .3, 0, 1);
        wash(gg, plate, hex(m('paper', 'cream', .3)), 26, 10, .3, 1.2, 1);
      }
      yield;
    }
  }

  function* ice(s, gg) {
    if (s.bigIce || s.shore === 'snow' || random() < .3) for (let i = 0; i < s.floating; i++) {
      const x = random(60, W - 60), y = s.bigIce ? random(H * .45, H - 80) : random(60, H - 60), r = s.bigIce ? random(50, 110) : random(22, 60);
      const a = random(TWO_PI);
      mark(gg, 'dab', hex(P.soot), x + 5, y + 7, r * 2.1, r * 1.3, a, .35);
      mark(gg, 'dab', vary(m('cream', 'wood', .25), 6), x, y, r * 2, r * 1.25, a, .7);
      mark(gg, 'dab', vary(m('paper', s.F.core, .2), 6), x - r * .15, y - r * .15, r * 1.3, r * .8, a, .45);
    }
    yield;
  }

  function corners(gg) {
    for (let i = 0; i < 30; i++) {
      const x = random() < .5 ? randomGaussian() * 140 : W + randomGaussian() * 140, y = random() < .5 ? randomGaussian() * 120 : H + randomGaussian() * 120;
      mark(gg, 'cloud', hex(m('soot', 'brick', .2)), x, y, random(420, 700), random(300, 540), random(TWO_PI), random(.22, .38));
    }
  }

  // blur that wraps around left and right, for the tiling mist
  function softenWrap(gg, factor) {
    const src = gg.elt, w = Math.round(src.width / factor), h = Math.round(src.height / factor), sm = document.createElement('canvas');
    sm.width = w * 3; sm.height = h; const c = sm.getContext('2d'); c.imageSmoothingQuality = 'high';
    for (let k = 0; k < 3; k++) c.drawImage(src, k * w, 0, w, h);
    const g = gg.drawingContext; g.save(); g.clearRect(0, 0, src.width, src.height); g.imageSmoothingQuality = 'high';
    g.drawImage(sm, w, 0, w, h, 0, 0, src.width, src.height); g.restore();
  }
  function soften(gg, amount, factor = 5) {
    const src = gg.elt, w = Math.round(src.width / factor), h = Math.round(src.height / factor), sm = document.createElement('canvas');
    sm.width = w; sm.height = h; const c = sm.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, w, h);
    const g = gg.drawingContext; g.save(); g.globalAlpha = amount; g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, src.width, src.height); g.restore();
  }

  // ---------- paint one lake ----------
  // Paper grain and halftone laid over the moving picture every frame (soft-light, 128 = no change).
  function grain() {
    const g = createGraphics(W, H); g.pixelDensity(1); const c = g.drawingContext, id = c.createImageData(W, H), d = id.data, cell = 5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, u = (x + y) * .7071, v = (x - y) * .7071;
      const fu = ((u % cell) + cell) % cell / cell - .5, fv = ((v % cell) + cell) % cell / cell - .5, dot = Math.sqrt(fu * fu + fv * fv) < .3 ? -16 : 6;
      const val = 128 + dot + (noise(x * .02, y * .02) - .5) * 40 + (Math.random() - .5) * 26;
      d[i] = d[i + 1] = d[i + 2] = val; d[i + 3] = 255;
    }
    c.putImageData(id, 0, 0); return g;
  }

  // ---------- paint one lake ----------
  // planes: back (water, printed), aurora layers (pulse and ripple live), front (ice and shore, printed), grain
  const LAYERS = 5;
  function* paint(seed, layout) {
    Brush.prepare(seed, 1);
    const s = plan(seed, layout);
    const make = () => { const g = createGraphics(W, H); g.pixelDensity(1); g.unit = 1; return g; };
    const back = make(), front = make(), aur = Array.from({ length: LAYERS }, make);
    const out = { scene: s, back, aur, front, progress: 0 };
    const steps = [[water(s, back), 'back'], [surface(s, back), 'back'], [aurora(s, aur), 'aur'], [ice(s, front), 'front'], [shore(s, front), 'front'], [shoreIce(s, front), 'front']];
    for (let i = 0; i < steps.length; i++) {
      for (const _ of steps[i][0]) { out.progress = (i + .5) / (steps.length + 2); yield out; }
      if (i === 0) soften(back, .45);
      yield out;
    }
    corners(front); yield out;
    for (const _ of Brush.printLook(back, 1, '#EFE6D8', 1, 1)) { out.progress = .85; yield out; }
    for (const _ of Brush.printLook(front, 1, '#EFE6D8', 1, 1)) { out.progress = .92; yield out; }
    pave(s, front);
    cutPrints(s, front);
    const mist = make();
    // mist that tiles left to right, so it can drift forever without a seam: every wash is also laid
    // one frame-width to the left and right, and the softening wraps around too
    for (let i = 0; i < 30; i++) {
      const col = vary(random([P.paper, m('paper', 'rose', .12), m('paper', 'straw', .12)]), 4), x = random(W), y = random(H), w = random(700, 1300), h = random(160, 320), a = random(-.08, .08), al = random(.04, .085), seed = floor(random(1e9));
      for (const dx of [-W, 0, W]) { randomSeed(seed); mark(mist, 'cloud', col, x + dx, y, w, h, a, al); }
    }
    softenWrap(mist, 10); softenWrap(mist, 10); out.mist = mist; yield out;
    const mk2 = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    out.live = mk2(W, H); out.small = mk2(W / 8, H / 8);
    // where the land is (for bubbles): the front plane's opacity at 1/16 size
    const mm = mk2(W / 16, H / 16), mc = mm.getContext('2d', { willReadFrequently: true }); mc.drawImage(front.elt, 0, 0, W / 16, H / 16);
    const md = mc.getImageData(0, 0, W / 16, H / 16).data; out.land = (x, y) => md[(((y / 16) | 0) * (W / 16) + ((x / 16) | 0)) * 4 + 3] > 40;
    out.bubbles = [];
    out.grain = grain(); out.progress = 1; out.done = true;
    return out;
  }

  // ---------- show it, moving: t in seconds ----------
  // The lake answers touch: a ring spreads and bends the reflection. Each touch also puts out one part
  // of the aurora, as one by one the women of Iceland stopped work on 24 October 1975. When every part
  // is out, the lake goes still and dark ("when they stop, everything stops"); then the light comes back.
  // The women in the light. The curtains are held up by small sparkling lights, one for each woman: the
  // curtain only shines where they are. Pick one up and drag it away and that stretch of light goes dark;
  // let go and it drifts to the others gathering on the shore, as 25,000 women filled central Reykjavík on
  // 24 October 1975. After ten have left, all the rest leave together: the light goes out, the lake goes
  // dark ("when they stop, everything stops"). Then they come back to their places and the light returns.
  const STRIKE_AFTER = 10;
  function makeSparks(s) {
    const sparks = [];
    s.bands.forEach((b, bi) => {
      for (let u = b.u0; u < b.u1; u += random(46, 80)) {
        if (amount(b, u, 0) < .15) continue;
        const [x, y] = edgeAt(b, u, 0); if (x < 20 || y < 20 || x > W - 20 || y > H - 20) continue;
        sparks.push({ bi, u, d: random(0, .5) ** 1.5, p: random(TWO_PI), sz: random(2.6, 4.8) * (b.back ? .75 : 1), state: 'home', x, y });
      }
    });
    // where they gather: on the first bank, a little in from its corner
    const cn = s.banks[0] || 'bl', gx = cn[1] === 'l' ? 230 : W - 230, gy = cn[0] === 't' ? 170 : H - 170;
    sparks.forEach(sp => { sp.gx = gx + randomGaussian() * 70; sp.gy = gy + randomGaussian() * 50; });
    return sparks;
  }
  function homeOf(o, sp, t) {
    const b = o.scene.bands[sp.bi], [x, y] = edgeAt(b, sp.u, t), V = o.scene.V, a = Math.atan2(V.y - y, V.x - x), d = sp.d * b.len * .55;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  }
  function grab(o, x, y, t) {
    if (!o.sparks || o.strike) return false;
    let best = null, bd = 46;
    for (const sp of o.sparks) if (sp.state === 'home') { const dd = Math.hypot(sp.x - x, sp.y - y); if (dd < bd) { bd = dd; best = sp; } }
    if (!best) return false;
    best.state = 'held'; best.x = x; best.y = y; o.held = best; return true;
  }
  function drag(o, x, y) { if (o.held) { o.held.x = x; o.held.y = y; } }
  function release(o, t) {
    const sp = o.held; if (!sp) return status(o);
    o.held = null; sp.state = 'leaving'; sp.t0 = t; sp.fx = sp.x; sp.fy = sp.y; sp.dur = 2.6;
    o.left = (o.left || 0) + 1;
    if (o.left >= STRIKE_AFTER && !o.strike) {                    // the rest go together
      o.strike = t;
      o.sparks.filter(q => q.state === 'home').forEach(q => { q.state = 'leaving'; q.t0 = t + random(.2, 3); q.fx = q.x; q.fy = q.y; q.dur = random(2.2, 3.4); });
    }
    return status(o);
  }
  function touch(o, x, y, t, small = false) {
    o.rings ||= [];
    if (!(o.land && o.land(x, y))) o.rings.push({ x, y, t0: t, big: !small });
    return status(o);
  }
  const status = o => ({ left: o.left || 0, of: STRIKE_AFTER, stopped: !!o.stopped, strike: !!o.strike });

  // ---------- bending the light ----------
  // Dragging across the water carries the curtain's reflection with the hand: the line of light bends
  // toward where it is led, and slowly springs back to the shape the sky gives it when let go.
  const PULL_R = 170, PULL_LIFE = 3.2;
  function pull(o, x, y, vx, vy, t) {
    (o.pulls ||= []).push({ x, y, vx, vy, t0: t });
    if (o.pulls.length > 90) o.pulls.shift();
  }
  // A hand over the bank: where it is and how it moved, read by the grass in show().
  const GRASS_R = 95, GRASS_K = 26, GRASS_C = 3.2;
  function brush(o, x, y, dx, dy, t, tap = false) { o.hand = { x, y, dx, dy, t, tap }; }
  function pullAt(o, x, y, t) {
    let dx = 0, dy = 0;
    o.pulls = o.pulls.filter(p => t - p.t0 < PULL_LIFE * 2.5);
    for (const p of o.pulls) {
      const d2 = (x - p.x) ** 2 + (y - p.y) ** 2; if (d2 > PULL_R * PULL_R * 4) continue;
      const w = Math.exp(-d2 / (PULL_R * PULL_R)) * Math.exp(-(t - p.t0) / PULL_LIFE) * 1.6;
      dx += p.vx * w; dy += p.vy * w;
    }
    const m = Math.hypot(dx, dy), cap = 260; if (m > cap) { dx *= cap / m; dy *= cap / m; }
    return [dx, dy];
  }

  // ---------- mending the light ----------
  // The sky's aurora has gaps, and its reflection mirrors them. Touching the water near a curtain draws
  // light into it there; the light spreads a little along the curtain and closes the gap in the water,
  // held by a thin thread. While people keep touching, the reflection is fuller than the sky. When no one
  // has touched it for a while, the mends fade and the gaps open again ("we will show up until we no
  // longer must show up").
  const MEND_BIN = 20, MEND_RADIUS = 130, MEND_HOLD = 6, MEND_FADE = .035;
  function mendOf(o, bi, b) {
    o.mend ||= [];
    return o.mend[bi] ||= new Float32Array(Math.ceil((b.u1 - b.u0) / MEND_BIN) + 1);
  }
  function mendAt(o, x, y, t, amountGiven = .5) {
    if (!o.edgePts) return false;
    let hit = false;
    for (const [bi, u, ex, ey] of o.edgePts) {
      const d = Math.hypot(ex - x, ey - y); if (d > MEND_RADIUS) continue;
      const b = o.scene.bands[bi], M = mendOf(o, bi, b), i = Math.floor((u - b.u0) / MEND_BIN), k = (1 - d / MEND_RADIUS) * amountGiven;
      for (let j = -3; j <= 3; j++) { const q = i + j; if (q >= 0 && q < M.length) M[q] = Math.min(1, M[q] + k * Math.exp(-j * j / 4) * .5); }
      hit = true;
    }
    if (hit) o.lastMend = t;
    return hit;
  }
  // every frame: mends spread along the curtain, and fade once no one has touched for a while
  function stepMend(o, t, dt) {
    if (!o.mend) return 0;
    const idle = t - (o.lastMend ?? -99) > MEND_HOLD;
    let total = 0, n = 0;
    for (const M of o.mend) {
      if (!M) continue;
      const prev = M.slice();
      for (let i = 0; i < M.length; i++) {
        const nb = ((prev[i - 1] ?? prev[i]) + (prev[i + 1] ?? prev[i])) / 2;
        M[i] = Math.max(0, Math.min(1, prev[i] + (nb - prev[i]) * .6 * dt + (nb > prev[i] && prev[i] > .05 ? .05 * dt : 0) - (idle ? MEND_FADE * dt : 0)));
        total += M[i]; n++;
      }
    }
    return n ? total / n : 0;
  }
  // how much of a curtain's light is held up at u: the sparks still at home nearby
  const presence = (o, bi, u) => { let p = 0; for (const sp of o.sparks) if (sp.bi === bi && (sp.state === 'home' || sp.state === 'returning')) p += Math.exp(-(((u - sp.u) / 70) ** 2)); return Math.min(1, p * 1.15); };
  const ease = v => v * v * (3 - 2 * v);
  function show(o, c, t) {
    o.rings ||= []; o.out ||= []; o.lvl ||= o.aur.map(() => 1);
    // no interaction in this version: no lights to drag (makeSparks is kept for later)
    o.sparks ||= [];
    // where each spark is now
    for (const sp of o.sparks) {
      if (sp.state === 'home') { [sp.x, sp.y] = homeOf(o, sp, t); }
      else if (sp.state === 'leaving' && t >= sp.t0) {
        const k = Math.min(1, (t - sp.t0) / sp.dur), e = ease(k), mx = (sp.fx + sp.gx) / 2, my = Math.min(sp.fy, sp.gy) - 120;   // an arc to the gathering
        sp.x = (1 - e) ** 2 * sp.fx + 2 * (1 - e) * e * mx + e * e * sp.gx; sp.y = (1 - e) ** 2 * sp.fy + 2 * (1 - e) * e * my + e * e * sp.gy;
        if (k >= 1) sp.state = 'gone';
      } else if (sp.state === 'returning') {
        const k = Math.min(1, (t - sp.t0) / sp.dur), e = ease(k), [hx, hy] = homeOf(o, sp, t);
        sp.x = sp.gx + (hx - sp.gx) * e; sp.y = sp.gy + (hy - sp.gy) * e; if (k >= 1) sp.state = 'home';
      }
    }
    o.mended = stepMend(o, t, Math.min(.1, t - (o.lastT ?? t))); o.lastT = t;
    // when everyone has gone: dark, then they come back
    let calm = 1; o.stopped = false;
    if (o.strike) {
      const allGone = o.sparks.every(q => q.state === 'gone');
      if (allGone && !o.darkAt) o.darkAt = t;
      if (o.darkAt) {
        const k = t - o.darkAt;
        calm = k < 2 ? 1 - ease(k / 2) * .8 : k < 8 ? .2 : k < 12 ? .2 + ease((k - 8) / 4) * .8 : 1;
        o.stopped = k < 9;
        if (k >= 7.5 && !o.coming) { o.coming = true; o.sparks.forEach(q => { q.state = 'returning'; q.t0 = t + random(0, 2.5); q.dur = random(2.4, 3.6); }); }
        if (k >= 12 && o.sparks.every(q => q.state === 'home')) { o.strike = 0; o.darkAt = 0; o.coming = false; o.left = 0; }
      }
    } else {
      // between strikes, the ones who left drift home again after a while
      for (const q of o.sparks) if (q.state === 'gone' && t - q.t0 - q.dur > 14) { q.state = 'returning'; q.t0 = t; q.dur = 3; o.left = Math.max(0, (o.left || 0) - 1); }
    }
    // now and then something touches the water by itself (a drop, a fish)
    if (!o.strike && Math.random() < .006) o.rings.push({ x: random(W), y: random(H), t0: t, big: false });
    o.rings = o.rings.filter(r => t - r.t0 < (r.big ? 6 : 3.5));

    c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // looking around (as in the forest studio): a slight zoom, and nearer layers shift further with the pointer
    const LK = o.look || { x: 0, y: 0 }, at = d => c.setTransform(1.035, 0, 0, 1.035, -W * .0175 - LK.x * d, -H * .0175 - LK.y * d * .5);
    at(4);
    c.drawImage(o.back.elt, 0, 0);
    const STRIP = 10;
    // how far the water shifts a strip of reflection at height y (waves + the rings that cross it)
    const bend = (y, k) => {
      let dx = Math.sin(y * .045 + t * 1.5 + k) * 2.4 + Math.sin(y * .012 - t * .6) * 3.5 + Math.sin(t * .17 + k) * 6;
      for (const r of o.rings) {
        const age = t - r.t0, rad = age * (r.big ? 170 : 110), d = Math.abs(y - r.y);
        if (d > rad + 40) continue;
        const amp = (r.big ? 16 : 6) * Math.max(0, 1 - age / (r.big ? 6 : 3.5));
        dx += Math.sin((d - rad) * .09) * amp * Math.exp(-(((d - rad) / 60) ** 2));
      }
      return dx;
    };
    // the curtains, drawn fresh for this moment, then laid on the water through the waves
    if (o.live) liveAurora(o, o.live.getContext('2d'), t, o.lvl, calm);
    const sc = o.small?.getContext('2d'); if (sc) { sc.clearRect(0, 0, W / 8, H / 8); sc.imageSmoothingQuality = 'high'; sc.drawImage(o.live, 0, 0, W / 8, H / 8); }
    c.globalCompositeOperation = 'screen';
    at(9);
    c.globalAlpha = .9 * calm; c.drawImage(o.aur[0].elt, 0, 0);
    if (o.live) {
      c.imageSmoothingQuality = 'high'; c.globalAlpha = .85; c.drawImage(o.small, 0, 0, W, H);      // the glow around the light
      c.globalAlpha = 1;
      for (let y = 0; y < H; y += STRIP) c.drawImage(o.live, 0, y, W, STRIP, bend(y, 1), y, W, STRIP);
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    at(5);
    // light catching the little waves under the aurora
    for (const g of o.scene.glints || []) {
      const a = Math.max(0, Math.sin(t * g.sp + g.p)) ** 3 * .55 * calm;
      if (a < .03) continue;
      c.strokeStyle = `rgba(239,230,216,${a})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(g.x - g.w / 2, g.y); c.lineTo(g.x + g.w / 2, g.y); c.stroke();
    }
    // reflected stars twinkle
    for (const st of o.scene.starList || []) {
      const a = st.a * (.55 + .45 * Math.sin(t * st.sp + st.p)) * (.4 + .6 * calm);
      const sx = st.x + bend(st.y, 0) * .5;
      c.fillStyle = `rgba(239,230,216,${a})`; c.beginPath(); c.arc(sx, st.y, st.r, 0, TWO_PI); c.fill();
      if (st.r > 2.4) { c.strokeStyle = `rgba(239,230,216,${a * .6})`; c.lineWidth = 1; c.beginPath(); c.moveTo(sx - st.r * 4, st.y); c.lineTo(sx + st.r * 4, st.y); c.moveTo(sx, st.y - st.r * 4); c.lineTo(sx, st.y + st.r * 4); c.stroke(); }
    }
    // ripple rings on the surface: thin pale ellipses, seen from above
    for (const r of o.rings) {
      const age = t - r.t0, life = r.big ? 6 : 3.5, f = 1 - age / life;
      for (let j = 0; j < (r.big ? 3 : 2); j++) {
        const rad = Math.max(1, age * (r.big ? 170 : 110) - j * 26);
        c.strokeStyle = `rgba(239,230,216,${f * (r.big ? .5 : .3) / (j + 1)})`; c.lineWidth = r.big ? 2 : 1.2;
        c.beginPath(); c.ellipse(r.x, r.y, rad, rad * .92, 0, 0, TWO_PI); c.stroke();
      }
    }
    at(12);
    if (o.mist) {
      const x = (t * 9) % W; c.globalAlpha = .75 + .25 * Math.sin(t * .15);
      c.drawImage(o.mist.elt, x, 0); c.drawImage(o.mist.elt, x - W, 0); c.globalAlpha = 1;
    }
    at(5);
    // bubbles rising from the lake bed: a little cluster, they grow, drift, and pop into a tiny ring
    if (o.bubbles && !o.strike && Math.random() < .05) {
      for (let k = 0; k < 8; k++) {
        const x = Math.random() * W, y = Math.random() * H; if (o.land(x, y)) continue;
        for (let j = 0, n = 1 + Math.floor(Math.random() * 4); j < n; j++) o.bubbles.push({ x: x + (Math.random() - .5) * 26, y: y + (Math.random() - .5) * 18, t0: t + Math.random() * .8, life: 1.4 + Math.random() * 2.6, r: 2 + Math.random() * 4, vx: (Math.random() - .5) * 6 });
        break;
      }
    }
    if (o.bubbles) {
      o.bubbles = o.bubbles.filter(bb => t - bb.t0 < bb.life + .45);
      for (const bb of o.bubbles) {
        const age = t - bb.t0; if (age < 0) continue;
        const x = bb.x + bb.vx * age;
        if (age < bb.life) {
          const r = bb.r * Math.min(1, .4 + age / bb.life);
          c.strokeStyle = `rgba(239,230,216,${.55 * calm})`; c.lineWidth = 1.1; c.beginPath(); c.arc(x, bb.y, r, 0, TWO_PI); c.stroke();
          c.fillStyle = `rgba(239,230,216,${.7 * calm})`; c.beginPath(); c.arc(x - r * .35, bb.y - r * .35, Math.max(.6, r * .25), 0, TWO_PI); c.fill();
        } else {
          const k = (age - bb.life) / .45;
          c.strokeStyle = `rgba(239,230,216,${(1 - k) * .45 * calm})`; c.lineWidth = .9; c.beginPath(); c.arc(x, bb.y, bb.r + k * 14, 0, TWO_PI); c.stroke();
        }
      }
    }
    at(17);
    c.drawImage(o.front.elt, 0, 0);
    // the footprints along the shore hold a little water, and the aurora in it
    // grass stalks sway in a light wind; gusts roll across the bank
    if (o.scene.blades) {
      const gg = { drawingContext: c, unit: 1 };
      // a hand brushing across the bank lays the stalks down the way it moves; each one springs back up
      const dt = Math.min(.05, Math.max(0, t - (o.grassT ?? t))); o.grassT = t;
      const hand = o.hand && t - o.hand.t < .12 ? o.hand : null;
      for (const bl of o.scene.blades) {
        bl.bend ??= 0; bl.spin ??= 0;
        if (hand) {
          const mx = bl.x + Math.cos(bl.ang) * bl.len * .5, my = bl.y + Math.sin(bl.ang) * bl.len * .5, d = Math.hypot(mx - hand.x, my - hand.y);
          if (d < GRASS_R) {
            const f = (1 - d / GRASS_R) ** 2, side = -Math.sin(bl.ang) * hand.dx + Math.cos(bl.ang) * hand.dy;   // how much the hand moves across the stalk
            bl.spin += Math.max(-1, Math.min(1, side / 14)) * f * 60 * dt + (hand.tap ? (Math.random() - .5) * f * 6 : 0);
          }
        }
        bl.spin += (-GRASS_K * bl.bend - GRASS_C * bl.spin) * dt;      // a spring, a little underdamped, so it wobbles as it rises
        bl.bend = Math.max(-1.25, Math.min(1.25, bl.bend + bl.spin * dt));
        const sway = (Math.sin(t * 1.3 + bl.x * .012 + bl.y * .008) * .05 + Math.sin(t * .45 - bl.x * .003) * .06 * (.5 + .5 * Math.sin(t * .2))) * (bl.len / 140) + bl.bend;
        const flat = 1 + .12 * Math.abs(bl.bend);                           // lying down, it looks a little longer from above
        randomSeed(bl.seed); mark(gg, 'blade', bl.col, bl.x, bl.y, bl.len * flat, bl.w, bl.ang + sway, bl.a);
        if (bl.head) { const a = bl.ang + sway; c.fillStyle = 'rgba(239,230,216,.9)'; c.beginPath(); c.arc(bl.x + Math.cos(a) * bl.len * .95, bl.y + Math.sin(a) * bl.len * .95, 3.2, 0, TWO_PI); c.fill(); }
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (calm < 1) { c.fillStyle = `rgba(26,13,11,${(1 - calm) * .45})`; c.fillRect(0, 0, W, H); }
    // drawn above the bank and the dark, so the gathering on the shore stays visible. the women: small sparkling lights in the curtain, gathered on the shore when they have left
    for (const sp of o.sparks) {
      const tw = .6 + .4 * Math.sin(t * 3.1 + sp.p) * Math.sin(t * 1.7 + sp.p * 2), held = sp.state === 'held', hov = o.hover === sp;
      const r = sp.sz * (held || hov ? 1.7 : 1) * (.85 + .3 * tw), a = (sp.state === 'gone' ? .75 : .95) * (.55 + .45 * tw);
      const gl = c.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 6);
      gl.addColorStop(0, `rgba(255,250,236,${a})`); gl.addColorStop(.25, `rgba(239,230,216,${a * .45})`); gl.addColorStop(1, 'rgba(239,230,216,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(sp.x, sp.y, r * 6, 0, TWO_PI); c.fill();
      c.strokeStyle = `rgba(255,250,236,${a * .7})`; c.lineWidth = 1; c.beginPath();
      c.moveTo(sp.x - r * 4.5, sp.y); c.lineTo(sp.x + r * 4.5, sp.y); c.moveTo(sp.x, sp.y - r * 4.5); c.lineTo(sp.x, sp.y + r * 4.5); c.stroke();
    }

    if (o.grain) { c.globalCompositeOperation = 'soft-light'; c.drawImage(o.grain.elt, 0, 0); }
    c.restore();
    return { calm, stopped: !!o.stopped };
  }
  function remove(o) { [o.back, o.front, o.grain, o.mist, ...o.aur].forEach(g => g?.remove()); }

  return { paint, show, touch, mendAt, pull, brush, grab, drag, release, status, remove, nearSpark: (o, x, y) => (o.sparks || []).find(sp => sp.state === 'home' && Math.hypot(sp.x - x, sp.y - y) < 46), W, H, FAMILIES, LAYOUTS: Object.keys(LAYOUTS) };
})();
/* aurora.js - Iceland: the aurora seen in a dark lake, from above, painted with the group's brush (brush.js).

   Painted once, far to near, like the forest: dark water and ripples, the aurora curtains (a folded lower
   edge with hundreds of dry-brush rays above it), a few pieces of ice, a bare Icelandic shore in one corner.
   Then it moves: the curtain's layers brighten and fade on their own, the lake bends the reflection,
   reflected stars twinkle. Every painting step yields, so the page shows the painting as it grows. */

const Aurora = (() => {
  const { mark, wash, inkLine, C, ellPts } = Brush;
  const W = 1920, H = 1080;
  const P = {
    cream: [223, 210, 194], straw: [202, 178, 119], clay: [148, 108, 82], wood: [116, 80, 61], brick: [71, 44, 35], soot: [26, 13, 11],
    red: [130, 55, 48], plum: [115, 67, 88], moss: [80, 91, 63], brass: [195, 173, 93], rose: [190, 132, 127], paper: [239, 230, 216],
  };
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const m = (a, b, t) => mixc(P[a] || a, P[b] || b, t);
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

  // One aurora colour family per painting (guideline: 1–2 accents on the brown–cream base).
  // core: brightest wash, body: the band, edge: the lower rim, rays: streaks; leaves: the shore.
  const FAMILIES = {
    'moss green': { top: m('rose', 'paper', 0.15), core: m(m('moss', 'straw', .25), 'paper', 0.25), body: m('moss', 'straw', .2), edge: m('rose', 'paper', 0.05), rays: m('moss', 'paper', 0.25),
      tint: P.moss, leaves: ['moss', 'moss', 'clay', 'brick', 'straw', 'rose'] },
    'green and brass': { top: m('plum', 'paper', 0.20), core: m('brass', 'paper', 0.30), body: m('moss', 'brass', .5), edge: m('clay', 'red', .35), rays: m('brass', 'paper', 0.15),
      tint: P.moss, leaves: ['moss', 'brass', 'clay', 'wood', 'red'] },
    'green and rose': { top: m('rose', 'paper', 0.10), core: m(m('moss', 'straw', .2), 'paper', 0.25), body: P.moss, edge: m('rose', 'paper', 0.05), rays: m('rose', 'paper', 0.15),
      tint: P.moss, leaves: ['moss', 'rose', 'rose', 'clay', 'brick'] },
    'rose': { top: m('plum', 'paper', 0.15), core: m(m('rose', 'paper', 0.25), 'moss', .2), body: m('rose', 'wood', .3), edge: P.plum, rays: m('rose', 'paper', 0.20),
      tint: P.plum, leaves: ['rose', 'clay', 'plum', 'wood', 'moss'] },
    'plum dusk': { top: m('rose', 'paper', 0.05), core: m(m('plum', 'paper', 0.30), 'moss', .25), body: m('plum', 'wood', .35), edge: m('rose', 'clay', .3), rays: m('plum', 'paper', 0.15),
      tint: P.plum, leaves: ['plum', 'rose', 'brick', 'clay', 'moss'] },
    'pale gold': { top: m('rose', 'paper', 0.10), core: m('straw', 'paper', 0.35), body: m('straw', 'moss', .3), edge: m('red', 'clay', .4), rays: m('straw', 'paper', 0.20),
      tint: P.clay, leaves: ['straw', 'brass', 'clay', 'red', 'moss'] },
  };

  // Every painting mixes its own colours from the palette: which accents, how much light lifts them,
  // the water's tint, the moss and the autumn scrub. The six families above are only one way to start.
  const ACC = ['moss', 'moss', 'brass', 'rose', 'plum', 'red', 'straw', 'clay'];
  // the one colour added for the aurora only: a faded teal, so it reads as aurora and not fire
  P.teal = [104, 150, 132];
  const CORE = ['moss', 'moss', 'moss', 'teal', 'teal', 'mossstraw'], TOP = ['rose', 'plum', 'plum', 'teal', 'moss', 'red'], EDGE = ['rose', 'plum', 'red', 'rose'];
  // Light is brighter than pigment: keep a palette colour's hue, raise its strength and brightness.
  function glow(c, sat = 1.6, val = random(.72, .9)) {
    const [r, g, b] = c.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const S = Math.min(.75, (mx ? d / mx : 0) * sat + .08), V = val, C2 = V * S, X = C2 * (1 - Math.abs((h % 2 + 2) % 2 - 1)), m0 = V - C2;
    const [R, G, B] = h < 1 ? [C2, X, 0] : h < 2 ? [X, C2, 0] : h < 3 ? [0, C2, X] : h < 4 ? [0, X, C2] : h < 5 ? [X, 0, C2] : [C2, 0, X];
    return [(R + m0) * 255, (G + m0) * 255, (B + m0) * 255];
  }
  function randomFamily() {
    if (random() < 0) { const name = random(Object.keys(FAMILIES)), f = FAMILIES[name]; return { name, F: { ...f, core: glow(f.core, 1.5, .85), body: glow(f.body, 1.5, .6), top: glow(f.top, 1.5, .65), ...shoreColours(), wt: random(.05, .3) } }; }
    const ca = random(CORE), cA = ca === 'mossstraw' ? m('moss', 'straw', .3) : P[ca], tb = random(TOP), ec = random(EDGE);
    const a = ca === 'mossstraw' ? 'moss' : ca, b = tb, c = ec;
    const lift = (k, lo, hi) => m(k, 'paper', random(lo, hi));
    const F = {
      core: glow(cA, random(1.6, 2.2), random(.8, .92)),
      body: glow(mixc(cA, P.teal, random(0, .4)), random(1.5, 2), random(.52, .66)),
      top: glow(P[tb], random(1.4, 2), random(.55, .72)), edge: glow(P[ec], 1.5, random(.5, .66)), rays: glow(cA, 1.6, .75),
      tint: P[random(['moss', 'plum', 'clay', 'wood', 'brick', 'red', 'moss', 'plum'])], wt: random(.05, .35),
      ...shoreColours(),
    };
    return { name: `${a} · ${b} · ${c}`, F };
  }
  function shoreColours() {
    const moss = shuffle([m('moss', 'soot', random(.2, .45)), P.moss, m('moss', 'straw', random(.2, .45)), m('moss', 'brass', random(.3, .55)),
      m('moss', 'clay', random(.2, .45)), m('moss', 'plum', random(.15, .35)), m('straw', 'moss', random(.3, .6))]).slice(0, floor(random(3, 6)));
    const scrub = shuffle([P.red, m('red', 'clay', .5), P.brass, m('brass', 'clay', .4), P.rose, m('plum', 'red', .4), P.straw, P.plum, m('rose', 'brass', .5)]).slice(0, floor(random(3, 6)));
    return { moss, scrub };
  }

  const vary = (c, k = 10) => hex(c.map(v => v + random(-k, k)));

  // ---------- the scene: what this lake looks like ----------
  // The colours are held to the guideline, so the layouts carry the variety.
  // A curtain runs along a path (a straight line at an angle, or an arc around a point); its lower edge
  // folds along that path, and its rays lean toward the point V.
  const curtain = (o) => {
    const k1 = TWO_PI / (o.foldLen ?? random(380, 900)), fold = o.fold ?? random(.4, 1.2);
    return Object.assign({ kind: 'line', cx: W / 2, cy: H / 2, th: 0, u0: -1500, u1: 1500, back: false, k1, A: fold / k1, C: fold / k1 * random(.25, .7),
      ph: random(TWO_PI), k2: TWO_PI / random(900, 2200), B: random(40, 160), ph2: random(TWO_PI), len: random(260, 520), strength: 1, o: random(1000), gaps: 0,
      ws: random(.22, .55) * (random() < .5 ? 1 : -1), ws2: random(.04, .12), drift: random(-30, 30), warm: random() < .55 }, o);
  };
  const LAYOUTS = {
    // 1. the first one: two or three curtains across the lake
    'across the lake'() {
      const V = { x: W * random(.15, .85), y: random() < .7 ? -H * random(.5, 1.6) : H * random(1.5, 2.4) };
      const n = random() < .6 ? 2 : 3, bands = [];
      for (let i = 0; i < n; i++) bands.push(curtain({ cy: H * random(.3, .75), th: random(-.18, .18), back: i < n - 1,
        len: i < n - 1 ? random(160, 300) : random(260, 520), strength: i < n - 1 ? random(.45, .7) : 1 }));
      return { V, bands };
    },
    // 2. one long curtain corner to corner; the other half of the lake stays dark and quiet
    'diagonal'() {
      const sgn = random() < .5 ? 1 : -1, th = sgn * random(.42, .6), V = { x: W / 2 - Math.sin(th) * H * 2, y: H / 2 - Math.cos(th) * H * 2 };
      const bands = [curtain({ cx: W * random(.42, .58), cy: H * random(.42, .58), th, back: true, len: random(140, 240), strength: .5, cy2: 0 }),
        curtain({ cx: W * random(.45, .55), cy: H * random(.45, .6), th, len: random(380, 560), B: random(20, 70) })];
      bands[0].cx += Math.sin(th) * 160; bands[0].cy -= Math.cos(th) * 160;
      return { V, bands, side: sgn > 0 ? random(['tr', 'bl']) : random(['tl', 'br']) };
    },
    // (3. the corona, a round aurora straight overhead, was taken out: it read as fireworks)
    // 4. one great fold, close up: a single curtain with big hooks and curls fills the frame
    'great fold'() {
      const V = { x: W * random(.3, .7), y: -H * random(.8, 1.4) };
      return { V, bands: [curtain({ cy: H * random(.5, .66), th: random(-.12, .12), fold: random(1.6, 2.4), foldLen: random(520, 900), len: random(480, 700), B: random(30, 90) })] };
    },
    // 5. curtains stacked into the distance: small and faint at the top, big and near at the bottom
    'stacked'() {
      const V = { x: W * random(.35, .65), y: -H * random(1.2, 2) }, n = floor(random(3, 5)), bands = [];
      for (let i = 0; i < n; i++) {
        const z = (i + 1) / n;
        bands.push(curtain({ cy: H * (.14 + .72 * z) + random(-30, 30), th: random(-.08, .08), back: i < n - 1, len: 90 + 380 * z * z,
          strength: .35 + .65 * z, foldLen: 160 + 420 * z, B: 20 + 80 * z }));
      }
      return { V, bands };
    },
    // 6. far and small: a short, faint curtain high in the lake, wide dark water and big ice below (room for text)
    'far and small'() {
      const V = { x: W * random(.3, .7), y: -H * random(.6, 1.2) };
      const b = curtain({ cx: W * random(.3, .7), cy: H * random(.2, .3), th: random(-.1, .1), u0: -random(480, 720), u1: random(480, 720), len: random(220, 340), B: random(15, 40), foldLen: random(180, 320) });
      return { V, bands: [b], side: random(['bl', 'br']), floating: floor(random(5, 9)), bigIce: true };
    },
    // 7. broken: the curtain is there in pieces, with long gaps between (the day the women stopped)
    'broken'() {
      const V = { x: W * random(.2, .8), y: -H * random(.6, 1.6) };
      return { V, bands: [curtain({ cy: H * random(.4, .6), th: random(-.2, .2), gaps: random(.28, .4), len: random(360, 540), fold: random(.9, 1.6) }),
        curtain({ cy: H * random(.25, .4), th: random(-.2, .2), gaps: .5, back: true, len: random(140, 240), strength: .5 })].sort((p, q) => q.back - p.back) };
    },
  };

  // How much of the aurora lies inside the picture: the middle of each ray, where the curtain is there.
  function wellSeen(L) {
    let seen = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (const b of L.bands) {
      const lo = Math.max(b.u0, -3000), hi = Math.min(b.u1, 3000), V = b.V || L.V;
      for (let u = lo; u < hi; u += 24) {
        const e = amount(b, u); if (e < .25) continue;
        const [x, y] = edgeAt(b, u), ang = Math.atan2(V.y - y, V.x - x);
        const mx = x + Math.cos(ang) * b.len * .4, my = y + Math.sin(ang) * b.len * .4;
        if (mx < W * .07 || mx > W * .93 || my < H * .07 || my > H * .93) continue;
        seen += 24 * b.strength * Math.min(1, e);
        x0 = Math.min(x0, mx); x1 = Math.max(x1, mx); y0 = Math.min(y0, my); y1 = Math.max(y1, my);
      }
    }
    return seen >= W * .4 && Math.max(x1 - x0, y1 - y0) >= W * .3;
  }

  function plan(seed, layout) {
    const { name, F } = randomFamily();
    // a lake whose aurora would only show as a thin strip at the edge is drawn again (another layout,
    // unless one was asked for), so the light always reaches well into the picture
    let lay, L, tries = 0;
    do { lay = LAYOUTS[layout] ? layout : random(Object.keys(LAYOUTS)); L = LAYOUTS[lay](); } while (!wellSeen(L) && ++tries < 16);
    // the lake's banks: one or two of the four corners
    const corners4 = shuffle(['tl', 'tr', 'bl', 'br']), banks = corners4.slice(0, random() < .55 ? 1 : 2);
    const shore = random(['moss', 'moss', 'autumn', 'snow']);
    const front = L.bands[L.bands.length - 1], fp = front.kind === 'arc' ? edgeAt(front, front.u1 * .5) : [front.cx, front.cy];
    const light = { x: fp[0] + random(-120, 120), y: fp[1] + random(-80, 80) };
    return { seed, name, layout: lay, F, bands: L.bands, V: L.V, banks, shore, light, bigIce: L.bigIce,
      floating: L.floating ?? floor(random(2, 7)), stars: floor(random(60, 160)) };
  }

  // The lower edge of a curtain is a folded ribbon along its path: it can run backwards, which makes hooks and curls.
  // t moves it: folds and S-ripples travel along the edge, the whole band sways slowly
  const edgeAt = (b, u, t = 0) => {
    let px, py, tx, ty;
    const wav = b.B * Math.sin(u * b.k2 + b.ph2 + t * b.ws2);
    if (b.kind === 'arc') {
      const a = b.p0 + u / b.R, r = b.R + wav;
      px = b.V.x + Math.cos(a) * r; py = b.V.y + Math.sin(a) * r * .85; tx = -Math.sin(a); ty = Math.cos(a);
    } else {
      tx = Math.cos(b.th); ty = Math.sin(b.th); px = b.cx + tx * u - ty * wav; py = b.cy + ty * u + tx * wav;
    }
    const ph = u * b.k1 + b.ph - t * b.ws + 3.2 * noise(u * .0021 + b.o, 5 + t * .02), f = .45 + 1.1 * noise(u * .0013 + b.o, 9 + t * .03);   // uneven folds
    return [px + tx * b.A * f * Math.sin(ph) - ty * b.C * f * Math.cos(ph), py + ty * b.A * f * Math.sin(ph) + tx * b.C * f * Math.cos(ph)];
  };
  // How much curtain hangs here: it thins, breaks, and comes back. 'gaps' cuts it into pieces.
  const amount = (b, u, t = 0) => {
    let e = Math.max(0, noise((u - t * b.drift) * .0017 + b.o, t * .01) * 1.9 - .45);
    if (b.gaps) e *= Math.max(0, (noise(u * .004 + b.o, 31) - b.gaps) * 4);
    if (b.u0 > -1500) { const d = Math.min(u - b.u0, b.u1 - u); e *= Math.max(0, Math.min(1, d / 260)); }   // short curtains fade at both ends
    return Math.min(1.6, e);
  };
  // ---------- layers ----------
  // The night the water reflects: each lake draws one of these (from its seed, so the same lake always
  // gets the same night). 'brown' is the first version, one dark brown; the others lay two or three
  // colours of night across the lake. ?sky=name shows only that one.
  const SKIES = {
    brown: null,
    plum: { top: m('soot', 'plum', .42), low: m('soot', 'brick', .5), marks: [m('soot', 'plum', .3), m('brick', 'plum', .45), m('soot', 'brick', .6), m('wood', 'plum', .4)] },
    moss: { top: m('soot', 'moss', .5), low: m('soot', 'brick', .55), marks: [m('soot', 'moss', .35), m('brick', 'moss', .4), m('soot', 'wood', .35), m('moss', 'wood', .5)] },
    dusk: { top: m('soot', 'brick', .4), low: m('brick', 'red', .35), marks: [m('brick', 'red', .3), m('soot', 'clay', .3), m('wood', 'brick', .5), m('brick', 'rose', .2)] },
    mixed: { top: m('soot', 'plum', .38), low: m('soot', 'moss', .42), marks: [m('soot', 'plum', .32), m('brick', 'plum', .4), m('soot', 'moss', .4), m('brick', 'moss', .35), m('soot', 'brick', .6), m('wood', 'clay', .3)] },
  };
  const skyAsked = (typeof location !== 'undefined' && (location.search.match(/sky=(\w+)/) || [])[1]) || '';
  function* water(s, gg) {
    const c = gg.drawingContext, name = SKIES.hasOwnProperty(skyAsked) ? skyAsked : random(Object.keys(SKIES)), sky = SKIES[name];
    s.sky = name;
    if (!sky) {
      c.fillStyle = hex(mixc(m('soot', 'brick', random(.2, .55)), s.F.tint, random(.08, .3))); c.fillRect(0, 0, W, H);
    } else {
      // the night is not one colour: a slow change from one side of the lake to the other
      const a = random(TWO_PI), cx = W / 2, cy = H / 2, r = Math.hypot(W, H) / 2;
      const g = c.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.addColorStop(0, hex(mixc(sky.top, s.F.tint, .08))); g.addColorStop(1, hex(mixc(sky.low, s.F.tint, .08)));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      s._skyA = a;
    }
    // long low strokes along the water: never flat black, always brown
    for (let i = 0; i < 420; i++) {
      const x = random(-100, W + 100), y = random(-60, H + 60);
      let col;
      if (!sky) col = mixc(random() < .5 ? m('soot', 'brick', random(.2, .9)) : random() < .6 ? m('brick', s.F.tint, random(.1, .35)) : m('brick', 'wood', random(.2, .6)), s.F.tint, s.F.wt);
      else {
        // marks follow the change across the lake, so the colours sit in wide soft patches, not speckles
        const k = ((x - W / 2) * Math.cos(s._skyA) + (y - H / 2) * Math.sin(s._skyA)) / Math.hypot(W, H) + .5;
        const n = sky.marks.length, j = Math.max(0, Math.min(n - 1, Math.floor(k * n + randomGaussian() * .9)));
        col = mixc(sky.marks[j], s.F.tint, s.F.wt * .5);
      }
      const br = random() < .25;
      mark(gg, br ? 'bristle' : 'cloud', vary(col, 5), x, y, random(260, 620), br ? random(60, 140) : random(160, 380), br ? random(-.35, .35) : random(TWO_PI), br ? random(.08, .2) : random(.12, .3));
      if (i % 40 === 0) yield;
    }
    // one warm area of light under the aurora, the edges stay darker (guideline: one main light)
    for (let i = 0; i < 40; i++) {
      const r = random(220, 520);
      mark(gg, 'cloud', vary(m('wood', s.F.tint, .35), 6), s.light.x + randomGaussian() * 260, s.light.y + randomGaussian() * 140, r * 2, r * 1.2, random(-.2, .2), random(.1, .22));
    }
    yield;
  }

  function* aurora(s, layers) {
    const { F, V } = s, K = layers.length;
    const pick = (b, u) => layers[1 + Math.max(0, Math.min(K - 2, floor(noise(u * .006 + b.o * 3, 77) * (K - 1) * 1.5 - (K - 1) * .25 + random(-.5, .5))))];
    for (const b of s.bands) {
      const pts = [];
      for (let u = b.u0; u < b.u1; u += 3) {
        const [x, y] = edgeAt(b, u), e = amount(b, u);
        if (e <= 0.02 || x < -400 || y < -400 || x > W + 400 || y > H + 400) continue;
        const [x2, y2] = edgeAt(b, u + 1);
        // where the ribbon turns (seen edge-on) the light piles up into a bright knot
        const knot = Math.min(2.2, .35 / (.18 + Math.abs((x2 - x) * Math.cos(Math.atan2(V.y - y, V.x - x) + HALF_PI) + (y2 - y) * Math.sin(Math.atan2(V.y - y, V.x - x) + HALF_PI))));
        const ang = Math.atan2(V.y - y, V.x - x);
        pts.push({ x, y, e, knot, ang, u, g: pick(b, u), st: b.strength, len: b.len });
      }
      const st = b.strength, scale = b.back ? .75 : 1; (s._edges ||= []).push(...pts);
      // 1. haze: a soft breath of the curtain's colour above its edge
      for (let i = 0; i < pts.length; i += 14) {
        const p = pts[i], d = b.len * .45;
        mark(layers[0], 'cloud', vary(mixc(F.body, P.brick, .45), 6), p.x + Math.cos(p.ang) * d, p.y + Math.sin(p.ang) * d, b.len * 1.3, b.len * .9, p.ang, .1 * st * Math.min(1, p.e));
      }
      yield;
      yield;
    }
    soften(layers[0], .75, 4);
    s.sprites = makeSprites(F);
  }

  // Ray sprites, painted once with the brush: a soft streak with some dry texture, coloured from the
  // curtain's lower colour to its top colour and fading out toward its end. Drawn live, hundreds a frame.
  function makeSprites(F) {
    const out = [], g = createGraphics(512, 64); g.pixelDensity(1); g.unit = 1;
    // colour pairs (lower colour -> top colour): the scene's own, plus neighbours from the palette,
    // so one curtain moves through green, teal, straw-green, with rose, plum or brick-red tops
    const lows = [F.core, F.core, glow(P.teal, 1.9, .86), glow(m('moss', 'straw', .3), 1.9, .88), glow(P.moss, 2.1, .84)];
    const highs = [F.top, glow(P.rose, 1.8, .72), glow(P.plum, 2, .66), glow(P.red, 1.7, .62), glow(P.teal, 1.6, .6)];
    const warm = [[glow(P.rose, 1.8, .78), glow(P.plum, 2, .6)], [glow(P.plum, 2, .7), glow(P.rose, 1.6, .62)], [glow(P.red, 1.8, .7), glow(P.plum, 1.8, .58)]];
    // each streak runs through 3–4 colours from bottom to top (a mixed combo, like real aurora:
    // a rosy fringe, a green body, teal, then plum or brick-red high up), different streak to streak
    const pick = (arr, not) => { let c; for (let k = 0; k < 6; k++) { c = random(arr); if (!not.includes(c)) break; } return c; };
    const pairs = [];
    for (let i = 0; i < 11; i++) {
      const warmOne = i >= 8, a1 = warmOne ? random(warm)[0] : random(lows), a2 = pick(warmOne ? highs : lows, [a1]), h1 = pick(highs, [a2]), h2 = pick(highs, [h1]);
      const stops = random() < .5 ? [a1, a2, h1] : [a1, a2, h1, h2];
      if (!warmOne && random() < .35) stops.unshift(glow(P[random(['rose', 'red'])], 1.8, .78));   // the pink lower fringe
      pairs.push(stops);
    }
    for (let i = 0; i < pairs.length; i++) {
      const stops = pairs[i];
      g.clear();
      for (let k = 0; k < 8; k++) mark(g, 'cloud', '#ffffff', random(100, 360), 32 + random(-6, 6), random(260, 440), random(30, 54), random(-.03, .03), random(.45, .75));
      for (let k = 0; k < 3; k++) mark(g, 'bristle', '#ffffff', random(140, 320), 32, random(220, 360), random(30, 50), 0, random(.25, .45));
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d');
      c.drawImage(g.elt, 0, 0);
      c.globalCompositeOperation = 'source-in';
      const gr = c.createLinearGradient(0, 0, 512, 0);
      gr.addColorStop(0, hex(mixc(stops[0], P.paper, .12)));
      stops.forEach((col, k) => gr.addColorStop(k === 0 ? .04 : .1 + .9 * k / (stops.length - 1), hex(col)));
      c.fillStyle = gr; c.fillRect(0, 0, 512, 64);
      c.globalCompositeOperation = 'destination-in';
      const fade = c.createLinearGradient(0, 0, 512, 0);
      fade.addColorStop(0, 'rgba(0,0,0,.5)'); fade.addColorStop(.06, 'rgba(0,0,0,1)'); fade.addColorStop(.45, 'rgba(0,0,0,.75)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = fade; c.fillRect(0, 0, 512, 64);
      out.push(cv);
    }
    // the glow that gathers along the lower edge
    const e = document.createElement('canvas'); e.width = e.height = 128; const ec = e.getContext('2d');
    const rg = ec.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, hex(mixc(F.core, P.paper, .3))); rg.addColorStop(.4, hex(F.core) + '88'); rg.addColorStop(1, hex(F.core) + '00');
    ec.fillStyle = rg; ec.fillRect(0, 0, 128, 128);
    const h = document.createElement('canvas'); h.width = h.height = 128; const hc = h.getContext('2d');
    const hg = hc.createRadialGradient(64, 64, 0, 64, 64, 64); hg.addColorStop(0, hex(glow(P[random(['rose', 'red', 'plum', 'rose'])], 1.9, .8)) + 'cc'); hg.addColorStop(1, hex(F.edge || F.core) + '00');
    hc.fillStyle = hg; hc.fillRect(0, 0, 128, 128);
    g.remove();
    return { rays: out.slice(0, 8), warm: out.slice(8), edge: e, hem: h };
  }

  // Draw the curtains as they are at time t: folds travel along the edge, rays flicker and flare upward,
  // patches brighten and dim on their own rhythm (lvl[k] also carries the strike).
  function liveAurora(o, c, t, lvl, calm) {
    const s = o.scene, V = s.V, sp = s.sprites, K = lvl.length;
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    o.edgePts = [];                                   // where the curtains' edges are this frame (for mending)
    const threads = [];
    for (const [bi, b] of s.bands.entries()) {
      const step = b.back ? 13 : 10, scale = b.back ? .75 : 1, M = mendOf(o, bi, b);
      let prev = null, thread = null;
      for (let u = b.u0; u < b.u1; u += step) {
        const e0 = amount(b, u, t), mv = M ? M[Math.max(0, Math.min(M.length - 1, Math.floor((u - b.u0) / MEND_BIN)))] : 0;
        let [x, y] = edgeAt(b, u, t);
        if (o.pulls?.length) { const [px, py] = pullAt(o, x, y, t); x += px; y += py; }
        const onScreen = !(x < -300 || y < -300 || x > W + 300 || y > H + 300);
        if (onScreen) o.edgePts.push([bi, u, x, y]);
        // mended light: where the sky leaves a gap, the touched water fills it, a little brighter
        const e = Math.max(e0, mv * 1.1), mended = Math.max(0, mv - e0);
        if (mended > .12 && onScreen) { (thread ||= []).push([x, y, mended]); } else if (thread) { threads.push(thread); thread = null; }
        if (e <= .03) { prev = null; continue; }
        if (!onScreen) { prev = null; continue; }
        const grp = 1 + Math.min(K - 2, Math.floor(noise(u * .004 + b.o * 3, 77) * (K - 1) * 1.4)), pulse = .6 + .6 * noise(grp * 9.7, t * .25);
        const lv = lvl[grp] * calm * pulse * (o.sparks?.length ? .08 + .92 * presence(o, bi, u) : 1) * (1 + .35 * mended); if (lv < .02) { prev = [x, y]; continue; }
        const ang = Math.atan2(V.y - y, V.x - x);
        let knot = 1;
        if (prev) { const dx = x - prev[0], dy = y - prev[1], across = Math.abs(dx * Math.cos(ang + HALF_PI) + dy * Math.sin(ang + HALF_PI)) / step; knot = Math.min(2.4, .3 / (.12 + across)); }
        prev = [x, y];
        // rays flicker and travel sideways; their length flares
        const fl = noise(u * .02 - t * .9 * Math.sign(b.ws), t * 1.3 + b.o);
        const L = b.len * (.5 + 1.9 * noise(u * .03 + t * .12, b.o) ** 1.3) * (.6 + .5 * Math.min(1, e)) * (.7 + .7 * fl);
        const a = Math.min(1, (.3 + .8 * fl * Math.min(1.3, e) * (.6 + .4 * knot)) * b.strength * lv);
        const set = b.back && b.warm ? sp.warm : sp.rays, zone = noise(u * .0022 + b.o * 2, t * .04), jit = (Math.floor(u / step) * 7919 & 0x7fffffff) % 3;
        const spr = set[Math.floor(Math.min(.999, Math.max(0, zone * 1.35 - .17)) * set.length)], hgt = (26 + 26 * fl) * scale;
        c.setTransform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), x, y);
        c.globalAlpha = a; c.drawImage(spr, -10, -hgt / 2, L, hgt);
        c.globalAlpha = Math.min(1, .5 * e * knot * b.strength * lv); c.drawImage(sp.edge, -24 * scale, -18 * scale, 48 * scale, 36 * scale);
        if (e > .25) { c.globalAlpha = .26 * b.strength * lv * (.5 + .5 * noise(u * .004 + b.o, 3)); c.drawImage(sp.hem, -30 * scale, -10 * scale, 36 * scale, 28 * scale); }
      }
      if (thread) threads.push(thread);
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // the thread that holds a mend: a fine warm line along the mended edge, glinting here and there
    for (const th of threads) {
      if (th.length < 2) continue;
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const [w, col] of [[5, 'rgba(195,173,93,'], [1.6, 'rgba(255,246,222,']]) {
        for (let i = 1; i < th.length; i++) {
          const a = Math.min(1, th[i][2] * 1.4) * (w > 3 ? .25 : .85);
          c.strokeStyle = col + a + ')'; c.lineWidth = w;
          c.beginPath(); c.moveTo(th[i - 1][0], th[i - 1][1] + 3); c.lineTo(th[i][0], th[i][1] + 3); c.stroke();
        }
      }
      for (let i = 0; i < th.length; i += 4) {
        const g = Math.max(0, Math.sin(t * 3 + i * 1.7)) ** 6 * th[i][2];
        if (g > .05) { c.fillStyle = `rgba(255,250,236,${g})`; c.beginPath(); c.arc(th[i][0], th[i][1] + 3, 2.4, 0, TWO_PI); c.fill(); }
      }
    }
  }

  function* surface(s, gg) {
    // reflected stars, tiny and warm
    s.glints = [];
    for (let i = 0; i < 140; i++) { const x = s.light.x + randomGaussian() * 420, y = s.light.y + randomGaussian() * 200; s.glints.push({ x, y, w: random(6, 22), p: random(TWO_PI), sp: random(1.5, 4) }); }
    s.starList = [];
    for (let i = 0; i < s.stars; i++) s.starList.push({ x: random(W), y: random(H), r: random() < .1 ? random(2.5, 3.6) : random(.8, 2.2), a: random(.35, .85), p: random(TWO_PI), sp: random(.6, 2) });
    // ripples: thin broken lines, a little lighter where they cross the light
    for (let i = 0; i < 70; i++) {
      const y = random(H), x0 = random(-100, W), len = random(120, 520), pts = [];
      for (let x = x0; x < x0 + len; x += 18) pts.push([x, y + Math.sin(x * .02 + i) * 2.5]);
      const lit = Math.exp(-((Math.hypot(x0 + len / 2 - s.light.x, (y - s.light.y) * 1.6) / 520) ** 2)) * .8;
      inkLine(gg, pts, random(.6, 1.2), hex(mixc(m('wood', 'clay', .4), s.F.core, Math.min(1, lit))), 25 + lit * 60, .9);
    }
    yield;
  }

  // The banks, as Icelandic lake shores look from a drone: moss grown over lava in round cushions with dark
  // cracks between them, a strip of black gravel at the water, stones half in the water, a pale band of
  // shallow water over drowned stones, tufts of sedge, and in autumn patches of red and gold scrub.
  // Colours mix across the whole palette, at different strengths for the details.
  const MOSS = [m('moss', 'soot', .35), P.moss, m('moss', 'straw', .3), m('moss', 'brass', .45), m('moss', 'clay', .3)];
  const SCRUB = [P.red, m('red', 'clay', .5), P.brass, m('brass', 'clay', .4), P.rose, m('plum', 'red', .4), P.straw];
  function* shore(s, gg) {
    for (const corner of s.banks) yield* bank(s, gg, corner);
  }
  function* bank(s, gg, corner) {
    const o = random(1000), sx = corner[1] === 'l' ? 1 : -1, sy = corner[0] === 't' ? 1 : -1, cx = sx > 0 ? 0 : W, cy = sy > 0 ? 0 : H;
    const R0 = H * random(.38, .62), stretch = random(1.2, 2);
    // the waterline: bays and capes around the corner
    const R = a => R0 * (.45 + .9 * noise(a * 1.4 + o) ** 1.3) + (noise(a * 7 + o, 4) - .5) * 110 + (noise(a * 25 + o, 6) - .5) * 30;
    const pt = (a, r) => [cx + sx * Math.cos(a) * r * stretch, cy + sy * Math.sin(a) * r];
    const line = []; for (let a = -.1; a <= HALF_PI + .1; a += .025) line.push(pt(a, R(a)));
    const land = [...line, [cx, cy]];
    const inside = (k = 1) => { const a = random(-.05, HALF_PI + .05), r = R(a) * (1 - random() ** k); return [...pt(a, r), R(a) - r, a]; };   // x, y, distance to water, angle
    const out = (a, d) => { const r = R(a) + d; return pt(a, r); };
    const toWater = a => Math.atan2(sy * Math.sin(a), sx * Math.cos(a) * stretch);

    // 1. in the water: the bank's soft reflection, then the pale shallows with drowned stones
    const far = []; for (let a = -.1; a <= HALF_PI + .1; a += .05) far.push(out(a, 10 + noise(a * 5 + o, 7) ** 2 * 190));
    wash(gg, [...line, ...far.reverse()], hex(m('soot', 'brick', .25)), 5, 14, 1.6, 0);
    const shal = []; for (let a = -.1; a <= HALF_PI + .1; a += .05) shal.push(out(a, 18 + noise(a * 4 + o, 9) * 50));
    wash(gg, [...line, ...shal.reverse()], hex(m('wood', 'moss', .45)), 10, 16, 1, .5);
    for (let i = 0; i < 40; i++) { const a = random(HALF_PI), [x, y] = out(a, random(4, 60)); mark(gg, 'dab', vary(m('soot', 'moss', .3), 8), x, y, random(14, 40), random(10, 26), random(TWO_PI), random(.2, .4)); }
    yield;
    // 2. the land: dark lava under everything
    wash(gg, land, hex(m('soot', 'brick', .3)), 18, 20, .8, 1);
    wash(gg, land, hex(m('soot', 'moss', .2)), 12, 16, .9, .6);
    // black gravel along the water
    for (let i = 0; i < 260; i++) {
      const a = random(-.05, HALF_PI + .05), d = random(0, 34), [x, y] = pt(a, R(a) - d);
      mark(gg, 'dab', vary(random([m('soot', 'wood', .3), m('soot', 'clay', .25), m('brick', 'wood', .5)]), 10), x, y, random(6, 16), random(5, 12), random(TWO_PI), random(.5, .85));
    }
    yield;
    // 3. moss cushions: shadow under each, a body, a lit top; crowded so dark cracks are left between them
    const cushions = s.shore === 'snow' ? 110 : 260;
    for (let i = 0; i < cushions; i++) {
      const [x, y, d] = inside(.8); if (d < 34) continue;
      const r = 10 * Math.exp(random(0, 2.3)), c = random(s.F.moss || MOSS), a = random(TWO_PI);
      mark(gg, 'dab', hex(m('soot', 'brick', .2)), x + 6, y + 8, r * 2.1, r * 1.7, a, .5);
      mark(gg, 'dab', vary(c, 10), x, y, r * 2, r * 1.6, a, .85);
      mark(gg, 'cloud', vary(mixc(c, P.straw, .35), 10), x - r * .3, y - r * .3, r * 1.2, r * .9, a, .45);
      if (i % 40 === 0) yield;
    }
    // autumn: patches of red and gold scrub (dwarf birch, bearberry, heather)
    if (s.shore === 'autumn' || random() < .4) for (let k = 0, n = s.shore === 'autumn' ? 9 : 3; k < n; k++) {
      const [x0, y0, d] = inside(.9); if (d < 40) continue;
      const c = random(s.F.scrub || SCRUB);
      for (let j = 0; j < 22; j++) mark(gg, random() < .6 ? 'spray' : 'dab', vary(c, 14), x0 + randomGaussian() * 40, y0 + randomGaussian() * 30, random(24, 60), random(20, 50), random(TWO_PI), random(.55, .85));
    }
    // snow: patches lying in the hollows
    if (s.shore === 'snow') for (let k = 0; k < 9; k++) {
      const [x, y, d] = inside(.7); if (d < 30) continue;
      wash(gg, ellPts(x, y, random(30, 85), random(20, 50), 12), vary(m(m('paper', 'cream', .5), 'wood', .35), 6), 14, 12, 1.4, .4);
    }
    yield;
    // 4. stones at the water's edge, half in it, lit from the top left
    for (let i = 0; i < 22; i++) {
      const a = random(-.02, HALF_PI + .02), [x, y] = pt(a, R(a) + random(-20, 16)), r = random(10, 30), q = random(TWO_PI);
      mark(gg, 'dab', hex(P.soot), x + 4, y + 6, r * 2.1, r * 1.5, q, .45);
      mark(gg, 'dab', vary(m('soot', 'brick', .5), 8), x, y, r * 2, r * 1.4, q, .9);
      mark(gg, 'dab', vary(m('clay', 'paper', .2), 10), x - r * .35, y - r * .35, r * .9, r * .45, q, .55);
    }
    // the wet line where the water meets the land
    inkLine(gg, line, 2.2, hex(m('paper', 'moss', .4)), 110, 1.5);
    yield;
    // small things on the moss: crowberry and willow leaves, cotton grass, crisp stalks
    for (let i = 0; i < 90; i++) {
      const [x, y, d] = inside(.6); if (d < 20) continue;
      mark(gg, 'spray', vary(random([...(s.F.scrub || SCRUB), ...(s.F.moss || MOSS)]), 12), x, y, random(18, 40), random(16, 34), random(TWO_PI), random(.6, .9));
    }
    for (let i = 0; i < 40; i++) {
      const [x, y, d] = inside(.5); if (d < 16) continue;
      const a = random(TWO_PI), L = random(14, 34);
      inkLine(gg, [[x, y], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y + Math.sin(a) * L, .4]], 1.2, hex(m('straw', 'clay', random())), 200, .6);
      if (random() < .5) mark(gg, 'dab', vary(m('paper', 'cream', .2), 5), x + Math.cos(a) * L, y + Math.sin(a) * L, 9, 8, random(TWO_PI), .9);
    }
    yield;
    // 5. sedge and lyme grass in tufts near the water, leaning out; their reflections already sit in the dark band
    for (let k = 0; k < 16; k++) {
      const a = random(-.02, HALF_PI + .02), [x0, y0] = pt(a, R(a) - random(6, 40)), ang = toWater(a), c = random(['straw', 'brass', 'clay', 'moss', 'rose', 'red', 'plum']), big = random(.7, 1.3);
      for (let j = 0, n = floor(random(6, 12)); j < n; j++) {
        const len = random(80, 170) * big, t = ang + random(-.8, .8);
        mark(gg, 'blade', hex(m('soot', c, .35)), x0 + Math.cos(t) * 10, y0 + Math.sin(t) * 10 + 30, len * .8, len * .15, t, .3);   // its reflection
        (s.blades ||= []).push({ col: vary(m(c, 'straw', random(0, .35)), 8), x: x0, y: y0, len, w: len * .15, ang: t, a: random(.7, .95), seed: floor(random(1e9)), head: random() < .04 });
      }
    }
    yield;
  }

  function* ice(s, gg) {
    if (s.bigIce || s.shore === 'snow' || random() < .3) for (let i = 0; i < s.floating; i++) {
      const x = random(60, W - 60), y = s.bigIce ? random(H * .45, H - 80) : random(60, H - 60), r = s.bigIce ? random(50, 110) : random(22, 60);
      const a = random(TWO_PI);
      mark(gg, 'dab', hex(P.soot), x + 5, y + 7, r * 2.1, r * 1.3, a, .35);
      mark(gg, 'dab', vary(m('cream', 'wood', .25), 6), x, y, r * 2, r * 1.25, a, .7);
      mark(gg, 'dab', vary(m('paper', s.F.core, .2), 6), x - r * .15, y - r * .15, r * 1.3, r * .8, a, .45);
    }
    yield;
  }

  function corners(gg) {
    for (let i = 0; i < 30; i++) {
      const x = random() < .5 ? randomGaussian() * 140 : W + randomGaussian() * 140, y = random() < .5 ? randomGaussian() * 120 : H + randomGaussian() * 120;
      mark(gg, 'cloud', hex(m('soot', 'brick', .2)), x, y, random(420, 700), random(300, 540), random(TWO_PI), random(.22, .38));
    }
  }

  // blur that wraps around left and right, for the tiling mist
  function softenWrap(gg, factor) {
    const src = gg.elt, w = Math.round(src.width / factor), h = Math.round(src.height / factor), sm = document.createElement('canvas');
    sm.width = w * 3; sm.height = h; const c = sm.getContext('2d'); c.imageSmoothingQuality = 'high';
    for (let k = 0; k < 3; k++) c.drawImage(src, k * w, 0, w, h);
    const g = gg.drawingContext; g.save(); g.clearRect(0, 0, src.width, src.height); g.imageSmoothingQuality = 'high';
    g.drawImage(sm, w, 0, w, h, 0, 0, src.width, src.height); g.restore();
  }
  function soften(gg, amount, factor = 5) {
    const src = gg.elt, w = Math.round(src.width / factor), h = Math.round(src.height / factor), sm = document.createElement('canvas');
    sm.width = w; sm.height = h; const c = sm.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, w, h);
    const g = gg.drawingContext; g.save(); g.globalAlpha = amount; g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, src.width, src.height); g.restore();
  }

  // ---------- paint one lake ----------
  // Paper grain and halftone laid over the moving picture every frame (soft-light, 128 = no change).
  function grain() {
    const g = createGraphics(W, H); g.pixelDensity(1); const c = g.drawingContext, id = c.createImageData(W, H), d = id.data, cell = 5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, u = (x + y) * .7071, v = (x - y) * .7071;
      const fu = ((u % cell) + cell) % cell / cell - .5, fv = ((v % cell) + cell) % cell / cell - .5, dot = Math.sqrt(fu * fu + fv * fv) < .3 ? -16 : 6;
      const val = 128 + dot + (noise(x * .02, y * .02) - .5) * 40 + (Math.random() - .5) * 26;
      d[i] = d[i + 1] = d[i + 2] = val; d[i + 3] = 255;
    }
    c.putImageData(id, 0, 0); return g;
  }

  // ---------- paint one lake ----------
  // planes: back (water, printed), aurora layers (pulse and ripple live), front (ice and shore, printed), grain
  const LAYERS = 5;
  function* paint(seed, layout) {
    Brush.prepare(seed, 1);
    const s = plan(seed, layout);
    const make = () => { const g = createGraphics(W, H); g.pixelDensity(1); g.unit = 1; return g; };
    const back = make(), front = make(), aur = Array.from({ length: LAYERS }, make);
    const out = { scene: s, back, aur, front, progress: 0 };
    const steps = [[water(s, back), 'back'], [surface(s, back), 'back'], [aurora(s, aur), 'aur'], [ice(s, front), 'front'], [shore(s, front), 'front']];
    for (let i = 0; i < steps.length; i++) {
      for (const _ of steps[i][0]) { out.progress = (i + .5) / (steps.length + 2); yield out; }
      if (i === 0) soften(back, .45);
      yield out;
    }
    corners(front); yield out;
    for (const _ of Brush.printLook(back, 1, '#EFE6D8', 1, 1)) { out.progress = .85; yield out; }
    for (const _ of Brush.printLook(front, 1, '#EFE6D8', 1, 1)) { out.progress = .92; yield out; }
    const mist = make();
    // mist that tiles left to right, so it can drift forever without a seam: every wash is also laid
    // one frame-width to the left and right, and the softening wraps around too
    for (let i = 0; i < 30; i++) {
      const col = vary(random([P.paper, m('paper', 'rose', .12), m('paper', 'straw', .12)]), 4), x = random(W), y = random(H), w = random(700, 1300), h = random(160, 320), a = random(-.08, .08), al = random(.04, .085), seed = floor(random(1e9));
      for (const dx of [-W, 0, W]) { randomSeed(seed); mark(mist, 'cloud', col, x + dx, y, w, h, a, al); }
    }
    softenWrap(mist, 10); softenWrap(mist, 10); out.mist = mist; yield out;
    const mk2 = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    out.live = mk2(W, H); out.small = mk2(W / 8, H / 8);
    // where the land is (for bubbles): the front plane's opacity at 1/16 size
    const mm = mk2(W / 16, H / 16), mc = mm.getContext('2d', { willReadFrequently: true }); mc.drawImage(front.elt, 0, 0, W / 16, H / 16);
    const md = mc.getImageData(0, 0, W / 16, H / 16).data; out.land = (x, y) => md[(((y / 16) | 0) * (W / 16) + ((x / 16) | 0)) * 4 + 3] > 40;
    out.bubbles = [];
    out.grain = grain(); out.progress = 1; out.done = true;
    return out;
  }

  // ---------- show it, moving: t in seconds ----------
  // The lake answers touch: a ring spreads and bends the reflection. Each touch also puts out one part
  // of the aurora, as one by one the women of Iceland stopped work on 24 October 1975. When every part
  // is out, the lake goes still and dark ("when they stop, everything stops"); then the light comes back.
  // The women in the light. The curtains are held up by small sparkling lights, one for each woman: the
  // curtain only shines where they are. Pick one up and drag it away and that stretch of light goes dark;
  // let go and it drifts to the others gathering on the shore, as 25,000 women filled central Reykjavík on
  // 24 October 1975. After ten have left, all the rest leave together: the light goes out, the lake goes
  // dark ("when they stop, everything stops"). Then they come back to their places and the light returns.
  const STRIKE_AFTER = 10;
  function makeSparks(s) {
    const sparks = [];
    s.bands.forEach((b, bi) => {
      for (let u = b.u0; u < b.u1; u += random(46, 80)) {
        if (amount(b, u, 0) < .15) continue;
        const [x, y] = edgeAt(b, u, 0); if (x < 20 || y < 20 || x > W - 20 || y > H - 20) continue;
        sparks.push({ bi, u, d: random(0, .5) ** 1.5, p: random(TWO_PI), sz: random(2.6, 4.8) * (b.back ? .75 : 1), state: 'home', x, y });
      }
    });
    // where they gather: on the first bank, a little in from its corner
    const cn = s.banks[0] || 'bl', gx = cn[1] === 'l' ? 230 : W - 230, gy = cn[0] === 't' ? 170 : H - 170;
    sparks.forEach(sp => { sp.gx = gx + randomGaussian() * 70; sp.gy = gy + randomGaussian() * 50; });
    return sparks;
  }
  function homeOf(o, sp, t) {
    const b = o.scene.bands[sp.bi], [x, y] = edgeAt(b, sp.u, t), V = o.scene.V, a = Math.atan2(V.y - y, V.x - x), d = sp.d * b.len * .55;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  }
  function grab(o, x, y, t) {
    if (!o.sparks || o.strike) return false;
    let best = null, bd = 46;
    for (const sp of o.sparks) if (sp.state === 'home') { const dd = Math.hypot(sp.x - x, sp.y - y); if (dd < bd) { bd = dd; best = sp; } }
    if (!best) return false;
    best.state = 'held'; best.x = x; best.y = y; o.held = best; return true;
  }
  function drag(o, x, y) { if (o.held) { o.held.x = x; o.held.y = y; } }
  function release(o, t) {
    const sp = o.held; if (!sp) return status(o);
    o.held = null; sp.state = 'leaving'; sp.t0 = t; sp.fx = sp.x; sp.fy = sp.y; sp.dur = 2.6;
    o.left = (o.left || 0) + 1;
    if (o.left >= STRIKE_AFTER && !o.strike) {                    // the rest go together
      o.strike = t;
      o.sparks.filter(q => q.state === 'home').forEach(q => { q.state = 'leaving'; q.t0 = t + random(.2, 3); q.fx = q.x; q.fy = q.y; q.dur = random(2.2, 3.4); });
    }
    return status(o);
  }
  function touch(o, x, y, t, small = false) {
    o.rings ||= [];
    if (!(o.land && o.land(x, y))) o.rings.push({ x, y, t0: t, big: !small });
    return status(o);
  }
  const status = o => ({ left: o.left || 0, of: STRIKE_AFTER, stopped: !!o.stopped, strike: !!o.strike });

  // ---------- bending the light ----------
  // Dragging across the water carries the curtain's reflection with the hand: the line of light bends
  // toward where it is led, and slowly springs back to the shape the sky gives it when let go.
  const PULL_R = 170, PULL_LIFE = 3.2;
  function pull(o, x, y, vx, vy, t) {
    (o.pulls ||= []).push({ x, y, vx, vy, t0: t });
    if (o.pulls.length > 90) o.pulls.shift();
  }
  // A hand over the bank: where it is and how it moved, read by the grass in show().
  const GRASS_R = 95, GRASS_K = 26, GRASS_C = 3.2;
  function brush(o, x, y, dx, dy, t, tap = false) { o.hand = { x, y, dx, dy, t, tap }; }
  function pullAt(o, x, y, t) {
    let dx = 0, dy = 0;
    o.pulls = o.pulls.filter(p => t - p.t0 < PULL_LIFE * 2.5);
    for (const p of o.pulls) {
      const d2 = (x - p.x) ** 2 + (y - p.y) ** 2; if (d2 > PULL_R * PULL_R * 4) continue;
      const w = Math.exp(-d2 / (PULL_R * PULL_R)) * Math.exp(-(t - p.t0) / PULL_LIFE) * 1.6;
      dx += p.vx * w; dy += p.vy * w;
    }
    const m = Math.hypot(dx, dy), cap = 260; if (m > cap) { dx *= cap / m; dy *= cap / m; }
    return [dx, dy];
  }

  // ---------- mending the light ----------
  // The sky's aurora has gaps, and its reflection mirrors them. Touching the water near a curtain draws
  // light into it there; the light spreads a little along the curtain and closes the gap in the water,
  // held by a thin thread. While people keep touching, the reflection is fuller than the sky. When no one
  // has touched it for a while, the mends fade and the gaps open again ("we will show up until we no
  // longer must show up").
  const MEND_BIN = 20, MEND_RADIUS = 130, MEND_HOLD = 6, MEND_FADE = .035;
  function mendOf(o, bi, b) {
    o.mend ||= [];
    return o.mend[bi] ||= new Float32Array(Math.ceil((b.u1 - b.u0) / MEND_BIN) + 1);
  }
  function mendAt(o, x, y, t, amountGiven = .5) {
    if (!o.edgePts) return false;
    let hit = false;
    for (const [bi, u, ex, ey] of o.edgePts) {
      const d = Math.hypot(ex - x, ey - y); if (d > MEND_RADIUS) continue;
      const b = o.scene.bands[bi], M = mendOf(o, bi, b), i = Math.floor((u - b.u0) / MEND_BIN), k = (1 - d / MEND_RADIUS) * amountGiven;
      for (let j = -3; j <= 3; j++) { const q = i + j; if (q >= 0 && q < M.length) M[q] = Math.min(1, M[q] + k * Math.exp(-j * j / 4) * .5); }
      hit = true;
    }
    if (hit) o.lastMend = t;
    return hit;
  }
  // every frame: mends spread along the curtain, and fade once no one has touched for a while
  function stepMend(o, t, dt) {
    if (!o.mend) return 0;
    const idle = t - (o.lastMend ?? -99) > MEND_HOLD;
    let total = 0, n = 0;
    for (const M of o.mend) {
      if (!M) continue;
      const prev = M.slice();
      for (let i = 0; i < M.length; i++) {
        const nb = ((prev[i - 1] ?? prev[i]) + (prev[i + 1] ?? prev[i])) / 2;
        M[i] = Math.max(0, Math.min(1, prev[i] + (nb - prev[i]) * .6 * dt + (nb > prev[i] && prev[i] > .05 ? .05 * dt : 0) - (idle ? MEND_FADE * dt : 0)));
        total += M[i]; n++;
      }
    }
    return n ? total / n : 0;
  }
  // how much of a curtain's light is held up at u: the sparks still at home nearby
  const presence = (o, bi, u) => { let p = 0; for (const sp of o.sparks) if (sp.bi === bi && (sp.state === 'home' || sp.state === 'returning')) p += Math.exp(-(((u - sp.u) / 70) ** 2)); return Math.min(1, p * 1.15); };
  const ease = v => v * v * (3 - 2 * v);
  function show(o, c, t) {
    o.rings ||= []; o.out ||= []; o.lvl ||= o.aur.map(() => 1);
    // no interaction in this version: no lights to drag (makeSparks is kept for later)
    o.sparks ||= [];
    // where each spark is now
    for (const sp of o.sparks) {
      if (sp.state === 'home') { [sp.x, sp.y] = homeOf(o, sp, t); }
      else if (sp.state === 'leaving' && t >= sp.t0) {
        const k = Math.min(1, (t - sp.t0) / sp.dur), e = ease(k), mx = (sp.fx + sp.gx) / 2, my = Math.min(sp.fy, sp.gy) - 120;   // an arc to the gathering
        sp.x = (1 - e) ** 2 * sp.fx + 2 * (1 - e) * e * mx + e * e * sp.gx; sp.y = (1 - e) ** 2 * sp.fy + 2 * (1 - e) * e * my + e * e * sp.gy;
        if (k >= 1) sp.state = 'gone';
      } else if (sp.state === 'returning') {
        const k = Math.min(1, (t - sp.t0) / sp.dur), e = ease(k), [hx, hy] = homeOf(o, sp, t);
        sp.x = sp.gx + (hx - sp.gx) * e; sp.y = sp.gy + (hy - sp.gy) * e; if (k >= 1) sp.state = 'home';
      }
    }
    o.mended = stepMend(o, t, Math.min(.1, t - (o.lastT ?? t))); o.lastT = t;
    // when everyone has gone: dark, then they come back
    let calm = 1; o.stopped = false;
    if (o.strike) {
      const allGone = o.sparks.every(q => q.state === 'gone');
      if (allGone && !o.darkAt) o.darkAt = t;
      if (o.darkAt) {
        const k = t - o.darkAt;
        calm = k < 2 ? 1 - ease(k / 2) * .8 : k < 8 ? .2 : k < 12 ? .2 + ease((k - 8) / 4) * .8 : 1;
        o.stopped = k < 9;
        if (k >= 7.5 && !o.coming) { o.coming = true; o.sparks.forEach(q => { q.state = 'returning'; q.t0 = t + random(0, 2.5); q.dur = random(2.4, 3.6); }); }
        if (k >= 12 && o.sparks.every(q => q.state === 'home')) { o.strike = 0; o.darkAt = 0; o.coming = false; o.left = 0; }
      }
    } else {
      // between strikes, the ones who left drift home again after a while
      for (const q of o.sparks) if (q.state === 'gone' && t - q.t0 - q.dur > 14) { q.state = 'returning'; q.t0 = t; q.dur = 3; o.left = Math.max(0, (o.left || 0) - 1); }
    }
    // now and then something touches the water by itself (a drop, a fish)
    if (!o.strike && Math.random() < .006) o.rings.push({ x: random(W), y: random(H), t0: t, big: false });
    o.rings = o.rings.filter(r => t - r.t0 < (r.big ? 6 : 3.5));

    c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // looking around (as in the forest studio): a slight zoom, and nearer layers shift further with the pointer
    const LK = o.look || { x: 0, y: 0 }, at = d => c.setTransform(1.035, 0, 0, 1.035, -W * .0175 - LK.x * d, -H * .0175 - LK.y * d * .5);
    at(4);
    c.drawImage(o.back.elt, 0, 0);
    const STRIP = 10;
    // how far the water shifts a strip of reflection at height y (waves + the rings that cross it)
    const bend = (y, k) => {
      let dx = Math.sin(y * .045 + t * 1.5 + k) * 2.4 + Math.sin(y * .012 - t * .6) * 3.5 + Math.sin(t * .17 + k) * 6;
      for (const r of o.rings) {
        const age = t - r.t0, rad = age * (r.big ? 170 : 110), d = Math.abs(y - r.y);
        if (d > rad + 40) continue;
        const amp = (r.big ? 16 : 6) * Math.max(0, 1 - age / (r.big ? 6 : 3.5));
        dx += Math.sin((d - rad) * .09) * amp * Math.exp(-(((d - rad) / 60) ** 2));
      }
      return dx;
    };
    // the curtains, drawn fresh for this moment, then laid on the water through the waves
    if (o.live) liveAurora(o, o.live.getContext('2d'), t, o.lvl, calm);
    const sc = o.small?.getContext('2d'); if (sc) { sc.clearRect(0, 0, W / 8, H / 8); sc.imageSmoothingQuality = 'high'; sc.drawImage(o.live, 0, 0, W / 8, H / 8); }
    c.globalCompositeOperation = 'screen';
    at(9);
    c.globalAlpha = .9 * calm; c.drawImage(o.aur[0].elt, 0, 0);
    if (o.live) {
      c.imageSmoothingQuality = 'high'; c.globalAlpha = .85; c.drawImage(o.small, 0, 0, W, H);      // the glow around the light
      c.globalAlpha = 1;
      for (let y = 0; y < H; y += STRIP) c.drawImage(o.live, 0, y, W, STRIP, bend(y, 1), y, W, STRIP);
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    at(5);
    // light catching the little waves under the aurora
    for (const g of o.scene.glints || []) {
      const a = Math.max(0, Math.sin(t * g.sp + g.p)) ** 3 * .55 * calm;
      if (a < .03) continue;
      c.strokeStyle = `rgba(239,230,216,${a})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(g.x - g.w / 2, g.y); c.lineTo(g.x + g.w / 2, g.y); c.stroke();
    }
    // reflected stars twinkle
    for (const st of o.scene.starList || []) {
      const a = st.a * (.55 + .45 * Math.sin(t * st.sp + st.p)) * (.4 + .6 * calm);
      const sx = st.x + bend(st.y, 0) * .5;
      c.fillStyle = `rgba(239,230,216,${a})`; c.beginPath(); c.arc(sx, st.y, st.r, 0, TWO_PI); c.fill();
      if (st.r > 2.4) { c.strokeStyle = `rgba(239,230,216,${a * .6})`; c.lineWidth = 1; c.beginPath(); c.moveTo(sx - st.r * 4, st.y); c.lineTo(sx + st.r * 4, st.y); c.moveTo(sx, st.y - st.r * 4); c.lineTo(sx, st.y + st.r * 4); c.stroke(); }
    }
    // ripple rings on the surface: thin pale ellipses, seen from above
    for (const r of o.rings) {
      const age = t - r.t0, life = r.big ? 6 : 3.5, f = 1 - age / life;
      for (let j = 0; j < (r.big ? 3 : 2); j++) {
        const rad = Math.max(1, age * (r.big ? 170 : 110) - j * 26);
        c.strokeStyle = `rgba(239,230,216,${f * (r.big ? .5 : .3) / (j + 1)})`; c.lineWidth = r.big ? 2 : 1.2;
        c.beginPath(); c.ellipse(r.x, r.y, rad, rad * .92, 0, 0, TWO_PI); c.stroke();
      }
    }
    at(12);
    if (o.mist) {
      const x = (t * 9) % W; c.globalAlpha = .75 + .25 * Math.sin(t * .15);
      c.drawImage(o.mist.elt, x, 0); c.drawImage(o.mist.elt, x - W, 0); c.globalAlpha = 1;
    }
    at(5);
    // bubbles rising from the lake bed: a little cluster, they grow, drift, and pop into a tiny ring
    if (o.bubbles && !o.strike && Math.random() < .05) {
      for (let k = 0; k < 8; k++) {
        const x = Math.random() * W, y = Math.random() * H; if (o.land(x, y)) continue;
        for (let j = 0, n = 1 + Math.floor(Math.random() * 4); j < n; j++) o.bubbles.push({ x: x + (Math.random() - .5) * 26, y: y + (Math.random() - .5) * 18, t0: t + Math.random() * .8, life: 1.4 + Math.random() * 2.6, r: 2 + Math.random() * 4, vx: (Math.random() - .5) * 6 });
        break;
      }
    }
    if (o.bubbles) {
      o.bubbles = o.bubbles.filter(bb => t - bb.t0 < bb.life + .45);
      for (const bb of o.bubbles) {
        const age = t - bb.t0; if (age < 0) continue;
        const x = bb.x + bb.vx * age;
        if (age < bb.life) {
          const r = bb.r * Math.min(1, .4 + age / bb.life);
          c.strokeStyle = `rgba(239,230,216,${.55 * calm})`; c.lineWidth = 1.1; c.beginPath(); c.arc(x, bb.y, r, 0, TWO_PI); c.stroke();
          c.fillStyle = `rgba(239,230,216,${.7 * calm})`; c.beginPath(); c.arc(x - r * .35, bb.y - r * .35, Math.max(.6, r * .25), 0, TWO_PI); c.fill();
        } else {
          const k = (age - bb.life) / .45;
          c.strokeStyle = `rgba(239,230,216,${(1 - k) * .45 * calm})`; c.lineWidth = .9; c.beginPath(); c.arc(x, bb.y, bb.r + k * 14, 0, TWO_PI); c.stroke();
        }
      }
    }
    at(17);
    c.drawImage(o.front.elt, 0, 0);
    // grass stalks sway in a light wind; gusts roll across the bank
    if (o.scene.blades) {
      const gg = { drawingContext: c, unit: 1 };
      // a hand brushing across the bank lays the stalks down the way it moves; each one springs back up
      const dt = Math.min(.05, Math.max(0, t - (o.grassT ?? t))); o.grassT = t;
      const hand = o.hand && t - o.hand.t < .12 ? o.hand : null;
      for (const bl of o.scene.blades) {
        bl.bend ??= 0; bl.spin ??= 0;
        if (hand) {
          const mx = bl.x + Math.cos(bl.ang) * bl.len * .5, my = bl.y + Math.sin(bl.ang) * bl.len * .5, d = Math.hypot(mx - hand.x, my - hand.y);
          if (d < GRASS_R) {
            const f = (1 - d / GRASS_R) ** 2, side = -Math.sin(bl.ang) * hand.dx + Math.cos(bl.ang) * hand.dy;   // how much the hand moves across the stalk
            bl.spin += Math.max(-1, Math.min(1, side / 14)) * f * 60 * dt + (hand.tap ? (Math.random() - .5) * f * 6 : 0);
          }
        }
        bl.spin += (-GRASS_K * bl.bend - GRASS_C * bl.spin) * dt;      // a spring, a little underdamped, so it wobbles as it rises
        bl.bend = Math.max(-1.25, Math.min(1.25, bl.bend + bl.spin * dt));
        const sway = (Math.sin(t * 1.3 + bl.x * .012 + bl.y * .008) * .05 + Math.sin(t * .45 - bl.x * .003) * .06 * (.5 + .5 * Math.sin(t * .2))) * (bl.len / 140) + bl.bend;
        const flat = 1 + .12 * Math.abs(bl.bend);                           // lying down, it looks a little longer from above
        randomSeed(bl.seed); mark(gg, 'blade', bl.col, bl.x, bl.y, bl.len * flat, bl.w, bl.ang + sway, bl.a);
        if (bl.head) { const a = bl.ang + sway; c.fillStyle = 'rgba(239,230,216,.9)'; c.beginPath(); c.arc(bl.x + Math.cos(a) * bl.len * .95, bl.y + Math.sin(a) * bl.len * .95, 3.2, 0, TWO_PI); c.fill(); }
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (calm < 1) { c.fillStyle = `rgba(26,13,11,${(1 - calm) * .45})`; c.fillRect(0, 0, W, H); }
    // drawn above the bank and the dark, so the gathering on the shore stays visible. the women: small sparkling lights in the curtain, gathered on the shore when they have left
    for (const sp of o.sparks) {
      const tw = .6 + .4 * Math.sin(t * 3.1 + sp.p) * Math.sin(t * 1.7 + sp.p * 2), held = sp.state === 'held', hov = o.hover === sp;
      const r = sp.sz * (held || hov ? 1.7 : 1) * (.85 + .3 * tw), a = (sp.state === 'gone' ? .75 : .95) * (.55 + .45 * tw);
      const gl = c.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 6);
      gl.addColorStop(0, `rgba(255,250,236,${a})`); gl.addColorStop(.25, `rgba(239,230,216,${a * .45})`); gl.addColorStop(1, 'rgba(239,230,216,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(sp.x, sp.y, r * 6, 0, TWO_PI); c.fill();
      c.strokeStyle = `rgba(255,250,236,${a * .7})`; c.lineWidth = 1; c.beginPath();
      c.moveTo(sp.x - r * 4.5, sp.y); c.lineTo(sp.x + r * 4.5, sp.y); c.moveTo(sp.x, sp.y - r * 4.5); c.lineTo(sp.x, sp.y + r * 4.5); c.stroke();
    }

    if (o.grain) { c.globalCompositeOperation = 'soft-light'; c.drawImage(o.grain.elt, 0, 0); }
    c.restore();
    return { calm, stopped: !!o.stopped };
  }
  function remove(o) { [o.back, o.front, o.grain, o.mist, ...o.aur].forEach(g => g?.remove()); }

  return { paint, show, touch, mendAt, pull, brush, grab, drag, release, status, remove, nearSpark: (o, x, y) => (o.sparks || []).find(sp => sp.state === 'home' && Math.hypot(sp.x - x, sp.y - y) < 46), W, H, FAMILIES, LAYOUTS: Object.keys(LAYOUTS) };
})();
