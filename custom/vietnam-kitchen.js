/* =========================================================================
   VIETNAM KITCHEN  (Vietnam page, beside the first sheet of text)

   An old Vietnamese kitchen corner, drawn in code, then painted over in warm
   watercolour (paintKitchen): a loose wash first, then short brush strokes that
   follow the shapes, broad ones over the walls, fine ones on the pots and shelves.
   It sits on the asset kit's torn cream mount with dark corner tabs
   (custom/asset-kit/sketch.js). A new kitchen every time the page opens.

   publication.js calls   kitchenPhoto()   and puts the element it returns
   where a scrap picture would go. The picture is drawn once with p5, copied
   onto a plain <canvas>, and p5 is closed again.
   ========================================================================= */
function kitchenPhoto() {
  const W = 700, H = 900;                       // the photo on its mount, with room for the shadow
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.className = 'scrap kitchen';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'An old photograph of a Vietnamese kitchen corner: shelves, a bucket, plastic bags and pots on a tiled counter');
  loadP5().then(P5 => new P5(p => {
    p.setup = () => {
      p.noCanvas(); p.pixelDensity(1);
      const seed = Math.floor(Math.random() * 1e6);
      p.randomSeed(seed); p.noiseSeed(seed);
      const g = p.createGraphics(W, H); g.pixelDensity(1);
      oldPhoto(p, g, W, H);
      canvas.getContext('2d').drawImage(g.elt, 0, 0);
      p.remove();
    };
  })).catch(() => canvas.remove());
  return canvas;
}

// The asset kit's "old photo", moved so its mount fills this canvas.
function oldPhoto(p, gg, W, H) {
  const ox = -100, oy = -10;                    // the kit draws it on a 900 x 900 sheet
  const px = 170 + ox, py = 80 + oy, pw = 560, ph = 740;
  const C = (h, a) => { const c = p.color(h); c.setAlpha(a); return c; };
  const poly = pts => { gg.beginShape(); for (const q of pts) gg.vertex(q[0], q[1]); gg.endShape(p.CLOSE); };
  const torn = (x0, y0, x1, y1, amp) => {
    const out = [], edge = (a, b, n) => {
      const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny);
      for (let i = 0; i < n; i++) { const t = i / n, o = p.random(-amp, amp) + Math.sin(t * 9 + p.random()) * amp * 0.6; out.push([p.lerp(a[0], b[0], t) + nx / L * o, p.lerp(a[1], b[1], t) + ny / L * o]); }
    };
    edge([x0, y0], [x1, y0], 50); edge([x1, y0], [x1, y1], 50); edge([x1, y1], [x0, y1], 50); edge([x0, y1], [x0, y0], 50);
    return out;
  };
  // mount: torn cream card with a soft brown shadow and a few clay spots
  const pts = torn(130 + ox, 40 + oy, 770 + ox, 880 + oy, 1.2);
  const ctx = gg.drawingContext;
  ctx.save(); ctx.shadowColor = 'rgba(71,44,35,' + (80 / 255) + ')'; ctx.shadowBlur = 14; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 10;
  gg.noStroke(); gg.fill('#F1E8D8'); poly(pts); ctx.restore();
  ctx.save(); gg.beginClip(); poly(pts); gg.endClip();
  for (let i = 0; i < 4; i++) { gg.fill(C('#946C52', p.random(20, 60))); const r = p.random(3, 14); gg.ellipse(p.random(W), p.random(H), r, r); }
  ctx.restore();
  // the kitchen, painted
  const ph2 = makeKitchen(p, pw, ph), painted = paintKitchen(p, ph2, pw, ph);
  gg.image(painted, px, py); ph2.remove(); painted.remove();
  gg.noStroke(); gg.fill('#1A0D0B');
  for (const [cx, cy, sx, sy] of [[130, 40, 1, 1], [770, 40, -1, 1], [130, 880, 1, -1], [770, 880, -1, -1]])
    gg.triangle(cx + ox - sx * 8, cy + oy - sy * 8, cx + ox + sx * 90, cy + oy - sy * 8, cx + ox - sx * 8, cy + oy + sy * 90);
  paperTooth(p, gg, W, H);
}

// The asset kit's print look: halftone, slight misregistration, ink fading toward the card.
function printLook(p, gg, W, H, reg) {
  const GW = Math.ceil(W / 3), GH = Math.ceil(H / 3), small = new Float32Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) small[y * GW + x] = p.noise(x * 0.105, y * 0.105) * 0.6 + p.noise(x * 1.2, y * 1.2) * 0.4;
  gg.loadPixels(); const px = gg.pixels, src = Uint8ClampedArray.from(px);
  const cr = 0xEF, cg = 0xE6, cb = 0xD8, cell = 5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (src[i + 3] === 0) continue;
    let r = src[i]; const gr = src[i + 1], b = src[i + 2];
    const dark = 1 - (r + gr + b) / 765, grain = small[((y / 3) | 0) * GW + ((x / 3) | 0)] + (Math.random() - 0.5) * 0.12;
    const u = (x + y) * 0.7071, v = (x - y) * 0.7071;
    const fu = ((u % cell) + cell) % cell / cell - 0.5, fv = ((v % cell) + cell) % cell / cell - 0.5;
    const dot = Math.sqrt(fu * fu + fv * fv) / 0.707 < Math.sqrt(dark) * 0.9 ? 1 : 0;
    const shade = (1 - 0.12 * (dot - dark)) * (1 + (grain - 0.5) * 0.1);
    if (reg > 0 && x > 0 && y > 0) { const k = ((y - 1) * W + (x - 1)) * 4; if (src[k + 3] > 0) r = r * (1 - 0.5 * reg) + src[k] * 0.5 * reg; }
    px[i] = r * shade * 0.94 + cr * 0.06; px[i + 1] = gr * shade * 0.94 + cg * 0.06; px[i + 2] = b * shade * 0.94 + cb * 0.06;
  }
  gg.updatePixels();
}

// The grey kitchen, painted: each tone becomes a warm watercolour colour (umber in the shadows,
// rose and sage in the middle, cream in the light), laid as a soft wash and then as brush strokes
// that run along the edges of things. Broad strokes everywhere, then finer ones where there is detail.
function paintKitchen(p, src, u, v) {
  src.loadPixels();
  const L = new Float32Array(u * v);
  for (let i = 0; i < u * v; i++) L[i] = src.pixels[i * 4] / 255;
  const lum = (x, y) => L[Math.min(v - 1, Math.max(0, y | 0)) * u + Math.min(u - 1, Math.max(0, x | 0))];
  const STOPS = [[0, [43, 27, 21]], [.3, [96, 66, 52]], [.5, [150, 108, 92]], [.65, [176, 150, 124]], [.8, [214, 196, 168]], [1, [242, 232, 214]]];
  const colour = (t, x, y) => {
    let k = 1; while (k < STOPS.length - 1 && STOPS[k][0] < t) k++;
    const [t0, c0] = STOPS[k - 1], [t1, c1] = STOPS[k], f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    const c = c0.map((q, j) => q + (c1[j] - q) * f);
    const n = p.noise(x * 0.008, y * 0.008), sage = Math.max(0, n - 0.55) * 1.4, rose = Math.max(0, 0.45 - n) * 1.2;   // drifts of sage and rose
    return [c[0] - sage * 30 + rose * 26, c[1] + sage * 12 - rose * 8, c[2] - sage * 4 - rose * 4];
  };
  const g = p.createGraphics(u, v); g.pixelDensity(1);
  const ctx = g.drawingContext;
  // the wash: the picture blurred, coloured, laid down soft
  const small = p.createGraphics(Math.ceil(u / 5), Math.ceil(v / 5)); small.pixelDensity(1);
  small.image(src, 0, 0, small.width, small.height); small.loadPixels();
  for (let i = 0; i < small.pixels.length; i += 4) {
    const x = (i / 4) % small.width * 5, y = Math.floor(i / 4 / small.width) * 5, c = colour(small.pixels[i] / 255, x, y);
    small.pixels[i] = c[0]; small.pixels[i + 1] = c[1]; small.pixels[i + 2] = c[2];
  }
  small.updatePixels();
  ctx.imageSmoothingEnabled = true; ctx.filter = 'blur(3px)'; g.image(small, -4, -4, u + 8, v + 8); ctx.filter = 'none'; small.remove();
  // the strokes
  ctx.lineCap = 'round';
  const stroke = (x, y, len, width, alpha) => {
    const gx = lum(x + 2, y) - lum(x - 2, y), gy = lum(x, y + 2) - lum(x, y - 2), edge = Math.hypot(gx, gy);
    const a = (edge > 0.02 ? Math.atan2(gy, gx) + Math.PI / 2 : p.noise(x * 0.01, y * 0.01) * Math.PI * 2) + p.random(-0.25, 0.25);
    const c = colour(lum(x, y) + p.random(-0.04, 0.04), x, y), dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
    ctx.strokeStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.quadraticCurveTo(x + dy * 0.2, y - dx * 0.2, x + dx, y + dy); ctx.stroke();
    return edge;
  };
  for (let i = 0; i < 2200; i++) stroke(p.random(u), p.random(v), p.random(10, 22), p.random(5, 9), 0.34);
  for (let i = 0; i < 17000; i++) {
    const x = p.random(u), y = p.random(v), e = Math.hypot(lum(x + 2, y) - lum(x - 2, y), lum(x, y + 2) - lum(x, y - 2));
    if (e < 0.03 && p.random() < 0.55) continue;                      // the fine brush goes where the detail is
    stroke(x, y, p.random(4, 10), p.random(1.5, 3.4), 0.58);
  }
  // the edges of things drawn back in with a fine brush of umber, so the kitchen still reads
  g.loadPixels();
  for (let y = 1; y < v - 1; y++) for (let x = 1; x < u - 1; x++) {
    const e = Math.hypot(L[y * u + x + 1] - L[y * u + x - 1], L[(y + 1) * u + x] - L[(y - 1) * u + x]);
    if (e < 0.12) continue;
    const i = (y * u + x) * 4, f = Math.min(0.45, (e - 0.12) * 1.6) * (0.7 + p.noise(x * 0.05, y * 0.05) * 0.6);
    g.pixels[i] = g.pixels[i] * (1 - f) + 40 * f; g.pixels[i + 1] = g.pixels[i + 1] * (1 - f) + 26 * f; g.pixels[i + 2] = g.pixels[i + 2] * (1 - f) + 20 * f;
  }
  g.updatePixels();
  // pigment pooled in the darks, and the paper showing through in the lights
  for (let i = 0; i < 260; i++) {
    const x = p.random(u), y = p.random(v), t = lum(x, y);
    if (t < 0.35) { ctx.fillStyle = `rgba(36,22,16,${p.random(0.05, 0.12)})`; ctx.beginPath(); ctx.ellipse(x, y, p.random(6, 22), p.random(4, 14), p.random(3), 0, Math.PI * 2); ctx.fill(); }
    else if (t > 0.75) { ctx.fillStyle = `rgba(250,244,232,${p.random(0.1, 0.25)})`; ctx.beginPath(); ctx.ellipse(x, y, p.random(4, 14), p.random(3, 9), p.random(3), 0, Math.PI * 2); ctx.fill(); }
  }
  return g;
}

// The paper's tooth over the whole card, in place of a photo's halftone.
function paperTooth(p, gg, W, H) {
  gg.loadPixels(); const px = gg.pixels;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (px[i + 3] === 0) continue;
    const k = 1 + (p.noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (Math.random() - 0.5) * 0.05;
    px[i] *= k; px[i + 1] *= k; px[i + 2] *= k;
  }
  gg.updatePixels();
}

// ---------- the kitchen, in greys: the drawing underneath the paint ----------
function makeKitchen(p, u, v) {
  const g = p.createGraphics(u, v); g.pixelDensity(1);
  const X = f => f * u, Y = f => f * v, ctx = g.drawingContext;
  g.noStroke(); g.background(98);

  // stained cement wall
  for (let i = 0; i < 900; i++) {
    g.fill(p.random(55, 150), p.random(10, 40));
    g.ellipse(p.random(u), p.random(v * .85), p.random(10, 90), p.random(10, 90));
  }
  for (let i = 0; i < 70; i++) {
    g.fill(p.random(35, 90), 40);
    g.rect(p.random(X(.2), u), p.random(Y(.05), Y(.45)), p.random(1, 4), p.random(20, 150));
  }

  // white wall tiles
  const tx0 = X(.56), ty0 = Y(.5), ty1 = Y(.8), ts = X(.085);
  g.stroke(135); g.strokeWeight(1.3);
  for (let y = ty0; y < ty1; y += ts) for (let x = tx0; x < u; x += ts) { g.fill(200 + p.random(-14, 10)); g.rect(x + p.random(-.8, .8), y, ts, ts); }
  g.noStroke();
  for (let i = 0; i < 520; i++) { g.fill(p.random(60, 140), p.random(20, 100)); g.ellipse(p.random(tx0, u), p.random(ty0, ty1), p.random(1, 5)); }
  for (let i = 0; i < 18; i++) { g.fill(p.random(70, 110)); g.ellipse(p.random(tx0, u), p.random(ty0, ty1), p.random(4, 12), p.random(3, 8)); }

  // gạch bông flower border
  const by0 = Y(.43), bh = Y(.07);
  g.fill(172); g.rect(tx0 - X(.02), by0, u, bh);
  for (let x = tx0 + X(.04); x < u + X(.06); x += X(.11)) kFlower(p, g, x + p.random(-3, 3), by0 + bh / 2, bh * .36);
  g.fill(150); g.rect(X(.13), Y(.45), X(.14), Y(.07));
  kFlower(p, g, X(.2), Y(.485), bh * .3);

  // doorway darkness from the left
  let gr = ctx.createLinearGradient(0, 0, X(.52), 0);
  gr.addColorStop(0, 'rgba(6,6,6,1)'); gr.addColorStop(.3, 'rgba(6,6,6,.62)'); gr.addColorStop(1, 'rgba(6,6,6,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, u, v);
  g.fill(8); g.rect(0, 0, X(.12), v);

  // top shelf
  for (let i = 0; i < 3; i++) { g.fill(p.random(140, 210)); g.arc(X(.52 + i * .18 + p.random(-.03, .03)), Y(.1), X(.17), Y(.09), p.PI, p.TWO_PI); }
  g.fill(228); g.ellipse(X(.47), Y(.085), X(.09), Y(.06));
  kShelf(p, g, X(.16), Y(.118), u + 5, Y(.078), Y(.022));
  g.fill(120); g.ellipse(X(.36), Y(.15), X(.2), Y(.03));

  // middle shelf + bucket
  const sxl = X(.14), syl = Y(.385), syr = Y(.335);
  kShelf(p, g, sxl, syl, u + 5, syr, Y(.016));
  const bx = X(.34), sy = p.lerp(syl, syr, (bx - sxl) / (u - sxl));
  kPot(p, g, bx, sy, X(.185), X(.15), Y(.14), 'bucket');

  // plastic bags
  const cx = X(.6), cy = Y(.3);
  for (let i = 0; i < 75; i++) kBlob(p, g, cx + p.randomGaussian() * X(.06), cy + p.randomGaussian() * Y(.045), p.random(10, 34), p.random(195, 245));
  for (let i = 0; i < 34; i++) kBlob(p, g, cx + X(.02) + p.randomGaussian() * X(.05), cy + Y(.08) + p.randomGaussian() * Y(.035), p.random(8, 26), p.random(135, 175));

  // counter
  g.fill(16); g.rect(X(.17), Y(.82), u, v);
  g.fill(150); g.quad(X(.17), Y(.765), u, Y(.79), u, Y(.92), X(.17), Y(.81));
  for (let i = 0; i < 160; i++) {
    g.fill(p.random(120, 200), p.random(20, 70));
    const t = p.random(), x = p.lerp(X(.17), u, t);
    g.ellipse(x, p.random(p.lerp(Y(.765), Y(.79), t), p.lerp(Y(.81), Y(.92), t)), p.random(3, 30), p.random(2, 8));
  }
  g.fill(80); g.quad(X(.17), Y(.81), u, Y(.92), u, Y(.965), X(.17), Y(.85));
  g.fill(28); g.ellipse(X(.08), Y(.98), X(.24), Y(.12));
  g.noFill(); g.stroke(70); g.strokeWeight(2); g.arc(X(.08), Y(.93), X(.16), Y(.03), p.PI, p.TWO_PI); g.noStroke();

  // basin + pot, scoop, saucepan, glass of tea
  kPot(p, g, X(.48), Y(.815), X(.42), X(.34), Y(.09), 'basin');
  kPot(p, g, X(.5), Y(.725), X(.34), X(.3), Y(.09), 'pot');
  kPot(p, g, X(.26), Y(.8), X(.13), X(.12), Y(.05), 'scoop');
  kPot(p, g, X(.65), Y(.845), X(.2), X(.17), Y(.075), 'pan');
  g.fill(150, 210); g.quad(X(.855), Y(.8), X(.91), Y(.8), X(.905), Y(.86), X(.86), Y(.86));
  g.fill(110, 200); g.quad(X(.857), Y(.815), X(.908), Y(.815), X(.905), Y(.86), X(.86), Y(.86));
  g.stroke(235, 200); g.strokeWeight(1.5); g.line(X(.865), Y(.805), X(.867), Y(.855)); g.noStroke();

  // window light from the right
  gr = ctx.createRadialGradient(X(.8), Y(.55), 10, X(.8), Y(.55), X(.75));
  gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, u, v);

  // bright, textured photo: lifted tones, grain, fibre, faded patches, dust
  const streak = [];
  for (let x = 0; x < u; x++) streak[x] = (p.noise(x * .15) - .5) * 22 + (p.random() < .025 ? p.random(-30, 30) : 0);
  g.loadPixels();
  for (let y = 0; y < v; y++) {
    const row = (p.noise(500, y * .05) - .5) * 10;
    for (let x = 0; x < u; x++) {
      const i = 4 * (y * u + x);
      let c = (g.pixels[i] - 128) * 1.25 + 128;
      c = 255 * p.pow(p.constrain(c, 0, 255) / 255, .55);
      c = 50 + c * .8;
      c += (p.noise(x * .025, y * .025) - .5) * 30 + (p.noise(x * .4, y * .06 + 30) - .5) * 22 + p.random(-32, 32) + streak[x] + row;
      if (p.noise(x * .012 + 70, y * .012) > .7) c += 35;
      if (p.random() < .002) c = p.random() < .6 ? p.random(20, 70) : 255;
      c = p.constrain(c, 0, 255);
      g.pixels[i] = g.pixels[i + 1] = g.pixels[i + 2] = c; g.pixels[i + 3] = 255;
    }
  }
  g.updatePixels();
  return g;
}

function kFlower(p, g, x, y, r) {
  g.push(); g.translate(x, y);
  g.fill(78); for (let k = 0; k < 4; k++) { g.push(); g.rotate(k * p.HALF_PI + p.PI / 4); g.ellipse(r * 1.25, 0, r * 1.1, r * .45); g.pop(); }
  g.fill(112); for (let k = 0; k < 8; k++) { g.push(); g.rotate(k * p.PI / 4); g.ellipse(r * .55, 0, r * .9, r * .6); g.pop(); }
  g.fill(140); g.circle(0, 0, r * .8); g.fill(215); g.circle(0, 0, r * .3);
  g.pop();
}

function kShelf(p, g, xl, yl, xr, yr, th) {
  g.fill(0, 70); g.quad(xl, yl + th, xr, yr + th, xr, yr + th * 2.6, xl, yl + th * 1.8);
  g.fill(32); g.quad(xl, yl, xr, yr, xr, yr + th, xl, yl + th);
  g.stroke(115, 160); g.strokeWeight(1.5); g.line(xl, yl, xr, yr); g.noStroke();
}

function kBlob(p, g, x, y, r, c) {
  g.stroke(c, p.random(120, 220)); g.strokeWeight(p.random(1, 2.4)); g.fill(c, p.random(30, 90));
  g.beginShape();
  for (let k = 0; k < 8; k++) { const a = k / 8 * p.TWO_PI; g.curveVertex(x + Math.cos(a) * r * p.random(.4, 1.2), y + Math.sin(a) * r * p.random(.3, 1.1)); }
  g.endShape(p.CLOSE); g.noStroke();
}

function kPot(p, g, cx, base, wt, wb, h, kind) {
  const top = base - h, steps = 140, dark = kind === 'pot', light = kind === 'scoop' ? 175 : 0;
  g.strokeWeight(2.2);
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const s = light || (dark ? 38 + 70 * p.exp(-p.sq((k - .4) / .14)) : 80 + 140 * p.exp(-p.sq((k - .38) / .13)) + 45 * p.exp(-p.sq((k - .82) / .07)));
    g.stroke(s + p.random(-4, 4));
    g.line(p.lerp(cx - wt / 2, cx + wt / 2, k), top, p.lerp(cx - wb / 2, cx + wb / 2, k), base);
  }
  g.noStroke();
  g.fill(dark ? 25 : 40); g.ellipse(cx, top, wt, wt * .16);
  g.noFill(); g.stroke(dark ? 120 : 205); g.strokeWeight(2.5); g.ellipse(cx, top, wt, wt * .16);
  g.stroke(0, 90); g.strokeWeight(3); g.arc(cx, base, wb, wb * .14, 0, p.PI);
  if (kind === 'pot') {
    g.stroke(150); g.strokeWeight(1.5); g.arc(cx, top + 3, wt * .9, wt * .12, p.PI * 1.1, p.PI * 1.9);
    g.noFill(); g.stroke(22); g.strokeWeight(6);
    g.arc(cx - wt / 2 - 6, top + 4, 22, 30, p.HALF_PI, p.PI * 1.5);
    g.arc(cx + wt / 2 + 6, top + 4, 22, 30, -p.HALF_PI, p.HALF_PI);
  }
  if (kind === 'bucket') {
    g.stroke(160); g.strokeWeight(2.5); g.arc(cx, top, wt * .95, h * 1.6, p.PI, p.TWO_PI);
    g.stroke(175, 160); g.strokeWeight(2); g.arc(cx, base - h * .12, wb * 1.01, wb * .14, 0, p.PI);
  }
  if (kind === 'scoop') { g.stroke(165); g.strokeWeight(9); g.line(cx - wt * .45, top + 2, cx - wt * 1.05, top - h * 1.1); }
  if (kind === 'pan') {
    g.stroke(178); g.strokeWeight(10); g.line(cx - wt * .3, top - 2, cx - wt * 1.05, top - h * 1.25);
    g.stroke(70); g.strokeWeight(2); g.line(cx - wt * .3, top + 4, cx - wt * 1.05, top - h * 1.25 + 6);
  }
  g.noStroke();
}
