// India: builds the page around the text in index.html.
// Layout and tools come from our group's site (NghiaPhanMinh/Spec-1-A2): paper edge, clips, tape, tucked notes.

// ---------- inside the group's notebook: no paper of its own, and the frame as tall as this page ----------
let frame = null;
try { if (parent.document.querySelector('.folder')) frame = window.frameElement; } catch (e) {}   // only the notebook has a .folder
if (frame) {
  document.documentElement.classList.add('in-notebook');
  frame.style.aspectRatio = 'auto';
  new ResizeObserver(() => requestAnimationFrame(() => { frame.style.height = document.body.offsetHeight + 'px'; })).observe(document.body);
}

// the same number always gives the same wobble, from 0 to 1
const wobble = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

// ---------- sheets: paper behind the text, then a clip or tape ----------
const add = (parent, kind) => { const i = document.createElement('i'); i.className = kind; parent.append(i); return i; };

document.querySelectorAll('.leaf').forEach((leaf, n) => {
  const words = document.createElement('div');
  words.className = 'text';
  words.append(...leaf.children);
  leaf.append(words);
  if (leaf.matches('.sticky')) { add(words, 'tape'); return; }
  const paper = document.createElement('span');
  paper.className = 'paper';
  words.prepend(paper);
  tornEdge(add(paper, ''), 4, n * 37 + 5);
  add(words, 'clip');
});

// the uneven edge of torn paper. seed: the same number gives the same edge
function tornEdge(el, depth, seed) {
  const inset = n => (depth * (0.35 * wobble(seed + n) + 0.65 * wobble(seed + Math.floor(n / 5) * 7))).toFixed(1);
  const list = n => Array.from({ length: n }, (_, i) => i);
  new ResizeObserver(() => requestAnimationFrame(() => {
    const w = el.offsetWidth, h = el.offsetHeight;
    const across = Math.max(2, Math.round(w / 11)), down = Math.max(2, Math.round(h / 11));
    const x = i => (w * i / across).toFixed(1) + 'px', y = i => (h * i / down).toFixed(1) + 'px';
    el.style.clipPath = `polygon(${[
      ...list(across).map(i => `${x(i)} ${inset(i)}px`),
      ...list(down).map(i => `calc(100% - ${inset(i + 2000)}px) ${y(i)}`),
      ...list(across).map(i => `${x(across - i)} calc(100% - ${inset(across - i + 5000)}px)`),
      ...list(down).map(i => `${inset(down - i + 9000)}px ${y(down - i)}`)
    ]})`;
  })).observe(el);
}

// ---------- papers that open: the clipping, the wedding card and the RG Kar file ----------
document.querySelectorAll('.cols').forEach(cols => Array.from({ length: cols.closest('.front') ? 12 : 6 }, (_, i) => { add(cols, '').style.width = 70 + wobble(i + 3) * 30 + '%'; }));   // grey lines instead of an article
document.querySelector('.tally').innerHTML = Array.from({ length: 81 }, (_, i) => {   // 81 marks in groups of five, every fifth one lies across
  const group = Math.floor(i / 5), n = i % 5, left = group % 9 * 11.3, top = Math.floor(group / 9) * 13.5, w = k => (wobble(i * 3 + k) - .5) * 1.1;
  const [x, y, x2, y2] = n < 4 ? [left + n * 2 + w(0), top + w(1), left + n * 2 + w(2), top + 9.5 + w(1)] : [left - 1.4, top + 7.4 + w(0), left + 7.6, top + 2 + w(1)];
  return `<path pathLength="1" style="--i:${i}" d="M${x} ${y}L${x2} ${y2}"/>`;
}).join('');
document.querySelectorAll('[data-twin]').forEach(twin => {   // the other half of a folded paper: the same print again
  twin.append(twin.previousElementSibling.firstElementChild.cloneNode(true));
  twin.setAttribute('aria-hidden', true);
});
document.querySelectorAll('[data-open]').forEach(piece => {
  const view = document.getElementById(piece.dataset.open), paper = view.querySelector('.opens'), button = view.querySelector('.boxed');
  const words = [button.textContent, button.dataset.words];
  const turn = on => { button.textContent = words[+paper.classList.toggle('opened', on)]; };
  piece.prepend(paper.querySelector('.cover').cloneNode(true));   // closed, it also lies on the page
  paper.onclick = button.onclick = () => turn();
  piece.onclick = () => { turn(false); openView(view); };
});
document.querySelectorAll('.news').forEach((half, n) => tornEdge(half, 4, n * 53 + 11));
document.querySelector('.lift').onclick = e => { const slip = e.currentTarget; slip.setAttribute('aria-expanded', slip.classList.toggle('opened')); };

// ---------- the opened views: the art and the clipping ----------
// The notebook shows this page in one very tall frame, so a view has to sit on the part that is on the screen.
function fitView(view) {
  if (!frame) return;
  const r = frame.getBoundingClientRect(), top = Math.max(0, r.top);
  view.style.setProperty('--top', top - r.top + 'px');
  view.style.setProperty('--tall', Math.min(r.bottom, parent.innerHeight) - top + 'px');
}
const holdPage = on => { (frame ? parent : window).document.documentElement.style.overflow = on ? 'hidden' : ''; };   // the page behind stays still
function openView(view) { fitView(view); view.showModal(); view.scrollTop = 0; holdPage(true); }
document.querySelectorAll('.stage').forEach(view => {
  view.onclick = e => { if (e.target === view) view.close(); };   // a click beside the picture
  view.onclose = () => holdPage(false);
  view.querySelector('.back').onclick = () => view.close();
});
window.addEventListener('resize', () => document.querySelectorAll('.stage[open]').forEach(fitView));

// ---------- every loose piece can be dragged over the whole page, by mouse or finger, as on our Iceland page ----------
// Its place is kept in % of its board (--x, --y), so it survives a resize.
const page = document.querySelector('.copy'), pieces = document.querySelectorAll('.board > *');
let front = 3;   // the highest layer so far
['(max-width:640px)', '(max-width:1000px)'].forEach(size => {   // every size of page has its own places
  matchMedia(size).onchange = () => pieces.forEach(p => { p.style.removeProperty('--x'); p.style.removeProperty('--y'); });
});

pieces.forEach(piece => {
  const board = piece.parentElement;
  let from = null, far = 0;   // from = where it was grabbed, far = how far the pointer has gone
  piece.ondragstart = e => e.preventDefault();
  piece.onpointerdown = e => {
    if (e.button) return;
    const all = page.getBoundingClientRect(), own = board.getBoundingClientRect(), edge = all.width * .05;
    piece.setPointerCapture(e.pointerId);
    piece.style.zIndex = board.style.zIndex = ++front;
    from = { x: e.clientX - piece.offsetLeft, y: e.clientY - piece.offsetTop, px: e.clientX, py: e.clientY,
      min: [all.left - own.left - edge, all.top - own.top - edge], max: [all.right - own.left + edge - piece.offsetWidth, all.bottom - own.top - piece.offsetHeight] };
    far = 0;
  };
  piece.onpointermove = e => {
    if (!from) return;
    far = Math.max(far, Math.hypot(e.clientX - from.px, e.clientY - from.py));
    if (far <= 5) return;   // still a click
    const at = (want, i) => Math.min(from.max[i], Math.max(from.min[i], want));   // never lost off the page
    piece.style.setProperty('--x', at(e.clientX - from.x, 0) / board.clientWidth * 100 + '%');
    piece.style.setProperty('--y', at(e.clientY - from.y, 1) / board.clientHeight * 100 + '%');
  };
  piece.onpointerup = piece.onpointercancel = () => { from = null; };
  piece.addEventListener('click', e => { if (e.detail && far > 5) e.stopImmediatePropagation(); }, true);   // a drag does not open it, Enter still does
});
