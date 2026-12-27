/* What the table shows of the six web adventures (webrules.js) and of the paper crowd: the moments that only they have. dusk-table.js hands over T. */
window.HBWEB = (function () { 'use strict'; var D = HBD, E = HBE, X = {};
D.CROWD = { id: 'crowd', nm: 'The paper crowd', txt: 'It counts as a hero when a monster looks for one. The first damage tears it.', ac: 14 };
D.FOLKNAME = function (id) { return D.VILL.filter(function (q) { return q.id === id; })[0] || D.CROWD; };
X.init = function (T) { var S = T.SHOW, off = S.off, turn = S.turn, nm = function (i) { return D.HEROES[T.f3(i).id].nm; };
  T.AIM.blade = 'qblade'; T.AIM.cure = 'qwane'; T.AIM.wake = 'heart';
  S.mob = async function (e) { var f = E.unit(T.now(), e.h), V = T.V(); if (!f) return; V.folk = (V.folk || []).filter(function (q) { return !q.crowd; }); V.folk.push(E.clone(f)); T.draw(); T.S('good'); T.say('So many people! They are paper, but who can tell.'); await T.wait(1100); };
  S.howl = async function (e) { T.S('bad'); T.say(nm(e.h) + ' howls, and is a wolf until the next move.'); T.floatOn(T.f3(e.h), 'wolf', 'dmg'); await T.wait(1500); };
  S.bitten = async function (e) { T.f3(e.h).wolf = 1; T.S('bad'); T.say(nm(e.h) + ' is infected: from now on every tile with a skull turns ' + nm(e.h) + ' into a wolf for a round.'); T.drawEdge(); await T.wait(2200); };
  S.pray = async function (e) { T.S('good'); T.say(nm(e.h) + ' turns the lamp up. Somebody will find the way back.'); await T.wait(1500); };
  S.handed = async function (e) { var a = T.f3(e.from).items, b = T.f3(e.h).items, i = a.findIndex(function (q) { return q.id === 'qvial'; }); if (i >= 0) b.push(a.splice(i, 1)[0]); T.S('good'); T.say(nm(e.h) + ' has the font water now.'); T.drawEdge(); await T.wait(1100); };
  S.join = async function () { var V = T.V(), G = T.now(), put = function (L, M, id) { L.forEach(function (o) { var q = M.filter(function (z) { return z[id] === o[id]; })[0]; if (q) { o.x = q.x; o.y = q.y; } }); }; T.S('win'); T.say('A knock, a crack, a hole in the wall: the two ways are one!'); await T.wait(1500);
    V.tiles = E.clone(G.tiles); V.toks = E.clone(G.toks); V.pins = E.clone(G.pins); V.cloud = G.cloud && E.clone(G.cloud); put(V.heroes, G.heroes, 'i'); put(V.mons, G.mons, 'uid'); T.draw(); T.look(V.heroes[V.cur], true); T.say('And behind you a bell begins to ring: from now on every turn brings a monster.'); await T.wait(2200); };
  S.off = async function (e) { if (e.why !== 'shade') return off(e); var h = T.f3(e.h); T.S('bad'); T.say(nm(e.h) + ' lies still, and something cold gets up instead.'); await T.wait(1600); h.off = 'shade'; h.prize = ''; h.x = h.y = -400 - 8 * h.i; T.draw(); };
  S.turn = async function (e) { await turn(e); var h = T.V().heroes[e.h]; if (h.off === 'shade') { T.say(nm(e.h) + ' haunts the castle and does nothing.'); await T.wait(900); } };
};
// under the goal line: how much path is left, who is a wolf
X.line = function (V) { return (V.path && V.path.length && !V.joined ? '<span class="cd">small stack: ' + V.path.length + '</span>' : '') + (V.c.curse ? V.heroes.filter(function (h) { return h.wolf; }).map(function (h) { return '<button type="button" class="cd bad" data-hero="' + h.i + '">' + D.HEROES[h.id].nm + (h.howl ? ': wolf this round' : ' is infected') + '</button>'; }).join('') : ''); };
// the sword of Half a Sword may go along on the Host's first night
X.sword = { won: function (G) { if (G.over.win && G.c.win === 'blade') try { localStorage.setItem('hb_sword', '1'); } catch (e) { } }, has: function (k) { try { return k === 'firstnight' && localStorage.getItem('hb_sword') === '1'; } catch (e) { return false; } } };
return X; })();
