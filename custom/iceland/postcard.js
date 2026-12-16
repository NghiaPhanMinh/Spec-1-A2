/* Iceland's postcard, at the foot of the page. Same format as the Afghanistan one (a border round a generated
   picture; on the back a note, To, From, a stamp and a printed line). The picture is the lake on this page.
   The border is cross-stitched with the eight-petalled rose (áttablaðarós) of Icelandic pattern books. */
function icelandPostcard(main, lakeFigure) {
  const ROSE = ['...#....#...','...##..##...','...######...','###.####.###','.###.##.###.','..###..###..','..###..###..','.###.##.###.','###.####.###','...######...','...##..##...','...#....#...'];
  const C = { ground: '#505B3F', edge: '#2B1B14', cream: '#EFE6D8', gold: '#C3AD5D', rose: '#BE847F' };
  const ROWS = 18, P = 18;
  function knot(u, v) {                                 // the colour at u along a side, v rows in from the edge
    if (v === 0 || v === 17) return C.edge;
    if (v === 1 || v === 16) return u % 2 ? C.cream : C.ground;
    const x = u % P, y = v - 3;
    if (x < 12 && y >= 0 && y < 12) return ROSE[y][x] === '#' ? (Math.abs(x - 5.5) < 2.6 && Math.abs(y - 5.5) < 2.6 ? C.gold : C.cream) : C.ground;
    if (Math.abs(x - 14.5) + Math.abs(y - 5.5) <= 2) return C.rose;
    return C.ground;
  }
  function stitch(c, x, y, s, col) {
    c.fillStyle = col; c.fillRect(x, y, s + .6, s + .6);
    if (col !== C.ground && col !== C.edge) { c.strokeStyle = 'rgba(43,27,20,.28)'; c.lineWidth = s * .14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s); c.moveTo(x + s, y); c.lineTo(x, y + s); c.stroke(); }
  }
  function border(c, W, H, band) {
    const row = band / ROWS;
    [[band, 0, 0, W - 2 * band], [W - band, H, Math.PI, W - 2 * band], [W, band, Math.PI / 2, H - 2 * band], [0, H - band, -Math.PI / 2, H - 2 * band]].forEach(([tx, ty, turn, len]) => {
      const n = Math.max(1, Math.round((len / row) / P)) * P + 0, s = len / n;
      c.save(); c.translate(tx, ty); c.rotate(turn);
      for (let u = 0; u < n; u++) for (let v = 0; v < ROWS; v++) stitch(c, u * s, v * row, Math.max(s, row), knot(u + P - 3, v));
      c.restore();
    });
    [[0, 0], [W - band, 0], [W - band, H - band], [0, H - band]].forEach(([x, y]) => {
      for (let i = 0; i < ROWS; i++) for (let j = 0; j < ROWS; j++) {
        const edge = i === 0 || j === 0 || i === 17 || j === 17, a = i - 3, b = j - 3;
        stitch(c, x + i * row, y + j * row, row, edge ? C.edge : a >= 0 && a < 12 && b >= 0 && b < 12 && ROSE[b][a] === '#' ? C.gold : C.ground);
      }
    });
  }
  const stampArt = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="248" viewBox="0 0 100 124" aria-label="Iceland stamp: aurora over a lake and footprints">
    <defs><filter id="ice-grain"><feTurbulence baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter></defs><g filter="url(#ice-grain)"><rect width="100" height="124" fill="#EFE6D8"/>
    <rect x="8" y="8" width="84" height="88" fill="#2B1B14"/>
    <path d="M8 46 C28 28 46 52 64 34 S86 28 92 24 L92 44 C76 52 62 46 48 62 S22 56 8 68Z" fill="#9FAE84" opacity=".85"/>
    <path d="M8 70 C30 58 52 74 92 50" stroke="#BE847F" stroke-width="2" fill="none" opacity=".7"/>
    <path d="M8 76 C34 72 62 82 92 74 V96 H8Z" fill="#946C52"/>
    ${[[20,90],[31,86],[43,89],[55,84],[67,87],[79,82]].map(([x,y]) => `<g transform="translate(${x} ${y}) rotate(-14)" fill="#EFE6D8"><ellipse cx="1.4" rx="3.2" ry="1.8"/><circle cx="-3.2" r="1.4"/></g>`).join('')}
    <text x="50" y="112" text-anchor="middle" font-family="IM Fell English, serif" font-size="13" fill="#823730">ÍSLAND</text></g></svg>`;

  const card = document.createElement('section');
  card.className = 'ice-postcard';
  card.innerHTML = `<button class="ice-pc-desk" type="button" aria-label="Open the postcard from the lake"><canvas></canvas></button>
    <p class="ice-pc-cap">A postcard from the lake. Press it to write on the back.</p>`;
  main.append(card);
  const dialog = document.createElement('dialog');
  dialog.className = 'ice-pc-dialog';
  dialog.innerHTML = `<div class="ice-pc" data-side="front">
      <button class="ice-pc-face pc-front" type="button" aria-label="Turn the postcard over"><canvas></canvas></button>
      <div class="ice-pc-face pc-back"><canvas></canvas>
        <div class="ice-pc-inner">
          <p class="pc-h">Post card</p>
          <textarea aria-label="Your note" maxlength="400" placeholder="Write to someone who should not have to walk alone…"></textarea>
          <div class="pc-side"><div class="pc-st">${stampArt}</div>
            <label><span>To</span><input maxlength="60" placeholder="someone far away"></label>
            <label><span>From</span><input maxlength="60" placeholder="your name"></label>
            <p class="pc-say">The light holds while someone holds it.<br>Now it is your turn.</p></div>
          <p class="pc-small">A lake in Iceland, at night · © 2026 Spec 1 group</p>
        </div></div></div>
    <p class="ice-pc-hint">Press the picture to turn the postcard over.</p>
    <div class="ice-pc-tools"><button type="button" class="pc-flip">Turn it over</button><button type="button" class="take">Take the postcard</button><button type="button" class="close">Back</button></div>`;
  document.body.append(dialog);
  const pc = dialog.querySelector('.ice-pc'), picture = new Image(), stampImg = new Image();
  stampImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stampArt);
  picture.onload = () => drawAll();
  // the lake as it is now, asked from the lake page itself once it has been painted
  let tries = 0, timer = 0;
  function fetchPicture() {
    const w = lakeFigure.querySelector('iframe')?.contentWindow;
    const url = w && typeof w.shot === 'function' ? w.shot() : null;
    if (url) picture.src = url; else if (tries++ < 60) timer = setTimeout(fetchPicture, 700);
  }
  function draw(canvas, side, width) {
    const W = width, H = Math.round(W / 1.5), band = Math.round(Math.max(18, W * .055));
    canvas.width = W; canvas.height = H; const c = canvas.getContext('2d');
    c.fillStyle = C.cream; c.fillRect(0, 0, W, H);
    if (side === 'front' && picture.width) {
      const bw = W - 2 * band - 8, bh = H - 2 * band - 8, k = Math.max(bw / picture.width, bh / picture.height), sw = bw / k, sh = bh / k;
      c.drawImage(picture, (picture.width - sw) / 2, (picture.height - sh) / 2, sw, sh, band + 4, band + 4, bw, bh);
    }
    border(c, W, H, band);
  }
  function drawAll() {
    draw(card.querySelector('canvas'), 'front', 900);
    draw(dialog.querySelector('.pc-front canvas'), 'front', 1500);
    draw(dialog.querySelector('.pc-back canvas'), 'back', 1500);
  }
  const turn = () => { pc.dataset.side = pc.dataset.side === 'front' ? 'back' : 'front'; };
  card.querySelector('button').onclick = () => { fetchPicture(); pc.dataset.side = 'front'; dialog.showModal(); };
  dialog.querySelector('.pc-front').onclick = turn;
  dialog.querySelector('.pc-flip').onclick = turn;
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.querySelector('.take').onclick = () => {
    const out = document.createElement('canvas'); out.width = 1500; out.height = 2040; const c = out.getContext('2d');
    const f = document.createElement('canvas'), b = document.createElement('canvas'); draw(f, 'front', 1500); draw(b, 'back', 1500);
    c.drawImage(f, 0, 0); c.drawImage(b, 0, 1040);
    const [note] = dialog.getElementsByTagName('textarea'), [to, from] = dialog.querySelectorAll('input');
    c.drawImage(stampImg, 1190, 1150, 180, 223);
    c.fillStyle = '#472C23'; c.fillRect(750, 1190, 2, 700);
    c.textAlign = 'center'; c.font = '700 26px "Darker Grotesque", sans-serif'; c.fillText('P O S T   C A R D', 750, 1155); c.textAlign = 'left';
    c.fillRect(800, 1655, 570, 2); c.fillRect(800, 1735, 570, 2);
    c.font = '44px "Reenie Beanie", cursive';
    let line = '', y = 1200;
    for (const word of note.value.split(/\s+/)) { if (c.measureText(line + word).width > 560) { c.fillText(line, 130, y); line = ''; y += 52; } line += word + ' '; }
    c.fillText(line, 130, y);
    c.fillText('To  ' + to.value, 800, 1645); c.fillText('From  ' + from.value, 800, 1725);
    c.fillStyle = '#823730'; c.font = 'italic 34px "IM Fell English", serif'; c.textAlign = 'right'; c.fillText('The light holds while someone holds it.', 1370, 1810); c.fillText('Now it is your turn.', 1370, 1856);
    const a = document.createElement('a'); a.href = out.toDataURL('image/png'); a.download = 'iceland-postcard.png'; a.click();
  };
  drawAll(); fetchPicture();
  return () => { clearTimeout(timer); card.remove(); dialog.remove(); };
}
