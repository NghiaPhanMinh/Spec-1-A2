/* =========================================================================
   VIETNAM: A ROLL OF WASHI TAPE ON THE DESK
   (as the brush and scissors lie on the Afghanistan page and the pencil on the
   America page: inked, grained and shaded the same way; its look is in
   custom/vietnam/pieces.css)

   A roll of stamp tape, a strip of it pulled out, lying at the bottom-right
   corner of "Walk to the kitchen". The stamps are small things of the house:
   the morning tea, a floor tile ("pleasure of ordinary days"), the rice bowl.
   Pressed, a little more is pulled out, and the next stamp shows: the front door.

   vietnamWashi(desk, where) lays it on the desk and returns a function that
   takes it away. where(): the note's box where it first lies {x, y: its centre, w, h}, in px.
   ========================================================================= */
const vietnamWashi = (() => {
  const INK = '#3D2A22';
  const defs = id => `<defs>
      <filter id="${id}-ink" x="-4%" y="-10%" width="108%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
      <filter id="${id}-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
      <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
      <radialGradient id="${id}-core" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#A37E5C"/><stop offset=".86" stop-color="#C8A57E"/><stop offset="1" stop-color="#8C6648"/></radialGradient>
      <mask id="${id}-perf"><rect x="-20" y="-20" width="460" height="240" fill="#fff"/>${holes()}</mask>
    </defs>`;
  // the perforations along both edges of the strip, as on a sheet of stamps
  const holes = () => { let s = ''; for (let x = 4; x < 420; x += 9) s += `<circle cx="${x}" cy="116" r="2.6" fill="#000"/><circle cx="${x}" cy="184" r="2.6" fill="#000"/>`; return s; };
  // one stamp: a coloured panel in a white frame, with its picture and words
  const stamp = (x, colour, art, words) => `<g transform="translate(${x} 0)">
      <rect x="2" y="121" width="74" height="58" fill="${colour}"/>
      ${art}
      ${words}
      <path d="M78 118 V182" stroke="#FFF8EE" stroke-width="2.2" stroke-dasharray="2 2.6"/></g>`;
  const cup = `<g stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M20 150 h30 l-4 16 q-11 5 -22 0 z" fill="#F6F1E6"/><path d="M24 156 q11 4 22 0" fill="none" stroke="#4E6079" stroke-width="1.2"/>
      <ellipse cx="35" cy="150" rx="15" ry="3.2" fill="#B9844F"/><path d="M50 153 q7 1 4 7 q-2 3 -6 2" fill="none"/>
      <path d="M30 144 q-3 -4 0 -8 M38 144 q3 -4 0 -9" fill="none" stroke-width="1"/>
      <path d="M14 168 h44" stroke-width="1.1"/></g>`;
  const tile = `<g stroke="${INK}" stroke-width="1.2" stroke-linejoin="round">
      <rect x="12" y="131" width="30" height="30" fill="#EDE3CF"/>
      <path d="M27 134 q6 6 0 12 q-6 -6 0 -12 M27 158 q6 -6 0 -12 q-6 6 0 12 M15 146 q6 -6 12 0 q-6 6 -12 0 M39 146 q-6 -6 -12 0 q6 6 12 0" fill="#B5574B"/>
      <circle cx="27" cy="146" r="2.6" fill="#5F7550"/>
      <path d="M12 131 l5 5 M42 131 l-5 5 M12 161 l5 -5 M42 161 l-5 -5" fill="none"/></g>`;
  const bowl = `<g stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M16 148 h40 q-2 16 -20 17 q-18 -1 -20 -17 z" fill="#F6F1E6"/><path d="M20 156 q16 5 32 0" fill="none" stroke="#B5574B" stroke-width="1.1"/>
      <path d="M18 148 q4 -9 18 -9 q14 0 18 9" fill="#FFFDF7"/><path d="M28 143 l1 1 M36 141 l1 1 M44 143 l1 1" stroke-width="1.6"/>
      <path d="M44 138 l18 -12 M47 140 l17 -10" stroke="#8C5A3C" stroke-width="1.6"/>
      <path d="M26 165 h20" stroke-width="1.1"/></g>`;
  const door = `<g stroke="${INK}" stroke-width="1.3" stroke-linejoin="round">
      <path d="M18 170 v-36 q0 -8 9 -8 h12 q9 0 9 8 v36" fill="#7C5644"/><path d="M33 128 v42" fill="none"/>
      <circle cx="30" cy="152" r="1.2" fill="#E8D7A9"/><circle cx="36" cy="152" r="1.2" fill="#E8D7A9"/>
      <path d="M10 170 h46" stroke-width="1.6"/><path d="M12 174 h42" stroke="#B5574B" stroke-width="2.4" stroke-dasharray="4 2"/></g>`;
  const write = (x, y, text, size = 7.4, turn = 0) => `<text x="${x}" y="${y}" font-family="Reenie Beanie, cursive" font-size="${size}" fill="${INK}"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ''}>${text}</text>`;
  // the strip that is pulled out (three stamps, or four once pulled), and the roll it comes from
  const tape = (id, more) => {
    const n = more ? 4 : 3, len = n * 80 + 4;
    const stamps = [
      stamp(0, '#C99A92', cup, write(10, 132, 'morning tea', 8.6)),
      stamp(80, '#A8B597', tile, write(60, 128, '— pleasure', 7.6, 90) + write(52, 128, 'of ordinary days.', 7.6, 90)),
      stamp(160, '#D7B57A', bowl, write(40, 176, 'rice at seven', 7.6)),
      more ? stamp(240, '#B98A79', door, write(48, 132, 'the', 8) + write(46, 142, 'front', 8) + write(46, 152, 'door', 8)) : ''].join('');
    return `<svg viewBox="-6 40 480 170" aria-hidden="true">${defs(id)}
     <g filter="url(#${id}-tooth)">
      <g filter="url(#${id}-ink)">
       <g mask="url(#${id}-perf)">
        <rect x="0" y="116" width="${len}" height="68" fill="#FFF8EE" stroke="#CDBFAA" stroke-width=".8"/>
        ${stamps}
       </g>
       <path d="M0 116 l-4 5 l4 4 l-5 6 l5 5 l-4 7 l4 5 l-5 6 l5 5 l-4 6 l4 5 l-5 7 l5 6 Z" fill="#FFF8EE"/>
       <g transform="translate(${len + 62} 108)">
        <circle r="64" fill="#FFF8EE" stroke="#CDBFAA" stroke-width="1"/>
        <circle r="60" fill="none" stroke="#C99A92" stroke-width="9" stroke-dasharray="44 4 40 4 46 4" opacity=".85"/>
        <circle r="52" fill="none" stroke="#A8B597" stroke-width="5" opacity=".6"/>
        <circle r="47" fill="url(#${id}-core)" stroke="#6E4E3A" stroke-width="1.2"/>
        <circle r="38" fill="#ECE4D6" stroke="#8C6648" stroke-width="1.2"/>
        <path d="M-60 6 A60 60 0 0 1 -40 -44" fill="none" stroke="#FFFDF7" stroke-width="3" opacity=".7"/>
       </g>
       <path d="M${len - 4} 116 C${len + 10} 116 ${len + 16} 150 ${len + 2} 172 L${len - 4} 184 Z" fill="#E9DCC8"/>
      </g>
      <g opacity=".45" filter="url(#${id}-soft)"><path d="M6 187 H${len - 6}" stroke="#1A0D0B" stroke-width="3"/><circle cx="${len + 66}" cy="114" r="62" fill="none" stroke="#1A0D0B" stroke-width="3" opacity=".5"/></g>
     </g></svg>`;
  };
  return function lay(desk, where) {
    const tools = document.createElement('div');
    tools.className = 'vn-tools';
    tools.innerHTML = `<button type="button" class="vn-tool vn-washi" aria-label="A roll of washi tape. Pull out a little more">
        <span class="state rolled">${tape('vn-washi0', false)}</span><span class="state pulled">${tape('vn-washi1', true)}</span></button>`;
    desk.append(tools);
    const button = tools.querySelector('button');
    button.onclick = () => button.classList.toggle('done');
    // at the bottom-right corner of the note, the strip running in under it
    const place = () => {
      const b = where?.(); if (!b || !desk.clientWidth) return;
      const W = desk.clientWidth, H = desk.clientHeight;
      button.style.left = ((b.x + b.w * .5 - b.w * .2) / W * 100) + '%';     // the loose end on the note's corner
      button.style.top = ((b.y + b.h * .5 - b.h * .16) / H * 100) + '%';
    };
    place();
    const edge = () => { place(); tools.style.overflowClipMargin = Math.max(0, document.documentElement.clientWidth - desk.getBoundingClientRect().right) + 'px'; };
    edge();
    addEventListener('resize', edge);
    return () => { removeEventListener('resize', edge); tools.remove(); };
  };
})();
