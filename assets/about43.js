const page=document.querySelector('main');
for(const el of page.querySelectorAll('[data-pos]')){
 const [x,y,w]=el.dataset.pos.split(' ');
 for(const [k,v] of Object.entries({x,y,w}))el.style.setProperty('--'+k,v);
}
for(const el of page.querySelectorAll('[data-start]')) el.style.setProperty('--start',el.dataset.start);
for(const el of page.querySelectorAll('[data-lines]')){
 const targets=el.dataset.lines.split(' ');
 const lines=el.innerHTML.split('|');
 el.replaceChildren();
 lines.forEach((html,i)=>{
   const span=document.createElement('span');span.className='line';span.dataset.width=targets[i];span.innerHTML=html;
   if(i)el.append(' ');
   el.append(span);
 });
}
// Match the design's line lengths using tracking, keeping glyph proportions intact.
function fitLines(){
 if(matchMedia('(max-width:760px)').matches)return;
 const unit=page.clientWidth/2045, lines=[...page.querySelectorAll('.line')];
 lines.forEach(s=>s.style.setProperty('--tracking','0px'));
 const gaps=lines.map(s=>(Number(s.dataset.width)*unit-s.getBoundingClientRect().width)/s.textContent.length);
 lines.forEach((s,i)=>s.style.setProperty('--tracking',gaps[i]+'px'));
}
new ResizeObserver(fitLines).observe(page);
document.fonts.ready.then(fitLines);
fitLines();


// The strap pivots at its top. Angle (radians) and extension (CSS px)
// use different spring frequencies so a sideways flick outlasts the bounce.
(()=>{
 const badge=page.querySelector('.badge');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const small=matchMedia('(max-width:760px)');
 const reach=96*5/2.54, rad=Math.PI/180;
 const clamp=(x,max)=>Math.max(-max,Math.min(max,x));
 let a=0,s=0,va=0,vs=0,frame=0,drag=null,moved=false,h;
 function measure(){h=badge.offsetHeight}
 function paint(){
   badge.style.transform='rotate(var(--r)) translateY(-62.14%) rotate('+a+'rad) translateY(calc(62.14% + '+s+'px))';
   badge.style.setProperty('--weave',1.25+Math.max(0,s)/(.07*h));
 }
 function rest(){
   cancelAnimationFrame(frame);
   a=s=va=vs=0;
   badge.style.removeProperty('transform');
   badge.style.removeProperty('--weave');
   badge.classList.remove('moving','held');
 }
 function curve(t,keys){
   for(let i=1;i<keys.length;i++){
     const [end,y]=keys[i], [start,x]=keys[i-1];
     if(t<=end){const u=(t-start)/(end-start);return x+(y-x)*(.5-.5*Math.cos(Math.PI*u))}
   }
   return 0;
 }
 function enter(){
   badge.classList.remove('is-loading');
   if(drag||reduced.matches||window.scrollY>0)return;
   rest();measure();
   badge.classList.add('moving');
   const phone=small.matches;
   const stretch=[[0,-1.12],[370,phone ? .042:.175],[525,-.115],[720,phone ? .022:.071],[1010,-.033],[1320,0]];
   const swing=[[0,21],[260,phone?6:10],[555,phone?-5:-9],[925,phone?3:4.5],[1170,-1.5],[1380,0]];
   const start=performance.now();
   function tick(now){
     const t=Math.max(0,now-start);
     if(t>=1380)return rest();
     a=rad*curve(t,swing);s=h*curve(t,stretch);
     paint();frame=requestAnimationFrame(tick);
   }
   tick(start);
 }
 function release(){
   if(reduced.matches)return rest();
   let last=performance.now();
   function tick(now){
     let dt=Math.min(.06,(now-last)/1000);last=now;
     // Short substeps keep the damped spring stable on slower displays.
     while(dt>0){
       const step=Math.min(dt,1/120);
       va-=step*(148*Math.sin(a)+9*va);
       vs-=step*(390*s+12*vs);
       a+=va*step;s+=vs*step;dt-=step;
     }
     if(Math.abs(a)*h+Math.abs(s)+Math.abs(va)*h/12+Math.abs(vs)/20<.45)return rest();
     paint();frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
 }
 badge.addEventListener('dragstart',e=>e.preventDefault());
 badge.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||drag)return;
   cancelAnimationFrame(frame);measure();
   moved=false;va=vs=0;
   const r=parseFloat(getComputedStyle(badge).getPropertyValue('--r'))*rad;
   const rect=badge.getBoundingClientRect();
   const angle=r+a;
   // Compute the point held on the card in its own coordinate system.
   const dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2);
   const cross=dx*Math.cos(angle)+dy*Math.sin(angle);
   const along=Math.max(.24*h,-dx*Math.sin(angle)+dy*Math.cos(angle)+.5*h);
   const length=along+s;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,r,cross,along,
     x0:cross*Math.cos(angle)-length*Math.sin(angle),y0:cross*Math.sin(angle)+length*Math.cos(angle)};
   badge.setPointerCapture(e.pointerId);
   badge.classList.add('held','moving');
 });
 badge.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   const distance=Math.hypot(dx,dy);
   if(!moved&&distance<5)return;
   if(!moved)badge.classList.add('has-dragged');
   moved=true;
   const k=Math.min(1,reach/distance);
   const x=drag.x0+dx*k,y=Math.max(drag.along*.2,drag.y0+dy*k);
   const length=Math.sqrt(Math.max(1,x*x+y*y-drag.cross**2));
   const angle=clamp(Math.atan2(-x,y)+Math.atan2(drag.cross,length)-drag.r,.86);
   const extension=clamp(length-drag.along,reach);
   const dt=Math.max(.008,(e.timeStamp-drag.time)/1000);
   const mix=1-Math.exp(-dt*28);
   va+=mix*(clamp((angle-a)/dt,4)-va);
   vs+=mix*(clamp((extension-s)/dt,1300)-vs);
   drag.time=e.timeStamp;a=angle;s=extension;paint();
 });
 function end(e){
   if(!drag||e.pointerId!==drag.id)return;
   const fade=Math.exp(-Math.max(0,e.timeStamp-drag.time-18)/50);
   va*=fade;vs*=fade;drag=null;
   badge.classList.remove('held');release();
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])badge.addEventListener(name,end);
 badge.addEventListener('click',e=>{
   if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
   moved=false;
 },true);
 badge.classList.add('is-loading');
 badge.querySelector('img').decode().then(enter,()=>badge.classList.remove('is-loading'));
 window.addEventListener('pageshow',e=>{if(e.persisted)enter()});
 reduced.addEventListener('change',()=>{if(!drag)rest()});
})();

// Develop the prints automatically when the album enters the viewport.
(()=>{
 const album=document.querySelector('.album');
 if(!album)return;
 const show=()=>album.classList.add('is-developing');
 const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){show();observer.disconnect()}
 },{threshold:.2,rootMargin:'0px 0px -8% 0px'});
 observer.observe(album);
})();
// Slowly grow the Polaroid thread when the Interests section enters view.
(()=>{
 const section=document.querySelector('#interests');
 if(!section)return;
 const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){
     section.classList.add('thread-visible');
     observer.disconnect();
   }
 },{threshold:.18,rootMargin:'0px 0px -10% 0px'});
 observer.observe(section);
})();