// Keep the browser's native selection and copying, and draw ink over its text ranges.
(() => {
  const main = document.querySelector('main');
  const layer = document.createElement('div');
  layer.className = 'paper-selection';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const forcedColors = matchMedia('(forced-colors: active)');
  let frame;

  function render() {
    frame = undefined;
    const selection = document.getSelection();
    const marks = document.createDocumentFragment();
    if (!forcedColors.matches && selection && !selection.isCollapsed) {
      for (let i = 0; i < selection.rangeCount; i++) {
        const selected = selection.getRangeAt(i);
        for (const sheet of main.querySelectorAll('.copy .text')) {
          if (!selected.intersectsNode(sheet)) continue;
          const text = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
          for (let node = text.nextNode(); node; node = text.nextNode()) {
            if (!node.length || !selected.intersectsNode(node)) continue;
            const portion = document.createRange();
            portion.setStart(node, node === selected.startContainer ? selected.startOffset : 0);
            portion.setEnd(node, node === selected.endContainer ? selected.endOffset : node.length);
            for (const rect of portion.getClientRects()) {
              if (rect.width < 1 || rect.bottom < 0 || rect.top > innerHeight) continue;
              const mark = document.createElement('i');
              mark.style.cssText = `left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px`;
              marks.append(mark);
            }
          }
        }
      }
    }
    main.classList.toggle('ink-selection', marks.childElementCount > 0);
    layer.replaceChildren(marks);
  }

  function update() {
    if (frame === undefined) frame = requestAnimationFrame(render);
  }

  document.addEventListener('selectionchange', update);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  forcedColors.addEventListener('change', update);
})();
