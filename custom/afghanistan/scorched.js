/* =========================================================================
   SCORCHED, CREASED PAPER  (the large sheet Afghanistan's page is written on)

   scorched(sheet) draws on the large sheet that holds everything on the page
   (.background, painted by custom/generative-background.js): the shallow folds of
   a page that was crumpled and smoothed out again, and an edge a flame has
   touched here and there. The paper keeps its own colour, and the smaller sheets
   that carry the text are left alone. It is drawn in sections, each as it comes
   near the window, since the sheet is as tall as the page.
   It returns a function that takes the drawing away again.

   To change the look: edit SCORCH below.
   ========================================================================= */
const SCORCH = {
  crease: .6,    // how deep the folds look: 0 = a flat sheet
  burn: .85,     // how strong the scorching is: 0 = none
  reach: 78,     // how far it goes into the sheet, in pixels, where it is at its widest
  specks: 24     // small burnt spots near the edge, for every 1000 pixels of edge
};
const scorched = (() => {
  const SECTION = 1000;
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const smooth = t => t * t * (3 - 2 * t), clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function noise(x, y, s) {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  }
  // The folds that start in one section of the sheet: short, bent creases in every direction and a few long
  // ones. Each is a thin line with the light on one side of it and a little shade on the other, both dying
  // away into the flat paper. They run on across the sections' edges.
  function creases(w, section, seed) {
    const list = [], n = Math.round(w * SECTION / 1e6 * 24) + 5, scale = clamp(.5 + w / 2400);
    for (let i = 0; i < n; i++) {
      const r = k => hash(i + section * 997, k, seed + 40), long = i < 3, turn = r(3) * Math.PI;
      const length = (long ? 450 + 550 * r(4) : 80 + 260 * r(4)) * scale;
      list.push({ x: r(1) * w, y: (section + r(2)) * SECTION, c: Math.cos(turn), s: Math.sin(turn), half: length / 2, bend: (r(5) - .5) * .5 / length,
        wide: (long ? 30 + 34 * r(6) : 12 + 26 * r(6)) * scale, deep: (long ? .55 : .3 + .5 * r(7)) * (r(8) < .5 ? -1 : 1) });
    }
    return list;
  }

  // One section of a sheet w by H pixels: the h pixels of it from top down.
  function draw(canvas, w, H, top, h, seed) {
    canvas.width = w; canvas.height = h;
    const g = canvas.getContext('2d');

    // the folds, worked out at half size: they are soft
    const cw = Math.ceil(w / 2), ch = Math.ceil(h / 2), light = new Float32Array(cw * ch);
    for (let y = 0, k = 0; y < ch; y++) for (let x = 0; x < cw; x++, k++) {   // the sheet no longer lies quite flat: broad, very soft swells
      const X = x * 2, Y = y * 2 + top;
      light[k] = (noise(X / 190, Y / 230, seed + 7) - noise((X + 48) / 190, (Y + 56) / 230, seed + 7)) * .6;
    }
    const section = Math.round(top / SECTION);
    for (const q of [-1, 0, 1].flatMap(i => creases(w, section + i, seed))) {
      const reach = q.half + q.wide * 3, X0 = Math.max(0, (q.x - reach) / 2 | 0), X1 = Math.min(cw, (q.x + reach) / 2 | 0);
      const Y0 = Math.max(0, (q.y - top - reach) / 2 | 0), Y1 = Math.min(ch, (q.y - top + reach) / 2 | 0);
      for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
        const dx = x * 2 - q.x, dy = y * 2 + top - q.y, along = dx * q.c + dy * q.s;
        if (Math.abs(along) > q.half) continue;
        let off = dy * q.c - dx * q.s;
        if (Math.abs(off) > q.wide * 3 + 60) continue;
        off += q.bend * along * along + (noise(along / 34 + q.x, q.half, seed + 8) - .5) * 14;
        const end = smooth(clamp((1 - Math.abs(along) / q.half) * 2.2)), far = Math.abs(off);
        light[y * cw + x] += q.deep * end * ((off < 0 ? -1 : 1) * Math.exp(-far / q.wide) * Math.min(1, far / 2) * .55 - Math.exp(-far * far / 3) * .4 * Math.sign(q.deep));
      }
    }
    const folds = document.createElement('canvas'); folds.width = cw; folds.height = ch;
    const fg = folds.getContext('2d'), f = fg.createImageData(cw, ch);
    for (let i = 0, k = 0; i < light.length; i++, k += 4) {
      const v = light[i] * SCORCH.crease;
      if (v < 0) { f.data[k] = 92; f.data[k + 1] = 64; f.data[k + 2] = 42; f.data[k + 3] = Math.min(105, -v * 170); }
      else { f.data[k] = 255; f.data[k + 1] = 252; f.data[k + 2] = 245; f.data[k + 3] = Math.min(150, v * 300); }
    }
    fg.putImageData(f, 0, 0);
    g.drawImage(folds, 0, 0, cw * 2, ch * 2);

    // the scorching: a line of char on the very edge, brown behind it, then a warm tint that fades out
    const burnt = document.createElement('canvas'); burnt.width = w; burnt.height = h;
    const bg = burnt.getContext('2d'), b = bg.createImageData(w, h), R = SCORCH.reach * Math.min(1, Math.max(.4, w / 1300)), far = Math.ceil(R * 1.55);
    const caught = (x, y) => smooth(clamp((noise(x / 210, y / 210, seed + 30) - .28) / .5));   // the flame caught it here, hardly there
    for (let y = 0; y < h; y++) {
      const Y = y + top, ends = Math.min(Y, H - 1 - Y), inside = ends > far;
      for (let x = 0; x < w; x++) {
        if (inside && x > far && x < w - far) x = w - far;                    // nothing burns in the middle
        const d = Math.min(x, w - 1 - x, ends), patch = caught(x, Y);
        const u = x * .8 + Y * .6, v = Y * .8 - x * .6;                        // turned, so the grid of the noise never shows
        const rough = noise(u / 38, v / 38, seed + 31) * .5 + noise(v / 15, u / 15, seed + 32) * .28 + noise(u / 5.3, v / 5.3, seed + 33) * .14 + noise(v / 2.1, u / 2.1, seed + 34) * .08;
        const t = clamp(1 - d / (R * (.2 + .8 * patch) * (.45 + 1.1 * rough)));
        if (!t) continue;
        const char = clamp(1 - d / (4 + 12 * patch * rough)), brown = t * t, k = (y * w + x) * 4;
        b.data[k] = 164 - 92 * brown - 34 * char; b.data[k + 1] = 108 - 68 * brown - 20 * char; b.data[k + 2] = 58 - 38 * brown - 8 * char;
        b.data[k + 3] = 255 * Math.min(.92, (.42 * t + .3 * brown * patch + .5 * char) * SCORCH.burn);
      }
    }
    bg.putImageData(b, 0, 0);
    // and a few sparks that fell a little further in
    const count = Math.round(SECTION * 2 / 1000 * SCORCH.specks);
    for (let i = 0; i < count; i++) {
      const r = k => hash(i + section * 997, k, seed + 60), inn = 6 + R * 1.2 * r(3) ** 1.6, x = r(2) < .5 ? inn : w - inn, y = r(1) * h;
      if (noise(x / 210, (y + top) / 210, seed + 30) < .45) continue;
      const size = .6 + 2 * r(4) ** 3;
      bg.fillStyle = `rgba(74,42,24,${(.25 + .4 * r(5)) * SCORCH.burn})`;
      bg.beginPath(); bg.ellipse(x, y, size, size * (.6 + .5 * r(6)), i, 0, 7); bg.fill();
    }
    g.drawImage(burnt, 0, 0);
  }

  return function scorched(sheet, seed = 7) {
    const layer = document.createElement('div');
    layer.className = 'scorch';
    sheet.append(layer);
    let W = 0, H = 0, timer = 0, turn = 0;
    const waiting = [];
    const next = () => {   // one section at a time, with a breath between them, so the page never stops
      turn = 0;
      const c = waiting.shift();
      if (c?.isConnected) draw(c, W, H, +c.dataset.top, +c.dataset.height, seed * 101);
      if (waiting.length) turn = setTimeout(next, 30);
    };
    const near = new IntersectionObserver(seen => seen.forEach(({ isIntersecting, target: c }) => {
      if (!isIntersecting) return;
      near.unobserve(c);
      waiting.push(c);
      turn ||= setTimeout(next, 30);
    }), { rootMargin: '900px 0px' });
    function lay() {
      const w = sheet.offsetWidth, h = sheet.offsetHeight;
      if (!w || !h || w === W && h === H) return;
      // a new width needs a new drawing; a page that only grew or shrank, one of the sections near its foot
      const kept = w === W ? Math.min(h, H) - 200 : -1;
      W = w; H = h;
      [...layer.children].forEach(c => { if (+c.dataset.top + +c.dataset.height > kept) { near.unobserve(c); c.remove(); } });
      for (let top = layer.children.length * SECTION; top < H; top += SECTION) {
        const c = document.createElement('canvas'), tall = Math.min(SECTION, H - top);
        c.width = c.height = 1;
        c.dataset.top = top; c.dataset.height = tall;
        c.style.cssText = `top:${top}px; width:${W}px; height:${tall}px`;
        layer.append(c);
        near.observe(c);
      }
    }
    const size = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(lay, 150); });
    size.observe(sheet);
    return () => { clearTimeout(timer); clearTimeout(turn); size.disconnect(); near.disconnect(); layer.remove(); };
  };
})();
