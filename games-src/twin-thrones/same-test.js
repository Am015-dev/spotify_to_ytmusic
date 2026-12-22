// Twin Thrones: with every add-on switched off the game is move for move the one of 22 Dec 2026, before the add-ons were built. node same-test.js; exit 1 on failure.
var E = require('./src/engine.js'), AI = require('./src/ai.js'), crypto = require('crypto');
var WANT = process.argv[2] === '--print' ? null : require('./same-test.json'), out = [];
for (var s = 1; s <= 24; s++) {
  var o = { seed: s * 31 }; if (s % 6 === 0) o.rule = { coins: 5, open: 1, sell: 1 };
  var G = E.newGame(o), h = crypto.createHash('md5'), k = 0, lv = s % 8 === 0 ? 'normal' : s % 2 ? 'easy' : 'hint', rng = function () { return E.rnd(G); };
  h.update(JSON.stringify(G)); while (!G.over && k++ < 300) { var m = AI.pick(G, lv, rng); h.update(JSON.stringify(m)); E.apply(G, m); h.update(JSON.stringify(G)); }
  out.push(h.digest('hex'));
}
if (!WANT) { console.log(JSON.stringify(out)); process.exit(0); }
var bad = out.filter(function (x, i) { return x !== WANT[i]; }).length;
console.log(bad ? 'FAIL same-test: ' + bad + ' of ' + out.length + ' games differ' : 'PASS same-test: ' + out.length + ' games are the same'); process.exit(bad ? 1 : 0);
