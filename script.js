{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=$('toast');
const say=m=>{toast.textContent=m;toast.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('on'),1800)};

/* temple columns (the middle bay is left open for the portrait) */
$('cols').innerHTML=[52,132,376,456].map((x,d)=>`<g class="col" style="--d:${d}"><rect x="${x}" y="182" width="12" height="8"/><rect x="${x-12}" y="174" width="36" height="9"/><rect x="${x-5}" y="190" width="22" height="200"/><g fill="var(--jas)" opacity=".28"><rect x="${x-1}" y="192" width="2" height="196"/><rect x="${x+5}" y="192" width="2" height="196"/><rect x="${x+11}" y="192" width="2" height="196"/></g></g>`).join('');

/* skills */
const colSvg={
 doric:'<svg viewBox="0 0 54 80" fill="currentColor"><rect x="4" y="2" width="46" height="6"/><rect x="9" y="9" width="36" height="5"/><rect x="13" y="14" width="28" height="56"/><rect x="6" y="70" width="42" height="8"/></svg>',
 ionic:'<svg viewBox="0 0 54 80" fill="currentColor"><rect x="6" y="2" width="42" height="5"/><circle cx="9" cy="12" r="5"/><circle cx="45" cy="12" r="5"/><rect x="9" y="8" width="36" height="7"/><rect x="14" y="15" width="26" height="55"/><rect x="6" y="70" width="42" height="8"/></svg>',
 cor:'<svg viewBox="0 0 54 80" fill="currentColor"><rect x="4" y="2" width="46" height="4"/><path d="M8 6q8 4 6 14h26q-2-10 6-14q-8 0-12 6-3-6-7-6-4 0-7 6-4-6-12-6z"/><rect x="14" y="20" width="26" height="50"/><rect x="6" y="70" width="42" height="8"/></svg>'
};
const orders=[
 {c:'doric',t:'Doric · Foundations',d:'The structure everything stands on.',s:[['HTML5 semantics','Markup'],['CSS Grid & Flexbox','Layout'],['Responsive design','Mobile'],['Keyboard & screen-reader support','Accessibility']]},
 {c:'ionic',t:'Ionic · Interfaces',d:'What people see and touch.',s:[['UI design','Visual'],['CSS animations & transitions','Motion'],['Typography & colour','Style'],['DOM events','Interaction']]},
 {c:'cor',t:'Corinthian · Logic',d:'The engine beneath the ornament.',s:[['JavaScript (ES6+)','Language'],['Expression parsing','Algorithms'],['localStorage','Persistence'],['Git & GitHub Pages','Deployment']]}
];
$('orderList').innerHTML=orders.map((o,i)=>`<div class="order rise" style="--s:${i}">${colSvg[o.c]}<h3>${o.t}</h3><p>${o.d}</p><ul>${o.s.map(([a,b])=>`<li>${a}<small>${b}</small></li>`).join('')}</ul></div>`).join('');

/* name chisel */
const nm=$('name');let n=0;
/* each word is wrapped so a line can only break between words, never inside "Jr." */
nm.setAttribute('aria-label',nm.textContent);
nm.innerHTML=nm.textContent.trim().split(/\s+/).map(w=>`<span class="word" aria-hidden="true">${[...w].map(ch=>`<span class="ch" style="--i:${n++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');

/* reveals */
/* .reveal boxes start clipped to zero width, so the browser can never "see" them.
   We watch their parent instead, which has a real size, and open them when it scrolls into view. */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){(e.target.revealKids||[e.target]).forEach(el=>el.classList.add('in'));io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.rise').forEach(el=>io.observe(el));
document.querySelectorAll('.reveal').forEach(el=>{const p=el.parentElement;(p.revealKids=p.revealKids||[]).push(el);io.observe(p)});

/* hero light */
const hero=$('atrium');
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');hero.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%')});

/* nav + progress column */
const nav=$('nav'),fill=$('fill');
const links=[...document.querySelectorAll('nav.top .links a')];
const halls=links.map(a=>document.querySelector(a.getAttribute('href')));
const onScroll=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  nav.classList.toggle('solid',y>innerHeight*.6);
  fill.style.height=(h>0?y/h*100:0)+'%';
  let cur=-1;halls.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=i});
  links.forEach((a,i)=>a.classList.toggle('on',i===cur))};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* marble doors */
const doors=$('doors'),dw=$('doorword');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();
  if(reduce){t.scrollIntoView();return}
  if(doors.classList.contains('shut'))return; /* ignore clicks while the doors are already moving */
  dw.textContent=a.textContent.trim();
  doors.classList.add('shut');
  setTimeout(()=>{document.documentElement.style.scrollBehavior='auto';t.scrollIntoView();document.documentElement.style.scrollBehavior='';
    t.querySelectorAll('.rise,.reveal').forEach(el=>el.classList.add('in'));
    setTimeout(()=>doors.classList.remove('shut'),380)},620);
}));

/* contact copy */
document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',async()=>{
  const v=$(b.dataset.c).textContent;
  try{await navigator.clipboard.writeText(v);say('Copied: '+v)}catch(err){say('Copy blocked — select the text instead')}}));

/* dark / light theme toggle */
const root=document.documentElement,themeBtn=$('themeBtn');
const sysDark=matchMedia('(prefers-color-scheme: dark)');
let savedTheme=null;try{savedTheme=localStorage.getItem('theme')}catch(e){}
const setTheme=(t,save)=>{
  root.dataset.theme=t;
  themeBtn.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme');
  themeBtn.title=themeBtn.getAttribute('aria-label');
  if(save){savedTheme=t;try{localStorage.setItem('theme',t)}catch(e){}}
};
setTheme(savedTheme==='dark'||savedTheme==='light'?savedTheme:(sysDark.matches?'dark':'light'),false);
themeBtn.addEventListener('click',()=>{
  const t=root.dataset.theme==='dark'?'light':'dark';
  setTheme(t,true);
  themeBtn.classList.remove('spin');void themeBtn.offsetWidth;themeBtn.classList.add('spin');
  say(t==='dark'?'Dark theme':'Light theme');
});
/* follow the device setting until the visitor picks a theme themselves */
sysDark.addEventListener('change',e=>{if(!savedTheme)setTheme(e.matches?'dark':'light',false)});
}
