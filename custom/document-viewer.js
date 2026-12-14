/* =========================================================================
   DOCUMENT VIEWER  (country pages)

   Opens one of the loose sheets large, in an open dossier, with its caption
   on the right. Images and captions come from `documents` in publication.js.

   documentViewer(country, assets, sheets, scraps) returns open(index) and
   remove(). sheets are the buttons on the desk; the dossier grows out of the
   one that was clicked and goes back to it. The look is in style.css.
   ========================================================================= */
function documentViewer(country, assets, sheets, scraps) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', country + ' documents');
  dialog.innerHTML = `
    <div class="stage">
      <div class="dossier">
        <div class="page"></div><div class="page"></div>
        <div class="exhibit"></div>
      </div>
      <button class="turn previous" aria-label="Previous document"><svg viewBox="0 0 30 60" aria-hidden="true"><path d="M27 3 4 29 26 57 24 30Z"/></svg></button>
      <button class="turn next" aria-label="Next document"><svg viewBox="0 0 30 60" aria-hidden="true"><path d="M3 3 26 29 4 57 6 30Z"/></svg></button>
    </div>
    <div class="caption" aria-live="polite">
      <h2></h2>
      <p class="which"></p>
      <p class="words"></p>
      <button class="close" data-stroke>Back</button>
    </div>`;
  const find = s => dialog.querySelector(s);
  const stage = find('.stage'), exhibit = find('.exhibit');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  find('h2').textContent = country;
  find('.page:nth-child(2)').append(...scraps.slice(0, 2));
  document.body.append(dialog);
  let current = 0, closing = false;

  function show(index) {
    current = (index + assets.length) % assets.length;
    const { width, height, image, caption } = assets[current];
    exhibit.style.setProperty('--tone', getComputedStyle(sheets[current]).getPropertyValue('--tone'));
    exhibit.style.aspectRatio = width + '/' + height;
    exhibit.style.width = Math.min(70, 76 / 1.45 * width / height) + '%';   // of the dossier, which is 1.45 wide to 1 high
    exhibit.replaceChildren();
    if (image) {
      const img = new Image();
      img.src = image;
      img.alt = caption;
      exhibit.append(img);
    }
    find('.which').textContent = `Document ${current + 1} of ${assets.length}`;
    find('.words').textContent = caption;
  }
  // Between the sheet on the desk and the middle of the screen.
  function travel(direction) {
    if (still.matches) return Promise.resolve();
    const from = sheets[current].getBoundingClientRect(), to = stage.getBoundingClientRect();
    const x = from.x + from.width / 2 - to.x - to.width / 2, y = from.y + from.height / 2 - to.y - to.height / 2;
    const timing = { duration: direction === 'normal' ? 620 : 380, easing: 'cubic-bezier(.24,.68,.21,1)', direction, fill: 'both' };
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    find('.caption').animate(fade, timing);
    dialog.animate(fade, { ...timing, pseudoElement: '::backdrop' });
    return stage.animate([
      { transform: `translate(${x}px,${y}px) scale(${from.width / to.width})`, opacity: 0 },
      { opacity: 1, offset: .35 },
      { transform: 'none', opacity: 1 }
    ], timing).finished.catch(() => {});
  }
  function open(index) {
    show(index);
    dialog.showModal();
    travel('normal');
  }
  async function close() {
    if (closing) return;
    closing = true;
    await Promise.race([travel('reverse'), new Promise(done => setTimeout(done, 450))]);
    closing = false;
    dialog.close();
    sheets[current].focus({ preventScroll: true });
  }
  find('.previous').onclick = () => show(current - 1);
  find('.next').onclick = () => show(current + 1);
  find('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };               // Escape
  dialog.onclick = e => { if (e.target === dialog) close(); };           // beside the dossier
  dialog.onkeydown = e => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  };
  return { open, remove: () => dialog.remove() };
}