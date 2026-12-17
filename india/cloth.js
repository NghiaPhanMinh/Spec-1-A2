// noprotect
const M=Math;
// India, part 2: cloth and paint tools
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
  const x0=M.min(...xs),y0=M.min(...ys),bw=M.max(...xs)-x0,bh=M.max(...ys)-y0;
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
    const nx=a[1]-b[1],ny=b[0]-a[0],l=M.hypot(nx,ny);
    times(n,i=>{ const t=i/n,o=random(-amp,amp)+sin(t*9+random())*amp*.6;out.push([lerp(a[0],b[0],t)+nx/l*o,lerp(a[1],b[1],t)+ny/l*o]);});
  };
  edge([x0,y0],[x1,y0],24);edge([x1,y0],[x1,y1],10);edge([x1,y1],[x0,y1],24);edge([x0,y1],[x0,y0],10);
  return out;
}

// soft cloudy patches, like pigment settling in wet paper
function cloud(light,dark,sc) {
  const cv=document.createElement('canvas'),x=cv.getContext('2d'),im=x.createImageData(192,108),ns=random(99);
  cv.width=192;cv.height=108;noiseDetail(5,.55);
  times(20736,i=>{ const v=noise(i % 192*sc+ns,floor(i/192)*sc)-.5;im.data.set(v > 0 ? [239,230,216,v*light*510] : [60,36,28,-v*dark*510],i*4);});
  noiseDetail(4,.5);x.putImageData(im,0,0);return cv;
}
function mottle(c,light,dark,sc) { c.imageSmoothingQuality='high';c.drawImage(cloud(light,dark,sc),0,0,W,H); }
// fold shading: brushed warm shadows, uneven along the fold
function makeFolds() {
  if (STR.length) return;
  const D='rgba(92,56,52,',Lt='rgba(255,248,236,';
  STR=[0,1,2,3].map(v=>{
    const cv=document.createElement('canvas'),c=cv.getContext('2d'),gr=c.createLinearGradient(0,0,64,0),hp=.22+v*.1;
    cv.width=64;cv.height=4;
    [[0,D+'.58)'],[.12,D+'.22)'],[hp,Lt+'.14)'],[hp+.2,Lt+'0)'],[.9,D+'.38)'],[1,D+'.55)']].forEach(([s,col])=>gr.addColorStop(s,col));
    c.fillStyle=gr;c.fillRect(0,0,64,4);return cv;
  });
}
// ---------- drape: one piece of pleated cloth ----------
// o: y0 y1 xl(t) xr(t) pat n round horiz fixed mask torn shade alpha thread far (lies on the ground: the pattern gets smaller far away)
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
  if (tg === L.bld) SHAPES.push(o.mask || Array.from({ length:30 },(_,i)=>{ const t=(i < 15 ? i : 29-i)/14;return [(i < 15 ? xl : xr)(t),lerp(y0,y1,t)];}));
  const bx0=max(0,floor(M.min(...xs))-2),by0=max(0,floor(M.min(...ys))-2),bx1=min(W,ceil(M.max(...xs))+2),by1=min(H,ceil(M.max(...ys))+2),bw=bx1-bx0,bh=by1-by0;
  c.clearRect(bx0,by0,bw,bh);c.save();c.beginPath();c.rect(bx0,by0,bw,bh);c.clip();c.save();
  if (o.horiz) c.transform(0,1,1,0,0,0);
  // pleats: uneven widths, edges wander down the cloth
  const u=[0],ox=[],sw0=[],oy=[],sv=[],wm=M.max(...[0,.25,.5,.68,.85,1].map(t=>xr(t)-xl(t)))*(ro ? 1.35 : 1.06),o0=2*floor(random(240));let run=random(480);
  times(n,j=>{ u.push(u[j]+random(.5,1.6));oy.push(fx ? 0 : o0+2*floor(random(5)));sv.push(floor(random(4)));});
  times(n,j=>{ sw0.push(min(470,(u[j+1]-u[j])/u[n]*wm));ox.push(run % 480);run += sw0[j]+5;});
  let row=0;
  for (let y=y0;y < y1;y += 2) {
    const t=(y-y0)/(y1-y0),a=xl(t),w=xr(t)-a;row=o.far ? row+2*sw0[0]/w : y-y0;
    const bx=u.map((v,j)=>{ let f=v/u[n];if (ro) f=(sin((f-.5)*PI)+1)/2;return a+w*f+(j && j < n ? (noise(j*7.3+ns,y*.004)-.5)*w/n*.9 : 0);});
    for (let j=0;j < n;j++) {
      const xa=bx[j],pw=bx[j+1]-xa;if (pw < .5) continue;
      const sw=fx ? pw : sw0[j],xw=xa+(noise(j*5.1+ns,y*.05)-.5)*(fx ? 2.6 : 1.4);
      const sx=fx ? 0 : ox[j];
      for (let x=0;x < (fx ? pw : 1);x += 480) c.drawImage(pat,sx,(oy[j]+row) % (o.far ? 478 : 480),fx ? min(480,pw-x) : sw,2,xw+x,y,(fx ? min(480,pw-x) : pw)+.7,2.5);
      c.globalAlpha=M.max(0,M.min(1,(o.shade || 1)*(.1+1.25*noise(j*3.1+ns,y*.012))));
      c.drawImage(STR[sv[j]],0,0,64,4,xa,y,pw+.7,2.5);c.globalAlpha=1;
    }
  }
  c.restore();
  if (ro) {
    const gr=c.createLinearGradient(bx0,0,bx1,0);
    [[0,.3],[.2,.02],[.3,0],[.62,0],[1,.36]].forEach(([s,a])=>gr.addColorStop(s,'rgba(50,30,24,'+a+')'));
    c.fillStyle=gr;c.fillRect(bx0,by0,bw,bh);
  }
  // cut the cloth to its outline (in Safari this is much faster than painting every row inside the outline)
  c.globalCompositeOperation='destination-in';c.fillStyle='#000';path(c,wp);c.fill();c.globalCompositeOperation='source-atop';
  // outline: a pooled soft band and a thin line, broken and partly lost
  [[5,.09],[1.6,.26]].forEach(([lw,al])=>{ c.lineWidth=lw;c.strokeStyle='rgba(71,44,35,'+al+')';
    wp.forEach((p,i)=>{ if (noise(i*.17+ns+9+lw) < .42) return;const b=wp[(i+1) % wp.length];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(b[0],b[1]);c.stroke();});});
  c.restore();
  // onto the target with a soft brown shadow
  const t=dc(tg);t.save();t.globalAlpha=o.alpha === undefined ? .95 : o.alpha;
  if (o.on) t.globalCompositeOperation='source-atop';   // paint only where there is cloth already
  t.shadowColor='rgba(71,44,35,.17)';t.shadowBlur=13;t.shadowOffsetX=3;t.shadowOffsetY=5;
  t.drawImage(S.canvas,bx0,by0,bw,bh,bx0,by0,bw,bh);t.restore();
  // loose threads along the edge
  if (o.threads === false) return;
  t.strokeStyle=o.thread || 'rgba(239,230,216,.5)';t.lineWidth=.7;
  wp.forEach(p=>{
    if (random() > .035) return;
    const d=M.hypot(p[0]-(bx0+bx1)/2,p[1]-(by0+by1)/2) || 1,nx=(p[0]-(bx0+bx1)/2)/d,ny=(p[1]-(by0+by1)/2)/d,len=random(2,7);
    t.beginPath();t.moveTo(p[0],p[1]);t.quadraticCurveTo(p[0]+nx*len*.6+random(-2,2),p[1]+ny*len*.6,p[0]+nx*len+random(-3,3),p[1]+ny*len+random(-1,3));t.stroke();
  });
}
// running stitches (kantha): small uneven dashes along a line
function stitch(g,pts,col) {
  const c=dc(g);c.strokeStyle=rgba(col,.7);c.lineWidth=1.6;c.lineCap='round';
  pts.slice(1).forEach((b,i)=>{
    const a=pts[i],l=dist(a[0],a[1],b[0],b[1]);
    for (let d=random(3);d < l-6;d += random(8,11.5)) { const u=d/l,v=(d+random(4,7))/l;c.beginPath();c.moveTo(lerp(a[0],b[0],u)+random(-.6,.6),lerp(a[1],b[1],u)+random(-.6,.6));c.lineTo(lerp(a[0],b[0],v),lerp(a[1],b[1],v));c.stroke();}
  });
}
// ---------- painting filter: wobble, simplify, pool, grain, thin and thick patches ----------
// smooth value noise on a grid; cells = [[cell size, weight]]
function field(w,h,cells) {
  const o=new Float32Array(w*h);
  cells.forEach(([cs,wt])=>{
    const gw=M.ceil(w/cs)+2,gr=Float32Array.from({ length:gw*(M.ceil(h/cs)+2) },()=>random()),cx=new Int32Array(w),cw=new Float32Array(w);
    times(w,x=>{ const u=x/cs,f=u-(u|0);cx[x]=u|0;cw[x]=f*f*(3-2*f);});
    times(h,y=>{
      const v=y/cs,gy=v|0,f=v-gy,sy=f*f*(3-2*f);
      for (let x=0;x < w;x++) {
        const i=gy*gw+cx[x],s=cw[x],a=gr[i]+(gr[i+1]-gr[i])*s,b=gr[i+gw]+(gr[i+gw+1]-gr[i+gw])*s;
        o[y*w+x]+=(a+(b-a)*sy-.5)*wt;
      }
    });
  });
  return o;
}
// summed table of one channel (4 = squared brightness) for fast box averages
function integral(p,w,h,k) {
  const s=new Float64Array((w+1)*(h+1));
  times(h,y=>{
    let r=0;
    for (let x=0;x < w;x++) { const i=(y*w+x)*4;r += k < 4 ? p[i+k] : (p[i]*.3+p[i+1]*.59+p[i+2]*.11) ** 2;s[(y+1)*(w+1)+x+1]=s[y*(w+1)+x+1]+r;}
  });
  return s;
}
function watercolour(g,x0,y0,w,h,k) {
  const c=dc(g),im=c.getImageData(x0,y0,w,h),d=im.data,n=w*h,p=new Float32Array(n*4),q=new Float32Array(n*4),o=new Float32Array(n*4),w1=w+1,r=2;
  times(h,y=>{ for (let x=0;x < w;x++) { const i=(y*w+x)*4,a=d[i+3]/255;p[i]=d[i]*a;p[i+1]=d[i+1]*a;p[i+2]=d[i+2]*a;p[i+3]=a;}});
  // wobble: look pixels up with a slow and a fine noise shift, alpha included
  const fa=field(w,h,[[140,8],[12,1.7]]),fb=field(w,h,[[140,8],[12,1.7]]),dn=field(w,h,[[220,1],[70,.6]]),hu=field(w,h,[[190,1],[60,.5]]);
  times(h,y=>{ for (let x=0;x < w;x++) {
    const j=y*w+x,sx=M.min(w-1.01,M.max(0,x+fa[j]*k)),sy=M.min(h-1.01,M.max(0,y+fb[j]*k)),ix=sx|0,iy=sy|0,u=sx-ix,v=sy-iy,i=(iy*w+ix)*4;
    for (let m=0;m < 4;m++) { const a=p[i+m]+(p[i+4+m]-p[i+m])*u,b=p[i+4*w+m]+(p[i+4*w+4+m]-p[i+4*w+m])*u;q[j*4+m]=a+(b-a)*v;}
  }});
  // simplify: Kuwahara, each pixel takes its calmest corner, so detail becomes blobs
  const I=[0,1,2,3,4].map(m=>integral(q,w,h,m)),rs=(s,xa,ya,xb,yb)=>s[yb*w1+xb]-s[ya*w1+xb]-s[yb*w1+xa]+s[ya*w1+xa];
  times(h,y=>{ for (let x=0;x < w;x++) {
    if (rs(I[3],M.max(0,x-r),M.max(0,y-r),M.min(w,x+r+1),M.min(h,y+r+1)) < .01) continue;
    let best=1e9,b0=0,b1=0,b2=0,b3=0;
    for (let m=0;m < 4;m++) {
      const xs=M.max(0,m & 1 ? x : x-r),xe=M.min(w,m & 1 ? x+r+1 : x+1),ys=M.max(0,m & 2 ? y : y-r),ye=M.min(h,m & 2 ? y+r+1 : y+1),cn=(xe-xs)*(ye-ys);
      const e0=rs(I[0],xs,ys,xe,ye)/cn,e1=rs(I[1],xs,ys,xe,ye)/cn,e2=rs(I[2],xs,ys,xe,ye)/cn,l=e0*.3+e1*.59+e2*.11,vr=rs(I[4],xs,ys,xe,ye)/cn-l*l;
      if (vr < best) { best=vr;b0=e0;b1=e1;b2=e2;b3=rs(I[3],xs,ys,xe,ye)/cn;}
    }
    const i=(y*w+x)*4;o[i]=b0;o[i+1]=b1;o[i+2]=b2;o[i+3]=b3;
  }});
  times(h*4,y=>{ for (let m=y*w;m < (y+1)*w;m++) o[m]=q[m]+(o[m]-q[m])*.35;});   // keep most of the sharp detail so patterns stay readable
  // pool pigment at the rim, paper tooth, thin and thick patches
  const J=integral(o,w,h,3),T=field(256,256,[[1.4,.6],[3,.7]]),R=6;
  times(h,y=>{ for (let x=0;x < w;x++) {
    const j=y*w+x,i=j*4,a=o[i+3];
    if (a < .003) { d[i+3]=0;continue;}
    const xs=M.max(0,x-R),xe=M.min(w,x+R+1),ys=M.max(0,y-R),ye=M.min(h,y+R+1),ab=rs(J,xs,ys,xe,ye)/((xe-xs)*(ye-ys));
    const rim=M.min(1,(1-ab)*2.4)*M.min(1,a*1.5)*k,t=M.min(1,M.max(0,.5+dn[j]*1.8)),thin=.86+.2*t;
    const l=(o[i]*.3+o[i+1]*.59+o[i+2]*.11)/a/255,tl=T[(y & 255)*256+(x & 255)],tide=M.exp(-(((dn[j]-.12)/.016) ** 2))+M.exp(-(((dn[j]+.17)/.016) ** 2)),gm=(1+tl*(.07+.2*(1-l)))*(1.2-.24*t-.1*tide)/a,hh=hu[j]*.2;   // tide = thin lines where a wet patch dried
    d[i]=M.min(255,o[i]*(1-.5*rim)*gm*(1+hh*.35));d[i+1]=M.min(255,o[i+1]*(1-.58*rim)*gm*(1-M.abs(hh)*.3));d[i+2]=M.min(255,o[i+2]*(1-.7*rim)*gm*(1-hh));   // colours drift warm and cool
    d[i+3]=M.min(1,a*M.min(1,thin+(1-l)*.25))*255;
  }});
  c.putImageData(im,x0,y0);
}
// small blooms: darker feathered rim (only on cloth)
function bloom(g,n,x0,x1,y0,y1) {
  const c=dc(g);c.save();c.globalCompositeOperation='source-atop';
  times(n,()=>{
    const x=random(x0,x1),y=random(y0,y1),r=random(14,44),gr=c.createRadialGradient(x,y,r*.2,x,y,r*1.2);
    [[0,rgba(P('soot'),.01)],[.6,rgba(P('soot'),.03)],[.85,rgba(P('soot'),.11)],[1,rgba(P('soot'),0)]].forEach(([s,k])=>gr.addColorStop(s,k));
    c.fillStyle=gr;c.beginPath();c.ellipse(x,y,r*1.2,r*random(.8,1.2),random(3),0,6.28);c.fill();
  });
  c.restore();
}
// tiny splashes of paint around a point
function specks(g,n,cx,cy,sx,sy) {
  const c=dc(g);
  times(n,()=>{ c.fillStyle=rgba(P(pick(['wood','plum','straw','brick','clay'])),random(.2,.5));c.beginPath();c.arc(cx+randomGaussian()*sx,cy+randomGaussian()*sy,random(.4,2.2),0,6.28);c.fill();});
}
