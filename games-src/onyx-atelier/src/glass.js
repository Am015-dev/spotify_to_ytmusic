// The Glassworks (first expansion with rules, a switch on the title, on by default): 4 glass tokens, 17 workshop cards, 8 patrons. Rules in engine.js. (FLAG: oa_extras)
var OG = {
  GLASS: 4,
  // k = what it does, a = its colour, c = cost (v glass, o gold), when = when it works, t = in words. Each works once a turn.
  SHOP: [
    { id: 0, k: 'dye', a: 'g', c: { v: 1, g: 2 }, n: 'Emerald dye' }, { id: 1, k: 'dye', a: 'r', c: { v: 1, r: 2 }, n: 'Ruby dye' }, { id: 2, k: 'dye', a: 'u', c: { v: 1, u: 2 }, n: 'Sapphire dye' },
    { id: 3, k: 'dye', a: 'w', c: { v: 1, w: 2 }, n: 'Diamond dye' }, { id: 4, k: 'dye', a: 'k', c: { v: 1, k: 2 }, n: 'Onyx dye' },
    { id: 5, k: 'mix', c: { v: 1, u: 1, k: 1 }, n: 'Mixed dye' }, { id: 6, k: 'deep', c: { v: 2, p: 1 }, n: 'Deep dye' }, { id: 7, k: 'milk', c: { v: 1, p: 1 }, n: 'Milk glass' },
    { id: 8, k: 'court', c: { v: 3, o: 1 }, n: 'Court mirror' }, { id: 9, k: 'night', c: { v: 2, r: 1, k: 1 }, n: 'Night lamp' }, { id: 10, k: 'hook', c: { v: 2, p: 1 }, n: 'Glass hook' },
    { id: 11, k: 'crate', c: { v: 2, w: 1, p: 1 }, n: 'Straw crate' }, { id: 12, k: 'seal', c: { v: 2, u: 1, g: 1 }, n: 'Double seal' }, { id: 13, k: 'tiara', c: { v: 2, o: 1 }, n: 'Glass crown' },
    { id: 14, k: 'case', c: { v: 1, g: 1, p: 1 }, n: 'Show case' }, { id: 15, k: 'lens', c: { v: 1, w: 1, r: 1 }, n: 'Big lens' }, { id: 16, k: 'spy', c: { v: 2 }, n: 'Spyglass' }
  ],
  WHAT: {
    dye: ['When you buy', 'Spend up to 2 glass. Each takes 2 {a} off the cost.'], mix: ['When you buy', 'Spend up to 2 glass. Each takes 1 gem of any colour off the cost.'],
    deep: ['When you buy', 'Spend 2 glass. They take 3 gems of one colour off the cost.'], milk: ['When you buy', 'Spend 1 glass. It takes 1 pearl off the cost.'],
    court: ['End of your turn', 'Spend 1 glass, and 1 more for each patron you have. Take a patron.'], night: ['End of your turn', 'Spend 1 glass and 1 Favour. Take another turn.'],
    hook: ['End of your turn', 'Spend 1 glass and 1 Favour. Take 1 token from your rival, never gold.'], crate: ['Always', 'Your glass does not count for the 10 tokens.'],
    seal: ['With a Favour', 'Your first Favour each turn takes 2 tokens.'], tiara: ['At once', 'Gives you 2 crowns.'], 'case': ['When you keep', 'Keep up to 5 jewels. One gold keeps up to 2 at a time.'],
    lens: ['With Polish', 'Polish takes 2 gems of its colour, or any 1 token but gold.'], spy: ['End of your turn', 'Spend 2 glass. Look at the top 3 jewels of a deck and keep 1. No gold.']
  },
  ROYALS: [
    { id: 4, pts: 2, ab: 'keep', n: 'The Collector', t: 'Keep a jewel, no gold needed' }, { id: 5, pts: 1, ab: 'gold', n: 'The Miser', t: 'Take 1 gold from the board' },
    { id: 6, pts: 1, ab: 'col9', n: 'The Painter', t: 'You win with 9 points in one colour' }, { id: 7, pts: 1, ab: 'cr9', n: 'The Regent', t: 'You win with 9 crowns' },
    { id: 8, pts: 1, ab: 'gift', n: 'The Glazier', t: 'Take a workshop card for free' }, { id: 9, pts: 1, ab: 'four', n: 'The Merchant', t: 'Take up to 4 tokens of one kind, never gold' },
    { id: 10, pts: 1, ab: 'bag', n: 'The Conjurer', t: 'Draw up to 2 tokens from the bag' }, { id: 11, pts: 0, ab: 'three', n: 'The Explorer', t: 'Take any 3 tokens, never gold' }
  ]
};
if (typeof module !== 'undefined') module.exports = OG;
