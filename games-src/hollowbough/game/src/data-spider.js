// The spider rival of the misty wood box: 20 turn cards, 5 levels, 8 moods, 13 long plans, 33 plots. Numbers and effects as printed (content/x10-spider.json), words ours.
// Turn card: s = first season, w = she needs a worker, n = she herself goes, cw = ties clockwise, b = a guest too, with the station box, a[season] = [first choice, second choice], d = what she does when neither works.
// f0 f1 f2 = forest place top left / top right / bottom left; twig resin pebble berry = basic place; enter = meadow card and she sits down; md mx m = meadow card and draw / and discard / alone;
// h = top hand card into her city; draw; x = discard for 1 token; open own basic special = where the worker goes; j3 j4 j5 = Long Road; hv3 = haven and 3 tokens; hv = haven and her level in tokens; xl = discard and her level.
(function (g) {
  var HB = g.HB = g.HB || {};
  var all = function (a, b) { return [[a, b], [a, b], [a, b], [a, b]]; }, late = function (n, l) { return Array(n).fill(null).concat(l); };
  HB.SPIDER = {
    name: 'Dame Gossamer', short: 'Gossamer',
    levels: [
      { name: 'Mild', zero: 0, purple: 0, special: 3, keep: 3 }, { name: 'Sly', zero: 1, purple: 0, special: 4, keep: 4 }, { name: 'Wicked', zero: 1, purple: 1, special: 5, keep: 5 },
      { name: 'Cruel', zero: 1, purple: 2, special: 6, keep: 6 }, { name: 'Dreadful', zero: 2, purple: 3, special: 6, keep: 7 }],
    acts: [
      { key: 'w1', s: 0, n: 1, cw: 0, a: all('enter', 'md'), d: 'xl' },
      { key: 'w2', s: 0, w: 1, cw: 1, a: [['f0', 'resin'], ['twig', 'f1'], ['pebble', 'f1'], ['f2', 'twig']], d: 'hv' },
      { key: 'w3', s: 0, w: 1, cw: 0, a: [['f1', 'berry'], ['f0', 'resin'], ['twig', 'f2'], ['pebble', 'f2']], d: 'hv' },
      { key: 'w4', s: 0, w: 1, cw: 1, a: [['f2', 'pebble'], ['f1', 'berry'], ['f0', 'resin'], ['twig', 'f0']], d: 'hv' },
      { key: 'w5', s: 0, w: 1, cw: 0, a: [['pebble', 'f1'], ['f2', 'twig'], ['f1', 'berry'], ['f0', 'resin']], d: 'hv' },
      { key: 'w6', s: 0, w: 1, cw: 1, a: [['twig', 'f0'], ['pebble', 'f0'], ['f2', 'pebble'], ['f1', 'berry']], d: 'hv' },
      { key: 'w7', s: 0, b: 1, cw: 1, a: all('h', 'draw'), d: '' },
      { key: 'w8', s: 0, n: 1, cw: 1, a: all('enter', 'mx'), d: 'draw' },
      { key: 'w9', s: 0, cw: 0, a: all('m', 'x'), d: 'draw' },
      { key: 'p1', s: 1, w: 1, cw: 1, a: late(1, [['open', 'hv3'], ['basic', 'open'], ['special', 'own']]), d: 'hv' },
      { key: 'p2', s: 1, w: 1, cw: 0, a: late(1, [['own', 'basic'], ['open', 'own'], ['basic', 'open']]), d: 'hv' },
      { key: 'p3', s: 1, b: 1, cw: 1, a: late(1, [['h', 'draw'], ['h', 'draw'], ['h', 'draw']]), d: '' },
      { key: 'p4', s: 1, river: 1, cw: 0, a: late(1, [['frog', 'keep'], ['frog', 'keep'], ['frog', 'keep']]), d: 'lv' },
      { key: 's1', s: 2, n: 1, cw: 0, a: late(2, [['enter', 'mx'], ['enter', 'mx']]), d: 'draw' },
      { key: 's2', s: 2, w: 1, b: 1, cw: 1, a: late(2, [['open', 'hv3'], ['open', 'j3']]), d: 'hv' },
      { key: 's3', s: 2, w: 1, cw: 0, a: late(2, [['own', 'special'], ['special', 'hv3']]), d: 'hv' },
      { key: 's4', s: 2, river: 1, cw: 1, a: late(2, [['frog', 'keep'], ['frog', 'keep']]), d: 'lv' },
      { key: 'a1', s: 3, w: 1, cw: 1, a: late(3, [['j4', 'hv3']]), d: 'hv' },
      { key: 'a2', s: 3, w: 1, cw: 0, a: late(3, [['j5', 'hv3']]), d: 'hv' },
      { key: 'a3', s: 3, cw: 1, a: late(3, [['m', 'x']]), d: 'draw' }],
    moods: [
      { key: 'vain', name: 'Vain', text: 'You cannot take or build the meadow cards around her. When she plays one of them she takes tokens for her level.' },
      { key: 'spiteful', name: 'Spiteful', text: 'Take or build a meadow card beside her: she takes tokens for its points, 1 at least. Each card or good you pay stops 1.' },
      { key: 'contrary', name: 'Contrary', text: 'Take or build a meadow card beside her: a hand card of the same colour must fill the gap. Without one you cannot.' },
      { key: 'greedy', name: 'Greedy', text: 'Take or build a meadow card beside her: give her 1 of your point tokens. Without one you cannot.' },
      { key: 'grabby', name: 'Grabby', text: 'When she prepares she keeps the meadow cards left, right, above and below her. They join her city at the end.' },
      { key: 'careless', name: 'Careless', text: 'When she sits down, all cards around her are cleared. The same when you take or build one of them.' },
      { key: 'restless', name: 'Restless', text: 'Take or build a meadow card beside her: she moves to another card and keeps it. It joins her city at the end.' },
      { key: 'famous', name: 'Famous', text: 'Meadow cards around her cost 1 berry more, free ones too.' }],
    plans: [
      { key: 'teased', name: 'Easily Teased', text: 'When her worker finds its place taken she takes tokens for her level. Stop it: 1 card or good.' },
      { key: 'charm', name: 'Sweet Words', text: 'When she sits down: 2 random hand cards leave you, one is discarded, one is hers. With under 3 cards she draws 2. For 2 tokens or goods you see them and choose.' },
      { key: 'booty', name: 'Moving House', text: 'When she sits down she takes a card of your city worth 1 point or more; you choose. Stop it with 2 cards or goods: she plays a deck card.' },
      { key: 'masks', name: 'Masked Feast', text: 'When she sits down: a web on every open basic event and on 1 special event you choose. Each web costs you 1 card or good to claim it.' },
      { key: 'grab', name: 'Eight Long Arms', text: 'When she sits down she plays 1 random card from your hand. With under 2 cards she plays a deck card. For 2 tokens or goods you choose the card.' },
      { key: 'strings', name: 'Many Threads', text: 'When she sits down she keeps 1 deck card for each card in your hand. You may discard cards first. They join her city at the end.' },
      { key: 'stores', name: 'Counting Your Stores', text: 'When she sits down she keeps 1 deck card for each good you own above 3. You may give up goods first. They join her city at the end.' },
      { key: 'silk', name: 'Silk Cocoon', text: 'After you build a green card a web closes it for the rest of the game. Stop it: 1 card or good.' },
      { key: 'inns', name: 'Webs at the Inns', text: 'Open red cards need no space in her city. When she sits down she plays one from the meadow; you choose. A visit to one pays her her level, and pays you nothing.' },
      { key: 'swarm', name: 'Spiderlings Everywhere', text: 'A web on the haven. When she sits down, one more on an empty single place you choose. Each visit there pays her her level. Not on level Mild.', min: 1 },
      { key: 'double', name: 'Plot upon Plot', text: 'At each Prepare she plays 1 plot that hits once and 1 plot for the season.' },
      { key: 'whim', name: 'Changing Moods', text: 'When she sits down she draws 1 card, clears the rest of the meadow and changes her mood.', mood: 1 },
      { key: 'glory', name: 'Borrowed Glory', text: 'When you build a purple card she takes tokens for its printed points.' }],
    // once: hits when it is turned over, and can be stopped; the others hold until her next Prepare
    plots: [
      { key: 'paper', name: 'Lost Papers', text: 'Each blue card you build pays her her level.' },
      { key: 'rumours', name: 'Ugly Rumours', text: 'No tan cards in the meadow. A tan card from your hand costs 1 card or good more.' },
      { key: 'jam', name: 'Sticky Supper', text: 'Webs on places that give berries or any good. A visit costs you 1 good and pays her 1 token. She stays away.' },
      { key: 'cheat', name: 'Loaded Die', once: 1, text: 'She rolls and takes an event: 1-2 first basic, 3-4 last basic, 5-6 first special, 7-8 last special. None left: tokens for her level. Stop it: 3 cards or goods.' },
      { key: 'lend', name: 'A Small Loan', once: 1, text: 'She takes 3 random cards from your hand. Each good you pay saves 1.' },
      { key: 'tangle', name: 'Tangled Hand', text: '3 random hand cards are stuck: you cannot play or discard them.' },
      { key: 'shutters', name: 'Shutters Down', once: 1, text: 'Your buildings are turned over: they take space and do nothing. Each card or good you pay keeps 1 open.' },
      { key: 'drop', name: 'Threads from the Sky', text: 'You cannot visit the 4 single basic places.' },
      { key: 'jury', name: 'Bribed Jury', text: 'She takes 3 tokens if you are in spring, 2 in summer, 1 in autumn. An event costs you 1 card or good.' },
      { key: 'mirror', name: 'Mirror Mirror', once: 1, text: 'She takes 2 tokens for each card in your hand. You may discard cards first.' },
      { key: 'scuttle', name: 'A Thousand Feet', once: 1, text: 'The meadow is cleared, your tan hand cards are discarded, she takes tokens for her level. Stop it: 3 goods.' },
      { key: 'weary', name: 'Weary Roads', text: 'Each red card you build or visit pays her her level.' },
      { key: 'ambush', name: 'Ambush in the Wood', text: 'Webs on all forest places. A visit pays her 2 tokens. She stays away.' },
      { key: 'snatch1', name: 'Quick Legs', once: 1, die: ['twig', 'twig', 'resin', 'berry', 'berry', 'pebble', 'pebble', 'pebble'], text: 'She rolls, you lose 3 of a good: 1-2 twigs, 3 resin, 4-5 berries, 6-8 pebbles. Stop it: 2 cards.' },
      { key: 'builders', name: 'Busy Spinners', once: 1, text: 'She plays 3 deck cards, even into a full city. Each card you discard stops 1.' },
      { key: 'nests', name: 'Nests on the Doorstep', text: 'Webs on the worker spaces of all cities. A visit costs you 2 cards or goods. She stays away.' },
      { key: 'tripline', name: 'Trip Lines', text: 'Webs on all basic places. A visit pays her 1 token, or costs you 1 card or good.' },
      { key: 'stare', name: 'The Long Stare', once: 1, text: 'Your critters are turned over: they take space and do nothing. Each card or good you pay keeps 1 awake.' },
      { key: 'pockets', name: 'Light Fingers', once: 1, text: 'She takes half your hand, rounded up, at random. For each card you keep she takes 1 token.' },
      { key: 'whisper', name: 'Whispers at Court', text: 'To build or use a blue card costs 1 card or good. Blue cards you draw are discarded and replaced.' },
      { key: 'watch', name: 'Eyes at the Window', text: 'A critter built free by an occupied token costs you 2 hand cards.' },
      { key: 'hostage', name: 'A Guest of Hers', once: 1, text: 'She keeps 1 free worker until you prepare. No free one: tokens for her level and 1 placed worker. Stop it: 2 berries, or 3 cards or goods.' },
      { key: 'lean', name: 'Lean Times', text: 'Each purple card you build pays her her level.' },
      { key: 'snatch2', name: 'Gone in a Blink', once: 1, die: ['twig', 'resin', 'resin', 'berry', 'berry', 'berry', 'pebble', 'pebble'], text: 'She rolls, you lose 3 of a good: 1 twigs, 2-3 resin, 4-6 berries, 7-8 pebbles. Stop it: 2 cards.' },
      { key: 'roots', name: 'Threads in the Roots', text: 'A green card costs 2 cards or goods more, free ones too.' },
      { key: 'canopy', name: 'Threads in the Trees', text: 'Webs on all forest places. A visit costs you 1 card or good.' },
      { key: 'glue', name: 'Pot of Glue', text: 'Webs on places that give resin or any good. A visit costs you 1 good and pays her 1 token. She stays away.' },
      { key: 'snatch3', name: 'Empty Shelves', once: 1, die: ['twig', 'twig', 'twig', 'resin', 'resin', 'resin', 'berry', 'pebble'], text: 'She rolls, you lose 3 of a good: 1-3 twigs, 4-6 resin, 7 berries, 8 pebbles. Stop it: 2 cards.' },
      { key: 'seize', name: 'Under New Rule', once: 1, text: 'She takes a purple card of your city, you choose. None: your card worth the most. Stop it: put a free worker on the card until you prepare.' },
      { key: 'snatch4', name: 'Night Raid', once: 1, die: ['twig', 'twig', 'resin', 'resin', 'berry', 'berry', 'berry', 'pebble'], text: 'She rolls, you lose 3 of a good: 1-2 twigs, 3-4 resin, 5-7 berries, 8 pebbles. Stop it: 2 cards.' },
      { key: 'idle', name: 'Idle Hands', text: 'Each green card you build pays her her level.' },
      { key: 'brew', name: 'Drowsy Brew', once: 1, text: 'She takes 1 of your placed workers and uses it for her next visit. None placed: the next one you place. Stop it: 2 pebbles, or 3 cards or goods.' },
      { key: 'tax', name: 'Thread Tax', text: 'Webs on the 4 single basic places. A visit pays her 1 token. She stays away.' }]
  };
  // a turn card in words, for the boxes page and her panel
  var W = { f0: 'forest place top left', f1: 'forest place top right', f2: 'forest place bottom left', twig: 'the 3 twigs', resin: 'the 2 resin', pebble: 'the pebble', berry: 'the berry and card', enter: 'play a meadow card and sit down there', md: 'play a meadow card, draw 1', mx: 'play a meadow card, discard 1 for 1 token', m: 'play a meadow card', h: 'play a hand card', draw: 'draw 1', x: 'discard 1 for 1 token',
    open: 'visit an open card', own: 'visit a card of her own, 2 tokens', basic: 'claim a basic event', special: 'claim a special event', j3: 'Long Road 3', j4: 'Long Road 4', j5: 'Long Road 5', frog: 'send her frog to a river card', keep: 'play a keepsake for 1 pearl', lv: 'tokens for her level', hv3: 'the haven, 3 tokens', hv: 'the haven, tokens for her level', xl: 'discard 1, tokens for her level' };
  HB.SPIDER.words = function (a) {
    var S = ['Winter', 'Spring', 'Summer', 'Autumn'], l = [], i, t, same = a.a.filter(Boolean).every(function (o) { return o.join() === a.a[3].join(); });
    var one = function (o) { return W[o[0]] + ', or ' + W[o[1]]; };
    if (same) l.push((a.s === 3 ? S[3] : a.s ? S[a.s] + ' to autumn' : 'Every season') + ': ' + one(a.a[3]) + '.'); else for (i = a.s; i < 4; i++) l.push(S[i] + ': ' + one(a.a[i]) + '.');
    if (a.d) l.push('Else: ' + W[a.d] + '.'); t = l.join(' '); return t;
  };
  if (typeof module === 'object' && module.exports) module.exports = HB.SPIDER;
})(typeof globalThis !== 'undefined' ? globalThis : this);
