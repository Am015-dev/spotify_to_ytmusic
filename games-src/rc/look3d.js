/* ?look=3d: the island as a real little island in a moving sea (trial, off by default). This little piece is all that every player loads:
   it fetches models/isle3d.js (three + land3d.js + isle3d.js, joined by build.py) only when the address asks for it.
   No WebGL, or the file does not come: today's table stays as it is. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/isle3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
