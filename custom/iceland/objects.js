/* =========================================================================
   ICELAND, THINGS ON THE DESK  (beside the four lakes and "The lake at night")

   Four keepsakes from the trip, made in code with the group's kit
   (assets/kit/photo.webp for the prints, the palette and fonts in style.css):
     prints   two photos from the harbour; opened, each one develops when pressed
     ranking  a newspaper clipping, folded; opened, it unfolds by itself to what the ranking leaves out
     route    a sketch map of central Reykjavík; 1975 and 2025 drawn on the same streets
     flyer    a flyer for 24 October 1975; opened, it turns over to my notes

   In publication.js a document {ice:'prints'} (or ranking, route, flyer) is one of these.
   iceland.decorate(button, asset) dresses its sheet on the desk.
   iceland.show(dialog, asset) opens it in the document viewer (custom/document-viewer.js).
   ========================================================================= */
const iceland = (() => {
  const C = { cream:'#DFD2C2', paper:'#EFE6D8', straw:'#CAB277', earth:'#946C52', wood:'#74503D',
              brick:'#472C23', black:'#1A0D0B', red:'#823730', plum:'#734358', moss:'#505B3F', gold:'#C3AD5D', pink:'#BE847F' };
  const sources = {
    wef:['World Economic Forum · Global Gender Gap','https://www.weforum.org/publications/global-gender-gap-report-2026/'],
    natgeo:['National Geographic · 1975','https://www.nationalgeographic.com/history/article/icelandic-womens-strike'],
    city:['Reykjavík City · 2025 route','https://reykjavik.is/en/news/2025/memorial-womens-rights-movement-be-built-municipal-land'],
    review:['Iceland Review · the strikes','https://www.icelandreview.com/in-focus/in-focus-the-2023-womens-strike/'],
    statice:['Statistics Iceland · pay gap 2024','https://statice.is/publications/news-archive/social-affairs/unadjusted-gender-pay-gap-2024'],
    ap:['AP · “It isn’t.”','https://www.courthousenews.com/iceland-closes-gender-gap-but-violence-against-women-remains/']
  };
  sources.speech = ['Kvennaár · the speech on Arnarhóll','https://kvennaar.is/raedur/marta-olof-jonsdottir-raeda-a-arnarholi/'];
  const foot = keys => '<footer>' + keys.map(k => `<a href="${sources[k][1]}" target="_blank" rel="noopener">${sources[k][0]} ↗</a>`).join(' ') + '</footer>';

  // A seeded random, so a print looks the same on the desk and when opened.
  function rng(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // ---------- the two photos from the harbour ----------
  // Drawn once each, then shared as images: night one is the clean band, night two the same sky coming apart.
  const prints = {};
  function photo(night) {
    if (prints[night]) return prints[night];
    const W = 560, H = 740, cv = document.createElement('canvas'), c = cv.getContext('2d'), R = rng(night * 977 + 31);
    cv.width = W; cv.height = H;
    // sky: deep brown at the top, a little warmer near the horizon (no cold blue)
    let g = c.createLinearGradient(0, 0, 0, H * .62);
    g.addColorStop(0, '#120a08'); g.addColorStop(.7, '#2a1914'); g.addColorStop(1, '#43302a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) {                      // stars
      c.fillStyle = `rgba(239,230,216,${.15 + R() * .55})`;
      c.beginPath(); c.arc(R() * W, R() * H * .55, R() * 1.3 + .3, 0, 7); c.fill();
    }
    // the band: a soft arc from left to right; on the second night it folds and breaks into pieces
    const band = (x) => H * (.36 - .08 * Math.sin(Math.PI * x / W) - .03 * Math.sin(x / 140 + 1) + (night === 2 ? .035 * Math.sin(x / 47) : 0));
    const gaps = night === 2 ? [[.18, .27], [.46, .53], [.7, .76]] : [];
    c.globalCompositeOperation = 'lighter';
    for (let x = -10; x < W + 10; x += 2) {
      const u = x / W;
      if (gaps.some(([a, b]) => u > a && u < b)) continue;
      const edge = gaps.reduce((m, [a, b]) => Math.min(m, Math.abs(u - a), Math.abs(u - b)), 1);
      const fade = night === 2 ? Math.min(1, edge * 14) : 1;
      const y = band(x), tall = (night === 2 ? 70 + 50 * Math.sin(x / 31) ** 2 : 95) * (.8 + .2 * Math.sin(x / 19));
      g = c.createLinearGradient(0, y - tall, 0, y + 14);
      g.addColorStop(0, 'rgba(115,67,88,0)');
      g.addColorStop(.45, `rgba(115,67,88,${.12 * fade})`);
      g.addColorStop(.8, `rgba(160,178,128,${.5 * fade})`);
      g.addColorStop(.95, `rgba(214,220,168,${.75 * fade})`);
      g.addColorStop(1, 'rgba(205,214,160,0)');
      c.fillStyle = g; c.fillRect(x, y - tall, 2.4, tall + 14);
    }
    c.globalCompositeOperation = 'source-over';
    // the far shore and the harbour: low hills, a few roofs and lights, the water below
    const shore = H * .62;
    c.fillStyle = '#0f0806';
    c.beginPath(); c.moveTo(0, shore);
    for (let x = 0; x <= W; x += 8) c.lineTo(x, shore - 26 - 18 * Math.sin(x / 90 + 1) - 8 * Math.sin(x / 23));
    c.lineTo(W, shore + 4); c.lineTo(0, shore + 4); c.fill();
    for (let i = 0; i < 14; i++) {
      const x = 40 + i * 36 + R() * 14, w = 16 + R() * 14, h = 10 + R() * 16;
      c.fillRect(x, shore - h, w, h + 2);
      c.beginPath(); c.moveTo(x - 2, shore - h); c.lineTo(x + w / 2, shore - h - 8); c.lineTo(x + w + 2, shore - h); c.fill();
      if (R() < .6) { c.fillStyle = 'rgba(202,178,119,.9)'; c.fillRect(x + w * .4, shore - h * .6, 2.4, 2.4); c.fillStyle = '#0f0806'; }
    }
    g = c.createLinearGradient(0, shore, 0, H);
    g.addColorStop(0, '#1c110d'); g.addColorStop(1, '#0d0705');
    c.fillStyle = g; c.fillRect(0, shore + 4, W, H - shore);
    // the band again, broken up in the ripples of the harbour
    c.globalCompositeOperation = 'lighter';
    for (let y = shore + 10; y < H; y += 4) {
      const k = (y - shore) / (H - shore);
      for (let x = 0; x < W; x += 6 + R() * 10) {
        const u = x / W;
        if (gaps.some(([a, b]) => u > a && u < b)) continue;
        c.fillStyle = `rgba(160,178,128,${.16 * (1 - k) * R()})`;
        c.fillRect(x, y, 4 + R() * 22, 1.4);
      }
    }
    c.globalCompositeOperation = 'source-over';
    // an old print: warm toning, a soft vignette, and grain
    c.globalCompositeOperation = 'color';
    c.fillStyle = 'rgba(148,108,82,.2)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    g = c.createRadialGradient(W / 2, H * .45, W * .25, W / 2, H * .45, W * .85);
    g.addColorStop(0, 'rgba(26,13,11,0)'); g.addColorStop(1, 'rgba(26,13,11,.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const img = c.getImageData(0, 0, W, H), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    c.putImageData(img, 0, 0);
    c.fillStyle = 'rgba(223,210,194,.05)'; c.fillRect(0, 0, W, H);   // faded toward the paper
    return prints[night] = cv.toDataURL('image/jpeg', .86);
  }
  // A print in the kit's photo frame (assets/kit/photo.webp), with the picture laid in its window.
  const print = (night, words) => `<figure class="ice-print" data-night="${night}">
      <img class="frame" src="assets/kit/photo.webp" alt="" draggable="false">
      <img class="shot" src="${photo(night)}" alt="" draggable="false">
      ${words ? `<figcaption>${words}</figcaption>` : ''}</figure>`;

  // ---------- the march's footprints, as a photo ----------
  // Drawn for this page: a path of thin snow that many women have walked, all the same way. The ground is a height map,
  // every sole pressed into it, then lit from one low side as a camera would see it: far prints small, near ones large.
  let marchShot;
  function march() {                                        // painted like the lake path, not a photograph
    if (marchShot) return marchShot;
    const W = 560, H = 740, R = rng(1975), c = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
    const rgb = (v, al = 1) => `rgba(${v[0]},${v[1]},${v[2]},${al})`;
    const ground = [214, 193, 170];
    c.fillStyle = rgb(ground); c.fillRect(0, 0, W, H);
    const washes = [[239, 230, 216], [202, 178, 119], [190, 132, 127], [148, 108, 82], [115, 67, 88], [239, 230, 216]];
    for (let i = 0; i < 300; i++) {                         // soft washes of earth, running up the path
      const v = washes[i % washes.length], x = R() * W, y = R() * H, rx = 18 + R() * 70;
      for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(x + (R() - .5) * 12, y + (R() - .5) * 12, rx * (1 - j * .2), rx * (.22 + R() * .25), -1.4 + (R() - .5) * .5, 0, 7); c.fillStyle = rgb(v, .045 + R() * .04); c.fill(); }
    }
    // the heath on both sides, closing in toward the far end, so the steps have a road to go along
    const edge = (y, s) => { const t = y / H; return W * (.44 + .06 * (t - 1)) + s * W * (.13 + .42 * t * t) + Math.sin(y / 47 + s) * 9 * t; };
    const heath = [[115, 67, 88], [80, 91, 59], [148, 108, 82], [190, 132, 127], [130, 55, 48], [202, 178, 119], [71, 44, 35]];
    for (let i = 0; i < 2600; i++) {
      const y = R() * H, s = R() < .5 ? -1 : 1, t = y / H, far = Math.pow(R(), 1.6) * W * .6, x = edge(y, s) + s * far + (R() - .5) * 14;
      const v = heath[R() * heath.length | 0], r = (3 + R() * 15) * (.35 + t);
      c.beginPath(); c.ellipse(x, y, r, r * (.35 + R() * .4), (R() - .5) * 1.4, 0, 7); c.fillStyle = rgb(v, .14 + R() * .22); c.fill();
    }
    c.lineCap = 'round';
    for (let i = 0; i < 520; i++) {                          // dry grass leaning over the edge of the path
      const y = R() * H, s = R() < .5 ? -1 : 1, t = y / H, x = edge(y, s) + s * R() * 30, len = (5 + R() * 18) * (.3 + t);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * len * .15, y - len * .7, x + (R() - .7 * s) * len * .6, y - len);
      c.strokeStyle = rgb(R() < .5 ? [116, 80, 61] : R() < .5 ? [195, 173, 93] : [80, 91, 59], .35 + R() * .35); c.lineWidth = .7 + t * 1.3; c.stroke();
    }
    const types = Object.keys(SOLES.SHAPES), lanes = [.12, .72, .42, .9, .28, .58];
    lanes.forEach((lane, w) => {                            // one woman (or child) a line, older ones first and fainter
      const type = types[w % types.length], age = .5 + .5 * w / (lanes.length - 1), stride = type === 'child' ? .72 : .9 + R() * .2;
      let d = R() * .09, side = R() < .5 ? 1 : -1;          // d: 0 near the viewer, 1 far away
      while (d < 1) {
        const near = 1 - d, k = (.85 + near * near * 2.5 + near * .5) * SOLES.SIZE[type];
        const y = H * (1.0 - (1.5 * d) / (1 + .55 * d)), x = W * (.57 - d * .13) + (lane - .5) * W * (.16 + near * near * .7 + near * .14) + Math.sin(d * 5 + w) * 8 * k;
        const ang = -Math.PI / 2 + (.5 - lane) * .34 * near + side * .11 + (R() - .5) * .12, ca = Math.cos(ang), sa = Math.sin(ang);
        const px = x + side * 11 * k, py = y + (R() - .5) * 8;
        const poly = SOLES.SHAPES[type].F.map(([a, b]) => { const X = a * k * (.95 + R() * .1), Y = b * side * k * (.9 + R() * .12); return [px + X * ca - Y * sa, py + X * sa + Y * ca]; });
        const colour = w % 2 ? [108, 70, 66] : [112, 78, 60];
        SOLES.paintPrint(c, { type, x: px, y: py, ang, k, side, wob: w * 9 + d * 40 }, [poly], colour, [58, 32, 32], ground, age * (.82 + R() * .18));
        side = -side;
        d += (.105 + R() * .025) * (1 - d * .5) * stride;
      }
    });
    const far = c.createRadialGradient(W * .44, 0, 10, W * .44, 0, H * .45);      // warm light where they are going
    far.addColorStop(0, 'rgba(248,232,196,.8)'); far.addColorStop(1, 'rgba(248,232,196,0)');
    c.fillStyle = far; c.fillRect(0, 0, W, H);
    const lit = c.createRadialGradient(W * .4, H * .5, 60, W * .5, H * .55, H * .72);
    lit.addColorStop(0, 'rgba(255,233,190,.14)'); lit.addColorStop(.55, 'rgba(115,67,88,0)'); lit.addColorStop(1, 'rgba(71,44,35,.45)');
    c.fillStyle = lit; c.fillRect(0, 0, W, H);
    const img = c.getImageData(0, 0, W, H), d = img.data;    // grain of the print
    for (let i = 0; i < d.length; i += 4) { const g = (R() - .5) * 22; d[i] += g; d[i + 1] += g; d[i + 2] += g; }
    c.putImageData(img, 0, 0);
    return marchShot = c.canvas.toDataURL('image/jpeg', .9);
  }
  // the page is slit at the four corners and the photo's corners are slipped under (no tape, no black corners)
  const slits = () => `<svg class="slits" viewBox="0 0 668 870" aria-hidden="true">` +
    [[76,0,0,76,1,1],[592,0,668,76,-1,1],[0,794,76,870,1,-1],[668,794,592,870,-1,-1]].map(([ax,ay,bx,by,nx,ny]) => {
      const ux = Math.sign(bx - ax), uy = Math.sign(by - ay), e = 15, k = .707, mx = (ax + bx) / 2, my = (ay + by) / 2;
      const p = [ax - ux * e, ay - uy * e], q = [bx + ux * e, by + uy * e];
      const lens = (a, b) => `M${p} Q${mx + nx * k * a},${my + ny * k * a} ${q} Q${mx + nx * k * b},${my + ny * k * b} ${p}Z`;
      return `<path d="${lens(30, 6)}" fill="#1a0d0b" opacity=".2"/><path d="${lens(10, -2)}" fill="#472C23" opacity=".85"/>` +
        `<path d="M${p} Q${mx - nx * k * 8},${my - ny * k * 8} ${q}" fill="none" stroke="#FFFDF6" stroke-width="3.5" opacity=".9"/>`;
    }).join('') + '</svg>';
  const marchPrint = () => `<figure class="ice-print">
      <div class="mount"><img class="shot" src="${march()}" alt="Painted prints of many different shoes, all going the same way" draggable="false"></div>${slits()}</figure>`;

  // ---------- the clipping ----------
  // An uneven cut edge, as a clip-path in percentages so it holds at any size.
  function cut(seed, depth = 1.4) {
    const R = rng(seed), p = [], n = 22, j = () => (R() * depth).toFixed(2);
    for (let i = 0; i <= n; i++) p.push(`${(i * 100 / n).toFixed(1)}% ${j()}%`);
    for (let i = 1; i <= n; i++) p.push(`${(100 - R() * depth * .7).toFixed(2)}% ${(i * 100 / n).toFixed(1)}%`);
    for (let i = n - 1; i >= 0; i--) p.push(`${(i * 100 / n).toFixed(1)}% ${(100 - R() * depth).toFixed(2)}%`);
    for (let i = n - 1; i > 0; i--) p.push(`${(R() * depth * .7).toFixed(2)}% ${(i * 100 / n).toFixed(1)}%`);
    return `clip-path:polygon(${p})`;
  }
  const columns = (rows, seed) => { const R = rng(seed);
    return '<div class="cols">' + [0, 1].map(() => '<div>' + Array.from({ length: rows }, () => `<i style="width:${(70 + R() * 30).toFixed(0)}%"></i>`).join('') + '</div>').join('') + '</div>'; };
  const ranking = {
    top: `<div class="news" style="${cut(7, .6)}">
          <p class="mast">Global Gender Gap</p>
          <p class="dateline"><span>Reykjavík</span><span>2026</span></p>
          <h3>Iceland tops the world again</h3>
          <p class="deck">First for the 17th year running, with 93% of its gender gap closed.</p>
          <div class="story">
            <p>Iceland is first once more in the World Economic Forum’s ranking.</p>
            <p>The index scores four things: work, education, health and politics.</p>
          </div></div>`,
    bottom: `<div class="news under" style="${cut(11, .6)}">
          <div class="story">
            <p>Women walked off work again on 24 October 2025, fifty years after the first strike.</p>
            <p>“We will show up until we no longer must show up,” a union leader told the crowd.</p>
          </div>
          <div class="pencil">
          <p>what the ranking leaves out:</p>
          <p>pay gap 10.4% in 2024 (9.3% in 2023)</p>
          <p>jobs still split by gender</p>
          <p>violence against women: not in the index</p>
          <p class="it">"it isn't."</p>
          <p class="who">gyða margrét pétursdóttir, gender studies professor</p>
          <p>what it can't count: who is still walking.</p>
        </div></div>`
    };

  // ---------- the sketch map ----------
  // Not to scale: the harbour at the top, the pond (Tjörnin) below, Lækjargata between them.
  function map() {
    return `<svg class="ice-map" viewBox="0 0 600 420" role="img" aria-label="Sketch map of central Reykjavík">
      <defs><filter id="ice-pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs>
      <g filter="url(#ice-pen)">
        <path class="sea" d="M0 0H600V58C520 70 470 52 400 64S270 54 200 68 90 52 0 66Z"/>
        <path class="coast" d="M0 66C90 52 140 70 200 68S330 54 400 64 520 70 600 58"/>
        <path class="pond" d="M150 300C140 250 170 226 214 232S270 262 262 300 236 372 200 372 156 342 150 300Z"/>
        <path class="street" d="M262 238C286 190 300 140 318 66"/>
        <path class="street thin" d="M120 120H520M110 182H330M262 238C310 250 360 262 470 270M262 300C300 330 330 360 360 410"/>
        <path class="street thin" d="M200 70L190 232M420 64L410 300"/>
        <g class="hill"><ellipse cx="372" cy="112" rx="40" ry="26"/><ellipse cx="372" cy="112" rx="24" ry="14"/></g>
        <rect class="square" x="292" y="120" width="26" height="24" transform="rotate(-6 305 132)"/>
      </g>
      <path class="stream" d="M248 243C262 222 276 196 284 168S298 100 306 66"/>
      <text x="48" y="40">the sea · harbour</text>
      <text x="168" y="306">tjörnin</text><text class="water" x="190" y="332">lake</text>
      <text class="water" x="262" y="92" text-anchor="end">stream, under the street</text>
      <text x="320" y="264" transform="rotate(-72 320 264)">lækjargata</text>
      <text class="place" x="240" y="142" text-anchor="end">lækjartorg</text>
      <text class="place" x="432" y="96">arnarhóll</text>
      <text class="place" x="312" y="400" text-anchor="end">sóleyjargata</text>
      <g class="y1975"><g class="crowd"></g><path class="ring" d="M276 132C276 104 336 100 338 130S300 166 280 152"/><text x="46" y="172">1975 · about 25,000</text></g>
      <g class="y2025"><path class="walk" d="M330 392C300 350 262 330 262 300S268 250 280 220 300 160 318 136 350 118 372 112"/><g class="trail"></g><g class="crowd"></g>
        <path class="ring" d="M330 90C352 74 410 80 414 110S370 144 340 132"/><text x="430" y="150">2025</text></g>
      <text class="key" x="430" y="400">sketch, not to scale</text>
    </svg>`;
  }
  // People as their footprints, the same march as on the bank of the lake: each walks toward (tx, ty).
  const step = (x, y, deg, delay) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(0)})"><g class="foot" style="--d:${delay.toFixed(2)}s"><ellipse cx="2" rx="3.6" ry="2.1"/><circle cx="-3.6" r="1.6"/></g></g>`;
  function crowd(svg, sel, cx, cy, rx, ry, n, seed) {
    const R = rng(seed), g = svg.querySelector(sel);
    let s = '';
    for (let i = 0; i < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      s += step(x, y, Math.atan2(cy - y, cx - x) * 180 / Math.PI + (R() - .5) * 50, R() * .9); }
    g.innerHTML = s;
  }
  // The 2025 walk, one step after another along the route.
  function trail(svg) {
    const path = svg.querySelector('.walk'), len = path.getTotalLength();
    let s = '';
    for (let d = 4, side = 1; d < len - 8; d += 11, side = -side) { const p = path.getPointAtLength(d), q = path.getPointAtLength(d + 2), a = Math.atan2(q.y - p.y, q.x - p.x);
      s += step(p.x - Math.sin(a) * side * 4, p.y + Math.cos(a) * side * 4, a * 180 / Math.PI, 2.2 * d / len); }
    svg.querySelector('.y2025 .trail').innerHTML = s;
  }
  function route(el) {
    crowd(el, '.y1975 .crowd', 306, 134, 56, 40, 60, 5);
    crowd(el, '.y2025 .crowd', 372, 112, 60, 42, 75, 8);
    trail(el);
  }

  // ---------- the flyer ----------
  const flyer = {
    front: `<div class="flyer-face recto">
        <p class="small">24. október 1975</p>
        <h3>Kvenna&shy;frídagurinn</h3>
        <svg class="mark" viewBox="0 0 100 130" aria-hidden="true"><circle cx="50" cy="46" r="30"/><path d="M50 76V122M30 102H70"/></svg>
        <p class="pencil">women's day off</p>
        <p class="pencil small-note">no work, paid or unpaid. not in offices, not in factories, not at home.</p></div>`,
    back: `<div class="flyer-face verso">
        <p>90% of the women in Iceland stopped working.</p>
        <p>About 25,000 filled Lækjartorg.</p>
        <p>Their signs said “Equality at once” and “A day off, and then?”</p>
        <p>The men took the children to work.</p>
        <p class="red">They called it “the long Friday.”</p>
        <p>The footprints by the lake are this walk.</p></div>`
  };

  // ---------- on the desk ----------
  const plans = {
    prints:  { name:'Two photos from the harbour' },
    ranking: { name:'The ranking' },
    route:   { name:'Where they gathered' },
    flyer:   { name:'24 October 1975' },
    march:   { name:'Footprints of the march' }
  };
  function decorate(button, asset) {
    const id = asset.ice;
    button.classList.add('ice-art', 'ice-' + id);
    button.setAttribute('aria-label', plans[id].name);
    if (id === 'prints') button.innerHTML = print(2) + print(1);
    if (id === 'ranking') { button.innerHTML = ranking.top; button.append(tape()); }
    if (id === 'route') { button.innerHTML = '<div class="map-paper">' + map() + '</div>'; route(button); button.append(tape()); }
    if (id === 'flyer') { button.innerHTML = flyer.front; button.append(tape()); }
    if (id === 'march') { button.innerHTML = marchPrint(); slitPage(button, asset); }
  }

  // The four slits are cut in the page, not in the photo: they are lifted out of the sheet into a layer of their own that
  // stays where the photo was slipped in. Dragged away, the photo shows all four of its corners.
  function slitPage(button, asset) {
    requestAnimationFrame(() => {
      const desk = button.parentElement, cuts = button.querySelector('.slits');
      if (!desk || !cuts) return;
      const slot = document.createElement('div');
      slot.className = 'ice-slot';
      slot.setAttribute('aria-hidden', 'true');
      slot.append(cuts);
      slot.style.zIndex = button.style.zIndex;
      button.after(slot);
      // At rest the slits lie exactly where the sheet does. Once it is pulled out they stay put, and move only when the page is resized.
      // Neither the photo nor its slits may hang off the edge of the page: whatever would, is pushed back in.
      const keepIn = () => {
        const page = button.closest('main')?.getBoundingClientRect(), r = button.getBoundingClientRect(), m = 10;
        if (!page || !r.width) return;
        const [x = 0, y = 0] = button.style.translate.split(' ').map(v => parseFloat(v) || 0);
        const nx = Math.round(Math.max(page.left + m - (r.left - x), 0) + Math.min(page.right - m - (r.right - x), 0));
        const ny = Math.round(Math.max(page.top + m - (r.top - y), 0) + Math.min(page.bottom - m - (r.bottom - y), 0));
        if (nx !== x || ny !== y) button.style.translate = nx || ny ? `${nx}px ${ny}px` : '';
      };
      const sync = resized => {
        if (!button.isConnected) { watch.disconnect(); size.disconnect(); slot.remove(); return; }
        button.classList.toggle('out', !!asset.moved);
        keepIn();
        const st = button.style;
        if (!asset.moved)
          Object.assign(slot.style, { translate: st.translate, left: '50%', top: '50%', width: st.width,
            transform: `translate(-50%,-50%) translate(${st.getPropertyValue('--x')},${st.getPropertyValue('--y')}) rotate(${st.getPropertyValue('--r')})` });
        else if (resized === true) {                     // beside the text: follow the place publication.js keeps for this sheet
          const spot = asset.spot?.getBoundingClientRect(), d = desk.getBoundingClientRect();
          if (spot && spot.width >= (asset.room ?? 150))
            Object.assign(slot.style, { translate: '', left: spot.left - d.left + 'px', top: spot.top - d.top + 'px', width: spot.width + 'px', transform: `rotate(${asset.lean ?? 3}deg)` });
        }
      };
      // Let go near its slits, the photo slips back under them.
      button.addEventListener('pointerup', () => {
        if (!asset.moved) return;
        const a = button.getBoundingClientRect(), b = slot.getBoundingClientRect();
        if (Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2) > b.width * .45) return;
        asset.moved = false;
        button.style.translate = '';
        button.style.transition = 'transform .28s ease-out';
        desk.dispatchEvent(new Event('resettle'));          // publication.js lays it back in its place
        setTimeout(() => { button.style.transition = ''; sync(); }, 300);
      });
      const watch = new MutationObserver(() => sync()), size = new ResizeObserver(() => sync(true));
      watch.observe(button, { attributes: true, attributeFilter: ['style', 'class'] });
      watch.observe(desk, { childList: true });
      size.observe(desk); size.observe(document.querySelector('main') || desk);
      sync();
    });
  }

  // ---------- opened ----------
  const say = {
    prints: `<p>From the shore, the first night looked perfect: one clean band across the whole sky.</p>
      <p>The second night I watched for longer. The same sky split, slid and left gaps.</p>
      <p class="hint">Press a print to let it develop.</p>`,
    ranking: `<p>On paper, Iceland is first. The index scores work, education, health and politics. Unfolded, it shows what it leaves out.</p>`,
    route: `<div class="years"><button data-year="1975">1975</button><button data-year="2025">2025</button></div>
      <output aria-live="polite">Pick a year.</output>`,
    flyer: `<p>Press the flyer to turn it over.</p>`,
    march: `<p>Many women walking the same way, to be seen together.</p>
      <p>This picture was drawn for the page. It is not a photograph from the day.</p>
      <p class="hint">Press the photo to turn it over.</p>`
  };
  const years = {
    1975: '24 October 1975: about 25,000 women filled Lækjartorg, the main square.',
    2025: '24 October 2025: a history walk along the water. From Sóleyjargata past the lake, over the buried stream on Lækjargata, to the rally on Arnarhóll by the sea.'
  };
  const feet = { prints:'', ranking:foot(['wef','statice','ap']), route:foot(['natgeo','city']), flyer:foot(['natgeo','review']), march:'' };

  function show(dialog, asset) {
    const id = asset.ice, exhibit = dialog.querySelector('.exhibit'), caption = dialog.querySelector('.caption');
    dialog.classList.add('ice-view');
    dialog.dataset.ice = id;
    exhibit.className = 'exhibit ice-art ice-' + id;
    exhibit.removeAttribute('style');
    caption.querySelector('.words').textContent = plans[id].name;
    caption.querySelector('.more')?.remove();
    const more = document.createElement('div');
    more.className = 'more';
    more.innerHTML = say[id] + feet[id];
    caption.querySelector('.close').before(more);

    if (id === 'prints') {
      exhibit.innerHTML = '<div class="pair">' + print(1, 'night one') + print(2, 'night two') + '</div>';
      exhibit.querySelectorAll('.ice-print').forEach(p => p.onclick = () => {
        if (!p.classList.contains('developed') && typeof paperSounds !== 'undefined') paperSounds.tool('photo-image');   // the print comes up
        p.classList.add('developed');
      });
    }
    if (id === 'ranking') {
      exhibit.innerHTML = `<div class="fold">${ranking.top}<div class="flap"><div class="side">${ranking.bottom}</div><div class="side outside"></div></div></div>`;
      // group rule: what folds opens by itself once inspected, no one has to press it
      exhibit.classList.remove('opened'); setTimeout(() => exhibit.classList.add('opened'), 450);
    }
    if (id === 'route') {
      exhibit.innerHTML = '<div class="map-paper">' + map() + '</div>';
      route(exhibit);
      const out = more.querySelector('output');
      more.querySelectorAll('[data-year]').forEach(b => b.onclick = () => {
        const y = b.dataset.year;
        exhibit.dataset.year = y;
        more.querySelectorAll('[data-year]').forEach(o => o.classList.toggle('chosen', o === b));
        out.textContent = years[y] + ' The footprints by the lake are this walk.';
        const walk = exhibit.querySelector('.walk');              // draw the 2025 walk again each time
        walk.style.animation = 'none'; void walk.offsetWidth; walk.style.animation = '';
      });
    }
    if (id === 'march') {
      exhibit.innerHTML = `<div class="turnover">${marchPrint()}<div class="march-back"><p>reykjavík.</p><p>one pair of boots is easy to miss.</p><p>this many is not.</p></div></div>`;
      exhibit.onclick = () => exhibit.classList.toggle('turned');
    }
    if (id === 'flyer') {
      exhibit.innerHTML = `<div class="turnover">${flyer.front}${flyer.back}</div>`;
      exhibit.onclick = () => exhibit.classList.toggle('turned');
    }
  }
  // The red quote paper turns over, like the flyer: behind it, the sentence as she said it.
  function turn(dialog, copy) {
    const exhibit = dialog.querySelector('.exhibit'), paper = getComputedStyle(copy);
    dialog.classList.add('ice-view');
    dialog.dataset.ice = 'quote';
    const card = document.createElement('div'), back = document.createElement('div');
    card.className = 'quote-turn';
    back.className = 'quote-back';
    back.innerHTML = `<div><p class="said" lang="is">„mætum þar til við þurfum ekki að mæta lengur“</p>
      <p>said in Icelandic on Arnarhóll, 24 october 2025.</p>
      <p>fifty years on, she asked why they still had to be there.</p></div>`;
    for (const key of ['backgroundColor', 'backgroundImage', 'color', 'clipPath', 'borderRadius']) back.style[key] = paper[key];
    // the lace along its top edge: a copied canvas comes out empty, so its picture is drawn over again, on both sides
    const lace = document.querySelector('.desk .ice-lace');
    if (lace) for (const side of [copy, back]) {
      side.querySelector('.ice-lace')?.remove();
      const edge = lace.cloneNode();
      edge.getContext('2d').drawImage(lace, 0, 0);
      side.prepend(edge);
    }
    card.append(copy, back);
    exhibit.replaceChildren(card);
    exhibit.onclick = () => exhibit.classList.toggle('turned');
    const more = document.createElement('div');
    more.className = 'more';
    more.innerHTML = '<p>Press the paper to turn it over.</p>' + foot(['speech']);
    dialog.querySelector('.caption .close').before(more);
  }
  // Back to a plain picture: take off what show() put on.
  function reset(dialog) {
    if (!dialog.classList.contains('ice-view')) return;
    dialog.classList.remove('ice-view');
    delete dialog.dataset.ice;
    const exhibit = dialog.querySelector('.exhibit');
    exhibit.className = 'exhibit';
    exhibit.onclick = null;
    delete exhibit.dataset.year;
    dialog.querySelector('.caption .more')?.remove();
  }
  // After the story: a girl lying by the lake, drawn in pencil and washed in watercolour on the page itself.
  function lakeside() {
    const frame = document.createElement('iframe');
    frame.src = 'custom/iceland/lakeside.html';
    frame.className = 'lakeside-art';
    frame.loading = 'lazy';
    frame.title = 'Watercolour: a girl lying by the lake, watching the aurora';
    frame.tabIndex = -1;
    return frame;
  }
  return { decorate, show, turn, reset, lakeside };
})();
