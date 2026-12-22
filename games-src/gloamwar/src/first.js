/* The first game on the table (FIRST-GAME.md) and the order list of every game. Loaded last.
   FG.rows() = what I can do now as plain sentences: what, why, what it costs. At most 3 are shown, the rest is one tap away.
   In a stage the orders come from stages.js (whole orders, weighed by playing them out); in the full game from the action list (turnbar.js).
   No order is marked as the right one. Presentation only: every order is played as legal moves of the engine. */
var FG = { rest: [], told: {}, army: null };
FG.on = function () { return !!(window.G && G.st); };
FG.d = function () { return STAGES.def(G); };
FG.T = {
  1: { goal: 'You are the Empire. Bring the relic to Hydrea in 3 days.', next: 'Night Court raiders march on Hydrea. You get armies.', win: 'The relic is safe in Hydrea' },
  2: { goal: 'You are the Empire. Raiders are coming. Hold Hydrea for 3 turns.', next: 'The relic must move on while the raiders come. Your dice serve both.', win: 'Hydrea still stands' },
  3: { goal: 'You are the Empire. Bring the relic to Argyra, 4 steps in 4 turns. Hydrea must not fall.', next: 'The whole war: the full map, cards and nations, all rules.', win: 'The relic reached Argyra and Hydrea holds' }
};
FG.pct = function (p) { return Math.round(p * 100) + ' in 100'; };
FG.troops = function (n) { return n + (n === 1 ? ' troop' : ' troops'); };
FG.foesNear = function (rid) { var f = 0; adj(rid).forEach(function (x) { var a = armyAt(G, x, other(T2.me())); if (a) f += units(a); }); return f; };
FG.nearFoe = function (rid) { var b = null; Object.keys(G.A).forEach(function (r) { if (!armyAt(G, r, other(T2.me()))) return; var d = DIST[r][rid]; if (!b || d < b[0]) b = [d, units(G.A[r])]; }); return b && b[0] <= 3 ? ' ' + b[1] + (b[1] === 1 ? ' enemy is ' : ' enemies are ') + (b[0] - 1) + (b[0] === 2 ? ' march' : ' marches') + ' away from it.' : ''; };
FG.threat = function (c, rid) {   // what a rival move means for the city I hold
  var a = armyAt(c, rid, 'D'), n = a ? units(a) : 0, near = adj(rid).reduce(function (t, x) { var e = armyAt(c, x, 'G'); return t + (e ? units(e) : 0); }, 0); if (controller(c, rid) !== 'D') return '';
  return near ? near + (near === 1 ? ' raider stands' : ' raiders stand') + ' next to ' + rn(rid) + ', you have ' + n + ' there.' : rn(rid) + ' is not in reach yet.';
};
FG.wins = function (o) {   // how often this attack destroys or drives off the enemy: the engine fights it 60 times on a copy
  var w = 0, n = 60, s = T2.me(); for (var i = 0; i < n; i++) { var c = STAGES.copy(G); c.rs = (G.rs + i * 7919 + 5) | 0; o.seq.forEach(function (m) { if (!c.win) performMove(c, m); }); STAGES.settle(c); if (!armyAt(c, o.to, other(s))) w++; } return w / n;
};
FG.march = function (from, to, n, all) {   // why an army should go there, and what it leaves behind
  var me = T2.me(), here = armyAt(G, to, me) ? units(G.A[to]) : 0, foe = FG.foesNear(to), mine = controller(G, to) === me && REG[to].set, left = all - n, s;
  if (mine) s = foe ? 'Guards ' + rn(to) + ': ' + (here + n) + ' defenders instead of ' + here + ', against ' + foe + '.' : 'Guards ' + rn(to) + ': ' + (here + n) + ' defenders instead of ' + here + '.' + FG.nearFoe(to);
  else if (REG[to].set && controller(G, to) === other(me)) s = 'Takes ' + rn(to) + ' from the enemy.';
  else s = !foe ? 'No enemy is next to it.' : natsIn(G.A[from]).some(function (x) { return atWar(G, x); }) ? 'Stands next to ' + FG.troops(foe) + ' of the enemy: you can attack next.' : 'Stands next to ' + FG.troops(foe) + ' of the enemy. This nation is not at war: it cannot attack yet.';
  return s + ' ' + (REG[from].set ? left ? rn(from) + ' keeps ' + left + '.' : rn(from) + ' is left empty.' : '');
};
FG.row = function (o) {   // one order as a row of the sheet
  var d = FG.d(), k = G.st.k, m = o.seq[0], r = { id: o.id, k: o.k, f: G.dice.D[m.i], sug: 1, rids: [], o: o, go: function () { FG.run(o); } }, days = G.scn.lim - G.turn, left = STAGES.left(G);
  if (o.k === 'walk') { var to = d.path[STAGES.walked(G) + 1]; r.t = 'Walk to ' + rn(to); r.rids = [to]; r.now = 1; r.tag = 'found ' + FG.pct(riskOfMove(G)); r.s = left === 1 ? 'The last step. If found, corruption rises.' : 'Then ' + (left - 1) + (left === 2 ? ' step' : ' steps') + ' to go. If found, corruption rises.'; }
  else if (o.k === 'hide') { r.t = 'Hide the relic'; r.now = 1; r.rids = []; r.s = 'They saw it. It cannot walk until it hides.'; }
  else if (o.k === 'wait' && k === 1) { r.t = days ? 'Hide until tomorrow' : 'Hide and give up'; r.now = 1; r.tag = days ? 'no risk' : 'you lose'; r.s = days ? days + (days === 1 ? ' day' : ' days') + ' left for ' + left + (left === 1 ? ' step' : ' steps') + '. The Watch loses the trail.' : 'Today is the last day.'; r.f = null; }
  else if (o.k === 'wait') { r.t = 'Stay where you are'; r.now = 1; r.s = (m.t === 'pass' ? 'The rival acts first, you keep your dice. ' : 'Uses up one die. ') + (d.goal.rids ? rn(d.goal.rids[0]) + ' keeps its ' + units(armyAt(G, d.goal.rids[0], 'D')) + ' defenders.' : ''); r.f = m.t === 'pass' ? null : r.f; }
  else if (o.k === 'march') { r.t = (o.n < o.all ? o.n + ' of ' + o.all + ' march' : 'March') + ' from ' + rn(o.from) + ' to ' + rn(o.to); r.s = FG.march(o.from, o.to, o.n, o.all); r.rids = [o.to]; r.from = [o.from]; r.cta = 'March'; }
  else { var a = armyAt(G, o.to, 'G'); r.atk = 1; r.t = 'Attack ' + rn(o.to) + ' from ' + rn(o.from); r.tag = 'wins ' + FG.pct(FG.wins(o)); r.s = 'Your ' + o.n + ' against ' + units(a) + '. If you win, that army is gone. You will lose some too.'; r.rids = [o.to]; r.from = [o.from]; r.cta = 'Attack'; }
  return r;
};
FG.rows = function () {
  var key = PH.state() + G.rs; if (FG._k !== key) { FG._k = key; FG._r = STAGES.best(G, 8).map(FG.row); FG.army = null; }
  return FG._r.filter(function (r) { return (T2.sel < 0 || r.f === G.dice.D[T2.sel] || !r.f) && (!FG.army || r.from && r.from[0] === FG.army); });
};
FG.top = function (rows) {   // at most three orders that differ and that a sensible player could argue about: the best of each kind, then the next best
  var out = [], kind = {}, b = rows.length ? Math.max.apply(null, rows.map(function (r) { return r.o.v; })) : 0, ok = function (r) { return r.k !== 'wait' || G.st.k === 1; };
  var stay = rows.filter(function (r) { return r.k === 'wait'; })[0], near; rows = rows.filter(ok); near = rows.filter(function (r) { return r.o.v > b - 45; });
  if (near.length < 2) near = near.concat(stay && near.indexOf(stay) < 0 ? [stay] : rows.filter(function (r) { return near.indexOf(r) < 0; }).slice(0, 2 - near.length));   // when only one order makes sense, the other choice is to stay put
  near.forEach(function (r) { if (!kind[r.k] && out.length < 3) { kind[r.k] = 1; out.push(r); } });
  var twin = function (r) { return out.some(function (q) { return q.k === r.k && q.rids[0] === r.rids[0] && q.from && r.from && q.from[0] === r.from[0]; }); };
  [0, 1].forEach(function (p) { near.forEach(function (r) { if (out.length < 3 && out.indexOf(r) < 0 && (p || !twin(r))) out.push(r); }); });
  if (!PH.wide()) out = out.slice(0, 2);   // the phone keeps its map: two orders and the rest one tap away
  return out.sort(function (a, b) { return FG.ORD.indexOf(a.k) - FG.ORD.indexOf(b.k); });   // always the same places: the order of the list is no hint
};
FG.face = function (f) { return T2.me() === 'D' && { C: 'walks or hides the relic, leads an army', X: FG.on() ? 'marches or attacks' : 'marches, attacks, raises troops', M: 'raises troops, brings a nation to war', E: 'draws or plays a card', W: 'does whatever you need' }[f] || DICE.short(T2.me(), f); };
FG.ORD = ['walk', 'hide', 'wait', 'attack', 'march'];
FG.run = function (o) {
  var m = o.seq[0]; FG.rest = o.seq.slice(1);
  if (o.k === 'wait' && G.st.k === 1) { T2.sfx('card'); while (left(G, 'D') > 1) performMove(G, validMoves(G).filter(function (x) { return x.a === 'skip'; })[0]); m = validMoves(G).filter(function (x) { return x.a === 'skip'; })[0]; G.ev = []; }
  FG.army = null; T2.play(m);
};
FG.full = function () {   // the full game: the action list as sentences with their purpose
  return TW.rows.map(function (o, k) {
    var r = PH.act(o, k); r.sug = 1; r.k = o.c;
    if (o.mv) { var a = G.A[o.mv.from], n = a ? units(a) : 0; r.t = 'March from ' + rn(o.mv.from) + ' to ' + rn(o.mv.to); r.s = FG.march(o.mv.from, o.mv.to, n, n).replace(/ [^.]* is left empty\.$/, ' You choose how many go.'); }
    else if (o.m.a === 'cmove') { var rk = riskOfMove(G); r.tag = 'found ' + FG.pct(rk); r.s = 'One step nearer the Furnace. If found, corruption rises.'; }
    else if (o.m.a === 'dip') { var st = G.pol[o.m.n].s; r.t = 'Call the ' + NATIONS[o.m.n].n + (st <= 1 ? ' to war' : ' nearer to war'); r.s = st <= 1 ? 'From now on their armies can march out and attack.' : (st - 1) + (st === 2 ? ' more call' : ' more calls') + ' after this, then their armies can attack.'; }
    r.v = o.v; return r;
  }).sort(function (a, b) { return b.v - a.v; });
};
FG.topFull = function (rows) { var seen = {}, out = rows.filter(function (r) { if (seen[r.k]) return false; seen[r.k] = 1; return true; }).slice(0, 3); rows.forEach(function (r) { if (out.length < 3 && out.indexOf(r) < 0) out.push(r); }); return PH.wide() ? out : out.slice(0, 2); };
// ---------------------------------------------------------------- one sentence per new rule, when it first matters
FG.NOTES = [
  ['seen', function () { return FG.on() && !G.F.hid; }, 'Some finds also reveal it. Hiding costs one die.'],
  ['push', function () { return FG.on() && G.st.k === 1 && G.turn === 1; }, 'Every step today makes the Watch better. Tomorrow it starts again.'],
  ['army', function () { return FG.on() && G.st.k === 2 && G.turn === 1; }, 'One die moves one army or attacks with one. The rival answers.'],
  ['wall', function () { return FG.on() && G.st.k === 2 && G.turn === 2; }, 'City walls help: attackers need a 6 in the first round.'],
  ['share', function () { return FG.on() && G.st.k === 3 && G.turn === 1; }, 'An Envoy die walks the relic or leads an army. Legion only marches.'],
  ['eye', function () { return FG.on() && G.st.k === 3 && G.turn > 1 && G.hb.g > 2; }, 'Each Eye the rival rolls joins the search: walking gets riskier.'],
  ['card', function () { return FG.war() && G.turn === 1; }, 'New: cards. A Decree die plays any card, its words say what happens.'],
  ['levy', function () { return FG.war() && G.turn === 2; }, 'New: nations. Only a nation at war attacks. A Levy die brings it closer.'],
  ['rest', function () { return FG.war() && G.turn === 3; }, 'New: a night in your own city takes 1 corruption off the relic.']
];
FG.war = function () { return !!G && !G.st && !G.scn && FG.at4(); };
FG.at4 = function () { return ls('gw-first') === 4; };
FG.note = function () { if (!TW.mine()) return ''; var n = FG.NOTES.filter(function (x) { return x[1]() && (!FG.told[x[0]] || FG.told[x[0]] === G.turn); })[0]; if (!n) return ''; FG.told[n[0]] = G.turn; return n[2]; };
FG.words = function (sh) {   // who I am and what I want stays on the sheet; under it the one new rule
  var g = T2.el('fgGoal', 'div', sh), n = T2.el('fgNote', 'p', sh), t = FG.on() ? FG.T[G.st.k].goal : G.scn ? '' : T2.me() === 'D' ? 'You are the Empire. Bring the relic to the Furnace, or take 4 city points.' : 'You are the Night Court. Corrupt the relic to 12, or take 10 city points.', x = FG.note(); if (n._h !== x) { n._h = x; n.textContent = x; }
  if (g._h !== t) { g._h = t; g.textContent = t; } var sm = !PH.wide(), first = G.turn === 1 && !(G.used[T2.me()] || []).some(function (u) { return u; }); if (sm && !FG.on() && G.phase === 'act') first = false; g.hidden = !t || sm && !first; n.hidden = !x || !!PH.pick || sm && first;
};
FG.searchers = function () {   // the Watch dice that hunt the relic lie beside mine
  var t = document.querySelector('#t2tray .t2dice:not(#t2roll)'); if (!t || !FG.on() || !FG.d().path || !G.hb.g || !TW.mine() || DIR.busy() || t.querySelector('.fgse')) return;
  var e = document.createElement('span'), h = ''; for (var i = 0; i < Math.min(5, G.hb.g); i++) h += T2.dieHtml('Y', 'r', '', 22); e.className = 'fgse'; e.innerHTML = 'Watch' + h; t.appendChild(e);
};
FG.named = function (rid) { return FG.on() && ((FG.d().path || []).indexOf(rid) >= 0 || !!(G.A[rid] && units(G.A[rid]))); };
// ---------------------------------------------------------------- the board: only this stage's corner, the road with its steps, the relic where it really is
FG.corner = function () {
  var d = FG.d(), on = {}, core = (d.path || []).concat(d.goal.rids || [], Object.keys(d.armies), Object.keys(G.A).filter(function (r) { return units(G.A[r]); }));
  core.forEach(function (r) { on[r] = 1; adj(r).forEach(function (x) { on[x] = 1; }); }); return on;
};
FG.clamp = function (c) { var V = PH.view(), u = PH.box(Object.keys(FG.corner())); c.tx = Math.max(V.l + V.w * .3 - u.r * c.k, Math.min(V.r - V.w * .3 - u.l * c.k, c.tx)); c.ty = Math.max(V.t + V.h * .3 - u.b * c.k, Math.min(V.b - V.h * .3 - u.t * c.k, c.ty)); return c; };   // the corner stays in sight; the bare table around it may show
FG.cam = function () { if (!PH.on) return null; var d = FG.d(), r = (d.path || []).concat(d.goal.rids || [], Object.keys(d.armies)); if (!d.path) r.push('hazelbarrow', 'redheath'); var v0 = PH.view, V = v0(); if (!PH.wide()) { V.b = V.t + (innerHeight - V.t) * .43; V.h = V.b - V.t; V.cy = (V.t + V.b) / 2; }   // the phone's map keeps one size and place while the sheet grows and shrinks
  PH.view = function () { return V; }; try { return PH.cam(r, PH.wide() ? .9 : .84, .2, PH.wide() ? 1.9 : 1.3); } finally { PH.view = v0; } };
FG.spot = function (rid) { var r = REG[rid]; return r.set ? [r.x + 26, r.y - 20] : [r.x - 24, r.y - 4]; };
FG.veil = function () {   // buildings outside the corner are not on the table (their roofs stood out above the cover)
  var on = FG.on() ? FG.corner() : null; document.querySelectorAll('#map [data-tap^="s:"]').forEach(function (e) { var v = on && !on[e.getAttribute('data-tap').slice(2)] ? 'none' : ''; if (e.style.display !== v) e.style.display = v; });
};
FG.road = function () {
  var L = TB.layer('gwRoad', 'dyn'); if (!L) return; var d = FG.on() && FG.d(), h = '';
  if (d && d.path) {
    var p = d.path.map(FG.spot), at = STAGES.walked(G); h = '<path class="lane" d="M' + p.join('L') + '"/><path class="done" d="M' + p.slice(0, at + 1).join('L') + '"/>';
    p.forEach(function (q, i) { if (i) h += '<g transform="translate(' + q + ')" class="st' + (i <= at ? ' ok' : i === at + 1 ? ' nx' : '') + (i === p.length - 1 ? ' end' : '') + '"><circle r="' + (i === p.length - 1 ? 17 : 13) + '"/><text y="5.5">' + i + '</text></g>'; });
  }
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
};
// ---------------------------------------------------------------- the stage runs: silent dawn, end of a stage, the next one
FG.dawn = function () {   // the steps with nothing to choose happen by themselves (stage 3 keeps the roll: it is new there)
  var t = G.turn, k = G.st.k; while (!G.win && !G.pend && (G.phase === 'company' || G.phase === 'hunt' && k < 3)) performMove(G, validMoves(G)[0]);
  G.ev = []; SIMPLE.pending = null; SIMPLE.checkT = G.turn; if (G.phase === 'act') SIMPLE.rollT = G.turn;
  if (t > 1 && k < 3) DIR.push({ kind: 'event', side: 'D', cap: k === 1 ? 'Day ' + t + ' of 3. The Watch starts again' : 'Turn ' + t + ' of 3. Your dice are back', rids: [], dur: 900 });
};
FG.begin = function (k) {
  ls('gw-first', k); FG.told = {}; FG.rest = []; FG._k = ''; FG.army = null; try { localStorage.setItem('gw-played', '1'); } catch (e) { }
  if (k > 3) { startGame({ side: 'D', level: 'easy' }); return; }
  startGame({ side: 'D', level: 'normal', mode: 'stage', deal: STAGES.deal(k) }); FG.dawn(); render();
};
FG.start = function () { var sv = ls('gw-save'), k = Math.max(1, Math.min(4, ls('gw-first') || 1)); if (sv && sv.G && !sv.G.win && (sv.G.st || k === 4 && !sv.G.scn)) { FG.told = {}; resumeGame(); return; } FG.begin(k); };
FG.why = function (g) { return { walk: g.F.taint ? 'It arrived with corruption ' + g.F.taint + ' of ' + (STAGES.def(g).max + 1) + '.' : 'The Watch never hurt it.', broken: 'You destroyed the raiders on turn ' + g.turn + '.', held: 'The raiders ran out of time.', taint: 'The Watch found the relic too often: corruption reached ' + (STAGES.def(g).max + 1) + '.', time: 'Time ran out with ' + STAGES.left(g) + (STAGES.left(g) === 1 ? ' step' : ' steps') + ' to go.',
  city: rn((STAGES.def(g).goal.rids || []).filter(function (r) { return controller(g, r) !== 'D'; })[0]) + ' fell to the raiders.' }[g.win.st] || ''; };
FG.over = function () {
  var k = G.st.k, won = G.win.side === 'D', $ = function (i) { return document.getElementById(i); }, row = $('resRow'); if (UI.ended) return; UI.ended = true; sfx(won ? 'win' : 'lose'); ls('gw-save', null);
  if (won) ls('gw-first', k + 1);
  $('res').className = 'scr fgres' + (won ? ' won' : ' lost'); $('resH').textContent = won ? FG.T[k].win : 'Not this time'; $('rWho').textContent = 'Stage ' + k + ' of 4: ' + FG.d().name; $('resP').textContent = FG.why(G);
  $('rEmb').className = 'rem ' + (won ? 'd' : 'g'); $('rEmb').innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="' + ICONS[won ? 'eagle' : 'eye'] + '" transform="translate(8,8) scale(.109)" fill="#f6e9c8"/></svg>'; $('rStats').innerHTML = won ? '<p class="fgnx"><b>Next: ' + ['', 'the armies', 'relic and armies together', 'the full game'][k] + '.</b> ' + FG.T[k].next + '</p>' : '<p class="fgnx">' + ['', 'Try one step a day, and a second only when you must.', 'An empty city falls without a fight. Count the troops next to it.', 'Walk early: the days run out faster than the raiders come.'][k] + '</p>';
  row.innerHTML = ''; var b = function (t, c, f) { var e = document.createElement('button'); e.type = 'button'; e.className = 'btn big ' + c; e.textContent = t; e.onclick = f; row.appendChild(e); };
  if (won) { b(k < 3 ? 'Play stage ' + (k + 1) : 'Play the full game', 'pri', function () { FG.begin(k + 1); }); b('This stage again', '', function () { FG.begin(k); }); }
  else { b('Try again', 'pri', function () { FG.begin(k); }); b('Skip to stage ' + (k + 1), '', function () { FG.begin(k + 1); }); }
  b('Title', '', showTitle); $('res').classList.add('on'); document.body.classList.add('scr-on');
};
FG.title = function () {
  var k = Math.max(1, Math.min(4, ls('gw-first') || 1)), sb = document.getElementById('startB'), row = sb && sb.parentNode, sv = ls('gw-save'); if (!sb) return;
  sb.innerHTML = 'Start<small>' + (k < 4 ? 'First game, stage ' + k + ' of 4' : 'The full game') + '</small>'; sb.onclick = FG.start; startMain = FG.start;
  var add = function (id, t, f) { var b = document.getElementById(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn big'; row.appendChild(b); } b.textContent = t; b.onclick = f; return b; };
  add('fullB', k < 4 ? 'I know it: full game' : 'First game again', function () { FG.begin(k < 4 ? 4 : 1); });
  add('chapB', 'Chapters', function () { if (window.CAMP && CAMP.open) CAMP.open(); });
  if (sv && sv.G && sv.G.st) document.getElementById('contRow').style.display = 'none';
};
// ---------------------------------------------------------------- wiring
(function () {
  var st = function (o, k, f) { var old = o[k]; o[k] = function () { return FG.on() ? f.apply(this, [old, this].concat([].slice.call(arguments))) : old.apply(this, arguments); }; };
  st(SIMPLE, 'cats', function () { return { lantern: 1, attack: 1, march: 1 }; });
  st(T2, 'small', function () { return true; }); st(T2, 'inPlay', FG.corner); st(T2, 'core', FG.corner); st(T2, 'faceInPlay', function () { return true; }); st(T2, 'inPlayMove', function () { return true; });
  var small = function () { return G.pend && G.pend.h !== 'battle' && !SIMPLE.pending; };   // the small steps of my order run by themselves: nothing to tap, nothing glows
  st(T2, 'targets', function (old) { return small() ? { r: {}, deck: {}, card: {}, nat: {}, watch: {}, btok: [], n: 0 } : old.call(T2); });
  st(T2, 'trayHtml', function (old) { return small() && !DIR.cur ? '' : old.call(T2); });
  st(T2, 'ghost', function () { var g = document.getElementById('t2ghost'); if (g) g.className = ''; }); st(T2, 'best', function () { return null; });
  st(DIR, 'homeCam', FG.cam); st(DIR, 'frame', FG.cam); st(PH, 'look', function () { }); st(DIR, 'homeRids', function () { return Object.keys(FG.d().armies).concat(FG.d().path || []); });
  st(SIMPLE, 'decide', function (old) {
    if (G.pend && sideToAct(G) === 'D') {
      var ms = validMoves(G), m = FG.rest.length && ms.filter(function (x) { return sJ(x) === sJ(FG.rest[0]); })[0]; if (m) { FG.rest.shift(); return { auto: m }; }
      var done = ms.filter(function (x) { return x.t === 'mvdone'; })[0]; if (done) return { auto: done };
    }
    return old.call(SIMPLE);
  });
  var _step = step; step = function () {
    if (FG.on() && !G.win && !G.pend && (G.phase === 'company' || G.phase === 'hunt' && G.st.k < 3)) { if (DIR.busy()) { later(step, 120); return; } FG.dawn(); render(); }
    return _step.apply(this, arguments);
  };
  var cp = TB.coPos; TB.coPos = function (g, loc) { return g && g.st && loc == null && STAGES.def(g).path ? FG.spot(STAGES.at(g)) : cp.apply(this, arguments); };
  var cs = companySvg; companySvg = function (g) { if (g.st && !STAGES.def(g).path) return ''; var h = cs.apply(this, arguments); return g.st ? h.replace(/Relic \+\d+/, 'Relic') : h; };   // no relic on the table in the armies stage
  st(T2, 'rimHtml', function () {
    var d = FG.d(), one = function (id, c, w, v, n) { return '<span class="t2tr ' + c + '" id="' + id + '" role="button" tabindex="0" aria-label="' + w + ' ' + v + ' of ' + n + ': tap to read"><em>' + w + '</em><b class="tn">' + v + '/' + n + '</b><span class="phbar"><u style="width:' + Math.min(100, v / n * 100) + '%"></u></span></span>'; };
    var held = (d.goal.rids || []).filter(function (r) { return controller(G, r) === 'D'; }).length, day = one('t2goal', 'goal', G.st.k === 1 ? 'Day' : 'Turn', Math.min(G.turn, G.scn.lim), G.scn.lim);
    return d.path ? one('t2road', 'road', 'Steps', STAGES.walked(G), 4) + one('t2corr', 'corr', 'Corruption', Math.min(G.F.taint, d.max + 1), d.max + 1) + day : one('t2road', 'road', 'Hydrea held', held, d.goal.rids.length) + day;
  });
  st(PH, 'explain', function (_o, _t, k) {
    var d = FG.d(), t = { road: d.path ? ['Steps', 'The relic needs 4 steps to reach ' + rn(d.path[4]) + '. An Envoy die walks it one step.'] : ['Hydrea', 'Hydrea is yours. If it falls, you lose this stage.'],
      corr: ['Corruption', 'Each time the Watch finds the relic, corruption rises. At ' + (d.max + 1) + ' the relic is lost. In the full game it holds 12.'], goal: [G.st.k === 1 ? 'Days' : 'Turns', 'You have ' + G.scn.lim + (G.st.k === 1 ? ' days.' : ' turns.')] }[k];
    T2.zoom('<div class="scard"><h3>' + t[0] + '</h3><p>' + t[1] + '</p></div>', null);
  });
  st(PH, 'clamp', function (_o, _t, c) { return FG.clamp(c); });
  var lg = TW.log; TW.log = function () { var l = lg.apply(this, arguments); return FG.on() ? l.filter(function (t) { return !/to the Watch/.test(t); }) : l; };
  st(T2, 'caption', function (old) {
    if (DIR.cap && DIR.on()) return DIR.cap; if (T2.myTurn() && G.pend && G.pend.h !== 'battle' && !SIMPLE.pending) return 'Your order is carried out'; if (!TW.mine() || PH.pick) return old.call(T2); var n = TW.left('D'), dl = ', ' + n + (n === 1 ? ' die left' : ' dice left');
    if (FG.army) return 'Your army at ' + rn(FG.army) + ': ' + FG.troops(units(G.A[FG.army]));
    if (!G.F.hid && FG.d().path) return 'They saw the relic: hide it first'; return G.st.k === 1 ? 'Your turn: walk on, or hide?' : (G.st.k === 2 ? 'Your turn: which army' : 'Your turn: relic or army') + dl;
  });
  st(DIR, 'why', function (_o, _t, c, evs, side) {
    var out = [], d = FG.d(), dm = c.pend && c.pend.h === 'damage' ? c.pend.d : null, t1 = c.F.taint + (dm ? dm.dmg : 0); if (d.max && t1 !== G.F.taint) out.push('Corruption ' + G.F.taint + ' to ' + Math.min(d.max + 1, t1) + ' of ' + (d.max + 1) + '.');
    if (d.path && c.st && STAGES.walked(c) > STAGES.walked(G)) out.push('Step ' + STAGES.walked(c) + ' of 4 done.'); if (G.F.hid && (!c.F.hid || c.pend && c.pend.h === 'reveal' || dm && dm.reveal)) out.push('They saw it: hide before you walk on.');
    if (side !== 'D' && d.goal.rids) { var x = FG.threat(c, d.goal.rids[0]); if (x && evs.some(function (e) { return e.k === 'move'; })) out.push(x); } return out.join(' ');
  });
  var pv = DIR.preview; DIR.preview = function () { var p = pv.apply(this, arguments); if (p && FG.on() && p.hunt && FG.d().path) p.rids = [STAGES.at(p.c)]; if (p && FG.on() && p.c.win) { var w = p.c.win.side === 'D'; p.cap = w ? FG.T[G.st.k].win + '!' : 'This stage is lost'; p.note = FG.why(p.c); } return p; };
  var sr = showResult; showResult = function () { return FG.on() ? FG.over() : sr.apply(this, arguments); };
  var tr = T2.tapRegion; T2.tapRegion = function (rid) {   // the map is the list too: tap the lit next step, a target, or one of your armies
    if (FG.on() && TW.mine() && T2.sel < 0 && !PH.pick) {
      var R = FG.rows(), hit = R.filter(function (r) { return r.rids[0] === rid && (r.k !== 'march' || FG.army); })[0]; if (hit) { if (hit.now) hit.go(); else { PH.pick = { id: hit.id, o: hit }; render(); } return true; }
      if (FG._r.some(function (r) { return r.from && r.from[0] === rid; })) { FG.army = FG.army === rid ? null : rid; T2.sfx('lift'); render(); return true; }
    }
    return tr.apply(this, arguments);
  };
  var pt = T2.paint; T2.paint = function () { var r = pt.apply(this, arguments); document.body.classList.toggle('fgst', FG.on()); FG.road(); FG.veil(); FG.searchers(); return r; };
  var cq = T2.caption; T2.caption = function () { if (!FG.on() && TW.mine() && T2.sel < 0 && !T2.lamp && !PH.pick && PH.mode() === 'dice' && !DIR.cap) { var n = PH.left(); return 'Your turn: what is your order? ' + n + (n === 1 ? ' die left' : ' dice left'); } return cq.apply(this, arguments); };
  var sh = showTitle; showTitle = function () { sh.apply(this, arguments); document.body.classList.remove('fgst'); FG.title(); };
  var q = location.search.match(/[?&]stage=([1-4])/); if (q) { ls('gw-first', +q[1]); ls('gw-save', null); }   // ?stage=3 opens there (films, retests)
  addEventListener('load', FG.title);
})();
