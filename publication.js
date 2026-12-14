const info = {
  heading:'The central question of gender equality is a question of power.',
  introduction:'I flew across the world on this trip to study gender equality up close, wanting to understand women better and see what so many of them in different countries have had to endure for years. Out of everywhere I visited, five places stuck with me the most because of the cases I came across. The five respective cases are: Afghanistan, India, Vietnam, America, and Iceland.',
  supporting:"I've arranged these five entries from the least gender equality to the most, starting in Afghanistan, where women still don't have basic human rights, and ending in Iceland, which sits at the top of the world about gender equality but still, there are issues buried underneath. Now that I'm back home with all my notes in front of me, I'm eager to share what I found and help bring more awareness to what women are still living through."
};
// The five sheets on each country's desk. Measurements are percentages of the desk width;
// rest is where a sheet lies at first: its centre (x, y) and its lean in degrees.
const papers = [
  {width:29,height:34, rest:[22,36,-10]},
  {width:24,height:23, rest:[22,20,-6]},
  {width:32,height:22, rest:[35,35,-2]},
  {width:31,height:21, rest:[73,36,0]},
  {width:35,height:21, rest:[54,21,7]}
];
// What is on them, in the same order. image: a file path. caption: shown beside the opened sheet.
const documents = {
  Afghanistan:[
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''}
  ],
  India:[
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''}
  ],
  Vietnam:[
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''}
  ],
  America:[
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''}
  ],
  Iceland:[
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''}
  ]
};
const countries = ['Afghanistan','India','Vietnam','America','Iceland'].map(name=>({
  name, assets:papers.map((paper,i)=>({...paper,...documents[name][i]}))
}));const navigation = ['About',...countries.map(c=>c.name)];
const nav=document.querySelector('nav'), main=document.querySelector('main');
const slug=name=>name.toLowerCase().replaceAll(' ','-');
function link(name,label=name) {
  const a=document.createElement('a');
  a.href='#'+slug(name);
  a.textContent=label;
  a.dataset.stroke='';   // hover stroke: custom/hover-stroke.js
  return a;
}
// Navigation labels are set letter by letter, so each can sway (STROKE.sway in custom/hover-stroke.js).
function label(name) {
  const a=link(name,''), span=document.createElement('span');
  a.setAttribute('aria-label',name);
  span.className='label';
  span.ariaHidden='true';
  [...name].forEach((letter,i)=>{
    const el=document.createElement('i');
    el.textContent=letter;
    el.style.setProperty('--i',i);
    span.append(el);
  });
  a.append(span);
  return a;
}// The same control as a paper index tag. Papers: assets/kit/tag-*.webp, set in style.css.
function tag(name) {
  const a=label(name);
  a.classList.add('tag');
  a.dataset.tag=slug(name);
  return a;
}
// Pictures saved from the p5.js sketch in custom/asset-kit/. They are decoration only.
function scrap(name,className='') {
  const img=new Image();
  img.src='assets/kit/'+name+'.webp';
  img.alt='';
  img.className=('scrap '+name+' '+className).trim();
  return img;
}
const scraps={
  Afghanistan:['hatching','coffee','brush'],
  India:['marks','torn','coffee'],
  Vietnam:['clip','coffee','marks'],
  America:['stain','hatching','wash'],
  Iceland:['stamp','journal','photo','coffee']
};
nav.append(...navigation.map(tag));
// A twine through the holes of the iceberg's tags, from under the map down into the water.
function thread(berg) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread');
  svg.ariaHidden='true';
  svg.innerHTML='<path/><path/>';
  berg.append(svg);
  const observer=new ResizeObserver(()=>{
    const list=berg.querySelector('ol'), unit=list.offsetWidth/900;

    const holes=[...list.children].map(li=>{
      const reach=li.offsetWidth/2-(li.matches('.under')?48:59)*unit;      // from the middle of the tag
      const turn=parseFloat(getComputedStyle(li).rotate)*Math.PI/180;
      return [list.offsetLeft+list.offsetWidth/2+reach*Math.cos(turn), list.offsetTop+li.offsetTop+li.offsetHeight/2+reach*Math.sin(turn)];
    });
    // It hangs from under the map, or from below the text where that is in the way.
    const box=berg.getBoundingClientRect(), text=berg.parentElement.querySelector('.supporting').getBoundingClientRect();
    const map=berg.closest('.info').querySelector('.map-sheet').getBoundingClientRect();
    const top=(text.right>box.left+holes[0][0]?text.bottom+14:map.bottom-30)-box.top;
    let from=[holes[0][0]+30*unit,top], d=`M${from}`;
    holes.forEach(([x,y],i)=>{
      const slack=(i%2?-1:1)*34*unit;
      d+=`C${from[0]+slack},${from[1]+(y-from[1])*.4} ${x+slack*1.4},${y-(y-from[1])*.35} ${x},${y}`;
      from=[x,y];
    });
    d+=`q${50*unit},${60*unit} ${14*unit},${120*unit}`;
    svg.setAttribute('viewBox',`0 0 ${berg.offsetWidth} ${berg.offsetHeight}`);
    svg.style.setProperty('--unit',Math.max(.5,unit));
    for(const path of svg.children) path.setAttribute('d',d);
  });
  observer.observe(berg);
  observer.observe(berg.parentElement);
  return ()=>observer.disconnect();
}
function contents() {
  main.innerHTML=`<section class="info">
    <header class="title"><h1></h1><div class="generative-title" aria-hidden="true"></div></header>
    <p class="introduction"></p>
    <div class="map-sheet"><span class="paper"><i></i></span><div class="world-map"></div></div>
    <div class="iceberg">
      <p class="supporting"></p>
      <div class="water" aria-hidden="true"></div>
      <div class="berg">
        <div class="mass" aria-hidden="true"></div>
        <p class="note-above" aria-hidden="true">easy to see, easy to judge.</p>
        <ol class="contents"></ol>
      </div>
      <p class="note-below" aria-hidden="true">harder to notice. still there.</p>
    </div>
  </section>`;
  main.querySelector('.introduction').before(scrap('note'));
  main.querySelector('.map-sheet').append(scrap('clip','clip-only'));
  main.querySelector('h1').textContent=info.heading;
  main.querySelector('.introduction').textContent=info.introduction;
  main.querySelector('.supporting').textContent=info.supporting;
  countries.forEach(({name},i)=>{
    const row=document.createElement('li');
    if(i>1) row.className='under';      // below the waterline
    row.append(tag(name));
    main.querySelector('ol').append(row);
  });
  const closeThread=thread(main.querySelector('.berg'));
  const closeEdge=tornEdge(main.querySelector('.map-sheet i'),5);
  const closeTitle=generativeTitle(main.querySelector('.generative-title'),info.heading);
  const closeMap=worldMap(main.querySelector('.world-map'));
  return ()=>{closeTitle?.();closeMap?.();closeThread();closeEdge()};
}
// The loose sheets: drag one to move it, click it to open it in the dossier.
// A sheet stays where it was left until the site is reloaded.
function collection(desk,country) {
  const {assets}=country;
  const spread=()=>desk.clientWidth/desk.clientHeight<1.3?1.55:1;    // the taller desk of a phone
  const sheets=assets.map((asset,index)=>{
    const button=document.createElement('button');
    button.className='sheet';
    button.setAttribute('aria-label','Document '+(index+1));
    button.setAttribute('aria-haspopup','dialog');
    button.style.width=asset.width+'%';
    button.style.aspectRatio=asset.width+'/'+asset.height;
    button.style.zIndex=asset.level??=index;
    if(asset.image) {
      const img=new Image();
      img.src=asset.image;
      img.alt='';
      img.draggable=false;
      button.append(img);
    }
    let grip=null, moved=false;
    button.onpointerdown=e=>{
      if(e.button) return;
      moved=false;
      grip={id:e.pointerId, x:e.clientX, y:e.clientY, rest:asset.rest};
    };
    button.onpointermove=e=>{
      if(grip?.id!==e.pointerId) return;
      const dx=e.clientX-grip.x, dy=e.clientY-grip.y;
      if(!moved) {
        if(Math.hypot(dx,dy)<6) return;      // still a click
        moved=true;
        button.setPointerCapture(e.pointerId);
        button.classList.add('held');
        button.style.zIndex=asset.level=Math.max(...assets.map(a=>a.level))+1;
      }
      const unit=100/desk.clientWidth, [x,y,lean]=grip.rest;
      asset.rest=[
        Math.min(96,Math.max(4,x+dx*unit)),
        Math.min(59,Math.max(0,y+dy*unit/spread())),
        lean
      ];
      place(button,asset);
    };
    const release=()=>{grip=null;button.classList.remove('held')};
    button.onpointerup=release;
    button.onpointercancel=()=>{release();moved=false};
    button.onclick=()=>{
      if(moved) moved=false;                 // the end of a drag
      else viewer.open(index);
    };
    desk.append(button);
    return button;
  });
  function place(button,{width,height,rest:[x,y,lean]}) {
    button.style.setProperty('--x',(x-50)*100/width+'%');
    button.style.setProperty('--y',(y-29.5)*spread()*100/height+'%');
    button.style.setProperty('--r',lean+'deg');
  }
  const viewer=documentViewer(country.name,assets,sheets,scraps[country.name].map(name=>scrap(name)));
  const arrange=()=>sheets.forEach((button,i)=>place(button,assets[i]));
  arrange();
  const observer=new ResizeObserver(arrange);
  observer.observe(desk);
  return ()=>{observer.disconnect();viewer.remove()};
}function countryPage(country) {
  main.innerHTML='<article><h1></h1><div class="copy"></div></article><div class="desk"></div>';
  main.querySelector('h1').textContent=country.name;
  const copy=main.querySelector('.copy');
  // The text runs down one column, over several sheets of the file: a heading or
  // about a screenful of reading starts the next sheet.
  let leaf, length=0;
  for(const line of articles[country.name]) {
    const heading=line.startsWith('**');
    const element=document.createElement(heading?'h2':'p');
    if(heading) element.textContent=line.slice(2,-2);
    else line.split('*').forEach((part,i)=>{
      if(i%2) {
        const em=document.createElement('em');
        em.textContent=part;
        element.append(em);
      } else element.append(part);
    });
    const onlyHeadings=leaf && ![...leaf.children].some(el=>el.tagName==='P');
    if(!leaf || !onlyHeadings && (heading || length+line.length>1500)) {
      leaf=document.createElement('div');
      leaf.className='leaf';
      copy.append(leaf);
      length=0;
    }
    leaf.append(element);
    length+=line.length;
  }
  const edges=[...copy.children].map((sheet,i)=>{
    const text=document.createElement('div'), paper=document.createElement('span');
    text.className='text';
    text.append(...sheet.children);
    paper.className='paper';
    paper.append(document.createElement('i'));
    text.prepend(paper);
    sheet.append(text);
    const picture=scraps[country.name][i];
    if(picture) sheet.append(scrap(picture));
    if(picture==='stamp') sheet.append(scrap('postmark'));
    return tornEdge(paper.firstChild,4);
  });
  const back=link('About','Back');
  back.className='back';
  main.append(back);
  const closeDesk=collection(main.querySelector('.desk'),country);
  return ()=>{closeDesk();edges.forEach(close=>close())};
}
tornEdge(document.querySelector('.background'),3);
let cleanup;
function route() {
  cleanup?.();
  cleanup=null;
  const name=navigation.find(n=>slug(n)===location.hash.slice(1))||'About';
  const country=countries.find(c=>c.name===name);
  document.title=name;
  document.body.dataset.page=slug(name);
  main.replaceChildren();
  for(const a of nav.children) {
    if(a.hash==='#'+slug(name)) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
    strokes.update(a);
  }
  cleanup=country?countryPage(country):contents();
  window.scrollTo(0,0);
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
route();
