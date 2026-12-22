// Emberclimb items: 58 relics + 20 boss relics + the solo die, 29 potions (21 kinds), 20 blessings. Names, texts and pictures are ours; effects, die faces and prices are the
// published ones. pub: 1 = published, 'n' = two public sources differ in a number (rules-notes.md), 0 = ours.
// Effect keys read by the engine: die {faces, do}, alt [{faces, do}] (several rows; again: 1 = trigger a die relic, 2 = the 2 of another one, or = or this), sc start of combat,
// eot end of turn, ec end of combat, use (once per combat, tapped; need = only then), room (once per room, changes the die), now (when gained, then a common one is gone), n (charges).
(function () {
  var R = {};
  function r(id, name, rar, price, t, fx, art, pub, img) { R[id] = Object.assign({ name: name, rar: rar, p: price, t: t, art: art, pub: pub == null ? 1 : pub, img: img ? 'relic-' + img : undefined }, fx); }
  // starting abilities of the four heroes and the solo die
  r('ember-brand', 'Ember Brand', 's', 0, 'After each fight: heal 1.', { ec: { heal: 1 } }, 'iron brand glowing orange at the tip');
  r('whetstone-ring', 'Whetstone Ring', 's', 0, 'Start of a fight: draw 2.', { sc: [['draw', 2]] }, 'silver ring with a tiny whetstone');
  r('spark-core', 'Spark Core', 's', 0, 'Start of a fight: Channel Lightning.', { sc: [['chan', 'L']] }, 'glass sphere with a trapped blue spark');
  r('prayer-beads', 'Prayer Beads', 's', 0, 'Start of a fight: 1 Miracle.', { sc: [['mir', 1]] }, 'string of wooden prayer beads');
  r('loaded-die', 'Weighted Die', 'solo', 0, 'Die 4-5: 1 Block. Die 6: 1 Block, or trigger a die relic.', { alt: [{ faces: [4, 5], do: [['blk', 1]] }, { faces: [6], again: 1, or: [['blk', 1]] }] }, 'bone die with one shiny side', 1, 'clover-dice');
  // the special relic of a hero who can use orbs or enter stances taken from another hero (4 cards, one each): 2 orb slots and a stance mark
  r('prism-shard', 'Many-Colour Glass', 'x', 0, 'Orbs and stances of other heroes: 2 orb slots.', { }, 'small glass that splits light into colours', 1, 'dawnstone');
  // ---------- die relics: they fire on the die of the round
  r('sun-seed', 'Sun Seed', 'c', 6, 'Die 3-4: gain 1 energy.', { die: { faces: [3, 4], do: [['nrg', 1]] } }, 'smiling sunflower in a clay pot', 1, 'healing-moss');
  r('red-scarf', 'Red Scarf', 'c', 7, 'Die 5-6: Weak 1 on a foe.', { die: { faces: [5, 6], do: [['foe', ['weak', 1]]] } }, 'red scarf with two eye holes', 1, 'gale-cloak');
  r('sun-clock', 'Shadow Clock', 'c', 8, 'Die 2: gain 2 energy.', { die: { faces: [2], do: [['nrg', 2]] } }, 'small stone sundial', 1, 'dawnstone');
  r('iron-boot', 'Iron Boot', 'c', 5, 'Die 4-6: 1 damage to a foe.', { die: { faces: [4, 5, 6], do: [['foe', ['raw', 1]]] } }, 'single heavy boot with nails', 1, 'iron-bangle');
  r('grey-rod', 'Grey Rod', 'c', 8, 'Die 5: 3 Block alone, 1 Block each in a party.', { die: { faces: [5], do: [['blkparty', 3, 1]] } }, 'short rod of dull heavy metal', 1, 'ember-brand');
  r('three-watch', 'Pocket Watch', 'c', 9, 'Die 3: draw 3.', { die: { faces: [3], do: [['draw', 3]] } }, 'silver watch stopped at three', 1, 'gold-tooth');
  r('split-quill', 'Split Quill', 'c', 8, 'Die 5: Vulnerable 1 on a foe.', { die: { faces: [5], do: [['foe', ['vuln', 1]]] } }, 'feather pen with a double tip', 1, 'tin-flute');
  r('ink-pot', 'Ink Pot', 'c', 6, 'Die 5-6: draw 1.', { die: { faces: [5, 6], do: [['draw', 1]] } }, 'round ink bottle with a cork', 1, 'pocket-satchel');
  r('sand-glass', 'Falling Sand', 'c', 6, 'Die 1-2: 1 damage to a row.', { die: { faces: [1, 2], do: [['rawrow', 1]] } }, 'hourglass with red sand', 1, 'spark-core');
  r('twin-mirror', 'Twin Mirror', 'c', 7, 'Die 1: trigger any die relic. Its owner gets the effect.', { die: { faces: [1], again: 1 } }, 'two small mirrors on one hinge', 1, 'dawnstone');
  r('odd-codex', 'Odd Codex', 'c', 7, 'Die 2: draw 1. Die 4: trigger the 2 of another relic.', { alt: [{ faces: [2], do: [['draw', 1]] }, { faces: [4], again: 2 }] }, 'book with a wheel on the cover', 1, 'pocket-satchel');
  r('ash-urn', 'Ash Urn', 'c', 7, 'Die 1-2: you may Exhaust a card: 2 damage.', { die: { faces: [1, 2], do: [['exh', 0, 1, [['foe', ['raw', 2]]]]] } }, 'grey urn with a lid', 1, 'phoenix-ash');
  r('tin-flute', 'Tin Flute', 'c', 8, 'Die 4: draw 1. Die 5: 1 energy.', { alt: [{ faces: [4], do: [['draw', 1]] }, { faces: [5], do: [['nrg', 1]] }] }, 'little tin flute with painted stripes');
  r('ship-wheel', "Skipper's Wheel", 'c', 8, 'Die 3: 3 Block.', { die: { faces: [3], do: [['blk', 3]] } }, 'small wooden ship wheel', 1, 'iron-bangle');
  r('smoking-censer', 'Smoking Censer', 'c', 11, 'Die 6: lose at most 1 HP this round.', { die: { faces: [6], do: [['ghost']] } }, 'hanging brass censer trailing grey smoke');
  r('stone-steps', 'Stone Steps', 'c', 6, 'Once per fight: keep any number of cards this turn.', { use: [['keep', 99]] }, 'tiny stepped pyramid', 1, 'dawnstone');
  // ---------- once per room: change the die before anything else happens
  r('clover-dice', 'Clover Counter', 'c', 6, 'Once per room: +1 to the die. 6 becomes 1.', { room: 'up' }, 'carved bone die with a four-leaf clover on it');
  r('thumb-weight', 'Thumb Weight', 'c', 7, 'Once per room: -1 to the die. 1 becomes 6.', { room: 'down' }, 'small lead weight on a string', 1, 'lucky-coin');
  r('cracked-die', 'Cracked Die', 'c', 6, 'Once per room: roll the die again.', { room: 'reroll' }, 'chipped yellow die', 1, 'clover-dice');
  // ---------- start of a fight
  r('iron-bangle', 'Iron Bangle', 'c', 6, 'Start of a fight: 2 Block.', { sc: [['blk', 2]] }, 'thick iron bracelet with a rune notch');
  r('lantern', 'Tin Lantern', 'c', 6, 'Start of a fight: 1 energy.', { sc: [['nrg', 1]] }, 'small dented tin lantern lit from within');
  r('candle-stub', 'Candle Stub', 'c', 7, 'Start of a fight: draw 2.', { sc: [['draw', 2]] }, 'melted candle stub on a saucer');
  r('oak-heart', 'Oak Heart', 'c', 6, 'Start of a fight: heal 1.', { sc: [['heal', 1]] }, 'heart-shaped knot cut from an oak branch');
  r('bag-of-marbles', 'Bag of Marbles', 'c', 7, 'Die 4: 4 damage to a foe.', { die: { faces: [4], do: [['foe', ['raw', 4]]] } }, 'leather pouch spilling glass marbles');
  r('wild-root', 'Wild Root', 'c', 6, 'Start of a fight: 1 Strength until the end of that turn.', { sc: [['strT', 1]] }, 'twisted root with a red tip', 1, 'healing-moss');
  r('knife-roll', 'Knife Roll', 'c', 6, 'Once per fight: 2 Shivs.', { use: [['shiv', 2]] }, 'rolled cloth with small knives', 1, 'whetstone-ring');
  r('spore-jar', 'Spore Jar', 'c', 6, 'At each event: 2 gold.', { }, 'jar of green spores', 1, 'healing-moss');
  r('hex-doll', 'Hex Doll', 'c', 7, 'Draw a Curse: 1 Strength until the end of the turn.', { }, 'straw doll with pins', 1, 'oak-heart');
  // ---------- once per fight, when you want
  r('thunder-rod', 'Thunder Rod', 'c', 7, 'Die 2: 1 Strength until the end of the turn.', { die: { faces: [2], do: [['strT', 1]] } }, 'golden double-ended club', 1, 'ember-brand');
  r('smooth-stone', 'Smooth Stone', 'c', 7, 'Die 4: 2 Block to any hero.', { die: { faces: [4], do: [['blkany', 2]] } }, 'flat grey river stone', 1, 'dawnstone');
  r('gold-lens', 'Gold Lens', 'c', 7, 'Once per fight: Scry 3.', { use: [['scry', 3]] }, 'monocle with a gold rim', 1, 'gold-tooth');
  r('dead-twig', 'Dead Twig', 'c', 9, 'Once per fight: draw 1 per card in your exhaust pile.', { use: [['draw', { k: 'exh' }]] }, 'bare black branch', 1, 'oak-heart');
  r('soft-clay', 'Soft Clay', 'c', 8, 'Once per fight, after you lost HP: 3 Block.', { use: [['blk', 3]], need: 'lost' }, 'lump of clay with a hand print', 1, 'healing-moss');
  r('last-piece', 'Last Piece', 'c', 8, 'Once per fight, after you lost HP: draw 3.', { use: [['draw', 3]], need: 'lost' }, 'one wooden puzzle piece', 1, 'gold-tooth');
  r('black-book', 'Black Book', 'c', 9, 'Die 1: your next Attack is played twice.', { die: { faces: [1], do: [['twice', 'A', 1]] } }, 'black book with a red clasp', 1, 'pocket-satchel');
  r('callipers', 'Brass Callipers', 'c', 6, 'Once per fight: your Block stays into the next round.', { use: [['blkkeep']] }, 'open brass measuring tool', 1, 'smoking-censer');
  // ---------- always on
  r('red-ox', 'Red Ox', 'c', 6, 'Once per fight: +1 per hit for your next Attack.', { use: [['ox']] }, 'small red toy ox', 1, 'gold-tooth');
  r('straw-man', 'Straw Man', 'c', 8, 'Your starter strikes deal +1.', { }, 'straw training dummy', 1, 'oak-heart');
  r('mummy-hand', 'Wrapped Hand', 'c', 10, 'Once per fight, after you played a Power this turn: 2 energy.', { use: [['nrg', 2]], need: 'power' }, 'bandaged hand under glass', 1, 'candle-stub');
  r('feather-urn', 'Feather Urn', 'c', 9, 'When you play a Power: 1 Block.', { }, 'clay jar shaped like a bird', 1, 'phoenix-ash');
  r('red-skull', 'Red Skull', 'c', 9, 'The first time you shuffle in a fight: 1 Strength.', { }, 'small skull painted red', 1, 'smoking-censer');
  r('dull-rock', 'Dull Rock', 'c', 5, 'End of turn with no Block: 1 Block.', { }, 'plain rock with a metal vein', 1, 'iron-bangle');
  r('frozen-milk', 'Frozen Milk', 'c', 7, 'Unspent energy stays for your next turn.', { }, 'bowl of blue ice cream', 1, 'spark-core');
  r('blue-candle', 'Blue Candle', 'c', 7, 'Once per fight: Exhaust up to 2 cards.', { use: [['exh', 0, 2]] }, 'candle with a blue flame', 1, 'candle-stub');
  r('soup-bone', 'Soup Bone', 'c', 8, 'After a fight with less than 4 HP: go to 4 HP.', { }, 'big bone in a bowl', 1, 'gold-tooth');
  r('thorn-ring', 'Thorn Ring', 'c', 8, 'Die 2: 2 Block. Die 4: 2 damage to a foe.', { alt: [{ faces: [2], do: [['blk', 2]] }, { faces: [4], do: [['foe', ['raw', 2]]] }] }, 'ring made of thorns', 1, 'whetstone-ring');
  r('gold-tooth', 'Gold Tooth', 'c', 4, 'After each fight: 1 extra gold.', { ec: { gold: 1 } }, 'single gold tooth on a velvet scrap');
  r('healing-moss', 'Healing Moss', 'c', 6, 'Rest heals 3 more.', { }, 'clump of glowing green moss on a stone');
  r('long-pipe', 'Long Pipe', 'c', 8, 'When you Rest you may also remove a card.', { }, 'long wooden pipe with blue smoke', 1, 'tin-flute');
  r('good-knot', 'Good Knot', 'c', 5, 'You cannot gain Curses.', { }, 'red cord tied in a lucky knot', 1, 'prayer-beads');
  r('ember-egg', 'Ember Egg', 'c', 8, 'The next 3 Attacks you gain come upgraded.', { n: 3, egg: 'A' }, 'egg glowing like coal', 1, 'phoenix-ash');
  r('moss-egg', 'Moss Egg', 'c', 8, 'The next 3 Skills you gain come upgraded.', { n: 3, egg: 'S' }, 'green spotted egg', 1, 'healing-moss');
  r('frost-egg', 'Frost Egg', 'c', 6, 'Die 1-2: 1 Block.', { die: { faces: [1, 2], do: [['blk', 1]] } }, 'egg covered in ice', 1, 'spark-core');
  r('feather-boots', 'Feather Boots', 'c', 7, 'Three times: walk to any room of the next floor.', { n: 3 }, 'boots with small wings', 1, 'gale-cloak');
  r('road-peddler', "Peddler's Friend", 'c', 6, 'Once per fight: see the top potion or relic, buy it or not.', { use: [['cur']] }, 'smiling peddler puppet', 1, 'pocket-satchel');
  r('lucky-coin', 'Lucky Coin', 'c', 0, 'Now: 10 gold.', { now: { gold: 10 } }, 'chipped gold coin balanced on its edge');
  r('oil-stone', 'Oil Stone', 'c', 7, 'Now: upgrade a starter strike and another Attack.', { now: { upgs: 1, upg: 1, flt: 'A' } }, 'dark whetstone in oil', 1, 'whetstone-ring');
  r('war-paint', 'War Paint', 'c', 8, 'Now: upgrade a starter defend and another Skill.', { now: { upgd: 1, upg: 1, flt: 'S' } }, 'bowl of red paint with a brush', 1, 'smoking-censer');
  // ---------- boss relics (20)
  r('star-map', 'Star Map', 'b', 0, 'Now: upgrade 3 cards.', { now: { upg: 3 } }, 'brass star globe', 1, 'dawnstone');
  r('phoenix-ash', 'Phoenix Ash', 'b', 0, 'After each fight: heal 2.', { ec: { heal: 2 } }, 'urn of warm glowing ash with a red feather');
  r('hand-bell', 'Hand Bell', 'b', 0, 'Now: 3 relics and a Curse.', { now: { relic: 3, curse: 1 } }, 'cracked golden hand bell', 1, 'smoking-censer');
  r('dawnstone', 'Dawnstone', 'b', 0, '1 more energy each turn. You cannot Rest.', { en: 1, no: 'rest' }, 'pale pink glowing stone like a sunrise');
  r('dark-key', 'Dark Key', 'b', 0, '1 more energy each turn. Now: 2 Curses.', { en: 1, now: { curse: 2 } }, 'black key with a thorn handle', 1, 'iron-bangle');
  r('green-ghost', 'Green Ghost', 'b', 0, '1 more energy each turn. You gain no gold.', { en: 1, no: 'gold' }, 'small green ghost in a jar', 1, 'healing-moss');
  r('open-cage', 'Open Cage', 'b', 0, 'Now: remove 2 cards.', { now: { rem: 2 } }, 'bird cage with an open door', 1, 'lantern');
  r('thick-book', 'Thick Book', 'b', 0, 'Now: choose 1 of 5 rare cards.', { now: { rare5: 1 } }, 'heavy book with three locks', 1, 'pocket-satchel');
  r('ice-core', 'Ice Core', 'b', 0, 'End of turn: 1 Block.', { eot: [['blk', 1]] }, 'blue core with frost', 1, 'spark-core');
  r('great-hammer', 'Great Hammer', 'b', 0, '1 more energy each turn. You cannot Smith.', { en: 1, no: 'smith' }, 'huge smith hammer', 1, 'ember-brand');
  r('clear-spring', 'Clear Spring', 'b', 0, 'Start of a fight: 2 cubes. Spend a cube: 1 energy.', { sc: [['cubes', 2]] }, 'glass flask of clear water', 1, 'spark-core');
  r('pain-mark', 'Mark of Thorns', 'b', 0, '1 more energy each turn. Your HP is never above 6.', { en: 1, cap: 6 }, 'red mark on a wrist', 1, 'prayer-beads');
  r('clockwork-sky', 'Clockwork Sky', 'b', 0, 'Now: 4 card rewards.', { now: { card: 4 } }, 'model of planets on brass arms', 1, 'dawnstone');
  r('strange-box', 'Strange Box', 'b', 0, 'Now: transform 3 cards.', { now: { xform: 3 } }, 'small box with light in the gap', 1, 'pocket-satchel');
  r('gale-cloak', 'Gale Cloak', 'b', 0, 'Draw 1 more card each turn.', { dr: 1 }, 'wind-tossed travelling cloak with a brooch');
  r('snake-eye', 'Snake Eye', 'b', 0, 'Die 1-2: draw 2. Die 3-4: 1 energy. Die 5: next card costs 2. Die 6: it costs 0.', { alt: [{ faces: [1, 2], do: [['draw', 2]] }, { faces: [3, 4], do: [['nrg', 1]] }, { faces: [5], do: [['nc', 2]] }, { faces: [6], do: [['next0']] }] }, 'yellow slit eye in amber', 'n', 'gold-tooth');
  r('dry-cork', 'Dry Cork', 'b', 0, '1 more energy each turn. You gain no potions.', { en: 1, no: 'pot' }, 'cork on a chain', 1, 'candle-stub');
  r('doll-house', 'Doll House', 'b', 0, 'Now: a card, a potion, 3 gold and an upgrade.', { now: { card: 1, pot: 1, gold: 3, upg: 1 } }, 'tiny lit house on a palm', 1, 'lantern');
  r('pocket-satchel', 'Pocket Satchel', 'b', 0, 'After each fight: a potion.', { ec: { pot: 1 } }, 'small canvas satchel with brass buckles');
  r('wrist-blade', 'Wrist Blade', 'b', 0, 'Attacks played for 0 energy and Shivs: +1 per hit.', { }, 'blade under a leather cuff', 1, 'whetstone-ring');

  var P = {};
  function p(id, name, n, price, t, ops, art, x) { x = x || {}; P[id] = { name: name, n: n, p: price, t: t, ops: ops, tgt: x.tgt ? 1 : 0, out: x.out ? 1 : 0, auto: x.auto ? 1 : 0, art: art, pub: x.pub == null ? 1 : x.pub, img: x.img ? 'pot-' + x.img : undefined }; }
  p('fire-flask', 'Fire Flask', 2, 2, '4 damage to a foe.', [['raw', 4]], 'round flask of bright orange fire', { tgt: 1 });
  p('blast-flask', 'Blast Flask', 2, 2, '2 damage to a row.', [['rawrow', 2]], 'black flask with a fuse', { img: 'fire-flask' });
  p('block-brew', 'Block Brew', 2, 2, '2 Block to any hero.', [['blkany', 2]], 'grey potion bottle with metal flecks');
  p('strength-tonic', 'Strength Tonic', 2, 2, '1 Strength until the end of the turn.', [['strT', 1]], 'thick red tonic in a tall bottle');
  p('swift-draught', 'Swift Draught', 2, 2, 'Draw 3.', [['draw', 3]], 'silver-blue swirling potion with wings');
  p('energy-vial', 'Energy Vial', 2, 2, 'Gain 2 energy.', [['nrg', 2]], 'yellow glowing vial with lightning shape');
  p('frost-gas', 'Frost Gas', 2, 2, 'Weak 2 on a foe.', [['weak', 2]], 'pale blue misty bottle', { tgt: 1 });
  p('rust-oil', 'Rust Oil', 2, 2, 'Vulnerable 1 on a foe.', [['vuln', 1]], 'brown oil in a flat bottle', { tgt: 1, pub: 'n', img: 'venom-vial' });
  p('healing-draught', 'Healing Draught', 1, 3, 'Heal 2. Also outside a fight.', [['heal', 2]], 'rosy pink potion in a heart-shaped flask', { out: 1 });
  p('fortune-die', 'Fortune Die', 1, 3, 'Right after the roll: set the die to any number.', [['setdie']], 'golden die floating inside a glass bottle');
  p('old-remedy', 'Old Remedy', 1, 2, 'Remove all your Weak and Vulnerable.', [['clearself']], 'clay bottle with herbs', { img: 'block-brew' });
  p('fury-draught', 'Fury Draught', 1, 2, 'Your next Attack this turn is played twice.', [['twice', 'A', 1]], 'two red bottles tied together', { img: 'strength-tonic' });
  p('echo-draught', 'Echo Draught', 1, 2, 'Your next Skill this turn is played twice.', [['twice', 'S', 1]], 'two green bottles tied together', { img: 'swift-draught' });
  p('knife-draught', 'Knife Draught', 1, 3, 'Gain 3 Shivs.', [['shiv', 3]], 'bottle with three blades inside', { img: 'frost-gas' });
  p('chaos-draught', 'Chaos Draught', 1, 3, 'Draw 3 cards and play them for free.', [['playtop', 3, 0]], 'bottle of swirling colours', { img: 'fortune-die' });
  p('cellar-mix', 'Cellar Mix', 1, 3, 'Gain 2 potions. Also outside a fight.', [['pots', 2]], 'murky bottle with a question mark', { out: 1, img: 'venom-vial' });
  p('bottled-fairy', 'Bottled Sprite', 1, 3, 'At 0 HP: go to 2 HP instead.', [], 'small glowing sprite in a jar', { auto: 1, img: 'healing-draught' });
  p('ghost-jar', 'Ghost Jar', 1, 4, 'Lose at most 1 HP this round.', [['ghost']], 'pale ghost pressed in a jar', { img: 'frost-gas' });
  p('memory-draught', 'Memory Draught', 1, 3, 'Take a card from your discard pile. It costs 0 this turn.', [['fetch', 'disc', 1, 'free']], 'clear bottle with old faces', { img: 'swift-draught' });
  p('clean-spirit', 'Clean Spirit', 1, 2, 'Exhaust up to 3 cards from your hand.', [['exh', 0, 3]], 'white bottle with steam', { img: 'energy-vial' });
  p('dizzy-oil', 'Dizzy Oil', 1, 3, 'Draw 5, then 2 Dazed on your draw pile.', [['draw', 5], ['daze', 2]], 'yellow oil with a spiral', { img: 'fortune-die' });
  p('venom-vial', 'Venom Vial', 0, 2, 'Poison 3 on a foe.', [['poison', 3]], 'skull-stoppered green vial', { tgt: 1, pub: 0 });   // the poison lesson only, not in the potion deck

  // blessings: every card gives the same red gift, then one of its three. 20 cards as printed: 14, and 6 that come with the colourless cards
  var B = [], o = function (t, d) { return { t: t, do: d }; }, RED = { t: '3 gold and a card', do: { gold: 3, card: 1 } };
  function b(x, y, z) { B.push({ red: RED, o: [x, y, z], pub: 1 }); }
  var UPG = o('Upgrade a card', { upg: 1 }), REM = o('Remove a card', { rem: 1 }), XF = o('Transform a card', { xform: 1 }), G5 = o('5 gold', { gold: 5 }), P3 = o('3 potions', { pot: 3 }), RR = o('The top rare card', { rnd1r: 1 }), CA = o('A card', { card: 1 }), CL = o('A colourless card', { cless: 1 });
  b(UPG, REM, o('Lose 2 HP: 10 gold', { hp: -2, gold: 10 })); b(UPG, RR, o('10 gold and a Curse', { gold: 10, curse: 1 })); b(UPG, G5, o('A relic and a Curse', { relic: 1, curse: 1 })); b(UPG, P3, o('A Curse: a rare card', { curse: 1, rare: 1 })); b(P3, CA, o('Lose 3 gold: a relic', { gold: -3, relic: 1 }));
  b(REM, XF, o('Lose 2 HP: a relic', { hp: -2, relic: 1 })); b(G5, RR, o('Lose 3 gold: a rare card', { gold: -3, rare: 1 })); b(UPG, P3, o('Lose 2 HP: upgrade 2 random cards', { hp: -2, rupg: 2 })); b(XF, G5, o('Lose 3 HP: remove 2 cards', { hp: -3, rem: 2 })); b(RR, CA, o('Lose 2 HP: remove 2 cards', { hp: -2, rem: 2 }));
  b(RR, XF, o('A Curse: upgrade 2 random cards', { curse: 1, rupg: 2 })); b(REM, G5, o('Lose 3 gold: upgrade 2 random cards', { gold: -3, rupg: 2 })); b(REM, XF, o('Lose 3 HP: transform 2 cards', { hp: -3, xform: 2 })); b(REM, P3, o('5 gold, a card and a Curse', { gold: 5, card: 1, curse: 1 }));
  b(CL, XF, o('Lose 2 HP: 10 gold', { hp: -2, gold: 10 })); b(CL, REM, o('Lose 2 HP: a rare card', { hp: -2, rare: 1 })); b(CL, RR, o('Lose 3 gold: a relic', { gold: -3, relic: 1 })); b(CL, UPG, o('Lose 3 gold: remove 2 cards', { gold: -3, rem: 2 })); b(CL, P3, o('A Curse: transform 2 cards', { curse: 1, xform: 2 })); b(XF, G5, o('A Curse: 2 colourless cards', { curse: 1, cless: 2 }));
  EC.ITEMS = { RELICS: R, POTIONS: P, BLESS: B };
})();
