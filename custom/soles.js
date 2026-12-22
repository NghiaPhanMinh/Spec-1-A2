// Painted shoe prints, shared by the lake and the march picture (Iceland).
const SOLES = (() => {
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* shoes:start */
  // Six soles, so that each woman (and a child) leaves her own. F forefoot, H heel, A what joins them.
  const SHAPES = {   // one outline each, toe to the right; the inner side (below, -y) curves in at the arch
    hiker:   { F: [[-15, 0], [-14, 4.2], [-11, 5.8], [-7, 6.1], [-3, 6.1], [2, 6.1], [8, 7.6], [13, 6.2], [15.8, 1.5], [15, -2.8], [12, -6.2], [6, -6.8], [1, -5], [-3, -4.9], [-7, -4.9], [-11, -5.6], [-14, -3.8]], gap: [-6.2, -2.8] },
    wellie:  { F: [[-16, 0], [-15, 4.8], [-11, 6.4], [-5, 6.1], [1, 6.2], [8, 7.6], [13.5, 6], [16, 0.5], [14, -5], [8, -7], [2, -5.8], [-4, -5.8], [-10, -6.2], [-15, -4.6]] },
    sneaker: { F: [[-15, 0], [-13.8, 4], [-10, 5.2], [-5, 5.6], [-1, 5.6], [4, 6.2], [9, 7], [13.5, 5], [15.4, 0.8], [14, -3.8], [9, -5.8], [4, -4.6], [-1, -4.5], [-5, -4.5], [-10, -5], [-13.8, -3.8]] },
    smooth:  { F: [[-15, 0], [-13.6, 3.4], [-10, 4], [-5, 4.3], [0, 4.3], [6, 5.4], [11, 4.8], [15, 2], [16.4, -0.4], [13.5, -3], [8, -4.6], [3, -3], [-1, -2.7], [-5, -2.7], [-10, -3.8], [-13.6, -3.2]], gap: [-7.4, -4.6] },
    child:   { F: [[-14, 0], [-12.6, 5.6], [-7.5, 6.9], [-3, 6.9], [2, 6.9], [8, 8.6], [13, 6.8], [15, 1], [13.6, -5], [8, -7.8], [2, -5.5], [-3, -5.5], [-8, -6.4], [-12.6, -5.2]] },
    winter:  { F: [[-15.5, 0], [-14.4, 5], [-10, 6.4], [-5, 6.2], [-1, 6.2], [4, 6.8], [10, 7.8], [14.4, 5], [15.8, -0.5], [13.4, -5.6], [7, -7.4], [1, -5.4], [-4, -5], [-10, -6], [-14.4, -4.8]] },
  };
  // the few lines each tread is suggested with: [x1, y1, x2, y2] strokes where the sole did not touch
  const TREADS = {
    hiker:   [[0, 7, 1.5, 2.5], [5, 8, 6, 3.5], [10.5, 8, 10.5, 3.5], [4, -8, 5, -3.5], [10, -8, 9.5, -3.5], [-11, 7, -10.5, 2], [-11, -7, -10.5, -2]],
    wellie:  [[1, 5, 2.4, -4.6], [6, 6, 7.4, -5.6], [11, 5.6, 12, -5], [-11, 4.6, -10.4, -4.4]],
    sneaker: [[3, 3.6, 8, 1], [8, 1, 13, 2], [3, -2, 8, -3.4], [-12, 1.6, -9.5, -1.6]],
    smooth:  [],
    child:   [[1, 2.6, 1.4, 2.8], [7, 3.8, 7.4, 4], [6, -2.6, 6.4, -2.4], [11.5, -1.6, 11.9, -1.4], [-9, 1, -8.6, 1.2]],
    winter:  [[1, 5, 4, 0], [4, 0, 1, -4.4], [7.5, 6, 10.5, 0], [10.5, 0, 7.5, -5.6], [-12, 3, -9, 0], [-9, 0, -12, -3]],
  };
  const SIZE = { hiker: 1.06, wellie: 1.04, sneaker: 1, smooth: .98, child: .68, winter: 1.08 };
  // One print, painted: a few thin washes that do not quite agree, colour pooled at the rim, the tread lifted off with
  // a dry brush, a part that did not press down, and the grain of the paper showing through.
  function paintPrint(c, p, polys, colour, rim, ground, age) {
    const r = rng(((p.x * 31 + p.y * 17 + p.wob * 101) | 0) >>> 0), k = p.k, ca = Math.cos(p.ang), sa = Math.sin(p.ang), sd = p.side || 1;
    const at = (x, y) => [p.x + x * k * ca - y * sd * k * sa, p.y + x * k * sa + y * sd * k * ca];
    const rgb = (v, al) => `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${al})`;
    const soft = (pts, j) => {                       // a closed, rounded, slightly wandering outline
      const q = pts.map(([x, y]) => [x + (r() - .5) * j * k, y + (r() - .5) * j * k]), n = q.length, P4 = i => q[(i + n) % n];
      c.beginPath(); c.moveTo(...q[0]);
      for (let i = 0; i < n; i++) { const a = P4(i - 1), b = P4(i), d = P4(i + 1), e = P4(i + 2);      // passes through every point, so the waist stays
        c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
      c.closePath();
    };
    for (const pts of polys) {
      if (!pts.length) continue;
      soft(pts, 2); c.strokeStyle = rgb(colour, .13 * age); c.lineWidth = 3.4 * k; c.stroke();          // the wash creeping past the edge
      for (const [x, y] of pts) for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(x + (r() - .5) * 3 * k, y + (r() - .5) * 3 * k, (.6 + r() * 1.5) * k, 0, 7); c.fillStyle = rgb(colour, (.08 + r() * .14) * age); c.fill(); }
      for (const [j, al] of [[2.4, .25], [1.2, .45], [.7, .55]]) { soft(pts, j); c.fillStyle = rgb(colour, al * age); c.fill(); }
      soft(pts, 1); c.strokeStyle = rgb(rim, .42 * age); c.lineWidth = 1.1 * k; c.stroke();
    }
    c.save();
    c.beginPath(); for (const pts of polys) pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
    c.lineCap = 'round';
    const gap = SHAPES[p.type].gap;                  // the arch in front of a raised heel does not touch
    if (gap) { c.strokeStyle = rgb(ground, .42); c.lineWidth = (gap[1] - gap[0]) * k * .7; c.beginPath(); const x = (gap[0] + gap[1]) / 2; c.moveTo(...at(x - .4, 9)); c.quadraticCurveTo(...at(x + 1.2, 0), ...at(x - .4, -9)); c.stroke(); }
    for (const [x1, y1, x2, y2] of TREADS[p.type] || []) {
      if (r() < .2) continue;
      c.strokeStyle = rgb(ground, .22 + r() * .2); c.lineWidth = k * (p.type === 'child' ? 2.2 : 1 + r() * .5);
      c.beginPath(); c.moveTo(...at(x1 + (r() - .5), y1 + (r() - .5))); c.lineTo(...at(x2 + (r() - .5), y2 + (r() - .5))); c.stroke();
    }
    for (let i = 0; i < 16; i++) {                   // brush marks running along the sole
      const x = -15 + r() * 22, y = (r() - .5) * 15;
      c.strokeStyle = rgb(i % 2 ? ground : rim, .1 + r() * .18); c.lineWidth = k * (.5 + r() * 1.3);
      c.beginPath(); c.moveTo(...at(x, y)); c.quadraticCurveTo(...at(x + 5, y + (r() - .5) * 2), ...at(x + 6 + r() * 9, y + (r() - .5) * 2)); c.stroke();
    }
    for (let i = 0; i < 2; i++) {                    // where this step pressed less
      const [x, y] = at(-13 + r() * 27, (r() - .5) * 12), rr = (3 + r() * 6) * k, g = c.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, rgb(ground, .2 + r() * .3)); g.addColorStop(1, rgb(ground, 0));
      c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    for (let i = 0; i < 46; i++) { const [x, y] = at(-15 + r() * 31, (r() - .5) * 15); c.fillStyle = rgb(r() < .6 ? ground : rim, .25 + r() * .3); c.fillRect(x, y, k * (.4 + r() * .7), k * (.4 + r() * .7)); }
    c.restore();
  }
  /* shoes:end */
  return { SHAPES, TREADS, SIZE, paintPrint };
})();
