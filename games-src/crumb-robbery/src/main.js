/* Start: paper or live 3D (the shared decision stands in shell/gx-look3d.js). Leaving the page gives the graphics back. */
var LOOK3D = (function () { 'use strict';
  var stage = GAME.$('#stage'), paper = function () { GAME.setView(FlatTable(stage)); }, live = function () { try { GAME.setView(CrumbTable3D(stage, function () { GXL3.lost(); paper(); })); GXL3.run(paper, function () { return LOOP.busy; }); } catch (e) { console.warn('3D table: ' + e.message); GXL3.lost(); paper(); } };
  function pick() { if (GAME.prefs.look === 'flat') return paper(); if (GXL3.state === 'ready') return live(); if (GXL3.state === 'loading') return; if (!GXL3.start({ id: 'crumb-robbery', on: true, src: 'stage3d.js?v=@V@', flat: paper, ready: live })) paper(); }
  GAME.keep(); GAME.title(); document.fonts.load('20px Bree').finally(pick);
  addEventListener('pagehide', function () { if (GAME.S.view && !GAME.S.view.flat) { GAME.S.view.close(); GAME.S.view = null; } }); addEventListener('pageshow', function (e) { if (e.persisted && !GAME.S.view) pick(); });
  return pick;
})();
