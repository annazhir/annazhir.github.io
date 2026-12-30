'use strict';
(() => {
  const desktop = matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const animations = new Set();
  const formatter = new Intl.NumberFormat('ru-RU');
  function mount(art) {
    const steps = art.querySelector('.fitness-steps');
    const arc = art.querySelector('.fitness-arc');
    const bpm = art.querySelector('.fitness-bpm');
    const marker = art.querySelector('.fitness-marker');
    const chart = art.querySelector('.fitness-chart object');
    const heart = art.querySelector('.fitness-heart');
    const values = art.querySelector('.fitness-step-values');
    let curve, view, geometry;
    const animation = {art,visible:false,started:0};
    animations.add(animation);
    function measure() {
      if (!view) return;
      const graphRect=chart.getBoundingClientRect(),heartRect=heart.getBoundingClientRect();
      geometry={x:graphRect.left-heartRect.left,y:graphRect.top-heartRect.top,width:graphRect.width,height:graphRect.height};
    }
    function readChart() {
      const svg=chart.contentDocument?.querySelector('svg');
      const path=svg?.querySelector('path');
      if(!path) return;
      view=svg.viewBox.baseVal;
      // The exported line is a filled outline, with discontinuous subpaths.
      // Intersect it vertically once to follow its centre, never its perimeter.
      curve=[];
      const point=svg.createSVGPoint();
      for(let i=0;i<=320;i++) {
        point.x=view.x+view.width*i/320;
        let first=Infinity,last=-Infinity;
        for(let y=view.y;y<=view.y+view.height;y+=.4) {
          point.y=y;
          if(path.isPointInFill(point)){first=Math.min(first,y);last=y;}
        }
        if(Number.isFinite(first))curve.push({x:point.x,y:(first+last)/2});
      }
      if(curve.length<2) return;
      measure();animation.ready=true;
      if(!desktop.matches||reduced.matches)staticFrame();
      else{animation.started=performance.now();requestTick();}
    }
    function draw(count,position,stepOpacity=1,markerOpacity=1) {
      const text=formatter.format(Math.round(count)).replace(/\u00a0/g,' ');
      if(steps.textContent!==text)steps.textContent=text;
      arc.style.setProperty('--angle', String(360*count/10000)+'deg');
      arc.style.opacity=stepOpacity;
      values.style.opacity=stepOpacity;
      marker.style.opacity=markerOpacity;
      bpm.style.opacity=markerOpacity;
      if(!curve||!geometry)return;
      const x=view.x+view.width*position;
      let low=0,high=curve.length-1;
      while(high-low>1){const mid=(low+high)>>1;if(curve[mid].x<x)low=mid;else high=mid;}
      const a=curve[low],b=curve[high];
      const t=Math.max(0,Math.min(1,(x-a.x)/(b.x-a.x)));
      const y=a.y+(b.y-a.y)*t;
      const px=geometry.x+(x-view.x)/view.width*geometry.width;
      const py=geometry.y+(y-view.y)/view.height*geometry.height;
      marker.style.left='0';marker.style.top='0';
      marker.style.transform='translate3d('+px+'px,'+py+'px,0)';
      const pulse=String(Math.round(108+(1-(y-view.y)/view.height)*24));
      if(bpm.textContent!==pulse)bpm.textContent=pulse;
    }
    animation.draw=draw;
    function staticFrame() {
      steps.textContent='5 687';arc.style.setProperty('--angle','204.732deg');
      bpm.textContent='124';
      marker.style.left='59.038%';marker.style.top='61.872%';
      marker.style.transform='none';
      for(const element of [values,arc,marker,bpm])element.style.opacity='1';
    }
    const sizeObserver=new ResizeObserver(measure);sizeObserver.observe(art);
    animation.sizeObserver=sizeObserver;
    animation.staticFrame=staticFrame;
    chart.addEventListener('load', readChart);
    if (chart.contentDocument?.querySelector('path')) readChart();
    const observer = new IntersectionObserver(entries => {
      animation.visible = entries[0].isIntersecting;
      if (animation.visible) {animation.started = performance.now(); requestTick();}
    }, {threshold:.35});
    observer.observe(art);
    animation.observer = observer;
  }
  let frame=0;
  function tick(now) {
    frame=0;
    if (!desktop.matches || reduced.matches || document.hidden) return;
    let active=false;
    for (const animation of animations) {
      if (!animation.art.isConnected) {animation.observer.disconnect();animation.sizeObserver.disconnect();animations.delete(animation);continue;}
      if (!animation.visible || !animation.ready) continue;
      active=true;
      const phase=(now-animation.started)%9000;
      const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
      const fill=Math.min(1,phase/3200);
      const progress=1-Math.pow(1-fill,3);
      // Hide the reset at the cycle seam; graph and labels stay in place.
      const stepOpacity=phase<7600?1:phase<8300?1-smooth((phase-7600)/700):smooth((phase-8300)/700);
      const count=phase<8300?5687*progress:0;
      const markerOpacity=smooth(phase/600)*(1-smooth((phase-7600)/700));
      const position=.06+.88*smooth(Math.min(1,phase/8300));
      animation.draw(count,position,stepOpacity,markerOpacity);
    }
    if(active) frame=requestAnimationFrame(tick);
  }
  function requestTick(){if(!frame)frame=requestAnimationFrame(tick);}
  function reset() {
    cancelAnimationFrame(frame);frame=0;
    for(const animation of animations){animation.staticFrame();animation.started=performance.now();}
    requestTick();
  }
  document.querySelectorAll('.fitness-art').forEach(mount);
  document.addEventListener('fitness:mount',event=>mount(event.detail));
  desktop.addEventListener('change',reset);
  reduced.addEventListener('change',reset);
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('resize',()=>{if(!desktop.matches)reset();},{passive:true});

  const cursor=document.createElement('span');
  cursor.className='case-cursor';cursor.setAttribute('aria-hidden','true');
  cursor.innerHTML='<img src="assets/cursor-arrow-white.svg" alt="" width="40" height="40">';
  document.body.append(cursor);
  const stage=document.querySelector('.concept-stage');
  const strip=document.querySelector('.concept-gallery');
  const hide=()=>{cursor.classList.remove('is-visible');stage?.removeAttribute('data-cursor-dir');};
  const pointer={x:0,y:0,active:false};
  let cursorFrame=0;
  function updateCursor(target){
    if(!desktop.matches||!pointer.active){hide();return;}
    const event={clientX:pointer.x,clientY:pointer.y};
    const project=target?.closest('.project');
    if(project){
      stage?.removeAttribute('data-cursor-dir');
      cursor.classList.add('is-project');cursor.classList.remove('is-gallery');
      cursor.style.left=`${event.clientX}px`;cursor.style.top=`${event.clientY}px`;
      cursor.style.setProperty('--cursor-rotation','0deg');cursor.classList.add('is-visible');return;
    }
    cursor.classList.remove('is-project');cursor.classList.add('is-gallery');
    const galleryStage=target?.closest('.concept-stage');
    if(!galleryStage||!strip||strip.classList.contains('is-dragging')){hide();return;}
    const rect=galleryStage.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width;
    const direction=x<.18&&strip.scrollLeft>2?-1:x>.82&&strip.scrollLeft<strip.scrollWidth-strip.clientWidth-2?1:0;
    if(!direction){hide();return;}
    galleryStage.dataset.cursorDir=direction<0?'left':'right';
    cursor.style.left=`${event.clientX}px`;cursor.style.top=`${event.clientY}px`;
    cursor.style.setProperty('--cursor-rotation',direction<0?'-135deg':'45deg');
    cursor.classList.add('is-visible');
  }
  document.addEventListener('pointermove',event=>{
    pointer.active=event.pointerType==='mouse';pointer.x=event.clientX;pointer.y=event.clientY;
    updateCursor(event.target);
  },{passive:true});
  function clearPointer(){pointer.active=false;hide();}
  function refreshCursor(){
    if(cursorFrame)return;
    cursorFrame=requestAnimationFrame(()=>{cursorFrame=0;updateCursor(document.elementFromPoint(pointer.x,pointer.y));});
  }
  document.addEventListener('pointerleave',clearPointer);
  window.addEventListener('blur',clearPointer);
  // Re-evaluate the card under the stationary pointer while page or gallery scrolls.
  window.addEventListener('scroll',refreshCursor,{passive:true,capture:true});
  window.addEventListener('resize',refreshCursor,{passive:true});
  desktop.addEventListener('change',clearPointer);
})();
