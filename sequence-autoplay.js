/* One-shot, muted introduction: no click or scroll required, never gates page content. */
(() => {
 const video=document.getElementById('hero-intro');
 const fallback=document.getElementById('hero-final-pose');
 const toggle=document.getElementById('intro-toggle');
 const replay=document.getElementById('intro-replay');
 if(!video||!fallback||!toggle||!replay)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const small=matchMedia('(max-width: 800px)');
 const root='assets/hero-sequence/autoplay/';
 /* On narrow screens the hero is a short, silent visual animation, not a
    media player. Use three small JPEG sprite sheets so browser video
    autoplay restrictions and slow video startup do not block the intro. */
 if(small.matches){
  const art=video.parentElement;
  const canvas=document.createElement('canvas');
  canvas.className='sequence-mobile-intro';canvas.width=640;canvas.height=360;
  canvas.hidden=true;canvas.setAttribute('aria-hidden','true');art.append(canvas);
  const ctx=canvas.getContext('2d',{alpha:false});
  if(ctx){
   const firstPose=video.poster, finalPose=fallback.getAttribute('src');
   const frameCount=83, fps=18, sheetFrames=30, cols=6;
   const sheets=[];let loading=null, state='idle', generation=0, raf=0;
   let elapsed=0,lastTime=0,drawn=-1,failed=false;
   function buttons(label,action){
    toggle.hidden=!label; if(label)toggle.textContent=label;
    replay.hidden=!action;if(action)replay.textContent=action;
   }
   function still(completed){
    cancelAnimationFrame(raf);raf=0;generation++;state='idle';
    video.pause();video.hidden=true;canvas.hidden=true;fallback.hidden=false;
    if(fallback.getAttribute('src')!==finalPose)fallback.src=finalPose;
    buttons(null,completed?'Replay animation ↺':'Play animation ▶');
   }
   function loadAll(){
    if(loading)return loading;
    loading=Promise.all([1,2,3].map(n=>new Promise((resolve,reject)=>{
     const img=new Image();img.decoding='async';
     img.onload=()=>resolve(img);img.onerror=reject;
     img.src=root+'mobile-sprite-0'+n+'.jpg';
    }))).then(images=>{sheets.push(...images);return images;}).catch(error=>{loading=null;throw error;});
    return loading;
   }
   function draw(frame){
    if(frame===drawn)return;
    const tile=frame%sheetFrames, sheet=sheets[Math.floor(frame/sheetFrames)];
    ctx.drawImage(sheet,(tile%cols)*640,Math.floor(tile/cols)*360,640,360,0,0,640,360);
    drawn=frame;
   }
   function tick(now){
    if(state!=='playing')return;
    if(lastTime)elapsed+=Math.min(120,now-lastTime);
    lastTime=now;
    const frame=Math.floor(elapsed*fps/1000);
    if(frame>=frameCount){still(true);return;}
    draw(frame);raf=requestAnimationFrame(tick);
   }
   function resume(){
    state='playing';lastTime=0;buttons('Pause animation',null);
    raf=requestAnimationFrame(tick);
   }
   function begin(){
    const current=++generation;cancelAnimationFrame(raf);raf=0;
    if(failed){
     state='native';video.hidden=false;canvas.hidden=true;fallback.hidden=true;
     video.muted=true;video.defaultMuted=true;
     if(!video.getAttribute('src'))video.src=root+'robot-intro-720p.mp4';
     try{video.currentTime=0;}catch(_){}
     buttons('Pause animation',null);
     video.play().catch(()=>still(false));return;
    }
    state='loading';elapsed=0;lastTime=0;drawn=-1;video.hidden=true;
    canvas.hidden=true;fallback.src=firstPose;fallback.hidden=false;
    buttons('Skip animation',null);
    loadAll().then(()=>{
     if(current!==generation||state!=='loading')return;
     draw(0);canvas.hidden=false;fallback.hidden=true;resume();
    }).catch(()=>{if(current===generation){failed=true;still(false);}});
   }
   toggle.addEventListener('click',()=>{
    if(state==='loading'){still(false);return;}
    if(state==='playing'){cancelAnimationFrame(raf);state='paused';buttons('Play animation ▶',null);return;}
    if(state==='paused'){resume();return;}
    if(state==='native'){if(video.paused){video.play().catch(()=>still(false));buttons('Pause animation',null);}else{video.pause();buttons('Play animation ▶',null);}}
   });
   replay.addEventListener('click',begin);
   video.addEventListener('ended',()=>{if(state==='native')still(true);});
   video.addEventListener('error',()=>{if(state==='native')still(false);});
   document.addEventListener('visibilitychange',()=>{lastTime=0;});
   const onReduced=()=>{if(reduced.matches)still(false);};
   if(reduced.addEventListener)reduced.addEventListener('change',onReduced);else if(reduced.addListener)reduced.addListener(onReduced);
   if(reduced.matches||(navigator.connection&&navigator.connection.saveData))still(false);
   else begin();
   return;
  }
 }
 let request=0,timer=0,canReplay=true;
 function clearTimer(){clearTimeout(timer);timer=0;}
 function showStill(){
  clearTimer(); video.pause(); video.hidden=true; fallback.hidden=false;
  toggle.hidden=true; replay.hidden=!canReplay;
 }
 function source(){
  if(video.getAttribute('src'))return;
  video.src=root+(small.matches?'robot-intro-720p.mp4':'robot-intro-1080p.mp4');
  video.muted=true; video.defaultMuted=true;
 }
 function play(restart){
  const id=++request;
  clearTimer(); source(); fallback.hidden=true; video.hidden=false;
  if(restart){try{video.currentTime=0;}catch(_){}}
  toggle.hidden=false;toggle.textContent='Pause animation';replay.hidden=true;
  // If the network or autoplay policy blocks the clip, don't leave a blank intro.
  timer=setTimeout(()=>{if(id===request&&video.currentTime<.08){++request;showStill();}},3000);
  video.play().catch(()=>{if(id===request)showStill();});
 }
 video.addEventListener('playing',()=>{if(video.hidden)return;clearTimer();fallback.hidden=true;toggle.hidden=false;toggle.textContent='Pause animation';replay.hidden=true;});
 video.addEventListener('pause',()=>{if(!video.ended&&!video.hidden){toggle.hidden=false;toggle.textContent='Play animation';}});
 video.addEventListener('ended',()=>{++request;showStill();});
 video.addEventListener('error',()=>{++request;showStill();});
 toggle.addEventListener('click',()=>{if(video.paused)play(false);else{++request;clearTimer();video.pause();}});
 replay.addEventListener('click',()=>play(true));
 reduced.addEventListener('change',()=>{if(reduced.matches){++request;showStill();}});
 if(reduced.matches||navigator.connection?.saveData){showStill();}
 else{play(false);}
})();
