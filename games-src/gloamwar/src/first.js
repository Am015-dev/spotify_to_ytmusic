/* The first game = the real war on the whole table against an easy rival (FIRST-GAME.md). Loaded last.
   Nothing is hidden, locked or changed. The only extra: one line under the caption when a rule first matters, at most two a round. */
var FG = {};
FG.on = function () { return !!(window.G && G.first); };
FG.lift = function () { var i = T2.sel; return i < 0 ? '' : T2.as || G.dice[T2.me()][i]; };
FG.NOTES = [   // id, when it matters, the line (at most 12 words). The first that fits is said, each once
  ['aim', function () { return G.turn === 1 && G.phase === 'company'; }, 'To win: relic into the Furnace, or 4 points of enemy strongholds.'],
  ['turn', function () { return G.turn === 1 && G.phase === 'act' && T2.sel < 0; }, 'These dice are your orders. You spend one, then he spends one.'],
  ['sum', function () { return G.turn > 1 && G.phase === 'company' && G.first.sum; }, function () { return G.first.sum; }],
  ['seen', function () { return !G.F.hid && G.F.road < 0 && G.phase === 'act' && T2.sel < 0; }, 'He saw the relic. It must hide before it walks again.'],
  ['walk', function () { return FG.lift() === 'C'; }, 'Each step may be found. Every step this round adds to his search.'],
  ['army', function () { return FG.lift() === 'A' && !T2.from; }, 'Only nations at war may attack or enter other lands.'],
  ['raise', function () { return FG.lift() === 'M'; }, 'New troops need a nation at war. Wake the others first.'],
  ['card', function () { return FG.lift() === 'E'; }, 'Draw a card, or play one. Most also help in a battle.'],
  ['any', function () { return FG.lift() === 'W'; }, 'This die may be anything. It can also bring a champion.'],
  ['taint', function () { return G.F.taint >= 4 && G.phase === 'company'; }, 'At 12 corruption you lose. Resting in your own city heals one.'],
  ['siege', function () { return Object.keys(G.IN).some(function (r) { return armySide(G.IN[r]) === 'D'; }) && G.phase === 'act'; }, 'A besieged army is safe behind walls. Send help, or strike out.'],
  ['champ', function () { return MINIONS.some(function (c) { return isOnMap(G, c); }) && G.phase === 'act' && T2.sel < 0; }, 'Each champion he brings gives him one more die.'],
  ['points', function () { return vpOf(G, 'G') >= 4 && G.phase === 'act' && T2.sel < 0; }, function () { return 'He holds ' + vpOf(G, 'G') + ' points of your cities. At 10 he wins.'; }],
  ['road', function () { return G.F.road >= 0; }, 'Five last steps. A tile is drawn for each, there is no hiding.']
];
FG.note = function () {
  if (!FG.on() || T2.me() !== 'D' || !T2.myTurn() || G.pend || SIMPLE.pending || DIR.busy() || PH.pick) return '';
  var F = G.first, t = F.told, k = G.log.length, n = FG.NOTES.filter(function (x) { return (!t[x[0]] || F.last === x[0] && F.at === k) && x[1](); })[0]; if (!n) return '';
  if (!t[n[0]] || n[0] === 'sum') { if (n[0] !== 'sum' && Object.keys(t).filter(function (q) { return t[q] === G.turn; }).length >= 2 + (G.turn === 1)) return ''; if (n[0] !== 'sum') t[n[0]] = G.turn; F.last = n[0]; F.at = k; }   // round 1 also says the aim; a line stays until something happens
  return typeof n[2] === 'function' ? n[2]() : n[2];
};
FG.sum = function () {   // what the last round changed, said once at the start of the next
  var F = G.first, n = { t: G.turn, w: SIMPLE.track().w, c: G.F.taint, a: vpOf(G, 'G'), b: vpOf(G, 'D') }, o = F.was; if (o && o.t === n.t) return; F.was = n; if (!o) return;
  var x = n.w - o.w, y = n.c - o.c; F.sum = 'Last round: relic ' + (x ? x + (x === 1 ? ' step' : ' steps') : 'stood still') + ', ' + (y > 0 ? 'corruption up ' + y : y < 0 ? 'corruption down ' + -y : 'no harm') + (n.a > o.a ? '. He took ' + (n.a - o.a) + (n.a - o.a === 1 ? ' point.' : ' points.') : n.b > o.b ? '. You took ' + (n.b - o.b) + '.' : '.');
};
FG.start = function () {
  ls('gw-first', 1); try { localStorage.setItem('gw-played', '1'); } catch (e) { }
  startGame({ side: 'D', level: 'easy', noGoal: true }); G.first = { told: {} }; UI.side = 'D'; UI.level = 'easy'; render();
};
FG.title = function () {
  var sb = document.getElementById('startB'), row = sb && sb.parentNode, last = ls('gw-war'); if (!sb) return; var done = +ls('gw-first') === 2;
  var full = function () { startWar(null); }, short = function () { startWar(last ? nextWar(last) : WARS[0].id); };   // the short war is a named extra
  var add = function (id, t, f) { var b = document.getElementById(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn big'; row.appendChild(b); } b.innerHTML = t; b.onclick = f; return b; };
  sb.innerHTML = done ? 'Play the full war' : 'First game<small>Easy rival, whole board</small>'; sb.onclick = startMain = done ? full : FG.start;
  add('fullB', done ? 'First game' : 'Play the full war', done ? FG.start : full); add('shortB', 'Short war', short).title = 'Our own start in the middle of the war';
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
