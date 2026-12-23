/* Coordinates are in cover widths. The hinge runs vertically through x = 0. */
const book = {
  cover: '#e6e3d9', artwork: '', board: '#cbc7ba', page: '#fffef9',
  height: 1.47, thickness: .068, shadow: 1,
  duration: 3100, ease: x => x*x*(3-2*x)
};

function entrance(button, finish) {
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const art = new Image();
  if (book.artwork) art.src = book.artwork;
  const background = getComputedStyle(document.body).backgroundColor;
  const h = book.height/2, d = book.thickness;
  let frame, start, time = 0, w, height, unit;
  const mix = (a,b,k) => a+(b-a)*k;
  const phase = (a,b) => book.ease(Math.max(0, Math.min(1,(time-a)/(b-a))));
  function path(points) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
  }
  function fill(points,color) {
    path(points);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function shade(a,b,stops) {
    const g = ctx.createLinearGradient(a[0],0,b[0],0);
    for (const [p,c] of stops) g.addColorStop(p,c);
    return g;
  }
  function render() {
    const lift = phase(0,.26)-phase(.28,.62);
    const opening = phase(.19,.57), zoom = phase(.62,1);
    const yaw = .052*(1-opening) + 1.31*lift;
    const scale = mix(unit*(1+.10*lift), Math.max(w*1.24,height*.81),zoom);
    const ox = w/2 - scale*mix(.478*(1-phase(.02,.29)),.5,zoom);
    const oy = height/2 - scale*(-.013+.046*lift)*(1-opening);
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    function project(x,y,z) {
      const perspective = 4.7/(4.7 - x*sin - z*cos);
      return [ox+scale*(x*cos-z*sin-.31*z*(1-phase(0,.19)))*perspective,oy+scale*(y-.41*z*(1-phase(0,.19)))*perspective];
    }
    ctx.clearRect(0,0,w,height);
    // Each leaf bends along its length. Integrate tangent angles to preserve paper length.
    function sheet(angle,z,curve,inset=0,depth=0) {
      const top=[], bottom=[], profile=[];
      let x=0;
      for(let i=0;i<=64;i++) {
        const u=i/64, tangent=angle+curve*(.5-(i-.5)/64);
        if(i) {
          x+=Math.cos(tangent)*(1-inset)/64;
          z+=Math.sin(tangent)*(1-inset)/64;
        }
        const r=.024, corner=r-Math.sqrt(r*r-Math.max(0,u-1+r)**2);
        const edge=h-inset-corner;
        top.push(project(x,-edge,z));
        bottom.push(project(x,edge,z));
        profile.push([x,edge,z]);
      }
      const face=top.concat(bottom.slice().reverse());
      if(depth) {
        const under=profile.map(([x,y,z])=>project(x+depth*Math.sin(angle),y,z-depth*Math.cos(angle)));
        fill(bottom.concat(under.reverse()),'#b5b0a4');
        const [X,Y,Z]=profile[64];
        const end=y=>project(X+depth*Math.sin(angle),y,Z-depth*Math.cos(angle));
        fill([top[64],bottom[64],end(Y),end(-Y)],book.board);
      }
      return {face,top,bottom,profile};
    }
    function paint(s,color,stops) {
      fill(s.face,color);
      if(stops) fill(s.face,shade(s.top[0],s.top[64],stops));
    }
    const back=sheet(0,0,0);

    function cast(face,blur,dx,dy,alpha) {
      ctx.save();
      ctx.shadowColor='rgba(42,34,20,'+alpha*book.shadow+')';
      ctx.shadowBlur=blur*scale;
      ctx.shadowOffsetX=dx*scale;
      ctx.shadowOffsetY=dy*scale;
      fill(face,book.board);
      ctx.restore();
    }
    function ground(s) {
      cast(s.face,.078+.085*lift,.042+.08*lift,.066+.16*lift,.29);
      cast(s.face,.018+.05*lift,.009,.013,.26*(1-lift));
    }
    ground(back);
    if(opening>.53) {
      const bottom=sheet(Math.PI*opening,d,0);
      ground(bottom);
      paint(bottom,book.board);
    }
    paint(sheet(0,0,0,0,.009),book.board);
    // Parallel cut edges of the text block.
    for(let i=0;i<=27;i++) {
      const z=d*i/28;
      const leaf=sheet(0,z,0,.006+(.0009*(i%3)));
      fill(leaf.face,i%4===0?'#c0bdb3':'#ebe9df');
    }
    const right=sheet(0,d,.17*(1-zoom),.006);
    paint(right,background,[[0,'#33241242'],[.022,'#49341a24'],[.085,'#76634609'],[.18,'#ffffff20'],[.34,'#ffffff00']]);
    if(opening<.6) {
      ctx.save();
      path(right.face);ctx.clip();
      const edge=1-opening*1.67;
      fill(right.face,shade(right.top[0],right.top[64],[[0,'#38261266'],[Math.max(0,edge-.2),'#3826123d'],[edge,'#38261200']]));
      ctx.restore();
    }
    function cover() {
      const angle=Math.PI*opening;
      const s=sheet(angle,d+.006,0,0,.009);
      const outside=angle+yaw<Math.PI/2;
      paint(s,outside?book.cover:book.board);
      if(outside && art.naturalWidth) {
        ctx.save();path(s.face);ctx.clip();
        for(let i=0;i<64;i++){
          const [x,y]=s.top[i];
          ctx.drawImage(art,i*art.width/64,0,art.width/64,art.height,x,y,s.top[i+1][0]-x+1,s.bottom[i][1]-y);
        }
        ctx.restore();
      }
      paint(s,'transparent',[[0,'#463b2660'],[.008,'#ffffff45'],[.028,'#ffffff12'],[.067,'#5c503510'],[.078,'#43351d32'],[.083,'#ffffff66'],[.095,'#ffffff00'],[.985,'#ffffff10'],[.998,'#ffffff60'],[1,'#53483640']]);
      ctx.strokeStyle='#847d6d50';ctx.lineWidth=.0014*scale;ctx.stroke();
    }
    const leaves=[];
    for(let i=0;i<9;i++) {
      const turn=phase(.205+i*.018,.468+i*.018);
      const curl=Math.sin(Math.PI*turn);
      const angle=Math.PI*turn;
      const s=sheet(angle,d+.003-i*.0003,.93*curl+.17*turn,.009);
      leaves.push({s,angle,curl,turn});
    }
    function turnPage({s,angle,curl,turn}) {
      ctx.save();
      ctx.shadowColor='rgba(34,27,18,'+(.21*curl*book.shadow)+')';
      ctx.shadowBlur=scale*(.008+.04*curl);
      ctx.shadowOffsetX=scale*.04*curl;
      paint(s,book.page);
      ctx.restore();
      const dark=.08+.27*Math.abs(Math.sin(angle+yaw));
      paint(s,'transparent',[[0,'rgba(48,35,21,'+(dark+.14)+')'],[.09,'#5742210e'],[.33,'#ffffff22'],[1,'rgba(50,42,24,'+dark*curl+')']]);
      ctx.strokeStyle='rgba(92,81,69,'+(.14+.26*curl)+')';ctx.lineWidth=.001*scale;ctx.stroke();
    }
    if(opening>0 && zoom<.99) {
      if(opening*Math.PI+yaw>=Math.PI/2) cover();
      leaves.filter(p=>p.angle+yaw>=Math.PI/2).forEach(turnPage);
      leaves.reverse().filter(p=>p.angle+yaw<Math.PI/2).forEach(turnPage);
    }
    if(opening*Math.PI+yaw<Math.PI/2) cover();
  }
  function resize() {
    const ratio=Math.min(devicePixelRatio,2);
    w=canvas.width=Math.round(innerWidth*ratio);
    height=canvas.height=Math.round(innerHeight*ratio);
    unit=Math.min(height*.405,w*.445);
    button.style.width=unit/ratio+'px';
    button.style.height=unit*book.height/ratio+'px';
    render();
  }
  function tick(now) {
    start??=now;
    time=Math.min(1,(now-start)/book.duration);
    render();
    if(time<1) frame=requestAnimationFrame(tick);
    else finish();
  }
  button.onclick=()=>{
    button.disabled=true;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    frame=requestAnimationFrame(tick);
  };
  art.onload=render;
  resize();
  window.addEventListener('resize',resize);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize)};
}


