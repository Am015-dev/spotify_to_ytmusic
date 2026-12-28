// One test per rule and per card: the state before, play, the state after. Numbers are typed here by hand from the pictures. node rules-test.js
const E = require('./engine.js'), A = require('./ai.js'), I = E.inner, K = E.K, CARDS = E.CD.cards, J = JSON.stringify; let ok = 0, bad = 0; const done = new Set();
const t = (n, f) => { try { f(); ok++; } catch (e) { bad++; console.log('FAILED', n, '|', e.message); } }, is = (a, b, w = '') => { if (J(a) !== J(b)) throw new Error(`${w} got ${J(a)}, wanted ${J(b)}`); };
const card = (id, n, f) => { if (!K[id]) throw new Error('no card ' + id); done.add(id); t(id + ': ' + n, f); };
// a table with set seats. seat: {b: ['stove:2' = Tin Stove with 2 crates], hand, under, first, people, coins, meals, fav}
function table(...seats) {
  const G = E.newGame({ seats: seats.length, seed: 5, rules: ['mugs', 'interest'] }), mk = L => (L || []).map(id => I.make(G, id)); Object.assign(G, { deck: [], disc: [], up: {}, mishap: 0, shuffles: 0, doors: false, nobuild: false }); for (const id in G.ideas) G.ideas[id] = 2; G.card = I.make(G, 'mugs');
  seats.forEach((o, s) => { const p = G.p[s]; Object.assign(p, { people: 20, coins: 0, meals: 0, ...o, hand: mk(o.hand), under: mk(o.under), first: mk(o.first), q: [], ask: null, b: (o.b || []).map(x => { const [id, n] = x.split(':'); return { c: I.make(G, id), cr: +n || 0 }; }) }); }); G.ev = []; return G;
}
const say = (G, s, w) => { // answer in words: 'dig', 'build stove', 'crate stove', 'move stove>echo', 'pick 1', 'meals 3', 'no', 'yes'
  const [a, b] = w.split(' '), L = E.legal(G, s), [from, to] = (b || '').split('>'), x = L.find(x => (x.a === 'act' ? x.act === a && !b : x.a === a) && (!b || x.i === +b || x.n === +b || G.k[x.c] === from && (!to || G.k[x.to] === to)));
  if (!x) throw new Error(`no answer "${w}" in ${J(L.map(x => ({ ...x, c: G.k[x.c] })))}`); I.answer(G, s, x);
};
const quiet = G => { const a = E.asked(G); if (a.length) throw new Error('still asks ' + J(a.map(s => G.p[s].ask))); };
const flip = (G, id, ...w) => { G.deck.push(I.make(G, id)); I.flip(G); for (const x of w) Array.isArray(x) ? say(G, x[0], x[1]) : say(G, 0, x); quiet(G); I.close(G); return G; };
const steps = (G, L, ...w) => { I.push(G.p[0], L, 'test'); I.run(G, 0); for (const x of w) say(G, 0, x); quiet(G); return G; };
const st = (G, s = 0) => { const p = G.p[s]; return [p.people, p.coins, p.meals, p.hand.length, p.b.map(b => G.k[b.c] + (b.cr ? ':' + b.cr : '')).join(' ')]; };
const added = G => G.ev.filter(e => e.e === 'add').map(e => e.id), next = G => G.deck.map(c => G.k[c]), num = (G, ...v) => is(st(G).slice(0, v.length), v);
const act = (o, a, ...w) => flip(table(o, {}), 'shift', a, ...w, [1, 'dig']), build = (o, id, ...w) => steps(table({ coins: 40, ...o, hand: [id, ...(o.hand || [])] }), [['build', { min: K[id].cost, max: K[id].cost }]], ...w);
const lost = (o, id, ...w) => steps(table({ ...o, b: [id, ...(o.b || [])] }), [['razeor', 3]], 'raze ' + id.split(':')[0], ...w);

// ---- what is in the box ----
const B = 'swapshop 4 8|viewinn 6 10|cradles 6 5|spareparts 7 5|turnips 5 6|bigear 5 10|compost 7 10|thinkshed 3 8|soup 8 3|sandpit 3 5|sunroof 6 9|arrivals 3 7|drawer 3 5|stargazer 7 4|deepshaft 7 2|postoffice 4 8|crawlways 1 4|hummer 6 6|cratehall 4 8|tinquarry 7 7|hamsters 2 6|panicroom 9 14|dock 4 5|hole 10 9|flasks 6 4|copybooth 5 4|towerblock 12 16|huts 10 12|seconddome 15 20|fluff 2 6|banner 0 0|rustworks 4 3|batteries 3 6|sparkwheel 5 5|rockclub 4 7|glassgardens 4 8|shredder 6 5|gaswell 5 8|windowbox 0 4|cabbages 2 5|stove 1 5|echo 4 3|brickoven 10 7|garagelab 1 3|belt 2 4';
t('cost and people of the 45 buildings, two copies each', () => is(CARDS.filter(c => c.kind === 'building').map(c => [c.id, c.cost, c.people].join(' ')).join('|'), B));
t('number of cards of each kind', () => { const q = {}; for (const c of CARDS) q[c.kind] = (q[c.kind] || 0) + c.n; is(q, { building: 90, rule: 25, helper: 20, mishap: 13, idea: 20, favour: 25, start: 7 }); });
t('copies', () => { for (const c of CARDS) is(c.n, { building: 2, rule: 1, helper: 1, mishap: 1, idea: 2, favour: 5, start: { shift: 4, uhoh: 2, nobody: 1 }[c.id] }[c.kind], c.id); });
t('order of the mishaps', () => is(E.MISHAPS, ['dinner', 'forms', 'newhelper', 'hiss1', 'queue', 'oops1', 'oops2', 'oops3', 'hiss2', 'button', 'wobble', 'lightsout', 'readme']));
t('people lost to each helper', () => is(CARDS.filter(c => c.kind === 'helper').map(c => c.id + c.lose).join(' '), 'doorbot5 valet4 tidybot6 buddy7 foreman5 postie5 borer5 auditor5 beaver7 blender4 sergeant7 pickaxe6 handyman4 librarian5 nurse5 snatcher4 bouncer0 thinker8 piler0 forklift7'));
t('twelve house rules are for a first game', () => is(CARDS.filter(c => c.simple).length, 12));
t('marks for playing alone', () => is(['good', 'bad'].map(m => CARDS.filter(c => c.sym === m).map(c => c.id)), [['bigear', 'tinquarry', 'panicroom'], ['swapshop', 'viewinn', 'compost', 'cratehall', 'stove']]));
t('names are our own and unique', () => is(new Set(CARDS.map(c => c.name)).size, CARDS.length - 3)); // Hiss twice, Oops three times

// ---- set-up and the Agenda ----
for (const n of [1, 2, 3, 4, 5]) t('set-up for ' + n, () => { const G = E.newGame({ seats: n, seed: n }), all = [...G.deck, ...G.disc].map(c => G.k[c]).filter(id => ['shift', 'uhoh', 'nobody'].includes(id) || K[id].kind === 'rule'); is(all.length, n === 1 ? 9 : 8); is([G.p.length, G.plans.length + G.bin.length + G.p.reduce((m, p) => m + p.hand.length + p.b.length, 0)], [n, 90]); is(G.p[0].fav.length, 5); });
t('start goods', () => is(E.CD.setup, { people: 30, plans: 4, coins: 4, meals: 4, rules: 2, shift: 4, uhoh: 2 }));
t('first game: simple house rules', () => { for (let i = 0; i < 20; i++) is(E.newGame({ seats: 2, seed: i, rules: 'simple' }).start.every(id => K[id].simple), true); });
t('a new round of the Agenda: everything comes again, the action marks go', () => { const G = table({ acts: ['dig'] }, {}); G.disc = ['belts', 'belts'].map(id => I.make(G, id)); G.doors = true; I.flip(G); is([G.shuffles, G.p[0].acts, G.doors, G.deck.length, G.disc.length], [1, [], false, 1, 1]); });
t('a card added to an empty Agenda comes next, without a reshuffle', () => { const G = flip(table({}, {}), 'uhoh'); is([next(G), G.shuffles], [['dinner'], 0]); });
t('several cards added at once lie on top in any order', () => { const s = new Set(); for (let i = 1; i < 30; i++) { const G = table({ coins: 9, hand: ['rustworks'] }, { coins: 9, hand: ['stove'] }); G.rng = i * 999; flip(G, 'shift', 'build', 'favour f-people', [1, 'build']); s.add(next(G).join()); } is(s.size, 2); });
t('people lost: from the board first', () => num(steps(table({ people: 9, b: ['belt'] }), [['lose', 9]]), 0, 0, 0, 0, 'belt'));
t('people lost: too few on the board, a building goes and its people move out', () => num(steps(table({ people: 3, b: ['belt', 'sandpit'] }), [['lose', 5]], 'raze sandpit'), 3, 4, 0, 0, 'belt'));
t('people lost: building after building until it is enough', () => num(steps(table({ people: 0, b: ['belt', 'cabbages'], hand: [] }), [['lose', 8]], 'raze belt'), 1, 0, 0, 0, ''));
t('no people on the board alone does no harm', () => is(steps(table({ people: 4, b: ['belt'] }), [['lose', 4]]).p[0].out, false));
t('the end: nobody left', () => { const G = flip(table({ people: 4 }, {}), 'hiss1'); is([G.over.why, G.over.people, G.over.win], ['out', [0, 16], [1]]); });
t('the end: a Big Banner houses nobody', () => is(flip(table({ people: 4, b: ['banner'] }, {}), 'hiss1').over.win, [1]));
t('the others finish the card first', () => is(flip(table({ people: 7 }, { b: ['belt:1'] }, {}), 'buddy', [1, 'crate belt'], [1, 'dig']).over.people, [0, 17, 13]));
t('equal survivors share the win, nobody left wins nothing', () => { is(flip(table({ people: 4 }, {}, {}), 'hiss1').over.win, [1, 2]); is(flip(table({ people: 4 }, { people: 2 }), 'hiss1').over.win, []); });
t('people in buildings count at the end', () => { const G = table({ people: 5, b: ['belt'] }, { people: 8 }); is(flip(G, 'readme').over, { why: 'readme', people: [9, 8], win: [0] }); });
t('plans used up: the thrown away ones are shuffled; none at all: no draw', () => { const G = table({}); G.bin = [I.make(G, 'belt')]; G.plans = []; steps(G, [['draw', 3]]); is([G.p[0].hand.length, G.bin.length], [1, 0]); });
t('you cannot lose what you do not have', () => num(steps(table({ coins: 1 }), [['losecoins', 2], ['losemeals', 2], ['losecrate']]), 20, 0, 0));

// ---- actions ----
t('Dig, Grow, Study', () => { num(act({}, 'dig'), 20, 4, 0); num(act({}, 'grow'), 20, 0, 4); num(act({}, 'study'), 20, 0, 0, 2); });
t('Stock up: 2 crates, on one or two buildings', () => { is(st(act({ b: ['belt', 'echo'] }, 'stock', 'place belt', 'place echo', 'place echo'))[4], 'belt:1 echo:2'); is(st(act({ b: ['belt', 'soup'] }, 'stock', 'place soup', 'place soup'))[4], 'belt soup:2'); });
t('Build: pay the cost, people come with it', () => num(act({ coins: 5, hand: ['sandpit'] }, 'build'), 20, 2, 0, 0, 'sandpit'));
t('Build is only offered if I can pay', () => { const G = table({ coins: 2, hand: ['sandpit'] }, {}); G.deck = [I.make(G, 'shift')]; I.flip(G); is(E.legal(G, 0).map(x => x.act), ['dig', 'grow', 'study']); });
t('the same action again and again', () => { const G = table({}, {}); for (let i = 0; i < 4; i++) flip(G, 'shift', 'dig', [1, 'dig']); is([G.p[0].coins, G.p[0].acts.length], [16, 4]); });
t('two of the same building add up', () => num(act({ b: ['sandpit', 'sandpit'] }, 'dig'), 20, 8));
t('a building works with an action that is not a Shift', () => num(steps(table({ b: ['sandpit'] }), [['act', 'dig']]), 20, 6));

// ---- start cards ----
card('shift', 'any of five actions', () => { const G = table({ coins: 9, hand: ['belt'], b: ['echo'] }, {}); G.deck = [I.make(G, 'shift')]; I.flip(G); is(E.legal(G, 0).map(x => x.act), ['build', 'stock', 'dig', 'grow', 'study']); });
card('uhoh', 'one mishap for all, in order', () => { const G = table({}, {}, {}); flip(G, 'uhoh'); flip(G, 'uhoh'); is([next(G), G.mishap], [['dinner', 'forms'], 2]); });
card('nobody', '3 people per good mark, minus 3 per bad mark', () => num(flip(table({ b: ['bigear', 'panicroom', 'stove'] }), 'nobody'), 23));
// ---- mishaps ----
card('dinner', 'a meal per building; all paid: 2 people', () => { num(flip(table({ meals: 3, b: ['belt', 'echo'] }, {}), 'dinner'), 22, 0, 1); num(flip(table({}, {}), 'dinner'), 22); });
t('dinner: what is not paid costs people, in one go', () => { num(flip(table({ meals: 1, b: ['belt', 'echo', 'soup'] }, {}), 'dinner'), 18, 0, 0); num(flip(table({ people: 1, meals: 0, b: ['belt', 'echo'] }, {}), 'dinner', 'raze echo'), 2, 0, 0, 0, 'belt'); });
card('forms', 'draw 1, discard 2', () => is(st(flip(table({ hand: ['belt', 'echo', 'soup'] }, {}), 'forms', 'discard belt', 'discard echo'))[3], 2));
card('newhelper', 'one helper for all', () => { const G = flip(table({}, {}, {}), 'newhelper'); is(next(G).map(id => K[id].kind), ['helper']); is(G.ev.find(e => e.e === 'add').secret, true); });
for (const [id, n] of [['hiss1', 4], ['queue', 2], ['oops1', 3], ['oops2', 3], ['oops3', 3], ['hiss2', 4], ['button', 5], ['wobble', 6], ['lightsout', 7]]) card(id, 'lose ' + n, () => { const G = flip(table({}, {}), id); is([G.p[0].people, G.p[1].people], [20 - n, 20 - n]); });
card('readme', 'the game ends', () => is(flip(table({}, { people: 21 }), 'readme').over.win, [1]));
// ---- ideas ----
card('belts', 'lose 2 coins, meals do not help', () => num(flip(table({ coins: 1, meals: 5, b: ['turnips'] }, {}), 'belts'), 20, 0, 5));
card('salad', 'a plan for 4 meals', () => { num(flip(table({ hand: ['belt', 'echo'] }, {}), 'salad', 'plan belt'), 20, 0, 4, 1); num(flip(table({ hand: ['belt'] }, {}), 'salad', 'no'), 20, 0, 0, 1); });
card('eureka', '2 plans to build, cost still paid', () => num(flip(table({ coins: 5, hand: ['belt', 'echo', 'sandpit'] }, {}), 'eureka', 'plan belt', 'discard echo'), 20, 2, 0, 0, 'sandpit'));
card('crateorder', '2 coins for 2 crates', () => num(flip(table({ coins: 3, b: ['belt'] }, {}), 'crateorder', 'yes'), 20, 1, 0, 0, 'belt:2'));
card('testdrive', 'draw 1, discard 1', () => { const G = flip(table({ hand: ['belt'] }, {}), 'testdrive', 'discard belt'); is([st(G)[3], st(G, 1)[3]], [1, 0]); }); 
card('glow', 'a building or 3 people', () => { num(flip(table({ b: ['belt', 'echo'] }, {}), 'glow', 'no'), 17); num(flip(table({ b: ['soup', 'echo'] }, {}), 'glow', 'raze soup'), 23, 0, 0, 0, 'echo'); num(flip(table({}, {}), 'glow'), 17); });
card('screws', 'lose 1 crate', () => is(st(flip(table({ b: ['belt:1', 'echo:2'] }, {}), 'screws', 'crate echo'))[4], 'belt:1 echo:1'));
card('sightseers', '2 meals for 3 people', () => { num(flip(table({ meals: 2 }, {}), 'sightseers', 'yes'), 23, 0, 0); num(flip(table({ meals: 1 }, {}), 'sightseers'), 20, 0, 1); });
card('barter', 'a crate for 2 plans', () => num(flip(table({ b: ['belt:1'] }, {}), 'barter', 'crate belt'), 20, 0, 0, 2, 'belt'));
card('snacks', '2 meals for 4 coins', () => num(flip(table({ meals: 2 }, {}), 'snacks', 'yes'), 20, 4, 0));
t('a third copy of an idea is not there', () => { const G = table({ b: ['postoffice'] }); steps(G, [['idea', 'salad'], ['idea', 'salad'], ['idea', 'salad']]); is([added(G), G.p[0].coins], [['salad', 'salad'], 4]); });
// ---- favours ----
for (const [id, v] of [['f-meals', [20, 0, 2]], ['f-coins', [20, 2, 0]], ['f-people', [22, 0, 0]], ['f-plan', [20, 0, 0, 1]], ['f-crate', [20, 0, 0, 0, 'belt:1']]]) card(id, 'only for its owner', () => { const G = table({ b: ['belt'] }, { b: ['belt'] }); const c = G.p[0].fav.find(c => G.k[c] === id); G.deck = [c]; I.flip(G); I.close(G); num(G, ...v); is(st(G, 1), [20, 0, 0, 0, 'belt']); });
t('a favour goes on top of the Agenda and leaves my five', () => { const G = steps(table({}), [['favour']], 'favour f-coins'); I.close(G); is([next(G), G.p[0].fav.length], [['f-coins'], 4]); });
t('no favours left: nothing', () => { const G = table({}); G.p[0].fav = []; is(added(steps(G, [['favour']])), []); });
// ---- house rules ----
card('monday', '2 coins to Stock up', () => num(flip(table({ coins: 2, b: ['belt'] }, {}), 'monday', 'yes'), 20, 0, 0, 0, 'belt:2'));
card('volunteers', '2 people to Study; a building may fall for it', () => { num(flip(table({}, {}), 'volunteers', 'yes', [1, 'no']), 18, 0, 0, 2); num(flip(table({ people: 1, b: ['soup'] }, {}), 'volunteers', 'yes', [1, 'no']), 2, 0, 0, 2, ''); });
card('buried', 'bury one, or 8 coins each', () => { const G = flip(table({ hand: ['belt', 'echo'], b: ['compost'] }, {}), 'buried', 'bury belt'); num(G, 20, 0, 0, 1); is(G.p[0].under.length, 1); num(flip(table({ under: ['belt', 'echo'], b: ['compost'] }, {}), 'buried', 'unbury'), 20, 18); });
card('mince', '2 coins, then coins for meals', () => num(flip(table({ coins: 3 }, {}), 'mince', 'coins 4', [1, 'coins 0']), 20, 1, 4));
card('rent', '1 coin per building with a crate', () => num(flip(table({ b: ['belt:3', 'echo:1', 'soup'] }, {}), 'rent'), 20, 2));
card('library', '1 coin per 3 plans', () => num(flip(table({ hand: Array(7).fill('belt') }, {}), 'library'), 20, 2));
card('filing', 'minus 1 coin per plan, then draw 2', () => { num(flip(table({ coins: 5, hand: ['belt', 'echo'] }, {}), 'filing'), 20, 3, 0, 4); num(flip(table({ coins: 1, hand: ['belt', 'echo'] }, {}), 'filing'), 20, 0, 0, 4); });
card('mugs', 'a crate for 5 coins', () => num(flip(table({ b: ['belt:1'] }, {}), 'mugs', 'crate belt'), 20, 5, 0, 0, 'belt'));
card('plansale', '5 coins for 4 plans', () => num(flip(table({ coins: 6 }, {}), 'plansale', 'yes'), 20, 1, 0, 4));
card('flatpack', 'a crate to build up to cost 4', () => { const G = table({ coins: 9, b: ['belt:1'], hand: ['echo', 'turnips', 'sandpit'] }, {}); G.deck = [I.make(G, 'flatpack')]; I.flip(G); say(G, 0, 'crate belt'); is(E.legal(G, 0).map(x => G.k[x.c]), ['echo', 'sandpit']); say(G, 0, 'build sandpit'); is(st(G)[1], 7); });
t('Flat-Pack Day: a cheaper price does not change the cost', () => num(flip(table({ coins: 9, b: ['brickoven:1'], hand: ['turnips'] }, {}), 'flatpack', 'crate brickoven'), 20, 9, 0, 1, 'brickoven'));
card('taxman', 'half of what is more, rounded down', () => { num(flip(table({ coins: 7, meals: 6 }, {}), 'taxman'), 20, 4, 6); num(flip(table({ coins: 2, meals: 5 }, {}), 'taxman'), 20, 2, 3); num(flip(table({ coins: 4, meals: 4 }, {}), 'taxman', 'pick 1'), 20, 4, 2); });
card('bitofall', 'one part per kind of building', () => { num(flip(table({ coins: 5, b: ['stargazer', 'soup', 'cabbages', 'echo'] }, {}), 'bitofall', 'place echo'), 20, 3, 2, 1, 'stargazer soup cabbages echo:1'); num(flip(table({ coins: 5, b: ['sandpit'] }, {}), 'bitofall'), 20, 5, 0, 0); });
card('whipround', '3 coins below 5', () => { num(flip(table({ coins: 4 }, {}), 'whipround'), 20, 7); num(flip(table({ coins: 5 }, {}), 'whipround'), 20, 5); });
card('takeapart', 'a building back into the hand, lost ability works', () => { const G = flip(table({ b: ['sandpit', 'belt'] }, {}), 'takeapart', 'raze sandpit'); num(G, 25, 4, 0, 1, 'belt'); });
card('friends', '3 coins for a favour', () => is(added(flip(table({ coins: 3 }, {}), 'friends', 'yes', 'favour f-plan')), ['f-plan']));
card('present', 'one of four', () => { const f = i => st(flip(table({ b: ['belt'] }, {}), 'present', 'pick ' + i, [1, 'pick 1'])); is([0, 1, 2, 3].map(f), [[20, 0, 0, 1, 'belt'], [20, 2, 0, 0, 'belt'], [20, 0, 0, 0, 'belt:1'], [20, 0, 2, 0, 'belt']]); });
card('again', 'one ability, not the whole action', () => num(flip(table({ b: ['sandpit', 'cabbages'] }, {}), 'again', 'again sandpit'), 20, 2, 0));
card('thinkbig', 'a plan to build from cost 5', () => { num(flip(table({ coins: 6, hand: ['belt', 'turnips', 'echo'] }, {}), 'thinkbig', 'plan belt'), 20, 1, 0, 1, 'turnips'); num(flip(table({ coins: 6, hand: ['belt', 'echo'] }, {}), 'thinkbig', 'plan belt'), 20, 6, 0, 1, ''); });
card('fertiliser', 'a crate to Grow', () => num(flip(table({ b: ['turnips:1'] }, {}), 'fertiliser', 'crate turnips'), 20, 0, 6, 0, 'turnips'));
card('interest', '1 coin per 4', () => num(flip(table({ coins: 11 }, {}), 'interest'), 20, 13));
card('quiet', 'up to 4 buildings', () => { num(flip(table({ b: ['belt', 'belt', 'echo', 'echo'] }, {}), 'quiet'), 20, 0, 2, 1); num(flip(table({ b: ['belt', 'belt', 'echo', 'echo', 'soup'] }, {}), 'quiet'), 20, 0, 0, 0); });
card('digsnacks', '2 meals to Dig', () => num(flip(table({ meals: 3 }, {}), 'digsnacks', 'yes'), 20, 4, 1));
card('promises', 'more plans than buildings: 3 people', () => { num(flip(table({ hand: ['belt', 'belt'], b: ['echo'] }, {}), 'promises'), 23); num(flip(table({ hand: ['belt'], b: ['echo'] }, {}), 'promises'), 20); });
card('lateshift', '1 coin per building to build', () => num(flip(table({ coins: 6, b: ['echo', 'soup'], hand: ['sandpit'] }, {}), 'lateshift', 'yes', [1, 'no']), 20, 1, 0, 0, 'echo soup sandpit'));
card('showoff', '3 coins once, for 6 of something', () => { num(flip(table({ b: ['belt:6'], hand: Array(6).fill('belt') }, {}), 'showoff'), 20, 3); num(flip(table({ b: ['belt:5'], hand: Array(5).fill('belt') }, {}), 'showoff'), 20, 0); num(flip(table({ b: Array(6).fill('belt') }, {}), 'showoff'), 20, 3); });
// ---- helpers ----
card('doorbot', 'next Shift without abilities, once', () => { const G = flip(table({ b: ['sandpit', 'belt'], coins: 9, hand: ['banner', 'echo'] }, {}), 'doorbot'); num(G, 15); flip(G, 'shift', 'build', 'build echo', [1, 'dig']); num(G, 15, 5, 0, 1, 'sandpit belt echo'); flip(G, 'shift', 'dig', [1, 'dig']); num(G, 15, 11); });
card('valet', 'minus 4 people, minus 1 crate', () => num(flip(table({ b: ['belt:1'] }, {}), 'valet'), 16, 0, 0, 0, 'belt'));
card('tidybot', 'a crate to a building with more', () => { num(flip(table({ b: ['belt:1', 'echo:2', 'soup'] }, {}), 'tidybot'), 14, 0, 0, 0, 'belt echo:3 soup'); num(flip(table({ b: ['belt:1', 'echo:1'] }, {}), 'tidybot'), 14, 0, 0, 0, 'belt:1 echo:1'); });
card('buddy', 'a crate for any action, no mark', () => { const G = flip(table({ b: ['belt:1'] }, {}), 'buddy', 'crate belt', 'dig'); num(G, 13, 4, 0, 0, 'belt'); is(G.p[0].acts, []); });
card('foreman', 'plans on the board are built first', () => { const G = flip(table({ coins: 20, hand: ['sandpit', 'echo', 'belt'] }, {}), 'foreman', 'foreman sandpit'); num(G, 15, 20, 0, 2); G.deck = [I.make(G, 'shift')]; I.flip(G); say(G, 0, 'build'); is(st(G)[4], 'sandpit'); });
t('The Foreman twice: either of the two', () => { const G = table({ coins: 20, first: ['belt', 'echo'], hand: ['soup'] }); I.push(G.p[0], [['build', {}]], 'x'); I.run(G, 0); is(E.legal(G, 0).map(x => G.k[x.c]), ['belt', 'echo']); });
card('postie', 'a plan to the left, all at once', () => { const G = flip(table({ hand: ['belt', 'echo'] }, {}, { hand: ['soup'] }), 'postie', 'pass echo'); is(G.p.map(p => p.hand.map(c => G.k[c])), [['belt', 'soup'], ['echo'], []]); });
t('Postie alone: my plan comes back', () => is(st(flip(table({ hand: ['belt'] }), 'postie')), [15, 0, 0, 1, '']));
card('borer', '5 people, then a building or 3 more', () => { num(flip(table({ b: ['belt'] }, {}), 'borer', 'no'), 12); num(flip(table({ b: ['belt'], hand: [] }, {}), 'borer', 'raze belt'), 19, 0, 0, 0, ''); });
card('auditor', 'a crate or 2 coins', () => { num(flip(table({ coins: 3, b: ['belt:1'] }, {}), 'auditor', 'crate belt'), 15, 3, 0, 0, 'belt'); num(flip(table({ coins: 3, b: ['belt:1'] }, {}), 'auditor', 'no'), 15, 1, 0, 0, 'belt:1'); num(flip(table({ coins: 1 }, {}), 'auditor'), 15, 0); });
card('beaver', 'draw 1', () => num(flip(table({}, {}), 'beaver'), 13, 0, 0, 1));
card('blender', 'below 8 meals: 3 more', () => { num(flip(table({ meals: 7 }, {}), 'blender'), 13, 0, 7); num(flip(table({ meals: 8 }, {}), 'blender'), 16, 0, 8); });
card('sergeant', '2 coins', () => num(flip(table({}, {}), 'sergeant'), 13, 2));
card('pickaxe', '1 coin per Dig building', () => num(flip(table({ b: ['sandpit', 'fluff', 'gaswell', 'rustworks', 'tinquarry', 'deepshaft', 'belt'] }, {}), 'pickaxe'), 14, 6));
card('handyman', 'no building in the next Shift, other ways stay open', () => { const G = flip(table({ coins: 9, hand: ['belt', 'echo', 'sandpit', 'stove'] }, {}), 'handyman'); G.deck = [I.make(G, 'shift')]; I.flip(G); is(E.legal(G, 0).map(x => x.act), ['dig', 'grow', 'study']); say(G, 0, 'dig'); say(G, 1, 'dig'); I.close(G); G.nobuild = true; flip(G, 'eureka', 'plan belt', 'discard echo', 'build stove'); is(st(G)[4], 'stove'); });
card('librarian', 'from 5 plans on: discard 1', () => { num(flip(table({ hand: Array(5).fill('belt') }, {}), 'librarian', 'discard belt'), 15, 0, 0, 4); num(flip(table({ hand: Array(4).fill('belt') }, {}), 'librarian'), 15, 0, 0, 4); });
card('nurse', 'a crate for 2 meals', () => num(flip(table({ b: ['belt:1'] }, {}), 'nurse', 'crate belt'), 15, 0, 2, 0, 'belt'));
card('snatcher', 'lose 2 meals', () => num(flip(table({ meals: 1 }, {}), 'snatcher'), 16, 0, 0));
card('bouncer', 'all lose as many as the most buildings', () => { const G = flip(table({ b: ['belt'] }, { b: ['belt', 'echo', 'soup'] }), 'bouncer'); is([G.p[0].people, G.p[1].people], [17, 17]); });
card('thinker', 'one more house rule, no coins for the Post Office', () => { const G = flip(table({ b: ['postoffice'] }, {}), 'thinker'); num(G, 12, 0); is(next(G).map(id => K[id].kind), ['rule']); });
card('piler', '6 people, 2 fewer per crate', () => { num(flip(table({ b: ['belt:3'] }, {}), 'piler', 'crate belt', 'crate belt', 'no'), 18, 0, 0, 0, 'belt:1'); num(flip(table({ b: ['belt:3'] }, {}), 'piler', 'crate belt', 'crate belt', 'crate belt'), 20); num(flip(table({}, {}), 'piler'), 14); });
card('forklift', 'a crate where none is', () => { num(flip(table({ b: ['belt:1', 'echo'] }, {}), 'forklift'), 13, 0, 0, 0, 'belt:1 echo:1'); num(flip(table({ b: ['belt:1'] }, {}), 'forklift'), 13, 0, 0, 0, 'belt:1'); });
// ---- buildings ----
card('swapshop', 'Grow and Barter Day', () => { num(act({ b: ['swapshop'] }, 'grow', 'yes'), 20, 4, 2); num(act({ b: ['swapshop'], hand: ['belt'] }, 'grow', 'plan belt'), 20, 4, 4, 0); is(added(build({}, 'swapshop')), ['barter']); });
card('viewinn', '1 person per gain of meals', () => { num(act({ b: ['viewinn', 'cabbages'] }, 'grow'), 22, 0, 5); is(added(build({}, 'viewinn')), ['sightseers']); });
card('cradles', 'a crate for 4 people', () => { num(act({ b: ['cradles:1'] }, 'grow', 'yes'), 24, 0, 4, 0, 'cradles'); num(act({ b: ['cradles', 'belt:1'] }, 'grow'), 20); is(added(build({}, 'cradles', 'favour f-plan')), ['f-plan']); });
card('spareparts', 'only against Oops', () => { num(flip(table({ b: ['spareparts:1'] }, {}), 'oops2', 'crate spareparts'), 20, 0, 0, 0, 'spareparts'); num(flip(table({ b: ['spareparts:1'] }, {}), 'hiss1'), 16); num(flip(table({ b: ['spareparts', 'belt:1'] }, {}), 'oops1'), 17); is(added(build({}, 'spareparts', 'favour f-plan')), ['f-plan']); });
card('turnips', '2 meals, meals as coins in any mix', () => { num(act({ b: ['turnips'] }, 'grow'), 20, 0, 6); num(steps(table({ coins: 2, meals: 3, b: ['turnips'], hand: ['echo'] }), [['build', {}]], 'meals 3'), 20, 1, 0, 0, 'turnips echo'); });
card('bigear', 'an empty hand draws at a Shift', () => { num(act({ b: ['bigear', 'bigear'] }, 'dig'), 20, 4, 0, 2); num(act({ b: ['bigear'], hand: ['belt'] }, 'dig'), 20, 4, 0, 1); is(added(build({}, 'bigear')), ['screws']); });
card('compost', '1 coin per discarded plan', () => { num(flip(table({ b: ['compost'], hand: ['belt', 'belt'] }, {}), 'forms', 'discard belt', 'discard belt'), 20, 2, 0, 1); is(added(build({}, 'compost')), ['salad']); num(steps(table({ b: ['compost', 'belt'] }), [['razeor', 3]], 'raze belt'), 24, 0); });
card('thinkshed', '3 meals for a favour', () => is(added(act({ meals: 3, b: ['thinkshed'] }, 'study', 'yes', 'favour f-coins')), ['f-coins']));
card('soup', '1 meal for 4 coins', () => { num(act({ b: ['soup'] }, 'grow', 'yes'), 20, 4, 3); is(added(build({}, 'soup', 'favour f-plan')), ['f-plan']); });
card('sandpit', 'Dig 2, lost 4', () => { num(act({ b: ['sandpit'] }, 'dig'), 20, 6); num(lost({}, 'sandpit'), 25, 4); });
card('sunroof', 'people for pairs of crates here', () => { num(build({ b: ['sunroof:5'] }, 'belt'), 22); num(build({}, 'sunroof'), 20); });
card('arrivals', '3 coins for a favour or 3 people', () => { num(build({ b: ['arrivals'] }, 'belt', 'yes', 'pick 1'), 23, 35); is(added(build({ b: ['arrivals'] }, 'belt', 'yes', 'pick 0', 'favour f-plan')), ['f-plan']); num(build({}, 'arrivals'), 20, 37); });
card('drawer', '3 crates, a plan at any time', () => { is(st(build({}, 'drawer'))[4], 'drawer:3'); const G = table({ b: ['drawer:2'], hand: ['belt', 'echo'] }, {}); flip(G, 'forms', 'drawer', 'drawer', 'discard belt', 'discard echo'); num(G, 20, 0, 0, 3, 'drawer'); num(flip(table({ b: ['drawer:1'] }, {}), 'promises', 'no'), 20); num(flip(table({ b: ['drawer:2'] }, {}), 'promises', 'drawer', 'drawer'), 23); });
card('stargazer', 'draw 2 more', () => num(act({ b: ['stargazer'] }, 'study'), 20, 0, 0, 4));
card('deepshaft', '4 coins, draw 1, discard 1', () => { num(act({ b: ['deepshaft'], hand: ['belt'] }, 'dig', 'discard belt'), 20, 8, 0, 1); is(added(build({}, 'deepshaft')), ['eureka']); });
card('postoffice', '2 coins per card I add', () => { num(build({ b: ['postoffice'], coins: 9 }, 'panicroom'), 20, 2); num(build({ b: ['postoffice'], coins: 15 }, 'seconddome'), 20, 2); const G = build({ hand: ['belt'] }, 'postoffice', 'discard belt', 'discard'); num(G, 20, 36, 0, 1); num(flip(table({ b: ['postoffice'] }, {}), 'uhoh'), 20, 0); });
card('crawlways', 'one of three', () => is([0, 1, 2].map(i => st(act({ b: ['crawlways'] }, 'stock', 'pick ' + i))), [[20, 0, 2, 0, 'crawlways:2'], [20, 0, 0, 0, 'crawlways:3'], [20, 2, 0, 0, 'crawlways:2']]));
card('hummer', '3 less from cost 6; lost: Green Glow', () => { num(build({ b: ['hummer'] }, 'viewinn'), 20, 37); num(build({ b: ['hummer'] }, 'bigear'), 20, 35); num(build({ b: ['hummer', 'hummer'] }, 'compost'), 20, 39); is(added(lost({}, 'hummer')), ['glow']); });
card('cratehall', '2 coins, move a crate', () => { num(act({ b: ['cratehall', 'stove'] }, 'stock', 'place cratehall', 'place cratehall', 'move cratehall>stove', 'yes'), 20, 2, 4, 0, 'cratehall:1 stove'); is(added(build({}, 'cratehall')), ['crateorder']); });
card('tinquarry', '5 if none, else 2', () => { num(act({ b: ['tinquarry'] }, 'dig'), 20, 9); num(act({ coins: 1, b: ['tinquarry'] }, 'dig'), 20, 7); num(act({ b: ['tinquarry', 'tinquarry'] }, 'dig'), 20, 11); is(added(build({}, 'tinquarry')), ['belts']); });
card('hamsters', 'from 10 coins on 2 people; lost: favour', () => { num(act({ coins: 10, b: ['hamsters'] }, 'study'), 22); num(act({ coins: 9, b: ['hamsters'] }, 'study'), 20); is(added(lost({}, 'hamsters', 'favour f-plan')), ['f-plan']); });
card('panicroom', 'a helper', () => is(added(build({}, 'panicroom')).map(id => K[id].kind), ['helper']));
card('dock', 'a crate on every new building; lost: 2 crates', () => { is(st(build({ b: ['dock'] }, 'belt'))[4], 'dock belt:1'); is(st(lost({ b: ['belt'] }, 'dock'))[4], 'belt:2'); num(build({ b: ['dock'] }, 'huts', 'crate huts'), 20, 32); });
card('hole', 'may build; lost: Dig', () => { num(build({ hand: ['belt'], coins: 12 }, 'hole', 'build belt'), 20, 0, 0, 0, 'hole belt'); num(lost({ b: ['sandpit'] }, 'hole'), 29, 6); });
card('flasks', 'Study 1; built: 2 meals, a crate, a plan', () => { num(act({ b: ['flasks'] }, 'study'), 20, 0, 0, 3); num(build({}, 'flasks'), 20, 34, 2, 1, 'flasks:1'); });
card('copybooth', 'Study 2 people; 3 more at Dinner Time', () => { num(act({ b: ['copybooth'] }, 'study'), 22); num(flip(table({ meals: 2, b: ['copybooth', 'copybooth'] }, {}), 'dinner'), 28); num(flip(table({ meals: 1, b: ['copybooth', 'copybooth'] }, {}), 'dinner'), 19); });
card('towerblock', '1 person per 2 buildings, itself too', () => num(build({ b: ['echo', 'soup', 'sandpit'] }, 'towerblock'), 22));
card('huts', 'crates for 2 coins; lost: 4 meals', () => { num(build({ b: ['belt:3'] }, 'huts', 'crate belt', 'crate belt', 'no'), 20, 35); num(lost({}, 'huts'), 32, 0, 4); });
card('seconddome', 'the next mishap', () => { const G = build({}, 'seconddome'); is([added(G), G.mishap], [['dinner'], 1]); });
card('fluff', 'a crate here; lost: 3 coins each', () => { is(st(act({ b: ['fluff', 'belt'] }, 'dig'))[4], 'fluff:1 belt'); num(lost({}, 'fluff:3'), 26, 9); });
card('banner', 'eats nothing; 6 coins', () => { num(flip(table({ b: ['banner'] }, {}), 'dinner'), 22); num(build({ coins: 0 }, 'banner'), 20, 6); });
card('rustworks', 'a crate anywhere; favour', () => { is(st(act({ b: ['rustworks', 'belt'] }, 'dig', 'place belt'))[4], 'rustworks belt:1'); num(act({ b: ['rustworks', 'gaswell'] }, 'dig', 'place gaswell'), 20, 5); is(added(build({}, 'rustworks', 'favour f-plan')), ['f-plan']); });
card('batteries', 'a crate for 4 coins, draw 1, discard 1', () => num(act({ b: ['batteries'], hand: ['belt'] }, 'stock', 'yes', 'discard belt'), 20, 4, 0, 1, 'batteries:1'));
card('sparkwheel', 'a crate more; built: Dig, Grow or Study', () => { is(st(act({ b: ['sparkwheel'] }, 'stock'))[4], 'sparkwheel:3'); num(build({}, 'sparkwheel', 'pick 0'), 20, 39); num(build({}, 'sparkwheel', 'pick 1'), 20, 35, 4); num(build({}, 'sparkwheel', 'pick 2'), 20, 35, 0, 2); });
card('rockclub', 'Study 1; lost: back to the hand', () => { num(act({ b: ['rockclub'] }, 'study'), 20, 0, 0, 3); num(lost({}, 'rockclub'), 27, 0, 0, 1, ''); });
card('glassgardens', 'crates save meals', () => { num(flip(table({ meals: 1, b: ['glassgardens:1', 'belt:2', 'echo'] }, {}), 'dinner'), 22, 0, 0); is(st(build({}, 'glassgardens'))[4], 'glassgardens:1'); });
card('shredder', 'no Forms, not even the draw', () => { num(flip(table({ b: ['shredder'], hand: ['belt'] }, {}), 'forms'), 20, 0, 0, 1); is(added(build({}, 'shredder', 'favour f-plan')), ['f-plan']); });
card('gaswell', '1 coin per crate here', () => { num(act({ b: ['gaswell:3'] }, 'dig'), 20, 7); is(added(build({}, 'gaswell')), ['testdrive']); });
card('windowbox', 'a person; a coin per other lost building', () => { num(act({ b: ['windowbox'] }, 'grow'), 21, 0, 4); num(lost({ b: ['windowbox', 'windowbox'] }, 'belt', ), 24, 2); num(lost({}, 'windowbox'), 24, 0); });
card('cabbages', 'a meal; built: Grow', () => num(build({}, 'cabbages'), 20, 38, 5));
card('stove', 'a crate for 4 meals', () => { num(act({ b: ['stove'] }, 'stock', 'yes'), 20, 0, 4, 0, 'stove:1'); is(added(build({}, 'stove')), ['snacks']); });
card('echo', 'a crate more; built: repeat an ability', () => { is(st(act({ b: ['echo'] }, 'stock'))[4], 'echo:3'); num(build({ b: ['banner', 'brickoven', 'belt'] }, 'echo', 'echo banner'), 20, 45); num(build({ b: ['belt', 'echo'] }, 'echo'), 20, 37); });
card('brickoven', '2 less; draw 2', () => { num(build({ b: ['brickoven'] }, 'belt'), 20, 40); num(build({ b: ['brickoven'] }, 'stove'), 20, 40); num(build({}, 'brickoven'), 20, 30, 0, 2); });
card('garagelab', '2 crates; lost: draw 2', () => { is(st(build({}, 'garagelab'))[4], 'garagelab:2'); num(lost({}, 'garagelab'), 23, 0, 0, 2); });
card('belt', '1 less; lost: may build, at full price', () => { num(build({ b: ['belt'] }, 'sandpit'), 20, 38); num(lost({ coins: 3, hand: ['sandpit'] }, 'belt', 'build sandpit'), 24, 0, 0, 0, 'sandpit'); });
t('what comes first after building is my choice', () => { const o = { b: ['sunroof', 'arrivals'], coins: 1 }; num(build(o, 'garagelab', 'pick 0', 'place sunroof', 'place sunroof', 'pick 0'), 21, 0); num(build({ b: ['arrivals'], coins: 0 }, 'banner', 'pick 0', 'yes', 'pick 1'), 23, 3); });
t('The Big Thinker: the new rule comes after all have lost people', () => { const G = flip(table({ people: 2, b: ['belt', 'echo', 'soup'] }, {}), 'thinker', 'raze belt', 'raze echo'), e = G.ev.map(x => x.e); is(e.lastIndexOf('drop') < e.indexOf('add'), true); });
t('Turnip Field: meals pay any price in coins, coins never pay meals', () => { num(flip(table({ meals: 2, b: ['turnips'] }, {}), 'monday', 'yes'), 20, 0, 0, 0, 'turnips:2'); num(flip(table({ coins: 5, b: ['turnips'] }, {}), 'sightseers'), 20, 5, 0); });
t('Post Office: a favour pays too', () => num(steps(table({ b: ['postoffice'] }), [['favour']], 'favour f-plan'), 20, 2));
t('Nice View Inn: meals from any card', () => num(flip(table({ b: ['viewinn', 'viewinn'] }, {}), 'quiet'), 22, 0, 2));
t('The Foreman and an empty hand: nothing', () => { const G = flip(table({}, {}), 'foreman'); is([G.p[0].people, G.p[0].first], [15, []]); });
t('The Handyman: a reshuffle ends it', () => { const G = flip(table({ coins: 9, hand: ['belt'] }, {}), 'handyman'); is(G.nobuild, true); G.disc = [I.make(G, 'belts')]; I.flip(G); is(G.nobuild, false); });
t('buried plans and plans for The Foreman stay apart', () => { const G = flip(table({ under: ['belt'], first: ['echo'] }, {}), 'buried', 'unbury'); is([G.p[0].coins, G.p[0].under.length, G.p[0].first.length], [8, 0, 1]); });
t('two Post Offices: 2 coins each', () => num(build({ b: ['postoffice', 'postoffice'], coins: 9 }, 'panicroom'), 20, 4));
t('one box ability works once each time', () => is(st(act({ b: ['stove:3'] }, 'stock', 'yes'))[4], 'stove:4'));

// ---- alone ----
t('alone: the last mishap wins', () => is(flip(table({}), 'readme').over.win, [0]));
t('alone: lost, the score is the last mishap added', () => { const G = table({ people: 4 }); G.mishap = 9; flip(G, 'hiss1'); is([G.over.win, G.over.mishap], [[], 9]); });
t('alone, the long game: helpers instead of the end', () => { const G = table({}); G.long = true; G.mishap = 12; flip(G, 'uhoh'); is([K[next(G)[0]].kind, G.extra, G.mishap], ['helper', 1, 12]); });
// ---- the rivals ----
t('a rival never sees closed cards', () => { for (let i = 1; i < 12; i++) { const G = E.newGame({ seats: 4, seed: i }); for (let j = 0; j < 90 && !G.over; j++) { const s = E.asked(G)[0]; E.act(G, s, A.choose(E.view(G, s), 'normal', i)); } if (G.over) continue; const s = E.asked(G)[0], a = E.view(G, s), H = JSON.parse(J(G));
  const closed = [...H.plans, ...H.p.flatMap((p, q) => q === s ? [] : [...p.hand, ...p.first, ...p.under])], ids = I.shuffle(H, closed.map(c => H.k[c])); closed.forEach((c, n) => H.k[c] = ids[n]); I.shuffle(H, H.deck); I.shuffle(H, H.rules); I.shuffle(H, H.helpers);
  is(J(E.view(H, s)) === J(a), true); is(A.choose(E.view(H, s), 'hard', 3), A.choose(a, 'hard', 3)); } });
t('a new helper on the Agenda stays a secret until it comes', () => { const G = table({}, {}); flip(G, 'newhelper'); is(E.view(G, 0).left, [{ id: '?helper' }]); });
t('saved and loaded, the game goes on the same way', () => { const run = f => { let G = E.newGame({ seats: 3, seed: 9 }); while (!G.over) { const s = E.asked(G)[0]; E.act(G, s, A.choose(E.view(G, s), 'normal', 4)); if (f) G = JSON.parse(J(G)); } return G.over; }; is(run(true), run(false)); });
t('every card has a test', () => is(CARDS.filter(c => !done.has(c.id)).map(c => c.id), []));
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
