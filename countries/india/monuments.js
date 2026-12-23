// noprotect
// India, part 4: the monuments. Every one is made of saree cloth with the pieces from scene.js.
// B = the ground, CX = the middle. p = pale fabrics (p[0] to p[7]), q = rich fabrics (q[0] to q[6]), ZH / ZV = the saree border, lying / standing.
// Every monument has a dark door in the middle of the ground: the loose end of the saree comes out of it.

const sd=[-1,1];   // left and right
function tajMahal(bl,p,q) {
  // left and right always match, like the real building
  const wall=(s,a,b,top,bot,pat,n,sh)=>panel(bl,CX+(s < 0 ? -b : a),top,CX+(s < 0 ? -a : b),bot,pat,n,{ torn:3,shade:sh });
  // underpainting: loose washes a bit bigger than the shapes, bleeding onto the sky
  const dm=Array.from({ length:17 },(_,i)=>[CX-6-dprof(i/16),B-590+i*13.6]);
  [[dm.concat(dm.slice().reverse().map(([x,y])=>[2*CX-x,y])),'cream','rose',.15],
   [[[CX-292,B+12],[CX-292,B-272],[CX-114,B-278],[CX-114,B-340],[CX+114,B-340],[CX+114,B-278],[CX+292,B-272],[CX+292,B+12]],'cream','straw',.2],
   ].forEach(([pts,a,b,t])=>wash(bl,pts.map(([x,y])=>[x+random(-7,7),y+random(-6,6)]),cmx(a,b,t),.08,6,1.1,1));
  sd.forEach(s=>{ minaret(CX+s*352,.88,.72,[p[1],p[2],p[1]],p[4]);chhatri(CX+s*125,B-266,70,p[4],.8);});
  // drum, then the main dome: gathered cloth tied in a knot at the top
  panel(bl,CX-112,B-376,CX+112,B-268,p[4],15,{ round:true,torn:1.5 });
  onion(CX,B-588,B-372,140,p[3],24,1);
  panel(bl,CX-113,B-380,CX+113,B-364,ZH,1,{ ...ZO,threads:false });
  finial(CX,B-604,64,1);
  const kn=t=>4+15*pow(abs(t-.6),1.1);drape(bl,{ y0:B-616,y1:B-576,xl:t=>CX-kn(t),xr:t=>CX+kn(t),pat:p[3],n:6,torn:2 });
  stitch(bl,[[CX-6,B-593],[CX+6,B-593]],LOOK.hem);stitch(bl,[[CX-6,B-590],[CX+6,B-590]],LOOK.hem);
  // walls: two layers of cloth hang over each other on every bay
  sd.forEach(s=>{
    wall(s,205,285,B-150,B+6,p[2],5,1.2);wall(s,205,285,B-262,B-122,p[5],5,1.2);
    wall(s,108,205,B-156,B+6,p[5],6,1);wall(s,108,205,B-268,B-126,p[1],6,1);
  });
  wall(1,-108,108,B-330,B+6,p[0],11,1);
  sd.forEach(s=>{
    [[B-18,108],[B-146,92]].forEach(([by,h])=>arch(CX+s*156.5,by,56,h,q[0],5,.4));
    [[B-18,98],[B-142,82]].forEach(([by,h])=>arch(CX+s*245,by,40,h,q[0],4,.4));
    panel(bl,CX+s*156.5-49,B-272,CX+s*156.5+49,B-256,ZH,1,ZO);panel(bl,CX+s*245-40,B-266,CX+s*245+40,B-250,ZH,1,ZO);
    panel(bl,CX+s*100-8,B-332,CX+s*100+8,B+4,ZV,1,ZO);   // sari border around the portal
  });
  panel(bl,CX-108,B-334,CX+108,B-318,ZH,1,ZO);
  [[112,346],[205,284],[285,278]].forEach(([x,top])=>sd.forEach(s=>{
    panel(bl,CX+s*x-6,B-top,CX+s*x+6,B+4,p[4],2,{ round:true,torn:1.2 });finial(CX+s*x,B-top,16,1);
  }));
  arch(CX,B+2,136,262,q[1],9,.5);arch(CX,B+2,70,150,q[0],5,.68);
  sd.forEach(s=>chhatri(CX+s*168,B-266,84,p[4],1));
  feet(bl,p[0],492,1.4);
  sd.forEach(s=>minaret(CX+s*440,1,1,[p[2],p[1],p[2]],p[4]));
}

// ---------- more pieces: what the other monuments need ----------
// loose underpainting washes a bit bigger than the shapes: [points, colour a, colour b, mix]
const undercoat=(bl,list)=>list.forEach(([pts,a,b,t])=>wash(bl,pts.map(([x,y])=>[x+random(-7,7),y+random(-6,6)]),cmx(a,b,t),.07,5,.5,0));
// a flat wall or pier of cloth
const clothWall=(bl,x0,x1,top,bot,pat,n,o)=>panel(bl,x0,top,x1,bot,pat,n,{ torn:2,...o });
// a border strip across a tapering or straight shape (lying border)
const band=(bl,y0,y1,xl,xr)=>drape(bl,{ y0,y1,xl:t=>xl(lerp(y0,y1,t)),xr:t=>xr(lerp(y0,y1,t)),pat:ZH,n:1,...ZO,threads:false });
// the base: the pleats at the feet of a saree. hw = half its width
function feet(bl,pat,hw,shade) {
  const hem=[];
  times(98,i=>hem.push([CX+hw-i*hw*2/97,B+66+16*(noise(i*.35,7)-.5)+5*sin(i*1.3)]));
  panel(bl,CX-hw,B-4,CX+hw,B+80,pat,round(hw/11),{ mask:[[CX-hw+12,B-5],[CX+hw-12,B-5],...hem],shade });
  panel(bl,CX-hw+12,B-6,CX+hw-12,B+10,ZH,1,ZO);
}
// a small painted dome canopy on top of a window or bay (base width w, sitting on y = by)
function canopy(cx,by,w,col) {
  const c=dc(L.bld),h=w*.62;
  c.fillStyle=rgba(col,.95);c.strokeStyle=rgba(P('wood'),.55);c.lineWidth=1.2;
  c.beginPath();c.moveTo(cx-w/2,by);c.bezierCurveTo(cx-w*.58,by-h*.75,cx-w*.14,by-h*.7,cx,by-h*1.25);
  c.bezierCurveTo(cx+w*.14,by-h*.7,cx+w*.58,by-h*.75,cx+w/2,by);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(cx,by-h*1.25);c.lineTo(cx,by-h*1.6);c.stroke();
}
// a tapering tower of four cloth pieces with ring balconies and a small onion dome on top
function ringTower(cx,yb,yt,hw0,pats,cap,al) {
  const hw=y=>hw0*(1-.3*(yb-y)/(yb-yt)),ys=i=>lerp(yb,yt,i/4);
  times(4,i=>{ const a=ys(i+1),b=ys(i)+2;drape(L.bld,{ y0:a,y1:b,xl:t=>cx-hw(lerp(a,b,t)),xr:t=>cx+hw(lerp(a,b,t)),pat:pats[i % pats.length],n:5,round:true,torn:1.5,alpha:al });});
  times(4,i=>panel(L.bld,cx-hw(ys(i+1))*1.5,ys(i+1)-6,cx+hw(ys(i+1))*1.5,ys(i+1)+6,ZH,1,{ ...ZO,threads:false,alpha:al }));
  panel(L.bld,cx-hw0*1.05,yt-22,cx+hw0*1.05,yt-4,cap,2,{ torn:1,alpha:al });
  onion(cx,yt-22-hw0*1.9,yt-18,hw0*.95,cap,7,al);finial(cx,yt-22-hw0*1.9,hw0*1.5,al);
}
// a round dome, r = half its width, h = its height
const roundDome=(bl,cx,yb,r,pat,n,h=r*.95)=>drape(bl,{ y0:yb-h,y1:yb,xl:t=>cx-r*sqrt(max(0,1-pow(1-t,2))),xr:t=>cx+r*sqrt(max(0,1-pow(1-t,2))),pat,n,round:true,torn:1.2 });
// a dark opening with a round top
function roundDoor(cx,by,w,h,pat,veil) {
  const bl=L.bld,c=dc(bl),r=w/2,sp=by-h+r,o=[[cx-r,by],[cx-r,sp]];
  times(9,i=>o.push([cx-r*cos(PI*(i+1)/10),sp-r*sin(PI*(i+1)/10)]));o.push([cx+r,sp],[cx+r,by]);
  panel(bl,cx-r,by-h,cx+r,by,pat,3,{ mask:o,torn:0,shade:1.5,threads:false });
  const gr=c.createLinearGradient(0,by-h,0,by);gr.addColorStop(0,rgba(P('soot'),veil+.4));gr.addColorStop(1,rgba(P('soot'),veil-.05));
  c.save();c.shadowColor=rgba(P('soot'),.5);c.shadowBlur=6;path(c,o);c.fillStyle=gr;c.fill();c.restore();
  c.lineJoin='round';c.strokeStyle=rgba(LOOK.hem,.6);c.lineWidth=2.4;path(c,o,1);c.stroke();
}
// a pointed petal: base (bx,by), tip (tx,ty), half width hw; e = how late the lean starts; seam = a border line up the middle
function petal(bl,bx,by,tx,ty,hw,pat,n,e,seam) {
  const cx=t=>bx+(tx-bx)*pow(1-t,e),w=t=>hw*pow(sin(min(1,t/.6)*PI/2),.9)*(1-.3*soft(.6,1,t)),t0=.14;
  drape(bl,{ y0:ty,y1:by,xl:t=>cx(t)-w(t),xr:t=>cx(t)+w(t),pat,n,round:true,torn:1.2 });
  if (seam) drape(bl,{ y0:lerp(ty,by,t0),y1:by,xl:t=>cx(lerp(t0,1,t))-6,xr:t=>cx(lerp(t0,1,t))+6,pat:ZV,n:1,...ZO,threads:false });
}
// a ring of petals, outermost first: [base x, tip x, tip height, half width]
const petals=(bl,list,by,pat,n,e,seam)=>list.forEach(([bo,to,h,hw])=>(bo ? sd : [1]).forEach(s=>petal(bl,CX+s*bo,B-by,CX+s*to,B-h,hw,pat,n,e,seam)));
// a small tower with a round dome: base height up from the ground
function domeTower(bl,cx,by,hw,h,pat,dpat) {
  panel(bl,cx-hw,B-by-h,cx+hw,B-by+4,pat,6,{ round:true,torn:1.2 });
  panel(bl,cx-hw-5,B-by-h-3,cx+hw+5,B-by-h+10,ZH,1,ZO);
  roundDome(bl,cx,B-by-h,hw*.95,dpat,8);finial(cx,B-by-h-hw*.9,hw*.7,1);
}

// a row of small dark pointed windows, centred on CX
const windowRow=(by,h,w,gap,n,pat,veil)=>times(n,k=>arch(CX+(k-(n-1)/2)*gap,by,w,h,pat,3,veil));


function hawaMahal(bl,p,q) {
  // [half width, roof y, floor y, windows in the row, wall fabric]
  const tiers=[[372,B-232,B-125,13,p[1]],[372,B-330,B-228,13,p[4]],[256,B-424,B-326,9,p[2]],[198,B-510,B-420,7,p[5]],[112,B-588,B-506,3,p[3]]];
  // underpainting: two loose washes
  wash(bl,[[CX-400,B+10],[CX-390,B-230],[CX-300,B-330],[CX-230,B-420],[CX-130,B-510],[CX,B-610],[CX+130,B-510],[CX+230,B-420],[CX+300,B-330],[CX+390,B-230],[CX+400,B+10]].map(([x,y])=>[x+random(-7,7),y+random(-6,6)]),cmx('cream','rose',.3),.07,5,.5,0);
  wash(bl,torn(CX-405,B-150,CX+405,B+14,6),cmx('rose','straw',.4),.07,4,.5,0);
  // the top of the crown first, then each storey below it hangs over the one above
  tiers.slice().reverse().forEach(([hw,top,bot,nb,pat],i)=>{
    const j=tiers.length-1-i,h=bot-top;
    panel(bl,CX-hw,top,CX+hw,bot+6,pat,round(hw/24),{ torn:2,shade:1.1 });
    times(nb,k=>{   // one bay: cloth box, dark arched window, small dome roof
      const x=CX+(k-(nb-1)/2)*58,ft=top+h*.34;
      panel(bl,x-19,ft,x+19,bot-4,q[(k+j) % 2+1],2,{ torn:.8,shade:.9,threads:false });
      arch(x,bot-9,22,h*.5,q[0],3,.55);canopy(x,ft+2,42,P(k % 2 ? 'clay' : 'rose'));
    });
    sd.forEach(s=>{
      panel(bl,CX+s*(hw-8)-8,top,CX+s*(hw-8)+8,bot+6,ZV,1,ZO);   // sari border at each edge
    });
    panel(bl,CX-hw-6,top-7,CX+hw+6,top+7,ZH,1,ZO);
  });
  // small domes along the steps and the crown
  tiers.slice(0,4).forEach(([hw,y],j)=>sd.forEach(s=>{ onion(CX+s*(hw-20),y-48,y-4,22,q[3+j % 3],6,1);finial(CX+s*(hw-20),y-48,20,1);}));
  sd.forEach(s=>{ onion(CX+s*72,B-628,B-582,22,q[4],6,1);finial(CX+s*72,B-628,22,1);});
  onion(CX,B-652,B-580,38,q[5],8,1);finial(CX,B-652,34,1);
  // the ground storey with a row of low arches and the dark door in the middle
  panel(bl,CX-380,B-125,CX+380,B+6,p[0],16,{ torn:2,shade:1.2 });
  sd.forEach(s=>times(5,k=>arch(CX+s*(130+k*58),B-8,32,66,q[2],3,.5)));
  sd.forEach(s=>panel(bl,CX+s*100-10,B-128,CX+s*100+10,B+6,ZV,1,ZO));
  panel(bl,CX-374,B-132,CX+374,B-118,ZH,1,ZO);
  arch(CX,B+2,92,170,q[1],6,.55);arch(CX,B+2,72,150,q[0],5,.75);
  feet(bl,p[6],420,1.4);
}

function qutubMinar(bl,p,q) {
  const yb=B+4,hs=572,hw=y=>lerp(27.5,75,(y-(yb-hs))/hs),ys=[yb];
  [170,140,110,85,67].forEach(h=>ys.push(ys[ys.length-1]-h));   // the five storeys, from the ground up
  const xl=y=>CX-hw(y),xr=y=>CX+hw(y);
  // underpainting
  undercoat(bl,[[[[CX-95,B+14],[CX-38,B-585],[CX+38,B-585],[CX+95,B+14]],'cream','rose',.2],
    [[[CX-545,B+12],[CX-545,B-120],[CX-300,B-228],[CX+300,B-228],[CX+545,B-120],[CX+545,B+12]],'cream','straw',.25]]);
  // the old mosque screen: a wall with a broken top and tall pointed arches
  sd.forEach(s=>{
    const top=x=>B-200+28*(noise(x*.03+3)-.5)+96*soft(.78,1,(x-50)/460),m=[[CX+s*50,B+6]];
    times(18,i=>m.push([CX+s*(50+i*25.6),top(50+i*25.6)]));m.push([CX+s*510,B+6]);
    panel(bl,CX+min(s*90,s*510),B-220,CX+max(s*90,s*510),B+6,p[1],12,{ mask:m,torn:1,shade:1.2 });
    clothWall(bl,CX+s*70-(s>0 ? 0 : 440),CX+s*70+(s>0 ? 440 : 0),B-104,B-86,ZH,1,{ ...ZO,threads:false,mask:undefined });
    [192,290,392,485].forEach(x=>panel(bl,CX+s*x-6,B-130+(x>440 ? 30 : 0),CX+s*x+6,B+4,ZV,1,ZO));   // standing borders on the piers
    [[150,44,100,3],[235,90,176,0],[345,56,122,4],[440,40,86,5]].forEach(([x,w,h,k])=>arch(CX+s*x,B-2,w,h,q[k],5,.45));
  });
  // plinth, then the tower: five storeys of ribbed cloth
  panel(bl,CX-118,B-26,CX+118,B+8,p[4],6,{ torn:2 });
  times(5,i=>{ const a=ys[i+1],b=ys[i];drape(bl,{ y0:a,y1:b+2,xl:t=>xl(lerp(a,b,t)),xr:t=>xr(lerp(a,b,t)),pat:i < 3 ? q[[2,0,3][i]] : p[[3,5][i-3]],n:[15,13,11,9,8][i],round:true,torn:1.5 });});
  times(5,i=>{
    const a=ys[i+1],b=ys[i],m=(a+b)/2;
    band(bl,m-8,m+8,xl,xr);   // the carved writing
    times(7,k=>panel(bl,CX+(k-3)*hw(a)*.3-4,a+4,CX+(k-3)*hw(a)*.3+4,a+22,p[6],1,{ round:true,torn:.5,threads:false }));   // small brackets under the balcony
    band(bl,a-5,a+8,y=>xl(y)-16,y=>xr(y)+16);   // the balcony
    if (i) arch(CX,b-32,16,42,q[6],2,.7);
  });
  chhatri(CX,ys[5]-4,58,p[4],1);
  arch(CX,B+2,80,150,q[5],5,.6);
  feet(bl,p[0],540,1.4);
}

function gatewayOfIndia(bl,p,q) {
  // underpainting
  wash(bl,[[CX-340,B+10],[CX-340,B-260],[CX-210,B-300],[CX-205,B-480],[CX,B-540],[CX+205,B-480],[CX+210,B-300],[CX+340,B-260],[CX+340,B+10]].map(([x,y])=>[x+random(-7,7),y+random(-6,6)]),cmx('cream','straw',.3),.07,5,.5,0);
  wash(bl,torn(CX-330,B-300,CX+330,B+14,6),cmx('rose','straw',.4),.07,4,.5,0);
  // the low flat dome behind the roof, and the back turrets
  roundDome(bl,CX,B-400,104,p[5],6,70);
  sd.forEach(s=>ringTower(CX+s*128,B-390,B-460,18,[p[4]],q[5],.8));
  // the two lower side parts, each with a smaller arch
  sd.forEach(s=>{
    const x0=s < 0 ? CX-334 : CX+196,x1=s < 0 ? CX-196 : CX+334;
    panel(bl,x0,B-250,x1,B+6,p[2],7,{ torn:2,shade:1.1 });
    panel(bl,x0-4,B-300,x1+4,B-250,p[3],5,{ torn:1.5 });
    times(5,k=>arch(CX+s*(222+k*21+5),B-262,13,26,q[3],2,.6));
    panel(bl,x0-5,B-306,x1+5,B-292,ZH,1,ZO);panel(bl,x0-5,B-258,x1+5,B-244,ZH,1,ZO);
    panel(bl,CX+s*327-7,B-300,CX+s*327+7,B+6,ZV,1,ZO);
    arch(CX+s*265,B+2,78,160,q[2],5,.55);
    onion(CX+s*320,B-336,B-304,15,q[4],5,1);finial(CX+s*320,B-336,16,1);
  });
  // the central block
  panel(bl,CX-200,B-400,CX+200,B+6,p[0],12,{ torn:2,shade:1.1 });
  panel(bl,CX-205,B-408,CX+205,B-392,ZH,1,ZO);
  // lattice and carving along the top
  panel(bl,CX-200,B-392,CX+200,B-340,p[6],10,{ torn:1.5 });windowRow(B-346,34,14,31,12,q[3],.6);
  panel(bl,CX-205,B-346,CX+205,B-332,ZH,1,ZO);
  sd.forEach(s=>{ panel(bl,CX+s*196-8,B-410,CX+s*196+8,B+6,ZV,1,ZO);panel(bl,CX+s*118-7,B-330,CX+s*118+7,B+6,ZV,1,ZO);});
  // the big pointed arch and the dark door in it
  arch(CX,B+2,210,300,q[1],10,.5);arch(CX,B+2,92,160,q[0],5,.75);
  // four turrets with small domes: two at the front corners, two just behind
  sd.forEach(s=>ringTower(CX+s*182,B-392,B-480,25,[p[1]],q[6],1));
  feet(bl,p[7],360,1.4);
}

function charminar(bl,p,q) {
  // underpainting
  wash(bl,[[CX-270,B+10],[CX-270,B-500],[CX-220,B-590],[CX,B-640],[CX+220,B-590],[CX+270,B-500],[CX+270,B+10]].map(([x,y])=>[x+random(-7,7),y+random(-6,6)]),cmx('cream','rose',.25),.07,5,.5,0);
  wash(bl,torn(CX-230,B-390,CX+230,B+14,6),cmx('rose','straw',.4),.07,4,.5,0);
  // the two minarets behind: smaller and paler
  sd.forEach(s=>ringTower(CX+s*150,B-120,B-480,27,[p[5],p[3]],p[4],.8));
  // the block with the huge arch
  panel(bl,CX-222,B-275,CX+222,B+6,p[0],14,{ torn:2,shade:1.1 });
  sd.forEach(s=>panel(bl,CX+s*140-9,B-275,CX+s*140+9,B+6,ZV,1,ZO));
  panel(bl,CX-228,B-281,CX+228,B-267,ZH,1,ZO);
  // two galleries of small arches above
  panel(bl,CX-222,B-332,CX+222,B-275,p[2],9,{ torn:2,shade:1 });windowRow(B-280,44,30,56,7,q[2],.55);
  panel(bl,CX-228,B-338,CX+228,B-324,ZH,1,ZO);
  panel(bl,CX-222,B-386,CX+222,B-332,p[4],9,{ torn:2,shade:1 });windowRow(B-336,42,30,56,7,q[3],.55);
  panel(bl,CX-230,B-394,CX+230,B-378,ZH,1,ZO);
  // small domes along the roof
  [0,-1,1,-2,2].forEach((f,i)=>{ const x=CX+f*82,hh=i ? 26 : 36;onion(x,B-394-hh*1.7,B-390,hh*.6,q[4+i % 3],6,1);finial(x,B-394-hh*1.7,18,1);});
  // the huge pointed arch and the door in it
  arch(CX,B+2,190,240,q[1],9,.5);arch(CX,B+2,84,150,q[0],5,.75);
  // the two front minarets at the corners
  sd.forEach(s=>ringTower(CX+s*232,B+4,B-490,38,[p[1],p[2],p[1],p[5]],p[4],1));
  feet(bl,p[6],310,1.4);
}

function lotusTemple(bl,p,q) {
  // underpainting
  undercoat(bl,[[[[CX-190,B-60],[CX-60,B-500],[CX+60,B-500],[CX+190,B-60]],'cream','rose',.15],
    [[[CX-450,B+10],[CX-430,B-90],[CX-250,B-340],[CX+250,B-340],[CX+430,B-90],[CX+450,B+10]],'cream','straw',.22]]);
  // three rings of petals, from the tall closed ones at the back to the low open ones at the front
  petals(bl,[[165,48,392,70],[85,32,436,68],[0,0,478,62]],70,p[0],8,1.7,1);
  petals(bl,[[270,370,238,92],[135,222,330,94],[0,0,360,104]],40,p[1],9,1.5,1);
  petals(bl,[[345,425,92,90],[190,285,128,100],[0,0,170,122]],10,p[2],10,1.3,0);
  // two low steps and the dark pool
  clothWall(bl,CX-405,CX+405,B-30,B-6,p[4],12,{ round:true });panel(bl,CX-405,B-32,CX+405,B-20,ZH,1,ZO);
  clothWall(bl,CX-450,CX+450,B-12,B+8,p[5],14,{ round:true });
  sd.forEach(s=>arch(CX+s*235,B+2,64,96,q[2],4,.55));
  arch(CX,B+2,98,160,q[1],7,.5);arch(CX,B+2,72,142,q[0],5,.68);
  feet(bl,q[3],450,1.6);
  wash(bl,torn(CX-430,B+18,CX+430,B+70,6),P('soot'),.14,4,.4,0);
}

function victoriaMemorial(bl,p,q) {
  // underpainting
  undercoat(bl,[[[[CX-125,B-350],[CX-125,B-440],[CX,B-550],[CX+125,B-440],[CX+125,B-350],[CX+250,B-250],[CX+250,B+10],[CX-250,B+10],[CX-250,B-250]],'cream','rose',.15],
    [[[CX-505,B+12],[CX-505,B-250],[CX+505,B-250],[CX+505,B+12]],'cream','straw',.22]]);
  // the back towers, then the drum with its small columns, the dome, the lantern and the figure on top
  sd.forEach(s=>domeTower(bl,CX+s*164,236,20,74,p[1],q[0]));
  panel(bl,CX-118,B-346,CX+118,B-232,q[2],14,{ round:true,torn:1.2 });
  times(8,k=>panel(bl,CX-105+k*30-5,B-334,CX-105+k*30+5,B-248,p[6],1,{ round:true,torn:.6,threads:false }));
  panel(bl,CX-124,B-352,CX+124,B-336,ZH,1,ZO);
  roundDome(bl,CX,B-348,118,p[3],22);
  panel(bl,CX-13,B-480,CX+13,B-444,q[1],3,{ round:true,torn:.6 });panel(bl,CX-16,B-484,CX+16,B-472,ZH,1,ZO);
  roundDome(bl,CX,B-482,16,p[2],4);panel(bl,CX-4,B-528,CX+4,B-496,q[4],1,{ round:true,torn:.4 });finial(CX,B-522,26,1);
  // the long wings: an arcade below, a row of columns above
  sd.forEach(s=>{
    const x0=CX+(s < 0 ? -440 : 200),x1=x0+240;
    clothWall(bl,x0,x1,B-190,B+6,p[5],8,{ shade:1.2 });
    clothWall(bl,x0,x1,B-118,B+6,p[2],8,{ shade:1.2 });
    times(6,k=>roundDoor(CX+s*(222+k*37.5),B+2,26,84,q[2],.5));
    times(11,k=>panel(bl,CX+s*(212+k*21.5)-5,B-176,CX+s*(212+k*21.5)+5,B-122,p[6],1,{ round:true,torn:.6,threads:false }));
    panel(bl,x0-3,B-196,x1+3,B-178,ZH,1,ZO);panel(bl,x0-3,B-124,x1+3,B-108,ZH,1,ZO);
    // the end pavilion with its own dome
    clothWall(bl,CX+s*430-30,CX+s*430+30,B-236,B+6,p[1],6,{ round:true });
    roundDoor(CX+s*460,B-110,30,60,q[2],.45);roundDoor(CX+s*460,B+2,30,84,q[2],.55);
    panel(bl,CX+s*460-36,B-244,CX+s*460+36,B-228,ZH,1,ZO);
    roundDome(bl,CX+s*460,B-242,34,p[3],8);finial(CX+s*460,B-270,28,1);
  });
  // the central block with its flat roof, and the entrance with its tall arch
  clothWall(bl,CX-200,CX+200,B-240,B+6,p[0],14,{ shade:1.1 });
  clothWall(bl,CX-124,CX+124,B-232,B+6,p[3],10,{ shade:1.2 });
  panel(bl,CX-206,B-248,CX+206,B-230,ZH,1,ZO);panel(bl,CX-134,B-262,CX+134,B-248,ZH,1,ZO);
  sd.forEach(s=>{
    domeTower(bl,CX+s*212,236,28,52,p[1],q[0]);
    [[B-2,92],[B-126,76]].forEach(([by,h])=>roundDoor(CX+s*164,by,38,h,q[2],.5));
    panel(bl,CX+s*126-7,B-232,CX+s*126+7,B+4,ZV,1,ZO);panel(bl,CX+s*108-6,B-228,CX+s*108+6,B+4,p[6],2,{ round:true,torn:.8 });
  });
  panel(bl,CX-200,B-130,CX+200,B-116,ZH,1,ZO);
  arch(CX,B+2,104,206,q[1],7,.5);arch(CX,B+2,72,146,q[0],5,.68);
  feet(bl,p[0],530,1.4);
}

// name, city, the line under its picture, what grows in front of it, and the function that builds it
const MONUMENTS=[
  { name:'Taj Mahal',city:'Agra',line:'The Taj Mahal was built for Mumtaz Mahal. She died in 1631, giving birth to her fourteenth child.',plants:'cypress',draw:tajMahal },
  { name:'Hawa Mahal',city:'Jaipur',line:'Hawa Mahal, Jaipur, 1799. Its 953 small windows let royal women watch the street without being seen.',plants:'bush',draw:hawaMahal },
  { name:'Qutub Minar',city:'Delhi',line:'Qutub Minar, Delhi. Iltutmish finished it. His daughter Razia was the only woman to rule the Delhi Sultanate, from 1236 to 1240.',plants:'bush',draw:qutubMinar },
  { name:'Gateway of India',city:'Mumbai',line:'Gateway of India, Mumbai, 1924. It marks the visit of a British king and queen in 1911.',plants:'palm',draw:gatewayOfIndia },
  { name:'Charminar',city:'Hyderabad',line:'Charminar, Hyderabad, 1591. One story says the king built it for a woman he loved. It is only a legend.',plants:'palm',draw:charminar },
  { name:'Lotus Temple',city:'Delhi',line:'Lotus Temple, Delhi, 1986. A Baha\u2019i house of worship with 27 petals, open to people of every religion.',plants:'bush',draw:lotusTemple },
  { name:'Victoria Memorial',city:'Kolkata',line:'Victoria Memorial, Kolkata, 1921. Built in memory of a British queen who ruled India and never came to see it.',plants:'cypress',draw:victoriaMemorial }
];
let MON=MONUMENTS[0],SHAPES=[];   // the monument of this picture, and every piece of cloth it is made of (drawing.js paints them one by one)
