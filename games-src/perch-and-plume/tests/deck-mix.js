// The deck against the published one, counted (public card table and rulebook appendix, 22 Dec 2026): kinds of power, colours, habitats, nests,
// egg limits, points, food, wing classes, bonus cards and goals.   node tests/deck-mix.js [--md]
const PP = require('../src/engine.js'), { DATA: D, power } = PP;
const DECK = D.birds.filter(b => !b.ln), LEARN = D.birds.filter(b => b.ln);   // the 170 birds of the box, and the 10 learner birds of newer printings
const count = f => DECK.reduce((o, b) => { [].concat(f(b)).forEach(k => { o[k] = (o[k] || 0) + 1; }); return o; }, {});
const POWERS = { none: 6,
  allDraw: 4, 'allFood:fish': 1, 'allFood:berry': 1, 'allFood:grub': 2, 'allFood:seed': 1, 'layAll:bowl': 1, 'layAll:cavity': 1, 'layAll:ground': 1, 'cacheS:seed': 5, 'cacheF:seed': 6,
  'eggFood:1': 3, 'eggFood:2': 2, trade: 2, 'payTuck:fish': 2, 'payTuck:seed': 3, draw1: 1, 'sift:1': 3, 'sift:2': 4, share: 2, 'gainS:berry': 1, 'gainS:grub': 2, 'gainS:seed': 1,
  'gainF:grub': 1, 'gainF:grub:berry': 2, 'gainF:seed:berry': 1, roam: 8, layAny: 4, laySelf: 3, 'hunt:50': 1, 'hunt:75': 6, 'hunt:100': 3, 'huntDie:fish': 6, 'huntDie:rodent': 6,
  'fewest:F:die': 1, 'fewest:W:card': 2, echo: 2, 'echo:hunt': 1, swap: 1, tuckDraw: 9, tuckEgg: 6, 'tuckFood:berry': 1, 'tuckFood:seed': 2, 'tuckFood:grub:seed': 1,
  'pPlay:F:grub': 1, 'pPlay:W:fish': 1, 'pTuck:G': 1, 'pCache:rodent': 1, 'pEgg:bowl': 3, 'pEgg:cavity': 1, 'pEgg:ground': 1, pHunt: 3,
  'wDraw:2': 2, wBonus: 15, wFan: 1, 'wFood:fish:3': 1, 'wFood:seed:3': 1, 'wFeeder:fish': 1, 'wFeeder:grub': 1, 'wLayNest:bowl': 1, 'wLayNest:cavity': 1, 'wLayNest:ground': 1, 'wLayNest:platform': 1,
  'wPlay:*': 1, 'wPlay:F': 4, 'wPlay:G': 3, 'wPlay:W': 2 };
const T = [
  ['power', POWERS, b => b.pw ? [b.pw].concat(b.x).join(':') : 'none'],
  ['colour', { brown: 116, white: 36, pink: 12, none: 6 }, b => power(b.id).col || 'none'],
  ['habitats', { F: 40, G: 31, W: 45, FG: 14, FW: 2, GW: 11, FGW: 27 }, b => b.h],
  ['nest', { bowl: 38, cavity: 38, ground: 38, platform: 38, star: 16, none: 2 }, b => b.nest],
  ['egg limit', { 0: 2, 1: 12, 2: 64, 3: 44, 4: 31, 5: 13, 6: 4 }, b => b.e],
  ['points', { 0: 6, 1: 12, 2: 20, 3: 33, 4: 33, 5: 34, 6: 12, 7: 7, 8: 8, 9: 5 }, b => b.p],
  ['food pieces', { 0: 3, 1: 50, 2: 67, 3: 50 }, b => b.c.length],
  ['food printed', { grub: 106, seed: 75, berry: 37, fish: 30, '*': 28, rodent: 25 }, b => [...new Set(b.c.join('|').split('|').filter(Boolean))]],
  ['wings cm', { 'to 30': 60, 'over 65': 57, 'under 50': 97, 'under 75': 119, 'under 100': 133 }, b => [b.ws <= 30 && 'to 30', b.ws > 65 && 'over 65', b.ws < 50 && 'under 50', b.ws < 75 && 'under 75', b.ws < 100 && 'under 100'].filter(Boolean)]
];
let bad = 0;
T.forEach(([name, want, f]) => {
  const got = count(f), keys = [...new Set(Object.keys(want).concat(Object.keys(got)))].filter(k => (want[k] || 0) !== (got[k] || 0));
  if (process.argv.includes('--md')) Object.keys(want).forEach(k => console.log(`| ${name} ${k} | ${want[k]} | ${got[k] || 0} |`));
  if (keys.length) { bad++; console.log('DIFFERENT ' + name + ': ' + keys.map(k => `${k} published ${want[k] || 0} ours ${got[k] || 0}`).join(', ')); }
});
const BON = { 'small-wings': '4:3 6:6', 'big-wings': '4:3 6:6', 'bowl-keeper': '4:4 6:7', 'hollow-keeper': '4:4 6:7', 'ground-keeper': '4:4 6:7', 'ledge-keeper': '4:4 6:7', angler: '2:3 4:8', 'seed-saver': '5:3 8:7', mouser: '2', 'berry-picker': '2:3 4:7',
  'grub-digger': '2', woodland: '3:4 5:8', prairie: '2:3 4:8', marsh: '3:3 5:7', bargain: '5:3 7:6', brood: '1', nursery: '7:3 9:6', 'hunt-watch': '2', 'flock-friend': '2', 'even-rows': '2', sketchbook: '5:4 8:7', 'anything-goes': '2',
  paintbox: '4:3 6:6', herbarium: '2:3 4:7', 'sky-diary': '2', 'map-maker': '2:3 4:7' };
D.bonus.forEach(b => { const s = typeof b.sc === 'string' ? b.sc : b.sc.map(t => t.join(':')).join(' '); if (BON[b.id] !== s) { bad++; console.log('DIFFERENT bonus ' + b.id + ': published ' + BON[b.id] + ' ours ' + s); } });
if (D.birds.length !== 180 || D.bonus.length !== 26 || D.goals.length !== 16 || D.tiles.length !== 8) { bad++; console.log('DIFFERENT totals'); }
const WORDS = { paintbox: [58, 63], herbarium: [40, 45], 'sky-diary': [19, 20], 'map-maker': [37, 38] };   // birds the name cards find: in the 170, in all 180
Object.keys(WORDS).forEach(k => { const g = [DECK, D.birds].map(l => l.filter(b => PP.bonusHit(k, b, null)).length); if (g.join() !== WORDS[k].join()) { bad++; console.log('DIFFERENT name card ' + k + ': published ' + WORDS[k] + ' ours ' + g); } });
if (LEARN.length !== 10) { bad++; console.log('DIFFERENT learner birds ' + LEARN.length); }
console.log((bad ? 'FAIL' : 'PASS') + ' deck-mix: ' + D.birds.length + ' birds, ' + Object.keys(POWERS).length + ' printed powers in ' + new Set(DECK.map(b => b.pw).filter(Boolean)).size + ' kinds, ' + D.bonus.length + ' bonus cards, ' + D.goals.length + ' goals, differences ' + bad);
process.exit(bad ? 1 : 0);
