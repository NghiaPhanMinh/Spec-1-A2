// Isolated Canvas 2D version of The Architecture of Permission.
// The worker owns the plate, random streams and all wet-pigment operations.
function permissionStudio(){
const {floor,max,sin,cos,PI}=Math,TWO_PI=2*PI;
const dist=(x,y,u,v)=>Math.hypot(u-x,v-y),lerp=(a,b,t)=>a+(b-a)*t;
// Match the drawing kit's p5 seeded LCG and polar normal generator.
let state,spare;
function randomSeed(n){state=n>>>0;spare=null}
function random(a,b){
 state=(Math.imul(1664525,state)+1013904223)>>>0;
 let t=state/4294967296;
 return a===undefined?t:Array.isArray(a)?a[floor(t*a.length)]:b===undefined?a*t:lerp(a,b,t)
}
function gauss(){
 if(spare!==null){let v=spare;spare=null;return v}
 let u,v,d;
 do{u=random(-1,1);v=random(-1,1);d=u*u+v*v}while(d>=1||d===0)
 let m=Math.sqrt(-2*Math.log(d)/d);spare=v*m;return u*m
}
let drawing=false,lines=[],passes=[],animate;
// Keep separate transparent deposits in paint order. Crop them before transfer.
// Each yield ends one physical deposit. Derive the painted bounds from
// its alpha coverage, including transformed marks and loose wash edges.
function checkpoint(){
 const sheet=ctx.getImageData(0,0,W,H)
 const pixels=sheet.data
 let left=W,right=-1,top=H,bottom=-1
 for(let y=0;y<H;y++){
  let a=0,b=W-1,row=y*W
  while(a<W&&!pixels[4*(row+a)+3])a++
  if(a===W)continue
  while(b>a&&!pixels[4*(row+b)+3])b--
  left=Math.min(left,a);right=max(right,b);top=Math.min(top,y);bottom=y
 }
 if(right<0)return
 const w=right-left+1,h=bottom-top+1
 const frame=w===W&&h===H?sheet:ctx.getImageData(left,top,w,h)
 const direction=w>h*1.35?(plan.mirror?'left':'right'):(top+h/2>H*.58?'up':'down')
 passes.push({x:left,y:top,w,h,direction,frame,end:lines.length})
 ctx.save();ctx.resetTransform();ctx.clearRect(left,top,w,h);ctx.restore()
}
// Keep the actual projected outlines for the live pencil pass.
function trace(q){
 if(q.length>80||q.length<3)return;
 let m=ctx.getTransform(),pts=[],extent=0;
 for(let [u,v] of q){
  let x=m.a*u+m.c*v+m.e,y=m.b*u+m.d*v+m.f;
  pts.push(x,y);extent=max(extent,Math.abs(x-pts[0]),Math.abs(y-pts[1]))
 }
 if(extent>9&&extent<1300)lines.push(pts)
}

// Adapted from the supplied postcard and pencil hatching kit (Maxie / Claude).
const PAL = {
  cream: '#DFD2C2', card: '#EFE6D8', straw: '#CAB277', clay: '#946C52', wood: '#74503D',
  brick: '#472C23', soot: '#1A0D0B', red: '#823730', plum: '#734358', moss: '#505B3F',
  brass: '#C3AD5D', rose: '#BE847F', olive: '#6C673B', sage: '#9FAE84'
};
// ---------- helpers ----------
function densify(pts, seg = 140) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], k = max(1, floor(dist(a[0], a[1], b[0], b[1]) / seg));
    for (let t = 0; t < k; t++) out.push([lerp(a[0], b[0], t / k), lerp(a[1], b[1], t / k)]);
  }
  return out;
}
function deform(pts, depth, v) {
  for (let d = 0; d < depth; d++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], L = dist(a[0], a[1], b[0], b[1]);
      out.push(a, [(a[0] + b[0]) / 2 + gauss() * v * L * 0.22, (a[1] + b[1]) / 2 + gauss() * v * L * 0.22]);
    }
    pts = out;
  }
  return pts;
}
function rectPts(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
function ellPts(cx, cy, rx, ry, n = 16) { const o = []; for (let i = 0; i < n; i++) { const a = TWO_PI * i / n; o.push([cx + rx * cos(a), cy + ry * sin(a)]); } return o; }
// watercolour / gouache wash: many translucent deformed layers + darker pooled rim
function wash(gg, pts, col, alpha = 14, layers = 24, v = 1, rim = 0.5) {
  const base = deform(densify(pts), 3, v);
  for(let k=0;k<layers;k++) dab(deform(base,3,v*.8),col,alpha/255)
}
function inkLine(gg,pts,w,col,a=230,jit=1.2){
 for(let i=1;i<pts.length;i++){
  let opacity=a*r(.75,1)/255,width=w*r(.75,1.15);
  nib(pts[i-1][0]+r(-jit,jit),pts[i-1][1]+r(-jit,jit),pts[i][0]+r(-jit,jit),pts[i][1]+r(-jit,jit),col,opacity,width)
 }
}
const W=1536,H=960, P=PAL, light='#ffefc8', dark='#39292a', bone='#e2c69b';
let g,ctx,seed,plan,stone,shade,air,accent;
const r=(...args)=>random(...args), pick=(...a)=>random(a), seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function local(x,y,s,fn,a=0,flip=1){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s*flip,s);fn();ctx.restore()}
function pathOf(q){ctx.beginPath();for(const [x,y] of q)ctx.lineTo(x,y);ctx.closePath()}
function dab(q,c,a=1){ctx.globalAlpha=a;ctx.fillStyle=c;pathOf(q);ctx.fill();ctx.globalAlpha=1}
function nib(x,y,u,v,c=dark,a=.4,w=1){
 ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.globalAlpha=1
}
function pigment(q,c,a=1,v=.30){
 let b=densify(q,23);
 if(drawing && a>.52) trace(q);
 dab(deform(b,1,v),c,a*.68);dab(deform(b,2,v*1.5),c,a*.62)
}
function block(x,y,w,h,c,a=1){pigment(rectPts(x,y,x+w,y+h),c,a,.15)}
function fog(x,y,w,h,c,a){wash(g,ellPts(x,y,w,h,18),c,a,4,.84,0)}
function haze(y,h,c,a){for(let i=0;i<21;i++)fog(r(W),r(y-h*.5,y+h*.5),r(110,420),r(h*.35,h),c,a)}
function worn(x,y,w,h,c,intensity=1){
 block(x,y,w,h,c);
 for(let i=0;i<w*h*.012*intensity;i++){
 let u=x+r(w),v=y+r(h),k=pick(light,dark,shade,P.clay,P.straw);
 nib(u,v,u+gauss()*1.3,v+Math.min(y+h-v,r(2,35)),k,r(.025,.15),r(.4,4))
 }
 for(let i=0;i<w*h*.001;i++)dab(deform(ellPts(x+r(w),y+r(h),r(1,9),r(2,18),6),2,.8),pick(light,shade,dark),r(.02,.1))
}
function course(x,y,w,h,c=stone){
 block(x,y,w,h,c);block(x,y,w,h*.17,light,.6);block(x,y+h*.68,w,h*.32,dark,.5);
 nib(x,y+h,x+w,y+h+.6,dark,.55,1.3);
 for(let i=0;i<w/6;i++) {let u=x+r(w);nib(u,y,u-r(2),y+r(h),pick(light,dark),.18,r(.5,2))}
}
function stack(x,y,w,h){
 block(x,y,w,h,bone);
 for(let v=y;v<y+h;v+=r(1,5)){
 let u=x+gauss()*w*.036,t=u+w*r(.93,1.06);
 nib(u,v,t,v+gauss()*3,pick(dark,shade,P.clay,light),r(.3,.86),r(.5,3));
 nib(u,v,u+w*r(.2,.65),v-1,light,.52,1);
 if(r()<.1)nib(u,v,t,v-2,accent,.8,2)
 }
 for(let i=0;i<h/58;i++){
 let v=y+r(h),u=x+r(w*.65);
 pigment([[u,v],[u+w*.32,v-2],[u+w*.31,v+8],[u-2,v+12]],pick(light,accent,bone),.76)
 }
 block(x+w*.65,y,w*.35,h,dark,.32)
}
function column(x,y,w,h,paper=false){
 let foot=h-w*.53,cap=w*.66;
 local(x,y,1,()=>{
 worn(-w*.47,cap,w*.94,foot-cap,stone);
 block(-w*.42,cap,.27*w,foot-cap,light,.43);
 for(let j=0;j<11;j++){
 let u=w*.47*Math.sin((j/11-.5)*Math.PI);
 nib(u,cap,u*1.04,foot,shade,.48,w*.047);
 nib(u+2,cap,u*1.04+2,foot,light,.4,w*.019)
 }
 pigment([[0,cap],[.48*w,cap],[w*.5,foot],[w*.08,foot]],dark,.42);
 for(let v=cap;v<foot;v+=w*1.35)nib(-w*.48,v,w*.49,v+1,dark,.36);
 if(paper)stack(-w*.51,foot-(foot-cap)*.48,w*1.02,(foot-cap)*.48);
 for(let [v,b,t] of [[0,1.48,.18],[.18,1.27,.14],[.39,1.12,.2],[.59,1.05,.07]])course(-w*b/2,v*w,w*b,t*w);
 for(let d of [-1,1])for(let j=6;j>0;j--)dab(ellPts(d*w*.49,.35*w,w*j*.023,w*j*.023),j%2?shade:bone,.84);
 course(-.55*w,foot,w*1.1,w*.14);course(-.63*w,foot+w*.14,w*1.26,w*.17);course(-.74*w,foot+w*.31,w*1.48,w*.22)
 })
}
function stairs(x,y,w,h,n){
 for(let i=0;i<n;i++){
 let t=i/n,b=w+h*t*.93,v=y+h*t;
 course(x-b/2,v,b,h/n,stone);
 block(x-b/2,v,b*.14,h/n,shade,.45)
 }
}
function temple(x,y,s,dome=true){
 local(x,y,s,()=>{
 if(dome){
 block(-8,-413,16,52,shade);course(-14,-395,28,5);nib(0,-435,0,-402,dark,.85,3);
 dab(ellPts(0,-415,6,11),shade);
 for(let j=0;j<18;j++){
 let meridian=k=>seq(20,i=>[Math.sin((k/18-.5)*Math.PI)*(12+83*Math.sin(i*.082)),-370+111*(1-Math.cos(i*.082))]);
 let q=meridian(j);pigment([...q,...meridian(j+1).reverse()],j<9?bone:stone);
 for(let i=1;i<q.length;i++)nib(...q[i-1],...q[i],shade,.66,2)
 }
 block(-92,-260,184,83,shade);
 for(let i=-8;i<=8;i++)column(95*Math.sin(i*.18),-257,10,80);
 course(-104,-267,208,11);course(-109,-197,218,14)
 }
 worn(-294,-119,588,119,stone);
 for(let j=-11;j<=11;j++)for(let i=0;i<3;i++)block(j*25-6,-101+i*34,12,23,shade,.84);
 course(-307,-131,614,15);block(-137,-149,274,149,shade);
 for(let j=0;j<8;j++)column(-131+j*37.5,-145,21,145);
 pigment([[-164,-164],[0,-222],[164,-164]],stone);
 pigment([[-131,-169],[0,-212],[131,-169]],shade,.77);
 for(let i=0;i<60;i++){let u=r(-112,112);dab(deform(ellPts(u,-174,r(3,8),r(3,23)*(1-Math.abs(u)/130)),1,.5),bone,.57)}
 for(let d of [-1,1])nib(0,-222,164*d,-164,light,.9,5);
 course(-162,-165,324,21);stairs(0,0,305,64,14)
 })
}
function arch(x,y,s,closed=false,paper=false){
 local(x,y,s,()=>{
 const arc=(radius,start=0,end=Math.PI)=>seq(33,i=>{let a=start+(end-start)*i/32;return [-radius*Math.cos(a),-278-radius*Math.sin(a)]});
 pigment([[-125,0],[-125,-278],...arc(125),[125,0],[100,0],...arc(107).reverse().map(([u,v])=>[u-11,v+10]),[-118,0]],shade);
 if(closed){
 pigment([[-118,0],...arc(118),[118,0]],dark,.89);
 for(let i=-10;i<=10;i++)nib(i*11,0,i*11,-275-Math.sqrt(118**2-(i*11)**2),stone,.6,2);
 stack(-119,-144,238,144);
 for(let i=0;i<7;i++)sheet(r(-107,79),r(-155,-46),r(22,42),r(-.16,.16))
 }
 pigment([[-181,-490],[181,-490],[181,0],[118,0],...arc(118).reverse(),[-118,0],[-181,0]],stone);
 for(let i=0;i<19;i++){
 let a=i*Math.PI/19,b=(i+1)*Math.PI/19;
 pigment([...arc(118,a,b),...arc(i===9?168:151,a,b).reverse()],pick(bone,stone,shade,P.clay),r(.34,.85));
 nib(...arc(118,a,b)[0],...arc(151,a,b)[0],dark,.63,1.5)
 }
 for(let d of [-1,1]){
 worn(d*149-31,-278,62,278,shade);
 course(d*149-39,-285,78,15);
 column(d*166,-469,61,469,paper);
 }
 course(-208,-493,416,27);course(-213,-511,426,19);
 for(let i=-20;i<=20;i++)block(i*10,-487,6,9,dark,.55)
 })
}
// A bent sheet uses the same surface coordinates for ink, seal and folded corner.
function sheet(x,y,w,a){
 local(x,y,w/100,()=>{
 let h=r(85,150),curl=r(-18,21),skew=r(-19,15);
 const uv=(u,v)=>[u+v*skew/h,v+curl*Math.sin((u+v*.15)*.044)];
 let q=[...seq(13,i=>uv(i*8.33,0)),uv(100,h-22),...seq(11,i=>uv(80-i*8,h))];
 pigment(q,pick(light,'#fff2ce','#e9cfa1',bone),1,.16);
 pigment([uv(0,0),uv(39,0),uv(54,h),uv(0,h)],P.wood,.17);
 inkLine(g,[...q,q[0]],1.25,P.brick,160,.7);
 for(let v=13;v<h-16;v+=r(4,7)){
 let n=v<15?55:r(61,91);
 for(let u=12;u<n;u+=r(7,14))nib(...uv(u,v),...uv(u+r(3,12),v+gauss()),dark,r(.23,.7),r(.55,1.65))
 }
 if(r()<.48){dab(ellPts(...uv(65,h-17),7,8),P.red,.69);nib(...uv(65,h-15),...uv(60,h+4),P.red,.68,3)}
 pigment([uv(100,h-22),uv(80,h),uv(80,h-23)],P.clay,.76);
 nib(...uv(80,h-23),...uv(100,h-22),light,.94,2)
 },a)
}
function drift(x,y,u,v,count,size,curve){
 let pages=seq(count,i=>{
 let t=(i+r())/count,scale=.09+t*t;
 return [x+(u-x)*t+gauss()*scale*80,y+(v-y)*t+curve*Math.sin(t*Math.PI)+gauss()*scale*108,size*scale*r(.3,1.15),r(-1.3,1.3)+t*1.8]
 });
 for(let p of pages)sheet(...p);
 for(let i=1;i<count;i+=5){
 let [a,b,w,angle]=pages[i],u=a+(.24*(H-b)),v=641+(H-b)*.28;
 local(u,v,1,()=>pigment([[0,0],[w,1],[w*1.32,w*.32],[w*.45,w*.3]],shade,.23),angle*.14)
 }
}
function grove(x,y,h){
 let w=h*r(.07,.24);
 nib(x,y,x+4,y-h*.71,P.wood,.8,h*.022);
 for(let i=0;i<35;i++){
 let t=r(.15,1),u=x+gauss()*w*.4,v=y-h*t,b=w*(1.12-t*.76);
 pigment(deform(ellPts(u,v,b*r(.4,1),b*r(.5,1.65),9),2,1.22),pick(P.olive,shade,P.moss,stone),.27)
 for(let j=0;j<40;j++){
 let a=u+gauss()*b*.7,z=v+gauss()*b*.76;
 dab(ellPts(a,z,r(.5,4),r(1,6),5),pick(P.straw,P.moss,shade,dark),r(.09,.45))
 }
 }
}
function meadow(x,y,w,h,n){
 for(let i=0;i<n;i++){
 let u=x+gauss()*w,v=y+gauss()*h*.15,b=r(.15,1.25)*h,t=u+gauss()*b*.24,c=pick(P.olive,P.moss,P.wood,shade);
 nib(u,v,t,v-b,c,.73,r(.45,1.6));
 for(let j=0;j<5;j++){
 let f=r(),a=u+(t-u)*f,z=v-b*f,d=gauss()*b*.14;
 pigment([[a,z],[a+d*.45,z-b*.13],[a+d,z-b*.22],[a+d*.66,z-b*.06]],pick(c,P.straw,P.sage),.54)
 }
 if(r()<.36){
 let col=pick(accent,P.plum,P.red,bone,light);
 for(let j=0;j<9;j++){
 let a=t+gauss()*b*.103,z=v-b-r(.05,.15)*b;
 nib(t,v-b,a,z,c,.64,.8);
 for(let k=0;k<4;k++)dab(deform(ellPts(a+gauss()*3,z+gauss()*2,r(.6,3),r(.8,4),5),1,.7),col,.71)
 }
 }
 }
}
function chair(x,y,s){
 local(x,y,s,()=>{
 for(let u of [-15,12]){nib(u,0,u,-63,dark,.95,3);nib(u+8,2,u+8,-27,dark,.8,3)}
 block(-16,-61,30,30,P.wood);block(-12,-57,22,22,accent);
 course(-18,-65,34,5,bone);block(-15,-30,38,6,dark);
 pigment([[-14,-32],[15,-32],[23,-26],[-8,-26]],accent)
 })
}
function* alternate(k,x,y,u){
 if(k===1){
 // A deep hall, with the near entablature passing above the frame.
 arch(x,y+36,.52,true,true);yield;
 let rate=r(1.34,1.43);
 for(let j=0;j<7;j++){
 let t=rate**j,b=116*t,v=y+47*t;
 if(j<4)haze(y,104,bone,3);
 for(let d of [-1,1]){
 let m=x+b*d;
 cast(m,v,22*t,102*t);
 column(m,y-216*t,35*t,263*t,j%2===1);
 course(m-32*t,y-234*t,64*t,19*t);yield
 }
 }
 drift(x,y-92,x+pick(-520,477),-30,56,114,-104)
 }else if(k===2){
 for(let i=0;i<2;i++){
 let m=i?u:348;
 stairs(m,597,407,73,15);arch(m,597,1.03,!!i,true);if(!i)ward(m,584,.9);yield
 }
 for(let j=0;j<5;j++){
 let t=j/5;
 stack(751+277*t,569+t*105,55+39*t,53+92*t);
 cast(784+277*t,622+t*197,30,300);yield
 }
 drift(u,430,u+245,-34,57,115,44)
 }else if(k===3){
 let rows=4,offset=r(-80,80);
 for(let j=0;j<rows;j++){
 let b=480+j*90,v=459+j*57;
 for(let i=-5;i<=5;i++){
 let a=offset+766+i*b/5,z=v-58*(i/5)**2;
 if(j===0)column(a,z,24,170,true);
 chair(a,z,.91+j*.13)
 }
 for(let i=-5;i<=5;i++){
 let a=offset+766+i*b/5,z=v-58*(i/5)**2;
 a-=b/10;block(a,z,b/5+2,73,shade);course(a,z,b/5+2,12);
 stack(a,z+15,b/5+1,38)
 }
 yield
 }
 stairs(766+offset,693,323,72,13);yield;
 drift(400,498,70,21,37,95,-78)
 }else{
 let a=r(240,356);
 arch(a,650,1.6,false,true);
 stairs(a,650,613,66,12);yield;
 for(let i=0;i<4;i++){
 let m=1190+i*115;
 column(m,153,52,477,i===1);course(m-58,130,116,26);yield
 }
 for(let i=0;i<4;i++){cast(31+i*148,606+i*33,43,1060);yield}
 pigment([[70,609],[485,708],[1480,960],[1211,960]],shade,.42);yield;
 drift(1325,530,1535,39,43,94,-70)
 }
}

function compose(){
 const kind=seed%5
 if(kind===0)return {kind,focus:r(618,842),horizon:r(493,575),mirror:true,scale:r(.72,.92),lead:r(660,880),base:r(760,837),gate:r(1080,1192)}
 let focus=r(570,907),horizon=r(493,575);
 return {kind,focus,horizon,mirror:r()<.5,scale:kind===4?1.14:r(.61,1.01),lead:r(660,880),base:r(kind===3?820:760,845),gate:r(1030,1210)}
}
function roads(){
 const {focus:x,horizon:y,gate}=plan;
 worn(-5,y-5,1546,970-y,stone,.26);
 for(let i=0;i<1100;i++){
 let u=r(W),v=r(y,H);nib(u,v,u+r(2,95),v+r(-2,2),pick(light,shade,P.clay),r(.04,.3),r(.4,4))
 }
 let paths=[[x,y,750,700,560,1000,485],[gate,636,840,751,650,800,181],[325,654,680,729,770,794,143]];
 for(let [u,v,m,n,end,z,b] of paths){
 let q=[[u-34,v],[u+34,v],[m+b*.33,n],[end+b,z],[end-b,z],[m-b*.33,n]];
 pigment(q,light,.72);
 for(let d of [-1,1])inkLine(g,[[u+d*34,v],[m+d*b*.33,n],[end+d*b,z]],2,P.wood,120)
 }
 for(let i=0;i<18;i++){let v=y+400*(i/18)**2;nib(0,v,W,v+gauss()*3,shade,.35,.9)}
 for(let i=-9;i<=9;i++)nib(x,y,x+i*232,960,shade,.28,1)
 if(plan.kind===2)for(let i=0;i<3;i++){
  const u=220+i*530; pigment([[x,y],[u,960],[u+125,960]],shade,.9)
 }

}
function cast(x,y,b,len){
 pigment([[x-b,y],[x+b,y],[x+len+b*2,y+len*.32],[x+len-b,y+len*.32]],shade,.62);
}
function* paintEdition(){
 randomSeed(((25 + Math.imul(seed-25, 0x9e3779b1)) ^ Math.imul(Math.floor(seed / 4294967296), 149273)) >>> 0);plan=compose();plan.big=r(.8,.98);plan.small=r(.61,.79);
 if(animate)postMessage({guides:guides()});
 [air,stone,shade,accent]=pick(['#d9b599','#bb9475','#674949',P.red],['#cec8a6','#ae9879','#555343',P.plum],['#bec3b5','#bda384','#46434a',P.red],['#e4c888','#c2a174','#614637',P.plum]);
 const {kind,focus:x,horizon:y,scale:s,gate:u}=plan;
 ctx.reset();ctx.lineCap="round";ctx.fillStyle=air;ctx.fillRect(0,0,W,H);ctx.save();if(plan.mirror){ctx.translate(W,0);ctx.scale(-1,1)}
 for(let i=0;i<96;i++)fog(r(W),r(y),r(70,390),r(28,160),pick(light,bone,stone,P.rose),r(4,16));
 fog(x,290,403,367,light,42);
 for(let i=0;i<7;i++)temple(i*280+r(-94,94),y-30,r(.31,.77),r()<.45);
 block(-10,-10,1560,y+20,air,.66);haze(y-160,123,light,9);
 yield;drawing=true;temple(x,y-51*s,s);block(-10,-10,1560,y+20,light,.41);
 drawing=false;for(let i=0;i<19;i++)grove(pick(r(x-580,x-138),r(x+153,x+620)),y+5,r(60,205));
 haze(y-47,92,light,12);
 yield;drawing=true;roads();haze(y,47,light,9);
 for(let i=0;i<7;i++)fog(i*251,y,212,38,light,23);

 yield;
 if(kind===0){
 stairs(u,598,297,65,11);arch(u,598,plan.big,true,true);
 yield;stairs(314,591,333,77,12);arch(314,591,plan.small,false,true);ward(304,582,.68);
 yield;drawing=false;haze(576,86,bone,7);
 for(let i=0;i<8;i++)grove(pick(r(0,204),r(1290,1530)),r(593,680),r(118,337));
 cast(196,661,57,772);cast(u-122,650,42,490);
 yield;drawing=true;drift(u-77,465,r(10,371),-17,111,171,-143);
 yield;drift(u-71,467,1497,63,46,91,-24);

 }else{drawing=true;yield* alternate(kind,x,y,u)}
 yield;drawing=false;for(let i=0;i<6;i++)meadow(pick(r(120,470),r(1110,1460)),r(670,829),62,55,53);
 yield;
 for(let d of [-1,1]){
 let a=d<0?r(-43,92):r(1415,1561);
 drawing=true;if(kind!==1&&(kind!==4||d<0))column(a,-121,r(145,238),1004,kind!==4);
 drawing=false;meadow(a,953,163,171,301);yield;
 }
 drawing=true;for(let i=0;i<6;i++)sheet(r(1030,1360),r(834,963),r(58,124),r(-1.7,.5));
 drawing=false;patina();ctx.restore();yield;
}
// Accumulations of thin glazes, broken pigment and pencil hatching.
function patina(){
 for(let i=0;i<390;i++){
 let x=r(W),y=r(H),c=pick(P.wood,shade,light,P.rose,P.straw,P.moss),s=r(3,42);
 dab(deform(ellPts(x,y,s*r(.4,2),s,8),3,1.27),c,r(.014,.068));
 for(let j=0;j<21;j++){
 let u=x+gauss()*s,v=y+gauss()*s;
 dab(ellPts(u,v,r(.4,4),r(.5,3),5),c,r(.03,.19))
 }
 if(i%4===0)for(let j=0;j<14;j++){
 let u=x+j*2.3,v=y+gauss()*4;
 nib(u,v,u+r(3,12),v-r(6,20),c,.16,.73)
 }
 }
}
// A vacant bed just inside the passable arch.
function ward(x,y,s){
 local(x,y,s,()=>{
 for(let u of [-52,52]){
 nib(u,-57,u,-4,shade,.88,3);dab(ellPts(u,-4,4,4),shade,.75)
 }
 block(-51,-42,101,14,light);block(-54,-30,107,5,shade);
 pigment([[-44,-42],[-39,-51],[-19,-50],[-11,-42]],light);
 pigment([[-9,-44],[45,-42],[46,-16],[36,-14],[32,-22],[-8,-25]],P.sage,.83);
 nib(67,-106,67,-4,shade,.92,2);nib(55,-105,76,-105,shade,.9,2);
 nib(57,-105,57,-99,shade,.9,1);block(51,-99,12,21,light);
 nib(57,-78,50,-45,shade,.56,1)
 })
}




// A field of damp paper at several scales. The spreading edge follows pigment
// darkness so pencil, paper corners and fluting reach further into the margin.
function field(size){
 let w=Math.ceil(W/size)+2,h=Math.ceil(H/size)+2;
 let grid=Float32Array.from({length:w*h},()=>random(-1,1));
 return (x,y)=>{
  x/=size;y/=size;
  let i=floor(y)*w+floor(x),u=x%1,v=y%1;
  u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(grid[i],grid[i+1],u),lerp(grid[i+w],grid[i+w+1],u),v)
 }
}
const clamp=t=>Math.max(0,Math.min(1,t));
function guides(){
 // Only shared perspective goes here. Individual architecture is traced
 // directly from the geometry of each deposit by trace().
 const {focus:x,horizon:y,scale:s}=plan
 const studies=[[0,y,W,y],[x,48,x,795],[0,599,W,599]]
 for(let i=-5;i<=5;i++)studies.push([x,y,x+i*232,960])
 for(let d of [-1,1]){
  studies.push([x+d*137*s,y+20,x+d*137*s,y-230*s,x,y-273*s])
  studies.push([x+d*34,y,750+d*160,700,560+d*485,1000])
 }
 if(plan.mirror)for(let q of studies)for(let i=0;i<q.length;i+=2)q[i]=W-q[i]
 return studies
}
function finish(){
 randomSeed(seed^0x567ac);
 let broad=field(167),pool=field(48),edge=field(14),tooth=field(3),fibre=field(6);
 let grain=new Float32Array(W*H),dryness=new Float32Array(W*H),warp=new Int16Array(W*H);
 let wet=new Float32Array(W*H),bleed=new Float32Array(W*H),paper=new Uint8ClampedArray(W*H);
 let flow=new Float32Array(W/4*H/4);
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  let a=broad(x,y),b=pool(x,y),c=edge(x,y),d=tooth(x,y),f=fibre(x,y);
  let bloom=a*.45+b*.36+c*.17+d*.09;
  wet[i]=bloom;grain[i]=d;dryness[i]=.23*f+.12*d;
  warp[i]=Math.round(1.1*d+1.9*f)+W*Math.round(d-f+1.65*c);
  bleed[i]=y-192+116*a+64*b+24*c+12*d+10*f+random(-6,6)+40*Math.sin(x*.006+seed);
  paper[i]=255*clamp((bleed[i]+68)/135)*clamp(y/64);
  if(!(x%4||y%4))flow[(y/4)*(W/4)+x/4]=.47+.33*bloom+.17*Math.sin(x*.009+y*.012)+.11*Math.sin(y*.027-x*.003)+d*.025
 }
 function stain({frame,x,y,w,h,direction,end},index){
  const data=frame.data,src=data.slice()
  for(let row=0,j=0;row<h;row++)for(let col=0;col<w;col++,j+=4){
   if(!src[j+3])continue
   let i=(row+y)*W+col+x,v=wet[i],d=grain[i]
   let dy=Math.round(warp[i]/W),k=j+4*(warp[i]+dy*(w-W))
   if(!src[k+3])k=j
   let strength=clamp((247-src[j+1])/153)
   let fringe=clamp((bleed[i]+strength*98+54)/174)*clamp((y+row)/67)
   let dry=clamp((v+dryness[i]-.38)*3.8)
   let deposit=.73+.2*strength-.23*v+.06*d+.075*Math.exp(-Math.abs(v-.26)*49)
   data[j+3]=src[j+3]*fringe*clamp(deposit-dry*.48)*(index===0?.66:1)
   for(let ch=0;ch<3;ch++)data[j+ch]=.62*src[j+ch]+.38*src[k+ch]+v*13
  }
  const tile=new OffscreenCanvas(w,h)
  tile.getContext('2d',{willReadFrequently:true}).putImageData(frame,0,0)
  return {x,y,direction,end,image:tile.transferToImageBitmap()}
 }
 let plates=passes.map(stain)
 passes.length=0
 // Graphite follows selected contours, with broken return strokes and hatching.
 let strokes=[];
 function pencil(q,alpha,width){
  let pts=[];
  for(let j=0;j<q.length-2;j+=2){
   let n=Math.ceil(dist(...q.slice(j,j+4))/24);
   for(let k=0;k<n;k++)pts.push(lerp(q[j],q[j+2],k/n)+gauss()*.95,lerp(q[j+1],q[j+3],k/n)+gauss()*.92)
  }
  strokes.push([alpha,width,...pts,...q.slice(-2)])
 }

 let outlines=[0];
 for(let q of lines){
  let [x,y,u,v]=q;
  if(q.length>24&&random()<.63){outlines.push(strokes.length);continue}
  pencil(q,random(.26,.66),random(.55,1.55));
  if(random()<.27)pencil([x+gauss()*2,y,u+gauss()*6,v+gauss()*3],.32,.83);
  if(Math.abs(u-x)>25&&Math.abs(v-y)<8&&random()<.49){
   for(let j=0;j<13;j++){
    let a=x+Math.sign(u-x)*j*2.4,b=y+gauss()*2;
    pencil([a,b,a+random(4,10),b-random(5,17)],.39,random(.55,1.1))
   }
  }
  outlines.push(strokes.length)
 }
 for(let p of plates)p.end=outlines[p.end]
 const cut=[plan.mirror?W-plan.lead:plan.lead,plan.base,r(1.04,1.25)]
 postMessage({plates,strokes,paper,flow,cut},[...plates.map(p=>p.image),paper.buffer,flow.buffer])
}
onmessage=({data})=>{
 seed=data.seed;animate=data.animate;
 g=new OffscreenCanvas(W,H);ctx=g.getContext('2d',{willReadFrequently:true});
 for(const deposit of paintEdition())checkpoint()
 finish()
}


}
