const info = {heading:'', introduction:'', supporting:''};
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
const navigation = ['Home','Info',...countries.map(c=>c.name),'Call to Action'];
const nav=document.querySelector('nav'), main=document.querySelector('main');
const slug=name=>name.toLowerCase().replaceAll(' ','-');
function link(name,label=name) {
  const a=document.createElement('a');
  a.href='#'+slug(name);
  a.textContent=label;
  return a;
}
nav.append(...navigation.map(name=>link(name)));
function contents() {
  main.innerHTML='<section class="info"><div class="intro"><h1></h1><p></p><p></p></div><ol class="contents"></ol></section>';
  [...main.querySelector('.intro').children].forEach((el,i)=>el.textContent=Object.values(info)[i]);
  for(const {name} of countries) {
    const row=document.createElement('li');
    row.append(link(name));
    main.querySelector('ol').append(row);
  }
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
  const back=link('Info','Back');
  back.className='back';
  main.append(back);
  return collection(main.querySelector('.desk'),country.assets);
}
let cleanup, entering=false;
function route() {
  cleanup?.();
  cleanup=null;
  const name=navigation.find(n=>slug(n)===location.hash.slice(1))||'Home';
  const country=countries.find(c=>c.name===name);
  document.title=name;
  main.replaceChildren();
  nav.hidden=name==='Home';
  for(const a of nav.children) {
    if(a.textContent===name) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.body.classList.toggle('reveal',entering && name==='Info');
  entering=false;
  if(name==='Home') {
    main.innerHTML='<button class="cover" aria-label="Open book"><canvas></canvas></button>';
    cleanup=entrance(main.firstChild,()=>{entering=true;location.hash='info'});
  } else if(name==='Info') contents();
  else if(country) cleanup=countryPage(country);
  window.scrollTo(0,0);
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
route();


