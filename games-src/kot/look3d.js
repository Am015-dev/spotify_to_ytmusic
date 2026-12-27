/* ?look=3d: the comic city (trial, off by default). This little piece is all that every player loads: it fetches models/arena3d.js
   (arena3d.js, written there by build.py) only when the address asks for it, once today's arena stands. No WebGL or no file: today's arena stays. */
(function(){
  if(new URLSearchParams(location.search).get('look')!=='3d')return;
  /* the old city's own models and photographs are not needed: their downloads wait, and go on only if the new city does not come (late) */
  const load=GXGLB.load,held=[];GXGLB.load=u=>new Promise((ok,no)=>held.push(()=>load.call(GXGLB,u).then(ok,no)));V3.portraitsDone=true;
  const late=()=>{GXGLB.load=load;held.splice(0).forEach(f=>f());V3.portraitsDone=false;makePortraits()};
  const t=setInterval(()=>{if(document.body.classList.contains('flat3'))clearInterval(t);if(!V3.on)return;clearInterval(t);
    const s=document.createElement('script');s.src='models/arena3d.js';s.async=true;s.onerror=late;document.head.appendChild(s)},40);
  window.LOOK3D={late};
})();
