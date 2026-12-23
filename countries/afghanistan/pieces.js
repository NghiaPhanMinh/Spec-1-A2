/* =========================================================================
   AFGHANISTAN: loose pieces beside the text and on the desk
   (wired up in publication.js; their look is in countries/afghanistan/pieces.css)

   walls   a sheet of squared paper: the years the walls went up
   swatch  a polaroid of chadari (burqa) mesh
   law     the Criminal Procedural Regulations card (its cover); opened, an A4 page
           that unfolds in thirds, as the Texas statute does on the America page
   flag    the flag, painted the first time the desk needs it (paintFlag below)
   grille  the plum sheet with diamonds drawn on it, to cut out (the scissors) and hold over the pictures
   captions what the viewer says beside each piece when it is opened

   No official English text of the 2026 regulations has been published.
   The opened page therefore summarises the provisions as news reports
   describe them, and quotes only the few words those reports quote.
   ========================================================================= */
const afghanPieces = (() => {
  const years = [
    ['2021', 'secondary school, closed to girls'],
    ['2022', 'universities'],
    ['2023', 'beauty salons'],
    ['2024', 'faces, then voices'],
    ['2026', 'a new penal code']
  ];
  // A line that only climbs: one point a year.
  const points = years.map((_, i) => [8 + i * 21, 34 - i * 6.5]);
  const walls = `<div class="squared">
      <h3>the walls go up.</h3>
      <ol>${years.map(([y, what]) => `<li><b>${y}</b> – ${what}</li>`).join('')}</ol>
      <svg viewBox="0 0 100 40" aria-hidden="true"><polyline points="${points.join(' ')}"/>${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</svg>
    </div>`;

  // The chadari's mesh, drawn in pencil: two sets of crossing lines, each gone over twice by a hand
  // that wavers, then roughened and grained by a filter like the viewer's pencil arrows.
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - .5;
  const strand = (c, dir, w, o) => {
    let d = '';
    for (let x = -12; x <= 212; x += 14) d += (d ? 'L' : 'M') + (x + r() * 1.2).toFixed(1) + ' ' + (dir * x + c + r() * 1.4).toFixed(1);
    return `<path d="${d}" stroke-width="${w}" opacity="${o}"/>`;
  };
  let threads = '', shine = '';
  for (let c = -212; c < 400; c += 11) {
    threads += strand(c, 1, 2.6, .85) + strand(c + .9, 1, 1.4, .5);
    shine += strand(c + 4.5, 1, .9, .55);
  }
  for (let c = -12; c < 400; c += 11) {
    threads += strand(c, -1, 2.6, .85) + strand(c - .9, -1, 1.4, .5);
    shine += strand(c - 4.5, -1, .9, .55);
  }
  const mesh = `<svg viewBox="0 0 200 184" preserveAspectRatio="none">
      <filter id="af-pencil" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="3" result="wave"/>
        <feDisplacementMap in="SourceGraphic" in2="wave" scale="2.4" result="line"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="8" result="tooth"/>
        <feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.7" result="grain"/>
        <feComposite in="line" in2="grain" operator="in"/>
      </filter>
      <g filter="url(#af-pencil)" fill="none" stroke-linecap="round">
        <g stroke="#9DBBE0">${shine}</g>
        <g stroke="#142640">${threads}</g>
      </g>
    </svg>`;

  const swatch = `<div class="polaroid">
      <div class="mesh" aria-hidden="true">${mesh}</div>
      <p class="label">Swatch No. 01 — Chadari blue</p>
      <p class="thought">a whole world,<br>through this.</p>
    </div>`;

  const head = `<h3>Criminal Procedural Regulations</h3>
      <h4>for Courts · Article 32</h4>
      <small>Reported excerpts &amp; summary · issued Jan 2026</small>`;
  const face = `<div class="law-card">${head}
      <p>Harm is recognised only when it is visible:<br>a fracture, an open wound, a bruise.<br>Maximum penalty: <span class="ring">15 days</span>.</p>
      <p class="thought">and everything that leaves no mark?</p>
    </div>`;

  const page = `<div class="law-page">
      <h3>Criminal Procedural Regulations for Courts</h3>
      <h4>Decree No. 12 · 119 articles</h4>
      <small>Reported provisions &amp; research summary &nbsp;/&nbsp; signed January 2026</small>
      <p class="thought big">and everything that leaves no mark?</p>
      <section class="marked">
        <b>Art. 32. A husband who beats his wife.</b>
        <p>Punishable only when the beating leaves a visible injury, such as a cut, a wound or a bruise.</p>
        <p>Maximum penalty: <span class="ring">15 days</span> in prison, and only if the wife can prove her case before a judge.</p>
        <i class="query" aria-hidden="true">?</i>
      </section>
      <section>
        <b>Punishment at home.</b>
        <p class="under">Husbands and heads of household may decide on punishments and carry them out in their own homes.</p>
      </section>
      <section>
        <b>Leaving without permission.</b>
        <p>A wife who stays at her father’s house without her husband’s permission faces <mark>three months</mark> in prison. So do relatives who do not return her to him.</p>
      </section>
      <section>
        <b>Punishment by rank.</b>
        <p>Religious scholars and “high-ranking people” receive a warning from a judge. “Average people of society” face prison. “The lower classes” face corporal punishment.</p>
      </section>
      <section>
        <b>What it leaves out.</b>
        <p>The code does not explicitly prohibit psychological or sexual violence against women.</p>
      </section>
      <small class="foot">No official English text has been published. These provisions are summarised from news reports of the decree; quotation marks show the decree’s words as those reports quote them.</small>
    </div>`;

  const sources = [
    ['https://www.nbcnews.com/world/asia/afghanistans-new-penal-code-sets-15-days-prison-wife-beating-5-months-rcna260928', 'AP via NBC News, Feb 2026'],
    ['https://feminist.org/news/taliban-criminal-code-authorizes-beating-of-wives-as-long-as-it-does-not-break-bones/', 'Feminist Majority Foundation'],
    ['https://spia.princeton.edu/news/taliban-legal-system-and-2026-criminal-procedural-regulations', 'Princeton SPIA'],
    ['https://www.jurist.org/news/2026/02/taliban-new-penal-code-legalizes-domestic-violence-against-women/', 'JURIST']
  ];
  const law = {
    face, page, sources,               // face: the card on the desk, and the cover of the folded page
    caption: 'In 2026 a new decree set out how courts in Afghanistan punish crimes. Violence against a wife counts only when it shows on her body.'
  };
  const captions = {
    sticky: 'A note left at the top of the page: knowing all this, and not being able to do anything about it yet.',
    swatch: 'The mesh of a chadari, the blue burqa. Streets, faces and sky are all seen through a grid like this one.',
    walls: 'Since 2021 the restrictions have come one after another: secondary schools closed to girls, then universities, beauty salons, women’s faces and voices in public, and in 2026 a new penal code.',
    free: 'No woman is free while women anywhere are shut out of school, work and public life.',
    still: 'Long after the reading was done, they stayed on my mind.',
    flag: 'The black, red and green flag of the Islamic Republic of Afghanistan, flown until August 2021 and still carried by Afghans at protests and abroad. Painted in watercolour and pencil.',
    grille: 'Hold it over the pictures. From inside a chadari, the world comes in only through a grille of small holes like these.'
  };
  let flagImage;
  const flag = () => flagImage ??= paintFlag();
  // the flag on a card of the page's paper, held by a strip of tape
  const flagCard = () => `<div class="flag-card"><img src="${flag()}" alt="" draggable="false"><i class="tape" data-hue="2" aria-hidden="true"></i></div>`;

  // The grille: a sheet of plum paper with small diamonds cut out of it, cut by hand so no two are
  // quite the same. It is a mask over the paper (the cut-outs are holes), so whatever lies under it,
  // dragged over the pictures, shows only through them. In the sheet's own units: 26 by 18.
  const W = 260, H = 180, cut = { left: 13, right: 13, top: 20, bottom: 26 }, dx = 9, dy = 12;
  let holes = '';
  const diamonds = [];          // [cx, cy, half width, half height] of each, in the sheet's units: the scraps, once they are cut out
  for (let row = 0, y = cut.top + dy / 2; y <= H - cut.bottom - dy / 2; row++, y += dy) {
    for (let x = cut.left + dx / 2 + (row % 2) * dx / 2; x <= W - cut.right - dx / 2; x += dx) {
      const hw = 3.6 + r() * .4, hh = 5.2 + r() * .5, cx = x + r() * .5, cy = y + r() * .5;
      diamonds.push([cx, cy, hw, hh]);
      holes += `M${cx.toFixed(1)} ${(cy - hh).toFixed(1)}L${(cx + hw).toFixed(1)} ${cy.toFixed(1)}L${cx.toFixed(1)} ${(cy + hh).toFixed(1)}L${(cx - hw).toFixed(1)} ${cy.toFixed(1)}Z`;
    }
  }
  const cutOut = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path fill-rule="evenodd" d="M0 0H${W}V${H}H0Z${holes}"/></svg>`)}")`;
  // Until it is cut (the scissors, countries/afghanistan/tools.js) the sheet is whole: the diamonds are only
  // drawn on it, in dashed lines, and a whole sheet of the same paper lies over the holes.
  const dashes = `<svg class="cut-lines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${holes}"/></svg>`;
  const grille = `<span class="grille" aria-hidden="true" style="-webkit-mask-image:${cutOut.replace(/"/g, '&quot;')};mask-image:${cutOut.replace(/"/g, '&quot;')}"></span><span class="uncut" aria-hidden="true"></span>${dashes}<span class="try">try me</span>`;

  return { walls, swatch, law, captions, flag, flagCard, grille, diamonds, sheet: [W, H] };
})();

/* The flag, painted with the site's watercolour brush (countries/afghanistan/paint-it-yourself/brush.js:
   densify, deform, wash, dryErase) and the pencil of countries/america/permission.js, redone on a
   plain canvas so it needs no p5. Its colours are the site's palette: soot, red, moss and card.
   The emblem is simplified: a mosque front, a wreath of wheat and a ribbon, without lettering. */
function paintFlag() {
  const W = 1500, H = 1000, PAL = { card: '#EFE6D8', soot: '#1A0D0B', red: '#823730', moss: '#505B3F', brick: '#472C23', pencil: '#473930' };
  let seed = 2021;
  const rand = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const random = (a, b) => a + rand() * (b - a);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); };
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${Math.min(255, a) / 255})`; };

  // the paper's tooth: smooth value noise, as the brush's grain
  const G = 7, cols = Math.ceil(W / G) + 2, rows = Math.ceil(H / G) + 2, lattice = Array.from({ length: cols * rows }, rand);
  const grain = (x, y) => {
    const gx = x / G, gy = y / G, i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = lattice[j * cols + i], b = lattice[j * cols + i + 1], c = lattice[(j + 1) * cols + i], d = lattice[(j + 1) * cols + i + 1];
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  };
  function densify(pts, seg = 140) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], k = Math.max(1, Math.floor(Math.hypot(a[0] - b[0], a[1] - b[1]) / seg));
      for (let t = 0; t < k; t++) out.push([a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k]);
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
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  // watercolour wash: many translucent deformed layers and a darker pooled rim
  function wash(c, pts, col, alpha = 14, layers = 24, v = 1, rim = 0.5, depth = 3, seg = 140) {
    const base = deform(densify(pts, seg), depth, v);
    c.fillStyle = rgba(col, alpha);
    for (let k = 0; k < layers; k++) { poly(c, deform(base, depth, v * 0.8)); c.fill(); }
    if (rim > 0) { c.strokeStyle = rgba(col, 60 * rim); c.lineWidth = 2.5; c.lineJoin = 'round'; poly(c, deform(base, 2, v * 0.3)); c.stroke(); }
  }
  // paint skips where the paper's tooth is high
  function dryErase(c, amt) {
    const img = c.getImageData(0, 0, W, H), p = img.data;
    for (let i = 0, j = 0; i < p.length; i += 4, j++) if (p[i + 3] > 0 && grain(j % W, j / W | 0) + random(-0.12, 0.12) < amt) p[i + 3] *= 0.15;
    c.putImageData(img, 0, 0);
  }
  // graphite: a line that wavers, gone over once or twice
  function pencil(c, q) {
    c.strokeStyle = rgba(PAL.pencil, 255 * random(.3, .66)); c.lineWidth = random(.8, 1.7); c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(...q[0]);
    for (let j = 0; j < q.length - 1; j++) {
      const [x, y] = q[j], [u, v] = q[j + 1], n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / 24));
      for (let k = 1; k <= n; k++) c.lineTo(x + (u - x) * k / n + gauss() * .95, y + (v - y) * k / n + gauss() * .92);
    }
    c.stroke();
  }
  const sketch = (c, q, times = 2) => { for (let t = 0; t < times; t++) pencil(c, q.map(([x, y]) => [x + gauss() * 1.6, y + gauss() * 1.6])); };
  const oval = (cx, cy, rx, ry, turn, n = 10) => Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * i / n, x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)]; });

  const paper = layer(), paint = layer();
  // no paper of its own: the card it lies on shows through, where the paint skips too
  const x0 = 120, y0 = 115, x1 = W - 120, y1 = H - 115, bw = (x1 - x0) / 3;

  // the three bands, each laid twice so the colour pools unevenly
  [PAL.soot, PAL.red, PAL.moss].forEach((col, i) => {
    const a = x0 + i * bw - (i ? 6 : 0), b = x0 + (i + 1) * bw + (i < 2 ? 6 : 0);
    for (let pass = 0; pass < 2; pass++) wash(paint, [[a, y0], [b, y0], [b, y1], [a, y1]], col, pass ? 9 : 13, 24, .32, .6, 3);
  });
  // pencil hatching across each band, in a colour of its own
  [PAL.soot, PAL.brick, PAL.moss].forEach((col, i) => {
    paint.save(); paint.beginPath(); paint.rect(x0 + i * bw + 12, y0 + 12, bw - 24, y1 - y0 - 24); paint.clip();
    paint.translate(x0 + (i + .5) * bw, (y0 + y1) / 2); paint.rotate([.6, -.7, 1.1][i]);
    for (let t = -700; t < 700; t += random(9, 14)) { paint.strokeStyle = rgba(col, random(25, 60)); paint.lineWidth = random(1.2, 2.2); paint.beginPath(); paint.moveTo(-700, t); paint.lineTo(700, t + random(-1, 1)); paint.stroke(); }
    paint.restore();
  });

  // the emblem, pale, in the middle of the red band
  const cx = x0 + 1.5 * bw, cy = (y0 + y1) / 2 + 10, r = bw * .37, pale = PAL.card;
  for (const side of [-1, 1]) for (let k = 0; k < 13; k++) {          // a wreath of wheat on each side
    const a = Math.PI / 2 + side * (0.35 + k * 0.205), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    wash(paint, oval(x, y, 22, 9, a + side * 2.07), pale, 70, 9, .2, .5, 2, 40);
  }
  wash(paint, [[cx - 62, cy - 8], [cx + 62, cy - 8], [cx + 62, cy + 70], [cx - 62, cy + 70]], pale, 60, 12, .1, .5, 2, 40);   // the mosque front
  wash(paint, [[cx - 22, cy + 70], [cx - 22, cy + 22], [cx, cy + 6], [cx + 22, cy + 22], [cx + 22, cy + 70]], PAL.red, 60, 10, .1, .6, 2, 30);   // its arch
  wash(paint, [[cx - 92, cy + r * .95], [cx, cy + r * 1.12], [cx + 92, cy + r * .95], [cx + 96, cy + r * 1.1], [cx, cy + r * 1.27], [cx - 96, cy + r * 1.1]], pale, 60, 12, .12, .4, 2, 40);   // the ribbon
  for (const s of [-1, 1]) wash(paint, [[cx + s * 46, cy - 58], [cx + s * 92, cy - 46], [cx + s * 46, cy - 34]], pale, 60, 10, .12, .4, 2, 30);   // two flags
  dryErase(paint, .1);
  paper.drawImage(paint.canvas, 0, 0);

  // pencil over the paint: the edges, the folds between the bands and the emblem drawn in
  sketch(paper, [[x0 - 4, y0 + 2], [x1 + 3, y0 - 3], [x1 + 2, y1 + 4], [x0 - 2, y1 - 1], [x0 - 4, y0 + 2]]);
  for (const x of [x0 + bw, x0 + 2 * bw]) sketch(paper, [[x, y0 - 2], [x + random(-3, 3), y1 + 3]], 1);
  for (const side of [-1, 1]) sketch(paper, Array.from({ length: 12 }, (_, k) => { const a = Math.PI / 2 + side * (0.3 + k * 0.23); return [cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .92]; }));
  sketch(paper, [[cx - 66, cy + 72], [cx - 66, cy - 10], [cx + 66, cy - 10], [cx + 66, cy + 72], [cx - 66, cy + 72]]);
  sketch(paper, [[cx - 22, cy + 70], [cx - 22, cy + 22], [cx, cy + 6], [cx + 22, cy + 22], [cx + 22, cy + 70]], 1);
  for (const s of [-1, 1]) sketch(paper, [[cx + s * 46, cy - 10], [cx + s * 46, cy - 62], [cx + s * 94, cy - 46], [cx + s * 46, cy - 34]], 1);
  for (let k = 0; k < 4; k++) sketch(paper, [[cx + 30 + k * 7, cy + 70 - k * 9], [cx + 54, cy + 70 - k * 9]], 1);   // the minbar's steps
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .17; sketch(paper, [[cx + Math.cos(a) * 100, cy - 8 + Math.sin(a) * 100], [cx + Math.cos(a) * 136, cy - 8 + Math.sin(a) * 136]], 1); }   // rays above
  sketch(paper, [[cx - 92, cy + r * .95], [cx, cy + r * 1.12], [cx + 92, cy + r * .95]], 1);
  return paper.canvas.toDataURL('image/webp', .9);   // keeps the transparency; a browser without webp gives png
}

/* Pencil arrows on the desk, from the grille to what it can be held over (publication.js places them).
   The same graphite as the flag's: a line that wavers, gone over twice, then grained by the paper.
   arrows: [{from:[x,y], to:[x,y], bow}] in CSS pixels; bow bends the line to one side (a share of its length). */
function pencilArrows(canvas, arrows, width, height) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), k = Math.max(.75, width / 1400);
  canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  let seed = 734358;
  const rand = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  function pencil(q) {
    c.strokeStyle = `rgba(94,53,70,${.65 + rand() * .25})`; c.lineWidth = (1.5 + rand() * .8) * k; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(...q[0]);
    for (let j = 0; j < q.length - 1; j++) {
      const [x, y] = q[j], [u, v] = q[j + 1], n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / 18));
      for (let i = 1; i <= n; i++) c.lineTo(x + (u - x) * i / n + gauss() * .45 * k, y + (v - y) * i / n + gauss() * .45 * k);
    }
    c.stroke();
  }
  const sketch = q => { for (let t = 0; t < 2; t++) pencil(q.map(([x, y]) => [x + gauss() * .8 * k, y + gauss() * .8 * k])); };
  arrows.forEach(({ from: [x0, y0], to: [x1, y1], bow = 0 }) => {
    const len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    const cx = (x0 + x1) / 2 + nx * bow * len, cy = (y0 + y1) / 2 + ny * bow * len;
    const line = Array.from({ length: 25 }, (_, i) => { const t = i / 24, s = 1 - t; return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1]; });
    sketch(line);
    const a = Math.atan2(y1 - cy, x1 - cx), head = 24 * k;   // the head, along the line where it arrives
    [-.5, .45].forEach(turn => sketch([[x1 - Math.cos(a + turn) * head, y1 - Math.sin(a + turn) * head], [x1, y1]]));
  });
  // the paper's tooth takes some of the graphite
  const img = c.getImageData(0, 0, canvas.width, canvas.height), p = img.data;
  for (let i = 3; i < p.length; i += 4) if (p[i]) p[i] *= .6 + rand() * .4;
  c.putImageData(img, 0, 0);
}
