// The first game on the page: one real game against an easy rival in four visible stages. Start and deal: first-deal.js.
// A stage opens with one card (what is new, my goal) and ends at the next generation with one card (what happened, in numbers).
// Nothing is hidden or locked: what comes later is only quieter, and the first touch says what it is. Every legal move is free all the time.
// UI.fg = the stage (0 = no first game). UI.seen = what was said, and the numbers the stage began with; both are saved with the game.
var FG = {
  N: 4, NAME: ['', 'Raise the planet', 'Cards that pay', 'Tiles on the map', 'Goals and the end'],
  // what is explained later: [stage, words]
  LATER: { goals: [4, 'Goals and prizes: 8 credits can buy 5 points.'], plant: [3, 'Plants: 8 of them make a greenery.'], steel: [2, 'Steel pays for building cards.'], ti: [2, 'Titanium pays for space cards.'], energy: [2, 'Energy runs some cards. The rest turns into heat.'], heat: [2, '8 heat raise the temperature one step.'] }
};
function fgStart() {
  begin({ seed: 2212, players: 2, lv: 'easy' }); RUN++; UI.busy = false; closeWin();
  OHFIRST.deal(OH); UI.fg = 1; UI.seen = {}; UI.last = { first: 1 }; UI.setup = null; LS.set('oh3_first', 1); fgBase(); next();
}
function fgFull() { UI.fgEnd = 0; begin({ players: 2, lv: 'easy' }); }
function fgName(s) { return 'Stage ' + s + ' of ' + FG.N + ': ' + FG.NAME[s]; }
function fgBase() { var P = P0(); UI.seen.b = { gen: OH.G.gen, tr: P.tr, pay: P.tr + P.prod.mc, played: P.played.length, green: OH.greeneries(0), city: OH.cities(0), laid: P.laid || 0 }; }
function fgSea() { return (P0().laid || 0) - UI.seen.b.laid; }   // seas and special tiles I placed in this stage
function fgSteps(n) { return n + ' step' + (n === 1 ? '' : 's'); }
function fgPl(n, w) { return n + ' ' + (n === 1 ? w : w === 'city' ? 'cities' : w === 'greenery' ? 'greeneries' : w + 's'); }
// ---------- the bar, and what is quieter ----------
function fgBar() { return '<span id="gen" class="fgb"><b>Stage ' + UI.fg + ' of ' + FG.N + ':</b><span>' + FG.NAME[UI.fg] + '</span></span>'; }
function fgLook() { document.body.dataset.fg = UI.fg || 0; }
function fgLater(k) { var x = FG.LATER[k]; return !!UI.fg && UI.fg < x[0]; }
// a touch on the table: the three tracks say what they do; a thing of a later stage says once what it is. true = said it
function fgTouch(t) {
  var q = function (s) { return t.closest(s); }, G = OH.G, w, k;
  if (q('#rt')) { info('Heat: ' + G.temp + '° of ' + OH.TEMP_MAX + '°. Each step you raise: +1 rating, +1 point.'); return true; }
  if (q('#ro')) { info('Air: ' + G.oxy + ' of ' + OH.OXY_MAX + ' %. A greenery adds 1: +1 rating, +1 point.'); return true; }
  if (w = q('.well')) k = w.dataset.res; else if (q('#sg, #goals')) k = 'goals';
  if (!k || !FG.LATER[k] || !fgLater(k) || k === 'plant' && canGreen() || k === 'heat' && canHeat()) return false;
  if (k === 'goals') { if (UI.seen.tg) return false; UI.seen.tg = 1; }   // the second touch opens them
  info(FG.LATER[k][1] + ' Stage ' + FG.LATER[k][0] + ' explains it.'); return true;
}
// ---------- my goal in this stage ----------
function fgGoal() {
  var b = UI.seen.b, P = P0(), a, r, s = UI.fg;
  if (s === 1) return P.tr > b.tr ? 'Done: ' + fgSteps(P.tr - b.tr) + ' raised.' : 'Goal: raise the planet one step.';
  if (s === 2) return P.tr + P.prod.mc > b.pay || P.played.length > b.played ? 'Done: harvest pays ' + (P.tr + P.prod.mc) + '.' : 'Goal: play a card.';
  if (s === 3) { a = OH.greeneries(0) - b.green + OH.cities(0) - b.city + fgSea(); return a ? 'Done: ' + fgPl(a, 'tile') + ' placed.' : 'Goal: place a tile.'; }
  a = OH.score(0).total; r = OH.score(1).total; return (OHAI.left(OH.G) ? fgSteps(OHAI.left(OH.G)) + ' left' : 'Last round') + ': ' + a + ' to ' + r + '.';
}
// ---------- the one line ----------
function fgPlay(id) { return P0().hand.indexOf(id) >= 0 && OH.playable(0, id); }
function fgDue() {   // {t: the words, el: the thing itself, idea: a project}. A rule is pointed at once, the first time it matters
  var G = OH.G, P = P0(), S = UI.seen, s = UI.fg, W = L.wide, can = P.hand.filter(function (id) { return OH.playable(0, id); }), std = function (k) { return W ? '[data-std="' + k + '"]' : '#sp'; }, card = function (id) { return '#hand [data-card="' + id + '"]'; }, nm = function (id) { return esc(C[id].name); }, pass = '#lb [data-do="pass"]';
  var poor = !can.length && !['asteroid', 'aquifer', 'greenery'].some(function (k) { return OH.stdOk(0, k); });
  if (s === 1 && G.gen === 1) {
    if (fgPlay('p028')) return { t: 'Tap ' + nm('p028') + ': it warms the planet one step.', el: card('p028') };
    if (P.played.indexOf('p028') >= 0 && fgPlay('p095')) return { t: '+1 point. ' + nm('p095') + ' pays credits: tap it.', el: card('p095') };
    if (!S.proj && !poor) return { k: 'proj', t: 'Your choice now. Projects also raise the planet.', el: '#sp', wide: '#proj' };
    if (poor && !G.acts) return { t: 'Nothing left to pay for. Pass: the harvest comes.', el: pass };
  }
  if (s === 2) {
    var up = can.filter(function (id) { return C[id].play.some(function (o) { return o.op === 'prod' && o.n > 0; }); }).sort(function (a, b) { return C[b].cost - C[a].cost; })[0];
    if (up && P.played.length === S.b.played) return { t: 'Tap ' + nm(up) + ': its brown box pays every harvest.', el: card(up) };
    if (canHeat()) return { t: 'You have 8 heat: tap it for one step.', el: '.well.heat' };
  }
  if (s === 3) {
    if (canGreen() && !S.green) return { t: OH.greenCost(0) + ' plants make a greenery. Tap them.', el: '.well.plant' };
    var tile = can.filter(function (id) { return C[id].play.some(function (o) { return o.op === 'ocean' || o.op === 'tile'; }); })[0], none = OH.greeneries(0) + OH.cities(0) === S.b.green + S.b.city && !fgSea();
    if (none && tile) return { t: 'Tap ' + nm(tile) + ': it puts a tile on the map.', el: card(tile) };
    if (none && OH.stdOk(0, 'greenery')) return { t: 'Projects sell a greenery: air, and points.', el: std('greenery'), idea: 'std:greenery' };
  }
  if (s === 4) {
    var m = OH.MAP.MILESTONES.filter(function (x) { return OH.mileOk(0, x.k); })[0], g = W ? '#goals' : '#sg';
    if (m) return { t: 'You can claim ' + m.name + ': 8 credits, 5 points.', el: W ? '[data-mile="' + m.k + '"]' : g };
    if (!S.goals && OH.cash(0) >= 8) return { k: 'goals', t: 'Look at the goals and prizes: 5 points each.', el: g };
    if (canGreen()) return { t: OH.greenCost(0) + ' plants make a greenery. Tap them.', el: '.well.plant' };
    if (!OHAI.left(G) && !S.last) return { k: 'last', t: 'The planet is finished: this is the last generation.' };
  }
  return null;
}
function fgLine() {
  var d = fgDue(); if (!d) return null; if (d.k) UI.seen[d.k] = 1; if (d.idea && !L.wide) UI.idea = d.idea;
  var el = L.wide && d.wide || d.el; if (el) setTimeout(function () { if (!myTurn() || UI.win) return; ringOn(el); var e = document.querySelector(el); if (e && !L.wide && e.closest('#hand')) e.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }, 0); return d.t;
}
function fgFit() { var s = $('lt').querySelector('small'); if (s && $('lt').offsetHeight > $('line').clientHeight) s.remove(); }   // the rule comes first, the goal line only where there is room
function fgPlace(t) {   // while I choose a space
  if (UI.sel) return; var x = { ocean: 'Place the ocean. Tiles beside it bring 2 credits.', greenery: OH.G.oxy < OH.OXY_MAX ? 'Place the greenery: 1 point, and 1 more for air.' : 'Place the greenery: 1 point.', city: 'Place the city: 1 point for each greenery beside it.', special: 'Place it on a lit space. Signs there are yours.' }[t];
  if (x) setLine(x, UI.undo.length ? [['undo', 'Undo', '']] : [], 'Signs on a space are yours when you cover it.'); fgFit();
}
function fgDid(ev) { ev.forEach(function (e) { if (e.k === 'tile' && e.t !== 'greenery' && e.t !== 'city') P0().laid = (P0().laid || 0) + 1; }); }   // kept on the player, so Undo takes it back too
function fgIdle() {   // about 10 seconds without a move: one idea, it does not block and leaves with the next move
  idleT = setTimeout(function () { if (!UI.fg || !myTurn() || UI.win || document.querySelector('#hand .ring, .well.ring, .sign.ring, #proj .ring, #lb .ring')) return; hint(); }, TEST ? 1e8 : 10000);
}
function fgBuyTip() {   // over the four new cards
  return UI.fg === 2 ? 'Keep what you can pay for soon. Brown boxes pay at every harvest. ' : UI.fg === 3 ? 'Look for tiles: seas, greeneries, cities. ' : UI.fg === 4 ? 'The end is near: points now beat production. ' : '';
}
// ---------- the two cards of a stage ----------
function fgCard() {   // true = a card is open. Asked every time the table waits for me
  var S = UI.seen, G = OH.G; if (!UI.fg || G.pending || G.phase === 'final') return false;
  if (UI.fg < FG.N && G.gen > S.b.gen) { fgEndCard(); return true; } if (!S['o' + UI.fg]) { fgOpenCard(); return true; } return false;
}
function fgTracks() {
  var G = OH.G, r = function (i, n, a, b) { return '<div>' + A.gl(i) + '<b>' + n + '</b><span>' + a + '</span><small>needs ' + b + '</small></div>'; };
  return '<div class="fgt">' + r('temp', 'Heat', G.temp + '°', OH.TEMP_MAX + '°') + r('oxy', 'Air', G.oxy + ' %', OH.OXY_MAX + ' %') + r('ocean', 'Seas', G.oceans, OH.OCEAN_MAX) + '</div>';
}
function fgFaces(l) { return '<div class="fgf">' + l.map(function (id) { return '<div><span class="big">' + A.face(C[id], { flat: 1, cost: OH.cardCost(0, id) }) + '</span><p>' + say(C[id]) + '</p></div>'; }).join('') + '</div>'; }
function fgNews(s) {
  var P = P0(), G = OH.G, li = function (l) { return '<ul>' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
  if (s === 1) return '<p>Make this planet live. Most points win.</p>' + fgTracks() + li(['Each step you raise: <b>+1 rating</b>. That is 1 point, and 1 credit at every harvest.', 'On your turn do 1 or 2 things. Then the rival moves.', 'Pass when you are done. Then the harvest pays you.']) + '<p>Your company, ' + esc(OH.card(P.corp).name) + ', has ' + P.mc + ' credits and two cards. Crews before you did half the work.</p>';
  if (s === 2) return li(['Every generation brings <b>four new cards</b>. Keeping one costs ' + OH.buyPrice(0) + ' credits.', 'The number in the corner is the price to play it.', 'A <b>brown box</b> is production: it pays at every harvest. Early is best.', 'Steel pays for building cards, titanium for space cards.']);
  if (s === 3) return li(['<b>Sea:</b> 1 step. Tiles placed beside it bring 2 credits.', '<b>Greenery:</b> 1 point, and 1 step of air. ' + OH.greenCost(0) + ' plants or ' + OH.stdCost(0, 'greenery') + ' credits make one.', '<b>City:</b> at the end 1 point for each greenery beside it.', 'What is drawn on a space is yours when you cover it.']);
  return li(['<b>Goals:</b> be first to reach one and pay 8 credits: 5 points.', '<b>Prizes:</b> its leader at the end gets 5 points. Opening one costs 8 credits, the next 14, then 20.', 'The game ends after the generation in which <b>heat, air and seas</b> are all full.']) + fgTracks();
}
var FGGOAL = ['', 'raise the planet one step, then pass.', 'keep a card and play it.', 'put a tile on the map.', 'have more points than your rival at the end.'];
function fgOpenCard() {
  var s = UI.fg; render(); setLine(fgName(s), []);
  openWin(fgName(s), '<div class="fgc">' + fgNews(s) + '<p class="fgg"><b>Your goal:</b> ' + FGGOAL[s] + '</p></div>', (s < FG.N ? '<button class="btn" data-do="know">I know this</button>' : '') + '<span class="sp"></span><button class="btn go" data-do="stage">Start</button>', { stay: true, k: 'stage', w: 620 });
}
function fgResult(s) {   // what happened, with my numbers
  var b = UI.seen.b, P = P0(), G = OH.G, up = P.tr - b.tr, pay = P.tr + P.prod.mc, o = [], x = OH.score(0), g = OH.greeneries(0) - b.green, c = OH.cities(0) - b.city, sea = fgSea();
  if (s === 1) o.push(up ? 'You raised the planet ' + fgSteps(up) + ': <b>+' + up + ' rating, +' + up + ' point' + (up === 1 ? '' : 's') + '</b>.' : 'You raised nothing yet. Each step is a point.', 'The harvest paid you <b>' + pay + ' credits</b>: ' + P.tr + ' for rating, ' + P.prod.mc + ' from your cards.');
  if (s === 2) o.push('You played ' + fgPl(P.played.length - b.played, 'card') + '.', pay > b.pay ? 'Your harvest grew from ' + b.pay + ' to <b>' + pay + ' credits</b>.' : 'Your harvest pays ' + pay + ' credits, as before.', P.prod.plant ? 'It also brings you ' + fgPl(P.prod.plant, 'plant') + '. You have ' + P.plant + '.' : '');
  if (s === 3) o.push(g + c + sea ? 'You placed ' + [g && fgPl(g, 'greenery'), c && fgPl(c, 'city'), sea && fgPl(sea, 'sea or special tile')].filter(Boolean).join(', ') + '.' : 'You placed no tile yet. Greeneries give points twice.', 'Every sea and every step of air also raised your rating: +' + up + '.');
  var r = OH.score(1).total; o.push((x.total > r ? 'You lead ' + x.total + ' to ' + r : x.total < r ? 'The rival leads ' + r + ' to ' + x.total : 'You are level at ' + r) + '. Your points: ' + [['tr', 'rating'], ['green', 'greeneries'], ['city', 'cities'], ['cards', 'cards'], ['mile', 'goals'], ['award', 'prizes']].filter(function (k) { return x[k[0]]; }).map(function (k) { return k[1] + ' ' + x[k[0]]; }).join(', ') + '.', 'The planet needs ' + fgSteps(OHAI.left(G)) + ' more.');
  return o.filter(Boolean);
}
function fgEndCard() {
  var s = UI.fg; render(); setLine('Stage ' + s + ' of ' + FG.N + ' is done.', []);
  openWin('Stage ' + s + ' of ' + FG.N + ' done', '<div class="fgc"><ul>' + fgResult(s).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="fgg"><b>Next:</b> stage ' + (s + 1) + ', ' + FG.NAME[s + 1].toLowerCase() + '.</p></div>', '<span class="sp"></span><button class="btn go" data-do="stage">Go on</button>', { stay: true, k: 'stage', w: 560 });
}
function fgTo(s) { UI.fg = s; fgBase(); }
function fgNext() {   // the button of either card
  if (UI.fg < FG.N && OH.G.gen > UI.seen.b.gen) fgTo(UI.fg + 1); else UI.seen['o' + UI.fg] = 1; UI.buy = null; render(); save(); mine();
}
function fgSkip() { UI.seen['o' + UI.fg] = 1; fgTo(UI.fg + 1); render(); save(); mine(); }
// ---------- start ----------
GXV.watch(layout); if (!/[?&]scn=/.test(location.search)) title(); UI.ready = true;
