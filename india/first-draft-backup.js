// noprotect
// India: my generative piece (A2)
//
// MY PLAN
// 1. Idea: the Taj Mahal built out of a woman's sari. Beautiful outside, tragic inside.
//    It is a tomb for a woman who died giving birth. It stands for women all over India.
// 2. What repeats: Indian patterns on the fabric.
// 3. What is different every time it opens? Which patterns and colours go where, the folds, the land.
// 4. What moves: the cloth in the wind. LATER: tears and blood slowly seep through the fabric.
// 5. Which of my group's tools do I use? Maxie's watercolour wash and torn edge.
//
// Code written with AI help (Claude). Keys (click the picture first): R = new version, S = save PNG.

// CONFIG: the knobs that matter
const CONFIG = {
  pleats: 1,
  wind: 3,
  torn: 1,
  palluW: 620,
  pal: { cream: '#DFD2C2', card: '#EFE6D8', straw: '#CAB277', clay: '#946C52', wood: '#74503D', brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F', brass: '#C3AD5D', rose: '#BE847F', olive: '#6C673B', sage: '#9FAE84' }
};
const W=1920,H=1080,CX=960,B=780;
let S,ZH,ZV,PALE=[],RICH=[],STR=[],L={},MAIN;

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
  ['back','bld','ground','pallu','over'].forEach(k=>L[k]=mk(W,H));
  S=mk(W,H);
  const q=new URLSearchParams(location.search).get('seed');
  build(q !== null ? Number(q) : floor(Math.random()*1000000));
}
function build(seed) {
  const t0=performance.now();
  randomSeed(seed);noiseSeed(seed);console.log('seed',seed);
  Object.values(L).forEach(g=>g.clear());
  [...PALE,...RICH,ZH,ZV].forEach(g=>g && g.remove());
  makePatterns();landscape();building();makePallu();finish();
  console.log('ready ms',round(performance.now()-t0));
}
// wind: layers are only copied, in thin rows that sway a little
function draw() {
  const c=drawingContext,t=frameCount/30,sway=(y,a,f)=>a*sin(t*f+y*.011);
  c.drawImage(L.back.canvas,0,0);
  for (let y=96;y < B;y += 3) c.drawImage(L.bld.canvas,0,y,W,3,CONFIG.wind*(B-y)/(B-96)*(sway(y,.6,.9)+sway(y,.4,.4)),y,W,3);
  c.drawImage(L.bld.canvas,0,B,W,H-B,0,B,W,H-B);
  c.drawImage(L.ground.canvas,0,0);
  for (let y=762;y < H;y += 3) c.drawImage(L.pallu.canvas,0,y,W,3,7*max(0,y-790)/300*sway(y,1,1.1),y,W,3);
  c.drawImage(L.over.canvas,0,0);
}
function keyPressed() {
  if (key.toLowerCase() === 'r') build(floor(Math.random()*1000000));
  if (key.toLowerCase() === 's') saveCanvas('india_taj','png');
}

// ---------- watercolour tools: wash, deform, torn, shadow adapted from Maxie's asset kit ----------
function densify(pts,seg) {
  const o=[];
  pts.forEach((a,i)=>{ const b=pts[(i+1) % pts.length],k=max(1,floor(dist(a[0],a[1],b[0],b[1])/seg));times(k,t=>o.push([lerp(a[0],b[0],t/k),lerp(a[1],b[1],t/k)]));});
  return o;
}
function deform(pts,depth,v) {
  times(depth,()=>{
    const o=[];
    pts.forEach((a,i)=>{ const b=pts[(i+1) % pts.length],l=dist(a[0],a[1],b[0],b[1])*v*.22;o.push(a,[(a[0]+b[0])/2+randomGaussian()*l,(a[1]+b[1])/2+randomGaussian()*l]);});
    pts=o;
  });
  return pts;
}
// many see-through layers, mottled inside, darker pooled rim
function wash(g,pts,col,a,layers,v,rim) {
  const c=dc(g),base=deform(densify(pts,150),2,v),xs=base.map(p=>p[0]),ys=base.map(p=>p[1]);
  const x0=Math.min(...xs),y0=Math.min(...ys),bw=Math.max(...xs)-x0,bh=Math.max(...ys)-y0;
  c.fillStyle=rgba(col,a);
  times(layers,()=>{ path(c,deform(base,2,v*.8));c.fill();});
  c.save();path(c,base);c.clip();
  times(round(min(40,bw*bh/9000)),()=>{ c.fillStyle=random() < .5 ? 'rgba(239,230,216,.022)' : 'rgba(26,13,11,.03)';c.beginPath();c.ellipse(x0+random(bw),y0+random(bh),random(10,50),random(8,30),random(3),0,6.28);c.fill();});
  c.restore();
  if (rim) { c.strokeStyle=rgba(P('wood'),.14);c.lineWidth=2.2;path(c,deform(base,2,v*.3));c.stroke();}
}
// rectangle with torn, uneven edges
function torn(x0,y0,x1,y1,amp) {
  const out=[],edge=(a,b,n)=>{
    const nx=a[1]-b[1],ny=b[0]-a[0],l=Math.hypot(nx,ny);
    times(n,i=>{ const t=i/n,o=random(-amp,amp)+sin(t*9+random())*amp*.6;out.push([lerp(a[0],b[0],t)+nx/l*o,lerp(a[1],b[1],t)+ny/l*o]);});
  };
  edge([x0,y0],[x1,y0],24);edge([x1,y0],[x1,y1],10);edge([x1,y1],[x0,y1],24);edge([x0,y1],[x0,y0],10);
  return out;
}

// ---------- cloth swatches (a 480x480 tile, drawn twice side by side) ----------
function swatch(kind,ground,ink,ink2,al) {
  const g=mk(960,480),c=dc(g),a=rgba(ink,al),b=rgba(ink2,al);
  const dot=(x,y,r,col)=>{ c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();};
  const ring=(x,y,r,n,d,col)=>times(n,k=>dot(x+cos(k*TWO_PI/n)*d,y+sin(k*TWO_PI/n)*d,r,col));
  c.fillStyle=ground;c.fillRect(0,0,480,480);
  times(144,n=>{
    const i=n % 12,x=i*40+20,y=floor(n/12)*40+12+i % 2*20;
    if (kind === 'bandhani') { dot(x,y,1.6,b);ring(x,y,1.4,8,6,a);ring(x,y,1.3,12,12,a);}   // tie-dye: rings of tiny dots
    if (kind === 'buti') {   // block-printed flower on a stem
      ring(x,y,2.1,6,4.2,a);dot(x,y,1.7,b);c.strokeStyle=b;c.lineWidth=1.1;
      c.beginPath();c.moveTo(x,y+6);c.quadraticCurveTo(x+3,y+11,x,y+16);c.stroke();dot(x-3,y+11,1.5,b);dot(x+4,y+13,1.5,b);
    }
  });
  if (kind === 'leheriya') times(64,n=>{   // diagonal waves
    const k=n-32,m=((k % 5)+5) % 5;if (m === 4) return;
    c.strokeStyle=m === 2 ? b : a;c.lineWidth=[5,1.4,4,1.4][m];c.beginPath();
    for (let s=-8;s <= 488;s += 8) c[s < 0 ? 'moveTo' : 'lineTo'](s,s-k*16+4*sin(s*TWO_PI/48));
    c.stroke();
  });
  if (kind === 'jaal') times(289,n=>{   // lattice with a flower in each cell
    const i=n % 17,j=floor(n/17),x=i*30,y=j*30;c.strokeStyle=a;c.lineWidth=1.3;
    if ((i+j) % 2) { ring(x,y,1.9,5,4,a);dot(x,y,1.5,b);return;}
    [-1,1].forEach(d=>{ c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+4,y+16*d,x+26,y+14*d,x+30,y+30*d);c.stroke();});
  });
  if (kind === 'ikat') times(800,n=>{   // stepped diamonds with feathered edges
    const r=floor(n/10),ph=r % 8,hw=3+(ph < 4 ? ph : 8-ph)*3.6,mx=24+48*(n % 10);
    times(6,q=>{ const e=random(-1.5,1.5),v=random(-1.5,1.5);c.fillStyle=a;c.fillRect(mx-hw+e,r*6+q,2*hw+v-e,1);c.fillStyle=b;c.fillRect(mx-hw*.35,r*6+q,hw*.7,1);});
  });
  if (kind === 'check') times(20,k=>{   // plain woven check
    c.fillStyle=rgba(ink,al*.3);c.fillRect(k*48+10,0,12,480);c.fillRect(0,k*48+10,480,12);
    c.fillStyle=rgba(ink2,al*.7);c.fillRect(k*24+4,0,1,480);c.fillRect(0,k*24+4,480,1);
  });
  weave(c,random(.8,1.3));c.drawImage(g.canvas,0,0,480,480,480,0,480,480);
  return g;
}
// fine woven threads and slubs
function weave(c,k) {
  times(240,i=>{ c.fillStyle='rgba(30,15,10,'+random(.02,.09)*k+')';c.fillRect(0,i*2,480,1);c.fillStyle='rgba(255,250,240,'+random(.02,.08)*k+')';c.fillRect(i*2,0,1,480);});
}
// woven gold border: lines, temple triangles, dots (repeats every 16 px)
function zari(vert) {
  const g=mk(480,480),c=dc(g);
  c.fillStyle=P('red');c.fillRect(0,0,480,480);
  times(30,k=>{
    const y=k*16;c.fillStyle=rgba(P('brass'),.8);c.fillRect(0,y+1,480,1);c.fillRect(0,y+14,480,1);
    times(48,i=>{ c.beginPath();c.moveTo(i*10+1.5,y+9);c.lineTo(i*10+8.5,y+9);c.lineTo(i*10+5,y+3.5);c.fill();c.fillRect(i*10+4.4,y+11,1.4,1.4);});
  });
  weave(c,1.2);
  if (!vert) return g;
  const g2=mk(480,480);dc(g2).setTransform(0,1,1,0,0,0);dc(g2).drawImage(g.canvas,0,0);g.remove();
  return g2;
}
function makePatterns() {
  const kinds=['bandhani','leheriya','buti','jaal','ikat','check'],pi=shuffle(['rose','clay','red']);
  PALE=kinds.map(k=>swatch(k,P(pick(['cream','card'])),P(pi[0]),P(pick([pi[1],'olive'])),.62));
  RICH=kinds.map(k=>swatch(k,P(pick(['red','plum','brick'])),P(pick(['brass','rose','cream'])),P('brass'),.6));
  ZH=zari(false);ZV=zari(true);
  if (STR.length) return;
  const D='rgba(50,30,24,',Lt='rgba(255,248,236,';
  STR=[0,1,2,3].map(v=>{
    const cv=document.createElement('canvas'),c=cv.getContext('2d'),gr=c.createLinearGradient(0,0,64,0),hp=.22+v*.1;
    cv.width=64;cv.height=4;
    [[0,D+'.62)'],[.1,D+'.26)'],[hp,Lt+'.2)'],[hp+.2,Lt+'0)'],[.8,D+'.16)'],[1,D+'.6)']].forEach(([s,col])=>gr.addColorStop(s,col));
    c.fillStyle=gr;c.fillRect(0,0,64,4);return cv;
  });
}

// ---------- drape: one piece of pleated cloth ----------
// o: y0 y1 xl(t) xr(t) pat n round horiz fixed mask torn shade alpha thread
function drape(tg,o) {
  const c=dc(S),n=max(1,round(o.n*CONFIG.pleats)),ro=o.round,fx=o.fixed,pat=o.pat.canvas,xl=o.xl,xr=o.xr;
  const y0=round(o.y0),y1=round(o.y1),ns=random(100),am=(o.torn === undefined ? 4 : o.torn)*CONFIG.torn;
  // torn outline
  const jg=(i,a)=>(noise(i*.2+ns)-.5)*2*a+random(-.2,.2)*a;
  const N=max(2,ceil((y1-y0)/7)),nb=max(2,ceil(abs(xr(1)-xl(1))/7)),pl=[];
  times(N+1,i=>pl.push([xl(i/N)+jg(i,am),y0+(y1-y0)*i/N]));
  times(nb+1,i=>pl.push([lerp(xl(1),xr(1),i/nb),y1+jg(i+50,am)]));
  times(N+1,i=>pl.push([xr(1-i/N)+jg(i+99,am),y0+(y1-y0)*(1-i/N)]));
  times(nb+1,i=>pl.push([lerp(xr(0),xl(0),i/nb),y0+jg(i+150,am*.5)]));
  const wp=o.mask || (o.horiz ? pl.map(p=>[p[1],p[0]]) : pl),xs=wp.map(p=>p[0]),ys=wp.map(p=>p[1]);
  const bx0=max(0,floor(Math.min(...xs))-2),by0=max(0,floor(Math.min(...ys))-2),bx1=min(W,ceil(Math.max(...xs))+2),by1=min(H,ceil(Math.max(...ys))+2),bw=bx1-bx0,bh=by1-by0;
  c.clearRect(bx0,by0,bw,bh);c.save();path(c,wp);c.clip();c.save();
  if (o.horiz) c.transform(0,1,1,0,0,0);
  // pleats: uneven widths, edges wander down the cloth, the pattern runs on from fold to fold
  const u=[0],ox=[],sw0=[],oy=[],sv=[],wm=Math.max(...[0,.25,.5,.68,.85,1].map(t=>xr(t)-xl(t)))*(ro ? 1.35 : 1.06),o0=2*floor(random(240));let run=random(480);
  times(n,j=>{ u.push(u[j]+random(.5,1.6));oy.push(fx ? 0 : o0+2*floor(random(5)));sv.push(floor(random(4)));});
  times(n,j=>{ sw0.push(min(470,(u[j+1]-u[j])/u[n]*wm));ox.push(run % 480);run += sw0[j]+5;});
  for (let y=y0;y < y1;y += 2) {
    const t=(y-y0)/(y1-y0),a=xl(t),w=xr(t)-a;
    const bx=u.map((v,j)=>{ let f=v/u[n];if (ro) f=(sin((f-.5)*PI)+1)/2;return a+w*f+(j && j < n ? (noise(j*7.3+ns,y*.004)-.5)*w/n*.9 : 0);});
    for (let j=0;j < n;j++) {
      const xa=bx[j],pw=bx[j+1]-xa;if (pw < .5) continue;
      const sw=fx ? pw : sw0[j];
      const sx=fx ? 0 : ox[j];
      for (let x=0;x < (fx ? pw : 1);x += 480) c.drawImage(pat,sx,(oy[j]+y-y0) % 480,fx ? min(480,pw-x) : sw,2,xa+x,y,(fx ? min(480,pw-x) : pw)+.7,2.5);
      c.globalAlpha=min(1,(o.shade || 1)*(.4+.7*noise(j*3.1+ns,y*.012)));
      c.drawImage(STR[sv[j]],0,0,64,4,xa,y,pw+.7,2.5);c.globalAlpha=1;
    }
  }
  c.restore();
  if (ro) {
    const gr=c.createLinearGradient(bx0,0,bx1,0);
    [[0,.36],[.2,.02],[.3,0],[.62,0],[1,.44]].forEach(([s,a])=>gr.addColorStop(s,'rgba(50,30,24,'+a+')'));
    c.fillStyle=gr;c.fillRect(bx0,by0,bw,bh);
  }
  c.lineWidth=3;c.strokeStyle='rgba(71,44,35,.3)';path(c,wp);c.stroke();c.restore();
  // onto the target with a soft brown shadow
  const t=dc(tg);t.save();t.globalAlpha=o.alpha === undefined ? 1 : o.alpha;
  if (o.on) t.globalCompositeOperation='source-atop';   // paint only where there is cloth already
  t.shadowColor='rgba(71,44,35,.35)';t.shadowBlur=10;t.shadowOffsetX=4;t.shadowOffsetY=6;
  t.drawImage(S.canvas,bx0,by0,bw,bh,bx0,by0,bw,bh);t.restore();
  // loose threads along the edge
  if (o.threads === false) return;
  t.strokeStyle=o.thread || 'rgba(239,230,216,.8)';t.lineWidth=.8;
  wp.forEach(p=>{
    if (random() > .13) return;
    const d=Math.hypot(p[0]-(bx0+bx1)/2,p[1]-(by0+by1)/2) || 1,nx=(p[0]-(bx0+bx1)/2)/d,ny=(p[1]-(by0+by1)/2)/d,len=random(2,7);
    t.beginPath();t.moveTo(p[0],p[1]);t.quadraticCurveTo(p[0]+nx*len*.6+random(-2,2),p[1]+ny*len*.6,p[0]+nx*len+random(-3,3),p[1]+ny*len+random(-1,3));t.stroke();
  });
}
// running stitches (kantha): small uneven dashes along a line
function stitch(g,pts,col) {
  const c=dc(g);c.strokeStyle=rgba(col,.85);c.lineWidth=1.3;c.lineCap='round';
  pts.slice(1).forEach((b,i)=>{
    const a=pts[i],l=dist(a[0],a[1],b[0],b[1]);
    for (let d=random(3);d < l-6;d += random(8,11.5)) { const u=d/l,v=(d+random(4,7))/l;c.beginPath();c.moveTo(lerp(a[0],b[0],u)+random(-.6,.6),lerp(a[1],b[1],u)+random(-.6,.6));c.lineTo(lerp(a[0],b[0],v),lerp(a[1],b[1],v));c.stroke();}
  });
}

// ---------- landscape ----------
// soft cloudy patches, like pigment settling in wet paper
function mottle(c,light,dark,sc) {
  const cv=document.createElement('canvas'),x=cv.getContext('2d'),im=x.createImageData(192,108),ns=random(99);
  cv.width=192;cv.height=108;noiseDetail(5,.55);
  times(20736,i=>{ const v=noise(i % 192*sc+ns,floor(i/192)*sc)-.5;im.data.set(v > 0 ? [239,230,216,v*light*510] : [60,36,28,-v*dark*510],i*4);});
  noiseDetail(4,.5);x.putImageData(im,0,0);c.imageSmoothingQuality='high';c.drawImage(cv,0,0,W,H);
}
function landscape() {
  const g=L.back,c=dc(g),gg=L.ground,blob=(x,y,rx,ry)=>Array.from({ length:9 },(_,i)=>[x+rx*cos(i*.698),y+ry*sin(i*.698)]);
  const gr=c.createLinearGradient(0,0,0,800);
  [[0,'#7d6150'],[.35,'#a98a6d'],[.7,'#c4a587'],[1,'#c79d88']].forEach(([s,k])=>gr.addColorStop(s,k));
  c.fillStyle=gr;c.fillRect(0,0,W,H);
  times(420,()=>{ c.fillStyle=rgba(P(pick(['card','clay','rose','straw'])),.035);c.beginPath();c.ellipse(random(W),random(680),random(90,380),random(6,34),random(-.06,.06),0,6.28);c.fill();});
  [[-40,random(120,190),'wood',.035],[random(350,420),900,'cream',.05],[random(500,560),900,'rose',.04]].forEach(([a,b,k,al])=>wash(g,torn(-90,a,W+90,b,16),P(k),al,7,1.1,0));   // torn bands of sky
  [[650,130,.0016,'clay',.06],[690,110,.002,'olive',.07],[745,80,.0025,'olive',.1]].forEach(([yb,amp,f,k,a])=>wash(g,Array.from({ length:43 },(_,i)=>[i*48-60,yb-amp*noise(i*48*f,yb)]).concat([[W+60,900],[-60,900]]),P(k),a,9,.5,1));   // hills
  [[30,835,1.5],[190,838,1.1],[345,832,.85],[470,822,.6],[1450,822,.6],[1575,832,.85],[1730,838,1.1],[1890,835,1.5]].forEach(([x,y,s])=>{
    s *= random(.85,1.15);x += random(-25,25);
    times(26,i=>wash(g,blob(x+random(-80,80)*s,y-random(0,165)*s,random(18,52)*s,random(16,40)*s),P(pick(['moss','moss','olive','brick'])),.13,4,1.5,1));
  });
  [[816,1100,'olive',.15,9,6],[868,H+60,'moss',.07,7,12],[960,H+60,'olive',.1,7,14],[1035,H+60,'brick',.07,6,16]].forEach(([a,b,k,al,ly,am])=>wash(g,torn(-60,a,W+60,b,am),P(k),al,ly,.7,1));   // fields
  mottle(c,.32,.6,.035);
  times(12,i=>{   // cypress rows
    const s=floor(i/2)/5,y=876+196*pow(s,1.2),x=CX+(i % 2*2-1)*(262+(y-840)*1.12),h=84+190*s,w=10+19*s,half=t=>w*sin(min(1,t*1.5+.06)*1.57)*(1-.35*t),pts=[];
    times(11,k=>pts.push([x-half(k/10),y-h*(1-k/10)]));times(11,k=>pts.push([x+half(1-k/10),y-h*k/10]));
    wash(gg,pts,'#414834',.2,7,.42,1);wash(gg,pts.map(([a,b])=>[x+(a-x)*.55+w*.25,b+4]),'#2c3024',.12,4,.6,0);
  });
}

// ---------- building ----------
const DP=[0,14,50,98,132,140,128,112],DT=[0,.06,.15,.3,.5,.68,.85,1];
function dprof(t) {
  let i=0;while (i < 6 && t > DT[i+1]) i++;
  const p=k=>DP[constrain(k,0,7)];
  const u=(t-DT[i])/(DT[i+1]-DT[i]),[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];
  return max(0,.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u ** 3));
}
const onion=(cx,y0,y1,hm,pat,n,al)=>drape(L.bld,{ y0,y1,xl:t=>cx-dprof(t)*hm/140,xr:t=>cx+dprof(t)*hm/140,pat,n,round:true,torn:1.5,alpha:al });
function finial(cx,y,len,al) {
  const c=dc(L.bld);c.strokeStyle=rgba(P('brass'),al);c.lineWidth=max(1,len/28);
  c.beginPath();c.moveTo(cx,y);c.lineTo(cx,y-len);c.stroke();c.beginPath();c.arc(cx,y-len,len/14,.2,2.94);c.stroke();
}
function chhatri(cx,by,w,pat,al) {
  const k=w/84,ey=by-55*k,c=dc(L.bld);
  c.fillStyle=rgba(P('brick'),al);c.fillRect(cx-38*k,ey,76*k,by-ey);
  [-.4,-.14,.14,.4].forEach(f=>panel(L.bld,cx+f*w-4*k,ey,cx+f*w+4*k,by+2,pat,1,{ torn:.6,shade:.7,alpha:al,threads:false }));
  panel(L.bld,cx-46*k,ey-14*k,cx+46*k,ey,pat,3,{ torn:1,alpha:al });
  onion(cx,ey-54*k,ey-12*k,26*k,pat,7,al);finial(cx,ey-54*k,11*k,al);
}
function minaret(cx,k,al,pats,top) {
  const yb=B+4,hs=322*k,ys=i=>yb-hs*i/3,hw=y=>(27-8*(yb-y)/hs)*k;
  times(3,i=>{ const a=ys(i+1),b=ys(i);drape(L.bld,{ y0:a,y1:b+2,xl:t=>cx-hw(lerp(a,b,t)),xr:t=>cx+hw(lerp(a,b,t)),pat:pats[i],n:7,round:true,torn:1.8,alpha:al });});
  times(3,i=>panel(L.bld,cx-32*k,ys(i+1)-8*k,cx+32*k,ys(i+1)+6*k,ZH,1,{ ...ZO,threads:false,alpha:al }));
  chhatri(cx,ys(3)-6*k,46*k,top,al);
}
function arch(cx,by,w,h,pat,n,veil) {
  const r=w*.85,ph=acos(1-w/(2*r)),sp=by-h+r*sin(ph),c=dc(L.bld),left=[[cx-w/2,by],[cx-w/2,sp]];
  times(10,i=>{ const a=ph*(i+1)/10;left.push([cx-w/2+r-r*cos(a),sp-r*sin(a)]);});
  const o=[...left,...left.slice(0,-1).reverse().map(p=>[2*cx-p[0],p[1]])];
  panel(L.bld,cx-w/2,by-h,cx+w/2,by,pat,n,{ mask:o,torn:0,shade:1.5,threads:false });
  const gr=c.createLinearGradient(0,by-h,0,by);gr.addColorStop(0,rgba(P('soot'),veil+.25));gr.addColorStop(1,rgba(P('soot'),veil-.12));
  path(c,o);c.fillStyle=gr;c.fill();
  c.strokeStyle=rgba(P('red'),.75);c.lineWidth=w > 100 ? 7 : 4;c.lineJoin='round';path(c,o,1);c.stroke();   // hemmed edge
  stitch(L.bld,o,P('straw'));
}
function building() {
  const bl=L.bld,c=dc(bl),p=shuffle(PALE),q=shuffle(RICH),sd=[-1,1];MAIN=p[0];
  // left and right always match, like the real building
  const wall=(s,a,b,top,bot,pat,n,sh)=>panel(bl,CX+(s < 0 ? -b : a),top,CX+(s < 0 ? -a : b),bot,pat,n,{ torn:3,shade:sh });
  sd.forEach(s=>{ minaret(CX+s*352,.88,.72,[p[1],p[2],p[1]],p[4]);chhatri(CX+s*125,B-266,70,p[4],.8);});
  // drum, then the main dome: gathered cloth tied in a knot at the top
  panel(bl,CX-112,B-376,CX+112,B-268,p[4],15,{ round:true,torn:1.5 });
  onion(CX,B-588,B-372,140,p[3],24,1);
  panel(bl,CX-113,B-380,CX+113,B-364,ZH,1,{ ...ZO,threads:false });
  finial(CX,B-604,64,1);
  const kn=t=>4+15*pow(abs(t-.6),1.1);drape(bl,{ y0:B-616,y1:B-576,xl:t=>CX-kn(t),xr:t=>CX+kn(t),pat:p[3],n:6,torn:2 });
  stitch(bl,[[CX-6,B-593],[CX+6,B-593]],P('red'));stitch(bl,[[CX-6,B-590],[CX+6,B-590]],P('red'));
  // walls: two layers of cloth hang over each other on every bay
  sd.forEach(s=>{
    wall(s,205,285,B-150,B+6,p[2],5,1.2);wall(s,205,285,B-262,B-122,p[5],5,1.2);
    wall(s,108,205,B-156,B+6,p[5],6,1);wall(s,108,205,B-268,B-126,p[1],6,1);
  });
  wall(1,-108,108,B-330,B+6,p[0],11,1);
  sd.forEach(s=>{
    [[B-18,108],[B-146,92]].forEach(([by,h])=>arch(CX+s*156.5,by,56,h,q[0],5,.4));
    [[B-18,98],[B-142,82]].forEach(([by,h])=>arch(CX+s*245,by,40,h,q[0],4,.4));
    panel(bl,CX+s*156.5-49,B-272,CX+s*156.5+49,B-256,ZH,1,ZO);panel(bl,CX+s*245-40,B-266,CX+s*245+40,B-250,ZH,1,ZO);
    panel(bl,CX+s*100-8,B-332,CX+s*100+8,B+4,ZV,1,ZO);   // sari border around the portal
  });
  panel(bl,CX-108,B-334,CX+108,B-318,ZH,1,ZO);
  [[112,346],[205,284],[285,278]].forEach(([x,top])=>sd.forEach(s=>{
    panel(bl,CX+s*x-6,B-top,CX+s*x+6,B+4,p[4],2,{ round:true,torn:1.2 });finial(CX+s*x,B-top,16,1);
  }));
  arch(CX,B+2,136,262,q[1],9,.5);arch(CX,B+2,70,150,q[0],5,.68);
  sd.forEach(s=>chhatri(CX+s*168,B-266,84,p[4],1));
  // the base: the pleats at the feet of a sari
  const hem=[];times(98,i=>hem.push([CX+492-i*10.14,B+66+16*(noise(i*.35,7)-.5)+5*sin(i*1.3)]));
  panel(bl,CX-492,B-4,CX+492,B+80,p[0],46,{ mask:[[CX-480,B-5],[CX+480,B-5],...hem],shade:1.4 });
  panel(bl,CX-480,B-6,CX+480,B+10,ZH,1,ZO);
  sd.forEach(s=>minaret(CX+s*440,1,1,[p[2],p[1],p[2]],p[4]));
  // see-through washes: shade on the right, blotches all over
  c.save();c.globalCompositeOperation='source-atop';
  wash(bl,torn(CX+40,90,W,880,20),P('wood'),.035,7,.4,0);
  mottle(c,0,.75,.07);
  c.restore();
}

// ---------- the pallu: loose end of the sari ----------
function makePallu() {
  const g=L.pallu,c=dc(g),ns=random(50),pat=pick(RICH);
  const k=y=>max(0,(y-780)/300),pc=y=>CX+46*sin(k(y)*4.2)*min(1,k(y)*2),pw=y=>72+(CONFIG.palluW-72)*pow(k(y),1.25)+50*k(y)*(noise(y*.014+ns)-.5);
  const lf=(a,b)=>t=>pc(lerp(a,b,t))-pw(lerp(a,b,t))/2,rf=(a,b)=>t=>pc(lerp(a,b,t))+pw(lerp(a,b,t))/2;
  const A=764,E=1110,w=x=>1000+16*sin(x*.011+ns)+10*sin(x*.031),lx=lf(A,E),rx=rf(A,E),bd=t=>5+30*t;
  drape(g,{ y0:A,y1:E,xl:lx,xr:rx,pat:MAIN,n:13,torn:5,shade:1.2 });
  // the richer end panel, as on a real sari
  const x0=lx(.85),x1=rx(.85),m=[];times(40,i=>{ const x=lerp(x0,x1,i/39);m.push([x,w(x)]);});
  drape(g,{ y0:960,y1:E,xl:lf(960,E),xr:rf(960,E),pat,n:13,shade:1.2,mask:[[lx(1),w(x0)],...m,[rx(1),w(x1)],[rx(1),E],[lx(1),E]],on:true,threads:false });
  drape(g,{ horiz:true,y0:x0,y1:x1,xl:t=>w(lerp(x0,x1,t))-16,xr:t=>w(lerp(x0,x1,t))+16,pat:ZV,n:1,...ZO,on:true,threads:false });
  const e=o=>drape(g,{ y0:A,y1:E,pat:ZV,n:1,...ZO,...o });
  e({ xl:lx,xr:t=>lx(t)+bd(t) });e({ xl:t=>rx(t)-bd(t),xr:rx });
  const f=c.createLinearGradient(0,766,0,806);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');   // it comes out of the dark doorway
  c.save();c.globalCompositeOperation='destination-out';c.fillStyle=f;c.fillRect(CX-200,740,400,66);
  c.globalCompositeOperation='source-atop';mottle(c,0,.7,.06);c.restore();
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
