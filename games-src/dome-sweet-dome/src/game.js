// game.js: one game from the first card to the result (DSDGame).
window.DSDGame = (function () { 'use strict';
var E = DSDEngine, H = DSDShow, KEY = 'dsd-save', S = null, run = 0, NAMES = ['You', 'Vera', 'Otto', 'Ines', 'Pim'];
function save() { if (!S) return; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, G: S.G, level: S.level, tale: S.tale, met: S.met, first: S.first, plan: S.plan })); } catch (e) { } }
function saved() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && d.v === 1 && !d.G.over ? d : null; } catch (e) { return null; } }
function drop() { try { localStorage.removeItem(KEY); } catch (e) { } }
function set(d) { S = API.S = { G: d.G, level: d.level, tale: d.tale || { lost: {}, got: {} }, met: d.met || {}, first: d.first || null, plan: d.plan || null, names: NAMES, speed: DSDTitle.prefs.speed, turn: 0 }; DSDHand.clear(); document.body.classList.add('play'); }
// o: {seats, level, rules, long, seed, first}
async function start(o) { var me = ++run; drop(); set({ G: E.newGame({ seats: o.seats, seed: o.seed || (Date.now() ^ Math.random() * 1e9) >>> 1, rules: o.rules, long: o.long }), level: o.level, first: o.first }); H.start(S, false); H.shown.p[0].hand = S.G.p[0].hand.slice(); H.layout(); H.all(); if (window.DSDStage && DSDStage.on) DSDStage.resize(H.L, S.names.slice(1, S.G.seats)); H.table && H.table(); DSDHand.rest(); if (window.DSDGuide) await DSDGuide.begin(S); if (me === run) loop(me); }
async function resume(d) { var me = ++run; set(d); E.drain(S.G); H.start(S, true); S.turn = S.G.turn; H.layout(); if (window.DSDStage && DSDStage.on) DSDStage.resize(H.L, S.names.slice(1, S.G.seats)); H.all(); DSDHand.rest(); loop(me); }
async function loop(me) {
  for (;;) {
    var G = S.G, list = E.drain(G); save(); await H.play(list, window.DSDGuide && S.first ? DSDGuide.hook(S) : null); if (me !== run) return; if (G !== S.G) continue; if (!H.same()) { console.error('table and engine differ'); H.start(S, true); H.all(); }
    if (G.over) { drop(); DSDTitle.result(S); return; } var who = E.asked(G);
    if (who.indexOf(0) >= 0) { var x = await mine(me); if (me !== run) return; E.act(G, 0, x); }
    else { for (var i = 0, turn = G.turn; i < who.length; i++) { var s = who[i]; while (!G.over && G.turn === turn && G.p[s].ask) { var y = await DSDBrain.choose(G, s, S.level, G.turn * 31 + s); if (me !== run) return; E.act(G, s, y); } } }
  }
}
function mine() { var G = S.G, L = E.legal(G, 0), q = G.p[0].ask; if (S.plan !== null && q.k === 'build') { var x = L.find(function (y) { return y.a === 'build' && y.c === S.plan; }); S.plan = null; if (x) return Promise.resolve(x); } S.plan = null;
  if (q.k === 'discard') { var t = G.p[0].q[G.p[0].q.length - 1], n = t && t.d[0] === 'discard' && t.w === q.w ? t.d[1] + 1 : 1; if (n >= G.p[0].hand.length && L.every(function (y) { return y.a === 'discard'; })) { H.say('Thrown away: ' + G.p[0].hand.map(function (c) { return E.K[G.k[c]].name; }).join(', ') + '.'); return H.wait(900).then(function () { return L[0]; }); } } // nothing to choose: all of them go
  if (q.k === 'order' && q.of.every(function (o) { return o.w === q.of[0].w; })) return Promise.resolve(L[0]);   // the same house twice: nothing to choose
  return new Promise(function (ok) { DSDHand.ask(q, L, function (x) { if (x.plan !== undefined) { S.plan = x.plan; x = { a: 'act', act: 'build' }; } if (window.DSDGuide) DSDGuide.quiet(); H.answered(q.k); ok(x); }); if (window.DSDGuide && S.first) DSDGuide.ask(S, q); }); }
function stop() { run++; S = API.S = null; DSDHand.clear(); document.body.classList.remove('play'); }
// back to a kept moment (first game: "Try again")
function back(d) { resume(JSON.parse(JSON.stringify(d))); }
var API = { S: null, start: start, resume: resume, stop: stop, back: back, saved: saved, drop: drop, save: save, same: function () { return H.same(); }, fast: function (v) { H.fast(v); }, NAMES: NAMES }; return API;
})();
