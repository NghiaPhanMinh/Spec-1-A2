// noprotect
// India, part 5: how the pictures are painted. The brush below paints both arts; the plan further down is the one of the monuments
// 1 a pencil sketch, 2 the land in wide wet strokes, 3 the monument in loose washes of colour, 4 the patterns of the saree with a smaller brush.
// The finished picture is ready before the first stroke; the brush only uncovers it. Every stroke is a bundle of hairs, so its edges are rough.
// Wet paint is darker, creeps a little into the paper, and dries.

const END=21;
let COATS={},LINES=[],SKETCH,OUT,TOOTH,MIX;
const mixing=()=>{ MIX=MIX || mk(W,H);return dc(MIX);};   // one sheet to mix on, for both arts

// ---------- one stroke of the brush ----------
// a line with its running length: i = the point it has reached, d = how much is drawn
const track=p=>{ const c=[0];p.slice(1).forEach((q,i)=>c.push(c[i]+dist(p[i][0],p[i][1],q[0],q[1])));return { p,c,d:0,i:0,len:c[c.length-1] };};
// points every few px, bent like the swing of an arm, never quite straight
function swing(pts,step,off) {
  const o=[];
  pts.slice(1).forEach((b,i)=>{
    const a=pts[i],l=dist(a[0],a[1],b[0],b[1]) || 1,n=max(1,round(l/step)),bow=random(-1,1)*min(l*.02,26),id=random(99),nx=(a[1]-b[1])/l,ny=(b[0]-a[0])/l;
    times(n,k=>{ const u=k/n,s=bow*sin(u*PI)+(noise(id,u*l*.003)-.5)*off*min(1,u*6,(1-u)*6);o.push([lerp(a[0],b[0],u)+nx*s,lerp(a[1],b[1],u)+ny*s]);});
  });
  o.push(pts[pts.length-1]);return o;
}
// o = how far a hair lies from the middle of the brush, w = width, a = how much paint it carries. Outer hairs touch the paper later and leave it earlier
function brush(pts,size) {
  const s=track(swing(pts,max(9,size*.3),size*.5)),n=constrain(round(size/5),6,26);s.id=random(99);
  s.hairs=Array.from({ length:n },(_,i)=>{ const u=i/(n-1)-.5,e=abs(u)*2;return { o:u*size+random(-2,2),w:size/n*random(.9,2.2),a:random(.3,1),from:random(size*.5)*e,to:s.len-random(size*.9)*e-random(size*.2),dry:random(99) };});
  return s;
}
// when is every stroke made? hands = how many strokes at the same time. A long stroke takes longer, and the hand rests a moment in between
function schedule(list,t0,dur,hands) {
  const load=s=>70+s.len,total=list.reduce((sum,s)=>sum+load(s),0)/hands,free=Array(hands).fill(0);
  list.forEach(s=>{ const h=free.indexOf(M.min(...free)),a=free[h],b=a+load(s);free[h]=b;s.t0=t0+a/total*dur;s.t1=t0+lerp(a,b,.86)/total*dur;});
  return list;
}
// the part of a stroke that is new since the last frame, piece by piece: each(from,to,length so far). The hand starts slowly and slows down again
function grow(s,t,each) {
  const n=s.p.length-1,to=s.len*soft(0,1,(t-s.t0)/(s.t1-s.t0)),at=l=>{ const k=(l-s.c[s.i])/(s.c[s.i+1]-s.c[s.i] || 1);return [lerp(s.p[s.i][0],s.p[s.i+1][0],k),lerp(s.p[s.i][1],s.p[s.i+1][1],k)];};
  while (s.i < n && (s.d < to || t >= s.t1)) {
    const end=min(to,s.c[s.i+1]);
    each(at(s.d),at(end),s.d);s.d=end;
    if (end === s.c[s.i+1]) s.i++;
  }
}
const alive=(list,t)=>list.filter(s=>t > s.t0 && s.i < s.p.length-1);

// ---------- a coat of paint: a layer, and what the brush has uncovered of it ----------
// mask = where paint is, wet = where it is still wet (half size: that is sharp enough and fast)
const halfSheet=()=>{ const v=document.createElement('canvas');v.width=960;v.height=540;const c=v.getContext('2d');c.scale(.5,.5);return c;};
function coat(name,layer,y0,y1,list,end,creep=layer ? 2 : 0,every=.08) {   // creep = how far the water goes, every = how often (seconds)
  const o=COATS[name] || { mask:halfSheet(),wet:halfSheet() };
  [o.mask,o.wet].forEach(c=>{ c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,H);});
  COATS[name]=Object.assign(o,{ layer,y0,y1,list,end,creep,every,t0:M.min(...list.map(s=>s.t0)),last:0,crept:0,dry:false });
}
function work(o,t) {
  const { mask,wet }=o,dt=min(.1,t-o.last);o.last=t;
  wet.globalCompositeOperation='destination-out';wet.globalAlpha=1-M.exp(-dt*1.5);wet.fillRect(0,0,W,H);wet.globalCompositeOperation='source-over';   // it dries
  wet.strokeStyle='#2E1A14';
  alive(o.list,t).forEach(s=>grow(s,t,(p,q,d)=>{
    mask.strokeStyle=s.col || TOOTH;
    const l=dist(p[0],p[1],q[0],q[1]) || 1,press=.7+.6*noise(s.id,d*.0025),nx=(p[1]-q[1])/l*press,ny=(q[0]-p[0])/l*press;   // press = how hard the hand presses: the stroke gets wider
    s.hairs.forEach((h,i)=>{
      const to=[q[0]+nx*h.o,q[1]+ny*h.o],from=h.at || [p[0]+nx*h.o,p[1]+ny*h.o];h.at=to;   // every hair goes on from where it was
      if (d < h.from || d > h.to) return;
      if (h.col) mask.strokeStyle=h.col;   // a hair can have its own tone
      const paint=h.a*min(1,2.4*noise(h.dry,d*.012));   // it runs dry here and there
      const line=(c,a,w)=>{ c.globalAlpha=a;c.lineWidth=w;c.beginPath();c.moveTo(from[0],from[1]);c.lineTo(to[0],to[1]);c.stroke();};
      line(mask,paint,h.w);if (i % 3 === 0) line(wet,paint*.25,h.w*2.6);   // the wetness needs only every third hair
    });
  }));
  if (o.creep && t-o.crept > o.every) {
    o.crept=t;seep(o);
    if (o.layer && t > o.end-1.2) { mask.globalAlpha=.16;mask.fillRect(0,0,W,H);}
  }
}
// the water creeps into the paper and fills the gaps between the hairs
const seep=({ mask,creep })=>{ const a=random(TAU);mask.globalAlpha=.6;mask.drawImage(mask.canvas,cos(a)*creep,sin(a)*creep,W,H);};
// draws on c what is uncovered at t seconds
function uncover(c,o,t) {
  if (t < o.t0) return;
  const part=[0,o.y0,W,o.y1-o.y0],small=part.map(v=>v/2),put=(k,op,g,from)=>{ k.globalCompositeOperation=op;k.drawImage(g,...from,...part);};
  if (o.layer && t >= o.end) { c.drawImage(o.layer.canvas,...part,...part);return;}
  work(o,t);
  const k=mixing();
  if (o.layer) put(k,'copy',o.layer.canvas,part);
  else put(k,'copy',o.mask.canvas,small);   // a coat without a layer: every stroke has its own colour
  put(k,'source-atop',o.wet.canvas,small);if (o.layer) put(k,'destination-in',o.mask.canvas,small);
  c.drawImage(MIX.canvas,...part,...part);
}

// ---------- which strokes? ----------
// back and forth over a shape, like a hand that fills it in. deg = direction of the strokes, gap = distance between them
function scribble(poly,deg,gap,loose,down) {
  const a=radians(deg),co=cos(a),si=sin(a),q=poly.map(([x,y])=>[x*co+y*si,y*co-x*si]),ys=q.map(p=>p[1]),y0=M.min(...ys),y1=M.max(...ys),n=max(1,round((y1-y0)/gap)),rows=[];
  times(n,r=>{
    const y=lerp(y0,y1,(r+.5)/n),xs=[];
    q.forEach((p,i)=>{ const b=q[(i+1) % q.length];if ((p[1]-y)*(b[1]-y) < 0) xs.push(lerp(p[0],b[0],(y-p[1])/(b[1]-p[1])));});
    if (xs.length) { const u=M.min(...xs),v=M.max(...xs),e=min(gap*.55,(v-u)*.35);rows.push([y,u+e+random(-loose,loose),v-e+random(-loose,loose)]);}   // e: half a brush away from the edge
  });
  const low=r=>(r[1]+r[2])/2*si+r[0]*co;
  if (rows.length > 1 && low(rows[0]) > low(rows[rows.length-1]) === down) rows.reverse();
  return rows.flatMap(([y,x0,x1],i)=>(i % 2 ? [x1,x0] : [x0,x1]).map(x=>[x*co-y*si,x*si+y*co+random(-.1,.1)*gap]));
}
const box=p=>{ const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=M.min(...xs),y=M.min(...ys),w=M.max(...xs)-x,h=M.max(...ys)-y;return { p,x,y,w,h,thin:min(w,h),cx:x+w/2,cy:y+h/2 };};
// the hand goes on with the piece next to it
function nextTo(list) {
  const rest=list.slice(),out=[];let x=CX,y=100;
  list.forEach(()=>{ const far=s=>dist(s.cx,s.cy,x,y),s=rest.reduce((a,b)=>far(b) < far(a) ? b : a);rest.splice(rest.indexOf(s),1);out.push(s);x=s.cx;y=s.cy;});
  return out;
}
// the strokes that fill the pieces of the monument, along their folds
const fill=(list,size,loose=.2)=>nextTo(list).map(s=>{ const w=size(s);return brush(s.thin < w*1.3 ? middle(s) : scribble(s.p,s.w > s.h*1.5 ? random(-4,4) : 90+random(-9,9),w*.6,w*loose,true),w);});
const middle=s=>s.w > s.h ? [[s.x-4,s.cy],[s.x+s.w+4,s.cy+random(-2,2)]] : [[s.cx,s.y-4],[s.cx+random(-2,2),s.y+s.h+4]];
// wide loose strokes from side to side: n of them, more or less from the top y0 down to y1
const across=(n,y0,y1,size)=>listOf(n,i=>{
  const y=lerp(y0,y1,constrain((i+random(-1.6,1.6))/(n-1),0,1)),l=random(420,1150),x=[-.05,.55,.22,.85][i % 4]*W+random(-160,160),k=random(-.07,.07),o=[x-l/2,x+l/2].map(v=>[v,y+(v-x)*k]);
  return brush(random() < .5 ? o.reverse() : o,size*random(.6,1.25));
});
const blot=(x,y,rx,ry,size)=>brush(scribble(Array.from({ length:8 },(_,i)=>[x+rx*cos(i*.785),y+ry*sin(i*.785)]),random(-50,50),size*.6,size*.4,random() < .5),size);

// ---------- the plan of the whole picture ----------
function startPainting() {
  const c=dc(L.back),k=mixing(),f=dc(L.fields),put=(d,op,g)=>{ d.globalCompositeOperation=op;d.drawImage(g.canvas,0,0);d.globalCompositeOperation='source-over';};c.fillStyle=PAPER;c.fillRect(0,0,W,H);TOOTH=grain(.8);
  // the sky ends behind the fields: below them the paper is still white, so the fields bring their own ground
  k.clearRect(0,0,W,H);times(5,()=>put(k,'source-over',L.fields));put(k,'source-in',L.sky);put(f,'destination-over',MIX);put(dc(L.sky),'destination-out',L.fields);
  if (!SKETCH) { SKETCH=mk(W,H);OUT=[mk(W,H),mk(W,H)];}
  SKETCH.clear();
  coat('sky',L.sky,0,900,schedule(across(34,20,810,165),1.4,5.2,4),7.6);
  coat('hills',L.hills,470,910,schedule(across(12,600,810,95),5,2.4,2),8.4);
  coat('trees',L.trees,440,910,schedule([30,470,1450,1890,190,345,1575,1730].flatMap(x=>listOf(4,()=>blot(x+random(-60,60),random(680,820),random(50,90),random(40,70),46))),5.8,3,3),9.8);
  coat('fields',L.fields,760,H,schedule(across(18,835,1080,100),6.4,3,3),10.6);
  coat('plants',L.ground,500,H,schedule(listOf(12,i=>{ const s=floor(i/2)/5,y=876+196*pow(s,1.2),x=CX+(i % 2*2-1)*(262+(y-840)*1.12),[w,h]={ cypress:[16+26*s,90+195*s],palm:[70+80*s,190+300*s],bush:[40+60*s,60+70*s] }[MON.plants];return brush(scribble([[x-w,y+6],[x+w,y+6],[x+w,y-h],[x-w,y-h]],random(-8,8),24+16*s,8,false),34+22*s);}),9,3.2,2),13.5);
}
const listOf=(n,f)=>Array.from({ length:n },(_,i)=>f(i));
function startMonument() {
  const v=document.createElement('canvas'),x=v.getContext('2d'),n=12;v.width=W/n;v.height=H/n;
  x.imageSmoothingQuality='high';x.drawImage(L.bld.canvas,0,0,v.width,v.height);
  // the first coat: one colour for every piece, mixed from its cloth. The dark doors and windows come last
  const tone=s=>{
    const d=x.getImageData(s.x/n|0,s.y/n|0,ceil(s.w/n),ceil(s.h/n)).data,q=[0,0,0,0];
    times(d.length/4,i=>{ const [r,g,b,a]=d.slice(i*4,i*4+4),v=a*pow((r+g+b)/300,4);[r,g,b,1].forEach((c,k)=>{ q[k]+=c*v;});});   // light threads count more than dark ones
    return 'rgb('+q.slice(0,3).map(c=>round(c/(q[3] || 1)*random(.94,1.06)))+')';
  };
  const all=SHAPES.map(box),big=all.filter(s=>s.thin > 34 && s.w*s.h > 3000),inside=(a,b)=>a !== b && b.w*b.h > a.w*a.h && a.x > b.x-8 && a.y > b.y-8 && a.x+a.w < b.x+b.w+8 && a.y+a.h < b.y+b.h+8;
  const first=big.filter(a=>!big.some(b=>inside(a,b))),then=big.filter(a=>!first.includes(a)),flat=list=>nextTo(list).map(s=>Object.assign(fill([s],q=>constrain(q.thin*.4,22,50),.02)[0],{ col:tone(s) }));
  coat('wash',null,60,900,schedule([...flat(first),...flat(then)],7.2,6,2),21);
  coat('cloth',L.bld,60,900,schedule(fill(all.filter(s=>s.thin > 7 && s.w*s.h > 500),s=>constrain(s.thin*.42,11,30)),10.6,8.2,4),20.5,.7);
  const ys=listOf(15,i=>768+i*24),wide=y=>(72+(CONFIG.palluW-72)*pow(max(0,(y-780)/300),1.25))/2+14;
  coat('path',L.pallu,740,H,schedule([brush(scribble([...ys.map(y=>[leave(y)-wide(y),y]),...ys.map(y=>[leave(y)+wide(y),y]).reverse()],5,27,10,true),44)],14.5,4.6,1),20.5,1);
}
// rough paper: little holes, so a stroke looks dry until the water has filled them
function grain(cover) {
  const g=document.createElement('canvas'),c=g.getContext('2d'),o=[0,-256];g.width=g.height=256;
  times(round(-M.log(1-cover)*65536/7),()=>{ const x=random(256),y=random(256),w=random(1.5,4),h=random(1.5,4);c.globalAlpha=random(.5,1);o.forEach(a=>o.forEach(b=>c.fillRect(x+a,y+b,w,h)));});
  return c.createPattern(g,'repeat');
}

// ---------- the pencil sketch: the edges of every piece of cloth ----------
function startSketch() {
  const out=[],add=p=>{ const a=p[0],b=p[p.length-1],near=(u,v)=>dist(u[0],u[1],v[0],v[1]) < 9;if (track(p).len > 16 && !out.some(q=>near(q[0],a) && near(q[q.length-1],b))) out.push(p);};
  SHAPES.map(box).filter(s=>max(s.w,s.h) > 22).forEach(s=>{
    if (s.thin < 22) { add(middle(s));return;}
    const n=s.p.length,turn=(a,b,c)=>{ const u=atan2(b[1]-a[1],b[0]-a[0]),v=atan2(c[1]-b[1],c[0]-b[0]);return abs(atan2(sin(v-u),cos(v-u)));};
    const cut=s.p.map((b,i)=>i).filter(i=>turn(s.p[(i+n-1) % n],s.p[i],s.p[(i+1) % n]) > .6);   // the corners: the pencil is lifted there
    if (!cut.length) { add(s.p.concat([s.p[0]]));return;}
    cut.forEach((i,k)=>{ const e=cut[(k+1) % cut.length],m=(e-i+n) % n || n;add(listOf(m+1,j=>s.p[(i+j) % n]));});
  });
  const lines=out.map(p=>{   // straight lines run a little past their corners
    const a=p[0],b=p[p.length-1],l=dist(a[0],a[1],b[0],b[1]) || 1,k=random(3,11)/l,j=random(3,11)/l,o=[[a[0]-(b[0]-a[0])*k,a[1]-(b[1]-a[1])*k],...p.slice(1,-1),[b[0]+(b[0]-a[0])*j,b[1]+(b[1]-a[1])*j]];
    return Object.assign(track(swing(o,5,.35)),{ w:random(1.2,2.1),id:random(99) });
  }).sort((a,b)=>b.len-a.len);
  LINES=schedule(lines,.3,5.4,4);
}
function sketch(t) {
  const c=dc(SKETCH);c.strokeStyle=P('soot');c.lineCap='round';
  alive(LINES,t).forEach(s=>grow(s,t,(p,q,d)=>{ const v=noise(s.id,d*.03);c.globalAlpha=min(.8,.15+v);c.lineWidth=s.w*(.5+v);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();}));   // the hand presses harder here and softer there
  c.globalAlpha=1;
}
const DRAWING=[startPainting,startMonument,startSketch];   // one job each, see taj.js

// ---------- one moment ----------
function paintLand(c,t) {
  c.drawImage(L.back.canvas,0,0);
  ['sky','hills','trees','fields'].forEach(k=>{
    const o=COATS[k];
    if (!o.dry && t >= o.end) { o.dry=true;[dc(L.back),c].forEach(k=>uncover(k,o,t));}   // dry: it stays on the paper
    else if (!o.dry) uncover(c,o,t);
  });
}
// the monument and the path at t seconds: wash, pencil, then the cloth
function paintMonument(t) {
  const [a,b]=OUT.map(g=>{ g.clear();return dc(g);}),fade=(v,f)=>{ a.globalAlpha=v;if (v) { f();}a.globalAlpha=1;};
  sketch(t);
  fade(1-soft(17,20,t),()=>uncover(a,COATS.wash,t));fade(1-soft(14,19.5,t),()=>a.drawImage(SKETCH.canvas,0,0));
  uncover(a,COATS.cloth,t);uncover(b,COATS.path,t);
  return OUT.map(g=>g.canvas);
}
