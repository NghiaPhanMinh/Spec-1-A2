/* =========================================================================
   THE HIGHLIGHTER  (every page)

   The browser's own selection and copying are kept; over the selected text a
   highlighter's ink is drawn instead of the usual blue. When the selection is
   let go, the ink stays where it was laid, on that page, until the site is
   reloaded: going to another page and back brings it again.

   The ink is chosen for the paper under the words: of a few highlighter inks,
   the one that stands out most from that paper while the words over it can
   still be read. It is laid with multiply, as real ink is, so the letters show
   through it.
   ========================================================================= */
(() => {
  const main = document.querySelector('main') || document.body;   // the site, or a page of its own (india/index.html)
  const layer = document.createElement('div');
  layer.className = 'paper-selection';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  if (!document.querySelector('main')) {    // a page without style.css: the ink's look, here
    const css = document.createElement('style');
    css.textContent = '.ink-selection ::selection{background:transparent;color:inherit}.paper-selection{position:absolute;left:0;top:0;width:0;height:0;z-index:50;pointer-events:none}.paper-selection i{position:absolute;border-radius:.2em .5em .3em .45em;background:color-mix(in srgb,var(--ink) calc(var(--alpha) * 100%),transparent);clip-path:polygon(0 11%,22% 6%,57% 10%,84% 4%,100% 13%,99% 89%,68% 95%,31% 89%,0 96%)}';
    document.head.append(css);
  }
  const forcedColors = matchMedia('(forced-colors: active)');
  const INKS = ['#F2D33D', '#F49AC1', '#9BE07A', '#7CC8F2', '#F7A65A', '#C9A6F2'];   // yellow, pink, green, blue, orange, lilac
  const PAPER = '#E9DFCF';
  const kept = {};          // by page: the ranges inked and let go, as character offsets in the page's text
  let live = [], frame, restoring = 0;
  const page = () => location.hash || '#about';

  // ---------- colour ----------
  const parse = c => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (m) { const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [r, g, b, a]; }
    const h = c.trim().replace('#', '');
    if (/^[0-9a-f]{6}$/i.test(h)) return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(1);
    return null;
  };
  const lum = ([r, g, b]) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const probe = document.createElement('i');
  function colour(value) {                         // any CSS colour, as [r, g, b, a]
    if (!value) return null;
    const direct = parse(value);
    if (direct) return direct;
    probe.style.color = ''; probe.style.color = value;
    if (!probe.style.color) return null;
    layer.append(probe);
    const c = parse(getComputedStyle(probe).color);
    probe.remove();
    return c;
  }
  // the paper under an element's words: the first ancestor with a solid background, or the sheet's --tone
  function paperUnder(el) {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const bg = parse(getComputedStyle(e).backgroundColor);
      if (bg && bg[3] > .6) return bg;
      const tone = getComputedStyle(e).getPropertyValue('--tone');
      if (tone && e.querySelector(':scope > .paper')) return colour(tone) || parse(PAPER);
    }
    return colour(getComputedStyle(el).getPropertyValue('--tone')) || parse(PAPER);
  }
  // The ink that pops most: far from the paper in colour, and still leaving the words readable over it.
  const inkCache = new WeakMap();
  function inkFor(el) {
    if (inkCache.has(el)) return inkCache.get(el);
    const paper = paperUnder(el), text = parse(getComputedStyle(el).color) || [26, 13, 11];
    const lightText = lum(text) > .4;
    let best = INKS[0], score = -Infinity;
    for (const hex of INKS) {
      const ink = parse(hex), a = lightText ? .5 : .62;
      // what the ink gives on this paper: multiplied for dark words, laid over for light ones
      const out = paper.slice(0, 3).map((p, i) => lightText ? p * (1 - a) + ink[i] * a : p * (1 - a + a * ink[i] / 255));
      const pop = Math.hypot(...out.map((v, i) => v - paper[i])) + Math.hypot(...ink.slice(0, 3).map((v, i) => v - paper[i])) * .35;
      const readable = contrast(out, text);
      const s = pop - (readable < 3 ? (3 - readable) * 140 : 0);
      if (s > score) { score = s; best = hex; }
    }
    const result = { ink: best, blend: lightText ? 'normal' : 'multiply', alpha: lightText ? .5 : .62 };
    inkCache.set(el, result);
    return result;
  }

  // ---------- ranges as character offsets, so they come back on a page built afresh ----------
  const texts = () => { const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), list = []; for (let n = w.nextNode(); n; n = w.nextNode()) list.push(n); return list; };
  function offsets(range) {
    let at = 0, start = -1, end = -1;
    for (const node of texts()) {
      if (node === range.startContainer) start = at + range.startOffset;
      if (node === range.endContainer) { end = at + range.endOffset; break; }
      at += node.length;
    }
    if (range.startContainer.nodeType !== 3 || range.endContainer.nodeType !== 3) {   // the ends are not in text: from the first to the last text inside
      const inside = texts().filter(n => n.length && range.intersectsNode(n));
      if (!inside.length) return null;
      let pos = 0; const first = inside[0], last = inside.at(-1);
      for (const n of texts()) { if (n === first) start = pos + (n === range.startContainer ? range.startOffset : 0); if (n === last) { end = pos + (n === range.endContainer ? range.endOffset : n.length); break; } pos += n.length; }
    }
    return start >= 0 && end > start ? [start, end] : null;
  }
  function rangeAt([start, end]) {
    const r = document.createRange();
    let at = 0, began = false;
    for (const node of texts()) {
      if (!began && start <= at + node.length) { r.setStart(node, Math.max(0, start - at)); began = true; }
      if (began && end <= at + node.length) { r.setEnd(node, end - at); return r; }
      at += node.length;
    }
    return null;
  }
  // keep a selection that has been let go; overlapping ones join
  function keep() {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) return;
    const list = kept[page()] ??= [];
    for (let i = 0; i < selection.rangeCount; i++) {
      const range = selection.getRangeAt(i);
      if (!main.contains(range.commonAncestorContainer)) continue;
      const o = offsets(range);
      if (!o) continue;
      let [s, e] = o;
      for (let j = list.length - 1; j >= 0; j--) if (list[j][0] <= e && list[j][1] >= s) { s = Math.min(s, list[j][0]); e = Math.max(e, list[j][1]); list.splice(j, 1); }
      list.push([s, e]);
    }
    update();
  }

  // ---------- drawing ----------
  function marksFor(range, into) {
    const root = range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentNode : range.commonAncestorContainer;
    if (!main.contains(root)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = root.nodeType === 3 ? [root] : [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    if (range.startContainer.nodeType === 3 && !nodes.includes(range.startContainer)) nodes.unshift(range.startContainer);
    for (const node of nodes) {
      if (!node.length || !range.intersectsNode(node) || !main.contains(node) || layer.contains(node) || !node.data.trim()) continue;
      const portion = document.createRange();
      portion.setStart(node, node === range.startContainer ? range.startOffset : 0);
      portion.setEnd(node, node === range.endContainer ? range.endOffset : node.length);
      const { ink, blend, alpha } = inkFor(node.parentElement);
      for (const rect of portion.getClientRects()) {
        if (rect.width < 1) continue;
        const mark = document.createElement('i');
        mark.style.cssText = `left:${rect.left + scrollX - 1}px;top:${rect.top + scrollY}px;width:${rect.width + 2}px;height:${rect.height}px;--ink:${ink};--alpha:${alpha};mix-blend-mode:${blend}`;
        into.append(mark);
      }
    }
  }
  function render() {
    frame = undefined;
    const marks = document.createDocumentFragment();
    if (!forcedColors.matches) {
      for (const o of kept[page()] || []) { const r = rangeAt(o); if (r) marksFor(r, marks); }
      const selection = document.getSelection();
      live = [];
      if (selection && !selection.isCollapsed) for (let i = 0; i < selection.rangeCount; i++) { live.push(selection.getRangeAt(i)); marksFor(selection.getRangeAt(i), marks); }
    }
    main.classList.toggle('ink-selection', live.length > 0);
    if (main === document.body) layer.classList.add('paper-selection');
    layer.replaceChildren(marks);
  }
  function update() { if (frame === undefined) frame = requestAnimationFrame(render); }

  document.addEventListener('selectionchange', update);
  document.addEventListener('pointerup', () => setTimeout(keep, 0));
  document.addEventListener('keyup', e => { if (e.key === 'Shift' || (e.key === 'a' && (e.ctrlKey || e.metaKey))) keep(); });
  window.addEventListener('resize', update, { passive: true });
  forcedColors.addEventListener('change', update);
  new ResizeObserver(update).observe(main);
  // a page built afresh (another page, or this one again): draw what was kept on it, once it has settled
  new MutationObserver(() => { clearTimeout(restoring); restoring = setTimeout(update, 250); }).observe(main, { childList: true, subtree: true });
  document.fonts?.ready.then(update);
})();
