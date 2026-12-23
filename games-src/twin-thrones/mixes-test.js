// Every mix of the add-on boxes the books allow: each alone, every pair, all, none and 100 random mixes, 2 computer games each (one of them random moves), rules checked after every move.
// Also: a box that is off leaves nothing in the game. node mixes-test.js [random mixes=100]; exit 1 on failure. Runs on all cores.
var cp = require('child_process'), os = require('os'), CPU = os.cpus().length, R = +process.argv[2] || 100;
var E = require('./src/engine.js'), AI = require('./src/ai.js'), D = require('./src/boxes.js'), K = ['x1', 'x2', 'x3', 'x4', 'x6', 'x7'], L = [], seed = 77;
function add(a) { a = a.slice().sort(); if (a.indexOf('x7') >= 0 && a.indexOf('x6') < 0) a.push('x6'); var s = a.sort().join(); if (L.indexOf(s) < 0 || L.length > 60) L.push(s); }
add([]); K.forEach(function (k, i) { add([k]); K.slice(i + 1).forEach(function (j) { add([k, j]); }); }); add(K); ['x1', 'x2', 'x4'].forEach(function (k) { add(['x5', k]); }); add(['x5']); add(['x1', 'x2', 'x4', 'x5']);
var fixed = L.length; while (L.length < fixed + R) { var a = []; K.concat('x5').forEach(function (k) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; if (seed >> 16 & 1) a.push(k); }); if (a.indexOf('x5') >= 0) a = a.filter(function (k) { return !/x[367]/.test(k); }); if (a.indexOf('x7') >= 0 && a.indexOf('x6') < 0) a.push('x6'); L.push(a.sort().join()); }
function off(G, x) {   // what a missing box must not leave behind
  var ids = JSON.stringify(G), bad = [];
  D.XWONDERS.concat(D.XTOKENS, D.XCARDS, D.PLOTS).forEach(function (c) { if (c.x && !x[c.x] && ids.indexOf('"' + c.id + '"') >= 0) bad.push(c.id); });
  if (!x.x3 && (G.gods || G.players[0].gods)) bad.push('gods'); if (!x.x6 && (G.halls || G.plots || G.players[0].plots)) bad.push('halls'); if (!x.x5 && G.lead) bad.push('leader');
  if (x.x3 && G.decks[3].some(function (id) { return D.BYID[id].guild; })) bad.push('guild with the gods'); if (G.decks[1].length !== (x.x6 ? 25 : 20) && G.phase === 'draft') bad.push('deck of ' + G.decks[1].length);
  return bad;
}
if (process.argv[3] === undefined) {
  var left = CPU, fail = 0, sum = 0; console.log(fixed + ' fixed and ' + R + ' random mixes');
  for (var c = 0; c < CPU; c++) cp.fork(__filename, [R, c]).on('message', function (m) { sum += m.n; }).on('exit', function (x) { if (x) fail = 1; if (!--left) { console.log((fail ? 'FAIL' : 'PASS') + ' mixes-test: ' + sum + ' games'); process.exit(fail); } });
} else {
  var n = 0, err = 0;
  L.forEach(function (s, i) {
    if (i % CPU !== +process.argv[3]) return; var x = {}; s.split(',').filter(Boolean).forEach(function (k) { x[k] = 1; });
    for (var g = 0; g < 2; g++) {
      var G = E.newGame({ seed: 1000 + i * 2 + g, x: x }), k = 0, rng = function () { return E.rnd(G); }, why = off(G, x).join();
      try { while (!G.over && k++ < 900 && !why) { var M = E.validMoves(G), p = E.sideToAct(G); if (!M.length) { why = 'no move'; break; } E.apply(G, g && p === 0 ? M[Math.floor(rng() * M.length)] : AI.pick(G, p ? 'normal' : 'easy', rng)); why = E.checkInvariants(G).join(); } } catch (e) { why = e.stack.split('\n').slice(0, 2).join(' '); }
      n++; if (!why && !G.over) why = 'never ends'; if (!why) why = off(G, x).join(); if (why) { err++; console.log('FAIL [' + s + '] game ' + g + ': ' + why); }
    }
  });
  process.send({ n: n }); process.exitCode = err ? 1 : 0; process.disconnect();
}
