/* =========================================================================
   DOCUMENT VIEWER  (country pages)

   Opens one of the loose sheets large, over the blurred page, with its
   caption on the right. Images and captions come from `documents` in
   publication.js. It fades in and out; nothing flies or zooms.

   documentViewer(country, assets, sheets) returns open(index) and remove().
   sheets are the buttons on the desk. The look is in style.css.
   ========================================================================= */
function documentViewer(country, assets, sheets) {
  // A pencil arrow: two loose passes of a shaft and a head, roughened and grained by the filter.
  const arrow = `<svg viewBox="0 0 64 40" aria-hidden="true">
      <g filter="url(#pencil)">
        <path d="M5 21C17 19.5 31 21.5 54 19.6M39 8.5C44 12 49 16 55 19.8C49 23.5 44 27.5 38.5 32.5"/>
        <path d="M7 22.2C21 20.4 35 22.6 53 20.5M40.5 10C45 13.5 50 17 54 20.4C48.5 24 43.5 28 40 31" opacity=".55"/>
      </g></svg>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', country + ' documents');
  dialog.innerHTML = `
    <svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="pencil" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="wave"/>
      <feDisplacementMap in="SourceGraphic" in2="wave" scale="2.2" result="line"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="9" result="tooth"/>
      <feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="grain"/>
      <feComposite in="line" in2="grain" operator="in"/>
    </filter></svg>
    <div class="stage">
      <div class="exhibit"></div>
      <button class="turn previous" aria-label="Previous document">${arrow}</button>
      <button class="turn next" aria-label="Next document">${arrow}</button>
    </div>
    <div class="caption" aria-live="polite">
      <h2></h2>
      <p class="which"></p>
      <p class="words"></p>
      <button class="close" data-stroke>Back</button>
    </div>`;
  const find = s => dialog.querySelector(s);
  const exhibit = find('.exhibit'), still = matchMedia('(prefers-reduced-motion: reduce)');
  find('h2').textContent = country;
  document.body.append(dialog);
  let current = 0, busy = false;

  // Fades one element (or the dialog and its blurred backdrop) between two opacities.
  function fade(el, from, to, duration, pseudoElement) {
    if (still.matches) return Promise.resolve();
    const run = el.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease-in-out', fill: 'forwards', pseudoElement });
    return Promise.race([run.finished.catch(() => {}), new Promise(done => setTimeout(done, duration + 80))]);
  }
  const both = (from, to, duration) => Promise.all([fade(dialog, from, to, duration), fade(dialog, from, to, duration, '::backdrop')]);
  function show(index) {
    current = (index + assets.length) % assets.length;
    const { width, height, image, caption } = assets[current];
    exhibit.style.setProperty('--tone', getComputedStyle(sheets[current]).getPropertyValue('--tone'));
    exhibit.style.aspectRatio = width + '/' + height;
    exhibit.style.width = Math.min(82, 88 / 1.45 * width / height) + '%';   // of the stage, which is 1.45 wide to 1 high
    exhibit.replaceChildren(clip());
    if (image) {
      const img = new Image();
      img.src = image;
      img.alt = caption;
      exhibit.prepend(img);
    }
    find('.which').textContent = `Document ${current + 1} of ${assets.length}`;
    find('.words').textContent = caption;
  }
  // Next and previous: the sheet and its caption fade out, the other fades in.
  async function turn(step) {
    if (busy) return;
    busy = true;
    const parts = [exhibit, find('.which'), find('.words')];
    await Promise.all(parts.map(el => fade(el, 1, 0, 160)));
    show(current + step);
    await Promise.all(parts.map(el => fade(el, 0, 1, 240)));
    parts.forEach(el => el.getAnimations().forEach(a => a.cancel()));
    busy = false;
  }
  async function open(index) {
    show(index);
    dialog.showModal();
    await both(0, 1, 280);
  }
  async function close() {
    if (busy) return;
    busy = true;
    await both(1, 0, 220);
    dialog.close();
    dialog.getAnimations({ subtree: true }).forEach(a => a.cancel());
    busy = false;
    sheets[current].focus({ preventScroll: true });
  }
  find('.previous').onclick = () => turn(-1);
  find('.next').onclick = () => turn(1);
  find('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };               // Escape
  dialog.onclick = e => { if (e.target === dialog) close(); };           // beside the sheet
  dialog.onkeydown = e => {
    if (e.key === 'ArrowLeft') turn(-1);
    if (e.key === 'ArrowRight') turn(1);
  };
  return { open, remove: () => dialog.remove() };
}