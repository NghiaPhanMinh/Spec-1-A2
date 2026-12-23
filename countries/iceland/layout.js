// Iceland: the living lake (countries/iceland/aurora/) shows through a tear in the page, right under "The lake".
// It rests (painted once, nothing moves) until it or the camera beside it is pressed; then it opens large to be touched, and the
// camera takes the shot: the print develops there, and lies under the lake on the page with the two lakes saved before (countries/iceland/aurora/lake-sheet.js). The torn rim: countries/iceland/images/torn-window.webp,
// and TEAR below is the same edge, so the picture is cut exactly where the paper is torn.
const TEAR = 'polygon(0.00% 5.82%,1.12% 4.65%,2.25% 3.28%,3.37% 2.45%,4.49% 2.22%,5.62% 1.82%,6.74% 1.82%,7.87% 1.54%,8.99% 1.53%,10.11% 1.15%,11.24% 1.18%,12.36% 1.49%,13.48% 0.96%,14.61% 1.20%,15.73% 0.91%,16.85% 0.56%,17.98% 0.65%,19.10% 0.34%,20.22% 0.45%,21.35% 0.83%,22.47% 0.80%,23.60% 1.01%,24.72% 1.49%,25.84% 2.52%,26.97% 3.17%,28.09% 4.07%,29.21% 5.39%,30.34% 5.25%,31.46% 4.24%,32.58% 2.78%,33.71% 1.35%,34.83% 1.18%,35.96% 0.91%,37.08% 0.53%,38.20% -0.04%,39.33% 0.05%,40.45% 0.25%,41.57% 0.49%,42.70% 0.41%,43.82% 0.71%,44.94% 0.46%,46.07% 0.47%,47.19% 0.63%,48.31% 1.50%,49.44% 1.41%,50.56% 1.75%,51.69% 1.47%,52.81% 1.41%,53.93% 1.39%,55.06% 1.69%,56.18% 1.40%,57.30% 1.13%,58.43% 1.44%,59.55% 1.31%,60.67% 1.19%,61.80% 0.57%,62.92% 0.52%,64.04% 0.49%,65.17% 0.18%,66.29% -0.13%,67.42% 0.23%,68.54% 0.58%,69.66% 0.27%,70.79% -0.01%,71.91% -0.04%,73.03% -0.56%,74.16% -1.00%,75.28% -1.19%,76.40% -1.34%,77.53% -1.37%,78.65% -1.24%,79.78% -1.07%,80.90% -1.16%,82.02% -0.63%,83.15% -0.87%,84.27% -0.34%,85.39% -0.15%,86.52% -0.51%,87.64% -0.35%,88.76% 0.17%,89.89% 0.36%,91.01% 0.27%,92.13% -0.01%,93.26% 0.02%,94.38% 0.27%,95.51% 0.50%,96.63% 0.99%,97.75% 1.24%,98.88% 1.71%,99.64% 0.00%,99.40% 2.00%,99.60% 4.00%,100.33% 6.00%,100.40% 8.00%,100.02% 10.00%,100.22% 12.00%,100.10% 14.00%,99.44% 16.00%,98.98% 18.00%,99.14% 20.00%,99.10% 22.00%,99.42% 24.00%,99.16% 26.00%,99.09% 28.00%,99.39% 30.00%,99.70% 32.00%,99.90% 34.00%,99.96% 36.00%,99.93% 38.00%,100.13% 40.00%,100.71% 42.00%,100.73% 44.00%,100.94% 46.00%,100.99% 48.00%,101.12% 50.00%,100.93% 52.00%,100.87% 54.00%,100.58% 56.00%,100.10% 58.00%,99.11% 60.00%,97.95% 62.00%,98.35% 64.00%,99.86% 66.00%,100.39% 68.00%,100.17% 70.00%,100.53% 72.00%,100.32% 74.00%,100.09% 76.00%,100.29% 78.00%,100.35% 80.00%,100.40% 82.00%,99.98% 84.00%,100.28% 86.00%,100.35% 88.00%,100.58% 90.00%,100.71% 92.00%,100.65% 94.00%,100.39% 96.00%,100.02% 98.00%,100.00% 98.19%,98.88% 98.51%,97.75% 99.01%,96.63% 99.85%,95.51% 99.40%,94.38% 99.09%,93.26% 99.00%,92.13% 99.34%,91.01% 99.38%,89.89% 99.15%,88.76% 99.59%,87.64% 99.27%,86.52% 99.30%,85.39% 99.27%,84.27% 99.58%,83.15% 99.51%,82.02% 99.43%,80.90% 98.99%,79.78% 99.17%,78.65% 99.48%,77.53% 99.10%,76.40% 99.52%,75.28% 99.74%,74.16% 99.45%,73.03% 99.46%,71.91% 99.19%,70.79% 98.68%,69.66% 98.56%,68.54% 98.81%,67.42% 99.13%,66.29% 99.03%,65.17% 98.06%,64.04% 97.84%,62.92% 97.60%,61.80% 98.06%,60.67% 98.62%,59.55% 98.72%,58.43% 98.15%,57.30% 98.39%,56.18% 98.81%,55.06% 98.96%,53.93% 99.48%,52.81% 99.40%,51.69% 99.21%,50.56% 98.84%,49.44% 98.99%,48.31% 98.84%,47.19% 98.80%,46.07% 99.00%,44.94% 99.34%,43.82% 99.42%,42.70% 99.60%,41.57% 99.79%,40.45% 99.37%,39.33% 99.20%,38.20% 99.33%,37.08% 99.57%,35.96% 99.70%,34.83% 100.17%,33.71% 100.76%,32.58% 100.83%,31.46% 100.09%,30.34% 100.05%,29.21% 100.33%,28.09% 100.36%,26.97% 100.09%,25.84% 99.88%,24.72% 98.26%,23.60% 97.03%,22.47% 96.30%,21.35% 97.14%,20.22% 97.83%,19.10% 99.04%,17.98% 100.17%,16.85% 100.19%,15.73% 100.51%,14.61% 100.85%,13.48% 100.67%,12.36% 100.80%,11.24% 101.01%,10.11% 101.10%,8.99% 100.63%,7.87% 100.66%,6.74% 101.19%,5.62% 100.83%,4.49% 101.17%,3.37% 100.52%,2.25% 100.38%,1.12% 99.56%,0.39% 100.00%,0.25% 98.00%,0.21% 96.00%,-0.21% 94.00%,0.16% 92.00%,0.39% 90.00%,0.28% 88.00%,0.05% 86.00%,0.34% 84.00%,0.54% 82.00%,0.69% 80.00%,1.53% 78.00%,2.38% 76.00%,2.37% 74.00%,1.48% 72.00%,0.38% 70.00%,0.37% 68.00%,0.13% 66.00%,0.54% 64.00%,0.11% 62.00%,-0.11% 60.00%,-0.14% 58.00%,-0.26% 56.00%,-0.76% 54.00%,-0.51% 52.00%,-0.41% 50.00%,-0.44% 48.00%,-0.18% 46.00%,-0.11% 44.00%,0.05% 42.00%,-0.00% 40.00%,0.12% 38.00%,0.35% 36.00%,0.27% 34.00%,0.70% 32.00%,0.81% 30.00%,0.81% 28.00%,0.70% 26.00%,0.65% 24.00%,0.67% 22.00%,0.63% 20.00%,0.47% 18.00%,0.25% 16.00%,0.05% 14.00%,-0.26% 12.00%,-0.18% 10.00%,-0.20% 8.00%,-0.16% 6.00%,-0.09% 4.00%,0.14% 2.00%)';
function icelandLake(main, country) {
  const figure = document.createElement('figure');
  figure.className = 'ice-lake';
  // the camera is placed against the lake alone (.ice-scene), so it does not move as prints are added below (.ice-prints)
  figure.innerHTML = `
    <div class="ice-scene"><button class="ice-window" type="button" aria-label="Open the lake at night: touch the aurora to move the light">
      <span class="ice-water"><iframe src="countries/iceland/aurora/index.html?embed&still&v=11" loading="lazy" tabindex="-1" aria-hidden="true"
        title="The aurora reflected in a lake at night"></iframe><span class="ice-blank"></span></span>
      <img class="ice-rim" src="countries/iceland/images/torn-window.webp" alt="">
    </button>
    <button class="ice-camera" type="button" aria-label="Open the lake at night to take a shot of it">${camera('instant')}<span class="ice-cam-note">click to take a shot</span></button></div>
    <div class="ice-prints"></div>`;
  figure.querySelector('.ice-water').style.clipPath = TEAR;
  main.insertBefore(figure, main.querySelector('.desk'));
  const prints = figure.querySelector('.ice-prints');
  // the prints' frames: white or a soft pastel, picked at random; two in a row never alike
  const TINTS = ['#FBF8F1', '#F0D9D6', '#DCE2CD', '#E2D5E0', '#F3E7C4'];
  let tint = '';
  const nextTint = () => (tint = TINTS.filter(t => t !== tint)[Math.floor(Math.random() * (TINTS.length - 1))]);
  // the writing on a print: one of the page's accent colours, also never the same twice running
  const INKS = ['#823730', '#734358', '#505B3F', '#472C23'];
  let ink = '';
  const nextInk = () => (ink = INKS.filter(c => c !== ink)[Math.floor(Math.random() * (INKS.length - 1))]);
  // two blank prints wait under the tear; the first shot takes them away
  [0, 1].forEach(n => {
    const blank = document.createElement('figure');
    blank.className = 'ice-shot blank';
    blank.setAttribute('aria-hidden', 'true');
    blank.innerHTML = '<span></span><figcaption>your shot</figcaption>';
    blank.style.setProperty('--r', [-4, 3][n] + 'deg');
    blank.style.setProperty('--frame', nextTint());
    blank.style.setProperty('--ink', nextInk());
    prints.append(blank);
  });
  const button = figure.querySelector('.ice-window'), cam = figure.querySelector('.ice-camera');
  // the shots taken in the opened lake: instant prints under the lake, the newest four
  const shots = [], viewer = shotViewer(), MAX = 4;
  function addShot(picture, seed) {
    const print = document.createElement('figure'), day = dayTaken();
    print.className = 'ice-shot new';
    print.style.setProperty('--r', (Math.random() * 8 - 4).toFixed(1) + 'deg');
    print.style.setProperty('--frame', nextTint());
    print.style.setProperty('--ink', nextInk());
    print.tabIndex = 0; print.setAttribute('role', 'button'); print.setAttribute('aria-label', 'Your shot of lake no. ' + seed + ': open it');
    print.innerHTML = `<img draggable="false" src="${picture}" alt="The aurora in lake no. ${seed}, as you left it"><figcaption><b>${day}</b>lake no. ${seed}</figcaption>`;
    // a paper like the others: dragged about, or pressed to open it large (loose() in publication.js)
    if (typeof loose === 'function') loose(print);
    let from = null, moved = false;
    print.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; moved = false; });
    print.addEventListener('pointermove', e => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 5) moved = true; });
    print.addEventListener('pointerup', () => { if (from && !moved) viewer.open(picture, seed, print, day); from = null; });
    print.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viewer.open(picture, seed, print, day); } });
    figure.querySelector('.ice-blank').innerHTML = `<img src="${picture}" alt="Your latest shot: lake no. ${seed}">`;
    // the row centres itself afresh with every print; one that was dragged away stays where it was put
    const put = shots.filter(el => /[1-9]/.test(el.style.translate)).map(el => [el, el.offsetLeft, el.offsetTop]);
    figure.querySelectorAll('.ice-shot.blank').forEach(el => el.remove());
    shots.push(print);
    if (shots.length > MAX) shots.shift().remove();
    prints.append(print);
    for (const [el, x, y] of put) {
      if (!el.isConnected) continue;
      const dx = x - el.offsetLeft, dy = y - el.offsetTop;
      el.style.left = (parseFloat(el.style.left) || 0) + dx + 'px';
      el.style.top = (parseFloat(el.style.top) || 0) + dy + 'px';
    }
  }
  const lake = lakeSheet(button, { onShot: addShot });
  // open the same lake that shows through the tear (countries/iceland/aurora/main.js: lakeApi.seed, begin)
  const open = () => {
    lake.open();
    const seed = figure.querySelector('iframe').contentWindow?.lakeApi?.seed();
    const big = document.querySelector('dialog.lake iframe');
    if (!seed || !big) return;
    const paint = () => { const w = big.contentWindow; if (w?.lakeApi?.seed() !== seed) w?.begin?.(seed); };
    if (big.contentWindow?.lakeApi) paint(); else big.addEventListener('load', () => setTimeout(paint, 300), { once: true });
  };
  button.onclick = open; cam.onclick = open;
  // the pencil arrow from the label to the camera, as inside the lake (pencilArrows)
  const lead = document.createElement('canvas'), note = cam.querySelector('.ice-cam-note');
  lead.className = 'shot-lead'; lead.setAttribute('aria-hidden', 'true'); cam.append(lead);
  const leadWatch = new ResizeObserver(() => requestAnimationFrame(() => {
    if (!cam.offsetWidth || typeof pencilArrows !== 'function') return;
    const x0 = note.offsetLeft - 2, y0 = note.offsetTop + note.offsetHeight / 2 + note.offsetWidth * .11;   // the low end of the tilted label
    const x1 = cam.offsetWidth * .02, y1 = cam.offsetHeight * .46;
    const pad = 30, l = Math.min(x0, x1) - pad, t = Math.min(y0, y1) - pad, w = Math.abs(x1 - x0) + 2 * pad, h = Math.abs(y1 - y0) + 2 * pad;
    Object.assign(lead.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
    pencilArrows(lead, [{ from: [x0 - l, y0 - t], to: [x1 - l, y1 - t], bow: .34 }], w, h);
  }));
  leadWatch.observe(cam); leadWatch.observe(note);
  // the desk's papers lie on spots in the words above, and the desk itself comes after the lake: whenever either changes
  // height (a font, the banner, a new print), lay the papers again
  const desk = main.querySelector('.desk');
  const settle = new ResizeObserver(() => requestAnimationFrame(() => desk?.dispatchEvent(new Event('resettle'))));
  [main.querySelector('.copy'), figure].forEach(el => el && settle.observe(el));
  const sheet2025 = main.querySelector('.copy .spot.for-2')?.closest('.leaf');   // countries/iceland/banner.js
  const closeBanner = sheet2025 && typeof icelandBanner === 'function' ? icelandBanner(sheet2025) : null;
  const closeCard = typeof icelandPostcard === 'function' ? icelandPostcard(main, figure) : null;
  return () => { settle.disconnect(); closeCard?.(); closeBanner?.(); lake.remove(); viewer.remove(); figure.remove(); };
}

// A shot opened large, in the same viewer as the other papers: the print, its number, Back.
function shotViewer() {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer ice-shot-view';
  dialog.setAttribute('aria-label', 'Your shot of the lake');
  dialog.innerHTML = `<div class="stage"></div>
    <div class="caption"><h2>Your shot</h2><p class="which"></p>
      <p>The lake as you left it: with the light where your hand left it.</p>
      <button class="close" data-stroke>Back</button></div>`;
  document.body.append(dialog);
  let from = null;
  const close = () => { dialog.close(); from?.focus({ preventScroll: true }); };
  dialog.querySelector('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  return {
    open(picture, seed, el, day) {
      from = el;
      dialog.querySelector('.stage').innerHTML = `<figure class="ice-shot"><img src="${picture}" alt="The aurora in lake no. ${seed}"><figcaption><b>${day}</b>lake no. ${seed}</figcaption></figure>`;
      dialog.querySelector('.which').textContent = 'Lake no. ' + seed + ', ' + day.replaceAll(' . ', '.');
      dialog.showModal();
    },
    remove: () => dialog.remove()
  };
}
