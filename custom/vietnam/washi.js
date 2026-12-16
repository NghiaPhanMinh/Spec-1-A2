/* =========================================================================
   VIETNAM: A ROLL OF WASHI TAPE ON THE DESK
   (as the brush and scissors lie on the Afghanistan page and the pencil on the
   America page: inked, grained and shaded the same way; its look is in
   custom/vietnam/pieces.css)

   A roll of washi tape printed with the floor itself: six tiles cut from a still of
   the generative floor (assets/vietnam/washi-tiles.jpg), lying at the bottom-right
   corner of "Walk to the kitchen". Pressed, a little more is pulled out and the
   generative floor opens, as the brush opens the studio on the Afghanistan page.

   vietnamWashi(desk, where, walk) lays it on the desk and returns a function that
   takes it away. where(): the note's box where it first lies {x, y: its centre, w, h}, in px.
   walk(): opens the generative floor.
   ========================================================================= */
const vietnamWashi = (() => {
  const TILES = 'assets/vietnam/washi-tiles.jpg', T = 64;   // six tiles of the floor, cut from a still of the sketch in vietnam/; T: one tile, across the tape
  const defs = id => `<defs>
      <filter id="${id}-ink" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
      <filter id="${id}-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
      <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
      <pattern id="${id}-tiles" patternUnits="userSpaceOnUse" x="0" y="118" width="${T * 6}" height="${T}"><image href="${TILES}" width="${T * 6}" height="${T}" preserveAspectRatio="none"/></pattern>
      <pattern id="${id}-wound" patternUnits="userSpaceOnUse" width="${T * 6}" height="${T}" patternTransform="rotate(90)"><image href="${TILES}" width="${T * 6}" height="${T}" preserveAspectRatio="none"/></pattern>
      <radialGradient id="${id}-core" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#A37E5C"/><stop offset=".86" stop-color="#C8A57E"/><stop offset="1" stop-color="#8C6648"/></radialGradient>
      <linearGradient id="${id}-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EA" stop-opacity=".22"/><stop offset=".5" stop-color="#FFF8EA" stop-opacity=".08"/><stop offset="1" stop-color="#3D2A22" stop-opacity=".14"/></linearGradient>
    </defs>`;
  // the strip pulled out (four tiles, or five once pulled more), its end torn in a zigzag, and the roll it comes from
  const tape = (id, more) => {
    const len = (more ? 5 : 4) * T + 10, y0 = 118, y1 = y0 + T;
    let tear = `M${len} ${y0} L4 ${y0}`;
    for (let y = y0, k = 0; y < y1; y += 5.3, k++) tear += ` L${k % 2 ? 0 : 6} ${Math.min(y1, y + 5.3).toFixed(1)}`;
    tear += ` L${len} ${y1} Z`;
    return `<svg viewBox="-6 40 480 170" aria-hidden="true">${defs(id)}
     <g filter="url(#${id}-tooth)">
      <g filter="url(#${id}-ink)">
       <path d="${tear}" fill="url(#${id}-tiles)"/>
       <path d="${tear}" fill="url(#${id}-sheen)"/>
       <path d="M4 ${y0 + .8} H${len}" stroke="#FFF8EA" stroke-width="1.4" opacity=".6"/>
       <g transform="translate(${len + 62} 108)">
        <circle r="64" fill="url(#${id}-wound)"/>
        <circle r="64" fill="#F4EBDD" opacity=".28"/>
        <circle r="64" fill="none" stroke="#CDBFAA" stroke-width="1.2"/>
        <circle r="58" fill="none" stroke="#3D2A22" stroke-width=".8" opacity=".25"/><circle r="52" fill="none" stroke="#3D2A22" stroke-width=".8" opacity=".2"/>
        <circle r="47" fill="url(#${id}-core)" stroke="#6E4E3A" stroke-width="1.2"/>
        <circle r="38" fill="#ECE4D6" stroke="#8C6648" stroke-width="1.2"/>
        <path d="M-60 6 A60 60 0 0 1 -40 -44" fill="none" stroke="#FFFDF7" stroke-width="3" opacity=".7"/>
       </g>
       <path d="M${len - 4} ${y0} C${len + 10} ${y0} ${len + 16} ${y0 + 34} ${len + 2} ${y1 - 12} L${len - 4} ${y1} Z" fill="url(#${id}-tiles)" opacity=".85"/>
      </g>
      <g opacity=".45" filter="url(#${id}-soft)"><path d="M6 ${y1 + 3} H${len - 6}" stroke="#1A0D0B" stroke-width="3"/><circle cx="${len + 66}" cy="114" r="62" fill="none" stroke="#1A0D0B" stroke-width="3" opacity=".5"/></g>
     </g></svg>`;
  };
  return function lay(desk, where, walk) {
    const tools = document.createElement('div');
    tools.className = 'vn-tools';
    tools.innerHTML = `<button type="button" class="vn-tool vn-washi" aria-label="A roll of washi tape printed with the floor tiles: walk to the kitchen">
        <span class="state rolled">${tape('vn-washi0', false)}</span><span class="state pulled">${tape('vn-washi1', true)}</span></button>`;
    desk.append(tools);
    const button = tools.querySelector('button');
    button.onclick = () => { button.classList.add('done'); walk?.(); };   // pulled out a little more, and the floor opens
    // at the bottom-right corner of the note, the strip running in under it
    const place = () => {
      const b = where?.(); if (!b || !desk.clientWidth) return;
      const W = desk.clientWidth, H = desk.clientHeight;
      const narrow = W < 560;                                                 // a phone: from the middle of the note's lower edge, so it stays on the page
      button.style.left = ((b.x + b.w * (narrow ? -.05 : .3)) / W * 100) + '%';     // the loose end on the note's corner
      button.style.top = ((b.y + b.h * .5 - b.h * .16) / H * 100) + '%';
    };
    place();
    const edge = () => { place(); tools.style.overflowClipMargin = Math.max(0, document.documentElement.clientWidth - desk.getBoundingClientRect().right) + 'px'; };
    edge();
    addEventListener('resize', edge);
    return () => { removeEventListener('resize', edge); tools.remove(); };
  };
})();
