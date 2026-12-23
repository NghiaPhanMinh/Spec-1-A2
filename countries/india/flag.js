/* India: the flag at the top of the page.
   Painted with the brush of our Afghanistan page (countries/afghanistan/paint-it-yourself/brush.js and countries/afghanistan/pieces.js).
   Code written with AI help (Claude). */
(function () {
  const cv = document.getElementById('flag');
  if (!cv) { return; }
  const W = cv.width, H = cv.height, ctx = cv.getContext('2d');
  const SAFFRON = '#C9853F', PAPER = '#F1EBDF', GREEN = '#5C6642', NAVY = '#2B3A5C', PENCIL = '#473930';

  let seed = 1947;                       // fixed seed: the flag looks the same every time
  function rand() { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function random(a, b) { return a + rand() * (b - a); }
  function gauss() { return Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand()); }
  function rgba(h, a) { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + Math.min(255, a) / 255 + ')'; }

  // the paper's tooth: smooth value noise
  const G = 4, cols = Math.ceil(W / G) + 2, rows = Math.ceil(H / G) + 2, lattice = [];
  for (let i = 0; i < cols * rows; i++) { lattice.push(rand()); }
  function grain(x, y) {
    const gx = x / G, gy = y / G, i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = lattice[j * cols + i], b = lattice[j * cols + i + 1], c = lattice[(j + 1) * cols + i], d = lattice[(j + 1) * cols + i + 1];
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }
  function densify(pts, seg) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], k = Math.max(1, Math.floor(Math.hypot(a[0] - b[0], a[1] - b[1]) / seg));
      for (let t = 0; t < k; t++) { out.push([a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k]); }
    }
    return out;
  }
  function deform(pts, depth, v) {
    for (let d = 0; d < depth; d++) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(a[0] - b[0], a[1] - b[1]);
        out.push(a, [(a[0] + b[0]) / 2 + gauss() * v * L * 0.22, (a[1] + b[1]) / 2 + gauss() * v * L * 0.22]);
      }
      pts = out;
    }
    return pts;
  }
  function poly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { c.lineTo(pts[i][0], pts[i][1]); } c.closePath(); }
  // watercolour wash: many translucent deformed layers and a darker pooled rim
  function wash(c, pts, col, alpha, layers, v, rim) {
    const base = deform(densify(pts, 84), 3, v);
    c.fillStyle = rgba(col, alpha);
    for (let k = 0; k < layers; k++) { poly(c, deform(base, 3, v * 0.8)); c.fill(); }
    c.strokeStyle = rgba(col, 60 * rim); c.lineWidth = 1.6; c.lineJoin = 'round'; poly(c, deform(base, 2, v * 0.3)); c.stroke();
  }
  // paint skips where the paper's tooth is high: the white speckles
  function dryErase(c, amt) {
    const img = c.getImageData(0, 0, W, H), p = img.data;
    for (let i = 0, j = 0; i < p.length; i += 4, j++) { if (p[i + 3] > 0 && grain(j % W, j / W | 0) + random(-0.12, 0.12) < amt) { p[i + 3] *= 0.15; } }
    c.putImageData(img, 0, 0);
  }
  // graphite: a line that wavers, gone over once or twice
  function pencil(c, q, times) {
    for (let t = 0; t < times; t++) {
      c.strokeStyle = rgba(PENCIL, 255 * random(.3, .66)); c.lineWidth = random(.6, 1.2); c.lineCap = c.lineJoin = 'round';
      c.beginPath(); c.moveTo(q[0][0] + gauss(), q[0][1] + gauss());
      for (let j = 0; j < q.length - 1; j++) {
        const x = q[j][0], y = q[j][1], u = q[j + 1][0], v = q[j + 1][1], n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / 16));
        for (let k = 1; k <= n; k++) { c.lineTo(x + (u - x) * k / n + gauss() * .6 + (k === n ? gauss() : 0), y + (v - y) * k / n + gauss() * .6); }
      }
      c.stroke();
    }
  }

  const paint = document.createElement('canvas');
  paint.width = W; paint.height = H;
  const p = paint.getContext('2d', { willReadFrequently: true });
  const x0 = 72, y0 = 69, x1 = W - 72, y1 = H - 69, bh = (y1 - y0) / 3;      // same margin as the Afghan flag

  // three bands, each laid twice so the colour pools unevenly; they overlap a little
  [SAFFRON, PAPER, GREEN].forEach(function (col, i) {
    const a = y0 + i * bh - (i ? 4 : 0), b = y0 + (i + 1) * bh + (i < 2 ? 4 : 0), light = i === 1;
    for (let pass = 0; pass < 2; pass++) { wash(p, [[x0, a], [x1, a], [x1, b], [x0, b]], col, light ? (pass ? 8 : 10) : (pass ? 9 : 13), light ? 10 : 24, .32, light ? .5 : .6); }
  });
  // faint diagonal strokes across each band
  [SAFFRON, PENCIL, GREEN].forEach(function (col, i) {
    p.save(); p.beginPath(); p.rect(x0 + 8, y0 + i * bh + 8, x1 - x0 - 16, bh - 16); p.clip();
    p.translate((x0 + x1) / 2, y0 + (i + .5) * bh); p.rotate([.5, -.6, .9][i]);
    for (let t = -500; t < 500; t += random(7, 11)) {
      p.strokeStyle = rgba(col, i === 1 ? random(8, 20) : random(25, 60)); p.lineWidth = random(.8, 1.4);
      p.beginPath(); p.moveTo(-500, t); p.lineTo(500, t + random(-1, 1)); p.stroke();
    }
    p.restore();
  });

  // the Ashoka Chakra: a hand-drawn ring, a hub and 24 spokes, round and evenly spaced
  const cx = (x0 + x1) / 2, cy = y0 + 1.5 * bh, R = bh * .39, TAU = Math.PI * 2;
  p.lineCap = 'round'; p.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    const ph = random(0, TAU);
    p.strokeStyle = rgba(NAVY, pass ? 150 : 215); p.lineWidth = pass ? 1.6 : 3.2; p.beginPath();
    for (let k = 0; k <= 90; k++) { const a = TAU * k / 90, r = R + .7 * Math.sin(3 * a + ph) + .25 * gauss(); p.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    p.stroke();
  }
  p.fillStyle = rgba(NAVY, 230); p.beginPath(); p.arc(cx, cy, R * .12, 0, TAU); p.fill();
  for (let k = 0; k < 24; k++) {
    const a = TAU * k / 24, a2 = a + TAU / 48, r0 = R * .12, r1 = R - 1.5;
    p.strokeStyle = rgba(NAVY, random(185, 230)); p.lineWidth = random(1.1, 1.6);
    p.beginPath(); p.moveTo(cx + Math.cos(a) * r0 + gauss() * .3, cy + Math.sin(a) * r0 + gauss() * .3);
    p.lineTo(cx + Math.cos(a) * r1 + gauss() * .4, cy + Math.sin(a) * r1 + gauss() * .4); p.stroke();
    p.fillStyle = rgba(NAVY, 220); p.beginPath(); p.arc(cx + Math.cos(a2) * (R - 5.5), cy + Math.sin(a2) * (R - 5.5), 1.5, 0, TAU); p.fill();   // small dot between the spokes
  }
  dryErase(p, .1);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(paint, 0, 0);

  // pencil over the paint: the outline and the folds between the bands
  pencil(ctx, [[x0 - 3, y0 + 1], [x1 + 2, y0 - 2], [x1 + 1, y1 + 3], [x0 - 1, y1 - 1], [x0 - 3, y0 + 1]], 2);
  for (let i = 1; i < 3; i++) { pencil(ctx, [[x0 - 2, y0 + i * bh + random(-2, 2)], [x1 + 2, y0 + i * bh + random(-2, 2)]], 1); }
})();
