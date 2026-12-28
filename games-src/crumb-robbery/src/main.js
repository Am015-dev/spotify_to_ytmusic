/* Start: the title stands at once, the table comes as soon as its first picture is there. */
(function () { 'use strict';
  var open = function () { var v = SceneTable(GAME.$('#stage')); v.changed = GAME.redraw; GAME.setView(v); };
  GAME.keep(); GAME.title(); document.fonts.load('20px Bree').finally(open);
  addEventListener('pagehide', function () { if (GAME.S.view) { GAME.S.view.close(); GAME.S.view = null; } }); addEventListener('pageshow', function (e) { if (e.persisted && !GAME.S.view) open(); });
})();
