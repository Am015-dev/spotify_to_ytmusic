// Wickdeep monster stat cards: printed tables (normal / elite) per scenario level 0-7, as on a physical stat card.
// Rows are literal data (tuned once from the old per-type curves, then by hand); D.monStats reads these. Loads after content.js.
(function (g) {
  'use strict';
  var D = g.WDD;
  D.STAT = {
    rat: { n: [{hp:2,mv:3,atk:1}, {hp:2,mv:3,atk:1}, {hp:3,mv:3,atk:1}, {hp:4,mv:3,atk:2}, {hp:4,mv:3,atk:2}, {hp:5,mv:4,atk:3}, {hp:6,mv:4,atk:3}, {hp:6,mv:4,atk:3}],
      e: [{hp:4,mv:3,atk:2}, {hp:4,mv:3,atk:2}, {hp:5,mv:3,atk:2}, {hp:7,mv:4,atk:3}, {hp:7,mv:4,atk:3,shd:1}, {hp:8,mv:5,atk:4,shd:1}, {hp:10,mv:5,atk:4,shd:1}, {hp:10,mv:5,atk:4,shd:1}] },
    bat: { n: [{hp:3,mv:4,atk:1}, {hp:3,mv:4,atk:1}, {hp:4,mv:4,atk:1}, {hp:5,mv:4,atk:2}, {hp:5,mv:4,atk:2}, {hp:6,mv:5,atk:3}, {hp:7,mv:5,atk:3}, {hp:7,mv:5,atk:4}],
      e: [{hp:5,mv:4,atk:2}, {hp:5,mv:4,atk:2}, {hp:7,mv:4,atk:2}, {hp:8,mv:5,atk:3}, {hp:8,mv:5,atk:3,shd:1}, {hp:10,mv:6,atk:4,shd:1}, {hp:12,mv:6,atk:4,shd:1}, {hp:12,mv:6,atk:5,shd:1}] },
    spider: { n: [{hp:3,mv:3,atk:2}, {hp:3,mv:3,atk:2}, {hp:4,mv:3,atk:2}, {hp:5,mv:3,atk:3}, {hp:6,mv:3,atk:3}, {hp:7,mv:3,atk:4}, {hp:8,mv:3,atk:4}, {hp:9,mv:3,atk:4}],
      e: [{hp:5,mv:3,atk:3}, {hp:5,mv:3,atk:3}, {hp:7,mv:3,atk:3}, {hp:8,mv:3,atk:4}, {hp:10,mv:3,atk:4,shd:1}, {hp:12,mv:3,atk:5,shd:1}, {hp:13,mv:3,atk:5,shd:1}, {hp:15,mv:3,atk:5,shd:1}] },
    ooze: { n: [{hp:5,mv:1,atk:2,shd:1}, {hp:6,mv:1,atk:2,shd:1}, {hp:7,mv:1,atk:2,shd:1}, {hp:8,mv:1,atk:3,shd:1}, {hp:9,mv:1,atk:3,shd:1}, {hp:11,mv:1,atk:4,shd:1}, {hp:12,mv:1,atk:4,shd:2}, {hp:13,mv:1,atk:5,shd:2}],
      e: [{hp:8,mv:1,atk:3,shd:2}, {hp:10,mv:1,atk:3,shd:2}, {hp:12,mv:1,atk:3,shd:2}, {hp:13,mv:1,atk:4,shd:2}, {hp:15,mv:1,atk:4,shd:2}, {hp:18,mv:1,atk:5,shd:2}, {hp:20,mv:1,atk:5,shd:2}, {hp:21,mv:1,atk:6,shd:2}] },
    hush: { n: [{hp:3,mv:2,atk:2,rng:3}, {hp:3,mv:2,atk:2,rng:3}, {hp:4,mv:2,atk:2,rng:3}, {hp:5,mv:2,atk:3,rng:3}, {hp:6,mv:2,atk:3,rng:3}, {hp:7,mv:2,atk:4,rng:3}, {hp:7,mv:2,atk:4,rng:3}, {hp:8,mv:2,atk:4,rng:3}],
      e: [{hp:5,mv:2,atk:3,rng:3}, {hp:5,mv:2,atk:3,rng:3}, {hp:7,mv:2,atk:3,rng:3}, {hp:8,mv:2,atk:4,rng:3}, {hp:10,mv:2,atk:4,rng:4,shd:1}, {hp:12,mv:2,atk:5,rng:4,shd:1}, {hp:12,mv:2,atk:5,rng:4,shd:1}, {hp:13,mv:2,atk:5,rng:4,shd:1}] },
    monk: { n: [{hp:4,mv:2,atk:2,rng:3}, {hp:5,mv:2,atk:2,rng:3}, {hp:6,mv:2,atk:2,rng:3}, {hp:7,mv:2,atk:3,rng:3}, {hp:8,mv:2,atk:3,rng:3}, {hp:9,mv:2,atk:4,rng:3}, {hp:10,mv:2,atk:4,rng:3}, {hp:11,mv:2,atk:5,rng:3}],
      e: [{hp:7,mv:2,atk:3,rng:3}, {hp:8,mv:2,atk:3,rng:3}, {hp:10,mv:2,atk:3,rng:3}, {hp:12,mv:2,atk:4,rng:3}, {hp:13,mv:2,atk:4,rng:4,shd:1}, {hp:15,mv:2,atk:5,rng:4,shd:1}, {hp:16,mv:2,atk:5,rng:4,shd:1}, {hp:18,mv:2,atk:6,rng:4,shd:1}] },
    wight: { n: [{hp:6,mv:2,atk:3}, {hp:7,mv:2,atk:3}, {hp:8,mv:2,atk:3}, {hp:9,mv:2,atk:4}, {hp:11,mv:2,atk:4}, {hp:12,mv:2,atk:5}, {hp:13,mv:2,atk:5}, {hp:15,mv:2,atk:6}],
      e: [{hp:10,mv:2,atk:4}, {hp:12,mv:2,atk:4}, {hp:13,mv:2,atk:4}, {hp:15,mv:2,atk:5}, {hp:18,mv:2,atk:5,shd:1}, {hp:20,mv:2,atk:6,shd:1}, {hp:21,mv:2,atk:6,shd:1}, {hp:24,mv:2,atk:7,shd:1}] },
    ogre: { n: [{hp:9,mv:2,atk:4}, {hp:10,mv:2,atk:4}, {hp:12,mv:2,atk:5}, {hp:14,mv:2,atk:5}, {hp:16,mv:2,atk:6}, {hp:18,mv:2,atk:6}, {hp:19,mv:2,atk:7}, {hp:21,mv:2,atk:7}],
      e: [{hp:15,mv:2,atk:5}, {hp:16,mv:2,atk:5}, {hp:20,mv:2,atk:6}, {hp:23,mv:2,atk:6}, {hp:26,mv:2,atk:7,shd:1}, {hp:29,mv:2,atk:7,shd:1}, {hp:31,mv:2,atk:8,shd:1}, {hp:34,mv:2,atk:8,shd:1}] },
    crab: { n: [{hp:4,mv:2,atk:2,shd:2}, {hp:4,mv:2,atk:2,shd:2}, {hp:5,mv:2,atk:2,shd:2}, {hp:6,mv:2,atk:3,shd:2}, {hp:7,mv:2,atk:3,shd:2}, {hp:8,mv:2,atk:4,shd:2}, {hp:9,mv:2,atk:4,shd:3}, {hp:10,mv:2,atk:4,shd:3}],
      e: [{hp:7,mv:2,atk:3,shd:3}, {hp:7,mv:2,atk:3,shd:3}, {hp:8,mv:2,atk:3,shd:3}, {hp:10,mv:2,atk:4,shd:3}, {hp:12,mv:2,atk:4,shd:3}, {hp:13,mv:2,atk:5,shd:3}, {hp:15,mv:2,atk:5,shd:3}, {hp:16,mv:2,atk:5,shd:3}] },
    hound: { n: [{hp:4,mv:4,atk:2}, {hp:5,mv:4,atk:2}, {hp:6,mv:4,atk:2}, {hp:7,mv:4,atk:3}, {hp:8,mv:4,atk:3}, {hp:9,mv:5,atk:4}, {hp:10,mv:5,atk:4}, {hp:11,mv:5,atk:5}],
      e: [{hp:7,mv:4,atk:3}, {hp:8,mv:4,atk:3}, {hp:10,mv:4,atk:3}, {hp:12,mv:5,atk:4}, {hp:13,mv:5,atk:4,shd:1}, {hp:15,mv:6,atk:5,shd:1}, {hp:16,mv:6,atk:5,shd:1}, {hp:18,mv:6,atk:6,shd:1}] },
    mimic: { n: [{hp:7,mv:1,atk:4,ret:1}, {hp:8,mv:1,atk:4,ret:1}, {hp:10,mv:1,atk:5,ret:1}, {hp:11,mv:1,atk:5,ret:1}, {hp:13,mv:1,atk:6,ret:1}, {hp:14,mv:1,atk:6,ret:2}, {hp:16,mv:1,atk:7,ret:2}, {hp:17,mv:1,atk:7,ret:2}],
      e: [{hp:12,mv:1,atk:5,ret:2}, {hp:13,mv:1,atk:5,ret:2}, {hp:16,mv:1,atk:6,ret:2}, {hp:18,mv:1,atk:6,ret:2}, {hp:21,mv:1,atk:7,shd:1,ret:2}, {hp:23,mv:1,atk:7,shd:1,ret:2}, {hp:26,mv:1,atk:8,shd:1,ret:2}, {hp:28,mv:1,atk:8,shd:1,ret:2}] },
    ghoul: { n: [{hp:7,mv:3,atk:3,ret:1}, {hp:8,mv:3,atk:3,ret:1}, {hp:9,mv:3,atk:3,ret:1}, {hp:11,mv:3,atk:4,ret:1}, {hp:12,mv:3,atk:4,ret:1}, {hp:14,mv:3,atk:5,ret:2}, {hp:15,mv:3,atk:5,ret:2}, {hp:16,mv:3,atk:6,ret:2}],
      e: [{hp:12,mv:3,atk:4,ret:2}, {hp:13,mv:3,atk:4,ret:2}, {hp:15,mv:3,atk:4,ret:2}, {hp:18,mv:3,atk:5,ret:2}, {hp:20,mv:3,atk:5,shd:1,ret:2}, {hp:23,mv:3,atk:6,shd:1,ret:2}, {hp:24,mv:3,atk:6,shd:1,ret:2}, {hp:26,mv:3,atk:7,shd:1,ret:2}] },
    bandit: { n: [{hp:4,mv:3,atk:3}, {hp:5,mv:3,atk:3}, {hp:6,mv:3,atk:3}, {hp:7,mv:3,atk:4}, {hp:8,mv:3,atk:4}, {hp:9,mv:4,atk:5}, {hp:10,mv:4,atk:5}, {hp:11,mv:4,atk:5}],
      e: [{hp:7,mv:3,atk:4}, {hp:8,mv:3,atk:4}, {hp:10,mv:3,atk:4}, {hp:12,mv:4,atk:5}, {hp:13,mv:4,atk:5,shd:1}, {hp:15,mv:5,atk:6,shd:1}, {hp:16,mv:5,atk:6,shd:1}, {hp:18,mv:5,atk:6,shd:1}] },
    archer: { n: [{hp:3,mv:2,atk:2,rng:4}, {hp:3,mv:2,atk:2,rng:4}, {hp:4,mv:2,atk:2,rng:4}, {hp:5,mv:2,atk:3,rng:4}, {hp:6,mv:2,atk:3,rng:4}, {hp:7,mv:2,atk:4,rng:4}, {hp:8,mv:2,atk:4,rng:4}, {hp:9,mv:2,atk:5,rng:4}],
      e: [{hp:5,mv:2,atk:3,rng:4}, {hp:5,mv:2,atk:3,rng:4}, {hp:7,mv:2,atk:3,rng:4}, {hp:8,mv:2,atk:4,rng:4}, {hp:10,mv:2,atk:4,rng:5,shd:1}, {hp:12,mv:2,atk:5,rng:5,shd:1}, {hp:13,mv:2,atk:5,rng:5,shd:1}, {hp:15,mv:2,atk:6,rng:5,shd:1}] },
    acolyte: { n: [{hp:4,mv:2,atk:3,rng:3}, {hp:4,mv:2,atk:3,rng:3}, {hp:5,mv:2,atk:3,rng:3}, {hp:6,mv:2,atk:4,rng:3}, {hp:7,mv:2,atk:4,rng:3}, {hp:8,mv:2,atk:5,rng:3}, {hp:9,mv:2,atk:5,rng:3}, {hp:10,mv:2,atk:5,rng:3}],
      e: [{hp:7,mv:2,atk:4,rng:3}, {hp:7,mv:2,atk:4,rng:3}, {hp:8,mv:2,atk:4,rng:3}, {hp:10,mv:2,atk:5,rng:3}, {hp:12,mv:2,atk:5,rng:4,shd:1}, {hp:13,mv:2,atk:6,rng:4,shd:1}, {hp:15,mv:2,atk:6,rng:4,shd:1}, {hp:16,mv:2,atk:6,rng:4,shd:1}] },
    thrall: { n: [{hp:6,mv:2,atk:2,shd:1}, {hp:7,mv:2,atk:2,shd:1}, {hp:8,mv:2,atk:2,shd:1}, {hp:9,mv:2,atk:3,shd:1}, {hp:10,mv:2,atk:3,shd:1}, {hp:12,mv:2,atk:4,shd:1}, {hp:13,mv:2,atk:4,shd:2}, {hp:14,mv:2,atk:5,shd:2}],
      e: [{hp:10,mv:2,atk:3,shd:2}, {hp:12,mv:2,atk:3,shd:2}, {hp:13,mv:2,atk:3,shd:2}, {hp:15,mv:2,atk:4,shd:2}, {hp:16,mv:2,atk:4,shd:2}, {hp:20,mv:2,atk:5,shd:2}, {hp:21,mv:2,atk:5,shd:2}, {hp:23,mv:2,atk:6,shd:2}] },
    nun: { n: [{hp:4,mv:2,atk:1,rng:2}, {hp:4,mv:2,atk:1,rng:2}, {hp:5,mv:2,atk:1,rng:2}, {hp:6,mv:2,atk:2,rng:2}, {hp:7,mv:2,atk:2,rng:2}, {hp:8,mv:2,atk:2,rng:2}, {hp:9,mv:2,atk:3,rng:2}, {hp:10,mv:2,atk:3,rng:2}],
      e: [{hp:7,mv:2,atk:2,rng:2}, {hp:7,mv:2,atk:2,rng:2}, {hp:8,mv:2,atk:2,rng:2}, {hp:10,mv:2,atk:3,rng:2}, {hp:12,mv:2,atk:3,rng:3,shd:1}, {hp:13,mv:2,atk:3,rng:3,shd:1}, {hp:15,mv:2,atk:4,rng:3,shd:1}, {hp:16,mv:2,atk:4,rng:3,shd:1}] },
    mother: { n: [{hp:6,mv:1,atk:2}, {hp:7,mv:1,atk:2}, {hp:8,mv:1,atk:2}, {hp:9,mv:1,atk:3}, {hp:10,mv:1,atk:3}, {hp:12,mv:1,atk:4}, {hp:13,mv:1,atk:4}, {hp:14,mv:1,atk:4}],
      e: [{hp:10,mv:1,atk:3}, {hp:12,mv:1,atk:3}, {hp:13,mv:1,atk:3}, {hp:15,mv:1,atk:4}, {hp:16,mv:1,atk:4,shd:1}, {hp:20,mv:1,atk:5,shd:1}, {hp:21,mv:1,atk:5,shd:1}, {hp:23,mv:1,atk:5,shd:1}] },
    mole: { n: [{hp:5,mv:3,atk:2}, {hp:6,mv:3,atk:2}, {hp:7,mv:3,atk:2}, {hp:8,mv:3,atk:3}, {hp:9,mv:3,atk:3}, {hp:10,mv:3,atk:4}, {hp:11,mv:3,atk:4}, {hp:12,mv:3,atk:5}],
      e: [{hp:8,mv:3,atk:3}, {hp:10,mv:3,atk:3}, {hp:12,mv:3,atk:3}, {hp:13,mv:3,atk:4}, {hp:15,mv:3,atk:4,shd:1}, {hp:16,mv:3,atk:5,shd:1}, {hp:18,mv:3,atk:5,shd:1}, {hp:20,mv:3,atk:6,shd:1}] },
    lancer: { n: [{hp:5,mv:2,atk:3,shd:1,pierce:2}, {hp:6,mv:2,atk:3,shd:1,pierce:2}, {hp:7,mv:2,atk:3,shd:1,pierce:2}, {hp:8,mv:2,atk:4,shd:1,pierce:2}, {hp:9,mv:2,atk:4,shd:1,pierce:2}, {hp:10,mv:2,atk:5,shd:1,pierce:2}, {hp:11,mv:2,atk:5,shd:2,pierce:2}, {hp:12,mv:2,atk:6,shd:2,pierce:2}],
      e: [{hp:8,mv:2,atk:4,shd:2,pierce:3}, {hp:10,mv:2,atk:4,shd:2,pierce:3}, {hp:12,mv:2,atk:4,shd:2,pierce:3}, {hp:13,mv:2,atk:5,shd:2,pierce:3}, {hp:15,mv:2,atk:5,shd:2,pierce:3}, {hp:16,mv:2,atk:6,shd:2,pierce:3}, {hp:18,mv:2,atk:6,shd:2,pierce:3}, {hp:20,mv:2,atk:7,shd:2,pierce:3}] }
  };
  // boss stat cards: hp is per hero (x number of heroes), attack per level; move/range/shield/immunities stay on D.BOSS
  D.BSTAT = {
    matron: [{hp:7,atk:3}, {hp:9,atk:3}, {hp:11,atk:4}, {hp:13,atk:4}, {hp:15,atk:5}, {hp:17,atk:5}, {hp:19,atk:6}, {hp:21,atk:6}],
    engine: [{hp:9,atk:3}, {hp:11,atk:3}, {hp:13,atk:4}, {hp:15,atk:4}, {hp:17,atk:5}, {hp:19,atk:5}, {hp:21,atk:6}, {hp:23,atk:6}],
    abbot: [{hp:9,atk:3}, {hp:12,atk:3}, {hp:14,atk:4}, {hp:17,atk:4}, {hp:19,atk:5}, {hp:22,atk:6}, {hp:24,atk:6}, {hp:27,atk:7}],
    unlit: [{hp:12,atk:4}, {hp:15,atk:4}, {hp:18,atk:5}, {hp:21,atk:5}, {hp:24,atk:6}, {hp:27,atk:7}, {hp:30,atk:7}, {hp:33,atk:8}]
  };
  D.monStats = function (type, L, elite) {
    var m = D.MON[type], r = D.STAT[type][elite ? 'e' : 'n'][Math.max(0, Math.min(7, L))];
    return { hp: r.hp, mv: r.mv === '-' ? null : r.mv || 0, atk: r.atk === '-' ? null : r.atk || 0, rng: r.rng || 0, shd: r.shd || 0, ret: r.ret || 0, pierce: r.pierce || 0, tg: r.tg || 1,   // '-' = dash (cannot do it)
      fly: m.fly || m.bur ? 1 : undefined, poi: m.poi, wnd: m.wnd, mud: m.mud };
  };
  D.bossHp = function (b, L, C) { return D.BSTAT[b][Math.max(0, Math.min(7, L))].hp * C; };
  D.bossAtk = function (b, L) { return D.BSTAT[b][Math.max(0, Math.min(7, L))].atk; };
})(typeof window !== 'undefined' ? window : globalThis);
// hold-out tuning: these survive scenarios also get end-of-round reinforcements (engine reinforce())
(function (g) { var D = g.WDD; [5, 15, 18].forEach(function (id) { if (D.SCEN && D.SCEN[id]) D.SCEN[id].goal.reinf = 1; }); var T = { 5: [6, 'Hold the foundry for 6 rounds'], 7: [4, 'Keep Old Hobb alive for 4 rounds'], 18: [10, 'Hold the steps for 10 rounds'] }; Object.keys(T).forEach(function (id) { if (D.SCEN && D.SCEN[id]) { D.SCEN[id].goal.n = T[id][0]; D.SCEN[id].goal.text = T[id][1]; } }); if (D.SCEN && D.SCEN[18]) D.SCEN[18].goal.reinf = 2; })(typeof window !== 'undefined' ? window : globalThis);
// per-scenario level tuning so the helper bot wins 35-85% everywhere (gauntlet.js): + harder, - easier
(function (g) { var D = g.WDD, A = { 1: -1, 4: -1, 5: -1, 7: -2, 8: -1, 9: 1, 18: 2, 19: 2 }; Object.keys(A).forEach(function (id) { if (D.SCEN && D.SCEN[id]) D.SCEN[id].ladj = A[id]; }); })(typeof window !== 'undefined' ? window : globalThis);
