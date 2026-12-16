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

  // Inked and toned as the instant camera on the Iceland page (custom/aurora/lake-sheet.js): a little
  // wobble in every edge (ink), a tooth of grain over the colour (tooth), and soft shade and light (soft).
  const defs = (id, wobble, grain) => `<defs>
      <filter id="${id}-ink" x="-4%" y="-20%" width="108%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${wobble}"/></filter>
      <filter id="${id}-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="2" seed="2" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
      <filter id="${id}-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="${wobble * .7}"/></filter>
      <linearGradient id="${id}-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE6D8"/><stop offset=".45" stop-color="#DFD2C2"/><stop offset=".55" stop-color="#B49E7E"/><stop offset="1" stop-color="#E4D6BD"/></linearGradient>
      <linearGradient id="${id}-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#946C52"/><stop offset=".5" stop-color="#74503D"/><stop offset="1" stop-color="#5a3a2c"/></linearGradient>
    </defs>`;

  // The brush, lying to the right: a brown handle with a red line round it, a cream ferrule, dark bristles.
  const brush = painted => {
    const id = `af-brush${painted}`;
    return `<svg viewBox="0 -3 300 32" aria-hidden="true">${defs(id, 1.4, 1.1)}
    <g filter="url(#${id}-tooth)">
     <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
      <path d="M96 7.5 L286 9.6 Q297 10 297 13 Q297 16 286 16.4 L96 18.5 Z" fill="url(#${id}-wood)" stroke="#472C23" stroke-width=".7"/>
      <path d="M232 9.9 V16.1" stroke="#823730" stroke-width="2.4"/><path d="M238 10 V16" stroke="#823730" stroke-width="1" opacity=".7"/>
      <rect x="60" y="5.5" width="38" height="15" rx="3" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width=".7"/>
      <path d="M70 6v14M76 6v14" stroke="#946C52" stroke-width="1" opacity=".6"/>
      <path d="M61 6.5 C42 5 18 9 2 13 C18 17 42 21 61 19.5 Z" fill="#2a1914"/>
      <path d="M58 9.5 C40 9.5 22 11 7 13 M58 16.5 C40 16.5 22 15 7 13" stroke="#472C23" stroke-width=".8" fill="none" opacity=".8"/>
      ${painted ? `<path d="M34 8.2 C22 9.6 12 11 2 13 C12 15 22 16.4 34 17.8 Q38 13 34 8.2 Z" fill="#823730"/>
      <circle cx="24" cy="16" r="1.4" fill="#505B3F"/>` : ''}
     </g>
     <g opacity=".5" filter="url(#${id}-soft)">
      <path d="M100 17.5 L286 15.6" stroke="#1A0D0B" stroke-width="2.2"/>
      <path d="M100 9 L284 10.6" stroke="#FFF8EA" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M63 8 H95" stroke="#FFF8EA" stroke-width="2" stroke-linecap="round"/>
      ${painted ? `<path d="M30 10.5 C20 11.5 12 12.4 6 13" stroke="#F49AC1" stroke-width="1.4" fill="none"/>` : ''}
     </g>
    </g></svg>`;
  };

  // The scissors, blades to the left; shut, or open by a little. Cream steel, plum handles.
  const scissors = open => {
    const id = `af-scissors${open}`, a = open ? 15 : 2.5;
    const blade = (turn, ring) => `<g transform="rotate(${turn} 122 60)">
        <path d="M124 53.5 L14 58.2 Q4 60 14 61.8 L124 66.5 Z" fill="url(#${id}-chrome)" stroke="#5a3a2c" stroke-width="1.3"/>
        <path d="M122 60 L${ring[0] - 18} ${ring[1]}" stroke="#5a3a2c" stroke-width="10" stroke-linecap="round"/><path d="M122 60 L${ring[0] - 18} ${ring[1]}" stroke="#B49E7E" stroke-width="7.4" stroke-linecap="round"/>
        <ellipse cx="${ring[0]}" cy="${ring[1]}" rx="21" ry="14" fill="none" stroke="#734358" stroke-width="9"/>
        <path d="M${ring[0] - 15} ${ring[1] - 7} Q${ring[0]} ${ring[1] - 13} ${ring[0] + 15} ${ring[1] - 7}" fill="none" stroke="#9a6a80" stroke-width="2" opacity=".7"/></g>`;
    return `<svg viewBox="0 0 200 120" aria-hidden="true">${defs(id, 2.2, .9)}
      <g filter="url(#${id}-tooth)">
       <g filter="url(#${id}-ink)" stroke-linejoin="round" stroke-linecap="round">
        ${blade(a, [172, 84])}${blade(-a, [172, 36])}
        <circle cx="122" cy="60" r="5" fill="#472C23"/><circle cx="121" cy="59" r="1.8" fill="#EFE6D8"/>
       </g>
       <g opacity=".45" filter="url(#${id}-soft)">
        <path d="M118 ${60 + a * .25} L20 61" stroke="#1A0D0B" stroke-width="2"/>
        <path d="M118 ${58 - a * .6} L24 58.4" stroke="#FFF8EA" stroke-width="1.6" stroke-linecap="round"/>
       </g>
      </g></svg>`;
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
