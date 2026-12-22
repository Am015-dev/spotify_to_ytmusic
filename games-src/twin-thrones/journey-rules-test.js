// The own rules and playing styles of the journey: one check per rule, whole games with every rule, and Play unchanged. node journey-rules-test.js (about 10 s)
var E = require('./src/engine.js'), AI = require('./src/ai.js'), D = require('./src/data.js'), CH = require('./campaign.json').chapters, bad = 0, n = 0;
function ok(c, m) { n++; if (!c) { bad++; console.log('FAIL ' + m); } }
function game(rule, seed, extra) { return E.newGame(Object.assign({ seed: seed, rule: rule }, extra || {})); }
function play(G, a, b, sa, sb, each) { var r = function () { return E.rnd(G); }, k = 0; while (!G.over && k++ < 800) { var p = E.sideToAct(G); E.apply(G, AI.pick(G, p ? b : a, r, p ? sb : sa)); if (each) each(G); } return G; }
function toAge(G, a) { var r = function () { return E.rnd(G); }; while (!G.over && G.age < a) E.apply(G, AI.pick(G, 'easy', r)); return G; }
var FIX = CH[0].setup.wonders, G;
G = game({ coins: 12 }, 1); ok(G.players[0].coins === 12 && G.players[1].coins === 12, 'coins 12'); G = game({ coins: 0 }, 1); ok(!G.players[0].coins && !G.players[1].coins, 'coins 0');
[1, 2, 3].forEach(function (a) { ok(toAge(game({ open: 1 }, 2), a).pyr.every(function (c) { return c.up; }), 'open, age ' + a); ok(toAge(game({ dark: 1 }, 2), a).pyr.every(function (c) { return !!c.up === !E.covered({ pyr: this }, c); }, toAge(game({ dark: 1 }, 2), a).pyr), 'dark, age ' + a); });
G = toAge(game({ sell: 2 }, 3), 1); ok(E.discardGain(G, 0) === 4 + E.count(G, 0, 'yellow'), 'sell +2');
G = game({ loot: [4, 8] }, 4, { wonders: FIX }); G.players[1].coins = 20; G.mil = 2; G.turn = 0; G.pyr[19].id = 'a1-lookout'; E.apply(G, { t: 'build', i: 19 }); ok(G.mil === 3 && G.players[1].coins === 16, 'loot 4 at step 3');
for (var s = 1; s <= 12; s++) { G = game({ law: 1 }, s); ok(G.tokensUp.length === 5 && G.tokensUp.indexOf('t-law') >= 0 && G.tokensBox.length === 5 && G.tokensBox.indexOf('t-law') < 0, 'law among the five, seed ' + s); }
G = game({ noSudden: 1 }, 5, { wonders: FIX }); G.mil = 8; G.turn = 0; G.pyr[19].id = 'a1-lookout'; E.apply(G, { t: 'build', i: 19 }); ok(G.mil === 9 && !G.over, 'noSudden: nine steps do not end it');
G = game({ swap: 1 }, 6); ok(G.layout[1] === D.LAYOUT[2] && G.layout[2] === D.LAYOUT[1], 'swap'); G = toAge(game({ stairs: 1 }, 6), 1); ok(G.pyr.length === 20 && G.pyr[19].r === 6, 'stairs');
G = game({ deal: 1 }, 7); ok(G.phase === 'play' && G.players.every(function (P) { return P.wonders.length === 4; }), 'deal');
var most = {}; [4, 7, 8].forEach(function (c) { most[c] = 0; for (var s = 1; s <= 40; s++) { G = play(game({ cap: c }, s), 9, 9, 'wonders', 'wonders'); most[c] = Math.max(most[c], G.built); } ok(most[c] === c, 'cap ' + c + ': most wonders seen ' + most[c]); });
CH.forEach(function (c, i) { for (var s = 1; s <= 15; s++) { G = play(game(c.setup.rule, s * 13 + i, { wonders: c.setup.wonders }), 'easy', c.opponent.skill[1], null, c.opponent.aiStyle, function (g) { var e = E.checkInvariants(g); if (e.length) ok(false, c.id + ' ' + e[0]); }); ok(G.over, c.id + ' ends'); if (G.rule && G.rule.noSudden) ok(G.reason !== 'military' && G.reason !== 'science', c.id + ' ends by count'); } });
function mean(style, col) { var t = 0; for (var s = 1; s <= 60; s++) t += E.count(play(E.newGame({ seed: s }), 'easy', 8, null, style), 1, col); return t / 60; }
ok(mean('war', 'red') > mean('', 'red') + 0.5, 'war builds more red cards'); ok(mean('science', 'green') > mean('', 'green') + 0.5, 'science builds more green cards'); ok(AI.PRM.mil === 0.3 && AI.PRM.blue === 0, 'the normal weights are back');
var h = 0; for (s = 1; s <= 60; s++) { G = E.newGame({ seed: s * 31 }); var r = function () { return E.rnd(G); }; while (!G.over) { var m = AI.pick(G, ['easy', 'medium', 'normal'][s % 3], r); JSON.stringify(m).split('').forEach(function (t) { h = (h * 31 + t.charCodeAt(0)) | 0; }); E.apply(G, m); } h = (h * 31 + E.score(G, 0).total * 7 + G.winner) | 0; }
ok(h === -337938006, 'Play is not changed by the journey (60 seeded games)');
console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n + ' journey rules'); process.exit(bad ? 1 : 0);
