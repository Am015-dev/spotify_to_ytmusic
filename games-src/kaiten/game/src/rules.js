// ===== The rules book (shell/gx-rules.js). Content follows ../../rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function () {
const C = (k, w) => () => cardNode(k, w || 60), M = f => 'media/' + f + '.webp', chef = n => M('camp-' + n);
const bel = () => HPIC.belt();
const exRound = () => `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;justify-items:center;padding:10px">${['tempura', 'tempura', 'wasabi', 'squid', 'dumpling', 'dumpling', 'dumpling', 'roll3'].map(k => `<div style="width:70px;height:98px">${cardNode(k, 70).outerHTML}</div>`).join('')}</div>`;
const R = (k, b, t) => ['row', C(k), b, t];
const PAGES = [
 { id: 'win', title: 'How you win', blocks: [
  ['line', 'You are a diner at a conveyor-belt sushi bar. Serve yourself plates and score points over three rounds.'],
  ['row', M('icon-star'), 'Highest total wins', 'Add up all three rounds and the Custard.'],
  ['row', M('icon-cup'), 'A tie', 'The diner with more Custard Cups wins. If that is tied too, the win is shared.']] },
 { id: 'turn', title: 'Your turn in steps', blocks: [
  ...KK.STORY.turn.map(t => ['step', t.replace(/^\d\.\s*/, '')]),
  ['note', 'Hands pass to the left, unless you play [[ways|another way]].']] },
 { id: 'grab', title: 'Grabbing a dish', size: [72, 72], blocks: [
  ['row', bel, 'Your belt', 'The plates in your hand. Tap a dish to grab it, or press and hold to read it first.'],
  ['row', M('icon-plate'), 'One tap grabs', 'With this off in the Menu, a tap lifts the dish and Serve confirms it.'],
  ['row', chef('mina'), 'All at once', 'Covered plates mean that diner has chosen. Then the covers lift together.'],
  ['note', 'When the hands are empty the round is scored and a new hand is dealt.']] },
 { id: 'sets', title: 'Sets and buns', size: [60, 84], blocks: [
  R('tempura', 'Crispy Prawn', '5 points for every pair. A lone one scores nothing.'),
  R('sashimi', 'Fish Slice', '10 points for every set of three. One or two score nothing.'),
  R('dumpling', 'Steam Bun', 'The more you stack, the better.'),
  ['table', [['Buns', '1', '2', '3', '4', '5 or more'], ['Points', '1', '3', '6', '10', '15']]]] },
 { id: 'nigiri', title: 'Nigiri and Fire Paste', size: [60, 84], blocks: [
  R('salmon', 'Sunset Nigiri', '2 points. On Fire Paste, 6.'),
  R('squid', 'Moon Nigiri', '3 points. On Fire Paste, 9.'),
  R('egg', 'Sun Nigiri', '1 point. On Fire Paste, 3.'),
  R('wasabi', 'Fire Paste', 'Your next nigiri lands on it and scores triple.'),
  ['note', 'Paste with no nigiri scores nothing. Each paste takes one nigiri, the oldest paste first.']] },
 { id: 'rolls', title: 'The roll race', size: [60, 84], blocks: [
  ['line', 'Seaweed Rolls show 1, 2 or 3 roll icons. Add up the icons on your counter.'],
  R('roll3', 'Most icons', 'Scores 6.'),
  R('roll2', 'Second most', 'Scores 3.'),
  ['heading', 'Ties'],
  ['line', 'Tied for most: they split 6, rounded down, and nobody scores second. Tied for second: they split 3. No icons never scores.'],
  ['note', 'The race starts again each round.']] },
 { id: 'sticks', title: 'Twin Sticks', size: [60, 84], blocks: [
  R('chop', 'Keep them', 'They score nothing. They stay on your counter.'),
  ['step', 'On a later turn, tap the glowing sticks, or press Use Twin Sticks.'],
  ['step', 'Tap two dishes. You serve both this turn.'],
  ['step', 'The sticks go back into that hand and pass on.'],
  ['line', 'The two dishes are put down in the best order for you: Fire Paste first, then the best nigiri.']] },
 { id: 'custard', title: 'Custard', size: [60, 84], blocks: [
  R('pudding', 'Custard Cups', 'They are never cleared away. They are counted after round three.'),
  ['row', M('icon-cup'), 'Most cups', '6 points more.'],
  ['row', M('icon-cup'), 'Fewest cups', '6 points less. With two diners nobody loses points.'],
  ['line', 'Ties split the points, rounded down. If everybody has the same number, nobody scores.']] },
 { id: 'score', title: 'Scoring a round', blocks: [
  ['line', 'When the hands are empty, everything on the counters is counted and cleared, except Custard.'],
  ['table', [['Plate', 'Points'], ['[[sets|Prawns and Fish Slices]]', '5 a pair, 10 a three'], ['[[sets|Steam Buns]]', '1, 3, 6, 10, 15'], ['[[nigiri|Nigiri]]', '2, 3 or 1, triple on paste'], ['[[rolls|Seaweed Rolls]]', '6 and 3 in the race'], ['[[custard|Custard]]', 'at the end of the game']]]] },
 { id: 'example', title: 'One round counted', blocks: [
  ['example', exRound, 'Four diners. Your counter after eight plates. The next best has 2 roll icons.'],
  ['step', 'Two Prawns: <b>5</b>.'],
  ['step', 'Moon Nigiri on Fire Paste: 3 × 3 = <b>9</b>.'],
  ['step', 'Three Steam Buns: <b>6</b>.'],
  ['step', 'Three roll icons are the most: <b>6</b>.'],
  ['line', '5 + 9 + 6 + 6 = <b>26 points</b>.']] },
 { id: 'setup', title: 'Setting up', blocks: [
  ['line', 'Two to five diners. Three rounds. Each diner gets a hand:'],
  ['table', [['Diners', '2', '3', '4', '5'], ['Plates each', '10', '9', '8', '7']]],
  ['row', chef('taro'), 'Who plays', 'Computer chefs, friends passing one device, or friends online.'],
  ['row', M('icon-plate'), '108 plates', 'A new hand comes from the rest of the pile. It is never reshuffled.']] },
 { id: 'plates', title: 'How many of each', blocks: [
  ['table', [['Plate', 'Copies'], ...D.types.map(t => [t.name + (t.icons ? ', ' + t.icons + (t.icons > 1 ? ' icons' : ' icon') : ''), String(t.copies)])]]] },
 { id: 'ways', title: 'Two more ways to play', blocks: [
  ['line', 'Switch these on when you set up. Both are off at first.'],
  ['heading', 'Other way in round 2'],
  ['line', 'Hands pass left in rounds 1 and 3, and right in round 2.'],
  ['heading', 'A third table for two diners'],
  ['line', 'Three hands of 9, one face down. In turn, one diner draws its top card, serves themself one dish and the third table one dish. Then you swap hands.'],
  ['note', 'Not offered online.']] },
 { id: 'bowls', title: 'Extra set: Dipping Bowls', size: [60, 84], on: () => UI.started && G && $('#start').hidden ? !!G.soy : soyWanted(), blocks: [
  ['line', 'A switch at set-up. It changes only this:'],
  R('soy', 'Four bowls join', 'The deck has 112 plates. Draft a bowl like any dish.'),
  ['step', 'At the end of a round, count the different colours on each counter. Every dish has a colour dot; the bowl’s orange counts too.'],
  ['step', 'A bowl scores <b>4</b> if its counter shows the most colours. Tied counters all score, and every bowl scores.'],
  ['table', [['Colour', 'Dishes'], ['Yellow', 'all nigiri, Fire Paste'], ['Red', 'all rolls'], ['Purple', 'Prawn'], ['Green', 'Fish Slice'], ['Blue', 'Bun'], ['Teal', 'Sticks'], ['Pink', 'Custard (this round only)']]]] },
 { id: 'special', title: 'Special cases', blocks: [
  ['heading', 'Sticks and dishes'], ['line', 'The sticks may be one of the two dishes you take with them.'],
  ['heading', 'Third table'], ['line', 'Our reading: it counts in the roll and Custard races like a third diner, never uses Twin Sticks and cannot win. With two diners nobody loses Custard points.'],
  ['heading', 'Tied fewest Custard'], ['line', 'Two tied lose 3 each, three lose 2 each.'],
  ['heading', 'Journey stops'], ['line', 'Some have a house rule. It holds for everybody, and nobody starts ahead.']] },
 { id: 'screen', title: 'On this screen', blocks: [
  ['row', M('icon-plate'), 'Green +N', 'What serving that plate scores you right now. You can switch it off in the Menu.'],
  ['row', bel, 'The second word on a dish', 'What it could become: a pair, a set, or your lead on rolls.'],
  ['row', chef('odile'), 'Seats', 'A glowing seat is still choosing. Tap a chef to see their whole table.'],
  ['row', M('icon-star'), 'Plate groups', 'Tap a group on any counter to see what it is worth.'],
  ['note', 'Again, above your hand, replays your rivals\' last picks.']] },
 { id: 'words', title: 'Words used in the game', blocks: [
  ['row', bel, 'Belt', 'The hand you hold this turn.'],
  ['row', M('icon-plate'), 'Counter', 'The plates you served this round.'],
  ['row', C('wasabi'), 'Fire Paste bonus', 'Extra points for a nigiri served onto waiting paste.'],
  ['row', M('icon-star'), 'Live score', 'What your counter would score if the round ended now.'],
  ['row', chef('pip'), 'Last turn', 'What each diner served, and why their score moved.'],
  ['row', M('icon-star'), 'Score pad', 'Adds up every round and the Custard.']] },
 { id: 'about', title: 'About this version', blocks: [
  ['line', 'Every card, number and rule of the box is in.'],
  ['line', 'Names, pictures, texts and the story are ours.'],
  ['line', 'Simplified: you do not choose the order of your two Twin Sticks dishes.'],
  ['line', 'Your meal is saved after every turn. If you close the page, choose Resume on the title screen.']] }];
GXR.init({ key: 'kaiten-kitchen', title: 'How to play', pages: PAGES, drawer: 'rulesd', onClose: () => schedule(),
  colors: { paper: '#fdf7ea', ink: '#3a1f19', soft: '#5f4238', line: '#dcc6a4', head: '#4a2a22', headInk: '#fbf0da', go: '#b03a26', goInk: '#fff', tile: '#f1dfbd' } });
})();
