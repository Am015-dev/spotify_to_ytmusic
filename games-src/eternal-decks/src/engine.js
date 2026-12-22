// Nine Sleepers rules engine (REAL-GAME-SPEC.md, rule ids R1..R48, F1..F4, L1..L5 in comments). DOM-free, seeded, JSON-safe state.
// Node: const ED = require('./engine.js'). Page: window.ED.
(function (root) {
  var COLS = ['red', 'blue', 'green', 'yellow', 'purple'];
  var SEATC = ['red', 'blue', 'green', 'yellow'];
  // Sleepers of Stage A (R7, our names). curse: n = blocked numbers, c = blocked colours (a two-colour card with that colour too), prism = Prism cards
  var ETERNALS = {
    ash:    { name: 'Ashwing',      row: 0, curse: { n: [1] },    ab: 'crown', pow: 'Crown stand piece' },
    salt:   { name: 'Saltsinger',   row: 0, curse: { n: [4] },    ab: 'crown', pow: 'Crown stand piece' },
    crown:  { name: 'Hollow Crown', row: 0, curse: { n: [6] },    ab: 'crown', pow: 'Crown stand piece' },
    lantern:{ name: 'Pale Lantern', row: 1, curse: { n: [5, 7] }, ab: 'lantern', pow: 'Everyone shows their hand' },
    bones:  { name: 'Rattlebones',  row: 1, curse: { n: [2, 8] }, ab: 'bones', pow: 'Get back one Favor' },
    brew:   { name: 'Brewmother',   row: 1, curse: { prism: 1 },  ab: 'brew', pow: 'Make a Gem for free' },
    mirror: { name: 'Mirrorveil',   row: 2, curse: { c: ['red'] },   ab: 'mirror', pow: 'A used Prism goes back to the River pile' },
    maze:   { name: 'Mazehorn',     row: 2, curse: { c: ['blue'] },  ab: 'maze', pow: 'Swap with a Field card' },
    coil:   { name: 'Deepcoil',     row: 2, curse: { c: ['green'] }, ab: 'coil', pow: 'Take up to two River cards' },
    // the fourth members of the Summit and Hearth families (F1, F3; the Hollow family's is Night Count, F2)
    count:  { name: 'Night Count',   row: 1, curse: { c: ['purple'] }, ab: null, pow: 'No power card' },
    fox:    { name: 'Foxglove',      row: 0, curse: { n: [9] },        ab: 'crown', pow: 'Crown stand piece' },
    dust:   { name: 'Dustwrap',      row: 2, curse: { c: ['yellow'] }, ab: 'dust', pow: 'Draw 3 cards from any decks' }
  };
  var FAMILIES = [['ash', 'salt', 'crown', 'fox'], ['lantern', 'bones', 'brew', 'count'], ['mirror', 'maze', 'coil', 'dust']];
  // Row rules (R18, L4). Neighbours never share a colour or a number on any of them.
  var RULES = {
    up: { name: 'Up', how: 'Each card must be higher than the one before.' }, down: { name: 'Down', how: 'Each card must be lower than the one before.' }, free: { name: 'Any', how: 'Any order.' },
    apart: { name: 'Apart', how: 'Numbers one step from each other may not touch, like 4 and 5.' }, ring: { name: 'Ring', how: 'Colours go round: red, blue, green, yellow, red. Purple stands in for any of them.' },
    edges: { name: 'Edges', how: 'Only 1, 2, 3, 4, 8 and 9.' }, odd: { name: 'Odd', how: 'Only 1, 3, 5, 7 and 9.' }, even: { name: 'Even', how: 'Only 2, 4, 6 and 8.' },
    stairs: { name: 'Stairs', how: 'Neighbours must be exactly one step apart, up or down.' }, lowring: { name: 'Low Ring', how: 'Only 1 to 5, and colours go round: red, blue, green, yellow.' }
  };
  var STD = ['apart', 'ring', 'edges', 'odd'], EXP = ['down', 'apart', 'ring', 'edges', 'odd', 'even', 'stairs', 'lowring'];
  var ROWS = [['ash', 'salt', 'crown'], ['lantern', 'bones', 'brew'], ['mirror', 'maze', 'coil']];
  var RULE = ['up', 'down', 'free'];
  // Stage B (B3, B4): top row is the Ghost Quarter, four row cards, one face up per lap; middle Hollow, bottom Hearth (B2, DESIGNED)
  var ROWS_B = [['lantern', 'bones', 'brew', 'count'], ['mirror', 'maze', 'coil'], ['ash', 'salt', 'crown']];
  var GHOST = { keep: 'Keep: each number higher, one colour (purple fits any)', mist: 'Mist: the same number, no colour twice in a row',
    thorn: 'Thornwood: one colour (purple fits any), neighbours 3 or more apart', fair: 'Lantern Fair: any order' };
  var BRECIPES = { b4: { name: 'One 4', n: 1 }, b2: { name: 'Any two cards', n: 2 } };   // B7
  var RECIPES = {
    any2: { name: 'Any two cards', n: 2 }, any3: { name: 'Any three cards', n: 3 },
    col3: { name: 'Three of one colour', n: 3 }, dif3: { name: 'Three different colours', n: 3 }, n19: { name: 'One 1 or 9', n: 1 },
    pair: { name: 'A pair', n: 2 }, trip: { name: 'Three of a kind', n: 3 }, r159: { name: 'A 1, a 5 and a 9', n: 3 }
  };
  var STARS_B = { g13: 'Gem on Sleeper 1-3', g46: 'Gem on Sleeper 4-6', e9: 'Ninth Sleeper wakes', r159: 'The 1-5-9 Gem', lap4: 'Bottom row filled a 4th time' };   // B10
  var STARS = { g13: 'Gem on Sleeper 1-3', g46: 'Gem on Sleeper 4-6', e9: 'Ninth Sleeper wakes', r159: 'The 1-5-9 Gem', lap4: 'Bottom row filled a 4th time', crown3: 'Third crown piece' };

  function rng(G) { G.seed = (G.seed * 1103515245 + 12345) >>> 0; return ((G.seed >>> 8) & 0xffff) / 65536; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // R10: the published decks (publisher's own product page, rulebook pictures). Number + colour (r b g y p; by, rg = two colours), P = Prism.
  var DECKS = {
    ash: '3g 6r 6y 7r 8r 8r 9r', salt: '1b 2g 5b 5r 6b 7b 7b', crown: '1y 3r 4g 5y 8y 9y 9y', fox: '1g 1g 2b 3y 6g 7g 8g',
    lantern: '2g 2p 3p 6g 8g 9p P', bones: '1p 3y 4y 4p 7p 9y P', brew: '2b 3p 4b 5p 6p 7b 8p', count: '1r 3b 3g 3y 5r 8r P P',
    mirror: '1by 2g 3by 4by 6by 8by 8g', maze: '1r 2rg 4r 4rg 5rg 9r 9rg', coil: '2by 4b 5y 5by 7y 7by 9by', dust: '1rg 1b 3rg 5b 6rg 7rg 8rg'
  };
  var COLC = { r: 'red', b: 'blue', g: 'green', y: 'yellow', p: 'purple' };
  // the public list of a Sleeper's 8 cards; newGame shuffles them, so the order stays unknown
  function eternalDeck(id) {
    var out = ETERNALS[id].ab ? [{ id: id + '-ab', k: 'ab', ab: ETERNALS[id].ab, of: id }] : [];
    DECKS[id].split(' ').forEach(function (t, j) {
      out.push(t === 'P' ? { id: id + '-' + j, k: 'p' } : { id: id + '-' + j, k: 'n', n: +t[0], c: t.slice(1).split('').map(function (x) { return COLC[x]; }) });
    });
    return out;
  }
  function starter(color, tag) { var a = []; for (var n = 1; n <= 5; n++) a.push({ id: tag + color[0] + n, k: 'n', n: n, c: [color] }); return a; }

  function newGame(o) {
    o = o || {}; var np = o.players || 4;
    var G = { v: 2, level: o.level || 'beginner', gentle: !!o.gentle, gone: [], seed: (o.seed >>> 0) || 1, np: np, turn: 0, cur: 0, seats: [], rows: [], woke: [], river: [], bonus: [], lastLight: true,
      discard: [], crown: [], stars: {}, used: {}, favors: 3, over: null, why: '', log: [], reveal: -1, decks: {}, asks: [], half: null };
    var RW = o.stage === 'B' ? ROWS_B : G.level === 'beginner' ? ROWS : FAMILIES.map(function (f) { var out = Math.floor(rng(G) * 4); return f.filter(function (x, i) { return i !== out; }); });   // F4
    var rules = o.stage === 'B' ? ['ghost', 'down', 'free'] : RULE, stacks = [];
    if (o.stage !== 'B' && G.level === 'standard') stacks[2] = shuffle(G, STD.slice());                                  // L2
    if (o.stage !== 'B' && G.level === 'expert') { var x8 = shuffle(G, EXP.slice()); stacks[1] = x8.slice(0, 4); stacks[2] = x8.slice(4); }   // L3
    for (var r = 0; r < 3; r++) { var R = { rule: stacks[r] ? stacks[r][0] : rules[r], cards: [], et: RW[r].slice(), lap: 0, closed: false, w: (o.stage === 'B' && r === 0 ? 8 : 7) - (G.gentle ? 1 : 0) }; if (stacks[r]) R.stack = stacks[r]; G.rows.push(R); }   // R6, L5
    RW.forEach(function (row) { row.forEach(function (id) { G.decks[id] = shuffle(G, eternalDeck(id)); }); });             // R10
    if (o.stage === 'B') {   // B1, B3, B8
      G.stage = 'B'; G.keys = 0; G.bStage = null; G.bGem = null; G.ghost = shuffle(G, Object.keys(GHOST)); G.rows[0].ghost = G.ghost[0];
      G.purple = []; for (var pn = 1; pn <= 9; pn++) G.purple.push({ id: 'ps' + pn, k: 'n', n: pn, c: ['purple'] });
    }
    for (var i = 0; i < (o.prisms != null ? o.prisms : 3); i++) G.bonus.push({ id: 'rp' + i, k: 'p', river: 1 });     // R8 (journey chapters may set fewer)
    if (o.favors != null) G.favors = o.favors;                                          // R9 (journey chapters may start with fewer)
    G.recipes = np === 3 ? ['col3', 'dif3', 'n19', 'pair', 'trip', 'r159'] : ['any2', 'any3', 'col3', 'dif3', 'n19', 'pair', 'trip', 'r159'];  // R5, R30
    for (var s = 0; s < np; s++) {
      var deck = shuffle(G, starter(SEATC[s], 's'));                                    // R2
      if (np === 2) deck = deck.concat(shuffle(G, starter(SEATC[s + 2], 'x')).slice(3));  // R4
      G.seats.push({ color: SEATC[s], hand: deck.slice(0, 3), deck: deck.slice(3), discs: [null, null], ai: s > 0 });
    }
    G.cur = (o.first || 0) % np;
    return G;
  }

  var findIn = function (a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return i; return -1; };
  function cardCols(card, flip) { if (card.k !== 'n') return []; return flip ? card.c.slice().reverse() : card.c; }
  function isPrism(card) { return card.k === 'p' || card.k === 'ab' || card.k === 'camp'; }   // on the Field a Mazehorn (R40) and the Hearth bonus card (R26) count as Prisms
  function curseHolders(G) { var a = G.woke.slice(); if (G.bStage) a.push({ id: G.bStage, gem: G.bGem, stage: 1 }); return a; }   // B6
  function activeCurses(G) { return curseHolders(G).filter(function (w) { return !w.gem; }).map(function (w) { return ETERNALS[w.id].curse; }); }
  function cursed(G, card) {   // R21
    return activeCurses(G).some(function (cu) {
      if (cu.prism) return card.k === 'p';
      if (card.k !== 'n') return false;
      if (cu.n && cu.n.indexOf(card.n) >= 0) return true;
      if (cu.c && card.c.some(function (c) { return cu.c.indexOf(c) >= 0; })) return true;
      return false;
    });
  }
  function openSpaces(row) { return row.w - row.et.length - row.cards.length; }
  function ruleOf(row) { return row.anyLap ? 'free' : row.rule; }                // R26: the Hearth bonus card frees the row for one lap
  // last number card of the row and how many Prisms lie after it (i = its place, -1 = none)
  function tail(row) { var k = 0; for (var i = row.cards.length - 1; i >= 0; i--) { if (!isPrism(row.cards[i].card)) return { i: i, n: row.cards[i].card.n, k: k }; k++; } return { i: -1, n: null, k: k }; }
  // L4 Ring: is there a start of the colour ring that fits every card? cols = per space: null (Prism, purple) or the colours it may show
  function ringOk(cards) {
    return [0, 1, 2, 3].some(function (s) { return cards.every(function (c, i) { return isPrism(c) || c.c[0] === 'purple' || c.c.indexOf(SEATC[(s + i) % 4]) >= 0; }); });
  }
  // R18, R20, L4: why this number card breaks the row's own rule, or null
  function ruleWhy(row, card) {
    var r = ruleOf(row), T = tail(row), n = card.n, i = row.cards.length - 1;
    if (r === 'up') { var lo = (T.n || 0) + T.k; return n > lo ? null : { code: 'up', i: i, n: lo }; }
    if (r === 'down') { var hi = (T.n || 10) - T.k; return n < hi ? null : { code: 'down', i: i, n: hi }; }
    if (r === 'edges' && n > 4 && n < 8) return { code: 'edges' };
    if (r === 'odd' && n % 2 === 0) return { code: 'odd' };
    if (r === 'even' && n % 2) return { code: 'even' };
    if (r === 'lowring' && n > 5) return { code: 'low' };
    if (T.n != null) {
      var d = Math.abs(n - T.n);
      if (r === 'apart' && !T.k && d === 1) return { code: 'apart', i: i, n: T.n };
      if (r === 'stairs' && (d > T.k + 1 || (T.k + 1 - d) % 2)) return { code: 'stairs', i: i, n: T.n };
    }
    if ((r === 'ring' || r === 'lowring') && !ringOk(row.cards.map(function (x) { return x.card; }).concat([card]))) return { code: 'ring', i: i };
    return null;
  }
  // R16-R21: can this card go on this row with this orientation?
  function fieldOk(G, card, r, flip) {
    var row = G.rows[r]; if (!row || row.closed || openSpaces(row) <= 0) return false;
    if (card.k === 'ab' || card.k === 'camp') return false;
    if (cursed(G, card)) return false;
    if (card.k === 'p') return true;                                    // R20
    if (flip && card.c.length < 2) return false;
    if (row.rule === 'ghost') return !ghostWhy(row, card, flip);
    var L = row.cards[row.cards.length - 1];
    if (L && !isPrism(L.card)) {
      var lc = cardCols(L.card, L.flip), mc = cardCols(card, flip);
      if (lc[lc.length - 1] === mc[0]) return false;                     // R17, R19 edge colours
      if (L.card.n === card.n) return false;                             // R17
    }
    if (ruleWhy(row, card)) return false;                                // R18, R20, L4
    return true;
  }
  // why fieldOk said no (for the table to show): {code, w|i|n} or null when the placement is legal
  function fieldWhy(G, card, r, flip) {
    var row = G.rows[r]; if (!row) return null;
    if (row.closed) return { code: 'closed' };
    if (card.k === 'ab') return { code: 'ab' };
    for (var wi = 0; wi < G.woke.length; wi++) if (!G.woke[wi].gem && cursedBy(G.woke[wi], card)) return { code: 'curse', w: wi };
    if (G.bStage && !G.bGem && cursedBy({ id: G.bStage }, card)) return { code: 'curse', w: 'B' };
    if (card.k === 'p') return null;
    if (row.rule === 'ghost') return ghostWhy(row, card, flip);
    var n = row.cards.length, L = row.cards[n - 1];
    if (L && !isPrism(L.card)) {
      var lc = cardCols(L.card, L.flip), mc = cardCols(card, flip);
      if (lc[lc.length - 1] === mc[0]) return { code: 'edge', i: n - 1 };
      if (L.card.n === card.n) return { code: 'same', i: n - 1 };
    }
    return ruleWhy(row, card);
  }
  // B4 Ghost Quarter row cards (they replace R17/R18 on the top row; Lantern Fair keeps R17). Purple fits any colour but never resets it (FAQ).
  function ghostWhy(row, card, flip) {
    var nums = row.cards.filter(function (x) { return !isPrism(x.card); }), n = row.cards.length, L = row.cards[n - 1];
    var P = nums.length ? nums[nums.length - 1].card : null, mc = cardCols(card, flip), g = row.ghost;
    var base = null; nums.forEach(function (x) { if (!base) { var cs = x.card.c.filter(function (c) { return c !== 'purple'; }); if (cs.length) base = cs; } });
    var fits = !base || mc.indexOf('purple') >= 0 || mc.some(function (c) { return base.indexOf(c) >= 0; });
    var adj = L && !isPrism(L.card);
    if (g === 'keep') { if (!fits) return { code: 'colour', i: n - 1 }; if (P && !(card.n > P.n)) return { code: 'up', i: n - 1, n: P.n }; return null; }
    if (g === 'mist') { if (adj) { var lc = cardCols(L.card, L.flip); if (lc[lc.length - 1] === mc[0]) return { code: 'edge', i: n - 1 }; } if (P && card.n !== P.n) return { code: 'number', i: n - 1, n: P.n }; return null; }
    if (g === 'thorn') { if (!fits) return { code: 'colour', i: n - 1 }; if (adj && Math.abs(L.card.n - card.n) < 3) return { code: 'near', i: n - 1, n: L.card.n }; return null; }
    if (adj) { var lc2 = cardCols(L.card, L.flip); if (lc2[lc2.length - 1] === mc[0]) return { code: 'edge', i: n - 1 }; if (L.card.n === card.n) return { code: 'same', i: n - 1 }; }
    return null;
  }
  function cursedBy(w, card) { var cu = ETERNALS[w.id].curse; if (cu.prism) return card.k === 'p'; if (card.k !== 'n') return false; return (cu.n && cu.n.indexOf(card.n) >= 0) || (cu.c && card.c.some(function (c) { return cu.c.indexOf(c) >= 0; })); }
  // R31: can these cards make this recipe?
  function recipeOk(rec, cards) {
    if (rec === 'b2') return cards.length === 2;                                       // B7
    if (rec === 'b4') return cards.length === 1 && (cards[0].k === 'p' || cards[0].n === 4);
    var R = RECIPES[rec]; if (!R || cards.length !== R.n) return false;
    if (/^any/.test(rec)) return true;
    if (cards.some(function (c) { return c.k === 'ab'; })) return false;
    var num = cards.filter(function (c) { return c.k === 'n'; });
    if (rec === 'n19') return cards[0].k === 'p' || cards[0].n === 1 || cards[0].n === 9;
    if (rec === 'pair' || rec === 'trip') return num.every(function (c) { return c.n === num[0].n; });
    if (rec === 'r159') { var ns = num.map(function (c) { return c.n; }); return ns.every(function (n, i) { return [1, 5, 9].indexOf(n) >= 0 && ns.indexOf(n) === i; }); }
    if (rec === 'col3') return COLS.some(function (col) { return num.every(function (c) { return c.c.indexOf(col) >= 0; }); });
    if (rec === 'dif3') {   // pick one colour per card, all different (prisms are free)
      var ok = false; (function go(i, seen) { if (ok) return; if (i === num.length) { ok = true; return; } num[i].c.forEach(function (col) { if (seen.indexOf(col) < 0) go(i + 1, seen.concat([col])); }); })(0, []);
      return ok;
    }
    return false;
  }
  function gemTargets(G) { var t = []; G.woke.forEach(function (w, i) { if (!w.gem) t.push(i); }); return t; }

  // all legal moves for the active player (R12)
  function legalMoves(G) {
    if (G.over) return [];
    ensure(G);
    if (G.asks.length) return G.purple.map(function (c) { return { t: 'pick', k: 'star', v: c.n }; });   // B11: the Star Bonus card
    var S = G.seats[G.cur], out = [], seen = {};
    S.hand.forEach(function (card) {
      if (!G.half || G.river.length < 5) out.push({ t: 'river', card: card.id });        // R27; B4: a half turn has at most 5 River cards
      if (card.k !== 'ab') {
        for (var r = 0; r < 3; r++) [false, true].forEach(function (flip) {
          if (!fieldOk(G, card, r, flip)) return;
          var row = G.rows[r];
          if (G.half && openSpaces(row) === 1) return;                                  // B4: the second card cannot fill a row
          if (openSpaces(row) === 1 && row.et.length) row.et.forEach(function (e) { out.push({ t: 'field', card: card.id, row: r, flip: flip, wake: e }); });
          else if (openSpaces(row) === 1 && r === 0 && G.stage !== 'B' && !(G.rows[1].closed && G.rows[2].closed)) [1, 2].forEach(function (b) {   // R26: where the Hearth bonus card goes
            var B = G.rows[b]; if (B.closed) return;
            if (openSpaces(B) === 1 && B.et.length) B.et.forEach(function (e) { out.push({ t: 'field', card: card.id, row: r, flip: flip, bonusRow: b, wake: e }); });
            else out.push({ t: 'field', card: card.id, row: r, flip: flip, bonusRow: b });
          });
          else out.push({ t: 'field', card: card.id, row: r, flip: flip });
        });
      } else if (!G.half) abilityMoves(G, card).forEach(function (m) { out.push(m); });
      if (G.favors > 0 && !G.half) for (var s = 0; s < G.np; s++) if (s !== G.cur) out.push({ t: 'give', card: card.id, to: s });   // R33
    });
    var tg = gemTargets(G), bOpen = G.bStage && !G.bGem;
    if (!G.half && (tg.length || bOpen)) {                                                 // R29, B7
      var H = S.hand, combos = [];
      for (var a = 0; a < H.length; a++) { combos.push([a]); for (var b = a + 1; b < H.length; b++) { combos.push([a, b]); for (var c = b + 1; c < H.length; c++) combos.push([a, b, c]); } }
      combos.forEach(function (cb) {
        var cards = cb.map(function (i) { return H[i]; });
        G.recipes.forEach(function (rec) {
          if (G.used[rec] || !recipeOk(rec, cards)) return;
          var key = rec + ':' + cards.map(function (c) { return c.id; }).sort().join(',');
          if (seen[key]) return; seen[key] = 1;
          tg.forEach(function (w) { out.push({ t: 'gem', rec: rec, cards: cards.map(function (c) { return c.id; }), to: w }); });
        });
        if (bOpen) ['b4', 'b2'].forEach(function (rec) {
          var key = rec + ':' + cards.map(function (c) { return c.id; }).sort().join(',');
          if (seen[key] || !recipeOk(rec, cards)) return; seen[key] = 1;
          out.push({ t: 'gem', rec: rec, cards: cards.map(function (c) { return c.id; }), to: 'B' });
        });
      });
    }
    if (G.half) out.push({ t: 'stop' });                                                  // B4
    return out;
  }
  function abilityMoves(G, card) {
    var out = [], m = function (x) { x.t = 'ab'; x.card = card.id; out.push(x); };
    switch (card.ab) {
      case 'crown': m({}); break;
      case 'lantern': case 'bones': m({}); break;
      case 'brew': gemTargets(G).forEach(function (w) { G.recipes.forEach(function (rec) { if (!G.used[rec] && rec !== 'r159') m({ rec: rec, to: w }); }); }); break;
      case 'mirror': if (G.discard.some(function (c) { return c.k === 'p'; })) m({}); break;
      case 'maze': G.rows.forEach(function (row, r) { row.cards.forEach(function (x, i) { if (x.card.k !== 'camp') m({ row: r, idx: i }); }); }); break;   // R40: closed rows too, no curse stops it
      case 'coil':   // exactly two River cards, wherever they lie; one only when the River holds just one
        if (G.river.length === 1) m({ take: [G.river[0].id] });
        else G.river.forEach(function (a, i) { G.river.slice(i + 1).forEach(function (b) { m({ take: [a.id, b.id] }); }); });
        break;
      case 'dust':   // F3: every mix of decks, 3 cards or as many as there are
        var left = G.seats.map(function (S) { return S.deck.length; }), n = Math.min(3, left.reduce(function (a, b) { return a + b; }, 0));
        if (n) (function go(from, d) { if (d.length === n) { m({ draw: d }); return; } for (var s = from; s < G.np; s++) if (d.filter(function (x) { return x === s; }).length < left[s]) go(s, d.concat([s])); })(0, []);
        break;
    }
    return out;
  }
  function sameMove(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function isLegal(G, mv) {
    var L = legalMoves(G);
    for (var i = 0; i < L.length; i++) {
      var x = L[i]; if (x.t !== mv.t || x.card !== mv.card) continue;
      if (mv.t === 'gem') { if (x.rec === mv.rec && x.to === mv.to && x.cards.slice().sort().join() === mv.cards.slice().sort().join()) return x; continue; }
      var y = {}; for (var k in x) y[k] = mv[k] === undefined ? x[k] : mv[k];
      if (mv.t === 'ab' && mv.take) { y.take = mv.take; if (G.river.length && mv.take.length === Math.min(2, G.river.length) && mv.take.every(function (id) { return findIn(G.river, id) >= 0; })) return y; continue; }
      if (sameMove(x, y)) return x;
    }
    return null;
  }

  function star(G, k) { if (!G.stars[k]) { G.stars[k] = G.turn + 1; G.log.push({ ev: 'star', k: k }); if (G.stage === 'B') starBonus(G); } }
  // B11: a Star Bonus opens a 'pick' ask for one purple Star card; a purple card already asked for is not counted twice
  function starBonus(G) {
    if (G.purple && G.purple.length > G.asks.filter(function (a) { return a.k === 'star'; }).length) G.asks.push({ k: 'star' });
  }
  function ensure(G) { if (!G.asks) G.asks = []; if (G.half === undefined) G.half = null; }   // old saves
  function twoCards(G) { return G.stage === 'B' && G.rows[0].ghost === 'fair'; }             // B4
  function finishHalf(G) {                                                                    // B4: the deferred wakings and River payouts, in order
    var fin = G.half.fin; G.half = null;
    fin.forEach(function (f) { if (f.f === 'row') finishRow(G, f.r, f.mv); else riverPayout(G); });
    afterMove(G);
  }
  function afterMove(G) {
    if (G.stage === 'B' && G.keys >= 4) {                                                  // B1, B13: at once, even with a pick open
      var W = G.seats[G.cur]; while (W.hand.length < 3 && W.deck.length) W.hand.push(W.deck.shift());
      G.over = 'win'; G.why = 'Four Keys turn. The Ghost Quarter is awake.'; return;
    }
    if (G.asks.length || G.half) return;
    endTurn(G);
  }
  function endTurn(G) {
    var S = G.seats[G.cur];
    while (S.hand.length < 3 && S.deck.length) S.hand.push(S.deck.shift());                // R13
    if (G.stage !== 'B' && nStars(G) >= 4) { G.over = 'win'; G.why = 'Four Stars shine. You woke the Sleepers together.'; return; }   // R15
    if (G.lost) { G.over = 'lose'; G.why = G.lost; return; }
    G.turn++; G.cur = (G.cur + 1) % G.np;                                                   // R11
    if (!G.seats[G.cur].hand.length) { G.over = 'lose'; G.why = 'A player had no card left on their turn.'; }   // R14
  }
  function nStars(G) { return Object.keys(G.stars).length; }
  function take(S, id) { var i = findIn(S.hand, id); return S.hand.splice(i, 1)[0]; }
  function toRiver(G, cards, half) {                                                        // R28, R32
    cards.forEach(function (c) { G.river.push(c); });
    if (G.river.length >= 5) { if (half) half.fin.push({ f: 'river' }); else riverPayout(G); }   // B4: a half turn pays out after its second card
  }
  function riverPayout(G) {
    var S = G.seats[G.cur];
    if (G.bonus.length) { var p = G.bonus.pop(); S.hand.push(p); G.log.push({ ev: 'prism', seat: G.cur }); }
    else { G.lastLight = false; lose(G, 'The River ran dry: the Last Light was taken.'); }
    G.discard = G.discard.concat(G.river); G.river = [];
  }
  function lose(G, why) { if (!G.lost) { G.lost = why; } }
  function giveGem(G, rec, to) {
    if (to === 'B') { G.bGem = rec; G.log.push({ ev: 'gem', rec: rec, to: to }); return; }   // B7: the Stage card recipes are reusable
    G.used[rec] = 1; G.woke[to].gem = rec; G.log.push({ ev: 'gem', rec: rec, to: to });
    if (to <= 2) star(G, 'g13'); else if (to <= 5) star(G, 'g46');   // R42, R43
    if (rec === 'r159') star(G, 'r159');                                                   // R45
  }
  function finishRow(G, r, mv) {
    var row = G.rows[r], S = G.seats[G.cur];
    if (row.et.length) {                                                                  // R22-R25
      var id = mv.wake && row.et.indexOf(mv.wake) >= 0 ? mv.wake : row.et[0];
      row.et.splice(row.et.indexOf(id), 1);
      if (G.stage === 'B' && FAMILIES[1].indexOf(id) >= 0) {                                                    // B5, B8: Key; the old Stage card Sleeper moves to the Waking line, curse back on
        if (G.bStage) G.woke.push({ id: G.bStage, gem: null, by: G.bBy });
        G.bStage = id; G.bGem = null; G.bBy = G.cur; G.keys++; G.log.push({ ev: 'key', id: id });
      } else G.woke.push({ id: id, gem: null, by: G.cur });
      S.deck = S.deck.concat(G.decks[id]); G.decks[id] = [];
      row.cards.forEach(function (x) { (x.card.k === 'camp' ? G.gone : G.discard).push(x.card); }); row.cards = []; row.lap++; row.anyLap = false;
      if (row.stack) row.rule = row.stack[row.lap] || row.rule;                              // L2, L3: the next row card turns up
      G.log.push({ ev: 'wake', id: id, seat: G.cur, row: r });
      if (row.ghost) row.ghost = G.ghost[row.lap] || row.ghost;                              // B3: next Ghost Quarter card turns up
      if (G.woke.length === 9) star(G, 'e9');                                              // R44
    } else {                                                                                // R26
      row.lap = 4; row.closed = true; G.log.push({ ev: 'closed', row: r });   // its cards stay on the table
      if (r === 2) star(G, 'lap4');                                                          // R46 (B12: counts in Stage B too)
      if (r === 1) G.favors = 3;
var b = mv.bonusRow != null && !G.rows[mv.bonusRow].closed ? mv.bonusRow : !G.rows[1].closed ? 1 : 2, T = G.rows[b];
      if (r === 0 && G.stage !== 'B' && !T.closed) {                                        // the Hearth bonus card takes the next space of another row and frees that lap
        T.cards.push({ card: { id: 'camp', k: 'camp' }, flip: false, by: G.cur }); T.anyLap = true; G.log.push({ ev: 'camp', row: b });
        if (openSpaces(T) === 0) finishRow(G, b, mv);
      }
    }
  }
  // apply one move (must be legal); returns false if it is not
  function play(G, mv) {
    var x = isLegal(G, mv); if (!x) return false;
    var S = G.seats[G.cur]; G.log = []; ensure(G);
    var second = !!G.half, first = !second && twoCards(G) && (x.t === 'field' || x.t === 'river');
    if (first) G.half = { fin: [] };
    var H = G.half;                                                                       // set: this card's triggers wait for the half turn's end
    if (x.t === 'pick') { var pc = G.purple.splice(G.purple.findIndex(function (c) { return c.n === x.v; }), 1)[0]; S.hand.push(pc); G.asks.shift(); G.log.push({ ev: 'starcard', seat: G.cur, card: pc.id }); }
    else if (x.t === 'stop') { }
    else if (x.t === 'river') { toRiver(G, [take(S, x.card)], H); }
    else if (x.t === 'field') {
      var card = take(S, x.card), row = G.rows[x.row];
      row.cards.push({ card: card, flip: !!x.flip, by: G.cur });
      if (openSpaces(row) === 0) { if (H) H.fin.push({ f: 'row', r: x.row, mv: x }); else finishRow(G, x.row, x); }
    } else if (x.t === 'give') { G.favors--; G.seats[x.to].hand.push(take(S, x.card)); G.log.push({ ev: 'give', to: x.to }); }
    else if (x.t === 'gem') { var cs = x.cards.map(function (id) { return take(S, id); }); giveGem(G, x.rec, x.to); toRiver(G, cs); }
    else if (x.t === 'ab') {
      var c = take(S, x.card);
      var aBonus = G.stage === 'B' && c.of && c.ab === 'crown';            // B9: a crown power card gives a Star Bonus in Stage B
      if (c.ab === 'crown' && G.stage === 'B') G.discard.push(c);
      else if (c.ab === 'crown') { G.crown.push(c); if (G.crown.length >= 3) star(G, 'crown3'); }   // R35, R47
      else if (c.ab === 'maze') { var rw = G.rows[x.row], old = rw.cards[x.idx]; rw.cards[x.idx] = { card: c, flip: false, by: G.cur }; S.hand.push(old.card); }   // R40 (R21: an active no-Prism curse blocks the swap, abilityMoves)
      else {
        G.discard.push(c);                                                                  // R34
        if (c.ab === 'dust') x.draw.forEach(function (s) { S.hand.push(G.seats[s].deck.shift()); });   // F3
        if (c.ab === 'lantern') G.reveal = G.turn;                                          // R36
        if (c.ab === 'bones') G.favors = Math.min(3, G.favors + 1);                          // R37
        if (c.ab === 'brew') giveGem(G, x.rec, x.to);                                        // R38
        if (c.ab === 'mirror') { for (var i = 0; i < G.discard.length; i++) if (G.discard[i].k === 'p') { G.bonus.push(G.discard.splice(i, 1)[0]); break; } }   // R39
        if (c.ab === 'coil') x.take.forEach(function (id) { var j = findIn(G.river, id); if (j >= 0) S.hand.push(G.river.splice(j, 1)[0]); });   // R41
      }
      if (aBonus) starBonus(G);
    }
    G.log.unshift({ ev: 'move', seat: G.cur, mv: x });
    if (H && (second || !S.hand.length)) finishHalf(G); else afterMove(G);                // B4: a half turn ends after its second card, a stop, or an empty hand
    return true;
  }
  function setDisc(G, seat, i, at) { G.seats[seat].discs[i] = at; }   // R48: free, any time
  function cardsLeft(S) { return S.hand.length + S.deck.length; }
  function checkInvariants(G) {
    var ids = {}, n = 0, bad = [];
    function see(c) { n++; if (ids[c.id]) bad.push('dup ' + c.id); ids[c.id] = 1; }
    G.seats.forEach(function (S) { S.hand.forEach(see); S.deck.forEach(see); });
    G.rows.forEach(function (row) { row.cards.forEach(function (x) { see(x.card); }); if (row.cards.length + row.et.length > row.w) bad.push('row overflow'); });
    G.river.forEach(see); G.bonus.forEach(see); G.discard.forEach(see); G.crown.forEach(see); G.gone.forEach(see);
    Object.keys(G.decks).forEach(function (k) { G.decks[k].forEach(see); }); (G.purple || []).forEach(see);
    if (G.river.length >= 5 && !G.half) bad.push('river 5+');   // B4: a half turn holds its 5th River card until it ends
    if (G.favors < 0 || G.favors > 3) bad.push('favors');
    return bad;
  }
  var API = { COLS: COLS, ETERNALS: ETERNALS, ROWS: ROWS, ROWS_B: ROWS_B, GHOST: GHOST, BRECIPES: BRECIPES, STARS_B: STARS_B, ghostWhy: ghostWhy, RECIPES: RECIPES, STARS: STARS, newGame: newGame, legalMoves: legalMoves, isLegal: isLegal, play: play,
    FAMILIES: FAMILIES, RULES: RULES, ruleOf: ruleOf, ruleWhy: ruleWhy, tail: tail, fieldOk: fieldOk, fieldWhy: fieldWhy, recipeOk: recipeOk, cursed: cursed, openSpaces: openSpaces, gemTargets: gemTargets, nStars: nStars, setDisc: setDisc, cardsLeft: cardsLeft,
    checkInvariants: checkInvariants, clone: clone, rng: rng, eternalDeck: eternalDeck, isPrism: isPrism, cardCols: cardCols };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ED = API;
})(this);
