/* Computer drivers: look at their own hand, the track ahead and the cars around them. They never peek at other hands. */
function combos(a, k) {
  if (k === 0) return [[]]; var out = [];
  (function rec(s, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (var i = s; i < a.length; i++) { cur.push(a[i]); rec(i + 1, cur); cur.pop(); } })(0, []);
  return out;
}
function aiLvl(G, c) { return (c && c.lvl) || G.diff; }   /* per car level; 'pro' is the planner behind the Suggest button */
/* gentle and mild are only used by the journey (setup.mix), as steps below easy and between easy and normal */
var AIP = { gentle: { noise: 5, hw: 3, mis: 0.3, misBy: 4, lift: 0.3 }, mild: { noise: 3, hw: 2.1, mis: 0.15, misBy: 3 }, easy: { noise: 3, hw: 2.4, mis: 0.15, misBy: 3, lift: 0.1 }, normal: { noise: 1.8, hw: 1.6, mis: 0.08, misBy: 2 }, hard: { noise: 0.3, hw: 1.25, look: 1 }, pro: { noise: 0.15, hw: 1.25, look: 1 } };
function aiSoft(G, c) { var l = aiLvl(G, c); return l === 'easy' || l === 'gentle'; }   /* never gear 4, never a boost */
function aiP(G, c) { return AIP[aiLvl(G, c)] || AIP.normal; }
function aiNoise(G, c) { return aiP(G, c).noise; }
/* driving styles (only when the game has o.styles: c.sty = driver id). They shift weights in fullPlan, aiReact and aiSlipN; never rules, cards or knowledge.
   kit: heat weighs more; juno: looks less at the next corner; dax: landing near cars counts less (negative); pia: landing near (behind or beside) counts more, slipstreams when it can pay;
   oto: cooling and low gears before corners count more; bex: boosts count more. Small on purpose: a styled normal driver stays about as strong as an unstyled one. */
var STY = { kit: { heat: 1.2 }, juno: { look: 0.5 }, dax: { near: -1 }, pia: { near: 0.8, slipAny: 1 }, oto: { cool: 1.25, low: 0.8 }, bex: { boost: 0.8 } };   /* near: added to the 1.4 for landing near a car */
function sv(c, k, d) { var s = c && c.sty && STY[c.sty]; return s && s[k] != null ? s[k] : d; }   /* the style's value for k, else the default d */
function spinLoss(G) { return G.out ? 60 : 16; }   /* the race where a spin ends it */
function heatW(c, extra, G) { return ((G ? aiP(G, c).hw : 1.25) + (c.eng - extra <= 2 ? 0.9 : 0)) * sv(c, 'heat', 1); }
function aiPlan(G, c) { return fullPlan(G, c); }
/* look one round ahead (hard and Suggest): if even the slowest free choice next round (one gear down, the smallest cards left in the
   hand) reaches the next corner too fast, count that heat now, more when it would not fit in the heat left (a spin) */
function nextCornerRisk(G, c, idx, g, L2, avg, heatLeft) {
  var vals = []; c.hand.forEach(function (x, j) { if (x === 'H' || idx.indexOf(j) >= 0) return; var u = upgId(x); vals.push(u ? UPG[u].sp : x === 'X' ? avg : +x); });
  var k = Math.max(1, g - 1); while (vals.length < k + 1) vals.push(avg); vals.sort(function (a, b) { return a - b; });
  var s = 0; for (var i = 0; i < k; i++) s += vals[i]; s = Math.round(s);
  var ks = cornersIn(G, L2, L2 + s); if (!ks.length) return 0;
  var over = 0; ks.forEach(function (q) { over += Math.max(0, s - q.limit); });
  return over > heatLeft ? over + spinLoss(G) / 4 : over * 0.6;
}
/* Suggest: plans the player's own hand from the player's seat with the strongest planner ('pro'), on a copy of the game */
function suggestPlan(G, c) { var g2 = JSON.parse(JSON.stringify(G)), c2 = g2.cars[c.i]; c2.lvl = 'pro'; c2.human = false; return aiPlan(g2, c2); }
function suggestReact(G, c) { var g2 = JSON.parse(JSON.stringify(G)), c2 = g2.cars[c.i]; c2.lvl = 'pro'; return aiReact(g2, c2); }

/* ---- the full rules ---- */
function garageWorth(G, c, id) {   /* how good a garage card is for this driver: a simple sum, less for a third card of one family; weather and signs count a little */
  var u = UPG[id], s; if (u.hot) return 2;
  s = u.vals ? 3 + (u.vals[u.vals.length - 1] - u.vals[0]) * 0.6 : u.sp >= 4 ? u.sp * 0.8 : u.sp <= 1 ? 1.6 : 1.8;
  s += (u.plus || 0) * 1.4 + u.cool * 0.8 + u.lim * 0.9 + (u.slip || 0) * 0.5 + (u.calm || 0) * 0.4 + (u.back ? 1.5 : 0) + (u.now ? 1.2 : 0) + (u.dig || 0) * 0.3 + (u.gas || 0) * 0.8 + (u.ice || 0) * 0.8 + (u.draft || 0) * 0.5 + (u.again || 0) * 0.7 - (u.heat || 0) * 1.3 - (u.scrap || 0) * 0.05;
  if (G && G.weather && WEATHERS[G.weather].set.deck + WEATHERS[G.weather].set.disc > 0) s += u.cool * 0.4;
  return s - c.upg.filter(function (x) { return UPG[x].fam === u.fam; }).length * 0.6;
}
function flipOdds(c, n) {   /* what n flips can add: {total: chance}, from the speed cards he still has in deck and discard */
  var left = c.deck.concat(c.disc).filter(isSpeed), one = {}, d = { 0: 1 }; if (!left.length) left = ['1', '2', '3', '4']; left.forEach(function (x) { one[x] = (one[x] || 0) + 1 / left.length; });
  for (; n > 0; n--) { var e = {}; for (var a in d) for (var b in one) e[+a + +b] = (e[+a + +b] || 0) + d[a] * one[b]; d = e; } return d;
}
function mean(odds, f) { var s = 0; for (var k in odds) s += odds[k] * f(+k); return s; }
function fullPlan(G, c) {   /* gear and cards: the average over all flips of spaces won less heat paid. A spin is worst of all, and worse the faster it is */
  var P = aiP(G, c), easy = aiSoft(G, c), N = T(G).N, hh = heats(c), play = [], best = null, seen = {}, odds = {}, z = zoneAt(G, c.pos), adr = G.adr.indexOf(c.i) >= 0 ? 1 : 0, avg = avgSpeed(c);
  var mis = P.mis && rnd(G) < P.mis ? P.misBy : 0, lift = P.lift && rnd(G) < P.lift; c.hand.forEach(function (x, j) { if (x !== 'H') play.push(j); });
  gearOpts(c, G).forEach(function (go) {
    if (easy && (go.g > 3 || (lift && go.g > c.gear))) return;
    combos(play, needCards(c, go.g)).forEach(function (idx) {
      var key = go.g + idx.map(function (j) { return c.hand[j]; }).sort().join(); if (seen[key]) return; seen[key] = 1;
      var base = 0, nx = 0, lim = mis, cool = COOL[go.g] + adr, heat = go.cost, slip = 0, extra = 0, gas = 0, ice = 0, alts = [0];
      idx.forEach(function (j) { var x = c.hand[j], id = upgId(x), u; if (x === 'X') { nx++; extra += 0.5; return; } if (!id) { base += +x; return; } u = UPG[id];
        nx += u.plus || 0; lim += u.lim; cool += u.cool; heat += u.heat || 0; slip += u.slip || 0; gas += u.gas || 0; ice += u.ice || 0; extra += (u.draft || 0) * 0.3 + (u.again ? 0.4 : 0) + (u.back ? 1 : 0) - (u.once ? 0.7 : 0);
        if (u.vals) alts = [].concat.apply([], alts.map(function (a) { return u.vals.map(function (v) { return a + v; }); })); else base += u.sp; });
      cool = z.nocool ? 0 : Math.min(cool, hh); ice = Math.min(ice, discHeat(c)); if (heat > c.eng + cool + ice) return; var left = c.eng + cool + ice - heat, hw = heatW(c, heat, G);
      function drive(sp) { var L = landing(G, c, c.pos + sp), h = cornerCost(G, c.pos, L, sp, lim); if (h > left) return -spinLoss(G) - sp - (go.g > 2 ? 4 : 0);
        var near = G.cars.some(function (o) { return o !== c && !gone(G, o) && (o.pos % N === L % N || o.pos % N === (L + 1) % N); }); return L - c.pos - hw * h - (inSpan(G, L, 'flood') && cornersIn(G, L, L + 8).length ? 1 : 0) - (onGravel(G, L, occ(G, L, c) ? 1 : 0) ? hw : 0) + (near ? 1.4 + sv(c, 'near', 0) + slip * 0.5 : 0); }
      var s = mean(odds[nx] = odds[nx] || flipOdds(c, nx), function (f) { return Math.max.apply(null, alts.map(function (a) { var sp = base + a + f + gas * nx, w = drive(sp); return adr ? Math.max(w, drive(sp + 1)) : w; })); });
      s += ice * 1.4 + cool * 1.6 * sv(c, 'cool', 1) - hw * heat + extra; if (sv(c, 'low', 0) && go.g <= 2 && cornersIn(G, c.pos, c.pos + 6).length) s += sv(c, 'low', 0);
      if (!easy) { var sp = Math.round(base + alts[alts.length - 1] + nx * avg); s -= (P.look || 0.6) * sv(c, 'look', 1) * hw * nextCornerRisk(G, c, idx, go.g, landing(G, c, c.pos + sp), avg, left); }
      s += (rnd(G) - 0.5) * 2 * aiNoise(G, c); if (!best || s > best.s) best = { s: s, g: go.g, idx: idx };
    });
  });
  if (!best) best = { g: c.gear, idx: play.sort(function (a, b) { var f = function (j) { var u = upgId(c.hand[j]); return u ? UPG[u].heat || 0 : 0; }; return f(a) - f(b); }).slice(0, needCards(c, c.gear)) };   /* nothing here can be paid: stay in gear, the cheapest cards; one that cannot be paid turns into a flip */
  var cards = best.idx.map(function (j) { return c.hand[j]; }); c.hand = c.hand.filter(function (x, j) { return best.idx.indexOf(j) < 0; });
  return { gear: best.g, cards: cards, boost: false, idx: best.idx };
}
function aiWorth(G, c, add) {   /* value of going `add` faster from here: spaces won, less the heat the corners cost */
  var q = c.pl2, sp = q.speed + add, L = landing(G, c, c.pos + add), h = cornerCost(G, q.from, L, sp, q.lim), left = c.eng - q.heat;
  return h > left ? -spinLoss(G) - sp : L - c.pos - heatW(c, 0, G) * h;
}
function aiValue(G, c) {   /* the car has not moved yet: the speed already on the table counts too */
  var best = null, q = c.pl2; UPG[q.need[0]].vals.forEach(function (v) { var sp = q.speed + v, L = landing(G, c, c.pos + sp), h = cornerCost(G, q.from, L, sp, q.lim), s = h > c.eng - q.heat ? -spinLoss(G) - sp : L - c.pos - heatW(c, 0, G) * h; if (!best || s > best.s) best = { s: s, v: v }; }); return best.v; }
function aiReact(G, c) {   /* the next reaction [id, arg], or null when done: cool, pay, tidy up, then every push that is worth its heat */
  var o = reactOpts(G, c), has = function (id) { return o.filter(function (y) { return y.id === id && y.ok; })[0]; }, now = aiWorth(G, c, 0), best = null;
  var easy = ['cool', 'adrcool'].concat(o.some(function (y) { return y.id === 'heat' && !y.ok; }) ? 'ice' : [], 'heat', 'scrap', 'calm').filter(has)[0]; if (easy) return [easy];
  if (has('dig')) return ['dig', c.disc.map(function (x, j) { var u = upgId(x); return { j: j, s: x === 'H' || x === 'X' ? -1 : u ? UPG[u].sp + 1 : +x }; }).filter(function (y) { return y.s > 2; }).sort(function (a, b) { return b.s - a.s; }).slice(0, has('dig').n).map(function (y) { return y.j; })];
  o.forEach(function (y) {
    var s = -99; if (y.id === 'adr' || y.id === 'gas') s = aiWorth(G, c, y.n); else if (y.id === 'draft') s = aiDraft(G, c, y.n); else if (y.id === 'now') s = aiWorth(G, c, y.n) - (UPG[upgId(y.card)].heat || 0) * heatW(c, 1, G);
    else if (y.id === 'boost' && !aiSoft(G, c)) { if (y.n) c.eng--; s = mean(flipOdds(c, 1), function (f) { return aiWorth(G, c, f); }) - y.n * (heatW(c, 1, G) + 0.2) + sv(c, 'boost', 0); if (y.n) c.eng++; }
    if (s > now && (!best || s > best.s)) best = { s: s, a: [y.id, y.j] };
  });
  return best ? best.a : has('ice') ? ['ice'] : null;   /* deep cooling last: it fetches back what the boost cost */
}
function aiDraft(G, c, n) { var q = c.pl2, h = cornerCost(G, q.from, c.pos + n, q.speed, q.lim); return h > c.eng - q.heat ? -spinLoss(G) - q.speed : n - heatW(c, 0, G) * h; }   /* like aiWorth, but the speed stays */
function aiDiscard(G, c) {   /* places in the hand of cards that cannot be played through the next corner, or not be paid */
  var k = cornersIn(G, c.pos, c.pos + 5)[0], out = []; if (inSpan(G, c.pos, 'tunnel')) return out; var fx = evFx(G); if (fx.disc) c.hand.forEach(function (x, j) { if (x === fx.disc) out.push(j); }); if (aiSoft(G, c)) return out;
  c.hand.forEach(function (x, j) { if (x === 'H' || x === 'X') return; var u = upgId(x) && UPG[upgId(x)], low = u ? (u.vals ? u.vals[0] : u.sp + (u.plus || 0)) - u.lim : +x; if ((u && (u.heat || 0) > c.eng + heats(c)) || (k && low > k.limit + Math.max(1, c.eng - 1))) out.push(j); });
  return fx.discmax ? out.slice(0, fx.discmax) : out;
}
function aiSlipN(G, c, opts) {   /* how far to slipstream (0 = not at all) */
  var q = c.pl2, base = cornerCost(G, q.from, c.pos, q.speed, q.lim), best = { s: 0, n: 0 };
  if (sv(c, 'slipAny', 0)) { var fit = opts.filter(function (y) { return y.n && cornerCost(G, q.from, y.L, q.speed, q.lim) <= c.eng - q.heat; }); return fit.length ? fit[0].n : 0; }   /* pia: the shortest slipstream she can pay for, whenever there is one */
  opts.forEach(function (y) { var h = cornerCost(G, q.from, y.L, q.speed, q.lim), s = y.L - c.pos - heatW(c, 0, G) * (h - base) + (cornersIn(G, c.pos, y.L).some(function (k) { return G.press.indexOf(k.idx) >= 0; }) ? 1 : 0); if (h > c.eng && h > base) return; if (s > best.s) best = { s: s, n: y.n }; });
  return best.n;
}
