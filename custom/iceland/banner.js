// Iceland: "make your banner", under "2025: still walking". A blank sign lies on the page; pressed, it opens to be painted.
// Words and drawings come from the 1975 placards (kvennasogusafn.is and a photo of Lækjartorg). layout.js calls icelandBanner().
function icelandBanner(sheet) {
  const SERIF = 'IM Fell English', NOTE = 'Reenie Beanie';
  const sign_ = document.createElement('button');
  sign_.type = 'button'; sign_.className = 'ice-banner'; sign_.setAttribute('aria-label', 'make your banner'); sign_.innerHTML = '<img alt="">';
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
    sign_.querySelector('img').src = g.elt.toDataURL(); kill(g);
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
