// compares the game's data with content/ (the facts read from the printed pieces): node content-test.js
global.window = global; const D = require('./src/data.js'); global.VTD = D; require('./src/maps-x.js'); require('./src/tiles.js'); require('./src/fish.js');
const C = f => require('./content/' + f + '.json'), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
const card = id => { const c = D.CARDS[id], o = { act: c.act, patron: c.god, cost: c.cost, deck: c.deck }; if (c.coins) o.coins = c.coins; if (c.spec) o.good = c.spec; return JSON.stringify(o); };
const cards = (ids, list, t) => ok(same(ids.map(card).sort(), [].concat(...list.map(e => { const o = Object.assign({}, e), k = o.copies; delete o.copies; return Array(k).fill(JSON.stringify(o)); })).sort()), t);
const map = (id, m) => { const M = D.MAPS[id]; ok(M.CITIES.length === Object.keys(m.cities).length, id + ' city count');
  M.CITIES.forEach(c => { const l = [], s = []; M.ROUTES.forEach(r => { const x = r.a === c.id ? r.b : r.b === c.id ? r.a : null; if (x) (r.t === 'sea' ? s : l).push(x); });
    ok(same({ letter: c.L || null, region: c.p || null, land: l.sort().join(' '), sea: s.sort().join(' ') }, m.cities[c.id]), id + ' ' + c.id); });
  ok(same(M.START || M.CITIES.filter(c => !c.L)[0].id, m.start), id + ' start'); };
const b = C('base'); cards(D.START_HAND, b.starting_hand, 'starting hand'); D.DECK_STACKS(5).forEach((s, i) => cards(s, b.market[['I', 'II', 'III', 'IV', 'V'][i]], 'deck ' + (i + 1)));
ok(same(D.TOKENS, b.city_tokens), 'city tokens'); ok(same(D.MARKERS, b.region_markers), 'region markers');
for (const box of ['base', 'x1', 'x2', 'x3', 'x5', 'x6', 'x7']) for (const id in C(box).maps) map(id, C(box).maps[id]);
const x2 = C('x2'); ok(same(D.SALT_SWAP, x2.salt_takes_the_place_of), 'salt swap'); ok(same(D.FORUM_NEED, x2.cards_taken_back_for_place), 'forum places');
ok(same(Object.values(D.TILES).filter(t => t.box === 1).map(t => ({ key: t.id, colour: t.blue ? 'blue' : 'green', with: t.role || null, effect: t.what, copies: 1 })), x2.forum_tiles), 'forum tiles');
ok(same(D.WINE_SURCHARGE, C('x6').card_display_other_side), 'wine display');
const x7 = C('x7'); ok(same(D.FMARKET, x7.fish_market), 'fish market sides'); ok(same(Object.fromEntries(Object.entries(D.STALLS).map(([k, v]) => [k, v.f])), x7.fish_to_pay), 'fish to pay');
console.log((bad ? 'FAIL' : 'PASS') + ' content-test: ' + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
