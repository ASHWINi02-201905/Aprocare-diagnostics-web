document.addEventListener('DOMContentLoaded',()=>{
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
 const obs=()=>document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));obs();setTimeout(obs,400);
 if(rm)return;
 if(window.gsap)gsap.from('.hero h1,.hero .lead,.hero-btns,.hero-visual',{y:40,opacity:0,duration:1,stagger:.18,delay:.5,ease:'power3.out',clearProps:'transform,opacity'});
 const hv=document.querySelector('.hero-visual');if(hv)document.addEventListener('mousemove',e=>{const x=(e.clientX/innerWidth-.5)*12,y=(e.clientY/innerHeight-.5)*12;hv.style.transform=`perspective(900px) rotateY(${x}deg) rotateX(${-y}deg)`});
 const cv=document.getElementById('particles');if(cv){const c=cv.getContext('2d');let P=[];const fit=()=>{cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;P=Array.from({length:42},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*2.2+.6,v:Math.random()*.4+.15,g:Math.random()>.5}))};fit();addEventListener('resize',fit);
  (function f(){c.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.y-=p.v;if(p.y<0)p.y=cv.height;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fillStyle=p.g?'rgba(214,173,105,.6)':'rgba(19,137,108,.5)';c.fill()});requestAnimationFrame(f)})()}
});
