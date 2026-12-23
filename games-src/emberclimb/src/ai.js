// Bot used by the tests, the balance benches and "Auto turn". It reads only what a player sees. The foes' own play is the printed patterns in engine.js.
(function () {
  var D = EC.D, E = EC.E;
  function threat(G, hi) { var t = 0; G.b.en.forEach(function (e, i) { if (!e.dead && e.intent && e.intent.atk && (e.intent.all || e.intent.tg === hi)) t += E.previewHit(i, hi) * (e.intent.hits || 1) + (e.intent.then ? e.intent.then.atk : 0); }); return t; }
  function num(v) { return typeof v === 'number' ? v : (v.n || 0) + (v.m || 1); }
  function junk(id) { var d = D.CARDS[id]; return d.type === 'X' || d.type === 'C'; }
  // the card that is being weighed, and the energy left after it
  var NOW = { c: null, en: 0 };
  // hits the hero can still land this turn with the rest of the hand and that energy, cheap Attacks first
  function hitsLeft(G, h, en) {
    var foes = G.b.en.filter(function (e) { return !e.dead; }).length, n = h.shiv; h.hand.map(function (c) { return { c: c, e: E.eff(c) }; }).filter(function (x) { return x.c !== NOW.c && x.e.type === 'A' && x.e.cost !== 'X' && x.e.fl.indexOf('u') < 0; }).sort(function (a, b) { return E.cost(h, a.c) - E.cost(h, b.c); }).forEach(function (x) {
      var k = E.cost(h, x.c); if (k > en) return; en -= k; x.e.ops.forEach(function (o) { n += o[0] === 'dmg' || o[0] === 'dmg2' || o[0] === 'wallop' ? 1 : o[0] === 'hit' || o[0] === 'hiteach' ? o[1] : o[0] === 'row' || o[0] === 'all' ? foes : o[0] === 'rowhits' && o[1] === 'n' ? o[3] * foes : 0; });
    }); return n;
  }
  // energy the rest of the hand could still use
  function thirst(G, h, en) { return h.hand.reduce(function (a, c) { return c === NOW.c || junk(c.id) ? a : a + Math.max(0, E.eff(c).cost === 'X' ? 2 : E.cost(h, c)); }, 0) - en; }
  // cards that could still be played after this one
  function more(G, h) { return h.hand.filter(function (c) { return c !== NOW.c && !junk(c.id) && E.eff(c).fl.indexOf('u') < 0 && (E.eff(c).cost === 'X' ? NOW.en > 0 : E.cost(h, c) <= NOW.en); }).length; }
  // a card that leaves Calm pays itself back: 2 energy, as far as the hand can use them
  function refund(G, h, e) { if (h.stance !== 'c' || !(e.ops || []).some(function (o) { return o[0] === 'stance' && o[1] !== 'c' || o[0] === 'ifelse' && o[1] === 'wrath'; })) return 0; return Math.max(0, Math.min(2, thirst(G, h, NOW.en))); }
  // a stance is worth what it changes: Wrath adds 1 to every hit still to come and costs 1 HP at the end, Calm is 2 energy on the way out
  function stanceV(G, h, n, need) {
    var cur = h.stance, en = NOW.en, v = 0; if (n === cur) return 0; if (n === 'n' && cur === 'n') return 0;
    if (cur === 'c') { v -= 1.5; en += 2; }
    if (cur === 'w') v += 3 - hitsLeft(G, h, en) * 1.8; if (n === 'w') v += hitsLeft(G, h, en) * 1.8 - (need > 1 ? 3 : 1); if (n === 'c') v += 4.5;
    if (h.pw.mental) v += Math.min(need, h.pw.mental) * 3; if (n === 'w' && h.pw.rush && !h.tn.ru) v += h.pw.rush * 1.8; return v;
  }
  // worth of one op now: need = damage not blocked yet
  function opv(G, h, o, en, need) {
    var k = o[0], n = o[1], foes = G.b.en.filter(function (e) { return !e.dead; }).length, early = G.b.turn <= 3, dm = function (x) { x += (h.st.str || 0) + (h.stance === 'w' ? 1 + (h.pw.fury || 0) : 0); if (en && en.st.vuln > 0) x *= 2; return x; }, hit = function (x) { return en ? (x >= en.hp + en.blk ? 9 + Math.min(x, en.hp) * 1.5 : Math.min(x, en.hp + en.blk) * 1.5) : x * 1.5; }, all = function (a) { return a.reduce(function (s, q) { return s + opv(G, h, q, en, need); }, 0); };
    switch (k) {
      case 'dmg': return hit(dm(typeof n === 'number' ? n : E.num(n, h, en, h.en, NOW.c) - (n.k === 'hand' ? n.m == null ? 1 : n.m : 0))); case 'dmgs': return hit(n + (h.st.str || 0) * o[2]); case 'hit': return hit(dm(o[2]) * n); case 'hiteach': return n * dm(o[2]) * 1.5; case 'wallop': return hit(dm(n)) + Math.min(need, n); case 'dmg2': return hit(dm(n)) * 1.5; case 'copyatk': return hit(dm(n));
      case 'hits': return hit(dm(o[2]) * ({ x: h.en + (o[3] || 0), atk: h.tn.atk, orbs: h.orbs.length, mir: h.mir, skillhand: 2 }[n] || 0)); case 'row': return num(n) * Math.max(1, foes) * 1.3; case 'all': return n * foes * 1.4; case 'rowhits': return dm(o[2]) * (n === 'n' ? o[3] : (/frost|light/.test(n) ? h.orbs.filter(function (q) { return q.k === (n === 'frost' ? 'F' : 'L'); }).length : h.en) + (o[3] || 0)) * Math.max(1, foes) * 1.2; case 'judge': return en && en.hp <= n && !D.ENEMIES[en.id].boss ? 20 : 0; case 'unload': return h.shiv * 2;
      case 'blk': case 'blkany': n = typeof n === 'number' ? n : E.num(n, h, en, h.en, NOW.c) - (n.k === 'hand' ? n.m == null ? 1 : n.m : 0); return Math.min(need, n) * 3 + (n > need ? 0.2 : 0); case 'dblblk': return Math.min(need, h.blk) * 3;
      case 'str': case 'strany': return early ? 9 : 5; case 'strT': return h.hand.filter(function (c) { return D.CARDS[c.id].type === 'A'; }).length * 1.3; case 'dblStr': return (h.st.str || 0) * 4; case 'power': return early ? 8 : G.b.kind === 'b' ? 6 : 2.5; case 'vuln': return en && !en.st.vuln ? 4 * num(n) : 1; case 'weak': return en ? (en.intent && en.intent.atk ? 3 * num(n) : 1.5) : 1; case 'allst': case 'rowst': return 3 * foes;
      case 'poison': return num(n) * (early ? 5 : 3); case 'rowpoison': case 'poisoneach': return n * 5; case 'dblPoison': return en ? (en.st.poison || 0) * 3 * (n - 1) : 0; case 'draw': return Math.min(5, num(n)) * 1.8; case 'drawto': return Math.max(0, n - h.hand.length) * 1.8; case 'drawany': return n * 1.8; case 'nrg': case 'nrgany': return n * 3; case 'dblnrg': return h.en * 2; case 'mir': return num(n) * 2.5; case 'scry': return 1.5; case 'shiv': return n * 1.8; case 'heal': case 'healany': return h.hp < h.mhp ? n * 4 : 0; case 'loss': return h.hp <= n + 1 ? -99 : -2 * n; case 'daze': return -1.5 * n;
      case 'chan': return 4; case 'chanX': return h.en * 3.5; case 'chandie': return 4; case 'evoke': return h.orbs.length ? 3 * (typeof n === 'number' ? n : h.en) : -5; case 'recur': return h.orbs.length ? 3 : -5; case 'remorbs': case 'evokeall': return n.length ? h.orbs.length * 3 : -h.orbs.length * 1.5; case 'stance': return stanceV(G, h, n, need); case 'exh': return h.hand.some(function (c) { return junk(c.id); }) ? 2 : -1; case 'exhhand': return h.hand.length * 1.5 - 4; case 'exhdraw': return -Math.min(8, h.draw.length); case 'fetch': return o[3] === 'play2' ? 14 : 3; case 'playtop': return 4 * n; case 'twice': return h.hand.reduce(function (b, c) { var q = E.eff(c); return q.type !== n || c === NOW.c || q.cost === 'X' || E.cost(h, c) > NOW.en || q.ops.some(function (y) { return y[0] === 'noplay'; }) ? b : Math.max(b, q.ops.reduce(function (a, y) { return a + (/^(dmg|wallop|blk|blkany)$/.test(y[0]) && typeof y[1] === 'number' ? y[1] + (n === 'A' ? (h.st.str || 0) + (h.stance === 'w' ? 1 : 0) : 0) : y[0] === 'hit' ? y[1] * y[2] : 0.7); }, 0) * 2.2 * o[2]); }, 0); case 'choose': return o.length > 3 ? 12 : all(o[1]); case 'next0': return h.hand.some(function (c) { return E.eff(c).cost > 1; }) ? 5 : 0; case 'retort': return need > 0 ? 2 : 0; case 'corpse': return foes > 1 ? 5 : 0; case 'nodraw': return -1; case 'noplay': return -7 * Math.min(2, more(G, h)); case 'handfree': return h.hand.length * 2;
      case 'if': case 'ifelse': var yes = { wrath: h.stance === 'w', calm: h.stance === 'c', switched: h.tn.sw > 0, ret: !!(NOW.c && NOW.c.kept), shiv: h.shiv > 0, disc: h.tn.disc > 0, first: h.tn.cards === 0, orbs3: h.orbs.length >= 3 }[n]; return yes == null ? all(o[2]) * 0.7 : yes ? all(o[2]) : k === 'ifelse' ? all(o[3]) : 0; case 'ifdie': return G.b.die >= n && G.b.die <= o[2] ? all(o[3]) : 0; case 'ifkill': return 2; case 'disc': return o[3] ? 2 : -0.5; case 'exhnon': return Math.min(need, h.hand.length) * 2; case 'clearany': return ((h.st.weak || 0) + (h.st.vuln || 0)) * 2;
    } return 1;
  }
  function score(G, mv) {
    var h = G.hs[G.b.cur], c = h.hand[mv.c], e = E.eff(c), need = Math.max(0, threat(G, G.b.cur) - h.blk), en = mv.e != null ? G.b.en[mv.e] : null, s = 0, co = E.cost(h, c); NOW = { c: c, en: h.en - co }; e.ops.forEach(function (o) { s += opv(G, h, o, en, need); }); if (e.type === 'P') s += 0.1;
    if (e.id === 'slimed' || e.id === 'heavy') s = 0.6; if (e.type === 'S' && G.b.turn >= 2 && G.b.en.some(function (x) { return !x.dead && D.ENEMIES[x.id].tax; })) s -= h.hp < 5 ? 6 : 2.5; if (e.type === 'A' && en && en.spk) s -= h.hp < 4 ? 6 : 2; if (en) s += 1.5 / (1 + en.hp / 4); return s / Math.max(0.6, co - refund(G, h, e) + 0.25);
  }
  function worst(h) { var b = 0, w = 1e9; h.hand.forEach(function (c, i) { var e = E.eff(c), v = junk(c.id) ? (e.fl.indexOf('e') >= 0 ? 0 : -1) : e.od ? -2 : D.CARDS[c.id].rar === 's' ? 1 + E.cost(h, c) * 0 : 2 + (E.cost(h, c) > h.en ? -0.5 : 0.5); if (v < w && E.okPick(i)) { w = v; b = i; } }); return b; }
  function pickBattle(G, vm) {
    var p = G.b.pk, h = G.hs[p.h], done = vm.some(function (m) { return m.i === -1; }), a = E.src(), ok = vm.filter(function (m) { return m.i >= 0; }), by = function (f) { return ok.slice().sort(function (x, y) { return f(a[y.i]) - f(a[x.i]); })[0]; };
    if (!ok.length) return vm[0]; if (p.k === 'foe') { var pois = p.op1 && p.op1[0] === 'poison'; return by(function (e) { return pois ? e.hp : -e.hp - e.blk; }); }
    if (p.k === 'hero') { if (p.act === 'swap') return { t: 'ch', i: -1 }; if (p.act === 'blk') return ok.slice().sort(function (x, y) { return (threat(G, y.i) - G.hs[y.i].blk) - (threat(G, x.i) - G.hs[x.i].blk); })[0]; if (p.act === 'heal') return by(function (x) { return x.mhp - x.hp; }); if (p.act === 'clear') return by(function (x) { return (x.st.weak || 0) + (x.st.vuln || 0); }); return ok.filter(function (m) { return m.i === p.h; })[0] || ok[0]; }
    if (p.k === 'orb') return by(function (o) { return o.k === 'D' ? 3 : o.k === 'L' ? 2 : threat(G, p.h) > h.blk ? 4 : 1; }); if (p.k === 'opt') return ok[0];
    if (p.act === 'keep') { var g = by(function (c) { return junk(c.id) ? -9 : E.eff(c).cost; }); return junk(a[g.i].id) && done ? { t: 'ch', i: -1 } : g; }
    if (p.act === 'exh') { if (done && !ok.some(function (m) { return junk(a[m.i].id); })) return { t: 'ch', i: -1 }; return { t: 'ch', i: worst(h) }; }
    if (p.act === 'disc') { if (done && p.n >= 2) return { t: 'ch', i: -1 }; return { t: 'ch', i: worst(h) }; } if (p.act === 'top') return { t: 'ch', i: worst(h) }; if (p.act === 'recycle') return by(function (c) { return junk(c.id) ? 0 : E.eff(c).cost > 1 ? 2 : -1; });
    return by(function (c) { return junk(c.id) ? -9 : ({ r: 5, u: 3, c: 2, s: 1 })[D.CARDS[c.id].rar] || 0; });
  }
  var LIKE = { r: 3, u: 2, c: 1.2 };
  // how much a hero wants a card: measured in fights (src/taste.js, made by tools/taste.js); a card of another hero goes by its rarity
  function want(h, id) { var t = (EC.TASTE || {})[h.k] || {}, v = t[id.replace(h.k + '-', '')]; return v == null ? 2 * (LIKE[D.CARDS[id].rar] || 0) : v; }
  function aiMove(rndf) {
    var G = E.G(), vm = E.validMoves(); if (!vm.length) return null; rndf = rndf || Math.random; function pick(a) { return a[Math.floor(rndf() * a.length)]; } function of(t) { return vm.filter(function (m) { return m.t === t; }); }
    if (of('td').length) { var t = G.td[0], h0 = G.hs[t.h], k = of('td').filter(function (m) { return m.i >= 0; }); if (t.ids) return k.sort(function (a, b) { return want(h0, t.ids[b.i]) - want(h0, t.ids[a.i]); })[0]; var w = function (m) { var c = h0.deck[m.i], d = D.CARDS[c.id]; return t.k === 'upg' ? (d.rar === 's' ? (d.strike ? 1 : 2) : 3 + want(h0, c.id) / 4) : (d.type === 'C' ? 9 : d.strike ? 5 : d.rar === 's' ? 3 : 0); }; return k.sort(function (a, b) { return w(b) - w(a); })[0] || { t: 'td', i: -1 }; }
    if (G.scr === 'battle') {
      if (G.b.dw) { var bad = function (n) { var s = 0; G.b.en.forEach(function () { s += 0; }); G.hs.forEach(function (h) { h.rel.forEach(function (r) { var d = D.RELICS[r]; (d.alt || (d.die ? [d.die] : [])).forEach(function (x) { if (x.faces.indexOf(n) >= 0) s++; }); }); }); return s; }, up = of('dm').filter(function (m) { return m.r && (D.RELICS[m.r].room === 'up' ? bad(G.b.die + 1) > bad(G.b.die) : D.RELICS[m.r].room === 'down' ? bad(G.b.die - 1) > bad(G.b.die) : bad(G.b.die) === 0); }); return up[0] || { t: 'dm', ok: 1 }; }
      if (G.b.pk && G.b.pk.k === 'scry') { var sh = G.hs[G.b.pk.h], keep = []; sh.draw.slice(-G.b.pk.n).reverse().forEach(function (c, i) { if (!junk(c.id)) keep.push(i); }); return { t: 'scry', keep: keep }; } if (G.b.pk) return pickBattle(G, vm);
      var h = G.hs[G.b.cur], best = null, bs = 0.4, lim = threat(G, G.b.cur) - h.blk; of('play').forEach(function (m) { var s = score(G, m); if (s > bs) { bs = s; best = m; } });
      var pm = of('pot').filter(function (m) { var id = G.pots[m.p]; return id === 'healing-draught' ? h.hp * 2 <= h.mhp : id === 'cellar-mix' ? G.pots.length < G.pslots : true; }), us = of('pw').concat(of('use').filter(function (m) { var u = D.RELICS[m.r].use[0][0]; return u === 'blk' ? lim > 0 : u === 'keep' ? !best : u === 'cur' ? G.gold > 5 : u === 'ox' ? !!best && D.CARDS[h.hand[best.c].id].type === 'A' : true; }));
      if (us.length) return us[0]; if (pm.length && (G.b.kind !== 'm' || h.hp * 2 <= h.mhp) && rndf() < 0.5) { var kp = pm.filter(function (m) { return !/block|healing/.test(G.pots[m.p]) || lim > 0; }); if (kp.length) return kp.sort(function (a, b) { return (a.e != null ? G.b.en[a.e].hp : 0) - (b.e != null ? G.b.en[b.e].hp : 0); })[0]; }
      var sv = of('shiv'); if (sv.length && (!best || bs < 3)) return sv.sort(function (a, b) { return G.b.en[a.e].hp + G.b.en[a.e].blk - G.b.en[b.e].hp - G.b.en[b.e].blk; })[0];
      if ((of('mir').length || of('cube').length) && h.hand.some(function (c) { var ef = E.eff(c), n = E.cost(h, c); return ef.fl.indexOf('u') < 0 && n > h.en && n <= h.en + h.mir + h.cub && !junk(c.id); }) && !best) return of('mir')[0] || of('cube')[0]; return best || { t: 'end' };
    }
    if (G.scr === 'map') { var low = G.hs.some(function (h) { return h.hp * 2 < h.mhp; }), W = low ? { r: 9, t: 6, s: 4, v: 4, m: 1, e: 0 } : { r: 4, t: 7, s: G.gold > 5 ? 6 : 2, v: 4, m: 4, e: 3 }; if (G.fly) W.b = -1; return vm.filter(function (m) { return m.t === 'go'; }).sort(function (a, b) { return (W[G.map[b.n].t] || 9) - (W[G.map[a.n].t] || 9) + (rndf() - 0.5); })[0]; }
    if (G.scr === 'reward') {
      if (of('key').length && G.act === 1) return of('key')[0]; var tk = of('takepot').concat(of('relic')); if (tk.length) return tk[0]; var pk = of('pick'); if (pk.length) { var hh = pk[0].h, n = G.hs[hh].deck.length, K = G.hs[hh], val = {}; pk.forEach(function (m) { if (m.h === hh) val[m.i] = want(K, G.rw.cards[hh][m.i]) + (rndf() - 0.5) * 3; }); var me = pk.filter(function (m) { return m.h === hh; }).sort(function (a, b) { return val[b.i] - val[a.i]; }); return n < 24 && (n < 16 || val[me[0].i] > 1) ? me[0] : of('skip')[0]; } return of('skip')[0] || { t: 'leave' };
    }
    if (G.scr === 'rest') { var hi = G.rest.todo[0], H = G.hs[hi], he = of('heal').filter(function (m) { return m.h === hi; }), u = of('upg').filter(function (m) { return m.h === hi; }); if (of('key').length && H.hp >= H.mhp - 2) return of('key')[0]; if (he.length && H.hp <= H.mhp - 3) return he[0]; if (u.length) return u.sort(function (a, b) { var r = function (m) { var d = D.CARDS[H.deck[m.c].id]; return want(H, d.id) / 3 + (d.rar === 's' ? -1 : 1) + (/hammer|eruption|dualcast|pinprick/.test(d.id) ? 2 : 0); }; return r(b) - r(a); })[0]; return he[0] || { t: 'norest', h: hi }; }
    if (G.scr === 'shop') { var by = of('buy').filter(function (m) { var x = G.shop.items[m.i]; return x.t !== 'card' || (G.hs[x.h || 0].deck.length < 24 && want(G.hs[x.h || 0], x.id) > 3); }).sort(function (a, b) { var v = function (m) { var x = G.shop.items[m.i]; return x.t === 'relic' ? 10 : x.t === 'card' ? want(G.hs[x.h || 0], x.id) : 2; }; return v(b) - v(a); }); if (by.length) return by[0]; var rm = of('remove').filter(function (m) { var d = D.CARDS[G.hs[m.h].deck[m.c].id]; return d.type === 'C' || d.strike; }); return rm[0] || { t: 'leave' }; }
    if (G.scr === 'event') { var o = of('opt'); return o.length ? pick(o) : { t: 'leave' }; } return vm[0];
  }
  E.aiMove = aiMove;
  // one whole game with the bot: {won, act, floor, n, stuck}; miss = share of card plays that are a random playable card
  E.autoplay = function (opt, max, miss) {
    E.newGame(opt); var G = E.G(), n = 0, rs = G.rs, r = function () { var t = rs = (rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, tr = 0, lost = null;
    while (G.scr !== 'over' && n++ < (max || 12000)) {
      if (G.b && G.b.ph === 'e') { E.settle(); continue; } var m = aiMove(r); if (miss && m && m.t === 'play' && r() < miss) { var pl = E.validMoves().filter(function (x) { return x.t === 'play'; }); m = pl[Math.floor(r() * pl.length)]; }
      if (!m || !E.performMove(m)) return { stuck: 1, scr: G.scr, n: n, m: JSON.stringify(m), pk: G.b && G.b.pk }; if (G.b) tr = Math.max(tr, G.b.turn); var er = E.checkInvariants(); if (er.length) return { bad: er, n: n, m: JSON.stringify(m) };
    }
    return { won: G.won, act: G.act, floor: G.floor, n: n, turns: tr, killer: G.killer, stuck: G.scr !== 'over' ? 1 : 0 };
  };
})();
