/* Computer drivers: look at their own hand, the track ahead and the cars around them. They never peek at other hands. */
function combos(a, k) {
  if (k === 0) return [[]]; var out = [];
  (function rec(s, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (var i = s; i < a.length; i++) { cur.push(a[i]); rec(i + 1, cur); cur.pop(); } })(0, []);
  return out;
}
function aiLvl(G, c) { return (c && c.lvl) || G.diff; }   /* per car level; 'pro' is the planner behind the Suggest button */
var AIP = { easy: { noise: 10, hw: 2.4, mis: 0.8, misBy: 5, lift: 0.25 }, normal: { noise: 1.6, hw: 1.6, mis: 0.08, misBy: 2 }, hard: { noise: 0.3, hw: 1.25, look: 1 }, pro: { noise: 0.15, hw: 1.25, look: 1 } };
function aiP(G, c) { return AIP[aiLvl(G, c)] || AIP.normal; }
function aiNoise(G, c) { return aiP(G, c).noise; }
function heatW(c, extra, G) { return (G ? aiP(G, c).hw : 1.25) + (c.eng - extra <= 2 ? 0.9 : 0); }
function aiPlan(G, c) {
  if (G.full) return fullPlan(G, c);
  var N = T(G).N, avg = avgSpeed(c), best = null, handHeat = c.hand.filter(function (x) { return x === 'H'; }).length;
  var play = []; c.hand.forEach(function (x, j) { if (x !== 'H') play.push(j); });
  var adr = G.adr.indexOf(c.i) >= 0 ? 1 : 0, others = G.cars.filter(function (o) { return o !== c; });
  var lv = aiLvl(G, c), easy = lv === 'easy', P = aiP(G, c);
  var mis = P.mis && rnd(G) < P.mis ? P.misBy : 0;   /* rookies misjudge a corner now and then: this round they read every limit higher (spins, burnt heat). Easy often, Normal rarely */   /* easy rivals drive like careful rookies: never top gear, never boost (W496: a new player can reach the podium) */
  var lift = P.lift && rnd(G) < P.lift;   /* rookies sometimes hold their gear instead of shifting up */
  gearOpts(c).filter(function (go) { return !easy || (go.g <= 3 && (!lift || go.g <= c.gear)); }).forEach(function (go) {
    var k = needCards(c, go.g);
    combos(play, k).forEach(function (idx) {
      var base = 0, nx = 0, ul = 0, uc = 0; idx.forEach(function (j) { var x = c.hand[j], u = upgId(x); if (u) { base += UPG[u].sp; ul += UPG[u].lim; uc += UPG[u].cool; } else if (x === 'X') { base += avg; nx++; } else base += +x; });
      [false, true].forEach(function (boost) {
        var cost = go.cost + (boost ? 1 : 0); if (cost > c.eng || (boost && easy)) return;
        var sp = base + (boost ? avg : 0), safe = Math.ceil(sp + (nx || boost ? 1 : 0)), mv = Math.round(sp) + adr, L = c.pos + mv;
        var slipOk = others.some(function (o) { return o.pos % N === L % N || o.pos % N === (L + 1) % N; });
        var L2 = slipOk ? L + 2 : L, heat = cornerCost(G, c.pos, L2, safe, ul + mis), left = c.eng - cost, spin = heat > left;
        var score = mv * (P.mv || 1) + (slipOk ? 1.4 : 0) - heatW(c, cost, G) * (cost + Math.min(heat, left)) - (spin ? 16 : 0);
        var cw = P.cw || 1.6; score += go.g === 1 ? Math.min(handHeat, COOL[1]) * cw : go.g === 2 ? Math.min(handHeat, COOL[2]) * cw : 0;
        score += Math.min(handHeat, uc) * cw;
        if (boost && c.eng <= 3) score -= 2;
        if (P.look) score -= P.look * heatW(c, cost, G) * nextCornerRisk(G, c, idx, go.g, L2, avg, left - Math.min(heat, left));
        score += (rnd(G) - 0.5) * 2 * aiNoise(G, c);
        if (!best || score > best.s) best = { s: score, plan: { gear: go.g, idx: idx.slice(), boost: boost } };
      });
    });
  });
  if (!best) { var p = { gear: c.gear, idx: [], boost: false }; return { gear: p.gear, cards: [], boost: false }; }
  var pl = best.plan, cards = pl.idx.map(function (j) { return c.hand[j]; });
  c.hand = c.hand.filter(function (x, j) { return pl.idx.indexOf(j) < 0; });
  return { gear: pl.gear, cards: cards, boost: pl.boost, idx: pl.idx };
}
/* look one round ahead (hard and Suggest): if even the slowest free choice next round (one gear down, the smallest cards left in the
   hand) reaches the next corner too fast, count that heat now, more when it would not fit in the heat left (a spin) */
function nextCornerRisk(G, c, idx, g, L2, avg, heatLeft) {
  var vals = []; c.hand.forEach(function (x, j) { if (x === 'H' || idx.indexOf(j) >= 0) return; var u = upgId(x); vals.push(u ? UPG[u].sp : x === 'X' ? avg : +x); });
  var k = Math.max(1, g - 1); while (vals.length < k + 1) vals.push(avg); vals.sort(function (a, b) { return a - b; });
  var s = 0; for (var i = 0; i < k; i++) s += vals[i]; s = Math.round(s);
  var ks = cornersIn(G, L2, L2 + s); if (!ks.length) return 0;
  var over = 0; ks.forEach(function (q) { over += Math.max(0, s - q.limit); });
  return over > heatLeft ? over + 4 : over * 0.6;
}
function aiSlip(G, c, from, L0, L1, speed, lim) {
  var extra = cornerCost(G, from, L1, speed, lim) - cornerCost(G, from, L0, speed, lim), cost0 = cornerCost(G, from, L0, speed, lim);
  if (cost0 + extra > c.eng) return false;   /* would spin out */
  return 2 > heatW(c, 0) * extra;
}
function aiBoost(G, c) {   /* react step: boost only if the committed plan wanted it and the revealed speed + an average flip stays safe */
  var q = c.pl2; if (!c.plan || !c.plan.boost || c.eng < 1 || !q) return false;
  var add = avgSpeed(c), sp = q.speed + add, heat = cornerCost(G, q.from, landing(G, c, q.from + Math.round(sp)), Math.ceil(sp + 1), q.lim);
  return heat <= c.eng - 1;
}
/* Suggest: plans the player's own hand from the player's seat with the strongest planner ('pro'), on a copy of the game */
function suggestPlan(G, c) { var g2 = JSON.parse(JSON.stringify(G)), c2 = g2.cars[c.i]; c2.lvl = 'pro'; c2.human = false; return aiPlan(g2, c2); }
function suggestBoost(G, c) { var c2 = JSON.parse(JSON.stringify(c)); c2.lvl = 'pro'; c2.plan = { boost: true }; return aiBoost(G, c2); }
function suggestSlip(G, c) { var q = G.pend; if (!q || q.t !== 'slip') return false; var c2 = JSON.parse(JSON.stringify(c)); c2.lvl = 'pro'; return aiSlip(G, c2, q.from, q.L0, q.L1, q.speed, q.lim); }

/* ---- the full rules ---- */
function garageWorth(G, c, id) {   /* how good a garage card is for this driver: a simple sum, less for a third card of one family; weather and signs count a little */
  var u = UPG[id], s; if (u.hot) return 2;
  s = u.vals ? 3 + (u.vals[u.vals.length - 1] - u.vals[0]) * 0.6 : u.sp >= 4 ? u.sp * 0.8 : u.sp <= 1 ? 1.6 : 1.8;
  s += (u.plus || 0) * 1.4 + u.cool * 0.8 + u.lim * 0.9 + (u.slip || 0) * 0.5 + (u.calm || 0) * 0.4 + (u.back ? 1.5 : 0) + (u.now ? 1.2 : 0) + (u.dig || 0) * 0.3 + (u.gas || 0) * 0.8 - (u.heat || 0) * 1.3 - (u.scrap || 0) * 0.05;
  if (G && G.weather && WEATHERS[G.weather].set.deck + WEATHERS[G.weather].set.disc > 0) s += u.cool * 0.4;
  return s - c.upg.filter(function (x) { return UPG[x].fam === u.fam; }).length * 0.6;
}
function flipOdds(c, n) {   /* what n flips can add: {total: chance}, from the speed cards he still has in deck and discard */
  var left = c.deck.concat(c.disc).filter(isSpeed), one = {}, d = { 0: 1 }; if (!left.length) left = ['1', '2', '3', '4']; left.forEach(function (x) { one[x] = (one[x] || 0) + 1 / left.length; });
  for (; n > 0; n--) { var e = {}; for (var a in d) for (var b in one) e[+a + +b] = (e[+a + +b] || 0) + d[a] * one[b]; d = e; } return d;
}
function mean(odds, f) { var s = 0; for (var k in odds) s += odds[k] * f(+k); return s; }
function fullPlan(G, c) {   /* gear and cards: the average over all flips of spaces won less heat paid. A spin is worst of all, and worse the faster it is */
  var P = aiP(G, c), easy = aiLvl(G, c) === 'easy', N = T(G).N, hh = heats(c), play = [], best = null, seen = {}, odds = {}, z = zoneAt(G, c.pos), adr = G.adr.indexOf(c.i) >= 0 ? 1 : 0, avg = avgSpeed(c);
  var mis = P.mis && rnd(G) < P.mis ? P.misBy : 0, lift = P.lift && rnd(G) < P.lift; c.hand.forEach(function (x, j) { if (x !== 'H') play.push(j); });
  gearOpts(c).forEach(function (go) {
    if (easy && (go.g > 3 || (lift && go.g > c.gear))) return;
    combos(play, needCards(c, go.g)).forEach(function (idx) {
      var key = go.g + idx.map(function (j) { return c.hand[j]; }).sort().join(); if (seen[key]) return; seen[key] = 1;
      var base = 0, nx = 0, lim = mis, cool = COOL[go.g] + adr, heat = go.cost, slip = 0, extra = 0, gas = 0, alts = [0];
      idx.forEach(function (j) { var x = c.hand[j], id = upgId(x), u; if (x === 'X') { nx++; extra += 0.5; return; } if (!id) { base += +x; return; } u = UPG[id];
        nx += u.plus || 0; lim += u.lim; cool += u.cool; heat += u.heat || 0; slip += u.slip || 0; gas += u.gas || 0; extra += (u.back ? 1 : 0) - (u.once ? 0.7 : 0);
        if (u.vals) alts = [].concat.apply([], alts.map(function (a) { return u.vals.map(function (v) { return a + v; }); })); else base += u.sp; });
      cool = z.nocool ? 0 : Math.min(cool, hh); if (heat > c.eng + cool) return; var left = c.eng + cool - heat, hw = heatW(c, heat, G);
      function drive(sp) { var L = landing(G, c, c.pos + sp), h = cornerCost(G, c.pos, L, sp, lim); if (h > left) return -16 - sp - (go.g > 2 ? 4 : 0);
        var near = G.cars.some(function (o) { return o !== c && !gone(G, o) && (o.pos % N === L % N || o.pos % N === (L + 1) % N); }); return L - c.pos - hw * h + (near ? 1.4 + slip * 0.5 : 0); }
      var s = mean(odds[nx] = odds[nx] || flipOdds(c, nx), function (f) { return Math.max.apply(null, alts.map(function (a) { var sp = base + a + f + gas * nx, w = drive(sp); return adr ? Math.max(w, drive(sp + 1)) : w; })); });
      s += cool * 1.6 - hw * heat + extra; if (!easy) { var sp = Math.round(base + alts[alts.length - 1] + nx * avg); s -= (P.look || 0.6) * hw * nextCornerRisk(G, c, idx, go.g, landing(G, c, c.pos + sp), avg, left); }
      s += (rnd(G) - 0.5) * 2 * aiNoise(G, c); if (!best || s > best.s) best = { s: s, g: go.g, idx: idx };
    });
  });
  if (!best) return { gear: c.gear, cards: [], boost: false };
  var cards = best.idx.map(function (j) { return c.hand[j]; }); c.hand = c.hand.filter(function (x, j) { return best.idx.indexOf(j) < 0; });
  return { gear: best.g, cards: cards, boost: false, idx: best.idx };
}
function aiWorth(G, c, add) {   /* value of going `add` faster from here: spaces won, less the heat the corners cost */
  var q = c.pl2, sp = q.speed + add, L = landing(G, c, c.pos + add), h = cornerCost(G, q.from, L, sp, q.lim), left = c.eng - q.heat;
  return h > left ? -16 - sp : L - c.pos - heatW(c, 0, G) * h;
}
function aiValue(G, c) { var best = null; UPG[c.pl2.need[0]].vals.forEach(function (v) { var s = aiWorth(G, c, v); if (!best || s > best.s) best = { s: s, v: v }; }); return best.v; }
function aiReact(G, c) {   /* the next reaction [id, arg], or null when done: cool, pay, tidy up, then every push that is worth its heat */
  var o = reactOpts(G, c), has = function (id) { return o.filter(function (y) { return y.id === id && y.ok; })[0]; }, now = aiWorth(G, c, 0), best = null;
  var easy = ['cool', 'heat', 'scrap', 'calm'].filter(has)[0]; if (easy) return [easy];
  if (has('dig')) return ['dig', c.disc.map(function (x, j) { var u = upgId(x); return { j: j, s: x === 'H' || x === 'X' ? -1 : u ? UPG[u].sp + 1 : +x }; }).filter(function (y) { return y.s > 2; }).sort(function (a, b) { return b.s - a.s; }).slice(0, has('dig').n).map(function (y) { return y.j; })];
  o.forEach(function (y) {
    var s = -99; if (y.id === 'adr' || y.id === 'gas') s = aiWorth(G, c, y.n); else if (y.id === 'now') s = aiWorth(G, c, y.n) - (UPG[upgId(y.card)].heat || 0) * heatW(c, 1, G);
    else if (y.id === 'boost' && aiLvl(G, c) !== 'easy') { if (y.n) c.eng--; s = mean(flipOdds(c, 1), function (f) { return aiWorth(G, c, f); }) - y.n * (heatW(c, 1, G) + 0.2); if (y.n) c.eng++; }
    if (s > now && (!best || s > best.s)) best = { s: s, a: [y.id, y.j] };
  });
  return best && best.a;
}
function aiDiscard(G, c) {   /* places in the hand of cards that cannot be played through the next corner, or not be paid */
  var k = cornersIn(G, c.pos, c.pos + 5)[0], out = []; if (aiLvl(G, c) === 'easy') return out;
  c.hand.forEach(function (x, j) { if (x === 'H' || x === 'X') return; var u = upgId(x) && UPG[upgId(x)], low = u ? (u.vals ? u.vals[0] : u.sp + (u.plus || 0)) - u.lim : +x; if ((u && (u.heat || 0) > c.eng + heats(c)) || (k && low > k.limit + Math.max(1, c.eng - 1))) out.push(j); });
  return out;
}
function aiSlipN(G, c, opts) {   /* how far to slipstream (0 = not at all) */
  var q = c.pl2, base = cornerCost(G, q.from, c.pos, q.speed, q.lim), best = { s: 0, n: 0 };
  opts.forEach(function (y) { var h = cornerCost(G, q.from, y.L, q.speed, q.lim), s = y.L - c.pos - heatW(c, 0, G) * (h - base) + (cornersIn(G, c.pos, y.L).some(function (k) { return G.press.indexOf(k.idx) >= 0; }) ? 1 : 0); if (h > c.eng && h > base) return; if (s > best.s) best = { s: s, n: y.n }; });
  return best.n;
}
