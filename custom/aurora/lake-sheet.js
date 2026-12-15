/* =========================================================================
   THE LAKE AT NIGHT  (Iceland)

   The fifth sheet on the Iceland desk opens the living aurora: custom/aurora/index.html,
   a dark lake seen from above with the aurora moving in it, painted with the same brush as
   the forest (custom/paint-it-yourself/brush.js). It runs in its own frame, so its p5 sketch
   (global mode) stays apart from the site's other sketches. It reuses the studio's look.

   lakeSheet(sheet) returns open() and remove().
   ========================================================================= */
function lakeSheet(sheet) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio lake';
  dialog.setAttribute('aria-label', 'The lake at night');
  dialog.innerHTML = `
    <div class="stage">
      <div class="easel"><div class="canvas"></div><i class="clip" aria-hidden="true"></i></div>
    </div>
    <div class="caption">
      <h2>The lake at night</h2>
      <p class="which lake-no" aria-live="polite"></p>
      <div class="tools">
        <button class="new" data-stroke>New</button>
        <button class="take" data-stroke>Take the piece</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  const holder = dialog.querySelector('.canvas');
  document.body.append(dialog);
  let frame = null;
  function open() {
    dialog.showModal();
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = 'custom/aurora/index.html?embed';
      frame.title = 'The aurora reflected in a lake at night';
      frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
      holder.append(frame);
    }
  }
  // the same tools as "Paint it yourself": a new lake, and take the piece (save it as a picture)
  const win = () => frame?.contentWindow, no = dialog.querySelector('.lake-no');
  const api = () => win()?.lakeApi, label = () => { const n = api()?.seed(); if (n) no.textContent = 'Lake no. ' + n; };
  dialog.querySelector('.new').onclick = () => { api()?.fresh(); label(); };
  dialog.querySelector('.take').onclick = () => api()?.save();
  setInterval(() => { if (dialog.open) label(); }, 1000);
  function close() { dialog.close(); sheet.focus({ preventScroll: true }); }
  dialog.querySelector('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  return { open, remove: () => dialog.remove() };
}
