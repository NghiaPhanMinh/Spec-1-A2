/* =========================================================================
   A SHEET THAT PLAYS  (Vietnam)

   A desk sheet with live: 'some/page.html' keeps its still picture on the desk, and
   pressing it opens that page's animation, as the lake sheet does (custom/aurora/lake-sheet.js).
   The page runs in its own frame, so its p5 sketch (global mode) stays apart from the
   site's other sketches. With asset.keep, Back only pauses it: the sheet on the desk then shows
   where it had got to (as "Paint it yourself" shows the forest last painted), and the next press
   goes on from there. Without it, the frame is taken away on Back, so each press plays it from the start.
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
      <p class="which" aria-live="polite"></p>
      <div class="tools" hidden>
        <button class="new" data-stroke>New</button>
        <button class="take" data-stroke>Take the piece</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('.which').textContent = note;
  const holder = dialog.querySelector('.canvas');
  document.body.append(dialog);
  let frame = null;
  const run = code => { try { return frame?.contentWindow?.eval(code); } catch { return undefined; } };
  function open() {
    dialog.showModal();
    if (frame) run('loop(); try { getAudioContext().resume() } catch (e) {}');   // kept: it goes on where it was left
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = asset.live;
      frame.title = title || 'Animation';
      frame.allow = 'autoplay; fullscreen';
      frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
      holder.append(frame);
    }
  }
  // the sheet on the desk shows the piece as it was left
  function pin() {
    const canvas = frame?.contentDocument?.querySelector('canvas');
    if (!canvas) return;
    let shot;
    try { shot = canvas.toDataURL('image/jpeg', .86); } catch { return; }
    let img = sheet.querySelector('img.painted');
    if (!img) {
      img = new Image();
      img.className = 'painted'; img.alt = ''; img.draggable = false;
      sheet.prepend(img);
      sheet.classList.add('has-painting');
    }
    img.src = shot;
  }
  function close() {
    dialog.close();
    if (asset.keep && frame) { pin(); run('noLoop(); try { getAudioContext().suspend() } catch (e) {}'); }   // paused, not lost
    else { frame?.remove(); frame = null; }   // stop the sketch; the next press starts it again
    sheet.focus({ preventScroll: true });
  }
  // asset.number (e.g. 'Floor no.'): the same tools as "Paint it yourself" and the lake: a new piece, and
  // take the piece (save it as a picture). The page's sketch must have GEN_SEED and generate() (vietnam/).
  // asset.tools: the same, without the number.
  if (asset.number || asset.tools) {
    const tools = dialog.querySelector('.tools'), which = dialog.querySelector('.which');
    tools.hidden = false;
    const label = () => { const n = run('GEN_SEED'); if (n && asset.number) which.textContent = asset.number + ' ' + n; };
    dialog.querySelector('.new').onclick = () => { run('generate()'); label(); };
    dialog.querySelector('.take').onclick = () => {
      const canvas = frame?.contentDocument?.querySelector('canvas');
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = ((asset.number || asset.title || 'piece').replace(/\W+/g, '-').replace(/-$/, '') + '-' + (run('GEN_SEED') || 'piece')).toLowerCase() + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    setInterval(() => { if (dialog.open) label(); }, 1000);
  }
  dialog.querySelector('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  return { open, remove: () => { frame?.remove(); dialog.remove(); } };
}
