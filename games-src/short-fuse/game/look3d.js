/* ?look=3d: the bomb as a real machine on the table (trial, off by default). This little piece is all that every player loads:
   it fetches models/bomb3d.js (built from bomb3d.js) only when the address asks for it; three.js is already in the page.
   No WebGL, or the file does not come: today's table stays as it is. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d' || !window.THREE) return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/bomb3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
