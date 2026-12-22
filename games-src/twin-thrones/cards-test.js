// Twin Thrones: every card and wonder against a table typed from the published lists (22 Dec 2026), and the base rules no other test covers. node cards-test.js; exit 1 on failure.
// Row: name part of the id | cost | what it does. W C S G P goods, $ coins, vp points, sh shields, >x gives a link, <x free by a link, 1x sells that good at 1.
var E = require('./src/engine.js'), D = require('./src/data.js'), bad = [], n = 0;
function ok(name, cond, info) { n++; if (!cond) { bad.push(name); console.log('FAIL ' + name + (info ? ': ' + info : '')); } }
var L = { wood: 'W', clay: 'C', stone: 'S', glass: 'G', papyrus: 'P' };
var T = {
  '1 brown': ['timber-stand||W1', 'hewing-camp|$1|W1', 'mud-basin||C1', 'brick-cut|$1|C1', 'rock-face||S1', 'gravel-pit|$1|S1'],
  '1 grey': ['glass-kiln|$1|G1', 'reed-press|$1|P1'],
  '1 blue': ['open-stage||vp3 >mask', 'shrine||vp3 >moon', 'bathhouse|S1|vp3 >drop'],
  '1 green': ['herb-garden|G1|wheel vp1', 'weights-hall|P1|scale vp1', 'scribe-room|$2|quill >book', 'remedy-shop|$2|mortar >gear'],
  '1 yellow': ['roadside-inn||$4 >jug', 'timber-depot|$3|1W', 'clay-depot|$3|1C', 'stone-depot|$3|1S'],
  '1 red': ['pony-pen|W1|sh1 >horse', 'barrack-yard|C1|sh1 >sword', 'stake-fence|$2|sh1 >tower', 'lookout||sh1'],
  '2 brown': ['sawpit|$2|W2', 'kiln-yard|$2|C2', 'deep-quarry|$2|S2'],
  '2 grey': ['glassblower||G1', 'drying-rack||P1'],
  '2 blue': ['judges-hall|W2 G1|vp5', 'hero-monument|C2|vp4 <mask >column', 'sun-temple|W1 P1|vp4 <moon >sun', 'water-arch|S3|vp5 <drop', 'podium|W1 S1|vp4 >podium'],
  '2 green': ['herbarium|W1 P2|wheel vp1 >harp', 'measure-hall|W1 G2|scale vp1 >lamp', 'scholar-court|W1 S1 G1|quill vp2 <book', 'apothecary-guild|C2 S1|mortar vp2 <gear'],
  '2 yellow': ['open-bazaar|$3 C1|G/P', 'caravan-post|$2 G1 P1|W/C/S', 'customs-quay|$4|1G 1P', 'brewhouse||$6 >barrel'],
  '2 red': ['horse-yard|W1 C1|sh1 <horse', 'barracks|$3|sh1 <sword', 'archery-range|W1 S1 P1|sh2 >target', 'parade-ground|C2 G1|sh2 >helmet', 'city-wall|S2|sh2'],
  '3 blue': ['pantheon|W1 C1 P2|vp6 <sun', 'gardens|W2 C2|vp6 <column', 'town-hall|W2 S3|vp7', 'palace|W1 C1 S1 G2|vp7', 'obelisk|S2 G1|vp5', 'fountain|C2 S1 P1|vp5 <podium'],
  '3 green': ['star-gazers|W2 G1 P1|sundial vp3', 'planetarium|W1 S1 G2|sundial vp3', 'globe-hall|C1 G1 P1|globe vp2 <harp', 'chart-room|S1 P2|globe vp2 <lamp'],
  '3 yellow': ['trade-chamber|P2|vp3 $3/grey', 'beacon-quay|C2 G1|vp3 $1/yellow <jug', 'sand-arena|W1 C1 S1|vp3 $2/wonder <barrel', 'grand-port|W1 G1 P1|vp3 $2/brown', 'armory|S2 G1|vp3 $1/red'],
  '3 red': ['bastion|C1 S2 P1|sh2 <tower', 'siege-yard|W3 G1|sh2 <target', 'arsenal|W2 C3|sh3', 'war-pavilion|$8|sh3', 'high-fort|C2 S2|sh2 <helmet'],
  '3 purple': ['merchants|W1 C1 G1 P1|yellow v1 c1', 'shipowners|C1 S1 G1 P1|brown+grey v1 c1', 'builders|W1 C1 S2 G1|wonder v2 c0', 'magistrates|W2 C1 P1|blue v1 c1', 'scientists|W2 C2|green v1 c1', 'tacticians|C1 S2 P1|red v1 c1', 'moneylenders|W2 S2|coins v0 c0 per3']
};
function cost(c) { return (c.coin ? ['$' + c.coin] : []).concat(D.RES.filter(function (r) { return c[r]; }).map(function (r) { return L[r] + c[r]; })).join(' '); }
function what(c) {
  var t = [], g = c.guild; if (g) return g.cols.join('+') + ' v' + g.vp + ' c' + g.coin + (g.per3 ? ' per3' : '');
  for (var r in c.prod || {}) t.push(L[r] + c.prod[r]);
  if (c.choice) t.push(c.choice.map(function (r) { return L[r]; }).join('/')); if (c.price) c.price.forEach(function (r) { t.push('1' + L[r]); });
  if (c.shields) t.push('sh' + c.shields); if (c.sci) t.push(c.sci); if (c.vp) t.push('vp' + c.vp); if (c.coin) t.push('$' + c.coin);
  if (c.perCol) t.push('$' + c.perCol.coin + '/' + c.perCol.cols.join('+')); if (c.perWonder) t.push('$' + c.perWonder + '/wonder');
  if (c.from) t.push('<' + c.from); if (c.gives) t.push('>' + c.gives); return t.join(' ');
}
var total = 0;
Object.keys(T).forEach(function (k) {
  var a = k.split(' '), own = D.CARDS.filter(function (c) { return !c.x && c.age === +a[0] && c.col === a[1]; }); total += T[k].length;
  ok('Age ' + k + ': number of cards', own.length === T[k].length, own.length + ' of ' + T[k].length);
  T[k].forEach(function (row) { var q = row.split('|'), c = own.filter(function (x) { return x.id.replace(/^(a\d|g)-/, '') === q[0]; })[0]; ok('Age ' + k + ' ' + q[0], c && cost(c.cost) === q[1] && what(c) === q[2], c && cost(c.cost) + '|' + what(c)); });
});
ok('73 cards in all', total === 73 && D.CARDS.filter(function (c) { return !c.x; }).length === 73);
var W = { 'bronze-titan': 'C3 G1', 'sky-tomb': 'S3 P1', 'moon-grove': 'W1 S1 G1 P1', 'terraced-orchard': 'W2 G1 P1', 'archive-of-dust': 'W3 G1 P1', 'marble-barrow': 'C2 G2 P1', 'stone-riddle': 'C1 S1 G2', 'beacon-isle': 'W1 S1 P2', 'grand-arena': 'W1 S2 G1', 'thunder-idol': 'W1 C1 S1 P2', 'merchant-road': 'C2 S2 P1', 'sunken-harbor': 'W2 C1 S1' };
Object.keys(W).forEach(function (k) { var w = D.BYID['w-' + k]; ok('Wonder cost ' + k, w && cost(w.cost) === W[k], w && cost(w.cost)); });

// ---- rules
function blank() { var G = E.newGame({ seed: 5 }), k = 0; while (G.phase === 'draft' && k++ < 20) E.apply(G, E.validMoves(G)[0]); G.players.forEach(function (P) { P.cards = []; P.tokens = []; P.wonders = []; P.coins = 30; }); G.turn = 0; G.pend = []; G.pyr.forEach(function (c) { c.taken = 1; }); return G; }
function put(G, ids) { ids.concat('a1-rock-face').forEach(function (id, k) { var c = G.pyr[19 - k]; c.id = id; c.taken = 0; c.up = 1; }); return G; }
function at(id, G) { return G.pyr.filter(function (c) { return c.id === id && !c.taken; })[0].i; }
var G = put(blank(), ['a1-lookout', 'a1-shrine']); G.players[0].wonders.push({ id: 'w-stone-riddle', card: null }); G.players[0].tokens.push('t-theology');
E.apply(G, { t: 'wonder', i: at('a1-lookout', G), w: 'w-stone-riddle' }); ok('a wonder with an extra turn plus the rites token: still my turn', G.turn === 0);
E.apply(G, { t: 'discard', i: at('a1-shrine', G) }); ok('... and only one extra turn', G.turn === 1);
for (var s = 1; s < 40; s++) {
  G = E.newGame({ seed: s }); var used = G.decks[1].concat(G.decks[2], G.decks[3]), k = 0;
  if (used.length !== 60) ok('60 cards in play', false); while (!G.over && k++ < 300) { var M = E.validMoves(G); E.apply(G, M[(s + k * 7) % M.length]); }
  if (G.discard.some(function (id) { return used.indexOf(id) < 0; })) ok('a card left out in set-up is never in the discard pile', false, 'seed ' + s);
}
ok('cards left out in set-up stay out of the discard pile (39 games)', true);
G = put(blank(), ['g-merchants', 'a1-lookout', 'a1-shrine']); G.players[0].cards = ['a1-clay-depot']; G.players[1].cards = ['a1-timber-depot', 'a1-stone-depot', 'a2-brewhouse'];
var c0 = G.players[0].coins, pay = E.buildInfo(G, 0, E.C('g-merchants')).coins; E.apply(G, { t: 'build', i: at('g-merchants', G) }); ok('a guild pays at once for the city that has more now (the rival, 3)', G.players[0].coins === c0 - pay + 3);
G.players[0].cards.push('a2-customs-quay', 'a2-open-bazaar', 'a2-caravan-post'); c0 = G.players[0].coins; ok('... and scores at the end for the city that has more then (mine, 4)', E.score(G, 0).guild === 4 && G.players[0].coins === c0);
G = put(blank(), ['a3-armory', 'a1-shrine', 'a1-lookout']); G.players[0].cards = ['a1-pony-pen', 'a1-barrack-yard']; c0 = G.players[0].coins; pay = E.buildInfo(G, 0, E.C('a3-armory')).coins; E.apply(G, { t: 'build', i: at('a3-armory', G) }); ok('a yellow card pays coins when built', G.players[0].coins === c0 - pay + 2);
E.apply(G, { t: 'discard', i: at('a1-shrine', G) }); c0 = G.players[0].coins; E.apply(G, { t: 'build', i: at('a1-lookout', G) }); ok('... and nothing for a red card built later', G.players[0].coins === c0);
var F = require('./src/first.js').newGame(1); ok('first game: the published split of eight wonders', F.players.map(function (P) { return P.wonders.map(function (w) { return w.id.slice(2); }).sort().join(); }).join('|') === 'beacon-isle,moon-grove,sky-tomb,thunder-idol|bronze-titan,grand-arena,merchant-road,sunken-harbor');
console.log(bad.length ? 'FAIL cards-test: ' + bad.length + ' of ' + n : 'PASS cards-test: ' + n + ' checks'); process.exit(bad.length ? 1 : 0);
