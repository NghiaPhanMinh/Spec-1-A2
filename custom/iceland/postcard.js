/* Iceland's postcard, at the foot of the page, in the same format as the Afghanistan one (studio.js): a card
   that turns over, a border of this country's own round the picture, on the back a note, the place up the
   divider, a stamp, To, From and a printed line, and a postmark struck when it is taken. The picture is the
   lake on this page; the border is cross-stitched with the eight-petalled rose (áttablaðarós). */
function icelandPostcard(main, lakeFigure) {
  const ROSE = ['...#....#...','...##..##...','...######...','###.####.###','.###.##.###.','..###..###..','..###..###..','.###.##.###.','###.####.###','...######...','...##..##...','...#....#...'];
  const WAYS = [['#505B3F', '#C3AD5D', '#BE847F'], ['#734358', '#C3AD5D', '#9FAE84'], ['#4E5B76', '#DFD2C2', '#C3AD5D'], ['#472C23', '#CAB277', '#9FAE84'], ['#823730', '#C3AD5D', '#DFD2C2']];
  // 12 by 12 motifs: the eight-petalled rose, a diamond star, a snow crystal, the mountain avens
  const MOTIFS = [ROSE,
    ['.....##.....','....####....','...##..##...','..##.##.##..','.##.####.##.','##.##..##.##','##.##..##.##','.##.####.##.','..##.##.##..','...##..##...','....####....','.....##.....'],
    ['.....##.....','..#..##..#..','.###.##.###.','..########..','....####....','############','############','....####....','..########..','.###.##.###.','..#..##..#..','.....##.....'],
    ['....####....','....####....','..#.####.#..','.###.##.###.','####....####','#####..#####','#####..#####','####....####','.###.##.###.','..#.####.#..','....####....','....####....']];
  const C = { edge: '#2B1B14', cream: '#EFE6D8' };
  let motif = MOTIFS[0], way = -1, shape = -1;
  const other = (n, last) => { const i = Math.random() * (last < 0 ? n : n - 1) | 0; return last >= 0 && i >= last ? i + 1 : i; };   // any of n, but never the last one
  function compose() {
    way = other(WAYS.length, way); shape = other(MOTIFS.length, shape);
    [C.ground, C.gold, C.rose] = WAYS[way]; motif = MOTIFS[shape];
  }
  compose();
  const ROWS = 18, P = 18;
  function knot(u, v) {                                 // the colour at u along a side, v rows in from the edge
    if (v === 0 || v === 17) return C.edge;
    if (v === 1 || v === 16) return u % 2 ? C.cream : C.ground;
    const x = u % P, y = v - 3;
    if (x < 12 && y >= 0 && y < 12) return motif[y][x] === '#' ? (Math.abs(x - 5.5) < 2.6 && Math.abs(y - 5.5) < 2.6 ? C.gold : C.cream) : C.ground;
    if (Math.abs(x - 14.5) + Math.abs(y - 5.5) <= 2) return C.rose;
    return C.ground;
  }
  // one cross-stitched border, each stitch a little off in tone and place, as thread is
  function paint(c, W, H, band) {
    const row = band / ROWS;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function stitch(x, y, s, t, col) {
      const j = () => (rnd() - .5) * row * .25;
      c.fillStyle = col; c.fillRect(x + j(), y + j(), s + .4, t + .4);
      if (col !== C.ground && col !== C.edge) { c.strokeStyle = 'rgba(43,27,20,.3)'; c.lineWidth = row * .16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + t); c.stroke(); }
      const a = rnd(); if (a < .22) { c.fillStyle = a < .11 ? 'rgba(242,234,220,.16)' : 'rgba(26,13,11,.13)'; c.fillRect(x, y, s, t); }
    }
    [[band, 0, 0, W - 2 * band], [W - band, H, Math.PI, W - 2 * band], [W, band, Math.PI / 2, H - 2 * band], [0, H - band, -Math.PI / 2, H - 2 * band]].forEach(([tx, ty, turn, len]) => {
      const n = Math.max(1, Math.round(len / row / P)) * P, s = len / n;
      c.save(); c.translate(tx, ty); c.rotate(turn);
      for (let u = 0; u < n; u++) for (let v = 0; v < ROWS; v++) stitch(u * s, v * row, s, row, knot(u + P - 3, v));
      c.restore();
    });
    [[0, 0], [W - band, 0], [W - band, H - band], [0, H - band]].forEach(([x, y]) => {
      for (let i = 0; i < ROWS; i++) for (let j = 0; j < ROWS; j++) {
        const edge = i === 0 || j === 0 || i === 17 || j === 17, a = i - 3, b = j - 3;
        stitch(x + i * row, y + j * row, row, row, edge ? C.edge : a >= 0 && a < 12 && b >= 0 && b < 12 && motif[b][a] === '#' ? C.gold : C.ground);
      }
    });
  }
  const bandFor = w => Math.round(Math.max(18, Math.min(44, w * .042)));

  // the stamps: the same perforated, hand-printed make as Afghanistan's, three skies over the same lake
  const SKIES = [['#1A0D0B', '#734358', '#9FAE84'], ['#2B1B14', '#823730', '#C3AD5D'], ['#1A0D0B', '#505B3F', '#DFD2C2'], ['#1A0D0B', '#4E5B76', '#9FAE84'], ['#2B1B14', '#472C23', '#BE847F']];
  // what is printed under the sky: the lake, the sea stacks, the mountain avens, the harbour, the march
  function stampScene(scene, low, light, steps) {
    if (scene === 0) return `<path d="M9 68 L25 52 L34 60 L48 45 L63 62 L73 55 L91 69 V74 H9Z" fill="#472C23"/>
        <path d="M25 52 l5 4.4 -3.4 -.6 -1.8 2.2 -2 -2 -2.6 .8Z M48 45 l7 7.6 -4 -1.2 -2.4 3 -2.6 -3.2 -3.8 1.4Z M73 55 l6 4.6 -3.6 -.4 -2 2 -2.2 -2.4 -2.8 1Z" fill="#DFD2C2"/>
        <rect x="9" y="73" width="82" height="11" fill="${low}"/>
        <path d="M14 76 h20 M42 79 h27 M58 75 h24 M22 81 h16" stroke="${light}" stroke-width="1" stroke-opacity=".75" fill="none"/>
        <path d="M9 85 C28 80 50 87 91 79 V99 H9Z" fill="#946C52"/>
        ${steps}`;
    const sea = `<rect x="9" y="72" width="82" height="27" fill="${low}"/><path d="M14 78 h22 M44 83 h30 M20 89 h18 M60 93 h20" stroke="${light}" stroke-width="1" stroke-opacity=".75" fill="none"/>`;
    if (scene === 1) return sea + '<path d="M24 80 L28 46 L34 40 L39 52 L40 80Z M46 80 L49 58 L55 54 L58 80Z M68 80 L70 34 L76 30 L82 44 L83 80Z" fill="#2B1B14"/>';
    if (scene === 2) return '<path d="M9 76 C30 66 62 84 91 70 V99 H9Z" fill="#505B3F"/><path d="M50 62 C48 76 54 86 50 99" stroke="#2B1B14" stroke-width="1.6" fill="none"/>' +
      Array.from({ length: 8 }, (_, k) => `<ellipse cx="50" cy="47" rx="6" ry="13" transform="rotate(${k * 45} 50 60)" fill="#EFE6D8" stroke="#946C52" stroke-width=".7"/>`).join('') + '<circle cx="50" cy="60" r="6.5" fill="#C3AD5D"/>';
    if (scene === 3) return sea + [[12, 58, '#823730'], [28, 52, '#DFD2C2'], [44, 60, '#CAB277'], [60, 50, '#734358'], [76, 57, '#946C52']].map(([x, y, col]) =>
      `<path d="M${x} 74 V${y} L${x + 7} ${y - 9} L${x + 14} ${y} V74Z" fill="${col}"/><rect x="${x + 4}" y="${y + 4}" width="3" height="4" fill="#2B1B14"/><rect x="${x + 8}" y="${y + 4}" width="3" height="4" fill="#2B1B14"/>`).join('');
    return '<path d="M9 62 C30 52 70 58 91 48 V99 H9Z" fill="#946C52"/>' + [[24, 90], [34, 82], [30, 70], [46, 88], [56, 78], [52, 66], [66, 86], [76, 74], [72, 62], [42, 72], [64, 68], [80, 90]].map(([x, y]) =>
      `<g transform="translate(${x} ${y}) rotate(-62)" fill="#EFE6D8"><ellipse cx="1.5" rx="3.6" ry="2"/><circle cx="-3.8" r="1.5"/></g>`).join('');
  }
  function stamp(scene = 0, sky = 0) {
    const i = scene + '-' + sky, [top, low, light] = SKIES[sky], holes = [];
    for (let k = 0; k <= 12; k++) holes.push([k * 100 / 12, 0], [k * 100 / 12, 124]);
    for (let k = 1; k < 15; k++) holes.push([0, k * 124 / 15], [100, k * 124 / 15]);
    const rays = Array.from({ length: 26 }, (_, k) => { const x = 11 + k * 3.1, y = 36 + Math.sin(k * .42) * 11; return `<path d="M${x} ${y} q1.4 ${-9 - (k * 7) % 11} .4 ${-15 - (k * 5) % 9}" stroke="${light}" stroke-width="1.7" stroke-opacity="${.28 + (k % 4) * .1}" fill="none"/>`; }).join('');
    const steps = [[22, 95], [32, 91], [42, 94], [52, 89], [62, 92], [72, 87], [81, 89]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-16)" fill="#EFE6D8"><ellipse cx="1" rx="2.5" ry="1.4"/><circle cx="-2.6" r="1.05"/></g>`).join('');
    return `<svg class="ice-stamp" viewBox="0 0 100 124" role="img" aria-label="A postage stamp of Iceland: aurora over a lake and a line of footprints">
    <defs>
      <mask id="ice-st-edge"><rect width="100" height="124" fill="#fff"/>${holes.map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.1"/>`).join('')}</mask>
      <pattern id="ice-st-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 .6 H2.2" stroke="#1A0D0B" stroke-width=".32"/></pattern>
      <filter id="ice-st-print" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="4" result="wobble"/>
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="drawn"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.1 .55" numOctaves="2" seed="9" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.8 0 0 0 1.9" result="tooth"/>
        <feComposite in="drawn" in2="tooth" operator="in"/>
      </filter>
      <linearGradient id="ice-st-sky${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient>
    </defs>
    <g mask="url(#ice-st-edge)">
      <rect width="100" height="124" fill="#F3ECDF"/>
      <g filter="url(#ice-st-print)">
        <rect x="9" y="9" width="82" height="90" fill="url(#ice-st-sky${i})"/>
        <path d="M9 38 C24 24 38 50 55 34 S80 30 91 22" stroke="${light}" stroke-width="5" stroke-opacity=".55" fill="none"/>
        ${rays}
        ${[[16,18],[30,13],[47,21],[68,14],[84,40],[22,52],[58,50]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r=".6" fill="#EFE6D8"/>`).join('')}
        ${stampScene(scene, low, light, steps)}
        <rect x="9" y="9" width="82" height="90" fill="url(#ice-st-hatch)" opacity=".18"/>
        <rect x="9" y="99" width="82" height="16" fill="#F3ECDF"/>
        <rect x="9" y="9" width="82" height="106" fill="none" stroke="#505B3F" stroke-width=".9"/>
      </g>
      <text x="50" y="111" text-anchor="middle" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="11" letter-spacing="3" fill="#505B3F">ÍSLAND</text>
      <text x="13" y="21" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="10" fill="#EFE6D8">${['1975', '2025', '1975', '2025', '1975'][scene]}</text>
    </g></svg>`;
  }
  // Five postmarks: the ring, and four of Iceland's own. Each strike draws one, never the one before.
  // All share studio.js's ink; only what is inked changes, and it sits where the ring sits (middle at 90, 90).
  let markKind = -1;
  function postmark(n) {
    const ring = postmarkSvg(n).replace('>KABUL<', '>REYKJAVÍK<').replace('>AFGHANISTAN<', '>ÍSLAND<');
    markKind = other(5, markKind);
    if (markKind === 0) return ring;
    const day = new Date(), month = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][day.getMonth()];
    const date = `${day.getDate()} ${month} ${String(day.getFullYear()).slice(2)}`;
    const text = (x, y, size, words, space) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" letter-spacing="${space}" text-anchor="middle" stroke="none" fill="currentColor">${words}</text>`;
    const arc = (id, d, size, words, space) => `<path id="pm-${id}-${n}" d="${d}" stroke="none"/><text font-size="${size}" font-weight="800" letter-spacing="${space}" text-anchor="middle" stroke="none" fill="currentColor"><textPath href="#pm-${id}-${n}" startOffset="50%">${words}</textPath></text>`;
    const waves = [62, 90, 118].map(y => `<path d="M155,${y} q11,-10 22,0 t22,0 t22,0 t22,0 t22,0" stroke-width="3.4" stroke-linecap="round"/>`).join('');
    const about = inner => `<g transform="translate(90 90) scale(.68) translate(-150 -90)">${inner}</g>`;   // the wide ones, brought over the ring's middle
    const [colour, body] = [
      ['#734358', `<circle cx="90" cy="90" r="78" stroke-width="4"/>${arc('a', 'M32,90a58,58 0 0 1 116,0', 17, 'REYKJAVÍK', 3)}${text(90, 104, 21, date, 1)}
        ${Array.from({ length: 9 }, (_, i) => `<path d="M${50 + i * 10} ${132 + Math.sin(i * .8) * 7} v-${10 + (i * 5) % 9}" stroke-width="3"/>`).join('')}
        <path d="M44 140 q23 -14 46 -3 t46 -6" stroke-width="2.4"/>${text(90, 156, 12, 'ÍSLAND', 2)}${waves}`],
      ['#505B3F', about(`<rect x="34" y="34" width="232" height="112" stroke-width="5"/><rect x="42" y="42" width="216" height="96" stroke-width="2"/>${text(150, 70, 20, 'REYKJAVÍK', 7)}
        <path d="M54 80 H246 M54 112 H246" stroke-width="2"/>${text(150, 105, 24, `${day.getDate()} · ${month} · ${day.getFullYear()}`, 2)}${text(150, 130, 13, 'ÍSLAND · TAKEN', 5)}`)],
      ['#823730', about(`<ellipse cx="150" cy="90" rx="128" ry="70" stroke-width="5"/><ellipse cx="150" cy="90" rx="118" ry="61" stroke-width="2"/>
        ${arc('a', 'M58,90a92,42 0 0 1 184,0', 19, 'REYKJAVÍK', 6)}${text(150, 99, 27, date, 2)}${arc('b', 'M52,90a98,49 0 0 0 196,0', 15, '✦ ÍSLAND ✦', 6)}`)],
      ['#734358', `<path d="M62 14 H118 L166 62 V118 L118 166 H62 L14 118 V62Z" stroke-width="4"/>${text(90, 48, 15, 'REYKJAVÍK', 2)}
        <path d="M90 60 L96 78 L112 68 L102 84 L120 90 L102 96 L112 112 L96 102 L90 120 L84 102 L68 112 L78 96 L60 90 L78 84 L68 68 L84 78Z" stroke-width="2.4"/>${text(90, 140, 17, date, 1)}${text(90, 156, 10, 'ÍSLAND', 2)}${waves}`],
    ][markKind - 1];
    const from = ring.indexOf('<circle cx="90"'), to = ring.lastIndexOf('</g></g>');
    return (ring.slice(0, from) + body + ring.slice(to)).replace('stroke="#823730"', `stroke="${colour}" color="${colour}"`);
  }

  // the stamp at the head of the page is one of the same set, a different pick on each visit
  const head = main.querySelector('img.scrap.stamp');
  if (head) {
    const pick = document.createElement('span');
    pick.className = 'scrap stamp ice-head-stamp';
    const headScene = other(5, -1); pick.dataset.scene = headScene;
    pick.innerHTML = stamp(headScene, other(SKIES.length, -1)).replaceAll('ice-st-', 'ice-hd-');   // its own ids: the card's stamp is hidden until opened
    head.replaceWith(pick);
    // the postmark strikes the stamp's lower corner, high enough that the next sheet never lies over it
    const mark = main.querySelector('.leaf .postmark'), leaf = pick.closest('.leaf');
    const strike = () => {
      if (!mark || !leaf?.isConnected) return;
      mark.style.width = Math.min(pick.offsetWidth * 1.25, 300) + 'px';
      const w = mark.offsetWidth, h = mark.offsetHeight, next = leaf.nextElementSibling;
      const room = next ? next.offsetTop - leaf.offsetTop - 28 - w * .07 - h : Infinity;   // w*.07: the mark leans
      mark.style.right = 'auto';
      mark.style.left = Math.min(pick.offsetLeft + pick.offsetWidth - w * .4, leaf.offsetWidth - w + 8) + 'px';
      mark.style.top = Math.min(pick.offsetTop + pick.offsetHeight - h * .6, room) + 'px';
    };
    const watch = new ResizeObserver(strike);
    [pick, leaf, mark].forEach(e => e && watch.observe(e));
  }

  const NOTE = 'Write a few lines from this shore, for someone who should not have to walk alone…';
  const SPREAD = 'You cannot touch the sky, but its reflection is within reach. Take a piece of this night and write on it to ' +
    'someone you care about: what you believe, what you have seen, what should not go unsaid. In 1975 the women of ' +
    'Iceland stopped work and filled the streets, and they are still walking. Your voice can walk with them.';
  const CTA = 'The light holds while someone holds it.\nNow it is your turn.';

  const card = document.createElement('section');
  card.className = 'ice-postcard';
  card.innerHTML = `<button class="ice-pc-desk" type="button" aria-label="Open the postcard from the lake"><canvas></canvas></button>
    <p class="ice-pc-cap">A postcard from the lake. Press it to write on the back.</p>`;
  main.append(card);

  window.icelandStamp = not => { const scene = other(5, not); return { scene, svg: stamp(scene, other(SKIES.length, -1)) }; };   // the page's stamps: custom/iceland/scrapbook.js
  const firstScene = other(5, -1), firstSky = other(SKIES.length, -1);   // the first card draws its stamp too
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio paint-studio ice-studio';
  dialog.setAttribute('aria-label', 'A postcard from the lake');
  dialog.innerHTML = `
    <div class="stage">
      <div class="postcard">
        <div class="card">
          <div class="face front" role="button" tabindex="0" aria-label="Turn the postcard over"><canvas class="pc-border" aria-hidden="true"></canvas><div class="canvas"><img alt="The lake at night"></div></div>
          <div class="face back" inert>
            <canvas class="pc-border" aria-hidden="true"></canvas>
            <p class="pc-head" aria-hidden="true">Post card</p>
            <textarea class="pc-message" aria-label="Your note" maxlength="600" placeholder="${NOTE}"></textarea>
            <p class="pc-place" aria-hidden="true">Lake in Iceland, at night · under the aurora</p>
            <div class="pc-address">
              <div class="pc-stamp">${stamp(firstScene, firstSky)}</div>
              <label class="pc-line pc-to"><span>To</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="someone far away"></label>
              <label class="pc-line pc-from"><span>From</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="your name"></label>
              <p class="pc-cta">${CTA.replace('\n', '<br>')}</p>
            </div>
          </div>
        </div>
      </div>
      <div class="pc-notes" aria-hidden="true"><svg class="pc-leads"></svg></div>
      <ol class="pc-key" aria-label="Notes on this picture"></ol>
    </div>
    <div class="caption">
      <h2>The lake at night</h2>
      <p class="which" aria-live="polite">A lake in Iceland, under the northern lights</p>
      <div class="pc-story">
        <p class="pc-theme">Within reach<i>on a clear night</i></p>
        <p class="pc-tale">You cannot touch the aurora, but you can touch its reflection. The footprints on the bank are the women who walked out in 1975, and the ones who walked again after them.</p>
        <button class="pc-turn" type="button" data-stroke>Turn it over and spread your word</button>
      </div>
      <div class="pc-word" hidden><p class="pc-theme">Spread your word</p><p class="pc-tale">${SPREAD}</p></div>
      <div class="tools">
        <button class="new" data-stroke>Take new one</button>
        <button class="take" data-stroke>Take the piece</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  document.body.append(dialog);

  const find = s => dialog.querySelector(s);
  const postcard = find('.postcard'), front = find('.front'), back = find('.back'), img = find('.canvas img');
  const story = find('.pc-story'), word = find('.pc-word'), take = find('.take'), which = find('.which'), printed = find('.pc-place');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(done => setTimeout(done, ms));
  let flipped = false, busy = false, stamping = false, sceneNow = firstScene, skyNow = firstSky, strikes = 0, tries = 0, timer = 0;

  function frame(canvas) {
    const face = canvas.parentElement, W = face.offsetWidth, H = face.offsetHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(c, W, H, bandFor(front.offsetWidth || W));
  }
  function weave() {
    if (!front.offsetWidth) return;
    postcard.style.setProperty('--band', bandFor(front.offsetWidth) + 'px');
    requestAnimationFrame(() => dialog.querySelectorAll('.pc-border').forEach(frame));
  }
  new ResizeObserver(weave).observe(front);
  // the card as it lies on the page: the picture inside its border
  function desk() {
    const c = card.querySelector('canvas'), W = 1200, H = 750, band = bandFor(W) + 6, edge = band + 16, x = c.getContext('2d');
    c.width = W; c.height = H; x.fillStyle = '#F2EADC'; x.fillRect(0, 0, W, H);
    if (img.naturalWidth) {
      const w = W - 2 * edge, h = H - 2 * edge, k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      x.drawImage(img, (img.naturalWidth - w / k) / 2, (img.naturalHeight - h / k) / 2, w / k, h / k, edge, edge, w, h);
    }
    paint(x, W, H, band);
  }

  // the lake as it is now, asked from the lake page itself once it has been painted
  const lake = () => lakeFigure.querySelector('iframe')?.contentWindow;
  function fetchPicture(old = '') {
    clearTimeout(timer);
    const w = lake(), url = w && typeof w.shot === 'function' ? w.shot() : null;
    if (url && url !== old) { explain(w.eval('lake.scene.banks[0]')); img.src = url; which.textContent = 'A lake in Iceland, under the northern lights'; find('.new').disabled = false; }
    else if (tries++ < 120) timer = setTimeout(() => fetchPicture(old), 700);
    else find('.new').disabled = false;
  }

  function flip(over = !flipped) {
    if (over === flipped || stamping) return;
    flipped = over;
    postcard.classList.toggle('flipped', over);
    back.inert = !over; front.inert = over;
    // the painting's story and its notes belong to the front; the back has the card's own message
    word.hidden = !over; story.hidden = over;
    dialog.classList.toggle('writing', over);
    if (over) placeNotes(); else setTimeout(placeNotes, still.matches ? 0 : 900);
    if (!still.matches) postcard.animate([{ transform: 'none' }, { transform: 'translateY(-1.2%) scale(1.035)', offset: .45 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  }

  // ---------- notes pointing into the picture: copied from studio.js; the words and places are Iceland's ----------
  // two notes, the march and the light that can be touched. The land with the footprints lies along the top or the bottom (aurora.js)
  let notes = [];
  function explain(strip) {
    const y = v => strip === 't' ? 1 - v : v;
    notes = [
      { at: [.6, y(.34)], text: 'The aurora in the water: touch it on the lake and the light moves.' },
      { at: [.36, y(.93)], text: 'Footprints of the march, women walking out together.' }
    ];
  }
  const stage = find('.stage'), notesLayer = find('.pc-notes'), leads = find('.pc-leads'), key = find('.pc-key');
  // a place in the picture (as fractions of it), on the stage: the picture covers its frame
  function onStage([u, v]) {
    const h = find('.canvas').getBoundingClientRect(), s = stage.getBoundingClientRect(), nw = img.naturalWidth, nh = img.naturalHeight;
    const k = Math.max(h.width / nw, h.height / nh);
    const x = Math.max(12, Math.min(h.width - 12, (h.width - nw * k) / 2 + u * nw * k)), y = (h.height - nh * k) / 2 + v * nh * k;
    return [h.left - s.left + x, h.top - s.top + y];
  }
  // Each note in the margin nearest to what it is about, a thin line from it to that place. Where there
  // is no margin (a phone), a small number on the picture, and the notes listed under the card.
  function placeNotes(fresh = false) {
    notesLayer.querySelectorAll('.pc-note, .pc-mark').forEach(n => n.remove());
    leads.replaceChildren(); key.replaceChildren();
    notesLayer.classList.toggle('fresh', fresh === true && !still.matches);
    if (!notes.length || flipped || !dialog.open || !img.naturalWidth) return;
    const S = stage.getBoundingClientRect(), C = front.getBoundingClientRect();
    const card = { l: C.left - S.left, t: C.top - S.top, r: C.right - S.left, b: C.bottom - S.top };
    const room = { left: card.l, right: S.width - card.r, top: card.t, bottom: S.height - card.b };
    const targets = notes.map(n => onStage(n.at));
    if (targets.some(t => !t)) return;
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
      return;
    }
    const gap = Math.max(10, S.width * .012), width = Math.min(250, Math.max(150, S.width * .2));
    const sides = { top: [], bottom: [], left: [], right: [] };
    notes.forEach((n, i) => {
      const [x, y] = targets[i];
      const near = [['top', y - card.t], ['bottom', card.b - y], ['left', (x - card.l) * 1.6], ['right', (card.r - x) * 1.6]]
        .filter(([side]) => side === 'top' || side === 'bottom' ? room[side] >= 48 : room[side] >= 120)
        .sort((a, b) => a[1] + sides[a[0]].length * S.width * .3 - (b[1] + sides[b[0]].length * S.width * .3));   // spread over the sides
      sides[near[0][0]].push(i);
    });
    const boxes = [];
    for (const [side, list] of Object.entries(sides)) {
      const across = side === 'top' || side === 'bottom';
      list.sort((a, b) => targets[a][across ? 0 : 1] - targets[b][across ? 0 : 1]);
      let reach = -Infinity;                               // where the last note on this side ends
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
    // the leads: from the edge of each note to its place in the picture, ending in a small arrowhead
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
  img.onload = () => { desk(); if (dialog.open) requestAnimationFrame(() => placeNotes(true)); };
  front.onclick = () => flip(true);
  front.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(true); } };
  back.onclick = e => { if (!e.target.closest('input, textarea, label')) flip(false); };
  find('.pc-turn').onclick = () => flip(true);
  card.querySelector('button').onclick = () => { flip(false); dialog.showModal(); weave(); requestAnimationFrame(() => placeNotes(true)); if (!img.src) { tries = 0; which.textContent = 'The lake is being painted…'; fetchPicture(); } };
  find('.close').onclick = () => dialog.close();
  find('.new').onclick = () => {                 // another night on the lake, and another stamp
    sceneNow = other(5, sceneNow); skyNow = other(SKIES.length, skyNow); find('.pc-stamp').innerHTML = stamp(sceneNow, skyNow);
    compose(); weave();                              // and another border
    back.querySelectorAll('.pc-postmark').forEach(m => m.remove());
    flip(false);
    const api = lake()?.lakeApi;
    if (!api) return;
    const old = lake().shot?.() || img.src;
    find('.new').disabled = true; which.textContent = 'Painting another night…';
    api.fresh(); tries = 0; timer = setTimeout(() => fetchPicture(old), 700);
  };

  // ---------- from here to setBusy: copied from studio.js, only the names that are Iceland's changed ----------
  // Where the postmark falls: its ring over the left edge of the stamp, its cancel lines across it.
  function strikePlace() {
    const s = find('.pc-stamp'), w = s.offsetWidth * 1.02 * 300 / 156;   // a ring as wide as the stamp; the card is 300 by 180, the ring 156 across at (90, 90)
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
    const cx = at.left + at.width * .3, cy = at.top + at.width * .3;          // the middle of the ring (90, 90 of 300 by 180)
    tool.className = 'pc-stamper'; tool.innerHTML = STAMPER;
    Object.assign(tool.style, { left: cx - size / 2 + 'px', top: cy - size * .47 + 'px', width: size + 'px' });
    back.append(tool);
    const T = 1250, ease = 'cubic-bezier(.5,0,.75,0)';
    // down fast with a turn, a squash on impact, a hold while the ink takes, then lifted away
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
    const card = find('.card'), bump = postcard.animate([{ translate: '0 0' }, { translate: '0 0', offset: .42 }, { translate: '0 .35%', offset: .48 }, { translate: '0 0', offset: .62 }, { translate: '0 0' }], { duration: T });
    await Promise.all([fall.finished, ink.finished, bump.finished].map(a => a.catch(() => {})));
    tool.remove();
    ink.commitStyles?.(); ink.cancel();
  }

  // The back of the card, drawn again into a picture: the paper, its border, the writing, the stamp and
  // the postmark, where they lie on the card, at 2400 pixels across. Nothing but the card is in it.
  async function backPicture() {
    await document.fonts.ready;
    const W = back.offsetWidth, H = back.offsetHeight, S = 2400 / W, band = bandFor(front.offsetWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
    const x = canvas.getContext('2d');
    x.scale(S, S);
    // the paper and its grain
    x.fillStyle = '#F2EADC'; x.fillRect(0, 0, W, H);
    const grain = getComputedStyle(document.documentElement).getPropertyValue('--grain').trim().match(/url\("?(.*?)"?\)$/s)?.[1];
    if (grain) {
      const g = await new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = grain.replace(/\\"/g, '"'); });
      if (g) { x.fillStyle = x.createPattern(g, 'repeat'); x.fillRect(0, 0, W, H); }
    }
    paint(x, W, H, band);
    // where an element lies on the card, as laid out (not as the turned, tilted card is seen)
    const box = el => { let l = 0, t = 0, e = el; while (e && e !== back) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; } return { l, t, w: el.offsetWidth, h: el.offsetHeight }; };
    const px = v => parseFloat(v) || 0;
    // lines of text set as CSS sets them: the same font, spacing, case and half-leading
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
        par.split(/(\s+)/).forEach(word => {
          const next = line + word;
          if (line && x.measureText(next.trimEnd()).width > width) { out.push(line.trimEnd()); line = word.trimStart(); } else line = next;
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
    // the place, printed up the divider (or along it, on a phone)
    const place = printed, ps = getComputedStyle(place), pb = box(place);
    x.save(); x.strokeStyle = 'rgba(71,44,35,.55)'; x.lineWidth = 1;
    if (ps.writingMode.startsWith('vertical')) {
      x.beginPath(); x.moveTo(pb.l + .5, pb.t); x.lineTo(pb.l + .5, pb.t + pb.h); x.stroke();
      x.font = `${ps.fontStyle} ${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`; x.letterSpacing = ps.letterSpacing;
      x.fillStyle = ps.color; x.globalAlpha = px(ps.opacity) || 1; x.textAlign = 'right'; x.textBaseline = 'middle';
      x.translate(pb.l + px(ps.paddingLeft) + (pb.w - px(ps.paddingLeft)) / 2, pb.t); x.rotate(-Math.PI / 2);
      x.fillText(place.textContent, 0, 0);
      x.restore();
    } else {
      x.beginPath(); x.moveTo(pb.l, pb.t + .5); x.lineTo(pb.l + pb.w, pb.t + .5); x.stroke(); x.restore();
      lines(place, place.textContent);
    }
    // To and From, each on its line
    dialog.querySelectorAll('.pc-line').forEach(label => {
      const b = box(label);
      x.save(); x.strokeStyle = 'rgba(71,44,35,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(b.l, b.t + b.h - .5); x.lineTo(b.l + b.w, b.t + b.h - .5); x.stroke(); x.restore();
      const span = label.querySelector('span'), input = label.querySelector('input');
      lines(span, span.textContent, { wrap: false });
      if (input.value) lines(input, input.value, { wrap: false });
    });
    lines(find('.pc-cta'), CTA, { wrap: false });
    // the stamp, turned as it is stuck on, with its shadow, then the postmark over it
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

  // the picture side, as it lies on the card: the lake inside the same border
  async function frontPicture() {
    const W = back.offsetWidth, H = back.offsetHeight, S = 2400 / W;   // the same size as the writing side
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
    const x = canvas.getContext('2d');
    x.scale(S, S);
    x.fillStyle = '#F2EADC'; x.fillRect(0, 0, W, H);
    paint(x, W, H, bandFor(W));
    const holder = find('.canvas');
    let l = 0, t = 0, e = holder;
    while (e && e !== front) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; }
    const w = W - 2 * l, h = H - 2 * t;
    if (!img.complete) await new Promise(done => img.addEventListener('load', done, { once: true }));
    if (!img.naturalWidth) throw new Error('the lake is not painted yet');
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    x.drawImage(img, (img.naturalWidth - w / k) / 2, (img.naturalHeight - h / k) / 2, w / k, h / k, l, t, w, h);
    return canvas;
  }

  // both sides in one picture, the lake above the writing (side by side when the card stands upright)
  async function picture() {
    const rear = await backPicture(), face = await frontPicture();
    const across = rear.height > rear.width, gap = Math.round(rear.width * (across ? .06 : .04)), pad = gap;
    const c = document.createElement('canvas');
    c.width = across ? face.width + rear.width + gap + pad * 2 : Math.max(face.width, rear.width) + pad * 2;
    c.height = across ? Math.max(face.height, rear.height) + pad * 2 : face.height + rear.height + gap + pad * 2;
    const x = c.getContext('2d');
    x.fillStyle = '#E4DACB'; x.fillRect(0, 0, c.width, c.height);
    const put = (side, l, t) => { x.save(); x.shadowColor = 'rgba(26,13,11,.28)'; x.shadowBlur = gap * .35; x.shadowOffsetY = gap * .12; x.drawImage(side, l, t); x.restore(); };
    put(face, pad, pad);
    if (across) put(rear, pad + face.width + gap, pad); else put(rear, pad, pad + face.height + gap);
    return new Promise(done => c.toBlob(done, 'image/png'));
  }

  async function takePiece() {
    if (busy || stamping) return;
    setBusy(true);
    const label = 'Take the piece', say = t => { take.textContent = t; };
    try {
      if (!flipped) { flip(true); await wait(still.matches ? 0 : 950); }   // the back is what is struck; both sides are saved
      stamping = true; postcard.classList.add('stamping');
      say('Stamping…');
      await strike();
      say('Saving…');
      const blob = await picture();
      if (!blob) throw new Error('no picture');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'iceland-postcard.png';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      say('Taken');
    } catch (e) { console.error(e); say('Could not save'); }
    stamping = false; postcard.classList.remove('stamping');
    setBusy(false);
    setTimeout(() => { if (!busy) say(label); }, 2200);
  }

  function setBusy(on) { busy = on; take.disabled = on; }
  take.onclick = takePiece;

  desk(); tries = 0; fetchPicture();
  return () => { clearTimeout(timer); card.remove(); dialog.remove(); };
}
