// noprotect
// India, part 4: how the picture builds itself
// Paint spreads over the land. Then three streams of sari rise from the bottom: the middle one flows up the path, winds round
// the walls and the dome and leaves at the top; the ones at the sides wind round two towers each and escape left and right.
// All three move together. When everything is wrapped, the whole Taj Mahal is painted underneath and the cloth slips off.
// The movement is studied from the carpet in Aladdin: the front leads, waves run back along the cloth, it banks in turns, waits, then rushes.

// ---------- watercolour that paints itself ----------
// every layer has a small map that says when the paint reaches each spot
const MW=480,MH=270,LAND={},CLOTHS=[],WRAPPED=12.6,END=17.6;   // CLOTHS = the three streams: middle, right, left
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
function paint(layer,[map,dry,edge,first],t,extra) {
  if (t <= first) return L.none.canvas;       // nothing yet
  if (t >= dry && !extra) return layer.canvas;   // all dry
  map.forEach((m,i)=>{
    const d=(t-m)/edge;
    MP[i]=d <= 0 ? 0 : d >= 1 ? 0xff000000 : ((d*(1.9-.9*d)*255)|0) << 24;
    RP[i]=d <= 0 || d >= 1 ? 0x142848 : ((d < .25 ? d*4 : (1-d)/.75)*105|0) << 24 | 0x142848;
  });
  MASK.putImageData(MI,0,0);RIM.putImageData(RI,0,0);
  const c=dc(L.tmp);c.imageSmoothingQuality='medium';
  c.globalCompositeOperation='copy';c.drawImage(layer.canvas,0,0);
  c.globalCompositeOperation='source-atop';c.drawImage(RIM.canvas,0,0,W,H);
  if (extra) extra(c);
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
  arrive('bld',.9,.4,()=>WRAPPED-.1);   // all at once, hidden under the cloth
  arrive('pallu',.5,.1,(x,y)=>when(CLOTHS[0],CLOTHS[0].level-(y-800)*1.05)+.4);
}
function paintLand(c,t) {
  const wet=['sky','hills','trees','fields'].filter(k=>!DRY.includes(k));
  wet.forEach(k=>{ if (t >= LAND[k][1]) { dc(L.back).drawImage(L[k].canvas,0,0);DRY.push(k);}});   // dry: it stays on the paper
  c.drawImage(L.back.canvas,0,0);
  wet.forEach(k=>{ if (!DRY.includes(k)) c.drawImage(paint(L[k],LAND[k],t),0,0);});
}
const paintBuilding=t=>paint(L.bld,LAND.bld,t,c=>CLOTHS.forEach(k=>clothShadow(c,k,t)));

// ---------- the flight path ----------
// x, y are measured from the middle of the doorstep, y up is minus; z > 0 is in front of the building
const TILT=.22,GAP=4;
function route(draw) {
  const pts=[],names={};
  // free flight: [x, y on the picture, width, roll, twirl, depth]
  const fly=list=>list.forEach(([x,y,w,roll=.8,twirl=0,z=40])=>pts.push({ x,y:y-z*TILT,z,w,roll,twirl,free:1,v:null }));
  // wrapped around something round: keys = [turn, y], r(y) = how wide it is there
  const wrap=(name,cx,keys,r,deep,w,start,way=1)=>{   // way: 1 = to the right first, -1 = to the left
    const n=keys[keys.length-1][0]*20,list=[];
    times(n+1,i=>{
      const u=i/20;let k=0;while (k < keys.length-2 && u > keys[k+1][0]) k++;
      const y=lerp(keys[k][1],keys[k+1][1],(u-keys[k][0])/(keys[k+1][0]-keys[k][0])),a=(start+u*way)*TWO_PI,R=r(y),d=(r(y+3)-r(y-3))/6;
      list.push([y,pts.length]);
      pts.push({ x:cx+R*sin(a),y,z:R*deep*cos(a),w:w(y),free:.1,roll:0,twirl:0,v:[d*sin(a),1,d*deep*cos(a)] });
    });
    names[name]=list;
  };
  draw(fly,wrap,pts);
  // a smooth line through all points
  const D=pts.slice(1).map((p,i)=>M.hypot(p.x-pts[i].x,p.y-pts[i].y,p.z-pts[i].z) || 1),n=pts.length;
  const T=pts.map((p,i)=>['x','y','z'].map(k=>{
    const a=i ? (p[k]-pts[i-1][k])/D[i-1] : 0,b=i < n-1 ? (pts[i+1][k]-p[k])/D[i] : 0;
    return !i ? b : i === n-1 ? a : (a*D[i]+b*D[i-1])/(D[i-1]+D[i]);
  }));
  const raw=[],mark=[];let len=0;
  pts.forEach((p,i)=>{ if (!p.v) { const [tx,ty]=T[i],l=M.hypot(tx,ty) || 1;p.v=[-ty/l*sin(p.roll),tx/l*sin(p.roll),cos(p.roll)];}const l=M.hypot(...p.v);p.v=p.v.map(q=>q/l);});
  pts.slice(1).forEach((b,i)=>{
    const a=pts[i],d=D[i],m=ceil(d/3);mark[i]=raw.length;
    times(m,j=>{
      const u=j/m,h=u*u*(3-2*u),h1=u*(1-u)*(1-u)*d,h2=u*u*(u-1)*d,pos=['x','y','z'].map((k,q)=>a[k]+(b[k]-a[k])*h+T[i][q]*h1+T[i+1][q]*h2);
      raw.push([...pos,lerp(a.w,b.w,h),lerp(a.free,b.free,u),lerp(a.twirl,b.twirl,h),...a.v.map((v,q)=>lerp(v,b.v[q],h))]);
    });
  });
  mark[n-1]=raw.length-1;
  // the same line, one sample every GAP pixels
  const at=[0];raw.slice(1).forEach((p,i)=>at.push(at[i]+M.hypot(p[0]-raw[i][0],p[1]-raw[i][1],p[2]-raw[i][2])));
  len=floor(at[at.length-1]/GAP);let j=0;
  let line=Array.from({ length:len },(_,i)=>{ const s=i*GAP;while (j < raw.length-2 && at[j+1] < s) j++;const u=(s-at[j])/(at[j+1]-at[j] || 1);return raw[j].map((v,q)=>v+(raw[j+1][q]-v)*u);});
  [5,4].forEach(R=>{ line=line.map((p,i)=>p.map((_,q)=>{ const r=q < 3 ? R-1 : R*5;let t=0,c=0;for (let k=-r;k <= r;k++) { const o=line[i+k];if (o) { t+=o[q];c++;}}return t/c;}));});
  const marks={};
  Object.keys(names).forEach(k=>{ marks[k]=names[k].map(([y,i])=>[y,at[mark[i]]]);});
  const worn=[0];line.slice(1).forEach((p,i)=>worn.push(worn[i]+GAP*TH/p[3]));   // the same way, measured on the fabric: the pattern gets smaller where the cloth is narrower
  return { line,worn,marks,level:-1e9,end:(len-1)*GAP };
}
const when=(k,s)=>k.times[constrain(round(s/10),0,k.times.length-1)];
function makeStreams() {
  // the middle stream: up the path, round the walls, round the dome, out at the top.
  // ROUND and BROAD = [height, radius or width of the cloth]: always a little outside the building, so nothing pokes through
  const ROUND=[[-628,40],[-596,92],[-540,146],[-475,172],[-410,212],[-335,284],[-270,308]],BROAD=[[-600,90],[-530,108],[-410,130],[-335,170],[-250,205]];
  const mid=route((fly,wrap,pts)=>{
    [1250,1180,1090,1010,930,860,800].forEach(y=>pts.push({ x:leave(y)-CX,y:y-B-40*TILT,z:40,w:84+(CONFIG.palluW-30)*pow(max(0,(y-780)/300),1.25),free:0,roll:0,twirl:0,v:[1,0,0] }));
    fly([[0,-22,84,1.4],[34,-80,96,1.4],[114,-104,130,1.45]]);
    wrap('round',0,[[0,-92],[1.1,-98],[2.1,-238],[2.9,-328],[3.7,-404],[4.5,-470],[5.2,-530],[5.9,-588]],y=>flow(ROUND,y),.5,y=>flow(BROAD,y),.14);
    fly([[98,-628,88],[205,-668,96],[278,-748,104],[248,-845,112],[130,-905,125],[-60,-960,150,.8,1],[-300,-1060,150,.8,2],[-700,-1250,150,.8,3]]);
  });
  mid.level=470*1.02;   // up to here it lies flat on the path
  // the right stream: up from the bottom, round both towers, over the top and away. The left one is its mirror image
  const right=route((fly,wrap)=>{
    fly([[470,520,230,-1.4],[560,400,200,-1.4],[612,285,165,-1.4],[612,170,132,-1.4],[565,74,108,-1.4],[484,16,96,-1.5]]);
    wrap('round',397,[[0,-24],[1,-36],[5.5,-410]],()=>86,.5,()=>98,0,-1);
    fly([[490,-436,98,1.4,0,-30],[568,-505,108,1.3,0,-20],[665,-552,125,1.1,.5],[790,-540,140,1,1.6],[920,-485,150,.9,PI],[1150,-430,160,.8,PI],[1650,-420,160,.8,PI]]);
  });
  const left={ ...right,line:right.line.map(([x,y,z,w,f,tw,a,b,c])=>[-x,y,z,w,f,-tw,a,-b,-c]) };
  // head and tail = [second, place on the route]. The same seconds for all three, so they start, wrap and leave together
  [mid,right,left].forEach(k=>{
    const m=k.marks.round,a=m[0][1],z=m[m.length-1][1],far=k.end-a+200,door=k === mid ? k.level : 30;
    k.head=[[4.8,0],[6.5,k === mid ? door : a*.7],[7,a],[WRAPPED,z],[WRAPPED+.5,z+60],[END-.2,z+60+far]];
    k.tail=[[0,30],[WRAPPED-.6,30],[WRAPPED+.5,door],[END-.2,door+far]];
    k.times=[];let now=4.8;   // times[n] = the second when the front passes n*10 px
    times(ceil(z/10),i=>{ while (now < END && flow(k.head,now) < i*10) now+=.01;k.times.push(now);});
    CLOTHS.push(k);
  });
}
// smooth reading of [time, value] keys that never runs backwards (Fritsch-Carlson)
function flow(K,t) {
  if (t <= K[0][0]) return K[0][1];if (t >= K[K.length-1][0]) return K[K.length-1][1];
  let i=0;while (t > K[i+1][0]) i++;
  const sl=j=>j < 0 || j > K.length-2 ? 0 : (K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]),m=j=>{ const a=sl(j-1),b=sl(j);return a*b <= 0 ? 0 : 2*a*b/(a+b);};
  const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h;
  return K[i][1]+(K[i+1][1]-K[i][1])*u*u*(3-2*u)+h*(m(i)*u*(1-u)*(1-u)-m(i+1)*u*u*(1-u));
}

// ---------- the cloth: the middle stream is the fabric of the path, the side streams the fabric of the towers ----------
// It is one sheet, bent by the graphics card (WebGL), so it can never split, and the light runs smoothly over it.
const TH=180,TEX={ tip:26,end:230,body:1060 },WIDE=1316,SHEET=document.createElement('canvas');   // WIDE = tip + end + body
const G=SHEET.getContext('webgl2',{ antialias:true }),EDGE=new Float32Array(1400*16);   // 8 numbers for each corner
let LOOM,SKINS=[];
SHEET.addEventListener('webglcontextlost',e=>{ e.preventDefault();LOOM=null;SKINS=[];});   // if the graphics card resets, the next saree starts afresh
const COLOURS=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).join();
function makeLoom() {
  SHEET.width=W;SHEET.height=H;LOOM=G.createProgram();
  [[G.VERTEX_SHADER,`#version 300 es
    in vec3 at;in vec2 on;in vec3 n;out vec3 a;out vec3 f;
    void main() { a=vec3(on,at.z);f=n;gl_Position=vec4(at.x/${W/2}.-1.,1.-at.y/${H/2}.,0,1);}`],
  [G.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 a;in vec3 f;out vec4 ink;uniform sampler2D cloth;uniform vec2 u;   // a = along, across, depth
    void main() {                                                      // u = side, length
      if (a.z*u.x < 0.) discard;
      // which piece of the picture: the front end, the body (repeats every 960, two whole patterns), or the other end
      float x=a.x,y=u.y-a.x,e=${TEX.tip+TEX.end+10}.,s=0.;
      if (x > e) { if (y < e) x=y;else { x=mod(x-e,960.);s=smoothstep(910.,960.,x);x+=e+50.;}}
      vec2 q=vec2(a.x/${WIDE}.,a.y),dx=dFdx(q),dy=dFdy(q);
      vec4 c=mix(textureGrad(cloth,vec2(x/${WIDE}.,a.y),dx,dy),textureGrad(cloth,vec2((x-960.)/${WIDE}.,a.y),dx,dy),s);   // s: its end melts into its start
      float k=gl_FrontFacing ? 1. : -1.;
      if (k < 0.) c.rgb=mix(mix(c.rgb,vec3(${COLOURS(P('cream'))})*c.a,.2),vec3(${COLOURS(P('brick'))})*c.a,.3);   // the inside is paler and duller
      float l=clamp(.3+dot(normalize(f),vec3(-.5,-.62,.6))*k*.62,0.,1.)-.62;   // light from the upper left
      c.rgb=l < 0. ? mix(c.rgb,vec3(${COLOURS('#2A130D')})*c.a,-l*.95) : mix(c.rgb,vec3(${COLOURS('#FFF2DC')})*c.a,l*.75);
      ink=c;
    }`]].forEach(([kind,text])=>{ const s=G.createShader(kind);G.shaderSource(s,text);G.compileShader(s);G.attachShader(LOOM,s);});
  G.linkProgram(LOOM);G.useProgram(LOOM);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);
  G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,EDGE.byteLength,G.DYNAMIC_DRAW);
  [['at',3,0],['on',2,12],['n',3,20]].forEach(([k,n,o])=>{ const i=G.getAttribLocation(LOOM,k);G.enableVertexAttribArray(i);G.vertexAttribPointer(i,n,G.FLOAT,false,32,o);});
}
function makeSkins() {
  if (!CLOTHS.length) makeStreams();
  if (!G || G.isContextLost()) return;   // a very old browser: the picture still paints itself, only without the flying cloth
  if (!LOOM) makeLoom();
  SKINS.forEach(k=>G.deleteTexture(k));SKINS=[skin(MAIN,LOOK.end),skin(SIDE,pick(RICH))];
  CLOTHS.forEach((k,i)=>{ k.skin=SKINS[min(i,1)];});
}
function skin(pat,end) {
  const w=WIDE,g=mk(w,TH),c=dc(g),a=TEX.tip,b=a+TEX.end,o={ horiz:true,y0:a,y1:w,threads:false,torn:0,n:1,shade:.25 };
  drape(g,{ ...o,xl:()=>4,xr:()=>TH-4,pat });
  drape(g,{ ...o,y1:b,xl:()=>4,xr:()=>TH-4,pat:end,on:true });
  panel(g,b-9,4,b+9,TH-4,ZV,1,{ ...ZO,threads:false,on:true });panel(g,a,4,a+16,TH-4,ZV,1,{ ...ZO,threads:false,on:true });
  [4,TH-26].forEach(y=>drape(g,{ ...o,...ZO,torn:.6,xl:()=>y,xr:()=>y+22,pat:ZV,on:true }));
  watercolour(g,0,0,w,TH,.6);
  times(46,i=>{ const y=7+i*(TH-14)/45;c.strokeStyle=rgba(pick([LOOK.hem,P('straw'),P('brass')]),.85);c.lineWidth=1.6;c.beginPath();c.moveTo(a+3,y);c.quadraticCurveTo(a-10,y+random(-4,4),random(0,6),y+random(-5,5));c.stroke();});   // tassels
  const tex=G.createTexture();
  G.bindTexture(G.TEXTURE_2D,tex);G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,g.canvas);G.generateMipmap(G.TEXTURE_2D);
  [[G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]].forEach(([k,v])=>G.texParameteri(G.TEXTURE_2D,k,v));
  g.remove();return tex;
}
// where the cloth is at t seconds: the two long edges, point by point
function pose(cl,t) {
  if (cl.posed === t) return cl.pose;
  const line=cl.line,PS=cl.pose=[],head=flow(cl.head,t),tail=flow(cl.tail,t),step=9;cl.posed=t;
  if (t <= cl.head[0][0] || t > END) return PS;
  for (let q=max(0,head-cl.end);head-q > max(0,tail);q += step) {
    const s=head-q,f=s/GAP,i=min(line.length-2,floor(f));
    const a=line[i],b=line[i+1],e=line[min(i+3,line.length-1)],d=line[max(0,i-2)],u=f-i,p=a.map((v,k)=>v+(b[k]-v)*u);
    let T=[e[0]-d[0],e[1]-d[1],e[2]-d[2]],l=M.hypot(...T) || 1;T=T.map(v=>v/l);
    // width: across the cloth, square to the way it flies (level with the ground on the path)
    let V=p.slice(6);const k=(V[0]*T[0]+V[1]*T[1]+V[2]*T[2])*soft(cl.level-60,cl.level+60,s);V=V.map((v,j)=>v-k*T[j]);l=M.hypot(...V) || 1;V=V.map(v=>v/l);
    let N=[T[1]*V[2]-T[2]*V[1],T[2]*V[0]-T[0]*V[2],T[0]*V[1]-T[1]*V[0]];
    // it rolls with the waves; the twirl turns it all the way round
    const free=p[4],tip=min(1,q/300),wave=q/620*TWO_PI-t*6.2+CLOTHS.indexOf(cl),tw=p[5]+free*(.32*sin(wave*.8+1)+.12*sin(q*.021-t*9)),cs=cos(tw),sn=sin(tw);
    V=V.map((v,j)=>v*cs+N[j]*sn);N=[T[1]*V[2]-T[2]*V[1],T[2]*V[0]-T[0]*V[2],T[0]*V[1]-T[1]*V[0]];
    const lift=free*(sin(wave)*(10+26*tip)+sin(wave*2.3+1)*5*tip-22*(1-min(1,q/110)) ** 2);
    const x=CX+p[0]+N[0]*lift,y=B+p[1]+N[1]*lift+(p[2]+N[2]*lift)*TILT,w=p[3]/2,vx=V[0]*w,vy=(V[1]+V[2]*TILT)*w;
    PS.push({ z:p[2],q,worn:cl.worn[i]+(cl.worn[i+1]-cl.worn[i])*u,N,T,lift,l:[x-vx,y-vy],r:[x+vx,y+vy] });
  }
  // the waves catch the light, and both edges run in smooth curves
  PS.forEach((p,i)=>{
    const a=PS[max(0,i-1)],b=PS[min(PS.length-1,i+1)],k=(a.lift-b.lift)/(b.q-a.q || 1);
    p.n=p.N.map((v,j)=>v-p.T[j]*k);
    [['l','L'],['r','R']].forEach(([e,E])=>{
      let x=0,y=0,c=0;const m=min(4,i,PS.length-1-i);
      for (let j=i-m;j <= i+m;j++) { const o=m+1-abs(j-i);x+=PS[j][e][0]*o;y+=PS[j][e][1]*o;c+=o;}
      p[E]=[x/c,y/c];
    });
  });
  return PS;
}
// side: 1 = the part in front of the building, -1 = the part behind it
function carpet(c,t,side) {
  if (!LOOM) return;
  let any=false;
  G.viewport(0,0,W,H);G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT);
  CLOTHS.forEach(cl=>{
    const ps=pose(cl,t),n=ps.length;if (n < 2) return;
    ps.forEach((p,i)=>{ [p.L,p.R].forEach(([x,y],k)=>EDGE.set([x,y,p.z,ps[0].worn-p.worn,k,...p.n],((n-1-i)*2+k)*8));});   // from the back end to the front, so the front lies on top
    G.bufferSubData(G.ARRAY_BUFFER,0,EDGE,0,n*16);G.bindTexture(G.TEXTURE_2D,cl.skin);
    G.uniform2f(G.getUniformLocation(LOOM,'u'),side,ps[0].worn-ps[n-1].worn);
    G.drawArrays(G.TRIANGLE_STRIP,0,n*2);any=true;
  });
  if (any) c.drawImage(SHEET,0,0);
}
// soft shade of the cloth on the building only
function clothShadow(c,cl,t) {
  const ps=pose(cl,t);c.beginPath();
  ps.slice(1).forEach((b,i)=>{ const a=ps[i];if (a.z < 0) return;
    [a.L,b.L,b.R,a.R].forEach(([x,y],j)=>j ? c.lineTo(x+12,y+16) : c.moveTo(x+12,y+16));c.closePath();});
  c.fillStyle=rgba(P('soot'),.22);c.fill('nonzero');
}
