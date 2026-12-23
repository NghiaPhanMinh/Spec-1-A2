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
      <img src="countries/vietnam/images/scratch-door.jpg" alt="" draggable="false">
      <span class="vn-greeting"><small>greetings from</small>the front door</span>
    </div>`;
  const postcard = {
    face: () => `<div class="vn-postcard vn-on-desk">${front}<span class="vn-scratch-me">scratch me</span><i class="tape" data-hue="1" style="--tape-x:18%;--tape-turn:-28deg"></i></div>`,
    view(exhibit) {
      const card = el(`<div class="vn-postcard vn-scratch">
        <div class="vn-card-front">
          <img src="countries/vietnam/images/scratch-kitchen.jpg" alt="The worn, broken floor at the kitchen end" draggable="false">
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
      tiles.src = 'countries/vietnam/images/scratch-door.jpg';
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
  const H = text => typeof vnHand === 'function' ? vnHand(text) : text;   // countries/vietnam/hand.js
  const corners = `<i class="vn-corner tl"></i><i class="vn-corner tr"></i><i class="vn-corner bl"></i><i class="vn-corner br"></i>`;
  const dragonPage = `
    <div class="vn-page-in vn-dragon-page">
      <img src="countries/vietnam/images/register-dragon.webp" alt="" draggable="false">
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

  // ---------- 3. the tea cup: painted in watercolour, a new one on every visit ----------
  // A flared, lobed blue-and-white tea cup of the kind in almost any Vietnamese house, painted by code
  // on cream paper: a porcelain body in soft grey washes, divided into panels where the lobes meet, each
  // panel painted in cobalt round the curve (a flowering branch, a landscape, bamboo), waves at the foot,
  // and a dense band of waves inside the lip. Which panel shows what, and the hand that paints it,
  // change with each visit (CUP_SEED).
  // Tea is poured into it with a waterbrush: an unsteady stroke from above the paper, pooling as a wash.
  const CW = 760, CH = 812;                                  // the painting, in its own pixels
  const RIM = { x: 380, y: 258, rx: 300, ry: 66 };           // the mouth of the cup
  const FOOT = { y: 640, rx: 186, ry: 34, h: 26 };
  const CUP_SEED = Math.floor(Math.random() * 1e6);
  // the photo on its mount: the scene, in the cup's coordinates, is scaled (S) and moved (OX, OY) into it
  const MOUNT = { x0: 22, y0: 16, x1: CW - 22, y1: CH - 18 }, PHOTO = { x: 58, y: 52, w: CW - 116, h: CH - 118 };
  const S = 0.82, OX = CW / 2 - RIM.x * S, OY = PHOTO.y + PHOTO.h * .5 - 452 * S;
  const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const COBALT = '34,58,124', DEEP = '22,36,88', TEA = '104,62,22';
  // the left outline of the bowl, rim (t = 0) to foot (t = 1)
  const B = [[RIM.x - RIM.rx, RIM.y], [RIM.x - RIM.rx + 34, RIM.y + 120], [RIM.x - FOOT.rx - 30, FOOT.y - 120], [RIM.x - FOOT.rx, FOOT.y]];   // straight, flaring walls
  const bez = (t, k) => (1 - t) ** 3 * B[0][k] + 3 * (1 - t) ** 2 * t * B[1][k] + 3 * (1 - t) * t * t * B[2][k] + t ** 3 * B[3][k];
  // a point on the outside of the bowl: u is the angle round it (0 faces us), t the height (0 rim, 1 foot)
  const at = (u, t) => { const R = RIM.x - bez(t, 0), e = R * RIM.ry / RIM.rx; return [RIM.x + R * Math.sin(u), bez(t, 1) + e * Math.cos(u)]; };
  const bowl = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(...B[0]); ctx.bezierCurveTo(...B[1], ...B[2], ...B[3]);
    ctx.ellipse(RIM.x, FOOT.y, FOOT.rx, FOOT.ry, 0, Math.PI, 0, true);
    ctx.bezierCurveTo(2 * RIM.x - B[2][0], B[2][1], 2 * RIM.x - B[1][0], B[1][1], 2 * RIM.x - B[0][0], B[0][1]);
    ctx.ellipse(RIM.x, RIM.y, RIM.rx, RIM.ry, 0, 0, Math.PI, false);
    ctx.closePath();
  };
  // the lobed rim: eight soft lobes round the mouth
  const lobed = (ctx, k = 1, dy = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2, r = 1 + 0.024 * Math.pow(Math.abs(Math.cos(4 * a)), 0.6); ctx.lineTo(RIM.x + Math.cos(a) * RIM.rx * k * r, RIM.y + dy + Math.sin(a) * RIM.ry * k * r); }
    ctx.closePath();
  };
  function drawCup(seed) {
    const canvas = document.createElement('canvas'); canvas.width = CW; canvas.height = CH;
    const out = canvas.getContext('2d'), r = rand(seed + 1);
    // first the scene, as a photograph would have caught it (a cup on the tea table, a wall behind),
    // drawn in the cup's own coordinates and fitted into the photo; then painted over (paintPhoto); then mounted
    const scene = document.createElement('canvas'); scene.width = PHOTO.w; scene.height = PHOTO.h;
    const ctx = scene.getContext('2d');
    ctx.setTransform(S, 0, 0, S, OX - PHOTO.x, OY - PHOTO.y);
    // a brush: soft round dabs along a path, swelling and thinning, foreshortened round the cup
    const dabs = (c, pts, w0, w1, rgb, alpha) => {
      for (let i = 0; i < pts.length; i++) {
        const k = i / Math.max(1, pts.length - 1), w = 1.45 * (w0 + (w1 - w0) * k) * (0.8 + 0.4 * Math.sin(k * 7 + r() * 0.5));
        c.fillStyle = `rgba(${rgb},${Math.min(0.9, alpha * 1.5) * (0.6 + r() * 0.4)})`;
        c.beginPath(); c.arc(pts[i][0], pts[i][1], Math.max(0.5, w * pts[i][2]), 0, Math.PI * 2); c.fill();
      }
    };
    const path = (list, n = 40) => {                        // a curve through (u, t) points, as screen points
      const out = [];
      for (let i = 0; i < list.length - 1; i++) for (let j = 0; j < n; j++) {
        const k = j / n, u = list[i][0] + (list[i + 1][0] - list[i][0]) * k, t = list[i][1] + (list[i + 1][1] - list[i][1]) * k;
        if (Math.cos(u) < 0.06) continue;
        const [x, y] = at(u, t); out.push([x, y, Math.sqrt(Math.cos(u))]);
      }
      return out;
    };
    // a wash: a ragged blot laid a few times, pigment gathering at the edge
    const blot = (c, u, t, ru, rt, rgb, alpha, layers = 4) => {
      if (Math.cos(u) < 0.1) return;
      for (let l = 0; l < layers; l++) {
        c.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = i / 24 * Math.PI * 2, j = 0.78 + r() * 0.36;
          const [x, y] = at(u + Math.cos(a) * ru * j, t + Math.sin(a) * rt * j); c.lineTo(x, y);
        }
        c.fillStyle = `rgba(${rgb},${Math.min(0.8, alpha * 1.7) * (0.5 + r() * 0.5)})`; c.fill();
        if (l === layers - 1) { c.strokeStyle = `rgba(${rgb},${Math.min(0.9, alpha * 2.4)})`; c.lineWidth = 1.4; c.stroke(); }
      }
    };
    // the wall: old plaster, warm, the light coming from a window up on the left
    const wall = ctx.createLinearGradient(-40, 0, 820, 520);
    wall.addColorStop(0, '#CFC0A4'); wall.addColorStop(.45, '#A99677'); wall.addColorStop(1, '#5E4D3C');
    ctx.fillStyle = wall; ctx.fillRect(-60, -60, 900, 600);
    for (let i = 0; i < 40; i++) {                            // stains and patches in the plaster
      ctx.fillStyle = `rgba(${r() < .5 ? '90,70,50' : '235,222,196'},${0.04 + r() * 0.06})`;
      ctx.beginPath(); ctx.ellipse(-40 + r() * 860, -40 + r() * 520, 20 + r() * 90, 14 + r() * 60, r() * 3, 0, Math.PI * 2); ctx.fill();
    }
    const glow = ctx.createRadialGradient(90, 60, 10, 90, 60, 460);   // the window's light
    glow.addColorStop(0, 'rgba(255,244,214,.42)'); glow.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = glow; ctx.fillRect(-60, -60, 900, 600);
    // the tea table: dark lacquered wood, its back edge a little below the rim, the grain running across
    const TOP = 470;
    const wood = ctx.createLinearGradient(0, TOP, 0, 900);
    wood.addColorStop(0, '#4A2E20'); wood.addColorStop(.25, '#6B4330'); wood.addColorStop(1, '#3A2218');
    ctx.fillStyle = wood; ctx.fillRect(-60, TOP, 900, 460);
    ctx.fillStyle = 'rgba(30,18,12,.55)'; ctx.fillRect(-60, TOP - 3, 900, 6);   // its edge
    ctx.fillStyle = 'rgba(214,170,120,.35)'; ctx.fillRect(-60, TOP + 3, 900, 2);
    for (let i = 0; i < 70; i++) {                             // the grain, wider apart towards us
      const y = TOP + 8 + Math.pow(r(), 1.4) * 420, wv = r() * 6, ph = r() * 9;
      ctx.strokeStyle = `rgba(${r() < .6 ? '34,20,13' : '150,104,70'},${0.12 + r() * 0.18})`; ctx.lineWidth = 0.8 + r() * 1.8;
      ctx.beginPath(); for (let x = -60; x <= 840; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.012 + ph) * wv); ctx.stroke();
    }
    const sheen = ctx.createLinearGradient(-60, 0, 840, 0);    // the window again, a sheen along the lacquer
    sheen.addColorStop(0, 'rgba(255,226,180,.22)'); sheen.addColorStop(.4, 'rgba(255,226,180,.05)'); sheen.addColorStop(1, 'rgba(0,0,0,.18)');
    ctx.fillStyle = sheen; ctx.fillRect(-60, TOP, 900, 460);
    // the cup on it: a faint reflection in the lacquer, its shadow thrown down to the right, and a dark ring where it sits
    ctx.save(); ctx.globalAlpha = 0.14; ctx.translate(0, 2 * (FOOT.y + FOOT.h)); ctx.scale(1, -1);
    ctx.fillStyle = '#E8E6E0'; bowl(ctx); ctx.fill(); ctx.restore();
    ctx.save(); ctx.filter = 'blur(12px)';
    ctx.fillStyle = 'rgba(16,8,4,.5)'; ctx.beginPath(); ctx.ellipse(RIM.x + 120, FOOT.y + FOOT.h + 6, FOOT.rx * 1.9, FOOT.ry * 1.6, 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.filter = 'blur(4px)';
    ctx.fillStyle = 'rgba(12,6,3,.75)'; ctx.beginPath(); ctx.ellipse(RIM.x + 8, FOOT.y + FOOT.h + 2, FOOT.rx + 4, FOOT.ry * .7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // the porcelain: soft greys, light from the left, painted in long strokes round the body
    ctx.save(); bowl(ctx); ctx.clip();
    ctx.fillStyle = '#F2F2EE'; ctx.fillRect(0, 0, CW, CH);
    const sh = ctx.createLinearGradient(RIM.x - RIM.rx, 0, RIM.x + RIM.rx, 0);
    sh.addColorStop(0, 'rgba(150,150,150,.28)'); sh.addColorStop(.12, 'rgba(255,255,255,0)'); sh.addColorStop(.2, 'rgba(255,255,255,.5)'); sh.addColorStop(.3, 'rgba(255,255,255,0)');
    sh.addColorStop(.55, 'rgba(150,156,170,.2)'); sh.addColorStop(.84, 'rgba(84,88,108,.55)'); sh.addColorStop(.95, 'rgba(110,100,96,.45)'); sh.addColorStop(1, 'rgba(150,120,100,.35)');   // light, turn, core shadow, light thrown back by the table
    ctx.fillStyle = sh; ctx.fillRect(0, 0, CW, CH);
    const low = ctx.createLinearGradient(0, RIM.y, 0, FOOT.y);
    low.addColorStop(0, 'rgba(150,156,170,0)'); low.addColorStop(.7, 'rgba(126,130,146,.22)'); low.addColorStop(1, 'rgba(120,86,64,.4)');   // darker underneath, warm from the wood
    ctx.fillStyle = low; ctx.fillRect(0, 0, CW, CH);
    for (let i = 0; i < 90; i++) {                           // the brush going round the bowl
      const t = r(), u0 = -1.5 + r() * 2.6, pts = path([[u0, t], [u0 + 0.3 + r() * 0.5, t + (r() - .5) * 0.05]], 18);
      dabs(ctx, pts, 3, 6, u0 > 0.2 ? '120,126,144' : '200,204,210', 0.05);
    }
    for (let k = 1; k < 8; k += 2) {                         // where the lobes meet: faint grooves down the body
      const u = -Math.PI / 2 + k * Math.PI / 8;
      dabs(ctx, path([[u, 0.02], [u, 0.8]], 50), 1.6, 0.6, '110,116,136', 0.1);
    }
    // the cobalt painting, wrapped round the curve: lines under the rim, then a motif in each panel
    dabs(ctx, path([[-1.55, 0.03], [1.55, 0.03]], 140), 1.8, 1.8, COBALT, 0.5);
    for (let k = 1; k < 8; k += 2) {                         // the panel edges, in blue, down the lobes
      const u = -Math.PI / 2 + k * Math.PI / 8;
      dabs(ctx, path([[u, 0.05], [u, 0.8]], 50), 1.4, 1.1, COBALT, 0.35);
    }
    const flowers = (uc) => {                               // a flowering branch rising from the foot
      blot(ctx, uc - 0.08, 0.74, 0.2, 0.07, COBALT, 0.16, 4); blot(ctx, uc - 0.05, 0.76, 0.1, 0.035, DEEP, 0.2, 2);   // a rock
      for (let s = 0; s < 4; s++) {
        const u0 = uc + (s - 1.5) * 0.12 + (r() - .5) * 0.04, top = 0.16 + r() * 0.2, lean = (r() - .5) * 0.22;
        dabs(ctx, path([[u0, 0.8], [u0 + lean * 0.5, 0.55], [u0 + lean, top]], 18), 2.2, 1, DEEP, 0.55);
        for (let l = 0; l < 6; l++) { const t = top + 0.06 + l * 0.09, sd = l % 2 ? 1 : -1, u = u0 + lean * (1 - (t - top) / (0.8 - top));
          blot(ctx, u + sd * 0.075, t, 0.075, 0.03, l % 3 ? COBALT : DEEP, 0.22, 3); dabs(ctx, path([[u, t], [u + sd * 0.1, t - 0.02]], 6), 1.2, .4, DEEP, .45); }
        for (let p = 0; p < 6; p++) { const a = p / 6 * Math.PI * 2; blot(ctx, u0 + lean + Math.cos(a) * 0.05, top + Math.sin(a) * 0.036, 0.04, 0.024, COBALT, 0.26, 2); }
        blot(ctx, u0 + lean, top, 0.01, 0.008, DEEP, 0.6, 2);
      }
    };
    const landscape = (uc) => {                             // hills, a tree and a hut by the water
      const hill = []; for (let i = 0; i <= 24; i++) { const k = i / 24; hill.push([uc - 0.28 + k * 0.56, 0.52 - Math.sin(k * Math.PI) * (0.22 + r() * 0.05) + Math.sin(k * 13) * 0.02]); }
      dabs(ctx, path(hill, 4), 2.4, 1.6, DEEP, 0.5);
      blot(ctx, uc, 0.45, 0.22, 0.09, COBALT, 0.12, 4);
      blot(ctx, uc + 0.12, 0.5, 0.12, 0.06, COBALT, 0.12, 3);
      blot(ctx, uc - 0.14, 0.52, 0.09, 0.05, DEEP, 0.1, 2);
      const tu = uc - 0.13; dabs(ctx, path([[tu, 0.74], [tu + 0.01, 0.42]], 16), 2.6, 1.2, DEEP, 0.55);
      for (let i = 0; i < 9; i++) blot(ctx, tu + (r() - .5) * 0.12, 0.4 + r() * 0.16, 0.045, 0.025, COBALT, 0.22, 2);
      dabs(ctx, path([[uc + 0.03, 0.66], [uc + 0.1, 0.62], [uc + 0.17, 0.66]], 8), 1.6, 1.6, DEEP, 0.55);   // the roof
      dabs(ctx, path([[uc + 0.05, 0.66], [uc + 0.05, 0.72]], 6), 1.2, 1.2, DEEP, 0.5); dabs(ctx, path([[uc + 0.15, 0.66], [uc + 0.15, 0.72]], 6), 1.2, 1.2, DEEP, 0.5);
      for (let w = 0; w < 3; w++) dabs(ctx, path([[uc - 0.28, 0.74 + w * 0.025], [uc + 0.28, 0.74 + w * 0.025]], 24), 1, 1, COBALT, 0.35);
    };
    const bamboo = (uc) => {                                // canes with their leaves, over a rock
      blot(ctx, uc + 0.06, 0.75, 0.2, 0.07, COBALT, 0.16, 4);
      for (let c = 0; c < 3; c++) {
        const u0 = uc + (c - 1) * 0.13;
        for (let n = 0; n < 4; n++) { const t0 = 0.8 - n * 0.14; dabs(ctx, path([[u0, t0], [u0 + 0.005, t0 - 0.125]], 10), 2.6, 2.2, COBALT, 0.45); }
        for (let l = 0; l < 9; l++) { const t = 0.24 + r() * 0.4, sd = r() < .5 ? 1 : -1;
          dabs(ctx, path([[u0, t], [u0 + sd * (0.12 + r() * 0.07), t + 0.04 + r() * 0.05]], 12), 3.8, 0.4, DEEP, 0.5); }
      }
    };
    const kinds = [flowers, landscape, bamboo, flowers], start = Math.floor(r() * 3);
    [-Math.PI / 4, 0, Math.PI / 4].forEach((uc, k) => kinds[(start + k) % 4](uc));   // the three panels facing us, between the lobe edges
    for (const uc of [-1.35, 1.35]) blot(ctx, uc, 0.5, 0.06, 0.1, COBALT, 0.1, 2);   // the panels turning away, only hinted
    // waves at the foot, and its rings
    for (let row = 0; row < 2; row++) for (let u = -1.5 + row * 0.05; u < 1.5; u += 0.1) { const sc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; sc.push([u + Math.cos(a) * 0.045, 0.875 + row * 0.03 + Math.sin(a) * 0.018]); } dabs(ctx, path(sc, 3), 1.4, 1.4, COBALT, 0.42); }
    dabs(ctx, path([[-1.55, 0.835], [1.55, 0.835]], 140), 1.6, 1.6, COBALT, 0.45);
    dabs(ctx, path([[-1.55, 0.925], [1.55, 0.925]], 140), 2.2, 2.2, COBALT, 0.5);
    ctx.restore();
    // the foot: an unglazed ring of warm biscuit
    ctx.save();
    ctx.beginPath(); ctx.moveTo(RIM.x - FOOT.rx, FOOT.y); ctx.lineTo(RIM.x - FOOT.rx + 5, FOOT.y + FOOT.h);
    ctx.ellipse(RIM.x, FOOT.y + FOOT.h, FOOT.rx - 5, FOOT.ry, 0, Math.PI, 0, true); ctx.lineTo(RIM.x + FOOT.rx, FOOT.y);
    ctx.ellipse(RIM.x, FOOT.y, FOOT.rx, FOOT.ry, 0, 0, Math.PI, false); ctx.closePath();
    const ft = ctx.createLinearGradient(RIM.x - FOOT.rx, 0, RIM.x + FOOT.rx, 0);
    ft.addColorStop(0, 'rgba(222,200,170,.9)'); ft.addColorStop(1, 'rgba(160,130,104,.9)'); ctx.fillStyle = ft; ctx.fill();
    ctx.restore();
    // inside: the glaze in shade on the left, and a band of waves under the lip, between two blue lines
    ctx.save(); lobed(ctx, 0.975, 1); ctx.clip();
    ctx.fillStyle = '#F4F3EF'; ctx.fillRect(0, 0, CW, CH);
    const inn = ctx.createLinearGradient(RIM.x - RIM.rx, 0, RIM.x + RIM.rx, 0);
    inn.addColorStop(0, 'rgba(120,126,146,.34)'); inn.addColorStop(.5, 'rgba(170,176,190,.08)'); inn.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = inn; ctx.fillRect(0, 0, CW, CH);
    ctx.strokeStyle = `rgba(${COBALT},.5)`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y + 3, RIM.rx - 8, RIM.ry - 5, 0, Math.PI * 1.03, Math.PI * 1.97); ctx.stroke();
    for (let row = 0; row < 3; row++) for (let i = 0; i < 46; i++) {   // a band of waves (scale pattern) under the lip
      const a = Math.PI * (1.03 + (i + (row % 2) * 0.5) / 46 * 0.94), rr = RIM.rx - 16 - row * 7, x = RIM.x + Math.cos(a) * rr, y = RIM.y + 4 + Math.sin(a) * (RIM.ry - 8 - row * 3.4);
      ctx.strokeStyle = `rgba(${COBALT},${0.38 + r() * 0.2})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y + 6, 6.5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    }
    ctx.strokeStyle = `rgba(${COBALT},.4)`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y + 7, RIM.rx - 40, RIM.ry - 18, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
    ctx.restore();
    // the edges, as a painter would put them in: a broken, soft line of grey-blue
    const outline = (c, trace, alpha, width) => { for (let p = 0; p < 2; p++) { c.save(); c.translate((r() - .5) * 1.6, (r() - .5) * 1.6); c.strokeStyle = `rgba(64,70,96,${alpha * (0.6 + r() * 0.5)})`; c.lineWidth = width; c.lineCap = 'round'; c.setLineDash([40 + r() * 80, 3 + r() * 9]); trace(c); c.stroke(); c.restore(); } };
    outline(ctx, c => bowl(c), 0.4, 2.2);
    outline(ctx, c => lobed(c), 0.55, 2);
    outline(ctx, c => { c.beginPath(); c.ellipse(RIM.x, RIM.y + 3, RIM.rx - 9, RIM.ry - 7, 0, Math.PI, Math.PI * 2); }, 0.25, 1.4);
    outline(ctx, c => { c.beginPath(); c.ellipse(RIM.x, FOOT.y + FOOT.h, FOOT.rx - 5, FOOT.ry, 0, 0, Math.PI); }, 0.4, 1.8);
    // a glint on the glaze
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(...at(-0.75, 0.32), 9, 46, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(...at(-0.72, 0.62), 5, 22, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(RIM.x, RIM.y, RIM.rx, RIM.ry, 0, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();   // light along the lip
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // the photograph, painted, on its torn cream mount with dark corner tabs, as the kitchen is
    const painted = paintPhoto(scene, r);
    out.save(); out.shadowColor = 'rgba(71,44,35,.31)'; out.shadowBlur = 14; out.shadowOffsetX = 6; out.shadowOffsetY = 10;
    out.beginPath();
    const torn = (x0, y0, x1, y1) => { for (let i = 0; i <= 50; i++) { const t = i / 50, o = (r() - .5) * 2.4 + Math.sin(t * 9 + r()) * .7; out.lineTo(x0 + (x1 - x0) * t + (x0 === x1 ? o : 0), y0 + (y1 - y0) * t + (y0 === y1 ? o : 0)); } };
    out.moveTo(MOUNT.x0, MOUNT.y0); torn(MOUNT.x0, MOUNT.y0, MOUNT.x1, MOUNT.y0); torn(MOUNT.x1, MOUNT.y0, MOUNT.x1, MOUNT.y1); torn(MOUNT.x1, MOUNT.y1, MOUNT.x0, MOUNT.y1); torn(MOUNT.x0, MOUNT.y1, MOUNT.x0, MOUNT.y0);
    out.fillStyle = '#F1E8D8'; out.fill(); out.restore();
    for (let i = 0; i < 4; i++) { out.fillStyle = `rgba(148,108,82,${0.08 + r() * 0.16})`; out.beginPath(); out.arc(MOUNT.x0 + 10 + r() * (MOUNT.x1 - MOUNT.x0 - 20), MOUNT.y0 + 10 + r() * (MOUNT.y1 - MOUNT.y0 - 20), 2 + r() * 6, 0, Math.PI * 2); out.fill(); }
    out.drawImage(painted, PHOTO.x, PHOTO.y);
    out.fillStyle = '#1A0D0B';
    for (const [cx, cy, sx, sy] of [[PHOTO.x, PHOTO.y, 1, 1], [PHOTO.x + PHOTO.w, PHOTO.y, -1, 1], [PHOTO.x, PHOTO.y + PHOTO.h, 1, -1], [PHOTO.x + PHOTO.w, PHOTO.y + PHOTO.h, -1, -1]]) {
      out.beginPath(); out.moveTo(cx - sx * 8, cy - sy * 8); out.lineTo(cx + sx * 74, cy - sy * 8); out.lineTo(cx - sx * 8, cy + sy * 74); out.closePath(); out.fill();
    }
    const img = out.getImageData(0, 0, CW, CH), px = img.data;   // the paper's tooth over it all
    for (let i = 0; i < px.length; i += 4) { if (!px[i + 3]) continue; const x = (i / 4) % CW, y = (i / 4 / CW) | 0, k = 1 + (vnoise(x * .35, y * .35) - .5) * .09 + (Math.random() - .5) * .05; px[i] *= k; px[i + 1] *= k; px[i + 2] *= k; }
    out.putImageData(img, 0, 0);
    return canvas;
  }
  // value noise, 0..1, smooth (for the painter and the paper)
  const NOISE = (() => { const g = rand(91); return Float32Array.from({ length: 256 * 256 }, () => g()); })();
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const v = (a, b) => NOISE[((b & 255) << 8) | (a & 255)];
    const a = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * sx, b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * sx;
    return a + (b - a) * sy;
  };
  // The photograph painted over, as the kitchen is (countries/vietnam/kitchen.js, paintKitchen): a soft wash
  // first, then short brush strokes that run along the edges of things, broad everywhere and fine where there
  // is detail, the edges drawn back in with umber, pigment pooled in the darks. Here the colours are the
  // photo's own (the cobalt stays cobalt), warmed a little, as an old print is.
  function paintPhoto(src, r) {
    const u = src.width, v = src.height, data = src.getContext('2d').getImageData(0, 0, u, v).data;
    const L = new Float32Array(u * v);
    for (let i = 0; i < u * v; i++) L[i] = (data[i * 4] * .3 + data[i * 4 + 1] * .59 + data[i * 4 + 2] * .11) / 255;
    const ix = (x, y) => Math.min(v - 1, Math.max(0, y | 0)) * u + Math.min(u - 1, Math.max(0, x | 0));
    const lum = (x, y) => L[ix(x, y)];
    const col = (x, y) => { const i = ix(x, y) * 4; return [data[i] * .92 + 18, data[i + 1] * .92 + 10, data[i + 2] * .88 + 2]; };   // an old print's warmth
    const g = document.createElement('canvas'); g.width = u; g.height = v;
    const ctx = g.getContext('2d');
    // the wash: the photo blurred and warmed, laid down soft
    const small = document.createElement('canvas'); small.width = Math.ceil(u / 7); small.height = Math.ceil(v / 7);
    small.getContext('2d').drawImage(src, 0, 0, small.width, small.height);
    ctx.filter = 'blur(6px)'; ctx.drawImage(small, -8, -8, u + 16, v + 16); ctx.filter = 'none';
    // the colours the broad brush picks up: the photo softened, so it paints masses and not details
    const soft = document.createElement('canvas'); soft.width = u; soft.height = v;
    const sx = soft.getContext('2d'); sx.filter = 'blur(5px)'; sx.drawImage(src, 0, 0); const sd = sx.getImageData(0, 0, u, v).data;
    const broad = (x, y) => { const i = ix(x, y) * 4; return [sd[i] * .92 + 18, sd[i + 1] * .92 + 10, sd[i + 2] * .88 + 2]; };
    ctx.fillStyle = 'rgba(120,80,40,.08)'; ctx.fillRect(0, 0, u, v);
    ctx.lineCap = 'round';
    const stroke = (x, y, len, width, alpha, pick = col) => {
      const gx = lum(x + 2, y) - lum(x - 2, y), gy = lum(x, y + 2) - lum(x, y - 2), edge = Math.hypot(gx, gy);
      const a = (edge > 0.02 ? Math.atan2(gy, gx) + Math.PI / 2 : vnoise(x * .01, y * .01) * Math.PI * 4) + (r() - .5) * .5;
      const c = pick(x, y), j = (r() - .5) * 26, dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
      ctx.strokeStyle = `rgba(${c[0] + j | 0},${c[1] + j | 0},${c[2] + j | 0},${alpha})`; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.quadraticCurveTo(x + dy * .2, y - dx * .2, x + dx, y + dy); ctx.stroke();
    };
    for (let i = 0; i < 4200; i++) stroke(r() * u, r() * v, 16 + r() * 22, 8 + r() * 7, .42, broad);   // broad, loaded strokes everywhere
    for (let i = 0; i < 2400; i++) stroke(r() * u, r() * v, 9 + r() * 12, 4 + r() * 4, .5, broad);
    for (let i = 0; i < 9000; i++) {
      const x = r() * u, y = r() * v, e = Math.hypot(lum(x + 2, y) - lum(x - 2, y), lum(x, y + 2) - lum(x, y - 2));
      if (e < .08) continue;                                   // a few fine marks, only where the cup's painting and edges are
      stroke(x, y, 4 + r() * 7, 1.6 + r() * 2.2, .55);
    }
    const img = ctx.getImageData(0, 0, u, v), px = img.data;
    for (let y = 1; y < v - 1; y++) for (let x = 1; x < u - 1; x++) {
      const i = (y * u + x) * 4, dx = x / u - .5, dy = y / v - .5, vig = 1 - (dx * dx + dy * dy) * .5;   // a print's darker corners
      px[i] *= vig; px[i + 1] *= vig; px[i + 2] *= vig;
      const e = Math.hypot(L[y * u + x + 1] - L[y * u + x - 1], L[(y + 1) * u + x] - L[(y - 1) * u + x]);
      if (e < .16) continue;
      const f = Math.min(.3, (e - .16) * 1.2) * (.7 + vnoise(x * .05, y * .05) * .6);   // the edges drawn back in with umber
      px[i] = px[i] * (1 - f) + 40 * f; px[i + 1] = px[i + 1] * (1 - f) + 26 * f; px[i + 2] = px[i + 2] * (1 - f) + 22 * f;
    }
    ctx.putImageData(img, 0, 0);
    for (let i = 0; i < 14; i++) {                              // blooms: where the water ran back into the wash, a paler ring
      const x = r() * u, y = r() * v, rr = 26 + r() * 50;
      ctx.strokeStyle = `rgba(60,36,22,${.03 + r() * .04})`; ctx.lineWidth = 1 + r() * 1.5;
      ctx.fillStyle = `rgba(250,240,222,${.02 + r() * .04})`;
      ctx.beginPath(); for (let k = 0; k <= 18; k++) { const a = k / 18 * Math.PI * 2, j = .8 + r() * .35; ctx.lineTo(x + Math.cos(a) * rr * j, y + Math.sin(a) * rr * .8 * j); } ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    for (let i = 0; i < 360; i++) {                            // pigment pooled in the darks, the paper showing through in the lights
      const x = r() * u, y = r() * v, t = lum(x, y);
      if (t < .3) { ctx.fillStyle = `rgba(30,18,12,${.05 + r() * .08})`; ctx.beginPath(); ctx.ellipse(x, y, 6 + r() * 16, 4 + r() * 10, r() * 3, 0, Math.PI * 2); ctx.fill(); }
      else if (t > .8) { ctx.fillStyle = `rgba(250,244,232,${.1 + r() * .15})`; ctx.beginPath(); ctx.ellipse(x, y, 4 + r() * 10, 3 + r() * 6, r() * 3, 0, Math.PI * 2); ctx.fill(); }
    }
    return g;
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
      const box = el(`<div class="vn-cup-art vn-pour" role="button" tabindex="0" aria-label="A blue-and-white tea cup, painted in watercolour. Click to drink it.">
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
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, CW, CH);
        ctx.save(); ctx.beginPath(); ctx.rect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h); ctx.clip();   // the tea stays in the photograph
        ctx.setTransform(S, 0, 0, S, OX, OY);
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
            ctx.fillStyle = `rgba(214,170,110,${0.1 * level})`;
            ctx.beginPath(); ctx.ellipse(RIM.x + bx * srx, sy + by * sry, br * srx, br * sry * 1.4, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        if (stream > 0.02) brush(ctx, RIM.x + RIM.rx * 0.16, (PHOTO.y - OY) / S, RIM.x + RIM.rx * 0.13, sy, 7 * stream, t, 0.55 * stream);   // from the top of the photo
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
        ctx.restore();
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
