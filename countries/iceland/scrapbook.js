// Iceland: scrapbook pieces laid on the page round the text, after Maxie's references
// (pressed flowers, washi tape, ink sprigs, a stamp, kraft paper on a doily). Painted with the group's
// brush (countries/afghanistan/paint-it-yourself/brush.js) into countries/iceland/images/kit/; the leaves are torn paper like the flower (made with a script, not by hand). They are decoration only.
// Each lies by a part of the page: at (x, y) as fractions of that part's box, w as a share of the page width.
// the stamp: the kit's perforated paper, with 24 October 1975 printed over its picture
const icelandStamp = `<svg viewBox="0 0 340 400" style="position:absolute;inset:0;width:100%;height:100%">
  <filter id="ice-ink" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .94  0 0 0 0 .9  0 0 0 0 .85  0 0 0 .55 -.17"/><feComposite in2="SourceGraphic" operator="in"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge></filter>
  <radialGradient id="ice-warm" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#9A4A3C"/><stop offset="1" stop-color="#6A2A26"/></radialGradient>
  <rect x="25" y="25" width="270" height="302" fill="url(#ice-warm)" filter="url(#ice-ink)"/>
  <g fill="none" stroke="#EFE6D8" stroke-width="15" stroke-linecap="round">
    <path d="M161 80C122 79 101 108 103 140C105 174 130 195 162 194C196 193 218 170 217 137C216 104 193 80 157 81"/>
    <path d="M160 196C158 224 162 254 160 284M123 242C146 239 174 243 198 240"/></g>
  <text x="160" y="368" text-anchor="middle" font-size="34" letter-spacing="2" fill="#823730" style="font-family:var(--title)">24 · 10 · 1975</text>
  <g fill="none" stroke="#472C23" stroke-width="3" opacity=".6"><circle cx="276" cy="300" r="56"/><circle cx="276" cy="300" r="45"/><path d="M96 296q20-9 40 0t40 0t40 0M96 312q20-9 40 0t40 0t40 0"/></g></svg>`;
// A knitted-lace edge in natural-wool cream with plum stripes, laid along the top of the red quote paper.
function icelandLace() {
  const U = 72, H = 66, n = 10, S = 2, W = n * U;
  const c = document.createElement('canvas'); c.className = 'ice-lace'; c.width = W * S; c.height = H * S; c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('2d'); g.scale(S, S);
  const wave = (x, a) => a * Math.cos(2 * Math.PI * (x / U - .5));
  const strip = (y0, y1, a0, a1, fill) => {
    g.beginPath();
    for (let x = 0; x <= W; x += 2) g.lineTo(x, y0 + wave(x, a0));
    for (let x = W; x >= 0; x -= 2) g.lineTo(x, y1 + wave(x, a1));
    g.fillStyle = fill; g.fill();
  };
  const oval = (x, y, rx, ry, turn = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, 7); g.fill(); };
  strip(0, 55, 0, 7, '#D0C2BC');
  for (let i = 0; i < n * 8; i++) { const x = (i + .5) * U / 8; oval(x, 55 + wave(x, 7), 4.6, 3.5); }
  g.globalCompositeOperation = 'source-atop';
  strip(0, 8, 0, 0, '#734358'); strip(19, 26, 1, 2, '#AD928E'); strip(46, 53, 5, 6, '#734358');
  g.strokeStyle = 'rgb(246 238 226 / .5)'; g.lineWidth = .6;
  for (let x = 0; x < W; x += 4.5) for (let j = -3; j < 22; j++) {
    const y = j * 3.6 + wave(x, 7 * Math.max(0, j * 3.6) / 55);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.2, y + 3); g.lineTo(x + 4.4, y); g.stroke();
  }
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  for (let i = 0; i < n * 12; i++) { const x = (i + .5) * U / 12; oval(x, 13.5 + wave(x, .5), 1.9, 2.3); oval(x, 42 + wave(x, 4.4), 2, 2.5); }
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * U;
    for (let k = -3; k < 4; k++) oval(x + k * 8, 33 + wave(x + k * 8, 3), 1.8, 5.4 - Math.abs(k) * .5, -k * .2);
    for (const k of [-1, 1]) oval(x + k * (U / 2 - 1), 33 + wave(x + k * U / 2, 3), 2.3, 2.3);
  }
  return c;
}
// Highlighter strokes as on the Vietnam page, drawn afresh on each visit, in pink, blue, green and lilac.
function icelandInks(main) {
  if (typeof genInk !== 'function') return;
  const inks = ['236%20150%20160', '128%20186%20222', '160%20196%20120', '196%20160%20210'];
  let last = -1;
  for (const mark of main.querySelectorAll('.copy mark')) {
    let i = Math.floor(Math.random() * inks.length); if (i === last) i = (i + 1) % inks.length; last = i;
    let stroke; do stroke = genInk(); while (!stroke.includes(inks[i]));
    mark.className = 'gen'; mark.style.backgroundImage = stroke;
  }
}
function icelandScrapbook(main) {
  icelandInks(main);
  const layer = document.createElement('div');
  layer.className = 'ice-scrap'; layer.setAttribute('aria-hidden', 'true');
  const pieces = [
    { src: 'pressed-avens', by: 0, x: .86, y: 1.3, w: .085, turn: 62 },           // Looking up: a pressed national flower laid across, under the text
    { src: 'washi-2', by: 0, x: .3, y: 0, w: .18, turn: 2 },                    // the opening
    { src: 'washi-1', by: 1, x: .5, y: 0, w: .2, turn: -3 },                    // The gap: taped on, not clipped
    { src: 'birch-leaf', file: 'birch-leaf-moss', by: 1, x: 1.0, y: .14, w: .08, turn: 18 },          // top corner, out of the ranking's way
    { src: 'washi-2', by: 2, x: .2, y: 0, w: .17, turn: 4 },                    // The lake
    { src: 'washi-1', by: 3, x: .6, y: 0, w: .18, turn: -2 },                  // The lake
    { src: 'stamp', by: 3, x: .99, y: .9, w: .085, turn: 7 },                 // on the lake sheet's corner, clear of the pieces beside it
    { src: 'ink-sprig', by: 'lake', x: .015, y: .5, w: .11, turn: -4, out: 'left' },         // climbing up beside the tear, as in the reference
    { src: 'ink-cottongrass', by: 'lake', x: .99, y: .16, w: .09, turn: 8, out: 'right' },    // in the margin, above the camera
    { src: 'kraft-doily', by: 'lake', x: .06, y: -.07, w: .15, turn: -6, note: 'touch the aurora.', file: 'kraft-doily-plum' },
    { src: 'kraft-doily', by: 'head', x: .86, y: .55, w: .13, turn: 6, note: 'Reykjavík, October.', file: 'kraft-doily-rose', gap: true },
    { src: 'pressed-avens', by: 'head', x: .76, y: .2, w: .06, turn: -24, gap: true },
    { src: 'ink-sprig', by: 'card', x: .78, y: 0, w: .04, turn: 86, gap: true },     // in the strip between the prints and the postcard
    { src: 'pressed-avens', by: 'card', x: .97, y: 0, w: .05, turn: -18, gap: true }
  ].map(p => {
    const el = document.createElement('div'); el.className = 'piece piece-' + p.src + (p.gap ? ' piece-gap' : '');
    el.innerHTML = `<img src="countries/iceland/images/kit/${p.file || p.src}.webp?v=2" alt="">` + (p.note ? `<span>${p.note}</span>` : '') + (p.src === 'stamp' ? icelandStamp : '');
    layer.append(el); return { ...p, el };
  });
  main.append(layer);
  // the small stamp is another of the postcard's stamps on each visit, never the picture the head stamp shows
  const small = layer.querySelector('.piece-stamp');
  if (small && window.icelandStamp) small.innerHTML = window.icelandStamp(Number(main.querySelector('.ice-head-stamp')?.dataset.scene ?? -1)).svg.replaceAll('ice-st-', 'ice-sm-');
  function place() {
    const quote = main.querySelector('.desk > .sheet.lined-note');
    if (quote && !quote.querySelector('.ice-lace')) quote.prepend(icelandLace());
    const m = main.getBoundingClientRect(), leaves = [...main.querySelectorAll('.copy > .leaf .text')], lake = main.querySelector('.ice-window');
    for (const p of pieces) {
      const t = p.by === 'lake' ? lake : p.by === 'card' ? main.querySelector('.ice-postcard') : p.by === 'head' ? main.querySelector('.flag-heading') : leaves[p.by]; if (!t) continue;
      const r = t.getBoundingClientRect(), w = Math.max(70, p.w * m.width);
      p.el.style.width = w + 'px';
      const wide = p.el.offsetWidth || w;                        // a phone's rules may draw it wider than asked
      const floor = p.by === 'lake' && !p.out ? (main.querySelector('.copy')?.getBoundingClientRect().left ?? m.left) - m.left - 6 : -Infinity;
      const fx = p.by === 'head' && !p.note && m.width <= 900 ? .98 : p.by === 0 && m.width <= 600 && p.src === 'pressed-avens' ? .98 : p.x;   // a phone: beside the stamp, not on it
      // out: it stands in the margin and only its edge touches the torn rim, so the lake is left clear
      const at = p.out === 'left' ? Math.max(2, r.left - m.left - wide + 10) : p.out === 'right' ? r.right - m.left - 12 : r.left - m.left + r.width * fx - w / 2;
      p.el.style.left = Math.max(floor, Math.min(at, Math.min(m.width, document.documentElement.clientWidth - m.left - 8) - wide)) + 'px';   // never off the page
      // washi straddles the paper's own top edge (the sheet leans, so its box is not its edge): half on the sheet, half off
      const tape = p.src.startsWith('washi'), lean = tape ? parseFloat(getComputedStyle(t).rotate) || 0 : 0;
      const edge = tape ? (r.height - t.offsetHeight * Math.cos(lean * Math.PI / 180)) / 2 + (p.x - .5) * t.offsetWidth * Math.sin(lean * Math.PI / 180) + 3 : 0;
      const y = p.by === 'head' && m.width <= 600 ? (p.note ? 1.36 : .32) : p.y;   // a phone: under the title, not on it
      const lift = p.by === 'card' ? -parseFloat(getComputedStyle(t).marginTop) / 2 : 0;   // half way up the strip above the card
      // the doily with its note sits above the lake, only its lace touching the rim: it is on no words and hides no water
      p.el.style.top = p.by === 'lake' && p.note ? (r.top - m.top - p.el.offsetHeight / 2 + 12) + 'px' : (r.top - m.top + r.height * y + edge + lift) + 'px';
      p.el.style.rotate = p.turn + 'deg';
      // a flower or a sprig never lies on words, on the camera or on a print: at a width where it would, it is left out
      if (/avens|cottongrass|sprig/.test(p.src)) {
        const b = p.el.getBoundingClientRect(), pad = 8;
        const hit = [...main.querySelectorAll('.copy > .leaf .text, .flag-heading h1, .ice-postcard, .desk > .sheet, .ice-camera, .ice-cam-note, .ice-lake figure.ice-shot')].some(o => {
          const a = o.getBoundingClientRect();
          return a.width && b.left + pad < a.right && b.right - pad > a.left && b.top + pad < a.bottom && b.bottom - pad > a.top;
        });
        p.el.style.visibility = hit ? 'hidden' : '';
      }
    }
  }
  const later = () => requestAnimationFrame(place);
  later(); document.fonts?.ready.then(later); addEventListener('resize', later);
  for (const t of [600, 1800, 4000]) setTimeout(later, t);   // the desk's papers settle after the words
  const watch = new ResizeObserver(later); watch.observe(main);
  // a new shot lands where a sprig may be lying: look again when a print arrives or leaves
  const prints = new MutationObserver(later), lakeFigure = main.querySelector('.ice-lake');
  if (lakeFigure) prints.observe(lakeFigure, { childList: true, subtree: true });
  return () => { main.querySelector('.ice-lace')?.remove(); watch.disconnect(); prints.disconnect(); removeEventListener('resize', later); layer.remove(); };
}
