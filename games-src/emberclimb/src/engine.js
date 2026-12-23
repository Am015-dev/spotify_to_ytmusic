// Emberclimb engine: all state in one JSON-safe G. No DOM. Moves are plain objects. Rules and sources: rules-notes.md.
// Cards, relics and potions are lists of ops. Ops run in frames on G.b.stk; an op that needs a choice sets G.b.pk and the stack waits for a {t:'ch'} move.
// Outside fights open choices (upgrade, remove, pick 1 of 3 ...) wait in G.td and are answered with {t:'td'} moves.
(function () {
  var D = EC.D, G = null, CAP = D.CAPS, ATK = null, X9 = EC.MODES, DECKS = ['w', 's', 'a', 'm', 'n'];
  function M(id) { return !!(G.mods && G.mods.indexOf(id) >= 0); }
  function goal(id) { if (G.got) G.got[id] = 1; }
  function rnd() { var t = G.rs = (G.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function ri(n) { return Math.floor(rnd() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fx(k, w, n, x, b, y) { if (G.q.length > 300) G.q.shift(); var f = { k: k, w: w, n: n, x: x, b: b || 0 }; if (y) f.y = y; G.q.push(f); }   // b = the part of a hit that Block soaked, y = why the number is not the printed one
  function own(h, r) { return h.rel.indexOf(r) >= 0; }
  function has(r) { return G.relics.indexOf(r) >= 0; }
  function hx(h) { return 'h' + G.hs.indexOf(h); }
  function ex(e) { return 'e' + G.b.en.indexOf(e); }
  function FD(e) { return D.ENEMIES[e.id]; }
  /*PART:engine-extras.js*/
  // ---------- cards
  function mk(id, u) { return { id: id, u: u ? 1 : 0, uid: ++G.uid }; }
  function eff(c) {
    var d = D.CARDS[c.id], up = c.u ? d.up || {} : {};
    var r = { id: c.id, name: d.name + (c.u ? '+' : ''), type: d.type, rar: d.rar, cost: up.c != null ? up.c : d.cost, ops: up.o || d.ops, fl: up.f != null ? up.f : d.fl, hero: d.hero, u: c.u, strike: d.strike, req: d.req, cm: up.cm || d.cm, od: up.od || d.od, os: up.os || d.os, ox: up.ox || d.ox, eot: d.eot };
    var s = JSON.stringify(r.ops); r.tgt = d.tgt || /"(cdie|dmg|dmgs|dmg2|hit|hits|vuln|weak|poison|dblPoison|corpse|judge|wallop|melt|unload|copyatk|raw|shivs)"/.test(s.replace(/\["(foe|allst|rowst|power|poisoneach)".*?\]/g, '')) ? 1 : 0;
    r.row = /"(row|rowhits|rowst|rowpoison|rawrow)"/.test(s) ? 1 : 0; if (!r.tgt && r.row && G && G.b && rowsUp() > 1) r.tgt = 1;   // with several rows you choose the row
    return r;
  }
  function isBoss(e) { return !!FD(e).boss; }
  function rowsUp() { var s = {}; alive().forEach(function (e) { if (!isBoss(e)) s[e.row] = 1; }); return Object.keys(s).length; }
  /*PART:engine-text.js*/
  /*PART:engine-setup.js*/
  /*PART:engine-combat.js*/
  /*PART:engine-ops.js*/
  /*PART:engine-round.js*/
  /*PART:engine-play.js*/
  /*PART:engine-rooms.js*/
  // ---------- moves
  function validMoves() {
    var m = []; if (!G) return m; var i;
    if (G.scr !== 'battle' && G.td.length) { var t = G.td[0]; if (t.ids) t.ids.forEach(function (x, i) { m.push({ t: 'td', i: i }); }); else if (t.k === 'deck') DECKS.forEach(function (k, i) { if (deckOk(t, k)) m.push({ t: 'td', i: i }); }); else G.hs[t.h].deck.forEach(function (c, i) { if (tdOk(t, c)) m.push({ t: 'td', i: i }); }); m.push({ t: 'td', i: -1 }); return m; }
    if (G.scr === 'map') reachable().forEach(function (n) { m.push({ t: 'go', n: n }); });
    else if (G.scr === 'battle' && G.b.ph === 'p') {
      if (G.b.dw) return dieMoves().concat({ t: 'dm', ok: 1 }); var p = G.b.pk;
      if (p && p.k === 'scry') { for (var mask = (1 << p.n) - 1; mask >= 0; mask--) { var keep = []; for (i = 0; i < p.n; i++) if (mask & (1 << i)) keep.push(i); m.push({ t: 'scry', keep: keep }); } return m; }
      if (p) { src(p).forEach(function (x, i) { if (okPick(p, i)) m.push({ t: 'ch', i: i }); }); if (p.n >= p.min || !m.length) m.push({ t: 'ch', i: -1 }); return m; }
      if (G.b.cur < 0) return m; var h = G.hs[G.b.cur], hi = G.b.cur, al = []; G.b.en.forEach(function (e, i) { if (!e.dead) al.push(i); });
      h.hand.forEach(function (c, i) { if (!canPlay(h, c)) return; var e = eff(c), xs = [null], x; if (e.cost === 'X' && h.tn.nc == null) for (x = h.en - 1; x >= (e.req === 'x1' ? 1 : 0); x--) xs.push(x); xs.forEach(function (x) { var o = x == null ? {} : { x: x }; if (e.tgt) al.forEach(function (t) { m.push(Object.assign({ t: 'play', h: hi, c: i, e: t }, o)); }); else m.push(Object.assign({ t: 'play', h: hi, c: i }, o)); }); }); if (h.shiv && !h.tn.nop) al.forEach(function (t) { m.push({ t: 'shiv', e: t }); });
      G.pots.forEach(function (p, i) { var P = D.POTIONS[p]; if (P.auto || p === 'fortune-die') return; if (P.tgt) al.forEach(function (t) { m.push({ t: 'pot', p: i, e: t }); }); else m.push({ t: 'pot', p: i }); }); if (h.mir > 0) m.push({ t: 'mir' }); if (h.cub > 0) m.push({ t: 'cube' }); m = m.concat(useMoves(h, hi)); powUses(h).forEach(function (k) { m.push({ t: 'pw', k: k }); }); if (!(G.seq && G.hs.length > 1)) G.hs.forEach(function (x, i) { if (i !== hi && !x.dead && !x.done) m.push({ t: 'swap', h: i }); }); m.push({ t: 'end' });
    }
    else if (G.scr === 'reward') {
      var r = G.rw; r.pots.forEach(function (p, i) { if (!r.took['p' + i] && G.pots.length < G.pslots) m.push({ t: 'takepot', i: i }); }); (r.relics || []).forEach(function (id, i) { if (!r.took.relic && !r.took['r' + i]) m.push({ t: 'relic', i: i }); });
      Object.keys(r.cards).forEach(function (hi) { if (!r.took['c' + hi]) { r.cards[hi].forEach(function (id, i) { m.push({ t: 'pick', h: +hi, i: i }); }); m.push({ t: 'skip', h: +hi }); } }); if (G.k4 && !G.keys.s && r.relics && !r.boss && !r.vint && !r.took.rn) m.push({ t: 'key', k: 's' }); m.push({ t: 'leave' }); if (G.at >= 0 && G.map[G.at].t === 'b' && G.act < G.acts) m.push({ t: 'stop' });
    }
    else if (G.scr === 'rest') { G.rest.todo.forEach(function (hi) { var h = G.hs[hi]; if (!own(h, 'dawnstone') && !M('nosleep')) m.push({ t: 'heal', h: hi }); if (!own(h, 'great-hammer')) h.deck.forEach(function (c, i) { if (canUp(c)) m.push({ t: 'upg', h: hi, c: i }); }); m.push({ t: 'norest', h: hi }); }); if (G.k4 && !G.keys.r && G.rest.todo.length === aliveHs().length) m.push({ t: 'key', k: 'r' }); }
    else if (G.scr === 'shop') { G.shop.items.forEach(function (it, i) { if (!it.sold && G.gold >= it.p && !(it.t === 'pot' && (G.pots.length >= G.pslots || noPot()))) m.push({ t: 'buy', i: i }); }); if (G.gold >= G.shop.rm) G.hs.forEach(function (h, hi) { if (G.shop.remh.indexOf(hi) < 0 && !h.dead) h.deck.forEach(function (c, i) { if (canRem(c)) m.push({ t: 'remove', h: hi, c: i }); }); }); if (G.k4 && !G.keys.s) { /* the blue key lies in treasure and elite rooms */ } m.push({ t: 'leave' }); }
    else if (G.scr === 'event') { if (G.evn.res) m.push({ t: 'leave' }); else { evOpts().forEach(function (o, i) { if (evOk(o)) m.push({ t: 'opt', i: i }); }); if (!m.length) m.push({ t: 'leave' }); } }
    if (G.scr !== 'battle' && G.scr !== 'over') G.pots.forEach(function (p, i) { if (D.POTIONS[p].out && (p !== 'healing-draught' || G.hs.some(function (h) { return h.hp < h.mhp && !h.dead; }))) m.push({ t: 'pot', p: i }); });
    return m;
  }
  function performMove(mv) {
    if (!G || !mv) return false; if (mv.t === 'toss') { if (!G.pots[mv.p]) return false; potBack(G.pots.splice(mv.p, 1)[0]); return true; }   // discard a potion on any screen; not in validMoves, so bots never do
    if (mv.t === 'rows') return switchRows(mv.h, mv.j);   // any screen of the map between two fights; not in validMoves, so bots never shuffle for nothing
    if (mv.t === 'join') { var ok = join(mv.k); qsNext(); return ok; }
    var js = JSON.stringify(mv); if (!validMoves().some(function (v) { return JSON.stringify(v) === js; })) return false; var h;
    switch (mv.t) {
      case 'go': enterNode(mv.n); break; case 'play': play(mv.h, mv.c, mv.e, mv.x); break; case 'pot': usePot(mv.p, mv.e); break; case 'td': doTd(mv); break; case 'dm': dieMove(mv); pump(); break; case 'ch': choose(mv.i); check(); pump(); break;
      case 'shiv': h = G.hs[G.b.cur]; h.shiv--; fx('play', 'h' + G.b.cur, -1, 'shiv', mv.e); shivHit(h, G.b.en[mv.e], 0); pump(); break; case 'mir': h = G.hs[G.b.cur]; h.mir--; h.en++; fx('buff', 'h' + G.b.cur, 1, 'nrg'); break; case 'cube': h = G.hs[G.b.cur]; h.cub--; gainEn(h, 1); break; case 'use': h = G.hs[mv.h]; h.used[mv.r] = 1; rel(h, mv.r); run(h, D.RELICS[mv.r].use); pump(); break; case 'swap': G.b.cur = mv.h; break; case 'pw': h = G.hs[G.b.cur]; run(h, powOps(h, mv.k)); pump(); break;
      case 'scry': h = G.hs[G.b.pk.h]; var n = G.b.pk.n, top = h.draw.splice(h.draw.length - n, n).reverse(), kept = []; G.b.pk = null; top.forEach(function (c, i) { if (mv.keep.indexOf(i) >= 0) kept.push(c); else { var os = eff(c).os; h.disc.push(c); if (os && alive().length) { h.tn.cards++; h.tn.atk++; } if (os && alive().length) run(h, [['dmg', os]], { t: G.b.en.indexOf(lowest()), c: c, a: atk0(h) }); } }); h.draw = h.draw.concat(kept.reverse()); pump(); break;
      case 'end': h = G.hs[G.b.cur]; if (seqOn()) run(h, (h.pw.plans ? [['keep', h.pw.plans]] : []).concat([['eot'], ['eot2'], ['next']])); else run(h, [['next']]); pump(); break;
      case 'takepot': G.pots.push(G.rw.pots[mv.i]); G.rw.took['p' + mv.i] = 1; break;
      case 'relic': var w = G.rw, o = w.took.rn || 0, to = w.to ? w.to[w.boss || G.cyr ? o : mv.i] : w.boss || G.cyr ? o : mv.i % G.hs.length; w.took['r' + mv.i] = 1; w.took.rn = o + 1; if (w.took.rn >= w.nrel) w.took.relic = 1; gainRelic(w.relics[mv.i], to); break;
      case 'pick': addCard(G.hs[mv.h], G.rw.cards[mv.h][mv.i], G.rw.up); G.rw.took['c' + mv.h] = 1; putBack(G.hs[mv.h].k, G.rw.cards[mv.h].filter(function (x, i) { return i !== mv.i; })); break; case 'skip': G.rw.took['c' + mv.h] = 1; putBack(G.hs[mv.h].k, G.rw.cards[mv.h]); break;
      case 'key': G.keys[mv.k] = 1; fx('key', 'p', 0, mv.k); if (mv.k === 'r') { G.rest.todo = []; leaveNode(); } else { G.rw.took.relic = 1; G.rw.took.key = 1; } break; case 'leave': leaveNode(); break; case 'stop': G.rw = null; G.scr = 'over'; G.won = 1; break;
      case 'heal': h = G.hs[mv.h]; healH(h, restHeal(h)); if (own(h, 'long-pipe')) { G.td.push({ h: mv.h, k: 'rem' }); openTd(); } restDone(mv.h); break; case 'upg': G.hs[mv.h].deck[mv.c].u = 1; restDone(mv.h); break; case 'norest': restDone(mv.h); break;
      case 'buy': var it = G.shop.items[mv.i]; G.gold -= it.p; it.sold = 1; if (it.t === 'card') addCard(G.hs[it.h != null ? it.h : G.shop.who || 0], it.id); else if (it.t === 'relic') gainRelic(it.id, G.shop.who || 0); else G.pots.push(it.id); break;
      case 'remove': G.gold -= G.shop.rm; G.shop.remh.push(mv.h); G.shop.removed = G.shop.remh.length >= aliveHs().length ? 1 : 0; dropCard(G.hs[mv.h], mv.c); break; case 'opt': evOpt(mv.i); break;
    }
    qsNext(); return true;
  }
  function switchRows(a, b) { var A = G.hs[a], B = G.hs[b]; if (G.scr !== 'map' || !A || !B || A === B || A.dead || B.dead) return false; var r = A.row; A.row = B.row; B.row = r; return true; }
  function restDone(hi) { G.rest.todo.splice(G.rest.todo.indexOf(hi), 1); if (!G.rest.todo.length) leaveNode(); }
  function restHeal(h) { return (G.gentle ? D.GENTLE.rest : 3) + (own(h, 'healing-moss') ? 3 : 0); }
  /*PART:engine-screen.js*/
  EC.E = {
    MODS: X9.MODS, GOALS: X9.GOALS, DECKS: DECKS, canJoin: canJoin, XT: XT, X: X, bosses: bossPool, lock: function () { }, boxes: boxes, lockOf: lockOf, BOX: BOX, newGame: newGame, G: function () { return G; }, set: function (g) { G = g; }, validMoves: validMoves, performMove: performMove, step: step, settle: settle, sideToAct: sideToAct, checkInvariants: checkInvariants, eff: eff, lines: lines, ops: function (o) { return o.map(function (x) { return word(x, 0).join(' '); }).join(' '); }, power: PT, previewHit: previewHit, previewPlay: previewPlay, previewEnd: previewEnd, moves: moves, canPlay: canPlay, cost: cost, reachable: reachable, save: save, load: load, clear: clear, has: has, own: own, restHeal: restHeal, evOpts: evOpts, evOk: evOk, tdOk: function (c) { return tdOk(G.td[0], c); }, okPick: function (i) { return okPick(G.b.pk, i); }, src: function () { return src(G.b.pk); }, limit: limit, num: function (v, h, e, X, c) { return val(v, h, e, X, c); }, canUp: canUp, canRem: canRem, allKeys: allKeys, dark: darkV, maxEn: function (h) { var b = 3 + (h.pw.fusion || 0); h.rel.forEach(function (r) { b += D.RELICS[r].en || 0; }); return Math.min(CAP.en, b); }, mk: mk, migrate: migrate, setSeed: function (s) { if (G) G.rs = s | 0; },
    debug: {
      junk: function (hi, id, n, where) { addJunk(G.hs[hi], id, n, where); },
      fight: function (kind, o) { if (G.at < 0) { G.at = 0; G.floor = 1; } startBattle(kind, o); }, foes: function (ids) { if (G.at < 0) { G.at = 0; G.floor = 1; } startBattle('m'); G.sup = {}; G.b.en = ids.map(function (id, i) { return mkEnemy(id, i % G.hs.length); }); G.b.pk = null; G.b.dw = 0; alive().forEach(plan); }, run: function (hi, ops, t) { run(G.hs[hi], ops, { t: t, a: atk0(G.hs[hi]) }); pump(); }, die: function (n) { G.b.die = n; alive().forEach(setInt); }, relic: function (id, hi) { gainRelic(id, hi || 0); }, grant: grant, ev: openEv, act: function (a) { G.act = a; startAct(); },
      boss: function () { G.at = G.map.length - 1; G.floor = G.map[G.at].f; startBattle('b'); }, hurt: function (hi, n) { hurtHero(G.hs[hi], n, 1); }, split: function () { if (G.b) { G.b.en.forEach(function (e) { if (FD(e).split) { e.hp = 0; e.dead = 1; } }); doSplits(); alive().forEach(plan); } }, win: function () { if (G.b) { G.b.en.forEach(function (e) { e.hp = 0; e.dead = 1; e.splitDone = 1; }); winBattle(); } },
      shop: function () { G.at = G.map.filter(function (n) { return n.f === 3; })[0].id; G.floor = 3; G.gold = 50; genShop(); }, rest: function () { G.at = G.map.filter(function (n) { return n.f === G.F; })[0].id; G.floor = G.F; G.rest = { todo: G.hs.map(function (h, i) { return i; }) }; G.scr = 'rest'; G.hs.forEach(function (h) { h.hp = Math.floor(h.mhp * 0.5); }); }, event: function (id) { G.at = G.map.filter(function (n) { return n.f === 4; })[0].id; G.floor = 4; openEv(id); }, over: function (w) { G.scr = 'over'; G.won = w ? 1 : 0; G.b = null; },
      treasure: function () { G.at = G.map.filter(function (n) { return n.f === 5; })[0].id; G.rw = { gold: 0, cards: {}, pots: [], relics: G.rk.splice(-G.hs.length), took: {}, treasure: 1, nrel: G.hs.length }; G.scr = 'reward'; }
    }
  };
  if (typeof module !== 'undefined') module.exports = EC;
})();
