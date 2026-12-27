/* ?look=3d: the table as a sunlit tile workshop (off by default). This small piece is all that every player loads: it fetches
   models/workshop3d.js (kit3d.js + workshop3d.js, joined by build.py) only when the address asks for it. No WebGL or no file: today's table stays. */
(function(){if(typeof THREE==='undefined'||!BF.on||new URLSearchParams(location.search).get('look')!=='3d')return;
  const s=document.createElement('script');s.src='models/workshop3d.js?v=@V@';s.async=true;document.head.appendChild(s)})();
