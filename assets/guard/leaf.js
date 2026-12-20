// The tabletop book uses spreads. The handheld journal exposes one printed face per gesture.
function handheldJournal(view, book, repaint, onTurn, reducedMotion) {
  const faces=Array.from(view.querySelectorAll('.leaf > .face'));
  const shift=view.querySelector('.bookshift');
  const page=()=>book.cur===0?0:book.cur===book.n?faces.length-1:2*book.cur-(book.side==='L'?1:0);
  let pair=null, finger=null, animation=0;

  function clear() {
    cancelAnimationFrame(animation);
    if(pair) {
      pair.front.classList.remove('curl-front','hinged-cover');
      pair.under.classList.remove('curl-under');
      for(const el of [pair.front,pair.under]) {
        el.style.removeProperty('clip-path');el.style.removeProperty('transform');
      }
      pair=null;
    }
    finger=null;
  }
  function sync() {
    view.classList.toggle('handheld-journal',book.single);
    const current=page();
    faces.forEach((f,i)=>f.classList.toggle('journal-current',book.single && i===current));
  }
  function prepare(dir) {
    const here=page(),next=here+dir;
    if(next<0 || next>=faces.length)return false;
    const front=faces[Math.min(here,next)],under=faces[Math.max(here,next)];
    pair={front,under,next,dir,progress:0,board:front.classList.contains('board')};
    under.classList.add('curl-under');front.classList.add('curl-front');
    front.classList.toggle('hinged-cover',pair.board);draw(0);return true;
  }
  function draw(progress) {
    pair.progress=progress;
    const amount=pair.dir===1?progress:1-progress;
    const arch=Math.sin(Math.PI*amount);
    const center=340*(1-amount),slant=66*arch;
    const top=center+slant,bottom=center-slant;
    if(pair.board) {
      pair.front.style.transform='perspective(850px) rotateY('+(-90*amount)+'deg)';
    } else {
      pair.front.style.clipPath='polygon(0 0,'+top+'px 0,'+bottom+'px 100%,0 100%)';
    }
    shift.style.setProperty('--fold-x',top+'px');
    shift.style.setProperty('--fold-skew',Math.atan((bottom-top)/440)+'rad');
    shift.style.setProperty('--fold-width',(62*arch)+'px');
    shift.style.setProperty('--fold-strength',String(arch));
  }
  function settle(commit) {
    const from=pair.progress,to=commit?1:0;
    if(commit) {
      const next=pair.next,previous=page();
      book.cur=Math.ceil(next/2);book.side=next%2?'L':'R';
      repaint();onTurn(previous,next);
    }
    if(reducedMotion){clear();return;}
    const start=performance.now(),duration=180+410*Math.abs(to-from);
    function tick(now) {
      const u=Math.min(1,(now-start)/duration);
      draw(from+(to-from)*u*u*(3-2*u));
      if(u<1)animation=requestAnimationFrame(tick);else clear();
    }
    animation=requestAnimationFrame(tick);
  }
  function step(dir) {
    clear();if(prepare(dir))settle(true);
  }
  view.addEventListener('pointerdown',e=>{
    if(!book.single||!e.isPrimary||e.button!==0)return;
    clear();finger={id:e.pointerId,x:e.clientX,y:e.clientY,width:view.getBoundingClientRect().width};
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove',e=>{
    if(!finger||e.pointerId!==finger.id)return;
    const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
    if(!pair && (Math.abs(dx)<7 || Math.abs(dx)<Math.abs(dy)))return;
    if(!pair && !prepare(dx<0?1:-1))return;
    if(!reducedMotion)draw(Math.min(1,Math.max(0,-dx*pair.dir/finger.width)));
  });
  view.addEventListener('pointerup',e=>{
    if(!finger||e.pointerId!==finger.id)return;
    const dx=e.clientX-finger.x,dy=e.clientY-finger.y,limit=Math.min(54,finger.width*.18);
    finger=null;
    if(pair){settle(-dx*pair.dir>=limit);return;}
    if(Math.abs(dx)>14||Math.abs(dy)>14)return;
    const r=view.getBoundingClientRect();
    step(page()===0?1:page()===faces.length-1?-1:(e.clientX-r.left>r.width/2?1:-1));
  });
  const cancel=e=>{if(finger?.id===e.pointerId){finger=null;if(pair)settle(false);}};
  view.addEventListener('pointercancel',cancel);
  view.addEventListener('lostpointercapture',cancel);
  return {step,sync,clear};
}
