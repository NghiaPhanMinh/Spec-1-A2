/* =========================================================================
   PAPER SOUNDS  (the whole site, and India's page in its frame)

   Four kinds of sound, each recorded several times (assets/sounds/):
     click  a light tap on paper: pressing anything that can be pressed
     drag   thick paper (a photo, a folded sheet) slid across the desk
     soft   thin paper (a note, a sticky note) slid across the desk
     open   a large sheet lifted into the viewer, or laid back down
   Each time, one of the kind's recordings is picked at random, never the one heard just before.

   Nothing else on the site has to call this: a drag is heard once a piece is moved (the pages mark
   what is held with .held or .moving; India's pieces are .piece), and a sheet is lifted or laid down
   whenever a dialog opens or closes, other than the small card for a suggestion on the map.
   ========================================================================= */
const paperSounds = (() => {
  const base = new URL('../assets/sounds/COMM2754-26t3-s4075107-A2w6-DispatchesOnPower-', document.currentScript?.src || location.href).href;
  // how many recordings each kind has, its file name and how loud it is played (dragging at half volume)
  const KINDS = {
    click: { n: 5, name: 'ClickSound', gain: .5 },
    drag: { n: 6, name: 'DragSound', gain: .5 },
    soft: { n: 5, name: 'SoftDragSound', gain: .5 },
    open: { n: 5, name: 'OpenPaperSound', gain: .75 },
  };
  // thin paper: the notes and sticky notes; everything else that is dragged is thick (photos, folded sheets, cards)
  const THIN = '.sticky, .sticky-text, .lined-note, .note-leaf, .note-sheet, .leaf, .suggestion, .piece.note';
  const Context = window.AudioContext || window.webkitAudioContext;
  let ctx = null, files = null;
  const sounds = {}, last = {};

  // The files are fetched once the page has loaded; they are made playable at the first press,
  // as browsers only let a page make sound after the visitor has done something.
  const fetchAll = () => files ??= Object.fromEntries(Object.entries(KINDS).map(([kind, { n, name }]) =>
    [kind, Array.from({ length: n }, (_, i) => fetch(`${base}${name}${i + 1}.wav`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null))]));
  addEventListener('load', () => setTimeout(fetchAll, 1200));
  function wake() {
    if (!Context) return;
    if (!ctx) {
      ctx = new Context();
      Object.entries(fetchAll()).forEach(([kind, list]) => {
        sounds[kind] = list.map(p => p.then(data => data && ctx.decodeAudioData(data)).catch(() => null));
      });
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  // One of a kind's recordings, never the one played just before it.
  function play(kind) {
    wake();
    if (!ctx) return null;
    const list = sounds[kind], before = last[kind];
    let i = Math.floor(Math.random() * (before == null ? list.length : list.length - 1));
    if (before != null && i >= before) i++;
    last[kind] = i;
    const voice = { gain: ctx.createGain(), source: null, done: false };
    voice.gain.gain.value = KINDS[kind].gain;
    voice.gain.connect(ctx.destination);
    list[i].then(buffer => {
      if (!buffer || voice.done) return;
      voice.source = ctx.createBufferSource();
      voice.source.buffer = buffer;
      voice.source.connect(voice.gain);
      voice.source.start();
    });
    return voice;
  }
  // A drag sound dies away soon after the paper is let go.
  function fade(voice) {
    if (!voice) return;
    voice.done = true;
    const g = voice.gain.gain, now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + .35);
    voice.source?.stop(now + .4);
  }

  // ---------- lifting a sheet into a dialog, and laying it down ----------
  let lifted = -1e9;
  const large = d => !d.matches('.suggest-card, .lake');   // the lake comes up with its own water (custom/iceland/sound.js)
  const paper = () => { lifted = performance.now(); play('open'); };
  if (window.HTMLDialogElement) {
    const D = HTMLDialogElement.prototype, showModal = D.showModal, close = D.close;
    D.showModal = function (...args) {
      const was = this.open, out = showModal.apply(this, args);
      if (!was && this.open && large(this)) paper();
      return out;
    };
    D.close = function (...args) {
      const was = this.open, out = close.apply(this, args);
      if (was && large(this)) paper();
      return out;
    };
    // closed some other way (Escape, the browser itself): still laid down, once
    addEventListener('close', e => {
      if (e.target instanceof HTMLDialogElement && large(e.target) && performance.now() - lifted > 300) paper();
    }, true);
  }

  // ---------- dragging ----------
  let press = null, dropped = -1e9;
  addEventListener('pointerdown', e => {
    wake();
    if (e.button) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, target: e.target, voice: null, moved: false };
  }, true);
  addEventListener('pointermove', e => {
    if (!press || press.moved || press.id !== e.pointerId || Math.hypot(e.clientX - press.x, e.clientY - press.y) < 7) return;
    const now = press;
    requestAnimationFrame(() => {   // once the page's own handlers have marked what is held
      if (press !== now || now.moved) return;
      const held = now.target.closest?.('.held, .moving, .piece');
      if (!held) return;
      now.moved = true;
      if (held.closest('.map-flag')) { variant('peel-sticky-note'); return; }   // a flag on the About map: its tape peeled up
      now.voice = play(held.matches(THIN) || held.querySelector(':scope > .sticky, :scope > .sticky-text') ? 'soft' : 'drag');
    });
  }, true);
  const letGo = e => {
    if (!press || press.id !== e.pointerId) return;
    if (press.moved) { dropped = performance.now(); fade(press.voice); }
    press = null;
  };
  addEventListener('pointerup', letGo, true);
  addEventListener('pointercancel', letGo, true);

  // ---------- a tap ----------
  // Anything that can be pressed, unless the press lifted or laid down a sheet, or ended a drag.
  addEventListener('click', e => {
    const now = performance.now(), t = e.target;
    if (now - lifted < 120 || now - dropped < 300 || now - own < 400 || !(t instanceof Element)) return;   // own: a stamp, the scissors, the Back tag... have their own sound
    if (t.closest('.ice-window, .ice-camera, dialog.lake .camera')) return;   // water and shutter instead
    if (t.closest('.tag.back, .banned-stamp-tool, .vn-stamp-tool, .af-scissors, .vn-washi')) return;   // their own sounds instead (below)
    if (!t.closest('a, button, [role="button"], summary, label, input, select, .inspectable') && getComputedStyle(t).cursor !== 'pointer') return;
    play('click');
  });
  addEventListener('keydown', wake, true);

  // ---------- the tools' own sounds (assets/sounds/<name>.mp3) ----------
  //   highlighter   the marker stroke under a navigation label or a country in the list (hover-stroke.js)
  //   water-brush   the watercolour brush while the forest is being painted (paint-it-yourself/studio.js)
  //   pencil-short  the pencil scratching on the paper while America's drawing is drawn (america/illustration.js)
  //   photo-image   a print coming up as it develops (iceland/objects.js, aurora/lake-sheet.js)
  // They are only heard once the visitor has pressed or typed something, never queued up before that.
  const TOOLS = { highlighter: .45, 'water-brush': .4, 'pencil-short': .35, 'photo-image': .6 };
  const toolBase = new URL('../assets/sounds/', document.currentScript?.src || location.href).href;
  const toolData = {}, toolBuffers = {};
  const fetchTool = name => toolData[name] ??= fetch(toolBase + name + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
  addEventListener('load', () => setTimeout(() => Object.keys(TOOLS).forEach(fetchTool), 1600));
  const toolBuffer = name => toolBuffers[name] ??= fetchTool(name).then(d => d && ctx.decodeAudioData(d)).catch(() => null);
  // Once: the whole recording, a little higher or lower each time.
  function tool(name, { gain = TOOLS[name] ?? .5, rate = 1 } = {}) {
    if (!ctx || ctx.state !== 'running') return null;
    const g = ctx.createGain(); g.gain.value = gain; g.connect(ctx.destination);
    const voice = { gain: g, source: null, done: false };
    toolBuffer(name).then(buffer => {
      if (!buffer || voice.done) return;
      const s = voice.source = ctx.createBufferSource();
      s.buffer = buffer; s.playbackRate.value = rate * (.94 + Math.random() * .12);
      s.connect(g); s.start();
      s.onended = () => { voice.done = true; g.disconnect(); };
    });
    return voice;
  }
  // For as long as something goes on: hold(name, true) again and again (every frame will do); the
  // recording is played over and over, and dies away soon after it is no longer held.
  const holds = {};
  function hold(name, on) {
    const h = holds[name] ??= { until: 0, voice: null, timer: 0 };
    if (!on) { h.until = 0; return; }
    h.until = performance.now() + 350;
    if (h.timer) return;
    const again = () => {
      if (performance.now() > h.until) { fade(h.voice); h.voice = null; h.timer = 0; return; }
      if (!h.voice || h.voice.done) h.voice = tool(name);
      h.timer = setTimeout(again, 120);
    };
    again();
  }

  // ---------- sounds recorded three times (assets/sounds/<name>-01.mp3 to -03.mp3) ----------
  //   back-button       the Back tag in the corner of every country page
  //   peel-sticky-note  a flag on the About map peeled up off its tape to be moved
  //   scissor           the scissors cutting the diamonds out of Afghanistan's grille (afghanistan/tools.js)
  //   stamp-small       Vietnam's tile stamp printing (vietnam/stamp.js)
  //   washi-tape        Vietnam's roll of washi tape pulled out (vietnam/washi.js)
  //   stamp-big         America's BANNED stamp coming down (america/stamp.js)
  //   paper-sliding     America's pinned papers coming by on the wire as the page is scrolled (america/flight.js)
  // (Vietnam's tape on the kitchen tiles plays peel-tape-01 to -03 inside the sketch: vietnam/sketch.js.)
  // Each time one of the three is picked at random, never the one heard just before.
  const VARIANTS = { 'back-button': .6, 'peel-sticky-note': .6, scissor: .7, 'stamp-small': .7, 'washi-tape': .6, 'stamp-big': .8, 'paper-sliding': .35 };
  const variantData = {}, variantBuffers = {}, variantLast = {};
  let own = -1e9;   // when one of these was last played: the light tap is not played over it
  const fetchVariants = name => variantData[name] ??= [1, 2, 3].map(i =>
    fetch(`${toolBase}${name}-0${i}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
  addEventListener('load', () => setTimeout(() => Object.keys(VARIANTS).forEach(fetchVariants), 2000));
  // passive: not from a press (scrolling), so it is skipped until the visitor has pressed something
  function variant(name, { passive = false } = {}) {
    if (passive ? !ctx || ctx.state !== 'running' : (wake(), !ctx)) return;
    own = performance.now();
    const list = variantBuffers[name] ??= fetchVariants(name).map(p => p.then(d => d && ctx.decodeAudioData(d)).catch(() => null));
    const before = variantLast[name];
    let i = Math.floor(Math.random() * (before == null ? list.length : list.length - 1));
    if (before != null && i >= before) i++;
    variantLast[name] = i;
    const g = ctx.createGain(); g.gain.value = VARIANTS[name] ?? .6; g.connect(ctx.destination);
    list[i].then(buffer => {
      if (!buffer) return;
      const s = ctx.createBufferSource();
      s.buffer = buffer; s.connect(g); s.start();
      s.onended = () => g.disconnect();
    });
  }
  // The Back tag (publication.js, backTag): before the page's own handler takes the visitor away.
  addEventListener('click', e => { if (e.target instanceof Element && e.target.closest('.tag.back')) variant('back-button'); }, true);

  return { play, tool, hold, variant };
})();
