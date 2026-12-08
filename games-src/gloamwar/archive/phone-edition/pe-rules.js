/* Basileia: Phone Edition rules (DOM-free; browser global PE, node module). PHONE-EDITION.md lists every rule (R1..) and
   pe-test.js asserts each one. A round: you roll 3 dice, place each on a province / the relic road / the corruption mat,
   press Done; the dice resolve in the order placed; then the Night Court does the same; then the round ends. */
(function (root) {
  'use strict';
  var PE = {};
  // ---------- seeded RNG (the whole game state is plain JSON: s.rs is the RNG state) ----------
  function rnd(s) { s.rs = (s.rs + 0x6D2B79F5) | 0; var t = s.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function d6(s) { return 1 + Math.floor(rnd(s) * 6); }
  PE.rnd = rnd;

  // ---------- the board: 14 provinces, cells of a Voronoi map in a 100 x 140 box ----------
  var W = 100, H = 140;
  var SEEDS = [[50, 127], [15, 119], [85, 119], [19, 92], [50, 99], [81, 92], [33, 70], [67, 68], [17, 44], [50, 43], [83, 45], [18, 15], [50, 12], [82, 16]];
  var PNAMES = ['Chrysopolis', 'Limanos', 'Pharion', 'Agrinia', 'Porthmos', 'Aspida', 'Lychnia', 'Diavata', 'Psithyra', 'Phasma Pass', 'Pyrgion', 'Thanatra', 'Kaustra', 'Mavropyle'];
  function clip(poly, a, b) {   // keep the half of poly nearer seed a than seed b
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], out = [];
    var f = function (p) { return (p[0] - mx) * nx + (p[1] - my) * ny; };
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
      if (fp <= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { var t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return out;
  }
  var CELLS = SEEDS.map(function (a, i) { var poly = [[0, 0], [W, 0], [W, H], [0, H]]; SEEDS.forEach(function (b, j) { if (j !== i) poly = clip(poly, a, b); }); return poly; });
  function adjOf(i, j) {   // two cells touch when >= 2 vertices of cell i sit on the bisector of i and j, far enough apart
    var a = SEEDS[i], b = SEEDS[j], on = CELLS[i].filter(function (p) { return Math.abs(Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(p[0] - b[0], p[1] - b[1])) < 0.01; });
    return on.length >= 2 && Math.hypot(on[0][0] - on[on.length - 1][0], on[0][1] - on[on.length - 1][1]) > 4;
  }
  PE.BOARD = { W: W, H: H, seeds: SEEDS, cells: CELLS, names: PNAMES, capital: 0, furnace: 12,
    adj: SEEDS.map(function (_, i) { return SEEDS.map(function (_, j) { return j; }).filter(function (j) { return j !== i && adjOf(i, j); }); }) };
  // the relic road: 9 spots (0 = the capital gate, 8 = the Great Furnace); each spot lies in a province (its owner changes the Watch)
  PE.ROAD = [0, 4, 4, 6, 7, 9, 9, 12, 12];
  PE.ROAD_END = 8;

  // ---------- chapters: one small board, different starts, goals and ONE twist each; the ladder adds 1-2 parts at a time ----------
  var TWISTS = {
    sleep: 'The Court will not attack your capital this time.',
    raidwarn: 'Now the Court attacks: keep figures at home.',
    raid: 'The Court rolls 4 dice.',
    walls: 'The capital starts with 2 shields.',
    storm: 'The Watch rolls 1 more die.',
    ahead: 'The relic starts 2 stations ahead.',
    aheadC: 'The relic starts 2 stations ahead, Corruption at 2.',
    tainted: 'Corruption starts at 3.',
    horse: 'Cataphracts on both sides; the Court is larger.',
    swarm: 'The Court holds more land.',
    short: 'Only 9 rounds before night falls.',
    wild: 'Free towns hold 2 figures each.',
    exposed: 'The capital starts with 1 figure.',
    long: '15 rounds, but the Watch rolls 1 more die.',
    boss: 'A Court champion holds the road; the Watch rolls 1 more die.'
  };
  PE.TWISTS = TWISTS;
  var NATIONS = {   // banner province -> one power, active while its side holds that province
    va: { side: 'E', n: 'Thrakan Horse', p: 3, pow: 'Musters here raise Cataphracts.' },
    gr: { side: 'E', n: 'Mountain Monks', p: 8, pow: 'The Watch rolls 1 die fewer.' },
    df: { side: 'E', n: 'Chaldon Smiths', p: 5, pow: 'Your shields roll 2 dice.' },
    hl: { side: 'E', n: 'Anatol Plains', p: 1, pow: '+1 figure here each round.' },
    sh: { side: 'N', n: 'Salt Corsairs', p: 13, pow: 'The Court rolls 4 dice.' },
    cv: { side: 'N', n: 'Dark Lamp Cult', p: 10, pow: 'Watch dice show 2 skulls.' },
    pt: { side: 'N', n: 'Night Throne', p: 11, pow: 'Court troops here roll +1.' }
  };
  PE.NATIONS = NATIONS;
  PE.CARDS = { fire: { n: 'Greek Fire', pow: 'Burn 2 figures in a Court province next to yours.' }, varan: { n: 'Call the Varangians', pow: '+2 Cataphracts in one of your provinces.' }, bless: { n: 'Patriarch\'s Blessing', pow: 'Corruption -2.' } };
  PE.FACES = { B: 'March', S: 'Fortify', L: 'Relic', E: 'Watch' };
  var TWIST_CYCLE = ['raid', 'walls', 'storm', 'ahead', 'tainted', 'horse', 'swarm', 'short', 'wild', 'exposed', 'long'];
  var ALLY_CYCLE = ['va', 'gr', 'df', 'hl'], FOE_CYCLE = ['sh', 'cv', 'pt'];
  PE.BAL = [5,0,1,6,4,6,9,1,8,0,2,0,2,0,1,-3,9,8,6,8,0,1,0,5,2,0,-3,0,1,0,0,0,0,-3,5,0,0,-3,5,-3,0,0,0,0,3,0,0,0,-3,0,8,0,0,0,5,0,1,0,1,0];   // BAL
  PE.STORY = null;   // [{title, opponent, intro:[{who,text}]}] from campaign.json (the browser sets it from window.CAMPAIGN)
  PE.NCH = 60;
  PE.chapter = function (n) {   // n = 1..60
    var c = { n: n, rounds: 12, relic: 0, corr: 0, watch: 1, skull: 1, horse: n >= 5, cleanse: n >= 4, cards: [], allies: [], foes: [], boss: null, twist: null, courtDice: 3 };
    c.facesE = n <= 3 ? 'BBBLLL' : 'BBSLLS';
    c.facesN = n <= 3 ? 'BBBBBB' : n <= 7 ? 'BBBBSS' : n <= 24 ? 'BBBSSE' : 'BBBSEE';
    c.lit = n <= 3 ? [0, 1, 2, 3, 4, 5] : n <= 7 ? [0, 1, 2, 3, 4, 5, 6, 7] : n <= 11 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    c.watch = n <= 7 ? 1 : 2; c.skull = n <= 3 ? 1 : 2;
    c.ai = n <= 3 ? 'easy' : n <= 20 ? 'normal' : 'hard';
    if (n >= 6) c.cards.push('fire'); if (n >= 10) c.cards.push('varan'); if (n >= 14) c.cards.push('bless');
    if (n >= 12) c.allies.push(ALLY_CYCLE[(n - 12) % 4]); if (n >= 16) c.foes.push(FOE_CYCLE[(n - 16) % 3]); if (n >= 36) c.allies.push(ALLY_CYCLE[(n - 34) % 4]); if (n >= 44) c.foes.push(FOE_CYCLE[(n - 43) % 3]);
    // starting armies: [foot, horse, shield]; E = Empire, N = Night Court, X = free towns (grey, they only defend)
    var E = {}, N = {}, X = {};
    if (n <= 3) { E = { 0: [3, 0, 0], 1: [1, 0, 0] }; N = { 5: [1, 0, 0], 3: [1, 0, 0] }; X = { 2: 1, 4: 1 }; if (n === 3) { N[5] = [2, 0, 0]; N[3] = [2, 0, 0]; } }
    else if (n <= 7) { E = { 0: [2, 0, 1], 1: [1, 0, 0], 2: [1, 0, 0] }; N = { 6: [2, 0, 0], 7: [2, 0, 0], 5: [1, 0, 0] }; X = { 3: 1, 4: 1 }; }
    else if (n <= 11) { E = { 0: [2, 0, 1], 1: [1, 0, 0], 2: [1, 0, 0], 4: [1, 0, 0] }; N = { 9: [3, 0, 0], 8: [1, 0, 0], 10: [1, 0, 0], 7: [2, 0, 0] }; X = { 3: 1, 5: 1, 6: 1 }; }
    else { E = { 0: [2, 0, 1], 1: [1, 0, 0], 2: [1, 0, 0], 4: [1, 0, 0] }; N = { 12: [3, 0, 1], 11: [1, 0, 0], 13: [1, 0, 0], 9: [2, 0, 0], 7: [1, 0, 0] }; X = { 3: 1, 5: 1, 6: 1, 8: 1, 10: 1 }; }
    c.E = E; c.N = N; c.X = X;
    c.twist = n === 1 ? 'sleep' : n === 2 ? 'raidwarn' : n === 3 ? 'ahead' : n === 7 ? 'tainted' : (n % 20 === 0 || (n > 20 && n % 10 === 5)) ? 'boss' : TWIST_CYCLE[(n * 7) % TWIST_CYCLE.length];
    var t = c.twist;
    if (n === 1) c.rounds = 7;
    if (t === 'raid') c.courtDice = 4;
    if (t === 'walls') c.E[0] = [c.E[0][0], c.E[0][1], 2];
    if (t === 'storm') c.watch += 1;
    if (t === 'ahead') { c.relic = 2; if (n > 3) c.corr = 2; }
    if (t === 'tainted') c.corr = 3;
    if (t === 'horse') { c.E[0] = [1, 1, c.E[0][2]]; if (c.E[1]) c.E[1] = [0, 1, 0]; Object.keys(c.N).forEach(function (k) { if (c.N[k][0] + c.N[k][1] < 3) c.N[k][1]++; else if (c.N[k][0] > 0) { c.N[k][0]--; c.N[k][1]++; } }); }
    if (t === 'swarm') { Object.keys(c.X).slice(-2).forEach(function (k) { c.N[k] = [1, 0, 0]; delete c.X[k]; }); }
    if (t === 'short') c.rounds = 9;
    if (t === 'wild') Object.keys(c.X).forEach(function (k) { c.X[k] = 2; });
    if (t === 'exposed') c.E[0] = [1, 0, c.E[0][2]];
    if (t === 'long') { c.rounds = 15; c.watch++; }
    if (t === 'boss') { c.boss = n <= 3 ? 5 : c.lit.indexOf(9) >= 0 ? 9 : 7; c.N[c.boss] = [1, 0, 1]; c.rounds = 12; c.watch++; }
    var b = PE.BAL[n - 1] || 0, ks = Object.keys(b > 0 ? c.N : c.E), side = b > 0 ? c.N : c.E;   // balance: extra figures from the sim tuner (pe-tune.js)
    if (b >= 9) c.courtDice = 4;   // the tuner's last step: the Court rolls a fourth die
    for (var k = 0; k < Math.min(8, Math.abs(b)); k++) { var key = ks[k % ks.length]; if (side[key][0] + side[key][1] < 3) side[key][0]++; else if (b > 0) { var fk = Object.keys(c.X).filter(function (x) { return c.X[x] < 3; })[0]; if (fk != null) c.X[fk]++; } }
    c.hold = Math.ceil(c.lit.length * 0.57);   // hold this many provinces at 3 round ends in a row = victory (8 of 14)
    var st = PE.STORY && PE.STORY[n - 1];
    c.title = st ? st.title : 'Chapter ' + n; c.opponent = st ? st.opponent : 'the Night Court'; c.intro = st ? st.intro : [];
    return c;
  };

  // ---------- state ----------
  function prov(owner, f, h, sh) { return { o: owner, f: f || 0, h: h || 0, sh: sh || 0, boss: false }; }
  PE.newGame = function (n, opt) {
    opt = opt || {}; var c = PE.chapter(n);
    var s = { v: 1, ch: n, rs: (opt.seed == null ? 1 : opt.seed) | 0, level: opt.level || 'normal', round: 1, turn: 'E', phase: 'roll',
      p: [], relic: c.relic, corr: c.corr, eyes: 0, hold: 0, dice: { E: [], N: [] }, plan: [], cardsUsed: [], win: null, why: '', log: [] };
    for (var i = 0; i < 14; i++) s.p.push(prov(null, 0, 0, 0));
    Object.keys(c.E).forEach(function (k) { var a = c.E[k]; s.p[k] = prov('E', a[0], a[1], a[2]); });
    Object.keys(c.N).forEach(function (k) { var a = c.N[k]; s.p[k] = prov('N', a[0], a[1], a[2]); });
    Object.keys(c.X).forEach(function (k) { s.p[k] = prov(null, c.X[k], 0, 0); });
    if (c.boss != null) s.p[c.boss].boss = true;
    // difficulty: Easy = the Court one tier softer and +2 rounds; Hard = one tier harder
    var tiers = ['easy', 'normal', 'hard'], ti = tiers.indexOf(c.ai) + (s.level === 'easy' ? -1 : s.level === 'hard' ? 1 : 0);
    s.ai = tiers[Math.max(0, Math.min(2, ti))]; s.rounds = c.rounds + (s.level === 'easy' ? 2 : 0);
    return s;
  };
  PE.ch = function (s) { return s._c && s._c.n === s.ch ? s._c : (Object.defineProperty(s, '_c', { value: PE.chapter(s.ch), enumerable: false, writable: true, configurable: true }), s._c); };
  PE.clone = function (s) { return JSON.parse(JSON.stringify(s)); };
  var lit = function (s, i) { return PE.ch(s).lit.indexOf(i) >= 0; };
  PE.lit = lit;
  var figs = function (p) { return p.f + p.h + (p.boss ? 1 : 0); };
  PE.figs = figs;
  var other = function (side) { return side === 'E' ? 'N' : 'E'; };
  function natOn(s, key) { var c = PE.ch(s), nat = NATIONS[key]; if (!nat) return false; var list = nat.side === 'E' ? c.allies : c.foes; return list.indexOf(key) >= 0 && s.p[nat.p].o === nat.side; }
  PE.natOn = natOn;
  PE.nDice = function (s, side) { if (side === 'E') return 3; var c = PE.ch(s); return Math.max(c.courtDice, natOn(s, 'sh') ? 4 : 3); };
  PE.owned = function (s, side) { var c = PE.ch(s); return c.lit.filter(function (i) { return s.p[i].o === side; }).length; };

  // ---------- rolling ----------
  PE.roll = function (s, force) {   // R2: the side to act rolls its dice; each face is one picture of its chapter's die (force: scripted teaching rolls)
    var c = PE.ch(s), faces = s.turn === 'E' ? c.facesE : c.facesN, n = PE.nDice(s, s.turn);
    s.dice[s.turn] = []; for (var i = 0; i < n; i++) { var f = faces[Math.floor(rnd(s) * 6)]; s.dice[s.turn].push(force && force[i] ? force[i] : f); }
    s.plan = []; s.phase = 'place'; return s.dice[s.turn].slice();
  };

  // ---------- the plan: placed dice/cards, previewed on a planned copy of the board ----------
  function movable(p) { return p.boss ? p.f + p.h : Math.max(0, p.f + p.h - 1); }
  PE.movable = movable;
  function split(p) {   // R8: all figures but one march (Cataphracts first); a champion stays and holds alone
    var n = movable(p), h = Math.min(p.h, n), f = n - h; p.h -= h; p.f -= f; return { f: f, h: h };
  }
  function bestSource(ps, side, t, s) {   // R7: a march comes from your adjacent province with the most movable figures (your capital / the Furnace only when it has more; ties: lowest number)
    var best = -1, bv = 0; PE.BOARD.adj[t].forEach(function (j) { if (ps[j].o === side && lit(s, j) && movable(ps[j]) > 0) { var q = split(JSON.parse(JSON.stringify(ps[j]))), v = q.f + q.h * 1.5 - (j === (side === 'E' ? 0 : 12) ? 0.6 : 0); if (v > bv) { bv = v; best = j; } } }); return best;
  }
  function planned(s) {   // the board after the deterministic parts of the plan (musters, shields, card troops); marches empty their source
    var ps = JSON.parse(JSON.stringify(s.p)), side = s.turn, x = { ps: ps, corr: s.corr, attacked: {}, eyes: s.eyes, relic: s.relic };
    s.plan.forEach(function (m) { applyDet(s, x, side, m); }); return x;
  }
  function applyDet(s, x, side, m) {
    var ps = x.ps, t = m.t;
    if (m.k === 'B' && t >= 0 && ps[t].o === side) { var p = ps[t]; if (figs(p) < 3) { if (horseMuster(s, side, t)) p.h++; else p.f++; } else if (p.f > 0) { p.f--; p.h++; } }
    else if (m.k === 'B' && t >= 0) { x.attacked[t] = 1; if (m.from >= 0) split(ps[m.from]); }
    else if (m.k === 'S' && t >= 0) ps[t].sh++;
    else if (m.k === 'S' && t === 'corr') x.corr = Math.max(0, x.corr - 1);
    else if (m.k === 'E') x.eyes++;
    else if (m.k === 'L') x.relic++;
    else if (m.k === 'varan') { var q = ps[t], add = 2; while (add-- > 0) { if (figs(q) < 3) q.h++; else if (q.f > 0) { q.f--; q.h++; } } }
    else if (m.k === 'fire') { var r = ps[t], k = 2; while (k-- > 0) { if (r.f) r.f--; else if (r.h) r.h--; } x.attacked[t] = 1; }
    else if (m.k === 'bless') x.corr = Math.max(0, x.corr - 2);
  }
  function horseMuster(s, side, t) { return side === 'E' && natOn(s, 'va') && t === NATIONS.va.p && PE.ch(s).horse; }
  // R3-R6: what a die face (or card) may be placed on; targets are province numbers, 'road', 'corr' or 'watch'
  PE.targets = function (s, k) {
    var side = s.turn, c = PE.ch(s), x = planned(s), ps = x.ps, out = [];
    if (k === 'L') return side === 'E' && x.relic < PE.ROAD_END ? ['road'] : [];
    if (k === 'E') return side === 'N' && x.eyes < 2 ? ['watch'] : [];
    if (k === 'bless') return side === 'E' && x.corr > 0 && s.cardsUsed.indexOf('bless') < 0 ? ['corr'] : [];
    c.lit.forEach(function (i) {
      var p = ps[i];
      if (k === 'B') {
        if (p.o === side) { if (figs(p) < 3 || (c.horse && p.f > 0)) out.push(i); }
        else if (!x.attacked[i]) { var src = bestSource(ps, side, i, s); if (src >= 0) out.push(i); }
      } else if (k === 'S') { if (p.o === side && p.sh < 2) out.push(i); }
      else if (k === 'varan') { if (p.o === side && (figs(p) < 3 || p.f > 0)) out.push(i); }
      else if (k === 'fire') { if (p.o === other(side) && figs(p) - (p.boss ? 1 : 0) > 0 && PE.BOARD.adj[i].some(function (j) { return ps[j].o === side; }) && !x.attacked[i]) out.push(i); }
    });
    if (k === 'S' && c.cleanse && side === 'E' && x.corr > 0) out.push('corr');
    if ((k === 'fire' || k === 'varan') && (side !== 'E' || s.cardsUsed.indexOf(k) >= 0 || c.cards.indexOf(k) < 0)) return [];
    return out;
  };
  // place die i (or card key) on target; returns false when the target is not legal
  PE.place = function (s, i, t) {
    var isCard = typeof i === 'string', k = isCard ? i : s.dice[s.turn][i];
    if (!isCard && s.plan.some(function (m) { return m.i === i; })) return false;
    if (isCard && s.plan.some(function (m) { return m.k === i; })) return false;
    if (PE.targets(s, k).indexOf(t) < 0) return false;
    var m = { i: isCard ? -1 : i, k: k, t: t, from: -1 };
    if (k === 'B' && typeof t === 'number' && s.p[t].o !== s.turn) m.from = bestSource(planned(s).ps, s.turn, t, s);
    s.plan.push(m); return true;
  };
  PE.unplace = function (s, i) {   // R9: drag a die back to the tray; later placements that depended on it are dropped too
    var at = s.plan.findIndex(function (m) { return typeof i === 'string' ? m.k === i : m.i === i; }); if (at < 0) return false;
    var keep = s.plan.slice(0, at), rest = s.plan.slice(at + 1); s.plan = keep;
    rest.forEach(function (m) { if (PE.targets(s, m.k).indexOf(m.t) >= 0) { if (m.k === 'B' && typeof m.t === 'number' && s.p[m.t].o !== s.turn) m.from = bestSource(planned(s).ps, s.turn, m.t, s); s.plan.push(m); } });
    return true;
  };
  PE.unplaced = function (s) { var used = s.plan.map(function (m) { return m.i; }); return s.dice[s.turn].map(function (_, i) { return i; }).filter(function (i) { return used.indexOf(i) < 0; }); };

  // ---------- battle ----------
  function sideDice(p, att, s, side, i) {   // R11: one die per figure; a Cataphract or the champion adds +1; each shield adds a defender die
    var d = [], plus = side === 'N' && natOn(s, 'pt') && i === NATIONS.pt.p ? 1 : 0, k;
    for (k = 0; k < p.f; k++) d.push({ b: plus, kind: 'f' });
    for (k = 0; k < p.h; k++) d.push({ b: 1 + plus, kind: 'h' });
    if (p.boss) { d.push({ b: 1, kind: 'boss' }); d.push({ b: 1, kind: 'boss' }); d.push({ b: 1, kind: 'boss' }); }
    if (!att && (i === 0 || i === 12)) d.push({ b: 0, kind: 'w' });   // R29: the capital's golden walls and the Furnace's gate always roll one extra defender die
    if (!att) { var smith = p.o === 'E' && natOn(s, 'df') ? 2 : 1; for (k = 0; k < p.sh * smith; k++) d.push({ b: 0, kind: 's' }); }
    return d;
  }
  function battle(rngS, att, def, s, side, from, t) {   // R12: highest vs highest; ties go to the attacker; each lost pair costs one figure
    var a = sideDice(att, true, s, side, from).map(function (x) { return { v: d6(rngS), b: x.b, kind: x.kind }; });
    var d = sideDice(def, false, s, other(side), t).map(function (x) { return { v: d6(rngS), b: x.b, kind: x.kind }; });
    var tot = function (x) { return Math.min(7, x.v + x.b); };
    a.sort(function (x, y) { return tot(y) - tot(x); }); d.sort(function (x, y) { return tot(y) - tot(x); });
    var pairs = Math.min(a.length, d.length), aL = 0, dL = 0;
    for (var k = 0; k < pairs; k++) { if (tot(a[k]) >= tot(d[k])) dL++; else aL++; }
    return { a: a.map(tot), d: d.map(tot), aKind: a.map(function (x) { return x.kind; }), dKind: d.map(function (x) { return x.kind; }), aL: aL, dL: dL };
  }
  function lose(p, n) { var out = []; while (n-- > 0) { if (p.f) { p.f--; out.push('f'); } else if (p.h) { p.h--; out.push('h'); } else if (p.boss) { p.boss = false; out.push('boss'); } } return out; }
  var ODDS = {};
  // win chance of a march, for the ghost preview (fixed local seed: the same answer every time)
  PE.odds = function (s, from, t, side) {
    var ps = planned(s).ps, q = split(JSON.parse(JSON.stringify(ps[from]))), att = { f: q.f, h: q.h, sh: 0, boss: false }, def = ps[t], tmp = { rs: 12345 }, wins = 0, N = 400;
    if (figs(def) === 0 && def.sh === 0) return 1;
    var key = [t === 0 || t === 12 ? 1 : 0, att.f, att.h, def.f, def.h, def.sh, def.boss ? 1 : 0, def.o, side === 'N' && natOn(s, 'pt') && from === NATIONS.pt.p ? 1 : 0, def.o === 'E' && natOn(s, 'df') ? 1 : 0].join();
    if (ODDS[key] != null) return ODDS[key];
    for (var k = 0; k < N; k++) { var aa = JSON.parse(JSON.stringify(att)), dd = JSON.parse(JSON.stringify(def)), r = battle(tmp, aa, dd, s, side, from, t); lose(dd, r.dL); lose(aa, r.aL); if (figs(dd) === 0 && figs(aa) > 0) wins++; }
    return (ODDS[key] = wins / N);
  };
  PE.preview = function (s, k, t) {   // the ghost line while a die hovers over a target (max 8 words)
    var x = planned(s), ps = x.ps, side = s.turn;
    if (t === 'road') { var nd = PE.watchDice(s, x.relic + 1, x.eyes); return x.relic + 1 >= PE.ROAD_END ? { line: 'Relic to the Furnace: victory', good: 1 } : { line: 'Relic +1 · Watch rolls ' + nd + (nd === 1 ? ' die' : ' dice'), good: 0.6 }; }
    if (t === 'corr') return { line: k === 'bless' ? 'Corruption -2' : 'Corruption -1', good: 0.8 };
    if (t === 'watch') return { line: 'Watch +1 die', good: 0.6 };
    var p = ps[t];
    if (k === 'S') return { line: '+1 shield', good: 0.7 };
    if (k === 'varan') return { line: '+2 Cataphracts', good: 0.9 };
    if (k === 'fire') return { line: 'Burn 2 figures', good: 0.9 };
    if (p.o === side) return { line: figs(p) < 3 ? (horseMuster(s, side, t) ? '+1 horseman' : '+1 figure') : 'A figure becomes a horseman', good: 0.7 };
    var from = bestSource(ps, side, t, s), n = movable(ps[from]), dn = figs(p) + p.sh + (p.boss ? 1 : 0);
    if (!figs(p) && !p.sh) return { line: 'March ' + n + ' in: take it', good: 1, from: from };
    var o = PE.odds(s, from, t, side), w = o >= 0.65 ? 'likely win' : o >= 0.4 ? 'even fight' : 'long shot';
    return { line: 'Attack ' + n + ' vs ' + dn + ': ' + w, good: o, from: from, odds: o };
  };
  PE.watchDice = function (s, spot, eyes) {   // R14: Watch dice = chapter dice + Court eyes, +1 if the relic stands in Court land, -1 in yours
    var c = PE.ch(s), o = s.p[PE.ROAD[Math.min(spot, PE.ROAD_END)]].o, n = c.watch + (eyes == null ? s.eyes : eyes) + (o === 'N' ? 1 : o === 'E' ? -1 : 0) - (natOn(s, 'gr') ? 1 : 0);
    return Math.max(1, n);
  };

  // ---------- resolving the plan (Done) ----------
  PE.commit = function (s) {   // resolve the whole plan and end the turn; returns the events, in order, for the table to animate
    var ev = []; while (s.plan.length && !s.win) ev = ev.concat(PE.resolveNext(s)); return ev.concat(PE.finish(s));
  };
  PE.finish = function (s) { var ev = []; s.plan = []; s.dice[s.turn] = []; if (!s.win) endTurn(s, ev); return ev; };
  PE.resolveNext = function (s) {   // resolve the first placed die/card only (the table animates one at a time)
    var side = s.turn, ev = [], c = PE.ch(s), m = s.plan.shift();
    if (!m || s.win) return ev;
    (function () {
      var t = m.t, p = typeof t === 'number' ? s.p[t] : null;
      if (m.k === 'B' && p && p.o === side) {   // R5 muster
        if (figs(p) < 3) { if (horseMuster(s, side, t)) p.h++; else p.f++; ev.push({ t: 'muster', p: t, side: side, kind: horseMuster(s, side, t) ? 'h' : 'f' }); }
        else if (p.f > 0 && c.horse) { p.f--; p.h++; ev.push({ t: 'muster', p: t, side: side, kind: 'up' }); }
        else ev.push({ t: 'fizzle', p: t });
      } else if (m.k === 'B' && p) {   // R6-R13 march / battle
        var from = m.from, src = from >= 0 ? s.p[from] : null;
        if (!src || src.o !== side || movable(src) === 0 || p.o === side) { ev.push({ t: 'fizzle', p: t }); return; }
        var q = split(src), mv = { f: q.f, h: q.h, boss: false, sh: 0, o: side };
        if (figs(p) === 0 && p.sh === 0) { var was = p.o; p.o = side; p.f = mv.f; p.h = mv.h; ev.push({ t: 'walk', from: from, p: t, side: side, n: figs(mv), was: was }); }
        else {
          var r = battle(s, mv, p, s, side, from, t), defLost = lose(p, r.dL), attLost = lose(mv, r.aL), taken = figs(p) === 0 && figs(mv) > 0, was2 = p.o;
          if (taken) { p.o = side; p.f = mv.f; p.h = mv.h; p.sh = 0; } else { src.f += mv.f; src.h += mv.h; }
          ev.push({ t: 'battle', from: from, p: t, side: side, a: r.a, d: r.d, aKind: r.aKind, dKind: r.dKind, aLost: attLost, dLost: defLost, taken: taken, was: was2 });
        }
        if (s.p[0].o === 'N') { s.win = 'N'; s.why = 'capital'; }
      } else if (m.k === 'S' && p) { if (p.o === side && p.sh < 2) { p.sh++; ev.push({ t: 'shield', p: t, side: side }); } else ev.push({ t: 'fizzle', p: t }); }
      else if (m.k === 'S' && t === 'corr') { s.corr = Math.max(0, s.corr - 1); ev.push({ t: 'cleanse', n: 1, corr: s.corr }); }
      else if (m.k === 'E') { s.eyes = Math.min(2, s.eyes + 1); ev.push({ t: 'eye', eyes: s.eyes }); }
      else if (m.k === 'L') step(s, ev);
      else if (m.k === 'fire' && p) { var burnt = lose(p, Math.min(2, p.f + p.h)); s.cardsUsed.push('fire'); ev.push({ t: 'fire', p: t, lost: burnt }); }
      else if (m.k === 'varan' && p) { var add = 2; while (add-- > 0) { if (figs(p) < 3) p.h++; else if (p.f > 0) { p.f--; p.h++; } } s.cardsUsed.push('varan'); ev.push({ t: 'varan', p: t }); }
      else if (m.k === 'bless') { s.corr = Math.max(0, s.corr - 2); s.cardsUsed.push('bless'); ev.push({ t: 'cleanse', n: 2, corr: s.corr, card: 1 }); }
    })();
    ev.forEach(function (e) { e.die = m.k; e.side = e.side || side; });
    return ev;
  };
  function step(s, ev) {   // R13-R16: relic one station on; at the Furnace you win; otherwise the Watch rolls
    var from = s.relic; s.relic++; ev.push({ t: 'relic', from: from, to: s.relic });
    if (s.relic >= PE.ROAD_END) { s.win = 'E'; s.why = 'relic'; return; }
    var n = PE.watchDice(s, s.relic), sk = natOn(s, 'cv') ? 2 : PE.ch(s).skull, dice = [], skulls = 0;
    for (var k = 0; k < n; k++) { var v = d6(s); dice.push(v); if (v <= sk) skulls++; }
    s.eyes = 0; s.corr += skulls;
    var slip = skulls > 0 && s.corr >= 6 && s.corr < 8 && s.relic > 0; if (slip) s.relic--;
    ev.push({ t: 'watch', dice: dice, skull: sk, skulls: skulls, corr: s.corr, slip: slip, relic: s.relic });
    if (s.corr >= 8) { s.corr = 8; s.win = 'N'; s.why = 'corruption'; }
  }
  function endTurn(s, ev) {
    if (s.turn === 'E') { s.turn = 'N'; s.phase = 'roll'; return; }
    // end of the round (R17-R19)
    var c = PE.ch(s);
    if (PE.owned(s, 'E') >= c.hold) s.hold++; else s.hold = 0;
    ev.push({ t: 'round', hold: s.hold, round: s.round });
    if (s.hold >= 3) { s.win = 'E'; s.why = 'hold'; return; }
    if (c.boss != null && s.p[c.boss].o === 'E') { s.win = 'E'; s.why = 'boss'; return; }
    if (s.round >= s.rounds) { s.win = 'N'; s.why = 'night'; return; }
    s.round++; s.turn = 'E'; s.phase = 'roll';
    if (natOn(s, 'hl')) { var q = s.p[NATIONS.hl.p]; if (figs(q) < 3) { q.f++; ev.push({ t: 'muster', p: NATIONS.hl.p, side: 'E', kind: 'f', nation: 'hl' }); } }
  };

  // ---------- AI (the Night Court) and the Empire bots (for sims and the blind tester) ----------
  var VAL = { cap: 9, prov: 1.2, fig: 0.45 };
  function threat(ps, i, side, s) { var t = 0; PE.BOARD.adj[i].forEach(function (j) { if (lit(s, j) && ps[j].o === other(side)) t += ps[j].f + ps[j].h * 1.5 + (ps[j].boss ? 2 : 0); }); return t; }
  function provValue(s, i, forSide) {   // how much a province matters to forSide's enemy/owner
    var v = VAL.prov; if (i === 0) v += VAL.cap; if (i === 12) v += 3;
    if (PE.ROAD.slice(s.relic + 1, s.relic + 3).indexOf(i) >= 0) v += 1.2;
    var c = PE.ch(s); if (c.boss === i) v += 6;
    Object.keys(NATIONS).forEach(function (k) { if (NATIONS[k].p === i && (c.allies.indexOf(k) >= 0 || c.foes.indexOf(k) >= 0)) v += 1.5; });
    return v;
  }
  function scoreMove(s, k, t, st) {   // st = strategy weights; positive = good for the side to act
    var side = s.turn, x = planned(s), ps = x.ps, c = PE.ch(s), me = side === 'E', home = me ? 0 : 12;
    if (t === 'road') { var nd = PE.watchDice(s, x.relic + 1, x.eyes); if (st.gate && nd > st.gate && x.relic + 1 < 6 && s.round < s.rounds - 4) return -5; var danger = (x.corr + nd / 6 * c.skull) >= 7 ? 3 : 0; return (x.relic + 1 >= PE.ROAD_END ? 100 : 2.2 + x.relic * 0.35) * st.relic - nd * 0.35 - danger - (x.corr >= 5 ? 1.2 : 0); }
    if (t === 'corr') return (k === 'bless' ? 1.6 : 0.8) * (0.6 + x.corr * 0.4) * st.safe;
    if (t === 'watch') return 1.1 + s.relic * 0.35 + s.corr * 0.25;
    var p = ps[t];
    if (st.hold && me && PE.owned(s, 'E') >= c.hold) st = { relic: st.relic, war: st.war * 0.5, def: st.def * 1.6, safe: st.safe };
    if (k === 'fire') return 1.5 + provValue(s, t, side) * 0.3 + threat(ps, t, other(side), s) * 0.2;
    if (k === 'S') return (0.5 + threat(ps, t, side, s) * 0.45 + (t === home ? 1.4 * threat(ps, t, side, s) : 0)) * st.def - p.sh * 0.4;
    if (p.o === side || k === 'varan') {
      var th = threat(ps, t, side, s), front = PE.BOARD.adj[t].some(function (j) { return lit(s, j) && ps[j].o !== side; }) ? 0.6 : 0;
      return (0.7 + th * 0.4 + front + (t === home ? th * 0.9 : 0)) * st.def + (k === 'varan' ? 1.2 : 0) - (figs(p) >= 3 ? 0.4 : 0);
    }
    var from = bestSource(ps, side, t, s); if (from < 0) return -9;
    var o = PE.odds(s, from, t, side), gain = provValue(s, t, side) + (p.o === other(side) ? 0.8 : 0) + (me && PE.owned(s, 'E') + 1 >= c.hold ? 1.5 : 0);
    var leave = (from === home ? threat(ps, from, side, s) * 0.8 : threat(ps, from, side, s) * 0.2);
    return (o * gain * 1.6 - (1 - o) * movable(ps[from]) * VAL.fig * 1.4 - leave) * st.war;
  }
  var STRATS = { balanced: { relic: 1, war: 1, def: 1, safe: 1 }, relic: { relic: 1.6, war: 0.5, def: 0.9, safe: 1.4 }, war: { relic: 0.55, war: 1.5, def: 1.1, safe: 0.8, gate: 2, hold: 1 }, court: { relic: 1, war: 1.15, def: 1, safe: 1 } };
  PE.STRATS = STRATS;
  // plan every die of the side to act; level: easy | normal | hard; strat: a STRATS key
  PE.autoPlan = function (s, level, strat, rngS) {
    var st = STRATS[strat || (s.turn === 'N' ? 'court' : 'balanced')], noise = level === 'easy' ? 1.6 : level === 'normal' ? 0.45 : 0, r = rngS || s;
    var sleep = s.turn === 'N' && PE.ch(s).twist === 'sleep';
    var guard = 0;
    while (PE.unplaced(s).length && guard++ < 8) {
      var best = null, bv = -1e9;
      PE.unplaced(s).forEach(function (i) {
        var k = s.dice[s.turn][i];
        PE.targets(s, k).forEach(function (t) {
          if (sleep && k === 'B' && t === 0) return;   // chapter 1: the Court never strikes the capital
          var v = scoreMove(s, k, t, st) + (noise ? (rnd(r) - 0.5) * 2 * noise : 0);
          if (level === 'hard' && k === 'B' && typeof t === 'number' && s.p[t].o === s.turn) {   // look one die ahead: a muster that sets up a march
            PE.place(s, i, t); var nx = PE.unplaced(s).filter(function (j) { return s.dice[s.turn][j] === 'B'; });
            if (nx.length) { var b2 = -9; PE.targets(s, 'B').forEach(function (t2) { if (typeof t2 === 'number' && s.p[t2].o !== s.turn) b2 = Math.max(b2, scoreMove(s, 'B', t2, st)); }); v = Math.max(v, (v + b2) / 2); }
            PE.unplace(s, i);
          }
          if (v > bv) { bv = v; best = { i: i, t: t }; }
        });
      });
      if (!best || bv < -2.5) break;
      PE.place(s, best.i, best.t);
    }
    // cards: play one when it scores well (Empire only)
    if (s.turn === 'E') PE.ch(s).cards.forEach(function (k) {
      if (s.cardsUsed.indexOf(k) >= 0) return;
      var tg = PE.targets(s, k), bt = null, b = 2.4;
      tg.forEach(function (t) { var v = scoreMove(s, k, t, st); if (v > b) { b = v; bt = t; } });
      if (bt != null && (k !== 'bless' || s.corr >= 4)) PE.place(s, k, bt);
    });
    return s.plan.slice();
  };
  // one whole game, both sides automatic (sims)
  PE.playOut = function (n, opt) {
    opt = opt || {}; var s = PE.newGame(n, { seed: opt.seed, level: opt.level || 'normal' }), g = 0;
    while (!s.win && g++ < 200) { PE.roll(s); PE.autoPlan(s, s.turn === 'N' ? s.ai : 'hard', s.turn === 'E' ? (opt.strat || 'balanced') : 'court'); PE.commit(s); }
    return s;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PE; else root.PE = PE;
})(this);
