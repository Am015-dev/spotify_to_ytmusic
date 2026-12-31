// Shared by the boxes with a raccoon the game runs (x3 to x8): its place at the table, its eight cards, and the moves they share.
// One such box at a time, with the base box only. State: G.x.npc = {id, i: its raccoon, s: its card pile, chair, front, gone}.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, I = E.inner, { rnd, shuffle, ev, meet, hitBy, gain, range } = I;
  const sum = (G, L) => L.reduce((a, t) => a + G.tok[t].v, 0), tok = (G, k, v, seen = []) => G.tok.push({ k, v, seen }) - 1, card = (G, o) => G.c.push(o) - 1;
  const car = (G, c) => Math.max(0, Math.min(G.train.length - 1, c));
  const others = (G, i) => range(G.b.length).filter(j => j !== i && !G.b[j].out);
  const here = (G, i) => others(G, i).filter(j => G.b[j].car === G.b[i].car && G.b[j].roof === G.b[i].roof);
  const nothing = (G, b, k, why) => ev(G, 'nothing', { b, k, why });
  // which way most of something is: front (-1) on a tie
  const way = (G, i, w) => { let f = 0, r = 0; G.train.forEach((_, c) => { if (c < G.b[i].car) f += w(c); else if (c > G.b[i].car) r += w(c); }); return r > f ? 1 : -1; };
  const crowd = (G, i) => c => others(G, i).filter(j => G.b[j].car === c).length;
  function go(G, i, to) { const b = G.b[i], from = b.car; to = car(G, to); if (to === from) return nothing(G, i, 'dash', E.WHY.edge); b.car = to; ev(G, 'dash', { b: i, from, to, roof: b.roof }); meet(G, i); }
  function floor(G, i, roof) { const b = G.b[i]; if (b.roof === roof) return; b.roof = roof; ev(G, 'climb', { b: i, car: b.car, roof }); meet(G, i); }
  const pickBy = (G, L, order) => { for (const k of order) { const m = L.filter(t => G.tok[t].k === k); if (m.length) return m[Math.floor(rnd(G) * m.length)]; } };
  const loot = (G, b) => G.train[b.car][b.roof ? 'on' : 'in'];
  function rob(G, i, order) {
    const L = loot(G, G.b[i]), t = pickBy(G, L, order); if (t === undefined) return nothing(G, i, 'grab', E.WHY.grab);
    L.splice(L.indexOf(t), 1); gain(G, i, t); ev(G, 'grab', { b: i, tok: t, k: G.tok[t].k, car: G.b[i].car, roof: G.b[i].roof }); return t;
  }
  function lose(G, j, order) { // one piece of loot falls where j stands
    const x = G.b[j], t = pickBy(G, x.loot, order); if (t === undefined) return ev(G, 'nodrop', { b: j, why: 'has no loot to drop' });
    x.loot.splice(x.loot.indexOf(t), 1); loot(G, x).push(t); ev(G, 'drop', { b: j, tok: t, k: G.tok[t].k, car: x.car, roof: x.roof });
  }
  function move(G, j, to, why, by) { const x = G.b[j]; x.car = to; ev(G, 'slide', { b: j, to, why }); meet(G, by); }
  function punchAll(G, i, order) { // everybody here: drop by this order, then one car towards the tail
    const L = here(G, i); if (!L.length) return nothing(G, i, 'shove', E.WHY.shove);
    for (const j of L) { ev(G, 'shove', { b: i, at: j, to: car(G, G.b[j].car + 1) }); lose(G, j, order); if (G.b[j].car < G.train.length - 1) move(G, j, G.b[j].car + 1, 'shoved', i); }
  }
  // the Inspector walks one car away from car c (over it: to the front, at the engine to the back); at the end of the train he stays
  function shoo(G, i, c) {
    const f = G.insp, to = f < c || f === c && f ? f - 1 : f + 1; if (to < 0 || to >= G.train.length) return nothing(G, i, 'whistle', E.WHY.edge);
    G.insp = to; ev(G, 'inspector', { b: i, from: f, to, why: 'whistle' }); meet(G, i);
  }
  // every raccoon in sight gets a card. o.neutral: tickets when the corks are gone; o.push: the target slides on
  function popAll(G, i, o = {}) {
    const b = G.b[i], L = I.inSight(G, i); if (!L.length) return nothing(G, i, 'pop', E.WHY.pop); if (!b.corks.length && !(o.neutral && G.tickets.length)) return nothing(G, i, 'pop', E.WHY.corks);
    for (const j of L) {
      const c = b.corks.length ? b.corks.pop() : o.neutral ? G.tickets.pop() : undefined; if (c === undefined) break;
      const x = G.b[j]; hitBy(G, j, c, i); ev(G, 'pop', { b: i, at: j, left: b.corks.length, ceiling: x.car === b.car }); if (o.then) o.then(G, i, j);
    }
  }

  // def: {id, fig (a figure of its own; without it one of the six nobody plays), name, about, cards: [[own, how many, base kind for its picture]], bags (start bags of 250), play(G,i,own), bonus(G,i)->crumbs, win(G,res), ...hooks}
  function npc(def) {
    const X = G => G.x.npc;
    return E.box({ ...def, npc: true,
      setup(G, o) {
        if (G.boxes.length > 1) throw new Error(def.name + ' rides with the base box only');
        const n = G.seats, i = G.b.length, free = E.WHO.filter(w => !G.b.some(b => b.who === w)); if (!def.fig && !free.length) throw new Error('no raccoon figure left for ' + def.name);
        const b = { who: def.fig || (f => f.includes(def.like) ? def.like : f[0])(shuffle(G, free)), npc: def.id, seat: n, car: G.train.length - 1 - n % 2, roof: false, loot: [], corks: [], hit: 0 }; G.b.push(b); b.corks = range(def.corks || E.T.corks).map(() => card(G, { k: 'cork', b: i }));
        const deck = def.cards.flatMap(([own, k, base]) => range(k).map(() => card(G, { k: base, own, b: i, s: n })));
        G.p.push({ deck: shuffle(G, deck), hand: [], disc: [], first: false }); G.x.npc = { id: def.id, i, s: n, chair: G.first, front: [], gone: [] };
        for (let j = 0; j < (def.bags === undefined ? 1 : def.bags); j++) { b.loot.push(tok(G, 'bag', E.T.startBag, [n])); }
        if (def.ready) def.ready(G, i, o);
      },
      roundStart(G) { // the raccoon sits to the first player's right of the first round, and keeps that chair
        const x = X(G), ring = range(G.seats); ring.splice(x.chair, 0, x.s); const at = ring.indexOf(G.first), card = E.RC[G.rounds[G.round]]; G.seq = []; x.turns = 0;
        card.signs.split('').forEach((sign, t) => { for (let k = 0; k < ring.length; k++) { const s = ring[(at + (sign === 'R' ? ring.length - k : k)) % ring.length]; for (let j = 0; j < (sign === 'D' ? 2 : 1); j++) G.seq.push({ s, t, sign }); } });
        if (def.round) def.round(G, x.i);
      },
      turn(G) {
        const x = X(G), q = G.seq[G.at], P = G.p[x.s]; if (q.s !== x.s) return false;
        if (!P.deck.length) { P.deck = shuffle(G, P.disc); P.disc = []; } if (!P.deck.length) return true;
        const c = P.deck.pop(), down = q.sign === 'T' || !!def.hidden && !x.turns; x.turns++; G.stack.push({ c, s: x.s, t: q.t, down }); ev(G, 'play', { s: x.s, t: q.t, down, why: down ? 'tunnel' : 'open', auto: c, ...(down ? {} : { k: G.c[c].k, b: x.i }) }); return true;
      },
      step(G, st) {
        const x = X(G); if (st.s !== x.s) return def.other ? def.other(G, st) : false;
        if (x.front.length >= 3) { x.gone.push(...x.front.splice(0, 3)); ev(G, 'npc', { b: x.i, say: `Three corks stop ${def.name}: plan lost.` }); }
        else def.play(G, x.i, G.c[st.c].own); return true;
      },
      hit(G, i, c, by) { if (!G.b[i].npc) return false; X(G).front.push(c); return true; },
      roundEnd(G) { const P = G.p[X(G).s]; P.deck.push(...P.disc); P.disc = []; if (def.after) def.after(G, X(G).i); },
      score(G, res) {
        const x = X(G), b = G.b[x.i], me = res.npc = { id: def.id, name: def.name, crumbs: (b.tip || 0) + sum(G, b.loot) + (def.bonus ? def.bonus(G, x.i) : 0), hits: b.hit };
        if (def.win) return def.win(G, res, me);
        return richest(res, me);
      },
      value(G, me, v) { v -= .35 * sum(G, G.b[X(G).i].loot); return def.value ? def.value(G, me, v) : v; },   // the computer players watch its loot like a rival's
      check(G) { const x = X(G); return { cards: [...x.front, ...x.gone, ...(def.held ? def.held(G) : [])], loot: def.stock ? def.stock(G) : [] }; }
    });
  }
  function richest(res, me) { // the game's raccoon against the seats: most crumbs, then fewest corks and tickets taken
    const W = res.winners, top = W.length ? res.seats[W[0]].crumbs : -1, hits = W.length ? res.seats[W[0]].hits : Infinity;
    if (me.crumbs > top || me.crumbs === top && me.hits < hits) { res.winners = []; res.npcWins = true; } else if (me.crumbs === top && me.hits === hits) res.npcWins = true; return res;
  }
  const API = { npc, richest, sum, tok, card, car, others, here, nothing, way, crowd, go, floor, pickBy, loot, rob, lose, move, punchAll, popAll, shoo }; if (node) module.exports = API; else root.CRNpc = API;
})(this);
