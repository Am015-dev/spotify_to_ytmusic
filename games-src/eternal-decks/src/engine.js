/* Eternal Decks rules engine: DOM-free, seeded, JSON-safe state. Node: require('./engine.js') (loads data.js itself).
   R = one run (map, deck, relics, gold, combat). M = the meta profile (embers, unlocks, Eternal vault, ascension, stats).
   Every change pushes UI events into R.ev ({k:'dmg'|'blk'|'heal'|'st'|'die'|'play'|'draw'|'turn'|'enemy'|'gold'|'msg', ...}); the page animates them, sims ignore them. */
var ED = (function () {
  'use strict';
  var D = (typeof ED_DATA !== 'undefined') ? ED_DATA : require('./data.js');
  var CARDS = D.CARDS, ENEMIES = D.ENEMIES, RELICS = D.RELICS, STATUS = D.STATUS;
  var X = { D: D };

  // ---------- rng (mulberry32 on R.rs)
  function rnd(R) { var a = R.rs = (R.rs + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function ri(R, n) { return Math.floor(rnd(R) * n); }
  function pick(R, a) { return a[ri(R, a.length)]; }
  function shuffle(R, a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(R, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  X.rnd = rnd; X.pick = pick;
  X.TUNE = { hp: { 1: 1, 2: 0.76, 3: 0.68 }, dmg: { 1: 1, 2: 0.83, 3: 0.76 } };   // per-act curve, set from sim.js sweeps
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  X.clone = clone;

  // ---------- meta profile
  X.newMeta = function () { return { v: 1, embers: 0, level: 0, runs: 0, wins: 0, actsOpen: 3, vault: { K: [], R: [], M: [], T: [] }, asc: { K: 0, R: 0, M: 0, T: 0 }, ach: {}, stats: { kills: 0, elites: 0, bosses: 0, cards: 0, bestFloor: 0, turns: 0, gold: 0 }, tut: 0, seen: {} }; };
  X.levelOf = function (embers) { var l = 0; while (D.LEVEL_EMBERS(l + 1) <= embers) l++; return l; };
  X.feats = function (M) { var o = {}; D.UNLOCKS.forEach(function (u) { if (M.level >= u.lvl) o[u.f] = 1; }); o.hero_K = 1; return o; };
  X.heroes = function (M) { var f = X.feats(M); return ['K', 'R', 'M', 'T'].filter(function (h) { return f['hero_' + h]; }); };
  X.slots = function (M) { var f = X.feats(M); return 1 + (f.slot2 ? 1 : 0) + (f.slot3 ? 1 : 0) + (f.slot4 ? 1 : 0); };

  // ---------- cards
  function inst(R, id, up, eternal) { R.uid = (R.uid || 0) + 1; var c = { u: R.uid, id: id, up: up ? 1 : 0 }; if (eternal) c.et = 1; return c; }
  X.inst = inst;
  function def(c) { return CARDS[c.id]; }
  function opsOf(c) { var d = def(c); if (c.up && d.up && d.up.indexOf('+cost') !== 0) return d.up; return d.ops; }
  function costOf(c) { var d = def(c); if (c.up && d.up && d.up.indexOf('+cost') === 0) return +d.up.split(' ')[1]; return d.cost; }
  X.opsOf = opsOf; X.costOf = costOf;
  function parse(s) { return s ? s.split(';').map(function (p) { return p.trim().split(/\s+/); }) : []; }
  X.parse = parse;
  function has(c, k) { return parse(opsOf(c)).some(function (o) { return o[0] === k; }); }
  X.exhausts = function (c) { return has(c, 'x'); };
  X.unplayable = function (c) { return has(c, 'unplay'); };
  // does this card need an enemy target?
  X.needsTarget = function (c) { return parse(opsOf(c)).some(function (o) { return /^(dmg|ap|mulven|burnx|burntick|dmgven|combo|dmgblk|dmgdeck)$/.test(o[0]); }); };
  X.canUpgrade = function (c) { var d = def(c); return !c.up && d.rar !== 't' && d.type !== 'cur' && d.type !== 'sts'; };

  // short text lines for a card face (each line <= 8 words)
  var SN = function (s) { return (STATUS[s] || { n: s }).n; };
  X.cardLines = function (c, dmgFn) {
    var out = [], g = c.g || 0;
    parse(opsOf(c)).forEach(function (o) {
      var k = o[0], a = o[1], b = o[2];
      var hx = function (v) { var m = /^(\d+)(?:x(\d+))?$/.exec(v || ''); return m ? [+m[1], m[2] ? +m[2] : 1] : [0, 1]; };
      if (k === 'dmg' || k === 'aoe' || k === 'rnd') { var h = hx(a), n = Math.max(0, h[0] + g); if (dmgFn) n = dmgFn(n); out.push('Deal ' + n + (h[1] > 1 ? ' x' + h[1] : '') + (k === 'aoe' ? ' to all' : k === 'rnd' ? ' at random' : '')); }
      else if (k === 'blk') out.push('Block ' + a);
      else if (k === 'draw') out.push('Draw ' + a);
      else if (k === 'en') out.push('Gain ' + a + ' Energy');
      else if (k === 'heal') out.push('Heal ' + a);
      else if (k === 'lose') out.push('Lose ' + a + ' HP');
      else if (k === 'gold') out.push('Gain ' + a + ' gold');
      else if (k === 'ap') out.push((+b < 0 ? 'Foe loses ' + (-b) : 'Apply ' + b) + ' ' + SN(a));
      else if (k === 'apa') out.push('All foes: ' + b + ' ' + SN(a));
      else if (k === 'me') out.push((+b < 0 ? 'Lose ' + (-b) : 'Gain ' + b) + ' ' + SN(a));
      else if (k === 'add') out.push('Add ' + (b || 1) + ' ' + (CARDS[a] ? CARDS[a].name : a) + (+b > 1 ? 's' : ''));
      else if (k === 'copy') out.push('Copy into discard');
      else if (k === 'dmgblk') out.push('Deal your Block');
      else if (k === 'dblblk') out.push('Double your Block');
      else if (k === 'dblmight') out.push('Double your Might');
      else if (k === 'combo') out.push('Deal ' + a + ' per card played');
      else if (k === 'bonus') out.push('+' + b + ' if foe ' + SN(a));
      else if (k === 'mulven') out.push('Venom x' + a);
      else if (k === 'burnx') out.push('Burn x' + a);
      else if (k === 'burntick') out.push('Foe takes its Burn now');
      else if (k === 'burnall') out.push('All foes take their Burn');
      else if (k === 'dmgven') out.push('Deal foe\'s Venom');
      else if (k === 'dmgdeck') out.push('Deal 1 per draw pile card');
      else if (k === 'feed') out.push('Kill: +' + a + ' max HP');
      else if (k === 'leech') out.push('Heal damage dealt');
      else if (k === 'grow') out.push('Grows +' + a + ' each play');
      else if (k === 'shrink') out.push('Shrinks ' + a + ' each play');
      else if (k === 'disc') out.push('Discard ' + a + ' card' + (+a > 1 ? 's' : ''));
      else if (k === 'exh') out.push('Exhaust ' + a + ' card' + (+a > 1 ? 's' : ''));
      else if (k === 'up') out.push('Upgrade ' + a + ' in hand');
      else if (k === 'inn') out.push('Innate');
      else if (k === 'upall') out.push('Upgrade all cards');
      else if (k === 'x') out.push('Exhaust');
      else if (k === 'ret') out.push('Retain');
      else if (k === 'unplay') out.push('Unplayable');
      else if (k === 'ether') out.push('Fades at turn end');
      else if (k === 'scald') out.push('In hand at end: take ' + a);
      else if (k === 'doubt') out.push('In hand at end: Dazed');
    });
    return out;
  };

  // ---------- new run
  X.newRun = function (M, hero, asc, seed, opt) {
    opt = opt || {};
    var H = D.HEROES[hero];
    var R = { v: 1, rs: (seed >>> 0) || 1, seed: seed, hero: hero, asc: asc || 0, acts: opt.acts || 3, act: 1, floor: 0,
      maxhp: H.hp, hp: H.hp, gold: 99, deck: [], relics: [], potions: [null, null, null], potionP: 40, uid: 0, ev: [], screen: 'map', map: null, pos: null, feats: X.feats(M), tut: !!opt.tut,
      stats: { kills: 0, elites: 0, bosses: 0, dmg: 0, taken: 0, floors: 0, turns: 0, cards: 0, maxHit: 0, maxCombo: 0, maxVen: 0, maxBurn: 0, noharm: 0 } };
    if (R.asc >= 6) { R.maxhp = Math.round(R.maxhp * 0.9); R.hp = R.maxhp; }
    H.deck.forEach(function (id) { R.deck.push(inst(R, id)); });
    if (!opt.noVault) { var v = (M.vault[hero] || []).slice(-X.slots(M)); v.forEach(function (c) { R.deck.push(inst(R, c.id, c.up, true)); }); }
    if (R.asc >= 8) R.deck.push(inst(R, 'doubt'));
    if (R.feats.relics) gainRelic(R, H.relic);
    X.genMap(R);
    if (R.feats.relics && !R.tut && !opt.noBless) { var bo = shuffle(R, D.BLESS.map(function (b, i) { return i; })).slice(0, 3); R.bless = bo; R.screen = 'bless'; }
    return R;
  };

  function gainRelic(R, id) {
    if (R.relics.indexOf(id) >= 0) return;
    R.relics.push(id); var r = RELICS[id];
    if (r.when === 'pickup') parse(r.ops).forEach(function (o) { if (o[0] === 'maxhp') { R.maxhp += +o[1]; R.hp += +o[1]; } if (o[0] === 'gold') R.gold += +o[1]; if (o[0] === 'curse') R.deck.push(inst(R, o[1])); });
    R.ev.push({ k: 'relic', id: id });
  }
  X.gainRelic = gainRelic;
  function relicPassive(R, key) { var s = 0; R.relics.forEach(function (id) { var r = RELICS[id]; var src = (r.when === 'passive' ? r.ops : '') + (r.pas ? ';' + r.pas : ''); parse(src).forEach(function (o) { if (o[0] === key) s += +o[1]; }); }); return s; }
  X.relicPassive = relicPassive;

  // ---------- map: 10 floors + boss per act
  var FLOORS = 10;
  X.FLOORS = FLOORS;
  X.genMap = function (R) {
    var f = R.feats, rows = [];
    for (var r = 0; r < FLOORS; r++) {
      var k = r === 0 ? 3 : 2 + ri(R, 3), row = [];
      for (var j = 0; j < k; j++) row.push({ x: k === 1 ? 0.5 : (j + 0.5) / k, t: 'fight', nx: [] });
      rows.push(row);
    }
    rows.push([{ x: 0.5, t: 'boss', nx: [] }]);
    for (r = 0; r < rows.length - 1; r++) {
      var A = rows[r], B = rows[r + 1], inc = B.map(function () { return 0; });
      A.forEach(function (n) {
        var best = 0, bd = 9; B.forEach(function (m, i) { var d = Math.abs(m.x - n.x); if (d < bd) { bd = d; best = i; } });
        n.nx.push(best); inc[best]++;
        if (B.length > 1 && rnd(R) < 0.45) { var alt = best + (rnd(R) < 0.5 ? -1 : 1); if (alt >= 0 && alt < B.length && Math.abs(B[alt].x - n.x) < 0.45) { n.nx.push(alt); inc[alt]++; } }
      });
      inc.forEach(function (c, i) { if (!c) { var bi = 0, bd = 9; A.forEach(function (n, j) { var d = Math.abs(n.x - B[i].x); if (d < bd) { bd = d; bi = j; } }); A[bi].nx.push(i); } });
      A.forEach(function (n) { n.nx.sort(); });
    }
    // node types
    var eliteW = R.asc >= 1 ? 18 : 12;
    for (r = 0; r < FLOORS; r++) rows[r].forEach(function (n) {
      if (r < 3) { n.t = 'fight'; return; }
      if (r === FLOORS - 1) { n.t = 'rest'; return; }
      if (r === 5 && f.relics) { n.t = 'treasure'; return; }
      var w = [['fight', 46], ['event', f.events ? 22 : 0], ['elite', f.relics && r >= 4 ? eliteW : 0], ['rest', r >= 4 ? 10 : 0], ['shop', f.shop ? 9 : 0]];
      var tot = w.reduce(function (s, x) { return s + x[1]; }, 0), q = rnd(R) * tot;
      for (var i = 0; i < w.length; i++) { q -= w[i][1]; if (q < 0) { n.t = w[i][0]; break; } }
    });
    if (R.tut) rows[1].forEach(function (n) { n.t = 'fight'; });
    R.map = { act: R.act, rows: rows, boss: pick(R, D.ENC[R.act].boss)[0] };
    R.pos = null; R.floor = 0;
  };
  X.choices = function (R) {
    if (!R.pos) return R.map.rows[0].map(function (n, i) { return { r: 0, i: i }; });
    var n = R.map.rows[R.pos.r][R.pos.i];
    return n.nx.map(function (i) { return { r: R.pos.r + 1, i: i }; });
  };
  X.goNode = function (R, r, i) {
    var ok = X.choices(R).some(function (c) { return c.r === r && c.i === i; });
    if (!ok || R.screen !== 'map') return false;
    R.pos = { r: r, i: i }; R.floor = r + 1; R.stats.floors++;
    var n = R.map.rows[r][i]; n.done = 1;
    var E = D.ENC[R.act];
    if (n.t === 'fight') { var nf = R.fights = (R.fights || 0) + 1; startCombat(R, R.tut && nf === 1 ? ['gnawers'] : (nf <= 3 && R.act === 1) || (nf <= 2) ? pick(R, E.easy) : pick(R, E.hard), 'n'); }
    else if (n.t === 'elite') startCombat(R, pick(R, E.elite), 'e');
    else if (n.t === 'boss') startCombat(R, [R.map.boss], 'b');
    else if (n.t === 'rest') { R.screen = 'rest'; }
    else if (n.t === 'shop') { X.openShop(R); }
    else if (n.t === 'event') { var pool = D.EVENTS.filter(function (e) { return (R.seenEv || []).indexOf(e.id) < 0; }); if (!pool.length) pool = D.EVENTS; var ev = pick(R, pool); (R.seenEv = R.seenEv || []).push(ev.id); R.event = ev.id; R.screen = 'event'; }
    else if (n.t === 'treasure') { R.screen = 'reward'; R.reward = { gold: 25 + ri(R, 25), relic: X.rollRelic(R, rnd(R) < 0.3 ? 'u' : 'c'), cards: null, kind: 'treasure' }; }
    return true;
  };

  // ---------- combat
  function startCombat(R, ids, kind) {
    var asc = R.asc;
    var en = ids.map(function (id, j) {
      var E = ENEMIES[id], hp = E.hp[0] + ri(R, E.hp[1] - E.hp[0] + 1);
      if (asc >= 2) hp = Math.round(hp * 1.06);
      if (asc >= 4 && E.kind === 'b') hp = Math.round(hp * 1.08);
      hp = Math.round(hp * (X.TUNE.hp[E.act] || 1));
      return { id: id, hp: hp, max: hp, blk: 0, st: {}, mi: E.kind === 'b' || E.pat === 'rnd' ? 0 : ri(R, E.moves.length), last: [], k: j };
    });
    var draw = shuffle(R, R.deck.map(function (c) { return clone(c); }));
    if (R.tut) draw = tutorialOrder(R, draw);
    else { var inn = draw.filter(function (c) { return has(c, 'inn'); }); if (inn.length) draw = draw.filter(function (c) { return !has(c, 'inn'); }).concat(inn); }
    R.c = { kind: kind, turn: 0, en: en, hand: [], draw: draw, disc: [], exh: [], pl: { blk: 0, st: {} }, energy: 0, played: 0, attacks: 0, hp0: R.hp, over: 0 };
    R.screen = 'combat';
    en.forEach(function (e) { if (ENEMIES[e.id].pat === 'rnd') e.mi = ri(R, ENEMIES[e.id].moves.length); });
    R.ev.push({ k: 'combat', kind: kind });
    relicHook(R, 'combat');
    playerTurn(R);
  }
  X.startCombat = startCombat;
  function tutorialOrder(R, draw) {   // first fight: Bash + 2 Strikes + 2 Guards in hand 1
    var hd = D.HEROES[R.hero].deck, s = hd[0], g = hd[4], b = hd[7];
    var order = [b, s, s, g, g, s, g, s], out = [];
    order.forEach(function (id) { var i = draw.findIndex(function (c) { return c.id === id; }); if (i >= 0) out.push(draw.splice(i, 1)[0]); });
    return out.concat(draw).reverse();   // draw pops from the end
  }

  function alive(R) { return R.c.en.filter(function (e) { return e.hp > 0; }); }
  X.alive = alive;
  function stv(o, s) { return o.st[s] || 0; }
  function addSt(R, who, o, s, n) {
    if (!n) return;
    o.st[s] = (o.st[s] || 0) + n;
    if (o.st[s] === 0) delete o.st[s];
    R.ev.push({ k: 'st', who: who, s: s, n: n });
    if (who !== 'p') { if (s === 'venom') R.stats.maxVen = Math.max(R.stats.maxVen, o.st[s] || 0); if (s === 'burn') R.stats.maxBurn = Math.max(R.stats.maxBurn, o.st[s] || 0); }
  }
  // attack damage from attacker stats to defender stats
  function atkDmg(base, att, dfn) {
    var d = base + (att ? stv(att, 'might') : 0);
    if (att && stv(att, 'dazed')) d = d * 0.75;
    if (dfn && stv(dfn, 'exposed')) d = d * 1.5;
    return Math.max(0, Math.floor(d));
  }
  X.atkDmg = atkDmg;
  function enemyDmgMul(R, E) { var m = X.TUNE.dmg[E.act] || 1; if (R.asc >= 3 && E.kind === 'e') m *= 1.1; if (R.asc >= 10 && E.kind === 'b') m *= 1.1; return m; }

  // damage to an enemy (j index), from the player when attack=true
  function hitEnemy(R, j, raw, attack, srcCard, pierce) {
    var e = R.c.en[j]; if (!e || e.hp <= 0) return 0;
    var d = attack ? atkDmg(raw, R.c.pl, e) : raw;
    if (stv(e, 'shell')) d = Math.min(d, 12);
    var b = pierce ? 0 : Math.min(e.blk, d); e.blk -= b; var un = d - b;
    e.hp -= un; R.stats.dmg += un;
    if (attack) R.stats.maxHit = Math.max(R.stats.maxHit, d);
    R.ev.push({ k: 'dmg', who: 'e' + j, n: un, b: b });
    if (attack) {
      if (un > 0 && stv(R.c.pl, 'envenom')) addSt(R, 'e' + j, e, 'venom', stv(R.c.pl, 'envenom') + stv(R.c.pl, 'venomup'));
      if (stv(e, 'spikes')) hitPlayer(R, stv(e, 'spikes'), false);
    }
    if (e.hp <= 0) { e.hp = 0; onKill(R, j, srcCard); }
    return un;
  }
  function onKill(R, j, srcCard) {
    R.stats.kills++; R.ev.push({ k: 'die', who: 'e' + j });
    if (srcCard && srcCard.feed) { R.maxhp += srcCard.feed; R.hp += srcCard.feed; R.ev.push({ k: 'heal', who: 'p', n: srcCard.feed }); }
    relicHook(R, 'kill');
    if (!alive(R).length) winCombat(R);
  }
  function hitPlayer(R, d, attackerIdx) {
    if (R.screen !== 'combat' || R.c.over) return 0;
    var b = Math.min(R.c.pl.blk, d); R.c.pl.blk -= b; var un = d - b;
    R.hp -= un; R.stats.taken += un;
    R.ev.push({ k: 'dmg', who: 'p', n: un, b: b });
    if (attackerIdx !== false && attackerIdx != null && stv(R.c.pl, 'spikes')) hitEnemy(R, attackerIdx, stv(R.c.pl, 'spikes'), false);
    if (R.hp <= 0) { R.hp = 0; loseRun(R); }
    return un;
  }
  function gainBlock(R, n, fromCard) {
    if (fromCard) { n += stv(R.c.pl, 'grit'); if (stv(R.c.pl, 'frail')) n = Math.floor(n * 0.75); }
    if (n <= 0) return;
    R.c.pl.blk += n; R.ev.push({ k: 'blk', who: 'p', n: n });
    if (fromCard && stv(R.c.pl, 'jugg')) { var a = alive(R); if (a.length) hitEnemy(R, R.c.en.indexOf(pick(R, a)), stv(R.c.pl, 'jugg'), false); }
  }
  function healP(R, n) { var h = Math.min(n, R.maxhp - R.hp); if (h > 0) { R.hp += h; R.ev.push({ k: 'heal', who: 'p', n: h }); } }
  X.healP = healP;
  function drawN(R, n) {
    var C = R.c;
    for (var i = 0; i < n; i++) {
      if (C.hand.length >= 10) break;
      if (!C.draw.length) { if (!C.disc.length) break; C.draw = shuffle(R, C.disc); C.disc = []; R.ev.push({ k: 'shuffle' }); }
      C.hand.push(C.draw.pop()); R.ev.push({ k: 'draw' });
    }
  }
  function applyStatus(R, j, s, n) {   // from the player onto enemy j
    var e = R.c.en[j]; if (!e || e.hp <= 0) return;
    if (s === 'venom' && n > 0) n += stv(R.c.pl, 'venomup');
    if (s === 'burn' && n > 0) n += stv(R.c.pl, 'focus') + stv(R.c.pl, 'pyre');
    addSt(R, 'e' + j, e, s, n);
  }

  // run a list of ops (card or relic); j = target index; card = the instance (for grow/feed)
  function runOps(R, ops, j, card) {
    var C = R.c, bonus = 0, g = card ? (card.g || 0) : 0;
    if (card && card.id === 'shiv') g += stv(C.pl, 'edge');
    ops.forEach(function (o) { if (o[0] === 'bonus' && j != null && C.en[j] && stv(C.en[j], o[1])) bonus += +o[2]; });
    var src = card ? { feed: 0 } : null;
    ops.forEach(function (o) { if (o[0] === 'feed') src.feed = +o[1]; });
    for (var q = 0; q < ops.length; q++) {
      if (R.screen !== 'combat' || C.over) break;
      var o = ops[q], k = o[0], a = o[1], b = o[2], m, n, h, i;
      if (k === 'dmg' || k === 'aoe' || k === 'rnd') {
        m = /^(\d+)(?:x(\d+))?$/.exec(a); n = Math.max(0, +m[1] + g + bonus); h = m[2] ? +m[2] : 1;
        for (i = 0; i < h; i++) {
          if (C.over) break;
          if (k === 'dmg') { if (C.en[j] && C.en[j].hp > 0) { var un = hitEnemy(R, j, n, true, src); if (card && card.leech) healP(R, un); } }
          else if (k === 'aoe') C.en.forEach(function (e, jj) { if (e.hp > 0) { var u2 = hitEnemy(R, jj, n, true, src); if (card && card.leech) healP(R, u2); } });
          else { var al = alive(R); if (al.length) hitEnemy(R, C.en.indexOf(pick(R, al)), n, true, src); }
        }
      }
      else if (k === 'blk') gainBlock(R, +a, !!card);
      else if (k === 'draw') drawN(R, +a);
      else if (k === 'en') { C.energy += +a; R.ev.push({ k: 'energy', n: +a }); }
      else if (k === 'heal') healP(R, +a);
      else if (k === 'lose') { R.hp -= +a; R.ev.push({ k: 'dmg', who: 'p', n: +a, b: 0 }); if (R.hp <= 0) { R.hp = 0; loseRun(R); } }
      else if (k === 'gold') { R.gold += +a; R.ev.push({ k: 'gold', n: +a }); }
      else if (k === 'ap') applyStatus(R, j, a, +b);
      else if (k === 'apa') C.en.forEach(function (e, jj) { if (e.hp > 0) applyStatus(R, jj, a, +b); });
      else if (k === 'me') addSt(R, 'p', C.pl, a, +b);
      else if (k === 'add') { for (i = 0; i < (+b || 1); i++) if (C.hand.length < 10) C.hand.push(inst(R, a, 0)); else C.disc.push(inst(R, a, 0)); R.ev.push({ k: 'draw' }); }
      else if (k === 'copy' && card) C.disc.push(inst(R, card.id, card.up));
      else if (k === 'dmgblk') hitEnemy(R, j, C.pl.blk, true, src);
      else if (k === 'dblblk') gainBlock(R, C.pl.blk, false);
      else if (k === 'dblmight') addSt(R, 'p', C.pl, 'might', stv(C.pl, 'might'));
      else if (k === 'combo') hitEnemy(R, j, (+a) * C.played, true, src);
      else if (k === 'mulven') { if (C.en[j]) addSt(R, 'e' + j, C.en[j], 'venom', stv(C.en[j], 'venom') * (+a - 1)); }
      else if (k === 'burnx') { if (C.en[j]) addSt(R, 'e' + j, C.en[j], 'burn', stv(C.en[j], 'burn') * (+a - 1)); }
      else if (k === 'burntick') { if (C.en[j] && stv(C.en[j], 'burn')) hitEnemy(R, j, stv(C.en[j], 'burn'), false, null, true); }
      else if (k === 'burnall') C.en.forEach(function (e, jj) { if (e.hp > 0 && stv(e, 'burn')) hitEnemy(R, jj, stv(e, 'burn'), false, null, true); });
      else if (k === 'dmgven') { if (C.en[j]) hitEnemy(R, j, stv(C.en[j], 'venom'), true, src); }
      else if (k === 'dmgdeck') hitEnemy(R, j, C.draw.length, true, src);
      else if (k === 'disc' || k === 'exh' || k === 'up') {
        var cn = C.hand.filter(function (c) { return k !== 'up' || X.canUpgrade(c); }).length;
        if (cn) { C.pend = { op: k, n: Math.min(+a || 1, cn), left: ops.slice(q + 1), j: j, card: card ? card.u : null }; R.ev.push({ k: 'choose', op: k }); return; }
      }
      else if (k === 'upall') { C.hand.concat(C.draw, C.disc).forEach(function (c) { if (X.canUpgrade(c)) c.up = 1; }); }
      else if (k === 'maxhp') { R.maxhp += +a; R.hp += +a; }
    }
  }

  function relicHook(R, when) {
    R.relics.forEach(function (id) {
      var r = RELICS[id]; if (r.when !== when) return;
      if (R.screen !== 'combat' && /^(combat|turn|turn1|endturn|kill)$/.test(when)) return;
      if (when === 'win' || when === 'rest') { parse(r.ops).forEach(function (o) { if (o[0] === 'heal') healP(R, +o[1]); }); return; }
      var al = alive(R); runOps(R, parse(r.ops), al.length ? R.c.en.indexOf(al[0]) : null, null);
      R.ev.push({ k: 'relicfire', id: id });
    });
  }

  function playerTurn(R) {
    var C = R.c, P = C.pl;
    C.turn++; C.played = 0; C.attacks = 0; R.stats.turns++;
    if (!stv(P, 'guard')) P.blk = 0;
    if (stv(P, 'venom')) { hitPlayerRaw(R, stv(P, 'venom')); P.st.venom--; if (!P.st.venom) delete P.st.venom; if (R.screen !== 'combat') return; }
    if (stv(P, 'regen')) healP(R, stv(P, 'regen'));
    C.energy = 3 + relicPassive(R, 'energy') + stv(P, 'surge'); C.energyMax = C.energy;
    if (stv(P, 'fury')) addSt(R, 'p', P, 'might', stv(P, 'fury'));
    if (stv(P, 'miasma')) C.en.forEach(function (e, j) { if (e.hp > 0) addSt(R, 'e' + j, e, 'venom', stv(P, 'miasma') + stv(P, 'venomup')); });
    if (stv(P, 'kindle')) C.en.forEach(function (e, j) { if (e.hp > 0) addSt(R, 'e' + j, e, 'burn', stv(P, 'kindle') + stv(P, 'pyre')); });
    if (stv(P, 'quiver')) runOps(R, [['add', 'shiv', String(stv(P, 'quiver'))]], null, null);
    if (C.turn === 1) relicHook(R, 'turn1');
    relicHook(R, 'turn');
    if (R.screen !== 'combat') return;
    drawN(R, 5 + relicPassive(R, 'draw') + stv(P, 'insight') + (C.turn === 1 ? firstTurnDraw(R) : 0));
    pickIntents(R);
    R.ev.push({ k: 'turn', n: C.turn });
  }
  function firstTurnDraw() { return 0; }
  function hitPlayerRaw(R, n) { R.hp -= n; R.stats.taken += n; R.ev.push({ k: 'dmg', who: 'p', n: n, b: 0 }); if (R.hp <= 0) { R.hp = 0; loseRun(R); } }

  function pickIntents(R) {
    R.c.en.forEach(function (e) {
      if (e.hp <= 0) return;
      var E = ENEMIES[e.id];
      if (e.intent == null) e.intent = e.mi;
    });
  }
  // the move an enemy will make this round, with numbers after statuses
  X.intent = function (R, j) {
    var e = R.c.en[j], E = ENEMIES[e.id]; if (e.hp <= 0) return null;
    var mv = E.moves[e.intent == null ? e.mi : e.intent], out = { n: mv.n, kinds: [] };
    if (mv.a) { var per = Math.floor(atkDmg(mv.a + (R.asc >= 7 ? 1 : 0), e, R.c.pl) * enemyDmgMul(R, E)); out.a = per; out.x = mv.x || 1; out.kinds.push('atk'); }
    if (mv.b) { out.b = mv.b; out.kinds.push('blk'); }
    if (mv.buf || mv.heal) out.kinds.push('buf');
    if (mv.dbf || mv.add) out.kinds.push('dbf');
    return out;
  };

  X.canPlay = function (R, hi) {
    if (R.screen !== 'combat' || R.c.over || R.c.pend) return false;
    var c = R.c.hand[hi]; if (!c || X.unplayable(c)) return false;
    return costOf(c) <= R.c.energy;
  };
  X.playCard = function (R, hi, j) {
    if (!X.canPlay(R, hi)) return false;
    var C = R.c, c = C.hand[hi], d = def(c), ops = parse(opsOf(c));
    if (X.needsTarget(c)) { if (j == null || !C.en[j] || C.en[j].hp <= 0) { var al = alive(R); j = al.length ? C.en.indexOf(al[0]) : null; } }
    C.energy -= costOf(c); C.hand.splice(hi, 1);
    R.ev.push({ k: 'play', id: c.id, u: c.u, j: j });
    if (ops.some(function (o) { return o[0] === 'leech'; })) c.leech = 1;
    var twice = d.type === 'atk' && stv(C.pl, 'echo') && C.attacks === 0;
    runOps(R, ops, j, c);
    if (twice) runOps(R, ops, j != null && C.en[j] && C.en[j].hp > 0 ? j : (alive(R)[0] ? C.en.indexOf(alive(R)[0]) : null), c);
    delete c.leech;
    if (d.type === 'atk') C.attacks++;
    ops.forEach(function (o) { if (o[0] === 'grow') c.g = (c.g || 0) + (+o[1]); if (o[0] === 'shrink') c.g = (c.g || 0) - (+o[1]); });
    if (R.screen === 'combat' && !C.over) {
      if (d.type === 'pow') { /* powers leave play */ }
      else if (X.exhausts(c)) C.exh.push(c); else C.disc.push(c);
    }
    C.played++; R.stats.cards++; R.stats.maxCombo = Math.max(R.stats.maxCombo, C.played);
    if (R.screen === 'combat' && !C.over) {
      if (stv(C.pl, 'echoblk')) gainBlock(R, stv(C.pl, 'echoblk'), false);
      if (stv(C.pl, 'cuts')) C.en.forEach(function (e, jj) { if (e.hp > 0) hitEnemy(R, jj, stv(C.pl, 'cuts'), false); });
      if (stv(C.pl, 'flow') && C.played % 3 === 0) drawN(R, stv(C.pl, 'flow'));
      C.en.forEach(function (e, jj) { if (e.hp > 0 && stv(e, 'enrage') && d.type === 'skl') addSt(R, 'e' + jj, e, 'might', stv(e, 'enrage')); });
    }
    return true;
  };

  // resolve a pending pick (discard / exhaust / upgrade a card in hand)
  X.canChoose = function (R, hi) { var C = R.c, p = C && C.pend; if (!p || !C.hand[hi]) return false; return p.op !== 'up' || X.canUpgrade(C.hand[hi]); };
  X.choose = function (R, hi) {
    if (!X.canChoose(R, hi)) return false;
    var C = R.c, p = C.pend, c = C.hand[hi];
    if (p.op === 'disc') { C.disc.push(C.hand.splice(hi, 1)[0]); R.ev.push({ k: 'discard', id: c.id }); }
    else if (p.op === 'exh') { C.exh.push(C.hand.splice(hi, 1)[0]); R.ev.push({ k: 'exhaust', id: c.id }); }
    else { c.up = 1; R.ev.push({ k: 'upgrade', id: c.id }); }
    p.n--;
    var left = C.hand.filter(function (x) { return p.op !== 'up' || X.canUpgrade(x); }).length;
    if (p.n <= 0 || !left) { C.pend = null; var card = null; C.disc.concat(C.exh).forEach(function (x) { if (x.u === p.card) card = x; }); runOps(R, p.left, p.j, card); }
    return true;
  };
  // potions
  X.gainPotion = function (R, id) { var i = R.potions.indexOf(null); if (i < 0 || !D.POTIONS[id]) return false; R.potions[i] = id; R.ev.push({ k: 'potion', id: id }); return true; };
  X.rollPotion = function (R) { var q = rnd(R), rar = q < 0.1 ? 'r' : q < 0.4 ? 'u' : 'c'; var ids = Object.keys(D.POTIONS).filter(function (id) { return D.POTIONS[id].rar === rar; }); return pick(R, ids); };
  X.canUsePotion = function (R, slot) {
    var id = R.potions[slot]; if (!id) return false; var P = D.POTIONS[id];
    if (R.screen === 'combat') return !R.c.over && !R.c.pend;
    return parse(P.ops).every(function (o) { return o[0] === 'heal'; });   // only healing works off the battlefield
  };
  X.usePotion = function (R, slot, j) {
    if (!X.canUsePotion(R, slot)) return false;
    var P = D.POTIONS[R.potions[slot]]; R.potions[slot] = null; R.stats.potions = (R.stats.potions || 0) + 1;
    R.ev.push({ k: 'drink', id: P.id });
    if (R.screen !== 'combat') { parse(P.ops).forEach(function (o) { if (o[0] === 'heal') healP(R, +o[1]); }); return true; }
    if (P.tgt && (j == null || !R.c.en[j] || R.c.en[j].hp <= 0)) { var al = alive(R); j = al.length ? R.c.en.indexOf(al[0]) : null; }
    runOps(R, parse(P.ops), j, null);
    return true;
  };
  X.dropPotion = function (R, slot) { if (!R.potions[slot]) return false; R.potions[slot] = null; return true; };

  // dazed/frail fade at the end of their owner's turn; Exposed on you fades after the foes have hit you (RULES-SPEC C1)
  function tickDown(R, who, o, list) { (list || (who === 'p' ? ['dazed', 'frail'] : ['dazed', 'exposed', 'frail'])).forEach(function (s) { if (o.st[s]) { o.st[s]--; if (!o.st[s]) delete o.st[s]; } }); }

  X.endTurn = function (R) {
    if (R.screen !== 'combat' || R.c.over || R.c.pend) return false;
    var C = R.c, P = C.pl;
    // hand effects, discard
    var keep = [], doubts = 0;
    C.hand.forEach(function (c) {
      var ops = parse(opsOf(c));
      ops.forEach(function (o) { if (o[0] === 'scald') hitPlayerRaw(R, +o[1]); if (o[0] === 'doubt') doubts++; });
      if (ops.some(function (o) { return o[0] === 'ret'; })) keep.push(c);
      else if (ops.some(function (o) { return o[0] === 'ether'; })) C.exh.push(c);
      else C.disc.push(c);
    });
    C.hand = keep;
    if (R.screen !== 'combat') return true;
    if (stv(P, 'armor')) gainBlock(R, stv(P, 'armor'), false);
    relicHook(R, 'endturn');
    if (stv(P, 'burn')) { hitPlayerRaw(R, stv(P, 'burn')); P.st.burn = Math.floor(P.st.burn * 2 / 3); if (!P.st.burn) delete P.st.burn; }
    tickDown(R, 'p', P);
    if (doubts) addSt(R, 'p', P, 'dazed', doubts);   // Doubt: Dazed for your next turn
    if (R.screen !== 'combat') return true;
    // enemies act; Exposed you had before they act fades by 1 after it (a fresh one from this phase stays for their next turn)
    var expPre = stv(P, 'exposed');
    R.ev.push({ k: 'enemyphase' });
    for (var j = 0; j < C.en.length; j++) {
      var e = C.en[j]; if (e.hp <= 0) continue;
      if (R.screen !== 'combat' || C.over) break;
      e.blk = 0;
      if (stv(e, 'venom')) { hitEnemy(R, j, stv(e, 'venom'), false, null, true); e.st.venom--; if (!e.st.venom) delete e.st.venom; if (e.hp <= 0) continue; }
      if (C.over) break;
      if (stv(e, 'regen')) { var hh = Math.min(stv(e, 'regen'), e.max - e.hp); e.hp += hh; if (hh) R.ev.push({ k: 'heal', who: 'e' + j, n: hh }); }
      var E = ENEMIES[e.id], mv = E.moves[e.intent == null ? e.mi : e.intent];
      R.ev.push({ k: 'enemy', j: j, n: mv.n });
      if (mv.b) { e.blk += mv.b; R.ev.push({ k: 'blk', who: 'e' + j, n: mv.b }); }
      if (mv.heal) { var hv = Math.min(mv.heal, e.max - e.hp); e.hp += hv; if (hv) R.ev.push({ k: 'heal', who: 'e' + j, n: hv }); }
      if (mv.buf) for (var s in mv.buf) addSt(R, 'e' + j, e, s, mv.buf[s]);
      if (mv.a) {
        var per = Math.floor(atkDmg(mv.a + (R.asc >= 7 ? 1 : 0), e, P) * enemyDmgMul(R, E));
        for (var x = 0; x < (mv.x || 1); x++) { if (R.screen !== 'combat' || e.hp <= 0) break; hitPlayer(R, per, j); }
      }
      if (R.screen !== 'combat') return true;
      if (mv.dbf) for (var s2 in mv.dbf) addSt(R, 'p', P, s2, mv.dbf[s2]);
      if (mv.add) { C.disc.push(inst(R, mv.add, 0)); R.ev.push({ k: 'addcard', id: mv.add }); }
      if (stv(e, 'burn') && e.hp > 0) { hitEnemy(R, j, stv(e, 'burn'), false, null, true); if (e.st.burn) { e.st.burn = Math.floor(e.st.burn * 2 / 3); if (!e.st.burn) delete e.st.burn; } }
      if (C.over) return true;
      tickDown(R, 'e' + j, e);
      // next move
      if (E.pat === 'rnd') { var nm; do { nm = ri(R, E.moves.length); } while (E.moves.length > 1 && e.last.length >= 2 && e.last[0] === nm && e.last[1] === nm); e.last = [nm].concat(e.last).slice(0, 2); e.mi = nm; }
      else e.mi = (e.mi + 1) % E.moves.length;
      e.intent = e.mi;
    }
    if (R.screen !== 'combat' || C.over) return true;
    if (expPre) { P.st.exposed = (P.st.exposed || 0) - 1; if (P.st.exposed <= 0) delete P.st.exposed; }
    playerTurn(R);
    return true;
  };

  // predicted outcome of playing hand card hi at target j: {en:[{hp,blk,dmg}], pl:{blk}, energy}
  X.preview = function (R, hi, j) {
    var S = clone(R); S.ev = []; S.preview = 1;
    var hp0 = S.c.en.map(function (e) { return e.hp + e.blk; });
    X.playCard(S, hi, j);
    var en = (S.c ? S.c.en : R.c.en).map(function (e, i) { return { hp: e.hp, blk: e.blk, dmg: Math.max(0, hp0[i] - e.hp - e.blk), dead: e.hp <= 0 }; });
    return { en: en, blk: S.c ? S.c.pl.blk : 0, hp: S.hp };
  };

  function winCombat(R) {
    var C = R.c; if (C.over) return; C.over = 1;
    if (R.hp >= C.hp0) R.stats.noharm++;
    if (C.kind === 'e') R.stats.elites++;
    if (C.kind === 'b') R.stats.bosses++;
    if (R.preview) { R.screen = 'won'; return; }
    relicHook(R, 'win');
    var gold = C.kind === 'b' ? 95 + ri(R, 20) : C.kind === 'e' ? 28 + ri(R, 10) : 12 + ri(R, 8);
    if (R.asc >= 9) gold = Math.round(gold * 0.8);
    var pot = null; if (R.feats.relics) { if (ri(R, 100) < R.potionP) { pot = X.rollPotion(R); R.potionP -= 10; } else R.potionP += 10; }
    var boss = null; if (C.kind === 'b' && R.feats.relics && R.act < R.acts) { var bids = shuffle(R, Object.keys(RELICS).filter(function (id) { return RELICS[id].rar === 'b' && R.relics.indexOf(id) < 0; })); boss = bids.slice(0, 3); }
    R.reward = { gold: gold, cards: X.rollCards(R, C.kind, Math.max(1, 3 + relicPassive(R, 'reward'))), relic: (C.kind === 'e' && R.feats.relics) ? X.rollRelic(R, rnd(R) < 0.3 ? 'u' : 'c') : null, potion: pot, boss: boss, kind: C.kind };
    R.screen = 'reward'; R.ev.push({ k: 'win', kind: C.kind });
  }
  function loseRun(R) {
    if (R.c) R.c.over = 1;
    if (R.preview) { R.screen = 'lost'; return; }
    R.screen = 'over'; R.result = 'lost'; R.ev.push({ k: 'lose' });
  }

  // ---------- rewards
  X.pool = function (R, rar) { return Object.keys(CARDS).filter(function (id) { var c = CARDS[id]; return c.hero === R.hero && c.rar === rar; }); };
  X.rollCards = function (R, kind, n) {
    var out = [];
    for (var i = 0; i < n * 4 && out.length < n; i++) {
      var q = rnd(R), rar = kind === 'b' ? 'r' : kind === 'e' ? (q < 0.18 ? 'r' : q < 0.6 ? 'u' : 'c') : (q < 0.05 ? 'r' : q < 0.4 ? 'u' : 'c');
      var id = pick(R, X.pool(R, rar));
      if (out.indexOf(id) < 0) out.push(id);
    }
    var upP = R.act === 1 ? 0 : R.act === 2 ? 0.15 : 0.3;
    return out.map(function (id) { return { id: id, up: R.feats.upgrades && rnd(R) < upP ? 1 : 0 }; });
  };
  X.rollRelic = function (R, rar) {
    var ids = Object.keys(RELICS).filter(function (id) { return RELICS[id].rar === rar && R.relics.indexOf(id) < 0; });
    if (!ids.length) ids = Object.keys(RELICS).filter(function (id) { return RELICS[id].rar !== 's' && R.relics.indexOf(id) < 0; });
    return ids.length ? pick(R, ids) : null;
  };
  X.takeGold = function (R) { if (R.reward && R.reward.gold) { R.gold += R.reward.gold; R.ev.push({ k: 'gold', n: R.reward.gold }); R.reward.gold = 0; } };
  X.takeRelic = function (R) { if (R.reward && R.reward.relic) { gainRelic(R, R.reward.relic); R.reward.relic = null; } };
  X.takePotion = function (R) { if (R.reward && R.reward.potion && X.gainPotion(R, R.reward.potion)) { R.reward.potion = null; return true; } return false; };
  X.takeBossRelic = function (R, i) { if (!R.reward || !R.reward.boss || !R.reward.boss[i]) return false; gainRelic(R, R.reward.boss[i]); R.reward.boss = null; return true; };
  X.pickCard = function (R, i) {   // i = index into reward.cards, or -1 to skip
    if (R.screen !== 'reward') return false;
    X.takeGold(R); X.takeRelic(R); X.takePotion(R);
    if (R.reward.cards && i >= 0 && R.reward.cards[i]) { var rc = R.reward.cards[i]; R.deck.push(inst(R, rc.id, rc.up)); R.ev.push({ k: 'gain', id: rc.id }); }
    R.reward = null; X.afterNode(R); return true;
  };
  // leave the current node: back to the map, next act, or victory
  X.afterNode = function (R) {
    var n = R.map.rows[R.pos.r][R.pos.i];
    if (n.t === 'boss') {
      if (R.act >= R.acts) { R.screen = 'victory'; R.result = 'won'; R.ev.push({ k: 'victory' }); return; }
      R.act++; healP(R, Math.round((R.maxhp - R.hp) * 0.75)); R.fights = 0; X.genMap(R); R.screen = 'map'; R.ev.push({ k: 'act', n: R.act }); return;
    }
    R.screen = 'map'; delete R.c;
  };

  // ---------- rest, shop, events
  X.restHeal = function (R) { return Math.round(R.maxhp * (R.asc >= 5 ? 0.25 : 0.3)); };
  X.rest = function (R, what, deckIdx) {
    if (R.screen !== 'rest') return false;
    if (what === 'heal') { if (relicPassive(R, 'norest')) return false; healP(R, X.restHeal(R)); relicHook(R, 'rest'); if (relicPassive(R, 'rest')) { var u = R.deck.filter(X.canUpgrade); if (u.length) pick(R, u).up = 1; } }
    else if (what === 'up') { var c = R.deck[deckIdx]; if (!R.feats.upgrades || !c || !X.canUpgrade(c)) return false; c.up = 1; R.ev.push({ k: 'upgrade', id: c.id }); }
    else return false;
    X.afterNode(R); return true;
  };
  X.openShop = function (R) {
    var disc = 1 - relicPassive(R, 'shop') / 100;
    var price = function (b) { return Math.round((b + ri(R, 12) - 6) * disc); };
    var cards = []; ['c', 'c', 'u', 'u', 'r'].forEach(function (rar) { var pool = X.pool(R, rar).filter(function (id) { return !cards.some(function (x) { return x.id === id; }); }); if (pool.length) cards.push({ id: pick(R, pool), cost: price(rar === 'c' ? 50 : rar === 'u' ? 75 : 150) }); });
    var neu = Object.keys(CARDS).filter(function (id) { return CARDS[id].hero === 'N'; }); shuffle(R, neu);
    neu.slice(0, 2).forEach(function (id) { cards.push({ id: id, cost: price(CARDS[id].rar === 'r' ? 160 : CARDS[id].rar === 'u' ? 90 : 60) }); });
    var relics = []; ['c', 'u', 'r'].forEach(function (rar) { var id = X.rollRelic(R, rar); if (id && relics.every(function (x) { return x.id !== id; })) relics.push({ id: id, cost: price(rar === 'c' ? 150 : rar === 'u' ? 220 : 290) }); });
    var pots = []; for (var pi = 0; pi < 3; pi++) { var pid = X.rollPotion(R); pots.push({ id: pid, cost: price(D.POTIONS[pid].rar === 'r' ? 100 : D.POTIONS[pid].rar === 'u' ? 75 : 55) }); }
    R.shop = { cards: cards, relics: relics, potions: pots, remove: Math.round((75 + 25 * (R.removes || 0)) * disc) };
    R.screen = 'shop';
  };
  X.buy = function (R, kind, i, deckIdx) {
    if (R.screen !== 'shop') return false;
    var S = R.shop;
    if (kind === 'card') { var c = S.cards[i]; if (!c || c.sold || R.gold < c.cost) return false; R.gold -= c.cost; c.sold = 1; R.deck.push(inst(R, c.id, 0)); }
    else if (kind === 'relic') { var r = S.relics[i]; if (!r || r.sold || R.gold < r.cost) return false; R.gold -= r.cost; r.sold = 1; gainRelic(R, r.id); }
    else if (kind === 'potion') { var pp = S.potions[i]; if (!pp || pp.sold || R.gold < pp.cost || R.potions.indexOf(null) < 0) return false; R.gold -= pp.cost; pp.sold = 1; X.gainPotion(R, pp.id); }
    else if (kind === 'remove') { if (S.removed || R.gold < S.remove || !R.deck[deckIdx]) return false; R.gold -= S.remove; R.deck.splice(deckIdx, 1); S.removed = 1; R.removes = (R.removes || 0) + 1; }
    else return false;
    R.ev.push({ k: 'buy' }); return true;
  };
  X.leaveShop = function (R) { if (R.screen !== 'shop') return false; R.shop = null; X.afterNode(R); return true; };
  // opening blessing: i = index into R.bless (option ids in D.BLESS)
  X.bless = function (R, i) {
    if (R.screen !== 'bless' || R.bless[i] == null) return false;
    var ops = parse(D.BLESS[R.bless[i]][0]); R.bless = null; R.screen = 'map'; R.back = 'map';
    runRunOps(R, ops); return true;
  };
  // event option: some ops need a deck choice (remove, upgrade, dupe): R.pend = {op, left:[ops]}
  X.eventOpt = function (R, oi) {
    if (R.screen !== 'event') return false;
    var ev = D.EVENTS.filter(function (e) { return e.id === R.event; })[0], o = ev.opts[oi];
    if (!o || (o.need && R.gold < o.need)) return false;
    R.evOut = o.t; runRunOps(R, parse(o.ops));
    return true;
  };
  function runRunOps(R, ops) {
    while (ops.length) {
      var o = ops.shift(), k = o[0], a = o[1];
      if (k === 'gold') R.gold = Math.max(0, R.gold + (+a));
      else if (k === 'hp') { if (+a > 0) healP(R, +a); else { R.hp = Math.max(1, R.hp + (+a)); R.ev.push({ k: 'dmg', who: 'p', n: -a, b: 0 }); } }
      else if (k === 'maxhp') { R.maxhp += +a; R.hp += +a; }
      else if (k === 'relic') { var id = X.rollRelic(R, rnd(R) < 0.25 ? 'u' : 'c'); if (id && R.feats.relics) gainRelic(R, id); else R.gold += 50; }
      else if (k === 'card') { var rar = a === 'rare' ? 'r' : (rnd(R) < 0.3 ? 'u' : 'c'); R.deck.push(inst(R, pick(R, X.pool(R, rar)), 0)); R.ev.push({ k: 'gain' }); }
      else if (k === 'curse') R.deck.push(inst(R, a, 0));
      else if (k === 'uncurse') { var ci = R.deck.findIndex(function (c) { return CARDS[c.id].type === 'cur'; }); if (ci >= 0) R.deck.splice(ci, 1); else healP(R, 10); }
      else if (k === 'potion') { for (var pq = 0; pq < (+a || 1); pq++) X.gainPotion(R, X.rollPotion(R)); }
      else if (k === 'gamble') { if (rnd(R) < 0.5) R.gold += +a; else R.gold = Math.max(0, R.gold - (+a)); }
      else if (k === 'remove' || k === 'upgrade' || k === 'dupe') { R.pend = { op: k, left: ops }; R.screen = 'pick'; return; }
    }
    R.pend = null;
    if (R.back === 'map') { R.back = null; R.screen = 'map'; return; }
    X.afterNode(R);
  }
  X.pickDeck = function (R, deckIdx) {   // resolve R.pend with a deck card (or -1 to skip)
    if (R.screen !== 'pick' || !R.pend) return false;
    var c = R.deck[deckIdx], op = R.pend.op;
    if (deckIdx >= 0) {
      if (!c) return false;
      if (op === 'remove') R.deck.splice(deckIdx, 1);
      else if (op === 'upgrade') { if (!X.canUpgrade(c)) return false; c.up = 1; }
      else if (op === 'dupe') R.deck.push(inst(R, c.id, c.up));
    }
    var left = R.pend.left; R.pend = null; R.screen = R.back === 'map' ? 'map' : 'event'; runRunOps(R, left); return true;
  };
  X.pickable = function (R, c) { var op = R.pend && R.pend.op; if (op === 'upgrade') return X.canUpgrade(c); return true; };

  // ---------- run end -> meta
  X.embersFor = function (R) {
    var s = R.stats; var e = s.floors * 2 + s.elites * 5 + s.bosses * 15 + (R.result === 'won' ? 30 + R.asc * 6 : 0);
    return Math.max(5, e);
  };
  // the cards that may become Eternal (no curses, statuses, tokens)
  X.eternalChoices = function (R) { return R.deck.map(function (c, i) { return i; }).filter(function (i) { var d = CARDS[R.deck[i].id]; return d.rar !== 't'; }); };
  X.finishRun = function (M, R, eternalIdx) {
    var gained = X.embersFor(R), lvl0 = M.level;
    M.embers += gained; M.level = X.levelOf(M.embers); M.runs++;
    var s = R.stats; ['kills', 'elites', 'bosses', 'cards', 'turns'].forEach(function (k) { M.stats[k] = (M.stats[k] || 0) + (s[k] || 0); });
    var reached = (R.act - 1) * (FLOORS + 1) + R.floor; M.stats.bestFloor = Math.max(M.stats.bestFloor || 0, reached);
    // acts open: beating the last boss of this run opens the next act
    var bossActs = s.bosses;
    if (bossActs >= M.actsOpen && M.actsOpen < 3) M.actsOpen = Math.min(3, bossActs + 1);
    if (R.result === 'won') { M.wins++; if (R.acts === 3 && R.asc >= (M.asc[R.hero] || 0) && (M.asc[R.hero] || 0) < 10) M.asc[R.hero] = (M.asc[R.hero] || 0) + 1; }
    if (eternalIdx != null && eternalIdx >= 0 && R.deck[eternalIdx] && CARDS[R.deck[eternalIdx].id].rar !== 't') {
      var c = R.deck[eternalIdx]; M.vault[R.hero].push({ id: c.id, up: c.up }); if (M.vault[R.hero].length > 12) M.vault[R.hero].shift();
    }
    var newAch = X.checkAch(M, R);
    var unl = D.UNLOCKS.filter(function (u) { return u.lvl > lvl0 && u.lvl <= M.level; });
    return { embers: gained, level: M.level, newUnlocks: unl, ach: newAch };
  };
  X.checkAch = function (M, R) {
    var s = R.stats, won = R.result === 'won', got = [];
    var t = { first: 1, act1: s.bosses >= 1, act2: s.bosses >= 2, win: won && R.acts === 3, asc5: won && R.acts === 3 && R.asc >= 5, asc10: won && R.acts === 3 && R.asc >= 10,
      big: s.maxHit >= 50, combo: s.maxCombo >= 10, venom: s.maxVen >= 30, burn: s.maxBurn >= 30, rich: R.gold >= 400, thin: won && R.deck.length <= 12, fat: R.deck.length >= 35,
      relics: R.relics.length >= 10, eternal5: Object.keys(M.vault).reduce(function (a, k) { return a + M.vault[k].length; }, 0) >= 5, noharm: s.noharm > 0, elite10: M.stats.elites >= 10, runs25: M.runs >= 25 };
    t['hero' + R.hero] = won && R.acts === 3;
    D.ACH.forEach(function (a) { if (t[a.id] && !M.ach[a.id]) { M.ach[a.id] = Date.now ? 1 : 1; got.push(a.id); } });
    return got;
  };

  // stars for the stage card: 1 = finished, 2 = beat a boss / reached the last act, 3 = won with HP > 50%
  X.stars = function (R) { if (R.result === 'won') return R.hp * 2 > R.maxhp ? 3 : 2; return R.stats.bosses > 0 ? 2 : 1; };

  // invariants (tests call after every action)
  X.check = function (R) {
    var p = [];
    if (R.hp < 0 || R.hp > R.maxhp) p.push('hp ' + R.hp + '/' + R.maxhp);
    if (R.gold < 0) p.push('gold<0');
    if (R.c && R.screen === 'combat') {
      var C = R.c, n = C.hand.length + C.draw.length + C.disc.length + C.exh.length;
      if (C.hand.length > 10) p.push('hand>10');
      if (C.energy < 0) p.push('energy<0');
      C.en.forEach(function (e) { if (e.hp < 0 || e.hp > e.max) p.push('enemy hp ' + e.hp); if (e.blk < 0) p.push('enemy blk<0'); });
      if (C.pl.blk < 0) p.push('blk<0');
      var seen = {}; C.hand.concat(C.draw, C.disc, C.exh).forEach(function (c) { if (seen[c.u]) p.push('dup card ' + c.id); seen[c.u] = 1; });
      void n;
    }
    return p;
  };
  return X;
})();
if (typeof module !== 'undefined') module.exports = ED;
