/* =========================================================================
   SCORCHED, CREASED PAPER  (the sheets under Afghanistan's text)

   scorched(paper) draws on a sheet's own paper, which is a photograph of a real
   sheet (assets/america/notebook-paper.webp, set in pieces.css): the shallow folds
   of a page that was crumpled and smoothed out again, and an edge a flame has
   touched here and there. The sheet keeps its cream: the middle, where the words
   are, is only creased, never stained. Drawn at the sheet's own size, so nothing
   is stretched. It returns a function that stops following the sheet's size.

   To change the look: edit SCORCH below.
   ========================================================================= */
const SCORCH = {
  crease: .55,   // how deep the folds look: 0 = a flat sheet
  burn: .8,      // how strong the scorching is: 0 = none
  reach: 46,     // how far it goes into the sheet, in pixels, where it is at its widest
  specks: 26     // small burnt spots near the edge, for every 1000 pixels of edge
};
const scorched = (() => {
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const smooth = t => t * t * (3 - 2 * t), clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function noise(x, y, s) {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  }
  // The folds of a sheet that was crumpled and smoothed out: short, bent creases in every direction and a
  // few that run right across. Each is a hair-thin line with the light on one side of it and a little shade
  // on the other, both dying away into the flat paper.
  function creases(w, h, seed) {
    const list = [], n = Math.round(w * h / 1e6 * 62) + 8;
    for (let i = 0; i < n; i++) {
      const r = k => hash(i, k, seed + 40), long = i < 5, turn = r(3) * Math.PI;
      const length = long ? 260 + 420 * r(4) : 40 + 150 * r(4);
      list.push({ x: r(1) * w, y: r(2) * h, c: Math.cos(turn), s: Math.sin(turn), half: length / 2, bend: (r(5) - .5) * .5 / length,
        wide: long ? 16 + 22 * r(6) : 7 + 15 * r(6), deep: (long ? .55 : .3 + .5 * r(7)) * (r(8) < .5 ? -1 : 1) });
    }
    return list;
  }

  function draw(canvas, w, h, seed) {
    canvas.width = w; canvas.height = h;
    const g = canvas.getContext('2d');
    const folds = document.createElement('canvas');
    folds.width = w; folds.height = h;
    const fg = folds.getContext('2d'), f = fg.createImageData(w, h), light = new Float32Array(w * h);
    // the sheet no longer lies quite flat: broad, very soft swells
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++)
      light[k] = (noise(x / 95, y / 120, seed + 7) - noise((x + 26) / 95, (y + 30) / 120, seed + 7)) * .75;
    for (const q of creases(w, h, seed)) {
      const reach = q.half + q.wide * 3, x0 = Math.max(0, q.x - reach | 0), x1 = Math.min(w, q.x + reach | 0), y0 = Math.max(0, q.y - reach | 0), y1 = Math.min(h, q.y + reach | 0);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const dx = x - q.x, dy = y - q.y, along = dx * q.c + dy * q.s;
        if (Math.abs(along) > q.half) continue;
        let off = dy * q.c - dx * q.s;
        if (Math.abs(off) > q.wide * 3 + 24) continue;
        off += q.bend * along * along + (noise(along / 21 + q.x, q.y, seed + 8) - .5) * 9;
        const end = smooth(clamp((1 - Math.abs(along) / q.half) * 2.2)), far = Math.abs(off);
        light[y * w + x] += q.deep * end * ((off < 0 ? -1 : 1) * Math.exp(-far / q.wide) * Math.min(1, far / 1.5) * .55 - Math.exp(-far * far / 1.1) * .5 * Math.sign(q.deep));
      }
    }
    for (let i = 0, k = 0; i < light.length; i++, k += 4) {
      const v = light[i] * SCORCH.crease;
      if (v < 0) { f.data[k] = 92; f.data[k + 1] = 64; f.data[k + 2] = 42; f.data[k + 3] = Math.min(105, -v * 170); }
      else { f.data[k] = 255; f.data[k + 1] = 251; f.data[k + 2] = 242; f.data[k + 3] = Math.min(150, v * 300); }
    }
    fg.putImageData(f, 0, 0);
    g.drawImage(folds, 0, 0);

    // the scorching: a line of char on the very edge, brown behind it, then a warm tint that fades out
    const burnt = document.createElement('canvas'); burnt.width = w; burnt.height = h;
    const bg = burnt.getContext('2d'), b = bg.createImageData(w, h), R = SCORCH.reach * Math.min(1, w / 620), far = R * 1.5;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (d > far) { if (x < w / 2 && y > far && y < h - far) x = Math.max(x, Math.floor(w - far) - 2); continue; }
      const patch = smooth(clamp((noise(x / 120, y / 120, seed + 30) - .28) / .5));      // the flame caught it here, hardly there
      const rough = noise(x / 17, y / 17, seed + 31) * .6 + noise(x / 5, y / 5, seed + 32) * .4;
      const wide = R * (.22 + .78 * patch) * (.45 + 1.1 * rough);
      const t = clamp(1 - d / wide);
      if (!t) continue;
      const char = clamp(1 - d / (3 + 9 * patch * rough));
      const k = (y * w + x) * 4, brown = t * t;
      b.data[k] = 164 - 92 * brown - 34 * char; b.data[k + 1] = 108 - 68 * brown - 20 * char; b.data[k + 2] = 58 - 38 * brown - 8 * char;
      b.data[k + 3] = 255 * Math.min(.92, (.42 * t + .3 * brown * patch + .5 * char) * SCORCH.burn);
    }
    bg.putImageData(b, 0, 0);
    // and a few sparks that fell a little further in
    const count = Math.round((w + h) * 2 / 1000 * SCORCH.specks);
    for (let i = 0; i < count; i++) {
      const along = hash(i, 1, seed), side = Math.floor(hash(i, 2, seed) * 4), inn = 4 + R * 1.1 * hash(i, 3, seed) ** 1.6;
      const x = side < 2 ? along * w : side === 2 ? inn : w - inn, y = side > 1 ? along * h : side ? inn : h - inn;
      if (noise(x / 120, y / 120, seed + 30) < .45) continue;
      const r = .5 + 1.7 * hash(i, 4, seed) ** 3;
      bg.fillStyle = `rgba(74,42,24,${(.25 + .4 * hash(i, 5, seed)) * SCORCH.burn})`;
      bg.beginPath(); bg.ellipse(x, y, r, r * (.6 + .5 * hash(i, 6, seed)), i, 0, 7); bg.fill();
    }
    g.drawImage(burnt, 0, 0);
  }

  return function scorched(paper, seed = 1) {
    const canvas = document.createElement('canvas');
    canvas.className = 'scorch';
    canvas.setAttribute('aria-hidden', 'true');
    paper.append(canvas);
    let timer = 0, last = '', closed = false;
    const paint = () => {
      const w = paper.offsetWidth, h = paper.offsetHeight;
      if (closed || !w || !h || last === w + 'x' + h) return;
      last = w + 'x' + h;
      draw(canvas, w, h, seed * 101);
    };
    const observer = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(paint, last ? 180 : 0); });
    observer.observe(paper);
    return () => { closed = true; clearTimeout(timer); observer.disconnect(); };
  };
})();
