/* ?look=3d: my estate as real land in 3D (trial, off by default). Every player loads only these few lines; models/estate3d.js (three.js + estate3d.js,
   joined by build.py) is fetched when the address asks for it. No WebGL, no file, lost context: EST3 stays empty and the flat estate stays. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/estate3d.js?v=@V3@'; s.async = true; s.onload = function () { if (window.UI && UI.redraw) UI.redraw(); }; document.head.appendChild(s);
})();
