/* =========================================================================
   AFGHANISTAN: A BRUSH AND A PAIR OF SCISSORS ON THE DESK
   (as the pencil lies on the America page; their look is in pieces.css)

   The brush opens "Paint it yourself" (custom/paint-it-yourself/); once it has
   been used, its tip has paint on it. The scissors cut the diamonds out of the
   plum grille (pieces.js draws them in dashed lines until then); they open,
   and the cut diamonds fall as scraps on the desk, below, between the three
   pictures on the left and the painting on the right. Each change is a quick
   cross-fade. What has been done stays done until the site is reloaded.

   afghanTools(desk, { paint, grille }) lays them on the desk and returns a
   function that takes them away. paint: opens the studio. grille: its sheet.
   ========================================================================= */
const afghanTools = (() => {
  const done = { painted: false, cut: false };   // for this visit to the site
  let seed = 11;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // The brush, lying to the right: a wooden handle as the pencil's, a metal ferrule, the bristles.
  const brush = painted => `<svg viewBox="0 0 300 26" aria-hidden="true"><defs>
      <linearGradient id="af-wood${painted}" x1="0" y1="0" x2="0" y2="1"><stop offset=".28" stop-color="#C89969"/><stop offset=".28" stop-color="#AB744A"/><stop offset=".73" stop-color="#AB744A"/><stop offset=".73" stop-color="#98603F"/></linearGradient>
      <linearGradient id="af-metal${painted}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E6A64"/><stop offset=".3" stop-color="#E8E3D9"/><stop offset=".55" stop-color="#A9A398"/><stop offset="1" stop-color="#57534D"/></linearGradient></defs>
    <path d="M96 7.5 L286 9.5 Q296 10 296 13 Q296 16 286 16.5 L96 18.5 Z" fill="url(#af-wood${painted})" stroke="#7F543E" stroke-width=".8"/>
    <rect x="60" y="6" width="38" height="14" rx="2" fill="url(#af-metal${painted})"/>
    <path d="M70 6.5v13M76 6.5v13" stroke="#57534D" stroke-width=".8" opacity=".7"/>
    <path d="M61 6.5 C42 5 18 9 2 13 C18 17 42 21 61 19.5 Z" fill="#4A3426"/>
    <path d="M58 9 C40 9 22 11 6 13 M58 13 H8 M58 17 C40 17 22 15 6 13" stroke="#2B1D14" stroke-width=".7" fill="none" opacity=".6"/>
    ${painted ? `<path d="M34 8.2 C22 9.6 12 11 2 13 C12 15 22 16.4 34 17.8 Q38 13 34 8.2 Z" fill="#823730"/>
      <path d="M30 10 C20 11 12 12 5 13" stroke="#BE847F" stroke-width="1.2" fill="none" opacity=".8"/>
      <circle cx="24" cy="16" r="1.3" fill="#505B3F"/>` : ''}
  </svg>`;

  // The scissors, blades to the left; shut, or open by a little.
  const scissors = open => {
    const a = open ? 15 : 2.5;
    const blade = (turn, ring) => `<g transform="rotate(${turn} 122 60)">
        <path d="M124 56 L14 58.6 Q6 60 14 61.4 L124 64 Z" fill="url(#af-steel${open})" stroke="#4E5357" stroke-width=".8"/>
        <path d="M120 60 L${ring[0] - 18} ${ring[1]}" stroke="#4E5357" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="${ring[0]}" cy="${ring[1]}" rx="21" ry="14" fill="none" stroke="#734358" stroke-width="8"/>
        <ellipse cx="${ring[0]}" cy="${ring[1]}" rx="21" ry="14" fill="none" stroke="#1A0D0B" stroke-width="1" opacity=".35"/></g>`;
    return `<svg viewBox="0 0 200 120" aria-hidden="true"><defs>
        <linearGradient id="af-steel${open}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4E6E8"/><stop offset=".5" stop-color="#9AA0A5"/><stop offset="1" stop-color="#5F656A"/></linearGradient></defs>
      ${blade(a, [172, 84])}${blade(-a, [172, 36])}
      <circle cx="122" cy="60" r="4.2" fill="#3A3D40"/><circle cx="121" cy="59" r="1.4" fill="#D8DADC"/></svg>`;
  };

  // The scraps: every cut diamond, fallen in a loose heap.
  function scraps(desk, grille) {
    const [W] = afghanPieces.sheet, heap = document.createElement('div');
    heap.className = 'grille-scraps';
    heap.setAttribute('aria-hidden', 'true');
    const scale = grille.offsetWidth / desk.offsetWidth / W * 100 / .21;   // a diamond's size, as on the sheet (the heap is 21% of the desk wide)
    seed = 11;
    heap.innerHTML = afghanPieces.diamonds.map(([, , hw, hh], i) => {
      const t = r() * Math.PI * 2, d = Math.sqrt(r());                    // spread evenly over a round heap
      const x = 50 + Math.cos(t) * d * 47, y = 50 + Math.sin(t) * d * 45;
      return `<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${(hw * 2 * scale).toFixed(2)}%;rotate:${Math.round(r() * 360)}deg;--d:${(i % 30) * 6}ms${r() < .3 ? ';--back:#8A5D70' : ''}"></i>`;   // some fell face down: the paler back
    }).join('');
    desk.append(heap);
    // the mouse pushes them about, as a hand brushing over them would
    const bits = [...heap.children].map(el => ({ el, x: parseFloat(el.style.left), y: parseFloat(el.style.top), turn: parseFloat(el.style.rotate) }));
    const push = e => {
      const b = heap.getBoundingClientRect(), reach = b.width * .12;
      const px = e.clientX - b.left, py = e.clientY - b.top;
      if (px < -reach || py < -reach || px > b.width + reach || py > b.height + reach) return;
      bits.forEach(s => {
        const dx = s.x / 100 * b.width - px, dy = s.y / 100 * b.height - py, d = Math.hypot(dx, dy);
        if (d >= reach) return;
        const by = (reach - d) * .7 / (d || 1);
        s.x += dx * by / b.width * 100; s.y += dy * by / b.height * 100; s.turn += (r() - .5) * 30;
        s.el.style.left = s.x.toFixed(1) + '%'; s.el.style.top = s.y.toFixed(1) + '%'; s.el.style.rotate = Math.round(s.turn) + 'deg';
      });
    };
    desk.addEventListener('pointermove', push);
    heap.unpush = () => desk.removeEventListener('pointermove', push);
    return heap;
  }

  return function lay(desk, { paint, grille }) {
    const tools = document.createElement('div');
    tools.className = 'af-tools';
    tools.innerHTML = `
      <button type="button" class="af-tool af-brush" aria-label="Pick up the brush: Paint it yourself">
        <span class="state clean">${brush(0)}</span><span class="state used">${brush(1)}</span></button>
      <button type="button" class="af-tool af-scissors" aria-label="Pick up the scissors: cut the diamonds out of the plum sheet">
        <span class="state shut">${scissors(0)}</span><span class="state open">${scissors(1)}</span></button>
      <span class="af-tool-note" aria-hidden="true">pick one up</span>`;
    desk.append(tools);
    const [brushButton, scissorsButton] = tools.querySelectorAll('button');
    let heap = null;
    const show = () => {
      brushButton.classList.toggle('done', done.painted);
      scissorsButton.classList.toggle('done', done.cut);
      grille?.classList.toggle('cut', done.cut);
      if (done.cut && grille && !heap) heap = scraps(desk, grille);
    };
    brushButton.onclick = () => { done.painted = true; show(); paint(); };
    scissorsButton.onclick = () => {
      if (done.cut) return;
      done.cut = true; tools.classList.add('cutting'); show();
    };
    show();
    return () => { tools.remove(); heap?.unpush(); heap?.remove(); };
  };
})();
