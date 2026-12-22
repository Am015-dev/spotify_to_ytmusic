// The first game: one real game against an easy rival. Nothing is faked; the table only fills up step by step (playbook chapter 2).
// Stage 1 (generation 1): company, cards, income. Stage 2 (2 and 3): the planet, tiles, projects. Stage 3 (4 and 5): goals, prizes, card actions.
// Stage 4 (from 6): everything, and how it ends. Each rule is said once, when it first matters, with its reason. Free choice all the time.
var FG = {
  corps: ['c02', 'c04'], cards: ['p001', 'p012', 'p042', 'p025', 'p031', 'p145', 'p185', 'p019', 'p070', 'p148'], rival: { corp: 'c03', cards: ['p002', 'p021', 'p181', 'p187', 'p005', 'p154', 'p150', 'p014', 'p032', 'p047'] },
  // new cards of generations 2 to 4: mine, then the rival's (generation bonuses may shift them a little)
  next: [['p005', 'p137', 'p149', 'p066'], ['p028', 'p041', 'p161', 'p196'], ['p136', 'p014', 'p143', 'p044'], ['p106', 'p192', 'p084', 'p008'], ['p097', 'p018', 'p176', 'p120'], ['p022', 'p036', 'p129', 'p155']],
  stage: [0, 1, 2, 2, 3, 3],
  end: [null,
    ['Your company earns', function (e) { return 'Each harvest now brings you <b>' + e + ' credits</b>. The brown boxes on your cards made it grow.'; }, 'New: the planet. Raise its warmth, air and seas, and put tiles on it.'],
    ['The planet changes', function () { var a = OH.score(0).total, b = OH.score(1).total; return 'You have <b>' + a + ' points</b>, your rival ' + b + '. ' + (a >= b ? 'Every step you raised counts as a point and as income.' : 'Each step you raise is a point and income: that is how to catch up.'); }, 'New: five goals, five prizes, and actions on your cards.'],
    ['Now the whole game', function () { var a = OH.score(0).total, b = OH.score(1).total; return 'You ' + a + ', rival ' + b + '.'; }, 'Everything is on the table now. The game ends when the planet has 8°, 14 % oxygen and 9 oceans. Most points wins.']]
};
function fgStage() { return FG.stage[OH.G.gen] || 4; }
function fgClass() { document.body.classList.remove('fg1', 'fg2', 'fg3'); if (UI.fg) document.body.classList.add('fg' + UI.fg); }
function fgStart() {
  begin({ seed: 2212, players: 2, lv: 'easy' }); RUN++; UI.busy = false; var G = OH.G, all = [], P = G.pl;
  P.forEach(function (p) { G.deck = G.deck.concat(p.offer.cards); }); [FG.cards, FG.rival.cards].concat(FG.next).forEach(function (l) { all = all.concat(l); }); G.deck = G.deck.filter(function (id) { return all.indexOf(id) < 0; });
  FG.next.slice().reverse().forEach(function (l) { G.deck = G.deck.concat(l.slice().reverse()); });
  P[0].offer = { corps: FG.corps.slice(), cards: FG.cards.slice() }; P[1].offer = { corps: [FG.rival.corp], cards: FG.rival.cards.slice() }; P[1].plan = 'green'; UI.fg = 1; UI.seen = {}; UI.last = { players: 2, lv: 'easy' }; fgClass(); LS.set('oh3_first', 1); next();
}
// a rule is told once, the first time it matters
function once(k, t) { if (UI.seen[k]) return null; UI.seen[k] = OH.G.gen * 10 + OH.G.acts + 1; UI.tell = k; return t; }
function fgSeen(m) { UI.seen['did:' + m.t] = 1; }
function fgLine() {
  var G = OH.G, P = P0(), st = UI.fg, can = P.hand.filter(function (id) { return OH.playable(0, id); }), t = null, prod = can.filter(function (id) { return C[id].play.some(function (o) { return o.op === 'prod' && o.n > 0; }); });
  if (st === 1) { t = prod.length && once('prod', 'Play a card. Brown boxes pay you at every harvest.') || G.acts && once('two', 'One more action, or end your turn.') || !can.length && !G.acts && once('nopay', 'Nothing more you can pay for? Pass: the harvest comes.'); }
  if (st === 2) t = once('planet', 'Projects raise the planet: +1 rating is a point and 1 credit each harvest.') || canGreen() && once('green', 'You have 8 plants: tap them for a greenery, it makes oxygen.') || canHeat() && once('heat', 'You have 8 heat: tap it to warm the planet one step.') || OH.cities(0) && once('city', 'Your city scores 1 point for each greenery beside it.');
  if (st === 3) t = Object.keys(G.milestones).length < 3 && once('goals', 'Goals are first come, first served: 8 credits for 5 points.') || OH.actionSources(0).length && once('acts', 'A card with a red arrow works once each generation, for free.') || G.acts === 0 && once('prizes', 'A prize gives 5 points to whoever leads it at the end.');
  if (st === 4) t = once('all', 'The planet needs ' + OHAI.left(G) + ' more steps. Then the points count.');
  if (t) { var r = { prod: '#hand .card.can', planet: L.wide ? '#proj' : '#sp', green: '.well.plant', heat: '.well.heat', goals: L.wide ? '#goals' : '#sg', acts: L.wide ? '#mine .mini' : '#me' }[UI.tell]; if (r) setTimeout(function () { ringOn(r); }, 30); }
  return t;
}
function fgPlace(t) { var s = { city: 'Leave room around a city: greenery beside it scores.', greenery: 'Beside your city a greenery counts twice.', ocean: 'Cubes on a space are yours when you cover it.' }[t]; if (!UI.sel && s) { s = once('pl:' + t, s); if (s) setLine(s, UI.undo.length ? [['undo', 'Undo', '']] : []); } }
function fgIdle() {   // about 10 seconds without a move: one idea, it does not block and leaves with the next move
  idleT = setTimeout(function () { if (!UI.fg || !myTurn() || UI.win || $('hand').querySelector('.ring')) return; hint(); }, TEST ? 1e8 : 10000);
}
function fgStageEnd() {
  var s = fgStage(); if (s <= UI.fg) return false; var e = FG.end[UI.fg], P = P0(); if (!e) { UI.fg = s; fgClass(); return false; }
  openWin(e[0], '<p style="font-size:1.12em">' + e[1](P.tr + P.prod.mc) + '</p><p>' + e[2] + '</p>', (UI.fg < 3 ? '<button class="btn" data-do="know">I know this</button>' : '') + '<span class="sp"></span><button class="btn go" data-do="stage">Go on</button>', { stay: true, k: 'stage', w: 560 }); return true;
}
function fgNext() { UI.fg = fgStage(); fgClass(); render(); save(); mine(); }
function fgSkip() { UI.fg = 4; UI.seen.all = 1; fgClass(); render(); save(); mine(); }
// the rival plays only what is on the table: no projects in stage 1, no goals or prizes before stage 3
(function () { var ok = OH.validMoves; OH.validMoves = function () { var l = ok(), G = OH.G; if (!UI.fg || !G || G.phase !== 'action' || G.pending) return l; return l.filter(function (m) { return !(UI.fg < 2 && (m.t === 'std' || m.t === 'green' || m.t === 'heat') || UI.fg < 3 && (m.t === 'mile' || m.t === 'award')); }); }; })();
// ---------- start ----------
GXV.watch(layout); if (!/[?&]scn=/.test(location.search)) title(); UI.ready = true;
