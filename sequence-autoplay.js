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
