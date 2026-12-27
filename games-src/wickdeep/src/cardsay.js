// cardsay: on a phone the card I just picked is written out in full words over the foot of the board, before I press Go.
(function () {
  'use strict';
  var box = document.createElement('button'); box.type = 'button'; box.id = 'cardsay'; box.hidden = true; $('board').appendChild(box);
  var shut = null;
  box.addEventListener('click', function (e) { e.stopPropagation(); shut = UI.det; box.hidden = true; });
  function say() {
    box.hidden = true;
    if (!(G && !G.done && !UI.busy && G.ask && G.ask.h === 'sel' && window.matchMedia('(max-width:700px)').matches)) { shut = null; return; }
    var id = UI.det; if (!id || id === shut || !Object.keys(UI.sel).some(function (h) { return !G.sel[h] && UI.sel[h].indexOf(id) >= 0; })) return;
    shut = null; var c = D.CARD[id];
    box.innerHTML = '<b>' + esc(c.n) + ' \u00b7 ' + c.i + '</b><span><i>Top:</i> ' + esc(halfWords(c.top)) + '</span><span><i>Bottom:</i> ' + esc(halfWords(c.bot)) + '</span><small>Tap to close</small>';
    box.hidden = false;
  }
  var rd = renderDock; renderDock = function () { rd(); say(); };
  var rf = refresh; refresh = function () { rf(); say(); };
})();
