// noprotect
/* Từ cửa đến bếp (From the door to the kitchen) — COMM2754 A2, Vietnam piece
 * Single-file version of the project (all modules combined).
 * Copyright (C) 2026 Nguyen Hoang Tue Minh, s4183536. GNU GPL v3.0 or later. */

// ================================================================
// config
// ================================================================
/* Từ cửa đến bếp (From the door to the kitchen) — COMM2754 A2, Vietnam piece
 * Copyright (C) 2026 Nguyen Hoang Tue Minh, s4183536
 * This program is free software under the GNU GPL v3.0 or later. See LICENSE. */

// ---------- canvas and timing ----------
const CANVAS_W = 1920;
const CANVAS_H = 1080;
const FPS = 30;
const S = CANVAS_W / 2800;        // the layout was designed on a 2800 px wide page
const PANEL_DUR = 18;             // frames for one collage panel to drop into place

// ---------- colour version ----------
// 1 Dusty Rose & Antique Pink   2 Olive & Burnt Terracotta   3 Burgundy & Muted Plum
// 0 = random: every new piece (on load and on each replay) picks one of the three, never the
// same one twice in a row. Press 1 / 2 / 3 while it plays to lock a palette and repaint the SAME
// composition in it (for side-by-side comparison); press 0 to go back to random.
let PALETTE_CHOICE = 0;
let paletteNow = 0;                                // the palette the current piece is painted in
const COLOUR_VERSIONS = {
  1: { name: 'Dusty Rose & Antique Pink', cols: { rose: '#B9827D', pink: '#D5AAA0', ivory: '#E6D5C0', olive: '#77745B', burgundy: '#68443F' } },
  2: { name: 'Olive & Burnt Terracotta', cols: { moss: '#77785A', gold: '#C1A36B', sienna: '#A65F48', beige: '#D7C3A5', umber: '#514137' } },
  3: { name: 'Burgundy & Muted Plum', cols: { mauve: '#A17A83', burgundy: '#68404B', plum: '#806078', ochre: '#B99A60', cream: '#E0CEB7' } },
};

// ---------- house types (each new piece picks one of each) ----------
// Composition: 'full' (front door left, kitchen right), 'corridor' (a strip of tiles through a dark
// room), 'stove' (tiles laid in rings around a stove in the corner, only a quarter of it in view).
// Light: 'morning', 'evening', 'night'.   Wear: 'scrub', 'repair' (one or both).
// Interaction: drag across the floor to scrub it clean; the dirt comes back (see 'scrubbing').
// To see one combination, set e.g.  HOUSE_FORCE = { comp: 'stove', light: 'night', wear: ['scrub'] };
let HOUSE_FORCE = null;
const HOUSE_COMPS = ['full', 'corridor', 'stove'], HOUSE_LIGHTS = ['morning', 'evening', 'night'], HOUSE_WEARS = ['scrub', 'repair'];

// ---------- team palette (unified with the group's forest artwork) ----------
// Warm aged ivory and dirty beige, dusty rose, muted olive, weathered brown, ash grey,
// deep ink black in several strengths, and faded rust only as a rare accent.
const IVORY = [217, 198, 181];       // #D9C6B5 aged ivory
const WARMW = [232, 222, 209];       // #E8DED1 warm white
const ROSE = [185, 155, 145];        // #B99B91 dusty rose
const OLIVE = [154, 139, 114];       // #9A8B72 muted olive
const BROWN = [117, 107, 96];        // #756B60 weathered brown
const INKB = [41, 39, 36];           // #292724 ink black
const RUST = [182, 111, 81];         // #B66F51 faded rust (minor accent)
const ASH = [184, 178, 166];         // #B8B2A6 ash grey
const MAUVE = [164, 140, 138];       // dusty mauve
const SAGE = [140, 140, 116];        // sage green
const DEEPROSE = [150, 112, 104];    // faded pink-brown
const CHARCOAL = [62, 56, 52];           // charcoal
const PALETTES = [                   // tile palettes: [ground, main ink, second ink, outline]
  [WARMW, INKB, BROWN, INKB],                 // warm white / black / brown
  [IVORY, INKB, DEEPROSE, INKB],              // ivory / black / pink-brown
  [ASH, INKB, OLIVE, INKB],                   // ash / black / olive
  [INKB, IVORY, ROSE, [24, 22, 20]],          // black / ivory / rose
  [ROSE, INKB, WARMW, INKB],                  // dusty rose / black / warm white
  [IVORY, BROWN, SAGE, INKB],                 // ivory / brown / sage
  [OLIVE, INKB, WARMW, INKB],                 // olive / black / warm white
  [CHARCOAL, ASH, MAUVE, [24, 22, 20]],           // charcoal / ash / mauve
  [IVORY, INKB, RUST, INKB],                  // the one rust accent
  [MAUVE, INKB, IVORY, INKB],                 // mauve / black / ivory
];

// ---------- paper stocks and page colours ----------
const STOCKS = {
  kraft: [204, 180, 156],  // wrapping paper
  do: [234, 225, 212],     // giấy dó, handmade mulberry paper
  news: [216, 206, 192],   // yellowed newsprint
  card: [232, 216, 196],   // cream card
  red: [198, 174, 164],    // dusty rose sheet
  dark: [41, 39, 36],      // black sheet
};

// ================================================================
// rng
// ================================================================
/* Seeded randomness and fast value noise. GPL-3.0, see LICENSE. */

// Seeded generator (mulberry32). Each part of the piece gets its own Rng,
// so tiles are reproducible from a seed and never disturb each other.
class Rng {
  constructor(seed) { this.s = seed >>> 0; }
  next() {
    let t = (this.s += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + (b - a) * this.next(); }
  int(n) { return Math.floor(this.next() * n); }
  pick(arr) { return arr[this.int(arr.length)]; }
  chance(p) { return this.next() < p; }
}

// ================================================================
// colour versions: every colour the piece is painted with is mapped onto the chosen palette
// ================================================================
/* The artwork is painted in its base colours (below), then each generated image is recoloured once,
 * when it is made: the page, every tile piece, the collage paper, the ink and the paint colours.
 * Nothing is recoloured per frame, so the animation and its speed are the same in every version.
 * The mapping is a smooth colour transfer: base colours that sit near an anchor (paper, blush,
 * rose, terracotta, mauve, olive, sage, gold, brown, ink) take on that anchor's new colour, and each
 * pixel keeps its own small differences, so texture and pigment variation survive. Two versions
 * of the mapping (one with every pigment pulled a little towards a neighbouring one) are blended
 * through slow and fine noise, so a colour is never one flat value: it drifts like oil paint
 * mixed unevenly and laid in layers. */
const SRC_ANCHORS = {
  paper: [228, 214, 196], stone: [210, 186, 166], blush: [214, 180, 168], rose: [190, 140, 132], terra: [176, 104, 80], mauve: [160, 128, 130],
  green: [112, 112, 72], sage: [140, 140, 116], gold: [204, 180, 150], brown: [117, 107, 96], ink: [42, 34, 30],
};
// What each anchor becomes in a version, built from its five colours. [main target, drift target]
function versionTargets(v) {
  const c = {};
  Object.entries(COLOUR_VERSIONS[v].cols).forEach(([k, hex]) => { c[k] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); });
  const mixCol = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), dark = (a, k) => a.map((x) => x * k);
  const rich = (a, k) => { const m = (a[0] + a[1] + a[2]) / 3; return a.map((x) => m + (x - m) * k); };   // the same pigment, laid thicker
  // Each version keeps the original's balance: soft neutrals (most of the page), its main colour
  // only where the original was pink, and a clear contrast colour where the original was green.
  // The second target of each pair is the "drift" that pigment wanders towards in patches; the
  // neutrals drift towards the contrast colour, so no version turns into one tone.
  if (v === 1) {                                   // neutrals ivory, main dusty rose / antique pink, contrast muted olive
    const { rose, pink, ivory, olive, burgundy } = c;
    return { paper: [ivory, mixCol(ivory, olive, 0.14)], stone: [dark(mixCol(ivory, pink, 0.2), 0.93), dark(mixCol(ivory, olive, 0.16), 0.93)], gold: [mixCol(ivory, olive, 0.12), mixCol(ivory, pink, 0.2)], blush: [mixCol(pink, ivory, 0.25), mixCol(pink, ivory, 0.45)], rose: [rose, mixCol(rose, pink, 0.35)],
      terra: [mixCol(rose, burgundy, 0.35), mixCol(rose, burgundy, 0.15)], mauve: [mixCol(rose, burgundy, 0.2), mixCol(rose, olive, 0.2)], green: [rich(olive, 1.45), olive],
      sage: [mixCol(olive, ivory, 0.3), mixCol(olive, ivory, 0.45)], brown: [mixCol(burgundy, olive, 0.35), mixCol(burgundy, ivory, 0.15)], ink: [dark(burgundy, 0.55), dark(olive, 0.45)] };
  }
  if (v === 2) {                                   // neutrals warm beige, main burnt sienna (with gold), contrast moss green
    const { moss, gold, sienna, beige, umber } = c;
    return { paper: [beige, mixCol(beige, moss, 0.16)], stone: [dark(mixCol(beige, gold, 0.15), 0.94), dark(mixCol(beige, moss, 0.18), 0.94)], gold: [mixCol(beige, gold, 0.3), mixCol(beige, moss, 0.2)], blush: [mixCol(sienna, beige, 0.5), mixCol(gold, beige, 0.35)], rose: [sienna, mixCol(sienna, gold, 0.3)],
      terra: [mixCol(sienna, umber, 0.2), sienna], mauve: [mixCol(sienna, umber, 0.4), mixCol(sienna, moss, 0.3)], green: [rich(moss, 1.25), moss],
      sage: [mixCol(moss, beige, 0.3), mixCol(moss, beige, 0.45)], brown: [mixCol(umber, moss, 0.3), mixCol(umber, beige, 0.12)], ink: [dark(umber, 0.6), dark(moss, 0.45)] };
  }
  const { mauve, burgundy, plum, ochre, cream } = c;   // neutrals cream, main mauve / burgundy / plum, contrast antique ochre
  return { paper: [cream, mixCol(cream, ochre, 0.16)], stone: [dark(mixCol(cream, mauve, 0.18), 0.93), dark(mixCol(cream, ochre, 0.2), 0.93)], gold: [mixCol(cream, ochre, 0.25), mixCol(cream, mauve, 0.18)], blush: [mixCol(mauve, cream, 0.4), mixCol(plum, cream, 0.45)], rose: [mauve, mixCol(mauve, plum, 0.35)],
    terra: [mixCol(burgundy, mauve, 0.25), burgundy], mauve: [plum, mixCol(plum, mauve, 0.3)], green: [mixCol(ochre, burgundy, 0.12), ochre],
    sage: [mixCol(ochre, cream, 0.35), mixCol(ochre, cream, 0.5)], brown: [mixCol(burgundy, plum, 0.3), mixCol(burgundy, ochre, 0.2)], ink: [dark(burgundy, 0.55), dark(plum, 0.5)] };
}

// Colour look-up tables (32 levels a channel) for the main and the drift mapping.
const LUT_N = 32, LUT_STEP = 256 / LUT_N;
let colourMap = null;                              // { v, a: Float32Array, b: Float32Array, mott, fine }
function buildColourMap(v) {
  const keys = Object.keys(SRC_ANCHORS), src = keys.map((k) => SRC_ANCHORS[k]), tg = versionTargets(v), ta = keys.map((k) => tg[k][0]), tb = keys.map((k) => tg[k][1]);
  const a = new Float32Array(LUT_N * LUT_N * LUT_N * 3), b = new Float32Array(a.length), wts = new Float64Array(keys.length);
  repeat(LUT_N * LUT_N * LUT_N, (n) => {
    const c = [((n >> 10) + 0.5) * LUT_STEP, (((n >> 5) & 31) + 0.5) * LUT_STEP, ((n & 31) + 0.5) * LUT_STEP];
    let sum = 0;
    src.forEach((s, i) => { const d2 = (c[0] - s[0]) ** 2 + (c[1] - s[1]) ** 2 + (c[2] - s[2]) ** 2; wts[i] = 1 / ((d2 + 300) * (d2 + 300)); sum += wts[i]; });
    repeat(3, (ch) => {
      let from = 0, toA = 0, toB = 0;
      src.forEach((s, i) => { const w = wts[i] / sum; from += s[ch] * w; toA += ta[i][ch] * w; toB += tb[i][ch] * w; });
      a[n * 3 + ch] = toA + (c[ch] - from) * 0.85;   // keep most of how far this colour sits from the blend (the original's variety)
      b[n * 3 + ch] = toB + (c[ch] - from) * 0.85;
    });
  });
  const r = new Rng(9000 + v);                     // pigment unevenness, at a quarter of full size
  return { v, a, b, mott: noiseField(CANVAS_W / 4, CANVAS_H / 4, 26, r), fine: noiseField(CANVAS_W / 4, CANVAS_H / 4, 3, r) };
}
function useColourVersion(v) { if (!colourMap || colourMap.v !== v) { colourMap = buildColourMap(v); } }

// One colour at a page position, through the current mapping.
function mapColour(c, x, y) {
  const M = colourMap, n = ((c[0] >> 3) << 10) | ((c[1] >> 3) << 5) | (c[2] >> 3), mi = (Math.max(0, Math.min(CANVAS_H - 1, y | 0)) >> 2) * (CANVAS_W / 4) + (Math.max(0, Math.min(CANVAS_W - 1, x | 0)) >> 2);
  const k = clamp01((M.mott[mi] - 0.28) * 1.9), lift = 1 + (M.fine[mi] - 0.5) * 0.12;
  return [0, 1, 2].map((ch) => Math.max(0, Math.min(255, ((M.a[n * 3 + ch] + (M.b[n * 3 + ch] - M.a[n * 3 + ch]) * k) + (c[ch] - ((c[ch] >> 3) + 0.5) * LUT_STEP) * 0.85) * lift)));
}

// Recolour RGBA pixel data that sits at (ox, oy) on the page. Transparent pixels are skipped.
function recolourData(d, w, h, ox, oy) {
  const M = colourMap, A = M.a, B = M.b, mott = M.mott, fine = M.fine, qw = CANVAS_W / 4;
  const qx = new Int32Array(w), q0 = Math.max(0, Math.min(CANVAS_W - 1, ox)) >> 2;
  repeat(w, (x) => { qx[x] = (Math.max(0, Math.min(CANVAS_W - 1, ox + x)) >> 2) - q0; });
  const nq = qx[w - 1] + 1, kq = new Float64Array(nq), lq = new Float64Array(nq), res = RESIDUAL;
  repeat(h, (y) => {                               // row by row: short plain loops, well inside the editor's loop guard
    const base = (Math.max(0, Math.min(CANVAS_H - 1, oy + y)) >> 2) * qw + q0;
    ixs(nq).forEach((q) => {                       // pigment drift and lift: one value per 4 x 4 pixels
      kq[q] = Math.min(1, Math.max(0, (mott[base + q] - 0.28) * 1.9)); lq[q] = 1 + (fine[base + q] - 0.5) * 0.12;
    });
    each4(w, (x) => {
      const j = (y * w + x) * 4;
      if (d[j + 3] === 0) { return; }
      const k = kq[qx[x]], lift = lq[qx[x]];
      const r0 = d[j], g0 = d[j + 1], b0 = d[j + 2], n = (((r0 >> 3) << 10) | ((g0 >> 3) << 5) | (b0 >> 3)) * 3;
      d[j] = (A[n] + (B[n] - A[n]) * k + res[r0]) * lift;
      d[j + 1] = (A[n + 1] + (B[n + 1] - A[n + 1]) * k + res[g0]) * lift;
      d[j + 2] = (A[n + 2] + (B[n + 2] - A[n + 2]) * k + res[b0]) * lift;
    });
  });
}
// How far each channel value sits from the centre of its look-up cell (kept, so detail survives).
const RESIDUAL = Array.from({ length: 256 }, (_, v) => (v - ((v >> 3) + 0.5) * LUT_STEP) * 0.85);
// Recolour a whole p5.Graphics / p5.Image in place (x, y: where it sits on the page).
function recolourImage(img, x, y) {
  const ctx = img.drawingContext, w = img.canvas ? img.canvas.width : img.elt.width, h = img.canvas ? img.canvas.height : img.elt.height;
  const data = ctx.getImageData(0, 0, w, h);
  recolourData(data.data, w, h, Math.round(x), Math.round(y));
  ctx.putImageData(data, 0, 0);
}

// ---------- loops the p5 editor's loop guard leaves alone ----------
// The editor stops any for/while loop that runs "too long" (and a brief pause on a busy machine can
// be enough), so this sketch writes its loops with forEach, which the guard does not watch.
const IDX = new Int32Array(4096).map((_, i) => i);
function ixs(n) { return n <= IDX.length ? IDX.subarray(0, n) : new Int32Array(n).map((_, i) => i); }   // 0..n-1, for forEach
// fn(0), fn(1) ... fn(n-1) in order, four per callback (much quicker for loops over every pixel).
function each4(n, fn) {
  const q = n >> 2, e = q << 2;
  ixs(q).forEach((b) => { const i = b << 2; fn(i); fn(i + 1); fn(i + 2); fn(i + 3); });
  ixs(n - e).forEach((k) => fn(e + k));
}
// for (let v = v0; cond(v); v = next(v)) body(v), with the same steps (and a fresh v for each pass).
function loopFor(v0, cond, next, body) {
  let v = v0, going = cond(v);
  const pass = (size) => {                         // blocks of 16, 32, 64 ... steps, so short loops stay cheap
    IDX.subarray(0, size).forEach(() => { if (!going) { return; } body(v); v = next(v); going = cond(v); });
    if (going) { pass(Math.min(IDX.length, size * 2)); }
  };
  if (going) { pass(16); }
}
// while (cond()) body()
function loopWhile(cond, body) { loopFor(0, () => cond(), (v) => v, () => body()); }

// Run fn(i) for i = 0..n-1. Uses forEach instead of a for-loop, because the p5 web editor's
// loop guard stops long for-loops (the pixel passes below touch ~2 million pixels).
function repeat(n, fn) { new Uint8Array(n).forEach((_, i) => fn(i)); }

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function easeOut(k) { return 1 - Math.pow(1 - clamp01(k), 3); }
function smoothFade(t) { return t * t * (3 - 2 * t); }

// Value noise: a coarse random grid, smoothly interpolated, returned as a flat array 0..1.
function noiseField(w, h, cell, rng) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
  const grid = new Float32Array(gw * gh);
  repeat(grid.length, (i) => { grid[i] = rng.next(); });
  const out = new Float32Array(w * h), cx0 = new Int32Array(w), cfx = new Float64Array(w);
  repeat(w, (x) => { const gx = x / cell; cx0[x] = Math.floor(gx); cfx[x] = smoothFade(gx - cx0[x]); });
  repeat(h, (y) => noiseRow(out, grid, gw, w, y, cell, cx0, cfx));
  return out;
}

function noiseRow(out, grid, gw, w, y, cell, cx0, cfx) {
  const gy = y / cell, y0 = Math.floor(gy), fy = smoothFade(gy - y0), row = y0 * gw, o = y * w;
  let x0 = -1, a = 0, da = 0, b = 0, db = 0;
  each4(w, (x) => {
    if (cx0[x] !== x0) {                           // new grid cell: its corners (same values as before, read once)
      x0 = cx0[x];
      const i = row + x0;
      a = grid[i]; da = grid[i + 1] - grid[i]; b = grid[i + gw]; db = grid[i + gw + 1] - grid[i + gw];
    }
    const fx = cfx[x], top = a + da * fx, bot = b + db * fx;
    out[o + x] = top + (bot - top) * fy;
  });
}

// A fresh offscreen buffer at pixel density 1 (so pixels[] maps 1:1).
function makeG(w, h) {
  const g = createGraphics(w, h);
  g.pixelDensity(1);
  return g;
}

// ================================================================
// tiles
// ================================================================
/* Generative Vietnamese gạch bông tiles. GPL-3.0, see LICENSE.
 * Motifs: sen (lotus), cúc (chrysanthemum), mây (ruyi cloud), đồng tiền (coin),
 * hồi văn (key-fret), hoa thị (quatrefoil frame), lá tre (bamboo leaf).
 * Each tile draws one "octant" of ornament, then mirrors it 8 ways (D4 symmetry),
 * like a real cement-tile mould. Every seed gives a new combination. */

const TILE_CACHE = new Map();
const DIAG = -3 * Math.PI / 4;                 // direction from centre to the top-left corner
let INK = { style: 'solid', line: [0, 0, 0], px: 1 };

// ---------- ink state: how the current tile style fills and strokes shapes ----------
function setInk(style, P) {
  const darkGround = (P.g[0] + P.g[1] + P.g[2]) / 3 < 110;
  INK = { style, line: style === 'line' && darkGround ? P.m : P.ln, px: Math.max(1, P.w * 0.45) };
}

function ink(g, col) {
  if (INK.style === 'line') { g.noFill(); g.stroke(INK.line); g.strokeWeight(INK.px); return; }
  g.fill(col);
  if (INK.style === 'outlined') { g.stroke(INK.line); g.strokeWeight(INK.px); } else { g.noStroke(); }
}

function inkStroke(g, col, w) {
  g.noFill();
  g.stroke(INK.style === 'line' ? INK.line : col);
  g.strokeWeight(INK.style === 'line' ? INK.px : w);
}

// ---------- primitive shapes (tile centre is 0,0) ----------
function petal(g, a, r0, r1, w, sharp = 0.8, ox = 0, oy = 0) {
  g.push(); g.translate(ox, oy); g.rotate(a); g.beginShape();
  loopFor(0, (i) => i <= 20, (i) => i + 1, (i) => { g.vertex(r0 + (r1 - r0) * i / 20, w * Math.pow(Math.sin(Math.PI * i / 20), sharp)); });
  loopFor(20, (i) => i >= 0, (i) => i - 1, (i) => { g.vertex(r0 + (r1 - r0) * i / 20, -w * Math.pow(Math.sin(Math.PI * i / 20), sharp)); });
  g.endShape(CLOSE); g.pop();
}

function curl(g, cx, cy, r, a0, sweep, w, col) {       // spiral scroll ending in a ball
  inkStroke(g, col, w); g.beginShape();
  loopFor(0, (i) => i <= 30, (i) => i + 1, (i) => {
    const t = i / 30, rr = r * (1 - 0.55 * t), a = a0 + sweep * t;
    g.vertex(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  });
  g.endShape();
  const a = a0 + sweep;
  ink(g, col); g.circle(cx + r * 0.45 * Math.cos(a), cy + r * 0.45 * Math.sin(a), w * 1.8);
}

function cloud(g, bx, by, a, L, m, gr, w) {            // mây: three-lobed ruyi cloud head
  const hx = bx + L * 0.62 * Math.cos(a), hy = by + L * 0.62 * Math.sin(a);
  inkStroke(g, m, w * 1.8); g.line(bx, by, bx + L * 0.4 * Math.cos(a), by + L * 0.4 * Math.sin(a));
  ink(g, m); g.circle(hx, hy, L * 0.52);
  for (const s of [-1, 1]) { g.circle(hx + L * 0.2 * Math.cos(a + s * 0.9), hy + L * 0.2 * Math.sin(a + s * 0.9), L * 0.36); }
  curl(g, hx, hy, L * 0.14, a + Math.PI, 4.4, w, gr);
  curl(g, bx + L * 0.12 * Math.cos(a + 1.4), by + L * 0.12 * Math.sin(a + 1.4), L * 0.12, a - 1.2, 3.8, w, m);
}

function coin(g, x, y, R, m, gr) {                       // đồng tiền: coin with a square hole
  ink(g, m); g.circle(x, y, R * 2);
  inkStroke(g, gr, R * 0.06); g.circle(x, y, R * 1.64);
  ink(g, gr); g.rectMode(CENTER); g.rect(x, y, R * 0.68, R * 0.68);
}

function lotus(g, R, m, s2, gr, rings, x = 0, y = 0) {   // sen seen from above
  loopFor(0, (k) => k < 8, (k) => k + 1, (k) => {
    const a = k * Math.PI / 4 + Math.PI / 8;
    ink(g, m); petal(g, a, R * 0.25, R, R * 0.32, 0.6, x, y);
    ink(g, gr); petal(g, a, R * 0.4, R * 0.86, R * 0.06, 0.8, x, y);      // vein
  });
  if (rings > 1) { ink(g, s2); loopFor(0, (k) => k < 8, (k) => k + 1, (k) => { petal(g, k * Math.PI / 4, R * 0.15, R * 0.68, R * 0.22, 0.6, x, y); }); }
  lotusPod(g, R * 0.24, m, gr, x, y);
}

function lotusPod(g, pr, m, gr, x, y) {
  ink(g, m); g.circle(x, y, pr * 2);
  ink(g, gr); g.circle(x, y, pr * 1.6);
  ink(g, m); g.circle(x, y, pr * 0.28);
  loopFor(0, (k) => k < 6, (k) => k + 1, (k) => { g.circle(x + pr * 0.48 * Math.cos(k * Math.PI / 3), y + pr * 0.48 * Math.sin(k * Math.PI / 3), pr * 0.28); });
}

function chrysanthemum(g, R, m, s2, gr, n, x = 0, y = 0) {   // cúc
  ink(g, m); loopFor(0, (k) => k < n, (k) => k + 1, (k) => { petal(g, k * TWO_PI / n, R * 0.2, R, R * 0.07, 0.5, x, y); });
  ink(g, s2); loopFor(0, (k) => k < n, (k) => k + 1, (k) => { petal(g, (k + 0.5) * TWO_PI / n, R * 0.15, R * 0.66, R * 0.05, 0.5, x, y); });
  ink(g, m); g.circle(x, y, R * 0.4);
  ink(g, gr); g.circle(x, y, R * 0.2);
}

function bamboo(g, bx, by, a, L, m) {                       // lá tre sprig
  ink(g, m);
  for (const [off, ln] of [[0, 1], [0.5, 0.75], [-0.5, 0.75]]) { petal(g, a + off, 0, L * ln, L * 0.11, 0.9, bx, by); }
}

const FRET = [[0, 1], [0, 0], [1, 0], [1, 1], [0.25, 1], [0.25, 0.25], [0.75, 0.25], [0.75, 0.75], [0.5, 0.75], [0.5, 0.5]];
function keyFret(g, x0, y0, u, m, w) {                      // hồi văn squared spiral
  inkStroke(g, m, w); g.beginShape();
  for (const [px, py] of FRET) { g.vertex(x0 + px * u, y0 + py * u); }
  g.endShape();
}

// ---------- octant designs (drawn once, mirrored 8 ways) ----------
function polarXY(r, a) { return [r * Math.cos(a), r * Math.sin(a)]; }

function octantSen(g, T, P) {
  const [x, y] = polarXY(T * 0.25, DIAG);
  cloud(g, x, y, DIAG, T * 0.32, P.m, P.g, P.w);
  ink(g, P.s2); g.arc(0, -T / 2, T * 0.2, T * 0.2, 0, Math.PI, PIE);
}

function octantCuc(g, T, P) {
  const [x, y] = polarXY(T * 0.26, DIAG);
  bamboo(g, x, y, DIAG, T * 0.22, P.s2);
  coin(g, -T / 2, -T / 2, T * 0.15, P.m, P.g);
  lotus(g, T * 0.1, P.s2, P.m, P.g, 1, 0, -T / 2);
}

function octantHoaThi(g, T, P) {
  inkStroke(g, P.m, P.w * 2); g.arc(0, -T * 0.17, T * 0.42, T * 0.42, Math.PI, Math.PI * 1.5);
  const [x, y] = polarXY(T * 0.33, DIAG);
  cloud(g, x, y, DIAG, T * 0.2, P.s2, P.g, P.w * 0.8);
  ink(g, P.m); g.arc(-T / 2, -T / 2, T * 0.24, T * 0.24, 0, HALF_PI, PIE);
}

function octantTien(g, T, P) {
  coin(g, 0, -T / 2, T * 0.17, P.m, P.g);
  ink(g, P.s2); petal(g, DIAG, T * 0.2, T * 0.48, T * 0.06, 0.7);
}

function octantHoiVan(g, T, P) {
  const u = T * 0.16, x0 = -T / 2 + T * 0.05;
  keyFret(g, x0, x0, u, P.m, P.w * 1.6);
  keyFret(g, x0 + u * 1.15, x0, u * 0.6, P.m, P.w * 1.3);
  g.line(x0 + u, x0, 0, x0);
  const [x, y] = polarXY(T * 0.24, DIAG);
  cloud(g, x, y, DIAG, T * 0.16, P.s2, P.g, P.w * 0.7);
}

function octantMay(g, T, P) {
  cloud(g, 0, -T * 0.12, -HALF_PI, T * 0.36, P.m, P.g, P.w);
  chrysanthemum(g, T * 0.16, P.s2, P.m, P.g, 16, -T / 2, -T / 2);
}

function octantFrame(g, T, P) {                             // thin double border
  const b = T * 0.035 - T / 2, b2 = T * 0.066 - T / 2;
  inkStroke(g, P.m, P.w * 0.8); g.line(b, b, 0, b);
  inkStroke(g, P.s2, P.w * 0.6); g.line(b2, b2, 0, b2);
}

const OCTANTS = { sen: octantSen, cuc: octantCuc, hoathi: octantHoaThi, tien: octantTien, hoivan: octantHoiVan, may: octantMay };

function drawCentre(g, kind, T, P, r) {
  const R = T * r.range(0.17, 0.24);
  if (['sen', 'hoathi', 'hoivan'].includes(kind)) { return lotus(g, R, P.m, P.s2, P.g, r.pick([1, 2])); }
  if (kind === 'tien') {
    coin(g, 0, 0, R * 0.9, P.m, P.g); ink(g, P.s2);
    loopFor(0, (k) => k < 8, (k) => k + 1, (k) => { petal(g, k * Math.PI / 4 + Math.PI / 8, R * 0.95, R * 1.4, R * 0.12, 0.7); });
    return;
  }
  chrysanthemum(g, R, P.m, P.s2, P.g, r.pick([16, 24, 32]));
}

// Rotate 4x and mirror across the diagonal: 8 copies of one octant.
function symmetric(g, fn) {
  loopFor(0, (k) => k < 4, (k) => k + 1, (k) => {
    g.push(); g.rotate(k * HALF_PI); fn();
    g.applyMatrix(0, 1, 1, 0, 0, 0); fn();
    g.pop();
  });
}

function tilePalette(r, palIdx, T) {
  const p = PALETTES[palIdx ?? r.int(PALETTES.length)];
  return { g: p[0], m: p[1], s2: p[2], ln: p[3], w: T * 0.013 };
}

// Build (or reuse) one tile as a p5.Graphics of size T.
function makeTile(T, seed, palIdx, style) {
  const cacheKey = [T, seed, palIdx, style].join('|');
  if (TILE_CACHE.has(cacheKey)) { return TILE_CACHE.get(cacheKey); }
  const r = new Rng(seed * 7919 + 13), P = tilePalette(r, palIdx, T);
  const st = style || r.pick(['solid', 'solid', 'solid', 'outlined', 'outlined', 'line']);
  const kind = r.pick(Object.keys(OCTANTS)), frame = r.chance(0.55);
  const g = makeG(T, T);
  g.background(P.g); g.translate(T / 2, T / 2); g.strokeCap(ROUND); g.strokeJoin(ROUND);
  setInk(st, P);
  symmetric(g, () => { OCTANTS[kind](g, T, P); if (frame) { octantFrame(g, T, P); } });
  drawCentre(g, kind, T, P, r);
  TILE_CACHE.set(cacheKey, g);
  return g;
}

function clearTileCache() {
  for (const g of TILE_CACHE.values()) { g.remove(); }
  TILE_CACHE.clear();
  clearPrints();
}

// Fill a w x h buffer with tiles (picked from `seeds`), optionally rotated like a diagonal floor.
function field(w, h, ts, seeds, palIdx, rot = 0, style) {
  const r = new Rng(seeds[0] * 31 + ts + GEN_SEED), g = makeG(w, h), M = Math.max(w, h);
  g.push();
  if (rot) { g.translate(w / 2, h / 2); g.rotate(radians(rot)); g.translate(-M, -M); }
  const spanW = rot ? 2 * M : w, spanH = rot ? 2 * M : h;
  repeat(Math.ceil(spanH / ts) * Math.ceil(spanW / ts), (i) => { const nx = Math.ceil(spanW / ts); g.image(makeTile(ts, r.pick(seeds) + GEN_SEED, palIdx, style), (i % nx) * ts, Math.floor(i / nx) * ts); });
  g.pop();
  return g;
}

// ================================================================
// paper
// ================================================================
/* Paper stocks, printing, wear. GPL-3.0, see LICENSE. */

// ---------- paper stocks ----------
function paperStock(kind, w, h, seed) {
  const r = new Rng(seed + 101), g = makeG(w, h);
  g.background(STOCKS[kind]);
  grainPixels(g, r, kind === 'do' ? 30 : 24);
  if (kind === 'kraft') { fibres(g, r, w * h / 900, 28, [120, 86, 54], 90, 1); fibres(g, r, w * h / 1500, 20, [210, 176, 136], 70, 1); }
  if (kind === 'do') { fibres(g, r, w * h / 1200, 80, [250, 246, 236], 120, 1.5); fibres(g, r, w * h / 2500, 55, [190, 170, 140], 60, 1); }
  if (kind === 'news') { newsprint(g, r); }
  if (kind === 'red' || kind === 'dark') { fibres(g, r, w * h / 1500, 20, STOCKS[kind].map(c => c * 0.8), 80, 1); }
  return g;
}

function stockImage(kind, w, h, seed) {
  const g = paperStock(kind, w, h, seed), img = g.get();
  g.remove();
  return img;
}

function grainPixels(g, r, amp) {                 // cloudy unevenness + fine grain
  const w = g.width, h = g.height, cloud = noiseField(w, h, 60, r);
  g.loadPixels();
  repeat(w * h, (i) => {
    const d = (cloud[i] - 0.5) * amp + (r.next() - 0.5) * 10;
    g.pixels[i * 4] += d; g.pixels[i * 4 + 1] += d; g.pixels[i * 4 + 2] += d;
  });
  g.updatePixels();
}

function fibres(g, r, n, len, col, opacity, wt) {   // short curved paper fibres
  g.noFill(); g.strokeWeight(wt);
  loopFor(0, (i) => i < n, (i) => i + 1, (i) => {
    g.stroke(col[0], col[1], col[2], opacity * r.range(0.4, 1));
    let x = r.range(0, g.width), y = r.range(0, g.height), a = r.range(0, Math.PI);
    const L = r.range(len * 0.3, len) / 4;
    g.beginShape(); g.vertex(x, y);
    loopFor(0, (k) => k < 4, (k) => k + 1, (k) => { a += r.range(-0.4, 0.4); x += Math.cos(a) * L; y += Math.sin(a) * L; g.vertex(x, y); });
    g.endShape();
  });
}

function newsprint(g, r) {                         // unreadable columns of "text"
  g.stroke(150, 142, 130); g.strokeWeight(2.5);
  loopFor(8, (cx) => cx < g.width, (cx) => cx + (115), (cx) => { loopFor(8, (y) => y < g.height, (y) => y + (9), (y) => { newsLine(g, r, cx, y, 103); }); });
}

function newsLine(g, r, cx, y, colW) {
  let x = cx;
  loopWhile(() => (x < cx + colW), () => { const L = r.range(6, 24); g.line(x, y, Math.min(x + L, cx + colW), y); x += L + r.range(3, 6); });
}

// ---------- the old page everything is pasted onto ----------
function stainRing(g, r, cx, cy, rad) {            // coffee / water ring
  const pts = [];
  loopFor(0, (a) => a < TWO_PI, (a) => a + (0.1), (a) => { pts.push([cx + Math.cos(a) * rad * r.range(0.9, 1.1), cy + Math.sin(a) * rad * r.range(0.9, 1.1)]); });
  g.fill(150, 110, 60, 18); g.stroke(150, 100, 60, 70); g.strokeWeight(3);
  g.beginShape(); for (const [x, y] of pts) { g.vertex(x, y); } g.endShape(CLOSE);
}

// ---------- printing a tile design onto a stock ----------
// Ink multiplies into the paper; light ground colours let the paper show through.
// Printing like a zine: black photocopy ink + spot colours slightly out of register,
// toner specks, dropouts in solid areas, uneven ink and faint copier streaks.
// `look` sets how this one print came out, so every element prints differently:
//   dens  ink density (above 1.3 the black is printed twice, slightly offset)
//   grain photocopier grain amount   mis  how far the colour layer is out of register
//   photo high-contrast black-and-white photographic treatment   blur  out of focus (0..1)
//   ghost a smudged, shifted second impression   fade  washed-out ink
function printOn(src, stock, seed, fade = 0, look = {}) {
  const L = Object.assign({ dens: 1, grain: 0.15, mis: 1, photo: false, blur: 0.03, ghost: 0 }, look);
  const w = src.width, h = src.height, paper = paperStock(stock, w, h, seed), r = new Rng(seed + 3);
  const out = createImage(w, h), mott = mottle(w, h, r), streak = noiseField(1, h, 6, r), patch = noiseField(w, h, Math.max(12, w / 5), r);
  const wash = concreteWash(w, h, r);              // soft grey mottling, like the photocopied paper in the references
  const P = { w, h, dx: Math.round((r.int(5) - 2) * L.mis), dy: Math.round((r.int(4) + 1) * L.mis), seed: seed % 9973, fade, L, patch, wash };
  if (L.blur > 0) { src = softened(src, L.blur); }
  src.loadPixels(); paper.loadPixels(); out.loadPixels();
  repeat(w * h, (i) => zinePixel(src.pixels, paper.pixels, out.pixels, i, mott[i], streak[Math.floor(i / w)], P));
  out.updatePixels(); paper.remove();
  return L.ghost > 0 ? ghosted(out, L.ghost, r) : out;
}

// Out-of-focus copy: shrink and enlarge again (works in every browser, unlike canvas filters).
function softened(src, amt) {
  const w = src.width, h = src.height, f = Math.max(1.25, 1 + amt * 10);
  const sw = Math.ceil(w / f), sh = Math.ceil(h / f), cnv = src.canvas || src.elt, s = cnv.width / w;
  const small = scratchCanvas(sw, sh), img = createImage(w, h);
  small.getContext('2d').drawImage(cnv, 0, 0, s * w, s * h, 0, 0, sw, sh);
  img.drawingContext.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);
  return img;
}

// A bare canvas for in-between steps: much cheaper to make than a p5.Graphics.
function scratchCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Smudge: a blurred second impression, shifted a few pixels, multiplied over the print.
function ghosted(img, amt, r) {
  const g = makeG(img.width, img.height), soft = softened(img, 0.5);
  g.image(img, 0, 0);
  g.blendMode(MULTIPLY); g.tint(255, 255 * amt); g.image(soft, r.range(-9, 9), r.range(-6, 6)); g.noTint(); g.blendMode(BLEND);
  const out = g.get(); g.remove();
  return out;
}

// Aged colour-photo tone: a little warm sepia mixed in, blacks lifted slightly.
const SEPIA = [1.0, 0.88, 0.8];        // warm pink-brown, like the forest artwork
function photoTone(o, j) {
  const lum = o[j] * 0.3 + o[j + 1] * 0.59 + o[j + 2] * 0.11;
  loopFor(0, (ch) => ch < 3, (ch) => ch + 1, (ch) => { o[j + ch] = 4 + (o[j + ch] * 0.84 + lum * SEPIA[ch] * 0.16) * 0.98; });
}

// Multi-scale soft noise: large faint clouds + small blotches, like grey photocopied paper.
function concreteWash(w, h, r) {
  const a = noiseField(w, h, Math.max(30, w / 3), r), b = noiseField(w, h, 9, r), c = noiseField(w, h, 3, r);
  const out = new Float32Array(w * h);
  repeat(w * h, (i) => { out[i] = a[i] * 0.5 + b[i] * 0.32 + c[i] * 0.18; });
  return out;
}

function hash01(i, seed) { return (((i * 2654435761) ^ (seed * 40503)) >>> 0) / 4294967296; }
// Per-pixel noise needs a well-mixed hash: the simple one above shows up as regular diagonal
// lines (a hatching look) when it is used for every pixel of an image.
function hashPx(i, seed) {
  let h = Math.imul(i ^ Math.imul(seed, 0x9E3779B1), 0x85EBCA6B);
  h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function inkOf(s, j) {                             // split a pixel into black ink + colour ink
  const r = s[j], g = s[j + 1], b = s[j + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { black: clamp01((1 - mx / 255) * 1.15) * (1 - clamp01(sat * 2)), sat: clamp01(sat * 1.8), r, g, b };
}

function zinePixel(s, p, o, i, mot, band, P) {
  const j = i * 4, x = i % P.w, y = (i - x) / P.w;
  const sx = Math.min(P.w - 1, Math.max(0, x + P.dx)), sy = Math.min(P.h - 1, Math.max(0, y + P.dy));
  const base = inkOf(s, j), col = inkOf(s, (sy * P.w + sx) * 4), hsh = hashPx(i, P.seed);
  const L = P.L, lift = mot * 0.32 + P.fade * 0.45 + (band - 0.5) * 0.12;
  let k = Math.min(1, base.black * 1.15 * L.dens * (1 - lift * 0.7));
  if (L.dens > 1.3) {                                             // printed twice: a second, offset black pass
    const x2 = Math.min(P.w - 1, x + 2), y2 = Math.min(P.h - 1, y + 1);
    k = Math.max(k, inkOf(s, (y2 * P.w + x2) * 4).black * 0.7);
  }
  if (L.photo) { k = 0.08 + clamp01((k - 0.5) * 1.25 + 0.5) * 0.8; }  // soft black-and-white photocopy: lifted blacks, greys kept
  const gr = L.grain * (0.6 + P.patch[i] * 0.8);
  if (k > 0.55 && hsh > 0.975) { k *= 0.25; }                     // dropouts in solid black
  if (hsh < 0.0012) { k = Math.max(k, 0.6); }                     // a few toner specks
  const c = L.photo ? 0 : col.sat * 0.95 * (1 - lift * 0.8);      // colour layer, shifted
  loopFor(0, (ch) => ch < 3, (ch) => ch + 1, (ch) => {
    const ink = [col.r, col.g, col.b][ch] / 255, colMul = 1 - c + c * ink;
    o[j + ch] = p[j + ch] * colMul * (1 - k * 0.95);
  });
  photoTone(o, j);
  const film = (hashPx(i, P.seed + 7) + hashPx(i, P.seed + 19) - 1) * (14 + gr * 40);   // fine film grain (soft, two-sample)
  const tone = (P.wash[i] - 0.5) * 26;                             // photocopy mottling, warm (blue drops most)
  o[j] += film - tone * 0.75; o[j + 1] += film - tone; o[j + 2] += film - tone * 1.2;
  o[j + 3] = 255;
}

function mottle(w, h, r) {                         // uneven ink pressure
  const a = noiseField(w, h, 11, r), b = noiseField(w, h, 3, r);
  repeat(a.length, (i) => { a[i] = a[i] * 0.6 + b[i] * 0.4; });
  return a;
}

function mixTo(c, t, k) { return [c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k]; }

// ================================================================
// cuts
// ================================================================
/* Paper cuts (scissor, stepped, deckle, shapes), tape and shadows. GPL-3.0, see LICENSE. */

// Hand-cut edge: straight-ish lines, slightly crooked corners.
function scissorPoints(r, w, h, inset) {
  const j = () => r.range(-inset, inset), pts = [];
  const c = [[inset + j(), inset + j()], [w - inset + j(), inset + j()], [w - inset + j(), h - inset + j()], [inset + j(), h - inset + j()]];
  loopFor(0, (k) => k < 4, (k) => k + 1, (k) => {
    const a = c[k], b = c[(k + 1) % 4];
    loopFor(0, (t) => t < 1, (t) => t + (1 / 12), (t) => { pts.push([a[0] + (b[0] - a[0]) * t + r.range(-0.6, 0.6), a[1] + (b[1] - a[1]) * t + r.range(-0.6, 0.6)]); });
  });
  return pts;
}

// Soft deckle edge of handmade giấy dó: the edge drifts in and out along the perimeter.
function deckleRing(r, w, h, inset, amp) {
  const pts = [], per = 2 * (w + h);
  let drift = amp / 2;
  loopFor(0, (d) => d < per, (d) => d + (3), (d) => {
    drift = Math.min(amp, Math.max(0, drift + r.range(-amp * 0.35, amp * 0.35)));
    pts.push(perimeterPoint(d, w, h, inset + drift));
  });
  return pts;
}

function perimeterPoint(d, w, h, ins) {
  if (d < w) { return [d, ins]; }
  if (d < w + h) { return [w - ins, d - w]; }
  if (d < 2 * w + h) { return [w - (d - w - h), h - ins]; }
  return [ins, h - (d - 2 * w - h)];
}

function drawPoly(g, pts) {
  g.beginShape(); for (const [x, y] of pts) { g.vertex(x, y); } g.endShape(CLOSE);
}

// Hand-torn outline: a rough quadrilateral (sometimes with a corner torn away) whose edges are
// broken up again and again (recursive midpoint displacement), so the tear is ragged at every scale.
function tornPoints(r, w, h) {
  const ins = Math.min(w, h) * 0.05 + 5, j = () => r.range(0, ins * 1.5);
  let pts = [[j(), j()], [w - j(), j()], [w - j(), h - j()], [j(), h - j()]];
  if (r.chance(0.4)) {                              // a corner torn off diagonally
    const k = r.int(4), a = pts[k], b = pts[(k + 1) % 4], c = pts[(k + 3) % 4], f = r.range(0.2, 0.45);
    pts.splice(k, 1, [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f], [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  pts = deformPoly(pts, r, 5, 0.03);
  return pts.map(([x, y]) => [Math.min(w - 1, Math.max(1, x)), Math.min(h - 1, Math.max(1, y))]);
}

// Recursive midpoint displacement: every edge gets a new point pushed off its middle.
function deformPoly(pts, r, depth, vari) {
  if (depth <= 0) { return pts; }
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = r.range(0, TWO_PI), d = gauss(r, len * vari);
    out.push(a, [(a[0] + b[0]) / 2 + Math.cos(ang) * d, (a[1] + b[1]) / 2 + Math.sin(ang) * d]);
  });
  return deformPoly(out, r, depth - 1, vari);
}

// The white fibrous core of the paper shows along a tear.
function tornRim(img, pts, r) {
  const g = makeG(img.width, img.height);
  g.image(img, 0, 0); g.noFill();
  g.stroke(WARMW[0], WARMW[1], WARMW[2], 215); g.strokeWeight(r.range(3, 6)); drawPoly(g, pts);
  g.stroke(200, 186, 170, 120); g.strokeWeight(1); drawPoly(g, pts.map(([x, y]) => [x + r.range(-1.5, 1.5), y + r.range(-1.5, 1.5)]));
  const out = g.get(); g.remove();
  return out;
}

// Partly erased print: blotchy noise (plus a fade from one side) removes or thins the ink.
function erodeMask(m, amt, r) {
  const w = m.width, h = m.height, big = noiseField(w, h, Math.max(16, Math.min(w, h) / 3), r), mid = noiseField(w, h, 9, r);
  const ax = r.range(-1, 1), ay = r.range(-1, 1);
  m.loadPixels();
  repeat(w * h, (i) => {
    const x = i % w, y = (i - x) / w, dir = ((x / w - 0.5) * ax + (y / h - 0.5) * ay) * 0.5;
    const n = big[i] * 0.62 + mid[i] * 0.26 + hashPx(i, 5) * 0.12 + dir;
    const keep = clamp01((n - amt) / 0.14 + 0.5) * (1 - amt * 0.5 * (1 - mid[i]));
    m.pixels[i * 4 + 3] *= keep;
  });
  m.updatePixels();
}

// Alpha mask (white = keep) for a panel cut.
function cutMaskImage(kind, w, h, r, ts, torn) {
  const m = makeG(w, h);
  m.noStroke(); m.fill(255);
  if (kind === 'torn') { drawPoly(m, torn || tornPoints(r, w, h)); }
  else if (kind === 'circle') { m.ellipse(w / 2, h / 2, w - 2, h - 2); }
  else if (kind === 'arch') { m.rect(0, w / 2, w, h - w / 2); m.ellipse(w / 2, w / 2, w - 1, w - 1); }
  else if (kind === 'deckle') { m.fill(255, 110); drawPoly(m, deckleRing(r, w, h, 2, 9)); m.fill(255); drawPoly(m, deckleRing(r, w, h, 6, 9)); }
  else { drawPoly(m, scissorPoints(r, w, h, 3)); }
  if (kind === 'stepped') { stepCuts(m, r, w, h, ts); }
  const img = m.get(); m.remove();
  return img;
}

// Remove whole tiles in steps along two random edges (like a stencil cut along the grid).
function stepCuts(m, r, w, h, ts) {
  const sides = ['l', 'r', 't', 'b'], sideA = sides.splice(r.int(4), 1)[0], sideB = sides[r.int(3)];
  m.erase();
  for (const side of [sideA, sideB]) {
    let depth = 0;
    const n = Math.ceil((side === 't' || side === 'b' ? w : h) / ts);
    loopFor(0, (k) => k < n, (k) => k + 1, (k) => {
      depth = Math.min(3, Math.max(0, depth + r.pick([-1, 0, 1])));
      loopFor(0, (q) => q < depth, (q) => q + 1, (q) => { eraseCell(m, side, k, q, ts, w, h); });
    });
  }
  m.noErase();
}

function eraseCell(m, side, k, q, ts, w, h) {
  const xy = { l: [q * ts, k * ts], r: [w - (q + 1) * ts, k * ts], t: [k * ts, q * ts], b: [k * ts, h - (q + 1) * ts] }[side];
  m.rect(xy[0], xy[1], ts, ts);
}

// ---------- canvas helpers ----------
function setShadow(ctx, a) {
  ctx.shadowColor = `rgba(30,16,8,${a})`;
  ctx.shadowBlur = 10; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 7;
}

function tracePath(ctx, pts, ox, oy) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + ox, y + oy) : ctx.moveTo(x + ox, y + oy)));
  ctx.closePath();
}

// ================================================================
// collage
// ================================================================
/* The collage: torn papers, printed scraps and loose tile pieces over the floor; the overlay.
 * Positions are in the 2800 px design space and scaled by S. GPL-3.0, see LICENSE. */

// How one print came out: mostly normal, sometimes heavy black, faded, photographic or smudged.
function randomLook(r) {
  const pick = r.next();
  if (pick < 0.18) { return { dens: r.range(1.4, 1.8), grain: r.range(0.25, 0.45) }; }            // over-inked, double printed
  if (pick < 0.32) { return { dens: 0.7, grain: 0.1, fade: r.range(0.3, 0.55) }; }               // washed out
  if (pick < 0.46) { return { photo: true, grain: r.range(0.3, 0.6), blur: r.range(0, 0.4) }; }   // B/W photocopy of a photo
  if (pick < 0.58) { return { ghost: r.range(0.35, 0.6), mis: 2 }; }                              // smudged, misregistered
  return { dens: r.range(0.95, 1.2), grain: r.range(0.1, 0.25), mis: r.range(0.8, 1.6) };
}

// ---------- loose fragments: irregular crops at very different scales ----------
// macro: one motif blown up and cropped; micro: a strip of tiny tiles; dark: a near-black
// photographic fragment; faded: a washed-out scrap. Positions avoid the kitchen columns.
// ---------- collage over the floor ----------
// Independent objects, each with its own size, place, tilt, opacity and outline, landing at
// different times so they interleave with the paint (some strokes end up under them, some over):
//   ghost prints   faded impressions of the floor pattern, laid down elsewhere
//   papers         translucent torn sheets at odd angles
//   chunks         pieces of floor 1-2.5 tiles across, torn out and re-laid crooked
//   repairs        paper patches stuck over tiles that are being mended (some carry a faint print)
//   fragments      small broken pieces that came loose, a few isolated far from the rest
function buildCollage(r, sc, T) {
  const items = sc.panels, before = () => r.range(T.layStart + T.layDur + 10, T.wear + 30), during = () => T.wear + r.range(0.05, 0.95) * T.wearDur, tasks = [];
  const add = (p, start) => {                       // a piece cut after its time had come lands straight away
    const now = frameCount - startFrame;
    items.push(Object.assign(p, { start: Math.max(Math.round(start), now + 1) }));
  };
  const own = (p) => { recolourImage(p.img, p.x, p.y); return p; };   // pieces painted from base colours (not cut from the floor)
  repeat(2 + r.int(2), () => tasks.push(() => add(own(ghostPrint(r, sc)), before())));
  repeat(1 + r.int(3), () => tasks.push(() => { const p = own(sheetPiece(r)); add(p, r.chance(0.5) ? before() : during()); }));
  repeat(3 + r.int(3), () => tasks.push(() => { const p = floorChunk(r, sc); add(p, r.chance(0.3) ? before() : during()); }));
  sc.floor.cells.forEach((c) => tasks.push(() => {
    if (c.props.repair > 0.5 && r.chance(0.25)) { const p = repairPatch(r, sc, c); add(p, (c.steps && c.steps[1] ? c.steps[1].t : T.wear) + r.range(10, 60)); }
  }));
  repeat(2 + r.int(3), () => tasks.push(() => { const p = tileFragment(r, sc); if (p) { add(p, during()); } }));
  repeat(1 + r.int(2), () => tasks.push(() => { const p = tileFragment(r, sc); if (p) { add(Object.assign(p, { x: r.range(0.72, 0.95) * CANVAS_W, y: (r.chance(0.5) ? r.range(0.02, 0.12) : r.range(0.8, 0.9)) * CANVAS_H }), during()); } }));
  return { tasks, i: 0, done: () => {} };
}

function sheetPiece(r) {
  const w = Math.round(r.range(110, 340)), h = Math.round(r.range(90, 280)), pts = tornPoints(r, w, h);
  const img = tornRim(stockImage(r.pick(['kraft', 'card', 'do', 'do']), w, h, r.int(1e6)), pts, r), mask = cutMaskImage('torn', w, h, r, 10, pts);
  erodeMask(mask, r.range(0, 0.22), r);
  img.mask(mask);
  return { img, x: r.range(0.25, 1) * CANVAS_W - w / 2, y: r.range(-0.08, 0.92) * CANVAS_H, rot: gauss(r, 16), blend: 'normal', op: r.range(0.25, 0.5), landed: false };
}

// A rectangle cut from one stage of the painted floor.
function floorCrop(sc, stage, x, y, w, h) {
  const fx = Math.max(0, Math.min(CANVAS_W - w, Math.round(x))), fy = Math.max(0, Math.min(CANVAS_H - h, Math.round(y)));
  return stageCrop(sc, stage, fx, fy, w, h);
}

// One rectangle of the whole floor at a stage of wear (paper + every piece over it), composited
// only where it is needed instead of building the full page first. Same copies, same order.
function stageCrop(sc, stage, fx, fy, w, h) {
  const img = createImage(w, h), ctx = img.drawingContext;
  ctx.drawImage(sc.ground.elt, fx, fy, w, h, 0, 0, w, h);
  for (const p of sc.floor.pieces) {
    if (p.bx >= fx + w || p.by >= fy + h || p.bx + p.bw <= fx || p.by + p.bh <= fy) { continue; }   // not over this rectangle
    const src = pieceImg(sc, p, stage);
    ctx.globalAlpha = p.op; ctx.drawImage(src.canvas, 0, 0, src.width, src.height, p.bx - fx, p.by - fy, src.width, src.height);
  }
  ctx.globalAlpha = 1;
  return img;
}

function floorChunk(r, sc) {
  const ts = sc.floor.ts, w = Math.round(ts * r.range(1, 2.4)), h = Math.round(ts * r.range(0.8, 2)), src = r.range(0.12, 0.55) * CANVAS_W;
  const img = floorCrop(sc, r.chance(0.6) ? 0 : 1, src, r.range(0, CANVAS_H - h), w, h), pts = tornPoints(r, w, h), rim = tornRim(img, pts, r);
  const mask = cutMaskImage('torn', w, h, r, 10, pts);
  erodeMask(mask, r.range(0.05, 0.35), r);
  rim.mask(mask);
  return { img: rim, x: src + r.range(0.1, 0.45) * CANVAS_W, y: r.range(-0.1, 0.9) * CANVAS_H, rot: gauss(r, 10), blend: 'normal', op: r.range(0.8, 1), landed: false };
}

// Only the pattern survives, as a faint one-colour impression with uneven coverage.
function ghostPrint(r, sc) {
  const ts = sc.floor.ts, w = Math.round(ts * r.range(1.5, 2.8)), h = Math.round(ts * r.range(1.2, 2.2));
  const src = floorCrop(sc, 0, r.range(0, 0.4) * CANVAS_W, r.range(0, CANVAS_H - h), w, h), out = createImage(w, h), col = r.pick([DUSTYROSE, AOLIVE, TERRACOTTA, CHARGREY]), cov = noiseField(w, h, 14, r);
  src.loadPixels(); out.loadPixels();
  repeat(w * h, (i) => {
    const j = i * 4, lum = src.pixels[j] * 0.3 + src.pixels[j + 1] * 0.59 + src.pixels[j + 2] * 0.11;
    out.pixels[j] = col[0]; out.pixels[j + 1] = col[1]; out.pixels[j + 2] = col[2];
    out.pixels[j + 3] = clamp01((215 - lum) / 120) * clamp01(cov[i] * 1.6 - 0.25) * 150;
  });
  out.updatePixels();
  out.mask(cutMaskImage('torn', w, h, r, 10, tornPoints(r, w, h)));
  return { img: out, x: r.range(0.2, 0.95) * CANVAS_W - w / 2, y: r.range(-0.1, 0.9) * CANVAS_H, rot: gauss(r, 14), blend: 'normal', op: 1, landed: false };
}

// A patch of paper over a tile, sometimes printed with a faint copy of the pattern it covers.
function repairPatch(r, sc, c) {
  const w = Math.round(c.sz * r.range(0.4, 0.8)), h = Math.round(c.sz * r.range(0.35, 0.7)), g = makeG(w, h);
  g.image(stockImage(r.pick(['kraft', 'card', 'do']), w, h, r.int(1e6)), 0, 0);
  if (r.chance(0.45)) { g.blendMode(MULTIPLY); g.tint(255, 110); g.image(floorCrop(sc, 0, c.x + r.range(0, c.sz - w), c.y + r.range(0, c.sz - h), w, h), 0, 0); g.noTint(); g.blendMode(BLEND); }
  const pts = tornPoints(r, w, h), img = tornRim(g.get(), pts, r);
  g.remove();
  img.mask(cutMaskImage('torn', w, h, r, 10, pts));
  return { img, x: c.x + c.sz / 2 - w / 2 + gauss(r, 18), y: c.y + c.sz / 2 - h / 2 + gauss(r, 18), rot: gauss(r, 12), blend: 'normal', op: r.range(0.75, 0.95), landed: false };
}

// A broken piece of a damaged tile (taken from the half-worn floor), displaced and tilted.
function tileFragment(r, sc) {
  const pool = sc.floor.cells.filter((c) => c.dmg > 0.45 && c.x > 0 && c.y > 0 && c.x < CANVAS_W - c.sz && c.y < CANVAS_H - c.sz);
  if (!pool.length) { return null; }
  const c = r.pick(pool), fw = Math.round(c.sz * r.range(0.35, 0.8)), fh = Math.round(c.sz * r.range(0.35, 0.8));
  const fx = Math.max(0, Math.min(CANVAS_W - fw, Math.round(c.x + r.range(0, c.sz - fw)))), fy = Math.max(0, Math.min(CANVAS_H - fh, Math.round(c.y + r.range(0, c.sz - fh))));
  const img = stageCrop(sc, 1, fx, fy, fw, fh);
  img.mask(fragmentMask(r, fw, fh));
  return { img, x: fx + gauss(r, 55), y: fy + gauss(r, 45), rot: gauss(r, 20), blend: 'normal', op: 1, landed: false };
}

const FRAG_TYPES = ['macro', 'macro', 'micro', 'micro', 'dark', 'dark', 'faded'];
function buildFragment(r, i, centres) {
  const type = FRAG_TYPES[i % FRAG_TYPES.length], big = type === 'macro';
  const w = Math.round(r.range(big ? 260 : 90, big ? 420 : 260)), h = Math.round(type === 'micro' ? r.range(40, 110) : r.range(big ? 220 : 90, big ? 380 : 230));
  const c = r.pick(centres), x = c[0] + gauss(r, 230) - w / 2, y = c[1] + gauss(r, 200) - h / 2, u = clamp01((x + w / 2) / CANVAS_W);
  const img = fragmentImage(type, w, h, r), mask = fragmentMask(r, w, h);
  erodeMask(mask, clamp01(u * 0.75 - 0.1 + r.range(-0.1, 0.15)) * 0.6, r);
  img.mask(mask);
  return { img, x, y, rot: gauss(r, 4 + 10 * u), blend: type === 'faded' ? 'multiply' : 'normal', op: type === 'faded' ? 0.85 : 1, layer: type === 'faded' ? 0.4 : r.range(1, 2), landed: false };
}

function fragmentImage(type, w, h, r) {
  const seed = r.int(400), pal = r.int(PALETTES.length), stock = r.pick(['do', 'news', 'card', 'kraft']);
  if (type === 'macro') {                        // a single tile enlarged far beyond the crop
    const T = Math.round(Math.max(w, h) * r.range(1.4, 2.4)), g = makeG(w, h), tile = makeTile(T, seed + GEN_SEED, pal);
    g.image(tile, -r.range(0, T - w), -r.range(0, T - h));
    const out = printOn(g, stock, r.int(1e6), 0, r.chance(0.6) ? { photo: true, grain: 0.45, blur: r.range(0.1, 0.5) } : randomLook(r));
    g.remove();
    return out;
  }
  const ts = type === 'micro' ? Math.round(r.range(26, 46)) : Math.round(r.range(50, 110));
  const f = field(w, h, ts, [seed, seed + 1, seed + 2], type === 'dark' ? r.pick([3, 7]) : pal, r.chance(0.3) ? 45 : 0);
  const look = type === 'dark' ? { dens: 1.8, photo: true, grain: 0.6, blur: r.range(0, 0.3) } : type === 'faded' ? { dens: 0.6, fade: 0.5, grain: 0.1 } : { dens: 1.3, grain: 0.3, mis: 1.5 };
  const out = printOn(f, type === 'dark' ? 'news' : stock, r.int(1e6), look.fade || 0, look);
  f.remove();
  return out;
}

function fragmentMask(r, w, h) {                 // irregular polygon crop with rough scissor edges
  const m = makeG(w, h), n = 4 + r.int(3), pts = [];
  loopFor(0, (k) => k < n, (k) => k + 1, (k) => {
    const a = k / n * TWO_PI + r.range(-0.3, 0.3);
    pts.push([w / 2 + Math.cos(a) * w * r.range(0.5, 0.75), h / 2 + Math.sin(a) * h * r.range(0.5, 0.75)]);
  });
  m.noStroke(); m.fill(255); drawPoly(m, pts);
  m.erase(); loopFor(0, (k) => k < 6, (k) => k + 1, (k) => { m.circle(r.range(0, w), r.chance(0.5) ? 0 : h, r.range(3, 10)); }); m.noErase();  // nicks in the cut
  const img = m.get(); m.remove();
  return img;
}

// Draw a panel dropping into place (k: 0..1). pg is a p5.Graphics, or window for the main canvas.
function drawPanel(pg, p, k) {
  const e = easeOut(k), ctx = pg.drawingContext;
  pg.push();
  pg.translate(p.x + p.img.width / 2, p.y + p.img.height / 2 - (1 - e) * 30);
  pg.rotate(radians(p.rot)); pg.scale(1 + (1 - e) * 0.05);
  ctx.globalAlpha = e * p.op;
  pg.imageMode(CENTER);
  if (p.echo) {                                   // the ghost impressions sit under the print
    pg.blendMode(MULTIPLY);
    for (const ec of p.echo) { ctx.globalAlpha = e * ec.op; pg.push(); pg.translate(ec.dx, ec.dy); pg.rotate(radians(ec.rot)); pg.image(p.img, 0, 0); pg.pop(); }
    pg.blendMode(BLEND); ctx.globalAlpha = e * p.op;
  }
  if (p.blend === 'multiply') { pg.blendMode(MULTIPLY); } else { setShadow(ctx, 0.38 * e); }
  pg.image(p.img, 0, 0);
  pg.pop(); pg.blendMode(BLEND);
}

// Panels land one by one; landed panels are baked into the base layer (cheap to redraw).
function updatePanels(sc, t) {
  for (const p of sc.panels) {
    if (p.landed || t < p.start) { continue; }
    const k = (t - p.start) / PANEL_DUR;
    // On the landing frame the page was already drawn this frame, so draw the panel once more on
    // screen as well as baking it in; otherwise it vanishes for one frame (the flash).
    if (k >= 1) { drawPanel(sc.top, p, 1); drawPanel(window, p, 1); p.landed = true; } else { drawPanel(window, p, k); }
  }
}

// ---------- overlay: print grain, fold lines, torn corner ----------
// Grain is uneven: light over most of the page, heavy black grain in a few patches.
// Overlay, composited per pixel: crinkled-paper shading (light from the upper left on a ridged
// height map), photocopy grain, and a soft rose-white haze that lifts the blacks in places.
function grainLayer(g, r) {
  const data = overlayGrain(r, g.width, g.height);
  g.drawingContext.putImageData(new ImageData(data, g.width, g.height), 0, 0);
  dust(g, r);
}

// The grain itself, as plain numbers (no canvas), so it can also be worked out in a background
// thread while the page is painted.
function overlayGrain(r, w, h) {
  const mott = noiseField(w, h, 160, r), fine = noiseField(w, h, 6, r), haze = noiseField(w, h, 300, r);
  const c1 = noiseField(w, h, 16, r), c2 = noiseField(w, h, 55, r), hgt = new Float32Array(w * h), px = new Uint8ClampedArray(w * h * 4);
  repeat(w * h, (i) => { hgt[i] = c2[i] + 0.35 * c1[i]; });
  const grainPixel = (i) => {
    const x = i % w, inside = x > 0 && x < w - 1 && i >= w && i < w * h - w;
    const sh = inside ? (hgt[i - 1] - hgt[i + 1]) + (hgt[i - w] - hgt[i + w]) * 0.8 : 0;
    const m = mott[i] * 0.65 + fine[i] * 0.35, dark = r.next() < 0.5;
    const v1 = sh > 0 ? 255 : 30, a1 = clamp01(Math.abs(sh) * 6) * 0.1;                               // crinkle shading
    const v2 = dark ? 30 : 255, a2 = (r.next() * 10 + (dark ? clamp01(m - 0.45) * 46 : 0)) / 255;       // grain
    let R = 0, A = 0;
    const o1 = a1 + A * (1 - a1);
    if (o1 > 0) { R = (v1 * a1 + R * A * (1 - a1)) / o1; A = o1; }
    const o2 = a2 + A * (1 - a2);
    if (o2 > 0) { R = (v2 * a2 + R * A * (1 - a2)) / o2; A = o2; }
    const hz = clamp01((haze[i] - 0.45) * 2.2) * 0.07, ao = hz + A * (1 - hz), j = i * 4;
    px[j] = ao > 0 ? (238 * hz + R * A * (1 - hz)) / ao : 0;
    px[j + 1] = ao > 0 ? (226 * hz + R * A * (1 - hz)) / ao : 0;
    px[j + 2] = ao > 0 ? (218 * hz + R * A * (1 - hz)) / ao : 0;
    px[j + 3] = ao * 255;
  };
  repeat(h, (y) => each4(w, (x) => grainPixel(y * w + x)));   // row by row
  return px;
}

// ---------- the overlay is made in a background thread (Web Worker) ----------
// Its grain (2 million pixels of noise) does not depend on anything else, so it is worked out on
// another core while the page and tiles are painted, with its own random stream. The worker is
// built from the same functions as above, so the result is identical to making it here; if
// workers are not available (or one fails) the overlay is simply made here instead.
const OVERLAY_FNS = [Rng, clamp01, smoothFade, repeat, ixs, each4, noiseField, noiseRow, overlayGrain];
const WORKER_HEAD = 'self.loopProtect = { protect: () => false };\nconst IDX = new Int32Array(4096).map((_, i) => i);\nconst TWO_PI = Math.PI * 2;\n';
// A worker made from some of the sketch's own functions; `run` names the one that makes the pixels.
function makeWorker(fns, run, extra) {
  try {
    if (typeof Worker === 'undefined') { return 'failed'; }
    const src = WORKER_HEAD + (extra || '') + fns.map((f) => f.toString()).join('\n') +
      '\nself.onmessage = (e) => { const r = new Rng(e.data.seed); const px = ' + run + '(r, e.data.w, e.data.h);' +
      ' self.postMessage({ id: e.data.id, px, state: r.s }, [px.buffer]); };';
    const wk = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    wk.jobs = new Map();
    wk.onmessage = (e) => { const job = wk.jobs.get(e.data.id); if (job) { Object.assign(job, { data: e.data.px, state: e.data.state }); wk.jobs.delete(e.data.id); } };
    wk.onerror = () => { wk.jobs.forEach((job) => { job.sent = false; }); wk.failed = true; };
    return wk;
  } catch (err) { return 'failed'; }
}
let overlayWorker = null, workerJobId = 0;
function sendJob(wk, seed) {
  const job = { id: ++workerJobId, seed, data: null, state: 0, t0: performance.now() };
  try {
    if (wk && wk !== 'failed' && !wk.failed) { wk.jobs.set(job.id, job); wk.postMessage({ id: job.id, seed, w: CANVAS_W, h: CANVAS_H }); job.sent = true; }
  } catch (err) { job.sent = false; }
  return job;
}
function startOverlay(seed) {
  if (!overlayWorker) { overlayWorker = makeWorker(OVERLAY_FNS, 'overlayGrain'); }
  return sendJob(overlayWorker, seed);
}
// Called each frame until the overlay exists: true once it is ready to draw.
function overlayReady(sc) {
  if (sc.overlay) { return true; }
  const job = sc.ovJob, waited = performance.now() - job.t0;
  if (!job.data && job.sent && waited < 2500) { return false; }   // still being made
  const g = makeG(CANVAS_W, CANVAS_H), r = new Rng(job.seed);
  if (job.data) {                                  // from the worker: same grain, continue its random stream
    g.drawingContext.putImageData(new ImageData(job.data, CANVAS_W, CANVAS_H), 0, 0);
    r.s = job.state; dust(g, r);
  } else { grainLayer(g, r); }                     // no worker: make it here
  folds(g, r); creases(g, r);
  sc.overlay = g;
  return true;
}


function dust(g, r) {                          // soft photocopier dust: small grey flecks and hairs
  g.noStroke();
  loopFor(0, (k) => k < 260, (k) => k + 1, (k) => {
    const x = r.range(0, g.width), y = r.range(0, g.height), d = r.range(1, 3.5);
    g.fill(40, 36, 34, r.range(40, 120)); g.ellipse(x, y, d * r.range(0.6, 1.6), d);
  });
  loopFor(0, (k) => k < 18, (k) => k + 1, (k) => {
    const x = r.range(0, g.width), y = r.range(0, g.height), a = r.range(0, TWO_PI), L = r.range(6, 22);
    g.stroke(40, 36, 34, 90); g.strokeWeight(0.8); g.noFill();
    g.bezier(x, y, x + Math.cos(a) * L * 0.4 + r.range(-4, 4), y + Math.sin(a) * L * 0.4, x + Math.cos(a) * L * 0.7, y + Math.sin(a) * L * 0.7 + r.range(-4, 4), x + Math.cos(a) * L, y + Math.sin(a) * L);
    g.noStroke();
  });
}

function creases(g, r) {                            // a few soft diagonal creases
  g.noFill();
  loopFor(0, (c) => c < 2, (c) => c + 1, (c) => {
    const x0 = r.range(0, g.width), y0 = 0, x1 = x0 + r.range(-500, 500), pts = [];
    loopFor(0, (t) => t <= 1, (t) => t + (0.02), (t) => { pts.push([x0 + (x1 - x0) * t + r.range(-1, 1), y0 + g.height * t]); });
    g.strokeWeight(1.5); g.stroke(70, 50, 30, 50); g.beginShape(); for (const [x, y] of pts) { g.vertex(x, y); } g.endShape();
    g.stroke(255, 246, 228, 60); g.beginShape(); for (const [x, y] of pts) { g.vertex(x + 1.5, y); } g.endShape();
  });
}

// ---------- black ink weight: blots, smudges, stains (baked onto the page later) ----------
function buildInkMarks(r) {
  const g = makeG(CANVAS_W, CANVAS_H);
  const spot = () => [(0.4 + 0.6 * Math.sqrt(r.next())) * CANVAS_W, r.range(0, CANVAS_H)];   // towards the kitchen only
  loopFor(0, (i) => i < 2 + r.int(3), (i) => i + 1, (i) => { const [x, y] = spot(); inkBlot(g, r, x, y, r.range(10, i < 2 ? 34 : 18)); });
  loopFor(0, (i) => i < 4, (i) => i + 1, (i) => { const [x, y] = spot(); smudge(g, r, x, y); });
  loopFor(0, (i) => i < 2, (i) => i + 1, (i) => { stainRing(g, r, r.range(0, CANVAS_W), r.range(0, CANVAS_H), r.range(30, 80)); });
  return g;
}

function inkBlot(g, r, cx, cy, rad) {              // soft oval ink smear, like a smudged marker blot
  g.noStroke();
  const ang = r.range(-0.6, 0.6), w = rad * r.range(1.4, 2.2), h = rad * r.range(0.6, 0.9);
  loopFor(0, (k) => k < 7, (k) => k + 1, (k) => {
    g.push(); g.translate(cx + r.range(-3, 3), cy + r.range(-2, 2)); g.rotate(ang);
    g.fill(20, 16, 14, 34); g.ellipse(0, 0, w * (1 - k * 0.06), h * (1 - k * 0.06)); g.pop();
  });
}

function smudge(g, r, cx, cy) {                     // soft grey thumb-smudge of wet ink
  g.noStroke();
  loopFor(0, (k) => k < 18, (k) => k + 1, (k) => { g.fill(20, 16, 14, 10); g.ellipse(cx + r.range(-14, 14), cy + r.range(-10, 10), r.range(30, 70), r.range(20, 45)); });
}

function drawInkMarks(sc, t) {                       // marks appear with the brushwork (after the cracking), then are baked in
  if (sc.inkBaked) { return; }
  const k = clamp01((t - sc.timeline.paint) / 20);
  if (k <= 0) { return; }
  if (k >= 1) { sc.top.image(sc.ink, 0, 0); image(sc.ink, 0, 0); sc.inkBaked = true; return; }
  push(); drawingContext.globalAlpha = k; image(sc.ink, 0, 0); pop();
}

function folds(g, r) {
  for (const [horiz, pos] of [[true, CANVAS_H * 0.52], [false, CANVAS_W * 0.5]]) {
    const pts = [];
    let o = pos;
    loopFor(0, (t) => t < (horiz ? CANVAS_W : CANVAS_H), (t) => t + (8), (t) => { o += r.range(-0.6, 0.6); pts.push(horiz ? [t, o] : [o, t]); });
    g.noFill(); g.strokeWeight(2);
    g.stroke(120, 80, 60, 70); g.beginShape(); for (const [x, y] of pts) { g.vertex(x, y); } g.endShape();
    g.stroke(255, 240, 225, 60); g.beginShape(); for (const [x, y] of pts) { g.vertex(x + (horiz ? 0 : 2), y + (horiz ? 2 : 0)); } g.endShape();
  }
}

// A gentle warm/red grade over everything.
function finalGrade() {
  noStroke();
  blendMode(BLEND); fill(scene.grade[0], scene.grade[1], scene.grade[2], 7); rect(0, 0, width, height);   // a faint warm haze in the version's paper colour
}

// ================================================================
// tile designs, element by element
// ================================================================
/* Each floor tile is built from separate elements (petals, scrolls, coins, rosettes, border
 * segments) in 8 symmetric copies, so it can lose them one at a time as it wears:
 * the central flower goes first, then single petals and ornaments, the borders last.
 * GPL-3.0, see LICENSE. */

const UNIT_KINDS = ['sen', 'cuc', 'hoathi', 'tien', 'hoivan', 'may'];

function setInkUnit(style, P) {                    // stroke sizes in unit space (tile = 1)
  INK = { style, line: P.ln, px: 0.006 };
}

// Ornament parts per design: [role, onAxis, draw]. onAxis parts sit on a mirror line (4 copies, not 8).
function unitParts(kind, P) {
  const w = 0.013, [dx, dy] = polarXY(0.25, DIAG), [ex, ey] = polarXY(0.33, DIAG), u = 0.16, x0 = -0.45;
  const table = {
    sen: [['motif', true, (g) => cloud(g, dx, dy, DIAG, 0.32, P.m, P.g, w)],
      ['edge', true, (g) => { ink(g, P.s2); g.arc(0, -0.5, 0.2, 0.2, 0, Math.PI, PIE); }]],
    cuc: [['motif', true, (g) => bamboo(g, dx, dy, DIAG, 0.22, P.s2)],
      ['corner', true, (g) => coin(g, -0.5, -0.5, 0.15, P.m, P.g)],
      ['edge', true, (g) => { ink(g, P.s2); g.arc(0, -0.5, 0.18, 0.18, 0, Math.PI, PIE); }]],
    hoathi: [['border', false, (g) => { inkStroke(g, P.m, w * 2); g.arc(0, -0.17, 0.42, 0.42, Math.PI, Math.PI * 1.5); }],
      ['motif', true, (g) => cloud(g, ex, ey, DIAG, 0.2, P.s2, P.g, w * 0.8)],
      ['corner', true, (g) => { ink(g, P.m); g.arc(-0.5, -0.5, 0.24, 0.24, 0, HALF_PI, PIE); }]],
    tien: [['edge', true, (g) => coin(g, 0, -0.5, 0.17, P.m, P.g)],
      ['motif', true, (g) => { ink(g, P.s2); petal(g, DIAG, 0.2, 0.48, 0.06, 0.7); }]],
    hoivan: [['border', false, (g) => keyFret(g, x0, x0, u, P.m, w * 1.6)],
      ['border', false, (g) => { keyFret(g, x0 + u * 1.15, x0, u * 0.6, P.m, w * 1.3); g.line(x0 + u, x0, 0, x0); }],
      ['motif', true, (g) => cloud(g, dx * 0.96, dy * 0.96, DIAG, 0.16, P.s2, P.g, w * 0.7)]],
    may: [['motif', true, (g) => cloud(g, 0, -0.12, -HALF_PI, 0.36, P.m, P.g, w)],
      ['corner', true, (g) => { ink(g, P.s2); g.circle(-0.5, -0.5, 0.3); ink(g, P.m); g.circle(-0.5, -0.5, 0.12); }]],
  };
  return table[kind];
}

function unitFrame(P) {                            // double border in half-edge segments
  const b = 0.035 - 0.5, b2 = 0.066 - 0.5;
  return [['border', false, (g) => { inkStroke(g, P.m, 0.01); g.line(b, b, 0, b); }],
    ['border', false, (g) => { inkStroke(g, P.s2, 0.008); g.line(b2, b2, 0, b2); }]];
}

function unitCentre(kind, P, r) {                  // every centre petal is its own element
  const R = r.range(0.17, 0.23), out = [];
  if (kind === 'tien') {
    loopFor(0, (k) => k < 8, (k) => k + 1, (k) => { out.push(['centre', (g) => { ink(g, P.s2); petal(g, k * Math.PI / 4 + Math.PI / 8, R * 0.95, R * 1.4, R * 0.12, 0.7); }]); });
    out.push(['core', (g) => coin(g, 0, 0, R * 0.9, P.m, P.g)]);
  } else if (kind === 'cuc' || kind === 'may') {
    const n = r.pick([16, 20, 24]);
    loopFor(0, (k) => k < n, (k) => k + 1, (k) => { out.push(['centre', (g) => unitChrysPetal(g, k * TWO_PI / n, R, n, P)]); });
    out.push(['core', (g) => { ink(g, P.m); g.circle(0, 0, R * 0.4); ink(g, P.g); g.circle(0, 0, R * 0.2); }]);
  } else {
    loopFor(0, (k) => k < 8, (k) => k + 1, (k) => { out.push(['centre', (g) => unitLotusPetal(g, k * Math.PI / 4 + Math.PI / 8, R, P)]); });
    out.push(['core', (g) => unitPod(g, R * 0.24, P)]);
  }
  return out;
}

function unitChrysPetal(g, a, R, n, P) {
  ink(g, P.m); petal(g, a, R * 0.2, R, R * 0.07, 0.5);
  ink(g, P.s2); petal(g, a + Math.PI / n, R * 0.15, R * 0.66, R * 0.05, 0.5);
}

function unitLotusPetal(g, a, R, P) {
  ink(g, P.m); petal(g, a, R * 0.25, R, R * 0.32, 0.6);
  ink(g, P.g); petal(g, a, R * 0.4, R * 0.86, R * 0.06, 0.8);
}

function unitPod(g, pr, P) {
  ink(g, P.m); g.circle(0, 0, pr * 2);
  ink(g, P.g); g.circle(0, 0, pr * 1.6);
  ink(g, P.m);
  loopFor(0, (k) => k < 7, (k) => k + 1, (k) => { const [x, y] = k ? polarXY(pr * 0.48, k * Math.PI / 3) : [0, 0]; g.circle(x, y, pr * 0.28); });
}

// Floor tiles: some borders, corners and stray ornaments outlast even full damage, so remnants stay readable.
const FLOOR_LIFE = { core: [0.05, 0.4], centre: [0.1, 0.85], motif: [0.25, 1.15], edge: [0.3, 1.25], corner: [0.3, 1.25], border: [0.4, 1.35] };

function applyCopy(g, k) {
  if (k < 0) { return; }
  g.rotate(Math.floor(k / 2) * HALF_PI);
  if (k % 2) { g.applyMatrix(0, 1, 1, 0, 0, 0); }      // mirror across the diagonal
}

// ================================================================
// floor: the painted gạch bông floor, worn away from the door to the kitchen
// ================================================================
/* The floor is a collection of physical pieces (see buildFloor): a broken slab of floor by the
 * door, then clusters of loose slabs, single tiles, shards and a huge ornament fragment.
 * Every tile is painted by hand (PaintPen) and every piece is painted onto its own paper
 * (piecePixel) at three stages of wear (FLOOR_STAGES). How a tile wears is split into separate
 * properties with their own curves (cellProps): motifs lost, cracks, drift, shards breaking
 * away, peeling, repairs and ink build-up. Damage grows from left (front door: whole, readable
 * tiles) to right (kitchen: fragments, stains, erased motifs), with organic noise so there are
 * no hard bands. During the animation each piece cross-fades to its next stage, the most
 * damaged first. GPL-3.0, see LICENSE. */

// Aged pigments: dusty rose, antique pink, faded blush, muted terracotta, warm peach-beige,
// antique olive, grey-green, warm taupe, charcoal brown, on warm ivory and aged cream.
const DUSTYROSE = [190, 140, 132], BLUSH = [214, 180, 168], ANTIQUEPINK = [184, 124, 120], PEACH = [222, 196, 172];
const TERRACOTTA = [176, 104, 80], SOFTMAUVE = [160, 128, 130], PINKIVORY = [238, 226, 206], CHARGREY = [78, 64, 56];
const AOLIVE = [112, 112, 72], GREYGREEN = [120, 126, 104], TAUPE = [176, 158, 140], CREAM = [236, 222, 200];
const PINKBEIGE = PEACH;
// [ground, main, second, line, accent]
const FLOOR_PALS = [
  [CREAM, AOLIVE, TERRACOTTA, CHARGREY, DUSTYROSE],
  [[232, 214, 196], ANTIQUEPINK, AOLIVE, [82, 66, 60], TERRACOTTA],
  [CREAM, [88, 72, 64], DUSTYROSE, [70, 58, 52], GREYGREEN],
  [[228, 206, 192], [150, 96, 90], [118, 120, 86], [80, 64, 58], BLUSH],
  [[236, 224, 204], GREYGREEN, TERRACOTTA, [76, 66, 58], DUSTYROSE],
  [PEACH, [96, 80, 70], DUSTYROSE, [70, 58, 52], [140, 134, 96]],
  [CREAM, TERRACOTTA, GREYGREEN, [80, 64, 58], ANTIQUEPINK],
  [[230, 212, 200], ANTIQUEPINK, [88, 72, 64], [74, 62, 56], [150, 150, 120]],
];
// tones of the old plaster skin between and under the tiles
const PLASTER_TONES = [[222, 204, 180], [212, 184, 160], [204, 178, 162], [216, 194, 176], DUSTYROSE, [204, 166, 154], [176, 116, 94], [140, 140, 116], [130, 124, 88], TAUPE, [160, 140, 122], [214, 190, 166]];
const FLOOR_STAGES = [0.12, 0.6, 1];               // how much of each tile's full damage shows at each stage

// Extra ornament layers so the designs read as intricate cement tiles.
function floorExtras(r, P) {
  const out = [], q = -5 * Math.PI / 8;            // the middle of the base octant
  if (r.chance(0.6)) {                             // quarter rosettes: whole flowers form where four tiles meet
    out.push(['corner', true, (g) => { ink(g, P.m); repeat(4, (k) => petal(g, (k + 0.5) * Math.PI / 8, 0.03, 0.19, 0.045, 0.7, -0.5, -0.5)); ink(g, P.ac); g.arc(-0.5, -0.5, 0.13, 0.13, 0, HALF_PI, PIE); }]);
  }
  if (r.chance(0.65)) { out.push(['motif', false, (g) => { ink(g, P.ac); petal(g, q, 0.24, 0.42, 0.055, 0.6); }]); }                       // leaves around the flower
  if (r.chance(0.6)) { out.push(['motif', false, (g) => { const [x, y] = polarXY(0.33, q - 0.12); ink(g, P.s2); g.circle(x, y, 0.035); }]); }   // ring of accent dots
  if (r.chance(0.45)) { out.push(['border', false, (g) => { inkStroke(g, P.ln, 0.008); g.line(-0.38, -0.38, 0, -0.38); }]); }            // inner square band
  if (r.chance(0.5)) { out.push(['edge', true, (g) => { ink(g, P.s2); g.arc(0, -0.5, 0.12, 0.12, 0, Math.PI, PIE); ink(g, P.m); g.arc(0, -0.5, 0.05, 0.05, 0, Math.PI, PIE); }]); }
  return out;
}

let designCount = 0;                               // gives each floor design its own id (for shared prints)
function buildFloorDesign(r, palIdx) {
  const p = FLOOR_PALS[palIdx], P = { g: p[0], m: p[1], s2: p[2], ln: p[3], ac: p[4] };
  const kind = r.pick(UNIT_KINDS), parts = unitParts(kind, P).concat(r.chance(0.6) ? unitFrame(P) : [], floorExtras(r, P));
  const els = [];
  loopFor(0, (k) => k < 8, (k) => k + 1, (k) => {
    for (const [role, onAxis, fn] of parts) { if (!(onAxis && k % 2)) { els.push({ role, k, fn }); } }
  });
  if (r.chance(0.6)) {                             // a second ring of petals behind the centre flower
    const n = r.pick([8, 12, 16]), R = r.range(0.27, 0.33);
    loopFor(0, (k) => k < n, (k) => k + 1, (k) => { els.push({ role: 'centre', k: -1, fn: (g) => { ink(g, P.s2); petal(g, (k + 0.5) * TWO_PI / n, R * 0.5, R, R * 0.13, 0.6); } }); });
  }
  for (const [role, fn] of unitCentre(kind, P, r)) { els.push({ role, k: -1, fn }); }
  return { P, els, style: r.pick(['solid', 'solid', 'solid', 'outlined']), id: ++designCount };
}

// A light stand-in for a p5.Graphics that a tile is painted into: a bare canvas with the same
// default state and the same transform calls (p5 forwards these straight to the canvas), so the
// result is identical, but it is much quicker to make than a full p5.Graphics for every tile.
class TileCanvas {
  constructor(w, h) {
    this.width = w; this.height = h;
    this.canvas = scratchCanvas(w, h); this.drawingContext = this.canvas.getContext('2d', { willReadFrequently: true });   // kept in main memory: read back without waiting for the GPU
    const ctx = this.drawingContext;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#000000'; ctx.lineCap = 'round'; ctx.font = 'normal 12px sans-serif';   // p5's defaults
  }
  clear() { const ctx = this.drawingContext; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.width, this.height); ctx.restore(); }
  push() { this.drawingContext.save(); }
  pop() { this.drawingContext.restore(); }
  translate(x, y) { this.drawingContext.translate(x, y); }
  rotate(a) { this.drawingContext.rotate(a); }
  scale(x, y) { this.drawingContext.scale(x, y === undefined ? x : y); }
  applyMatrix(a, b, c, d, e, f) { this.drawingContext.transform(a, b, c, d, e, f); }
  image(img, x, y) { const c = img.canvas || img.elt, w = img.width, h = img.height; this.drawingContext.drawImage(c, 0, 0, w, h, x, y, w, h); }   // as p5's image(img, x, y)
  remove() { this.canvas.width = 0; }
}

// ---------- the paint pen: draws the same motif code by hand ----------
/* Stands in for a p5.Graphics while a tile's motifs are drawn. Shapes are collected as point
 * lists and repainted: each shape is nudged out of symmetry (its own small stretch and twist),
 * laid down in 2-3 translucent passes whose edges wobble differently, gets a darker wet edge
 * where pigment pools, and larger shapes get directional brush hairs inside. Outlines are
 * broken into short runs of varying width with gaps. Transforms pass straight through. */
class PaintPen {
  constructor(g) { this.g = g; this.ctx = g.drawingContext; this.r = new Rng(1); this.f = null; this.s = null; this.sw = 0.01; this.rm = 'corner'; this.pts = []; }
  fill(c) { this.f = c; }
  noFill() { this.f = null; }
  stroke(c) { this.s = c; }
  noStroke() { this.s = null; }
  strokeWeight(w) { this.sw = w; }
  strokeCap() { }
  strokeJoin() { }
  rectMode(m) { this.rm = m; }
  push() { this.g.push(); }
  pop() { this.g.pop(); }
  translate(x, y) { this.g.translate(x, y); }
  rotate(a) { this.g.rotate(a); }
  scale(k) { this.g.scale(k); }
  applyMatrix(a, b, c, d, e, f) { this.g.applyMatrix(a, b, c, d, e, f); }
  beginShape() { this.pts = []; }
  vertex(x, y) { this.pts.push([x, y]); }
  endShape(mode) { this.shape(this.pts, mode === CLOSE); }
  circle(x, y, d) { this.ellipse(x, y, d, d); }
  ellipse(x, y, w, h) {
    const pts = [];
    loopFor(0, (k) => k < 16, (k) => k + 1, (k) => { const a = k / 16 * TWO_PI; pts.push([x + Math.cos(a) * w / 2, y + Math.sin(a) * h / 2]); });
    this.shape(pts, true);
  }
  arc(x, y, w, h, a0, a1, mode) {
    const pts = [];
    loopFor(0, (k) => k <= 12, (k) => k + 1, (k) => { const a = a0 + (a1 - a0) * k / 12; pts.push([x + Math.cos(a) * w / 2, y + Math.sin(a) * h / 2]); });
    if (mode === PIE) { pts.push([x, y]); }
    this.shape(pts, mode === PIE);
  }
  line(x1, y1, x2, y2) {
    const pts = [];
    loopFor(0, (k) => k <= 6, (k) => k + 1, (k) => { pts.push([x1 + (x2 - x1) * k / 6, y1 + (y2 - y1) * k / 6]); });
    this.strokePath(pts, false);
  }
  rect(x, y, w, h) {
    const x0 = this.rm === CENTER ? x - w / 2 : x, y0 = this.rm === CENTER ? y - h / 2 : y;
    this.shape([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], true);
  }
  shape(pts, closed) {
    if (this.f && pts.length > 2) { this.wash(pts); }
    if (this.s) { this.strokePath(pts, closed); }
  }
  wash(pts) {
    const r = this.r, ctx = this.ctx, n = pts.length, col = this.f.map((v) => v * r.range(0.93, 1.07));   // every motif mixed slightly differently
    let cx = 0, cy = 0, far = 0, fa = 0;
    pts.forEach(([x, y]) => { cx += x / n; cy += y / n; });
    pts.forEach(([x, y]) => { const d = Math.hypot(x - cx, y - cy); if (d > far) { far = d; fa = Math.atan2(y - cy, x - cx); } });
    const j = Math.max(0.003, far * 0.08), sx = 1 + r.range(-0.12, 0.12), sy = 1 + r.range(-0.12, 0.12), tw = r.range(-0.09, 0.09);
    const base = pts.map(([x, y]) => { const dx = (x - cx) * sx, dy = (y - cy) * sy; return [cx + dx * Math.cos(tw) - dy * Math.sin(tw), cy + dx * Math.sin(tw) + dy * Math.cos(tw)]; });
    const op = r.chance(0.1) ? r.range(0.22, 0.4) : r.range(0.7, 0.95), passes = r.chance(0.4) ? 3 : 2;
    repeat(passes, (p) => {
      const ox = r.range(-j, j) * 0.6, oy = r.range(-j, j) * 0.6, wob = randArr(r, 9);
      ctx.beginPath();
      base.forEach(([x, y], i) => { const k = (smooth1(wob, i / n * 7.9) - 0.5) * 2 * j, nx = x - cx, ny = y - cy, L = Math.hypot(nx, ny) || 1; ctx.lineTo(x + nx / L * k + ox, y + ny / L * k + oy); });
      ctx.closePath();
      ctx.fillStyle = rgba(col, op * (p ? 0.55 : 1)); ctx.fill();
    });
    ctx.strokeStyle = rgba(col.map((v) => v * 0.72), op * 0.4); ctx.lineWidth = Math.max(0.002, far * 0.045); ctx.stroke();   // pigment pools at the wet edge
    if (far > 0.03) { this.gouache(base, cx, cy, far, fa, col, op); this.hairs(cx, cy, far, fa, col, op); }
  }
  gouache(base, cx, cy, far, fa, col, op) {        // layered brush marks inside the shape: lighter and darker drags
    const r = this.r, ctx = this.ctx, nx = -Math.sin(fa), ny = Math.cos(fa);
    ctx.save(); ctx.beginPath(); base.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.clip();
    ctx.lineCap = 'round';
    repeat(5 + r.int(5), () => {
      const t = r.range(-1, 1) * far, a = fa + r.range(-0.25, 0.25), L = far * r.range(0.8, 1.6), ox = cx + nx * t, oy = cy + ny * t;
      ctx.beginPath(); ctx.moveTo(ox - Math.cos(a) * L, oy - Math.sin(a) * L); ctx.lineTo(ox + Math.cos(a) * L, oy + Math.sin(a) * L);
      ctx.strokeStyle = rgba(col.map((v) => v * (r.chance(0.5) ? r.range(0.75, 0.9) : r.range(1.08, 1.2))), op * r.range(0.12, 0.3));
      ctx.lineWidth = far * r.range(0.08, 0.25); ctx.stroke();
    });
    ctx.restore();
  }
  hairs(cx, cy, far, fa, col, op) {                // directional brush marks inside larger shapes
    const r = this.r, ctx = this.ctx, tone = col.map((v) => v * (r.chance(0.5) ? 0.7 : 1.15));
    ctx.lineCap = 'round';
    repeat(2 + r.int(4), () => {
      const t = r.range(-0.3, 0.3) * far, a = fa + r.range(-0.15, 0.15), nx = -Math.sin(fa) * t, ny = Math.cos(fa) * t, L = far * r.range(0.4, 0.75);
      ctx.beginPath(); ctx.moveTo(cx + nx - Math.cos(a) * L, cy + ny - Math.sin(a) * L);
      ctx.quadraticCurveTo(cx + nx + r.range(-1, 1) * far * 0.15, cy + ny + r.range(-1, 1) * far * 0.15, cx + nx + Math.cos(a) * L, cy + ny + Math.sin(a) * L);
      ctx.strokeStyle = rgba(tone, op * 0.4); ctx.lineWidth = far * r.range(0.04, 0.1); ctx.stroke();
    });
  }
  strokePath(pts, closed) {                         // broken, uneven outline
    const r = this.r, ctx = this.ctx, P = closed ? pts.concat([pts[0]]) : pts, jw = this.sw * 0.4;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let i = 0;
    loopWhile(() => (i < P.length - 1), () => {
      const run = 2 + r.int(5);
      if (r.chance(0.14)) { i += 1 + r.int(2); return; }
      ctx.beginPath(); ctx.moveTo(P[i][0] + r.range(-jw, jw), P[i][1] + r.range(-jw, jw));
      loopFor(1, (k) => k <= run && i + k < P.length, (k) => k + 1, (k) => { ctx.lineTo(P[i + k][0] + r.range(-jw, jw), P[i + k][1] + r.range(-jw, jw)); });
      ctx.strokeStyle = rgba(this.s, r.range(0.3, 0.65)); ctx.lineWidth = this.sw * r.range(0.5, 1.2); ctx.stroke();   // soft, broken outlines
      i += run;
    });
  }
}

// Paint one tile: an uneven ground wash, then every surviving element with the pen. Each element
// has its own random seed, so it is painted identically at every stage of wear.
function renderFloorTile(g, design, sz, alive, seed) {
  tileSteps(g, design, sz, alive, seed).forEach((fn) => fn());
}

// The same painting as separate steps (ground, then each ornament, then the edge), so a big tile can
// be painted a little at a time between frames. Each step sets up the tile's frame itself.
function tileSteps(g, design, sz, alive, seed) {
  const P = design.P, pen = new PaintPen(g), ctx = g.drawingContext, st = {};
  const frame = () => { g.push(); g.scale(sz); g.translate(0.5, 0.5); setInkUnit(design.style, P); ctx.fillStyle = st.fill; };
  const steps = [() => {
    const r = new Rng(seed);
    g.clear(); g.push(); g.scale(sz);
    ctx.fillStyle = rgba(P.g, 0.78); ctx.fillRect(0, 0, 1, 1);
    repeat(3, () => { ctx.beginPath(); deformPoly([[r.range(-0.2, 0.5), r.range(-0.2, 0.5)], [r.range(0.5, 1.2), r.range(-0.2, 0.5)], [r.range(0.5, 1.2), r.range(0.5, 1.2)], [r.range(-0.2, 0.5), r.range(0.5, 1.2)]], r, 3, 0.15).forEach(([x, y]) => ctx.lineTo(x, y)); ctx.fillStyle = rgba(P.g.map((v) => v * r.range(0.86, 0.97)), 0.25); ctx.fill(); });
    st.fill = ctx.fillStyle;
    g.pop();
  }];
  design.els.forEach((e, i) => { if (alive[i]) { steps.push(() => { frame(); pen.r = new Rng(seed * 31 + i * 7919); pen.push(); applyCopy(pen, e.k); e.fn(pen); pen.pop(); g.pop(); }); } });
  steps.push(() => {
    frame();
    pen.r = new Rng(seed + 5); pen.s = mixTo(P.ln, P.g, 0.45); pen.sw = 0.005;                                   // the tile's edge, hand-drawn
    pen.strokePath([[-0.5, -0.5], [-0.17, -0.5], [0.17, -0.5], [0.5, -0.5], [0.5, -0.17], [0.5, 0.17], [0.5, 0.5], [0.17, 0.5], [-0.17, 0.5], [-0.5, 0.5], [-0.5, 0.17], [-0.5, -0.17]], true);
    g.pop();
  });
  return steps;
}

// ---------- layout and wear ----------
// Damage 0..1 across the page: none in the left ~30 %, rising steadily through the middle, full on the right.
// ================================================================
// house types: composition, light and kinds of wear
// ================================================================
// The recipe has its own random stream, so a 'full' house is painted exactly as before.
function pickHouse(seed) {
  const r = new Rng(seed * 13 + 7), F = HOUSE_FORCE || {}, W = CANVAS_W, H = CANVAS_H;
  const comp = F.comp || r.pick(HOUSE_COMPS), light = F.light || r.pick(HOUSE_LIGHTS);
  let wear = F.wear;
  if (!wear) {                                     // one or both kinds of wear
    const a = r.pick(HOUSE_WEARS);
    wear = [a];
    if (r.chance(0.4)) { wear.push(r.pick(HOUSE_WEARS.filter((k) => k !== a))); }
  }
  const h = { comp, light, wear, ang: r.range(-0.48, -0.3), cx: W * r.range(0.46, 0.54), cy: H * r.range(0.46, 0.56), bandW: r.range(480, 600),
    sx: W + r.range(-70, 10), sy: H + r.range(-70, 10), fy: H * r.range(0.3, 0.7) };
  h.dmax = Math.hypot(h.sx, h.sy);
  // u: 0 at the door, 1 where the work is. It drives the damage, and the laying order.
  h.u = comp === 'stove' ? (x, y) => clamp01(1 - Math.hypot(x - h.sx, y - h.sy) / (h.dmax * 0.85)) : (x) => x / W;
  h.focus = comp === 'stove' ? [h.sx, h.sy] : comp === 'corridor' ? [h.cx + Math.cos(h.ang) * W * 0.42, h.cy + Math.sin(h.ang) * W * 0.42] : [W * 0.86, h.fy];
  return h;
}

// Corridor: one strip of tiles laid edge to edge (patterned field, border rows along its edges),
// a few broken pieces thrown off into the dark towards the kitchen end.
function corridorFloor(r, sc, designs) {
  const h = sc.house, ts = Math.round(r.range(108, 128)), rows = Math.max(2, Math.round(h.bandW / ts)), cols = Math.ceil((Math.hypot(CANVAS_W, CANVAS_H) + 2 * ts) / ts);
  const slab = { x: h.cx, y: h.cy, rot: h.ang }, hw = cols * ts / 2, hh = rows * ts / 2, seedB = r.int(1e6), bw = 2 + r.int(2), out = [];
  h.bandW = rows * ts;
  repeat(rows, (row) => repeat(cols, (c) => {
    const lx = -hw + c * ts + ts / 2, ly = -hh + row * ts + ts / 2, [wx, wy] = toWorld(slab, lx, ly);
    if (wx < -ts || wx > CANVAS_W + ts || wy < -ts || wy > CANVAS_H + ts) { return; }
    if (h.u(wx, wy) > 0.82 && r.chance(0.22)) { return; }                       // gaps at the kitchen end
    const edge = row === 0 || row === rows - 1, d = edge ? designs[3] : designs[Math.floor(hash01(Math.floor(c / bw) * 31 + row * 977, seedB) * 3)];
    const p = { kind: 'door', x: wx, y: wy, rot: slab.rot, tiles: [], op: 1, layer: r.range(0, 0.01), pad: 22 };
    addTile(r, sc, p, d, -ts / 2, -ts / 2, ts);
    p.outline = [[-ts / 2, -ts / 2], [ts / 2, -ts / 2], [ts / 2, ts / 2], [-ts / 2, ts / 2]];
    out.push(p);
  }));
  repeat(9 + r.int(5), () => {
    const [x, y] = toWorld(slab, r.range(0.1, 0.55) * hw, (r.chance(0.5) ? 1 : -1) * (h.bandW / 2 + r.range(40, 220)));
    if (x > 0 && x < CANVAS_W && y > 0 && y < CANVAS_H) { out.push(loosePiece(r, sc, designs, x, y)); }
  });
  return out;
}

// Stove: tiles laid in rings around a stove just off the bottom-right corner (a quarter in view),
// bands of design alternating ring by ring.
function stoveFloor(r, sc, designs) {
  const h = sc.house, ts = Math.round(r.range(132, 150)), ringStep = ts + 3, r0 = ts * 1.1, out = [];
  repeat(Math.ceil((h.dmax - r0) / ringStep) + 2, (k) => {
    const rad = r0 + k * ringStep, n = Math.max(4, Math.round(TWO_PI * rad / ringStep)), d = k % 4 === 3 ? designs[3] : designs[k % 2], a0 = r.range(0, TWO_PI);
    repeat(n, (j) => {
      const a = a0 + j / n * TWO_PI, wx = h.sx + Math.cos(a) * rad, wy = h.sy + Math.sin(a) * rad;
      if (wx < -ts * 0.6 || wx > CANVAS_W + ts * 0.6 || wy < -ts * 0.6 || wy > CANVAS_H + ts * 0.6) { return; }
      const p = { kind: 'door', x: wx, y: wy, rot: a + HALF_PI, tiles: [], op: 1, layer: r.range(0, 0.01), pad: 22 };
      addTile(r, sc, p, d, -ts / 2, -ts / 2, ts);
      p.outline = [[-ts / 2, -ts / 2], [ts / 2, -ts / 2], [ts / 2, ts / 2], [-ts / 2, ts / 2]];
      out.push(p);
    });
  });
  return out;
}

// The bare floor around the tiles: dark cement outside the corridor; soot at the stove.
function houseGround(g, sc) {
  const h = sc.house, ctx = g.drawingContext, r = new Rng(sc.seed * 17 + 1), W = CANVAS_W, H = CANVAS_H;
  if (h.comp === 'corridor') {
    const half = h.bandW / 2 + 4, L = W * 2, c = Math.cos(h.ang), s = Math.sin(h.ang), nx = -s, ny = c;
    const band = [[h.cx - c * L + nx * half, h.cy - s * L + ny * half], [h.cx + c * L + nx * half, h.cy + s * L + ny * half], [h.cx + c * L - nx * half, h.cy + s * L - ny * half], [h.cx - c * L - nx * half, h.cy - s * L - ny * half]];
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); band.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip('evenodd');   // everything but the strip
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(112,100,92)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    repeat(5000, () => { ctx.fillStyle = r.chance(0.5) ? 'rgba(40,32,28,0.18)' : 'rgba(170,160,150,0.12)'; ctx.fillRect(r.range(0, W), r.range(0, H), r.range(1, 4), r.range(1, 3)); });
    ctx.shadowColor = 'rgba(30,22,18,0.7)'; ctx.shadowBlur = 26; ctx.strokeStyle = 'rgba(40,30,26,0.5)'; ctx.lineWidth = 6; tracePath(ctx, band, 0, 0); ctx.stroke();
    ctx.restore();
  }
  if (h.comp === 'stove') {
    const gr = ctx.createRadialGradient(h.sx, h.sy, 0, h.sx, h.sy, 320);
    gr.addColorStop(0, 'rgba(36,24,18,0.95)'); gr.addColorStop(0.55, 'rgba(60,40,28,0.55)'); gr.addColorStop(1, 'rgba(60,40,28,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
}

// ---------- kinds of wear: each chore leaves its own mark (a layer that comes in as the tiles crack) ----------
function wornCells(sc, minDmg) { return sc.floor.cells.filter((c) => c.dmg > minDmg && c.x > -c.sz && c.x < CANVAS_W && c.y > -c.sz && c.y < CANVAS_H); }
function softBlob(x, r, cx, cy, rad, col, a) {      // a blob with soft edges: rings of decreasing size
  repeat(4, (k) => { x.fillStyle = `rgba(${col},${a / 4})`; x.beginPath(); blobPts(r, cx, cy, rad * (1 - k * 0.18)).forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.fill(); });
}
const WEAR_DRAW = {
  // Scrubbing: big pale patches worn down to bare cement, with the circular scratches of the brush.
  scrub: (x, r, sc) => wornCells(sc, 0.2).forEach((c) => {
    if (!r.chance(0.45 + c.dmg * 0.4)) { return; }
    const cx = c.x + c.sz * r.range(0.3, 0.7), cy = c.y + c.sz * r.range(0.3, 0.7), rad = c.sz * r.range(0.4, 0.7) * (0.7 + c.dmg * 0.6);
    softBlob(x, r, cx, cy, rad * 1.12, '120,110,96', 0.22);                    // a grimy rim around the scrubbed area
    softBlob(x, r, cx, cy, rad, '206,200,190', 1.15);                            // bare cement
    x.lineCap = 'round';
    repeat(14 + r.int(12), () => {                                              // the brush going round and round
      const rr = rad * r.range(0.15, 0.85), a0 = r.range(0, TWO_PI);
      x.strokeStyle = r.chance(0.7) ? `rgba(246,242,234,${r.range(0.25, 0.55)})` : `rgba(110,100,88,${r.range(0.12, 0.3)})`; x.lineWidth = r.range(0.6, 1.6);
      x.beginPath(); x.arc(cx + gauss(r, rad * 0.15), cy + gauss(r, rad * 0.15), rr, a0, a0 + r.range(0.8, 2.6)); x.stroke();
    });
  }),
  // Repairs: bright cement patches with trowel marks, mismatched tiles; they never quite fit.
  repair: (x, r, sc, c) => {
    const rot = (c.piece ? c.piece.rot : 0) + r.range(-0.06, 0.06), s = c.sz * r.range(0.92, 1.04);
    x.save(); x.translate(c.x + c.sz / 2 + r.range(-8, 8), c.y + c.sz / 2 + r.range(-8, 8)); x.rotate(rot);
    softBlob(x, r, r.range(-10, 10), r.range(-10, 10), s * 0.75, '214,208,198', 0.7);   // cement smeared around the patch
    x.fillStyle = r.chance(0.5) ? 'rgb(206,200,190)' : 'rgb(190,184,174)'; x.fillRect(-s / 2, -s / 2, s, s);
    if (r.chance(0.5)) { const t = new TileCanvas(Math.round(s * 0.9), Math.round(s * 0.9)), d = r.pick(sc.floor.designs); renderFloorTile(t, d, t.width, d.els.map(() => r.chance(0.85)), r.int(1e6)); x.globalAlpha = 0.95; x.drawImage(t.canvas, -s * 0.45, -s * 0.45); x.globalAlpha = 1; }
    else {                                                                        // trowel marks in the wet cement
      x.lineCap = 'round'; repeat(5 + r.int(4), () => { x.strokeStyle = `rgba(150,142,132,${r.range(0.3, 0.6)})`; x.lineWidth = r.range(1, 2.5); const yy = r.range(-s * 0.4, s * 0.4); x.beginPath(); x.moveTo(-s * 0.42, yy); x.quadraticCurveTo(0, yy + r.range(-s * 0.2, s * 0.2), s * 0.42, yy + r.range(-10, 10)); x.stroke(); });
    }
    x.strokeStyle = 'rgba(244,238,228,0.9)'; x.lineWidth = 5; x.strokeRect(-s / 2, -s / 2, s, s);
    x.strokeStyle = 'rgba(110,100,90,0.4)'; x.lineWidth = 1.5; x.strokeRect(-s / 2 - 3, -s / 2 - 3, s + 6, s + 6);
    x.restore();
  },
};
// Made in the background before the cracking starts, a step at a time; recoloured into the palette.
function wearJob(sc) {
  const L = new TileCanvas(CANVAS_W, CANVAS_H), x = L.drawingContext, r = new Rng(sc.seed * 19 + 3), st = {}, band = 120, tasks = [];
  sc.house.wear.forEach((kind) => {
    if (kind === 'repair') { wornCells(sc, 0.3).filter(() => r.chance(0.45)).forEach((c) => tasks.push(() => WEAR_DRAW.repair(x, r, sc, c))); }   // one patch per step
    else { tasks.push(() => WEAR_DRAW[kind](x, r, sc)); }
  });
  tasks.push(() => { st.im = x.getImageData(0, 0, CANVAS_W, CANVAS_H); });
  repeat(Math.ceil(CANVAS_H / band), (b) => tasks.push(() => {
    const y0 = b * band, rows = Math.min(band, CANVAS_H - y0);
    recolourData(st.im.data.subarray(y0 * CANVAS_W * 4, (y0 + rows) * CANVAS_W * 4), CANVAS_W, rows, 0, y0);
  }));
  tasks.push(() => { x.putImageData(st.im, 0, 0); st.im = null; sc.wear = L; });
  return { tasks, i: 0 };
}
function drawWear(sc, t) {
  const T = sc.timeline, k = sc.wear ? clamp01((t - T.wear - 4) / (T.crackDur * 0.6)) : 0;
  if (k <= 0) { return; }
  const ctx = drawingContext; ctx.save(); ctx.globalAlpha = smoothFade(k); ctx.drawImage(sc.wear.canvas, 0, 0); ctx.restore();
}

// ---------- window light: morning, evening or night ----------
// Two see-through layers, made once per house: a gentle shade over the room, and the light itself
// coming through the shutters (soft-edged, fading across the room, a glow where it comes in, the
// slats' shadows), plus at night a lamp still on where the work is. Both are painted small and
// blurred, then enlarged, so their edges are soft. Each frame they are laid over the picture; the
// light breathes a little (clouds in the morning, the sun going down in the evening, a lamp's
// flicker at night) and a little dust drifts through it.
const LIGHTS = {
  morning: { shade: [104, 76, 58, 0.14], beam: [255, 222, 176, 0.38], slats: 7, poly: [[0.14, -0.05], [0.42, -0.05], [0.98, 1.05], [0.6, 1.05]], fade: 0.5, glow: [255, 232, 196, 0.5] },
  evening: { shade: [112, 66, 84, 0.22], beam: [255, 156, 88, 0.46], slats: 0, poly: [[-0.05, 0.56], [-0.05, 0.76], [1.05, 0.4], [1.05, 0.16]], fade: 0.7, glow: [255, 170, 100, 0.55] },
  night: { shade: [34, 46, 104, 0.36], beam: [196, 212, 255, 0.18], slats: 6, poly: [[0.6, -0.05], [0.8, -0.05], [0.52, 1.05], [0.28, 1.05]], fade: 0.55, glow: [190, 206, 255, 0.24], lamp: [255, 194, 120, 0.5] },
};
function buildLight(sc) {
  const L = LIGHTS[sc.house.light], w = CANVAS_W / 4, h = CANVAS_H / 4, P = L.poly.map(([u, v]) => [u * w, v * h]), rgba4 = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const win = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], far = [(P[2][0] + P[3][0]) / 2, (P[2][1] + P[3][1]) / 2];
  const slats = (ctx) => repeat(L.slats, (k) => { const t0 = (k + 0.55) / (L.slats + 0.4), th = h * 0.022; ctx.beginPath(); ctx.moveTo(0, t0 * h - 0.25 * h); ctx.lineTo(w, t0 * h + 0.35 * h); ctx.lineTo(w, t0 * h + 0.35 * h + th); ctx.lineTo(0, t0 * h - 0.25 * h + th); ctx.fill(); });
  // the shade: everywhere but where the light falls
  const sh = scratchCanvas(w, h), s = sh.getContext('2d');
  s.fillStyle = rgba4(L.shade, L.shade[3]); s.fillRect(0, 0, w, h);
  s.save(); tracePath(s, P, 0, 0); s.clip(); s.clearRect(0, 0, w, h); s.fillStyle = rgba4(L.shade, L.shade[3] * 0.7); slats(s); s.restore();
  // the light: the beam fading across the room, the slats cut out of it, a glow at the window
  const li = scratchCanvas(w, h), l = li.getContext('2d');
  l.save(); tracePath(l, P, 0, 0); l.clip();
  const lg = l.createLinearGradient(win[0], win[1], far[0], far[1]); lg.addColorStop(0, rgba4(L.beam, L.beam[3])); lg.addColorStop(1, rgba4(L.beam, L.beam[3] * (1 - L.fade)));
  l.fillStyle = lg; l.fillRect(0, 0, w, h); l.globalCompositeOperation = 'destination-out'; l.fillStyle = 'rgba(0,0,0,0.75)'; slats(l); l.restore();
  const gl = l.createRadialGradient(win[0], Math.max(0, win[1]), 0, win[0], Math.max(0, win[1]), w * 0.28); gl.addColorStop(0, rgba4(L.glow, L.glow[3])); gl.addColorStop(1, rgba4(L.glow, 0));
  l.fillStyle = gl; l.fillRect(0, 0, w, h);
  if (L.lamp) {                                    // at night a lamp is still on where the work is: it lifts the shade there too
    const [fx, fy] = sc.house.focus.map((v) => v / 4), g = l.createRadialGradient(fx, fy, 0, fx, fy, 130);
    g.addColorStop(0, rgba4(L.lamp, L.lamp[3])); g.addColorStop(0.5, rgba4(L.lamp, L.lamp[3] * 0.35)); g.addColorStop(1, rgba4(L.lamp, 0)); l.fillStyle = g; l.fillRect(0, 0, w, h);
    s.save(); s.globalCompositeOperation = 'destination-out'; const g0 = s.createRadialGradient(fx, fy, 0, fx, fy, 140); g0.addColorStop(0, 'rgba(0,0,0,0.9)'); g0.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = g0; s.fillRect(0, 0, w, h); s.restore();
  }
  const enlarge = (src, blur) => {                 // soften (blur while small), then enlarge once
    const soft = scratchCanvas(w, h), sx = soft.getContext('2d'); sx.filter = `blur(${blur}px)`; sx.drawImage(src, 0, 0); sx.filter = 'none';
    const big = scratchCanvas(CANVAS_W, CANVAS_H), b = big.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(soft, 0, 0, CANVAS_W, CANVAS_H); return big;
  };
  const r = new Rng(sc.seed * 23 + 5), dust = [];   // dust in the light
  repeat(70, () => { const t = r.next(), q = r.range(0.15, 0.85), a = [P[0][0] + (P[3][0] - P[0][0]) * t, P[0][1] + (P[3][1] - P[0][1]) * t], b = [P[1][0] + (P[2][0] - P[1][0]) * t, P[1][1] + (P[2][1] - P[1][1]) * t];
    dust.push({ x: (a[0] + (b[0] - a[0]) * q) * 4, y: (a[1] + (b[1] - a[1]) * q) * 4, s: r.range(0.8, 2.4), ph: r.range(0, TWO_PI), sp: r.range(0.004, 0.012), amp: r.range(8, 26), a: r.range(0.2, 0.55) * (1 - t * 0.6) }); });
  return { shade: enlarge(sh, 4), light: enlarge(li, 3), L, dust, kind: sc.house.light };
}
function drawLight(sc, t) {
  const ctx = drawingContext, Lt = sc.light, T = sc.timeline;
  let k = 1;
  if (Lt.kind === 'morning') { k = 0.86 + 0.14 * (0.5 + 0.5 * Math.sin(t * 0.011) * Math.sin(t * 0.0047 + 1)); }   // clouds passing
  if (Lt.kind === 'evening') { k = 1 - 0.3 * clamp01(t / T.end); }                                                 // the sun going down
  if (Lt.kind === 'night') { k = 0.95 + 0.05 * Math.sin(t * 0.37) * Math.sin(t * 0.13); }                         // a lamp's flicker
  ctx.save();
  ctx.drawImage(Lt.shade, 0, 0);
  ctx.globalAlpha = k; ctx.drawImage(Lt.light, 0, 0);
  const c = Lt.L.glow;
  Lt.dust.forEach((d) => { ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${d.a * k})`; ctx.beginPath(); ctx.arc(d.x + Math.sin(t * d.sp + d.ph) * d.amp, d.y + Math.cos(t * d.sp * 0.7 + d.ph) * d.amp * 0.6 - (t * 0.05) % 30, d.s, 0, TWO_PI); ctx.fill(); });
  ctx.restore();
}

function damageField(r, house) {
  const w = CANVAS_W / 2, h = CANVAS_H / 2, a = noiseField(w, h, 60, r), b = noiseField(w, h, 15, r), out = new Float32Array(w * h);
  repeat(w * h, (i) => {
    const u = house.comp === 'full' ? (i % w) / w : house.u((i % w) * 2, Math.floor(i / w) * 2);
    out[i] = Math.pow(clamp01((u - 0.3 + (a[i] - 0.5) * 0.22 + (b[i] - 0.5) * 0.07) / 0.45), 0.8);   // 0 until ~30 %, ~0.7 at 60 %, 1 by ~75 %
  });
  return out;
}

function damageAt(sc, x, y) {
  const w = CANVAS_W / 2;
  return sc.dmg[Math.min(CANVAS_H / 2 - 1, Math.max(0, y >> 1)) * w + Math.min(w - 1, Math.max(0, x >> 1))];
}

function ramp(x, a, b) { return clamp01((x - a) / (b - a)); }
function bump(x, c, w) { return Math.exp(-((x - c) / w) * ((x - c) / w)); }

// Each kind of wear follows its own curve of the damage, with its own variation per tile:
//   motif  petals and ornaments lost      crack  cracks (start early, saturate)
//   shift  tiles drifting out of line     frag   breaking into shards (kitchen only)
//   peel   surface peeled back (middle)   repair paper patches (middle-right)
//   ink    charcoal and ink build-up (kitchen)
function cellProps(r, dmg) {
  const v = (k) => r.range(-k, k);
  return {
    motif: clamp01(ramp(dmg, 0.08, 1.1) * 0.85 + v(0.1)),   // never quite everything: remnants stay
    crack: clamp01(ramp(dmg, 0.02, 0.5) + v(0.12)),
    shift: clamp01(Math.pow(ramp(dmg, 0.25, 1), 1.2) + v(0.1)),
    frag: clamp01(Math.pow(ramp(dmg, 0.42, 1), 1.3) + v(0.1)),
    peel: clamp01(bump(dmg, 0.45, 0.22) * r.range(0.5, 1.1)),
    repair: clamp01(bump(dmg, 0.62, 0.2) * r.range(0.4, 1.1)),
    ink: clamp01(Math.pow(ramp(dmg, 0.55, 1), 1.6) + v(0.1)),
  };
}

// ---------- the floor as collected pieces ----------
/* No grid across the page. The floor is a set of independent pieces, each with its own
 * position, rotation, tile scale, irregular outline, opacity, designs, damage and layer:
 *   slab   the front-door floor: aligned tiles with a broken, stepped right edge
 *   loose  small slabs (1-3 x 1-3 tiles), single tiles and broken shards, in clusters
 *   motif  one or two huge ornaments: a tile far larger than the rest, cropped to a fragment
 * Pieces gather in loose clusters with bare paper between them, overlap and run off the canvas;
 * the further right, the smaller, more broken and more crooked they get. */
function buildFloor(r, sc) {
  const designs = [], W = CANVAS_W, H = CANVAS_H;
  repeat(8, () => designs.push(buildFloorDesign(r, r.int(FLOOR_PALS.length))));
  const comp = sc.house.comp;
  if (comp !== 'full') {                           // the other house types lay their own floor
    const pieces = thinOut(comp === 'corridor' ? corridorFloor(r, sc, designs) : stoveFloor(r, sc, designs), sc.seed);
    pieces.forEach((p, i) => finishPiece(r, p, i, sc.house));
    pieces.sort((a, b) => a.layer - b.layer);
    return { pieces, cells: pieces.flatMap((p) => p.tiles.map((t) => t.cell)), ts: 150, designs };
  }
  const pieces = doorSlab(r, sc, designs);
  const clusters = [
    { u: r.range(0.33, 0.44), n: 8 + r.int(4), sd: 140 }, { u: r.range(0.48, 0.6), n: 10 + r.int(4), sd: 160 },
    { u: r.range(0.64, 0.78), n: 11 + r.int(4), sd: 170 }, { u: r.range(0.82, 0.97), n: 9 + r.int(4), sd: 150 },
  ];
  for (const cl of clusters) {                     // each cluster has two dense spots at different heights
    const cys = [r.range(0.1, 0.45) * H, r.range(0.55, 0.9) * H];
    repeat(cl.n, (i) => pieces.push(loosePiece(r, sc, designs, cl.u * W + gauss(r, cl.sd), cys[i % 2] + gauss(r, cl.sd * 1.1))));
  }
  repeat(3 + r.int(3), () => pieces.push(loosePiece(r, sc, designs, r.range(0.35, 1.02) * W, r.range(-0.05, 1.05) * H)));   // strays, far from the rest
  repeat(1 + r.int(2), () => pieces.push(motifPiece(r, sc, designs)));
  pieces.forEach((p, i) => finishPiece(r, p, i));
  pieces.sort((a, b) => a.layer - b.layer);
  return { pieces, cells: pieces.flatMap((p) => p.tiles.map((t) => t.cell)), ts: 150, designs };
}

// Not every tile gets laid: dense on the left (the door), thinning out in patches towards the right,
// so the floor reads as a collage rather than a finished floor (and there is less to lay).
function thinOut(pieces, seed) {
  const r = new Rng(seed * 11 + 5), cell = 240, gw = Math.ceil(CANVAS_W / cell) + 1, gh = Math.ceil(CANVAS_H / cell) + 1;
  const patch = Array.from({ length: gw * gh }, () => r.next());
  const score = pieces.map((p) => {
    const gx = Math.min(gw - 1, Math.max(0, Math.floor(p.x / cell))), gy = Math.min(gh - 1, Math.max(0, Math.floor(p.y / cell)));
    return patch[gy * gw + gx] * 0.6 + r.next() * 0.4;
  });
  const keep = pieces.map((p, i) => score[i] >= 0.68 * smoothFade(clamp01((p.x / CANVAS_W - 0.28) / 0.72)));   // none gone in the left quarter, about 2 in 3 at the right edge
  // ...but every fifth of the width keeps at least a few tiles (the best-scoring ones), so the
  // right side is sparse, never empty.
  repeat(5, (k) => {
    const inBand = pieces.map((p, i) => i).filter((i) => pieces[i].x >= k * CANVAS_W / 5 && pieces[i].x < (k + 1) * CANVAS_W / 5 && pieces[i].y > 0 && pieces[i].y < CANVAS_H);
    const short = Math.min(4, inBand.length) - inBand.filter((i) => keep[i]).length;
    if (short > 0) { inBand.filter((i) => !keep[i]).sort((a, b) => score[b] - score[a]).slice(0, short).forEach((i) => { keep[i] = true; }); }
  });
  return pieces.filter((p, i) => keep[i]);
}

function toWorld(p, lx, ly) { return [p.x + lx * Math.cos(p.rot) - ly * Math.sin(p.rot), p.y + lx * Math.sin(p.rot) + ly * Math.cos(p.rot)]; }

// A tile inside a piece: local top-left (lx, ly), damage read where it actually lies on the page.
function addTile(r, sc, p, design, lx, ly, ts) {
  const [wx, wy] = toWorld(p, lx + ts / 2, ly + ts / 2), c = buildCell(r, design, lx, ly, ts, damageAt(sc, Math.round(wx), Math.round(wy)));
  Object.assign(c, { x: wx - ts / 2, y: wy - ts / 2, piece: p });
  p.tiles.push({ cell: c });
}

// The front-door floor: aligned tiles in patches of one design, with a broken right edge.
// Every tile is its own piece (same rotation, edge to edge), so they can be laid one by one.
function doorSlab(r, sc, designs) {
  const ts = Math.round(r.range(135, 160)), cols = Math.ceil((r.range(0.27, 0.33) * CANVAS_W + ts) / ts), rows = Math.ceil(CANVAS_H / ts) + 1;
  const hw = cols * ts / 2, hh = rows * ts / 2, ox = -r.range(0.25, 0.6) * ts, oy = -r.range(0.25, 0.6) * ts;
  const slab = { x: ox + hw, y: oy + hh, rot: radians(r.range(-1, 1)) }, bw = 2 + r.int(2), bh = 2 + r.int(2), seedB = r.int(1e6), out = [];
  repeat(rows, (row) => {
    const reach = Math.max(1, cols - r.int(3) - (r.chance(0.35) ? 1 : 0)), xr = -hw + reach * ts - r.range(0, ts * 0.4);
    repeat(reach, (c) => {
      if ((c === reach - 1 && r.chance(0.35)) || (c === reach - 2 && r.chance(0.15))) { return; }   // missing tiles near the broken edge
      const d = r.chance(0.1) ? r.pick(designs) : designs[Math.floor(hash01(Math.floor(c / bw) * 31 + Math.floor(row / bh) * 977, seedB) * 3)];
      const lx = -hw + c * ts + ts / 2, ly = -hh + row * ts + ts / 2, [wx, wy] = toWorld(slab, lx, ly);
      const p = { kind: 'door', x: wx, y: wy, rot: slab.rot, tiles: [], op: 1, layer: r.range(0, 0.01), pad: 22 };
      addTile(r, sc, p, d, -ts / 2, -ts / 2, ts);
      let poly = [[-ts / 2, -ts / 2], [ts / 2, -ts / 2], [ts / 2, ts / 2], [-ts / 2, ts / 2]];
      const cut = xr - lx;
      if (cut < ts / 2) {                              // the last tile of a row is broken off along the edge
        const [A, B] = splitPoly(poly, cut, 0, HALF_PI + gauss(r, 0.15)), left = polyCentre(A)[0] < polyCentre(B)[0] ? A : B;
        if (left.length > 2) { poly = deformPoly(left, r, 2, 0.02); }
      }
      p.outline = poly;
      out.push(p);
    });
  });
  return out;
}

// A loose piece: a small slab, a single tile or a broken shard; smaller and more broken to the right.
function loosePiece(r, sc, designs, x, y) {
  const u = clamp01(x / CANVAS_W), pk = r.next(), kind = pk < 0.3 - 0.1 * u ? 'slab' : pk < 0.68 - 0.15 * u ? 'single' : 'shard';
  const ts = Math.round(kind === 'slab' ? r.range(90, 160) : kind === 'single' ? r.range(80, 210) * (1.1 - 0.4 * u) : r.range(70, 160));
  const cols = kind === 'slab' ? 1 + r.int(3) : 1, rows = kind === 'slab' ? (cols === 1 ? 2 : 1 + r.int(3)) : 1, hw = cols * ts / 2, hh = rows * ts / 2;
  const p = { kind, x, y, rot: radians(gauss(r, 3 + 22 * u)), tiles: [], op: r.chance(0.2) ? r.range(0.6, 0.85) : 1, layer: r.range(1, 3) };
  const one = r.pick(designs), mixed = r.chance(0.4);
  repeat(cols * rows, (i) => addTile(r, sc, p, mixed ? r.pick(designs) : one, -hw + (i % cols) * ts, -hh + Math.floor(i / cols) * ts, ts));
  let poly = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
  const cuts = kind === 'shard' ? 2 + r.int(2) : kind === 'single' ? (r.chance(0.5) ? 1 : 0) : (r.chance(0.6) ? 1 : 0);
  repeat(cuts, () => {                              // break it: keep the bigger side of a random cut
    const c = polyCentre(poly), [A, B] = splitPoly(poly, c[0] + gauss(r, hw * 0.4), c[1] + gauss(r, hh * 0.4), r.range(0, Math.PI));
    const keep = polyArea(A) > polyArea(B) ? A : B;
    if (keep.length > 2) { poly = keep; }
  });
  p.outline = deformPoly(poly, r, 3, 0.02);
  return p;
}

// A huge ornament: one tile at 3-4x the usual size, of which only an irregular piece survives.
function motifPiece(r, sc, designs) {
  const ts = Math.round(r.range(400, 580)), x = r.range(0.25, 0.45) * CANVAS_W, y = r.range(0.2, 0.8) * CANVAS_H;
  const p = { kind: 'motif', x, y, rot: radians(gauss(r, 10)), tiles: [], op: 1, layer: r.range(1.5, 3) };
  addTile(r, sc, p, r.pick(designs), -ts / 2, -ts / 2, ts);
  p.outline = deformPoly(blobPts(r, r.range(-0.1, 0.1) * ts, r.range(-0.1, 0.1) * ts, ts * r.range(0.3, 0.42)), r, 1, 0.08);
  return p;
}

// World bounding box (padded for drift and shadow), paper tone, damage and print order.
function finishPiece(r, p, i, house) {
  const pts = p.outline.map(([x, y]) => toWorld(p, x, y)), pad = p.pad || 34;
  p.bx = Math.floor(Math.min(...pts.map((q) => q[0])) - pad); p.by = Math.floor(Math.min(...pts.map((q) => q[1])) - pad);
  p.bw = Math.ceil(Math.max(...pts.map((q) => q[0])) + pad) - p.bx; p.bh = Math.ceil(Math.max(...pts.map((q) => q[1])) + pad) - p.by;
  p.id = i; p.paper = r.pick([[238, 226, 206], [234, 218, 198], [240, 228, 210], [230, 212, 196]]);   // aged cream papers
  p.dmg = Math.max(...p.tiles.map((t) => t.cell.dmg));
  p.order = (house ? clamp01(p.x / CANVAS_W) : clamp01((p.x + p.y * 0.25) / CANVAS_W)) * 0.95 + r.range(0, 0.06);   // laid one by one, left to right (every house)
}

function buildCell(r, design, lx, ly, sz, dmg) {
  return {
    design, lx, ly, sz, dmg, props: cellProps(r, dmg), seed: r.int(1e8),
    life: design.els.map((e) => r.range(FLOOR_LIFE[e.role][0], FLOOR_LIFE[e.role][1])),
    jx: r.range(-1, 1), jy: r.range(-1, 1), jr: r.range(-1, 1), shards: shardsFor(r, sz),
  };
}

function blobPts(r, cx, cy, rad) {
  const pts = [];
  loopFor(0, (k) => k < 8, (k) => k + 1, (k) => { const a = k / 8 * TWO_PI; pts.push([cx + Math.cos(a) * rad * r.range(0.5, 1.2), cy + Math.sin(a) * rad * r.range(0.5, 1.2)]); });
  return deformPoly(pts, r, 2, 0.2);
}

// Break the tile into angular shards by cutting the largest piece again and again.
function shardsFor(r, sz) {
  let polys = [[[0, 0], [sz, 0], [sz, sz], [0, sz]]];
  repeat(4 + r.int(5), () => {
    polys.sort((a, b) => polyArea(b) - polyArea(a));
    const big = polys.shift(), c = polyCentre(big), [A, B] = splitPoly(big, c[0] + r.range(-0.2, 0.2) * sz * 0.5, c[1] + r.range(-0.2, 0.2) * sz * 0.5, r.range(0, Math.PI));
    polys = polys.concat([A, B].filter((p) => p.length > 2));
  });
  return polys.map((pts) => { const [cx, cy] = polyCentre(pts), a = r.range(0, TWO_PI); return { pts, cx, cy, th: r.range(0.4, 1.6), m: r.range(0.3, 1), dx: Math.cos(a), dy: Math.sin(a), rot: r.range(-0.25, 0.25), ct: r.range(0.15, 0.8) }; });
}

// A shard's bounding box in the tile (2 px of margin), as [x, y, w, h].
function shardBox(pts, sz) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 2), y0 = Math.max(0, Math.floor(Math.min(...ys)) - 2);
  const x1 = Math.min(sz, Math.ceil(Math.max(...xs)) + 2), y1 = Math.min(sz, Math.ceil(Math.max(...ys)) + 2);
  return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)];
}

function splitPoly(pts, px, py, a) {
  const nx = -Math.sin(a), ny = Math.cos(a), side = ([x, y]) => (x - px) * nx + (y - py) * ny, A = [], B = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], sp = side(p), sideQ = side(q);
    if (sp >= 0) { A.push(p); } else { B.push(p); }
    if ((sp >= 0) !== (sideQ >= 0)) { const t = sp / (sp - sideQ), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; A.push(m); B.push(m); }
  });
  return [A, B];
}

function polyArea(pts) { return Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2; }
function polyCentre(pts) { return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]; }

// The painted tile for a given motif loss; only repainted when an element has gone.
// Tiles are printed from a few blocks, like real gạch bông: each design is painted in TILE_PRINTS
// variants (per stage of wear), and the tiles share those paintings. Each tile still sits, drifts,
// breaks and wears on its own, and is painted onto its own paper afterwards (pieceJob), so no two
// look the same on the floor, but there is far less to paint while the floor is being laid.
const TILE_PRINTS = 3;
const PRINT_CACHE = new Map();
function printFor(c, motif) {
  const alive = c.life.map((th) => motif < th), v = c.seed % TILE_PRINTS, ps = printSize(c.sz);
  const printKey = [c.design.id, v, ps, alive.map(Number).join('')].join('|');
  let e = PRINT_CACHE.get(printKey);
  if (!e) {
    const g = new TileCanvas(ps, ps);
    e = { g, steps: tileSteps(g, c.design, ps, alive, c.design.id * 7919 + v * 104729 + 11), i: 0 };
    PRINT_CACHE.set(printKey, e);
  }
  return e;
}
function printSize(sz) { return Math.ceil(sz / 16) * 16; }   // prints come in a few sizes, shrunk a little to fit each tile
function runPrint(e) { if (e.i < e.steps.length) { e.steps[e.i++](); } }
function cellImage(c, motif) {                     // the painting, finished now if it is not yet
  const e = printFor(c, motif);
  repeat(e.steps.length - e.i, () => runPrint(e));
  return e.g;
}
// The steps still needed to paint a tile for a stage (none if its print is already painted).
function cellSteps(c, motif) {
  const e = printFor(c, motif);
  return Array.from({ length: e.steps.length - e.i }, () => () => runPrint(e));
}
function clearPrints() { PRINT_CACHE.forEach((e) => e.g.remove()); PRINT_CACHE.clear(); }

function layCell(F, c, stage) {
  const k = FLOOR_STAGES[stage], q = {};
  Object.keys(c.props).forEach((prop) => { q[prop] = c.props[prop] * k; });
  const img = cellImage(c, q.motif), s = c.sz, h = s / 2, ctx = F.drawingContext, ks = img.width / s;   // print size / tile size
  F.push();
  F.translate(c.lx + h + c.jx * q.shift * 16, c.ly + h + c.jy * q.shift * 14); F.rotate(c.jr * q.shift * 0.12);   // drifting out of line
  for (const sh of c.shards) {
    if (q.frag > sh.th) { continue; }                                     // this piece has broken away
    const loose = q.frag * sh.m;
    ctx.save();
    ctx.translate(sh.dx * loose * 16 + sh.cx - h, sh.dy * loose * 16 + sh.cy - h); ctx.rotate(sh.rot * loose); ctx.translate(h - sh.cx, h - sh.cy);
    tracePath(ctx, sh.pts, -h, -h); ctx.clip();
    const b = sh.box || (sh.box = shardBox(sh.pts, s));                     // only the part of the tile under this shard
    ctx.drawImage(img.canvas, b[0] * ks, b[1] * ks, b[2] * ks, b[3] * ks, b[0] - h, b[1] - h, b[2], b[3]);
    if (q.crack > sh.ct * 0.6) {                                          // the crack along this piece: a pale chipped lip, then the dark gap
      tracePath(ctx, sh.pts, -h + 1.2, -h + 1.2); ctx.strokeStyle = rgba([250, 240, 224], 0.35 + 0.3 * q.crack); ctx.lineWidth = 1 + q.crack; ctx.stroke();
      tracePath(ctx, sh.pts, -h, -h); ctx.strokeStyle = rgba([44, 36, 32], 0.55 + 0.4 * q.crack); ctx.lineWidth = 1.3 + 1.8 * q.crack; ctx.stroke();
    }
    ctx.restore();
  }
  F.pop();
}

// ---------- painting a stage onto the paper ----------
// Shared noise (half resolution, it is all soft) used by every stage so the stages line up.
function floorFields(r) {
  const w = CANVAS_W / 2, h = CANVAS_H / 2;
  return {
    wx: noiseField(w, h, 5, r), wy: noiseField(w, h, 5, r),            // outline wobble
    pig: noiseField(w, h, 9, r), pig2: noiseField(w, h, 40, r),        // uneven pigment
    streak: noiseField(Math.ceil(CANVAS_W / 6), h, 3, r),              // horizontal brush streaks (stretched 6x)
    big: noiseField(w, h, 30, r), mid: noiseField(w, h, 8, r),         // erosion
    stain: noiseField(w, h, 45, r), grime: noiseField(w, h, 70, r),
  };
}

// One stage of one piece: its tiles laid inside its outline, then painted pixel by pixel on its
// own paper (so pieces cover each other like real fragments), with a soft shadow underneath.
function pieceImage(sc, p, stage) {
  const job = pieceJob(sc, p, stage, false);
  finishJob(job);
  return job.img;
}

// The same painting as one list of small steps (one tile, a band of rows, ...), so the pieces can
// be painted a few milliseconds at a time between frames while the animation already runs.
function pieceJob(sc, p, stage, recolour) {
  const w = p.bw, h = p.bh, job = { tasks: [], i: 0, img: null }, st = {};
  job.tasks.push(() => {
    st.M = new TileCanvas(w, h); st.ctx = st.M.drawingContext;   // a light canvas in main memory (it is read back below)
    st.M.push(); st.M.translate(p.x - p.bx, p.y - p.by); st.M.rotate(p.rot);
    st.ctx.save(); tracePath(st.ctx, p.outline, 0, 0); st.ctx.clip();
  });
  p.tiles.forEach((t) => {
    job.tasks.push(() => job.tasks.splice(job.i, 0, ...cellSteps(t.cell, t.cell.props.motif * FLOOR_STAGES[stage])));   // repaint the tile a step at a time
    job.tasks.push(() => layCell(st.M, t.cell, stage));
  });
  job.tasks.push(() => {
    const M = st.M, ctx = st.ctx;
    ctx.restore(); M.pop();
    const f = Math.max(1.25, 1 + 0.22 * 10), sw = Math.ceil(w / f), sh = Math.ceil(h / f);
    const small = scratchCanvas(sw, sh), big = scratchCanvas(w, h), bctx = big.getContext('2d', { willReadFrequently: true });
    small.getContext('2d').drawImage(M.canvas, 0, 0, w, h, 0, 0, sw, sh);         // soft copy for the ink bleed (as softened())
    bctx.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);
    const src = ctx.getImageData(0, 0, w, h);
    st.out = new ImageData(w, h);
    st.c = { f: src.data, fb: bctx.getImageData(0, 0, w, h).data, o: st.out.data, fl: sc.fields, dmg: sc.dmg, sL: FLOOR_STAGES[stage], seed: (sc.seed + p.id * 131) % 9973, w, h, bx: p.bx, by: p.by, paper: p.paper };
    M.remove();
  });
  const band = Math.max(1, Math.floor(24000 / w));                    // ~24k pixels per step
  repeat(Math.ceil(h / band), (b) => job.tasks.push(() => {
    repeat(Math.min(band, h - b * band), (k) => pieceRow(st.c, b * band + k));   // row by row: short plain loops, well inside the editor's loop guard
  }));
  job.tasks.push(() => {
    const flat = scratchCanvas(w, h), img = createImage(w, h);
    if (recolour) { recolourData(st.out.data, w, h, p.bx, p.by); }   // into the chosen colour version
    flat.getContext('2d').putImageData(st.out, 0, 0);
    setShadow(img.drawingContext, 0.13); img.drawingContext.drawImage(flat, 0, 0, w, h, 0, 0, w, h);   // embedded in the surface: only a slight lift
    job.img = img;
  });
  return job;
}

function pieceRow(c, y) {
  const w = c.w, i0 = y * w;
  each4(w, (x) => piecePixel(c, i0 + x));
}

// Painting a piece: wobbling outlines, bleeding and pooling ink, uneven pigment with brush
// streaks, then the wear (blotchy erasure, fading, stains). Transparent where nothing was laid.
function piecePixel(c, i) {
  const k = i * 4, A = c.f[k + 3];
  if (A === 0) { c.o[k + 3] = 0; return; }
  const w = c.w, x = i % w, y = (i - x) / w, wx = Math.min(CANVAS_W - 1, Math.max(0, c.bx + x)), wy = Math.min(CANVAS_H - 1, Math.max(0, c.by + y));
  const hi = (wy >> 1) * (CANVAS_W / 2) + (wx >> 1), fl = c.fl, d = c.dmg[hi] * c.sL, amp = 2.6 + d * 3.5;
  const sx = Math.min(w - 1, Math.max(0, Math.round(x + (fl.wx[hi] - 0.5) * 2 * amp))), sy = Math.min(c.h - 1, Math.max(0, Math.round(y + (fl.wy[hi] - 0.5) * 2 * amp)));
  const j = (sy * w + sx) * 4, hs = hashPx(wy * CANVAS_W + wx, c.seed);
  const pig = clamp01(0.5 + 0.55 * fl.pig[hi] + 0.3 * fl.pig2[hi] + (hs - 0.5) * 0.28 + (fl.streak[(wy >> 1) * Math.ceil(CANVAS_W / 6) + Math.floor(wx / 6)] - 0.5) * 0.42);
  const e = fl.big[hi] * 0.55 + fl.mid[hi] * 0.3 + hashPx(wy * CANVAS_W + wx, c.seed + 3) * 0.15;
  const keep = clamp01((e - (d * 0.32 - 0.06)) / 0.16), a = pig * keep * (1 - 0.25 * d), bl = 0.32 + 0.22 * d;
  const f = c.f, fb = c.fb, o = c.o, fa = f[j + 3] / 255, fba = fb[k + 3] / 255, nb = 1 - bl;
  const ink0 = (1 - f[j] / 255) * fa, inkB0 = (1 - fb[k] / 255) * fba, v0 = (ink0 * nb + inkB0 * bl + Math.max(0, ink0 - inkB0) * 1.1) * a;   // bleed + pigment pooling at the edges
  const ink1 = (1 - f[j + 1] / 255) * fa, inkB1 = (1 - fb[k + 1] / 255) * fba, v1 = (ink1 * nb + inkB1 * bl + Math.max(0, ink1 - inkB1) * 1.1) * a;
  const ink2 = (1 - f[j + 2] / 255) * fa, inkB2 = (1 - fb[k + 2] / 255) * fba, v2 = (ink2 * nb + inkB2 * bl + Math.max(0, ink2 - inkB2) * 1.1) * a;
  const mean = ((0 + v0 / 3) + v1 / 3) + v2 / 3;
  const stain = clamp01((fl.stain[hi] - 0.6) * 3) * d * 0.8, grime = clamp01((fl.grime[hi] - 0.55) * 2) * d * 0.1, tone = 0.94 + 0.08 * fl.pig2[hi], P = c.paper, n = (hs - 0.5) * 8, gk = 1 - grime;
  o[k] = P[0] * tone * (1 - Math.min(0.95, v0 + (mean - v0) * d * 0.35)) * (1 - stain * (1 - STAIN_TINT[0])) * gk + n;   // worn ink turns greyer
  o[k + 1] = P[1] * tone * (1 - Math.min(0.95, v1 + (mean - v1) * d * 0.35)) * (1 - stain * (1 - STAIN_TINT[1])) * gk + n;
  o[k + 2] = P[2] * tone * (1 - Math.min(0.95, v2 + (mean - v2) * d * 0.35)) * (1 - stain * (1 - STAIN_TINT[2])) * gk + n;
  o[k + 3] = Math.min(255, A * 1.6);
}
const STAIN_TINT = [0.93, 0.85, 0.74];

// ---------- animation: print the pieces, then wear them ----------
// Each piece has a timeline: laid down (stage 0), then later stage 1 and stage 2 if it is damaged.
function floorTimeline(r, sc, T) {
  for (const p of sc.floor.pieces) {
    p.cur = -1; p.step = 0;
    p.steps = [{ t: T.layStart + p.order * T.layDur, stage: 0 }];
    if (p.dmg > 0.04) {
      const span = T.crackDur - FLOOR_FADE - 4;      // every crack has fully faded in before the brushwork starts
      const f1 = 0.3 * (1 - p.dmg) + r.range(0, 0.1);   // the most worn crack first, straight away
      p.steps.push({ t: T.wear + f1 * span, stage: 1 });
      if (p.dmg > 0.2) { p.steps.push({ t: T.wear + Math.min(1, f1 + 0.2 + r.range(0, 0.25)) * span, stage: 2 }); }
    }
    p.tiles.forEach((tl) => { tl.cell.steps = p.steps; });
  }
}

// A piece's image at one stage of wear (stages with no new wear share the one before). Painted
// in the background ahead of time; if it is needed before that has finished, it is finished now.
function stageOf(p, stage) { return stage === 2 && p.dmg <= 0.2 ? stageOf(p, 1) : stage === 1 && p.dmg <= 0.04 ? 0 : stage; }
function pieceImg(sc, p, stage) {
  const s = stageOf(p, stage);
  if (!p.imgs[s]) { finishJob(jobFor(sc, p, s)); }
  return p.imgs[s];
}
function jobFor(sc, p, s) {
  if (!p.jobs[s]) { const job = pieceJob(sc, p, s, true); job.done = () => { p.imgs[s] = job.img; }; p.jobs[s] = job; }
  return p.jobs[s];
}
function stepJob(job) {
  if (job.i < job.tasks.length) { job.tasks[job.i++](); if (job.i === job.tasks.length && job.done) { job.done(); } }
}
function finishJob(job) {                          // steps can add steps (a tile's repaint), so run passes until none are left
  repeat(64, () => { if (job.i < job.tasks.length) { repeat(job.tasks.length - job.i, () => stepJob(job)); } });
}

// Background work, run after a frame is drawn until the frame's time is used up: every piece at
// its first stage (in the order they are laid), the worn stages, then the collage cut from them.
// The time allowed adapts to the machine: it grows while frames keep to 30 fps and shrinks as soon
// as they run late, so the animation never slows down for it.
let workBudget = 18;                               // ms per frame, drawing included (a frame at 30 fps is 33 ms)
function doWork(sc, frameStart) {
  if (sc.work.length) { workBudget = Math.max(6, Math.min(26, workBudget + (deltaTime > 36 ? -3 : deltaTime < 34.5 ? 0.6 : 0))); }
  const budget = sc.holding ? 45 : workBudget;     // tiles still to land and nothing else moving: paint harder (a few fps less for a moment)
  repeat(400, () => {                              // (forEach with an early exit: the editor's loop guard only watches for/while loops)
    if (!sc.work.length || performance.now() - frameStart >= budget) { return; }
    const job = sc.work[0];
    if (job.i >= job.tasks.length) { sc.work.shift(); } else { stepJob(job); }
  });
}

// Redraw the floor layer inside one rectangle, every piece in its layer order. A piece that is
// being laid or is wearing right now is drawn at its own place in that order (its next stage
// faded in over its current one), so it never covers the pieces that lie on top of it.
function recompose(sc, x, y, w, h) {
  const g = sc.floorLayer, ctx = g.drawingContext;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.clearRect(x, y, w, h);
  for (const p of sc.floor.pieces) {
    if ((p.cur < 0 && p.fadeK === undefined) || p.bx > x + w || p.bx + p.bw < x || p.by > y + h || p.by + p.bh < y) { continue; }
    if (p.cur >= 0) { ctx.globalAlpha = p.op; g.image(pieceImg(sc, p, p.cur), p.bx, p.by); }
    if (p.fadeK !== undefined) { ctx.globalAlpha = p.op * smoothFade(clamp01(p.fadeK)); g.image(pieceImg(sc, p, p.fadeStage), p.bx, p.by); }
  }
  ctx.restore();
}

const FLOOR_FADE = 12;
function updateFloor(sc, t) {
  const lay = t + sc.held, waiting = [];          // the laying has its own clock: it keeps going while the rest waits (see draw)
  for (const p of sc.floor.pieces) {
    const st = p.steps[p.step], now = st && st.stage === 0 ? lay : t;
    if (!st || now < st.t) { continue; }
    if (!p.imgs[stageOf(p, st.stage)]) {             // not painted yet (slow machine): wait a frame, paint it next
      st.t = now + 1;
      waiting.push({ p, stage: stageOf(p, st.stage) });
      continue;
    }
    const k = (now - st.t) / (st.stage ? FLOOR_FADE : 10);
    if (k >= 1) {
      p.cur = st.stage; p.step++; p.fadeK = undefined;
      if (st.stage === 2 && p.id % 3 === 0) { playTape(0.35); }
    } else { p.fadeK = k; p.fadeStage = st.stage; }
    recompose(sc, p.bx, p.by, p.bw, p.bh);            // before the page is drawn this frame: no flash
  }
  // The waiting pieces are painted next, in the order they are due (left to right), so they still
  // land in that order.
  waiting.sort((a, b) => b.stage - a.stage || b.p.order - a.p.order).forEach(({ p, stage }) => {
    const job = jobFor(sc, p, stage), at = sc.work.indexOf(job);
    if (at > 0) { sc.work.splice(at, 1); sc.work.unshift(job); } else if (at < 0 && job.i < job.tasks.length) { sc.work.unshift(job); }
  });
}

// ================================================================
// handwritten entry: "loose marker" hand (ported from the generative handwriting tool)
// ================================================================
/* Every letter is a font glyph re-drawn three times with a small drag offset (marker build-up),
 * with its own size, squash, tilt and baseline wobble, then dry-marker streaks are erased out.
 * Reenie Beanie draws the Latin letters; Patrick Hand fills in the Vietnamese ones. */
const HAND_TEXT = 'The first thing I noticed was the floor. Patterned cement tiles, still bright at the door, reds and greens clean. This is where the men sit: tea table, altar wall behind them, guests welcomed here. "Đàn ông xây nhà" — men build the house.';
const HANDW = { stack: '"Reenie Beanie", "Patrick Hand", cursive', size: 32, mess: 0.72, thick: 0.32, dry: 0.3, ink: 'rgb(20,18,16)',
  box: { x: 56, y: 700, w: 500 } };

(function loadHandFonts() {                       // same font files the handwriting tool uses
  const css = document.createElement('style');
  const f = (fam, file, range) => `@font-face{font-family:"${fam}";font-display:block;src:url("https://cdn.jsdelivr.net/npm/@fontsource/${file}") format("woff2");${range ? 'unicode-range:' + range + ';' : ''}}`;
  css.textContent = f('Reenie Beanie', 'reenie-beanie@5/files/reenie-beanie-latin-400-normal.woff2')
    + f('Patrick Hand', 'patrick-hand@5/files/patrick-hand-latin-400-normal.woff2', 'U+0000-00FF,U+2000-206F')
    + f('Patrick Hand', 'patrick-hand@5/files/patrick-hand-vietnamese-400-normal.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB');
  document.head.appendChild(css);
  if (document.fonts) { ['Reenie Beanie', 'Patrick Hand'].forEach((fam) => document.fonts.load(`40px "${fam}"`, 'Abc ệ').catch(() => {})); }
})();

function gauss(r, sd) { return (r.next() + r.next() + r.next() - 1.5) * sd * 1.15; }

function handWrap(words, widthOf, gap, maxW) {
  const lines = [];
  let cur = [], curW = 0;
  for (const w of words) {
    const ww = widthOf(w), add = (cur.length ? gap : 0) + ww;
    if (cur.length && curW + add > maxW) { lines.push(cur); cur = [w]; curW = ww; } else { cur.push(w); curW += add; }
  }
  if (cur.length) { lines.push(cur); }
  return lines;
}

// Text -> list of glyphs with position, size, tilt and a start time (seconds).
function layoutHand(r) {
  const m = HANDW.mess, s = HANDW.size, B = HANDW.box, out = [];
  const ctx = document.createElement('canvas').getContext('2d');
  const mw = (txt, size) => { ctx.font = `${size}px ${HANDW.stack}`; return ctx.measureText(txt).width; };
  const lines = handWrap(HAND_TEXT.normalize('NFC').split(/\s+/), (w) => mw(w, s) + [...w].length * s * 0.05, s * 0.4, B.w - 50);
  let y = B.y + s * 0.85, t = 0, gi = 0;
  lines.forEach((words, li) => {
    const slope = r.range(-0.035, 0.035) * m, x0 = B.x + r.range(0, s * 0.35) * m, lineLean = r.range(0.02, 0.16) * m;
    let x = x0;
    words.forEach((word) => {
      const wordLean = lineLean + r.range(-0.08, 0.1) * m, wordSize = 1 + r.range(-0.08, 0.1) * m, wordLift = r.range(-1, 1) * s * 0.06 * m;
      for (const ch of [...word]) {
        const size = s * wordSize * (1 + r.range(-0.14, 0.2) * (0.3 + m));
        const sx = 1 + r.range(-0.16, 0.18) * m, sy = 1 + r.range(-0.1, 0.16) * m, w = mw(ch, size) * sx;
        const dy = (noise(gi * 0.25, li * 9.1) - 0.5) * s * 0.32 * m + r.range(-1, 1) * s * 0.045 * m + wordLift;
        const dur = 0.04 + 0.06 * (w / s);
        out.push({ ch, x, y: y + dy + (x - x0) * slope, size, w, sx, sy, lean: wordLean + r.range(-0.06, 0.06) * m, rot: gauss(r, 0.1 * m),
          weight: s * (0.006 + HANDW.thick * 0.05) * r.range(0.65, 1.4), gseed: r.int(1e9), t0: t });
        t += dur; gi++;
        x += w + s * (0.035 + r.range(-0.02, 0.11) * m) + (r.chance(0.08 * m) ? s * r.range(0.05, 0.15) : 0);
      }
      x += s * 0.34 * r.range(0.85, 1.35 + m * 0.3); t += 0.1;
    });
    t += 0.2;
    y += s * r.range(1, 1.12 + m * 0.12);
  });
  return { glyphs: out, total: t, bottom: y - s * 0.6 };
}

// One marker letter: three slightly dragged passes, then dry streaks erased out of the ink.
function drawHandGlyph(ctx, gl) {
  const rng = new Rng(gl.gseed);
  ctx.save();
  ctx.translate(gl.x, gl.y); ctx.rotate(gl.rot);
  ctx.transform(gl.sx, 0, -gl.lean * gl.sx, gl.sy, 0, 0);
  ctx.font = `${gl.size}px ${HANDW.stack}`;
  ctx.fillStyle = ctx.strokeStyle = HANDW.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const dragA = rng.next() * TWO_PI;
  loopFor(0, (p) => p < 3, (p) => p + 1, (p) => {
    const d = (rng.next() - 0.3) * gl.weight * 0.9;
    const ox = Math.cos(dragA) * d + (rng.next() - 0.5) * gl.weight * 0.3, oy = Math.sin(dragA) * d + (rng.next() - 0.5) * gl.weight * 0.3;
    ctx.lineWidth = gl.weight * (0.55 + rng.next() * 0.5);
    ctx.fillText(gl.ch, ox, oy); ctx.strokeText(gl.ch, ox, oy);
  });
  ctx.globalCompositeOperation = 'destination-out';
  const n = Math.floor(gl.w * gl.size * 0.025 * HANDW.dry), a0 = rng.next() * Math.PI;
  loopFor(0, (k) => k < n, (k) => k + 1, (k) => {
    const px = rng.next() * (gl.w + gl.weight) - gl.weight * 0.5, py = -rng.next() * gl.size * 0.95 + gl.size * 0.28;
    const len = 1 + rng.next() * gl.size * 0.07, ang = a0 + (rng.next() - 0.5) * 0.5;
    ctx.lineWidth = 0.3 + rng.next() * gl.weight * 0.22;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len); ctx.stroke();
  });
  ctx.restore();
}

// Glyphs are written on one by one and baked into a transparent layer as they appear.
function drawHand(sc, t) {
  const T = sc.timeline, start = T.wear;
  if (t < start) { return; }
  if (!sc.hand) {
    const r = new Rng(GEN_SEED + 5);
    sc.hand = Object.assign(layoutHand(r), { g: makeG(CANVAS_W, CANVAS_H), next: 0 });
  }
  const H = sc.hand, sec = (t - start) / FPS * 1.6;        // writing speed
  loopWhile(() => (H.next < H.glyphs.length && H.glyphs[H.next].t0 <= sec), () => { drawHandGlyph(H.g.drawingContext, H.glyphs[H.next++]); });
  image(H.g, 0, 0);
}

// ================================================================
// generative aged paper (background) — method from the "generative paper texture" sketch
// ================================================================
/* Built per pixel in layers, as in that sketch:
 *  1  base: large soft blotches + medium mottle, yellowing toward the edges (vignette),
 *     per-pixel grain and fine stretched fibres, mixed between a fresh and an aged colour
 *  2  coffee / water stains with a darker tide-line rim, a faint inner ring and drops
 *  3  scratches (mostly vertical), one corner crease, small dark specks
 * Noise comes from precomputed fields (noiseField) instead of p5 noise(), so the full
 * 1920x1080 sheet builds in a fraction of a second. */
const PAPER = {
  light: [228, 210, 186], dark: [192, 164, 138],      // aged cream / warm taupe
  mottle: 0.8, vignette: 0.35, grain: 14, fiber: 10,
  stains: 3, scratches: 80, specks: 40, crease: true,
};

// The paper's pixels: mottling, vignette, grain, fibres and a few stains. Made in a background
// thread (see paper worker below) with its own random stream; made here only if that fails.
function paperPixels(r, w, h) {
  const sc = w / 600, o = PAPER;
  const m1 = noiseField(w, h, Math.round(200 * sc), r), m2 = noiseField(w, h, Math.round(45 * sc), r);
  const fh = Math.ceil(h / 2.9), fib = noiseField(w, fh, 3, r);             // fibres: stretched vertically
  const px = new Uint8ClampedArray(w * h * 4);                               // every pixel is written
  repeat(h, (y) => {                                                        // row by row: short plain loops, well inside the editor's loop guard
    each4(w, (x) => { const i = y * w + x; paperPixel(px, i, w, h, o, m1[i], m2[i], fib[Math.floor(i / w / 2.9) * w + (i % w)], r); });
  });
  repeat(o.stains, (s) => paperStain(px, w, h, sc, r, s));   // forEach-based: the editor's loop guard stops long for-loops
  return px;
}
// The paper as a layer: its pixels, then scratches, a crease and specks drawn on.
function agedPaper(px, r) {
  const g = makeG(CANVAS_W, CANVAS_H);
  g.drawingContext.putImageData(new ImageData(px, CANVAS_W, CANVAS_H), 0, 0);
  paperMarks(g, r, CANVAS_W / 600);
  return g;
}

function paperPixel(px, i, w, h, o, m, m2, fb, r) {
  const x = i % w, y = (i - x) / w, dx = (x / w - 0.5) * 2, dy = (y / h - 0.5) * 2;
  const e = Math.min(1, Math.max(dx * dx, dy * dy) * 0.6 + (dx * dx + dy * dy) * 0.22);
  const t = clamp01(0.28 + (m - 0.5) * 1.3 * o.mottle + (m2 - 0.5) * 0.35 * o.mottle + Math.pow(e, 1.7) * o.vignette);
  const gr = (r.next() - 0.5) * o.grain, f = (fb - 0.5) * o.fiber, L = o.light, D = o.dark, j = i * 4;
  px[j] = L[0] + (D[0] - L[0]) * t + gr + f;
  px[j + 1] = L[1] + (D[1] - L[1]) * t + gr + f;
  px[j + 2] = L[2] + (D[2] - L[2]) * t + gr * 1.1 + f;
  px[j + 3] = 255;
}

// One stain near an edge, plus a few drops around it.
function paperStain(px, w, h, sc, r, s) {
  let cx = r.range(0, w), cy = r.range(0, h);
  const side = r.int(4);
  if (side === 0) { cy = r.range(-0.05, 0.2) * h; } else if (side === 1) { cx = r.range(0.75, 1.05) * w; } else if (side === 2) { cy = r.range(0.8, 1.05) * h; } else { cx = r.range(-0.05, 0.25) * w; }
  const R = r.range(30, 100) * sc;
  stainBlot(px, w, h, cx, cy, R, r.range(0.5, 0.9), r);
  const drops = 2 + r.int(6);
  repeat(drops, () => {
    const a = r.range(0, TWO_PI), rr = R * r.range(0.9, 1.8);
    stainBlot(px, w, h, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, r.range(3, 14) * sc, r.range(0.4, 0.8), r);
  });
}

// Irregular stain: soft fill, darker tide-line rim, faint inner ring (multiplies toward brown).
function stainBlot(px, w, h, cx, cy, R, amt, r) {
  const x0 = Math.max(0, Math.floor(cx - R * 1.8)), x1 = Math.min(w - 1, Math.ceil(cx + R * 1.8));
  const y0 = Math.max(0, Math.floor(cy - R * 1.8)), y1 = Math.min(h - 1, Math.ceil(cy + R * 1.8));
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  if (bw <= 0 || bh <= 0) { return; }
  const n = noiseField(bw, bh, 80, r), n2 = noiseField(bw, bh, 20, r), blot = noiseField(bw, bh, 50, r);
  repeat(bw * bh, (k) => {
    const lx = k % bw, ly = (k - lx) / bw, x = x0 + lx, y = y0 + ly;
    const dx = (x - cx) / R, dy = (y - cy) / R;
    const d = Math.sqrt(dx * dx + dy * dy) + (n[k] - 0.5) * 1.3 + (n2[k] - 0.5) * 0.2;
    if (d > 1.2) { return; }
    const rim = Math.exp(-Math.pow((1 - d) / 0.07, 2)), ring = Math.exp(-Math.pow((0.55 - d) / 0.07, 2)) * 0.25;
    const a = amt * ((d < 1 ? 1 : 0) * (0.1 + 0.45 * blot[k] * blot[k] + ring) + rim * 0.45), i = 4 * (y * w + x);
    px[i] *= 1 - 0.09 * a; px[i + 1] *= 1 - 0.17 * a; px[i + 2] *= 1 - 0.33 * a;
  });
}

// Scratches (mostly vertical, some light), a corner crease and small dark specks.
function paperMarks(g, r, sc) {
  const w = g.width, h = g.height, o = PAPER;
  g.noFill();
  repeat(o.scratches, () => {                      // forEach-based: the editor's loop guard only watches for/while loops
    const ang = r.chance(0.6) ? HALF_PI + r.range(-0.3, 0.3) : r.chance(0.5) ? r.range(-0.35, 0.35) : r.range(0, TWO_PI);
    g.stroke(r.chance(0.75) ? color(115, 88, 55, r.range(12, 42)) : color(255, 252, 240, r.range(30, 75)));
    g.strokeWeight(r.range(0.4, 1.1));
    paperScratch(g, r, r.range(0, w), r.range(0, h), ang, r.range(12, 150) * sc);
  });
  if (o.crease) {
    const ax = w * r.range(0.72, 0.88), by = h * r.range(0.86, 0.94);
    for (const [off, c] of [[0, color(120, 95, 60, 40)], [1.2, color(255, 252, 240, 70)]]) {
      g.stroke(c); g.strokeWeight(1); g.beginShape();
      loopFor(0, (t) => t <= 1, (t) => t + (0.05), (t) => { g.vertex(ax + (w - ax) * t + off + r.range(-0.6, 0.6), h + (by - h) * t + off + r.range(-0.6, 0.6)); });
      g.endShape();
    }
  }
  g.noStroke();
  loopFor(0, (s) => s < o.specks, (s) => s + 1, (s) => {
    g.fill(85, 62, 38, r.range(70, 200));
    const d = r.chance(0.9) ? r.range(0.8, 2.2) : r.range(2.5, 4.5);
    g.ellipse(r.range(0, w), r.range(0, h), d * r.range(0.7, 1.3), d * r.range(0.7, 1.3));
  });
}

function paperScratch(g, r, x, y, ang, len) {
  g.beginShape();
  loopFor(0, (d) => d <= len, (d) => d + (5), (d) => { g.vertex(x, y); ang += r.range(-0.06, 0.06); x += Math.cos(ang) * 5; y += Math.sin(ang) * 5; });
  g.endShape();
}

// ================================================================
// watercolour: translucent washes soaked into the paper (layer A)
// ================================================================
/* Each wash is a blob deformed again and again (deformPoly), then filled 16 times at very low
 * opacity with a fresh small deformation each time, so the edge blurs and the pigment pools
 * in a darker tide line, like wet watercolour. Drawn at half size (washes are soft anyway)
 * and multiplied into the page. GPL-3.0, see LICENSE. */
const WASH_COLS = [DUSTYROSE, BLUSH, ANTIQUEPINK, DUSTYROSE, TERRACOTTA, PEACH, AOLIVE, TAUPE];

function watercolour(r) {
  const g = makeG(CANVAS_W / 2, CANVAS_H / 2);
  g.noStroke();
  repeat(6 + r.int(4), () => washBlob(g, r, r.pick(WASH_COLS)));
  granulate(g, r);
  return g;
}

// Pigment settles unevenly: thin the wash in blotches and speckle it (like granulating watercolour).
function granulate(g, r) {
  const w = g.width, h = g.height, a = noiseField(w, h, 40, r), b = noiseField(w, h, 6, r);
  g.loadPixels();
  repeat(w * h, (i) => { g.pixels[i * 4 + 3] *= clamp01(0.25 + a[i] * 0.9 + (b[i] - 0.5) * 0.6 + (r.next() - 0.5) * 0.25); });
  g.updatePixels();
}

function washBlob(g, r, col) {
  const cx = r.range(-0.05, 1.05) * g.width, cy = r.range(-0.05, 1.05) * g.height, rad = r.range(30, 200) * (r.chance(0.3) ? 0.4 : 1), pts = [];
  loopFor(0, (k) => k < 9, (k) => k + 1, (k) => { const a = k / 9 * TWO_PI; pts.push([cx + Math.cos(a) * rad * r.range(0.6, 1.3), cy + Math.sin(a) * rad * r.range(0.45, 1.1)]); });
  const washPts = deformPoly(pts, r, 3, 0.35), op = r.range(2.5, 5.5);   // light enough that warm ivory paper still shows
  repeat(18, () => {
    const poly = deformPoly(washPts, r, 2, 0.22), ctx = g.drawingContext;
    ctx.beginPath(); poly.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
    ctx.fillStyle = rgba(col, op / 255); ctx.fill();
    ctx.strokeStyle = rgba(col.map((c) => c * 0.7), op / 255); ctx.lineWidth = 1; ctx.stroke();   // pigment pools at the edge
  });
}

// ================================================================
// plaster: the one continuous, cracked painted skin under and between the tiles
// ================================================================
/* The whole page is first covered by an old plaster/paint surface broken into irregular shards
 * (the canvas cut again and again; smaller pieces towards the kitchen). Each shard is painted:
 * a tone, often a faded remnant of a tile motif (painted with the same pen as the tiles,
 * rotated and scaled), translucent patches that wash it out, the grain of the plaster, a stain;
 * its edges are cracks with a dark split and a light lip. The tile pieces are laid on this, so
 * everything reads as one worn surface rather than tiles floating on paper. GPL-3.0, see LICENSE. */
function plasterSurface(r, g) {
  const designs = [];
  repeat(5, () => designs.push(buildFloorDesign(r, r.int(FLOOR_PALS.length))));
  const W = CANVAS_W, H = CANVAS_H, ghosts = designs.map((d, i) => { const gg = makeG(220, 220); renderFloorTile(gg, d, 220, d.els.map(() => true), 900 + i); return gg; });
  let polys = [[[-20, -20], [W + 20, -20], [W + 20, H + 20], [-20, H + 20]]];
  repeat(210, () => {
    let best = 0, bi = 0;
    polys.forEach((q, i) => { const c = polyCentre(q), v = polyArea(q) * (0.6 + 1.4 * clamp01(c[0] / W)) * r.range(0.7, 1.3); if (v > best) { best = v; bi = i; } });
    const big = polys.splice(bi, 1)[0], c = polyCentre(big), xs = big.map((v) => v[0]), ys = big.map((v) => v[1]);
    const wide = Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys), [A, B] = splitPoly(big, c[0] + gauss(r, 20), c[1] + gauss(r, 20), (wide ? HALF_PI : 0) + gauss(r, 0.35));   // cut across the long side: blocky chips, no slivers
    polys = polys.concat([A, B].filter((q) => q.length > 2));
  });
  for (const q of polys) {
    const c = polyCentre(q), inset = q.map(([x, y]) => { const d = Math.hypot(x - c[0], y - c[1]) || 1; return [x - (x - c[0]) / d * 1.6, y - (y - c[1]) / d * 1.6]; });
    plasterShard(r, g.drawingContext, deformPoly(inset, r, 2, 0.015), ghosts);   // rough edges, hairline gaps between chips
  }
  ghosts.forEach((gg) => gg.remove());
}

function plasterShard(r, ctx, q, ghosts) {
  const c = polyCentre(q), u = clamp01(c[0] / CANVAS_W), tone = mixTo(r.pick(PLASTER_TONES), TAUPE, u * r.range(0, 0.35));
  ctx.save(); tracePath(ctx, q, 0, 0); ctx.clip();
  ctx.fillStyle = rgba(tone, r.range(0.72, 0.92)); ctx.fill();
  if (r.chance(0.8 - 0.25 * u)) {                    // a faded remnant of an old tile motif
    const gi = r.pick(ghosts), k = r.range(0.6, 1.8);
    ctx.save(); ctx.globalAlpha = r.range(0.25, 0.6) * (1 - 0.45 * u);
    ctx.translate(c[0] + gauss(r, 30), c[1] + gauss(r, 30)); ctx.rotate(r.int(4) * HALF_PI + gauss(r, 0.08));
    ctx.drawImage(gi.elt, -110 * k, -110 * k, 220 * k, 220 * k); ctx.restore();
  }
  repeat(2 + r.int(3), () => {                       // washed-out patches over it
    ctx.beginPath(); blobPts(r, c[0] + gauss(r, 50), c[1] + gauss(r, 50), r.range(15, 70)).forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.fillStyle = rgba(r.chance(0.6) ? tone : r.pick(PLASTER_TONES), r.range(0.12, 0.3)); ctx.fill();
  });
  if (r.chance(u * 0.35)) {                         // grime and old charcoal towards the kitchen
    ctx.beginPath(); blobPts(r, c[0] + gauss(r, 30), c[1] + gauss(r, 30), r.range(15, 60)).forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.fillStyle = rgba([66, 54, 46], r.range(0.12, 0.3)); ctx.fill();
  }
  tracePath(ctx, q, 0, 0); ctx.globalAlpha = 0.08 + 0.14 * u; ctx.fillStyle = toothPattern(ctx); ctx.fill();   // plaster grain
  ctx.restore();
  const a = r.chance(0.3) ? r.range(0.08, 0.2) : r.range(0.25, 0.45) + 0.3 * u;   // the shard's edge: a crack
  tracePath(ctx, q, 0.8, 0.8); ctx.strokeStyle = rgba([248, 236, 218], a * 0.6); ctx.lineWidth = 1; ctx.stroke();
  tracePath(ctx, q, 0, 0); ctx.strokeStyle = rgba([58, 46, 40], a); ctx.lineWidth = r.range(0.6, 1.4) + u; ctx.stroke();
}

// ---------- peeling: the paint gone in a patch, showing an older layer and the plaster ----------
function peelMark(r, x, y, rad, start) {
  const pts = deformPoly(blobPts(r, x, y, rad), r, 2, 0.28);
  return { render: 'peel', pts, n: 1, dur: 1, start: Math.round(start), top: true, drawn: 0, tone: r.pick([[226, 208, 184], [214, 190, 166], [220, 198, 182], [204, 184, 160]]), older: r.chance(0.45) ? r.pick(PLASTER_TONES) : null, inner: r.range(0.45, 0.75) };
}

function renderPeel(ctx, m) {
  tracePath(ctx, m.pts, 0, 0); ctx.fillStyle = rgba(m.tone, 0.78); ctx.fill();
  if (m.older) {                                     // an older coat of paint still clinging in the middle
    const [cx, cy] = polyCentre(m.pts);
    ctx.beginPath(); m.pts.forEach(([x, y]) => ctx.lineTo(cx + (x - cx) * m.inner, cy + (y - cy) * m.inner)); ctx.closePath();
    ctx.fillStyle = rgba(m.older, 0.4); ctx.fill();
  }
  tracePath(ctx, m.pts, 0, 0); ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = toothPattern(ctx); ctx.fill(); ctx.restore();
  tracePath(ctx, m.pts, 1, 1); ctx.strokeStyle = rgba([60, 48, 40], 0.4); ctx.lineWidth = 1.2; ctx.stroke();   // the lifted edge casts a hairline
  tracePath(ctx, m.pts, 0, 0); ctx.strokeStyle = rgba([250, 240, 224], 0.6); ctx.lineWidth = 0.8; ctx.stroke();
}

// Peeling spreads over time during the wear, the kitchen side first and densest. (The cracks are
// the ones inside the tiles, where each tile has broken into pieces.)
function planWear(r, T) {
  const out = [], W = CANVAS_W, H = CANVAS_H;
  const when = (u) => T.wear + ((1 - u) * 0.5 + r.range(0, 0.42)) * T.crackDur;   // with the cracking, after every tile is laid, the kitchen side first
  repeat(13 + r.int(8), () => {
    const x = W * Math.pow(r.next(), 0.5), u = x / W;
    out.push(peelMark(r, x, r.range(0, H), r.range(8, 45) * (0.5 + u * 1.3), when(u)));
  });
  return out;
}

// ================================================================
// paint: gestural brushwork, charcoal, scribbles, washes, splatter (layer B)
// ================================================================
/* Every mark is planned once per run (planPaint) and then painted in over a few frames,
 * straight into the page buffer, so collage pieces that land later cover it, or into the
 * top layer, so it crosses the kitchen tiles. Nothing is redrawn, so nothing flickers.
 *
 * A brush mark is a wobbly spine (two slow waves of random phase plus a hooked end) with a
 * width that presses in, swells and tapers. It is drawn as a solid body plus many thin
 * "bristle" lines across the width. Each bristle runs out of paint at its own rate (noise
 * along its length vs. a dryness that grows towards the tail and the edges), so the edges
 * break up and the end of the stroke turns into dry-brush streaks. GPL-3.0, see LICENSE. */

const PAINT = {
  black: [30, 24, 20], ink: [46, 38, 32], char: [68, 58, 50], brownBlack: [62, 47, 38], greyBlack: [92, 80, 70],   // warm charcoal browns, no cold black
  rose: ANTIQUEPINK, blush: BLUSH, terra: TERRACOTTA, mauve: SOFTMAUVE, olive: AOLIVE, white: PINKIVORY, ivory: IVORY, ash: ASH,
};

// Per material: colours, opacity, dryness at the start and how fast it dries, width per bristle,
// bristle opacity, translucent passes (pigment build-up), soft ink bleed, and how much of the
// paper's tooth bites through the paint.
const MARK_SPEC = {
  heavy: { cols: ['char', 'ink', 'ink', 'brownBlack'], a: [0.6, 0.88], dry: [-0.05, 0.12], gain: [0.35, 0.8], per: 1.4, ba: [0.3, 0.6], passes: [2, 4], bleed: 0.7, bite: [0.25, 0.5] },   // loaded ink brush
  dry: { cols: ['char', 'greyBlack', 'brownBlack', 'greyBlack'], a: [0.4, 0.75], dry: [0.25, 0.42], gain: [0.3, 0.6], per: 2.2, ba: [0.4, 0.9], passes: [1, 2], bleed: 0, bite: [0.55, 0.85] },
  tint: { cols: ['rose', 'blush', 'mauve', 'terra', 'olive'], a: [0.35, 0.6], dry: [0.05, 0.25], gain: [0.3, 0.6], per: 2, ba: [0.25, 0.6], passes: [2, 3], bleed: 0.5, bite: [0.3, 0.5] },
  gesso: { cols: ['white', 'ivory', 'ash'], a: [0.5, 0.85], dry: [0, 0.18], gain: [0.4, 0.7], per: 1.8, ba: [0.3, 0.6], passes: [2, 3], bleed: 0, bite: [0.3, 0.5] },
  scrape: { cols: ['white', 'ash', 'char'], a: [0.45, 0.85], dry: [0.2, 0.4], gain: [0.15, 0.35], per: 4, ba: [0.5, 1], passes: [1, 2], bleed: 0, bite: [0.4, 0.7] },   // few, thick, parallel streaks
  sumi: { cols: ['ink', 'ink', 'brownBlack', 'char'], a: [0.8, 0.98], dry: [-0.06, 0.1], gain: [0.45, 0.85], per: 1.1, ba: [0.65, 0.95], passes: [2, 3], bleed: 0.45, bite: [0.22, 0.42] },   // broad dry ink brush, dragged
  sweep: { cols: ['rose', 'mauve', 'rose', 'terra'], a: [0.45, 0.7], dry: [0, 0.12], gain: [0.4, 0.8], per: 1.6, ba: [0.35, 0.6], passes: [2, 3], bleed: 0.6, bite: [0.2, 0.35] },   // broad translucent pink sweep
  mass: { cols: ['char', 'greyBlack', 'char', 'brownBlack'], a: [0.4, 0.65], dry: [-0.05, 0.15], gain: [0.15, 0.4], per: 1.5, ba: [0.35, 0.65], passes: [2, 3], bleed: 0.3, bite: [0.45, 0.75] },   // broad dry block
};

function randArr(r, n) {
  const a = new Float32Array(n);
  loopFor(0, (k) => k < n, (k) => k + 1, (k) => { a[k] = r.next(); });
  return a;
}

function smooth1(a, t) {                           // smooth 1D noise read from a random array (t >= 0)
  const x = t % (a.length - 1), i = Math.floor(x), f = smoothFade(x - i);
  return a[i] + (a[i + 1] - a[i]) * f;
}

function rgba(c, a) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`; }

// Spine points [x, y, angle], 3 px apart. The angle drifts so no stroke is straight or evenly curved.
function brushSpine(r, x, y, ang, len, bend) {
  const n = Math.max(6, Math.round(len / 3)), pts = [];
  const f1 = r.range(0.4, 1.4), f2 = r.range(1.5, 4), p1 = r.range(0, TWO_PI), p2 = r.range(0, TWO_PI);
  const b2 = bend * r.range(0.1, 0.35), hook = r.range(-1.2, 1.2) * bend;
  loopFor(0, (i) => i <= n, (i) => i + 1, (i) => {
    const t = i / n, a = ang + bend * (Math.sin(f1 * Math.PI * t + p1) - Math.sin(p1)) + b2 * Math.sin(f2 * TWO_PI * t + p2) + hook * t * t * t * t;
    pts.push([x, y, a]);
    x += Math.cos(a) * 3; y += Math.sin(a) * 3;
  });
  return pts;
}

// Width along the stroke: quick press, wobbling swell, long taper.
function brushWidths(r, n, W) {
  const ws = new Float32Array(n + 1), wob = randArr(r, 12), jit = randArr(r, 40), atk = r.range(0.01, 0.06), rel = r.range(0.08, 0.4), sh = r.range(0.2, 0.7);
  loopFor(0, (i) => i <= n, (i) => i + 1, (i) => {
    const t = i / n, press = Math.pow(clamp01(t / atk), 0.3) * Math.pow(clamp01((1 - t) / rel), sh);   // blunt start, short lift
    ws[i] = W * press * (0.7 + 0.45 * smooth1(wob, t * 6) + 0.06 * (jit[i % 40] - 0.5));
  });
  return ws;
}

// A broad flat brush: nearly constant width, so the ends are cut off and frayed rather than round.
function blockWidths(r, n, W) {
  const ws = new Float32Array(n + 1), wob = randArr(r, 12);
  loopFor(0, (i) => i <= n, (i) => i + 1, (i) => { ws[i] = W * (0.85 + 0.25 * smooth1(wob, i / n * 5)); });
  return ws;
}

function brushMark(r, kind, x, y, ang, len, W, bend) {
  const sp = MARK_SPEC[kind], pts = brushSpine(r, x, y, ang, len, bend), n = pts.length - 1;
  const N = Math.round(Math.max(4, Math.min(96, W / sp.per))), bristles = [];
  loopFor(0, (b) => b < N, (b) => b + 1, (b) => {
    const fray = kind === 'mass' || kind === 'scrape' || kind === 'sumi' ? 0.12 : 0.06;   // each bristle touches down and lifts off at its own point
    bristles.push({ off: (b / (N - 1)) * 2 - 1 + r.range(-1, 1) / N, lw: Math.max(0.7, (W / N) * r.range(1.1, 2.4)), load: r.next(), a: r.range(sp.ba[0], sp.ba[1]), gaps: randArr(r, 48), ph: r.range(0, 6), t0: r.range(0, fray), t1: 1 - r.range(0, fray * 1.6) });
  });
  return {
    render: 'brush', pts, n, W, ws: kind === 'mass' ? blockWidths(r, n, W) : brushWidths(r, n, W), bristles, col: PAINT[r.pick(sp.cols)], alpha: r.range(sp.a[0], sp.a[1]) * (r.chance(0.18) ? 0.35 : 1),   // some marks are almost invisible
    passes: sp.passes[0] + r.int(sp.passes[1] - sp.passes[0] + 1), bleed: r.chance(sp.bleed), bite: r.range(sp.bite[0], sp.bite[1]), seed: r.int(1e6), dry0: r.range(sp.dry[0], sp.dry[1]), gain: r.range(sp.gain[0], sp.gain[1]),
    gapF: kind === 'scrape' || kind === 'mass' ? r.range(0.012, 0.035) : kind === 'sumi' || kind === 'sweep' ? r.range(0.015, 0.04) : r.range(0.04, 0.12), edge: randArr(r, 24), dryGrid: randArr(r, 8 * 48), erase: false, dur: Math.round(Math.max(5, Math.min(34, len / r.range(45, 85)))),   // broad brushes get long dry streaks
  };
}

function lineMark(pts, ws, col, dur) { return { render: 'line', pts, n: pts.length - 1, ws, col, dur }; }

function washMark(r, x, y, ang, len, W, col) {
  const pts = brushSpine(r, x, y, ang, len, r.range(0.2, 0.6)), np = pts.length - 1;
  return { render: 'wash', pts, np, ws: brushWidths(r, np, W), col, alpha: r.range(0.05, 0.09), rng: new Rng(r.int(1e9)), n: 8, dur: 18 };
}

function splatMark(r, x, y, spread, col) {
  const dots = [];
  repeat(8 + r.int(30), () => {
    const a = r.range(0, TWO_PI), d = spread * Math.pow(r.next(), 0.7), rad = 0.6 + 7 * Math.pow(r.next(), 3);
    dots.push([x + Math.cos(a) * d, y + Math.sin(a) * d, rad, a, 1 + r.next() * 1.5 * (d / spread)]);
  });
  return { render: 'splat', dots, col, alpha: r.range(0.75, 1), n: 1, dur: 1 };
}

function dripMark(r, x, y, W, col) {
  const len = r.range(25, 160), n = Math.round(len / 3), pts = [], ws = new Float32Array(n + 1);
  let px = x;
  loopFor(0, (i) => i <= n, (i) => i + 1, (i) => { px += r.range(-0.3, 0.3); pts.push([px, y + i * 3, Math.PI / 2]); ws[i] = W * (1 - 0.45 * i / n); });
  return Object.assign(lineMark(pts, ws, col, Math.round(r.range(10, 30))), { bulb: W * r.range(0.6, 1.1) });
}

// ---------- the plan for one run ----------
// Brushwork lives only on the kitchen side: a mark that would reach further left is slid right.
const BRUSH_MIN_X = 0.6;
function keepRight(m) {
  const minX = BRUSH_MIN_X * CANVAS_W, xs = m.dots ? m.dots.map((d) => d[0]) : m.pts ? m.pts.map((p) => p[0]) : null;
  if (!xs) { return m; }
  const dx = Math.max(0, minX - Math.min(...xs));
  if (dx > 0) { (m.dots || m.pts).forEach((p) => { p[0] += dx; }); }
  return m;
}

// Painters mostly drag up/down or across; only some strokes go any which way.
function gestureAngle(r) {
  const p = r.next();
  return p < 0.4 ? HALF_PI * (r.chance(0.5) ? 1 : -1) + r.range(-0.35, 0.35) : p < 0.7 ? (r.chance(0.5) ? 0 : Math.PI) + r.range(-0.35, 0.35) : r.range(0, TWO_PI);
}

function planPaint(r, T) {
  const marks = [], W = CANVAS_W, H = CANVAS_H;
  const add = (m, start) => { keepRight(m); marks.push(Object.assign(m, { start: Math.max(T.paint, Math.round(start)), top: true, drawn: 0 })); return m; };   // all painted live, over the tiles
  const early = () => r.range(T.paint, T.paint + T.paintDur * 0.4), late = () => r.range(T.paint + 20, T.paint + T.paintDur * 0.95);   // brushwork waits until the tiles have cracked
  // Brushwork supports the wear; it never replaces the tiles. A few BROAD dry-ink strokes, dragged
  // mostly across the page, gathered towards the kitchen and the lower-left corner; wide translucent
  // pink sweeps; splatters around the ink. About a third of the marks lie behind the tile pieces.
  const over = () => true;
  const kx = () => r.range(0.6, 1.02) * W, ky = () => r.range(-0.02, 1.02) * H, flat = () => r.range(-0.45, 0.25) + (r.chance(0.5) ? 0 : Math.PI);
  // 1. broad dry-ink strokes (the reference's main brushwork)
  repeat(3 + r.int(2), () => {
    const m = add(brushMark(r, 'sumi', kx(), ky(), flat(), r.range(260, 700), r.range(55, 130), r.range(0.05, 0.25)), r.chance(0.3) ? early() : late());
    dripsFrom(r, m, add);
    if (r.chance(0.6)) { const e = m.pts[Math.floor(m.n * r.range(0.3, 1))]; add(splatMark(r, e[0], e[1], r.range(40, 110), m.col), m.start + m.dur, m.top); }
  });
  repeat(1 + r.int(2), () => add(brushMark(r, 'sumi', kx(), r.range(0, 0.45) * H, HALF_PI + gauss(r, 0.15), r.range(120, 260), r.range(45, 90), 0.08), late(), over()));   // short vertical drags with drips
  // 2. broad translucent pink sweeps
  repeat(2 + r.int(2), () => add(brushMark(r, 'sweep', r.range(0.6, 0.95) * W, r.range(0, 1) * H, flat(), r.range(250, 550), r.range(60, 130), r.range(0.05, 0.3)), r.range(T.paint, T.paint + T.paintDur * 0.6), true));
  // 3. soft pink / terracotta washes, half of them over the tiles
  repeat(4 + r.int(3), () => add(Object.assign(washMark(r, r.range(0.6, 1) * W, r.range(0, 1) * H, r.range(0, TWO_PI), r.range(200, 500), r.range(120, 260), r.pick([DUSTYROSE, BLUSH, ANTIQUEPINK, DUSTYROSE, TERRACOTTA, AOLIVE])), { alpha: r.range(0.03, 0.05) }), early()));
  // 4. ink splatters and a little dense pigment in the kitchen
  repeat(3 + r.int(3), () => add(splatMark(r, kx(), ky(), r.range(30, 90), PAINT[r.pick(['ink', 'brownBlack'])]), r.chance(0.4) ? early() : late(), over()));
  add(brushMark(r, 'mass', r.range(0.72, 1) * W, r.range(0.05, 0.6) * H, HALF_PI + gauss(r, 0.2), r.range(70, 160), r.range(45, 80), 0.1), late());
  // 5. a pale veil (no thin strokes or scrapes: the cracks are the only fine lines)
  add(Object.assign(washMark(r, r.range(0.65, 1) * W, r.range(0, 1) * H, r.range(0, TWO_PI), r.range(250, 600), r.range(150, 300), [240, 228, 222]), { alpha: r.range(0.035, 0.06) }), late(), true);
  marks.push(...planWear(r, T));                  // peeling (the cracks are inside the tiles)
  marks.forEach((m) => { m.drawn = 0; });
  return marks;
}

// Paint running down from the wettest part of a heavy stroke.
function dripsFrom(r, m, add) {
  repeat(r.int(3), () => {
    const i = Math.floor(r.range(0.1, 0.6) * m.n), p = m.pts[i], w = m.ws[i];
    if (w < 8) { return; }
    add(dripMark(r, p[0] + r.range(-0.3, 0.3) * w, p[1] + w * 0.3, Math.max(1.5, w * r.range(0.08, 0.18)), m.col), m.start + m.dur * i / m.n + 3, m.top);
  });
}

// ---------- painting, a few segments per frame ----------
function paintMarks(sc, t) {
  for (const m of sc.paint) {
    if (m.done || t < m.start) { continue; }
    const k = clamp01((t - m.start + 1) / m.dur), i1 = Math.round(k * m.n), ctx = (m.top ? sc.top : sc.ground).drawingContext;
    if (!m.top) { m.erase = false; m.under = true; }   // behind the pieces: only shows in the gaps
    if (i1 > m.drawn) { ctx.save(); RENDER[m.render](ctx, m, m.drawn, i1); ctx.restore(); m.drawn = i1; }
    if (k >= 1) { m.done = true; }
  }
}

// Point across the stroke: off = -1 (one edge) .. 1 (other edge).
function bristleXY(m, i, off) {
  const p = m.pts[i], w = m.ws[i] * 0.5;
  return [p[0] - Math.sin(p[2]) * off * w, p[1] + Math.cos(p[2]) * off * w];
}

// A brush mark is never one filled shape. It is built from:
//   bleed   a soft, blurred halo of thin ink around loaded strokes, with darker pools
//   passes  several translucent passes of bristle paths; each bristle is a short run of
//           segments whose width follows the local pressure and whose opacity changes run
//           to run, broken wherever that bristle runs dry, so pigment builds up unevenly
//   grit    loose particles and flecks along the edges
//   bite    the paper's tooth bitten back out of the paint (a speckle pattern erased), so the
//           mark sits in the texture of the sheet rather than on top of it
function renderBrush(ctx, m, i0, i1) {
  if (i1 <= i0) { return; }
  if (m.erase) { ctx.globalCompositeOperation = 'destination-out'; }   // scraping: the paint underneath comes away
  if (m.bleed && !m.erase) { brushBleed(ctx, m, i0, i1); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  loopFor(0, (pass) => pass < m.passes, (pass) => pass + 1, (pass) => { bristlePass(ctx, m, i0, i1, pass); });
  if (!m.erase) { edgeGrit(ctx, m, i0, i1); if (!m.under) { paperBite(ctx, m, i0, i1); } }
}

function bristlePass(ctx, m, i0, i1, pass) {
  m.bristles.forEach((b, bi) => {
    if (pass > 0 && (bi + pass) % 2) { return; }                         // later passes only reload some bristles
    const off = b.off + (pass ? (hash01(bi, pass + m.seed) - 0.5) * 0.12 : 0), run = 4 + Math.floor(b.ph);
    let pen = false;
    ctx.beginPath();
    loopFor(i0, (i) => i < i1, (i) => i + 1, (i) => {
      const t = i / m.n;
      if (t < b.t0 || t > b.t1) { if (pen) { bristleStroke(ctx, m, b, i, pass); pen = false; } return; }
      const dry = m.dry0 + m.gain * Math.pow(t, 1.5) + 0.5 * Math.pow(Math.abs(b.off), 4) - b.load * 0.2 + pass * 0.08;
      const wet = dryClump(m, b.off, i * m.gapF * 0.7) * 0.7 + smooth1(b.gaps, i * m.gapF * 2 + b.ph + pass * 3) * 0.3 + (hash01(i * 131 + bi, m.seed) - 0.5) * 0.14;
      if (wet < dry) { if (pen) { bristleStroke(ctx, m, b, i, pass); pen = false; } return; }
      if (pen && (i + bi) % run === 0) { bristleStroke(ctx, m, b, i, pass); pen = false; }
      const p = bristleXY(m, i, off), q = bristleXY(m, i + 1, off);
      if (!pen) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); pen = true; }
      ctx.lineTo(q[0], q[1]);
    });
    if (pen) { bristleStroke(ctx, m, b, i1, pass); }
  });
}

function bristleStroke(ctx, m, b, i, pass) {      // width from the pressure here, opacity varies run to run
  const pr = m.ws[Math.min(m.n, i)] / m.W, flick = 0.65 + 0.7 * hash01(i * 7 + b.ph * 100, m.seed + pass);
  ctx.strokeStyle = rgba(m.col, m.alpha * b.a * flick);
  ctx.lineWidth = Math.max(0.5, b.lw * (0.45 + 0.75 * pr)); ctx.stroke();
}

function brushBleed(ctx, m, i0, i1) {
  ctx.save();                                       // soft halo: a few widening, very thin strokes (no blur filter: it is too slow per frame)
  ctx.beginPath(); ctx.moveTo(m.pts[i0][0], m.pts[i0][1]);
  loopFor(i0 + 1, (i) => i <= i1, (i) => i + 1, (i) => { ctx.lineTo(m.pts[i][0], m.pts[i][1]); });
  ctx.lineCap = 'round';
  [1.05, 1.25, 1.5].forEach((k) => { ctx.strokeStyle = rgba(m.col, 0.028); ctx.lineWidth = m.W * k; ctx.stroke(); });
  loopFor(i0, (i) => i < i1, (i) => i + 1, (i) => {                 // concentrated pools of ink
    if (hash01(i, m.seed + 11) > 0.96) { const p = bristleXY(m, i, (hash01(i, m.seed + 12) - 0.5) * 1.2); ctx.fillStyle = rgba([10, 8, 8], 0.35); ctx.beginPath(); ctx.ellipse(p[0], p[1], m.ws[i] * 0.3 + 2, m.ws[i] * 0.15 + 1.5, m.pts[i][2], 0, TWO_PI); ctx.fill(); }
  });
  ctx.restore();
}

function edgeGrit(ctx, m, i0, i1) {
  ctx.fillStyle = rgba(m.col, m.alpha * 0.8);
  loopFor(i0, (i) => i < i1, (i) => i + 1, (i) => {
    const h = hash01(i, m.seed + 21);
    if (h > 0.55 || m.ws[i] < 2) { return; }
    const side = h < 0.27 ? -1 : 1, p = bristleXY(m, i, side * (0.95 + hash01(i, m.seed + 22) * 0.4)), sz = 0.6 + hash01(i, m.seed + 23) * 1.8;
    ctx.globalAlpha = 0.3 + hash01(i, m.seed + 24) * 0.7; ctx.fillRect(p[0], p[1], sz, sz * 0.8);
  });
  ctx.globalAlpha = 1;
}

let TOOTH = null;                                  // a repeating speckle tile: the paper's tooth
function toothPattern(ctx) {
  if (!TOOTH) {
    const g = makeG(160, 160), r = new Rng(77);
    g.noStroke();
    repeat(2600, () => { g.fill(0, r.range(80, 255)); const s = r.range(0.8, 2.6); g.ellipse(r.range(0, 160), r.range(0, 160), s, s * r.range(0.5, 1.2)); });
    TOOTH = ctx.createPattern(g.elt, 'repeat');
  }
  return TOOTH;
}

function paperBite(ctx, m, i0, i1) {
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = m.bite;
  ctx.beginPath();
  loopFor(i0, (i) => i <= i1, (i) => i + 1, (i) => { const p = bristleXY(m, i, -1.1); ctx.lineTo(p[0], p[1]); });
  loopFor(i1, (i) => i >= i0, (i) => i - 1, (i) => { const p = bristleXY(m, i, 1.1); ctx.lineTo(p[0], p[1]); });
  ctx.closePath(); ctx.fillStyle = toothPattern(ctx); ctx.fill();
  ctx.restore();
}

// Dry patches come in clumps: neighbouring bristles share one coarse 2D noise grid (8 across x 48 along).
function dryClump(m, off, s) {
  const gx = (off + 1) * 0.5 * 6.999, x0 = Math.max(0, Math.min(6, Math.floor(gx))), fx = smoothFade(clamp01(gx - x0));
  const gy = s % 47, y0 = Math.floor(gy), fy = smoothFade(gy - y0), g = m.dryGrid, at = (x, y) => g[y * 8 + x];
  const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx, bot = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
  return top + (bot - top) * fy;
}

function renderLine(ctx, m, i0, i1) {
  ctx.lineCap = 'round'; ctx.strokeStyle = rgba(m.col, 1);
  loopFor(i0, (i) => i < i1, (i) => i + 1, (i) => {
    ctx.lineWidth = m.ws[i]; ctx.beginPath(); ctx.moveTo(m.pts[i][0], m.pts[i][1]); ctx.lineTo(m.pts[i + 1][0], m.pts[i + 1][1]); ctx.stroke();
  });
  if (m.bulb && i1 >= m.n) { const e = m.pts[m.n]; ctx.fillStyle = rgba(m.col, 1); ctx.beginPath(); ctx.ellipse(e[0], e[1], m.bulb, m.bulb * 1.25, 0, 0, TWO_PI); ctx.fill(); }
}

// Diluted ink: the whole shape laid down in thin passes; pigment collects at the wet edge.
function renderWash(ctx, m, i0, i1) {
  loopFor(i0, (p) => p < i1, (p) => p + 1, (p) => {
    const jl = randArr(m.rng, 16), jr = randArr(m.rng, 16), sx = m.rng.range(-4, 4), sy = m.rng.range(-4, 4);
    ctx.beginPath();
    loopFor(0, (i) => i <= m.np, (i) => i + 1, (i) => { const q = bristleXY(m, i, -(0.7 + 0.5 * smooth1(jl, i * 0.04))); ctx.lineTo(q[0] + sx, q[1] + sy); });
    loopFor(m.np, (i) => i >= 0, (i) => i - 1, (i) => { const q = bristleXY(m, i, 0.7 + 0.5 * smooth1(jr, i * 0.04)); ctx.lineTo(q[0] + sx, q[1] + sy); });
    ctx.closePath();
    ctx.fillStyle = rgba(m.col, m.alpha); ctx.fill();
    ctx.strokeStyle = rgba(m.col, m.alpha * 1.6); ctx.lineWidth = 1.3; ctx.stroke();
  });
}

function renderSplat(ctx, m) {
  ctx.fillStyle = rgba(m.col, m.alpha);
  for (const [x, y, rad, a, el] of m.dots) { ctx.beginPath(); ctx.ellipse(x, y, rad * el, rad, a, 0, TWO_PI); ctx.fill(); }
}

const RENDER = { brush: renderBrush, line: renderLine, wash: renderWash, splat: renderSplat, peel: renderPeel };

// ================================================================
// scrubbing: the visitor does the work
// ================================================================
/* Hold the mouse (or a finger) and drag across the floor to scrub it. Under the brush the tiles
 * come back clean, as they were the moment they were laid: cracks, wear, paint and ink wiped off.
 * Stop, and after a moment the grime creeps back in, in blotches, faster towards the kitchen.
 * The work is never finished and leaves no trace, like the unpaid work the piece is about.
 * The scrubbing sound is made here in code (no recording): thousands of tiny crackles, filtered,
 * following the hand: a dry papery rustle, louder and more crackly the faster you scrub, thinner
 * once a patch is clean, and panned to where you are on the floor. */
const SCRUB = {
  cell: 4,              // the clean/dirty map is kept at 1/4 size (soft edges when enlarged)
  radius: 66,           // brush radius (px)
  power: 0.2,           // how much one pass cleans (a few passes to clean a patch fully)
  delay: 0.5 * FPS,     // frames after the hand stops before the grime starts coming back
  back: 3.5 * FPS,      // frames for a clean patch by the door to get dirty again; at the kitchen end about 4x quicker
};
const SCRUB_IN = { down: false, pts: [], dx: 0, dy: 0 };   // pointer input, gathered between frames
let SCRUB_COMP = null;                                    // working canvas for the cleaned patch

// Pointer position in canvas pixels (the canvas is scaled to fill the window, cropping its edges).
function canvasPoint(el, e) {
  const b = el.getBoundingClientRect(), s = Math.max(b.width / CANVAS_W, b.height / CANVAS_H);
  return [(e.clientX - b.left - (b.width - CANVAS_W * s) / 2) / s, (e.clientY - b.top - (b.height - CANVAS_H * s) / 2) / s];
}

function scrubInput(el) {
  el.style.touchAction = 'none';                  // a finger scrubs instead of scrolling the page
  el.style.cursor = 'grab';
  const I = SCRUB_IN;
  el.addEventListener('pointerdown', (e) => {
    I.down = true; I.pts = [canvasPoint(el, e)];
    if (el.setPointerCapture) { el.setPointerCapture(e.pointerId); }
    el.style.cursor = 'grabbing';
    scrubSoundStart(); startAudio();
  });
  el.addEventListener('pointermove', (e) => { if (I.down) { I.pts.push(canvasPoint(el, e)); } });
  const up = () => { I.down = false; el.style.cursor = 'grab'; };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, up));
}

// The clean/dirty map for one piece (made the first time someone scrubs).
function makeScrub(sc) {
  const c = SCRUB.cell, cw = Math.ceil(CANVAS_W / c), ch = Math.ceil(CANVAS_H / c), n = cw * ch, r = new Rng(sc.seed * 5 + 3);
  const big = noiseField(cw, ch, 14, r), small = noiseField(cw, ch, 3, r), grit = new Float32Array(n), rate = new Float32Array(n);
  each4(n, (q) => {
    grit[q] = clamp01((big[q] * 0.7 + small[q] * 0.3 - 0.2) * 1.6);   // where dirt clings: cleans slower, comes back first
    const u = sc.house.u(((q % cw) + 0.5) * c, (Math.floor(q / cw) + 0.5) * c);
    rate[q] = (1 + 3 * u * u) / SCRUB.back;                            // much quicker near the work
  });
  const can = document.createElement('canvas'); can.width = cw; can.height = ch;
  const cx = can.getContext('2d');
  return { cw, ch, m: new Float32Array(n), grit, rate, can, cx, img: cx.createImageData(cw, ch), area: null, last: -1e9, wet: 0 };
}

// The floor as it was when the last tile went down (ground + freshly laid tiles).
function cleanSnapshot(sc) {
  const c = document.createElement('canvas'); c.width = CANVAS_W; c.height = CANVAS_H;
  const x = c.getContext('2d'), el = (g) => g.canvas || g.elt;
  x.drawImage(el(sc.ground), 0, 0); x.drawImage(el(sc.floorLayer), 0, 0);
  return c;
}

// One dab of the brush at (x, y): cells near the centre get the most.
function scrubDab(s, x, y, k) {
  const c = SCRUB.cell, R = SCRUB.radius / c, cx = x / c, cy = y / c;
  const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(s.cw - 1, Math.ceil(cx + R));
  const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(s.ch - 1, Math.ceil(cy + R));
  if (x1 < x0 || y1 < y0) { return; }
  repeat(y1 - y0 + 1, (j) => {
    const y = y0 + j, dy = y + 0.5 - cy;
    ixs(x1 - x0 + 1).forEach((i) => {
      const dx = x0 + i + 0.5 - cx, d = Math.sqrt(dx * dx + dy * dy) / R;
      if (d >= 1) { return; }
      const q = y * s.cw + x0 + i;
      s.m[q] = Math.min(1, s.m[q] + SCRUB.power * k * smoothFade(1 - d) * (1.2 - 0.6 * s.grit[q]));
    });
  });
  const a = s.area;
  s.area = a ? [Math.min(a[0], x0), Math.min(a[1], y0), Math.max(a[2], x1), Math.max(a[3], y1)] : [x0, y0, x1, y1];
}

// A stroke from a to b: dabs along it, a little uneven like bristles. Returns its length.
function scrubStroke(s, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), gap = SCRUB.radius * 0.3;
  if (len < 0.5) { return 0; }
  const n = Math.ceil(len / gap), k = len / n / gap;
  repeat(n, (i) => {
    const f = (i + 1) / n;
    scrubDab(s, a[0] + dx * f + random(-4, 4), a[1] + dy * f + random(-4, 4), k * random(0.6, 1.25));
  });
  return len;
}

// Let the grime creep back, and turn the map into a mask (clean only where the dirt has gone).
function scrubSettle(s) {
  if (!s.area) { return; }
  const [x0, y0, x1, y1] = s.area, idle = frameCount - s.last > SCRUB.delay, d = s.img.data, n = [s.cw, s.ch, -1, -1];
  repeat(y1 - y0 + 1, (j) => {
    const y = y0 + j;
    ixs(x1 - x0 + 1).forEach((i) => {
      const x = x0 + i, q = y * s.cw + x;
      let v = s.m[q];
      if (idle && v > 0) { v = Math.max(0, v - s.rate[q]); s.m[q] = v; }
      d[q * 4 + 3] = clamp01((v - 0.45 * s.grit[q]) * 2.4) * 255;   // dirtier spots need more scrubbing to show clean
      if (v > 0) { n[0] = Math.min(n[0], x); n[1] = Math.min(n[1], y); n[2] = Math.max(n[2], x); n[3] = Math.max(n[3], y); }
    });
  });
  s.area = n[2] < 0 ? null : n;
}

// Lay the clean floor over the picture through the mask (only the part that is being worked on).
function scrubDraw(s, clean, area) {
  const c = SCRUB.cell, x0 = Math.max(0, area[0] - 2), y0 = Math.max(0, area[1] - 2);
  const w = Math.min(s.cw - 1, area[2] + 2) - x0 + 1, h = Math.min(s.ch - 1, area[3] + 2) - y0 + 1;
  const X = x0 * c, Y = y0 * c, W = w * c, H = h * c;
  s.cx.putImageData(s.img, 0, 0, x0, y0, w, h);
  if (!SCRUB_COMP || SCRUB_COMP.width < W || SCRUB_COMP.height < H) {   // just big enough for the patch
    SCRUB_COMP = scratchCanvas(Math.max(W, SCRUB_COMP ? SCRUB_COMP.width : 0), Math.max(H, SCRUB_COMP ? SCRUB_COMP.height : 0));
  }
  const k = SCRUB_COMP.getContext('2d');
  k.clearRect(0, 0, W, H);
  k.imageSmoothingEnabled = true;
  k.drawImage(s.can, x0, y0, w, h, 0, 0, W, H);   // the small mask, enlarged smoothly
  k.globalCompositeOperation = 'source-in'; k.drawImage(clean, X, Y, W, H, 0, 0, W, H); k.globalCompositeOperation = 'source-over';
  const ctx = drawingContext;
  ctx.save();
  ctx.drawImage(SCRUB_COMP, 0, 0, W, H, X, Y, W, H);
  if (s.wet > 0.02) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.08 * s.wet; ctx.drawImage(SCRUB_COMP, 0, 0, W, H, X, Y, W, H); }   // still wet, then dries
  ctx.restore();
}

// Each frame: take in the hand's strokes, let the dirt return, draw, and drive the sound.
function scrubFrame(sc, t) {
  const I = SCRUB_IN;
  if (!sc.clean && t >= sc.timeline.wear - 1 && sc.floor.pieces.every((p) => p.cur >= 0)) { sc.clean = cleanSnapshot(sc); }   // the floor with every tile down, before any wear
  let moved = 0, accent = 0;
  if (I.pts.length > 1) {
    const s = sc.scrub || (sc.scrub = makeScrub(sc));
    I.pts.slice(1).forEach((b, i) => {
      const a = I.pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
      moved += scrubStroke(s, a, b);
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        if (dx * I.dx + dy * I.dy < 0) { accent = 1; }   // the brush turns back: a harder rub
        I.dx = dx; I.dy = dy;
      }
    });
    s.last = frameCount; s.wet = 1;
  }
  const p = I.pts[I.pts.length - 1], s = sc.scrub;
  I.pts = I.down && p ? [p] : [];
  const here = s && p ? s.m[Math.min(s.ch - 1, Math.max(0, Math.floor(p[1] / SCRUB.cell))) * s.cw + Math.min(s.cw - 1, Math.max(0, Math.floor(p[0] / SCRUB.cell)))] : 0;
  scrubSound(I.down ? moved : 0, p ? p[0] : CANVAS_W / 2, p ? sc.house.u(p[0], p[1]) : 0, here, accent);
  if (!s) { return; }
  const area = s.area;
  scrubSettle(s);
  if (sc.clean && area) { scrubDraw(s, sc.clean, area); }
  s.wet *= 0.95;
}

// ---------- the scrubbing sound (Web Audio, generated) ----------
// Like rubbing a dry cloth over paper: not a steady hiss (that sounds like wind) but thousands of
// tiny crackles, each a few milliseconds long, with now and then a bigger crinkle. Two seconds of
// that are made once and looped; the hand sets how fast it plays (more crackles when you rub
// faster), how loud and how bright it is, and where it sits between the speakers.
const SCRUB_SOUND = {};
function scrubSoundStart() {
  const S = SCRUB_SOUND, AC = window.AudioContext || window.webkitAudioContext;
  if (!S.ac && AC) {
    const ac = new AC(), sr = ac.sampleRate, buf = ac.createBuffer(1, sr * 2, sr), d = buf.getChannelData(0);
    const fast = Math.pow(0.001, 1 / (0.0025 * sr)), slow = Math.pow(0.001, 1 / (0.012 * sr));   // crackles die in 2.5 ms, crinkles in 12 ms
    let tick = 0, crinkle = 0;
    d.forEach((_, i) => {
      if (Math.random() < 650 / sr) { tick = Math.max(tick, 0.15 + Math.pow(Math.random(), 3) * 0.85); }   // ~650 fibres catching a second
      if (Math.random() < 9 / sr) { crinkle = Math.max(crinkle, 0.35 + Math.random() * 0.5); }              // ~9 creases giving way
      tick *= fast; crinkle *= slow;
      d[i] = (Math.random() * 2 - 1) * (0.02 + tick + crinkle * 0.8);
    });
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1100; hp.Q.value = 0.5;    // no rumble: paper is light
    const bright = ac.createBiquadFilter(); bright.type = 'peaking'; bright.frequency.value = 4200; bright.Q.value = 0.9; bright.gain.value = 4;
    const top = ac.createBiquadFilter(); top.type = 'lowpass'; top.frequency.value = 8500;              // not harsh
    const comp = ac.createDynamicsCompressor();                                                        // the loud crinkles stay below clipping
    comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = 0.002; comp.release.value = 0.12; comp.knee.value = 6;
    const amp = ac.createGain(), out = ac.createGain();
    const panner = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    amp.gain.value = 0; out.gain.value = 0.75;
    src.connect(hp); hp.connect(bright); bright.connect(top); top.connect(amp); amp.connect(comp); comp.connect(out); out.connect(panner); panner.connect(ac.destination);
    src.start();
    Object.assign(S, { ac, src, hp, bright, amp, panner });
  }
  if (S.ac && S.ac.state === 'suspended') { S.ac.resume(); }
}

function scrubSound(speed, x, u, clean, accent) {
  const S = SCRUB_SOUND;
  if (!S.ac) { return; }
  const now = S.ac.currentTime, lv = clamp01(speed / 70), on = lv > 0.02 ? 1 : 0;
  const flick = 0.55 + Math.random() * 0.9;                           // the rub catches and slips
  S.amp.gain.setTargetAtTime(on * (Math.pow(lv, 0.6) * (1 - 0.4 * clean) * flick + accent * 0.35), now, on ? 0.012 : 0.05);
  S.src.playbackRate.setTargetAtTime(0.7 + 0.8 * lv + 0.15 * u, now, 0.03);   // faster rubbing: more, sharper crackles
  S.hp.frequency.setTargetAtTime(900 + 900 * clean + 400 * u, now, 0.05);     // a clean patch sounds thinner
  S.bright.gain.setTargetAtTime(2 + 6 * lv, now, 0.05);
  if (S.panner.pan) { S.panner.pan.setTargetAtTime((x / CANVAS_W) * 1.4 - 0.7, now, 0.05); }
}

// ================================================================
// sounds
// ================================================================
/* The sound of tape: when a kitchen tile breaks, a strip of tape is pressed over it.
 * One of my three peel-tape recordings is picked at random, at a slightly different pitch and
 * volume, so it never repeats exactly. The scrubbing sound is generated (see scrubSoundStart);
 * the kitchen room tone is played by the page round the artwork (custom/vietnam/postcard.js).
 * GPL-3.0, see LICENSE. */

const TAPE_FILES = [1, 2, 3].map((n) => `../../../sounds/tools/peel-tape-0${n}.mp3`);   // from this folder to the shared sounds
const TAPE_GAP = 0.12;            // seconds: tiles breaking together share one strip of tape
const TAPE_SOUND = { ac: null, takes: [], last: -1 };

// Browsers only allow audio after a click, so this runs when the visitor opens or presses the piece.
function startAudio() {
  const T = TAPE_SOUND, AC = window.AudioContext || window.webkitAudioContext;
  if (!T.ac && AC) {
    T.ac = new AC();
    TAPE_FILES.forEach(loadTape);
  }
  if (T.ac && T.ac.state === 'suspended') { T.ac.resume(); }
}

function loadTape(file) {
  const T = TAPE_SOUND;
  fetch(file)
    .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
    .then((data) => T.ac.decodeAudioData(data))
    .then((take) => T.takes.push(take))
    .catch(() => console.warn('sound not found:', file));
}

function playTape(vol) {
  const T = TAPE_SOUND;
  if (!T.ac || !T.takes.length || T.ac.state !== 'running' || T.ac.currentTime - T.last < TAPE_GAP) { return; }
  const src = T.ac.createBufferSource(), amp = T.ac.createGain();
  src.buffer = T.takes[Math.floor(Math.random() * T.takes.length)];
  src.playbackRate.value = 0.88 + Math.random() * 0.24;
  amp.gain.value = vol * (0.7 + Math.random() * 0.3);
  src.connect(amp); amp.connect(T.ac.destination); src.start();
  T.last = T.ac.currentTime;
}

// ================================================================
// sketch
// ================================================================
/* Từ cửa đến bếp (From the door to the kitchen)
 * A walk through a Vietnamese house told in gạch bông floor tiles: crisp and colourful at
 * the front door, cut up, re-taped and worn away towards the kitchen, where women's unpaid
 * work goes unseen. Every run builds a new set of tiles and a new collage.
 * Copyright (C) 2026 Nguyen Hoang Tue Minh, s4183536. GPL-3.0, see LICENSE. */

let GEN_SEED = 0;     // changes on every new piece, so tiles and layout differ
let scene = null;     // everything built for the current piece
let startFrame = 0;

// Show the 1920x1080 canvas scaled down to fit the window or editor preview (drawing size unchanged).
function fitToWindow(cnv) {
  document.body.style.margin = '0';
  document.body.style.overflow = 'hidden';
  cnv.style('width', '100vw'); cnv.style('height', '100vh'); cnv.style('object-fit', 'cover');   // fill the screen, cropping edges instead of stretching
  cnv.style('display', 'block');
}

function setup() {
  pixelDensity(1);
  const cnv = createCanvas(CANVAS_W, CANVAS_H);
  if (document.getElementById('stage')) { cnv.parent('stage'); }
  fitToWindow(cnv);   // optional wrapper in index.html
  scrubInput(cnv.elt);
  frameRate(FPS);
  generate();
}

function draw() {
  const frameStart = performance.now();
  if (build && (build.now || !scene)) {            // a new piece asked for now (start, R, palette keys)
    runBuild(true);
    if (build.done) { swapIn(); } else {
      if (build.sc.work) { doWork(build.sc, frameStart); }   // waiting for the paper: paint its first tiles meanwhile
      if (!scene) { return; }                      // the first piece: nothing to show until it is ready
    }
  }
  if (!overlayReady(scene)) { startFrame++; doWork(scene, frameStart); return; }   // waits (rarely) for the overlay; the clock does not start until it is there
  const sc = scene, T = sc.timeline;
  // Every tile is down before anything else happens: if some are still being laid when the laying
  // time is up (a slower machine), the clock waits here while they finish landing.
  sc.holding = frameCount - startFrame >= T.layStart + T.layDur + 12 && sc.floor.pieces.some((p) => p.cur < 0);
  if (sc.holding) { startFrame++; sc.held++; }
  const t = frameCount - startFrame;
  paintMarks(sc, t);                // brushwork is painted straight into the top layer
  updateFloor(sc, t);               // tiles printed / worn to their next stage are baked into the page first
  image(sc.ground, 0, 0);           // paper, sheets, washes, paint under the tiles
  image(sc.floorLayer, 0, 0);       // the tile pieces laid so far (including those fading in or wearing)
  drawWear(sc, t);                  // scrubbing and repairs: come in as the tiles crack
  image(sc.top, 0, 0);              // collage pieces, paint and ink on top of the floor
  updatePanels(sc, t);              // pieces still dropping in
  drawInkMarks(sc, t);              // black blots, smudges, stains
  scrubFrame(sc, t);                // the visitor's scrubbing: clean floor where they work (see scrubbing)
  // drawHand(sc, t);               // handwritten entry (turned off; the code is kept)
  drawLight(sc, t);                 // morning, evening or night light through the shutters
  image(sc.overlay, 0, 0);          // crinkled paper, grain, haze, folds
  finalGrade();
  doWork(sc, frameStart);           // paint the next pieces in the time left over this frame
  // The next piece is built during this one's last seconds (the picture is still then), one part
  // per frame, so it can start the moment this one ends.
  if (!build && t > T.end - 4 * FPS && !sc.work.length) { startBuild(false); }
  if (build && !build.done) { runBuild(t > T.end); } else if (build && build.done) { doWork(build.sc, frameStart); }   // then its first tiles are painted ahead, so it lays them at full speed
  if (t > T.end && build && build.done) { swapIn(); }
}

// ---------- making a new piece ----------
/* A piece is built in parts (sceneSteps below), so the work can be spread out:
 * - the paper (2 million pixels) is made on another core (the paper worker), always one piece ahead;
 * - while a piece plays its last seconds, the next one is built one part per frame;
 * - the first piece (and R) is built straight away, doing everything that does not need the paper
 *   while the paper is still being made. */
let build = null;                                  // the piece being built: { gen, sc, done }
let nextSeed = Math.floor(Math.random() * 1e6);
const PAPER_FNS = [Rng, clamp01, smoothFade, repeat, ixs, each4, noiseField, noiseRow, paperPixel, paperStain, stainBlot, paperPixels];
let paperWorker = null;
const paperJobs = new Map();                       // the last few papers, by piece (a palette key reuses the paper)
function requestPaper(seed) {                      // start making the paper for a piece (if it is not already)
  if (paperJobs.has(seed)) { return paperJobs.get(seed); }
  if (!paperWorker) { paperWorker = makeWorker(PAPER_FNS, 'paperPixels', 'const PAPER = ' + JSON.stringify(PAPER) + ';\n'); }
  const job = sendJob(paperWorker, seed * 29 + 11);
  paperJobs.set(seed, job);
  if (paperJobs.size > 3) { paperJobs.delete(paperJobs.keys().next().value); }
  return job;
}
function* waitForPaper(job) {                      // pauses the build until the worker has sent the paper
  if (!job.data && job.sent && performance.now() - job.t0 < 4000) { yield 'wait'; yield* waitForPaper(job); }
}
function paperOf(job) {                            // the paper's pixels (made here if the worker could not)
  if (!job.data) { job.data = paperPixels(new Rng(job.seed), CANVAS_W, CANVAS_H); }
  return job.data;
}

// As soon as the script loads (before p5 has even started), the first piece's paper and the
// overlay's worker get going on other cores.
requestPaper(nextSeed);
overlayWorker = makeWorker(OVERLAY_FNS, 'overlayGrain');

function startBuild(keepSeed) {
  if (!keepSeed) { GEN_SEED = nextSeed; nextSeed = Math.floor(Math.random() * 1e6); }
  if (PALETTE_CHOICE) { paletteNow = PALETTE_CHOICE; } else if (!keepSeed || !paletteNow) {
    const others = Object.keys(COLOUR_VERSIONS).map(Number).filter((v) => v !== paletteNow);
    paletteNow = others[Math.floor(Math.random() * others.length)];
  }
  useColourVersion(paletteNow);
  clearTileCache();
  const sc = { seed: GEN_SEED, house: pickHouse(GEN_SEED) };
  sc.ovJob = startOverlay(GEN_SEED * 31 + 17);     // starts on another core straight away
  build = { sc, gen: sceneSteps(sc, new Rng(GEN_SEED), requestPaper(GEN_SEED)), done: false };
}
// Run the build: one part, or (all) every part until it is done or has to wait for the paper.
function runBuild(all) {
  let going = true;
  repeat(all ? 200 : 1, () => {
    if (!going) { return; }
    const s = build.gen.next();
    if (s.done) { build.done = true; going = false; } else if (s.value === 'wait') { going = false; }
  });
}
function swapIn() {
  if (scene) { disposeScene(scene); }
  scene = build.sc; build = null;
  startFrame = frameCount;
  requestPaper(nextSeed);                          // the next piece's paper, made while this one plays
}
function generate(keepSeed) {                      // a new piece now (R, palette keys, start)
  if (build && !build.done) { build.gen.return(); }
  if (keepSeed && scene) { GEN_SEED = scene.seed; }  // the piece on screen (a piece may already be under way)
  startBuild(keepSeed);
  build.now = true;                                // built in the next draw(), so the key press returns at once
}

// The parts of building a piece, in order. Each `yield` is a point where a frame can be drawn
// in between; 'wait' means the paper is not there yet. Everything that does not need the paper
// comes first, so on the first load it is done while the paper is still being made.
function* sceneSteps(sc, r, paper) {
  const T = makeTimeline(), W = CANVAS_W, H = CANVAS_H;
  const ground = makeG(W, H);                       // the paper goes underneath when it arrives
  plasterSurface(r, ground);                        // the cracked painted skin everything sits on
  paperSheets(ground, r);
  yield;
  Object.assign(sc, { ground, dmg: damageField(r, sc.house) });
  yield;
  sc.fields = floorFields(r);
  yield;
  sc.floor = buildFloor(r, sc);
  // Tiny pieces are painted once, already worn, straight into the surface (no separate layers or fades).
  const tiny = sc.floor.pieces.filter((p) => p.kind !== 'door' && p.kind !== 'motif' && p.bw * p.bh < 165 * 165);
  const tinyImgs = tiny.map((p) => pieceImage(sc, p, p.dmg > 0.2 ? 2 : p.dmg > 0.04 ? 1 : 0));
  sc.floor.pieces = sc.floor.pieces.filter((p) => !tiny.includes(p));
  sc.floor.pieces.forEach((p) => { p.imgs = []; p.jobs = []; });
  floorTimeline(r, sc, T);
  yield;
  const wc = watercolour(r);                        // washes soaked into the paper
  const under = buildInkMarks(r);                   // a few stains under the tiles
  sc.ink = buildInkMarks(r);
  Object.assign(sc, { overlay: null, paint: planPaint(r, T), timeline: T, panels: [] });
  sc.paint.forEach((m) => { if (m.col) { const q = m.pts ? m.pts[0] : [m.x || 0, m.y || 0]; m.col = mapColour(m.col, q[0], q[1]); } });   // each mark's pigment, where it is laid
  sc.grade = mapColour([234, 208, 194], W / 2, H / 2);
  sc.light = buildLight(sc);
  const byLaying = sc.floor.pieces.slice().sort((a, b) => a.steps[0].t - b.steps[0].t);
  sc.work = byLaying.map((p) => jobFor(sc, p, 0));  // the tiles can be painted already (while waiting for the paper)
  yield;
  yield* recolourSteps(sc.ink, 1);
  yield* waitForPaper(paper);
  const pg = agedPaper(paperOf(paper), r), ctx = ground.drawingContext;
  ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(pg.canvas || pg.elt, 0, 0); ctx.restore(); pg.remove();
  ground.blendMode(MULTIPLY); ground.image(wc, 0, 0, W, H); ground.blendMode(BLEND); wc.remove();
  ctx.globalAlpha = 0.45; ground.image(under, 0, 0); ctx.globalAlpha = 1; under.remove();
  underPaint(r, ground);                            // a few strokes and washes the tiles are printed over
  houseGround(ground, sc);                          // dark room around a corridor, soot at a stove
  tiny.forEach((p, i) => { ctx.globalAlpha = p.op; ground.image(tinyImgs[i], p.bx, p.by); });
  ctx.globalAlpha = 1;
  yield;
  yield* recolourSteps(ground, 4);                  // the whole page into the chosen colour version, once
  sc.floorLayer = makeG(W, H);
  sc.top = makeG(W, H);
  // The pieces are painted in the background while the animation runs: first stage in laying
  // order, then the worn stages, then the collage (it is cut from the painted floor).
  const byStep = (k) => sc.floor.pieces.filter((p) => p.steps[k]).sort((a, b) => a.steps[k].t - b.steps[k].t);   // in the order they crack
  sc.work = sc.work
    .concat([wearJob(sc)])
    .concat(byStep(1).map((p) => jobFor(sc, p, 1)))
    .concat([buildCollage(new Rng(sc.seed * 7 + 101), sc, T)])
    .concat(byStep(2).map((p) => jobFor(sc, p, 2)))
    .concat([{ tasks: [() => {                        // all painted: free the working buffers
      sc.fields = null;
      clearPrints();
    }], i: 0 }]);
  sc.paint.filter((m) => !m.top).forEach((m) => {   // marks behind the tiles: already on the surface before any tile is laid
    m.under = true; m.erase = false;
    ctx.save(); RENDER[m.render](ctx, m, 0, m.n); ctx.restore();
    m.done = true;
  });
  sc.wear = null; sc.held = 0;
}

// Recolour a layer in a few bands (a frame can be drawn between them).
function* recolourSteps(g, bands) {
  const ctx = g.drawingContext, w = g.canvas ? g.canvas.width : g.elt.width, h = g.canvas ? g.canvas.height : g.elt.height;
  const data = ctx.getImageData(0, 0, w, h);
  yield* recolourBand(data.data, w, h, Math.ceil(h / bands), 0);
  ctx.putImageData(data, 0, 0);
}
function* recolourBand(d, w, h, bh, y0) {
  if (y0 >= h) { return; }
  const rows = Math.min(bh, h - y0);
  recolourData(d.subarray(y0 * w * 4, (y0 + rows) * w * 4), w, rows, 0, y0);
  yield;
  yield* recolourBand(d, w, h, bh, y0 + bh);
}

// Painted straight onto the paper before the floor is printed over it, so the tiles sit on top.
function underPaint(r, g) {
  const W = CANVAS_W, H = CANVAS_H, marks = [];
  repeat(2 + r.int(2), () => marks.push(Object.assign(washMark(r, r.range(0.1, 1) * W, r.range(0, 1) * H, r.range(0, TWO_PI), r.range(200, 500), r.range(120, 260), r.pick([ROSE, OLIVE, DEEPROSE, RUST])), { alpha: r.range(0.04, 0.07) })));
  for (const m of marks) { const ctx = g.drawingContext; ctx.save(); RENDER[m.render](ctx, m, 0, m.n); ctx.restore(); }
}

// Large torn sheets of slightly different papers, pasted under the floor.
function paperSheets(g, r) {
  const ctx = g.drawingContext, tones = [[236, 222, 200], [226, 204, 186], [232, 210, 198], [220, 198, 182], [240, 228, 210]];
  repeat(5 + r.int(4), () => {
    const w = r.range(300, 900), h = r.range(250, 700), x = r.range(-0.1, 1) * CANVAS_W - w / 2, y = r.range(-0.1, 1) * CANVAS_H - h / 2;
    const pts = tornPoints(r, w, h).map(([px, py]) => [px + x, py + y]);
    ctx.save(); setShadow(ctx, 0.1); tracePath(ctx, pts, 0, 0); ctx.fillStyle = rgba(r.pick(tones), r.range(0.35, 0.6)); ctx.fill(); ctx.restore();
    tracePath(ctx, pts, 0, 0); ctx.strokeStyle = rgba(WARMW, 0.75); ctx.lineWidth = r.range(1.5, 3); ctx.stroke();
  });
}

function makeTimeline() {
  // The tiles are laid one by one over ~0.7 s (left to right), then a short pause, then 13 s of wear
  // and a 5 s hold. The wear comes in two parts: first the tiles crack and the plaster peels (4 s),
  // then the brushwork and ink go on (9 s).
  const layStart = 4, layDur = 20, wear = layStart + layDur + 6, wearDur = 13 * FPS, crackDur = 4 * FPS;
  return { layStart, layDur, wear, wearDur, crackDur, paint: wear + crackDur, paintDur: wearDur - crackDur, end: wear + wearDur + 5 * FPS };
}

function disposeScene(sc) {
  sc.ground.remove();
  sc.floorLayer.remove();
  sc.top.remove();
  if (sc.overlay) { sc.overlay.remove(); }
  sc.ink.remove();
  if (sc.clean) { sc.clean.width = 0; }
  if (sc.hand) { sc.hand.g.remove(); }
}

function mousePressed() { startAudio(); }

function keyPressed() {
  if (key === 'r' || key === 'R') { generate(); }
  if (COLOUR_VERSIONS[key]) { PALETTE_CHOICE = Number(key); generate(true); }   // same composition, another palette
  if (key === '0') { PALETTE_CHOICE = 0; generate(); }                          // back to a random palette per piece
  if (key === 'f' || key === 'F') { fullscreen(!fullscreen()); }
}