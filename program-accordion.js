/* Native disclosures work without scripts. Also stop embedded videos and
   preserve single-open behavior on browsers lacking details[name]. */
(() => {
 const panels=[...document.querySelectorAll('#programs .program-list > .program-details')];
 panels.forEach(panel=>panel.addEventListener('toggle',()=>{
  if(panel.open){
   panels.forEach(other=>{if(other!==panel&&other.open)other.open=false;});
  }else{
   panel.querySelectorAll('video').forEach(video=>video.pause());
  }
 }));
})();
