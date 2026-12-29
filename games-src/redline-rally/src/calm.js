/* The calm phone screen: each moment shows only what it needs. The look of the moments is in calm.css; here: which moment it is, the race line at the top, and the windows behind one tap.
   Moments (#game[data-now]): plan (gear, cards) | drive (cars move) | ask (boost, cool, slipstream) | throw | draw. The instruction line stands at the same height in all of them. */
function phone() { return !isWide(); }
function now(k) { var g = $('#game'); if (g.dataset.now === k) return; g.dataset.now = k; if (G && phone() && !g.hidden) pads(); }
function pads() {   /* how much of the picture lies under my panel and under the race line: the camera keeps my car and my road between them */
  var m = $('#mapw').getBoundingClientRect(), f = $('#foot').getBoundingClientRect(), r = $('#race').getBoundingClientRect(); MAP.pb = 18 + (f.height ? Math.max(6, m.bottom - f.top) : 6); MAP.pt = r.height ? r.bottom - m.top + 6 : 62;
  $('#game').style.setProperty('--pb', MAP.pb + 'px'); paintDash();
}
function drawRace() {   /* the race as one line, start to finish: every face stands where its car is, its number is its place. Faces that would cover each other step apart, their order stays */
  var b = $('#race'); if (!G || !phone()) return; var rank = seenRank(), end = total(G), n = rank.length, key = UI.rtok0 + ':' + UI.seat + ':' + (MAP.flagAt || 0), me = rank.indexOf(UI.seat) + 1;
  if (b._k !== key) {
    b._k = key; var tk = T(G), c = ''; for (var l = 0; l < G.laps; l++) tk.list.forEach(function (q) { c += '<i style="left:' + ((l * tk.N + q.idx) / end * 100).toFixed(1) + '%"></i>'; });
    if (MAP.flagAt) c += '<i class="yf" style="left:' + (MAP.flagAt / end * 100).toFixed(1) + '%"></i>';
    b.innerHTML = '<b class="rme"></b><span class="rl">' + c + G.cars.map(function (c) { var hex = COLS[c.col].hex; return '<span class="rf' + (c.i === UI.seat ? ' mine' : '') + '" data-f="' + c.i + '" style="--cc:' + hex + '"><span>' + (c.i === UI.seat ? 'You' : face(c.drv, hex)) + '</span><em></em></span>'; }).join('') + '</span>'; b.classList.toggle('many', n > 6);
  }
  b.querySelector('.rme').textContent = ord(me); b.setAttribute('aria-label', 'You are ' + ord(me) + ' of ' + n + '. Show the race');
  var L = b.querySelector('.rl'), W = L.clientWidth, w = n > 6 ? 21 : 30, gap = Math.min(w + 1, W / n), at = rank.slice().reverse().map(function (i) { return Math.max(0, Math.min(1, UI.vis[i].p / end)) * W; });
  for (var k = 1; k < n; k++) at[k] = Math.max(at[k], at[k - 1] + gap); for (k = n - 1, l = W - w / 2; k >= 0; k--, l -= gap) at[k] = Math.min(at[k], l); for (k = 0, l = w / 2; k < n; k++, l += gap) at[k] = Math.max(at[k], l);
  rank.slice().reverse().forEach(function (i, k) { var e = L.querySelector('[data-f="' + i + '"]'), v = UI.vis[i]; e.style.left = at[k].toFixed(1) + 'px'; e.dataset.mood = v.mood || ''; e.classList.toggle('act', UI.act === i); e.lastChild.textContent = rank.indexOf(i) + 1; });
}
function raceView() {   /* one tap on the race line: the map with every limit, and what lies on every table */
  var rank = seenRank();
  sheet('<h2>' + (G.hot ? esc(nameOf(UI.seat)) : 'You') + ' ' + ord(rank.indexOf(UI.seat) + 1) + ' of ' + G.cars.length + '</h2><p>' + (G.laps > 1 ? 'Lap ' + Math.max(1, Math.min(G.laps, Math.floor(Math.round(UI.vis[UI.seat].p) / T(G).N) + 1)) + ' of ' + G.laps + '. ' : '') + (UI.stage ? 'First game, part ' + UI.stage.n + ' of 4. ' : '') + 'Red numbers are corner limits.</p><canvas id="bigmap" aria-label="The whole track"></canvas>' +
    rank.map(function (i, k) { var c = G.cars[i], v = UI.vis[i]; return '<button class="stand rrow' + (i === UI.seat ? ' you' : '') + '" data-row="' + i + '" style="--cc:' + COLS[c.col].hex + '"><b>' + (k + 1) + '</b><i class="rfc">' + (i === UI.seat ? '' : face(c.drv, COLS[c.col].hex)) + '</i><span>' + esc(nameOf(i)) + (c.legend ? '<small>automated</small>' : '<small>Gear ' + v.gear + ', ' + v.eng + ' heat left' + (v.gone ? ', home' : v.ready ? ', has chosen' : '') + '</small>') + '</span></button>'; }).join('') +
    '<div class="col"><button class="btn" id="rvW">' + (UI.whole ? 'Back to my car' : 'See the whole track') + '</button>' + (G.full ? '<button class="btn" id="rvX">' + (G.weather ? WEATHERS[G.weather].name : 'This race') + '</button>' : '') + '</div>');
  var cv = $('#bigmap'); if (on3() && ROAD3D.map) ROAD3D.map(cv); else cv.remove();
  document.querySelectorAll('[data-row]').forEach(function (b) { b.onclick = function () { +b.dataset.row === UI.seat ? myTable() : rivalSheet(+b.dataset.row); }; });
  $('#rvW').onclick = function () { closeModal(); $('#mapB').onclick(); }; if (G.full) $('#rvX').onclick = raceInfo;
}
function myTable() {   /* one tap on my heat or my speed: the engine, the piles, the scale, in pictures and words */
  var v = UI.vis[UI.seat], at = Math.round(v.p), nc = nextCorner(at), s = $('#sum') && $('#sum').textContent; if (nc && at + nc.d > total(G)) nc = null;
  sheet('<h2>Your car</h2>' + rivalMat(UI.seat) + '<ul><li><b>' + plural(v.eng, 'heat card') + ' in the engine.</b> You pay with them. With too few you spin.</li><li><b>Gear ' + v.gear + '.</b> It says how many cards you lay.</li>' + (s ? '<li><b>Speed ' + esc(s) + '.</b></li>' : '') + (nc ? '<li><b>Next corner: limit ' + nc.limit + ', ' + plural(nc.d, 'space') + ' ahead.</b> Each point faster costs 1 heat.</li>' : '') + '<li><b>Draw pile ' + v.deck + ', discard pile ' + v.disc + '.</b> You always draw back to ' + handSize(G) + '. The discard is shuffled when the draw pile is empty.</li></ul>');
}
function moreSay() { var m = $('#msg'); if (m._more && phone()) sheet('<h2>' + esc(m.textContent) + '</h2><p>' + esc(m._more) + '</p>'); }   /* the rest of what the line had to say */
