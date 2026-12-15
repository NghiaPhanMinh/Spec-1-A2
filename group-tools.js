// Group code, copied from the teammates' p5 asset kits. Unused UI and features are removed.
// Every edit is marked "// changed:". The kits were written with AI help (Claude).
// Licence: to be decided with the group.
// forRange: from Maxie's kit-paper-effects (runs a loop with forEach so the p5 editor does not stop it)
function forRange(n, fn) { Array.from({ length: n }, (_, i) => i).forEach(fn); }

// PAPER. Tool: kit-aged-paper (generative aged paper). Author: tueminh.
// https://editor.p5js.org/tueminhnh823/sketches/LsraatGCv
// changed: only base, crease and specks stages kept (no stains, tape mark, scratches, tooth, torn edge).
// changed: globals W, H, seed, job, style, tearAll removed.
const ROWS_PER_FRAME = 20;   // changed: was 40
const DEFAULTS = {
  seed: 1,
  light: [247, 242, 229],
  dark:  [229, 215, 183],
  mottle: 0.8, vignette: 0.35, grain: 14, fiber: 10,
  stains: 0, tape: false,   // changed: kept as options but ignored here
  crease: false, specks: 12
};
const PRESETS = {
  stained:   { mottle: 0.6, vignette: 0.3,  stains: 3, tape: true, crease: true, specks: 30 }
};
function startPaper(w, h, opts = {}) {
  const o = Object.assign({}, DEFAULTS, opts);
  const g = createGraphics(w, h);
  g.pixelDensity(1);
  g.loadPixels();
  return { g, o, w, h, sc: w / 600, row: 0, stage: 'base', done: false };
}
function stepPaper(job) {
  const { g, o, w, h, sc } = job;
  const px = g.pixels;
  randomSeed(o.seed + job.row * 7 + (job.stage === 'base' ? 0 : 99991));
  noiseSeed(o.seed);
  noiseDetail(4, 0.5);
  if (job.stage === 'base') {
    const L = o.light, D = o.dark;
    const yEnd = Math.min(h, job.row + ROWS_PER_FRAME);
    for (let y = job.row; y < yEnd; y++) {
      const dy = (y / h - 0.5) * 2;
      for (let x = 0; x < w; x++) {
        const dx = (x / w - 0.5) * 2;
        const u = x / sc, v = y / sc;
        const m  = noise(u * 0.005, v * 0.005);
        const m2 = noise(u * 0.022 + 40, v * 0.022 + 40);
        const fb = noise(x * 0.35, y * 0.12 + 300);
        const e = Math.min(1, Math.max(dx * dx, dy * dy) * 0.6 + (dx * dx + dy * dy) * 0.22);
        const edge = Math.pow(e, 1.7);
        let t = 0.28 + (m - 0.5) * 1.3 * o.mottle + (m2 - 0.5) * 0.35 * o.mottle + edge * o.vignette;
        t = Math.min(1, Math.max(0, t));
        const gr = (random() - 0.5) * o.grain;
        const f  = (fb - 0.5) * o.fiber;   // changed: emboss (tooth) removed
        const i = 4 * (y * w + x);
        px[i]     = L[0] + (D[0] - L[0]) * t + gr + f;
        px[i + 1] = L[1] + (D[1] - L[1]) * t + gr + f;
        px[i + 2] = L[2] + (D[2] - L[2]) * t + gr * 1.1 + f;
        px[i + 3] = 255;
      }
    }
    job.row = yEnd;
    g.updatePixels();
    if (job.row >= h) { job.stage = 'marks'; job.row = 0; }   // changed: goes straight to the marks stage
    return;
  }
  if (o.crease) {
    const ax = w * random(0.72, 0.88), by = h * random(0.86, 0.94);
    for (const [off, c] of [[0, color(120, 95, 60, 40)], [1.2, color(255, 252, 240, 70)]]) {
      g.stroke(c); g.strokeWeight(1);
      g.beginShape();
      for (let t = 0; t <= 1; t += 0.05) {
        g.vertex(lerp(ax, w, t) + off + random(-0.6, 0.6), lerp(h, by, t) + off + random(-0.6, 0.6));
      }
      g.endShape();
    }
  }
  g.noStroke();
  for (let s = 0; s < o.specks; s++) {
    g.fill(85, 62, 38, random(70, 200));
    const r = random() < 0.9 ? random(0.8, 2.2) : random(2.5, 4.5);
    g.ellipse(random(w), random(h), r * random(0.7, 1.3), r * random(0.7, 1.3));
  }
  job.done = true;   // changed: the torn stage is removed
}

// COFFEE RINGS, COFFEE SPILLS, DROPS, OLD TAPE. Tool: kit-paper-effects. Author: Maxie.
// https://editor.p5js.org/nhhnhi2005/sketches/SCsmyaX_F
// changed: these were inside render(); now they are functions that draw into a buffer g at cx, cy, R
const COFFEE_RGB = [111, 64, 28];
// lay colour (r,g,b) with strength a over pixel i ("over" blend)   // changed: takes the pixel array P
function over(P, i, r, g, b, a) {
  if (a <= 0) return; a = Math.min(1, a);
  const p = i * 4, da = P[p + 3] / 255, oa = a + da * (1 - a);
  P[p] = (r * a + P[p] * da * (1 - a)) / oa; P[p + 1] = (g * a + P[p + 1] * da * (1 - a)) / oa; P[p + 2] = (b * a + P[p + 2] * da * (1 - a)) / oa; P[p + 3] = oa * 255;
}
// changed: draws into g.pixels (call g.loadPixels() first, g.updatePixels() after); W, H come from g
function stain(g, cx, cy, R, col, fill, rim, wav, rimW, partial) {
  const W = g.width, H = g.height, P = g.pixels;
  const o = random(1000), x0 = max(0, floor(cx - R * 1.6)), x1 = min(W, ceil(cx + R * 1.6)), y0 = max(0, floor(cy - R * 1.6)), y1 = min(H, ceil(cy + R * 1.6));
  forRange(y1 - y0, yy => { const y = y0 + yy; for (let x = x0; x < x1; x++) {
    const dx = x - cx, dy = y - cy, ang = Math.atan2(dy, dx);
    const rr = R * (1 + wav * (noise(o + Math.cos(ang) * 1.3, o + Math.sin(ang) * 1.3) - 0.5) * 2 + wav * 0.15 * (noise(o + 7 + Math.cos(ang) * 6, Math.sin(ang) * 6) - 0.5));
    const d = Math.hypot(dx, dy) / rr;
    if (d > 1.04) continue;
    let a = d < 1 ? fill * (0.6 + 0.4 * noise(x * 0.02, y * 0.02)) * (0.5 + 0.5 * d) : 0;
    const e = Math.abs(d - 1) / rimW; if (e < 1) a = Math.max(a, rim * (1 - e) * (1 - e));
    if (partial) a *= constrain((noise(o + 30 + Math.cos(ang) * 0.9, Math.sin(ang) * 0.9) - 0.35) * 4, 0, 1);
    over(P, y * W + x, col[0], col[1], col[2], a);
  } });
}
function coffeeDrop(g, x, y, rad) { stain(g, x, y, rad, COFFEE_RGB, 0.25, 0.45, 0.2, 0.3, false); }
// coffee cup ring. changed: K = R / 90 (kit's K is 1 for R about 90); twice = always add the second ring
function coffeeRing(g, cx, cy, R, twice) {
  const K = R / 90;
  stain(g, cx, cy, R, COFFEE_RGB, 0.03, random(0.35, 0.6), 0.04, 0.05, random() < 0.6);
  if (twice || random() < 0.5) stain(g, cx + random(-30, 30) * K, cy + random(-30, 30) * K, R * random(0.95, 1.05), COFFEE_RGB, 0, random(0.2, 0.35), 0.05, 0.04, true);
  forRange(floor(random(0, 6)), j => { const a = random(TWO_PI), d = R * random(1.05, 1.5); coffeeDrop(g, cx + cos(a) * d, cy + sin(a) * d, random(3, 10) * K); });
}
// coffee spill. changed: R is a parameter (kit: random(80, 200) * K, random position)
function coffeeSpill(g, cx, cy, R) { stain(g, cx, cy, R, COFFEE_RGB, 0.2, 0.55, 0.6, 0.06, false); }
// old tape: a yellowed strip with two darker long edges. changed: position, length, thickness are parameters
function oldTape(g, cx, cy, len, thick, rot) {
  const K = thick / 52;
  g.push(); g.translate(cx, cy); g.rotate(rot);
  g.noStroke(); g.fill(205, 170, 95, random(90, 140)); g.rect(-len / 2, -thick / 2, len, thick);
  g.fill(150, 110, 50, 50); g.rect(-len / 2, -thick / 2, len, 3 * K); g.rect(-len / 2, thick / 2 - 3 * K, len, 3 * K);
  g.pop();
}

// STICKY AND TORN NOTES WITH TAPE. Tool: kit-paper-note. Author: tueminh.
// https://editor.p5js.org/tueminhnh823/sketches/xM7Z17mt_
// changed: removed UI, pins, stacks, dog-ear fold, ruled lines, marks, paper fibres, random colours,
// the 'side' and 'corners4' tape layouts, and the clear and washi tape (masking tape only).
// opts = { color: hex, tape: 'on' | 'off', edge: 'torn' | 'clean' } is set per note by the sketch.
const opts = { color: '#E4E9B2', tape: 'off', edge: 'clean' };
const PD = 1;   // changed: the page uses pixelDensity(1)
function placeNote(n, x, y, a) {
  const ctx = drawingContext;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  drawPaper(n);
  for (const t of n.tapes) drawTape(t);
  ctx.restore();
}
function makeNote(w, h) {
  const n = { w, h, sc: min(w, h) / 260 };
  const tornStyle = random(['topbottom', 'sides', 'all', 'three', 'one']);
  const tr = [random(), random(), random(), random()], tk = floor(random(4));
  n.kind = opts.edge === 'torn' ? 'torn' : 'sticky';   // changed: set by opts.edge, not random
  n.torn = [false, false, false, false];
  if (n.kind === 'torn') {
    if (tornStyle === 'topbottom') n.torn = [true, tr[1] < 0.5, true, tr[3] < 0.3];
    else if (tornStyle === 'sides') n.torn = [tr[0] < 0.3, true, tr[2] < 0.3, true];
    else if (tornStyle === 'all') n.torn = [true, true, true, true];
    else if (tornStyle === 'three') { n.torn = [true, true, true, true]; n.torn[tk] = false; }
    else n.torn[tk] = true;
  }
  n.col = hexRGB(opts.color);
  n.adhesive = n.kind === 'sticky';
  n.curl = n.adhesive ? random(0.4, 1) : random(0, 0.35);
  n.tornAmp = random(4, 12) * n.sc;
  n.tornFreq = random(0.03, 0.1) / n.sc;
  n.rimW = random(3, 8) * n.sc;
  n.rimCol = mixRGB(n.col, [255, 255, 255], random(0.5, 0.8));
  n.mottle = random(0.3, 1);
  n.bandH = h * random(0.16, 0.24);
  makeOutline(n);
  makeGrain(n);
  n.tapes = makeTapes(n);
  return n;
}
function makeOutline(n) {
  const { w, h } = n;
  const sk = random(0.5, 3.5) * n.sc;
  const C = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
    .map(p => [p[0] + random(-sk, sk), p[1] + random(-sk, sk)]);
  n.paper = []; n.rim = [];
  const o0 = random(1000);
  for (let e = 0; e < 4; e++) {
    const A = C[e], B = C[(e + 1) % 4];   // changed: no dog-ear cut
    const L = dist(A[0], A[1], B[0], B[1]);
    const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
    const nx = uy, ny = -ux;
    const steps = max(2, floor(L / (n.torn[e] ? 2 : 6)));
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const x = lerp(A[0], B[0], t), y = lerp(A[1], B[1], t);
      let o, ro;
      if (n.torn[e]) {
        const taper = min(1, t * 10, (1 - t) * 10);
        const big = noise(o0 + e * 97, t * L * n.tornFreq);
        const fine = noise(o0 + e * 31 + 500, t * L * 0.35);
        o = -(big * n.tornAmp + fine * n.tornAmp * 0.35 + random(n.tornAmp * 0.15)) * (0.4 + 0.6 * taper);
        ro = o + n.rimW * (0.25 + noise(o0 + e * 13 + 900, t * L * 0.08)) + random(n.rimW * 0.35);
      } else {
        o = (noise(o0 + e * 7, t * 2) - 0.5) * 0.6 * n.sc;
        ro = o - 0.6;
      }
      n.paper.push([x + nx * o, y + ny * o]);
      n.rim.push([x + nx * ro, y + ny * ro]);
    }
  }
}
function makeGrain(n) {
  const { w, h, sc } = n;
  n.blobs = [];
  const nb = floor(w * h / 500 * n.mottle);
  for (let i = 0; i < nb; i++) {
    const dark = random() < 0.5;
    n.blobs.push([random(-w / 2, w / 2), random(-h / 2, h / 2), random(6, 26) * sc, random(6, 26) * sc,
                  random(TWO_PI), dark ? 0 : 255, dark ? random(0.006, 0.016) : random(0.03, 0.07)]);
  }
  n.grain = [];
  const ng = floor(w * h / 18);
  for (let i = 0; i < ng; i++) {
    const dark = random() < 0.7;
    n.grain.push([random(-w / 2, w / 2), random(-h / 2, h / 2), random(0.6, 1.6),
                  dark ? 0 : 255, dark ? random(0.03, 0.09) : random(0.1, 0.25)]);
  }
}
function pickTapeStyle() {
  return { kind: 'masking', col: random() < 0.6 ? [242, 240, 228] : [234, 224, 198], a: random(0.68, 0.8) };
}
function makeTapes(n) {
  const { w, h, sc } = n, out = [];
  let layout = random(['top', 'top', 'corners2', 'corner1', 'topbottom']);
  if (n.adhesive) layout = random(['top', 'top', 'corner1']);
  const hasTape = random() < (n.adhesive ? 0.35 : 0.7);
  if (opts.tape === 'off' || (opts.tape === 'random' && !hasTape)) layout = 'none';
  const st = pickTapeStyle();
  const W = random(24, 36) * sc;
  const Lb = () => random(0.28, 0.45) * w;
  const Lc = () => W * random(2.6, 3.6);
  const add = (x, y, ang, len) => out.push(makeTape(x, y, len, W * random(0.9, 1.1), ang, st));
  const corner = k => {
    const cx = k === 0 || k === 3 ? -w / 2 + W * 0.4 : w / 2 - W * 0.4;
    const cy = k < 2 ? -h / 2 + W * 0.4 : h / 2 - W * 0.4;
    const ang = (k === 0 || k === 2 ? -QUARTER_PI : QUARTER_PI) + random(-0.2, 0.2);
    add(cx, cy, ang, Lc());
  };
  switch (layout) {
    case 'top': add(random(-0.2, 0.2) * w, -h / 2 + random(-3, 6) * sc, random(-0.3, 0.3), Lb()); break;
    case 'topbottom':
      add(random(-0.2, 0.2) * w, -h / 2, random(-0.25, 0.25), Lb());
      add(random(-0.2, 0.2) * w, h / 2, random(-0.25, 0.25), Lb()); break;
    case 'corners2': corner(0); corner(1); break;
    case 'corner1': corner(floor(random(4))); break;
  }
  return out;
}
function makeTape(x, y, len, wid, ang, st) {
  const pts = [], hl = len / 2, hw = wid / 2, rag = wid * 0.12;
  for (let i = 0; i <= 8; i++) pts.push([lerp(-hl, hl, i / 8), -hw + random(-0.4, 0.4)]);
  const nR = floor(random(5, 10));
  for (let i = 1; i < nR; i++) pts.push([hl + random(-rag, rag), lerp(-hw, hw, i / nR)]);
  for (let i = 8; i >= 0; i--) pts.push([lerp(-hl, hl, i / 8), hw + random(-0.4, 0.4)]);
  const nL = floor(random(5, 10));
  for (let i = nL - 1; i >= 1; i--) pts.push([-hl + random(-rag, rag), lerp(-hw, hw, i / nL)]);
  const crinkles = [];
  const nc = floor(random(2, 6));
  for (let i = 0; i < nc; i++) {
    const cx = random(-hl * 0.8, hl * 0.8);
    crinkles.push([cx, cx + random(-wid * 0.4, wid * 0.4), random() < 0.5]);
  }
  return { x, y, ang, len, wid, pts, st, crinkles };
}
function drawPaper(n) {
  const ctx = drawingContext;
  const base = n.col;
  ctx.save();
  ctx.shadowColor = `rgba(40,30,20,${0.15 + n.curl * 0.07})`;
  ctx.shadowBlur = (6 + n.curl * 14) * PD;
  ctx.shadowOffsetX = 1.5 * PD;
  ctx.shadowOffsetY = (2 + n.curl * 6) * PD;
  ctx.fillStyle = toCss(n.rimCol, 1);
  tracePath(n.rim); ctx.fill();
  ctx.restore();
  ctx.fillStyle = toCss(base, 1);
  tracePath(n.paper); ctx.fill();
  ctx.save();
  tracePath(n.paper); ctx.clip();
  for (const b of n.blobs) {
    ctx.fillStyle = `rgba(${b[5]},${b[5]},${b[5]},${b[6]})`;
    ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], b[4], 0, TWO_PI); ctx.fill();
  }
  for (const g of n.grain) {
    ctx.fillStyle = `rgba(${g[3]},${g[3]},${g[3]},${g[4]})`;
    ctx.fillRect(g[0], g[1], g[2], g[2]);
  }
  if (n.adhesive) {
    const y0 = -n.h / 2 - 10;
    ctx.fillStyle = toCss(mixRGB(base, [120, 110, 60], 0.06), 0.55);
    ctx.fillRect(-n.w, y0, n.w * 2, n.bandH + 10);
    ctx.strokeStyle = 'rgba(80,70,40,0.06)';
    ctx.lineWidth = 1.2 * n.sc;
    ctx.beginPath(); ctx.moveTo(-n.w, y0 + n.bandH + 10); ctx.lineTo(n.w, y0 + n.bandH + 12); ctx.stroke();
  }
  if (n.curl > 0.05) {
    const g = ctx.createLinearGradient(0, n.h / 2, 0, n.h / 2 - n.h * 0.35);
    g.addColorStop(0, `rgba(60,50,30,${0.11 * n.curl})`);
    g.addColorStop(1, 'rgba(60,50,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-n.w, -n.h, n.w * 2, n.h * 2);
  }
  ctx.restore();
}
function drawTape(t) {
  const ctx = drawingContext, st = t.st;
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(t.ang);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.12)';
  ctx.shadowBlur = 2 * PD; ctx.shadowOffsetY = 0.5 * PD;
  ctx.fillStyle = toCss(st.col, st.a);
  tracePath(t.pts); ctx.fill();
  ctx.restore();
  ctx.save();
  tracePath(t.pts); ctx.clip();
  const hl = t.len / 2 + 6, hw = t.wid / 2;
  ctx.lineWidth = 1;
  for (const c of t.crinkles) {
    ctx.strokeStyle = c[2] ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.05)';
    ctx.beginPath(); ctx.moveTo(c[0], -hw); ctx.lineTo(c[1], hw); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(-hl, -hw, hl * 2, t.wid * 0.18);
  ctx.restore();
  ctx.restore();
}
function tracePath(pts) {
  const c = drawingContext;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}
function hexRGB(h) { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
function mixRGB(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function toCss(c, a) { return `rgba(${round(c[0])},${round(c[1])},${round(c[2])},${a})`; }
