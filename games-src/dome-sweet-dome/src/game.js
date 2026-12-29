// game.js: one game from the first card to the result (DSDGame).
window.DSDGame = (function () { 'use strict';
var E = DSDEngine, H = DSDShow, KEY = 'dsd-save', S = null, run = 0, NAMES = ['You', 'Vera', 'Otto', 'Ines', 'Pim'];
function save() { if (!S) return; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, G: S.G, level: S.level, tale: S.tale, met: S.met, first: S.first, plan: S.plan, no: S.no, never: S.never })); } catch (e) { } }
function saved() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && d.v === 1 && !d.G.over ? d : null; } catch (e) { return null; } }
function drop() { try { localStorage.removeItem(KEY); } catch (e) { } }
function set(d) { S = API.S = { G: d.G, level: d.level, tale: d.tale || { lost: {}, got: {} }, met: d.met || (d.first ? {} : Object.assign({}, DSDTitle.prefs.met)), first: d.first || null, plan: d.plan || null, no: d.no || {}, never: d.never || {}, names: NAMES, speed: DSDTitle.prefs.speed, turn: 0 }; DSDHand.clear(); document.body.classList.add('play'); }
// o: {seats, level, rules, long, seed, first}
async function start(o) { var me = ++run; drop(); set({ G: E.newGame({ seats: o.seats, seed: o.seed || (Date.now() ^ Math.random() * 1e9) >>> 1, rules: o.rules, long: o.long }), level: o.level, first: o.first }); H.start(S, false); H.shown.p[0].hand = S.G.p[0].hand.slice(); H.layout(); H.all(); if (window.DSDStage && DSDStage.on) DSDStage.resize(H.L, S.names.slice(1, S.G.seats)); H.table && H.table(); DSDHand.rest(); if (window.DSDGuide) await DSDGuide.begin(S); if (me === run) loop(me); }
async function resume(d) { var me = ++run; set(d); E.drain(S.G); H.start(S, true); S.turn = S.G.turn; H.layout(); if (window.DSDStage && DSDStage.on) DSDStage.resize(H.L, S.names.slice(1, S.G.seats)); H.all(); DSDHand.rest(); loop(me); }
function hook() { return window.DSDGuide && S.first ? DSDGuide.hook(S) : null; }
async function loop(me) { // everything between two questions to me is kept and shown as one stretch
  var held = [];
  for (;;) {
    var G = S.G; held = held.concat(E.drain(G)); if (!G.over && E.asked(G).indexOf(0) < 0) { if (S.level === 'hard') H.say('The others choose.'); await others(me); if (me !== run) return; continue; }
    var list = held; held = []; await H.play(list, hook()); if (me !== run) return; if (G !== S.G) continue; save(); if (!H.same()) { console.error('table and engine differ'); H.start(S, true); H.all(); }
    if (G.over) { drop(); DSDTitle.result(S); return; }
    var x = await mine(me); if (me !== run) return; E.act(G, 0, x); held = E.drain(G); var n = held.findIndex(function (e) { return /^(flip|shuffle|end)$/.test(e.e) || e.s > 0 || e.e === 'add' && e.s !== 0; }); if (n < 0) n = held.length;
    await H.play(held.splice(0, n), hook(), true); if (me !== run) return;   // what I did myself is seen at once
  }
}
async function others(me) { var G = S.G, who = E.asked(G); for (var i = 0, turn = G.turn; i < who.length; i++) { var s = who[i]; while (!G.over && G.turn === turn && G.p[s].ask) { var y = await DSDBrain.choose(G, s, S.level, G.turn * 31 + s); if (me !== run) return; E.act(G, s, y); } } }
// the last card, somebody is out: does this answer still change how many people I can end with? All ways are tried on a copy
function vain(G) { if (G.p[0].out || !G.p.some(function (p) { return p.out; })) return false; var n = 0, next = function (g, x) { var h = JSON.parse(JSON.stringify(g)); h.mute = true; E.inner.answer(h, 0, x); return ends(h); }, ends = function (g) { if (++n > 400) return null; var L = E.legal(g, 0), R = {}; if (!L.length) { R[E.total(g, 0)] = 1; return R; } return L.every(function (x) { var q = next(g, x); if (q) Object.assign(R, q); return q; }) ? R : null; }, all = E.legal(G, 0).map(function (x) { var q = next(G, x); return q && Object.keys(q).join(); }); return all[0] !== null && all.every(function (x) { return x === all[0]; }); }
function K1(w) { return E.K[w] && /^(mishap|helper)$/.test(E.K[w].kind) ? E.K[w].name : ''; }
function hopeless(G, q) { var p = G.p[0]; return !p.b.some(function (b) { return G.k[b.c] === 'compost'; }) && (!E.inner.buildable(G, p, q.then[0][1] || {}).length || q.res === 'plan' && p.hand.length + p.first.length <= q.n); }   // an offer to build when nothing can be built
function able(G, o) { var t = o.d[0], p = G.p[0]; return t[0] === 'may' && t[1] === 'coins' ? E.inner.funds(G, p) >= t[2] : t[0] === 'may' && t[1] === 'meals' ? p.meals >= t[2] : t[0] === 'sun' ? p.b.some(function (b) { return b.c === o.b && b.cr > 1; }) : true; }
function mine() { var G = S.G, L = E.legal(G, 0), q = G.p[0].ask; if (vain(G)) { H.say('The last card: this choice changes nothing any more.'); return H.wait(1100).then(function () { return L.find(function (y) { return y.a === 'no'; }) || L[0]; }); } if (S.plan !== null && q.k === 'build') { var x = L.find(function (y) { return y.a === 'build' && y.c === S.plan; }); S.plan = null; if (x) return Promise.resolve(x); } S.plan = null;
  if (q.k === 'discard') { var t = G.p[0].q[G.p[0].q.length - 1], n = t && t.d[0] === 'discard' && t.w === q.w ? t.d[1] + 1 : 1; if (n >= G.p[0].hand.length && L.every(function (y) { return y.a === 'discard'; })) { H.say((K1(q.w) ? K1(q.w) + ' takes ' + (G.p[0].hand.length > 1 ? 'your plans: ' : 'your plan: ') : 'Thrown away: ') + G.p[0].hand.map(function (c) { return E.K[G.k[c]].name; }).join(', ') + '.'); return H.wait(1300).then(function () { return L[0]; }); } } // nothing to choose: all of them go
  if (q.k === 'may' && /^(plan|crate)$/.test(q.res) && q.then[0] && q.then[0][0] === 'build' && hopeless(G, q)) return Promise.resolve(L.find(function (y) { return y.a === 'no'; }) || L[0]);
  if (q.k === 'may' && S.never[q.w] && !q.or.length) { H.say(E.K[q.w].name + ': no, as you said.'); return H.wait(700).then(function () { return L.find(function (y) { return y.a === 'no'; }); }); }
  if (/^(place|move)$/.test(q.k) && (!S.first || S.first.seen.crate) && !G.p[0].b.some(function (b) { return DSDWords.crate[G.k[b.c]]; })) {   // none of my houses can use a crate: no question. It goes where none lies (Rent Day counts houses), then to the fullest house (closed last)
    var at = function (y) { return G.p[0].b.find(function (b) { return b.c === y.c; }); }, y = q.k === 'move' ? L.find(function (z) { return z.a === 'no'; }) : L.slice().sort(function (a, z) { return at(a).cr - at(z).cr || E.K[G.k[z.c]].people - E.K[G.k[a.c]].people; })[0]; if (y) return Promise.resolve(y); }
  if (q.k === 'order' && q.of.every(function (o) { return o.w === q.of[0].w; })) return Promise.resolve(L[0]);   // the same house twice: nothing to choose
  if (q.k === 'order') { var ok = L.filter(function (y) { return y.a === 'pick' && able(G, q.of[y.i]); }); if (ok.length < 2) return Promise.resolve(ok[0] || L[0]); L = L.filter(function (y) { return y.a !== 'pick' || ok.indexOf(y) >= 0; }); }   // what I cannot pay now waits: the other one may bring the coins
  return new Promise(function (ok) { DSDHand.ask(q, L, function (x) { if (x.plan !== undefined) { S.plan = x.plan; x = { a: 'act', act: 'build' }; } if (window.DSDGuide) DSDGuide.quiet(); if (q.k === 'may' && x.a === 'no') S.no[q.w] = 1; H.answered(q.k); ok(x); }); if (window.DSDGuide && S.first) DSDGuide.ask(S, q); }); }
function stop() { run++; S = API.S = null; DSDHand.clear(); document.body.classList.remove('play'); }
// back to a kept moment (first game: "Try again")
function back(d) { resume(JSON.parse(JSON.stringify(d))); }
var API = { S: null, start: start, resume: resume, stop: stop, back: back, saved: saved, drop: drop, save: save, same: function () { return H.same(); }, fast: function (v) { H.fast(v); }, NAMES: NAMES }; return API;
})();
