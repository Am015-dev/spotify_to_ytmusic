/* Wildhaven's two short films (global WHV; the window is shell/gx-film.js): "Watch how to play" on the title and in Menu > Settings > Help.
   Files: games/wildhaven/media (recorded by film/make-film.js). */
var WHV = GXFILM({
  id: 'wh-film', v: '@FV@', films: [['film1', 'Your first turns', '2 minutes'], ['film2', 'Cards, partners, projects', '1 minute']], primary: 'wh-primary', secondary: 'wh-sec',
  atTitle: function () { var T = document.getElementById('wh-title'); return !!T && !T.hidden; },
  firstGame: function () { WHP.firstGame(); },
  sound: function (on) {   // the game is quiet while the panel is open
    try { WHSFX.ambient(on && !document.body.classList.contains('wh-titleon')); } catch (e) { }
    try { GA.duckTo(on ? 1 : 0); } catch (e) { }
  }
});
