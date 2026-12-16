/* =========================================================================
   GENERATIVE BACKGROUND  (every page)

   Fills <div class="background"> in index.html: the large unfolded sheet that
   every page is written on. It is as tall as the page, scrolls with the content
   and never receives clicks. The sheet is one continuous piece of paper. It is painted in
   sections, nearest to the screen first, and grows with the page; texture
   and stains run straight across the section edges.

   To change the look: edit BACKGROUND below.
   To replace the sketch: replace everything inside generativeBackground().
   To switch it off: remove this file's <script> tag from index.html.
   ========================================================================= */
const BACKGROUND = {
  preset: 'clean',       // 'clean' | 'stained' | 'scratched'
  seed: null,            // null = a new sheet on every visit, a number = always the same sheet
  light: [246, 241, 232], dark: [233, 224, 209],   // fresh and aged paper: a light, warm ivory
  adjust: { mottle: .35, vignette: .18, grain: 11, fiber: 8, specks: 5 },   // laid over the preset: faint marks only
  base: '#F1EBE0'        // flat paper colour, shown until the sheet is ready
};

function generativeBackground(host) {
  host.style.backgroundColor = BACKGROUND.base;
  loadP5().then(P5 => new P5(run, host)).catch(() => {});   // plain page colour if p5 cannot load

  function run(p) {
const { floor, ceil, cos, sin, PI } = Math, HALF_PI = PI / 2, TWO_PI = PI * 2;
const random = (...a) => p.random(...a), noise = (...a) => p.noise(...a), lerp = (...a) => p.lerp(...a), color = (...a) => p.color(...a);
const randomSeed = s => p.randomSeed(s), noiseSeed = s => p.noiseSeed(s), noiseDetail = (...a) => p.noiseDetail(...a);
const createGraphics = (...a) => p.createGraphics(...a);
const ROWS_PER_FRAME = 20;   // rows built per frame: lower = smoother, higher = ready sooner
const seed = BACKGROUND.seed ?? floor(Math.random() * 1e6);
let job, sections = [], W, H, resizing;   // W, H: size of one section

p.setup = () => {
  p.pixelDensity(1);
  p.createCanvas(1, 1).hide();
  start();
  new ResizeObserver(() => p.loop()).observe(host);   // the page became taller or shorter
  window.addEventListener('scroll', () => {
    if (document.body.dataset.page !== 'america') p.loop();
  }, { passive: true });
  new MutationObserver(() => p.loop()).observe(document.body,{attributes:true,attributeFilter:['data-page']});
  window.addEventListener('resize', () => {
    // Phones resize the window whenever the address bar moves: only a new width needs a new sheet.
    clearTimeout(resizing);
    resizing = setTimeout(() => { if (Math.abs(host.offsetWidth - W) > 20) start(); }, 300);
  });
};
function start() {
  if (job) job.g.remove();
  job = null;
  sections.forEach(c => c.remove());
  sections = [];
  W = host.offsetWidth;
  H = Math.max(800, ceil(innerHeight / 8) * 8);
  p.loop();
}
p.draw = () => {
  if (document.body.dataset.page === 'america') { p.noLoop(); return; }
  if (!job) {
    const i = nextSection();
    if (i < 0) { p.noLoop(); return; }
    job = startPaper(W, H, { seed, ...PRESETS[BACKGROUND.preset], light: BACKGROUND.light, dark: BACKGROUND.dark, ...BACKGROUND.adjust }, i);
  }
  stepPaper(job);
  if (!job.done) return;
  const c = document.createElement('canvas');
  c.width = W; c.height = H; c.style.top = job.i * H + 'px';
  c.getContext('2d').drawImage(job.g.elt, 0, 0);
  job.g.remove();
  sections[job.i] = c;
  host.append(c);
  job = null;
};
// the unpainted section closest to the middle of the screen, or -1 when the page is covered
function nextSection() {
  const middle = innerHeight / 2 - host.getBoundingClientRect().top;
  let best = -1, near = Infinity;
  for (let i = 0; i < ceil(host.offsetHeight / H); i++) {
    const d = Math.abs((i + .5) * H - middle);
    if (!sections[i] && d < near) { best = i; near = d; }
  }
  return best;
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
  tooth: 0                  // embossed cold-press texture (try 250–400)
};

const PRESETS = {
  clean:     { mottle: 0.5, vignette: 0.6,  grain: 18, fiber: 12, specks: 6 },
  stained:   { mottle: 0.6, vignette: 0.3,  stains: 3, tape: true, crease: true, specks: 30 },
  scratched: { mottle: 1.0, vignette: 0.25, light: [242, 235, 218], dark: [226, 211, 180],
               scratches: 90, specks: 14, fiber: 8 }
};

// ───────────────────────────────────────────────────────────────
//  startPaper(w, h, options, i) → job  (job.g is the p5.Graphics, i the section of the page)
//  stepPaper(job)                       call once per frame until job.done
// ───────────────────────────────────────────────────────────────
function startPaper(w, h, opts = {}, i = 0) {
  const o = Object.assign({}, DEFAULTS, opts);
  const g = createGraphics(w, h);
  g.pixelDensity(1);
  g.loadPixels();
  return { g, o, w, h, i, top: i * h, sc: w / 600, row: 0, stage: 'base', done: false };
}

function stepPaper(job) {
  const { g, o, w, h, sc, top } = job;   // top: where this section starts on the page
  const px = g.pixels;
  // re-apply seeds each step so your own random()/noise() calls between frames don't matter
  randomSeed(o.seed + (top + job.row) * 7 + (job.stage === 'base' ? 0 : 99991));
  noiseSeed(o.seed);
  noiseDetail(4, 0.5);

  if (job.stage === 'base') {
    // 1 ─ base: mottling + vignette + grain + fibres, a chunk of rows at a time
    const L = o.light, D = o.dark;
    const yEnd = Math.min(h, job.row + ROWS_PER_FRAME);
    for (let row = job.row; row < yEnd; row++) {
      const y = top + row;
      const dy = Math.min(0, (y / h - 0.5) * 2);       // yellowing at the top and sides of the page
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
        const i = 4 * (row * w + x);
        px[i]     = L[0] + (D[0] - L[0]) * t + gr + f;
        px[i + 1] = L[1] + (D[1] - L[1]) * t + gr + f;
        px[i + 2] = L[2] + (D[2] - L[2]) * t + gr * 1.1 + f;
        px[i + 3] = 255;
      }
    }
    job.row = yEnd;
    if (job.row >= h) { job.stage = 'stains'; job.row = 0; }
    return;
  }

  if (job.stage === 'stains') {
    // 2 ─ one stain (plus its drops) per frame, including those reaching in from the sections above and below
    if (job.row < o.stains * 3) {
      const from = job.i - 1 + floor(job.row / o.stains);   // the section this stain belongs to
      if (from < 0) { job.row++; return; }
      const s = from * o.stains + job.row % o.stains;
      randomSeed(o.seed + 99991 + s * 7);                   // same stain, whichever section paints it
      const side = floor(random(4));
      let cx = random(w), cy = random(h);
      if (side === 0) cy = random(-0.05, 0.2) * h;
      if (side === 1) cx = random(0.75, 1.05) * w;
      if (side === 2) cy = random(0.8, 1.05) * h;
      if (side === 3) cx = random(-0.05, 0.25) * w;
      const R = random(30, 100) * sc;
      cy += (from - job.i) * h;
      stain(px, w, h, cx, cy, R, random(0.5, 0.9), s * 3.3, top);
      const drops = floor(random(2, 8));
      for (let d = 0; d < drops; d++) {
        const a = random(TWO_PI), r = R * random(0.9, 1.8);
        stain(px, w, h, cx + cos(a) * r, cy + sin(a) * r, random(3, 14) * sc, random(0.4, 0.8), 50 + s * 9 + d, top);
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
    if (o.tape && job.i === 0) tapeMark(px, w, h, sc);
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

  // 5 ─ corner crease, at the top of the page
  if (o.crease && job.i === 0) {
    const ax = w * random(0.72, 0.88), by = h * random(0.06, 0.14);
    for (const [off, c] of [[0, color(120, 95, 60, 40)], [1.2, color(255, 252, 240, 70)]]) {
      g.stroke(c); g.strokeWeight(1);
      g.beginShape();
      for (let t = 0; t <= 1; t += 0.05) {
        g.vertex(lerp(ax, w, t) + off + random(-0.6, 0.6), lerp(0, by, t) + off + random(-0.6, 0.6));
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

  job.done = true;
}

// irregular stain: soft fill, darker tide-line rim, faint inner ring
function stain(px, w, h, cx, cy, R, amt, id, top) {
  const x0 = Math.max(0, floor(cx - R * 1.8)), x1 = Math.min(w - 1, ceil(cx + R * 1.8));
  const y0 = Math.max(0, floor(cy - R * 1.8)), y1 = Math.min(h - 1, ceil(cy + R * 1.8));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / R;
      const n  = noise(x * 0.012 + id * 13.7, (top + y) * 0.012 + id * 7.1);
      const n2 = noise(x * 0.05 + id * 3.1, (top + y) * 0.05 + 77);
      const d = Math.sqrt(dx * dx + dy * dy) + (n - 0.5) * 1.3 + (n2 - 0.5) * 0.2;
      if (d > 1.2) continue;
      const inside = d < 1 ? 1 : 0;
      const rim  = Math.exp(-Math.pow((1 - d) / 0.07, 2));
      const ring = Math.exp(-Math.pow((0.55 - d) / 0.07, 2)) * 0.25;
      const blot = noise(x * 0.02 + id * 5, (top + y) * 0.02 + 300);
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
