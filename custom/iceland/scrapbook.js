// Iceland: scrapbook pieces laid on the page round the text, after Maxie's references
// (pressed flowers, washi tape, ink sprigs, a stamp, kraft paper on a doily). Painted with the group's
// brush (custom/paint-it-yourself/brush.js) into assets/iceland/kit/; the leaves are torn paper like the flower (made with a script, not by hand). They are decoration only.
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
function icelandScrapbook(main) {
  const layer = document.createElement('div');
  layer.className = 'ice-scrap'; layer.setAttribute('aria-hidden', 'true');
  const pieces = [
    { src: 'pressed-avens', by: 0, x: .86, y: 1.3, w: .085, turn: 62 },           // Looking up: a pressed national flower laid across, under the text
    { src: 'washi-1', by: 1, x: .5, y: 0, w: .2, turn: -3 },                    // The gap: taped on, not clipped
    { src: 'birch-leaf', by: 1, x: 1.0, y: .14, w: .08, turn: 18 },          // top corner, out of the ranking's way
    { src: 'washi-2', by: 2, x: .2, y: 0, w: .17, turn: 4 },                    // The lake
    { src: 'washi-1', by: 3, x: .6, y: 0, w: .18, turn: -2 },                  // The lake
    { src: 'stamp', by: 3, x: .99, y: .9, w: .085, turn: 7 },                 // on the lake sheet's corner, clear of the pieces beside it
    { src: 'ink-sprig', by: 'lake', x: .015, y: .5, w: .11, turn: -4 },         // climbing up beside the tear, as in the reference
    { src: 'ink-cottongrass', by: 'lake', x: .99, y: .66, w: .09, turn: 8 },
    { src: 'kraft-doily', by: 'lake', x: .06, y: -.07, w: .15, turn: -6, note: 'touch the aurora.' },
    { src: 'kraft-doily', by: 'head', x: .86, y: .55, w: .13, turn: 6, note: 'Reykjavík, October.', gap: true },
    { src: 'pressed-avens', by: 'head', x: .76, y: .2, w: .06, turn: -24, gap: true },
    { src: 'ink-cottongrass', by: 2, x: .42, y: 1.22, w: .1, turn: -10, gap: true },   // the empty corner left of the map
    { src: 'pressed-avens', by: 2, x: .66, y: 1.42, w: .085, turn: 34, gap: true },
    { src: 'ink-sprig', by: 'lake', x: .78, y: 1.16, w: .08, turn: 62, gap: true },     // beside the saved prints, above the postcard
    { src: 'pressed-avens', by: 'lake', x: .9, y: 1.24, w: .07, turn: -18, gap: true }
  ].map(p => {
    const el = document.createElement('div'); el.className = 'piece piece-' + p.src + (p.gap ? ' piece-gap' : '');
    el.innerHTML = `<img src="assets/iceland/kit/${p.src}.webp?v=2" alt="">` + (p.note ? `<span>${p.note}</span>` : '') + (p.src === 'stamp' ? icelandStamp : '');
    layer.append(el); return { ...p, el };
  });
  main.append(layer);
  function place() {
    const m = main.getBoundingClientRect(), leaves = [...main.querySelectorAll('.copy > .leaf .text')], lake = main.querySelector('.ice-window');
    for (const p of pieces) {
      const t = p.by === 'lake' ? lake : p.by === 'head' ? main.querySelector('.flag-heading') : leaves[p.by]; if (!t) continue;
      const r = t.getBoundingClientRect(), w = Math.max(70, p.w * m.width);
      p.el.style.width = w + 'px';
      const wide = p.el.offsetWidth || w;                        // a phone's rules may draw it wider than asked
      p.el.style.left = Math.min(r.left - m.left + r.width * p.x - w / 2, Math.min(m.width, document.documentElement.clientWidth - m.left - 8) - wide) + 'px';   // never off the page
      // washi straddles the paper's own top edge (the sheet leans, so its box is not its edge): half on the sheet, half off
      const tape = p.src.startsWith('washi'), lean = tape ? parseFloat(getComputedStyle(t).rotate) || 0 : 0;
      const edge = tape ? (r.height - t.offsetHeight * Math.cos(lean * Math.PI / 180)) / 2 + (p.x - .5) * t.offsetWidth * Math.sin(lean * Math.PI / 180) + 3 : 0;
      p.el.style.top = (r.top - m.top + r.height * p.y + edge) + 'px';
      p.el.style.rotate = p.turn + 'deg';
      // a flower or a sprig never lies on words or on the camera: at a width where it would, it is left out
      if (/avens|cottongrass|sprig/.test(p.src)) {
        const b = p.el.getBoundingClientRect(), pad = 8;
        const hit = [...main.querySelectorAll('.copy > .leaf .text, .desk > .sheet, .ice-camera, .ice-cam-note')].some(o => {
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
  return () => { watch.disconnect(); removeEventListener('resize', later); layer.remove(); };
}
