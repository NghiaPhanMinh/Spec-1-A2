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

// The crest: a globe of pencil-thin lines, in gold.
const passportCrest = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2">
  <circle cx="50" cy="50" r="34"/><ellipse cx="50" cy="50" rx="15" ry="34"/><path d="M16,50h68M21,33h58M21,67h58M50,16v68"/>
  <path d="M8,50a42,42 0 0 1 84,0" stroke-dasharray="1 5" stroke-linecap="round"/></g></svg>`;

function passportBook(button) {
  button.innerHTML = `<span class="cover">${passportCrest}<b>Passport</b><small>research journal</small></span><i class="band" aria-hidden="true"></i>`;
  button.setAttribute('aria-label', 'Open the passport');

  // a field: its text, or a blank line to fill in while it has none
  const escape = text => text.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
  const blank = text => text ? `<span class="filled">${escape(text)}</span>` : `<span class="blank"></span>`;
  const view = document.createElement('dialog');
  view.className = 'passport-view';
  view.setAttribute('aria-label', 'The passport, open');
  view.innerHTML = `<div class="spread">
      <section class="page left">
        <h2>Passport <small>· research journal ·</small></h2>
        <div class="holder">
          <div class="photo" aria-hidden="true">photo</div>
          <dl>
            <dt>Group</dt><dd class="group">${PASSPORT.group && typeof vnHand === 'function' ? `<span class="filled" aria-label="${escape(PASSPORT.group)}">${vnHand(PASSPORT.group)}</span>` : blank(PASSPORT.group)}</dd>   <!-- in Kiya Handwrite, with the Vietnamese accents drawn on: custom/vietnam/hand.js -->
            <dt>Members</dt><dd class="members">${PASSPORT.members.map(blank).join('')}</dd>
            <dt>Course</dt><dd class="small">${blank(PASSPORT.course)}</dd>
            <dt>Countries entered</dt><dd><span class="filled count"></span></dd>
          </dl>
        </div>
        <dl class="authority"><dt>Authority</dt><dd class="small">${blank(PASSPORT.authority)}</dd></dl>
        <p class="zone" aria-hidden="true">P&lt;GENDER&lt;EQUALITY&lt;&lt;FIVE&lt;COUNTRIES&lt;&lt;&lt;&lt;&lt;&lt;<br>SDG5&lt;&lt;AFG&lt;IND&lt;VNM&lt;USA&lt;ISL&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
      </section>
      <section class="page right">
        <h2>Entries</h2>
        <div class="stamps"></div>
      </section>
      <div class="flap" aria-hidden="true"><span class="cover">${passportCrest}<b>Passport</b><small>research journal</small></span></div>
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
