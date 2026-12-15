/* =========================================================================
   A SHEET THAT PLAYS  (Vietnam)

   A desk sheet with live: 'some/page.html' keeps its still picture on the desk, and
   pressing it opens that page's animation, as the lake sheet does (custom/aurora/lake-sheet.js).
   The page runs in its own frame, so its p5 sketch (global mode) stays apart from the
   site's other sketches. The frame is taken away on Back, so each press plays it from the start.
   It reuses the lake's look (.lake in style.css).

   liveSheet(sheet, asset) returns open() and remove().
   ========================================================================= */
function liveSheet(sheet, asset) {
  const title = asset.title || '', note = asset.which || '';
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio lake live';
  dialog.setAttribute('aria-label', title || 'Animation');
  dialog.innerHTML = `
    <div class="stage">
      <div class="easel"><div class="canvas"></div><i class="clip" aria-hidden="true"></i></div>
    </div>
    <div class="caption">
      <h2></h2>
      <p class="which"></p>
      <button class="close" data-stroke>Back</button>
    </div>`;
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('.which').textContent = note;
  const holder = dialog.querySelector('.canvas');
  document.body.append(dialog);
  let frame = null;
  function open() {
    dialog.showModal();
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = asset.live;
      frame.title = title || 'Animation';
      frame.allow = 'autoplay; fullscreen';
      frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
      holder.append(frame);
    }
  }
  function close() {
    dialog.close();
    frame?.remove(); frame = null;          // stop the sketch; the next press starts it again
    sheet.focus({ preventScroll: true });
  }
  dialog.querySelector('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  return { open, remove: () => { frame?.remove(); dialog.remove(); } };
}
