  // Part of engine.js (same closure, put in by build.py at /*PART:engine-screen.js*/): old saves, dry runs and forecasts for the screen.
  // ---------- for the screen
  function previewHit(ei, hi) { if (!G || !G.b) return 0; var e = G.b.en[ei]; if (!e || e.dead || !e.intent || !e.intent.atk) return 0; var t = G.hs[hi != null ? hi : e.intent.tg] || G.hs[0]; if (e.intent.face && t.face !== FD(e).facing) return 0; return hitCalc(e.intent.atk + st(e, 'str') + (FD(e).powers && !e.mode ? Object.keys(t.pw || {}).length : 0), st(e, 'weak') > 0, st(t, 'vuln') > 0); }
  function sideToAct() { return G && G.scr === 'battle' && G.b.ph === 'p' ? G.b.cur : -1; }
  function checkInvariants() {
    var er = []; if (!G) return er;
    G.hs.forEach(function (h, i) { if (h.hp < 0 || h.hp > h.mhp) er.push('hp h' + i); if (h.blk < 0 || h.blk > CAP.blk) er.push('block h' + i); if (h.en < 0) er.push('energy h' + i); ['vuln', 'weak'].forEach(function (k) { if ((h.st[k] || 0) > CAP.deb) er.push(k); }); if ((h.st.str || 0) > CAP.str) er.push('str'); if (held('shiv') > CAP.shiv || held('mir') > CAP.mir) er.push('tokens'); if (G.scr === 'battle' && (junkLeft('dazed') < 0 || junkLeft('burn') < 0)) er.push('status supply');
      if (G.scr === 'battle' && !h.dead && !G.b.stk.length) { var own = {}; var dk = h.deck.filter(function (c) { return D.CARDS[c.id].type !== 'X'; }); dk.forEach(function (c) { own[c.uid] = 1; }); var seen = {}, dup = 0, mine = 0; [h.draw, h.hand, h.disc, h.exh].forEach(function (a) { a.forEach(function (c) { if (seen[c.uid]) dup++; seen[c.uid] = 1; if (own[c.uid]) mine++; }); }); if (dup) er.push('card twice h' + i); if (mine + dk.filter(function (c) { return D.CARDS[c.id].type === 'P'; }).length < dk.length) er.push('card lost h' + i + ' ' + mine + '/' + dk.length); } });
    if (G.gold < 0) er.push('gold'); if (G.pots.length > G.pslots) er.push('potions'); if (G.b) { var p = 0; G.b.en.forEach(function (e) { if (e.hp < 0 || e.hp > e.mhp) er.push('foe hp ' + e.id); if (!e.dead) p += st(e, 'poison'); }); if (p > CAP.poison) er.push('poison'); } return er;
  }
  // a game saved by an older version: names that are gone get the one that took their place, a foe in play keeps its first version
  function migrate(s) {
    Object.keys(EC.GONE).forEach(function (k) { s = s.split('"' + k + '"').join('"' + EC.GONE[k] + '"'); }); var g = JSON.parse(s), b = g.b, uq = function (a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); };
    if (b) b.en.forEach(function (e) { if (e.pf) { e.v = 'f'; delete e.pf; } }); [1, 2, 3].forEach(function (a) { if (g.enc && g.enc[a]) g.enc[a] = g.enc[a].filter(function (i) { return i < D.ENC[a].length + 3 && (i < D.ENC[a].length || g.asc >= 7); }); });
    if (g.relics) { g.relics = uq(g.relics); g.rk = uq(g.rk).filter(function (r) { return g.relics.indexOf(r) < 0; }); g.hs.forEach(function (h) { h.rel = uq(h.rel); }); } return g;
  }
  function save() { try { localStorage.setItem('emberclimb.save3', JSON.stringify(G)); } catch (e) { } }
  function load() { try { var s = localStorage.getItem('emberclimb.save3'); if (!s) return null; G = migrate(s); return G; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem('emberclimb.save3'); } catch (e) { } }
  // dry run of one card on a copy of the state: damage and kills per foe, Block and healing per hero
  function previewPlay(hi, ci, ti, xs) {
    if (!G || !G.b || !G.hs[hi] || !G.hs[hi].hand[ci]) return null; var keep = G, kA = ATK, out = null;
    try {
      G = JSON.parse(JSON.stringify(keep)); G.q = []; G.pv = 1; var en = G.b.en, b0 = en.map(function (e) { return { hp: e.hp, blk: e.blk, dead: e.dead }; }), hp0 = G.hs.map(function (x) { return x.hp; }), e0 = eff(G.hs[hi].hand[ci]); play(hi, ci, e0.tgt ? ti : undefined, xs);
      var blk = G.hs.map(function () { return 0; }), heal = blk.slice(), fd = b0.map(function () { return 0; }); G.q.forEach(function (f) { if (!f.w || !f.n) return; var k = +f.w.slice(1); if (f.w[0] === 'e' && f.k === 'dmg' && f.x !== 'poison' && k < fd.length) fd[k] += f.n; if (f.w[0] === 'h') { if (f.k === 'blk') blk[k] += f.n; else if (f.k === 'heal') heal[k] += f.n; } });
      out = { en: b0.map(function (b, i) { var e = en[i], kl = !b.dead && !!e.dead, dd = Math.max(0, b.hp + b.blk - Math.max(0, e.hp) - e.blk); return { dmg: kl ? Math.max(dd, fd[i]) : dd, hpLoss: Math.max(0, b.hp - Math.max(0, e.hp)), stripped: Math.max(0, b.blk - e.blk), kill: kl, over: kl ? Math.max(0, fd[i] - b.hp - b.blk) : 0 }; }), blk: blk, heal: heal, selfHp: G.hs.map(function (x, i) { return hp0[i] - x.hp; }), won: G.scr === 'reward', lost: G.scr === 'over', rnd: false };
    } catch (x) { out = null; } G = keep; ATK = kA; return out;
  }
  // "what will this turn really cost me": the turn is ended and the foes act on a copy, so orbs, Weak, Wrath, Burns and Block all count. Stops before the next round is rolled
  function previewEnd() {
    if (!G || !G.b || G.b.ph !== 'p' || G.b.dw || G.b.pk) return null; var keep = G, kA = ATK, out = null;
    try {
      G = JSON.parse(JSON.stringify(Object.assign({}, keep, { map: [], q: [] }))); var n = 0, hp = function () { return G.hs.map(function (h) { return Math.max(0, h.hp); }); }, h0 = hp(), by = {}, k, m, a, ei;
      while (G.scr === 'battle' && G.b.ph === 'p' && n++ < 60) { m = G.b.pk ? validMoves() : [{ t: 'end' }]; performMove(m[m.length - 1]); }
      k = hp(); while (G.scr === 'battle' && G.b && G.b.ph === 'e' && G.b.oi < G.b.ord.length) { ei = G.b.ord[G.b.oi] % 1000; a = hp(); step(); by[ei] = hp().map(function (x, i) { return Math.max(0, a[i] - x) + (by[ei] ? by[ei][i] : 0); }); }
      m = hp(); out = { self: h0.map(function (x, i) { return Math.max(0, x - k[i]); }), by: by, tot: h0.map(function (x, i) { return Math.max(0, x - m[i]); }) };
    } catch (x) { out = null; } G = keep; ATK = kA; return out;
  }
  // the moves printed on a foe's card, in order, with the one it makes now
  function moves(e) { var pat = patOf(e); return pat.map(function (s, i) { return { now: i === e.i % pat.length, step: s, once: s.g ? 1 : 0, past: s.g && e.sp && e.sp.indexOf(i) >= 0 && i !== e.i ? 1 : 0 }; }); }
