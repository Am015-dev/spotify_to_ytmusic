// Twin Thrones add-on boxes on the table: the switches, the god board, the questions, what a rival did, the coach and the rules pages. ui.js calls these hooks only when a box is on. (FLAG: G.x)
var TT_BOXUI = (function () {
  var UI, U, E, BY, $, X, KEY = 'tt_boxes';
  function init(ui) { UI = ui; U = UI.U; E = UI.E; BY = UI.BY; $ = UI.$; X = E.X; }
  function esc(s) { return UI.esc(s); } function slot(s, c) { return UI.slot(s, c); }
  function coin(n) { return UI.tkn('coin', n); }

  // ---- the switches: off until the player turns one on, remembered on this device
  function chosen() { try { var o = JSON.parse(localStorage.getItem(KEY)) || {}, x = {}; Object.keys(TT.BOXES).forEach(function (k) { if (o[k]) x[k] = 1; }); return x; } catch (e) { return {}; } }
  function names(x) { return Object.keys(TT.BOXES).filter(function (k) { return x[k]; }).map(function (k) { return TT.BOXES[k].nm; }); }
  function label() { var L = names(chosen()); return !L.length ? 'The full game' : 'With ' + (L.length > 2 ? L.length + ' add-on boxes' : L.join(' and ')); }
  function flip(k) { var x = chosen(), b = TT.BOXES[k]; if (x[k]) delete x[k]; else { x[k] = 1; if (b.needs) x[b.needs] = 1; } Object.keys(x).forEach(function (j) { var n = TT.BOXES[j].needs; if (n && !x[n]) delete x[j]; }); try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) { } }
  function panel() {
    var x = chosen(); UI.peek('<h3>Add-on boxes</h3><p>Play a few games without them first.</p><div class="bxs">' + Object.keys(TT.BOXES).map(function (k) { var b = TT.BOXES[k]; return '<button class="bx' + (x[k] ? ' on' : '') + '" data-box="' + k + '" role="switch" aria-checked="' + !!x[k] + '"><b>' + esc(b.nm) + '</b><span>' + esc(b.sum) + '</span><i>' + (x[k] ? 'On' : 'Off') + '</i></button>'; }).join('') + '</div>');
  }

  // ---- the god board
  function seat() { return U.mode === 'two' ? E.sideToAct(U.G) || 0 : 0; }
  function mayCall() { var G = U.G; return UI.canAct() && G.phase === 'play' && !G.pend.length; }
  function row() {
    var G = U.G, el = $('gods'); if (!el) return; el.hidden = !G.x || !G.x.x3; if (el.hidden) return; var p = seat(), h = '';
    if (G.phase === 'draft') {
      h = '<button class="gsee" data-see="1"><span>' + G.pyr.filter(function (c) { return c.tk; }).map(function (c) { return slot('mark-' + c.tk); }).join('') + '</span><b>See Age I and its marks</b></button>';
    } else {
      var M = mayCall() ? E.validMoves(G).filter(function (m) { return m.t === 'god'; }) : [], q = G.pend[0], put = q && q.type === 'ask' && q.k === 'place' && UI.canAct() && U.askPick, hint = UI.hint();
      G.gods.place.forEach(function (id, i) {
        var n = TT.PLACES[i][p], d = id && BY[id], up = G.gods.up, can = M.some(function (m) { return m.g === i; }), fam = d && d.fam; if (id && up) n = X.godPrice(G, p, i);
        h += '<button class="gp' + (can ? ' can' : '') + (!id ? ' free' : up ? '' : ' down') + (put && !id ? ' put' : '') + (hint && hint.t === 'god' && hint.g === i && U.hintShow ? ' hint' : '') + '" data-gp="' + i + '" aria-label="' + (!id ? 'Empty god place' : up ? esc(d.nm) : 'Face-down ' + TT.FAM[fam].nm + ' god') + ', costs ' + n + '">' +
          (id ? up ? slot(d.stem) + '<span class="gn">' + esc(d.nm.replace(/^The /, '')) + '</span>' : slot('mark-' + fam) : '') + '<span class="gc">' + coin(n) + '</span></button>';
      });
    }
    if (el.ttHtml === h) return; el.ttHtml = h; el.innerHTML = h; UI.fillArt(el);
  }
  function godWindow(i) {
    var G = U.G, id = G.gods.place[i], p = seat(), o = 1 - p;
    if (!id) { UI.peek('<h3>Empty god place</h3><p>A god here costs you ' + TT.PLACES[i][p] + ' coins and the rival ' + TT.PLACES[i][o] + '.</p>'); return; }
    if (!G.gods.up) { UI.peek('<h3>A ' + TT.FAM[BY[id].fam].nm.toLowerCase() + ' god</h3><p>Face down until Age II.</p><p class="zc">From then on: ' + X.godPrice(G, p, i) + ' coins for you, ' + X.godPrice(G, o, i) + ' for the rival.</p>'); return; }
    var d = BY[id], n = X.godPrice(G, p, i), M = mayCall() ? E.validMoves(G).filter(function (m) { return m.t === 'god' && m.g === i; }) : [], arch = d.arch && G.gods.arch.length ? '<div class="two">' + G.gods.arch.map(function (t) { return '<div class="bl">' + slot(BY[t].stem) + '<p><b>' + esc(BY[t].nm) + '.</b> ' + esc(BY[t].text) + '</p></div>'; }).join('') + '</div>' : '';
    UI.peek('<div class="pkh">' + slot(d.stem, 'pka g') + '<div><h3>' + esc(d.nm) + '</h3><span class="zt">' + (d.door ? 'Every family' : TT.FAM[d.fam].nm + ' god') + '</span></div></div><p>' + esc(d.text) + '.</p>' + arch + '<p class="zc">' + n + ' coins for you, ' + X.godPrice(G, o, i) + ' for the rival. It takes your whole turn, and no card.</p>' +
      M.map(function (m) { var s = (m.use || []).reduce(function (a, b) { return a + b; }, 0), c = Math.max(0, n - s); return '<button class="btn" data-callgod="' + i + '" data-use="' + (m.use || []).join() + '">Call: pay ' + UI.plural(c, 'coin') + (s ? ' and ' + (m.use.length > 1 ? 'gifts' : 'gift') + ' ' + m.use.join(' + ') : '') + '</button>'; }).join('') +
      (!M.length && mayCall() ? '<p class="zc">You have ' + E.purse(G, p) + '. That is not enough.</p>' : ''));
  }
  // the first pyramid while the wonders are chosen
  function seeAge() {
    var G = U.G, xm = 0, n = 0; G.pyr.forEach(function (c) { xm = Math.max(xm, Math.abs(c.x)); n = Math.max(n, c.r); }); var W = Math.min(innerWidth - 60, 700), u = W / (2 * xm + 2), w = u * 1.9, h = Math.max(74, w * 1.15);
    UI.peek('<h3>Age I</h3><p>Free a marked card and you choose a god of that family.</p><div id="seep" style="position:relative;width:' + W + 'px;height:' + h * (n * .72 + 1) + 'px"></div>');
    G.pyr.forEach(function (c) { var e; if (c.up) e = UI.cardEl(BY[c.id], w); else { e = document.createElement('div'); e.className = 'card v4 down a1'; e.innerHTML = slot('back-age1') + badge(c); UI.fillArt(e); } e.style.cssText += ';position:absolute;width:' + w + 'px;height:' + h + 'px;left:' + (W / 2 + c.x * u - w / 2) + 'px;top:' + c.r * h * .72 + 'px;z-index:' + c.r; $('seep').appendChild(e); });
  }
  function badge(c) { return c.tk == null ? '' : '<span class="ptk">' + (typeof c.tk === 'number' ? slot('gift-' + c.tk) + '<b>-' + c.tk + '</b>' : slot('mark-' + c.tk)) + '</span>'; }

  // ---- what a city holds from the boxes
  function city(p) {
    var G = U.G, P = G.players[p], h = '', it = function (id, inner) { return '<button class="xi" data-xi="' + id + '" aria-label="' + esc((BY[id] || {}).nm || id) + '">' + inner + '</button>'; };
    if (G.x.x3) {
      P.gods.forEach(function (id) { h += it(id, slot(BY[id].stem) + (id === 'd-hoard' ? '<b>' + P.hoard + '</b>' : '')); });
      P.marks.forEach(function (f) { h += it('mark-' + f, slot('mark-' + f)); }); P.gifts.forEach(function (n) { h += it('gift-' + n, slot('gift-' + n) + '<b>-' + n + '</b>'); });
    }
    return h ? '<span class="xcol">' + h + '</span>' : '';
  }
  function thing(id) {
    var k = id.split('-'), d = BY[id];
    if (k[0] === 'mark') { UI.peek('<h3>' + TT.FAM[k[1]].nm + ' mark</h3><p>Builds the great shrine of this family free in Age III. You keep the mark.</p>'); return; }
    if (k[0] === 'gift') { UI.peek('<h3>Gift</h3><p>Once: ' + k[1] + ' coins off the price of a god.</p>'); return; }
    UI.peek('<div class="pkh">' + slot(d.stem, 'pka g') + '<div><h3>' + esc(d.nm) + '</h3></div></div><p>' + esc(d.text) + '.</p>');
  }

  // ---- the questions. t: the title, s: the line under it, y(v): [picture, name, words] of an answer. board: the answers are tapped on the table
  var steps = function (v) { return v === 0 ? 'Middle' : Math.abs(v) + (v > 0 ? ' toward ' : ' from ') + (v > 0 ? 'rival' : 'you'); };
  var card = function (v) { var c = BY[v]; return [c.stem, c.nm, UI.cap(UI.describe(c))]; }, wonder = function (v) { return [BY[v].stem, BY[v].nm, UI.cap(UI.wtx(BY[v].text))]; }, god = function (v) { return [BY[v].stem, BY[v].nm, BY[v].text]; };
  var marker = function (v) { return ['coin', (v.slice(-1) === '1' ? '5' : '2') + ' coins', 'Marker on ' + (v[0] === '0' ? 'the rival\'s' : 'your') + ' side']; };
  var ASK = {
    place: { t: 'Choose a god', s: 'Pick one, then a place for it.' },
    copy: { t: 'Copy a symbol', s: 'Which rival symbol counts for you too?', y: card },
    take: { t: 'Take a card', s: 'It moves to your city.', y: card },
    sweep: { t: 'Throw away any card', s: 'Tap any card of the pyramid.', board: 1 },
    unmake: { t: 'Undo a wonder', s: 'The card under it is thrown away.', y: wonder },
    mend: { t: 'Raise a wonder free', s: 'Which one?', y: wonder }, mendcard: { t: 'Under which card?', s: 'It does nothing else.', y: card },
    claim: { t: 'Take a rival wonder', s: 'You can raise it later.', y: wonder },
    guard: { t: 'Place the barrier', s: 'The pawn stops in front of it, once.', y: function (v) { return [null, steps(v), '']; }, grid: 1 },
    lootout: { t: 'Remove a war marker', s: 'It leaves the game unused.', y: marker }, lootuse: { t: 'Use a war marker', s: 'The rival loses these coins now.', y: marker },
    door: { t: 'Call one of these free', s: 'The others go back, face down.', y: god }, house: { t: 'Call one of these free', s: 'The others go back, face down.', y: god },
    family: { t: 'Look at one family', s: 'You see all its gods, then call one free.', y: function (v) { return ['mark-' + v, TT.FAM[v].nm, '']; } },
    order: { t: 'Which god goes on top?', s: 'Nobody else sees them.', y: god }
  };
  function board(G) { var q = G && G.pend[0]; return !!(q && q.type === 'ask' && ASK[q.k].board); }
  function ask(p, q) {
    var G = U.G, a = ASK[q.k], V = E.validMoves(G).map(function (m) { return m.v; }), acts = $('acts'), hp = U.hintShow && UI.hint(), hv = hp && hp.t === 'ans' ? hp.v : null, h = ''; $('msg').textContent = a.t; UI.instr(p, a.s);
    if (a.board) { acts.innerHTML = ''; return; }
    if (q.k === 'place') {
      var gods = V.map(function (v) { return v.split('@')[0]; }).filter(function (x, i, L) { return L.indexOf(x) === i; }), at = V.filter(function (v) { return v.split('@')[0] === gods[0]; }).map(function (v) { return +v.split('@')[1]; }); if (gods.indexOf(U.askPick) < 0) U.askPick = hv ? hv.split('@')[0] : gods[0];
      h = '<div class="picker">' + gods.map(function (id) { var y = god(id); return '<button class="tk' + (U.askPick === id ? ' arm' : '') + '" data-askpick="' + id + '">' + slot(y[0]) + '<b>' + esc(y[1]) + '</b><small class="ds">' + esc(y[2]) + '</small></button>'; }).join('') + '</div><p class="askp">Your price in Age II:</p><div class="ats">' + at.map(function (i) { return '<button class="btn' + (hv === U.askPick + '@' + i ? ' hint' : ' alt') + '" data-ans="' + i + '" data-at="1" aria-label="Place at price ' + TT.PLACES[i][p] + '">' + coin(TT.PLACES[i][p]) + '<small>rival ' + TT.PLACES[i][1 - p] + '</small></button>'; }).join('') + '</div>';
    } else h = '<div class="' + (a.grid ? 'askg' : 'picker') + '">' + V.map(function (v, i) { var y = a.y(v, q, G), on = U.askArm === i; return '<button class="' + (a.grid ? 'btn alt' : 'tk') + (on ? ' arm' : '') + (hv === v ? ' hint' : '') + '" data-ans="' + i + '">' + (y[0] ? slot(y[0]) : '') + '<b>' + esc(y[1]) + '</b>' + (y[2] ? '<small class="ds">' + esc(y[2]) + '</small>' : '') + (on ? '<small class="go">Tap again to choose it</small>' : '') + '</button>'; }).join('') + '</div>';
    acts.innerHTML = h; UI.fillArt(acts); row();
  }
  function answer(i, at) {
    var G = U.G, V = E.validMoves(G), v; if (at) { v = U.askPick + '@' + i; U.askPick = null; UI.step({ t: 'ans', v: v }); return; }
    if (U.askArm !== i) { U.askArm = i; UI.snd('tick'); UI.dock(); return; } U.askArm = null; UI.step(V[i]);
  }
  // a tap on the table; true = it was ours
  function click(q, t) {
    var b;
    if (q('[data-boxes]')) { panel(); return true; }
    if (!U.G && (q('[data-peekx]') || t.id === 'peek')) { $('peek').hidden = true; return true; }   // on the title there is no game yet
    if ((b = q('[data-box]'))) { flip(b.dataset.box); panel(); var l = $('boxl'); if (l) l.textContent = label(); return true; }
    if (!U.G || !U.G.x) return false; var G = U.G;
    if ((b = q('[data-callgod]'))) { $('peek').hidden = true; if (mayCall()) { var use = b.dataset.use ? b.dataset.use.split(',').map(Number) : null; UI.step(use ? { t: 'god', g: +b.dataset.callgod, use: use } : { t: 'god', g: +b.dataset.callgod }); } return true; }
    if ((b = q('[data-askpick]'))) { U.askPick = b.dataset.askpick; UI.snd('tick'); UI.dock(); return true; }
    if ((b = q('[data-ans]'))) { if (UI.canAct()) answer(+b.dataset.ans, b.dataset.at); return true; }
    if (q('[data-see]')) { seeAge(); return true; }
    if ((b = q('[data-gp]'))) { var i = +b.dataset.gp, k = G.pend[0]; if (k && k.k === 'place' && UI.canAct() && !G.gods.place[i]) answer(i, 1); else godWindow(i); return true; }
    if ((b = q('[data-xi]'))) { thing(b.dataset.xi); return true; }
    if (board(G) && UI.canAct() && (b = q('#pyr .card:not(.taken)'))) { var c = +b.id.slice(1); if (U.askArm !== c) { U.askArm = c; UI.snd('tick'); UI.renderPyr(); UI.instr(E.sideToAct(G), 'Tap it again to throw it away.'); return true; } U.askArm = null; UI.step({ t: 'ans', v: c }); return true; }
    return false;
  }

  // ---- telling a move
  function say(e, who, verb) {
    var c = e.id && BY[e.id], w = e.w && BY[e.w], me = who(e.p), v = function (a, b) { return ' ' + verb(e.p, a, b) + ' '; };
    switch (e.k) {
      case 'mark': return me + v('take', 'takes') + 'a ' + TT.FAM[e.fam].nm.toLowerCase() + ' mark.';
      case 'gift': return me + v('take', 'takes') + 'a gift: ' + e.n + ' coins off a god.';
      case 'placed': return me + v('place', 'places') + 'a ' + TT.FAM[e.fam].nm.toLowerCase() + ' god, face down.';
      case 'god': return me + v('call', 'calls') + c.nm + (e.free ? ', free.' : '.');
      case 'copy': return me + v('copy', 'copies') + 'the symbol of ' + c.nm + '.';
      case 'take': return me + v('take', 'takes') + c.nm + ' from the other city.';
      case 'sweep': return c ? c.nm + ' is thrown away.' : 'A face-down card is thrown away.';
      case 'unmake': return w.nm + ' is undone.';
      case 'claim': return me + v('take', 'takes') + 'the wonder ' + w.nm + '.';
      case 'guard': return 'A barrier stands on the war track.';
      case 'held': return 'The barrier stops the war pawn and is gone.';
      case 'lootout': return 'A war marker leaves the game.';
      case 'siege': return 'The push costs ' + (verb(1 - e.p, 'you', 'the rival')) + ' ' + UI.plural(e.n, 'coin') + '.';
    }
    return '';
  }
  // where the eye should go
  function spot(e) { return e.k === 'god' && e.g != null || e.k === 'placed' ? document.querySelector('[data-gp="' + e.g + '"]') : e.k === 'guard' || e.k === 'held' || e.k === 'lootout' ? $('mil') : $('s' + e.p); }
  function intent(G, p, m, nm) {
    if (m.t === 'god') return nm + ' calls on ' + BY[G.gods.place[m.g]].nm + '.';
    return nm + ' thinks about it.';
  }
  function track() { var G = U.G, m = $('mil'), b = $('guard'); if (!m) return; if (G.guard == null) { if (b) b.remove(); return; } if (!b) { b = document.createElement('i'); b.id = 'guard'; b.setAttribute('aria-label', 'Barrier'); m.appendChild(b); } b.style.left = 100 * (G.guard + 9.5) / 19 + '%'; }

  // ---- the coach: one short window the first time a new thing matters
  var TIPS = [
    ['x3-marks', function (G) { return G.x.x3 && G.phase === 'play' && G.age === 1; }, 'Marks on hidden cards', 'Free a card with a mark and it is yours: you choose a god for the row above. Low prices on the left are yours.', '#gods'],
    ['x3-call', function (G) { return G.x.x3 && G.phase === 'play' && G.gods.up; }, 'The gods are awake', 'On your turn you may call a god instead of taking a card. Tap one to see its price.', '#gods'],
    ['x3-shrine', function (G) { return G.x.x3 && G.age === 3; }, 'Great shrines', 'No guilds this time. One great shrine scores 5, two 12, three 21. A mark of its family builds it free.', '#pyr']
  ];
  function coach() {
    var G = U.G; if (G.pend.length || U.first || U.tut) return;
    for (var i = 0; i < TIPS.length; i++) { var t = TIPS[i], k = 'tt_tip_' + t[0], seen; try { seen = localStorage.getItem(k); } catch (e) { seen = 1; } if (seen || !t[1](G)) continue; try { localStorage.setItem(k, '1'); } catch (e) { } UI.peek('<h3>' + t[2] + '</h3><p>' + t[3] + '</p>'); return; }
  }

  // ---- the pages of the rules book (rules.js), 90 words at most; they can be read before a box is switched on
  function pages() {
    var pic = function (stem) { return function () { return TTA.url(stem); }; }, row = function (stem, b, t) { return ['row', pic(stem), b, t]; }, L = function (t) { return ['line', t]; };
    var gods = function (id, title, a, b) { return { id: id, title: title, blocks: TT.GODS.slice(a, b).map(function (g) { return row(g.stem, g.nm, g.text + '.'); }) }; };
    return [
      { id: 'x3', title: 'Box: The High Gods', blocks: [L('An add-on box. Switch it on under <b>Add-on boxes</b> on the title.'),
        row('mark-war', 'Family marks', 'Five of ten lie on hidden cards of Age I before the wonders are chosen.'),
        ['step', 'Free such a card and you take its mark first.'], ['step', 'Look at the top two gods of that family. Put one face down on an empty place.'], ['step', 'The other goes back on top. Then the card turns.'],
        row('d-door', 'Age II', 'The Open Door fills the last place and all gods are shown.')] },
      { id: 'x3call', title: 'Calling a god', blocks: [L('From Age II you may call a god <b>instead of taking a card</b>.'),
        ['table', [['Place', '1', '2', '3', '4', '5', '6'], ['You pay', '3', '4', '5', '6', '7', '8'], ['The rival', '8', '7', '6', '5', '4', '3']]],
        row('gift-3', 'Gifts', 'Three lie on hidden cards of Age II, worth 2, 3 and 4 coins off a god. Each works once and gives no change.'),
        L('The Open Door costs double. A god may be called even when it can do nothing.')] },
      { id: 'x3shrine', title: 'Great shrines', blocks: [row('s-civic', 'No guilds', 'Three of five great shrines are in Age III instead.'), ['table', [['Shrines you own', 'Points'], ['1', '5'], ['2', '12'], ['3', '21']]],
        row('mark-civic', 'Your mark', 'Builds the shrine of its family free, like a chain. You keep the mark.'),
        L('Two more wonders and three more tokens join the draw. Still only 7 wonders: the eighth leaves the game, even if one is undone later. One player may own more than four.')] },
      gods('x3learn', 'Gods of learning and trade', 0, 6), gods('x3civic', 'Gods of civic life and works', 6, 12), gods('x3war', 'Gods of war, and the Door', 12, 16),
      { id: 'x3fine', title: 'Gods: the fine points', blocks: [row('d-hoard', 'The Hoard Keeper', 'His coins cannot be lost. They are spent after your own.'), row('d-sentinel', 'The barrier', 'Stops the pawn before its space, once. It may stand on a capital.'), row('d-sapper', 'War markers', 'The one you use always works against the rival, whichever side it lay on.'), row('d-star', 'Symbols of gods', 'They count for a pair and for six different ones.'), row('d-sweeper', 'The Sweeper', 'A gift on the card is thrown away with it.')] }
    ];
  }
  function backOf(c) { return c.shrine ? { k: 'shrine', nm: 'Shrine', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-6 10 6zM4 10h3v8H4zM10.500 10h3v8h-3zM17 10h3v8h-3zM2 19h20v3H2z"/></svg>' } : null; }
  return { ASK: ASK, init: init, chosen: chosen, label: label, row: row, city: city, ask: ask, board: board, click: click, say: say, spot: spot, intent: intent, track: track, coach: coach, pages: pages, badge: badge, backOf: backOf };
})();
