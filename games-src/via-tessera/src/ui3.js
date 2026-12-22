// ui3: title, starting games, learn mode tips, result, menu (rules, card reference, log, settings, credits), save, boot.
var LS = { get: function (k) { try { return localStorage.getItem('vt_' + k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem('vt_' + k, v); } catch (e) { } } };
function save() { if (!G || GXS.on) return; LS.set('save', JSON.stringify({ G: G, mode: UI.mode, lvl: UI.lvl, learn: UI.learn })); }
function startGame(mode, o) {
  o = o || {};
  UI.mode = mode; UI.lvl = o.lvl || UI.lvl; UI.learn = !!o.learn; UI.hints = o.learn ? true : UI.hints;
  var np = Math.max(2, Math.min(5, o.np || 2)), names = mode === 'hot' ? ['Red', 'Green', 'Blue', 'Yellow', 'Black'] : np === 2 ? ['You', 'Rival'] : ['You', 'Livia', 'Marco', 'Selva', 'Titus'];
  var opt = {}; if (!o.learn && o.seed == null) for (var ok in UI.opt) if (UI.opt[ok]) opt[ok] = true;   // lessons and tests always play the plain base game
  if (o.opt) opt = o.opt;
  G = VT.newGame(Object.assign(opt, { np: np, map: o.map, seed: o.seed, names: names, ai: names.map(function (n, i) { return mode === 'hot' || !i ? null : UI.lvl; }), first: o.first != null ? o.first : !o.learn && o.seed == null ? Math.floor(Math.random() * np) : 0 }));
  UI.sel = null; UI.selCol = null; UI.selProv = null; UI.busy = false; UI.skipR = false; UI._tapw = false; UI.cap = ''; UI._aiCard = null; UI._warn = ''; UI._warned = null; _wait = null; $('#banner').classList.remove('on'); hideNote(); UI.tipsSeen = {}; UI.undo = []; UI.lastRecap = null; UI.recaps = [];
  $('#start').hidden = true; $('#result').hidden = true; $('#drawer').hidden = true; closeSheet();
  buildMap(); setView({ x: 0, y: 0, w: VTART.W }); homeView(); render(); save();
  if (UI.learn) { tip('Goal: most points at the end', '#race'); setTimeout(function () { if (G && G.turn < 3) banner('Tap a score to see the points', '#race'); }, 5200); }
  if (!isHuman(VT.sideToAct(G))) setTimeout(runAI, UI.fast ? 30 : 900);
}
// learn mode: one short line the first time each action comes up (8 words max)
var TIPS = { 'arch-move': 'Steps = your carts and ships on the map', 'arch-build': 'Build next to your carts and ships', pref: 'Every house in the region makes one good', merc: 'Sell spare goods, buy what you need', buy: 'Each card adds points at the end', colo: 'More carts and ships, more steps', trib: 'Your played cards come back to hand', dipl: 'Use a rival’s last card as yours' };
function tip(t, a) { if (!UI.learn) return; banner(t, a || '#acts .btn'); }
var _rp = renderPrompt;
renderPrompt = function () { _rp(); if (UI.learn && G && G.pend && isHuman(VT.sideToAct(G)) && !UI.busy && TIPS[G.pend.h] && !UI.tipsSeen[G.pend.h]) { UI.tipsSeen[G.pend.h] = 1; UI.tipFor = { h: G.pend.h, t: TIPS[G.pend.h] }; setTimeout(function () { if (typeof placeFinger === 'function') placeFinger(); }, 40); } };

// ---------- title ----------
function showTitle() {
  var s = $('#start'), sv = LS.get('save'), has = false;
  try { var o = JSON.parse(sv); has = o && o.G && o.G.phase === 'play'; } catch (e) { }
  var map = mapNow(), art = mosaic(map), left = D.DECK_STACKS(UI.np).reduce(function (a, d) { return a + d.length; }, 0);
  s.innerHTML = '<div class="panel"><div class="title-art" style="background-image:url(' + (art || '') + ')"><h1>Via Tessera</h1></div><h2 class="tname">Via Tessera</h2>' +
    '<p>Most points wins. Build houses and buy cards to score.</p><div class="tgrid">' +
    (has ? '<button type="button" class="btn" id="tcont">Continue game</button>' : '') +
    '<button type="button" class="btn' + (has ? ' alt' : '') + '" id="tlearn">Learn to play</button>' +
    '<button type="button" class="btn alt" id="tvs">Play vs computer</button>' +
    '<div class="seg pick" role="group" aria-label="Players">' + [2, 3, 4, 5].map(function (n) { return '<button type="button" data-np="' + n + '" aria-pressed="' + (n === UI.np) + '">' + n + '</button>'; }).join('') + '<span>players</span></div>' +
    '<p class="small tinfo">' + D.MAP_NAME[map] + ', ' + D.MAPS[map].PROVS.length + ' regions. ' + left + ' market cards. ' + boxLine() + '</p>' +
    '<button type="button" class="btn alt" id="tbox">Boxes and maps</button>' +
    '<button type="button" class="btn alt" id="tlvl" aria-label="Rival level">Level: ' + UI.lvl[0].toUpperCase() + UI.lvl.slice(1) + ' \u25B8</button>' +
    '<button type="button" class="btn alt" id="thot">' + ['Two', 'Three', 'Four', 'Five'][UI.np - 2] + ' players, one device</button>' +
    '<button type="button" class="btn alt" id="trules">How to play</button></div></div>';
  s.hidden = false;
  s.querySelectorAll('[data-np]').forEach(function (b) { b.onclick = function () { UI.np = +b.getAttribute('data-np'); LS.set('np', UI.np); showTitle(); }; });
  $('#tbox').onclick = showBoxes;
  $('#tlvl').onclick = function () { var L = ['easy', 'normal', 'hard']; UI.lvl = L[(L.indexOf(UI.lvl) + 1) % 3]; LS.set('lvl', UI.lvl); showTitle(); };
  var c = $('#tcont'); if (c) c.onclick = function () { var o = JSON.parse(LS.get('save')); G = o.G; VT.useMap(G.map); UI.recaps = []; UI.mode = o.mode; UI.lvl = o.lvl; UI.learn = o.learn; UI.tipsSeen = {}; s.hidden = true; buildMap(); setView({ x: 0, y: 0, w: VTART.W }); homeView(); render(); if (!isHuman(VT.sideToAct(G))) setTimeout(runAI, 600); };
  $('#tlearn').onclick = function () { GXST.picker(); };
  $('#tvs').onclick = function () { UI.fast = false; startGame('vs', { lvl: UI.lvl, np: UI.np, map: map }); };
  $('#thot').onclick = function () { UI.fast = false; startGame('hot', { np: UI.np, map: map }); };
  $('#trules').onclick = function () { showRules(); };
}

// ---------- result ----------
function showResult() {
  if (!G) return;
  var sc = G.pl.map(function (p, i) { return VT.score(G, i); }), w = VT.winner(G), r = $('#result');
  var rows = D.GODS.map(function (gd) { return '<tr><td><span class="gi">' + icon(gd.icon) + gd.n + '</span></td>' + sc.map(function (s) { var b = s.by[gd.id]; return '<td>' + (b.n ? b.pts + ' <span class="small">(' + b.n + (b.each != null ? '×' + b.each : '') + ')</span>' : '–') + '</td>'; }).join('') + '</tr>'; }).join('');
  rows += '<tr><td><span class="gi">' + icon('laurel') + 'Laurel</span></td>' + sc.map(function (s) { return '<td>' + (s.by.laurel ? s.by.laurel.pts : '–') + '</td>'; }).join('') + '</tr>';
  rows += '<tr class="tot"><td>Total</td>' + sc.map(function (s) { return '<td>' + s.total + '</td>'; }).join('') + '</tr>';
  var youWin = UI.mode !== 'hot' && w === 0;
  r.innerHTML = '<div class="panel"><h2>' + (UI.mode === 'hot' ? esc(G.pl[w].name) + ' wins!' : youWin ? 'You win!' : G.np > 2 ? esc(G.pl[w].name) + ' wins' : 'The rival wins') + '</h2>' +
    '<table class="sc-table"><thead><tr><th>Patron</th>' + G.pl.map(function (p) { return '<th>' + esc(p.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
    '<p class="small">' + (sc.filter(function (s) { return s.total === sc[w].total; }).length > 1 ? 'Tie: the Grand Governor tile decides.' : 'Each patron scores once per card showing it.') + '</p>' +
    '<button type="button" class="btn" id="ragain">Play again</button><button type="button" class="btn alt" id="rmap">See the map</button><button type="button" class="btn alt" id="rhome">Title</button></div>';
  r.hidden = false; sfx(youWin ? 'win' : 'card');
  $('#ragain').onclick = function () { startGame(UI.mode, { lvl: UI.lvl, np: G.np, map: G.map }); };
  $('#rmap').onclick = function () { r.hidden = true; };
  $('#rhome').onclick = function () { r.hidden = true; showTitle(); };
  LS.set('save', '');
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
    $('#drawer .panel').appendChild(GXM.menuList([['How to play', showRules], ['What happened', showLog], ['Score so far', showScoreNow], ['New game', function () { $('#drawer').hidden = true; showTitle(); }]], function () { showMenu(true); }, function () { $('#drawer').hidden = true; }));
    return;
  }
  drawer('Settings', '<button type="button" class="btn alt" id="mback">Back to the menu</button><div class="seg"><button type="button" id="mh" aria-pressed="' + UI.hints + '">Hints ' + (UI.hints ? 'on' : 'off') + '</button><button type="button" id="ms" aria-pressed="' + !UI.mute + '">Sound ' + (UI.mute ? 'off' : 'on') + '</button></div>' +
    '<button type="button" class="btn alt" id="mspd">Speed: ' + (UI.speed === 'run' ? 'Run on' : 'Wait for tap') + '</button><button type="button" class="btn alt" id="mcards">Every card</button><button type="button" class="btn alt" id="mcred">Credits</button>');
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
      return '<tbody><tr><td><span class="gi">' + icon(o.icon) + '<b>' + o.n + '</b></span></td>' + all.map(function (a) { var x = a[k]; return '<td><b>' + x.pts + '</b>' + (x.cards ? '<br><span class="small">' + (x.val != null ? x.val + '×' + x.cards : word(x.cards, 'card', 'cards')) + '</span>' : '') + '</td>'; }).join('') + '</tr>' +
        '<tr class="nx"><td colspan="' + (G.np + 1) + '">' + D.GODS[k].rule + '.<br>' + (addTxt(o) ? '<b>Next: ' + o.step + ' ' + addTxt(o) + '.</b> ' : o.step === 'Complete' ? '<b>Complete.</b> ' : '') + esc(o.cost) + '.' + (o.card != null ? ' One more ' + o.n + ' card: <b>+' + o.card + '</b>.' : '') + '</td></tr></tbody>';
    }).join('') +
    '<tbody><tr class="tot"><td>Total</td>' + G.pl.map(function (p, i) { return '<td>' + VT.score(G, i).total + '</td>'; }).join('') + '</tr></tbody></table>' +
    '<p class="small">The game ends with the last market card or a 15th house. Whoever does it gets 7 points more.' + (UI.recaps && UI.recaps.some(Boolean) ? '<br>' + UI.recaps.filter(Boolean).map(esc).join('<br>') : '') + '</p>';
}
function showPlayer(i) {
  var p = G.pl[i], goods = D.GOODS.map(function (g) { return '<span class="pg">' + gIcon(g) + ' ' + p.goods[g] + '</span>'; }).join(''), top = p.disc[p.disc.length - 1];
  var facts = '<div class="pfacts"><span><b>' + VT.score(G, i).total + '</b> points now</span><span><b>' + p.coins + '</b> coins</span><span><b>' + p.houses.length + '/15</b> houses</span><span><b>' + VT.onBoard(p) + '</b> carts and ships on the map</span><span><b>' + p.hand.length + '</b> cards in hand</span></div><div class="pgoods">' + goods + '</div>';
  var pile = p.disc.length ? '<h3 class="ph">Played pile (top card is public)</h3><div class="mrow">' + p.disc.slice().reverse().map(function (id) { return cardHTML(id, '', 'tabindex="-1" disabled'); }).join('') + '</div>' : '<p class="small">Nothing played yet.</p>';
  drawer(p.name, facts + pile + '<h3 class="ph">Points by patron</h3>' + scoreTable());
}
function showLog() { drawer('What happened', '<div class="rules">' + (G ? G.log.slice(-30).reverse().map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') : '') + '</div>'); }
function showRules() {
  var G5 = ['brick', 'food', 'tool', 'wine', 'cloth'], gi = function (g) { return gIcon(g); };
  var role = function (k, txt) { return '<li class="rl"><span class="ri">' + icon(D.ACTS[k].icon) + '</span><span><b>' + D.ACTS[k].n + ':</b> ' + txt + '</span></li>'; };
  var god = function (id, txt) { var g = D.GODS.filter(function (x) { return x.id === id; })[0]; return '<li class="rl"><span class="ri">' + icon(g.icon) + '</span><span><b>' + g.n + ':</b> ' + txt + '</span></li>'; };
  drawer('How to play', '<div class="rules">' +
    '<h3>1. The goal</h3><p>Finish with the most points. You score at the end, and <b>every card you own</b> (in your hand or played) scores for the symbol printed on it. So buy cards that match how you play.</p>' +
    '<h3>2. Your turn</h3><ol><li><b>Play ONE card</b> from your hand.</li><li><b>Do what it says</b> (see the roles below).</li><li>Your played cards pile up face up. Play the <b>Herald</b> to take them all back.</li></ol><p>Everyone starts with the same 7 cards: Herald, Builder, two Governors, Trader, Envoy and Patron. All others, the Settler too, are bought.</p>' +
    '<h3>3. The roles</h3><ul class="rls">' +
    role('arch', 'moves your ' + icon('cart') + ' carts and ' + icon('ship') + ' ships, then you build ' + icon('house') + ' houses next to them.') +
    role('pref', 'a region with its good showing makes goods for every house there, and you get 1 extra. Or collect the coins on flipped regions.') +
    role('merc', 'take 3 ' + COIN + ' (5 if bought), then buy or sell goods, 2 kinds at most.') +
    role('sen', 'buy up to 2 cards from the market.') +
    role('cons', '(bought) buy 1 card, but only pay the goods printed on it.') +
    role('dipl', 'do the same as the top card of a rival’s pile.') +
    role('colo', '(bought) add carts or ships (1 ' + gi('food') + ' + 1 ' + gi('tool') + ' each), or take 5 ' + COIN + ' + 1 per cart or ship on the map.') +
    role('trib', 'take all your played cards back (+1 ' + COIN + ' per card over 3). You may also buy 1 cart or ship.') +
    role('spec', '(bought) each of your houses in cities of its good makes 1 of that good.') + '</ul>' +
    '<h3>4. Goods and coins</h3><p>' + G5.map(gi).join('') + ' brick, grain, tools, wine, cloth. Buy and sell price: 3, 4, 5, 6, 7 ' + COIN + '. Your storehouse has 12 spaces. Each holds 1 good <i>or</i> 1 waiting cart or ship. If more arrives than fits, you choose what to keep.</p>' +
    '<h3>5. Moving and building</h3><ol><li>Carts use roads, ships use sea lanes. You get 1 step per cart or ship on the map.</li><li>First step goes onto a line. Each next step goes through a city onto the next line.</li><li>You may pass a busy line, but never end on one.</li><li>Then build in cities at either end of a line you stand on.</li></ol>' +
    '<p>A house costs 1 ' + gi('brick') + ' + 1 of the city’s good (brick cities: just 1 ' + gi('food') + '), plus coins: brick 1, grain 2, tools 3, wine 4, cloth 5, times the houses there after yours. One house per city each. Never in the capital (Caput).</p>' +
    '<h3>6. The market</h3><p>A card costs the goods printed on it plus an extra for its slot: slot 1 none, 2–3 any 1 good, 4–5 1 ' + gi('cloth') + ', 6 any 1 good + 1 ' + gi('cloth') + ', 7 two ' + gi('cloth') + '. Gaps close and the market refills at the end of your turn.</p>' +
    '<h3>7. The end</h3><ol><li>The game ends when someone <b style="white-space:nowrap">buys the last market card</b> or <b style="white-space:nowrap">builds their 15th house</b>.</li><li>That player takes the <b>Laurel: 7 points</b>.</li><li>Every other player gets one last turn. Then count points.</li></ol>' +
    '<h3>8. Points, per symbol</h3><p class="small">Work out the value once, then multiply by your cards that show the symbol.</p><ul class="rls">' +
    god('hearth', '1 point per 10 coins. Your goods count at their price.') +
    god('eagle', '1 point per house outside brick cities (up to 15).') +
    god('sickle', '1 point per region where you have a house.') +
    god('wing', '2 points per kind of good your houses make (up to 10).') +
    god('shield', '2 points per cart or ship on the map (up to 12).') +
    god('owl', 'Maker cards only: points per house in cities of its good: brick 3, grain 3, tools 3, wine 4, cloth 5.') + '</ul>' +
    '<h3>9. Grand Governor</h3><p>Starts with the last player. Whoever makes a region produce while holding it gets 2 bonus goods, then passes it to the player before them. It also wins a tie; if its holder is not in the tie, the one it would reach next wins.</p>' +
    '<h3>10. Players and maps</h3><p>2 players: the small map (11 regions, 25 cities) and 15 market cards. 3 to 5 players: the large map (12 regions, 30 cities) and 21, 26 or 30 cards. With 3 or 4 you may pick the small map. The start player has 5 coins, the next 6, and so on.</p>' +
    '<h3>11. Extra rules (your choice)</h3><p><b>Early scoring:</b> your first Herald counts your points once. When all have done it, the best gets 2 coins and the second 1. Those points then go back to zero.</p><p><b>Coins instead of goods:</b> nobody starts with goods. The start player has 25 coins, the next 26, and so on.</p><p class="small">Names, pictures and texts are ours.</p></div>');
}
function actRule(k) {
  return { arch: 'move your carts and ships as many steps as you have on the map, then build houses.',
    pref: 'pick a region with its good showing: every house there makes 1 good, you also get its bonus good, then flip it. Or collect the coins on all flipped markers and flip them back.',
    merc: 'take 3 coins (5 on bought Traders), then buy and sell up to 2 kinds of goods at the roof prices.',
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
  list.forEach(function (x) { var c = D.CARDS[x[0]]; var cost = Object.keys(c.cost).map(function (g) { return c.cost[g] + ' ' + D.GOOD_NAME[g]; }).join(' + ') || 'none';
    h += '<div class="ref">' + cardHTML(x[0], '', 'tabindex="-1" disabled') + '<div class="t"><b>' + esc(c.n) + ' · ' + godName(c.god) + '</b>' + esc(cardWhat(c)) + '<br><span class="small">' + x[1] + ' · cost: ' + cost + '</span></div></div>'; });
  drawer('Every card', h);
}
function showCredits() {
  drawer('Credits', '<div class="rules"><p>Icons by Delapouite, Lorc and Sbed from game-icons.net, CC BY 3.0 (creativecommons.org/licenses/by/3.0).</p><p>Map mosaic, cards and sounds are code art made for this game.</p><p>Fonts: Cinzel and Alegreya Sans, SIL Open Font License.</p></div>');
}

// ---------- boot ----------
function boot() {
  installIcons();
  UI.hints = LS.get('hints') !== '0'; UI.mute = LS.get('mute') === '1'; UI.speed = LS.get('speed') === 'run' ? 'run' : 'tap'; loadOpts(); UI.lvl = LS.get('lvl') || 'normal'; UI.np = Math.max(2, Math.min(5, +LS.get('np') || 2));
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
