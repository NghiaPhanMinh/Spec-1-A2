// Things for making and carrying a banner, drawn for this page: a megaphone, a pin, a tin of paint and a flat brush.
// Inked and toned like the desk things on the other country pages (wobbling edge, paper tooth, soft shade).
const icelandDeco = (() => {
  const svg = (cls, box, wobble, body) => { const id = 'ib-' + cls; return `<svg class="ib-d ib-d-${cls}" viewBox="${box}"><defs>
    <filter id="${id}-ink" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="${wobble}"/></filter>
    <filter id="${id}-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
    <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#946C52"/><stop offset=".25" stop-color="#EFE6D8"/><stop offset=".6" stop-color="#CBBBA0"/><stop offset="1" stop-color="#74503D"/></linearGradient>
    <linearGradient id="${id}-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EFE2"/><stop offset=".55" stop-color="#DFD2C2"/><stop offset="1" stop-color="#A98F6E"/></linearGradient>
    </defs><g filter="url(#${id}-tooth)"><g filter="url(#${id}-ink)" stroke="#3a231c" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${body}</g></g></svg>`; };

  const horn = svg('horn', '0 0 220 160', 1.8, `
    <path d="M128 88 L142 140 Q144 148 154 146 L164 144 Q171 142 169 134 L156 84 Z" fill="#472C23"/>
    <path d="M147 100 Q128 112 141 126" fill="none" stroke-width="4"/>
    <path d="M36 14 C70 36 120 54 164 56 L164 92 C120 94 70 112 36 140 Z" fill="url(#ib-horn-cream)"/>
    <path d="M122 50 C132 52 142 54 150 55 L150 93 C142 93 132 95 122 97 Z" fill="#823730"/>
    <ellipse cx="36" cy="77" rx="17" ry="64" fill="#823730"/><ellipse cx="37" cy="77" rx="10" ry="52" fill="#472C23"/><ellipse cx="40" cy="77" rx="4" ry="16" fill="#CAB277"/>
    <rect x="163" y="52" width="22" height="44" rx="6" fill="url(#ib-horn-metal)"/><rect x="185" y="62" width="16" height="24" rx="5" fill="#472C23"/>
    <path d="M52 32 C84 48 112 58 156 62" stroke="#FFF8EA" stroke-width="4" fill="none" opacity=".7"/>`);
  // the pin: aged paper under the rim, the fist in the woman sign from the placards, painted by hand
  const pin = svg('pin', '0 0 110 110', 2.6, `
    <circle cx="55" cy="55" r="50" fill="#CAB277" stroke-width="1.6"/><circle cx="55" cy="55" r="45" fill="#EFE6D8" stroke="#946C52" stroke-width="1"/>
    <path d="M16 62 C20 90 50 104 76 92 C60 96 30 90 16 62 Z" fill="#CAB277" stroke="none" opacity=".55"/>
    <g fill="#823730" stroke="none">
      <path d="M55 13 C72 12 84 26 83 41 C84 57 71 69 55 68 C39 69 26 57 27 41 C26 25 39 13 55 13 Z M55 22 C44 22 35 30 36 41 C35 52 45 60 55 59 C66 60 75 51 74 40 C75 30 66 21 55 22 Z" fill-rule="evenodd"/>
      <path d="M50 64 L60 65 L59 96 L51 95 Z M39 76 L72 77 L71 86 L40 85 Z"/>
      <path d="M43 30 q4 -5 8 0 l0 9 -8 0 Z M51 27 q4 -5 8 0 l0 12 -8 0 Z M59 28 q4 -5 8 0 l0 11 -8 0 Z M66 33 q4 -3 6 1 l-1 10 -5 0 Z"/>
      <path d="M43 40 L71 40 Q73 48 65 52 L64 61 L47 61 L47 51 Q41 47 43 40 Z"/>
    </g>
    <path d="M42 45 Q52 42 62 45" fill="none" stroke="#EFE6D8" stroke-width="2.6"/>
    <path d="M51 31 V39 M59 31 V39" fill="none" stroke="#EFE6D8" stroke-width="1.4"/>
    <path d="M18 40 Q27 17 50 11" fill="none" stroke="#FFF8EA" stroke-width="4" opacity=".6"/>`);
  const tin = svg('tin', '0 0 170 170', 1.8, `
    <path d="M10 152 C6 138 30 134 50 142 C66 148 62 164 40 164 C22 164 13 161 10 152 Z" fill="#823730" stroke="none"/><circle cx="72" cy="160" r="3.5" fill="#823730" stroke="none"/>
    <path d="M36 52 C18 -4 142 -4 134 52" fill="none" stroke="#74503D" stroke-width="3"/>
    <path d="M34 52 L34 142 C34 162 136 162 136 142 L136 52 Z" fill="url(#ib-tin-metal)"/>
    <path d="M34 66 C54 82 116 82 136 66 M34 134 C54 150 116 150 136 134" fill="none" stroke-width="1.2" opacity=".6"/>
    <path d="M36 85 C60 98 110 98 134 85 L134 122 C110 135 60 135 36 122 Z" fill="#EFE6D8" stroke-width="1.2"/>
    <ellipse cx="85" cy="52" rx="51" ry="17" fill="url(#ib-tin-metal)"/><ellipse cx="85" cy="52" rx="44" ry="12" fill="#823730"/>
    <path d="M94 63 C106 65 118 61 126 58 L126 96 C126 108 114 108 113 97 L111 78 C110 72 106 72 105 78 L104 84 C103 92 95 92 95 84 Z" fill="#823730" stroke="none"/>
    <path d="M58 49 Q80 42 108 47" fill="none" stroke="#BE847F" stroke-width="3"/>
    <text x="80" y="119" text-anchor="middle" font-size="27" fill="#472C23" stroke="none" style="font-family:'Reenie Beanie',cursive">málning</text>`);
  const flat = svg('flat', '0 0 300 80', 1.5, `
    <path d="M108 28 C150 28 170 34 200 33 L278 27 C298 26 298 54 278 53 L200 47 C170 46 150 52 108 52 Z" fill="#946C52"/>
    <circle cx="275" cy="40" r="6" fill="#EFE6D8"/>
    <rect x="72" y="14" width="40" height="52" rx="4" fill="url(#ib-flat-metal)"/><path d="M84 15V65M100 15V65" stroke-width="1" opacity=".6"/><circle cx="92" cy="24" r="2.4" fill="#472C23"/><circle cx="92" cy="56" r="2.4" fill="#472C23"/>
    <path d="M74 14 C52 12 30 15 8 13 L13 24 L6 32 L12 41 L5 50 L13 57 L8 67 C30 65 52 68 74 66 Z" fill="#CAB277"/>
    <path d="M36 14 C40 30 30 44 38 66 C24 65 16 66 8 67 L13 57 L5 50 L12 41 L6 32 L13 24 L8 13 C18 15 28 13 36 14 Z" fill="#823730" stroke="none"/>
    <path d="M70 24 H40 M70 34 H34 M70 46 H38 M70 57 H42" fill="none" stroke="#74503D" stroke-width="1" opacity=".7"/>
    <path d="M118 33 C150 34 172 39 270 32" fill="none" stroke="#FFF8EA" stroke-width="2.4" opacity=".55"/>`);
  const note = `<svg class="ib-d ib-d-note" viewBox="0 0 170 92"><text x="62" y="28" font-size="29" fill="#734358" style="font-family:'Reenie Beanie',cursive">press to paint it.</text>
    <path d="M70 40 C62 62 42 72 10 70 M24 60 L9 70 L23 80" fill="none" stroke="#734358" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return horn + pin + tin + flat + note;
})();
// Iceland: "make your banner", under "2025: still walking". A blank sign lies on the page; pressed, it opens to be painted.
// Words and drawings come from the 1975 placards (kvennasogusafn.is and a photo of Lækjartorg). layout.js calls icelandBanner().
function icelandBanner(sheet) {
  const SERIF = 'IM Fell English', NOTE = 'Reenie Beanie';
  const sign_ = document.createElement('button');
  sign_.type = 'button'; sign_.className = 'ice-banner'; sign_.setAttribute('aria-label', 'make your banner'); sign_.innerHTML = '<img class="ib-sign" alt=""><span class="ib-deco" aria-hidden="true">' + icelandDeco + '</span>';
  sheet.append(sign_);
  // wide page: in the empty corner under the sheet, left of the map; narrower: in flow under it, before the ranking and map
  const wide = matchMedia('(min-width: 1101px)');
  const place = () => {
    sheet.style.minHeight = ''; sign_.style.top = sign_.style.left = '';
    const text = sheet.querySelector('.text');
    if (!wide.matches || !text) return;
    const top = text.offsetTop + text.offsetHeight + 16;
    sign_.style.top = top + 'px'; sign_.style.left = (text.offsetLeft + (text.offsetWidth - sign_.offsetWidth) / 2) + 'px';
    const need = top + sign_.offsetHeight + 8;
    if (need > sheet.offsetHeight) sheet.style.minHeight = need + 'px';
  };
  const watch = new ResizeObserver(() => requestAnimationFrame(place));
  watch.observe(sheet); watch.observe(sign_); addEventListener('resize', place);
  const dialog = document.createElement('dialog');
  dialog.className = 'ice-studio'; dialog.dataset.tab = 'words'; dialog.setAttribute('aria-label', 'make your banner');
  dialog.innerHTML = `
  <button id="ib-close" type="button" aria-label="close">×</button>
  <div id="ib-left">
    <section data-panel="paint"><h2>pick a paint</h2><div id="ib-paint"></div></section>
    <section data-panel="paper"><h2>pick a paper</h2><div id="ib-paper"></div></section>
  </div>
  <div id="ib-mid"><div id="ib-easel"></div><section id="ib-drawbox" data-panel="drawing"><h2>add a drawing</h2><div id="ib-draw"></div></section></div>
  <div id="ib-tabs"><button type="button" data-tab="words" aria-pressed="true">words</button><button type="button" data-tab="paint">paint</button><button type="button" data-tab="paper">paper</button><button type="button" data-tab="drawing">drawing</button></div>
  <div id="ib-right">
    <div class="ib-sheet" data-panel="words"><h2>pick words</h2><div id="ib-words"></div><input id="ib-own" maxlength="40" placeholder="write your own" aria-label="write your own words"></div>
    <button id="ib-raise" type="button">raise it</button>
  </div>
  <p class="ib-hint">pick paint, paper, drawing and words, then press “raise it”.</p>
`;
  document.body.append(dialog);
  let dead = false, running = null;
  const fonts = ["20px 'IM Fell English'", "italic 20px 'IM Fell English'", "20px 'Reenie Beanie'"].map(f => document.fonts.load(f).catch(() => {}));   // a font that fails must not stop the sign
  Promise.all([loadP5(), ...fonts]).then(([P5]) => {
    if (dead) return;
const WORDS = [['Launajafnrétti í raun','real equal pay'],['Fleiri dagheimili','more day nurseries'],
  ['Kvennafrí – hvað svo?',"women's day off, what next?"],['Vaknið!','wake up!'],
  ['Baráttunni lýkur ekki í dag',"the fight doesn't end today"]];
const PAINTS = ['#823730','#734358','#505B3F','#C3AD5D','#BE847F','#946C52','#74503D','#472C23','#1A0D0B','#9FAE84'];
const PAPERS = [['torn','#F6EFE2','torn cream'],['lace','#E0C3BA','lace pink'],['stamp','#9FAE84','stamp sage'],['tag','#CAB277','tag straw']];
const DRAWS = ['none','fist','row','small'];
const W = 600, H = 456, CW = 720, CH = 640, KEY = 'iceland-banner-2';
let S = {paint:0, paper:0, draw:1, words:0, own:'', raised:false};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const lum = h => [1,3,5].map(i => parseInt(h.substr(i,2),16)/255)
  .map(c => c <= .04 ? c/12.9 : ((c+.055)/1.055)**2.4).reduce((a,c,i) => a + c*[.2126,.7152,.0722][i], 0);
const readable = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((m,n) => n-m); return (x+.05)/(y+.05) >= 1.6; };
const $ = s => dialog.querySelector(s);

const sketch = new P5(p => {
  let board, ink, reveal = 1, auto = null;
  const D = Math.min(2, window.devicePixelRatio || 1);
  const gfx = (w,h) => { const g = p.createGraphics(w,h); g.pixelDensity(D); return g; };
  // p5 1.11 throws inside Graphics.remove(), so drop the canvas ourselves
  const kill = g => { g.elt.remove(); const i = p._elements.indexOf(g); if (i > -1) p._elements.splice(i,1); };
  const tape = new Image(); tape.src = 'assets/kit/note.webp';

  function outline(g, shape) {
    const c = g.drawingContext; g.noStroke(); g.fill(255); p.randomSeed(11);
    if (shape === 'torn') {
      g.beginShape();
      const edge = (x0,y0,x1,y1) => { const n = Math.ceil(p.dist(x0,y0,x1,y1)/13);
        for (let i=0;i<n;i++) g.vertex(p.lerp(x0,x1,i/n)+p.random(-5,5), p.lerp(y0,y1,i/n)+p.random(-5,5)); };
      edge(11,11,W-11,11); edge(W-11,11,W-11,H-11); edge(W-11,H-11,11,H-11); edge(11,H-11,11,11); g.endShape(p.CLOSE);
    } else if (shape === 'lace') {
      const r = 23; g.rect(2*r,2*r,W-4*r,H-4*r); g.ellipseMode(p.RADIUS);
      const nx = Math.round((W-4*r)/(1.7*r)), ny = Math.round((H-4*r)/(1.7*r));
      for (let i=0;i<=nx;i++) { const x = 2*r+i*(W-4*r)/nx; g.circle(x,2*r,r); g.circle(x,H-2*r,r); }
      for (let i=0;i<=ny;i++) { const y = 2*r+i*(H-4*r)/ny; g.circle(2*r,y,r); g.circle(W-2*r,y,r); }
    } else if (shape === 'stamp') {
      g.rect(6,6,W-12,H-12); c.globalCompositeOperation = 'destination-out'; g.ellipseMode(p.RADIUS);
      for (let i=0;i<=15;i++) { const x = 6+i*(W-13)/15; g.circle(x,6,13); g.circle(x,H-7,13); }
      for (let i=0;i<=11;i++) { const y = 6+i*(H-13)/11; g.circle(6,y,13); g.circle(W-7,y,13); }
      c.globalCompositeOperation = 'source-over';
    } else {
      const k = 66; g.beginShape();
      [[k,6],[W-k,6],[W-6,k],[W-6,H-k],[W-k,H-6],[k,H-6],[6,H-k],[6,k]].forEach(v => g.vertex(...v)); g.endShape(p.CLOSE);
    }
    g.ellipseMode(p.CENTER);
  }
  function paperSheet(color, shape) {
    const g = gfx(W,H), c = g.drawingContext; outline(g, shape);
    c.globalCompositeOperation = 'source-in'; g.noStroke(); g.fill(color); g.rect(0,0,W,H);
    c.globalCompositeOperation = 'source-atop';
    const rg = c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.66);
    rg.addColorStop(0,'rgba(203,178,119,0)'); rg.addColorStop(1,'rgba(203,178,119,.2)');
    c.fillStyle = rg; c.fillRect(0,0,W,H); p.randomSeed(3);
    for (let i=0;i<5200;i++) { g.fill(p.random() < .5 ? 'rgba(116,80,61,.07)' : 'rgba(255,255,255,.22)'); g.circle(p.random(W), p.random(H), p.random(1,2.4)); }
    c.globalCompositeOperation = 'source-over';
    return g;
  }
  // drawings seen on the placards, in a 600x300 box
  function drawing(g, kind, x, y, w, color) {
    g.push(); g.translate(x,y); g.scale(w/600); g.noStroke(); g.fill(color);
    const ring = (cx,cy,r,sw) => { g.noFill(); g.stroke(color); g.strokeWeight(sw); g.circle(cx,cy,r*2); g.noStroke(); g.fill(color); };
    if (kind === 'fist' || kind === 'small') {
      ring(300,104,89,30); g.rect(283,200,34,98); g.rect(245,236,110,30);
      [58,50,52,62].forEach((t,i) => g.rect(250+i*26,t,23,112-t,11));
      g.rect(250,96,101,44,16); g.quad(268,132,336,132,322,196,280,196);
      g.erase(); g.stroke(0); g.strokeWeight(7); g.line(250,120,305,112); g.noErase(); g.noStroke(); g.fill(color);
      g.rect(246,118,66,22,11);
    } else if (kind === 'row') {
      [170,300,430].forEach(cx => { ring(cx,120,40,20); g.rect(cx-10,166,20,94); });
      g.rect(95,211,410,18);
    }
    g.pop();
  }
  function fitLines(g, text, maxW, maxH) {
    const words = text.toUpperCase().split(/\s+/).filter(Boolean); let best = {size:0, lines:[]};
    const splits = (i, lines) => {
      if (i === words.length) {
        g.textSize(100);
        const size = Math.min(150, maxW*100/Math.max(...lines.map(l => g.textWidth(l))), maxH/(lines.length*1.04));
        if (size > best.size) best = {size, lines:[...lines]}; return;
      }
      if (lines.length) splits(i+1, [...lines.slice(0,-1), lines[lines.length-1]+' '+words[i]]);
      if (lines.length < 3) splits(i+1, [...lines, words[i]]);
    };
    if (words.length > 7) words.splice(6, words.length-6, words.slice(6).join(' '));
    splits(0, []); return best;
  }
  function inkLayer(s) {
    const g = gfx(W,H), color = PAINTS[s.paint], kind = DRAWS[s.draw];
    const [isl, en] = s.words < 0 ? [s.own.trim(), ''] : WORDS[s.words];
    const th = kind === 'fist' || kind === 'row' ? H*.64 : kind === 'small' ? H*.8 : H;
    p.randomSeed(5);
    if (isl) {
      g.textFont(SERIF); g.textAlign(p.LEFT, p.CENTER);
      const room = th*(en ? (kind === 'none' ? .5 : .62) : .74);
      const {size, lines} = fitLines(g, isl, W*.82, room);
      const cy = th*(en ? .45 : .53);
      g.textSize(size); g.fill(color); g.stroke(color); g.strokeWeight(size/60);
      lines.forEach((l,i) => {
        let x = (W - g.textWidth(l))/2; const y = cy + (i-(lines.length-1)/2)*size*1.02;
        for (const ch of l) { const cw = g.textWidth(ch);
          g.push(); g.translate(x+cw/2, y+p.random(-3,3)); g.rotate(p.random(-.045,.045)); g.text(ch,-cw/2,0); g.pop(); x += cw; }
      });
      if (en) {
        g.noStroke(); g.fill('#472C23'); g.textFont(SERIF), g.textStyle(p.ITALIC); g.textSize(34); g.textAlign(p.CENTER, p.CENTER);
        g.text(en, W/2, Math.max(cy + lines.length*size*.51 + 26, th*(kind === 'none' ? .66 : .8)));
      }
    }
    if (kind === 'fist' || kind === 'row') drawing(g, kind, W*.29, H*.65, W*.42, color);
    if (kind === 'small') drawing(g, kind, W*.68, H*.73, W*.3, color);
    const c = g.drawingContext; c.globalCompositeOperation = 'destination-out'; g.noStroke();
    for (let i=0;i<2600;i++) { g.fill(0,p.random(40,110)); g.circle(p.random(W), p.random(H), p.random(1,2.6)); }
    c.globalCompositeOperation = 'source-over';
    return g;
  }
  function stick(g, x, y, w, h) {
    g.noStroke(); g.fill('#74503D'); g.rect(x-w/2,y,w,h,w/3); g.stroke(71,44,35,130); g.strokeWeight(2); p.randomSeed(9);
    for (let i=0;i<5;i++) { const sx = x+p.random(-w*.35,w*.35); g.line(sx, y+p.random(h*.2), sx+p.random(-3,3), y+h-p.random(8,h*.3)); }
    g.noStroke();
  }
  // whole sign: pole, paper, painted words, tape
  function sign(g, sheet, words, pole) {
    const c = g.drawingContext; stick(g, 360, 20+H-12, 34, pole);
    c.shadowColor = 'rgba(71,35,30,.38)'; c.shadowBlur = 26*D; c.shadowOffsetX = 8*D; c.shadowOffsetY = 14*D;
    g.image(sheet,60,20,W,H); c.shadowColor = 'transparent';
    if (words) g.image(words,60,20,W,H);
    [[88,48,-.62],[632,48,.58]].forEach(([x,y,a]) => { g.push(); g.translate(x,y); g.rotate(a); tape.naturalWidth && c.drawImage(tape,75,0,370,75,-75,-15.5,150,31); g.pop(); });
  }

  function rebuild(animate) {
    [board, ink].forEach(g => g && kill(g));
    board = paperSheet(PAPERS[S.paper][1], PAPERS[S.paper][0]); ink = inkLayer(S);
    clearInterval(auto); reveal = 1;
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal = 0; auto = setInterval(() => { reveal = Math.min(1, reveal+.05); if (reveal === 1) clearInterval(auto); p.redraw(); }, 16);
    }
    p.redraw();
  }

  p.setup = () => {
    p.pixelDensity(D);
    const cv = p.createCanvas(CW,CH); cv.parent($('#ib-easel')); cv.elt.removeAttribute('style');
    cv.elt.setAttribute('aria-label','your banner');
    p.noLoop(); rebuild(); pageSign();
    thumbs(); sync();
    tape.decode().then(() => { pageSign(); p.redraw(); }).catch(() => {});
  };
  p.draw = () => {
    p.clear(); sign(p, board, null, CH-20-H);
    const c = p.drawingContext; c.save(); c.beginPath(); c.rect(60, 20, W*reveal, H); c.clip(); p.image(ink,60,20,W,H); c.restore();
  };

  function raise() {
    if (S.words < 0 && !S.own.trim()) { $('#ib-own').focus(); return; }
    S.raised = true; save(); pageSign(); close(true);
  }
  function pageSign() {
    const g = gfx(CW,CH);
    if (S.raised) sign(g, board, ink, CH-20-H);
    else {
      const blank = paperSheet('#F6EFE2','torn'); sign(g, blank, null, CH-20-H);
      g.textFont(NOTE); g.textAlign(p.CENTER,p.CENTER); g.textSize(78); g.fill('#472C23'); g.text('make your banner.', 360, 248); kill(blank);
    }
    sign_.querySelector('.ib-sign').src = g.elt.toDataURL(); kill(g);
    sign_.setAttribute('aria-label', S.raised ? 'your banner – press to change it' : 'make your banner');
  }
  function open() { dialog.showModal(); p.redraw(); sync(); }
  function close(raised) { dialog.close(); if (raised) { sign_.classList.remove('up'); void sign_.offsetWidth; sign_.classList.add('up'); } sign_.focus({ preventScroll: true }); }

  function thumbs() {
    const small = (w,h,fn) => { const g = gfx(w,h); fn(g); const u = g.elt.toDataURL(); kill(g); return u; };
    PAPERS.forEach(([shape,color,name],i) => { const sh = paperSheet(color,shape); $(`#ib-paper [data-i="${i}"]`).innerHTML = `<img alt="${name}" src="${small(120,92,g => g.image(sh,0,0,120,92))}">`; kill(sh); });
    ['none','fist','row','small'].forEach((k,i) => {
      const u = small(130,80, g => { g.textFont(SERIF); g.textAlign(p.CENTER,p.CENTER); g.fill('#823730');
        if (k === 'none') { g.textFont(SERIF), g.textStyle(p.ITALIC); g.textSize(28); g.fill('#472C23'); g.text('none',65,40); }
        else if (k === 'small') { g.textSize(30); g.text('ABC',42,28); drawing(g,k,48,32,90,'#823730'); }
        else drawing(g,k,-5,5,140,'#823730'); });
      $(`#ib-draw [data-i="${i}"]`).innerHTML = `<img alt="${['no drawing','fist in the woman sign','row of woman signs','small sign in the corner'][i]}" src="${u}">`;
    });
  }
  function sync() {
    for (const k of ['paint','paper','draw','words'])
      dialog.querySelectorAll(`#ib-${k} [data-i]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S[k]));
    dialog.querySelectorAll('#ib-paint [data-i]').forEach(b => { const ok = readable(PAINTS[b.dataset.i], PAPERS[S.paper][1]); b.disabled = !ok; });
    $('#ib-own').classList.toggle('on', S.words < 0);
  }
  function pick(k, i) {
    S[k] = i;
    if (!readable(PAINTS[S.paint], PAPERS[S.paper][1])) S.paint = PAINTS.findIndex(c => readable(c, PAPERS[S.paper][1]));
    rebuild(k === 'words' || k === 'paint');
    sync(); save(); if (S.raised) pageSign();
  }

  // controls
  const make = (id, items, cls, fill) => items.forEach((it,i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.i = i; fill(b,it,i);
    b.onclick = () => pick(id, i); $('#ib-'+id).appendChild(b); });
  make('paint', PAINTS, 'ib-blob', (b,c) => { b.style.background = c; b.setAttribute('aria-label','paint '+c); });
  make('paper', PAPERS, 'ib-thumb', () => {}); make('draw', DRAWS, 'ib-thumb', () => {});
  make('words', WORDS, 'ib-line', (b,[a,c]) => { b.innerHTML = `<span lang="is">${a}</span><em>${c}</em>`; });
  $('#ib-own').addEventListener('input', e => { S.own = e.target.value; S.words = -1; rebuild(); sync(); save(); });
  $('#ib-own').addEventListener('focus', () => { if (S.words >= 0) { S.words = -1; rebuild(); sync(); } });
  $('#ib-own').value = S.own;
  dialog.querySelectorAll('#ib-tabs button').forEach(b => b.onclick = () => { dialog.dataset.tab = b.dataset.tab; dialog.querySelectorAll('#ib-tabs button').forEach(o => o.setAttribute('aria-pressed', o === b)); });
  $('#ib-raise').onclick = raise; sign_.onclick = open; $('#ib-close').onclick = () => close(false);
  dialog.oncancel = e => { e.preventDefault(); close(false); };
});
    running = sketch;
  });
  return () => { dead = true; running?.remove(); watch.disconnect(); removeEventListener('resize', place); sheet.style.minHeight = ''; dialog.remove(); sign_.remove(); };
}
