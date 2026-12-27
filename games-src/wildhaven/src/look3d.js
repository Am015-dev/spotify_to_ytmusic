/* ?look=3d: the zoo map as a model in 3D (trial, off by default). This little piece is all that every player loads: it fetches models/zoo3d.js
   (three + clay3d.js + zoo3d.js + place3d.js + valley3d.js, joined by build.py) only when the address asks for it. No WebGL, or no file: today's map stays. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/zoo3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
