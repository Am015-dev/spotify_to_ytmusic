/* The table before the war: how many players, which seat is mine, which boxes are on. And at the table: whose turn it is, the card of the round, the swap (party.js has the rules).
   The choice is kept (localStorage gw-table = {v, mp, seat, x}; every finished box is on until the player switches it off, v 2 = has seen that); it counts for the full war. The first game, the short wars and the chapters are the war for two without boxes. */
var SEATS = {};
SEATS.NAT = { D1: ['au', 'gr'], D2: ['va', 'hl', 'df'], G1: ['pt'], G2: ['cv', 'sh'] };
SEATS.names = function (l) { l = l.map(function (n) { return NATIONS[n].short; }); return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]; };
SEATS.all = function () { var x = {}; SEATS.offered().forEach(function (k) { x[k] = 1; (XBOX[k].opts || []).forEach(function (q) { if (!q.fun && !q.off) x[q.k] = 1; }); }); return x; };   // the joke cards never join by themselves
SEATS.offered = function () { return Object.keys(XBOX).filter(function (k) { return !XBOX[k].soon; }); };   // a box with something invented in it is not offered
SEATS.opt = function () { var o = ls('gw-table') || {}; var mp = o.mp === 3 || o.mp === 4 ? o.mp : 0, own = o.v === 2 && !!o.x; var x = own ? o.x : SEATS.std(mp); Object.keys(XBOX).forEach(function (k) { if (XBOX[k].soon) delete x[k]; }); return { mp: mp, seat: o.seat || 'D1', own: own, x: x }; };   // an "off" from before v 2 was only the old default
SEATS.std = function (mp) { var x = SEATS.all(); if (mp === 3) { delete x.smithy; delete x.towns; } return x; };   // what is on until I choose: with three players the smithy gives the Empire 8 wars of 10 (200 played), without it 7, as in the base box
SEATS.boxes = function (x) { var l = []; Object.keys(XBOX).forEach(function (k) { if (!x[k]) return; l.push(XBOX[k].n); (XBOX[k].opts || []).forEach(function (q) { if (x[q.k]) l.push(q.n); }); }); return l; };   // every ticked line of the window counts
SEATS.with = function () { var n = SEATS.boxes(SEATS.opt().x).length; return n ? 'with ' + n + ' extra' + (n > 1 ? 's' : '') : 'base box only'; };
SEATS.start = function () {   // what startGame needs
  var o = SEATS.opt(), r = { x: Object.assign({}, o.x) }; if (o.mp) { r.mp = o.mp; r.seat = o.mp === 3 && o.seat[0] === 'D' ? 'D1' : o.seat; r.side = r.seat[0]; } return r;
};
SEATS.words = function () { var o = SEATS.opt(); return (o.mp || 2) + ' players, ' + SEATS.with(); };
SEATS.map = function () {   // a box may change the map: draw it anew when the map of this war is another one
  useMap(G); if (SEATS.xk === XKEY) return; SEATS.xk = XKEY; MV._ed = null; if (window.PH && PH.wide()) MV.laid = null; MV.draw();
};
// ---------------------------------------------------------------- the window on the title
SEATS.open = function () {
  var o = SEATS.opt(), three = o.mp === 3, seats = three ? ['D1', 'G1', 'G2'] : ['D1', 'D2', 'G1', 'G2'];
  if (three && o.seat === 'D2') o.seat = 'D1';
  var bt = function (k, v, on, t, s) { return '<button type="button" class="stb' + (on ? ' on' : '') + '" aria-pressed="' + !!on + '" data-' + k + '="' + v + '"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</button>'; };
  var h = '<div class="scard dkwin sttab"><h3>Players and boxes</h3><p><b>' + SEATS.with().replace(/^./, function (c) { return c.toUpperCase(); }) + (SEATS.boxes(o.x).length ? ':</b> ' + SEATS.boxes(o.x).join(', ') + '.' : '.</b>') + '</p><p>For the full war. The computer plays the other places.</p><div class="strow">' + [2, 3, 4].map(function (n) { return bt('n', n, (o.mp || 2) === n, n + ' players', ''); }).join('') + '</div>';
  if (o.mp) h += '<h4>Your place</h4><div class="strow two">' + seats.map(function (s) { return bt('s', s, o.seat === s, s === 'D1' && three ? 'The Empire' : MPNAMES[s], three && s === 'D1' ? 'All five nations' : SEATS.names(SEATS.NAT[s])); }).join('') + '</div>';
  var on = SEATS.boxes(o.x), fun = [], same = Object.keys(SEATS.all()).every(function (k) { return o.x[k]; });
  h += '<h4>Boxes</h4><div class="strow two">' + bt('a', 'none', !on.length, 'Base box only', '') + bt('a', 'all', same, 'All boxes', 'Without contest rules and jokes') + '</div><div class="strow two">' + SEATS.offered().map(function (k) { var b = XBOX[k]; return bt('x', k, o.x[k], b.n, b.line || ''); }).join('')
    + Object.keys(XBOX).map(function (k) { return (XBOX[k].opts || []).map(function (q) { if (q.fun) { fun.push(bt('x', q.k, o.x[q.k], q.n, q.line)); return ''; } return o.x[k] ? bt('x', q.k, o.x[q.k], q.n, q.line) : ''; }).join(''); }).join('') + '</div><h4>For a laugh</h4><div class="strow two">' + fun.join('') + '</div>' + (three && !o.x.smithy ? '<p>The fallen smithy is off with 3 players: it makes the Empire too strong.</p>' : '') + '<button type="button" class="phdo" id="stGo">Done</button></div>';
  T2.zoom(h, null); var z = document.getElementById('t2zoom');
  z.querySelectorAll('.stb').forEach(function (b) { b.onclick = function (e) {
    e.stopPropagation(); T2.sfx('card'); if (b.dataset.n) o.mp = +b.dataset.n > 2 ? +b.dataset.n : 0; if (b.dataset.s) o.seat = b.dataset.s;
    if (b.dataset.a) o.own = true; if (b.dataset.a) o.x = b.dataset.a === 'all' ? SEATS.all() : {};
    if (b.dataset.x) { o.own = true; var k0 = b.dataset.x; o.x[k0] = o.x[k0] ? 0 : 1; if (o.x[k0]) Object.keys(XBOX).forEach(function (k) { if ((XBOX[k].opts || []).some(function (q) { return q.k === k0; })) o.x[k] = 1; }); Object.keys(XBOX).forEach(function (k) { if (!o.x[k]) (XBOX[k].opts || []).forEach(function (q) { delete o.x[q.k]; }); }); }
    ls('gw-table', { v: 2, mp: o.mp, seat: o.seat, x: o.own ? o.x : null }); SEATS.open(); FG.title(); }; });
  document.getElementById('stGo').onclick = function (e) { e.stopPropagation(); T2.zoomClose(); };
};
// ---------------------------------------------------------------- at the table
SEATS.on = function () { return !!(window.G && G.mp); };
SEATS.strip = function () {   // who sits where, whose turn, who leads: beside the phases of the round
  if (!SEATS.on()) return ''; var now = G.win ? '' : seatToAct(G), l = ['D', 'G'].reduce(function (a, s) { return a.concat(mpSeats(G, s)); }, []);
  return '<span class="seats">' + l.map(function (s) { return '<em class="' + (s[0] === 'D' ? 'd' : 'g') + (s === now ? ' now' : '') + '">' + (G.mp.lead[s[0]] === s ? '<u title="Leads this round">&#9733;</u>' : '') + (s === G.mp.me ? 'You' : mpName(G, s).replace(/^The /, '')) + '</em>'; }).join('') + '</span>';
};
SEATS.ask = function () {   // my two questions at the start of a round
  if (!SEATS.on() || !G.pend || !/^mp/.test(G.pend.h) || !T2.myTurn() || DIR.busy() || SIMPLE.pending) return; var id = G.turn + G.pend.h + JSON.stringify(G.pend.d); if (document.querySelector('#t2zoom .stq')) return;
  var ms = validMoves(G), dr = G.pend.h === 'mpdraw', gv = G.pend.h === 'mpgive', mate = mpName(G, G.mp.me === G.mp.lead[G.mp.me[0]] ? mpOther(G, G.mp.me[0]) : G.mp.lead[G.mp.me[0]]);
  var h = '<div class="scard dkwin stq"><h3>' + (dr ? 'Draw one card' : gv ? 'Hand a card of the peoples on?' : 'Swap a card?') + '</h3><p>' + (dr ? 'From which deck?' : gv ? 'You lead, so you drew it. ' + mate + ' may hold cards of the peoples too, 3 at most, like you.' : G.pend.d.a ? mate + ' offers a card, unseen. Give one of yours for it?' : 'Offer one card to ' + mate + ', unseen. He gives one back or says no.') + '</p>'
    + (dr ? '<div class="strow two">' + ms.map(function (m, i) { return '<button type="button" class="stb" data-q="' + i + '"><b>' + (m.d[1] === 'C' ? 'Hero deck' : 'War deck') + '</b><small>' + G.deck[m.d].length + ' left</small></button>'; }).join('') + '</div>'
      : '<div class="strow two">' + ms.map(function (m, i) { if (!m.c) return ''; var w = mpCard(G, m.c); return '<button type="button" class="stb" data-q="' + i + '"><b>' + T2.esc(CARD[m.c].n) + '</b><small>' + (w && w !== G.mp.me ? 'Only ' + mpName(G, w) + ' can play it' : T2.esc(CARD[m.c].text)) + '</small></button>'; }).join('') + '</div><button type="button" class="phdo" data-q="' + ms.findIndex(function (m) { return !m.c; }) + '">Keep my cards</button>') + '</div>';
  T2.zoom(h, null); var z = document.getElementById('t2zoom'), done = function (m) { T2.zoomClose(); T2.sfx('card'); apply(m); };
  z.onclick = function (e) { var b = e.target.closest('[data-q]'); if (b) { e.stopPropagation(); done(ms[+b.dataset.q]); } }; var x = z.querySelector('.zx'); if (x) { if (dr) x.remove(); else x.onclick = function (e) { e.stopPropagation(); done(ms.filter(function (m) { return !m.c; })[0]); }; }
};
SEATS.over = function () { if (!SEATS.on() || !G.win) return ''; var w = mpWinner(G); return w.length > 1 ? 'Both players of the winning side share it.' : w[0] === G.mp.me ? 'Of the winning side, you won.' : 'Of the winning side, ' + mpName(G, w[0]).replace(/^The/, 'the') + ' won.'; };
// ---------------------------------------------------------------- pages for the rules book: this table, then one for each box (first what it changes)
SEATS.PAGES = [
  { id: 'players', title: 'Three and four players', blocks: [
    ['line', 'The rules stay the same. Each player holds some nations and champions; the computer plays the empty places.'],
    ['line', '<b>Golden City</b>: Golden City, Monks. <b>Thrakans</b>: Thrakans, Anatol, Smiths.'], ['line', '<b>Night Throne</b>: the Throne, Marshal, Voice, all new riders. <b>Dark Lamp</b>: the Cult, the Corsairs, the Hierophant.'],
    ['heading', 'The leading player'], ['line', 'He changes every round. He decides about the relic, the guide, the Watch dice and the watch tiles of his side.'],
    ['heading', 'Order'], ['line', 'The other Empire player, the other Court player, the leading Empire player, the leading Court player. And again.']] },
  { id: 'players-2', title: 'Four hands, one side', blocks: [
    ['line', 'Round 1: one card from each deck for each player. Later one card, from a deck of your choice. You hold 4 cards at most.'], ['line', 'After drawing, both players of a side may swap one card, unseen.'],
    ['heading', 'Mixed armies'], ['line', 'More units lead, then more elites, then the leading player. Only he attacks and plays battle cards. The other may march his own troops out.'],
    ['line', 'With the Hierophant in play, elites of the Corsairs lead too.'], ['heading', 'Three players'], ['line', 'One player leads the whole Empire. He never uses the same nation, or the same mixed army, twice in a row.'],
    ['heading', 'Who has won?'], ['line', 'Of the Court: points taken minus own points lost. Of the Empire: who lost fewer points.']] }];
SEATS.pages = function () { return SEATS.PAGES.concat(SEATS.offered().reduce(function (l, k) { return l.concat(XBOX[k].pages || []); }, [])); };
XBOX.smithy.pages = [{ id: 'box-smithy', title: 'Box: The fallen smithy', blocks: [
  ['line', 'The Night Court took ' + REG.hammerdeep.n + ' long ago. Everything else is as in the war you know.'], ['heading', 'The map'],
  ['line', '<b>' + REG.hammerdeep.n + '</b> is a stronghold of the Throne: 2 points for the Empire, none for the Court.'], ['line', '<b>' + REG.brightwater.n + '</b> is a fortification without a nation. <b>' + REG.ironreach.n + '</b> is a city of the Smiths.'],
  ['heading', 'The start'], ['line', 'The Smiths are awake. They stand in ' + REG.ironreach.n + ' and ' + REG.westdelve.n + '; Anatol\'s eastern men in ' + REG.ferrystone.n + '; two Throne skutatoi in ' + REG.hammerdeep.n + '.'],
  ['heading', 'Cards'], ['line', 'Six cards are replaced. ' + CHARS.brokk.short + ' calls his people in ' + REG.ironreach.n + ' and ' + REG.westdelve.n + '.'],
  ['heading', 'Two more cities'], ['line', 'If you like: ' + REG.westdelve.n + ' and ' + REG.steppegate.n + ' count as cities.']] }];
XBOX.oak.pages = [{ id: 'box-oak', title: 'Box: The old oak', blocks: [
  ['row', function () { return PH.tok('oak', ''); }, CHARS.oak.n, 'A Levy die brings him into ' + REG.whisperwood.n + ' when ' + CHARS.kindled.short + ' is in play and a hero stands in that wood.'],
  ['heading', 'Asleep, then awake'], ['line', 'At first he stands still. After the first card or battle half of the wood he walks 2 regions.'],
  ['heading', 'What he does'], ['line', 'He adds a combat die when the defender stands in ' + REG.whisperwood.n + ', ' + REG.corvel.n + ' or among the Thrakans.'], ['line', 'When you play a card of the wood, one miss is rolled again.'],
  ['line', 'In the wood and among the Thrakans he counts as a hero for your cards. He leads nobody and wakes no nation.']] }];
// ---------------------------------------------------------------- the coach in a war with boxes: a new thing is explained once, when it first matters (kept in gw-boxnote)
SEATS.note = function () {
  var t = ls('gw-boxnote') || {}, k = G.log.length + '/' + T2.sel, me = T2.me(), F = SEATS.nt = SEATS.nt || {}, n = null;
  Object.keys(XBOX).forEach(function (b) { if (!n && G.x[b]) n = (XBOX[b].notes || []).filter(function (x) { return x[1].indexOf(me) >= 0 && (!t[x[0]] || F.id === x[0] && F.at === k) && x[2](); })[0]; }); if (!n) return '';
  if (F.id !== n[0] || F.at !== k) { t[n[0]] = 1; ls('gw-boxnote', t); F.id = n[0]; F.at = k; }
  if (n[4]) document.querySelectorAll(n[4]).forEach(function (e) { e.classList.add('ckring'); }); return typeof n[3] === 'function' ? n[3]() : n[3];
};
XBOX.smithy.notes = [['stowns', 'DG', function () { return !!G.x.towns && G.turn === 2 && FG.idle(); }, function () { return rn('westdelve') + ' and ' + rn('steppegate') + ' count as cities here: 1 point each for the Court.'; }, ''], ['shammer', 'D', function () { return G.turn === 1 && G.phase === 'company'; }, function () { return rn('hammerdeep') + ' is his in this war: 2 points if you take it.'; }, '#t2goal']];
XBOX.oak.notes = [['ooak', 'D', function () { return FG.lift() === 'M' && !!heroOK(G, 'oak'); }, function () { return 'This Levy can wake the old oak in ' + rn('whisperwood') + '.'; }, '']];
