// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and the engine; at most 90 words a page. =====
(function () {
// ---- pictures: the table.js drawings ----
var rbDraw = function () { return window.HBPIC; };
var rbHero = function (id) { return function () { return rbDraw().chip(id); }; };
var rbMon = function (id) { return function () { return HBD.MON[id].villain ? rbDraw().img('v' + id + 'stand', function () { return HBART.villain(id, 'stand'); }) : rbDraw().img('m' + id + 'stand0', function () { return HBART.monster(id, 'stand', 0); }); }; };
var rbCard = function (kind, id) { return function () { return rbDraw().pic(kind, id); }; };
var rbItem = function (id) { return function () { return rbDraw().thing(id); }; };
var rbTile = function (id) { return function () { return rbDraw().tile(id, 0); }; };
var roll = function (n) { return function () { return rbDraw().img('d' + n, function () { return HBART.d20(n); }); }; };
var row = function (p, b, t) { return ['row', p, b, t]; };
var side = function (list) { return function () { return '<div style="display:flex;justify-content:center;align-items:flex-end;gap:14px;padding:8px">' + list.map(function (f) { return f().replace('<img ', '<img style="width:110px;height:auto" '); }).join('') + '</div>'; }; };
var PAGES = [
{ id: 'win', title: 'How you win', blocks: [
['line', 'All heroes <b>win or lose together</b>.'],
['row', rbItem('helm'), 'Win', 'Meet the goal of the adventure. It hangs at the top left.'],
['row', rbHero('fighter'), 'Lose', 'A hero starts a turn at 0 hit points and no healing surge is left.'],
['line', 'Some adventures add their own way to lose.'],
['note', 'Normal starts with 2 surges, Hard with 1, Easy with 3.']] },
{ id: 'turn', title: 'Your turn in steps', blocks: [
['step', '<b>My move.</b> Walk and strike, strike and walk, or walk twice.'],
['step', '<b>[[dark|The dark]].</b> At an open edge, lay a new tile with a monster.'],
['step', '<b>[[dungeon|The dungeon]].</b> Maybe an encounter card. Then your monsters act.'],
['example', side([rbHero('fighter'), rbMon('newt')]), 'A hero and a monster, face to face.'],
['note', 'You can also end your move by touching the tile stack or the encounter pile.']] },
{ id: 'hero', title: 'Start of your move', blocks: [
row(rbHero('cleric'), 'At 0 hit points', 'Spend a surge first and get the surge value back.'),
row(rbMon('viper'), 'Poisoned', 'Lose 1 before that check. At the end of your move, a 10 or more shakes it off.'),
row(rbMon('jelly'), 'Dazed', 'You only move or only strike. It goes away at the end of your move.'),
['line', 'Then take your two actions.']] },
{ id: 'move', title: 'Walking and counting', blocks: [
row(rbHero('rogue'), 'Speed', 'Spaces you can go in one walk. Diagonals are allowed.'),
row(rbMon('brute'), 'Blocked', 'Not through walls, monsters, or two walls that touch at a corner.'),
row(rbHero('paladin'), 'Friends', 'Walk through heroes, but do not stop on them.'),
row(rbTile('t01'), 'Tiles', 'Counted straight, never diagonally, around walls. "Within 1 tile": yours or one next to it with a way through.')] },
{ id: 'fight', title: 'Striking', blocks: [
['step', 'Choose a card, then a monster.'],
['step', 'Throw the die and add the number on your card.'],
['step', 'Equal to its <b>armour</b> or more is a hit.'],
row(roll(20), 'A 20', 'With 5 experience you reach [[level|level 2]].'),
row(rbItem('sword1'), 'Things', 'Only your best attack bonus and your best armour bonus count.')] },
{ id: 'example', title: 'One blow, worked out', blocks: [
['example', side([rbHero('fighter'), rbMon('newt')]), 'Berta strikes a Tunnel Newt. It has armour 16 and 1 hit point.'],
['example', side([rbCard('power', 'sure'), roll(6)]), 'Sure Swing: +11, 1 damage. The die shows 6.'],
['step', '6 + 11 = <b>17</b>. That is at least 16: a hit.'],
['step', '1 damage beats the Newt. Its card joins your experience, and you draw a treasure.'],
['note', 'A 4 would make 15: a miss.']] },
{ id: 'after', title: 'Beaten monsters', blocks: [
row(rbMon('newt'), 'Experience', 'The monster card goes to the pile all heroes share.'),
row(rbItem('salve'), 'Treasure', 'The hero who beat it draws one. One per turn.'),
row(rbHero('wizard'), 'Fallen hero', 'At 0 hit points you lie down. Monsters ignore you and you take no more damage. Healing stands you up.')] },
{ id: 'cards', title: 'Your cards', blocks: [
row(rbCard('power', 'sure'), 'Every turn', 'These stay open. You have two.'),
row(rbCard('power', 'ball'), 'Once', 'Used once, then it lies face down until something turns it up.'),
row(rbCard('power', 'lunch'), 'Helps', 'Once too. Some wait: you are asked when their moment comes.'),
['line', 'One card is your own and always comes along.'],
['note', 'Pick your cards in the camp, or draw them at random for a harder game.']] },
{ id: 'dark', title: 'The dark', blocks: [
['step', 'End your move at an edge with no tile behind it.'],
['step', 'Draw a tile. Lay it with its arrow to that edge.'],
['step', 'Draw a monster and put it on the mark. It acts after your moves from now on.'],
row(rbTile('t02'), 'No open edge', 'Then nothing happens.'),
['line', 'If you already hold that monster card, throw it away and draw again.']] },
{ id: 'dungeon', title: 'The dungeon', blocks: [
['step', 'No new tile, or a tile with a <b>black arrow</b>: turn one [[encounter|encounter card]].'],
['step', 'The villain acts.'],
['step', 'Then your monsters and traps, in the order you got them.'],
['step', 'Two heroes equally near? You say whom it takes.'],
row(rbMon('archer'), 'Every figure', 'All figures of that name act, also other heroes\'. A kind held by two heroes acts twice a round.'),
['line', 'A monster does the first order on its card that fits, then stops.'],
['line', 'Two heroes equally near: the blow goes to the one it hurts least.']] },
{ id: 'encounter', title: 'Encounters', blocks: [
row(rbCard('encounter', 'quake'), 'Event', 'Happens, then goes away. Some roll against heroes.'),
row(rbCard('encounter', 'fester'), 'Curse', 'Lies on one hero until its condition is met.'),
row(rbCard('encounter', 'reek'), 'Surroundings', 'Lies for everybody until the next one.'),
row(rbCard('encounter', 'wire'), 'Hazard or trap', 'A marker on your tile that acts like a monster. Tile already marked: draw again.')] },
{ id: 'trap', title: 'Traps and experience', blocks: [
row(roll(10), 'Disarm', 'Instead of striking, try to disarm a trap: 10 or more.'),
row(rbMon('digger'), 'Buy it off', '5 experience points cancel an encounter as it is drawn. There is no change given.'),
['line', 'Experience is shared by all heroes.']] },
{ id: 'level', title: 'Level 2', blocks: [
row(roll(20), 'How', 'Throw a 20 on an attack or trap die, and spend 5 experience.'),
['line', '<b>+1</b> armour.'],
['line', '<b>+2</b> hit points.'],
['line', '<b>+1</b> surge value.'],
['line', '<b>+1</b> damage on a 20.'],
['line', 'One more once card, of your choice.']] },
{ id: 'things', title: 'Things on a tile', blocks: [
row(rbItem('flask'), 'Take them', 'End a move there, or stand there and use the button. Some need the die.'),
row(rbItem('charm'), 'Tokens', 'Take one from its space or the next one, any time in your move.'),
row(rbMon('altar'), 'Altar and gate', 'They have armour and hit points. Strike them like a monster.'),
['line', 'On the road, a token cannot be taken in the move that reaches it from afar.']] },
{ id: 'tiles', title: 'Halls, gates and chambers', blocks: [
row(rbTile('t03'), 'Long hall', 'One more tile is laid behind it, with its own monster. An encounter if either arrow is black.'),
row(rbMon('redgate'), 'Gate', 'A room is laid on every open side. Large rooms get rooms too.'),
row(rbMon('captain'), 'Chamber', 'Its card places its own figures, then each hero draws a monster. The card says what to beat.')] },
{ id: 'doors', title: 'Doors and the way out', blocks: [
['line', 'Only some adventures use doors. Stand beside one and try it for free.'],
['table', [['Door', 'What happens'], ['Open', 'It is gone'], ['Trapped', 'All beside it lose 1'], ['Locked', 'Break it: 10 or more, instead of a blow']]],
row(rbHero('rogue'), 'Way out', 'When it is open, end your move on the stairs. You do nothing more; only your monsters go on.')] },
{ id: 'setup', title: 'Setting up', blocks: [
row(rbTile('t04'), 'Start tile', 'In the middle, double size. It counts as two tiles.'),
row(rbHero('paladin'), 'Heroes', 'Each has a hero card, power cards, a treasure and a figure by the stairs.'),
['table', [['Deck', 'Cards'], ['Monsters', '30'], ['Encounters', '53'], ['Treasures', '33']]],
['line', 'An empty deck is its discards, shuffled.']] },
{ id: 'first', title: 'Your first game', blocks: [
['line', 'The first game starts with fixed stacks and fewer kinds of cards, so one new thing comes at a time.'],
['line', 'Heroes start it without a treasure.'],
['line', 'Ask for advice in the Menu when you are stuck.']] },
{ id: 'heroes', title: 'Five from the mountain', blocks: [
row(rbHero('fighter'), 'Berta', 'Armour 17, 8 hit points, speed 5, surge 4. +5 to shake off poison.'),
row(rbHero('cleric'), 'Anselm', '16, 8, 5, surge 4. Healing on his tile also removes one condition.'),
row(rbHero('paladin'), 'Isaude', '17, 8, 6, surge 4. A surge on her tile gives 1 more.'),
row(rbHero('rogue'), 'Fitch', '14, 8, 6, surge 4. A 20 on his tile turns Fury up again.'),
row(rbHero('wizard'), 'Sefa', '14, 6, 6, surge 3. Opens doors from anywhere on the tile.')] },
{ id: 'crew', title: 'Five from Duskholm', blocks: [
row(rbHero('ferry'), 'Oskar', 'Armour 17, 10 hit points, speed 5, surge 5. Others on his tile have +1 armour.'),
row(rbHero('midwife'), 'Nela', '16, 8, 5, surge 4. A move without a blow: another hero on her tile heals 1.'),
row(rbHero('hunter'), 'Runa', '15, 8, 6, surge 4. Opens any open edge of her tile, or none.'),
row(rbHero('sweep'), 'Pim', '14, 8, 6, surge 4. +5 against traps.'),
row(rbHero('clock'), 'Ulrich', '14, 6, 6, surge 3. Others on his tile have +1 on the die when they strike.')] },
{ id: 'team', title: 'Who goes in', blocks: [
['line', '<b>One to five heroes</b> go in, from any box, mixed as you like.'],
row(rbCard('power', 'c-word'), 'Cards', 'One of your own that is always there, one that helps, two for every turn, one for once. Runa has no card of her own: she takes four.'),
row(rbCard('power', 'c-column'), 'Level 2', '+1 armour, +2 hit points, +1 surge value and one more card for once. A 20 does 1 more.')] },
{ id: 'road', title: 'The mountain', blocks: [
['line', 'The road has <b>13 adventures</b>. They open along it one after the other.'],
['line', 'Each card tells its goal and its own rule before you go.'],
row(rbMon('dragon'), 'The Red One', 'The dragon waits near the end of the road.')] },
{ id: 'long', title: 'Long adventures', blocks: [
['line', '<b>Three Masters:</b> three games in a row, in any order. One loss ends it.'],
['line', '<b>The Whole Mountain:</b> up to 14 chambers, one a game. The first loss costs a surge, the second ends it.'],
row(rbItem('tonic'), 'Market', 'Between games, spend the gold on things. Boons join you.')] },
{ id: 'dusk', title: 'Duskholm', blocks: [
row(rbTile('q08'), 'Own decks', '30 monsters, 60 encounters, 45 treasures and 40 tiles that lie only here. Everything else goes as in the mountain.'),
row(rbMon('spider'), 'Slowed', 'Speed 2 until the end of your move.'),
row(rbMon('ghoul'), 'Held', 'You cannot walk until the end of your move. Cards can still move you.'),
['line', 'No poison, no dazed heroes, no curses, doors or long halls to find.'],
['note', 'Doctor Thimble: buying off an encounter also costs the active hero 1 hit point.']] },
{ id: 'luck', title: 'Luck and sunset', blocks: [
row(rbItem('qmedal'), 'Things', 'You keep them, as in the mountain.'),
row(rbItem('qbread'), 'Luck', 'Works at once, then it is gone.'),
row(rbItem('qcourage'), 'Blessing', 'Helps all heroes until the end of your next move.'),
row(rbTile('q02'), 'The sun', 'In some places every white arrow brings sunset one step closer. The place card tells what comes then.')] },
{ id: 'hollow', title: 'The Hollow Range', blocks: [
['line', 'The third box. Switch it on under <b>Boxes and cards</b>. It has its own decks and tiles.'],
row(rbCard('power', 'm-shield'), 'Stance', 'Your marker lies on one such card at a time. It never turns over. One change in a move.'),
row(rbTile('h03'), 'Tight tile', 'All who stand there, heroes and monsters, have 4 less armour.'),
row(rbTile('h05'), 'The dry cave', 'Nobody on it turns over encounters.'),
row(rbTile('h10'), 'Red crack', 'Nothing by itself. Some encounters work round it.')] },
{ id: 'quarrels', title: 'The Four Quarrels', blocks: [
['line', 'The fourth box. Switch it on under <b>Boxes and cards</b>.'],
row(function () { return rbDraw().img('Qd-trap', function () { return HB2.thingOf('d-trap'); }, 'thg'); }, 'Traps', 'Step on one, and it shows: nothing, or 1 to 4 damage. On its tile, instead of a blow: 11 or more, and it is gone. Less sets it off. Monsters step over them.'),
row(rbHero('logger'), 'A good eye', 'The next blow is thrown with two dice, the better one counts. A poor eye: the worse one. One takes the other away.'),
row(rbTile('d18'), 'Signs', 'Every tile bears a weather. Every skull or mushroom circle brings a monster; without one, none comes.'),
row(roll(20), 'A 20', 'Does 1 more damage here, on both levels. Experience buys no level.')] },
{ id: 'quarrels2', title: 'The long story', blocks: [
row(rbItem('d-gold-chest'), 'Gold', 'It belongs to one hero. What you have found stays yours, won or lost.'),
row(rbHero('tailor'), 'In the town', 'Sell things for their price, hand things and gold on, buy level 2 for 1000.'),
row(rbItem('dt-re'), 'Advance tokens', 'From level 2 on. Each works once in every adventure. The next one of a kind costs 100 more, there are six.'),
['line', 'Win, and the piles change: with 2 surges left another way than with fewer. Who stayed at home gets 200 gold.'],
['note', 'Lost? Shop, and try the same adventure again.']] },
{ id: 'peak', title: 'The Upside-down Peak', blocks: [
['line', 'The fifth box. Switch it on under <b>Boxes and cards</b>. Traps and eyes work as in The Four Quarrels.'],
row(function () { return rbDraw().img('Qf-weakt', function () { return HB2.thingOf('f-weakt'); }, 'thg'); }, 'Weakened', 'Every mark is a hit point nobody can heal. Losing a condition takes one mark off, a surge takes all.'),
row(rbCard('encounter', 'rune-road'), 'Runes', 'A good and a bad side. A die or a card says which one counts. Many last until your next surge.'),
row(rbCard('encounter', 'tr2-fire-spouts'), 'Trap cards', 'Six trap tokens bring one. It lies on its tile and among your monsters, and works every turn. There, instead of a blow: 11 or more ends it.'),
row(rbItem('sp2-lightning'), 'Spells', 'A monster that casts turns over spells until one is on its card.'),
row(function () { return rbDraw().img('Qf-chestt', function () { return HB2.thingOf('f-chestt'); }, 'thg'); }, 'Chests', 'End a turn on its space: draw two treasures, keep one.'),
row(function () { return rbDraw().img('Qf-ambush', function () { return HB2.thingOf('f-ambush'); }, 'thg'); }, 'Ambush spaces', 'Some cards bring a monster to the nearest empty one.')] },
{ id: 'peak2', title: 'The story of the Peak', blocks: [
row(rbHero('drummer'), 'Levels', 'Level 2 for 2000 gold, level 3 for 3000 from the fifth adventure on: more hit points, a better surge, more cards. Level 4 is not in the game.'),
row(rbItem('ft-re'), 'Advance tokens', 'Twenty in all, each with its own price. Never more of them than your level.'),
row(rbItem('f-draught'), 'The market', 'After every adventure four cards of the treasures are turned over. From the ninth on nobody buys or sells things.'),
['note', 'Lost? You keep what you found, and begin with one surge more, up to four. Won without a surge? One less.']] },
{ id: 'fern', title: 'Fernhorn', blocks: [
['line', 'The forest box. Switch it on under <b>Boxes and cards</b>. Traps, eyes, chests and ambush spaces work as in the two boxes before.'],
row(rbCard('encounter', 'e-tr-screamer'), 'Trap cards', 'One lies on its tile and works every turn of the hero who holds it. There, instead of a blow: 11 or more ends it.'),
row(rbItem('sp2-late-fireball'), 'Spells', 'Two of the villains cast in every hero\'s turn. One panel says who casts, what it does and what everybody loses.'),
row(function () { return rbDraw().img('Qe-brave', function () { return HB2.thingOf('e-brave'); }, 'thg'); }, 'The Brave Heart', '1 extra hit point, or give it up to lose a condition. There is only one of it.'),
row(function () { return rbDraw().img('me-snake-guardstand0', function () { return HBART.monster('e-snake-guard', 'stand', 0); }); }, 'Held fast', 'Next to a Knot nobody can walk.'),
row(function () { return rbDraw().img('He-shape-catstand', function () { return HBART.hero('e-shape-cat', 'stand'); }); }, 'Animals', 'The gardener can be an ape, a cat or a crocodile: other hit points, one card. At 0 he is himself again and loses 1 or 2.')] },
{ id: 'fern2', title: 'The story of Fernhorn', blocks: [
row(rbHero('lockkeeper'), 'Level 2', 'From the second place on: 2000 gold at the fort, 1500 on the top and in the tomb. There is no level 3.'),
row(rbItem('ft-re'), 'Advance tokens', 'Three can be bought. The prices of the other seventeen are not known.'),
row(rbItem('e-draught'), 'Four places', 'At the port you buy and sell. At the fort you sell, and can buy one surge for the next adventure. In the tomb each hero buys one thing after each win.'),
['note', 'Lost? You keep what you found, and begin with one surge more, up to four. Won without a surge? One less.']] },
{ id: 'edges', title: 'Closed edges, cracks, allies', blocks: [
row(function () { return rbDraw().img('Qhwallp', function () { return HB2.thingOf('hwallp'); }); }, 'Closed for good', 'No tile is laid at such an edge any more.'),
row(function () { return rbDraw().img('Qhriftp', function () { return HB2.thingOf('hriftp'); }); }, 'A crack', 'Monsters come out. Stand at that edge and close it by 1, instead of a walk. It takes as many as there are heroes.'),
row(function () { return rbDraw().img('allycat', function () { return HBART.villager('cat', 'stand'); }); }, 'Ally', 'Acts by its card, before your monsters. Monsters take it for a hero. At 0 it is gone.')] },
{ id: 'hcrew', title: 'Eight from the Range', blocks: [
row(rbHero('grinder'), 'Lisk, Hedda', 'Lisk has one more blow in every move. Hedda walks 2 spaces after the new tile.'),
row(rbHero('smith'), 'Bodo, Grete', 'Bodo does 1 more with 4 hit points or less. Grete may lose 1 at the end, and one next to her does too.'),
row(rbHero('juggler'), 'Piet, Valentin', 'Piet draws two monsters and keeps one. Valentin starts with one more treasure.'),
row(rbHero('nightman'), 'Casimir, Urs', 'Casimir may put his monster at any open edge. Whom Urs hits stumbles 1 space.')] },
{ id: 'ours', title: 'What is ours', blocks: [
['line', 'Names, pictures, tile drawings and stories are ours.'],
['line', 'The road, its chambers and villains, the 53 encounters, 33 treasures and 99 hero cards do what those of the real game do.']] },
{ id: 'about', title: 'About this version', blocks: [
['line', 'Tiles, doors, tokens and villagers are the printed ones.'],
['line', 'Cards do what the printed cards do, in our own words. Market prices come from a public fan list.'],
['line', 'A tile that would close the last way on is put under a later one, so no game gets stuck.'],
['line', 'In the Long Night, the encounter comes every second turn.']] }
];
PAGES.forEach(function (p) { if (p.blocks.some(function (b) { return b[0] === 'row'; })) p.size = [84, 84]; });
GXR.init({ key: 'hoardbreakers', title: 'Rules', pages: PAGES,
colors: { paper: '#fbf3e0', ink: '#241a12', soft: '#584636', line: '#dcc9a2', head: '#2f3f86', headInk: '#ffe6a8', go: '#f0c04a', goInk: '#241a12' } });
})();
