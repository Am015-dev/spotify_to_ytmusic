// Wildhaven journey: the set-up and the goal of a stop. Pure, DOM-free, node-requireable; uses the engine's own API only (no rule changes).
//   WH_SCEN.start(id, perks, o) -> G    o: {easier, lv: 0 | 1 | 2 (Easy, Medium, Hard), seed}    perks: {id: 1} = the tool taken along (campaign.json perks)
//   WH_SCEN.goal(G, id) -> {done, lost, stars, got: [b, b, b], progressText, m}: ask at every turn start of seat 0 and at the end of the game
//   WH_SCEN.filter(G, moves) -> the moves of the features that are open (seat 0), metrics(G), feats(id), goalItems(G)
// Data: campaign.json, written by gen-journey.js. chapter.setup holds for EVERY zoo: np (players), map, solo, money, helpers, x, slots, up, blocked (spaces of ice, map A), ff (points everybody
//   starts with, 3/4 appeal and 1/4 conservation: a shorter game). For the player's own goals only: hand (cards that wait), cover (columns of the map that are not open yet).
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
    if (!G || !G.scn || !moves.length) return moves;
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

  // ---------------------------------------------------------------- tools: every one gives something and costs something
  function perkEffects(perks) {
    var eff = { money: 0, appeal: 0, helpers: 0, keep: 0, up: [] };
    (DATA.perks || []).forEach(function (pk) { if (!perks || !perks[pk.id]) return; for (var k in pk.set) if (k === 'up') eff.up.push(pk.set.up); else eff[k] += pk.set[k]; });
    return eff;
  }

  // ---------------------------------------------------------------- setup
  function setup(id, perks, o) {
    o = o || {};
    var c = o.chap || chap(id); if (!c) throw new Error('unknown scenario ' + id);
    var P = clone(c.setup), eff = perkEffects(perks), lv = o.lv == null ? 1 : o.lv, np = P.np || 2, seats = [{ ai: null, name: 'You' }], who = [c.opponent, c.opponent2];
    for (var i = 1; i < np; i++) seats.push({ ai: 'normal', name: who[i - 1].name });
    var opts = { players: np, seats: seats, seed: o.seed || 1000 + hashStr(id) % 90000, map: P.map || 'A' };
    if (np === 1) opts.solo = P.solo || 'normal';
    var skill = Math.max(0, c.opponent.skill[lv] - (o.easier ? .6 : 0)), feat = feats(id);
    return { opts: opts, params: P, perks: eff, feats: feat, tweak: function (G) {
      for (var i = 1; i < G.n; i++) { G.seats[i].skill = skill; G.seats[i].taste = who[i - 1].taste; }   // how well and in which way the rivals play (src/ai.js)
      tweakGame(G, c, P, eff, feat, c.goal.lims[lv] + (o.easier ? 4 : 0)); return G; } };
  }
  function start(id, perks, o) { var s = setup(id, perks, o); return s.tweak(WH.newGame(s.opts)); }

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
  function tweakGame(G, c, P, eff, feat, lim) {
    var me = G.pl[0], seed = G.seed, ffc = Math.ceil((P.ff || 0) / 8), ice = P.blocked && me.map === 'A' ? pickBlocked(G, P.blocked, seed) : [];
    G.scn = { id: c.id, lim: lim, feats: feat };
    if (P.cover) G.scn.cover = P.cover;   // map columns from here on are not open yet
    G.pl.forEach(function (q) {   // the same for every zoo
      q.appeal = Math.min(D.maxAppeal, q.appeal + (P.ff || 0) - 2 * ffc); q.cons += ffc;
      if (P.money != null) q.money += P.money - 25;
      q.x = Math.min(D.maxX, q.x + (P.x || 0));
      for (var h = 0; h < (P.helpers || 0) && q.wTotal < 4; h++) { q.wTotal++; q.wFree++; }
      if (P.slots) q.slots = P.slots.slice();
      (P.up || []).forEach(function (k) { q.up[k] = true; });
      ice.forEach(function (k) { q.bld.push({ type: 'pavilion', cells: [k], occ: false, tok: 0, an: [], pre: true, blocked: true }); });
    });
    me.appeal += eff.appeal; me.money = Math.max(0, me.money + eff.money); eff.up.forEach(function (k) { me.up[k] = true; });
    if (eff.helpers && me.wTotal < 4) { me.wTotal++; me.wFree++; }
    if (P.hand) giveHand(G, P.hand, seed);
    G.pend.forEach(function (d) { if (d.k === 'keep' && d.seat === 0) d.n = 4 + eff.keep; });
  }

  // ---------------------------------------------------------------- goal items (one pip row per test)
  //   goalItems(G) -> [{label, have, need, done}]
  function goalItems(G) {
    var c = chap(G.scn && G.scn.id); if (!c) return [];
    var m = metrics(G);
    return c.goal.tests.filter(function (t) { return !isLimit(t) && t.m !== 'won'; }).map(function (t) {
      var have = m[t.m] || 0; return { label: t.label || LBL[t.m] || t.m, have: have, need: t.v, done: pass(m, t) }; });
  }
  var api = { setup: setup, start: start, goal: goal, filter: filter, metrics: metrics, evalGoal: evalGoal, progressText: progressText, feats: feats, chap: chap, chapters: chapters,
    perkEffects: perkEffects, LBL: LBL, END: END, isLimit: isLimit, pass: pass, goalItems: goalItems, data: function () { return DATA; } };
  return api;
})();
if (typeof module !== 'undefined') module.exports = WH_SCEN;
