/* ?look=3d: the sea round the card table in 3D (trial, off by default). This little piece is all that every player loads: it fetches
   models/sea3d.js (three + seathings3d.js + sea3d.js, joined by build.py) only when the address asks for it. No WebGL, or the file does not
   come: today's table stays. The styles count only while html.sea3 is on, and that is only once the sea has been drawn. */
(function () { 'use strict';
  if (new URLSearchParams(location.search).get('look') !== '3d') return;
  try { var gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return; }
  // the big-screen zoom (shell/gx-wide.js) counts the wooden table as content: without it the page looked empty, and grew and shrank in the middle of a trick
  document.documentElement.setAttribute('data-gx-wide', 'off');
  var c = document.createElement('style'); c.textContent = '#bd>#sea3#sea3{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .5s}html.sea3 #bd>#sea3#sea3{opacity:1}#bd:has(#start:not([hidden]))>#sea3#sea3{display:none}' +
    'html.sea3 #bd>#tbl{visibility:hidden}html.sea3 #tpad{visibility:hidden!important}html.sea3 #lead.on{background:none}html.sea3 #lead.on>span:last-child{background:rgba(6,20,40,.86);color:#fff;border-radius:7px;padding:1px 8px}' +
    'html.sea3 .tslot:not(:has(.tc)):not(.turn){background:rgba(6,20,40,.28)}@media (prefers-reduced-motion:reduce){#sea3{transition:none}}'; document.head.appendChild(c);
  var s = document.createElement('script'); s.src = 'models/sea3d.js?v=@SEA3V@'; s.async = true; document.head.appendChild(s);
})();
