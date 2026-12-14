/* How the pictures in assets/kit/ were made from sketch.js. Nothing here runs by itself.
   In the browser console of this page:  await exportKit((name, blob) => ...)
   Each picture is the sketch's own render() at a chosen seed, cropped to its ink. */
const KIT = [
  // file name, asset in the sketch, seed
  ['postcard', 'aged postcard', 1],
  ['note', 'note + tape', 4],
  ['photo', 'old photo', 3],
  ['clip', 'clip + twine', 1],
  ['torn', 'torn paper', 2],
  ['hatching', 'pencil hatching', 5],
  ['coffee', 'ink + coffee', 2],
  ['marks', 'hand marks', 1],
  ['stamp', 'stamp', 1],
  ['postmark', 'postmark', 2],
  ['journal', 'journal page', 1],
  ['brush', 'dry brush', 1],
  ['stain', 'gouache stain', 2],
  ['wash', 'watercolour brush', 3]
];
function crop(source, pad = 2) {
  const { width: w, height: h } = source, d = source.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext('2d').drawImage(source, -x0, -y0);
  return c;
}
async function exportKit(save) {
  const put = (name, c) => new Promise(done => c.toBlob(async b => { await save(name, b); done([name, c.width, c.height, b.size]); }, 'image/webp', .86));
  const out = [];
  await document.fonts.load('40px "Reenie Beanie"');
  for (const [name, asset, s] of KIT) {
    sel.selected(asset); seed = s; render();
    out.push(await put(name, crop(g.elt)));
  }
  // Index tags, one by one: the sketch paints them, the site letters them, so the lettering and
  // the water are left out. For each tag, the seed that leaves it almost level.
  const own = { hand, wash, inkLine };
  hand = wash = inkLine = () => {};
  sel.selected('index tags');
  for (const mode of ['list', 'iceberg']) {
    tagSel.selected('tags: ' + mode);
    for (let i = 0; i < 5; i++) {
      if (mode === 'iceberg' && i < 2) continue;              // above the water: same as the list
      let best = 1, near = 9;
      for (let s = 1; s < 4000; s++) {
        randomSeed(s); let r; for (let k = 0; k <= i; k++) r = random(-0.04, 0.04);
        if (Math.abs(r) < near) { near = Math.abs(r); best = s; }
      }
      seed = best; render();
      const y = mode === 'list' ? 90 + i * 150 : [90, 205, 380, 525, 670][i];
      const strip = document.createElement('canvas'); strip.width = W; strip.height = 135;
      strip.getContext('2d').drawImage(g.elt, 0, -(y - 5));
      out.push(await put(`tag-${['afghanistan', 'india', 'vietnam', 'america', 'iceland'][i]}${mode === 'list' ? '' : '-under'}`, crop(strip, 0)));
    }
  }
  ({ hand, wash, inkLine } = own);
  // The water of the iceberg composition without its tags: the same washes and ripples.
  randomSeed(3); noiseSeed(3); g.clear(); g.push();
  const WL = 60;
  wash(g, rectPts(-40, WL, W + 40, H + 40), '#7E8466', 30, 22, 0.35, 0.6); wash(g, rectPts(-40, WL + 300, W + 40, H + 40), PAL.moss, 26, 18, 0.8, 0.4);
  const r = []; for (let x = -20; x < W + 40; x += 20) r.push([x, WL + sin(x / 40) * 5]); inkLine(g, r, 5, PAL.card, 150, 1);
  for (let k = 0; k < 40; k++) { const x = random(W), y = random(WL + 20, H - 30), p = []; for (let t = 0; t < random(4, 14); t++) p.push([x + t * 10, y + sin(t * 0.8) * 3]); inkLine(g, p, 2.5, PAL.card, 110, 0.5); }
  g.pop(); printLook(g, 1);
  out.push(await put('water', g.elt));
  show();
  return out;
}