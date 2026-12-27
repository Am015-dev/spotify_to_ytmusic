/* ?look=3d: the restaurant in 3D (trial, off by default). This little piece is all that every player loads: it fetches models/belt3d.js
   (three + dishes3d.js + belt3d.js, joined by build.py) only when the address asks for it. No WebGL, no painted table, or no file: today's table stays. */
(function () {
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  var s = document.createElement('script'); s.src = 'models/belt3d.js?v=@V@'; s.async = true; document.head.appendChild(s);
})();
