/* Iceland's sounds, all recorded or made by us (sounds/iceland/). Only inside the opened lake:
     open     the water as the lake comes up
     aurora   a soft loop while it is open
     ripple   a hand moving on the water (countries/iceland/aurora/main.js)
     shutter  the camera taking the shot
   A sound with several takes picks one at random, never the one heard just before. */
window.icelandSound = (() => {
  const base = new URL('../../sounds/iceland/', document.currentScript.src).href;
  const takes = (name, nums) => nums.map(n => `${name}-${String(n).padStart(2, '0')}.wav`);
  const KINDS = {
    open: { files: takes('sinh-hoat-mo-ho', [1, 2, 3, 4]), gain: .7 },
    ripple: { files: takes('sinh-hoat-nuoc-gon', [7, 8, 9, 10, 11, 12]), gain: .45 },
    shutter: { files: takes('sinh-hoat-shutter', [1, 2, 3, 4, 5]), gain: .65 },
    aurora: { files: ['ambient-cuc-quang.mp3'], gain: .45 },
  };
  const Context = window.AudioContext || window.webkitAudioContext;
  let ctx = null, loop = null, rippled = 0;
  const cache = {}, last = {};
  const load = file => cache[file] ??= fetch(base + file).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
    .then(data => ctx.decodeAudioData(data)).catch(() => { delete cache[file]; return null; });
  function wake() {
    if (!Context) return false;
    ctx ??= new Context();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  function source(buffer, gain) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buffer; g.gain.value = gain; s.connect(g).connect(ctx.destination);
    return { s, g };
  }
  function play(kind) {
    if (!wake()) return;
    const { files, gain } = KINDS[kind], before = last[kind];
    let i = Math.floor(Math.random() * (before == null ? files.length : files.length - 1));
    if (before != null && i >= before) i++;
    last[kind] = i;
    load(files[i]).then(buffer => { if (buffer) source(buffer, gain).s.start(); });
  }
  function open() {
    if (!wake()) return;
    play('open');
    Object.values(KINDS).forEach(k => k.files.forEach(load));
    stop();
    const mine = loop = {};
    load(KINDS.aurora.files[0]).then(buffer => {
      if (!buffer || loop !== mine) return;
      const { s, g } = source(buffer, 0), now = ctx.currentTime;
      s.loop = true; s.loopStart = .05; s.loopEnd = buffer.duration - .05;   // past the gap an mp3 carries at its ends
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(KINDS.aurora.gain, now + 2);
      s.start(); Object.assign(mine, { s, g });
    });
  }
  function stop() {
    const l = loop; loop = null;
    if (!l?.s) return;
    const now = ctx.currentTime;
    l.g.gain.cancelScheduledValues(now);
    l.g.gain.setValueAtTime(l.g.gain.value, now);
    l.g.gain.linearRampToValueAtTime(0, now + .6);
    l.s.stop(now + .65);
  }
  // one splash at a time, however fast the hand moves
  function ripple() {
    const now = performance.now();
    if (now - rippled < 550) return;
    rippled = now; play('ripple');
  }
  // wind and leaves are made here from filtered noise, so there is nothing to download
  let noiseBuf = null, air = null, rustled = 0;
  function hiss() {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); let low = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; low = .96 * low + .04 * w; d[i] = low * 3 + w * .12; }
    return noiseBuf;
  }
  function wind(level, side = 0) {
    if (!ctx || !loop) return;                                   // only while the lake is open
    if (!air || air.mine !== loop) {
      air?.s.stop();
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      s.buffer = hiss(); s.loop = true; f.type = 'bandpass'; f.Q.value = .5; g.gain.value = 0;
      s.connect(f).connect(g).connect(p).connect(ctx.destination); s.start(); air = { s, f, g, p, mine: loop };
    }
    const now = ctx.currentTime;
    air.g.gain.setTargetAtTime(.012 + .2 * level * level, now, .25);
    air.f.frequency.setTargetAtTime(320 + 520 * level, now, .3);
    air.p.pan?.setTargetAtTime(-.6 * side, now, .3);
  }
  // dry leaves: a handful of tiny bright grains, never the same twice
  function rustle() {
    const now = performance.now();
    if (now - rustled < 260 || !wake()) return;
    rustled = now;
    let at = ctx.currentTime;
    for (let i = 0, n = 7 + Math.random() * 8; i < n; i++) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), len = .012 + Math.random() * .045;
      s.buffer = hiss(); f.type = 'highpass'; f.frequency.value = 1800 + Math.random() * 3200;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.12 + Math.random() * .3, at + .004); g.gain.exponentialRampToValueAtTime(.001, at + len);
      s.connect(f).connect(g).connect(ctx.destination); s.start(at, Math.random() * 2.5, len + .02);
      at += .008 + Math.random() * .035;
    }
  }
  function close() { stop(); air?.s.stop(); air = null; }
  return { open, close, ripple, rustle, wind, shutter: () => play('shutter') };
})();
