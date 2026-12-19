const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
function el(parent,tag,txt,href){
 const node=document.createElement(tag);
 node.textContent=txt||'';
 if(href)node.href=href;
 parent.append(node);
 return node;
}
function link(e){
 const extra=$('#list')?'&from='+encodeURIComponent(location.search.slice(1)):'';
 return 'essay.html?slug='+encodeURIComponent(e.slug)+extra;
}

const I='#EAE6DE',B='#226192',C='#EF8557',D='#102E47';
const COVERS={
 'on-becoming-how-rejection-silence-and':{
  tone:'blue',layout:'top',type:'mix',tilt:'-2.6deg',
  note:'on solitude & depth',
  titleHtml:'<em>On Becoming:</em> How Rejection, Silence, and Solitude Shape the Most Extraordinary People',
  svg:`<g stroke="${I}" stroke-width="1.6" fill="none" opacity=".32"><circle cx="125" cy="242" r="76"/><circle cx="125" cy="242" r="58"/><circle cx="125" cy="242" r="41"/><circle cx="125" cy="242" r="25"/></g><circle cx="125" cy="242" r="11" fill="${C}"/><path d="M125 148v24M125 314v16" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>`
 },
 'i-dont-want-to-disappear-i-just-want-to':{
  tone:'ivory',layout:'bottom',type:'georgia',tilt:'1.9deg',
  note:'when the cup is empty',
  svg:`<path d="M74 96c0 22 4 38 14 48 10 10 30 14 48 10 18-4 28-18 30-38l-92-20Z" fill="none" stroke="${B}" stroke-width="2.4" stroke-linejoin="round"/><path d="M164 114c16-2 22 10 16 20-5 9-16 8-22 3" fill="none" stroke="${B}" stroke-width="2.4" stroke-linecap="round"/><path d="M108 74c-6-16 12-22 4-38M130 78c-4-14 14-24 6-42" fill="none" stroke="${C}" stroke-width="2.2" stroke-linecap="round"/><line x1="60" y1="164" x2="184" y2="164" stroke="${C}" stroke-width="2.2" stroke-linecap="round"/>`
 },
 'would-you-still-choose-it-knowing':{
  tone:'coral',layout:'top',type:'italic',tilt:'-2.1deg',ink:'ivory',
  svg:`<path d="M52 308V192c0-22 18-38 40-38s40 16 40 38v116" fill="none" stroke="${I}" stroke-width="2.4"/><path d="M138 308V192c0-22 18-38 40-38s40 16 40 38v116" fill="none" stroke="${D}" stroke-width="2.2" opacity=".45"/><path d="M142 308V195l34-9v112z" fill="${D}" opacity=".22"/><path d="M74 308c16-24 22-44 18-68" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>`
 },
 'just-because-its-been-normalized-by':{
  tone:'blue',layout:'aside',type:'anton',tilt:'2.4deg',
  svg:`<g stroke="${I}" stroke-width="1.5" fill="none" opacity=".28"><rect x="46" y="196" width="28" height="28"/><rect x="82" y="196" width="28" height="28"/><rect x="118" y="196" width="28" height="28"/><rect x="46" y="232" width="28" height="28"/><rect x="82" y="232" width="28" height="28"/><rect x="118" y="232" width="28" height="28"/><rect x="46" y="268" width="28" height="28"/><rect x="82" y="268" width="28" height="28"/></g><rect x="158" y="246" width="32" height="32" transform="rotate(-19 174 262)" fill="${C}"/><path d="M174 236c8-18 28-24 38-10" fill="none" stroke="${I}" stroke-width="2.2" stroke-linecap="round"/>`
 },
 'your-parents-didnt-fail-to-love-you':{
  tone:'coral',layout:'top',type:'georgia',tilt:'-1.8deg',
  note:'two languages, one roof',
  svg:`<path d="M46 294v-44l44-28 44 28v44" fill="none" stroke="${D}" stroke-width="2.3" stroke-linejoin="round"/><path d="M114 300v-44l44-28 44 28v44" fill="none" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 276c18-10 34-10 52 0" fill="none" stroke="${D}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 5"/>`
 },
 'why-do-we-still-want-life-that-broke-us':{
  tone:'ivory',layout:'bottom',type:'mix',tilt:'1.6deg',
  titleHtml:'Why Do We Still Want the Life That <em>Broke Us</em> Open?',
  svg:`<circle cx="122" cy="108" r="38" fill="none" stroke="${C}" stroke-width="2.2"/><path d="M62 126c10 42 42 56 60 56s50-14 60-56H62Z" fill="${B}" opacity=".14" stroke="${B}" stroke-width="2.3" stroke-linejoin="round"/><path d="M114 126l-10 22 14 14-8 19" fill="none" stroke="${C}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
 },
 'why-we-delete-texts-before-sending':{
  tone:'coral',layout:'top',type:'georgia',tilt:'-2deg',
  note:'"all good."',
  svg:`<rect x="42" y="198" width="160" height="80" rx="2" fill="none" stroke="${D}" stroke-width="2.3"/><path d="M64 226c22-14 40 16 62-4 18-16 32 10 52-4M64 248c26 10 46-12 72 2" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/><line x1="150" y1="238" x2="150" y2="258" stroke="${D}" stroke-width="3"/>`
 },
 'why-im-fine-is-easier-than-im-hurt':{
  tone:'blue',layout:'stamp',type:'georgia',tilt:'2.1deg',
  badge:'I’M FINE',
  svg:`<path d="M124 176l58 20v44c0 34-24 58-58 70-34-12-58-36-58-70v-44l58-20Z" fill="none" stroke="${I}" stroke-width="2.2" opacity=".45"/><path d="M124 194l42 14v32c0 24-18 42-42 52-24-10-42-28-42-52v-32l42-14Z" fill="none" stroke="${C}" stroke-width="2.5"/><path d="M124 220v46" stroke="${C}" stroke-width="2.2" stroke-dasharray="3 5"/>`
 },
 'why-do-i-cry':{
  tone:'ivory',layout:'center',type:'pen',tilt:'-1.5deg',
  svg:`<path d="M122 54c18 24 24 38 24 50a24 24 0 1 1-48 0c0-12 6-26 24-50Z" fill="none" stroke="${B}" stroke-width="2.2"/><ellipse cx="122" cy="264" rx="56" ry="14" fill="none" stroke="${C}" stroke-width="2.2"/><ellipse cx="122" cy="264" rx="32" ry="7" fill="none" stroke="${B}" stroke-width="1.8" opacity=".55"/>`
 },
 'why-are-successful-women-still-seen-as':{
  tone:'coral',layout:'top',type:'anton',tilt:'1.8deg',ink:'ivory',
  svg:`<rect x="74" y="218" width="96" height="68" fill="none" stroke="${D}" stroke-width="2.2" stroke-dasharray="5 4"/><path d="M122 252l-36-54M122 252V178M122 252l36-54M122 252l56-22M122 252l-56-22" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/><circle cx="122" cy="252" r="10" fill="${D}"/>`
 },
 'the-power-of-believing-before-applause':{
  tone:'blue',layout:'bottom',type:'italic',tilt:'-2.3deg',
  svg:`<path d="M124 44L62 154h124L124 44Z" fill="${I}" opacity=".09"/><circle cx="124" cy="128" r="11" fill="${C}"/><path d="M48 168c22-10 48-15 76-15s54 5 76 15M60 182c18-7 40-10 64-10s46 3 64 10" fill="none" stroke="${I}" stroke-width="1.8" opacity=".4" stroke-linecap="round"/>`
 },
 'what-do-we-mean-by-irrespective':{
  tone:'ivory',layout:'split',type:'mix',tilt:'1.5deg',
  titleHtml:'What Do We Mean By <em>“Irrespective”?</em>',
  svg:`<line x1="50" y1="90" x2="196" y2="66" stroke="${B}" stroke-width="2.4"/><line x1="123" y1="48" x2="123" y2="118" stroke="${B}" stroke-width="2.2"/><rect x="52" y="96" width="28" height="20" fill="${B}" opacity=".22"/><rect x="166" y="72" width="28" height="28" fill="${C}"/><line x1="48" y1="274" x2="196" y2="274" stroke="${C}" stroke-width="4" stroke-linecap="round"/>`
 },
 '20-days-of-silence-what-disappearing':{
  tone:'blue',layout:'stamp',type:'georgia',tilt:'-1.7deg',
  badge:'20',
  svg:`<g stroke="${I}" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M52 256v26M62 256v26M72 256v26M82 256v26M46 278l42-18"/><path d="M104 256v26M114 256v26M124 256v26M134 256v26M98 278l42-18"/></g><path d="M154 280c18-16 26-34 52-24" fill="none" stroke="${C}" stroke-width="2.8" stroke-linecap="round"/>`
 },
 'when-female-authority-figures-treat':{
  tone:'ivory',layout:'aside',type:'georgia',tilt:'2.2deg',
  svg:`<line x1="196" y1="40" x2="196" y2="296" stroke="${C}" stroke-width="3"/><circle cx="78" cy="256" r="14" fill="none" stroke="${B}" stroke-width="2.2"/><circle cx="118" cy="256" r="14" fill="${C}" opacity=".85"/><circle cx="158" cy="256" r="14" fill="none" stroke="${B}" stroke-width="2.2"/><line x1="56" y1="284" x2="178" y2="284" stroke="${B}" stroke-width="1.8" opacity=".45"/>`
 },
 'what-is-missing-in-indian-education':{
  tone:'blue',layout:'top',type:'anton',tilt:'-2.4deg',
  svg:`<g stroke="${I}" stroke-width="1.4" opacity=".25"><line x1="42" y1="210" x2="206" y2="210"/><line x1="42" y1="234" x2="206" y2="234"/><line x1="42" y1="258" x2="206" y2="258"/><line x1="42" y1="282" x2="206" y2="282"/></g><path d="M134 246l56-24-22 44-12-16-22-4Z" fill="${C}"/><path d="M56 268c26 8 44-26 68-14" fill="none" stroke="${I}" stroke-width="2" stroke-dasharray="4 4"/>`
 },
 'why-do-i-feel-guilty-for-doing-nothing':{
  tone:'ivory',layout:'bottom',type:'georgia',tilt:'1.7deg',
  note:'rest is not a debt',
  svg:`<circle cx="124" cy="108" r="44" fill="none" stroke="${B}" stroke-width="2.3"/><path d="M124 64v10M168 108h-10M124 152v-10M80 108h10" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/><path d="M62 158c28 16 96 16 124 0" fill="none" stroke="${B}" stroke-width="2.2" stroke-linecap="round"/>`
 },
 'am-i-annoying':{
  tone:'coral',layout:'center',type:'pen',tilt:'-2.2deg',
  svg:`<path d="M66 96c24-26 88-24 108 4 20 28-14 64-52 54-36-10-44-48-12-62 32-14 68 12 52 44" fill="none" stroke="${I}" stroke-width="2.2" opacity=".75" stroke-linecap="round"/><circle cx="124" cy="246" r="6" fill="${D}"/><circle cx="124" cy="246" r="22" fill="none" stroke="${D}" stroke-width="1.6" stroke-dasharray="3 4"/>`
 },
 'why-do-i-push-people-away-even-when-i':{
  tone:'blue',layout:'top',type:'georgia',tilt:'2deg',
  svg:`<path d="M84 226c-20 0-30 16-30 32s10 32 30 32" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/><path d="M164 226c20 0 30 16 30 32s-10 32-30 32" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/><path d="M84 258c24-12 56 12 80 0" fill="none" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>`
 },
 'why-do-i-feel-like-im-not-good-enough':{
  tone:'ivory',layout:'aside',type:'italic',tilt:'-1.6deg',
  svg:`<g stroke="${B}" stroke-width="2.2" stroke-linecap="round"><line x1="76" y1="286" x2="176" y2="286"/><line x1="88" y1="262" x2="164" y2="262"/><line x1="100" y1="238" x2="152" y2="238"/><line x1="112" y1="214" x2="140" y2="214"/></g><line x1="112" y1="186" x2="140" y2="186" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`
 },
 'why-your-bed-becomes-thinking-zone-at':{
  tone:'blue',layout:'bottom',type:'mix',tilt:'2.3deg',
  note:'2:00 am',
  titleHtml:'Why Do I <em>Overthink</em> at Night Before Sleeping?',
  svg:`<path d="M164 62a24 24 0 1 0 24 38 20 20 0 1 1-24-38Z" fill="${C}"/><rect x="52" y="138" width="140" height="34" rx="10" fill="none" stroke="${I}" stroke-width="2.2"/><path d="M96 126c-8-18 14-24 6-40M124 122c10-20-12-28 0-46" fill="none" stroke="${I}" stroke-width="1.8" opacity=".6" stroke-linecap="round"/>`
 },
 'who-is-real-you':{
  tone:'coral',layout:'center',type:'anton',tilt:'-1.9deg',ink:'ivory',
  svg:`<ellipse cx="106" cy="248" rx="28" ry="36" fill="none" stroke="${D}" stroke-width="2.2"/><ellipse cx="124" cy="248" rx="28" ry="36" fill="none" stroke="${I}" stroke-width="2.4"/><ellipse cx="142" cy="248" rx="28" ry="36" fill="none" stroke="${D}" stroke-width="2.2" opacity=".5"/><circle cx="124" cy="248" r="8" fill="${I}"/>`
 },
 'i-plan-my-life-at-night-and-ruin-it-in':{
  tone:'ivory',layout:'top',type:'anton',tilt:'1.7deg',
  svg:`<rect x="48" y="204" width="66" height="86" fill="none" stroke="${B}" stroke-width="2"/><path d="M60 226h42M60 246h42M60 266h28" stroke="${B}" stroke-width="2" stroke-linecap="round"/><path d="M138 228c16-14 38 8 24 26-14 18 18 32 34 12" fill="none" stroke="${C}" stroke-width="2.6" stroke-linecap="round"/>`
 },
 'the-fear-of-disappointing-everyone':{
  tone:'blue',layout:'bottom',type:'georgia',tilt:'-2.1deg',
  svg:`<path d="M52 162c44-16 100-16 144 0" fill="none" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/><rect x="94" y="122" width="56" height="22" fill="none" stroke="${I}" stroke-width="2"/><rect x="102" y="96" width="40" height="20" fill="none" stroke="${I}" stroke-width="2"/><circle cx="164" cy="116" r="13" fill="${C}"/>`
 },
 'being-good-girl-is-exhausting':{
  tone:'coral',layout:'top',type:'mix',tilt:'2deg',
  note:'unlearning perfection',
  titleHtml:'Why Being a <span class="pen-hi">People Pleaser</span> Is Emotionally Exhausting',
  svg:`<circle cx="124" cy="232" r="30" fill="none" stroke="${D}" stroke-width="2.3"/><circle cx="124" cy="232" r="14" fill="${I}"/><path d="M110 260l-14 42M138 260c14 18 4 36 32 40" fill="none" stroke="${D}" stroke-width="2.3" stroke-linecap="round"/>`
 }
};

function titleSizeClass(title){
 const len=title.length;
 if(len>88)return 'title-xl';
 if(len>52)return 'title-long';
 return '';
}

function buildCover(e,fallbackTilt){
 const cfg=COVERS[e.slug]||{tone:'ivory',layout:'top',type:'georgia',tilt:fallbackTilt||'0deg',svg:''};
 const slot=document.createElement('div');
 slot.className='cover-slot';

 const a=document.createElement('a');
 a.href=link(e);
 a.className=`cover cover--${cfg.tone}${cfg.ink?' ink-'+cfg.ink:''}`;
 a.style.setProperty('--tilt',cfg.tilt||fallbackTilt||'0deg');

 const face=document.createElement('div');
 face.className='cover-face';

 const grain=document.createElement('div');
 grain.className='cover-grain';
 grain.setAttribute('aria-hidden','true');

 const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
 art.setAttribute('class','cover-art');
 art.setAttribute('viewBox','0 0 240 336');
 art.setAttribute('aria-hidden','true');
 art.innerHTML=cfg.svg||'';

 const content=document.createElement('div');
 content.className=`cover-content layout-${cfg.layout}`;

 const kicker=el(content,'span',`№ ${e.issueNumber} · ${e.category}`);
 kicker.className='cover-kicker';

 if(cfg.badge){
  const badge=el(content,'span',cfg.badge);
  badge.className='cover-badge';
 }

 const h=document.createElement('h3');
 h.className=`cover-title type-${cfg.type} ${titleSizeClass(e.title)}`.trim();
 if(cfg.titleHtml)h.innerHTML=cfg.titleHtml;
 else h.textContent=e.title;
 content.append(h);

 if(cfg.note){
  const note=el(content,'span',cfg.note);
  note.className='cover-note';
 }

 const foot=document.createElement('div');
 foot.className='cover-foot';
 el(foot,'span','Kesh.');
 el(foot,'span',`${e.readingTimeMinutes} min`);
 content.append(foot);

 face.append(art,grain,content);
 a.append(face);
 slot.append(a);
 return slot;
}

const ARCHIVE_TILTS=['-1.4deg','1.2deg','-1.1deg','1.5deg','-1.3deg','1.1deg'];
function covers(container,items){
 container.replaceChildren();
 items.forEach((e,i)=>container.append(buildCover(e,ARCHIVE_TILTS[i%ARCHIVE_TILTS.length])));
}

if($('#picks')){
 $('nav a').setAttribute('aria-current','page');
 covers($('#picks'),essays.filter(e=>e.featuredRank).sort((a,b)=>a.featuredRank-b.featuredRank).slice(0,5));
}
const navHeader=$('header');
let smooth;
const isHome=Boolean($('#picks'));
const normPath=p=>p.replace(/\/index\.html$/,'/');
const syncNavShadow=()=>navHeader?.classList.toggle('is-scrolled',(smooth?smooth.scroll:scrollY)>8);
addEventListener('scroll',syncNavShadow,{passive:true});
syncNavShadow();

let pendingSection='';
if(location.protocol!=='file:'){
 pendingSection=location.hash;
 try{pendingSection=pendingSection||sessionStorage.getItem('kesh_scroll_target')||'';sessionStorage.removeItem('kesh_scroll_target')}catch{}
 if(isHome&&(location.pathname.endsWith('/index.html')||location.hash)){
  history.replaceState(null,'',normPath(location.pathname)+location.search);
 }
}

function scrollToTarget(target){
 if(target===0||target==='#top'){
  if(smooth)smooth.scrollTo(0);
  else window.scrollTo({top:0,behavior:'auto'});
  return;
 }
 const node=typeof target==='string'?document.querySelector(target):target;
 if(!node)return;
 const offset=-(navHeader?.offsetHeight||78);
 if(smooth)smooth.scrollTo(node,{offset});
 else window.scrollTo({top:node.getBoundingClientRect().top+scrollY+offset,behavior:'auto'});
}

const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches && window.gsap && window.ScrollTrigger;
if(motion){
 gsap.registerPlugin(ScrollTrigger);
 if(window.Lenis){
  smooth=new Lenis({lerp:.11});
  smooth.on('scroll',()=>{ScrollTrigger.update();syncNavShadow()});
  gsap.ticker.add(time=>smooth.raf(time*1000));
 }
}
let cleanup;
function animateCovers(){
 if(!motion)return;
 cleanup?.revert();
 cleanup=gsap.context(()=>{
  const slots=gsap.utils.toArray('.cover-slot');
  if(!slots.length)return;
  ScrollTrigger.batch(slots,{
   start:'top 94%',
   once:true,
   onEnter:batch=>gsap.from(batch,{
    y:34,
    opacity:0,
    rotation:i=>i%2===0?-2.4:2.4,
    duration:.72,
    stagger:.09,
    ease:'power3.out',
    clearProps:'transform,opacity'
   })
  });
 });
 ScrollTrigger.refresh();
}
if($('#list')){
 $('nav a[href="archive.html"]').setAttribute('aria-current','page');
 const q=$('#q'),topic=$('#topic');
 for(const c of new Set(essays.map(e=>e.category)))el(topic,'option',c);
 q.value=params.get('q')||'';
 topic.value=params.get('topic')||'';
 if(topic.selectedIndex<0)topic.selectedIndex=0;
 function render(page){
  const term=q.value.trim().toLowerCase();
  const matches=essays.filter(e=>(!topic.value||topic.value===e.category)&&[e.title,e.description,e.category,...e.keywords,...e.blocks.map(b=>b.text||b.items?.join(' '))].join(' ').toLowerCase().includes(term));
  const pages=Math.ceil(matches.length/6);
  page=Math.max(1,Math.min(pages,parseInt(page)||1));
  const state=new URLSearchParams();
  if(q.value)state.set('q',q.value);
  if(topic.value)state.set('topic',topic.value);
  if(page>1)state.set('page',page);
  if(location.protocol!=='file:')history.replaceState(null,'','archive.html'+(state.size?'?'+state:''));
  $('#count').textContent=pages?matches.length+(matches.length===1?' essay · Page ':' essays · Page ')+page+' of '+pages:'No essays found. Try another phrase or reset the filters.';
  covers($('#list'),matches.slice((page-1)*6,page*6));
  for(const a of document.querySelectorAll('#list a'))a.href=a.href.split('&from=')[0]+'&from='+encodeURIComponent(state.toString());
  $('#pages').replaceChildren();
  for(let i=1;i<=pages;i++){
   state.set('page',i);
   const a=el($('#pages'),'a',i,'archive.html?'+state+'#results');
   a.ariaLabel='Page '+i;
   if(i===page)a.setAttribute('aria-current','page');
  }
  animateCovers();
 }
 q.oninput=topic.onchange=()=>render(1);
 $('#clear').onclick=()=>{q.value=topic.value='';render(1);q.focus()};
 render(params.get('page'));
}
if($('article')){
 const e=essays.find(a=>a.slug===params.get('slug'))||essays[0],idx=essays.indexOf(e);
 document.title=e.title+' | Her Thoughts by Kesh';
 if(params.has('from')){
  $('#return').href='archive.html?'+new URLSearchParams(params.get('from'))+'#results';
  $('#return').textContent='← Back to results';
 }
 $('h1').textContent=e.title;
 $('#meta').textContent=[e.category,e.displayDate,e.readingTimeMinutes+' min read'].join(' / ');
 for(const b of e.blocks){
  if(b.type==='list'){
   const list=el($('article'),b.ordered?'ol':'ul');
   b.items.forEach(line=>el(list,'li',line));
  }else el($('article'),({heading:'h3',paragraph:'p',quote:'blockquote',divider:'hr'})[b.type],b.text);
 }
 el($('article'),'a','Read on Blogger ↗',e.bloggerUrl);
 el($('#neighbors'),'a','← Previous essay',link(essays[(idx+1)%essays.length]));
 el($('#neighbors'),'a','Next essay →',link(essays[(idx+essays.length-1)%essays.length]));
 covers($('#related'),essays.filter(a=>a!==e).sort((a,b)=>Number(b.category===e.category)-Number(a.category===e.category)).slice(0,3));
 const progress=()=>$('#progress').style.transform='scaleX('+Math.min(1,Math.max(0,-$('article').getBoundingClientRect().top/Math.max(1,$('article').offsetHeight-innerHeight)))+')';
 addEventListener('scroll',progress,{passive:true});progress();
}
if(!$('#list'))animateCovers();
if(motion){
 gsap.from('.hero h1 span,.shelf h1,#opening h1',{y:36,opacity:0,stagger:.12,duration:.75,ease:'power3.out'});
 document.querySelectorAll('.hero svg path,aside svg path').forEach(p=>{
  const n=p.getTotalLength();
  gsap.fromTo(p,{strokeDasharray:n,strokeDashoffset:n},{strokeDashoffset:0,duration:1,delay:.4});
 });
 if($('.sun'))gsap.to('.sun',{rotation:100,y:-38,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 document.querySelectorAll('h2,.bio>*,.social,.cta,article>*,#neighbors,#pages').forEach(node=>{
  gsap.from(node,{y:24,opacity:0,duration:.65,ease:'power3.out',scrollTrigger:{trigger:node,start:'top 97%',once:true}});
 });
 document.querySelectorAll('h2 i').forEach(node=>gsap.from(node,{color:getComputedStyle(node.parentNode).color,scrollTrigger:{trigger:node.parentNode,start:'top 90%',end:'top 55%',scrub:true}}));
 document.fonts.ready.then(()=>{
  ScrollTrigger.refresh();
  if(isHome&&pendingSection){
   requestAnimationFrame(()=>scrollToTarget(pendingSection));
  }
 });
}else if(isHome&&pendingSection){
 requestAnimationFrame(()=>scrollToTarget(pendingSection));
}
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a');
 if(!a||ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
 const rawHref=a.getAttribute('href')||'';
 if(!rawHref||rawHref.startsWith('mailto:')||rawHref.startsWith('tel:')||a.origin!==location.origin)return;
 const sameDoc=normPath(a.pathname)===normPath(location.pathname)&&a.search===location.search;
 if(sameDoc){
  if(a.hash||isHome){
   ev.preventDefault();
   scrollToTarget(a.hash&&a.hash!=='#top'?a.hash:0);
   if(location.protocol!=='file:'&&location.hash){
    history.replaceState(null,'',normPath(location.pathname)+location.search);
   }
  }
  return;
 }
 const cleanTarget=normPath(a.pathname)+a.search;
 if(location.protocol!=='file:'&&a.hash&&normPath(a.pathname).endsWith('/')){
  try{sessionStorage.setItem('kesh_scroll_target',a.hash)}catch{}
 }
 const dest=location.protocol==='file:'?a.href:(normPath(a.pathname).endsWith('/')&&a.hash?cleanTarget:a.href);
 if(motion){
  ev.preventDefault();
  const wipe=el(document.body,'div');
  wipe.style.cssText='position:fixed;inset:0;background:var(--c);z-index:20;pointer-events:none';
  gsap.from(wipe,{yPercent:100,duration:.32,ease:'power3.inOut',onComplete(){location.assign(dest);setTimeout(()=>wipe.remove(),500)}});
  addEventListener('pageshow',()=>wipe.remove(),{once:true});
 }else if(dest!==a.href){
  ev.preventDefault();
  location.assign(dest);
 }
});
