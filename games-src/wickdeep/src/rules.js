// ===== The rules book (shell/gx-rules.js). Content follows RULES-TRUTH.md, rules-notes.md and the engine; at most 90 words a page. =====
(function () {
  // ---- pictures: the game's own art (WD_DK), its hero cards (cardEl) and its modifier cards (modHTML) ----
  var art = function (k, id) { return function () { return artUri(k, id); }; }, dk = function (n) { return function () { return WD_DK[n]; }; };
  var hero = function (c) { return function () { return WD_DK[D.HERO[c].tile.slice(3)]; }; }, mon = function (t) { return function () { return WD_DK[D.MON[t].tile.slice(3)]; }; };
  var mods = function (a) { return function () { return '<div style="display:flex;gap:10px;justify-content:center;padding:10px">' + a.map(function (v) { var m = modHTML(v); return '<div class="mod ' + m.cls + '">' + m.t + '</div>'; }).join('') + '</div>'; }; };
  var card = function (id) { return function () { var c = cardEl(id, { play: {} }); c.style.cssText = 'flex:none;width:200px;height:auto;max-height:none'; [].forEach.call(c.querySelectorAll('.half'), function (h) { h.style.flex = 'none'; h.style.padding = '6px'; }); var n = c.querySelector('.in'); if (n) { n.style.setProperty('color', '#ffe7b0', 'important'); n.style.width = '30px'; n.style.padding = '0'; n.style.textAlign = 'center'; n.style.display = 'block'; } return '<div style="display:flex;justify-content:center;padding:12px">' + c.outerHTML + '</div>'; }; };
  // a small piece of the map: hexes [column, row, what is on it, kind]; kind: w wall, d door, r reach, t trap, b brine, u rubble
  var FILL = { w: '#121016', d: '#8a5a2b', r: '#8c6a2c', t: '#6e2e22', b: '#1d5654', u: '#5a4f40' };
  var map = function (cells) {
    return function () {
      var R = 30, W = Math.sqrt(3) * R, h = '', x1 = 0, y1 = 0;
      cells.forEach(function (c) {
        var x = c[0] * W + (c[1] % 2 ? W / 2 : 0) + W / 2 + 2, y = c[1] * 1.5 * R + R + 2, p = [];
        for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; p.push((x + R * Math.cos(a)).toFixed(1) + ',' + (y + R * Math.sin(a)).toFixed(1)); }
        h += '<polygon points="' + p.join(' ') + '" fill="' + (FILL[c[3]] || '#3a3242') + '" stroke="#8f8170" stroke-width="2"/>';
        if (c[2]) h += '<image href="' + WD_DK[c[2]] + '" x="' + (x - 24) + '" y="' + (y - 24) + '" width="48" height="48"/>';
        x1 = Math.max(x1, x + W / 2 + 2); y1 = Math.max(y1, y + R + 2);
      });
      return '<svg viewBox="0 0 ' + x1.toFixed(0) + ' ' + y1.toFixed(0) + '">' + h + '</svg>';
    };
  };
  var row = function (n, f) { var a = []; for (var i = 0; i < n; i++) a.push([i, 0].concat(f[i] || [])); return a; };
  var WIDE = [132, 72];
  var cond = function (k, t) { return ['row', art('cond', k), D.COND_NAME[k], t]; };
  var el = function (k, t) { return ['row', art('el', k), D.EL_NAME[k], t]; };

  var PAGES = [
    { id: 'win', title: 'How you win', blocks: [
      ['line', 'You work together. Win by meeting the <b>goal</b> of the adventure, shown at the top of the screen. It counts at the end of that round.'],
      ['row', hero('warden'), 'Your heroes', 'You lead 2 to 4 of them.'],
      ['row', mon('rat'), 'Monsters', 'Many goals ask you to defeat every one.'],
      ['row', dk('pile'), 'Other goals', 'Take chests, reach the EXIT, guard someone or kill a boss.'],
      ['note', 'If every hero is exhausted, you lose at once. An adventure\'s own rules beat the general ones.']] },
    { id: 'round', title: 'A round in steps', blocks: [
      ['step', '<b>Choose.</b> Each hero picks [[choose|2 cards]] from hand, or a long [[rest|rest]].'],
      ['step', '<b>Monster cards.</b> Each kind of monster on the map turns up [[monsters|one card]].'],
      ['step', '<b>Act.</b> Everyone acts from the [[order|lowest number]] up.'],
      ['step', '<b>End of round.</b> [[elements|Elements]] fade one step. Round shields and hit backs end.'],
      ['line', 'Then decks that drew a reshuffle card are shuffled again. Heroes with 2 or more played cards may short rest.']] },
    { id: 'choose', title: 'Choosing cards', blocks: [
      ['example', card('ww05'), 'Number in the corner: initiative. A top half and a bottom half.'],
      ['line', 'Tap 2 cards, then Go. The <b>card you tap first leads</b>: its number is your number this round.'],
      ['line', 'All heroes choose, then the cards are shown together.'],
      ['note', 'Playing with friends? Talk about plans, but do not say exact numbers or card names.']] },
    { id: 'order', title: 'Who goes first', blocks: [
      ['line', 'The <b>lowest number</b> acts first. A long rest is 99.'],
      ['row', hero('lamp'), 'Hero and monster tie', 'The hero goes first.'],
      ['row', hero('ringer'), 'Two heroes tie', 'Their second cards decide. Still tied: you choose.'],
      ['row', mon('bat'), 'Two monster kinds tie', 'You choose which goes first.'],
      ['line', 'Within one kind, elites act first, then the rest, both by number. Your summons act just before their hero.']] },
    { id: 'turn', title: 'Your turn', blocks: [
      ['step', 'Play the <b>top half</b> of one card and the <b>bottom half</b> of the other, in either order.'],
      ['step', 'Finish one half before you start the other.'],
      ['step', 'Do the lines of a half in order. You may skip any, but not go back.'],
      ['step', 'At the end of your turn you pick up coins under you, and both cards are put away.'],
      ['line', 'Any top may be <b>Hit 2</b> instead, any bottom <b>Move 2</b>. The card is then played, not lost.'],
      ['note', 'You may do nothing. The cards are still put away.']] },
    { id: 'piles', title: 'Played, lost and lasting', blocks: [
      ['row', dk('token-curse'), 'Lost', 'A half marked lost sends its card away for the whole adventure. Only the half you use counts.'],
      ['line', 'Every other card goes to your <b>played</b> pile. A [[rest|rest]] brings played cards back.'],
      ['line', 'A <b>lasting</b> card stays in front of you until its charges are used, then it is lost. Tap your hero to put one away at any time.'],
      ['line', 'A <b>round</b> effect ends with the round.'],
      ['line', 'XP on a half counts only if you really did it.']] },
    { id: 'move', title: 'Moving', size: WIDE, blocks: [
      ['row', map(row(3, [['warrior'], [null, 'r'], [null, 'r']])), 'Move 2', 'Go up to 2 hexes, one at a time.'],
      ['row', map(row(3, [['warrior'], ['cleric'], [null, 'r']])), 'Friends', 'Pass through them, but do not stop on them.'],
      ['row', map(row(3, [['warrior'], ['hellmouse'], []])), 'Enemies', 'You cannot pass through them.'],
      ['line', '<b>Jump</b> ignores figures and ground until you land. <b>Flying</b> ignores them all, but cannot stop on a figure.'],
      ['note', 'Obstacles and walls stop a normal move.']] },
    { id: 'attack', title: 'Attacking', size: WIDE, blocks: [
      ['row', map(row(2, [['warrior'], ['hellmouse', 'r']])), 'Hit', 'With no range, it hits an enemy next to you.'],
      ['row', map(row(4, [['elf'], [], [], ['hellmouse', 'r']])), 'Range 3', 'Up to 3 hexes away, in [[sight|sight]].'],
      ['step', 'Start with the attack number and add bonuses.'],
      ['step', 'Turn up one [[mods|modifier card]] for each enemy.'],
      ['step', 'Take away its [[damage|shield]].'],
      ['note', 'A ranged attack on an enemy next to you draws [[adv|the worse card]].']] },
    { id: 'mods', title: 'Modifier cards', blocks: [
      ['example', mods([0, 1, -1, 2, 'x2', 'null']), 'Each hero has a deck of 20. All monsters share one. Summons use their hero\'s deck.'],
      ['table', [['Card', '+0', '+1', '−1', '+2', '−2', '×2', 'MISS'], ['How many', '6', '5', '5', '1', '1', '1', '1']]],
      ['line', '<b>×2</b> doubles the attack. <b>MISS</b> does no damage, but conditions on the attack still land.'],
      ['line', 'A ×2 or MISS means that deck is shuffled again at the end of the round. An empty deck is shuffled at once.']] },
    { id: 'adv', title: 'Better or worse card', blocks: [
      ['row', art('cond', 'str'), 'Better card', 'Draw two, use the better. ' + D.COND_NAME.str + ' does this.'],
      ['row', art('cond', 'mud'), 'Worse card', 'Draw two, use the worse. ' + D.COND_NAME.mud + ', or shooting at a neighbour.'],
      ['line', 'Both together cancel out. Two of the same do not stack. If neither is better, the first card counts.'],
      ['line', '<b>Rolling</b> cards, from perks, add their effect and you draw again. With the worse card they are ignored.'],
      ['note', 'A card\'s extra effect counts only if that card is used.']] },
    { id: 'damage', title: 'Damage and shields', blocks: [
      ['step', 'Attack number plus bonuses. A poisoned target gives +1.'],
      ['step', 'Apply the modifier card. ×2 doubles here.'],
      ['step', 'Take away shield, less any pierce. Never below 0.'],
      ['step', 'Apply conditions, then the target hits back.'],
      ['row', art('cond', 'shd'), 'Shield', 'Works on attacks only. Traps, brine, wounds and hit backs ignore it. Shields add up.'],
      ['line', 'At 0 HP a monster dies and a hero is [[exhaust|exhausted]]. Extra damage is wasted.']] },
    { id: 'example', title: 'One attack, worked out', blocks: [
      ['example', map(row(3, [['warrior'], [null, 'r'], ['gnawers', 'r']])), 'The Wickwarden attacks an elite Chain Ghoul: 12 HP, shield 1.'],
      ['example', card('ww05'), 'Chain Haul, top half: attack 3, range 2.'],
      ['example', mods([1]), 'The modifier card is +1.'],
      ['step', '3 + 1 = 4.'],
      ['step', '4 − 1 shield = <b>3 damage</b>. The Ghoul has 9 HP left.'],
      ['step', 'It also gets the condition on the card: Stuck.'],
      ['note', 'With ×2 it would be 3 × 2 − 1 = 5.']] },
    { id: 'sight', title: 'Range and sight', size: WIDE, blocks: [
      ['row', map(row(4, [['elf'], ['boulder'], [], ['hellmouse', 'r']])), 'Range', 'Count hexes to the target, not your own. Count around walls, through figures and obstacles.'],
      ['row', map(row(3, [['elf'], [null, 'w'], ['hellmouse']])), 'Sight', 'A line from any corner of your hex to any corner of theirs must miss walls.'],
      ['row', map(row(3, [['elf'], [null, 'd'], ['hellmouse']])), 'Doors', 'A closed door blocks sight like a wall.'],
      ['line', 'Figures and obstacles never block sight. A line grazing where two walls meet is blocked. You cannot hit across a wall.']] },
    { id: 'area', title: 'Many targets', size: WIDE, blocks: [
      ['row', map([[0, 0], [1, 0, 'hellmouse', 'r'], [2, 0], [0, 1, 'warrior'], [1, 1, 'hellmouse', 'r']]), 'Target 2', 'Up to 2 different enemies, a modifier card for each.'],
      ['row', map([[0, 0], [1, 0, null, 'r'], [2, 0], [0, 1, 'warrior'], [1, 1, null, 'r']]), 'Area shapes', 'Red hexes on the card are hit. A grey hex is you: then it is a close attack.'],
      ['line', 'A ranged shape needs one hex within range. You must see every target. Turn shapes any way you like.'],
      ['line', 'You may pick fewer targets. Your attacks never hurt friends.']] },
    { id: 'push', title: 'Push, pull and more', blocks: [
      ['row', map(row(3, [['warrior'], ['hellmouse'], [null, 'r']])), 'Push and pull', 'Move the target 1 hex per point, away or closer. You choose the hexes.'],
      ['line', 'They come after the damage. A dead target stays. Walls, obstacles and figures stop them. Traps go off.'],
      ['row', art('cond', 'ret'), 'Hit back', 'Who attacks from within its range takes that damage, after their attack. Not if the attack kills it.'],
      ['row', dk('rapier'), 'Pierce', 'Ignores that much shield.']], size: WIDE },
    { id: 'heal', title: 'Heal, loot and coins', blocks: [
      ['row', art('el', 'light'), 'Heal', 'Gives back HP, never above the maximum. With no range it is for you. Healing at range has no worse card.'],
      ['row', dk('pile'), 'Loot', 'Loot 1 picks up all coins and chests within 1 hex.'],
      ['row', hero('ratter'), 'End of turn', 'You pick up what is on your own hex. Monsters and summons never loot.'],
      ['line', 'A monster drops a coin where it dies, unless it was summoned or spawned.']] },
    { id: 'summon', title: 'Summons', blocks: [
      ['row', dk('hound'), 'Placing one', 'It goes on an empty hex next to you. No room: it fails.'],
      ['line', 'It has its own HP, move and attack. It acts like a monster on your side: you do not steer it.'],
      ['line', 'It does not act in the round it arrives. It acts just before you, oldest first, with your modifier deck.'],
      ['line', 'It cannot take chests. It leaves when it dies or when you are exhausted.']] },
    { id: 'elements', title: 'Elements', blocks: [
      el('fire', 'Six elements: each is off, strong or fading.'),
      el('ice', 'A card that makes one leaves it strong at the end of your turn.'),
      el('air', 'Another card may use a strong or fading one for its bonus. Then it is off.'),
      el('earth', 'At the end of the round, strong fades and fading goes off.'),
      el('light', 'Using one is your choice. You cannot use what you made this turn.'),
      el('dark', 'A card that asks for any element takes one you pick.')] },
    { id: 'elements2', title: 'Elements and monsters', blocks: [
      ['row', mon('bat'), 'Monsters use them', 'If their card asks and the element is there, the first of that kind uses it. All of that kind get the bonus.'],
      ['line', 'Monsters make the elements on their cards at the end of their kind\'s turns, even if none could attack.'],
      ['line', 'Each strong or fading element can be used only once.'],
      ['line', 'Making an element that is already there sets it back to strong.']] },
    { id: 'cond', title: 'Conditions that harm', blocks: [
      cond('poi', 'Attacks on it get +1. A heal only cures it.'),
      cond('wnd', '1 damage at the start of its turn. A heal cures it, then heals.'),
      cond('imm', 'It cannot move.'),
      cond('dis', 'It cannot attack.'),
      cond('stn', 'It does nothing and uses no items. A hero still puts 2 cards away.'),
      cond('mud', 'Its attacks draw the worse card.'),
      ['note', 'Poison and wound stay until healed. A heal on both cures both and restores no HP. The rest end after its next turn.']] },
    { id: 'cond2', title: 'Good conditions and curses', blocks: [
      cond('str', 'Its attacks draw the better card.'),
      cond('inv', 'Enemies cannot target or choose it.'),
      cond('crs', 'A MISS card goes into its deck. It leaves once drawn.'),
      cond('bls', 'A ×2 card goes into its deck. It leaves once drawn.'),
      ['line', 'Both good ones end after its next turn. One you give yourself on your turn lasts until your next turn ends.'],
      ['line', 'There are 10 curses and 10 blesses. Drawing one forces no shuffle.']] },
    { id: 'cond3', title: 'How conditions work', blocks: [
      ['line', 'A condition on an attack lands after the damage. A dead target gets none.'],
      ['line', 'The same condition does not stack.'],
      ['line', '<b>Next turn</b> means the next full turn: gained before it acts, it ends this round. Gained after, it lasts through the next.'],
      ['line', 'Stunned figures still take wounds, traps and hit backs. Stuck does not stop push or pull.'],
      ['line', 'Some monsters are immune. Their sheet says so. A long rest only removes what its heal removes.'],
      ['line', 'Curses and blesses left over are taken out after the adventure.']] },
    { id: 'rest', title: 'Resting', blocks: [
      ['line', 'You need 2 played cards. Resting is your choice.'],
      ['heading', 'Short rest, end of round'],
      ['line', 'One random played card is lost. The others come back. You see it first, and may take 1 damage to lose another one instead, once.'],
      ['heading', 'Long rest, instead of 2 cards'],
      ['line', 'You go at 99. Choose a played card to lose. The others come back. Heal 2 and ready your used items.'],
      ['note', 'No short rest in the round of a long rest.']] },
    { id: 'exhaust', title: 'Exhaustion', blocks: [
      ['row', hero('lamp'), 'You are out', 'At 0 HP, or when you cannot play 2 cards and cannot rest.'],
      ['line', 'Your hero and summons leave the map. If all heroes are out, the adventure is lost.'],
      ['line', '<b>Block a hit:</b> lose 1 card from your hand, or 2 played cards, to take no damage from one hit, trap or hit back. Not from a wound.'],
      ['line', 'You keep your XP and coins. If the party still wins, you share the rewards. Next time you are fine.']] },
    { id: 'monsters', title: 'Monster cards', blocks: [
      ['row', mon('bandit'), 'Numbers', 'Each kind has HP, move, attack and range for each level. Tap a monster to see them.'],
      ['row', mon('wight'), 'Card', 'Its deck of 8 gives a number and what they all do, top to bottom. +1 adds to their own number.'],
      ['row', dk('hound'), 'Elites', 'Gold ring, stronger, act first in their kind.'],
      ['line', 'Kinds not on the map draw no card. What a monster cannot do, it skips. A reshuffle card shuffles that deck at round end.'],
      ['note', 'Seven kinds on our maps play by the nearest kind\'s numbers.']] },
    { id: 'monsters2', title: 'More about monsters', blocks: [
      ['line', 'Shield, hit back, flying, poison, targets and pierce on their sheet apply to all they do.'],
      ['line', 'A monster heal with no range heals itself.'],
      ['line', 'A summoned monster appears next to the summoner, nearest to their target. It waits until next round and drops no coin.'],
      ['line', 'Monster level is the [[level|adventure level]]. With no attack on its card, it still moves as if to hit close.'],
      ['line', 'Menu, then Monsters &amp; items lists every kind.']] },
    { id: 'focus', title: 'Who monsters pick', size: WIDE, blocks: [
      ['step', 'The enemy it can attack with the fewest steps.'],
      ['step', 'Tie: the closest one.'],
      ['step', 'Still tied: the lowest initiative. A summon counts as just before its hero.'],
      ['row', map(row(4, [['rattle'], [], ['warrior', 'r'], ['elf']])), 'Each on its own', 'Every monster picks at the start of its turn, as if it had endless move.'],
      ['line', 'Hidden heroes are skipped. Summons can be picked. With no path to anyone, it does nothing.']] },
    { id: 'mmove', title: 'How monsters move', blocks: [
      ['line', 'It moves as few hexes as it can to attack its target. If it cannot get there, it gets as close as possible.'],
      ['line', 'Ranged monsters step away from a neighbour when they can still shoot.'],
      ['line', 'With several targets, it also reaches as many others as it can.'],
      ['line', 'It passes monsters, not heroes or summons. It goes around traps and brine if any other path exists. It never opens doors.'],
      ['note', 'If it cannot hit its target, it attacks nobody. Stuck or disarmed, it does what it still can.']] },
    { id: 'bosses', title: 'Bosses', blocks: [
      ['row', function () { return WD_DK[D.BOSS[Object.keys(D.BOSS)[0]].tile.slice(3)]; }, 'Big foes', 'A boss has its own sheet. HP grows with the number of heroes.'],
      ['line', 'Bosses share a deck. Special 1 and Special 2 are written on their sheet.'],
      ['line', 'They are immune to many conditions, grow stronger with the level and use the monster modifier deck.'],
      ['line', 'Their summons follow the normal rules.']] },
    { id: 'doors', title: 'Doors and rooms', size: WIDE, blocks: [
      ['row', map(row(3, [['warrior'], ['door', 'd'], []])), 'Open a door', 'A hero steps in. The next room and its monsters appear. Your turn goes on.'],
      ['line', 'New monsters always act this round: at their number, or right after this turn if it has passed. A kind with no card draws one now.'],
      ['line', 'An open door is a normal hex. Only heroes open doors.'],
      ['note', 'Walls bound the map.']] },
    { id: 'ground', title: 'Traps and ground', size: WIDE, blocks: [
      ['row', map(row(1, [['boulder']])), 'Obstacle', 'Blocks moving, not sight or range.'],
      ['row', map(row(1, [['buzzsaw', 't']])), 'Trap', 'Damage 2 + level, sometimes a condition. Once, then gone. Push and pull set it off.'],
      ['row', map(row(1, [[null, 'b']])), 'Brine', 'Half trap damage, rounded down, each time you enter.'],
      ['row', map(row(1, [[null, 'u']])), 'Rubble', 'Costs 2 moves.'],
      ['row', map(row(1, [['wall', 'd']])), 'Plate', 'End a walk on it to open a barred door.'],
      ['note', 'Flying ignores these. Jumping ignores them until landing.']] },
    { id: 'chests', title: 'Coins and chests', blocks: [
      ['row', dk('pile'), 'Chest', 'Step on it or loot it. You get its prize at once: some give a random thing.'],
      ['line', 'A chest you took is gone for the whole campaign. You keep it even if you lose. Some adventures need a chest to win.'],
      ['line', 'Coins turn into gold after the adventure, by [[level|level]]. You keep that gold, win or lose.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['step', 'Pick an open adventure on the map.'],
      ['step', 'Take 2 to 4 heroes. Each packs cards to their hand size, and items.'],
      ['step', 'Each keeps 1 of 2 secret goals.'],
      ['step', 'Choose your start hex. Only the first room shows.'],
      ['line', 'Heroes start with full HP and 0 XP. Modifier decks are shuffled. All elements are off.'],
      ['line', 'Monsters depend on the number of heroes: none, normal or elite in each spot.'],
      ['note', 'Story choices and places may change the start.']] },
    { id: 'party', title: 'Number of heroes', blocks: [
      ['line', 'The game takes 2 to 4 heroes. Playing alone, you lead two or more.'],
      ['line', 'The number you start with sets the monsters and boss HP, even if some fall later.'],
      ['line', 'Your first set of cards is level 1 cards, as many as your hand size. Each hero also has three X cards. Swap them for level 1 cards if you like. The hand size never changes.']] },
    { id: 'level', title: 'Adventure level', blocks: [
      ['line', 'Level = average hero level ÷ 2, rounded up. <b>Easier</b> takes 1 off, <b>Harder</b> adds 1. It stays 0 to 7.'],
      ['table', [['Level', '0', '1', '2', '3', '4', '5', '6', '7'], ['Trap', '2', '3', '4', '5', '6', '7', '8', '9'], ['Gold a coin', '2', '2', '3', '3', '4', '4', '5', '6'], ['Win XP', '4', '6', '8', '10', '12', '14', '16', '18']]],
      ['line', 'Monsters have this level too.']] },
    { id: 'after', title: 'Winning and losing', blocks: [
      ['row', dk('courage'), 'You win', 'Bonus XP, gold for coins, rewards, goal checks, and new adventures open.'],
      ['row', dk('token-curse'), 'You lose', 'Keep XP and gold, without bonus or rewards. Try again.'],
      ['line', 'Three stars: win, win with nobody exhausted, win with all secret goals met.'],
      ['line', 'Replaying a won adventure gives no rewards, only better stars. Restart in the Menu starts it over.']] },
    { id: 'road', title: 'The road: 25 adventures', blocks: [
      ['line', 'One adventure opens the next. At two forks you take one way and the other closes.'],
      ['row', dk('door'), 'The first five teach', 'Six cards at first, then more. The shop opens after the second, town events after the third, secret goals with the fourth.'],
      ['row', mon('thrall'), 'Foes arrive', 'Break or open something and more may come. They act this round.'],
      ['row', dk('lantern'), 'Lost at once', 'Some adventures end when one hero drops out. The briefing says so.'],
      ['line', 'Six side adventures open through town events, four of them only with their own hero.']] },
    { id: 'goals', title: 'Secret goals and perks', blocks: [
      ['line', 'Before each adventure every hero keeps 1 of 2 secret goals. Win and meet it: earn 1 <b>check</b>. They start with the fourth adventure.'],
      ['line', 'A lost adventure earns none. The goals go back after each one.'],
      ['line', 'A <b>perk</b> changes your modifier deck, or adds an effect, for good. You get one at each new level and one for every 3 checks.'],
      ['line', 'Checks count up to 18, so 6 perks from goals. Each perk box is taken once.']] },
    { id: 'xp', title: 'XP and levels', blocks: [
      ['line', 'XP comes from card halves you use, some items and adventures, and winning. Kills give none.'],
      ['table', [['Level', '2', '3', '4', '5'], ['XP', '45', '95', '150', '210']]],
      ['table', [['Level', '6', '7', '8', '9'], ['XP', '275', '345', '420', '500']]],
      ['line', 'Level up in town: more HP, one perk, and a new card of your level or lower. Your hand size stays.']] },
    { id: 'items', title: 'Items', blocks: [
      ['row', art('item', 'i01'), 'Slots', 'Head, body, legs, two hands (or one two-hand item), and small items: half your level, rounded up.'],
      ['row', art('item', 'i12'), 'Uses', 'Back after a long rest, once per adventure, or always working.'],
      ['line', 'All are ready again after the adventure. Use one whenever it fits, even outside your turn, unless stunned. Armour is offered when you are hit.']] },
    { id: 'shop', title: 'The shop', blocks: [
      ['row', art('item', 'i20'), 'Stock', 'It grows with the town level. Most things have one or two copies.'],
      ['line', 'You cannot own two of the same item, or give items to another hero.'],
      ['line', 'Sell an item for half its price, rounded down.'],
      ['line', 'Menu, then Monsters &amp; items lists all 36 kinds and their prices.']] },
    { id: 'town', title: 'Town and reputation', blocks: [
      ['line', 'The town levels up with prosperity checks. A higher level opens more shop items, and new heroes may start that high.'],
      ['table', [['Town level', '2', '3', '4', '5', '6', '7', '8', '9'], ['Checks', '4', '9', '15', '22', '30', '39', '50', '64']]],
      ['line', 'Reputation runs from −20 to +20. A good name makes things cheaper.'],
      ['line', 'Buy, sell, level up, donate and enhance in any order.']] },
    { id: 'prices', title: 'Prices and events', blocks: [
      ['table', [['Reputation', 'Price change'], ['−2 to 2', 'none'], ['3 to 6', '1 gold'], ['7 to 10', '2 gold'], ['11 to 14', '3 gold'], ['15 to 18', '4 gold'], ['19 or 20', '5 gold']]],
      ['line', 'Good reputation takes it off the price, bad reputation adds it.'],
      ['line', 'After a won adventure a town event may wait: two choices. They can give gold, XP, items or reputation, or change the next adventure.']] },
    { id: 'quests', title: 'Quests and retiring', blocks: [
      ['row', hero('ratter'), 'Personal quest', 'Each new hero keeps 1 of 2. Finish it and that hero must retire before the next adventure.'],
      ['line', 'Retiring opens a new kind of hero, adds 1 prosperity check and returns their items to the shop.'],
      ['line', 'You start a new hero, who gets one extra perk. A new hero has 15 × (level + 1) gold.']] },
    { id: 'shrine', title: 'Shrine and enhancer', blocks: [
      ['row', art('cond', 'bls'), 'Shrine', 'Give 10 gold: 2 bless cards for your next adventure. Every 10 gifts give 1 prosperity check.'],
      ['row', art('item', 'i21'), 'Enhancer', 'Buy a permanent sticker on a card half, such as +1 move, +1 attack or poison.'],
      ['line', 'A sticker costs more on a higher card (+25 gold a level) and on a card that has one (+75).']] },
    { id: 'heroes', title: 'The heroes', blocks: [
      ['row', hero('warden'), 'Wickwarden', '10 cards. Pulls foes in and pins them. With Thorn Oath your Shield hurts whoever hits you.'],
      ['row', hero('ringer'), 'Bellringer', '10 cards. Throws the Clapper.'],
      ['row', hero('ratter'), 'Ratcatcher', '9 cards. Fights at walls and breaks obstacles.'],
      ['row', hero('lamp'), 'Lamplighter', '11 cards. Lets friends attack, turns foes on each other, curses and stuns.'],
      ['note', 'House heroes, our own: Gravedigger (12 cards) and Veil (8 cards). Ask for them when you pick heroes.']] },
    { id: 'clapper', title: 'The Clapper', blocks: [
      ['row', hero('ringer'), 'Throw it', 'Any ranged attack can throw it: +3, and it sticks in the foe.'],
      ['line', 'Some cards hit its carrier harder. Fetch and Call bring it back.'],
      ['line', 'A dead carrier drops it. Walk over it to pick it up.']] },
    { id: 'words', title: 'Words on the cards', blocks: [
      ['table', [['Word', 'Meaning'], ['Initiative', 'The big number. Lowest acts first.'], ['Shield', 'Less damage from each attack, this round.'], ['Hit back', 'Who attacks from next to it takes damage.'], ['Lost', 'Gone for this adventure.'], ['Played', 'Comes back when you rest.']]],
      ['line', 'Tap a card pile or your first card slot during a game to see a word explained.']] },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'Rules, hero cards, hit points, perks, foes, bosses and items work like those of a well-known boxed dungeon game. Names, words and pictures are ours.'],
      ['line', '<b>Our own:</b> the shape of the maps, all names and the story; the 34 extra adventures with their place rules, prosperity and quests; the Old Well; two house heroes.'],
      ['line', 'Town level, reputation, retiring, quests and card upgrades come from its bigger sister.'],
      ['line', '<b>Missing:</b> the second level 5 card of each hero. We found no public text of it.'],
      ['note', 'Card art icons by Lorc, game-icons.net (CC BY 3.0).']] }
  ];
  GXR.init({ key: 'wickdeep', title: 'Rules', pages: PAGES, drawer: 'rulesd',
    colors: { paper: '#f6eeda', ink: '#1d1619', soft: '#4d3f33', line: '#d3c29c', head: '#29232f', headInk: '#ffd98a', go: '#e8a33c', goInk: '#1d1619', tile: '#29232f' } });
})();
