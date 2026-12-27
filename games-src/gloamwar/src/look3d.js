/* ?look=3d: the war on a relief map (trial, off by default). This little piece is all that every player loads: it fetches models/war3d.js
   (three + relief3d.js + war3d.js, joined by build.py) only when the address asks for it. PC.bare = the painted board leaves out what will stand on it.
   No WebGL, no file, lost context: PC.no3d() gives back today's board. */
(function () { 'use strict';
  if (!window.PC || !PC.on || new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  PC.bare = 1; PC.no3d = function () { if (!PC.bare) return; PC.bare = 0; Object.keys(PC.boards || {}).forEach(function (k) { delete PC.boards[k]; }); if (window.G && document.getElementById('land')) { MV.draw(); render(); } };
  var s = document.createElement('script'); s.src = 'models/war3d.js?v=@V@'; s.async = true; s.onerror = PC.no3d; document.head.appendChild(s);
})();
