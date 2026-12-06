/* Close the optional gallery cleanly and reveal direct links into details. */
(() => {
 const more=document.querySelector('.gallery-more');
 if(more)more.addEventListener('toggle',()=>{if(!more.open)more.querySelectorAll('video').forEach(v=>v.pause());});
 function revealHash(){
  if(!location.hash)return;
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return;}
  const target=document.getElementById(id);if(!target)return;
  let parent=target.parentElement,changed=false;
  while(parent){if(parent.tagName==='DETAILS'&&!parent.open){parent.open=true;changed=true;}parent=parent.parentElement;}
  if(changed)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 addEventListener('hashchange',revealHash);
 revealHash();
})();
