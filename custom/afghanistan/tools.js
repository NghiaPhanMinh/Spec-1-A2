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
    // The mouse pushes them about, as a hand brushing over them would: a scrap the pointer comes
    // within reach of is put back out of its reach and given a small kick, a little to one side;
    // then it slides on, slowing, and turns as it slides. Over anything else on the desk (a sheet,
    // the brush, the scissors) the mouse leaves them be.
    const FRICTION = .9, KICK = 2.2, SPIN = 1.6;          // speed kept each frame; px a frame; degrees per px slid
    const bits = [...heap.children].map(el => ({ el, x: parseFloat(el.style.left), y: parseFloat(el.style.top),
      turn: parseFloat(el.style.rotate), ox: 0, oy: 0, vx: 0, vy: 0, near: false }));
    let px = 0, py = 0, frame = 0, last = 0;
    const draw = s => {
      s.el.style.translate = `calc(-50% + ${s.ox.toFixed(1)}px) calc(-50% + ${s.oy.toFixed(1)}px)`;
      s.el.style.rotate = s.turn.toFixed(1) + 'deg';
    };
    const slide = now => {                                  // inertia
      const step = Math.min(3, (now - (last || now)) / 16.7 || 1);
      last = now;
      let moving = false;
      bits.forEach(s => {
        if (Math.abs(s.vx) + Math.abs(s.vy) < .02) { s.vx = s.vy = 0; return; }
        const keep = FRICTION ** step;
        s.vx *= keep; s.vy *= keep;
        s.ox += s.vx * step; s.oy += s.vy * step;
        s.turn += (s.vx + s.vy) * step * SPIN * .5;
        draw(s); moving = true;
      });
      frame = moving ? requestAnimationFrame(slide) : (last = 0);
    };
    const push = e => {
      if (e.pointerType === 'touch' || e.target.closest?.('.sheet, .af-tool, button, a, .viewer')) return;   // hovering something else
      const b = heap.getBoundingClientRect(), reach = b.width * .07;
      px = e.clientX; py = e.clientY;
      if (px < b.left - reach || px > b.right + reach || py < b.top - reach || py > b.bottom + reach) return;   // nowhere near the heap
      bits.forEach(s => {
        const dx = b.left + s.x / 100 * b.width + s.ox - px, dy = b.top + s.y / 100 * b.height + s.oy - py, d = Math.hypot(dx, dy) || 1;
        if (d >= reach) { s.near = false; return; }
        if (!s.near) {                                       // just reached: a kick, roughly away from the pointer
          const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.2, k = KICK * (.8 + Math.random() * .5);
          s.vx += Math.cos(a) * k; s.vy += Math.sin(a) * k;
          s.el.style.zIndex = '1';
        }
        s.near = true;
        s.ox += dx / d * (reach - d); s.oy += dy / d * (reach - d);   // out of the pointer's way
        draw(s);
      });
      if (!frame) frame = requestAnimationFrame(slide);
    };
    desk.addEventListener('pointermove', push);
    heap.unpush = () => { desk.removeEventListener('pointermove', push); cancelAnimationFrame(frame); };
    return heap;
  }

  return function lay(desk, { paint, grille }) {
    const tools = document.createElement('div');
    tools.className = 'af-tools';
    tools.innerHTML = `
      <button type="button" class="af-tool af-brush" aria-label="Pick up the brush: Paint it yourself">
        <span class="state clean">${brush(0)}</span><span class="state used">${brush(1)}</span></button>
      <button type="button" class="af-tool af-scissors" aria-label="Pick up the scissors: cut the diamonds out of the plum sheet">
        <span class="state shut">${scissors(0)}</span><span class="state open">${scissors(1)}</span></button>`;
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
    // cut where the window ends, not where the paper does (and never wider than the page)
    const edge = () => { tools.style.overflowClipMargin = Math.max(0, document.documentElement.clientWidth - desk.getBoundingClientRect().right) + 'px'; };
    edge();
    addEventListener('resize', edge);
    return () => { removeEventListener('resize', edge); tools.remove(); heap?.unpush(); heap?.remove(); };
  };
})();
