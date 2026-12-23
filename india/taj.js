// noprotect
// India: my two generative pieces on the page (A2). This file starts them and shows them.
//
// 1. "Blending in" (blending.js): a saree over the wall of a village home. In its pattern women are working, but you only see them when you look closer.
// 2. The Diwali sky (diwali.js).
// Each has a written card on the page that opens it, like the lake on our Iceland page. It plays only while it is open.
//
// Code written with AI help (Claude). "Take new one" = another picture. A click on the picture turns the postcard over (postcard.js) (?seed=7 in the URL gives the same one).

// CONFIG: the knobs that matter
const CONFIG = {
  speed: 1,      // 2 = the saree is painted twice as fast
  pal: { cream: '#DFD2C2', straw: '#CAB277', clay: '#946C52', wood: '#74503D', brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F', brass: '#C3AD5D', rose: '#BE847F' }
};
const W=1920,H=1080;
let pages=[],jobs=[],own=[],washing=0,number=0;   // pages = pictures of the page still to paint, jobs = steps of the first of them, own = steps of the visitor's picture, number = the picture's number
let painting=false,resting=false;   // painting = the visitor's picture is not on the page yet, resting = it only lies there
const STILL=matchMedia('(prefers-reduced-motion: reduce)').matches;   // some people switch animation off

// small helpers
const P=k=>CONFIG.pal[k];
const times=(n,f)=>new Uint8Array(max(0,n)).forEach((_,i)=>f(i));
const pick=a=>a[floor(random(a.length))];
const rgba=(h,a)=>'rgba('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))+','+a+')';
const mk=(w,h)=>{ const g=createGraphics(w,h);g.pixelDensity(1);return g;};
const path=(c,pts,open)=>{ c.beginPath();pts.forEach((p,i)=>i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));if (!open) c.closePath();};
const dc=g=>g.drawingContext;
const PAPER='#EDE4D3';
const soft=(a,b,x)=>{ const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k);};   // 0 to 1, slow at both ends

const el=id=>document.getElementById(id),stage=el('stage'),asked=new URLSearchParams(location.search).get('seed');
// the browser remembers what it showed last, so a reload always brings other sarees (some browsers do not allow it, then it starts anywhere)
const remember=(key,change)=>{ let v=0;try { v=change(Number(localStorage.getItem(key)) || 0);localStorage.setItem(key,v);} catch (e) { v=change(Math.floor(Math.random()*5000));}return v;};
// every saree has the next number: its scene, its colours and its place come back only after all the others
const nextSaree=(()=>{ let n=remember('saree',last=>last || Math.floor(Math.random()*5000));return ()=>{ n++;remember('saree',()=>n);return n;};})();
// the two arts that share the postcard. paint = the file that makes it, words = printed on the back, theme and tale = beside the card (their look comes from our Vietnam page)
const SAREE={ name:'Find her in the cloth',kind:'Saree',paint:Blending,wake:Score.wake.saree,seed:nextSaree,label:'A saree hangs over the painted wall of a village home. In its pattern women are working, in the same cloth',words:'Everyone admires the cloth.<br>Look closer: she is in it.<br>Give her the credit.',
  theme:'The hands that made it<i>admired, and never asked about</i>',
  tale:'First you see the Mandana on the wall, then the cloth, so rich that it stops you. You do not see her. Look closer: the women are working inside the pattern, in the same colours as the cloth. What she makes impresses everyone who passes by. She herself goes unnoticed, and almost no one asks who made it.' };
const SKY={ name:'Find her under the sky',kind:'Sky',paint:Diwali,wake:Score.wake.sky,seed:()=>Date.now()%1e9,label:'A Diwali sky full of brush strokes. Below it, women in brown sweep, cook, carry water and light the lamps',words:'Everyone looks up at the sky.<br>Look down: she made this night.<br>Give her the credit.',
  theme:'The work below the sky<i>every year, before anyone looks up</i>',
  tale:'Everyone looks up at the colours and the lights. Look down: the women wear the same brown as the earth. They sweep, scrub, cook, carry the water and light the lamps, so that the festival goes smoothly. The heaviest work is theirs, and even at home it goes unnoticed. People say it is just what she has to do.' };   // seed = the clock as a number: no sky comes back
let art=SAREE;
const newSeed=()=>asked === null ? art.seed() : Number(asked);
// a card is clicked: the first time a new picture is painted, after that the visitor's own picture is still there
function openArt(a) {
  art=a;jobs=[];Notes.clear();a.wake();el('name').textContent=a.name;el('taj').ariaLabel=a.label;stage.querySelector('.pc-cta').innerHTML=a.words;stage.querySelector('.pc-story .pc-theme').innerHTML=a.theme;stage.querySelector('.pc-story .pc-tale').textContent=a.tale;openView(stage);paper();
  if (!a.kept) { Postcard.blank();prepare(newSeed());return;}
  number=a.number;title();Postcard.restore(a.mail);resting=true;drawingContext.drawImage(a.kept,0,0);Notes.tick(a.notes,Infinity);Score.tick(a.score,Infinity);
}
// the postcard is closed: what the visitor made is finished and goes onto the page, over the words of the card they clicked.
// The idea and the way it works come from our Afghanistan page (pin() in studio.js, by jjadeu)
function pin() {
  if (own.length && art === SAREE) Blending.free();
  own=[];Notes.clear();Score.stop();if (pages.length) loop();
  if (!painting) return;
  painting=false;art.paint.finish(drawingContext);
  const copy=(w,h)=>{ const v=document.createElement('canvas');v.width=w;v.height=h;return v;},card=el(art === SKY ? 'sky' : 'open');
  if (!art.kept) { art.kept=copy(W,H);card.prepend(copy(1200,round(1200*card.offsetHeight/card.offsetWidth)));card.classList.add('made');}
  art.kept.getContext('2d').drawImage(drawingContext.canvas,0,0);art.number=number;art.mail=Postcard.state();art.notes=art.paint.notes();art.score=art.paint.score();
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
  Tools.learn(Blending.motifs());   // the chalk on the page draws the motifs of my wall
}
// the pictures on the page, all finished and others after every reload: data-saree = a saree, data-sky = a Diwali sky (or the one with this number)
function pictures(board) {
  const keep=p=>{ p.getContext('2d').drawImage(drawingContext.canvas,0,0,p.width,p.height);p.style.background='none';};
  board.querySelectorAll('[data-sky]').forEach(p=>pages.push(()=>[...Diwali.steps(Number(p.dataset.sky) || SKY.seed(),true),()=>{ Diwali.draw(drawingContext);keep(p);}]));
  board.querySelectorAll('[data-saree]').forEach(p=>{ const n=nextSaree();pages.push(()=>[...Blending.steps(n,true),()=>{ Blending.draw(drawingContext);keep(p);}]);});
  loop();
}
const paper=()=>{ drawingContext.fillStyle=PAPER;drawingContext.fillRect(0,0,W,H);};
const CALLED={ clay:'clay brown',wood:'wood brown',brick:'brick brown',soot:'soot black',red:'madder red',moss:'moss green',rose:'dusty rose' };   // the others are called what they are
const title=()=>{ el('number').innerHTML=own.length ? 'Mixing the colours…' : art.about;};
// a new picture, in small steps (one per frame) so the page never freezes
function prepare(seed) {
  Notes.clear();Score.stop();number=seed;Postcard.fresh(seed,art.kind);painting=resting=false;
  own=[...art.paint.steps(seed),()=>{
    painting=true;const [a,b,where]=art.paint.about();
    art.about=`In ${CALLED[a] || a} and ${CALLED[b] || b}<small>${art.kind.toLowerCase()} no. ${seed}, ${where}</small>`;title();}];title();loop();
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
  const done=art.paint.draw(drawingContext);
  const t=done ? Infinity : art.paint.now();
  Notes.tick(art.paint.notes(),t);Score.tick(art.paint.score(),t);   // each note comes when its thing is painted, and the strokes play the sounds
  if (done) noLoop();   // a finished picture stays
}
