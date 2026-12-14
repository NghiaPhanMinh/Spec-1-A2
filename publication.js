const info = {
  heading:'The central question of gender equality is a question of power.',
  introduction:'I flew across the world on this trip to study gender equality up close, wanting to understand women better and see what so many of them in different countries have had to endure for years. Out of everywhere I visited, five places stuck with me the most because of the cases I came across. The five respective cases are: Afghanistan, India, Vietnam, America, and Iceland.',
  supporting:"I've arranged these five entries from the least gender equality to the most, starting in Afghanistan, where women still don't have basic human rights, and ending in Iceland, which sits at the top of the world about gender equality but still, there are issues buried underneath. Now that I'm back home with all my notes in front of me, I'm eager to share what I found and help bring more awareness to what women are still living through."
};
// Measurements are percentages of the desk width. Positions mark sheet centres.
const papers = [
  {width:29,height:34, rest:[22,36,-10], away:[14,37,-13], image:''},
  {width:24,height:23, rest:[22,20,-6], away:[16,19,-8], image:''},
  {width:32,height:22, rest:[35,35,-2], away:[23,39,-4], image:''},
  {width:31,height:21, rest:[73,36,0], away:[84,38,5], image:''},
  {width:35,height:21, rest:[54,21,7], away:[86,22,9], image:''}
];
const countries = ['Afghanistan','India','Vietnam','America','Iceland'].map(name=>({
  name, assets:structuredClone(papers)
}));
const navigation = ['About',...countries.map(c=>c.name)];
const nav=document.querySelector('nav'), main=document.querySelector('main');
const slug=name=>name.toLowerCase().replaceAll(' ','-');
function link(name,label=name) {
  const a=document.createElement('a');
  a.href='#'+slug(name);
  a.textContent=label;
  a.dataset.stroke='';   // hover stroke: custom/hover-stroke.js
  return a;
}
// Navigation labels are lettered twice: a faint pencil version, and an inked one that is
// written over it on hover and on the open page. Letters are separate so each can sway.
function label(name) {
  const a=link(name,'');
  a.setAttribute('aria-label',name);
  for(const layer of ['label','label ink']) {
    const span=document.createElement('span');
    span.className=layer;
    span.ariaHidden='true';
    [...name].forEach((letter,i)=>{
      const el=document.createElement('i');
      el.textContent=letter;
      el.style.setProperty('--i',i);
      span.append(el);
    });
    a.append(span);
  }
  return a;
}
// The same control as a paper index tag. Papers: assets/kit/tag-*.webp, set in style.css.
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
// A twine through the holes of the iceberg's tags, from above the page down into the water.
function thread(berg) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('thread');
  svg.ariaHidden='true';
  svg.innerHTML='<path/><path/>';
  berg.append(svg);
  const observer=new ResizeObserver(()=>{
    const box=berg.getBoundingClientRect(), unit=berg.querySelector('ol').offsetWidth/900;
    const list=berg.querySelector('ol');
    const holes=[...list.children].map(li=>{
      const reach=li.offsetWidth/2-(li.matches('.under')?48:59)*unit;      // from the middle of the tag
      const turn=parseFloat(getComputedStyle(li).rotate)*Math.PI/180;
      return [list.offsetLeft+list.offsetWidth/2+reach*Math.cos(turn), list.offsetTop+li.offsetTop+li.offsetHeight/2+reach*Math.sin(turn)];
    });
    let d=`M${holes[0][0]+30*unit},0`, from=[holes[0][0]+30*unit,0];
    holes.forEach(([x,y],i)=>{
      const slack=(i%2?-1:1)*34*unit;
      d+=`C${from[0]+slack},${from[1]+(y-from[1])*.4} ${x+slack*1.4},${y-(y-from[1])*.35} ${x},${y}`;
      from=[x,y];
    });
    d+=`q${50*unit},${60*unit} ${14*unit},${120*unit}`;
    svg.setAttribute('viewBox',`0 0 ${box.width} ${berg.offsetHeight}`);
    svg.style.setProperty('--unit',Math.max(.5,unit));
    for(const path of svg.children) path.setAttribute('d',d);
  });
  observer.observe(berg);
  return ()=>observer.disconnect();
}
function contents() {
  main.innerHTML=`<section class="info">
    <header class="title"><h1></h1><div class="generative-title" aria-hidden="true"></div></header>
    <p class="introduction"></p>
    <div class="map-sheet"><span class="paper"><i></i></span><div class="world-map"></div></div>
    <p class="supporting"></p>
    <div class="iceberg">
      <div class="water" aria-hidden="true"></div>
      <div class="mass" aria-hidden="true"></div>
      <p class="note-above" aria-hidden="true">easy to see, easy to judge.</p>
      <ol class="contents"></ol>
      <p class="note-below" aria-hidden="true">harder to notice. still there.</p>
    </div>
  </section>`;
  main.querySelector('.introduction').before(scrap('note'));
  main.querySelector('.map-sheet').append(scrap('clip','clip-only'));
  main.querySelector('.supporting').after(scrap('photo'));
  main.querySelector('h1').textContent=info.heading;
  main.querySelector('.introduction').textContent=info.introduction;
  main.querySelector('.supporting').textContent=info.supporting;
  countries.forEach(({name},i)=>{
    const row=document.createElement('li');
    if(i>1) row.className='under';      // below the waterline
    row.append(tag(name));
    main.querySelector('ol').append(row);
  });
  const closeThread=thread(main.querySelector('.iceberg'));
  const closeEdge=tornEdge(main.querySelector('.map-sheet i'),5);
  const closeTitle=generativeTitle(main.querySelector('.generative-title'),info.heading);
  const closeMap=worldMap(main.querySelector('.world-map'));
  return ()=>{closeTitle?.();closeMap?.();closeThread();closeEdge()};
}
function collection(desk,assets) {
  let selected=-1, previous=-1;
  const sheets=assets.map(({width,height,image},index)=>{
    const button=document.createElement('button');
    button.className='sheet'; button.style.transition='none';
    button.setAttribute('aria-label','Document '+(index+1));
    button.style.width=width+'%';
    button.style.aspectRatio=width+'/'+height;
    if(image) {
      const img=new Image();
      img.src=image;
      img.alt='';
      button.append(img);
    }
    button.onclick=()=>select(index===selected?-1:index);
    button.ontransitionend=e=>{
      if(e.propertyName==='transform' && index!==selected) button.style.zIndex=index;
    };
    desk.append(button);
    return button;
  });
  function arrange() {
    const mobile=desk.clientWidth/desk.clientHeight<1.3;
    const mid=mobile?47.5:29.5;
    sheets.forEach((button,i)=>{
      const {width,height,rest,away}=assets[i];
      const focus=i===selected;
      let [x,y,r]=selected<0?rest:away;
      let scale=1;
      if(focus) {
        x=50;y=mid;r=0;
        scale=Math.min((mobile?66:51)/width,(mobile?57:39)/height);
      } else {
        y=mid+(y-29.5)*(mobile?1.55:1);
        if(selected>=0) {
          // Leave a different exposed edge for each neighbouring document.
          x+=i<selected?-1:1;
          if(i===4 && selected===3) y+=7;
          if(i===3 && selected===4) y-=2;
          if(mobile) y+=y<mid?-6:6;
        }
      }
      button.style.setProperty('--x',(x-50)*100/width+'%');
      button.style.setProperty('--y',(y-mid)*100/height+'%');
      button.style.setProperty('--r',r+'deg');
      button.style.setProperty('--s',scale);
      button.style.zIndex=focus?assets.length+2:i===previous?assets.length+1:i;
      button.setAttribute('aria-pressed',focus);
    });
  }
  function select(index) {
    previous=selected;
    selected=index;
    arrange();
    if(index>=0) {
      const bounds=desk.getBoundingClientRect();
      if(bounds.top<0 || bounds.bottom>innerHeight) desk.scrollIntoView({
        block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
      });
    }
  }
  desk.onclick=e=>{if(e.target===desk && selected>=0) select(-1)};
  desk.onkeydown=e=>{if(e.key==='Escape')select(-1)};
  const observer=new ResizeObserver(arrange);
  observer.observe(desk);
  arrange();
  void desk.offsetWidth;
  sheets.forEach(el=>el.style.removeProperty("transition"));
  return ()=>observer.disconnect();
}
function countryPage(country) {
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
    length+=line.length;  }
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
  const closeDesk=collection(main.querySelector('.desk'),country.assets);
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
