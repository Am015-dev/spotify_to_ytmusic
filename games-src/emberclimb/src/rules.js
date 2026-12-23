// The rules book (shell/gx-rules.js). Content follows ../rules-notes.md; at most 90 words a page. Pictures are the table's own things.
(function () {
  var M = function (n) { return 'media/tav-' + n + '.webp'; };
  var many = function (a) { return function () { return '<span class="rpic">' + a.map(function (n) { return '<img src="' + M(n) + '" alt="">'; }).join('') + '</span>'; }; };
  // the three starting cards of the Warrior, drawn by the game's own card
  var card = function (id) { return UI.cardEl({ id: id }); };
  var hand = function (ids) { return function () { var d = document.createElement('div'); d.className = 'rhand'; ids.forEach(function (i) { d.appendChild(card(i)); }); return d; }; };
  var fight = function () { return '<div class="rfight"><span><img src="' + M('w') + '" alt="">You: 10 HP</span><span><img src="' + M('die2') + '" alt="">Die: 2</span><span><img src="' + M('mire-slug') + '" alt="">Mire Slug: 5 HP, will attack for 2</span></div>'; };
  var PAGES = [
    { id: 'win', title: 'How you win', blocks: [
      ['line', 'Climb the tower. Build your deck on the way.'],
      ['row', M('st-b'), 'Beat the boss', 'The boss waits at the top of each act. A full climb has 3 acts.'],
      ['row', M('berry'), 'Stay alive', 'The red berries are your HP. One hero at 0 HP ends the climb.'],
      ['row', M('relic-dark-key'), 'The finale', 'With all three [[keys|keys]] a last act opens.']] },
    { id: 'turn', title: 'Your turn in steps', blocks: [
      ['step', 'You draw 5 cards and have 3 embers.'],
      ['step', 'The slip beside a foe shows its [[foes|next move]] and what you lose.'],
      ['step', 'Tap a card to lift it. Tap the foe or the card again to play it.'],
      ['step', 'Tap End turn. The foes act one after another.'],
      ['step', 'Every foe at 0 HP: you win and pick a card.'],
      ['row', many(['ember', 'ember', 'ember']), 'Embers', 'Cards cost embers. You get 3 each turn.']] },
    { id: 'cards', title: 'Cards', blocks: [
      ['example', hand(['w-strike', 'w-defend', 'w-hammer']), 'The Warrior starts with 5 Cinder Strikes, 4 Plate Guards and 1 Anvil Blow.'],
      ['row', 'media/w-strike.webp', 'Attack', 'Hurts a foe. Pick the foe if asked.'],
      ['row', 'media/w-defend.webp', 'Skill', 'Block and other help.'],
      ['row', 'media/w-pyre-heart.webp', 'Power', 'Works for the rest of the fight.'],
      ['note', 'Hold a card to read it large.']] },
    { id: 'foes', title: 'Foes and the die', blocks: [
      ['row', M('flint'), 'Read the move', 'The slip shows what the foe does next: attack, Block or worse.'],
      ['row', M('die3'), 'One die for all', 'It is rolled at the start of each round. 1-2 is low, 3-4 middle, 5-6 high.'],
      ['row', M('gnawer'), 'It picks the move', 'Foes with a die on their card act by the roll.'],
      ['row', M('relic-lantern'), 'It wakes relics', 'A "Die 4" relic works when a 4 shows.']] },
    { id: 'block', title: 'Damage and Block', blocks: [
      ['row', M('walnut'), 'Block', 'Cancels attacks this turn, one point for one point.'],
      ['row', M('berry'), 'HP', 'Damage that gets past Block takes your HP.'],
      ['row', M('nail'), 'Strength', '1 more damage on every hit. At most 8.'],
      ['row', M('burr'), 'Spikes', 'A foe with burrs hurts you back when you hit it.'],
      ['note', 'A strike deals 1. Numbers are small, so every point counts.']] },
    { id: 'status', title: 'Status effects', blocks: [
      ['row', M('acorn'), 'Vulnerable', 'Takes double damage from the next attack. At most 3.'],
      ['row', M('leaf'), 'Weak', 'Each hit deals 1 less damage. At most 3.'],
      ['line', 'One token is used up for each attack. Weak against Vulnerable cancels both.'],
      ['row', M('mushroom'), 'Poison', 'Its number is the HP lost at the end of the turn. It stays.']] },
    { id: 'words', title: 'Words on cards', blocks: [
      ['row', M('spent'), 'Exhaust', 'Out of your deck until the fight ends.'],
      ['row', M('feather'), 'Ethereal', 'Exhausts if it is still in your hand.'],
      ['row', M('pebble'), 'Retain', 'Stays in your hand.'],
      ['row', M('bead'), 'Scry', 'Look at your top cards and discard any.'],
      ['row', M('ember'), 'X', 'You choose how many embers go in, even none.'],
      ['row', M('back'), 'Played twice', 'Each time you may choose another foe.'],
      ['note', 'Lift a card and its words are explained above it.']] },
    { id: 'tricks', title: 'Orbs, Shivs, Miracles', blocks: [
      ['row', M('amber'), 'Lightning orb', '1 damage each turn, 2 when Evoked.'],
      ['row', M('frost'), 'Frost orb', '1 Block each turn, 1 when Evoked.'],
      ['row', M('sloe'), 'Dark orb', 'Nothing each turn, 3 damage when Evoked.'],
      ['row', M('fishbone'), 'Shiv', 'A free knife for 1 damage.'],
      ['row', M('bead'), 'Miracle', '1 ember when you need it.'],
      ['note', 'You choose the foe for every orb and every Shiv.']] },
    { id: 'stance', title: 'Stances', blocks: [
      ['line', 'The Monk stands in one of three stances.'],
      ['row', M('chili'), 'Wrath', 'Your hits deal 1 more. You take 1 damage at the end of your turn.'],
      ['row', M('lavender'), 'Calm', 'When you leave it you gain 2 embers.'],
      ['row', M('m'), 'Neutral', 'Nothing happens.']] },
    { id: 'example', title: 'One turn', blocks: [
      ['example', fight, 'You hold Anvil Blow and Cinder Strike.'],
      ['step', 'Anvil Blow, 2 embers: <b>2 damage</b>, and the slug is Vulnerable. 3 HP left.'],
      ['step', 'Cinder Strike, 1 ember: 1 damage, doubled to <b>2</b>. 1 HP left.'],
      ['step', 'Tap End turn. No Block, so you lose <b>2 HP</b>: 8 left.'],
      ['line', 'Next turn one Strike ends it.']] },
    { id: 'climb', title: 'The map', blocks: [
      ['line', 'Walk up room by room. Rooms in a chalk ring are your next step.'],
      ['row', M('st-m'), 'Fight', 'Win gold and a card.'],
      ['row', M('st-e'), 'Elite', 'A hard fight with a relic.'],
      ['row', M('st-v'), 'Event', 'A choice with a price or a prize.'],
      ['row', M('st-r'), 'Campfire', 'Rest or smith.'],
      ['row', M('st-s'), 'Merchant', 'Spend your gold.'],
      ['row', M('st-t'), 'Treasure', 'A free relic.'],
      ['row', M('st-b'), 'Boss', 'At the top.']] },
    { id: 'rooms', title: 'Campfire, merchant, events', blocks: [
      ['row', M('heal'), 'Rest', 'Heal 3 HP, or upgrade one card.'],
      ['row', M('pouch'), 'Merchant', 'Cards cost 2, 3 or 6 gold. The first relic is 1 cheaper. Removing a card costs 3.'],
      ['row', M('st-v'), 'Events', 'Read each choice, then pick one. Some cards you may decline.'],
      ['note', 'Heroes share one purse for gold and potions.']] },
    { id: 'reward', title: 'After a fight', blocks: [
      ['row', M('back'), 'Pick a card', 'Take 1 of 3, or skip to keep your deck lean.'],
      ['row', M('coin'), 'Your own deck', 'Each hero wins from an own deck: 381 cards in all. Cards you leave go under it.'],
      ['row', M('sun-idol'), 'Gilded Token', 'It turns into a rare card.'],
      ['row', M('st-b'), 'Bosses', 'Show 3 rare cards and boss relics.']] },
    { id: 'relics', title: 'Relics and potions', blocks: [
      ['row', M('relic-oak-heart'), 'Relics', 'Keep helping for the whole climb. Some fire on a die face, some change the die.'],
      ['row', M('pot-fire-flask'), 'Potions', 'Use once. Tap one to read it. You can find them after some fights.'],
      ['row', M('die4'), 'Weighted Die', 'Alone you hold it: 4 or 5 gives 1 Block, 6 triggers one of your die relics.'],
      ['note', 'The Menu shows your relics and your deck.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['line', 'Choose 1 to 4 heroes and how far to climb.'],
      ['row', M('w'), 'Warrior', '10 HP. Gains Strength, heals 1 after a fight.'],
      ['row', M('s'), 'Rogue', '9 HP. Poison and Shivs.'],
      ['row', M('a'), 'Automaton', '9 HP. Orbs.'],
      ['row', M('m'), 'Monk', '9 HP. Stances.'],
      ['row', M('st-v'), 'Blessing', 'A gift, then 1 of 3 choices. Alone you also get 2 gold and the Weighted Die.']] },
    { id: 'party', title: 'Two to four heroes', blocks: [
      ['row', many(['w', 's']), 'One party', 'Everyone shares the map, gold and potions.'],
      ['row', M('gnawer'), 'Rows', 'Each hero has a row. Foes in your row hit you.'],
      ['row', M('flint'), 'Attacks', 'Yours may hit any row, unless a card says "row".'],
      ['row', M('s'), 'Order', 'Play in any order: tap a hero to switch.'],
      ['note', 'Table options: Last Stand and Choose your relic.']] },
    { id: 'keys', title: 'Keys and Ascension', blocks: [
      ['line', 'For the finale, collect all three keys before act 3 ends.'],
      ['table', [['Key', 'How'], ['Red', 'Do nothing at a campfire.'], ['Blue', 'Take no relic from an elite or a treasure.'], ['Green', 'Beat the burning elite.']]],
      ['heading', 'Ascension'],
      ['line', '13 levels, each harder in one more way. Find them under Play. The unlock sheet is there too. Nothing is locked unless you want it.']] },
    { id: 'easy', title: 'Real rules or Easy', blocks: [
      ['line', 'A climb uses the real rules unless you choose Easy. Easy is our own mode, not the table game.'],
      ['table', [['', 'Real', 'Easy'], ['Your HP', '9 or 10', 'double'], ['Healing Draughts', 'none', '3'], ['Rest heals', '3', '6']]],
      ['line', 'Foes start with 9 of 10 HP in act 1, 3 of 4 in act 2, 2 of 3 in act 3. Their moves are the same.']] },
    { id: 'claws', on: function () { return UI.xOn('x1'); }, title: 'Extra: the claw pack', blocks: [
      ['example', hand(['a-claw-snap', 'a-claw-spark', 'a-claw-dice']), 'Nine different claws take the place of the two Scrap Claws in the Automaton\'s card rewards.'],
      ['row', M('a'), 'Costs 0', 'Many claws do more if your last discard costs 0. Play them one after another.'],
      ['row', M('die3'), 'The claw die', 'Its faces are 0, 1, 1, 2, 2 and 3 damage. It is not the die of the round: no relic sees it or changes it.'],
      ['note', 'Our own cards: the printed ones are not public.']] },
    { id: 'fallen', on: function () { return UI.xOn('x2'); }, title: 'Extra: four fallen bosses', blocks: [
      ['row', M('mire-behemoth'), 'Ooze King, 11 HP', 'His Slimed cards are free and deal 1 damage.'],
      ['row', M('brass-titan'), 'Sentinel, 10 HP', 'Winds up Gears, 8 at most. They stay until a card spends them.'],
      ['row', M('ashen-wraith'), 'Wraith, 9 HP', 'The sixth Flame bursts: 4 damage to a row, all go out. A Burn in hand lights a Flame.'],
      ['row', M('road-thief'), 'Gunner, 10 HP', 'Cards name die numbers. High hurts, low protects.'],
      ['note', 'Old and new heroes climb together. Cards and numbers are ours: the printed ones are not public.']] },
    { id: 'giver', on: function () { return UI.xOn('x2'); }, title: 'Extra: the Giver\'s climb', blocks: [
      ['line', 'Play, Options, How long: The Giver\'s climb.'],
      ['step', 'Acts 1 to 3 as always, but new bosses wait at the top.'],
      ['step', 'Act 4 opens without keys: a camp, a market, then the Giver.'],
      ['step', 'The Giver gets up once more in the next round.'],
      ['note', 'The bosses are ours: the printed ones are not public.']] },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'Rules, boards, cards, foes, events, relics, potions and blessings do what they do at the table, with the same numbers.'],
      ['line', 'In five places the public sources disagree, and we chose one: three foes, one relic, one potion.'],
      ['line', 'Which cards sit in the unlock packs is our guess. Easy and Story are ours.'],
      ['line', 'All names, pictures and sentences are our own.']] }];
  GXR.init({ key: 'emberclimb', title: 'How to play', pages: PAGES, opens: '#rulesB,#howT',
    colors: { paper: '#f7ecd2', ink: '#2a1608', soft: '#5a3a20', line: '#cfb688', head: '#3a2012', headInk: '#f7ecd2', go: '#a8361f', goInk: '#fff', tile: '#e8d5ab' } });
  // the bulb opens the page of where you are
  document.getElementById('bulbbtn').addEventListener('click', function () { GXR.open({ map: 'climb', battle: 'turn', reward: 'reward', rest: 'rooms', shop: 'rooms', event: 'rooms' }[UI.phase()]); });
})();
