// noprotect
const M=Math;
// India, part 2: cloth and paint tools
// ---------- watercolour tools: wash, deform and torn adapted from Maxie's asset kit ----------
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
// many see-through layers, mottled inside
function wash(g,pts,col,a,layers,v) {
  const c=dc(g),base=deform(densify(pts,150),2,v),xs=base.map(p=>p[0]),ys=base.map(p=>p[1]);
  const x0=M.min(...xs),y0=M.min(...ys),bw=M.max(...xs)-x0,bh=M.max(...ys)-y0;
  c.fillStyle=rgba(col,a);
  times(layers,()=>{ path(c,deform(base,2,v*.8));c.fill();});
  c.save();path(c,base);c.clip();
  times(round(min(40,bw*bh/9000)),()=>{ c.fillStyle=random() < .5 ? 'rgba(239,230,216,.022)' : 'rgba(26,13,11,.03)';c.beginPath();c.ellipse(x0+random(bw),y0+random(bh),random(10,50),random(8,30),random(3),0,6.28);c.fill();});
  c.restore();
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
// smooth value noise on a grid; cells = [[cell size, weight]]
function field(w,h,cells) {
  const o=new Float32Array(w*h);
  cells.forEach(([cs,wt])=>{
    const gw=M.ceil(w/cs)+2,gr=Float32Array.from({ length:gw*(M.ceil(h/cs)+2) },()=>random()),row=new Float64Array(gw),cx=new Int32Array(w),cw=new Float32Array(w);
    times(w,x=>{ const u=x/cs,f=u-(u|0);cx[x]=u|0;cw[x]=f*f*(3-2*f);});
    times(h,y=>{
      const v=y/cs,a=(v|0)*gw,f=v-(v|0),sy=f*f*(3-2*f),n=y*w;
      for (let i=0;i < gw;i++) row[i]=(gr[a+i]+(gr[a+gw+i]-gr[a+i])*sy-.5)*wt;
      for (let x=0;x < w;x++) { const i=cx[x];o[n+x]+=row[i]+(row[i+1]-row[i])*cw[x];}
    });
  });
  return o;
}
