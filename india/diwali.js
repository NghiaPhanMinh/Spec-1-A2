// noprotect
// India: who lights the sky (A2), packed for the India page. Everything is inside Diwali, so no name leaks out.
// Use: const jobs=Diwali.steps(seed,finished) (run one job per frame), then Diwali.draw(ctx) every frame until it returns true.
//
// MY PLAN
// 1. Idea: everyone looks up at the Diwali sky. Nobody looks at the women below who worked for it.
// 2. The sky has all the colours of our palette. The women have only browns.
// 3. What repeats: the brush marks. What is different every time: the night, the colours, the pattern of the sky,
//    (13 patterns, sometimes two together), the kind of brush, how heavy it is. No sky comes back. The women never change, only their places do.
// 4. What moves: a pencil sketch, the ground in wide brown strokes, then the women in two layers of watercolour.
//    A wide brush paints the background of the sky, wet colour spreads out on it, and then the strokes fill the sky
//    while the women are still being painted. Watercolour is only for the women: they are soft, their sky is loud.
//
// Credits: wash, deform, densify and dryBrush come from my group's asset kit (Maxie's watercolour brush and dry brush).
// The idea of painting each mark once in black and then colouring it comes from the Afghanistan page (jjadeu).
// The four kinds of marks (soft dabs, grain, chalk outlines, thin flowing lines) were studied from p5.brush by Alejandro Campos.
// Code written with AI help (Claude).
const Diwali = (() => {
  // ---------- settings and helpers ----------
  // CONFIG: when each part begins (seconds), and the colours
  const CONFIG={
    pencil:.3,ground:.6,back:1.2,women:2.9,start:6.2,   // seconds when each part begins; back = the background of the sky, start = its first stroke
    sky:15,                                 // seconds the sky takes to fill
    pal:{ cream:'#DFD2C2',straw:'#CAB277',clay:'#946C52',wood:'#74503D',brick:'#472C23',soot:'#1A0D0B',red:'#823730',plum:'#734358',moss:'#505B3F',brass:'#C3AD5D',rose:'#BE847F' }
  };
  const W=1920,H=1080,PAPER='#EADFCD';
  let GRAIN,SHEETS={},ART={},clock=0;

  // small helpers
  const P=k=>CONFIG.pal[k];
  // the p5 editor cuts off every for loop that takes longer than 0.1 s, so the long ones are written as times(how many, what to do)
  const times=(n,f)=>new Uint8Array(Math.max(0,Math.ceil(n))).forEach((_,i)=>f(i));
  const pick=a=>a[floor(random(a.length))];
  const RGB=[0,1,2],part3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const rgba=(h,a)=>'rgba('+part3(h)+','+a+')';
  const mixc=(a,b,t)=>{ const p=part3(a),q=part3(b);return '#'+p.map((v,i)=>round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('');};
  const lum=h=>{ const [r,g,b]=part3(h);return (.3*r+.59*g+.11*b)/255;};
  const path=(c,pts)=>{ c.beginPath();pts.forEach((p,i)=>i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));c.closePath();};
  const ease=(a,b,x)=>{ const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
  // a clean, see-through sheet; each has a name and is used again for the next picture
  function sheet(name) {
    if (!SHEETS[name]) { const v=document.createElement('canvas');v.width=W;v.height=H;SHEETS[name]=v.getContext('2d');SHEETS[name].name=name;}
    const c=SHEETS[name];c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);return c;
  }

  // ---------- brushes ----------
  const BOX=260;
  let BANK={},TINTS={};

  function densify(pts,seg) {
    const o=[];
    pts.forEach((a,i)=>{ const b=pts[(i+1)%pts.length],k=max(1,floor(dist(a[0],a[1],b[0],b[1])/seg));times(k,t=>o.push([lerp(a[0],b[0],t/k),lerp(a[1],b[1],t/k)]));});
    return o;
  }
  function deform(pts,depth,v) {
    times(depth,()=>{
      const o=[];
      pts.forEach((a,i)=>{ const b=pts[(i+1)%pts.length],l=dist(a[0],a[1],b[0],b[1])*v*.22;o.push(a,[(a[0]+b[0])/2+randomGaussian()*l,(a[1]+b[1])/2+randomGaussian()*l]);});
      pts=o;
    });
    return pts;
  }
  // many see-through layers; the paint is darker along the edge
  function wash(c,pts,col,al,layers,v,rim,depth=3) {
    const base=deform(densify(pts,140),depth,v);
    c.fillStyle=rgba(col,al);times(layers,()=>{ path(c,deform(base,depth,v*.8));c.fill();});
    if (rim) { c.strokeStyle=rgba(col,.22*rim);c.lineWidth=2.5;c.lineJoin='round';path(c,deform(base,2,v*.3));c.stroke();}
  }
  // hairs side by side along a line; the stroke runs dry at its end
  function dryBrush(c,line,w,col,hairs) {
    const n=line.length;c.lineCap='round';
    times(hairs,b=>{
      const off=(b/(hairs-1)-.5)*w,from=floor(random(n*.08)),to=n-1-floor(random(n*.25));c.lineWidth=random(2.5,5.5);
      for (let i=from;i < to;i++) {
        const p=line[i],q=line[i+1],l=dist(p[0],p[1],q[0],q[1]) || 1,f=i/n,nx=-(q[1]-p[1])/l*off,ny=(q[0]-p[0])/l*off;
        c.strokeStyle=rgba(col,.9*(1-f*f*f*.75));c.beginPath();c.moveTo(p[0]+nx,p[1]+ny);c.lineTo(q[0]+nx,q[1]+ny);c.stroke();
      }
    });
  }
  // a chalk line: many small crumbs
  function chalk(c,pts,w,col) {
    c.fillStyle=col;
    pts.slice(1).forEach((b,i)=>{ const a=pts[i],n=ceil(dist(a[0],a[1],b[0],b[1])*w*.42);
      times(n,()=>{ const t=random(),r=random(.5,1.5);c.globalAlpha=random(.35,1);c.fillRect(lerp(a[0],b[0],t)+randomGaussian()*w*.32,lerp(a[1],b[1],t)+randomGaussian()*w*.32,r,r);});});
    c.globalAlpha=1;
  }
  const ring=(rx,ry,n)=>Array.from({ length:n },(_,i)=>[BOX/2+cos(i*TWO_PI/n)*rx,BOX/2+sin(i*TWO_PI/n)*ry]);
  // small drawings for the chalk: an oil lamp, a paisley, a marigold, a star, a diamond, a leaf
  const DRAWINGS=[
    [[40,120],[70,170],[130,186],[190,170],[222,116],[170,130],[110,132],[40,120]],
    [[130,40],[176,70],[188,128],[160,184],[110,196],[76,160],[84,112],[122,100],[142,126],[126,150]],
    Array.from({ length:33 },(_,i)=>{ const a=i*Math.PI/16,r=i%4 < 2 ? 88 : 62;return [130+Math.cos(a)*r,130+Math.sin(a)*r];}),
    Array.from({ length:17 },(_,i)=>{ const a=i*Math.PI/8,r=i%2 ? 34 : 96;return [130+Math.cos(a)*r,130+Math.sin(a)*r];}),
    [[30,130],[130,78],[230,130],[130,182],[30,130]],
    [[30,130],[90,84],[170,88],[232,130],[168,170],[92,176],[30,130]]
  ];
  // every mark is painted in black inside a square of BOX; n = how many versions
  const MARKS={
    dab:[9,c=>wash(c,ring(random(80,106),random(52,88),10),'#000000',.11,13,.85,1)],
    flick:[8,c=>wash(c,ring(random(104,118),random(13,26),12),'#000000',.12,10,.9,.9)],
    brush:[8,c=>{ const k=random(6.28),sag=random(-16,16),l=[];for (let x=14;x < 248;x+=9) { l.push([x,130+sin(x/70+k)*6+sag*sin(PI*x/BOX)]);}dryBrush(c,l,random(38,92),'#000000',floor(random(18,30)));}],
    cloud:[5,c=>{ c.translate(39,39);c.scale(.7,.7);times(3,()=>wash(c,ring(random(50,78),random(44,70),11).map(([x,y])=>[x+random(-16,16),y+random(-14,14)]),'#000000',.022,20,1.9,0));}],
    grain:[5,c=>{ c.fillStyle='#000';times(2600,()=>{ const r=abs(randomGaussian())*46,a=random(6.28),s=random(.8,2);c.globalAlpha=random(.3,.9);c.fillRect(130+cos(a)*r,130+sin(a)*r*.7,s,s);});c.globalAlpha=1;}],
    hatch:[6,c=>{ const g=random(9,17);for (let x=40;x < 220;x+=g) { chalk(c,[[x+random(-5,5),70+random(-14,14)],[x+random(8,30),190+random(-14,14)]],random(2,4),'#000');}}],
    outline:[12,(c,i)=>chalk(c,DRAWINGS[i%6].map(([x,y])=>[x+random(-9,9),y+random(-9,9)]),random(3.5,8),'#000')]
  };
  function makeMarks() {
    TINTS={};
    Object.entries(MARKS).forEach(([k,[n,f]])=>{ BANK[k]=Array.from({ length:n },(_,i)=>{ const v=document.createElement('canvas');v.width=v.height=BOX;f(v.getContext('2d'),i);return v;});});
  }
  // the same mark in a colour
  function tinted(k,i,col) {
    const key=k+i+col;
    if (!TINTS[key]) { const v=document.createElement('canvas'),c=v.getContext('2d');v.width=v.height=BOX;c.drawImage(BANK[k][i],0,0);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,BOX,BOX);TINTS[key]=v;}
    return TINTS[key];
  }
  // put a mark on canvas c; q = how far the brush has come (0 to 1)
  function putMark(c,{ k,i,col,x,y,w,h,ang,al,mix },q) {
    const v=tinted(k,i,col),long=k === 'brush' || k === 'flick';
    c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation=mix;c.globalAlpha=long ? al : al*min(1,q*3);
    // pulled along its length by hairs, some ahead of the others
    if (long && q < 1) { times(7,j=>{ const u=min(1,max(.01,q*1.3-(j*5+i)%7*.043)),e=BOX/7;c.drawImage(v,0,j*e,BOX*u,e,-w/2,-h/2+j*h/7,w*u,h/7);});}
    else if (long) c.drawImage(v,-w/2,-h/2,w,h);
    else { const s=.35+.65*q;c.scale(s,s);c.drawImage(v,-w/2,-h/2,w,h);}   // pressed on the paper: the paint spreads
    c.restore();
  }
  // a wide, rough brush for the background: many hairs, each with its own tone, speed and end. dry = how fast the paint runs out
  function wideStroke({ x0,y0,x1,y1,w,col,t0,dur,dry=.3,bend=0 }) {
    const n=ceil(w/6);
    return { x0,y0,x1,y1,w,t0,dur,dry,bend,k:random(99),hairs:Array.from({ length:n },(_,j)=>{ const o=(j+.5)/n-.5,edge=o*o*.16;   // the brush is round: its outer hairs touch later and leave earlier
      return { o,wd:w/n*random(1.5,3),lag:random(.1),from:edge+random(.02),end:1-edge-random(.07),i:0,col:mixc(col,P(random() < .5 ? 'soot' : 'cream'),random(.08)) };}) };
  }
  // paint all wide strokes as far as they are at second t. Only the new part is drawn, so it costs almost nothing
  function drawWide(c,list,t) {
    c.save();c.lineCap=c.lineJoin='round';
    list.forEach(s=>{
      if (t < s.t0 || s.full) return;
      const N=ceil(dist(s.x0,s.y0,s.x1,s.y1)/13),q=ease(0,s.dur,t-s.t0),a=atan2(s.y1-s.y0,s.x1-s.x0),sa=sin(a),ca=cos(a);s.full=q === 1;
      const at=(h,i)=>{ const u=i/N,o=h.o*s.w*(.72+noise(s.k+u*2.2)*.6)+(noise(s.k+20+u*2.6)-.5)*s.w*.5+(noise(s.k+u*5,h.o*5)-.5)*14+sin(u*PI)*s.bend;return [lerp(s.x0,s.x1,u)-sa*o,lerp(s.y0,s.y1,u)+ca*o];};
      s.hairs.forEach(h=>{
        const to=floor(N*min(h.end,max(0,q*1.1-h.lag*(1-q))));h.i=max(h.i,floor(h.from*N));if (to <= h.i) return;
        c.strokeStyle=h.col;let wd=-1;
        for (let i=h.i;i < to;i++) {
          const u=i/N,full=round(min(1,max(0,(noise(s.k+u*7,h.o*8+50)-s.dry*(.3+u*.7))*5))*5)/5;   // where the paint runs out the hair gets thin, then stops
          if (full !== wd) { if (wd > 0) c.stroke();wd=full;c.lineWidth=h.wd*full || 1;c.beginPath();c.moveTo(...at(h,max(0,i-1)));c.lineTo(...at(h,i));}
          if (full) c.lineTo(...at(h,i+1));
        }
        if (wd > 0) c.stroke();
        h.i=to;
      });
    });
    c.restore();
  }
  // rows of wide strokes that cover an area, painted by two hands: one starts left, one starts right. col(y) = the colour there
  function wideRows({ y0,y1,w,t0,dur,col,tilt=0,dry }) {
    const n=ceil((y1-y0)/(w*.46)),o=[];
    times(n,i=>{ const y=lerp(y0,y1,(i+.5)/n),m=W*random(.36,.64),d=dur/n;
      [[-W*.16,m+W*.12,0],[W*1.16,m-W*.12,.35]].forEach(([a,b,late],j)=>{ const flip=(i+j)%2 && i,e=tilt*(a-b)/2*(j ? -1 : 1);o.push(wideStroke({ x0:flip ? b : a,x1:flip ? a : b,y0:y+random(-12,12)-e*(flip ? -1 : 1),y1:y+random(-12,12)+e*(flip ? -1 : 1),w:w*random(.85,1.15),col:col(y),t0:t0+(i+late)*d,dur:d*1.15,bend:random(-34,34),dry }));});
    });
    return o;
  }

  // ---------- watercolour and the hand ----------
  // water() makes one wash like real watercolour: colours melt into each other, paint collects along the edge, it settles in the paper.
  // sweep() decides when a brush reaches each spot, reveal() shows only what the brush has reached, still dark and wet.
  const M=Math,PEN=document.createElement('canvas').getContext('2d',{ willReadFrequently:true });
  let TOOTH;   // the grain of the paper
  const RAMP=(a,b,x)=>{ const k=x <= a ? 0 : x >= b ? 1 : (x-a)/(b-a);return k*k*(3-2*k);};
  // smooth noise on a grid, about -.5 to .5; cells = [[cell size, weight]]
  function field(w,h,cells) {
    const o=new Float32Array(w*h);
    cells.forEach(([cs,wt])=>{
      const gw=M.ceil(w/cs)+2,gr=Float32Array.from({ length:gw*(M.ceil(h/cs)+2) },()=>random()),cx=new Int32Array(w),cw=new Float32Array(w);
      times(w,x=>{ const u=x/cs,f=u-(u|0);cx[x]=u|0;cw[x]=f*f*(3-2*f);});
      times(h,y=>{
        const v=y/cs,gy=v|0,f=v-gy,sy=f*f*(3-2*f);
        times(w,x=>{ const i=gy*gw+cx[x],s=cw[x],a=gr[i]+(gr[i+1]-gr[i])*s,b=gr[i+gw]+(gr[i+gw+1]-gr[i+gw])*s;o[y*w+x]+=(a+(b-a)*sy-.5)*wt;});
      });
    });
    return o;
  }
  // blur: the average of a square, twice
  function blurred(m,w,h,r) {
    let a=m;
    times(2,()=>[[w,h,1,w],[h,w,w,1]].forEach(([n,k,dx,dy])=>{
      const b=new Float32Array(w*h),q=1/(2*r+1);
      times(k,j=>{
        let s=0;const o=j*dy;
        for (let i=-r;i <= r;i++) { s+=a[o+M.min(n-1,M.max(0,i))*dx];}
        times(n,i=>{ b[o+i*dx]=s*q;s+=a[o+M.min(n-1,i+r+1)*dx]-a[o+M.max(0,i-r)*dx];});
      });
      a=b;
    }));
    return a;
  }
  /* one wash on canvas c
     pts   outline                        cols  '#hex' or [[x,y,'#hex'],...]: colours that melt into each other
     d     how much paint (1 = full)      soft  0 to 1: how much of the edge runs away, run = how far (px)
     rim   paint collected at the edge    bloom number of water blooms    flow  how cloudy */
  function water(c,{ pts,cols,d=1,soft=.12,run=9,rim=.5,bloom=0,flow=1,rough=.05 }) {
    const p=rough ? deform(pts,1,rough*3) : pts,xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),pad=run*2+6;
    const x0=M.max(0,M.floor(M.min(...xs)-pad)),y0=M.max(0,M.floor(M.min(...ys)-pad)),w=M.min(W,M.ceil(M.max(...xs)+pad))-x0,h=M.min(H,M.ceil(M.max(...ys)+pad))-y0;
    if (w < 4 || h < 4) return;
    PEN.canvas.width=w;PEN.canvas.height=h;PEN.translate(-x0,-y0);PEN.fillStyle='#000';path(PEN,p);PEN.fill();
    const im=PEN.getImageData(0,0,w,h),D=im.data,m=new Float32Array(w*h);
    m.forEach((_,i)=>{ m[i]=D[i*4+3]/255;});
    const hw=M.ceil(w/4),hh=M.ceil(h/4),near=blurred(m,w,h,1),mid=blurred(m,w,h,3),far=soft ? blurred(m,w,h,run) : m;
    const fine=field(w,h,[[2,.35],[6,.25]]),lost=field(hw,hh,[[30,1],[11,.5]]),cloudy=field(hw,hh,[[40,1],[14,.7],[5,.35]]);
    const blooms=Array.from({ length:bloom },()=>{ const q=pick(p),e=random(.2,.8);return [lerp(q[0],x0+w/2,e),lerp(q[1],y0+h/2,e),random(.12,.3)*M.min(w,h)+10];});
    // the colours melt: a very small picture, read softly
    const list=typeof cols === 'string' ? [[0,0,cols]] : cols,rgb=list.map(q=>part3(q[2])),g=10,sw=M.ceil(w/g)+2,sh=M.ceil(h/g)+2,wob=field(sw*2,sh,[[6,1],[3,.5]]),sm=new Float32Array(sw*sh*3),wide=M.min(130,M.max(w,h)*.35);
    times(sh,y=>times(sw,x=>{
      const i=y*sw+x,px=x0+x*g+wob[y*sw*2+x]*wide,py=y0+y*g+wob[y*sw*2+x+sw]*wide;let sum=0;
      list.forEach((q,n)=>{ const e=1/(M.pow((px-q[0])**2+(py-q[1])**2,1.3)+200);sum+=e;RGB.forEach(k=>{ sm[i*3+k]+=rgb[n][k]*e;});});
      RGB.forEach(k=>{ sm[i*3+k]=M.log(M.max(2,sm[i*3+k]/sum)/255);});
    }));
    times(h,y=>{
      const v=y/g,b=v|0,gg=v-b;
      times(w,x=>{
        const i=y*w+x,j=i*4,q4=(y>>2)*hw+(x>>2);D[j+3]=0;
        if (near[i] < .01 && far[i] < .03) return;
        const s=soft ? RAMP(.62-soft,.95-soft,lost[q4]+.5) : 0,al=RAMP(.3,.7,near[i]+fine[i]*.4)*(1-s)+RAMP(.12,.8,far[i]+fine[i]*.15)*s;
        if (al < .012) return;
        const e=M.max(0,1-mid[i])*2;let k=d*(.86+cloudy[q4]*.8*flow+(TOOTH[(y+y0&255)*256+(x+x0&255)]-.5)*.3)+rim*(1-s)*(e*e*.5+(near[i] < .8 ? .25 : 0));
        blooms.forEach(([bx,by,br])=>{ const q=M.hypot(x+x0-bx,y+y0-by)/br+cloudy[q4]*.5+fine[i]*.1;if (q < 1.2) k=k*(.74+.26*RAMP(.6,1.02,q))+d*.12*M.exp(-(((q-1)*13)**2));});
        k=M.max(.03,k);
        const u=x/g,a=u|0,f=u-a,z=(b*sw+a)*3;
        RGB.forEach(n=>{ D[j+n]=255*M.exp(((sm[z+n]*(1-f)+sm[z+3+n]*f)*(1-gg)+(sm[z+sw*3+n]*(1-f)+sm[z+sw*3+3+n]*f)*gg)*k);});
        D[j+3]=255*al;
      });
    });
    PEN.putImageData(im,0,0);c.save();c.globalCompositeOperation='multiply';c.drawImage(PEN.canvas,x0,y0);c.restore();
  }

  // ---------- the hand: when does the brush reach each spot? ----------
  const RS=3,RW=640,RH=360;
  let WAVE;
  const newMap=()=>new Float32Array(RW*RH).fill(1e9);
  // the brush goes back and forth over the shape, along its length. size = width of the brush
  function sweep(map,pts,{ t0,dur,size }) {
    const xs=pts.map(p=>p[0]/RS),ys=pts.map(p=>p[1]/RS),x0=M.max(0,M.floor(M.min(...xs)-4)),y0=M.max(0,M.floor(M.min(...ys)-4)),w=M.min(RW,M.ceil(M.max(...xs)+4))-x0,h=M.min(RH,M.ceil(M.max(...ys)+4))-y0;
    if (w < 1 || h < 1) return;
    PEN.canvas.width=w;PEN.canvas.height=h;PEN.translate(-x0,-y0);PEN.scale(1/RS,1/RS);PEN.lineWidth=10;PEN.lineJoin='round';path(PEN,pts);PEN.fill();PEN.stroke();
    const a=PEN.getImageData(0,0,w,h).data;
    // the long direction of the shape
    const n=xs.length,mx=xs.reduce((s,v)=>s+v)/n,my=ys.reduce((s,v)=>s+v)/n;let xx=0,yy=0,xy=0;xs.forEach((v,i)=>{ const p=v-mx,q=ys[i]-my;xx+=p*p;yy+=q*q;xy+=p*q;});
    const ang=.5*M.atan2(2*xy,xx-yy);
    const ca=M.cos(ang),sa=M.sin(ang),z=size/RS,row=new Int16Array(w*h).fill(-999),lo={},hi={};
    const along=(x,y)=>(x+x0)*ca+(y+y0)*sa,across=(x,y)=>(y+y0)*ca-(x+x0)*sa;
    times(h,y=>times(w,x=>{ const i=y*w+x;if (a[i*4+3] < 40) return;const r=M.floor(across(x,y)/z+WAVE[(y+y0)*RW+x+x0]*.9),u=along(x,y);row[i]=r;lo[r]=M.min(lo[r] ?? 1e9,u);hi[r]=M.max(hi[r] ?? -1e9,u);}));
    const rows=Object.keys(lo).map(Number).sort((p,q)=>p-q),start={};let sum=0;rows.forEach(r=>{ start[r]=sum;sum+=hi[r]-lo[r]+z;});
    times(h,y=>times(w,x=>{
      const i=y*w+x,r=row[i];if (r === -999) return;
      let q=along(x,y)-lo[r];if (r&1) q=hi[r]-lo[r]-q;
      const hair=HAIRS[(across(x,y)*1.6|0)&255];   // every hair of the brush is a little ahead or behind
      map[(y+y0)*RW+x+x0]=t0+dur*(start[r]+q)/sum+hair*M.min(.16,dur*.1);
    }));
  }
  let HAIRS;
  // wet colour that spreads out from x,y until it fills rx by ry
  function bleed(map,{ x,y,rx,ry,t0,dur }) {
    const a0=M.max(0,(x-rx)/RS|0),b0=M.max(0,(y-ry)/RS|0);
    times(M.min(RH,(y+ry)/RS)-b0,q=>times(M.min(RW,(x+rx)/RS)-a0,p=>{ const a=a0+p,b=b0+q,i=b*RW+a,d=M.hypot((a*RS-x)/rx,(b*RS-y)/ry)+WAVE[i]*.35;if (d < 1.1) map[i]=M.min(map[i],t0+dur*M.pow(M.max(0,d),1.5));}));
  }
  // show what the brush has reached at time t; fresh paint is darker and dries slowly
  function reveal(c,layer,map,t,{ y0=0,soft=.09,wet=.32,dry=1.5,op='source-over' }={}) {
    const r0=M.floor(y0/RS),rh=RH-r0;
    // every layer has its own small canvases: Safari mixes them up when one canvas is used twice in a frame
    layer.own=layer.own || ['dry','wet'].map(n=>{ const v=document.createElement('canvas');v.width=RW;v.height=rh;const m=v.getContext('2d',{ willReadFrequently:true }),im=m.createImageData(RW,rh);return { m,im,px:new Uint32Array(im.data.buffer),c2:sheet(n+' '+layer.name) };});
    const [A,B]=layer.own;let any=0;
    map.subarray(r0*RW).forEach((v,i)=>{ const e=t-v,a=e <= 0 ? 0 : e < soft ? e/soft : 1,f=a && e < dry ? a*(1-e/dry)*wet : 0;A.px[i]=a*255<<24;B.px[i]=f*255<<24;if (f) any=1;});
    const put=({ m,im,c2 },mode)=>{ m.putImageData(im,0,0);c2.globalCompositeOperation='source-over';c2.clearRect(0,0,W,H);c2.drawImage(m.canvas,0,r0*RS,W,rh*RS);c2.globalCompositeOperation='source-in';c2.drawImage(layer.canvas,0,0);c.globalCompositeOperation=mode;c.drawImage(c2.canvas,0,0);c.globalCompositeOperation='source-over';};
    put(A,op);if (any) { put(B,'multiply');}
  }
  // a drawn line that appears from its start to its end. Every line: { pts, t0, dur, w, col, al }
  function drawLines(c,list,t) {
    list.forEach(l=>{
      const n=l.pts.length-1,to=M.min(n,M.floor(n*ease(0,l.dur,t-l.t0)));l.i=l.i || 0;
      if (to <= l.i) return;
      c.strokeStyle=c.fillStyle=l.col;c.lineCap=l.al < .6 ? 'butt' : 'round';
      for (;l.i < to;l.i++) {
        const [x,y]=l.pts[l.i],[x2,y2]=l.pts[l.i+1],v=noise(l.i*.21,x*.013,y*.013);
        if (l.dots) { c.globalAlpha=l.al;if (l.i%l.dots === 0) { c.beginPath();c.arc(x,y,l.w*(.7+v*.6),0,6.3);c.fill();}continue;}
        if (v < l.skip) continue;
        c.globalAlpha=l.al*M.min(1,v*1.7);c.lineWidth=l.w*(.55+v*.9);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
      }
    });
    c.globalAlpha=1;
  }
  function makeHand() { WAVE=field(RW,RH,[[46,1],[14,.4]]);HAIRS=Float32Array.from({ length:256 },()=>random());}

  // ---------- the sky ----------
  // the night behind it, the colours, the pattern, which brushes are used and how heavy they are.
  const SKY=690;   // the sky ends about here
  let LAST={};   // the last pattern and colours, so the next sky is never the same
  // colours: only from our group's palette. First the paper or the night, then the paints, the most used first
  const COLOURS=[
    { night:['cream','straw',.25],paint:['red','brass','plum','moss','cream','brick'] },
    { night:['straw','cream',.45],paint:['red','soot','rose','brass','cream','moss'] },
    { night:['plum','soot',.62],paint:['brass','rose','red','cream','straw','clay'] },
    { night:['brick','soot',.45],paint:['brass','red','straw','rose','cream','plum'] },
    { night:['moss','soot',.6],paint:['brass','straw','rose','cream','red','clay'] },
    { night:['rose','cream',.6],paint:['plum','red','brass','brick','cream','moss'] },
    { night:['plum','brick',.55],paint:['rose','brass','cream','red','straw','moss'] },
    { night:['cream','rose',.18],paint:['plum','rose','moss','brass','red','soot'] }
  ];
  // brushes: [mark, length, height, how many, how strong]. Each sky uses one set
  const SETS=[
    { name:'dabs',marks:[['dab',1,.72,10,.9],['cloud',1.7,1.5,2,.8],['flick',1.2,.8,1,.9]] },
    { name:'dry brush',marks:[['brush',1.7,.8,9,.95],['dab',.6,.45,3,.9]] },
    { name:'flicks',marks:[['flick',1.5,1.25,10,.95],['dab',.5,.4,3,.95],['grain',1.3,1.2,1,.8]] },
    { name:'crayon',marks:[['hatch',1.1,.9,6,.95],['dab',.8,.6,5,.85],['outline',.8,.8,2,.95]] },
    { name:'mixed',marks:[['dab',1,.7,6,.9],['brush',1.5,.6,3,.9],['flick',1.3,1,3,.95],['hatch',.9,.8,1,.9]] }
  ];
  // patterns: each gives places [x, y, direction, when (0 to 1), size]
  // A drawn shape (a lantern, a feather...) needs exact marks: kind, place, direction, length, thickness and colour.
  // colour = ['L' or 'D', number]: a light or a dark paint of this sky. The marks of one shape belong together
  const exact=(k,x,y,a,l,th,c)=>[x,y,a,0,1,{ k,l,th,c }];
  const shapes=list=>list.flatMap((marks,j)=>marks.map((m,q)=>{ m[3]=.5*j/list.length+.5*q/marks.length;return m;}));
  const PART={ brush:[.9,.25],flick:[.85,.15],dab:[.72,.54] };   // how much of its box a mark fills: length, thickness
  const PATTERNS={
    // strokes that fall across the sky
    rain(n) {
      const a=random(.35,.75)*random([-1,1]),o=[];
      times(n,()=>{ const x=random(-60,W+60),y=random(-40,SKY);o.push([x,y,a+random(-.14,.14),(x*cos(a)+y*sin(a)*2+400)/(W+900),random(.5,1.25)]);});
      return o;
    },
    // fireworks: they open from the middle
    fireworks(n) {
      const o=[],m=floor(random(4,7)),c=Array.from({ length:m },(_,i)=>[(i+random(.25,.75))*W/m,random(130,430),random(170,340),random(12,26) | 0]);
      c.forEach(([cx,cy,r,arms],j)=>times(n/m,()=>{ const q=sqrt(random()),arm=floor(random(arms)),a=(arm+random(-.12,.12))*TWO_PI/arms;o.push([cx+cos(a)*r*q,cy+sin(a)*r*q*.94+q*q*26,a,(j+q)/m,.35+q*.75,{ c:[arm%2 ? 'L' : 'D',j+(arm>>1)] }]);}));
      return o;
    },
    // a rangoli in the sky: rings, each ring with its own mark and colour
    rangoli() {
      const many=floor(random(1,4)),R=[0,345,280,215][many]*random(.88,1.05),fold=floor(random(8,15)),rings=floor(random(6,10)),wide=random(1,1.25);
      return shapes(Array.from({ length:many },(_,j)=>{ const cx=(j+random(.42,.58))*W/many,cy=random(310,370),o=[exact('dab',cx,cy,0,R*2.3*wide,R*2.1,['D',j])];
        times(rings,i=>{ const r=R*(i+.6)/rings,m=fold*(i < 2 ? 1 : i < 5 ? 2 : 3),kind=pick(['dab','flick','brush']),lean=random([0,0,HALF_PI,.6]),arc=TWO_PI*r/m,gap=R/rings;
          times(m,q=>{ const a=(q+(i%2)*.5)*TWO_PI/m;o.push(exact(kind,cx+cos(a)*r*wide,cy+sin(a)*r,a+lean,lean ? arc*1.1 : gap*1.35,lean ? gap*.7 : min(arc*.75,gap),[i%2 ? 'D' : 'L',j+i]));});});
        return o;}));
    },
    // the sky turns around a few points
    swirl(n) {
      const o=[],c=Array.from({ length:floor(random(2,5)) },()=>[random(W),random(60,SKY-120),random([-1,1])]);
      times(n,()=>{ const x=random(-40,W+40),y=random(-30,SKY);let u=.5,v=0,near=1e9;c.forEach(([a,b,s])=>{ const dx=x-a,dy=y-b,d=dx*dx+dy*dy+2000;u+=-dy*s/d*260;v+=dx*s/d*260;near=min(near,d);});o.push([x,y,atan2(v,u),min(1,sqrt(near)/760),random(.5,1.15)]);});
      return o;
    },
    // waves, like a leheriya cloth
    waves(n) {
      const o=[],rows=floor(random(8,13)),amp=random(24,70),k=random(.004,.009),ph=random(6),per=ceil(n/rows);
      times(rows,j=>times(per,i=>{ const x=(i+random(.2,.8))*W/per,y=j*SKY/rows+30+sin(x*k+ph+j*.35)*amp;o.push([x,y+random(-9,9),atan(cos(x*k+ph+j*.35)*amp*k),(x/W+j*.35)/(1+rows*.35),random(.5,1.8),{ c:[j%2 ? 'L' : 'D',j>>1] }]);}));
      return o;
    },
    // garlands of marigolds, hung from side to side
    garlands() {
      const rows=floor(random(4,7)),thick=random(26,40),kind=pick(['dab','dab','flick']);
      return shapes(shuffle(Array.from({ length:rows },(_,j)=>{ const bows=floor(random(2,5)),wd=W/bows,sag=random(80,180),y0=j*SKY*.8/rows-15,shift=random(wd),block=floor(random(3,8)),o=[];
        const at=x=>{ const u=((x+shift)%wd)/wd;return [x,y0+4*u*(1-u)*sag,atan((4-8*u)*sag/wd)];},strand=(x,y,m,a,c)=>times(m,i=>o.push(exact(kind,x+random(-4,4),y+i*thick*.8,a,thick*1.4,thick,[c(i) ? 'L' : 'D',j+(c(i) ? 0 : 1)])));
        for (let x=-30;x < W+60;x+=110) { const [a,b,c]=at(x+30);o.push(exact('brush',a,b,c,170,thick*1.9,['D',j]));}   // a dark line under the flowers
        for (let x=0,i=0;x < W+20;x+=thick*.85,i++) { const [a,b,c]=at(x+1);o.push(exact(kind,a,b+random(-4,4),c,thick*1.5,thick,[floor(i/block)%2 ? 'D' : 'L',j+(floor(i/block)%2 ? 1 : floor(i/block/2))]));}
        times(bows+1,b=>strand(b*wd-shift,y0,floor(random(3,8)),HALF_PI,i=>i%3 < 2));
        return o;})));
    },
    // lights that climb up from the women
    rising(n) {
      const o=[];
      times(40,j=>{ const x0=(j+random())*W/40,s=random(6.28),m=floor(n/40);times(m,i=>{ const q=i/m;o.push([x0+sin(q*5+s)*60*q+random(-12,12)*(1+q*3),SKY-20-q*(SKY-20),-HALF_PI+cos(q*5+s)*.4,q*.85+random(.15),.3+q*.95]);});});
      return o;
    },
    // lanterns on strings, round ones and stars
    lanterns() {
      const rows=floor(random(1,4)),cols=floor(random(4,8)),stars=random([0,1,.5]),r0=min(W/cols*.27,(SKY-60)/rows*.3)*random(.85,1.05),o=[];
      times(rows,j=>times(cols,i=>{ const x=(i+.35+(j%2)*.3+random(-.1,.1))*W/cols,y=r0*1.5+20+j*(SKY-90)/rows+random(90)/rows,r=r0*random(.8,1.15),c=i+j*2,m=[exact('flick',x,(y-r)/2,HALF_PI,y,7,['L',c]),exact('dab',x,y+r*.3,HALF_PI,r*4,r*3.2,['D',c])];
        if (random() < stars) { times(10,q=>{ const a=q*TWO_PI/10;m.push(exact('brush',x+cos(a)*r*.62,y+sin(a)*r*.62,a,r*1.05,r*(q%2 ? .3 : .5),[q%2 ? 'D' : 'L',c+1]));});m.push(exact('dab',x,y,0,r*.65,r*.65,['L',c+2]));}
        else { [-2,2,-1,1,0].forEach(q=>m.push(exact('brush',x+q*r*.4,y,HALF_PI,2*r*sqrt(1-q*q*.16),r*.48,[q%2 ? 'D' : 'L',c+1])));[-1,1].forEach(q=>m.push(exact('brush',x,y+q*r*1.02,0,r*1.3,r*.26,['L',c+2])));}
        times(5,q=>m.push(exact('flick',x+(q-2)*r*.28,y+r*1.7,HALF_PI-(q-2)*.08,r*random(1,1.6),r*.17,[q%2 ? 'D' : 'L',c+1])));
        o.push(m);}));
      return shapes(shuffle(o));
    },
    // big paisleys (mango shapes) in layers
    paisley() {
      const many=floor(random(3,6));
      return shapes(shuffle(Array.from({ length:many },(_,j)=>{ const R=min(205,W/many*.4)*random(.75,1.05),x=(j+random(.4,.6))*W/many,y=random(R+20,SKY-R-40),rot=random(-.6,.6)+(random() < .25 ? PI : 0),flip=random([-1,1]);
        const at=(a,k)=>{ const v=-cos(a)*R*k+(1-k)*R*.3,u=(R*.74*k*sin(a)*pow(abs(sin(a/2)),1.1)+sq(max(0,.35-v/R))*R*.36)*flip;return [x+u*cos(rot)-v*sin(rot),y+u*sin(rot)+v*cos(rot)];};
        const ring=(k,m,kind,l,th,c)=>Array.from({ length:m },(_,q)=>{ const a=(q+.5)*TWO_PI/m,p=at(a,k),e=at(a+.05,k);return exact(kind,p[0],p[1],atan2(e[1]-p[1],e[0]-p[0]),l*R,th*R,[c,j+(c === 'L' ? floor(k*3) : 1)]);});
        const b=at(PI,.15),u=at(.9,.62);
        return [exact('dab',b[0],b[1],rot,R*2.3,R*2.1,['D',j]),exact('dab',u[0],u[1],rot+HALF_PI,R*1.5,R*1.1,['D',j]),...ring(1.22,22,'dab',.11,.11,'L'),...ring(1,24,'flick',.36,.14,'L'),...ring(.74,16,'dab',.26,.15,'D'),...ring(.5,11,'flick',.3,.13,'L'),...ring(.22,5,'dab',.2,.2,'L')];})));
    },
    // one or two peacock fans: long feathers with an eye at the end
    peacock() {
      const many=random([1,1,2]),k=floor(random(13,20)),rows=floor(random(2,4));
      return shapes(Array.from({ length:many },(_,j)=>{ const R=many === 1 ? random(530,620) : random(400,470),bx=many === 1 ? W*random(.35,.65) : W*(j ? random(.7,.78) : random(.22,.3)),by=SKY-10,open=random(2.3,2.9),dir=q=>-HALF_PI+(q-.5)*open,o=[];
        times(8,i=>{ const a=dir((i+.5)/8);o.push(exact('dab',bx+cos(a)*R*.62,by+sin(a)*R*.62,a,R*1.05,R*.5,['D',j]));});
        times(k,i=>{ const a=dir((i+.5)/k);o.push(exact('flick',bx+cos(a)*R*.5,by+sin(a)*R*.5,a,R*.85,R*.024,['L',1]));[.36,.5,.64].forEach(d=>[-1,1].forEach(e=>o.push(exact('flick',bx+cos(a+e*.035)*R*d,by+sin(a+e*.035)*R*d,a+e*.5,R*.13,R*.016,['L',2]))));});
        times(rows,w=>{ const d=.93-w*.2,m=k-(w%2);times(m,i=>{ const a=dir((i+.5+(w%2)*.5)/k),z=open*d/k*(w ? .95 : 1.05),x=bx+cos(a)*R*d,y=by+sin(a)*R*d;[[1.5,1,'L',0],[.85,.66,'D',1],[.42,.36,'L',1]].forEach(([l,th,c,n])=>o.push(exact('dab',x,y,a,R*z*l,R*z*th,[c,n+w])));});});
        o.push(exact('dab',bx,by-R*.1,0,R*.3,R*.3,['L',0]));
        return o;}));
    },
    // open lotus flowers: rings of petals, each petal with a line in it
    lotus() {
      const many=floor(random(3,7)),petals=floor(random(8,13)),rings=floor(random(3,5));
      return shapes(shuffle(Array.from({ length:many },(_,j)=>{ const R=min(250,W/many*.5)*random(.7,1.05),x=(j+random(.42,.58))*W/many,y=random(R*.8,SKY-R*.85),turn=random(6.28),o=[exact('dab',x,y,0,R*2.5,R*2.3,['D',j])];
        times(rings,i=>{ const r=R*(1-i/rings*.85),c=i%2 ? 'D' : 'L';times(petals,q=>{ const a=turn+(q+i*.5)*TWO_PI/petals,px=x+cos(a)*r*.64,py=y+sin(a)*r*.64;o.push(exact('dab',px,py,a,r*.78,r*3.1/petals,[c,j+i]),exact('flick',px,py,a,r*.5,r*.05,[i%2 ? 'L' : 'D',j+i+1]));});});
        o.push(exact('dab',x,y,0,R*.26,R*.26,['L',j+1]));times(9,q=>o.push(exact('dab',x+cos(q*.7)*R*.12,y+sin(q*.7)*R*.12,0,R*.04,R*.04,['D',j])));
        return o;})));
    },
    // bandhani: dots in diamonds or circles inside each other, like tie-dyed cloth
    bandhani() {
      const many=floor(random(2,5)),round2=random() < .35,rings=floor(random([0,0,6,5,4][many],[0,0,9,7,6][many])),s=min(W/many*.46,330)/rings;
      return shapes(Array.from({ length:many },(_,j)=>{ const x=(j+random(.45,.55))*W/many,y=random(310,370),R=rings*s,o=[exact('dab',x,y,0,R*2.4,R*2.2,['D',j])];
        times(rings+1,i=>times(i ? i*(round2 ? 6 : 7) : 1,q=>{ const a=q*TWO_PI/(i*(round2 ? 6 : 7) || 1),d=i*s/(round2 ? 1 : abs(cos(a))+abs(sin(a)));o.push(exact('dab',x+cos(a)*d*(round2 ? 1 : 1.25),y+sin(a)*d,random(6.28),s*random(.5,.66),s*random(.48,.6),[i%3 === 2 ? 'D' : 'L',j+(i%3 === 2 ? 1 : i>>1)]));}));
        return o;}));
    },
    // a lattice of crossing strokes (jali) or a zigzag bunting
    jali(n) {
      const o=[],sp=random(130,210),ang=random(.35,.95),zig=random() < .5,step=random(110,160);
      if (zig) { times(ceil(SKY/sp)+1,j=>times(ceil(W/step)+1,i=>o.push([i*step,j*sp*.8+(i%2 ? 1 : -1)*step*.15,i%2 ? ang : -ang,(j+i/20)/9,random(1,1.5)])));}
      else { [1,-1].forEach(s=>{ for (let x0=-700;x0 < W+700;x0+=sp) { for (let y=0;y < SKY;y+=step) { const x=x0+s*y/tan(ang);if (x > -40 && x < W+40) { o.push([x,y,s*ang,(x0+700)/(W+1400),random(1,1.5)]);}}}});}
      return o.length > n ? o.filter(()=>random() < n/o.length) : o;
    }
  };
  // the list of all strokes of this sky, in the order they are painted
  function planSky() {
    const row=pick(COLOURS.filter(c=>c !== LAST.row)),{ night,paint }=row,set=pick(SETS),names=Object.keys(PATTERNS),loose=['rain','fireworks','swirl','waves','rising'],pattern=pick(names.filter(k=>k !== LAST.pattern)),weight=random([.62,.85,1.1,1.5]),base=mixc(P(night[0]),P(night[1]),night[2]),dark=lum(base) < .4,size=116*weight,soot=P('soot'),turn=floor(random(9));
    // 5 or 6 paints (the row has six); soot is rare, light and dark paints take turns
    const cols=paint.slice(0,floor(random(5,7))),deck=cols.flatMap((k,i)=>Array(k === 'soot' ? 1 : max(1,5-i)).fill(P(k))),deckOf=set.marks.flatMap(m=>Array(m[3]).fill(m));
    const lights=cols.map(P).filter(c=>lum(c) > .5),darks=cols.map(P).filter(c=>lum(c) <= .5 && c !== soot);
    const list=[],add=(m,x,y,ang,t,s,col=pick(deck))=>{ const [k,w,h,,al]=m,light=lum(col) > .62,q=col === soot ? .5 : 1;
      list.push({ k,i:floor(random(BANK[k].length)),col,x,y,w:size*w*s*q*1.5,h:size*h*s*q*1.5,ang,al:al*(k === 'cloud' ? 1 : random(.75,1)),mix:dark || light || random() < .4 ? 'source-over' : 'multiply',t,time:k === 'brush' ? .5 : .34 });};
    const two=random() < .33,second=pick(loose.filter(k=>k !== pattern)),n=floor((two ? 340 : 420)/pow(weight,1.25));
    LAST={ row,pattern };
    let pts=PATTERNS[pattern](n).filter(([x,y])=>y < SKY+30-noise(x*.004)*90);
    const drawn=pts.filter(p=>p[5] && p[5].k),shade=([g,j])=>{ const a=g === 'L' ? lights : darks;return (a.length ? a : cols.map(P))[(j+turn)%(a.length || cols.length)];};   // marks of a drawn shape are never thinned out
    pts=pts.filter(p=>!drawn.includes(p));
    if (two) pts=pts.concat(PATTERNS[second](floor(random(70,110))).filter(p=>p[1] < SKY-20).map(p=>[p[0],p[1],p[2],p[3]*(drawn.length ? .3 : 1),p[4]]));   // a little of a second pattern beside the first, or under a drawn one
    if (pts.length > 450) pts=pts.filter(()=>random() < 450/pts.length);
    // 1. big soft clouds first
    times(16,()=>add(['cloud',4.6/weight,3.4/weight,1,.8],random(W),random(SKY),random(6.28),random(.06),random(.7,1.3)));
    // 2. big loose patches of colour, one in each part of a grid, turned like the pattern near them
    const cells=[];times(40,i=>cells.push(i));
    times(floor(random(25,46)),()=>{ const c=cells.splice(floor(random(cells.length)),1)[0],x=((c%8)+random())*W/8,y=(floor(c/8)+random())*SKY/5;let ang=random(6.28),d=1e9;
      [...pts,...drawn].forEach(p=>{ const e=sq(p[0]-x)+sq(p[1]-y);if (e < d) { d=e;ang=p[2];}});
      add([pick(['dab','dab','brush','flick']),random(.7,1.6),random(.5,1.2),1,.75],x,y,ang+random(-.3,.3),random(.06,.3),random(2,3.5)/sqrt(weight));});
    // 3. the pattern, with very fat and very thin strokes, and light beside dark
    pts.forEach(([x,y,a,t,s,o],n)=>{ const r=random(),g=lights.length && darks.length ? (n % 2 ? lights : darks) : deck;
      add(pick(deckOf),x,y,a,.2+t*.5,s*(o ? random(.55,1.2) : r < .15 ? random(2,2.8) : r < .4 ? random(.3,.55) : random(.7,1.3))*(y > SKY-40 ? .7 : 1),o && random() < .8 ? shade(o.c) : random() < .8 ? pick(g) : pick(deck));});
    drawn.forEach(([x,y,ang,t,,{ k,l,th,c }])=>list.push({ k,i:floor(random(BANK[k].length)),col:shade(c),x:x+random(-3,3),y:y+random(-3,3),w:l/PART[k][0]*random(.92,1.1),h:th/PART[k][1]*random(.85,1.2),ang:ang+random(-.05,.05),al:random(.9,1),mix:'source-over',t:.22+t*.55,time:.34 }));
    // 4. an accent: another brush, in the two paints that stand out most from the night
    const used=set.marks.map(m=>m[0]),other=['dab','brush','flick','hatch','outline'].filter(k=>!used.includes(k)),acc=[other.length ? pick(other) : 'hatch',random(.6,1.2),random(.5,1),1,.95],far=[...lights,...darks].sort((a,b)=>abs(lum(b)-lum(base))-abs(lum(a)-lum(base))).slice(0,2),
      spots=Array.from({ length:floor(random(2,5)) },()=>[random(W),random(SKY-100)]),here=random() < .5;
    times(floor(random(40,91)),()=>{ let x,y,a,s=random(.4,1.2);
      if (here && pts.length && !drawn.length) { const p=pick(pts);x=p[0];y=p[1];a=p[2];} else { const c=pick(spots);x=c[0]+(random()+random()+random()-1.5)*260;y=c[1]+(random()+random()+random()-1.5)*200;a=random(6.28);}
      if (y < SKY-40) { add(acc,x,y,a,drawn.length ? random(.1,.22) : random(.55,.8),s,pick(far));}});
    // 5. chalk drawings and grain on top
    times(random(26,60),()=>add(['outline',1.3,1.3,1,1],random(W),random(SKY-60),random(-.6,.6),random(.6,.95),random(.55,1.1)/pow(weight,.4),P(pick(dark ? ['cream','straw','brass','rose'] : ['soot','red','cream','plum']))));
    times(random(8,24),()=>add(['grain',2,1.8,1,.85],random(W),random(SKY),random(6.28),random(.6,1),random(.6,1.2)));
    // 6. last: small bright sparks
    times(random(40,100),()=>{ const b=random(5,13);list.push({ k:'dab',i:floor(random(BANK.dab.length)),col:P(dark ? pick(['cream','straw','brass']) : pick([cols[0],'cream','brass'])),x:random(W),y:random(SKY-70),w:b*2.2,h:b*2,ang:random(6.28),al:1,mix:'source-over',t:random(.7,1),time:.2 });});
    list.sort((a,b)=>a.t-b.t);
    return { list,base };
  }

  // ---------- the women ----------
  // Who lights the sky, part 4: the women who work for the festival. Only browns, in two layers of watercolour.
  // Their shapes never change. Only their places change: who is where, how near, which way she looks.
  // One unit = 1/280 of a standing woman. The ground is y = 0, up is minus, she looks to the right.
  let AT;   // the woman who is painted now: x, y, size s, direction, colours, and T = the second when the brush starts its next shape
  const spot=([x,y])=>[AT.x+x*AT.s*AT.dir,AT.y+y*AT.s];
  // a smooth line through a few points
  function flow(p,closed,n=5) {
    const l=p.length,g=i=>closed ? p[(i+l)%l] : p[min(l-1,max(0,i))],o=[];
    times(closed ? l : l-1,i=>times(n,q=>{ const t=q/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
      o.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t)));}));
    if (!closed) o.push(p[l-1]);
    return o;
  }
  const on=(p,t)=>{ const x=min(.9999,max(0,t))*(p.length-1),i=x|0,f=x-i;return [lerp(p[i][0],p[i+1][0],f),lerp(p[i][1],p[i+1][1],f)];};

  // ---------- how she is painted ----------
  // first layer: light paint under it, then a wash whose colours melt. A pencil line came first
  function shape(pts,col,o={}) {
    const p=flow(pts.map(spot),true),ys=p.map(q=>q[1]),xs=p.map(q=>q[0]),a=min(...ys),b=max(...ys),l=min(...xs),r=max(...xs),big=sqrt((b-a)*(r-l)),c=ART.L1;
    c.fillStyle=mixc(P('straw'),col,.6);path(c,p);c.fill();
    water(c,{ pts:p,cols:[[l,a,mixc(col,P('straw'),.34)],[r,a,mixc(col,P('clay'),.4)],[(l+r)/2,(a+b)/2,col],[l,b,mixc(col,P('soot'),.35)],[r,b,mixc(col,P('brick'),.5)]],d:1,rim:.5,bloom:big > 90 ? 2 : 0,...o });
    const dur=.14+big/170;sweep(ART.W1,p,{ t0:AT.T,dur,size:constrain(big*.24,9,34) });AT.T+=dur*.62;
    const cut=floor(random(p.length)),q=[...p.slice(cut),...p.slice(0,cut+4)];const e=min(1.4,big/90);ART.pencil.push({ pts:q.map(([x,y])=>[x+random(-e,e),y+random(-e,e)]),t0:AT.P,dur:.25+big/300,w:1.5,al:.75,col:P('brick'),skip:.3 });AT.P+=.07;
  }
  // second layer: dark folds between line a and line b, each one long stroke that gets thin at both ends; some have a light edge
  function folds(a,b,n,deep=.75) {
    const A=flow(a.map(spot),false),B=flow(b.map(spot),false);
    times(n,i=>{
      const u=(i+random(.25,.75))/n,t0=random(.26),t1=random(.66,1),wd=random(3,7.5)*AT.s,m=14,line=Array.from({ length:m+1 },(_,j)=>{ const v=lerp(t0,t1,j/m),p=on(A,v),q=on(B,v),k=u+sin(v*4+i)*.03;return [lerp(p[0],q[0],k),lerp(p[1],q[1],k)];});
      const wide=line.map(([x,y],j)=>{ const p=line[max(0,j-1)],q=line[min(m,j+1)],l=dist(p[0],p[1],q[0],q[1]) || 1,k=sin(PI*(j/m)**.7)*wd;return [x-(q[1]-p[1])/l*k,y+(q[0]-p[0])/l*k];}),pts=[...line,...wide.reverse()];
      water(ART.L2,{ pts,cols:mixc(AT.saree,P('soot'),.5),d:random(.5,1)*deep,soft:.3,run:5,rim:.2 });
      sweep(ART.W2,pts,{ t0:AT.T,dur:.34,size:12*AT.s });AT.T+=.1;
      if (i%2) ART.top.push({ pts:flow(line.map(([x,y])=>[x-wd*.5,y-1]),false,2),t0:AT.T+.3,dur:.5,w:1.3*AT.s,al:.4,col:AT.light,skip:.3 });
    });
  }
  // the border of the saree: a light band with small dark dots
  function border(line,w=4.4) {
    const p=flow(line.map(spot),false,9);
    ART.top.push({ pts:p,t0:AT.T,dur:.7,w:w*AT.s,al:.95,col:AT.light,skip:0 },{ pts:p,t0:AT.T+.5,dur:.6,w:.9*AT.s,al:.9,col:P('brick'),dots:3 });AT.T+=.15;
  }
  // a thin line with a small brush
  const thin=(pts,w=1.4,al=.8,col=P('soot'),skip=.2)=>{ ART.top.push({ pts:flow(pts.map(spot),false,6),t0:AT.T,dur:.35,w:w*AT.s,al,col,skip });AT.T+=.03;};
  const bangles=(a,b,n,dx,dy)=>times(n,i=>thin([[a[0]+dx*i,a[1]+dy*i],[(a[0]+b[0])/2+dx*(i+.7),(a[1]+b[1])/2+dy*(i+.7)],[b[0]+dx*i,b[1]+dy*i]],1.5,.95,AT.light,0));
  const round2=(x,y,rx,ry,n=10)=>Array.from({ length:n },(_,i)=>[x+cos(i*TWO_PI/n)*rx,y+sin(i*TWO_PI/n)*ry]);
  const turned=(pts,x,y,a,k=1)=>pts.map(([u,v])=>[x+k*(u*cos(a)-v*sin(a)),y+k*(u*sin(a)+v*cos(a))]);
  // a hand with fingers, seen from the side
  function hand(x,y,a,k=.8) { shape(turned([[-4,-5],[6,-7],[16,-7],[25,-4],[30,0],[24,1],[28,4],[21,5],[22,8],[13,8],[4,7],[-4,5]],x,y,a,k),AT.skin,{ rim:.35 });thin(turned([[12,-2],[19,0],[25,1]],x,y,a,k),.8,.6);thin(turned([[11,2],[17,4],[21,5]],x,y,a,k),.8,.6);}
  // the head, always the same careful profile: neck at x,y, bent by tilt
  function headAt(x,y,tilt) {
    const k=.2,H2=p=>turned(p.map(([a,b])=>[a-930,b-395]),x,y,tilt,k);
    shape(H2([[884,340],[902,376],[898,414],[868,430],[836,420],[820,388],[830,354],[856,336]]),AT.hair);
    shape(H2([[1046,262],[1060,296],[1064,326],[1084,360],[1068,374],[1070,390],[1062,396],[1065,408],[1052,416],[1046,432],[1016,440],[985,430],[975,476],[905,476],[905,390],[946,346],[962,312],[1000,292]]),AT.skin,{ rim:.35 });
    shape(H2([[1050,262],[1012,224],[960,214],[908,236],[876,282],[866,335],[880,380],[910,398],[936,380],[944,344],[962,312],[1002,294],[1032,284]]),AT.hair);
    thin(H2([[1022,326],[1040,336],[1058,328]]),1.5,.95,P('soot'),0);thin(H2([[1014,302],[1036,292],[1056,294]]),1.1,.7);thin(H2([[1046,397],[1060,396],[1068,398]]),1.1,.7);   // eye, eyebrow, mouth
    thin(H2([[900,270],[940,240],[990,240],[1030,262]]),1.1,.5,P('clay'));thin(H2([[884,320],[905,280],[940,262]]),1.1,.45,P('clay'));thin(H2([[836,370],[856,356],[880,364]]),1.1,.5,P('clay'));   // light on the hair
    thin(H2([[958,392],[956,404],[961,412]]),2,.95,AT.light,0);   // earring
  }

  // ---------- seven kinds of work. Every list goes from the back to the front ----------
  const WORK={
    // sweeps the yard, bent over a short broom
    sweep() {
      const { saree,skin,blouse }=AT;
      shape([[56,-164],[70,-164],[64,-122],[52,-92],[42,-94],[48,-124]],skin);
      shape([[26,-9],[48,-9],[60,-2],[70,1],[66,5],[24,5]],skin);shape([[-34,-8],[-14,-8],[0,0],[6,3],[-34,5]],skin);
      shape([[-40,-146],[-10,-164],[22,-148],[34,-104],[40,-56],[52,-7],[22,1],[-22,2],[-57,-4],[-54,-50],[-54,-104]],saree);
      folds([[-34,-146],[-46,-100],[-47,-50],[-48,-8]],[[18,-150],[31,-104],[36,-56],[45,-9]],6);border([[-56,-9],[-22,-4],[22,-5],[50,-12]]);
      shape([[-38,-146],[-16,-175],[26,-198],[66,-207],[90,-196],[94,-175],[76,-158],[40,-145],[8,-132]],saree);
      shape([[62,-202],[84,-190],[80,-152],[74,-116],[66,-84],[44,-88],[50,-126],[52,-168]],saree);folds([[66,-196],[58,-140],[50,-92]],[[82,-188],[76,-140],[64,-90]],2);border([[45,-94],[56,-90],[67,-90]],6);
      folds([[-30,-160],[20,-190],[66,-202]],[[2,-138],[40,-152],[70,-166]],3);
      headAt(93,-191,.95);
      shape([[68,-198],[90,-192],[101,-162],[92,-146],[72,-152],[62,-174]],blouse);thin([[74,-152],[84,-147],[94,-149]],2.4,.9,AT.light,0);
      shape([[76,-152],[96,-154],[106,-124],[114,-96],[102,-88],[91,-114]],skin);bangles([100,-104],[112,-110],3,2.4,6);
      shape([[110,-92],[121,-90],[143,-46],[178,-5],[160,4],[128,2],[119,-40]],P('wood'),{ flow:1.6 });times(8,i=>thin([[115,-84],[130+i*4,-40],[130+i*6,1]],1.1,.75,i%3 ? P('brick') : AT.light,.3));thin([[110,-74],[118,-71],[126,-76]],3,.9,P('brick'),0);
      hand(104,-96,1.15);
    },
    // draws a rangoli on the ground
    rangoli() {
      const { saree,skin,blouse }=AT;
      [[52,13],[37,9],[20,5]].forEach(([rx,ry],j)=>thin(Array.from({ length:17 },(_,i)=>{ const a=i*PI/8,k=1+.22*(i%2);return [158+cos(a)*rx*k,5+sin(a)*ry*k];}),2.2,.95,AT.light,.05));times(8,i=>{ const a=i*PI/4;thin([[158+cos(a)*8,5+sin(a)*2],[158+cos(a)*50,5+sin(a)*12.5]],1.4,.8,AT.light,.2);});
      shape([[36,-140],[52,-137],[84,-100],[100,-74],[92,-66],[70,-86],[40,-118]],skin);shape([[86,-70],[114,-71],[108,-56],[92,-56]],P('wood'));
      shape([[-50,-96],[-34,-110],[-26,-80],[-40,-40],[-58,-10],[-84,3],[-102,-2],[-78,-28],[-64,-60]],saree);border([[-100,-3],[-92,-10],[-84,-16]],6);
      shape([[36,-9],[58,-8],[72,-2],[84,2],[78,6],[32,5]],skin);
      shape([[-60,-34],[-52,-70],[-22,-90],[20,-106],[48,-110],[67,-93],[63,-52],[59,-12],[67,1],[10,4],[-34,3],[-57,-10]],saree);
      folds([[8,-100],[-16,-62],[-46,-12]],[[58,-102],[58,-54],[58,-8]],6);border([[-56,-10],[-20,-4],[16,-3],[62,-6]]);
      shape([[-56,-46],[-50,-98],[-22,-136],[14,-158],[40,-158],[51,-139],[43,-112],[20,-92],[-10,-70]],saree);folds([[8,-154],[-30,-118],[-48,-60]],[[38,-146],[18,-108],[-14,-72]],3);border([[16,-157],[-18,-130],[-44,-88]],3.4);
      headAt(45,-152,.7);
      shape([[20,-150],[44,-152],[62,-120],[54,-104],[36,-108],[22,-130]],blouse);thin([[38,-108],[48,-104],[58,-110]],2.4,.9,AT.light,0);
      shape([[41,-110],[59,-114],[86,-72],[102,-38],[92,-30],[78,-52],[58,-84]],skin);bangles([84,-48],[96,-56],3,3,6);hand(98,-34,1.05);
    },
    // rolls dough for the sweets
    sweets() {
      const { saree,skin,blouse }=AT;
      shape([[24,-126],[40,-120],[66,-84],[102,-52],[96,-42],[60,-66],[30,-100]],skin);
      shape([[-38,-112],[-22,-126],[-18,-80],[-34,-42],[-56,-10],[-84,3],[-96,-3],[-68,-28],[-50,-64]],saree);border([[-94,-3],[-84,-11],[-76,-18]],6);
      shape([[-50,-8],[-48,-46],[-18,-64],[32,-58],[74,-44],[100,-17],[98,2],[-44,4]],saree);
      folds([[-10,-58],[-34,-34],[-42,-4]],[[30,-56],[74,-38],[92,-8]],7);border([[-46,-5],[20,-3],[95,-6]]);
      shape([[-42,-44],[-40,-94],[-22,-128],[6,-140],[30,-132],[39,-103],[30,-70],[22,-46]],saree);folds([[0,-136],[-28,-104],[-36,-52]],[[30,-124],[14,-88],[12,-50]],3);border([[4,-139],[-20,-114],[-30,-60]],3.4);
      shape([[88,-17],[118,-22],[150,-17],[150,-11],[134,-8],[132,4],[108,4],[106,-8],[88,-11]],P('wood'));shape([[86,-32],[150,-33],[152,-26],[88,-24]],P('clay'));
      shape([[168,-12],[216,-12],[207,4],[177,4]],P('wood'));[[178,-17],[190,-18],[202,-17],[184,-26],[196,-26],[190,-34]].forEach(([x,y])=>shape(round2(x,y,7,6,8),P('clay')));
      headAt(14,-134,.45);
      shape([[-2,-130],[22,-132],[43,-105],[36,-86],[16,-88],[0,-108]],blouse);thin([[17,-88],[28,-84],[40,-92]],2.4,.9,AT.light,0);
      shape([[20,-90],[38,-98],[62,-74],[92,-50],[86,-38],[50,-58]],skin);bangles([76,-46],[84,-58],3,5,4);hand(90,-43,.42);
    },
    // lights a row of clay lamps
    lamps() {
      const { saree,skin,blouse }=AT;
      times(5,i=>{ const x=128+i*32;shape([[x-13,-11],[x-2,-8],[x+9,-9],[x+17,-13],[x+9,2],[x-7,2]],P('wood'));thin([[x+13,-13],[x+11,-20],[x+13,-29]],4.2,.95,P('straw'),0);thin([[x+13,-14],[x+12,-19],[x+13,-24]],2,1,P('cream'),0);});
      shape([[28,-126],[45,-118],[60,-84],[63,-58],[50,-56],[42,-84]],skin);
      shape([[-38,-104],[-22,-118],[-18,-76],[-34,-40],[-54,-10],[-80,3],[-94,-2],[-68,-28],[-50,-62]],saree);border([[-92,-3],[-82,-11],[-74,-18]],6);
      shape([[-72,-8],[-46,-14],[-40,2],[-76,5]],skin);
      shape([[-58,-4],[-56,-38],[-28,-58],[16,-62],[52,-56],[68,-29],[72,2],[-54,4]],saree);folds([[-10,-56],[-36,-32],[-46,-4]],[[40,-56],[58,-34],[64,-5]],6);border([[-55,-5],[6,-3],[69,-6]]);
      shape([[-42,-46],[-34,-98],[-10,-132],[18,-140],[41,-132],[43,-103],[32,-72],[22,-46]],saree);folds([[12,-136],[-20,-104],[-34,-52]],[[38,-124],[20,-88],[14,-50]],3);border([[16,-139],[-12,-114],[-26,-60]],3.4);
      headAt(24,-135,.5);
      shape([[10,-132],[34,-133],[55,-105],[46,-88],[28,-90],[12,-110]],blouse);thin([[29,-90],[40,-86],[51,-93]],2.4,.9,AT.light,0);
      shape([[32,-92],[50,-99],[76,-68],[100,-42],[92,-32],[64,-57]],skin);bangles([84,-38],[93,-50],3,5,5);hand(97,-38,.5);thin([[114,-26],[122,-25],[132,-27]],1.4,.9,P('clay'),0);
    },
    // carries water on her head
    water() {
      const { saree,skin,blouse }=AT;
      shape([[18,-230],[33,-222],[44,-182],[47,-148],[36,-146],[31,-180],[16,-208]],skin);hand(41,-148,1.5,.7);
      shape([[12,-9],[36,-9],[50,-2],[64,1],[60,6],[8,6]],skin);shape([[-42,-8],[-18,-8],[-4,0],[2,4],[-42,5]],skin);
      shape([[-28,-168],[20,-174],[33,-120],[43,-60],[58,-7],[22,2],[-28,3],[-57,-5],[-47,-60],[-37,-120]],saree);
      folds([[-22,-166],[-32,-110],[-42,-56],[-50,-9]],[[16,-168],[28,-116],[36,-58],[50,-10]],7);border([[-55,-10],[-28,-4],[22,-5],[56,-12]]);
      shape([[-28,-164],[-30,-206],[-20,-236],[2,-244],[24,-236],[29,-205],[20,-166]],saree);
      shape([[-16,-238],[6,-242],[-6,-190],[-20,-120],[-32,-74],[-56,-80],[-48,-140],[-36,-200]],saree);folds([[-12,-234],[-36,-160],[-50,-86]],[[0,-232],[-14,-150],[-34,-80]],3);border([[-55,-86],[-44,-82],[-32,-80]],7);border([[4,-240],[-8,-190],[-22,-120],[-32,-80]],3);
      folds([[4,-236],[-2,-200],[-4,-172]],[[24,-228],[22,-200],[14,-172]],2);
      headAt(2,-242,.02);
      shape(round2(8,-291,20,5),AT.light);shape([[-6,-292],[24,-292],[42,-310],[41,-333],[25,-347],[18,-354],[28,-364],[-10,-364],[0,-354],[-7,-347],[-23,-333],[-24,-310]],P('wood'),{ bloom:1 });thin([[-20,-326],[8,-320],[38,-326]],1.8,.9,AT.light,0);thin([[-22,-318],[8,-312],[40,-318]],1.2,.8,AT.light,.1);
      shape([[-10,-236],[12,-240],[42,-242],[55,-231],[40,-216],[8,-211],[-8,-215]],blouse);thin([[42,-241],[49,-231],[41,-217]],2.4,.9,AT.light,0);
      shape([[40,-238],[57,-240],[67,-267],[61,-298],[50,-300],[49,-268]],skin);bangles([50,-288],[63,-286],3,-.6,-5);hand(55,-297,-1.95,.75);
    },
    // hangs the garlands, on a stool
    garland() {
      const { saree,skin,blouse }=AT;
      shape([[18,-276],[33,-284],[64,-318],[86,-354],[76,-360],[46,-312],[20,-294]],skin);hand(82,-356,-1.05,.7);
      thin([[84,-366],[114,-324],[154,-306],[198,-320],[236,-370]],1.2,.9,P('brick'),0);const g=flow([[84,-366],[114,-324],[154,-306],[198,-320],[236,-370]],false,5);g.forEach(([x,y],i)=>{ if (i%2 === 0) shape(round2(x,y,8,7,8),i%4 ? P('clay') : AT.light);});
      shape([[-42,-38],[46,-38],[46,-30],[38,-30],[44,3],[35,3],[29,-28],[-25,-28],[-31,3],[-40,3],[-33,-30],[-42,-30]],P('wood'));
      shape([[6,-47],[28,-47],[40,-40],[50,-38],[4,-36]],skin);shape([[-24,-47],[-2,-47],[6,-39],[-26,-36]],skin);
      shape([[-24,-206],[20,-212],[29,-160],[35,-100],[46,-46],[16,-39],[-22,-38],[-46,-44],[-39,-100],[-31,-160]],saree);
      folds([[-20,-204],[-26,-150],[-34,-96],[-40,-48]],[[16,-206],[24,-154],[30,-98],[39,-49]],7);border([[-44,-49],[-22,-43],[16,-44],[44,-51]]);
      shape([[-24,-202],[-26,-244],[-16,-274],[6,-282],[26,-274],[29,-243],[20,-204]],saree);
      shape([[-12,-276],[10,-280],[-2,-228],[-14,-156],[-26,-110],[-50,-118],[-44,-176],[-32,-238]],saree);folds([[-8,-272],[-32,-196],[-46,-124]],[[4,-270],[-10,-186],[-28,-116]],3);border([[-49,-124],[-38,-119],[-26,-116]],7);border([[8,-278],[-4,-228],[-16,-156],[-26,-116]],3);
      folds([[8,-274],[2,-238],[0,-210]],[[24,-266],[22,-238],[14,-210]],2);
      headAt(4,-280,-.32);
      shape([[-6,-274],[14,-280],[35,-296],[47,-283],[30,-258],[4,-251]],blouse);thin([[36,-295],[44,-289],[46,-282]],2.4,.9,AT.light,0);
      shape([[30,-294],[48,-320],[59,-350],[70,-346],[60,-306],[45,-280]],skin);bangles([54,-334],[66,-330],3,2,-6);hand(65,-350,-1.2,.75);
    },
    // scrubs the floor on her knees
    scrub() {
      const { saree,skin,blouse }=AT;
      shape([[152,-42],[198,-42],[191,3],[158,3]],P('wood'),{ bloom:1 });thin([[154,-42],[175,-70],[196,-42]],1.8,.9,P('brick'),0);thin([[153,-38],[175,-35],[197,-38]],1.6,.8,AT.light,.1);
      shape([[58,-98],[74,-92],[94,-50],[112,-14],[102,-8],[84,-36],[60,-78]],skin);
      shape([[-100,-8],[-72,-12],[-66,3],[-102,5]],skin);
      shape([[-78,-3],[-82,-42],[-66,-82],[-34,-94],[0,-84],[17,-54],[9,-14],[13,2],[-40,4]],saree);folds([[-60,-82],[-74,-44],[-72,-6]],[[2,-78],[10,-44],[4,-4]],6);border([[-77,-6],[-34,-2],[10,-5]]);
      shape([[-62,-76],[-32,-104],[10,-112],[50,-112],[67,-95],[54,-74],[12,-62],[-14,-58]],saree);folds([[-50,-84],[0,-106],[50,-108]],[[-20,-62],[14,-68],[50,-80]],3);border([[-30,-102],[10,-110],[48,-110]],3.4);
      shape([[34,-110],[53,-108],[52,-80],[46,-50],[36,-24],[16,-30],[26,-62]],saree);folds([[38,-104],[30,-66],[22,-34]],[[50,-102],[46,-66],[36,-32]],2);border([[17,-36],[27,-32],[38,-30]],6);
      headAt(64,-102,.85);
      shape([[42,-106],[64,-104],[77,-75],[70,-58],[52,-60],[42,-82]],blouse);thin([[53,-61],[63,-56],[74,-61]],2.4,.9,AT.light,0);
      shape([[54,-62],[73,-67],[86,-36],[96,-16],[84,-8],[68,-32]],skin);bangles([77,-26],[88,-34],3,3,6);shape([[92,-8],[126,-8],[134,3],[90,4]],P('clay'));hand(92,-12,.35);
    }
  };
  // who is where: every woman gets her own piece of the ground, some stand further away
  function placeWomen() {
    const who=shuffle(Object.keys(WORK)),n=who.length,wd=W/n;
    return who.map((k,i)=>{ const far=i%2 ? random(.08,.34) : random(.68,1),dir=i === 0 ? 1 : i === n-1 ? -1 : random([-1,1]);return { k,far,dir,s:lerp(.98,1.46,far),x:constrain((i+.5)*wd+random(-40,40)-dir*46,140,W-140),y:lerp(862,1030,far) };}).sort((a,b)=>a.far-b.far);
  }
  // five browns for the sarees, from dark to light
  const BROWNS=()=>[mixc(P('brick'),P('soot'),.35),P('brick'),mixc(P('wood'),P('brick'),.5),P('wood'),mixc(P('clay'),P('brick'),.45)];
  function paintWoman({ k,far,dir,s,x,y },i) {
    const air=(1-far)*.16,tone=h=>mixc(h,P('clay'),air),saree=tone(BROWNS()[[0,2,1,4,0,3,1][i]]);
    AT={ x,y,s,dir,saree,skin:tone(mixc(P('wood'),P('brick'),random(.1,.6))),hair:tone(mixc(P('soot'),P('brick'),.25)),blouse:tone(mixc(saree,P('clay'),.4)),light:mixc(P('straw'),P('clay'),.15+air),T:CONFIG.women+i*1.15,P:CONFIG.pencil+i*.42 };
    // her shadow on the ground
    const sh=round2(20,4,104,9,14).map(spot);water(ART.L2,{ pts:sh,cols:P('brick'),d:.8,soft:.6,run:12,rim:.1 });sweep(ART.W2,sh,{ t0:AT.T,dur:.6,size:14 });
    WORK[k]();ART.last=max(ART.last || 0,AT.T+1.2);
  }
  // the ground: the same wide brush as the sky, only browns, darker towards us. No watercolour here: that is only for the women
  function planGround() {
    const a=mixc(P('clay'),P('wood'),random(.1,.5)),edge=[];for (let x=-60;x <= W+60;x+=60) { edge.push([x,SKY+18+(noise(x*.004,5)-.5)*70]);}
    ART.land=[...edge,[W+60,H+60],[-60,H+60]];
    ART.earth=wideRows({ y0:SKY,y1:H+50,w:122,t0:CONFIG.ground,dur:2.1,dry:.03,col:y=>mixc(a,P(y < 820 ? 'clay' : pick(['wood','brick'])),y < 820 ? random(.5) : map(y,820,H,.15,.6)) });
    times(16,i=>{ const y=random(SKY+50,H-10),x=random(W),l=random(130,420)*random([-1,1]);ART.earth.push(wideStroke({ x0:x-l,x1:x+l,y0:y,y1:y+random(-14,14),w:random(22,64),col:mixc(a,P(pick(['wood','brick','clay','straw'])),random(.12,.4)),t0:CONFIG.ground+1+i*.11,dur:.5,dry:.5 }));});
  }

  // ---------- the picture ----------
  // a new picture, in small steps: the page runs one per frame so it never freezes. finished = show the end at once
  function steps(seed,finished) {
    const still=finished || matchMedia('(prefers-reduced-motion: reduce)').matches;
    return [
      ()=>{
        randomSeed(seed);noiseSeed(seed);times(5,()=>random());
        if (!GRAIN) { GRAIN=sheet('grain');paperGrain();}
        ART={ next:0,active:[],pencil:[],top:[],PC:sheet('pencil'),TC:sheet('top'),SC:sheet('sky'),N:sheet('mood'),G:sheet('ground'),L1:sheet('women'),L2:sheet('folds'),WN:newMap(),W1:newMap(),W2:newMap() };
      },
      makeHand,makeMarks,()=>Object.assign(ART,planSky()),planBackground,paintMood,planGround,
      ()=>{ ART.who=placeWomen();},...Object.keys(WORK).map((_,i)=>()=>paintWoman(ART.who[i],i)),
      ()=>{ clock=still ? 99 : 0;}
    ];
  }
  // give the memory back when the picture is finished: only the paper grain stays
  function release() {
    [ART.N,ART.L1,ART.L2].forEach(l=>(l.own || []).forEach(o=>{ o.m.canvas.width=0;}));
    Object.keys(SHEETS).forEach(k=>{ if (k !== 'grain') { SHEETS[k].canvas.width=0;delete SHEETS[k];}});
    PEN.canvas.width=0;BANK={};TINTS={};ART={ done:true };
  }

  // the background: the colour of this sky, painted with a wide brush, then some looser strokes next to it
  function planBackground() {
    const b=ART.base,tone=()=>mixc(b,P(pick(['soot','plum','cream','clay'])),random(.16)),tilt=random(-.07,.07);
    ART.back=wideRows({ y0:-20,y1:SKY+30,w:168,t0:CONFIG.back,dur:3,col:tone,tilt,dry:.1 });
    times(12,i=>{ const x=random(W),y=random(SKY),l=random(200,480)*random([-1,1]);ART.back.push(wideStroke({ x0:x-l,x1:x+l,y0:y-l*tilt,y1:y+l*tilt,w:random(60,130),col:mixc(b,pick(ART.list).col,random(.12,.4)),t0:CONFIG.back+1.4+i*.17,dur:.6,dry:.55,bend:random(-30,30) }));});
  }
  // the mood: the soft clouds of this sky and three light washes spread out over the background like wet paint.
  // It is a lot of work, so it gives back smaller steps
  function paintMood() {
    const soft=ART.list.filter(s=>s.k === 'cloud' && s.w > 500),cols=ART.list.filter(s=>s.k !== 'cloud').map(s=>s.col),t0=i=>CONFIG.back+1.8+i/soft.length*1.6;
    ART.list=ART.list.filter(s=>!soft.includes(s));
    drawWide(ART.N,ART.back,99);ART.back.forEach(s=>{ s.full=false;s.hairs.forEach(h=>{ h.i=0;});});   // a finished copy under the wet colour
    return [...soft.map((s,i)=>()=>{ putMark(ART.N,{ ...s,w:s.w*1.4,h:s.h*1.4 },1);bleed(ART.WN,{ x:s.x,y:s.y,rx:s.w*.55,ry:s.h*.6,t0:t0(i),dur:1.5 });}),
      ...[0,1,2].map(i=>()=>{ const x=(i+random(.2,.8))*W/3,y=random(120,SKY-120),rx=random(240,420),ry=random(110,190);water(ART.N,{ pts:deform(round2(x,y,rx,ry,9),3,.3),cols:[[x-rx,y,pick(cols)],[x+rx,y,pick(cols)]],d:.4,soft:.75,run:44,rim:.3,bloom:1,rough:0 });bleed(ART.WN,{ x,y,rx:rx*1.5,ry:ry*1.7,t0:t0(i*5),dur:1.5 });})];
  }
  // one frame on the 2D context c. Returns true when the picture is finished (then it stays and the memory is given back)
  function draw(c) {
    if (ART.done) return true;
    const t=clock+=min(deltaTime,300)/1000,ends=(m,q)=>t > m+q;
    c.globalCompositeOperation='source-over';c.fillStyle=PAPER;c.fillRect(0,0,W,H);
    // the background, then the wet colour on it. When the first stroke of the sky begins, all of it is dry
    drawWide(ART.SC,ART.back,t);
    if (t >= CONFIG.start && !ART.dry) { ART.dry=true;reveal(ART.SC,ART.N,ART.WN,99);}
    // the sky: finished strokes stay on their own sheet, the strokes of this moment move
    const k=(t-CONFIG.start)/CONFIG.sky;
    while (ART.next < ART.list.length && ART.list[ART.next].t <= k) { const s=ART.list[ART.next++];s.t0=CONFIG.start+s.t*CONFIG.sky;ART.active.push(s);}
    ART.active=ART.active.filter(s=>{ if (t-s.t0 < s.time) return true;putMark(ART.SC,s,1);return false;});
    c.drawImage(ART.SC.canvas,0,0);if (t < CONFIG.start) { reveal(c,ART.N,ART.WN,t,{ soft:.5,wet:.16,dry:1 });}
    ART.active.forEach(s=>putMark(c,s,ease(0,s.time,t-s.t0)));c.globalAlpha=1;c.globalCompositeOperation='source-over';
    // the ground
    ART.G.save();path(ART.G,ART.land);ART.G.clip();drawWide(ART.G,ART.earth,t);ART.G.restore();c.drawImage(ART.G.canvas,0,0);
    // the pencil sketch, then the women: first layer, folds, thin lines
    drawLines(ART.PC,ART.pencil,t);c.globalCompositeOperation='multiply';c.drawImage(ART.PC.canvas,0,0);c.globalCompositeOperation='source-over';
    if (ends(ART.last,2)) { c.drawImage(ART.L1.canvas,0,0);c.globalCompositeOperation='multiply';c.drawImage(ART.L2.canvas,0,0);c.globalCompositeOperation='source-over';}
    else if (t > CONFIG.women) { reveal(c,ART.L1,ART.W1,t,{ y0:300 });reveal(c,ART.L2,ART.W2,t,{ y0:300,wet:.2,op:'multiply' });}
    drawLines(ART.TC,ART.top,t);c.drawImage(ART.TC.canvas,0,0);
    c.globalCompositeOperation='multiply';c.drawImage(GRAIN.canvas,0,0);c.globalCompositeOperation='source-over';
    ART.done=ART.next === ART.list.length && !ART.active.length && ends(ART.last,2.2);
    if (ART.done) { release();}
    return ART.done;
  }
  // the grain of the paper, light from one side
  function paperGrain() {
    const v=document.createElement('canvas'),c=v.getContext('2d'),n=256,im=c.createImageData(n,n),r=Float32Array.from({ length:n*n },()=>Math.random());v.width=v.height=n;
    const spot=(x,y)=>r[(y&255)*n+(x&255)],at=(x,y)=>(spot(x,y)+spot(x+1,y)+spot(x,y+1)+spot(x+1,y+1))/4;
    TOOTH=Float32Array.from({ length:n*n },(_,i)=>at(i%n,i/n|0));
    times(n*n,i=>{ const x=i%n,y=i/n|0,q=244+(at(x,y)-at(x+1,y+1))*34;im.data.set([q,q,q-2,255],i*4);});c.putImageData(im,0,0);
    for (let y=0;y < H;y+=n) { for (let x=0;x < W;x+=n) { GRAIN.drawImage(v,x,y);}}
  }

  // the rest of the picture at once, for somebody who leaves early
  const finish=c=>{ clock=99;draw(c);};
  return { steps,draw,finish };
})();
