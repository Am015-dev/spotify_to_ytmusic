/* The first game = the real war on the whole table against an easy rival (FIRST-GAME.md). Loaded last.
   Nothing is hidden, locked or changed. The only extra: one line under the caption when a rule first matters, beside the thing it is about. */
var FG = {};
FG.on = function () { return !!(window.G && G.first); };
FG.lift = function () { var i = T2.sel; return i < 0 ? '' : T2.as || G.dice[T2.me()][i]; };
FG.holds = function (f) { return function () { return FG.lift() === f; }; };
FG.fallen = function () { return Object.keys(G.C).filter(function (c) { return G.C[c] === 'dead' && COMPANIONS.indexOf(c) >= 0 && !(c === 'kestrel' && isOnMap(G, 'queen')) && !(c === 'orrin' && isOnMap(G, 'kindled')); })[0]; };
FG.lit = function (f) { return function () { return FG.lift() === f || f === 'A' && FG.lift() === 'X'; }; };
FG.idle = function () { return G.phase === 'act' && T2.sel < 0 && !T2.lamp; };
FG.NOTES = [   // id, whose game, when it matters, the line (at most 14 words), the thing it is about (ringed). The first that fits is said, each once
  ['aim', 'D', function () { return G.turn === 1 && G.phase === 'company'; }, 'Red rings score for you: a city 1 point, a stronghold 2.', '#t2goal', 1],
  ['huntG', 'G', function () { return G.phase === 'hunt'; }, 'Dice you send to the Watch look for the relic. They are missing for your armies.', '#t2wbox'],
  ['points', 'D', function () { return vpOf(G, 'G') > 0 && FG.idle(); }, function () { return 'He holds ' + FG.held('G') + ': ' + vpOf(G, 'G') + ' of the 10 points he needs.'; }, '#t2goal'],
  ['fight', 'DG', function () { return FG.stage() === 3 && FG.idle() && !FG.since('battle', T2.me(), /attacks|storms|sallies/); }, function () { return Object.keys(G.A).some(function (r) { return armyAt(G, r, T2.me()) && attackTargets(G, T2.me(), r).length; }) ? 'To attack: touch your army, then the enemy army beside it.' : 'No army of yours can attack yet: its nation must be at war.'; }, '.ob.nats'],
  ['turn', 'DG', function () { return G.turn === 1 && FG.idle(); }, 'Take one die, or touch a piece. Then he takes one of his.', '#t2tray .t2dd'],
  ['box', 'D', function () { return G.hb.g > 0 && FG.idle(); }, function () { return 'He put ' + G.hb.g + (G.hb.g === 1 ? ' die' : ' dice') + ' in the Watch box. They look for your relic.'; }, '#dkHt'],
  ['seen', 'D', function () { return !G.F.hid && G.F.road < 0 && FG.idle(); }, 'He saw the relic. Hide it with an Envoy die before it walks again.', '#company'],
  ['prog', 'D', function () { return G.F.hid && G.F.road < 0 && G.F.prog > 0 && FG.idle(); }, function () { return '"Relic +' + G.F.prog + '": it walked ' + G.F.prog + (G.F.prog === 1 ? ' step' : ' steps') + ' since he last saw it.'; }, '#company'],
  ['fallen', 'D', function () { return FG.idle() && !!FG.fallen(); }, function () { return CHARS[FG.fallen()].short + ' is gone for good: wakes no nation, leads no army.'; }, '.ob.heroes'],
  ['walk', 'D', FG.holds('C'), 'Envoy: the relic walks one step, or a hero travels.', '#company'],
  ['envoyG', 'G', FG.holds('C'), 'Envoy: your Wraiths and champions fly, or lead one army.', ''],
  ['legion', 'DG', FG.holds('X'), 'Legion: march, attack, raise troops or call a nation.', '.ob.nats'],
  ['army', 'G', FG.holds('A'), 'March: two armies move, or one attacks.', '.ob.nats'],
  ['raise', 'DG', FG.holds('M'), 'Levy: call a nation one step to war. At war it raises troops.', '.ob.nats'],
  ['card', 'DG', FG.holds('E'), 'Decree: play any card, or draw one from a deck.', '.ob.hand, .ob.decks'],
  ['any', 'D', FG.holds('W'), 'Any: use it as every other face. It also brings great heroes.', '#t2tray .t2d.up'],
  ['lamp', 'DG', function () { return G.turn > 1 && FG.idle() && T2.has('lamps') && !G.lampUsed[T2.me()]; }, function () { return 'A Lamp turns one die to the face you need, once a round.' + (T2.me() === 'D' ? ' Then he gets it.' : ''); }, '#t2tray .t2lamp'],
  ['taint', 'D', function () { return G.F.taint >= 4 && G.phase === 'company'; }, 'At 12 corruption you lose. Resting in your own city heals one.', '#t2corr'],
  ['siege', 'DG', function () { return Object.keys(G.IN).some(function (r) { return armySide(G.IN[r]) === T2.me(); }) && G.phase === 'act'; }, 'A besieged army cannot leave. Send help, or break out with a die.', ''],
  ['champ', 'D', function () { return MINIONS.some(function (c) { return isOnMap(G, c); }) && FG.idle(); }, 'Each champion he brings gives him one more die.', '#dkRv'],
  ['champG', 'G', function () { return MINIONS.every(function (c) { return !isOnMap(G, c); }) && G.turn > 1 && FG.idle(); }, 'A champion gives you one more die a round. A Levy die brings one.', '.ob.heroes'],
  ['pointsG', 'G', function () { return vpOf(G, 'G') >= 1 && FG.idle(); }, function () { return 'Your points: ' + vpOf(G, 'G') + ' of 10. A city gives 1, a stronghold 2.'; }, '#t2goal'],
  ['aimG', 'G', function () { return FG.idle() && (G.used.G || []).some(function (u) { return u; }); }, 'Blue rings score for you: a city 1 point, a stronghold 2.', '#t2goal', 1],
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
  FG.rings = n[5] && Date.now() + 1; if (n[4]) document.querySelectorAll(n[4]).forEach(function (e) { e.classList.add('ckring'); });
  return typeof n[3] === 'function' ? n[3]() : n[3];
};
FG.sum = function () {   // what the last round changed, said once at the start of the next
  var F = G.first, n = { t: G.turn, w: SIMPLE.track().w, c: G.F.taint, a: vpOf(G, 'G'), b: vpOf(G, 'D') }, o = F.was; if (o && o.t === n.t) return; F.was = n; if (!o) return;
  var x = n.w - o.w, y = n.c - o.c; F.sum = 'Last round: relic ' + (x ? x + (x === 1 ? ' step' : ' steps') : 'stood still') + ', ' + (y > 0 ? 'corruption up ' + y : y < 0 ? 'corruption down ' + -y : 'no harm') + (n.a > o.a ? '. He took ' + (n.a - o.a) + (n.a - o.a === 1 ? ' point.' : ' points.') : n.b > o.b ? '. You took ' + (n.b - o.b) + '.' : '.');
};
FG.start = function () {
  ls('gw-first', 1); try { localStorage.setItem('gw-played', '1'); } catch (e) { }
  startGame({ side: UI.side, level: 'easy', noGoal: true }); G.first = { told: {}, stage: 1, card: 'open' }; UI.level = 'easy'; render(); FG.show();
};
FG.title = function () {
  var sb = document.getElementById('startB'), row = sb && sb.parentNode, last = ls('gw-war'); if (!sb) return; var done = +ls('gw-first') === 2;
  var full = function () { startWar(null); }, short = function () { startWar(last ? nextWar(last) : WARS[0].id); };   // the short war is a named extra
  var add = function (id, t, f) { var b = document.getElementById(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn big'; row.appendChild(b); } b.innerHTML = t; b.onclick = f; return b; };
  sb.innerHTML = done ? 'Play the full war<small>' + SEATS.with() + '</small>' : 'First game<small>Learn in ' + FG.STAGES + ' stages</small>'; sb.onclick = startMain = done ? full : FG.start;
  if (window.GWFILM) add('watchB', 'Watch how to play<small>2 short films</small>', GWFILM.open).classList.add('watch');
  add('fullB', done ? 'First game<small>Learn in ' + FG.STAGES + ' stages</small>' : 'Play the full war<small>' + SEATS.with() + '</small>', done ? FG.start : full); add('shortB', 'Short war', short).title = 'Our own start in the middle of the war';
  var sv = ls('gw-save'), at = sv && sv.G && !sv.G.win && sv.G.first && sv.G.first.stage; if (at) { sb.innerHTML = 'Go on: first game<small>Stage ' + at + ' of ' + FG.STAGES + ': ' + FG.name(at, sv.side) + '</small>'; sb.onclick = startMain = resumeGame; document.getElementById('contRow').style.display = 'none'; add('fullB', 'Play the full war<small>' + SEATS.with() + '</small>', full); add('againB', 'First game again', FG.start); } else if (document.getElementById('againB')) document.getElementById('againB').remove();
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
