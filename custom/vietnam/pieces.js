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
  const VN = "Georgia, 'Times New Roman', serif";      // has every Vietnamese accent
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  // ---------- 1. postcard: the face the house shows, and the back it keeps ----------
  const front = `
    <div class="vn-card-front">
      <img src="assets/vietnam/postcard-front.jpg" alt="" draggable="false">
      <span class="vn-greeting"><small>greetings from</small>the front door</span>
    </div>`;
  const back = () => `
    <div class="vn-card-back">
      <div class="vn-message">
        <p>Is the rice ready?</p><p>Where's my charger?</p><p>Did you call your mother?</p>
        <p class="vn-gap"></p><p>Who has time to be tired?</p>
        <p class="vn-sign">— from the kitchen</p>
      </div>
      <div class="vn-address">
        <span class="vn-stamp" style="rotate:${(Math.random() * 6 - 3).toFixed(1)}deg"><img src="assets/vietnam/postcard-stamp.jpg" alt="" draggable="false"><b style="font-family:${VN}">VIỆT NAM</b></span>
        <span class="vn-postmark" style="rotate:${(-8 - Math.random() * 14).toFixed(1)}deg"><b>BACK OF THE HOUSE</b><i>2026</i></span>
        <p>to: the front room</p><p>same house</p><p>same day</p>
      </div>
    </div>`;
  const postcard = {
    face: () => `<div class="vn-postcard vn-on-desk">${front}<i class="tape" data-hue="1" style="--tape-x:18%;--tape-turn:-28deg"></i></div>`,
    view(exhibit) {
      const card = el(`<div class="vn-postcard vn-flip" role="button" tabindex="0" aria-label="Postcard: click to turn it over">
        <div class="vn-side vn-front">${front}</div><div class="vn-side vn-back">${back()}</div></div>`);
      const turn = () => card.classList.toggle('over');
      card.onclick = turn;
      card.onpointerdown = () => { card.dataset.mouse = ''; };
      card.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } };
      exhibit.append(card);
      return { ratio: 3 / 2, width: 78, hint: 'Click the postcard to turn it over.' };
    }
  };

  // ---------- 2. the family register (gia phả): a bound book that opens to its title page ----------
  // Left page: a dragon in clouds (line art from "Dragon from Chinese Dragon Banner", CC0, Wikimedia
  // Commons, traced into ink lines). Right page: the title form, GIA PHẢ · TỘC HỌ, in a ruled frame.
  // Turning the right page shows the family tree; the daughter is only written in pencil.
  const clouds = (cls) => `
    <svg class="vn-clouds ${cls}" viewBox="0 0 120 70" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
      <path d="M14 52 C2 52 2 34 16 34 C14 20 34 14 42 26 C46 12 70 10 74 26 C82 16 102 20 98 36 C112 36 114 52 100 54 Z"/>
      <path d="M42 26 c-6 4 -2 14 6 12 c6 -2 4 -10 -2 -9 c-3 1 -2 5 1 4"/>
      <path d="M74 26 c6 4 4 14 -4 13 c-6 -1 -5 -9 1 -9 c3 0 3 4 0 4"/>
      <path d="M16 34 c4 6 14 6 16 0"/><path d="M28 52 c4 8 -2 16 -10 12"/><path d="M80 54 c2 6 10 8 14 2"/>
    </g></svg>`;
  const corners = `<i class="vn-corner tl"></i><i class="vn-corner tr"></i><i class="vn-corner bl"></i><i class="vn-corner br"></i>`;
  const dragonPage = `
    <div class="vn-page-in vn-dragon-page">
      <img src="assets/vietnam/register-dragon.webp" alt="" draggable="false">
      ${clouds('c1')}${clouds('c2')}${clouds('c3')}${clouds('c4')}
    </div>`;
  const dots = n => `<span class="vn-dots-line" style="--n:${n}"></span>`;
  const titlePage = `
    <div class="vn-page-in vn-title-page">
      <div class="vn-frame">${corners}
        <h3 style="font-family:${VN}">GIA PHẢ</h3>
        <p class="vn-toc" style="font-family:${VN}">TỘC HỌ</p>
        <div class="vn-form" style="font-family:${VN}">
          <p>Lập ngày ${dots(3)} tháng ${dots(3)} năm ${dots(4)}</p>
          <p>Người lập: <em class="vn-ink">bác trai</em>${dots(6)} Đời thứ: ${dots(3)}</p>
          <p>Tại: ${dots(20)}</p>
          <p>${dots(26)}</p><p>${dots(26)}</p><p>${dots(26)}</p>
        </div>
        <span class="vn-folio">❦</span>
      </div>
      <span class="vn-turn" aria-hidden="true">turn the page</span>
    </div>`;
  const treeLeft = `
    <div class="vn-page-in vn-tree vn-tree-l">
      <svg class="vn-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 21.5V26.5M50 37.5V44.5M50 55V64H100"/></svg>
      <div class="vn-gen vn-g1"><b style="font-family:${VN}">Tổ tiên</b><small>the ancestors · on the altar wall</small><i class="vn-incense" aria-hidden="true"></i></div>
      <div class="vn-gen vn-g2"><b style="font-family:${VN}">Ông bà</b><small>grandparents</small></div>
      <div class="vn-gen vn-g3"><b style="font-family:${VN}">Bác trai <em>═ bác gái</em></b><small>the uncle · the aunt</small></div>
      <span class="vn-folio">2</span>
    </div>`;
  const treeRight = `
    <div class="vn-page-in vn-tree vn-tree-r">
      <svg class="vn-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 64H50V67H28V71"/><path class="vn-pencil-line" d="M50 67H72V71"/></svg>
      <p class="vn-next"><b style="font-family:${VN}">Thế hệ sau</b><small>the next generation</small></p>
      <div class="vn-gen vn-son"><b style="font-family:${VN}">Con trai</b><small>the son · “one day he’ll light that”</small><span class="vn-seal" style="font-family:${VN}">nối dõi</span></div>
      <button class="vn-gen vn-daughter" aria-pressed="false"><b style="font-family:${VN}">Con gái</b><small>the daughter · older · keeps the books</small>
        <span class="vn-pencil-note"><span style="font-family:${VN}">con người ta</span> = belongs to another family?</span></button>
      <p class="vn-hint">click her name to write it in ink</p>
      <span class="vn-folio">3</span>
    </div>`;
  const register = {
    face: () => `<div class="vn-book vn-on-desk"><div class="vn-page vn-left">${dragonPage}</div><div class="vn-page vn-right">${titlePage}</div></div>`,
    view(exhibit) {
      const book = el(`<div class="vn-book vn-book-big">
        <div class="vn-page vn-left">${dragonPage}</div>
        <div class="vn-page vn-right vn-under">${treeRight}</div>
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

  // ---------- 3. the tea cup, an old photograph; it is always filled again ----------
  // Photo: "Cups and storage jar for royal domestic use in Hue", National Museum of Vietnamese
  // History, by Daderot (CC0), cropped and printed like the kitchen photo (assets/vietnam/cup-photo.webp,
  // 760 x 812). The rim of the cup in that picture, as fractions of it:
  const RIM = { x: 378.5 / 760, y: 376.5 / 812, rx: 259 / 760, ry: 53.5 / 812 };
  const PHOTO = { x: 50 / 760, y: 48 / 812, w: 660 / 760, h: 671 / 812 };
  const cup = {
    face: () => `<div class="vn-cup-photo vn-on-desk"><img src="assets/vietnam/cup-photo.webp" alt="" draggable="false"></div>`,
    view(exhibit) {
      const box = el(`<div class="vn-cup-photo vn-pour" role="button" tabindex="0" aria-label="The uncle's tea cup, in an old photograph. Click to drink it.">
        <div class="vn-cup-lift"><img src="assets/vietnam/cup-photo.webp" alt="" draggable="false"><canvas aria-hidden="true"></canvas></div>
        <p class="vn-cup-count" aria-live="polite">full. click to drink it</p></div>`);
      const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d'), count = box.querySelector('.vn-cup-count');
      let level = 1, target = 1, stream = 0, fills = 0, busy = false, ripples = [], t0 = performance.now(), frame = 0;
      const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); };
      new ResizeObserver(size).observe(canvas);
      const draw = (now) => {
        if (!box.isConnected) return;
        frame = requestAnimationFrame(draw);
        const W = canvas.width, H = canvas.height, t = (now - t0) / 1000;
        level += (target - level) * (target > level ? 0.022 : 0.06);
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.beginPath(); ctx.rect(PHOTO.x * W, PHOTO.y * H, PHOTO.w * W, PHOTO.h * H); ctx.clip();
        const cx = RIM.x * W, cy = RIM.y * H, rx = RIM.rx * W, ry = RIM.ry * H;
        const sy = cy + ry * 0.2 + (1 - level) * ry * 2.4, srx = rx * (0.86 + 0.1 * level), sry = ry * (0.8 + 0.1 * level);
        // the tea: an ellipse inside the rim, cut by the rim, that rises as it fills
        if (level > 0.02) {
          ctx.save();
          ctx.beginPath(); ctx.ellipse(cx, cy + ry * 0.04, rx * 0.975, ry * 0.9, 0, 0, Math.PI * 2); ctx.clip();
          const g = ctx.createRadialGradient(cx - srx * 0.2, sy - sry * 0.3, srx * 0.05, cx, sy, srx);
          g.addColorStop(0, 'rgba(150,98,48,.9)'); g.addColorStop(0.7, 'rgba(112,68,30,.92)'); g.addColorStop(1, 'rgba(84,50,24,.95)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse(cx, sy, srx, sry, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(236,214,170,.35)'; ctx.lineWidth = W * 0.003;
          ctx.beginPath(); ctx.ellipse(cx, sy, srx * 0.97, sry * 0.9, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
          ripples = ripples.filter(r => r.a > 0.02);
          for (const r of ripples) {
            r.k += 0.012; r.a *= 0.965;
            ctx.strokeStyle = `rgba(232,206,160,${r.a})`; ctx.lineWidth = W * 0.0025;
            ctx.beginPath(); ctx.ellipse(r.x, sy, srx * r.k, sry * r.k, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        }
        // the stream, poured from above the picture by someone who is never in it
        if (stream > 0.01) {
          const x = cx + rx * 0.14, top = PHOTO.y * H, bottom = sy, w = W * 0.011 * stream;
          ctx.save();
          const sg = ctx.createLinearGradient(x - w, 0, x + w, 0);
          sg.addColorStop(0, 'rgba(96,58,26,.85)'); sg.addColorStop(0.45, 'rgba(176,124,66,.9)'); sg.addColorStop(1, 'rgba(96,58,26,.85)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          const n = 18;
          for (let i = 0; i <= n; i++) { const y = top + (bottom - top) * i / n, wob = Math.sin(t * 14 + i * 0.9) * W * 0.002 * (i / n), ww = w * (1 - 0.35 * i / n); ctx.lineTo(x + wob - ww, y); }
          for (let i = n; i >= 0; i--) { const y = top + (bottom - top) * i / n, wob = Math.sin(t * 14 + i * 0.9) * W * 0.002 * (i / n), ww = w * (1 - 0.35 * i / n); ctx.lineTo(x + wob + ww, y); }
          ctx.fill();
          ctx.restore();
          if (Math.random() < 0.25) ripples.push({ x, k: 0.04, a: 0.5 });
        }
        // steam, once it is full and left alone
        const hot = Math.max(0, level - 0.85) / 0.15 * (1 - stream);
        if (hot > 0.01) {
          ctx.strokeStyle = `rgba(244,236,222,${0.28 * hot})`; ctx.lineWidth = W * 0.006; ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            const x0 = cx + (k - 1) * rx * 0.32, ph = t * 0.9 + k * 2.1;
            ctx.beginPath(); ctx.moveTo(x0, sy - sry * 0.2);
            for (let j = 1; j <= 12; j++) { const y = sy - sry * 0.2 - j * H * 0.018, x = x0 + Math.sin(ph + j * 0.55) * W * 0.018 * (j / 12); ctx.lineTo(x, y); }
            ctx.stroke();
          }
        }
        ctx.restore();
      };
      frame = requestAnimationFrame(draw);
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const drink = async () => {
        if (busy) return;
        busy = true;
        count.textContent = 'drunk.';
        target = 0; await wait(1100);
        box.classList.add('lifted');                  // he lifts the empty cup a little, without looking
        count.textContent = 'he lifts the empty cup a little, without looking';
        await wait(1500);
        box.classList.remove('lifted');
        target = 1;
        for (let i = 0; i <= 10; i++) { stream = i / 10; await wait(30); }
        await wait(2300);
        for (let i = 10; i >= 0; i--) { stream = i / 10; await wait(30); }
        fills++;
        count.textContent = `filled ${fills} ${fills === 1 ? 'time' : 'times'}. nobody seen.`;
        busy = false;
      };
      box.onclick = drink;
      box.onpointerdown = () => { box.dataset.mouse = ''; };
      box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drink(); } };
      exhibit.append(box);
      return { ratio: 760 / 812, width: 52, hint: 'Click the cup to drink it, the way the uncle does.' };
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
      <header class="vn-mast"><span class="vn-ear" style="font-family:${VN}">Số đặc biệt<small>special issue</small></span>
        <h3 style="font-family:${VN}">TIN NHÀ</h3>
        <span class="vn-ear" style="font-family:${VN}">Giá: 0 đồng<small>price: nothing</small></span></header>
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
        <div class="vn-np-col vn-np-ads"><h5 style="font-family:${VN}">Rao vặt · small ads</h5>
          <p class="vn-ad" style="font-family:${VN}"><b>CẦN NGƯỜI</b> nấu cơm, rửa bát, lau nhà. 3 giờ mỗi ngày. Không lương. Không nghỉ.<small>Wanted: someone to cook, wash up and mop. 3 hours a day. No pay. No days off.</small></p>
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
