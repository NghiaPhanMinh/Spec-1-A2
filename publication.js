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
nav.append(...navigation.map(label));
function contents() {
  main.innerHTML=`<section class="info">
    <header class="title"><h1></h1><div class="generative-title" aria-hidden="true"></div></header>
    <p class="introduction"></p>
    <div class="world-map"></div>
    <p class="supporting"></p>
    <ol class="contents"></ol>
  </section>`;
  main.querySelector('h1').textContent=info.heading;
  main.querySelector('.introduction').textContent=info.introduction;
  main.querySelector('.supporting').textContent=info.supporting;
  for(const {name} of countries) {
    const row=document.createElement('li');
    row.append(link(name));
    main.querySelector('ol').append(row);
  }
  const closeTitle=generativeTitle(main.querySelector('.generative-title'),info.heading);
  const closeMap=worldMap(main.querySelector('.world-map'));
  return ()=>{closeTitle?.();closeMap?.()};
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
    copy.append(element);
  }
  const back=link('About','Back');
  back.className='back';
  main.append(back);
  return collection(main.querySelector('.desk'),country.assets);
}
let cleanup, entering=false;
// The book is an entrance, not a page: it opens once per visit, and only at the bare address.
let entered=false;
try {entered=sessionStorage.getItem('entered')==='yes'} catch {}
function enter() {
  entered=true;
  try {sessionStorage.setItem('entered','yes')} catch {}
}
function route() {
  cleanup?.();
  cleanup=null;
  const name=navigation.find(n=>slug(n)===location.hash.slice(1))||'About';
  const intro=!entered && !location.hash;
  const country=countries.find(c=>c.name===name);
  document.title=name;
  main.replaceChildren();
  nav.hidden=intro;
  for(const a of nav.children) {
    if(a.hash==='#'+slug(name)) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
    strokes.update(a);
  }
  document.body.classList.toggle('reveal',entering);
  entering=false;
  if(intro) {
    main.innerHTML='<button class="cover" aria-label="Open book"><canvas></canvas></button>';
    cleanup=entrance(main.firstChild,()=>{
      enter();
      entering=true;
      history.replaceState(null,'','#about');
      route();
    });
  } else {
    enter();
    if(name==='About') cleanup=contents();
    else if(country) cleanup=countryPage(country);
  }
  window.scrollTo(0,0);
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
route();


