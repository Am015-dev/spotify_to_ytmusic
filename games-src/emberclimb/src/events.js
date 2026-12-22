// Emberclimb events: 50 cards as published (act 1 / 2 / 3: 12 / 14 / 11, plus 6 / 5 / 2 from ascension 3). Every hero chooses one option. pub as in cards.js.
// do keys: gold, hp, heal, full, relic, card, ucard, rare, cless, rnd (top cards of the reward deck), pot, curse, upg, rem, xform, decurse, upgs / rems (a starter strike),
// lib (1 of 5 cards), sellrelic, giverelic, givepot, fight 'm' | 'e' | 'b1' (extra reward), shop, boss (walk to the boss), roll: six results of the die. need: gold | relic | pot | curse
(function () {
  var E = {};
  function e(act, id, name, q, art, o, pub, img, asc) { E[id] = { name: name, act: act, q: q, art: art, o: o, pub: pub == null ? 1 : pub, img: img, asc: asc || 0 }; }
  function o(t, d, need, n) { var x = { t: t }; if (d && d.roll) x.roll = d.roll; else x.do = d || {}; if (d && d.roll && d.hp) x.pre = { hp: d.hp }; if (need) x.need = need; if (need === 'gold') x.cost = n; return x; }
  var LEAVE = o('Leave', {});
  // act 1
  e(1, 'ember-shrine', 'Ember Shrine', 'A shrine hums with warm light.', 'small stone shrine with floating embers', [o('Pray: remove a card', { rem: 1 }), o('Cleanse: remove all your Curses', { decurse: 1 })]);
  e(1, 'mirror-pool', 'Mirror Pool', 'Your reflection offers a trade.', 'still dark pond reflecting a different sky', [o('Reach in: transform a card', { xform: 1 }), o('Dive: transform 2 cards, gain a Curse', { xform: 2, curse: 1 })]);
  e(1, 'stranded-caravan', 'Stranded Caravan', 'A broken cart, a still guard. Something moves inside.', 'wrecked merchant cart in a forest road', [o('Search and roll: 1-2 an elite fight, 3-4 2 gold, 5-6 a relic', { roll: [{ fight: 'e' }, { fight: 'e' }, { gold: 2 }, { gold: 2 }, { relic: 1 }, { relic: 1 }] }), LEAVE], 1);
  e(1, 'harvest-table', 'Harvest Table', 'A full table and nobody near it.', 'long table with bread, fruit and a covered box', [o('Eat: heal 2', { heal: 2 }), o('Sharpen: upgrade a starter strike', { upgs: 1 }), o('Open the box: a relic and a Curse', { relic: 1, curse: 1 }), o('Clear up: remove a starter strike', { rems: 1 })], 1);
  e(1, 'whispering-well', 'Whispering Well', 'It wants a little blood.', 'old stone well with blue mist and a coin', [o('Lose 1 HP and roll: 1-2 nothing, 3-4 2 gold, 5-6 a relic', { hp: -1, roll: [{}, {}, { gold: 2 }, { gold: 2 }, { relic: 1 }, { relic: 1 }] }), LEAVE], 1);
  e(1, 'ash-library', 'Ash Library', 'Half-burnt books line the walls.', 'tall scorched bookshelves with drifting pages', [o('Read: choose 1 of 5 cards', { lib: 1 }), o('Sleep: heal 3', { heal: 3 })], 1);
  e(1, 'kind-pilgrim', 'Kind Pilgrim', 'A pilgrim shares the fire.', 'hooded pilgrim at a small campfire offering bread', [o('Listen: upgrade a card', { upg: 1 }), o('Confess: remove a card', { rem: 1 })], 1);
  e(1, 'sudden-fight', 'Not Alone', 'Eyes in the dark. Too late to turn back.', 'pairs of glowing eyes in a black corridor', [o('Fight', { fight: 'm' })], 1);
  e(1, 'wandering-tinker', 'Wandering Tinker', 'A tinker opens the cart.', 'cheerful tinker with a cart of pots and gadgets', [o('Trade', { shop: 1 })], 1);
  e(1, 'stone-face', 'Stone Face', 'A giant stone mouth waits.', 'giant carved stone head with an open mouth', [o('Step in: heal fully, then lose 2 HP', { full: 1, hp: -2 }), o('Give a relic: gold for its price', { sellrelic: 1 }, 'relic'), LEAVE], 1);
  e(1, 'forge-spirit', 'Forge Spirit', 'A spirit offers to hammer a card.', 'glowing figure of flame standing at an anvil', [o('Forge: upgrade a card', { upg: 1 }), o('Feed the fire: a relic and a Curse', { relic: 1, curse: 1 })], 'n');
  e(1, 'golden-idol', 'Golden Idol', 'A golden idol sits on a trap.', 'small golden idol on a stone plinth with cracks', [o('Grab it: 4 gold and a Curse', { gold: 4, curse: 1 }), o('Grab carefully: 3 gold, lose 1 HP', { gold: 3, hp: -1 }), LEAVE], 0);
  // act 2
  e(2, 'talking-skull', 'Talking Skull', 'It knows what you want. It wants blood.', 'skull with candle eyes on a book pile', [o('Lose 1 HP: a card', { hp: -1, card: 1 }), o('Lose 1 HP: a potion', { hp: -1, pot: 1 }), o('Lose 1 HP: 3 gold', { hp: -1, gold: 3 }), LEAVE], 'n');
  e(2, 'old-friend', 'Old Friend', 'You have met before. He never forgets a gift.', 'one-eyed traveller with a sack', [o('Pay 5 gold: a relic', { gold: -5, relic: 1 }, 'gold', 5), o('Give a potion: a relic', { givepot: 1, relic: 1 }, 'pot'), LEAVE], 'n', 'event-wandering-tinker');
  e(2, 'back-alley-gambler', 'The Wager', 'Two knights circle. Pick your side.', 'hooded gambler at a barrel table with dice', [o('Bet 2 gold on the big one: 1-4 win 4', { roll: [{ gold: 4 }, { gold: 4 }, { gold: 4 }, { gold: 4 }, {}, {}] }, 'gold', 2), o('Bet 2 gold on the small one: 5-6 win 8', { roll: [{}, {}, {}, {}, { gold: 8 }, { gold: 8 }] }, 'gold', 2), LEAVE], 'n');
  e(2, 'mask-trader', 'Mask Trader', 'A man with too many faces.', 'smiling man holding a row of masks', [o('Touch: 3 gold, lose 1 HP', { gold: 3, hp: -1 }), o('Trade a relic for another', { giverelic: 1, relic: 1 }, 'relic'), LEAVE], 'n');
  e(2, 'winding-halls', 'Winding Halls', 'The same door, again and again.', 'endless corridor bending back into itself', [o('Embrace it: 2 random cards, lose 1 HP', { hp: -1, rnd: 2 }), o('Press on: heal 2, gain a Curse', { heal: 2, curse: 1 }), o('Find the way: lose 1 HP', { hp: -1 })], 'n');
  e(2, 'bone-fire', 'Bone Fire', 'Little spirits dance and hold out their hands.', 'small spirits around a white fire', [o('Offer a card: remove it, heal 2', { rem: 1, heal: 2 })], 'n');
  e(2, 'note-in-wall', 'Note in the Wall', 'A loose brick. A card behind it.', 'brick pulled from a wall with a folded card', [o('Take it, leave one of yours: transform a card', { xform: 1 }), o('Ignore it', {})], 'n');
  e(2, 'hungry-shade', 'Hungry Shade', 'It collects things.', 'thin shade with many pockets', [o('Give a relic: choose a rare card', { giverelic: 1, rare: 1 }, 'relic'), o('Give a potion: the top rare card', { givepot: 1, rnd1r: 1 }, 'pot'), LEAVE], 1);
  e(2, 'herb-witch', 'Herb Witch', 'An old woman stirs a pot.', 'smiling old woman stirring a bubbling green pot', [o('Buy 2 potions: 2 gold', { gold: -2, pot: 2 }, 'gold', 2), o('Taste the stew: heal 1', { heal: 1 }), LEAVE], 0, 'event-wandering-tinker');
  e(2, 'tooth-puller', 'Tooth Puller', 'He is not a real healer.', 'grinning man with pliers and a stool', [o('Pay 2 gold: remove a card', { gold: -2, rem: 1 }, 'gold', 2), o('Pay 1 gold: heal 2', { gold: -1, heal: 2 }, 'gold', 1), LEAVE], 0);
  e(2, 'silent-forge', 'Silent Forge', 'The coals still glow.', 'empty smithy with red coals', [o('Work: upgrade a card', { upg: 1 }), o('Search the scrap: a random card, upgraded', { ucard: 1 })], 0);
  e(2, 'cursed-chest', 'Cursed Chest', 'A chest hums with a dark tune.', 'iron-bound chest leaking purple smoke', [o('Open: a relic and a Curse', { relic: 1, curse: 1 }), LEAVE], 0);
  e(2, 'masked-gang', 'Masked Gang', 'Three red masks step out.', 'three bandits in red masks on a bridge', [o('Pay all your gold', { allgold: 1 }), o('Fight', { fight: 'm' })], 0);
  e(2, 'beggar', 'The Beggar', 'One coin, stranger?', 'beggar in a doorway with a clever smile', [o('Pay 3 gold: remove a card', { gold: -3, rem: 1 }, 'gold', 3), LEAVE], 0);
  // act 3
  e(3, 'secret-door', 'Secret Door', 'A door that was not there before.', 'glowing outline of a door in a wall', [o('Step through: go straight to the boss', { boss: 1 }), LEAVE], 1);
  e(3, 'mind-garden', 'Mind Garden', 'Your own thoughts, in bloom.', 'huge flowers with faces in a dark cave', [o('I am war: fight a boss of act 1 for a relic and a card', { fight: 'b1' }), o('I am awake: upgrade 3 cards, gain a Curse', { upg: 3, curse: 1 }), o('I am rich: 10 gold and 2 Curses', { gold: 10, curse: 2 })], 'n');
  e(3, 'falling', 'Falling', 'The floor is gone. Hold on to something.', 'climber falling past stairs with cards flying', [o('Let a card go: remove a card', { rem: 1 }), o('Hold everything: lose 2 HP', { hp: -2 })], 0);
  e(3, 'sphere-room', 'Two Orbs', 'Two stone guards sleep beside a chest.', 'two round stone guards beside a chest', [o('Open the chest: an elite fight', { fight: 'e' }), LEAVE], 0);
  e(3, 'white-tomb', 'White Tomb', 'A lid, half open.', 'white marble tomb with a gap', [o('Reach in and roll: 1-3 a Curse, 4-6 a relic', { roll: [{ curse: 1 }, { curse: 1 }, { curse: 1 }, { relic: 1 }, { relic: 1 }, { relic: 1 }] }), LEAVE], 0);
  e(3, 'sensory-stone', 'Memory Stone', 'It shows you roads you did not take.', 'cube of light showing small scenes', [o('One memory: a card', { card: 1 }), o('Two memories: 2 cards, lose 1 HP', { card: 2, hp: -1 }), o('Three memories: 3 cards, lose 2 HP', { card: 3, hp: -2 })], 0);
  e(3, 'last-shrine', 'Last Shrine', 'The wind has put out all but one candle.', 'windy shrine with one candle', [o('Pray: upgrade 2 cards', { upg: 2 }), o('Rest: heal 3', { heal: 3 })], 0, 'event-ember-shrine');
  e(3, 'grave-goods', 'Grave Goods', 'The dead do not need it. Probably.', 'open graves with golden things', [o('Take: 4 gold, lose 1 HP', { gold: 4, hp: -1 }), o('Leave a gift: pay 2 gold, heal 3', { gold: -2, heal: 3 }, 'gold', 2), LEAVE], 0);
  e(3, 'peddler-summit', 'High Peddler', 'Prices are fair up here. So he says.', 'peddler on a windy stair', [o('Trade', { shop: 1 })], 1, 'event-wandering-tinker');
  e(3, 'ash-choir', 'Ash Choir', 'They sing with your voice.', 'grey singers without faces', [o('Sing: transform 2 cards', { xform: 2 }), o('Cover your ears: lose 1 HP', { hp: -1 })], 0);
  e(3, 'wind-wheel', 'Wheel of Wind', 'Spin it. Everybody does.', 'big painted wheel in the wind', [o('Spin: 1 lose 2 HP, 2 a Curse, 3 3 gold, 4 heal fully, 5 remove a card, 6 a relic', { roll: [{ hp: -2 }, { curse: 1 }, { gold: 3 }, { full: 1 }, { rem: 1 }, { relic: 1 }] })], 0);
  // from ascension 3 on: harder cards join the decks
  e(1, 'thin-ice', 'Thin Ice', 'It cracks with every step.', 'frozen cellar floor with cracks', [o('Run: lose 1 HP', { hp: -1 }), o('Crawl: gain a Curse', { curse: 1 })], 0, undefined, 3);
  e(1, 'hungry-floor', 'Hungry Floor', 'The mud wants something.', 'mud with teeth', [o('Give 2 gold', { gold: -2 }, 'gold', 2), o('Lose 2 HP', { hp: -2 })], 0, undefined, 3);
  e(1, 'toll-gate', 'Toll Gate', 'No coin, no way.', 'gate with a sleepy guard', [o('Pay 1 gold', { gold: -1 }, 'gold', 1), o('Fight', { fight: 'm' })], 0, undefined, 3);
  e(1, 'cold-camp', 'Cold Camp', 'Somebody else slept here.', 'cold campfire with bones', [o('Rest badly: heal 1, gain a Curse', { heal: 1, curse: 1 }), LEAVE], 0, undefined, 3);
  e(1, 'bad-water', 'Bad Water', 'It smells wrong.', 'green water in a stone bowl', [o('Drink: lose 1 HP, a potion', { hp: -1, pot: 1 }), LEAVE], 0, undefined, 3);
  e(1, 'ambush', 'Ambush', 'A rope snaps tight.', 'net falling from the ceiling', [o('Fight', { fight: 'm' })], 0, undefined, 3);
  e(2, 'blood-price-door', 'Blood Door', 'It opens for blood.', 'door with a red hand print', [o('Lose 2 HP: a card', { hp: -2, card: 1 }), o('Go round: gain a Curse', { curse: 1 })], 0, undefined, 3);
  e(2, 'tax-man', 'Tax Man', 'Half for the tower.', 'clerk with a huge ledger', [o('Pay all your gold', { allgold: 1 }), o('Refuse: lose 2 HP', { hp: -2 })], 0, undefined, 3);
  e(2, 'false-fire', 'False Fire', 'Warm light, cold hands.', 'fire with a face', [o('Sit: heal 2, gain a Curse', { heal: 2, curse: 1 }), LEAVE], 0, undefined, 3);
  e(2, 'hunted', 'Hunted', 'Steps behind you.', 'long shadow on a wall', [o('Turn and fight', { fight: 'e' }), o('Run: lose 2 HP', { hp: -2 })], 0, undefined, 3);
  e(2, 'rotten-stair', 'Rotten Stair', 'One of these steps is a lie.', 'broken wooden stairs', [o('Climb and roll: 1-3 lose 2 HP, 4-6 nothing', { roll: [{ hp: -2 }, { hp: -2 }, { hp: -2 }, {}, {}, {}] })], 0, undefined, 3);
  e(3, 'empty-throne', 'Empty Throne', 'Sit, and be seen.', 'stone throne with chains', [o('Sit: a relic and 2 Curses', { relic: 1, curse: 2 }), LEAVE], 0, undefined, 3);
  e(3, 'last-toll', 'Last Toll', 'The gate counts your scars.', 'gate made of bones', [o('Lose 2 HP', { hp: -2 }), o('Pay 4 gold', { gold: -4 }, 'gold', 4)], 0, undefined, 3);
  EC.EVENTSET = E;
})();
