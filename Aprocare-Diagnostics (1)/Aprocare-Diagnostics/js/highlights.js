/* Highlights block shown right after the top banner on every page */
(function(){
 var top=document.querySelector('.hero');if(!top||document.getElementById('qb'))return;
 var img=function(n){return 'assets/images/'+n+'.jpg'};
 var tiles=[['Book a Test','Pick a test in minutes','blood-draw','book-test.html','calendar-check'],['Home Collection','Sample pickup at your door','blood-tubes','book-test.html#home','home'],['Health Packages','Complete checkups','bp-check','packages.html','heart-pulse'],['Online Reports','View reports online','genetic-testing','reports.html','file-text']];
 var nS=typeof SERVICES!=='undefined'?SERVICES.length:8,nT=typeof TESTS!=='undefined'?TESTS.length:9,nP=typeof PACKS!=='undefined'?PACKS.length:6;
 var stats=[[nS,'Diagnostic disciplines','microscope'],[nT,'Popular tests listed','flask-conical'],[nP,'Health packages','clipboard-list'],['Home','Sample collection','home']];
 var h='<section id="qb" class="qb"><div class="container">'
 +'<div class="qb-tiles">'+tiles.map(function(t){return '<a class="qb-tile" href="'+t[3]+'"><img src="'+img(t[2])+'" alt="" loading="lazy"><span class="qb-ov"></span><span class="qb-tx"><i data-lucide="'+t[4]+'"></i><b>'+t[0]+'</b><small>'+t[1]+'</small></span></a>'}).join('')+'</div>'
 +'<div class="qb-stats">'+stats.map(function(s){return '<div class="qb-stat"><i data-lucide="'+s[2]+'"></i><div><strong'+(typeof s[0]==='number'?' data-to="'+s[0]+'">0':'>'+s[0])+'</strong><span>'+s[1]+'</span></div></div>'}).join('')+'</div>'
 +'</div></section>';
 top.insertAdjacentHTML('afterend',h);
 if(window.lucide)lucide.createIcons();
 var els=document.querySelectorAll('#qb [data-to]');
 var run=function(e){var to=+e.dataset.to,t0=null;var step=function(t){if(!t0)t0=t;var p=Math.min((t-t0)/900,1);e.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){run(x.target);io.unobserve(x.target)}})},{threshold:.4});els.forEach(function(e){io.observe(e)})}else els.forEach(function(e){e.textContent=e.dataset.to});
})();
