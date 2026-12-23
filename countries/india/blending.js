// noprotect
// India: "Blending in" (A2), my first generative piece, packed for the India page. Everything is inside Blending, so no name leaks out.
// Use: const jobs=Blending.steps(seed,still) (run one job per frame; still = the finished picture at once), then Blending.draw(ctx) every frame until it returns true.
//
// MY PLAN
// 1. Idea: a saree hangs over the wall of a village home. Everyone sees the cloth. In its pattern women are working, in the same cloth, so you only find them when you look closer.
// 2. What repeats: Indian patterns, and the work.
// 3. What is different every time? Everything: the design of the saree (8 scenes), its colours, its place, the wall and its white drawings, the homes, the sky, who works where.
// 4. What moves: somebody paints it. First the pencil, then the homes, the wall and its white drawings, and at last the saree: plain colours, then the pattern, flower by flower.
//    The women are never sketched. They come with the colours of the cloth, so nothing gives them away.
//
// The patterns are in patterns.js, the wash and the torn edge (from my group's asset kit, Maxie) in cloth.js, the first half of the brush in drawing.js.
// Idea after Cecilia Paredes, who paints herself into the pattern of a cloth. The white drawings follow the wall painting of women in Rajasthan (Mandana).
// Code written with AI help (Claude).
const Blending=(()=>{
const Date={ now:()=>0 };   // the p5 editor looks at the clock in every loop and breaks off after 0.1 s: here the clock stands still, so nothing is cut and the loops stay fast
const PAPER='#F1E9DA',listOf=(n,f)=>Array.from({ length:n },(_,i)=>f(i)),made=new Set(),mk=(w,h)=>{ const g=createGraphics(w,h);g.pixelDensity(1);made.add(g);return g;};   // made = all sheets, to give them back

// ---------- painting filter: wobble, simplify, pool, grain, thin and thick patches ----------
// how wet and rough a sheet is. halfOf = the same sheet at half size, for the quick states of the painting
function sheetOf(w,h) {
  const big=w > 1500 ? 2.4 : 1;
  return { big,r:2,R:6,fa:field(w,h,[[140,8],[12,1.7]]),fb:field(w,h,[[140,8],[12,1.7]]),dn:field(w,h,[[220*big,1],[70*big,.6]]),hu:field(w,h,[[190,1],[60,.5]]),T:field(256,256,[[1.4,.6],[3,.7]]) };
}
function halfOf(F,w,h) {
  const less=(f,m)=>{ const o=new Float32Array(w*h/4);times(h/2,y=>{ for (let x=0;x < w/2;x++) o[y*w/2+x]=f[y*2*w+x*2]*m;});return o;};
  return { big:F.big,r:1,R:3,fa:less(F.fa,.5),fb:less(F.fb,.5),dn:less(F.dn,1),hu:less(F.hu,1),T:F.T };
}
// k = how much it wobbles, soft = how far detail melts into blobs. soak = the filter in small steps, so a big sheet never stops the page. watercolour = all at once
const watercolour=(...a)=>soak(...a).forEach(f=>f());   // a loop behind an if needs its own { }, or the p5 editor breaks it
function soak(g,x0,y0,w,h,k,soft=.35,F=sheetOf(w,h)) {
  const c=dc(g),n=w*h,w5=(w+1)*5,{ big,r,R,fa,fb,dn,hu,T }=F,down=f=>[0,1,2,3].map(i=>()=>{ for (let y=ceil(h*i/4);y < h*(i+1)/4;y++) f(y);});   // down = row after row, in four steps
  let im,d,p,q,o;
  const row=listOf(2*r+1,()=>new Float64Array(w5)),up=new Float64Array(w5),low=new Float64Array(w5);   // running sums of a few rows: red, green, blue, paint, brightness squared
  const count=y=>{ const s=row[y % row.length];for (let x=0,i=y*w*4,t=0;x < w;x++,i+=4,t+=5) { s[t+5]=s[t]+q[i];s[t+6]=s[t+1]+q[i+1];s[t+7]=s[t+2]+q[i+2];s[t+8]=s[t+3]+q[i+3];s[t+9]=s[t+4]+(q[i]*.3+q[i+1]*.59+q[i+2]*.11) ** 2;}};
  const add=(to,a,b)=>{ to.set(row[a % row.length]);for (let y=a+1;y <= b;y++) { const s=row[y % row.length];for (let t=5;t < w5;t++) to[t]+=s[t];}};
  const paint=new Float64Array(w),light=new Float64Array(w),pSum=new Float64Array(w+1),lSum=new Float64Array(w+1);   // the same for the wide square that finds the edges
  const slide=(y,s)=>{ if (y >= 0 && y < h) { for (let x=0,i=y*w*4;x < w;x++,i+=4) { paint[x]+=s*o[i+3];light[x]+=s*(o[i]*.3+o[i+1]*.59+o[i+2]*.11);}}};
  return [()=>{
    im=c.getImageData(x0,y0,w,h);d=im.data;p=new Float32Array(n*4);q=new Float32Array(n*4);
    for (let i=0;i < n*4;i+=4) { const a=d[i+3]/255;p[i]=d[i]*a;p[i+1]=d[i+1]*a;p[i+2]=d[i+2]*a;p[i+3]=a;}
  },...down(y=>{
    // wobble: look pixels up with a slow and a fine noise shift, see-through parts included
    for (let x=0,j=y*w;x < w;x++,j++) {
      const sx=M.min(w-1.01,M.max(0,x+fa[j]*k)),sy=M.min(h-1.01,M.max(0,y+fb[j]*k)),ix=sx|0,iy=sy|0,u=sx-ix,v=sy-iy,i=(iy*w+ix)*4;
      for (let m=0;m < 4;m++) { const a=p[i+m]+(p[i+4+m]-p[i+m])*u,b=p[i+4*w+m]+(p[i+4*w+4+m]-p[i+4*w+m])*u;q[j*4+m]=a+(b-a)*v;}
    }
  }),()=>{ p=null;o=new Float32Array(n*4);for (let y=0;y < r;y++) count(y);},...down(y=>{
    // simplify: Kuwahara, each pixel takes its calmest corner, so detail becomes blobs
    const y0=M.max(0,y-r),y1=M.min(h-1,y+r),here=row[y % row.length];
    if (y+r < h) count(y+r);
    add(up,y0,y);add(low,y,y1);
    for (let x=0;x < w;x++) {
      const i=(y*w+x)*4,l=M.max(0,x-r)*5,e=M.min(w,x+r+1)*5;let best=1e9,b0=0,b1=0,b2=0,b3=0;
      if (up[e+3]-up[l+3]+low[e+3]-low[l+3]-here[e+3]+here[l+3] >= .01) { for (let m=0;m < 4;m++) {
        const s=m & 2 ? low : up,a=m & 1 ? x*5 : l,b=m & 1 ? e : x*5+5,one=5/((b-a)*(m & 2 ? y1-y+1 : y-y0+1)),e0=(s[b]-s[a])*one,e1=(s[b+1]-s[a+1])*one,e2=(s[b+2]-s[a+2])*one,v=e0*.3+e1*.59+e2*.11,vr=(s[b+4]-s[a+4])*one-v*v;
        if (vr < best) { best=vr;b0=e0;b1=e1;b2=e2;b3=(s[b+3]-s[a+3])*one;}
      }}
      o[i]=q[i]+(b0-q[i])*soft;o[i+1]=q[i+1]+(b1-q[i+1])*soft;o[i+2]=q[i+2]+(b2-q[i+2])*soft;o[i+3]=q[i+3]+(b3-q[i+3])*soft;
    }
  }),()=>{ q=null;for (let y=0;y < R;y++) slide(y,1);},...down(y=>{
    // pool pigment at the rim, paper tooth, thin and thick patches
    slide(y+R,1);slide(y-R-1,-1);
    for (let x=0;x < w;x++) { pSum[x+1]=pSum[x]+paint[x];lSum[x+1]=lSum[x]+light[x];}
    const tall=M.min(h,y+R+1)-M.max(0,y-R);
    for (let x=0,j=y*w;x < w;x++,j++) {
      const i=j*4,a=o[i+3];
      if (a < .003) { d[i+3]=0;continue;}
      const xs=M.max(0,x-R),xe=M.min(w,x+R+1),cn=(xe-xs)*tall,ab=(pSum[xe]-pSum[xs])/cn,wave=dn[j];
      const rim=M.min(1,(1-ab)*2.4)*M.min(1,a*1.5)*k,t=M.min(1,M.max(0,.5+wave*1.8)),thin=.86+.2*t,e1=(wave-.12)*big/.016,e2=(wave+.17)*big/.016;
      const l=(o[i]*.3+o[i+1]*.59+o[i+2]*.11)/a/255,tl=T[(y & 255)*256+(x & 255)],tide=(e1*e1 < 30 ? M.exp(-e1*e1) : 0)+(e2*e2 < 30 ? M.exp(-e2*e2) : 0);   // tide = thin lines where a wet patch dried
      const pool=M.min(.3,M.max(0,(lSum[xe]-lSum[xs])/cn/ab/255-l)*1.3),gm=(1-pool)*(1+tl*(.05+.28*(1-l)))*(1.2-.24*t-(big > 1 ? .035 : .1)*tide)/a,hh=hu[j]*.11*M.min(1,(1-l)*2.4);   // pool = paint gathers along the edge of every darker shape
      d[i]=M.min(255,o[i]*(1-.5*rim)*gm*(1+hh*.35));d[i+1]=M.min(255,o[i+1]*(1-.58*rim)*gm*(1-M.abs(hh)*.3));d[i+2]=M.min(255,o[i+2]*(1-.7*rim)*gm*(1-hh));   // colours drift warm and cool
      d[i+3]=M.min(1,a*M.min(1,thin+(1-l)*.25))*255;
    }
  }),()=>{ c.putImageData(im,x0,y0);o=im=d=null;}];
}

// Working women whose sarees are cut from the background cloth. Women.paint(c, w, look) gives back her shapes and draw(look), which paints her again just as before
const Women=(()=>{
  const SAREE='saree';
  let C,LOOK,G,ops,body,turns,nth;

  // ---------- geometry ----------
  function flow(p,closed,n=5) {
    const l=p.length,g=i=>closed ? p[(i+l)%l] : p[min(l-1,max(0,i))],o=[];
    times(closed ? l : l-1,i=>times(n,q=>{ const t=q/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
      o.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t)));}));
    if (!closed) o.push(p[l-1]);
    return o;
  }
  const on=(p,t)=>{ const x=min(.9999,max(0,t))*(p.length-1),i=floor(x),f=x-i;return [lerp(p[i][0],p[i+1][0],f),lerp(p[i][1],p[i+1][1],f)];};
  const pathOf=(p,closed)=>{ const q=new Path2D();p.forEach(([x,y],i)=>i ? q.lineTo(x,y) : q.moveTo(x,y));if (closed) q.closePath();return q;};
  const round2=(x,y,rx,ry,n=10)=>listOf(n,i=>[x+cos(i*TWO_PI/n)*rx,y+sin(i*TWO_PI/n)*ry]);
  const turned=(pts,x,y,a,k=1)=>pts.map(([u,v])=>[x+k*(u*cos(a)-v*sin(a)),y+k*(u*sin(a)+v*cos(a))]);

  // ---------- primitives: each one records an op ----------
  function line(q,col,w,al=1) { C.globalAlpha=al;C.strokeStyle=col;C.lineWidth=w;C.stroke(q);C.globalAlpha=1;}
  function box(p) { const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return [min(...xs),min(...ys),max(...xs),max(...ys)];}
  function grad(x0,y0,x1,y1,stops) { const g=C.createLinearGradient(x0,y0,x1,y1);stops.forEach(([t,col])=>g.addColorStop(t,col));return g;}
  // inside a shape the cloth goes on, only moved a little: that small break in the pattern is what gives her away
  function same([l,a,r,b],turn) {
    const img=LOOK.cloth,m=C.getTransform(),cx=m.a*(l+r)/2+m.c*(a+b)/2+m.e,cy=m.b*(l+r)/2+m.d*(a+b)/2+m.f,t=(turns[nth] ?? (turns[nth]=random([-1,1])*random(.4,1)))*turn;nth++;   // kept, so that painting her again gives the same
    C.save();C.setTransform(1,0,0,1,0,0);C.drawImage(img,0,0);C.translate(cx,cy);C.rotate(t);C.scale(1-turn*.4,1-turn*.4);C.translate(-cx,-cy);C.drawImage(img,0,0);C.restore();
  }
  function cloth(p,q) {
    const e=box(p),[l,a,r,b]=e;
    C.save();C.clip(q);same(e,LOOK.turn);
    C.globalAlpha=LOOK.tint;C.fillStyle=LOOK.tone;C.fill(q);C.globalAlpha=1;
    C.fillStyle=grad(r,a,l,b,[[0,rgba(P('cream'),.2*LOOK.show)],[.3,rgba(P('cream'),0)],[.4,rgba(LOOK.dark,0)],[1,rgba(LOOK.dark,.42*LOOK.show)]]);C.fill(q);
    C.restore();
    line(q,LOOK.dark,1.7,.75*LOOK.show);
  }
  // skin, hair and tools are painted with the same pattern, only in another tone
  function paintFlat(p,q,col) {
    const e=box(p),[l,a,r,b]=e,k=LOOK.near(col);
    C.save();C.clip(q);same(e,LOOK.turn);
    C.globalAlpha=LOOK.cover;C.fillStyle=grad(l,a,r,b,[[0,mixc(k,P('straw'),.12)],[.5,k],[1,mixc(k,P('soot'),.18)]]);C.fill(q);C.globalAlpha=1;
    C.restore();
    line(q,mixc(k,P('soot'),.55),1.1,.6*LOOK.show);
  }
  function shape(pts,col) {
    const p=flow(pts,true),q=pathOf(p,true),sar=col === SAREE;
    ops.push(()=>sar ? cloth(p,q) : paintFlat(p,q,col));
    // all shapes turn the same way round, so that together they fill as one
    const way=p.reduce((t,[x,y],i)=>t+x*p[(i+1) % p.length][1]-y*p[(i+1) % p.length][0],0);body.addPath(way < 0 ? pathOf([...p].reverse(),true) : q);
  }
  function thin(pts,w=1.4,al=.8,col=P('soot')) {
    const q=pathOf(flow(pts,false,6));
    ops.push(()=>line(q,LOOK.near(col),w,al*(.35+.65*LOOK.show)));
  }
  function folds(a,b,n) {
    const A=flow(a,false),B=flow(b,false);
    times(n,i=>{
      const u=(i+random(.25,.75))/n,t0=random(.26),t1=random(.66,1),wd=random(3,7.5),al=random(.42,.66),m=14;
      const mid=listOf(m+1,j=>{ const v=lerp(t0,t1,j/m),p=on(A,v),q=on(B,v),k=u+sin(v*4+i)*.03;return [lerp(p[0],q[0],k),lerp(p[1],q[1],k)];});
      const wide=mid.map(([x,y],j)=>{ const p=mid[max(0,j-1)],q=mid[min(m,j+1)],l=dist(p[0],p[1],q[0],q[1]) || 1,k=sin(PI*(j/m)**.7)*wd;return [x-(q[1]-p[1])/l*k,y+(q[0]-p[0])/l*k];});
      const lens=pathOf([...mid,...wide.reverse()],true),lit=i%2 && pathOf(mid.map(([x,y])=>[x-wd*.5,y-1]));
      ops.push(()=>{ C.globalAlpha=al*LOOK.show;C.fillStyle=LOOK.dark;C.fill(lens);C.globalAlpha=1;if (lit) line(lit,G.light,1.3,.4*LOOK.show);});
    });
  }
  function border(pts,w=4.4) {
    const q=pathOf(flow(pts,false,9));
    ops.push(()=>{ line(q,LOOK.dark,w+1.8,.8*LOOK.show);line(q,G.light,w,LOOK.show);C.setLineDash([.1,7]);line(q,LOOK.dark,w*.4,.9*LOOK.show);C.setLineDash([]);});
  }
  const bangles=(a,b,n,dx,dy)=>times(n,i=>thin([[a[0]+dx*i,a[1]+dy*i],[(a[0]+b[0])/2+dx*(i+.7),(a[1]+b[1])/2+dy*(i+.7)],[b[0]+dx*i,b[1]+dy*i]],1.5,.95,G.light));
  function hand(x,y,a,k=.8) { shape(turned([[-4,-5],[6,-7],[16,-7],[25,-4],[30,0],[24,1],[28,4],[21,5],[22,8],[13,8],[4,7],[-4,5]],x,y,a,k),G.skin);thin(turned([[12,-2],[19,0],[25,1]],x,y,a,k),.8,.6);thin(turned([[11,2],[17,4],[21,5]],x,y,a,k),.8,.6);}
  function headAt(x,y,tilt) {
    const H2=p=>turned(p.map(([a,b])=>[a-930,b-395]),x,y,tilt,.2);
    shape(H2([[884,340],[902,376],[898,414],[868,430],[836,420],[820,388],[830,354],[856,336]]),G.hair);
    shape(H2([[1046,262],[1060,296],[1064,326],[1084,360],[1068,374],[1070,390],[1062,396],[1065,408],[1052,416],[1046,432],[1016,440],[985,430],[975,476],[905,476],[905,390],[946,346],[962,312],[1000,292]]),G.skin);
    shape(H2([[1050,262],[1012,224],[960,214],[908,236],[876,282],[866,335],[880,380],[910,398],[936,380],[944,344],[962,312],[1002,294],[1032,284]]),G.hair);
    thin(H2([[1022,326],[1040,336],[1058,328]]),1.5,.95);thin(H2([[1014,302],[1036,292],[1056,294]]),1.1,.7);thin(H2([[1046,397],[1060,396],[1068,398]]),1.1,.7);
    thin(H2([[900,270],[940,240],[990,240],[1030,262]]),1.1,.5,P('clay'));thin(H2([[884,320],[905,280],[940,262]]),1.1,.45,P('clay'));thin(H2([[836,370],[856,356],[880,364]]),1.1,.5,P('clay'));
    thin(H2([[958,392],[956,404],[961,412]]),2,.95,G.light);
  }

  // ---------- shared bodies, back to front ----------
  // bent over (sweep, field)
  function bent(farArm,nearTool) {
    const { skin,blouse }=G;
    farArm();
    shape([[26,-9],[48,-9],[60,-2],[70,1],[66,5],[24,5]],skin);shape([[-34,-8],[-14,-8],[0,0],[6,3],[-34,5]],skin);
    shape([[-40,-146],[-10,-164],[22,-148],[34,-104],[40,-56],[52,-7],[22,1],[-22,2],[-57,-4],[-54,-50],[-54,-104]],SAREE);
    folds([[-34,-146],[-46,-100],[-47,-50],[-48,-8]],[[18,-150],[31,-104],[36,-56],[45,-9]],6);border([[-56,-9],[-22,-4],[22,-5],[50,-12]]);
    shape([[-38,-146],[-16,-175],[26,-198],[66,-207],[90,-196],[94,-175],[76,-158],[40,-145],[8,-132]],SAREE);
    shape([[62,-202],[84,-190],[80,-152],[74,-116],[66,-84],[44,-88],[50,-126],[52,-168]],SAREE);folds([[66,-196],[58,-140],[50,-92]],[[82,-188],[76,-140],[64,-90]],2);border([[45,-94],[56,-90],[67,-90]],6);
    folds([[-30,-160],[20,-190],[66,-202]],[[2,-138],[40,-152],[70,-166]],3);
    headAt(93,-191,.95);
    shape([[68,-198],[90,-192],[101,-162],[92,-146],[72,-152],[62,-174]],blouse);thin([[74,-152],[84,-147],[94,-149]],2.4,.9,G.light);
    shape([[76,-152],[96,-154],[106,-124],[114,-96],[102,-88],[91,-114]],skin);bangles([100,-104],[112,-110],3,2.4,6);
    nearTool();
    hand(104,-96,1.15);
  }
  // standing, facing right (water, wood, child)
  function upright(load,nearArm) {
    const { skin }=G;
    shape([[18,-230],[33,-222],[44,-182],[47,-148],[36,-146],[31,-180],[16,-208]],skin);hand(41,-148,1.5,.7);
    shape([[12,-9],[36,-9],[50,-2],[64,1],[60,6],[8,6]],skin);shape([[-42,-8],[-18,-8],[-4,0],[2,4],[-42,5]],skin);
    shape([[-28,-168],[20,-174],[33,-120],[43,-60],[58,-7],[22,2],[-28,3],[-57,-5],[-47,-60],[-37,-120]],SAREE);
    folds([[-22,-166],[-32,-110],[-42,-56],[-50,-9]],[[16,-168],[28,-116],[36,-58],[50,-10]],7);border([[-55,-10],[-28,-4],[22,-5],[56,-12]]);
    shape([[-28,-164],[-30,-206],[-20,-236],[2,-244],[24,-236],[29,-205],[20,-166]],SAREE);
    shape([[-16,-238],[6,-242],[-6,-190],[-20,-120],[-32,-74],[-56,-80],[-48,-140],[-36,-200]],SAREE);folds([[-12,-234],[-36,-160],[-50,-86]],[[0,-232],[-14,-150],[-34,-80]],3);border([[-55,-86],[-44,-82],[-32,-80]],7);border([[4,-240],[-8,-190],[-22,-120],[-32,-80]],3);
    folds([[4,-236],[-2,-200],[-4,-172]],[[24,-228],[22,-200],[14,-172]],2);
    headAt(2,-242,.02);
    load();
    nearArm();
  }
  // near arm raised to what she carries on her head
  function armUp() {
    shape([[-10,-236],[12,-240],[42,-242],[55,-231],[40,-216],[8,-211],[-8,-215]],G.blouse);thin([[42,-241],[49,-231],[41,-217]],2.4,.9,G.light);
    shape([[40,-238],[57,-240],[67,-267],[61,-298],[50,-300],[49,-268]],G.skin);bangles([50,-288],[63,-286],3,-.6,-5);hand(55,-297,-1.95,.75);
  }
  // kneeling, rolling or grinding (dough, grind)
  function kneel(tool,nearArm) {
    const { skin,blouse }=G;
    shape([[24,-126],[40,-120],[66,-84],[102,-52],[96,-42],[60,-66],[30,-100]],skin);
    shape([[-38,-112],[-22,-126],[-18,-80],[-34,-42],[-56,-10],[-84,3],[-96,-3],[-68,-28],[-50,-64]],SAREE);border([[-94,-3],[-84,-11],[-76,-18]],6);
    shape([[-50,-8],[-48,-46],[-18,-64],[32,-58],[74,-44],[100,-17],[98,2],[-44,4]],SAREE);
    folds([[-10,-58],[-34,-34],[-42,-4]],[[30,-56],[74,-38],[92,-8]],7);border([[-46,-5],[20,-3],[95,-6]]);
    shape([[-42,-44],[-40,-94],[-22,-128],[6,-140],[30,-132],[39,-103],[30,-70],[22,-46]],SAREE);folds([[0,-136],[-28,-104],[-36,-52]],[[30,-124],[14,-88],[12,-50]],3);border([[4,-139],[-20,-114],[-30,-60]],3.4);
    tool();
    headAt(14,-134,.45);
    shape([[-2,-130],[22,-132],[43,-105],[36,-86],[16,-88],[0,-108]],blouse);thin([[17,-88],[28,-84],[40,-92]],2.4,.9,G.light);
    nearArm();
  }
  // sitting on folded legs (cook, sew)
  function seated(farArm,tool,nearArm) {
    const { skin,blouse }=G;
    shape(farArm,skin);
    shape([[-38,-104],[-22,-118],[-18,-76],[-34,-40],[-54,-10],[-80,3],[-94,-2],[-68,-28],[-50,-62]],SAREE);border([[-92,-3],[-82,-11],[-74,-18]],6);
    shape([[-72,-8],[-46,-14],[-40,2],[-76,5]],skin);
    shape([[-58,-4],[-56,-38],[-28,-58],[16,-62],[52,-56],[68,-29],[72,2],[-54,4]],SAREE);folds([[-10,-56],[-36,-32],[-46,-4]],[[40,-56],[58,-34],[64,-5]],6);border([[-55,-5],[6,-3],[69,-6]]);
    shape([[-42,-46],[-34,-98],[-10,-132],[18,-140],[41,-132],[43,-103],[32,-72],[22,-46]],SAREE);folds([[12,-136],[-20,-104],[-34,-52]],[[38,-124],[20,-88],[14,-50]],3);border([[16,-139],[-12,-114],[-26,-60]],3.4);
    tool();
    headAt(24,-135,.5);
    shape([[10,-132],[34,-133],[55,-105],[46,-88],[28,-90],[12,-110]],blouse);thin([[29,-90],[40,-86],[51,-93]],2.4,.9,G.light);
    nearArm();
  }

  // ---------- the work ----------
  const WORK={
    sweep() {
      bent(()=>shape([[56,-164],[70,-164],[64,-122],[52,-92],[42,-94],[48,-124]],G.skin),()=>{
        shape([[110,-92],[121,-90],[143,-46],[178,-5],[160,4],[128,2],[119,-40]],P('wood'));times(8,i=>thin([[115,-84],[130+i*4,-40],[130+i*6,1]],1.1,.75,i%3 ? P('brick') : G.light));thin([[110,-74],[118,-71],[126,-76]],3,.9,P('brick'));
      });
    },
    field() {
      bent(()=>{ shape([[56,-164],[70,-166],[98,-128],[132,-96],[125,-86],[90,-112],[58,-142]],G.skin);hand(128,-92,.5,.65);},()=>{
        times(8,i=>{ const x=146+i*7+random(-3,3),tx=132+i*10+random(-6,6),ty=random(-132,-96),col=mixc(P('brass'),P('moss'),random(.2,.8));
          thin([[x,4],[lerp(x,tx,.3),ty*.55],[tx,ty]],2.6,1,col);shape(turned([[-2,0],[4,-4],[13,0],[4,4]],tx,ty,random(-2,-1)),mixc(P('brass'),P('straw'),.3));});
        times(3,i=>thin([[118+i*8,2-i*3],[160+i*10,-4],[205+i*6,3-i*2]],2.2,1,P('brass')));
        shape([[116,-76],[132,-60],[150,-50],[166,-58],[172,-76],[178,-56],[166,-42],[146,-40],[128,-52],[112,-70]],mixc(P('soot'),P('cream'),.45));
        thin([[104,-96],[116,-73]],6,1,P('wood'));
      });
    },
    wash() {
      const { skin,blouse }=G;
      shape([[36,-140],[52,-137],[84,-100],[112,-58],[128,-36],[116,-30],[98,-58],[70,-86],[40,-118]],skin);
      shape([[-50,-96],[-34,-110],[-26,-80],[-40,-40],[-58,-10],[-84,3],[-102,-2],[-78,-28],[-64,-60]],SAREE);border([[-100,-3],[-92,-10],[-84,-16]],6);
      shape([[36,-9],[58,-8],[72,-2],[84,2],[78,6],[32,5]],skin);
      shape([[-60,-34],[-52,-70],[-22,-90],[20,-106],[48,-110],[67,-93],[63,-52],[59,-12],[67,1],[10,4],[-34,3],[-57,-10]],SAREE);
      folds([[8,-100],[-16,-62],[-46,-12]],[[58,-102],[58,-54],[58,-8]],6);border([[-56,-10],[-20,-4],[16,-3],[62,-6]]);
      shape([[-56,-46],[-50,-98],[-22,-136],[14,-158],[40,-158],[51,-139],[43,-112],[20,-92],[-10,-70]],SAREE);folds([[8,-154],[-30,-118],[-48,-60]],[[38,-146],[18,-108],[-14,-72]],3);border([[16,-157],[-18,-130],[-44,-88]],3.4);
      shape([[76,-14],[98,-23],[178,-21],[197,-11],[192,4],[82,5]],mixc(P('clay'),P('cream'),.4));thin([[80,-10],[130,-7],[194,-10]],1.3,.5);
      shape([[204,-22],[250,-22],[240,4],[214,4]],P('brass'));shape(round2(227,-22,23,4.5),mixc(P('cream'),P('moss'),.35));
      shape([[82,-21],[96,-36],[112,-28],[130,-39],[152,-27],[172,-23],[188,-4],[174,-6],[156,-17],[120,-18],[90,-13]],SAREE);folds([[92,-32],[130,-36],[170,-22]],[[90,-16],[130,-19],[174,-10]],3);border([[84,-16],[120,-19],[156,-18],[186,-5]],3.4);
      hand(122,-36,.9,.65);
      headAt(45,-152,.7);
      shape([[20,-150],[44,-152],[62,-120],[54,-104],[36,-108],[22,-130]],blouse);thin([[38,-108],[48,-104],[58,-110]],2.4,.9,G.light);
      shape([[41,-110],[59,-114],[86,-72],[102,-38],[92,-30],[78,-52],[58,-84]],skin);bangles([84,-48],[96,-56],3,3,6);hand(98,-34,1.05);
      [[110,-10,4],[122,-6,3],[196,-25,3],[70,-2,2.5]].forEach(([x,y,r])=>shape(round2(x,y,r,r*.8,7),P('cream')));
    },
    dough() {
      kneel(()=>{
        shape([[88,-17],[118,-22],[150,-17],[150,-11],[134,-8],[132,4],[108,4],[106,-8],[88,-11]],P('wood'));shape([[86,-32],[150,-33],[152,-26],[88,-24]],P('clay'));
        shape([[168,-12],[216,-12],[207,4],[177,4]],P('wood'));[[178,-17],[190,-18],[202,-17],[184,-26],[196,-26],[190,-34]].forEach(([x,y])=>shape(round2(x,y,7,6,8),mixc(P('clay'),P('cream'),.35)));
      },()=>{ shape([[20,-90],[38,-98],[62,-74],[92,-50],[86,-38],[50,-58]],G.skin);bangles([76,-46],[84,-58],3,5,4);hand(90,-43,.42);});
    },
    grind() {
      const stone=mixc(P('wood'),P('cream'),.35);
      kneel(()=>{
        shape([[102,-14],[128,-20],[176,-20],[198,-14],[198,-1],[176,6],[124,6],[102,-1]],mixc(stone,P('soot'),.2));
        shape([[110,-31],[132,-36],[168,-36],[190,-31],[190,-18],[168,-13],[132,-13],[110,-18]],stone);
        shape(round2(150,-30,38,5.5,14),mixc(stone,P('cream'),.35));shape(round2(154,-31,7,2.5),P('soot'));
        shape([[118,-62],[126,-62],[127,-29],[118,-29]],P('wood'));
        shape([[204,4],[214,-8],[228,-15],[244,-7],[254,4]],P('straw'));
        times(14,()=>shape(round2(random(96,204),random(-1,6),2.2,1.6,6),P('straw')));
      },()=>{ shape([[20,-90],[38,-98],[64,-76],[112,-58],[109,-46],[58,-64]],G.skin);bangles([96,-48],[101,-61],3,4,1.6);hand(111,-52,-.05,.65);});
    },
    cook() {
      seated([[28,-126],[45,-118],[64,-98],[94,-76],[128,-62],[124,-52],[88,-64],[54,-84]],()=>{
        shape([[144,4],[150,-22],[164,-30],[196,-30],[210,-22],[217,4]],mixc(P('clay'),P('brick'),.45));
        shape([[166,4],[168,-12],[180,-18],[192,-12],[195,4]],P('soot'));
        shape([[170,3],[173,-9],[177,-4],[181,-15],[185,-5],[189,-9],[190,3]],P('rose'));shape([[176,3],[181,-7],[185,3]],P('straw'));
        thin([[150,4],[172,1]],5,1,P('wood'));
        const pot=mixc(P('soot'),P('brick'),.3);
        shape([[154,-44],[162,-55],[180,-58],[198,-55],[207,-44],[201,-32],[180,-28],[160,-32]],pot);shape(round2(180,-57,18,4),mixc(pot,P('brass'),.4));
        times(3,i=>{ const x=168+i*12,h=random(60,110),d=random(5,10),f=random(6);[[4.5,.18],[2,.4]].forEach(([w,al])=>thin(listOf(9,j=>[x+sin(j*.8+f)*d*(.3+j/8),-64-h*j/8]),w,al,G.light));});
      },()=>{
        thin([[108,-92],[140,-74],[172,-56]],4.5,1,P('wood'));
        shape([[34,-95],[49,-101],[78,-92],[107,-89],[108,-77],[78,-78],[46,-83]],G.skin);bangles([92,-78],[93,-90],3,4,0);hand(107,-83,.2,.7);
      });
    },
    sew() {
      seated([[28,-126],[45,-120],[64,-94],[90,-85],[116,-81],[114,-69],[86,-70],[56,-78],[40,-96]],()=>{},()=>{
        shape([[40,-50],[66,-70],[96,-80],[128,-74],[138,-50],[154,-14],[136,3],[108,-6],[88,-34],[62,-38]],SAREE);
        folds([[66,-68],[98,-76],[130,-70]],[[92,-32],[118,-8],[146,-8]],4);border([[40,-50],[62,-39],[88,-34],[108,-7],[136,2],[154,-14]],5);border([[66,-70],[96,-79],[128,-73]],3);
        hand(116,-75,.35,.62);
        shape([[34,-95],[48,-101],[70,-95],[96,-89],[95,-78],[70,-80],[45,-83]],G.skin);bangles([80,-80],[81,-90],3,4,0);hand(95,-84,-.3,.62);
        const t=[[118,-95],[132,-122],[150,-108],[144,-86],[128,-72]];thin(t,3.2,.8,LOOK.dark);thin(t,1.4,1,G.light);
        thin([[106,-84],[124,-101]],2,1,P('cream'));
      });
    },
    water() {
      upright(()=>{
        shape(round2(8,-281,20,5),G.light);shape([[-6,-282],[24,-282],[42,-300],[41,-323],[25,-337],[18,-344],[28,-354],[-10,-354],[0,-344],[-7,-337],[-23,-323],[-24,-300]],P('brass'));thin([[-20,-316],[8,-310],[38,-316]],1.8,.9,G.light);thin([[-22,-308],[8,-302],[40,-308]],1.2,.8,G.light);
      },armUp);
    },
    wood() {
      upright(()=>{
        shape(round2(6,-279,22,6),G.light);
        times(14,i=>{ const y=-281-(i%7)*5.4-random(3),x0=-random(56,96),x1=random(58,98),dy=random(-6,6),t=random(3,4.5),col=mixc(P(pick(['wood','brick','clay'])),P('soot'),random(.05,.45));
          shape([[x0,y-t],[(x0+x1)/2,y-t+random(-3,1)],[x1,y+dy-t*.7],[x1,y+dy+t*.7],[(x0+x1)/2,y+t],[x0,y+t]],col);shape(round2(x1,y+dy,2.2,t*.7,7),P('straw'));});
        [-36,40].forEach(x=>{ thin([[x,-320],[x+4,-298],[x,-276]],4,1,G.light);thin([[x+5,-319],[x+9,-298],[x+5,-276]],1.4,.9,P('brick'));});
      },armUp);
    },
    child() {
      const { skin,blouse,hair }=G,frock=mixc(P('cream'),P('clay'),.45);
      upright(()=>{
        thin([[42,-136],[46,-124]],4,1,P('brass'));
        shape([[38,-126],[55,-126],[52,-115],[64,-106],[66,-93],[57,-83],[38,-83],[29,-93],[30,-106],[41,-115]],P('brass'));thin([[32,-101],[47,-97],[64,-101]],1.5,.9,G.light);
      },()=>{
        shape([[18,-172],[34,-174],[46,-158],[50,-136],[41,-133],[36,-153],[20,-159]],skin);
        shape([[12,-198],[34,-202],[45,-188],[46,-170],[30,-160],[14,-166],[9,-182]],frock);
        shape(round2(31,-213,13,14,12),skin);shape([[18,-214],[20,-224],[30,-229],[40,-225],[43,-217],[34,-220],[26,-217],[22,-208]],hair);
        thin([[36,-214],[40,-213]],1.3,.9);thin([[36,-206],[40,-207]],1,.7);
        shape([[34,-190],[48,-184],[56,-192],[60,-187],[50,-176],[36,-180]],skin);
        shape([[-14,-230],[8,-234],[9,-206],[4,-176],[-6,-166],[-18,-173],[-19,-204]],blouse);thin([[-17,-175],[-7,-168],[3,-177]],2.4,.9,G.light);
        shape([[-16,-177],[2,-177],[26,-172],[45,-171],[45,-160],[24,-159],[-2,-163],[-13,-166]],skin);bangles([33,-160],[34,-171],3,4,0);hand(44,-166,-.05,.65);
      });
    },
    hang() {
      const { skin,blouse }=G;
      thin([[24,-366],[86,-362],[160,-354],[258,-368]],2,.95,P('brick'));
      shape([[70,-363],[104,-366],[148,-356],[147,-304],[158,-236],[132,-227],[104,-238],[74,-230],[79,-300]],SAREE);
      folds([[78,-358],[82,-300],[78,-236]],[[144,-354],[142,-296],[154,-238]],5);border([[75,-236],[104,-244],[132,-233],[156,-241]],7);border([[70,-362],[106,-363],[148,-355]],3);
      shape([[18,-276],[33,-284],[64,-318],[86,-354],[76,-360],[46,-312],[20,-294]],skin);hand(82,-356,-1.05,.7);
      shape([[-42,-38],[46,-38],[46,-30],[38,-30],[44,3],[35,3],[29,-28],[-25,-28],[-31,3],[-40,3],[-33,-30],[-42,-30]],P('wood'));
      shape([[6,-47],[28,-47],[40,-40],[50,-38],[4,-36]],skin);shape([[-24,-47],[-2,-47],[6,-39],[-26,-36]],skin);
      shape([[-24,-206],[20,-212],[29,-160],[35,-100],[46,-46],[16,-39],[-22,-38],[-46,-44],[-39,-100],[-31,-160]],SAREE);
      folds([[-20,-204],[-26,-150],[-34,-96],[-40,-48]],[[16,-206],[24,-154],[30,-98],[39,-49]],7);border([[-44,-49],[-22,-43],[16,-44],[44,-51]]);
      shape([[-24,-202],[-26,-244],[-16,-274],[6,-282],[26,-274],[29,-243],[20,-204]],SAREE);
      shape([[-12,-276],[10,-280],[-2,-228],[-14,-156],[-26,-110],[-50,-118],[-44,-176],[-32,-238]],SAREE);folds([[-8,-272],[-32,-196],[-46,-124]],[[4,-270],[-10,-186],[-28,-116]],3);border([[-49,-124],[-38,-119],[-26,-116]],7);border([[8,-278],[-4,-228],[-16,-156],[-26,-116]],3);
      folds([[8,-274],[2,-238],[0,-210]],[[24,-266],[22,-238],[14,-210]],2);
      headAt(4,-280,-.32);
      shape([[-6,-274],[14,-280],[35,-296],[47,-283],[30,-258],[4,-251]],blouse);thin([[36,-295],[44,-289],[46,-282]],2.4,.9,G.light);
      shape([[30,-294],[48,-320],[59,-350],[70,-346],[60,-306],[45,-280]],skin);bangles([54,-334],[66,-330],3,2,-6);hand(65,-350,-1.2,.75);
    },
    scrub() {
      const { skin,blouse }=G;
      shape([[152,-42],[198,-42],[191,3],[158,3]],P('wood'));thin([[154,-42],[175,-70],[196,-42]],1.8,.9,P('brick'));thin([[153,-38],[175,-35],[197,-38]],1.6,.8,G.light);
      shape([[58,-98],[74,-92],[94,-50],[112,-14],[102,-8],[84,-36],[60,-78]],skin);
      shape([[-100,-8],[-72,-12],[-66,3],[-102,5]],skin);
      shape([[-78,-3],[-82,-42],[-66,-82],[-34,-94],[0,-84],[17,-54],[9,-14],[13,2],[-40,4]],SAREE);folds([[-60,-82],[-74,-44],[-72,-6]],[[2,-78],[10,-44],[4,-4]],6);border([[-77,-6],[-34,-2],[10,-5]]);
      shape([[-62,-76],[-32,-104],[10,-112],[50,-112],[67,-95],[54,-74],[12,-62],[-14,-58]],SAREE);folds([[-50,-84],[0,-106],[50,-108]],[[-20,-62],[14,-68],[50,-80]],3);border([[-30,-102],[10,-110],[48,-110]],3.4);
      shape([[34,-110],[53,-108],[52,-80],[46,-50],[36,-24],[16,-30],[26,-62]],SAREE);folds([[38,-104],[30,-66],[22,-34]],[[50,-102],[46,-66],[36,-32]],2);border([[17,-36],[27,-32],[38,-30]],6);
      headAt(64,-102,.85);
      shape([[42,-106],[64,-104],[77,-75],[70,-58],[52,-60],[42,-82]],blouse);thin([[53,-61],[63,-56],[74,-61]],2.4,.9,G.light);
      shape([[54,-62],[73,-67],[86,-36],[96,-16],[84,-8],[68,-32]],skin);bangles([77,-26],[88,-34],3,3,6);shape([[92,-8],[126,-8],[134,3],[90,4]],P('clay'));hand(92,-12,.35);
    }
  };

  function paint(c,{ job,x,y,s=1,dir=1,rot=0 },look) {
    LOOK=look;ops=[];body=new Path2D();
    const own={ light:look.light,skin:mixc(P('wood'),P('brick'),random(0,.45)),hair:mixc(P('soot'),P('brick'),.2),blouse:mixc(look.dark,P('red'),.35) },kept=[];
    G=own;WORK[job]();
    const mine=ops,shapes=new Path2D();shapes.addPath(body,new DOMMatrix().translate(x,y).rotate(rot*180/PI).scale(dir*s,s));
    const draw=look=>{
      C=c;LOOK=look;G=own;turns=kept;nth=0;
      c.save();c.translate(x,y);c.rotate(rot);c.scale(dir*s,s);
      c.lineJoin='round';c.lineCap='round';
      mine.forEach(o=>o());
      c.restore();
    };
    draw(look);return { shapes,draw };
  }
  const STAND=['sweep','water','hang','wood','child','field'],SIT=['wash','dough','cook','scrub','grind','sew'];
  return { paint,STAND,SIT,JOBS:[...STAND,...SIT] };
})();

// Eight saree places. Each draws into R and returns where the women work.
const Designs=(()=>{
const TAU=Math.PI*2;
const rnd=(a,b)=>a+random()*(b-a), int=(a,b)=>floor(rnd(a,b+1)), any=a=>a[floor(random()*a.length)], coin=(p=.5)=>random()<p;
const inks=I=>[I.a,I.b,I.c];
const { STAND,SIT }=Women;
const LOW=['sweep','hang','child','field'];

// ---------- women boxes ----------
const isSit=j=>SIT.includes(j)||j==='sit';
const high=j=>isSit(j)?170:j==='water'||j==='wood'?365:270;
// cx is the middle of her box
const woman=(job,cx,y,s,dir,rot=0)=>({job,x:cx-(isSit(job)?50:40)*s*dir,y,s,dir,rot});
function box(w){const f=isSit(w.job)?210:190,a=w.dir>0?110:f,b=w.dir>0?f:110;return [w.x-a*w.s,w.y-high(w.job)*w.s,w.x+b*w.s,w.y];}
const hits=(a,b,p=4)=>a[0]<b[2]+p&&b[0]<a[2]+p&&a[1]<b[3]+p&&b[1]<a[3]+p;
const inside=(b,R)=>b[0]>=R.x&&b[2]<=R.x+R.w&&b[1]>=R.y&&b[3]<=R.y+R.h;

// ---------- points ----------
const oval=(x,y,rx,ry=rx,rot=0,n=32)=>{const C=cos(rot),S=sin(rot);return listOf(n,i=>{const t=i/n*TAU,u=cos(t)*rx,v=sin(t)*ry;return [x+u*C-v*S,y+u*S+v*C];});};
const rect=(x,y,w,h)=>[[x,y],[x+w/2,y],[x+w,y],[x+w,y+h/2],[x+w,y+h],[x+w/2,y+h],[x,y+h],[x,y+h/2]];
const area=R=>rect(R.x,R.y,R.w,R.h);
// slow, smooth hand wobble
function wob(p,a){const f=rnd(1,2.5),g=rnd(1,2.5),u=rnd(0,TAU),v=rnd(0,TAU);return p.map((q,i)=>{const t=i/p.length*TAU;return [q[0]+sin(t*f+u)*a,q[1]+sin(t*g+v)*a];});}
// petal from its base: 0 softly pointed, 1 round, 2 leaf, 3 curved
function petal(x,y,ang,len,wd,kind=0){
  const C=cos(ang),S=sin(ang),n=16;
  const side=listOf(n+1,i=>{const t=i/n;let w=Math.pow(sin(PI*t),.75),b=0;
    if(kind===1)w=sqrt(max(0,1-(2*t-1)*(2*t-1)))*(.45+.62*t);
    if(kind===2)w=sin(PI*Math.pow(t,.75));
    if(kind===3){w=sin(PI*t)*(1.15-t*.4);b=sin(PI*t)*wd*.25;}
    return [t*len,w*wd/2,b];});
  const P=([u,v,b],k)=>[x+u*C-(v*k+b)*S,y+u*S+(v*k+b)*C];
  return side.map(q=>P(q,1)).concat(side.slice(1,-1).reverse().map(q=>P(q,-1)));
}
const bez=(a,b,c,d,n=24)=>listOf(n+1,i=>{const t=i/n,m=1-t;return [0,1].map(k=>m*m*m*a[k]+3*m*m*t*b[k]+3*m*t*t*c[k]+t*t*t*d[k]);});

// ---------- paint ----------
function fillPts(c,p,col,al){c.globalAlpha=al;c.fillStyle=col;path(c,p);c.fill();c.globalAlpha=1;}
function line(c,p,col,w,al=1,close=false){
  c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';
  c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));
  if(close)c.closePath();c.stroke();c.globalAlpha=1;
}
// block-printed shape: two washes and an off-register outline
function ink(c,p,col,I,al=.8,edge=true){
  let r=0;for(const q of p)r=max(r,abs(q[0]-p[0][0])+abs(q[1]-p[0][1]));
  const a=min(r*.008,2.5);
  fillPts(c,wob(p,a),col,al);
  fillPts(c,wob(p,a),mixc(col,coin()?I.g:I.d,.18),al*.5);
  if(edge)line(c,wob(p,a*.6).map(q=>[q[0]+1.5,q[1]+1]),I.d,rnd(1.5,2.6),.55,true);
}
function tileFill(c,p,I,al=.85){
  const pat=c.createPattern(any(I.tiles),'repeat'),k=rnd(.8,1.6);
  pat.setTransform(new DOMMatrix([k,0,0,k,rnd(0,900),rnd(0,400)]));
  c.globalAlpha=al;c.fillStyle=pat;path(c,p);c.fill();c.globalAlpha=1;
}
function dot(c,x,y,r,col,al=.85){c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1;}
function clipTo(c,p,draw){c.save();path(c,p);c.clip();draw();c.restore();}

// ---------- mesh: the medium-scale cloth behind every woman ----------
function mesh(c,shape,I,o={}){
  const p=Array.isArray(shape)?shape:area(shape);
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
  const x0=max(-60,min(...xs)),x1=min(1980,max(...xs)),y0=max(-60,min(...ys)),y1=min(1140,max(...ys));
  const two=shuffle(inks(I)),base=o.base||mixc(two[0],I.g,.82),p1=mixc(two[1],I.g,.34),p2=mixc(two[2],I.g,.22);
  const kind=o.kind===undefined?int(0,4):o.kind,sz=o.sz||(kind===4?rnd(48,80):rnd(55,105));
  clipTo(c,p,()=>{
    fillPts(c,p,base,1);
    const A=[],B=[]; // [x,y,rx,ry,rot]
    const each=(sx,sy,f)=>{for(let j=0,y=y0-sy/2;y<y1+sy;y+=sy,j++){for(let x=x0-sx+(j%2)*sx/2;x<x1+sx;x+=sx)f(x+rnd(-2,2),y+rnd(-2,2),j);}};
    if(kind===0){const n=int(5,8),turn=rnd(0,TAU);
      each(sz,sz*.9,(x,y)=>{for(let i=0;i<n;i++){const a=turn+i/n*TAU;A.push([x+cos(a)*sz*.2,y+sin(a)*sz*.2,sz*.17,sz*.09,a]);}
        B.push([x,y,sz*.09,sz*.09,0]);B.push([x+sz*.5,y+sz*.04,sz*.05,sz*.05,0]);});}
    else if(kind===1)each(sz*.82,sz*.72,(x,y)=>{A.push([x,y,sz*.14,sz*.14,0]);for(let i=0;i<8;i++)B.push([x+cos(i*.785)*sz*.27,y+sin(i*.785)*sz*.27,sz*.052,sz*.052,0]);});
    else if(kind===2){const lean=rnd(-.3,.3);
      each(sz*.8,sz,(x,y,j)=>{const L=j%2?lean:-lean,at=t=>[x+sin(L)*t,y+sz*.4-cos(L)*t];
        for(let t=0;t<sz*.6;t+=sz*.08){const q=at(t);A.push([q[0],q[1],sz*.025,sz*.05,L]);}
        for(const t of [.18,.4]){for(const k of [-1,1]){const q=at(sz*t);A.push([q[0]+k*sz*.13,q[1]-sz*.07,sz*.15,sz*.065,-k*.6+L]);}}
        const e=at(sz*.68);B.push([e[0],e[1],sz*.09,sz*.14,L]);});}
    else if(kind===3){const wl=sz*rnd(2,3.5),amp=sz*rnd(.14,.3);
      for(let x=x0;x<x1+sz;x+=sz*.85){const at=y=>x+sin(y/wl*TAU+x)*amp;
        line(c,listOf(floor((y1-y0)/14)+2,i=>[at(y0+i*14),y0+i*14]),p1,max(3,sz*.05),1);
        for(let y=y0,i=0;y<y1;y+=sz*.34,i++){const k=i%2?1:-1;A.push([at(y)+k*sz*.16,y,sz*.17,sz*.075,-k*.55]);if(i%5===2)B.push([at(y)-k*sz*.2,y,sz*.11,sz*.11,0]);}}}
    else{c.globalAlpha=.3;c.fillStyle=p1;
      for(let j=0,y=y0;y<y1;y+=sz,j++){for(let x=x0+(j%2)*sz;x<x1;x+=sz*2)c.fillRect(x,y,sz,sz);}
      c.globalAlpha=1;
      for(let j=0,y=y0;y<y1;y+=sz,j++){for(let i=0,x=x0;x<x1;x+=sz,i++){
        if((i+j)%2)A.push([x+sz/2,y+sz/2,sz*.25,sz*.25,PI/4]);else {for(let k=0;k<4;k++)B.push([x+sz/2+cos(k*PI/2)*sz*.18,y+sz/2+sin(k*PI/2)*sz*.18,sz*.09,sz*.09,0]);}}}}
    for(const [list,col] of [[A,p1],[B,p2]]){c.fillStyle=col;c.beginPath();
      for(const [x,y,rx,ry,rot] of list){c.moveTo(x+cos(rot)*rx,y+sin(rot)*rx);c.ellipse(x,y,rx,ry,rot,0,TAU);}
      c.fill();}
  });
}

// ---------- ornaments ----------
function leaf(c,x,y,ang,len,wd,col,I,kind=2){
  ink(c,petal(x,y,ang,len,wd,kind),col,I,.84,len>24);
  if(len<30)return;
  const C=cos(ang),S=sin(ang),at=(u,v)=>[x+u*C-v*S,y+u*S+v*C];
  line(c,[at(len*.1,0),at(len*.82,0)],I.l,max(1,wd*.05),.8);
  if(wd>30){for(let t=.25;t<.7;t+=.17){for(const k of [-1,1])line(c,[at(len*t,0),at(len*(t+.14),k*wd*.28)],I.l,1.5,.65);}}
}
// layers of even round petals, outer first, dotted centre
function flower(c,x,y,r,I,side=false){
  const col=shuffle(inks(I)),layers=r<30?1:r<80?2:int(3,4),kind=any([0,1,1]),n0=int(10,16),turn=rnd(0,TAU);
  if(side){
    for(const k of [-1,1])leaf(c,x,y+r*.45,-PI/2+k*1.35,r*.85,r*.34,col[2],I);
    for(let l=0;l<2;l++){const n=9-l,q=r*(1-l*.3);
      for(let i=0;i<n;i++){const a=-PI/2+(i/(n-1)-.5)*2.5;ink(c,petal(x,y+r*.42,a,q*1.2,q*.42,kind),l?mixc(col[1],I.l,.4):col[0],I,.88);}}
    ink(c,oval(x,y+r*.42,r*.36,r*.24),col[1],I,.95);for(let i=-2;i<=2;i++)dot(c,x+i*r*.11,y+r*.42,r*.035,I.l);return;
  }
  for(let l=0;l<layers;l++){
    const q=r*(1-l*.21),n=max(8,n0-l*2),w=min(q*.62,TAU*q*.7/n*1.35),cl=l%2?mixc(col[l%3],I.l,.45):col[l%3];
    for(let i=0;i<n;i++){const a=turn+(i+l*.5)/n*TAU;
      ink(c,petal(x,y,a,q,w,kind),cl,I,.88,q>20);
      if(q>55)line(c,petal(x+cos(a)*q*.42,y+sin(a)*q*.42,a,q*.42,w*.42,kind),I.l,2,.7,true);}
  }
  ink(c,oval(x,y,r*.24),col[(layers)%3],I,.95);
  for(const [d,m] of [[.19,14],[.1,8]]){for(let i=0;i<m;i++)dot(c,x+cos(i/m*TAU)*r*d,y+sin(i/m*TAU)*r*d,max(1,r*.022),I.l);}
}
function creeper(c,a,b,amp,I,sz){
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,waves=max(1,round(L/(sz*7)));
  const at=t=>{const w=sin(t*waves*TAU)*amp;return [a[0]+dx*t+nx*w,a[1]+dy*t+ny*w];};
  line(c,listOf(61,i=>at(i/60)),I.d,max(2,sz*.1),.6);
  const n=round(L/(sz*.9)),col=any(inks(I)),ang=atan2(dy,dx);
  for(let i=1;i<n;i++){const p=at(i/n),k=i%2?1:-1;leaf(c,p[0],p[1],ang+k*1.05,sz,sz*.5,col,I);if(i%4===0)flower(c,p[0],p[1],sz*.5,I);}
}
function motif(c,t,x,y,r,I,a=-PI/2){
  const col=any(inks(I)),col2=any(inks(I));
  if(t===0)flower(c,x,y,r,I);
  else if(t===1){ink(c,petal(x-cos(a)*r,y-sin(a)*r,a,r*2,r*1.1,3),col,I);dot(c,x,y,r*.18,I.l);}
  else if(t===2){line(c,[[x,y+r],[x,y-r*.3]],I.d,2,.6);for(const k of [-1,1]){leaf(c,x,y+r*.6,-PI/2+k*.9,r,r*.45,col,I);leaf(c,x,y+r*.1,-PI/2+k*.7,r*.8,r*.35,col,I);}flower(c,x,y-r*.55,r*.5,I,true);}
  else if(t===3){for(let i=0;i<4;i++)leaf(c,x,y,a+i*PI/2,r,r*.6,i%2?col:col2,I);dot(c,x,y,r*.2,I.l);}
  else{ink(c,oval(x,y,r*.55),col,I);for(let i=0;i<8;i++)dot(c,x+cos(i*.785)*r*.82,y+sin(i*.785)*r*.82,r*.13,col2);dot(c,x,y,r*.2,I.l);}
}
function band(c,x,y,w,h,I){
  const t=int(0,4),col=any(inks(I));
  ink(c,rect(x,y,w,h),mixc(col,I.g,.4),I,.85);
  if(t===0)tileFill(c,rect(x,y+3,w,h-6),I,.9);
  else if(t===1){const n=round(w/(h*.6));for(let i=0;i<n;i++){const u=x+(i+.5)*w/n;ink(c,petal(u,y+h*.95,-PI/2,h*.9,h*.55,0),col,I);dot(c,u,y+h*.6,h*.08,I.l);}}
  else if(t===2){const n=round(w/(h*.75));for(let i=0;i<n;i++)motif(c,4,x+(i+.5)*w/n,y+h/2,h*.38,I);}
  else if(t===3)creeper(c,[x,y+h/2],[x+w,y+h/2],h*.14,I,h*.46);
  else{const n=round(w/(h*.6));for(let i=0;i<n;i++)leaf(c,x+(i+.2)*w/n,y+h*.85,-PI/2+.6,h*.95,h*.42,col,I);}
  for(const v of [y,y+h]){line(c,[[x,v],[x+w,v]],I.d,3,.6);line(c,[[x,v+(v===y?5:-5)],[x+w,v+(v===y?5:-5)]],I.l,2,.8);}
}
function frame(c,R,draw){c.save();path(c,area(R));c.clip();const o=draw();c.restore();return o.sort((a,b)=>a.y-b.y);}
function mounds(c,R,top,I,sz){
  const col=shuffle(inks(I));
  for(let row=0;row<14;row++){const y=row*sz*.55;
    for(let x=R.x-sz+(row%2)*sz/2;x<R.x+R.w+sz;x+=sz){const t=top(x)+y;if(t>R.y+R.h)continue;
      const half=k=>listOf(25,i=>{const a=PI+i/24*PI;return [x+cos(a)*sz*.6*k,t+sz*.62+sin(a)*sz*.62*k];});
      ink(c,half(1),mixc(col[row%3],I.g,.3),I,.9);line(c,half(.7),I.l,2,.8);ink(c,half(.38),mixc(col[(row+1)%3],I.g,.2),I,.85,false);}}
}

// ---------- 1 friezes ----------
function rows(c,R,I){return frame(c,R,()=>{
  const out=[],mode=any(['tall','two','many']),n=mode==='tall'?1:mode==='two'?2:int(3,4);
  const bh=listOf(n+1,()=>n>2?rnd(26,42):rnd(45,90));
  if(mode==='tall')bh[coin()?0:1]=R.h*rnd(.16,.28);
  const free=R.h-bh.reduce((a,b)=>a+b),wt=listOf(n,()=>rnd(.85,1.15)),sum=wt.reduce((a,b)=>a+b);
  let y=R.y;
  for(let i=0;i<n;i++){
    band(c,R.x,y,R.w,bh[i],I);y+=bh[i];
    const fh=free*wt[i]/sum,foot=y+fh-6;
    mesh(c,rect(R.x,y,R.w,fh),I);
    const sit=fh<300||(mode!=='tall'&&coin(.35));
    let k=mode==='tall'?int(4,5):0;
    const s=max(.75,min((fh-10)/(sit?200:375),(R.w-20)/((k||1)*330),1.7));
    const fit=floor(R.w/(330*s));
    if(!k)k=int(max(2,ceil(fit*.6)),fit);
    k=max(1,min(k,fit,16-out.length-(n-1-i)*2));
    const job=any(sit?SIT:STAND),dir=coin()?1:-1,step=R.w/k;
    for(let j=0;j<k;j++)out.push(woman(job,R.x+(j+.5)*step,foot,s,dir));
    line(c,[[R.x,foot+3],[R.x+R.w,foot+3]],I.d,3,.6);
    y+=fh;
  }
  band(c,R.x,y,R.w,bh[n],I);
  return out;
});}

// ---------- 2 medallion ----------
function ringBand(c,R,cx,cy,r0,r1,I){
  const t=int(0,4),col=any(inks(I)),h=r1-r0,rm=(r0+r1)/2,n=max(8,round(TAU*rm/(h*rnd(.55,.85))));
  const see=(x,y)=>x>R.x-h&&x<R.x+R.w+h&&y>R.y-h&&y<R.y+R.h+h;
  ink(c,oval(cx,cy,r1,r1,0,120),mixc(any(inks(I)),I.g,.55),I,.92);
  if(t===4)tileFill(c,oval(cx,cy,r1-5,r1-5,0,120),I,.9);
  for(let i=0;i<n&&t<4;i++){const a=i/n*TAU,C=cos(a),S=sin(a);if(!see(cx+C*rm,cy+S*rm))continue;
    if(t===0){ink(c,petal(cx+C*r0,cy+S*r0,a,h*.92,min(h*.8,TAU*rm/n*.95),int(0,1)),col,I);dot(c,cx+C*rm,cy+S*rm,h*.07,I.l);}
    else if(t===1){motif(c,1,cx+C*rm,cy+S*rm,h*.38,I,a);dot(c,cx+cos(a+PI/n)*rm,cy+sin(a+PI/n)*rm,h*.08,I.a);}
    else if(t===2)leaf(c,cx+C*rm,cy+S*rm,a+PI/2+.45,h,h*.48,col,I);
    else motif(c,any([0,4]),cx+C*rm,cy+S*rm,h*.38,I);}
  line(c,oval(cx,cy,r0,r0,0,120),I.d,3,.6,true);line(c,oval(cx,cy,r1-6,r1-6,0,120),I.l,2.5,.85,true);
}
function ring(c,R,I){return frame(c,R,()=>{
  let s,rr,cx,cy,A=[],n=int(4,7),dir=coin()?1:-1;
  {
    s=rnd(.9,1.3);cx=R.x+R.w*rnd(.2,.8);cy=R.y+R.h*rnd(.97,1.7);rr=cy-R.y-285*s-rnd(12,45);
    const fits=a=>{const x=cx+cos(a)*rr,y=cy+sin(a)*rr,t=a+PI/2,C=cos(t),S=sin(t),o=40*s*dir;
      return [[-150,0],[150,0],[-150,-275],[150,-275]].every(([u,v])=>{const X=x+C*u*s-S*v*s,Y=y+S*u*s+C*v*s;return X>R.x&&X<R.x+R.w&&Y>R.y&&Y<R.y+R.h;});};
    const good=listOf(141,i=>-PI/2+(i-70)*.01).filter(fits),gap=2*Math.asin(min(.9,305*s/(2*(rr+120*s))));
    if(good.length){const a=good[0],b=good[good.length-1],k=max(1,min(n,1+floor((b-a)/gap)));
      A=k<2?[(a+b)/2]:listOf(k,i=>lerp(a,b,i/(k-1)));}
  }
  const outer=rr+290*s;
  const far=max(...[[R.x,R.y],[R.x+R.w,R.y],[R.x,R.y+R.h],[R.x+R.w,R.y+R.h]].map(([x,y])=>dist(x,y,cx,cy)));
  const edges=[outer];for(let r=outer;r<far;){r+=rnd(55,125);edges.push(r);}
  fillPts(c,area(R),any(inks(I)),.3);
  for(let i=edges.length-1;i>0;i--)ringBand(c,R,cx,cy,edges[i-1],edges[i],I);
  mesh(c,oval(cx,cy,outer,outer,0,120),I);
  line(c,oval(cx,cy,outer,outer,0,120),I.a,9,.85,true);
  let r=rr;
  for(let k=0;k<6&&r>130;k++){const h=min(rnd(55,115),r-70);ringBand(c,R,cx,cy,r-h,r,I);r-=h;}
  flower(c,cx,cy,r*.98,I);
  line(c,oval(cx,cy,rr,rr,0,120),I.d,5,.65,true);
  // box middle and feet: she stands on the ring line, head outwards
  return A.map(a=>{const t=a+PI/2;return {job:any(LOW),x:cx+cos(a)*rr,y:cy+sin(a)*rr,s,dir,rot:atan2(sin(t),cos(t))};});
});}

// ---------- 3 tree of life ----------
function limb(c,p,w0,w1,col,I){
  const L=[],Rr=[];
  p.forEach((q,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],ang=atan2(b[1]-a[1],b[0]-a[0]),w=lerp(w0,w1,i/(p.length-1))/2;
    L.push([q[0]-sin(ang)*w,q[1]+cos(ang)*w]);Rr.push([q[0]+sin(ang)*w,q[1]-cos(ang)*w]);});
  ink(c,L.concat(Rr.reverse()),col,I,.93);
  if(w0>30){line(c,p,I.l,w0*.07,.7);line(c,p.map(q=>[q[0]+w0*.2,q[1]]),I.d,2,.45);}
}
function tree(c,R,I){return frame(c,R,()=>{
  const where=any([.2,.5,.8]),tx=R.x+R.w*where,base=R.y+R.h-rnd(75,125),amp=rnd(8,26),f=rnd(.004,.01),ph=rnd(0,TAU),top=x=>base+sin(x*f+ph)*amp;
  mesh(c,R,I,{kind:any([0,1,2]),sz:rnd(48,70)});
  const wood=mixc(I.d,any(inks(I)),.4),leaves=shuffle([0,1,2,3]).slice(0,int(2,3)),cols=shuffle(inks(I));
  const trunk=bez([tx,R.y+R.h],[tx-rnd(-220,220),R.y+R.h*.7],[tx+rnd(-220,220),R.y+R.h*.45],[R.x+R.w*rnd(.35,.65),R.y+R.h*rnd(.16,.32)],32);
  const n=int(7,9),boughs=[],twigs=[],ends=[];
  const clampP=(x,y)=>[constrain(x,R.x+25,R.x+R.w-25),constrain(y,R.y+25,base-140)];
  const grow=(from,to,bend)=>bez(from,[lerp(from[0],to[0],.3)+rnd(-bend,bend),lerp(from[1],to[1],.3)-rnd(0,bend*1.4)],[lerp(from[0],to[0],.7)+rnd(-bend,bend),lerp(from[1],to[1],.7)+rnd(-bend,bend)],to,20);
  for(let i=0;i<n;i++){const t=i/(n-1);
    // targets walk round the left, top and right edges
    const to=t<.25?clampP(R.x,lerp(base,R.y,t*4)):t>.75?clampP(R.x+R.w,lerp(R.y,base,(t-.75)*4)):clampP(R.x+R.w*(t-.25)*2+rnd(-60,60),R.y);
    const b=grow(trunk[int(10,31)],to,130);boughs.push(b);ends.push(to);
    for(let j=0;j<3;j++){const st=b[5+j*5],d=j%2?1:-1,e=clampP(st[0]+d*rnd(90,240),st[1]+rnd(-200,150)),m=grow(st,e,60);
      twigs.push(m);ends.push(e);
      const s2=m[10],e2=clampP(s2[0]-d*rnd(60,150),s2[1]+rnd(-130,120));twigs.push(grow(s2,e2,35));}
  }
  boughs.forEach(b=>limb(c,b,rnd(28,44),9,wood,I));
  twigs.forEach(b=>limb(c,b,13,4,wood,I));
  limb(c,trunk,rnd(75,128),28,wood,I);
  for(const br of twigs){const col=any(cols),kind=any(leaves),sz=rnd(40,68);
    for(let i=5;i<=20;i+=5){const p=br[i],q=br[i-1],a=atan2(p[1]-q[1],p[0]-q[0]);
      for(const k of [-1,1])leaf(c,p[0],p[1],a+k*.9,sz,sz*(kind===1?.62:.46),mixc(col,I.g,.12),I,kind);}}
  const placed=[],want=int(7,14);
  for(const e of shuffle(ends)){const r=rnd(60,125);
    if(placed.length<want&&placed.every(q=>dist(e[0],e[1],q[0],q[1])>(r+q[2])*.95)){placed.push([e[0],e[1],r]);flower(c,e[0],e[1],r,I,coin(.3));}}
  for(let i=placed.length;i<7;i++){const q=[rnd(R.x+80,R.x+R.w-80),rnd(R.y+70,base-260)];flower(c,q[0],q[1],rnd(60,90),I);}
  for(let i=int(2,4);i>0;i--){const p=any(twigs)[12],d=coin()?1:-1,x=p[0],y=p[1]-22,col=any(cols);
    for(let k=0;k<3;k++)leaf(c,x-d*22,y,(d>0?PI:0)+(k-1)*.3,70,20,col,I,0);
    ink(c,oval(x,y,36,22,-d*.2),col,I,.95);ink(c,oval(x+d*34,y-21,16),col,I,.95);leaf(c,x+d*46,y-21,d>0?.2:PI-.2,24,11,I.d,I);
    leaf(c,x-d*8,y,(d>0?PI:0)+d*.5,52,28,I.l,I);}
  let k=int(2,5);k=min(k,floor((R.w-20)/(330*1.2)));
  const s=max(1.2,min(rnd(1.3,1.7),(R.w-20)/(k*330),(base-R.y-20)/375)),slot=(R.w-10)/k,out=[];
  for(let i=0;i<k;i++){const x=R.x+5+slot*(i+.5)+rnd(-1,1)*max(0,slot/2-162*s);
    out.push(woman(any(coin(.7)?STAND:SIT),x,top(x)+12,s,x<tx?1:-1));}
  mounds(c,R,top,I,rnd(65,105));
  return out;
});}

// ---------- 4 one great woman ----------
function paisleyPts(x,y,r,turn,flip){
  const P=([u,v])=>{const a=u*flip,C=cos(turn),S=sin(turn);return [x+(a*C-v*S)*r,y+(a*S+v*C)*r];};
  return bez([0,1],[.62,1],[1,.55],[1,0]).concat(bez([1,0],[1,-.75],[.35,-1.2],[-.85,-1.35]).slice(1),
    bez([-.85,-1.35],[-.3,-1.05],[-.15,-.95],[-.45,-.75]).slice(1),bez([-.45,-.75],[-.85,-.5],[-1,-.35],[-1,0]).slice(1),bez([-1,0],[-1,.55],[-.6,1],[0,1]).slice(1,-1)).map(P);
}
function giant(c,R,I){return frame(c,R,()=>{
  const sz=rnd(95,185),kind=int(0,4),m=int(0,3),m2=(m+int(1,3))%4,col=shuffle(inks(I));
  mesh(c,R,I,{sz:rnd(42,60)});
  if(kind===0){for(let j=0;(j-1)*sz*.9<R.h;j++){for(let i=0;(i-1)*sz<R.w;i++)motif(c,j%2?m2:m,R.x+i*sz+(j%2)*sz/2,R.y+j*sz*.9,sz*.38,I);}}
  else if(kind===1){const tilt=rnd(-220,220);
    for(let u=R.x-200;u<R.x+R.w+250;u+=sz*1.6){creeper(c,[u,R.y+R.h+40],[u+tilt,R.y-40],sz*.34,I,sz*.42);
      for(let v=R.y+rnd(0,sz);v<R.y+R.h;v+=sz*1.5)flower(c,u+sz*.8+tilt*(R.y+R.h-v)/R.h,v,sz*.34,I);}}
  else if(kind===2){for(let j=0;j*sz<R.h;j++){for(let i=0;i*sz<R.w;i++){const u=R.x+i*sz,v=R.y+j*sz;
      if((i+j)%2)ink(c,rect(u,v,sz,sz),mixc(col[0],I.g,.3),I,.8);
      motif(c,(i+j)%2?m:m2,u+sz/2,v+sz/2,sz*.34,I);line(c,rect(u+8,v+8,sz-16,sz-16),I.l,3,.75,true);}}}
  else if(kind===3){const step=sz*1.3,run=sz*rnd(1,1.7),rise=sz*rnd(.4,.8),nx=ceil(R.w/run)+1;
    for(let y=R.y-rise,j=0;y<R.y+R.h+rise;y+=step,j++){const edge=d=>listOf(nx,i=>[R.x+i*run,y+d+(i%2)*rise]);
      ink(c,edge(0).concat(edge(sz*.55).reverse()),mixc(col[j%3],I.g,.2),I,.86);line(c,edge(sz*.27),I.l,5,.85);
      for(let i=0;i<nx;i++)motif(c,j%2?0:4,R.x+i*run,y+sz*.92+(i%2)*rise,sz*.24,I);}}
  else{for(let j=0;(j-1)*sz*1.25<R.h;j++){for(let i=0;(i-1)*sz*1.2<R.w;i++){
      const x=R.x+i*sz*1.2+(j%2)*sz*.6,y=R.y+j*sz*1.25,flip=(i+j)%2?1:-1,turn=flip*rnd(.2,.7),at=k=>paisleyPts(x,y,sz*.45*k,turn,flip);
      ink(c,at(1),col[0],I,.9);ink(c,at(.76),mixc(col[1],I.g,.3),I,.9);line(c,at(.87),I.l,3,.9,true);flower(c,x,y+sz*.05,sz*.22,I);}}}
  const sit=coin(.4),bh=rnd(40,80),y=R.y+R.h-bh,s=sit?rnd(4,4.5):constrain((y-R.y)*rnd(.98,1.12)/260,3.1,3.7);
  const x=any([R.x+170*s,R.x+R.w/2,R.x+R.w-170*s]),dir=x<R.x+R.w/2?1:-1;
  band(c,R.x,y+3,R.w,bh+20,I);
  return [woman(any(sit?SIT:LOW),x+rnd(-40,40),y,s,dir)];
});}

// ---------- 5 river ----------
function river(c,R,I){return frame(c,R,()=>{
  let mode,W,pts,out=[];
  const near=(x,y)=>{let d=1e9;for(const p of pts)d=min(d,dist(x,y,p[0],p[1]));return d;};
  for(let tries=0;tries<8&&out.length<3;tries++){
    mode=any(['down','across','s']);out=[];
    const ph=rnd(0,TAU),a=rnd(.05,.13),turns=rnd(.7,1.6),at=rnd(.32,.68),flip=coin();
    W=mode==='down'?R.w*rnd(.22,.3):R.h*rnd(.22,.32);
    pts=listOf(61,i=>{const t=i/60*1.2-.1;
      if(mode==='down')return [R.x+R.w*(at+sin(t*turns*TAU+ph)*a),R.y+R.h*t];
      if(mode==='across')return [R.x+R.w*t,R.y+R.h*(.56+(at-.5)*.3+sin(t*turns*TAU+ph)*a)];
      const u=flip?1-t:t;return [R.x+R.w*u,R.y+R.h*(.5+.3*Math.tanh((t-.5)*5)+sin(t*TAU+ph)*.04)];});
    const cand=listOf(700,()=>[rnd(R.x,R.x+R.w),rnd(R.y+R.h*.3,R.y+R.h-8)]).map(p=>[...p,near(p[0],p[1])+rnd(0,120)]).sort((p,q)=>p[2]-q[2]);
    const want=int(3,7);
    for(const [x,y] of cand){if(out.length>=want)break;
      const job=any(['water','wash','child','wood']),s=constrain(lerp(.7,1.5,(y-R.y)/R.h),.75,1.5);
      let dir=coin()?1:-1;if(mode==='down')dir=pts.reduce((b,p)=>abs(p[1]-y)<abs(b[1]-y)?p:b)[0]>x?1:-1;
      const w=woman(job,x,y,s,dir),b=box(w);
      if(!inside(b,R)||out.some(o=>hits(box(o),b)))continue;
      if([[x,y],[x-90*s,y],[x+90*s,y],[x,y-90*s]].some(([u,v])=>near(u,v)<W/2+8))continue;
      out.push(w);}
  }
  const off=d=>pts.map(p=>mode==='down'?[p[0]-d,p[1]]:[p[0],p[1]+d]);
  const k1=int(0,4);
  mesh(c,R,I,{kind:k1});
  const far=mode==='down'?[[R.x+R.w+99,R.y-99],[R.x+R.w+99,R.y+R.h+99]]:[[pts[60][0]+99,R.y+R.h+199],[pts[0][0]-99,R.y+R.h+199]];
  mesh(c,mode==='down'?pts.concat(far.reverse()):pts.slice().sort((p,q)=>p[0]-q[0]).concat([[R.x+R.w+199,R.y+R.h+199],[R.x-199,R.y+R.h+199]]),I,{kind:(k1+int(1,4))%5});
  const mossy=parseInt(I.g.slice(3,5),16)>parseInt(I.g.slice(1,3),16),water=mossy?mixc(P('cream'),P('moss'),.3):mixc(P('moss'),P('cream'),rnd(.12,.4));
  ink(c,off(W/2).concat(off(-W/2).reverse()),water,I,1);
  for(let d=-W/2+20;d<W/2-14;d+=rnd(18,34))line(c,off(d).map((p,i)=>[p[0]+sin(i*.9+d)*4,p[1]+cos(i*.7+d)*4]),coin(.7)?I.l:I.d,rnd(2,5),.6);
  const spot=m=>{const i=int(5,55),d=rnd(-1,1)*(W/2-m),p=off(d)[i],q=off(d)[i+1];return [p[0],p[1],atan2(q[1]-p[1],q[0]-p[0])];};
  const fishCol=any(inks(I));
  for(let i=int(4,8);i>0;i--){const [x,y,g]=spot(40),a=g+(coin()?0:PI);
    ink(c,petal(x,y,a,62,27,2),fishCol,I,.95);ink(c,petal(x,y,a+PI,22,24,0),fishCol,I,.95);
    dot(c,x+cos(a)*47,y+sin(a)*47,3,I.l);line(c,[[x+cos(a)*30-sin(a)*9,y+sin(a)*30+cos(a)*9],[x+cos(a)*30+sin(a)*9,y+sin(a)*30-cos(a)*9]],I.l,2);}
  const pad=any(inks(I));
  for(let i=int(2,5);i>0;i--){const [x,y]=spot(60),r=rnd(30,55),g=rnd(0,TAU);
    ink(c,listOf(30,j=>{const a=g+.25+j/29*(TAU-.5);return [x+cos(a)*r,y+sin(a)*r*.75];}).concat([[x,y]]),pad,I,.93);
    for(let j=1;j<8;j++){const a=g+j*.78;line(c,[[x,y],[x+cos(a)*r*.75,y+sin(a)*r*.55]],I.l,2,.7);}
    if(coin(.3))flower(c,x+r*.6,y-r*.4,r*.6,I);}
  for(const d of [W/2,-W/2]){const e=off(d),g=any(inks(I));line(c,e,I.l,8,.9);
    for(let i=2;i<59;i+=int(2,4)){const [x,y]=e[i];
      if(coin(.55)){for(let k=-2;k<=2;k++)leaf(c,x+k*6,y+8,-PI/2+k*.22,rnd(35,75),11,g,I,0);}
      else {for(let k=int(1,3);k>0;k--)ink(c,oval(x+rnd(-24,24),y+rnd(-8,8),rnd(10,22),rnd(7,14)),mixc(I.d,I.g,rnd(.35,.6)),I,.95);}}}
  return out;
});}

// ---------- 6 village street ----------
function street(c,R,I){return frame(c,R,()=>{
  const sh=rnd(130,210),gy=R.y+R.h-sh,n=int(3,7),wt=listOf(n,()=>rnd(.5,1.7)),sum=wt.reduce((a,b)=>a+b),wall=gy-R.y;
  mesh(c,R,I,{kind:any([1,2]),sz:rnd(50,70),base:mixc(I.l,I.g,.5)});
  let x=R.x;const houses=wt.map(t=>{const w=R.w*t/sum,h=wall*rnd(.55,.9);const o={x,w,h,y:gy-h,door:0,dx:0};x+=w;return o;});
  const kinds=shuffle([0,1,2,3,4]),tints=shuffle(inks(I));
  houses.forEach((o,i)=>{
    const front=rect(o.x+3,o.y,o.w-6,o.h);
    if(coin(.25)){tileFill(c,front,I,1);fillPts(c,front,I.g,.2);}else mesh(c,front,I,{kind:kinds[i%5],base:mixc(tints[i%3],I.g,rnd(.6,.82))});
    line(c,front,I.d,3,.5,true);
    const roof=mixc(any([I.a,I.b,I.c]),I.d,.15);
    if(coin()){ink(c,rect(o.x-4,o.y-22,o.w+8,24),roof,I,.93);for(let u=o.x+16;u<o.x+o.w;u+=26)dot(c,u,o.y-10,5,I.l);}
    else{const rh=min(rnd(55,110),o.y-R.y);
      clipTo(c,[[o.x-8,o.y+12],[o.x+o.w*.12,o.y-rh],[o.x+o.w*.88,o.y-rh],[o.x+o.w+8,o.y+12]],()=>{
        for(let v=o.y+12,j=0;v>o.y-rh-20;v-=22,j++){for(let u=o.x-20+(j%2)*13;u<o.x+o.w+30;u+=26)ink(c,petal(u,v-30,PI/2,32,27,1),roof,I,.93);}});}
  });
  // women first; each house then gets a door beside them, never behind them
  const out=[],want=int(3,8);
  for(let s=rnd(1,1.5);out.length<3&&s>.6;s*=.88){out.length=0;
    for(let k=0;k<400&&out.length<want;k++){
      const sit=coin(.4),job=any(sit?['grind','cook','sew']:['sweep','hang','child']),sc=max(.8,s*rnd(.92,1.05));
      const w=woman(job,rnd(R.x+160*sc,R.x+R.w-160*sc),gy+rnd(8,sh*.55),sc,coin()?1:-1),b=box(w);
      if(inside(b,R)&&!out.some(o=>hits(box(o),b)))out.push(w);
    }
  }
  for(const o of houses){const d=min(rnd(85,125),o.w*.4),dh=min(o.h*.66,rnd(200,290));
    const free=[.08,.92,.3,.7,.5].map(k=>o.x+12+(o.w-24-d)*k).filter(dx=>!out.some(w=>{const b=box(w);return hits([b[0]+70*w.s,b[1],b[2]-70*w.s,b[3]],[dx-12,gy-dh,dx+d+12,gy+200],0);}));
    if(o.w>190&&free.length){o.door=d;o.dh=dh;o.dx=coin(.7)?free[0]:any(free);}}
  const busy=b=>out.some(w=>hits(box(w),b,6));
  for(const o of houses){
    const col=any(inks(I));
    if(o.door){const dh=o.dh,y=gy-dh,d=o.door;
      ink(c,rect(o.dx-9,y-10,d+18,dh+10),I.l,I,.95);ink(c,rect(o.dx,y,d,dh),mixc(col,I.d,.3),I,.95);
      line(c,[[o.dx+d/2,y+4],[o.dx+d/2,gy-4]],I.d,3,.7);for(const k of [-.14,.14])dot(c,o.dx+d*(.5+k),y+dh*.55,5,I.l);
      for(let j=0;j<2;j++)ink(c,rect(o.dx-16-j*14,gy+j*13,d+32+j*28,13),mixc(I.d,I.g,.55),I,.95);}
    const ww=rnd(42,64),wh=ww*rnd(1,1.4),wy=o.y+rnd(30,70);
    for(let u=o.x+25;u<o.x+o.w-ww-25;u+=ww*rnd(2.6,3.8)){
      if(busy([u-ww/2,wy,u+ww*1.5,wy+wh])||(o.door&&u+ww*1.5>o.dx&&u-ww/2<o.dx+o.door&&wy+wh>gy-o.dh-12))continue;
      ink(c,rect(u,wy,ww,wh),I.d,I,.85);
      for(const k of [-1,1]){const sx=k<0?u-ww*.45:u+ww;ink(c,rect(sx,wy,ww*.45,wh),col,I,.95);for(let v=wy+9;v<wy+wh-4;v+=11)line(c,[[sx+4,v],[sx+ww*.45-4,v]],I.l,2,.7);}
      line(c,[[u+ww/2,wy],[u+ww/2,wy+wh]],I.l,3,.8);}
  }
  for(let y=gy+26,j=0;y<R.y+R.h;j++){const h=rnd(12,46);ink(c,rect(R.x-4,y,R.w+8,h),mixc(inks(I)[j%3],I.g,rnd(.2,.55)),I,.9,false);line(c,[[R.x,y],[R.x+R.w,y]],I.l,3,.8);y+=h;}
  line(c,[[R.x,gy+2],[R.x+R.w,gy+2]],I.d,4,.6);
  for(let i=int(2,5);i>0;i--){const x=rnd(R.x+40,R.x+R.w-40),r=rnd(24,40),y=gy+rnd(10,40);if(busy([x-r,y-r*3,x+r,y]))continue;
    const clay=mixc(P('brick'),I.g,.12);ink(c,oval(x,y-r,r),clay,I,.95);ink(c,oval(x,y-r*2.05,r*.55,r*.2),clay,I,.95);
    line(c,[[x-r*.85,y-r*1.3],[x,y-r*1.15],[x+r*.85,y-r*1.3]],I.l,3,.85);}
  return out;
});}

// ---------- 7 terraced fields ----------
function waves(c,R,I){return frame(c,R,()=>{
  const sgn=coin()?1:-1,mx=R.x+R.w/2,my=R.y+R.h/2,amp=rnd(12,45),f=rnd(.006,.014),ph=rnd(0,TAU);
  const wv=u=>sin(u*f+ph)*amp,dir=sgn>0?-1:1;
  let th,wide,out;
  for(let tries=0;tries<40;tries++){
    th=sgn*rnd(.14,tries<15?.55:.25);out=[];wide=[];
    const k=tries<30?int(1,3):1,s=max(.75,rnd(.8,k===1?1.4:k===2?.95:.75)),W=290*s,C=cos(th),S=sin(th),slot=R.h*.96/k;
    for(let i=0;i<k;i++){const vb=-R.h*.48+slot*i+min(slot,max(W,slot*rnd(.75,1)));wide.push([vb-W,vb]);}
    for(const [,vb] of wide){
      const spots=[],job=any(['field','water','wood']);
      for(let u=-1300;u<1300;u+=8){const v=vb+wv(u)-6,x=mx+u*C-v*S,y=my+u*S+v*C;
        if(inside(box(woman(job,x,y,s,dir)),R))spots.push([x,y,u]);}
      const fit=[];for(const p of spots)if(!fit.length||p[2]-fit[fit.length-1][2]>=320*s)fit.push(p);
      const num=min(fit.length,8-out.length,k===1?int(3,6):int(1,3)),st=fit.length/num,o=rnd(0,.9);
      for(let j=0;j<num;j++){const p=fit[floor((j+o)*st)],w=woman(job,p[0],p[1],s,dir,(th+Math.atan(cos(p[2]*f+ph)*amp*f))/3);
        if(!out.some(q=>hits(box(q),box(w),0)))out.push(w);}
    }
    if(out.length>=3)break;
  }
  const C=cos(th),S=sin(th),Q=(u,v)=>{const q=v+wv(u);return [mx+u*C-q*S,my+u*S+q*C];};
  const edge=v=>listOf(105,i=>Q(-1300+i*25,v)),strip=(a,b)=>edge(a).concat(edge(b).reverse());
  const V=R.w/2*abs(S)+R.h/2*C+60,list=[];
  const fillGap=(a,b)=>{while(a<b-1){let d=coin(.3)?rnd(18,40):rnd(45,190);if(b-a-d<20)d=b-a;list.push([a,a+d]);a+=d;}};
  let at=-V;for(const [a,b] of wide){if(a>at)fillGap(at,a);at=max(at,b);}fillGap(at,V);
  const col=shuffle(inks(I));let t=int(0,3);
  const along=(v,step,fn,m)=>{for(let u=-1300;u<1300;u+=step){const p=Q(u,v);if(p[0]>R.x-m&&p[0]<R.x+R.w+m&&p[1]>R.y-m&&p[1]<R.y+R.h+m)fn(p);}};
  for(const [a,b] of list){const d=b-a,cl=any(col);
    ink(c,strip(a,b),mixc(cl,I.g,coin()?0:.35),I,.88);
    if(d<45){line(c,edge((a+b)/2),I.l,d*.2,.85);continue;}
    t=(t+1)%4;
    if(t===0)tileFill(c,strip(a+7,b-7),I,.92);
    else if(t===1){for(let v=a+12;v<b-6;v+=rnd(13,24))line(c,edge(v),coin()?I.l:I.d,rnd(2,7),.7);}
    else if(t===2){const m=int(1,4),r=min(d*.34,42);along((a+b)/2,r*2.7,p=>motif(c,m,p[0],p[1],r,I,th),r);}
    else{const h=min(d*.7,60),g=mixc(col[0],I.d,.2);fillPts(c,strip(a+4,b-4),I.g,.6);
      along(b-8,34,p=>{for(const k of [-1,0,1])leaf(c,p[0],p[1],-PI/2+k*.5,h*(k?.7:1),h*.2,g,I,0);},h);}
  }
  for(const [a,b] of wide){
    mesh(c,strip(a,b),I);
    line(c,edge(b),I.d,6,.7);line(c,edge(b+18),col[2],7,.8);line(c,edge(a),col[1],9,.85);
  }
  return out;
});}

// ---------- 8 field of great flowers ----------
function garden(c,R,I){return frame(c,R,()=>{
  const n=min(int(2,5),floor((R.w-20)/(330*.9))),slot=(R.w-20)/n;
  const women=listOf(n,i=>{
    const sit=coin(.3),s=max(.9,min(rnd(.9,2),slot/330,(R.h-60)/375)),job=any(sit?SIT:STAND);
    const x=R.x+10+slot*(i+.5)+rnd(-1,1)*max(0,slot/2-162*s);
    const y=rnd(max(R.y+375*s,R.y+R.h*.72),R.y+R.h-30);
    return woman(job,x,y,s,x<R.x+R.w/2?1:-1);});
  mesh(c,R,I,{sz:rnd(55,85)});
  // one bloom per cell of a loose grid, so the field is full
  const nx=int(3,4),ny=2,fl=[];
  for(let j=0;j<ny;j++){for(let i=0;i<nx;i++){if(nx*ny>6&&coin(.12))continue;
    fl.push({x:R.x+R.w*(i+.5+rnd(-.25,.25)+(j?.2:-.2))/nx,y:R.y+R.h*(j?rnd(.6,.82):rnd(.12,.34)),r:constrain(R.w/nx*rnd(.36,.6),130,350)});}}
  fl.sort((a,b)=>a.r-b.r).reverse();
  const green=mixc(any(inks(I)),I.g,.1);
  for(const q of fl){
    const side=coin(.3)?(q.x<R.x+R.w/2?R.x-60:R.x+R.w+60):null;
    const from=side===null?[q.x+rnd(-260,260),R.y+R.h+60]:[side,q.y+rnd(150,420)];
    const st=bez(from,[lerp(from[0],q.x,.1)+rnd(-120,120),lerp(from[1],q.y,.6)],[q.x+rnd(-220,220),q.y+rnd(120,300)],[q.x,q.y],30);
    limb(c,st,rnd(26,44),16,green,I);
    for(let i=4;i<26;i+=4){const a=atan2(st[i+1][1]-st[i][1],st[i+1][0]-st[i][0]);leaf(c,st[i][0],st[i][1],a+(i%8?1:-1)*rnd(.7,1.1),rnd(110,210),rnd(50,85),green,I,any([2,3]));}
  }
  for(const q of fl)flower(c,q.x,q.y,q.r,I,coin(.25));
  // one soft hill line under all the women
  const mid=women.map(w=>[(box(w)[0]+box(w)[2])/2,w.y]).sort((p,q)=>p[0]-q[0]),at=x=>{const i=mid.findIndex(p=>p[0]>x);if(i===0)return mid[0][1];if(i<0)return mid[mid.length-1][1];
    const [p,q]=[mid[i-1],mid[i]],k=constrain(((x-p[0])/(q[0]-p[0])-.3)/.4,0,1);return lerp(p[1],q[1],k*k*(3-2*k));};
  const hill=d=>listOf(80,i=>{const x=R.x-20+(R.w+40)*i/79;return [x,at(x)+d];});
  mesh(c,hill(0).concat([[R.x+R.w+20,R.y+R.h+40],[R.x-20,R.y+R.h+40]]),I);line(c,hill(0),I.d,3,.55);line(c,hill(9),I.l,4,.85);line(c,hill(20),I.d,1.5,.4);
  return women;
});}

return {rows,ring,tree,giant,river,street,waves,garden};
})();

// Mandana: white chalk painting on a mud wall, planned in bands and panels, and the floor drawing in front of it.
const Walls=(()=>{
const WHITE='#F3EBDD';
let lines,dots,solids;   // everything is collected first and painted in a few canvas calls
let strokes;             // the same marks in the order a hand would paint them

// ---------- the brush ----------
const reset=()=>{ lines=new Map();dots=[];solids=[];strokes=[]; };
const jog=(x,y)=>[x+(noise(x*.045,y*.045)-.5)*1.7,y+(noise(y*.045+31,x*.045)-.5)*1.7];
function line(p,w=3.2,shut=false) {
  const q=shut ? p.concat([p[0]]) : p,o=[jog(q[0][0],q[0][1])];
  times(q.length-1,i=>{ const a=q[i],b=q[i+1],n=max(1,ceil(dist(a[0],a[1],b[0],b[1])/11));times(n,j=>{ const t=(j+1)/n;o.push(jog(lerp(a[0],b[0],t),lerp(a[1],b[1],t)));});});
  const k=round(constrain(w*random(.94,1.07),2.6,4.5)*5)/5;
  if (!lines.has(k)) lines.set(k,[]);
  lines.get(k).push(o);
  strokes.push({ p:o,w:k });
}
const seg=(ax,ay,bx,by,w)=>line([[ax,ay],[bx,by]],w);
const dot=(x,y,r=2.8)=>{ dots.push([x,y,r]);strokes.push({ p:[[x,y],[x+1,y]],w:2*r });};
// one broad stroke through the middle of a solid, along its longer side
function middle(p) {
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),l=min(...xs),r=max(...xs),t=min(...ys),b=max(...ys),w=min(r-l,b-t),x=(l+r)/2,y=(t+b)/2,i=max(0,(r-l-w)/2),j=max(0,(b-t-w)/2);
  strokes.push({ p:[[x-i-.5,y-j],[x+i+.5,y+j]],w });
}
const fill=p=>{ solids.push(p);line(p,2.6,true);middle(p);};
const solid=p=>{ solids.push(p);strokes.push({ p:p.concat([p[0]]),w:2.6 });middle(p);};
const arc=(x,y,r,a0,a1,ry=r)=>{ const n=max(5,ceil(abs(a1-a0)*max(r,ry)/8));return listOf(n+1,i=>{ const t=a0+(a1-a0)*i/n;return [x+cos(t)*r,y+sin(t)*ry];});};
const ring=(x,y,r,w,ry=r)=>line(arc(x,y,r,0,TWO_PI,ry),w);
const disc=(x,y,r,ry=r)=>solid(arc(x,y,r,0,TWO_PI,ry));
const bez=(a,b,c,d,n=18)=>listOf(n+1,i=>{ const t=i/n,u=1-t;return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]);});
const dotRow=(p,gap,r)=>{ let left=0;times(p.length-1,i=>{ const a=p[i],b=p[i+1],l=dist(a[0],a[1],b[0],b[1]);listOf(max(0,ceil((l-left)/gap)),j=>(left+j*gap)/l).forEach(t=>dot(lerp(a[0],b[0],t),lerp(a[1],b[1],t),r));left=(left-l)%gap;if (left < 0) left+=gap;});};
// evenly spaced parallel ribs ending exactly on a convex outline
function hatch(p,ang,gap,w=2.6) {
  const nx=-sin(ang),ny=cos(ang),v=p.map(q=>q[0]*nx+q[1]*ny),lo=min(...v),n=floor((max(...v)-lo)/gap);
  times(n,i=>{ const at=lo+((max(...v)-lo)-(n-1)*gap)/2+i*gap,hit=[];
    p.forEach((a,j)=>{ const k=(j+1)%p.length,da=v[j]-at,db=v[k]-at;if (da*db < 0) { const t=da/(da-db);hit.push([lerp(a[0],p[k][0],t),lerp(a[1],p[k][1],t)]);} });
    if (hit.length > 1) line([hit[0],hit[1]],w);
  });
}
function paint(c,alpha) {
  c.strokeStyle=c.fillStyle=WHITE;c.lineCap='round';c.lineJoin='round';
  lines.forEach((set,w)=>{ c.lineWidth=w;c.globalAlpha=alpha*random(.93,1);c.beginPath();set.forEach(p=>p.forEach((q,i)=>i ? c.lineTo(q[0],q[1]) : c.moveTo(q[0],q[1])));c.stroke();});
  c.globalAlpha=alpha*.96;
  c.beginPath();solids.forEach(p=>{ p.forEach((q,i)=>i ? c.lineTo(q[0],q[1]) : c.moveTo(q[0],q[1]));c.closePath();});c.fill();
  c.beginPath();dots.forEach(([x,y,r])=>{ c.moveTo(x+r,y);c.arc(x,y,r,0,TWO_PI);});c.fill();
}

const within=(x0,x1)=>strokes.filter(s=>s.p.some(([x])=>x >= x0 && x <= x1));

// ---------- borders ----------
const KINDS=['ribs','ribs','diamond','wave','petal'];
function rope(ax,ay,bx,by,kind=pick(KINDS),g=random(15,23)) {
  const L=dist(ax,ay,bx,by),ux=(bx-ax)/L,uy=(by-ay)/L,at=(u,v)=>[ax+ux*u-uy*v,ay+uy*u+ux*v],h=g/2;
  [-h,h].forEach(v=>line([at(0,v),at(L,v)],3.5));
  const step=kind === 'ribs' ? 9.5 : kind === 'diamond' ? g*1.5 : kind === 'wave' ? g*1.9 : g*.95,n=max(1,round(L/step)),d=L/n;
  times(n,i=>{ const u=i*d;
    if (kind === 'ribs') { const s=min(g*.55,d*n-u);line([at(u,h),at(u+s,-h)],2.8); }
    else if (kind === 'diamond') { line([at(u+d*.12,0),at(u+d*.5,-h),at(u+d*.88,0),at(u+d*.5,h)],2.8,true);dot(...at(u+d*.5,0),2.6);dot(...at(u,0),2.6); }
    else if (kind === 'wave') { line(listOf(13,j=>at(u+d*j/12,sin(j/12*TWO_PI)*(h-4))),3);dot(...at(u+d*.25,-h*.45),2.3);dot(...at(u+d*.75,h*.45),2.3); }
    else { const a=[u+d*.2,h*.7],b=[u+d*.8,-h*.7];line(bez(at(...a),at(u+d*.1,-h*.2),at(u+d*.4,-h*.7),at(...b),8).concat(bez(at(...b),at(u+d*.9,h*.2),at(u+d*.6,h*.7),at(...a),8)),2.6); }
  });
}
const band=(x0,x1,y,kind,g)=>rope(x0+2,y,x1-2,y,kind,g);
// triangles standing on (dir -1) or hanging from (dir 1) the line y
function triangles(x0,x1,y,ht,dir=-1,style=pick(['chevron','ribs'])) {
  const n=max(1,floor((x1-x0)/(ht*.78))),d=(x1-x0)/n,three=random() < .4;
  seg(x0,y,x1,y,3.2);
  times(n,i=>{ const a=x0+i*d,m=a+d/2,tip=y+dir*ht,p=[[a+1,y],[m,tip],[a+d-1,y]];
    line(p,3.4);
    if (style === 'chevron') [.68,.38].forEach(k=>line(p.map(q=>[m+(q[0]-m)*k,y+(q[1]-y)*k]),2.6));
    else hatch(p,PI/2,7.5);
    dot(m,tip+dir*7,3);
    if (three) [-1,1].forEach(s=>dot(m+s*7,tip+dir*2,2.2));
  });
}

// ---------- leaves, rosettes, vines, trees ----------
function leaf(x,y,ang,len,wid=len*.5,beads=false) {
  const C=cos(ang),S=sin(ang),at=(t,v)=>[x+C*t*len-S*v,y+S*t*len+C*v],half=t=>wid/2*pow(max(0,sin(PI*pow(constrain(t,0,1),.8))),.85);
  const edge=(s,k)=>listOf(21,i=>at(i/20,s*half(i/20)*k)),big=len >= 58 && wid >= 30,inner=big ? max(.74,1-12/wid) : 1;
  [-1,1].forEach(s=>{ line(edge(s,1),3.6);if (big) line(edge(s,inner),2.6);});
  seg(...at(0,0),...at(.9,0),len > 120 ? 4 : 3);
  const gap=len > 120 ? 13 : len > 58 ? 10 : 7.5,d=min(.24,wid*.42/len),n=max(2,floor(len*(.84-d*.6)/gap));
  times(n,i=>{ const t=.08+i*gap/len,e=min(.95,t+d);if (t > .82) return;
    [-1,1].forEach(s=>line(bez(at(t,0),at(t+d*.35,s*half(e)*inner*.25),at(t+d*.7,s*half(e)*inner*.7),at(e,s*half(e)*inner),7),2.6));});
  if (beads) [-1,1].forEach(s=>dotRow(listOf(17,i=>{ const t=.08+i*.055;return at(t,s*(half(t)+10));}),13,2.6));
}
const bud=(x,y,a,l)=>{ leaf(x,y,a,l,l*.55);dot(x+cos(a)*(l+7),y+sin(a)*(l+7),3); };
// a0..a1 is the part of the circle that is painted
function rosette(x,y,R,a0=0,a1=TWO_PI) {
  const span=a1-a0,whole=span > 6,A=r=>arc(x,y,r,a0,a1),P=(r,a)=>[x+cos(a)*r,y+sin(a)*r];
  const sc=max(3,round(span*R/(R*.13+13))),sd=span/sc;
  times(sc,i=>{ const m=a0+(i+.5)*sd;line(bez(P(R*.9,a0+i*sd),P(R*1.03,a0+i*sd+sd*.1),P(R*1.03,a0+(i+1)*sd-sd*.1),P(R*.9,a0+(i+1)*sd),9),3.2);dot(...P(R*.945,m),2.6);});
  const o=R*.9,i2=o-constrain(R*.08,9,17);
  line(A(o),3.6);line(A(i2),3.4);
  const rn=round(span*o/10);
  times(rn,i=>{ const a=a0+i*span/rn;seg(...P(i2,a),...P(o,min(a1,a+7/o)),2.6);});
  dotRow(A(i2-9),12,2.7);
  const want=R > 150 ? floor(random(11,14)) : floor(random(9,12)),n=whole ? want : span > 2 ? (R > 120 ? 7 : 5) : 3;
  const from=R*.29,len=i2-17-from,wid=min(len*.66,(from+len*.55)*span/n*.9);
  times(n,i=>{ const a=a0+(i+.5)*span/n;leaf(...P(from,a),a,len,wid);});
  times(whole ? n : n-1,i=>{ const a=a0+(i+1)*span/n;[.66,.73,.79].forEach((k,j)=>dot(...P(R*k,a),2.2+j*.5));});
  line(A(R*.27),3.6);line(A(R*.2),2.8);
  dotRow(A(R*.235),9,2.2);
  const rays=max(5,round(span*R*.2/13));
  times(rays+(whole ? 0 : 1),i=>{ const a=a0+i*span/rays;seg(...P(R*.085,a),...P(R*.2,a),2.8);});
  line(A(R*.085),3.2);disc(x,y,min(7,R*.04));
  if (!whole && span > 2) seg(...P(R*.99,a0),...P(R*.99,a1),3.4);
}
// an S stem with alternate leaves and buds, or pairs of broad leaves
function slim(z0,z1,top,bot) {
  const w=z1-z0,m=(z0+z1)/2,H=bot-top;
  if (w > 165 && random() < .5) {
    const l=min(w*.56,170),n=max(2,floor((H-l)/(l*.7))),d=(H-l*1.05)/n;
    seg(m,bot,m,top+l*.9,4);
    times(n,i=>{ const y=bot-8-i*d;[-1,1].forEach(s=>leaf(m,y,-PI/2+s*.82,l*.82,l*.42));dot(m,y-l*.66,3.4);dot(m,y-l*.66-10,2.6);});
    leaf(m,top+l*.95,-PI/2,l*.9,l*.5);
    return;
  }
  const n=max(2,round(H/(min(w,200)*.5))),d=H/n,amp=min(w*.13,24),l=min(w*.5-amp*.2,105);
  const sx=y=>m+sin((bot-y)/d*PI)*amp;
  line(listOf(61,i=>{ const y=bot-H*i/60;return [sx(y),y];}),4);
  times(n,i=>{ const y=bot-(i+.5)*d,s=i%2 ? -1 : 1,x=sx(y),room=min(l,(s > 0 ? z1-x : x-z0)/.82-6);
    leaf(x,y,s > 0 ? -.62 : PI+.62,room,room*.52);
    bud(x,y,s > 0 ? PI+.7 : -.7,room*.34);
  });
}
function tree(x,base,H,w) {
  const top=base-H+22,hw=w/2;
  [-1,1].forEach(s=>line(bez([x+s*17,base],[x+s*5,base-H*.2],[x+s*7,base-H*.6],[x+s*2,top+34]),3.8));
  times(floor(H*.6/17),i=>{ const y=base-14-i*17,k=7-4*(base-y)/H;line([[x-k,y],[x,y-7],[x+k,y]],2.6);});
  const n=H > 320 ? 5 : 4,l=constrain(min(w*.13,H*.11),24,44);
  times(n,i=>{ const y=base-H*(.26+i*.56/n),reach=(hw-l)*(1-i*.62/n),rise=H*.07;
    [-1,1].forEach(s=>{ const p=bez([x+s*5,y],[x+s*reach*.45,y+4],[x+s*reach*.8,y-rise*.3],[x+s*reach,y-rise],24),m=max(2,floor(reach/(l*.78)));
      line(p,3.4);
      times(m,j=>{ const q=p[floor((j+.6)/(m+.2)*24)];leaf(q[0],q[1],-PI/2+s*.45,l*.95,l*.46);if (j%2 === 0) bud(q[0],q[1],PI/2-s*.7,l*.5);});
      leaf(p[24][0],p[24][1],s > 0 ? -.55 : PI+.55,l,l*.5);
    });
  });
  [-.75,0,.75].forEach(a=>leaf(x,top+36,-PI/2+a,a ? l : l*1.2,l*.55));
  dot(x,top+36,5);
  if (w > 250) [-1,1].forEach(s=>peacock(x+s*w*.31,base,min(54,H*.14),-s));
  [-1,1].forEach(s=>{ [20,11].forEach(r=>line(arc(x+s*36,base,r,PI,TWO_PI),3));dot(x+s*36,base-29,3);});
}

// ---------- Mandana peacocks, flowers and signs, standing on a base line. s = size, d = the way a peacock faces ----------
const shrink=(p,k)=>{ const x=p.reduce((t,q)=>t+q[0],0)/p.length,y=p.reduce((t,q)=>t+q[1],0)/p.length;return p.map(([u,v])=>[x+(u-x)*k,y+(v-y)*k]);};
// a peacock with a hatched body and a tail of long leaves
function peacock(x,base,s,d) {
  const P=(u,v)=>[x+u*s*d,base+v*s],C=(a,b,c,e)=>bez(P(...a),P(...b),P(...c),P(...e)),w=s > 70 ? 3.2 : 2.8;
  const body=C([.36,-.5],[.44,-.18],[.02,-.16],[-.22,-.4]).concat(C([-.22,-.4],[-.14,-.58],[0,-.66],[.15,-.6]));
  const back=C([.15,-.6],[.4,-.72],[.14,-.92],[.33,-1.07]),breast=C([.36,-.5],[.6,-.7],[.34,-.86],[.47,-1.01]);
  [-.16,.12,.4,.68,.96].forEach((a,i)=>{ const l=s*(i%4 ? .92 : .8),t=PI+d*a,[u,v]=P(-.2,-.46);leaf(u,v,d > 0 ? t : t-PI,l,s*.23);dot(u+cos(d > 0 ? t : t-PI)*(l+7),v+sin(t)*(d > 0 ? 1 : -1)*(l+7),2.8);});
  line(body,3.6);line(back,3.4);line(breast,3.4);hatch(shrink(body,.82),PI*.3,8.5);line(shrink(body,.82),2.6,true);
  [4,8,12].forEach(i=>line([back[i],breast[i]],2.6));
  ring(...P(.4,-1.06),s*.08,3);dot(...P(.41,-1.06),2.6);line([P(.47,-1.09),P(.6,-1.02),P(.47,-1.01)],2.8);
  [[.28,-1.23],[.38,-1.27],[.49,-1.24]].forEach(q=>{ line([P(.39,-1.14),P(...q)],2.6);dot(...P(...q),2.4);});
  [0,.18].forEach(u=>{ line([P(u,-.27),P(u+.02,0),P(u+.15,0)],w);line([P(u+.02,0),P(u-.08,0)],w);});
}
// a lotus on its stem with two pairs of leaves; H = its whole height
function lotus(x,base,H) {
  const y=base-H*.62,l=min(H*.36,62);
  seg(x,base,x,y,3.8);
  [[.14,.95],[.36,1.05]].forEach(([k,a],i)=>[-1,1].forEach(e=>leaf(x,base-H*k,-PI/2+e*a,l*(i ? .7 : .85),l*.38)));
  [-1.25,-.64,0,.64,1.25].forEach(a=>leaf(x,y,-PI/2+a,l*(1-abs(a)*.14),l*.44));
  line(arc(x,y,l*.3,0,PI),3);dot(x,y-l-7,3);
  [-1,1].forEach(e=>{ line(arc(x+e*9,base,9,PI,TWO_PI),3);dot(x+e*24,base-5,2.8);});
}
// the hand fan (bijani)
function fan(x,base,s) {
  const y=base-s*.72,R=s*.34;
  ring(x,y,R,3.6);ring(x,y,R*.76,2.8);
  const net=arc(x,y,R*.76,0,TWO_PI).slice(1);hatch(net,PI/4,8.5);hatch(net,PI*3/4,8.5);
  times(14,i=>{ const a=i*TWO_PI/14;if (sin(a) < .9) dot(x+cos(a)*(R+7),y+sin(a)*(R+7),2.6);});
  [-1,1].forEach(e=>seg(x+e*3.5,y+R,x+e*3.5,base,3));
  times(3,i=>seg(x-8,y+R+(base-y-R)*(i+1)/4,x+8,y+R+(base-y-R)*(i+1)/4,2.8));
  dot(x,base,4);
}
// the pair of footprints (paglya)
function paglya(x,base,s) {
  [-1,1].forEach(e=>{ const m=x+e*s*.2,P=(u,v)=>[m+u*s*e,base+v*s];
    const sole=bez(P(0,-.04),P(.15,-.04),P(.04,-.34),P(.14,-.58)).concat(bez(P(.14,-.58),P(.16,-.76),P(-.14,-.76),P(-.12,-.56)),bez(P(-.12,-.56),P(-.08,-.34),P(-.13,-.04),P(0,-.04)));
    line(sole,3.4);line(shrink(sole,.68),2.6,true);hatch(shrink(sole,.68),0,8);
    [[-.11,-.79,4.6],[-.035,-.84,3.6],[.035,-.83,3.2],[.095,-.79,2.8],[.145,-.73,2.6]].forEach(([u,v,r])=>dot(...P(u,v),r));
  });
}
// a square chowk on its corner: nested lines, lattice, a bud at every point
function chowk(x,y,r) {
  const sq=k=>[[x,y-r*k],[x+r*k,y],[x,y+r*k],[x-r*k,y]];
  line(sq(1),3.8,true);line(sq(.84),2.8,true);
  hatch(sq(.66),PI/4,10);hatch(sq(.66),-PI/4,10);line(sq(.66),3.2,true);
  disc(x,y,max(4,r*.09));
  [0,1,2,3].forEach(i=>{ const a=i*PI/2;bud(x+cos(a)*r,y+sin(a)*r,a,r*.24);
    dot(x+cos(a+PI/4)*r*.82,y+sin(a+PI/4)*r*.82,3.2);});
}
// the great chowk: two squares make eight hatched points around a lotus
function medal(x,y,R) {
  const at=(r,a)=>[x+cos(a)*r,y+sin(a)*r],o=R*.9,notch=o*.765,c=notch-6;
  [0,PI/4].forEach(t=>{ [1,.93].forEach((k,i)=>line(listOf(4,j=>at(o*k,t+j*PI/2)),i ? 2.6 : 3.8,true));});
  times(8,i=>{ const a=i*PI/4,m=a+PI/8;
    hatch([at(notch,a-PI/8),at(o*.91,a),at(notch,m)],a+PI/2,8);
    bud(...at(notch+4,m),m,R*.13);dot(...at(o+8,a),3.4);
  });
  ring(x,y,c,3.6);ring(x,y,c-9,2.8);dotRow(arc(x,y,c-18,0,TWO_PI),12,2.4);
  times(8,i=>{ const a=i*PI/4+PI/8;leaf(...at(R*.17,a),a,c-R*.17-24,R*.2);dot(...at(c*.66,a+PI/8),3);});
  ring(x,y,R*.15,3.4);ring(x,y,R*.09,2.6);disc(x,y,max(3,R*.035));
}

// ---------- rows that fill a width with even spacing ----------
function rhythm(z0,z1,units,gap) {
  const got=[];let used=0;
  times(30,i=>{ const u=units[i%units.length];if (used+u.w+got.length*gap <= z1-z0) { got.push(u);used+=u.w;} });
  if (!got.length) return false;
  const free=(z1-z0-used)/got.length;
  let x=z0;
  got.forEach(u=>{ u.f(x+free/2+u.w/2);x+=u.w+free;});
  return true;
}
// a row of motifs on one base line: an animal, a sign, an animal...
// one quiet pattern for the whole row: peacocks face each other around a lotus, or signs take turns
function row(z0,z1,base,s,room) {
  const H=min(room,s*1.45),bird=d=>({ w:s*1.55,f:x=>peacock(x+d*s*.22,base,s,d) }),flower={ w:s*.8,f:x=>lotus(x,base,H) };
  const sign={ w:s*1.15,f:x=>chowk(x,base-s*.62,s*.46) },feet={ w:s*.7,f:x=>paglya(x,base,s*.8) },bijani={ w:s*.8,f:x=>fan(x,base,s) };
  const birds=[bird(1),flower,bird(-1),sign],signs=pick([[sign,flower],[bijani,sign],[feet,sign,flower]]);
  if (z1-z0 < s*5.4 || random() < .3 || !rhythm(z0,z1,birds,s*.22)) rhythm(z0,z1,signs,s*.3) || rhythm(z0,z1,[flower],4);
}

// ---------- five ways to plan the wall ----------
function bands(x0,x1,h,zones) {
  const y1=h*.15,y2=h*.54,kind=pick(KINDS);
  triangles(x0+4,x1-4,y1-12,h*.095);
  band(x0,x1,y1,kind,18);band(x0,x1,y2,kind,20);
  const top=y2+11,R=min(230,h-top-14),s=constrain((y2-y1)*.42,60,100);
  zones.forEach(([a,b])=>{
    seg(a,y2-22,b,y2-22,3);
    if (b-a < 260) { row(a,b,y2-22,min(s,(b-a)*.75),y2-y1-36);slim(a,b,top,h-10);return; }
    row(a,b,y2-22,s,y2-y1-36);
    const r=min(R,(b-a)/2-4),big=min(330,R*1.45);
    const rose={ w:r*2,f:x=>rosette(x,top,r,0,PI) };
    const leaves={ w:big*.62,f:x=>leaf(x-big*.2,top+4,PI*.37,min(big,(h-top-20)/.92),big*.5,random() < .3) };
    rhythm(a,b,b-a > r*2+big*1.3 ? [leaves,rose,{ w:leaves.w,f:x=>leaf(x+big*.2,top+4,PI*.63,min(big,(h-top-20)/.92),big*.5) }] : [rose],14);
  });
}
function great(x0,x1,h,zones) {
  const y1=h*.135,y2=h*.92,kind=pick(KINDS),main=zones.reduce((p,q)=>q[1]-q[0] > p[1]-p[0] ? q : p,zones[0]);
  triangles(x0+4,x1-4,y1-12,h*.085);
  band(x0,x1,y1,kind,18);band(x0,x1,y2,kind,18);
  const top=y1+10,bot=y2-10;
  zones.forEach(z=>{
    const [a,b]=z,w=b-a;
    if (w < 260) return slim(a,b,top,bot);
    if (z !== main) { seg(a,h*.52,b,h*.52,3);row(a,b,h*.52-4,min(95,h*.14),h*.52-top-12);slim2(a,b,h*.54,bot);return; }
    const R=min(230,w/2-6,(bot-top)/2-6),wide=w > R*2+340,L=wide && random() < .5;
    const u0=wide && L ? b-R*2-80 : a,u1=wide ? u0+R*2+80 : b,cx=(u0+u1)/2,cy=(top+bot)/2;
    rosette(cx,cy,R);
    const q=min(120,dist(cx,cy,u0,top)-R-14,(u1-u0)*.3);
    if (q > 50) [[u0,top,0],[u1,top,PI/2],[u1,bot,PI],[u0,bot,PI*1.5]].forEach(([px,py,a0])=>rosette(px,py,q,a0,a0+PI/2));
    if (wide) {
      const r0=L ? a : u1+24,r1=L ? u0-24 : b;
      rope((L ? u0 : u1)+(L ? -12 : 12),top+2,(L ? u0 : u1)+(L ? -12 : 12),bot-2,'diamond',16);
      seg(r0,cy,r1,cy,3);row(r0,r1,cy-4,min(95,h*.14),cy-top-12);
      row(r0,r1,bot-6,min(95,h*.14),bot-cy-16);
    }
  });
}
// a row of hanging leaf pairs under a row
function slim2(a,b,top,bot) {
  const l=min(210,(bot-top)*.95);
  rhythm(a,b,[{ w:l*1.05,f:x=>{ [-1,1].forEach(s=>leaf(x,top+8,PI/2-s*.72,min(l,(bot-top-16)/.76),l*.42));bud(x,top+8,PI/2,l*.3);} }],16);
}
function panels(x0,x1,h,zones) {
  const y1=h*.13,y2=h*.84,kind=pick(KINDS),top=y1+11,bot=y2-11,H=bot-top;
  triangles(x0+4,x1-4,y1-11,h*.08);
  triangles(x0+4,x1-4,y2+11,h*.075,1);
  band(x0,x1,y1,kind,19);band(x0,x1,y2,kind,19);
  const order=shuffle(['tree','leaves','rose']);
  let k=0;
  zones.forEach(([a,b])=>{
    const n=max(1,round((b-a)/340)),pw=(b-a)/n;
    times(n+1,i=>rope(constrain(a+i*pw,a+8,b-8),top,constrain(a+i*pw,a+8,b-8),bot,'ribs',15));
    times(n,i=>{
      const l=a+i*pw+(i ? 12 : 22),r=a+(i+1)*pw-(i < n-1 ? 12 : 22),m=(l+r)/2,w=r-l;
      if (w < 215) return slim(l,r,top+8,bot-6);
      const what=order[k++%3];
      if (what === 'tree') tree(m,bot-8,min(420,H-22),min(w-8,360));
      else if (what === 'leaves') {
        const len=min(330,H*.66,w*1.15);
        leaf(m,bot-H*.22,-PI/2,min(len,H*.72),min(w*.56,len*.55),true);
        [-1,1].forEach(s=>leaf(m,bot-12,-PI/2+s*1,min(len*.62,w*.55),len*.27));
        seg(m,bot,m,bot-H*.22,4);
      } else {
        const R=min(w/2-4,H*.43,200);
        rosette(m,bot-3,R,PI,TWO_PI);
        rosette(m,top+3,min(R,H-R-34),0,PI);
      }
    });
  });
}
function tiers(x0,x1,h,zones) {
  const y1=h*.14,y2=h*.93,n=h >= 570 ? 3 : 2,sh=(y2-y1-14)/n,s=constrain(sh*.56,60,102);
  triangles(x0+4,x1-4,y1,h*.1,-1,'chevron');
  band(x0,x1,y2+4,pick(KINDS),18);
  const bases=listOf(n,i=>y1+sh*(i+1));
  const main=zones.reduce((p,q)=>q[1]-q[0] > p[1]-p[0] ? q : p,zones[0]),R=min(190,(main[1]-main[0])/2-4,(y2-y1)/2-16),ringed=R >= 90;
  const rest=main[1]-main[0]-R*2-24,cx=rest < 220 ? (main[0]+main[1])/2 : random() < .5 ? main[0]+R : main[1]-R,cy=(y1+y2)/2;
  // base lines only where a row stands on them; towards the cloth they run on under it
  const out=x=>x <= x0+16 ? x0+2 : x >= x1-16 ? x1-2 : zones.some(z=>z[0] === x) ? x-80 : zones.some(z=>z[1] === x) ? x+80 : x;
  const storeys=(a,b)=>bases.forEach((y,i)=>{ row(a,b,y-7,min(s,(b-a)*.7),sh-16);if (i < n-1) rope(out(a),y,out(b),y,'ribs',9);});
  zones.forEach(z=>{
    const [a,b]=z;
    if (z !== main || !ringed) return b-a < 260 ? slim(a,b,y1+10,y2-12) : storeys(a,b);
    medal(cx,cy,R);
    const gap=cy-R-y1,f=min(74,gap*.5);
    if (gap > 90) [y1+(gap+f)/2,y2-(gap-f)/2].forEach(y=>rhythm(cx-R,cx+R,[{ w:f,f:x=>fan(x,y,f) }],f*.7));
    const left=cx < (a+b)/2;
    if (rest >= 220) storeys(left ? cx+R+24 : a,left ? b : cx-R-24);
    else if (rest > 40) [[a,cx-R-12],[cx+R+12,b]].forEach(([u,v])=>{ if (v-u >= 110) slim(u,v,y1+10,y2-12);});
  });
}
function leafWall(x0,x1,h,zones) {
  const low=random() < .65,fh=constrain(h*.46,230,310),y1=low ? h-fh-h*.07 : h*.1,y2=y1+fh,kind=pick(KINDS);
  band(x0,x1,y1,kind,21);band(x0,x1,y2,kind,21);
  triangles(x0+4,x1-4,y1-13,h*.085);
  const top=y1+12,H=fh-24;
  zones.forEach(([a,b])=>{
    const R=min(200,H-4,(b-a)/2-4),L=min(300,H*1.25);
    if (b-a < 260) return slim(a,b,top+4,y2-16);
    const rose={ w:R*2,f:x=>rosette(x,top,R,0,PI) };
    const lf={ w:L*.86,f:x=>leaf(x-L*.4,y2-32,-asin(min(.9,(H-52)/L)),L,min(L*.5,H*.55),true) };
    const up={ w:L*.86,f:x=>leaf(x+L*.4,y2-32,PI+asin(min(.9,(H-52)/L)),L,min(L*.5,H*.55),true) };
    rhythm(a,b,[rose,lf,rose,up],18);
  });
  // the calm part of the wall gets one quiet row of small plants
  const y=low ? y1*.55 : h-(h-y2)*.3,s=min(75,(h-y2 > y1 ? h-y2 : y1)*.4);
  zones.forEach(([a,b])=>rhythm(a,b,[{ w:s,f:x=>lotus(x,y,s) },{ w:s,f:x=>paglya(x,y,s) }],s*1.2));
}

function front(c,{ x0,x1,h,keep:[a,b] }) {
  reset();
  const zones=[[x0+16,min(x1-16,a-24)],[max(x0+16,b+24),x1-16]].filter(([u,v])=>v-u >= 64);
  const plan=pick([bands,great,panels,tiers,leafWall]);
  c.save();c.beginPath();c.rect(x0,0,x1-x0,h);c.clip();
  if (zones.length) plan(x0,x1,h,zones);
  else { band(x0,x1,h*.15);band(x0,x1,h*.88);triangles(x0+4,x1-4,h*.15-12,h*.09); }
  paint(c,1);c.restore();
  return within(x0,x1);
}

// ---------- the drawing on the earth, painted flat and then tipped away ----------
function floorArt(c,{ x0,x1,y,h,keep:[a,b] }) {
  reset();
  const sy=random(.27,.32),H=h/sy,cy=H/2,W1=x1-x0;
  const spots=[(x0+a)/2,(a+b)/2,(b+x1)/2].filter((x,i)=>i === 1 || (i ? x1-b : a-x0) > 240);
  const at=(x,r)=>constrain(x,x0+r+8,x1-r-8),kind=pick(['great','row','half','three']);
  const diamonds=(u,v,m,r)=>{ if (v-u < r*2) return;const n=floor((v-u)/(r*2.1)),d=(v-u)/n;
    times(n,i=>{ const x=u+d*(i+.5);[1,.66,.34].forEach(k=>line([[x-r*k,m],[x,m-r*.8*k],[x+r*k,m],[x,m+r*.8*k]],4,true));dot(x,m,7);if (i) { dot(x-d/2,m,8);[-1,1].forEach(s=>leaf(x-d/2,m+s*18,s*PI/2,r*.55,r*.28));} });};
  if (kind === 'great') {
    const R=min(random(170,300),cy-22,W1/2-30),x=at(pick(spots),R+20);
    rosette(x,cy,R);
    ring(x,cy,R+10,4);dotRow(arc(x,cy,R+19,0,TWO_PI),17,4);
    [-1,1].forEach(s=>{ leaf(x+s*(R+34),cy,s > 0 ? 0 : PI,min(220,s > 0 ? x1-x-R-44 : x-x0-R-44),90); });
  } else if (kind === 'row') {
    const r=min(95,H*.24);
    band(x0,x1,H*.1,'ribs',26);diamonds(x0+20,x1-20,H*.45,r);
    dotRow([[x0+16,H*.45+r+26],[x1-16,H*.45+r+26]],26,5);
  } else if (kind === 'half') {
    const R=min(300,H-30,W1*.3),x=at(pick(spots),R+40);
    rosette(x,8,R,0,PI);
    [-1,1].forEach(s=>{ const room=(s > 0 ? x1-x : x-x0)-R-30;if (room > 90) { const l=min(260,room);leaf(x+s*(R+14),30,s > 0 ? .32 : PI-.32,l,l*.46,true);} });
  } else {
    const R=min(cy-24,W1/7.5),m=at(pick(spots),R*3.6),d=R*2.5;
    [-1,0,1].forEach(i=>{ rosette(m+i*d,cy,i ? R*.82 : R);dotRow(arc(m+i*d,cy,(i ? R*.82 : R)+14,0,TWO_PI),16,4);});
    [-1,1].forEach(s=>{ [-1,1].forEach(k=>leaf(m+s*d*.5,cy,k*PI/2,R*.6,R*.26));dot(m+s*d*.5,cy,8);});
  }
  c.save();c.beginPath();c.rect(x0,y,x1-x0,h);c.clip();c.translate(0,y);c.scale(1,sy);
  paint(c,.75);c.restore();
  return within(x0,x1).map(s=>({ p:s.p.map(([u,v])=>[u,y+v*sy]),w:s.w }));
}

// a woman carries the water home: two pots on her head, a full pleated skirt, the edge of her veil in dots
function carrier(x,base,s) {
  const P=(u,v)=>[x+u*s,base+v*s],C=(a,b,c,d)=>bez(P(...a),P(...b),P(...c),P(...d));
  const pot=(v,k)=>{ line(C([-.05*k,v],[-.2*k,v-.04],[-.17*k,v-.2*k],[-.055*k,v-.21*k]).concat(C([.055*k,v-.21*k],[.17*k,v-.2*k],[.2*k,v-.04],[.05*k,v])),3.2,true);line([P(-.085*k,v-.235*k),P(.085*k,v-.235*k)],3.2);line([P(-.13*k,v-.1*k),P(.13*k,v-.1*k)],2.6);dotRow([P(-.09*k,v-.15*k),P(.09*k,v-.15*k)],7,2);};
  pot(-1.33,1);pot(-1.565,.78);
  ring(...P(0,-1.2),s*.088,3,s*.11);dot(...P(0,-1.24),2.4);
  line(C([-.075,-1.27],[-.24,-1.16],[-.2,-.92],[-.27,-.6]),3.2);line(C([.075,-1.27],[.17,-1.18],[.13,-1.06],[.17,-.98]),3.2);   // the veil
  line(C([-.17,-1.0],[-.12,-.86],[-.13,-.8],[-.1,-.7]),3);line(C([.17,-.98],[.12,-.86],[.12,-.8],[.1,-.7]),3);hatch([P(-.15,-.98),P(.15,-.98),P(.1,-.72),P(-.1,-.72)],PI/4,8);
  line(C([.17,-.98],[.36,-1.0],[.36,-1.2],[.2,-1.4]),3.2);[0,.03].forEach(k=>seg(...P(.29+k*.6,-1.17-k),...P(.345+k*.3,-1.13-k),2.6));   // one arm holds the pots, the other hangs
  line(C([-.16,-.96],[-.36,-.86],[-.34,-.72],[-.25,-.62]),3.2);dot(...P(-.24,-.6),3);
  const hem=C([-.44,-.12],[-.2,-.03],[.2,-.03],[.44,-.12]),skirt=C([-.1,-.7],[-.18,-.5],[-.36,-.3],[-.44,-.12]);
  line(skirt,3.4);line(skirt.map(([u,v])=>[2*x-u,v]),3.4);line(hem,3.6);seg(...P(-.1,-.7),...P(.1,-.7),3.2);
  const up=k=>hem.map(([u,v])=>[x+(u-x)*(1-k*.75),v-k*s*.58]);line(up(.16),2.8);dotRow(hem.map(([u,v])=>[x+(u-x)*.9,v-s*.052]),9,2.2);
  times(9,i=>{ const u=-.4+i*.1;line(bez(P(u*.94,-.2+abs(u)*-.06),P(u*.72,-.38),P(u*.36,-.54),P(u*.24,-.69),9),2.6);});
  [-1,1].forEach(e=>{ line([P(e*.11,-.055),P(e*.11,0),P(e*.2,0)],3);});
}
// single motifs for the chalk on the page (tools.js): their strokes in the order a hand draws them, with the size of each
const motifs=()=>[()=>peacock(0,0,96,1),()=>medal(0,0,84),()=>carrier(0,0,104),()=>lotus(0,0,168),()=>paglya(0,0,118),()=>fan(0,0,150),()=>chowk(0,0,62),()=>peacock(0,0,96,-1)].map(f=>{
  reset();f();
  const all=strokes.flatMap(s=>s.p),x=min(...all.map(q=>q[0])),y=min(...all.map(q=>q[1]));
  return { strokes,x,y,w:max(...all.map(q=>q[0]))-x,h:max(...all.map(q=>q[1]))-y };
});
return { front,floor:floorArt,motifs };
})();

// The place: pale land, an old village wall and the ground before it, as a loose watercolour drawing
const Place=(()=>{
  const mix=(a,b,t)=>mixc(P(a),P(b),t);
  const pale=(col,t)=>mixc(col,P('cream'),t);
  const paint=(c,pts,col,a)=>{ c.fillStyle=rgba(col,a);path(c,pts);c.fill();};
  // a loose round shape
  const lump=(x,y,rx,ry,j=.25,n=11)=>listOf(n,i=>{ const t=i/n*2*PI,r=1+random(-j,j);return [x+cos(t)*rx*r,y+sin(t)*ry*r];});
  const blot=(c,x,y,rx,ry,col,a)=>paint(c,lump(x,y,rx,ry),col,a);
  // a brush line through points
  function stroke(c,pts,col,a,lw) {
    c.strokeStyle=rgba(col,a);c.lineWidth=lw;c.lineCap='round';c.beginPath();
    pts.forEach((p,i)=>i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));c.stroke();
  }
  // a shaking pencil line with gaps
  function pencil(c,pts) {
    pts.slice(1).forEach((b,i)=>{
      const a=pts[i],n=max(1,ceil(dist(a[0],a[1],b[0],b[1])/22));
      times(n,k=>{
        if (random() < .16) return;
        const at=u=>[lerp(a[0],b[0],u)+random(-1.3,1.3),lerp(a[1],b[1],u)+random(-1.3,1.3)];
        stroke(c,[at(k/n),at((k+random(.8,1.15))/n)],P(pick(['soot','brick'])),random(.35,.6),random(1.2,2));
      });
    });
  }
  // a wash that dried unevenly: a thin darker line along part of its outline
  function drying(g,pts,col,a) {
    const q=deform(densify(pts,110),2,.5),n=q.length,from=floor(random(n));
    wash(g,q,col,a,4,.12);
    stroke(dc(g),listOf(floor(n*random(.25,.55)),i=>q[(from+i) % n]),mixc(col,P('wood'),.45),.3,random(1.2,2.4));
  }
  const visible=w=>[max(0,w.x0),min(W,w.x1)];

  // ---------- the land behind the wall ----------
  function palm(c,x,y,h) {
    const col=pale(mix('wood','clay',.4),.3),lean=random(-.14,.14)*h,top=[x+lean,y-h];
    stroke(c,listOf(7,i=>[x+lean*pow(i/6,2),y-h*i/6]),col,.6,max(3,h*.04));
    times(7,i=>{
      const a=-PI*(i/6*1.2-.1)+random(-.15,.15),l=h*random(.28,.45);
      const at=(u,d)=>[top[0]+cos(a)*l*u,top[1]+sin(a)*l*u*.7+l*.55*u*u+d*l*sin(PI*u)];
      paint(c,listOf(6,k=>at(k/5,-.07)).concat(listOf(6,k=>at(1-k/5,.07))),col,.5);
    });
  }
  // soft lumps of leaves in one far clump
  function trees(g,x,y,r) {
    const col=pale(mix('moss',pick(['wood','brick']),.6),.3);
    times(floor(random(4,8)),()=>drying(g,lump(x+random(-2.4,2.4)*r,y-random(.1,.9)*r,r*random(.6,1.2),r*random(.5,.9),.3,10),col,.07));
  }
  function behind(g,w,between) {
    const c=dc(g),hz=max(120,w.eye-w.thick-random(45,110)),low=w.floorY+40,lines=[[[0,hz],[W,hz]]];
    c.save();
    c.fillStyle=mixc(P('cream'),'#FFFFFF',.45);c.fillRect(0,0,W,H);
    // a few big wet washes, the rest stays bare paper
    const skies=[P('clay'),P('straw'),mix('rose','wood',.5)];
    times(floor(random(2,4)),i=>drying(g,lump((i+random(.1,.9))*W/3,random(-40,hz*.6),random(380,720),random(90,230),.3,14),skies[(i+floor(random(3))) % 3],random(.04,.065)));
    if (between) { between();}
    // one or two pale hills
    const layers=pick([1,2]);
    times(layers,i=>{
      const amp=min(hz*.6,random(50,120))*(1-i*.35),ns=random(999),f=random(.0012,.003);
      const pts=listOf(25,k=>[k*85-60,hz+8-amp*pow(noise(k*85*f+ns),1.6)*1.7]);
      lines.push(pts.slice());
      pts.push([W+60,hz+60],[-60,hz+60]);
      drying(g,pts,pale(pick([mix('wood','moss',.35),mix('clay','rose',.4),mix('brick','rose',.45)]),.45-i*.15),.06);
    });
    // broad bands of land down to the foot of the wall
    const tones=[mix('clay','wood',.35),mix('moss','wood',.6),mix('straw','clay',.5),mix('wood','straw',.4)],first=floor(random(4)),n=pick([3,4]);
    times(n,i=>drying(g,torn(-60,hz+(low-hz)*pow(i/n,1.5),W+60,low,8),pale(tones[(first+i) % 4],.25),.065));
    const scene=random();
    if (scene > .3) times(floor(random(2,4)),()=>trees(g,random(W),hz+random(0,14),random(22,48)));
    if (scene > .82) { const x=random(150,W-300);times(floor(random(1,4)),i=>palm(c,x+i*random(60,130),hz+random(6,24),random(90,max(100,hz*.5))));}
    c.restore();
    return { lines };
  }

  // ---------- the wall ----------
  function shape(w) {
    const L=max(-80,w.x0),R=min(W+80,w.x1),openL=w.x0 > 0,openR=w.x1 < W,rad=random(30,55),ns=random(99);
    const round_=d=>d < rad ? rad-Math.sqrt(max(0,rad*rad-(rad-d)*(rad-d))) : 0;
    const tp=x=>w.top(x)+(openL ? round_(x-L) : 0)+(openR ? round_(R-x) : 0)+(noise(x*.035+ns)-.5)*9;
    const n=ceil((R-L)/16),xs=listOf(n+1,i=>lerp(L,R,i/n));
    if (openL) xs.splice(1,0,L+3,L+8);
    if (openR) xs.splice(xs.length-1,0,R-8,R-3);
    const front=xs.map(x=>[x,tp(x)]),back=xs.map(x=>[x,tp(x)-w.thick*(.86+noise(x*.022+ns+7)*.28)]);
    const foot=listOf(30,i=>[lerp(R,L,i/29),w.floorY+noise(i*.7+ns)*9-2]);
    const jag=(x,d)=>listOf(9,i=>[x+d*random(0,7),lerp(tp(x),w.floorY,(i+1)/10)]);
    const face=front.concat(openR ? jag(R,-1) : [],foot,openL ? jag(L,1).reverse() : []);
    return { L,R,openL,openR,tp,front,back,foot,face,top:front.map((p,i)=>back[i]).concat(front.slice().reverse()) };
  }
  // the end of the wall seen a little from the side: one flat darker wash
  function endFace(c,w,s,x,d) {
    const sw=random(28,38),y=s.tp(x-d*2),ry=w.top(x-d*60);
    const pts=[[x-d*3,y],[x-d*24,ry-w.thick*.9+8],[x+d*sw*.55,ry-w.thick*.8+10],[x+d*sw,ry-w.thick*.55+28]].concat(listOf(5,i=>[x+d*sw+random(-2,2),lerp(ry+40,w.floorY-20,(i+1)/5)]),[[x-d*3,w.floorY+4]]);
    paint(c,pts,mixc(w.mud,P('soot'),w.light === d ? .1 : .22),1);
    pencil(c,pts);
    return pts;
  }
  // large see-through washes, blooms where water ran back, pigment settled at the foot
  function mud(g,w,s) {
    const c=dc(g),[a,b]=visible(w),wide=b-a,fy=w.floorY,near=(key,t)=>mixc(w.mud,P(key),t);
    const tones=[near('brick',.45),near('wood',.55),near('clay',.45),near('straw',.22),near('soot',.22),near('cream',.14)];
    const n=floor(random(4,8));
    times(n,i=>{
      const x=a+wide*(i+random(.1,.9))/n;
      drying(g,lump(x,random(w.top(x),fy),wide*random(.18,.34),random(80,200),.3,13),tones[(i*5+floor(random(2))) % 6],random(.06,.1));
    });
    times(floor(random(3,6)),()=>{
      const x=random(a,b),r=random(32,100),pts=deform(lump(x,random(w.top(x)+50,fy-30),r,r*random(.6,.95),.25,9),3,.7);
      paint(c,pts,near('cream',.3),.2);
      stroke(c,pts.concat([pts[0]]),near('soot',.35),.32,random(1.5,3));
    });
    const ns=random(99),edge=listOf(17,i=>{ const x=lerp(s.L,s.R,i/16);return [x,fy-20-noise(ns+i*.6)*110];});
    wash(g,edge.concat([[s.R,fy+20],[s.L,fy+20]]),near('soot',.45),.07,5,.3);
  }
  // here and there the paint stops short of the pencil line
  function bare(c,w,s) {
    const col=pale(w.mud,.75),[a,b]=visible(w);
    times(floor(random(3,6)),()=>{
      const x=random(a,b),len=random(40,170),deep=random(4,11);
      const xs=listOf(9,i=>x+len*i/8);
      paint(c,xs.map(u=>[u,s.tp(u)-3]).concat(xs.map((u,i)=>[u,s.tp(u)+sin(PI*i/8)*deep*random(.5,1)]).reverse()),col,.8);
    });
    [[s.openL,s.L,1],[s.openR,s.R,-1]].filter(e=>e[0]).forEach(([,x,d])=>{
      const y=random(w.top(x)+50,w.floorY-220),len=random(80,190);
      paint(c,[[x-d*4,y]].concat(listOf(7,i=>[x+d*(4+sin(PI*(i+.5)/7)*random(4,11)),y+len*(i+.5)/7]),[[x-d*4,y+len]]),col,.8);
    });
  }
  // a thin crack drawn with a loose brush
  function crack(c,x,y) {
    let a=random(.9,2.2);
    const pts=[[x,y]];
    times(floor(random(7,15)),()=>{ a+=random(-.55,.55);x+=cos(a)*11;y+=sin(a)*11;pts.push([x,y]);});
    pts.slice(1).forEach((p,i)=>stroke(c,[pts[i],p],mix('brick','soot',.5),.55,2.4*(1-i/pts.length)+.5));
  }
  // the top of the wall, seen from a little above
  function cap(g,w,s) {
    const c=dc(g),[a,b]=visible(w),col=pale(w.mud,w.kind === 'stone' ? .3 : .42),x0=random(a,b);
    paint(c,s.top,col,1);
    c.save();path(c,s.top);c.clip();
    drying(g,lump(x0,w.top(x0)-w.thick*.5,(b-a)*.35,w.thick*1.6),pale(mix('clay','straw',.5),.3),.08);
    let x=s.L;
    if (w.kind !== 'mud') times(90,()=>{
      if (x > s.R) return;
      const y=w.top(x),t=w.thick;
      if (w.kind === 'brick') {
        stroke(c,[[x+random(-6,6),y-t*random(.7,1.1)],[x+random(-4,4),y+2]],mix('brick','wood',.4),random(.3,.6),random(1.5,3.5));
        x+=random(48,70);
      } else {
        const sw=random(48,110);
        blot(c,x+sw/2,y-t*random(.4,.6),sw*.46,t*random(.35,.55),pale(mix(pick(['wood','clay','straw','rose']),'wood',.4),.35),random(.45,.7));
        x+=sw+random(2,10);
      }
    });
    c.restore();
  }

  // ---------- the ground ----------
  function ground(g,w) {
    const c=dc(g),fy=w.floorY,base=mix('clay',pick(['straw','cream','rose']),.3);
    // the earth comes up softly out of the yard, no edge
    const gr=c.createLinearGradient(0,w.eye+120,0,fy),earth=pale(base,.2);
    [[0,0],[.5,.4],[1,1]].forEach(([k,a])=>gr.addColorStop(k,rgba(earth,a)));c.fillStyle=gr;c.fillRect(0,w.eye+120,W,H);
    times(floor(random(2,4)),i=>{ const y=fy+random(-10,50)+i*22;
      drying(g,torn(random(-500,500),y,random(1100,2400),y+random(30,90),12),pick([mix('clay','brick',.35),mix('wood','clay',.5),mix('moss','wood',.6)]),.07);});
    // splashes of paint
    times(floor(random(3,6)),()=>{ const x=random(W),y=random(fy+30,H-20),col=mix(pick(['brick','wood','clay']),'wood',.4);
      times(floor(random(3,9)),()=>{ const r=random(2,11);blot(c,x+random(-70,70),y+random(-22,22),r,r*random(.55,.9),col,random(.2,.45));});});
  }
  function grass(c,x,y) {
    const col=mix('moss','wood',random(.5,.7)),h=random(16,34);
    times(floor(random(4,8)),()=>{ const dx=random(-.7,.7)*h,bx=x+random(-9,9);
      stroke(c,[[bx,y],[bx+dx*.35,y-h*random(.4,.7)],[bx+dx,y-h*random(.7,1.1)]],col,random(.45,.75),random(1.4,2.8));});
  }
  function stone(c,x,y,r) {
    const pts=lump(x,y,r,r*.62,.2,9);
    paint(c,pts,pale(mix(pick(['straw','clay']),'wood',.55),random(.2,.4)),.8);
    stroke(c,pts.slice(0,6),P('brick'),.45,1.4);
  }
  function pot(c,g,x,y,h) {
    const half=[[0,.22],[.1,.36],[.28,.46],[.46,.47],[.62,.38],[.73,.22],[.8,.19],[.86,.27],[.9,.26]];
    const pts=half.map(([v,r])=>[x-r*h,y-v*h]).concat(half.slice().reverse().map(([v,r])=>[x+r*h,y-v*h]));
    paint(c,pts,mix('clay','cream',.3),.95);
    wash(g,pts,mix('brick','wood',.4),.1,4,.15);
    pencil(c,pts.concat([pts[0]]));
  }
  function broom(c,x,y,dir) {
    const neck=[x+dir*14,y-70],end=[x+dir*random(60,100),y-random(230,300)];
    stroke(c,[neck,end],mix('wood','clay',.3),.8,7);
    pencil(c,[neck,end]);
    times(26,()=>{ const o=random(-1,1);stroke(c,[[neck[0]+o*7,y-76],[x+o*42+random(-6,6),y+random(-8,8)]],mix(pick(['straw','clay']),'wood',random(.4,.7)),random(.5,.8),random(1.2,2.6));});
    pencil(c,[[neck[0]-10,y-76],[neck[0]+10,y-74]]);
  }
  // paintings and floorArt = draw the decoration on the front of the wall and on the earth
  function wall(g,w,paintings,floorArt) {
    const c=dc(g),s=shape(w),fy=w.floorY,[va,vb]=visible(w),ends=[];
    c.save();
    ground(g,w);
    if (s.openL) ends.push(endFace(c,w,s,s.L,-1));
    if (s.openR) ends.push(endFace(c,w,s,s.R,1));
    // front face
    paint(c,s.face,w.mud,1);
    c.save();path(c,s.face);c.clip();
    mud(g,w,s);
    paintings(c);
    bare(c,w,s);
    times(floor(random(1,3)),()=>{ const x=random(va,vb);crack(c,x,s.tp(x)+random(4,fy*.2));});
    // one thin shadow under the top edge
    const ns=random(99);
    wash(g,s.front.concat(s.front.map(([x,y])=>[x,y+7+noise(ns+x*.012)*22]).reverse()),mix('brick','soot',.45),.09,4,.08);
    c.restore();
    cap(g,w,s);
    pencil(c,s.front.map(p=>[p[0],p[1]+1.5]));
    pencil(c,s.back);
    if (s.openL) pencil(c,s.face.slice(-9).concat([s.front[0]]));
    if (s.openR) pencil(c,[s.front[s.front.length-1]].concat(s.face.slice(s.front.length,s.front.length+9)));
    // the shadow on the earth, one wash
    const sa=s.L-(s.openL ? 45 : 0),sb=s.R+(s.openR ? 45 : 0);
    wash(g,[[sa,fy],[sb,fy]].concat(listOf(13,i=>[lerp(sb-35,sa+35,i/12),fy+16+noise(ns+i*.8)*44])),mix('brick','soot',.5),.085,4,.25);
    c.save();floorArt(c);c.restore();
    // a little grass along the foot and by the ends, a few stones
    const tips=[[s.openL,s.L],[s.openR,s.R]].filter(e=>e[0]).map(e=>e[1]);
    times(6,i=>grass(c,i < tips.length ? tips[i]+random(-50,50) : random(va,vb),fy+random(4,26)));
    times(floor(random(2,6)),()=>stone(c,random(W),random() < .65 ? fy+random(10,30) : random(H-40,H),random(7,15)));
    // now and then something left at the foot, close to one end
    if (random() < .3) {
      const dir=pick([1,-1]),x=(dir > 0 ? va : vb)+dir*random(90,230),y=fy+random(18,36);
      if (random() < .65) times(floor(random(1,4)),i=>pot(c,g,x+dir*i*random(66,88),y+(i % 2)*14,random(72,128)*(i ? .78 : 1)));
      else broom(c,x,y,-dir);
    }
    c.restore();
    const lines=[s.front,s.back,s.foot.map(([x,y])=>[constrain(x,0,W),y]),...ends.map(p=>p.slice(1))];
    if (s.openL) lines.push([s.front[0],...s.face.slice(-9).reverse(),[s.L,fy]]);
    if (s.openR) lines.push([s.front[s.front.length-1],...s.face.slice(s.front.length,s.front.length+9),[s.R,fy]]);
    return { lines,body:[s.face,s.top,...ends] };
  }
  return { behind, wall };
})();

// The quiet home behind the yard wall: a few brown washes and a loose pencil, so the saree keeps all the colour
const Houses=(()=>{
  // browns only
  function browns() {
    const soft=(a,b,t,pale)=>mixc(mixc(P(a),P(b),t),P('cream'),pale);
    return { dark:soft('wood','brick',.4,.1),earth:soft('brick','clay',.5,.2),clay:soft('clay','wood',.3,.15),
      sand:soft('clay','straw',.45,.22),grey:soft('wood','straw',.3,.28),paper:mixc(P('cream'),P('straw'),.08) };
  }
  let ink,out;   // out = the clean outlines, for the painting animation
  const note=(p,col,kind)=>out.shapes.push({ p,col,kind });
  // the outline around a heap of points
  function hull(p) {
    const s=p.slice().sort((a,b)=>a[0]-b[0] || a[1]-b[1]),turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const half=q=>{ const h=[];q.forEach(c=>{ while (h.length > 1 && turn(h[h.length-2],h[h.length-1],c) <= 0) { h.pop();} h.push(c);});h.pop();return h;};
    return half(s).concat(half(s.slice().reverse()));
  }

  // ---------- brush and pencil ----------
  function shape(c,pts,style) { c.fillStyle=style;path(c,pts);c.fill();}
  // a colour that thins to nothing between two heights, so that a foot dissolves into the ground
  function fading(c,col,a,from,to) {
    if (!to) return rgba(col,a);
    const gr=c.createLinearGradient(0,from,0,to);gr.addColorStop(0,rgba(col,a));gr.addColorStop(1,rgba(col,0));
    return gr;
  }
  const loose=(pts,v=.35)=>deform(densify(pts,70),2,v);
  function stroke(c,a,b,col,alpha,lw,bend=4) {
    c.strokeStyle=rgba(col,alpha);c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);
    c.quadraticCurveTo((a[0]+b[0])/2+random(-bend,bend),(a[1]+b[1])/2+random(-bend,bend),b[0],b[1]);c.stroke();
  }
  // searching pencil: runs past the corners, sometimes drawn twice
  function pencil(c,pts,a=.65) {
    if (pts.slice(1).reduce((n,q,i)=>n+dist(pts[i][0],pts[i][1],q[0],q[1]),0) >= 25) out.lines.push(pts);
    pts.slice(1).forEach((q,i)=>{
      const p=pts[i],d=max(1,dist(p[0],p[1],q[0],q[1])),ux=(q[0]-p[0])/d,uy=(q[1]-p[1])/d;
      times(random() < .3 ? 2 : 1,()=>{
        const s=random(3,16),e=random(3,16),off=random(-3.5,3.5);
        stroke(c,[p[0]-ux*s-uy*off,p[1]-uy*s+ux*off],[q[0]+ux*e-uy*off,q[1]+uy*e+ux*off],ink.dark,a*random(.6,1),random(1,1.8),7);
      });
    });
  }
  // a wash: bare paper under it, two or three coats out of register, dry gaps, pooled edge, a back-run
  function painted(c,pts,col,{ pool,fade,runs=1 }={}) {
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=min(...xs),r=max(...xs),t=min(...ys),b=max(...ys),bw=r-l,bh=b-t;
    const from=fade ? b-fade : 0,to=fade ? b : 0;
    if (min(bw,bh) >= 12) note(pts,col,'body');
    shape(c,loose(pts,.15),fading(c,ink.paper,.78,from,to));
    c.save();
    // dry brush: long slivers that the colour skips
    c.beginPath();c.rect(-100,-100,W+200,H+200);
    times(round(random(2,4)),()=>{
      const x=l+random(-.1,.8)*bw,y=t+random(.08,.92)*bh,len=random(.12,.35)*bw,th=random(.012,.03)*bh;
      c.moveTo(x,y);c.quadraticCurveTo(x+len*.5,y-th*random(.5,1.5),x+len,y+random(-6,6));c.quadraticCurveTo(x+len*.5,y+th,x,y);
    });
    c.clip('evenodd');
    times(round(random(2,3)),i=>{
      const dx=random(-13,13),dy=random(-9,9);
      shape(c,loose(pts.map(([x,y])=>[x+dx+random(-7,7),y+dy+random(-5,5)]),.45),fading(c,i ? mixc(col,pick([ink.sand,ink.clay,ink.grey]),.5) : col,random(.42,.56),from,to));
    });
    c.restore();
    c.save();path(c,pts);c.clip();
    times(runs,()=>{
      const x=l+random(.15,.85)*bw,y=t+random(.2,.7)*bh,rad=random(.1,.2)*min(bw,bh*2.5);
      const blot=deform(listOf(9,i=>[x+cos(i/9*2*PI)*rad*random(.7,1.3),y+sin(i/9*2*PI)*rad*.6*random(.7,1.3)]),3,.9);
      shape(c,blot,rgba(ink.paper,.3));
      c.strokeStyle=rgba(ink.earth,.2);c.lineWidth=2;path(c,blot);c.stroke();
    });
    c.restore();
    // pigment gathered along one edge: [from, to]
    if (pool) {
      const [p,q]=pool,edge=listOf(7,i=>[lerp(p[0],q[0],i/6),lerp(p[1],q[1],i/6)+random(-3,3)]);
      shape(c,edge.concat(edge.slice(1,6).reverse().map(([x,y])=>[x,y-random(7,20)])),rgba(ink.earth,.3));
    }
  }
  // a brown brush mark for a door or a window
  function opening(c,x,y,w,h,fade) {
    const box=()=>[[x-w/2+random(-4,4),y+random(-4,4)],[x+w/2+random(-4,4),y+random(-4,4)],[x+w/2+random(-4,4),y+h],[x-w/2+random(-4,4),y+h]];
    times(2,()=>shape(c,loose(box(),.3),fading(c,ink.dark,.45,fade ? y+h*.5 : 0,fade ? y+h : 0)));
    const b=box();
    note(b,ink.dark,'opening');
    pencil(c,[b[3],b[0],b[1],b[2]],.5);
  }
  const shade=(c,l,r,y)=>shape(c,loose([[l,y-4],[r,y-6],[r-random(30),y+random(18,32)],[l+random(30),y+random(20,36)]],.3),rgba(ink.earth,.34));
  // loose ticks in a few clusters: tiles are little cups, straw long strands
  function ticks(c,map,tiled) {
    times(round(random(2,3)),()=>{
      const v0=random(.2,.75),u0=random(.12,.88);
      times(round(random(10,18)),()=>{
        const v=constrain(v0+random(-.2,.2),.05,.95),u=constrain(u0+random(-.1,.1),.04,.96),[x,y]=map(v,u);
        if (tiled) stroke(c,[x,y],[x+random(12,20),y+random(-3,3)],ink.earth,.55,random(1.5,3),11);
        else { const [x2,y2]=map(min(1,v+random(.1,.22)),u);stroke(c,[x,y],[x2+random(-5,5),y2],ink.dark,random(.3,.55),random(1,2.2));}
      });
    });
  }
  function mudWall(c,l,r,top,foot,col) {
    const pts=[[l,top],[r,top],[r+random(4,14),foot],[l-random(4,14),foot]];
    painted(c,pts,col,{ fade:(foot-top)*.45 });
    [[pts[0],pts[3]],[pts[1],pts[2]]].forEach(([p,q])=>pencil(c,[p,[lerp(p[0],q[0],.7),lerp(p[1],q[1],.7)]]));
  }

  // ---------- the four homes ----------
  function longHouse(c,h,cx,wd,tiled) {
    const { eave,ridge,foot }=h,l=cx-wd/2,r=cx+wd/2,inset=wd*random(.07,.14);
    mudWall(c,l+22,r-22,eave-6,foot,pick([ink.sand,ink.clay]));
    shade(c,l+22,r-22,eave);
    const dx=cx+h.toWall*wd*random(.1,.24);
    opening(c,dx,eave+random(34,44),random(52,66),foot-eave-48,true);
    if (random() < .6) opening(c,dx-h.toWall*random(130,180),eave+random(36,48),random(30,42),random(30,40));
    const map=(v,u)=>[lerp(lerp(l+inset,l,v),lerp(r-inset,r,v),u),lerp(ridge,eave,v)+sin(u*PI)*lerp(12,6,v)];
    const roof=listOf(7,i=>map(0,i/6)).concat(listOf(7,i=>map(1,1-i/6)));
    painted(c,roof,tiled ? mixc(ink.earth,ink.grey,.3) : mixc(ink.sand,ink.grey,.5),{ pool:[map(1,0),map(1,1)],runs:round(random(1,2)) });
    ticks(c,map,tiled);
    pencil(c,[map(0,0),map(0,.5),map(0,1),map(1,1),map(1,.5),map(1,0),map(0,0)]);
  }
  function roundHut(c,h,cx,wd) {
    const { eave,ridge,foot }=h,R=wd/2,wr=R*random(.72,.82),tip=[cx+random(-14,14),ridge];
    mudWall(c,cx-wr,cx+wr,eave-6,foot,pick([ink.clay,ink.sand]));
    shade(c,cx-wr,cx+wr,eave+6);
    opening(c,cx+h.toWall*wr*random(.1,.4),eave+random(36,48),min(62,wr*.45),foot-eave-50,true);
    const map=(v,u)=>{ const s=u*2-1;return [tip[0]+(14+(R-14)*pow(max(0,v),.8))*s,ridge+(eave-ridge)*v+(1-s*s)*16*v];};
    const roof=listOf(5,i=>map(i/4,0)).concat(listOf(5,i=>map(1,(i+1)/6)),listOf(5,i=>map(1-i/4,1)));
    painted(c,roof,mixc(ink.sand,ink.grey,random(.3,.7)),{ pool:[map(1,.05),map(1,.95)] });
    ticks(c,map,false);
    pencil(c,[map(1,0),map(.5,0),map(0,0),map(0,1),map(.5,1),map(1,1)]);
    pencil(c,listOf(5,i=>map(1,i/4)));
    stroke(c,tip,[tip[0]+random(-9,9),ridge-random(14,24)],ink.dark,.7,3);
  }
  function flatHouse(c,h,cx,wd) {
    const { eave,ridge,foot }=h,l=cx-wd/2,r=cx+wd/2,side=pick([-1,1]),uw=wd*random(.42,.55),ux=side < 0 ? l+20 : r-20-uw;
    const lip=(a,b,y)=>{ painted(c,[[a-10,y],[b+10,y],[b+8,y+22],[a-8,y+22]],ink.earth,{ runs:0 });pencil(c,[[a-10,y],[b+10,y]]);shade(c,a,b,y+22);};
    mudWall(c,ux,ux+uw,ridge+8,eave+20,ink.sand);lip(ux,ux+uw,ridge);
    opening(c,ux+uw*random(.3,.7),ridge+random(48,62),random(30,40),random(30,40));
    mudWall(c,l,r,eave-4,foot,ink.clay);lip(l,r,eave-16);
    const dx=cx+h.toWall*wd*random(.12,.28);
    opening(c,dx,eave+random(34,46),random(52,64),foot-eave-48,true);
    if (random() < .6) opening(c,dx-h.toWall*random(120,160),eave+random(36,50),random(28,40),random(30,40));
  }

  // ---------- one far roof, one tree ----------
  function farRoof(c,x,y,w) {
    const rise=w*random(.28,.4),roof=random() < .5 ? [[x-w/2,y],[x,y-rise],[x+w/2,y]] : [[x-w/2,y],[x-w*.32,y-rise*.7],[x+w*.32,y-rise*.7],[x+w/2,y]];
    mudWall(c,x-w*.36,x+w*.36,y-4,y+random(45,60),ink.sand);
    shape(c,loose(roof),rgba(ink.grey,.45));
    note(roof,ink.grey,'body');
    pencil(c,roof.concat([roof[0]]),.4);
  }
  // pale brown-grey blots laid in lumps
  function tree(c,g,x,y,rx,foot) {
    note(listOf(20,k=>[x+cos(k/20*2*PI)*rx*1.2,y+sin(k/20*2*PI)*rx*.65]),ink.grey,'tree');
    [-1,1].forEach(d=>stroke(c,[x+d*9,foot],[x+d*random(4,30),y+rx*.2],ink.grey,.5,random(5,11),14));
    times(9,i=>{
      const px=x+random(-.8,.8)*rx,py=y+random(-.35,.35)*rx,r=rx*random(.3,.55);
      wash(g,listOf(10,k=>[px+cos(k/10*2*PI)*r*random(.8,1.2),py+sin(k/10*2*PI)*r*.65*random(.8,1.2)]),i % 3 ? ink.grey : ink.earth,.065,5,.8);
    });
  }

  // ---------- the yard ----------
  function yard(g,w,foot) {
    times(round(random(2,3)),i=>{
      const x=random(-200,1300),y=foot-30+i*random(70,120);
      wash(g,torn(x,y,x+random(550,1100),y+random(40,90),16),pick([ink.sand,ink.clay,ink.grey]),.055,5,.45);
    });
  }
  // one quiet thing: a string cot, clay pots, a grinding stone or a stove
  function thing(c,kind,x,y) {
    const blot=(pts,col,a=.62)=>times(2,()=>shape(c,loose(pts.map(([px,py])=>[px+random(-4,4),py+random(-3,3)]),.4),rgba(col,a)));
    const oval=(px,py,rx,ry)=>listOf(10,i=>[px+cos(i/10*2*PI)*rx,py+sin(i/10*2*PI)*ry]);
    const all=[],cols=[],drawn=(pts,col)=>{ all.push(...pts);cols.push(col);blot(pts,col);pencil(c,pts.concat([pts[0]]),.8);};
    blot(oval(x,y+3,85,9),ink.earth,.15);
    if (kind === 'cot') {
      drawn([[x-90,y-48],[x+90,y-50],[x+68,y-78],[x-64,y-76]],ink.sand);
      [[-90,-48],[90,-50],[-60,-74],[64,-76]].forEach(([dx,dy],i)=>stroke(c,[x+dx,y+dy],[x+dx+random(-3,3),i < 2 ? y : y-26],ink.dark,.7,i < 2 ? 5 : 3));
      times(7,i=>stroke(c,[x-70+i*22,y-50],[x-52+i*18,y-74],ink.earth,.4,1.3));
    } else if (kind === 'pots') {
      [[-32,0,34],[34,3,26]].forEach(([dx,dy,r])=>{
        drawn(oval(x+dx,y+dy-r,r,r),ink.clay);
        drawn([[x+dx-r*.4,y+dy-r*1.9],[x+dx-r*.55,y+dy-r*2.3],[x+dx+r*.55,y+dy-r*2.3],[x+dx+r*.4,y+dy-r*1.9]],ink.earth);
      });
    } else if (kind === 'stone') {
      drawn(oval(x,y-20,62,24),ink.grey);
      drawn(oval(x,y-36,48,17),ink.grey);
      stroke(c,[x+26,y-42],[x+30,y-64],ink.dark,.7,6);
    } else {
      drawn([[x-55,y],[x-46,y-44],[x-20,y-56],[x+22,y-55],[x+46,y-42],[x+56,y]],ink.sand);
      blot([[x-20,y],[x-14,y-24],[x,y-31],[x+15,y-23],[x+20,y]],ink.dark,.4);
      drawn(oval(x,y-72,28,18),ink.earth);
    }
    note(hull(all),cols[0],'thing');
  }

  // ---------- the whole home ----------
  function behind(g,w) {
    const c=dc(g),T=w.eye,openL=w.x0 > 0,openR=w.x1 < W;
    ink=browns();out={ lines:[],shapes:[] };
    const eave=T-w.thick-random(15,45),foot=T+random(110,150),kind=pick(['tiled','thatched','round','flat']);
    const wd=kind === 'round' ? random(440,520) : kind === 'flat' ? random(540,620) : random(610,690);
    // left, centre or right; on an open side the home is mostly cut off by the wall's end or the frame
    let cx=pick([430,960,1490])+random(-110,110);
    if (((openL && cx < w.x0+wd*.4) || (openR && cx > w.x1-wd*.4)) && random() < .4) {
      const left=cx < W/2,end=left ? w.x0 : w.x1;
      cx=random() < .5 && end > 250 && end < W-250 ? end+random(-50,50) : left ? random(20,130) : W-random(20,130);
    }
    const toWall=cx < W/2 ? 1 : -1,h={ eave,foot,toWall,ridge:max(110,eave-random(100,170)) };
    const hut=random() < .5 ? random(220,260) : 0,hx=cx+toWall*(wd/2+hut*random(0,.25));
    c.save();
    yard(g,w,foot);
    tree(c,g,constrain(cx+pick([-1,1])*(wd/2+random(20,150)),130,W-130),max(170,eave-random(60,110)),random(110,160),foot-40);
    if (wd+hut < 720 && random() < .6) farRoof(c,constrain(cx-toWall*(wd/2+random(200,420)),80,W-80),eave+random(20,40),random(100,130));
    // the small hut stands a little behind
    if (hut) roundHut(c,{ toWall,eave:eave+random(4,20),foot:foot-random(18,35),ridge:max(115,eave-random(100,125)) },hx,hut);
    if (kind === 'round') roundHut(c,h,cx,wd);
    else if (kind === 'flat') flatHouse(c,h,cx,wd);
    else longHouse(c,h,cx,wd,kind === 'tiled');
    // one quiet thing where the wall is open
    const room=[[0,w.x0],[w.x1,W]].filter(([a,b])=>b-a > 220);
    if (room.length && random() < .6) {
      const [a,b]=pick(room);
      thing(c,pick(['cot','pots','stone','stove']),random(a+110,b-110),random(830,w.floorY-32));
    }
    c.restore();
    return out;
  }
  return { behind };
})();

// The saree hangs over the top of the wall: it comes from behind, bends over the edge and falls down the front
const Drape=(()=>{
  const smooth=(a,b,x)=>{ const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  // light and shade on one pixel
  function shaded(to,o,v,shade) {
    const grey=v[0]*.3+v[1]*.59+v[2]*.11;
    for (let m=0;m < 3;m++) {
      const p=grey+(v[m]-grey)*1.35;
      to[o+m]=shade > 0 ? p*(1-min(.62,shade*.085)*[.8,1,.86][m]) : p+([247,240,224][m]-p)*min(.3,-shade*.09);
    }
  }
  // where and how it hangs. On a low wall the design is smaller (k), so the women still fit. w = the wall, at = 0 left .. 1 right, wide = width in the picture, long = how far down it falls
  function hang(w,{ at,wide,long }) {
    const T=w.thick+random(8,14),k=random(.68,.76)*min(1,long/460),over=round((T*2.1+26)/k),x0=lerp(max(50,w.x0+70),min(W-50,w.x1-70)-wide,at),id=random(99);
    const pull=shuffle([random(26,62),random(2,20)]),out=[random(-26,22),random(-26,22)];   // one side is pulled in more than the other
    const side=(q,t)=>pull[q]*smooth(-6,150,t)-out[q]*smooth(long*.25,long,t)+(noise(id+q*7,t*.006)-.5)*22;
    const n=int(5,9),folds=listOf(n,i=>{ const u=(i+random(.15,.85))/n,far=u-.5;return { x:x0+wide*u,m:-far*random(.02,.2)+random(-.04,.04),s:random(20,58),a:random(5,15)*(random() < .3 ? -1 : 1),from:random(-.3,.35)*long };});
    [0,1].forEach(q=>folds.push({ x:q ? x0+wide-18 : x0+18,m:(q ? -1 : 1)*random(.22,.5),s:random(16,26),a:random(5,10),from:-60 }));   // tight folds from the two top corners
    return { x0,x1:x0+wide,wide,long,T,k,over,folds,sag:random(16,46),id,w:round(wide/k),h:round(long/k)+over,light:w.light,
      left:t=>x0+side(0,t),right:t=>x0+wide-side(1,t) };
  }
  // flat = the woven saree with its women, z.bare = the same without them. Gives back a layer for the hanging cloth, the steps that paint it (eight strips, so the page never stops), and for the brush, at half size: which cell of the design (2 x 2 pixels) every pixel shows and its shade
  function over(flat,w,z) {
    const top=Float32Array.from({ length:W },(_,x)=>w.top(x)+(noise(z.id+40,x*.012)-.5)*9),yA=floor(M.min(...top)-z.T-6),yB=min(H,ceil(M.max(...top)+z.long+z.sag+40)),xA=max(0,floor(z.x0-60)),xB=min(W,ceil(z.x1+60)),w2=xB-xA,h2=yB-yA;
    const sw=round(flat.width*z.k),sh=round(flat.height*z.k),fit=mk(sw,sh);dc(fit).imageSmoothingQuality='high';dc(fit).drawImage(flat.canvas,0,0,sw,sh);
    const src=dc(fit).getImageData(0,0,sw,sh).data,g=mk(W,H),im=dc(g).createImageData(w2,h2),d=im.data,half={ x:xA >> 1,y:yA >> 1,w:(w2 >> 1)+1,h:(h2 >> 1)+1 },cell=new Int32Array(half.w*half.h).fill(-1),dark=new Float32Array(half.w*half.h),cw=ceil(sw/2),wob=field(w2,h2,[[90,5],[10,1.6]]),wet=field(w2,h2,[[120,.9],[26,.5],[7,.16]]);
    // how far down the cloth is at t pixels below the edge of the wall: squeezed on the top of the wall, stretched on the front
    const rows=[];let v=z.over*z.k;times(1300,i=>{ rows[i+80]=v;v+=1;});v=z.over*z.k;
    times(80,i=>{ const t=-i;rows[79-i]=v=v-(1+1.1*smooth(12,-10,t)+2.4*smooth(-z.T+12,-z.T,t));});
    const hump=(x,t)=>{ let o=0;for (const f of z.folds) { const q=(x-f.x-f.m*max(0,t))/f.s;if (q < 3 && q > -3) o+=f.a*Math.exp(-q*q)*(.22+.78*smooth(f.from-40,f.from+z.long*.7,t));}return o;};
    const from=floor(-z.T-3),sides=[z.left,z.right].map(f=>Float64Array.from({ length:ceil(z.long+z.sag+32)-from+2 },(_,i)=>f(i+from))),side=(s,t)=>{ const i=floor(t)-from;return s[i]+(s[i+1]-s[i])*(t-floor(t));};
    const v3=[0,0,0],tall=ceil(h2/8),strip=b=>()=>times(min(tall,h2-b*tall),r=>{ const j=b*tall+r,y=j+yA;
      let last=null;
      for (let i=0;i < w2;i++) {
        const x=i+xA,t=y-top[x],e=j*w2+i;if (t < -z.T-2 || t > z.long+z.sag+30) { last=null;continue;}
        const L=side(sides[0],t),R=side(sides[1],t),near=min(x-L,R-x)+wob[e]*.5;if (near < -2) { last=null;continue;}
        const h=hump(x,t),slope=last === null ? hump(x+1,t)-h : h-last;last=h;
        const u=(x-L)/(R-L),c=2*u-1,corner=M.max(0,1-near/34),hem=z.long+z.sag*(1-c*c)-26*corner*corner+h*.55,back=-z.T+20*corner*corner;
        const in_=min(near,hem-t+wob[(e+5000) % (w2*h2)]*.4,t-back);if (in_ <= 0) continue;
        const tt=rows[min(1379,max(0,floor(t)+80))]+(t < 0 ? 0 : (t/hem)*(z.long-hem)),sx=min(sw-1.01,max(0,(u*sw)-slope*18)),sy=min(sh-1.01,max(0,tt+h*.45)),ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,s=(iy*sw+ix)*4,o=e*4;
        // light: bright where it bends over the wall, darker just below, soft folds, the far side in shadow
        let l=.4*Math.exp(-(((t+7)/13)**2))+.1*smooth(6,-8,t)-.34*Math.exp(-(((t+z.T)/9)**2))-.27*smooth(4,34,t)*(1-smooth(40,190,t))-.1*smooth(z.long*.5,z.long,t)-.22*Math.exp(-(((hem-t)/9)**2));
        l+=min(.4,max(-.5,slope*z.light*1.15))+h*.006-.2*Math.exp(-(((z.light > 0 ? R-x : x-L)/15)**2))*(t > 0 ? 1 : .5);   // hump side towards the sun is light
        // painted, not lit: the shade is laid on in see-through washes with uneven edges, a little darker where each one dried
        const q=-l*8+wet[e],n=M.floor(q),f=q-n,dry=(f-.12)/.08,shade=n+smooth(0,.14,f)+.3*M.exp(-dry*dry);
        for (let m=0;m < 3;m++) { const a=src[s+m]+(src[s+4+m]-src[s+m])*fx,b=src[s+sw*4+m]+(src[s+sw*4+4+m]-src[s+sw*4+m])*fx;v3[m]=a+(b-a)*fy;}
        shaded(d,o,v3,shade);d[o+3]=255*min(1,in_/1.6);
        if (!(x & 1) && !(y & 1)) { const q=((y >> 1)-half.y)*half.w+(x >> 1)-half.x;cell[q]=(iy >> 1)*cw+(ix >> 1);dark[q]=shade;}
      }
    });
    dc(fit).drawImage(z.bare.canvas,0,0,sw,sh);const bare=dc(fit).getImageData(0,0,sw,sh).data;[fit,z.bare].forEach(t=>t.remove());
    return { g,box:[xA,yA,w2,h2],half,cell,dark,src,bare,sw,sh,steps:[...listOf(8,strip),()=>dc(g).putImageData(im,xA,yA)] };
  }
  // the same cloth as points, for the painting animation. at = a point of the flat saree in the picture
  function sketch(w,z) {
    const seq=(a,b,step)=>{ const n=max(1,ceil(abs(b-a)/step));return listOf(n+1,i=>lerp(a,b,i/n));};
    const top=x=>w.top(x)+(noise(z.id+40,x*.012)-.5)*9,hem=u=>z.long+z.sag*(1-(2*u-1)**2);
    const on=(u,t)=>{ const x=lerp(z.left(t),z.right(t),u);return [x,top(x)+t];};
    const at=([fx,fy])=>{ const u=fx/z.w,sy=fy*z.k,o=z.over*z.k;return on(u,sy < o ? max(-z.T,z.T*(sy/o-1)) : (sy-o)*hem(u)/z.long);};
    const us=seq(0,1,12/z.wide),ts=seq(-z.T,z.long,12),low=us.slice().reverse().map(u=>on(u,hem(u)));
    const edge=[...ts.slice().reverse().map(t=>on(0,t)),...us.map(u=>on(u,-z.T)),...ts.map(t=>on(1,t)),...low];
    const folds=z.folds.map(f=>seq(max(4,f.from),z.long*.93,14).map(t=>[f.x+f.m*t,t]).filter(([x,t])=>x >= z.left(t) && x <= z.right(t)).map(([x,t])=>[x,top(x)+t])).filter(p=>p.length > 1);
    return { at,edge,folds };
  }
  return { hang,over,sketch,shaded };
})();

// ---------- the brush: every stroke is a bundle of hairs, wet paint is darker, creeps into the paper and dries ----------
// The simple parts (swing, schedule, grow, scribble ...) are the ones of drawing.js

let COATS={},TOOTH,MIX;
const mixing=()=>{ MIX=MIX || mk(W,H);return dc(MIX);};   // one sheet to mix on
// ---------- one stroke of the brush ----------
// o = how far a hair lies from the middle of the brush, w = width, a = how much paint it carries. Outer hairs touch the paper later and leave it earlier
// kind (only if a stroke has a character of its own) = { load, dry, fade, tip:[length of touching down, of lifting off] }
function brush(pts,size,kind) {
  const s=track(swing(pts,kind ? 7 : max(9,size*.3),kind ? 0 : size*.5)),n=constrain(round(size/5),6,26);s.id=random(99);
  s.hairs=listOf(n,i=>{ const u=i/(n-1)-.5,e=abs(u)*2;return { o:u*size+random(-2,2),w:size/n*random(.9,2.2),a:random(.3,1),from:random(size*.5)*e,to:s.len-random(size*.9)*e-random(size*.2),dry:random(99) };});
  return kind ? ownEnds(s,size,kind) : s;
}
// ragged ends, every stroke in another way: one side of the brush lands first, the hairs leave one by one. A dry brush has lost hairs
function ownEnds(s,size,{ load,dry,fade,tip }) {
  const [a,b]=tip.map(v=>min(v,s.len*.4)),lean=random(-1,1),trail=random(-1,1);
  if (dry) s.hairs=s.hairs.filter((h,i)=>i % 3 === 0 || random() > dry*.6);
  s.hairs.forEach(h=>{ const u=h.o/size,e=4*u*u;h.a*=load;h.soft=random(18,60);h.from=a*max(0,.4*e+lean*u+random(-.2,.9));h.to=s.len-b*max(0,.5*e+trail*u+random(-.2,1.1));});
  return Object.assign(s,{ dry,fade,tip:[a || 1,b || 1,random(.3,.7),random(.15,.6)] });
}
// how wide the brush is d px along such a stroke: narrow where it touches down and where it lifts off
const widthAt=({ tip:[a,b,w0,w1],len },d)=>lerp(w0,1,soft(0,a,d))*lerp(w1,1,soft(0,b,len-d));
// ---------- a coat of paint: a layer, and what the brush has uncovered of it ----------
function coat(name,layer,y0,y1,list,end,creep=layer ? 2 : 0,every=.08) {   // creep = how far the water goes, every = how often (seconds)
  return COATS[name]={ mask:halfSheet(),wet:halfSheet(),layer,y0,y1,list,end,creep,every,t0:M.min(end,...list.map(s=>s.t0)),last:0,crept:0 };
}
function work(o,t) {
  const { mask,wet }=o,dt=min(.1,t-o.last);o.last=t;
  wet.globalCompositeOperation='destination-out';wet.globalAlpha=1-M.exp(-dt*1.5);wet.fillRect(0,0,W,H);wet.globalCompositeOperation='source-over';   // it dries
  wet.strokeStyle='#2E1A14';
  alive(o.list,t).forEach(s=>grow(s,t,(p,q,d)=>{
    mask.strokeStyle=s.col || TOOTH;
    const l=dist(p[0],p[1],q[0],q[1]) || 1,thin=s.tip ? widthAt(s,d+l/2) : 1,out=s.fade ? 1-s.fade*soft(s.len*.3,s.len,d) : 1;
    const press=(.7+.6*noise(s.id,d*.0025))*thin,nx=(p[1]-q[1])/l*press,ny=(q[0]-p[0])/l*press;   // press = how hard the hand presses: the stroke gets wider
    s.hairs.forEach((h,i)=>{
      const to=[q[0]+nx*h.o,q[1]+ny*h.o],from=h.at || [p[0]+nx*h.o,p[1]+ny*h.o];h.at=to;   // every hair goes on from where it was
      if (d < h.from || d > h.to) return;
      let paint=h.a*out*constrain(2.4*noise(h.dry,d*.012)-(s.dry || 0),0,1);   // it runs dry here and there, and may run out
      const line=(c,a,w)=>{ c.globalAlpha=a;c.lineWidth=w;c.beginPath();c.moveTo(from[0],from[1]);c.lineTo(to[0],to[1]);c.stroke();};
      const end=s.tip ? min(soft(0,h.soft,d-h.from+4),soft(0,h.soft*1.4,h.to-d+4)) : 1,w=h.w*(.4+.6*thin)*(.2+.8*end);   // such a hair starts and ends thin
      paint*=.35+.65*end;line(mask,paint,w);if (i % 3 === 0) line(wet,paint*.25,w*2.6);   // the wetness needs only every third hair
    });
  }));
  if (o.creep && t-o.crept > o.every) {
    o.crept=t;seep(o);
    if (o.layer && t > o.end-1.2) { mask.globalAlpha=.16;mask.fillRect(0,0,W,H);}
  }
}
// draws on c what is uncovered at t seconds. damp = how dark the wet paint is
function uncover(c,o,t) {
  if (t < o.t0) return;
  const part=[0,o.y0,W,o.y1-o.y0],small=part.map(v=>v/2),put=(k,op,g,from)=>{ k.globalCompositeOperation=op;k.drawImage(g,...from,...part);};
  const own=o.layer && part.map(v=>v*o.layer.canvas.width/W);   // a layer may be half size
  if (o.layer && t >= o.end) { c.drawImage(o.layer.canvas,...own,...part);return;}
  work(o,t);
  const k=mixing();
  if (o.layer) put(k,'copy',o.layer.canvas,own);
  else put(k,'copy',o.mask.canvas,small);   // a coat without a layer: every stroke has its own colour
  k.globalAlpha=o.damp;put(k,'source-atop',o.wet.canvas,small);k.globalAlpha=1;if (o.layer) put(k,'destination-in',o.mask.canvas,small);
  c.drawImage(MIX.canvas,...part,...part);
}

// ---------- which strokes? ----------
const boxOf=p=>{ const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=M.min(...xs),y=M.min(...ys),w=M.max(...xs)-x,h=M.max(...ys)-y;return { p,x,y,w,h,thin:min(w,h),cx:x+w/2,cy:y+h/2 };};
// the hand goes on with the piece next to it
function nextTo(list) {
  const rest=list.slice(),out=[];let x=W/2,y=100;
  list.forEach(()=>{ const far=s=>dist(s.cx,s.cy,x,y),s=rest.reduce((a,b)=>far(b) < far(a) ? b : a);rest.splice(rest.indexOf(s),1);out.push(s);x=s.cx;y=s.cy;});
  return out;
}
// the stroke that fills one piece (boxOf), along its longer side, with a brush of this size
const filled=(s,size)=>brush(s.thin < size*1.3 ? middle(s) : scribble(s.p,s.w > s.h*1.5 ? random(-4,4) : 90+random(-9,9),size*.6,size*.2,true),size);
const middle=s=>s.w > s.h ? [[s.x-4,s.cy],[s.x+s.w+4,s.cy+random(-2,2)]] : [[s.cx,s.y-4],[s.cx+random(-2,2),s.y+s.h+4]];
// wide loose strokes from side to side: n of them, more or less from the top y0 down to y1
const across=(n,y0,y1,size)=>listOf(n,i=>{
  const y=lerp(y0,y1,constrain((i+random(-1.6,1.6))/(n-1),0,1)),l=random(420,1150),x=[-.05,.55,.22,.85][i % 4]*W+random(-160,160),k=random(-.07,.07),o=[x-l/2,x+l/2].map(v=>[v,y+(v-x)*k]);
  return brush(random() < .5 ? o.reverse() : o,size*random(.6,1.25));
});

// ---------- free brushwork ----------
// how far a point lies inside an outline (below 0: outside)
function depthIn(poly,x,y) {
  let m=1e9,hit=false;
  for (let i=0,j=poly.length-1;i < poly.length;j=i++) {
    const [ax,ay]=poly[i],[bx,by]=poly[j],dx=bx-ax,dy=by-ay,k=M.max(0,M.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy || 1))),ex=x-ax-dx*k,ey=y-ay-dy*k;
    m=M.min(m,ex*ex+ey*ey);
    if ((ay > y) !== (by > y) && x < ax+dx*(y-ay)/dy) hit=!hit;
  }
  return hit ? M.sqrt(m) : -M.sqrt(m);
}
// the cloth in small squares: n = how often each has been painted
function squares(poly,G) {
  const b=boxOf(poly),cols=ceil(b.w/G),rows=ceil(b.h/G),grid=Array(cols*rows),all=[];
  for (let r=0;r < rows;r++) {
    for (let c=0;c < cols;c++) {
      const x=b.x+(c+.5)*G,y=b.y+(r+.5)*G;
      if (depthIn(poly,x,y) > 0) all.push(grid[r*cols+c]={ x,y,n:0,seen:0 });
    }
  }
  let stamp=0;
  // the squares under a line of half width h
  const under=(pts,h)=>{
    const out=[];stamp++;
    pts.slice(1).forEach(([bx,by],i)=>{
      const [ax,ay]=pts[i],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy || 1;
      const c0=M.max(0,M.floor((M.min(ax,bx)-h-b.x)/G)),c1=M.min(cols-1,M.floor((M.max(ax,bx)+h-b.x)/G)),r1=M.min(rows-1,M.floor((M.max(ay,by)+h-b.y)/G));
      for (let r=M.max(0,M.floor((M.min(ay,by)-h-b.y)/G));r <= r1;r++) {
        for (let c=c0;c <= c1;c++) {
          const q=grid[r*cols+c];
          if (!q || q.seen === stamp) continue;
          const k=M.max(0,M.min(1,((q.x-ax)*dx+(q.y-ay)*dy)/l2)),ex=q.x-ax-dx*k,ey=q.y-ay-dy*k;
          if (ex*ex+ey*ey < h*h) { q.seen=stamp;out.push(q);}
        }
      }
    });
    return out;
  };
  return { all,under };
}
// which way does the cloth run, and how far? A long narrow piece is painted along its length, everything else from top to bottom
function clothRun(cells) {
  const n=cells.length,mx=cells.reduce((s,q)=>s+q.x,0)/n,my=cells.reduce((s,q)=>s+q.y,0)/n;
  let xx=0,yy=0,xy=0;
  cells.forEach(q=>{ xx+=(q.x-mx)*(q.x-mx);yy+=(q.y-my)*(q.y-my);xy+=(q.x-mx)*(q.y-my);});
  const d=M.hypot(xx-yy,2*xy),slim=xx+yy+d > 9*(xx+yy-d),a=slim ? M.atan2(2*xy,xx-yy)/2 : PI/2,at=cells.map(q=>q.x*cos(a)+q.y*sin(a));
  return { a,slim,len:M.min(750,M.max(...at)-M.min(...at)+16) };
}
// one try at a stroke of this kind and width through the square q. Returns its points, as far as it stays on the cloth
function oneTry(poly,size,q,kind,w,main) {
  const lean=random(-25,25)*random(.3,1)*(main.slim ? .2 : 1),a=main.a+(kind === 'sweep' ? pick([-1,1])*radians(random(50,90)) : radians(lean)),dx=cos(a),dy=sin(a),h=w/2-size*.18;
  let x=q.x+random(-8,8),y=q.y+random(-8,8);
  const room=depthIn(poly,x,y);
  if (room < h) {   // too near the edge: move the brush inwards
    const gx=depthIn(poly,x+4,y)-depthIn(poly,x-4,y),gy=depthIn(poly,x,y+4)-depthIn(poly,x,y-4),g=M.hypot(gx,gy) || 1;
    x+=gx/g*(h-room);y+=gy/g*(h-room);
  }
  const fits=(px,py,ux,uy)=>depthIn(poly,px,py) > -size*.1 && (h <= 0 || (depthIn(poly,px-uy*h,py+ux*h) > 0 && depthIn(poly,px+uy*h,py-ux*h) > 0));
  if (!fits(x,y,dx,dy)) return null;
  if (kind === 'wave') {   // a loose back and forth that drifts to one side, soft at the turns
    const long=size*random(2.5,4.5),step=pick([-1,1])*size*random(.7,1.2),pts=[],n=floor(random(2,4));
    for (let i=0;i <= n*9;i++) {
      const u=i/9,s=long*(1-cos(u*PI))/2*random(.95,1.05)-long/2,k=step*(u-n/2),px=x+dx*s-dy*k,py=y+dy*s+dx*k;
      if (depthIn(poly,px,py) > h-size*.15) pts.push([px,py]);else if (pts.length) break;
    }
    return pts.length > 9 ? pts : null;
  }
  const len=kind === 'dab' ? size*random(1.6,3.2) : kind === 'sweep' ? size*random(3.5,7) : main.len*(kind === 'long' ? random(.7,1.05) : kind === 'arc' ? random(.45,.8) : random(.4,.65));
  const bow=kind === 'arc' ? pick([-1,1])*len*random(.07,.15) : len*random(-.03,.03),t=random(.1,.9),sway=size*random(-.12,.12),turns=random(1,2.5),o0=bow*sin(t*PI)+sway*sin(t*PI*turns);
  const at=s=>{ const u=s/len+t,o=bow*sin(u*PI)+sway*sin(u*PI*turns)-o0;return [x+dx*s-dy*o,y+dy*s+dx*o];};   // a smooth line through the square
  // walk from the square to one end, then to the other; what one side cannot use the other one gets
  const walk=(dir,far)=>{ let s=0;while (s < far) { const next=M.min(far,s+14),p=at(dir*next);if (!fits(p[0],p[1],dx,dy)) break;s=next;}return s;};
  const back=walk(-1,len*t),fore=walk(1,len-back),more=fore < len-back ? walk(-1,len-fore) : back;
  if (more+fore < size*.8) return null;
  const n=ceil((more+fore)/24),pts=listOf(n+1,i=>at(lerp(-more,fore,i/n)));
  if (random() < .5) pts.reverse();
  return pts;
}
// fills a piece of cloth like a person does: every stroke is another one. The hand stays a while in one place, then jumps
function freely(poly,size) {
  const { all,under }=squares(poly,16),strokes=[];
  if (!all.length) return strokes;
  const main=clothRun(all),gap=(a,b)=>dist(a.x,a.y,b.x,b.y);
  let bare=all,hand=pick(all),stay=0,kind='',wide=1,wave=0;
  while (bare.length > all.length*.025 && strokes.length < 150) {
    if (stay-- <= 0) {   // jump somewhere else
      const from=hand;hand=listOf(3,()=>pick(bare)).reduce((a,b)=>gap(b,from) > gap(a,from) ? b : a);stay=floor(random(1,5));
    }
    let near=bare.filter(q=>gap(q,hand) < size*3);
    if (!near.length) { hand=bare.reduce((a,b)=>gap(b,hand) < gap(a,hand) ? b : a);near=[hand];}
    // never twice the same kind of stroke or nearly the same width
    const last=kind,old=wide;
    do { const r=random()*(main.slim ? .7 : 1);kind=r < .32 ? 'long' : r < .6 ? 'mid' : r < .7 ? 'dab' : r < .8 ? 'sweep' : r < .93 || wave > 0 ? 'arc' : 'wave';} while (kind === last);
    wave=kind === 'wave' ? 8 : wave-1;
    do { wide=main.slim ? random(.7,1.6) : random(.45,1.7);} while (abs(wide-old) < .25);
    let best=null;
    const thick=kind === 'wave' ? .45+wide*.2 : wide;
    for (let i=0;i < 10;i++) {
      const q=pick(near),w=size*(i < 8 ? thick : thick*.6),pts=oneTry(poly,size,q,kind,w,main);   // the last tries with a smaller brush, for tight places
      if (!pts) continue;
      const cells=under(pts,w*.4),score=cells.reduce((s,c)=>s+(c.n === 0 ? 1 : c.n === 1 ? -.3 : -.9),0)-(i < 8 ? 0 : 3);
      if (cells.length && (!best || score > best.score)) best={ pts,w,cells,score };
    }
    if (!best || !best.cells.some(c=>c.n === 0)) { hand=pick(bare);stay=0;continue;}
    best.cells.forEach(c=>{ c.n++;});bare=bare.filter(c=>c.n === 0);
    hand=best.cells[floor(best.cells.length/2)];
    // how much paint: full and wet, half full, or a dry brush; some run out on the way
    const r=random(),dry=r < .22 ? random(.45,.85) : 0;
    strokes.push(brush(best.pts,best.w,{ load:dry ? random(.8,1.1) : r < .6 ? random(1,1.25) : random(.55,.85),dry,fade:random() < .25 ? random(.45,.85) : 0,
      tip:[best.w*random(.2,1.4),best.w*random(.4,2.2)] }));
  }
  return strokes;
}

// rough paper: little holes, so a stroke looks dry until the water has filled them
function grain(cover) {
  const g=document.createElement('canvas'),c=g.getContext('2d'),o=[0,-256];g.width=g.height=256;
  times(round(-M.log(1-cover)*65536/7),()=>{ const x=random(256),y=random(256),w=random(1.5,4),h=random(1.5,4);c.globalAlpha=random(.5,1);o.forEach(a=>o.forEach(b=>c.fillRect(x+a,y+b,w,h)));});
  return c.createPattern(g,'repeat');
}

// When is every bit of the cloth painted? First the ground colours, with no holes, then motif after motif on top, the fine lines last. when() works on half-size cells.
const Motifs=(()=>{
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),far=(p,r,g,b)=>2*(p[0]-r)**2+4*(p[1]-g)**2+3*(p[2]-b)**2;
  const clamp=(x,a=0,b=1)=>x < a ? a : x > b ? b : x;
  // soft noise from -1 to 1 for the whole sheet, much faster than noise()
  function cloudy(w,h,size) {
    const gw=ceil(w/size)+2,grid=Float32Array.from({ length:gw*(ceil(h/size)+2) },()=>random(-1,1)),out=new Float32Array(w*h);
    for (let y=0,i=0;y < h;y++) {
      const gy=y/size|0,fy=y/size-gy;
      for (let x=0;x < w;x++,i++) { const gx=x/size|0,fx=x/size-gx,k=gy*gw+gx,a=grid[k]+(grid[k+1]-grid[k])*fx,b=grid[k+gw]+(grid[k+gw+1]-grid[k+gw])*fx;out[i]=a+(b-a)*fy;}
    }
    return out;
  }
  // the number of every cell's colour (255 = a mix of two colours) and of the piece it lies in
  function read(src,sw,sh,pieces,hues,plain) {
    const w=ceil(sw/2),h=ceil(sh/2),n=w*h,cols=[],lab=new Uint8Array(n),reg=new Uint8Array(n),memo=new Uint8Array(32768),bins=listOf(4096,()=>[0,0,0,0]),mean=new Uint8ClampedArray(n*3);
    const find=(r,g,b)=>{ let best=0;for (let k=1;k < cols.length;k++) { if (far(cols[k],r,g,b) < far(cols[best],r,g,b)) best=k;}return best;};
    const add=c=>{ if (!cols.length || far(cols[find(...c)],...c) > 700) cols.push(c);};   // almost equal colours are one paint
    let field=pieces.findIndex(p=>p.kind === 'field');if (field < 0) field=pieces.length;reg.fill(field);
    for (let k=pieces.length-1;k >= 0;k--) {
      const [x,y,pw,ph]=pieces[k].r,x0=max(0,round(x/2)),x1=min(w,round((x+pw)/2)),y1=min(h,round((y+ph)/2));for (let j=max(0,round(y/2));j < y1;j++) { reg.fill(k,j*w+x0,j*w+x1);}
    }
    for (let y=0,i=0;y < h;y++) {
      const a=y*2*sw*4,b=min(sh-1,y*2+1)*sw*4;
      for (let x=0;x < w;x++,i++) {
        const p=x*8,q=min(sw-1,x*2+1)*4;for (let k=0;k < 3;k++) { mean[i*3+k]=(src[a+p+k]+src[a+q+k]+src[b+p+k]+src[b+q+k])>>2;}
        const s=bins[(mean[i*3]>>4)<<8 | (mean[i*3+1]>>4)<<4 | mean[i*3+2]>>4];s[0]++;for (let k=0;k < 3;k++) { s[k+1]+=mean[i*3+k];}
      }
    }
    const plains=[plain.field,plain.border].map(rgb);[...plains,...hues.map(rgb)].forEach(add);
    bins.filter(b=>b[0] > n*.004).sort((a,b)=>b[0]-a[0]).forEach(([c,...sum])=>add(sum.map(v=>v/c)));   // mixed colours that cover much of the cloth are paints too
    for (let i=0;i < n;i++) {
      const r=mean[i*3],g=mean[i*3+1],b=mean[i*3+2],key=(r>>3)<<10 | (g>>3)<<5 | b>>3;if (!memo[key]) { const k=find(r,g,b);memo[key]=far(cols[k],r,g,b) > 600 ? 255 : k+1;}
      lab[i]=memo[key] === 255 ? 255 : memo[key]-1;
    }
    const near=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
    for (let y=1;y < h-1;y++) {   // specks take the colour next to them
      for (let i=y*w+1,e=i+w-2;i < e;i++) { let same=0;for (let k=0;k < 8;k++) { if (lab[i+near[k]] === lab[i]) same++;}if (same < 2) lab[i]=lab[i+(lab[i-1] === lab[i+1] ? 1 : -w)];}
    }
    return { w,h,n,lab,reg,field,near,mean,plains };
  }
  // grows patches from the seed cells, all at the same speed, over the cells that may join
  function grow({ w,n },id,seeds,steps,may) {
    const q=seeds.slice();
    for (let k=0;k < q.length;k++) {
      const i=q[k];for (let s=0;s < steps.length;s++) { const j=i+steps[s];if (j >= 0 && j < n && id[j] < 0 && Math.abs(j % w-i % w) < 2 && may(j,i)) { id[j]=id[i];q.push(j);}}
    }
    return q;
  }
  // size, middle, direction and thickness of every patch
  function measure({ w,n },id,list) {
    const thick=new Uint8Array(n);for (const p of list) { p.a=p.x=p.y=p.xx=p.yy=p.xy=p.deep=0;}
    for (let pass=0;pass < 2;pass++) {   // how far from the edge of its patch: once down, once up
      const step=pass ? -1 : 1;
      for (let k=0,i=pass ? n-1 : 0;k < n;k++,i+=step) {
        const c=id[i];if (c < 0) continue;const x=i % w,a=i-step,b=i-step*w;
        const d=1+Math.min(x > 0 && x < w-1 && id[a] === c && id[i+step] === c ? thick[a] : 0,b >= 0 && b < n && id[b] === c && id[i+step*w] === c ? thick[b] : 0);
        if (!pass || d < thick[i]) thick[i]=d;
      }
    }
    for (let i=0;i < n;i++) { const c=id[i];if (c < 0) continue;const p=list[c],x=i % w,y=i/w|0;p.a++;p.x+=x;p.y+=y;p.xx+=x*x;p.yy+=y*y;p.xy+=x*y;if (thick[i] > p.deep) p.deep=thick[i];}
    for (const p of list) {
      p.x/=p.a;p.y/=p.a;const xx=p.xx/p.a-p.x*p.x,yy=p.yy/p.a-p.y*p.y,xy=p.xy/p.a-p.x*p.y;
      p.len=Math.sqrt(12*((xx+yy)/2+Math.hypot((xx-yy)/2,xy)))+1;p.axis=.5*atan2(2*xy,xx-yy);p.line=p.a > 11 && p.len > 7 && (p.deep < 3 || p.a/p.len < 2.5);
    }
  }
  // patches of one colour. Big flat ones are grounds, the rest are motifs; only long networks of lines are cut up
  function patches(s) {
    const { w,n,lab,reg,near }=s,id=new Int32Array(n).fill(-1),list=[],cells=[];
    for (let i=0;i < n;i++) {
      if (id[i] >= 0 || lab[i] === 255) continue;id[i]=list.length;list.push({ col:lab[i],r:reg[i] });cells.push(grow(s,id,[i],near,j=>lab[j] === lab[i] && reg[j] === reg[i]));
    }
    measure(s,id,list);const count=list.length;
    list.forEach((p,c)=>{
      if (!p.line || p.len < 90) return;const mine=cells[c],seeds=[];for (const i of mine) { id[i]=-1;}
      for (let k=ceil(p.a/90);k > 0;k--) { const i=mine[floor(random(mine.length))];if (id[i] < 0) { id[i]=seeds.length ? list.push({ col:p.col,r:p.r })-1 : c;seeds.push(i);}}
      grow(s,id,seeds,near,j=>lab[j] === p.col && reg[j] === p.r);
    });
    if (list.length > count) measure(s,id,list);for (const p of list) { p.mix=p.edge=0;}   // a patch lying in a mix is part of that mix
    const four=[-1,1,-w,w];
    for (let i=0;i < n;i++) {
      const c=id[i];if (c < 0) continue;
      for (let k=0;k < 4;k++) { const j=i+four[k]*3;if (j >= 0 && j < n && id[i+four[k]] !== c) { list[c].edge++;if (lab[j] === 255) list[c].mix++;}}   // look past the soft rim
    }
    for (const p of list) { p.washed=p.a < 2200 && p.mix > p.edge*.3;}return { id,list };
  }
  // the order in which hands do a set of patches: each goes on with a near one, now and then somewhere else. p.at = how far through the set
  function hands(set,count) {
    const B=36,cells=new Map(),rest=set.slice(),total=set.reduce((t,p)=>t+p.e,0)/count,key=(x,y)=>y*1000+x;
    set.forEach((p,i)=>{ const k=key(p.x/B|0,p.y/B|0);p.slot=i;if (!cells.has(k)) cells.set(k,[]);cells.get(k).push(p);});
    const all=listOf(count,()=>({ done:0,p:rest[floor(random(rest.length))] }));
    while (rest.length) {
      const hand=all.reduce((a,b)=>b.done < a.done ? b : a),from=hand.p;let best=null,bd=1e9;
      if (random() > .025) {
        const cx=from.x/B|0,cy=from.y/B|0;
        for (let r=0,last=12;r <= last;r++) {
          for (let y=cy-r;y <= cy+r;y++) {
            for (let x=cx-r;x <= cx+r;x+=(y === cy-r || y === cy+r || !r) ? 1 : 2*r) {
              for (const p of cells.get(key(x,y)) || []) { const d=(p.x-from.x)**2+(p.y-from.y)**2;if (d < bd) { bd=d;best=p;}}
            }
          }
          if (best) last=min(last,r+1);
        }
      }
      if (!best) best=rest[floor(random(rest.length))];const near=cells.get(key(best.x/B|0,best.y/B|0)),end=rest.pop();near.splice(near.indexOf(best),1);
      if (end !== best) { rest[best.slot]=end;end.slot=best.slot;}best.at=clamp(hand.done/total);hand.done+=best.e;hand.p=best;
    }
  }
  // inside a patch the paint flows like a brush: rows back and forth, or along a line. The result has no grain: it is evened out once
  function flow({ w,h,n,near },id,list,out) {
    const hair=Float32Array.from({ length:256 },()=>random(-1,1)),slow=cloudy(w,h,9),dist=new Int32Array(n),first=Array(list.length).fill(-1);
    for (const p of list) { const a=p.axis+random(-.2,.2);p.co=Math.cos(a);p.si=Math.sin(a);p.u0=p.v0=1e9;p.u1=p.v1=-1e9;p.back=random() < .5;p.up=random() < .5;p.mine=floor(random(256));p.far=1;}
    for (let i=0;i < n;i++) {
      const c=id[i];if (c < 0) continue;const p=list[c],x=i % w,y=i/w|0,a=x*p.co+y*p.si,b=y*p.co-x*p.si;if (a < p.u0) { p.u0=a;if (!p.back) first[c]=i;}
      if (a > p.u1) { p.u1=a;if (p.back) first[c]=i;}if (b < p.v0) p.v0=b;if (b > p.v1) p.v1=b;
    }
    list.forEach((p,c)=>{   // lines: how far along the line from one end
      if (!p.line) return;const q=[first[c]];dist[first[c]]=1;
      for (let k=0;k < q.length;k++) { const i=q[k];for (const d of near) { const j=i+d;if (id[j] === c && !dist[j]) { dist[j]=dist[i]+1;q.push(j);p.far=dist[j];}}}
    });
    for (let i=0;i < n;i++) {
      const c=id[i];if (c < 0) continue;const p=list[c],x=i % w,y=i/w|0;if (p.line) { out[i]=p.t0+p.dur*clamp((dist[i]-1+slow[i]*1.5)/p.far);continue;}
      const u=x*p.co+y*p.si-p.u0,v=y*p.co-x*p.si-p.v0,across=p.v1-p.v0+1,rows=Math.max(1,Math.round(across/p.brush)),long=p.u1-p.u0+1;
      const r=clamp(Math.floor((v+slow[i]*p.brush*.3)/across*rows),0,rows-1),k=v/2.5+p.mine,a=hair[k & 255],bristle=a+(hair[(k+1) & 255]-a)*(k-Math.floor(k));
      const f=clamp((p.back !== (r % 2 === 1) ? 1-u/long : u/long)+(bristle*p.brush*.35+slow[i]*p.brush*.4)/(long+8));out[i]=p.t0+p.dur*((p.up ? rows-1-r : r)+f)/rows;
    }
    even(w,n,out,(j,i)=>id[j] === id[i],i=>id[i] >= 0);
  }
  // every chosen cell becomes the average of itself and the neighbours that belong to it
  function even(w,n,a,joins,which) {
    const old=a.slice(),steps=[-1,1,-w,w];
    for (let i=0;i < n;i++) {
      if (!which(i)) continue;let sum=old[i],count=1;for (let k=0;k < 4;k++) { const j=i+steps[k];if (j >= 0 && j < n && joins(j,i)) { sum+=old[j];count++;}}a[i]=sum/count;
    }
  }
  // the ground: under every motif it goes on in the colour around it, so there are never holes. Painted in the first third
  function ground(s,{ id,list }) {
    const { w,n,reg,field,near,mean,plains }=s,areas=[],own=new Int32Array(n).fill(-1),seeds=[],under=new Uint8ClampedArray(n*3),tu=new Float32Array(n).fill(-1),flat=new Uint8Array(n);
    const number=list.map(p=>{ p.ground=p.a > 2200 && !p.line && !p.washed;return p.ground ? areas.push({ r:p.r,sum:[0,0,0],count:0,broad:p.a > p.len*14 })-1 : -1;});
    for (let i=0;i < n;i++) { const k=id[i] < 0 ? -1 : number[id[i]];if (k < 0) continue;own[i]=k;seeds.push(i);flat[i]=1;for (let c=0;c < 3;c++) { areas[k].sum[c]+=mean[i*3+c];}areas[k].count++;}
    // a narrow ground (floor, river) reaches only a little way: what stands on it belongs to the wall behind
    const steps=[-1,1,-w,w],depth=new Uint8Array(n),same=(j,i)=>reg[j] === reg[i];const rim=grow(s,own,seeds,steps,(j,i)=>{ depth[j]=depth[i]+1;return same(j,i) && depth[j] <= 5;});
    grow(s,own,grow(s,own,rim.filter(i=>areas[own[i]].broad),steps,same).concat(rim),steps,same);
    for (const a of areas) { const plain=plains[a.r === field ? 0 : 1],col=a.sum.map(v=>v/a.count);a.plain=far(plain,...col) < 90;a.col=a.plain ? plain : col;}
    for (let i=0;i < n;i++) { const col=own[i] < 0 ? plains[reg[i] === field ? 0 : 1] : areas[own[i]].col;under[i*3]=col[0];under[i*3+1]=col[1];under[i*3+2]=col[2];}
    const soft=i=>!flat[i] && own[i] >= 0 && !areas[own[i]].plain;const old=under.slice();   // no hard facets where two grounds meet under a motif
    for (let i=0;i < n;i++) {
      if (!soft(i)) continue;let r=0,g=0,b=0,c=0;for (let k=0;k < 8;k++) { const j=i+near[k]*2;if (j >= 0 && j < n && reg[j] === reg[i]) { r+=old[j*3];g+=old[j*3+1];b+=old[j*3+2];c++;}}
      under[i*3]=r/c;under[i*3+1]=g/c;under[i*3+2]=b/c;
    }
    const map=own.map(k=>k < 0 || areas[k].plain ? -1 : k),paint=areas.filter(a=>!a.plain),ids=areas.map(a=>paint.indexOf(a));for (let i=0;i < n;i++) { if (map[i] >= 0) map[i]=ids[map[i]];}
    measure(s,map,paint);const total=paint.reduce((t,p)=>t+p.a,0);let done=0;
    for (const p of paint.map(p=>[random(),p]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])) { p.line=false;p.brush=random(16,30);p.dur=clamp(p.a/total*.8,.05,.2);p.t0=done/total*(.34-p.dur);done+=p.a;}
    flow(s,map,paint,tu);for (let i=0;i < n;i++) { if (map[i] < 0) tu[i]=-1;}return { under,tu,flat };
  }
  // p.t0, p.dur of every motif: borders from one end to the other, the field flower by flower in a few colour waves, lines last
  function plan({ w,h,field },list,pieces,motifs,tops) {
    for (const p of motifs) { p.brush=random(4,12);p.e=p.line ? 8+p.len*.8 : 10+p.a/clamp(p.brush,2,min(7,p.a/p.len+2));}
    pieces.forEach((piece,r)=>{
      if (piece.kind !== 'border') return;const [x,y,pw,ph]=piece.r,flip=random() < .5,start=random(.1),long=random(.4,.55);
      for (const p of motifs) { if (p.r !== r) continue;let u=clamp(piece.dir ? (p.y*2-y)/ph : (p.x*2-x)/pw);if (flip) u=1-u;p.key=start+long*((p.line ? .45+.55*u : .7*u)+random(.05));}
    });
    const mine=motifs.filter(p=>p.r === field),lines=mine.filter(p=>p.line),shapes=mine.filter(p=>!p.line),wave=new Map(),late=cloudy(w,h,110);
    hands(shapes,floor(random(4,7)));hands(lines,floor(random(4,7)));const used=new Map(),all=mine.reduce((t,p)=>t+p.a,0);for (const p of mine) { used.set(p.col,(used.get(p.col) || 0)+p.a);}
    for (const p of mine) {   // a rare colour comes late and bit by bit
      if (!wave.has(p.col)) wave.set(p.col,random(.28));p.rare=used.get(p.col) < all*.06;p.key=p.rare ? random(.4,1.05) : (p.line ? .4+.65*p.at : .05+.65*p.at+wave.get(p.col))+late[(p.y|0)*w+(p.x|0)]*.08;
    }
    const order=motifs.slice().sort((a,b)=>a.key-b.key),total=order.reduce((t,p)=>t+p.e,0);let done=0;
    for (const p of order) {   // always about as much to paint, and never before the ground under it
      p.dur=clamp(p.e/total*7,.008,.09);p.t0=min(1-p.dur,max(.12+(done/total)*(.88-p.dur),tops[p.c]+.025));done+=p.e;
    }
  }

  // bare = the cloth without its women: they have no part in the order, so nothing in it can give them away. src = the cloth with them
  function when(bare,src,sw,sh,pieces,hues,plain) {
    const s=read(bare,sw,sh,pieces,hues,plain),{ w,h,n,reg,near }=s,p=patches(s),g=ground(s,p),{ under,tu }=g;
    // thin short rims belong to the motif beside them
    const motifs=p.list.filter((q,c)=>{ q.c=c;return !q.ground && !q.washed && q.a > 5 && !(q.deep < 2 && q.len > 7 && q.len < 45);});
    const tops=new Float32Array(p.list.length).fill(-1),t=new Float32Array(n),id=new Int32Array(n).fill(-1),num=new Int32Array(p.list.length).fill(-1);
    for (let i=0;i < n;i++) { const c=p.id[i];if (c >= 0 && tu[i] > tops[c]) tops[c]=tu[i];}plan(s,p.list,pieces,motifs,tops);motifs.forEach((q,k)=>{ num[q.c]=k;});
    for (let i=0;i < n;i++) { if (p.id[i] >= 0) id[i]=num[p.id[i]];}flow(s,id,motifs,t);

    // everything else (plain bits, edges, mixes, the women on them) comes with the motifs around it, in soft blobs
    const G=24,gw=ceil(w/G)+1,gh=ceil(h/G)+1,sum=new Float32Array(gw*gh),count=new Float32Array(gw*gh);
    for (const q of motifs) { if (q.rare) continue;const k=round(q.y/G)*gw+round(q.x/G);sum[k]+=(q.t0+q.dur/2)*q.a;count[k]+=q.a;}
    for (let pass=0;pass < gw+gh;pass++) {   // empty squares and hard steps take over from their neighbours
      const s0=sum.slice(),c0=count.slice();
      for (let k=0;k < gw*gh;k++) { if (pass && count[k]) continue;for (const j of [k-1,k+1,k-gw,k+gw]) { if (c0[j]) { sum[k]+=s0[j]*.5;count[k]+=c0[j]*.5;}}}
    }
    const base=sum.map((v,k)=>count[k] ? v/count[k] : .6),blob=cloudy(w,h,20),edge=id.slice(),ring=[];for (let i=0;i < n;i++) { if (id[i] >= 0) ring.push(i);}
    for (let step=0,from=ring;step < 2;step++) {   // the soft rim of a motif comes with the motif
      const next=[];for (const i of from) { for (const d of near) { const j=i+d;if (j >= 0 && j < n && edge[j] < 0 && reg[j] === reg[i]) { edge[j]=edge[i];t[j]=t[i];next.push(j);}}}from=next;
    }
    for (let i=0;i < n;i++) {
      if (edge[i] >= 0) continue;const x=i % w/G,y=(i/w|0)/G,a=x|0,b=y|0,k=b*gw+a,top=base[k]+(base[k+1]-base[k])*(x-a),low=base[k+gw]+(base[k+gw+1]-base[k+gw])*(x-a);
      t[i]=top+(low-top)*(y-b)+blob[i]*.22-.05;   // with the motifs around, spread out
    }
    even(w,n,t,()=>true,i=>id[i] < 0);
    const hers=i=>{ const o=((i/w|0)*sw+i % w)*8;return Math.abs(src[o]-bare[o])+Math.abs(src[o+1]-bare[o+1])+Math.abs(src[o+2]-bare[o+2]) > 14;};   // on a ground she waits for the motifs around her
    for (let i=0;i < n;i++) { t[i]=g.flat[i] && tu[i] >= 0 && !hers(i) ? tu[i] : clamp(t[i],tu[i] < 0 ? 0 : tu[i]+.021);}return { w,h,t,under,tu };
  }
  return { when };
})();

// Somebody paints the picture by hand: pencil, the houses, the wall, then the saree
const Painting=(()=>{
  // [from, to (seconds), hands, brush size (two numbers = smallest, biggest)]
  const T={
    lineHomes:[.2,1.8,4],lineWall:[1,2.7,3],lineCloth:[1.9,3.6,3],
    sky:[1.4,3.9,4,165],land:[3.1,4.8,3,95],homes:[4.7,6.5,6,18,50],small:[6.1,6.9,4,16],earth:[6.7,8.1,3,115],mud:[7.2,9.4,4,100],
    white:[9.2,11.4,10],things:[10.8,11.6,3,60],
    loose:[11.2,13.6,4,45,70],plain:[12.9,15.2,4,40,64],pattern:[14.4,22.6],shadow:[22.7,23.5,1,44],
    edge:[1.6,4],stains:[9.5,18],fade:[22.8,23.6]
  };
  // when a coat is dry and stays on the paper
  const DRY={ sky:4.3,land:5.1,homes:7.2,earth:8.4,mud:9.7,white:12.1,loose:14,plain:15.7,cloth:23.9 },LOOSE=.85,END=24.4;
  const DAMP={ sky:.35,land:.45,white:.2,plain:.5 };   // how dark wet paint is
  const WET=[[0,90],[.1,180],[.22,255]];   // a dab of the pattern: seconds after the brush, how much of the paint is there
  let S=null;

  const plan=(list,[t0,t1,hands])=>schedule(list,t0,t1-t0,hands);
  const lay=(name,layer,y0,y1,list,creep,every)=>{ coat(name,layer,floor(constrain(y0,0,H-2)),ceil(constrain(y1,1,H)),list,DRY[name],creep,every).damp=DAMP[name] || .8;};
  const put=(c,g,op='source-over',a=1)=>{ c.globalCompositeOperation=op;c.globalAlpha=a;c.drawImage(g.canvas,0,0,g.canvas.width,g.canvas.height,0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over';};
  // the pixels of a sheet, n times smaller
  const copy=(g,n)=>{ const v=document.createElement('canvas'),x=v.getContext('2d');v.width=W/n;v.height=H/n;x.imageSmoothingQuality='high';x.drawImage(g.canvas,0,0,v.width,v.height);const d=x.getImageData(0,0,v.width,v.height).data;v.width=0;return d;};

  // ---------- the pencil ----------
  // a line runs a little past its ends
  const past=(a,b)=>{ const k=random(3,11)/(dist(a[0],a[1],b[0],b[1]) || 1);return [a[0]+(a[0]-b[0])*k,a[1]+(a[1]-b[1])*k];};
  function pencil(lines,time,thin,dark) {
    const list=lines.filter(p=>p.length > 1).map(p=>{
      const n=p.length,o=[past(p[0],p[1]),...p.slice(1,-1),past(p[n-1],p[n-2])];
      return Object.assign(track(swing(o,5,.35)),{ w:random(1.2,2.1)*thin,k:dark,id:random(99) });
    }).sort((a,b)=>b.len-a.len);
    S.lines=S.lines.concat(plan(list,time));
  }
  function sketch(t) {
    const c=dc(S.pencil);c.strokeStyle=P('soot');c.lineCap='round';
    alive(S.lines,t).forEach(s=>grow(s,t,(p,q,d)=>{ const v=noise(s.id,d*.03);c.globalAlpha=min(.8,.15+v)*s.k;c.lineWidth=s.w*(.5+v);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();}));   // the hand presses harder here and softer there
    c.globalAlpha=1;
  }

  // ---------- the houses: far pieces first, openings and small things last ----------
  function planHomes(pic) {
    const all=pic.shapes.filter(s=>s.p.length > 1).map(s=>boxOf(s.p)),big=s=>s.thin > 30 && s.w*s.h > 2500;
    const list=[...plan(all.filter(big).map(s=>filled(s,constrain(s.thin*.45,T.homes[3],T.homes[4]))),T.homes),...plan(all.filter(s=>!big(s)).map(s=>filled(s,constrain(s.thin*.8,8,T.small[3]))),T.small)];
    lay('homes',pic.homes,0,H,list);
  }
  // ---------- the wall: wide strokes from side to side, following its top, row under row ----------
  function planWall({ mud,w }) {
    const x0=max(0,w.x0),x1=min(W,w.x1),top=min(w.top(x0),w.top((x0+x1)/2),w.top(x1)),size=T.mud[3],rows=max(2,ceil((w.floorY-top)/(size*.6))),n=ceil((x1-x0)/800),list=[];
    times(rows,r=>times(n,i=>{
      const a=lerp(x0,x1,i/n)-30,b=lerp(x0,x1,(i+1)/n)+30,u=r/(rows-1),pts=listOf(5,k=>{ const x=lerp(a,b,k/4);return [x,lerp(w.top(x)+size*.3,w.floorY-size*.2,u)+random(-8,8)];});
      list.push(brush((r+i) % 2 ? pts.reverse() : pts,size*random(.9,1.1)));
    }));
    lay('mud',mud,top-size,H,plan(list,T.mud));
  }

  // ---------- the white drawings: a thin brush with one hair follows every line ----------
  function pen(p,w) {
    const [x,y]=p[0],s=track(p);
    const q=s.len < w ? track([[x-w/2-2,y],[x+w/2+2,y]]) : s;   // a dot
    return Object.assign(q,{ id:random(99),hairs:[{ o:0,w:w+7,a:1,from:0,to:q.len,dry:random(99) }] });
  }
  function planWhite(pic) {
    let list=pic.white.filter(s=>s.p.length);
    if (list.length > 900) {   // short strokes that lie close together become one
      const out=[];let len=0;
      list.forEach(s=>{
        const a=out[out.length-1],l=track(s.p).len,end=a && a.p[a.p.length-1];
        if (a && len+l < 90 && dist(end[0],end[1],s.p[0][0],s.p[0][1]) < 40) { a.p=a.p.concat(s.p);len+=l;}
        else { out.push({ p:s.p,w:s.w });len=l;}
      });
      list=out;
    }
    // every hand gets its own run of neighbouring strokes
    const pens=list.map(s=>pen(s.p,s.w)),[t0,t1,hands]=T.white,load=s=>70+s.len,part=pens.reduce((sum,s)=>sum+load(s),0)/hands,runs=listOf(hands,()=>[]);let done=0;
    pens.forEach(s=>{ runs[min(hands-1,floor(done/part))].push(s);done+=load(s);});
    lay('white',pic.wall,0,H,[...runs.flatMap(r=>plan(r,[t0,t1,1])),...plan(things(pic),T.things)],1,.12);
  }
  // plants and pots: where the wall changed but no white line runs. A wider brush paints them in
  function things({ mud,wall,white }) {
    const n=12,w=W/n,h=H/n,a=copy(mud,n),b=copy(wall,n),lines=new Set(),list=[],size=T.things[3];
    white.forEach(s=>{ const l=track(s.p);times(ceil(l.len/n)+1,j=>{
      const d=min(l.len,j*n);let i=0;while (i < s.p.length-2 && l.c[i+1] < d) { i++;}
      const p=s.p[i],q=s.p[i+1] || p,k=(d-l.c[i])/(l.c[i+1]-l.c[i] || 1),x=floor(lerp(p[0],q[0],k)/n),y=floor(lerp(p[1],q[1],k)/n);
      times(9,m=>lines.add((y+floor(m/3)-1)*w+x+m % 3-1));
    });});
    const changed=(x,y)=>{ const i=y*w+x,o=i*4;return !lines.has(i) && abs(a[o]-b[o])+abs(a[o+1]-b[o+1])+abs(a[o+2]-b[o+2]) > 45;};
    for (let y=0;y < h;y+=4) {
      let from=-1;
      for (let x=0;x <= w;x++) {
        const hit=x < w && [0,1,2,3].some(k=>y+k < h && changed(x,y+k));
        if (hit && from < 0) from=x;
        if (!hit && from >= 0) { list.push(brush([[from*n-8,y*n+14],[x*n+8,y*n+34]],size));from=-1;}
      }
    }
    return list;
  }

  // ---------- the saree ----------
  // every piece of the cloth with freely laid strokes
  const free=(pic,small,big)=>nextTo(pic.pieces.map(s=>boxOf(s.p))).flatMap(s=>freely(s.p,constrain(s.thin*.5,small,big)));
  // loose first coat: thin paint in the ground colour of the saree, every stroke leaning a little to the pattern under it
  function planLoose(pic) {
    const n=8,d=copy(pic.cloth,n),w=W/n,[, , ,small,big]=T.loose;
    const g=[1,3,5].map(i=>parseInt(pic.ground.slice(i,i+2),16));
    const tone=pts=>{
      const q=[0,0,0,0];
      pts.forEach(([x,y])=>{ const o=(constrain(floor(y/n),0,H/n-1)*w+constrain(floor(x/n),0,w-1))*4;[d[o],d[o+1],d[o+2],1].forEach((c,j)=>{ q[j]+=c;});});
      const k=random(.2,.55);return 'rgb('+g.map((c,i)=>round(lerp(c,q[i]/q[3],k)*random(.95,1.05))).join(',')+')';
    };
    const ys=pic.edgeOfCloth.map(p=>p[1]);
    lay('loose',null,M.min(...ys)-20,M.max(...ys)+20,plan(free(pic,small,big).map(s=>Object.assign(s,{ col:tone(s.p) })),T.loose));
  }
  // the plain colours of the cloth, and last its shadow along the edge
  function planCloth(pic) {
    const edge=pic.edgeOfCloth,n=edge.length,ys=edge.map(p=>p[1]);
    lay('plain',pic.plain,M.min(...ys)-20,M.max(...ys)+20,plan(free(pic,T.plain[3],T.plain[4]),T.plain),1);
    // once round the sides and the foot, a little outside the cloth
    const top=M.min(...ys)+90,cx=edge.reduce((sum,p)=>sum+p[0],0)/n,first=max(0,edge.findIndex(p=>p[1] <= top));
    const rim=listOf(n,i=>edge[(first+i) % n]).filter(p=>p[1] > top).map(p=>[p[0]+(p[0] < cx ? -14 : 14),p[1]+10]);
    if (rim.length > 1) lay('cloth',pic.cloth,0,H,plan([brush(rim,T.shadow[3])],T.shadow),1,.1);
  }
  // the pattern, flower by flower: motifs.js says when every bit is painted. First the grounds (rivers, walls, hills), then what lies on them
  function planPattern({ under,cloth,first,then,half:{ x,y,w,h } }) {
    S.pattern=[[under,first],[cloth,then]].map(([layer,when])=>{
      const from=new Uint32Array(1002),order=new Uint32Array(w*h),mask=mk(w,h);
      when.forEach(v=>{ from[v+1]++;});for (let i=1;i < 1002;i++) { from[i]+=from[i-1];}
      const next=from.slice();when.forEach((v,i)=>{ order[next[v]++]=i;});
      return { layer,mask,x,y,w,h,from,order,im:dc(mask).createImageData(w,h),at:WET.map(()=>1) };
    });
  }
  // a coat of the pattern: its mask fills up in the right order. The paint comes in three steps, so it flows into the paper
  function pattern(c,o,t) {
    const [t0,t1]=T.pattern,{ layer,mask,x,y,w,h,from,order,im,at }=o,k=mixing(),box=[x*2,y*2,w*2,h*2],s=layer.canvas.width/W;let fresh=false;
    WET.forEach(([late,a],n)=>{
      const to=constrain(floor((t-late-t0)/(t1-t0)*1000)+1,1,1001);
      for (let i=from[at[n]];i < from[to];i++) { im.data[order[i]*4+3]=a;fresh=true;}
      at[n]=max(at[n],to);
    });
    if (fresh) dc(mask).putImageData(im,0,0);
    k.globalAlpha=1;k.globalCompositeOperation='copy';k.drawImage(mask.canvas,0,0,w,h,...box);
    k.globalCompositeOperation='source-in';k.drawImage(layer.canvas,...box.map(v=>v*s),...box);
    c.drawImage(MIX.canvas,...box,...box);
  }

  // ---------- give the memory back ----------
  function drop() {
    Object.keys(COATS).forEach(done);
    [S.back,S.pencil,S.loose,...S.pattern.map(o=>o.mask),MIX,...['sky','land','homes','earth','mud','wall','plain','under','cloth','grain'].map(k=>S.pic[k])].forEach(g=>{ if (g) g.remove();});   // a painting that was finished at once has no loose sheet
    S=MIX=TOOTH=null;
  }
  function done(name) { [COATS[name].mask,COATS[name].wet].forEach(c=>{ c.canvas.width=0;});delete COATS[name];}

  // ---------- the plan, in small jobs ----------
  function start(pic) {
    return [
      ()=>{ S={ pic,lines:[],back:mk(W,H),pencil:mk(W,H),loose:null };TOOTH=grain(.8);mixing();},
      ()=>pencil([...pic.lines.homes,...pic.lines.land],T.lineHomes,1,1),()=>pencil(pic.lines.wall,T.lineWall,1,1),()=>pencil(pic.lines.cloth,T.lineCloth,1,1),()=>pencil(pic.lines.folds,T.lineCloth,.7,.4),
      ()=>{
        const horizon=constrain(M.min(H*.6,...pic.lines.land.flatMap(p=>p.map(q=>q[1]))),200,H*.8),[, , ,sky]=T.sky,[, , ,land]=T.land,[, , ,earth]=T.earth;
        lay('sky',pic.sky,0,horizon+sky,plan(across(34,20,horizon+40,sky),T.sky));
        lay('land',pic.land,horizon-land*2,H,plan(across(16,horizon,pic.w.floorY,land),T.land));
        lay('earth',pic.earth,horizon-earth,H,plan(across(18,horizon+60,H-20,earth),T.earth));
      },
      ()=>planHomes(pic),()=>planWall(pic),()=>planWhite(pic),()=>planLoose(pic),()=>planCloth(pic),()=>planPattern(pic)
    ];
  }

  // ---------- one moment ----------
  // a coat that is dry stays on the back sheet. From the houses on it also covers the pencil
  function show(c,name,t) {
    const o=COATS[name];
    if (!o) return;
    uncover(c,o,t);
    if (t < o.end) return;
    uncover(dc(S.back),o,t);
    if (name !== 'sky' && name !== 'land') put(dc(S.pencil),o.layer,'destination-out');
    done(name);
  }
  // the loose coat lies only on the saree, see-through, so the pencil still shows
  function looseCoat(c,t) {
    c.save();path(c,S.pic.edgeOfCloth);c.clip();
    if (COATS.loose && t >= COATS.loose.end) { S.loose=mk(W,H);uncover(dc(S.loose),COATS.loose,t);done('loose');}
    if (S.loose) put(c,S.loose,'multiply',LOOSE);
    else { c.globalCompositeOperation='multiply';c.globalAlpha=LOOSE;uncover(c,COATS.loose,t);}
    c.restore();
  }
  function draw(c,t) {
    const pic=S.pic,last=t >= END,fade=1-soft(T.fade[0],T.fade[1],t);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    if (last) put(c,pic.cloth);
    else {
      c.fillStyle=PAPER;c.fillRect(0,0,W,H);put(c,S.back);
      ['sky','land'].forEach(k=>show(c,k,t));
      sketch(t);if (fade) put(c,S.pencil,'multiply',fade);
      ['homes','earth','mud','white'].forEach(k=>show(c,k,t));
      if (COATS.plain) looseCoat(c,t);   // later it lies hidden under the plain colours
      show(c,'plain',t);if (t > T.pattern[0]) S.pattern.forEach(o=>pattern(c,o,t));
      // no wet paint above the saree
      c.save();c.beginPath();c.rect(0,M.max(...pic.edgeOfCloth.map(p=>M.min(p[1],pic.w.top(p[0]))))+70,W,H);[0,-6].forEach(d=>{ pic.edgeOfCloth.forEach(([x,y],i)=>i ? c.lineTo(x,y+d) : c.moveTo(x,y+d));c.closePath();});c.clip();show(c,'cloth',t);c.restore();
    }
    paper(c,pic,t);
    if (last) drop();
    return last;
  }
  // stains, the bare edge of the sheet and its grain lie over everything
  function paper(c,pic,t) { put(c,pic.stains,'source-over',soft(T.stains[0],T.stains[1],t));pic.edge(c,soft(T.edge[0],T.edge[1],t));put(c,pic.grain,'multiply'); }
  const whole=(c,pic)=>{ put(c,pic.cloth);paper(c,pic,END);};
  return { start,draw,whole,END,PATTERN:T.pattern };
})();

// ---------- which saree: ground (and how dark), three inks, two possible borders ----------
const CLOTHS=[
  ['cream',0,'red','moss','brass','moss red'],['plum',.2,'straw','rose','cream','brick moss'],['straw',0,'red','moss','plum','red plum'],['moss',.1,'cream','rose','brass','red brick'],
  ['brass',.05,'red','plum','cream','plum red'],['cream',0,'plum','moss','rose','plum moss'],['red',.18,'straw','cream','rose','brick moss'],['rose',0,'brick','cream','red','red moss']
];
function inks([g,deep,a,b,c,hem]) {
  const ground=mixc(P(g),P('brick'),deep),dark=lum(ground) < .45;
  return { hem:hem.split(' '),g:ground,a:P(a),b:P(b),c:P(c),dark,l:mixc(P('cream'),'#F3EADB',.4),d:mixc(P('brick'),P('soot'),.35) };
}
function tilesFor(I) {
  const T=mk(480,480),U=mk(1440,1440),kinds=shuffle(NAMES),deep=mixc(lum(I.a) < lum(I.b) ? I.a : I.b,P('brick'),.3),pale=mixc(P('cream'),lum(I.c) > .5 ? I.c : I.g,.25);
  const far=(h,g)=>abs(lum(h)-lum(g)) > .22 ? h : lum(g) > .5 ? mixc(h,P('brick'),.6) : mixc(h,P('cream'),.6);
  const out=[pale,deep,mixc(I.g,P(I.dark ? 'cream' : 'brick'),.16),mixc(P('red'),P('brick'),.35)].map((g,i)=>{ const p=far([I.a,I.c,I.b,P('brass')][i],g),q=far([I.b,I.a,I.c,P('cream')][i],g);I.hues.push(g,p,q);return swatch(kinds[i],g,p,q,T,U);});
  T.remove();U.remove();return out;
}

// ---------- how easy is a woman to find? ----------
// LEAST = a woman under this score is painted again, at most STEPS times: each time MORE show and LESS of the pattern over her, never above MOST show
const LEAST=11.8,STEPS=6,MORE=.1,LESS=.15,MOST=1.5,PEEK=110;
const peek=Object.assign(document.createElement('canvas'),{ width:PEEK,height:PEEK }).getContext('2d',{ willReadFrequently:true });
// her square on the flat cloth: centre and half side
const around=({ x,y,s=1,rot=0 },half=250)=>({ x:x+Math.sin(rot)*135*s,y:y-Math.cos(rot)*135*s,r:half*s });
const LINEAR=Array.from({ length:256 },(_,i)=>i < 11 ? i/3294.6 : ((i/255+.055)/1.055)**2.4),labF=v=>v > .008856 ? Math.cbrt(v) : 7.787*v+16/116;
function toLab(d,i) {
  const r=LINEAR[Math.round(d[i])],g=LINEAR[Math.round(d[i+1])],b=LINEAR[Math.round(d[i+2])],y=labF(.2126*r+.7152*g+.0722*b);
  return [116*y-16,500*(labF((.4124*r+.3576*g+.1805*b)/.9505)-y),200*(y-labF((.0193*r+.1192*g+.9505*b)/1.089))];
}
// box blur, across and then down
function blurred(d,n,r) {
  const pass=(from,step,row)=>{ const to=new Float32Array(from.length);for (let i=0;i < from.length;i++) { if (i % 4 === 3) continue;const at=Math.floor((i>>2)/step) % n;let sum=0;for (let j=-r;j <= r;j++) { sum+=from[i+(Math.min(n-1,Math.max(0,at+j))-at)*step*4];}to[i]=sum/(2*r+1);} return to;};
  return pass(pass(d.subarray(0,n*n*4),1),n);
}
// compares the cloth without and with her inside her shapes, at the size on screen. tone = seen from a distance, fine = close up, a busy pattern hides more
// the bare cloth is read once; gives back score(after)
function findable(before,shapes,o,k) {
  const { x,y,r }=around(o),n=Math.round(constrain(2*r*k,40,PEEK)),t=n/(2*r),wide=Math.max(1,Math.round(n/40));
  const read=g=>{ peek.setTransform(1,0,0,1,0,0);peek.clearRect(0,0,n,n);peek.imageSmoothingQuality='high';peek.drawImage(g.canvas,x-r,y-r,2*r,2*r,0,0,n,n);return peek.getImageData(0,0,n,n).data;};
  const a=read(before),A=blurred(a,n,wide),soft=blurred(a,n,1),inside=[];
  peek.setTransform(t,0,0,t,(r-x)*t,(r-y)*t);
  let sum=0,squares=0;
  times(n*n,p=>{
    if (a[p*4+3] < 255 || !peek.isPointInPath(shapes,p % n+.5,Math.floor(p/n)+.5)) return;
    const l=toLab(soft,p*4)[0];inside.push(p*4);sum+=l;squares+=l*l;
  });
  const count=inside.length,busy=Math.sqrt(Math.max(0,squares/count-(sum/count)**2)),was=inside.map(i=>[toLab(A,i),toLab(a,i)[0]]);
  return after=>{
    const b=read(after),B=blurred(b,n,wide);
    const seen=inside.reduce((total,i,j)=>{ const [u,l]=was[j],v=toLab(B,i);return total+Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2])+Math.abs(l-toLab(b,i)[0]);},0);
    return count ? seen/count/(1+busy/20) : LEAST;
  };
}

// ---------- the flat saree: the field with its design, woven borders, the end piece. upright = the end piece is below, over = the part that lies on the wall ----------
function weaveSaree(design,z,I) {
  const { w,h,upright,over,k }=z;
  const g=mk(w,h),c=dc(g),bw=pick([random(34,52),random(64,90),random(96,124)]),end=upright ? (design === 'giant' ? random(80,110) : random(110,190)) : random(130,300),edge=pick(['temple','lines','scallop','tile']),flip=random() < .5,hem=mixc(P(pick(I.hem)),P('brick'),random(.2,.45)),gold=mixc(P('brass'),P('straw'),random()),tip=random([26,38,70]);
  I.hues=[I.g,I.a,I.b,I.c,I.d,I.l,hem,gold];z.hues=I.hues;z.plain={ field:I.g,border:hem };   // the colours of this cloth, for the brush
  const tiles=tilesFor(I),golds=zari(hem);I.tiles=tiles.map(t=>t.canvas);
  const R=upright ? { x:bw,y:over*.9,w:w-2*bw,h:h-end-over*.9 } : { x:flip ? end : bw,y:over*.9,w:w-end-bw,h:h-bw-over*.9 };
  c.fillStyle=I.g;c.fillRect(0,0,w,h);
  const jobs={ stand:shuffle(Women.STAND),sit:shuffle(Women.SIT) };
  c.save();let women=Designs[design](c,R,I);c.restore();
  c.save();c.translate(0,2*R.y);c.scale(1,-1);c.drawImage(g.canvas,0,R.y,w,R.y,0,R.y,w,R.y);c.restore();   // the cloth goes on behind the wall
  women=women.map((w,i)=>{ const list=jobs[w.job];return list ? { ...w,job:list[(design === 'rows' ? floor(w.y/40) : i) % list.length] } : w;});   // in rows every line shares one job
  if (design === 'ring') women.forEach(o=>{ if (o.job === 'hang') o.job='sweep';});   // no room for a washing line on the round hill
  // nobody may lose her head at the edge of the field
  z.pieces=[{ r:upright ? [0,h-end,w,end] : [flip ? 0 : w-end,0,end,h],dir:upright ? 0 : 90,kind:'border' },...(upright ? [[0,0,bw,h-end],[w-bw,0,bw,h-end]] : [[flip ? w-bw : 0,0,bw,h-bw],[flip ? end : bw,h-bw,w-end-bw,bw]]).map((r,i)=>({ r,dir:upright || !i ? 90 : 0,kind:'border' })),{ r:[R.x,0,R.w,R.y+R.h],dir:90,kind:'field' }];   // for the brush
  const giant=design === 'giant',high=w=>({ water:365,wood:345,hang:365 })[w.job] || (Women.SIT.includes(w.job) ? 185 : 285),inside=o=>{ const l=high(o)*o.s,a=(o.rot || 0)-HALF_PI,x=o.x+cos(a)*l,y=o.y+sin(a)*l;return x > R.x+20 && x < R.x+R.w-20 && y > over+14 && y < R.y+R.h-6 && o.x > R.x+70*o.s && o.x < R.x+R.w-70*o.s;};
  if (giant) women.forEach(w=>{ w.y=min(w.y,R.y+R.h-20);w.s=min(w.s,(w.y-over-30)/high(w));});
  else {
    women.forEach(o=>{ if (!o.rot) o.s=min(o.s,max(o.s*.65,(o.y-over-24)/high(o)));});
    if (women.some(inside)) women=women.filter(inside);
  }
  // a border: deep band, woven gold, pointed temples into the field. len along, dep across; m puts it in place
  const za=golds.canvas,band=(m,len,dep,outer=true)=>{
    c.save();c.transform(...m);c.fillStyle=hem;c.fillRect(0,0,len,dep);
    const tiled=edge === 'tile' && outer,n1=max(1,floor(dep*.5/33.6)),p=c.createPattern(tiled ? I.tiles[3] : za,'repeat');p.setTransform(new DOMMatrix(tiled ? [.9,0,0,.9,0,dep*.2] : [2.1,0,0,2.1,0,dep*.24]));c.fillStyle=p;c.fillRect(0,dep*(tiled ? .2 : .24),len,tiled ? dep*.6 : 33.6*n1);
    [[.06,5],[.15,2],[.84,3],[.95,6]].forEach(([k,h])=>{ c.fillStyle=gold;c.fillRect(0,dep*k,len,h);});
    if (outer && edge !== 'lines') { const big=edge === 'temple' ? tip : 64,n=round(len/big),d=len/n;times(n,i=>{ const x=i*d,h=big*(edge === 'temple' ? .95 : .46)+random(-2,2);
      c.fillStyle=hem;if (edge === 'temple') path(c,[[x+1,dep],[x+d-1,dep],[x+d/2,dep+h]]);else { c.beginPath();c.ellipse(x+d/2,dep,d*.47,h,0,0,PI);}c.fill();
      c.fillStyle=gold;c.beginPath();c.arc(x+d/2,dep+h+5,2.6,0,7);c.fill();if (edge !== 'temple') { c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.ellipse(x+d/2,dep,d*.32,h*.62,0,0,PI);c.stroke();}});}
    c.restore();
  };
  const endPiece=(m,len,dep)=>{   // the pallu: the richest end of a saree
    c.save();c.transform(...m);const p=c.createPattern(I.tiles[1],'repeat');p.setTransform(new DOMMatrix([1.2,0,0,1.2,0,0]));c.fillStyle=p;c.fillRect(0,0,len,dep);c.restore();
    band([...m.slice(0,4),m[4],m[5]],len,dep*.3,false);
    const k=dep*.62;band([m[0],m[1],m[2],m[3],m[4]+m[2]*k,m[5]+m[3]*k],len,dep*.38);
  };
  if (upright) { endPiece([1,0,0,-1,0,h],w,end);band([0,1,1,0,0,0],h,bw);band([0,1,-1,0,w,0],h,bw);}
  else { endPiece(flip ? [0,1,1,0,0,0] : [0,1,-1,0,w,0],h,end);band(flip ? [0,1,-1,0,w,0] : [0,1,1,0,0,0],h,bw);band([1,0,0,-1,0,h],w,bw);}
  // the women, in the same cloth and the same paint. show = how easy they are to find: a little easier when the saree is small, a little harder on a pale one
  const flat=mk(w,h),f=dc(flat),bare=mk(w,h),L=lum(I.g),show=((giant ? .5 : .85)+max(0,.68-k)*(giant ? .8 : 2.1))*(L > .6 ? .8 : 1),own=[I.a,I.b,I.c,I.d];f.drawImage(g.canvas,0,0);dc(bare).drawImage(g.canvas,0,0);
  // her skin and hair lean towards the nearest colour of the cloth, and are never much darker or lighter than the ground: hard to see on every cloth, but never gone
  const lookAt=show=>({ cloth:bare.canvas,light:mixc(I.l,I.g,I.dark ? .4 : .6),dark:mixc(I.d,P('soot'),I.dark ? .4 : 0),tone:P(I.dark ? 'soot' : 'brick'),tint:.09,turn:.14,cover:.4+.4*show,show,near:col=>{
    const k=mixc(own.reduce((p,q)=>abs(lum(q)-lum(col)) < abs(lum(p)-lum(col)) ? q : p),col,.6*show),l=lum(k),d=l-L,up=d > 0 || L < .45 && lum(col) > .2,far=(up ? 1 : -1)*constrain(abs(d),.1,.32*show),to=L+far;   // skin is lighter than a dark cloth: dark arms look like stains
    if (far*d > 0 && abs(far) < abs(d)) return mixc(k,I.g,1-far/d);
    const end=far < 0 ? '#120807' : P('cream');return mixc(k,end,constrain((to-l)/(lum(end)-l || 1),0,1));
  } });
  const looks=women.map(()=>lookAt(show)),painted=women.map((o,i)=>Women.paint(c,o,looks[i]));
  // and here and there she is lost in the pattern
  f.globalCompositeOperation='destination-in';f.imageSmoothingQuality='high';f.drawImage(cloud(3.2-2*show,0,.1),0,0,w,h);c.drawImage(flat.canvas,0,0);
  // a woman the cloth has swallowed is painted again, a little clearer. Only her square is redone: the bare cloth, the women in it in the same order, the pattern over them
  f.globalCompositeOperation='destination-out';f.globalAlpha=LESS;
  women.forEach((o,i)=>{
    const { x,y,r }=around(o,290),score=findable(bare,painted[i].shapes,o,k);
    for (let n=1;n <= STEPS && score(g) < LEAST;n++) {
      looks[i]=lookAt(min(show+MORE*n,max(show,MOST)));f.fill(painted[i].shapes);
      c.save();c.beginPath();c.rect(floor(x-r),floor(y-r),ceil(2*r),ceil(2*r));c.clip();c.drawImage(bare.canvas,0,0);
      women.forEach((q,j)=>{ const b=around(q,290);if (abs(b.x-x) < b.r+r && abs(b.y-y) < b.r+r) painted[j].draw(looks[j]);});
      c.drawImage(flat.canvas,0,0);c.restore();
    }
  });
  z.women=women.map((o,i)=>({ o,shapes:painted[i].shapes }));   // for the notes
  z.bare=bare;[flat,golds,...tiles].forEach(t=>t.remove());return g;
}

// ---------- Mandana, the white chalk paintings women in Rajasthan make on mud walls and floors ----------
// gives back the strokes, for the brush
function whitePaint(c,w,z) {
  const g=mk(W,H),x=dc(g),x0=max(0,w.x0),x1=min(W,w.x1),low=round(min(...[x0,W/2,x1].map(w.top))),h=w.floorY-low;
  const strokes=Walls.front(x,{ x0,x1,h,keep:[z.x0,z.x1] });
  // rough mud shows through a little, and the bands follow the top of the wall
  x.globalCompositeOperation='destination-out';x.imageSmoothingQuality='high';x.drawImage(cloud(0,.3,.3),0,0,W,H);
  c.save();times(W/8,i=>c.drawImage(g.canvas,i*8,0,8,h,i*8,w.top(i*8),8,w.floorY-w.top(i*8)));c.restore();g.remove();
  return strokes.map(o=>({ w:o.w,p:o.p.map(([x,y])=>[x,w.top(x)+y/h*(w.floorY-w.top(x))]) }));
}

// ---------- the saree on the wall, in steps. o = the hanging cloth: the cloth alone (g), its plain colours and its cells ----------
function layCloth(c,o,w) {
  const [x,y,wd,ht]=o.box;o.F=sheetOf(wd,ht);
  const front=()=>{ c.beginPath();c.moveTo(0,H);times(97,i=>c.lineTo(i*20,w.top(i*20)-(i*20 > w.x0 && i*20 < w.x1 ? 6 : -400)));c.lineTo(W,H);c.closePath();};
  return [...o.steps,...soak(o.g,x,y,wd,ht,1,.35,o.F),()=>{   // its shadow on the wall is one flat wash, away from the sun
    c.save();front();c.clip();c.shadowColor=rgba(P('brick'),.5);c.shadowBlur=3;c.shadowOffsetX=-15*w.light+W*2;c.shadowOffsetY=9;c.drawImage(o.g.canvas,-W*2,0);c.restore();
    c.drawImage(o.g.canvas,0,0);
  }];
}
// the hanging cloth before its pattern, at half size: plain = only the ground colours of the saree, under = with its rivers, walls and hills.
// moments = when is every pixel painted? first = the ground, then = the pattern on it: 0 = nothing to paint, 1 to 1000 = from the first dab to the last. The watercolour has moved the pixels a little: so do we
function unpainted({ half:{ x,y,w,h },box,cell,dark,F:{ fa,fb } },m,z) {
  const rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),field=rgb(z.plain.field),hem=rgb(z.plain.border),[fx,,fw,fh]=z.pieces[3].r.map(v=>v*z.k/2),first=new Uint16Array(w*h),then=new Uint16Array(w*h);
  const sheet=colour=>{ const g=mk(W/2,H/2),im=dc(g).createImageData(w,h);for (let i=0;i < w*h;i++) { if (cell[i] >= 0) { Drape.shaded(im.data,i*4,colour(cell[i]),dark[i]);im.data[i*4+3]=255;}} dc(g).putImageData(im,x,y);watercolour(g,x,y,w,h,.5);return g;};
  times(h,j=>{ let last=-1;for (let i=0;i < w;i++) {
    const a=M.min(box[2]-1,M.max(0,(i+x)*2-box[0])),b=M.min(box[3]-1,M.max(0,(j+y)*2-box[1])),o=b*box[2]+a,c=cell[M.min(h-1,M.max(0,M.round(j+fb[o]/2)))*w+M.min(w-1,M.max(0,M.round(i+fa[o]/2)))],k=j*w+i;
    if (c >= 0) last=c;
    if (last < 0 || c < 0 && cell[k] < 0) continue;
    then[k]=1+M.round(m.t[last]*999);if (m.tu[last] >= 0) first[k]=1+M.round(m.tu[last]*999);
  }});
  return { plain:sheet(c=>{ const u=c % m.w,v=c/m.w|0;return u >= fx && u < fx+fw && v < fh ? field : hem;}),under:sheet(c=>[m.under[c*3],m.under[c*3+1],m.under[c*3+2]]),first,then,half:{ x,y,w,h } };
}

// ---------- the finish: light and dark stains, bare paper above and below the paint, the grain of the paper ----------
function finish() {
  const stains={ canvas:cloud(.3,.22,.035) },edges=[[0,1],[H,-1]].map(([y,d])=>{ const id=random(99);return { y,d,p:listOf(162,i=>[i*12-6,y+d*(6+26*noise(id,i*.045)+9*noise(id+9,i*.4))]) };});   // the brush stopped a little before the end of the sheet
  const edge=(c,a)=>edges.forEach(({ y,d,p })=>{ c.fillStyle=PAPER;path(c,[[-6,y-d*20],...p,[W+6,y-d*20]]);c.fill();c.strokeStyle=rgba(P('brick'),.22*a);c.lineWidth=2.5;c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]+d));c.stroke();});
  const t=document.createElement('canvas'),n=256,r=Float32Array.from({ length:n*n },()=>Math.random()),at=(a,b)=>(r[(b&255)*n+(a&255)]+r[(b&255)*n+(a+1&255)]+r[(b+1&255)*n+(a&255)]+r[(b+1&255)*n+(a+1&255)])/4;t.width=t.height=n;const tc=t.getContext('2d'),ti=tc.createImageData(n,n);
  times(n*n,i=>{ const a=i % n,b=i/n|0,q=246+(at(a,b)-at(a+1,b+1))*32;ti.data.set([q,q,q-2,255],i*4);});tc.putImageData(ti,0,0);
  const grain=mk(W,H),c=dc(grain);c.fillStyle=c.createPattern(t,'repeat');c.fillRect(0,0,W,H);
  return { stains,edge,grain };
}

// ---------- the states of the painting: every sheet is the picture so far, so the brush only has to uncover the next one ----------
const smaller=g=>{ const o=mk(W/2,H/2),c=dc(o);c.imageSmoothingQuality='high';c.drawImage(g.canvas,0,0,W/2,H/2);return o;};
// a layer laid on what was there before (nothing = white paper)
function state(under,top,k=1) {
  const g=mk(W*k,H*k),c=dc(g);c.imageSmoothingQuality='high';
  if (under) c.drawImage(under.canvas,0,0,W*k,H*k);else { c.fillStyle=PAPER;c.fillRect(0,0,W,H);}
  if (top) c.drawImage(top.canvas,0,0,W*k,H*k);
  return g;
}
// what will be painted later stays bare paper
function spare(g,cloth,body=[]) {
  const c=dc(g);c.save();c.setTransform(g.width/W,0,0,g.width/W,0,0);c.globalCompositeOperation='destination-out';
  body.forEach(p=>{ path(c,p);c.fill();});times(3,()=>c.drawImage(cloth.canvas,0,0,W,H));c.restore();
}
// the pencil lines, the strokes of the white drawings and the pieces of the saree: only what is not hidden behind something else.
// The women are never sketched: they only come with the colours of the cloth, so nothing gives them away
function sketchOf(w,z,pic) {
  const { at,edge,folds }=Drape.sketch(w,z),side=(a,b)=>listOf(13,i=>at([lerp(a[0],b[0],i/12),lerp(a[1],b[1],i/12)])),[x,y,a,b]=z.pieces[3].r,l=pic.lines;
  const behindCloth=([x,y])=>{ const t=y-w.top(x);return t > -z.T && t < z.long+10 && x > z.left(t) && x < z.right(t);},behindWall=([x,y])=>x > w.x0 && x < w.x1 && y > w.top(x)-w.thick;
  const seen=(lines,hidden)=>lines.flatMap(p=>{ const parts=[[]];p.slice(1).forEach((b,i)=>{ const a=p[i],n=max(1,ceil(dist(a[0],a[1],b[0],b[1])/12));times(n+1,k=>{ const q=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)];if (hidden(q)) { if (parts[0].length) parts.unshift([]);}else parts[0].push(q);});});return parts.filter(q=>q.length > 2);});
  l.homes=seen(l.homes,q=>behindWall(q) || behindCloth(q));l.land=seen(l.land,q=>behindWall(q) || behindCloth(q));l.wall=seen(l.wall,behindCloth);
  l.folds=folds.map((f,i)=>i < folds.length-2 ? f : f.slice(0,ceil(f.length*.4)));l.cloth=[edge,side([x,0],[x,y+b]),side([x+a,0],[x+a,y+b]),side([x,y+b],[x+a,y+b])];
  return Object.assign(pic,{ w,z,edgeOfCloth:edge,white:pic.white.filter(o=>!o.p.every(behindCloth)),
    pieces:z.pieces.map(({ r:[x,y,a,b],dir,kind })=>({ dir,kind,p:[...side([x,y],[x+a,y]),...side([x+a,y],[x+a,y+b]),...side([x+a,y+b],[x,y+b]),...side([x,y+b],[x,y])] })) });
}

// ---------- the picture ----------
// scenes, walls, colours and places are dealt in turn: a scene comes back only after all the others
const SCENES=['giant','street','waves','ring','tree','rows','garden','river'],deal=(list,i)=>list[i % list.length];
const SPOTS=[.9,.1,.55,1,.3,0,.75],TOPS=[400,205,545,300,470,240],WIDE=[1080,1300,1000,1160,1400,1040];
// the wall: where it begins and ends (0 and 1 = the sides of the picture). It always runs out of the picture on the left, the right or both, never a lone block
const LENGTHS=[[-.1,1.1],[-.1,.72],[.28,1.1],[-.1,1.1],[-.1,.64],[.12,1.1],[-.1,1.1],[-.1,.88],[.36,1.1],[-.1,.8],[.2,1.1]],MUDS=[['wood','brick',.35],['clay','brick',.55],['red','brick',.6],['wood','clay',.25],['clay','wood',.5]];
function wallOf(n) {
  const y=deal(TOPS,n)+random(-14,14),lean=random(-.014,.014),id=random(99),[a,b]=deal(LENGTHS,n).map(t=>t > 0 && t < 1 ? t*W+random(-50,50) : t*W),[p,q,t]=deal(MUDS,n*2+floor(n/5));
  return { top:x=>y+(x-W/2)*lean+(noise(id,x*.0035)-.5)*26,eye:lerp(370,y,.35),thick:random(30,44),floorY:random(925,968),x0:a,x1:b,kind:deal(['mud','brick','mud','stone'],n),mud:mixc(P(p),P(q),t),light:random([-1,1]) };
}
// the picture in small jobs, one per frame, so the page never freezes. A job may bring its own smaller jobs.
// still = only the finished picture, for the page: without the sheets that the brush needs.
function plan(n,still) {
  const design=deal(SCENES,n),way=deal(CLOTHS,n*3+floor(n/8)),at=deal(SPOTS,n),pic={ lines:{} },I=inks(way);   // I = the colours of the cloth
  let w,z,s,F,a,b,wall,cloth,hung;
  return [()=>{ randomSeed(n*7919+13);noiseSeed(n);w=wallOf(n);about=[way[0],way[2],'over a '+w.kind+' wall'];z=Drape.hang(w,{ at,wide:min(deal(WIDE,n),(min(W,w.x1)-max(0,w.x0))*.74),long:min(w.floorY-w.top(W/2)-random(56,110),random(470,600)) });z.upright=n % 2 === 0;},()=>{ s=weaveSaree(design,z,I);},
    // the land, then the homes on it
    ()=>{ a=mk(W,H);const part=()=>still ? null : smaller(a),land=Place.behind(a,w,()=>{ pic.sky=part();});pic.land=part();const home=Houses.behind(a,w);Object.assign(pic.lines,{ land:land.lines,homes:home.lines });pic.shapes=home.shapes;F=sheetOf(W,H);},
    ()=>soak(a,0,0,W,H,1.8,.55,F),
    ()=>{ pic.homes=state(null,a);a.remove();F=still ? null : halfOf(F,W,H);},
    ...(still ? [] : ['sky','land']).map(k=>()=>{ a=pic[k];watercolour(a,0,0,W/2,H/2,1.8,.55,F);pic[k]=state(null,a,.5);a.remove();}),
    // the wall twice: without and with its white drawings
    ()=>{
      const earth={ x0:max(0,w.x0),x1:min(W,w.x1),y:w.floorY+8,h:H-w.floorY-18,keep:[z.x0,z.x1] },build=c=>{ const g=mk(W,H);randomSeed(n*7919+14);pic.white=[];wall=Place.wall(g,w,x=>{ pic.wallWhite=whitePaint(c || x,w,z);pic.white.push(...pic.wallWhite);},x=>pic.white.push(...Walls.floor(c || x,earth)));return g;};
      if (!still) { const none=mk(1,1),g=build(dc(none));a=smaller(g);g.remove();none.remove();}
      b=build();F=sheetOf(W,H);
    },
    ()=>soak(b,0,0,W,H,1,.6,F),
    ()=>{ F=still ? null : halfOf(F,W,H);},
    ()=>{ if (!still) { watercolour(a,0,0,W/2,H/2,1,.6,F);pic.mud=state(pic.homes,a);a.remove();}pic.wall=state(pic.homes,b);b.remove();F=null;},
    ()=>{ pic.cloth=state(pic.wall);hung=Drape.over(s,w,z);cloth=hung.g;s.remove();return layCloth(dc(pic.cloth),hung,w);},
    ...(still ? [()=>{ ready=Object.assign(pic,finish());}] : [
      ()=>{
        notes=Notes.saree(pic,w,z,hung);   // where the notes point (before white drawings behind the cloth are dropped)
        Object.assign(pic,finish());pic.earth=state(pic.mud);
        const ground=[...listOf(40,i=>[i*50-10,w.floorY+4+noise(i*.4,7)*36]),[W+40,H+40],[-40,H+40]];
        ['sky','land','homes'].forEach(k=>spare(pic[k],cloth,[...wall.body,ground]));spare(pic.earth,cloth,wall.body);['mud','wall'].forEach(k=>spare(pic[k],cloth));cloth.remove();
        pic.lines.wall=wall.lines;pic.ground=I.g;pic.body=wall.body;sketchOf(w,z,pic);
      },
      // the saree without its pattern, and the order in which the pattern is painted
      ()=>{ a=Motifs.when(hung.bare,hung.src,hung.sw,hung.sh,z.pieces.map(p=>({ ...p,r:p.r.map(v=>v*z.k) })),z.hues,z.plain);score=Score.saree(hung,z,a,...Painting.PATTERN);},
      ()=>{ Object.assign(pic,unpainted(hung,a,z));hung=a=null;return Painting.start(pic);}
    ])];
}

// ---------- for the page (taj.js) ----------
let clock=0,done=true,ready=null,notes=[],score=null,about=[];   // ready = the finished picture of a still one, about = its two main colours and where it hangs
// all sheets back to the computer, also those of a picture that was interrupted
function free() { made.forEach(g=>{ if (g.canvas) g.remove();});made.clear();COATS={};MIX=TOOTH=ready=null; }
const steps=(seed,still)=>{ free();clock=0;done=false;notes=[];score=null;return plan(seed,still);};
// one frame. Gives back true when the painting is finished: then it stays
function draw(c) {
  if (ready) { Painting.whole(c,ready);free();done=true;}
  if (done) return true;
  clock+=min(deltaTime,300)/1000*CONFIG.speed;   // a slow computer skips a little instead of painting slower
  return done=Painting.draw(c,STILL ? Painting.END : clock);
}
const end=c=>{ clock=Painting.END;draw(c);};   // the rest at once, for somebody who leaves early
return { steps,draw,finish:end,free,motifs:Walls.motifs,notes:()=>notes,score:()=>score,about:()=>about,now:()=>clock };
})();
