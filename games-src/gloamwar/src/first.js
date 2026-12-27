/* The first game = the real war on the whole table against an easy rival (FIRST-GAME.md). Loaded last.
   Nothing is hidden, locked or changed. The only extra: one line under the caption when a rule first matters, beside the thing it is about. */
var FG = {};
FG.on = function () { return !!(window.G && G.first); };
FG.lift = function () { var i = T2.sel; return i < 0 ? '' : T2.as || G.dice[T2.me()][i]; };
FG.lit = function (f) { return function () { return FG.lift() === f || f === 'A' && FG.lift() === 'X'; }; };
FG.idle = function () { return G.phase === 'act' && T2.sel < 0 && !T2.lamp; };
FG.NOTES = [   // id, whose game, when it matters, the line (at most 14 words), the thing it is about (ringed). The first that fits is said, each once
  ['aim', 'D', function () { return G.turn === 1 && G.phase === 'company'; }, 'Bring the relic to the Furnace, or take 4 points of his cities.', '#t2road, #t2goal'],
  ['huntG', 'G', function () { return G.phase === 'hunt'; }, 'Dice you send to the Watch look for the relic. They are missing for your armies.', '#t2wbox'],
  ['turn', 'DG', function () { return G.turn === 1 && FG.idle(); }, 'Take one die, or touch a piece. Then he takes one of his.', '#t2tray .t2dd'],
  ['box', 'D', function () { return G.hb.g > 0 && FG.idle(); }, function () { return 'He put ' + G.hb.g + (G.hb.g === 1 ? ' die' : ' dice') + ' in the Watch box. They look for your relic.'; }, '#dkHt'],
  ['seen', 'D', function () { return !G.F.hid && G.F.road < 0 && FG.idle(); }, 'He saw the relic. Hide it with an Envoy die before it walks again.', '#company'],
  ['walk', 'D', FG.lit('C'), 'Touch the relic to walk one step. Each step makes the next one riskier.', '#company'],
  ['army', 'DG', FG.lit('A'), 'Touch an army. Only nations at war may attack or enter other lands.', '.ob.nats'],
  ['raise', 'DG', FG.lit('M'), 'Touch one of your nations on the road to war. At War it can raise troops.', '.ob.nats'],
  ['card', 'DG', FG.lit('E'), 'Touch a card to play it, or a deck to draw one.', '.ob.hand, .ob.decks'],
  ['any', 'D', FG.lit('W'), 'This die may be anything. It can also bring a great hero.', '#t2tray .t2d.up'],
  ['lamp', 'DG', function () { return G.turn > 1 && FG.idle() && T2.has('lamps') && !G.lampUsed[T2.me()]; }, function () { return 'A Lamp turns one die to the face you need, once a round.' + (T2.me() === 'D' ? ' Then he gets it.' : ''); }, '#t2tray .t2lamp'],
  ['taint', 'D', function () { return G.F.taint >= 4 && G.phase === 'company'; }, 'At 12 corruption you lose. Resting in your own city heals one.', '#t2corr'],
  ['siege', 'DG', function () { return Object.keys(G.IN).some(function (r) { return armySide(G.IN[r]) === T2.me(); }) && G.phase === 'act'; }, 'A besieged army cannot leave. Send help, or break out with a die.', ''],
  ['champ', 'D', function () { return MINIONS.some(function (c) { return isOnMap(G, c); }) && FG.idle(); }, 'Each champion he brings gives him one more die.', '#dkRv'],
  ['champG', 'G', function () { return MINIONS.every(function (c) { return !isOnMap(G, c); }) && G.turn > 1 && FG.idle(); }, 'A champion gives you one more die a round. A Levy die brings one.', '.ob.heroes'],
  ['points', 'D', function () { return vpOf(G, 'G') >= 4 && FG.idle(); }, function () { return 'He holds ' + vpOf(G, 'G') + ' points of your cities. At 10 he wins.'; }, '#t2goal'],
  ['pointsG', 'G', function () { return vpOf(G, 'G') >= 1 && FG.idle(); }, function () { return 'Your first points: ' + vpOf(G, 'G') + ' of 10. A city gives 1, a stronghold 2.'; }, '#t2goal'],
  ['road', 'DG', function () { return G.F.road >= 0; }, 'The five last steps. A tile is drawn for each one.', '#t2road'],
  ['plan', 'DG', function () { return FG.idle() && !(G.used[T2.me()] || []).some(function (u) { return u; }) && !!FG.plan(); }, function () { return FG.plan(); }, '']
];
FG.plan = function () {   // one good plan for this round, once, at its first die: an offer in words, the place lit when I ask for it (PH.hint)
  var F = G.first; if (F.pt !== G.turn) { F.pt = G.turn; var p = PH.plan(); F.p = p ? 'One plan for this round: ' + p.t.charAt(0).toLowerCase() + p.t.slice(1) + '. ' + p.gain : ''; } return F.p;
};
FG.note = function () {
  document.querySelectorAll('.ckring').forEach(function (e) { e.classList.remove('ckring'); });
  if (!FG.on() && G && G.x && T2.myTurn() && !G.pend && !SIMPLE.pending && !DIR.busy() && !PH.pick) return SEATS.note(); if (!FG.on() || !T2.myTurn() || G.pend || SIMPLE.pending || DIR.busy() || PH.pick || PH.adv || T2.from || T2.split) return '';
  var F = G.first, t = F.told, k = G.log.length, me = T2.me(), n = FG.NOTES.filter(function (x) { return x[1].indexOf(me) >= 0 && (x[0] === 'plan' ? t.plan !== G.turn || F.last === 'plan' && F.at === k : !t[x[0]] || F.last === x[0] && F.at === k) && x[2](); })[0]; if (!n) return '';
  if (F.last !== n[0] || F.at !== k) { t[n[0]] = G.turn; F.last = n[0]; F.at = k; }   // a line stays until something happens
  if (n[4]) document.querySelectorAll(n[4]).forEach(function (e) { e.classList.add('ckring'); });
  return typeof n[3] === 'function' ? n[3]() : n[3];
};
FG.sum = function () {   // what the last round changed, said once at the start of the next
  var F = G.first, n = { t: G.turn, w: SIMPLE.track().w, c: G.F.taint, a: vpOf(G, 'G'), b: vpOf(G, 'D') }, o = F.was; if (o && o.t === n.t) return; F.was = n; if (!o) return;
  var x = n.w - o.w, y = n.c - o.c; F.sum = 'Last round: relic ' + (x ? x + (x === 1 ? ' step' : ' steps') : 'stood still') + ', ' + (y > 0 ? 'corruption up ' + y : y < 0 ? 'corruption down ' + -y : 'no harm') + (n.a > o.a ? '. He took ' + (n.a - o.a) + (n.a - o.a === 1 ? ' point.' : ' points.') : n.b > o.b ? '. You took ' + (n.b - o.b) + '.' : '.');
};
FG.start = function () {
  ls('gw-first', 1); try { localStorage.setItem('gw-played', '1'); } catch (e) { }
  startGame({ side: UI.side, level: 'easy', noGoal: true }); G.first = { told: {} }; UI.level = 'easy'; render(); TN.aim();
};
FG.title = function () {
  var sb = document.getElementById('startB'), row = sb && sb.parentNode, last = ls('gw-war'); if (!sb) return; var done = +ls('gw-first') === 2;
  var full = function () { startWar(null); }, short = function () { startWar(last ? nextWar(last) : WARS[0].id); };   // the short war is a named extra
  var add = function (id, t, f) { var b = document.getElementById(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn big'; row.appendChild(b); } b.innerHTML = t; b.onclick = f; return b; };
  sb.innerHTML = done ? 'Play the full war<small>' + SEATS.with() + '</small>' : 'First game<small>The real war, with help</small>'; sb.onclick = startMain = done ? full : FG.start;
  add('fullB', done ? 'First game' : 'Play the full war<small>' + SEATS.with() + '</small>', done ? FG.start : full); add('shortB', 'Short war', short).title = 'Our own start in the middle of the war';
  var on = SEATS.words(); add('boxB', 'Players and boxes' + (on ? '<small>' + on + '</small>' : ''), SEATS.open);
  add('bxB', 'Boxes and cards', null).setAttribute('data-bx-open', '');
  add('chapB', 'Chapters', function () { if (window.CAMP && CAMP.open) CAMP.open(); });
};
// ---------------------------------------------------------------- wiring
(function () {
  var sh = showTitle; showTitle = function () { sh.apply(this, arguments); FG.title(); };
  var sr = showResult; showResult = function () { if (FG.on()) ls('gw-first', 2); return sr.apply(this, arguments); };
  var pt = T2.paint, key = '', tm = 0; T2.paint = function () {
    if (FG.on()) FG.sum(); var r = pt.apply(this, arguments), k = FG.on() && TW.mine() ? G.log.length + '/' + T2.sel : '';
    if (k !== key) { key = k; clearTimeout(tm); document.body.classList.remove('fghelp'); if (k) tm = setTimeout(function () { document.body.classList.add('fghelp'); }, 8000); } return r;
  };
  addEventListener('load', FG.title);
})();
