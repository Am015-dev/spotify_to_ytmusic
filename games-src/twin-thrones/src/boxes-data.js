// Twin Thrones add-on boxes: the list of switches, and what lies in each box. Names are ours, numbers are the published ones (EXPANSION-RULES.md). (FLAG: G.x)
(function () {
  var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./data.js') : TT;
  // sum: what it changes, said on the title. mark: the sign on every piece of the box
  D.BOXES = { x3: { nm: 'The High Gods', sum: 'Choose gods in Age I, call on them later.' } };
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

  // what the sets hold with the boxes of x switched on
  function of(list, x) { return list.filter(function (o) { return x && x[o.x]; }); }
  D.wondersOf = function (x) { return D.WONDERS.concat(of(D.XWONDERS, x)); };
  D.tokensOf = function (x) { return D.TOKENS.concat(of(D.XTOKENS, x)); };
  if (typeof module !== 'undefined') module.exports = D;
})();
