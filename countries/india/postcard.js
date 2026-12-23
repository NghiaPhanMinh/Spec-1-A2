// India: the art is the front of a postcard, and the back can be written on (A2)
// The turning card, the rubber stamp and the crayon look of the stamps come from our group's Afghanistan page
// (Palimpsest, jjadeu). New here: the borders out of five pairs of Indian fabric, the five stamps and the words.
// Code written with AI help (Claude).

const Postcard = (() => {
  const INK = { cream: '#DFD2C2', straw: '#CAB277', clay: '#946C52', brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F', brass: '#C3AD5D', rose: '#BE847F' };
  const TAU = Math.PI * 2, repeat = (n, f) => Array.from({ length: n }).forEach((_, i) => f(i));

  // ---------- the border: five pairs of fabric ----------
  // Each pattern fills a strip from x0 to x1, h high, around y = 0. c = context, k = colours (g ground, a, b, l light), r = random number
  const rows = (x0, x1, size, f) => { const n = Math.max(1, Math.round((x1 - x0) / size)), s = (x1 - x0) / n; repeat(n, i => f(x0 + (i + .5) * s, i, s)); };
  const at = (c, x, y, turn, s, f) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); f(); c.restore(); };   // s = the size of the motif, drawn from -.5 to .5
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const shape = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); };
  const petals = (c, n, len, wide, col) => repeat(n, i => { c.save(); c.rotate(i * TAU / n); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wide, -len * .6, 0, -len); c.quadraticCurveTo(-wide, -len * .6, 0, 0); c.fill(); c.restore(); });
  const MOTIF = {
    // Kashmir: a bent mango drop with a flower inside and a dotted edge
    paisley(c, k) {
      const drop = () => { c.beginPath(); c.moveTo(.21, -.5); c.bezierCurveTo(.25, -.23, .34, -.04, .27, .19); c.bezierCurveTo(.2, .46, -.25, .43, -.27, .16); c.bezierCurveTo(-.29, -.09, -.02, -.16, .11, -.38); c.bezierCurveTo(.16, -.48, .12, -.55, .21, -.5); };
      drop(); c.fillStyle = k.a; c.fill();
      c.save(); c.translate(.01, .04); c.scale(.54, .58); drop(); c.fillStyle = k.g; c.fill(); c.restore();
      c.save(); c.translate(0, .13); petals(c, 6, .13, .07, k.b); dot(c, 0, 0, .035, k.l); c.restore();
      drop(); c.strokeStyle = k.l; c.lineWidth = .035; c.lineCap = 'round'; c.setLineDash([.001, .085]); c.stroke(); c.setLineDash([]);
    },
    // small printed flowers on a stem
    buti(c, k) {
      c.strokeStyle = k.b; c.lineWidth = .05; c.beginPath(); c.moveTo(.02, .46); c.quadraticCurveTo(.08, .2, 0, -.1); c.stroke();
      [-1, 1].forEach(s => { c.save(); c.translate(.03, .3); c.rotate(s * 1); petals(c, 1, .3, .12, k.b); c.restore(); });
      c.save(); c.translate(0, -.14); petals(c, 6, .33, .16, k.a); dot(c, 0, 0, .09, k.l); c.restore();
    },
    // Odisha: diamonds with feathered edges, because the threads are dyed before weaving
    ikat(c, k, r) {
      const row = (y, w, col) => { [[.07, .35], [0, .9]].forEach(e => { c.globalAlpha = e[1]; c.fillStyle = col; c.fillRect(-w - e[0] - r() * .03, y, 2 * (w + e[0]) + r() * .05, .052); }); c.globalAlpha = 1; };
      repeat(20, i => { const y = i / 20 - .5, w = Math.ceil((1 - Math.abs(y + .025) * 2) * 5) / 5 * .46; row(y, w, k.a); if (w > .2) row(y, w * .55, k.l); if (w > .32) row(y, w * .26, k.b); });
    },
    // Patan: crisp stepped flowers on a grid, dyed in both directions
    patola(c, k) {
      repeat(81, i => { const x = i % 9 - 4, y = (i / 9 | 0) - 4, d = Math.abs(x) + Math.abs(y), on = d <= 1 ? k.l : d <= 3 ? k.b : d === 4 || (Math.min(Math.abs(x), Math.abs(y)) === 4) ? k.a : 0;
        if (on) { c.fillStyle = on; c.fillRect(x / 9 - .055, y / 9 - .055, .108, .108); } });
    },
    // Gujarat: rings of tiny tied dots
    bandhani(c, k, r) {
      const tie = (x, y, s) => { c.fillStyle = k.l; c.beginPath(); c.roundRect(x - s, y - s, 2 * s, 2 * s, s * .8); c.fill(); dot(c, x, y, s * .38, k.g); };
      tie(0, 0, .085);
      [[6, .21, .06], [12, .41, .056]].forEach(([n, d, s]) => repeat(n, i => tie(Math.cos(i * TAU / n) * d + r() * .015, Math.sin(i * TAU / n) * d + r() * .015, s)));
    },
    // Kutch: a printed star in a ring, with white lines
    ajrakh(c, k) {
      dot(c, 0, 0, .48, k.l); dot(c, 0, 0, .44, k.a); dot(c, 0, 0, .37, k.l); dot(c, 0, 0, .34, k.g);
      shape(c, Array.from({ length: 16 }, (_, i) => { const q = i * TAU / 16, d = i % 2 ? .18 : .34; return [Math.sin(q) * d, -Math.cos(q) * d]; }), k.b);
      dot(c, 0, 0, .12, k.l); dot(c, 0, 0, .08, k.a);
    },
    // Sanganer: fine flower sprays
    sanganeri(c, k) {
      c.strokeStyle = k.b; c.lineWidth = .035; c.beginPath(); c.moveTo(-.08, .48); c.bezierCurveTo(.2, .2, -.18, 0, .06, -.3); c.stroke();
      [[.04, -.28, .19], [-.2, -.02, .15], [.22, .12, .15]].forEach(([x, y, s]) => { c.save(); c.translate(x, y); petals(c, 5, s, s * .55, k.a); dot(c, 0, 0, s * .25, k.l); c.restore(); });
      [[.06, .04, .9], [-.06, .26, -1], [.02, -.1, -.8]].forEach(([x, y, q]) => { c.save(); c.translate(x, y); c.rotate(q); petals(c, 1, .2, .07, k.b); c.restore(); });
    },
    // Banaras: woven gold flowers
    brocade(c, k) { petals(c, 8, .42, .13, k.a); dot(c, 0, 0, .15, k.g); dot(c, 0, 0, .09, k.l); repeat(8, i => dot(c, Math.sin((i + .5) * TAU / 8) * .4, Math.cos((i + .5) * TAU / 8) * .4, .04, k.l)); },
    // South India: the stepped spires of the temple border
    temple(c, k) { repeat(6, i => { const w = (6 - i) * .155; c.fillStyle = i % 2 ? k.l : k.a; c.fillRect(-w / 2, -.5 + i * .15, w, .145); }); dot(c, 0, .44, .05, k.l); }
  };
  // Rajasthan: diagonal waves. The only pattern that runs through without single motifs
  function leheriya(c, x0, x1, h, k) {
    const p = h * .95, n = Math.round((x1 - x0) / p), s = (x1 - x0) / n;
    c.lineCap = 'butt';
    for (let i = -1; i < n + 1; i++) {
      [[0, .36, k.a], [.42, .12, k.l], [.68, .2, k.b]].forEach(([d, w, col]) => {
        c.strokeStyle = col; c.lineWidth = w * s * .8; c.beginPath();
        for (let q = 0; q <= 10; q++) { c.lineTo(x0 + (i + d + q / 10) * s + Math.sin(q * 1.26) * s * .1, (q / 10 - .5) * h * 1.1); }
        c.stroke();
      });
    }
  }
  const PAIRS = [['paisley', 'buti'], ['ikat', 'patola'], ['bandhani', 'leheriya'], ['ajrakh', 'sanganeri'], ['temple', 'brocade']];
  // ground, two colours, light
  const DYES = ['red straw rose cream', 'plum brass rose cream', 'moss straw rose cream', 'brick brass rose cream', 'cream red moss plum', 'straw red moss brick', 'rose brick moss cream', 'clay brick red cream'].map(s => s.split(' '));
  const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // what one border looks like: which pair, which of the two is the wide one, the colours, how close the motifs stand
  function compose(pair, seed) {
    const r = random(seed), [big, small] = r() < .5 ? PAIRS[pair] : [...PAIRS[pair]].reverse(), dye = DYES[r() * DYES.length | 0], inner = DYES.filter(d => d[0] !== dye[0])[r() * (DYES.length - 1) | 0];
    const set = d => ({ g: INK[d[0]], a: INK[d[1]], b: INK[d[2]], l: INK[d[3]] });
    return { seed, name: PAIRS[pair].join(' and '), big, small, dye: set(dye), inner: set(inner), gap: 1.02 + r() * .3, sway: r() < .5, beads: r() * 3 | 0, corner: r() < .5 };
  }
  // the frame round a card of w by h, as wide as band
  function paintBorder(c, w, h, band, d) {
    const r = random(d.seed + 1), B = band, big = B * .56, small = B * .27;
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.rect(B, B, w - 2 * B, h - 2 * B); c.clip('evenodd');
    c.fillStyle = d.dye.g; c.fillRect(0, 0, w, h);
    const strip = (name, x0, x1, size, k, wide) => {
      if (name === 'leheriya') return leheriya(c, x0, x1, size, k);
      rows(x0, x1, size * (wide ? d.gap : 1.06) * (name === 'temple' ? .95 : 1), (x, i, s) => {
        at(c, x, 0, 0, size * .97, () => { if (d.sway && i % 2 && name !== 'temple') c.scale(-1, 1); MOTIF[name](c, k, r); });
        if (wide && d.beads && i) [-.3, 0, .3].slice(d.beads === 1 ? 1 : 0, d.beads === 1 ? 2 : 3).forEach(y => dot(c, x - s / 2, y * size, B * .022, k.l));
      });
    };
    [[0, 0, w], [w, 0, h], [w, h, w], [0, h, h]].forEach(([x, y, len], side) => {
      c.save(); c.translate(x, y); c.rotate(side * Math.PI / 2);      // along the edge = x, into the card = y
      const line = (y, t, col) => { c.fillStyle = col; c.fillRect(y, y, len - 2 * y, t); };
      c.save(); c.beginPath(); c.rect(B, B * .67, len - 2 * B, B * .33); c.clip(); c.fillStyle = d.inner.g; c.fillRect(0, 0, len, B); c.translate(0, B * .825); strip(d.small, B, len - B, small, d.inner, false); c.restore();
      c.save(); c.beginPath(); c.rect(B, B * .06, len - 2 * B, B * .6); c.clip(); c.translate(0, B * .365); strip(d.big, B, len - B, big, d.dye, true); c.restore();
      line(B * .035, B * .025, d.dye.l); c.fillStyle = d.dye.l; c.fillRect(B, B * .655, len - 2 * B, B * .025); c.fillRect(B, B * .965, len - 2 * B, B * .035);
      // the corner
      c.fillStyle = d.inner.g; c.fillRect(0, 0, B, B); c.strokeStyle = d.dye.l; c.lineWidth = B * .03; c.strokeRect(B * .06, B * .06, B * .9, B * .9);
      const own = d.corner ? d.small : d.big, motif = own === 'leheriya' || own === 'temple' ? PAIRS.flat()[own === 'temple' ? 9 : 4] : own;
      at(c, B * .51, B * .51, -side * Math.PI / 2, B * .74, () => MOTIF[motif](c, d.inner, r));
      c.restore();
    });
    // woven threads, and places where the dye took less
    c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(71,44,35,.13)';
    for (let y = 0; y < h; y += 2.4) { c.fillRect(0, y, w, .8); }
    c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(223,210,194,.12)';
    for (let x = 0; x < w; x += 2.4) { c.fillRect(x, 0, .8, h); }
    repeat(70, () => { c.fillStyle = 'rgba(223,210,194,' + (.03 + r() * .07) + ')'; c.beginPath(); c.ellipse(r() * w, r() * h, B * (.4 + r() * 1.6), B * (.3 + r()), r() * 3, 0, TAU); c.fill(); });
    c.restore();
  }

  // ---------- the stamps: five things India is known for ----------
  const p = (d, fill, more) => '<path d="' + d + '" fill="' + fill + '"' + (more || '') + '/>';
  const o = (x, y, rx, ry, fill, more) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (more || '') + '/>';
  const s = (d, col, w) => '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const g = (move, inside) => '<g transform="' + move + '">' + inside + '</g>';
  const twice = inside => inside + g('translate(100 0) scale(-1 1)', inside);   // the same on the other side
  const leaf = (x, y, turn, size) => g('translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + size + ')', p('M0 0 C6 4 8 14 0 30 C-8 14 -6 4 0 0Z', INK.moss) + s('M0 1 V27 M0 8 L3.4 11 M0 8 L-3.4 11 M0 14 L3.6 17 M0 14 L-3.6 17', '#8A9468', .6));
  const STAMPS = [
    { label: 'the Bengal tiger', value: '500', sky: ['#E4D3A0', '#C9BE8E'], art: (() => {
      const coat = '#B8733C', dark = '#2A1812', pale = '#F1E6D3';
      const grass = Array.from({ length: 15 }, (_, i) => p('M' + (8 + i * 6) + ' 100 Q' + (9 + i * 6) + ' ' + (95 - i * 5 % 5) + ' ' + (12 + i * 6 + i % 3 * 2) + ' ' + (91 - i * 7 % 9) + ' Q' + (13 + i * 6) + ' 95 ' + (13 + i * 6) + ' 100Z', i % 2 ? INK.moss : '#6C7650')).join('');
      return twice(o(29, 41, 8.5, 8, coat) + o(29.5, 42, 4.8, 4.6, dark)) +
        p('M50 34 C66 34 78 43 79 58 C83 65 81 76 73 82 C67 92 58 96 50 96 C42 96 33 92 27 82 C19 76 17 65 21 58 C22 43 34 34 50 34Z', coat) +
        twice(p('M22 70 C28 68 36 70 40 78 C42 86 38 90 35 90 C27 85 22 78 22 70Z', pale) + o(38.4, 55.6, 4.6, 2.3, pale, ' transform="rotate(-12 38 55)" stroke="none"')) + o(50, 83, 14, 10.5, pale) +
        twice(p('M31 61 C35 56 42 57 45 62 C41 66 35 66 31 61Z', dark) + o(38.5, 61.4, 3.6, 2.9, '#D8B64C') + o(38.8, 61.4, 1.3, 2.1, dark)) +
        p('M44 72 C47 70.5 53 70.5 56 72 C55 76 52 78.5 50 79 C48 78.5 45 76 44 72Z', '#A9605A') + s('M50 79 V83 C47 87 42 87 40 84 M50 83 C53 87 58 87 60 84', dark, 1.1) +
        p('M48.6 35 C49 42 49.2 46 50 51 C50.8 46 51 42 51.4 35Z', dark) +
        twice(p('M41 36 C42 41 44 45 47 47 C45 42 44.4 39 44 35Z', dark) + p('M33 40 C35 44 39 47 43 48 C40 44 37.4 41 36 38Z', dark) + p('M20.5 60 C25 59 29 61 31 65 C27 63.6 23 63.4 20 64Z', dark) + p('M19.4 69 C24 67.6 28.6 69.6 31 73 C27 71.8 23 72 20 73Z', dark) + p('M22.6 78 C27 76 31 77.4 33 81 C29.6 79.8 26.6 80.4 25 82Z', dark) + p('M30 88 C33 85 36 85 38 87 C35.4 87.4 33.6 89 33 91Z', dark)) +
        s('M42 82 L26 79 M42 84.6 L26 85.6 M58 82 L74 79 M58 84.6 L74 85.6', '#FBF5E9', .5) + grass;
    })() },
    { label: 'a peacock, the national bird', value: '1000', sky: ['#EADFC4', '#D8C9A0'], art: (() => {
      const blue = '#2F5573', eye = (a, d, k) => g('translate(50 92) rotate(' + a + ')', s('M0 0 V' + (-d), '#6C7650', 1) + p('M0 ' + (-d - 9 * k) + ' C' + 7 * k + ' ' + (-d - 5 * k) + ' ' + 5 * k + ' ' + (-d + 6 * k) + ' 0 ' + (-d + 8 * k) + ' C' + -5 * k + ' ' + (-d + 6 * k) + ' ' + -7 * k + ' ' + (-d - 5 * k) + ' 0 ' + (-d - 9 * k) + 'Z', INK.moss) + o(0, -d - k, 3.7 * k, 4.6 * k, INK.brass) + o(0, -d - .4 * k, 2.4 * k, 3 * k, blue) + o(0, -d + .4 * k, 1.1 * k, 1.5 * k, INK.soot));
      const fan = (n, d, k, w) => Array.from({ length: n }, (_, i) => eye((i / (n - 1) - .5) * w, d, k)).join('');
      return p('M50 94 L2 84 C2 48 26 26 50 26 C74 26 98 48 98 84Z', '#7F8A5C') + fan(13, 57, 1, 168) + fan(10, 43, .9, 160) + fan(8, 30, .76, 140) +
        p('M50 99 C39 98 36 87 42 79 C46 73 47 67 45 61 C43 54 46 49 51 50 C56 51 57 57 56 64 C55 71 63 78 63 87 C63 95 58 99 50 99Z', blue) + p('M46 84 C49 80 55 81 58 86 C56 92 49 93 46 84Z', '#41708F') +
        o(49.4, 52.4, 4.9, 4.5, blue) + p('M45.2 51.6 L38.6 54.2 L45.6 55Z', INK.straw) + o(47.8, 51.7, 2.1, 1.4, '#F6EEDF') + o(47.6, 51.8, .8, .8, INK.soot) +
        [-22, -10, 2, 14, 26].map(a => g('translate(50.4 48) rotate(' + a + ')', s('M0 0 V-8.4', INK.brick, .5) + o(0, -9.2, 1.4, 1.8, blue))).join('');
    })() },
    { label: 'an Indian elephant', value: '1500', sky: ['#E9D2B4', '#D9A981'], art: (() => {
      const skin = '#8C7D72', deep = '#6F6157', far = '#7B6D63';
      return o(70, 37, 9, 9, '#C9704A', ' opacity=".8"') + p('M9 76 C26 70 44 76 60 72 C74 69 84 73 91 71 V100 H9Z', '#A98F58') +
        p('M52 74 L51 93 H60 L62 76Z M72 72 L74 93 H82 L81 66Z', far) + s('M83 52 C88 58 87 66 86.4 72', deep, 1.5) + p('M85.4 71 L88 71 L87 77Z', INK.brick) +
        p('M34 50 C38 39 50 36 61 37.5 C75 39 85 47 84 61 C84 68 81 70 80 74 L80 94 H69 L67 79 C60 82 53 81.6 48 79.6 L47 94 H36.6 L35.6 74 C32 66 32 58 34 50Z', skin) +
        p('M41 43 C40 35 31 32 24.6 36 C18 40 16.6 48 17.6 55 C18.4 63 15.6 71 15.2 79 C15 87 18 92 23 91 C26.6 90 26.6 86 23.8 85.8 C21.6 85.6 21.8 80 23.4 75 C25 70 29 67 32.4 66 C38 64 42 55 41 43Z', skin) +
        p('M35 41 C43 37 52 42 52 52 C52 61 45 69 39.6 66 C35 63 33.4 49 35 41Z', deep) + p('M38 45 C43 43 48 47 48 53 C48 59 44 63 41 62 C38 59 37 50 38 45Z', '#B08A80') +
        p('M27 67 C25.6 74 20 78.6 13.4 77.6 C18 75 21 71 22.6 66Z', '#F6EEDF') + o(25.6, 50.6, 1.5, 1.2, INK.soot) + s('M22.6 47.6 C24.6 46 27.4 46.4 28.8 48', deep, .8) + s('M17.6 62 L21.6 63 M16.6 68 L21.4 69 M15.8 74 L20.6 75 M15.6 80 L20 80.4', deep, .7) +
        s('M37.6 92.6 H46 M70 92.6 H79', '#D8C9B6', 1.2);
    })() },
    { label: 'mangoes on the branch', value: '2500', sky: ['#E8DDB8', '#CFC894'], art: (() => {
      const fruit = (x, y, turn, k) => g('translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + k + ')', s('M0 -9 V1', INK.moss, 1.3) + p('M0 0 C10 -3 18 7 17 20 C16 34 5 42 -5 38 C-15 34 -18 20 -13 9 C-10 3 -5 1 0 0Z', '#D9A441') + p('M2 1 C11 -1 17 8 16 20 C15 30 10 35 6 37 C12 24 10 10 2 1Z', '#B4583F', ' opacity=".75" stroke="none"') + p('M-11 14 C-8 8 -5 6 -2 6 C-7 12 -8 20 -8 27 C-12 24 -13 19 -11 14Z', '#F0D58A', ' opacity=".8" stroke="none"'));
      return s('M6 32 C26 25 52 35 95 25', INK.brick, 2.6) + leaf(20, 30, 32, 1.05) + leaf(54, 32, -8, .9) + leaf(80, 28, -34, 1.1) + fruit(36, 43, 8, 1.12) + fruit(68, 44, -10, .98) + leaf(48, 31, 62, .8) + leaf(62, 31, -70, .7);
    })() },
    { label: 'chai in a clay cup', value: '5000', sky: ['#E6D6BC', '#CDB08A'], art: (() => {
      const cup = (x, y, k) => g('translate(' + x + ' ' + y + ') scale(' + k + ')', p('M-19 0 L-13.4 35 C-12 40 12 40 13.4 35 L19 0Z', '#A8603E') + p('M6 5 L19 0 L13.4 35 C12.4 38 9 38.6 5 39Z', '#7E4229', ' opacity=".55" stroke="none"') + s('M-17.2 10 C-8 14 8 14 17.2 10 M-15.8 19 C-8 23 8 23 15.8 19 M-14.4 28 C-8 32 8 32 14.4 28', '#C98560', .9) + o(0, 0, 19, 6, '#C07A54') + o(0, .6, 15.6, 4.3, '#C79B63') + o(-5, .2, 5, 1.2, '#E1C08C', ' stroke="none"'));
      const steam = (x, y) => s('M' + x + ' ' + y + ' c-4 -5 4 -8 0 -13 c-3 -4 2 -7 1 -10', '#FBF5E9', 1.7);
      return p('M9 80 H91 V100 H9Z', '#8A6142') + s('M9 86 H91 M9 93 H91', '#6F4B32', .7) + cup(68, 52, .78) + cup(40, 55, 1) + steam(34, 48) + steam(43, 47) + steam(68, 46) +
        [[70, 92, 20], [78, 89, -30], [64, 89.6, 60]].map(([x, y, q]) => g('translate(' + x + ' ' + y + ') rotate(' + q + ')', o(0, 0, 3.6, 1.8, '#93A06C') + s('M-2.8 0 H2.8', INK.moss, .5))).join('');
    })() }
  ];
  // coloured pencil: every shape wavers a little and lets the paper show through
  function stampSvg(n) {
    const st = STAMPS[n], holes = [];
    repeat(13, i => holes.push([i * 100 / 12, 0], [i * 100 / 12, 124])); repeat(14, i => holes.push([0, (i + 1) * 124 / 15], [100, (i + 1) * 124 / 15]));
    const type = "font-family=\"'Darker Grotesque', sans-serif\" font-weight=\"800\"";
    return '<svg viewBox="0 0 100 124" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A postage stamp of India: ' + st.label + '"><defs>' +
      '<style>.art :is(path, ellipse):not([stroke]) {stroke:#472C23; stroke-opacity:.55; stroke-width:.55; stroke-linejoin:round}</style>' +
      '<mask id="st-edge"><rect width="100" height="124" fill="#fff"/>' + holes.map(h => '<circle cx="' + h[0] + '" cy="' + h[1] + '" r="3.1"/>').join('') + '</mask><clipPath id="st-window"><rect x="9" y="9" width="82" height="90"/></clipPath>' +
      '<pattern id="st-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 .6 H2.2" stroke="#472C23" stroke-width=".32"/></pattern>' +
      '<filter id="st-print" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="4" result="wobble"/><feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="drawn"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.1 .55" numOctaves="2" seed="9" result="grain"/><feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.8 0 0 0 1.9" result="tooth"/><feComposite in="drawn" in2="tooth" operator="in"/></filter>' +
      '<linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + st.sky[0] + '"/><stop offset="1" stop-color="' + st.sky[1] + '"/></linearGradient></defs>' +
      '<g mask="url(#st-edge)"><rect width="100" height="124" fill="#F3ECDF"/><g filter="url(#st-print)"><g class="art" clip-path="url(#st-window)"><rect x="9" y="9" width="82" height="90" fill="url(#st-sky)"/>' + st.art + '</g>' +
      '<rect x="9" y="9" width="82" height="90" fill="url(#st-hatch)" opacity=".16"/><rect x="9" y="9" width="82" height="106" fill="none" stroke="#734358" stroke-width=".9"/></g>' +
      '<text x="50" y="111" text-anchor="middle" ' + type + ' font-size="11" letter-spacing="3" fill="#734358">INDIA</text><text x="13" y="21" ' + type + ' font-size="11" fill="#472C23">' + st.value + '</text>' +
      '<text x="87" y="21" text-anchor="end" font-family="\'Kohinoor Devanagari\', \'Devanagari MT\', \'Nirmala UI\', \'Noto Sans Devanagari\', sans-serif" font-weight="600" font-size="9.4" fill="#472C23">भारत</text></g></svg>';
  }
  // the postmark: the two places my page is about, and the day
  function postmarkSvg(n) {
    const day = new Date(), date = day.getDate() + ' ' + 'I II III IV V VI VII VIII IX X XI XII'.split(' ')[day.getMonth()] + ' ' + String(day.getFullYear()).slice(2);
    const arc = (id, size, word) => '<text font-size="' + size + '" letter-spacing="3"><textPath href="#' + id + n + '" startOffset="50%">' + word + '</textPath></text>';
    return '<svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg"><defs><filter id="pm' + n + '" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="' + n * 13 + '" result="grain"/><feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.75" result="spots"/><feComposite in="SourceGraphic" in2="spots" operator="in" result="inked"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="1" seed="' + n * 5 + '" result="wob"/><feDisplacementMap in="inked" in2="wob" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter><path id="up' + n + '" d="M38,90a52,52 0 0 1 104,0"/><path id="low' + n + '" d="M26,90a64,64 0 0 0 128,0"/></defs>' +
      '<g filter="url(#pm' + n + ')" fill="none" stroke="#823730"><circle cx="90" cy="90" r="78" stroke-width="4"/><circle cx="90" cy="90" r="70" stroke-width="1.6"/>' + [42, 66, 90, 114, 138].map(y => '<path d="M150,' + y + ' q11,-10 22,0 t22,0 t22,0 t22,0 t22,0 t22,0" stroke-width="3.4" stroke-linecap="round"/>').join('') +
      '<g fill="#823730" stroke="none" text-anchor="middle" font-weight="800" style="font-family:\'Darker Grotesque\', sans-serif">' + arc('up', 17, 'JODHPUR') + arc('low', 15, 'KOLKATA') + '<text x="90" y="88" font-size="22">' + date + '</text><text x="90" y="108" font-size="12" letter-spacing="3.5">INDIA</text></g></g></svg>';
  }
  // the rubber stamp, seen from above
  const STAMPER = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="knob" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#C08A5A"/><stop offset=".55" stop-color="#8A5A36"/><stop offset="1" stop-color="#5A3620"/></radialGradient></defs><rect x="22" y="40" width="156" height="128" rx="10" fill="#6B2620"/><rect x="18" y="30" width="164" height="128" rx="12" fill="#8C5F3A" stroke="#4A2C18"/><path d="M76 98 C78 70 122 70 124 98 Z" fill="#7A4C2C"/><circle cx="100" cy="62" r="40" fill="url(#knob)"/><ellipse cx="88" cy="48" rx="14" ry="8" fill="#F1D3AE" opacity=".35"/></svg>';

  // ---------- the card: turning, writing, stamping, saving ----------
  const stage = document.getElementById('stage'), find = q => stage.querySelector(q), card = find('.mail'), front = find('.pc-front'), back = find('.pc-back'), take = find('#take');
  const still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(done => setTimeout(done, still.matches ? 0 : ms));
  let turned = false, busy = false, design = null, stampNow = -1, pairNow = -1, strikes = 0, kind = '';
  const other = (n, last) => { const i = Math.random() * (last < 0 ? n : n - 1) | 0; return last >= 0 && i >= last ? i + 1 : i; };   // any of n, but never the last one again
  const bandOf = () => Math.round(Math.max(20, Math.min(46, front.offsetWidth * .046)));

  function weave() {
    if (!design || !front.offsetWidth) return;
    const band = bandOf(), k = Math.min(2, devicePixelRatio || 1), w = front.offsetWidth, h = front.offsetHeight;
    card.style.setProperty('--band', band + 'px');
    stage.querySelectorAll('.pc-border').forEach(b => { b.width = w * k; b.height = h * k; const c = b.getContext('2d'); c.scale(k, k); paintBorder(c, w, h, band, design); });
    const mark = find('.pc-postmark'); if (mark && !busy) place(mark);
  }
  let soon = 0;
  new ResizeObserver(() => { cancelAnimationFrame(soon); soon = requestAnimationFrame(weave); }).observe(front);

  // a new card: another fabric for the border and another stamp. art = what is on the front: 'Saree' or 'Sky'
  function fresh(number, art) {
    kind = art;
    pairNow = other(PAIRS.length, pairNow); stampNow = other(STAMPS.length, stampNow);
    design = compose(pairNow, number);
    print(kind + ' no. ' + number + ' · border: ' + design.name);
  }
  function print(words) {
    find('.pc-stamp').innerHTML = stampSvg(stampNow);
    find('.pc-place').textContent = words;
    back.querySelectorAll('.pc-postmark').forEach(m => m.remove());
    turn(false); weave();
  }
  // every art keeps its own card: border, stamp and writing. state() = the card now, restore(card) = back to it
  const written = () => [...back.querySelectorAll('textarea, input')];
  const state = () => ({ kind, design, stampNow, words: find('.pc-place').textContent, text: written().map(f => f.value) });
  const blank = () => written().forEach(f => { f.value = ''; });
  function restore(card) {
    ({ kind, design, stampNow } = card); written().forEach((f, i) => { f.value = card.text[i]; }); print(card.words);
  }
  // the front of the card, drawn small for the page: the border round the picture. After pin() of our Afghanistan page (jjadeu)
  function small(canvas, picture) {
    const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height, band = Math.round(w * .046), e = band + Math.round(w * .015), z = Math.max((w - 2 * e) / picture.width, (h - 2 * e) / picture.height), sw = (w - 2 * e) / z, sh = (h - 2 * e) / z;
    c.clearRect(0, 0, w, h); paintBorder(c, w, h, band, design);
    c.drawImage(picture, (picture.width - sw) / 2, (picture.height - sh) / 2, sw, sh, e, e, w - 2 * e, h - 2 * e);
  }
  function turn(over) {
    if (over === turned || busy) return;
    turned = over; card.classList.toggle('turned', over); back.inert = !over; front.inert = over;
    Notes.turned(over);
    find('.pc-word').hidden = !over; find('.pc-story').hidden = over;
    if (!still.matches) card.animate([{ transform: 'none' }, { transform: 'translateY(-1.2%) scale(1.035)', offset: .45 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  }
  front.onclick = find('#turn').onclick = () => turn(true);
  front.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(true); } };
  back.onclick = e => { if (!e.target.closest('input, textarea, label')) turn(false); };   // the paper turns it back, not the places to write

  // the postmark falls over the left edge of the stamp
  function place(mark) {
    const st = find('.pc-stamp'), w = st.offsetWidth * 1.96;
    Object.assign(mark.style, { left: st.offsetLeft - w * .3 + 'px', top: st.offsetTop + st.offsetHeight * .62 - w * .3 + 'px', width: w + 'px' });
    return w;
  }
  async function strike() {
    back.querySelectorAll('.pc-postmark').forEach(m => m.remove());
    const mark = document.createElement('div'), q = -8 - Math.random() * 10;
    mark.className = 'pc-postmark'; mark.innerHTML = postmarkSvg(++strikes); mark.style.rotate = q + 'deg'; back.append(mark);
    const w = place(mark); if (still.matches) return;
    const tool = document.createElement('div'), size = w * .645;
    tool.className = 'pc-stamper'; tool.innerHTML = STAMPER;
    Object.assign(tool.style, { left: mark.offsetLeft + w * .3 - size / 2 + 'px', top: mark.offsetTop + w * .3 - size * .47 + 'px', width: size + 'px' });
    back.append(tool);
    const pose = (x, y, k, a, opacity, offset) => ({ transform: 'translate(' + x + '%,' + y + '%) scale(' + k + ') rotate(' + (q + a) + 'deg)', opacity, offset });
    const fall = tool.animate([pose(18, -150, 1.45, -16, 0, 0), pose(8, -70, 1.25, -9, 1, .22), pose(0, 0, 1, -4, 1, .42), pose(0, 1, .98, -4, 1, .48), pose(0, 0, .98, -4, 1, .6), pose(-10, -140, 1.4, 4, 0, 1)], { duration: 1250, fill: 'forwards' });
    mark.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: .95, offset: .5 }, { opacity: .9 }], { duration: 1250 });
    await fall.finished; tool.remove();
  }

  // the piece to keep: front and back, one above the other, 2000 pixels wide
  const picture = (src) => new Promise((done, no) => { const i = new Image(); i.onload = () => done(i); i.onerror = no; i.src = src; });
  let letters = null;   // a drawing that is used as a picture cannot reach the fonts of the page, so it carries its own copy
  const font = () => letters ??= fetch('https://nghiaphanminh.github.io/Spec-1-A2/fonts/DarkerGrotesque.ttf').then(a => a.blob()).then(b => new Promise(done => { const f = new FileReader(); f.onload = () => done("<style>@font-face{font-family:'Darker Grotesque';src:url(" + f.result + ") format('truetype');font-weight:300 900}</style>"); f.readAsDataURL(b); })).catch(() => '');
  async function both() {
    await document.fonts.ready;
    const w = back.offsetWidth, h = back.offsetHeight, k = 2000 / w, gap = w * .03, sheet = document.createElement('canvas'), c = sheet.getContext('2d'), band = bandOf(), px = v => parseFloat(v) || 0;
    sheet.width = 2000; sheet.height = Math.round((h * 2 + gap) * k); c.scale(k, k);
    const grain = await picture(getComputedStyle(document.documentElement).getPropertyValue('--grain').trim().slice(5, -2).replace(/\\"/g, '"')).catch(() => null);
    const paper = () => {   // the grain is laid in tiles: Safari does not allow saving a picture with a pattern made from an svg
      c.fillStyle = '#F2EADC'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
      if (grain) { for (let y = 0; y < h; y += 320) { for (let x = 0; x < w; x += 320) { c.drawImage(grain, x, y, 320, 320); } } }
      c.restore(); paintBorder(c, w, h, band, design);
    };
    const box = (el, home) => { let l = 0, t = 0; for (let e = el; e && e !== home; e = e.offsetParent) { l += e.offsetLeft; t += e.offsetTop; } return { l, t, w: el.offsetWidth, h: el.offsetHeight }; };
    // the front: the art, cut to the window as on the screen
    paper();
    const art = find('#taj canvas'), a = box(find('#taj'), front), z = Math.max(a.w / art.width, a.h / art.height), sw = a.w / z, sh = a.h / z;
    c.drawImage(art, (art.width - sw) / 2, (art.height - sh) / 2, sw, sh, a.l, a.t, a.w, a.h);
    c.translate(0, h + gap); paper();
    const write = (el, text, wrap) => {   // text as the page sets it
      const st = getComputedStyle(el), b = box(el, back), size = px(st.fontSize), high = px(st.lineHeight) || size * 1.2, wide = b.w - px(st.paddingLeft) - px(st.paddingRight), out = [];
      c.save(); c.font = [st.fontStyle, st.fontWeight, size + 'px', st.fontFamily].join(' '); c.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing; c.fillStyle = st.color; c.globalAlpha = px(st.opacity);
      (st.textTransform === 'uppercase' ? text.toUpperCase() : text).split('\n').forEach(row => {
        let now = '';
        if (wrap) { row.split(/(\s+)/).forEach(word => { if (now && c.measureText((now + word).trimEnd()).width > wide) { out.push(now); now = word.trimStart(); } else { now += word; } }); } else { now = row; }
        out.push(now);
      });
      const m = c.measureText('Hg'), up = m.fontBoundingBoxAscent, low = m.fontBoundingBoxDescent, side = { right: 1, center: .5 }[st.textAlign] || 0;
      c.textAlign = ['left', 'center', 'right'][side * 2];
      out.slice(0, wrap ? Math.floor((b.h - px(st.paddingTop)) / high) : 9).forEach((row, i) => c.fillText(row.trimEnd(), b.l + px(st.paddingLeft) + wide * side, b.t + px(st.paddingTop) + i * high + (high + up - low) / 2));
      c.restore();
    };
    const rule = (x0, y0, x1, y1) => { c.strokeStyle = 'rgba(71,44,35,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    write(find('.pc-head'), find('.pc-head').textContent); write(find('.pc-message'), find('.pc-message').value, true); write(find('.pc-cta'), find('.pc-cta').innerText);
    back.querySelectorAll('.pc-line').forEach(l => { const b = box(l, back); rule(b.l, b.t + b.h, b.l + b.w, b.t + b.h); write(l.querySelector('span'), l.querySelector('span').textContent); write(l.querySelector('input'), l.querySelector('input').value); });
    const line = find('.pc-place'), b = box(line, back), ls = getComputedStyle(line);
    if (ls.writingMode.startsWith('vertical')) {   // printed up the middle of the card
      rule(b.l, b.t, b.l, b.t + b.h);
      c.save(); c.font = [ls.fontWeight, ls.fontSize, ls.fontFamily].join(' '); c.letterSpacing = ls.letterSpacing; c.fillStyle = ls.color; c.globalAlpha = px(ls.opacity); c.textAlign = 'right'; c.textBaseline = 'middle';
      c.translate(b.l + px(ls.paddingLeft) + (b.w - px(ls.paddingLeft)) / 2, b.t); c.rotate(-Math.PI / 2); c.fillText(line.textContent, 0, 0); c.restore();
    } else { rule(b.l, b.t, b.l + b.w, b.t); write(line, line.textContent); }
    const style = await font();
    const stick = async (el, shadow) => {
      const b = box(el, back), svg = el.querySelector('svg').outerHTML.replace('<svg ', '<svg width="' + Math.round(b.w * k) + '" height="' + Math.round(b.h * k) + '" ').replace('<defs>', '<defs>' + style), img = await picture('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
      c.save(); c.translate(b.l + b.w / 2, b.t + b.h / 2); c.rotate(px(getComputedStyle(el).rotate) * Math.PI / 180);
      if (shadow) { c.shadowColor = 'rgba(26,13,11,.35)'; c.shadowBlur = c.shadowOffsetY = k; } else { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .9; }
      c.drawImage(img, -b.w / 2, -b.h / 2, b.w, b.h); c.restore();
    };
    await stick(find('.pc-stamp'), true); await stick(find('.pc-postmark'));
    return new Promise(done => sheet.toBlob(done, 'image/png'));
  }
  async function keep(number) {
    if (busy) return;
    const word = take.textContent, say = t => { take.firstChild.textContent = t; };
    if (!turned) { turn(true); await wait(950); }
    busy = true;
    try {
      say('Stamping…'); await strike();
      say('Saving…'); const a = document.createElement('a'); a.href = URL.createObjectURL(await both()); a.download = kind.toLowerCase() + '-postcard-' + number + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      say('Taken'); await wait(1800);
    } catch (e) { console.error(e); say('Could not save'); await wait(1800); }
    busy = false; say(word.trim());
  }
  return { fresh, blank, state, restore, small, keep, turn, both, isBusy: () => busy, pairs: PAIRS.length, stamps: STAMPS.length };
})();
