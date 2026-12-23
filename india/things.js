// India: the decorations laid on the page. A wedding necklace, a baby's pacifier and three lantern stickers.
// Each is painted once, on a transparent canvas, with the light from the top left. Nothing runs by itself.
// Code written with AI help (Claude).
const Things = (() => {
  const Date = { now: () => 0 };   // the p5 editor breaks a loop off after 0.1 s: here its clock stands still, so nothing is cut
  const TAU = Math.PI * 2;
  const C = { cream:'#DFD2C2', straw:'#CAB277', clay:'#946C52', wood:'#74503D', brick:'#472C23', soot:'#1A0D0B',
              red:'#823730', pale:'#EFE6D8', plum:'#734358', moss:'#505B3F', brass:'#C3AD5D', rose:'#BE847F', paper:'#F3ECDF' };
  let X, seed;                                   // the context being painted, and the seeded random
  function rand(a = 0, b = 1) {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return a + (((t ^ t >>> 14) >>> 0) / 4294967296) * (b - a);
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const q = rgb(b); return '#' + rgb(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const al = (h, a) => 'rgba(' + rgb(h).join(',') + ',' + a + ')';
  function linear(x0, y0, x1, y1, stops) {
    const g = X.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((s, i) => g.addColorStop(s[1] ?? i / (stops.length - 1), s[0]));
    return g;
  }
  function radial(x, y, r0, r1, stops, x1 = x, y1 = y) {
    const g = X.createRadialGradient(x, y, r0, x1, y1, r1);
    stops.forEach((s, i) => g.addColorStop(s[1] ?? i / (stops.length - 1), s[0]));
    return g;
  }
  const fill = style => { X.fillStyle = style; X.fill(); };
  const line = (style, w) => { X.strokeStyle = style; X.lineWidth = w; X.stroke(); };
  function circle(x, y, r) { X.beginPath(); X.arc(x, y, r, 0, TAU); }
  function oval(x, y, rx, ry, turn = 0) { X.beginPath(); X.ellipse(x, y, rx, ry, turn, 0, TAU); }
  function path(pts, open) {
    X.beginPath();
    pts.forEach((p, i) => { if (i) { X.lineTo(p[0], p[1]); } else { X.moveTo(p[0], p[1]); } });
    if (!open) { X.closePath(); }
  }
  const layer = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  // the thing is designed at w x h and fitted into whatever canvas it is given
  function begin(cv, w, h, start) {
    seed = start;
    X = cv.getContext('2d', { willReadFrequently: true });
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.clearRect(0, 0, cv.width, cv.height);
    const k = Math.min(cv.width / w, cv.height / h);
    X.setTransform(k, 0, 0, k, (cv.width - w * k) / 2, (cv.height - h * k) / 2);
    X.lineCap = X.lineJoin = 'round';
  }
  // the grain of paint and print: fine speckle and a soft mottle, only where something is painted
  function grain(fine, soft) {
    const W = X.canvas.width, H = X.canvas.height, img = X.getImageData(0, 0, W, H), d = img.data;
    const G = Math.max(4, Math.round(W / 70)), cols = Math.ceil(W / G) + 2, lat = [];
    for (let i = 0; i < cols * (Math.ceil(H / G) + 2); i++) { lat.push(rand(-1, 1)); }
    let s = 9173;
    for (let y = 0, i = 0; y < H; y++) {
      const gy = y / G, j = gy | 0, fy = gy - j;
      for (let x = 0; x < W; x++, i += 4) {
        s = (Math.imul(s, 1664525) + 1013904223) | 0;
        if (!d[i + 3]) { continue; }
        const gx = x / G, k = gx | 0, fx = gx - k, p = j * cols + k;
        const low = (lat[p] * (1 - fx) + lat[p + 1] * fx) * (1 - fy) + (lat[p + cols] * (1 - fx) + lat[p + cols + 1] * fx) * fy;
        const n = (s >>> 24) / 255 * fine - fine / 2 + low * soft;
        d[i] += n; d[i + 1] += n; d[i + 2] += n;
      }
    }
    X.putImageData(img, 0, 0);
  }

  // ---------------------------------------------------------------- old gold
  const GOLD = { shine:'#F6E9BC', light:'#D9BE76', mid:'#AE8A45', deep:'#73532A', edge:'#4A3019' };
  function goldFill(x, y, r) {
    return radial(x - r * .38, y - r * .42, r * .05, r * 1.25,
      [[GOLD.shine, 0], [GOLD.light, .22], [GOLD.mid, .55], [GOLD.deep, .86], [GOLD.edge, 1]], x, y);
  }
  function goldBall(x, y, r) {
    circle(x, y, r); fill(goldFill(x, y, r));
    circle(x - r * .35, y - r * .38, r * .2); fill(al('#FFF8DC', .85));
  }

  // ---------------------------------------------------------------- inked and toned, like the objects of the other pages
  const INK = '#472C23';
  // a smooth curve through the points, cut into even steps; smooth all round if it ends where it starts
  function walk(pts, step) {
    const fine = [], n = pts.length, round = String(pts[0]) === String(pts[n - 1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[round ? n - 2 : i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || (round ? pts[1] : p2);
      for (let k = 0; k < 20; k++) {
        const t = k / 20;
        fine.push([0, 1].map(a => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t)));
      }
    }
    fine.push(pts[pts.length - 1]);
    const out = [fine[0]];
    let left = step;
    for (let i = 1; i < fine.length; i++) {
      let [ax, ay] = fine[i - 1], [bx, by] = fine[i], len = Math.hypot(bx - ax, by - ay);
      while (len >= left) {
        const t = left / len;
        ax += (bx - ax) * t; ay += (by - ay) * t; len -= left; left = step;
        out.push([ax, ay]);
      }
      left -= len;
    }
    return out;
  }
  // a hand's unsteadiness: every point moved a little, slowly along the line
  function wobble(pts, amp) {
    const a = rand(0, TAU), b = rand(0, TAU);
    return pts.map((p, i) => [p[0] + amp * Math.sin(i * .37 + a), p[1] + amp * Math.sin(i * .29 + b)]);
  }
  const ring = (x, y, rx, ry = rx, turn = 0) => Array.from({ length: 40 }, (_, i) => {
    const u = Math.cos(i / 40 * TAU) * rx, v = Math.sin(i / 40 * TAU) * ry;
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
  });
  // one soft line inside the shape q, s in from its edge: dir -1 along the lower right, 1 along the upper left
  function soft(q, s, dir, colour, strength) {
    X.save(); path(q); X.clip(); X.translate(s * dir, s * dir);
    path(q);
    [2, 1].forEach(w => line(al(colour, strength * .7), s * w));
    X.restore();
  }
  // a shape: flat colour, a shade and a light, then the ink line round it
  function inked(q, paint, ink, s, light = .45) {
    path(q); fill(paint); fill(speck);
    soft(q, s, -1, C.soot, .36);
    soft(q, s, 1, C.pale, light);
    path(q); line(INK, ink);
  }
  // an open line of metal or thread: ink first, its colour inside
  function wire(pts, colour, w, ink) {
    path(pts, true); line(INK, w + ink * 2);
    path(pts, true); line(colour, w); line(speck, w);
  }
  // the tooth of rough paper: a sheet of coarse specks, filled over each colour, under its ink line
  let speck;
  function tooth(cell) {
    const sheet = layer(256, 256), c = sheet.getContext('2d'), img = c.createImageData(256, 256), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = rand(-1, 1);
      d.set(rgb(n < 0 ? C.soot : C.pale), i);
      d[i + 3] = n * n * (n < 0 ? 125 : 135);
    }
    c.putImageData(img, 0, 0);
    speck = X.createPattern(sheet, 'repeat');
    speck.setTransform(X.getTransform().inverse().scale(cell));   // its specks are cell canvas pixels wide
  }

  // ---------------------------------------------------------------- the necklace (900 x 960)
  const brassFill = (x, y, r) => linear(x - r, y - r, x + r, y + r, [[C.straw, 0], [C.brass, .4], [mix(C.brass, C.wood, .55), 1]]);
  function bead(x, y, r, brass) {
    const q = wobble(ring(x, y, r, r * rand(.9, 1.06), rand(0, TAU)), .5);
    path(q); fill(brass ? C.brass : C.soot);
    if (brass) { soft(q, r * .3, -1, C.soot, .45); }
    path(q); line(brass ? INK : C.soot, brass ? 3.6 : 2);
    X.beginPath(); X.arc(x, y, r * .58, 3.4, 4.6); line(al(brass ? C.pale : C.clay, .85), r * .2);   // the light on it
  }
  // one strand: a thread, and the beads along it, the brass ones in threes
  function strand(pts, offset, phase, low) {
    const q = walk(pts, 8), n = q.length;
    const side = q.map((p, i) => {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const s = offset * (.9 + .25 * Math.sin(i / 7 + phase)) * Math.min(1, .15 + Math.abs(i - low * (n - 1)) / 14);
      return [p[0] - (b[1] - a[1]) / L * s, p[1] + (b[0] - a[0]) / L * s];
    });
    path(side, true); line(INK, 4.5);
    walk(side, 31).forEach((p, i) => {
      const brass = (i + Math.round(phase * 2)) % 9 < 2;
      bead(p[0] + rand(-1.2, 1.2), p[1] + rand(-1.2, 1.2), brass ? 15.5 : rand(14.5, 16), brass);
    });
  }
  // a vati: one of the two small brass bowls, with plain engraved rings
  function vati(x, y, r) {
    wire(walk([[x, y - r + 4], [x + (450 - x) * .06 - 9, y - r - 18], [x + (450 - x) * .2, y - r - 36], [x + (450 - x) * .14 + 9, y - r - 16], [x, y - r + 4]], 6), C.brass, 8, 4);
    inked(wobble(ring(x, y, r), 1.3), brassFill(x, y, r), 6, 9, .3);
    for (let i = 0; i < 16; i++) { circle(x + Math.cos(i * TAU / 16) * r * .81, y + Math.sin(i * TAU / 16) * r * .81, 4.6); fill(INK); }   // punched dots
    inked(wobble(ring(x + 1, y + 1, r * .62), 1), brassFill(x, y, r * .62), 4.5, 8, .3);
    inked(wobble(ring(x + 1, y + 1, r * .2), .5), C.clay, 4, 4);
  }
  function necklace(cv) {
    begin(cv, 900, 960, 1212);
    tooth(2.6);
    // the two ends lie open at the top, the sides fall loosely, both meet at the vatis
    const left = [[318, 78], [230, 64], [138, 122], [100, 232], [116, 345], [122, 455], [172, 560], [262, 638], [344, 690], [414, 726]];
    const right = [[486, 728], [562, 700], [662, 652], [736, 574], [778, 470], [806, 360], [800, 232], [742, 130], [652, 72], [566, 94]];
    strand(left, 18, .4, 1); strand(left, -18, 2.6, 1);
    strand(right, 18, 3.9, 0); strand(right, -18, 1.3, 0);
    // the clasp, open: a ring on one end, a hook on the other
    wire(wobble(ring(341, 89, 21, 18, .3), .8), C.brass, 8, 4);
    wire(walk([[550, 101], [526, 116], [500, 117], [489, 100], [498, 85], [517, 88]], 6), C.brass, 8, 4);
    // the thread the two bowls hang on, the bowls and the red bead between them
    wire(walk([[408, 728], [450, 744], [492, 730]], 8), C.brass, 8, 4);
    vati(369, 838, 80); vati(531, 841, 79);
    inked(wobble(ring(450, 746, 26, 25), .7), C.red, 5.5, 5, .25);
  }

  // ---------------------------------------------------------------- the pacifier (460 x 360)
  function pacifier(cv) {
    begin(cv, 460, 360, 77);
    X.translate(230, 180); X.rotate(-.38); X.scale(1.14, 1.14);
    tooth(2.3);
    const deep = mix(C.rose, C.brick, .36), teatFill = linear(40, -40, 160, 50, [[C.cream], [C.straw], [mix(C.straw, C.clay, .5)]]);

    // the ring handle, behind the shield, and the piece that holds it
    const hoop = wobble(ring(-112, 6, 62, 82, .08), 1.2);
    path(hoop); line(INK, 34);
    path(hoop); line(C.cream, 24); line(speck, 24);
    X.save(); X.translate(4, 4); path(hoop); line(al(C.clay, .5), 7); X.restore();
    X.save(); X.translate(-5, -5); path(hoop); line(al(C.pale, .9), 6); X.restore();
    inked(wobble(walk([[-72, -30], [-50, -36], [-28, -30], [-26, 0], [-28, 32], [-50, 38], [-72, 32], [-76, 0], [-72, -30]], 7), 1), deep, 4.5, 7);

    // the shield, seen at an angle: its thickness first, then the face
    const face = wobble(walk([[-6, -128], [32, -116], [52, -80], [48, -38], [38, 0], [48, 42], [52, 82], [28, 118], [-10, 128], [-46, 100], [-58, 40], [-58, -30], [-48, -100], [-6, -128]], 8), 1.2);
    inked(face.map(p => [p[0] - 13, p[1] + 4]), deep, 4.5, 7);
    inked(face, C.rose, 4.5, 11);

    // the two air holes, cut through, the thickness showing
    [-80, 80].forEach(y => {
      const x = y < 0 ? -3 : -6, hole = wobble(ring(x, y, 20, 23, .12), .7);
      path(hole); fill(deep);
      X.save(); path(hole); X.clip(); X.globalCompositeOperation = 'destination-out'; path(ring(x + 8, y + 5, 18, 21, .12)); fill('#000');
      X.globalCompositeOperation = 'source-atop'; path(ring(x + 8, y + 5, 18, 21, .12)); line(INK, 4); X.restore();
      path(hole); line(INK, 4.5);
    });
    // the round seat of the teat, and the neck coming out of it
    inked(wobble(ring(9, 1, 29, 46), .8), C.rose, 4, 7);
    inked(wobble(ring(18, 2, 17, 32), .6), C.cream, 4, 6);
    // the teat, one piece: a neck coming out of the seat and a round tip
    inked(wobble(walk([[17, -23], [44, -23], [66, -18], [94, -19], [118, -40], [148, -46], [176, -30], [186, 0], [176, 30], [148, 45], [118, 41], [94, 22], [66, 20], [44, 25], [17, 27], [13, 2], [17, -23]], 7), .9), teatFill, 4.8, 10);
    path(walk([[58, -19], [65, 1], [58, 21]], 6), true); line(INK, 3.6);
    path(walk([[99, -20], [107, 1], [99, 21]], 6), true); line(al(C.wood, .7), 3);
  }

  // ---------------------------------------------------------------- the lantern stickers (480 x 660)
  const bez = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  // warm light inside, laid over what is already painted in the current path
  function glow(x, y, r, strength) {
    X.save(); X.clip(); X.globalCompositeOperation = 'screen';
    X.fillStyle = radial(x, y, 0, r, [['rgba(255,205,120,' + strength + ')', 0], ['rgba(230,140,70,' + strength * .45 + ')', .5], ['rgba(180,80,40,0)', 1]]);
    X.fillRect(x - r, y - r, r * 2, r * 2); X.restore();
  }
  function cord(x, top, bottom) {
    oval(x, top + 17, 13, 17); line(C.brick, 6);
    X.beginPath(); X.moveTo(x, top + 33); X.lineTo(x, bottom); line(C.brick, 7);
    X.beginPath(); X.moveTo(x - 1.5, top + 36); X.lineTo(x - 1.5, bottom); line(al(C.straw, .6), 2);
  }
  function tassel(x, y, len, colour) {
    X.beginPath(); X.moveTo(x, y - 14); X.lineTo(x, y); line(C.brick, 3);
    goldBall(x, y + 6, 8.5);
    for (let i = 0; i < 34; i++) {
      const u = rand(-1, 1);
      X.beginPath(); X.moveTo(x + u * 5, y + 15);
      X.quadraticCurveTo(x + u * 14, y + len * .55, x + u * 16 + rand(-3, 3), y + len - Math.abs(u) * 6 + rand(-6, 4));
      line(mix(colour, u < 0 ? C.cream : C.soot, Math.abs(u) * .3 + rand(0, .12)), rand(2, 3.2));
    }
    X.beginPath(); X.roundRect(x - 8, y + 13, 16, 11, 4); fill(linear(x - 8, 0, x + 8, 0, [[GOLD.light], [GOLD.deep]]));
  }

  // 1: the akash kandil, a many-sided paper lantern with long paper tails
  function kandil() {
    cord(240, 24, 112);
    // the tails first, so that the body lies over them
    const tails = [[168, -34, 190, C.red], [204, -16, 228, C.straw], [240, 0, 244, C.plum], [276, 16, 222, C.straw], [312, 36, 192, C.red]];
    tails.forEach((t, i) => {
      const [x, lean, len, colour] = t, y = 388;
      const at = u => [x + lean * u + Math.sin(u * 5 + i) * 7 * u, y + len * u];
      const L = [], R = [];
      for (let k = 0; k <= 16; k++) { const u = k / 16, p = at(u), w = 16 + u * 2; L.push([p[0] - w, p[1]]); R.unshift([p[0] + w, p[1]]); }
      const end = at(1);
      path(L.concat([[end[0] - 9, end[1] - 20], [end[0], end[1] + 2], [end[0] + 9, end[1] - 20]], R));
      fill(linear(x - 20, y, x + 24 + lean, y, [[mix(colour, C.cream, .28)], [colour], [mix(colour, C.soot, .35)]]));
      for (let k = 1; k < 6; k++) { const p = at(k / 6.4); circle(p[0], p[1], k % 2 ? 6.5 : 4); fill(colour === C.straw ? C.red : C.straw); }
      X.beginPath(); for (let k = 0; k <= 16; k++) { const p = at(k / 17); if (k) { X.lineTo(p[0] - 9, p[1]); } else { X.moveTo(p[0] - 9, p[1]); } } line(al('#FFF1D6', .28), 3);
    });
    // the body: four faces in view, in three tiers
    const ys = [112, 200, 304, 392], hw = [62, 188, 188, 66], turn = [-1, -.72, 0, .72, 1];
    const P = (tier, i) => [240 + turn[i] * hw[tier], ys[tier] + (tier === 1 ? 1 : tier === 2 ? -1 : 0) * 0 + (1 - turn[i] * turn[i]) * [10, 18, 18, 12][tier]];
    const colours = [[C.plum, C.red, C.red, C.plum], [C.straw, C.cream, C.cream, C.straw], [C.plum, C.red, C.red, C.plum]];
    const light = [.06, 0, 0, -.2];
    for (let t = 0; t < 3; t++) {
      for (let i = 0; i < 4; i++) {
        let col = t === 1 ? [C.red, C.straw, mix(C.straw, C.cream, .15), C.red][i] : (i + t) % 2 ? C.plum : mix(C.red, C.plum, .12);
        col = light[i] < 0 ? mix(col, C.soot, -light[i]) : mix(col, C.cream, light[i]);
        const q = [P(t, i), P(t, i + 1), P(t + 1, i + 1), P(t + 1, i)];
        path(q); fill(col);
        const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, w = Math.abs(q[2][0] - q[3][0] + q[1][0] - q[0][0]) / 2;
        if (t === 1) {                                        // middle tier: a cut flower backed with thin paper
          const r = 36, sx = Math.min(1, w / 120);
          X.save(); X.translate(cx, cy); X.scale(sx, 1);
          path([[0, -46], [52, 0], [0, 46], [-52, 0]]); line(C.plum, 5);
          for (let k = 0; k < 8; k++) { X.save(); X.rotate(k * TAU / 8); oval(0, -r * .62, r * .19, r * .42); fill(i === 0 || i === 3 ? '#E8B46E' : C.red); X.restore(); }
          circle(0, 0, 10); fill('#FBE3A8');
          X.restore();
        } else {                                              // top and bottom: a triangle window of light
          const up = t === 0 ? 1 : -1, sx = w / 2;
          path([[cx, cy - 25 * up], [cx + sx * .46, cy + 22 * up], [cx - sx * .46, cy + 22 * up]]);
          fill('#D9975A'); line(C.straw, 4);
        }
        path(q); glow(240, 252, 185, .46);
      }
    }
    // paper folds: a light edge and a dark edge along every seam
    for (let t = 0; t < 4; t++) {
      path(turn.map((u, i) => P(t, i)), true); line(mix(C.brass, C.brick, .15), t === 1 || t === 2 ? 11 : 9);
      path(turn.map((u, i) => [P(t, i)[0], P(t, i)[1] - 3]), true); line(al('#FFF0C8', .7), 2);
    }
    for (let t = 0; t < 3; t++) {
      for (let i = 0; i < 5; i++) {
        path([P(t, i), P(t + 1, i)], true); line(al(C.brick, .8), 4);
        const a = P(t, i), b = P(t + 1, i);
        path([[a[0] - 2.5, a[1]], [b[0] - 2.5, b[1]]], true); line(al('#FFE9C2', .5), 1.8);
      }
    }
    // fringe under the two bands, cut paper strips
    [2, 3].forEach(t => {
      for (let i = 0; i < 4; i++) {
        const a = P(t, i), b = P(t, i + 1), n = Math.ceil((b[0] - a[0]) / 8);
        for (let k = 0; k <= n; k++) {
          const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
          X.beginPath(); X.moveTo(x, y + 4); X.lineTo(x + rand(-2, 2), y + (t === 2 ? 19 : 25) + rand(-3, 3));
          line(k % 2 ? C.straw : mix(C.brass, C.cream, .25), 5);
        }
      }
    });
    X.beginPath(); X.roundRect(192, 100, 96, 20, 6); fill(linear(192, 100, 288, 120, [[GOLD.light], [GOLD.mid], [GOLD.deep]]));
    tassel(P(1, 0)[0] + 8, P(2, 0)[1] + 18, 68, C.red); tassel(P(1, 4)[0] - 8, P(2, 4)[1] + 18, 68, C.plum);
  }

  // 2: a barrel lantern of block-printed cloth over bamboo ribs
  function cloth() {
    cord(240, 24, 130);
    [[178, 488, 88, C.moss], [240, 504, 122, C.red], [302, 488, 88, C.moss]].forEach(t => tassel(t[0], t[1], t[2], t[3]));
    const top = 142, bot = 466;
    const body = () => {
      X.beginPath(); X.moveTo(160, top);
      X.bezierCurveTo(30, 185, 30, 423, 160, bot);
      X.quadraticCurveTo(240, bot + 22, 320, bot);
      X.bezierCurveTo(450, 423, 450, 185, 320, top);
      X.quadraticCurveTo(240, top - 16, 160, top);
      X.closePath();
    };
    body(); fill(C.red);
    X.save(); X.clip();
    // bands that curve with the belly of the lantern
    const band = (y0, y1, colour) => {
      X.beginPath(); X.moveTo(40, y0 - 14); X.quadraticCurveTo(240, y0 + 26, 440, y0 - 14);
      X.lineTo(440, y1 - 14); X.quadraticCurveTo(240, y1 + 26, 40, y1 - 14); X.closePath(); fill(colour);
    };
    const curve = (y, u) => y - 14 + 80 * u * (1 - u);        // the height of a band at u, 0..1 across
    band(130, 196, C.plum); band(196, 214, C.straw); band(214, 236, C.moss);
    band(368, 390, C.moss); band(390, 408, C.straw); band(408, 500, C.plum);
    // u is spaced as round things are: close together at the sides
    const around = n => Array.from({ length: n }, (_, i) => { const a = -1.45 + 2.9 * (i + .5) / n; return [.5 + .5 * Math.sin(a), Math.cos(a)]; });
    // temple teeth, dots and small flowers, as a block printer lays them
    around(15).forEach(p => {
      const x = 40 + 400 * p[0], s = 13 * p[1] + 2;
      path([[x - s, curve(236, p[0]) - 2], [x, curve(236, p[0]) + 22], [x + s, curve(236, p[0]) - 2]]); fill(C.moss);
      path([[x - s, curve(368, p[0]) + 2], [x, curve(368, p[0]) - 22], [x + s, curve(368, p[0]) + 2]]); fill(C.moss);
      circle(x, curve(205, p[0]), 4.5 * p[1] + 1); fill(C.red);
      circle(x, curve(399, p[0]), 4.5 * p[1] + 1); fill(C.red);
    });
    around(11).forEach(p => {
      const x = 40 + 400 * p[0], y = curve(302, p[0]);
      X.save(); X.translate(x, y); X.scale(p[1] * .85 + .15, 1);
      for (let k = 0; k < 8; k++) { X.save(); X.rotate(k * TAU / 8); oval(0, -21, 6.5, 13); fill(mix(C.straw, C.cream, .3)); X.restore(); }
      circle(0, 0, 10); fill(C.moss); circle(0, 0, 4.5); fill(C.cream);
      [[0, -42], [0, 42]].forEach(d => { circle(d[0], d[1], 4.5); fill(C.straw); });
      X.restore();
    });
    around(12).forEach(p => {
      const x = 40 + 400 * p[0], y = curve(302, p[0]);
      [-30, 0, 30].forEach(d => { circle(x + 2, y + d, 3.6 * p[1]); fill(mix(C.rose, C.cream, .2)); });
    });
    around(13).forEach(p => {
      const x = 40 + 400 * p[0];
      [[172, p[0]], [442, p[0]]].forEach(b => { for (let k = 0; k < 4; k++) { oval(x + Math.cos(k * TAU / 4) * 8 * p[1], curve(b[0], b[1]) + Math.sin(k * TAU / 4) * 8, 4.6 * p[1] + .5, 4.6); fill(C.straw); } });
    });
    // the light inside, then the rounding of the sides
    body(); glow(240, 296, 205, .72); body(); glow(240, 302, 110, .45);
    X.fillStyle = linear(62, 0, 418, 0, [[al(C.soot, .55), 0], [al(C.soot, .06), .22], [al('#FFF1D6', .12), .34], [al(C.soot, 0), .52], [al(C.soot, .28), .82], [al(C.soot, .66), 1]]);
    X.fillRect(40, 110, 400, 400);
    X.fillStyle = linear(0, 140, 0, 480, [[al(C.soot, .3), 0], [al(C.soot, 0), .22], [al(C.soot, 0), .76], [al(C.soot, .36), 1]]);
    X.fillRect(40, 110, 400, 400);
    // the ribs show through the cloth
    [-1.15, -.68, -.23, .23, .68, 1.15].forEach(a => {
      const s = Math.sin(a);
      const rib = dx => { X.beginPath(); X.moveTo(240 + s * 80 + dx, top); X.bezierCurveTo(240 + s * 206 + dx, 186, 240 + s * 206 + dx, 424, 240 + s * 80 + dx, bot + 12); };
      rib(0); line(al(C.brick, .42), 3.6); rib(-3.4); line(al('#FFE6BC', .38), 2.2);
    });
    X.restore();
    // the wooden collars
    [[top - 6, 96], [bot + 8, 96]].forEach(c => {
      const y = c[0], w = c[1];
      X.beginPath(); X.roundRect(240 - w, y - 18, w * 2, 36, 11);
      fill(linear(240 - w, 0, 240 + w, 0, [[C.wood, 0], [mix(C.clay, C.cream, .25), .28], [C.wood, .6], [C.soot, 1]]));
      [-9, 9].forEach(d => { X.beginPath(); X.moveTo(240 - w + 8, y + d); X.quadraticCurveTo(240, y + d + 5, 240 + w - 8, y + d); line(al(C.brass, .85), 3); });
    });
  }

  // 3: the star kandil, folded paper with many points, hung over the door at Diwali
  function star() {
    const x0 = 240, y0 = 262;
    cord(x0, 24, 92);
    // long thin paper tails, first, so the star lies over them
    [[170, -44, 188, C.plum], [198, -24, 244, C.straw], [226, -6, 214, C.red], [254, 8, 262, C.moss], [282, 24, 226, C.straw], [310, 44, 196, C.red]].forEach((t, i) => {
      const [x, lean, len, colour] = t, y = 372;
      const at = u => [x + lean * u + Math.sin(u * 6.5 + i * 1.7) * 8 * u, y + len * u];
      const L = [], R = [];
      for (let k = 0; k <= 22; k++) { const u = k / 22, p = at(u), w = 11 + 1.5 * Math.sin(u * 7 + i); L.push([p[0] - w, p[1]]); R.unshift([p[0] + w, p[1]]); }
      const end = at(1);
      path(L.concat([[end[0] - 6, end[1] + 14], [end[0], end[1] - 2], [end[0] + 6, end[1] + 14]], R));
      fill(linear(x - 12, y, x + 14 + lean, y + len * .2, [[mix(colour, C.cream, .3)], [colour], [mix(colour, C.soot, .32)]]));
      X.beginPath(); for (let k = 0; k <= 22; k++) { const p = at(k / 22); if (k) { X.lineTo(p[0] - 3.5, p[1]); } else { X.moveTo(p[0] - 3.5, p[1]); } } line(al('#FFF1D6', .34), 2.4);
      for (let k = 2; k < 6; k++) { const p = at(k / 6.3); path([[p[0], p[1] - 6], [p[0] + 4.5, p[1]], [p[0], p[1] + 6], [p[0] - 4.5, p[1]]]); fill(colour === C.straw ? C.red : mix(C.straw, C.cream, .2)); }
    });
    // eight points; every one folded along its ridge, one side to the light and one away from it
    const P = (a, r) => [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r];
    const hole = (p, r) => {                                  // a small cut in the paper, the lamp showing through
      circle(p[0], p[1], r * 1.9); fill(radial(p[0], p[1], 0, r * 1.9, [['rgba(255,208,128,.5)'], ['rgba(255,190,100,0)']]));
      circle(p[0], p[1], r); fill('#FFE4A6'); line(al(C.brick, .55), 1.3);
    };
    [1, 3, 5, 7, 0, 2, 4, 6].forEach(i => {                   // the shorter points lie behind the long ones
      const a = -Math.PI / 2 + i * TAU / 8, long = !(i % 2), R = long ? 192 : 152;
      const colour = long ? (i % 4 ? C.plum : C.red) : (i % 4 === 1 ? C.straw : C.moss);
      const tip = P(a, R), half = long ? .5 : .52, base = long ? 104 : 98;
      [-1, 1].forEach(side => {
        const v = P(a + side * half, base), lit = Math.cos(a + side * 1.25 + Math.PI * .75);
        const tone = lit > 0 ? mix(colour, '#FFF0CC', lit * .38) : mix(colour, C.soot, -lit * .42);
        path([[x0, y0], v, tip]); fill(tone);
        path([[x0, y0], v, tip]); glow(x0, y0, 185, .55);
        // a narrow border pasted inside the fold, and the cut holes getting smaller toward the tip
        const mid = (u, w) => [x0 + (tip[0] - x0) * u + (v[0] - x0) * w, y0 + (tip[1] - y0) * u + (v[1] - y0) * w];   // a place on this side
        path([mid(.3, .7), mid(.86, .055)], true); line(al(long ? C.straw : C.red, .85), 3);
        [[.45, .27, 8], [.6, .19, 6], [.73, .12, 4.2]].forEach(h => hole(mid(h[0], h[1]), h[2] * (long ? 1 : .82)));
        path([v, tip], true); line(al(C.brick, .8), 3);
      });
      path([[x0, y0], tip], true); line(al(C.brick, .5), 4);
      path([[x0 - 1.4, y0 - 1.4], [tip[0] - 1.4, tip[1] - 1.4]], true); line(al('#FFE9B8', .85), 2);
    });
    // the round cut-paper heart of the star
    circle(x0, y0, 57); fill(linear(x0 - 55, y0 - 55, x0 + 55, y0 + 55, [[mix(C.straw, C.cream, .45)], [C.straw], [C.wood]])); line(al(C.brick, .85), 3);
    for (let k = 0; k < 20; k++) { const p = P(k / 20 * TAU, 49); circle(p[0], p[1], 2.8); fill(C.red); }
    circle(x0, y0, 42); fill(radial(x0, y0, 2, 44, [['#FFF4C4'], ['#F4BE68'], ['#B9592F']])); line(al(C.brick, .7), 2.5);
    for (let k = 0; k < 8; k++) {
      X.save(); X.translate(x0, y0); X.rotate(k * TAU / 8 + TAU / 16);
      oval(0, -24, 7, 15); fill(C.red); line(al(C.brick, .6), 1.5);
      X.restore();
    }
    circle(x0, y0, 10); fill(C.moss); circle(x0, y0, 4.5); fill('#FFF0BC');
    tassel(P(Math.PI, 188)[0] + 2, y0 + 14, 54, C.red); tassel(P(0, 188)[0] - 2, y0 + 14, 54, C.plum);
  }

  // ---------- cutting the sticker out ----------
  // the painting gets an uneven paper border, and its lower corner lifts a little
  function lantern(cv, kind) {
    const k = ((kind | 0) % 3 + 3) % 3, W = cv.width, H = cv.height;
    const art = layer(W, H);
    begin(art, 480, 660, 300 + k);
    X.translate(240, 330); X.scale(.93, .93); X.translate(-240, [-324, -340, -334][k]);
    [kandil, cloth, star][k]();
    grain(18, 14);
    const sticker = X.canvas, unit = Math.min(W / 480, H / 660);

    // the paper's outline: the painting's silhouette, spread outwards unevenly
    const cut = layer(W, H), c = cut.getContext('2d');
    const wave = rand(0, TAU);                         // the scissors' path wanders gently, never in teeth
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = unit * (15.5 + 1.5 * Math.sin(a * 3 + wave) + .8 * Math.sin(a * 5)); c.drawImage(sticker, Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = unit * 7; c.drawImage(sticker, Math.cos(a) * r, Math.sin(a) * r); }
    c.globalCompositeOperation = 'source-in'; c.fillStyle = C.paper; c.fillRect(0, 0, W, H);
    const paper = layer(W, H), p = paper.getContext('2d', { willReadFrequently: true });
    p.drawImage(cut, 0, 0); p.drawImage(cut, 0, 0); p.drawImage(cut, 0, 0);           // firm up the soft edge

    begin(cv, W, H, 500 + k);
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(paper, 0, 0);
    // the sheet: lit from the top left, a few fibres in it
    X.globalCompositeOperation = 'source-atop';
    X.fillStyle = linear(0, 0, W, H, [['rgba(255,252,244,.55)'], ['rgba(255,252,244,0)'], ['rgba(148,108,82,.2)']]); X.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      const x = rand(0, W), y = rand(0, H), a = rand(0, TAU), l = rand(3, 11) * unit;
      X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); line(al(C.clay, rand(.12, .34)), unit * 1.1);
    }
    X.drawImage(sticker, 0, 0);
    // a faint sheen across the whole sticker
    X.fillStyle = linear(0, 0, W, H * .8, [['rgba(255,250,238,0)', .26], ['rgba(255,250,238,.13)', .36], ['rgba(255,250,238,0)', .47]]); X.fillRect(0, 0, W, H);
    X.globalCompositeOperation = 'source-over';
    grain(11, 5);
    peel(paper, p, unit, k);
  }
  // Fold one corner of the paper back over itself. LIFT, for each lantern: the direction the corner points (radians),
  // how deep it is folded, the part of
  // the sticker it is looked for in (from height y0 to y1, 0 to 1), and the longest the fold may run to each side.
  const LIFT = [[-.42, 30, .25, .5, 70], [.34, 18, .42, .63, 84], [-.75, 34, .18, .34, 56]];
  function peel(paper, p, unit, k) {
    const W = X.canvas.width, H = X.canvas.height, d = p.getImageData(0, 0, W, H).data;
    const [a, deep, y0, y1, most] = LIFT[k], nx = Math.cos(a), ny = Math.sin(a);
    let far = -1e9, fx = 0, fy = 0;                     // the tip of the corner
    for (let y = Math.floor(H * y0); y < H * y1; y += 2) {
      for (let x = Math.floor(W * .55); x < W; x += 2) {
        if (d[(y * W + x) * 4 + 3] > 200 && x * nx + y * ny > far) { far = x * nx + y * ny; fx = x; fy = y; }
      }
    }
    const at = far - deep * unit;                       // the fold is the line x * nx + y * ny = at
    const cx = fx - nx * deep * unit, cy = fy - ny * deep * unit, t = (deep + 8) * unit;
    const reach = s => {                                // how far the paper goes along the fold, to one side
      let r = 0;
      while (r < most * unit) {
        const x = Math.round(cx - s * ny * r), y = Math.round(cy + s * nx * r);
        if (!(x >= 0 && x < W && y >= 0 && y < H && d[(y * W + x) * 4 + 3] > 60)) { break; }
        r += 1;
      }
      return r + 2 * unit;
    };
    const u = reach(1), v = reach(-1);
    const beyond = c => {                               // the corner on the far side of the fold
      c.beginPath(); c.moveTo(cx - ny * u, cy + nx * u); c.lineTo(cx + ny * v, cy - nx * v);
      c.lineTo(cx + ny * v + nx * t, cy - nx * v + ny * t); c.lineTo(cx - ny * u + nx * t, cy + nx * u + ny * t); c.closePath();
    };
    const flap = layer(W, H), f = flap.getContext('2d');
    f.save();                                           // the corner, mirrored in the fold
    f.setTransform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * at * nx, 2 * at * ny);
    beyond(f); f.clip(); f.drawImage(paper, 0, 0); f.restore();
    f.globalCompositeOperation = 'source-in';
    const g = f.createLinearGradient(cx, cy, cx - nx * deep * unit, cy - ny * deep * unit);
    g.addColorStop(0, '#B29C81'); g.addColorStop(.3, '#FFFBF2'); g.addColorStop(1, '#DDD0BC');
    f.fillStyle = g; f.fillRect(0, 0, W, H);
    X.save(); beyond(X); X.clip(); X.clearRect(0, 0, W, H); X.restore();    // the corner has left the page
    X.save();
    X.shadowColor = 'rgba(26,13,11,.45)'; X.shadowBlur = 11 * unit; X.shadowOffsetX = -3 * unit * nx; X.shadowOffsetY = 3 * unit;
    X.drawImage(flap, 0, 0);
    X.restore();
  }

  return { necklace, pacifier, lantern };
})();
