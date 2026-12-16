// noprotect
// India: my generative piece (A2)
//
// MY PLAN
// 1. Idea: the Taj Mahal built out of a woman's sari. Beautiful outside, tragic inside.
//    It is a tomb for a woman who died giving birth. It stands for women all over India.
// 2. What repeats: Indian patterns on the fabric.
// 3. What is different every time it opens? Which patterns and colours go where, the folds, the land.
// 4. What moves: the land is painted first. Then the sari flows up the path, like the water in front of the real
//    Taj Mahal, and winds itself into the walls and the dome. Two more streams wind the four towers and fly off
//    to the sides. The finished picture stays, with only the wind.
// 5. Which of my group's tools do I use? Maxie's watercolour wash and torn edge.
// 6. How it opens: the written card on the page, like the lake on our Iceland page. It plays only while it is open.
//
// Code written with AI help (Claude). "New" or a click on the picture = new fabrics, built again (?seed=7 in the URL gives the same one).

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
let S,ZH,ZV,PALE=[],RICH=[],STR=[],L={},MAIN,SIDE,LOOK;
let jobs=[],clock=0,washing=0,number=0;   // jobs = drawing still to do, clock = seconds into the animation, number = the saree's number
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
const PAPER='#EDE4D3',LAYERS=['back','sky','hills','trees','fields','ground','bld','pallu','over','tmp','none'];
const soft=(a,b,x)=>{ const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k);};   // 0 to 1, slow at both ends
const ZO={ fixed:true,torn:1,shade:.4 };

const el=id=>document.getElementById(id),stage=el('stage'),asked=new URLSearchParams(location.search).get('seed');
const newSeed=()=>asked === null ? floor(Math.random()*1000000) : Number(asked);
function setup() {
  const cnv=createCanvas(W,H);
  pixelDensity(1);cnv.parent('taj');noLoop();
  // the pictures on the page: drawn once, when the reader gets near them
  const eye=new IntersectionObserver(es=>es.forEach(e=>{
    if (e.isIntersecting) { eye.unobserve(e.target);pictures(e.target);}
  }),{ rootMargin:'600px' });
  document.querySelectorAll('.board:has(canvas)').forEach(b=>eye.observe(b));
  el('open').onclick=()=>{ openView(stage);paper();prepare(newSeed());};
  el('again').onclick=el('taj').onclick=()=>{ if (!jobs.length) { washing=14;prepare(newSeed());}};
  el('take').onclick=()=>{ if (!jobs.length) saveCanvas('saree-'+number,'png');};
}
// the pictures on the page: one painted land, and the finished Taj Mahal in different fabrics (data-saree = its number)
function pictures(board) {
  layers();jobs.push(()=>fresh(31,LAYERS),landscape,finish);
  board.querySelectorAll('canvas').forEach(p=>jobs.push(
    ()=>{ fresh(Number(p.dataset.saree),['bld','pallu']);makePatterns();},building,makePallu,
    ()=>{
      const c=drawingContext;
      ['sky','hills','trees','fields','bld','ground','pallu','over'].forEach(k=>c.drawImage(L[k].canvas,0,0));
      p.getContext('2d').drawImage(c.canvas,0,0,p.width,p.height);p.style.background='none';
    }));
  loop();
}
const paper=()=>{ drawingContext.fillStyle=PAPER;drawingContext.fillRect(0,0,W,H);};
const layers=()=>{ if (!L.sky) { LAYERS.forEach(k=>L[k]=mk(W,H));S=mk(W,H);}};
// the same seed gives the same saree
const fresh=(seed,list)=>{ randomSeed(seed);noiseSeed(seed);times(5,()=>random());list.forEach(k=>L[k].clear());[...PALE,...RICH,ZH,ZV].forEach(g=>g && g.remove());PALE=[];RICH=[];ZH=ZV=null;makeFolds();};   // (p5 stops if the same fabric is removed twice)
// a new picture, in small steps (one per frame) so the page never freezes
function prepare(seed) {
  layers();number=seed;el('number').textContent='Saree no. '+seed;
  jobs.push(()=>fresh(seed,LAYERS),makePatterns,landscape,building,makePallu,finish,makeSkins,()=>{ clock=STILL ? END+3 : 0;startPainting();});
  loop();
}
function draw() {
  if (washing) { washing--;drawingContext.fillStyle=rgba(PAPER,.25);drawingContext.fillRect(0,0,W,H);return;}   // the old picture washes away
  if (jobs.length) { paper();jobs.shift()();return;}
  if (!stage.open) { noLoop();return;}
  clock += min(deltaTime,50)/1000*CONFIG.speed;
  show(clock);
  if (STILL) noLoop();
}
// one moment of the picture, t seconds in
function show(t) {
  const c=drawingContext,wind=CONFIG.wind*(STILL ? 0 : soft(END-3,END+2,t)),sway=(y,a,f)=>a*sin(t*f+y*.011),done=t > END;
  paintLand(c,t);
  const bld=done ? L.bld.canvas : paintBuilding(t);
  if (!done) carpet(c,t,-1);   // the cloth behind the building
  // (loops need their { } here: the p5 editor adds its own line before every loop)
  if (wind) {
    for (let y=96;y < B;y += 3) { c.drawImage(bld,260,y,1400,3,260+wind*(B-y)/(B-96)*(sway(y,.6,.9)+sway(y,.4,.4)),y,1400,3);}
  } else c.drawImage(bld,0,0,W,B,0,0,W,B);
  c.drawImage(bld,0,B,W,H-B,0,B,W,H-B);
  c.drawImage(paint(L.ground,LAND.ground,t),0,0);
  const pal=paint(L.pallu,LAND.pallu,t);
  for (let y=762;y < H;y += 3) { c.drawImage(pal,400,y,1120,3,400+7/3*wind*max(0,y-790)/300*sway(y,1,1.1),y,1120,3);}
  if (!done) carpet(c,t,1);    // the cloth in front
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
