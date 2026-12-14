// noprotect
// Asset kit · postcard style · aged postcard (mở sẵn asset này; menu vẫn chọn được 15 asset còn lại)
// Bản sao của sketch tổng JkcV8cSwT, chỉ khác dòng chọn sẵn asset.
// Style: tranh minh hoạ Paul Hey in thành bưu thiếp màu đầu thế kỷ 20 -> bảng màu nâu–kem,
//        lớp "in bưu thiếp": hạt tram nhỏ, lệch màu nhẹ, mực phai về tông giấy.
// Code: viết cùng Claude (AI của Anthropic), Maxie chọn hướng
// Phím: N / Space = bản mới · S = lưu PNG (nền trong suốt) · 1–9, 0, Q W E R T Y = chọn asset
// watercolour brush (Y): kéo chuột vẽ 1 mảng, nhả ra là màu loang · Z = hoàn tác · C = xoá · menu "brush" = đổi màu
// Kéo thả ảnh vào hình khi chọn "old photo" để biến ảnh của mình thành ảnh cũ.

const PAL = {
  cream: '#DFD2C2', card: '#EFE6D8', straw: '#CAB277', clay: '#946C52', wood: '#74503D',
  brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F',
  brass: '#C3AD5D', rose: '#BE847F', olive: '#6C673B', sage: '#9FAE84'
};
const ASSETS = ['aged postcard', 'gouache stain', 'torn paper', 'note + tape', 'pencil hatching',
  'stamp', 'postmark', 'hand marks', 'index tags', 'postcard frame',
  'dry brush', 'old photo', 'journal page', 'ink + coffee', 'clip + twine', 'watercolour brush'];
const KEYS = '1234567890qwerty';
const BRUSH = ['clay', 'straw', 'wood', 'brick', 'red', 'plum', 'moss', 'olive', 'brass', 'rose', 'sage', 'soot'];
let strokes = [], path = null, brushSel;
const W = 900, H = 900;
let g, grainArr, seed = 1, sel, printBox, bgSel, tagSel, seedInp, userImg = null;

function setup() {
  pixelDensity(1);
  const c = createCanvas(W, H);
  c.drop(f => { if (f.type === 'image') loadImage(f.data, im => { userImg = im; sel.selected('old photo'); render(); }); });
  g = createGraphics(W, H); g.pixelDensity(1);
  grainArr = new Float32Array(W * H);
  noiseSeed(7);
  // paper grain at 1/3 resolution (fast enough for the editor's loop guard), then a little per-pixel jitter
  const GW = 300, small = new Float32Array(GW * GW);
  for (let y = 0; y < GW; y++) { for (let x = 0; x < GW; x++) { small[y * GW + x] = noise(x * 0.105, y * 0.105) * 0.6 + noise(x * 1.2, y * 1.2) * 0.4; } }
  for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; grainArr[i] = small[((y / 3) | 0) * GW + ((x / 3) | 0)] + (Math.random() - 0.5) * 0.12; }
  const ui = createDiv().style('font:14px sans-serif;padding:8px;display:flex;gap:10px;flex-wrap:wrap;align-items:center');
  sel = createSelect().parent(ui); ASSETS.forEach(a => sel.option(a)); sel.changed(render);
  tagSel = createSelect().parent(ui); ['tags: list', 'tags: iceberg'].forEach(a => tagSel.option(a)); tagSel.changed(render);
  bgSel = createSelect().parent(ui); ['bg: cream', 'bg: transparent', 'bg: dark'].forEach(a => bgSel.option(a)); bgSel.changed(show);
  printBox = createCheckbox('print look', true).parent(ui); printBox.changed(render);
  brushSel = createSelect().parent(ui); BRUSH.forEach(b => brushSel.option('brush: ' + b));
  createSpan('seed').parent(ui);
  seedInp = createInput('1', 'number').parent(ui).style('width:70px'); seedInp.changed(() => { seed = int(seedInp.value()) || 1; render(); });
  createButton('New (N)').parent(ui).mousePressed(newOne);
  createButton('Save PNG (S)').parent(ui).mousePressed(savePNG);
  sel.selected('aged postcard');
  render();
}
function draw() {
  if (!path) return;
  show(); noFill(); stroke(PAL[brushSel.value().slice(7)]); strokeWeight(2); drawingContext.setLineDash([6, 6]);
  beginShape(); for (const p of path) { vertex(p[0], p[1]); } endShape(); drawingContext.setLineDash([]);
}
function brushOn() { return sel.value() === 'watercolour brush'; }
function mousePressed() { if (brushOn() && mouseX >= 0 && mouseY >= 0 && mouseX < W && mouseY < H) path = [[mouseX, mouseY]]; }
function mouseDragged() { if (!path) return; const l = path[path.length - 1]; if (dist(l[0], l[1], mouseX, mouseY) > 10) path.push([constrain(mouseX, 0, W), constrain(mouseY, 0, H)]); }
function mouseReleased() {
  if (!path) return;
  if (path.length > 3) strokes.push({ pts: path, col: PAL[brushSel.value().slice(7)], seed: floor(random(1e6)) });
  path = null; render();
}
function newOne() { seed = floor(random(1, 99999)); seedInp.value(seed); if (brushOn()) strokes = []; render(); }
function savePNG() { save(g, 'postcard-' + sel.value().replace(/\W+/g, '-') + '-' + seed + '.png'); }
function keyPressed() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (key === 'n' || key === 'N' || key === ' ') newOne();
  else if (key === 's' || key === 'S') savePNG();
  else if (brushOn() && (key === 'z' || key === 'Z')) { strokes.pop(); render(); }
  else if (brushOn() && (key === 'c' || key === 'C')) { strokes = []; render(); }
  else { const i = KEYS.indexOf(key.toLowerCase()); if (i >= 0) { sel.selected(ASSETS[i]); render(); } }
}

// ---------- helpers ----------
function C(h, a = 255) { const c = color(h); c.setAlpha(a); return c; }
function gauss() { return randomGaussian(); }
function densify(pts, seg = 140) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], k = max(1, floor(dist(a[0], a[1], b[0], b[1]) / seg));
    for (let t = 0; t < k; t++) out.push([lerp(a[0], b[0], t / k), lerp(a[1], b[1], t / k)]);
  }
  return out;
}
function deform(pts, depth, v) {
  for (let d = 0; d < depth; d++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], L = dist(a[0], a[1], b[0], b[1]);
      out.push(a, [(a[0] + b[0]) / 2 + gauss() * v * L * 0.22, (a[1] + b[1]) / 2 + gauss() * v * L * 0.22]);
    }
    pts = out;
  }
  return pts;
}
function poly(gg, pts) { gg.beginShape(); for (const p of pts) gg.vertex(p[0], p[1]); gg.endShape(CLOSE); }
function rectPts(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
function ellPts(cx, cy, rx, ry, n = 16) { const o = []; for (let i = 0; i < n; i++) { const a = TWO_PI * i / n; o.push([cx + rx * cos(a), cy + ry * sin(a)]); } return o; }
// watercolour / gouache wash: many translucent deformed layers + darker pooled rim
function wash(gg, pts, col, alpha = 14, layers = 24, v = 1, rim = 0.5) {
  const base = deform(densify(pts), 3, v);
  gg.noStroke(); gg.fill(C(col, alpha));
  for (let k = 0; k < layers; k++) poly(gg, deform(base, 3, v * 0.8));
  if (rim > 0) { gg.noFill(); gg.stroke(C(col, 60 * rim)); gg.strokeWeight(2.5); poly(gg, deform(base, 2, v * 0.3)); gg.noStroke(); }
}
function torn(x0, y0, x1, y1, amp = 7) {
  const out = [];
  const edge = (a, b, n) => {
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = sqrt(nx * nx + ny * ny);
    for (let i = 0; i < n; i++) { const t = i / n, o = random(-amp, amp) + sin(t * 9 + random()) * amp * 0.6; out.push([lerp(a[0], b[0], t) + nx / L * o, lerp(a[1], b[1], t) + ny / L * o]); }
  };
  edge([x0, y0], [x1, y0], 50); edge([x1, y0], [x1, y1], 50); edge([x1, y1], [x0, y1], 50); edge([x0, y1], [x0, y0], 50);
  return out;
}
function shadow(gg, fn, dx = 8, dy = 10, blur = 14, a = 90) {
  gg.drawingContext.save();
  gg.drawingContext.shadowColor = 'rgba(71,44,35,' + (a / 255) + ')';
  gg.drawingContext.shadowBlur = blur; gg.drawingContext.shadowOffsetX = dx; gg.drawingContext.shadowOffsetY = dy;
  fn(); gg.drawingContext.restore();
}
function inkLine(gg, pts, w, col, a = 230, jit = 1.2) {
  gg.noFill();
  for (let i = 0; i < pts.length - 1; i++) {
    gg.stroke(C(col, a * random(0.75, 1))); gg.strokeWeight(w * random(0.75, 1.15));
    gg.line(pts[i][0] + random(-jit, jit), pts[i][1] + random(-jit, jit), pts[i + 1][0] + random(-jit, jit), pts[i + 1][1] + random(-jit, jit));
  }
}
function paperFill(gg, pts, tone, spots = 20) {
  gg.noStroke(); gg.fill(tone); poly(gg, pts);
  gg.drawingContext.save(); gg.beginClip(); poly(gg, pts); gg.endClip();
  for (let i = 0; i < spots; i++) { gg.fill(C(PAL.clay, random(20, 60))); const r = random(3, 14); gg.ellipse(random(W), random(H), r, r); }
  gg.drawingContext.restore();
}
function hand(gg, s, x, y, size, col, ang = 0) {
  gg.push(); gg.translate(x, y); gg.rotate(ang); gg.noStroke(); gg.fill(col);
  gg.textFont('Reenie Beanie'); gg.textSize(size); gg.textAlign(LEFT, BASELINE); gg.text(s, 0, 0); gg.pop();
}
function caps(gg, s, x, y, size, col, ang = 0) {
  gg.push(); gg.translate(x, y); gg.rotate(ang); gg.noStroke(); gg.fill(col);
  gg.textFont('Georgia'); gg.textSize(size); gg.textAlign(CENTER, CENTER); gg.text(s, 0, 0); gg.pop();
}
function dryErase(gg, amt = 0.35) {   // ink skips where paper tooth is high
  gg.loadPixels(); const p = gg.pixels;
  for (let i = 0, j = 0; i < p.length; i += 4, j++) if (p[i + 3] > 0 && grainArr[j] + random(-0.08, 0.08) < amt) p[i + 3] *= 0.15;
  gg.updatePixels();
}

// ---------- print look: halftone, slight misregistration, ink fading toward the card ----------
function printLook(gg, reg = 1) {
  gg.loadPixels(); const p = gg.pixels, src = Uint8ClampedArray.from(p);
  const card = color(PAL.card), cr = red(card), cg = green(card), cb = blue(card), cell = 5;
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (src[i + 3] === 0) continue;
    let r = src[i], gr = src[i + 1], b = src[i + 2];
    const dark = 1 - (r + gr + b) / 765;
    const u = (x + y) * 0.7071, v = (x - y) * 0.7071;
    const fu = ((u % cell) + cell) % cell / cell - 0.5, fv = ((v % cell) + cell) % cell / cell - 0.5;
    const dot = sqrt(fu * fu + fv * fv) / 0.707 < sqrt(dark) * 0.9 ? 1 : 0;
    const shade = (1 - 0.12 * (dot - dark)) * (1 + (grainArr[y * W + x] - 0.5) * 0.1);
    if (reg > 0 && x > 0 && y > 0) { const k = ((y - 1) * W + (x - 1)) * 4; if (src[k + 3] > 0) r = r * (1 - 0.5 * reg) + src[k] * 0.5 * reg; }
    p[i] = (r * shade) * 0.94 + cr * 0.06; p[i + 1] = (gr * shade) * 0.94 + cg * 0.06; p[i + 2] = (b * shade) * 0.94 + cb * 0.06;
  } }
  gg.updatePixels();
}

// ---------- assets ----------
const DRAW = {
  'watercolour brush'(gg) {
    if (!strokes.length) {   // sample washes until you paint your own
      wash(gg, ellPts(450, 470, 330, 280, 14), PAL[random(['clay', 'straw', 'wood'])], 14, 28, 1, 0.8);
      wash(gg, ellPts(random(330, 560), random(360, 560), 190, 150, 14), PAL[random(['red', 'plum', 'moss', 'rose'])], 16, 22, 1.2, 0.9);
      wash(gg, ellPts(random(380, 620), random(420, 640), 120, 90, 14), PAL[random(['brass', 'olive', 'sage'])], 14, 18, 1.3, 0.6);
    }
    for (const s of strokes) { randomSeed(s.seed); wash(gg, s.pts, s.col, 14, 24, 1, 0.6); }
  },
  'aged postcard'(gg) {
    const pts = torn(30, 30, W - 30, H - 30, 1.5);
    shadow(gg, () => paperFill(gg, pts, PAL.card, 30), 6, 8, 12, 60);
    gg.drawingContext.save(); gg.beginClip(); poly(gg, pts); gg.endClip();
    wash(gg, rectPts(-40, -40, W + 40, H + 40), PAL.straw, 3, 14, 1.2, 0);
    for (let k = 0; k < 40; k++) { gg.noFill(); gg.stroke(C(PAL.straw, 7)); gg.strokeWeight(14); gg.rect(30 + k * 2, 30 + k * 2, W - 60 - k * 4, H - 60 - k * 4, 18); }
    gg.drawingContext.restore();
    gg.erase(); for (const [x, y] of [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]]) gg.ellipse(x, y, 36, 36); gg.noErase();
  },
  'gouache stain'(gg) {
    const cx = W / 2 + random(-40, 40), cy = H / 2 + random(-40, 40);
    wash(gg, ellPts(cx, cy, 300, 250, 18), PAL.clay, 16, 28, 1, 0.9);
    wash(gg, ellPts(cx - 50, cy - 30, 190, 150), random([PAL.red, PAL.plum, PAL.moss]), 16, 22, 1.2, 0.9);
    wash(gg, ellPts(cx + 70, cy + 70, 120, 90), PAL.brass, 14, 18, 1.3, 0.6);
  },
  'torn paper'(gg) {
    [[140, 160, 600, 520, PAL.card, -0.1], [330, 420, 780, 760, random([PAL.rose, PAL.straw, PAL.cream]), 0.09]].forEach(([x0, y0, x1, y1, tone, a]) => {
      gg.push(); gg.translate((x0 + x1) / 2, (y0 + y1) / 2); gg.rotate(a + random(-0.04, 0.04)); gg.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      const pts = torn(x0, y0, x1, y1, 9);
      gg.noFill(); gg.stroke('#F7F1E6'); gg.strokeWeight(7); shadow(gg, () => poly(gg, pts), 6, 8, 12, 70);   // white core along the tear
      paperFill(gg, pts, tone, 10); gg.pop();
    });
  },
  'note + tape'(gg) {
    gg.push(); gg.translate(460, 450); gg.rotate(random(-0.1, 0.06)); gg.translate(-460, -450);
    const pts = torn(220, 200, 700, 690, 1.2);
    shadow(gg, () => paperFill(gg, pts, random(['#E6D3A0', PAL.card, '#D9C6B0']), 6), 10, 14, 18, 80);
    gg.noStroke(); for (let k = 0; k < 30; k++) { gg.fill(C(PAL.brick, 4)); gg.triangle(700, 690 - k * 6, 700 - k * 6, 690, 700, 690); }
    ['look again.', 'she is one', 'of many.'].forEach((s, i) => hand(gg, s, 280, 340 + i * 80, 64, C(PAL.brick)));
    gg.pop();
    gg.push(); gg.translate(465, 200); gg.rotate(random(-0.2, 0.2));
    gg.noStroke(); gg.fill(C(PAL.straw, 165)); poly(gg, torn(-140, -38, 140, 38, 4));
    gg.fill(C(PAL.red, 25)); for (let x = -140; x < 140; x += 22) gg.rect(x, -38, 10, 76);
    gg.pop();
  },
  'pencil hatching'(gg) {
    const cols = shuffle([PAL.wood, PAL.red, PAL.moss, PAL.clay]).slice(0, 3);
    const clip = torn(120, 150, 780, 760, 25);
    gg.drawingContext.save(); gg.beginClip(); poly(gg, deform(clip, 2, 0.5)); gg.endClip();
    cols.forEach((col, k) => {
      const ang = [0.6, -0.7, 1.4][k], d = [6, 9, 12][k];
      gg.push(); gg.translate(W / 2, H / 2); gg.rotate(ang);
      for (let t = -800; t < 800; t += d) { gg.stroke(C(col, random(120, 220))); gg.strokeWeight(random(1.2, 2.2)); gg.line(-800, t + random(-1, 1), 800, t + random(-1, 1)); }
      gg.pop();
    });
    gg.drawingContext.restore();
    dryErase(gg, 0.45);
  },
  stamp(gg) {
    const x0 = 230, y0 = 170, x1 = 670, y1 = 730, r = 11;
    shadow(gg, () => { gg.noStroke(); gg.fill(PAL.card); gg.rect(x0, y0, x1 - x0, y1 - y0); }, 6, 8, 10, 70);
    gg.erase(); for (let x = x0; x <= x1; x += 2 * r + 6) { gg.circle(x, y0, 2 * r); gg.circle(x, y1, 2 * r); } for (let y = y0; y <= y1; y += 2 * r + 6) { gg.circle(x0, y, 2 * r); gg.circle(x1, y, 2 * r); } gg.noErase();
    const ix0 = x0 + 40, iy0 = y0 + 40, ix1 = x1 - 40, iy1 = y1 - 130;
    gg.drawingContext.save(); gg.beginClip(); gg.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); gg.endClip();
    gg.noStroke(); gg.fill(PAL.brick); gg.rect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    wash(gg, rectPts(ix0, iy0, ix1, iy1), PAL.soot, 18, 16, 0.3, 0);
    gg.drawingContext.filter = 'blur(10px)';
    gg.fill(C(PAL.rose, 90)); poly(gg, [[ix0 - 20, iy0 + 150], [ix1 + 20, iy0 + 30], [ix1 + 20, iy0 + 90], [ix0 - 20, iy0 + 230]]);
    gg.fill(C(PAL.sage, 200)); poly(gg, [[ix0 - 20, iy0 + 200], [ix0 + 150, iy0 + 130], [ix1 + 20, iy0 + 80], [ix1 + 20, iy0 + 140], [ix0 + 170, iy0 + 200], [ix0 - 20, iy0 + 280]]);
    gg.drawingContext.filter = 'none';
    gg.fill(PAL.soot); poly(gg, [[ix0, iy1], [ix0, iy1 - 60], [ix0 + 120, iy1 - 95], [ix0 + 260, iy1 - 50], [ix1, iy1 - 80], [ix1, iy1]]);
    gg.drawingContext.restore();
    gg.noFill(); gg.stroke(PAL.wood); gg.strokeWeight(3); gg.rect(ix0 - 8, iy0 - 8, ix1 - ix0 + 16, iy1 - iy0 + 16);
    caps(gg, 'ISLAND', (x0 + x1) / 2, y1 - 82, 48, C(PAL.red));
    gg.noStroke(); gg.fill(PAL.brick); gg.textFont('Reenie Beanie'); gg.textSize(46); gg.textAlign(CENTER, BASELINE); gg.text('kvennafri', (x0 + x1) / 2, y1 - 22);
  },
  postmark(gg) {
    const cx = 430, cy = 450, R = 230, col = random([PAL.brick, PAL.red, PAL.plum]);
    gg.push(); gg.translate(cx, cy); gg.rotate(random(-0.3, 0.1));
    gg.noFill(); gg.stroke(col); gg.strokeWeight(9); gg.circle(0, 0, 2 * R); gg.strokeWeight(4); gg.circle(0, 0, 2 * R - 52);
    const word = 'REYKJAVIK  *  ', word2 = 'ISLAND';
    gg.noStroke(); gg.fill(col); gg.textFont('Georgia'); gg.textSize(48); gg.textAlign(CENTER, CENTER);
    for (let i = 0; i < word.length; i++) { const a = -PI * 0.92 + i * 0.16; gg.push(); gg.rotate(a + HALF_PI); gg.translate(0, -(R - 62)); gg.text(word[i], 0, 0); gg.pop(); }
    for (let i = 0; i < word2.length; i++) { const a = PI * 0.33 - i * 0.16 + 0.4; gg.push(); gg.rotate(a - HALF_PI); gg.translate(0, R - 62); gg.text(word2[i], 0, 0); gg.pop(); }
    gg.textSize(62); gg.text('24 X 75', 0, 0);
    for (let k = 0; k < 5; k++) { const y = -110 + k * 55, pts = []; for (let t = 0; t < 45; t++) pts.push([R - 10 + t * 8, y + sin(t * 0.45) * 14]); inkLine(gg, pts, 7, col, 230, 0.8); }
    gg.pop();
    dryErase(gg, 0.3);
  },
  'hand marks'(gg) {
    const col = random([PAL.red, PAL.brick]);
    const pts = []; for (let i = 0; i < 80; i++) { const t = i / 79 * TWO_PI * 1.12, rr = 1 + 0.05 * sin(t * 3); pts.push([450 + cos(t - 0.6) * 300 * rr, 250 + sin(t - 0.6) * 130 * rr]); }
    inkLine(gg, pts, 8, col);
    [520, 548].forEach((yy, k) => { const p = []; for (let i = 0; i < 42; i++) p.push([170 + i * 14, yy + sin(i * 0.3) * 3 + k * i * 0.25]); inkLine(gg, p, 7 - k * 2, col); });
    const z = []; for (let i = 0; i < 14; i++) z.push([200 + i * 36, 700 + random(-6, 6)], [215 + i * 36, 655 + random(-6, 6)]); inkLine(gg, z, 6, col);
    dryErase(gg, 0.22);
  },
  'index tags'(gg) {
    const ice = tagSel.value() === 'tags: iceberg';
    const tags = [['afghanistan', PAL.red, 540], ['india', PAL.rose, 600], ['vietnam', PAL.brass, 760], ['usa', PAL.plum, 820], ['iceland', PAL.cream, 700]];
    const WL = 330;
    if (ice) { wash(gg, rectPts(-40, WL, W + 40, H + 40), '#7E8466', 30, 22, 0.35, 0.6); wash(gg, rectPts(-40, WL + 300, W + 40, H + 40), PAL.moss, 26, 18, 0.8, 0.4); }
    tags.forEach(([label, col, w], i) => {
      const th = 110, y = ice ? [90, 205, 380, 525, 670][i] : 90 + i * 150, x0 = (W - (ice ? w : 620)) / 2, x1 = W - x0;
      const under = ice && y > WL, dark = col === PAL.red || col === PAL.plum;
      gg.push(); gg.translate(W / 2, y + th / 2); gg.rotate(random(-0.04, 0.04)); gg.translate(-W / 2, -(y + th / 2));
      const shape = [[x0, y], [x1 - 55, y], [x1, y + 34], [x1, y + th - 34], [x1 - 55, y + th], [x0, y + th]];
      const fill = () => { gg.noStroke(); gg.fill(under ? lerpColor(color(col), color(PAL.moss), 0.35 + (y - WL) / 900) : color(col)); poly(gg, shape); };
      if (under) { gg.drawingContext.globalAlpha = 0.85; fill(); gg.drawingContext.globalAlpha = 1; } else shadow(gg, fill, 6, 8, 10, 70);
      gg.noFill(); gg.stroke(C(PAL.card, 170)); gg.strokeWeight(5); gg.circle(x1 - 48, y + th / 2, 40);
      gg.erase(); gg.noStroke(); gg.circle(x1 - 48, y + th / 2, 28); gg.noErase();
      hand(gg, label, x0 + 40, y + th / 2 + 22, 64, C(dark || under ? PAL.card : PAL.brick, under ? 200 : 255));
      gg.pop();
    });
    if (ice) {
      const r = []; for (let x = -20; x < W + 40; x += 20) r.push([x, WL + sin(x / 40) * 5]); inkLine(gg, r, 5, PAL.card, 150, 1);
      for (let k = 0; k < 40; k++) { const x = random(W), y = random(WL + 20, H - 30), p = []; for (let t = 0; t < random(4, 14); t++) p.push([x + t * 10, y + sin(t * 0.8) * 3]); inkLine(gg, p, 2.5, PAL.card, 110, 0.5); }
      hand(gg, 'easy to see, easy to judge.', 40, 60, 48, C(PAL.brick));
      hand(gg, 'harder to notice. still there.', 40, H - 40, 48, C(PAL.card));
    }
  },
  'postcard frame'(gg) {
    const rr = (a, b, w, col) => inkLine(gg, [[a, a], [b, a], [b, b], [a, b], [a, a]], w, col, 230, 0.8);
    rr(70, 830, 7, PAL.wood); rr(92, 808, 4, PAL.brass); rr(104, 796, 2, PAL.wood);
    for (const [cx, cy, sx, sy] of [[92, 92, 1, 1], [808, 92, -1, 1], [92, 808, 1, -1], [808, 808, -1, -1]]) {
      for (let k = 0; k < 3; k++) { const a = radians(20 + k * 25), p = []; for (let t = 0; t < 40; t++) p.push([cx + sx * (30 + t * 1.6) * cos(a), cy + sy * (30 + t * 1.6) * sin(a) + sy * sin(t / 8) * 6]); inkLine(gg, p, 4, PAL.wood); }
      gg.noStroke(); gg.fill(PAL.brass); gg.circle(cx + sx * 26, cy + sy * 26, 22);
    }
    dryErase(gg, 0.18);
  },
  'dry brush'(gg) {
    [[PAL.brick, 230, 70], [PAL.red, 420, 55], [PAL.clay, 600, 80]].forEach(([col, y, w], k) => {
      const x0 = 110 + random(40), x1 = 790 - random(60);
      for (let b = 0; b < 26; b++) {
        const off = (b / 25 - 0.5) * w, p = [];
        for (let x = x0 + random(30); x < x1 - random(80); x += 8) p.push([x, y + off + sin(x / 90 + k) * 18]);
        gg.noFill(); gg.strokeWeight(random(3, 5));
        for (let i = 0; i < p.length - 1; i++) { const f = (p[i][0] - x0) / (x1 - x0); gg.stroke(C(col, 230 * (1 - f * f * f * 0.75))); gg.line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); }
      }
    });
    dryErase(gg, 0.12);
  },
  'old photo'(gg) {
    const px = 170, py = 80, pw = 560, ph = 740;
    const pts = torn(130, 40, 770, 880, 1.2);
    shadow(gg, () => paperFill(gg, pts, '#F1E8D8', 4), 6, 10, 14, 80);
    const ph2 = createGraphics(pw, ph); ph2.pixelDensity(1);
    if (userImg) { const s = max(pw / userImg.width, ph / userImg.height); ph2.imageMode(CENTER); ph2.image(userImg, pw / 2, ph / 2, userImg.width * s, userImg.height * s); }
    else { ph2.background(PAL.straw); ph2.noStroke(); for (let k = 0; k < 4; k++) { ph2.fill(lerpColor(color(PAL.moss), color(PAL.soot), k / 4)); ph2.beginShape(); ph2.vertex(0, ph); for (let x = 0; x <= pw; x += 20) ph2.vertex(x, 300 + k * 110 + noise(x * 0.01, k) * 120); ph2.vertex(pw, ph); ph2.endShape(CLOSE); } }
    ph2.loadPixels();
    for (let i = 0; i < ph2.pixels.length; i += 4) {
      const L = (ph2.pixels[i] * 0.3 + ph2.pixels[i + 1] * 0.59 + ph2.pixels[i + 2] * 0.11) / 255, x = (i / 4) % pw, y = floor(i / 4 / pw);
      const v = 1 - constrain(sqrt(sq((x - pw / 2) / (pw / 2)) + sq((y - ph / 2) / (ph / 2))) - 0.55, 0, 1) * 0.6;
      ph2.pixels[i] = (58 + L * 174) * v; ph2.pixels[i + 1] = (36 + L * 175) * v; ph2.pixels[i + 2] = (24 + L * 150) * v;
    }
    ph2.updatePixels(); gg.image(ph2, px, py); ph2.remove();
    gg.stroke(C('#FFFFFF', 90)); gg.strokeWeight(3); gg.line(140, 520 + random(-60, 60), 760, 470 + random(-60, 60));
    for (let k = 0; k < 30; k++) { const x = random(px, px + pw), y = random(py, py + ph); gg.stroke(C('#F4EDE0', 100)); gg.strokeWeight(1); gg.line(x, y, x + random(-40, 40), y + random(-60, 60)); }
    gg.noStroke(); gg.fill(PAL.soot);
    for (const [cx, cy, sx, sy] of [[130, 40, 1, 1], [770, 40, -1, 1], [130, 880, 1, -1], [770, 880, -1, -1]]) gg.triangle(cx - sx * 8, cy - sy * 8, cx + sx * 90, cy - sy * 8, cx - sx * 8, cy + sy * 90);
  },
  'journal page'(gg) {
    const pts = torn(150, 60, 760, 860, 1);
    shadow(gg, () => paperFill(gg, pts, '#F1E8D8', 14), 6, 10, 14, 80);
    gg.stroke(C(PAL.clay, 90)); gg.strokeWeight(2); for (let y = 170; y < 840; y += 44) gg.line(150, y, 760, y);
    gg.stroke(C(PAL.red, 140)); gg.strokeWeight(3); gg.line(260, 60, 260, 860);
    ['iceland, notes', "the women's day off.", 'who keeps it running'].forEach((s, i) => hand(gg, s, 285, 206 + i * 88, 52, C(PAL.brick)));
    gg.erase(); gg.noStroke(); for (const y of [200, 460, 720]) gg.circle(200, y, 34); gg.triangle(760, 760, 760, 862, 658, 862); gg.noErase();
    gg.noStroke(); gg.fill(PAL.cream); gg.triangle(760, 760, 660, 860, 672, 772);
  },
  'ink + coffee'(gg) {
    const rc = [random(450, 700), random(400, 650)];
    for (let k = 0; k < 40; k++) { gg.noFill(); gg.stroke(C(PAL.clay, random(10, 30))); gg.strokeWeight(random(6, 16)); gg.circle(rc[0] + random(-3, 3), rc[1] + random(-3, 3), 370 + random(-6, 6)); }
    gg.noStroke(); gg.fill(C(PAL.straw, 30)); gg.circle(rc[0], rc[1], 360);
    for (let b = 0; b < 3; b++) wash(gg, ellPts(random(250, 650), random(250, 650), random(50, 90), random(40, 80), 14), PAL.soot, 40, 14, 1.6, 0);
    gg.noStroke(); gg.fill(C(PAL.soot, 220));
    for (let k = 0; k < 70; k++) { const a = random(TWO_PI), r = random(80, 300); gg.circle(450 + cos(a) * r, 450 + sin(a) * r, random(3, 16)); }
    dryErase(gg, 0.12);
  },
  'clip + twine'(gg) {
    const arc = (cx, cy, r, a0, a1, n = 30) => { const o = []; for (let t = 0; t <= n; t++) o.push([cx + r * cos(a0 + (a1 - a0) * t / n), cy + r * sin(a0 + (a1 - a0) * t / n)]); return o; };
    const clip = [[330, 560], [330, 230], ...arc(380, 230, 50, PI, TWO_PI), [430, 640], ...arc(395, 640, 35, 0, PI), [360, 290]];
    shadow(gg, () => { gg.noFill(); gg.stroke('#9A7F45'); gg.strokeWeight(14); gg.beginShape(); clip.forEach(p => gg.vertex(p[0], p[1])); gg.endShape(); }, 6, 8, 8, 90);
    gg.stroke(C('#E3CF96', 180)); gg.strokeWeight(4); gg.beginShape(); clip.forEach(p => gg.vertex(p[0] - 3, p[1] - 3)); gg.endShape();
    const tw = [[...Array(50)].map((_, t) => [520 + t * 6, 300 + sin(t / 7) * 30]), arc(640, 420, 70, -HALF_PI, PI * 1.3, 40), arc(560, 470, 60, 0, PI * 1.6, 36), [[600, 470], [540, 720], [520, 800]], [[600, 470], [700, 700], [740, 790]]];
    tw.forEach(p => { inkLine(gg, p, 7, PAL.clay, 255, 1.5); inkLine(gg, p, 2, PAL.brick, 160, 2.5); });
  }
};

function render() {
  randomSeed(seed); noiseSeed(seed);
  g.clear(); g.push();
  DRAW[sel.value()](g);
  g.pop();
  const regAmt = { 'pencil hatching': 0, 'hand marks': 0.3, postmark: 0.4, 'old photo': 0.3, 'dry brush': 0.5, 'ink + coffee': 0.3 };
  if (printBox.checked()) printLook(g, regAmt[sel.value()] ?? 1);
  show();
}
function show() {
  const b = bgSel.value();
  if (b === 'bg: cream') background(PAL.cream);
  else if (b === 'bg: dark') background(PAL.soot);
  else { clear(); for (let y = 0; y < H; y += 30) { for (let x = 0; x < W; x += 30) { noStroke(); fill((x + y) / 30 % 2 ? 235 : 250); rect(x, y, 30, 30); } } }
  image(g, 0, 0);
}
