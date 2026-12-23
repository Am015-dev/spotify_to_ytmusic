// Writes the 15 stops of the journey "The Night Visitors" into campaign.json (cast, lessons and the box of tools stay in that file's other keys):  node gen-journey.js
// Words of the story: journey-story.json. Plan, people, table of win rates: JOURNEY.md. Set-up: src/scenarios.js; everything in `setup` holds for every zoo.
const fs = require('fs'), F = __dirname + '/campaign.json', C = JSON.parse(fs.readFileSync(F, 'utf8'));
const BASE = ['animals', 'build', 'cards'], ALL = ['sponsors', 'break', 'conservation', 'partners', 'universities', 'finals', 'upgrades'];
const g = (text, tests, lims) => ({ type: 'custom', text, tests: tests.map(([m, v, label]) => Object.assign({ m, op: '>=', v }, label ? { label } : {})), lims, lim: lims[1] });
const WIN = l => g('Win the game.', [['won', 1]], [l, l, l]);
const fast = (n) => ['Finish in ' + n + ' rounds or fewer', 'rounds', '<=', n], more = (t, m, v) => [t, m, '>=', v], by = v => ['Be ' + v + ' or more points ahead', 'margin', '>=', v];
// id, region, title, who sits there, taste, skill or rounds per level (measured: journey-sim.js), set-up for everybody, new features, goal, card [line, new, after], two more stars, animal that moves in, its note
const T = [
 ['s01', 1, 'The Goat with the Suitcase', 'rival', 'crowd', null, { map: 'A', money: 30, slots: ['cards', 'assoc', 'sponsors', 'build', 'animals'], hand: [{ n: 2, maxCost: 8, maxSize: 2 }], cover: 6 }, BASE, g('Two homes with animals and 9 appeal.', [['occ', 2, 'homes with animals'], ['appeal', 9]], [15, 12, 10]),
  ['A goat stands at the gate. Nobody knows who brought it.', 'Animals, Build and Cards, on half a map. Two small animals wait in your hand.', 'The goat has a home. He ate the note.'], [fast(8), more('House 2 different kinds', 'kinds', 2)], 'goat', 'He likes pears. He is afraid of umbrellas. Please.'],
 ['s04', 1, 'Eleven Weeks by Post', 'guide', 'wild', null, { map: 'A', money: 24, slots: ['sponsors', 'assoc', 'animals', 'build', 'cards'] }, null, g('Two animals and 11 appeal.', [['animals', 2], ['appeal', 11]], [22, 18, 14]),
  ['The post has brought a tortoise. It took eleven weeks.', 'The whole map is open. The Cards action is your strongest.', 'The tortoise has walked right round his house.'], [fast(10), more('Finish with 9 or more money', 'money', 9)], 'tortoise', 'Do not hurry him. I tried.'],
 ['s06', 1, 'Good Night at Six', 'quill', 'wild', null, { map: 'A', money: 25, slots: ['cards', 'sponsors', 'build', 'animals', 'assoc'] }, ['assoc'], g('Reputation 5 and animals from 2 continents.', [['rep', 5], ['animals', 2], ['conts', 2, 'continents']], [25, 17, 13]),
  ['Chair Quill thinks that a good name is worth more than a high fence.', 'The Association: send helpers out for a reward.', 'The deer says good night at six. Everybody says it back.'], [fast(12), more('Finish with 14 or more money', 'money', 14)], 'deer', 'He says good night at six. Please say it back.'],
 ['s08', 1, 'Ribbon Day', 'rival', 'crowd', 1, { map: 'A', ff: 66 }, ALL, WIN(60),
  ['Juniper wins the ribbon every year. She has a drawer for them.', 'Boss: all five actions, a short game. Both zoos start with a crowd.', 'The ribbon hangs in the hut. The owl sits on it.'], [by(10), by(25)], 'owl', 'She is awake when nobody is. It helps.'],
 ['s09', 2, 'The Pink Leg', 'fenn', 'crowd', null, { map: 'B', money: 25, slots: ['cards', 'assoc', 'animals', 'build', 'sponsors'], hand: [{ sponsor: true, n: 2, maxLvl: 4 }] }, null, g('A sponsor, 2 animals and 12 appeal.', [['sponsors', 1], ['animals', 2], ['appeal', 12]], [30, 24, 20]),
  ['Mr Fenn has too much money and no animals.', 'Sponsors pay for you. Two wait in your hand.', 'The flamingo has a lake. The other leg is fine.'], [fast(14), more('Finish with 12 or more money', 'money', 12)], 'flamingo', 'She stands on one leg. The other one is fine. I checked.'],
 ['s12', 2, 'He Bites Only Hats', 'marrow', 'wild', null, { map: 'B', money: 28, up: ['assoc'] }, null, g('7 conservation.', [['cons', 7]], [30, 26, 22]),
  ['The marsh is drying up, and something long lies in the reeds.', 'Conservation counts more than tickets. Your Association card is upgraded.', 'Nine frogs are back. The croc has something purple in his teeth.'], [fast(18), more('Finish with 16 or more appeal', 'appeal', 16)], 'croc', 'He bites only hats.'],
 ['s16', 2, 'A Hole in the Hat', 'rival', 'crowd', 1, { map: 'B', ff: 46 }, null, WIN(60),
  ['Juniper says that somebody steals her animals. Her hat has a hole.', 'Boss: a new map, and a longer game.', 'The zebra has forty-four stripes. You counted.'], [by(10), by(25)], 'zebra', 'Count her stripes before bed. She likes it. Forty-four.'],
 ['s19', 3, 'Look Again', 'lark', 'wild', null, { map: 'C', money: 30, hand: [{ n: 3, cat: 'rept', maxCost: 9 }] }, null, g('2 reptiles and 14 appeal.', [['rept', 2], ['appeal', 14]], [36, 28, 21]),
  ['Somebody has left an empty box. It is looking at you.', 'Three reptiles wait in your hand. They like a warm house.', 'The chameleon has moved in. You think.'], [fast(16), more('House 5 or more animals', 'animals', 5)], 'chameleon', 'There is a chameleon in this box. Look again.'],
 ['s24', 3, 'The Lab Race', 'rival', 'wild', 1.5, { map: 'D', ff: 40 }, null, WIN(60),
  ['Juniper holds a pear. She says it is her lunch.', 'Boss: map D. Juniper goes for conservation.', 'The ape opened Juniper\'s bag and gave her a receipt.'], [by(10), by(20)], 'ape', 'He can open locks. Sorry.'],
 ['s27', 3, 'The Quiet Inspection', 'quill', null, null, { np: 1, map: 'A', solo: 'normal' }, null, g('42 appeal, alone.', [['appeal', 42]], [26, 22, 19]),
  ['Chair Quill brings a book and her silence. Every collar says Crestmoor.', 'The published game for one: no rival, a fixed number of rounds.', 'The inspector has not seen the collars. She sees so badly.'], [fast(21), more('House 5 or more animals', 'animals', 5)], 'lion', 'Loud. Does not mean it.'],
 ['s31', 3, 'Name Your Price', 'rival', 'crowd', 2, { map: 'C', ff: 34 }, null, WIN(70),
  ['Juniper wants to buy Wildhaven. She cannot say why.', 'Boss: at Crestmoor, on map C.', 'The giraffe looked over the wall. She told nobody.'], [by(10), by(20)], 'giraffe', 'She sees everything. She has told nobody.'],
 ['s32', 4, 'Footprints', 'ferris', 'crowd', null, { map: 'A', money: 15, blocked: 8 }, null, g('5 animals.', [['animals', 5]], [35, 31, 26]),
  ['The pipes are frozen, and Ferris leans on a snowman.', '15 money, and ice on 8 spaces, for everybody.', 'Now you know who walks here at night.'], [fast(24), more('Cover 30 or more spaces', 'cells', 30)], 'penguin', 'He wants his fish warm and a story after it.'],
 ['s38', 4, 'The Blizzard Cup', 'rival', 'crowd', 1.5, { np: 3, map: 'D', ff: 34, extra: ['ferris', 'wild'] }, null, WIN(70),
  ['Juniper and Ferris play against you. Ferris plays in her sleep.', 'Boss: three players.', 'The bear has moved in. He hugs too hard.'], [by(5), by(15)], 'bear', 'He hugs too hard. Hug back.'],
 ['s39', 5, 'Eleven Lamps', 'sorrel', 'crowd', null, { map: 'A', money: 30 }, null, g('Cover 36 spaces of your map.', [['cells', 36]], [37, 31, 29]),
  ['Somebody is still at Crestmoor. She is big, and afraid of the dark.', 'Fill your map. Every building counts, not only pens.', 'One can see the lamps from the river. And from Crestmoor.'], [fast(27), more('Finish with 40 or more appeal', 'appeal', 40)], 'tiger', 'He only swims. Do not tell him that he is a tiger.'],
 ['s45', 5, 'Beat Me, Please', 'rival', 'crowd', 2.5, { map: 'A', ff: 24 }, null, WIN(80),
  ['The last game against Juniper. She wants you to win it.', 'Boss: nothing new. Everything she knows.', 'Button the elephant has come by day. Wildhaven has two wardens.'], [by(10), by(20)], 'elephant', 'She likes tea. She sneezes. She is louder than she means. Please look after her.']
];
const SKILL = { s08: [.1, .35, .9], s16: [.3, .65, 1.2], s24: [.35, .75, 1.3], s31: [.35, .75, 1.4], s38: [.35, .75, 1.4], s45: [.6, 1.05, 1.8] };
const PERS = { rival: 'Loud. Does not mean it.', guide: 'Drinks tea and says: Hm.', quill: 'Sees everything, says little.', fenn: 'Has too much money.', marrow: 'Greets every frog.', lark: 'Adores reptiles.', ferris: 'Not tired at all.', sorrel: 'Moves big things over water.' };
const old = JSON.parse(fs.readFileSync(F, 'utf8')).chapters.concat(C.retired || []), titles = {}; old.forEach(c => { const u = (c.unlock || []).filter(x => x.type === 'title')[0]; if (u) titles[c.id] = u; });
const star = ([text, m, op, v]) => ({ text, want: text, how: text, test: { m, op, v } });
const chapters = T.map(([id, act, title, who, taste, , setup, feat, goal, card, st, herd, note]) => {
  const c = { id, act, title, boss: !!SKILL[id], feat, opponent: { name: C.cast[who].name, cast: who, aiLevel: 'normal', personality: PERS[who], taste, skill: SKILL[id] || [.3, 1, 2] }, setup, goal, hints: act === 1, herd, note,
    stars: [star([goal.text.replace(/\.$/, ''), 'won', '>=', 0]), star(st[0]), star(st[1])], stop: { line: card[0], new: card[1], after: card[2] },
    easier: { text: 'The rival plays gently and you get 4 more rounds.', maxStars: 2 }, unlock: titles[id] ? [titles[id]] : [] };
  if (setup.extra) { c.opponent2 = { name: C.cast[setup.extra[0]].name, cast: setup.extra[0], taste: setup.extra[1] }; delete setup.extra; }
  c.setup.n = setup.np || 2; if (c.boss) Object.assign(c.opponent, { taunt: 'Again. Properly.', praise: 'Good. I mean: how terrible.' }); return c;
});
const keep = new Set(chapters.map(c => c.id)), acts = ['The Gate', 'The Town', 'Over the River', 'The Long Winter', 'The Park'];
const out = { game: C.game, title: 'The Night Visitors', version: 2, journey: true, cast: C.cast, acts: acts.map((t, i) => ({ act: i + 1, title: t, blurb: '' })), twists: [],
  feats: C.feats.map(f => Object.assign({}, f, { at: chapters.find(c => (c.feat || []).includes(f.id)).id })),
  perks: [
    { id: 'poster', name: 'The big poster', text: '4 more appeal at the start, 8 less money.', cost: 4, set: { appeal: 4, money: -8 } }, { id: 'case', name: 'The goat\'s suitcase', text: 'Keep 5 of your 8 cards, 6 less money.', cost: 4, set: { keep: 1, money: -6 } },
    { id: 'tin', name: 'Ada\'s tea tin', text: '10 more money, but keep only 3 cards.', cost: 5, set: { money: 10, keep: -1 } }, { id: 'saw', name: 'The sharp saw', text: 'Build starts upgraded, 10 less money.', cost: 6, set: { up: 'build', money: -10 } },
    { id: 'broom', name: 'Ferris\'s broom', text: 'One more helper, 10 less money.', cost: 6, set: { helpers: 1, money: -10 } }],
  retired: (C.retired || []).concat(C.chapters.filter(c => !c.lesson && !keep.has(c.id)).map(c => ({ id: c.id, unlock: (c.unlock || []).filter(u => u.type === 'title') }))),
  chapters: C.chapters.filter(c => c.lesson).concat(chapters) };
fs.writeFileSync(F, JSON.stringify(out, null, 1) + '\n'); console.log(chapters.length + ' stops, ' + out.retired.length + ' retired');
