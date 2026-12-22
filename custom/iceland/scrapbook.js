// Iceland: scrapbook pieces laid on the page round the text, after Maxie's references
// (pressed flowers, washi tape, ink sprigs, a stamp, kraft paper on a doily). Painted with the group's
// brush (custom/paint-it-yourself/brush.js) into assets/iceland/kit/; the leaves are torn paper like the flower (made with a script, not by hand). They are decoration only.
// Each lies by a part of the page: at (x, y) as fractions of that part's box, w as a share of the page width.
function icelandScrapbook(main) {
  const layer = document.createElement('div');
  layer.className = 'ice-scrap'; layer.setAttribute('aria-hidden', 'true');
  const pieces = [
    { src: 'pressed-avens', by: 0, x: .86, y: 1.3, w: .085, turn: 62 },           // Looking up: a pressed national flower laid across, under the text
    { src: 'washi-1', by: 1, x: .5, y: -.02, w: .2, turn: -3 },                    // The gap: taped on, not clipped
    { src: 'birch-leaf', by: 1, x: 1.0, y: .14, w: .08, turn: 18 },          // top corner, out of the ranking's way
    { src: 'washi-2', by: 2, x: .2, y: -.03, w: .17, turn: 4 },                    // The lake
    { src: 'washi-1', by: 3, x: .6, y: -.02, w: .18, turn: -2 },                  // The lake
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
    el.innerHTML = `<img src="assets/iceland/kit/${p.src}.webp?v=2" alt="">` + (p.note ? `<span>${p.note}</span>` : '');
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
      p.el.style.top = (r.top - m.top + r.height * p.y) + 'px';
      p.el.style.rotate = p.turn + 'deg';
    }
  }
  const later = () => requestAnimationFrame(place);
  later(); document.fonts?.ready.then(later); addEventListener('resize', later);
  const watch = new ResizeObserver(later); watch.observe(main);
  return () => { watch.disconnect(); removeEventListener('resize', later); layer.remove(); };
}
