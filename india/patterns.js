// noprotect
// India, part 1: the sari patterns and their colours
// Only these: paisley, buti, ikat, patola, bandhani, leheriya, ajrakh, sanganeri, kalamkari, temple, brocade

let X,K;   // drawing context and colours of the swatch being drawn
// eight colourways: 3 or 4 accents each
const WAYS='rose moss brass,plum straw rose,moss clay straw,red straw moss,brass moss red,clay rose moss straw,moss plum brass,red rose straw'.split(',').map(w=>w.split(' '));
const lum=h=>(.3*parseInt(h.slice(1,3),16)+.59*parseInt(h.slice(3,5),16)+.11*parseInt(h.slice(5,7),16))/255;
function mixc(a,b,t) { return '#'+[1,3,5].map(i=>round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join(''); }
const FL=(col,al)=>{ X.globalAlpha=al ?? random(.72,.95);X.fillStyle=col;X.fill();X.globalAlpha=1;};
const SK=(col,w,al)=>{ X.globalAlpha=al ?? random(.72,.95);X.strokeStyle=col;X.lineWidth=w;X.stroke();X.globalAlpha=1;};
const DS=(x,y,r)=>{ X.beginPath();X.arc(x,y,r,0,6.283);};
const PT=(l,w)=>{ X.beginPath();X.moveTo(0,0);X.quadraticCurveTo(w,-l*.5,0,-l);X.quadraticCurveTo(-w,-l*.5,0,0);};
const AT=(x,y,a,fn)=>{ X.save();X.translate(x,y);X.rotate(a);fn();X.restore();};   // run fn moved and turned
const ROT=(a,fn)=>AT(0,0,a,fn);
const LT=(dx,al)=>AT(dx,1,0,()=>SK(K.l,1,al));   // light resist line
const BLOOM=(n,l,w,col,al)=>times(n,i=>ROT(i*TWO_PI/n,()=>{ PT(l,w);FL(col,al);}));
// draw a motif at x,y and again where it crosses the tile edge, so the tile repeats seamlessly
function rep(x,y,r,fn) {
  [-480,0,480].forEach(ox=>[-480,0,480].forEach(oy=>{
    if (x+ox > -r && x+ox < 480+r && y+oy > -r && y+oy < 480+r) AT(x+ox,y+oy,0,fn);
  }));
}
const PAT={
  // paisley: bent mango teardrop, flower, dotted edge; Kashmir
  paisley() {
    const body=()=>{ X.beginPath();X.moveTo(12,-29);X.bezierCurveTo(14,-13,19,-2,15,11);X.bezierCurveTo(11,26,-14,24,-15,9);X.bezierCurveTo(-16,-5,-1,-9,6,-21);X.bezierCurveTo(9,-27,7,-31,12,-29);};
    times(48,n=>{ const i=n % 8,f=i % 2 ? -1 : 1;
      rep(i*60+30,floor(n/8)*80+40+i % 2*40,50,()=>{
        X.scale(f,1);X.rotate(.12*f);body();FL(K.a);
        AT(1,2,0,()=>{ X.scale(.72,.74);body();SK(K.g,1.5,.85);});
        AT(0,6,0,()=>{ BLOOM(5,4.5,2.4,K.g,.9);DS(0,0,1.3);FL(K.d,.9);});
        X.scale(1.22,1.2);body();X.setLineDash([1,3.4]);X.lineCap='round';SK(K.a,1.7);X.setLineDash([]);
      });
    });
  },
  // buti: small block-printed flower sprigs; all over India
  buti() {
    times(100,n=>{ const i=n % 10;
      rep(i*48+24,floor(n/10)*48+24+i % 2*24,16,()=>{
        X.beginPath();X.moveTo(0,12);X.quadraticCurveTo(3,4,0,-3);SK(K.b,1.4);
        [-.9,.9].forEach(s=>AT(0,6,s,()=>{ PT(10,3.6);FL(K.b);}));
        AT(random(-.6,.6),-8,0,()=>{ BLOOM(5,7.5,3.2,K.a);DS(0,0,1.9);FL(K.d,.9);});
      });
    });
  },
  // ikat: stepped, feathered diamonds and chevrons; Odisha
  ikat() {
    const row=(x,y,hw,col)=>{ [[2.4,.35],[0,.65]].forEach(e=>{ X.globalAlpha=e[1]*random(.7,1);X.fillStyle=col;X.fillRect(x-hw-e[0]+random(-1,1),y,2*hw+2*e[0],2);});X.globalAlpha=1;};
    times(36,n=>{ const j=floor(n/6);
      rep(n % 6*80+40+j % 2*40,j*80+40,48,()=>times(34,k=>{ const y=k*2-34,hw=floor((1-abs(y+1)/34)*7)/7*32+1.5;row(0,y,hw,K.a);if (hw > 15) row(0,y,hw*.42,K.b);}));
    });
    times(240,x=>times(6,j=>row(x*2,j*80+floor(abs(x*2 % 40-20)/4)*2-5,1,K.b)));
  },
  // patola: double ikat grid of stepped flowers; Patan, Gujarat
  patola() {
    const on=(m,x,y)=>{ const u=abs(x-3.5),v=abs(y-3.5),d=u+v;return m ? min(u,v) < 2 && d <= 5 || d >= 6 : d >= 3 && d <= 4 || d <= 1;};   // stepped flower or diamond in an 8x8 grid
    times(100,n=>{ const i=n % 10,j=floor(n/10),m=(i+j) % 2,col=m ? K.b : K.a;
      X.globalAlpha=.12;X.fillStyle=col;X.fillRect(i*48,j*48,48,48);
      times(64,q=>{ const x=q % 8,y=floor(q/8);if (on(m,x,y)) { X.globalAlpha=random(.6,.9);X.fillStyle=col;X.fillRect(i*48+x*6+random(-.5,.5),j*48+y*6+random(-.5,.5),6.4,6.4);}});
    });
    X.globalAlpha=.6;X.fillStyle=K.d;
    times(80,k=>times(10,i=>{ const o=(k >> 1) % 2*2;X.fillRect(i*48+o-1,k*6,2,6);X.fillRect(k*6,i*48+o-1,6,2);}));
    X.globalAlpha=1;
  },
  // bandhani: tie-dye dots in rings, diamonds, lines; Gujarat
  bandhani() {
    const dt=(x,y,r)=>{ X.beginPath();X.roundRect(x-r,y-r,2*r,2*r,r*.7);FL(K.a,random(.55,.85));DS(x,y,r*.4);FL(K.d,.85);};
    times(64,n=>{
      rep(n % 8*60+30,floor(n/8)*60+30,36,()=>{
        dt(0,0,2.8);times(8,k=>dt(cos(k*.785)*11,sin(k*.785)*11,2.1));
        times(4,k=>dt(cos(k*1.571)*21,sin(k*1.571)*21,2.2));
        times(9,k=>{ dt(-30+k*6+6,-30,1.6);dt(-30,-30+k*6+6,1.6);});
        dt(-30,-30,3);
      });
    });
  },
  // leheriya: tie-dye diagonal wave stripes; Rajasthan
  leheriya() {
    X.lineCap='round';
    times(41,n=>{ const k=n-20,m=((k % 4)+4) % 4,col=[K.a,K.d,K.b,K.d][m],w=[12,1.4,8,1.4][m];
      [[5,.12],[2.2,.22],[0,.7]].forEach((e,p)=>{
        X.beginPath();
        times(51,q=>{ const s=q*10-10,u=s*.01309,y=s-k*24+6*sin(s*TWO_PI/96)+(noise(2+cos(u)*1.5+p*9,2+sin(u)*1.5,((k % 20)+20) % 20*3.1)-.5)*7;X[q ? 'lineTo' : 'moveTo'](s,y);});
        SK(col,w+e[0],e[1]*(m % 2 ? 2 : 1));
      });
    });
  },
  // ajrakh: block-printed stars, circles, dot grid; Kutch
  ajrakh() {
    const star=r=>{ X.beginPath();times(16,k=>{ const q=k*.3927-1.5708,rr=k % 2 ? r*.62 : r;X[k ? 'lineTo' : 'moveTo'](cos(q)*rr,sin(q)*rr);});X.closePath();};
    times(36,n=>{ const x=n % 6*80+40,y=floor(n/6)*80+40;
      rep(x,y,50,()=>{ star(27);FL(K.a);LT(1,.85);DS(0,0,9);FL(K.g,.9);DS(0,0,4);FL(K.b);
        DS(0,0,38);SK(K.a,3);LT(1,.8);});
      rep(x+40,y+40,50,()=>{ DS(0,0,38);SK(K.a,3);LT(-1,.8);times(9,q=>{ DS(q % 3*7-7,floor(q/3)*7-7,1.7);FL(K.b);});});
    });
  },
  // sanganeri: fine floral sprays on light ground; Sanganer
  sanganeri() {
    const sp=()=>{
      const bl=[[4,-25,4.6],[-9,-11,3.8],[9,2,3.8],[-4,14,3.2]];
      X.beginPath();X.moveTo(0,26);X.bezierCurveTo(12,10,-12,-6,4,-25);SK(K.b,1,.8);
      bl.forEach(p=>{ X.beginPath();X.moveTo(p[0] > 0 ? 3 : -2,p[1]+11);X.quadraticCurveTo(p[0]*.4,p[1]+6,p[0],p[1]);SK(K.b,.8,.7);});
      [[6,-6,.8],[-6,4,-.9],[3,-16,.6],[-3,20,-.5]].forEach(l=>AT(l[0],l[1],l[2],()=>{ PT(8,2.6);FL(K.b,.75);}));
      bl.forEach(p=>AT(p[0],p[1],random(1),()=>{ BLOOM(5,p[2],p[2]*.55,K.a,.78);DS(0,0,1);FL(K.d,.9);}));
    };
    times(80,n=>{ const i=n % 10,f=i % 2 ? -1 : 1;rep(i*48+24,floor(n/10)*60+30+i % 2*30,40,()=>{ X.scale(f,1);sp();});});
  },
  // kalamkari: pen-drawn vines, lotuses, leaves; Andhra Pradesh
  kalamkari() {
    const pl=(l,w,col)=>{ AT(random(-1.6,1.6),random(-1.6,1.6),0,()=>{ PT(l,w);FL(col,.62);});PT(l,w);SK(K.d,1.2,.9);};
    times(6,j=>{ const ph=j*1.3,yy=x=>j*80+40+16*sin(x*TWO_PI/120+ph);
      X.beginPath();times(83,q=>X[q ? 'lineTo' : 'moveTo'](q*6-6,yy(q*6-6)));SK(K.d,1.6,.9);
      times(8,k=>{ const x=k*60;
        rep(x,yy(x),30,()=>{ X.rotate(k % 4 ? 3.14 : 0);
          if (k % 2 === 0) { [-.9,.9,-.45,.45].forEach(a=>ROT(a,()=>pl(a % .9 ? 20 : 16,6.5,K.a)));pl(25,6,K.b);}
          else { ROT(-.9,()=>pl(20,5.5,K.b));ROT(.9,()=>pl(17,5,K.b));ROT(0,()=>pl(11,3.6,K.a));}
        });
      });
    });
  },
  // temple: rows of stepped spires facing each other; South India
  temple() {
    times(10,j=>{ const y=j*48;
      X.globalAlpha=.7;X.fillStyle=K.d;X.fillRect(0,y+2,480,1.2);X.fillRect(0,y+37,480,1.2);X.globalAlpha=1;
      times(15,i=>{ const x=i*32;
        times(5,s=>{ const w=(5-s)*5.6+2;X.globalAlpha=random(.75,.92);X.fillStyle=K.a;X.fillRect(x+16-w/2+random(-.4,.4),y+4+s*6,w,5.2);});X.globalAlpha=1;
        rep(x+32,y+20,20,()=>{ X.beginPath();X.moveTo(-16,-16);X.lineTo(16,-16);X.lineTo(0,14);X.closePath();SK(K.b,1.1,.85);});
      });
    });
  },
  // brocade: woven gold bootas on plain ground; Banaras
  brocade() {
    X.globalAlpha=.55;X.fillStyle=K.a;times(12,j=>{ X.fillRect(0,j*40,480,.8);X.fillRect(0,j*40+2.5,480,.6);});X.globalAlpha=1;
    times(144,n=>{ const i=n % 12;
      rep(i*40+20,floor(n/12)*40+20+i % 2*20,16,()=>{ BLOOM(8,10,3.2,K.a,.9);DS(0,0,3.4);FL(K.g,.9);DS(0,0,1.7);FL(K.a,.9);
        times(8,q=>{ DS(cos(q*.785+.39)*13,sin(q*.785+.39)*13,1.1);FL(K.a,.85);});
        X.fillStyle='rgba(255,240,190,.3)';times(7,q=>X.fillRect(-9,-10+q*3,18,.7));});
    });
  }
};
const NAMES=Object.keys(PAT);
// fine woven threads (w = width); columns repeat so the tile stays seamless
function weave(c,w) {
  times(240,i=>{ c.fillStyle='rgba(30,15,10,'+random(.01,.06)+')';c.fillRect(0,i*2,w,1);c.fillStyle='rgba(255,250,240,'+random(.01,.06)+')';c.fillRect(i*2,0,1,480);if (w > 480) c.fillRect(i*2+480,0,1,480);});
}
// one swatch: ground g, inks a and b; a tile is drawn, softened (watercolour bleed) and repeated twice
function swatch(kind,g,a,b,T,U) {
  X=dc(T);K={ g,a,b,d:mixc(a,P('brick'),.45),l:mixc(g,P('cream'),.55) };
  X.fillStyle=g;X.fillRect(0,0,480,480);
  times(24,()=>rep(random(480),random(480),90,()=>{ X.fillStyle=rgba(random() < .5 ? P('cream') : a,random(.03,.07));X.beginPath();X.ellipse(0,0,random(30,80),random(20,50),random(3),0,6.283);X.fill();}));
  PAT[kind]();
  const u=dc(U),o=mk(960,480),w=dc(o);
  times(9,n=>u.drawImage(T.canvas,n % 3*480,floor(n/3)*480));
  w.filter='blur(.7px)';w.drawImage(U.canvas,-480,-480);w.filter='none';
  weave(w,960);
  return o;
}
// woven gold border: lines, temple triangles, dots (repeats every 16 px)
function zari(vert,gz) {
  const g=mk(480,480),c=dc(g);
  c.fillStyle=gz;c.fillRect(0,0,480,480);
  times(30,k=>{
    const y=k*16;c.fillStyle=rgba(P('brass'),.8);c.fillRect(0,y+1,480,1);c.fillRect(0,y+14,480,1);
    times(48,i=>{ c.beginPath();c.moveTo(i*10+1.5,y+9);c.lineTo(i*10+8.5,y+9);c.lineTo(i*10+5,y+3.5);c.fill();c.fillRect(i*10+4.4,y+11,1.4,1.4);});
  });
  weave(c,480);
  if (!vert) return g;
  const g2=mk(480,480);dc(g2).setTransform(0,1,1,0,0,0);dc(g2).drawImage(g.canvas,0,0);g.remove();
  return g2;
}
function makePatterns() {
  const cw=pick(WAYS),ac=shuffle(cw),cr=P('cream'),bk=P('brick'),T=mk(480,480),U=mk(1440,1440),nm=shuffle(NAMES);
  const gr=ac.slice(0,3).map(n=>{ let h=mixc(cr,P(n),random(.62,.92));times(6,()=>{ if (lum(h) < .5) h=mixc(h,cr,.13);});return [n,h];});
  const G=shuffle([['',cr],...gr]);
  const ink=(n,gc)=>{ let h=mixc(P(n),cr,random(.02,.2));return lum(gc)-lum(h) < .26 ? mixc(h,bk,.5) : h;};
  PALE=nm.slice(0,8).map((k,i)=>{ const gc=G[i % 4],o=shuffle(cw.filter(n=>n !== gc[0])),a=k === 'brocade' ? mixc(P('brass'),bk,.5) : ink(o[0],gc[1]);
    return swatch(k,gc[1],a,ink(o[1] || o[0],gc[1]),T,U);});
  const deep=cw.filter(n=>['plum','moss','red','clay'].includes(n));
  RICH=shuffle(NAMES).slice(0,7).map(k=>{ const dg=mixc(P(pick([...deep,'brick','wood'])),bk,random(.22,.45)),s=shuffle(['brass','straw','cream','rose']);
    return swatch(k,dg,mixc(P(s[0]),cr,random(.1)),mixc(P(s[1]),cr,random(.1)),T,U);});
  T.remove();U.remove();
  const hem=mixc(P(pick(deep.concat('brick'))),bk,.3);
  ZH=zari(false,hem);ZV=zari(true,hem);
  LOOK={ hem,thread:P('straw'),end:pick(RICH) };
}
