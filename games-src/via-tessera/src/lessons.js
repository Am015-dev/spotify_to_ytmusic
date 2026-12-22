// lessons.js: wires the scenario tutor (shell/gx-scenario-tutor.js) to Via Tessera. Scenarios come from window.VTSCN
// (lessons-a.js, lessons-b.js; both optional). ES5. Loaded last, after ui.js.
// Title "Learn to play" and the ? button open the lesson picker (GXST.picker). ?lesson=<id> starts one lesson directly.
(function () {
  'use strict';
  function ready() {
    return typeof VTUI !== 'undefined' && typeof VT !== 'undefined' && typeof G !== 'undefined';
  }
  var go = function () {
    if (!ready()) { setTimeout(go, 200); return; }
    // a lesson is a real game on the real board: never save over the player's game while one runs
    var oSave = save;
    save = function () { if (window.GXST && GXST.active()) return; return oSave.apply(this, arguments); };
    GXST.init({
      game: 'via-tessera',
      scenarios: window.VTSCN || [],
      keepClear: ['.strips', '.hud-r', '.zoom', '.ptop', '#hand', '#acts', '.prow', '#store', '#rivalcard', '.gxst-q'],
      noBtn: true,   // our own Lessons tab sits with the other table tabs
     
      phoneSlot: { after: '.hud-r', before: '.prow', avoid: ['.zoom', '.strips', '#sheet', '#acts', '#undob', '#store'] },
      settled: function () { return !VTUI.UI.busy; }
    });
    // phones: the lesson starts as a one-line chip (goal + tap to open) so the card never covers the map, the trade sheet or Undo/Trade
    addEventListener('gxst', function (e) {
      var t = e.detail && e.detail.type;
      if (innerWidth < 600 && (t === 'start' || t === 'retry')) setTimeout(function () { var b = document.querySelector('.gxst-card .gxst-ib[aria-label="Minimise"]'); if (b) b.click(); }, 0);
    });
    // ?lesson=<id>: start that lesson directly (after the page has loaded, so the title screen does not cover it)
    var m = /[?&]lesson=([^&#]+)/.exec(location.search);
    if (m) {
      var id = decodeURIComponent(m[1]);
      var launch = function () {
        VTUI.startGame('vs', { lvl: 'easy', seed: 3, first: 0 });
        GXST.start(id);
      };
      if (document.readyState === 'complete') setTimeout(launch, 0);
      else addEventListener('load', function () { setTimeout(launch, 0); });
    }
  };
  setTimeout(go, 200);
})();
