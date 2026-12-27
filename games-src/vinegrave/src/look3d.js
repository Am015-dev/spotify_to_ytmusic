/* ?look=3d: the island and the climb in 3D (trial, off by default). This little piece is all that every player loads:
   it fetches models/island3d.js (three + places3d.js + island3d.js, joined by build.py) only when the address asks for it.
   No WebGL, or the file does not come: today's chart stays as it is. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/island3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
