/* Transfer adhesive once, before the first drag changes the paper's transform. */
function leaveTape(piece) {
  const strips = piece.querySelectorAll('.tape');
  if (!strips.length) return;
  const backing = piece.closest('.map-sheet, main') || document.body;
  const base = backing.getBoundingClientRect();
  for (const strip of strips) {
    const rect = strip.getBoundingClientRect();
    if (!rect.width) continue;
    let angle = 0;
    for (let node = strip; node && node !== backing; node = node.parentElement) {
      const css = getComputedStyle(node);
      angle += parseFloat(css.rotate) || 0;
      const matrix = new DOMMatrix(css.transform === 'none' ? undefined : css.transform);
      angle += Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    }
    const width = strip.offsetWidth, height = strip.offsetHeight;
    const background = getComputedStyle(strip).background;
    Object.assign(strip.style, {
      left: (rect.left + rect.width/2 - base.left) / base.width * 100 + '%',
      top: (rect.top + rect.height/2 - base.top) / base.height * 100 + '%',
      width: width / base.width * 100 + '%', height:'auto', aspectRatio:width+'/'+height,
      rotate: angle+'deg', translate:'-50% -50%', zIndex:0, background
    });
    backing.append(strip);
  }
}
