// Dome Sweet Dome: the rules, nothing else. Seeded, no page. State G is plain JSON. Everything that happens is an event in G.ev (e, seat s, number n, w = the card that caused it).
(function (root) {
  const node = typeof module !== 'undefined', CD = node ? require('./content/cards.json') : DSD_CARDS, K = {}, ACT = CD.actions, SET = CD.setup;
  for (const c of CD.cards) K[c.id] = c;
  const of = kind => CD.cards.filter(c => c.kind === kind), copies = L => L.flatMap(c => Array(c.n).fill(c.id));
  const MISHAPS = of('mishap').sort((a, b) => a.no - b.no).map(c => c.id), FAV = of('favour').map(c => c.id);
  // The abilities of an action run in this order: it is never worse than any other (coins before "if you have none" is spoilt, crates before what counts or spends them, meals before what eats them).
  const ORDER = { dig: ['tinquarry', '', 'rustworks', 'fluff', 'gaswell', 'sandpit', 'deepshaft'], stock: ['', 'sparkwheel', 'echo', 'crawlways', 'cratehall', 'stove', 'batteries'],
    grow: ['', 'cabbages', 'turnips', 'windowbox', 'cradles', 'soup', 'swapshop'], study: ['', 'flasks', 'rockclub', 'stargazer', 'copybooth', 'thinkshed', 'hamsters'] };
  const PEEK = ['library', 'promises', 'showoff']; // cards that count the hand without a question: the Drawer of Ideas gets its moment first
  const HANDY = ['build', 'bury', 'plan', 'mealsOrPlan']; // questions a fresh plan could answer

  const rnd = G => { let t = G.rng = (G.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (G, a) => { for (let i = a.length; i > 1;) { const j = Math.floor(rnd(G) * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const make = (G, id) => G.k.push(id) - 1, kind = (G, c) => K[G.k[c]], ev = (G, e, s, o) => { if (!G.mute) G.ev.push({ e, s, ...o }); };
  const drain = G => { const L = G.ev; G.ev = []; return L; };

  // o: {seats 1 to 5, seed, rules: two house rules by id or 'simple' (first game) or nothing (by lot), long: true = alone, go on after the last mishap}
  function newGame(o) {
    const n = o.seats; if (!(n >= 1 && n <= 5)) throw new Error('1 to 5 seats'); if (o.long && n > 1) throw new Error('the long game is for one player');
    const G = { v: 1, rng: (o.seed || 1) | 0, seats: n, long: !!o.long, k: [], p: [], ev: [], turn: 0, shuffles: 0, card: null, mishap: 0, extra: 0, add: [], late: [], doors: false, nobuild: false, noAb: false, noBuild: false, over: null, own: {}, up: {} };
    G.plans = shuffle(G, copies(of('building')).map(id => make(G, id))); G.bin = [];
    const all = of('rule'), pick = Array.isArray(o.rules) ? o.rules : shuffle(G, all.filter(c => o.rules !== 'simple' || c.simple).map(c => c.id)).slice(0, SET.rules);
    if (new Set(pick).size !== SET.rules || pick.some(id => !K[id] || K[id].kind !== 'rule')) throw new Error('two different house rules');
    G.rules = shuffle(G, all.map(c => c.id).filter(id => !pick.includes(id))); G.helpers = shuffle(G, copies(of('helper'))); G.ideas = Object.fromEntries(of('idea').map(c => [c.id, c.n]));
    for (let s = 0; s < n; s++) {
      const p = { people: SET.people, coins: SET.coins, meals: SET.meals, hand: [], b: [], fav: FAV.map(id => make(G, id)), under: [], first: [], acts: [], q: [], ask: null, out: false };
      p.fav.forEach(c => G.own[c] = s); G.p.push(p); for (let i = 0; i < SET.plans; i++) p.hand.push(G.plans.pop());
    }
    G.start = pick; G.deck = shuffle(G, [...Array(SET.shift).fill('shift'), ...Array(SET.uhoh).fill('uhoh'), ...pick, ...(n === 1 ? ['nobody'] : [])].map(id => make(G, id))); G.disc = []; G.deck.forEach(c => G.up[c] = 1);
    ev(G, 'start', null, { rules: pick }); settle(G); return G;
  }

  // ---- helpers of the rules ----
  const has = (G, p, id) => G.noAb ? 0 : p.b.reduce((n, b) => n + (G.k[b.c] === id), 0), crates = p => p.b.reduce((n, b) => n + b.cr, 0), at = (p, c) => p.b.find(b => b.c === c);
  const total = (G, s) => { const p = G.p[s]; return p.out ? 0 : p.people + p.b.reduce((n, b) => n + kind(G, b.c).people, 0); };
  const funds = (G, p) => p.coins + (has(G, p, 'turnips') ? p.meals : 0), sym = (G, p, m) => p.b.filter(b => kind(G, b.c).sym === m).length, does = (G, p, a) => p.b.filter(b => (kind(G, b.c).on || {})[a]).length;
  const price = (G, p, c) => { const k = kind(G, c).cost; return Math.max(0, k - has(G, p, 'belt') - 2 * has(G, p, 'brickoven') - (k >= 6 ? 3 * has(G, p, 'hummer') : 0)); };
  const buildable = (G, p, o) => (p.first.length ? p.first : p.hand).filter(c => { const k = kind(G, c).cost; return k <= (o.max ?? 99) && k >= (o.min || 0) && price(G, p, c) <= funds(G, p); });
  const push = (p, L, w, b) => { for (let i = L.length; i--;) p.q.push({ d: L[i], w, b }); };
  function gain(G, s, what, n, w) {
    if (!(n > 0)) return; const p = G.p[s]; p[what] += n; ev(G, 'gain', s, { what, n, w }); if (what === 'meals') { const h = has(G, p, 'viewinn'); if (h) gain(G, s, 'people', h, 'viewinn'); }
  }
  const drop = (G, s, what, n, w) => { const p = G.p[s], m = Math.min(n, p[what]); if (m > 0) { p[what] -= m; ev(G, 'drop', s, { what, n: m, w }); } return m; };
  function draw(G, s, n, w) {
    let m = 0; while (n--) { if (!G.plans.length) { if (!G.bin.length) break; G.plans = shuffle(G, G.bin); G.bin = []; ev(G, 'plans', null, {}); } G.p[s].hand.push(G.plans.pop()); m++; } if (m) ev(G, 'draw', s, { n: m, w });
  }
  function toss(G, s, c, w, from) { const p = G.p[s], L = from || p.hand; L.splice(L.indexOf(c), 1); G.bin.push(c); ev(G, 'discard', s, { c, id: G.k[c], w }); gain(G, s, 'coins', has(G, p, 'compost'), 'compost'); }
  function add(G, s, c, w, secret) { G.add.push(c); if (!secret) G.up[c] = 1; ev(G, 'add', s, { c, id: G.k[c], w, secret: !!secret }); if (s !== null) gain(G, s, 'coins', 2 * has(G, G.p[s], 'postoffice'), 'postoffice'); }
  function addHelper(G, s, w) { if (G.helpers.length) add(G, s, make(G, G.helpers.pop()), w, true); }
  function addMishap(G, s, w) { if (G.long && G.mishap >= MISHAPS.length - 1) { if (G.helpers.length) { G.extra++; addHelper(G, s, w); } } else if (G.mishap < MISHAPS.length) add(G, s, make(G, MISHAPS[G.mishap++]), w); }
  const crate = (G, s, c, n, w) => { at(G.p[s], c).cr += n; ev(G, 'crate', s, { c, id: G.k[c], n, w }); };
  function raze(G, s, c, w, home) { // lose a building: its people move out, then what it does when lost
    const p = G.p[s], b = at(p, c), k = kind(G, c), back = home || !G.noAb && k.lost.some(d => d[0] === 'home'); p.b.splice(p.b.indexOf(b), 1); (back ? p.hand : G.bin).push(c); p.people += k.people;
    ev(G, 'raze', s, { c, id: k.id, n: k.people, crates: b.cr, home: !!back, w }); gain(G, s, 'coins', has(G, p, 'windowbox'), 'windowbox');
    if (!G.noAb) push(p, k.lost.filter(d => d[0] !== 'home').map(d => d[0] === 'refund' ? ['coins', d[1] * b.cr] : d), k.id, null);
  }
  function gone(G, s, w) { if (total(G, s) > 0) return; const p = G.p[s]; p.out = true; p.q = []; p.ask = null; ev(G, 'out', s, { w }); }
  const ability = (G, p, a) => { const L = []; for (const id of ORDER[a]) if (!id) L.push({ d: ACT[a].do, w: a }); else if (!G.noAb) for (const b of p.b) if (G.k[b.c] === id) L.push({ d: K[id].on[a], w: id, b: b.c }); return L; };

  // ---- the steps. t = {d: [step, ...], w: why, b: building}. A step may end in a question (ask). ----
  const DO = {
    coins: (G, s, t) => gain(G, s, 'coins', t.d[1], t.w), meals: (G, s, t) => gain(G, s, 'meals', t.d[1], t.w), people: (G, s, t) => gain(G, s, 'people', t.d[1], t.w),
    losecoins: (G, s, t) => drop(G, s, 'coins', t.d[1], t.w), losemeals: (G, s, t) => drop(G, s, 'meals', t.d[1], t.w),
    draw: (G, s, t) => draw(G, s, t.d[1], t.w),
    discard(G, s, t) { if (t.d[1] > 1) push(G.p[s], [['discard', t.d[1] - 1]], t.w); return { k: 'discard' }; },
    crates(G, s, t) { if (t.d[1] > 1) push(G.p[s], [['crates', t.d[1] - 1]], t.w); return { k: 'place' }; },
    here(G, s, t) { if (at(G.p[s], t.b)) crate(G, s, t.b, t.d[1], t.w); },
    losecrate: () => ({ k: 'losecrate' }), empty: () => ({ k: 'place', empty: true }), shift: () => ({ k: 'move', may: true }), tidy: () => ({ k: 'move', up: true }),
    lose(G, s, t) {
      const p = G.p[s], n = t.d[1]; if (!(n > 0)) return;
      if (p.people >= n || !p.b.length) { const m = drop(G, s, 'people', n, t.w); if (m < n) { ev(G, 'short', s, { n: n - m, w: t.w }); p.people = 0; } return gone(G, s, t.w); }
      p.q.push(t); return { k: 'raze', n };
    },
    act(G, s, t) { const p = G.p[s], a = t.d[1]; ev(G, 'act', s, { act: a, w: t.w }); for (const x of ability(G, p, a).reverse()) push(p, x.d, x.w, x.b); },
    work(G, s) { const p = G.p[s]; if (!p.hand.length) draw(G, s, has(G, p, 'bigear'), 'bigear'); return { k: 'work' }; }, any: () => ({ k: 'work', any: true }),
    may: (G, s, t) => ({ k: 'may', res: t.d[1], n: t.d[2], then: t.d[3], or: t.d[4] || [], home: (t.d[5] || {}).home }),
    pick: (G, s, t) => ({ k: 'pick', of: t.d[1] }), favour: () => ({ k: 'favour' }),
    build(G, s, t) { const o = t.d[1] || {}; return { k: 'build', min: o.min || 0, max: o.max ?? 99, may: !!o.opt }; },
    pay(G, s, t) { // Turnip Field: meals count as coins, in any mix
      const p = G.p[s], n = t.d[1]; if (!n) return; const lo = Math.max(0, n - p.coins), hi = has(G, p, 'turnips') ? Math.min(p.meals, n) : 0; if (hi > lo) return { k: 'mix', n, lo, hi }; pay(G, s, n, hi && lo, t.w);
    },
    raise(G, s, t) {
      const p = G.p[s], c = t.d[1], k = kind(G, c), old = p.b.map(b => b.c); p.b.push({ c, cr: 0 }); ev(G, 'build', s, { c, id: k.id, n: k.people }); if (G.noAb) return;
      const mine = id => old.filter(x => G.k[x] === id); for (const d of mine('dock')) crate(G, s, c, 1, 'dock');
      const L = [...(k.play.length ? [{ d: k.play, w: k.id, b: c }] : []), ...mine('sunroof').map(b => ({ d: [['sun']], w: 'sunroof', b })), ...mine('arrivals').map(b => ({ d: [['may', 'coins', 3, [['pick', [[['favour']], [['people', 3]]]]]]], w: 'arrivals', b }))];
      if (L.length) push(p, [['order', L]], k.id);
    },
    order(G, s, t) { const L = t.d[1]; if (L.length > 1) return { k: 'order', of: L }; push(G.p[s], L[0].d, L[0].w, L[0].b); },
    sun(G, s, t) { const b = at(G.p[s], t.b); if (b) gain(G, s, 'people', b.cr >> 1, 'sunroof'); },
    idea(G, s, t) { const id = t.d[1]; if (G.ideas[id]) { G.ideas[id]--; add(G, s, make(G, id), t.w); } else ev(G, 'none', s, { id, w: t.w }); },
    helper: (G, s, t) => addHelper(G, s, t.w), mishap: (G, s, t) => addMishap(G, s, t.w),
    echo: () => ({ k: 'echo' }), again: () => ({ k: 'again' }), sell: () => ({ k: 'sell', may: true }), mince: () => ({ k: 'mince' }), bury: () => ({ k: 'bury', may: true }), foreman: () => ({ k: 'foreman' }), pass: () => ({ k: 'pass' }), window: () => ({ k: 'window' }),
    pertwo: (G, s, t) => gain(G, s, 'people', G.p[s].b.length >> 1, t.w), percrate(G, s, t) { const b = at(G.p[s], t.b); if (b) gain(G, s, 'coins', b.cr, t.w); },
    tin: (G, s, t) => gain(G, s, 'coins', G.p[s].coins ? 2 : 5, t.w), rich(G, s, t) { if (G.p[s].coins >= 10) gain(G, s, 'people', 2, t.w); },
    count(G, s, t) { const p = G.p[s], [, what, per, res] = t.d, n = { crated: () => p.b.filter(b => b.cr).length, plans: () => p.hand.length, coins: () => p.coins, digs: () => does(G, p, 'dig') }[what](); gain(G, s, res, Math.floor(n / per), t.w); },
    perplan: (G, s, t) => drop(G, s, 'coins', G.p[s].hand.length, t.w),
    tax(G, s, t) { const p = G.p[s], half = r => ['lose' + r, p[r] >> 1]; if (p.coins !== p.meals) push(p, [half(p.coins > p.meals ? 'coins' : 'meals')], t.w); else if (p.coins > 1) return { k: 'pick', of: [[half('coins')], [half('meals')]] }; },
    bit(G, s, t) { const p = G.p[s]; push(p, [...(does(G, p, 'study') ? [['draw', 1]] : []), ...(does(G, p, 'stock') ? [['crates', 1]] : []), ...(does(G, p, 'grow') ? [['meals', 2]] : []), ...(does(G, p, 'dig') ? [] : [['losecoins', 2]])], t.w); },
    poor(G, s, t) { if (G.p[s].coins < 5) gain(G, s, 'coins', 3, t.w); }, quiet(G, s, t) { if (G.p[s].b.length <= 4) push(G.p[s], [['draw', 1], ['meals', 2]], t.w); },
    promises(G, s, t) { if (G.p[s].hand.length > G.p[s].b.length) gain(G, s, 'people', 3, t.w); }, showoff(G, s, t) { const p = G.p[s]; if (crates(p) >= 6 || p.hand.length >= 6 || p.b.length >= 6) gain(G, s, 'coins', 3, t.w); },
    late(G, s, t) { push(G.p[s], [['may', 'coins', G.p[s].b.length, [['build', {}]]]], t.w); },
    razeor: (G, s, t) => ({ k: 'may', res: 'raze', n: 1, then: [], or: [['lose', t.d[1]]] }),
    fewmeals(G, s, t) { if (G.p[s].meals < t.d[1]) push(G.p[s], [['lose', t.d[2]]], t.w); }, fullhand(G, s, t) { if (G.p[s].hand.length >= t.d[1]) push(G.p[s], [['discard', 1]], t.w); },
    piler: (G, s, t) => t.d[1] > 0 ? { k: 'piler', n: t.d[1] } : null, oops: (G, s, t) => ({ k: 'oops', n: t.d[1] }),
    forms(G, s, t) { if (has(G, G.p[s], 'shredder')) ev(G, 'saved', s, { by: 'shredder', w: t.w }); else push(G.p[s], [['draw', 1], ['discard', 2]], t.w); },
    dinner(G, s, t) {
      const p = G.p[s], glass = has(G, p, 'glassgardens'), need = p.b.filter(b => G.k[b.c] !== 'banner' && !(glass && b.cr)).length, paid = drop(G, s, 'meals', need, t.w);
      if (need > paid) push(p, [['lose', need - paid]], t.w); else { gain(G, s, 'people', 2, t.w); gain(G, s, 'people', 3 * has(G, p, 'copybooth'), 'copybooth'); }
    },
    alone(G, s, t) { const p = G.p[s]; gain(G, s, 'people', 3 * sym(G, p, 'good'), t.w); push(p, [['lose', 3 * sym(G, p, 'bad')]], t.w); }
  };
  function pay(G, s, n, meals, w) { drop(G, s, 'meals', meals, w); drop(G, s, 'coins', n - meals, w); }

  // ---- questions: legal(G, seat) is the list of all answers, act(G, seat, answer) gives one ----
  // {a:'drawer', c} is in every list while a Drawer of Ideas holds a crate: that ability works at any time.
  function legal(G, s) {
    const p = G.p[s], q = p.ask, L = []; if (!q || G.over) return L; const no = () => L.push({ a: 'no' }), from = (f = () => true) => { for (const b of p.b) if (b.cr && f(b)) L.push({ a: 'crate', c: b.c }); }, hand = a => { for (const c of p.hand) L.push({ a, c }); };
    switch (q.k) {
      case 'work': if (!(G.noBuild && !q.any) && buildable(G, p, {}).length) L.push({ a: 'act', act: 'build' }); if (p.b.length) L.push({ a: 'act', act: 'stock' }); for (const act of ['dig', 'grow', 'study']) L.push({ a: 'act', act }); break;
      case 'build': for (const c of buildable(G, p, q)) L.push({ a: 'build', c }); if (q.may) no(); break;
      case 'discard': case 'foreman': case 'pass': hand(q.k); break;
      case 'place': for (const b of p.b) if (!q.empty || !b.cr) L.push({ a: 'place', c: b.c }); break;
      case 'losecrate': from(); break;
      case 'move': for (const x of p.b) if (x.cr) for (const y of p.b) if (x !== y && (!q.up || y.cr > x.cr)) L.push({ a: 'move', c: x.c, to: y.c }); if (q.may) no(); break;
      case 'raze': for (const b of p.b) L.push({ a: 'raze', c: b.c }); break;
      case 'may': {
        const b = at(p, q.b), n = q.n;
        if (q.res === 'coins' ? funds(G, p) >= n : q.res === 'meals' || q.res === 'mealsOrPlan' ? p.meals >= n : q.res === 'here' ? b && b.cr : q.res === 'people' && total(G, s) >= n) L.push({ a: 'yes' });
        if (q.res === 'crate') from(); if (q.res === 'plan' && p.hand.length >= n || q.res === 'mealsOrPlan') hand('plan'); if (q.res === 'raze') for (const x of p.b) L.push({ a: 'raze', c: x.c }); no(); break;
      }
      case 'pick': case 'order': q.of.forEach((_, i) => L.push({ a: 'pick', i })); break;
      case 'favour': for (const c of p.fav) L.push({ a: 'favour', c }); break;
      case 'mix': for (let n = q.lo; n <= q.hi; n++) L.push({ a: 'meals', n }); break;
      case 'echo': for (const b of p.b) if (kind(G, b.c).play.length && G.k[b.c] !== 'echo') L.push({ a: 'echo', c: b.c }); break;
      case 'again': for (const b of p.b) if (Object.keys(kind(G, b.c).on).length) L.push({ a: 'again', c: b.c }); break;
      case 'sell': case 'piler': from(); no(); break;
      case 'oops': if (has(G, p, 'spareparts')) from(b => G.k[b.c] === 'spareparts'); no(); break;
      case 'mince': for (let n = 0; n <= p.coins; n++) L.push({ a: 'coins', n }); break;
      case 'bury': hand('bury'); if (p.under.length) L.push({ a: 'unbury' }); no(); break;
      case 'window': no();
    }
    if (!G.noAb) for (const b of p.b) if (b.cr && G.k[b.c] === 'drawer') L.push({ a: 'drawer', c: b.c }); return L;
  }
  const spend = (G, s, c, w) => { at(G.p[s], c).cr--; ev(G, 'spend', s, { c, id: G.k[c], w }); };
  const ANSWER = { // (G, s, p, q = question, x = answer)
    work(G, s, p, q, x) { if (!q.any) p.acts.push(x.act); if (x.act === 'build') ev(G, 'act', s, { act: 'build', w: q.w }); push(p, [x.act === 'build' ? ['build', {}] : ['act', x.act]], q.w); },
    build(G, s, p, q, x) { if (x.a === 'no') return; const L = p.first.length ? p.first : p.hand, n = price(G, p, x.c); L.splice(L.indexOf(x.c), 1); push(p, [['pay', n], ['raise', x.c]], G.k[x.c]); },
    discard: (G, s, p, q, x) => toss(G, s, x.c, q.w), place: (G, s, p, q, x) => crate(G, s, x.c, 1, q.w), losecrate: (G, s, p, q, x) => spend(G, s, x.c, q.w),
    foreman(G, s, p, q, x) { p.hand.splice(p.hand.indexOf(x.c), 1); p.first.push(x.c); ev(G, 'first', s, { w: q.w }); }, pass(G, s, p, q, x) { p.hand.splice(p.hand.indexOf(x.c), 1); p.pass = x.c; },
    move(G, s, p, q, x) { if (x.a === 'no') return; at(p, x.c).cr--; at(p, x.to).cr++; ev(G, 'move', s, { c: x.c, to: x.to, w: q.w }); }, raze: (G, s, p, q, x) => raze(G, s, x.c, q.w),
    may(G, s, p, q, x) {
      if (x.a === 'no') { ev(G, 'no', s, { w: q.w }); return push(p, q.or, q.w, q.b); } const pre = []; push(p, q.then, q.w, q.b);
      if (x.a === 'crate') spend(G, s, x.c, q.w); else if (x.a === 'plan') { toss(G, s, x.c, q.w); if (q.res === 'plan' && q.n > 1) pre.push(['discard', q.n - 1]); } else if (x.a === 'raze') raze(G, s, x.c, q.w, q.home);
      else if (q.res === 'coins') pre.push(['pay', q.n]); else if (q.res === 'here') spend(G, s, q.b, q.w); else if (q.res === 'people') pre.push(['lose', q.n]); else drop(G, s, 'meals', q.n, q.w);
      push(p, pre, q.w, q.b);
    },
    pick: (G, s, p, q, x) => push(p, q.of[x.i], q.w, q.b), order(G, s, p, q, x) { const y = q.of[x.i], rest = q.of.filter((_, i) => i !== x.i); push(p, [['order', rest]], q.w); push(p, y.d, y.w, y.b); },
    favour(G, s, p, q, x) { p.fav.splice(p.fav.indexOf(x.c), 1); add(G, s, x.c, q.w); }, mix: (G, s, p, q, x) => pay(G, s, q.n, x.n, q.w),
    echo(G, s, p, q, x) { const k = kind(G, x.c); ev(G, 'echo', s, { c: x.c, id: k.id, w: q.w }); push(p, k.play, k.id, x.c); }, again(G, s, p, q, x) { const k = kind(G, x.c); ev(G, 'echo', s, { c: x.c, id: k.id, w: q.w }); push(p, Object.values(k.on)[0], k.id, x.c); },
    sell(G, s, p, q, x) { if (x.a === 'no') return; spend(G, s, x.c, q.w); gain(G, s, 'coins', 2, q.w); push(p, [['sell']], q.w); }, piler(G, s, p, q, x) { if (x.a === 'no') return push(p, [['lose', q.n]], q.w); spend(G, s, x.c, q.w); push(p, [['piler', q.n - 2]], q.w); },
    oops(G, s, p, q, x) { if (x.a === 'no') return push(p, [['lose', q.n]], q.w); spend(G, s, x.c, q.w); ev(G, 'saved', s, { by: 'spareparts', w: q.w }); },
    mince(G, s, p, q, x) { drop(G, s, 'coins', x.n, q.w); gain(G, s, 'meals', x.n, q.w); },
    bury(G, s, p, q, x) { if (x.a === 'bury') { p.hand.splice(p.hand.indexOf(x.c), 1); p.under.push(x.c); ev(G, 'bury', s, { w: q.w }); } else if (x.a === 'unbury') { const n = p.under.length; while (p.under.length) toss(G, s, p.under[0], q.w, p.under); gain(G, s, 'coins', 8 * n, q.w); } }, window() { }
  };
  function answer(G, s, x) {
    const p = G.p[s], q = p.ask;
    if (x.a === 'drawer') { spend(G, s, x.c, 'drawer'); draw(G, s, 1, 'drawer'); p.ask = null; put(G, s, q); } // same question again, with the new plan
    else { p.ask = null; ANSWER[q.k](G, s, p, q, x); }
    run(G, s);
  }
  function put(G, s, q) { // ask, unless there is nothing to choose
    const p = G.p[s]; p.ask = q; const L = legal(G, s), core = L.filter(x => x.a !== 'drawer'), free = L.length > core.length;
    if (!core.length) p.ask = null; else if (core.length === 1 && (core[0].a !== 'no' ? !free : !(free && (q.k === 'window' || HANDY.includes(q.k) || HANDY.includes(q.res))))) { p.ask = null; ANSWER[q.k](G, s, p, q, core[0]); }
  }
  function run(G, s) { const p = G.p[s]; while (p.q.length && !p.ask) { const t = p.q.pop(), q = DO[t.d[0]](G, s, t); if (q && q.k) put(G, s, { ...q, w: t.w, b: t.b }); } }

  // ---- the Agenda ----
  function flip(G) {
    if (!G.deck.length) { G.deck = shuffle(G, G.disc); G.disc = []; G.shuffles++; G.doors = G.nobuild = false; G.p.forEach(p => p.acts = []); ev(G, 'shuffle', null, { n: G.deck.length }); }
    const c = G.card = G.deck.pop(), k = kind(G, c), own = G.own[c]; G.disc.push(c); G.up[c] = 1; G.turn++; ev(G, 'flip', own ?? null, { c, id: k.id, turn: G.turn });
    if (k.id === 'shift') { G.noAb = G.doors; G.noBuild = G.nobuild; G.doors = G.nobuild = false; }
    const most = Math.max(...G.p.map(p => p.b.length)), once = { doors: () => G.doors = true, nobuild: () => G.nobuild = true, helper1: () => G.late.push('helper'), mishap1: () => G.late.push('mishap'), rule: () => G.late.push('rule'), end: () => G.end = true }, each = [];
    for (const d of k.do) once[d[0]] ? once[d[0]]() : each.push(d[0] === 'bouncer' ? ['lose', most] : d);
    G.p.forEach((p, s) => { if (own === undefined || own === s) { push(p, [...(PEEK.includes(k.id) ? [['window']] : []), ...(k.lose ? [['lose', k.lose]] : []), ...each], k.id); run(G, s); } });
  }
  function close(G) { // everybody is done with the card
    const w = G.k[G.card], n = G.seats, give = G.p.map(p => p.pass); G.p.forEach((p, s) => { delete p.pass; const c = give[(s + n - 1) % n]; if (c !== undefined) { p.hand.push(c); ev(G, 'passed', s, { from: (s + n - 1) % n, w }); } });
    for (const x of G.late) if (x === 'helper') addHelper(G, null, w); else if (x === 'mishap') addMishap(G, null, w); else if (G.rules.length) add(G, null, make(G, G.rules.pop()), w, true);
    G.late = []; if (G.add.length) { G.deck.push(...shuffle(G, G.add)); G.add = []; } G.noAb = G.noBuild = false;
    if (G.end || G.p.some(p => p.out)) {
      const people = G.p.map((_, s) => total(G, s)), top = Math.max(...people); G.over = { why: G.end ? 'readme' : 'out', people, win: G.seats === 1 ? (G.end ? [0] : []) : top ? people.flatMap((v, s) => v === top ? [s] : []) : [] };
      if (G.seats === 1) { G.over.mishap = G.mishap; G.over.extra = G.extra; } ev(G, 'end', null, G.over);
    }
  }
  function settle(G) { while (!G.over) { if (G.card !== null) { if (G.p.some(p => p.ask)) return G; close(G); if (G.over) return G; } flip(G); } return G; }
  const same = (x, y) => x.a === y.a && x.c === y.c && x.to === y.to && x.i === y.i && x.n === y.n && x.act === y.act;
  function act(G, s, x) { if (!legal(G, s).some(y => same(x, y))) throw new Error('not allowed: ' + JSON.stringify(x)); answer(G, s, x); return settle(G); }
  const asked = G => G.p.flatMap((p, s) => p.ask ? [s] : []);

  // What seat s may know: its own cards, everything open, and which cards went round in the Agenda. Closed cards are only counted. No randomness, no events.
  function view(G, s) {
    const o = i => { const p = G.p[i], { people, coins, meals, acts, out } = p, me = i === s; return { people, coins, meals, acts: acts.slice(), out, b: p.b.map(b => ({ ...b })), fav: p.fav.slice(), hand: me ? p.hand.slice() : p.hand.length, under: me ? p.under.slice() : p.under.length, first: me ? p.first.slice() : p.first.length }; };
    const p = G.p[s], P = G.p.map((_, i) => o(i)), k = {}, see = c => k[c] = G.k[c]; for (const q of P) { q.b.forEach(b => see(b.c)); q.fav.forEach(see); } [...P[s].hand, ...P[s].under, ...P[s].first, ...G.bin].forEach(see);
    const tell = c => ({ id: G.up[c] ? G.k[c] : '?' + kind(G, c).kind, own: G.own[c] }), by = (x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : (x.own || 0) - (y.own || 0);
    return { seat: s, seats: G.seats, long: G.long, turn: G.turn, shuffles: G.shuffles, card: G.card === null ? null : G.k[G.card], p: P, k, size: G.k.length, bin: G.bin.slice(), plans: G.plans.length, disc: G.disc.map(tell), left: G.deck.map(tell).sort(by), add: G.add.map(tell), late: G.late.slice(), end: !!G.end,
      doors: G.doors, nobuild: G.nobuild, noAb: G.noAb, noBuild: G.noBuild, mishap: G.mishap, extra: G.extra, ideas: { ...G.ideas }, ask: p.ask ? JSON.parse(JSON.stringify(p.ask)) : null, q: JSON.parse(JSON.stringify(p.q)), legal: legal(G, s) };
  }
  // A whole state that fits what the seat knows; everything closed is filled in by lot. For the rivals' practice games.
  function guess(v, seed) {
    const G = { v: 1, rng: seed | 0, seats: v.seats, long: v.long, k: [], p: [], ev: [], mute: true, turn: v.turn, shuffles: v.shuffles, mishap: v.mishap, extra: v.extra, add: [], late: v.late.slice(), end: v.end, doors: v.doors, nobuild: v.nobuild, noAb: v.noAb, noBuild: v.noBuild, over: null, own: {}, up: {}, ideas: { ...v.ideas }, bin: v.bin.slice() };
    for (let i = 0; i < v.size; i++) G.k.push(v.k[i] || null); const rest = kd => copies(of(kd)), plans = rest('building'), helpers = rest('helper'), rules = rest('rule');
    const out = (L, id) => { const i = L.indexOf(id); if (i >= 0) L.splice(i, 1); }; for (const c in v.k) out(plans, v.k[c]); for (const t of v.q) if (t.d[0] === 'raise') { G.k[t.d[1]] = t.w; out(plans, t.w); }
    for (const x of [...v.disc, ...v.left, ...v.add]) { out(helpers, x.id); out(rules, x.id); } [plans, helpers, rules].forEach(L => shuffle(G, L)); G.helpers = helpers; G.rules = rules;
    const real = x => { const c = make(G, x.id === '?helper' ? helpers.pop() : x.id === '?rule' ? rules.pop() : x.id); if (x.own !== undefined) G.own[c] = x.own; return c; }, deal = n => Array.from({ length: Math.min(n, plans.length) }, () => make(G, plans.pop()));
    G.disc = v.disc.map(real); G.deck = shuffle(G, v.left.map(real)); G.add = v.add.map(real); G.card = v.card === null ? null : make(G, v.card);
    G.p = v.p.map((o, i) => { const p = { ...o, acts: [], fav: o.fav.slice(), b: o.b.map(b => ({ ...b })), q: [], ask: null }; for (const a of ['hand', 'under', 'first']) p[a] = i === v.seat ? o[a].slice() : deal(o[a]); p.fav.forEach(c => G.own[c] = i); return p; });
    G.plans = plans.map(id => make(G, id)); G.p[v.seat].ask = JSON.parse(JSON.stringify(v.ask)); G.p[v.seat].q = JSON.parse(JSON.stringify(v.q)); return G;
  }
  const API = { K, ACT, MISHAPS, CD, newGame, legal, act, asked, view, guess, total: (G, s) => total(G, s), price: (G, s, c) => price(G, G.p[s], c), priceOf: price, drain, inner: { answer, reply: (G, s, x) => { answer(G, s, x); return settle(G); }, run, settle, flip, close, push, make, raze, buildable, funds, ORDER, DO, ANSWER, shuffle } };
  if (node) module.exports = API; else root.DSDEngine = API;
})(this);
