// Emberclimb events: 41 different cards, 52 in the three decks as in the box (act 1 / 2 / 3: 12 / 14 / 12, plus 6 / 5 / 3 from ascension 3; one needs the colourless cards).
// Effects and numbers are the published ones, names, sentences and pictures ours. Every hero chooses one option, except party cards (one choice for all). pub as in cards.js.
// option: do = what happens, pre = the same before a roll, roll = six results of the die, need + cost = what it takes (gold | relic | pot | ur | mask), ask = the player picks what to
//   give, after = the player gives a relic afterwards, two = a second, different option may follow, others / oc = one option per other hero / other class, rr = the relic drawn blind.
// do keys: gold, allgold, hp, hpp (1 more per hero who chose this before), heal, full, relic, card, rare, cless, rnd (top cards of the reward deck), rnd1r (top rare), ocard (another
//   class), pot, curse, decurse, upg, rupg (at random), upgs / upgd / rems (a starter strike / defend), rem, bon (what the removed card pays), fall (one of three), remu (uncommon or
//   rare), xform, lose, price (gold for the lost relic), swapc, lib (1 of 5 cards), giverelic (at random), fight 'm' | 'e' | 'b1', shop, fly (any higher room), more (again or leave), one
(function () {
  var E = {};
  function e(act, id, name, q, art, o, x) { E[id] = Object.assign({ name: name, act: act, q: q, art: art, o: o, pub: 1 }, x || {}); }
  function o(t, d, x) { return Object.assign({ t: t, do: d || {} }, x || {}); }
  function pay(n, t, d, x) { return o('Pay ' + n + ' gold: ' + t, d, Object.assign({ need: 'gold', cost: n }, x || {})); }
  function R(a, b, c) { return [a, a, b, b, c, c]; }
  var LEAVE = o('Leave', {}), CU = { curse: 1 }, BET = [{}, {}, {}, { gold: 6 }, { gold: 6 }, { gold: 6 }];
  // act 1
  e(1, 'three-doors', 'Three Doors', 'Three small doors. Only one will open.', 'three small doors in one stone wall', [o('Remove a card', { rem: 1 }), o('Transform a card', { xform: 1 }), o('Upgrade a card', { upg: 1 })], { img: 'event-ember-shrine' });
  e(1, 'golden-idol', 'Golden Idol', 'It sits on a trap. The trap gets worse each time.', 'small golden idol on a stone plinth with cracks', [o('Grab: a relic. Lose 1 HP, +1 per hero before you', { relic: 1, hp: -1, hpp: 1 }), LEAVE]);
  e(1, 'bone-fire', 'Bone Fire', 'Little spirits dance and hold out their hands.', 'small spirits around a white fire', [o('Offer a card. Uncommon: heal 3. Rare: heal fully. Curse: lose 1 HP', { rem: 1, bon: 1 })]);
  e(1, 'ash-library', 'Ash Library', 'Half-burnt books line the walls.', 'tall scorched bookshelves with drifting pages', [o('Read: choose 1 of 5 cards', { lib: 1 }), o('Sleep: heal 3', { heal: 3 })]);
  e(1, 'harvest-table', 'Harvest Table', 'A full table. Every seat holds something else.', 'long table with bread, fruit and a covered box', [o('Eat: heal 2', { heal: 2 }), o('Sharpen: upgrade a starter strike', { upgs: 1 }), o('Open the box: a relic and a Curse', { relic: 1, curse: 1 }), o('Clear up: remove a starter strike', { rems: 1 })], { uniq: 1 });
  e(1, 'wind-wheel', 'Wheel of Wind', 'Spin it. Everybody does.', 'big painted wheel in the wind', [o('Spin: 1 heal fully, 2 a Curse, 3 remove a card, 4 a relic, 5 4 gold, 6 lose 2 HP', {}, { roll: [{ full: 1 }, CU, { rem: 1 }, { relic: 1 }, { gold: 4 }, { hp: -2 }] })]);
  e(1, 'mirror-pool', 'Mirror Pool', 'Your reflection offers a trade.', 'still dark pond reflecting a different sky', [o('Reach in: transform a card', { xform: 1 }), o('Dive: transform 2 cards, gain a Curse', { xform: 2, curse: 1 })]);
  e(1, 'kind-pilgrim', 'Kind Pilgrim', 'Kind, but not for free.', 'hooded pilgrim at a small campfire offering bread', [pay(1, 'heal 3', { heal: 3 }), pay(2, 'upgrade a card', { upg: 1 }), pay(3, 'remove a card', { rem: 1 }), LEAVE]);
  e(1, 'bad-water', 'Bubbling Bowls', 'Somebody left the bottles open.', 'green water in a stone bowl', [o('Take a potion each, then roll: 4-6 one more', { pot: 1 }, { roll: [{}, {}, {}, { one: { pot: 1 } }, { one: { pot: 1 } }, { one: { pot: 1 } }] })], { party: 1 });
  e(1, 'ember-shrine', 'Ember Shrine', 'A shrine hums with warm light.', 'small stone shrine with floating embers', [o('Pray: upgrade a card', { upg: 1 }), o('Bleed: upgrade 2 random cards, lose 2 HP', { rupg: 2, hp: -2 })]);
  e(1, 'toll-gate', 'Winged Gate', 'Stone wings, loose coins.', 'gate with a sleepy guard', [o('Pray: remove a card, lose 2 HP', { rem: 1, hp: -2 }), o('Pick the coins: 2 gold', { gold: 2 })]);
  e(1, 'forge-spirit', 'Forge Spirit', 'A spirit offers to hammer a card.', 'glowing figure of flame standing at an anvil', [o('Dig in the scrap: a relic. Roll 1-3: a Curse', {}, { pre: { relic: 1 }, roll: [CU, CU, CU, {}, {}, {}] }), o('Forge: upgrade a card, lose 2 HP', { upg: 1, hp: -2 })]);
  // act 1, from ascension 3
  e(1, 'sudden-fight', 'Not Alone', 'Eyes in the dark. Too late to turn back.', 'pairs of glowing eyes in a black corridor', [o('Fight', { fight: 'm' })], { party: 1 });
  e(1, 'wandering-tinker', 'Wandering Tinker', 'A tinker opens the cart.', 'cheerful tinker with a cart of pots and gadgets', [o('Trade', { shop: 1 })], { party: 1 });
  e(1, 'stranded-caravan', 'Stranded Caravan', 'A broken cart, a still guard. Something moves inside.', 'wrecked merchant cart in a forest road', [o('Search and roll: 1-2 an elite fight, 3-4 2 gold each, 5-6 a relic for one', {}, { roll: R({ fight: 'e' }, { gold: 2 }, { one: { relic: 1 } }) }), LEAVE], { party: 1 });
  e(1, 'whispering-well', 'Whispering Well', 'It wants a little blood.', 'old stone well with blue mist and a coin', [o('Lose 1 HP and roll: 1-2 again or leave, 3-4 2 gold, 5-6 a relic', {}, { pre: { hp: -1 }, roll: R({ more: 1 }, { gold: 2 }, { relic: 1 }) }), LEAVE]);
  e(1, 'hungry-floor', 'Hungry Floor', 'The mud wants something. It hides something too.', 'mud with teeth', [o('Reach in: 3 gold, lose 2 HP', { gold: 3, hp: -2 }), o('Reach deeper: a relic and a Curse', { relic: 1, curse: 1 }), o('Let it be: lose 1 gold', { gold: -1 })]);
  // act 2
  e(2, 'talking-skull', 'Talking Skull', 'It knows what you want. It wants blood.', 'skull with candle eyes on a book pile', [o('Lose 1 HP: a potion', { hp: -1, pot: 1 }, { two: 1 }), o('Lose 1 HP: 2 gold', { hp: -1, gold: 2 }, { two: 1 }), o('Lose 2 HP: a card', { hp: -2, card: 1 }, { two: 1 })]);
  e(2, 'old-friend', 'Old Friend', 'You have met before. He never forgets a gift.', 'one-eyed traveller with a sack', [pay(4, 'a relic', { relic: 1 }), o('Give a relic: get another', { relic: 1 }, { need: 'relic', ask: 'relic' }), o('Give an uncommon or rare card: a relic', { remu: 1, relic: 1 }, { need: 'ur' }), o('Leave: you have nothing to give', {}, { need: 'stuck' })], { img: 'event-wandering-tinker' });
  e(2, 'tooth-puller', 'Fine Tailor', 'He looks at your pack and sighs.', 'grinning man with pliers and a stool', [pay(2, 'upgrade a card', { upg: 1 }), pay(3, 'remove a card', { rem: 1 }), pay(5, 'remove one and upgrade one', { rem: 1, upg: 1 }), o('Punch him: lose 1 HP', { hp: -1 })]);
  e(2, 'cursed-chest', 'Dark Book', 'The pages turn by themselves.', 'iron-bound chest leaking purple smoke', [o('Take it: a rare card and a Curse', { rare: 1, curse: 1 }), o('Read: the top rare card, lose 2 HP', { rnd1r: 1, hp: -2 }), o('Skim: a card, lose 1 HP', { card: 1, hp: -1 })]);
  e(2, 'sphere-room', 'The Arena', 'The crowd is loud. The gate falls shut.', 'two round stone guards beside a chest', [o('Warm up: a fight', { fight: 'm' }), o('Main show: an elite fight', { fight: 'e' })], { party: 1 });
  e(2, 'silent-forge', 'Old Signs', 'Two lines on a wall. You can live by one.', 'empty smithy with red coals', [o('Less is more: remove a card', { rem: 1 }), o('Do the basics: upgrade a starter strike and defend', { upgs: 1, upgd: 1 })]);
  e(2, 'note-in-wall', 'Note in the Wall', 'A loose brick. A card behind it.', 'brick pulled from a wall with a folded card', [o('Swap a card with', {}, { others: 1 }), o('Take a card of the', {}, { oc: 1 })]);
  e(2, 'back-alley-gambler', 'The Wager', 'Two knights circle. Pick your side.', 'hooded gambler at a barrel table with dice', [pay(2, 'roll 4-6: 6 gold', {}, { roll: BET }), o('Bet a relic: roll 4-6: 6 gold', {}, { need: 'relic', ask: 'relic', roll: BET }), o('Bet a potion: roll 4-6: 6 gold', {}, { need: 'pot', ask: 'pot', roll: BET }), LEAVE]);
  e(2, 'herb-witch', 'Herb Witch', 'She does not like people who only look.', 'smiling old woman stirring a bubbling green pot', [pay(1, 'a potion', { pot: 1 }), pay(2, '2 potions', { pot: 2 }), o('Leave: she kicks you, lose 1 HP', { hp: -1 })], { img: 'event-wandering-tinker' });
  e(2, 'hungry-shade', 'Hungry Shade', 'It collects things.', 'thin shade with many pockets', [o('Give a random relic: a rare card', { giverelic: 1, rare: 1 }, { need: 'relic' }), o('Give a potion: the top rare card', { rnd1r: 1 }, { need: 'pot', ask: 'pot' }), LEAVE]);
  e(2, 'ash-choir', 'Ash Choir', 'They sing with your voice.', 'grey singers without faces', [o('Hum along: upgrade a card, lose 1 HP', { upg: 1, hp: -1 }), o('Sing: transform 2 cards, lose 2 HP', { xform: 2, hp: -2 }), LEAVE]);
  e(2, 'grave-goods', 'Golden Altar', 'A little is fine. More is theft.', 'open graves with golden things', [o('Pray: 2 gold', { gold: 2 }), o('Rob it: 7 gold and a Curse', { gold: 7, curse: 1 })]);
  e(2, 'beggar', 'The Beggar', 'Two coins, stranger?', 'beggar in a doorway with a clever smile', [pay(2, 'remove a card', { rem: 1 }), LEAVE]);
  // act 2, from ascension 3
  e(2, 'white-tomb', 'White Tomb', 'A lid, half open.', 'white marble tomb with a gap', [o('Reach in: a relic. Roll 1-3: a Curse', {}, { pre: { relic: 1 }, roll: [CU, CU, CU, {}, {}, {}] })]);
  e(2, 'blood-price-door', 'Blood Altar', 'It has picked one of your relics.', 'door with a red hand print', [o('Give up', { relic: 1 }, { rr: 1 }), o('Bleed: lose 2 HP', { hp: -2 }), o('Break it: a Curse', { curse: 1 })]);
  // act 3
  e(3, 'last-shrine', 'Last Shrine', 'The wind has put out all but one candle.', 'windy shrine with one candle', [o('Pray: remove a card', { rem: 1 }), o('Cleanse: remove all your Curses', { decurse: 1 })], { img: 'event-ember-shrine' });
  e(3, 'falling', 'Falling', 'The floor is gone. One thing slips away.', 'climber falling past stairs with cards flying', [o('Let go: remove 1 of 3 random cards', { fall: 1 })]);
  e(3, 'mask-trader', 'Mask Trader', 'A man with too many faces.', 'smiling man holding a row of masks', [o('Take one, give one: gain a relic, then lose one', { relic: 1 }, { after: 'relic' }), o('Swap relics with', {}, { others: 1, need: 'relic' })]);
  e(3, 'masked-gang', 'Masked Tomb', 'A red mask lies on the lid.', 'three bandits in red masks on a bridge', [o('Offer all your gold: a relic each', { allgold: 1, relic: 1 }), o('Wear the Red Scarf: 6 gold each', { gold: 6 }, { need: 'mask' }), LEAVE], { party: 1 });
  e(3, 'stone-face', 'Stone Face', 'A giant stone mouth waits.', 'giant carved stone head with an open mouth', [o('Give a relic: gold for its price', { price: 1 }, { need: 'relic', ask: 'relic' }), o('Step in: heal fully, then lose 2 HP', { full: 1, hp: -2 })]);
  e(3, 'mind-garden', 'Mind Garden', 'Your own thoughts, in bloom.', 'huge flowers with faces in a dark cave', [o('We are rich: 5 gold each', { gold: 5 }), o('We are healthy: heal fully, a Curse each', { full: 1, curse: 1 }), o('We are awake: upgrade 2 cards, lose 3 HP each', { upg: 2, hp: -3 }), o('We are war: fight a boss of act 1 for a relic and a card', { fight: 'b1' })], { party: 1 });
  e(3, 'winding-halls', 'Winding Halls', 'The same door, again and again.', 'endless corridor bending back into itself', [o('Embrace it: 2 random cards', { rnd: 2 }), o('Press on: heal 3, gain a Curse', { heal: 3, curse: 1 }), o('Find the way back: lose 2 HP', { hp: -2 })]);
  e(3, 'secret-door', 'Secret Door', 'A door that was not there before.', 'glowing outline of a door in a wall', [o('Step through: go to any higher room', { fly: 1 })], { party: 1 });
  e(3, 'sensory-stone', 'Memory Stone', 'It shows you roads you did not take.', 'cube of light showing small scenes', [o('One memory: a colourless card', { cless: 1 }), o('Two memories: 2 colourless cards, lose 2 HP', { cless: 2, hp: -2 })]);
  // the decks. '!' = not as the first event of the climb: it goes under the deck and another one comes
  EC.EVENTDECK = {
    1: ['three-doors', 'golden-idol', 'bone-fire', 'ash-library', 'harvest-table', 'wind-wheel', 'mirror-pool', 'kind-pilgrim', 'bad-water', 'ember-shrine', 'toll-gate', 'forge-spirit'],
    '1a': ['sudden-fight', 'sudden-fight!', 'wandering-tinker!', 'stranded-caravan!', 'whispering-well', 'hungry-floor'],
    2: ['talking-skull', 'old-friend', 'wind-wheel', 'tooth-puller', 'cursed-chest', 'sphere-room', 'silent-forge', 'note-in-wall', 'back-alley-gambler', 'herb-witch', 'hungry-shade', 'ash-choir', 'grave-goods', 'beggar'],
    '2a': ['sudden-fight', 'sudden-fight', 'wandering-tinker', 'white-tomb', 'blood-price-door'],
    3: ['bone-fire', 'wind-wheel', 'last-shrine', 'falling', 'note-in-wall', 'mask-trader', 'masked-gang', 'stone-face', 'mind-garden', 'winding-halls', 'secret-door', 'sensory-stone'],
    '3a': ['wandering-tinker', 'sudden-fight', 'sudden-fight']
  };
  EC.EVENTSET = E;
})();
