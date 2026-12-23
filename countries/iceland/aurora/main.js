/* main.js - paints a lake, shows it while it grows, new lake / save. */
let job = null, lake = null, seedNow = 0, clock = 0, say = () => {}, aim = { x: 0, y: 0 };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ?still: on the Iceland page the lake through the tear is painted once and then rests (it moves only when opened large)
const rests = location.search.includes('still');
const $ = id => document.getElementById(id);
// the water is heard only in the lake opened on the Iceland page (countries/iceland/sound.js, in the page around this frame)
const sounds = () => { try { return window.icelandSound || window.parent.icelandSound; } catch { return window.icelandSound; } };
// water under the hand splashes, grass and shrubs rustle; the trodden path keeps quiet
function touchSound(x, y) {
  if (rests) return;
  if (!lake.land(x, y)) return sounds()?.ripple();
  const w = lake.scene.walk, d = w ? (y - w.cy) * w.sy - Math.sin(x * .0021 + w.ph0) * w.bow0 : 1e9;
  if (!w || d > w.hi) sounds()?.rustle();
}
const freshSeed = () => 1 + Math.floor(Math.random() * 999998);

function setup() {
  $('layout').innerHTML += Aurora.LAYOUTS.map(n => `<option>${n}</option>`).join('');
  const c = createCanvas(Aurora.W, Aurora.H); c.parent('stage'); pixelDensity(1);
  if (matchMedia('(pointer: coarse)').matches) frameRate(30);   // phones: half the frames, and the light moves slowly anyway
  c.elt.setAttribute('role', 'img');
  document.fonts?.load('64px "Reenie Beanie"');            // the lines under the water are written in it
  const fromHash = parseInt(location.hash.slice(1));
  begin(fromHash > 0 ? fromHash : freshSeed());
}

function begin(seed) {
  if (lake) Aurora.remove(lake);
  seedNow = seed; lake = null; job = Aurora.paint(seed, $('layout').value);
  if (rests) loop();   // a resting lake has stopped its draw loop: wake it to paint the new one
  $('seed').value = seed; history.replaceState(null, '', '#' + seed);
  $('status').textContent = 'painting…';
}

function draw() {
  if (job) {
    const t = performance.now();
    let r;
    do { r = job.next(); if (r.value) lake = r.value; } while (!r.done && performance.now() - t < 26);
    if (r.done) {
      job = null;
      $('status').textContent = `lake no. ${seedNow} · ${lake.scene.layout} · ${lake.scene.name}`;
      drawingContext.canvas.setAttribute('aria-label', `A dark lake seen from above with the aurora reflected in it, ${lake.scene.name}, painted in watercolour on an old postcard. Lake no. ${seedNow}.`);
    }
  }
  if (!lake) return;
  if (!still || !lake.done) clock += Math.min(deltaTime, 100) / 1000;
  if (!still) { lake.look ||= { x: 0, y: 0 }; lake.look.x += (aim.x - lake.look.x) * .06; lake.look.y += (aim.y - lake.look.y) * .06; }
  clear(); const st = Aurora.show(lake, drawingContext, clock);
  if (!rests && lake.done && !still) sounds()?.wind(Aurora.gust(Aurora.W / 2, clock), Aurora.gust(Aurora.W * .1, clock) - Aurora.gust(Aurora.W * .9, clock));
  $('caption').classList.toggle('on', st.calm < .5);
  if (rests && lake.done) noLoop();
}

function savePNG() { if (lake?.done) drawingContext.canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `aurora-${seedNow}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }); }

window.addEventListener('DOMContentLoaded', () => {
  $('bNew').onclick = () => begin(freshSeed());
  $('bSave').onclick = savePNG;
  $('layout').onchange = () => begin(seedNow);
  // touch or drag: a ring spreads on the water, the grass lies down and rustles, the curtain follows the hand
  let down = false, last = 0, gone = 0, px = 0, py = 0, hx = 0, hy = 0;
  const at = e => { const r = $('stage').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * Aurora.W, (e.clientY - r.top) / r.height * Aurora.H]; };
  $('stage').addEventListener('pointerdown', e => {
    if (!lake?.done) return; down = true; const [x, y] = at(e);
    Aurora.touch(lake, x, y, clock); Aurora.brush(lake, x, y, 0, 0, clock, true); px = x; py = y;
    gone = 0; touchSound(x, y);
    $('stage').setPointerCapture?.(e.pointerId);
  });
  $('stage').addEventListener('pointermove', e => {
    if (!down || !lake?.done) return; const [x, y] = at(e);
    gone += Math.hypot(x - px, y - py); if (gone > 90) { gone = 0; touchSound(x, y); }   // a splash as the hand travels, none while it rests
    Aurora.brush(lake, x, y, x - px, y - py, clock);                // the grass on the bank lies down under the hand
    Aurora.pull(lake, x, y, x - px, y - py, clock); px = x; py = y;   // the curtain follows the hand
    if (clock - last > .15) { last = clock; Aurora.touch(lake, x, y, clock, true); }
  });
  addEventListener('pointerup', () => { down = false; });
  // looking around with the mouse, as in the forest studio (not for touch, and not while dragging)
  $('stage').addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || down) return;
    const r = $('stage').getBoundingClientRect(); aim = { x: (e.clientX - r.left) / r.width * 2 - 1, y: (e.clientY - r.top) / r.height * 2 - 1 };
    if (lake?.done) { const [x, y] = at(e); Aurora.brush(lake, x, y, x - hx, y - hy, clock); hx = x; hy = y; }   // a mouse passing over the bank parts the grass too
  });
  $('stage').addEventListener('pointerleave', () => { aim = { x: 0, y: 0 }; });
  $('seed').onchange = e => { const v = parseInt(e.target.value); if (v > 0) begin(v); };
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'n' || e.key === 'N') begin(freshSeed());
    if (e.key === 's' || e.key === 'S') savePNG();
  });
});

// for testing: paint a seed to the end in one go
window.__paintNow = (seed, lay = '') => { $('layout').value = lay; begin(seed); while (job) { const r = job.next(); if (r.value) lake = r.value; if (r.done) job = null; } return lake.scene.name; };

// for the Iceland desk (countries/iceland/aurora/lake-sheet.js), which shows this page in a frame and keeps the buttons beside it
// shot(): the lake as it is this moment (the touched light too), as a smaller picture for a print on the page
function shot() {
  if (!lake?.done) return null;
  const o = document.createElement('canvas'); o.width = 960; o.height = 540;
  o.getContext('2d').drawImage(drawingContext.canvas, 0, 0, 960, 540);
  return o.toDataURL('image/jpeg', .86);
}
window.lakeApi = { fresh: () => begin(freshSeed()), save: savePNG, seed: () => seedNow, shot };
