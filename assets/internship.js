const page=document.querySelector('.page');
const draggableBookmarks=document.querySelectorAll('.bookmark-group');
for(const draggableBookmark of draggableBookmarks){
  let dragState=null;
  let animationFrame=0;
  const applyTransform=(x,y,angle)=>{draggableBookmark.style.transform=`translate3d(${x}px,${y}px,0) rotate(${angle}deg)`};
  const springBack=()=>{
    cancelAnimationFrame(animationFrame);
    const start=performance.now();
    const duration=900;
    const fromX=Number(draggableBookmark.dataset.x||0);
    const fromY=Number(draggableBookmark.dataset.y||0);
    const fromAngle=Number(draggableBookmark.dataset.angle||0);
    const tick=(now)=>{
      const progress=Math.min(1,(now-start)/duration);
      const eased=1-Math.pow(1-progress,3);
      const bounce=Math.sin(progress*Math.PI*4)*(1-progress)*.18;
      const x=fromX*(1-eased)+bounce*fromX;
      const y=fromY*(1-eased)+bounce*fromY;
      const angle=fromAngle*(1-eased)+bounce*fromAngle;
      draggableBookmark.style.setProperty('--stretch',`${Math.max(0,fromY*(1-eased))}px`);
      applyTransform(x,y,angle);
      if(progress<1){animationFrame=requestAnimationFrame(tick)}else{draggableBookmark.classList.remove('dragging');draggableBookmark.style.removeProperty('--stretch');draggableBookmark.dataset.x='0';draggableBookmark.dataset.y='0';draggableBookmark.dataset.angle='0';applyTransform(0,0,0)}
    };
    animationFrame=requestAnimationFrame(tick);
  };
  draggableBookmark.addEventListener('pointerdown',(event)=>{
    event.preventDefault();
    cancelAnimationFrame(animationFrame);
    draggableBookmark.classList.add('dragging');
    draggableBookmark.setPointerCapture(event.pointerId);
    dragState={startX:event.clientX,startY:event.clientY};
  });
  draggableBookmark.addEventListener('pointermove',(event)=>{
    if(!dragState)return;
    const dx=event.clientX-dragState.startX;
    const dy=event.clientY-dragState.startY;
    if(Math.hypot(dx,dy)>4)draggableBookmark.classList.add('has-dragged');const x=dx*.35;
    const y=dy*.35;
    const angle=dx*.025;
    draggableBookmark.dataset.x=String(x);
    draggableBookmark.dataset.y=String(y);
    draggableBookmark.dataset.angle=String(angle);
    draggableBookmark.style.setProperty('--stretch',`${Math.max(0,dy*.35)}px`);
    applyTransform(x,y,angle);
  });
  const release=(event)=>{if(!dragState)return;const dragDistanceY=event.clientY-dragState.startY;const shouldOpenFirstProject=draggableBookmark.classList.contains('group-1')&&dragDistanceY>Math.max(90,page.clientHeight*.12);const shouldOpenSecondProject=draggableBookmark.classList.contains('group-2')&&dragDistanceY>Math.max(90,page.clientHeight*.12);dragState=null;try{draggableBookmark.releasePointerCapture(event.pointerId)}catch{}if(shouldOpenFirstProject){window.location.href='bowie.html';return}if(shouldOpenSecondProject){window.location.href='oneway.html';return}springBack()};
  draggableBookmark.addEventListener('pointerup',release);
  draggableBookmark.addEventListener('pointercancel',release);
}

