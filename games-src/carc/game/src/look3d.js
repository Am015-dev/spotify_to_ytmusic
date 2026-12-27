/* ?look=3d: the valley as real country in 3D (trial, off by default). This little piece is all that every player loads: it fetches models/land3d.js
   (country3d.js + land3d.js, joined by build.py; three.js is in the page already) only when the address asks for it. No WebGL, or the file does not come: today's table stays. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d' || typeof THREE === 'undefined') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/land3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
