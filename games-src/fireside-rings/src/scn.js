// Fireside Rings for the test tools (shell/gx-scenario.js): how to open the board without playing.
(function () {
  if (!window.GXS) return;
  GXS.boardOpen = function () { FRO.go(function () { FRP.start(FRO.game()); }); };
})();
