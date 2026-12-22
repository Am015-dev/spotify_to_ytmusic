/* Title, race choice, menu, rules, results. All on one kind of paper sheet. */
function sheet(html, lock) { var m = $('#modal'); m.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + (lock ? '' : '<button class="x" id="mx" aria-label="Close">&#10005;</button>') + html + '</div>'; m.hidden = false; UI.lock = !!lock; if (!lock) $('#mx').onclick = closeModal; m.onclick = function (e) { if (e.target === m && !UI.lock) closeModal(); }; }
function closeModal() { var m = $('#modal'); m.hidden = true; m.innerHTML = ''; UI.lock = false; }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#modal').hidden && !UI.lock) closeModal(); });

/* the title is the grid: the same place, my car and the others waiting, engines running */
function showGrid() {
  UI.seat = 0; G = window.G = newGame({ track: UI.set.track, laps: 1, n: 5, humans: 1, seed: 4 }); G.cars[0].drv = ''; [5, 4, 3, 2, 1].forEach(function (p, i) { G.cars[i].pos = p; G.cars[i].tie = i; }); freshVis(); UI.vis.forEach(function (v, i) { v.lane = i % 2 ? 0 : 1; });
  $('#title').hidden = false; $('#game').hidden = false; $('#game').inert = true; $('#game').classList.add('attract'); MAP.tags = []; MAP.ring = -1; ghost(null); buildMap(); liveStart();
}
function gridCam() { var w = isWide(), q = sp(3, 0), s = w ? MAP.H / 590 : MAP.W / 500; return { x: q.x + (w ? -MAP.W * .17 / s : 10), y: q.y - (w ? 172 : 70), s: s }; }
function showTitle() {
  UI.rtok = (UI.rtok || 0) + 1; UI.busy = false; UI.stage = null; clearTimeout(UI.idle); closeModal(); var t = $('#title'), at = firstAt(), known = at > 4;
  var fg = '<button class="btn' + (known ? '' : ' go') + '" id="firstB">First game' + (at > 1 && !known ? '<small>go on with part ' + at + ' of 4</small>' : '<small>learn it while you drive</small>') + '</button>', pl = '<button class="btn' + (known ? ' go' : '') + '" id="playB">Race<small>' + raceLine() + '</small></button>';
  t.innerHTML = '<div class="tbox"><div class="poster"><h1>Redline<br>Rally</h1><p>You drive the red car. First over the line wins.</p></div><div class="col">' + (known ? pl + fg : fg + pl) + '<button class="btn" id="storyB">Journey' + campLine() + '</button><div class="two"><button class="btn" id="howB">Rules</button><button class="btn" id="optB">Change race</button></div></div></div>';
  showGrid();
  $('#firstB').onclick = function () { firstGame(known ? 1 : at); }; $('#playB').onclick = function () { startGame(); }; $('#storyB').onclick = campOpen; $('#howB').onclick = howTo; $('#optB').onclick = raceSheet;
}
function raceLine() { var s = UI.set; return esc(TRACKDEFS[s.track].name) + ', ' + plural(s.laps, 'lap') + ', ' + plural(s.opp, 'rival') + ', ' + s.diff; }
function raceSheet() {
  var s = UI.set; if (s.hum + s.opp > 6) s.opp = 6 - s.hum; if (s.hum + s.opp < 2) s.opp = 1;
  var seg = function (lbl, key, items) { return '<div class="lbl">' + lbl + '</div><div class="seg">' + items.map(function (it) { return '<button data-k="' + key + '" data-v=\'' + JSON.stringify(it[0]) + '\'' + (s[key] === it[0] ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + it[1] + (it[2] ? '<small>' + it[2] + '</small>' : '') + '</button>'; }).join('') + '</div>'; }, num = function (a) { return a.map(function (n) { return [n, String(n)]; }); };
  var y = $('.sheet') ? $('.sheet').scrollTop : 0;
  sheet('<h2>Your race</h2>' + seg('Track', 'track', Object.keys(TRACKDEFS).filter(function (k) { return !TRACKDEFS[k].hidden; }).map(function (k) { return [k, esc(TRACKDEFS[k].name), esc(TRACKDEFS[k].blurb)]; })) + seg('Laps', 'laps', num([1, 2, 3])) + seg('Rivals', 'opp', num([1, 2, 3, 4])) + seg('Rivals drive', 'diff', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]) + seg('People at this screen', 'hum', num([1, 2, 3])) +
    seg('0 and 5 cards', 'sup', [[true, 'With', 'as in the full game'], [false, 'Without']]) + seg('Garage cards', 'upg', [[false, 'Without'], [true, 'With', 'pick 3 before the race']]) + seg('Weather', 'wx', WX_IDS.map(function (w) { return [w, esc(WEATHER[w].name)]; })) + '<div class="col"><button class="btn go" id="raceB">Start this race</button><button class="btn" id="champB">Championship<small>three tracks, points for each place</small></button></div>');
  $('.sheet').scrollTop = y; document.querySelectorAll('.seg button').forEach(function (b) { b.onclick = function () { s[b.dataset.k] = JSON.parse(b.dataset.v); lsSet('rr_set3', JSON.stringify(s)); raceSheet(); }; });
  $('#raceB').onclick = function () { startGame(); }; $('#champB').onclick = function () { champStart(false); };
}
function menu() {
  sheet('<h2>Menu</h2><div class="col"><button class="btn go" id="mn1">Continue</button><button class="btn" id="mn2">Rules</button><button class="btn" id="mn3">Practise one rule</button><button class="btn" id="mn4">Settings</button><button class="btn" id="mn5">New game</button><button class="btn" id="mn6">Leave</button></div>');
  $('#mn1').onclick = closeModal; $('#mn2').onclick = howTo; $('#mn3').onclick = function () { closeModal(); GXST.picker(); }; $('#mn4').onclick = settings; $('#mn5').onclick = raceSheet; $('#mn6').onclick = showTitle;
}
function settings() {
  sheet('<h2>Settings</h2><div class="lbl">Rivals\' moves</div><div class="seg">' + Object.keys(SPEEDS).map(function (k) { return '<button data-s="' + k + '"' + (UI.set.speed === k ? ' class="on"' : '') + '>' + SPEEDS[k].n + '</button>'; }).join('') + '</div><div class="lbl">Sound</div><div class="seg"><button data-snd id="sndT">' + sndLabel() + '</button></div><p>A tap on the track always hurries the car that is moving.</p>');
  document.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { UI.set.speed = b.dataset.s; lsSet('rr_set3', JSON.stringify(UI.set)); settings(); }; }); $('#sndT').onclick = function () { setSound(!SND.on); };
}
function howTo() {
  var ex = function (a) { return '<div style="display:flex;gap:8px;margin:8px 0;--cw:58px">' + a.map(function (x) { return card(x); }).join('') + '</div>'; };
  sheet('<h2>Rules</h2><p><b>First over the line after all laps wins.</b></p><h3>A round</h3><ol><li><b>Gear and cards.</b> Everybody chooses at the same time, face down. One gear up or down is free, two cost 1 heat. Gear 3 means 3 cards.</li><li><b>Reveal and drive.</b> The front car goes first. The sum of your cards is your speed: drive that many spaces.</li><li><b>Cool down.</b> Gear 1 puts up to 3 Heat cards from your hand back in the engine, gear 2 puts back 1.</li><li><b>Boost.</b> Once a turn: pay 1 heat, turn over cards until a speed card shows, add it.</li><li><b>Slipstream.</b> Beside a car, or right behind it? Drive 2 further if you like. It does not raise your speed. It never carries you over the finish line.</li><li><b>Corners.</b> For every corner you crossed, pay 1 heat for each point of speed over its limit.</li><li><b>Throw away</b> cards you do not want, but never Heat or Stress. Draw back to 7.</li></ol>' +
    '<h3>Cards</h3>' + ex(['1', '2', '3', '4']) + '<p>Three of each.</p>' + ex(['u:zero', 'u:five', 'X', 'H']) + '<ul><li><b>0 and 5</b>: one each.</li><li><b>Stress</b> (three): turn over cards until a speed card from 1 to 4 shows. That one counts.</li><li><b>Heat</b>: six in the engine, one in your deck. Paid heat goes to your discard, so it comes back into your hand. It cannot be played.</li></ul>' +
    '<h3>Special cases</h3><ul><li><b>Spin.</b> Not enough heat for a corner: pay all you have, stop before the corner, go to gear 1. Take 1 Stress card, or 2 in gear 3 or 4.</li><li><b>At the back.</b> The last car may add 1 speed and cools 1 more. With 5 or more cars, the last two may.</li><li><b>Too few cards.</b> Not enough cards for your gear: you do not move and go to gear 1.</li><li><b>Full space.</b> Two cars fit on a space. If it is full, stop on the one before.</li><li><b>Finish.</b> Everybody ends the round. Furthest past the line is ahead.</li></ul>' +
    '<h3>Our own additions</h3><ul><li>Weather, garage cards and championship points use our own values.</li><li>Stress and Heat cards never run out.</li><li>The tracks are our own.</li></ul><div class="col"><button class="btn" data-lessons-open id="howL">Practise one rule</button></div>');
  $('#howL').onclick = function () { closeModal(); GXST.picker(); };
}
function rivalSheet(i) { var c = G.cars[i], k = rankList(G).indexOf(i) + 1; sheet('<h2>' + esc(c.name) + '</h2><p>' + ord(k) + ' of ' + G.cars.length + (c.legend ? '. Drives by its own simple rules.' : ', gear ' + UI.vis[i].gear + ', ' + plural(UI.vis[i].eng, 'heat card') + ' in the engine.') + '</p>' + rivalMat(i)); }

/* ---------- upgrade draft (Garage cards) ---------- */
function runDraft(done) {
  var hs = G.cars.filter(function (c) { return c.human; }), hi = 0;
  (function step() {
    while (hi < hs.length && hs[hi].upg.length >= DRAFT_PICKS) hi++; if (hi >= hs.length) { draftDone(G); return done(); } var c = hs[hi];
    sheet('<h2>' + (hs.length > 1 ? esc(c.name) + ': pick' : 'Pick') + ' card ' + (c.upg.length + 1) + ' of ' + DRAFT_PICKS + '</h2><p>It goes into your deck.</p><div class="col">' + UPG_IDS.map(function (id) { return '<button class="upc" data-u="' + id + '"' + (G.pool[id] > 0 ? '' : ' disabled') + '>' + card('u:' + id) + '<span><b>' + esc(UPG[id].name) + '</b><br>' + esc(UPG[id].txt) + '</span></button>'; }).join('') + '</div>', true);
    document.querySelectorAll('.upc').forEach(function (b) { b.onclick = function () { sfx('card'); draftPick(G, c.i, b.dataset.u); step(); }; });
  })();
}

/* ---------- the end of a race ---------- */
function standRows() { return G.rank.map(function (i, k) { var c = G.cars[i]; return '<div class="stand' + (c.human ? ' you' : '') + '"><b>' + (k + 1) + '</b>' + carIcon(c.col) + '<span>' + esc(c.human && !G.hot ? 'You' : c.name) + '<small>' + plural(c.stats.heat, 'heat').replace('heats', 'heat') + ' paid, ' + plural(c.stats.spins, 'spin') + ', ' + plural(c.stats.slips, 'slipstream') + '</small></span></div>'; }).join(''); }
function podium(rank) {   /* the first three on their steps, with flowers and paper in the air */
  var col = function (k) { var c = G.cars[rank[k]]; if (!c) return ''; return '<div class="step s' + (k + 1) + '" style="--cc:' + COLS[c.col].hex + '">' + face(c.human ? '' : c.drv, COLS[c.col].hex) + '<b>' + (k + 1) + '</b></div>'; }, conf = ''; for (var i = 0; i < 26; i++) conf += '<i style="left:' + (i * 37 % 100) + '%;background:' + CROWD[i % 5] + ';animation-delay:-' + (i * .37 % 3).toFixed(2) + 's"></i>';
  return '<div class="podium" aria-hidden="true">' + conf + col(1) + col(0) + col(2) + '</div>';
}
function whyLine() {
  var me = G.cars.filter(function (c) { return c.human; })[0], k = me ? G.rank.indexOf(me.i) + 1 : 0; if (G.hot || !me) return ''; var s = me.stats;
  return s.spins ? 'Each spin cost you about a turn. Keep 1 or 2 heat for corners.' : k === 1 ? 'You paid ' + s.heat + ' heat and never spun.' : s.heat < 8 ? 'You paid only ' + s.heat + ' heat. Spend more: it is worth nothing after the line.' : 'Stop right behind a car more often: slipstream is free.';
}
function showResult() {
  if (typeof GXC !== 'undefined' && GXC.active && GXC.active() && UI.cmpDef) { sfx(G.cars[G.rank[0]].human ? 'win' : 'lose'); return GXC.finish(G); }
  if (UI.champ) return champResult(); var w = G.cars[G.rank[0]], me = G.rank.map(function (i) { return G.cars[i]; }).findIndex(function (c) { return c.human; }) + 1; sfx(w.human ? 'win' : 'lose');
  sheet('<h2>' + (G.hot ? esc(w.name) + ' wins' : w.human ? 'You win!' : 'You are ' + ord(me)) + '</h2>' + podium(G.rank) + '<p>' + whyLine() + '</p>' + standRows() + '<div class="col"><button class="btn go" id="again">Race again</button><button class="btn" id="home">Leave</button></div>', true); $('#again').onclick = function () { startGame(); }; $('#home').onclick = showTitle;
}
function champLoad() { try { return JSON.parse(lsGet('rr_champ') || 'null'); } catch (e) { return null; } }
function champSave(ch) { lsSet('rr_champ', ch ? JSON.stringify(ch) : ''); }
function champStart(fresh) {
  var ch = fresh ? null : champLoad(); if (ch && champOver(ch)) ch = null; var s = UI.set;
  startGame({ track: CHAMP_TRACKS[ch ? ch.race : 0], laps: s.laps, opp: ch ? ch.rows.length - 1 : s.opp, hum: 1, diff: s.diff, upg: false, wx: s.wx, sup: s.sup, champ: true });
  if (!ch) { ch = champNew(G.cars.map(function (c) { return c.name; })); ch.rows.forEach(function (r, i) { r.drv = G.cars[i].drv; }); champSave(ch); } else { G.cars.forEach(function (c, i) { var r = ch.rows[i]; if (r) { c.name = r.name; c.drv = r.drv; } }); drawRivals(); }
  UI.champ = ch;
}
function champResult() {
  var ch = UI.champ; champAward(ch, G.rank); champSave(ch); var t = champTable(ch), over = champOver(ch), rows = t.map(function (r, k) { var c = G.cars[r.i]; return '<div class="stand' + (c.human ? ' you' : '') + '"><b>' + (k + 1) + '</b>' + carIcon(c.col) + '<span>' + esc(r.name) + '<small>places: ' + r.res.join(', ') + '</small></span><b>' + r.pts + '</b></div>'; }).join('');
  sheet('<h2>' + (over ? (G.cars[t[0].i].human ? 'You are the champion!' : esc(t[0].name) + ' is the champion') : 'After race ' + ch.race + ' of ' + ch.tracks.length) + '</h2>' + podium(t.map(function (r) { return r.i; })) + '<p>Points per place: ' + CHAMP_PTS.join(', ') + '.</p>' + rows + '<div class="col"><button class="btn go" id="cNext">' + (over ? 'New championship' : 'Next race: ' + esc(TK[ch.tracks[ch.race]].name)) + '</button><button class="btn" id="home">Leave</button></div>', true);
  if (over) champSave(null); $('#cNext').onclick = function () { champStart(over); }; $('#home').onclick = showTitle;
}

function boot() {
  try { var s = JSON.parse(lsGet('rr_set3') || 'null'), old = !s && JSON.parse(lsGet('rr_set2') || 'null'); if (old) { delete old.opp; s = old; } if (s) for (var k in s) UI.set[k] = s[k]; } catch (e) { } UI.set.opp = Math.max(1, Math.min(4, +UI.set.opp || 2)); if (!TRACKDEFS[UI.set.track]) UI.set.track = 'sunline'; if (!SPEEDS[UI.set.speed]) UI.set.speed = 'calm';
  GX.init({ key: 'rr' }); soundBoot(); var q = new URLSearchParams(location.search); if (q.get('seed')) UI.seedArg = +q.get('seed');
  $('#menuB').onclick = menu; $('#skipB').onclick = function () { firstGame(UI.stage.n + 1); };
  $('#mapB').onclick = function () { UI.whole = !UI.whole; $('#mapB').textContent = UI.whole ? 'My car' : 'Whole track'; if (UI.whole) setCam(wholeCam(), 600); else lookAtMe(); };
  $('#rivals').addEventListener('click', function (e) { var b = e.target.closest('.rm'); if (b) rivalSheet(+b.dataset.car); });
  $('#map').addEventListener('click', function (e) { var g = e.target.closest('.car,.sign'); if (!g || UI.busy) return; if (g.dataset.car != null) { if (+g.dataset.car !== UI.seat) rivalSheet(+g.dataset.car); else say('This is your car.'); } else if (g.dataset.idx) say('Corner limit ' + g.querySelector('text').textContent + ': each point faster costs 1 heat.'); else say('First over this line wins.'); });
  $('#foot').addEventListener('click', function (e) { if (UI.busy || UI.asking) return; var p = e.target.closest('.pile,.engine,.dial,.thermo'); if (p) say(p.matches('.dial') ? 'Your speed. Red begins above the next corner\'s limit.' : p.matches('.thermo') ? 'It rises with every heat card you pay. At the top you would spin.' : p.classList.contains('engine') ? 'Your engine: heat cards you can still pay.' : p.classList.contains('deck') ? 'Your draw pile. You always draw back to 7.' : 'Your discard. It is shuffled when the draw pile is empty.'); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (G && !$('#game').hidden) sizeMap(); }).observe($('#mapw')); showTitle();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
