// ui3: title, starting games, learn mode tips, result, menu (rules, card reference, log, settings, credits), save, boot.
var LS = { get: function (k) { try { return localStorage.getItem('vt_' + k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem('vt_' + k, v); } catch (e) { } } };
function save() { if (!G || GXS.on) return; if (G.first) { FG.save(); return; } LS.set('save', JSON.stringify({ G: G, mode: UI.mode, lvl: UI.lvl, learn: UI.learn })); }
function startGame(mode, o) {
  o = o || {};
  var lvl = o.lvl || UI.lvl; UI.mode = mode; if (!o.learn && o.seed == null) UI.lvl = lvl;   // a lesson's easy rival is not your level
  UI.learn = !!o.learn; UI.hints = o.learn ? true : UI.hints;
  var opt = {}; if (!o.learn && o.seed == null) for (var ok in UI.opt) if (UI.opt[ok]) opt[ok] = true;   // lessons and tests always play the plain base game
  if (!o.learn && o.seed == null) { delete opt.lvl; delete opt.camp; delete opt.third; delete opt.lone; Object.assign(opt, loneOpt(o.np)); if (opt.lone) { delete opt.team; delete opt.venus; } }
  if (o.opt) opt = o.opt;
  var np = opt.lone ? (opt.lone === 'solo' ? 1 : 2) : opt.team ? (o.np === 6 ? 6 : 4) : Math.max(2, Math.min(5, o.np || 2)), names = (mode === 'hot' && np > 1 ? ['Red', 'Green', 'Blue', 'Yellow', 'Black', 'Violet'] : np === 2 && !opt.lone ? ['You', 'Rival'] : ['You', 'Livia', 'Marco', 'Selva', 'Titus', 'Nerea']).slice(0, np);
  G = o.G || VT.newGame(Object.assign(opt, { np: np, map: o.map, seed: o.seed, names: names, ai: names.map(function (n, i) { return mode === 'hot' || !i ? null : lvl; }), first: o.first != null ? o.first : !o.learn && o.seed == null ? Math.floor(Math.random() * np) : 0 }));
  UI.sel = null; UI.selCol = null; UI.selProv = null; UI.busy = false; UI.skipR = false; UI._tapw = false; UI.cap = ''; UI._aiCard = null; UI._warn = ''; UI._warned = null; UI._ended = null; UI.lessonDone = false; _wait = null; $('#banner').classList.remove('on'); hideNote(); UI.tipsSeen = {}; UI.undo = []; UI.lastRecap = null; UI.recaps = [];
  $('#start').hidden = true; $('#result').hidden = true; $('#drawer').hidden = true; closeSheet();
  buildMap(); setView({ x: 0, y: 0, w: VTART.W }); homeView(); render(); save();
  if (UI.learn) { tip('Goal: most points at the end', '#race'); setTimeout(function () { if (G && G.turn < 3) banner('Tap a score to see the points', '#race'); }, 5200); }
  if (!isHuman(VT.sideToAct(G))) setTimeout(runAI, UI.fast ? 30 : 900);
}
// learn mode: one short line the first time each action comes up (8 words max)
var TIPS = { 'arch-move': 'Steps = your carts and ships on the map', 'arch-build': 'Build next to your carts and ships', pref: 'Every house in the region makes one good', merc: 'Sell spare goods, buy what you need', buy: 'Each card adds points at the end', colo: 'More carts and ships, more steps', trib: 'Your played cards come back to hand', dipl: 'Use a rival’s last card as yours', forum: 'More cards taken back open more tiles' };
function tip(t, a) { if (!UI.learn) return; banner(t, a || '#acts .btn'); }
var _rp = renderPrompt;
renderPrompt = function () { _rp(); if (UI.lessonDone) { say('Lesson done. Ready for a real game?'); acts([{ t: 'Play a real game', glow: true, f: realGame }]); return; } firstNote(); if (UI.learn && G && G.pend && isHuman(VT.sideToAct(G)) && !UI.busy && TIPS[G.pend.h] && !UI.tipsSeen[G.pend.h]) { UI.tipsSeen[G.pend.h] = 1; UI.tipFor = { h: G.pend.h, t: TIPS[G.pend.h] }; setTimeout(function () { if (typeof placeFinger === 'function') placeFinger(); }, 40); } };

// 2: after a lesson the table offers the way out
function realGame() { if (window.GXST) GXST.close(); UI.lessonDone = false; UI.fast = false; startGame('vs', { lvl: UI.lvl, np: UI.np, map: drawMap() }); }

// ---------- title ----------
function showTitle() {
  var s = $('#start'), sv = LS.get('save'), has = false;
  try { var o = JSON.parse(sv); has = o && o.G && o.G.phase === 'play'; } catch (e) { }
  var map = mapNow(), ways = waysNow(), nx = optsOn().filter(function (o) { return o.box || o.alt; }).length, art = mosaic(map), left = D.STACKS({ np: UI.np, venus: UI.opt.venus && !UI.opt.team, team: UI.opt.team, lone: soloNow() || UI.opt.third ? { mode: UI.opt.third ? 'third' : UI.np === 1 ? 'solo' : 'coop', fst: 0 } : null }).reduce(function (a, d) { return a + d.length; }, 0);
  s.innerHTML = '<div class="panel"><div class="title-art" style="background-image:url(' + (art || '') + ')"><h1>Via Tessera</h1></div><h2 class="tname">Via Tessera</h2>' +
    '<p>Most points wins. Build houses and buy cards to score.</p><div class="tgrid">' +
    '<button type="button" class="btn' + (has || FG.done() ? ' alt' : '') + '" id="tlearn">' + FG.titleText() + '</button>' +
    (has ? '<button type="button" class="btn" id="tcont">Continue game</button>' : '') +
    '<button type="button" class="btn alt" id="tvs">' + (soloNow() ? UI.np === 1 ? 'Play against Nemo' : 'You and a partner' : 'Play vs computer') + '<small>' + (nx ? 'with extras' : 'base box only') + '</small></button>' +
    '<div class="seg pick" role="group" aria-label="Players">' + seatChoices().map(function (n) { return '<button type="button" data-np="' + n + '" aria-pressed="' + (n === UI.np) + '">' + n + '</button>'; }).join('') + '<span>' + (UI.np === 1 ? 'player' : 'players') + '</span></div>' +
    (ways.length > 1 ? '<div class="seg ways" role="group" aria-label="Way to play">' + ways.map(function (w) { return '<button type="button" data-way="' + w + '" aria-pressed="' + (w === UI.way) + '">' + WAYS[w].n + '</button>'; }).join('') + '</div>' : '') +
    '<p class="small tinfo">' + (UI.map === 'any' ? 'A surprise map' : D.mapName(map) + ', ' + D.MAPS[map].PROVS.length + ' regions') + '. ' + left + ' market cards. ' + boxLine() + ' ' + loneLine() + '</p>' +
    '<button type="button" class="btn alt" id="tbox">Maps and options</button>' +
    '<button type="button" class="btn alt" data-bx-open>Boxes and cards</button>' +
    '<button type="button" class="btn alt" id="tlvl" aria-label="Rival level">Level: ' + UI.lvl[0].toUpperCase() + UI.lvl.slice(1) + ' \u25B8</button>' +
    (UI.np < 2 ? '' : '<button type="button" class="btn alt" id="thot">' + ['Two', 'Three', 'Four', 'Five', 'Six'][UI.np - 2] + ' players, one device</button>') +
    '<button type="button" class="btn alt" id="trules">How to play</button></div></div>';
  s.hidden = false;
  s.querySelectorAll('[data-np]').forEach(function (b) { b.onclick = function () { UI.np = +b.getAttribute('data-np'); setWay(UI.way); saveOpts(); showTitle(); }; });
  s.querySelectorAll('[data-way]').forEach(function (b) { b.onclick = function () { setWay(b.getAttribute('data-way')); saveOpts(); showTitle(); }; });
  $('#tbox').onclick = showBoxes;
  $('#tlvl').onclick = function () { var L = ['easy', 'normal', 'hard']; UI.lvl = L[(L.indexOf(UI.lvl) + 1) % 3]; LS.set('lvl', UI.lvl); showTitle(); };
  var c = $('#tcont'); if (c) c.onclick = function () { var o = JSON.parse(LS.get('save')); G = o.G; VT.useMap(G.map); UI.recaps = []; UI.mode = o.mode; UI.lvl = o.lvl; UI.learn = o.learn; UI.tipsSeen = {}; s.hidden = true; buildMap(); setView({ x: 0, y: 0, w: VTART.W }); homeView(); render(); if (!isHuman(VT.sideToAct(G))) setTimeout(runAI, 600); };
  $('#tlearn').onclick = FG.go;
  $('#tvs').onclick = function () { UI.fast = false; startGame('vs', { lvl: UI.lvl, np: UI.np, map: drawMap() }); };
  if ($('#thot')) $('#thot').onclick = function () { UI.fast = false; startGame('hot', { np: UI.np, map: drawMap() }); };
  $('#trules').onclick = function () { showRules(); };
}

// ---------- result ----------
// cards x value; the Owl's makers are worth different amounts, so equal ones are grouped
function timesTxt(b) {
  if (!b.vals) return b.n + '×' + b.each;
  return b.vals.filter(function (v, i) { return b.vals.indexOf(v) === i; }).map(function (v) { return b.vals.filter(function (x) { return x === v; }).length + '×' + v; }).join(' + ');
}
function showResult() {
  if (!G) return;
  var sc = G.pl.map(function (p, i) { return VT.score(G, i); }), w = VT.winner(G), r = $('#result');
  var rows = gods().map(function (gd) { return '<tr><td><span class="gi">' + icon(gd.icon) + gd.n + '</span>' + FG.why(gd.id) + '</td>' + sc.map(function (s) { var b = s.by[gd.id]; return '<td>' + (b.n ? b.pts + ' <span class="small">(' + timesTxt(b) + ')</span>' : '–') + '</td>'; }).join('') + '</tr>'; }).join('');
  rows += '<tr><td><span class="gi">' + icon('laurel') + 'Laurel</span>' + FG.why('laurel') + '</td>' + sc.map(function (s) { return '<td>' + (s.by.laurel ? s.by.laurel.pts : '–') + '</td>'; }).join('') + '</tr>';
  if (sc.some(function (s) { return s.by.bid; })) rows += '<tr><td><span class="gi">' + icon('scroll') + 'Bid for a tile</span></td>' + sc.map(function (s) { return '<td>' + (s.by.bid ? s.by.bid.pts : '–') + '</td>'; }).join('') + '</tr>';
  if (D.M.SQ) rows += '<tr><td><span class="gi">' + icon('laurel') + 'Incense and gold</span></td>' + sc.map(function (s) { return '<td>' + (s.by.square ? s.by.square.pts : '–') + '</td>'; }).join('') + '</tr>';
  if (G.forum && !G.forum.closed) rows += '<tr><td><span class="gi">' + icon('laurel') + 'Triumph tile</span></td>' + sc.map(function (s) { return '<td>' + (s.by.triumph ? s.by.triumph.pts : '–') + '</td>'; }).join('') + '</tr>';
  if (D.M.TRACK) rows += '<tr><td><span class="gi">' + icon('ship') + 'Ship track</span></td>' + sc.map(function (s) { return '<td>' + (s.by.byz ? s.by.byz.pts : '–') + '</td>'; }).join('') + '</tr>';
  rows += loneRows(sc);
  rows += '<tr class="tot"><td>Total</td>' + sc.map(function (s) { return '<td>' + s.total + '</td>'; }).join('') + '</tr>';
  var le = loneEnd(w);
  if (teamed() && !lone()) rows += '<tr class="tot"><td>Team</td>' + G.pl.map(function (p, i) { return '<td>' + teamTotal(i) + '</td>'; }).join('') + '</tr>';
  var youWin = le && le.h ? w < G.np : UI.mode !== 'hot' && (w === 0 || mateOf(w) === 0);
  r.innerHTML = '<div class="panel"><h2>' + (le && le.h ? le.h : winnerLine(w) ? esc(winnerLine(w)) : UI.mode === 'hot' ? esc(G.pl[w].name) + ' wins!' : youWin ? 'You win!' : G.np > 2 ? esc(G.pl[w].name) + ' wins' : 'The rival wins') + '</h2>' +
    '<table class="sc-table"><thead><tr><th>Patron</th>' + G.pl.map(function (p) { return '<th>' + esc(p.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
    (G.why && G.ender >= 0 ? '<p>' + esc(G.pl[G.ender].name + ' ' + G.why) + ', so the game ended.</p>' : '') +
    '<p class="small">' + (le && le.p ? le.p : sc.filter(function (s) { return s.total === sc[w].total; }).length > 1 ? 'Tie: the ' + (G.mk ? 'Fish Master' : 'Grand Governor') + ' tile decides.' : 'Each patron scores once per card showing it.') + '</p>' +
    '<button type="button" class="btn" id="ragain">Play again</button><button type="button" class="btn alt" id="rmap">See the map</button><button type="button" class="btn alt" id="rhome">Title</button></div>';
  r.classList.remove('firstres'); if (G.first) FG.result(r);
  r.hidden = false; sfx(youWin ? 'win' : 'card');
  $('#ragain').onclick = function () { startGame(UI.mode, { lvl: UI.lvl, np: G.np, map: UI.map === 'any' ? drawMap() : G.map }); };
  $('#rmap').onclick = function () { r.hidden = true; };
  $('#rhome').onclick = function () { r.hidden = true; showTitle(); };
  if (!G.first) LS.set('save', '');
}

// ---------- menu and drawers ----------
function drawer(title, html) {
  var d = $('#drawer');
  d.innerHTML = '<div class="panel"><div class="sh-head"><h2>' + esc(title) + '</h2><button type="button" class="x" data-x aria-label="Close">×</button></div>' + html + '</div>';
  d.hidden = false; hideNote();
  d.querySelector('[data-x]').onclick = function () { d.hidden = true; };
  d.onclick = function (e) { if (e.target === d) d.hidden = true; };
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('#drawer').hidden) $('#drawer').hidden = true; else if (UI.sheet && $('#sheet [data-x]')) closeSheet(); } });
function showMenu(set) {   // two pages: the short menu, and behind it the switches
  if (set !== true) {
    drawer('Menu', '');
    $('#drawer .panel').appendChild(GXM.menuList([['How to play', showRules], ['Practise one rule', function () { $('#drawer').hidden = true; GXST.picker(); }], ['What happened', showLog], ['Score so far', showScoreNow], ['New game', function () { $('#drawer').hidden = true; showTitle(); }]], function () { showMenu(true); }, function () { $('#drawer').hidden = true; }));
    return;
  }
  drawer('Settings', '<button type="button" class="btn alt" id="mback">Back to the menu</button><div class="seg"><button type="button" id="mh" aria-pressed="' + UI.hints + '">Hints ' + (UI.hints ? 'on' : 'off') + '</button><button type="button" id="ms" aria-pressed="' + !UI.mute + '">Sound ' + (UI.mute ? 'off' : 'on') + '</button></div>' +
    '<button type="button" class="btn alt" id="mspd">Speed: ' + (UI.speed === 'run' ? 'Run on' : 'Wait for tap') + '</button><button type="button" class="btn alt" id="mcards">Every card</button><button type="button" class="btn alt" data-bx-open>Boxes and cards</button><button type="button" class="btn alt" id="mcred">Credits</button>');
  $('#mh').onclick = function () { UI.hints = !UI.hints; UI.learn = UI.hints && UI.learn; LS.set('hints', UI.hints ? '1' : '0'); render(); showMenu(true); };
  $('#ms').onclick = function () { UI.mute = !UI.mute; LS.set('mute', UI.mute ? '1' : '0'); showMenu(true); };
  $('#mspd').onclick = function () { UI.speed = UI.speed === 'run' ? 'tap' : 'run'; LS.set('speed', UI.speed); if (UI.speed === 'run' && UI._tapw) { UI._tapw = false; hurry(); } showMenu(true); };
  $('#mback').onclick = showMenu; $('#mcards').onclick = showCards; $('#mcred').onclick = showCredits;
}
function showScoreNow() { if (G) drawer('Points so far', scoreTable()); }
// Goals: every source of points for everybody, with the price of the next step (sources() is in points.js)
function scoreTable() {
  var me0 = seatOf(), all = G.pl.map(function (p, i) { return sources(i); });
  return '<p class="lead">Every card you own scores for the patron on it. Value × your cards = points.</p><table class="sc-table srcs"><thead><tr><th>Patron</th>' + headHTML() + '</tr></thead>' +
    all[me0].map(function (o, k) {
      return '<tbody><tr><td><span class="gi">' + icon(o.icon) + '<b>' + o.n + '</b></span></td>' + all.map(function (a) { var x = a[k]; return '<td><b>' + x.pts + '</b>' + (x.cards ? '<br><span class="small">' + (x.val != null ? x.cards + '×' + x.val : word(x.cards, 'card', 'cards')) + '</span>' : '') + '</td>'; }).join('') + '</tr>' +
        '<tr class="nx"><td colspan="' + (seats() + 1) + '">' + (teamed() && gods()[k].id === 'rose' ? D.ROSE_TEAM : gods()[k].rule) + '.<br>' + (addTxt(o) ? '<b>Next: ' + o.step + ' ' + addTxt(o) + '.</b> ' : o.step === 'Complete' ? '<b>Complete.</b> ' : '') + esc(o.cost) + '.' + (o.card != null ? ' One more ' + o.n + ' card: <b>+' + o.card + '</b>.' : '') + '</td></tr></tbody>';
    }).join('') +
    '<tbody><tr class="tot"><td>Total</td>' + G.pl.map(function (p, i) { return '<td>' + VT.score(G, i).total + '</td>'; }).join('') + '</tr></tbody></table>' +
    '<p class="small">The game ends with the last market card or a 15th house. Whoever does it gets 7 points more.' + (UI.recaps && UI.recaps.some(Boolean) ? '<br>' + UI.recaps.filter(Boolean).map(esc).join('<br>') : '') + '</p>';
}
function showPlayer(i) {
  if (G.pl[i].bot) { nemoPage(); return; }
  var p = G.pl[i], goods = VT.goodsOf(p).map(function (g) { return '<span class="pg">' + gIcon(g) + ' ' + p.goods[g] + '</span>'; }).join(''), top = p.disc[p.disc.length - 1];
  var facts = '<div class="pfacts"><span><b>' + VT.score(G, i).total + '</b> points now</span><span><b>' + p.coins + '</b> coins</span><span><b>' + p.houses.length + '/15</b> houses</span><span><b>' + VT.onBoard(p) + '</b> carts and ships on the map</span><span><b>' + p.hand.length + '</b> cards in hand</span></div><div class="pgoods">' + goods + '</div>';
  var pile = p.disc.length ? '<h3 class="ph">Played pile (top card is public)</h3><div class="mrow">' + p.disc.slice().reverse().map(function (id) { return cardHTML(id, '', 'tabindex="-1" disabled'); }).join('') + '</div>' : '<p class="small">Nothing played yet.</p>';
  drawer(p.name, facts + ownTilesHTML(p) + pile + '<h3 class="ph">Points by patron</h3>' + scoreTable());
}
function showLog() { drawer('What happened', '<div class="rules">' + (G ? G.log.slice(-30).reverse().map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') : '') + '</div>'); }
function showRules() { $('#drawer').hidden = true; hideNote(); GXR.open(); }   // the book: rules.js
function actRule(k) {
  return { arch: 'move your carts and ships as many steps as you have on the map, then build houses.',
    pref: 'pick a region with its good showing: every house there makes 1 good, you also get its bonus good, then flip it. Or collect the coins on all flipped markers and flip them back.',
    merc: 'take 3 coins (5 on bought Traders), then buy and sell up to 2 kinds of goods at the prices shown in the trade window.',
    sen: 'buy up to 2 cards from the market.', cons: 'buy 1 card, paying only its printed goods.',
    dipl: 'do the action of the card on top of a rival’s played pile.',
    colo: 'put new carts or ships in Caput or a city with your house (1 grain + 1 tool each), or take 5 coins + 1 per cart and ship on the map.',
    trib: 'take all played cards back, plus 1 coin per card over 3. Then you may buy one cart or ship for Caput.',
    spec: 'each of your houses in cities of its good makes 1 of that good.' }[k];
}
function showCards() {
  var seen = {}, h = '<p class="small">7 starting cards each (two are Governors), plus the market: decks I and II for 2 players (15 cards), III from 3 players (21), IV from 4 (26), V with 5 (30).</p>';
  var list = D.START_HAND.map(function (id) { return [id, 'Start, every player']; });
  D.DECK_STACKS(5).forEach(function (st, n) { st.forEach(function (id) { list.push([id, 'Market ' + ['I', 'II', 'III (3+ players)', 'IV (4+ players)', 'V (5 players)'][n]]); }); });
  list.push([D.SCHOLAR, 'Partners box: start, every player']);
  D.STACKS({ np: 5, venus: true }).forEach(function (st) { st.forEach(function (id) { if (D.CARDS[id].acts) list.push([id, 'Partners box: market ' + ['I', 'II', 'III', 'IV'][D.CARDS[id].deck - 1]]); }); });
  [[D.DUO, 'start, every player'], [D.COURIER, 'start, every player'], [D.STACKS({ np: 5, team: true })[1].filter(function (id) { return D.CARDS[id].act === 'procon'; })[0], 'market II to V, for the Censors']].forEach(function (x) { list.push([x[0], 'Teams: ' + x[1]]); });
  list.forEach(function (x) { var c = D.CARDS[x[0]]; var cost = Object.keys(c.cost).map(function (g) { return c.cost[g] + ' ' + gn(g, c.cost[g]); }).join(' + ') || 'none';
    h += '<div class="ref">' + cardHTML(x[0], '', 'tabindex="-1" disabled') + '<div class="t"><b>' + esc(c.n) + ' · ' + godName(c.god) + '</b>' + esc(cardWhat(c)) + '<br><span class="small">' + x[1] + ' · cost: ' + cost + '</span></div></div>'; });
  drawer('Every card', h);
}
function showCredits() {
  drawer('Credits', '<div class="rules"><p>Icons by Delapouite, Lorc and Sbed from game-icons.net, CC BY 3.0 (creativecommons.org/licenses/by/3.0).</p><p>Map mosaic, cards and sounds are code art made for this game.</p><p>Fonts: Cinzel and Alegreya Sans, SIL Open Font License.</p></div>');
}

// ---------- boot ----------
function boot() {
  installIcons();
  UI.hints = LS.get('hints') !== '0'; UI.mute = LS.get('mute') === '1'; UI.speed = LS.get('speed') === 'run' ? 'run' : 'tap'; loadOpts(); UI.lvl = LS.get('lvl') || 'normal'; 
  wireCamera();
  $('#hand').addEventListener('click', onHandTap);
  $('#menub').onclick = showMenu; $('#lesb').onclick = function () { GXST.picker(); }; $('#helpb').onclick = showRules; $('#plb').onclick = showScoreNow; $('#undob').onclick = doUndo;
  $('#mktb').onclick = function () { if (G) openMarket(!!(G.pend && G.pend.h === 'buy' && isHuman(VT.sideToAct(G)))); };
  document.addEventListener('click', function (e) { var st = e.target.closest('[data-pl]'); if (st && G) showPlayer(+st.getAttribute('data-pl')); });
  document.addEventListener('click', function (e) { if (e.target.closest('#pileb') && G) { var pp = G.pl[UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0]; drawer('Played cards', '<p class="small">They come back with the Herald.</p><div class="mrow">' + pp.disc.slice().reverse().map(function (id) { return cardHTML(id, '', 'tabindex="-1" disabled'); }).join('') + '</div>'); } });
  document.addEventListener('click', function (e) { if (e.target.closest('#storeb') && G) { var p = G.pl[UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0]; var tp = e.target.closest('[data-tip]'); banner(tp ? tp.getAttribute('data-tip') : VT.used(p) + ' of 12 spaces used', tp || '#store'); } });
  var rl = function () { if (G) fanHand(); homeView(); placeFinger(); };
  window.addEventListener('resize', function () { clearTimeout(UI._rz); UI._rz = setTimeout(rl, 120); });
  window.addEventListener('orientationchange', function () { setTimeout(rl, 250); });
  try { buildMap(); setView({ x: 0, y: 0, w: VTART.W }); homeView(); } catch (e) { }   // the mosaic backs every menu, even before a game starts
  if (GXS.on && !/[?&]scn=menu\b/.test(location.search)) return;   // a ?scn= test builds its own state (the menu test starts on the title)
  showTitle();
}
window.addEventListener('load', boot);
// test hooks
window.VTUI = { hintTarget: function () { return hintTarget(); }, startGame: startGame, render: render, move: move, runAI: runAI, showResult: showResult, UI: UI };
