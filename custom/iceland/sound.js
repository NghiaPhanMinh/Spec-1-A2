/* Iceland's sounds, all recorded or made by us (assets/sounds/). Only inside the opened lake:
     open     the water as the lake comes up
     aurora   a soft loop while it is open
     ripple   a hand moving on the water (custom/aurora/main.js)
     shutter  the camera taking the shot
   A sound with several takes picks one at random, never the one heard just before. */
window.icelandSound = (() => {
  const base = new URL('../../assets/sounds/', document.currentScript.src).href;
  const takes = (name, nums) => nums.map(n => `${name}-${String(n).padStart(2, '0')}.wav`);
  const KINDS = {
    open: { files: takes('sinh-hoat-mo-ho', [1, 2, 3, 4]), gain: .7 },
    ripple: { files: takes('sinh-hoat-nuoc-gon', [7, 8, 9, 10, 11, 12]), gain: .45 },
    shutter: { files: takes('sinh-hoat-shutter', [1, 2, 3, 4, 5]), gain: .65 },
    aurora: { files: ['ambient-cuc-quang.mp3'], gain: .35 },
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
  return { open, close: stop, ripple, shutter: () => play('shutter') };
})();
