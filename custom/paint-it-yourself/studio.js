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
  frameBudget: 26        // milliseconds of painting per frame, as in the original
};

// The p5.js functions the forest calls, taken from the studio's instance.
const STUDIO_NAMES = ['random', 'randomGaussian', 'randomSeed', 'noise', 'noiseSeed', 'createGraphics', 'constrain',
  'floor', 'lerp', 'map', 'shuffle', 'color', 'red', 'green', 'blue'];
let studioSource = null;
function studioKit(p) {
  studioSource ??= Promise.all(STUDIO.files.map(name =>
    fetch('custom/paint-it-yourself/' + name + '.js').then(r => { if (!r.ok) throw new Error(name); return r.text(); })
  )).then(texts => texts.join('\n;\n'));
  return studioSource.then(source => new Function('p',
    'const {PI, HALF_PI, TWO_PI} = p;\n' +
    STUDIO_NAMES.map(n => `const ${n} = p.${n}.bind(p);`).join('\n') + '\n' +
    source + '\nreturn {Forest, Brush};')(p));
}

function paintStudio(sheet) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio';
  dialog.setAttribute('aria-label', 'Paint it yourself');
  dialog.innerHTML = `
    <div class="stage">
      <div class="easel"><div class="canvas"></div><i class="clip" aria-hidden="true"></i></div>
    </div>
    <div class="caption">
      <h2>Paint it yourself</h2>
      <p class="which" aria-live="polite"></p>
      <div class="tools">
        <button class="new" data-stroke>New</button>
        <button class="take" data-stroke>Take the piece</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  const find = s => dialog.querySelector(s);
  const holder = find('.canvas'), status = find('.which'), take = find('.take'), make = find('.new');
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
      studioKit(p).then(k => { kit = k; begin(freshSeed()); })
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
      seedNow = seed; status.textContent = 'Forest no. ' + seed;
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
        if (done) {
          painting = null;
          if (wanted) { wanted = false; setTimeout(save, 0); }   // Take the piece was pressed while it was painting
          if (!dialog.open) pin();                                // finished after the studio was closed
          wind?.start(forest.planes, place);                     // painted: now the wind may rise
          p.drawingContext.canvas.setAttribute('aria-label', `A painted forest, ${forest.scene.name}, in ${forest.scene.family} colours. Forest no. ${seedNow}.`);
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
      if (painting) { wanted = true; take.textContent = 'Finishing the forest'; return; }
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
            a.href = URL.createObjectURL(blob); a.download = `forest-${seed}.png`;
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
      fresh: () => begin(freshSeed()),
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
    await fade(holder, 1, 0, 220);          // the old forest fades, the new one is painted in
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
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'n' || e.key === 'N') fresh();
    if (e.key === 's' || e.key === 'S') sketch?.studio?.save();
  };
  return { open, remove: () => { wind?.stop(); sketch?.remove(); dialog.remove(); } };
}
