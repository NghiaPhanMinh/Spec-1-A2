// noprotect
// India: my generative piece (A2)
//
// MY PLAN
// 1. Idea: the famous monuments of India, built out of a woman's saree. Everyone looks at the building, nobody asks about her.
//    The Taj Mahal is a tomb for a woman who died giving birth. Behind the windows of the Hawa Mahal, women could see but not be seen.
// 2. What repeats: Indian patterns on the fabric.
// 3. What is different every time? The monument (seven of them, never the same twice in a row), the patterns, the colours, the folds, the land.
// 4. What moves: a hand makes the picture. First a pencil sketch, then the land in wide wet strokes, then every piece of the
//    monument in one loose colour, and at last the patterns of the saree with a small brush. The finished picture stays, with only the wind.
//    You hear the wet brush, then the cloth flying round the building (both recorded by our group), and then it is quiet.
// 5. Which of my group's tools do I use? Maxie's watercolour wash and torn edge.
// 6. How it opens: the written card on the page, like the lake on our Iceland page. It plays only while it is open.
//
// Code written with AI help (Claude). "New" = new fabrics, drawn again. A click on the picture turns the postcard over (postcard.js) (?seed=7 in the URL gives the same one).

// CONFIG: the knobs that matter
const CONFIG = {
  pleats: 1,
  wind: 3,
  speed: 1,      // 2 = the animation runs twice as fast
  torn: 1,
  palluW: 620,
  pal: { cream: '#DFD2C2', straw: '#CAB277', clay: '#946C52', wood: '#74503D', brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F', brass: '#C3AD5D', rose: '#BE847F' }
};
const W=1920,H=1080,CX=960,B=780;
let S,ZH,ZV,PALE=[],RICH=[],STR=[],L={},MAIN,LOOK;
let pages=[],jobs=[],own=[],clock=0,washing=0,number=0,gust=0;   // pages = pictures of the page still to paint, jobs = steps of the first of them, own = steps of the visitor's picture, clock = seconds into the animation, number = the picture's number, gust = the second of the next sound of cloth
let painting=false,resting=false,layersOf;   // painting = the visitor's picture is not on the page yet, resting = it only lies there, layersOf = the number of the saree in the layers (-1 = the land of the page)
const STILL=matchMedia('(prefers-reduced-motion: reduce)').matches;   // some people switch animation off

// small helpers
const P=k=>CONFIG.pal[k];
const times=(n,f)=>Array.from({ length:n }).forEach((_,i)=>f(i));
const pick=a=>a[floor(random(a.length))];
const rgba=(h,a)=>'rgba('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))+','+a+')';
const mk=(w,h)=>{ const g=createGraphics(w,h);g.pixelDensity(1);return g;};
const path=(c,pts,open)=>{ c.beginPath();pts.forEach((p,i)=>i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));if (!open) c.closePath();};
const dc=g=>g.drawingContext;
const panel=(g,x0,y0,x1,y1,pat,n,o)=>drape(g,Object.assign({ y0,y1,xl:()=>x0,xr:()=>x1,pat,n },o));
const PAPER='#EDE4D3',LAYERS=['back','sky','hills','trees','fields','ground','bld','pallu','over','none'];
const soft=(a,b,x)=>{ const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k);};   // 0 to 1, slow at both ends
const ZO={ fixed:true,torn:1,shade:.4 };

const el=id=>document.getElementById(id),stage=el('stage'),asked=new URLSearchParams(location.search).get('seed');
// the number of a picture also says which monument it is: the rest after dividing by 7. So the same number always gives the same picture
const of=seed=>MONUMENTS[seed % MONUMENTS.length],numberFor=k=>floor(Math.random()*140000)*MONUMENTS.length+k;
// the browser remembers what it showed last, so a reload always brings other monuments (some browsers do not allow it, then it starts at 0)
const remember=(key,change)=>{ let v=0;try { v=change(Number(localStorage.getItem(key)) || 0);localStorage.setItem(key,v);} catch (e) { v=change(floor(Math.random()*6));}return v;};
const turn=remember('turn',last=>last+1) % 2*3,others=[1,2,3].sort(()=>Math.random()-.5);   // the three monuments on the page this time: 1 to 3, after a reload 4 to 6
const free=[0,1,2,3].map(i=>i && i+3-turn);   // the four that do not lie there: one of these is for the visitor, never the same twice in a row
// the two arts that share the postcard: the monuments (this file) and the Diwali sky (diwali.js)
const SAREE={ name:'Your own saree creation',kind:'Saree',seed:()=>numberFor(free[remember('monument',last=>(last+1+floor(Math.random()*3)) % 4)]),label:'A famous monument of India, painted in the patterns of saree fabric' };
const SKY={ name:'Colour the sky',kind:'Sky',seed:()=>Date.now()%1e9,label:'A Diwali sky full of brush strokes. Below it, women in brown sweep, cook, carry water and light the lamps' };   // the clock as a number: no sky comes back
let art=SAREE;
const newSeed=()=>asked === null ? art.seed() : Number(asked);
// a card is clicked: the first time a new picture is painted, after that the visitor's own picture is still there
function openArt(a) {
  art=a;jobs=[];el('name').textContent=a.name;el('taj').ariaLabel=a.label;openView(stage);paper();
  if (!a.kept) { Postcard.blank();prepare(newSeed());return;}
  number=a.number;title();Postcard.restore(a.mail);resting=a === SKY || layersOf !== number;drawingContext.drawImage(a.kept,0,0);loop();
}
// the postcard is closed: what the visitor made is finished and goes onto the page, over the words of the card they clicked.
// The idea and the way it works come from our Afghanistan page (pin() in studio.js, by jjadeu)
function pin() {
  own=[];gust=Infinity;if (pages.length) loop();   // a picture finished at once makes no sound
  if (!painting) return;
  painting=false;
  if (art === SKY) Diwali.finish(drawingContext);
  else { clock=max(clock,END+.1);show(clock);}
  const copy=(w,h)=>{ const v=document.createElement('canvas');v.width=w;v.height=h;return v;},card=el(art === SKY ? 'sky' : 'open');
  if (!art.kept) { art.kept=copy(W,H);card.prepend(copy(1200,round(1200*card.offsetHeight/card.offsetWidth)));card.classList.add('made');}
  art.kept.getContext('2d').drawImage(drawingContext.canvas,0,0);art.number=number;art.mail=Postcard.state();
  Postcard.small(card.querySelector('canvas'),art.kept);card.ariaLabel='Your picture: '+el('number').textContent+'. Open it again';
}
function setup() {
  const cnv=createCanvas(W,H);
  pixelDensity(1);cnv.parent('taj');noLoop();
  // the pictures on the page: drawn once, when the reader gets near them
  const eye=new IntersectionObserver(es=>es.forEach(e=>{
    if (e.isIntersecting) { eye.unobserve(e.target);pictures(e.target);}
  }),{ rootMargin:'600px' });
  document.querySelectorAll('.postcard, .cluster, .night').forEach(b=>eye.observe(b));
  el('open').onclick=()=>openArt(SAREE);el('sky').onclick=()=>openArt(SKY);
  el('again').onclick=()=>{ if (!own.length && !Postcard.isBusy()) { washing=14;prepare(newSeed());}};
  el('take').onclick=()=>{ if (!own.length) Postcard.keep(number);};
  stage.addEventListener('close',pin);
}
// the pictures on the page: finished Diwali skies (data-sky = the number, empty = another one every time), or one painted land with
// finished monuments: data-monument = which one, empty = three others after every reload. Every time in another saree
function pictures(board) {
  const keep=p=>{ p.getContext('2d').drawImage(drawingContext.canvas,0,0,p.width,p.height);p.style.background='none';};
  board.querySelectorAll('[data-sky]').forEach(p=>pages.push(()=>[...Diwali.steps(Number(p.dataset.sky) || SKY.seed(),true),()=>{ Diwali.draw(drawingContext);keep(p);}]));
  board.querySelectorAll('[data-monument]').forEach((p,i)=>{
    const k=p.dataset.monument === '' ? turn+others[i] : Number(p.dataset.monument),land=()=>[()=>{ layersOf=null;fresh(31,LAYERS);},landscape,finish,()=>{ layersOf=-1;}];
    if (p.dataset.monument === '') p.parentElement.dataset.closer=p.parentElement.ariaLabel=MONUMENTS[k].line;
    pages.push(()=>{ layers();return [...(layersOf === -1 ? [] : land()),()=>{ MON=MONUMENTS[k];fresh(numberFor(k),['bld','pallu','ground']);},makePatterns,()=>planting(MON.plants),building,makePallu,
      ()=>{ ['sky','hills','trees','fields','bld','ground','pallu','over'].forEach(n=>drawingContext.drawImage(L[n].canvas,0,0));keep(p);}];});
  });
  loop();
}
const paper=()=>{ drawingContext.fillStyle=PAPER;drawingContext.fillRect(0,0,W,H);};
const layers=()=>{ if (!L.sky) { LAYERS.forEach(k=>L[k]=mk(W,H));S=mk(W,H);}};
// the same seed gives the same saree
const fresh=(seed,list)=>{ randomSeed(seed);noiseSeed(seed);times(5,()=>random());list.forEach(k=>L[k].clear());[...PALE,...RICH,ZH,ZV].forEach(g=>g && g.remove());PALE=[];RICH=[];ZH=ZV=null;makeFolds();};   // (p5 stops if the same fabric is removed twice)
const title=()=>{ el('number').textContent=own.length ? 'Mixing the colours…' : (art === SAREE ? of(number).name+', '+of(number).city+'. ' : '')+art.kind+' no. '+number;};
// a new picture, in small steps (one per frame) so the page never freezes
function prepare(seed) {
  number=seed;Postcard.fresh(seed,art.kind);painting=resting=false;
  if (art === SKY) own=Diwali.steps(seed);
  else { layers();own=[()=>{ MON=of(seed);layersOf=seed;fresh(seed,LAYERS);},makePatterns,landscape,()=>planting(MON.plants),building,makePallu,finish,...DRAWING,()=>{ clock=STILL ? END+3 : 0;gust=0;}];}
  own.push(()=>{ painting=true;title();});title();loop();
}
// the next steps of a picture: as many as fit in 30 milliseconds, at least one. A step may give back smaller steps
const step=(list,end=performance.now()+30)=>{
  paper();const more=list.shift()();if (Array.isArray(more)) list.unshift(...more);
  if (list.length && performance.now() < end) step(list,end);
};
function draw() {
  if (washing) { washing--;drawingContext.fillStyle=rgba(PAPER,.25);drawingContext.fillRect(0,0,W,H);return;}   // the old picture washes away
  if (own.length) { step(own);return;}   // the visitor's picture always goes first
  if (!stage.open && pages.length) {   // then the pictures of the page, one after another. One that was interrupted starts again
    if (!jobs.length) jobs=pages[0]();
    step(jobs);if (!jobs.length) pages.shift();
    return;
  }
  if (!stage.open || resting) { noLoop();return;}
  if (art === SKY) { if (Diwali.draw(drawingContext)) noLoop();return;}   // a finished sky stays
  clock += min(deltaTime,300)/1000*CONFIG.speed;   // a slow computer skips a little instead of painting slower
  show(clock);heard();
  if (STILL) noLoop();
}
// what you hear: the wet brush while the paint goes on, then single gusts of cloth, never two the same, until the first wind has passed
function heard() {
  if (STILL || typeof paperSounds === 'undefined') return;   // (the sounds come from the internet)
  paperSounds.hold('water-brush',clock > 1.4 && clock < 13);   // it fades by itself once this is no longer called
  if (clock < gust || clock > END+2) return;
  paperSounds.tool('cloth',{ gain:clock < 10 ? 0 : .45+Math.random()*.2,rate:.85+Math.random()*.3 });   // the first one is silent: it only fetches the sound in time
  gust=max(10.5,clock+.8+Math.random()*1.1);
}
// one moment of the picture, t seconds in
function show(t) {
  const c=drawingContext,wind=CONFIG.wind*(STILL ? 0 : soft(END-3,END+2,t)),sway=(y,a,f)=>a*sin(t*f+y*.011),done=t > END;
  paintLand(c,t);
  const [bld,pal]=done ? [L.bld.canvas,L.pallu.canvas] : paintMonument(t);
  // (loops need their { } here: the p5 editor adds its own line before every loop)
  if (wind) {
    for (let y=96;y < B;y += 4) { c.drawImage(bld,380,y,1160,4,380+wind*(B-y)/(B-96)*(sway(y,.6,.9)+sway(y,.4,.4)),y,1160,4);}
  } else c.drawImage(bld,0,0,W,B,0,0,W,B);
  c.drawImage(bld,0,B,W,H-B,0,B,W,H-B);
  uncover(c,COATS.plants,t);
  for (let y=762;y < H;y += 4) { c.drawImage(pal,400,y,1120,4,400+7/3*wind*max(0,y-790)/300*sway(y,1,1.1),y,1120,4);}
  c.globalAlpha=soft(0,4,t);c.drawImage(L.over.canvas,0,0);c.globalAlpha=1;
}

// ---------- finish: paper grain, vignette ----------
function finish() {
  const c=dc(L.over),tc=document.createElement('canvas'),tx=tc.getContext('2d'),im=tx.createImageData(128,128);
  tc.width=tc.height=128;
  times(16384,i=>{ const d=random() < .5;im.data.set([d ? 30 : 255,d ? 18 : 250,d ? 12 : 240,random(0,d ? 15 : 17)],i*4);});
  tx.putImageData(im,0,0);c.fillStyle=c.createPattern(tc,'repeat');c.fillRect(0,0,W,H);
  const v=c.createRadialGradient(CX,500,380,CX,540,1250);
  v.addColorStop(0,'rgba(26,13,11,0)');v.addColorStop(1,'rgba(26,13,11,.42)');
  c.fillStyle=v;c.fillRect(0,0,W,H);
}
