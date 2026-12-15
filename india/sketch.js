// noprotect
// India: my generative piece (A2)
//
// MY PLAN
// 1. Idea: the Taj Mahal built out of a woman's sari. Beautiful outside, tragic inside.
//    It is a tomb for a woman who died giving birth. It stands for women all over India.
// 2. What repeats: Indian patterns on the fabric.
// 3. What is different every time it opens? Which patterns and colours go where, the folds, the land.
// 4. What moves: the cloth in the wind. LATER: tears fall and blur the painting.
// 5. Which of my group's tools do I use? Maxie's watercolour wash and torn edge.
//
// Code written with AI help (Claude). Keys (click the picture first): R = new version, S = save PNG.

// CONFIG: the knobs that matter
const CONFIG = {
  pleats: 1,
  wind: 3,
  torn: 1,
  palluW: 620,
  pal: { cream: '#DFD2C2', straw: '#CAB277', clay: '#946C52', wood: '#74503D', brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F', brass: '#C3AD5D', rose: '#BE847F' }
};
const W=1920,H=1080,CX=960,B=780;
let S,ZH,ZV,PALE=[],RICH=[],STR=[],L={},MAIN,LOOK,T0=0,startAt=0;

// small helpers
const P=k=>CONFIG.pal[k];
const times=(n,f)=>Array.from({ length:n }).forEach((_,i)=>f(i));
const pick=a=>a[floor(random(a.length))];
const rgba=(h,a)=>'rgba('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))+','+a+')';
const mk=(w,h)=>{ const g=createGraphics(w,h);g.pixelDensity(1);return g;};
const path=(c,pts,open)=>{ c.beginPath();pts.forEach((p,i)=>i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));if (!open) c.closePath();};
const dc=g=>g.drawingContext;
const panel=(g,x0,y0,x1,y1,pat,n,o)=>drape(g,Object.assign({ y0,y1,xl:()=>x0,xr:()=>x1,pat,n },o));
const ZO={ fixed:true,torn:1,shade:.4 };

function setup() {
  pixelDensity(1);createCanvas(W,H);frameRate(30);
  ['back','bld','ground','pallu','over','bldWet','palluWet'].forEach(k=>L[k]=mk(W,H));
  S=mk(W,H);
  const q=new URLSearchParams(location.search);   // for testing: ?seed=7&at=40 (at = seconds)
  startAt=Number(q.get('at') || 0);
  build(q.has('seed') ? Number(q.get('seed')) : floor(Math.random()*1000000));
}
function build(seed) {
  const t0=performance.now();
  randomSeed(seed);noiseSeed(seed);times(5,()=>random());console.log('seed',seed);
  Object.values(L).forEach(g=>g.clear && g.clear());L.done=false;
  [...PALE,...RICH,ZH,ZV].forEach(g=>g && g.remove());
  makeFolds();makePatterns();landscape();building();makePallu();makeStains();finish();
  T0=millis();
  console.log('ready ms',round(performance.now()-t0));
}
// wind: layers are only copied, in thin rows that sway a little
function draw() {
  stainStep(0);   // tears and blood are switched off for now
  const c=drawingContext,t=frameCount/30,sway=(y,a,f)=>a*sin(t*f+y*.011);
  c.drawImage(L.back.canvas,0,0);
  for (let y=96;y < B;y += 3) c.drawImage(L.bldWet.canvas,260,y,1400,3,260+CONFIG.wind*(B-y)/(B-96)*(sway(y,.6,.9)+sway(y,.4,.4)),y,1400,3);
  c.drawImage(L.bldWet.canvas,0,B,W,H-B,0,B,W,H-B);
  c.drawImage(L.ground.canvas,0,0);
  for (let y=762;y < H;y += 3) c.drawImage(L.palluWet.canvas,400,y,1120,3,400+7*max(0,y-790)/300*sway(y,1,1.1),y,1120,3);
  c.drawImage(L.over.canvas,0,0);
}
function keyPressed() {
  if (key.toLowerCase() === 'r') build(floor(Math.random()*1000000));
  if (key.toLowerCase() === 's') saveCanvas('india_taj','png');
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
