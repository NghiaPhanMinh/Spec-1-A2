/* main.js - paints a lake, shows it while it grows, new lake / save. */
let job = null, lake = null, seedNow = 0, clock = 0, say = () => {};
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const freshSeed = () => 1 + Math.floor(Math.random() * 999998);

function setup() {
  $('layout').innerHTML += Aurora.LAYOUTS.map(n => `<option>${n}</option>`).join('');
  const c = createCanvas(Aurora.W, Aurora.H); c.parent('stage'); pixelDensity(1);
  c.elt.setAttribute('role', 'img');
  document.fonts?.load('64px "Reenie Beanie"');            // the lines under the water are written in it
  const fromHash = parseInt(location.hash.slice(1));
  begin(fromHash > 0 ? fromHash : freshSeed());
}

function begin(seed) {
  if (lake) Aurora.remove(lake);
  seedNow = seed; lake = null; job = Aurora.paint(seed, $('layout').value);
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
  clear(); const st = Aurora.show(lake, drawingContext, clock);
  $('caption').classList.toggle('on', st.calm < .5);
}

function savePNG() { if (lake?.done) drawingContext.canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `aurora-${seedNow}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }); }

window.addEventListener('DOMContentLoaded', () => {
  $('bNew').onclick = () => begin(freshSeed());
  $('bSave').onclick = savePNG;
  $('layout').onchange = () => begin(seedNow);
  $('seed').onchange = e => { const v = parseInt(e.target.value); if (v > 0) begin(v); };
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'n' || e.key === 'N') begin(freshSeed());
    if (e.key === 's' || e.key === 'S') savePNG();
  });
});

// for testing: paint a seed to the end in one go
window.__paintNow = (seed, lay = '') => { $('layout').value = lay; begin(seed); while (job) { const r = job.next(); if (r.value) lake = r.value; if (r.done) job = null; } return lake.scene.name; };
