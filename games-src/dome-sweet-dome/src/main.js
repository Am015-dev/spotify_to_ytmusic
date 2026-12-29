// main.js: the page wakes up. The table is there before the 3D is; three.js comes after the first picture.
(function () { 'use strict';
function boot() { DSDTitle.use(); DSDShow.layout(); DSDTitle.open(); if (!DSDTitle.prefs.three || /[?&]flat=1/.test(location.search)) return; var s = document.createElement('script'); s.src = 'three.min.js'; s.onload = function () { var g = document.createElement('script'); g.textContent = document.getElementById('three-src').textContent; document.body.appendChild(g); DSDTitle.table3d(); }; document.body.appendChild(s); }
var w; addEventListener('resize', function () { clearTimeout(w); w = setTimeout(function () { var L = DSDShow.layout(), S = DSDGame.S; if (window.DSDStage && DSDStage.on) S && DSDStage.resize(L); if (!S && document.querySelector('#win').hidden) DSDTitle.open(); if (S) { DSDShow.all(); DSDHand.draw(); } DSDTitle.board(); }, 160); });
addEventListener('pagehide', function () { DSDSound.rest(); if (window.DSDStage && DSDStage.on) DSDStage.stop(); }); addEventListener('pageshow', function (e) { if (e.persisted) DSDTitle.table3d(); });
Promise.race([Promise.all([document.fonts.load('900 20px litho'), document.fonts.load('700 20px tape')]), new Promise(function (ok) { setTimeout(ok, 1500); })]).then(boot, boot);
})();
