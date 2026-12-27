// Wildhaven computer players: easy / normal / hard for any seat (also the solo player). Deterministic per seed.
//   WHAI.choose(G, level) -> one legal move for the seat that must decide now.
var WHAI = (function () {
  var WH_ = (typeof module !== 'undefined' && typeof require === 'function') ? require('./engine.js') : WH;
  var CFG = {
    easy: { noise: 0.1, roll: 3, cand: 10, depth: 5, look: 1, cand2: 6, plan: true },   // challenge pass: Easy is the same player with a little noise and shallow look-ahead (was near-random: random clicks won 25%; 10 Dec: 20% -> 10% noise, random won 3/40 quick games vs Easy, now 1/150)
    loose: { noise: 0.55, roll: 3, cand: 6, depth: 3, look: 0, cand2: 4 },   // only for journey rivals
    story: { noise: 0, roll: 5, cand: 14, depth: 8, look: 2, cand2: 8, plan: true },   // the old Normal: the journey was tuned on it
    normal: { noise: 0, roll: 8, cand: 40, depth: 12, fin: true, look: 4, cand2: 12, plan: true, zoo: true, wb: true },   // Hard's advice may not beat it 6 times in 10 (39 of 80)
    hard: { noise: 0, roll: 12, cand: 60, depth: 14, fin: true, look: 4, cand2: 14, plan: true, zoo: true, wb: true },
  };
  function hash(G) { var h = (G.seed * 2654435761 + G.turn * 40503 + G.pend.length * 977 + G.log.length * 131) >>> 0; return h; }
  function rng(st) { st.v = (st.v * 1103515245 + 12345) % 2147483648; return st.v / 2147483648; }
  function lite(G) { var l = G.log; G.log = []; var c = JSON.parse(JSON.stringify(G)); G.log = l; return c; }
  // evaluation weights (tunable; WHW env override is for the tuning harness only)
  var W = { m: 0.15, m2: 0.05, inc: 0.12, occ: 5, x: 0.6, rep: 0.6, up: 2.5, wk: 1.5, pz: 2.2, un: 1.8, hb: 0.4, hcap: 6, fit: 0.3, fitCap: 14, unfit: 0.12,
    sl: 0.08, cell: 0.4, urg: 8, pace: 4, fin: 1, vpw: 1, pp: 0.3, ppTop: 3, pv: 4, wbs: 3, mp: 3 };
  try { if (typeof process !== 'undefined' && process.env && process.env.WHW) { var o = JSON.parse(process.env.WHW); for (var k in o) W[k] = o[k]; } } catch (e) { }
  try { if (typeof process !== 'undefined' && process.env && process.env.WHC) { var oc = JSON.parse(process.env.WHC); for (var lv in oc) for (var k2 in oc[lv]) CFG[lv][k2] = oc[lv][k2]; } } catch (e) { }
  function apOf(p, a) { return a.cat[0] === 'pet' ? 3 * (1 + p.zoo.filter(function (id) { return WH_.CARD[id].cat[0] === 'pet'; }).length) : a.ap; }   // farm friends: 3, then 6, then 9
  function freeCells(G, s) {
    var p = G.pl[s], I = WH_.MAP.info(p.map), used = {}, free = 0;
    p.bld.forEach(function (b) { b.cells.forEach(function (k) { used[k] = 1; }); });
    I.keys.forEach(function (k) { if (I.buildable(k) && !used[k]) free++; });
    return free;
  }
  // keep the map for real enclosures: 1-hex fillers only while there is room to spare, 1-hex enclosures only for a hand animal that needs one
  var ASIDE = { dock: 1, pep: 1, saved: 1 };
  function prune(G, s, L) {
    if (L.some(function (m) { return ASIDE[m.t]; })) L = L.filter(function (m) { return !ASIDE[m.t]; });   // selling is decided by dockSale only, kept tiles and the ring by aside
    if (!L.some(function (m) { return m.t === 'build'; })) return L;
    var p = G.pl[s], free = freeCells(G, s), v = WH_.vp(G, s), late = v > -22;
    var need1 = p.hand.some(function (c) { var a = WH_.CARD[c]; return a.type === 'animal' && a.std && a.size <= 1 && !WH_.homes(G, s, a).length; });
    var nk = 0, npv = 0; p.bld.forEach(function (b) { if (b.type === 'kiosk') nk++; else if (b.type === 'pavilion') npv++; });
    var R = L.filter(function (m) {
      if (m.t !== 'build') return true;
      if (m.b === 'enc1') return need1 || late;
      if (m.b === 'kiosk') return late || (nk < 2 && free > 14);
      if (m.b === 'pavilion') return late || (npv < 2 && free > 14);
      return true;
    });
    return R.length ? R : L;
  }
  // smallest standard enclosure size (>= animal size, <= 5) with a legal placement now that meets the animal's rock/water need; 0 = none.
  // memoised by map + covered cells + build upgrade
  var PZ = {}, PZn = 0;
  function placeZ(G, s, a) {
    var p = G.pl[s], sig = p.map + (p.up.build ? 'u' : '') + (WH_.API.hasSp(p, 219) ? 'f' : '') + p.bld.map(function (b) { return b.cells.join(','); }).join('/');
    var key = sig + '#' + a.size + a.rock + a.water;
    if (key in PZ) return PZ[key];
    if (++PZn > 20000) { PZ = {}; PZn = 0; }
    var z = 0, feat = WH_.API.hasSp(p, 219);
    for (var n = Math.max(1, a.size); n <= 5 && !z; n++) {
      var L = WH_.legalPlacements(G, s, 'enc' + n);
      for (var i = 0; i < L.length; i++) if (feat || (WH_.MAP.adjOf(p.map, L[i], 'R').length >= a.rock && WH_.MAP.adjOf(p.map, L[i], 'W').length >= a.water)) { z = n; break; }
    }
    return (PZ[key] = z);
  }
  // conservation projects: open levels in play (or project cards in hand) that our icons reach or nearly reach
  function projCount(G, s, pr, c) {
    var p = G.pl[s], A = WH_.API, C = WH_.CARD;
    if (pr.icon === 'kinds') return A.distinct(c, A.CATS);
    if (pr.icon === 'lands') return A.distinct(c, A.CONTS);
    if (pr.icon === 'small') return p.zoo.filter(function (id) { return C[id].size <= 2; }).length;
    if (pr.icon === 'large') return p.zoo.filter(function (id) { return C[id].size >= 4; }).length;
    if (pr.kind === 'breed') return p.zoo.filter(function (id) { var a = C[id]; return a.cat.indexOf(pr.icon) >= 0 && a.cont.some(function (k) { return p.partners.indexOf(k) >= 0; }); }).length;
    if (pr.kind === 'release') return p.zoo.filter(function (id) { var a = C[id]; return a.cat.indexOf(pr.icon) >= 0 || a.cont.indexOf(pr.icon) >= 0; }).length ? 9 : 0;
    return c[pr.icon] || 0;
  }
  function projPot(G, s) {
    var p = G.pl[s], free = p.leftUsed.filter(function (u) { return !u; }).length;
    if (!free) return 0;
    var c = WH_.icons(G, s), ids = WH_.API.projectsInPlay(G).slice(), vals = [];
    p.hand.forEach(function (id) { var x = WH_.CARD[id]; if (x && x.type === 'project' && ids.indexOf(id) < 0) ids.push(id); });
    ids.forEach(function (pid) {
      var pr = WH_.CARD[pid]; if (p.supported.indexOf(pid) >= 0) return;
      var sl = G.slots[pid] || [null, null, null], have = projCount(G, s, pr, c), best = 0;
      pr.slots.forEach(function (x, i) {
        if (sl[i] != null) return;
        var miss = Math.max(0, x.need - have), v = (x.cp * 2 + x.rp) / (1 + miss * miss);
        if (pr.kind === 'release') v *= 0.5;
        if (v > best) best = v;
      });
      if (best) vals.push(best);
    });
    vals.sort(function (a, b) { return b - a; });
    var tot = 0; for (var i = 0; i < Math.min(vals.length, W.ppTop, free); i++) tot += vals[i];
    return tot * W.pp;
  }
  // upgrades are not equal: two animals per action and several association tasks (projects + donation) matter most
  var UPW = { animals: 1.3, assoc: 1.2, build: 1, sponsors: 0.8, cards: 0.7 };
  function upVal(p) { var t = 0; for (var a in p.up) t += (UPW[a] || 1) * W.up; return t; }
  // journey rivals: what they like, worth a little more to them than to others (it adds no points)
  var TASTE = { crowd: function (p) { return p.appeal * .25 + p.zoo.length * .6; }, wild: function (p) { return p.cons * 1.2 + p.rep * .3; } };
  function evalSeat(G, s, hard) {
    var p = G.pl[s], v = WH_.vp(G, s), v0 = v;
    if (G.over) return v * 10;
    // stock is worth less the closer the game is to its end
    var worst = v0; if (!G.solo) G.pl.forEach(function (q) { worst = Math.max(worst, WH_.API.vpOf(q)); });   // the race ends when anyone gets there
    var tl = G.solo ? G.soloLeft + Math.max(0, 5 - G.soloRound) * 3 : Math.max(1, -worst / W.pace);
    var sc = Math.min(1, tl / W.urg), left = G.solo ? Math.max(0, 5 - G.soloRound) : Math.min(Math.max(0, 7 - G.breaks), tl / 6);
    var inc = WH_.incomeOf(G, s) + WH_.kioskIncome(G, s) + WH_.kitchenIncome(G, s) + WH_.kioskLane(G, s);
    var st = Math.min(p.money, 30) * W.m + Math.max(0, Math.min(p.money, 100) - 30) * W.m2 + inc * W.inc * left + p.x * W.x;   // money above 100 counts nothing: a hoard made it afraid to end the game (23 Dec, a game of 470 turns)
    var dur = p.rep * W.rep + upVal(p) + p.wTotal * W.wk + p.partners.length * W.pz + p.unis.length * W.un;   // lasting engine: not discounted near the end
    var occN = 0; p.bld.forEach(function (b) { if (b.occ) occN += (b.an ? b.an.length : 1); });
    dur += occN * W.occ;
    if (/^(harbour|institute|kiosks|patrons)$/.test((WH_.MAP.info(p.map).m.ability) || '') && WH_.mapPower(G, s).on) dur += W.mp;   // a zoo map power that has to be connected first
    dur += WH_.PLOTS.worth(p) + (p.saved ? p.saved.length * 1.5 : 0);
    var ha = 0;   // hand: an animal that already has a home and can be paid is nearly points
    p.hand.forEach(function (c) {
      var a = WH_.CARD[c];
      if (a && a.type === 'animal') {
        var ok = WH_.reqOk(G, s, a), hm = ok && WH_.homes(G, s, a).length > 0, pay = p.money >= WH_.animalCost(G, s, a, 0);
        ha += hm ? Math.min(W.fitCap, W.fit * (apOf(p, a) + 2.5 * a.cp + 1.2 * a.rp + 2) * (pay ? 1 : 0.6)) : ok ? W.hb + apOf(p, a) * W.unfit : W.hb * 0.6;
      } else ha += W.hb;
    });
    st += Math.min(ha, W.fitCap * 1.5);
    st += Math.min(freeCells(G, s), 24) * W.cell;
    if (W.pp) st += projPot(G, s);   // free map hexes are room for enclosures
    st -= Math.max(0, WH_.over(G, s)) * 0.4;
    for (var i = 0; i < 5; i++) st += (i + 1) * W.sl * (p.slots[i] === 'animals' ? 1.4 : p.slots[i] === 'cards' ? 0.5 : 1);
    v = v * W.vpw + st * sc + dur;
    if (G.seats && G.seats[s].taste) v += TASTE[G.seats[s].taste](p);
    if (hard) p.finals.forEach(function (f) { v += WH_.finalPoints(G, s, f) * (p.finals.length > 1 ? 0.6 : 1.2) * W.fin; });
    return v;
  }
  function sample(L, n, st) {
    if (L.length <= n) return L.slice();
    var keep = L.filter(function (m) { return m.t === 'done' || m.t === 'skip' || m.t === 'stop' || m.t === 'act' || m.t === 'xtok'; }).slice(0, n);
    var rest = L.filter(function (m) { return keep.indexOf(m) < 0; });
    // build / sponsor placements: spread over the building types first (a few shapes each), then fill at random
    var seen = {};
    rest = rest.filter(function (m) {
      if (m.t !== 'build' && !(m.t === 'sponsor' && m.cells)) return true;
      var key = m.t + (m.b || m.c); seen[key] = (seen[key] || 0) + 1;
      if (seen[key] === 1 || (seen[key] < 4 && rng(st) < 0.3)) { if (keep.length < n) keep.push(m); return false; }
      return true;
    });
    while (keep.length < n && rest.length) keep.push(rest.splice(Math.floor(rng(st) * rest.length), 1)[0]);
    return keep;
  }
  // play out the rest of this seat's own decisions greedily (1-step), then evaluate
  function rollout(G, s, cfg, st, depth) {
    var d = 0;
    while (!G.over && G.pend.length && d < depth) {
      var e = G.pend[G.pend.length - 1];
      if (e.seat !== s || e.k === 'turn') break;
      var L = sample(prune(G, s, WH_.legal(G)), cfg.roll, st), best = null, bv = -1e9;
      for (var i = 0; i < L.length; i++) { var c = lite(G); WH_.apply(c, L[i]); var v = evalSeat(c, s, cfg.fin); if (v > bv) { bv = v; best = L[i]; } }
      if (!best) break;
      WH_.apply(G, best); d++;
    }
    return evalSeat(G, s, cfg.fin);
  }
  // play the other seats (and our own break chores) with a cheap greedy policy until our next turn decision
  function toMyTurn(G, s, st) {
    for (var g = 0; g < 300 && !G.over; g++) {
      var e = G.pend[G.pend.length - 1];
      if (e.seat === s && e.k === 'turn') return true;
      var L = WH_.legal(G), q = e.seat, best = L[0], bv = -1e9;
      if (L.length > 1) {
        var C = sample(prune(G, q, L), 6, st);
        for (var i = 0; i < C.length; i++) { var c = lite(G); WH_.apply(c, C[i]); var v = evalSeat(c, q, false); if (v > bv) { bv = v; best = C[i]; } }
      }
      WH_.apply(G, best);
    }
    return false;
  }
  // value of our best next turn from G (a turn decision of seat s)
  function nextTurn(G, s, cfg, st) {
    var C = sample(prune(G, s, WH_.legal(G)), cfg.cand2, st), bv = -1e9;
    for (var i = 0; i < C.length; i++) { var c = lite(G); WH_.apply(c, C[i]); var v = rollout(c, s, cfg, st, cfg.depth); if (v > bv) bv = v; }
    return bv;
  }

  // ---------------------------------------------------------------- committed short plans (normal / hard)
  // A plan is re-derived from the position each turn (stateless, so save/load/undo stay exact); it holds while its goal is
  // still possible, because its conditions (cards in hand, icons, slot order) only change through the plan's own moves.
  //   proj: a project level is ready -> walk Association to strength 5 (X-tokens bridge), keep a helper free, then support it
  //   (zoo / animals-at-5 plans and a big-first-building rule were tried: a little better solo, but lost 2p games; see BALANCE.md)
  var UPORD = ['animals', 'assoc', 'build', 'sponsors', 'cards'];
  var TWORD = ['tw3', 'tw1', 'tw10', 'tw7', 'tw2', 'tw4', 'tw9', 'tw8', 'tw6', 'tw5'];   // Sea Wing: which action twist a computer player keeps first
  function slot(p, k) { return p.slots.indexOf(k) + 1; }
  function readyProj(G, s) {   // best project support available with Association at 5 and a free helper: VP value
    var p = G.pl[s]; if (p.leftUsed.indexOf(false) < 0) return null;
    var cost = WH_.API.hasSp(p, 203) ? 4 : 5, have = ((G.tasks.proj || {})[s]) || 0, need = have === 0 ? 1 : have === 1 ? 2 : 99;
    if (p.wFree < need) return null;
    var ids = WH_.API.projectsInPlay(G).slice(), best = 0;
    p.hand.forEach(function (id) { var x = WH_.CARD[id]; if (x && x.type === 'project' && ids.indexOf(id) < 0) ids.push(id); });
    ids.forEach(function (pid) {
      var pr = WH_.CARD[pid];
      WH_.projectSlots(G, s, pid).forEach(function (o) {
        var sl = pr.slots[o.slot], v = sl.cp * (p.cons + sl.cp > 10 ? 2.6 : 2) + sl.rp * 0.6 + 1.5;   // +1.5: the left-edge bonus
        if (o.animal) v -= WH_.CARD[o.animal].ap;
        if (v > best) best = v;
      });
    });
    return best >= W.pv ? { v: best, cost: cost } : null;
  }
  // the plan's allowed turn moves (null = no plan, choose freely): fire Association at the needed strength (fewest X-tokens),
  // else only moves that slide Association one slot right (any card right of it, incl. its X-token action)
  function planMoves(G, s, L) {
    var p = G.pl[s], rp = readyProj(G, s);
    if (!rp) return null;
    var at = slot(p, 'assoc'), mods = p.constr.assoc ? 2 : 0;
    var fire = L.filter(function (m) { return m.t === 'act' && m.a === 'assoc' && at + m.x - mods >= rp.cost; }).sort(function (a, b) { return a.x - b.x; });
    if (fire.length) return [fire[0]];
    var push = L.filter(function (m) { return (m.t === 'act' || m.t === 'xtok') && m.a !== 'assoc' && slot(p, m.a) > at; });
    return push.length ? push : null;
  }
  // zoo lever: at a Build decision, if a hand animal (requirements met, affordable) has no home, keep only the
  // placements that give one a home (checked on a copy), so the build turn serves the next Animals turn
  function homeBuilds(G, s, L, st) {
    var p = G.pl[s], need = [];
    p.hand.forEach(function (c) { var a = WH_.CARD[c]; if (a && a.type === 'animal' && WH_.reqOk(G, s, a) && !WH_.homes(G, s, a).length && WH_.animalCost(G, s, a, 0) <= p.money) need.push(a); });
    if (!need.length) return null;
    var minSz = Math.min.apply(null, need.map(function (a) { return a.size; }));
    var B = L.filter(function (m) { return m.t === 'build' && m.b !== 'kiosk' && m.b !== 'pavilion' && m.cells.length >= Math.min(minSz, 3); });
    B = sample(B, 40, st);
    var H = B.filter(function (m) {
      var c = lite(G); WH_.apply(c, m); var q = c.pl[s];
      return need.some(function (a) { return WH_.homes(c, s, a).length && WH_.animalCost(c, s, a, 0) <= q.money; });
    });
    return H.length ? H : null;
  }
  // weak-build lever: a Build turn below strength 3 is kept only if it houses an affordable hand animal or covers a bonus hex
  function weakBuildOk(G, s, str) {
    var p = G.pl[s], I = WH_.MAP.info(p.map);
    var need = p.hand.some(function (c) { var a = WH_.CARD[c]; if (!a || a.type !== 'animal' || !a.std || !WH_.reqOk(G, s, a) || WH_.homes(G, s, a).length) return false; var z = placeZ(G, s, a); return z && z <= str && p.money >= WH_.animalCost(G, s, a, 0) + 2 * z; });
    if (need) return true;
    for (var n = 1; n <= str; n++) {
      var L = WH_.legalPlacements(G, s, n === 1 ? 'pavilion' : 'enc' + n);
      for (var i = 0; i < L.length; i++) if (L[i].some(function (k) { return I.cells[k].bonus && !p.got[k]; })) return true;
    }
    return false;
  }
  function noWeakBuild(G, s, L) {
    var p = G.pl[s], at = slot(p, 'build'), mods = p.constr.build ? 2 : 0, ok = {};
    var R = L.filter(function (m) {
      if (m.t !== 'act' || m.a !== 'build') return true;
      var str = at + m.x - mods; if (str >= W.wbs) return true;
      if (!(str in ok)) ok[str] = weakBuildOk(G, s, str);
      return ok[str];
    });
    return R.length ? R : L;
  }
  // trade dock: sell the least useful card when the hand is over its limit, or when 3 money pay for an animal that has a home
  function dockSale(G, s, L) {
    var D = L.filter(function (m) { return m.t === 'dock'; }), p = G.pl[s]; if (!D.length) return null;
    var val = function (c) { var a = WH_.CARD[c]; if (a.type !== 'animal') return 4; return (WH_.reqOk(G, s, a) ? 5 : 0) + (WH_.homes(G, s, a).length ? 6 : 0) + apOf(p, a) - a.cost / 4; };
    var home = p.hand.some(function (c) { var a = WH_.CARD[c]; if (a.type !== 'animal' || !WH_.reqOk(G, s, a) || !WH_.homes(G, s, a).length) return false; var k = WH_.animalCost(G, s, a, 0); return k > p.money && k <= p.money + 3; });
    if (WH_.over(G, s) <= 0 && !(home && p.hand.length > 1)) return null;
    return D.sort(function (a, b) { return val(a.c) - val(b.c) || (a.c < b.c ? -1 : 1); })[0];
  }
  // before the action: a hand card nobody will play makes it 1 stronger (Show Ring); a kept tile is used when it does something real
  function aside(G, s, L) {
    var p = G.pl[s], C = WH_.CARD, find = function (o) { return L.filter(function (m) { return m.t === 'saved' && m.o === o; })[0]; }, t;
    if ((t = find('kwork')) && !p.wFree && slot(p, 'assoc') >= 3) return t;
    if ((t = find('kcond3') || find('kcond')) && slot(p, 'animals') >= 2 && p.hand.some(function (c) { var a = C[c]; return a.type === 'animal' && a.ap >= 4 && !WH_.reqOk(G, s, a) && WH_.reqOk(G, s, a, { miss: t.o === 'kcond' ? 2 : 3 }) && WH_.homes(G, s, a).length && WH_.animalCost(G, s, a, 0) <= p.money; })) return t;
    if ((t = find('kspon')) && p.money >= 12) return t;
    if ((t = find('kslot')) && slot(p, 'cards') >= 4) return t;
    var junk = L.filter(function (m) { return m.t === 'pep' && C[m.c].type !== 'project' && !(C[m.c].type === 'animal' && WH_.reqOk(G, s, C[m.c]) && C[m.c].cost <= p.money + 8); });
    return junk.length && p.hand.length > p.handLimit ? junk[0] : null;
  }
  var LEVEL = ['loose', 'easy', 'story', 'hard'];   // a rival with skill 1.6 plays 60 % of the decisions as story, 40 % as easy
  function choose(G, level) {
    var who = G.pend.length && G.pend[G.pend.length - 1].seat, sk = G.seats && G.seats[who] ? G.seats[who].skill : null;
    if (sk != null && G.viewOf !== who) { var lo = Math.floor(sk), dice = (hash(G) || 1) * 16807 % 2147483647 / 2147483647; level = LEVEL[Math.min(3, dice < sk - lo ? lo + 1 : lo)]; }
    var cfg = CFG[level] || CFG.normal, L = WH_.legal(G), st = { v: hash(G) || 1 };
    if (L.some(function (m) { return m.t === 'dock'; })) { var ds = dockSale(G, G.pend[G.pend.length - 1].seat, L); if (ds) return ds; L = L.filter(function (m) { return m.t !== 'dock'; }); }
    if (L.some(function (m) { return ASIDE[m.t]; })) { var as = aside(G, G.pend[G.pend.length - 1].seat, L); if (as) return as; L = L.filter(function (m) { return !ASIDE[m.t]; }); }
    if (L.length === 1) return L[0];
    var e = G.pend[G.pend.length - 1], s = e.seat;
    // fair play: think on what this seat may know (deck order, rivals' hands and final cards hidden), then answer with the same move
    if (G.viewOf !== s) { var V = WH_.view(G, s), mv = choose(V, level), k = JSON.stringify(mv); return L.filter(function (m) { return JSON.stringify(m) === k; })[0] || L[0]; }
    if (cfg.noise && rng(st) < cfg.noise) {   // easy: often a plain random choice (but never a silly pass when something else exists)
      var nz = L.filter(function (m) { return m.t !== 'skip' && m.t !== 'stop' && m.t !== 'xtok'; });
      var pool = nz.length ? nz : L; return pool[Math.floor(rng(st) * pool.length)];
    }
    if (cfg.plan) {
      if (e.k === 'turn') { var pl = planMoves(G, s, L); if (pl) { if (pl.length === 1) return pl[0]; L = pl; } if (cfg.wb) L = noWeakBuild(G, s, L); }
      else if (e.k === 'build' && cfg.zoo && e.n === 0) { var hb = homeBuilds(G, s, L, st); if (hb) L = hb; }
      else if (e.k === 'assoc') { var pj = L.filter(function (m) { return m.k === 'proj'; }); if (pj.length) L = pj; }
      else if (e.k === 'twist') { for (var tw = 0; tw < TWORD.length; tw++) { var tm = L.filter(function (m) { return m.o === TWORD[tw]; }); if (tm.length) return tm[0]; } }
      else if (e.k === 'upgrade') { for (var u = 0; u < UPORD.length; u++) { var um = L.filter(function (m) { return m.a === UPORD[u]; }); if (um.length) return um[0]; } }
    }
    if (cfg.prune !== false) L = prune(G, s, L);
    var C = sample(L, cfg.cand, st), best = C[0], bv = -1e9, R = [];
    for (var i = 0; i < C.length; i++) {
      var c = lite(G); WH_.apply(c, C[i]);
      var v = cfg.depth ? rollout(c, s, cfg, st, cfg.depth) : evalSeat(c, s, false);
      v += rng(st) * 0.01;
      R.push({ m: C[i], v: v, g: c });
      if (v > bv) { bv = v; best = C[i]; }
    }
    // turn choice with lookahead: the best few actions are judged by what our next turn can make of them
    // (slot strength next turn, X-tokens, enclosures for hand animals, money before a break)
    if (cfg.look && e.k === 'turn' && R.length > 1) {
      R.sort(function (a, b) { return b.v - a.v; });
      bv = -1e9;
      for (i = 0; i < Math.min(cfg.look, R.length); i++) {
        var g = R[i].g, v2 = g.over || !toMyTurn(g, s, st) ? evalSeat(g, s, cfg.fin) : nextTurn(g, s, cfg, st);
        v2 += rng(st) * 0.01;
        if (v2 > bv) { bv = v2; best = R[i].m; }
      }
    }
    return best;
  }
  return { choose: choose, evalSeat: evalSeat, LEVELS: ['easy', 'normal', 'hard'] };
})();
if (typeof module !== 'undefined') module.exports = WHAI;
