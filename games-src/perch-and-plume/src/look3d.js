/* ?look=3d: my reserve as three terraces of one landscape, the feeder as a little tower (trial, off by default). This piece is all that every player loads:
   it fetches models/look3d.js (three + sprite3d.js + reserve3d.js, joined by build.py) only when the address asks for it. No WebGL or no file: today's table stays. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/look3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
