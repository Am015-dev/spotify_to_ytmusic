// ===================== part 3: title, quick-game setup, starting hand, result, drawers, menu =====================
var NAMES = ['Fern', 'Rowan', 'Hazel', 'Linnet', 'Bram', 'Wren'], FACES = ['pip', 'mags', 'tobias', 'pip', 'mags', 'tobias'];
var BOXES = [['x1', 'Old World birds', '81 birds. Some work when a round ends.'], ['x2', 'Southern Isles', '95 birds, nectar, new dice and mats.'], ['x3', 'Eastern birds', '90 birds. Also for 6 or 7 players.'], ['x5', 'Regional birds', '150 birds from six parts of the world.'], ['x6', 'Hummingbird Garden', '111 birds, hummingbirds and five tracks.']];   // the add-on boxes, in order of year
// is this box on the table: of the running game, or of the choice before it (rules pages and the card list follow it)
function boxOn(k) {
  var run = !!G && $('#title').hidden && !$('#setup:not([hidden]) [data-go]'), b = (run ? G.box : CFG.box) || {}, n = run ? G.pl.length : CFG.n;
  return k === 'big' ? n > 5 : k === 'pair' ? !!b.pair && n === 2 : !!b[k];
}
function boxNames(b) { return BOXES.filter(function (x) { return b && b[x[0]]; }).map(function (x) { return x[1]; }); }
var DEFBOX = { x1: 1, x2: 1, x3: 1, x5: 1, x6: 1 };   // every finished box starts on (owner, 23 Dec 2026); v: 2 = the player has seen that default
var CFG = { v: 2, box: null, n: 2, kinds: ['human', 'ai', 'ai', 'ai', 'ai'], lvl: 'easy', side: 'green', first: 'random' };
try { var c0 = JSON.parse(localStorage.getItem('pp-cfg') || 'null'); if (c0 && c0.n) CFG = c0; } catch (e) { }
if (CFG.v !== 2 || !CFG.box) { CFG.box = Object.assign({}, DEFBOX); CFG.v = 2; }
// the player's own saved box choice. From the end of the first game the setup starts on the base box only: SAVED keeps the choice meanwhile and is what gets written
var SAVED = null;
function cfgSave() { try { localStorage.setItem('pp-cfg', JSON.stringify(SAVED ? Object.assign({}, CFG, { box: SAVED }) : CFG)); } catch (e) { } }
function cfgRestore() { if (SAVED) { CFG.box = SAVED; SAVED = null; cfgSave(); } }
function firstTime() { try { return !localStorage.getItem('pp-played'); } catch (e) { return true; } }
function tutBtn(first) { return '<button type="button" class="btn' + (first ? ' big primary' : '') + '" data-t="first">First game: learn in 4 stages<span>One whole game against Pip</span></button>'; }
function showTitle() { 
  stopTimers(); UI.camp = null; FG.close(); cfgRestore();
  try { GX.close(); } catch (e) { }
  var el = $('#title'), sv = loadSave(), first = firstTime(), tut = tutBtn(first);
  el.innerHTML = artHTML('bg-title', 'bgart', '') + '<div class="ttl">Perch &amp; Plume</div><div class="sub">A naturalist\'s year of birds</div>' +
    '<div class="tcast" aria-hidden="true">' + castHTML() + '</div>' +
    '<div class="tmenu">' + (first ? tut : '') +
    (sv ? '<button type="button" class="btn" data-t="resume">Continue your game <small>(round ' + (sv.G.round + 1) + ')</small></button>' : '') +
    '<button type="button" class="btn' + (first ? '' : ' big primary') + '" data-t="quick">Play: the full game' + (boxNames(CFG.box).length ? '<span>with ' + boxNames(CFG.box).length + (boxNames(CFG.box).length > 1 ? ' extra boxes' : ' extra box') + '</span>' : '') + '</button>' +
    '<button type="button" class="btn" data-t="story">Story: The Lesser Smudge</button>' +
    '<div class="two"><button type="button" class="btn" data-a="boxes">Boxes and cards</button><button type="button" class="btn" data-t="how">How to play</button></div>' + (first ? '' : tut) + '</div>';
  el.hidden = false;
  $$('#title [data-t]').forEach(function (b) { b.onclick = function () { var t = b.dataset.t; sfx('tap'); if (t === 'resume') resume(loadSave()); if (t === 'story') openStory(); if (t === 'quick') showConfig(); if (t === 'first') tutStart(); if (t === 'how') { GX.show('rulesd'); } }; });
  musicSync();
}
function openStory() { if (window.GXC && window.CAMPAIGN) { $('#title').hidden = true; GXC.open(); } else toast('Story is not available.'); }
function showConfig(fromEnd) { 
  var el = $('#setup');
  if (fromEnd && !SAVED) { SAVED = Object.assign({}, CFG.box); CFG.box = {}; }   // the first game's end: base box only, the saved choice waits
  function draw() {
    cfgSave();
    if (!CFG.box.x3) CFG.n = Math.min(CFG.n, 5);
    var on = boxNames(CFG.box), all = BOXES.every(function (x) { return CFG.box[x[0]]; });
    var h = '<h2>Play: the full game</h2><div class="cfg"><p class="xline"><b>' + (on.length ? 'With ' + on.length + (on.length > 1 ? ' extra boxes: ' : ' extra box: ') + esc(on.join(', ')) + '.' : 'The base box only.') + '</b>' + (CFG.n > 5 && CFG.box.x6 ? ' Six or seven play without the hummingbirds.' : '') + '</p><div class="seg"><button type="button" class="btn' + (on.length ? '' : ' on') + '" data-all="0">Base box only</button><button type="button" class="btn' + (all ? ' on' : '') + '" data-all="1">All extras</button></div><div class="lab">Players</div><div class="seg">' + [1, 2, 3, 4, 5].concat(CFG.box.x3 ? [6, 7] : []).map(function (n) { return '<button type="button" class="btn' + (CFG.n === n ? ' on' : '') + '" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>';
    if (CFG.n === 1) h += '<p style="text-align:left">Solo: you race the Rival Flock.</p>';
    h += '<div class="seatrow"><span class="nm">You</span><span>always a person</span></div>';
    for (var i = 1; i < CFG.n; i++) h += '<div class="seatrow"><span class="nm">' + NAMES[i - 1] + '</span><div class="seg">' + ['ai', 'human'].map(function (k) { return '<button type="button" class="btn' + (CFG.kinds[i] === k ? ' on' : '') + '" data-k="' + i + ':' + k + '">' + (k === 'ai' ? 'Computer' : 'Person (pass the device)') + '</button>'; }).join('') + '</div></div>';
    h += '<div class="lab">Computer skill</div><div class="seg">' + ['easy', 'normal', 'hard'].map(function (l) { return '<button type="button" class="btn' + (CFG.lvl === l ? ' on' : '') + '" data-l="' + l + '">' + l[0].toUpperCase() + l.slice(1) + '</button>'; }).join('') + '</div>' +
      '<div class="lab">Round goals</div><div class="seg">' + [['green', 'Race (most wins)'], ['blue', '1 point each, max 5']].map(function (o) { return '<button type="button" class="btn' + ((CFG.side || 'green') === o[0] ? ' on' : '') + '" data-side="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' + (CFG.side === 'blue' && CFG.box.x1 ? '<div class="note">With Old World birds the race is the better game: some new goals come nearly by themselves.</div>' : '') +
      '<div class="lab">Who starts</div><div class="seg">' + [['you', 'You'], ['random', 'Random']].map(function (o) { return '<button type="button" class="btn' + ((CFG.first || 'random') === o[0] ? ' on' : '') + '" data-first="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div class="lab">Extra boxes</div><button type="button" class="btn" data-a="boxes">See the cards of each box</button><div class="boxes">' + BOXES.map(function (x) { return '<button type="button" class="btn boxb' + (CFG.box[x[0]] ? ' on' : '') + '" data-box="' + x[0] + '" aria-pressed="' + !!CFG.box[x[0]] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></button>'; }).join('') +
      (CFG.box.x2 ? '' : '<button type="button" class="btn boxb' + (CFG.box.mats ? ' on' : '') + '" data-box="mats" aria-pressed="' + !!CFG.box.mats + '"><b>Only the new mats</b><span>of Southern Isles: other gains and trades.</span></button>') +
      (CFG.n <= 2 ? '<button type="button" class="btn boxb' + (CFG.box.pair ? ' on' : '') + '" data-box="pair" aria-pressed="' + !!CFG.box.pair + '"><b>The pair map</b><span>of Eastern birds, for 2: each bird puts a token on it.</span></button>' : '') +
      (CFG.box.x6 ? [['calm', 'Without the hummingbirds', 'Only the birds of Hummingbird Garden.'], ['short', 'A shorter game', '1 turn less in every round.']].map(function (x) { return '<button type="button" class="btn boxb' + (CFG.box[x[0]] ? ' on' : '') + '" data-box="' + x[0] + '" aria-pressed="' + !!CFG.box[x[0]] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></button>'; }).join('') : '') + '</div></div>';
    h += '<div class="tmenu"><button type="button" class="btn big primary" data-go="1">Start the year</button><button type="button" class="btn" data-back="1">Back</button></div>';
    el.innerHTML = h;
    $$('[data-all]', el).forEach(function (b) { b.onclick = function () { CFG.box = +b.dataset.all ? Object.assign({ pair: 1 }, DEFBOX) : {}; draw(); }; });
    $$('[data-n]', el).forEach(function (b) { b.onclick = function () { CFG.n = +b.dataset.n; draw(); }; });
    $$('[data-k]', el).forEach(function (b) { b.onclick = function () { var x = b.dataset.k.split(':'); CFG.kinds[+x[0]] = x[1]; draw(); }; });
    $$('[data-l]', el).forEach(function (b) { b.onclick = function () { CFG.lvl = b.dataset.l; draw(); }; });
    $$('[data-side]', el).forEach(function (b) { b.onclick = function () { CFG.side = b.dataset.side; draw(); }; });
    $$('[data-first]', el).forEach(function (b) { b.onclick = function () { CFG.first = b.dataset.first; draw(); }; });
    $$('[data-box]', el).forEach(function (b) { b.onclick = function () { CFG.box[b.dataset.box] = CFG.box[b.dataset.box] ? 0 : 1; if (CFG.box.x2) CFG.box.mats = 0; var at = el.scrollTop; draw(); el.scrollTop = at; }; });
    $('[data-back]', el).onclick = function () { el.hidden = true; showTitle(); };   // showTitle gives back the saved box choice
    $('[data-go]', el).onclick = quickStart;
  }
  $('#title').hidden = true; el.hidden = false; draw();
}
// Restart: the same players and settings from a fresh deal (story chapters restart the chapter)
function restartGame() {
  if (!G || UI.mode === 'first') { tutStart(); return; }
  if (UI.camp) { campStart(UI.camp); return; }
  startGame({ seats: G.pl.map(function (p) { return { name: p.name, kind: p.kind, lvl: p.lvl, face: p.face }; }), mode: UI.mode, goalSide: G.goalSide, box: G.box });
}
function quickStart() {
  var seats = [{ name: 'You', kind: 'human', face: 'you' }], box = CFG.box;
  cfgRestore();   // the game takes the base box only; the saved choice is written back, not this one
  if (CFG.n === 1) seats.push({ name: 'Rival Flock', kind: 'automa', lvl: CFG.lvl, face: 'corvin' });
  for (var i = 1; i < CFG.n; i++) seats.push({ name: NAMES[i - 1], kind: CFG.kinds[i] === 'human' ? 'human' : 'ai', lvl: CFG.lvl, face: FACES[i - 1] });
  if (seats.filter(function (s) { return s.kind === 'human'; }).length > 1) seats[0].name = 'Player 1';
  startGame({ seats: seats, mode: seats.some(function (s, k) { return k && s.kind === 'human'; }) ? 'hot' : CFG.n === 1 ? 'solo' : 'vs', goalSide: CFG.side === 'blue' ? 'blue' : 'green', first: CFG.first === 'you' || CFG.n === 1 ? 0 : 'random', box: box });
}
// ---------------- the starting hand: keep 5 in total (birds + food), pick 1 of 2 bonus cards
function showKeep(s) { 
  var p = G.pl[s], off = p.offer, el = $('#setup');
  if (!UI.keep || UI.keep.s !== s) { var sug = PPAI.setup(G, s); UI.keep = { s: s, birds: sug.birds.slice(), food: sug.food.slice(), bonus: sug.bonus }; }
  var K = UI.keep;
  function draw() {
    var n = K.birds.length + K.food.length, ph = isPhone();   // phone: one screen without scrolling; the other bonus card comes with a button beside the line
    var h = '<h2>' + (humans().length > 1 ? esc(p.name) + ': your' : 'Your') + ' starting hand</h2>' + (UI.camp && UI.camp.goal ? '<p class="goalline"><b>Chapter goal:</b> ' + esc(UI.camp.goal.text) + '</p>' : '') + (UI.camp && UI.camp.goal ? '' : '<p class="goalline"><b>Goal:</b> most points' + (ph && G.hb ? '. Hummingbirds start you at \u221215.' : ' after ' + G.rounds + ' rounds.') + (ph ? '' : ' Birds, eggs, round goals and your bonus card score.' + (G.hb ? ' Your five hummingbird tokens start at \u22123 each, so you begin at \u221215.' : '')) + '</p>') +
      '<div class="kp"><div class="kb">' + off.birds.map(function (id, i) { return bigCardHTML(id, 'data-kb="' + i + '" role="button" tabindex="0"').replace('class="bc ', 'class="bc ' + (K.birds.indexOf(i) >= 0 ? 'on ' : 'off ')); }).join('') +
      '<div class="kf">' + PP.FOODS.map(function (f) { return '<button type="button" class="fbtn ' + (K.food.indexOf(f) >= 0 ? 'on' : 'off') + '" data-kf="' + f + '" aria-label="keep ' + f + '">' + foodIcon(f) + '</button>'; }).join('') + '</div></div>' +
      '<div class="kpl"><p class="ask">' + (ph ? 'Touch birds and food to keep 5. Now: ' + n + '.' : n === 5 ? 'Keep these 5 things, or touch birds and food to change them.' : 'Touch birds and food until you keep 5 things. Now: ' + n + '.') + '</p><div><button type="button" class="btn big primary" id="keepgo"' + (n === 5 ? '' : ' disabled') + '>Keep these</button>' + (ph ? '<button type="button" class="btn" data-bt="1">Other bonus card</button>' : '') + '</div></div>' +
      '<div class="kc"><p>' + (ph ? 'Secret bonus card, keep one:' : 'Your secret bonus card, scored at the end. Keep one:') + '</p>' + off.bonus.map(function (id, i) { var bc = PP.BON[id], e = ph ? 'div' : 'button'; return '<' + e + ' class="bonc' + (K.bonus === i ? ' on' : '') + '" data-bb="' + i + '"><b>' + esc(bc.n) + '</b>' + esc(bc.txt) + '<br>' + bonusTiers(bc) + '</' + e + '>'; }).join('') + '</div></div>';
    el.innerHTML = h; el.hidden = false;
    $$('[data-kb]', el).forEach(function (b) { b.onclick = function () { var i = +b.dataset.kb, k = K.birds.indexOf(i); if (k >= 0) K.birds.splice(k, 1); else { K.birds.push(i); if (K.birds.length + K.food.length > 5 && K.food.length) K.food.pop(); } draw(); }; });
    $$('[data-kf]', el).forEach(function (b) { b.onclick = function () { var f = b.dataset.kf, k = K.food.indexOf(f); if (k >= 0) K.food.splice(k, 1); else { K.food.push(f); if (K.birds.length + K.food.length > 5 && K.birds.length) K.birds.pop(); } draw(); }; });
    $$('[data-bb]', el).forEach(function (b) { b.onclick = function () { K.bonus = +b.dataset.bb; draw(); }; });
    $$('[data-bt]', el).forEach(function (b) { b.onclick = function () { K.bonus = 1 - K.bonus; draw(); }; });
    $('#keepgo').onclick = function () { el.hidden = true; UI.keep = null; apply({ t: 'keep', birds: K.birds.slice(), food: K.food.slice(), bonus: K.bonus }, s); };
  }
  draw();
}
// ---------------- game over
function gameOver() {  UI.cap = null; $('#toast').innerHTML = '';
  if (UI.overShown === G) return; UI.overShown = G;
  clearSave(); musicSync(); sfx('end');
  try { localStorage.setItem('pp-played', '1'); } catch (e) { }
  var me = humans()[0] || 0, sc = G.final, win = G.winner, winners = Array.isArray(win) ? win : [win];
  try { if (window.GNS) GNS.result({ game: 'perch-and-plume', mode: UI.camp ? 'campaign' : UI.mode === 'first' ? 'vs' : UI.mode, level: (G.pl.find(function (p) { return p.kind !== 'human'; }) || {}).lvl, seats: G.pl.map(function (p, i) { return { name: p.name, me: i === me, ai: p.kind !== 'human' ? p.lvl : undefined }; }), winner: Array.isArray(win) ? win : win, scores: sc.map(function (s) { return s.total; }), turns: G.turn, ms: Date.now() - UI.started }); } catch (e) { }
  var gwin, el = $('#result'), order = sc.map(function (s, i) { return i; }).sort(function (a, b) { return sc[b].total - sc[a].total; });
  var line = winners.length > 1 ? 'A tie at the top!' : isHuman(winners[0]) ? (humans().length > 1 ? G.pl[winners[0]].name + ' wins the year!' : 'You win the year!') : G.pl[winners[0]].name + ' wins the year.';
  if (winners.length === 1 && sc.some(function (s, i) { return i !== winners[0] && s.total === sc[winners[0]].total; })) line += ' Tied on points: most food left wins.';   // the tie-break, said plainly
  var goalHTML = '', voice = '';
  var iWon = winners.indexOf(me) >= 0, sayB = function (w) { var c = (STORY.cast[w[0]] || { name: (window.CAMPAIGN && CAMPAIGN.cast[w[0]] || {}).name || w[0], color: (window.CAMPAIGN && CAMPAIGN.cast[w[0]] || {}).color || '#4f7a45' }); return '<div class="saybox">' + faceHTML(w[0], c) + '<span class="saytx"><b>' + esc(c.name) + '</b>' + esc(w[1]) + '</span></div>'; };
  if (UI.mode === 'first') voice = '<p class="voice">' + esc(iWon ? STORY.tutResult.win : STORY.tutResult.lose) + '</p>';
  else if (!UI.camp) voice = '<p class="voice">' + esc(winners.length > 1 ? STORY.quickResult.tie : iWon || humans().length > 1 ? STORY.quickResult.win : STORY.quickResult.lose) + '</p>';
  if (UI.camp && UI.camp.goal) {   // story: say plainly whether the chapter goal was met, with the count, and what the stars need
    var gr = campGoalLive(G, UI.camp), gm = campMetrics(G), gwin = campIsWon(G, UI.camp);
    var sl = (UI.camp.stars || []).map(function (st, i) { var ok = i === 0 ? gwin : (gwin && GXC.testStar(st.test, gm)); return '<li class="' + (ok ? 'on' : '') + '"><i>\u2605</i> ' + esc(st.text) + '</li>'; }).join('');
    goalHTML = '<div class="goalres ' + (gwin ? 'met' : 'miss') + '"><b>' + (gwin ? 'Chapter goal met!' : 'Chapter goal missed') + '</b><span>' + esc(UI.camp.goal.text) + (gr.need != null ? ' You had ' + gr.cur + '.' : '') + '</span>' +
      (gwin ? '' : '<span>' + (win === 0 || winners.indexOf(me) >= 0 ? 'You won the year, but this chapter is only cleared when its goal is met. Try again!' : 'Try again: the goal is shown at the top of the board.') + '</span>') +
      '<ul class="goalstars">' + sl + '</ul>' + (gwin ? '' : '<small>Stars are earned once the goal is met.</small>') + '</div>';
    var cid = UI.camp.id; if (!gwin && STORY.lose[cid]) voice = sayB(STORY.lose[cid]); else if (gwin && STORY.bossWin[cid]) voice = sayB(STORY.bossWin[cid]);
  }
  var w0 = winners[0], ws = sc[w0], lead = ws.total - Math.max.apply(null, sc.map(function (x, i) { return i === w0 ? -1e9 : x.total; }));
  var few = order.length > 4 ? order.filter(function (i, k) { return k < 3 || i === me; }).slice(0, 4).filter(function (i, k, l) { return l.length < 4 || k !== 2; }) : order;   // a full table: the first ones and me; Details has everybody
  var hl = [['Birds', ws.birds], ['Bonus cards', ws.bonus], ['Round goals', ws.goals], ['Eggs', ws.eggs], ['Stored food', ws.cache], ['Tucked cards', ws.tuck]].concat(G.box && G.box.x2 ? [['Spent nectar', ws.nectar]] : [], G.pair ? [['Map group', ws.map]] : [], G.hb ? [['Hummingbirds', ws.track]] : []).sort(function (x, y) { return y[1] - x[1]; });   // every source, so the lines add up to the score
  var heroHTML = '<div class="hero"><span class="hport">' + portraitHTML(G.pl[w0].face) + '</span><div class="hbig"><b data-engine="G.final[' + w0 + '].total">' + ws.total + '</b> pts' + (winners.length > 1 ? ', tied' : ', by ' + lead) + '</div><div class="hsc">' + order.map(function (i) { return esc(isHuman(i) && humans().length <= 1 ? 'You' : G.pl[i].name) + ' ' + sc[i].total; }).join(' &middot; ') + '</div><ul class="hl">' + hl.map(function (x) { var k = {'Birds': 'birds', 'Bonus cards': 'bonus', 'Round goals': 'goals', 'Eggs': 'eggs', 'Stored food': 'cache', 'Tucked cards': 'tuck', 'Spent nectar': 'nectar', 'Map group': 'map', 'Hummingbirds': 'track'}[x[0]]; return '<li><em>' + x[0] + '</em>' + few.map(function (i) { return '<span' + (i === w0 ? ' class="w"' : '') + '>' + esc(isHuman(i) && humans().length <= 1 ? 'You' : G.pl[i].name) + ' <b>' + sc[i][k] + '</b></span>'; }).join('') + '</li>'; }).join('') + '</ul></div>';
  var h = artHTML('bg-result', 'bgart', '') + (UI.camp && UI.camp.goal ? '<h2>' + esc(gwin ? 'Goal met!' : 'Goal missed') + '</h2><p class="yr">' + esc(line) + '</p>' + goalHTML : '<h2>' + esc(line) + '</h2>') + voice + heroHTML + '<details class="det"><summary>Details</summary><table class="stand"><tr><th>Player</th><th>Birds</th><th>Bonus</th><th>Goals</th><th>Eggs</th><th>Stored food</th><th>Tucked</th>' + (G.box && G.box.x2 ? '<th>Nectar</th>' : '') + (G.pair ? '<th>Map</th>' : '') + (G.hb ? '<th>Hummingbirds</th>' : '') + '<th>Total</th></tr>' +
    order.map(function (i) { var s = sc[i]; return '<tr class="' + (winners.indexOf(i) >= 0 ? 'win' : '') + '"><td>' + esc(G.pl[i].name) + '</td><td>' + s.birds + '</td><td>' + s.bonus + '</td><td>' + s.goals + '</td><td>' + s.eggs + '</td><td>' + s.cache + '</td><td>' + s.tuck + (s.lead ? '+' + s.lead : '') + '</td>' + (G.box && G.box.x2 ? '<td>' + s.nectar + '</td>' : '') + (G.pair ? '<td>' + s.map + '</td>' : '') + (G.hb ? '<td>' + s.track + '</td>' : '') + '<td><b data-engine="G.final[' + i + '].total">' + s.total + '</b></td></tr>'; }).join('') + '</table>';
  if (G.gres && G.gres.length) h += '<div class="gbreak"><b>Round goals</b>' + G.gres.map(function (r, k) { return '<p><span>Round ' + (k + 1) + ': ' + esc(PP.GOL[r.gid || G.goals[k]].n) + '</span> ' + r.pts.map(function (v, i) { return esc(isHuman(i) && humans().length <= 1 ? 'You' : G.pl[i].name) + ' ' + v; }).join(', ') + '</p>'; }).join('') + '</div>';
  h += '<p class="rnote">Birds = card points. Stored food = food cached on birds. Ties go to the most food left over in your supply (the solo rival too).</p></details><div class="tmenu">' +
    (UI.camp ? '<button type="button" class="btn big primary" id="again">Continue the story</button>' : '<button type="button" class="btn big primary" id="again">' + 'Play again' + '</button><button type="button" class="btn" id="totitle">Menu</button>') + '</div>';
  el.innerHTML = h;
  setTimeout(function () {
    el.hidden = false; $('#toast').innerHTML = '';
    $('#again').onclick = function () { el.hidden = true; if (UI.camp) { try { GXC.finish(G); } catch (e) { showTitle(); } } else quickStart(); };
    var tt = $('#totitle'); if (tt) tt.onclick = function () { el.hidden = true; showTitle(); };
  }, aMs(700));
}
// ---------------- drawers: goals, log, opponent board (the rules are the book in rules.js)
function goalsBody() {
  var d = document.createElement('div'); d.className = 'dr';
  if (!G) { d.innerHTML = '<p>Start a game to see its round goals.</p>'; return d; }
  var me = UI.view, p = G.pl[me];
  d.innerHTML = '<h3>Round goals</h3><p class="gnote">Each goal counts only what its name says (a nest with an egg, or the eggs in such nests). ' + (G.goalSide === 'blue' ? '1 point each, at most 5.' : 'Most gets the most points.') + '</p>' + G.goals.map(function (gid, r) {
    var res = G.gres[r], cur = r === G.round && G.phase !== 'over';
    var detail = res ? res.pts.map(function (v, i) { return G.pl[i].name + ' ' + v; }).join(', ') : 'Now: ' + G.pl.map(function (q, i) { return q.name + ' ' + PP.goalCount(G, i, gid); }).join(', ');
    return '<div class="gl' + (cur ? ' now' : '') + '"><span>Round ' + (r + 1) + ': ' + esc(PP.GOL[gid].n) + '<br><small>' + (G.goalSide === 'blue' ? '1 each, max 5' : PP.GOALPTS[Math.min(r, 3)].join('/')) + ' pts · ' + esc(detail) + '</small></span></div>';
  }).join('') + '<h3>Your bonus cards</h3>' + p.bonus.map(function (id) { var bc = PP.BON[id], s = PP.bonusScore(p, id); return '<div class="gl"><span><b>' + esc(bc.n) + '</b>: ' + esc(bc.txt) + '<br><small>' + bonusTiers(bc) + ' · now ' + s.n + ' counted = ' + s.pts + ' pts</small></span></div>'; }).join('') +
    '<h3>Score so far</h3>' + G.pl.map(function (q, i) { var s = PP.scoreOf(G, i); return '<div class="gl"><span>' + esc(q.name) + '</span><b>' + s.total + '</b></div>'; }).join('');
  return d;
}
function logBody() { var d = document.createElement('div'); d.className = 'dr'; d.innerHTML = G ? G.log.slice(-60).reverse().map(function (l) { return '<div class="logl">' + esc(l.replace(/^You (\w+?)(es|s)\b/, function (_, v, e) { return 'You ' + (v === 'ha' ? 'have' : /(ss|sh|ch)$/.test(v) || e === 's' ? v : v + 'e'); })) + '</div>'; }).join('') : '<p>No game yet.</p>'; return d; }
function oppBody(s) {
  var d = document.createElement('div'), p = G.pl[s], sc = PP.scoreOf(G, s); d.className = 'dr';
  if (p.auto) { d.innerHTML = '<p>The Rival Flock has ' + p.auto.birds.length + ' face-up birds, ' + p.auto.down.length + ' hidden birds and ' + p.auto.eggs + ' eggs. Goal cubes this round: ' + p.auto.marks + '.' + (p.auto.only != null && PP.autoOnly[p.auto.only].hb ? ' It looks for birds that work with hummingbirds.' : p.auto.only != null ? ' It looks for birds worth ' + PP.autoOnly[p.auto.only].lo + ' to ' + PP.autoOnly[p.auto.only].hi + ' points.' : '') + (p.auto.bonus ? ' Its bonus card: ' + esc(PP.BON[p.auto.bonus].n) + ' (it picks tray birds by it).' : '') + '</p><p>Score so far: <b>' + sc.total + '</b></p>' + (p.auto.show ? soloCardHTML(p.auto.show, 'Its last card') : ''); return d; }
  d.innerHTML = '<p><b>' + sc.total + ' points</b> so far. ' + p.hand.length + ' cards in hand, ' + pl(p.cubes, 'turn') + ' left.</p><p class="opf">' + (foodPieces(p.food) || 'No food') + '</p>' +
    [0, 1, 2].map(function (h) { return '<div class="or" data-h="' + h + '"><b>' + cap1(HABN[h]) + '</b><div>' + (p.board[h].map(function (st, c) { return lodger(st, 'data-a="oppb" data-s="' + s + '" data-h="' + h + '" data-c="' + c + '"'); }).join('') || '<small>no birds yet</small>') + '</div></div>'; }).join('');
  return d;
}
function openOpp(s) { if (!G) return; GX.drawer('oppd', G.pl[s].name + "'s birds", oppBody(s), true); GX.show('oppd'); }
function bootDrawers() {
  GX.drawer('goalsd', 'Goals and bonus cards', goalsBody());
  GX.drawer('logd', 'What happened', logBody());
  var o = GX.onShow;
  GX.onShow = function (id) { if (id === 'goalsd') GX.drawer('goalsd', 'Goals and bonus cards', goalsBody()); if (id === 'logd') GX.drawer('logd', 'What happened', logBody()); if (o) o(id); };
  try {
    GX.settings({ id: 'setd', title: 'Menu',
      menu: function () { return [['Rules', function () { GX.show('rulesd'); }], ['First game', function () { GX.close(); tutStart(); }, true], ['New game', function () { GX.close(); restartGame(); }, true], ['Leave', function () { GX.close(); showTitle(); }]]; },
      game: function (S) {
        var b3 = document.createElement('button'); b3.className = 'btn'; b3.type = 'button'; b3.textContent = 'Story map'; b3.onclick = function () { GX.close(); openStory(); };
        var b5 = document.createElement('button'); b5.className = 'btn'; b5.type = 'button'; b5.textContent = 'Goals and bonus card'; b5.onclick = function () { GX.show('goalsd'); };
        S.appendChild(GX.row('Look', [b5, b3]));
        S.appendChild(GX.row('Ask me about optional powers', GX.onoff(askOpt(), setAsk), 'Off: trades, tucking a card and paying an egg are passed by.')); },
      sound: function (S) { S.appendChild(GX.row('Sound effects', GX.onoff(SND.on, function (v) { SND.on = v; try { localStorage.setItem('pp-snd', v ? '1' : '0'); } catch (e) { } }))); var mb = document.createElement('button'); mb.className = 'btn'; mb.type = 'button'; mb.textContent = (window.PP_MUSIC || []).length ? 'Pick songs' : 'No songs yet'; mb.disabled = !(window.PP_MUSIC || []).length; mb.onclick = function () { try { GXMUS.open(); } catch (e) { } }; S.appendChild(GX.row('Music', [mb], 'Songs play here once the music files are added.')); },
      help: function (S) {
        var c = document.createElement('button'); c.className = 'btn'; c.type = 'button'; c.textContent = 'Boxes and cards'; c.dataset.a = 'boxes';
        S.appendChild(GX.row('Read', [c])); try { if (window.GXH) S.appendChild(GXH.settingsRow()); } catch (e) { } },
      about: { name: 'Perch & Plume', version: '1.0', text: 'Original birds and names. Food, egg and cube icons: game-icons.net by Lorc and Delapouite, CC BY 3.0.' } });
  } catch (e) { }
  try {
    var one = function (k) { var o = {}; o[k] = 1; return o; }, xs = function (w) { return BOXES.reduce(function (a, x) { return a.concat(boxOn(x[0]) ? PP.DATAX[x[0]][w] : []); }, w === 'goals' && boxOn('pair') ? PP.DATAX.x3.pair.goals : []); };
    var cards = function () { return [
      { id: 'birds', title: 'Birds', items: PP.DATA.birds.concat(xs('birds')).map(function (b) { var pw = PP.power(b.id); return { id: b.id, name: b.n, count: 1, text: pw.txt, tags: (b.box ? [boxNames(one(b.box))[0]] : []).concat(b.h.split('').map(function (x) { return HABN['FGW'.indexOf(x)]; }), [(b.nest === 'none' ? 'no' : b.nest === 'star' ? 'any' : b.nest) + ' nest', (pw.col || 'no') + ' power']), meta: b.p + ' points · eggs ' + b.e + ' · ' + (b.ws ? b.ws + ' cm' : 'cannot fly') }; }) },
      { id: 'bonus', title: 'Bonus cards', items: PP.DATA.bonus.concat(xs('bonus')).map(function (bc) { return { id: 'bonus-' + bc.id, name: bc.n, count: 1, text: bc.txt + '. ' + bonusTiers(bc) + '.', tags: ['bonus'] }; }) },
      { id: 'goals', title: 'Round goals', items: PP.DATA.goals.concat(xs('goals')).map(function (g) { return { id: 'goal-' + g.id, name: g.n, count: 1, text: 'Scored at the end of a round: most wins.', tags: ['goal'] }; }) }
    ]; };
    GX.beforeShow(function (id) { if (id === 'gx-refd') GX.refData(cards()); });
    // starts empty: beforeShow above fills it on every opening; drawn here it loaded 700 card pictures before the title
    GX.reference([], { title: 'All cards', label: 'Cards', button: false, picture: function (it, big) { return PP.B[it.id] ? '<div style="position:relative;width:' + (big ? 200 : 52) + 'px;height:' + (big ? 200 : 52) + 'px;border-radius:8px;overflow:hidden" class="bc">' + artHTML('bird-' + it.id) + '</div>' : null; } });
  } catch (e) { }
}
