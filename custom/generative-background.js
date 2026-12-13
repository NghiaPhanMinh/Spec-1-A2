/* =========================================================================
   GENERATIVE BACKGROUND  (every page)

   Draws into <div class="background"> in index.html: a fixed, full-screen
   layer behind everything that never receives clicks or scrolling.

   To change the look: edit BACKGROUND below.
   To replace the sketch: replace everything inside generativeBackground().
   To switch it off: remove this file's <script> tag from index.html.
   ========================================================================= */
const BACKGROUND = {
  preset: 'stained',     // 'clean' | 'stained' | 'scratched' | 'torn' | 'scrap' | 'deckle'
  seed: null,            // null = a new sheet on every visit, a number = always the same sheet
  base: '#f2ead7'        // flat paper colour: shown until the sheet is ready, and on the book's last page
};

function generativeBackground(host) {
  document.body.style.backgroundColor = BACKGROUND.base;
  loadP5().then(P5 => new P5(run, host)).catch(() => {});   // plain page colour if p5 cannot load

  function run(p) {
const { floor, ceil, cos, sin, PI } = Math, HALF_PI = PI / 2, TWO_PI = PI * 2;
const random = (...a) => p.random(...a), noise = (...a) => p.noise(...a), lerp = (...a) => p.lerp(...a), color = (...a) => p.color(...a);
const randomSeed = s => p.randomSeed(s), noiseSeed = s => p.noiseSeed(s), noiseDetail = (...a) => p.noiseDetail(...a);
const createGraphics = (...a) => p.createGraphics(...a);
const ROWS_PER_FRAME = 16;   // rows built per frame: lower = smoother, higher = ready sooner
const seed = BACKGROUND.seed ?? floor(Math.random() * 1e6);
let job, resizing;

p.setup = () => {
  p.pixelDensity(1);
  p.createCanvas(10, 10);
  regenerate();
};
p.draw = () => {
  if (!job.done) { stepPaper(job); return; }
  p.resizeCanvas(job.w, job.h, true);
  p.image(job.g, 0, 0);
  job.g.remove();
  p.noLoop();
  host.classList.add('ready');          // fades the finished sheet in
};
p.windowResized = () => {
  // Phones resize the window whenever the address bar moves: only a new width needs a new sheet.
  clearTimeout(resizing);
  resizing = setTimeout(() => { if (Math.abs(innerWidth - job.vw) > 40) regenerate(); }, 300);
};
function regenerate() {
  if (job && !job.done) job.g.remove();
  const k = Math.min(1, 1600 / innerWidth);   // very wide screens share a 1600px sheet, scaled up
  job = startPaper(Math.round(innerWidth * k), Math.round(innerHeight * k), { seed, ...PRESETS[BACKGROUND.preset] });
  job.vw = innerWidth;
  p.loop();
}

/* ----- original sketch from here on ----- */

const DEFAULTS = {
  seed: 1,
  light: [247, 242, 229],   // fresh paper colour
  dark:  [229, 215, 183],   // aged / yellowed colour
  mottle: 0.8,              // large soft blotches
  vignette: 0.35,           // yellowing toward the edges
  grain: 14,                // per-pixel tooth
  fiber: 10,                // fine fibrous noise
  stains: 0,                // number of coffee/water stains
  tape: false,              // old tape mark + peeled patch
  crease: false,            // corner fold line
  scratches: 0,             // short scratch marks
  specks: 12,               // tiny dark dots
  tooth: 0,                 // embossed cold-press texture (try 250–400)
  torn: false,              // false | 'sheet' | 'scrap'  → torn edges, transparent outside
  tornMargin: 0.08,         // how far the torn edge sits from the canvas edge
  tornRough: 1,             // size of bites / jags along the tear
  layer: true,              // show the whiter, fibrous lower layer along the tear
  edgeTint: 0               // darker beige rim (deckle edge look)
};

const PRESETS = {
  clean:     { mottle: 0.5, vignette: 0.6,  grain: 18, fiber: 12, specks: 6 },
  stained:   { mottle: 0.6, vignette: 0.3,  stains: 3, tape: true, crease: true, specks: 30 },
  scratched: { mottle: 1.0, vignette: 0.25, light: [242, 235, 218], dark: [226, 211, 180],
               scratches: 90, specks: 14, fiber: 8 },
  // torn versions of the first three looks (same smooth aged texture, no emboss)
  torn:      { mottle: 0.5, vignette: 0.35, grain: 18, fiber: 12, specks: 6,
               torn: 'sheet', layer: true },
  scrap:     { mottle: 0.6, vignette: 0.25, stains: 2, specks: 20,
               torn: 'scrap', layer: true, tornRough: 1.3 },
  deckle:    { mottle: 1.0, vignette: 0.25, light: [242, 235, 218], dark: [226, 211, 180],
               scratches: 70, specks: 14, fiber: 8,
               torn: 'sheet', layer: false, edgeTint: 1.1, tornRough: 0.6, tornMargin: 0.1 }
};

// ───────────────────────────────────────────────────────────────
//  startPaper(w, h, options) → job     (job.g is the p5.Graphics)
//  stepPaper(job)                       call once per frame until job.done
// ───────────────────────────────────────────────────────────────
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
  // re-apply seeds each step so your own random()/noise() calls between frames don't matter
  randomSeed(o.seed + job.row * 7 + (job.stage === 'base' ? 0 : 99991));
  noiseSeed(o.seed);
  noiseDetail(4, 0.5);

  if (job.stage === 'torn') { tornStep(job); return; }

  if (job.stage === 'base') {
    // 1 ─ base: mottling + vignette + grain + fibres, a chunk of rows at a time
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
        let f  = (fb - 0.5) * o.fiber;
        if (o.tooth > 0) {                                // fake emboss: noise slope = light/shadow
          const s1 = noise(x * 0.09 + 500, y * 0.09);
          const s2 = noise(x * 0.09 + 500.14, y * 0.09 + 0.14);
          f += (s1 - s2) * o.tooth;
        }
        const i = 4 * (y * w + x);
        px[i]     = L[0] + (D[0] - L[0]) * t + gr + f;
        px[i + 1] = L[1] + (D[1] - L[1]) * t + gr + f;
        px[i + 2] = L[2] + (D[2] - L[2]) * t + gr * 1.1 + f;
        px[i + 3] = 255;
      }
    }
    job.row = yEnd;
    g.updatePixels();
    if (job.row >= h) { job.stage = 'stains'; job.row = 0; }
    return;
  }

  if (job.stage === 'stains') {
    // 2 ─ one stain (plus its drops) per frame
    if (job.row < o.stains) {
      const s = job.row;
      const side = floor(random(4));
      let cx = random(w), cy = random(h);
      if (side === 0) cy = random(-0.05, 0.2) * h;
      if (side === 1) cx = random(0.75, 1.05) * w;
      if (side === 2) cy = random(0.8, 1.05) * h;
      if (side === 3) cx = random(-0.05, 0.25) * w;
      const R = random(30, 100) * sc;
      stain(px, w, h, cx, cy, R, random(0.5, 0.9), s * 3.3);
      const drops = floor(random(2, 8));
      for (let d = 0; d < drops; d++) {
        const a = random(TWO_PI), r = R * random(0.9, 1.8);
        stain(px, w, h, cx + cos(a) * r, cy + sin(a) * r, random(3, 14) * sc, random(0.4, 0.8), 50 + s * 9 + d);
      }
      job.row++;
      g.updatePixels();
      return;
    }
    job.stage = 'tape'; job.row = 0;
    return;
  }

  if (job.stage === 'tape') {
    // 3 ─ old tape mark with a peeled, lighter patch
    if (o.tape) tapeMark(px, w, h, sc);
    g.updatePixels();
    job.stage = 'marks';
    return;
  }

  // 4 ─ scratches
  g.noFill();
  for (let s = 0; s < o.scratches; s++) {
    const len = random(12, 150) * sc;
    const ang = random() < 0.6 ? HALF_PI + random(-0.3, 0.3)
              : random() < 0.5 ? random(-0.35, 0.35) : random(TWO_PI);
    const darkLine = random() < 0.75;
    g.stroke(darkLine ? color(115, 88, 55, random(12, 42)) : color(255, 252, 240, random(30, 75)));
    g.strokeWeight(random(0.4, 1.1));
    scratchPath(g, random(w), random(h), ang, len);
  }
  for (let s = 0; s < o.scratches / 12; s++) {
    g.stroke(125, 100, 65, random(8, 18));
    g.strokeWeight(random(0.5, 1));
    scratchPath(g, random(w), random(-0.1, 0.5) * h, HALF_PI + random(-0.05, 0.05), random(0.3, 0.8) * h);
  }

  // 5 ─ corner crease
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

  // 6 ─ specks
  g.noStroke();
  for (let s = 0; s < o.specks; s++) {
    g.fill(85, 62, 38, random(70, 200));
    const r = random() < 0.9 ? random(0.8, 2.2) : random(2.5, 4.5);
    g.ellipse(random(w), random(h), r * random(0.7, 1.3), r * random(0.7, 1.3));
  }

  if (o.torn) { job.stage = 'torn'; job.row = 0; job.pxLoaded = false; }
  else job.done = true;
}

// 7 ─ torn edges: cut the sheet out with a ragged edge, a chunk of rows per frame
function tornStep(job) {
  const { g, o, w, h, sc } = job;
  if (!job.pxLoaded) { g.loadPixels(); job.pxLoaded = true; }   // pick up the scratches/specks
  const px = g.pixels;
  const fw = 10 * sc * o.tornRough;               // how far loose fibres reach past the edge
  const yEnd = Math.min(h, job.row + ROWS_PER_FRAME);
  for (let y = job.row; y < yEnd; y++) {
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x);
      const sd = tornSD(o, x, y, w, h, sc);      // signed distance in px, + = inside paper
      const fz = noise(x * 0.6 + 900, y * 0.6 + 900);

      if (sd < 0) {                              // outside: transparent, except wispy fibres
        const reach = -sd / fw;
        if (reach < 1 && fz > 0.47 + reach * 0.3) {
          const a = Math.min(1, (fz - 0.47 - reach * 0.3) * 5) * (1 - reach * 0.7);
          px[i] = 250; px[i + 1] = 246; px[i + 2] = 235;
          px[i + 3] = 230 * a;
        } else px[i + 3] = 0;
        continue;
      }

      if (o.edgeTint > 0) {                      // brownish deckle rim
        const t = Math.min(1.6, Math.exp(-sd / (9 * sc)) * o.edgeTint * (0.6 + 0.6 * fz));
        px[i] *= 1 - 0.10 * t; px[i + 1] *= 1 - 0.16 * t; px[i + 2] *= 1 - 0.26 * t;
      }

      if (o.layer) {                             // exposed lower layer: whiter, fluffy, then a soft step
        const lw = (8 + 18 * noise(x * 0.008 + 70, y * 0.008 + 70)) * sc * o.tornRough;
        const sd2 = sd - lw + (noise(x * 0.1 + 33, y * 0.1 + 33) - 0.5) * 6 * sc;
        if (sd2 < 0) {
          const k = 0.3 + 0.25 * fz;
          px[i]     += (251 - px[i]) * k;
          px[i + 1] += (248 - px[i + 1]) * k;
          px[i + 2] += (238 - px[i + 2]) * k;
        } else if (sd2 < 2 * sc) {               // tiny shadow where the top layer sits
          const d = 1 - 0.06 * (1 - sd2 / (2 * sc));
          px[i] *= d; px[i + 1] *= d; px[i + 2] *= d;
        }
      } else {
        const rw = 3 * sc * o.tornRough;
        if (sd < rw) {
          const k = 0.45 * (1 - sd / rw);
          px[i] += (252 - px[i]) * k; px[i + 1] += (250 - px[i + 1]) * k; px[i + 2] += (245 - px[i + 2]) * k;
        }
      }
      if (sd < 1.5) px[i + 3] = 255 * Math.max(0.35, sd / 1.5);   // soft, slightly see-through lip
    }
  }
  job.row = yEnd;
  g.updatePixels();
  if (job.row >= h) job.done = true;
}

// signed distance to the torn outline (+ inside). Three noise layers = wobble, bites, jags
function tornSD(o, x, y, w, h, sc) {
  const r = o.tornRough;
  const wob = (noise(x * 0.006 + 11, y * 0.006 + 11) - 0.5) * 44 * sc * r
            + (noise(x * 0.03 + 21, y * 0.03 + 21) - 0.5) * 18 * sc * r
            + (noise(x * 0.13 + 31, y * 0.13 + 31) - 0.5) * 7 * sc * r;
  if (o.torn === 'scrap') {                       // tilted strip whose width changes
    const t = y / h;
    const xc = w * (0.5 + (0.5 - t) * 0.3) + (noise(t * 3.5, 400) - 0.5) * w * 0.3;
    const hw = w * (0.12 + 0.3 * noise(t * 3 + 50, 401));
    return Math.min(hw - Math.abs(x - xc), y - h * 0.06, h * 0.94 - y) + wob;
  }
  const m = o.tornMargin * w;
  return Math.min(x - m, w - m - x, y - m, h - m - y) + wob;
}

// irregular stain: soft fill, darker tide-line rim, faint inner ring
function stain(px, w, h, cx, cy, R, amt, id) {
  const x0 = Math.max(0, floor(cx - R * 1.8)), x1 = Math.min(w - 1, ceil(cx + R * 1.8));
  const y0 = Math.max(0, floor(cy - R * 1.8)), y1 = Math.min(h - 1, ceil(cy + R * 1.8));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / R;
      const n  = noise(x * 0.012 + id * 13.7, y * 0.012 + id * 7.1);
      const n2 = noise(x * 0.05 + id * 3.1, y * 0.05 + 77);
      const d = Math.sqrt(dx * dx + dy * dy) + (n - 0.5) * 1.3 + (n2 - 0.5) * 0.2;
      if (d > 1.2) continue;
      const inside = d < 1 ? 1 : 0;
      const rim  = Math.exp(-Math.pow((1 - d) / 0.07, 2));
      const ring = Math.exp(-Math.pow((0.55 - d) / 0.07, 2)) * 0.25;
      const blot = noise(x * 0.02 + id * 5, y * 0.02 + 300);
      const a = amt * (inside * (0.1 + 0.45 * blot * blot + ring) + rim * 0.45);
      const i = 4 * (y * w + x);
      px[i]     *= 1 - 0.09 * a;
      px[i + 1] *= 1 - 0.17 * a;
      px[i + 2] *= 1 - 0.33 * a;
    }
  }
}

// tapered rectangle outline (broken line) + rough lighter peeled area at the top
function tapeMark(px, w, h, sc) {
  const tw = w * random(0.06, 0.1);
  const x0 = w * random(0.08, 0.2), y0 = h * random(0.12, 0.2), y1 = h * random(0.74, 0.86);
  const peelTo = random(0.25, 0.45);
  for (let y = floor(y0) - 4; y <= ceil(y1) + 4; y++) {
    if (y < 0 || y >= h) continue;
    const t = (y - y0) / (y1 - y0);
    const wHere = tw * (1 - 0.3 * t);
    const jit = (noise(y * 0.04, 500) - 0.5) * 5 * sc;
    for (let x = floor(x0) - 30; x <= ceil(x0 + tw) + 30; x++) {
      if (x < 0 || x >= w) continue;
      const sd = Math.min(x - (x0 + jit), x0 + wHere + jit - x, y - y0, y1 - y);
      const i = 4 * (y * w + x);
      // outline
      if (Math.abs(sd) < 1.3 && noise(x * 0.06, y * 0.06 + 900) > 0.36) {
        const a = 0.35 * (1 - Math.abs(sd) / 1.3);
        px[i] *= 1 - 0.25 * a; px[i + 1] *= 1 - 0.4 * a; px[i + 2] *= 1 - 0.65 * a;
      }
      // peeled patch: ragged edge that spills a bit past the tape
      const p = noise(x * 0.03 + 800, y * 0.03);
      const spill = sd + 18 * sc * (p - 0.35);
      if (spill > 0 && t < peelTo * (0.6 + p * 0.8)) {
        const k = 0.32 + 0.25 * noise(x * 0.08, y * 0.08 + 40) + (random() - 0.5) * 0.12;
        px[i]     += (253 - px[i]) * k;
        px[i + 1] += (251 - px[i + 1]) * k;
        px[i + 2] += (246 - px[i + 2]) * k;
      }
    }
  }
}

function scratchPath(g, x, y, ang, len) {
  const step = 5;
  g.beginShape();
  for (let d = 0; d <= len; d += step) {
    g.vertex(x, y);
    ang += random(-0.06, 0.06);
    x += cos(ang) * step;
    y += sin(ang) * step;
  }
  g.endShape();
}
  }
}
generativeBackground(document.querySelector('.background'));
