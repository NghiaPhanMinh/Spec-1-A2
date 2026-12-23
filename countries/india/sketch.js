// India: builds the page around the text in index.html.
// Layout and tools come from our group's site (NghiaPhanMinh/Spec-1-A2): paper edge, tape, tucked notes.

// ---------- inside the group's notebook: no paper of its own ----------
// The frame is as tall as this page and reaches over the whole folder, so a small piece can also be carried off the paper.
let frame = null, beside = null;   // beside = how far the frame reaches past the page on each side
try { if (parent.document.querySelector('.folder')) frame = window.frameElement; } catch (e) {}   // only the notebook has a .folder
if (frame) {
  document.documentElement.classList.add('in-notebook');
  const main = frame.parentElement;
  const spread = () => requestAnimationFrame(() => {
    const page = main.getBoundingClientRect(), all = parent.document.body.getBoundingClientRect();
    beside = { top: page.top - all.top, right: parent.innerWidth - page.right, bottom: all.bottom - page.bottom + parseFloat(parent.getComputedStyle(main).paddingBottom), left: page.left - all.left };
    document.documentElement.style.setProperty('--vh', parent.innerHeight / 100 + 'px');   // the frame is as tall as the page, so 1vh in here would be far too much
    document.documentElement.style.padding = [beside.top, beside.right, beside.bottom, beside.left].map(v => v + 'px').join(' ');
    Object.assign(frame.style, { aspectRatio: 'auto', top: -beside.top + 'px', left: -beside.left + 'px', width: parent.innerWidth + 'px',   // under the scroll bar as well, so an opened view fills the whole window
      height: document.body.offsetHeight + beside.top + beside.bottom + 'px', marginBottom: -beside.top - beside.bottom + 'px' });
  });
  new ResizeObserver(spread).observe(document.body);
  parent.addEventListener('resize', spread);
  window.addEventListener('pagehide', () => { parent.removeEventListener('resize', spread); holdPage(false); });
}

// the same number always gives the same wobble, from 0 to 1
const wobble = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

// ---------- sheets: paper behind the text ----------
const add = (parent, kind) => { const i = document.createElement('i'); i.className = kind; parent.append(i); return i; };

document.querySelectorAll('.leaf').forEach((leaf, n) => {
  const words = document.createElement('div');
  words.className = 'text';
  words.append(...leaf.children);
  leaf.append(words);
  const paper = document.createElement('span');
  paper.className = 'paper';
  words.prepend(paper);
  tornEdge(add(paper, ''), 4, n * 37 + 5);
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

// ---------- highlighter: every <mark> in index.html gets one stroke of ink: genInk of our group (publication.js), in the four inks of the first page and Iceland ----------
const inks = { pink: '236 150 160', blue: '128 186 222', green: '160 196 120', lilac: '196 160 210' };
document.querySelectorAll('.leaf mark').forEach((mark, n) => { mark.style.backgroundImage = genInk(inks[mark.className], n * 97 + 3); });
// a band with wavering edges and ragged ends, and a lighter second pass. The same seed always gives the same stroke
function genInk(ink, seed) {
  const r = () => wobble(seed++), n = 9;
  const edge = y => Array.from({ length: n + 1 }, (_, i) => [i * 200 / n, y + (r() - .5) * 4]);
  const top = edge(5 + r() * 3), bottom = edge(33 - r() * 3).reverse();
  const end = x => [x, (top[0][1] + bottom[0][1]) / 2 + (r() - .5) * 6];
  const d = [end(r() * 4), ...top, end(200 - r() * 4), ...bottom].map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 38' preserveAspectRatio='none'><path d='M${d}Z' fill='rgb(${ink} / ${(.48 + r() * .16).toFixed(2)})'/>`
    + `<path d='M${8 + r() * 40} ${10 + r() * 14}h${60 + r() * 90}' stroke='rgb(${ink} / .35)' stroke-width='${6 + r() * 6}' stroke-linecap='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// ---------- papers that open: the clipping, the wedding card, the file and the equality slip ----------
document.querySelectorAll('.cols').forEach(cols => Array.from({ length: cols.closest('.front') ? 12 : 6 }, (_, i) => { add(cols, '').style.width = 70 + wobble(i + 3) * 30 + '%'; }));   // grey lines instead of an article
document.querySelector('.tally').innerHTML = Array.from({ length: 100 }, (_, i) => {   // 100 marks in groups of five, every fifth one lies across
  const group = Math.floor(i / 5), n = i % 5, left = group % 5 * 11.6, top = Math.floor(group / 5) * 13.4, w = k => (wobble(i * 3 + k) - .5) * 1.1;
  const [x, y, x2, y2] = n < 4 ? [left + n * 2 + w(0), top + w(1), left + n * 2 + w(2), top + 9.5 + w(1)] : [left - 1.4, top + 7.4 + w(0), left + 7.6, top + 2 + w(1)];
  return `<path pathLength="1" style="--i:${i}" d="M${x} ${y}L${x2} ${y2}"/>`;
}).join('');
document.querySelector('.tally').addEventListener('transitionstart', e => {   // the pencil is heard once for every ten marks, while they are drawn (custom/sounds.js, recorded by our group)
  const mark = +e.target.style.getPropertyValue('--i');
  if (mark % 10 === 0 && typeof paperSounds !== 'undefined') paperSounds.tool('pencil-short', { rate: 1.25, gain: .25 + Math.random() * .2 });
});
document.querySelectorAll('[data-twin]').forEach(twin => {   // the other door of the wedding card: the same print again
  twin.append(twin.previousElementSibling.firstElementChild.cloneNode(true));
  twin.setAttribute('aria-hidden', true);
});
document.querySelectorAll('[data-open]').forEach(piece => {
  const view = document.getElementById(piece.dataset.open), paper = view.querySelector('.opens'), button = view.querySelector('[data-words]');
  const words = [button.textContent, button.dataset.words];
  let soon;
  const turn = on => { clearTimeout(soon); button.firstChild.data = words[+paper.classList.toggle('opened', on)]; };
  piece.prepend(paper.querySelector('.cover').cloneNode(true));   // closed, it also lies on the page
  paper.onclick = button.onclick = () => turn();
  piece.onclick = () => { turn(false); openView(view); soon = setTimeout(turn, 400, true); };   // it is there at once, still closed. A moment later it opens by itself. A click closes it and opens it again
  view.addEventListener('close', () => clearTimeout(soon));
});
document.querySelectorAll('.news').forEach((half, n) => tornEdge(half, 4, n * 53 + 11));

// ---------- the opened views: the art and the clipping ----------
// The notebook shows this page in one very tall frame, so a view has to sit on the part that is on the screen: it covers the whole window.
function fitView(view) {
  if (!frame) return;
  const r = frame.getBoundingClientRect(), place = { top: -r.top, tall: parent.innerHeight, left: -r.left, across: parent.innerWidth };
  Object.entries(place).forEach(([name, v]) => view.style.setProperty('--' + name, v + 'px'));
}
function blurPage(on) {   // the page itself (style.css) and, in the notebook, everything around it
  document.documentElement.classList.toggle('held', on);
  if (frame) { frame.style.backdropFilter = frame.style.webkitBackdropFilter = on ? 'blur(13px)' : ''; }
}
const holdPage = on => {   // the page behind stays still. In the notebook this frame also comes in front of the folder, the table and the tags
  const page = (frame ? parent : window).document;
  page.documentElement.style.overflow = on ? 'hidden' : '';
  page.body.style.paddingRight = on ? 'var(--bar,0px)' : '';   // the width of the scroll bar that just went (publication.js)
  if (frame) {
    frame.style.transition = on && !calm.matches ? 'backdrop-filter .22s, -webkit-backdrop-filter .22s' : '';
    Object.assign(page.querySelector('.document').style, { zIndex: on ? 61 : '', filter: on ? 'none' : '' });   // 61 = over the Back tag. Its shadow has to go for a moment, or the blur stops at the paper
  }
  blurPage(on);
};
// A view is there at once in its full size and only fades in and out softly: how it opens and closes on our Afghanistan page (custom/document-viewer.js)
function fade(view, from, to, duration) {
  if (calm.matches) return Promise.resolve();
  const run = view.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease-in-out', fill: 'forwards' });
  return Promise.race([run.finished.catch(() => {}), new Promise(done => setTimeout(done, duration + 80))]).then(() => run);
}
function openView(view) { fitView(view); view.showModal(); view.scrollTop = 0; holdPage(true); fade(view, 0, 1, 280).then(run => run?.cancel()); }
let closing = false;
async function closeView(view) {
  if (closing) return;
  closing = true;
  blurPage(false);
  const run = await fade(view, 1, 0, 220);
  view.close(); run?.cancel(); closing = false;
}
document.querySelectorAll('.stage').forEach(view => {
  view.onclick = e => { if (e.target === view) closeView(view); };   // a click beside the picture
  view.oncancel = e => { e.preventDefault(); closeView(view); };   // Escape
  view.onclose = () => holdPage(false);
  view.querySelector('.back').onclick = () => closeView(view);
});
window.addEventListener('resize', () => document.querySelectorAll('.stage[open]').forEach(fitView));

// ---------- a click on a note, the flag or a picture opens a copy of it larger, with arrows to the others ----------
{
  const view = document.getElementById('closer'), exhibit = view.querySelector('.exhibit'), things = [...document.querySelectorAll('[data-closer]')];
  let now = 0;
  const show = n => {
    now = (n + things.length) % things.length;
    const thing = things[now], twin = thing.cloneNode(true), tone = getComputedStyle(thing).getPropertyValue('--tone');
    ['id', 'data-closer', 'tabindex', 'role', 'aria-label', 'style'].forEach(name => { twin.removeAttribute(name); });
    twin.classList.remove('piece', 'postcard', 'custom', 'cost', 'flag', 'night');   // no drag, no place on the page
    twin.querySelector('.marks')?.remove();
    if (tone) { twin.style.setProperty('--tone', tone); }
    const pixels = thing.querySelector('canvas'), flat = twin.querySelector('canvas');
    if (flat) { ['id', 'data-saree', 'data-sky'].forEach(name => { flat.removeAttribute(name); }); flat.getContext('2d').drawImage(pixels, 0, 0); }
    exhibit.replaceChildren(twin);
    view.querySelector('.which').textContent = 'Document ' + (now + 1) + ' of ' + things.length;
    view.querySelector('.about').textContent = thing.dataset.closer;
  };
  const go = n => { show(n); openView(view); };
  things.forEach((thing, n) => {
    thing.tabIndex = 0;
    thing.setAttribute('role', 'button');
    thing.setAttribute('aria-label', thing.dataset.closer);
    thing.addEventListener('click', () => go(n));
    thing.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(n); } });
  });
  view.querySelector('.previous').onclick = () => show(now - 1);
  view.querySelector('.next').onclick = () => show(now + 1);
  view.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { show(now - 1); } if (e.key === 'ArrowRight') { show(now + 1); } });
}

// ---------- every .piece can be dragged anywhere, also over the title and past the edge of the page ----------
// The motion is the one of the small notes on our Afghanistan page: it follows the hand exactly, the last one
// touched lies on top, and when it is let go it slides on a little before it settles.
const pieces = document.querySelectorAll('.piece'), calm = matchMedia('(prefers-reduced-motion: reduce)'), outside = frame ? parent : window;
let front = 3, unit = 1;   // front = the highest layer so far, unit = 1% of the page width in pixels
const forget = [];
matchMedia('(max-width:760px)').onchange = () => forget.forEach(f => f());   // the phone has its own places

pieces.forEach(piece => {
  let at = [0, 0], grip = null, start, hand, trail = [], far = 0, slide = 0, creep = 0;   // at = how far it lies from its place, in % of the page width
  const move = (x, y) => {
    at = [x / unit, y / unit];
    piece.style.translate = at.map(v => v + 'cqw').join(' ');
  };
  const follow = () => move(hand[0] - grip[0], hand[1] - grip[1]);
  // it has come to rest: the chalk and the block then leave their mark (below)
  const rest = () => piece.dispatchEvent(new Event('rest'));
  forget.push(() => { at = [0, 0]; piece.style.translate = ''; });

  piece.ondragstart = e => e.preventDefault();
  piece.onpointerdown = e => {
    if (e.button) return;
    cancelAnimationFrame(slide);
    unit = document.body.clientWidth / 100;
    const [x, y] = at.map(v => v * unit);
    start = hand = [e.pageX, e.pageY]; grip = [e.pageX - x, e.pageY - y]; trail = []; far = 0;
    piece.setPointerCapture(e.pointerId);
    piece.style.zIndex = ++front;
  };
  piece.onpointermove = e => {
    if (!grip) return;
    const now = performance.now();
    far = Math.max(far, Math.hypot(e.pageX - start[0], e.pageY - start[1]));
    hand = [e.pageX, e.pageY];
    trail = trail.filter(([t]) => now - t < 90).concat([[now, ...hand]]);
    if (far > 5) follow();   // under 5 pixels it is still a click
    cancelAnimationFrame(creep); nearEdge(e.clientY + (frame ? frame.getBoundingClientRect().top : 0));
  };
  // held near the top or bottom of the screen, the page scrolls along, so a note can be carried all the way up
  function nearEdge(y) {
    const speed = y < 70 ? (y - 70) / 4 : y > outside.innerHeight - 70 ? (y - outside.innerHeight + 70) / 4 : 0;
    if (!grip || !speed || far <= 5) return;
    const before = outside.scrollY;
    outside.scrollBy(0, speed);
    hand = [hand[0], hand[1] + outside.scrollY - before];
    follow();
    creep = requestAnimationFrame(() => nearEdge(y));
  }
  piece.onpointerup = piece.onpointercancel = () => {
    if (!grip) return;
    const first = trail[0], last = trail[trail.length - 1], now = performance.now();
    grip = null; cancelAnimationFrame(creep);
    if (far <= 5) return;
    if (piece.matches('.tool') || !first || last[0] - first[0] < 12 || now - last[0] > 70 || calm.matches) { rest(); return; }   // a tool, or held still: it stays
    let [vx, vy] = [1, 2].map(i => (last[i] - first[i]) / (last[0] - first[0]) * .55), before = now;
    const most = Math.min(1, 1.5 / Math.hypot(vx, vy)); vx *= most; vy *= most;   // at most 1.5 pixels a millisecond
    const glide = time => {
      const dt = Math.min(32, time - before), keep = .87 ** (dt / 16);
      before = time; move(at[0] * unit + vx * dt, at[1] * unit + vy * dt); vx *= keep; vy *= keep;
      const me = piece.getBoundingClientRect(), all = document.documentElement.getBoundingClientRect();
      const gone = Math.min(me.right - all.left, all.right - me.left, me.bottom - all.top, all.bottom - me.top) < 60;   // a throw alone never takes it out of sight, a hand can
      if (Math.hypot(vx, vy) > .02 && !gone) { slide = requestAnimationFrame(glide); } else { rest(); }
    };
    slide = requestAnimationFrame(glide);
  };
  piece.addEventListener('click', e => { if (e.detail && far > 5) e.stopImmediatePropagation(); }, true);   // a drag does not open it, Enter still does
  if (piece.matches('.tool')) { piece.addEventListener('click', rest); }   // a tool also works where it lies
});

// ---------- the drawn things (things.js), and the two tools that leave a mark (tools.js) ----------
{
  const see = q => document.querySelector(q), draw = (q, f) => f(see(q).querySelector('canvas'));
  draw('.necklace', Things.necklace); draw('.pacifier', Things.pacifier);
  document.querySelectorAll('.lantern canvas').forEach((c, kind) => Things.lantern(c, kind));
  Tools.postmark(see('.postmark')); draw('.chalk', Tools.drawChalk); draw('.block', Tools.drawBlock);

  const chalk = see('.chalk'), stick = chalk.querySelector('canvas'), block = see('.block'), wood = block.querySelector('canvas');
  let drawing = false, lean = 4;
  chalk.addEventListener('rest', () => {   // the chalk draws one small Mandana beside its tip, stroke by stroke, and lies down again
    if (drawing) { return; }
    const b = chalk.getBoundingClientRect();
    drawing = true; chalk.classList.add('used');
    Tools.chalk(chalk, b.left + b.width * .07, b.top + b.height * .205, Math.max(118, b.width * 1.25), (x, y) => { stick.style.translate = x + 'px ' + y + 'px'; }, () => {
      stick.animate([{ translate: stick.style.translate }, { translate: '0 0' }], { duration: calm.matches ? 0 : 380, easing: 'ease-out' });
      stick.style.translate = ''; drawing = false;
    });
  });
  // the block stays exactly where it is let go and only twitches: it leans a little to the other side and gives way for a moment. How it works: the tile stamp on our Vietnam page (countries/vietnam/stamp.js)
  block.addEventListener('rest', () => {
    lean = -lean; block.style.setProperty('--r', lean + 'deg'); block.classList.add('used');
    const b = wood.getBoundingClientRect();
    Tools.print(block, b.left + b.width * .49, b.top + b.height * .485, wood.offsetWidth * .9, lean);
    wood.animate([{ scale: .92 }, { scale: 1 }], { duration: calm.matches ? 0 : 140, easing: 'ease-out' });
  });
}
