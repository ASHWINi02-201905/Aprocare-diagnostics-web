/* Carousel for sections with many items.
   Adapted from the "paint carousel" animation: one progress value (pos) drives
   position, size, rise, blur and background colour. 1400 ms eased move,
   2 s autoplay, arrows, dots, drag / flick, keyboard, reduced-motion support. */
(function(){
'use strict';
var PAL=['#0F7A62','#0B6E8E','#7A5A2B','#4B5FA8'];
var STOPS=[[-.34,0],[-.2,16],[-.08,30],[0,42],[.21,58],[.53,76],[.76,90],[.82,100]];
var DUR=1400,REST=2000,FIRST=3000,SIDE=.596774,BLUR=4.5,RISE=22,PADT=34;
var WORDS={'services-grid':'SERVICES','tests-grid':'TESTS','packs-grid':'PACKAGES'};
var rm=window.matchMedia('(prefers-reduced-motion:reduce)');

/* cubic-bezier(0.51,0,0,0.98) and its inverse (bisection, 24 steps) */
var bez=(function(x1,y1,x2,y2){
 var cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
 var X=function(t){return((ax*t+bx)*t+cx)*t},Y=function(t){return((ay*t+by)*t+cy)*t};
 var solve=function(x){var lo=0,hi=1;for(var i=0;i<24;i++){var m=(lo+hi)/2;X(m)<x?lo=m:hi=m}return(lo+hi)/2};
 var ease=function(x){return x<=0?0:x>=1?1:Y(solve(x))};
 var inv=function(y){var lo=0,hi=1;for(var i=0;i<24;i++){var m=(lo+hi)/2;ease(m)<y?lo=m:hi=m}return(lo+hi)/2};
 return{ease:ease,inv:inv};
})(0.51,0,0,0.98);

var hex=function(c){return[1,3,5].map(function(i){return parseInt(c.substr(i,2),16)})};
var mixc=function(a,b,t){return a.map(function(v,i){return v+(b[i]-v)*t})};
var tone=function(c,t){return t<0?c.map(function(v){return v*(1+t)}):mixc(c,[255,255,255],t)};
var rgb=function(c){return'rgb('+c.map(Math.round).join(',')+')'};
var mod=function(a,b){return((a%b)+b)%b};

function Carousel(track,word){
 var cv=document.createElement('div');cv.className='cv';
 track.parentNode.insertBefore(cv,track);
 var wordEl=document.createElement('div');wordEl.className='cv-word';wordEl.setAttribute('aria-hidden','true');wordEl.textContent=word;
 cv.appendChild(wordEl);cv.appendChild(track);
 track.classList.add('cv-track');track.tabIndex=0;
 track.setAttribute('role','group');track.setAttribute('aria-roledescription','carousel');
 track.setAttribute('aria-label',word.charAt(0)+word.slice(1).toLowerCase());
 var ctrl=document.createElement('div');ctrl.className='cv-ctrl';
 ctrl.innerHTML='<button type="button" class="cv-arrow" data-d="-1" aria-label="Previous"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M15 8H1.6M7 2.4 1.4 8 7 13.6"/></svg></button><div class="cv-dots"></div><button type="button" class="cv-arrow" data-d="1" aria-label="Next"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M1 8h13.4M9 2.4 14.6 8 9 13.6"/></svg></button>';
 var live=document.createElement('p');live.className='cv-sr';live.setAttribute('aria-live','polite');
 cv.appendChild(ctrl);cv.appendChild(live);
 var dotsEl=ctrl.querySelector('.cv-dots');

 var cards=[],n=0,on=false,pos=0,anim=null,raf=0,queued=0,timer=0,suppress=false;
 var step=300,cardW=340,hover=false,inView=true,pd=null,lastAct=-1;
 var modal=document.getElementById('modal');

 function wrap(v){return v-n*Math.round(v/n)}

 function render(){
  if(!on)return;
  var fe=Math.min(2.2,n/2-.05),fs=fe-.7,j,c,o,a,t,op,s;
  for(j=0;j<n;j++){
   c=cards[j];o=wrap(j-pos);a=Math.abs(o);t=Math.min(1,a);
   op=a<=fs?1:a>=fe?0:1-(a-fs)/(fe-fs);
   if(op<=0){if(c._v!==0){c.style.visibility='hidden';c._v=0}continue}
   if(c._v!==1){c.style.visibility='visible';c._v=1}
   s=1+(SIDE-1)*t;
   c.style.transform='translate3d('+(o*step).toFixed(2)+'px,'+(-RISE*t).toFixed(2)+'px,0) scale('+s.toFixed(4)+')';
   c.style.opacity=op.toFixed(3);
   c.style.filter=t>.015?'blur('+(BLUR*t).toFixed(2)+'px)':'none';
   c.style.zIndex=String(100-Math.round(a*10));
  }
  var f=Math.floor(pos),fr=pos-f;
  var col=mixc(hex(PAL[mod(f,n)%4]),hex(PAL[mod(f+1,n)%4]),fr);
  cv.style.background='linear-gradient(180deg,'+STOPS.map(function(p){return rgb(tone(col,p[0]))+' '+p[1]+'%'}).join(',')+')';
  var act=mod(Math.round(pos),n);
  if(act!==lastAct){lastAct=act;var ds=dotsEl.children;for(var i=0;i<ds.length;i++){ds[i].classList.toggle('on',i===act);ds[i].setAttribute('aria-current',i===act?'true':'false')}}
 }

 function layout(){
  if(!on)return;
  var W=track.clientWidth;if(!W)return;
  cardW=Math.round(Math.min(360,W*(W<560?.78:.8)));
  step=W<560?cardW*.72:cardW*.8+24;
  var h=0;
  cards.forEach(function(c){c.style.width=cardW+'px';c.style.marginLeft=(-cardW/2)+'px';c.style.minHeight=''});
  cards.forEach(function(c){h=Math.max(h,c.offsetHeight)});
  cards.forEach(function(c){c.style.minHeight=h+'px'});
  track.style.height=(h+PADT+14)+'px';
  wordEl.style.fontSize=Math.min(190,(cv.clientWidth*.92)/(word.length*.68))+'px';
  render();
 }
 var lt=0;function relayout(){cancelAnimationFrame(lt);lt=requestAnimationFrame(layout)}

 /* ---- motion ---- */
 function frame(now){
  if(!anim)return;
  var x=Math.min(1,Math.max(0,(now-anim.start)/DUR));
  pos=anim.from+(anim.to-anim.from)*bez.ease(x);
  if(x>=1){pos=anim.to;anim=null;render();settled();return}
  render();raf=requestAnimationFrame(frame);
 }
 function startAnim(from,to,start){
  anim={from:from,to:to,start:start==null?performance.now():start};
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
 }
 function settled(){
  if(queued){var d=queued;queued=0;move(d,true);return}
  sched(REST);
 }
 function announce(idx){var h=cards[idx]&&cards[idx].querySelector('h3');live.textContent=h?h.textContent:''}
 function goTo(to,user){
  if(user)announce(mod(to,n));
  if(rm.matches||!on){pos=to;render();sched(REST);return}
  startAnim(pos,to);
 }
 function move(d,user){
  if(pd&&pd.active)return;
  if(anim){queued=d;return}
  goTo(Math.round(pos)+d,user);
 }

 /* ---- autoplay ---- */
 function kbFocus(){try{return!!cv.querySelector(':focus-visible')}catch(_){return cv.contains(document.activeElement)}}
 function canPlay(){
  return on&&!rm.matches&&!document.hidden&&inView&&!hover&&!pd&&!kbFocus()&&!(modal&&modal.classList.contains('open'));
 }
 function sched(d){
  clearTimeout(timer);
  if(!on||rm.matches)return;
  timer=setTimeout(function(){
   if(anim)return;
   if(canPlay())move(1,false);else sched(REST);
  },d);
 }

 /* ---- drag / flick ---- */
 function onMove(e){
  if(!pd||e.pointerId!==pd.id)return;
  var dx=e.clientX-pd.x,dy=e.clientY-pd.y;
  if(!pd.active){
   if(Math.abs(dx)>5&&Math.abs(dx)>Math.abs(dy)){pd.active=true;try{track.setPointerCapture(e.pointerId)}catch(_){}cv.classList.add('cv-drag')}
   else return;
  }
  pos=pd.pos0-dx/step;
  var t=performance.now();pd.trail.push({t:t,x:e.clientX});
  while(pd.trail.length&&t-pd.trail[0].t>90)pd.trail.shift();
  render();
 }
 function release(cancel){
  var d=pd;if(!d)return;pd=null;
  window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onCancel);
  cv.classList.remove('cv-drag');
  try{track.releasePointerCapture(d.id)}catch(_){}
  if(!d.active){
   if(d.dest!=null)goTo(d.dest);
   else if(Math.abs(pos-Math.round(pos))>1e-6)goTo(Math.round(pos));
   else sched(REST);
   return;
  }
  suppress=true;setTimeout(function(){suppress=false},60);
  var now=performance.now(),tr=d.trail,speed=0;
  if(tr.length>1&&now-tr[tr.length-1].t<90)speed=(tr[tr.length-1].x-tr[0].x)/Math.max(1,tr[tr.length-1].t-tr[0].t);
  var target=Math.round(pos);
  if(Math.abs(speed)>.45&&!cancel)target=speed<0?Math.ceil(pos):Math.floor(pos);
  var diff=target-pos;
  if(rm.matches||Math.abs(diff)<1e-6){pos=target;render();sched(REST);return}
  var dir=diff>0?1:-1,remaining=Math.min(1,Math.abs(diff));
  announce(mod(target,n));
  startAnim(target-dir,target,performance.now()-bez.inv(1-remaining)*DUR);
 }
 function onUp(e){if(pd&&e.pointerId===pd.id)release(false)}
 function onCancel(e){if(pd&&e.pointerId===pd.id)release(true)}

 track.addEventListener('pointerdown',function(e){
  if(!on||pd||(e.pointerType==='mouse'&&e.button!==0))return;
  pd={id:e.pointerId,x:e.clientX,y:e.clientY,pos0:pos,active:false,trail:[],dest:anim?anim.to:null};
  if(anim){cancelAnimationFrame(raf);anim=null}
  queued=0;clearTimeout(timer);
  window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onCancel);
 });
 /* click on a side card brings it to the centre; ignore clicks that ended a drag */
 track.addEventListener('click',function(e){
  if(suppress){e.preventDefault();e.stopPropagation();return}
  if(!on)return;
  var c=e.target.closest('.cv-card');if(!c)return;
  var o=wrap(cards.indexOf(c)-pos);
  if(Math.abs(o)>.5){e.preventDefault();e.stopPropagation();goTo(Math.round(pos+o),true)}
 },true);
 /* the page-wide card tilt effect would fight the carousel transforms */
 track.addEventListener('mousemove',function(e){if(on)e.stopPropagation()});

 ctrl.addEventListener('click',function(e){
  var b=e.target.closest('.cv-arrow');
  if(b){move(+b.dataset.d,true);return}
  var d=e.target.closest('.cv-dot');
  if(d){var cur=Math.round(pos),k=mod(+d.dataset.i-cur,n);goTo(cur+(k>n/2?k-n:k),true)}
 });
 cv.addEventListener('keydown',function(e){
  if(!on||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(e.key==='ArrowLeft'){e.preventDefault();move(-1,true)}
  else if(e.key==='ArrowRight'){e.preventDefault();move(1,true)}
 });
 cv.addEventListener('focusin',function(e){
  if(!on)return;clearTimeout(timer);
  var c=e.target.closest&&e.target.closest('.cv-card');
  if(c){var o=wrap(cards.indexOf(c)-pos);if(Math.abs(o)>.5&&!anim)goTo(Math.round(pos+o),true)}
 });
 cv.addEventListener('focusout',function(){setTimeout(function(){sched(REST)},0)});
 cv.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hover=true}});
 cv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hover=false;sched(REST)}});
 document.addEventListener('visibilitychange',function(){sched(REST)});
 if(rm.addEventListener)rm.addEventListener('change',function(){sched(REST)});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){inView=es[0].isIntersecting;if(inView)sched(REST)},{threshold:.25}).observe(cv);

 /* ---- build / rebuild when the cards change (filters, search) ---- */
 var ro=window.ResizeObserver?new ResizeObserver(relayout):null;
 function observeSizes(){if(!ro)return;ro.disconnect();ro.observe(cv);cards.forEach(function(c){ro.observe(c)})}
 function enable(){
  cv.classList.add('cv-on');on=true;
  cards.forEach(function(c){c.classList.add('cv-card');c._v=-1;c.style.transformOrigin='50% 50%';c.querySelectorAll('img[loading]').forEach(function(i){i.loading='eager'})});
  dotsEl.innerHTML=cards.map(function(_,i){return'<button type="button" class="cv-dot" data-i="'+i+'" aria-label="Show item '+(i+1)+'"></button>'}).join('');
  lastAct=-1;pos=0;anim=null;queued=0;
  layout();observeSizes();sched(FIRST);
 }
 function disable(){
  clearTimeout(timer);cancelAnimationFrame(raf);anim=null;
  if(ro)ro.disconnect();
  cv.classList.remove('cv-on');on=false;
  cards.forEach(function(c){c.classList.remove('cv-card');c.style.cssText=''});
  track.style.height='';cv.style.background='';
 }
 function refresh(){
  cards=Array.prototype.filter.call(track.children,function(e){return e.classList&&e.classList.contains('card')});
  n=cards.length;
  if(n>=4)enable();else disable();
 }
 new MutationObserver(refresh).observe(track,{childList:true});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
 window.addEventListener('load',relayout);
 refresh();
}

function init(){
 var els=document.querySelectorAll('#services-grid,#tests-grid,#packs-grid,[data-carousel]');
 Array.prototype.forEach.call(els,function(el){
  if(el._cv)return;
  var w=WORDS[el.id]||el.getAttribute('data-word')||'';
  if(!w)return;
  el._cv=true;new Carousel(el,w);
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
