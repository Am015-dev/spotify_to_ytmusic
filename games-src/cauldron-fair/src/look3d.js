/* ?look=3d: my cauldron as a real pot at the fair (trial, off by default). This little piece is all that every player loads: it fetches
   models/pot3d.js (three + fair3d.js + chips3d.js + pot3d.js, joined by build.py) only when the address asks for it.
   No WebGL, or the file does not come: today's painted cauldron stays as it is. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/pot3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
