/* Wildmark: what the extra boxes, the rule limits and the trail put on the table. Pieces, the waymark choice, the cards lying open, the own row, set-up switches,
   the ticks after a game, the trail page and the rules pages. Rules: waymarks.js, goals.js, engine.js. */
var WAYART = {   // the wooden pieces, 24 x 24 round the middle
  peak: '<path d="M-11 9L-3-9L1-3L4-7L11 9Z" fill="#6c6f80"/><path d="M-3-9L-6.5-1L-3-3L.4-.6L1-3Z" fill="#a4a7b6"/>', forest: '<path d="M0-12L6-3L3.4-3L8 4L4.6 4L9 9L-9 9L-4.6 4L-8 4L-3.4-3L-6-3Z" fill="#23603a"/><path d="M0-12L0 9L-9 9L-4.6 4L-8 4L-3.4-3L-6-3Z" fill="#3b8453"/>',
  meadow: '<path d="M-11 9C-11 1-9-3-8-6C-6-3-5 0-4 3C-4-4-2-8 0-11C2-8 4-4 4 3C5 0 6-3 8-6C9-3 11 1 11 9Z" fill="#c8921c"/><path d="M0-11C-2-8-4-4-4 3L-2 9L0 9Z" fill="#f0c95a"/>', marsh: '<path d="M-9 9C-10 1-8-5-6-9C-4-5-3 0-3 4C-3-3-1-9 1-12C3-8 4-2 4 4C5 0 6-4 8-6C9-1 9 4 8 9Z" fill="#2f7f6e"/><path d="M1-12C-1-9-3-3-3 4L-1 9L1 9Z" fill="#7cc4a6"/>',
  river: '<path d="M-11 9C-11-2-5-9 3-9C9-9 11-5 9-2C7-5 3-5 2-1C1 3 6 5 11 4L11 9Z" fill="#2f78b8"/><path d="M-11 9C-10 1-4-5 2-5C0-3-1 1 1 4C-3 3-7 5-8 9Z" fill="#8fc6ee"/>'
};
function waySvg(t, x, y, r) { var w = "way-" + t; if (artHas(w)) return '<g class="way" transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + (r / 12).toFixed(3) + ')"><image href="' + artUrl(w) + '" x="-12" y="-12" width="24" height="24"/></g>'; return '<g class="way" transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + (r / 12).toFixed(3) + ')"><ellipse cy="9.4" rx="12" ry="3" fill="#3a2a14" opacity=".35"/><g stroke="#33291c" stroke-width="1.1" stroke-linejoin="round">' + WAYART[t] + '</g></g>'; }
function wayIcon(t, off) { return '<svg class="wic' + (off ? ' off' : '') + '" viewBox="-13 -13 26 26" aria-hidden="true">' + waySvg(t, 0, 0, 11) + '</svg>'; }
function wayPend() { return G && G.way && G.stage === 'tok' && !UI.wayNo && WM.wayMoves(G).length ? WM.wayMoves(G) : null; }
function wayCard(t, c, now, tag, attr) { var o = WM.wayInfo(t, c); return '<' + tag + ' class="wcard" style="--wc:' + terCol(t) + '"' + (attr || '') + '><span class="wh">' + wayIcon(t) + '<b>' + esc(o.title) + '</b></span><span class="wr">' + esc(o.rule) + '</span>' + (now == null ? '' : '<i>now ' + now + '</i>') + '</' + tag + '>'; }
function wayNow(seat, t, c) {   // points this card would bring at this moment (with what it adds to the land)
  var s = G.seats[seat], w = Object.assign({}, s.way); w[t] = c; WM.use(G); return c === 'P1' && t === 'forest' ? 3 : WM.wayPts(s.env, t, c, s.acorns, w) + WM.wayMore(s.env, t, c);
}
// the choice in the tray: every open card of the lands that reached five
function wayDock(ms) {
  return '<div class="wpick" role="group" aria-label="Open waymark cards">' + ms.map(function (m) { return wayCard(m.ter, m.card, wayNow(G.cur, m.ter, m.card), 'button', ' type="button" data-act="way" data-t="' + m.ter + '" data-c="' + m.card + '"'); }).join('') + '</div><span class="btns"><button type="button" class="ab" data-act="wayno">No waymark</button></span>';
}
function wayGo(t, c) {
  var s = G.seats[G.cur], at = G.hold.at, before = pvScore(s.env, s.acorns).total; WM.apply(G, { t: 'way', ter: t, card: c }); sfx('acorn');
  var d = pvScore(s.env, s.acorns).total - before; pop(at, 'Waymark' + (d ? ' +' + d : ''), 'hab', ['#ways', '#wayB', '#seats .seat[data-seat="' + G.cur + '"]']); wayThen();
}
function wayThen() { var c = UI.wantTok; UI.wantTok = null; if (c && G.stage === 'tok' && WM.takes(G.seats[G.cur].env, c, G.hold.tok)) act({ t: 'tok', c: c }); else { render(); step(); } }
// the cards lying open, land by land: beside the lands on a laptop, in a sheet on a phone
function waysRender() {
  var e = $('#ways'), b = $('#wayB'), on = !!(G && G.way); if (!e) return; e.hidden = !on; b.hidden = !on; if (!on) { e.innerHTML = ''; return; }
  var me = G.seats[meSeat()], n = Object.keys(me.way).length;
  b.innerHTML = wayIcon('peak') + 'Waymarks ' + n + ' of 5';
  e.innerHTML = WM.TER.map(function (t) {
    var mine = me.way[t]; return '<div class="wrow" style="--wc:' + terCol(t) + '">' + wayIcon(t, !mine) + '<span>' + (mine ? '<b class="mine">' + esc(WM.wayInfo(t, mine).title) + '</b>' : G.way.cards[t].map(function (c) { return '<b>' + esc(WM.wayInfo(t, c).title) + '</b>'; }).join('') || '<b class="none">none left</b>') + '</span></div>'; }).join('');
}
function waysOpen() {
  var h = '<p>Lay the fifth tile of a land, or a later one, and you may set its waymark on that tile. You take one open card. One waymark per land.</p>';
  WM.TER.forEach(function (t) {
    h += '<h3>' + wayIcon(t) + WM.TER_NAME[t] + ': ' + G.way.left[t] + ' left</h3><div class="wlist">' + G.way.cards[t].map(function (c) { return wayCard(t, c, G.over ? null : wayNow(meSeat(), t, c), 'div'); }).join('');
    G.seats.forEach(function (s, i) { if (s.way[t]) h += '<div class="wown"><b>' + esc(i === meSeat() ? 'You' : s.name) + '</b>' + wayCard(t, s.way[t], wayNow(i, t, s.way[t]), 'div') + '</div>'; }); h += '</div>';
  });
  GX.drawer('waysd', 'Waymarks', null, false); $('#waysd .gx-drawer-body').innerHTML = h; GX.show('waysd');
}
// chips at the lower left of the board: what is special in this game
function chipsRender() {
  var l = $('#limB'); l.hidden = !(G && G.lim); if (G && G.lim) l.textContent = 'Limit: ' + WM.LIMITS[G.lim - 1].title;
  var r = $('#rowV'), s = G && G.seats[meSeat()]; r.hidden = !(s && s.row && s.row.length && G.stage !== 'row' && !G.over);
  if (!r.hidden) r.innerHTML = '<span>Your own pairs</span>' + s.row.map(function (x) { return '<i>' + mkTile(x.tile, 14) + mkTok(x.tok) + '</i>'; }).join('');
}
function limText() { var l = WM.LIMITS[G.lim - 1], s = G.seats[meSeat()]; return l.text + (G.lim === 10 && s.secret ? ' Yours: ' + WM.ANI_NAME[s.secret] + '.' : ''); }
// ---- the card before the first turn: limit, two sets, secret card
function startX() {
  var h = ''; if (G.lim) h += '<p class="g1 lim"><b>' + esc(WM.LIMITS[G.lim - 1].title) + ':</b> ' + esc(limText()) + '</p>';
  if (G.lim === 6 && !G.seats[meSeat()].done) h += '<div class="seg" role="group" aria-label="Your set of cards">' + [0, 1].map(function (i) { return '<button type="button" class="sg' + (G.seats[meSeat()].set === i ? ' on' : '') + '" data-act="set" data-i="' + i + '" aria-pressed="' + (G.seats[meSeat()].set === i) + '">Set ' + (i + 1) + '</button>'; }).join('') + '</div>';
  if (G.way) h += '<p class="g1">Five joined tiles of a land let you set a waymark.</p>'; if (G.x && G.x.quick) h += '<p class="g1">15 turns. Between them you lay your five own pairs.</p>'; return h;
}
// ---- set-up switches. Every finished box is on from the first visit (XV: a stored set-up of an older version gets them once)
var XV = 3, XALL = { promo: 1, duo: 1, tiles: 1, cards: 1, way: 1, far: 1 };
var XSW = [['promo', 'Rare Visitors', 'One more card for every animal.'], ['duo', 'Two Strangers', 'One more card for bear and hawk.'], ['cards', 'New animal cards', 'Three harder cards for every animal.'], ['tiles', 'New tiles', '45 more tiles. Up to 6 players.'], ['way', 'Waymarks', 'Mark five joined tiles and take a card. Brings the new tiles.'], ['far', 'Far Waymarks', 'Up to three more waymark cards for each land.'], ['quick', 'Quick rules', '15 turns. In between you lay five pairs of your own.']];
function xStart(c) { if (c.xv === 2 && c.x) c.x.duo = Object.keys(c.x).some(function (k) { return c.x[k]; }) ? 1 : 0; else if (c.xv !== XV) c.x = Object.assign({}, XALL); c.xv = XV;   /* version 2 had one box less: the player's own choice stays */ return c; }
function xDrawn(k, c) { return c.cards === 'mix' || k !== 'promo' && k !== 'duo' && k !== 'cards'; }   // the extra cards join only a drawn set
function xOn(c) { if (c.cards === 'scen') return WM.scenX(c.scen) || {}; var o = {}; for (var k in c.x) if (c.x[k] && xDrawn(k, c)) o[k] = 1; return o; }
function xMix() { return $('#start').hidden && G ? G.x || {} : UI.setup ? xOn(UI.setup) : {}; }   // the extras of the game on the table, on the title the ones switched on
function xMax(c) { var x = xOn(c); return x.tiles || x.way ? 6 : 4; }
function xFix(c) {   // keeps the set-up playable: number of players, limits, boxes that need each other
  c.x = c.x || {}; if (c.x.far && !c.x.way) c.x.far = 0; if (c.x.way) c.x.tiles = 1; if (c.cards === 'scen') c.lim = 0;
  var m = xMax(c); if (c.lim === 7) m = m === 6 ? 5 : 3; if (c.humans > m) c.humans = m; if (c.humans + c.opp > m) c.opp = m - c.humans; if (c.humans + c.opp < 1) c.opp = 0;
}
function xKeep(c) { UI.prefs.setup = c; savePrefs(); }   // a switch is remembered at once, not only when a game starts
function xList(c) { var x = xOn(c); return XSW.filter(function (s) { return s[0] !== 'quick' && x[s[0]]; }).map(function (s) { return s[1]; }); }
function xWord(c) { var n = xList(c).length; return n ? 'with ' + n + ' extra' + (n > 1 ? 's' : '') : 'base box only'; }
function xTop(c) {   // the first line of the set-up: what is on, and two taps for none and all
  var l = xList(c), w = xWord(c); if (c.cards === 'scen') return '';
  return '<p class="sum xtop"><b>' + w[0].toUpperCase() + w.slice(1) + (l.length ? ':</b> ' + l.join(', ') + '.' : '.</b>') + '</p><div class="seg xall"><button type="button" class="sg' + (l.length ? '' : ' on') + '" data-act="xbase" aria-pressed="' + !l.length + '">Base box only</button><button type="button" class="sg' + (l.length === XSW.filter(function (s) { return XALL[s[0]] && xDrawn(s[0], c); }).length ? ' on' : '') + '" data-act="xall">All extras</button></div>';
}
function xSwitches(c) {   // first on the page: every switch is in reach without a swipe
  var sw = function (s) { var on = !!xOn(c)[s[0]], no = s[0] === 'far' && !c.x.way ? 'Needs Waymarks.' : xDrawn(s[0], c) ? '' : 'Only with drawn cards.'; return '<button type="button" class="xs1' + (on ? ' on' : '') + '" data-act="x" data-k="' + s[0] + '" aria-pressed="' + on + '"' + (no ? ' disabled' : '') + '><b>' + s[1] + '</b><small>' + (no || s[2]) + '</small></button>'; };
  return '<div class="lbl">Extras</div><div class="xs">' + XSW.slice(0, 6).map(sw).join('') + '</div><div class="lbl">Another way to play</div><div class="xs">' + sw(XSW[6]) + '</div>';
}
function xSetup(c) {
  if (c.cards === 'scen') { var x = xOn(c), l = XSW.filter(function (s) { return x[s[0]]; }).map(function (s) { return s[1].toLowerCase(); }); return l.length ? '<p class="sum">Comes with ' + l.join(', ') + '.</p>' : ''; }
  var d = UI.prefs.trail && UI.prefs.trail.l || {};
  var h = '<div class="lbl">Rule limit</div><div class="scens">' + [0].concat(WM.LIMITS.map(function (l) { return l.id; })).map(function (i) { return '<button type="button" class="sc' + (i === c.lim ? ' on' : '') + '" data-act="lim" data-i="' + i + '" aria-pressed="' + (i === c.lim) + '" aria-label="' + (i ? esc(WM.LIMITS[i - 1].title) + (d[i] ? ', done' : '') : 'No limit') + '">' + (i || 'None') + (d[i] ? '<i>\u2713</i>' : '') + '</button>'; }).join('') + '</div><p class="sum">' + (c.lim ? esc(WM.LIMITS[c.lim - 1].title + ': ' + WM.LIMITS[c.lim - 1].text) : 'The normal rules.') + '</p>';
  return h;
}
function xNames(c) { var l = c.cards === 'scen' ? [] : [xWord(c)]; if (xOn(c).quick) l.push('quick rules'); if (c.lim && c.cards !== 'scen') l.push('limit ' + WM.LIMITS[c.lim - 1].title); return l.length ? ', ' + l.join(', ') : ''; }
// ---- a new kind of piece: one line at the table the first time it matters (it stays for that turn), with its rule one tap away
function xNew(k, text, page) {
  if (UI.mode !== 'quick' || UI.tut || UI.lesson || UI.humans > 1) return ''; var P = UI.prefs.xnew || (UI.prefs.xnew = {}), now = G.seed + '.' + G.seats[G.cur].done;
  if (!P[k]) { P[k] = now; savePrefs(); } if (P[k] !== now) return ''; UI.xpage = page; return text;
}
function xNewTile(t) { return !t ? '' : t.t.length === 1 && !t.key && t.a.length === 3 ? xNew('one3', 'New tile: one land, three animals, no acorn.', 'x-tiles') : t.t.length === 3 ? xNew('three', 'New tile: three lands, two edges each.', 'x-tiles') : t.n ? xNew('four', 'New tile: one land on four edges, one on two.', 'x-tiles') : ''; }
// ---- ticks and the trail
function trailData() { var t = UI.prefs.trail || {}; return { s: UI.prefs.scen || {}, g: t.g || {}, l: t.l || {}, g2: t.g2 || {} }; }
function tick(kind, id) { var t = UI.prefs.trail || (UI.prefs.trail = {}); if (kind === 's') { UI.prefs.scen = UI.prefs.scen || {}; UI.prefs.scen[id] = 1; } else (t[kind] || (t[kind] = {}))[id] = 1; savePrefs(); }
function trailLine(far) { var w = WM.trail(trailData())[far ? 'far' : 'base']; return 'Trail: ' + w.n + ' of ' + w.of + ' steps' + (w.name ? ', ' + w.name : '') + '.'; }
function tickHTML() {   // under the result: what this game may tick
  if (UI.mode !== 'quick' || UI.humans !== 1) return ''; var m = WM.mayTick(G, 0), D = trailData(), far = m.kind === 'g2' || G.scen > 15, list = m.ids.filter(function (i) { return !D[m.kind][i]; }), h = '';
  if (UI.ticked) return '<div class="tick"><p><b>\u2713 ' + esc(UI.ticked) + '</b></p><p>' + trailLine(far) + '</p></div>';
  if (m.kind === 's' || m.kind === 'l') { if (!list.length) return ''; tick(m.kind, list[0]); UI.ticked = m.kind === 'l' ? 'Limit done: ' + WM.LIMITS[list[0] - 1].title : 'Scenario done'; return tickHTML(); }
  if (!list.length) return ''; var T = m.kind === 'g2' ? WM.GOALS2 : WM.GOALS;
  h = '<div class="tick" id="tickb"><p><b>Choose one goal to tick</b></p><div class="tgo">' + list.map(function (i) { return '<button type="button" class="ab" data-act="goal" data-k="' + m.kind + '" data-i="' + i + '">' + esc(T[i - 1].text) + '</button>'; }).join('') + '</div></div>'; return h;
}
function trailHTML() {
  var D = trailData(), w = WM.trail(D), part = function (t, w, T, secs) {
    var dots = ''; for (var i = 1; i <= w.of; i++) dots += '<i class="' + (i <= w.n ? 'on' : '') + (T.some(function (x) { return x[0] === i; }) ? ' big' : '') + '"></i>';
    return '<h3>' + t + ': ' + w.n + ' of ' + w.of + '</h3><div class="tdots" role="img" aria-label="' + w.n + ' of ' + w.of + ' steps">' + dots + '</div><p>' + T.map(function (x) { return '<span class="tnm' + (w.n >= x[0] ? ' on' : '') + '">' + x[0] + ' ' + x[1] + '</span>'; }).join(' ') + '</p>' + secs.map(function (s) { return '<details class="rdet"' + (s[3] ? ' open' : '') + '><summary>' + s[0] + ': ' + s[1].filter(function (x) { return x[1]; }).length + ' of ' + s[1].length + '</summary><p class="note">' + s[2] + '</p><ul class="sgoals">' + s[1].map(function (x) { return '<li class="' + (x[1] ? 'ok' : 'no') + '"><i>' + (x[1] ? '\u2713' : '\u2013') + '</i><span>' + esc(x[0]) + '</span></li>'; }).join('') + '</ul></details>'; }).join(''); };
  var sc = function (a, b) { var o = []; for (var i = a; i <= b; i++) o.push([WM.scenName(i) + ', ' + WM.SCEN[i - 1].goals[0][1] + ' points', D.s[i]]); return o; };
  return part('The trail', w.base, WM.TRAIL, [['Season goals', WM.GOALS.map(function (g) { return [g.text, D.g[g.id]]; }), 'Win a game against rivals, then tick one goal you reached.', 1], ['Rule limits', WM.LIMITS.map(function (l) { return [l.title + ': ' + l.text, D.l[l.id]]; }), 'Win a game against rivals with this limit.'], ['Scenarios', sc(1, 15), 'Reach all goals of the scenario.']]) +
    part('The far trail', w.far, WM.TRAIL2, [['Goals with waymarks', WM.GOALS2.map(function (g) { return [g.text, D.g2[g.id]]; }), 'Play with waymarks, then tick one goal you reached. You need not win.'], ['Far scenarios', sc(16, 35), 'Reach all goals. From number 11 on they use waymarks.']]);
}
function trailOpen() { GX.drawer('traild', 'Trail', null, false); $('#traild .gx-drawer-body').innerHTML = trailHTML(); GX.show('traild'); }
// ---- pages for the rules book (rules.js): goals, limits and one page per extra box; own() keeps picture ids apart
function rulePagesX(own) {
  var x = xMix(), big = x.tiles || x.way;
  var way = function (t) { return function () { return wayIcon(t); }; }, tl = function (i) { return function () { return own(mkTile(WM.TILES2[i], SZ, 0)); }; }, card = function (a, set) { return ['row', own(mkTok(a)), WM.CARDSX[a][set].title, WM.CARDSX[a][set].rule]; };
  var L = WM.LIMITS.map(function (l) { return ['step', '<b>' + l.title + '.</b> ' + l.text]; });
  return [
    { id: 'goals', title: 'Goals and the trail', blocks: [['line', 'Every scenario, goal and rule limit you finish is one step on the trail. It has 50 steps.'], ['step', 'Win a normal game against rivals and tick <b>one goal</b> you reached. There are 25.'], ['step', 'Win with a [[limits|rule limit]] and it is ticked.'], ['step', 'Pass a [[scen|scenario]], also alone, and it is ticked.'], ['note', 'The Trail button on the title shows all of them.']] },
    { id: 'limits', title: 'Rule limits', blocks: [['line', 'Play with one of them if you like. You find them in the game options.']].concat(L, [['note', 'If a tile fits nowhere under the first two, it may go anywhere. The bare start is for up to ' + (big ? 5 : 3) + ' players.']]) },
    x.promo && { id: 'x-promo', title: 'Extra: Rare Visitors', size: [56, 56], blocks: [['line', 'One more card for every animal joins the draw.'], card('bear', 'P'), card('elk', 'P'), card('salmon', 'P'), card('hawk', 'P'), card('fox', 'P')] },
    x.duo && { id: 'x-duo', title: 'Extra: Two Strangers', size: [56, 56], blocks: [['line', 'One more card for bear and hawk joins the draw. Each looks for other animals.'], card('bear', 'T'), card('hawk', 'T')] },
    big && { id: 'x-tiles', title: 'Extra: New tiles', size: [84, 96], blocks: [['line', '45 tiles, 5 starts, 35 animals and 15 acorns join the box. <b>1 to 6</b> play.'], ['row', tl(0), 'Four and two', 'One land on four edges, another on two.'], ['row', tl(20), 'Three lands', 'Two edges each.'], ['row', tl(25), 'One land, three animals', 'No keystone, no acorn.'], ['row', tl(30), 'Keystone with three lands', 'Still one animal, still an acorn.'], ['line', 'With 5 or 6 players the land bonus works as with 3 or 4.']] },
    x.cards && { id: 'x-cards', title: 'Extra: New animal cards', size: [56, 56], blocks: [['line', 'Three more cards for every animal join the draw.']].concat(WM.ANI.reduce(function (o, a) { return o.concat(['E', 'F', 'G'].map(function (c) { return card(a, c); })); }, []), [['note', 'For Two Friends the card says 4 points and the printed rules 3. We use the card.']]) },
    x.way && { id: 'x-way', title: 'Extra: Waymarks', size: [56, 56], blocks: [['heading', 'Before the first turn'], ['line', 'Each player adds one more keystone. The last player chooses first.'], ['line', 'For each land as many cards lie open as players. Alone it is two.'], ['heading', 'In your turn'], ['row', way('forest'), 'Set a waymark', 'Your new tile makes an area of <b>5 or more</b>: you may set that land\'s waymark on this tile and take one card.'],
      ['row', way('river'), 'One for each land', 'You can have five.'], ['line', 'That tile takes no animal and brings no acorn. The animal of this turn may go on another tile.'], ['heading', 'At the end'], ['line', 'The cards score. Two of them make your land bigger, also for the [[bonus|bonus]].'], ['note', 'Eight of the 60 cards could not be seen anywhere. Their animals follow the pattern of the others.']] },
    x.way && { id: 'x-waycards', title: 'The waymark cards', size: [40, 40], blocks: [['line', 'Every land has these twelve. Here are the ones for forest.']].concat(WM.WAYS.map(function (c) { var i = WM.wayInfo('forest', c); return ['row', way('forest'), i.title, i.rule]; }), !x.far ? [] : [['heading', 'Far Waymarks'], ['line', 'This extra adds three more for forest, two for peak and river, and one for meadow and marsh. These are the forest ones:']].concat(['P1', 'P2', 'P3'].map(function (c) { var i = WM.wayInfo('forest', c); return ['row', way('forest'), i.title, i.rule]; }), ['peak', 'marsh', 'river'].map(function (t) { var i = WM.wayInfo(t, 'P1'); return ['row', way(t), i.title, i.rule]; }), [['note', 'Peak and river also have In pairs, meadow has Wide land. Not in the game yet: In pairs for meadow and marsh, Wide land for peak, marsh and river, and one more meadow card.']])) },
    x.quick && { id: 'x-quick', title: 'Extra: Quick rules', blocks: [['step', 'You start with <b>five open pairs</b> of your own, one with each animal.'], ['step', 'The game has 15 turns.'], ['step', 'After each of your turns you may lay <b>one</b> of these pairs. Not after your last turn.'], ['step', 'An acorn swaps two animals of your own row.']] }].filter(Boolean);
}
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-act]'); if (!t) return; var a = t.dataset.act, c = UI.setup;
  if (a === 'way') wayGo(t.dataset.t, t.dataset.c); else if (a === 'wayno') { UI.wayNo = 1; wayThen(); autoTok(); }
  else if (a === 'ways') waysOpen(); else if (a === 'lims') toastNow(limText()); else if (a === 'trail') trailOpen();
  else if (a === 'x') { c.x[t.dataset.k] = c.x[t.dataset.k] ? 0 : 1; if (t.dataset.k === 'tiles' && !c.x.tiles) c.x.way = 0; keepScroll(showTitle); xKeep(c); }
  else if (a === 'xbase' || a === 'xall') { c.x = Object.assign({ quick: c.x.quick }, a === 'xall' ? XALL : {}); keepScroll(showTitle); xKeep(c); }

  else if (a === 'lim') { c.lim = +t.dataset.i; keepScroll(showTitle); }
  else if (a === 'set') { WM.pickSet(G, meSeat(), +t.dataset.i); render(); goalShow(1); }
  else if (a === 'goal') { var T = t.dataset.k === 'g2' ? WM.GOALS2 : WM.GOALS; tick(t.dataset.k, +t.dataset.i); UI.ticked = T[t.dataset.i - 1].text; $('#tickb').outerHTML = tickHTML(); sfx('score'); }
  else if (a === 'rowskip') { UI.rswap = null; WM.apply(G, { t: 'skip' }); sfx('tap'); save(); render(); step(); }
  else if (a === 'rowswap') { UI.rswap = UI.rswap ? null : []; render(); }
});
function keepScroll(f) { var s = $('#start'), y = s.scrollTop; f(); s.scrollTop = y; }
function toastNow(x) { var e = $('#toast'); e.textContent = x; toastPlace(e); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 5000); }
// a tap on a pair of my own row (quick rules), or on a keystone before the game
function rowTap(i) {
  if (G.stage === 'key') { UI.undo = WM.clone(G); WM.apply(G, { t: 'key', i: i }); sfx('tap'); render(); fitView(); return; }
  if (UI.rswap) { if (UI.rswap.indexOf(i) >= 0) UI.rswap = []; else UI.rswap.push(i); if (UI.rswap.length === 2) { WM.apply(G, { t: 'swap', i: UI.rswap[0], j: UI.rswap[1] }); UI.rswap = null; sfx('wipe'); save(); } render(); return; }
  UI.undo = WM.clone(G); UI.turn0 = WM.final(G); WM.apply(G, { t: 'row', i: i }); sfx('tap'); render(); fitView();
}
