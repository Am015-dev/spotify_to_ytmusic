/* ?look=3d: the room behind the door in 3D (trial, off by default). This little piece is all that every player loads: it fetches
   models/room3d.js (three + cast3d.js + room3d.js, joined by build.py) only when the address asks for it. No WebGL or no file: today's table stays. */
(function(){
  if(typeof IS_JSDOM!=='undefined'&&IS_JSDOM||!/[?&]look=3d(&|$)/.test(location.search))return;
  try{const gl=document.createElement('canvas').getContext('webgl2');if(!gl)return;const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){return}
  const s=document.createElement('script');s.src='models/room3d.js?v=@V@';s.async=true;document.head.appendChild(s);
})();
