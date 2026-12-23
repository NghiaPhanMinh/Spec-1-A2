const info = {
  heading:'Dispatches on Power',
  subheading:'From Kabul to Reykjavík',
  // above the map, one paragraph each
  introduction:[
    '==gen:“The central question of gender equality is a question of power.”== This claim becomes clearer when we look at history. For thousands of years, women have been subjected to oppressive customs, restrictive laws and expectations beyond what any human being should reasonably be asked to bear. A key reason lies in the long-standing view of women as the “weaker sex”: more fragile and more in need of protection. Ironically, this view became the very basis on which men justified their control over women. What began as a difference in physical strength gradually became a deeply rooted mindset, shaping how women were perceived, addressed and treated. Given this biological disadvantage from the outset, ==gen:resistance came at a far greater cost than silence==.',
    'In contemporary society, however, growing attention to human rights has given women more room than ever to advocate for their rights. Yet one structural reality remains: ==gen:power is still largely held by men==, in parliaments, in corporate boardrooms and in most spaces where decisions are made. Meaningful change therefore depends not only on those seeking entry, but also on those already in positions to open the door. For this reason, the modern feminist movement ==gen:cannot succeed without the participation of progressive men==, men who are willing to step back, share decision-making space and use their influence to amplify women’s voices.',
    'Gender equality, the central aim of SDG 5, should not be seen as a women’s issue alone. It is a shared responsibility of society as a whole. Hence the call to action: ==gen:“Pass the mic. Nominate a woman. Change who decides.”=='
  ],
  // below the map, beside the iceberg
  supporting:[
    'With that in mind, I flew across the world on this trip to study gender equality up close, wanting to understand women better and see what so many of them in different countries have had to endure for years. Out of everywhere I visited, five places stuck with me the most because of the cases I came across. The five respective cases are: Afghanistan, India, Vietnam, America, and Iceland. These five entries range from the most gender equality problems to the least, starting in Afghanistan, where women still don’t have basic human rights, and ending in Iceland, which sits at the top of the world in terms of gender equality ratio but still, ==gen:there are issues buried underneath==.',
    'Now that I’m back home with all my notes in front of me, I’m eager to share what I found and help bring more awareness to ==gen:what women are still living through==.'
  ]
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
// rest, when given, lays that sheet somewhere other than where papers puts it.
// at: like rest, but its x is a percentage of the page's width rather than the desk's, so a layout
// spread across the whole page keeps its shape when the desk is narrower than the page.
// A sheet past the fifth gives its own width and height. note: a lined notebook page with those words; it is moved, not opened.
// tone: the colour of the sheet's paper. level: which lies on top where they overlap (higher on top).
// paint: true makes the sheet the "Palimpsest" studio (countries/afghanistan/paint-it-yourself/) instead of a picture.
// lake: true makes the sheet open the living aurora (countries/iceland/aurora/) instead of a picture.
// live: a page, plays that page's animation when the sheet is pressed (custom/live-sheet.js); image stays on the sheet.
// A Vietnam desk piece from countries/vietnam/pieces.js: a face on the desk and a view of its own when opened.
// If that file is missing the sheet stays a blank placeholder, so the rest of the page still works.
const vnPiece=(name,more)=>typeof vietnamPieces==='undefined'?{image:'',...more}:
  {framed:true, face:()=>vietnamPieces[name].face(), view:e=>vietnamPieces[name].view(e), sources:vietnamPieces[name].sources, ...more};
const documents = {
  // phone: where a sheet lies on a phone, [x, y, lean, width], in a pile; room: the least width beside the text it will lie in (150 px).
  Afghanistan:[                                       // place: one of the eight paintings, dealt anew on every visit, with its words and the colour of its frame (countries/afghanistan/places.js)
    {place:true, caption:'', at:[25.3,39.2,5], mid:[26.1,46.2,5], phone:[71.8,43.1,3,55]},
    {place:true, caption:'', at:[15.6,27.7,-3], mid:[15.3,33,-3], phone:[31.6,41.8,-5,55]},
    {place:true, caption:'', rest:[66,31,-3], room:90},   // between the third and fourth texts, where there is room
    {place:true, caption:'', at:[83.9,15.3,0], phone:[73.3,28.1,4,55]},
    {paint:true, at:[80.2,55.5,-4], phone:[57.5,50.6,-3,55]},
    {width:34,height:34*18/26, grille:true, caption:afghanPieces.captions.grille, look:()=>afghanTools.look(), at:[54,24.1,1], phone:[44.5,23.5,-2,60],   // diamonds cut out: drag it over the pictures
      arrows:[{to:'up', from:[-.04,-.12], bow:.04}, {to:3, from:[1,-.6], bow:-.3}, {to:1, from:[-1,-.1], bow:.03}, {to:0, from:[-1,.5], bow:-.03}, {to:4, from:[.3,1], bow:.32}]},   // pencil arrows on the desk: up to the text, and to the pictures by number
    {width:12,height:15.2, note:'no woman is free until all women are free!', caption:afghanPieces.captions.free, at:[15.4,46.7,-5], mid:[38.7,55.1,-4], phone:[17.2,50.9,-6,26]},
    {width:12,height:15.2, note:'i’m still thinking about them', caption:afghanPieces.captions.still, at:[92.7,6.3,3], level:2, phone:[87.6,9.1,6,26]},  // under the fourth picture; beside the last text, under the red picture, where there is room
    {width:45,height:45*297/210/3, law:afghanPieces.law, caption:afghanPieces.law.caption, at:[24,12.1,1], level:0, phone:[50,0,-3,80]}   // the cover of an A4 page folded in thirds, at its real size: 210 by 99 mm (countries/afghanistan/pieces.css); it unfolds
  ],
  India:[
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''},
    {image:'', caption:''}
  ],
  Vietnam:[
    // The first three lie beside the text (deskSpots) on a wide screen, in frames made with custom/asset-kit/:
    // the floor at the door, clean (an aged postcard), then broken at the kitchen end (torn paper),
    // both cut from the live sketch in vietnam/ (seed 630164), and the old kitchen photo, drawn on every visit.
    {image:'countries/vietnam/images/2-clean-tiles.webp', framed:true, caption:'The front door: the patterned tiles, swept and still perfect.', width:22, height:18, rest:[85,21,-3], lean:-3},
    {image:'countries/vietnam/images/3-broken-tiles.webp', framed:true, caption:'The corridor: the same floor later on, the tiles cracking into shards.', width:21, height:18, rest:[86,45,4], lean:4},
    {draw:()=>kitchenPhoto(), framed:true, caption:'The kitchen at the very end, as an old photograph.', width:13, height:16.7, rest:[63,47,-2], lean:-2},   // countries/vietnam/kitchen.js
    vnPiece('register', {width:40, height:27.4, rest:[33,15,-1], tablet:[33,14,-1,44], phone:[46,12,-2,80], caption:'The family register (gia phả). Turn the page, then click the daughter’s name to write it in ink.'}),
    vnPiece('cup', {width:14, height:14.96, rest:[30,14,0], lean:3, caption:'A traditional tea cup set, as in almost any Vietnamese household, drawn anew on every visit. Drink it, and it is filled again.'}),   // beside the second text (deskSpots)
    vnPiece('postcard', {width:28, height:18.67, rest:[43,40,-3], caption:'Greetings from the front door. Scratch the card: by the door the tiles hold, by the kitchen they wear away.'}),
    vnPiece('hours', {width:30, height:20.27, rest:[40,30,2], caption:'Housework in one day, women and men (2022 Time Use Survey). Click the newspaper to open it.'}),
    // stills of the sketch in vietnam/, around "From the door to the kitchen" (it lies over all three, and a roll of washi tape at its corner): three floors (seeds 214735, 458103, 907261), each caught part way through its wear
    {image:'countries/vietnam/images/still-whole-evening-734120.jpg', caption:'The whole floor in evening light, dusty rose and antique pink: scrubbed bare and patched towards the kitchen.', width:34, height:19.12, rest:[19,34,-2], tablet:[21,34,-2,38], phone:[33,30,-3,62]},
    {image:'countries/vietnam/images/still-corridor-morning-552917.jpg', caption:'A corridor through a dark room, morning light, olive and burnt terracotta: mismatched repairs at the kitchen end.', width:34, height:19.12, rest:[57,50.5,3], tablet:[59,51,3,38], phone:[36,50,2,62]},
    {image:'countries/vietnam/images/still-stove-night-318406.jpg', caption:'Rings of tiles round the stove at night, burgundy and muted plum: a lamp still on where the work is.', width:34, height:19.12, rest:[72,27,2], tablet:[76,28,2,38], phone:[68,37,3,60]},
    {...papers[4], rest:[45,34,2], tablet:[49,36,2,40], phone:[48,40,2,56], washi:true, cover:'From the door to the kitchen', live:'countries/vietnam/kitchen-floor/index.html', title:'From the door to the kitchen', tools:true, keep:true, postcard:true},
    // small notes torn from a notebook, as on the Afghanistan desk
    {width:12,height:15.2, note:'the front of the house is for guests. the back is for her.', caption:'Written on the way home from the house.', rest:[89,27,4], tablet:[82,11,4,17], phone:[15,9,-4,26]},
    {width:12,height:15.2, note:'who has time to be tired?', caption:'What the aunt said when I asked if she was tired.', rest:[13,46,-2], tablet:[12,47,-2,17], phone:[85,12,5,26]},
    {width:12,height:15.2, note:'i never saw who filled the cup.', caption:'The tea cup, again.', rest:[76,52.5,-3], tablet:[78,53,-3,17], phone:[14,43,-5,26]}   // pressing it plays vietnam/
  ],
  America:[],
  Iceland:[                                           // two lakes from countries/iceland/aurora/, saved as pictures (the living one is on the page, and the shots people take join them: countries/iceland/layout.js)
    {image:'countries/iceland/images/1-aurora-4321.jpg', caption:'Lake no. 4321, saved from the lake below. The footprints on the bank are the march of 1975. The light stays on the water because someone walked.', width:24, height:13.9, rest:[27,40,-3], tapeHue:0, gone:true},
    {image:'countries/iceland/images/4-aurora-8080.jpg', caption:'Lake no. 8080. The same walk again in 2025. Open the lake below and touch the light: the gaps close while you hold them.', width:24, height:13.9, rest:[70,41,2], tapeHue:2, gone:true},
    // keepsakes made in code from the group's kit: countries/iceland/objects.js
    {ice:'ranking', width:15, height:12, rest:[27,25,-2]},
    {ice:'route', width:21, height:14.7, rest:[70,10,3]},
    {ice:'flyer', room:100, width:11, height:15, rest:[27,8,-4]},
    {width:30,height:11, turn:true, note:'“We will show up until we no longer must show up.”', caption:'Marta Ólöf Jónsdóttir, a union leader, said this to the crowd in Reykjavík on 24 October 2025, fifty years after the first women\u2019s strike, when women walked off work again. Their footprints are on the bank of the lake.', rest:[70,27,4], tapeHue:1},
    {ice:'march', room:100, width:15, height:19.5, rest:[50,20,3]}   // a smaller screen: these are where they lie, two by two, none on another
  ]
};
const countries = ['Afghanistan','India','Vietnam','America','Iceland'].map(name=>({
  name, assets:documents[name].map((doc,i)=>({...papers[i%papers.length],...doc}))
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
}// The same control as a paper index tag. Papers: images/tag-*.webp, set in style.css.
function tag(name) {
  const a=label(name);
  a.classList.add('tag');
  a.dataset.tag=slug(name);
  return a;
}
// Back to About: an index tag held in the bottom left corner of the window on every country page.
// It lies on the body, since the page's drop shadow (a filter) would carry a fixed element with it.
function backTag() {
  const a=tag('About');
  a.classList.add('back');
  a.setAttribute('aria-label','Back to About');
  a.querySelector('.label').replaceChildren(...[...'Back'].map((letter,i)=>{const el=document.createElement('i'); el.textContent=letter; el.style.setProperty('--i',i); return el}));
  // a thread in the corner, through the tag's hole: in from the left edge of the window, over the tag and down
  // into the hole, then out from behind it to the bottom
  const [behind,over]=['','over'].map(side=>{
    const string=document.createElementNS('http://www.w3.org/2000/svg','svg');
    string.classList.add('thread','back-thread',...(side?[side]:[]));
    string.ariaHidden='true';
    string.innerHTML='<path/><path/>';
    return string;
  });
  behind.insertAdjacentHTML('afterbegin','<circle/>');   // the tag's shade on the page, seen in the hole
  document.body.append(behind,a,over);
  const draw=()=>{
    const box=a.getBoundingClientRect(), em=parseFloat(getComputedStyle(a).fontSize);
    const right=a.offsetWidth/2-.879*em, down=-.053*a.offsetHeight, lean=-3*Math.PI/180, h=innerHeight;   // the hole, from the tag's middle (as cut in style.css)
    const x=box.left+box.width/2+right*Math.cos(lean)-down*Math.sin(lean), y=box.top+box.height/2+right*Math.sin(lean)+down*Math.cos(lean);
    const into=`M-12,${y-2.4*em} C${x*.35},${y-2.2*em} ${x-1.6*em},${y-.9*em} ${x},${y}`;
    const out=`M${x-.1*em},${y-.056*em} L${x},${y} C${x+1.1*em},${y+.62*em} ${x+.6*em},${h-y>2*em?y+1.6*em:h-6} ${x+1.6*em},${h+12}`;
    over.querySelectorAll('path').forEach(p=>p.setAttribute('d',into));
    behind.querySelectorAll('path').forEach(p=>p.setAttribute('d',out));
    for(const [k,v] of Object.entries({cx:x,cy:y,r:.34*em})) behind.firstChild.setAttribute(k,v);
  };
  const sizes=new ResizeObserver(draw); sizes.observe(a);
  const later=()=>requestAnimationFrame(draw);   // once the window has its new size
  addEventListener('resize',later);
  return ()=>{a.remove();behind.remove();over.remove();sizes.disconnect();removeEventListener('resize',later)};
}
// A strip of washi tape across the top edge of a sheet, drawn in style.css.
function tape() {
  const el=document.createElement('i');
  el.className='tape';
  el.ariaHidden='true';
  el.dataset.hue=Math.floor(Math.random()*4);
  return el;
}
// Pictures saved from the p5.js sketch in custom/asset-kit/. They are decoration only.
const paperScraps=['torn','journal'];     // the sticky note and the photo stay unclipped
function scrap(name) {
  if(name==='kitchen') return kitchenPhoto();   // generated on every visit: countries/vietnam/kitchen.js
  const img=new Image();
  img.src='images/'+name+'.webp';
  img.alt='';
  img.className='scrap '+name;
  if(!paperScraps.includes(name)) return img;
  const wrap=document.createElement('span');
  wrap.className=img.className+' held-scrap';
  img.className='';
  wrap.append(img);
  return wrap;
}
// Decoration beside each sheet of a country's text, in order. A sheet with none is laid out wide.
// Notes added after a country's text, each on its own sheet. side: 'left' or 'right' keeps it on that side.
const notes={
  Afghanistan:[{side:'left', text:'I kept returning to the ceaseless struggle carried on across every layer of their society, day after day, month after month. ==The keyword I chose was layer==: struggle built upon struggle, an unbroken succession in which, whatever the odds, people rise up again and again. What the past achieves becomes the foundation for generations to come. So when I put brush to paper, I deliberately let the underlying layers of trees fade and blur, then paint over them with new brushstrokes. ==Each act may be small and may go unseen, yet they carry it out regardless, because they remain part of the larger picture and share a common purpose with countless other brushstrokes==.'}]
};
const scraps={
  Afghanistan:[],
  India:['marks','torn','coffee'],
  Vietnam:[],   // laid out by noteSheets instead
  America:[],
  Iceland:['stamp']                                   // then two wide sheets: the gap, the lake
};
// Things pinned beside a country's sheets of text, by sheet (counted from 0).
// stamp: a rubber stamp, [round the top, round the bottom, across the middle]. postmark: the same words as a postmark with wavy lines. sticky: a sticky note. tags: index tags.
// picture: the desk sheet (counted from 0) that lies beside this sheet on a wide screen; on a narrower one it stays on the desk.
const pinned={
  Afghanistan:{
    0:{flag:true, stamp:['Kabul','Afghanistan','arrived'], sticky:'it’s just really sad knowing that i can’t do anything at the moment...', stickyCaption:afghanPieces.captions.sticky, swatch:true},
    1:{postmark:['Kabul','Afghanistan','15 VIII 21'], tags:['Quiet resistance','Allies'], walls:true},
    2:{picture:2},
    3:{picture:7}                                        // the last note, under the red picture
  },
  Iceland:{1:{picture:[4,6]}, 2:{picture:[2,3]}, 3:{picture:5}}          // no clips: washi from countries/iceland/scrapbook.js holds them. beside the gap: the 1975 flyer and the route map; beside the lake: the ranking and the march's words (countries/iceland/layout.css)
};
// A rubber stamp in red ink, drawn as SVG; the ink is broken up by noise so it looks pressed by hand.
let stamps=0;
function rubberStamp([top,bottom,middle]) {
  const id='ink'+(++stamps), el=document.createElement('span');
  el.className='rubber-stamp';
  el.ariaHidden='true';
  el.innerHTML=`<svg viewBox="0 0 200 200"><defs>
    <filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${stamps*7}" result="grain"/>
    <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.7" result="spots"/>
    <feComposite in="SourceGraphic" in2="spots" operator="in"/></filter>
    <path id="${id}-top" d="M31,100a69,69 0 0 1 138,0"/><path id="${id}-bottom" d="M14,100a86,86 0 0 0 172,0"/></defs>
    <g filter="url(#${id})"><circle cx="100" cy="100" r="95"/><circle class="inner" cx="100" cy="100" r="64"/>
    <text><textPath href="#${id}-top" startOffset="50%"></textPath></text>
    <text><textPath href="#${id}-bottom" startOffset="50%"></textPath></text>
    <text class="middle" x="100" y="100"></text></g></svg>`;
  const [a,b]=el.querySelectorAll('textPath');
  a.textContent=top;
  b.textContent=bottom;
  el.querySelector('.middle').textContent=middle;
  return el;
}
// A postmark in brown ink: a double ring with the words inside it, and wavy cancel lines beside it.
function postmark([top,bottom,middle]) {
  const id='ink'+(++stamps), el=document.createElement('span');
  const wave=y=>`M178,${y}`+' q11,-12 22,0 t22,0 t22,0 t22,0 t22,0';
  el.className='postmark-stamp';
  el.ariaHidden='true';
  el.innerHTML=`<svg viewBox="0 0 300 200"><defs>
    <filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${stamps*7}" result="grain"/>
    <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.75" result="spots"/>
    <feComposite in="SourceGraphic" in2="spots" operator="in"/></filter>
    <path id="${id}-top" d="M42,100a58,58 0 0 1 116,0"/><path id="${id}-bottom" d="M28,100a72,72 0 0 0 144,0"/></defs>
    <g filter="url(#${id})"><circle cx="100" cy="100" r="88"/><circle class="inner" cx="100" cy="100" r="80"/>
    ${[46,74,102,130,158].map(y=>`<path class="wave" d="${wave(y)}"/>`).join('')}
    <text><textPath href="#${id}-top" startOffset="50%"></textPath></text>
    <text><textPath href="#${id}-bottom" startOffset="50%"></textPath></text>
    <text class="middle" x="100" y="100" transform="rotate(-8 100 100)"></text></g></svg>`;
  const [a,b]=el.querySelectorAll('textPath');
  a.textContent=top;
  b.textContent=bottom;
  el.querySelector('.middle').textContent=middle;
  return el;
}
// A square sticky note with a strip of tape, written in pencil.
// A loose piece of paper made from markup, such as the ones in countries/afghanistan/pieces.js.
function piece(name,html) {
  const el=document.createElement('div');
  el.className='piece-'+name+' loose-piece';
  el.innerHTML=html;
  return el;
}
function stickyNote(words) {
  const el=document.createElement('div'), p=document.createElement('p');
  el.className='sticky';
  p.textContent=words;
  el.append(p,tape());
  return el;
}
// Paper index tags, like the ones in the navigation, tucked under a sheet.
function indexTags(names) {
  const box=document.createElement('div');
  box.className='index-tags';
  names.forEach((name,i)=>{
    const el=document.createElement('span');
    el.className='tag';
    if(!(i%2)) el.dataset.tag='afghanistan';
    el.textContent=name;
    box.append(el);
  });
  return box;
}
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
    // It hangs from under the map, or from below a sheet of text where one is in the way.
    const box=berg.getBoundingClientRect(), info=berg.closest('.info'), x=box.left+holes[0][0];
    const map=info.querySelector('.map-sheet').getBoundingClientRect();
    const sheets=[...info.querySelectorAll('.iceberg > .supporting, .intro-sheet.third')].map(el=>el.getBoundingClientRect()).filter(r=>r.height && r.left<x+40 && r.right>x-40);
    const top=(sheets.length?Math.max(...sheets.map(r=>r.bottom))+14:map.bottom-30)-box.top;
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
    <header class="title static"><h1></h1><p class="subtitle"></p></header>
    <div class="intro-sheet first"><span class="paper"><i></i></span></div>
    <div class="intro-sheet second"><span class="paper"><i></i></span></div>
    <div class="map-sheet"><span class="paper"><i></i></span><div class="world-map"></div></div>
    <button class="map-question" type="button" data-stroke>which country should I go to next?</button>
    <button class="passport" type="button"></button>
    <div class="intro-sheet third"><span class="paper"><i></i></span></div>
    <div class="iceberg">
      <div class="supporting"><span class="paper"><i></i></span></div>
      <div class="water" aria-hidden="true"></div>
      <div class="berg">
        <div class="mass" aria-hidden="true"></div>
        <p class="note-above" aria-hidden="true"><span>easy to see,</span> <span>easy to judge.</span></p>
        <ol class="contents"></ol>
      </div>
      <p class="note-below" aria-hidden="true">harder to notice. still there.</p>
    </div>
  </section>`;
  main.querySelector('h1').textContent=info.heading;
  main.querySelector('.subtitle').textContent=info.subheading;
  // The text on four sheets: the first paragraph, the second and third, then the fourth under the map and the fifth beside the iceberg.
  const paragraphs=(el,texts)=>el.append(...texts.map(t=>{const p=document.createElement('p'); inline(p,t); return p}));   // ==gen:words== are highlighted
  const [first,...rest]=info.introduction, [fourth,fifth]=info.supporting;
  paragraphs(main.querySelector('.intro-sheet.first'),[first]);
  paragraphs(main.querySelector('.intro-sheet.second'),rest);
  paragraphs(main.querySelector('.intro-sheet.third'),[fourth]);
  paragraphs(main.querySelector('.supporting'),[fifth]);
  // the highlighter, drawn afresh on each visit as on Iceland's page: pink, blue, green or lilac, never the same twice running
  const inks=['236%20150%20160','128%20186%20222','160%20196%20120','196%20160%20210'];
  let last=-1;
  main.querySelectorAll(':is(.intro-sheet,.supporting) mark.gen').forEach(mark=>{
    let i=Math.floor(Math.random()*inks.length); if(i===last) i=(i+1)%inks.length; last=i;
    let stroke; do stroke=genInk(); while(!stroke.includes(inks[i]));
    mark.style.backgroundImage=stroke;
  });
  main.querySelector('.intro-sheet.first').prepend(postmark(['Departure','Five countries','SDG 5']));   // stamped on the first sheet, top right
  countries.forEach(({name},i)=>{
    const row=document.createElement('li');
    if(i>1) row.className='under';      // below the waterline
    row.append(tag(name));
    main.querySelector('ol').append(row);
  });
  // The passport first: its cover and lettering are there from the start, whatever the map and the rest still have to do.
  const closePassport=passportBook(main.querySelector('.passport'));   // custom/passport.js
  const closeThread=thread(main.querySelector('.berg'));
  const edges=[...main.querySelectorAll('.map-sheet .paper i, .intro-sheet .paper i, .supporting .paper i')].map((el,i)=>tornEdge(el,i?4:5));

  const closeMap=worldMap(main.querySelector('.world-map'));
  const closeSuggestions=mapSuggestions(main.querySelector('.world-map'),main.querySelector('.map-question'));   // custom/world-map.js
  return ()=>{closeMap?.();closeSuggestions();closePassport();closeThread();edges.forEach(close=>close())};
}
// The loose sheets: drag one anywhere on the page, click it to open it large.
// A sheet stays where it was left until the site is reloaded.
// A little momentum when something dragged is let go, so it slides on a short way before it settles.
// track() is given the pointer on the page while dragging; release(step) calls step(dx,dy) for each bit of the slide.
function momentum() {
  let trail=[], frame=0;
  return {
    track(x,y) {
      const now=performance.now();
      trail.push([now,x,y]);
      trail=trail.filter(([t])=>now-t<90);
    },
    stop() {cancelAnimationFrame(frame); trail=[]},
    release(step) {
      const first=trail[0], last=trail.at(-1), now=performance.now();
      trail=[];
      if(!first || last[0]-first[0]<12 || now-last[0]>70 || calm.matches) return;   // let go when held still
      let vx=(last[1]-first[1])/(last[0]-first[0])*.55, vy=(last[2]-first[2])/(last[0]-first[0])*.55;
      const speed=Math.hypot(vx,vy), most=1.5;                                      // pixels a millisecond
      if(speed>most) {vx*=most/speed; vy*=most/speed}
      let before=now;
      const slide=time=>{
        const dt=Math.min(32,time-before), keep=Math.pow(.87,dt/16);
        before=time;
        step(vx*dt,vy*dt);
        vx*=keep;
        vy*=keep;
        if(Math.hypot(vx,vy)>.02) frame=requestAnimationFrame(slide);
      };
      frame=requestAnimationFrame(slide);
    }
  };
}
// What was picked up last lies on top, and stays there when it is let go. The layers are the desk (its
// sheets keep their own order inside it) and each loose piece; each pick-up moves one to the top of the list.
let layers=[];
function lift(el) {
  layers=layers.filter(e=>e!==el && e.isConnected);
  layers.push(el);
  layers.forEach((e,i)=>e.style.zIndex=(document.body.dataset.page==='america'?24:5)+i);           // above the desk (3) and the loose pieces not yet moved (4)
}
// Lets a pinned thing (the sticky note) be dragged anywhere, by moving it from where it was laid out.
// Given a caption, a press that does not move it opens it in the viewer: it sends an 'inspect' event, which collection() hears.
// How far a dragged piece may hang past the edge of the sheet it lies on: 40% of its own width or height.
const OVERHANG=.4;
// The room a piece has, as the least and most of its translate, given where it lies now (r) and how far it has moved (dx, dy).
function overhangRoom(r,dx,dy,frame) {
  const f=frame.getBoundingClientRect(), w=r.width*OVERHANG, h=r.height*OVERHANG;
  return [f.left-w-(r.left-dx), f.right+w-(r.right-dx), f.top-h-(r.top-dy), f.bottom+h-(r.bottom-dy)];
}
function loose(el,caption) {
  let grip=null, dx=0, dy=0, travel=0, edge=null;
  const throwing=momentum(), put=()=>{
    if(edge) {dx=Math.min(edge[1],Math.max(edge[0],dx)); dy=Math.min(edge[3],Math.max(edge[2],dy))}   // never thrown off the sheet
    el.style.translate=`${dx}px ${dy}px`;
  };
  const inspect=()=>el.dispatchEvent(new CustomEvent('inspect',{bubbles:true}));
  if(caption) {
    el.dataset.caption=caption;
    el.classList.add('inspectable');
    el.tabIndex=0;
    el.setAttribute('role','button');
    el.setAttribute('aria-haspopup','dialog');
    el.onkeydown=e=>{if(e.key==='Enter' || e.key===' ') {e.preventDefault(); inspect()}};
  }
  el.onpointerdown=e=>{
    if(e.button) return;
    throwing.stop();
    travel=0;
    grip={id:e.pointerId, x:e.clientX-dx, y:e.clientY+scrollY-dy, from:[e.clientX,e.clientY]};
    edge=overhangRoom(el.getBoundingClientRect(),dx,dy,el.closest('.document')||document.documentElement);
    try {el.setPointerCapture(e.pointerId)} catch {}
    el.classList.add('held');
    lift(el);
    throwing.track(e.clientX,e.clientY+scrollY);
  };
  el.onpointermove=e=>{
    if(grip?.id!==e.pointerId) return;
    dx=e.clientX-grip.x;
    dy=e.clientY+scrollY-grip.y;
    travel=Math.max(travel,Math.hypot(e.clientX-grip.from[0],e.clientY-grip.from[1]));
    put();
    throwing.track(e.clientX,e.clientY+scrollY);
  };
  el.onpointerup=el.onpointercancel=e=>{
    if(!grip) return;
    grip=null;
    el.classList.remove('held');
    if(caption && e.type==='pointerup' && travel<5) inspect();   // pressed, not moved
    else throwing.release((x,y)=>{dx+=x; dy+=y; put()});
  };
  return el;
}
function collection(desk,country) {
  const {assets}=country, pictures=assets.filter(a=>!a.paint && !a.lake && !a.live);
  pictures.forEach(a=>{if(a.note || a.grille) a.inspect=true});   // a note opens as a larger copy of itself
  const spread=()=>Math.max(1,desk.clientHeight/desk.clientWidth/.59);   // the taller desk of a phone spreads them out
  // Two of the five are loose and three taped, or the other way round: a new mix on every visit.
  const loose=Math.random()<.5?2:3;
  const looseSheets=assets.map((_,i)=>i).sort(()=>Math.random()-.5).map((_,i)=>i<loose);
  const order=assets.map((_,i)=>i).sort(()=>Math.random()-.5);
  const sheets=assets.map((asset,index)=>{
    asset.base??={width:asset.width, rest:asset.rest};      // where it lies until it is moved
    const button=document.createElement('button');
    button.className='sheet';
    button.setAttribute('aria-label','Document '+(index+1));
    button.setAttribute('aria-haspopup','dialog');
    button.style.width=asset.width+'%';
    button.style.aspectRatio=asset.width+'/'+asset.height;
    button.style.zIndex=asset.level??=index;
    if(asset.tone) button.style.setProperty('--tone',asset.tone);
    if(asset.art) america.decorate(button,asset);
    else if(asset.ice) iceland.decorate(button,asset);   // the keepsakes on Iceland's desk: countries/iceland/objects.js
    else if(asset.paint || asset.lake || asset.cover) {   // the studio's (or the lake's, or a live piece's) sheet: its name, written on it
      const name=asset.cover||(asset.paint?'Palimpsest':'The lake at night');
      button.classList.add('paint-sheet');
      button.setAttribute('aria-label',name);
      const words=document.createElement('span');
      words.textContent=name;
      button.append(words);
    } else if(asset.grille) {                // a sheet with diamonds cut out of it, held over the pictures (countries/afghanistan/pieces.js)
      button.classList.add('grille-sheet');
      button.innerHTML=afghanPieces.grille;
    } else if(asset.law) {                   // a printed card; the viewer opens its full page
      button.classList.add('law-sheet');
      button.innerHTML=asset.law.face;
    } else if(asset.note) {                  // a page torn from a notebook, written on in pencil
      button.classList.add('lined-note');
      button.setAttribute('aria-label',asset.note);
      const words=document.createElement('p');
      words.textContent=asset.note;
      button.append(words);
    } else if(asset.face) {                  // a piece that draws its own face (countries/vietnam/pieces.js)
      button.classList.add('face-sheet');
      button.innerHTML=asset.face();
    } else if(asset.draw) {                  // a picture drawn on every visit, on a canvas of its own
      const canvas=asset.canvas=asset.draw();
      canvas.removeAttribute('class');
      canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
      asset.height=asset.width*canvas.height/canvas.width;
      button.style.aspectRatio=canvas.width+'/'+canvas.height;
      button.classList.add('has-image');
      button.append(canvas);
    } else if(asset.image) {
      button.hidden=!!asset.gone;             // kept in the list, so the others keep their numbers
      const img=new Image();
      img.src=asset.image;
      img.alt=asset.alt||'';
      img.draggable=false;
      button.classList.add('has-image');
      // The sheet takes the picture's shape, so nothing is cropped or squeezed.
      img.onload=()=>{
        asset.height=asset.width*img.naturalHeight/img.naturalWidth;
        button.style.aspectRatio=img.naturalWidth+'/'+img.naturalHeight;
        place(button,asset);
      };
      button.append(img);
    }
    if(asset.framed) button.style.cssText+=';background:none;padding:0;box-shadow:none';   // the picture brings its own paper, tape and shadow
    else if(asset.tapeHue!=null) {
      const strip=tape();
      strip.dataset.hue=asset.tapeHue;
      button.append(strip);
    } else if(!asset.art && !asset.ice && !asset.note && !looseSheets[order[index]]) button.append(tape());
    if(asset.fixed){
      button.className='us-art pinned-note';
      button.removeAttribute('style');
      button.onclick=()=>viewer.open(pictures.indexOf(asset));
      asset.fixed.append(button);
      return button;
    }
    // Positions are kept relative to the desk, but a sheet may go anywhere on the page.
    let grip=null, moved=false, pointer=null, edge=0;
    const throwing=momentum();
    // Moves the sheet to x, y (in desk units), kept on the page.
    const lay=(x,y,lean)=>{
      const d=desk.getBoundingClientRect(), page=main.getBoundingClientRect(), w=d.width, k=spread();
      const middle=d.top+d.height/2, toY=px=>29.5+(px-middle)*100/(w*k);
      asset.rest=[
        Math.min((page.right-d.left)/w*100-3,Math.max((page.left-d.left)/w*100+3,x)),
        Math.min(toY(page.bottom)-2,Math.max(toY(page.top)+2,y)),
        lean
      ];
      place(button,asset);
      if(country.name==='America' && asset.image) main.dispatchEvent(new Event('america-paper-moved'));
    };
    const follow=()=>{
      const [cx,cy]=pointer, w=desk.clientWidth, [x,y,lean]=grip.rest;
      lay(x+(cx-grip.x)*100/w, y+(cy+scrollY-grip.y)*100/(w*spread()), lean);
    };
    const scrolled=()=>{if(moved && grip) follow()};
    const nearEdge=()=>{                     // carry on scrolling while a sheet is held at the top or bottom
      const y=pointer[1], zone=70;
      const speed=y<zone?-(zone-y)/4:y>innerHeight-zone?(y-innerHeight+zone)/4:0;
      if(speed) scrollBy(0,speed);
      edge=requestAnimationFrame(nearEdge);
    };
    button.onpointerdown=e=>{
      if(e.button) return;
      moved=false;
      throwing.stop();
      grip={id:e.pointerId, x:e.clientX, y:e.clientY+scrollY, rest:asset.rest};
    };
    button.onpointermove=e=>{
      if(grip?.id!==e.pointerId) return;
      pointer=[e.clientX,e.clientY];
      throwing.track(e.clientX,e.clientY+scrollY);
      if(!moved) {
        if(Math.hypot(e.clientX-grip.x,e.clientY+scrollY-grip.y)<6) return;      // still a click
        moved=true;
        asset.moved=true;                    // it no longer follows its spot beside the text
        try {button.setPointerCapture(e.pointerId)} catch {}   // the pointer may already be gone
        button.classList.add('held');
        button.style.zIndex=asset.level=Math.max(...assets.map(a=>a.level))+1;
        lift(country.name==='America'?button:desk); // America shares stacking order across individual papers
        addEventListener('scroll',scrolled,{passive:true});
        edge=requestAnimationFrame(nearEdge);
      }
      follow();
    };
    const release=()=>{
      grip=null;
      button.classList.remove('held');
      cancelAnimationFrame(edge);
      removeEventListener('scroll',scrolled);
    };
    button.onpointerup=()=>{
      release();
      if(moved) throwing.release((dx,dy)=>{  // it slides on a little after it is let go
        const w=desk.clientWidth, [x,y,lean]=asset.rest;
        lay(x+dx*100/w, y+dy*100/(w*spread()), lean);
      });
    };
    button.onpointercancel=()=>{release();moved=false};
    button.onclick=()=>{
      if(moved) moved=false;                 // the end of a drag
      else if(asset.paint) studio.open();
      else if(asset.lake) lake.open();
      else if(asset.live) lives[index].open();
      else viewer.open(pictures.indexOf(asset));
    };
    desk.append(button);
    return button;
  });
  // Where a sheet lies until it is moved, [x, y, lean, width]. phone: on a phone, where it lies in the
  // pile there. at: from the page's width to the desk's, since the desk is centred on the page.
  const phone=matchMedia('(max-width:760px)'), mid=matchMedia('(min-width:1600px) and (max-width:1899px)');   // mid: a screen of about 1667px, as in its reference
  const tablet=matchMedia('(min-width:761px) and (max-width:1279px)');   // tablet: a smaller screen, where the sheets lie larger (Vietnam)
  function home(asset) {
    if(phone.matches && asset.phone) return asset.phone;
    if(tablet.matches && asset.tablet) return asset.tablet;
    if(asset.at) {
      const [x,y,lean]=mid.matches && asset.mid || asset.at;
      return [50+(x-50)*desk.parentElement.clientWidth/desk.clientWidth, y, lean, asset.base.width];
    }
    return [...asset.base.rest, asset.base.width];
  }
  function resize(button,asset,width) {
    if(!width || width===asset.width) return;
    asset.height*=width/asset.width;
    asset.width=width;
    button.style.width=width+'%';
  }
  function place(button,asset) {
    if(asset.fixed) return;
    if(asset.art && !asset.moved) america.layout(button,asset);
    if(asset.spot && !asset.moved) settle(button,asset);
    else if((asset.at || asset.phone || asset.tablet) && !asset.moved) {   // where it lies on this screen (back where it was on a wide one)
      const [x,y,lean,width]=home(asset);
      resize(button,asset,width);
      asset.rest=[x,y,lean];
    }
    const {width,height,rest:[x,y,lean]}=asset;
    button.style.setProperty('--x',(x-50)*100/width+'%');
    button.style.setProperty('--y',(y-29.5)*spread()*100/height+'%');
    button.style.setProperty('--r',lean+'deg');
  }
  // A sheet with a spot beside the text takes its place and width while there is room there.
  function settle(button,asset) {
    const s=asset.spot.getBoundingClientRect(), d=desk.getBoundingClientRect(), room=asset.art?s.width>0:s.width>=(asset.room??150);
    const away=room?null:home(asset);    // no room there: it lies on the desk
    resize(button,asset,room?s.width*100/d.width:away[3]);
    asset.rest=room?[
      (s.left+s.width/2-d.left)*100/d.width,
      29.5+(s.top+s.width*asset.height/asset.width/2-d.top-d.height/2)*100/(d.width*spread()),
      asset.lean??3
    ]:away.slice(0,3);
  }
  // The viewer turns through the pictures only; the studio's sheet opens the studio.
  // After them come the loose pieces beside the text that have a caption (loose()): pressed, they open there too.
  const page=desk.closest('main')||document, inspectable=[...page.querySelectorAll('.inspectable')];
  const looseOnes=inspectable.map(el=>({inspect:el, caption:el.dataset.caption}));
  const viewer=documentViewer(country.name,[...pictures,...looseOnes],[...sheets.filter((_,i)=>pictures.includes(assets[i])),...inspectable]);
  const opened=e=>{const at=inspectable.indexOf(e.target); if(at>=0) viewer.open(pictures.length+at)};
  page.addEventListener('inspect',opened);
  const paintAt=assets.findIndex(a=>a.paint), studio=paintAt<0?null:paintStudio(sheets[paintAt]);
  const lakeAt=assets.findIndex(a=>a.lake), lake=lakeAt<0?null:lakeSheet(sheets[lakeAt]);
  const lives=assets.map((a,i)=>a.live?(a.postcard&&typeof vietnamPostcard==='function'?vietnamPostcard(sheets[i],a):liveSheet(sheets[i],a)):null);   // sheets that play an animation (Vietnam's as a postcard: countries/vietnam/postcard.js)
  // Afghanistan's brush (it opens the studio) and scissors (they cut the grille): countries/afghanistan/tools.js
  // Vietnam's roll of washi tape, at the bottom-right corner of "From the door to the kitchen" where it first lies: countries/vietnam/washi.js
  const washiAt=assets.findIndex(a=>a.washi);
  const washi=washiAt>=0 && typeof vietnamWashi==='function'?vietnamWashi(desk,()=>{
    const a=assets[washiAt], W=desk.clientWidth, [x,y]=home(a);
    return {x:x*W/100, y:desk.clientHeight/2+(y-29.5)*spread()*W/100, w:a.width*W/100, h:a.height*W/100};
  }, ()=>lives[washiAt]?.open()):null;
  const tools=country.name==='Afghanistan' && typeof afghanTools==='function'?afghanTools(desk,{paint:()=>studio?.open(), grille:sheets[assets.findIndex(a=>a.grille)]}):null;
  // Written on the desk itself, under every sheet: a line above the grille, one hidden under it that
  // shows only once it is moved, and pencil arrows to what it can be held over (countries/afghanistan/).
  // They keep to where the sheets first lie, as writing on a desk would.
  const grille=assets.find(a=>a.grille);
  let writing=null;
  if(grille) {
    writing=document.createElement('div');
    writing.className='desk-writing';
    writing.setAttribute('aria-hidden','true');
    writing.innerHTML='<canvas></canvas><p class="above">drag this to cover something.</p><p class="under">not really good for looking isnt it?</p><p class="tools">grab a tool</p>';
    desk.prepend(writing);
  }
  function write() {
    const W=desk.clientWidth, H=desk.clientHeight, s=spread();
    if(!W) return;
    const box=a=>{
      const [x,y,lean]=home(a);
      return {x:x*W/100, y:H/2+(y-29.5)*s*W/100, w:a.width*W/100, h:a.height*W/100, lean};
    };
    const g=box(grille), size=g.w*.033;
    // from a sheet's middle, out to its edge towards a point, and a little past it
    const edge=(b,[px,py],gap)=>{
      const dx=px-b.x, dy=py-b.y, t=Math.min(b.w/2/Math.abs(dx||1e-6), b.h/2/Math.abs(dy||1e-6)), l=Math.hypot(dx,dy);
      return [b.x+dx*t+dx/l*gap, b.y+dy*t+dy/l*gap];
    };
    const [above,under,tryUs]=writing.querySelectorAll('p');
    above.style.cssText=`font-size:${size*1.8}px; left:${g.x+g.w*.12}px; top:${g.y-g.h/2-size*1.6}px; translate:-50% -100%; rotate:${g.lean}deg`;
    under.style.cssText=`font-size:${size*1.8}px; left:${g.x-g.w/2+g.w*.04}px; top:${g.y+g.h/2-g.h*.075}px; translate:0 -50%; rotate:${g.lean}deg`;
    const [tx,ty]=phone.matches?[60,103.5]:[82,53];     // beside the tips of the scissors and the brush (their places: countries/afghanistan/pieces.css)
    tryUs.style.cssText=`font-size:${size*2.1}px; left:${tx*W/100}px; top:${ty*H/100}px; translate:-50% -50%; rotate:-5deg`;
    const gap=W*.012, top=g.y-g.h/2;
    const arrows=phone.matches?[]:grille.arrows.map(({to,bow,from})=>{   // on a phone, where the sheets lie in a pile, no arrows
      if(to==="up") return {from:[g.x+g.w*from[0], top-size*4.6], to:[g.x+g.w*from[1], Math.max(W*.012, top-g.h*.72)], bow};
      const t=box(assets[to]), at=[g.x+g.w*from[0]/2, g.y+g.h*from[1]/2];   // from: a spot on the grille, -1 to 1 each way
      const end=edge(t,at,gap);
      return {from:edge(g,end,gap), to:end, bow};
    });
    pencilArrows(writing.querySelector('canvas'),arrows,W,H);
  }
  const arrange=()=>{sheets.forEach((button,i)=>place(button,assets[i])); if(writing) write()};
  arrange();
  desk.addEventListener('resettle',arrange);   // a sheet put back by hand (countries/iceland/objects.js)
  const observer=new ResizeObserver(arrange);
  observer.observe(desk);
  assets.forEach(a=>a.spot && observer.observe(a.spot));
  document.fonts.ready.then(arrange);      // the text above may move once its fonts arrive
  return ()=>{observer.disconnect();viewer.remove();page.removeEventListener('inspect',opened);studio?.remove();lake?.remove();lives.forEach(l=>l?.remove());tools?.();washi?.()};
}
// Desk pictures that lie beside a sheet of text, in a column where a scrap picture would go:
// by country, the sheet of text (counted from 0) and the desk pictures (counted from 0) beside it.
const deskSpots={
  Vietnam:{0:[{picture:0}], 1:[{picture:4, width:'92%', at:'flex-start'}], 2:[{picture:6, width:'118%', at:'flex-end'}], 3:[{picture:1}], 4:[{picture:2}], 5:[{picture:5, at:'flex-start'}]}
};
// A country whose text goes one paragraph to a sheet, each laid to the left or the right in turn.
// side: where the sheet lies. look: the paper (lined notebook page, graph paper, index card, kraft).
// sticky: a sticky note of that colour instead of a sheet; it is tucked up over the edge of the note before it.
// Beside it, in the space it leaves: its desk pictures (deskSpots), or a scrap picture.
const noteSheets={
  Vietnam:[
    {side:'left', look:'lined'},                   // the door: the clean tiles beside it
    {side:'right', look:'grid'},
    {side:'left', sticky:'yellow'},   // tucked under the tea cup (its 'I never saw who filled it' is a ==gen:== highlight in articles.js)
    {side:'right', look:'card'},                   // the corridor: the broken tiles
    {side:'left', look:'kraft', tall:true},        // the kitchen: the old photo, larger, over the sticky note below
    {side:'right', sticky:'rose'}                  // the scratch postcard beside it
  ]
};
let noteStyle=null;
function noteSheetStyle() {               // kept here with the code that needs it
  if(noteStyle) return;
  noteStyle=document.createElement('style');
  noteStyle.textContent=`
    .leaf.note-leaf {justify-content:space-between; align-items:flex-start; margin-left:0; margin-right:0}
    .leaf.note-leaf.left {flex-direction:row}
    .leaf.note-leaf.right {flex-direction:row-reverse}
    .leaf.note-leaf:not(:first-child) {margin-top:clamp(34px,6vh,70px)}
    .leaf.note-leaf .text {flex:0 1 64%}
    .leaf.note-leaf.left, .leaf.note-leaf.right {--lean:0deg}   /* the paper notes lie straight, as the other pages' sheets; only the sticky notes tilt */
    .leaf.note-leaf > .scrap {width:min(24vw,340px); margin-top:2vh}
    .spot-column {position:relative}
    .spot-column > .under-spot {position:absolute; left:-34%; top:22%; width:70%; pointer-events:auto}
    .spot-column > .held-scrap.under-spot {width:74%}
    mark.marker {color:inherit; padding:0 .12em; margin:0 -.06em; -webkit-box-decoration-break:clone; box-decoration-break:clone;
      background:linear-gradient(176deg,transparent 18%,rgb(236 132 104 / .5) 20% 84%,transparent 86%)}
    .flag-heading.flag-right .title-flag {grid-column:3; justify-self:end; margin-right:5vw; rotate:5deg; top:calc(clamp(48px,9vh,120px) + 3vh + clamp(30px,4.6vw,80px)); z-index:6}
    .leaf.note-leaf .text.sticky-text {flex:0 1 44%; padding:2.2em 1.4em 1.5em 1.6em; font:normal clamp(25px,1.15rem + .85vw,36px)/1.1 var(--note); color:var(--brick); filter:var(--lift); rotate:-2deg}
    .leaf.note-leaf.right .text.sticky-text {rotate:2.5deg}
    .sticky-text::before {content:''; position:absolute; z-index:-1; inset:0; background:var(--grain) #E9D7A1; clip-path:polygon(0 1%,100% 0,99% 97%,100% 100%,2% 99%)}
    .sticky-text > .tape {--w:clamp(80px,7vw,120px); --tape-x:46%; --tape-turn:-3deg}
    .sticky-text.rose::before {background:var(--grain) #E3BDB3}
    .sticky-text.rose > .tape {--tape-x:30%; --tape-turn:6deg}
    .leaf.note-leaf .text {--pad:clamp(30px,3.6vw,62px); padding-top:var(--pad)}
    .note-leaf.look-lined, .note-leaf.look-grid, .note-leaf.look-card {--lean:0deg}
    .note-leaf.look-lined .text {rotate:0deg; padding-left:calc(clamp(22px,3.5vw,56px) + 26px); --tone:#F6F1E6}
    .note-leaf.look-lined .paper i {background:
      radial-gradient(circle,rgb(60 40 30 / .28) 0 5.5px,#E9DFCF 6px 7.5px,transparent 8px) 12px 34px/22px 33.3% repeat-y,
      linear-gradient(90deg,transparent calc(clamp(22px,3.5vw,56px) + 12px),rgb(190 90 80 / .55) 0 calc(clamp(22px,3.5vw,56px) + 13.5px),transparent 0),
      repeating-linear-gradient(transparent 0 calc(1lh - 1.4px),rgb(110 140 165 / .38) 0 1lh) 0 calc(var(--pad) + .14lh)/100% 1lh,
      var(--grain) var(--tone)}
    .note-leaf.look-grid .text {rotate:0deg; flex-basis:62%; --tone:#F3EEE3}
    .note-leaf.look-grid .paper i {background:
      repeating-linear-gradient(90deg,rgb(120 150 140 / .22) 0 1px,transparent 1px 22px),
      repeating-linear-gradient(rgb(120 150 140 / .22) 0 1px,transparent 1px 22px),
      var(--grain) var(--tone)}
    .note-leaf.look-grid .text > .tape {--tape-x:50%; --tape-turn:-2deg}
    .note-leaf.look-card .text {rotate:0deg; --tone:#F4EFE4}
    .note-leaf.look-card .paper i {background:
      linear-gradient(transparent calc(var(--pad) + 1.05lh),rgb(190 90 80 / .55) 0 calc(var(--pad) + 1.05lh + 1.5px),transparent 0),
      repeating-linear-gradient(transparent 0 calc(1lh - 1.2px),rgb(110 140 165 / .32) 0 1lh) 0 calc(var(--pad) + 2.05lh + .14lh)/100% 1lh,
      var(--grain) var(--tone)}
    .note-leaf.look-card .text {padding-top:calc(var(--pad) + 1lh)}
    .note-leaf.look-card .text > .tape:first-of-type {--tape-x:12%; --tape-turn:-34deg}
    .note-leaf.look-card .text > .tape:last-of-type {--tape-x:88%; --tape-turn:30deg}
    .note-leaf.look-kraft {--tone:#CDB08E; --lean:0deg}
    .note-leaf.look-kraft .paper i {background:linear-gradient(100deg,transparent 48.6%,rgb(255 245 230 / .32) 49.4%,rgb(70 45 30 / .12) 50.3%,transparent 51.2%),var(--grain) var(--tone)}
    .note-leaf.look-kraft .text {color:#2A1A14}
    @media (max-width:1279px) {   /* a smaller screen: smaller type */
      .leaf.note-leaf .text {font-size:clamp(15px,.55rem + .95vw,20px)}
      .leaf.note-leaf .text.sticky-text {font-size:clamp(19px,.75rem + 1.05vw,28px)}
    }
    @media (max-width:760px) {
      .leaf.note-leaf.left, .leaf.note-leaf.right {flex-direction:column; align-items:flex-start}
      .leaf.note-leaf.right {align-items:flex-end}
      .leaf.note-leaf .text {flex:none; width:86%}
      .leaf.note-leaf .text.sticky-text {width:74%}
      .leaf.note-leaf.right .text {margin-left:auto}   /* left and right in turn, as on a wide screen */
      .leaf.note-leaf .spot-column {width:min(66vw,380px) !important; margin-top:-1vh !important; gap:3vh !important}   /* the pictures beside each sheet, stacked under it on the other side */
      .leaf.note-leaf.left .spot-column {align-self:flex-end}
      .leaf.note-leaf.right .spot-column {align-self:flex-start}
      .flag-heading.flag-right .title-flag {grid-column:1; justify-self:center; margin-right:0; rotate:-6deg; top:0}
      .leaf.note-leaf > .scrap {width:46%}
    }`;
  document.head.append(noteStyle);
}
// Lays one paragraph's sheet: a note of paper resting loose, or a sticky note with tape.
function noteSheet(sheet,text,paper,note,country,i) {
  noteSheetStyle();
  sheet.classList.add('note-leaf',note.side);
  if(note.look) sheet.classList.add('look-'+note.look);
  if(note.sticky) {
    paper.remove();
    text.classList.add('sticky-text',note.sticky);
    text.append(tape());
  } else if(note.look==='grid') text.append(tape());
  else if(note.look==='card') text.append(tape(),tape());
  if(deskSpots[country.name]?.[i]) {
    const column=spotColumn(country,i);
    if(note.tall) column.style.width='min(31vw,460px)', column.style.marginTop='calc(-1 * clamp(34px,6vh,70px) - 26px)';
    if(note.scrap) {                              // the scrap lies under the desk picture, a little to one side
      const under=scrap(note.scrap);
      under.classList.add('under-spot');
      column.prepend(under);
    }
    sheet.append(column);
  } else if(note.scrap) sheet.append(scrap(note.scrap));
  if(note.mark) highlight(text,note.mark);
  return note.sticky?()=>{}:tornEdge(paper.firstChild,4);
}
// Marks a phrase of the text with a highlighter.
function highlight(text,phrase) {
  const walk=document.createTreeWalker(text,NodeFilter.SHOW_TEXT);
  for(let node; node=walk.nextNode();) {
    const at=node.data.indexOf(phrase);
    if(at<0) continue;
    const mark=document.createElement('mark');
    mark.className='marker';
    mark.textContent=phrase;
    node.splitText(at).splitText(phrase.length);
    node.nextSibling.replaceWith(mark);
    return;
  }
}
// Each sticky note is lifted so its top sits over the bottom edge of the note before it,
// and slid sideways so a corner overlaps that note (side by side on a wide page).
// When the sheet before it has a desk picture on the sticky note's side, the note goes under that
// picture instead: the picture covers the tape and the empty top of the note, never its words,
// and the note keeps clear of the words of the sheet before it.
function wordsBox(element) {               // the box around an element's words, without its padding
  const walk=document.createTreeWalker(element,NodeFilter.SHOW_TEXT), range=document.createRange();
  let box=null;
  for(let node; node=walk.nextNode();) {
    if(!node.data.trim()) continue;
    range.selectNodeContents(node);
    for(const r of range.getClientRects()) box=box?{left:Math.min(box.left,r.left),right:Math.max(box.right,r.right),top:Math.min(box.top,r.top),bottom:Math.max(box.bottom,r.bottom)}:{left:r.left,right:r.right,top:r.top,bottom:r.bottom};
  }
  return box||element.getBoundingClientRect();
}
function tuckStickies(copy) {
  const run=()=>{
    for(const leaf of copy.querySelectorAll('.note-leaf')) {
      const note=leaf.querySelector('.sticky-text'), last=leaf.previousElementSibling, before=last?.querySelector('.text');
      if(!note || !before) continue;
      leaf.style.marginTop=''; note.style.marginLeft=note.style.marginRight='';
      const a=before.getBoundingClientRect(), b=note.getBoundingClientRect(), stacked=innerWidth<=760;
      const spots=[...last.querySelectorAll('.spot-column > div')];   // on a phone too: the pictures lie under the sheet, and the sticky note is tucked under them
      let top;
      if(spots.length) {
        const spot=spots[spots.length-1].getBoundingClientRect(), words=wordsBox(before);
        top=spot.bottom-parseFloat(getComputedStyle(note).paddingTop)*.8;
        const across=leaf.matches('.left')?b.right>words.left-6:b.left<words.right+6;
        if(across) top=Math.max(top,words.bottom+10);
      } else top=a.bottom-Math.min(60,a.height*.12);
      leaf.style.marginTop=(parseFloat(getComputedStyle(leaf).marginTop)-(b.top-top))+'px';
      if(stacked || spots.length) continue;
      if(leaf.matches('.left')) note.style.marginLeft=Math.max(0,a.left+50-b.right)+'px';
      else note.style.marginRight=Math.max(0,b.left-(a.right-50))+'px';
    }
  };
  const later=()=>requestAnimationFrame(run);
  later();
  document.fonts.ready.then(later);
  copy.querySelectorAll('img').forEach(img=>img.addEventListener('load',later));
  addEventListener('resize',later);
  return ()=>removeEventListener('resize',later);
}
function spotColumn(country,i) {
  const column=document.createElement('div');
  column.className='spot-column';
  column.style.cssText='flex:0 1 auto;width:min(27vw,400px);min-width:0;display:flex;flex-direction:column;gap:5vh;margin-top:3vh;pointer-events:none';
  for(const {picture,width,at} of deskSpots[country.name]?.[i]||[]) {
    const asset=country.assets[picture], spot=document.createElement('div');
    spot.style.cssText=`width:${width||'100%'};align-self:${at||'auto'};aspect-ratio:${asset.width}/${asset.height}`;
    column.append(spot);
    asset.spot=spot;
  }
  return column;
}
// A line of text with its marks: *words* in italics, ==words== highlighted for good in yellow,
// ==~words== in blue (for a sheet whose paper is itself yellow), ==moss:words== and ==plum:words== in the
// colours of the index tags (Quiet resistance, Allies), ==gen:words== in a highlighter stroke drawn afresh
// on every visit (genInk; Vietnam). A mark may hold *italics*. The ink lies behind the words.
function inline(element,line) {
  line.split(/(==~?[^=]+==|\*[^*]+\*)/).forEach(part=>{
    if(!part) return;
    if(part.startsWith('==')) {
      const mark=document.createElement('mark'), [,ink='',words]=part.match(/^==(~|moss:|plum:|gen:)?([\s\S]*)==$/);
      mark.className={'~':'blue','moss:':'moss','plum:':'plum','gen:':'gen'}[ink]||'yellow';
      if(ink==='gen:') mark.style.backgroundImage=genInk();
      inline(mark,words);
      element.append(mark);
    } else if(part.startsWith('*')) {const em=document.createElement('em'); em.textContent=part.slice(1,-1); element.append(em)}
    else element.append(part);
  });
}
// One stroke of highlighter, drawn afresh: a band with wavering edges and ragged ends, in one of a few
// soft inks, with a second, lighter pass over part of it where the pen went back. As an SVG to lay
// behind the words (stretched over each line the mark runs across).
function genInk() {
  const r=Math.random, inks=['242 196 64','236 150 160','160 196 120','128 186 222','240 164 100','196 160 210'];
  const ink=inks[Math.floor(r()*inks.length)], a=(.48+r()*.16).toFixed(2), n=9;
  const edge=(y0,amp)=>Array.from({length:n+1},(_,i)=>[i*200/n,y0+(r()-.5)*amp]);
  const top=edge(5+r()*3,4), bottom=edge(33-r()*3,4).reverse();
  const end=x=>[[x,(top[0][1]+bottom[0][1])/2+(r()-.5)*6]];
  const pts=[...end(r()*4),...top,...end(200-r()*4),...bottom], d='M'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join(' L')+'Z';
  const pass=8+r()*40, w=60+r()*90, y=10+r()*14;
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 38' preserveAspectRatio='none'><path d='${d}' fill='rgb(${ink} / ${a})'/><path d='M${pass.toFixed(0)} ${y.toFixed(1)} h${w.toFixed(0)}' stroke='rgb(${ink} / .35)' stroke-width='${(6+r()*6).toFixed(1)}' stroke-linecap='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function countryPage(country) {
  // India's full-page p5 sketch has its own typography and global callbacks.
  if(country.name==='India'){
    const page=document.createElement('iframe');
    page.src='countries/india/index.html?v=8';
    page.title='India — journal';
    page.style.cssText='display:block;width:100%;aspect-ratio:1920/10360;border:0;position:relative';
    page.setAttribute('scrolling','no');
    main.append(page);
    const closeBack=backTag();
    return ()=>{page.remove();closeBack()};
  }
  if(country.name==='Afghanistan') afghanPlaces.deal(country.assets);   // four paintings for the four frames
  main.innerHTML='<article><h1></h1><div class="copy"></div></article><div class="desk"></div>';
  main.querySelector('h1').textContent=country.name;
  if(['Vietnam','Iceland'].includes(country.name)) {   // the country's flag, painted as on About (custom/world-map.js), beside its name
    const heading=document.createElement('div'), h1=main.querySelector('h1');
    heading.className='flag-heading'+(country.name==='Vietnam'?' flag-right':'');   // Vietnam's lies on the clean tiles, on the right
    h1.replaceWith(heading);
    heading.append(titleFlag(country.name, country.name==='Iceland'?2:3), h1);
  }
  const copy=main.querySelector('.copy');
  // The text runs down one column, over several sheets of the file: a heading or
  // about a screenful of reading starts the next sheet.
  let leaf, length=0;
  const usa=country.name==='America';
  const lines=usa?america.passages(articles.America):articles[country.name];
  for(const line of lines) {
    const heading=line.startsWith('**');
    const element=document.createElement(heading?'h2':'p');
    if(heading) element.textContent=line.slice(2,-2);
    else inline(element,line);
    const onlyHeadings=leaf && ![...leaf.children].some(el=>el.tagName==='P');
    if(usa || noteSheets[country.name] || !leaf || !onlyHeadings && (heading || length+line.length>1500)) {
      leaf=document.createElement('div');
      leaf.className='leaf';
      copy.append(leaf);
      length=0;
    }
    leaf.append(element);
    length+=line.length;
  }
  for(const note of notes[country.name]||[]) {
    leaf=document.createElement('div');
    leaf.className='leaf note-sheet '+note.side;
    const p=document.createElement('p');
    inline(p,note.text);
    leaf.append(p);
    copy.append(leaf);
  }
  const edges=[...copy.children].map((sheet,i)=>{
    const text=document.createElement('div'), paper=document.createElement('span');
    text.className='text';
    text.append(...sheet.children);
    paper.className='paper';
    paper.append(document.createElement('i'));
    text.prepend(paper);
    sheet.append(text);
    const note=noteSheets[country.name]?.[i];
    if(note) return noteSheet(sheet,text,paper,note,country,i);
    const picture=scraps[country.name][i];
    if(picture==='spots') sheet.append(spotColumn(country,i));
    if(usa) america.margin(sheet,i);
    else if(!picture) sheet.classList.add('wide');            // no decoration: one long sheet across the page
    else if(i===0 && country.name!=='Iceland') sheet.classList.add('bare');   // the opening text sits on the page itself (Iceland's is on paper, like its other sheets)
    const pin=pinned[country.name]?.[i];
    if(picture==='kitchen' || picture==='spots' && i===0) sheet.classList.add('picture-left');   // the photo first, the text beside it
    if(picture && picture!=='spots') sheet.append(scrap(picture));
    if(picture==='stamp') sheet.append(scrap('postmark'));
    if(pin?.stamp || pin?.postmark || pin?.sticky || pin?.tags || pin?.walls) {
      const box=document.createElement('div');
      box.className='pinned '+(pin.tags?'beside-tags':'beside-note');
      if(pin.flag) box.append(loose(piece('flag',afghanPieces.flagCard()),afghanPieces.captions.flag));   // under the notes
      if(pin.stamp) box.append(rubberStamp(pin.stamp));
      if(pin.postmark) box.append(postmark(pin.postmark));
      if(pin.sticky) box.append(loose(stickyNote(pin.sticky),pin.stickyCaption));
      if(pin.swatch) box.append(loose(piece('swatch',afghanPieces.swatch),afghanPieces.captions.swatch));   // countries/afghanistan/pieces.js
      if(pin.walls) box.append(loose(piece('walls',afghanPieces.walls),afghanPieces.captions.walls));
      if(pin.tags) box.append(indexTags(pin.tags));
      sheet.classList.add('has-pinned');
      sheet.prepend(box);                                 // under the sheet's paper where they meet
    }
    if(pin?.picture!=null) [].concat(pin.picture).forEach(n=>{   // where a desk picture lies, beside this sheet (one, or a list)
      const spot=document.createElement('div');
      spot.className='spot for-'+n;                         // for-: which picture, so each has a place of its own
      sheet.append(spot);
      country.assets[n].spot=spot;
    });
    return tornEdge(paper.firstChild,4);
  });
  if(usa) america.markings(copy);
  const closeBack=backTag();
  const closeScorch=country.name==='Afghanistan'?scorched(document.querySelector('.background')):null;   // the large sheet, creased and scorched along its edge: countries/afghanistan/scorched.js
  const closeStamp=usa?americaStamp(main,main.querySelector('.desk')):null;
  const closeTileStamp=country.name==='Vietnam'&&typeof vietnamStamp==='function'?vietnamStamp(main):null;   // the tile stamp beside the newspaper: countries/vietnam/stamp.js
  const closeFlight=usa?americaFlight(main,copy):null;
  const closePainting=usa?notebookIllustration(main,permissionStudio):null;
  const closeLake=country.name==='Iceland'?icelandLake(main,country):null;   // the living lake under its text: countries/iceland/layout.js
  const closeScrap=country.name==='Iceland'?icelandScrapbook(main):null;   // pressed flowers, washi, a stamp: countries/iceland/scrapbook.js
  let closeDesk=()=>{};
  const desk=main.querySelector('.desk');
  if(usa) america.ready().then(()=>{
    if(!desk.isConnected) return;
    closeDesk=collection(desk,{...country,assets:america.bundle(copy)});
  });
  else closeDesk=collection(desk,country);
  const closeFolds=country.name==='Afghanistan'?foldedPapers(main):null;   // every sheet but the large one has been folded: countries/afghanistan/folds.js
  const closeTuck=noteSheets[country.name]?tuckStickies(copy):null;
  return ()=>{closeBack();closeScorch?.();closeFolds?.();closeStamp?.();closeTileStamp?.();closeFlight?.();closePainting?.();closeLake?.();closeScrap?.();closeDesk();closeTuck?.();edges.forEach(close=>close())};
}
tornEdge(document.querySelector('.background'),3);
let cleanup, turn=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const fade=(from,to,duration)=>calm.matches?Promise.resolve():Promise.race([
  main.animate([{opacity:from},{opacity:to}],{duration,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>{}),
  new Promise(done=>setTimeout(done,duration+80))
]);
// Changing page: the open page fades out, the next one fades in.
async function route() {
  const mine=++turn;
  if(main.childElementCount) await fade(1,0,200);
  if(mine!==turn) return;                // another page was asked for meanwhile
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
  main.getAnimations().forEach(a=>a.cancel());
  if(mine>1) fade(0,1,320).then(()=>main.getAnimations().forEach(a=>a.cancel()));
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
route();

// --bar: the width of the scroll bar, for the page behind an opened view (style.css).
const measureBar=()=>{
  if(!document.querySelector('dialog[open]') && document.documentElement.style.overflow!=='hidden') document.documentElement.style.setProperty('--bar',Math.max(0,innerWidth-document.documentElement.getBoundingClientRect().width)+'px');
};
new ResizeObserver(measureBar).observe(document.documentElement);
