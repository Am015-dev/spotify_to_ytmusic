// Emberclimb optional modes, as data: the daily climb's modifiers, the quick start table and the goals. Names and words are ours; the functions and numbers are the published ones.
(function () {
  // the daily climb: one roll for the first six, one for the last six (die 1-6 in order). Custom run: pick any of them
  var MODS = [
    ['gifts', 'Strangers\' Gifts', 'Every hero starts with 5 random colourless cards.'],
    ['bright', 'Bright Start', 'Every hero starts with 5 random rare cards.'],
    ['heir', 'Old Inheritance', 'Every hero starts with a random boss relic.'],
    ['turn', 'Restless Deck', 'Every card reward becomes: transform a card.'],
    ['old', 'Old Treasures', 'Card rewards of monster rooms become relics.'],
    ['many', 'Many Colours', 'Start with Many-Colour Glass. Each reward card from a deck you pick.'],
    ['bleed', 'Slow Bleed', 'Lose 1 HP at the end of every fight.'],
    ['shift', 'Shifting Mind', 'After every fight a random card of yours is transformed.'],
    ['fog', 'Fog on the Road', 'Map tokens stay face down until you step on them.'],
    ['ill', 'Ill Start', 'Every hero starts with 2 random Curses.'],
    ['cruel', 'Cruel Roads', 'Lose 2 HP after every event.'],
    ['nosleep', 'No Sleep', 'You cannot rest.']
  ].map(function (m) { return { id: m[0], name: m[1], t: m[2] }; });
  // quick start in act 2, 3 or 4: the rows of the table from top to bottom, one value per act [2, 3, 4]; the Merchant comes last
  var QUICK = [['bless', [1, 1, 1]], ['gold', [6, 7, 10]], ['card', [4, 4, 5]], ['xform', [1, 1, 1]], ['die', [1, 3, 5]], ['pot', [1, 1, 1]], ['relic', [2, 4, 6]], ['rare', [1, 2, 2]], ['boss', [1, 2, 2]], ['card2', [0, 3, 5]], ['rem', [0, 1, 2]], ['upg', [2, 4, 6]], ['shop', [1, 1, 1]]];
  // its die table, faces 1 to 6
  var QDIE = [{ relic: 1 }, { xform: 1 }, { card: 1, gold: 1 }, { pot: 1, gold: 2 }, { upg: 1 }, { rem: 1 }];
  var GOALS = [
    ['str8', 'Mighty Arm', 'Hold 8 Strength.'], ['poison30', 'Full Vial', 'Reach 30 Poison on the foes.'], ['shiv7', 'Blade Storm', 'Throw 7 Shivs in one turn.'], ['pow7', 'Seven Gifts', 'Have 7 Powers in play at once.'],
    ['blk20', 'Stone Wall', 'Hold 20 Block.'], ['boss1', 'Swift Fall', 'Defeat a boss in the first turn.'], ['four', 'Full Table', 'Beat act 3 with 4 heroes.'], ['whole', 'Not a Scratch', 'Beat a boss with every hero at full HP.'],
    ['thin', 'Light Pack', 'Beat act 3 with decks of 5 cards or fewer.'], ['giant', 'Giant Feller', 'Kill the Fading Giant before it fades.'], ['plain', 'Plain Tools', 'Beat act 3 with no uncommon or rare card.'], ['hoard', 'Hoarder', 'Beat act 3 with 12 relics per hero.'],
    ['w', 'Ember Crown', 'Beat act 3 with the Warrior.'], ['s', 'Green Crown', 'Beat act 3 with the Rogue.'], ['a', 'Blue Crown', 'Beat act 3 with the Automaton.'], ['m', 'Violet Crown', 'Beat act 3 with the Monk.'],
    ['daily', 'Lucky Day', 'Beat act 3 on a daily climb.'], ['loop', 'Endless Loop', 'Make an infinite card combo. Tick it yourself.', 1], ['bare', 'Empty Hands', 'Beat act 3 with no relic and no boss relic.']
  ].map(function (g) { return { id: g[0], name: g[1], t: g[2], self: g[3] || 0 }; });
  EC.MODES = { MODS: MODS, QUICK: QUICK, QDIE: QDIE, GOALS: GOALS };
})();
