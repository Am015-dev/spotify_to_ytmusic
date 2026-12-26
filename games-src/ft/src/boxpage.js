// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every card, tile, person and piece, box by box =====================
// book = the number of different pieces in the printed box (coverage.json). Everything listed comes from the game's own tables (data.js, djinns.js);
// n is how many of a piece the box holds. The switches are those of the New game screen (UI.setup.ex, keepSetup).
const BXP = (() => {
  const base = DJINNS.filter(d => !d.set).map(d => d.k), dj = set => DJINNS.filter(d => d.set === set).map(d => d.k), tribes = Object.keys(MEEPLE_COUNT);
  const tiles = (b, L) => L.map((t, i) => `t:${b}:${i}`), TL = { base: TILESET, artisans: TILESET_ART, sultan: TILESET_WHIM };
  const G1 = (k, l, ids) => ({ k, l, ids });
  const GR = {
    base: () => [G1('t', 'Tiles', tiles('base', TILESET)), G1('p', 'People', tribes.map(c => 'p:base:' + c)), G1('o', 'Camels, palms, palaces and tracks', ['o:camel', 'o:marker', 'o:palm', 'o:palace', 'o:track', 'o:order']),
      G1('g', 'Goods cards', Object.keys(RNAME).map(r => 'g:' + r)), G1('d', 'Djinns', base.map(k => 'd:' + k))],
    promos: () => [G1('d', 'Djinns', dj('promos').map(k => 'd:' + k))],
    artisans: () => [G1('t', 'Tiles', tiles('artisans', TILESET_ART)), G1('p', 'People, tents and mountains', ['p:artisans:artisan', 'o:tent', 'o:mountain']), G1('i', 'Items', Object.keys(ITEMS).map(k => 'i:' + k)),
      G1('d', 'Djinns', dj('artisans').concat('sadim', 'sirra').map(k => 'd:' + k))],
    thieves: () => [G1('c', 'Cutpurses', Object.keys(THIEVES).map(k => 'c:' + k)), G1('d', 'Djinns', dj('thieves').map(k => 'd:' + k))],
    sultan: () => [G1('t', 'Tiles', tiles('sultan', TILESET_WHIM)), G1('p', 'Extra people', tribes.map(c => 'p:sultan:' + c)), G1('o', 'For a fifth player', ['o:camel5', 'o:marker5', 'o:tent5', 'o:track5', 'o:order5']),
      G1('w', 'Wish cards', Object.keys(WISHES).map(k => 'w:' + k)), G1('d', 'Djinns', dj('sultan').map(k => 'd:' + k))]
  };
  const sum = a => a.reduce((s, n) => s + n, 0), row = (L, f) => `<span class="bprow">${L.map(f).join('')}</span>`, path = L => row(L, c => `<span class="stone"><b>${c}</b></span>`);
  const camels = L => row(L, i => pic('token-camel-' + i));
  // the pieces that are not cards or tiles: name, what it is, how many, picture, rule. 6 turn markers, 12 palms and 10 palaces as in engine.js newGame
  const OTHER = {
    camel: ['Camels', 'Player pieces', 2 * CAMELS[3] + 2 * CAMELS[2], () => camels([0, 1, 2, 3]), 'Leave the last tile empty and it is yours: put a camel there. Each player has ' + CAMELS[3] + ', or ' + CAMELS[2] + ' with 2 players.'],
    marker: ['Turn markers', 'Player pieces', 6, () => camels([0, 1, 2, 3]), 'Each round, put a marker on a free spot of the turn order track and pay its price. With 2 players, two markers each.'],
    palm: ['Palm trees', 'Land pieces', 12, () => pic('token-palm'), 'An Oasis must get a palm: 3 points for whoever holds the tile.'],
    palace: ['Palaces', 'Land pieces', 10, () => pic('token-palace'), 'A Hamlet must get a palace: 5 points for whoever holds the tile.'],
    track: ['Turn order track', BIDTRACK_STD.length + ' spots', 1, () => path(BIDTRACK_STD), 'Pay the number of your spot. A higher price plays first; at the same price the later bidder plays first.'],
    order: ['Bid order track', 'The line of who bids next', 1, () => camels([1, 0, 3, 2]), 'The next round, you bid in the order you played.'],
    tent: ['Tents', 'For 2 to 4 players', 4, () => row([0, 1, 2, 3], i => pic('token-tent-' + i)), 'Your one tent can claim a tile instead of a camel. Its tile also scores 1 for each red tile around it.'],
    mountain: ['Mountains', 'Two on each Workshop', 2 * TILESET_ART[0][2], () => `<span class="bptile bpmt">${pic('tile-workshop')}</span>`, 'Mountains stand above and left of each Workshop. They stop people who walk, not Shadows, Masons or the tent.'],
    camel5: ['Camels of a fifth player', 'Player pieces', CAMELS[5], () => camels([4]), 'A fifth player places ' + CAMELS[5] + ' camels.'],
    marker5: ['Turn marker of a fifth player', 'Player piece', 1, () => camels([4]), 'One marker on the turn order track each round.'],
    tent5: ['Tent of a fifth player', 'Player piece', 1, () => pic('token-tent-4'), 'Used when The Crafters are in the game as well.'],
    track5: ['Turn order track for 5', BIDTRACK_5.length + ' spots', 1, () => path(BIDTRACK_5), 'Two may bid 5, 3 or 1: the later one plays first.'],
    order5: ['Bid order track for 5', 'The line of who bids next', 1, () => camels([4, 1, 0, 3, 2]), 'With five players, the next round is bid in the order you played.']
  };
  const COST = { EF: 'Pay 1 Sage or 1 Mystic, on your own turn.', EEF: 'Pay 1 Sage and 1 more Sage or Mystic, on your own turn.', F: 'Pay 1 Mystic, on your own turn.', 'F+': 'Pay Mystics while you bid.' };
  const n1 = n => n + ' in the box';
  function card(id) {
    const [t, k, c] = id.split(':');
    if (t === 't') { const [key, v, n, col] = TL[k][+c], D = TILEDEF[key], blue = col ? col === 'blue' : D.blue; return { n: D.n + (key === 'sacred' && v > 9 ? ` (${v})` : ''), ty: `${blue ? 'Blue' : 'Red'} tile, ${D.block ? '' : v + ' points, '}${n1(n)}`, copies: n, face: `<span class="bptile ${blue ? 'blue' : 'red'}">${pic('tile-' + key)}${D.block ? '' : `<b>${v}</b>`}</span>`, x: D.x }; }
    if (t === 'p') { const n = k === 'base' ? MEEPLE_COUNT[c] : k === 'sultan' ? 3 : 15; return { n: MPLUR[c], ty: `${k === 'sultan' ? 'Extra people' : 'Tribe'}, ${n1(n)}`, copies: n, face: pawn(c), x: MHELP[c] }; }   // 3 and 15: engine.js newGame
    if (t === 'o') { const o = OTHER[k]; return { n: o[0], ty: o[2] > 1 ? `${o[1]}, ${n1(o[2])}` : o[1], copies: o[2], face: o[3](), x: o[4] }; }
    if (t === 'g') { const n = RESOURCE_COUNT[k]; return { n: RNAME[k], ty: `Goods card, ${n1(n)}`, copies: n, pic: pic('good-' + k), x: k === 'fakir' ? 'Never scores and is never sold. Each one spent adds a Mason or a Shadow step, or replaces a Sage.' : 'Sets of different goods score 1, 3, 7, 13, 21, 30, 40, 50, 60 points for 1 to 9 kinds. You may sell sets at the end of your turn for that many coins.' }; }
    if (t === 'd') { const d = DJ[k]; return { n: d.n, ty: `Djinn, ${d.vp} points`, copies: 1, pic: pic('djinn-' + k), x: d.x, y: [['Use', d.cost ? COST[d.cost] : 'Always works.']], foot: d.pub === 0 ? ['The points on the printed card are in no public source, so ours has 0.'] : [] }; }
    if (t === 'i') { const I = ITEMS[k]; return { n: I.n, ty: `${I.kind === 'magic' ? 'Magic item, used once' : 'Precious item'}, ${n1(I.cp)}`, copies: I.cp, pic: pic('item-' + k), x: I.x }; }
    if (t === 'c') return { n: THIEVES[k].n, ty: `Cutpurse, ${THIEFVP} points if never sent`, copies: 1, pic: pic('thief-' + k), x: THIEVES[k].x, y: [['Hire', 'At a Shrine instead of a djinn, for the same price. From your next turn, send it after its colour did its work.']], foot: k === 'artisan' ? ['Plays only with The Crafters.'] : [] };
    const W = WISHES[k]; return { n: W.n, ty: `Wish card, ${W.g} coins`, copies: 1, face: `<div class="wcard"><div class="wi">${wishIcons(k)}</div></div>`, x: W.x, foot: [W.art && 'Plays only with The Crafters.', W.pub === 0 && `The coins of this card are in no public picture, so ours pays ${W.g}.`].filter(Boolean) };
  }
  const pieces = b => sum(GR[b]().map(g => sum(g.ids.map(i => card(i).copies))));
  const box = (b, n, d, k, book, p) => ({ b, n, d, k, book, p, what: 'different pieces', groups: GR[b], get print() { return `Playing pieces in this box: ${pieces(b)}, all in the game.`; } });
  const B = [box('base', 'The base game', 'The land, the five tribes, goods and djinns.', null, 51, 'Not made as pieces: the cloth bag (the program draws), 96 gold coins (coins are a number beside each name), 5 summary sheets (the Rules pages say the same) and the score pad (the result screen adds up).'),
    box('promos', 'Three more djinns', 'Three extra djinn cards.', ['promos'], 3),
    box('artisans', 'The Crafters', 'A sixth tribe, items, tents and mountains.', ['artisans'], 20, 'Sadim and Sirra replace the two base djinns of the same name: their text now covers Crafters. Not made as pieces: 5 summary sheets and a score pad.'),
    box('thieves', 'Cutpurses', 'Hire them at a Shrine and send them at your rivals.', ['thieves'], 7),
    box('sultan', 'Wonder Cities', 'Wish cards, cities that score together, a lake, a fifth player.', ['sultan'], 37, 'With five players and no Crafters this box is always in. Not made as pieces: 42 gold coins, a summary sheet and a score pad.')];
  const page = GXBOX({ boxes: B, card, open: '[data-bx-open]', get: k => !!UI.setup.ex[k], put: (k, v) => { UI.setup.ex[k] = v; }, save: keepSetup, title: () => UI.modal === 'start', render: () => render() });
  return Object.assign(page, { pieces });
})();
