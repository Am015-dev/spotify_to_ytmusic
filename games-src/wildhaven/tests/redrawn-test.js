// Redrawn Maps (content/x6.json): 8 maps, their spaces, borders, powers, and computer games on each.
'use strict';
var assert = require('assert');
var D = require('../src/data.js'); var WH = require('../src/engine.js'), AI = require('../src/ai.js'), M = require('../src/map.js');
var F = require('../content/x6.json');
var n = 0; function t(name, f) { f(); n++; console.log('PASS ' + name); }
function newG(o) { return WH.newGame(Object.assign({ players: 2, seats: [{ ai: 'easy', name: 'a' }, { ai: 'easy', name: 'b' }], seed: 7, sets: { redrawn: 1 } }, o)); }
t('R0 count: 8 maps in the table, the game and the facts', function () { assert.strictEqual(D.redrawnMaps.length, 8); assert.strictEqual(F.maps.length, 8); assert.deepStrictEqual(F.maps.map(function (m) { return m.id; }), D.redrawnMaps.map(function (m) { return m.id; })); });
F.maps.forEach(function (f) {
  t('R-' + f.id + ' spaces, borders, power', function () {
    var I = M.info(f.id), by = function (c) { return I.keys.filter(function (k) { return I.cells[k].t === c && !(I.m.extra || {})[k]; }).length; };
    assert.strictEqual(by('R'), f.rock); assert.strictEqual(by('W'), f.water); assert.strictEqual(by('2'), f.upgradeOnly);
    assert.strictEqual(Object.keys(I.m.bonus).length, f.bonusSpaces); assert.strictEqual(I.m.ability, f.power);
    Object.keys(I.m.bonus).forEach(function (k) { assert(I.buildable(k), 'bonus on a space nobody can build on: ' + k); });
    assert(Object.keys(I.border).length >= 15);
    var G = newG({ map: f.id, maps: [f.id, f.id] });
    assert.strictEqual(G.pl[0].map, f.id); assert(WH.API.legalPlacements(G, 0, 'enc1').length > 0, 'no first space');
    assert(WH.API.legalPlacements(G, 0, 'enc1').every(function (cs) { return I.border[cs[0]]; }), 'first building not on the border');
  });
});
t('R9 the old maps are unchanged', function () { assert.strictEqual(M.info('C').m.rows[0], '.RRR.....'); assert.strictEqual(M.info('C').m.name + ' II', M.info('C2').m.name); });
// 20 computer games, every redrawn map in play, all extras on: no error, no endless game
t('R10 20 computer games', function () {
  var ids = D.redrawnMaps.map(function (m) { return m.id; });
  for (var i = 0; i < 20; i++) {
    var np = 2, maps = [], seats = [];
    for (var s = 0; s < np; s++) { maps.push(ids[(i * 2 + s) % 8]); seats.push({ ai: 'easy', name: 'p' + s }); }
    var G = WH.newGame({ players: np, seats: seats, seed: 9100 + i, map: maps[0], maps: maps, sets: { redrawn: 1, maps: 1, guests: 1 } }), k = 0;
    while (!G.over && k++ < 9000) WH.apply(G, AI.choose(G, 'easy'));
    assert(G.over, 'game ' + i + ' did not end on ' + maps.join());
  }
});
console.log(n + ' tests PASS');
