/* The dungeon as a pop-up book in 3D is the normal look. This little piece is all that is in the page: after the title shows it fetches
   models/look3d.js (three + dungeon3d.js + figures3d.js, joined by build.py). No WebGL, pictures counted out by the processor alone, or the file does not come: the flat table stays.
   Two looks in 3D: candle light (film, the normal one) and bright paper (3d); Settings keeps the choice (hb_set.look).
   ?look=flat keeps the flat table; ?look=film and ?look=3d take that look even where the machine is slow. */
(function () { 'use strict'; var q = new URLSearchParams(location.search).get('look'); window.HBLOOK = { film: q === 'film' || q !== '3d' && HBU.look !== '3d' }; if (q === 'flat') return; if (q === 'film') q = '3d';   /* both looks are one file */
  function fetch3d() { try { var gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: q !== '3d' }); if (!gl) return; var d = gl.getExtension('WEBGL_debug_renderer_info'), chip = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (q !== '3d' && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip)) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
    var s = document.createElement('script'); s.src = 'models/look3d.js?v=@V@'; s.async = true; document.head.appendChild(s); }
  var soon = function () { setTimeout(fetch3d, 250); }; if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
})();
