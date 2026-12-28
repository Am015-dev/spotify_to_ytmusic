/* Basileia's two short films (global GWFILM; the window is shell/gx-film.js): "Watch how to play" on the title and in Menu > Help.
   Files: games/gloamwar/media. The build leaves V empty while one of the six is missing, and then there is no button. */
var GWFILM = (function () {
  'use strict';
  var V = '@FV@', was = true;
  if (!V) return null;
  return GXFILM({
    id: 'gw-film', v: V, films: [['film1', 'Your first round', '2 minutes'], ['film2', 'The Watch, battle, victory', '2 minutes']], primary: 'btn pri', secondary: 'btn',
    atTitle: function () { return document.getElementById('title').classList.contains('on'); },
    firstGame: function () { var sv = ls('gw-save'); if (sv && sv.G && !sv.G.win && sv.G.first && sv.G.first.stage) resumeGame(); else FG.start(); },   // never over a first game under way
    sound: function (on) { if (on) SND.on = was; else { was = SND.on; SND.on = false; } }
  });
})();
