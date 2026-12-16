/* =========================================================================
   PAINT IT YOURSELF  (Afghanistan)

   A small painting studio, opened from the "Paint it yourself" sheet on the desk.
   The forest is the Generative Forest (https://jjadeu.github.io/A2-Spec/). Its seven
   generator files sit unchanged beside this one:
     brush.js  palette.js  atmosphere.js  treeGenerator.js  flowerGenerator.js
     vegetationGenerator.js  forestGenerator.js
   They were written for p5.js in global mode. Here they run inside the studio's own
   p5 instance: kit() reads them and hands them that instance's random(), noise(),
   createGraphics() and so on, so the site's other sketches are left alone.
   What follows kit() is the original main.js (painting schedule, looking around,
   seed, saving), fitted into the studio instead of the whole window.

   paintStudio(sheet) returns open() and remove(). The look is in style.css.
   ========================================================================= */
const STUDIO = {
  files: ['brush', 'palette', 'atmosphere', 'treeGenerator', 'flowerGenerator', 'vegetationGenerator', 'forestGenerator'],
  exportUnit: 2.5,       // the saved picture is painted again at 2.5 x 1600 = 4000 pixels wide
  frameBudget: 26,       // milliseconds of painting per frame, as in the original
  version: 8             // raise it when a generator file changes, so no browser keeps the old one
};

// The p5.js functions the forest calls, taken from the studio's instance.
const STUDIO_NAMES = ['random', 'randomGaussian', 'randomSeed', 'noise', 'noiseSeed', 'createGraphics', 'constrain',
  'floor', 'lerp', 'map', 'shuffle', 'color', 'red', 'green', 'blue'];
let studioSource = null;
function studioKit(p) {
  studioSource ??= Promise.all(STUDIO.files.map(name =>
    fetch('custom/paint-it-yourself/' + name + '.js?v=' + STUDIO.version).then(r => { if (!r.ok) throw new Error(name); return r.text(); })
  )).then(texts => texts.join('\n;\n'));
  return studioSource.then(source => new Function('p',
    'const {PI, HALF_PI, TWO_PI} = p;\n' +
    STUDIO_NAMES.map(n => `const ${n} = p.${n}.bind(p);`).join('\n') + '\n' +
    source + '\nreturn {Forest, Brush};')(p));
}

/* The stamps on the back of the postcard: six of them, each a place or a thing that belongs to
   Afghanistan, drawn here in the site's colours. A new postcard takes one at random (never the one
   just used). Each shares the perforated edge, the slightly uneven printing, the country's name
   in English and in Dari/Pashto, and a value in afghani.
     tulips   red tulips before snowy mountains: the red flower (gul-e surkh) of the spring new year in the north
     jam      the Minaret of Jam, standing alone in its river valley in Ghor
     amir     the lakes of Band-e Amir, deep blue behind their pale natural dams, below ochre cliffs
     anar     pomegranates of Kandahar on the branch, one broken open
     doves    the blue domes of the shrine at Mazar-i-Sharif and its white doves
     kites    kites over the houses on Kabul's hillsides */
const STAMPS = (() => {
  const tulip = (x, y, s, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">
      <path d="M0 0 C-1 10 -.6 20 0 30" stroke="#505B3F" stroke-width="1.5" fill="none"/>
      <path d="M0 22 C-7 16 -10 8 -9 2 C-5 8 -2 14 0 22Z" fill="#505B3F"/>
      <path d="M0 26 C6 21 9 13 9 8 C5 13 2 18 0 26Z" fill="#5F6A48"/>
      <path d="M-5 0 C-5.6 -7 -3 -11 -2.2 -11 L0 -7 L2.2 -11 C3 -11 5.6 -7 5 0 C4 4 -4 4 -5 0Z" fill="#823730"/>
      <path d="M-2.4 -1 C-3 -6 -1.8 -9 -1.2 -9.6 L0 -6.6 C-.8 -4 -1.4 -2 -2.4 -1Z" fill="#BE847F" opacity=".7"/></g>`;
  const panel = '<rect x="9" y="9" width="82" height="106" fill="url(#af-stamp-sky)"/>';
  const dove = (x, y, s, t = 0) => `<path transform="translate(${x} ${y}) rotate(${t}) scale(${s})" d="M-6 -1 C-3 -4 -1 -3 0 0 C1 -3 3 -4 6 -1 C3 -1.6 1.4 0 0 1.4 C-1.4 0 -3 -1.6 -6 -1Z" fill="#F3ECDF"/>`;
  const kite = (x, y, s, t, c, c2) => `<g transform="translate(${x} ${y}) rotate(${t}) scale(${s})">
      <path d="M0 -7 L5.5 0 L0 9 L-5.5 0Z" fill="${c}"/><path d="M0 -7 L5.5 0 L0 0Z" fill="${c2}"/><path d="M0 -7 V9 M-5.5 0 H5.5" stroke="#472C23" stroke-width=".35"/>
      <path d="M0 9 C2 14 -2 17 1 22" stroke="#472C23" stroke-width=".4" fill="none"/></g>`;
  return [
    { name: 'tulips', value: 'Af 10', label: 'red tulips before snowy mountains', art: `${panel}
        <circle cx="70" cy="37" r="7.5" fill="#E9D9A8"/>
        <path d="M9 74 L19 58 L25 63 L38 41 L47 54 L56 46 L68 61 L78 50 L91 64 V92 H9Z" fill="#734358" opacity=".78"/>
        <path d="M34.6 47 L38 41 L42 47.2 L39.6 46 L38 48.6 L36.6 46.4Z M53.4 48.6 L56 46 L59.6 50.6 L57.4 49.8 L56 51.6Z M75.6 52.6 L78 50 L81 54 L79 53.4 L77.8 55Z" fill="#F3ECDF"/>
        <path d="M9 80 C22 70 34 76 48 72 C62 68 76 76 91 71 V100 H9Z" fill="#9A9A6C"/>
        <path d="M9 91 C30 86 60 90 91 86 V100 H9Z" fill="#B4A976"/>
        ${tulip(27, 77, 1.25, -9)}${tulip(48, 71, 1.45, 3)}${tulip(70, 79, 1.2, 11)}`, sky: ['#D9C38E', '#EFE3C9'] },
    { name: 'jam', value: 'Af 5', label: 'the Minaret of Jam in its valley', art: `${panel}
        <path d="M9 52 L20 40 L30 50 L36 72 L36 100 H9Z" fill="#946C52"/><path d="M91 46 L80 38 L69 52 L64 74 L64 100 H91Z" fill="#74503D"/>
        <path d="M9 64 L18 56 L27 66 L31 100 H9Z" fill="#74503D" opacity=".7"/><path d="M91 62 L83 58 L74 70 L70 100 H91Z" fill="#946C52" opacity=".7"/>
        <path d="M28 100 C38 92 46 96 52 90 C58 96 64 92 72 100Z" fill="#93ABB9"/><path d="M36 97 C44 94 50 96 56 93" stroke="#F3ECDF" stroke-width=".6" fill="none" opacity=".8"/>
        <path d="M44 92 L56 92 L54.6 60 L45.4 60Z" fill="#B7845E"/><path d="M45.8 60 L54.2 60 L53.2 44 L46.8 44Z" fill="#B7845E"/>
        <path d="M47.4 44 L52.6 44 L52.2 33 L47.8 33Z" fill="#B7845E"/><path d="M47 33 H53 L52 30.5 H48Z" fill="#946C52"/>
        <path d="M44 92 L46 92 L45.6 60 L45.4 60Z M47 44 L48.6 44 L48.4 33 L47.8 33Z" fill="#74503D" opacity=".5"/>
        <path d="M44.4 82 H55.6 M44.8 72 H55.2 M45.1 66 H54.9 M45 60 H55 M46.4 52 H53.6 M46.8 44 H53.2 M47.6 38 H52.4" stroke="#E6CFA0" stroke-width=".9"/>
        <path d="M44.6 77 H55.4 M45.2 63 H54.8 M46.6 48 H53.4" stroke="#734358" stroke-width=".6" stroke-dasharray="1 .8"/>
        <path d="M44 92 H56" stroke="#472C23" stroke-width=".8"/>`, sky: ['#CFC2A6', '#EFE6D3'] },
    { name: 'amir', value: 'Af 20', label: 'the blue lakes of Band-e Amir below ochre cliffs', art: `${panel}
        <path d="M9 34 L24 30 L40 33 L58 28 L76 32 L91 29 V66 H9Z" fill="#CAB277"/>
        <path d="M9 42 L30 38 L52 41 L74 37 L91 40 V66 H9Z" fill="#B7956A"/>
        <path d="M9 50 L26 47 L50 50 L70 46 L91 49 V66 H9Z" fill="#946C52"/>
        <path d="M14 36 H32 M50 34 H70 M20 44 H40 M60 43 H84 M12 54 H28 M54 53 H72" stroke="#E6CFA0" stroke-width=".7" opacity=".8"/>
        <path d="M9 62 C30 58 60 60 91 58 V100 H9Z" fill="#3F6E8C"/>
        <path d="M9 64 C30 61 60 62 91 60" stroke="#EFE6D8" stroke-width="2.2" fill="none"/>
        <path d="M9 80 C28 76 64 79 91 76" stroke="#EFE6D8" stroke-width="1.8" fill="none"/>
        <path d="M9 82 C28 78 64 81 91 78 V100 H9Z" fill="#4F86A0"/>
        <path d="M18 70 H34 M48 72 H70 M24 90 H44 M58 92 H80" stroke="#93ABB9" stroke-width=".8" opacity=".9"/>`, sky: ['#AFC2CB', '#EDE7DA'] },
    { name: 'anar', value: 'Af 2', label: 'pomegranates on the branch, one broken open', art: `${panel}
        <g transform="translate(0 8)">
        <path d="M6 30 C30 34 52 28 94 40" stroke="#74503D" stroke-width="2.4" fill="none"/>
        <path d="M24 32 C22 22 30 18 34 20 C32 26 28 30 24 32Z M44 31 C46 21 54 20 57 24 C52 28 48 30 44 31Z M64 34 C66 26 74 26 76 30 C72 33 68 34 64 34Z M70 37 C66 44 70 50 74 50 C74 44 72 40 70 37Z" fill="#505B3F"/>
        <path d="M34 31 C30 40 36 46 40 44 C40 38 37 34 34 31Z" fill="#5F6A48"/>
        <path d="M38 33 V42" stroke="#74503D" stroke-width="1"/>
        <circle cx="38" cy="58" r="16" fill="#823730"/><path d="M33.5 43.6 L35 39.6 L37 42.6 L38 39 L39.4 42.6 L41.4 39.8 L42.6 43.8Z" fill="#6B2A26"/>
        <path d="M27 50 C29 46 33 44 36 44" stroke="#BE847F" stroke-width="1.6" fill="none" opacity=".75"/>
        <path d="M62 44 V50" stroke="#74503D" stroke-width="1"/>
        <path d="M48 66 C48 56 56 50 63 50 C71 50 77 57 77 66 C77 76 70 82 62 82 C54 82 48 76 48 66Z" fill="#823730"/>
        <path d="M52 66 C52 59 57 54 62.5 54 C68 54 73 59 73 66 C73 73 68 78 62.5 78 C57 78 52 73 52 66Z" fill="#EFE3C9"/>
        <g fill="#B23C3A">${[[56, 60], [60, 58], [64, 58], [68, 61], [55, 65], [59, 63], [63, 63], [67, 65], [70, 67], [56, 70], [60, 68], [64, 68], [68, 71], [58, 74], [62, 73], [66, 75]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="2.1"/>`).join('')}</g>
        <path d="M62 54 V78 M52.6 66 H72.4" stroke="#E6D3A6" stroke-width=".8"/>
        </g>
        <path d="M9 92 C30 88 60 94 91 90 V100 H9Z" fill="#CAB277" opacity=".7"/>`, sky: ['#E6D3A6', '#F3ECDF'] },
    { name: 'doves', value: 'Af 25', label: 'the blue domes of Mazar-i-Sharif and white doves', art: `${panel}
        ${dove(26, 36, 1, -12)}${dove(64, 31, .8, 8)}${dove(78, 40, .7, -6)}${dove(40, 29, .6, 10)}
        <path d="M18 98 V58 H22 V98Z M78 98 V58 H82 V98Z" fill="#4F86A0"/><path d="M17.4 58 H22.6 L20 52Z M77.4 58 H82.6 L80 52Z" fill="#3F6E8C"/>
        <path d="M18 64 H22 M18 72 H22 M78 64 H82 M78 72 H82" stroke="#E6CFA0" stroke-width=".8"/>
        <path d="M26 98 V70 H74 V98Z" fill="#E9DFC9"/><path d="M26 70 H74" stroke="#4F86A0" stroke-width="2.4"/>
        <path d="M33 70 C33 58 40 52 50 50 C60 52 67 58 67 70Z" fill="#4F86A0"/>
        <path d="M38 70 C38 61 43 56 50 54.6" stroke="#93ABB9" stroke-width="1.4" fill="none"/>
        <path d="M50 50 V44" stroke="#C3AD5D" stroke-width="1"/><circle cx="50" cy="43" r="1.2" fill="#C3AD5D"/>
        <path d="M44 98 V84 C44 79 56 79 56 84 V98Z" fill="#3F6E8C"/><path d="M30 98 V86 C30 83 37 83 37 86 V98Z M63 98 V86 C63 83 70 83 70 86 V98Z" fill="#4F86A0"/>
        <path d="M26 76 H74" stroke="#6FA3A8" stroke-width="1" stroke-dasharray="2 1.2"/>
        ${dove(40, 93, .55)}${dove(60, 95, .5, 6)}`, sky: ['#C8D2D2', '#F0EADF'] },
    { name: 'kites', value: 'Af 50', label: 'kites over the houses on Kabul\'s hillsides', art: `${panel}
        <path d="M36 92 C40 70 30 56 24 40 M58 90 C60 70 66 58 70 34 M50 92 C50 72 48 62 48 54" stroke="#472C23" stroke-width=".35" fill="none" opacity=".7"/>
        ${kite(24, 34, 1.15, -14, '#823730', '#BE847F')}${kite(70, 28, 1, 10, '#734358', '#BE847F')}${kite(48, 48, .8, -4, '#C3AD5D', '#E6D3A6')}
        <path d="M9 78 C24 68 40 72 54 66 C68 62 80 68 91 64 V100 H9Z" fill="#B7956A"/>
        <g>${[[12, 82, 7, 6, '#DFD2C2'], [20, 78, 6, 7, '#CAB277'], [27, 80, 7, 5, '#EFE3C9'], [35, 76, 6, 6, '#BE847F'], [42, 74, 7, 6, '#DFD2C2'], [50, 71, 6, 6, '#CAB277'], [57, 70, 7, 5, '#EFE3C9'], [65, 68, 6, 6, '#DFD2C2'], [73, 70, 7, 6, '#BE847F'], [81, 68, 7, 6, '#CAB277'],
            [14, 89, 7, 6, '#CAB277'], [22, 87, 6, 6, '#EFE3C9'], [30, 86, 7, 6, '#DFD2C2'], [38, 84, 6, 6, '#CAB277'], [46, 82, 7, 6, '#BE847F'], [54, 80, 6, 6, '#DFD2C2'], [62, 78, 7, 6, '#CAB277'], [70, 78, 6, 6, '#EFE3C9'], [78, 77, 7, 6, '#DFD2C2'], [86, 76, 6, 6, '#BE847F']]
            .map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + 2}" y="${y + 2}" width="1.6" height="1.8" fill="#472C23" opacity=".7"/>`).join('')}</g>
        <path d="M9 94 C30 90 60 94 91 90 V100 H9Z" fill="#946C52"/>`, sky: ['#B9C6C4', '#EFE6D6'] },
  ];
})();
// Drawn as if in coloured pencil rather than printed from vectors: every shape wavers a little
// (wobble), is outlined in a soft brown pencil line, is filled with a waxy, streaked colour that lets
// the paper show through (tooth), and is shaded with light diagonal hatching. The lettering wavers
// only a little, so it stays easy to read.
function afghanStamp(i = 0) {
  const st = STAMPS[i], holes = [];
  for (let k = 0; k <= 12; k++) holes.push([k * 100 / 12, 0], [k * 100 / 12, 124]);
  for (let k = 1; k < 15; k++) holes.push([0, k * 124 / 15], [100, k * 124 / 15]);
  return `<svg class="af-stamp" viewBox="0 0 100 124" role="img" aria-label="A postage stamp of Afghanistan: ${st.label}">
    <defs>
      <style>
        .af-stamp .art :is(path, circle, ellipse, rect):not([stroke]):not([fill^="url"]) {stroke:#472C23; stroke-opacity:.55; stroke-width:.55; stroke-linejoin:round; stroke-linecap:round}
      </style>
      <mask id="af-stamp-edge"><rect width="100" height="124" fill="#fff"/>${holes.map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.1"/>`).join('')}</mask>
      <pattern id="af-stamp-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <path d="M0 .6 H2.2" stroke="#472C23" stroke-width=".32"/>
      </pattern>
      <filter id="af-stamp-print" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="4" result="wobble"/>
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="drawn"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.1 .55" numOctaves="2" seed="9" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.8 0 0 0 1.9" result="tooth"/>
        <feComposite in="drawn" in2="tooth" operator="in"/>
      </filter>
      <filter id="af-stamp-type" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="1" seed="2" result="w"/>
        <feDisplacementMap in="SourceGraphic" in2="w" scale=".9" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      ${`<linearGradient id="af-stamp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.sky[0]}"/><stop offset="1" stop-color="${st.sky[1]}"/></linearGradient>`}
    </defs>
    <g mask="url(#af-stamp-edge)">
      <rect width="100" height="124" fill="#F3ECDF"/>
      <g filter="url(#af-stamp-print)">
        <g class="art">${st.art}</g>
        <rect x="9" y="9" width="82" height="90" fill="url(#af-stamp-hatch)" opacity=".16"/>
        <rect x="9" y="99" width="82" height="16" fill="#F3ECDF"/>
        <rect x="9" y="9" width="82" height="106" fill="none" stroke="#734358" stroke-width=".9"/>
      </g>
      <g filter="url(#af-stamp-type)">
        <text x="50" y="110.6" text-anchor="middle" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="9.2" letter-spacing=".9" fill="#734358">AFGHANISTAN</text>
        <text x="13" y="21" font-family="'Darker Grotesque', sans-serif" font-weight="800" font-size="10" fill="#472C23">${st.value}</text>
        <text x="87.5" y="20.5" text-anchor="end" font-family="Tahoma, 'Segoe UI', sans-serif" font-size="7.2" fill="#472C23">افغانستان</text>
      </g>
    </g>
  </svg>`;
}

function paintStudio(sheet) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio paint-studio';
  dialog.setAttribute('aria-label', 'Paint it yourself');
  // The painting is the front of a postcard. Turned over, its back is a postcard's back: a note,
  // who it is to and from, a stamp, and Take the piece. Both sides are always there; turning the
  // card only shows one or the other, so nothing written or painted is lost.
  dialog.innerHTML = `
    <div class="stage">
      <div class="postcard">
        <div class="card">
          <div class="face front" title="Turn the postcard over"><div class="canvas"></div></div>
          <div class="face back" inert>
            <p class="pc-head" aria-hidden="true">Post card</p>
            <textarea class="pc-message" aria-label="Your note" maxlength="600" placeholder="Write a few lines from this place, for someone you would like to send a little of it to…"></textarea>
            <p class="pc-place" aria-hidden="true"></p>
            <div class="pc-address">
              <div class="pc-stamp">${afghanStamp()}</div>
              <label class="pc-line pc-to"><span>To</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="someone far away"></label>
              <label class="pc-line pc-from"><span>From</span><input type="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="your name"></label>
              <button class="take">Take the piece</button>
            </div>
          </div>
        </div>
      </div>
      <button class="pc-flip" aria-pressed="false">Turn it over</button>
    </div>
    <div class="caption">
      <h2>Paint it yourself</h2>
      <p class="which" aria-live="polite"></p>
      <div class="tools">
        <button class="new" data-stroke>New</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  const find = s => dialog.querySelector(s);
  const holder = find('.canvas'), status = find('.which'), take = find('.take'), make = find('.new');
  const postcard = find('.postcard'), front = find('.front'), back = find('.back'), flipper = find('.pc-flip'), printed = find('.pc-place');
  let flipped = false;
  let stampNow = -1;
  function restamp() {                     // every new postcard gets a stamp of its own, never the last one again
    let i;
    do i = Math.floor(Math.random() * STAMPS.length); while (i === stampNow && STAMPS.length > 1);
    stampNow = i; find('.pc-stamp').innerHTML = afghanStamp(i);
  }
  // Turn the card over (or back). The card lifts a little as it turns.
  function flip(over = !flipped) {
    if (over === flipped) return;
    flipped = over;
    postcard.classList.toggle('flipped', over);
    back.inert = !over; front.inert = over;
    flipper.textContent = over ? 'Turn it back' : 'Turn it over';
    flipper.setAttribute('aria-pressed', over);
    if (!still.matches) postcard.animate([{ transform: 'none' }, { transform: 'translateY(-1.2%) scale(1.035)', offset: .45 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  }
  front.onclick = () => flip(true);
  flipper.onclick = () => flip();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.body.append(dialog);
  let sketch = null, kit = null, busy = false;
  const wind = typeof forestWind === 'function' ? forestWind(holder) : null;   // the breeze over a finished forest: wind.js

  function fade(el, from, to, duration, pseudoElement) {
    if (still.matches) return Promise.resolve();
    const run = el.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease-in-out', fill: 'forwards', pseudoElement });
    return Promise.race([run.finished.catch(() => {}), new Promise(done => setTimeout(done, duration + 80))]);
  }
  const both = (from, to, duration) => Promise.all([fade(dialog, from, to, duration), fade(dialog, from, to, duration, '::backdrop')]);

  // ---------- the original main.js, in instance mode ----------
  function run(p) {
    let forest = null, painting = null, saving = false, wanted = false, seedNow = 0, lookX = 0, lookY = 0, aimX = 0, aimY = 0;
    const formatNow = () => p.width >= p.height * .95 ? 'wide' : 'tall';
    const size = () => [holder.clientWidth || 10, holder.clientHeight || 10];
    const freshSeed = () => 1 + Math.floor(Math.random() * 999998);

    p.setup = () => {
      p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
      p.createCanvas(...size()).elt.setAttribute('role', 'img');
      p.noLoop();
      studioKit(p).then(k => { kit = k; (restamp(), begin(freshSeed())); })
        .catch(() => { status.textContent = 'The forest could not be loaded.'; });
      holder.addEventListener('pointermove', e => {
        if (still.matches || e.pointerType === 'touch') return;
        const r = holder.getBoundingClientRect();
        aimX = (e.clientX - r.left) / r.width * 2 - 1; aimY = (e.clientY - r.top) / r.height * 2 - 1; p.loop();
      });
      holder.addEventListener('pointerleave', () => { aimX = aimY = 0; p.loop(); });
      new ResizeObserver(resized).observe(holder);
    };

    function begin(seed) {
      if (saving || !kit) return;
      const { Forest } = kit;
      seedNow = seed; status.textContent = 'Place no. ' + seed; printed.textContent = '';
      const format = formatNow(), [w, h] = Forest.FORMATS[format], need = Math.max(p.width / w, p.height / h) * p.pixelDensity();
      if (forest) forest.planes.forEach(g => g.remove());
      if (painting?.result && painting.result !== forest) painting.result.planes.forEach(g => g.remove());
      wanted = false; take.textContent = 'Take the piece';
      wind?.stop();
      forest = null; painting = { steps: Forest.paint(seed, format, p.constrain(need, .8, 1.5)) };
      p.clear(); p.loop();
    }
    // Advance a painting for a few milliseconds. Returns true when it is finished.
    function work(job, budget) {
      const t = performance.now();
      let r;
      do { r = job.steps.next(); if (r.value) job.result = r.value; } while (!r.done && performance.now() - t < budget);
      return r.done;
    }
    p.draw = () => {
      if (painting) {
        const done = work(painting, STUDIO.frameBudget);
        if (painting.result) forest = painting.result;
        if (forest && !painting.named) {          // the place is decided before a stroke is painted: say what it is
          painting.named = true;
          status.textContent = `Place no. ${seedNow}: ${forest.scene.name}`;
          printed.textContent = `No. ${seedNow}  \u00B7  ${forest.scene.name}`;
        }
        if (done) {
          painting = null;
          if (wanted) { wanted = false; setTimeout(save, 0); }   // Take the piece was pressed while it was painting
          if (!dialog.open) pin();                                // finished after the studio was closed
          wind?.start(forest.planes, place);                     // painted: now the wind may rise
          p.drawingContext.canvas.setAttribute('aria-label', `A painted place: ${forest.scene.name}, in ${forest.scene.family} colours. Place no. ${seedNow}.`);
        }
      }
      lookX += (aimX - lookX) * .06; lookY += (aimY - lookY) * .06;
      if (forest) show();
      if (!painting && Math.abs(aimX - lookX) + Math.abs(aimY - lookY) < .002) p.noLoop();   // nothing moves: rest
    };
    // Where each plane lies on the canvas, [x, y, width, height], as show() draws them.
    function place() {
      const { W, H } = forest.scene, k = Math.max(p.width / W, p.height / H) * 1.035;
      return forest.planes.map((g, i) => { const d = [1, 4, 9, 17][i] * k * .8; return [(p.width - W * k) / 2 - lookX * d, (p.height - H * k) / 2 - lookY * d * .5, W * k, H * k]; });
    }
    function show() {
      const { W, H } = forest.scene, k = Math.max(p.width / W, p.height / H) * 1.035, c = p.drawingContext;
      p.clear();
      forest.planes.forEach((g, i) => {
        const d = [1, 4, 9, 17][i] * k * .8;
        c.drawImage(g.elt, (p.width - W * k) / 2 - lookX * d, (p.height - H * k) / 2 - lookY * d * .5, W * k, H * k);
      });
    }
    let settle;
    function resized() {
      const [w, h] = size();
      if (Math.abs(w - p.width) < 1 && Math.abs(h - p.height) < 1) return;
      p.resizeCanvas(w, h); p.loop(); clearTimeout(settle);
      settle = setTimeout(() => { if (kit && forest && kit.Forest.FORMATS[formatNow()][0] !== forest.scene.W) begin(seedNow); }, 350);
    }
    // The saved picture is painted again from the same seed at 4000 pixels wide, not enlarged.
    function save() {
      if (painting) { wanted = true; take.textContent = 'Finishing the painting'; return; }
      if (saving || !forest) return;
      saving = true; setBusy(true);
      const label = 'Take the piece', seed = seedNow, format = forest.scene.W > forest.scene.H ? 'wide' : 'tall';
      const job = { steps: kit.Forest.paint(seed, format, STUDIO.exportUnit) };
      const finish = text => {
        take.textContent = text; saving = false; setBusy(false);
        setTimeout(() => { if (!saving) take.textContent = label; }, 2500);
      };
      const tick = () => {
        try {
          const done = work(job, 60);
          take.textContent = 'Painting ' + Math.round((job.result ? job.result.progress : 0) * 100) + '%';
          if (!done) return setTimeout(tick, 0);
          const [first, ...rest] = job.result.planes, c = first.drawingContext;
          c.setTransform(1, 0, 0, 1, 0, 0); rest.forEach(g => c.drawImage(g.elt, 0, 0));
          first.elt.toBlob(blob => {
            job.result.planes.forEach(g => g.remove());
            if (!blob) return finish('Could not save');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = `place-${seed}.png`;
            document.body.append(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 20000); finish('Taken');
          }, 'image/png');
        } catch (e) { console.error(e); finish('Could not save'); }
      };
      tick();
    }
    // The forest as it stands, flattened and seen straight on, small enough for the sheet on the desk.
    function snapshot() {
      if (!forest) return null;
      const [first] = forest.planes, w = Math.min(1000, first.elt.width), c = document.createElement('canvas');
      c.width = w; c.height = Math.round(w * first.elt.height / first.elt.width);
      const x = c.getContext('2d');
      forest.planes.forEach(g => x.drawImage(g.elt, 0, 0, c.width, c.height));
      return c.toDataURL('image/jpeg', .88);
    }
    p.studio = {
      fresh: () => (restamp(), begin(freshSeed())),
      save,
      snapshot,
      painting: () => !!painting,
      rest: () => { aimX = aimY = 0; lookX = lookY = 0; if (!painting) p.noLoop(); }   // an unfinished forest goes on being painted
    };
  }
  // ------------------------------------------------------------

  function setBusy(on) { busy = on; make.disabled = take.disabled = on; }
  // Out of the studio, the sheet on the desk shows the forest just painted; pressed, it opens the studio
  // again on that same forest, with New and Take the piece as before.
  function pin() {
    const shot = sketch?.studio?.snapshot();
    if (!shot) return;
    let img = sheet.querySelector('img.painted');
    if (!img) {
      img = new Image();
      img.className = 'painted'; img.alt = ''; img.draggable = false;
      sheet.prepend(img);
      sheet.classList.add('has-painting');
    }
    img.src = shot;
  }
  async function fresh() {
    if (busy || !sketch?.studio) return;
    setBusy(true);
    if (flipped) { flip(false); await new Promise(done => setTimeout(done, still.matches ? 0 : 650)); }   // show the front, then paint the new place on it
    await fade(holder, 1, 0, 220);          // the old place fades, the new one is painted in
    sketch.studio.fresh();
    holder.getAnimations().forEach(a => a.cancel());
    setBusy(false);
  }
  async function open() {
    dialog.showModal();
    wind?.resume();
    sketch?.loop();                          // back on the forest left here
    if (!sketch) loadP5().then(P5 => { sketch = new P5(run, holder); })
      .catch(() => { status.textContent = 'The forest could not be loaded.'; });
    await both(0, 1, 280);
  }
  async function close() {
    await both(1, 0, 220);
    dialog.close();
    wind?.pause();
    dialog.getAnimations({ subtree: true }).forEach(a => a.cancel());
    sketch?.studio?.rest();
    pin();
    sheet.focus({ preventScroll: true });
  }
  make.onclick = fresh;
  take.onclick = () => sketch?.studio?.save();
  find('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  dialog.onkeydown = e => {
    if (e.target.matches('input, textarea')) return;                       // writing on the card
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'n' || e.key === 'N') fresh();
    if (e.key === 's' || e.key === 'S') sketch?.studio?.save();
  };
  return { open, remove: () => { wind?.stop(); sketch?.remove(); dialog.remove(); } };
}
