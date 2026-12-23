/* =========================================================================
   VIETNAM: A ROLL OF WASHI TAPE ON THE DESK
   (as the brush and scissors lie on the Afghanistan page and the pencil on the
   America page: inked, grained and shaded the same way; its look is in
   countries/vietnam/pieces.css)

   A roll of washi tape printed with the floor itself: six tiles cut from a still of
   the generative floor (countries/vietnam/images/washi-tiles.jpg), lying at the bottom-right
   corner of "From the door to the kitchen". Pressed, a little more is pulled out and the
   generative floor opens, as the brush opens the studio on the Afghanistan page.

   vietnamWashi(desk, where, walk) lays it on the desk and returns a function that
   takes it away. where(): the note's box where it first lies {x, y: its centre, w, h}, in px.
   walk(): opens the generative floor.
   ========================================================================= */
const vietnamWashi = (() => {
  const TILES = 'countries/vietnam/images/washi-tiles.jpg', T = 64;   // six tiles of the floor, cut from a still of the sketch in vietnam/; T: one tile, across the tape
  const defs = id => `<defs>
      <filter id="${id}-ink" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
      <filter id="${id}-tooth" filterUnits="userSpaceOnUse" x="-20" y="20" width="540" height="230"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
      <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
      <pattern id="${id}-tiles" patternUnits="userSpaceOnUse" x="0" y="118" width="${T * 6}" height="${T}"><image href="${TILES}" width="${T * 6}" height="${T}" preserveAspectRatio="none"/></pattern>
      <pattern id="${id}-wound" patternUnits="userSpaceOnUse" width="${T * 6}" height="${T}" patternTransform="rotate(90)"><image href="${TILES}" width="${T * 6}" height="${T}" preserveAspectRatio="none"/></pattern>
      <pattern id="${id}-one" patternUnits="userSpaceOnUse" x="176" y="70" width="${T}" height="${T}"><image href="${TILES}" x="${-T * 2}" width="${T * 6}" height="${T}" preserveAspectRatio="none"/></pattern>
      <radialGradient id="${id}-core" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#A37E5C"/><stop offset=".86" stop-color="#C8A57E"/><stop offset="1" stop-color="#8C6648"/></radialGradient>
      <linearGradient id="${id}-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EA" stop-opacity=".22"/><stop offset=".5" stop-color="#FFF8EA" stop-opacity=".08"/><stop offset="1" stop-color="#3D2A22" stop-opacity=".14"/></linearGradient>
    </defs>`;
  // Two small scraps of paper torn off with it, lying half under the tape: a lined scrap with a word
  // in pencil, and a bit of kraft with a torn corner of a tile on it. They are part of the same button.
  const ragged = (pts, k) => pts.map(([x, y], i) => `${(x + Math.sin(i * 7.3 + k) * 1.6).toFixed(1)},${(y + Math.cos(i * 5.1 + k) * 1.6).toFixed(1)}`).join(' ');
  const edge = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
  const scraps = id => {
    const lined = [...edge(8, 66, 112, 58, 10), ...edge(112, 58, 120, 126, 8), ...edge(120, 126, 14, 132, 10), ...edge(14, 132, 8, 66, 8)];
    const kraft = [...edge(150, 54, 238, 62, 9), ...edge(238, 62, 230, 130, 7), ...edge(230, 130, 168, 128, 6), ...edge(168, 128, 146, 100, 4), ...edge(146, 100, 150, 54, 5)];
    return `<g class="scraps">
      <g opacity=".45" filter="url(#${id}-soft)"><polygon points="${ragged(lined, 1)}" transform="translate(3 4)" fill="#1A0D0B"/><polygon points="${ragged(kraft, 2)}" transform="translate(3 4)" fill="#1A0D0B"/></g>
      <g filter="url(#${id}-ink)">
       <polygon points="${ragged(lined, 1)}" fill="#F6F1E6" stroke="#CDBFAA" stroke-width=".8"/>
       <g stroke="#6E8CA5" stroke-width=".7" opacity=".55">${[74, 86, 98, 110, 122].map(y => `<path d="M12 ${y + 1} L116 ${y - 6}"/>`).join('')}</g>
       <path d="M30 60 L33 130" stroke="#BE5A50" stroke-width=".9" opacity=".6"/>
       <text x="40" y="100" transform="rotate(-5 40 100)" font-family="Reenie Beanie, cursive" font-size="17" fill="#3D2A22">the floor,</text>
       <text x="44" y="115" transform="rotate(-5 44 115)" font-family="Reenie Beanie, cursive" font-size="17" fill="#3D2A22">kept.</text>
       <polygon points="${ragged(kraft, 2)}" fill="#CDB08E" stroke="#A88A6A" stroke-width=".8"/>
       <clipPath id="${id}-bit"><polygon points="${ragged(kraft, 2)}"/></clipPath>
       <g clip-path="url(#${id}-bit)"><rect x="176" y="70" width="${T}" height="${T}" fill="url(#${id}-one)" transform="rotate(8 208 102)" opacity=".9"/></g>
      </g>
     </g>`;
  };
  // the strip pulled out (four tiles, or five once pulled more), its end torn in a zigzag, and the roll it comes from
  const tape = (id, more) => {
    const len = (more ? 5 : 4) * T + 10, y0 = 118, y1 = y0 + T;
    let tear = `M${len} ${y0} L4 ${y0}`;
    for (let y = y0, k = 0; y < y1; y += 5.3, k++) tear += ` L${k % 2 ? 0 : 6} ${Math.min(y1, y + 5.3).toFixed(1)}`;
    tear += ` L${len} ${y1} Z`;
    const cx = len + 62, cy = 108;
    return `<svg viewBox="-6 40 480 190" overflow="visible" style="overflow:visible" aria-hidden="true">${defs(id)}
     <defs>
      <filter id="${id}-blur6" filterUnits="userSpaceOnUse" x="${cx - 90}" y="${cy - 80}" width="220" height="210"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="${id}-blur2" filterUnits="userSpaceOnUse" x="-20" y="${y0 - 20}" width="${len + 60}" height="${T + 50}"><feGaussianBlur stdDeviation="2.6"/></filter>
      <radialGradient id="${id}-dome" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="#FFF8EA" stop-opacity=".42"/><stop offset=".45" stop-color="#FFF8EA" stop-opacity="0"/><stop offset="1" stop-color="#2B1B14" stop-opacity=".38"/></radialGradient>
      <radialGradient id="${id}-hole" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#ECE4D6"/><stop offset=".9" stop-color="#B9A688"/><stop offset="1" stop-color="#6E4E3A"/></radialGradient>
      <linearGradient id="${id}-bend" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EA" stop-opacity=".38"/><stop offset=".18" stop-color="#FFF8EA" stop-opacity=".06"/><stop offset=".75" stop-color="#2B1B14" stop-opacity="0"/><stop offset="1" stop-color="#2B1B14" stop-opacity=".26"/></linearGradient>
      <linearGradient id="${id}-lift" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF8EA" stop-opacity=".35"/><stop offset="1" stop-color="#FFF8EA" stop-opacity="0"/></linearGradient>
     </defs>
     <!-- shadows first, soft and whole: the roll stands up off the desk; the strip lies flat but for its torn end, which lifts -->
     <path d="M14 ${y0 + 6} L${len} ${y0 + 4} L${len + 30} ${y1 + 6} L10 ${y1 + 8} Z" fill="#1A0D0B" opacity=".28" filter="url(#${id}-blur2)"/>
     <ellipse cx="${cx + 12}" cy="${cy + 17}" rx="67" ry="63" fill="#1A0D0B" opacity=".4" filter="url(#${id}-blur6)"/>
     <g filter="url(#${id}-tooth)">
      ${scraps(id)}
      <g filter="url(#${id}-ink)">
       <path d="${tear}" fill="url(#${id}-tiles)"/>
       <path d="${tear}" fill="url(#${id}-sheen)"/>
       <path d="${tear}" fill="url(#${id}-bend)"/>
       <path d="M0 ${y0} H34 V${y1} H0Z" fill="url(#${id}-lift)" clip-path="none" opacity=".9"/>
       <path d="M30 ${y0 + 2} Q34 ${(y0 + y1) / 2} 29 ${y1 - 2}" stroke="#2B1B14" stroke-width="1" fill="none" opacity=".22"/>
       ${[0.31, 0.58, 0.83].map((f, i) => `<path d="M${(len * f).toFixed(0)} ${y0 + 2} l${8 + i * 3} ${T - 4}" stroke="#FFF8EA" stroke-width="1.1" opacity=".3"/>`).join('')}
       <path d="M4 ${y0 + .8} H${len}" stroke="#FFF8EA" stroke-width="1.4" opacity=".6"/>
       <g transform="translate(${cx} ${cy})">
        <!-- the roll's side, seen as it stands: a band below the top face, darker -->
        <circle cx="5" cy="9" r="64" fill="url(#${id}-wound)"/>
        <circle cx="5" cy="9" r="64" fill="#2B1B14" opacity=".38"/>
        ${[2, 4, 6, 8].map(o => `<circle cx="${o * .6}" cy="${o * 1.1}" r="64" fill="none" stroke="#2B1B14" stroke-width=".6" opacity=".25"/>`).join('')}
        <circle r="64" fill="url(#${id}-wound)"/>
        <circle r="64" fill="#F4EBDD" opacity=".22"/>
        <circle r="64" fill="url(#${id}-dome)"/>
        <circle r="64" fill="none" stroke="#CDBFAA" stroke-width="1.2"/>
        <circle r="58" fill="none" stroke="#3D2A22" stroke-width=".8" opacity=".25"/><circle r="52" fill="none" stroke="#3D2A22" stroke-width=".8" opacity=".2"/>
        <circle r="47" fill="url(#${id}-core)" stroke="#6E4E3A" stroke-width="1.2"/>
        <circle r="38" fill="url(#${id}-hole)" stroke="#8C6648" stroke-width="1.2"/>
        <path d="M-34 -14 A36 36 0 0 1 14 -35" fill="none" stroke="#5A4030" stroke-width="5" opacity=".28"/>
        <path d="M-60 6 A60 60 0 0 1 -40 -44" fill="none" stroke="#FFFDF7" stroke-width="3" opacity=".75"/>
       </g>
       <path d="M${len - 4} ${y0} C${len + 10} ${y0} ${len + 16} ${y0 + 34} ${len + 2} ${y1 - 12} L${len - 4} ${y1} Z" fill="url(#${id}-tiles)" opacity=".85"/>
       <path d="M${len - 4} ${y0} C${len + 10} ${y0} ${len + 16} ${y0 + 34} ${len + 2} ${y1 - 12} L${len - 4} ${y1} Z" fill="#2B1B14" opacity=".2"/>
      </g>
     </g></svg>`;
  };
  return function lay(desk, where, walk) {
    const tools = document.createElement('div');
    tools.className = 'vn-tools';
    tools.innerHTML = `<button type="button" class="vn-tool vn-washi" aria-label="A roll of washi tape printed with the floor tiles: open From the door to the kitchen">
        <span class="state rolled">${tape('vn-washi0', false)}</span><span class="state pulled">${tape('vn-washi1', true)}</span></button>`;
    desk.append(tools);
    const button = tools.querySelector('button');
    button.onclick = () => { typeof paperSounds !== 'undefined' && paperSounds.variant('washi-tape'); button.classList.add('done'); walk?.(); };   // pulled out a little more (its sound: custom/sounds.js), and the floor opens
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
