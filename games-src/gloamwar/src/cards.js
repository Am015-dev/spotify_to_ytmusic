/* Basileia event cards: 4 decks x 24 = 96. The functions (condition, numbers, stays in play, battle half, initiative) are the published ones, one line each in CARDS.md;
   names, sentences and pictures are ours. K(no, deck, type, name, battle key, picture, pre, effects, text, table key)
   type: C character, A army, M muster. pre: key of cardPre; effects: ops run by effects.js; picture: the card picture (cardart.js) this card shows.
   {id} in a text becomes the name of that region, nation or champion, so a renamed map renames the cards. */
var CARDS = [], CARD = {};
// places the cards name that have no fixed id of their own on the map: one table to change when the map changes
var AT = {
  frost: 'coldmoor', moor: 'redheath', hills: 'wetherbarrow', trolls: 'ottercrag', gram: 'bleakmoor', mine: 'hollowdeep', guldur: 'gallowmere', peak: 'cragmaw',
  tomb: 'teaselwick', field: 'lampfield', ithN: 'cairncombe', ithS: 'coppertor', umbar: 'saltfang',
  wold: ['thornholt', 'thistledown', 'wrenhollow'],
  last: ['cairncombe', 'coppertor', 'charglen', 'spire', 'blackgate', 'wraithpass', 'ashfields', 'cinderplain'],
  coast: REGIONS.filter(function (r) { return r.coast; }).map(function (r) { return r.id; }),
  east: ['ironwold', 'redsand', 'saltreach'] };   // regions of the Corsairs on the eastern edge of the board
AT.coastAu = AT.coast.filter(function (r) { return REG[r].nat === 'au'; });
// the battle halves: t name, i initiative, side, text. need: see cbNeed (effects.js); what they do: CBX (effects.js)
var CB = {
  shine: { t: 'The Relic Shines', i: 3, text: 'If the defender stands in the Relic\'s region: +1 to your combat roll and re-roll.' },
  blade: { t: 'Blade of the Old Emperors', i: 6, text: 'With {pell} or {hobb}: one hit of your re-roll kills a minion in the battle instead.' },
  mighty: { t: 'Hammer Blow', i: 4, text: 'With a companion: his leadership rests, one of your misses becomes a hit.' },
  holy: { t: 'Lamp of the Kindled', i: 3, text: 'With {orrin}: +1 to your combat roll.' },
  sword: { t: 'The Heir\'s Sword', i: 4, text: 'With {kestrel}: her leadership rests, one miss becomes a hit; two when she is crowned.' },
  death: { t: 'He Stays Behind', i: 6, text: 'A strategos falls to cancel 1 hit, or a companion falls to cancel hits up to his level.' },
  defy: { t: 'Not One Step Back', i: 0, text: 'With a companion: all your companions\' leadership rests. Cancel the Court\'s battle card.' },
  fate: { t: 'The Struck Shadow', i: 6, text: 'With a leader: 1 re-roll hit also removes a Lamp Wraith; 2 may remove a minion instead.' },
  sudden: { t: 'First Blood', i: 2, text: 'With a leader: first attack with one die per point of leadership.' },
  brave: { t: 'Shoulder to Shoulder', i: 3, text: 'The Court rolls 1 die less for each companion in the battle (at least 1).' },
  roots: { t: 'Wrath of the Wood', i: 3, text: 'Defender in {va} land, {whisperwood} or {corvel}: +2 to your combat roll.' },
  dusk: { t: 'Under the Trees', i: 3, text: 'Defender in {va} land, {whisperwood} or {corvel}: the Court rolls at most 2 dice.' },
  thorn: { t: 'Thorns', i: 5, text: 'Defender in {va} land, {whisperwood} or {corvel}: if you hit at all, 2 hits more.' },
  day: { t: 'Sun in Their Eyes', i: 3, text: 'The Court rolls at most 3 dice.' },
  quarter: { t: 'Press the Rout', i: 5, text: 'If you hit at all, 1 hit more.' },
  ground: { t: 'Uphill Fight', i: 3, text: 'Defender inside an Empire nation: the Court\'s combat roll gets -1. A 6 still hits.' },
  scouts: { t: 'Watch Fires', i: 1, text: 'Before the roll, your army goes to a free region next to it or behind its walls.' },
  wall: { t: 'Locked Shields', i: 6, text: 'If the Court scored 2 or more hits, cancel 1.' },
  panic: { t: 'They Fight Each Other', i: 4, text: 'Every 1 in the Court\'s combat roll hits the Court. Those dice are not re-rolled.' },
  charge: { t: 'Cataphract Wedge', i: 2, text: 'With a cataphract: first attack with your cataphracts only.' },
  valour: { t: 'Cheer the Line', i: 3, text: 'With a cataphract: +1 to your combat roll.' },
  dark: { t: 'The King Reaches Out', i: 3, text: 'If the defender stands in the Relic\'s region: +1 to your combat roll and re-roll.' },
  cruel: { t: 'Cold Hands', i: 3, text: '2 or more wraith leadership: 2 of it rests, +1 to your combat roll.' },
  dread: { t: 'Hearts Fail', i: 3, text: 'Rest any wraith leadership: the Empire rolls 1 die less for each point (at least 1).' },
  terror: { t: 'The Long Cry', i: 4, text: '1 or more wraith leadership: 1 of it rests, +1 to your re-roll.' },
  stench: { t: 'Breath of the Tomb', i: 3, text: 'If your wraith leadership is at least the Empire\'s leadership: the Empire gets no re-roll.' },
  breath: { t: 'Poisoned Wound', i: 6, text: 'With a wraith: if your re-roll hits, a strategos falls, or a companion whose level is not above the hits.' },
  words: { t: 'Your Name Is Known', i: 1, text: 'With a wraith: one companion loses his leadership and gifts this round.' },
  bane: { t: 'The Thing Below', i: 2, text: 'Defender within 2 regions of {mine}: first attack with 3 dice, hits on 4+.' },
  engine: { t: 'Fire Siphons', i: 3, text: 'With {cv} troops against a stronghold: +1 to your combat roll.' },
  strife: { t: 'Knives in the Mud', i: 3, text: 'Both armies: +2 to combat roll and re-roll.' },
  onslaught: { t: 'Spend Them', i: 7, text: 'After the losses, take up to 4 hits yourself. Roll a die for each: 4+ hits the enemy.' },
  relent: { t: 'No Rest', i: 3, text: 'Before the roll, take up to 2 hits yourself: +1 to your combat roll for each.' },
  host: { t: 'Drowned in Numbers', i: 7, text: 'After the losses, if you have at least twice as many units: 1 hit.' },
  beasts: { t: 'War Elephants', i: 3, i2: 5, text: 'With a {sh} cataphract: +1 to your combat roll. If you hit more than the enemy, 1 hit more.' },
  bats: { t: 'Black Cloud', i: 0, text: 'Cancel the Empire\'s battle card. If there is none: +1 to your re-roll.' },
  kill: { t: 'No Prisoners', i: 7, text: 'With a cataphract: after the losses, attack again with your cataphracts only.' },
  despair: { t: 'Nobody Gives Way', i: 3, text: 'Both armies: +1 to combat roll and re-roll.' } };
function cardWords(x) {
  return x.replace(/\{(\w+)\}/g, function (_, k) { var a = AT[k]; k = typeof a === 'string' ? a : k; return CHARS[k] ? CHARS[k].short : NATIONS[k] ? NATIONS[k].n : REG[k] ? REG[k].n : '?' + k; });
}
Object.keys(CB).forEach(function (k) { CB[k].text = cardWords(CB[k].text); });
function K(no, deck, type, n, cb, art, pre, eff, text, tab) {
  var id = deck.toLowerCase() + (no < 10 ? '0' : '') + no, b = CB[cb], c = { id: id, no: no, deck: deck, type: type, n: cardWords(n), pre: pre || '', eff: eff, text: cardWords(text), art: art, cb: { op: cb, t: b.t, i: b.i, text: b.text }, tab: tab || null };
  CARDS.push(c); CARD[id] = c;
}
var ROADTILE = ' It joins the cup on the Furnace Road.', WOOD = 'With {vael} in play and {orrin} the Kindled in {va} land or {whisperwood}: 3 dice, each 4+ hits the Court\'s army in {corvel}. If none is left there, {vael} falls. A companion in {whisperwood}: play one more character card.';
var WOODQ = [{ o: 'wood' }, { o: 'if', who: 'any', at: ['whisperwood'], q: [{ o: 'freecard' }] }];
// ------------------------------------------------ Empire: character deck
K(1, 'DC', 'C', 'Pilgrim Cloaks', 'shine', 'dc03', '', [{ o: 'tile', k: 'dcloak' }], 'Put aside the tile Pilgrim cloaks (0).' + ROADTILE);
K(2, 'DC', 'C', 'The Prayer Rope', 'shine', 'dc04', '', [{ o: 'tile', k: 'drope' }], 'Put aside the tile Prayer rope (0).' + ROADTILE);
K(3, 'DC', 'C', 'The Veiled Reliquary', 'shine', 'dc02', '', [{ o: 'tile', k: 'dlantern' }], 'Put aside the tile Veiled reliquary (heals 2).' + ROADTILE);
K(4, 'DC', 'C', 'Bitter Herbs', 'shine', 'dc05', '', [{ o: 'tile', k: 'dmoss' }], 'Put aside the tile Bitter herbs (heals 1).' + ROADTILE);
K(5, 'DC', 'C', 'Mail under the Robe', 'blade', 'dc12', '', [], 'Stays on the table. Discard it after a watch tile is drawn: another tile is drawn instead, the first goes back in the cup.', 'mail');
K(6, 'DC', 'C', 'Bow and Hammer', 'mighty', 'dc15', 'inF:sylwen,brokk', [], 'Only with {sylwen} or {brokk} beside the Relic. Stays on the table while one of them is. Discard it to make a watch tile 1 weaker.', 'axes');
K(7, 'DC', 'C', '{darian}\'s Trumpet', 'mighty', 'dc14', 'inF:darian', [], 'Only with {darian} beside the Relic. Stays on the table while he is. Discard it to make a watch tile 1 weaker.', 'horn');
K(8, 'DC', 'C', 'The Lamplighter\'s Staff', 'holy', 'dc09', 'inF:orrin', [], 'Only with {orrin} beside the Relic. Stays on the table while he is. Discard it: no watch tile is drawn.', 'staff');
K(9, 'DC', 'C', 'Holy Spring', 'sword', 'dc06', '', [{ o: 'healroll', n: 3, need: 5, who: 'kestrel', need2: 3 }], 'Roll 3 dice. Each 5+ heals 1 corruption; each 3+ if {kestrel} guides the Relic.');
K(10, 'DC', 'C', 'A Path Nobody Knows', 'death', 'dc10', '', [{ o: 'heal', n: 1 }, { o: 'wretchgo' }], 'Heal 1 corruption. If the {wretch} guides, you may also hide the Relic or move it 1 step.');
K(11, 'DC', 'C', 'Where the Road Forks', 'defy', 'dc08', 'comp', [{ o: 'sepx', extra: 1 }, { o: 'heal', n: 1 }], 'Send one companion or a group away from the Relic, 1 region farther than usual. Then heal 1 corruption.');
K(12, 'DC', 'C', 'A Harvest Hymn', 'fate', 'dc11', '', [{ o: 'heal', n: 1, wretch: 2 }], 'Heal 1 corruption; 2 if the {wretch} guides the Relic.');
K(13, 'DC', 'C', 'The Silver Basin of {silverbough}', 'death', 'dc07', 'dieC', [{ o: 'willdie' }, { o: 'heal', n: 1, at: 'silverbough' }], 'Turn one of your unused Envoy dice into Any. If the Relic is in {silverbough}, heal 1 corruption.');
K(14, 'DC', 'C', 'The Heir Looks Back', 'sudden', 'dc13', 'heirArmy', [{ o: 'challenge' }], 'With {kestrel} and an army in {au} or {va} land: draw 3 watch tiles. All three the Watch: she falls. Otherwise the Watch tiles among them leave the game.');
K(15, 'DC', 'C', 'On an Eagle\'s Back', 'defy', 'dc17', 'anyComp', [{ o: 'sepx', lvl: 4, map: 1, siege: 1 }], 'Move one companion or group, on the map or away from the Relic, as if of level 4. They may end in a besieged stronghold.');
K(16, 'DC', 'C', 'Forced March', 'defy', 'dc18', 'anyComp', [{ o: 'sepx', extra: 2, map: 1, siege: 1 }], 'Move one companion or group, on the map or away from the Relic, 2 regions farther. They may end in a besieged stronghold.');
K(17, 'DC', 'C', 'News from Home', 'brave', 'dc16', 'comp', [{ o: 'sepx', extra: 1 }, { o: 'if', who: ['sylwen', 'brokk'], at: ['brightwater', 'hammerdeep', 'oakthrone'], q: [{ o: 'pol', nat: 'df', wake: 1, n: 1 }, { o: 'pol', nat: 'gr', n: 1 }, { o: 'pol', nat: 'hl', wake: 1, n: 1 }] }], 'Send one companion or group away from the Relic, 1 region farther. Then, with {sylwen} or {brokk} in {brightwater}, {hammerdeep} or {oakthrone}: wake {df} and {hl}; they and {gr} step toward war.');
K(18, 'DC', 'C', 'Wings over the Field', 'death', 'dc01', 'eagles', [{ o: 'eagles' }], 'An army with a companion in or next to the region of a Court army with Lamp Wraiths: a die for each Wraith, 5+ removes it. The others fly to one Throne stronghold.');
K(19, 'DC', 'C', 'The Wood Wakes: Old Roots', 'roots', 'dc20', 'wood', WOODQ, WOOD);
K(20, 'DC', 'C', 'The Wood Wakes: Night of Leaves', 'dusk', 'dc21', 'wood', WOODQ, WOOD);
K(21, 'DC', 'C', 'The Wood Wakes: The Long Council', 'thorn', 'dc23', 'wood', WOODQ, WOOD);
K(22, 'DC', 'C', 'The Drowned Legion', 'sudden', 'dc24', 'heirVa', [{ o: 'legion' }, { o: 'legionrec' }], 'With {kestrel} in {va} land: she and her companions go to {tomb}, {field} or {brinemouth}. A Court army there takes a die of hits and must retreat, or is destroyed. Raise up to 3 {au} skutatoi there.');
K(23, 'DC', 'C', 'The Regents\' Keys', 'brave', 'dc19', 'darianAu', [{ o: 'rec', hero: 'darian', nat: 'au', u: ['u'] }, { o: 'draw', d: 'DS', n: 2 }], 'With {darian} in {au} land: raise 1 {au} unit where he stands. Then draw 2 strategy cards.');
K(24, 'DC', 'C', 'Riders without Banners', 'brave', 'dc22', 'heirUp', [{ o: 'upgrade' }, { o: 'draw', d: 'DS', n: 2 }], 'With {kestrel} and an army: 1 of its skutatoi becomes a cataphract of the same nation. Then draw 2 strategy cards.');
// ------------------------------------------------ Empire: strategy deck
K(1, 'DS', 'A', 'Before the Last Gates', 'day', 'ds22', 'lastgates', [], 'Only with {kestrel} crowned or {orrin} the Kindled and an army at the gates of the Night Throne or beyond. Stays while an Empire army is there: dice that move the Relic do not go to the watch box.', 'lastgates');
K(2, 'DS', 'A', 'The Monks\' Vigil', 'quarter', 'ds01', '', [{ o: 'pol', nat: 'gr', n: 1 }], '{gr} step toward war. Stays on the table: the Court cannot enter or attack {silverbough}, {lanternvale} or {sailhaven}. It ends this with any die, 1 army card and 1 character card.', 'vigil');
K(3, 'DS', 'A', 'The Old Man of the Wold', 'ground', 'ds06', '', [{ o: 'pol', nat: 'hl', n: 1 }], '{hl} steps toward war. Stays on the table: the Court cannot enter or attack the three western regions around {thistledown}. It ends this with any die, 1 army card and 1 character card.', 'oldman');
K(4, 'DS', 'M', 'The Book under the Mountain', 'ground', 'ds10', '', [{ o: 'charmove' }, { o: 'if', who: 'any', at: ['hammerdeep', 'westdelve'], q: [{ o: 'atwar', nat: 'df' }] }], 'Move any of your companions on the map. Then, with one in {hammerdeep} or {westdelve}: {df} go to war at once, even asleep.');
K(5, 'DS', 'A', 'Quarrel in the Court', 'scouts', 'ds24', 'mixedG', [{ o: 'hitroll', n: 5, need: 5, at: 'mixed' }], 'A Court army with troops of two nations or more: roll 5 dice, each 5+ hits it.');
K(6, 'DS', 'A', 'Rangers of the Far Bank', 'wall', 'ds19', 'gAt:crossing,ithN,ithS', [{ o: 'hitroll', n: 3, need: 5, at: ['crossing', 'ithN', 'ithS'] }, { o: 'ifarmy', at: 'crossing', q: [{ o: 'rec', at: ['crossing'], nat: 'au', u: ['u', 'l'] }] }], 'A Court army in {crossing}, {ithN} or {ithS}: 3 dice, each 5+ hits it. With an Empire army in {crossing}: raise 1 {au} unit and 1 strategos there.');
K(7, 'DS', 'M', 'The Beacons Are Lit', 'wall', 'ds12', '', [{ o: 'charmove' }, { o: 'if', who: 'any', at: ['thistledown', 'kettlecross'], q: [{ o: 'atwar', nat: 'hl' }] }], 'Move any of your companions on the map. Then, with one in {thistledown} or {kettlecross}: {hl} goes to war at once, even asleep.');
K(8, 'DS', 'M', 'Council of the Themes', 'panic', 'ds11', 'anyPol', [{ o: 'polpick' }], 'Wake one Empire nation. It steps toward war.');
K(9, 'DS', 'M', 'The Red Pennant', 'scouts', 'ds09', 'awake:au', [{ o: 'pol', nat: 'va', n: 1 }, { o: 'rec', at: ['hallowmead'], nat: 'va', u: ['u', 'l'] }], 'When {au} is awake: {va} steps toward war. Raise 1 {va} unit and 1 strategos in {hallowmead}.');
K(10, 'DS', 'A', 'Relief Column', 'quarter', 'ds20', 'relief', [{ o: 'attack', relief: 1 }], 'An army attacks a Court army that besieges a stronghold next to it. For the whole battle the Court rolls 1 die less for each unit behind the walls (at least 1).');
K(11, 'DS', 'A', 'Path of the Charcoal Burners', 'sudden', 'ds15', 'woses', [{ o: 'woses' }], 'With {va} at war and an Empire army in {citadel}: an army in {va} land goes straight to {citadel}, or to a free region next to it when it is besieged.');
K(12, 'DS', 'A', 'Without Sleep', 'panic', 'ds14', 'compArmyMove', [{ o: 'far', steps: 2, comp: 1 }], 'An army with a companion moves up to 2 regions. The way must be free. It picks up nobody on the way.');
K(13, 'DS', 'M', 'The Pharion Dromons', 'charge', 'ds04', 'coast', [{ o: 'rec', coast: 1, nat: 'gr', u: ['u', 'u'] }], 'When the {gr} are at war: raise 2 of their units in one coast region with an Empire army.');
K(14, 'DS', 'M', 'Wardens of the Golden Gate', 'charge', 'ds03', '', [{ o: 'rec', at: ['citadel'], nat: 'au', u: ['u', 'l'] }], 'Raise 1 {au} unit and 1 strategos in {citadel}.');
K(15, 'DS', 'M', 'Archers of {silverbough}', 'day', 'ds07', '', [{ o: 'rec', at: ['silverbough'], nat: 'gr', u: ['u'] }, { o: 'draw', d: 'DS', n: 1 }], 'Raise 1 {gr} unit in {silverbough}. Then draw a strategy card.');
K(16, 'DS', 'M', 'Thrakan Horsemen', 'day', 'ds05', '', [{ o: 'rec', comp: 'va', at: ['hallowmead'], nat: 'va', u: ['u', 'l'] }], 'Raise 1 {va} unit and 1 strategos in {hallowmead}, or in a region of {va} with a companion.');
K(17, 'DS', 'M', 'The Bear of {ferrystone}', 'scouts', 'ds16', '', [{ o: 'rec', at: ['ferrystone'], nat: 'hl', u: ['u', 'l'] }], 'Raise 1 {hl} unit and 1 strategos in {ferrystone}.');
K(18, 'DS', 'M', 'The Lord of {seawatch}', 'wall', 'ds13', '', [{ o: 'rec', at: ['seawatch'], nat: 'au', u: ['u', 'l'] }], 'Raise 1 {au} unit and 1 strategos in {seawatch}.');
K(19, 'DS', 'M', 'Men of {brightwater}', 'wall', 'ds17', '', [{ o: 'rec', at: ['brightwater'], nat: 'hl', u: ['r', 'r'] }, { o: 'draw', d: 'DS', n: 1 }], 'Raise 2 {hl} skutatoi in {brightwater}. Then draw a strategy card.');
K(20, 'DS', 'M', 'Theme Militia', 'ground', 'ds21', '', [{ o: 'rec', at: ['thistledown'], nat: 'hl', u: ['u'] }, { o: 'rec', at: ['westdelve'], nat: 'df', u: ['u'] }, { o: 'draw', d: 'DS', n: 1 }], 'Raise 1 {hl} unit in {thistledown} and 1 {df} unit in {westdelve}. Then draw a strategy card.');
K(21, 'DS', 'M', 'Call of {lanternvale}', 'ground', 'ds08', '', [{ o: 'rec', at: ['lanternvale'], nat: 'gr', u: ['u'] }, { o: 'draw', d: 'DS', n: 1 }], 'Raise 1 {gr} unit in {lanternvale}. Then draw a strategy card.');
K(22, 'DS', 'M', 'Armourers\' Levy', 'valour', 'ds02', '', [{ o: 'rec', at: ['hammerdeep'], nat: 'df', u: ['u', 'l'] }], 'Raise 1 {df} unit and 1 strategos in {hammerdeep}.');
K(23, 'DS', 'M', 'The Marshal\'s Banner', 'valour', 'ds23', 'freeSet:va', [{ o: 'rec', home: 'va', nat: 'va', u: ['u', 'l'] }], 'Raise 1 {va} unit and 1 strategos in a free settlement of {va}.');
K(24, 'DS', 'M', 'Bowmen of {oakthrone}', 'valour', 'ds18', '', [{ o: 'rec', at: ['oakthrone'], nat: 'gr', u: ['u'] }, { o: 'draw', d: 'DS', n: 1 }], 'Raise 1 {gr} unit in {oakthrone}. Then draw a strategy card.');
// ------------------------------------------------ Night Court: character deck
K(1, 'GC', 'C', 'The Black Coil', 'dark', 'gc01', '', [{ o: 'tile', k: 'gcoil' }], 'Put aside the tile Black coil (a die of corruption, stops the step).' + ROADTILE);
K(2, 'GC', 'C', 'The Dark Lamp Calls', 'dark', 'gc02', '', [{ o: 'tile', k: 'gcrown' }], 'Put aside the tile The lamp calls (the Watch, reveals, stops the step).' + ROADTILE);
K(3, 'GC', 'C', 'The Cistern Maw', 'dark', 'gc03', '', [{ o: 'tile', k: 'gmaw' }], 'Put aside the tile Cistern maw (3 corruption, stops the step).' + ROADTILE);
K(4, 'GC', 'C', 'The Court Spies', 'dark', 'gc04', '', [{ o: 'tile', k: 'gwatch' }], 'Put aside the tile Court spies (1 corruption, reveals, stops the step).' + ROADTILE);
K(5, 'GC', 'C', 'Court Hounds', 'cruel', 'gc05', 'relicOut', [{ o: 'hunttile' }], 'The Relic is not at an Empire settlement: draw a watch tile, as after a hit. The Watch and Empire tiles do nothing.');
K(6, 'GC', 'C', 'The Relic\'s Weight', 'cruel', 'gc12', 'relicOut', [{ o: 'hunttile', mode: 'taint' }], 'The Relic is not at an Empire settlement: draw a watch tile. All its damage is corruption. The Watch and Empire tiles do nothing.');
K(7, 'GC', 'C', 'Traitor in the Camp', 'terror', 'gc11', 'relicOut', [{ o: 'hunttile', mode: 'random' }], 'The Relic is not at an Empire settlement: draw a watch tile. If it hurts, a random companion must fall. The Watch and Empire tiles do nothing.');
K(8, 'GC', 'C', 'Whispers of the Lamp', 'dread', 'gc06', 'relicOut', [{ o: 'taintroll', n: 3, need: 4, need2: 6 }], 'The Relic is not at an Empire settlement: roll 3 dice, each 4+ is 1 corruption. If the {wretch} guides, only a 6 counts.');
K(9, 'GC', 'C', 'Eyes in the Crowd', 'stench', 'gc07', 'prog1', [{ o: 'nzmove', only: 1 }, { o: 'ifwraith', q: [{ o: 'reveal' }] }], 'The Relic has moved at least 1 step: move your Lamp Wraiths. If one is in its region, the Relic is revealed.');
K(10, 'GC', 'C', 'Mountain Frost', 'cruel', 'gc10', 'prog1', [{ o: 'frost' }], 'The Relic has moved at least 1 step: put its figure in a region next to it.');
K(11, 'GC', 'C', 'Terror on the Wind', 'breath', 'gc19', 'prog1', [{ o: 'nzmove', only: 1 }, { o: 'ifwraith', q: [{ o: 'strike' }] }], 'The Relic has moved at least 1 step: move your Lamp Wraiths. If one is in its region: discard an Empire character card from the table, or roll for the Watch.');
K(12, 'GC', 'C', 'The Wound that Does Not Close', 'breath', 'gc22', 'revealed', [{ o: 'wound' }], 'The Relic is revealed: 1 corruption, or 2 if it has 3 or less.');
K(13, 'GC', 'C', 'What the Relic Promises', 'terror', 'gc21', 'revealed', [{ o: 'lure' }], 'The Relic is revealed: draw a companion at random. The Empire takes corruption equal to his level, or he falls. If the {wretch} guides: 1 corruption.');
K(14, 'GC', 'C', 'The Embassy Breaks Up', 'dread', 'gc08', 'revealed', [{ o: 'breakup' }], 'The Relic is revealed: draw a watch tile. That many companions leave and stand in its region. The Watch and Empire tiles do nothing. If the {wretch} guides: 1 corruption.');
K(15, 'GC', 'C', 'Sorrow on the Road', 'words', 'gc18', '', [], 'Stays on the table until the Relic is declared in an Empire city or stronghold. When a companion falls to the Watch, the Empire loses a character card, at random from its hand or from the table.', 'sorrow');
K(16, 'GC', 'C', 'Ill Omens', 'terror', 'gc24', '', [], 'Stays on the table until the Relic is declared in an Empire city or stronghold. Discard it before a watch roll: +1 to every die of that roll.', 'crows');
K(17, 'GC', 'C', 'The Thing in {mine}', 'bane', 'gc09', '', [], 'Stays on the table. When the Relic is declared or revealed into, out of or through {mine}, discard it to draw 1 more watch tile. The Watch does nothing. Or discard it in a battle for its battle half.', 'thing');
K(18, 'GC', 'C', 'The Unlit King Wakes', 'words', 'gc16', 'dieG', [{ o: 'eyes', n: 3 }], 'Turn up to 3 of your unused dice into the Watch. They go to the watch box now.');
K(19, 'GC', 'C', 'Songs of the Grave', 'engine', 'gc17', 'songs', [{ o: 'songs' }], 'A Court army with Lamp Wraiths in or next to the region of an Empire army: a die for each Wraith (up to 5), each 5+ hits the Empire army.');
K(20, 'GC', 'C', 'The Ram of the Night Throne', 'dread', 'gc15', 'ram:marshal', [{ o: 'attack', siege: 1, c: 'marshal', rounds: 3 }], 'With the {marshal} at a siege: storm that stronghold for 3 rounds. In the first the Empire plays no battle card unless a companion is there.');
K(21, 'GC', 'C', 'The Seeing Lamp', 'cruel', 'gc14', 'minion:vael', [], 'With {vael} in play, stays on the table: after you play a card with a Decree die, draw a card. The Empire ends this with an Any die, or with any die and one Lamp.', 'seer');
K(22, 'GC', 'C', 'Honeyed Tongue', 'stench', 'gc23', 'tongue', [], 'With {vael} in play, stays on the table while {va} sleeps. Only a companion, the Relic declared in {hallowmead} or {shieldkeep}, or an attack on those two can wake it.', 'tongue');
K(23, 'GC', 'C', 'Black Wings', 'words', 'gc13', 'riders', [{ o: 'nzmove', only: 1 }, { o: 'ride', n: 2 }], 'Move your Lamp Wraiths. Then move 2 armies that have a Lamp Wraith, or attack with one.');
K(24, 'GC', 'C', 'At the Marshal\'s Word', 'stench', 'gc20', 'minion:marshal', [{ o: 'command' }, { o: 'ride', n: 1, c: 'marshal' }], 'With the {marshal} in play: place 2 Lamp Wraiths beside him, or move your Lamp Wraiths. Then move his army or attack with it.');
// ------------------------------------------------ Night Court: strategy deck
K(1, 'GS', 'A', 'The Monks Sail Away', 'strife', 'gs06', 'monkhold', [{ o: 'sail' }], 'When you hold a stronghold of the {gr}: in each of their strongholds not under siege, roll a die for each of their units (up to 5). Each 6 hits that army.');
K(2, 'GS', 'A', 'Undermine the Walls', 'onslaught', 'gs20', 'ram:cv', [{ o: 'attack', siege: 1, nat: 'cv', rounds: 3 }], 'With {vael} in play and {cv} troops at a siege: storm that stronghold for 3 rounds. In the first the Empire plays no battle card unless a companion is there.');
K(3, 'GS', 'A', 'The Regent\'s Madness', 'engine', 'gs17', 'siegeAt:citadel', [{ o: 'killlead', at: 'citadel' }], 'While you besiege {citadel}: 1 strategos there falls. Stays on the table: the Empire plays no battle cards there. It ends this with an Any die, or any die if {orrin} or crowned {kestrel} is there.', 'folly');
K(4, 'GS', 'A', 'No Morning Came', 'relent', 'gs15', 'allWar', [{ o: 'dawnless' }], 'When all your nations are at war: discard every unused Empire die that shows Any.');
K(5, 'GS', 'M', 'Gold in the Right Hands', 'engine', 'gs09', '', [], 'Stays on the table: the Empire cannot use Levy dice for a sleeping nation. Ends when an Empire nation steps toward war through an attack or a companion\'s gift.', 'bribes');
K(6, 'GS', 'M', 'Bringer of Bad News', 'host', 'gs10', 'crow', [{ o: 'crow' }], 'The Relic or a companion is in an Empire nation that is not at war: it goes 1 step back. The Empire then removes 1 unit or strategos of that nation.');
K(7, 'GS', 'A', 'Endless Columns', 'beasts', 'gs19', 'joinG', [{ o: 'far', steps: 3, join: 1 }], 'An army moves up to 3 regions. The way must be free, it picks up nobody, and it must end with another of your armies.');
K(8, 'GS', 'A', 'Night Marches', 'beasts', 'gs13', 'joinG', [{ o: 'far', steps: 2, join: 1 }, { o: 'far', steps: 2, join: 1, second: 1 }], 'Two armies move up to 2 regions each. The way must be free, they pick up nobody, and each must end with another of your armies.');
K(9, 'GS', 'A', 'All Banners Forward', 'bats', 'gs21', 'allWarMove', [{ o: 'move', n: 4 }], 'When all your nations are at war: move up to 4 armies, 1 region each.');
K(10, 'GS', 'A', 'The Corsair Fire-Ships', 'strife', 'gs02', 'fleet', [{ o: 'fleet' }], 'When the {sh} are at war: an army in {umbar} sails to a coast region of the {au}. An Empire army there is attacked. Your army cannot retreat.');
K(11, 'GS', 'M', 'Hill Tribes', 'relent', 'gs01', 'tribes', [{ o: 'tribes' }], 'When the {cv} is at war: raise 2 of its skutatoi in a free region next to {nbrass} or {sbrass}. Up to 4 units from those two towns may join them.');
K(12, 'GS', 'M', 'The Marshal Goes North', 'bats', 'gs18', 'minion:marshal', [{ o: 'gonorth' }, { o: 'rec', at: ['frost'], nat: 'pt', u: ['r', 'r', 'e'] }], 'With the {marshal} in play: he goes to {frost}. Raise 2 Throne skutatoi and 1 cataphract there.');
K(13, 'GS', 'A', 'Gold for Swords', 'kill', 'gs22', 'warArmy:cv', [{ o: 'rec', army: 1, nat: 'cv', u: ['u'] }], 'When the {cv} is at war: raise 1 of its units with any of your armies.');
K(14, 'GS', 'A', 'Giants of the Pits', 'kill', 'gs05', 'warArmy:pt', [{ o: 'rec', army: 1, nat: 'pt', u: ['u'] }], 'When the {pt} is at war: raise 1 of its units with any of your armies.');
K(15, 'GS', 'A', 'The Black Forges', 'kill', 'gs12', 'forge', [{ o: 'forge', n: 2 }], 'When the {pt} is at war: 2 of its skutatoi anywhere become cataphracts.');
K(16, 'GS', 'M', 'The Cult Gathers', 'host', 'gs08', 'minion:vael', [{ o: 'rec', at: ['nbrass'], nat: 'cv', u: ['r', 'r'] }, { o: 'rec', at: ['sbrass'], nat: 'cv', u: ['r', 'r'] }, { o: 'rec', at: ['corvel'], nat: 'cv', u: ['u', 'u'] }], 'With {vael} in play: raise 2 {cv} skutatoi in {nbrass}, 2 in {sbrass} and 2 units in {corvel}.');
K(17, 'GS', 'M', 'The Dune Lords', 'host', 'gs04', '', [{ o: 'rec', home: 'sh', nat: 'sh', u: ['r', 'r'], pairs: 3 }], 'Raise 2 {sh} skutatoi in each of 3 of their settlements.');
K(18, 'GS', 'M', 'News of a Crown', 'relent', 'gs24', 'queen', [{ o: 'rec', at: ['wraithpass'], nat: 'pt', u: ['r', 'r', 'r', 'r', 'r', 'l'] }], 'With {kestrel} crowned: raise 5 Throne skutatoi and 1 Lamp Wraith in {wraithpass}.');
K(19, 'GS', 'M', 'Drums in the Mountains', 'onslaught', 'gs14', '', [{ o: 'rec', at: ['gram', 'mine'], nat: 'pt', u: ['u', 'u', 'l'] }], 'Raise 2 Throne units and 1 Lamp Wraith in {gram} or {mine}.');
K(20, 'GS', 'M', 'The Pits Fill Again', 'onslaught', 'gs11', '', [{ o: 'rec', at: ['guldur'], nat: 'pt', u: ['r', 'r', 'r'] }, { o: 'rec', at: ['peak'], nat: 'pt', u: ['r', 'r', 'r'] }], 'Raise 3 Throne skutatoi in {guldur} and 3 in {peak}.');
K(21, 'GS', 'M', 'The Salt-Flat Riders', 'strife', 'gs03', 'east', [{ o: 'rec', at: 'east', nat: 'sh', u: ['r', 'r', 'r', 'r', 'r'] }], 'When the {sh} are at war: raise 5 of their skutatoi in one free region of theirs on the eastern edge.');
K(22, 'GS', 'M', 'Out of the Fells', 'despair', 'gs16', '', [{ o: 'rec', at: ['frost'], nat: 'pt', u: ['r'] }, { o: 'rec', at: ['moor'], nat: 'pt', u: ['r'] }, { o: 'rec', at: ['hills'], nat: 'pt', u: ['r'] }, { o: 'rec', at: ['trolls'], nat: 'pt', u: ['e'] }], 'Raise 1 Throne skutatos in {frost}, {moor} and {hills}, and 1 cataphract in {trolls}.');
K(23, 'GS', 'M', 'Years of Stores', 'despair', 'gs23', 'allWar', [{ o: 'rec', at: ['cinderplain'], nat: 'sh', u: ['r', 'r', 'r', 'r', 'r'] }, { o: 'rec', at: ['ashfields'], nat: 'pt', u: ['r', 'r', 'r', 'r', 'r'] }], 'When all your nations are at war: place 5 {sh} skutatoi in {cinderplain} and 5 Throne skutatoi in {ashfields}.');
K(24, 'GS', 'M', 'The Throne Calls', 'despair', 'gs07', 'war:pt', [{ o: 'rec', home: 'pt', strong: 1, nat: 'pt', u: ['r', 'r'], pairs: 3 }], 'When the {pt} is at war: raise 2 of its skutatoi in each of 3 Throne strongholds.');
