/* Clockwork Cadets: starts the page. ?mission= &level= &seats= &me= &seed= opens a game at once; ?look=flat|3d, ?fast=1. */
(function () { 'use strict';
  var Q = CCTable.Q, s = CCTable.U.set; if (Q.get('look') === 'flat' || Q.get('look') === '3d') s.look = Q.get('look'); document.getElementById('menu').innerHTML = CCPics.icon('menu'); document.getElementById('menu').dataset.a = 'menu'; CCBoard.flat = s.look !== '3d';
  CCBoard.start(document.getElementById('yard'), CC_ENGINE.init({ mission: 1, level: 'easy', cadets: ['okko', 'dorrit', 'fenja', 'wexley'], seed: 5 })); CCDock.start(); var o = {}; ['mission', 'seats'].forEach(function (k) { if (Q.get(k)) o[k] = +Q.get(k); }); ['level', 'me'].forEach(function (k) { if (Q.get(k)) o[k] = Q.get(k); });
  if (Q.get('mission')) CCTable.begin(o); else CCTitle.show(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(CCDock.fit);
})();
