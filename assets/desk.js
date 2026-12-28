(async()=>{
  'use strict';
  const main=document.querySelector('main'), canvas=main.querySelector('canvas');
  const entries=new Map([...main.querySelectorAll('nav [data-object]')].map(el=>[el.dataset.object,el]));
  const reset=main.querySelector('#reset');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const start=[.65172,.12425,1], PI=Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
  let [yaw,pitch,zoom]=start,hot=null,frame=0,transition=0,going=false,view;
  let gesture=null, held=new Map();
  const render=()=>view?.draw(yaw,pitch,zoom,hot==='computer');
  function queue(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()});
  }
  function hover(name){
    if(hot===name)return;
    hot=name;canvas.classList.toggle('over',!!name);queue();
  }
  function select(name) {
    for (const [key,el] of entries) {
      el.toggleAttribute('data-selected',key===name);
      if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(key===name));
    }
  }
  // Both the navigation and the picked mesh use the same destination.
  // Sections without a page yet keep their selected icon on the desk.
  function activate(name){
    if(going)return;
    select(name);
    const entry=entries.get(name);
    if(entry?.href)enter(entry.href);
  }
  for(const [name,el] of entries)el.addEventListener('click',e=>{
    if(el.href&&(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey))return;
    e.preventDefault();activate(name);
  });
  reset.addEventListener('click',restore);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!going)select(null)});
  function adjust(turn,rise,factor){
    if(going)return;
    cancelAnimationFrame(transition);
    yaw=(yaw+turn)%(2*PI);
    pitch=clamp(pitch+rise,.09,1.405);
    zoom=clamp(zoom*factor,.64,2.7);
    main.toggleAttribute('data-moved',true);hover(null);queue();
  }
  function restore(){
    if(going)return;
    select(null);
    if(!view)return;
    cancelAnimationFrame(transition);
    const y0=yaw,p0=pitch,z0=zoom;
    const arc=Math.atan2(Math.sin(start[0]-y0),Math.cos(start[0]-y0));
    const t0=performance.now();
    function ease(time){
      const u=reduced.matches?1:clamp((time-t0)/400,0,1);
      const t=u*u*(3-2*u);
      yaw=y0+arc*t;pitch=p0+(start[1]-p0)*t;zoom=z0+(1-z0)*t;
      if(u<1)transition=requestAnimationFrame(ease);
      else{
        [yaw,pitch,zoom]=start;
        main.removeAttribute('data-moved');
      }
      render();
    }
    hover(null);ease(t0);
  }
  function enter(href){
    if(going)return;
    going=true;
    if(reduced.matches||!view){location.assign(href);return;}
    cancelAnimationFrame(transition);
    main.classList.add('entering');
    const t0=performance.now(),z0=zoom;
    function move(t){
      const f=clamp((t-t0)/440,0,1);
      zoom=z0*(1+.24*f*f);render();
      if(f<1)transition=requestAnimationFrame(move);
      else location.assign(href);
    }
    transition=requestAnimationFrame(move);
  }
  function fail(){
    main.removeAttribute('data-live');main.setAttribute('data-fallback','');
    canvas.hidden=true;canvas.style.display='none';
    view=null;
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();cancelAnimationFrame(frame);
    if(!going)cancelAnimationFrame(transition);
    fail();
  });
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  addEventListener('pageshow',()=>{
    if(!going)return;
    main.classList.remove('entering');going=false;held.clear();gesture=null;
    view?.resize();restore();
  });
  try {
    view=await window.createDeskRenderer(canvas,window.deskModel,entries);
    delete window.deskModel;
    render();main.setAttribute('data-live','');
  }catch(e){console.warn('The 3D view could not be started.',e);fail();return;}
  function resize() { if(view){view.resize();queue()} }
  window.addEventListener('resize',resize);
  const span=()=>{
    const [p,q]=held.values();
    return Math.max(1,Math.hypot(p.x-q.x,p.y-q.y));
  };
  canvas.addEventListener('pointerdown',e=>{
    if(going||e.button!==0||held.size>=2)return;
    cancelAnimationFrame(transition);
    canvas.setPointerCapture(e.pointerId);
    const {clientX:x,clientY:y}=e;
    held.set(e.pointerId,{x,y});
    if(held.size===1)gesture={x,y,drag:false};
    else {gesture.drag=true;gesture.span=span();}
    canvas.classList.add('held');
    hover(null);
  });
  canvas.addEventListener('pointermove',e=>{
    if(going)return;
    const {clientX:x,clientY:y}=e;
    if(!held.has(e.pointerId)){
      if(!held.size&&e.pointerType==='mouse')hover(view?.pick(x,y));
      return;
    }
    const prev=held.get(e.pointerId);
    held.set(e.pointerId,{x,y});
    if(held.size===2){
      const distance=span();
      adjust(0,0,distance/gesture.span);
      gesture.span=distance;
      return;
    }
    if(!gesture.drag&&Math.hypot(gesture.x-x,gesture.y-y)<(e.pointerType==='touch'?8:4))return;
    gesture.drag=true;
    const rate=2*PI/Math.max(540,Math.min(canvas.clientWidth*.94,1150));
    adjust((prev.x-x)*rate,(y-prev.y)*PI/Math.max(520,canvas.clientHeight*1.5),1);
  });
  function finish(e){
    if(!held.has(e.pointerId))return;
    const tap=e.type==='pointerup' && !gesture.drag && Math.hypot(gesture.x-e.clientX,gesture.y-e.clientY)<9;
    held.delete(e.pointerId);
    if(!held.size) {
      gesture=null;canvas.classList.remove('held');
      if(tap)activate(view?.pick(e.clientX,e.clientY));
    }
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,finish));
  canvas.addEventListener('pointerleave',()=>hover(null));
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const speed=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;
    adjust(0,0,Math.exp(clamp(-e.deltaY*speed*.0013,-.34,.34)));
  },{passive:false});
  canvas.addEventListener('dblclick',restore);
  canvas.addEventListener('keydown',e=>{
    const action={
      ArrowLeft:()=>adjust(-PI/12,0,1),ArrowRight:()=>adjust(PI/12,0,1),
      ArrowUp:()=>adjust(0,.09,1),ArrowDown:()=>adjust(0,-.09,1),
      '+':()=>adjust(0,0,1.12),'=':()=>adjust(0,0,1.12),'-':()=>adjust(0,0,1/1.12),
      Home:restore,'0':restore,Enter:()=>activate('computer'),
    }[e.key];
    if(!action||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();action();
  });
})();
