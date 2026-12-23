/* =========================================================================
   WORLD MAP  (About page, between the two introduction paragraphs)

   The site calls   worldMap(host)   when About opens, and the function it
   returns when About closes. `host` is <div class="world-map">: 2:1 on
   desktop, 4:3 on phones (see ".world-map" in style.css).

   The world is painted on a canvas as the rest of the site is: the land in
   a pale wash with a pencil coastline, the five countries of the trip washed
   in red. The shapes are Natural Earth's (world-atlas, 1:110m), drawn in the
   Natural Earth projection. Over the map lie the five countries' flags, each
   painted on a card and held by a strip of tape, to be moved about.
   ========================================================================= */
const WORLD = {
  atlas: 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
  visited: { '004': 'Afghanistan', '356': 'India', '704': 'Vietnam', '840': 'America', '352': 'Iceland' },   // ISO 3166 numbers
  land: '#B9A57E', red: '#823730', pencil: '#473930',
  // the flags: where each lies over the map (left and top, % of the map), its width (%) and lean
  flags: [
    { name: 'America', at: [3, 50], width: 12, lean: -4, tape: 1 },
    { name: 'Iceland', at: [33, 1], width: 10, lean: 3, tape: 2 },
    { name: 'Afghanistan', at: [55, 4], width: 11, lean: -2, tape: 0 },
    { name: 'India', at: [58, 62], width: 11, lean: 4, tape: 3 },
    { name: 'Vietnam', at: [83, 48], width: 10.5, lean: -3, tape: 1 }
  ]
};

let worldAtlas = null;   // fetched once, kept between visits
function worldMap(host) {
  let closed = false, observer, timer;
  const canvas = document.createElement('canvas');
  canvas.className = 'world-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'A map of the world with the five countries of the trip painted red: America, Iceland, Afghanistan, India and Vietnam.');
  host.append(canvas);

  worldAtlas ??= fetch(WORLD.atlas).then(r => { if (!r.ok) throw new Error('atlas'); return r.json(); }).then(countriesOf);
  worldAtlas.then(shapes => {
    if (closed) return;
    const draw = () => paintWorld(canvas, host, shapes);
    draw();
    observer = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(draw, 200); });
    observer.observe(host);
  }).catch(() => { worldAtlas = null; host.classList.add('no-map'); });

  // the flags, in a moment, so the page is not held up by their painting
  setTimeout(() => { if (!closed) WORLD.flags.forEach(f => host.append(mapFlag(f))); }, 60);
  return () => { closed = true; observer?.disconnect(); clearTimeout(timer); };
}

// ---------- the shapes: a TopoJSON file read into rings of [longitude, latitude] ----------
function countriesOf(topo) {
  const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
  const arcs = topo.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
  // A ring that crosses the 180th meridian (Russia's far east, Fiji) is kept on one side of it, so it
  // does not reach across the whole map.
  const oneSide = r => {
    if (!r.some((q, i) => i && Math.abs(q[0] - r[i - 1][0]) > 180)) return r;
    const side = Math.sign(r.reduce((s, q) => s + q[0], 0)) || 1;
    return r.map(([lon, lat]) => [Math.sign(lon) === side ? lon : side * 180, lat]);
  };
  const line = ids => oneSide(ids.flatMap((i, k) => { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; return k ? a.slice(1) : a; }));
  return topo.objects.countries.geometries.filter(g => g.id !== '010' && g.arcs).map(g => ({   // no Antarctica
    id: g.id,
    rings: (g.type === 'Polygon' ? [g.arcs] : g.arcs).flatMap(polygon => polygon.map(line))
  }));
}
// Natural Earth projection, in radians in, unitless out (about ±2.74 by ±1.42)
function naturalEarth(lon, lat) {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
  return [l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
          -p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))];
}

// ---------- the painting ----------
function worldBrush(seed) {
  const rand = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const random = (a, b) => a + rand() * (b - a);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${Math.min(1, a)})`; };
  const ring = (c, q, wobble = 0) => { c.moveTo(q[0][0] + gauss() * wobble, q[0][1] + gauss() * wobble); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0] + gauss() * wobble, q[i][1] + gauss() * wobble); c.closePath(); };
  // graphite: a line that wavers, gone over once or twice
  function pencil(c, q, colour, width, alpha, closed = true) {
    c.strokeStyle = rgba(colour, alpha * random(.75, 1.1)); c.lineWidth = width * random(.8, 1.2); c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(q[0][0] + gauss() * .5, q[0][1] + gauss() * .5);
    for (let i = 1; i < q.length; i++) c.lineTo(q[i][0] + gauss() * .45, q[i][1] + gauss() * .45);
    if (closed) c.closePath();
    c.stroke();
  }
  // the paper's tooth takes some of the colour where it is high
  function tooth(c, w, h, amount) {
    const img = c.getImageData(0, 0, w, h), p = img.data;
    for (let i = 3; i < p.length; i += 4) if (p[i] && rand() < amount) p[i] *= random(.2, .6);
    c.putImageData(img, 0, 0);
  }
  return { rand, random, gauss, rgba, ring, pencil, tooth };
}

function paintWorld(canvas, host, shapes) {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { random, gauss, rgba, ring, pencil, tooth } = worldBrush(1931);

  // fit the land to the map, with a margin
  const lands = shapes.map(s => ({ ...s, rings: s.rings.map(r => r.map(([lon, lat]) => naturalEarth(lon, lat))) }));
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  lands.forEach(s => s.rings.forEach(r => r.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); })));
  const pad = Math.min(w, h) * .05, k = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
  const ox = (w - (x1 - x0) * k) / 2 - x0 * k, oy = (h - (y1 - y0) * k) / 2 - y0 * k;
  lands.forEach(s => { s.rings = s.rings.map(r => r.map(([x, y]) => [ox + x * k, oy + y * k])); s.visited = WORLD.visited[s.id]; });
  const unit = w / 1200;   // line widths grow with the map

  // a faint pencil graticule, every 30 degrees
  for (let lon = -150; lon <= 180; lon += 30) {
    const q = []; for (let lat = -60; lat <= 84; lat += 4) { const [x, y] = naturalEarth(lon, lat); q.push([ox + x * k, oy + y * k]); }
    pencil(c, q, WORLD.pencil, .7 * unit, .14, false);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const q = []; for (let lon = -180; lon <= 180; lon += 6) { const [x, y] = naturalEarth(lon, lat); q.push([ox + x * k, oy + y * k]); }
    pencil(c, q, WORLD.pencil, .7 * unit, .14, false);
  }

  // the land: a pale wash, laid three times a little off so the colour pools at the edges
  const wash = document.createElement('canvas'); wash.width = canvas.width; wash.height = canvas.height;
  const p = wash.getContext('2d', { willReadFrequently: true }); p.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let pass = 0; pass < 3; pass++) {
    p.fillStyle = rgba(WORLD.land, .2);
    p.beginPath(); lands.forEach(s => s.rings.forEach(r => ring(p, r, .6 * unit))); p.fill('evenodd');
  }
  // the five countries: red, laid many times so it is deep and uneven
  lands.filter(s => s.visited).forEach(s => {
    for (let pass = 0; pass < 7; pass++) {
      p.fillStyle = rgba(WORLD.red, random(.16, .26));
      p.beginPath(); s.rings.forEach(r => ring(p, r, 1.1 * unit)); p.fill('evenodd');
    }
  });
  tooth(p, wash.width, wash.height, .22);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(wash, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);

  // pencil over the paint: every coast and border once, the five twice and darker
  lands.forEach(s => s.rings.forEach(r => { if (r.length > 3) pencil(c, r, WORLD.pencil, .75 * unit, s.visited ? .75 : .42); }));
  lands.filter(s => s.visited).forEach(s => s.rings.forEach(r => pencil(c, r.map(([x, y]) => [x + gauss() * .6, y + gauss() * .6]), WORLD.red, 1.1 * unit, .7)));
}

// ---------- the flags, painted on a card ----------
const worldFlags = {};
// The painted flag of a country, as a picture (data URL); the same one on About and on the country's page.
function worldFlag(name) {
  return worldFlags[name] ??= (name === 'Afghanistan' && typeof afghanPieces !== 'undefined' ? afghanPieces.flag() : paintCountryFlag(name));
}
// A flag on its card with a strip of tape, to be moved about: beside a country's name on its page.
function titleFlag(name, tape = 1) {
  const card = document.createElement('span');
  card.className = 'title-flag';
  card.innerHTML = `<img alt="The flag of ${name}" draggable="false" src="${worldFlag(name)}"><i class="tape" data-hue="${tape}" aria-hidden="true"></i>`;
  return typeof loose === 'function' ? loose(card) : card;
}
function mapFlag({ name, at: [left, top], width, lean, tape }) {
  const card = document.createElement('div');
  card.className = 'map-flag loose-piece';
  card.style.cssText = `left:${left}%; top:${top}%; width:${width}%; rotate:${lean}deg`;
  card.innerHTML = `<div class="flag-card"><img alt="" draggable="false"><i class="tape" data-hue="${tape}" aria-hidden="true"></i></div>`;
  card.querySelector('img').src = worldFlag(name);
  card.querySelector('img').alt = 'The flag of ' + name;
  return typeof loose === 'function' ? loose(card) : card;   // to be moved about, as the pieces beside the text
}
// As the Afghan flag (countries/afghanistan/pieces.js): bands of watercolour laid twice, pencil hatching,
// the paper's tooth, then pencil over the edges. In the site's colours, not the flags' own.
function paintCountryFlag(name) {
  const W = 900, H = 600, x0 = 72, y0 = 69, x1 = W - 72, y1 = H - 69;
  const PAL = { card: '#EFE6D8', red: '#823730', moss: '#505B3F', saffron: '#C98A4B', navy: '#2E3A5C', blue: '#3E5F8A', gold: '#D3AE5A', pencil: '#473930' };
  const { random, gauss, rgba, pencil, tooth } = worldBrush(name.length * 7919);
  const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); };
  const paper = layer(), paint = layer();
  function deform(pts, depth, v) {
    for (let d = 0; d < depth; d++) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(a[0] - b[0], a[1] - b[1]);
        out.push(a, [(a[0] + b[0]) / 2 + gauss() * v * L * .22, (a[1] + b[1]) / 2 + gauss() * v * L * .22]);
      }
      pts = out;
    }
    return pts;
  }
  function densify(pts, seg) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.floor(Math.hypot(a[0] - b[0], a[1] - b[1]) / seg));
      for (let t = 0; t < n; t++) out.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]);
    }
    return out;
  }
  const poly = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(q => c.lineTo(...q)); c.closePath(); };
  function wash(pts, col, alpha = .055, layers = 20, v = .3, seg = 84) {
    const base = deform(densify(pts, seg), 3, v);
    paint.fillStyle = rgba(col, alpha);
    for (let n = 0; n < layers; n++) { poly(paint, deform(base, 3, v * .8)); paint.fill(); }
    paint.strokeStyle = rgba(col, .14); paint.lineWidth = 1.6; poly(paint, deform(base, 2, v * .3)); paint.stroke();
  }
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const band = (a, b, c, d, col) => { for (let pass = 0; pass < 2; pass++) wash(rect(a, b, c, d), col, pass ? .036 : .052); };
  function hatch(a, b, c, d, col, turn) {
    paint.save(); paint.beginPath(); paint.rect(a + 7, b + 7, c - a - 14, d - b - 14); paint.clip();
    paint.translate((a + c) / 2, (b + d) / 2); paint.rotate(turn);
    for (let t = -500; t < 500; t += random(6, 9)) { paint.strokeStyle = rgba(col, random(.1, .24)); paint.lineWidth = random(.8, 1.4); paint.beginPath(); paint.moveTo(-500, t); paint.lineTo(500, t + random(-1, 1)); paint.stroke(); }
    paint.restore();
  }
  const star = (cx, cy, r, turn = -Math.PI / 2) => Array.from({ length: 10 }, (_, i) => { const a = turn + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
  const sketch = (q, times = 2, closed = true) => { for (let t = 0; t < times; t++) pencil(paper, q.map(([x, y]) => [x + gauss() * 1.1, y + gauss() * 1.1]), PAL.pencil, 1.3, .55, closed); };
  const fw = x1 - x0, fh = y1 - y0, outline = () => sketch([[x0 - 3, y0 + 1], [x1 + 2, y0 - 2], [x1 + 1, y1 + 3], [x0 - 1, y1 - 1]]);

  if (name === 'India') {
    const t = fh / 3;
    band(x0, y0, x1, y0 + t + 4, PAL.saffron); band(x0, y0 + 2 * t - 4, x1, y1, PAL.moss);
    wash(rect(x0, y0 + t, x1, y0 + 2 * t), PAL.card, .05, 10);
    hatch(x0, y0, x1, y0 + t, PAL.saffron, .5); hatch(x0, y0 + 2 * t, x1, y1, PAL.moss, -.6);
    tooth(paint, W, H, .12); paper.drawImage(paint.canvas, 0, 0);
    const cx = W / 2, cy = (y0 + y1) / 2, r = t * .38;
    for (let n = 0; n < 2; n++) pencil(paper, Array.from({ length: 40 }, (_, i) => [cx + Math.cos(i * Math.PI / 20) * r, cy + Math.sin(i * Math.PI / 20) * r]), PAL.navy, 2.6, .85);
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pencil(paper, [[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], PAL.navy, 1.4, .7, false); }   // the wheel's 24 spokes
    outline(); for (const y of [y0 + t, y0 + 2 * t]) sketch([[x0, y], [x1, y + random(-2, 2)]], 1, false);
  } else if (name === 'Vietnam') {
    band(x0, y0, x1, y1, PAL.red); hatch(x0, y0, x1, y1, '#472C23', .7);
    wash(star(W / 2, (y0 + y1) / 2 + 8, fh * .3), PAL.gold, .12, 14, .12, 40);
    tooth(paint, W, H, .12); paper.drawImage(paint.canvas, 0, 0);
    outline(); sketch(star(W / 2, (y0 + y1) / 2 + 8, fh * .3), 1);
  } else if (name === 'America') {
    const s = fh / 13, cw = fw * .42, ch = s * 7;
    for (let i = 0; i < 13; i += 2) band(x0, y0 + i * s - (i ? 2 : 0), x1, y0 + (i + 1) * s + 2, PAL.red);
    band(x0, y0, x0 + cw, y0 + ch, PAL.navy); hatch(x0, y0, x0 + cw, y0 + ch, PAL.navy, .8);
    for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) wash(star(x0 + cw * (q + .5 + (r % 2) * .25) / 6.3, y0 + ch * (r + .6) / 5.2, s * .32), PAL.card, .2, 6, .1, 12);
    tooth(paint, W, H, .12); paper.drawImage(paint.canvas, 0, 0);
    outline(); for (let i = 1; i < 13; i++) sketch([[i < 7 ? x0 + cw : x0, y0 + i * s], [x1, y0 + i * s + random(-1.5, 1.5)]], 1, false);
    sketch([[x0 + cw, y0], [x0 + cw, y0 + ch], [x0, y0 + ch]], 1, false);
  } else if (name === 'Iceland') {
    const cx = x0 + fw * .36, cy = (y0 + y1) / 2, wide = fh * .22, narrow = fh * .11;
    band(x0, y0, x1, y1, PAL.blue); hatch(x0, y0, x1, y1, PAL.navy, -.7);
    wash(rect(cx - wide / 2, y0, cx + wide / 2, y1), PAL.card, .12, 14);
    wash(rect(x0, cy - wide / 2, x1, cy + wide / 2), PAL.card, .12, 14);
    band(cx - narrow / 2, y0, cx + narrow / 2, y1, PAL.red); band(x0, cy - narrow / 2, x1, cy + narrow / 2, PAL.red);
    tooth(paint, W, H, .12); paper.drawImage(paint.canvas, 0, 0);
    outline();
    for (const d of [wide, narrow]) { sketch([[cx - d / 2, y0], [cx - d / 2, y1]], 1, false); sketch([[cx + d / 2, y0], [cx + d / 2, y1]], 1, false); sketch([[x0, cy - d / 2], [x1, cy - d / 2]], 1, false); sketch([[x0, cy + d / 2], [x1, cy + d / 2]], 1, false); }
  }
  return paper.canvas.toDataURL('image/webp', .9);
}

// ---------- "which country should I go next?" ----------
// Under the map, a question in pencil. Pressed, it opens a small card to write a country on; pinned, the
// country goes onto the map as a little sticky note near the question, a little crooked, and stays there,
// with every one left before it, for this visit only: they are kept in memory, not in the browser, so a
// reload starts the map empty again (notes an earlier version kept in localStorage are cleared once).
const SUGGEST = { key: 'about-suggestions', most: 24, longest: 40, left: [],
  tones: ['#E9D7A1', '#D7B3A8', '#B9C1A4', '#CAB277', '#BE847F', '#DFD2C2'] };   // sticky notes in the site's colours: yellow, pink, sage, straw, rose, cream
try { localStorage.removeItem(SUGGEST.key); } catch {}   // what an earlier version kept between visits
function mapSuggestions(host, question) {
  const read = () => SUGGEST.left.slice();
  const keep = list => { SUGGEST.left = list.slice(-SUGGEST.most); };
  // Where the n-th note lies: over the lower left of the map, above the question, in eight places a little
  // apart (four across, two down), each a little off; the next eight lie a little further on, and so on.
  function spot(n) {
    let s = (n + 1) * 2654435761 >>> 0;
    const r = () => (s = Math.imul(s ^ s >>> 15, 2246822507) >>> 0, s / 4294967296);
    const narrow = host.clientWidth < 560, across = narrow ? 3 : 4, step = narrow ? 15 : 8.5;   // a phone: three across, further apart
    const slot = n % (across * 2), round = Math.floor(n / (across * 2)) % 4;
    return { left: (narrow ? 6 : 12) + (slot % across) * step + round * 2.5 + (r() - .5) * 3, top: (narrow ? 58 : 64) + Math.floor(slot / across) * (narrow ? 19 : 15) + round * 2 + (r() - .5) * 4, lean: (r() - .5) * 12 };
  }
  function note({ name, tone }, n, fresh) {
    const { left, top, lean } = spot(n);
    const el = document.createElement('div');
    el.className = 'suggestion' + (fresh ? ' fresh' : '');
    el.style.cssText = `left:${left}%; top:${top}%; rotate:${lean.toFixed(1)}deg; --note-tone:${tone || SUGGEST.tones[n % SUGGEST.tones.length]}`;
    const p = document.createElement('p');
    p.textContent = name;
    el.append(p, typeof tape === 'function' ? tape() : '');   // held on by a strip of tape
    el.setAttribute('aria-label', 'A suggestion: ' + name);
    host.append(typeof loose === 'function' ? loose(el) : el);
  }
  read().forEach((s, n) => note(s, n));

  // the card to write on
  const card = document.createElement('dialog');
  card.className = 'suggest-card';
  card.innerHTML = `<form method="dialog">
      <i class="tape" data-hue="2" aria-hidden="true"></i>
      <label for="next-country">which country should I go to next?</label>
      <input id="next-country" name="country" autocomplete="off" maxlength="${SUGGEST.longest}" placeholder="a country…" required>
      <div class="suggest-tools"><button type="button" class="cancel" data-stroke>Back</button><button type="submit" data-stroke>Pin it on the map</button></div>
    </form>`;
  document.body.append(card);
  const input = card.querySelector('input'), form = card.querySelector('form');
  const close = () => { card.close(); question.focus({ preventScroll: true }); };
  question.onclick = () => { input.value = ''; card.showModal(); input.focus(); };
  card.querySelector('.cancel').onclick = close;
  card.onclick = e => { if (e.target === card) close(); };   // outside the card
  form.onsubmit = e => {
    e.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!name) return input.focus();
    const list = read();
    const tone = SUGGEST.tones[Math.floor(Math.random() * SUGGEST.tones.length)];   // a colour at random, kept with it
    list.push({ name, tone, at: Date.now() });
    keep(list);
    note({ name, tone }, list.length - 1, true);
    close();
  };
  return () => card.remove();
}
