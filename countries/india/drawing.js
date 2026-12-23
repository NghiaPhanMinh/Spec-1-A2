// noprotect
// India, part 5: the brush that paints the Diwali sky (diwali.js).
// A layer is ready before its first stroke; the brush only uncovers it. Every stroke is a bundle of hairs, so its edges are rough.
// Wet paint is darker, creeps a little into the paper, and dries.

let COATS={},TOOTH,MIX;
const mixing=()=>{ MIX=MIX || mk(W,H);return dc(MIX);};   // one sheet to mix on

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
const listOf=(n,f)=>Array.from({ length:n },(_,i)=>f(i));
// wide loose strokes from side to side: n of them, more or less from the top y0 down to y1
const across=(n,y0,y1,size)=>listOf(n,i=>{
  const y=lerp(y0,y1,constrain((i+random(-1.6,1.6))/(n-1),0,1)),l=random(420,1150),x=[-.05,.55,.22,.85][i % 4]*W+random(-160,160),k=random(-.07,.07),o=[x-l/2,x+l/2].map(v=>[v,y+(v-x)*k]);
  return brush(random() < .5 ? o.reverse() : o,size*random(.6,1.25));
});
// rough paper: little holes, so a stroke looks dry until the water has filled them
function grain(cover) {
  const g=document.createElement('canvas'),c=g.getContext('2d'),o=[0,-256];g.width=g.height=256;
  times(round(-M.log(1-cover)*65536/7),()=>{ const x=random(256),y=random(256),w=random(1.5,4),h=random(1.5,4);c.globalAlpha=random(.5,1);o.forEach(a=>o.forEach(b=>c.fillRect(x+a,y+b,w,h)));});
  return c.createPattern(g,'repeat');
}

