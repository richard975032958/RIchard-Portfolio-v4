const loader=document.getElementById('loader'),progress=document.getElementById('progress'),percent=document.getElementById('percent'),loadText=document.getElementById('loadText');
let value=0;const phrases=['SADDLING UP','RIDING INTO TOWN','WELCOME, PARTNER'];const tips=['"A good record keeper is worth more than gold."','"Every payslip tells a story of trust."','"Honest work. Honest records."','"People first. Process always."'];
const tipEl=document.getElementById('ldTip');let tipI=0;setInterval(()=>{tipI=(tipI+1)%tips.length;if(tipEl)tipEl.textContent=tips[tipI]},1600);
const timer=setInterval(()=>{value=Math.min(100,value+(Math.random()<.5?1:2));progress.style.width=value+'%';percent.textContent=String(value).padStart(2,'0')+'%';if(value>35)loadText.textContent=phrases[1];if(value>72)loadText.textContent=phrases[2];if(value>=100){clearInterval(timer);setTimeout(()=>loader.classList.add('done'),700)}},95);
window.addEventListener('load',()=>{setTimeout(()=>loader.classList.add('done'),6500)});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const menu=document.getElementById('menuBtn'),links=document.querySelector('.nav-links');
menu.addEventListener('click',()=>links.classList.toggle('open'));
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')));
const glow=document.getElementById('cursorGlow');
window.addEventListener('pointermove',e=>{if(window.innerWidth>800){glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'}});
document.querySelectorAll('.skill-card').forEach(card=>{card.addEventListener('pointermove',e=>{if(window.innerWidth<800)return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-3px)`});card.addEventListener('pointerleave',()=>card.style.transform='')});

/* ===== CINEMATIC EFFECTS ===== */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

// scroll progress bar
const sb=document.createElement('div');sb.className='scroll-bar';document.body.appendChild(sb);

// animated skill bars
const barObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=e.target.querySelector('i');i.style.width=i.dataset.level+'%';barObs.unobserve(e.target)}}),{threshold:.4});
document.querySelectorAll('.bar').forEach(b=>barObs.observe(b));

// section line transition
const secObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.15});
document.querySelectorAll('.section').forEach(s=>secObs.observe(s));

// scroll parallax + progress
const par=[...document.querySelectorAll('[data-parallax]')];
let ticking=false,mx=0,my=0;
function frame(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  sb.style.width=(max>0?y/max*100:0)+'%';
  if(!reduce)par.forEach(el=>{const s=parseFloat(el.dataset.parallax);el.style.translate=`${mx*-30*s}px ${y*s*-0.5+my*-30*s}px`});
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
frame();

// mouse perspective on hero + floating cards (desktop); gentle scroll tilt on touch
const hero=document.querySelector('.hero'),copy=document.querySelector('.hero-copy'),fcs=[...document.querySelectorAll('.float-card')];
if(hero&&!reduce&&fine){
  hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;
    copy.style.transform=`rotateY(${mx*5}deg) rotateX(${-my*4}deg)`;
    fcs.forEach(c=>{const d=+c.dataset.depth;c.style.transform=`translate3d(${mx*-d}px,${my*-d}px,${d}px) rotateY(${mx*18}deg) rotateX(${-my*18}deg)`});
    frame();
  });
  hero.addEventListener('pointerleave',()=>{mx=my=0;copy.style.transform='';fcs.forEach(c=>c.style.transform='');frame()});
}
// device tilt on phones (where permitted without prompt)
if(!fine&&!reduce&&window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission!=='function'){
  addEventListener('deviceorientation',e=>{if(e.gamma==null)return;mx=Math.max(-.5,Math.min(.5,e.gamma/60));my=Math.max(-.5,Math.min(.5,(e.beta-45)/90));frame()},{passive:true});
}

// 3D tilt on skill cards also works with touch press
document.querySelectorAll('.skill-card').forEach(card=>{
  card.addEventListener('touchstart',()=>card.style.transform='perspective(700px) rotateX(4deg) scale(.98)',{passive:true});
  card.addEventListener('touchend',()=>card.style.transform='',{passive:true});
});

// smooth eased anchor scrolling
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const t=document.querySelector(a.getAttribute('href'));if(!t||reduce)return;e.preventDefault();
  const start=scrollY,end=t.getBoundingClientRect().top+start-(a.getAttribute('href')==='#home'?0:60),d=1100,t0=performance.now();
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  document.documentElement.style.scrollBehavior='auto';
  (function step(n){const p=Math.min(1,(n-t0)/d);scrollTo(0,start+(end-start)*ease(p));if(p<1)requestAnimationFrame(step);else document.documentElement.style.scrollBehavior=''})(t0);
}));

/* ===== DARK / LIGHT MODE ===== */
(function(){
  const root=document.documentElement,btn=document.getElementById('themeBtn');
  if(!btn)return;
  const sync=()=>{const light=root.getAttribute('data-theme')==='light';btn.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode')};
  sync();
  btn.addEventListener('click',()=>{
    const light=root.getAttribute('data-theme')==='light';
    if(light)root.removeAttribute('data-theme');else root.setAttribute('data-theme','light');
    try{localStorage.setItem('theme',light?'dark':'light')}catch(e){}
    sync();
  });
})();

/* ===== PORTRAIT 3D TILT ===== */
(function(){
  const fig=document.getElementById('portrait');if(!fig)return;
  const fr=fig.querySelector('.portrait-frame');
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    fig.addEventListener('pointermove',e=>{const r=fr.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;fr.style.transform=`rotateY(${x*14}deg) rotateX(${-y*14}deg)`});
    fig.addEventListener('pointerleave',()=>fr.style.transform='');
  }
})();
