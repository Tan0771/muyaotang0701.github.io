(() => {
  const nav = [...document.querySelectorAll('.section-nav a')];
  const sections = nav.map(link => document.getElementById(link.hash.slice(1)));
  const header = document.querySelector('.directory');
  let pending = false;
  function update() {
    pending = false;
    const anchor = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const limit = (Number.isFinite(anchor) ? anchor : header.offsetHeight) + 15;
    let i = 0;
    sections.forEach((section,k) => { if (section.getBoundingClientRect().top <= limit) i = k; });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) i = nav.length - 1;
    nav.forEach((a,k) => {
      if (k === i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (!pending) { pending=true; requestAnimationFrame(update); }
  }
  ['resize','pageshow','scroll'].forEach(ev => window.addEventListener(ev,queue,{passive:true}));
  document.fonts.ready.then(queue);
  update();
  const cv=document.getElementById('cv');
  if(cv?.showModal) {
    const link=document.querySelector('.cv-link');
    const scroll=cv.querySelector('.cv-scroll');
    const pages=cv.querySelector('.cv-pages');
    const buttons=cv.querySelectorAll('[data-zoom]');
    const levels=[1,1.25,1.5,1.75,2,2.5,3,4];
    let level=0;
    function setZoom(next) {
      const ratio=levels[next]/levels[level];
      const top=scroll.scrollTop, left=scroll.scrollLeft+scroll.clientWidth/2;
      level=next;
      pages.style.setProperty('--zoom',levels[level]);
      buttons[0].disabled=level===0;
      buttons[1].textContent=Math.round(levels[level]*100)+'%';
      buttons[2].disabled=level===levels.length-1;
      scroll.scrollTop=top*ratio;
      scroll.scrollLeft=left*ratio-scroll.clientWidth/2;
    }
    buttons.forEach(btn=>btn.addEventListener('click',()=>{
      const step=Number(btn.dataset.zoom);
      setZoom(step?level+step:0);
    }));
    link.addEventListener('click',event=>{
      event.preventDefault();
      cv.showModal();
      setZoom(0);
      scroll.scrollTo(0,0);
      scroll.focus({preventScroll:true});
    });
    cv.addEventListener('click',event=>{if(event.target===cv)cv.close()});
    cv.addEventListener('close',()=>link.focus({preventScroll:true}));
  }
  const dialog = document.querySelector('.viewer');
  if (!dialog || !dialog.showModal) return;
  const items = [...document.querySelectorAll('.print')];
  const picture = dialog.querySelector('img');
  const counter = dialog.querySelector('output');
  let active = 0, startX, startY, lastSwipe=0;
  function display(at) {
    active = (at+items.length) % items.length;
    const item = items[active];
    picture.src = item.href;
    picture.alt = item.querySelector('img').alt;
    counter.textContent = (active+1) + ' / ' + items.length;
  }
  items.forEach((a,k) => a.addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    display(k);
    dialog.showModal();
  }));
  dialog.querySelectorAll('[data-step]').forEach(btn => {
    btn.addEventListener('click',()=>display(active+Number(btn.dataset.step)));
  });
  dialog.addEventListener('keydown', e => {
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      display(active+(e.key==='ArrowRight'?1:-1));
    }
  });
  dialog.addEventListener('click',e=>{
    if (!e.target.closest('button') && performance.now()-lastSwipe>350) dialog.close();
  });
  dialog.addEventListener('touchstart',e=>{
    startX=e.touches.length===1?e.touches[0].clientX:null;
    startY=e.touches[0].clientY;
  },{passive:true});
  dialog.addEventListener('touchend',e=>{
    if (startX===null || e.touches.length || window.visualViewport?.scale>1) return;
    const dx=e.changedTouches[0].clientX-startX;
    const dy=e.changedTouches[0].clientY-startY;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4) {
      display(active+(dx>0?-1:1));
      lastSwipe=performance.now();
    }
  },{passive:true});
})();
