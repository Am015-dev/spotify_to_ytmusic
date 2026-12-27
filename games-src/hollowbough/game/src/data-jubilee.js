// The Jubilee (box x6): the printed content in our own words. Entries go to the END of the game's lists (old saves keep their numbers) and carry x:'jubilee'. Table: content/x6.json.
(function (g) {
  var HB = g.HB = g.HB || {}, D = HB.DATA || (typeof require === 'function' ? require('./data.js') : null); D = D.DATA || D;
  var add = function (list, more) { more.forEach(function (e) { e.x = 'jubilee'; list.push(e); }); };
  var J = HB.JUBILEE = { name: 'The Jubilee', cards: [] };
  J.basic = [{ key: 'bev_five_colours', name: 'Five Colours Bunting', need: { production: 1, destination: 1, governance: 1, traveler: 1, prosperity: 1 }, pts: 4, like: 'contest_bright_ribbon', text: 'Needs a card of each of the 5 colours in your city. Worth 4 points.' }];
  // need: n cards of a sort in your city (kind/unique, or colour); cost: goods paid, disc: cards discarded from your hand
  var ev = function (key, name, what, need, pts, like, cost, disc) { var pay = cost ? ' Pay ' + Object.keys(cost).map(function (r) { return cost[r] + ' ' + (r === 'berry' ? 'berries' : r); }).join() : disc ? ' Discard ' + disc + ' cards' : ''; return { key: 'sev_' + key, name: name, text: what + ' in your city.' + (pay ? pay + ' to claim.' : '') + ' Worth ' + pts + ' points.', req: [], colors: null, need: need, cost: cost || null, disc: disc || 0, pts: pts, score: { flat: pts }, short: pts + ' points', like: like }; };
  J.special = [
    ev('one_of_a_kind', 'One of a Kind Street', '4 unique buildings', { kind: 'construction', unique: true, n: 4 }, 5, 'contest_tall_tower'),
    ev('open_doors', 'Open Doors Evening', '4 red cards', { color: 'red', n: 4 }, 6, 'contest_snug_home', { resin: 2 }),
    ev('roof_rows', 'Rows of Roofs', '5 common buildings', { kind: 'construction', unique: false, n: 5 }, 5, 'contest_snug_home'),
    ev('long_supper', 'Long Table Supper', '5 common critters', { kind: 'critter', unique: false, n: 5 }, 5, 'contest_pie_table'),
    ev('faces', 'Hall of Faces', '4 unique critters', { kind: 'critter', unique: true, n: 4 }, 5, 'contest_big_voice'),
    ev('wayside', 'Wayside Camp', '4 tan cards', { color: 'tan', n: 4 }, 6, 'contest_full_basket', { twig: 2 }),
    ev('cart_race', 'Harvest Cart Race', '5 green cards', { color: 'green', n: 5 }, 6, 'contest_full_basket', { berry: 2 }),
    ev('lamp_gala', 'Lamplit Gala', '4 purple cards', { color: 'purple', n: 4 }, 6, 'contest_shiny_stone', null, 3),
    ev('wardens', 'Meeting of Wardens', '4 blue cards', { color: 'blue', n: 4 }, 6, 'contest_odd_find', { pebble: 1 })
  ];
  J.forest = [
    { key: 'forest_busy_orchard', name: 'Busy Orchard', text: 'Activate 2 green cards of yours.', like: 'contest_pie_table' },
    { key: 'forest_pitch_pines', name: 'Pitch Pines', text: 'Gain 3 resin.', like: 'contest_tall_tower' },
    { key: 'forest_forked_bough', name: 'Forked Bough', text: 'Gain 2 resin or 2 berries.', like: 'contest_full_basket' },
    { key: 'forest_twig_exchange', name: 'Twig Exchange', text: 'Pay all of 3 twigs, then gain any 3 goods.', like: 'contest_tall_tower' }
  ];
  add(D.basicEvents, J.basic); add(D.specialEvents, J.special); add(D.forest, J.forest);
  J.ribbons = [
    { key: 'green', name: 'Green Fields Ribbon', color: 'green', text: 'Most green cards: 6 points, second most: 3.' },
    { key: 'critters', name: 'Good Neighbours Ribbon', kind: 'critter', text: 'Most critters: 6 points, second most: 3.' },
    { key: 'buildings', name: 'Stout Walls Ribbon', kind: 'construction', text: 'Most buildings: 6 points, second most: 3.' },
    { key: 'red', name: 'Open Road Ribbon', color: 'red', text: 'Most red cards: 6 points, second most: 3.' },
    { key: 'blue', name: 'Quiet Council Ribbon', color: 'blue', text: 'Most blue cards: 6 points, second most: 3.' },
    { key: 'purple', name: 'Blooming Corner Ribbon', color: 'purple', text: 'Most purple cards: 6 points, second most: 3.' },
    { key: 'tan', name: 'Wayfarer Ribbon', color: 'tan', text: 'Most tan cards: 6 points, second most: 3.' }
  ];
  J.tokens = [{ cost: { twig: 3 }, cards: 1 }, { cost: { resin: 2 }, cards: 2 }, { cost: { pebble: 1 }, cards: 3 }, { cost: { berry: 2 }, cards: 2 }];
  J.tokens.forEach(function (t, i) { var r = Object.keys(t.cost)[0]; t.key = 'stall_' + r; t.name = { twig: 'Twig', resin: 'Resin', pebble: 'Pebble', berry: 'Berry' }[r] + ' Stall'; t.text = t.cost[r] + ' ' + (r === 'berry' ? 'berries' : r + (r === 'resin' || t.cost[r] === 1 ? '' : 's')) + ' and ' + t.cards + (t.cards === 1 ? ' card' : ' cards') + '.'; });
  // one each game, 2 offered, 1 kept
  J.powers = [
    { key: 'newt', name: 'Pool Newt', text: 'A wild token lies on each basic place. Visit the place and take its token too: 1 good of any kind, at once.' },
    { key: 'crest', name: 'Red Crest', text: 'You may hold 2 more cards. After you draw, you may draw 1 more.' },
    { key: 'sly', name: 'Sly Tail', text: 'At a forest place you may instead use any place, not a lasting one, where a rival worker stands.' },
    { key: 'prickle', name: 'Prickleback', text: 'A basic or forest visit that gave no berry gives 1. For a building, 2 berries may stand for 1 good, once per building.' },
    { key: 'basker', name: 'Sun Basker', text: 'Unused forest places form your own pile. Each season draw 3 and keep 1 that only you may visit.' },
    { key: 'crumb', name: 'Crumb Finder', text: 'After a basic or forest visit, gain 1 good you have none of.' },
    { key: 'digger', name: 'Deep Digger', text: 'When a worker brings you goods, you may trade 1 of them for 1 pebble.' },
    { key: 'slider', name: 'River Slider', text: 'For a building, resin may stand for any good.' },
    { key: 'night', name: 'Night Eyes', text: 'You may hold 1 more card. After you place a worker: you may discard 1 card, and you may draw 1. Give the drawn card away to draw 2.' },
    { key: 'bill', name: 'Flat Bill', text: 'Five point tokens start on this card. Once a turn, spend 1 for any 1 good and 1 card from the deck or meadow. Unspent ones score.' },
    { key: 'whisker', name: 'Sharp Whiskers', text: 'Mark a meadow card. When anyone plays it, gain 1 good you have none of, then mark another. Not in a solo game.' },
    { key: 'bushy', name: 'Bushy Tail', text: 'A worker that brings a twig brings 1 more. For a building, 2 twigs may stand for 1 good, once per building.' },
    { key: 'murmur', name: 'Murmur', text: 'You may hold 3 more cards. Draw each card from the deck or the meadow; the meadow refills afterwards.' },
    { key: 'hopper', name: 'Pond Hopper', text: 'When you play a green card, you may first discard 1 card to use it twice.' },
    { key: 'shell', name: 'Slow Shell', text: 'After you play a card, put 1 good on this power, or take back the one there with 1 more of it. What stays counts as yours at the end.' }
  ];
  J.lists = [['Ribbon prize', J.ribbons, '1 of them is drawn each game'], ['Stall', J.tokens, 'The 4 market tokens'], ['Power', J.powers, 'Keep 1 of 2 before the first turn']];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'jubilee', cards: J.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = J;
})(typeof globalThis !== 'undefined' ? globalThis : this);
