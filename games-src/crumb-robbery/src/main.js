/* Start: the title stands at once, the table comes as soon as its first picture is there. */
(function () { 'use strict';
  var open = function () { var v = SceneTable(GAME.$('#stage')); v.changed = GAME.redraw; GAME.setView(v); };
  (function () {   // paper made by code: fibres, spots and a little cloudiness, one tile for every card
    var c = document.createElement('canvas'), x = c.getContext('2d'), i, n = 200; c.width = c.height = n * 2; x.scale(2, 2); x.fillStyle = '#d9c294'; x.fillRect(0, 0, n, n); for (i = 0; i < 60; i++) { var r = 12 + Math.random() * 34, a = Math.random() * n, b = Math.random() * n, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, i % 2 ? 'rgba(120,78,30,.09)' : 'rgba(255,240,200,.12)'); g.addColorStop(1, 'rgba(120,78,30,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
    for (i = 0; i < 900; i++) { var p = Math.random() * n, q = Math.random() * n, w = Math.random() * 6.3, l = 2 + Math.random() * 6; x.strokeStyle = i % 3 ? 'rgba(96,60,24,.10)' : 'rgba(255,248,222,.22)'; x.lineWidth = .3 + Math.random() * .5; x.beginPath(); x.moveTo(p, q); x.quadraticCurveTo(p + l * Math.cos(w), q + l * Math.sin(w), p + 1.6 * l * Math.cos(w + .5), q + 1.6 * l * Math.sin(w + .5)); x.stroke(); }
    document.documentElement.style.setProperty('--paper', 'url(' + c.toDataURL('image/webp', .8) + ')'); })();
  GAME.keep(); GAME.title(); document.fonts.load('20px Bree').finally(open);
  addEventListener('pagehide', function () { if (GAME.S.view) { GAME.S.view.close(); GAME.S.view = null; } }); addEventListener('pageshow', function (e) { if (e.persisted && !GAME.S.view) open(); });
})();
