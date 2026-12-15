/* =========================================================================
   GENERATIVE TITLE  (About page)

   The site calls   generativeTitle(host, text)   when About opens, and the
   function it returns when About closes. `host` is an empty, full-width
   <div class="generative-title"> that grows with whatever is put in it.

   To change the look: edit TITLE below.
   To replace the sketch: replace everything inside generativeTitle().
   ========================================================================= */
const TITLE = {
  style: 'brush',        // Hand: 'marker' | 'diary' | 'brush' (Brush poster)
  tip: 'ink',            // Brush tip: 'crayon' | 'ink'
  ink: '#823730',        // Brick Red
  bg: 'none',            // 'none' (the page's paper shows through) | 'white'
  size: w => Math.min(76, w * .15),   // 76px; smaller only where the longest word would not fit
  mess: .75, thick: .40, dry: .60, cross: 0, width: 1,
  leading: 1.2,          // brush style only: line spacing, 1 = the original sketch (lines touch)
  ragged: 0,             // brush style only: uneven line starts, 1 = the original sketch
  seed: 13,              // same seed = same hand
  speed: 2.2             // writing speed, 1 = the original sketch
};
function generativeTitle(host, text) {
  let sketch, observer, closed = false;
  const firstTime = !generativeTitle.written;   // later visits show it already written
  generativeTitle.written = true;
  loadP5().then(P5 => { if (!closed) sketch = new P5(run, host); })
    .catch(() => host.parentElement?.classList.add('static'));   // plain text if p5 cannot load
  return () => { closed = true; observer?.disconnect(); sketch?.remove(); };

  function run(p) {
const random = (...a) => p.random(...a), randomGaussian = (...a) => p.randomGaussian(...a), noise = (...a) => p.noise(...a);
const TWO_PI = Math.PI * 2;
const opts = { ...TITLE, text: text.normalize('NFC') };
let grain = null, items = [], specks = [], ink, total = 0;
let anim = { on: false, start: 0 }, hostWidth = 0;

p.setup = () => {
  p.pixelDensity(2);
  p.createCanvas(10, 10);
  p.noLoop();
  loadFonts();
  Promise.all(['Reenie Beanie', 'Patrick Hand'].map(f => document.fonts.load(`40px "${f}"`, text)))
    .catch(() => {})
    .then(() => {
      if (closed) return;
      rebuild(firstTime && !matchMedia('(prefers-reduced-motion: reduce)').matches);
      observer = new ResizeObserver(() => { if (host.clientWidth !== hostWidth) rebuild(); });
      observer.observe(host);
    });
};
function rebuild(animate = false) {
  hostWidth = host.clientWidth;
  if (!hostWidth) return;
  // The canvas is wider than the column by the sketch's own margins, then pulled left
  // so that the ink itself starts and ends where the text below does.
  const W = hostWidth + 2 * Math.max(14, Math.round(hostWidth * .03));
  opts.size = TITLE.size(hostWidth);
  // Letters vary in width, so a line can come out longer than planned: wrap earlier until all fit.
  let res, left, right;
  for (opts.width = TITLE.width; opts.width > .5; opts.width -= .04) {
    p.randomSeed(TITLE.seed); p.noiseSeed(TITLE.seed);
    specks = [];
    res = opts.style === 'marker' ? layoutMarker(W) : layoutSkel(W, opts.style === 'brush');
    [left, right] = inkEdges(res.items);
    if (right - left <= hostWidth) break;
  }
  items = res.items; total = res.t;
  grain = opts.style === 'marker' || (opts.style === 'brush' && opts.tip === 'ink') ? null : makeGrain(opts.dry, opts.style === 'brush');
  p.resizeCanvas(W, res.height, true);
  p.canvas.style.marginLeft = -Math.round(left) + 'px';
  if (ink) ink.remove();
  ink = p.createGraphics(W, res.height);
  anim.on = animate; anim.start = p.millis();
  if (animate) p.loop(); else { p.noLoop(); p.redraw(); }
}
function inkEdges(items) {
  let a = Infinity, b = 0;
  for (const it of items) {
    if (it.kind === 'text') { a = Math.min(a, it.x); b = Math.max(b, it.x + it.w); continue; }
    for (const st of it.strokes) for (const side of [st.L || st.pts, st.R || st.pts]) for (const [x] of side) { a = Math.min(a, x); b = Math.max(b, x); }
  }
  return [a, b];
}
p.draw = () => {
  if (!ink) return;
  let t = Infinity;
  if (anim.on) {
    t = (p.millis() - anim.start) / 1000 * TITLE.speed;
    if (t > total + .3) { anim.on = false; p.noLoop(); t = Infinity; }
  }
  render(ink, t);
  p.clear();
  if (opts.bg === 'white') p.background(255);
  p.image(ink, 0, 0);
};

/* ----- original sketch from here on ----- */
const measureCtx = document.createElement('canvas').getContext('2d');

const MARKER_STACK = '"Reenie Beanie", "Patrick Hand", cursive';

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------------------------------------------------------------------
   SKELETON ALPHABET — each letter is a few pen strokes in a 1×1 box
   (x: 0→1 scaled by the letter's width, y: 0 top → 1 baseline).
   L = straight polyline, S = smooth curve through the points.
   ------------------------------------------------------------------------- */
const L = (...p) => ({ s: 0, p }), S = (...p) => ({ s: 1, p });
const RING = S(.55,0, .12,.12, 0,.5, .12,.88, .5,1, .88,.88, 1,.5, .9,.12, .42,.03);
const BOWL_P = S(0,0, .6,0, .95,.14, .95,.4, .6,.54, 0,.54);
const DOT = L(.47,.93, .53,1);
const SK = {
  A: [.8, L(0,1, .5,0, 1,1), L(.2,.62, .8,.62)],
  B: [.7, L(0,0, 0,1), S(0,0, .6,0, .9,.12, .9,.36, .6,.48, 0,.48), S(0,.48, .65,.48, 1,.62, 1,.86, .65,1, 0,1)],
  C: [.75, S(1,.15, .7,0, .3,0, 0,.3, 0,.7, .3,1, .7,1, 1,.85)],
  D: [.75, L(0,0, 0,1), S(0,0, .5,0, .95,.25, 1,.5, .95,.75, .5,1, 0,1)],
  E: [.62, L(1,0, 0,0, 0,1, 1,1), L(0,.5, .8,.5)],
  F: [.6, L(1,0, 0,0, 0,1), L(0,.5, .8,.5)],
  G: [.8, S(1,.15, .7,0, .3,0, 0,.3, 0,.7, .3,1, .75,1, 1,.75, 1,.55), L(1,.55, .55,.55)],
  H: [.75, L(0,0, 0,1), L(1,0, 1,1), L(0,.5, 1,.5)],
  I: [.22, L(.5,0, .5,1)],
  J: [.55, S(1,0, 1,.75, .8,1, .4,1, 0,.8)],
  K: [.7, L(0,0, 0,1), L(1,0, 0,.58), L(.3,.42, 1,1)],
  L: [.58, L(0,0, 0,1, 1,1)],
  M: [.9, L(0,1, 0,0, .5,.62, 1,0, 1,1)],
  N: [.75, L(0,1, 0,0, 1,1, 1,0)],
  O: [.85, RING],
  P: [.65, L(0,1, 0,0), BOWL_P],
  Q: [.85, RING, L(.6,.72, 1.05,1.08)],
  R: [.68, L(0,1, 0,0), BOWL_P, L(.42,.54, 1,1)],
  S: [.65, S(1,.12, .75,0, .25,0, 0,.18, .1,.4, .5,.5, .9,.6, 1,.82, .75,1, .25,1, 0,.88)],
  T: [.75, L(0,0, 1,0), L(.5,0, .5,1)],
  U: [.75, S(0,0, 0,.7, .2,1, .8,1, 1,.7, 1,0)],
  V: [.8, L(0,0, .5,1, 1,0)],
  W: [1, L(0,0, .25,1, .5,.35, .75,1, 1,0)],
  X: [.75, L(0,0, 1,1), L(1,0, 0,1)],
  Y: [.75, L(0,0, .5,.5, 1,0), L(.5,.5, .5,1)],
  Z: [.7, L(0,0, 1,0, 0,1, 1,1)],
  0: [.6, RING],
  1: [.35, L(0,.2, .6,0, .6,1)],
  2: [.6, S(0,.2, .25,0, .75,0, 1,.25, .9,.5, 0,1), L(0,1, 1,1)],
  3: [.6, S(0,.1, .4,0, .9,.1, .9,.38, .45,.48), S(.45,.48, 1,.6, 1,.88, .6,1, 0,.9)],
  4: [.65, L(.75,1, .75,0, 0,.7, 1,.7)],
  5: [.6, L(.95,0, .1,0, 0,.45), S(0,.45, .5,.38, .95,.55, 1,.8, .7,1, .3,1, 0,.9)],
  6: [.6, S(.9,.05, .5,0, .1,.3, 0,.7, .2,1, .7,1, 1,.8, .9,.55, .5,.48, .1,.6)],
  7: [.6, L(0,0, 1,0, .35,1)],
  8: [.6, S(.5,.48, .1,.36, .1,.1, .5,0, .9,.1, .9,.36, .5,.48, 0,.62, 0,.9, .5,1, 1,.9, 1,.62, .5,.48)],
  9: [.6, S(.95,.4, .5,.52, .05,.35, .1,.05, .5,0, .9,.1, 1,.4, .9,.8, .5,1, .1,.95)],
  '.': [.25, DOT], ',': [.25, L(.55,.9, .35,1.12)], ':': [.25, L(.47,.35, .53,.41), DOT], ';': [.25, L(.47,.35, .53,.41), L(.55,.9, .35,1.12)],
  '!': [.25, L(.5,0, .5,.7), DOT], '?': [.6, S(0,.2, .3,0, .7,0, 1,.22, .9,.45, .5,.55, .5,.72), DOT],
  '-': [.5, L(0,.55, 1,.55)], '–': [.8, L(0,.55, 1,.55)], '—': [1, L(0,.55, 1,.55)],
  "'": [.2, L(.5,0, .45,.22)], '’': [.2, L(.5,0, .45,.22)], '"': [.4, L(.2,0, .15,.22), L(.8,0, .75,.22)],
  '/': [.5, L(1,0, 0,1)], '+': [.6, L(.5,.3, .5,.8), L(0,.55, 1,.55)], '=': [.6, L(0,.42, 1,.42), L(0,.68, 1,.68)]
};
// Vietnamese & other accents, drawn as extra strokes above / below the letter
const MARKS = {
  '̀': L(.32,-.22, .58,-.02),                 // grave
  '́': L(.42,-.02, .68,-.22),                 // acute
  '̃': S(.18,-.04, .36,-.17, .6,-.05, .82,-.18), // tilde
  '̉': S(.36,-.18, .58,-.22, .6,-.1, .48,-.03),  // hook above
  '̂': L(.18,-.02, .5,-.2, .82,-.02),         // circumflex
  '̆': S(.2,-.2, .35,-.02, .65,-.02, .8,-.2), // breve
  '̈': L(.3,-.1, .32,-.06), '̇': L(.49,-.1, .51,-.06)
};
function glyphDef(ch, ms = 1) {
  const d = ch.normalize('NFD');
  let base = d[0]; const marks = [...d.slice(1)], extra = [];
  if (base === 'Đ') { base = 'D'; extra.push(L(-.12,.5, .42,.5)); }
  const def = SK[base];
  if (!def) return null;
  const strokes = [...def.slice(1), ...extra];
  const stacked = marks.includes('̂') || marks.includes('̆');
  let k = 0;
  for (const c of marks) {
    if (c === '̣') { strokes.push(L(.48,1.15, .52,1.21)); continue; }   // dot below
    if (c === '̛') { strokes.push(S(.8,.14, 1,.04, 1.08,-.1)); continue; } // horn (ơ ư)
    const m = MARKS[c]; if (!m) continue;
    const dx = stacked && k > 0 && c !== '̃' ? .32 : 0;
    const dy = (-.1 - k * .24) * ms; k++;
    strokes.push({ s: m.s, p: m.p.map((v, i) => i % 2 ? v * ms + dy : v + dx) });
  }
  return { w: def[0], strokes };
}

/* ---------- path helpers ---------- */
function catmull(c, n) {
  if (c.length < 3) return c.slice();
  const out = [];
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[i - 1] || c[i], p1 = c[i], p2 = c[i + 1], p3 = c[i + 2] || p2;
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(c[c.length - 1]);
  return out;
}
function resample(pts, step) {
  const out = [pts[0]]; let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let pos = step - carry;
    while (pos <= d) { const t = pos / d; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); pos += step; }
    carry = d - (pos - step);
  }
  const last = pts[pts.length - 1];
  if (out.length < 2 || Math.hypot(out[out.length - 1][0] - last[0], out[out.length - 1][1] - last[1]) > step * .3) out.push(last);
  return out;
}
const pathLen = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);

// control points (px) → jittered, overshooting, trembling hand path
function handPath(cps, smooth, jit, ov, trem, step) {
  cps = cps.map(([x, y]) => [x + randomGaussian(0, jit), y + randomGaussian(0, jit)]);
  const ext = (a, b, amt) => { const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [a[0] + dx / l * amt, a[1] + dy / l * amt]; };
  const n = cps.length;
  if (n >= 2 && Math.hypot(cps[0][0] - cps[1][0], cps[0][1] - cps[1][1]) > ov) {
    cps[0] = ext(cps[0], cps[1], random(-.2, 1) * ov);
    cps[n - 1] = ext(cps[n - 1], cps[n - 2], random(-.2, 1) * ov);
  }
  let pts = resample(smooth ? catmull(cps, 10) : cps, step);
  const sd = random(1000);
  return pts.map((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)];
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    const t = (noise(sd + i * .06) - .5) * 2 * trem;
    return [p[0] - dy / l * t, p[1] + dx / l * t];
  });
}
const penStroke = (pts, w) => ({ type: 'pen', pts, w, len: pathLen(pts) });
// pen with pressure: a thin ribbon whose width swells and thins along the line
function penRibbon(pts, w, m) { const st = brushStroke(pts, w / 2, .25 + m * .2, 0); st.br = []; return st; }

// path → ragged dry-brush ribbon with bristle gaps
function brushStroke(pts, base, m, dry) {
  const n = pts.length, sd = random(1000), Lp = [], Rp = [], HW = [], N = [];
  const taper = random() < .5 ? random(.35, .8) : 1, press = random(1, 1.35);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1 || 1);
    const q = pts[Math.min(i + 1, n - 1)], o = pts[Math.max(i - 1, 0)];
    let dx = q[0] - o[0], dy = q[1] - o[1]; const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    let hw = base * (.7 + .6 * noise(sd + t * 2.5));
    if (t < .08) hw *= press + (1 - press) * t / .08;
    if (t > .85) hw *= 1 + (taper - 1) * (t - .85) / .15;
    const rl = hw + (noise(sd + 200 + i * .18) - .5) * base * .7 * m + (random() - .5) * base * .14 * m;
    const rr = hw + (noise(sd + 300 + i * .18) - .5) * base * .7 * m + (random() - .5) * base * .14 * m;
    Lp.push([pts[i][0] + nx * rl, pts[i][1] + ny * rl]);
    Rp.push([pts[i][0] - nx * rr, pts[i][1] - ny * rr]);
    HW.push(hw); N.push([nx, ny]);
  }
  const br = [], nb = Math.round(1 + dry * 8);
  for (let b = 0; b < nb; b++) {
    const off = random(-.8, .8), lw = random(.4, 1.2) * Math.max(.6, base * .08), segs = [];
    let on = -1;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1 || 1);
      const thr = .76 - dry * .2 - (t > .65 ? (t - .65) * dry * 1.1 : 0);
      if (noise(sd + 50 + b * 13.7, i * .05) > thr) { if (on < 0) on = i; }
      else if (on >= 0) { segs.push([on, i]); on = -1; }
    }
    if (on >= 0) segs.push([on, n - 1]);
    br.push({ off, lw, segs });
  }
  return { type: 'brush', pts, L: Lp, R: Rp, HW, N, br, len: pathLen(pts) };
}

// path → crayon / pencil stroke: a bundle of thin waxy strands laid side by side.
// Strands break up where the crayon skips over the paper, much more at the edges,
// so the stroke has a soft, broken, grainy outline instead of a clean marker edge.
function crayonStroke(pts, base, m, dry) {
  const n = pts.length, sd = random(1000), HW = [], N = [];
  const press = random(1, 1.25), taper = random(.4, .9);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1 || 1);
    const q = pts[Math.min(i + 1, n - 1)], o = pts[Math.max(i - 1, 0)];
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    N.push([-dy / l, dx / l]);
    let hw = base * (.75 + .5 * noise(sd + t * 2.2));
    if (t < .1) hw *= press + (1 - press) * t / .1;
    if (t > .8) hw *= 1 + (taper - 1) * (t - .8) / .2;
    HW.push(hw);
  }
  const ns = Math.max(12, Math.round(base * 2.4)), strands = [];
  for (let k = 0; k < ns; k++) {
    const off = -1 + 2 * (k + .5) / ns + random(-.6, .6) / ns;
    const edge = Math.abs(off);
    const lw = Math.max(.6, base * 2 / ns * random(1.3, 2.6) * (1 - edge * .45));
    const thr = .18 + edge * edge * edge * (.4 + dry * .4) + dry * .1;   // edges skip more
    const segs = []; let on = -1;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1 || 1);
      const v = .6 * noise(sd + k * 7.31, i * .22) + .4 * noise(sd + 40 + k * 3.1, i * .05) + (t > .75 ? -(t - .75) * dry * .8 : 0);
      if (v > thr) { if (on < 0) on = i; } else if (on >= 0) { if (i - on > 1) segs.push([on, i]); on = -1; }
    }
    if (on >= 0 && n - 1 - on > 1) segs.push([on, n - 1]);
    strands.push({ off, lw, segs, wob: random(1000), wa: base * .06 * m });
  }
  return { type: 'crayon', pts, HW, N, strands, len: pathLen(pts) };
}

// path → ink brush: solid wet ink that runs dry toward the end of the stroke,
// leaving long bristle streaks (like sumi / poster paint on paper)
function inkStroke(pts, base, m, dry) {
  const st = brushStroke(pts, base, m * .55, 0);
  const n = st.pts.length, sd = random(1000), br = [], nb = Math.round(3 + dry * 12);
  const dryStart = random(.3, .65);
  for (let b = 0; b < nb; b++) {
    const off = random(-.9, .9), lw = random(.5, 1.8) * Math.max(.7, base * .09), segs = [];
    let on = -1;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1 || 1), d = t > dryStart ? (t - dryStart) / (1 - dryStart) : 0;
      const thr = .82 - dry * .12 - d * d * (.25 + dry * .5);
      if (noise(sd + b * 9.7, i * .035) > thr) { if (on < 0) { on = i; } }
      else if (on >= 0) { segs.push([on, i]); on = -1; }
    }
    if (on >= 0) { segs.push([on, n - 1]); }
    br.push({ off, lw, segs });
  }
  st.br = br;
  return st;
}

/* ---------- cross-outs & scribbles ---------- */
function strikeOut(x0, x1, yc, h, w, m) {
  const out = [], n = 1 + Math.floor(random(3));
  for (let i = 0; i < n; i++) {
    const y = yc + random(-.2, .2) * h, pad = h * random(.1, .5);
    const cps = [[x0 - pad, y + random(-.15, .15) * h], [(x0 + x1) / 2, y + random(-.12, .12) * h], [x1 + pad, y + random(-.15, .15) * h]];
    out.push(penStroke(handPath(cps, true, h * .03 * m, 0, h * .05 * m, 2), w * random(.9, 1.4)));
  }
  return out;
}
function scribbleOut(x0, x1, yc, h, w) {
  const pts = [], passes = random(2, 4.5), N = Math.max(120, Math.round((x1 - x0) / h * 65));
  let a = random(TWO_PI);
  for (let i = 0; i <= N; i++) {
    const u = i / N; a += random(.55, .95);
    const sweep = (Math.sin(u * Math.PI * passes - Math.PI / 2) + 1) / 2;
    pts.push([x0 + (x1 - x0) * sweep + Math.cos(a) * h * .38, yc + Math.sin(a) * h * .42 + random(-1, 1) * h * .08]);
  }
  return [penStroke(resample(catmull(pts, 4), 2), w * random(1.3, 2.1))];
}
function circleWord(x0, x1, top, bot, w, m) {
  const h = bot - top, cx = (x0 + x1) / 2, cy = (top + bot) / 2, rx = (x1 - x0) / 2 + h * .45, ry = h * .85;
  const a0 = random(TWO_PI), turns = random(1.05, 1.35), tilt = random(-.1, .1), pts = [];
  for (let i = 0; i <= 48; i++) {
    const a = a0 + i / 48 * turns * TWO_PI, r = 1 + random(-.05, .05) + i / 48 * .15;
    const x = cx + Math.cos(a) * rx * r;
    pts.push([x, cy + Math.sin(a) * ry * r + (x - cx) * tilt]);
  }
  return [penRibbon(handPath(pts, true, h * .02 * m, 0, h * .04 * m, 2), w, m)];
}
function swoosh(x0, x1, top, bot, w, m) {
  const h = bot - top, y = bot + h * .22;
  const cps = [[x0 - h * .2, y + h * .05], [(x0 + x1) / 2, y + h * .14], [x1 + h * .6, y - h * .25],
               [x1 + h * .2, y + h * .38], [x0 + (x1 - x0) * .35, y + h * .5], [x0 - h * .4, y + h * .3]];
  return [penRibbon(handPath(cps, true, h * .05 * m, 0, h * .04 * m, 2), w, m)];
}
function boxWord(x0, x1, top, bot, w, m) {
  const h = bot - top, p = h * .3;
  const cps = [[x0 - p, top - p * .6], [x1 + p, top - p * .8], [x1 + p * 1.1, bot + p * .7], [x0 - p * .9, bot + p * .6], [x0 - p * 1.1, top - p * 1.3]];
  return [penRibbon(handPath(cps, false, h * .05 * m, h * .12, h * .02 * m, 2), w, m)];
}
// thick black marker bars that redact a whole line (or most of it)
function maybeRedact(out, x0, x1, top, bot, ch, m, t) {
  if (opts.cross <= 0 || random() > opts.cross * .45 || x1 - x0 < ch) return t;
  const h = bot - top, strokes = [], n = 1 + (random() < .35 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const yc = top + h * (n === 1 ? random(.4, .6) : (i ? .74 : .3));
    const xa = x0 - ch * random(0, .4);
    const xb = random() < .6 ? x1 + ch * random(0, .5) : x0 + (x1 - x0) * random(.45, .85);
    const cps = [[xa, yc + random(-.1, .1) * h], [(xa + xb) / 2, yc + random(-.12, .12) * h], [xb, yc + random(-.15, .15) * h]];
    const pts = handPath(cps, true, ch * .03 * m, 0, ch * .02 * m, 2);
    strokes.push(brushStroke(pts, h * random(.42, .55) / (n === 1 ? 1 : 1.3), .25 + m * .3, .45));
  }
  const len = strokes.reduce((s, st) => s + st.len, 0), dur = Math.min(1.5, len / (ch * 25));
  out.push({ kind: 'skel', strokes, total: len, t0: t, dur });
  return t + dur + .1;
}
function tangle(cx, cy, R, w) {
  // long, flat, fast loops that slide sideways — like a pen thrashing across the page
  const pts = [], N = Math.floor(random(120, 260)), sd = random(1000), tilt = random(-.25, .1);
  let a = random(TWO_PI), ox = 0, oy = 0;
  for (let i = 0; i < N; i++) {
    a += random(.25, .55);
    ox += random(-1, 1) * R * .12; oy += random(-1, 1) * R * .04;
    ox *= .95; oy *= .95;
    const r = R * (.3 + .7 * noise(sd + i * .03)), rx = 1.8 + 1.4 * noise(sd + 99 + i * .01);
    const x = Math.cos(a) * r * rx + ox;
    pts.push([cx + x, cy + oy + Math.sin(a) * r * (.28 + .25 * noise(sd + 7 + i * .02)) + x * tilt]);
  }
  return [penStroke(resample(catmull(pts, 4), 2), w)];
}

/* ---------------------------------------------------------------------------
   LAYOUT — MARKER (font glyphs)
   ------------------------------------------------------------------------- */
function layoutMarker(W) {
  const m = opts.mess, s = opts.size, out = [];
  const margin = Math.max(24, W * .07), maxW = (W - margin * 2) * opts.width;
  const mw = (str, size) => { measureCtx.font = `${size}px ${MARKER_STACK}`; return measureCtx.measureText(str).width; };
  const lines = wrap(opts.text, w => mw(w, s) + [...w].length * s * .05, s * .4, maxW);
  const crossW = s * (.006 + opts.thick * .05);
  let y = margin + s * .85, t = 0, gi = 0;
  lines.forEach((words, li) => {
    const slope = random(-.035, .035) * m, x0 = margin + random(0, s * .35) * m;
    const lineLean = random(.02, .16) * m;
    let x = x0;
    words.forEach(word => {
      const wordLean = lineLean + random(-.08, .1) * m, wordSize = 1 + random(-.08, .1) * m, wordLift = random(-1, 1) * s * .06 * m;
      const wx0 = x; let top = 1e9, bot = -1e9;
      for (const ch of [...word]) {
        const size = s * wordSize * (1 + random(-.14, .2) * (.3 + m));
        const sx = 1 + random(-.16, .18) * m, sy = 1 + random(-.1, .16) * m;
        const w = mw(ch, size) * sx;
        const dy = (noise(gi * .25, li * 9.1) - .5) * s * .32 * m + random(-1, 1) * s * .045 * m + wordLift;
        const gy = y + dy + (x - x0) * slope, dur = .05 + .09 * (w / s);
        out.push({ kind: 'text', ch, x, y: gy, size, w, sx, sy, font: MARKER_STACK,
          lean: wordLean + random(-.06, .06) * m, rot: randomGaussian(0, .1 * m),
          weight: s * (.006 + opts.thick * .05) * random(.65, 1.4), gseed: Math.floor(random(1e9)), t0: t, dur });
        top = Math.min(top, gy - size * .62); bot = Math.max(bot, gy + size * .05);
        t += dur; gi++;
        x += w + s * (.035 + random(-.02, .11) * m) + (random() < .08 * m ? s * random(.05, .15) : 0);
      }
      t = maybeCross(out, wx0, x - s * .05, top, bot, crossW, m, t);
      x += s * .34 * random(.85, 1.35 + m * .3); t += .12;
    });
    t += .25;
    y += s * random(1, 1.12 + m * .12);
  });
  return { items: out, height: Math.ceil(y - s * .35 + margin), t };
}

function wrap(text, widthOf, gap, maxW) {
  const lines = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push([]); continue; }
    let cur = [], curW = 0;
    for (const w of words) {
      const ww = widthOf(w), add = (cur.length ? gap : 0) + ww;
      if (cur.length && curW + add > maxW) { lines.push(cur); cur = [w]; curW = ww; }
      else { cur.push(w); curW += add; }
    }
    lines.push(cur);
  }
  return lines;
}

function maybeCross(out, x0, x1, top, bot, w, m, t) {
  if (opts.cross <= 0 || random() > opts.cross * .4) return t;
  const h = bot - top, yc = top + h * .55;
  const r = random(), diary = opts.style === 'diary';
  const strokes = diary && r < .15 ? circleWord(x0, x1, top, bot, w, m)
                : diary && r < .27 ? swoosh(x0, x1, top, bot, w, m)
                : diary && r < .4 ? boxWord(x0, x1, top, bot, w, m)
                : r < (diary ? .72 : .55) ? strikeOut(x0, x1, yc, h, w, m) : scribbleOut(x0, x1, yc, h * 1.1, w);
  const len = strokes.reduce((s, st) => s + st.len, 0), dur = Math.min(1.2, len / (h * 30));
  out.push({ kind: 'skel', strokes, total: len, t0: t, dur });
  return t + dur + .1;
}

/* ---------------------------------------------------------------------------
   LAYOUT — DIARY + BRUSH (skeleton strokes)
   ------------------------------------------------------------------------- */
function layoutSkel(W, brush) {
  const m = opts.mess, out = [];
  const margin = brush ? Math.max(14, W * .03) : Math.max(24, W * .08);
  const maxW = (W - margin * 2) * opts.width;
  const ch = brush ? opts.size : opts.size * .5;               // cap height in px
  const cwF = brush ? .5 : .72, gapF = brush ? .2 : .2, wordGapF = brush ? .45 : .7;
  const penW = ch * (.035 + opts.thick * .09);
  const base = ch * (.025 + opts.thick * .08);                  // brush half-width
  const jit = ch * (brush ? .028 : .035) * m, ov = ch * (brush ? .08 : .06) * m;
  const trem = ch * (brush ? .014 * (.5 + m) : .02 * m), step = brush ? Math.max(2, ch * .015) : Math.max(1.5, ch * .06);
  const speed = ch * (brush ? 12 : 40);

  // tokenise: every char gets its own (random) width up front
  const text = opts.text.normalize('NFC').toUpperCase();
  // some words are written much smaller ("to get", "all I know is"), like a hand changing its mind
  const tok = w => {
    const ws = brush ? (random() < .22 * m ? random(.42, .62) : random(.92, 1.08))
                     : (random() < .12 * m ? random(.6, .8) : random(.95, 1.1));
    const chars = [...w].map(c => { const def = glyphDef(c, brush ? .5 : 1);
      return { c, def, w: (def ? def.w : .7) * ch * cwF * ws * random(.88, 1.12 + (brush ? .15 : .15) * m) }; });
    return { chars, ws, width: chars.reduce((s, c) => s + c.w + ch * gapF * ws, 0) };
  };
  const lines = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean).map(tok);
    if (!words.length) { lines.push([]); continue; }
    let cur = [], curW = 0;
    for (let wd of words) {
      // brush: break a word that is wider than the page
      while (brush && wd.width > maxW && wd.chars.length > 1) {
        let acc = 0, k = 0;
        while (k < wd.chars.length && acc + wd.chars[k].w + ch * gapF <= maxW) { acc += wd.chars[k].w + ch * gapF; k++; }
        k = Math.max(1, k);
        const head = { chars: wd.chars.slice(0, k), ws: wd.ws }; head.width = head.chars.reduce((s, c) => s + c.w + ch * gapF, 0);
        if (cur.length) lines.push(cur);
        lines.push([head]); cur = []; curW = 0;
        wd = { chars: wd.chars.slice(k), ws: wd.ws }; wd.width = wd.chars.reduce((s, c) => s + c.w + ch * gapF, 0);
      }
      const add = (cur.length ? ch * wordGapF : 0) + wd.width;
      if (cur.length && curW + add > maxW) { lines.push(cur); cur = [wd]; curW = wd.width; }
      else { cur.push(wd); curW += add; }
    }
    if (cur.length) lines.push(cur);
  }

  let y = margin + ch * (brush ? .3 : .6) + (/[\u0300-\u036f]/.test(text.normalize('NFD')) ? ch * (brush ? .2 : .3) : 0), t = 0;
  lines.forEach((words, li) => {
    if (!words.length) { y += ch * (brush ? .6 : 1.4); return; }
    const nat = words.reduce((s, w) => s + w.width, 0) + ch * wordGapF * (words.length - 1);
    let k = 1, x = margin;
    if (brush) x += random(0, ch * .3) * m * TITLE.ragged;                        // ragged left edge, no squeezing
    else x += random() < .12 * m && nat < maxW * .5 ? maxW * random(.3, .5) : random(0, ch * 1.2) * m;
    const lineLean = brush ? random(-.05, .05) * m : random(.06, .18) * (.4 + m);
    const slope = random(-.02, .02) * m;
    const lx0 = x;
    const lineS = Math.max(...words.map(w => w.ws)), chL = ch * lineS;  // a line of only small words sits tighter
    let lTop = 1e9, lBot = -1e9;
    words.forEach(wd => {
      const drift = !brush && random() < .14 * m ? random(.1, .28) * ch * (random() < .6 ? 1 : -.6) : 0;
      const wx0 = x; let top = 1e9, bot = -1e9;
      wd.chars.forEach((c, ci) => {
        const cw = c.w * k;
        const hh = ch * wd.ws * (brush ? random(.8, 1.15) : random(.85, 1.15));
        const gtop = y + (chL - hh) * (brush ? random() : .7) + (x - lx0) * slope
                   + drift * Math.min(ci * (1 + ci * .08), 4.5) + random(-1, 1) * ch * (brush ? .04 : .06) * m;
        const rot = randomGaussian(0, (brush ? .025 : .04) * m) + (drift && ci < 6 ? Math.atan2(drift * (1 + ci * .2), cw * 2) : 0);
        const lean = lineLean + random(-.05, .05) * m, cs = Math.cos(rot), sn = Math.sin(rot);
        const wv = random(-.12, .12) * m, wu = random(-.18, .18) * m;   // bulge / squash this letter
        const map = (u, v) => { const bv = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI);
          v += bv * wv; u += bv * wu * .5;
          let px = u * cw + (1 - v) * hh * lean, py = v * hh;
          const dx = px - cw / 2, dy = py - hh / 2;
          return [x + cw / 2 + dx * cs - dy * sn, gtop + hh / 2 + dx * sn + dy * cs]; };
        if (c.def) {
          const strokes = [];
          c.def.strokes.forEach(st => {
            // sketchy: strokes drift off their joints, and some get gone over twice or three times
            const passes = 1 + (random() < (brush ? .22 : .12) * m ? 1 : 0) + (random() < (brush ? .05 : .03) * m ? 1 : 0);
            const so = [randomGaussian(0, ch * (brush ? .018 : .02) * m), randomGaussian(0, ch * (brush ? .018 : .02) * m)];
            for (let pi = 0; pi < passes; pi++) {
              let cps = [];
              for (let i = 0; i < st.p.length; i += 2) { const q = map(st.p[i], st.p[i + 1]); cps.push([q[0] + so[0], q[1] + so[1]]); }
              let smooth = st.s;
              if (!brush && !st.s && cps.length >= 2) {
                // loosen the pen: bow every straight segment a little and let corners round off
                const bowed = [cps[0]];
                for (let i = 1; i < cps.length; i++) {
                  const a = cps[i - 1], b = cps[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
                  const bow = l * random(-.08, .08) * (.4 + m);
                  bowed.push([(a[0] + b[0]) / 2 - dy / l * bow, (a[1] + b[1]) / 2 + dx / l * bow], b);
                }
                cps = bowed; smooth = true;
              }
              const pts = handPath(cps, smooth, jit * (pi ? 1.6 : 1), ov * (pi ? 1.4 : 1), trem, step);
              const bw = base * Math.sqrt(wd.ws) * random(.75, 1.25) * (pi ? .8 : 1);
              strokes.push(brush ? (opts.tip === 'ink' ? inkStroke(pts, bw, m, opts.dry) : crayonStroke(pts, bw, m, opts.dry))
                                 : penRibbon(pts, penW * random(.7, 1.3) * (pi ? .7 : 1), m));
            }
          });
          const len = strokes.reduce((s, st) => s + st.len, 0), dur = len / speed + .02;
          out.push({ kind: 'skel', strokes, total: len, t0: t, dur }); t += dur;
        } else if (c.c.trim()) {
          out.push({ kind: 'text', ch: c.c, x, y: gtop + hh, size: hh * 1.3, w: cw, sx: brush ? .7 : 1, sy: 1,
            font: '"Patrick Hand", sans-serif', lean, rot, weight: brush ? base * 1.4 : penW,
            gseed: Math.floor(random(1e9)), t0: t, dur: .1, noGrain: true });
          t += .1;
        }
        top = Math.min(top, gtop); bot = Math.max(bot, gtop + hh);
        x += cw + ch * gapF * wd.ws * (brush ? random(.6, 1.5) : random(.3, 1.3));
      });
      t = maybeCross(out, wx0, x - ch * gapF, top, bot, brush ? base * 1.6 : penW * 1.1, m, t);
      lTop = Math.min(lTop, top); lBot = Math.max(lBot, bot);
      x += ch * wordGapF * random(.8, 1.4) * k;
      t += brush ? .08 : .1;
    });
    if (!brush) t = maybeRedact(out, lx0, x - ch * wordGapF, lTop, lBot, ch, m, t);   // black-out a whole line
    t += .2;
    y += brush ? chL * random(1.0, 1.1) * TITLE.leading + (lineS < .8 ? ch * .08 : 0)
               : chL * random(1.6, 2.4) + (random() < .15 * m ? ch * random(1, 2.5) : 0);
  });
  let height = Math.ceil(y + (brush ? -ch * .05 : ch * .2) + margin);

  // diary: a few tangled scribble balls dropped onto the page
  if (!brush) {
    const nBlob = Math.round(opts.cross * 2.5);
    for (let i = 0; i < nBlob; i++) {
      const R = ch * random(1.5, 3.5);
      const strokes = tangle(random(margin + R, W - margin - R), random(margin + R, height - margin - R), R, penW);
      const dur = strokes[0].len / (ch * 60);
      out.push({ kind: 'skel', strokes, total: strokes[0].len, t0: t, dur }); t += dur;
    }
  }
  // brush: photocopy toner specks + white dropouts
  specks = [];
  if (false) {
    const n = Math.floor(W * height * .002 * opts.dry);
    for (let i = 0; i < n; i++) { specks.push({ x: random(W), y: random(height), r: random(.3, 1.2) * (random() < .02 ? 2.2 : 1), er: random() < .85 }); }
  }
  return { items: out, height, t };
}

/* ---------------------------------------------------------------------------
   RENDER
   ------------------------------------------------------------------------- */
function drawStroke(ctx, st, f) {
  const n = st.pts.length, k = Math.max(1, Math.min(n - 1, Math.ceil(f * (n - 1))));
  if (st.type === 'pen') {
    ctx.lineWidth = st.w;
    ctx.beginPath(); ctx.moveTo(st.pts[0][0], st.pts[0][1]);
    for (let i = 1; i <= k; i++) { ctx.lineTo(st.pts[i][0], st.pts[i][1]); }
    ctx.stroke();
    return;
  }
  if (st.type === 'crayon') {
    for (const sd of st.strands) {
      ctx.lineWidth = sd.lw;
      for (const [a, e0] of sd.segs) {
        if (a >= k) continue;
        const e = Math.min(e0, k);
        ctx.beginPath();
        for (let i = a; i <= e; i++) {
          const o = sd.off * st.HW[i] + (noise(sd.wob + i * .05) - .5) * sd.wa;
          const px = st.pts[i][0] + st.N[i][0] * o, py = st.pts[i][1] + st.N[i][1] * o;
          i === a ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    return;
  }
  ctx.beginPath(); ctx.moveTo(st.L[0][0], st.L[0][1]);
  for (let i = 1; i <= k; i++) { ctx.lineTo(st.L[i][0], st.L[i][1]); }
  for (let i = k; i >= 0; i--) { ctx.lineTo(st.R[i][0], st.R[i][1]); }
  ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  for (const b of st.br) {
    ctx.lineWidth = b.lw;
    for (const [a, e0] of b.segs) {
      if (a >= k) continue;
      const e = Math.min(e0, k);
      ctx.beginPath();
      for (let i = a; i <= e; i++) {
        const px = st.pts[i][0] + st.N[i][0] * b.off * st.HW[i], py = st.pts[i][1] + st.N[i][1] * b.off * st.HW[i];
        i === a ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

function drawText(ctx, gl, frac) {
  const rng = mulberry(gl.gseed);
  ctx.save();
  ctx.translate(gl.x, gl.y); ctx.rotate(gl.rot);
  if (frac < 1) { ctx.beginPath(); ctx.rect(-gl.size * .3, -gl.size * 1.6, (gl.w + gl.size * .6) * frac, gl.size * 2.8); ctx.clip(); }
  ctx.transform(gl.sx, 0, -gl.lean * gl.sx, gl.sy, 0, 0);
  ctx.font = `${gl.size}px ${gl.font}`;
  const dragA = rng() * Math.PI * 2;
  for (let p = 0; p < 3; p++) {
    const d = (rng() - .3) * gl.weight * .9;
    const ox = Math.cos(dragA) * d + (rng() - .5) * gl.weight * .3, oy = Math.sin(dragA) * d + (rng() - .5) * gl.weight * .3;
    ctx.lineWidth = gl.weight * (.55 + rng() * .5);
    ctx.fillText(gl.ch, ox, oy); ctx.strokeText(gl.ch, ox, oy);
  }
  if (!gl.noGrain) {                                    // dry-marker streaks (full gaps)
    ctx.globalCompositeOperation = 'destination-out';
    const n = Math.floor(gl.w * gl.size * .025 * opts.dry), a0 = rng() * Math.PI;
    for (let k = 0; k < n; k++) {
      const px = rng() * (gl.w + gl.weight) - gl.weight * .5, py = -rng() * gl.size * .95 + gl.size * .28;
      const len = 1 + rng() * gl.size * .07, ang = a0 + (rng() - .5) * .5;
      ctx.lineWidth = .3 + rng() * gl.weight * .22;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

function render(g, time = Infinity) {
  g.clear();
  const ctx = g.drawingContext;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ctx.strokeStyle = opts.ink; ctx.globalAlpha = 1;
  for (const it of items) {
    const frac = Math.min(1, (time - it.t0) / it.dur);
    if (frac <= 0) break;
    if (it.kind === 'text') { drawText(ctx, it, frac); continue; }
    let rem = frac * it.total;
    for (const st of it.strokes) {
      if (rem <= 0) break;
      drawStroke(ctx, st, Math.min(1, rem / (st.len || 1)));
      rem -= st.len;
    }
  }
  if (grain) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(0, 0, g.width, g.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = opts.ink;
  }
  if (specks.length) {
    for (const sp of specks) {
      ctx.globalCompositeOperation = sp.er ? 'destination-out' : 'source-over';
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

// a tile of paper "tooth": erasing it out of the ink gives waxy crayon / pencil grain.
// Built from layered, tileable value noise (fast, seamless) so the grain is patchy
// and clumped like real paper.
function lattice(nx, ny, r) { const g = new Float32Array(nx * ny); for (let i = 0; i < g.length; i++) { g[i] = r(); } return { g, nx, ny }; }
function vnoise(L, x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let xf = x - xi, yf = y - yi;
  xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % L.nx) + L.nx) % L.nx, y0 = ((yi % L.ny) + L.ny) % L.ny;
  const x1 = (x0 + 1) % L.nx, y1 = (y0 + 1) % L.ny, g = L.g;
  const a = g[y0 * L.nx + x0], b = g[y0 * L.nx + x1], c = g[y1 * L.nx + x0], d = g[y1 * L.nx + x1];
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}
const grainCache = {};
function makeGrain(amount, coarse) {
  if (amount <= 0) return null;
  const key = amount.toFixed(2) + coarse;
  if (grainCache[key]) return grainCache[key];
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data, r = mulberry(1234);
  const f = coarse ? 1.6 : 2.2;
  const cells = k => Math.max(2, Math.round(S * k));
  const A = lattice(cells(.1 * f), cells(.12 * f), r), A2 = lattice(cells(.2 * f), cells(.24 * f), r);
  const B = lattice(cells(.55 * f), cells(.5 * f), r), B2 = lattice(cells(.95 * f), cells(.9 * f), r);
  const P = lattice(4, 4, r);
  const base = (coarse ? .64 : .74) - amount * (coarse ? .16 : .13);
  for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const u = x / S, w = y / S;
    const lo = (vnoise(A, u * A.nx, w * A.ny) + .5 * vnoise(A2, u * A2.nx, w * A2.ny)) / 1.5;
    const hi = (vnoise(B, u * B.nx, w * B.ny) + .5 * vnoise(B2, u * B2.nx, w * B2.ny)) / 1.5;
    const v = .5 + (.4 * lo + .6 * hi - .5) * .6;          // match the softer spread of Perlin noise
    const thr = base - (vnoise(P, u * 4, w * 4) - .5) * .3;  // patches of light pressure
    const a = Math.max(0, Math.min(1, (v - thr) / .07));
    d[(y * S + x) * 4 + 3] = a * 255;
  }
  }
  g.putImageData(img, 0, 0);
  return (grainCache[key] = c);
}

/* ---------- fonts (marker hand + Vietnamese fallback, from jsDelivr) ---------- */
function loadFonts() {
  const F = 'https://cdn.jsdelivr.net/npm/@fontsource/';
  const css = `
  @font-face { font-family: "Reenie Beanie"; font-display: block; src: url("${F}reenie-beanie@5/files/reenie-beanie-latin-400-normal.woff2") format("woff2"); }
  @font-face { font-family: "Patrick Hand"; font-display: block; src: url("${F}patrick-hand@5/files/patrick-hand-latin-400-normal.woff2") format("woff2");
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2212, U+FEFF, U+FFFD; }
  @font-face { font-family: "Patrick Hand"; font-display: block; src: url("${F}patrick-hand@5/files/patrick-hand-vietnamese-400-normal.woff2") format("woff2");
    unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }`;
  if (document.getElementById('title-fonts')) return;
  const el = document.createElement('style');
  el.id = 'title-fonts'; el.textContent = css; document.head.append(el);
}
  }
}
