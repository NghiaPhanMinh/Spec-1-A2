/* =========================================================================
   AFGHANISTAN: loose pieces beside the text and on the desk
   (wired up in publication.js; their look is in custom/afghanistan/pieces.css)

   walls   a sheet of squared paper: the years the walls went up
   swatch  a polaroid of chadari (burqa) mesh
   law     the Criminal Procedural Regulations card; opened, the full page

   No official English text of the 2026 regulations has been published.
   The opened page therefore summarises the provisions as news reports
   describe them, and quotes only the few words those reports quote.
   ========================================================================= */
const afghanPieces = (() => {
  const years = [
    ['2021', 'secondary school, closed to girls'],
    ['2022', 'universities'],
    ['2023', 'beauty salons'],
    ['2024', 'faces, then voices'],
    ['2026', 'a new penal code']
  ];
  // A line that only climbs: one point a year.
  const points = years.map((_, i) => [8 + i * 21, 34 - i * 6.5]);
  const walls = `<div class="squared">
      <h3>the walls go up.</h3>
      <ol>${years.map(([y, what]) => `<li><b>${y}</b> – ${what}</li>`).join('')}</ol>
      <svg viewBox="0 0 100 40" aria-hidden="true"><polyline points="${points.join(' ')}"/>${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</svg>
    </div>`;

  const swatch = `<div class="polaroid">
      <div class="mesh" aria-hidden="true"></div>
      <p class="label">Swatch No. 01 — Chadari blue</p>
      <p class="thought">a whole world, through this.</p>
    </div>`;

  const head = `<h3>Criminal Procedural Regulations</h3>
      <h4>for Courts · Article 32</h4>
      <small>Reported excerpts &amp; summary · issued Jan 2026</small>`;
  const face = `<div class="law-card">${head}
      <p>Harm is recognised only when it is visible:<br>a fracture, an open wound, a bruise.<br>Maximum penalty: <span class="ring">15 days</span>.</p>
      <p class="thought">and everything that leaves no mark?</p>
    </div>`;

  const page = `<div class="law-page">
      <h3>Criminal Procedural Regulations for Courts</h3>
      <h4>Decree No. 12 · 119 articles</h4>
      <small>Reported provisions &amp; research summary &nbsp;/&nbsp; signed January 2026</small>
      <p class="thought big">and everything that leaves no mark?</p>
      <section class="marked">
        <b>Art. 32. A husband who beats his wife.</b>
        <p>Punishable only when the beating leaves a visible injury, such as a cut, a wound or a bruise.</p>
        <p>Maximum penalty: <span class="ring">15 days</span> in prison, and only if the wife can prove her case before a judge.</p>
        <i class="query" aria-hidden="true">?</i>
      </section>
      <section>
        <b>Punishment at home.</b>
        <p class="under">Husbands and heads of household may decide on punishments and carry them out in their own homes.</p>
      </section>
      <section>
        <b>Leaving without permission.</b>
        <p>A wife who stays at her father’s house without her husband’s permission faces <mark>three months</mark> in prison. So do relatives who do not return her to him.</p>
      </section>
      <section>
        <b>Punishment by rank.</b>
        <p>Religious scholars and “high-ranking people” receive a warning from a judge. “Average people of society” face prison. “The lower classes” face corporal punishment.</p>
      </section>
      <section>
        <b>What it leaves out.</b>
        <p>The code does not explicitly prohibit psychological or sexual violence against women.</p>
      </section>
      <small class="foot">No official English text has been published. These provisions are summarised from news reports of the decree; quotation marks show the decree’s words as those reports quote them.</small>
    </div>`;

  const sources = [
    ['https://www.nbcnews.com/world/asia/afghanistans-new-penal-code-sets-15-days-prison-wife-beating-5-months-rcna260928', 'AP via NBC News, Feb 2026'],
    ['https://feminist.org/news/taliban-criminal-code-authorizes-beating-of-wives-as-long-as-it-does-not-break-bones/', 'Feminist Majority Foundation'],
    ['https://spia.princeton.edu/news/taliban-legal-system-and-2026-criminal-procedural-regulations', 'Princeton SPIA'],
    ['https://www.jurist.org/news/2026/02/taliban-new-penal-code-legalizes-domestic-violence-against-women/', 'JURIST']
  ];
  const law = {
    face, page, sources,
    caption: 'In 2026 a new decree set out how courts in Afghanistan punish crimes. Violence against a wife counts only when it shows on her body.'
  };
  return { walls, swatch, law };
})();
