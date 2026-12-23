// noprotect
// India, part 3: the land, the pieces every monument is built from, and the loose end of the saree

// mix two group colours (by name) into one hex colour
const cmx=(a,b,t)=>'#'+[1,3,5].map(i=>round(lerp(parseInt(P(a).slice(i,i+2),16),parseInt(P(b).slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
// ---------- landscape ----------
function landscape() {
  const g=L.sky,c=dc(g),gg=L.ground,blob=(x,y,rx,ry)=>Array.from({ length:9 },(_,i)=>[x+rx*cos(i*.698),y+ry*sin(i*.698)]);
  const gr=c.createLinearGradient(0,0,0,800);
  [[0,cmx('wood','clay',.5)],[.35,cmx('clay','straw',.45)],[.7,cmx('clay','cream',.55)],[1,cmx('rose','cream',.3)]].forEach(([s,k])=>gr.addColorStop(s,k));
  c.fillStyle=gr;c.fillRect(0,0,W,H);
  times(420,()=>{ c.fillStyle=rgba(P(pick(['cream','clay','rose','straw'])),.035);c.beginPath();c.ellipse(random(W),random(680),random(90,380),random(6,34),random(-.06,.06),0,6.28);c.fill();});
  [[-40,random(120,190),'wood',.035],[random(350,420),900,'cream',.05],[random(500,560),900,'rose',.04]].forEach(([a,b,k,al])=>wash(g,torn(-90,a,W+90,b,16),P(k),al,7,1.1,0));   // torn bands of sky
  [[650,130,.0016,'clay',.06],[690,110,.002,cmx('moss','straw',.4),.07],[745,80,.0025,cmx('moss','straw',.25),.1]].forEach(([yb,amp,f,k,a])=>wash(L.hills,Array.from({ length:43 },(_,i)=>[i*48-60,yb-amp*noise(i*48*f,yb)]).concat([[W+60,900],[-60,900]]),k[0] === '#' ? k : P(k),a,9,.5,1));   // hills
  [[30,835,1.5],[190,838,1.1],[345,832,.85],[470,822,.6],[1450,822,.6],[1575,832,.85],[1730,838,1.1],[1890,835,1.5]].forEach(([x,y,s])=>{
    s *= random(.85,1.15);x += random(-25,25);
    times(26,i=>wash(L.trees,blob(x+random(-80,80)*s,y-random(0,165)*s,random(18,52)*s,random(16,40)*s),pick([P('moss'),P('moss'),cmx('moss','straw',.3),P('brick')]),.13,4,1.5,1));
  });
  [[816,1100,cmx('moss','straw',.5),.15,9,6],[868,H+60,'moss',.07,7,12],[960,H+60,cmx('moss','straw',.3),.1,7,14],[1035,H+60,'brick',.07,6,16]].forEach(([a,b,k,al,ly,am])=>wash(L.fields,torn(-60,a,W+60,b,am),k[0] === '#' ? k : P(k),al,ly,.7,1));   // fields
  const m=cloud(.32,.6,.035);   // the same paper stains on every layer
  ['sky','hills','trees','fields'].forEach(k=>{ const d=dc(L[k]);d.save();d.globalCompositeOperation='source-atop';d.drawImage(m,0,0,W,H);d.restore();});
}
// what grows along the path: cypress trees, palms or round bushes. s = 0 far away, 1 near
function planting(kind) {
  const gg=L.ground;
  times(12,i=>{
    const s=floor(i/2)/5,y=876+196*pow(s,1.2),x=CX+(i % 2*2-1)*(262+(y-840)*1.12);
    if (kind !== 'cypress') { (kind === 'palm' ? palm : bush)(gg,x+random(-14,14),y,s);return;}
    const h=84+190*s,w=10+19*s,half=t=>w*sin(min(1,t*1.5+.06)*1.57)*(1-.35*t),pts=[];
    times(11,k=>pts.push([x-half(k/10),y-h*(1-k/10)]));times(11,k=>pts.push([x+half(1-k/10),y-h*k/10]));
    wash(gg,pts,cmx('moss','soot',.35),.2,7,.42,1);
    wash(gg,pts.map(([a,b])=>[x+(a-x)*.5+w*.3,b+4]),cmx('moss','soot',.7),.14,4,.6,0);   // shaded side
  });
}
function palm(g,x,y,s) {
  const h=120+230*s,lean=random(-.12,.12)*h,w=5+6*s,top=[x+lean,y-h],trunk=[];
  times(7,i=>trunk.push([x+lean*pow(i/6,2)-w*(1.3-i/9),y-h*i/6]));times(7,i=>trunk.push([x+lean*pow(1-i/6,2)+w*(1.3-(6-i)/9),y-h*(1-i/6)]));
  wash(g,trunk,cmx('wood','soot',.35),.24,6,.13,0);
  times(11,i=>{   // the leaves: long thin shapes that hang down at their ends
    const a=-PI*(i/10)*1.16+.25,l=(44+64*s)*random(.8,1.15),up=[],down=[];
    times(7,k=>{ const u=k/6,px=top[0]+cos(a)*l*u,py=top[1]+sin(a)*l*u*.75+l*.42*u*u,t=(5+7*s)*sin(u*PI*.9+.2);up.push([px,py-t*.4]);down.unshift([px,py+t]);});
    wash(g,up.concat(down),cmx('moss','soot',random(.15,.55)),.22,5,.5,0);
  });
}
function bush(g,x,y,s) {
  const r=20+34*s;
  times(5,i=>{ const bx=x+random(-.9,.9)*r,by=y-random(.2,.8)*r;wash(g,Array.from({ length:9 },(_,k)=>[bx+r*random(.6,.8)*cos(k*.698),by+r*random(.5,.7)*sin(k*.698)]),cmx('moss',i % 2 ? 'soot' : 'straw',i % 2 ? .4 : .15),.16,5,.9,1);});
}
// ---------- building ----------
const DP=[0,14,50,98,132,140,128,112],DT=[0,.06,.15,.3,.5,.68,.85,1];
function dprof(t) {
  let i=0;while (i < 6 && t > DT[i+1]) i++;
  const p=k=>DP[constrain(k,0,7)];
  const u=(t-DT[i])/(DT[i+1]-DT[i]),[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];
  return max(0,.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u ** 3));
}
const onion=(cx,y0,y1,hm,pat,n,al)=>drape(L.bld,{ y0,y1,xl:t=>cx-dprof(t)*hm/140,xr:t=>cx+dprof(t)*hm/140,pat,n,round:true,torn:1.5,alpha:al });
function finial(cx,y,len,al) {
  const c=dc(L.bld);c.strokeStyle=rgba(P('brass'),al);c.lineWidth=max(1,len/28);
  c.beginPath();c.moveTo(cx,y);c.lineTo(cx,y-len);c.stroke();c.beginPath();c.arc(cx,y-len,len/14,.2,2.94);c.stroke();
}
function chhatri(cx,by,w,pat,al) {
  const k=w/84,ey=by-55*k,c=dc(L.bld);
  c.fillStyle=rgba(P('brick'),al);c.fillRect(cx-38*k,ey,76*k,by-ey);
  [-.4,-.14,.14,.4].forEach(f=>panel(L.bld,cx+f*w-4*k,ey,cx+f*w+4*k,by+2,pat,1,{ torn:.6,shade:.7,alpha:al,threads:false }));
  panel(L.bld,cx-46*k,ey-14*k,cx+46*k,ey,pat,3,{ torn:1,alpha:al });
  onion(cx,ey-54*k,ey-12*k,26*k,pat,7,al);finial(cx,ey-54*k,11*k,al);
}
function minaret(cx,k,al,pats,top) {
  const yb=B+4,hs=322*k,ys=i=>yb-hs*i/3,hw=y=>(27-8*(yb-y)/hs)*k;
  times(3,i=>{ const a=ys(i+1),b=ys(i);drape(L.bld,{ y0:a,y1:b+2,xl:t=>cx-hw(lerp(a,b,t)),xr:t=>cx+hw(lerp(a,b,t)),pat:pats[i],n:7,round:true,torn:1.8,alpha:al });});
  times(3,i=>panel(L.bld,cx-32*k,ys(i+1)-8*k,cx+32*k,ys(i+1)+6*k,ZH,1,{ ...ZO,threads:false,alpha:al }));
  chhatri(cx,ys(3)-6*k,46*k,top,al);
}
function arch(cx,by,w,h,pat,n,veil) {
  const r=w*.85,ph=acos(1-w/(2*r)),sp=by-h+r*sin(ph),c=dc(L.bld),left=[[cx-w/2,by],[cx-w/2,sp]];
  times(10,i=>{ const a=ph*(i+1)/10;left.push([cx-w/2+r-r*cos(a),sp-r*sin(a)]);});
  const o=[...left,...left.slice(0,-1).reverse().map(p=>[2*cx-p[0],p[1]])];
  panel(L.bld,cx-w/2,by-h,cx+w/2,by,pat,n,{ mask:o,torn:0,shade:1.5,threads:false });
  const gr=c.createLinearGradient(0,by-h,0,by);gr.addColorStop(0,rgba(P('soot'),veil+.4));gr.addColorStop(1,rgba(P('soot'),veil-.05));
  c.save();c.shadowColor=rgba(P('soot'),.5);c.shadowBlur=9;path(c,o);c.fillStyle=gr;c.fill();c.restore();   // wet dark wash, deepest at the top
  c.lineJoin='round';[[.6,1,0],[.3,.5,1.5]].forEach(([al,k,e])=>{ c.strokeStyle=rgba(LOOK.hem,al);c.lineWidth=(w > 100 ? 6 : 3.5)*k;path(c,o.map(p=>[p[0]+e,p[1]+e]),1);c.stroke();});   // painted hem band
  stitch(L.bld,o,LOOK.thread);
}
// the monument of this picture (monuments.js), made of cloth, then painted over
function building() {
  const bl=L.bld,c=dc(bl),p=shuffle(PALE);MAIN=p[0];SHAPES=[];
  MON.draw(bl,p,shuffle(RICH));
  // see-through washes: shade on the right, blotches all over
  c.save();c.globalCompositeOperation='source-atop';
  wash(bl,torn(CX+40,90,W,880,20),P('wood'),.03,7,.4,0);
  mottle(c,0,.45,.07);
  c.restore();
  // painting filter, then blooms and splashes
  watercolour(bl,400,70,1120,820,1);
  bloom(bl,20,CX-470,CX+470,B-570,B+60);
  specks(bl,100,CX,B-250,380,230);
}
// ---------- the pallu: loose end of the sari ----------
const leave=y=>{ const k=max(0,(y-780)/300);return CX+46*sin(k*4.2)*min(1,k*2);};   // the middle line of the path to the door
function makePallu() {
  const g=L.pallu,c=dc(g),ns=random(50),pat=LOOK.end,pc=leave;
  const k=y=>max(0,(y-780)/300),pw=y=>72+(CONFIG.palluW-72)*pow(k(y),1.25)+50*k(y)*(noise(y*.014+ns)-.5);
  const lf=(a,b)=>t=>pc(lerp(a,b,t))-pw(lerp(a,b,t))/2,rf=(a,b)=>t=>pc(lerp(a,b,t))+pw(lerp(a,b,t))/2;
  const A=764,E=1110,w=x=>1000+16*sin(x*.011+ns)+10*sin(x*.031),lx=lf(A,E),rx=rf(A,E),bd=t=>5+30*t;
  drape(g,{ y0:A,y1:E,xl:lx,xr:rx,pat:MAIN,n:1,torn:2,shade:.25,far:true });
  // the richer end panel, as on a real sari
  const x0=lx(.85),x1=rx(.85),m=[];times(40,i=>{ const x=lerp(x0,x1,i/39);m.push([x,w(x)]);});
  drape(g,{ y0:960,y1:E,xl:lf(960,E),xr:rf(960,E),pat,n:1,shade:.25,far:true,mask:[[lx(1),w(x0)],...m,[rx(1),w(x1)],[rx(1),E],[lx(1),E]],on:true,threads:false });
  drape(g,{ horiz:true,y0:x0,y1:x1,xl:t=>w(lerp(x0,x1,t))-16,xr:t=>w(lerp(x0,x1,t))+16,pat:ZV,n:1,...ZO,on:true,threads:false });
  const e=o=>drape(g,{ y0:A,y1:E,pat:ZV,n:1,...ZO,...o });
  e({ xl:lx,xr:t=>lx(t)+bd(t) });e({ xl:t=>rx(t)-bd(t),xr:rx });
  const f=c.createLinearGradient(0,766,0,806);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');   // it comes out of the dark doorway
  c.save();c.globalCompositeOperation='destination-out';c.fillStyle=f;c.fillRect(CX-200,740,400,66);
  c.globalCompositeOperation='source-atop';mottle(c,0,.45,.06);c.restore();
  watercolour(g,500,740,920,340,1);
  bloom(g,12,CX-300,CX+300,800,1060);specks(g,40,CX,960,300,120);
}
