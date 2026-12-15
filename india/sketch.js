// India page (A2): old paper, fixed coffee marks, tape and notes. The title and story are HTML text (index.html, style.css).
// Uses the group's code: tueminh (aged paper, paper notes and tape) and Maxie (coffee rings,
// spills, drops and old tape). See group-tools.js for links and what was changed.
// Code written with AI help (Claude). Licence: to be decided with the group.
// Keys: S = save PNG.

// page length: change H (also change the height of #frame in style.css)
const CONFIG = { W: 1920, H: 10360, FPS: 30 };

// fixed seed: the page looks exactly the same every time
const SEED = 1214;

// fixed marks (x, y = centre; r = radius; tape: w, h, rot). a = strength 0-1
const MARKS = [
  { type: 'ring',  x: 1640, y: 380,  r: 135, twice: true },
  { type: 'drips', x: 1250, y: 760,  r: 70,  a: 0.6 },
  { type: 'spill', x: 140,  y: 905,  r: 330 },
  { type: 'tape',  x: 250,  y: 1180, w: 74,  h: 300, rot: 0.1, a: 0.5 },
  { type: 'drips', x: 1740, y: 1330, r: 45 },
  { type: 'ring',  x: 760,  y: 1480, r: 62,  a: 0.6 },
  { type: 'spill', x: 1560, y: 1900, r: 250 },
  { type: 'ring',  x: 1180, y: 2230, r: 188, twice: true, a: 0.55 },
  { type: 'drips', x: 470,  y: 2480, r: 85,  a: 0.7 },
  { type: 'tape',  x: 1905, y: 2650, w: 112, h: 190, rot: -0.5, a: 0.5},
  { type: 'spill', x: 1010, y: 2780, r: 55,  a: 0.6 },
  { type: 'ring',  x: 330,  y: 3160, r: 98 },
  { type: 'spill', x: 860,  y: 3560, r: 360, a: 0.55 },
  { type: 'ring',  x: 1790, y: 3890, r: 165 },
  { type: 'ring',  x: 1850, y: 4780, r: 120, a: 0.8 },
  { type: 'spill', x: 80,   y: 5200, r: 100, a: 0.6 },
  { type: 'drips', x: 1700, y: 5560, r: 60 },
  { type: 'ring',  x: 140,  y: 6350, r: 90,  a: 0.8 },
  { type: 'spill', x: 1840, y: 6650, r: 110, a: 0.6 },
  { type: 'tape',  x: 110,  y: 7300, w: 74,  h: 260, rot: 0.2, a: 0.5 },
  { type: 'drips', x: 1820, y: 7700, r: 55,  a: 0.7 },
  { type: 'ring',  x: 90,   y: 8100, r: 130, twice: true, a: 0.6 },
  { type: 'spill', x: 1790, y: 8500, r: 120, a: 0.5 },
  { type: 'drips', x: 130,  y: 8900, r: 80,  a: 0.9 },
  { type: 'spill', x: 100,  y: 9800, r: 80, a: 0.7 },
  { type: 'ring',  x: 1850, y: 10100, r: 150, twice: true, a: 0.8 }
];

// notes (x, y = centre, w, h, rot). 'sticky' = clean edge, 'torn' = torn edge, tape: true = taped
const NOTES = [
  { type: 'sticky', x: 1310, y: 830,  w: 490, h: 490, rot: 0.15, tape: true, color: '#E4E9B2' },
  { type: 'sticky', x: 747,  y: 2008, w: 490, h: 490, rot: 0.15, tape: true, color: '#F4C6CF' },
  { type: 'sticky', x: 1221, y: 8261, w: 490, h: 490, rot: 0.15, tape: true, color: '#E4E9B2' }
];

// run f(i) n times without a for loop (the editor guard stops long loops)
const times = (n, f) => Array.from({ length: n }, (_, i) => i).forEach(f);

function setup() {
  createCanvas(CONFIG.W, CONFIG.H).parent('art');
  pixelDensity(1);
  frameRate(CONFIG.FPS);
  describe('Old journal paper with coffee marks, tape and notes. The title India and the story are HTML text on top.');
  fitFrame();
  makePage();
}

function fitFrame() {
  const s = document.documentElement.clientWidth / CONFIG.W;
  select('#frame').style('transform', `scale(${s})`);
  document.body.style.height = CONFIG.H * s + 'px';
}

function windowResized() {
  fitFrame();
}

function draw() {}

function keyPressed() {
  if (key === 's' || key === 'S') saveCanvas('paper_india', 'png');
}

function makePage() {
  // order: paper (1/3.5 size, scaled up), marks, notes, card, clipping, ticket, frame
  const t0 = millis(), PH = round(CONFIG.H / 3.5);
  const job = startPaper(round(CONFIG.W / 3.5), PH, Object.assign({ seed: SEED }, PRESETS.stained, { stains: 0, tape: false }));
  times(ceil(PH / ROWS_PER_FRAME) + 2, () => { if (!job.done) stepPaper(job); });
  image(job.g, 0, 0, CONFIG.W, CONFIG.H);
  job.g.remove();
  MARKS.forEach(paintMark);
  NOTES.forEach(paintNote);
  push(); translate(960, 2933); tornSheet(1680, 956, 5, 'rgba(244,236,223,0.85)'); pop();   // card for the lettering
  paintClip();
  paintTicket();
  drawFrame();
  console.log('page ms', round(millis() - t0));
}

// Each mark: half-size buffer + blur = soft, blended edges. Placed with MULTIPLY.
function paintMark(m, i) {
  randomSeed(SEED + i);
  noiseSeed(SEED + i);
  const R = (m.r || 0) / 2;
  let E = ceil(R * 1.9) + 10, blur = 2;   // E = half size of the buffer
  if (m.type === 'spill') blur = max(3, round(R / 15));
  if (m.type === 'drips') { E = ceil(R * 1.4) + 12; blur = 1; }
  if (m.type === 'tape') { E = ceil(Math.hypot(m.w, m.h) / 4) + 20; blur = 6; }
  const b = createGraphics(E * 2, E * 2);
  b.pixelDensity(1);
  b.loadPixels();
  if (m.type === 'ring') coffeeRing(b, E, E, R, m.twice);
  if (m.type === 'spill') coffeeSpill(b, E, E, R);
  if (m.type === 'drips') {
    times(8 + floor(random(5)), () => {
      const a = random(TWO_PI), d = R * Math.sqrt(random());
      coffeeDrop(b, E + cos(a) * d, E + sin(a) * d, random(3, 10) * R / 40);
    });
  }
  if (m.type !== 'tape') b.updatePixels();
  else oldTape(b, E, E, max(m.w, m.h) / 2, min(m.w, m.h) / 2, m.rot + (m.h > m.w ? HALF_PI : 0));
  blurBuffer(b, blur);
  blendMode(MULTIPLY);
  const a = m.a === undefined ? 1 : m.a;
  drawingContext.globalAlpha = a;
  image(b, m.x - E * 2, m.y - E * 2, E * 4, E * 4);
  blendMode(BLEND);   // plus a light normal layer, as in Maxie's kit, so the colour stays visible
  drawingContext.globalAlpha = a * 0.35;
  image(b, m.x - E * 2, m.y - E * 2, E * 4, E * 4);
  drawingContext.globalAlpha = 1;
  b.remove();
}

function paintNote(nt, i) {
  randomSeed(SEED + 100 + i);
  noiseSeed(SEED + 100 + i);
  opts.color = nt.color;
  opts.edge = nt.type === 'torn' ? 'torn' : 'clean';
  opts.tape = nt.tape ? 'on' : 'off';
  placeNote(makeNote(nt.w, nt.h), nt.x, nt.y, nt.rot);
}

// box blur (2 rounds, across and down) on premultiplied RGBA
function blurBuffer(g, r) {
  g.loadPixels();
  const w = g.width, h = g.height, P = g.pixels, n = w * h * 4;
  let a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i += 4) {
    const k = P[i + 3] / 255;
    a[i] = P[i] * k; a[i + 1] = P[i + 1] * k; a[i + 2] = P[i + 2] * k; a[i + 3] = P[i + 3];
  }
  const pass = (s, d, len, step, lines, lstep) => times(lines, (l) => {
    for (let c = 0; c < 4; c++) {
      const o = l * lstep * 4 + c;
      let sum = 0;
      for (let i = 0; i < r && i < len; i++) sum += s[o + i * step * 4];
      for (let i = 0; i < len; i++) {
        if (i + r < len) sum += s[o + (i + r) * step * 4];
        if (i - r - 1 >= 0) sum -= s[o + (i - r - 1) * step * 4];
        d[o + i * step * 4] = sum / (2 * r + 1);
      }
    }
  });
  times(2, () => {
    pass(a, b, w, 1, h, w);
    pass(b, a, h, w, w, 1);
  });
  for (let i = 0; i < n; i += 4) {
    const k = a[i + 3] / 255;
    P[i] = k > 0 ? a[i] / k : 0; P[i + 1] = k > 0 ? a[i + 1] / k : 0; P[i + 2] = k > 0 ? a[i + 2] / k : 0;
    P[i + 3] = a[i + 3];
  }
  g.updatePixels();
}

// old things next to paragraph 4: a torn newspaper clipping and a bus ticket (muted palette, no real words)
function paintClip() {
  randomSeed(SEED + 300);
  const w = 575, h = 372;
  push(); translate(1500, 4506); rotate(-0.03);
  tornSheet(w, h, 4, '#DFD2C2');
  fill(26, 13, 11, 210); rect(-w / 2 + 30, -h / 2 + 26, w - 60, 26); rect(-w / 2 + 30, -h / 2 + 62, w * 0.5, 11);
  fill(26, 13, 11, 90); rect(-w / 2 + 30, -h / 2 + 90, 190, 150);   // picture block
  times(14, r => times(18, c => { fill(26, 13, 11, 60 + 6 * ((r + c) % 5)); circle(-w / 2 + 40 + c * 10, -h / 2 + 100 + r * 10, 3 + (r + c) % 3); }));
  times(3, c => times(26, r => {
    const cx = -w / 2 + 30 + c * 190, ry = -h / 2 + 90 + r * 10;
    if (c === 0 && r < 16) return;   // the picture sits here
    let x = 0;
    times(9, () => { const l = random(6, 24); if (x + l < 170) { fill(26, 13, 11, random(70, 130)); rect(cx + x, ry, l, 3); } x += l + 5; });
  }));
  pop();
}
function paintTicket() {
  randomSeed(SEED + 301);
  const w = 575, h = 330;
  push(); translate(1180, 4830); rotate(0.04);
  paintSheet(() => { fill('#EFE6D8'); noStroke(); rect(-w / 2, -h / 2, w, h, 4); });
  noFill(); stroke(71, 44, 35, 170); strokeWeight(2); rect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  drawingContext.setLineDash([9, 7]); stroke(71, 44, 35, 190); line(w / 2 - 150, -h / 2 + 12, w / 2 - 150, h / 2 - 12);
  drawingContext.setLineDash([]);
  noStroke(); fill(26, 13, 11, 225); textFont('Georgia'); textStyle(BOLD); textSize(62); textAlign(CENTER, CENTER);
  text('JODHPUR', -75, -45);
  fill(26, 13, 11, 120);
  times(4, r => { let x = 0; times(8, () => { const l = random(10, 34); if (x + l < 300) rect(-w / 2 + 40 + x, 20 + r * 24, l, 4); x += l + 8; }); });
  times(6, r => rect(w / 2 - 125, -h / 2 + 40 + r * 40, random(40, 90), 4));
  pop();
}
function tornSheet(w, h, j, col) {   // paper with a rough edge
  const e = [], q = (n, f) => times(n, i => e.push(f(i / n - 0.5, random(-j, j))));
  q(ceil(w / 18), (t, r) => [t * w, -h / 2 + r]); q(ceil(h / 18), (t, r) => [w / 2 + r, t * h]);
  q(ceil(w / 18), (t, r) => [-t * w, h / 2 + r]); q(ceil(h / 18), (t, r) => [-w / 2 + r, -t * h]);
  noStroke();
  paintSheet(() => { fill(col); beginShape(); e.forEach(p => vertex(p[0], p[1])); endShape(CLOSE); });
}
function paintSheet(f) {   // soft shadow under a paper shape
  const c = drawingContext;
  c.save(); c.shadowColor = 'rgba(71,44,35,0.4)'; c.shadowBlur = 14; c.shadowOffsetX = 5; c.shadowOffsetY = 8;
  f(); c.restore();
}

// Frame: ported from nhhnhi2005, "asset kit · postcard · postcard frame"
// https://editor.p5js.org/nhhnhi2005/sketches/MApc2wLcc  (three ruled lines, corner sprigs, brass dots, dry ink)
function drawFrame() {
  randomSeed(SEED + 500); noiseSeed(SEED + 500);
  const g = createGraphics(1600, 1000), c = g.drawingContext, el = g.elt || g.canvas;
  g.pixelDensity(1);
  const ink = (pts, w, col) => times(pts.length - 1, i => {
    g.stroke(col); g.drawingContext.globalAlpha = random(0.7, 0.9); g.strokeWeight(w * random(0.75, 1.15));
    g.line(pts[i][0] + random(-1, 1), pts[i][1] + random(-1, 1), pts[i + 1][0] + random(-1, 1), pts[i + 1][1] + random(-1, 1));
  });
  const rr = (a, b, x, y, w, col) => ink([[a, b], [x, b], [x, y], [a, y], [a, b]], w, col);
  rr(20, 20, 1580, 968, 7, '#74503D'); rr(60, 60, 1540, 928, 4, '#C3AD5D'); rr(90, 90, 1510, 897, 2, '#74503D');
  [[60, 60, 1, 1], [1540, 60, -1, 1], [60, 928, 1, -1], [1540, 928, -1, -1]].forEach(([cx, cy, sx, sy]) => {
    times(3, k => {
      const a = radians(20 + k * 25), p = [];
      times(40, t => p.push([cx + sx * (54 + t * 2.9) * cos(a), cy + sy * (54 + t * 2.9) * sin(a) + sy * sin(t / 8) * 11]));
      ink(p, 4, '#74503D');
    });
    c.globalAlpha = 1; g.noStroke(); g.fill('#C3AD5D'); g.circle(cx + sx * 47, cy + sy * 47, 40);
  });
  c.globalAlpha = 1;
  g.loadPixels();   // dry ink: skip ink where the paper tooth is high
  times(1000, y => { for (let x = 0; x < 1600; x++) { const i = (y * 1600 + x) * 4 + 3; if (g.pixels[i] > 0 && noise(x * 0.3, y * 0.3) + random(-0.08, 0.08) < 0.18) g.pixels[i] *= 0.15; } });
  g.updatePixels();
  c.globalCompositeOperation = 'destination-over';   // the mat goes behind the ink, with a hole for the picture
  c.fillStyle = '#EFE6D8'; c.beginPath(); c.rect(20, 20, 1560, 948); c.rect(100, 100, 1400, 787); c.fill('evenodd');
  c.globalCompositeOperation = 'source-over';
  Object.assign(el.style, { display: 'block', position: 'absolute', left: '160px', top: '9240px', width: '1600px', height: '1000px', pointerEvents: 'none' });
  document.getElementById('content').appendChild(el);
}
