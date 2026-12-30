// The boxes page (shell/gx-boxes.js) and the two extra boxes' pictures (PDX). Switches live in the title's prefs: x1 the camera, x2 the place bets.
window.PDX = (function () { 'use strict';
  // a painted picture in media/exp-<box>-<name>.webp is built in as PD_EXP[name]; else this drawing
  var cam = '<svg viewBox="0 0 48 40" class="f" aria-hidden="true"><path d="M4 12h9l4-7h14l4 7h9v24H4z" fill="#8a5a14" stroke="#2a1206" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="23" r="10" fill="#cfeef2" stroke="#2a1206" stroke-width="3"/><circle cx="21" cy="20" r="3" fill="#fff"/></svg>';
  var tile = function (n) { return '<svg viewBox="0 0 48 40" class="f" aria-hidden="true"><rect x="3" y="3" width="42" height="34" rx="7" fill="#0f716d" stroke="#2a1206" stroke-width="3"/><text x="24" y="27" text-anchor="middle" font-family="Lilita,sans-serif" font-size="19" fill="#fff">' + PDW.PL[n] + '</text></svg>'; };
  var pic = function () { return window.PD_EXP && PD_EXP.camera ? '<img alt="" class="f" src="' + PD_EXP.camera + '">' : cam; };
  var card = function (id) {
    if (id === 'cam') return { n: 'The camera', ty: 'One for the whole table', face: pic(), x: 'Set it on an empty slice. The next group that ends a run there pays you 1 coin a pancake, then it goes back.' };
    if (id[0] === 'p') { var n = +id[1]; return { n: PDW.PL[n] + ' place tile', ty: 'One of each, for the whole table', face: tile(n), x: 'Cover a ticket with it: that pancake ends the leg ' + PDW.PL[n] + ', +3. Else \u22121.' }; }
    return { n: 'The base game', ty: 'Always on the table', face: PDW.img(+id[1]), x: PDW.R(+id[1]) + ', one of the five racers.' };
  };
  var B = [
    { b: 'base', n: 'Base box', d: 'The whole race for 3 to 8 seats.', k: null, book: 5, what: 'racers', groups: function () { return [{ k: 'r', l: 'Racers', ids: ['r0', 'r1', 'r2', 'r3', 'r4'] }]; }, p: 'Two waffles, 20 tickets, 40 finish cards, 8 napkins, 8 partner cards, coins and the cup.' },
    { b: 'x1', n: 'The camera', d: 'A new move: catch a big pile in a photo.', k: ['x1'], book: 1, what: 'camera', groups: function () { return [{ k: 'c', l: 'Camera', ids: ['cam'] }]; } },
    { b: 'x2', n: 'Place bets', d: 'A new move: bet who ends 2nd to 5th.', k: ['x2'], book: 4, what: 'tiles', groups: function () { return [{ k: 'p', l: 'Place tiles', ids: ['p2', 'p3', 'p4', 'p5'] }]; } }];
  var page;
  function open() { page = page || GXBOX({ boxes: B, card: card, get: function (k) { return PDT.prefs[k]; }, put: function (k, v) { PDT.prefs[k] = v; }, save: function () { PDT.keep(); }, render: function () { PDT.draw(); }, title: function () { return document.body.dataset.scr === 'title'; }, play: function () { PDT.begin(); } }); page.open(); }
  var NEW = 'pancake-derby-new-boxes';
  // what is new, said once at the table
  async function news(G) {
    try { if (localStorage.getItem(NEW)) return; localStorage.setItem(NEW, '1'); } catch (e) { return; }
    await PDC.win({ t: 'New on the table', b: '<div class="lsn">' + (G.photo !== undefined ? '<div class="pic">' + pic() + '</div><p><b>Camera:</b> set it on an empty slice. Who stops there pays you 1 coin a pancake.</p>' : '') + (G.spare ? '<div class="pic">' + tile(3) + '</div><p><b>Place bet:</b> bet who ends 2nd to 5th. Right +3, wrong \u22121.</p>' : '') + (PDG.cfg().stop ? '' : '<p>Switch them off under Boxes.</p>') + '</div>', f: [['go', 'Play']] });
  }
  return { open: open, news: news, cam: pic, tile: tile };
})();
