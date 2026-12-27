// Sea Wing, printed content (switch sets.wing). What each card does is the printed one (content/x2.json: rule book, glossary, photo); names, pictures
// and words are ours. sea.js and tide.js keep our own Sea Wing cards, now an extra of their own (sets.sea).
var WH_WING = (function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function', D = NODE ? require('./data.js') : WH_DATA, E;
  if (NODE) require('./sea.js');
  function P(G, s) { return G.pl[s]; }
  function on(G) { return !!(G.sets && G.sets.wing); }

  // ---- animals: no, name, cost, size, tank room (-1: land only), icons, continent, printed appeal, reef effect, abilities, more
  var SAY = {
    MARK: function () { return 'After the action, put your token on a display animal: thrown away, it comes to you; taken any other way, you get 2 money.'; },
    WAVE: function (v) { return '+' + v + ' appeal.'; }, TIP: function (v) { return '+' + v + ' money.'; }, FAME: function (v) { return '+' + v + ' reputation.'; }, INVENTIVE: function (v) { return '+' + v + ' X-token.'; },
    HELP: function () { return 'nothing of its own, but it wakes the reef.'; },
    TRADE: function () { return 'Change 1 X-token into 5 money, or 5 money into 1 X-token.'; }, SEA_MAGNET: function () { return 'Take every sea card in the display.'; },
    POSTURING: function () { return 'Place a kiosk or pavilion for free.'; }, VENOM: function () { return 'Sting: each zoo ahead on appeal gets 1 sting token (alone: 1 X-token).'; },
    SYMBIOSIS: function () { return 'Use one ability of another sea animal of yours (never a reef effect).'; }, BOOST_SPONSORS: function () { return 'After the action, Sponsors may go to slot 1 or 5.'; },
    TAKE: function () { return 'Take 1 card from the deck or within reputation range.'; }, CONSTRICTION: function () { return 'Squeeze: each zoo ahead of you gets squeeze tokens (alone: a card to slot 1).'; },
    CLEVER: function () { return 'After the action, any action card may go to slot 1.'; }, DIGGING: function () { return 'Once: throw away a display card, or swap a hand card for a new one.'; },
    SHIFT: function () { return 'Bring 1 helper back from the board.'; }, CONS: function () { return '+1 conservation.'; },
    GLIDE: function (v) { return 'Discard up to ' + v + ' cards. For each sea icon on them: 1 reputation, 2 appeal or a free kiosk or pavilion.'; },
    SHARK: function (v) { return 'Throw away up to ' + v + ' display animal' + (v > 1 ? 's' : '') + ' in reputation range and gain half their appeal, rounded down.'; },
    CUT_DOWN: function () { return 'Remove 1 empty standard enclosure and get 2 money for each of its spaces.'; },
    CAMOUFLAGE: function () { return 'The next animal you play this turn may miss 1 condition.'; }, POUCH: function () { return 'Tuck 1 hand card under it for 2 appeal.'; },
    SCUBA: function () { return 'Turn over one card per sea and reptile icon of yours, keep 1 sponsor.'; }, MARKETING: function () { return 'You may play a hand sponsor by paying its level.'; },
    ADAPT: function (v) { return 'Draw ' + v + ' final card' + (v > 1 ? 's' : '') + ', then discard ' + v + '.'; }, PILFERING_1: function () { return 'The zoo with most appeal gives you 5 money or a hand card (alone: draw 1).'; },
    BOOST_ASSOCIATION: function () { return 'After the action, Association may go to slot 1 or 5.'; }, PETTING_ZOO_ANIMAL: function () { return '3 appeal for each farm friend icon in your zoo.'; },
    GANG: function () { return 'Turn cards over until a primate icon shows, keep that card; the others go under the deck.'; }, JUMPING: function (v) { return 'Break marker +' + v + ', gain ' + v + ' money.'; },
    HUNTER: function (v) { return 'Turn over ' + v + ' cards, keep 1 animal.'; }
  };
  var art = {}, PICS = [601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614, 615, 616];
  var animals = [];
  function A(no, name, cost, size, tank, cat, cont, ap, reef, abs, o) {
    var k = function (x) { var p = x.split(':'); return { k: p[0], v: p[1] == null ? null : +p[1] }; };
    var a = { id: 'a' + no, name: name, cost: cost, size: size, rock: 0, water: 0, req: {}, cat: cat.split(' '), cont: cont ? [cont] : [], sp: tank >= 0 ? [{ t: 'aq', n: tank }] : [], std: false, ap: ap, cp: 0, rp: 0, ab: abs ? abs.split(' ').map(k) : [], set: 'wing' };
    if (reef) a.reef = k(reef);
    if (cat.indexOf('sea') === 0) a.tide = 1;   // the wave mark
    for (var q in o || {}) a[q] = o[q];
    var t = function (x) { return SAY[x.k](x.v == null ? 1 : x.v); };
    a.says = a.ab.map(t); a.text = a.says.concat(a.reef ? ['Reef: ' + t(a.reef)] : []).join(' ');
    art[no] = o && o.pic || PICS[(no - 529) % PICS.length];
    animals.push(a);
  }
  A(529, 'Waving Anemone', 6, 1, 1, 'sea', 'aus', 3, 'MARK', '');
  A(530, 'Clown Darter', 10, 1, 1, 'sea', 'aus', 3, 'WAVE:2', '');
  A(531, 'Palette Tang', 9, 1, 1, 'sea', 'asi', 4, 'TRADE', '');
  A(532, 'Drifting Bloom', 4, 1, 0, 'sea', null, 1, null, 'SEA_MAGNET');
  A(533, 'Pearl Nautilus', 11, 2, 1, 'sea', 'aus', 4, 'POSTURING', '');
  A(534, 'Bluering Octopus', 12, 2, 1, 'sea', 'aus', 4, 'TIP:3', 'VENOM:1');
  A(535, 'Mimic Cuttle', 7, 1, 1, 'sea', 'ame', 2, 'HELP', 'SYMBIOSIS');
  A(536, 'Zebra Moray', 9, 2, 1, 'sea', 'afr', 4, 'BOOST_SPONSORS', '');
  A(537, 'Coil Kraken', 14, 2, 1, 'sea', 'afr', 5, 'TAKE', 'CONSTRICTION', { req: { uni: 1 } });
  A(538, 'Spine Lionfish', 16, 2, 1, 'sea', 'asi', 6, 'INVENTIVE:1', 'VENOM:1', { req: { sci: 1 } });
  A(539, 'Sunburst Grouper', 12, 1, 1, 'sea', 'ame', 5, 'CLEVER', '');
  A(540, 'Banded Sea Snail', 15, 2, 2, 'sea', 'asi', 5, 'FAME:1', 'VENOM:1');
  A(541, 'Goatfish Shoal', 16, 2, 1, 'sea', 'asi', 7, 'DIGGING:1', '');
  A(542, 'Cleaner Wrasse Court', 22, 3, 2, 'sea', 'afr', 6, 'SHIFT', '', { cp: 1, req: { uni: 1 } });
  A(543, 'Cloak Manta', 23, 5, 4, 'sea', 'asi', 8, 'CONS', 'GLIDE:3', { rp: 1, req: { a2: 1 } });
  A(544, 'Sand Fang Shark', 20, 4, 3, 'sea pred', 'ame', 5, 'SHARK:1', '', { rp: 1 });
  A(545, 'Toothed Skimmer', 21, 4, 3, 'sea sea', 'afr', 9, null, 'CUT_DOWN', { cp: 1, req: { sea: 1 } });
  A(546, 'Great Banner Shark', 32, 5, 4, 'sea pred', 'aus', 8, null, 'SHARK:2', { cp: 1, rock: 1, req: { a2: 1 } });
  A(547, 'Stone Mimic', 8, 1, 0, 'sea', 'eur', 3, null, 'SYMBIOSIS', { rock: 1 });
  A(548, 'Sand Sole', 7, 1, 1, 'sea', 'eur', 2, null, 'CAMOUFLAGE POUCH:1', { rock: 1 });
  A(549, 'Rock Octopus', 9, 3, 2, 'sea', 'eur', 5, null, 'CAMOUFLAGE', { rock: 1, req: { sci: 1 } });
  A(550, 'Fan Ray', 10, 3, 2, 'sea', 'eur', 6, null, 'GLIDE:2', { req: { rep: 3 } });
  var rh = function (n) { return [{ t: 'aq', n: n }, { t: 'rh', n: n }]; };
  A(551, 'Old Shellback', 23, 4, 3, 'sea rept', 'eur', 8, null, 'SCUBA MARKETING', { sp: rh(3), pic: 610 });
  A(552, 'Reef Hawksbill', 17, 3, 2, 'sea rept', 'ame', 6, null, 'SCUBA', { sp: rh(2), pic: 610 });
  A(553, 'Seagrass Cow', 15, 1, 1, 'sea herb', 'ame', 5, null, 'ADAPT:1');
  A(554, 'Cape Waddler', 18, 3, 2, 'sea bird', 'afr', 6, null, 'ADAPT:2', { std: true, rock: 1, water: 1, rp: 1, req: { a2: 1 }, pic: 616 });
  A(555, 'Ridge Baboon', 18, 3, -1, 'prim', 'asi', 6, null, 'PILFERING_1', { std: true, rock: 1, cp: 1, req: { sci: 1 }, pic: 502 });
  A(556, 'Glutton Cub', 15, 3, -1, 'bear pred', 'eur', 5, null, 'BOOST_ASSOCIATION', { std: true, rock: 1, rp: 1, pic: 620 });
  A(557, 'Meadow Alpaca', 7, 1, -1, 'pet', null, 0, null, 'PETTING_ZOO_ANIMAL', { sp: [{ t: 'pz', n: 1 }], pic: 519 });
  A(558, 'Treetop Howler', 16, 4, -1, 'prim', 'ame', 6, null, 'GANG', { std: true, rock: 1, cp: 1, req: { uni: 1 }, pic: 619 });
  A(559, 'Cliff Gelada', 17, 3, -1, 'prim', 'afr', 7, null, 'GANG JUMPING:2', { std: true, rock: 1, pic: 619 });
  A(560, 'Sunset Galah', 12, 3, -1, 'bird', 'aus', 6, null, 'HUNTER:2', { std: true, rock: 1, water: 1, sp: [{ t: 'av', n: 1 }], pic: 621 });

  function S(n, name, lvl, req, icons, rp, text, kinds, tide) { return { id: 's' + n, n: n, name: name, lvl: lvl, req: req, rock: 0, water: 0, icons: icons, ap: 0, cp: 0, rp: rp, text: text, kinds: kinds, bld: false, house: [], tide: tide ? 1 : 0, set: 'wing' }; }
  var sponsors = [
    S(265, 'Stall Chain', 4, { kiosk: 1 }, [], 0, 'Now: a free kiosk. Each break: 1 money per kiosk in the other zoos. End: 1 conservation for 5 kiosks.', ['IMMEDIATE', 'INCOME', 'ENDGAME']),
    S(266, 'Tide Scholar', 4, {}, ['sea'], 0, 'Each sea icon played into any zoo: 3 money.', ['PASSIVE'], 1),
    S(267, 'Barn Mouser', 5, { maxAppeal: 25 }, ['pred'], 0, 'Now: 1, 3 or 5 appeal for 1, 4 or 7 kiosks and pavilions. End: 1 conservation per kiosk with 3 empty spaces beside it, at most 3.', ['IMMEDIATE', 'ENDGAME']),
    S(268, 'Europe Summit', 5, {}, ['eur'], 0, 'Now: 2, 5 or 10 money for 1, 3 or 5 Europe icons. Each Europe icon you add: mark a display animal after the action. End: 1 conservation for 3 donations.', ['IMMEDIATE', 'PASSIVE', 'ENDGAME']),
    S(270, 'Deep Dive Crew', 5, {}, ['sci', 'sea'], 0, 'Each sea icon you add: retire a person sponsor of yours for 1 conservation, or turn over 3 cards and keep 1 sponsor.', ['PASSIVE'], 1),
    S(272, 'Edge Annex', 5, { s2: 1 }, [], 0, 'Now: a free 3-space enclosure. Your 3-space enclosures on the border count as 5 spaces. End: 1 conservation if every border space is covered.', ['IMMEDIATE', 'ENDGAME']),
    S(273, 'Field Journal', 4, { sci: 1 }, ['sci'], 0, 'Now: you may make 1 donation. Every donation costs 1 less per research icon of yours.', ['IMMEDIATE', 'PASSIVE']),
    S(275, 'Stable Friend', 3, { rep: 6 }, ['pet'], 0, 'Now: you may take 1 farm friend from the discard pile. Each farm friend icon played into any zoo: 2 money.', ['IMMEDIATE', 'PASSIVE']),
    S(276, 'Path Gardener', 6, {}, [], 0, 'Now: a free pavilion, then 1 appeal per pavilion of yours. Each pavilion you place: 1 X-token, at most 1 an action.', ['IMMEDIATE', 'PASSIVE']),
    S(277, 'Orca Survey', 3, { sci: 2, sea: 1 }, ['sci'], 3, 'Now: 3 reputation.', ['IMMEDIATE'], 1)];
  var projects = [{ id: 'p133', name: 'Ocean Fund', kind: 'base', icon: 'sea', slots: [{ cp: 5, rp: 0, need: 5 }, { cp: 4, rp: 0, need: 4 }, { cp: 2, rp: 0, need: 2 }], set: 'wing' }];
  var finals = [
    { id: 'f012', name: 'Shape Parade', key: 'shapes', th: [4, 6, 7, 8], text: 'Different building shapes in your zoo' },
    { id: 'f013', name: 'One Homeland', key: 'oneland', th: [3, 4, 5, 6], text: 'Icons of one continent you supported no continent project for' },
    { id: 'f014', name: 'One Family', key: 'onekind', th: [3, 4, 5, 6], text: 'Icons of one animal kind you supported no kind project for' },
    { id: 'f015', name: 'Picnic Corners', key: 'pairs', th: [2, 3, 4, 5], text: 'Pairs of a kiosk and a pavilion' },
    { id: 'f016', name: 'Open Gates', key: 'conds', th: [4, 7, 10, 12], text: 'Conditions printed on the cards in your zoo' },
    { id: 'f017', name: 'World Zoo', key: 'intl', th: [], text: '1 conservation for each continent where you have more icons than the zoo on your right, partner zoos count twice, at most 4' }];
  // ---- alternate action cards: two a zoo, each replaces the card of that kind. short: what the action row says (side I, side II)
  // the four sponsors with a building of their own (photo); outlines in the map's q,r
  function B(n, name, lvl, req, icons, o, text, kinds, shape) { var s = S(n, name, lvl, req, icons, 0, text, kinds); s.bld = true; for (var k in o) s[k] = o[k]; D.shapes['s' + n] = shape; sponsors.push(s); }
  var KNAME = { animals: 'Animals', build: 'Build', cards: 'Cards', assoc: 'Association', sponsors: 'Sponsors' }, alts = [];
  function L(kind, v, name, short, short2, text) { alts.push({ id: 'x-' + (kind === 'assoc' ? 'association' : kind) + '-' + v, kind: kind, v: v, name: name, short: short, short2: short2 || short, text: text }); }
  L('animals', 1, 'Easygoing Keeper', 'Waive 1 need', null, 'When the action lets you play 2 animals and you play only 1, it may miss 1 condition.');
  L('animals', 2, 'Field Scout', 'Scout if none', null, 'With no animal in hand afterwards, turn over 4 cards (side II: 6) and keep 1.');
  L('animals', 3, 'Welcome Deal', '1st 2 cheaper', '2 money: +1', 'Side I: the first animal costs 2 less. Side II: for each animal you may pay 2 money for 1 appeal.');
  L('animals', 4, 'Window Shopper', 'Mark a card', 'Mark, +1 rep', 'After the action, mark a display animal: thrown away, it comes to you; taken any other way, you get 2 money. Side II: an animal you play from under your own mark also brings 1 reputation.');
  L('build', 1, 'Picnic Builder', 'Extra pavilion', null, 'You may build 1 extra pavilion for 3 money (side II: 2), outside the size of the action.');
  L('build', 2, 'Snack Builder', 'Extra kiosk', null, 'You may build 1 extra kiosk for 3 money (side II: 2), outside the size of the action.');
  L('build', 3, 'Roomy Plans', '+1 size', '+1, repeats', 'This action is 1 stronger. Side II: you may also build several buildings of one kind.');
  L('build', 4, 'Terrain Crew', 'Rock & water', null, 'Once an action you may build over 1 rock or water space. It costs 2 money (side II: pays you 2).');
  L('cards', 1, 'Full Basket', 'No discard', null, 'You never discard after drawing with this card.');
  L('cards', 2, 'Second Look', 'Swap 1 first', 'Swap 2 first', 'Before drawing, throw away a display or hand card for a new one, once (side II: twice).');
  L('cards', 3, 'Early Bird', 'Snap from 3', 'Snap from 2', 'Take a display card at strength 3 (side II: 2, and two cards at 5).');
  L('cards', 4, 'Quick Shuffle', '2: to slot 1', 'Free slot 1', 'After the action, you may move an action card to slot 1 for 2 money (side II: free).');
  L('sponsors', 2, 'Fund Drive', '+3 money', '+5 money', 'When this action brings you money, from the break or from a sponsor you play, you get 3 more, once (side II: 5 more).');
  L('sponsors', 3, 'Clear Out', 'Sell 1 sponsor', 'Sell or -2', 'Once an action: discard a hand sponsor for 4 money. Side II: discard any hand card, for 4 money or to count one sponsor 2 levels less.');
  L('sponsors', 4, 'Talent Swap', 'Swap a sponsor', 'Break + play', 'Side I: once an action, discard a hand sponsor to take a display sponsor. Side II: when you choose the break and its money, you may discard any hand card to play a hand sponsor by paying its level.');
  L('assoc', 1, 'Long Distance', 'Any partner', 'Any + school', 'A partner zoo may come from the supply, not only the board. Side II: a university too.');
  L('assoc', 2, 'Extra Hands', 'Hire a helper', 'Helper: -2', 'Side I: instead of a project you may wake a new helper. Side II: one more helper on a task makes it 2 cheaper.');
  L('assoc', 3, 'Spare Time', 'Spare: X', 'Cheap donation', 'Side I: strength left over gives 1 X-token. Side II: a donation costs 1 less per X-token you hold.');
  sponsors.push(S(269, 'Paddock Stretcher', 5, {}, ['aus'], 0, 'Each Oceania icon you add: you may make a standard enclosure 1 space larger. If an animal lives in it, take 2 appeal. End: 1 appeal per tucked card, at most 5.', ['PASSIVE', 'ENDGAME']));
  sponsors.push(S(280, 'Grand Makeover', 3, {}, [], 0, 'No more map bonuses. Now: move up to 3 buildings, then you may build a pavilion and a kiosk. End: 5 appeal if your map is full.', ['IMMEDIATE', 'ENDGAME']));
  B(271, 'Bone Diggings', 5, {}, ['sci'], {}, 'Build it in your zoo (5 spaces). Placement bonuses it covers count twice. End: 1 conservation if every placement bonus of the map is covered.', ['ENDGAME'], [[0, 0], [1, -1], [2, -1], [3, -2], [0, 1]]);
  B(274, 'Zoo Mascot', 3, {}, [], { ap: 1 }, 'Build it in your zoo (1 space). Each break: 1 appeal. End, counted last: 2 appeal for each zoo with more appeal than yours.', ['INCOME', 'ENDGAME'], [[0, 0]]);
  B(278, 'Rainforest Hall', 6, { s2: 1, ame: 1, rep: 6 }, ['sea', 'herb', 'prim'], { ap: 4, cp: 2, rp: 1, rock: 1, water: 1 }, 'Build it beside water and rock (5 spaces).', ['IMMEDIATE'], [[0, 0], [1, 0], [2, -1], [3, -2], [2, 0]]);
  B(279, 'Glass Passage', 4, { s2: 1 }, [], { ap: 2, tide: 1 }, 'Build it on 2 water spaces. It houses up to 2 sea animals. End: 3 or 5 appeal for 1 or 2 aquariums beside it.', ['ENDGAME'], [[0, 0], [1, 0]]);
  // ---- management plans: 2 icons, three equal places of 2 conservation, each with its own extra; playing the card gives the bonus in 'play'
  function M(n, name, icon, first, play, word, gift) {
    projects.push({ id: 'p' + n, name: name, kind: 'plan', icon: icon, play: play, set: 'wing', slots: [{ cp: 2, rp: 0, need: 2, extra: first }, { cp: 2, rp: 0, need: 2, extra: 'sci' }, { cp: 2, rp: 0, need: 2, extra: 'find:' + icon }],
      text: 'Needs 2 ' + word + ' icons. Playing it: ' + gift + '. Three places of 2 conservation. First: ' + gift.replace(/^1 reputation$/, 'your reef effects') + '. Second: 1 reputation per 2 research icons. Third: find a ' + word + ' card in the deck.' });
  }
  M(134, 'Hunters Charter', 'pred', 'hunt', 'hunt', 'predator', 'look at 1 card per predator icon, keep 1 animal');
  M(135, 'Flock Charter', 'bird', 'stall', 'stall', 'bird', 'a free kiosk or pavilion');
  M(136, 'Scale Charter', 'rept', 'sun', 'sun', 'reptile', 'sell up to 2 cards for 4 money each');
  M(137, 'Grazing Charter', 'herb', 'dig', 'dig', 'grazer', 'swap up to 2 cards');
  M(138, 'Tide Charter', 'sea', 'reef', 'rep', 'sea', '1 reputation');
  M(139, 'Troop Charter', 'prim', 'clever', 'clever', 'primate', 'one action card may go to slot 1');
  L('sponsors', 1, 'Coin Trader', 'Trade X / 5', 'Trade or rep', 'Once an action: change 1 X-token into 5 money or back. Side II: or pay either one for 1 reputation.');
  L('assoc', 4, 'Second Wind', 'Go again at 5', 'Again, or draw', 'At strength 5 you may skip the task, put this card on slot 1 and take another action. Side II: instead of a donation you may take 1 card (deck or reputation range).');
  function plan(G, s, what, pr) {
    var p = P(G, s), why = pr.name, c, out = [];
    if (what === 'hunt') return top(G, s, E.icons(G, s).pred || 0, 'animal', why);
    if (what === 'stall') return E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk', 'pavilion'], n: 1, why: why });
    if (what === 'sun') return E.ability(G, s, 'SUN_BATHING', 2, pr);
    if (what === 'dig') return E.ability(G, s, 'DIGGING', 2, pr);
    if (what === 'clever') return E.ability(G, s, 'CLEVER', null, pr);
    if (what === 'rep') return E.gainRep(G, s, 1, why);
    if (what === 'sci') return E.gainRep(G, s, Math.floor((E.icons(G, s).sci || 0) / 2), why);
    if (what === 'reef') return p.zoo.slice().reverse().forEach(function (id) { var a = E.CARD[id]; if (a.reef) E.ability(G, s, a.reef.k, a.reef.v, a); });
    var icon = what.slice(5);
    while ((c = E.drawOne(G)) && out.length < 300) { var x = E.CARD[c]; if ((x.cat || x.icons || []).indexOf(icon) >= 0) { p.hand.push(c); E.log(G, s, 'finds ' + E.nameOf(c), why); break; } out.push(c); }
    out.forEach(function (y) { G.deck.unshift(y); });
  }
  sponsors.sort(function (a, b) { return a.n - b.n; });
  // ---- base cards that the box replaces by a card with other numbers (same name and picture, id + w). The other replaced cards only name the sea kind too, as E.CATS does
  var copy = function (list, id, o) { return Object.assign({}, list.filter(function (x) { return x.id === id; })[0], { id: id + 'w', set: 'wing' }, o); };
  var newFinals = [copy(D.finals, 'f001', { th: [1, 2, 3, 4] }), copy(D.finals, 'f003', { th: [3, 4, 5, 7] }), copy(D.finals, 'f005', { th: [2, 3, 4, 5] }), copy(D.finals, 'f008', { th: [3, 5, 7, 9] }), copy(D.finals, 'f010', { th: [1, 3, 5, 6] }), copy(D.finals, 'f011', { th: [2, 4, 6, 7] })];
  var newCards = [copy(D.projects, 'p131', { slots: [{ cp: 4, rp: 0, need: 3 }, { cp: 3, rp: 0, need: 2 }, { cp: 2, rp: 0, need: 1 }] }),
    copy(D.sponsors, 's250', { water: 2, icons: ['rept', 'sea'], text: 'Building next to 2 water spaces. Each reptile icon you add: sell up to 2 hand cards for 4 money each.' })];
  D.shapes.s250w = D.shapes.s250;
  var AGAIN = ['f001w', 'f003w', 'f005w', 'f008w', 'f009', 'f010w', 'f011w', 'p101', 'p102', 'p131w', 's207', 's208', 's225', 's226', 's227', 's250w', 's261', 's262'];   // all 18 replaced cards, for the boxes page
  D.wing = { newFinals: newFinals, newCards: newCards, again: AGAIN, alts: alts, altName: KNAME, animals: animals, sponsors: sponsors, projects: projects, finals: finals, art: art, sponsorArt: { 269: 252, 280: 215, 270: 209, 272: 263, 265: 210, 266: 236, 267: 252, 268: 211, 273: 208, 275: 253, 276: 215, 277: 209 }, finalArt: { 12: 4, 13: 9, 14: 9, 15: 2, 16: 3, 17: 9 } };

  // ---------------------------------------------------------------- abilities the base game does not have
  function after(G, e) { (G.afterQ = G.afterQ || []).push(e); }
  function top(G, s, n, filter, why) { var l = []; for (var i = 0; i < n; i++) { var c = E.drawOne(G); if (c) l.push(c); } E.push(G, { k: 'keepOf', seat: s, pool: l, keep: 1, why: why, filter: filter }); }
  function isSea(c) { var x = E.CARD[c]; return (x.cat || x.icons || []).indexOf('sea') >= 0; }
  function ability(G, s, k, v, a, again) {   // true: handled here
    var p = P(G, s), why = a.name, i, c;
    switch (k) {
      case 'HELP': return true;
      case 'MARK': after(G, { k: 'mark', seat: s, why: why }); return true;
      case 'TRADE': E.push(G, { k: 'trade', seat: s, why: why }); return true;
      case 'SEA_MAGNET': G.disp.forEach(function (c, i) { if (c && isSea(c)) { E.takeDisp(G, s, i); E.log(G, s, 'takes ' + E.nameOf(c), why); } }); return true;
      case 'SYMBIOSIS': E.push(G, { k: 'symb', seat: s, from: a.id, why: why }); return true;
      case 'TAKE': E.push(G, { k: 'take', seat: s, n: 1, why: why }); return true;
      case 'SHIFT': if (p.wFree < p.wTotal) p.wFree++; return true;
      case 'CONS': E.gainCons(G, s, 1, why); return true;
      case 'GLIDE': E.push(G, { k: 'glide', seat: s, n: v, why: why }); return true;
      case 'SHARK': E.push(G, { k: 'shark', seat: s, n: v, sum: 0, why: why }); return true;
      case 'CUT_DOWN': E.push(G, { k: 'cut', seat: s, why: why }); return true;
      case 'CAMOUFLAGE': p.camo = G.turn + 1; return true;
      case 'SCUBA': var ic = E.icons(G, s); top(G, s, (ic.sea || 0) + (ic.rept || 0), 'sponsor', why); return true;
      case 'MARKETING': E.push(G, { k: 'okapi', seat: s, free: true, why: why }); return true;
      case 'ADAPT': var got = 0; for (i = 0; i < v; i++) if (G.finDeck.length) { p.finals.push(G.finDeck.pop()); got++; } for (i = 0; i < got; i++) E.push(G, { k: 'finalDrop', seat: s }); return true;
      case 'GANG': var out = []; while ((c = E.drawOne(G)) && out.length < 300) { if ((E.CARD[c].cat || E.CARD[c].icons || []).indexOf('prim') >= 0) { p.hand.push(c); E.log(G, s, 'finds ' + E.nameOf(c), why); break; } out.push(c); } out.forEach(function (x) { G.deck.unshift(x); }); return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- sponsors
  function count(p, t) { return p.bld.filter(function (b) { return b.type === t; }).length; }
  function has(p, n) { return p.spons.indexOf('s' + n) >= 0; }
  function sponsor(G, s, sp) {
    var p = P(G, s);
    switch (sp.n) {
      case 265: return E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk'], n: 1, why: sp.name });
      case 267: var st = count(p, 'kiosk') + count(p, 'pavilion'); return E.gainAppeal(G, s, st >= 7 ? 5 : st >= 4 ? 3 : st >= 1 ? 1 : 0, sp.name);
      case 268: var e = E.icons(G, s).eur || 0; return E.gainMoney(G, s, e >= 5 ? 10 : e >= 3 ? 5 : e >= 1 ? 2 : 0, sp.name);
      case 280:
        E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk'], n: 1, why: sp.name });
        E.push(G, { k: 'freeBuild', seat: s, types: ['pavilion'], n: 1, why: sp.name });
        return E.push(G, { k: 'shift', seat: s, moved: [], why: sp.name });
      case 272: return E.push(G, { k: 'freeBuild', seat: s, types: ['enc3'], n: 1, why: sp.name });
      case 273: return E.push(G, { k: 'gift', seat: s, why: sp.name });
      case 275: return E.push(G, { k: 'horse', seat: s, why: sp.name });
      case 276: E.push(G, { k: 'gardener', seat: s, why: sp.name }); return E.push(G, { k: 'freeBuild', seat: s, types: ['pavilion'], n: 1, why: sp.name });
    }
  }
  function income(G, s, sp) { if (sp.n === 274) E.gainAppeal(G, s, 1, sp.name);
    if (sp.n === 265) E.gainMoney(G, s, G.pl.reduce(function (n, q, i) { return n + (i === s ? 0 : count(q, 'kiosk')); }, 0), sp.name); }
  function endCons(G, s, sp) {
    var p = P(G, s);
    if (sp.n === 269) { E.gainAppeal(G, s, Math.min(5, Object.keys(p.tuck).reduce(function (m, k) { return m + p.tuck[k]; }, 0)), sp.name); return 0; }
    if (sp.n === 280) { var all = E.mapInfo(p), used = E.covered(p); if (all.keys.every(function (k) { return !all.buildable(k) || used[k]; })) E.gainAppeal(G, s, 5, sp.name); return 0; }
    if (sp.n === 265) return count(p, 'kiosk') >= 5 ? 1 : 0;
    if (sp.n === 268) return (p.donations || 0) >= 3 ? 1 : 0;
    if (sp.n === 272) return Object.keys(E.mapInfo(p).border).every(function (k) { return E.covered(p)[k]; }) ? 1 : 0;
    if (sp.n === 271) { var at = E.mapInfo(p), got = E.covered(p); return at.keys.every(function (k) { return !at.cells[k].bonus || got[k]; }) ? 1 : 0; }
    if (sp.n === 279) {
      var here = E.mapInfo(p), mine = p.bld.filter(function (b) { return b.type === 's279'; })[0];
      var by = !mine ? 0 : p.bld.filter(function (b) { return /^tank/.test(b.type) && b.cells.some(function (k) { return mine.cells.some(function (m) { return here.nb[m].indexOf(k) >= 0; }); }); }).length;
      E.gainAppeal(G, s, by >= 2 ? 5 : by ? 3 : 0, sp.name); return 0;
    }
    if (sp.n !== 267) return 0;
    var I = E.mapInfo(p), cov = E.covered(p);
    return Math.min(3, p.bld.filter(function (b) { return b.type === 'kiosk' && I.nb[b.cells[0]].filter(function (k) { return I.buildable(k) && !cov[k]; }).length >= 3; }).length);
  }
  function last(G) {   // Zoo Mascot: after everything else
    var a = G.pl.map(function (p) { return p.appeal; });
    G.pl.forEach(function (p, s) { if (has(p, 274)) { var g = 2 * a.filter(function (v, i) { return i !== s && v > a[s]; }).length; E.gainAppeal(G, s, g, 'Zoo Mascot (end)'); if (p.endBk) { p.endBk.appeal += g; p.endBk.sponsorAppeal += g; p.endBk.vp = E.vpOf(p); } } });
  }
  function icons(G, s, cnt) {   // cnt: icons just added to the zoo of seat s
    G.pl.forEach(function (q, i) {
      for (var j = 0; j < (cnt.sea || 0); j++) if (has(q, 266)) E.gainMoney(G, i, 3, 'Tide Scholar');
      for (j = 0; j < (cnt.pet || 0); j++) if (has(q, 275)) E.gainMoney(G, i, 2, 'Stable Friend');
    });
    for (j = 0; j < (cnt.sea || 0); j++) if (has(P(G, s), 270)) E.push(G, { k: 'dive', seat: s, why: 'Deep Dive Crew' });
    for (j = 0; j < (cnt.aus || 0); j++) if (has(P(G, s), 269)) E.push(G, { k: 'grow', seat: s, why: 'Paddock Stretcher' });
    for (j = 0; j < (cnt.eur || 0); j++) if (has(P(G, s), 268)) after(G, { k: 'mark', seat: s, why: 'Europe Summit' });
  }
  function placed(G, s, type) { var p = P(G, s); if (type === 'pavilion' && has(p, 276) && !p.x276) { p.x276 = true; E.gainX(G, s, 1, 'Path Gardener'); } }

  // ---------------------------------------------------------------- final cards
  function shape(type) {   // one mark per outline, however it is turned
    var c = D.shapes[type] || [[0, 0]], best = null;
    for (var r = 0; r < 6; r++) {
      var mq = Math.min.apply(null, c.map(function (x) { return x[0]; })), mr = Math.min.apply(null, c.map(function (x) { return x[1]; }));
      var k = c.map(function (x) { return (x[0] - mq) + ',' + (x[1] - mr); }).sort().join(' ');
      if (!best || k < best) best = k;
      c = c.map(function (x) { return [-x[1], x[0] + x[1]]; });
    }
    return best;
  }
  var KINDCARD = { p108: 'bird', p109: 'pred', p110: 'herb', p111: 'rept', p112: 'prim', p133: 'sea', p601: 'sea' }, LANDCARD = { p103: 'afr', p104: 'ame', p105: 'aus', p106: 'asi', p107: 'eur' };
  function finalCount(G, s, key) {
    var p = P(G, s), c = E.icons(G, s);
    function one(list, cards) { var used = {}; p.supported.forEach(function (id) { var k = E.CARD[id].icon; if (cards[id]) used[k] = 1; }); return list.reduce(function (m, k) { return used[k] ? m : Math.max(m, c[k] || 0); }, 0); }
    switch (key) {
      case 'shapes': var seen = {}; p.bld.forEach(function (b) { seen[shape(b.type)] = 1; }); return Object.keys(seen).length;
      case 'oneland': return one(E.CONTS, LANDCARD);
      case 'onekind': return one(E.CATS, KINDCARD);
      case 'pairs': return Math.min(count(p, 'kiosk'), count(p, 'pavilion'));
      case 'conds': return p.zoo.concat(p.spons).reduce(function (n, id) { var r = E.CARD[id].req || {}; return n + Object.keys(r).reduce(function (m, k) { return m + (/^(a2|s2|rep|maxAppeal|pz|uni|kiosk)$/.test(k) ? 1 : r[k]); }, 0); }, 0);
    }
    return null;
  }
  function intl(G, s) {
    if (G.n < 2) return 0;
    var c = E.icons(G, s), r = E.icons(G, (s + G.n - 1) % G.n), mine = P(G, s).partners;
    return Math.min(4, E.CONTS.filter(function (k) { return (c[k] || 0) + mine.filter(function (z) { return z === k; }).length > (r[k] || 0); }).length);
  }

  // ---------------------------------------------------------------- tokens on display animals
  function marks(G) {
    for (var id in G.marks || {}) {
      if (G.disp.indexOf(id) >= 0) continue;
      var s = G.marks[id], i = G.disc.indexOf(id); delete G.marks[id];
      if (i >= 0) { G.disc.splice(i, 1); P(G, s).hand.push(id); E.log(G, s, 'gets the marked ' + E.nameOf(id), 'Mark'); } else E.gainMoney(G, s, 2, 'Mark');
    }
  }

  // ---------------------------------------------------------------- the draft: 3 cards, keep 1 pass 2, keep 1 pass 1, then the best 2 of 3 (two kinds)
  function altOf(id) { return alts.filter(function (a) { return a.id === id; })[0]; }
  function draft(G) {
    var pool = E.shuffle(G, alts.map(function (a) { return a.id; })), d = G.draft = { hand: [], kept: [], pool: pool }, i;
    for (i = 0; i < G.n; i++) { d.hand.push(pool.splice(0, 3)); d.kept.push([]); G.pl[i].alt = {}; }
    for (i = G.n - 1; i >= 0; i--) E.push(G, { k: 'altKeep', seat: i });
    if (G.n === 1) return otherKind(G, 0);
    for (var r = 0; r < 2; r++) { E.push(G, { k: 'altPass', seat: 0 }); for (i = G.n - 1; i >= 0; i--) E.push(G, { k: 'altPick', seat: i }); }
    d.pass = 0;
  }
  function otherKind(G, s) {   // three of one kind: one more card of another kind joins them
    var d = G.draft, l = d.kept[s].concat(d.hand[s]), k = altOf(l[0]).kind;
    if (l.every(function (c) { return altOf(c).kind === k; })) d.hand[s].push(d.pool.splice(d.pool.findIndex(function (c) { return altOf(c).kind !== k; }), 1)[0]);
  }

  function install(api) {
    E = api; var H = E.H;
    H.altPick = {
      moves: function (G, e) { return G.draft.hand[e.seat].map(function (c) { return { t: 'alt', c: c }; }); },
      apply: function (G, e, mv) { var h = G.draft.hand[e.seat]; h.splice(h.indexOf(mv.c), 1); G.draft.kept[e.seat].push(mv.c); }
    };
    H.altPass = { auto: function (G) { var d = G.draft; d.hand.unshift(d.hand.pop()); if (++d.pass === 2) for (var i = 0; i < G.n; i++) otherKind(G, i); } };
    H.altKeep = {
      moves: function (G, e) {
        var p = P(G, e.seat), had = Object.keys(p.alt);
        if (had.length === 2) return [];
        return G.draft.kept[e.seat].concat(G.draft.hand[e.seat]).filter(function (c) { return had.indexOf(altOf(c).kind) < 0; }).map(function (c) { return { t: 'alt', c: c }; });
      },
      apply: function (G, e, mv) { var a = altOf(mv.c); P(G, e.seat).alt[a.kind] = a.v; E.log(G, e.seat, 'takes the ' + KNAME[a.kind] + ' card ' + a.name, ''); E.push(G, e); }
    };
    H.altPay = {   // Welcome Deal, side II
      moves: function (G, e) { return P(G, e.seat).money >= 2 ? [{ t: 'pay', yes: true }, { t: 'pay', yes: false }] : []; },
      apply: function (G, e, mv) { if (mv.yes) { P(G, e.seat).money -= 2; E.gainAppeal(G, e.seat, 1, e.why); } }
    };
    H.spDrop = {   // Clear Out (money) and Talent Swap (then a display sponsor)
      moves: function (G, e) {
        var h = P(G, e.seat).hand, can = function (c) { return E.sponsorOptions(G, e.seat, 1, 99, { handOnly: true, payLevel: true }).some(function (m) { return m.c !== c; }); };
        var out = E.uniq(h).filter(function (c) { return (e.any || E.CARD[c].type === 'sponsor') && (!e.play || can(c)); }).map(function (c) { return { t: 'drop', c: c }; });
        return e.play && out.length ? out.concat({ t: 'skip' }) : out;
      },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var p = P(G, e.seat); p.hand.splice(p.hand.indexOf(mv.c), 1); E.discard(G, mv.c); if (e.less) return; if (e.play) E.push(G, { k: 'okapi', seat: e.seat, free: true, why: e.why }); else if (e.take) E.push(G, { k: 'spTake', seat: e.seat, why: e.why }); else E.gainMoney(G, e.seat, 4, e.why); }
    };
    H.spTake = {
      moves: function (G) { var out = []; G.disp.forEach(function (c, i) { if (c && E.CARD[c].type === 'sponsor') out.push({ t: 'snap', i: i }); }); return out; },
      apply: function (G, e, mv) { var c = E.takeDisp(G, e.seat, mv.i); E.log(G, e.seat, 'takes ' + E.nameOf(c), e.why); }
    };
    H.shift = {   // Grand Makeover: up to 3 buildings, each once
      moves: function (G, e) {
        var out = [];
        if (e.moved.length < 3) P(G, e.seat).bld.forEach(function (b, i) { if (!b.printed && e.moved.indexOf(i) < 0 && spots(G, e.seat, i).length) out.push({ t: 'shift', i: i }); });
        return out.length ? out.concat({ t: 'done' }) : [];
      },
      apply: function (G, e, mv) { if (mv.t === 'done') return; e.moved.push(mv.i); E.push(G, e); E.push(G, { k: 'relocate', seat: e.seat, i: mv.i, why: e.why }); }
    };
    function spots(G, s, i) {   // where building i could stand instead; its animals keep their rock and water
      var p = P(G, s), b = p.bld.splice(i, 1)[0], was = b.cells.slice().sort().join(), size = b.type.indexOf('enc') === 0 ? +b.type.slice(3) : 0;
      var l = E.legalPlacements(G, s, b.type, E.CARD[b.type] ? { sponsor: b.type } : {}).filter(function (cs) {
        return cs.slice().sort().join() !== was && (b.cells.length === cs.length || !size) && b.an.every(function (id) { var a = E.CARD[id]; return E.hasSp(p, 219) || (E.adjCount(p, cs, 'R') >= a.rock && E.adjCount(p, cs, 'W') >= a.water); });
      });
      p.bld.splice(i, 0, b); return l;
    }
    H.relocate = {
      moves: function (G, e) { var b = P(G, e.seat).bld[e.i], out = spots(G, e.seat, e.i).map(function (cs) { return { t: 'build', b: b.type, cells: cs }; }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; P(G, e.seat).bld[e.i].cells = mv.cells.slice(); E.log(G, e.seat, 'moves a building', e.why); E.cover(G, e.seat, mv.cells, e.why); }
    };
    H.grow = {   // Paddock Stretcher
      moves: function (G, e) {
        var p = P(G, e.seat), I = E.mapInfo(p), cov = E.covered(p), out = [];
        p.bld.forEach(function (b, i) {
          if (!/^enc[1-4]$/.test(b.type)) return;
          var seen = {};
          b.cells.forEach(function (k) { I.nb[k].forEach(function (n) { if (!seen[n] && !cov[n] && I.buildable(n) && (I.cells[n].t !== '2' || E.upg(p, 'build'))) { seen[n] = 1; out.push({ t: 'grow', i: i, cell: n }); } }); });
        });
        return out.length ? out.concat({ t: 'skip' }) : [];
      },
      apply: function (G, e, mv) {
        if (mv.t === 'skip') return;
        var b = P(G, e.seat).bld[mv.i]; b.cells.push(mv.cell); b.type = 'enc' + (+b.type.slice(3) + 1); E.log(G, e.seat, 'enlarges an enclosure', e.why); if (b.occ) E.gainAppeal(G, e.seat, 2, e.why); E.cover(G, e.seat, [mv.cell], e.why);
      }
    };
    function freeSpot(G) { var out = []; G.disp.forEach(function (c, i) { if (c && E.CARD[c].type === 'animal' && !(G.marks && G.marks[c] != null)) out.push(i); }); return out; }
    H.mark = { moves: function (G) { return freeSpot(G).map(function (i) { return { t: 'mark', i: i }; }); }, apply: function (G, e, mv) { (G.marks = G.marks || {})[G.disp[mv.i]] = e.seat; E.log(G, e.seat, 'marks ' + E.nameOf(G.disp[mv.i]), e.why); } };
    H.trade = {
      moves: function (G, e) { var p = P(G, e.seat), out = []; if (p.x > 0) out.push({ t: 'trade', o: 'money' }); if (p.money >= 5 && p.x < E.D.maxX) out.push({ t: 'trade', o: 'x' }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { var p = P(G, e.seat); if (mv.o === 'money') { p.x--; E.gainMoney(G, e.seat, 5, e.why); } else if (mv.o === 'x') { p.money -= 5; E.gainX(G, e.seat, 1, e.why); } }
    };
    H.symb = {
      moves: function (G, e) { var out = []; E.uniq(P(G, e.seat).zoo).forEach(function (id) { var a = E.CARD[id]; if (id !== e.from && a.cat.indexOf('sea') >= 0) a.ab.forEach(function (x, i) { if (x.k !== 'SYMBIOSIS') out.push({ t: 'symb', c: id, i: i }); }); }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var x = E.CARD[mv.c].ab[mv.i]; E.ability(G, e.seat, x.k, x.v, E.CARD[e.from]); }
    };
    H.glide = {
      moves: function (G, e) { var out = E.uniq(P(G, e.seat).hand).filter(function (c) { var x = E.CARD[c]; return (x.cat || x.icons || []).indexOf('sea') >= 0; }).map(function (c) { return { t: 'glide', c: c }; }); return out.length ? out.concat({ t: 'stop' }) : []; },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return;
        var p = P(G, e.seat), x = E.CARD[mv.c], k = (x.cat || x.icons || []).filter(function (q) { return q === 'sea'; }).length;
        p.hand.splice(p.hand.indexOf(mv.c), 1); E.discard(G, mv.c); if (e.n > 1) E.push(G, { k: 'glide', seat: e.seat, n: e.n - 1, why: e.why });
        for (var i = 0; i < k; i++) E.push(G, { k: 'glideGain', seat: e.seat, why: e.why });
      }
    };
    H.glideGain = {
      moves: function () { return ['rep', 'appeal', 'stall'].map(function (o) { return { t: 'glideGain', o: o }; }); },
      apply: function (G, e, mv) { if (mv.o === 'rep') E.gainRep(G, e.seat, 1, e.why); else if (mv.o === 'appeal') E.gainAppeal(G, e.seat, 2, e.why); else E.push(G, { k: 'freeBuild', seat: e.seat, types: ['kiosk', 'pavilion'], n: 1, why: e.why }); }
    };
    H.shark = {
      moves: function (G, e) { var p = P(G, e.seat), out = []; if (e.n > 0) G.disp.forEach(function (c, i) { if (c && E.inRange(p, i) && E.CARD[c].type === 'animal') out.push({ t: 'shark', i: i }); }); return out.length ? out.concat({ t: 'stop' }) : []; },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return H.shark.empty(G, e);
        var c = G.disp[mv.i]; G.disp[mv.i] = null; e.sum += E.CARD[c].ap; e.n--; E.log(G, e.seat, 'the shark takes ' + E.nameOf(c), e.why); E.discard(G, c); E.push(G, e);
      },
      empty: function (G, e) { if (e.sum) E.gainAppeal(G, e.seat, Math.floor(e.sum / 2), e.why); e.sum = 0; }
    };
    H.cut = {
      moves: function (G, e) { var out = []; P(G, e.seat).bld.forEach(function (b, i) { if (/^enc/.test(b.type) && !b.occ && !b.an.length) out.push({ t: 'cut', i: i }); }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var p = P(G, e.seat), b = p.bld.splice(mv.i, 1)[0]; p.full = false; E.PLOTS.areas(G, e.seat); E.gainMoney(G, e.seat, 2 * D.buildings[b.type].size, e.why); }
    };
    H.gift = {   // Field Journal: one donation now, whatever side the Association card shows
      moves: function (G, e) { return E.donationCost(G, e.seat) <= P(G, e.seat).money ? [{ t: 'donate' }, { t: 'skip' }] : []; },
      apply: function (G, e, mv) { if (mv.t !== 'skip') E.donate(G, e.seat); }
    };
    H.horse = {
      moves: function (G) { var out = E.uniq(G.disc).filter(function (c) { return E.CARD[c].type === 'animal' && E.CARD[c].cat.indexOf('pet') >= 0; }).map(function (c) { return { t: 'horse', c: c }; }); return out.length ? out.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; G.disc.splice(G.disc.indexOf(mv.c), 1); P(G, e.seat).hand.push(mv.c); E.log(G, e.seat, 'takes ' + E.nameOf(mv.c), e.why); }
    };
    H.dive = {
      moves: function (G, e) { return P(G, e.seat).spons.filter(function (id) { return D.people.indexOf(E.CARD[id].n) >= 0; }).map(function (id) { return { t: 'dive', c: id }; }).concat({ t: 'dive' }); },
      apply: function (G, e, mv) { if (!mv.c) return top(G, e.seat, 3, 'sponsor', e.why); var p = P(G, e.seat); p.spons.splice(p.spons.indexOf(mv.c), 1); E.discard(G, mv.c); E.gainCons(G, e.seat, 1, e.why); }
    };
    H.gardener = { auto: function (G, e) { E.gainAppeal(G, e.seat, count(P(G, e.seat), 'pavilion'), e.why); } };
  }
  return { install: install, plan: plan, last: last, on: on, ability: ability, sponsor: sponsor, income: income, endCons: endCons, icons: icons, placed: placed, finalCount: finalCount, intl: intl, marks: marks, shape: shape, draft: draft, altOf: altOf };
})();
if (typeof module !== 'undefined') module.exports = WH_WING;
