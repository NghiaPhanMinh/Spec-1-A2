/* =========================================================================
   VIETNAMESE IN KIYA HANDWRITE  (the gia phả book, countries/vietnam/pieces.js)

   Kiya Handwrite (fonts/Kiya-handwrite/) has the Latin letters and the accents
   on their own, but its accented letters (á â ê ô ...) are drawn without the
   accent, and most of Vietnamese (ơ ư đ ạ ả ế ộ ...) is missing. So that the
   book is all in that hand, every accented letter is written as its plain
   letter with the marks laid over it in the same font: an acute ´, a grave `,
   a tilde ˜, a circumflex ˆ, a breve ˘, a full stop for the dot below, a small
   hook for the hỏi, a small stroke for the horn, a dash through the đ.

   vnHand('Thế hệ sau') returns HTML; style: .vk in pieces.css.
   ========================================================================= */
const vnHand = (() => {
  const HAS = new Set();    // the font's own accented letters are drawn without their accents, so every mark is laid on
  // the hook of the hoi: a little curl drawn in the font's stroke, standing on the baseline, then lifted (CSS)
  const HOOK = '<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M2.4 4.2C2 .8 8.6 .4 8.2 4.2C7.9 6.8 4.8 6.6 5 10.6"/></svg>';
  const MARK = { '\u0301': ['up', '\u00B4'], '\u0300': ['up', '`'], '\u0303': ['up', '\u02DC'], '\u0309': ['hook', HOOK],
    '\u0302': ['up', '\u02C6'], '\u0306': ['up', '\u02D8'], '\u0323': ['dot', '.'], '\u031B': ['horn', '\''] };
  const esc = c => c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c;
  const letter = ch => {
    if (ch.charCodeAt(0) < 128 || HAS.has(ch)) return esc(ch);
    if (ch === '\u0111') return '<span class="vk">d<i class="bar d">-</i></span>';
    if (ch === '\u0110') return '<span class="vk">D<i class="bar D">-</i></span>';
    const parts = [...ch.normalize('NFD')];
    let base = parts.shift();
    if (!/[a-zA-Z]/.test(base)) return esc(ch);
    // keep a first mark the font already has with this letter (\u00F4 \u00EA \u00E2, or an accented vowel)
    if (parts.length && HAS.has((base + parts[0]).normalize('NFC'))) base = (base + parts.shift()).normalize('NFC');
    const cap = base.toUpperCase() === base, roof = parts[0] === '\u0302';
    const marks = parts.map(m => MARK[m]).filter(Boolean)
      .map(([kind, g], k) => `<i class="${kind}${(kind === 'up' || kind === 'hook') && roof && k > 0 ? ' side' : ''}">${g}</i>`).join('');
    return `<span class="vk${cap ? ' cap' : ''}">${base}${marks}</span>`;
  };
  return text => [...text.normalize('NFC')].map(letter).join('');
})();
