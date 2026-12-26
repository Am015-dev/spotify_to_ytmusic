// Nine Sleepers: "Boxes and cards" (shell/gx-boxes.js): every printed piece, box by box, with its text and the game's own picture.
// book = the printed number of different pieces (coverage.json). Every list comes from the game's tables or from a set-up of the game itself.
// The chapters and modes are chosen under "Chapter and level", so no box has a switch of its own.
(function () {
  var U = window.EDUI, H = U.h, X = U.stage, E = ED.ETERNALS, C4 = ED.SEATC;
  var mk = function (o) { o.seed = 5; return ED.newGame(o); };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var dot = function (t) { return cap(t).replace(/([^.!?])$/, '$1.'); };
  var times = function (n, id) { var a = []; while (n--) a.push(id); return a; };
  var all = function (seats, f) { return [].concat.apply([], seats.map(f)); };
  var CARD = {}, keep = function (kind, c) { var id = kind + ':' + c.id; CARD[id] = c; return id; };
  var g4, gB, gD, gE, gF, gS;
  function sets() {
    if (g4) return;
    g4 = mk({}); gB = mk({ stage: 'B' }); gD = mk({ stage: 'D', players: 3 }); gE = mk({ stage: 'E' }); gF = mk({ stage: 'F' }); gS = mk({ mode: 'story' });
  }
  var FAM = ['Summit', 'Hollow', 'Hearth'], LV = { beginner: 'Beginner', standard: 'Standard', expert: 'Expert', pro: 'Pro' }, EG = { any2: [[2, 'red'], [6, 'blue']], any3: [[2, 'red'], [6, 'blue'], [4, 'red']], col3: [[2, 'green'], [5, 'green'], [8, 'green']], dif3: [[2, 'red'], [5, 'blue'], [8, 'yellow']], n19: [[9, 'purple']], pair: [[4, 'red'], [4, 'blue']], trip: [[4, 'red'], [4, 'blue'], [4, 'green']], r159: [[1, 'red'], [5, 'blue'], [9, 'yellow']] };
  var RULE_IDS = Object.keys(ED.RULES).filter(function (k) { return k !== 'mirror'; }).concat('free').map(function (k) { return 'rule:' + k; });   // the second Any card is the bonus of the top row
  var deck = function (e) { return ED.eternalDeck(e).map(function (c) { return keep('card', c); }); };
  var sl = function (L) { return L.map(function (e) { return 'sl:' + e; }); };
  var group = function (k, l, ids, note) { return { k: k, l: l, ids: ids, note: note }; };
  var GR = {
    'base-a': function () { return [group('s', 'Sleepers', sl([].concat.apply([], ED.FAMILIES.slice(0, 3))))].concat(FAM.map(function (n, i) { return group('d' + i, 'Cards of the ' + n + ' family', all(ED.FAMILIES[i], deck)); }), [
      group('st', 'Starting cards', all(g4.seats, function (S) { return S.hand.concat(S.deck).sort(function (a, b) { return a.n - b.n; }).map(function (c) { return keep('card', c); }); })),
      group('rw', 'Row cards', RULE_IDS, 'Each row lies under one of these cards. The second Any card is the bonus for finishing the top row.'),
      group('rv', 'River Prisms and Last Light', g4.bonus.map(function () { return 'river'; }).concat(g4.lastLight ? 'light:1' : [])),
      group('co', 'Signal stones', all(g4.seats.map(function (S, i) { return i; }), function (i) { return g4.seats[i].discs.map(function () { return 'stone:' + g4.seats[i].color; }); })),
      group('gm', 'Gem recipes', Object.keys(ED.RECIPES).map(function (k) { return 'gem:' + k; })),
      group('sr', 'Stars and Favors', Object.keys(ED.STARS).map(function (k) { return 'star:' + k; }).concat(times(g4.favors, 'favor'))),
      group('pl', 'Player counts', [2, 3, 4].map(function (n) { return 'players:' + n; }))]); },
    'base-b': function () { return [group('g', 'Ghost row cards', Object.keys(ED.GHOST).map(function (k) { return 'ghost:' + k; })), group('p', 'Purple Star cards', gB.purple.map(function (c) { return keep('card', c); })),
      group('k', 'Keys', ED.FAMILIES[1].map(function (e) { return 'key:' + e; })), group('c', 'Stage card', ['stagegem']), group('l', 'Levels', Object.keys(ED.SETUP.A).map(function (k) { return 'level:' + k; }))]; },
    'base-c': function () { return [group('m', 'Mirror row card', ['rule:mirror'])].concat(ED.PUZZLES.map(function (L, i) { return group('p' + i, 'Puzzles of level ' + (i + 1), L.map(function (p, j) { return 'puz:' + i + ':' + j; })); })); },
    'base-d': function () { var F = ED.FAMILIES[3]; return [group('s', 'Bright Sleepers', sl(F)), group('d', 'Their cards', all(F, deck)), group('k', 'Doorkeeper cards', gD.gk.deck.map(function (c) { return keep('card', c); })),
      group('w', 'Blank Skulls', gD.white.map(function (c) { return keep('card', c); })), group('o', 'Last Light and stones', ['light:2', 'disc:hp', 'disc:note'])]; },
    'base-e': function () { var T = gE.seats, E3 = mk({ stage: 'E', players: 3 }), gen = E3.seats.map(function (S) { return S.tasks[2]; }).concat(E3.tpile);   /* the task pile only shows with fewer than four */ return [group('s', 'Drift Sleepers', sl(ED.FAMILIES[4])), group('d', 'Drift deck', gS.drift.map(function (c) { return keep('card', c); })),
      group('t', 'Task cards', T.map(function (S) { return S.tasks[0]; }).concat(T.map(function (S) { return S.tasks[1]; }), gen).map(function (t) { return keep('task', t); }))]; },
    'base-f': function () { return [group('w', 'The Old Wyrm', ['wyrm']), group('o', 'Own places', gF.seats.map(function (S) { return 'own:' + S.color; })), group('k', 'Key Bonus', gF.kb.map(function (k) { return 'kb:' + k; })),
      group('r', 'River recipes', Object.keys(ED.RIVER).map(function (k) { return 'rv:' + k; })), group('h', 'Hand recipes', gF.recipes.map(function (k) { return 'gem:' + k; }))]; },
    'base-plus': function () { return [group('d', 'Dusk stages', Object.keys(X.DUSK).map(function (k) { return 'dusk:' + k; })), group('a', 'Attack card and die', ['attack', 'die'])]; },
    'base-modes': function () { return [group('c', 'Clay Sleepers', sl(['c1', 'c2', 'c3'])), group('s', 'Doorkeeper starting cards', (function () { var S = mk({ dkdeck: [0] }).seats[0]; return S.hand.concat(S.deck).filter(function (c) { return /^dk/.test(c.id); }).sort(function (a, b) { return a.n - b.n; }).map(function (c) { return keep('card', c); }); })()),
      group('r', 'Record sheets', ['sheet:story', 'sheet:titles'])]; }
  };
  // ---------------------------------------------------------------- pictures: the game's own pieces
  var pic = function (h) { return '<span class="edbx">' + h + '</span>'; };
  var cardPic = function (c) { return pic(H.cardHTML(c, 0, 0, 72, 100, { nocap: 0 }).replace('data-cid', 'data-z')); };
  var slPic = function (e) { return pic(H.eternalHTML(e, 0, 0, 100, 136, {}).replace('data-eid', 'data-z').replace('data-fly', 'data-y')); };
  var plaque = function (k, cls) { return '<span class="plaque ' + (cls || '') + '">' + H.rulePic(k) + '</span>'; };
  var num = function (a, i) { return { id: 'x' + i, k: 'n', n: a[0], c: [a[1]] }; };
  var row = function (cs) { return cs.map(function (c) { return H.cardHTML(c, 0, 0, 34, 48, { nocap: 1 }).replace('data-cid', 'data-z'); }).join(''); };
  var stone = function (col, n) { return '<i class="stone" style="width:' + n + 'px;height:' + n + 'px;--w:' + n + 'px;--sc:' + H.COL[col] + '"><b>' + cap(col).charAt(0) + '</b></i>'; };
  var disc = function (inner) { return '<span class="edbx-disc">' + inner + '</span>'; };
  var HEART = '<path d="M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z"/>';
  var EGG = '<path d="M10 1C5 1 3 9 3 12a7 7 0 0 0 14 0c0-3-2-11-7-11z" fill="#fff3d8"/><path d="M3.500 10l3 2 3-2.500 3.500 3 3.500-2" fill="none" stroke="#45292e" stroke-width="1.300"/>';
  var KB = { kprism: { k: 'p' }, kheart: { k: 'ab', ab: 'heart' }, kfree: { k: 'camp' }, kriver: { k: 'p' } };
  function card(id) {
    sets();
    var p = id.split(':'), t = p[0], k = p[1];
    if (t === 'sl') {
      var e = E[k], cs = ED.eternalDeck(k), x = /^c\d/.test(k) ? 'When it wakes it brings a Gem for a Sleeper that is awake.' : e.help ? 'No curse. Its help while awake: ' + dot(e.pow) : e.once ? 'No curse. Once, when it wakes: ' + dot(e.pow) : 'Curse once awake: ' + H.curseText(k);
      return { n: e.name, ty: /^c\d/.test(k) ? 'Clay Sleeper' : e.help ? 'Bright Sleeper' : e.once ? 'Drift Sleeper' : 'Sleeper', face: slPic(k), x: x, foot: [cs.length ? 'Its deck has ' + cs.length + ' cards, listed in this box.' : 'It brings 8 cards of the Drift deck.'].concat(e.ab ? ['Power card: ' + U.powers[e.ab]] : []) };
    }
    if (t === 'card') {
      var c = CARD[id];
      if (c.k === 'ab') return { n: E[c.of].name + '’s power', ty: 'Power card', face: cardPic(c), x: U.powers[c.ab] };
      if (c.k === 'dk') return { n: 'Doorkeeper card', ty: 'Turned up on the Doorkeeper’s turn', face: cardPic(c), x: dot(X.DKN[c.dk]) };
      if (c.k === 'w') return { n: 'Blank Skull', ty: 'Star bonus of chapter D', face: cardPic(c), x: 'Lay it on a coloured skull: then a number of any colour may cover it.' };
      if (c.k === 's') return { n: cap(c.c[0]) + ' skull', ty: /^k/.test(c.id) ? 'Doorkeeper card' : 'Skull card of a Bright deck', face: cardPic(c), x: 'It goes on a row like a number card, but never beside its own colour. A number of its colour laid on it is damage.' };
      if (c.k === 'p') return { n: 'Prism', ty: 'Card', face: cardPic(c), x: 'Fits on any row. In a Gem it is any number and any colour.' };
      return { n: cap(H.cname(c).replace(/^an? /, '')), ty: /^dk/.test(c.id) ? 'Doorkeeper starting card' : /^ps/.test(c.id) ? 'Purple Star card' : /^d[rbgy]\d$/.test(c.id) ? 'Drift card' : /^[sx][rbgy]\d$/.test(c.id) ? 'Starting card' : 'Number card', face: cardPic(c), x: (c.n === 8 ? 'An ' : 'A ') + c.n + ' in ' + c.c.join(' or ') + '. On a row its neighbours need another colour and another number.' };
    }
    if (t === 'rule') return { n: ED.RULES[k].name + ' row', ty: k === 'mirror' ? 'Row card of chapter C' : 'Row card', face: pic(plaque(k, 'edbx-pl')), x: ED.RULES[k].how };
    if (t === 'ghost') { var g = ED.GHOST[k].split(': '); return { n: g[0] + ' row', ty: 'Ghost row card', face: pic(plaque(k, 'edbx-pl')), x: dot(g[1] || g[0]) + (k === 'fair' ? ' Everybody may play one or two cards a turn.' : '') }; }
    if (t === 'river') return { n: 'River Prism', ty: 'Lies on the Last Light', face: cardPic({ id: 'rp', k: 'p' }), x: 'The 5th card in the River brings you the top Prism, and the River is emptied.' };
    if (t === 'light') return { n: k === '1' ? 'Last Light' : 'Second Last Light', ty: k === '1' ? 'Under the River Prisms' : 'For the Doorkeeper', face: pic('<span class="lastlight edbx-ll">' + H.svg('<circle cx="10" cy="10" r="6"/>') + '</span>'), x: k === '1' ? 'When the River fills and no Prism is left, this card is taken and we all lose.' : 'When the Doorkeeper’s deck is empty, the light goes out and we all lose.' };
    if (t === 'stone') return { n: cap(k) + ' signal stone', ty: 'Two for each player', face: pic(stone(k, 56)), x: 'Put it on a row or the River to say you want to play there next. No numbers, no colours.' };
    if (t === 'gem') return { n: 'Gem: ' + H.REC_LABEL[k], ty: 'Gem recipe', face: pic('<span class="edbx-col"><i class="gem edbx-gem"></i><span class="edbx-row">' + row(EG[k].map(num)) + '</span></span>'), x: H.REC_HELP[k] + ' The cards go to the River. The Gem stops the curse of one awake Sleeper.' };
    if (t === 'star') return { n: 'Star', ty: 'One of six', face: pic(H.starIcon(true, 'edbx-big')), x: dot(ED.STARS[k]) + ' Four Stars win chapter A.' };
    if (t === 'favor') return { n: 'Favor', ty: 'Token', face: pic('<span class="fpic">' + H.svg(HEART) + '</span>'), x: 'One Favor lets you give one card from your hand to a teammate. That is your whole turn.' };
    if (t === 'players') { var P = mk({ players: +k }), S = P.seats[0]; return { n: k + ' players', ty: 'Set-up', face: pic('<span class="edbx-row">' + P.seats.map(function (s) { return stone(s.color, 34); }).join('') + '</span>'), x: 'Each player has ' + (S.hand.length + S.deck.length) + ' starting cards. ' + P.recipes.length + ' Gem recipes are in the game.' }; }
    if (t === 'key') return { n: 'Key of ' + E[k].name, ty: 'Key of chapter B', face: pic(disc(H.svg(X.KEY))), x: 'Wake ' + E[k].name + ' and the Key is yours. Four Keys win.' };
    if (t === 'stagegem') return { n: 'Stage card Gem', ty: 'For the Sleeper on the Stage card', face: pic('<i class="gem edbx-gem"></i>'), x: 'Made of ' + Object.keys(ED.BRECIPES).map(function (b) { return ED.BRECIPES[b].name.toLowerCase(); }).join(', or ') + '. The other recipes do not work here.' };
    if (t === 'level') { var sp = ED.SETUP.A[k].split(' ').map(function (s) { return s.slice(0, -1); }); return { n: LV[k], ty: 'Level', face: pic('<span class="edbx-row">' + sp.map(function (s, i) { return plaque(ED.RULES[s] ? s : i ? (s === 'std' ? 'ring' : 'stairs') : 'up', 'edbx-sm'); }).join('') + '</span>'), x: (k === 'pro' ? 'Purple 1, 5 and 9 take the place of the River Prisms. ' : '') + 'Chapter A rows from the top: ' + sp.map(function (s) { return ED.RULES[s] ? ED.RULES[s].name : s === 'std' ? 'a pile of Apart, Ring, Edges and Odd' : 'a pile of four of the eight harder rules'; }).join('; ') + '.' }; }
    if (t === 'puz') { var z = ED.PUZZLES[+k][+p[2]]; return { n: 'Puzzle ' + (+k + 1) + '.' + (+p[2] + 1), ty: 'Puzzle of level ' + (+k + 1), face: pic(X.puzzleHTML(z, 'big')), x: 'Lay these colours on the rows in exactly this shape, not turned.' + (z.indexOf('.') >= 0 ? ' Empty places may hold any card.' : '') }; }
    if (t === 'disc') return { n: k === 'hp' ? 'Doorkeeper strength stone' : 'Doorkeeper reminder stone', ty: 'Stone of the Doorkeeper', face: pic(disc(k === 'hp' ? '<b class="edbx-hp">' + gD.gk.hp + '</b>' : H.svg(H.SKULL, 0, 'sk'))), x: k === 'hp' ? 'Shows how strong the Doorkeeper still is. It starts at ' + gD.gk.hp + ' and goes back there after each Key.' : 'Counts the turns: after every round the Doorkeeper turns up a card.' };
    if (t === 'task') { var tk = CARD[id]; return { n: tk.t === 'num' ? 'Task: play ' + (tk.n === 8 ? 'an ' : 'a ') + tk.n : 'Task: ' + X.taskHTML(tk, 1).replace(/<[^>]+>/g, ''), ty: tk.t === 'start' ? cap(tk.c) + ' start task' : tk.t === 'num' ? 'Number task' : 'Task', face: pic(X.taskHTML(tk, 1)), x: X.taskText(tk) }; }
    if (t === 'wyrm') return { n: 'The Old Wyrm', ty: 'Comes out of the Egg', face: pic(disc(H.svg(EGG))), x: 'Fill the bottom row four times and the Egg opens. The Old Wyrm then lies on the Last Light: the River cannot run dry any more.' };
    if (t === 'own') return { n: cap(k) + ' player’s own place', ty: 'Place in front of one player', face: pic('<span class="slot edbx-slot">' + stone(k, 34) + '</span>'), x: 'You may wake a Sleeper here. Its curse then binds only you, and your stone goes to the four stones.' };
    if (t === 'kb') return { n: 'Key Bonus', ty: 'Chosen with a Key', face: cardPic(Object.assign({ id: k }, KB[k])), x: dot(ED.KEYBONUS[k]) };
    if (t === 'rv') { var v = ED.RIVER[k]; return { n: v.name, ty: 'River recipe of chapter F', face: pic(X.five(v.p)), x: 'When the River holds these five cards you may make this instead of taking a Prism.' }; }
    if (t === 'dusk') return { n: X.STAGES[k].name + ' at Dusk', ty: 'Harder version of chapter ' + k, face: slPic({ A: 'ash', B: 'lantern', C: 'mirror', D: 'wind', E: 'snow' }[k]), x: X.DUSK[k] };
    if (t === 'attack') return { n: 'Doorkeeper attack', ty: 'Dusk card', face: cardPic({ id: 'k', k: 'dk', dk: 'idle' }).replace('Rests', 'Strikes'), x: 'After a Key the Doorkeeper strikes back: roll the die. 1: every deck loses a card. 2: two cards leave the rows. 3: a River Prism is gone. 4: a Gem is gone.' };
    if (t === 'die') return { n: 'Four-sided die', ty: 'Dusk', face: pic('<span class="edbx-die">' + H.svg('<path d="M10 1L19 18H1z" fill="#fff3d8" stroke="#45292e" stroke-width="1.200"/><text x="10" y="15.500" font-size="8" font-weight="700" text-anchor="middle" fill="#45292e">4</text>') + '</span>'), x: 'Rolled when the Doorkeeper strikes back. The game rolls it for you.' };
    var story = k === 'story';
    return { n: story ? 'Story sheet' : 'Title sheet', ty: 'Record sheet', face: pic(disc(H.svg('<path d="M4 2h9l4 4v12H4z" fill="#fff8e6" stroke="#45292e" stroke-width="1.200"/><path d="M6.500 9l1.500 1.500 3-3M6.500 14l1.500 1.500 3-3" fill="none" stroke="#2c8048" stroke-width="1.400"/>'))),
      x: story ? 'Keeps the Solo story: chapters won, growth points, stored cards and what each Clay seat has learned (' + ED.GROW.reduce(function (n, o) { return n + Object.keys(o).length; }, 0) + ' things in all).' : 'Ticks off ' + Object.keys(ED.TITLES).length + ' titles and ' + Object.keys(ED.GOALS).length + ' goals. See “My record”.' };
  }
  var box = function (b, n, d, book, o) { return Object.assign({ b: b, n: n, d: d, book: book, what: 'pieces', inL: 'chapter', inT: 'chosen under “Chapter and level”', groups: function () { sets(); return GR[b](); } }, o || {}); };
  var BX = GXBOX({ open: '[data-bx-open]', card: card, get: function () { return true; }, put: function () { }, save: function () { }, render: function () { },
    title: function () { return !!(window.EDJ && EDJ.title); }, play: function () { var b = document.querySelector('.edj [data-go="quick"]'); if (b) b.click(); },
    boxes: [box('base-a', 'Base box: chapter A and common cards', 'Nine Sleepers to wake, their decks, the row cards and tokens.', 171, { inL: 'always in', inT: 'always on the table', print: 'The printed box also has stage boards and reminder cards. They add no rule and are not counted: here the table and the rules book do their job.' }),
      box('base-b', 'Base box: levels, Keys and chapter B', 'Ghost rows, purple Star cards and four Keys.', 22), box('base-c', 'Base box: chapter C', 'The Mirror row and sixteen puzzles.', 17),
      box('base-d', 'Base box: chapter D', 'The Doorkeeper and the Bright family.', 59), box('base-e', 'Base box: chapter E', 'The Drift family, their deck and the tasks.', 60), box('base-f', 'Base box: chapter F', 'The Egg, your own places and the recipes.', 19),
      box('base-plus', 'Base box: Dusk versions', 'Chapters A to E, harder.', 7, { inL: 'Dusk', inT: 'chosen as the level Dusk' }), box('base-modes', 'Base box: Practice, Solo, story, titles', 'Clay Sleepers, starting cards and record sheets.', 10, { inL: 'mode' })] });
  window.EDBX = BX;
  window.EDBXCARD = card;
})();
