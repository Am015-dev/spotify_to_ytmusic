/* Title, race choice, menu, rules, results. All on one kind of paper sheet. */
function sheet(html, lock) { var m = $('#modal'); m.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + (lock ? '' : '<button class="x" id="mx" aria-label="Close">&#10005;</button>') + html + '</div>'; m.hidden = false; UI.lock = !!lock; if (!lock) $('#mx').onclick = closeModal; m.onclick = function (e) { if (e.target === m && !UI.lock) closeModal(); }; }
function closeModal() { var m = $('#modal'); m.hidden = true; m.innerHTML = ''; UI.lock = false; }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#modal').hidden && !UI.lock) closeModal(); });

/* the title is the grid: the same place, my car and the others waiting, engines running */
function showGrid() {
  UI.seat = 0; G = window.G = newGame({ track: 'canyon', laps: 1, n: 5, humans: 1, seed: 4 }); G.cars[0].drv = ''; [-1, -1, -2, -2, -3].forEach(function (p, i) { G.cars[i].pos = p; G.cars[i].tie = i; G.cars[i].spot = i % 2; }); freshVis();
  $('#title').hidden = false; $('#game').hidden = false; $('#game').inert = true; $('#game').classList.add('attract'); MAP.tags = []; MAP.ring = -1; UI.whole = false; UI.act = -1; ghost(null); if (window.ROAD3D) ROAD3D.hold = false; buildMap(); liveStart();
}
function gridCam() { var w = isWide(), q = sp(-1, 0), s = w ? MAP.H / 590 : MAP.W / 500; return { x: q.x + (w ? -MAP.W * .17 / s : 10), y: Math.max(q.y - (w ? 172 : 70), WORLD.y0 + MAP.H / 2 / s), s: s }; }
function showTitle() {
  UI.rtok = (UI.rtok || 0) + 1; UI.busy = false; UI.stage = null; clearTimeout(UI.idle); closeModal(); var t = $('#title'), at = firstAt(), known = at > 4;
  var fg = '<button class="btn' + (known ? '' : ' go') + '" id="firstB">First game' + (at > 1 && !known ? '<small>go on with part ' + at + ' of 4</small>' : '<small>learn it while you drive</small>') + '</button>', pl = '<button class="btn' + (known ? ' go' : '') + '" id="playB">Race<small>' + raceLine() + '</small></button>';
  t.innerHTML = '<div class="tbox"><div class="poster"><h1>Redline<br>Rally</h1><p>You drive the red car. First over the line wins.</p></div><div class="col">' + (known ? pl + fg : fg + pl) + '<div class="two"><button class="btn" id="fullB">Full race<small>garage and weather</small></button><button class="btn" id="seasB">Season<small>' + (seasonLoad() ? 'go on with race ' + (seasonLoad().race + 1) : 'events and sponsors') + '</small></button></div><button class="btn" id="storyB">Journey' + campLine() + '</button><div class="two"><button class="btn" id="howB">Rules</button><button class="btn" id="optB">Change race</button><button class="btn" data-bx-open>Boxes and cards</button></div></div></div>';
  showGrid();
  $('#firstB').onclick = function () { firstGame(known ? 1 : at); }; $('#playB').onclick = function () { startGame(); }; $('#fullB').onclick = function () { raceSheet(1); }; $('#seasB').onclick = seasonSheet; $('#storyB').onclick = campOpen; $('#howB').onclick = howTo; $('#optB').onclick = function () { raceSheet(0); };
}
function raceLine() { var s = UI.set; return esc(TRACKDEFS[s.track].name) + ', ' + plural(s.laps || TRACKDEFS[s.track].laps || 2, 'lap') + ', ' + plural(s.opp, 'rival') + ', ' + s.diff + boxLine(); }
function raceSheet(full) {   /* the basic race, or the full one with everything in the box */
  var s = full ? UI.set.f : UI.set, all = Object.keys(TRACKDEFS).filter(function (k) { return !TRACKDEFS[k].hidden; }), circ = all.filter(function (k) { return TRACKDEFS[k].full && boxOn(TRACKDEFS[k].exp); }), again = function () { raceSheet(full); }, tr = function (k) { var d = TRACKDEFS[k]; return [k, esc(d.name), esc(d.blurb) + ' ' + d.N + ' spaces.']; };
  if (!full) { s.opp = Math.max(1, Math.min(maxCars() - s.hum, s.opp)); }
  var n = []; for (var k = 1; k <= maxCars() - s.hum; k++) n.push(k); var y = $('.sheet') ? $('.sheet').scrollTop : 0;
  sheet('<h2>Your race</h2><div class="seg"><button id="kB"' + (full ? '' : ' class="on"') + '>Basic<small>speed, heat, stress</small></button><button id="kF"' + (full ? ' class="on"' : '') + '>Full race<small>garage, weather, road signs</small></button></div>' + '<div class="col"><button class="btn go" id="race0">Start this race<small>' + (full ? fullLine() : raceLine()) + '</small></button></div>' + boxHtml() + (full ? pileLine() : '') +
    segHtml(s, 'Circuit', 'track', circ.map(tr)) + '<div class="seg"><button id="surpriseB">Surprise me</button></div>' + (full ? '' : segHtml(s, 'Rivals drive', 'diff', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']])) +
    '<details class="more" id="moreD"' + (UI.more ? ' open' : '') + '><summary>More choices</summary>' + segHtml(s, 'Laps', 'laps', [[0, 'As the board says']].concat(nums([1, 2, 3]))) + (full ? fullSegs(s, true) : segHtml(s, 'Rivals', 'opp', nums(n)) + segHtml(s, 'People at this screen', 'hum', nums([1, 2, 3])) + segHtml(s, '0 and 5 cards', 'sup', [[true, 'With', 'as in the box'], [false, 'Without']]) + moreSegs(s, true)) + '<div class="col"><button class="btn go" id="raceB">Start this race</button></div></details>');
  $('.sheet').scrollTop = y; $('#surpriseB').onclick = function () { s.track = circ[Math.floor(Math.random() * circ.length)]; s.laps = 0; setSave(); again(); $('.sheet').scrollTop = y; }; wireSegs(s, again); wireBoxes(function () { var y = $('.sheet').scrollTop; again(); $('.sheet').scrollTop = y; }); $('#kB').onclick = function () { raceSheet(0); }; $('#kF').onclick = function () { raceSheet(1); };
  $('#raceB').onclick = function () { startGame(full ? fullRaceOpts() : null); }; $('#race0').onclick = $('#raceB').onclick; $('#moreD').ontoggle = function () { UI.more = this.open; };
}
function menu() {
  sheet('<h2>Menu</h2><div class="col"><button class="btn go" id="mn1">Continue</button><button class="btn" id="mn2">Rules</button><button class="btn" id="mn3">Practise one rule</button><button class="btn" id="mn4">Settings</button><button class="btn" data-bx-open>Boxes and cards</button><button class="btn" id="mn5">New game</button><button class="btn" id="mn6">Leave</button></div>');
  $('#mn1').onclick = closeModal; $('#mn2').onclick = howTo; $('#mn3').onclick = function () { closeModal(); GXST.picker(); }; $('#mn4').onclick = settings; $('#mn5').onclick = function () { UI.season ? seasonSheet() : raceSheet(G.full ? 1 : 0); }; $('#mn6').onclick = showTitle;
}
function settings() {
  sheet('<h2>Settings</h2><div class="lbl">Rivals\' moves</div><div class="seg">' + Object.keys(SPEEDS).map(function (k) { return '<button data-s="' + k + '"' + (UI.set.speed === k ? ' class="on"' : '') + '>' + SPEEDS[k].n + '</button>'; }).join('') + '</div><div class="lbl">Sound</div><div class="seg"><button data-snd id="sndT">' + sndLabel() + '</button></div><p>A tap on the track always hurries the car that is moving.</p><div class="col"><button class="btn" data-bx-open>Boxes and cards</button></div>');
  document.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { UI.set.speed = b.dataset.s; lsSet('rr_set4', JSON.stringify(UI.set)); settings(); }; }); $('#sndT').onclick = function () { setSound(!SND.on); };
}
function howTo() { GXR.open(); }
function rivalSheet(i) { var c = G.cars[i], k = rankList(G).indexOf(i) + 1; sheet('<h2>' + esc(c.name) + '</h2><p>' + ord(k) + ' of ' + G.cars.length + (c.legend ? '. An automated rival: one card a round moves them all. Past the yellow line it takes the corner. Before the line it drives up to the corner.' + (c.side ? ' Now it stands beside the road and drives first.' : c.across ? ' Now it stands across the road.' : '') : ', gear ' + UI.vis[i].gear + ', ' + plural(UI.vis[i].eng, 'heat card') + ' in the engine.') + '</p>' + rivalMat(i) + (c.legend ? rivalCardHtml(c) : '') + (c.upg.length ? '<h3>Garage cards</h3>' + lot(c.upg) : '')); }

/* ---------- the end of a race ---------- */
function standRows() { return G.rank.map(function (i, k) { var c = G.cars[i]; return '<div class="stand' + (c.human ? ' you' : '') + '"><b>' + (k + 1) + '</b>' + carIcon(c.col) + '<span>' + esc(c.human && !G.hot ? 'You' : c.name) + '<small>' + plural(c.stats.heat, 'heat').replace('heats', 'heat') + ' paid, ' + plural(c.stats.spins, 'spin') + ', ' + plural(c.stats.slips, 'slipstream') + (c.out ? ', out of the race' : '') + '</small></span></div>'; }).join(''); }
function podium(rank) {   /* the first three on their steps, with flowers and paper in the air */
  var col = function (k) { var c = G.cars[rank[k]]; if (!c) return ''; return '<div class="step s' + (k + 1) + '" style="--cc:' + COLS[c.col].hex + '">' + face(c.human ? '' : c.drv, COLS[c.col].hex) + '<b>' + (k + 1) + '</b></div>'; }, conf = ''; for (var i = 0; i < 26; i++) conf += '<i style="left:' + (i * 37 % 100) + '%;background:' + CROWD[i % 5] + ';animation-delay:-' + (i * .37 % 3).toFixed(2) + 's"></i>';
  return '<div class="podium" aria-hidden="true">' + conf + col(1) + col(0) + col(2) + '</div>';
}
function whyLine() {
  var me = G.cars.filter(function (c) { return c.human; })[0], k = me ? G.rank.indexOf(me.i) + 1 : 0; if (G.hot || !me) return ''; var s = me.stats;
  return me.out ? 'A spin ended your race. Here a corner is never worth that risk.' : s.spins ? 'Each spin cost you about a turn. Keep 1 or 2 heat for corners.' : k === 1 ? 'You paid ' + s.heat + ' heat and never spun.' : s.heat < 4 * G.laps ? 'You paid only ' + s.heat + ' heat. Spend more: it is worth nothing after the line.' : 'Stop right behind a car more often: slipstream is free.';
}
function showResult() {
  if (typeof GXC !== 'undefined' && GXC.active && GXC.active() && UI.cmpDef) { sfx(G.cars[G.rank[0]].human ? 'win' : 'lose'); UI.paid = benchPay(campPlace(G)); return GXC.finish(G); }
  if (UI.season) return seasonResult(); var w = G.cars[G.rank[0]], me = G.rank.map(function (i) { return G.cars[i]; }).findIndex(function (c) { return c.human; }) + 1; sfx(w.human ? 'win' : 'lose');
  sheet('<h2>' + (G.hot ? esc(w.name) + ' wins' : w.human ? 'You win!' : 'You are ' + ord(me)) + '</h2>' + podium(G.rank) + '<p>' + whyLine() + '</p>' + standRows() + '<div class="col"><button class="btn go" id="again">Race again</button><button class="btn" id="home">Leave</button></div>', true); $('#again').onclick = function () { startGame(UI.wasFull ? fullRaceOpts() : null); }; $('#home').onclick = showTitle;
}
function boot() {
  try { var s = JSON.parse(lsGet('rr_set4') || 'null'), old = !s && JSON.parse(lsGet('rr_set3') || 'null'); if (old) s = { speed: old.speed, f: old.f }; if (s) for (var k in s) if (k !== 'f' && !(k === 'exp' && !s.xv)) UI.set[k] = s[k]; if (s && s.f) Object.assign(UI.set.f, s.f); if (UI.set.xv < 2) { if ((UI.set.exp || []).length) UI.set.exp = UI.set.exp.concat(4); UI.set.xv = 2; } } catch (e) { } boxFix();   /* xv 2: box 4 came, on once for everybody who plays with boxes */ UI.set.opp = Math.max(1, Math.min(maxCars() - 1, +UI.set.opp || 3)); if (!TRACKDEFS[UI.set.track] || !TRACKDEFS[UI.set.track].full) { UI.set.track = 'canyon'; UI.set.laps = 0; }   /* a saved circuit that is no longer on offer */
  if (!TRACKDEFS[UI.set.f.track] || !TRACKDEFS[UI.set.f.track].full) UI.set.f.track = 'canyon'; if (!SPEEDS[UI.set.speed]) UI.set.speed = 'calm';
  GX.init({ key: 'rr' }); soundBoot(); var q = new URLSearchParams(location.search); if (q.get('seed')) UI.seedArg = +q.get('seed');
  $('#menuB').onclick = menu; $('#wxB').onclick = raceInfo; $('#skipB').onclick = function () { if (!UI.busy) toStage(UI.stage.n + 1); };
  $('#mapB').onclick = function () { UI.whole = !UI.whole; $('#mapB').textContent = UI.whole ? 'My car' : 'Whole track'; if (on3()) { ROAD3D.moving = true; ROAD3D.soon(); } else if (UI.whole) setCam(wholeCam(), 600); else lookAtMe(); };
  $('#rivals').addEventListener('click', function (e) { var b = e.target.closest('.rm'); if (b) rivalSheet(+b.dataset.car); });
  $('#map').addEventListener('click', function (e) { var g = e.target.closest('.car,.sign'); if (!g || UI.busy) return; if (g.dataset.road) roadSay(g.dataset.road); else if (g.dataset.car != null) { if (+g.dataset.car !== UI.seat) rivalSheet(+g.dataset.car); else say('This is your car.'); } else if (g.dataset.idx) say('Corner limit ' + g.querySelector('text').textContent + ': each point faster costs 1 heat.'); else say('First over this line wins.'); });
  $('#foot').addEventListener('click', function (e) { if (UI.busy || UI.asking) return; var p = e.target.closest('.pile,.engine,.dial,.thermo'); if (p) say(p.matches('.dial') ? 'Your speed. Red begins above the next corner\'s limit.' : p.matches('.thermo') ? 'It rises with every heat card you pay. At the top you would spin.' : p.classList.contains('engine') ? 'Your engine: heat cards you can still pay.' : p.classList.contains('deck') ? 'Your draw pile. You always draw back to 7.' : 'Your discard. It is shuffled when the draw pile is empty.'); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (G && !$('#game').hidden) sizeMap(); }).observe($('#mapw')); showTitle(); var go = function () { setTimeout(load3, 200); }; if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
