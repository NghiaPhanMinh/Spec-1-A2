// India: the sound of my two generative arts, "Loud beauty, quiet work".
// The picture is the score. The beauty is loud, the women's work is quiet underneath it, and when the picture is finished only the work is left, for a moment. Then the sound ends too.
//   The sky:   some of the brush strokes ring a steel bowl. A higher stroke is a higher note, a longer stroke a louder one.
//              Each woman has the sound of her work, in a rhythm of her own. You hear them first, the sky drowns them out, and at the end you hear the broom once more.
//   The cloth: a wooden loom. The beat reads the pattern of the saree thread by thread, so another pattern is another rhythm.
//              When the brush paints a hidden woman, the loom rests and she breathes, almost too quiet to notice.
// All sounds are my own recordings (23 December 2026). Nothing is a loop: takes, order, pitch and pauses are new every time.
// Code written with AI help (Claude). Nothing here uses random(), so the pictures stay exactly as they were.

const Score = (() => {
  const Date = { now: () => 0 };   // the p5 editor breaks a loop off after 0.1 s: here its clock stands still, so nothing is cut
  // one file per sound, its takes one after another: [start, length, how much it is turned up so that all takes are equally loud]
  const SOUNDS = {
    bowl: { file: 'steel-bowl.mp3', takes: [[0, .62, .62], [.77, .69, .63], [1.61, .65, .74], [2.42, .67, .77], [3.23, .68, .81], [4.06, .76, .81], [4.97, .55, .8], [5.67, .48, .68], [6.3, .69, .79], [7.14, .54, .67], [7.83, .96, .83], [8.94, .68, .58], [9.77, .71, .67], [10.62, .67, .71], [11.44, .53, .76], [12.11, .7, .7], [12.96, .65, .98], [13.76, .75, 1.12], [14.67, .65, .71], [15.47, .64, .72], [16.25, .69, .81], [17.1, .53, 1.1], [17.78, .77, 1], [18.7, .79, .75]] },
    broom: { file: 'broom.mp3', takes: [[0, .56, 1.16], [.71, .53, .86], [1.38, .57, 1.16], [2.1, .8, .59], [3.06, .73, .75], [3.93, 1.54, .86], [5.63, 1.1, 1.32], [6.88, .69, 1.6], [7.73, 1.32, .74], [9.2, .87, 1.33], [10.22, .93, 1.32], [11.29, 1.06, 1.53], [12.51, .78, .74], [13.44, .2, 1.6], [13.79, .91, .78], [14.85, .94, .72], [15.94, .92, .69], [17.01, 1.52, 1.22], [18.68, .98, .75], [19.82, .97, .61], [20.94, 1.23, .79], [22.31, 1.38, .8]] },
    lighter: { file: 'lighter.mp3', takes: [[0, .32, .95], [.47, .2, 1.01], [.81, .19, .93], [1.15, .17, 1.07], [1.47, .11, 1.49], [1.73, .42, 1.58], [2.3, .42, 1.31], [2.88, .2, .91], [3.23, .1, .7]] },
    steel: { file: 'water-in-steel-bowl.mp3', takes: [[0, 1.75, 1.6], [1.9, 1.38, .7], [3.42, 1.22, .61], [4.79, 1.21, .79], [6.15, 1.65, 1.6], [7.94, 1.4, .54], [9.49, 1.1, .78], [10.74, .91, .62]] },
    glass: { file: 'water-in-glass.mp3', takes: [[0, 2.31, .62], [2.46, 1.36, .6], [3.97, 1.1, .57], [5.22, 1.45, .56], [6.82, 1.28, .65], [8.25, 1.46, .66], [9.86, 1.62, .7], [11.63, .33, .5], [12.11, 1.25, 1.02], [13.51, .59, .68], [14.26, .38, .63], [14.78, .67, 1.24], [15.6, .3, .57], [16.05, .91, .57]] },
    wood: { file: 'wood.mp3', takes: [[0, .27, .76], [.42, .27, .84], [.84, .25, .7], [1.24, .26, .74], [1.65, .23, .74], [2.03, .2, .96], [2.39, .24, .75], [2.78, .29, .75], [3.23, .24, .83], [3.62, .26, .84], [4.03, .27, .8], [4.44, .28, .9], [4.87, .17, .97], [5.19, .27, .76], [5.61, .24, .85], [6, .28, .82], [6.43, .29, .89], [6.88, .28, .9], [7.31, .28, .89], [7.73, .26, .85], [8.14, .28, .84], [8.56, .28, .88], [8.99, .27, .8], [9.41, .27, .83], [9.83, .28, .92], [10.26, .27, .81], [10.67, .24, .91], [11.06, .29, .94], [11.51, .23, .88], [11.89, .27, .9], [12.31, .29, .86], [12.75, .25, .83], [13.15, .3, .9], [13.6, .24, .91], [13.99, .17, .94], [14.31, .28, .86], [14.74, .27, .82], [15.16, .28, .88], [15.59, .29, .89], [16.03, .28, .97], [16.47, .29, .86], [16.91, .27, .93]] },
    breath: { file: 'breath.mp3', takes: [[0, .67, .57], [.82, 1.67, .81], [2.63, 1.16, .6], [3.94, 1.53, .7], [5.63, 1.05, .83], [6.83, 1.11, .61], [8.09, 1.04, .55], [9.28, 1.68, .9], [11.11, 1.29, .59], [12.55, 1.36, .72], [14.07, .93, .57], [15.14, 1.29, .81], [16.59, 1.07, .6], [17.81, 1.51, .63], [19.48, 1.05, .59], [20.68, 1.32, .7], [22.16, .91, .64], [23.22, 1.01, .65]] },
    cat: { file: 'cat-breath.mp3', takes: [[0, .51, .53], [.66, .59, .67], [1.4, .38, .57], [1.92, .47, .62], [2.54, .47, .64], [3.16, .35, .69], [3.66, .35, .52]] }
  };
  const LOUD = .7;   // the volume of everything
  const any = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)], whole = (a, b) => Math.floor(any(a, b + 1));
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), side = x => Math.max(-1, Math.min(1, x / 960 - 1)) * .7;   // x in the picture -> left or right

  // ---------- playing ----------
  // A score: list = the sounds until the picture is finished, in order ({ at: second of the painting, sound, among: only these takes, rate: pitch, gain, pan, cut: longest length, soft: without its sharp edge }),
  // coda(t, n) = what comes after it: the next sounds from second t on, [] = silence
  let ctx = null, out = null, room = null, felt = null, score = null, list = [], next = 0, zero = 0, over = false, round = 0, timer = 0, off = false;
  // called by a click: browsers only allow sound after one
  function wake(names) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!ctx) {
      ctx = new Context(); out = ctx.createGain(); out.gain.value = off ? 0 : LOUD;
      const guard = ctx.createDynamicsCompressor();   // many sounds at once are never too loud
      guard.threshold.value = -12; guard.knee.value = 8; guard.ratio.value = 8; guard.attack.value = .002; guard.release.value = .15;
      out.connect(guard).connect(ctx.destination);
      document.addEventListener('visibilitychange', () => (document.hidden ? ctx.suspend() : ctx.resume()));   // another tab: the painting waits, so the sound waits too
    }
    ctx.resume();
    names.forEach(name => {
      const s = SOUNDS[name];
      s.loading = s.loading || fetch(s.file).then(r => r.arrayBuffer()).then(data => ctx.decodeAudioData(data)).then(b => { s.buffer = b; }).catch(() => { s.loading = null; });
    });
  }
  function play({ sound, among, rate, gain, pan, cut, soft }, when) {
    const s = SOUNDS[sound], { buffer, takes } = s;
    if (!buffer) return;
    s.last = one((among || takes.map((_, i) => i)).filter(i => i !== s.last));   // never the same take twice in a row
    const [from, long, even] = takes[s.last];
    const source = ctx.createBufferSource(), level = ctx.createGain(), place = ctx.createStereoPanner(), last = Math.min(long / rate, cut || 9);
    source.buffer = buffer; source.playbackRate.value = rate; place.pan.value = pan; level.gain.setValueAtTime(gain * even, when);
    if (cut) { level.gain.setTargetAtTime(0, when + last * .45, last * .13); }   // it dies away early: short and dry
    source.connect(level).connect(place).connect(soft ? felt : room); source.start(when, from, long + .04); source.stop(when + last + .05);
  }
  // called every frame: t = the second of the painting, Infinity = it is finished. The sounds follow the clock of the audio, which never stutters
  function tick(s, t) {
    if (!s || !ctx) return;
    const now = ctx.currentTime;
    if (s !== score) {
      stop(); score = s; next = round = 0; over = false; list = t === Infinity ? [] : s.list; zero = t === Infinity ? now : now - t;   // a finished picture: only what comes after it
      room = ctx.createGain(); room.connect(out); felt = ctx.createBiquadFilter(); felt.frequency.value = 4800; felt.connect(room); timer = setInterval(pulse, 100);
    }
    if (t === Infinity) { over = true; } else if (Math.abs(now - zero - t) > .12) { zero = now - t; }   // the painting was held up: wait for it
  }
  // ten times a second: everything that sounds in the next moment
  function pulse() {
    const t = ctx.currentTime - zero;
    if (over && next === list.length) {
      list = score.coda(t, round++); next = 0;
      if (!list.length) { clearInterval(timer); return; }
    }
    while (next < list.length && list[next].at < t + .35) { const e = list[next++]; if (e.at > t - .3) { play(e, zero + Math.max(e.at, t + .01)); } }
  }
  function stop() {
    clearInterval(timer); score = null;
    if (room) { const old = room; room = null; old.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => old.disconnect(), 900); }
  }
  const button = document.getElementById('sound');
  button.onclick = () => {
    off = !off; button.textContent = off ? 'Turn the sound on' : 'Turn the sound off';
    if (out) { out.gain.setTargetAtTime(off ? 0 : LOUD, ctx.currentTime, .06); }
  };
  const inOrder = list => list.sort((a, b) => a.at - b.at);

  // ---------- the Diwali sky ----------
  // five notes, as steps above the lowest one; and three places on the bowl (its takes, and how far the lowest note is slowed down)
  const SCALES = [[1, 9 / 8, 5 / 4, 3 / 2, 5 / 3], [1, 9 / 8, 4 / 3, 3 / 2, 16 / 9], [1, 6 / 5, 4 / 3, 3 / 2, 9 / 5], [1, 6 / 5, 4 / 3, 8 / 5, 9 / 5], [1, 9 / 8, 6 / 5, 3 / 2, 8 / 5]];
  const BOWL = [[[0, 1, 2, 3, 4, 5, 6, 7, 8], .4], [[10, 14, 17, 19, 23], .56], [[16, 18, 20, 21], .28]];
  // one turn of each woman's work: [seconds after its start, sound, pitch, loudness, only these takes]
  const WORK = {
    sweep: () => many(whole(2, 4), i => [i * any(.9, 1.1), 'broom', any(.86, 1.02), .36]),
    scrub: () => many(whole(3, 5), i => [i * any(.44, .52), 'broom', any(1.25, 1.4), .24, [0, 1, 2, 3, 4, 7, 12]]),   // to and fro over the floor
    rangoli: () => [[0, 'breath', any(1, 1.12), .34]],   // bent over the ground, holding her breath while the powder falls
    garland: () => [[0, 'breath', any(.88, .98), .36], [any(2.1, 2.6), 'breath', any(.88, .98), .28]],   // arms up, on a stool
    sweets: () => many(whole(2, 3), i => [i * any(.6, .68), 'wood', any(.6, .7), .3]),   // the rolling pin on its board
    lamps: () => many(whole(1, 3), i => [i * any(.7, .95), 'lighter', any(.94, 1.05), .34]),   // it does not always catch the first time
    water: () => [[0, one(['steel', 'steel', 'glass']), any(.92, 1.05), .4]]
  };
  const turn = (woman, t) => WORK[woman.k]().map(([late, sound, rate, gain, takes]) => ({ at: t + late, sound, among: takes, rate, gain: gain * woman.near, pan: woman.pan, soft: true }));
  // art = the picture (diwali.js): its strokes and its women; the sky is painted from second start on, for so long, and everything is finished at second end
  function sky(art, start, long, end) {
    const found = [], scale = one(SCALES), [takes, low] = one(BOWL), tune = any(.96, 1.04), stop = start + long;
    // the bowl follows the brush: from one stroke to another one close by, a phrase of notes, then a pause
    const strokes = inOrder(art.coats.flatMap(o => o.list).map(({ t0, len, p }) => { const [x, y] = p[p.length >> 1]; return { at: t0, len, x, y, note: Math.max(0, Math.min(10, Math.round((1 - y / 690) * 10))) }; }));
    let t = start, here = strokes[0];
    while (t < stop) {
      const middle = Math.sin(Math.PI * Math.min(1, (t - start) / long * .8 + .12)), step = any(.17, .27) * (1.5 - .5 * middle);   // fullest in the middle
      for (let n = whole(4, 5 + 7 * middle); n > 0 && t < stop; n--) {
        const now = strokes.filter(s => s.at >= t && s.at < t + step * 1.3 && s.note !== here.note), far = s => Math.hypot(s.x - here.x, s.y - here.y);
        if (now.length) {
          here = Math.random() < .75 ? now.reduce((a, b) => (far(b) < far(a) ? b : a)) : one(now); t = here.at;
          const e = { at: t, sound: 'bowl', among: takes, soft: true, rate: low * 2 ** Math.floor(here.note / 5) * scale[here.note % 5] * tune * any(.996, 1.004), gain: (.55 + Math.min(.45, here.len / 700)) * (.5 + .5 * middle) * any(.8, 1), pan: side(here.x), cut: 1.25 };
          found.push(e);
          if (here.len > 330 && e.rate > .5 && Math.random() < .5) { found.push({ ...e, at: t + .012, rate: e.rate / 2, gain: e.gain * .7 }); }   // a long stroke has a low note under it
        }
        t += step * one([1, 1, 1, .5, 2]);
      }
      t += any(.4, 1.5 - middle * .8);
    }
    // the women, the near ones a little louder. Each rests for a time of her own after every turn of work, so they never fall into step
    const rests = [2.3, 2.9, 3.7, 4.3, 5.3, 5.9, 6.7].sort(() => Math.random() - .5), women = art.seen.map(({ k, s, at, from }, i) => ({ k, from, near: .6 + (s - .98) * .8, pan: side(at[0]), rest: k === 'sweep' ? 2.6 : rests[i] }));
    women.forEach(w => { for (let u = w.from + any(0, .4); u < end - 1;) { const work = turn(w, u); found.push(...work); u = work[work.length - 1].at + 1 + w.rest * any(.85, 1.2); } });
    // the picture is finished: three more strokes of the broom, softer and softer, and it is silent
    const { pan } = women.find(w => w.k === 'sweep');
    const coda = (u, n) => (n ? [] : [1, .7, .4].map((loud, i) => ({ at: u + .15 + i * any(.9, 1.05), sound: 'broom', among: [9, 10, 12, 14, 15, 16, 18, 19], rate: any(.88, 1), gain: .4 * loud, pan, soft: true })));
    return { list: inOrder(found.filter(e => e.at < end - .3)), coda };
  }

  // ---------- the saree ----------
  // eight points along a thread of the cloth, from u, v to the right: how hard the loom knocks at each. It knocks where the colour changes
  function threadOf({ src, sw }, u, v, gap) {
    const light = many(9, k => { const o = (Math.round(v) * sw + Math.round(u + k * gap)) * 4; return src[o] * .3 + src[o + 1] * .59 + src[o + 2] * .11; });
    const jumps = many(8, k => Math.abs(light[k + 1] - light[k])), usual = [...jumps].sort((a, b) => a - b)[4];
    return jumps.map(j => (j > 5 && j >= usual ? Math.min(1, .45 + j / 130) : 0));
  }
  // cloth = the flat saree (src = its pixels, sw wide), z = how it hangs (blending.js), order = when every bit of it is painted (0 to 1), from, to = the seconds in which the pattern is painted
  function saree(cloth, z, order, from, to) {
    const found = [], [x, y, wide, high] = z.pieces[3].r.map(v => v * z.k), step = any(.145, .18), middle = side((z.x0 + z.x1) / 2);
    const knock = (at, rate, gain, pan = 0) => found.push({ at, sound: 'wood', rate: rate * any(.97, 1.03), gain: gain * any(.85, 1), pan: middle + pan });
    // the loom from far away, while the wall is painted: khat-khat, and a rest that gets shorter
    for (let t = 1.9 + any(0, .6); t < from - step * 4;) {
      const near = (t - 1.9) / (from - 1.9);
      knock(t, .62, .3 + .4 * near); knock(t + step * 4, .74, .24 + .34 * near); t += step * 8 + (1 - near) * any(1.4, 2.8);
    }
    // the women: when the brush reaches her in the pattern, she breathes
    const hers = z.women.map(({ o }) => ({ at: from + (to - from) * Math.max(0, order.t[Math.round((o.y - 130 * o.s) * z.k / 2) * order.w + Math.round(o.x * z.k / 2)] || 0), pan: middle + (o.x * z.k - x - wide / 2) / wide * .6 })).sort((a, b) => a.at - b.at);
    const rests = [], cat = Math.random() < .3 ? whole(0, hers.length - 1) : -1;   // now and then one of them is the breath of my cat, slowed down
    hers.forEach(({ at, pan }, i) => {
      found.push(i === cat ? { at, sound: 'cat', rate: any(.55, .65), gain: .1, pan } : { at, sound: 'breath', rate: any(.95, 1.1), gain: .17, pan });
      if (!rests.length || rests.length < 2 && at - rests[0] > 2.6) { rests.push(at); }
    });
    // the loom reads the pattern. Every thread is played twice, then the next one
    let thread = [];
    for (let i = 0, t = from; t < to; i++, t = from + i * step) {
      if (i % 16 === 0) { thread = threadOf(cloth, x + wide * any(.05, .5), y + high * (.12 + .76 * (t - from) / (to - from)), wide * .045); }
      if (rests.some(r => t > r - .12 && t < r + 1.05)) continue;
      if (i % 4 === 0) { knock(t, i % 8 ? .74 : .62, .85); }   // the beam
      if (thread[i % 8]) { knock(t, .95 + .16 * (i % 8 % 3), .72 * thread[i % 8], (i % 8 / 7 - .5) * .5); }   // the pattern
    }
    knock(to + .05, .58, .95);
    // the loom has stopped. One last breath
    return { list: inOrder(found), coda: (t, n) => (n ? [] : [{ at: t + any(.5, .9), sound: 'breath', among: [1, 3, 7, 9, 13], rate: any(.9, 1), gain: .42, pan: middle }]) };
  }

  return { wake: { sky: () => wake(['bowl', 'broom', 'lighter', 'steel', 'glass', 'wood', 'breath']), saree: () => wake(['wood', 'breath', 'cat']) }, tick, stop, sky, saree };
})();
