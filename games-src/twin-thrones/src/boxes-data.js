// Twin Thrones add-on boxes: the list of switches, and what lies in each box. Names are ours, numbers are the published ones (EXPANSION-RULES.md). (FLAG: G.x)
(function () {
  var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./data.js') : TT;
  // sum: what it changes, said on the title. mark: the sign on every piece of the box
  D.BOXES = { x3: { nm: 'The High Gods', sum: 'Choose gods in Age I, call on them later.' }, x6: { nm: 'The Assembly', sum: 'Win the six halls, and plot in secret.' }, x5: { nm: 'Playing Alone', sum: 'A leader plays by cards and pays nothing. Very hard.', alone: 1 },
    x1: { nm: 'World Fair', sum: 'One more wonder: build from the far row.' }, x2: { nm: 'Harbour Torch', sum: 'One more wonder: open the cards left out.' }, x7: { nm: 'The Echo', sum: 'One more plot, for The Assembly.', needs: 'x6' }, x4: { nm: 'Two Pictures', sum: 'New pictures for Sky Tomb and Archive of Dust.' } };
  function cost(s) { var K = { W: 'wood', C: 'clay', S: 'stone', G: 'glass', P: 'papyrus' }, o = {}; s.split(' ').forEach(function (t) { o[K[t[0]]] = +t.slice(1); }); return o; }
  function add(list, o) { list.push(o); D.BYID[o.id] = o; return o; }
  D.XCARDS = []; D.XWONDERS = []; D.XTOKENS = []; D.GODS = [];
  function W(x, id, nm, c, o, text) { o.id = id; o.stem = o.stem || id; o.nm = nm; o.cost = cost(c); o.text = text; o.x = x; add(D.XWONDERS, o); }
  function T(x, id, nm, text) { add(D.XTOKENS, { id: id, stem: id, nm: nm, text: text, x: x }); }

  // ---- x3 The High Gods
  D.FAM = { learn: { nm: 'Learning', col: 'green' }, trade: { nm: 'Trade', col: 'yellow' }, civic: { nm: 'Civic', col: 'blue' }, works: { nm: 'Works', col: 'grey' }, war: { nm: 'War', col: 'red' } };
  D.FAMS = ['learn', 'trade', 'civic', 'works', 'war'];
  function god(fam, id, nm, o, text) { o.id = 'd-' + id; o.stem = o.id; o.nm = nm; o.fam = fam; o.text = text; o.x = 'x3'; add(D.GODS, o); }
  god('learn', 'archivist', 'The Archivist', { arch: 1 }, 'Take one of the two bonus tokens lying on it');
  god('learn', 'star', 'The Star Lady', { sci: 'law' }, 'A science symbol, the same as Code of Law');
  god('learn', 'copyist', 'The Copyist', { ask: ['copy'] }, 'Copy the symbol of one rival green card');
  god('trade', 'hoard', 'The Hoard Keeper', { hoard: 7 }, '7 safe coins. Each one left is 1 point');
  god('trade', 'taker', 'The Taker', { ask: ['take'] }, 'Take a rival brown or grey card');
  god('trade', 'gold', 'The Gold Giver', { coin: 12 }, '12 coins');
  god('civic', 'fair', 'The Fair One', { vp: 9 }, '9 points');
  god('civic', 'finder', 'The Finder', { revive: 1 }, 'Build a thrown-away card free');
  god('civic', 'sweeper', 'The Sweeper', { ask: ['sweep'] }, 'Throw away any card of the pyramid');
  god('works', 'unmaker', 'The Unmaker', { ask: ['unmake'] }, 'Undo a built wonder, yours or the rival\'s');
  god('works', 'mender', 'The Mender', { ask: ['mend'] }, 'Raise one of your wonders free with a thrown-away card');
  god('works', 'claimant', 'The Claimant', { ask: ['claim'] }, 'Take an unbuilt rival wonder');
  god('war', 'spear', 'The Spear', { shields: 2 }, '2 shields');
  god('war', 'sentinel', 'The Sentinel', { ask: ['guard'] }, 'Put a barrier on the war track: it stops the pawn once');
  god('war', 'sapper', 'The Sapper', { ask: ['lootout', 'lootuse'] }, 'Remove one war marker, then use another');
  add(D.GODS, { id: 'd-door', stem: 'd-door', nm: 'The Open Door', door: 1, ask: ['door'], text: 'Costs double. See the top god of each family and call one free', x: 'x3' });
  D.PLACES = [[3, 8], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3]];   // price of each god place for seat 0 and seat 1
  D.GIFTS = [2, 3, 4];
  // where marks (Age I) and gifts (Age II) lie: numbers of the cards in reading order
  D.MARKAT = { small: { 1: [2, 4, 9, 11, 13], 2: [6, 8, 10] }, large: { 1: [4, 6, 12, 14, 17], 2: [7, 9, 12] } };
  function shrine(fam, nm, c) { add(D.XCARDS, { id: 's-' + fam, stem: 's-' + fam, nm: nm, age: 3, col: 'purple', shrine: fam, cost: cost(c), x: 'x3' }); }
  shrine('learn', 'Shrine of Lamps', 'W3 G1 P1'); shrine('trade', 'Shrine of Scales', 'W1 S1 G1 P2'); shrine('civic', 'Shrine of Voices', 'S3 G1 P1'); shrine('works', 'Shrine of Hammers', 'C3 G1 P1'); shrine('war', 'Shrine of Spears', 'C1 S1 G2 P1');
  D.SHRINEVP = [0, 5, 12, 21];
  W('x3', 'w-refuge', 'Hill Refuge', 'S2 G1 P1', { again: 1, godcut: 2 }, 'Gods cost you 2 coins less, play again');
  W('x3', 'w-playhouse', 'Sacred Playhouse', 'W2 G1 P2', { vp: 2, ask: ['family'] }, '2 points, see one god family and call one free');
  T('x3', 't-rite', 'Inner Rite', '2 points per family mark and gift you hold at the end');
  T('x3', 't-siege', 'Siege Craft', 'The rival loses 1 coin per step you push the pawn');
  T('x3', 't-shortcut', 'Shortcut Craft', 'Cards with a free link cost you 1 coin');

  // ---- x6 The Assembly
  D.HALLVP = [1, 2, 3, 3, 2, 1]; D.SECT = [[0, 1], [2, 3], [4, 5]];
  var rows = function (list) { return list.map(function (n, i) { var xs = []; for (var k = 0; k < n; k++) xs.push(2 * k - n + 1); return { xs: xs, up: i % 2 ? 0 : 1 }; }); };
  D.LAYOUTL = { 1: rows([3, 4, 5, 6, 7]), 2: rows([7, 6, 5, 4, 3]), 3: rows([2, 3, 4, 5, 4, 3, 2]) };
  [['left', 0, 2], ['middle', 1, 3], ['right', 2, 2]].forEach(function (q) { for (var i = 1; i <= q[2]; i++) add(D.XCARDS, { id: 'c-' + q[0] + i, stem: 'c-' + q[0], nm: 'Speaker', col: 'senate', sec: q[1], cost: {}, x: 'x6' }); });
  for (var i = 1; i <= 6; i++) add(D.XCARDS, { id: 'c-plot' + i, stem: 'c-plot', nm: 'Plotter', col: 'senate', plot: 1, cost: {}, x: 'x6' });
  D.PLOTS = []; D.EDICTS = [];
  // go: its steps, one after the other
  function plot(id, nm, go, text, x) { add(D.PLOTS, { id: 'p-' + id, stem: 'p-' + id, nm: nm, go: go, text: text, x: x || 'x6' }); }
  plot('claim', 'Forged Deed', ['claim', 'hallmove'], 'Take an unbuilt rival wonder. Move 1 piece');
  plot('squeeze', 'Squeeze', ['squeeze', 'hallmove'], 'Take half the rival\'s coins, rounded up. Move 1 piece');
  plot('civic', 'Seized Hall', ['burnblue', 'hallmove'], 'Throw away a rival blue card. Move 1 piece');
  plot('market', 'Shut Market', ['burnyellow', 'hallmove'], 'Throw away a rival yellow card. Move 1 piece');
  plot('silence', 'Silence', ['lock'], 'Lock away any bonus token for the whole game: on the table, the rival\'s or boxed');
  plot('rising', 'Sudden Rising', ['shield2'], '2 shields');
  plot('back', 'Back Door', ['back'], 'Build a card of the far row free, even if covered');
  plot('raid', 'Raid the Box', ['raid'], 'Build one of the cards left out so far free');
  plot('manoeuvre', 'Manoeuvre', ['hallput', 'hallout', 'hallmove'], 'Place 1 piece, remove 1 rival piece, move 1 piece');
  plot('spies', 'Spies', ['spies'], 'Take one of all the boxed bonus tokens');
  plot('upheaval', 'Upheaval', ['uproar', 'uproar2', 'hallmove'], 'Throw away 1 or 2 free cards of the pyramid. Move 1 piece');
  plot('skim', 'Skimmed Dues', ['skim'], 'Gain a coin per piece you have in the halls. The rival loses one per piece of his');
  plot('foreclose', 'Foreclosure Notice', ['take'], 'Take a rival brown or grey card');
  plot('swap', 'Forced Swap', ['swap', 'hallmove'], 'Take a rival blue or green card and give one of the same colour. Move 1 piece');
  plot('inside', 'Inside Hand', ['edict', 'hallmove'], 'Move an edict under the edict of another hall. Move 1 piece');
  plot('wreck', 'Wrecking Crew', ['wreck'], 'A built rival wonder leaves the game');
  function edict(id, ic, text, o) { o = o || {}; o.id = 'e-' + id; o.nm = text; o.text = text; o.ic = ic; o.x = 'x6'; add(D.EDICTS, o); }
  ['blue', 'green', 'yellow', 'red'].forEach(function (c) { edict('pay-' + c, ['col-' + c, 'coin'], 'Whenever anyone builds a ' + c + ' card, you gain coins equal to the age', { pay: c }); });
  ['yellow', 'red', 'green'].forEach(function (c) { edict('cut-' + c, ['col-' + c, 'cut'], 'Your ' + c + ' cards cost one symbol less: one resource, or all the coins', { cut: c }); });
  edict('cut-wonder', ['col-wonder', 'cut'], 'Your wonders cost 1 resource less', { cut: 'wonder' });
  edict('war', ['icon-shield'], '1 shield while you hold the hall', { war: 1 });
  edict('raw', ['res-stone', 'cut'], 'You buy wood, clay and stone 1 coin cheaper, never below 1', { cheap: ['wood', 'clay', 'stone'] });
  edict('made', ['res-glass', 'cut'], 'You buy glass and papyrus 1 coin cheaper, never below 1', { cheap: ['glass', 'papyrus'] });
  edict('voice', ['col-blue', 'more'], 'Your speakers count 2 more blue cards', { voice: 2 });
  edict('sell', ['coin', 'more'], 'Selling a card pays you 2 more coins', { sell: 2 });
  edict('pay-wonder', ['col-wonder', 'coin'], 'Whenever anyone raises a wonder, you gain coins equal to the age', { pay: 'wonder' });
  edict('links', ['link'], 'The rival\'s chain marks work for you too', { links: 1 });
  edict('haste', ['c-plot', 'again'], 'Recruiting a plotter gives you another turn', { haste: 1 });
  W('x6', 'w-plothouse', 'Plot House', 'W1 C1 S1 G1 P1', { coin: 6, again: 1, ask: ['plotnow'], pick: 'draw' }, 'When chosen: draw a plot. Built: use an unprepared plot, 6 coins, play again');
  W('x6', 'w-council', 'Council Isle', 'W1 C1 S1 G2', { vp: 3, ask: ['hallput', 'hallmove'], pick: 'hallput' }, 'When chosen: place 1 piece. Built: 3 points, place 1 piece, move 1');
  T('x6', 't-purse', 'Open Purse', 'Speakers and plotters cost you nothing');
  T('x6', 't-net', 'Wide Net', 'When a plotter draws two plots, keep both');

  // ---- x5 Playing Alone: five leaders and twelve decision cards. own = the leader's colour; sign: gives another turn to the leader who has it
  D.LEADERS = [
    { id: 'l-marshal', nm: 'The Marshal', col: 'purple', signs: [], tokens: ['t-strategy'] },
    { id: 'l-lawgiver', nm: 'The Lawgiver', col: 'yellow', signs: ['ring'], tokens: ['t-economy'], late: 5 },
    { id: 'l-river', nm: 'The River Queen', col: 'blue', signs: ['peak'], tokens: ['t-philosophy', 't-agriculture'] },
    { id: 'l-sage', nm: 'The Sage', col: 'grey', signs: ['ring'], tokens: ['t-law', 't-mathematics'] },
    { id: 'l-caravan', nm: 'The Caravan Queen', col: 'brown', signs: ['ring', 'peak'], tokens: ['t-economy'] }];
  D.LEADERS.forEach(function (l) { l.stem = l.id; D.BYID[l.id] = l; });
  D.DECISIONS = [['right', 'green', 'red', 'own'], ['right', 'green', 'red', 'own'], ['right', 'green', 'red', 'own'], ['right', 'red', 'green', 'own'], ['right', 'red', 'green', 'own'], ['right', 'own', 'red', 'green', 'peak'],
    ['left', 'green', 'red', 'own'], ['left', 'red', 'green', 'own'], ['left', 'red', 'green', 'own'], ['left', 'red', 'green', 'own'], ['left', 'green', 'red', 'own'], ['left', 'own', 'green', 'red', 'ring']].map(function (q) { return { from: q[0], cols: q.slice(1, 4), sign: q[4] || '' }; });

  // ---- the single cards. The build cost of the World Fair is not public: ours is that of Marble Barrow, the wonder nearest to it (2 points and a free card)
  W('x1', 'w-worldfair', 'World Fair', 'C2 G2 P1', { vp: 2, ask: ['back'] }, '2 points, build a card of the far row free');
  W('x2', 'w-torch', 'Harbour Torch', 'W1 C1 S1 G1 P1', { vp: 5, ask: ['lots'] }, '5 points. Of the 3 cards left out, you build 1, the rival 1');
  plot('echo', 'The Echo', ['echo'], 'Do again what any used plot did, yours or the rival\'s', 'x7');
  // the same two wonders with another picture: they take the place of the first ones
  var again = {}; ['w-sky-tomb', 'w-archive-of-dust'].forEach(function (id) { var o = {}, b = D.BYID[id]; for (var k in b) o[k] = b[k]; o.id = o.stem = id + '-b'; o.x = 'x4'; again[id] = D.BYID[o.id] = o; });

  // what the sets hold with the boxes of x switched on
  function of(list, x) { return list.filter(function (o) { return x && x[o.x]; }); }
  D.wondersOf = function (x) { return (x && x.x4 ? D.WONDERS.map(function (w) { return again[w.id] || w; }) : D.WONDERS).concat(of(D.XWONDERS, x)); };
  D.tokensOf = function (x) { return D.TOKENS.concat(of(D.XTOKENS, x)); };
  if (typeof module !== 'undefined') module.exports = D;
})();
