// noprotect
// India, part 4: how the picture is drawn
// First the land paints itself in watercolour. Then the Taj Mahal is drawn by hand, in three coats on the same spot:
// a pencil sketch, crayon strokes that each take their colour from the cloth under them, and a last coat that brings out the real patterns.

// ---------- watercolour that paints itself ----------
// every layer has a small map that says when the paint reaches each spot
const MW=480,MH=270,LAND={},END=17;
let DRY;
const small=()=>{ const v=document.createElement('canvas');v.width=MW;v.height=MH;return v.getContext('2d');};
const MASK=small(),RIM=small(),MI=MASK.createImageData(MW,MH),RI=RIM.createImageData(MW,MH),MP=new Uint32Array(MI.data.buffer),RP=new Uint32Array(RI.data.buffer);
// fn(x,y) = second when the paint arrives there; edge = how wet and slow the front is, in seconds
function arrive(name,edge,rough,fn) {
  const n=field(MW,MH,[[60,1],[18,.6],[5,.35],[2,.15]]),map=new Float32Array(MW*MH);let first=99,last=0;
  times(MH,y=>{ for (let x=0;x < MW;x++) { const i=y*MW+x;map[i]=max(0,fn(x*4,y*4)+n[i]*rough);first=min(first,map[i]);last=max(last,map[i]);}});
  LAND[name]=[map,last+edge,edge,first];
}
// the layer as it looks after t seconds: a soft front, a darker wet rim behind it, then it dries
function paint(layer,[map,dry,edge,first],t) {
  if (t <= first) return L.none.canvas;       // nothing yet
  if (t >= dry) return layer.canvas;          // all dry
  map.forEach((m,i)=>{
    const d=(t-m)/edge;
    MP[i]=d <= 0 ? 0 : d >= 1 ? 0xff000000 : ((d*(1.9-.9*d)*255)|0) << 24;
    RP[i]=d <= 0 || d >= 1 ? 0x142848 : ((d < .25 ? d*4 : (1-d)/.75)*105|0) << 24 | 0x142848;
  });
  MASK.putImageData(MI,0,0);RIM.putImageData(RI,0,0);
  const c=dc(L.tmp);c.imageSmoothingQuality='medium';
  c.globalCompositeOperation='copy';c.drawImage(layer.canvas,0,0);
  c.globalCompositeOperation='source-atop';c.drawImage(RIM.canvas,0,0,W,H);
  c.globalCompositeOperation='destination-in';c.drawImage(MASK.canvas,0,0,W,H);
  c.globalCompositeOperation='source-over';
  return L.tmp.canvas;
}
function startPainting() {
  const c=dc(L.back);c.fillStyle=PAPER;c.fillRect(0,0,W,H);DRY=[];
  // broad brush strokes, left then right, down the sky
  const strokes=(y0,h,t0,each,len)=>(x,y)=>{ const r=max(0,floor((y-y0)/h+.12*sin(x*.006+y0)));return t0+r*each+(r%2 ? W-x : x)/W*len;};
  arrive('sky',1.5,.9,strokes(0,170,0,.45,1.5));
  arrive('hills',1.1,.8,(x,y)=>2+x/W*1.5+(800-y)/800*.5);
  const tr=[[30,0],[190,.25],[345,.5],[470,.75],[1450,.85],[1575,.6],[1730,.35],[1890,.1]];
  arrive('trees',.9,.7,(x,y)=>3+M.min(...tr.map(([a,t])=>t+dist(x,y,a,770)/260)));
  arrive('fields',1.1,.8,strokes(816,90,4,.4,1.1));
  arrive('ground',.6,.3,(x,y)=>{ const s=constrain((abs(x-CX)-262)/230,0,1);return 5.1+s*.8+(876+196*pow(s,1.2)-y)/300;});
}
function paintLand(c,t) {
  const wet=['sky','hills','trees','fields'].filter(k=>!DRY.includes(k));
  wet.forEach(k=>{ if (t >= LAND[k][1]) { dc(L.back).drawImage(L[k].canvas,0,0);DRY.push(k);}});   // dry: it stays on the paper
  c.drawImage(L.back.canvas,0,0);
  wet.forEach(k=>{ if (!DRY.includes(k)) c.drawImage(paint(L[k],LAND[k],t),0,0);});
}

// ---------- the shapes of the building and the path, as polygons a little bigger than the real thing ----------
// angles are the direction of the strokes, in degrees from the left; the left half is the mirror image of the right half
const mir=p=>p.map(([x,y])=>[2*CX-x,y]);
const block=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const half=y=>(72+(CONFIG.palluW-72)*pow(max(0,(y-780)/300),1.25))/2;   // half the width of the path, without its noise
function parts() {
  const R=(a,b,y0,y1)=>block(CX+a,y0,CX+b,y1),yb=B+4;
  const hat=(cx,by,k)=>{ const a=46*k+6,b=26*k+6,m=by-69*k-6,top=by-120*k-8;return [[cx-a,by+4],[cx-a,m],[cx-b,m],[cx-b,top],[cx+b,top],[cx+b,m],[cx+a,m],[cx+a,by+4]];};
  const tw=[[352,.88],[440,1]],dm=Array.from({ length:17 },(_,i)=>[CX-dprof(i/16)-8,B-588+i*13.5]);
  const ys=Array.from({ length:16 },(_,i)=>758+i*22),wide=y=>half(y)+8+25*max(0,(y-780)/300);
  const part=(s,a,polys,twin=1,dir=1)=>polys.flatMap(p=>twin ? [{ p,a,b:a+28,s,dir },{ p:mir(p),a:180-a,b:152-a,s,dir }] : [{ p,a,b:a+28,s,dir }]);
  return [
    ...part(6.4,4,[block(CX-500,B-12,CX+500,B+90)],0),   // the base
    ...part(6.8,8,tw.map(([d,k])=>R(d-32*k-6,d+32*k+6,yb-107*k-4,yb+10))),   // feet of the towers
    ...part(7.4,72,[R(100,213,B-276,B+14),R(197,293,B-270,B+14),R(100,124,B-374,B-338),R(193,217,B-312,B-276),R(273,297,B-306,B-270)]),
    ...part(8,70,[block(CX-116,B-342,CX+116,B+14)],0),
    ...part(8.6,70,[hat(CX+125,B-266,.83),hat(CX+168,B-266,1)]),
    ...part(8.6,74,[block(CX-121,B-389,CX+121,B-262)],0),
    ...part(9,60,[[...dm,[CX-124,B-364],[CX+124,B-364],...mir(dm).reverse()]],0),
    ...part(9.4,80,[block(CX-20,B-678,CX+20,B-570)],0),
    ...part(9.2,10,tw.flatMap(([d,k])=>[R(d-32*k-6,d+32*k+6,yb-322*k-8*k-6,yb-107*k+4),hat(CX+d,yb-328*k,46*k/84)])),   // towers upward
    ...part(9.6,6,[[...ys.map(y=>[leave(y)-wide(y),y]),...ys.map(y=>[leave(y)+wide(y),y]).reverse()]],0,-1)   // the path, from the door to the viewer
  ];
}
// the lines of a pencil sketch, big shapes first, small things after
function outlines() {
  const out=[],sd=[-1,1],late=[];
  const ln=(a,b)=>{ const l=dist(a[0],a[1],b[0],b[1]) || 1,o=random(6,14),e=random(6,14),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];out.push([[a[0]-u[0]*o,a[1]-u[1]*o],[b[0]+u[0]*e,b[1]+u[1]*e]]);};   // a line that overshoots its corners
  const box=(x0,y0,x1,y1)=>block(x0,y0,x1,y1).forEach((a,i,q)=>ln(a,q[(i+1)%4]));
  const hat=(cx,by,k)=>{
    const ey=by-55*k,side=s=>Array.from({ length:9 },(_,i)=>[cx+s*dprof(i/8)*26*k/140,ey-54*k+i*5.25*k]);
    ln([cx-38*k,ey],[cx-38*k,by]);ln([cx+38*k,ey],[cx+38*k,by]);box(cx-46*k,ey-14*k,cx+46*k,ey);
    out.push(side(-1),side(1));ln([cx,ey-54*k],[cx,ey-65*k]);
  };
  const tower=(cx,k)=>{
    const hs=322*k,y=i=>B+4-hs*i/3,hw=yy=>(27-8*(B+4-yy)/hs)*k;
    sd.forEach(s=>ln([cx+s*hw(B+4),B+4],[cx+s*hw(y(3)),y(3)]));
    [1,2,3].forEach(i=>ln([cx-32*k,y(i)-1],[cx+32*k,y(i)-1]));   // the three rings
    late.push(()=>hat(cx,y(3)-6*k,46*k/84));
  };
  const arch=(cx,by,w,h)=>{
    const r=w*.85,ph=acos(1-w/(2*r)),sp=by-h+r*sin(ph),l=[[cx-w/2,by],[cx-w/2,sp]];
    times(12,i=>{ const a=ph*(i+1)/12;l.push([cx-w/2+r-r*cos(a),sp-r*sin(a)]);});
    out.push([...l,...l.slice(0,-1).reverse().map(([x,y])=>[2*cx-x,y])]);
  };
  ln([CX-560,B],[CX+560,B]);box(CX-492,B-4,CX+492,B+80);
  sd.forEach(s=>tower(CX+s*440,1));sd.forEach(s=>tower(CX+s*352,.88));
  sd.forEach(s=>{ box(CX+s*108,B-268,CX+s*205,B+6);box(CX+s*205,B-262,CX+s*285,B+6);});
  box(CX-108,B-330,CX+108,B+6);ln([CX-108,B-318],[CX+108,B-318]);box(CX-112,B-376,CX+112,B-268);
  const dm=Array.from({ length:17 },(_,i)=>[dprof(i/16),B-588+i*13.5]);   // the dome
  out.push([...dm.map(([w,y])=>[CX-w,y]).reverse(),...dm.slice(1).map(([w,y])=>[CX+w,y])]);
  arch(CX,B+2,136,262);arch(CX,B+2,70,150);
  sd.forEach(s=>[[B-18,108,156.5,56],[B-146,92,156.5,56],[B-18,98,245,40],[B-142,82,245,40]].forEach(([by,h,d,w])=>arch(CX+s*d,by,w,h)));
  sd.forEach(s=>out.push(Array.from({ length:17 },(_,i)=>{ const y=764+i*19.75;return [leave(y)+s*half(y),y];})));   // the edges of the path
  ln([CX,B-604],[CX,B-668]);out.push(Array.from({ length:9 },(_,i)=>[CX+4.6*cos(.2+i*.34),B-668+4.6*sin(.2+i*.34)]));
  sd.forEach(s=>{ hat(CX+s*125,B-266,.83);hat(CX+s*168,B-266,1);});
  late.forEach(f=>f());
  return out;
}

// ---------- drawn by hand ----------
let SKETCH,CRAYON,REAL,OUT,TMP,CLOTH,TOOTH,LINES,STROKES;   // CRAYON, REAL, OUT, CLOTH: 0 = building, 1 = path
// a line with its running length: d = how much is drawn, i = the point it has reached
const track=p=>{ const c=[0];p.slice(1).forEach((q,i)=>c.push(c[i]+dist(p[i][0],p[i][1],q[0],q[1])));return { p,c,d:0,i:0 };};
// a pencil line: a point about every 25 px, each a little off
function hand(pts) {
  const o=[],j=()=>random(-1,1);
  pts.slice(1).forEach((b,i)=>{ const a=pts[i],n=max(1,round(dist(a[0],a[1],b[0],b[1])/25));times(n,k=>o.push([lerp(a[0],b[0],k/n)+j(),lerp(a[1],b[1],k/n)+j()]));});
  const e=pts[pts.length-1];o.push([e[0]+j(),e[1]+j()]);return track(o);
}
// one long zigzag, like a hand going back and forth: lines every gap px, tilted by deg, joined at their ends
function scribble(poly,deg,gap,seg,dir) {
  const a=radians(deg),co=cos(a),si=sin(a),q=poly.map(([x,y])=>[x*co+y*si,y*co-x*si]),ys=q.map(p=>p[1]),rows=[],o=[];
  for (let y=M.min(...ys)+gap/2;y < M.max(...ys);y += gap) {
    const xs=[];
    q.forEach((p,i)=>{ const n=q[(i+1) % q.length];if ((p[1]-y)*(n[1]-y) < 0) xs.push(lerp(p[0],n[0],(y-p[1])/(n[1]-p[1])));});
    if (xs.length) rows.push([y,M.min(...xs),M.max(...xs)]);
  }
  const low=r=>(r[1]+r[2])/2*si+r[0]*co;   // how low on the picture a row is
  if ((low(rows[0]) < low(rows[rows.length-1])) === (dir > 0)) rows.reverse();   // dir 1 starts at the bottom, -1 at the top
  rows.forEach(([y,x0,x1],i)=>{
    const [u,v]=(i % 2 ? [x1,x0] : [x0,x1]).map(x=>x+random(-3,3)),n=max(1,round(abs(v-u)/seg)),yy=y+random(-1,1);
    times(n+1,j=>o.push([lerp(u,v,j/n),yy+(j % n ? random(-1.2,1.2) : 0)]));
  });
  return o.map(([x,y])=>[x*co-y*si,x*si+y*co]);
}
// rough paper: little clumps of grain, so a stroke leaves holes (they never cross the edge, so it tiles)
function grain(cover,col) {
  const g=document.createElement('canvas'),c=g.getContext('2d'),o=[0,-256];
  g.width=g.height=256;c.fillStyle=col;
  times(round(-M.log(1-cover)*65536/6),()=>{
    const x=random(256),y=random(256),w=random(2,3.2),h=random(2,3.2);c.globalAlpha=random(.5,1);
    o.forEach(a=>o.forEach(b=>{ if ((!a || x+w > 256) && (!b || y+h > 256)) c.fillRect(x+a,y+b,w,h);}));
  });
  return c.createPattern(g,'repeat');
}
function startSheets() {
  const sheets=n=>Array.from({ length:n },()=>mk(W,H)),v=document.createElement('canvas'),x=v.getContext('2d',{ willReadFrequently:true });
  if (SKETCH) [SKETCH,...CRAYON,...REAL].forEach(g=>g.clear());
  else { [SKETCH,TMP]=sheets(2);[CRAYON,REAL,OUT]=[sheets(2),sheets(2),sheets(2)];}
  v.width=W;v.height=H;x.globalCompositeOperation='copy';
  CLOTH=[L.bld,L.pallu].map(l=>{ x.drawImage(l.canvas,0,0);return x.getImageData(0,0,W,H).data;});   // the colours the crayon picks up
}
function startSketch() {
  const lines=outlines();
  LINES=[[],[]];TOOTH=[grain(.62,P('soot')),grain(.3,'#000')];
  [0,1].forEach(k=>lines.forEach((p,j)=>{ const s=hand(p),t=3.4+j/lines.length*2.5+k*.15;LINES[k].push({ ...s,t0:t,t1:t+M.min(1.6,.3+s.c[s.c.length-1]/400) });}));
  LINES[0].push({ ...hand([[CX,B+95],[CX,B-690]]),t0:3.6,t1:5.4 });   // the faint centre axis, drawn once
}
// a crayon is a bundle of hairs: how far each one lies from the middle of the stroke, how wide, how much wax
const hairs=(n,w)=>Array.from({ length:n },(_,i)=>[(n > 1 ? i/(n-1)-.5 : 0)*w+random(-.6,.6),w/n*random(.8,1.5),random(.4,.95)]);
function startScribbles() {   // every part: thick crayon, thick crayon across it, a sharp one for the small shapes, then the real cloth
  STROKES=[];
  parts().forEach(({ p,a,b,s,dir })=>[[a,12,20,s,2,5,11],[b,10,16,s+.9,2.2,5,9],[a+9,5,8,s+2,2.5,2,4.4],[b-9,5,30,s+3.2,2.2,0,0]].forEach(([ang,gap,seg,t0,dur,n,w])=>
    STROKES.push({ ...track(scribble(p,ang,gap,seg,dir)),t0,t1:t0+dur,on:+(dir < 0),hairs:hairs(n,w),tone:random(.9,1.08) })));
}
const DRAWING=[startPainting,startSheets,startSketch,startScribbles];   // one job each, see taj.js
// the part of a line that is new since last time, piece by piece: each(from,to)
function grow(s,t,each) {
  const n=s.p.length-1,to=s.c[n]*min(1,(t-s.t0)/(s.t1-s.t0)),u=l=>(l-s.c[s.i])/(s.c[s.i+1]-s.c[s.i] || 1);
  const at=k=>[lerp(s.p[s.i][0],s.p[s.i+1][0],k),lerp(s.p[s.i][1],s.p[s.i+1][1],k)];
  while (s.i < n && s.d < to) {
    const end=min(to,s.c[s.i+1]);
    each(at(u(s.d)),at(u(end)));s.d=end;
    if (end === s.c[s.i+1]) s.i++;
  }
}
const alive=(list,t)=>list.filter(s=>t > s.t0 && s.i < s.p.length-1);
// plain lines: the pencil, and the strokes that uncover the real cloth
function pencil(g,ink,w,a,list,t) {
  const c=dc(g);
  c.strokeStyle=ink;c.lineWidth=w;c.globalAlpha=a;c.lineJoin=c.lineCap='round';c.beginPath();
  list.forEach(s=>grow(s,t,(p,q)=>{ c.moveTo(...p);c.lineTo(...q);}));
  c.stroke();c.globalAlpha=1;
}
// crayon: every short piece looks at the cloth under it and takes that colour. No cloth there = no wax
function crayon(s,t) {
  const c=dc(CRAYON[s.on]),px=CLOTH[s.on];c.lineCap='round';
  grow(s,t,(p,q)=>{
    const i=(floor((p[1]+q[1])/2)*W+floor((p[0]+q[0])/2))*4,l=dist(p[0],p[1],q[0],q[1]) || 1,nx=(p[1]-q[1])/l,ny=(q[0]-p[0])/l;
    if (!(px[i+3] > 110)) return;
    c.strokeStyle='rgb('+[0,1,2].map(k=>min(255,px[i+k]*s.tone)|0)+')';
    s.hairs.forEach(([o,w,a])=>{ c.globalAlpha=a;c.lineWidth=w;c.beginPath();c.moveTo(p[0]+nx*o,p[1]+ny*o);c.lineTo(q[0]+nx*o,q[1]+ny*o);c.stroke();});
  });
  c.globalAlpha=1;
}
// the building and the path as drawn at t seconds: [building canvas with the sketch, path canvas]
function drawTaj(t) {
  if (t < 3.4) return [L.none.canvas,L.none.canvas];
  LINES.forEach((list,k)=>pencil(SKETCH,TOOTH[0],2.3-k*.7,.6,alive(list,t),t));
  const on=alive(STROKES,t);
  on.forEach(s=>{ if (s.hairs.length) crayon(s,t);});
  REAL.forEach((g,n)=>pencil(g,'#000',8,1,on.filter(s=>!s.hairs.length && s.on === n),t));
  const fin=soft(15,END,t);   // the last seconds: the finished layer comes through everywhere
  return [L.bld,L.pallu].map((layer,n)=>{
    const o=dc(OUT[n]),k=dc(TMP);
    const put=(c,g,op,a=1)=>{ c.globalCompositeOperation=op;c.globalAlpha=a;c.drawImage(g.canvas,0,0);c.globalAlpha=1;};
    put(o,CRAYON[n],'copy');
    o.globalCompositeOperation='destination-out';o.globalAlpha=.4;o.fillStyle=TOOTH[1];o.fillRect(0,0,W,H);   // the paper shows through the wax
    if (!n && t < 16) put(o,SKETCH,'source-over',1-soft(13,16,t));                  // the pencil on top, fading away
    put(k,layer,'copy');put(k,REAL[n],'destination-in');put(o,TMP,'source-over');   // the real cloth where the last coat was drawn
    if (fin) { put(k,OUT[n],'copy',1-fin);put(k,layer,'lighter',fin);put(o,TMP,'copy');}
    return OUT[n].canvas;
  });
}
