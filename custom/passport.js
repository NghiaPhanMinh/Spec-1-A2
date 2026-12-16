/* =========================================================================
   THE PASSPORT  (About, beside "With that in mind")

   A small passport in the site's plum, with its crest and lettering in gold.
   Pressed, it opens: on the left the page about the group, on the right the
   entry stamps of the five countries, pressed in the site's inks.

   The group's details are below in PASSPORT. While a field is empty the page
   shows a blank line in its place, ready to be filled in.

   passportBook(button) fills the button on the page and returns a function
   that takes the opened passport away again. Its look is in style.css.
   ========================================================================= */
const PASSPORT = {
  group: 'Tên nhóm là gì đây?',   // the group's name
  members: [                     // one line for each member of the group
    'Nguyen Tuong Lam · s4075107',
    'Nguyen Hoang Tue Minh · s4183536',
    'Nguyen Huynh Hanh Nhi · s4033612',
    'Phan Minh Nghia · s4176100',
    'Phan Le Phuong Uyen · s4135480'
  ],
  course: 'COMM2754 · Digital Media Specialisation 1 · 26t3',
  authority: 'RMIT University Vietnam, Saigon South Campus, School of Communications and Design, Digital Media Program',
  // the entry stamps: [country, round the bottom, in the middle (in pencil), ink, turn in degrees]
  stamps: [
    ['Afghanistan', 'entry permitted', 'arrived', 'var(--red)', -12],
    ['India', 'entry permitted', 'arrived', 'var(--moss)', 8],
    ['Vietnam', 'entry permitted', 'arrived', 'var(--plum)', -5],
    ['America', 'entry permitted', 'arrived', 'var(--brick)', 14],
    ['Iceland', 'entry permitted', 'arrived', '#3E5F8A', -9]
  ]
};

// The crest: a globe drawn in pencil, each line gone over twice by a slightly
// unsteady hand, with the grain of the paper breaking up the lead.
const passportCrest = (() => {
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - .5;
  // one pencil pass along points, a little off each time
  const pass = (pts, wobble) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + r() * wobble).toFixed(1)},${(y + r() * wobble).toFixed(1)}`).join('');
  const ellipse = (rx, ry, turns = 1.12) => {
    const start = r() * 6, n = 46, pts = [];
    for (let i = 0; i <= n; i++) { const a = start + i / n * Math.PI * 2 * turns, k = 1 + r() * .06; pts.push([50 + Math.cos(a) * rx * k, 50 + Math.sin(a) * ry * k]); }
    return pts;
  };
  const line = (x1, y1, x2, y2) => { const pts = [], o = .06 + r() * .06; for (let i = 0; i <= 8; i++) { const t = -o + (1 + 2 * o) * i / 8; pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); } return pts; };   // a little past each end, as a quick hand does
  const shapes = [ellipse(34, 34), ellipse(15, 34), ellipse(27, 34, 1.02), line(15, 50, 85, 50), line(20, 33, 80, 33), line(20, 67, 80, 67), line(50, 15, 50, 85)];
  const strokes = shapes.flatMap((pts, i) => [
    `<path d="${pass(pts, 2)}" stroke-width="${(1.6 + r()).toFixed(2)}" opacity=".85"/>`,
    `<path d="${pass(pts, 3.4)}" stroke-width="${(.9 + r() * .5).toFixed(2)}" opacity=".5"/>`,
    `<path d="${pass(pts, 4.5)}" stroke-width=".6" opacity=".3"/>`
  ]).join('');
  // a few hatch strokes on the shaded side of the globe
  const hatch = Array.from({ length: 9 }, (_, i) => { const y = 30 + i * 5; const x = 50 + Math.sqrt(Math.max(0, 34 * 34 - (y - 50) ** 2)) - 1; return `<path d="${pass(line(x - 9 - r() * 3, y + 4, x - 1, y - 3), .8)}" stroke-width=".9" opacity=".45"/>`; }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="passport-lead" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" result="grain"/>
      <feDisplacementMap in="SourceGraphic" in2="grain" scale="3" result="shaky"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.55" result="holes"/>
      <feComposite in="shaky" in2="holes" operator="in"/></filter></defs>
    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#passport-lead)">${strokes}${hatch}</g></svg>`;
})();
// the cover's lettering, in the hand of the site (Reenie Beanie has no Vietnamese accents, so they are left off)
const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

function passportBook(button) {
  button.innerHTML = `<span class="cover">${passportCrest}<b>Passport</b><small>research journal</small></span><i class="band" aria-hidden="true"></i>`;
  button.setAttribute('aria-label', 'Open the passport');
  // The lettering is in IM Fell English, which may still be on its way on a first visit. Once it is here,
  // the cover is set again, so its words are drawn in it and never left blank behind the plum and the shadow.
  document.fonts?.load('400 20px "IM Fell English"').then(() => {
    const cover = button.querySelector('.cover');
    cover?.replaceWith(cover.cloneNode(true));
  }).catch(() => {});

  // a field: its text, or a blank line to fill in while it has none
  const escape = text => text.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
  const blank = text => text ? `<span class="filled">${escape(text)}</span>` : `<span class="blank"></span>`;
  const view = document.createElement('dialog');
  view.className = 'passport-view';
  view.setAttribute('aria-label', 'The passport, open');
  view.innerHTML = `<div class="spread">
      <section class="page left">
        <h2>Passport <small>· research journal ·</small></h2>
        <dl class="issuer">   <!-- who issued it, along the top -->
          <dt>Authority</dt><dd class="small">${blank(PASSPORT.authority)}</dd>
          <dt>Course</dt><dd class="small">${blank(PASSPORT.course)}</dd>
        </dl>
        <div class="holder">
          <div class="photo" aria-hidden="true">photo</div>
          <dl>
            <dt>Group</dt><dd class="group">${blank(plain(PASSPORT.group))}</dd>
            <dt>Members</dt><dd class="members">${PASSPORT.members.map(blank).join('')}</dd>
            <dt>Countries entered</dt><dd><span class="filled count"></span></dd>
          </dl>
        </div>
        <p class="zone" aria-hidden="true">P&lt;GENDER&lt;EQUALITY&lt;&lt;FIVE&lt;COUNTRIES&lt;&lt;&lt;&lt;&lt;&lt;<br>SDG5&lt;&lt;AFG&lt;IND&lt;VNM&lt;USA&lt;ISL&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
      </section>
      <section class="page right">
        <h2>Entries</h2>
        <div class="stamps"></div>
      </section>
      <div class="flap" aria-hidden="true">   <!-- the front cover: closed over the right page, it swings over to the left -->
        <span class="cover">${passportCrest}<b>Passport</b><small>research journal</small></span>
        <span class="inside"></span>
      </div>
    </div>
    <button class="close" type="button" data-stroke>Back</button>`;
  view.querySelector('.count').textContent = PASSPORT.stamps.length + ' · ' + PASSPORT.stamps.map(s => s[0]).join(', ');
  // the stamps, each pressed a little crooked
  const page = view.querySelector('.stamps');
  PASSPORT.stamps.forEach(([country, bottom, middle, ink, turn], i) => {
    const stamp = rubberStamp([country, bottom, middle]);   // publication.js
    stamp.style.cssText = `color:${ink}; rotate:${turn}deg`;
    stamp.classList.add('entry', 'at-' + i);
    stamp.setAttribute('aria-hidden', 'false');
    stamp.setAttribute('role', 'img');
    stamp.setAttribute('aria-label', `Entry stamp: ${country}, ${middle}`);
    page.append(stamp);
  });
  document.body.append(view);

  const close = () => { view.close(); button.focus({ preventScroll: true }); };
  button.onclick = () => { view.classList.remove('opened'); view.showModal(); requestAnimationFrame(() => view.classList.add('opened')); };
  view.querySelector('.close').onclick = close;
  view.onclick = e => { if (e.target === view) close(); };
  return () => view.remove();
}
