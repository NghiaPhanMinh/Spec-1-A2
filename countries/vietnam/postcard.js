/* =========================================================================
   FROM THE DOOR TO THE KITCHEN  (Vietnam), as a postcard

   Made as Afghanistan's Palimpsest postcard is (countries/afghanistan/paint-it-yourself/studio.js), and dressed by the
   same styles (.paint-studio in style.css): a card that turns over; round the picture a border of this
   country's own, a run of patterned cement floor tiles (gạch bông) composed afresh on every visit; on the
   back a note, the place up the divider, a stamp, To, From and a printed line; a postmark struck when the
   piece is taken, and both faces saved. Beside the card: the title, a few words on the piece, and notes
   in pencil with thin lines pointing to what they are about.

   The picture is the live generative floor (countries/vietnam/kitchen-floor/index.html) running inside the card's window. Back
   only pauses it: the sheet on the desk then shows the card as it was left, and the next press goes on.

   vietnamPostcard(sheet) returns open() and remove(). The shared postmark, rubber stamp and saving helpers
   (postmarkSvg, STAMPER, stampFontFace, svgImage) are studio.js's.
   ========================================================================= */
const VN_PALETTE = { brick: '#823730', plum: '#734358', olive: '#505B3F', gold: '#C3AD5D', cream: '#EFE6D8', rose: '#BE847F', umber: '#472C23', sage: '#9FAE84', paper: '#F2EADC', blush: '#DFC3B8' };

/* ---------- gạch bông: one tile design, from a seed ----------
   A tile is drawn in its own square, from -.5 to .5. Its motifs are four-fold, as cement tiles are, and the
   corners carry quarter-motifs, so tiles laid side by side make a larger figure where four of them meet.
   design(seed) returns the colours and a list of shapes; tileCanvas() and tileSvg() draw the same list. */
function vnRand(seed) { let s = seed >>> 0 || 1; return () => (s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 >>> 0) / 4294967296; }
function vnTileDesign(seed) {
  const r = vnRand(seed), pick = a => a[Math.floor(r() * a.length)], P = VN_PALETTE;
  const grounds = [[P.cream, P.brick, P.olive, P.gold], [P.cream, P.plum, P.sage, P.rose], [P.blush, P.brick, P.olive, P.cream], [P.cream, P.olive, P.brick, P.gold], [P.gold, P.brick, P.umber, P.cream], [P.paper, P.plum, P.brick, P.sage]];
  const [ground, main, second, light] = pick(grounds);
  const shapes = [], n = pick([4, 8, 8, 12]), turn = r() < .5 ? 0 : Math.PI / n;
  // the middle: a flower of n petals, round a disc, sometimes inside a ring or a diamond
  const r1 = .26 + r() * .1, w = .05 + r() * .06;
  if (r() < .45) shapes.push({ k: 'diamond', r: .34 + r() * .06, c: second, a: .9 });
  if (r() < .4) shapes.push({ k: 'ring', x: 0, y: 0, r: r1 + .04, c: main, lw: .018 });
  for (let i = 0; i < n; i++) shapes.push({ k: 'petal', x: 0, y: 0, a: turn + i * 2 * Math.PI / n, r0: .05, r1, w, c: i % 2 && n > 4 ? second : main });
  if (r() < .6) for (let i = 0; i < 4; i++) shapes.push({ k: 'petal', x: 0, y: 0, a: Math.PI / 4 + i * Math.PI / 2, r0: r1 * .55, r1: r1 * 1.25, w: w * .55, c: light === ground ? main : light });
  shapes.push({ k: 'disc', x: 0, y: 0, r: .05 + r() * .03, c: second }, { k: 'disc', x: 0, y: 0, r: .022, c: ground });
  // the corners: quarter flowers, or quarter discs, meeting their neighbours'
  const cornerKind = pick(['flower', 'disc', 'fan']), cr = .14 + r() * .08;
  for (const [cx, cy] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) {
    if (cornerKind === 'disc') { shapes.push({ k: 'disc', x: cx, y: cy, r: cr, c: main }, { k: 'disc', x: cx, y: cy, r: cr * .55, c: light === ground ? second : light }); }
    else if (cornerKind === 'fan') { shapes.push({ k: 'ring', x: cx, y: cy, r: cr, c: second, lw: .02 }, { k: 'ring', x: cx, y: cy, r: cr * .65, c: main, lw: .02 }); }
    else for (let i = 0; i < 8; i++) shapes.push({ k: 'petal', x: cx, y: cy, a: i * Math.PI / 4, r0: .02, r1: cr, w: .04, c: second });
  }
  // the middles of the sides: small half-motifs, so a row of tiles reads as a band
  if (r() < .55) for (const [ex, ey] of [[0, -.5], [.5, 0], [0, .5], [-.5, 0]]) shapes.push({ k: 'disc', x: ex, y: ey, r: .05 + r() * .03, c: main });
  return { ground, line: P.umber, shapes, border: r() < .7 };
}
function vnTileCanvas(c, x, y, sw, sh, d, wear = 0, r = Math.random) {
  c.save(); c.translate(x + sw / 2, y + sh / 2); c.scale(sw, sh);
  c.beginPath(); c.rect(-.5, -.5, 1, 1); c.clip();
  c.fillStyle = d.ground; c.fillRect(-.5, -.5, 1, 1);
  for (const sh of d.shapes) {
    c.fillStyle = sh.c; c.strokeStyle = sh.c; c.globalAlpha = sh.a ?? 1;
    if (sh.k === 'disc') { c.beginPath(); c.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2); c.fill(); }
    else if (sh.k === 'ring') { c.lineWidth = sh.lw; c.beginPath(); c.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2); c.stroke(); }
    else if (sh.k === 'diamond') { c.beginPath(); c.moveTo(0, -sh.r); c.lineTo(sh.r, 0); c.lineTo(0, sh.r); c.lineTo(-sh.r, 0); c.closePath(); c.fill(); }
    else if (sh.k === 'petal') {
      c.save(); c.translate(sh.x, sh.y); c.rotate(sh.a); c.beginPath();
      c.moveTo(0, -sh.r0); c.quadraticCurveTo(sh.w, -(sh.r0 + sh.r1) / 2, 0, -sh.r1); c.quadraticCurveTo(-sh.w, -(sh.r0 + sh.r1) / 2, 0, -sh.r0); c.fill(); c.restore();
    }
  }
  c.globalAlpha = 1;
  if (d.border) { c.strokeStyle = d.line; c.globalAlpha = .55; c.lineWidth = .016; c.strokeRect(-.46, -.46, .92, .92); c.globalAlpha = 1; }
  // cement: a cloudy tone over the colours, worn paler here and there, a fine dark seam at the edge
  for (let i = 0; i < 5 + wear * 10; i++) {
    c.fillStyle = r() < .5 ? `rgba(255,248,236,${.06 + wear * .12 * r()})` : `rgba(43,27,20,${.04 + r() * .05})`;
    c.beginPath(); c.ellipse(r() - .5, r() - .5, .08 + r() * .2, .05 + r() * .14, r() * 3, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(43,27,20,.6)'; c.lineWidth = .02; c.strokeRect(-.5, -.5, 1, 1);
  c.restore();
}
function vnTileSvg(d, id) {
  const f = v => +v.toFixed(3), body = d.shapes.map(sh => {
    const o = sh.a !== undefined && sh.k !== 'petal' ? ` opacity="${sh.a}"` : '';
    if (sh.k === 'disc') return `<circle cx="${f(sh.x)}" cy="${f(sh.y)}" r="${f(sh.r)}" fill="${sh.c}"/>`;
    if (sh.k === 'ring') return `<circle cx="${f(sh.x)}" cy="${f(sh.y)}" r="${f(sh.r)}" fill="none" stroke="${sh.c}" stroke-width="${sh.lw}"/>`;
    if (sh.k === 'diamond') return `<path d="M0 ${-f(sh.r)} L${f(sh.r)} 0 L0 ${f(sh.r)} L${-f(sh.r)} 0Z" fill="${sh.c}"${o}/>`;
    const m = (sh.r0 + sh.r1) / 2;
    return `<path transform="translate(${f(sh.x)} ${f(sh.y)}) rotate(${f(sh.a * 180 / Math.PI)})" d="M0 ${-f(sh.r0)} Q${f(sh.w)} ${-f(m)} 0 ${-f(sh.r1)} Q${-f(sh.w)} ${-f(m)} 0 ${-f(sh.r0)}Z" fill="${sh.c}"/>`;
  }).join('');
  return `<clipPath id="${id}"><rect x="-.5" y="-.5" width="1" height="1"/></clipPath><g id="${id}-t" clip-path="url(#${id})"><rect x="-.5" y="-.5" width="1" height="1" fill="${d.ground}"/>${body}${d.border ? `<rect x="-.46" y="-.46" width=".92" height=".92" fill="none" stroke="${d.line}" stroke-opacity=".55" stroke-width=".016"/>` : ''}<rect x="-.5" y="-.5" width="1" height="1" fill="none" stroke="#2B1B14" stroke-opacity=".6" stroke-width=".02"/></g>`;
}

/* ---------- the border: a run of tiles round the card ----------
   Two designs laid in turn along each side, a third in the corners, with a thin dark rule inside and out,
   as a band of tiles is laid round a floor. compose(seed) chooses them; paint() lays them at any size. */
const VnBorder = {
  compose(seed) { const r = vnRand(seed); return { a: vnTileDesign(1 + Math.floor(r() * 1e9)), b: vnTileDesign(1 + Math.floor(r() * 1e9)), corner: vnTileDesign(1 + Math.floor(r() * 1e9)), seed }; },
  paint(c, W, H, band, d) {
    const r = vnRand(d.seed), sides = [[band, 0, W - 2 * band, true], [band, H - band, W - 2 * band, true], [0, band, H - 2 * band, false], [W - band, band, H - 2 * band, false]];
    sides.forEach(([x0, y0, len, across]) => {
      const n = Math.max(1, Math.round(len / band)), s = len / n;
      for (let i = 0; i < n; i++) {
        if (across) vnTileCanvas(c, x0 + i * s, y0, s, band, i % 2 ? d.b : d.a, r() * .5, r);   // tiles stretched a hair to fit the side exactly
        else vnTileCanvas(c, x0, y0 + i * s, band, s, i % 2 ? d.b : d.a, r() * .5, r);
      }
    });
    [[0, 0], [W - band, 0], [W - band, H - band], [0, H - band]].forEach(([x, y]) => vnTileCanvas(c, x, y, band, band, d.corner, r() * .4, r));
    c.strokeStyle = 'rgba(43,27,20,.7)'; c.lineWidth = Math.max(1, band * .05);
    c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
    c.strokeRect(band, band, W - 2 * band, H - 2 * band);
  }
};

/* ---------- the stamp: a Vietnamese stamp of the same make as Afghanistan's ----------
   Perforated, printed a little unevenly, VIỆT NAM along its foot and a value in đồng. Each new card draws
   one afresh: a scene from four (floor tiles, a tea set on its tray, a lotus pond, a broom and a nón lá by
   the door), in colours of its own, and a value of its own. */
function vnStamp(seed) {
  const r = vnRand(seed), pick = a => a[Math.floor(r() * a.length)], P = VN_PALETTE, id = 'vns' + seed;
  const skies = [[P.gold, '#EFE3C9'], [P.blush, '#F3ECDF'], [P.sage, '#EFE6D6'], ['#D9C38E', P.cream], [P.rose, '#F1E4D8']];
  const [sky0, sky1] = pick(skies), ink = pick([P.brick, P.plum, P.olive]), value = pick(['500đ', '1000đ', '2000đ', '3000đ', '5000đ']);
  const scene = pick(['tiles', 'tea', 'lotus', 'door']);
  let art = '', label = '';
  if (scene === 'tiles') {
    const d = vnTileDesign(1 + Math.floor(r() * 1e9));
    art = `<defs>${vnTileSvg(d, id + 'tile')}</defs>` + [[30, 34], [70, 34], [30, 74], [70, 74]].map(([x, y]) => `<use href="#${id}tile-t" transform="translate(${x} ${y}) scale(40)"/>`).join('');
    label = 'four patterned floor tiles';
  } else if (scene === 'tea') {
    const pot = pick([P.cream, '#E8E0D0']), band = pick([P.plum, P.brick, '#4E6079']);
    art = `<rect x="9" y="9" width="82" height="90" fill="url(#${id}-sky)"/>
      <path d="M9 74 H91 V99 H9Z" fill="${P.umber}" opacity=".85"/><ellipse cx="50" cy="78" rx="38" ry="8" fill="#7A4E36"/><ellipse cx="50" cy="76.5" rx="35" ry="6.5" fill="#94603F"/>
      <path d="M36 74 C30 74 28 52 50 50 C72 52 70 74 64 74Z" fill="${pot}"/><path d="M33 64 C40 67 60 67 67 64" stroke="${band}" stroke-width="2.4" fill="none"/>
      <path d="M66 58 C76 54 78 64 70 66" stroke="${pot}" stroke-width="3" fill="none"/><path d="M34 60 L22 52 L26 50 L37 57Z" fill="${pot}"/>
      <ellipse cx="50" cy="49.5" rx="9" ry="2.6" fill="${pot}"/><circle cx="50" cy="46" r="2.6" fill="${band}"/>
      ${[[22, 78], [78, 78]].map(([x, y]) => `<path d="M${x - 6} ${y - 7} h12 l-1.6 7 q-4.4 2 -8.8 0Z" fill="${pot}"/><path d="M${x - 5} ${y - 4} h10" stroke="${band}" stroke-width="1.2"/>`).join('')}
      <path d="M46 42 q-3 -5 0 -10 M54 42 q3 -5 0 -11" stroke="#FFF8EE" stroke-width="1.1" fill="none" opacity=".8"/>`;
    label = 'a tea set on its tray';
  } else if (scene === 'lotus') {
    const petal = pick([P.rose, '#D9A0A6', P.blush]);
    art = `<rect x="9" y="9" width="82" height="90" fill="url(#${id}-sky)"/>
      <path d="M9 66 C30 62 70 70 91 64 V99 H9Z" fill="#8FA39A"/><path d="M14 80 h22 M50 86 h30 M20 92 h18" stroke="#EFE6D8" stroke-width=".9" opacity=".7"/>
      ${[[24, 76, 11], [76, 82, 9], [60, 70, 7]].map(([x, y, s]) => `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * .35}" fill="${P.olive}"/>`).join('')}
      <path d="M48 76 C47 66 49 56 50 48" stroke="${P.olive}" stroke-width="1.6" fill="none"/>
      ${[-48, -24, 0, 24, 48].map(a => `<path transform="translate(50 46) rotate(${a})" d="M0 0 C6 -6 5 -16 0 -20 C-5 -16 -6 -6 0 0Z" fill="${petal}" stroke="${P.plum}" stroke-width=".5"/>`).join('')}
      <path d="M30 70 C29 62 31 58 32 52" stroke="${P.olive}" stroke-width="1.2" fill="none"/><ellipse cx="32" cy="50" rx="3.2" ry="5" fill="${petal}"/>`;
    label = 'a lotus in its pond';
  } else {
    const wall = pick(['#E3CFA6', '#D8BFA0', '#E8D8BC']), floor = vnTileDesign(1 + Math.floor(r() * 1e9));
    art = `<defs>${vnTileSvg(floor, id + 'fl')}</defs><rect x="9" y="9" width="82" height="90" fill="${wall}"/>
      <path d="M58 16 h26 v58 h-26Z" fill="#7C5644"/><path d="M71 16 v58" stroke="#4A3024" stroke-width="1"/><circle cx="68" cy="46" r="1" fill="${P.gold}"/><circle cx="74" cy="46" r="1" fill="${P.gold}"/>
      ${[17, 33, 49, 65, 81].map(x => `<use href="#${id}fl-t" transform="translate(${x} 86) scale(16 26)"/>`).join('')}
      <path d="M27 74 L40 34" stroke="#8C6A44" stroke-width="2"/><path d="M22 74 C24 66 30 64 31 62 L36 64 C35 68 32 72 32 76Z" fill="#C8A56A"/><path d="M24 74 l3 -10 M28 75 l2 -10 M31 75 l2 -11" stroke="#8C6A44" stroke-width=".7"/>
      <path d="M38 30 L50 16 L62 30Z" fill="#D9C08A" stroke="#8C6A44" stroke-width=".8" transform="translate(-4 2)"/><path d="M36 32 h20" stroke="#8C6A44" stroke-width=".8"/>`;
    label = 'a broom and a nón lá by the door';
  }
  const holes = [];
  for (let k = 0; k <= 12; k++) holes.push([k * 100 / 12, 0], [k * 100 / 12, 124]);
  for (let k = 1; k < 15; k++) holes.push([0, k * 124 / 15], [100, k * 124 / 15]);
  return `<svg class="vn-post-stamp" viewBox="0 0 100 124" role="img" aria-label="A postage stamp of Viet Nam: ${label}">
    <defs>
      <mask id="${id}-edge"><rect width="100" height="124" fill="#fff"/>${holes.map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.1"/>`).join('')}</mask>
      <clipPath id="${id}-panel"><rect x="9" y="9" width="82" height="90"/></clipPath>
      <pattern id="${id}-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 .6 H2.2" stroke="#472C23" stroke-width=".32"/></pattern>
      <filter id="${id}-print" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="${seed % 97}" result="wobble"/>
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="drawn"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.1 .55" numOctaves="2" seed="9" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.8 0 0 0 1.9" result="tooth"/>
        <feComposite in="drawn" in2="tooth" operator="in"/>
      </filter>
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky0}"/><stop offset="1" stop-color="${sky1}"/></linearGradient>
    </defs>
    <g mask="url(#${id}-edge)">
      <rect width="100" height="124" fill="#F3ECDF"/>
      <g filter="url(#${id}-print)">
        <g clip-path="url(#${id}-panel)">${art}</g>
        <rect x="9" y="9" width="82" height="90" fill="url(#${id}-hatch)" opacity=".14"/>
        <rect x="9" y="9" width="82" height="106" fill="none" stroke="${ink}" stroke-width=".9"/>
      </g>
      <text x="50" y="110.6" text-anchor="middle" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="10" letter-spacing="1.6" fill="${ink}">VIỆT NAM</text>
      <rect x="11" y="11" width="${value.length * 5.6 + 4}" height="12" fill="#F3ECDF" opacity=".85"/>
      <text x="13" y="20.6" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="10" fill="#472C23">${value}</text>
    </g></svg>`;
}

/* ---------- the words ---------- */
const VN_CARD = {
  title: 'From the door to the kitchen',
  theme: 'The work under our feet', mood: 'every day, in every house',
  tale: 'Walk in from the door and the tiles are perfect: this is the floor guests see. Further in, towards the kitchen, ' +
    'they crack, wear thin and are painted over, as housework wears on the women who do it, unpaid and unthanked. ' +
    'A clean floor is only noticed when it is not. In Viet Nam women give about three hours a day to this work, ' +
    'nearly twice what men give. Every tile here is someone\u2019s labour, holding up what can be seen.',
  hint: 'Drag across the floor to scrub it clean. Stop, and the grime comes back.',
  note: 'Write a few lines to someone whose work keeps a home going, and who has never been thanked for it\u2026',
  place: 'A tube house in Viet Nam \u00b7 from the door to the kitchen',
  cta: 'Carry what was carried for you.',
  spread: 'Take a piece of this floor and write on it to someone whose work keeps your home going: a mother, a grandmother, ' +
    'a sister, yourself. Say what you have seen and never said. The work no one sees is the easiest to leave unshared; ' +
    'naming it is where sharing begins.',
  // the notes, each at a place in the picture (as fractions of it): the door is on the left, the kitchen on the right
  notes: [
    { at: [.1, .42], text: 'The door: tiles kept perfect for guests.' },
    { at: [.47, .22], text: 'Cracks no one counts.' },
    { at: [.86, .5], text: 'The kitchen: work painted over.' },
    { at: [.6, .84], text: 'A day, patched together.' }
  ]
};

// Where each note points depends on the house: the door-to-kitchen floor, the corridor, or the stove.
// The sketch's canvas is 1920 x 1080; a house gives its corridor's centre and angle, and its stove's corner.
function houseNotes(h) {
  const W = 1920, H = 1080, at = (x, y) => [Math.min(.94, Math.max(.06, x / W)), Math.min(.92, Math.max(.08, y / H))];
  if (h.comp === 'corridor') {
    const along = t => at(h.cx + Math.cos(h.ang) * W * t, h.cy + Math.sin(h.ang) * W * t);
    const off = (t, d) => at(h.cx + Math.cos(h.ang) * W * t - Math.sin(h.ang) * d, h.cy + Math.sin(h.ang) * W * t + Math.cos(h.ang) * d);
    return [
      { at: along(-.36), text: 'The door end: laid neat for guests.' },
      { at: along(.02), text: 'One narrow path, walked every day.' },
      { at: off(-.1, -(h.bandW || 520) / 2 - 170), text: 'The dark either side: the house no one shows.' },
      { at: along(.4), text: 'The kitchen end: tiles missing, pieces thrown off.' }
    ];
  }
  if (h.comp === 'stove') {
    const ring = (r, a) => at(h.sx + Math.cos(a) * r, h.sy + Math.sin(a) * r);
    return [
      { at: ring(150, -2.4), text: 'The stove: soot where the day is cooked.' },
      { at: ring(560, -2.5), text: 'Round and round the same work.' },
      { at: ring(1250, -2.75), text: 'Far from the fire, the pattern holds.' },
      { at: ring(420, -1.75), text: 'Scrubbed bare, patched, scrubbed again.' }
    ];
  }
  return VN_CARD.notes;
}

function vietnamPostcard(sheet, asset) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio paint-studio vn-studio';
  dialog.setAttribute('aria-label', VN_CARD.title);
  dialog.innerHTML = `
    <div class="stage">
      <div class="postcard">
        <div class="card">
          <div class="face front" role="button" tabindex="0" aria-label="Turn the postcard over"><canvas class="pc-border" aria-hidden="true"></canvas><div class="canvas"></div></div>
          <div class="face back" inert>
            <canvas class="pc-border" aria-hidden="true"></canvas>
            <p class="pc-head" aria-hidden="true">Post card</p>
            <textarea class="pc-message" aria-label="Your note" maxlength="600" placeholder="${VN_CARD.note}"></textarea>
            <p class="pc-place" aria-hidden="true">${VN_CARD.place}</p>
            <div class="pc-address">
              <div class="pc-stamp"></div>
              <label class="pc-line pc-to"><span>To</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="someone close"></label>
              <label class="pc-line pc-from"><span>From</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="your name"></label>
              <p class="pc-cta">${VN_CARD.cta.replace('\n', '<br>')}</p>
            </div>
          </div>
        </div>
      </div>
      <div class="pc-notes" aria-hidden="true"><svg class="pc-leads"></svg></div>
      <ol class="pc-key" aria-label="Notes on this picture"></ol>
    </div>
    <div class="caption">
      <h2>${VN_CARD.title}</h2>
      <p class="which" aria-live="polite"></p>
      <div class="pc-story">
        <p class="pc-theme">${VN_CARD.theme}<i>${VN_CARD.mood}</i></p>
        <p class="pc-tale">${VN_CARD.tale}</p>
        <button class="pc-turn" type="button" data-stroke>Turn it over and spread your word</button>
      </div>
      <div class="pc-word" hidden><p class="pc-theme">Spread your word</p><p class="pc-tale">${VN_CARD.spread}</p></div>
      <div class="tools">
        <button class="new" data-stroke>Take new one</button>
        <button class="take" data-stroke>Take the piece</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  document.body.append(dialog);

  const find = s => dialog.querySelector(s);
  const postcard = find('.postcard'), front = find('.front'), back = find('.back'), holder = find('.canvas');
  const story = find('.pc-story'), word = find('.pc-word'), take = find('.take'), make = find('.new'), which = find('.which'), printed = find('.pc-place');
  const stage = find('.stage'), notesLayer = find('.pc-notes'), leads = find('.pc-leads'), key = find('.pc-key');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const fresh = () => 1 + Math.floor(Math.random() * 1e9);
  let flipped = false, busy = false, stamping = false, strikes = 0, design = VnBorder.compose(fresh()), frame = null, watch = 0;
  let notes = VN_CARD.notes, notesFor = 'full';

  // ---------- the tile border ----------
  const bandFor = w => Math.round(Math.max(18, Math.min(44, w * .042)));
  function lay() {
    const w = front.offsetWidth, band = bandFor(w), dpr = Math.min(2, devicePixelRatio || 1);
    if (!w) return;
    postcard.style.setProperty('--band', band + 'px');
    dialog.querySelectorAll('.pc-border').forEach(c => {
      const face = c.parentElement, W = face.offsetWidth, H = face.offsetHeight;
      if (!W || !H) return;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      VnBorder.paint(x, W, H, band, design);
    });
    const mark = back.querySelector('.pc-postmark');     // a postmark already struck stays on its stamp as the card resizes
    if (mark && !stamping) { const at = strikePlace(); Object.assign(mark.style, { left: at.left + 'px', top: at.top + 'px', width: at.width + 'px' }); }
  }
  let laying = 0;
  new ResizeObserver(() => { cancelAnimationFrame(laying); laying = requestAnimationFrame(lay); }).observe(front);
  // a new card: its own stamp and its own run of tiles
  function restamp() {
    find('.pc-stamp').innerHTML = vnStamp(fresh());
    design = VnBorder.compose(fresh());
    back.querySelectorAll('.pc-postmark').forEach(m => m.remove());
    lay();
  }
  restamp();

  // ---------- the floor, running in the card's window ----------
  const floor = () => frame?.contentWindow;
  const run = code => { try { return floor()?.eval(code); } catch { return undefined; } };
  // The sketch, left to itself, lays a new floor when one has finished; here a floor stays until
  // "Take new one" is pressed. Its timeline is given no end, each time a floor is laid.
  const hold = () => run(`if (typeof swapIn === 'function' && !swapIn.held) {
      const put = swapIn;
      swapIn = function () { const out = put.apply(this, arguments); if (typeof scene !== 'undefined' && scene && scene.timeline) scene.timeline.end = Infinity; return out; };
      swapIn.held = true;
    }
    if (typeof scene !== 'undefined' && scene && scene.timeline) scene.timeline.end = Infinity;`);
  const HOUSE_WORDS = { full: 'the whole floor', corridor: 'the corridor', stove: 'by the stove', morning: 'morning', evening: 'evening', night: 'night', scrub: 'scrubbed', repair: 'patched' };
  function say() {                                       // which palette and which house this floor is
    hold();
    const name = run('typeof COLOUR_VERSIONS !== "undefined" && paletteNow ? COLOUR_VERSIONS[paletteNow].name : ""');
    const h = run('(() => { const o = (typeof build !== "undefined" && build && build.sc.house) || (typeof scene !== "undefined" && scene && scene.house); return o ? { comp: o.comp, light: o.light, wear: o.wear.slice(), cx: o.cx, cy: o.cy, ang: o.ang, sx: o.sx, sy: o.sy, bandW: o.bandW } : null; })()');
    const house = h ? [HOUSE_WORDS[h.comp], HOUSE_WORDS[h.light] + ' light', h.wear.map(w => HOUSE_WORDS[w]).join(' and ')].join(', ') : '';
    which.textContent = name ? 'In ' + name.replace(/&/g, 'and').toLowerCase() : 'The floor is being laid\u2026';
    if (name && house) { const small = document.createElement('span'); small.className = 'pc-house'; small.textContent = house; which.append(small); }
    if (h) {                                             // the notes follow the kind of house on the card
      const k = [h.comp, h.cx, h.cy, h.ang, h.sx, h.sy].map(v => typeof v === 'number' ? v.toFixed(3) : v).join();
      if (k !== notesFor) { notesFor = k; notes = houseNotes(h); placeNotes(true); }
    }
  }
  function start() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.src = asset.live; frame.title = VN_CARD.title; frame.tabIndex = -1;
    frame.onload = hold;
    holder.append(frame);
  }

  // ---------- turning the card ----------
  function flip(over = !flipped) {
    if (over === flipped || stamping) return;
    flipped = over;
    postcard.classList.toggle('flipped', over);
    back.inert = !over; front.inert = over;
    word.hidden = !over; story.hidden = over;
    dialog.classList.toggle('writing', over);
    if (!still.matches) postcard.animate([{ transform: 'none' }, { transform: 'translateY(-1.2%) scale(1.035)', offset: .45 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
    if (over) placeNotes(); else setTimeout(placeNotes, still.matches ? 0 : 900);
  }

  // ---------- notes pointing into the picture: as in studio.js; the places are fractions of the picture ----------
  function onStage([u, v]) {
    const h = holder.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return [h.left - s.left + u * h.width, h.top - s.top + v * h.height];
  }
  function placeNotes(isNew = false) {
    notesLayer.querySelectorAll('.pc-note, .pc-mark, .pc-scrub').forEach(n => n.remove());
    leads.replaceChildren(); key.replaceChildren();
    notesLayer.classList.toggle('fresh', isNew === true && !still.matches);
    if (!notes.length || flipped || !dialog.open) return;
    const S = stage.getBoundingClientRect(), C = front.getBoundingClientRect();
    const card = { l: C.left - S.left, t: C.top - S.top, r: C.right - S.left, b: C.bottom - S.top };
    const room = { left: card.l, right: S.width - card.r, top: card.t, bottom: S.height - card.b };
    const targets = notes.map(n => onStage(n.at));
    leads.setAttribute('viewBox', `0 0 ${S.width} ${S.height}`);
    const wide = room.top >= 48 && room.bottom >= 48 && S.width >= 620;
    if (!wide) {                                         // numbers on the picture, the notes under the card
      notes.forEach((n, i) => {
        const m = document.createElement('span');
        m.className = 'pc-mark'; m.textContent = i + 1;
        Object.assign(m.style, { left: targets[i][0] + 'px', top: targets[i][1] + 'px' });
        notesLayer.append(m);
        const li = document.createElement('li'); li.textContent = n.text; key.append(li);
      });
      const tip = document.createElement('li'); tip.className = 'pc-scrub'; tip.textContent = VN_CARD.hint; key.append(tip);   // how to scrub, under the notes
      return;
    }
    const gap = Math.max(10, S.width * .012), width = Math.min(250, Math.max(150, S.width * .2));
    const sides = { top: [], bottom: [], left: [], right: [] };
    notes.forEach((n, i) => {
      const [x, y] = targets[i];
      const near = [['top', y - card.t], ['bottom', card.b - y], ['left', (x - card.l) * 1.6], ['right', (card.r - x) * 1.6]]
        .filter(([side]) => side === 'top' || side === 'bottom' ? room[side] >= 48 : room[side] >= 120)
        .sort((a, b) => a[1] + sides[a[0]].length * S.width * .3 - (b[1] + sides[b[0]].length * S.width * .3));
      sides[near[0][0]].push(i);
    });
    const boxes = [];
    for (const [side, list] of Object.entries(sides)) {
      const across = side === 'top' || side === 'bottom';
      list.sort((a, b) => targets[a][across ? 0 : 1] - targets[b][across ? 0 : 1]);
      let reach = -Infinity;
      for (const i of list) {
        const el = document.createElement('p');
        el.className = 'pc-note ' + side; el.textContent = notes[i].text;
        const w = across ? width : Math.min(width, room[side] - gap * 1.5);
        el.style.width = w + 'px';
        notesLayer.append(el);
        const h = el.offsetHeight, [tx, ty] = targets[i];
        let x, y;
        if (across) {
          x = Math.max(reach + gap * 2, Math.min(S.width - w, Math.max(0, tx - w / 2)));
          y = side === 'top' ? Math.max(0, card.t - gap - h) : card.b + gap;
          reach = x + w;
        } else {
          y = Math.max(reach + gap, Math.min(S.height - h, Math.max(0, ty - h / 2)));
          x = side === 'left' ? card.l - gap - w : card.r + gap;
          reach = y + h;
        }
        Object.assign(el.style, { left: x + 'px', top: y + 'px' });
        boxes.push({ i, side, x, y, w, h });
      }
    }
    // how to scrub: under the card, below any notes there
    const tip = document.createElement('p');
    tip.className = 'pc-scrub'; tip.textContent = VN_CARD.hint;
    notesLayer.append(tip);
    const under = boxes.filter(b => b.side === 'bottom').reduce((m, b) => Math.max(m, b.y + b.h), card.b);
    tip.style.width = Math.min(card.r - card.l, 520) + 'px';
    Object.assign(tip.style, { left: ((card.l + card.r) / 2 - tip.offsetWidth / 2) + 'px', top: Math.min(S.height - tip.offsetHeight - 4, Math.max(under + gap * 2.6, S.height - tip.offsetHeight - 14)) + 'px' });
    const ns = 'http://www.w3.org/2000/svg';
    for (const { i, side, x, y, w, h } of boxes) {
      const [tx, ty] = targets[i];
      const from = side === 'top' ? [Math.max(x + 10, Math.min(x + w - 10, tx)), y + h + 3]
        : side === 'bottom' ? [Math.max(x + 10, Math.min(x + w - 10, tx)), y - 3]
        : side === 'left' ? [x + w + 3, Math.max(y + 8, Math.min(y + h - 8, ty))] : [x - 3, Math.max(y + 8, Math.min(y + h - 8, ty))];
      const dx = tx - from[0], dy = ty - from[1], len = Math.hypot(dx, dy) || 1, bend = Math.min(26, len * .12) * (i % 2 ? 1 : -1);
      const cx = (from[0] + tx) / 2 - dy / len * bend, cy = (from[1] + ty) / 2 + dx / len * bend;
      const end = Math.atan2(ty - cy, tx - cx), a = 7;
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', `M${from[0].toFixed(1)} ${from[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}` +
        ` M${(tx - a * Math.cos(end - .45)).toFixed(1)} ${(ty - a * Math.sin(end - .45)).toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(tx - a * Math.cos(end + .45)).toFixed(1)} ${(ty - a * Math.sin(end + .45)).toFixed(1)}`);
      path.style.setProperty('--len', Math.ceil(len * 1.2 + 20));
      leads.append(path);
    }
  }
  let placing = 0;
  new ResizeObserver(() => { cancelAnimationFrame(placing); placing = requestAnimationFrame(() => placeNotes()); }).observe(stage);

  front.onclick = () => flip(true);
  front.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(true); } };
  back.onclick = e => { if (!e.target.closest('input, textarea, label')) flip(false); };
  find('.pc-turn').onclick = () => flip(true);

  // ---------- from here to setBusy: as in studio.js (postmark, both faces saved); only what is Vietnam's differs ----------
  const postmark = n => postmarkSvg(n).replace('>KABUL<', '>H\u00c0 N\u1ed8I<').replace('>AFGHANISTAN<', '>VI\u1ec6T NAM<');
  function strikePlace() {
    const s = find('.pc-stamp'), w = s.offsetWidth * 1.02 * 300 / 156;
    return { left: s.offsetLeft - w * .3, top: s.offsetTop + s.offsetHeight * .62 - w * .3, width: w };
  }
  async function strike() {
    back.querySelectorAll('.pc-postmark').forEach(m => m.remove());
    const at = strikePlace(), turn = -8 - Math.random() * 10;
    const mark = document.createElement('div');
    mark.className = 'pc-postmark'; mark.innerHTML = postmark(++strikes);
    Object.assign(mark.style, { left: at.left + 'px', top: at.top + 'px', width: at.width + 'px', rotate: turn + 'deg' });
    back.append(mark);
    if (still.matches) return;
    const tool = document.createElement('div'), size = at.width * 156 / 300 * 1.24;
    const cx = at.left + at.width * .3, cy = at.top + at.width * .3;
    tool.className = 'pc-stamper'; tool.innerHTML = STAMPER;
    Object.assign(tool.style, { left: cx - size / 2 + 'px', top: cy - size * .47 + 'px', width: size + 'px' });
    back.append(tool);
    const T = 1250, ease = 'cubic-bezier(.5,0,.75,0)';
    const fall = tool.animate([
      { transform: `translate(18%,-150%) scale(1.45) rotate(${turn - 16}deg)`, opacity: 0, easing: ease },
      { transform: `translate(8%,-70%) scale(1.25) rotate(${turn - 9}deg)`, opacity: 1, offset: .22, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: `translate(0,0) scale(1) rotate(${turn - 4}deg)`, opacity: 1, offset: .42 },
      { transform: `translate(0,1%) scale(1.04,.9) rotate(${turn - 4}deg)`, opacity: 1, offset: .48 },
      { transform: `translate(0,0) scale(.98) rotate(${turn - 4}deg)`, opacity: 1, offset: .6, easing: 'cubic-bezier(.2,.6,.3,1)' },
      { transform: `translate(-10%,-140%) scale(1.4) rotate(${turn + 4}deg)`, opacity: 0 }
    ], { duration: T, fill: 'forwards' });
    const ink = mark.animate([
      { opacity: 0, transform: 'scale(1.06)', filter: 'blur(1.2px)' },
      { opacity: 0, transform: 'scale(1.06)', filter: 'blur(1.2px)', offset: .45 },
      { opacity: .95, transform: 'scale(1.01)', filter: 'blur(.5px)', offset: .5 },
      { opacity: .9, transform: 'scale(1)', filter: 'blur(0)', offset: .7 },
      { opacity: .9, transform: 'scale(1)', filter: 'blur(0)' }
    ], { duration: T, fill: 'forwards' });
    const bump = postcard.animate([{ translate: '0 0' }, { translate: '0 0', offset: .42 }, { translate: '0 .35%', offset: .48 }, { translate: '0 0', offset: .62 }, { translate: '0 0' }], { duration: T });
    await Promise.all([fall.finished, ink.finished, bump.finished].map(a => a.catch(() => {})));
    tool.remove();
    ink.commitStyles?.(); ink.cancel();
  }
  // the floor as it stands now: the sketch's own canvas
  function snapshot() { return floor()?.document?.querySelector('canvas') || null; }
  async function paper(x, W, H) {
    x.fillStyle = '#F2EADC'; x.fillRect(0, 0, W, H);
    const grain = getComputedStyle(document.documentElement).getPropertyValue('--grain').trim().match(/url\("?(.*?)"?\)$/s)?.[1];
    if (grain) {
      const g = await new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = grain.replace(/\\"/g, '"'); });
      if (g) { x.fillStyle = x.createPattern(g, 'repeat'); x.fillRect(0, 0, W, H); }
    }
    VnBorder.paint(x, W, H, bandFor(front.offsetWidth), design);
  }
  async function picture() {
    const [face, rear] = await Promise.all([frontPicture(), backPicture()]);
    const across = rear.height > rear.width, gap = Math.round(rear.width * (across ? .06 : .04)), pad = gap;
    const c = document.createElement('canvas');
    c.width = across ? face.width + rear.width + gap + pad * 2 : Math.max(face.width, rear.width) + pad * 2;
    c.height = across ? Math.max(face.height, rear.height) + pad * 2 : face.height + rear.height + gap + pad * 2;
    const x = c.getContext('2d');
    x.fillStyle = '#E4DACB'; x.fillRect(0, 0, c.width, c.height);
    const put = (img, l, t) => { x.save(); x.shadowColor = 'rgba(26,13,11,.28)'; x.shadowBlur = gap * .35; x.shadowOffsetY = gap * .12; x.drawImage(img, l, t); x.restore(); };
    put(face, pad, pad);
    if (across) put(rear, pad + face.width + gap, pad); else put(rear, pad, pad + face.height + gap);
    return new Promise(done => c.toBlob(done, 'image/png'));
  }
  async function frontPicture() {
    const W = front.offsetWidth, H = front.offsetHeight, S = 2400 / W;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
    const x = canvas.getContext('2d');
    x.scale(S, S);
    await paper(x, W, H);
    const shot = snapshot();
    let l = 0, t = 0, e = holder; while (e && e !== front) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; }
    const w = holder.offsetWidth, h = holder.offsetHeight;
    x.fillStyle = '#E8DCC8'; x.fillRect(l, t, w, h);
    if (shot) { const k = Math.max(w / shot.width, h / shot.height); x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.drawImage(shot, l + (w - shot.width * k) / 2, t + (h - shot.height * k) / 2, shot.width * k, shot.height * k); x.restore(); }
    return canvas;
  }
  async function backPicture() {
    await document.fonts.ready;
    const W = back.offsetWidth, H = back.offsetHeight, S = 2400 / W;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
    const x = canvas.getContext('2d');
    x.scale(S, S);
    await paper(x, W, H);
    const box = el => { let l = 0, t = 0, e = el; while (e && e !== back) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; } return { l, t, w: el.offsetWidth, h: el.offsetHeight }; };
    const px = v => parseFloat(v) || 0;
    function lines(el, text, { wrap = true, maxLines = Infinity } = {}) {
      const st = getComputedStyle(el), b = box(el);
      const size = px(st.fontSize), lh = st.lineHeight === 'normal' ? size * 1.2 : px(st.lineHeight);
      x.save();
      x.font = `${st.fontStyle} ${st.fontWeight} ${size}px ${st.fontFamily}`;
      x.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing;
      x.fillStyle = st.color; x.globalAlpha *= px(st.opacity) || 1;
      if (st.textTransform === 'uppercase') text = text.toUpperCase();
      const left = b.l + px(st.paddingLeft), width = b.w - px(st.paddingLeft) - px(st.paddingRight);
      const out = [];
      text.split('\n').forEach(par => {
        if (!wrap) return out.push(par);
        let line = '';
        par.split(/(\s+)/).forEach(wd => {
          const next = line + wd;
          if (line && x.measureText(next.trimEnd()).width > width) { out.push(line.trimEnd()); line = wd.trimStart(); } else line = next;
        });
        out.push(line.trimEnd());
      });
      const m = x.measureText('Hg'), asc = m.fontBoundingBoxAscent ?? size * .8, desc = m.fontBoundingBoxDescent ?? size * .2;
      const align = st.textAlign === 'end' || st.textAlign === 'right' ? 'right' : st.textAlign === 'center' ? 'center' : 'left';
      x.textAlign = align; x.textBaseline = 'alphabetic';
      const ax = align === 'right' ? left + width : align === 'center' ? left + width / 2 : left;
      out.slice(0, maxLines).forEach((ln, i) => x.fillText(ln, ax, b.t + px(st.paddingTop) + i * lh + (lh - asc - desc) / 2 + asc));
      x.restore();
    }
    lines(find('.pc-head'), 'Post card');
    const note = find('.pc-message'), noteStyle = getComputedStyle(note);
    lines(note, note.value, { maxLines: Math.floor((note.clientHeight - px(noteStyle.paddingTop)) / (px(noteStyle.lineHeight) || 30)) });
    const ps = getComputedStyle(printed), pb = box(printed);
    x.save(); x.strokeStyle = 'rgba(71,44,35,.55)'; x.lineWidth = 1;
    if (ps.writingMode.startsWith('vertical')) {
      x.beginPath(); x.moveTo(pb.l + .5, pb.t); x.lineTo(pb.l + .5, pb.t + pb.h); x.stroke();
      x.font = `${ps.fontStyle} ${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`; x.letterSpacing = ps.letterSpacing;
      x.fillStyle = ps.color; x.globalAlpha = px(ps.opacity) || 1; x.textAlign = 'right'; x.textBaseline = 'middle';
      x.translate(pb.l + px(ps.paddingLeft) + (pb.w - px(ps.paddingLeft)) / 2, pb.t); x.rotate(-Math.PI / 2);
      x.fillText(printed.textContent, 0, 0);
      x.restore();
    } else {
      x.beginPath(); x.moveTo(pb.l, pb.t + .5); x.lineTo(pb.l + pb.w, pb.t + .5); x.stroke(); x.restore();
      lines(printed, printed.textContent);
    }
    dialog.querySelectorAll('.pc-line').forEach(label => {
      const b = box(label);
      x.save(); x.strokeStyle = 'rgba(71,44,35,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(b.l, b.t + b.h - .5); x.lineTo(b.l + b.w, b.t + b.h - .5); x.stroke(); x.restore();
      const span = label.querySelector('span'), input = label.querySelector('input');
      lines(span, span.textContent, { wrap: false });
      if (input.value) lines(input, input.value, { wrap: false });
    });
    lines(find('.pc-cta'), VN_CARD.cta, { wrap: false });
    const css = await stampFontFace();
    const draw = async (el, svg, shadow) => {
      const b = box(el), st = getComputedStyle(el), turn = px(st.rotate) * Math.PI / 180;
      const h = svg.offsetHeight || b.h, img = await svgImage(svg.outerHTML, Math.round(b.w * S), Math.round(h * S), css);
      x.save();
      x.translate(b.l + b.w / 2, b.t + h / 2); x.rotate(turn);
      if (shadow) { x.shadowColor = 'rgba(26,13,11,.35)'; x.shadowBlur = S; x.shadowOffsetY = S; }
      x.globalAlpha = px(st.opacity) || 1;
      if (!shadow) x.globalCompositeOperation = 'multiply';
      x.drawImage(img, -b.w / 2, -h / 2, b.w, h);
      x.restore();
    };
    const stamp = find('.pc-stamp');
    await draw(stamp, stamp.querySelector('svg'), true);
    const mark = back.querySelector('.pc-postmark');
    if (mark) await draw(mark, mark.querySelector('svg'), false);
    return canvas;
  }
  async function takePiece() {
    if (busy || stamping || !frame) return;
    setBusy(true);
    const label = 'Take the piece', sayTake = t => { take.textContent = t; };
    try {
      if (!flipped) { flip(true); await wait(still.matches ? 0 : 950); }
      stamping = true; postcard.classList.add('stamping');
      sayTake('Stamping\u2026');
      await strike();
      sayTake('Saving\u2026');
      const blob = await picture();
      if (!blob) throw new Error('no picture');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'From the door to the kitchen.png';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      sayTake('Taken');
    } catch (e) { console.error(e); sayTake('Could not save'); }
    stamping = false; postcard.classList.remove('stamping');
    setBusy(false);
    setTimeout(() => { if (!busy) sayTake(label); }, 2200);
  }
  function setBusy(on) { busy = on; make.disabled = take.disabled = on; }

  // ---------- on the desk: the card as it was left, its border and the floor in its window ----------
  const grain = new Image();
  grain.src = (getComputedStyle(document.documentElement).getPropertyValue('--grain').trim().match(/url\("?(.*?)"?\)$/s)?.[1] || '').replace(/\\"/g, '"');
  function pin(still) {
    const shot = still || snapshot();
    if (!shot) return;
    const W = 1200, H = Math.round(W * (sheet.offsetHeight / sheet.offsetWidth || 1 / 1.6)), band = Math.round(W * .042), edge = band + Math.round(W * .015);
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W; c.height = H;
    x.fillStyle = '#F2EADC'; x.fillRect(0, 0, W, H);
    if (grain.complete && grain.naturalWidth) { x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, W, H); }
    VnBorder.paint(x, W, H, band, design);
    const w = W - edge * 2, h = H - edge * 2, k = Math.max(w / shot.width, h / shot.height);
    x.save(); x.beginPath(); x.rect(edge, edge, w, h); x.clip();
    x.drawImage(shot, edge + (w - shot.width * k) / 2, edge + (h - shot.height * k) / 2, shot.width * k, shot.height * k);
    x.restore();
    let img = sheet.querySelector('img.painted');
    if (!img) {
      img = new Image();
      img.className = 'painted'; img.alt = ''; img.draggable = false;
      sheet.prepend(img);
      sheet.classList.add('has-painting');
    }
    try { img.src = c.toDataURL('image/jpeg', .9); } catch { /* the floor could not be read */ }
  }

  function fade(el, from, to, duration, pseudoElement) {
    if (still.matches) return Promise.resolve();
    const a = el.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease-in-out', fill: 'forwards', pseudoElement });
    return Promise.race([a.finished.catch(() => {}), new Promise(done => setTimeout(done, duration + 80))]);
  }
  const both = (from, to, duration) => Promise.all([fade(dialog, from, to, duration), fade(dialog, from, to, duration, '::backdrop')]);
  async function another() {                       // a new floor, in another palette, on a new card
    if (busy || !frame) return;
    setBusy(true);
    if (flipped) { flip(false); await wait(still.matches ? 0 : 650); }
    restamp();
    run('PALETTE_CHOICE = 0; generate(); loop()');
    say(); placeNotes(true);
    setBusy(false);
  }
  // ---------- the kitchen, heard while the card is open ----------
  const Context = window.AudioContext || window.webkitAudioContext;
  const ROOM = 'sounds/vietnam/kitchen-ambience.mp3', LOUD = .3;
  let ear = null, room = null, roomData = null;
  function hush() {
    const r = room; room = null;
    if (!r?.s) return;
    const now = ear.currentTime;
    r.g.gain.cancelScheduledValues(now);
    r.g.gain.setValueAtTime(r.g.gain.value, now);
    r.g.gain.linearRampToValueAtTime(0, now + .6);
    r.s.stop(now + .65);
  }
  function listen() {
    if (!Context) return;
    ear ??= new Context();
    if (ear.state === 'suspended') ear.resume().catch(() => {});
    hush();
    const mine = room = {};
    roomData ??= fetch(ROOM).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
      .then(data => ear.decodeAudioData(data)).catch(() => { roomData = null; return null; });
    roomData.then(buffer => {
      if (!buffer || room !== mine) return;
      const s = ear.createBufferSource(), g = ear.createGain(), now = ear.currentTime;
      s.buffer = buffer; s.loop = true; s.loopStart = .05; s.loopEnd = buffer.duration - .05;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(LOUD, now + 2);
      s.connect(g).connect(ear.destination); s.start();
      Object.assign(mine, { s, g });
    });
  }

  async function open() {
    dialog.showModal();
    listen();
    if (frame) run('loop(); try { getAudioContext().resume() } catch (e) {}');   // kept: it goes on where it was left
    start();
    run('try { startAudio() } catch (e) {}');
    requestAnimationFrame(lay);
    clearInterval(watch); watch = setInterval(say, 600); say();
    await both(0, 1, 280);
    placeNotes(true);
  }
  async function close() {
    if (stamping) return;
    hush();
    await both(1, 0, 220);
    dialog.close();
    clearInterval(watch);
    dialog.getAnimations({ subtree: true }).forEach(a => a.cancel());
    pin();
    run('noLoop(); try { getAudioContext().suspend() } catch (e) {}');   // paused, not lost
    sheet.focus({ preventScroll: true });
  }
  make.onclick = another;
  take.onclick = takePiece;
  find('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  dialog.onkeydown = e => {
    if (e.target.matches('input, textarea')) return;
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'n' || e.key === 'N') another();
    if (e.key === 's' || e.key === 'S') takePiece();
  };
  // on the desk: the paper with its title until the card is first opened; after that, the postcard as it was left (pin())
  sheet.classList.add('vn-card');
  return { open, remove: () => { hush(); clearInterval(watch); frame?.remove(); dialog.remove(); } };
}
