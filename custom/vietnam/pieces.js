/* =========================================================================
   VIETNAM DESK PIECES  (Vietnam page, on the desk below the text)

   Four papers that do something when they are opened. Each one gives
   publication.js a face (what lies on the desk, which can be dragged) and a
   view (what the document viewer shows, which answers to clicks):

     postcard   the front of the house: clean tiles; turned over, the kitchen
     register   the family register (gia phả), a book: a dragon in clouds and the title
                page; turn the page to the family, where the daughter is only in pencil
     cup        the uncle's tea cup, an old photo: drink it and it is filled again,
                poured from outside the picture; nobody is seen doing it
     hours      a folded newspaper, TIN NHÀ: housework in one day, women and men,
                from the 2022 Time Use Survey; it opens when clicked

   Vietnamese words are set in a serif that has the accents; the hand-written
   notes are in English, in the site's hand (Reenie Beanie). Look: pieces.css.
   ========================================================================= */
const vietnamPieces = (() => {
  const VN = "'Times New Roman', Georgia, serif";      // has every Vietnamese accent (Georgia on Windows does not)
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  // ---------- 1. postcard: a gạch bông tile card you scratch ----------
  // The top is the clean tiles at the front door, the card under it the worn floor at the kitchen
  // end, both cut from the sketch in vietnam/ (seed 458103). Scratched, the door end hardly gives;
  // the kitchen end wears through, and what was said in the kitchen shows underneath.
  const front = `
    <div class="vn-card-front">
      <img src="assets/vietnam/scratch-door.jpg" alt="" draggable="false">
      <span class="vn-greeting"><small>greetings from</small>the front door</span>
    </div>`;
  const postcard = {
    face: () => `<div class="vn-postcard vn-on-desk">${front}<span class="vn-scratch-me">scratch me</span><i class="tape" data-hue="1" style="--tape-x:18%;--tape-turn:-28deg"></i></div>`,
    view(exhibit) {
      const card = el(`<div class="vn-postcard vn-scratch">
        <div class="vn-card-front">
          <img src="assets/vietnam/scratch-kitchen.jpg" alt="The worn, broken floor at the kitchen end" draggable="false">
          <div class="vn-kitchen-words" aria-hidden="true"><p>Is the rice ready?</p><p>Where’s my charger?</p><p>Did you call your mother?</p></div>
          <canvas role="img" aria-label="Clean patterned tiles. Scratch them: by the front door they hold, by the kitchen they wear away."></canvas>
          <span class="vn-greeting"><small>greetings from</small>the front door</span>
        </div></div>`);
      const canvas = card.querySelector('canvas'), ctx = canvas.getContext('2d'), tiles = new Image();
      let ready = false, last = null;
      const paint = () => {
        const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
        if (!r.width || ready) return;
        canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d);
        ctx.drawImage(tiles, 0, 0, canvas.width, canvas.height);
        ready = true;
      };
      tiles.onload = () => requestAnimationFrame(paint);
      tiles.src = 'assets/vietnam/scratch-door.jpg';
      new ResizeObserver(() => { if (!ready && tiles.complete) paint(); }).observe(canvas);
      // how easily the card wears, across it: the door end holds, the kitchen end gives
      const give = x => 0.035 + 0.86 * Math.pow(Math.min(1, Math.max(0, (x - 0.15) / 0.6)), 1.2);
      const scratch = (x, y) => {
        const W = canvas.width, H = canvas.height, k = give(x / W), r = W * 0.05;
        ctx.save(); ctx.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 14; i++) {
          const a = Math.random() * Math.PI * 2, d = Math.random() * r;
          ctx.globalAlpha = k * (0.5 + Math.random() * 0.5);
          ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.2 + Math.random() * 0.35), r * 0.14, Math.random() * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      };
      const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * canvas.width, (e.clientY - r.top) / r.height * canvas.height]; };
      canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); last = at(e); scratch(...last); card.classList.add('scratched'); };
      canvas.onpointermove = e => {
        if (!last) return;
        const [x, y] = at(e), n = Math.ceil(Math.hypot(x - last[0], y - last[1]) / (canvas.width * 0.01));
        for (let i = 1; i <= n; i++) scratch(last[0] + (x - last[0]) * i / n, last[1] + (y - last[1]) * i / n);
        last = [x, y];
      };
      canvas.onpointerup = canvas.onpointercancel = () => { last = null; };
      exhibit.append(card);
      return { ratio: 3 / 2, width: 78, hint: 'Scratch the card. By the front door the tiles hold; by the kitchen they wear away.' };
    }
  };

  // ---------- 2. the family register (gia phả): a bound book that opens to its title page ----------
  // Left page: a dragon in clouds (line art from "Dragon from Chinese Dragon Banner", CC0, Wikimedia
  // Commons, traced into ink lines). Right page: the title form, GIA PHẢ · TỘC HỌ, in a ruled frame.
  // Turning the right page shows the family tree; the daughter is only written in pencil.
  const H = text => typeof vnHand === 'function' ? vnHand(text) : text;   // custom/vietnam/hand.js
  const corners = `<i class="vn-corner tl"></i><i class="vn-corner tr"></i><i class="vn-corner bl"></i><i class="vn-corner br"></i>`;
  const dragonPage = `
    <div class="vn-page-in vn-dragon-page">
      <img src="assets/vietnam/register-dragon.webp" alt="" draggable="false">
    </div>`;
  const dots = n => `<span class="vn-dots-line" style="--n:${n}"></span>`;
  const titlePage = `
    <div class="vn-page-in vn-title-page">
      <div class="vn-frame">${corners}
        <h3>${H('GIA PHẢ')}</h3>
        <p class="vn-toc">${H('TỘC HỌ')}</p>
        <div class="vn-form">
          <p>${H('Lập ngày')} ${dots(3)} ${H('tháng')} ${dots(3)} ${H('năm')} ${dots(4)}</p>
          <p>${H('Người lập:')} <em class="vn-ink">${H('bác trai')}</em>${dots(5)} ${H('Đời thứ:')} ${dots(3)}</p>
          <p>${H('Tại:')} ${dots(20)}</p>
          <p>${dots(26)}</p><p>${dots(26)}</p><p>${dots(26)}</p>
        </div>
      </div>
      <span class="vn-turn" aria-hidden="true">turn the page</span>
    </div>`;
  const treeLeft = `
    <div class="vn-page-in vn-tree vn-tree-l">
      <svg class="vn-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 21.5V26.5M50 37.5V44.5M50 55V64H100"/></svg>
      <div class="vn-gen vn-g1"><b>${H('Tổ tiên')}</b><small>ancestors</small></div>
      <div class="vn-gen vn-g2"><b>${H('Ông bà')}</b><small>grandparents</small></div>
      <div class="vn-gen vn-g3"><b>${H('Bác trai')} <em>═ ${H('bác gái')}</em></b><small>uncle · aunt</small></div>
    </div>`;
  // nối dõi, in the red rubber stamp of the Afghanistan page (rubberStamp() in publication.js)
  const seal = () => typeof rubberStamp === 'function'
    ? `<span class="vn-ring">${rubberStamp(['the family line', 'carried on', '']).outerHTML}<b>${H('nối dõi')}</b></span>`
    : `<span class="vn-seal">${H('nối dõi')}</span>`;
  const treeRight = () => `
    <div class="vn-page-in vn-tree vn-tree-r">
      <svg class="vn-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 64H50V67H28V71"/><path class="vn-pencil-line" d="M50 67H72V71"/></svg>
      <p class="vn-next"><b>${H('Thế hệ sau')}</b><small>the next generation</small></p>
      <div class="vn-gen vn-son"><b>${H('Con trai')}</b><small>the son</small>${seal()}</div>
      <button class="vn-gen vn-daughter" aria-pressed="false"><b>${H('Con gái')}</b><small>the daughter</small>
        <span class="vn-pencil-note">${H('con người ta')}?</span></button>
    </div>`;
  const register = {
    face: () => `<div class="vn-book vn-on-desk"><div class="vn-page vn-left">${dragonPage}</div><div class="vn-page vn-right">${titlePage}</div></div>`,
    view(exhibit) {
      const book = el(`<div class="vn-book vn-book-big">
        <div class="vn-page vn-left">${dragonPage}</div>
        <div class="vn-page vn-right vn-under">${treeRight()}</div>
        <div class="vn-leaf" role="button" tabindex="0" aria-label="Turn the page">
          <div class="vn-page vn-front">${titlePage}</div><div class="vn-page vn-back">${treeLeft}</div></div></div>`);
      const leaf = book.querySelector('.vn-leaf'), daughter = book.querySelector('.vn-daughter');
      const turn = () => { const on = book.classList.toggle('turned'); leaf.setAttribute('aria-label', on ? 'Turn the page back' : 'Turn the page'); };
      leaf.onclick = turn;
      leaf.onpointerdown = () => { leaf.dataset.mouse = ''; };
      leaf.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } };
      daughter.tabIndex = -1;
      daughter.onclick = e => {
        e.stopPropagation();
        if (!book.classList.contains('turned')) return;
        const now = book.classList.toggle('inked');
        daughter.setAttribute('aria-pressed', now);
      };
      book.addEventListener('transitionend', e => { if (e.target === leaf) daughter.tabIndex = book.classList.contains('turned') ? 0 : -1; });
      exhibit.append(book);
      return { ratio: 1.46, width: 88, hint: 'Click the right-hand page to turn it. Then click the daughter’s name to write it in ink.' };
    }
  };

  // ---------- 3. the tea cup: drawn in pencil and watercolour, a new one on every visit ----------
  // A blue-and-white tea cup of the kind in almost any Vietnamese house, drawn by code on cream paper:
  // graphite outlines gone over a few times, hatched shading, and cobalt washes for the glaze pattern
  // (a band of scrolls under the rim, a few sprays of leaves and a cloud on the side, waves at the foot).
  // Its pattern and the hand that draws it change with each visit (CUP_SEED). Tea is poured into it
  // with a waterbrush: an unsteady stroke of tea from above the paper, pooling into a wash in the cup.
  const CW = 760, CH = 812;                                  // the drawing, in its own pixels
  const RIM = { x: 380, y: 296, rx: 304, ry: 70 };           // the mouth of the cup
  const FOOT = { y: 652, rx: 142, ry: 26, h: 36 };
  const CUP_SEED = Math.floor(Math.random() * 1e6);
  const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // The outside of the bowl, as a path: down the left from the rim to the foot, back up the right.
  const bowl = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(RIM.x - RIM.rx, RIM.y);
    ctx.bezierCurveTo(RIM.x - RIM.rx + 6, RIM.y + 190, RIM.x - FOOT.rx - 40, FOOT.y - 40, RIM.x - FOOT.rx, FOOT.y);
    ctx.ellipse(RIM.x, FOOT.y, FOOT.rx, FOOT.ry, 0, Math.PI, 0, true);
    ctx.bezierCurveTo(RIM.x + FOOT.rx + 40, FOOT.y - 40, RIM.x + RIM.rx - 6, RIM.y + 190, RIM.x + RIM.rx, RIM.y);
    ctx.ellipse(RIM.x, RIM.y, RIM.rx, RIM.ry, 0, 0, Math.PI, false);
    ctx.closePath();
  };
  // a pencil line: the same path drawn a few times, each a little off, light and grey
  const pencil = (ctx, r, trace, passes = 3, alpha = 0.32, width = 1.3) => {
    for (let p = 0; p < passes; p++) {
      ctx.save();
      ctx.translate((r() - 0.5) * 2.4, (r() - 0.5) * 2.4);
      ctx.strokeStyle = `rgba(58,54,60,${alpha * (0.6 + r() * 0.5)})`; ctx.lineWidth = width * (0.7 + r() * 0.6);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      trace(ctx); ctx.stroke();
      ctx.restore();
    }
  };
  // a watercolour mark: a shape laid down several times, slightly moved, thin; the pigment gathers at its edge
  const wash = (ctx, r, shape, rgb, alpha = 0.16, layers = 5) => {
    for (let k = 0; k < layers; k++) {
      ctx.save();
      ctx.translate((r() - 0.5) * 3, (r() - 0.5) * 3);
      ctx.fillStyle = `rgba(${rgb},${alpha * (0.6 + r() * 0.6)})`;
      shape(ctx, r); ctx.fill();
      if (k === layers - 1) { ctx.strokeStyle = `rgba(${rgb},${alpha * 1.6})`; ctx.lineWidth = 1.1; ctx.stroke(); }
      ctx.restore();
    }
  };
  const COBALT = '44,70,132', TEA = '120,74,34', SHADE = '96,84,96';
  function drawCup(seed) {
    const canvas = document.createElement('canvas'); canvas.width = CW; canvas.height = CH;
    const ctx = canvas.getContext('2d'), r = rand(seed + 1);
    // the paper: a cream sheet with a soft torn edge and a little tooth
    ctx.save();
    ctx.shadowColor = 'rgba(40,26,18,.28)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.beginPath();
    const edge = (x0, y0, x1, y1) => { for (let i = 0; i <= 40; i++) { const t = i / 40; ctx.lineTo(x0 + (x1 - x0) * t + (r() - .5) * 3, y0 + (y1 - y0) * t + (r() - .5) * 3); } };
    ctx.moveTo(16, 14); edge(16, 14, CW - 18, 16); edge(CW - 18, 16, CW - 16, CH - 20); edge(CW - 16, CH - 20, 18, CH - 18); edge(18, CH - 18, 16, 14);
    ctx.fillStyle = '#F1E8D6'; ctx.fill();
    ctx.restore();
    for (let i = 0; i < 2600; i++) { ctx.fillStyle = `rgba(${r() < .5 ? '120,100,80' : '255,255,250'},${0.05 + r() * 0.06})`; ctx.fillRect(18 + r() * (CW - 36), 16 + r() * (CH - 36), 1.4, 1.4); }
    // its shadow on the table: a grey-rose wash
    wash(ctx, r, c => { c.beginPath(); c.ellipse(RIM.x + 26, FOOT.y + 18, FOOT.rx * 1.9, FOOT.ry * 1.6, 0, 0, Math.PI * 2); }, '150,120,126', 0.07, 4);
    // the glaze: white with the faintest warm shade on the right, in the bowl
    ctx.save(); bowl(ctx); ctx.clip();
    const g = ctx.createLinearGradient(RIM.x - RIM.rx, 0, RIM.x + RIM.rx, 0);
    g.addColorStop(0, 'rgba(250,247,240,.9)'); g.addColorStop(0.65, 'rgba(244,240,232,.9)'); g.addColorStop(1, 'rgba(200,196,200,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    // the pattern on the outside
    const bandY = RIM.y + 24;
    for (let x = RIM.x - RIM.rx + 10; x < RIM.x + RIM.rx; x += 30 + r() * 10) {          // scrolls under the rim
      const y = bandY + Math.sin((x - RIM.x) / RIM.rx * Math.PI / 2) * 0 + 6 + (Math.abs(x - RIM.x) / RIM.rx) ** 2 * -10;
      wash(ctx, r, c => { c.beginPath(); c.ellipse(x, y + 10, 13, 9, 0, 0, Math.PI * 2); c.moveTo(x + 13, y + 10); c.ellipse(x + 3, y + 8, 6, 4, 0, 0, Math.PI * 2); }, COBALT, 0.13, 3);
    }
    ctx.strokeStyle = `rgba(${COBALT},.5)`; ctx.lineWidth = 2.2;
    for (const dy of [0, 34]) { ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y + 6 + dy, RIM.rx - 3 - dy * 0.3, RIM.ry, 0, Math.PI * .04, Math.PI * .96); ctx.stroke(); }
    const sprays = 2 + Math.floor(r() * 3);                                                 // sprays of leaves, a branch
    for (let s = 0; s < sprays; s++) {
      const cx = RIM.x - 205 + (410 / Math.max(1, sprays - 1)) * s + (r() - .5) * 40, cy = 488 + (r() - .5) * 60;
      ctx.strokeStyle = `rgba(${COBALT},.55)`; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx - 48, cy + 48); ctx.quadraticCurveTo(cx - 12, cy - 12 + r() * 12, cx + 56, cy - 44); ctx.stroke();
      for (let l = 0; l < 7; l++) {
        const t = l / 7, lx = cx - 48 + 104 * t, ly = cy + 48 - 92 * t, a = (r() - .5) * 2.4 + (l % 2 ? 0.8 : -0.8), len = 22 + r() * 16;
        wash(ctx, r, c => { c.beginPath(); c.ellipse(lx + Math.cos(a) * len / 2, ly + Math.sin(a) * len / 2, len / 2, len / 5, a, 0, Math.PI * 2); }, COBALT, 0.2, 4);
      }
    }
    const cl = { x: RIM.x + (r() - .5) * 260, y: 430 + r() * 50 };                          // a cloud
    wash(ctx, r, c => { c.beginPath(); for (const [dx, dy, rr] of [[-24, 0, 16], [0, -8, 19], [24, 0, 15], [6, 10, 16]]) { c.moveTo(cl.x + dx + rr, cl.y + dy); c.arc(cl.x + dx, cl.y + dy, rr, 0, Math.PI * 2); } }, COBALT, 0.12, 5);
    for (let x = RIM.x - FOOT.rx - 60; x < RIM.x + FOOT.rx + 60; x += 22) {                  // waves at the foot
      ctx.strokeStyle = `rgba(${COBALT},${.32 + r() * .2})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, FOOT.y - 38 + (r() - .5) * 4, 10, Math.PI, Math.PI * 2); ctx.stroke();
    }
    // pencil shading on the turned-away side: hatching
    ctx.strokeStyle = `rgba(${SHADE},.24)`; ctx.lineWidth = 1;
    for (let i = 0; i < 150; i++) { const x = RIM.x + 100 + r() * 210, y = RIM.y + 30 + r() * 340; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 + r() * 10, y - 28 - r() * 8); ctx.stroke(); }
    ctx.strokeStyle = `rgba(${SHADE},.12)`;
    for (let i = 0; i < 60; i++) { const x = RIM.x + 170 + r() * 150, y = RIM.y + 60 + r() * 280; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18, y - 24); ctx.stroke(); }   // cross-hatching in the deepest shade
    ctx.restore();
    // inside the cup: the far wall in light shade
    ctx.save(); ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y, RIM.rx - 6, RIM.ry - 5, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#F7F3EA'; ctx.fillRect(0, 0, CW, CH);
    ctx.strokeStyle = `rgba(${SHADE},.13)`;
    for (let i = 0; i < 46; i++) { const x = RIM.x - RIM.rx + r() * RIM.rx * 2, y = RIM.y - RIM.ry + r() * RIM.ry; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y + 14); ctx.stroke(); }
    ctx.strokeStyle = `rgba(${COBALT},.45)`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y + 3, RIM.rx - 20, RIM.ry - 10, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.restore();
    // the pencil outlines, last
    pencil(ctx, r, c => { bowl(c); }, 4, 0.5, 1.5);
    pencil(ctx, r, c => { c.beginPath(); c.ellipse(RIM.x, RIM.y, RIM.rx, RIM.ry, 0, 0, Math.PI * 2); }, 4, 0.52, 1.4);
    pencil(ctx, r, c => { c.beginPath(); c.ellipse(RIM.x, RIM.y + 2, RIM.rx - 7, RIM.ry - 6, 0, Math.PI, Math.PI * 2); }, 2, 0.25, 1);
    pencil(ctx, r, c => { c.beginPath(); c.ellipse(RIM.x, FOOT.y + FOOT.h, FOOT.rx - 4, FOOT.ry, 0, 0, Math.PI); c.moveTo(RIM.x - FOOT.rx, FOOT.y); c.lineTo(RIM.x - FOOT.rx + 4, FOOT.y + FOOT.h); c.moveTo(RIM.x + FOOT.rx, FOOT.y); c.lineTo(RIM.x + FOOT.rx - 4, FOOT.y + FOOT.h); }, 3, 0.34, 1.3);
    return canvas;
  }
  let cupArt = null;
  const art = () => cupArt || (cupArt = drawCup(CUP_SEED));
  // the desk face: a canvas filled with the drawing once it is on the page
  const paintFaces = () => document.querySelectorAll('canvas[data-vn-cup]:not([data-done])').forEach(c => {
    c.width = CW; c.height = CH; c.getContext('2d').drawImage(art(), 0, 0); c.dataset.done = '';
  });
  // the waterbrush: a stroke of tea laid as many soft dabs along a wavering line, thinning as it falls
  const brush = (ctx, x0, y0, x1, y1, w, t, alpha) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = x0 + (x1 - x0) * k + Math.sin(t * 9 + k * 14) * 3 * k, y = y0 + (y1 - y0) * k;
      const ww = w * (1 - 0.45 * k) * (0.75 + 0.25 * Math.sin(k * 31 + t * 5));
      if ((Math.sin(k * 57 + t * 11) + 1) * 0.5 < 0.08) continue;                          // a dry skip in the brush
      ctx.fillStyle = `rgba(${TEA},${alpha * (0.4 + 0.3 * Math.sin(k * 19 + t * 3))})`;
      ctx.beginPath(); ctx.ellipse(x, y, ww, ww * 1.6, 0, 0, Math.PI * 2); ctx.fill();
    }
  };
  const cup = {
    face: () => { requestAnimationFrame(paintFaces); return `<div class="vn-cup-art vn-on-desk"><canvas data-vn-cup aria-hidden="true"></canvas></div>`; },
    view(exhibit) {
      const box = el(`<div class="vn-cup-art vn-pour" role="button" tabindex="0" aria-label="A blue-and-white tea cup, drawn in pencil and watercolour. Click to drink it.">
        <p class="vn-cup-action" aria-live="polite">full.</p>
        <div class="vn-cup-lift"><canvas class="vn-cup-paper" aria-hidden="true"></canvas><canvas class="vn-cup-tea" aria-hidden="true"></canvas></div>
        <p class="vn-cup-count" aria-live="polite">click to drink it</p></div>`);
      const paper = box.querySelector('.vn-cup-paper'), canvas = box.querySelector('.vn-cup-tea'), ctx = canvas.getContext('2d');
      paper.width = CW; paper.height = CH; paper.getContext('2d').drawImage(art(), 0, 0);
      canvas.width = CW; canvas.height = CH;
      const action = box.querySelector('.vn-cup-action'), count = box.querySelector('.vn-cup-count');
      let level = 1, target = 1, stream = 0, fills = 0, busy = false, t0 = performance.now();
      const bloom = rand(CUP_SEED + 7);
      const blooms = Array.from({ length: 7 }, () => [(bloom() - .5) * 1.5, (bloom() - .5) * 0.9, 0.1 + bloom() * 0.16]);
      const draw = (now) => {
        if (!box.isConnected) return;
        requestAnimationFrame(draw);
        const t = (now - t0) / 1000;
        level += (target - level) * (target > level ? 0.02 : 0.06);
        ctx.clearRect(0, 0, CW, CH);
        const sy = RIM.y + RIM.ry * 0.25 + (1 - level) * RIM.ry * 2.2, srx = RIM.rx * (0.84 + 0.12 * level), sry = RIM.ry * (0.78 + 0.12 * level);
        if (level > 0.03) {                                   // the tea: a wash that pools, darker at its edge, with blooms
          ctx.save();
          ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y + 2, RIM.rx - 8, RIM.ry - 6, 0, 0, Math.PI * 2); ctx.clip();
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = `rgba(${TEA},${0.2 * Math.min(1, level * 1.4)})`;
            ctx.beginPath(); ctx.ellipse(RIM.x + Math.sin(k * 2.1) * 3, sy + Math.cos(k * 1.7) * 2, srx * (0.97 + k * 0.01), sry * (0.95 + k * 0.015), 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.strokeStyle = `rgba(${TEA},${0.45 * level})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(RIM.x, sy, srx, sry, 0, 0, Math.PI * 2); ctx.stroke();
          for (const [bx, by, br] of blooms) {                // backruns: paler blooms where the water spread
            ctx.fillStyle = `rgba(250,236,210,${0.14 * level})`;
            ctx.beginPath(); ctx.ellipse(RIM.x + bx * srx, sy + by * sry, br * srx, br * sry * 1.4, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        if (stream > 0.02) brush(ctx, RIM.x + RIM.rx * 0.16, 14, RIM.x + RIM.rx * 0.13, sy, 7 * stream, t, 0.55 * stream);
        const hot = Math.max(0, level - 0.85) / 0.15 * (1 - stream);
        if (hot > 0.01) {                                      // steam: three pencil curls
          ctx.strokeStyle = `rgba(110,104,110,${0.3 * hot})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            const x0 = RIM.x + (k - 1) * RIM.rx * 0.34, ph = t * 0.8 + k * 2.1;
            ctx.beginPath(); ctx.moveTo(x0, sy - 6);
            for (let j = 1; j <= 14; j++) ctx.lineTo(x0 + Math.sin(ph + j * 0.5) * 12 * (j / 14), sy - 6 - j * 13);
            ctx.stroke();
          }
        }
      };
      requestAnimationFrame(draw);
      const wait = ms => new Promise(res => setTimeout(res, ms));
      const say = (what, note) => { action.textContent = what; count.textContent = note; };
      const drink = async () => {
        if (busy) return;
        busy = true;
        say('drunk.', 'he drinks it without looking up');
        target = 0; await wait(1100);
        box.classList.add('lifted');                          // he lifts the empty cup a little, without looking
        say('lifted.', 'the empty cup, raised a little, without a word');
        await wait(1500);
        box.classList.remove('lifted');
        say('poured.', 'from somewhere outside the picture');
        target = 1;
        for (let i = 0; i <= 10; i++) { stream = i / 10; await wait(30); }
        await wait(2400);
        for (let i = 10; i >= 0; i--) { stream = i / 10; await wait(30); }
        fills++;
        say('full.', `filled ${fills} ${fills === 1 ? 'time' : 'times'}. nobody seen.`);
        busy = false;
      };
      box.onclick = drink;
      box.onpointerdown = () => { box.dataset.mouse = ''; };
      box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drink(); } };
      exhibit.append(box);
      return { ratio: CW / CH, width: 46, hint: 'Click the cup to drink it, the way the uncle does.' };
    }
  };

  // ---------- 6. housework in one day, women and men: a newspaper, folded, that opens ----------
  // UN Viet Nam (2024), from the General Statistics Office's 2022 Time Use Survey:
  // 92% of women and 55% of men do housework on a given day; those who do spend about
  // 3 hours (women) and 1.7 hours (men) on it. The weekly figures are those hours × 7.
  const HOURS = [
    { who: 'women', share: 92, hours: 3, ink: '#823730' },
    { who: 'men', share: 55, hours: 1.7, ink: '#4E6079' }
  ];
  const dotGrid = ({ who, share, ink }) =>
    `<div class="vn-np-dots" style="--ink:${ink}" aria-label="${share} in 100 ${who} do housework on a given day">${Array.from({ length: 100 }, (_, k) => `<i class="${k < share ? 'on' : ''}"></i>`).join('')}</div>`;
  const clock = ({ who, hours, ink }) => {
    const a = hours / 24 * Math.PI * 2, x = 50 + 40 * Math.sin(a), y = 50 - 40 * Math.cos(a);
    return `<svg class="vn-np-clock" viewBox="0 0 100 100" aria-label="${who}: about ${hours} hours of the day's 24">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#2A1A14" stroke-width="1.6"/>
      ${Array.from({ length: 24 }, (_, h) => { const b = h / 24 * Math.PI * 2; return `<path d="M${(50 + 35 * Math.sin(b)).toFixed(1)} ${(50 - 35 * Math.cos(b)).toFixed(1)}L${(50 + 40 * Math.sin(b)).toFixed(1)} ${(50 - 40 * Math.cos(b)).toFixed(1)}" stroke="#2A1A14" stroke-width="${h % 6 ? 0.8 : 1.8}"/>`; }).join('')}
      <path d="M50 50L50 10A40 40 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}Z" fill="${ink}" opacity=".85"/></svg>`;
  };
  const greek = n => `<span class="vn-greek">${Array.from({ length: n }, () => '<i></i>').join('')}</span>`;
  const npTop = `
    <div class="vn-np-half vn-np-top">
      <header class="vn-mast"><span class="vn-ear" class="vn-vi">Số đặc biệt<small>special issue</small></span>
        <h3>TIN NHÀ</h3>
        <span class="vn-ear" class="vn-vi">Giá: 0 đồng<small>price: nothing</small></span></header>
      <p class="vn-dateline"><span>THE HOUSE NEWS</span><span>every day · in every house</span><span>Time Use Survey 2022</span></p>
      <h4 class="vn-head">92 in 100 women do the housework, every day</h4>
      <p class="vn-deck">For men it is 55 in 100. Those who do it spend about <b>3 hours</b> a day on it if they are women, <b>1.7</b> if they are men.</p>
      <div class="vn-np-row">
        <div class="vn-np-col vn-np-lead"><p><span class="vn-drop">T</span>he survey asked people across Viet Nam how they spent their time, and counted the unpaid work of keeping a house as well as paid work.</p><p>More than nine women in ten did some housework on the day they were asked. Just over half of the men did.</p>${greek(5)}</div>
        <div class="vn-np-col"><h5>who does it</h5>${dotGrid(HOURS[0])}<p class="vn-np-cap"><b>women</b> · 92 in 100</p></div>
        <div class="vn-np-col"><h5>&nbsp;</h5>${dotGrid(HOURS[1])}<p class="vn-np-cap"><b>men</b> · 55 in 100</p></div>
      </div>
    </div>`;
  const npBottom = `
    <div class="vn-np-half vn-np-bottom">
      <div class="vn-np-row">
        <div class="vn-np-col"><h5>how long</h5><div class="vn-np-clocks">${clock(HOURS[0])}${clock(HOURS[1])}</div>
          <p class="vn-np-cap">a day, for those who do it: <b>3 h</b> women · <b>1.7 h</b> men</p></div>
        <div class="vn-np-col"><h5>over a week</h5>
          <div class="vn-np-bars"><p><span>women</span><i style="--v:21;--ink:#823730"></i><b>21 h</b></p><p><span>men</span><i style="--v:11.9;--ink:#4E6079"></i><b>11.9 h</b></p></div>
          <p class="vn-np-cap">if it is every day, as it is for most of the women</p></div>
        <div class="vn-np-col vn-np-ads"><h5 class="vn-vi">Rao vặt · small ads</h5>
          <p class="vn-ad" class="vn-vi"><b>CẦN NGƯỜI</b> nấu cơm, rửa bát, lau nhà. 3 giờ mỗi ngày. Không lương. Không nghỉ.<small>Wanted: someone to cook, wash up and mop. 3 hours a day. No pay. No days off.</small></p>
          ${greek(4)}</div>
      </div>
      <blockquote class="vn-np-quote">“Who has time to be tired?”<cite>— the aunt, in the kitchen, after a day at work</cite></blockquote>
      <p class="vn-np-source">Source: UN Viet Nam (2024), <i>Unlocking Gender Equality for Inclusive Growth</i>, from the General Statistics Office’s 2022 Time Use Survey. A week is a day’s hours × 7.</p>
    </div>`;
  const hours = {
    face: () => `<div class="vn-news vn-on-desk"><div class="vn-np-fold">${npTop}</div></div>`,
    view(exhibit) {
      const box = el(`<div class="vn-news vn-news-big" role="button" tabindex="0" aria-label="A folded newspaper. Click to open it.">
        <div class="vn-np-page">${npTop}<div class="vn-np-flap">${npBottom}</div></div></div>`);
      const toggle = () => { const open = box.classList.toggle('open'); box.setAttribute('aria-label', open ? 'The newspaper, open. Click to fold it.' : 'A folded newspaper. Click to open it.'); };
      box.onclick = toggle;
      box.onpointerdown = () => { box.dataset.mouse = ''; };
      box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
      exhibit.append(box);
      setTimeout(() => { if (box.isConnected && !box.classList.contains('open')) toggle(); }, 450);
      return { ratio: 0.74, width: 52, hint: 'Click the newspaper to fold it and open it again.' };
    },
    sources: [['https://vietnam.un.org/en/download/184954/295225', 'UN Viet Nam (2024), Unlocking Gender Equality for Inclusive Growth · GSO 2022 Time Use Survey']]
  };

  return { postcard, register, cup, hours, pick };
})();
