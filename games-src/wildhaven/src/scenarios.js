// Wildhaven journey scenarios: pure, DOM-free, node-requireable. Uses the existing engine API only (no rule changes).
//   WH_SCEN.setup(id, perks, flags, o) -> { opts, tweak(G), params, scn }   o: {easier:true, seed}
//   WH_SCEN.start(id, perks, flags, o) -> G (newGame + tweak, ready: the 'keep 4 of 8' choice is the first decision)
//   WH_SCEN.goal(G, id) -> { done, lost, stars, got:[b,b,b], progressText, m }   call at every turn start of seat 0 and at game end;
//                          stop the scenario at done or lost (the stars are read at the moment of completion).
//   WH_SCEN.filter(G, moves) -> moves of the unlocked features only (never empty); the UI and the stand-in AI use it on seat 0.
//   WH_SCEN.metrics(G), WH_SCEN.feats(id), WH_SCEN.perkEffects(perks), WH_SCEN.perkCost(perkId, level)
// Data: campaign.json (node: ../campaign.json, browser: window.CAMPAIGN). Setup params (all optional) in chapter.setup:
//   np (players, 1 = solo), rival [tiers], rnames, map, rmap, solo, money, appeal, cons, rep, x, helpers, slots [5 kinds, slot 1 first],
//   up [kinds], keep (cards kept of 8), hand [{n, maxCost, maxSize, cat, cont, minRock, minWater} or {sponsor:true, n, maxLvl}], blocked (n hexes, map A only), pre [building types],
//   ff (head start in points for every seat: about 3/4 appeal and 1/4 conservation, shortens a win-the-game scenario), rb {money, appeal, cons, rep} (rival head start), edge (+n: me +2n appeal +3n money; -n: rival).
var WH_SCEN = (function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function';
  var WH = NODE ? require('./engine.js') : window.WH;
  var DATA = NODE ? require('../campaign.json') : window.CAMPAIGN;
  var D = WH.DATA;
  var KINDS = ['animals', 'build', 'cards', 'assoc', 'sponsors'];
  var CATS = ['bird', 'herb', 'pred', 'prim', 'rept', 'bear', 'pet'], CONTS = ['afr', 'ame', 'asi', 'aus', 'eur'];
  var END = { won: 1 };   // metrics only judged when the game is over (a lead over the rival counts the moment the other goals are met)
  var FEAT_KIND = { animals: 'animals', build: 'build', cards: 'cards', assoc: 'assoc', sponsors: 'sponsors' };
  var LBL = { enc: 'enclosures', builds: 'buildings', animals: 'animals', occ: 'homes with animals', appeal: 'appeal', cons: 'conservation', supports: 'projects supported',
    sponsors: 'sponsors', partners: 'partner zoos', unis: 'universities', rep: 'reputation', kinds: 'kinds', conts: 'continents', small: 'small animals', large: 'large animals',
    upgrades: 'upgraded cards', workers: 'helpers', cells: 'map spaces', money: 'money', sci: 'research icons', water: 'water icons', rock: 'rock icons', x: 'X-tokens',
    margin: 'points ahead', rounds: 'round', breaks: 'breaks', vp: 'points', bird: 'birds', herb: 'grazers', pred: 'hunters', prim: 'primates', rept: 'reptiles', bear: 'bears', pet: 'petting animals' };

  function chapters() { return (DATA.chapters || []).filter(function (c) { return c.setup && c.goal && c.goal.tests; }); }
  function chap(id) { var l = chapters(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function hashStr(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return h; }

  // ---------------------------------------------------------------- features (progressive unlock)
  function feats(id) {
    var out = [], l = chapters();
    for (var i = 0; i < l.length; i++) { if (l[i].feat) [].concat(l[i].feat).forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); }); if (l[i].id === id) break; }
    return out;
  }
  function covered(G, k) { return !!(G.scn && G.scn.cover != null && +String(k).split(',')[1] >= G.scn.cover); }
  function featSet(G) { var s = {}; ((G.scn && G.scn.feats) || []).forEach(function (f) { s[f] = 1; }); return s; }
  function filter(G, moves) {
    if (!G || !G.scn || G.scn.all || !moves.length) return moves;
    var e = G.pend[G.pend.length - 1]; if (!e || e.seat !== 0) return moves;
    var f = featSet(G), R = moves;
    if (G.scn.cover != null) R = R.filter(function (m) { return !m.cells || !m.cells.some(function (k) { return covered(G, k); }); });
    if (e.k === 'turn') R = R.filter(function (m) { return f[FEAT_KIND[m.a] ? m.a : '_'] && true; });
    else if (e.k === 'assoc') R = R.filter(function (m) {
      if (m.t === 'donate') return !!f.conservation;
      if (m.t !== 'task') return true;
      if (m.k === 'proj') return !!f.conservation;
      if (m.k === 'zoo') return !!f.partners;
      if (m.k === 'uni') return !!f.universities;
      return true;
    });
    return R.length ? R : moves;
  }

  // ---------------------------------------------------------------- metrics and goal
  function metrics(G) {
    var p = G.pl[0], ic = WH.icons(G, 0), C = WH.CARD, m = {};
    var start = (WH.MAP.info(p.map).m.enc3 || []).join('|');
    var bl = p.bld.filter(function (b) { return !b.printed && !b.pre && !b.blocked && b.cells.join('|') !== start; });   // built by the player (not map-printed or scenario-placed)
    m.rounds = Math.floor(G.turn / G.n); m.breaks = G.breaks;
    m.appeal = p.appeal; m.cons = p.cons; m.rep = p.rep; m.money = p.money; m.x = p.x;
    m.animals = p.zoo.length; m.supports = p.supports; m.sponsors = p.spons.length; m.partners = p.partners.length; m.unis = p.unis.length;
    m.enc = bl.filter(function (b) { return /^enc/.test(b.type); }).length; m.builds = bl.length;
    m.occ = p.bld.filter(function (b) { return /^enc/.test(b.type) && b.occ; }).length;
    m.upgrades = KINDS.filter(function (k) { return p.up[k]; }).length; m.workers = p.wTotal;
    CATS.forEach(function (k) { m[k] = ic[k] || 0; });
    m.kinds = CATS.filter(function (k) { return (ic[k] || 0) > 0; }).length; m.conts = CONTS.filter(function (k) { return (ic[k] || 0) > 0; }).length;
    m.sci = ic.sci || 0; m.water = ic.water || 0; m.rock = ic.rock || 0;
    m.small = p.zoo.filter(function (id) { return C[id].size <= 2; }).length; m.large = p.zoo.filter(function (id) { return C[id].size >= 4; }).length;
    var I = WH.MAP.info(p.map), cov = WH.API.covered(p), cells = 0; I.keys.forEach(function (k) { if (I.buildable(k) && cov[k]) cells++; }); m.cells = cells;
    m.vp = WH.vp(G, 0);
    var best = -1e9; for (var s = 1; s < G.n; s++) best = Math.max(best, WH.vp(G, s));
    m.margin = G.n > 1 ? m.vp - best : m.vp;
    var w = G.winner; m.won = G.over && (w === 0) ? 1 : 0;
    return m;
  }
  function pass(m, t) {
    var v = m[t.m] == null ? 0 : m[t.m], op = t.op || '>=', n = t.v == null ? 1 : t.v;
    return op === '>=' ? v >= n : op === '<=' ? v <= n : op === '>' ? v > n : op === '<' ? v < n : v === n;
  }
  function isLimit(t) { return t.op === '<=' && (t.m === 'rounds' || t.m === 'breaks'); }
  // pure evaluation on a metrics object (the sim tuner re-uses it on recorded snapshots)
  function evalGoal(c, m, over, limOverride) {
    var T = c.goal.tests, lim = limOverride || c.goal.lim, endNeed = false, ok = true, limBreak = false;
    T.forEach(function (t) { if (END[t.m]) endNeed = true; if (isLimit(t)) { if (!pass(m, t)) limBreak = true; } else if (!pass(m, t)) ok = false; });
    var done = ok && !limBreak && (!endNeed || over);
    var lost = !done && (over || limBreak || m.rounds >= lim);
    var got = [done], st = c.stars || [];
    for (var i = 1; i < 3; i++) got.push(!!(done && st[i] && st[i].test && pass(m, st[i].test)));
    return { done: done, lost: lost, got: got, stars: got.filter(Boolean).length };
  }
  function progressText(c, m, lim) {
    var parts = [];
    c.goal.tests.forEach(function (t) {
      if (isLimit(t) || t.m === 'won') return;
      parts.push((LBL[t.m] || t.m) + ' ' + (m[t.m] || 0) + ' of ' + t.v);
    });
    var left = Math.max(0, (lim || c.goal.lim) - m.rounds);
    parts.push(left + (left === 1 ? ' round left' : ' rounds left'));
    return parts.join(' / ');
  }
  function goal(G, id) {
    var c = chap(id || (G.scn && G.scn.id)); if (!c) return null;
    var lim = (G.scn && G.scn.id === c.id) ? G.scn.lim : c.goal.lim, m = metrics(G), r = evalGoal(c, m, G.over, lim);
    r.m = m; r.lim = lim; r.progressText = progressText(c, m, lim); r.id = c.id; return r;
  }

  // ---------------------------------------------------------------- perks (zoo charter): sums of effects over bought levels
  function perkEffects(perks) {
    var eff = { money: 0, appeal: 0, rep: 0, x: 0, helpers: 0, keep: 0, up: [], slotAnimals: 0 };
    (DATA.perks || []).forEach(function (pk) {
      var lv = (perks && perks[pk.id]) || 0;
      for (var i = 0; i < lv && i < pk.levels.length; i++) {
        var s = pk.levels[i].set || {};
        ['money', 'appeal', 'rep', 'x', 'helpers', 'keep', 'slotAnimals'].forEach(function (k) { if (s[k]) eff[k] += s[k]; });
        if (s.up && eff.up.indexOf(s.up) < 0) eff.up.push(s.up);
      }
    });
    return eff;
  }
  function perkCost(perkId, level) { var pk = (DATA.perks || []).filter(function (x) { return x.id === perkId; })[0]; return pk && pk.levels[level - 1] ? pk.levels[level - 1].cost : null; }

  // ---------------------------------------------------------------- setup
  function addParam(P, k, v) {
    if (k === 'rb') { P.rb = P.rb || {}; for (var q in v) P.rb[q] = (P.rb[q] || 0) + v[q]; return; }
    if (typeof v === 'number') { var base = P[k] != null ? P[k] : (k === 'money' ? 25 : k === 'keep' ? 4 : 0); P[k] = base + v; } else P[k] = v;
  }
  function mergeParams(c, flags, easier) {
    var P = clone(c.setup);
    (c.ifs || []).forEach(function (f) { if (flags && flags[f.flag] === f.v) for (var k in f.setup) addParam(P, k, f.setup[k]); });
    if (easier && c.easier && c.easier.setup) for (var k2 in c.easier.setup) addParam(P, k2, c.easier.setup[k2]);
    return P;
  }
  function setup(id, perks, flags, o) {
    o = o || {};
    var c = o.chap || chap(id); if (!c) throw new Error('unknown scenario ' + id);
    var P = mergeParams(c, flags, o.easier), eff = perkEffects(perks || {});
    var np = P.np || 2, seed = o.seed || P.seed || (1000 + hashStr(id) % 90000);
    var rv = (P.rival || ['easy']).slice(); if (o.easier && c.easier && c.easier.rival) rv = rv.map(function () { return c.easier.rival; });
    if (o.step) rv = rv.map(function (a) { var T = ['easy', 'normal', 'hard']; return T[Math.max(0, Math.min(2, T.indexOf(a) + o.step))]; });   // Easy / Medium / Hard of the whole journey
    var rn = P.rnames || (c.opponent && c.opponent.names) || [c.opponent ? c.opponent.name : 'Rival'];
    var seats = [{ ai: null, name: 'You' }];
    for (var i = 1; i < np; i++) seats.push({ ai: rv[(i - 1) % rv.length], name: rn[(i - 1) % rn.length] });
    var opts = { players: np, seats: seats, seed: seed, map: P.map || 'A' };
    if (np === 1) opts.solo = P.solo || 'normal';
    if (P.rmap && np > 1) { opts.maps = [P.map || 'A']; for (var j = 1; j < np; j++) opts.maps.push(P.rmap); }
    var feat = feats(id);
    var tweak = function (G) { tweakGame(G, c, P, eff, feat, o); return G; };
    return { opts: opts, tweak: tweak, params: P, perks: eff, feats: feat };
  }
  function start(id, perks, flags, o) { var s = setup(id, perks, flags, o); return s.tweak(WH.newGame(s.opts)); }

  function strip(G, id) {
    [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); });
    G.disp = G.disp.map(function (x) { return x === id ? null : x; });
    G.pl.forEach(function (p) { var k; while ((k = p.hand.indexOf(id)) >= 0) p.hand.splice(k, 1); });
  }
  // promised cards are kept for the player (pre-filled in the 'keep' decision); the other cards are the usual random 8 and the player picks the rest
  function giveHand(G, specs, seed) {
    var p = G.pl[0], fixed = [], used = {};
    (specs || []).forEach(function (sp, si) {
      if (sp.sponsor) {   // sponsors with no icon requirement
        var sps = D.sponsors.filter(function (x) { return !Object.keys(x.req).length && x.lvl <= (sp.maxLvl || 4) && !x.rock && !x.water && !used[x.id]; });
        for (var q = 0; q < (sp.n || 1) && sps.length; q++) { var z = sps.splice((hashStr(seed + ':s' + si) + q * 31) % sps.length, 1)[0]; used[z.id] = 1; fixed.push(z.id); }
        return;
      }
      var pool = D.animals.filter(function (a) {
        return a.std && (sp.maxCost == null || a.cost <= sp.maxCost) && (sp.maxSize == null || a.size <= sp.maxSize) && (sp.minSize == null || a.size >= sp.minSize) &&
          (!sp.cat || a.cat.indexOf(sp.cat) >= 0) && (!sp.cont || a.cont.indexOf(sp.cont) >= 0) && (!sp.minRock || a.rock >= sp.minRock) && (!sp.minWater || a.water >= sp.minWater) &&
          (sp.noReq === false || !Object.keys(a.req).length) && !used[a.id];
      });
      var h = hashStr(seed + ':' + si);
      for (var n = 0; n < (sp.n || 1) && pool.length; n++) { var a = pool.splice((h + n * 7919) % pool.length, 1)[0]; used[a.id] = 1; fixed.push(a.id); }
    });
    fixed.forEach(function (id) { strip(G, id); });
    while (p.hand.length < 8 && G.deck.length) p.hand.push(G.deck.pop());
    G.pend.forEach(function (d) { if (d.k === 'keep' && d.seat === 0) d.kept = (d.kept || []).concat(fixed); });
  }
  function pickBlocked(G, n, seed) {
    var I = WH.MAP.info('A'), kiosk = I.m.kiosk, cand = [];
    I.keys.forEach(function (k) {
      if (!I.buildable(k) || I.cells[k].bonus || I.cells[k].t === '2') return;
      if (WH.MAP.dist(kiosk, k) < 3) return;
      cand.push(k);
    });
    var out = [], h = seed;
    while (out.length < n && cand.length) { h = (h * 1103515245 + 12345) % 2147483648; out.push(cand.splice(h % cand.length, 1)[0]); }
    return out;
  }
  function tweakGame(G, c, P, eff, feat, o) {
    var p = G.pl[0], seed = G.seed;
    G.scn = { id: c.id, lim: c.goal.lim + (P.lim || 0), feats: feat, all: !!o.all };
    if (P.cover && !o.all) G.scn.cover = P.cover;   // starter table: map columns >= cover are covered (not part of the board yet)
    var boost = function (q, b) { if (b.money) q.money += b.money; if (b.appeal) q.appeal = Math.min(D.maxAppeal, q.appeal + b.appeal); if (b.cons) q.cons += b.cons; if (b.rep) q.rep = Math.min(D.maxRep, q.rep + b.rep); };
    // every seat: head start to shorten the game
    if (P.ff) { var ffc = Math.ceil(P.ff / 8); G.pl.forEach(function (q) { boost(q, { appeal: P.ff - 2 * ffc, cons: ffc }); }); }   // ff = total points of head start (3/4 appeal, 1/4 as conservation)
    var me = { money: (P.money != null ? P.money - 25 : 0) + eff.money, appeal: (P.appeal || 0) + eff.appeal, cons: P.cons || 0, rep: (P.rep || 0) + eff.rep };
    var e = P.edge || 0;
    if (e > 0) { me.appeal += 2 * e; me.money += 3 * e; }
    boost(p, me);
    for (var s = 1; s < G.n; s++) {
      var rb = P.rb ? clone(P.rb) : {};
      if (e < 0) { rb.appeal = (rb.appeal || 0) - 2 * e; rb.money = (rb.money || 0) - 3 * e; }
      boost(G.pl[s], rb);
    }
    p.x = Math.min(D.maxX, p.x + (P.x || 0) + eff.x);
    for (var h = 0; h < (P.helpers || 0) + eff.helpers; h++) if (p.wTotal < 4) { p.wTotal++; p.wFree++; }
    if (P.slots) { var order = P.slots.slice(); p.slots = order.concat(KINDS.filter(function (k) { return order.indexOf(k) < 0; })).slice(0, 5); }
    if (eff.slotAnimals && p.slots.indexOf('animals') < eff.slotAnimals - 1) { p.slots.splice(p.slots.indexOf('animals'), 1); p.slots.splice(eff.slotAnimals - 1, 0, 'animals'); }
    (P.up || []).concat(eff.up).forEach(function (k) { p.up[k] = true; });
    if (P.hand) giveHand(G, P.hand, seed);
    var keep = (P.keep || 4) + eff.keep;
    G.pend.forEach(function (d) { if (d.k === 'keep' && d.seat === 0) d.n = Math.min(8, keep); });
    if (P.blocked && G.pl[0].map === 'A') pickBlocked(G, P.blocked, seed).forEach(function (k) { p.bld.push({ type: 'pavilion', cells: [k], occ: false, tok: 0, an: [], pre: true, blocked: true }); });
    (P.pre || []).forEach(function (t) {
      var I = WH.MAP.info(p.map), ls = WH.API.legalPlacements(G, 0, t).filter(function (cs) { return cs.every(function (k) { return !I.cells[k].bonus && !covered(G, k); }); });
      if (!ls.length) ls = WH.API.legalPlacements(G, 0, t);
      if (ls.length) p.bld.push({ type: t, cells: ls[Math.floor(ls.length / 2)].slice(), occ: false, tok: 0, an: [], pre: true });
    });
  }

  // ---------------------------------------------------------------- goal items (one pip row per test) and story events (data: chapter.event)
  //   goalItems(G) -> [{label, have, need, done}]   event(G) -> the chapter's mid-scenario event when due (seat 0 turn start), else null
  //   choose(G, i) applies option i's eff ({money, appeal, cons, rep} for me; {rival:{...}} for every rival; snap:true = best display card to my hand)
  function goalItems(G) {
    var c = chap(G.scn && G.scn.id); if (!c) return [];
    var m = metrics(G);
    return c.goal.tests.filter(function (t) { return !isLimit(t) && t.m !== 'won'; }).map(function (t) {
      var have = m[t.m] || 0; return { label: t.label || LBL[t.m] || t.m, have: have, need: t.v, done: pass(m, t) }; });
  }
  function event(G) {
    var c = chap(G.scn && G.scn.id); if (!c || !c.event || G.over || G.scn.ev != null) return null;
    var t = G.pend[G.pend.length - 1]; if (!t || t.seat !== 0 || t.k !== 'turn') return null;
    return Math.floor(G.turn / G.n) >= (c.event.round || 3) ? c.event : null;
  }
  function boostP(q, b) {
    if (b.money) q.money = Math.max(0, q.money + b.money);
    if (b.appeal) q.appeal = Math.max(0, Math.min(D.maxAppeal, q.appeal + b.appeal));
    if (b.cons) q.cons = Math.max(0, q.cons + b.cons);
    if (b.rep) q.rep = Math.max(0, Math.min(D.maxRep, q.rep + b.rep));
  }
  function choose(G, i) {   // applies once, whatever the pending decision is now (the card may wait through a rival move)
    var c0 = chap(G.scn && G.scn.id), ev = c0 && c0.event; if (!ev || G.over || G.scn.ev != null) return false;
    var o = ev.opts[i] || ev.opts[0], e = o.eff || {};
    boostP(G.pl[0], e);
    if (e.rival) for (var s = 1; s < G.n; s++) boostP(G.pl[s], e.rival);
    if (e.snap) {   // take the best-appeal animal on the display into your hand
      var bi = -1, bv = -1; G.disp.forEach(function (id, k) { var a = id && WH.CARD[id]; if (a && a.type === 'animal' && (a.ap || 0) > bv) { bv = a.ap || 0; bi = k; } });
      if (bi >= 0) { WH.API.takeDisp(G, 0, bi); WH.API.refill(G); }
    }
    G.scn.ev = i;
    G.log.push({ seat: 0, what: 'chose "' + o.label + '"', why: ev.title || 'story event' });
    return true;
  }

  var api = { setup: setup, start: start, goal: goal, filter: filter, metrics: metrics, evalGoal: evalGoal, progressText: progressText, feats: feats, chap: chap, chapters: chapters,
    perkEffects: perkEffects, perkCost: perkCost, LBL: LBL, END: END, isLimit: isLimit, pass: pass, goalItems: goalItems, event: event, choose: choose, data: function () { return DATA; } };
  return api;
})();
if (typeof module !== 'undefined') module.exports = WH_SCEN;
