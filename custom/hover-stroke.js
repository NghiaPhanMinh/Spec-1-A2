/* =========================================================================
   HAND-DRAWN STROKE  (every element with a data-stroke attribute)

   Navigation labels, the country list and Back get data-stroke in link() in
   publication.js. To add the stroke to anything else, give that element the
   attribute: <a data-stroke>...</a>

   A fresh stroke is painted each time it appears: on hover, on keyboard
   focus, and for as long as the element has aria-current (the open page).
   Paper tags (.tag) only tilt on hover: their stroke marks the open page.
   This file only sets data-ink="in" | "out" and data-wiggle; the movement
   is in style.css.

   To change the look: edit STROKE below.
   To replace the sketch: replace paintStroke(canvas, width, height).
   ========================================================================= */
const STROKE = {
  tool: 'pencil', shape: 'line',
  size: 6, pressure: .96, grain: .29, dryness: .68, streaks: .53,
  wobble: .40, length: .75, turns: 4, color: '#000000',
  angle: 1,              // how far off level a stroke may be, in degrees
  sway: false            // true = the letters of the navigation also sway while hovered
};
const STROKE_SCALE = 2;  // sketch pixels per screen pixel: lower = bigger, coarser pencil
const paintStroke = (() => {
let W, H, ink, cov, grain, bx0, by0, bx1, by1;

/* ----- original sketch from here on ----- */

// ---------- brush presets ----------
const TOOLS = {
  marker: { label: 'Marker',    size: 30, pressure: 1,   grain: .1,  dryness: .35, streaks: .45, opacity: .94, edge: .2,  endRag: .5,  taper: .1,  gap: .9,  fill: 1.1,  alpha: .99, soft: .5,  widthTaper: .05, pvar: .3, color: '#111111' },
  brush:  { label: 'Dry brush', size: 60, pressure: 1,   grain: .55, dryness: .6,  streaks: .6,  opacity: .97, edge: .35, endRag: .85, taper: .12, gap: 1.1, fill: 1.05, alpha: .99, soft: .28, widthTaper: .2,  pvar: .6, color: '#0d0d0d' },
  crayon: { label: 'Crayon',    size: 24, pressure: .75, grain: .9,  dryness: .08, streaks: .35, opacity: .95, edge: .6,  endRag: .3,  taper: .3,  gap: 1,   fill: .9,   alpha: .95, soft: .16, widthTaper: .35, pvar: .5, color: '#ff4fa3' },
  pencil: { label: 'Pencil',    size: 6,  pressure: .55, grain: .85, dryness: .04, streaks: .2,  opacity: .8,  edge: .3,  endRag: .15, taper: .5,  gap: .7,  fill: .75,  alpha: .8,  soft: .32, widthTaper: .5,  pvar: .6, color: '#2b2b2b' }
};

// ---------- random + noise ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vn2(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function vn1(x, s) { const xi = Math.floor(x), xf = x - xi, u = xf * xf * (3 - 2 * xf); const a = hash2(xi, 7, s), b = hash2(xi + 1, 7, s); return a + (b - a) * u; }
const clampv = (v, a, b) => v < a ? a : v > b ? b : v;
const hexRGB = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

// paper tooth: a small 256x256 tile of seamless noise, repeated across the canvas.
// Kept small so no loop runs long (the p5 web editor stops loops that take over ~0.5 s).
const GT = 256;
function tileNoise(x, y, cell, s) {
  const P = GT / cell, fx = x / cell, fy = y / cell, xi = Math.floor(fx), yi = Math.floor(fy);
  const xf = fx - xi, yf = fy - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const x0 = xi % P, x1 = (xi + 1) % P, y0 = yi % P, y1 = (yi + 1) % P;
  const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function makeGrain() {
  grain = new Float32Array(GT * GT);
  let mn = 1e9, mx = -1e9;
  for (let i = 0; i < GT * GT; i++) {
    const x = i % GT, y = (i / GT) | 0;
    const g = .36 * tileNoise(x, y, 2, 11) + .26 * tileNoise(x, y, 4, 23) + .22 * tileNoise(x, y, 8, 37) + .16 * hash2(x, y, 51);
    grain[i] = g; if (g < mn) { mn = g; } if (g > mx) { mx = g; }
  }
  // equalise so values spread evenly over 0..1
  const BN = 1024, hist = new Uint32Array(BN), sc = (BN - 1) / (mx - mn), cdf = new Float32Array(BN);
  for (let i = 0; i < GT * GT; i++) { hist[((grain[i] - mn) * sc) | 0]++; }
  let acc = 0;
  for (let b = 0; b < BN; b++) { acc += hist[b]; cdf[b] = acc / (GT * GT); }
  for (let i = 0; i < GT * GT; i++) { grain[i] = cdf[((grain[i] - mn) * sc) | 0]; }
}
const grainAt = (x, y) => grain[((y & 255) << 8) | (x & 255)];

// ---------- brush engine ----------
// a "dab" of one bristle: writes into the coverage buffer, textured by the paper grain
function stamp(cx, cy, r, a, lv, G, soft) {
  const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(W - 1, Math.ceil(cx + r + 1));
  const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(H - 1, Math.ceil(cy + r + 1));
  if (x0 > x1 || y0 > y1) return;
  if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1; if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1;
  const th = 1 - lv;
  for (let y = y0; y <= y1; y++) {
    const dy = y + .5 - cy; let i = y * W + x0;
    for (let x = x0; x <= x1; x++, i++) {
      const dx = x + .5 - cx; let e = r + .75 - Math.sqrt(dx * dx + dy * dy);
      if (e <= 0) continue; if (e > 1) e = 1;
      let t = 1;
      if (G > 0) { let tt = (grainAt(x, y) - th) / soft + .5; tt = tt < 0 ? 0 : tt > 1 ? 1 : tt; t = 1 - G + G * tt; }
      const v = a * e * t; if (v > cov[i]) cov[i] = v;
    }
  }
}

// lay the finished stroke's coverage onto the ink pixels (only inside the stroke's bounding box)
function composite(c, op) {
  if (bx1 < 0) return;
  const R = c[0] * 255, G = c[1] * 255, Bl = c[2] * 255;
  for (let y = by0; y <= by1; y++) {
    let i = y * W + bx0;
    for (let x = bx0; x <= bx1; x++, i++) {
      const cv = cov[i];
      if (cv > 0) {
        const a = cv * op, j = i * 4, oa = ink[j + 3] / 255, na = a + oa * (1 - a), m = a / na, k = 1 - m;
        ink[j] = R * m + ink[j] * k; ink[j + 1] = G * m + ink[j + 1] * k; ink[j + 2] = Bl * m + ink[j + 2] * k; ink[j + 3] = na * 255;
        cov[i] = 0;
      }
    }
  }
  bx0 = W; by0 = H; bx1 = -1; by1 = -1;
}

// bristle model: many parallel bristles, each with its own ink that runs out.
// prepStroke works out the path and every bristle; drawBristle paints one bristle.
function prepStroke(pts, B, rng) {
  const n = pts.length;
  const sd = (rng() * 1e8) | 0, tx = new Float32Array(n), ty = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 4)], b = pts[Math.min(n - 1, i + 4)]; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; tx[i] = dx / l; ty[i] = dy / l; }
  const tin = Math.max(2, B.taper * Math.min(n * .3, 40 + B.size * 5) * (.6 + .8 * rng()));
  const tout = Math.max(2, B.taper * Math.min(n * .4, 60 + B.size * 6) * (.6 + .8 * rng()));
  const prof = new Float32Array(n), wid = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let p = Math.min(1, i / tin, (n - 1 - i) / tout); p = p * p * (3 - 2 * p);
    prof[i] = p * (1 - .45 * B.pvar * vn1(i * .006, sd + 3));
    wid[i] = B.size * (1 - B.widthTaper * (1 - p)) * (.92 + .16 * vn1(i * .01, sd + 5));
  }
  const nb = n < 3 ? 0 : clampv(Math.round(B.size / B.gap), 1, 240), rag = Math.min(n * .45, 30 + B.size * 5), bristles = [];
  for (let j = 0; j < nb; j++) {
    bristles.push({
      u0: nb === 1 ? 0 : clampv((j + (rng() - .5) * .8) / (nb - 1), 0, 1) - .5,
      r: Math.max(.6, B.gap * B.fill) * (.8 + .4 * rng()),
      ink0: 1 - B.streaks * .35 * rng(), dr: B.dryness * (.4 + 1.2 * rng()), sj: sd + j * 131 + 7, freq: .015 + .05 * rng(),
      s0: Math.floor(rng() * rng() * B.endRag * .3 * rag), e0: n - 1 - Math.floor(Math.pow(rng(), 1.3) * B.endRag * rag),
      ba: B.alpha * (.8 + .2 * rng())
    });
  }
  return { pts, B, tx, ty, prof, wid, n, bristles, next: 0 };
}
function drawBristle(S, q) {
  const { pts, B, tx, ty, prof, wid, n } = S;
  const eAmt = B.edge * (.15 + 1.6 * Math.pow(Math.abs(q.u0) * 2, 3)), gk = 1 + (1 - B.streaks) * 2.2;
  for (let i = q.s0; i <= q.e0; i++) {
    const ink = q.ink0 - q.dr * Math.pow(i / n, 1.4); if (ink <= .02) { break; }
    if (vn1(i * q.freq, q.sj) > ink * gk) { continue; }
    const w = wid[i], off = q.u0 * w + eAmt * (vn1(i * .035, q.sj + 1) - .5) * Math.min(w, 30) * .5;
    stamp(pts[i].x - ty[i] * off, pts[i].y + tx[i] * off, q.r, q.ba * Math.min(1, .35 + .65 * prof[i]),
      prof[i] * B.pressure * (.55 + .45 * Math.min(1, ink)), B.grain, B.soft);
  }
}

// ---------- paths ----------
function catmull(p) {
  const n = p.length; if (n < 3) return p.slice(); const r = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = p[Math.max(i - 1, 0)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(i + 2, n - 1)];
    const seg = Math.max(4, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 3));
    for (let k = 0; k < seg; k++) {
      const t = k / seg, t2 = t * t, t3 = t2 * t;
      r.push({ x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
               y: .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3) });
    }
  }
  r.push({ x: p[n - 1].x, y: p[n - 1].y }); return r;
}
function resample(p, sp) {
  const r = [{ x: p[0].x, y: p[0].y }]; let acc = 0;
  for (let i = 1; i < p.length; i++) {
    const ax = p[i - 1].x, ay = p[i - 1].y, bx = p[i].x, by = p[i].y, d = Math.hypot(bx - ax, by - ay); if (!d) continue; let s = 0;
    while (acc + d - s >= sp) { s += sp - acc; acc = 0; const t = s / d; r.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t }); }
    acc += d - s;
  }
  return r;
}

// shape control points, centred on 0,0 and pointing right
function genShape(B, rng, cw, ch, ls) {
  const len = B.length * cw * ls, A = Math.max(B.amp * ch * .5, B.size * .6), pts = [], w = B.wobble, TWO_PI_ = Math.PI * 2;
  switch (B.shape) {
    case 'line': {
      const bow = (rng() - .5) * w * len * .12, tilt = (rng() - .5) * w * A * .4;
      for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push({ x: -len / 2 + len * t, y: bow * 4 * t * (1 - t) + tilt * (t - .5) }); }
      return { pts, smooth: true };
    }
    case 'zigzag': {
      const z = Math.max(2, Math.round(B.turns * 1.5));
      for (let i = 0; i <= z; i++) { pts.push({ x: -len / 2 + len * i / z + (rng() - .5) * len / z * .5 * w, y: (i % 2 ? 1 : -1) * A * (.65 + .35 * rng()) }); }
      return { pts, smooth: true };
    }
    case 'hatch': {
      const z = Math.max(3, Math.round(B.turns * 3)), sl = A * .5;
      for (let i = 0; i <= z; i++) { pts.push({ x: -len / 2 + len * i / z + (i % 2 ? sl : -sl) * .5 + (rng() - .5) * len / z * .4 * w, y: (i % 2 ? 1 : -1) * A * (.7 + .3 * rng()) }); }
      return { pts, smooth: true };
    }
    case 'loop': {
      const revs = .7 + B.turns * .45, rx = len / 2, ry = A, ph = rng() * TWO_PI_, sd = (rng() * 1e6) | 0, steps = Math.ceil(revs * TWO_PI_ * Math.max(rx, ry) / 3);
      for (let s = 0; s <= steps; s++) {
        const f = s / steps, th = ph + f * revs * TWO_PI_;
        const d1 = 1 + w * .3 * (vn1(f * revs * 1.3, sd) - .5) * 2, d2 = 1 + w * .3 * (vn1(f * revs * 1.1, sd + 9) - .5) * 2;
        pts.push({ x: w * rx * .08 * (vn1(f * revs * .9, sd + 3) - .5) + rx * d1 * Math.cos(th), y: w * ry * .15 * (vn1(f * revs * .9, sd + 4) - .5) + ry * d2 * Math.sin(th) });
      }
      return { pts, smooth: false };
    }
    case 'coil': {
      const revs = Math.max(1, B.turns), ph = rng() * TWO_PI_, sd = (rng() * 1e6) | 0, steps = Math.ceil(revs * (TWO_PI_ * A + len / revs) / 3);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps * revs, k = 1 + w * .5 * (vn1(t * .7, sd) - .5) * 2;
        pts.push({ x: -len / 2 + len * t / revs + A * .85 * k * Math.cos(TWO_PI_ * t + ph), y: A * k * Math.sin(TWO_PI_ * t + ph) });
      }
      return { pts, smooth: false };
    }
    default: { // flick: two long diagonals, small zigzags, a long tail
      const q = v => v * (1 + (rng() - .5) * .25 * w);
      pts.push({ x: q(-len * .16), y: -A }, { x: q(-len * .5), y: A * .95 }, { x: q(-len * .3), y: -A * .6 }, { x: q(-len * .42), y: A * .55 });
      const zz = Math.max(2, B.turns);
      for (let k = 0; k < zz; k++) { pts.push({ x: -len * .36 + (k + 1) * len * .3 / zz, y: (k % 2 ? -1 : 1) * A * q(.35) }); }
      pts.push({ x: q(len * .05), y: A * .3 }, { x: len * .5, y: -A * .35 });
      return { pts, smooth: true };
    }
  }
}

// smooth, resample to 1px, add hand wobble, rotate into place
function finalize(ctrl, smooth, B, rng, cx, cy, ang, ox, oy) {
  let pts = (smooth ? catmull(ctrl) : ctrl).map(p => ({ x: p.x + ox, y: p.y + oy }));
  pts = resample(pts, 1);
  const n = pts.length, sd = (rng() * 1e6) | 0, a1 = B.wobble * (6 + B.size * .25), a2 = B.wobble * .9, c = Math.cos(ang), s = Math.sin(ang), r = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 3)], b = pts[Math.min(n - 1, i + 3)]; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    const d = a1 * (vn1(i * .0035, sd) - .5) * 2 + a2 * (vn1(i * .09, sd + 1) - .5) * 2, x = pts[i].x - dy / l * d, y = pts[i].y + dx / l * d;
    r[i] = { x: cx + x * c - y * s, y: cy + x * s + y * c };
  }
  return r;
}

function makeMark(B, rng, cx, cy, cw, ch) {
  const ang = B.angle * Math.PI / 180, res = [];
  for (let p = 0; p < B.passes; p++) {
    const ls = p ? (.55 + .5 * rng()) : 1, g = genShape(B, rng, cw, ch, ls);
    const oy = p ? (rng() - .5) * B.spread * B.size * 2.4 : 0, ox = p ? (rng() - .5) * B.length * cw * (1 - ls) * 1.2 : 0;
    res.push(finalize(g.pts, g.smooth, B, rng, cx, cy, ang, ox, oy));
  }
  return res;
}

/* ----- end of the original sketch ----- */
makeGrain();
return (canvas, w, h) => {
  W = canvas.width = w; H = canvas.height = h;
  ink = new Uint8ClampedArray(W * H * 4); cov = new Float32Array(W * H);
  bx0 = W; by0 = H; bx1 = -1; by1 = -1;
  const rng = mulberry32(Math.random() * 1e9 | 0);
  const B = { ...TOOLS[STROKE.tool], ...STROKE, amp: .3, passes: 1, spread: .5, angle: (rng() - .5) * 2 * STROKE.angle };
  for (const pts of makeMark(B, rng, W / 2, H / 2, W / B.length, H)) {   // the stroke spans the canvas
    const S = prepStroke(pts, B, rng);
    S.bristles.forEach(q => drawBristle(S, q));
    composite(hexRGB(STROKE.color), B.opacity);
  }
  canvas.getContext('2d').putImageData(new ImageData(ink, W, H), 0, 0);   // transparent around the ink
};
})();

const strokes = (() => {
  const LEAVE = 650;                       // ms, a little longer than the exit in style.css
  const hovered = new Set(), timers = new WeakMap();
  // Repaint when the text under a visible stroke changes size (font loaded, window resized).
  const sizes = new ResizeObserver(entries => entries.forEach(({ target: el }) => {
    if (el.dataset.ink === 'in' && Math.abs(words(el).offsetWidth - el.strokeWidth) > 2) paint(el);
  }));
  const words = el => el.querySelector('.label') || el;   // the lettering inside a tag, or the whole link
  function paint(el) {
    let canvas = el.querySelector('.stroke');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'stroke';
      canvas.setAttribute('aria-hidden', 'true');
      el.append(canvas);
      sizes.observe(el);
    }
    el.strokeWidth = words(el).offsetWidth;
    if (!el.strokeWidth) return;           // hidden for now: the observer paints it once it shows
    const w = el.strokeWidth + 8, h = 18;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    if (words(el) !== el) {
      canvas.style.left = words(el).offsetLeft - 4 + 'px';
      canvas.style.top = words(el).offsetTop + words(el).offsetHeight + 'px';
    }
    paintStroke(canvas, w * STROKE_SCALE, h * STROKE_SCALE);
  }
  // Brings one element in line with its state. Safe to call at any time.
  function update(el) {
    const hover = hovered.has(el), show = el.hasAttribute('aria-current') || hover && !el.matches('.tag');
    if (hover && STROKE.sway) el.dataset.wiggle = 'on';
    else if (el.dataset.wiggle) el.dataset.wiggle = 'off';
    clearTimeout(timers.get(el));
    if (show && el.dataset.ink !== 'in') {
      if (!el.dataset.ink) paint(el);
      if (el.closest('nav, .contents') && typeof paperSounds !== 'undefined') paperSounds.tool('highlighter');   // the marker drawn under the open page
      void el.offsetWidth;                 // start from the hidden state
      el.dataset.ink = 'in';
    } else if (!show && el.dataset.ink) el.dataset.ink = 'out';
    if (!hover) timers.set(el, setTimeout(() => {
      delete el.dataset.wiggle;
      if (el.dataset.ink === 'out') delete el.dataset.ink;
    }, LEAVE));
  }
  const target = e => e.target.closest?.('[data-stroke]');
  const enter = el => { if (el && !hovered.has(el)) { hovered.add(el); update(el); } };
  const leave = (el, e) => { if (el && !el.contains(e.relatedTarget) && hovered.delete(el)) update(el); };
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') enter(target(e)); });
  document.addEventListener('pointerout', e => leave(target(e), e));
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) enter(target(e)); });
  document.addEventListener('focusout', e => leave(target(e), e));
  return { update };
})();
