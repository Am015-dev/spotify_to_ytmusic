// Eternal Decks rules engine, Stage A (REAL-GAME-SPEC.md, rule ids R1..R48 in comments). DOM-free, seeded, JSON-safe state.
// Node: const ED = require('./engine.js'). Page: window.ED.
(function (root) {
  var COLS = ['red', 'blue', 'green', 'yellow', 'purple'];
  var SEATC = ['red', 'blue', 'green', 'yellow'];
  // Eternals of Stage A (R7, our names). curse: n = blocked numbers, c = blocked colours (a two-colour card with that colour too), prism = Prism cards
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
    // Stage B (REAL-GAME-SPEC.md B1-B14): the four Ghost Quarter Eternals of the top row; each carries a Key
    shade:  { name: 'Wailing Shade', row: 0, curse: { n: [5, 7] },     ab: 'lantern', pow: 'Everyone shows their hand', b: 1 },
    warden: { name: 'Bone Warden',   row: 0, curse: { n: [2, 8] },     ab: 'bones', pow: 'Get back one Favor', b: 1 },
    hex:    { name: 'Hex Mother',    row: 0, curse: { prism: 1 },      ab: 'brew', pow: 'Make a Gem for free', b: 1 },
    count:  { name: 'Night Count',   row: 0, curse: { c: ['purple'] }, ab: null, pow: 'No power card', b: 1 }
  };
  var ROWS = [['ash', 'salt', 'crown'], ['lantern', 'bones', 'brew'], ['mirror', 'maze', 'coil']];
  var RULE = ['up', 'down', 'free'];
  // Stage B (B3, B4): top row is the Ghost Quarter, four row cards, one face up per lap; middle Hollow, bottom Hearth (B2, DESIGNED)
  var ROWS_B = [['shade', 'warden', 'hex', 'count'], ['ash', 'salt', 'crown'], ['mirror', 'maze', 'coil']];
  var GHOST = { keep: 'Keep: each number higher, one colour (purple fits any)', mist: 'Mist: the same number, no colour twice in a row',
    thorn: 'Thornwood: one colour (purple fits any), neighbours 3 or more apart', fair: 'Lantern Fair: any order' };
  var BRECIPES = { b4: { name: 'One 4', n: 1 }, b2: { name: 'Any two cards', n: 2 } };   // B7
  var RECIPES = {
    any1: { name: 'Any one card', n: 1 }, any2: { name: 'Any two cards', n: 2 }, any3: { name: 'Any three cards', n: 3 },
    col3: { name: 'Three of one colour', n: 3 }, dif3: { name: 'Three different colours', n: 3 }, n19: { name: 'One 1 or 9', n: 1 },
    pair: { name: 'A pair', n: 2 }, trip: { name: 'Three of a kind', n: 3 }, r159: { name: 'A 1, a 5 and a 9', n: 3 }
  };
  var STARS_B = { g13: 'Gem on Eternal 1-3', g46: 'Gem on Eternal 4-6', g79: 'Gem on Eternal 7-9', r159: 'The 1-5-9 Gem' };   // B10
  var STARS = { g13: 'Gem on Eternal 1-3', g46: 'Gem on Eternal 4-6', e9: 'Ninth Eternal wakes', r159: 'The 1-5-9 Gem', lap4: 'Hearth row 4th lap', crown3: 'Third crown piece' };

  // Stage C (REAL-GAME-SPEC.md C1-C8): four Riddles, each solved once by the six (or fewer) cards of a finished row; each gives a Key. test(cards) gets [{card, flip}].
  function nrow(cs) { return cs.filter(function (x) { return x.card.k === 'n'; }); }
  var PUZZLES = {
    ladder:  { name: 'Ladder',   how: 'Three neighbours that step by one, up or down', test: function (cs) { for (var i = 0; i + 2 < cs.length; i++) { var a = cs[i].card, b = cs[i + 1].card, c = cs[i + 2].card;
      if (a.k === 'n' && b.k === 'n' && c.k === 'n' && ((b.n - a.n === 1 && c.n - b.n === 1) || (a.n - b.n === 1 && b.n - c.n === 1))) return true; } return false; } },
    rainbow: { name: 'Rainbow',  how: 'All five colours in one row', test: function (cs) { var seen = {}; nrow(cs).forEach(function (x) { x.card.c.forEach(function (c) { seen[c] = 1; }); }); return Object.keys(seen).length >= 5; } },
    twins:   { name: 'Twins',    how: 'Two cards with the same number in one row', test: function (cs) { var n = nrow(cs); for (var i = 0; i < n.length; i++) for (var j = i + 1; j < n.length; j++) if (n[i].card.n === n[j].card.n) return true; return false; } },
    tide:    { name: 'High Tide', how: 'A row of four or more number cards, all 5 or higher', test: function (cs) { var n = nrow(cs); return n.length >= 4 && n.every(function (x) { return x.card.n >= 5; }); } }
  };
  function puzzleHits(G, row, extra) { if (G.stage !== 'C') return []; var cs = row.cards.concat(extra ? [extra] : []); return Object.keys(PUZZLES).filter(function (id) { return !G.puz[id] && PUZZLES[id].test(cs); }); }

  // Stage D (REAL-GAME-SPEC.md D1-D8): the Gatekeeper. Win by taking its HP to 0. Every D rule is DESIGNED (RB only says "lower a Gatekeeper's HP to 0").
  var HP_D = { 2: 23, 3: 19, 4: 22 };
  function hit(G, n, why) { if (G.stage !== 'D' || G.hp <= 0) return; G.hp = Math.max(0, G.hp - n); G.log.push({ ev: 'hit', n: n, why: why }); }

  function rng(G) { G.seed = (G.seed * 1103515245 + 12345) >>> 0; return ((G.seed >>> 8) & 0xffff) / 65536; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // R10 (DESIGNED): the nine Eternal decks, built by a fixed formula so every game has the same decks.
  var NUMS = [6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 6, 7, 8, 9, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 3, 5];
  function eternalDeck(id, k) {
    var out = ETERNALS[id].ab ? [{ id: id + '-ab', k: 'ab', ab: ETERNALS[id].ab, of: id }] : [];
    for (var j = 0, nn = 8 - out.length; j < nn; j++) {
      var x = k * 7 + j, n = NUMS[(x * 29) % 63], c;
      if (j === 2 || j === 5) c = (x % 2) ? ['red', 'green'] : ['blue', 'yellow'];
      else c = [COLS[(x * 3 + k) % 5]];
      out.push({ id: id + '-' + j, k: 'n', n: n, c: c });
    }
    return out;
  }
  function starter(color, tag) { var a = []; for (var n = 1; n <= 5; n++) a.push({ id: tag + color[0] + n, k: 'n', n: n, c: [color] }); return a; }

  function newGame(o) {
    o = o || {}; var np = o.players || 4;
    var G = { v: 1, seed: (o.seed >>> 0) || 1, np: np, turn: 0, cur: 0, seats: [], rows: [], woke: [], river: [], bonus: [], lastLight: true,
      discard: [], crown: [], stars: {}, used: {}, favors: 3, over: null, why: '', log: [], reveal: -1, decks: {} };
    var RW = o.stage === 'B' ? ROWS_B : ROWS, rules = o.stage === 'B' ? ['ghost', 'down', 'free'] : RULE;
    for (var r = 0; r < 3; r++) G.rows.push({ rule: rules[r], cards: [], et: RW[r].slice(), lap: 0, closed: false, hearthBonus: false });
    RW.forEach(function (row) { row.forEach(function (id) { G.decks[id] = eternalDeck(id, Object.keys(ETERNALS).indexOf(id)); }); });
    if (o.stage === 'B') {   // B1, B3, B8
      G.stage = 'B'; G.keys = 0; G.bStage = null; G.bGem = null; G.ghost = shuffle(G, Object.keys(GHOST)); G.rows[0].ghost = G.ghost[0];
      G.purple = []; for (var pn = 1; pn <= 9; pn++) G.purple.push({ id: 'ps' + pn, k: 'n', n: pn, c: ['purple'] });
    }
    if (o.stage === 'C') {   // C1-C3: Stage A rows, Keys from Riddles, Star Bonus purple cards
      G.stage = 'C'; G.keys = 0; G.puz = {};
      G.purple = []; for (var cn = 1; cn <= 9; cn++) G.purple.push({ id: 'ps' + cn, k: 'n', n: cn, c: ['purple'] });
    }
    if (o.stage === 'D') { G.stage = 'D'; G.hpMax = G.hp = o.hp || HP_D[np] || 14; }   // D1: the Gatekeeper's HP
    for (var i = 0; i < (o.prisms != null ? o.prisms : 3); i++) G.bonus.push({ id: 'rp' + i, k: 'p', river: 1 });     // R8 (journey chapters may set fewer)
    if (o.favors != null) G.favors = o.favors;                                          // R9 (journey chapters may start with fewer)
    G.recipes = np === 3 ? ['any1', 'col3', 'dif3', 'n19', 'pair', 'trip', 'r159'] : ['any2', 'any3', 'col3', 'dif3', 'n19', 'pair', 'trip', 'r159'];  // R5, R30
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
  function isPrism(card) { return card.k === 'p' || card.k === 'ab'; }   // a Mazehorn on the Field counts as a Prism (R40)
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
  var W = 6; function openSpaces(row) { return W - row.et.length - row.cards.length; }
  // R16-R21: can this card go on this row with this orientation?
  function fieldOk(G, card, r, flip) {
    var row = G.rows[r]; if (!row || row.closed || openSpaces(row) <= 0) return false;
    if (card.k === 'ab') return false;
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
    var P = null; for (var i = row.cards.length - 1; i >= 0; i--) if (!isPrism(row.cards[i].card)) { P = row.cards[i].card; break; }
    if (P && row.rule === 'up' && !(card.n > P.n)) return false;        // R18
    if (P && row.rule === 'down' && !(card.n < P.n)) return false;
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
    for (var i = n - 1; i >= 0; i--) if (!isPrism(row.cards[i].card)) {
      var P = row.cards[i].card;
      if (row.rule === 'up' && !(card.n > P.n)) return { code: 'up', i: i, n: P.n };
      if (row.rule === 'down' && !(card.n < P.n)) return { code: 'down', i: i, n: P.n };
      break;
    }
    return null;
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
    var S = G.seats[G.cur], out = [], seen = {};
    S.hand.forEach(function (card) {
      out.push({ t: 'river', card: card.id });                                          // R27
      if (card.k !== 'ab') {
        for (var r = 0; r < 3; r++) [false, true].forEach(function (flip) {
          if (!fieldOk(G, card, r, flip)) return;
          var row = G.rows[r];
          if (openSpaces(row) === 1 && row.et.length) row.et.forEach(function (e) { out.push({ t: 'field', card: card.id, row: r, flip: flip, wake: e }); });
          else if (openSpaces(row) === 1 && r === 0 && row.lap === 3) [1, 2].forEach(function (b) { if (!G.rows[b].closed) out.push({ t: 'field', card: card.id, row: r, flip: flip, bonusRow: b }); });
          else out.push({ t: 'field', card: card.id, row: r, flip: flip });
        });
      } else abilityMoves(G, card).forEach(function (m) { out.push(m); });
      if (G.favors > 0) for (var s = 0; s < G.np; s++) if (s !== G.cur) out.push({ t: 'give', card: card.id, to: s });   // R33
    });
    if (G.stage === 'D' && G.hp > 0) {   // D7: Strike = a pair into the River hits the Gatekeeper for 2, as often as you like
      var Hd = S.hand, sk = {};
      for (var p = 0; p < Hd.length; p++) for (var q = p + 1; q < Hd.length; q++) if (recipeOk('pair', [Hd[p], Hd[q]])) {
        var ids = [Hd[p].id, Hd[q].id].sort(), kk = ids.join(); if (!sk[kk]) { sk[kk] = 1; out.push({ t: 'strike', cards: ids, card: ids[0] }); }
      }
    }
    var tg = gemTargets(G), bOpen = G.bStage && !G.bGem;
    if (tg.length || bOpen) {                                                              // R29, B7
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
    return out;
  }
  function abilityMoves(G, card) {
    var out = [], m = function (x) { x.t = 'ab'; x.card = card.id; out.push(x); };
    switch (card.ab) {
      case 'crown': m({}); break;
      case 'lantern': case 'bones': m({}); break;
      case 'brew': gemTargets(G).forEach(function (w) { G.recipes.forEach(function (rec) { if (!G.used[rec] && rec !== 'r159') m({ rec: rec, to: w }); }); }); break;
      case 'mirror': if (G.discard.some(function (c) { return c.k === 'p'; })) m({}); break;
      case 'maze': if (cursed(G, { k: 'p' })) break; G.rows.forEach(function (row, r) { if (!row.closed) row.cards.forEach(function (x, i) { m({ row: r, idx: i }); }); }); break;
      case 'coil': if (G.river.length) { m({ take: G.river.slice(-2).map(function (c) { return c.id; }) }); if (G.river.length > 1) m({ take: [G.river[G.river.length - 1].id] }); } break;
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
      if (mv.t === 'ab' && mv.take) { y.take = mv.take; if (G.river.length && mv.take.length <= 2 && mv.take.every(function (id) { return findIn(G.river, id) >= 0; })) return y; continue; }
      if (sameMove(x, y)) return x;
    }
    return null;
  }

  function star(G, k) { if (!G.stars[k]) { G.stars[k] = G.turn + 1; G.log.push({ ev: 'star', k: k }); if (G.stage === 'B' || G.stage === 'C') starBonus(G); } }
  // B11: a Star Bonus adds one purple Star card of the player's choice (mv.pick = its number; default the highest left) to the active hand
  function starBonus(G) {
    if (!G.purple || !G.purple.length) return;
    var i = G.purple.length - 1; for (var j = 0; j < G.purple.length; j++) if (G.purple[j].n === G.pick) i = j;
    G.seats[G.cur].hand.push(G.purple.splice(i, 1)[0]); G.log.push({ ev: 'starcard', seat: G.cur });
  }
  function nStars(G) { return Object.keys(G.stars).length; }
  function take(S, id) { var i = findIn(S.hand, id); return S.hand.splice(i, 1)[0]; }
  function toRiver(G, cards) {                                                              // R28, R32
    cards.forEach(function (c) { G.river.push(c); });
    if (G.river.length >= 5) {
      var S = G.seats[G.cur];
      if (G.bonus.length) { var p = G.bonus.pop(); S.hand.push(p); G.log.push({ ev: 'prism', seat: G.cur }); }
      else { G.lastLight = false; lose(G, 'The River ran dry: the Last Light was taken.'); }
      if (G.stage === 'D' && G.hp > 0 && G.hp < G.hpMax) { G.hp++; G.log.push({ ev: 'heal', n: 1 }); }   // D6: a full River feeds the Gatekeeper
      G.discard = G.discard.concat(G.river); G.river = [];
    }
  }
  function lose(G, why) { if (!G.lost) { G.lost = why; } }
  function giveGem(G, rec, to) {
    if (to === 'B') { G.bGem = rec; G.log.push({ ev: 'gem', rec: rec, to: to }); return; }   // B7: the Stage card recipes are reusable
    G.used[rec] = 1; G.woke[to].gem = rec; G.log.push({ ev: 'gem', rec: rec, to: to }); hit(G, 1, 'gem');   // D4
    if (to <= 2) star(G, 'g13'); else if (to <= 5) star(G, 'g46'); else if (G.stage === 'B' && to <= 8) star(G, 'g79');   // R42, R43, B10
    if (rec === 'r159') star(G, 'r159');                                                   // R45
  }
  function finishRow(G, r, mv) {
    var row = G.rows[r], S = G.seats[G.cur];
    puzzleHits(G, row).forEach(function (id) { G.puz[id] = G.turn + 1; G.keys++; G.log.push({ ev: 'puzzle', id: id }); });   // C4: a finished row solves every Riddle it fits
    if (row.et.length) {                                                                  // R22-R25
      var id = mv.wake && row.et.indexOf(mv.wake) >= 0 ? mv.wake : row.et[0];
      row.et.splice(row.et.indexOf(id), 1);
      if (ETERNALS[id].b) {                                                                  // B5, B8: Key; the old Stage card Eternal moves to the Waking line, curse back on
        if (G.bStage) G.woke.push({ id: G.bStage, gem: null, by: G.bBy });
        G.bStage = id; G.bGem = null; G.bBy = G.cur; G.keys++; G.log.push({ ev: 'key', id: id });
      } else G.woke.push({ id: id, gem: null, by: G.cur });
      S.deck = S.deck.concat(G.decks[id]); G.decks[id] = [];
      G.discard = G.discard.concat(row.cards.map(function (x) { return x.card; })); row.cards = []; row.lap++;
      G.log.push({ ev: 'wake', id: id, seat: G.cur, row: r }); hit(G, 1, 'wake');   // D3
      if (row.ghost) row.ghost = G.ghost[row.lap] || row.ghost;                              // B3: next Ghost Quarter card turns up
      if (G.woke.length === 9 && G.stage !== 'B') star(G, 'e9');                           // R44
    } else {                                                                                // R26
      row.lap = 4; row.closed = true; G.log.push({ ev: 'closed', row: r }); hit(G, 2, 'closed');   // D5
      if (r === 2 && G.stage !== 'B') star(G, 'lap4');                                      // R46 (B12: not in Stage B)
      if (r === 1) G.favors = 3;
      if (r === 0) { var b = mv.bonusRow != null && !G.rows[mv.bonusRow].closed ? mv.bonusRow : (!G.rows[1].closed ? 1 : 2); if (!G.rows[b].closed) { G.rows[b].rule = 'free'; G.rows[b].hearthBonus = true; } }
    }
  }
  // apply one move (must be legal); returns false if it is not
  function play(G, mv) {
    var x = isLegal(G, mv); if (!x) return false;
    var S = G.seats[G.cur]; G.log = []; G.pick = mv.pick;
    if (x.t === 'river') { toRiver(G, [take(S, x.card)]); }
    else if (x.t === 'field') {
      var card = take(S, x.card), row = G.rows[x.row];
      row.cards.push({ card: card, flip: !!x.flip, by: G.cur });
      if (openSpaces(row) === 0) finishRow(G, x.row, x);
    } else if (x.t === 'give') { G.favors--; G.seats[x.to].hand.push(take(S, x.card)); G.log.push({ ev: 'give', to: x.to }); }
    else if (x.t === 'strike') { var sc = x.cards.map(function (id) { return take(S, id); }); hit(G, 2, 'strike'); toRiver(G, sc); }   // D7
    else if (x.t === 'gem') { var cs = x.cards.map(function (id) { return take(S, id); }); giveGem(G, x.rec, x.to); toRiver(G, cs); }
    else if (x.t === 'ab') {
      var c = take(S, x.card);
      var aBonus = G.stage === 'B' && !ETERNALS[c.of || ''].b && c.k === 'ab';            // B9: Stage A power cards give a Star Bonus in Stage B
      if (c.ab === 'crown' && G.stage === 'B') G.discard.push(c);
      else if (c.ab === 'crown') { G.crown.push(c); if (G.crown.length >= 3) star(G, 'crown3'); }   // R35, R47
      else if (c.ab === 'maze') { var rw = G.rows[x.row], old = rw.cards[x.idx]; rw.cards[x.idx] = { card: c, flip: false, by: G.cur }; S.hand.push(old.card); }   // R40 (R21: an active no-Prism curse blocks the swap, abilityMoves)
      else {
        G.discard.push(c);                                                                  // R34
        if (c.ab === 'lantern') G.reveal = G.turn;                                          // R36
        if (c.ab === 'bones') G.favors = Math.min(3, G.favors + 1);                          // R37
        if (c.ab === 'brew') giveGem(G, x.rec, x.to);                                        // R38
        if (c.ab === 'mirror') { for (var i = 0; i < G.discard.length; i++) if (G.discard[i].k === 'p') { G.bonus.push(G.discard.splice(i, 1)[0]); break; } }   // R39
        if (c.ab === 'coil') x.take.forEach(function (id) { var j = findIn(G.river, id); if (j >= 0) S.hand.push(G.river.splice(j, 1)[0]); });   // R41
      }
      if (aBonus) starBonus(G);
    }
    G.log.unshift({ ev: 'move', seat: G.cur, mv: x });
    while (S.hand.length < 3 && S.deck.length) S.hand.push(S.deck.shift());                // R13
    if (G.stage === 'D') { if (G.hp <= 0) { G.over = 'win'; G.why = 'The Gatekeeper falls. The way is open.'; return true; } }   // D1, D8 (win beats loss, R15)
    else if (G.stage === 'B' || G.stage === 'C') { if (G.keys >= 4) { G.over = 'win'; G.why = 'Four Keys turn. The Ghost Quarter is awake.'; return true; } }   // B1, B13
    else if (nStars(G) >= 4) { G.over = 'win'; G.why = 'Four Stars shine. You woke the Eternals together.'; return true; }   // R15
    if (G.lost) { G.over = 'lose'; G.why = G.lost; return true; }
    G.turn++; G.cur = (G.cur + 1) % G.np;                                                   // R11
    if (!G.seats[G.cur].hand.length) { G.over = 'lose'; G.why = 'A player had no card to use.'; }   // R14
    return true;
  }
  function setDisc(G, seat, i, at) { G.seats[seat].discs[i] = at; }   // R48: free, any time
  function cardsLeft(S) { return S.hand.length + S.deck.length; }
  function checkInvariants(G) {
    var ids = {}, n = 0, bad = [];
    function see(c) { n++; if (ids[c.id]) bad.push('dup ' + c.id); ids[c.id] = 1; }
    G.seats.forEach(function (S) { S.hand.forEach(see); S.deck.forEach(see); });
    G.rows.forEach(function (row) { row.cards.forEach(function (x) { see(x.card); }); if (row.cards.length + row.et.length > W) bad.push('row overflow'); });
    G.river.forEach(see); G.bonus.forEach(see); G.discard.forEach(see); G.crown.forEach(see);
    Object.keys(G.decks).forEach(function (k) { G.decks[k].forEach(see); }); (G.purple || []).forEach(see);
    if (G.river.length >= 5) bad.push('river 5+');
    if (G.favors < 0 || G.favors > 3) bad.push('favors');
    return bad;
  }
  var API = { COLS: COLS, ETERNALS: ETERNALS, ROWS: ROWS, ROWS_B: ROWS_B, GHOST: GHOST, BRECIPES: BRECIPES, STARS_B: STARS_B, ghostWhy: ghostWhy, RECIPES: RECIPES, STARS: STARS, newGame: newGame, legalMoves: legalMoves, isLegal: isLegal, play: play,
    PUZZLES: PUZZLES, puzzleHits: puzzleHits, fieldOk: fieldOk, fieldWhy: fieldWhy, recipeOk: recipeOk, cursed: cursed, openSpaces: openSpaces, gemTargets: gemTargets, nStars: nStars, setDisc: setDisc, cardsLeft: cardsLeft,
    setWidth: function (w) { W = w; }, checkInvariants: checkInvariants, clone: clone, rng: rng, eternalDeck: eternalDeck, isPrism: isPrism, cardCols: cardCols };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ED = API;
})(this);
