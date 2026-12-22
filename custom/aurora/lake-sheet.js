/* =========================================================================
   THE LAKE AT NIGHT  (Iceland)

   The fifth sheet on the Iceland desk opens the living aurora: custom/aurora/index.html,
   a dark lake seen from above with the aurora moving in it, painted with the same brush as
   the forest (custom/paint-it-yourself/brush.js). It runs in its own frame, so its p5 sketch
   (global mode) stays apart from the site's other sketches. It reuses the studio's look.

   lakeSheet(sheet) returns open() and remove().
   ========================================================================= */
// An old rangefinder camera, inked and toned like the kit (warm chrome, brown leather), its lens holding a little aurora.
const CAMERA = 'instant';   // or 'instant'
const cameraDefs = `
    <defs>
      <filter id="cam-ink" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>
      <filter id="cam-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="2" result="n"/><feColorMatrix in="n" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .04  0 0 0 -1.4 .9" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gr"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
      <linearGradient id="cam-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE6D8"/><stop offset=".45" stop-color="#DFD2C2"/><stop offset=".55" stop-color="#B49E7E"/><stop offset="1" stop-color="#E4D6BD"/></linearGradient>
      <linearGradient id="cam-chrome2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFE6D8"/><stop offset=".5" stop-color="#A88E6E"/><stop offset="1" stop-color="#DFD2C2"/></linearGradient>
      <pattern id="cam-leather" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#3a231c"/><circle cx="2" cy="2" r="1.5" fill="#2a1914"/><circle cx="5.5" cy="5" r="1.2" fill="#4a2e24"/></pattern>
      <filter id="cam-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="cam-soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
      <clipPath id="cam-lens"><circle cx="210" cy="158" r="55"/></clipPath>
      <radialGradient id="cam-glass" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#472C23"/><stop offset=".55" stop-color="#1A0D0B"/><stop offset="1" stop-color="#0d0605"/></radialGradient>
    </defs>
`;
function camera(kind = CAMERA) {
  if (kind === 'instant') return instantCamera();
  return `<svg viewBox="0 0 420 280" aria-hidden="true">${cameraDefs}
    <g filter="url(#cam-tooth)">
     <g filter="url(#cam-ink)" stroke="#1A0D0B" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
      <!-- top plate: rewind knob, the plate, shutter dial and the red release -->
      <rect x="58" y="22" width="52" height="26" rx="5" fill="url(#cam-chrome)"/>
      <path d="M64 26v18M72 26v18M80 26v18M88 26v18M96 26v18M104 26v18" stroke-width="1.2" opacity=".55"/>
      <rect x="268" y="16" width="64" height="32" rx="6" fill="url(#cam-chrome)"/>
      <path d="M274 21v22M282 21v22M290 21v22M298 21v22M306 21v22M314 21v22M322 21v22" stroke-width="1.2" opacity=".55"/>
      <rect x="342" y="20" width="26" height="28" rx="9" fill="#823730"/>
      <path d="M26 92 Q28 44 64 44 H356 Q394 44 394 92 Z" fill="url(#cam-chrome)"/>
      <!-- the body in brown leather, a chrome band below -->
      <rect x="22" y="88" width="376" height="150" rx="16" fill="url(#cam-leather)"/>
      <path d="M22 222 H398 V232 Q398 250 380 250 H40 Q22 250 22 232 Z" fill="url(#cam-chrome)"/>
      <!-- the windows: viewfinder and rangefinder -->
      <rect x="52" y="54" width="62" height="28" rx="4" fill="#1A0D0B"/>
      <path d="M58 60 l14 0 l-10 16 z" fill="#9FAE84" stroke="none" opacity=".55"/>
      <rect x="300" y="58" width="34" height="22" rx="4" fill="#1A0D0B"/>
      <circle cx="356" cy="69" r="7" fill="#C3AD5D"/>
      <!-- lugs for the strap -->
      <rect x="10" y="104" width="14" height="26" rx="4" fill="url(#cam-chrome2)"/>
      <rect x="396" y="104" width="14" height="26" rx="4" fill="url(#cam-chrome2)"/>
      <!-- the lens: chrome barrel, a ridged focus ring, the glass -->
      <circle cx="210" cy="158" r="102" fill="url(#cam-chrome2)"/>
      <circle cx="210" cy="158" r="86" fill="#2a1914"/>
      <circle cx="210" cy="158" r="86" fill="none" stroke="#946C52" stroke-width="10" stroke-dasharray="3 4.5"/>
      <circle cx="210" cy="158" r="70" fill="url(#cam-chrome)"/>
      <circle cx="210" cy="158" r="56" fill="url(#cam-glass)"/>
     </g>
     <!-- shading, as on an old printed illustration: shadow under the top plate and round the lens, a soft light on the chrome -->
     <g opacity=".5" filter="url(#cam-soft)">
      <rect x="30" y="92" width="360" height="14" fill="#0d0605"/>
      <circle cx="216" cy="166" r="104" fill="none" stroke="#0d0605" stroke-width="10"/>
      <path d="M70 52 H340" stroke="#FFF8EA" stroke-width="5" stroke-linecap="round"/>
      <path d="M60 230 H380" stroke="#FFF8EA" stroke-width="3" stroke-linecap="round"/>
     </g>
     <!-- what the glass sees: a soft glow of aurora, plum over green, and the window of the room -->
     <g clip-path="url(#cam-lens)">
      <ellipse cx="224" cy="176" rx="40" ry="20" fill="#9FAE84" opacity=".38" filter="url(#cam-soft)" transform="rotate(-18 224 176)"/>
      <ellipse cx="204" cy="150" rx="30" ry="12" fill="#734358" opacity=".45" filter="url(#cam-soft)" transform="rotate(-18 204 150)"/>
      <path d="M170 152 A44 44 0 0 1 206 118" fill="none" stroke="#EFE6D8" stroke-width="6" stroke-linecap="round" opacity=".6" filter="url(#cam-soft2)"/>
      <circle cx="240" cy="186" r="4" fill="#EFE6D8" opacity=".45"/>
     </g>
     <!-- the ink printed a hair off the colour -->
     <g fill="none" stroke="#823730" stroke-width="1.3" opacity=".35" transform="translate(2.5 1.5)" filter="url(#cam-ink)">
      <circle cx="210" cy="158" r="102"/><rect x="22" y="88" width="376" height="150" rx="16"/><path d="M26 92 Q28 44 64 44 H356 Q394 44 394 92"/>
     </g>
    </g>
  </svg>`;
}

// The other choice: an old instant camera; taking the shot pushes a print of the lake out of its slot.
function instantCamera() {
  return `<svg viewBox="0 0 420 330" aria-hidden="true">${cameraDefs}
    <g filter="url(#cam-tooth)">
     <!-- the print, half out of the slot (it slides further when the shot is taken) -->
     <g class="print" filter="url(#cam-ink)">
      <rect x="112" y="214" width="196" height="104" rx="2" fill="#EFE6D8"/>
      <rect x="124" y="226" width="172" height="72" fill="#2a1914"/>
      <path d="M140 270 Q175 238 210 250 T284 240" fill="none" stroke="#9FAE84" stroke-width="7" stroke-linecap="round" opacity=".8"/>
      <path d="M146 260 Q178 232 212 242 T280 230" fill="none" stroke="#734358" stroke-width="4" stroke-linecap="round" opacity=".6"/>
     </g>
     <g filter="url(#cam-ink)" stroke-linejoin="round" stroke-linecap="round">
      <!-- the viewfinder hump and the body -->
      <path d="M56 46 Q58 18 86 18 H150 Q172 18 176 46 Z" fill="url(#cam-chrome)"/>
      <rect x="28" y="42" width="364" height="190" rx="22" fill="url(#cam-chrome)"/>
      <path d="M28 132 H392 V210 Q392 232 370 232 H50 Q28 232 28 210 Z" fill="url(#cam-leather)"/>
      <path d="M40 124 H380" stroke="#823730" stroke-width="3"/><path d="M40 131 H380" stroke="#823730" stroke-width="1.4" opacity=".7"/>
      <!-- the slot the print comes out of -->
      <rect x="100" y="226" width="220" height="9" rx="3" fill="#0d0605"/>
      <!-- viewfinder window, the flash with its ribbed glass -->
      <rect x="84" y="28" width="62" height="12" rx="3" fill="#1A0D0B"/>
      <rect x="276" y="56" width="92" height="48" rx="6" fill="#EFE6D8"/>
      <path d="M286 60v40M296 60v40M306 60v40M316 60v40M326 60v40M336 60v40M346 60v40M356 60v40" stroke="#946C52" stroke-width="1.4" opacity=".6"/>
      <!-- the lens -->
      <circle cx="168" cy="136" r="78" fill="url(#cam-chrome2)"/>
      <circle cx="168" cy="136" r="62" fill="#2a1914"/>
      <circle cx="168" cy="136" r="62" fill="none" stroke="#946C52" stroke-width="9" stroke-dasharray="3 4.5"/>
      <circle cx="168" cy="136" r="48" fill="url(#cam-chrome)"/>
      <circle cx="168" cy="136" r="36" fill="url(#cam-glass)"/>
      <!-- the red button -->
      <circle cx="330" cy="162" r="17" fill="#823730"/>
      <circle cx="330" cy="162" r="9" fill="none" stroke="#5a221c" stroke-width="1.6"/>
     </g>
     <g opacity=".5" filter="url(#cam-soft)">
      <rect x="30" y="44" width="360" height="186" rx="22" fill="none" stroke="#472C23" stroke-width="7" opacity=".6"/>
      <rect x="36" y="134" width="350" height="12" fill="#0d0605"/>
      <circle cx="172" cy="142" r="80" fill="none" stroke="#0d0605" stroke-width="9"/>
      <path d="M60 56 H260" stroke="#FFF8EA" stroke-width="5" stroke-linecap="round"/>
     </g>
     <g>
      <ellipse cx="176" cy="146" rx="24" ry="11" fill="#9FAE84" opacity=".38" filter="url(#cam-soft)" transform="rotate(-18 176 146)"/>
      <path d="M144 134 A28 28 0 0 1 166 110" fill="none" stroke="#EFE6D8" stroke-width="4.5" stroke-linecap="round" opacity=".6" filter="url(#cam-soft2)"/>
     </g>
    </g>
  </svg>`;
}

// the day a shot is taken, as written on the print: 16 . 12 . 2026
const dayTaken = (d = new Date()) => [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(n => String(n).padStart(2, '0')).join(' . ');

function lakeSheet(sheet, { onShot } = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer studio lake';
  dialog.setAttribute('aria-label', 'The lake at night');
  dialog.innerHTML = `
    <div class="stage">
      <div class="easel"><div class="canvas"></div><i class="flash" aria-hidden="true"></i></div>
      <button class="camera" type="button" aria-label="Take the shot: save this lake as a picture">${camera()}<span class="shot-note">take the shot</span></button>
    </div>
    <div class="caption">
      <h2>The lake at night</h2>
      <p class="which lake-no" aria-live="polite"></p>
      <p>Touch the aurora: the gaps close while you hold them. That part is within your power. Press the camera to take the shot.</p>
      <div class="tools">
        <button class="new" data-stroke>New</button>
      </div>
      <button class="close" data-stroke>Back</button>
    </div>`;
  const holder = dialog.querySelector('.canvas');
  document.body.append(dialog);
  let frame = null;
  function open() {
    dialog.showModal();
    window.icelandSound?.open();
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = 'custom/aurora/index.html?embed&v=8';
      frame.title = 'The aurora reflected in a lake at night';
      frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
      holder.append(frame);
    }
  }
  // the same tools as "Paint it yourself": a new lake, and take the piece (save it as a picture)
  const win = () => frame?.contentWindow, no = dialog.querySelector('.lake-no');
  const api = () => win()?.lakeApi, label = () => { const n = api()?.seed(); if (n) no.textContent = 'Lake no. ' + n; };
  dialog.querySelector('.new').onclick = () => { api()?.fresh(); label(); };
  // the camera, drawn large beside the lake like the pencil on America's page: a flash, and a print of this
  // moment slides out and comes up slowly; it is handed to the page (onShot), where it lies once the lake is closed
  const cam = dialog.querySelector('.camera'), easel = dialog.querySelector('.easel'), stage = dialog.querySelector('.stage');
  // the pencil arrow from "take the shot" to the camera: the same hand as the arrows on the other pages (pencilArrows)
  const lead = document.createElement('canvas'), shotNote = cam.querySelector('.shot-note');
  lead.className = 'shot-lead'; lead.setAttribute('aria-hidden', 'true'); stage.append(lead);
  function pointAtCamera() {
    if (!dialog.open || typeof pencilArrows !== 'function') return;
    // where the two lie as laid out (the camera is turned and lifts on hover, the arrow stays put)
    const x0 = cam.offsetLeft + shotNote.offsetLeft + shotNote.offsetWidth + 8, y0 = cam.offsetTop + shotNote.offsetTop + shotNote.offsetHeight * .5;
    const x1 = cam.offsetLeft + cam.offsetWidth * .03, y1 = cam.offsetTop + cam.offsetHeight * .52;
    const pad = 30, l = Math.min(x0, x1) - pad, t = Math.min(y0, y1) - pad, w = Math.abs(x1 - x0) + 2 * pad, h = Math.abs(y1 - y0) + 2 * pad;
    Object.assign(lead.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
    pencilArrows(lead, [{ from: [x0 - l, y0 - t], to: [x1 - l, y1 - t], bow: .3 }], w, h);
  }
  const leadWatch = new ResizeObserver(() => requestAnimationFrame(pointAtCamera));
  leadWatch.observe(stage); leadWatch.observe(shotNote);
  cam.onclick = () => {
    const picture = api()?.shot?.(), seed = api()?.seed();
    if (!picture) return;                                       // still painting
    window.icelandSound?.shutter();
    [easel, cam].forEach(el => { el.classList.remove('shot'); void el.offsetWidth; el.classList.add('shot'); });
    setTimeout(() => {
      stage.querySelector('.developing')?.remove();
      const print = document.createElement('figure');
      print.className = 'developing';
      if (typeof paperSounds !== 'undefined') paperSounds.tool('photo-image');   // the print comes up
      print.innerHTML = `<img src="${picture}" alt=""><figcaption><b>${dayTaken()}</b>lake no. ${seed}</figcaption>`;
      stage.append(print);
      onShot?.(picture, seed);
    }, 380);
  };
  setInterval(() => { if (dialog.open) label(); }, 1000);
  // closed, the lake is let go, so nothing keeps painting behind the page
  function close() { dialog.close(); frame?.remove(); frame = null; stage.querySelector('.developing')?.remove(); sheet.focus({ preventScroll: true }); }
  dialog.addEventListener('close', () => window.icelandSound?.close());
  dialog.querySelector('.close').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => { if (e.target === dialog) close(); };
  return { open, remove: () => { window.icelandSound?.close(); dialog.remove(); } };
}
