// Nine Sleepers info sheets: every piece on the table explains itself, at any moment. Order: picture, name, what it does, its cards, "Now:", at most one button.
// U.info(el, action, anyCard): opens the sheet for a table element; returns false when the element is not a piece with a sheet. Opening and closing never touch the game state.
(function () {
  var U = window.EDUI, H = U.h, E = ED.ETERNALS;
  var pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  function cards(cs, back) { return '<div class="hrow">' + cs.map(function (c) { return H.cardHTML(c, 0, 0, 56, 78, { cls: 'seen', nocap: 1, back: back }).replace('data-cid', 'data-z'); }).join('') + '</div>'; }
  function sheet(o, action) {
    var w = H.win((o.pic ? '<div class="spic">' + o.pic + '</div>' : '') + '<h3>' + o.name + '</h3>' + (o.rows || []).map(function (r) { return '<p>' + (r[0] ? '<b>' + r[0] + '</b> ' : '') + r[1] + '</p>'; }).join('') + (o.html || '') +
      (o.now ? '<p class="now"><b>Now:</b> ' + o.now + '</p>' : '') + (action ? '<button class="btn big" data-do="1">' + action.label + '</button>' + (action.alt ? '<button class="btn big" data-alt="1">' + action.alt.label + '</button>' : '') : ''), 'sheet');
    if (action && action.alt) w.querySelector('[data-alt]').addEventListener('click', function () { H.closeWin(); action.alt.go(); });
    if (action) w.querySelector('[data-do]').addEventListener('click', function () { H.closeWin(); action.go(); });
    return true;
  }
  function G() { return U.view || U.G; }
  function blocked(id) {   // cards of my hand this curse blocks (not the one I am playing right now)
    var cu = E[id].curse, p = U.pend || {}, m = (p.opts || [])[0] || {}, gone = [m.card];
    return G().seats[U.me].hand.filter(function (c) { return gone.indexOf(c.id) < 0; }).filter(function (c) { return cu.prism ? c.k === 'p' : (c.k === 'n' || c.k === 's') && ((cu.n && cu.n.indexOf(c.n) >= 0) || (cu.c && c.c.some(function (x) { return cu.c.indexOf(x) >= 0; }))); });
  }
  function list(cs) { return cs.map(H.cname).join(', '); }
  function fits(r) { return G().seats[U.me].hand.filter(function (c) { return ED.fieldOk(G(), c, r, false) || ED.fieldOk(G(), c, r, true); }); }
  var POWER = {
    heart: 'All spent Favors come back.',
    crown: 'A crown. Put it on the Crown stand: the third crown there wins a Star.', lantern: 'Everyone shows their hand until the next player has played.', bones: 'You get back one spent Favor.',
    brew: 'Make any unused Gem without paying cards, but not 1·5·9.', mirror: 'A Prism from the Used pile goes back on the Prism pile.', maze: 'Swap it with any card on the rows. It stays there as a Prism, that card comes to your hand.',
    coil: 'Take any two cards from the River into your hand.', dust: 'Draw 3 cards from any decks, yours or your teammates’.'
  };
  U.powers = POWER;
  // Bright, Drift and Clay Sleepers: a help or one effect in place of a curse
  function later(id, w, r, a) {
    var g = G(), L = E[id], cs = ED.eternalDeck(id), HELP = { two: 'Everybody may play one or two cards a turn, on rows or into the River.', colour: 'Two cards of one colour may lie side by side, never three.', four: 'Everybody draws back to 4 cards.', number: 'Two equal numbers may lie side by side, never three. Up and Down rows still need higher or lower.' };
    var ONCE = { snow: 'Every player loses the top card of their deck.', eye: 'The last two cards leave the rows, the top row first.', pond: 'One Prism leaves the River pile.', clay: 'It takes the Gem of the first Sleeper that has one. That curse is on again.' };
    return sheet({ pic: H.eternalHTML(id, 0, 0, 140, 190, { gem: w >= 0 && g.woke[w].gem, mood: w >= 0 && !g.woke[w].gem ? 'grump' : '' }).replace('data-eid', 'data-z').replace('data-fly', 'data-y'), name: L.name, rows: [L.help ? ['Help while awake:', HELP[L.help]] : L.once ? ['Once, when it wakes:', ONCE[L.once]] : ['When it wakes:', 'it brings a Gem for a Sleeper that is awake.'], ['Its 8 cards:', cs.length ? '' : 'nobody knows them. They come from the Drift deck: 1 to 9 in four colours' + (g.level === 'pro' ? '.' : ' and four Prisms.')]], html: cs.length ? cards(cs) : '',
      now: w < 0 ? 'asleep.' + (r >= 0 ? ' ' + pl(ED.openSpaces(g.rows[r]), 'more card') + ' to fill its row.' : '') : g.woke[w].gem ? 'awake, a Gem lies on it.' + (L.help ? ' Its help has stopped.' : '') : 'awake.' + (L.help ? ' Its help is on. It needs no Gem.' : ' Nothing is blocked.') }, a);
  }
  function starFor(i) { return i <= 2 ? 'g13' : i <= 5 ? 'g46' : null; }

  var S = {
    sleeper: function (id, a) {
      var g = G(), w = -1, r = -1, now; g.woke.forEach(function (x, i) { if (x.id === id) w = i; }); g.rows.forEach(function (row, i) { if (row.et.indexOf(id) >= 0) r = i; });
      if (E[id].help || E[id].once || /^c\d/.test(id)) return later(id, w, r, a);
      var bl = blocked(id), hit = bl.length ? pl(bl.length, 'card') + ' in your hand (' + list(bl) + ')' : 'none of your cards';
      if (a && w < 0) now = 'wake it and get these 8 cards. From then on its curse blocks ' + hit + '.';
      else if (a) now = 'the Gem stops this curse, which blocks ' + hit + '.' + (starFor(w) && !g.stars[starFor(w)] ? ' It also wins a Star.' : '');
      else if (w < 0) { var n = r >= 0 ? ED.openSpaces(g.rows[r]) : 0; now = (n ? 'asleep. ' + pl(n, 'more card') + (n === 1 ? ' fills' : ' fill') + ' its row. ' : 'the row is full. ') + 'Who fills it wakes one Sleeper and gets its 8 cards. Its curse would block ' + hit + '.'; }
      else if (g.woke[w].gem) now = 'awake, and a Gem stopped its curse. Nothing is blocked.';
      else { var st = starFor(w); now = 'awake as number ' + (w + 1) + '. The curse is on and blocks ' + hit + '. A Gem stops it' + (st && !g.stars[st] ? ' and wins a Star' : '') + '.'; }
      return sheet({ pic: H.eternalHTML(id, 0, 0, 140, 190, { gem: w >= 0 && g.woke[w].gem, mood: w >= 0 && !g.woke[w].gem ? 'grump' : '' }).replace('data-eid', 'data-z').replace('data-fly', 'data-y'), name: E[id].name,
        rows: [['Curse once awake:', H.curseText(id)], ['Power card:', E[id].ab === 'crown' && g.stage ? 'A crown. It gives the Star Bonus of this chapter.' : g.mode === 'practice' ? 'not used in Practice.' : E[id].ab ? POWER[E[id].ab] : 'none, it has 8 other cards.'], ['Its 8 cards:', '']],
        html: cards(ED.eternalDeck(id).sort(function (x, y) { return (x.n || 0) - (y.n || 0); })), now: now }, a);
    },
    gem: function (rec) {
      var g = G(), hand = g.seats[U.me].hand, sel = U.sel.map(H.hcard), ms = H.moves().filter(function (m) { return m.t === 'gem' && m.rec === rec; }), n = ED.RECIPES[rec].n, ex = { any2: [[2, 'red'], [6, 'blue']], any3: [[2, 'red'], [6, 'blue'], [4, 'red']], col3: [[2, 'green'], [5, 'green'], [8, 'green']], dif3: [[2, 'red'], [5, 'blue'], [8, 'yellow']], n19: [[9, 'purple']], pair: [[4, 'red'], [4, 'blue']], trip: [[4, 'red'], [4, 'blue'], [4, 'green']], r159: [[1, 'red'], [5, 'blue'], [9, 'yellow']] }[rec], now;
      if (g.used[rec]) now = 'made. Each recipe works once.';
      else if (!ED.gemTargets(g).length) now = g.woke.length ? 'every awake Sleeper already has a Gem.' : 'no Sleeper is awake yet, so no Gem is needed.';
      else if (sel.length && !ED.recipeFor(g, rec, sel)) now = 'your picked ' + (sel.length > 1 ? 'cards do' : 'card does') + ' not fit. It needs ' + H.REC_NEED[rec] + '.';
      else if (ms.length) now = 'you can make it with ' + list(ms[0].cards.map(H.hcard)) + '. Pick ' + (n > 1 ? 'them' : 'it') + ', then tap this recipe.';
      else now = 'your hand does not fit. It needs ' + H.REC_NEED[rec] + '.';
      return sheet({ name: 'Gem: ' + H.REC_LABEL[rec], html: '<p>For example:</p>' + cards(ex.map(function (x, i) { return { id: 'x' + i, k: 'n', n: x[0], c: [x[1]] }; })), rows: [['', H.REC_HELP[rec] + ' The cards go to the River. The Gem stops the curse of one awake Sleeper.']], now: now });
    },
    row: function (r) {
      var g = G(), row = g.rows[r], k = ED.ruleOf(row), n = ED.openSpaces(row), f = row.closed ? [] : fits(r), bonus = ['the Any card: any order on another row for one lap', 'all Favors come back', g.stage === 'F' ? 'the Egg: a Star, and the Old Wyrm’s cards' : 'a Star'][r], rows = [['Rule:', k === 'ghost' ? { keep: 'Each card higher, all one colour. Purple stands in for it.', mist: 'All the same number. Never the same colour side by side.', thorn: 'All one colour, neighbours at least 3 apart. Purple stands in.', fair: 'Any order. Everybody may play one or two cards a turn.' }[row.ghost] : ED.RULES[k].how], ['Always:', k === 'ghost' && row.ghost !== 'fair' ? 'the next rule turns up when a Sleeper wakes here.' : 'side by side, never the same colour or number.']];
      if (row.stack) rows.push(['Changing row:', 'a pile of four rules. Each time a Sleeper wakes here the next one turns up.']);
      rows.push(['Fill it:', row.et.length ? 'one of its Sleepers wakes, the cards are cleared and the row gets one space longer.' : 'the last time. The row closes and gives ' + bonus + '.']);
      return sheet({ pic: '<div class="plaque big">' + H.rulePic(k) + '</div>', name: H.ruleName(row), rows: rows, now: row.closed ? 'filled four times and closed. Its cards stay.' : 'lap ' + (row.lap + 1) + ' of 4, ' + pl(n, 'free space') + '. ' + (f.length ? 'From your hand fits: ' + list(f) + '.' : 'None of your cards fits here.') });
    },
    river: function () { var g = G(); return sheet({ name: 'River', rows: [['', 'Any card can go here, also a cursed one. Cards that pay for a Gem land here too.'], ['The 5th card:', 'you get a Prism and the River is emptied.'], ['Danger:', 'when it fills and no Prism is left, the Last Light goes out and we all lose.']], now: pl(g.river.length, 'card') + ' of 5 in it, ' + (g.level === 'pro' ? pl(g.bonus.length, 'card') + ' (purple 1, 5, 9 or a Prism)' : pl(g.bonus.length, 'Prism')) + ' left.' + (g.wyrm ? ' The Old Wyrm keeps the Last Light safe.' : '') }); },
    prism: function () { var g = G(); return sheet({ pic: H.cardHTML({ id: 'q', k: 'p' }, 0, 0, 84, 116, { nocap: 1 }).replace('data-cid', 'data-z'), name: 'Prism cards', rows: [['', 'A Prism fits on any row. After it the next card may touch any colour, but the numbers must still leave room: after 7 and a Prism, only 9 can follow on the Up row.'], ['In a Gem:', 'it is any number and any colour.'], ['Under the last one', 'lies the Last Light. Taking it loses the game.']], now: g.bonus.length + ' left. The River holds ' + g.river.length + ' of 5 cards.' }); },
    used: function () { var g = G(), d = g.discard, p = d.filter(function (c) { return c.k === 'p'; }).length; return sheet({ name: 'Used cards', rows: [['', 'Cards from cleared rows, a full River and played powers. They do not come back.' + (p ? '' : ' Only Mirrorveil’s power can bring back a Prism from here.')]], html: d.length ? '<p>The last ones:</p>' + cards(d.slice(-5)) : '', now: pl(d.length, 'card') + (p ? ', among them ' + pl(p, 'Prism') + '. Mirrorveil’s power can bring one back' : '') + '.' }); },
    favor: function () { var g = G(); return sheet({ pic: '<div class="fpic">' + H.svg('<path d="M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z"/>') + '</div>', name: 'Favor', rows: [['', 'One Favor lets you give one card from your hand to a teammate. That is your whole turn.'], ['Why:', 'a teammate with no card on their turn loses the game for all.']], now: g.favors + ' of 3 left. ' + (g.favors ? 'Pick a card, then tap a teammate.' : 'Rattlebones or a finished middle row brings them back.') }); },
    crown: function () { var g = G(); return sheet({ name: 'Crown stand', rows: [['', 'The power cards of the top row’s Sleepers are crowns. Three crowns here win a Star.']], html: g.crown.length ? cards(g.crown) : '', now: g.crown.length + ' of 3' + (g.seats[U.me].hand.some(function (c) { return c.ab === 'crown'; }) ? '. You hold a crown: pick it and tap here.' : '.') }); },
    stars: function (one) {
      var g = G(), g13 = g.woke.slice(0, 3), g46 = g.woke.slice(3, 6), say = { g13: g13.length ? 'Sleepers 1 to 3: ' + g13.map(function (w) { return E[w.id].name; }).join(', ') : 'nobody is awake yet', g46: g.woke.length > 3 ? g46.map(function (w) { return E[w.id].name; }).join(', ') : g.woke.length + ' awake, needs a 4th', e9: g.woke.length + ' of 9 awake', r159: g.used.r159 ? 'made' : 'not made yet', lap4: 'filled ' + g.rows[2].lap + ' of 4 times', crown3: g.crown.length + ' of 3 crowns', rstar: 'not made yet', egg: 'filled ' + g.rows[2].lap + ' of 4 times' };
      var how = { g13: 'A Gem on the 1st, 2nd or 3rd Sleeper awake', g46: 'A Gem on the 4th, 5th or 6th Sleeper awake', e9: 'All nine Sleepers awake', r159: 'The Gem made of a 1, a 5 and a 9', lap4: 'The ' + U.clear.third(g) + ' filled a 4th time', crown3: 'Three crowns on the Crown stand', rstar: 'Two green 3 and three 8 in the River', egg: 'The bottom row filled a 4th time: the Egg opens' };
      return sheet({ name: 'Stars: ' + ED.nStars(g) + (g.stage ? '' : ' of 4'), rows: [['', g.stage === 'F' ? 'Four of these bring a Key. Each brings a Doorkeeper card.' : g.stage === 'E' ? 'Star 1: stones. Star 2: all tasks open. Later ones: all hands shown.' : g.stage ? 'Here a Star does not win. Each one brings a card for your hand.' : g.plus ? 'At Dusk all four are needed.' : 'Win any 4 of these 6 together, before anyone has no card on their turn.']], html: '<ul class="slist">' + Object.keys(how).filter(function (k) { return ED.starSet(g)[k]; }).map(function (k) { return '<li class="' + (g.stars[k] ? 'lit' : '') + (k === one ? ' one' : '') + '">' + H.starIcon(g.stars[k]) + '<span><b>' + how[k] + '</b><br>' + (g.stars[k] ? 'Done.' : 'Open: ' + say[k] + '.') + '</span></li>'; }).join('') + '</ul>' });
    },
    mate: function (s, a) {
      var g = G(), M = g.seats[s], open = g.solo || g.reveal >= 0 && g.turn - g.reveal <= 1, out = M.discs.filter(function (x) { return x != null; }), left = M.hand.length + M.deck.length;
      return sheet({ name: H.NAMES[s], html: '<p>' + (open ? g.solo ? 'All hands are open:' : 'All hands are shown now:' : 'The hand is hidden. Nobody may say their cards.') + '</p>' + cards(M.hand, !open), rows: [['No card on ' + H.NAMES[s] + '’s turn:', g.np > 2 ? 'we all lose.' : 'we both lose.'], ['Signal stone:', out.length ? H.NAMES[s] + ' wants to play on ' + out.map(function (x) { return x === 3 ? 'the River' : 'the ' + H.ruleName(g.rows[x]); }).join(' and ') + ' next.' : 'not on the table: no plan shown.']].concat(U.first && U.first.stage ? [['In this first game', H.NAMES[s] + ' is your teacher and knows the order of the cards.']] : []),
        now: pl(left, 'card') + ' left in all (' + M.deck.length + ' in the deck). ' + (left <= 3 ? 'That is little: wake a Sleeper with them or give a card.' : '') + (a ? ' Giving a card is your whole turn' + (g.favors ? ' and costs 1 of ' + g.favors + ' Favors.' : '.') : g.favors ? '' : ' No Favor left, so you cannot give a card.') }, a);
    },
    deck: function () { var M = G().seats[U.me]; return sheet({ name: 'Your cards', rows: [['No card on your turn:', G().np > 2 ? 'we all lose.' : 'we both lose.'], ['', 'After your turn you draw back to 3 cards. Waking a Sleeper puts its 8 cards under this deck.']], now: M.deck.length + ' cards in the deck, ' + M.hand.length + ' in your hand.' }); },
    line: function () { var g = G(); return sheet({ name: 'Waking line', rows: [['', 'Sleepers come here in the order they wake. Until a Gem covers it, each one’s curse blocks cards from the rows.']], now: g.woke.length + ' of 9 awake, ' + ED.gemTargets(g).length + ' with an open curse.' }); },
    card: function (c, by) {
      var t = c.k === 'n' ? (c.c.length > 1 ? 'Two colours: tap it again in your hand to turn it. The colour that touches the neighbour counts.' : 'A number card. On a row its neighbours need another colour and another number.') : c.k === 'p' ? 'Fits on any row. In a Gem it is any number and colour.' : c.k === 'camp' ? 'It frees this row: any order until it is cleared. It counts as a Prism.' : c.k === 's' ? 'A skull. It goes on a row, never beside its own colour. Then a number of its colour, or a Prism, may cover it.' : c.k === 'w' ? 'Lay it on a coloured skull. Then a number of any colour may cover it.' : c.k === 'dk' ? { trip: 'Makes the Triple Gem for a Sleeper of your choice.', shuffle: 'All hands are mixed and dealt again.' }[c.dk] : c.ab === 'crown' && G().stage ? 'A crown. Tap Used: it gives the Star Bonus of this chapter.' : POWER[c.ab] + ' Or drop it in the River without its power.';
      return sheet({ pic: H.cardHTML(c, 0, 0, 84, 116, { nocap: 1 }).replace('data-cid', 'data-z'), name: c.k === 'n' ? H.cname(c).replace(/^./, function (x) { return x.toUpperCase(); }) : c.k === 'p' ? 'Prism' : c.k === 'camp' ? 'Any card' : c.k === 's' || c.k === 'w' ? H.cname(c).replace(/^a /, '').replace(/^./, function (x) { return x.toUpperCase(); }) : c.k === 'dk' ? 'Doorkeeper card' : c.ab === 'heart' ? 'Favors' : E[c.of] ? E[c.of].name + '’s power' : 'Power card', rows: [['', t]], now: by || '' });
    }
  };
  U.info = function (t, action, any) {
    if (!t || !t.dataset || !U.G) return false; var d = t.dataset, g = G(), W = { bonus: 'prism', favor: 'favor', crown: 'crown', stars: 'stars', wake: 'line' };
    if (d.seat != null) return S.mate(+d.seat, action);
    if (d.eid && E[d.eid]) return S.sleeper(d.eid, action);
    if (d.sx) return U.stage.sheet(d.sx);
    if (d.rec) return S.gem(d.rec);
    if (d.plaque != null) return +d.plaque === 3 ? S.river() : S.row(+d.plaque);
    if (d.what === 'src') return S.stars(d.src);
    if (W[d.what]) return S[W[d.what]]();
    if (d.use) return S.used();
    if (d.pile != null) return +d.pile !== U.me ? S.mate(+d.pile, action) : S.deck();
    if (d.fc && !U.busy && (any || !U.sel.length)) { var p = d.fc.split(':'), x = g.rows[+p[0]].cards[+p[1]]; return S.card(x.card, 'on the ' + H.ruleName(g.rows[+p[0]]) + ', played by ' + (x.by ? H.NAMES[x.by] : 'you') + '.'); }
    if (any && d.hand) return S.card(H.hcard(d.hand), 'in your hand.');
    if ((any || !U.sel.length) && !U.busy && d.river && !d.cid) return S.river();
    return false;
  };
  U.sheet = S;
})();
