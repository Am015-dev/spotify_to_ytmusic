// The line of the staged first game gives a true reason, 12 words at most, never the same twice in a row. node reason-test.js; exit 1 on failure.
var E = require('./src/engine.js'), D = require('./src/data.js'), F = require('./src/first.js'), bad = {}, kinds = {}, seen = 0, repeats = 0;
function fail(m) { bad[m] = (bad[m] || 0) + 1; }
function words(t) { return t.split(/\s+/).filter(function (w) { return /[a-z0-9]/i.test(w); }).length; }
for (var s = 1; s <= 150; s++) {
  var G = F.newGame(s), a = s * 7919, guard = 0, age = 1, said = [], last = null, rnd = function () { a = (a * 48271) % 2147483647; return a / 2147483647; };
  while (!G.over && guard++ < 300) {
    if (G.age !== age) { age = G.age; said = []; last = null; }
    if (E.sideToAct(G) !== 0) { E.apply(G, F.rival(G, age, function () { return E.rnd(G); })); continue; }
    var M = E.validMoves(G), open = E.available(G).map(function (x) { return D.BYID[x.id]; });
    if (!G.pend.length) {
      F.reasons(G, age).forEach(function (r) {
        kinds[r.k] = (kinds[r.k] || 0) + 1; if (words(r.text) > 12) fail('over 12 words: ' + r.text);
        var c = open.filter(function (x) { return r.text.indexOf(x.nm) >= 0; })[0], m = c && M.filter(function (x) { return x.t === 'build' && G.pyr[x.i].id === c.id; })[0];
        if (/pair|symbol|good|rival|red|gap|coins|cheap/.test(r.k) && !m) { fail(r.k + ' names no card I can build: ' + r.text); return; }
        if (!m) return; var g = E.clone(G); E.apply(g, m);
        if (r.k === 'pair' && !(g.pend[0] && g.pend[0].type === 'token')) fail('no bonus: ' + r.text);
        if (r.k === 'symbol' && Object.keys(E.sciCounts(g, 0)).length !== +r.text.match(/symbol (\d)/)[1]) fail('wrong symbol count: ' + r.text);
        if ((r.k === 'red' || r.k === 'war') && !g.over && g.mil - G.mil !== +r.text.match(/(\d) step/)[1]) fail('wrong steps: ' + r.text);
        if (r.k === 'cheap' && g.players[0].coins < G.players[0].coins) fail('not free: ' + r.text);
        if (r.k === 'good' && E.fixedProd(G, 0)[Object.keys(c.prod)[0]]) fail('I make it already: ' + r.text);
      });
      var r = F.reason(G, age, last, said); seen++; if (last && last.text === r.text && r.k !== 'lose') repeats++;   // a game about to be lost is said again said.push(r.text); last = r;
    }
    var mv = M[Math.floor(rnd() * M.length)];
    if (mv.i != null) { var t = F.comment(G, mv); if (words(t) > 12) fail('comment over 12 words: ' + t); if (mv.t === 'discard' && t.indexOf(D.BYID[G.pyr[mv.i].id].nm) < 0) fail('comment about another card: ' + t); }
    E.apply(G, mv);
  }
}
if (repeats) fail('same line on two turns in a row: ' + repeats);
if (seen < 1500) fail('only ' + seen + ' turns seen');
console.log('turns ' + seen + ', kinds ' + JSON.stringify(kinds)); Object.keys(bad).slice(0, 12).forEach(function (k) { console.log('FAIL ' + k + ' (' + bad[k] + ')'); });
console.log(Object.keys(bad).length ? 'FAIL reason-test' : 'PASS reason-test'); process.exit(Object.keys(bad).length ? 1 : 0);
