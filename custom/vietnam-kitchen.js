/* =========================================================================
   VIETNAM KITCHEN  (Vietnam page, beside the first sheet of text)

   An old Vietnamese kitchen corner, drawn in code and printed as the asset
   kit's "old photo" (custom/asset-kit/sketch.js): sepia, vignette, torn cream
   mount, dark corner tabs, scratches and the halftone print look.
   A new kitchen every time the page opens.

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
  // the photo: the kitchen, toned sepia with a vignette
  const ph2 = makeKitchen(p, pw, ph);
  ph2.loadPixels();
  for (let i = 0; i < ph2.pixels.length; i += 4) {
    const L = (ph2.pixels[i] * 0.3 + ph2.pixels[i + 1] * 0.59 + ph2.pixels[i + 2] * 0.11) / 255, x = (i / 4) % pw, y = Math.floor(i / 4 / pw);
    const v = 1 - p.constrain(Math.sqrt(((x - pw / 2) / (pw / 2)) ** 2 + ((y - ph / 2) / (ph / 2)) ** 2) - 0.55, 0, 1) * 0.6;
    ph2.pixels[i] = (58 + L * 174) * v; ph2.pixels[i + 1] = (36 + L * 175) * v; ph2.pixels[i + 2] = (24 + L * 150) * v;
  }
  ph2.updatePixels(); gg.image(ph2, px, py); ph2.remove();
  // a crease and scratches, then the corner tabs
  gg.stroke(C('#FFFFFF', 90)); gg.strokeWeight(3); gg.line(140 + ox, 520 + oy + p.random(-60, 60), 760 + ox, 470 + oy + p.random(-60, 60));
  for (let k = 0; k < 30; k++) { const x = p.random(px, px + pw), y = p.random(py, py + ph); gg.stroke(C('#F4EDE0', 100)); gg.strokeWeight(1); gg.line(x, y, x + p.random(-40, 40), y + p.random(-60, 60)); }
  gg.noStroke(); gg.fill('#1A0D0B');
  for (const [cx, cy, sx, sy] of [[130, 40, 1, 1], [770, 40, -1, 1], [130, 880, 1, -1], [770, 880, -1, -1]])
    gg.triangle(cx + ox - sx * 8, cy + oy - sy * 8, cx + ox + sx * 90, cy + oy - sy * 8, cx + ox - sx * 8, cy + oy + sy * 90);
  printLook(p, gg, W, H, 0.3);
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

// ---------- the kitchen, in greys: a bright, textured black-and-white photo ----------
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
