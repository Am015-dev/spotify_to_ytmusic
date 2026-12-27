/* Box "gov", The five governors (2023). Rules and sources: EXPANSION-RULES.md. Everything hangs on G.gv, which exists only in a war with this box.
   G.gv[nation] = {st: 'up' (one of the strategoi of his nation, at G.gv.at) | 'awake' (a hero, G.C) | 'bad' (lost to the Court) | 'gone', at, t: tiles on him, tok: his token is unused}.
   G.gd = {D, G: the governor's die is in the pool, iD, iG: its place in G.dice now (-1 none), eye: the Court's shows the Watch and is not laid down yet, tried, dis: tokens the Court got}. */
XBOX.gov = { n: 'The five governors', year: 2023, line: 'Wake five governors before the Court corrupts them. Three dark warlords, two dice', opts: [{ k: 'contest', n: 'Contest rules', line: 'Open tiles, drawn one by one. No tokens beside keepers or peoples', off: 1 }] };
var GOV = { gr: { c: 'gvgr', home: 'oakthrone', res: 4, face: 'C' }, df: { c: 'gvdf', home: 'hammerdeep', res: 4, face: 'M' }, au: { c: 'gvau', home: 'citadel', res: 3, face: 'E' }, hl: { c: 'gvhl', home: 'brightwater', res: 2, face: 'M' }, va: { c: 'gvva', home: 'hallowmead', res: 3, face: 'M' } };
var CAPT = ['gvbat', 'gvred', 'gvrun'], CAPN = { gvbat: 'pt', gvred: 'sh', gvrun: 'cv' };
(function () {
  var g = function (n, name, short, lv, out) { CHARS[GOV[n].c] = { n: name, short: short, lv: lv, ld: 1, nat: n, start: 'out', x: 'gov', gov: n, icon: { gr: 'laurel', df: 'hammer', au: 'key', hl: 'wheat', va: 'horse' }[n], guide: '', out: out }; HEROES.push(GOV[n].c); XHERO[GOV[n].c] = function (G) { return gvHome(G, n); }; };
  g('gr', 'Anthimos, Abbot of ' + REG.oakthrone.n, 'Anthimos', 2, 'At war, at home: a Levy die turns a skutatos of the monks beside him into a cataphract. Governor\'s die, Envoy: the relic walks and the Watch rolls 1 lower, or heroes walk 1 farther.');
  g('df', 'Petros of ' + REG.hammerdeep.n, 'Petros', 1, 'At war, at home: a Levy die turns a skutatos of the smiths beside him into a cataphract. Governor\'s die, Levy, at war: 1 skutatos or cataphract beside him, also in a siege, then 1 skutatos or strategos in another free place of the smiths.');
  g('au', 'Nikephoros the Regent', 'Nikephoros', 1, 'At war, at home: a Levy die turns a skutatos of the city beside him into a cataphract. Governor\'s die, Decree, at home: after drawing or playing a card draw one more.');
  g('hl', 'Andronikos of ' + REG.brightwater.n, 'Andronikos', 1, 'Once a battle, with a unit of Anatol: give up your card\'s effect, the Court\'s card is cancelled. Governor\'s die, Levy, at war: 1 skutatos or strategos in each of two free places of Anatol, and 1 beside him.');
  g('va', 'Romanos of ' + REG.hallowmead.n, 'Romanos', 2, 'Leadership 3 in the first round of a battle. Governor\'s die, Levy, at war: 1 skutatos or strategos in each of two free places of the Thrakans, and 1 beside him.');
  var k = function (c, name, short, lv, ld, out) { CHARS[c] = { n: name, short: short, lv: lv, ld: ld, nat: CAPN[c], start: 'out', side: 'G', x: 'gov', icon: { gvbat: 'raven', gvred: 'sword', gvrun: 'foot' }[c], out: out }; };
  k('gvbat', 'The Night Wing, warlord of the Throne', 'Night Wing', 3, 1, 'Walks 3. Brings the governor\'s die. In battle, before the cards are shown, give up your card\'s effect: he does not lead, +1 to your roll again. With Black Cloud the Empire\'s card is cancelled too.');
  k('gvred', 'The Red Scorpion, warlord of the Corsairs', 'Scorpion', 2, 2, 'Walks 2. Brings the governor\'s die. In battle, before the cards are shown, give up your card\'s effect: take 1 hit, +1 to your roll. +2 with No Rest.');
  k('gvrun', 'Drakos the Runner, warlord of the Cult', 'Drakos', 2, 1, 'When the Thrakans are at war or the relic is revealed. Walks 2. Brings the governor\'s die. Beside the relic or next to it: +1 on the Watch\'s rolls again. In battle give up your card\'s effect: +1 to every die of both armies; with Nobody Gives Way only to yours.');
  Object.assign(CB, { gvred: { x: 1, t: 'Red Fury', i: 3, text: '' }, gvbat: { x: 1, t: 'Lord of the Night', i: 4, text: '' }, gvrun: { x: 1, t: 'At My Word', i: 3, text: '' } });
  MPCHAR.gvbat = 'G1'; MPCHAR.gvred = MPCHAR.gvrun = 'G2';
})();

// ---------------------------------------------------------------- the start, and who he is now
function govs(G) { return EMP.filter(function (n) { return !!G.gv[n]; }); }
function gvAwake(G, n) { return !!G.gv && !!G.gv[n] && G.gv[n].st === 'awake' && isOnMap(G, GOV[n].c); }
function gvBad(G, n) { return !!G.gv && !!G.gv[n] && G.gv[n].st === 'bad'; }
function gvSetup(G) {
  G.gv = {}; G.gd = { D: 0, G: 0, iD: -1, iG: -1, eye: 0, tried: {}, dis: [] };
  Object.keys(GOV).forEach(function (n) { if (G.x.smithy && (n === 'df' || n === 'hl')) return; G.gv[n] = { st: 'up', at: GOV[n].home, t: [], tok: 0 }; addUnits(G, 'A', GOV[n].home, n, 0, 0, 1); });
  G.pool.push({ i: 16, v: 1, r: 0, crown: 1 }, { i: 17, v: 2, r: 0, crown: 1 });
}
function gvHeld(G, n, r) { var t = 0; ['A', 'IN'].forEach(function (k) { var a = G[k][r]; if (a && a[n]) t += a[n][2]; }); for (var p = G.pend; p; p = p.d && p.d.back) if (p.h === 'battle' && p.d.rear && p.d.rear[n] && (p.d.siege || p.d.sortie ? p.d.to : p.d.from) === r) t += p.d.rear[n][2]; return t; }   // strategoi of nation n in region r
function gvTrack(G) {   // after every move: a sleeping governor is one of the strategoi; other strategoi leave or fall before him
  if (G.gv.au && G.gv.au.st !== 'up' && tableHas(G, 'folly2')) tableDrop(G, 'folly2');
  govs(G).forEach(function (n) {
    var V = G.gv[n], at = V.at; if (V.st !== 'up' || gvHeld(G, n, at)) return;
    G.ev.forEach(function (e) { if (e.k === 'move' && e.from === at) at = e.to; }); if (at !== V.at && gvHeld(G, n, at)) { V.at = at; return; }
    V.st = 'gone'; gvBack(G, V.t); V.t = []; log(G, 'D', CHARS[GOV[n].c].n + ' falls', 'death'); tale(G, { k: 'death', c: GOV[n].c, w: 'battle' }); });
}
function gvBack(G, l) { l.forEach(function (t) { G.pool.push(t); }); }
function gvOut(G, n) { var V = G.gv[n], k = G.A[V.at] && G.A[V.at][n] && G.A[V.at][n][2] ? 'A' : 'IN'; if (G[k][V.at] && G[k][V.at][n]) { G[k][V.at][n][2]--; clean(G, V.at); } }   // he is no longer one of the strategoi

// ---------------------------------------------------------------- waking
function gvHome(G, n, any) {   // where he may wake now, or null; any = a card asks, the conditions of his own card do not count
  var V = G.gv && G.gv[n]; if (!V || V.st !== 'up' || !(n === 'gr' ? atWar(G, n) : G.pol[n].a) || tableHas(G, 'bribes') || n === 'au' && tableHas(G, 'folly2') || tableHas(G, 'unwelcome') && !atWar(G, n)) return null;
  var reach = walk(G, V.at, CHARS[GOV[n].c].lv, 'D').concat(V.at), to = n === 'hl' ? REGIONS.map(function (r) { return r.id; }).filter(function (r) { return dawnHold(G, r); }) : [GOV[n].home];
  to = to.filter(function (r, i, l) { return l.indexOf(r) === i && controller(G, r) === 'D' && reach.indexOf(r) >= 0; }); return to.length ? to : null;
}
function gvWake(G, n, to) {
  var V = G.gv[n], c = GOV[n].c; gvOut(G, n); gvBack(G, V.t); V.t = []; V.st = 'awake'; V.was = 1; V.at = null; V.tok = 1; G.C[c] = to;
  log(G, 'D', CHARS[c].n + ' wakes at ' + REG[to].n + '. He is a hero now', 'gov'); tale(G, { k: 'hero', c: c, rid: to }); ev(G, { k: 'char', c: c, rid: to }); ev(G, { k: 'gov', n: n, st: 'awake', rid: to });
}
function gvDead(G, c) { var n = CHARS[c].gov; if (!n || !G.gv[n]) return; G.gv[n].st = 'gone'; if (G.gv[n].tok) gvDismay(G, n); }   // an awake governor falls (killChar)
function gvDismay(G, n) { G.gv[n].tok = 0; if (G.sp || G.pp) { G.gd.dis.push(n); log(G, 'G', 'His token goes to the Court: one governor\'s die may be rolled again', 'dice'); } }

// ---------------------------------------------------------------- corruption
function gvLevel(V) { return V.t.reduce(function (s, t) { return s + (t.crown ? 0 : t.v); }, 0); }
function gvEyes(G) { return G.hb.g - (G.hb.dsp || 0); }   // dice of the warlord of despair do not count
function gvCup(G) { return G.pool.filter(function (t) { return !t.sp && typeof t.v === 'number'; }); }   // the others are drawn again
function gvAims(G) {
  if (G.phase !== 'act' || G.act !== 'G' || gvEyes(G) < 2 || !left(G, 'D') || !left(G, 'G') || !gvCup(G).length) return [];
  if (G.mp && G.gd.by && G.gd.by === seatToAct(G) && mpSeats(G, 'G').length > 1) return [];   // two players of the Court take turns with it
  return govs(G).filter(function (n) { return G.gv[n].st === 'up' && !G.gd.tried[n]; }).map(function (n) { return { t: 'corr', n: n }; });
}
function gvDone(G, back) { if (!back) { afterAction(G); return; } G.pend = back; resume(G); if (!G.pend && !G.win && G.phase === 'act') afterAction(G); }   // back = the card that asked for the draw
function gvCorrupt(G, n, back) {
  var l = [], cup, t, V = G.gv[n]; if (!back) { G.hb.g--; G.gd.tried[n] = 1; if (G.mp) G.gd.by = seatToAct(G); } var k = Math.min(3, gvEyes(G));
  while (l.length < k && (cup = gvCup(G)).length) { t = cup[Math.floor(rngNext(G) * cup.length)]; G.pool.splice(G.pool.indexOf(t), 1); if (t.crown) { gvBack(G, l); V.t.push(t); log(G, 'G', 'The Court fails to corrupt ' + CHARS[GOV[n].c].short + ' at ' + REG[V.at].n + '. A diadem tile: it counts nothing', 'gov'); ev(G, { k: 'gov', n: n, st: 'crown', rid: V.at }); if (!back) afterAction(G); return; } l.push(t); if (G.x.contest && l.length < k && gvCup(G).length) break; }
  if (l.length === 1 && !(G.x.contest && k > 1 && gvCup(G).length)) { gvLay(G, n, l, 0, back); return; } G.pend = { h: 'gvlay', side: 'G', d: { n: n, l: l, k: k, back: back || null } }; if (G.mp) G.pend.d.seat = back ? G.mp.seat : G.gd.by;
}
function gvDraw(G, d) {   // contest rules: one tile more, or a crown
  var cup = gvCup(G), t = cup[Math.floor(rngNext(G) * cup.length)], V = G.gv[d.n]; G.pool.splice(G.pool.indexOf(t), 1);
  if (t.crown) { G.pend = null; gvBack(G, d.l); V.t.push(t); log(G, 'G', 'The Court fails to corrupt ' + CHARS[GOV[d.n].c].short + ' at ' + REG[V.at].n + '. A diadem tile: it counts nothing', 'gov'); gvDone(G, d.back); return; }
  d.l.push(t); if (d.l.length >= d.k || !gvCup(G).length) gvLay(G, d.n, d.l, d.l.length - 1, d.back);
}
function gvLay(G, n, l, i, back) {
  var V = G.gv[n], t = l.splice(i, 1)[0]; G.pend = null; V.t.push(t); gvBack(G, l);
  log(G, 'G', 'The Court corrupts ' + CHARS[GOV[n].c].short + ' at ' + REG[V.at].n + ': 1 hidden tile' + (l.length ? '. Shown and put back: ' + l.map(tileName).join(', ') : ''), 'gov'); ev(G, { k: 'gov', n: n, st: 'tile', rid: V.at });
  if (gvLevel(V) >= GOV[n].res) gvLost(G, n); gvDone(G, back);
}
function gvLost(G, n) {
  var V = G.gv[n], c = GOV[n].c, top = V.t.filter(function (t) { return !t.crown; }).sort(function (a, b) { return b.v - a.v || (b.r || 0) - (a.r || 0); })[0];
  gvOut(G, n); gvBack(G, V.t.filter(function (t) { return t !== top; })); G.gone = (G.gone || 0) + 1; V.t = []; V.st = 'bad'; tableDrop(G, 'bribes'); V.was = 1; V.at = GOV[n].home;
  log(G, 'G', CHARS[c].short + ' at ' + REG[V.at].n + ' is lost to the Court. ' + GVLOST[n](), 'govlost'); ev(G, { k: 'gov', n: n, st: 'bad', rid: V.at });
}
var GVLOST = {   // what it costs, one line
  gr: function () { return 'No cataphracts at ' + REG.oakthrone.n + ' by dice.'; }, df: function () { return 'No strategoi or cataphracts at ' + REG.hammerdeep.n + ' by dice.'; }, au: function () { return 'No strategoi or cataphracts at ' + REG.citadel.n + ' by dice.'; },
  hl: function () { return 'No strategoi or cataphracts in Anatol by dice.'; }, va: function () { return 'No strategoi or cataphracts of the Thrakans by dice.'; } };
function gvFriend(G, n, r) { return HEROES.some(function (c) { return G.C[c] === r && !CHARS[c].still && (!CHARS[c].nat || CHARS[c].nat === n) && !CHARS[c].gov && !isAlt(G, c); }); }   // a hero of his nation, or one who may wake all
function gvHeal(G, n) {   // his nation wakes or steps: one hidden tile, by chance, goes back
  var V = G.gv[n]; if (!V || V.st !== 'up' || !gvFriend(G, n, V.at) || tableHas(G, 'unwelcome')) return; var h = V.t.filter(function (t) { return !t.crown; }); if (!h.length) return;
  var t = h[Math.floor(rngNext(G) * h.length)]; V.t.splice(V.t.indexOf(t), 1); G.pool.push(t); log(G, 'D', 'A hero helps ' + CHARS[GOV[n].c].short + ': 1 hidden tile goes back', 'gov'); ev(G, { k: 'gov', n: n, st: 'heal', rid: V.at });
}
function gvNoRaise(G, r, k) { if (k === 'r') return false; var n = REG[r].nat; return gvBad(G, n) && (n === 'hl' || n === 'va' || r === GOV[n].home && (n !== 'gr' || k === 'e')); }   // what a lost governor takes from the Levy dice
function gvHand(G, r) { return r === 'shieldkeep' && gvBad(G, 'va') && controller(G, r) === 'G'; }   // a stronghold of the Cult now
function gvExtend(G, B) { var n = REG[B.to].nat; if (!B.siege || B.as !== 'G' || B.gvx || !/^(gr|df|au)$/.test(n) || !gvBad(G, n) || B.to !== GOV[n].home) return null; var a = bArmies(G, B).att, m = natsIn(a).filter(function (x) { return a[x][0] > 0; }); return m.length ? m.sort(function (x, y) { return a[y][0] - a[x][0]; })[0] : null; }

// ---------------------------------------------------------------- the governor's dice
function isGov(G, s, i) { return !!G.gv && G.gd['i' + s] === i && i >= 0; }
function gvTurn(G) { G.gd.D = govs(G).some(function (n) { return gvAwake(G, n); }) ? 1 : 0; G.gd.G = CAPT.some(function (c) { return isOnMap(G, c); }) ? 1 : 0; G.gd.iD = G.gd.iG = -1; G.gd.eye = 0; G.gd.tried = {}; G.gd.by = null; G.gd.must = null; G.gd.used = 0; }
function gvRoll(G) {   // thrown with the others, before the dice of other boxes
  ['D', 'G'].forEach(function (s) { if (!G.gd[s]) return; var f = FACES[s][d6(G) - 1]; if (f === 'Y') { G.gd.eye = 1; log(G, s, 'The governor\'s die shows the Watch', 'dice'); return; } G.gd['i' + s] = G.dice[s].length; G.dice[s].push(f); log(G, s, 'The governor\'s die: ' + FACE_NAME[f], 'dice'); }); }
function dieGone(G, s, i, add) { if (!G.gv) return; var k = 'i' + s, x = G.gd[k]; if (add) { if (x >= 0) G.gd[k]++; return; } G.gd[k] = x === i ? -1 : x > i ? x - 1 : x; }   // a die left the row (or one was put in front)
function gvCutDie(G, s, i) { G.dice[s].splice(i, 1); G.used[s].splice(i, 1); dieGone(G, s, i); }
function gvAfterRoll(G) { G.gd.q = []; if (G.gd.G) G.gd.q.push('G'); if (G.gd.D) G.gd.q.push('D'); G.gd.dis.forEach(function () { G.gd.q.push('x'); }); return gvNext(G); }   // true = a question waits
function gvNext(G) {
  var x; while ((x = G.gd.q.shift())) { G.pend = { h: x === 'x' ? 'gvagain' : 'gvdrop', side: x === 'x' ? 'G' : x, d: {} }; if (G.mp) G.pend.d.seat = G.mp.lead[G.pend.side]; if (gvPendMoves(G).length > (x === 'x' ? 1 : 0)) return true; G.pend = null; if (x === 'G') gvEyeIn(G); }
  return false;
}
function gvEyeIn(G) { if (!G.gd.eye) return; G.gd.eye = 0; G.hb.g++; log(G, 'G', 'The governor\'s die goes to the watch box', 'hunt'); }
function gvPendMoves(G) {
  var p = G.pend, s = p.side, o = [], seen = {};
  switch (p.h) {
    case 'gvlay': if (G.x.contest) return [{ t: 'gvlay', i: p.d.l.length - 1 }, { t: 'gvlay', i: -1 }]; return p.d.l.map(function (t, i) { return { t: 'gvlay', i: i }; });
    case 'gvdrop': if (s === 'G' && G.gd.eye) o.push({ t: 'gvdrop', i: 'y' }); G.dice[s].forEach(function (f, i) { if (G.used[s][i] || PFACE[f] || G.sp && isSp(G, s, i)) return; var g = isGov(G, s, i), k = g ? 'g' : f; if (seen[k]) return; seen[k] = 1; var m = { t: 'gvdrop', i: i }; if (g) o.unshift(m); else o.push(m); }); return o;   // equal dice are offered once
    case 'gvagain': o.push({ t: 'gvagain', s: '' }); ['G', 'D'].forEach(function (x) { if (G.gd['i' + x] >= 0) o.push({ t: 'gvagain', s: x }); }); return o;
    case 'gvmore': return ['C', 'S'].filter(function (k) { return G.deck['D' + k].length; }).map(function (k) { return { t: 'gvmore', d: 'D' + k }; }).concat({ t: 'gvmore', d: '' });
  } return o;
}
var GPEND = { gvlay: 1, gvdrop: 1, gvagain: 1, gvmore: 1 };
function gvAnswer(G, mv) {
  var p = G.pend, s = p.side; if (mv.t !== p.h || !gvPendMoves(G).some(function (m) { return m.i === mv.i && m.s === mv.s && m.d === mv.d; })) return;
  if (mv.t === 'gvlay' && mv.i < 0) { gvDraw(G, p.d); return; } if (mv.t === 'gvlay') { gvLay(G, p.d.n, p.d.l, mv.i, p.d.back); return; }
  G.pend = null;
  if (mv.t === 'gvmore') { if (mv.d) { drawCard(G, 'D', mv.d); log(G, 'D', CHARS.gvau.short + ' reads on: one more card', 'draw'); if (handLimit(G, 'D')) return; } afterAction(G); return; }
  if (mv.t === 'gvdrop') { var g = mv.i === 'y' || isGov(G, s, mv.i); log(G, s, (s === 'D' ? 'The Empire' : 'The Court') + ' puts away ' + (g ? 'the governor\'s die' : 'a die: ' + FACE_NAME[G.dice[s][mv.i]]), 'dice'); if (mv.i === 'y') G.gd.eye = 0; else gvCutDie(G, s, mv.i); if (s === 'G') gvEyeIn(G); }
  if (mv.t === 'gvagain' && mv.s) { G.gd.dis.shift(); var i = G.gd['i' + mv.s], f = FACES[mv.s][d6(G) - 1]; log(G, 'G', 'The Court rolls ' + (mv.s === 'D' ? 'the Empire\'s' : 'its') + ' governor\'s die again: ' + FACE_NAME[f], 'gov'); if (f === 'Y') { gvCutDie(G, 'G', i); G.hb.g++; } else G.dice[mv.s][i] = f; }
  if (!gvNext(G)) { G.act = 'D'; nextActor(G, true); }
}
// ---------------------------------------------------------------- what a die may do
function gvCaptOK(G, c) {   // where he may join: beside an army with a unit of his nation; [regions, the condition of his card holds]
  if (G.C[c] !== 'out') return null; var n = CAPN[c], shown = c === 'gvrun' && !G.F.hid && G.F.road < 0, ok = c === 'gvbat' ? ['df', 'gr', 'hl'].some(function (x) { return atWar(G, x); }) : atWar(G, c === 'gvred' ? 'au' : 'va') || shown;
  var r = armiesOf(G, 'G').filter(function (x) { var a = G.A[x][n]; return a && a[0] + a[1] > 0; }); Object.keys(G.IN).forEach(function (x) { var a = G.IN[x][n]; if (a && a[0] + a[1] > 0) r.push(x); }); if (shown) [G.F.loc].concat(adj(G.F.loc)).forEach(function (x) { if (r.indexOf(x) < 0 && !armyAt(G, x, 'D') && !(isSettle(x) && controller(G, x) === 'D')) r.push(x); });
  return r.length ? { to: r, ok: ok } : null;
}
function gvBeside(G, n) { var r = G.C[GOV[n].c], a = armyAt(G, r, 'D') || G.IN[r]; return a && a[n] ? a[n] : null; }   // the men of his nation where he stands
function gvCanArm(G, n) { var a = gvAwake(G, n) && atWar(G, n) && G.C[GOV[n].c] === GOV[n].home && gvBeside(G, n); return !!a && a[0] > 0 && G.R[n][1] > 0; }
function gvArm(G, n) { var a = gvBeside(G, n); if (!a || !a[0] || !G.R[n][1]) return; a[0]--; a[1]++; G.R[n][0]++; G.R[n][1]--; log(G, 'D', CHARS[GOV[n].c].short + ' arms a cataphract at ' + REG[G.C[GOV[n].c]].n, 'recruit'); ev(G, { k: 'recruit', rid: G.C[GOV[n].c], nat: n, u: 'e' }); }
function gvUnitsAt(G, n) { return recSpots(G, 'D', { at: [G.C[GOV[n].c]] }).length > 0 && G.R[n][0] + G.R[n][1] > 0; }
function gvGifts(G, n) {   // the second gift: what it can do now
  if (!gvAwake(G, n)) return []; var c = GOV[n].c;
  if (n === 'gr') { var o = []; if (G.F.hid && G.F.road < 0) o.push('walk'); if (G.F.road < 0 && companions(G).length) o.push('send'); if (HEROES.some(function (h) { return isOnMap(G, h) && CHARS[h].lv > 0; })) o.push('go'); return o; }
  if (n === 'au') return G.C[c] === 'citadel' && G.deck.DC.length + G.deck.DS.length + G.hand.D.length ? ['read'] : [];
  return atWar(G, n) && gvRaise(n).some(function (q) { return gvLevy(G, q, []).length; }) ? ['raise'] : [];
}
function gvRaise(n) { return n === 'df' ? [{ o: 'gvlevy', nat: n, n: 1, k: ['r', 'e'], beside: 1, siege: 1 }, { o: 'gvlevy', nat: n, n: 1, k: ['r', 'l'], other: 1 }] : [{ o: 'gvlevy', nat: n, n: 2, k: ['r', 'l'] }, { o: 'gvlevy', nat: n, n: 1, k: ['r', 'l'], beside: 1 }]; }   // the second gift of three governors
function gvLevy(G, op, got) {   // troops of a second gift: beside him, or in free places of his nation
  if (got.length >= op.n) return []; var at = G.C[GOV[op.nat].c], sp = recSpots(G, 'D', op.beside ? { at: [at] } : { home: op.nat }).filter(function (r) { return got.indexOf(r) < 0 && !(op.other && r === at) && (op.siege || !inAt(G, r)); }), o = [];
  sp.forEach(function (r) { op.k.forEach(function (k) { if (G.R[op.nat][k === 'r' ? 0 : k === 'e' ? 1 : 2] > 0) o.push({ t: 'eopt', v: r + ':' + k, rid: r, k: k, w: { r: 'Skutatos', e: 'Cataphract', l: 'Strategos' }[k] + ' at ' + REG[r].n }); }); }); return o;
}
function gvActs(G, s, i, f, k, asFace) {
  var o = [], mine = isGov(G, s, i), M = k.indexOf('M') >= 0;
  if (s === 'D') o = gvDrops(G, i, f, asFace); else o = gvSecond(G, i, f, asFace);
  if (s === 'G') { CAPT.forEach(function (c) { var x = (M || mine && !asFace) && gvCaptOK(G, c); if (!x) return; var t = !x.ok && G.x.council && G.tok && !G.flags.turn.tok ? G.tok.step ? 'step' : G.tok.fly ? 'fly' : '' : ''; if (x.ok || t) x.to.forEach(function (r) { var m = { a: 'minion', c: c, to: r }; if (t) m.tk = t; o.push(m); }); }); return o; }
  govs(G).forEach(function (n) {
    var V = G.gv[n]; if (M && n !== 'hl' && n !== 'va' && gvCanArm(G, n)) o.push({ a: 'gvarm', n: n }); if (f === 'C' && V.st === 'bad' && gvFriend(G, n, V.at)) o.push({ a: 'gvfree', n: n });
    if (mine && (f === GOV[n].face || f === 'X' && GOV[n].face === 'M') && n !== 'au') gvGifts(G, n).forEach(function (x) { o.push({ a: 'gvgift', n: n, k: x }); });
    if (mine && !asFace && f !== 'M' && f !== 'X' && f !== 'W') (gvHome(G, n) || []).forEach(function (r) { o.push({ a: 'hero', c: GOV[n].c, to: r }); }); });
  return o;
}
function gvTokens(G) {   // turn the governor's die to the face of a second gift
  var i = G.gd.iD; if (i < 0 || G.used.D[i] || G.lampUsed.D || G.gd.must || G.x.contest && (G.sp || G.pp)) return []; return govs(G).filter(function (n) { return G.gv[n].tok && gvGifts(G, n).length && G.dice.D[i] !== GOV[n].face; }).map(function (n) { return { t: 'gvtok', n: n }; });
}
function gvOnly(G, ms) { var m = G.gd.must; if (!m) return ms; var r = ms.filter(function (x) { return x.t === 'die' && x.i === m.i && (m.n === 'au' ? x.a === 'draw' || x.a === 'card' : x.a === 'gvgift' && x.n === m.n); }); return r.length ? r : ms; }   // a token's gift is used at once
function gvToken(G, n) { G.gv[n].tok = 0; G.gd.used = 1; G.dice.D[G.gd.iD] = GOV[n].face; G.gd.must = { n: n, i: G.gd.iD }; log(G, 'D', 'The token of ' + CHARS[GOV[n].c].short + ' turns the governor\'s die to ' + FACE_NAME[GOV[n].face], 'lamp'); if (G.sp || G.pp) { G.gd.dis.push(n); log(G, 'G', 'The token goes to the Court', 'dice'); } }
function gvEffect(G, n, q) { G.pend = { h: 'effect', side: 'D', d: { s: 'D', cid: 'xgov-g' + n, q: q, i: 0, cur: null, back: G.pend, got: [] } }; runEffects(G); }
function gvAct(G, s, mv, f) {   // true = done here
  if (s === 'D') { if (isGov(G, 'D', mv.i) && (f === 'E' || G.dice.D[mv.i] === 'W') && (mv.a === 'draw' || mv.a === 'card') && gvAwake(G, 'au') && G.C.gvau === 'citadel') G.gd.more = 1; G.gd.must = null; }
  switch (mv.a) {
    case 'hero': if (!CHARS[mv.c].gov) return false; gvWake(G, CHARS[mv.c].gov, mv.to); return true;
    case 'minion': if (CAPT.indexOf(mv.c) < 0) return false; if (mv.tk) { G.tok[mv.tk] = 0; G.flags.turn.tok = 1; } G.C[mv.c] = mv.to; log(G, 'G', CHARS[mv.c].n + ' enters the war at ' + REG[mv.to].n, 'minion'); ev(G, { k: 'char', c: mv.c, rid: mv.to }); tale(G, { k: 'minion', c: mv.c, rid: mv.to }); return true;
    case 'gvarm': gvArm(G, mv.n); return true;
    case 'gvfree': G.gv[mv.n].st = 'gone'; log(G, 'D', CHARS[GOV[mv.n].c].short + ' is freed at ' + REG[G.gv[mv.n].at].n + '. He leaves the war', 'gov'); ev(G, { k: 'gov', n: mv.n, st: 'free', rid: G.gv[mv.n].at }); return true;
    case 'gvgift': var c = GOV[mv.n].c, r = G.C[c]; log(G, 'D', CHARS[c].short + ' gives his second gift', 'gov');
      if (mv.k === 'walk') { G.gd.hush = 1; companyMove(G); return true; } if (mv.k === 'go') { G.pend = { h: 'charmove', side: 'D', d: { done: [], plus: 1 } }; return true; }
      gvEffect(G, mv.n, mv.k === 'send' ? [{ o: 'sepx', extra: 1 }] : gvRaise(mv.n)); return true;
  } return false;
}
function gvAfter(G) { if (!G.gd.more) return false; G.gd.more = 0; if (!(G.deck.DC.length + G.deck.DS.length)) return false; G.pend = { h: 'gvmore', side: 'D', d: {} }; if (G.mp) G.pend.d.seat = G.mp.seat; return true; }
function gvSeat(G, seat, m) {   // three and four players: whose governor, whose warlord
  if (m.a === 'gvarm' || m.a === 'gvgift' || m.t === 'gvtok') return mpSeatOf(G, m.n) === seat && !(m.a && mpBarN(G, m.n)); if (m.a === 'hero' && CHARS[m.c].gov) return mpSeatOf(G, CHARS[m.c].gov) === seat; return true;
}

// ---------------------------------------------------------------- in battle
function gvInBattle(G, B, awake) {   // governors of the Empire's army in this battle
  return G.gv ? govs(G).filter(function (n) { var V = G.gv[n]; if (V.st === 'awake') return bChars(G, B, 'D').indexOf(GOV[n].c) >= 0; var a = bArmies(G, B), x = B.as === 'D' ? a.att : a.def; return !awake && V.st === 'up' && V.at === (B.as === 'D' && !B.sortie ? B.from : B.to) && !!x && !!x[n] && x[n][2] > 0; }) : [];
}
function gvLead(G, B) { return B.round === 1 && gvAwake(G, 'va') && bComps(G, B).indexOf('gvva') >= 0 && !(B.r && B.r.restC.gvva) ? 3 - CHARS.gvva.ld : 0; }
function gvUnits(G, B, n) { var ar = bArmies(G, B), a = B.as === 'D' ? ar.att : ar.def; return !!(a && a[n] && a[n][0] + a[n][1] > 0); }
function gvReal(B, s) { var u = B.r.used[roleOf(B, s)]; return !!u && !CALL[u] && !B.r.cancel[s]; }   // an effect that can still be given up
function gvCardT(B, s) { return CARD[B.r.used[roleOf(B, s)]].cb.t; }
function gvRound(G, B) {   // the questions before the first step of a round; true = waits
  var r = B.r, g = r.gq || (r.gq = {});
  if (!g.a) { g.a = 1; var cs = gvReal(B, 'G') ? bChars(G, B, 'G').filter(function (c) { return CAPT.indexOf(c) >= 0; }) : []; if (cs.length) return cbQ(G, B, 'G', 'gvcapt', [{ v: '', w: 'Play ' + gvCardT(B, 'G') }].concat(cs.map(function (c) { return { v: c, w: CHARS[c].short + ' instead' }; }))); }
  if (!g.b) { g.b = 1; if (!B.gvb && gvReal(B, 'D') && r.op.G && !r.cancel.G && bComps(G, B).indexOf('gvhl') >= 0 && gvUnits(G, B, 'hl')) return cbQ(G, B, 'D', 'gvstop', [{ v: 0, w: 'Play ' + gvCardT(B, 'D') }, { v: 1, w: 'Cancel ' + gvCardT(B, 'G') }]); }
  if (!g.c) { g.c = 1; if (!B.gvn && gvBad(G, 'hl') && gvReal(B, 'G') && CAPT.indexOf(r.op.G) < 0 && r.op.D && !r.cancel.D && gvUnits(G, B, 'hl')) return cbQ(G, B, 'G', 'gvstop', [{ v: 0, w: 'Play ' + gvCardT(B, 'G') }, { v: 1, w: 'Cancel ' + gvCardT(B, 'D') }]); }
  return false;
}
function gvRoundA(G, B, q, v) {
  var r = B.r, s = q.side, f = other(s); if (!v) return;
  if (q.k === 'gvcapt') { r.gv0 = r.op.G; r.op.G = v; if (v === 'gvbat') { r.restC.gvbat = 1; if (r.gv0 === 'bats') r.cancel.D = 1; } log(G, 'G', CHARS[v].short + ' leads instead of the card: ' + CB[v].t, 'round'); return; }
  r.cancel.D = r.cancel.G = 1; if (s === 'D') B.gvb = 1; else B.gvn = 1; log(G, s, (s === 'D' ? CHARS.gvhl.short : 'The lost governor of Anatol') + ': the card of the ' + (f === 'G' ? 'Court' : 'Empire') + ' is cancelled', 'round');
}
function gvFight(G, B, k) {   // the warlord's gift at its step
  var r = B.r; if (k === 'gvbat') { r.lplus.G++; return false; }
  if (k === 'gvred') { r.plus.G += r.gv0 === 'relent' ? 2 : 1; cbLose(G, B, 'G', 1); return true; }
  (r.gv0 === 'despair' ? ['G'] : ['G', 'D']).forEach(function (s) { r.plus[s]++; r.lplus[s]++; }); return false;
}
function gvBanner(G, cs) { return cs.filter(function (c) { return CHARS[c].gov; }).sort(function (a, b) { return CHARS[a].lv - CHARS[b].lv; })[0] || null; }   // who lowers his leadership for the Queen's Banner when she is not there

// ---------------------------------------------------------------- the nineteen cards of the box (read on photos of all of them, 26 Dec)
function gvReg(G, n) { var V = G.gv && G.gv[n]; return !V || V.st === 'gone' ? null : V.st === 'awake' ? G.C[GOV[n].c] : V.at; }   // where a governor is, asleep, awake or lost
function gvHid(V) { return V.t.filter(function (t) { return !t.crown; }); }
function gvBadN(G) { return G.gv ? govs(G).filter(function (n) { return gvBad(G, n); }).length : 0; }
function gvLoose(G, n) { var V = G.gv && G.gv[n]; return !!V && V.st === 'up' && gvHid(V).length > 0 && !tableHas(G, 'unwelcome'); }   // a hidden tile may be taken from him
function gvBackOne(G, n, t) { var V = G.gv[n], h = gvHid(V); t = t || h[Math.floor(rngNext(G) * h.length)]; V.t.splice(V.t.indexOf(t), 1); G.pool.push(t); log(G, 'D', '1 hidden tile leaves ' + CHARS[GOV[n].c].short, 'gov'); ev(G, { k: 'gov', n: n, st: 'heal', rid: V.at }); }
function gvCan(G, q) { var o = q[0]; if (o.o === 'gvpull') return gvLoose(G, o.n); if (o.o === 'rec') return recOpts(G, 'D', o, { got: [] }).length > 0; if (o.o === 'gvlook') return OPS.gvlook.opts(G).length > 0; return OPS[o.o].opts(G, 'D', o, { got: [] }).length > 0; }
function gvRidersBy(G, rid) { var r = riderRegions(G); return [rid].concat(adj(rid)).some(function (x) { return r.indexOf(x) >= 0; }); }
function gvTries(G) { return !G.gv || gvEyes(G) < 1 || !gvCup(G).length ? [] : govs(G).filter(function (n) { return G.gv[n].st === 'up' && gvRidersBy(G, G.gv[n].at); }); }
function gvArmyKey(G, r) { return armyAt(G, r, 'D') ? r : inAt(G, r) && armySide(G.IN[r]) === 'D' && units(G.IN[r]) ? 'in:' + r : null; }
function gvWorkOn(G) { return G.gv ? govs(G).filter(function (n) { var r = gvReg(G, n); return r && gvArmyKey(G, r); }) : []; }
function gvPre(G, k) {
  switch (k) {
    case 'try': return gvTries(G).length > 0; case 'work': return gvWorkOn(G).length > 0;
    case 'folly': return !!G.gv && !!G.gv.au && G.gv.au.st === 'up';
    case 'valinor': return gvBadN(G) > 0 || REGIONS.some(function (r) { return r.set === 'strong' && r.nat === 'gr' && controller(G, r.id) === 'G'; });
  } return true;
}
Object.assign(OPS, {
  gvlevy: { opts: function (G, s, op, d) { return gvLevy(G, op, d.got); }, take: function (G, s, op, d, m) { d.got.push(m.rid); putIn(G, 'D', m.rid, op.nat, m.k); } },
  gvawake: { may: true, ask: 1, opts: function (G) { return tableHas(G, 'unwelcome') ? [] : govs(G).filter(function (n) { return G.gv[n].st === 'up' && !(n === 'au' && tableHas(G, 'folly2')) && controller(G, G.gv[n].at) === 'D' && compOnMap(G).some(function (c) { return G.C[c] === G.gv[n].at; }); }).map(function (n) { return { t: 'eopt', v: n, w: 'Wake ' + CHARS[GOV[n].c].short, rid: G.gv[n].at }; }); }, take: function (G, s, op, d, m) { nextOp(d); gvWake(G, m.v, G.gv[m.v].at); } },
  gvking: { run: function (G, s, op, d) { govs(G).forEach(function (n) { if (gvAwake(G, n)) d.q.splice(d.i, 0, { o: 'either', w: ['A skutatos', 'A Lamp Wraith'], q: ['r', 'l'].map(function (u) { return [{ o: 'rec', at: ['wraithpass'], nat: 'pt', u: [u] }]; }) }); }); } },
  gvor: { ask: 1, opts: function (G, s, op) { var o = []; op.w.forEach(function (w, i) { if (gvCan(G, op.q[i])) o.push({ t: 'eopt', v: i, w: w }); }); return o; }, take: function (G, s, op, d, m) { nextOp(d); d.q.splice.apply(d.q, [d.i, 0].concat(op.q[m.v])); } },
  gvpull: { run: function (G, s, op) { if (gvLoose(G, op.n)) gvBackOne(G, op.n); } },
  gvfate: { run: function (G, s, op, d) { var V = G.gv && G.gv[op.n]; if (V && V.st === 'bad') { V.st = 'gone'; log(G, 'D', CHARS[GOV[op.n].c].short + ' leaves the war', 'gov'); ev(G, { k: 'gov', n: op.n, st: 'free', rid: V.at }); return; } d.q.splice(d.i, 0, { o: 'gvor', w: ['Raise troops', 'A hidden tile goes back'], q: [op.q, [{ o: 'gvpull', n: op.n }]] }, { o: 'draw', d: 'DS', n: 1 }); } },
  gvstep: { opts: function (G) { return EMP.filter(function (n) { return G.pol[n].s > 1 || G.pol[n].s === 1 && G.pol[n].a; }).map(function (n) { return { t: 'epol', n: n }; }); }, take: function (G, s, op, d, m) { nextOp(d); polStep(G, m.n, 1, 'card'); log(G, s, NATIONS[m.n].n + ' steps toward war', 'pol'); ev(G, { k: 'pol', n: m.n }); } },
  gvlook: { opts: function (G) { var o = []; govs(G).forEach(function (n) { if (gvLoose(G, n)) gvHid(G.gv[n]).forEach(function (t) { o.push({ t: 'eopt', v: n + ':' + t.i, n: n, i: t.i, rid: G.gv[n].at, w: CHARS[GOV[n].c].short + ': take back ' + tileName(t) }); }); }); return o; }, take: function (G, s, op, d, m) { nextOp(d); gvBackOne(G, m.n, G.gv[m.n].t.filter(function (t) { return t.i === m.i; })[0]); } },
  gvserve: { opts: function (G) { return !G.gv ? [] : govs(G).filter(function (n) { var st = G.gv[n].st, r = gvReg(G, n); return (st === 'up' || st === 'awake') && (recOpts(G, 'D', { nat: n, at: [r], u: ['u'] }, { got: [] }).length > 0 || gvLoose(G, n)); }).map(function (n) { return { t: 'eopt', v: n, rid: gvReg(G, n), w: 'Serve ' + CHARS[GOV[n].c].short }; }); },
    take: function (G, s, op, d, m) { nextOp(d); d.q.splice(d.i, 0, { o: 'rec', at: [gvReg(G, m.v)], nat: m.v, u: ['u'] }, { o: 'gvpull', n: m.v }); } },
  gvvill: { opts: function (G, s, op, d) { if (d.got.length >= 4) return []; var o = []; EMP.forEach(function (n) { if (d.got.indexOf(n) >= 0) return; recSpots(G, 'D', { home: n }).filter(function (r) { return !inAt(G, r); }).forEach(function (r) { ['r', 'l'].forEach(function (k) { if (G.R[n][k === 'r' ? 0 : 2] > 0) o.push({ t: 'eopt', v: r + ':' + k, rid: r, nat: n, k: k, w: (k === 'r' ? 'Skutatos' : 'Strategos') + ' at ' + REG[r].n }); }); }); }); return o; },
    take: function (G, s, op, d, m) { d.got.push(m.nat); putIn(G, 'D', m.rid, m.nat, m.k); } },
  gvtry: { opts: function (G) { return gvTries(G).map(function (n) { return { t: 'eopt', v: n, rid: G.gv[n].at, w: 'Corrupt ' + CHARS[GOV[n].c].short }; }); }, take: function (G, s, op, d, m) { nextOp(d); gvCorrupt(G, m.v, G.pend); } },
  gvwork: { opts: function (G) { return gvWorkOn(G).map(function (n) { return { t: 'ehit', r: gvArmyKey(G, gvReg(G, n)), n: n }; }); }, take: function (G, s, op, d, m) { nextOp(d); hitArmy(G, m.r, hitsOf(dRoll(G, 3), gvBad(G, m.n) ? 4 : 5), 'G'); } },
  gvsail: { run: function (G, s) { var need = gvBadN(G) >= 2 ? 5 : 6; REGIONS.forEach(function (r) { var a = r.set === 'strong' && r.nat === 'gr' && !inAt(G, r.id) && armyAt(G, r.id, 'D'); if (!a || !a.gr) return; var n = Math.min(5, a.gr[0] + a.gr[1]); if (n) hitArmy(G, r.id, hitsOf(dRoll(G, n), need), s); }); } },
  gvcrow: { opts: function (G) { return crowNats(G).map(function (n) { return { t: 'epol', n: n }; }); }, take: function (G, s, op, d, m) {
    nextOp(d); G.pol[m.n].s = Math.min(3, G.pol[m.n].s + 1); log(G, 'G', NATIONS[m.n].n + ' steps back from war', 'pol'); ev(G, { k: 'pol', n: m.n }); var V = G.gv && G.gv[m.n]; if (!V || V.st !== 'up') return;
    d.q.splice(d.i, 0, { o: 'loseone', nat: m.n, army: 1 }); var cup = gvCup(G); if (!cup.length) return; var t = cup[Math.floor(rngNext(G) * cup.length)]; G.pool.splice(G.pool.indexOf(t), 1); V.t.push(t); log(G, 'G', '1 hidden tile on ' + CHARS[GOV[m.n].c].short, 'gov'); ev(G, { k: 'gov', n: m.n, st: 'tile', rid: V.at }); if (gvLevel(V) >= GOV[m.n].res) gvLost(G, m.n); } }
});
Object.assign(CB, {
  gvgod: { x: 1, t: 'Like One of the Old', i: 2, text: 'With an awake governor: first strike, 1 die per his leadership, 3+ hits.' },
  gvhope: { x: 1, t: 'Hope Yet', i: 4, text: 'With a governor who is not lost: he wakes where he stands, +1 to your re-roll.' },
  gvwax: { x: 1, t: 'The Lamp Waxes', i: 3, text: 'Defender beside a governor: +1 to all dice of both armies; if he is lost, only to yours.' } });
(function () {
  var rec = function (at, nat, u) { return { o: 'rec', at: [at], nat: nat, u: u }; }, C = function (rep, no, dk, t, n, cb, art, pre, eff, text, tab, off) { XK('gov', rep, no, dk, t, n, cb, art, pre, eff, text, tab); if (off) CARD['xgov-' + dk.toLowerCase() + (no < 10 ? '0' : '') + no].off = off; };
  C(null, 30, 'DC', 'C', 'Help in the Hour of Need', 'banner', 'dc13', '', [{ o: 'charmove' }, { o: 'gvawake' }], 'Move any of your companions on the map. Then wake one governor beside whom one of them stands.');
  C('dc23', 23, 'DC', 'C', 'The House of the Regents', 'brave', 'x-dc23', 'darianAu', [{ o: 'gvor', w: ['Raise 1 unit beside {darian}', 'A hidden tile leaves the Regent'], q: [[{ o: 'rec', hero: 'darian', nat: 'au', u: ['u'] }], [{ o: 'gvpull', n: 'au' }]] }, { o: 'draw', d: 'DS', n: 2 }], 'With {darian} in the land of the {au}: raise 1 {au} unit where he stands, or one hidden tile on the governor of {citadel} goes back. Then draw 2 strategy cards.');
  C(null, 25, 'DC', 'C', 'Not So Dark Here', 'gvgod', 'dc11', '', [{ o: 'gvstep' }, { o: 'gvlook' }], 'One Empire nation steps toward war. Then look at the tiles on a governor who is not lost and put one back in the cup.');
  C(null, 25, 'DS', 'M', 'Ever at Your Side', 'gvhope', 'ds14', '', [{ o: 'gvserve' }], 'Choose a governor who is not lost: raise 1 unit of his nation where he stands. Then one hidden tile on him, by chance, goes back.');
  C(null, 26, 'DS', 'M', 'Folk from the Hamlets', 'gvhope', 'ds21', '', [{ o: 'gvvill' }], 'Raise 1 skutatos or strategos for each of four Empire nations, each in a free town or stronghold of its own.');
  C('ds19', 19, 'DS', 'M', 'Men of {brightwater}', 'wall', 'ds17', '', [{ o: 'gvfate', n: 'hl', q: [rec('brightwater', 'hl', ['r', 'r'])] }], 'If the governor of Anatol is lost, remove him. Otherwise raise 2 {hl} skutatoi in {brightwater} or take one hidden tile off him, then draw a strategy card.', null, 'smithy');
  C('ds22', 22, 'DS', 'M', 'The Armourers\' Guard', 'valour', 'dc16', '', [{ o: 'gvfate', n: 'df', q: [rec('hammerdeep', 'df', ['u', 'l'])] }], 'If the governor of {hammerdeep} is lost, remove him. Otherwise raise 1 {df} unit and 1 strategos there or take one hidden tile off him, then draw a strategy card.', null, 'smithy');
  C('ds16', 16, 'DS', 'M', 'Thrakan Horsemen', 'day', 'ds05', '', [{ o: 'gvfate', n: 'va', q: [{ o: 'rec', comp: 'va', at: ['hallowmead'], nat: 'va', u: ['u', 'l'] }] }], 'If the governor of {hallowmead} is lost, remove him. Otherwise raise 1 {va} unit and 1 strategos in {hallowmead} or by a companion among the {va}, or take one hidden tile off him, then draw a strategy card.');
  C('ds24', 24, 'DS', 'M', 'Bowmen of {oakthrone}', 'valour', 'x-ds24', '', [{ o: 'gvfate', n: 'gr', q: [rec('oakthrone', 'gr', ['u'])] }], 'If the Abbot is lost, remove him. Otherwise raise 1 {gr} unit in {oakthrone} or take one hidden tile off him, then draw a strategy card.');
  C('ds08', 8, 'DS', 'M', 'Wise Counsel', 'panic', 'ds11', '', [{ o: 'gvor', w: ['Wake a nation: it steps toward war', 'Look at a governor\'s tiles'], q: [[{ o: 'polpick' }], [{ o: 'gvlook' }]] }], 'Wake one Empire nation and move it a step toward war. Or look at the tiles on a governor who is not lost and put one back in the cup.');
  C(null, 25, 'GC', 'C', 'A Cold Welcome', 'servant', 'gc16', '', [], 'Stays on the table: no tile leaves a governor, and he wakes only when his nation is at war. The Empire ends it with an Any die, or an Envoy die when a companion stands beside a governor who is not lost.', 'unwelcome');
  C(null, 26, 'GC', 'C', 'The West Has Failed', 'vain', 'gc08', 'gv:try', [{ o: 'gvtry' }], 'Try to corrupt a governor in or next to a region with Lamp Wraiths. No die leaves the watch box for it.');
  C(null, 25, 'GS', 'M', 'The Lamp of the Capital Burns', 'gvwax', 'gs11', '', [], 'Stays on the table: once a round a Levy die of the Court may be used as a Decree die. The Empire ends it with an Any die, or with any die and one Lamp.', 'barad');
  C(null, 26, 'GS', 'A', 'The Work of the Court', 'gvwax', 'gs09', 'gv:work', [{ o: 'gvwork' }], 'Choose a region with a governor and an Empire army: 3 dice, each 5+ hits, 4+ if he is lost.');
  C('gs06', 6, 'GS', 'M', 'Bringer of Bad News', 'host', 'ds18', 'crow', [{ o: 'gvcrow' }], 'The Relic or a companion is in an Empire nation that is not at war: it goes 1 step back. If its governor is neither awake nor lost, lay a hidden tile on him and the Empire removes 1 unit of that nation.');
  C('gs18', 18, 'GS', 'M', 'A Ruler Stands Up', 'relent', 'x-gs18', 'gvking', [{ o: 'rec', at: ['wraithpass'], nat: 'pt', u: ['r', 'r', 'r', 'r', 'r', 'l'] }, { o: 'gvking' }], 'With {kestrel} crowned or the governor of {citadel} awake: raise 5 Throne skutatoi and 1 Lamp Wraith in {wraithpass}, and 1 skutatos or Wraith more for each awake governor.');
  C('gs05', 5, 'GS', 'M', 'Threats and Sweet Words', 'engine', 'gs10', '', [], 'Stays on the table: the Empire cannot use a Levy die for a sleeping nation or to wake a governor. Ends when a governor is lost, or an Empire nation steps toward war through an attack or a companion\'s gift.', 'bribes');
  C('gs03', 3, 'GS', 'A', 'The Regent Despairs', 'engine', 'ds08', 'gv:folly', [], 'While the governor of {citadel} sleeps: he cannot wake, and the Empire plays no battle card in {citadel} or where he stands. It ends this with an Any die, or any die if {orrin}, {darian} or crowned {kestrel} stands beside him.', 'folly2');
  C('gs01', 1, 'GS', 'A', 'The Monks Sail Away', 'strife', 'ds15', 'gv:valinor', [{ o: 'gvsail' }], 'When you hold a stronghold of the {gr} or a governor is lost: in each of the monks\' strongholds not under siege, a die for each of their units (up to 5). Each 6 hits; 5+ when two governors are lost.');
})();
// ---- cards on the table that a die ends, and the second lamp
function gvDrops(G, i, f, asFace) {
  var o = [], any = !asFace && f !== 'W', will = asFace === 'C', drop = function (tab, extra) { var m = { a: 'dropt', c: tableCard(G, tab) }; if (extra) m.lamp = 1; o.push(m); };
  if (tableHas(G, 'unwelcome') && f === 'C' && (will || !asFace && govs(G).some(function (n) { var r = gvReg(G, n); return r && G.gv[n].st !== 'bad' && compOnMap(G).some(function (c) { return G.C[c] === r && !CHARS[c].gov; }); }))) drop('unwelcome');
  if (tableHas(G, 'folly2')) { var r = gvReg(G, 'au'); if (will || any && ['orrin', 'kindled', 'darian', 'queen'].some(function (c) { return r && G.C[c] === r; })) drop('folly2'); }
  if (tableHas(G, 'barad')) { if (will) drop('barad'); if (any && G.lamps.D > 0 && !G.lampUsed.D) drop('barad', 1); }
  return o;
}
function gvSecond(G, i, f, asFace) {   // the Court's Levy die as a Decree die
  if (f !== 'M' || asFace || G.flags.turn.barad || !tableHas(G, 'barad')) return []; var o = ['C', 'S'].filter(function (k) { return G.deck['G' + k].length; }).map(function (k) { return { a: 'draw', d: 'G' + k, bar: 1 }; });
  G.hand.G.forEach(function (c) { if (CARD[c].type !== 'M' && playable(G, 'G', c, ['E'], i)) o.push({ a: 'card', c: c, bar: 1 }); }); return o;
}
Object.keys(GOV).forEach(function (n) { var c = CHARS[GOV[n].c], id = 'xgov-g' + n; CARD[id] = { id: id, no: 0, deck: 'DX', type: 'C', n: c.short, pre: '', eff: [], text: c.out, art: '', cb: { op: 'none', t: '', i: '', text: '' }, tab: null, x: 'gov' }; });   // the heading of a gift's questions, no card

// ---------------------------------------------------------------- the computer player
function gvPost(G, c, to) { var v = 0; govs(G).forEach(function (n) { var V = G.gv[n]; if (V.at !== to || CHARS[c].gov || CHARS[c].nat && CHARS[c].nat !== n) return; if (V.st === 'bad') v += 0.7; else if (V.st === 'up' && V.t.length) v += 0.35; }); return v; }
function gvWorth(G, s, o) {
  switch (o.o) {
    case 'gvawake': return OPS.gvawake.opts(G).length ? 1.4 : 0.3; case 'gvking': return govs(G).filter(function (n) { return gvAwake(G, n); }).length * 0.16;
    case 'gvor': return 0.7; case 'gvfate': return gvBad(G, o.n) ? 1 : 0.9; case 'gvstep': return 0.3; case 'gvlook': return OPS.gvlook.opts(G).length ? 0.5 : 0; case 'gvserve': return 0.8; case 'gvvill': return 1.2;
    case 'gvtry': return gvTries(G).length ? 1 : 0; case 'gvwork': return 0.6; case 'gvsail': return 0.4; case 'gvcrow': return 0.9;
  } return 0;
}
function gvScore(G, s, m) {
  switch (m.a) {
    case 'hero': if (!CHARS[m.c].gov) return null; var n = CHARS[m.c].gov, V = G.gv[n]; return (G.gd.D ? 0.75 : 1.5) + V.t.filter(function (t) { return !t.crown; }).length * 0.45 + (atWar(G, n) ? 0.25 : 0);
    case 'minion': return CAPT.indexOf(m.c) < 0 ? null : (G.gd.G ? 0.7 : 1.5) + Math.min(6, WAR.st(G, G.A[m.to])) * 0.03;
    case 'gvarm': return 0.5; case 'gvfree': return 1.1;
    case 'gvgift': return m.k === 'walk' ? WAR.walk(G) + 0.5 : m.k === 'send' ? WAR.send(G).v + 0.1 : m.k === 'go' ? WAR.moveHero(G).v + 0.1 : m.n === 'df' ? 0.95 : 1.3;
  } return null;
}
function gvTop(G, s, ms) {   // moves that use no die: [{m, v}]
  return ms.filter(function (m) { return m.t === 'corr' || m.t === 'gvtok'; }).map(function (m) {
    if (m.t === 'gvtok') return { m: m, v: { gr: WAR.walk(G) + 0.35, au: 0.8, df: 0.9, hl: 1.2, va: 1.2 }[m.n] - 0.1 * left(G, 'D') };
    var V = G.gv[m.n], need = GOV[m.n].res - gvLevel(V), k = Math.min(3, gvEyes(G) - 1), v = 0.55 + k * 0.16 + (need <= 1 ? 0.7 : need === 2 ? 0.35 : need === 3 ? 0.15 : 0) + { au: 0.35, va: 0.25, hl: 0.15, df: 0, gr: 0 }[m.n];
    if (G.F.road >= 0) v -= 0.45; else if (G.F.hid && gateDist(G.F.loc) - G.F.prog <= 2 || WAR.plan(G, 'G') === 'hunt') v -= 0.25; return { m: m, v: v }; });
}
function gvPick(G, s, ms, best) {
  var p = G.pend, d = p.d, rk = s === 'D' ? { W: 6, E: 3.5, X: 3.6, M: 3.4, C: 3.2 } : { M: 4, X: 4.2, A: 3.8, E: 3, C: 2.2 };
  switch (p.h) {
    case 'gvlay': var need = GOV[d.n].res - gvLevel(G.gv[d.n]); if (G.x.contest) return ms[d.l[d.l.length - 1].v >= Math.min(need, 2) ? 0 : 1]; return best(function (m) { var t = d.l[m.i]; return t.v >= need ? 10 - t.v : t.v; });   // enough and no more, else the highest
    case 'gvdrop': return best(function (m) { if (m.i === 'y') return -1; var f = G.dice[s][m.i], g = isGov(G, s, m.i); return -(rk[f] || 0) - (g && s === 'D' && govs(G).some(function (n) { return gvGifts(G, n).length && (f === GOV[n].face || f === 'W' || G.gv[n].tok); }) ? 1.5 : 0) - (s === 'D' && f === 'C' && G.dice.D.filter(function (x) { return x === 'C'; }).length < 2 ? 1 : 0); });
    case 'gvagain': return best(function (m) { return !m.s ? 0 : m.s === 'D' ? /[WE]/.test(G.dice.D[G.gd.iD]) || G.dice.D[G.gd.iD] === 'M' ? 1 : -1 : /[CE]/.test(G.dice.G[G.gd.iG]) ? 0.8 : -1; });
    case 'gvmore': return ms[0];
    case 'effect': if (d.cur.o === 'gvlook') return best(function (m) { return m.t === 'eskip' ? -9 : G.gv[m.n].t.filter(function (t) { return t.i === m.i; })[0].v; });
      if (d.cur.o === 'gvtry') return best(function (m) { return gvLevel(G.gv[m.v]) - GOV[m.v].res; }); if (d.cur.o === 'gvwork') return best(function (m) { return units(keyArmy(G, m.r)) + (gvBad(G, m.n) ? 5 : 0); });
      if (/^gv(awake|levy|or|serve|vill|crow)$/.test(d.cur.o)) return ms[0]; if (d.cur.o === 'either' && d.cid === 'xgov-gs18') return ms[G.R.pt[0] > 0 ? 0 : 1] || ms[0];
  } return null;
}
function gvCbPick(G, B, q) {   // the answers in battle
  var r = B.r, op = r.op, wG = cbWorth(G, B, 'G', op.G), wD = op.D ? cbWorth(G, B, 'D', op.D) : 0;
  if (q.k === 'gvcapt') { var w = { gvbat: 1.3 + (op.G === 'bats' ? 2 : 0), gvred: inBattle(G, B, 'G').u > 3 ? op.G === 'relent' ? 2 : 1.2 : 0, gvrun: 1.1 }, b = ''; q.o.forEach(function (o) { if (o.v && w[o.v] > Math.max(wG + 0.2, w[b] || 0)) b = o.v; }); return b; }
  return q.side === 'D' ? (wG > wD + 0.3 ? 1 : 0) : wD > wG + 0.3 ? 1 : 0;
}
function gvCount(G) { return G.gv ? govs(G).reduce(function (t, n) { return t + G.gv[n].t.length; }, 0) : 0; }
function gvBadState(G) {   // for checkInvariants
  var o = [], c = G.pool.filter(function (t) { return t.crown; }).length + G.drawn.filter(function (t) { return t.crown; }).length + govs(G).reduce(function (t, n) { return t + G.gv[n].t.filter(function (x) { return x.crown; }).length; }, 0); if (c > 2) o.push('diadem tiles ' + c);
  for (var bp = G.pend, tq = false; bp; bp = bp.d && bp.d.back) if (/^(tileq|gvlay|damage|battle)$/.test(bp.h)) tq = true;
  var std = G.pool.concat(G.drawn).filter(function (t) { return !t.sp && !t.crown; }).length + govs(G).reduce(function (t, n) { return t + G.gv[n].t.filter(function (x) { return !x.crown; }).length; }, 0); if (std > 16) o.push('tiles ' + std);
  govs(G).forEach(function (n) { var V = G.gv[n]; if ((V.st === 'awake') !== isOnMap(G, GOV[n].c)) o.push('governor ' + n + ' ' + V.st + ' ' + G.C[GOV[n].c]); if (V.st === 'up' && !tq && !gvHeld(G, n, V.at)) o.push('governor ' + n + ' stands nowhere'); if (V.st !== 'up' && V.t.length) o.push('tiles on ' + n); if (V.st === 'up' && gvLevel(V) >= GOV[n].res) o.push('governor ' + n + ' should be lost'); });
  ['D', 'G'].forEach(function (s) { if (G.gd['i' + s] >= G.dice[s].length) o.push('governor\'s die ' + s); }); return o;
}
