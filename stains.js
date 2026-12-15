// noprotect
// India, part 4: tears and blood seep through the cloth
// settings: seconds
const STAIN={ tearFrom:5, bloodFrom:20, doorway:58, end:90, slowAfter:105, tick:.1, bloodDeep:1, drop:1.5 };
const HW=960,HH=540;
let SQ={};
const sst=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t); };

// one layer of smooth random noise, added into array a (row by row)
function addNoise(a,cx,cy,wt) {
  const gw=ceil(HW/cx)+2,gh=ceil(HH/cy)+2,g=new Float32Array(gw*gh);
  times(gw*gh,i=>g[i]=random());
  times(HH,y=>{
    const j=floor(y/cy),fy=sst(0,1,y/cy-j);
    for (let x=0;x < HW;x++) {
      const i=floor(x/cx),fx=sst(0,1,x/cx-i),o=j*gw+i;
      a[y*HW+x]+=wt*((g[o]*(1-fx)+g[o+1]*fx)*(1-fy)+(g[o+gw]*(1-fx)+g[o+gw+1]*fx)*fy);
    }
  });
}
const soakMap=(l)=>{ const a=new Float32Array(HW*HH);l.forEach(o=>addNoise(a,o[0],o[1],o[2]));return a; };
// colour ramp: list of [value,r,g,b] to 256 colours
function ramp(st) {
  const o=new Uint8Array(768);
  times(256,i=>{
    const v=i/255;let j=0;
    while (j < st.length-2 && v > st[j+1][0]) j++;
    const a=st[j],b=st[j+1],u=Math.min(1,Math.max(0,(v-a[0])/(b[0]-a[0])));
    [0,1,2].forEach(k=>o[i*3+k]=a[k+1]+(b[k+1]-a[k+1])*u);
  });
  return o;
}

// one source soaks into the cloth: fills arrival time (ar) and edge distance (nd)
function soak(s) {
  const q=SQ,A=q.ar[s.k],N=q.nd[s.k],tr=q.ar[0],ax=.7,m=1.7;
  const x0=Math.max(1,floor(s.x-s.R*ax*m)),x1=Math.min(HW-2,ceil(s.x+s.R*ax*m));
  const y0=Math.max(1,floor(s.y-s.R*s.up*m)),y1=Math.min(HH-2,ceil(s.y+s.R*s.dn*m));
  times(y1-y0+1,yy=>{ const y=y0+yy;for (let x=x0;x <= x1;x++) {
    const i=y*HW+x;
    if (!q.cl[i]) continue;
    const dx=(x-s.x)/ax,dy=(y-s.y)/(y > s.y ? s.dn : s.up),d=Math.sqrt(dx*dx+dy*dy)+.001;
    // noise at several scales, and threads that carry liquid along the fold
    let f=Math.max(.35,1+1.9*(q.F[i]*(1-s.w)+q.G[i]*s.w-.5))*Math.max(.3,1-(2.3*(q.V[i]-.5)+.9*(q.G[i]-.5))*(.35+.65*Math.abs(dy)/d));
    if (s.k && tr[i] < 1e8) f *= .8;
    const n=d/s.R*f;
    if (n >= 1) continue;
    const t=s.t+(n < s.c ? s.ct*n/s.c : s.ct+s.D*Math.pow((n-s.c)/(1-s.c),2));
    if (t < A[i]) { A[i]=t;N[i]=n; }
  }});
}

// plan: where and when liquid arrives
function plan() {
  const q=SQ,pcx=y=>960+46*Math.sin(Math.max(0,(y-780)/300)*4.2)*Math.min(1,Math.max(0,(y-780)/150));
  const put=(k,x,y,t,D,R,o)=>q.src.push(Object.assign({ k,x:x/2,y:y/2,t,D,R,c:0,ct:1.5,w:random(),dn:1.9,up:.8 },o));
  // a run: a wet front that creeps down, wobbles, stops, goes on
  const run=(k,x,y,t,len,r,sp,D)=>{
    let px=x/2,py=y/2,vx=0,bad=0;const way=[];
    times(floor(len/3),()=>{
      if (bad > 2) return;
      vx=vx*.85+random(-.8,.8);px+=vx;py += 3;
      bad=q.cl[floor(py)*HW+floor(px)] ? 0 : bad+1;
      t += random() < .1 ? random(3,9) : 3/sp*random(.7,1.3);
      put(k,px*2,py*2,t,D,r*random(.75,1.2),{ dn:2.4 });if (!k && !bad) way.push([px*2,py*2,t]);
    });
    if (way.length > 3) q.ways.push(way);
  };
  const Z=[[840,230,1080,400],[852,420,1068,780],[675,512,1245,786],[675,512,1245,786],[500,440,1420,784],[480,780,1440,850],[900,790,1020,1070],[900,790,1020,1070]];
  const spot=()=>{
    let p=null;
    times(14,()=>{ const z=pick(Z),x=random(z[0],z[2]),y=random(z[1],z[3]);if (!p && q.cl[floor(y/2)*HW+floor(x/2)]) p=[x,y]; });
    return p || [960,700];
  };
  // tears: single drops first, then thin runs, as if the windows were weeping
  times(26,i=>{ const [x,y]=spot(),r0=random(1.5,4),R=r0+random(4,11);put(0,x,y,STAIN.tearFrom+i*1.9+random(-1,2),random(40,90),R,{ c:r0/R,ct:1.2 }); });
  const st=[],late=()=>STAIN.tearFrom+2+64*Math.pow(random(),1.3);
  times(9,()=>st.push([960+random(-118,118),random(404,414),random(60,190)]));
  [[156.5,660],[156.5,544],[245,668],[245,562]].forEach(([a,y])=>[-1,1].forEach(s=>times(2,()=>st.push([960+s*a+random(-20,20),y+random(8,30),random(50,120)]))));
  times(6,()=>st.push([960+random(-60,60),random(526,590),random(110,230)]));
  times(8,()=>st.push([pick([520,608,1312,1400])+random(-14,14),random(466,690),random(60,160)]));
  times(8,()=>{ const y=random(800,930);st.push([pcx(y)+random(-.35,.35)*(72+548*Math.pow((y-780)/300,1.25)),y,random(60,140)]); });
  st.forEach(p=>run(0,p[0],p[1],late(),p[2],random(1.7,3),random(4,8),2));
  // blood: from hidden places, then down the folds
  const bl=(x,y,t,R,D)=>put(1,x,y,t,D,R,{ dn:random(1.7,2.3) });
  const F0=STAIN.bloodFrom,hid=[];
  hid.push([960+random(-8,8),190+random(-10,10),F0+random(0,3),random(16,22),40]);
  times(4,()=>hid.push([random(850,1070),random(404,414),random(F0+3,F0+24),random(12,24),random(30,45)]));
  [-1,1].forEach(s=>times(3,()=>hid.push([960+s*(108+random(-4,4)),random(470,720),random(F0+6,F0+34),random(12,22),random(30,45)])));
  times(8,()=>hid.push([960+pick([-1,1])*pick([108,205,285])+random(-5,5),random(520,770),random(F0+10,F0+38),random(10,22),random(30,45)]));
  times(8,()=>hid.push([pick([520,608,1312,1400])+random(-6,6),pick([690,596,501,677,570,462]),random(F0+12,F0+36),random(8,14),random(25,40)]));
  times(5,()=>hid.push([960+pick([-1,1])*random(30,120),random(260,390),random(F0+6,F0+31),random(10,18),random(30,40)]));
  times(4,()=>hid.push([random(520,1400),random(800,840),random(48,66),random(14,26),random(25,35)]));
  hid.forEach(h=>bl(...h));
  hid.filter(h=>h[1] < 780).forEach(h=>{ times(random() < .45 ? 2 : 1,()=>run(1,h[0]+random(-12,12),h[1]+random(6,30),h[2]+random(5,20),random(60,190),random(2,4.2),random(3,6),8)); });
  // the doorway, then the path
  times(3,()=>bl(random(930,990),random(650,780),random(STAIN.doorway-8,STAIN.doorway),random(25,35),30));
  times(11,i=>{ const y=800+i*29+random(-8,8),w=72+548*Math.pow((y-780)/300,1.25),dx=random(-.3,.3)*w;
    bl(pcx(y)+dx,y,STAIN.doorway+i*2.6+random(-1,1),16+w*.1,random(12,18)); });
  times(8,()=>{ const y=random(900,1070),w=72+548*Math.pow((y-780)/300,1.25);bl(pcx(y)+random(-.4,.4)*w,y,random(76,STAIN.end-3),20+w*.08,random(10,14)); });
  times(9,()=>run(1,random(925,995),788,random(STAIN.doorway-2,STAIN.doorway+14),random(150,290),random(3.5,7),random(8,13),8));
}

function makeStains() {
  const q=SQ={ src:[],ways:[],ar:[0,1].map(()=>new Float32Array(HW*HH).fill(Infinity)),nd:[0,1].map(()=>new Float32Array(HW*HH)),last:-9,first:1e9 };
  // where is cloth, at half size
  const tc=document.createElement('canvas');tc.width=HW;tc.height=HH;
  const tx=tc.getContext('2d',{ willReadFrequently:true });
  tx.drawImage(L.bld.canvas,0,0,HW,HH);tx.drawImage(L.pallu.canvas,0,0,HW,HH);
  const dd=tx.getImageData(0,0,HW,HH).data;q.cl=new Uint8Array(HW*HH);
  times(HW*HH,i=>q.cl[i]=dd[i*4+3] > 70 ? 1 : 0);
  q.F=soakMap([[48,48,.45],[16,16,.3],[5,5,.25]]);q.G=soakMap([[30,30,.5],[9,9,.3],[3,3,.2]]);q.V=soakMap([[3,40,.6],[2,14,.4]]);
  plan();
  q.src.sort((a,b)=>a.t-b.t);
  times(q.src.length,i=>soak(q.src[i]));
  // list of pixels that will ever be wet, with the fixed part of their look
  const ix=[];
  times(HH,y=>{ for (let x=0;x < HW;x++) { const i=y*HW+x;if (q.ar[0][i] < 1e8 || q.ar[1][i] < 1e8) ix.push(i); } });
  const n=q.n=ix.length,mk4=()=>new Float32Array(n);
  q.ix=Int32Array.from(ix);['aT','aB','tb','tr','bb','br','bh'].forEach(k=>q[k]=mk4());
  times(n,j=>{
    const i=ix[j],m=.7+.3*q.G[i]+.3*q.V[i],a=q.ar[0][i],b=q.ar[1][i],u=q.nd[0][i],v=q.nd[1][i];
    q.aT[j]=a;q.aB[j]=b;
    if (a < 1e8) { q.tb[j]=sst(1,.86,u)*(.42+.2*(1-u))*m;q.tr[j]=.4*sst(.72,.93,u)*sst(1,.95,u)*m; }
    if (b < 1e8) { const F=1+1.7*(q.F[i]-.5);q.bb[j]=sst(1,.5,v)*(.2+.42*Math.pow(1-v,.7))*F;q.br[j]=.2*sst(.45,.78,v)*sst(1,.86,v)*m*F;q.bh[j]=sst(.55,0,v)*(.2+.5*q.G[i]); }
    q.first=Math.min(q.first,a,b);
  });
  q.TL=ramp([[0,255,255,255],[.5,196,186,178],[1,128,114,108]]);
  q.BL=ramp([[0,255,255,255],[.12,242,221,212],[.3,216,162,148],[.5,172,90,78],[.72,124,42,38],[1,64,22,20]]);
  q.hc=document.createElement('canvas');q.hc.width=HW;q.hc.height=HH;
  q.hx=q.hc.getContext('2d');q.im=q.hx.createImageData(HW,HH);q.px=new Uint32Array(q.im.data.buffer);
  [q.big,q.cut]=[0,1].map(()=>{ const v=document.createElement('canvas');v.width=W;v.height=H;return v; });
  q.ar=q.nd=q.F=q.G=q.V=q.cl=null;q.src=null;
}

// write stain colours for time T into the half-size canvas
function paintStains(T) {
  const q=SQ,TL=q.TL,BL=q.BL,e=Math.exp;
  q.ix.forEach((p,j)=>{
    const ta=T-q.aT[j],ba=T-q.aB[j];
    if (ta <= 0 && ba <= 0) return;
    let r=255,g=255,b=255;
    if (ta > 0) {
      const v=q.tb[j]*(1-e(-ta/.8))*(1-.5*sst(25,80,ta))+q.tr[j]*sst(0,25,ta),k=Math.min(255,v*255 | 0)*3;
      r=TL[k];g=TL[k+1];b=TL[k+2];
    }
    if (ba > 0) {
      const deep=1-e(-ba/35),thin=ta > 0 && q.aT[j] < q.aB[j] ? .88 : 1;
      const v=Math.min(1,(q.bb[j]*(.75+.25*deep)*(1-e(-ba/10))+q.br[j]*sst(0,20,ba)+q.bh[j]*deep*.55)*(1+.12*(1-e(-ba/200)))*thin*STAIN.bloodDeep),k=(v*255 | 0)*3;
      r=r*BL[k]/255;g=g*BL[k+1]/255;b=b*BL[k+2]/255;
    }
    q.px[p]=0xff000000 | (b << 16) | (g << 8) | r;
  });
  q.hx.putImageData(q.im,0,0);
  const c=q.big.getContext('2d');
  c.clearRect(0,0,W,H);c.imageSmoothingQuality='high';c.filter='blur(.7px)';c.drawImage(q.hc,0,0,W,H);c.filter='none';
}
// the tear itself: a small clear drop at the front of every run
function drops(c,T,low) {
  SQ.ways.forEach(w=>{
    const n=w.length-1;if ((w[0][1] > 790) !== low || T < w[0][2] || T > w[n][2]+5) return;
    let i=0;while (i < n && w[i+1][2] < T) i++;
    const a=w[i],b=w[Math.min(n,i+1)],u=i < n ? sst(0,1,(T-a[2])/(b[2]-a[2])) : 0,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
    c.globalAlpha=sst(0,1.5,T-w[0][2])*(1-sst(1,5,T-w[n][2]));
    c.save();c.translate(x,y);c.scale(STAIN.drop,STAIN.drop);
    c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(1.5,-3,4,-1,3.6,2);c.arc(0,2,3.6,0,Math.PI);c.bezierCurveTo(-4,-1,-1.5,-3,0,-8);
    c.fillStyle='rgba(96,82,78,.42)';c.fill();c.strokeStyle='rgba(48,34,30,.4)';c.lineWidth=.8;c.stroke();
    c.beginPath();c.ellipse(-1.2,1,.9,1.8,.3,0,6.283);c.fillStyle='rgba(255,252,246,.85)';c.fill();c.restore();
    c.globalAlpha=1;
  });
}
// called every frame. T = seconds since the picture opened
function stainStep(T) {
  const q=SQ;
  if (!q.px) return;
  if (L.done && (T < q.first || (T-q.last < (T > STAIN.slowAfter ? 1 : STAIN.tick) && T >= q.last))) return;
  q.last=T;L.done=true;
  if (T > q.first) paintStains(T);
  ['bld','pallu'].forEach(k=>{
    const g=L[k+'Wet'],c=dc(g);
    g.clear();c.drawImage(L[k].canvas,0,0);
    if (T > q.first) {
      const x=q.cut.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(q.big,0,0);
      x.globalCompositeOperation='destination-in';x.drawImage(L[k].canvas,0,0);
      c.globalCompositeOperation='multiply';c.drawImage(q.cut,0,0);
      c.globalCompositeOperation='destination-in';c.drawImage(L[k].canvas,0,0);c.globalCompositeOperation='source-over';
      drops(c,T,k === 'pallu');
    }
  });
}
