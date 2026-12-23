/* =========================================================================
   DOCUMENT VIEWER  (country pages)

   Opens one of the loose sheets large, over the blurred page, with its
   caption on the right. Images and captions come from `documents` in
   publication.js. It fades in and out; the arrows change the sheet at once.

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
  let current = 0, busy = false, fit = null;
  new ResizeObserver(() => fit?.()).observe(exhibit);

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
    find('.which').textContent = `Document ${current + 1} of ${assets.length}`;
    if (typeof afghanPlaces !== 'undefined') afghanPlaces.clear(dialog);
    if (typeof foldedPapers !== 'undefined') foldedPapers.clear(exhibit);
    if (typeof iceland !== 'undefined') iceland.reset(dialog);
    if (assets[current].ice) { iceland.show(dialog, assets[current]); return; }   // countries/iceland/objects.js
    if(assets[current].art) {
      america.show(dialog,assets[current],id=>show(assets.findIndex(a=>a.art===id)));
      return;
    }
    if (dialog.classList.contains('usa-view')) {
      dialog.classList.remove('usa-view');
      delete dialog.dataset.kind;
      exhibit.classList.remove('us-art');
      find('.caption').classList.remove('us-art');
      find('.more')?.remove();
    }
    exhibit.classList.remove('folded-law', 'opened', 'piece-view', 'own-view');
    exhibit.ondblclick = null;
    find('.sources')?.remove();
    fit = null;
    if (assets[current].view) {              // a piece that builds its own large view and answers its own clicks
      exhibit.removeAttribute('style');
      exhibit.replaceChildren();
      exhibit.classList.add('own-view');
      const { ratio = 1.5, width = 70 } = assets[current].view(exhibit) || {};
      exhibit.style.aspectRatio = ratio;
      exhibit.style.width = Math.min(width, 88 / 1.45 * ratio) + '%';
      find('.words').textContent = caption;
      if (assets[current].sources) {
        const list = document.createElement('p');
        list.className = 'sources';
        list.innerHTML = assets[current].sources.map(([href, name]) => `<a href="${href}" target="_blank" rel="noopener">${name} ↗</a>`).join(' ');
        find('.close').before(list);
      }
      return;
    }
    if (assets[current].law) {               // an A4 page folded in thirds, which unfolds as the Texas statute does
      const { page, face, sources } = assets[current].law;
      const sheet = `<div class="law-a4">${page}</div>`;
      exhibit.removeAttribute('style');
      exhibit.classList.add('folded-law');
      exhibit.innerHTML = `<div class="fold"><div class="hinges"><div class="center">${sheet}</div>` +
        `<div class="panel first" aria-hidden="true">${sheet}</div><div class="panel last" aria-hidden="true">${sheet}</div>` +
        `<div class="lid" aria-hidden="true"><div class="law-cover">${face}</div></div></div></div>`;
      find('.words').textContent = caption;
      const list = document.createElement('p');
      list.className = 'sources';
      list.innerHTML = sources.map(([href, name]) => `<a href="${href}" target="_blank" rel="noopener">${name} ↗</a>`).join(' ');
      find('.close').before(list);
      requestAnimationFrame(() => { void exhibit.offsetWidth; exhibit.classList.add('opened'); });
      return;
    }
    if (assets[current].inspect) {           // a loose piece or a note: a copy of it, larger
      const source = assets[current].inspect === true ? sheets[current] : assets[current].inspect;
      const w = source.offsetWidth, h = source.offsetHeight, copy = source.cloneNode(true);
      copy.classList.remove('held');
      copy.querySelectorAll('.tape').forEach(strip=>strip.remove());
      copy.removeAttribute('tabindex');
      copy.style.cssText = `position:relative;inset:auto;margin:0;translate:none;rotate:none;transform:none;width:${w}px;height:${h}px;max-width:none;z-index:auto;filter:none;pointer-events:none`;
      exhibit.removeAttribute('style');
      exhibit.classList.add('piece-view');
      exhibit.style.aspectRatio = w + '/' + h;
      exhibit.style.width = Math.min(70, 88 / 1.45 * w / h) + '%';
      if (typeof foldedPapers !== 'undefined') foldedPapers.copy(source, copy);   // folded as it is on the page: countries/afghanistan/folds.js
      exhibit.replaceChildren(copy);
      fit = () => { if (exhibit.clientWidth) copy.style.zoom = exhibit.clientWidth / w; };   // the copy keeps its own layout, only larger
      fit();
      find('.words').textContent = caption;
      if (assets[current].turn) iceland.turn(dialog, copy);   // the quote has a back: countries/iceland/objects.js
      if (assets[current].look) {            // a piece to be held up to the eye: the grille (countries/afghanistan/tools.js)
        const hint = document.createElement('span');
        hint.className = 'look-hint';
        hint.textContent = 'Double click to look through it.';
        find('.words').append(document.createElement('br'), hint);
        const look = assets[current].look;
        exhibit.ondblclick = async () => { await close(); look(); };
      }
      return;
    }
    exhibit.style.setProperty('--tone', getComputedStyle(sheets[current]).getPropertyValue('--tone'));
    exhibit.style.aspectRatio = width + '/' + height;
    exhibit.style.width = Math.min(82, 88 / 1.45 * width / height) + '%';   // of the stage, which is 1.45 wide to 1 high
    const framed = assets[current].framed;
    exhibit.style.background = framed ? 'none' : '';    // a framed picture brings its own paper and shadow
    exhibit.style.padding = framed ? '0' : '';
    exhibit.style.boxShadow = framed ? 'none' : '';
    exhibit.replaceChildren();
    if (assets[current].canvas) {              // a picture drawn on the page: copied as it is now
      const from = assets[current].canvas, copy = document.createElement('canvas');
      copy.width = from.width; copy.height = from.height;
      copy.getContext('2d').drawImage(from, 0, 0);
      copy.style.cssText = 'display:block;width:100%;height:100%';
      copy.setAttribute('role', 'img');
      copy.setAttribute('aria-label', from.getAttribute('aria-label') || '');
      exhibit.prepend(copy);
    } else if (image) {
      const img = new Image();
      img.src = image;
      img.alt = assets[current].alt || caption;
      exhibit.prepend(img);
    }
    find('.words').textContent = caption;
    if (assets[current].place) {             // a painting with its own story and notes: countries/afghanistan/places.js
      const notes = afghanPlaces.show(dialog, assets[current].place), folds = foldedPapers.view(sheets[current], exhibit);
      fit = () => { notes(); folds(); };
      fit();
    }
  }
  // Next and previous: the other sheet is shown at once, without a fade.
  function turn(step) {
    if (!busy) show(current + step);
  }  async function open(index) {
    show(index);
    pressedOutside = false;
    dialog.showModal();
    dialog.scrollTop = 0;                    // a long page starts at its top, wherever focus landed
    fit?.();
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
  // A touch that opens a document on pointerup can send its click to the new backdrop.
  let pressedOutside = false;
  dialog.onpointerdown = e => { pressedOutside = e.target === dialog; };
  dialog.onpointercancel = () => { pressedOutside = false; };
  dialog.onclick = e => {
    if (pressedOutside && e.target === dialog) close();
    pressedOutside = false;
  };
  dialog.onkeydown = e => {
    if (e.key === 'ArrowLeft') turn(-1);
    if (e.key === 'ArrowRight') turn(1);
  };
  return { open, remove: () => dialog.remove() };
}
