// guide.js: guided play (RCGuide). A guide speaks, points, opens cards and may fix the shuffle of a lesson; rules and table stay the real ones. S.guide = {k: kind, ...} is plain JSON and is saved with the cup.
// Hooks of a kind, all optional, called with S: bar -> [big, small]; line(S, text); round -> true = I go on myself; foe -> choices of the others instead of their own; deal(S, L) before the match is shuffled;
// stop(S, X, i) -> the event the match waits before, wait(S, X, k) -> {line, btns: [[text, fn, go]]} (fn may give a line back: not yet); also(S, X, i) -> one more line; over, onward, next -> true = handled; draw(S)
window.RCGuide = (function () { 'use strict';
var E = RCEngine, kinds = {}, $ = function (s) { return document.querySelector(s); }, J = function (x) { return JSON.parse(JSON.stringify(x)); };
function of(S) { return S && S.guide && kinds[S.guide.k] || null; }
function card(o) { // one card over the table; it waits for its button
  var w = $('#win'); RCTitle.win(o.title, '<div class="gd"><div class="gp">' + (o.pic || '') + '</div>' + o.text.map(function (t) { return '<p>' + t + '</p>'; }).join('') + (o.goal ? '<p class="goal"><b>Your goal:</b> ' + o.goal + '</p>' : '') + '<div class="gb">' + o.btns.map(function (b, i) { return '<button type="button" class="btn' + (i ? '' : ' go') + '" data-g="' + i + '"' + (i ? '' : ' data-law="go"') + '>' + b[0] + '</button>'; }).join('') + '</div></div>', 'must');
  w.must = true; w.querySelector('.gb').onclick = function (e) { var b = e.target.closest('[data-g]'); if (!b) return; RCSound.play('tap'); RCTitle.shut(true); o.btns[+b.dataset.g][1](); }; w.querySelector('.gb .btn').focus({ preventScroll: true }); }
// every way the match can end from here, my own questions answered in every way; more than 60: null
function ends(G, level, out) { var m = G.m.find(function (m) { return m.ask; }); if (!m) { out.push(G); return out.length <= 60; } var L = E.legal(G, 0); if (L.length > 60) return false;
  return L.every(function (x) { var H = J(G); E.act(H, 0, x); RCGame.pump(H, level); return ends(H, level, out); }); }
function deal(S, L, good, tries) { var base = J(S.G), s0 = S.G.rng; for (var n = 0; n < (tries || 400); n++) { var H = J(base), out = []; H.rng = s0 + n * 7919 | 0; var pre; L.forEach(function (x, i) { if (i === L.length - 1) pre = J(H); E.act(H, x[0], x[1]); }); RCGame.pump(H, S.level); if (ends(H, S.level, out) && out.every(function (Z) { return good(Z.m.find(function (m) { return m.seat.indexOf(0) > -1; }), Z, pre); })) { S.G.rng = s0 + n * 7919 | 0; return true; } } return false; }
return { kinds: kinds, of: of, card: card, deal: deal };
})();
