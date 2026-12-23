// Ochre Horizon, rules of the extra cards (box x1) that no other box has: machines that hold cards, a second company, bell towers, a camp that moves,
// a court case, two actions at once. engine.js calls these tables by name: op (a step runs), can (is it possible), ask (a question: its moves, and the answer),
// per (counts), req (conditions), swap (an amount was chosen), and a few moments: placed, hurt, dusk, score.
(function (root) {
  var OH = root.OH || (typeof module !== 'undefined' ? require('./engine.js') : null);
  OH.more(function (E) {
    var G = function () { return OH.G; }, CARDS = OH.CARDS, CORPS = OH.CORPS, MAP = OH.MAP, MODEL = ['building', 'space'];
    function pend(p, h, d) { G().pending = { p: p, h: h, d: d }; }
    function free(s) { var S = E.sp(s), g = G(); return !S.ocean && !S.reserved && !g.tiles[s] && g.claims[s] === undefined && (g.camp || {})[s] === undefined; }
    function campOf(id) { var c = G().camp || {}; return Object.keys(c).filter(function (s) { return c[s] === id; })[0]; }
    function steps(id) { var at = campOf(id); return at ? E.sp(at).adj.filter(free) : []; }
    function bare() { var t = G().tiles; return Object.keys(t).filter(function (s) { return t[s].t === 'city' && !t[s].spire && !E.sp(s).sister; }); }
    function gardens(p) { var t = G().tiles; return Object.keys(t).filter(function (s) { return t[s].t === 'greenery' && t[s].o === p; }); }
    function tuckable(p) { return G().pl[p].hand.filter(function (id) { return CARDS[id].tags.some(function (t) { return MODEL.indexOf(t) >= 0; }); }); }
    function events(p) { return G().pl[p].played.filter(function (id) { var c = CARDS[id]; return c.type === 'event' && !(c.play || []).some(function (o) { return o.op === 'tile' && o.t === 'special'; }); }); }
    function projects(p) { return Object.keys(OH.STD).filter(function (k) { return k !== 'sell' && OH.stdOk(p, k); }); }
    function whoElse(p) { return (G().pl[p].hurt || []).filter(function (q) { return q !== p; }); }
    function pile(p) { return (G().corpPile || []).slice(-4).filter(function (k) { return OH.cash(p) + CORPS[k].mc >= 42; }); }
    function list(h) { return function (p, d) { return d.list.map(function (id) { return { t: h, id: id }; }).concat(d.may ? [{ t: h, id: null }] : []); }; }
    // a question that is answered by one thing of a list
    function pick(h, f) { return { moves: list(h), go: function (p, m, d, P) { if (!(d.may && m.id === null) && d.list.indexOf(m.id) < 0) return false; G().pending = null; if (m.id !== null) f(p, m.id, d, P); return true; } }; }
    // a question that is answered by a space of the map
    function touch(h, f) { return { moves: function (p, d) { return d.spaces.map(function (s) { return { t: h, s: s }; }).concat(d.may ? [{ t: h, s: null }] : []); }, go: function (p, m, d, P) { if (!(d.may && m.s === null) && d.spaces.indexOf(m.s) < 0) return false; G().pending = null; if (m.s !== null) f(p, m.s, d, P); return true; } }; }
    var may = function (l) { return { op: 'choose', opts: [l, [{ op: 'nothing' }]] }; };
    return {
      per: {
        kinds: function (p) { return E.goalMetric(p, 'tagKinds'); }, hand: function (p) { return G().pl[p].hand.length; },
        shore: function (p) { var g = G(); return MAP.order.filter(function (s) { var T = g.tiles[s]; return T && T.o === p && (T.t === 'city' || T.t === 'special') && E.sp(s).adj.some(function (a) { return g.tiles[a] && g.tiles[a].t === 'ocean'; }); }).length; }
      },
      req: {
        hurt: function (p) { return whoElse(p).length > 0; },
        eaten: function (p) { return G().pl.some(function (Q, q) { return q !== p && Q.eaten; }); },
        resKinds: function (p, n) { return E.goalMetric(p, 'resKinds') >= n; },
        shoreCity: function (p, w) { var g = G(); return MAP.order.some(function (s) { var T = g.tiles[s]; return T && T.t === 'city' && (w === 'any' || T.o === p) && E.sp(s).adj.some(function (a) { return g.tiles[a] && g.tiles[a].t === 'ocean'; }); }); }
      },
      can: {
        tuck: function (p) { return tuckable(p).length > 0; }, tuckmore: function (p) { return Object.keys(G().pl[p].tuck || {}).length > 0; }, wattlook: function (p) { return G().pl[p].energy > 0; },
        buywatt: function (p, o) { return OH.cash(p) >= o.n; }, sue: function (p) { return whoElse(p).length > 0; }, cathedral: function () { return bare().length > 0; }, gardencity: function (p) { return gardens(p).length > 0; },
        camp: function () { return MAP.order.some(free); }, campstep: function (p, o, c) { return steps(c).length > 0; }
      },
      op: {
        nothing: function () { },
        tuck: function (p, o, it) { var l = tuckable(p); if (l.length) pend(p, 'tuck', { list: l, n: o.n, src: it.src }); },
        tuckmore: function (p, o, it) { var l = Object.keys(G().pl[p].tuck || {}); if (l.length) pend(p, 'tuckmore', { list: l, src: it.src }); },
        wattlook: function (p, o, it, P) { if (P.energy) pend(p, 'amount', { max: P.energy, what: 'watt', r: 'energy', src: it.src }); },
        buywatt: function (p, o, it) { var n = Math.floor(OH.cash(p) / o.n); if (n) pend(p, 'amount', { max: n, what: 'buywatt', r: 'mc', to: 'energy', price: o.n, src: it.src }); },
        sue: function (p, o, it) { var l = whoElse(p); if (l.length) pend(p, 'sue', { list: l, n: o.n, src: it.src }); },
        gardencity: function (p, o, it) { var l = gardens(p); if (l.length) pend(p, 'gardencity', { spaces: l, src: it.src }); },
        camp: function (p, o, it) { var l = MAP.order.filter(free); if (l.length) pend(p, 'camp', { spaces: l, src: it.src }); },
        campstep: function (p, o, it) { var l = steps(it.src); if (l.length) pend(p, 'campstep', { spaces: l, src: it.src }); },
        showhand: function (p, o, it, P) { E.more(p, 'mc', P.hand.length); E.log(p, OH.who(p) + ' showed ' + P.hand.length + ' cards.'); },
        backevents: function (p, o, it) { var l = events(p); if (l.length) pend(p, 'backevents', { list: l, n: o.n, may: true, src: it.src }); },
        cathedral: function (p, o, it) { var l = bare(); if (l.length) pend(p, 'cathedral', { spaces: l, src: it.src }); },
        merge: function (p, o, it) { var l = pile(p), g = G(); if (l.length) pend(p, 'merge', { list: l, pay: o.pay, src: it.src }); else E.log(p, 'No company could be paid for.'); if (g.corpPile) g.corpPile.splice(-4); },
        echo: function (p, o, it, P) { var other = P.played.filter(function (id) { return CARDS[id].type === 'opener' && id !== it.src; })[0]; if (!other) { P.echo = true; return; } if (!OH.opsPossible(p, CARDS[other].play, other)) { P.mc += 15; E.log(p, OH.who(p) + ' could not repeat ' + CARDS[other].name + ' and took 15 credits.'); return; } /* like any head start that cannot be carried out */ G().q = E.items(p, CARDS[other].play, other).concat(G().q); E.log(p, OH.who(p) + ' repeated ' + CARDS[other].name + '.'); },
        twoacts: function (p) { var g = G(); if (g.phase === 'openers') { g.extra = { left: 2, fresh: true }; g.phase = 'action'; g.turn = p; g.acts = 0; } else g.acts -= 2; },
        twostd: function (p, o, it) { var l = projects(p); if (l.length) pend(p, 'twostd', { list: l, left: o.n, src: it.src }); else E.fewer(p, 'mc', o.n > 1 ? 20 : 10); },
        heal: function (p, o, it, P) { if (P.res[it.src] > 0) { P.res[it.src]--; E.ev({ k: 'res', p: p, id: it.src, n: -1 }); E.rate(p, 1); } else if (E.corpsOf(p).indexOf(it.src) >= 0) G().q.unshift({ p: p, op: may([{ op: 'tr', n: 3 }, { op: 'closedown' }]), src: it.src }); },
        closedown: function (p, o, it, P) { var k = it.src + 'x'; if (P.corp === it.src) P.corp = k; else if (P.corp2 === it.src) P.corp2 = k; delete P.res[it.src]; E.log(p, OH.who(p) + ' closed a company.'); },
        rivalprod: function (p, o) { OH.others(p).forEach(function (q) { var n = Math.min(o.n, OH.G.pl[q].prod[o.r] + 5); if (n > 0) E.addProd(q, o.r, -n); }); },
        keepwatt: function (p, o) { pend(p, 'amount', { min: 0, max: o.n, what: 'keepwatt', r: 'energy' }); }
      },
      swap: {
        watt: function (p, d, n) { var P = G().pl[p]; P.energy -= n; E.ev({ k: 'gain', p: p, r: 'energy', n: -n }); G().q.unshift({ p: p, op: { op: 'look', n: n, keep: 1, pay: 0 }, src: d.src }); },
        buywatt: function (p, d, n) { E.spend(p, n * d.price); E.ev({ k: 'gain', p: p, r: 'mc', n: -n * d.price }); E.more(p, 'energy', n); },
        keepwatt: function (p, d, n) { if (!n) return; E.fewer(p, 'heat', n); E.more(p, 'energy', n); }
      },
      ask: {
        tuck: pick('tuck', function (p, id, d, P) { P.hand.splice(P.hand.indexOf(id), 1); P.tuck = P.tuck || {}; P.tuck[id] = d.n; E.log(p, OH.who(p) + ' put ' + CARDS[id].name + ' under the machines.'); }),
        tuckmore: pick('tuckmore', function (p, id, d, P) { P.tuck[id] *= 2; }),
        sue: pick('sue', function (p, q, d, P) { var Q = G().pl[q], n = Math.min(d.n, Q.mc); Q.mc -= n; E.ev({ k: 'gain', p: q, r: 'mc', n: -n, by: p }); E.more(p, 'mc', n); P.played.splice(P.played.indexOf(d.src), 1); Q.played.push(d.src); E.log(p, OH.who(p) + ' took ' + OH.who(q).toLowerCase() + ' to court: ' + n + ' credits.'); }),
        backevents: pick('backevents', function (p, id, d, P) { P.played.splice(P.played.indexOf(id), 1); P.hand.push(id); E.log(p, OH.who(p) + ' took back ' + CARDS[id].name + '.'); var l = events(p); if (d.n > 1 && l.length) pend(p, 'backevents', { list: l, n: d.n - 1, may: true, src: d.src }); }),
        merge: pick('merge', function (p, k, d, P) {
          var C = CORPS[k]; P.corp2 = k; E.more(p, 'mc', C.mc); E.fewer(p, 'mc', d.pay); if (C.first) P.first = (P.first || []).concat(C.first); E.log(p, OH.who(p) + ' joined with ' + C.name + '.');
          G().q = E.items(p, C.start, k).concat(G().q); E.openTiles();
        }),
        twostd: pick('twostd', function (p, k, d) { E.spend(p, Math.max(0, OH.stdCost(p, k))); E.log(p, OH.who(p) + ' bought ' + OH.STD_NAME[k] + '.'); E.stdDo(p, k); E.onProject(p, k); if (d.left > 1) E.queueOps(p, [{ op: 'twostd', n: d.left - 1 }], d.src); }),
        gardencity: touch('gardencity', function (p, s, d) { delete G().tiles[s]; E.placeTile(p, 'city', s, null, d); if (E.sp(s).ocean) G().tiles[s].moved = true; }),
        cathedral: touch('cathedral', function (p, s, d) { var T = G().tiles[s]; T.spire = true; E.log(p, OH.who(p) + ' built a bell tower.'); E.ev({ k: 'spire', p: p, s: s }); if (OH.isBot(T.o)) OH.bot.tower(); else if (T.o >= 0) G().q.unshift({ p: T.o, op: may([{ op: 'lose', r: 'mc', n: 2 }, { op: 'draw', n: 1 }]), src: d.src }); }),
        camp: touch('camp', function (p, s, d) { var g = G(); g.camp = g.camp || {}; g.camp[s] = d.src; E.log(p, OH.who(p) + ' put up a camp.'); }),
        campstep: touch('campstep', function (p, s, d) {   // the space pays as if a special tile came there, then the camp stands on it
          var g = G(); delete g.camp[campOf(d.src)]; E.placeTile(p, 'special', s, null, { camp: true }); delete g.tiles[s]; g.camp[s] = d.src;
        })
      },
      // a new tile: rivals' tiles next to it
      placed: function (p, s, front) {
        var g = G(), T = g.tiles[s]; if (!T || T.o < 0) return; if (g.tree && E.sp(s).adj.indexOf(g.tree) >= 0) front.push({ p: p, op: { op: 'gain', r: 'plant', n: 2 }, src: 'tree' }); if (!g.x.x1) return;   // the last stop of the journey: the apple tree gives its neighbours 2 plants
        E.sp(s).adj.forEach(function (a) { var q = g.tiles[a] ? g.tiles[a].o : -1; if (q < 0 || q === p) return; [p, q].forEach(function (z) { if (E.has(z, 'neighbour')) front.push({ p: z, op: { op: 'anyres', n: 1 }, src: 'site' }); }); });
      },
      // somebody loses something through somebody else
      hurt: function (p, q, o) {
        var g = G(); if (!g.x.x1 || p === q) return; var Q = g.pl[q]; (Q.hurt = Q.hurt || []).indexOf(p) < 0 && Q.hurt.push(p); if (o.op === 'rres' && o.r === 'plant' || o.op === 'steal' && o.r === 'plant') Q.eaten = true;
        g.pl.forEach(function (P, z) { OH.effects(z).forEach(function (x) { if (x.e.e !== 'payVictim') return; var n = Math.min(x.e.n, g.pl[p].mc); if (n) { E.fewer(p, 'mc', n); E.more(q, 'mc', n); } }); });
      },
      dusk: function () { var g = G(); g.pl.forEach(function (P, p) { if (P.watt) { var n = Math.min(P.watt, P.heat); delete P.watt; if (n) g.q.push({ p: p, op: { op: 'keepwatt', n: n }, src: 'harvest' }); } }); },
      score: function (p, s) { var g = G(); if (!g.x.x1) return; g.pl.forEach(function (P, q) { OH.effects(q).forEach(function (x) { if (x.e.e === 'vermin' && (P.res[x.src] || 0) >= x.e.n) s.city -= OH.cities(p); }); }); }
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
