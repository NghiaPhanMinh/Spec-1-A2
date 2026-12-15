/* =========================================================================
   VIETNAM DESK PIECES  (Vietnam page, on the desk below the text)

   Four papers that do something when they are opened. Each one gives
   publication.js a face (what lies on the desk, which can be dragged) and a
   view (what the document viewer shows, which answers to clicks):

     postcard   the front of the house: clean tiles; turned over, the kitchen
     register   the family register (gia phả), folded; it opens to the family,
                where the daughter is only written in pencil until you ink her in
     cup        the uncle's tea cup: click and it fills; nobody is seen doing it
     hours      two time cards, women and men, from the 2022 Time Use Survey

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

  // ---------- 2. the family register (gia phả): folded in three, it opens ----------
  // The page is drawn once and shown three times, each copy cut to one third, so the two
  // outer thirds can turn on their hinges like folded paper (as the Afghanistan law page does).
  const tree = () => `
    <div class="vn-register-page">
      <h3 style="font-family:${VN}">Gia phả</h3><small class="vn-sub">family register</small>
      <svg class="vn-lines" viewBox="0 0 900 600" preserveAspectRatio="none" aria-hidden="true">
        <path d="M450 140V170M450 246V276M450 334V352H270V410"/>
        <path class="vn-pencil-line" d="M450 352H630V410"/>
      </svg>
      <div class="vn-gen vn-g1"><b style="font-family:${VN}">Tổ tiên</b><small>the ancestors · on the altar wall</small><i class="vn-incense" aria-hidden="true"></i></div>
      <div class="vn-gen vn-g2"><b style="font-family:${VN}">Ông bà</b><small>grandparents</small></div>
      <div class="vn-gen vn-g3"><b style="font-family:${VN}">Bác trai <em>═ bác gái</em></b><small>the uncle · the aunt</small></div>
      <div class="vn-gen vn-son"><b style="font-family:${VN}">Con trai</b><small>the son · “one day he’ll light that”</small><span class="vn-seal" style="font-family:${VN}">nối dõi</span></div>
      <button class="vn-gen vn-daughter" aria-pressed="false"><b style="font-family:${VN}">Con gái</b><small>the daughter · older · keeps the books</small>
        <span class="vn-pencil-note"><span style="font-family:${VN}">con người ta</span> = belongs to another family?</span></button>
      <p class="vn-hint">click her name to write it in ink</p>
    </div>`;
  const cover = `
    <div class="vn-register-cover"><span class="vn-seal-big" style="font-family:${VN}">家<br>譜</span>
      <b style="font-family:${VN}">GIA PHẢ</b><small>family register</small></div>`;
  const register = {
    face: () => `<div class="vn-register-face vn-on-desk">${cover}</div>`,
    view(exhibit) {
      const page = tree();
      const box = el(`<div class="vn-fold">
        <div class="vn-third vn-mid">${page}</div>
        <div class="vn-third vn-l" aria-hidden="true">${page}</div>
        <div class="vn-third vn-r" aria-hidden="true">${page}</div>
        <div class="vn-lid" aria-hidden="true">${cover}</div></div>`);
      exhibit.append(box);
      exhibit.querySelectorAll('[aria-hidden="true"] button').forEach(b => { b.tabIndex = -1; });
      // Pressing the daughter's name inks it in on every copy of the page.
      box.addEventListener('click', e => {
        if (!box.classList.contains('opened')) { box.classList.add('opened'); return; }
        if (e.target.closest('.vn-daughter')) {
          const now = !box.classList.contains('inked');
          box.classList.toggle('inked', now);
          box.querySelectorAll('.vn-daughter').forEach(b => b.setAttribute('aria-pressed', now));
        }
      });
      requestAnimationFrame(() => { void box.offsetWidth; box.classList.add('opened'); });
      return { ratio: 3 / 2, width: 86, hint: 'It opens by itself. Click the daughter’s name to write it in ink.' };
    }
  };

  // ---------- 3. the tea cup that is always filled again ----------
  const cupSvg = (big) => `
    <svg viewBox="0 0 400 300" class="vn-cup-svg" role="img" aria-label="A small Vietnamese tea cup on a saucer">
      <defs><clipPath id="vn-cup-${big ? 'b' : 's'}"><path d="M112 118 Q118 214 158 236 H242 Q282 214 288 118 Z"/></clipPath></defs>
      <ellipse cx="200" cy="262" rx="150" ry="26" fill="#EFE8DA" stroke="#6E7F95" stroke-width="3"/>
      <ellipse cx="200" cy="258" rx="118" ry="16" fill="none" stroke="#6E7F95" stroke-width="1.6" opacity=".55"/>
      <path d="M104 116 Q110 220 156 242 H244 Q290 220 296 116 Z" fill="#F4EFE4" stroke="#4E6079" stroke-width="3.5"/>
      <g clip-path="url(#vn-cup-${big ? 'b' : 's'})">
        <rect class="vn-tea" x="100" y="120" width="200" height="130" fill="#A9792F"/>
        <rect class="vn-tea-top" x="100" y="120" width="200" height="8" fill="#C9973F" opacity=".8"/>
      </g>
      <g fill="none" stroke="#4E6079" stroke-width="2.4" stroke-linecap="round" opacity=".85">
        <path d="M122 150 q14 -12 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"/>
        <path d="M150 196 c10 -16 26 -16 30 0 c4 16 20 16 30 0 c10 -16 26 -16 30 0 c4 16 20 16 30 0" opacity=".7"/>
      </g>
      <ellipse cx="200" cy="116" rx="96" ry="14" fill="none" stroke="#4E6079" stroke-width="3.5"/>
      <g class="vn-steam" fill="none" stroke="#7B6A5A" stroke-width="3" stroke-linecap="round" opacity="0">
        <path d="M170 96 q-14 -22 0 -42 t0 -38"/><path d="M204 92 q14 -24 0 -46 t0 -36"/><path d="M236 98 q-12 -20 0 -38 t2 -32"/>
      </g>
    </svg>`;
  const cup = {
    face: () => `<div class="vn-cup vn-on-desk">${cupSvg(false)}<span class="vn-coaster-note">empty again</span></div>`,
    view(exhibit) {
      let fills = 0, timer = 0;
      const box = el(`<div class="vn-cup vn-cup-big" role="button" tabindex="0" aria-label="The uncle's tea cup. Click to lift it.">
        ${cupSvg(true)}
        <p class="vn-cup-count" aria-live="polite">lift the empty cup</p>
        <p class="vn-cup-note">I never saw who filled it.</p>
        <span class="vn-slippers" aria-hidden="true"></span></div>`);
      const count = box.querySelector('.vn-cup-count');
      const lift = () => {
        if (box.classList.contains('full')) { box.classList.remove('full'); count.textContent = 'drunk. lift it again'; return; }
        box.classList.add('lifted');
        clearTimeout(timer);
        timer = setTimeout(() => {                         // a few seconds later it is full again
          box.classList.remove('lifted'); box.classList.add('full', 'walking');
          fills++;
          count.textContent = `filled ${fills} ${fills === 1 ? 'time' : 'times'}. nobody seen.`;
          setTimeout(() => box.classList.remove('walking'), 1600);
        }, 1400);
      };
      box.onclick = lift;
      box.onpointerdown = () => { box.dataset.mouse = ''; };
      box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lift(); } };
      exhibit.append(box);
      return { ratio: 4 / 3, width: 56, hint: 'Lift the empty cup, the way the uncle does.' };
    }
  };

  // ---------- 6. two time cards: housework in a day, women and men ----------
  // UN Viet Nam (2024), from the General Statistics Office's 2022 Time Use Survey:
  // 92% of women and 55% of men do housework on a given day; those who do spend about
  // 3 hours (women) and 1.7 hours (men) on it. The weekly figures are those hours × 7.
  const HOURS = [
    { who: 'women', share: 92, hours: 3, ink: '#823730' },
    { who: 'men', share: 55, hours: 1.7, ink: '#4E6079' }
  ];
  const timeCard = ({ who, share, hours, ink }, i) => {
    const dots = Array.from({ length: 100 }, (_, k) => `<i class="${k < share ? 'on' : ''}" style="--k:${k}"></i>`).join('');
    const a = hours / 24 * Math.PI * 2, x = 50 + 40 * Math.sin(a), y = 50 - 40 * Math.cos(a);
    return `<div class="vn-timecard c${i}" style="--ink:${ink}">
      <header><b>TIME CARD</b><span>housework · one day</span></header>
      <h4>${who}</h4>
      <div class="vn-dots" aria-label="${share} in 100 ${who} do housework on a given day">${dots}</div>
      <p class="vn-figure"><strong>${share}</strong> in 100 do it, every day</p>
      <div class="vn-clock"><svg viewBox="0 0 100 100" aria-label="about ${hours} hours of the day's 24">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#74503D" stroke-width="1.5"/>
        ${Array.from({ length: 24 }, (_, h) => { const b = h / 24 * Math.PI * 2; return `<path d="M${50 + 36 * Math.sin(b)} ${50 - 36 * Math.cos(b)}L${50 + 40 * Math.sin(b)} ${50 - 40 * Math.cos(b)}" stroke="#74503D" stroke-width="1"/>`; }).join('')}
        <path class="vn-wedge" d="M50 50L50 10A40 40 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}Z" fill="${ink}"/></svg>
        <p><strong>${hours}</strong> hours a day<br><span>≈ ${Math.round(hours * 7 * 10) / 10} a week</span></p></div>
      <span class="vn-punch">${i ? 'OUT' : 'STILL IN'}</span>
    </div>`;
  };
  const hours = {
    face: () => `<div class="vn-hours vn-on-desk">${HOURS.map(timeCard).join('')}</div>`,
    view(exhibit) {
      const box = el(`<div class="vn-hours vn-hours-big" role="button" tabindex="0" aria-label="Two time cards. Click to punch them.">${HOURS.map(timeCard).join('')}
        <p class="vn-hours-note">the same house, the same day</p></div>`);
      const punch = () => box.classList.toggle('punched');
      box.onclick = punch;
      box.onpointerdown = () => { box.dataset.mouse = ''; };
      box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); punch(); } };
      exhibit.append(box);
      requestAnimationFrame(() => { void box.offsetWidth; box.classList.add('punched'); });
      return { ratio: 1.55, width: 84, hint: 'Click to punch the cards again.' };
    },
    sources: [['https://vietnam.un.org/en/download/184954/295225', 'UN Viet Nam (2024), Unlocking Gender Equality for Inclusive Growth · GSO 2022 Time Use Survey']]
  };

  return { postcard, register, cup, hours, pick };
})();
