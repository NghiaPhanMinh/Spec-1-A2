// Loose Marker extracted from the supplied sketch. English copy, no strikeouts.
function studio(id,seed){
let opts,measureCtx=document.createElement('canvas').getContext('2d')
for(const ch of id)seed=Math.imul(seed^ch.charCodeAt(0),16777619)
const rng=mulberry(seed), random=(a=1,b)=>b===undefined?rng()*a:a+rng()*(b-a)
const randomGaussian=(m=0,s=1)=>m+s*Math.sqrt(-2*Math.log(1-rng()))*Math.cos(random(6.283))
const noise=(x,y)=>.5+.4*Math.sin(x+y+seed%99)
const MARKER_STACK = '"Kiya Handwrite", "Reenie Beanie", cursive';
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function layoutMarker(W) {
  const m = opts.mess, s = opts.size, out = [];
  const margin = Math.max(24, W * .07), maxW = (W - margin * 2) * opts.width;
  const mw = (str, size) => { measureCtx.font = `${size}px ${MARKER_STACK}`; return measureCtx.measureText(str).width; };
  const lines = wrap(opts.text, w => mw(w, s) + [...w].length * s * .04, s * .46, maxW);
  const crossW = s * (.006 + opts.thick * .05);
  let y = margin + s * .85, t = 0, gi = 0;
  lines.forEach((words, li) => {
    // Readability first: words keep a steady baseline, size and spacing; the mess lives inside the letters.
    const slope = random(-.015, .015) * m, x0 = margin + random(0, s * .2) * m;
    const lineLean = random(.02, .1) * m;
    let x = x0;
    words.forEach(word => {
      const wordLean = lineLean + random(-.04, .05) * m, wordSize = 1 + random(-.04, .05) * m, wordLift = random(-1, 1) * s * .02 * m;
      const wx0 = x; let top = 1e9, bot = -1e9;
      for (const ch0 of [...word]) {
        // Vietnamese: draw the plain letter in the marker font, then add the accents as marker strokes
        const ch = ch0;
        const size = s * wordSize * (1 + random(-.06, .09) * (.3 + m));
        const sx = 1 + random(-.08, .09) * m, sy = 1 + random(-.05, .08) * m;
        const w = mw(ch, size) * sx;
        const dy = (noise(gi * .12, li * 9.1) - .5) * s * .14 * m + random(-1, 1) * s * .02 * m + wordLift;
        const gy = y + dy + (x - x0) * slope, dur = .05 + .09 * (w / s);
        out.push({ kind: 'text', ch,  x, y: gy, size, w, sx, sy, font: MARKER_STACK,
          lean: wordLean + random(-.04, .04) * m, rot: randomGaussian(0, .05 * m),
          weight: s * (.006 + opts.thick * .05) * random(.65, 1.4), gseed: Math.floor(random(1e9)), t0: t, dur });
        top = Math.min(top, gy - size * .62); bot = Math.max(bot, gy + size * .05);
        t += dur; gi++;
        x += w + s * (.02 + random(-.01, .035) * m);           // tight, even gaps inside a word
      }

      x += s * random(.36, .46); t += .12;                     // word gaps always clearly wider
    });
    t += .25;
    y += s * random(1.14, 1.22);                              // even line spacing, no collisions
  });
  return { items: out, height: Math.ceil(y - s * .35 + margin), t };
}

function wrap(text, widthOf, gap, maxW) {
  const lines = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push([]); continue; }
    let cur = [], curW = 0;
    for (const w of words) {
      const ww = widthOf(w), add = (cur.length ? gap : 0) + ww;
      if (cur.length && curW + add > maxW) { lines.push(cur); cur = [w]; curW = ww; }
      else { cur.push(w); curW += add; }
    }
    lines.push(cur);
  }
  return lines;
}

function drawText(ctx, gl, frac) {
  const rng = mulberry(gl.gseed);
  ctx.save();
  ctx.translate(gl.x, gl.y); ctx.rotate(gl.rot);
  if (frac < 1) { ctx.beginPath(); ctx.rect(-gl.size * .3, -gl.size * 1.6, (gl.w + gl.size * .6) * frac, gl.size * 2.8); ctx.clip(); }
  ctx.transform(gl.sx, 0, -gl.lean * gl.sx, gl.sy, 0, 0);
  ctx.font = `${gl.size}px ${gl.font}`;
  const dragA = rng() * Math.PI * 2;
  for (let p = 0; p < 3; p++) {
    const d = (rng() - .3) * gl.weight * .9;
    const ox = Math.cos(dragA) * d + (rng() - .5) * gl.weight * .3, oy = Math.sin(dragA) * d + (rng() - .5) * gl.weight * .3;
    ctx.lineWidth = gl.weight * (.55 + rng() * .5);
    ctx.fillText(gl.ch, ox, oy); ctx.strokeText(gl.ch, ox, oy);
  }

  if (!gl.noGrain) {                                    // dry-marker streaks (full gaps)
    ctx.globalCompositeOperation = 'destination-out';
    const n = Math.floor(gl.w * gl.size * .025 * opts.dry), a0 = rng() * Math.PI;
    for (let k = 0; k < n; k++) {
      const px = rng() * (gl.w + gl.weight) - gl.weight * .5, py = -rng() * gl.size * .95 + gl.size * .28;
      const len = 1 + rng() * gl.size * .07, ang = a0 + (rng() - .5) * .5;
      ctx.lineWidth = .3 + rng() * gl.weight * .22;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

const {sqrt,sin}=Math,lerp=(a,b,t)=>a+(b-a)*t
function torn(x0, y0, x1, y1, amp = 7) {
  const out = [];
  const edge = (a, b, n) => {
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = sqrt(nx * nx + ny * ny);
    for (let i = 0; i < n; i++) { const t = i / n, o = random(-amp, amp) + sin(t * 9 + random()) * amp * 0.6; out.push([lerp(a[0], b[0], t) + nx / L * o, lerp(a[1], b[1], t) + ny / L * o]); }
  };
  edge([x0, y0], [x1, y0], 50); edge([x1, y0], [x1, y1], 50); edge([x1, y1], [x0, y1], 50); edge([x0, y1], [x0, y0], 50);
  return out;
}
const pick=a=>a[Math.floor(random(a.length))]
const pen={mess:random(.25,.5),thick:random(.22,.38),dry:random(.12,.30),width:random(.82,.95),cross:0,style:'marker'}
function hand(text,size=8,red=false,ring=''){
 if(!text)return '<br>'
 opts={...pen,text,size:66*random(.96,1.04)}
 const items=layoutMarker(6000).items
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),last=items.at(-1)
 c.width=Math.ceil(last.x+last.w-420+32);c.height=88
 ctx.translate(16-420,12-420)
 ctx.strokeStyle=ctx.fillStyle=red?'#823730':'#321e18'
 for(let g of items)drawText(ctx,g,1)
 if(ring){
 let j=text.slice(0,text.lastIndexOf(ring)).replaceAll(' ','').length
 let x=items[j].x,w=items[j+ring.length-1].x+items[j+ring.length-1].w-x
 ctx.strokeStyle='#823730';ctx.lineWidth=random(2,3)
 ctx.beginPath();ctx.ellipse(x+w/2,456,w/2+9,28,random(-.1,.1),-.5,6.3);ctx.stroke()
 }
 return '<img class="ink" alt="'+text+'" style="width:'+c.width*size/66*pen.width+'cqw;height:'+size*1.32+'cqw" src="'+c.toDataURL()+'">'
}
function paperFill(wear){
 const c=document.createElement('canvas');c.width=c.height=180
 const ctx=c.getContext('2d'),pix=ctx.createImageData(180,180),density=random(16,32)*wear
 for(let i=0;i<pix.data.length;i+=4)pix.data.set([71,44,35,Math.max(0,randomGaussian(.45,.45)*density)],i)
 ctx.putImageData(pix,0,0)
 const edge=torn(.42,.42,99.58,99.58,wear>.95?.48:.085).map(([x,y])=>x.toFixed(2)+'% '+y.toFixed(2)+'%').join(',')
 return '--texture:url('+c.toDataURL()+');--cut:polygon('+edge+');--tint:'+pick(['#efe6d8','#f1e9db','#ebe0cd'])+';--fold:'+random(37,64)+'%;--fade:'+random(.86,.99)+';--slant:'+random(-6,6)+'deg;--offset:'+random(24,48)+'%;--tape:'+random(24,36)+'%;--wear:'+random(.1,.28)
}
return {hand,random,pick,paperFill}
}
