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
      if (t === 'start' || t === 'retry') $('#start').hidden = true;
      if (innerWidth < 600 && (t === 'start' || t === 'retry')) setTimeout(function () { var b = document.querySelector('.gxst-card .gxst-ib[aria-label="Minimise"]'); if (b) b.click(); }, 0);
    });
    var seen = '';
    setInterval(function () {
      var st = lessonStep(), t = st && document.querySelector(st[0]), r = t && t.getBoundingClientRect(), now = GXST_LESSON() ? (r ? st[0] + st[1] + (r.left | 0) + ',' + (r.top | 0) : '-') : '';
      if (now !== seen) { seen = now; if (now) placeFinger(); else showFinger(null); }
    }, 250);
    // a tap on open sea or on the wrong card says why, and what to tap instead
    document.addEventListener('click', function (e) {
      var s = GXST_LESSON(), st = lessonStep(), hit = e.target.closest && e.target.closest('#map, #hand .cd');
      if (!st || !hit || (hit.id === 'map' && e.target.closest('.col,[data-r],[data-c],[data-p]'))) return;
      var t = document.querySelector(st[0]); if (!t || t.contains(e.target) || e.target.contains(t)) return;
      setTimeout(function () { banner(s.no + ' ' + st[1], t); }, 0);
    }, true);
    addEventListener('gxst', function (e) { var t = e.detail && e.detail.type; if (t === 'win' || t === 'fail') { closeSheet(); hideNote(); showFinger(null); if (t === 'win') { VTUI.UI.lessonDone = true; renderPrompt(); } } });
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
