  // Part of engine.js (same closure, put in by build.py at /*PART:engine-play.js*/): playing a card, the die window, potions.
  // ---------- play
  function cost(h, c) {
    var e = eff(c); if (e.cost === 'X') return h.tn.nc != null ? h.tn.nc : h.en; if (e.cost < 0) return e.cost; if (h.tn.nc != null) return h.tn.nc; if (c.free || ownSlime(h, c)) return 0; if (h.pw.corrupt && e.type === 'S') return 0; if (h.tn.nf && e.type === 'A') return 0; var n = e.cost, m = e.cm;
    if (m) { if (m[0] === 'powers') n -= Object.keys(h.pw).length; else if (h.fl.lost) n = m[1]; } if (h.pw.patient && c.kept) n -= h.pw.patient; return Math.max(0, n);
  }
  function req(h, c, e) { var o = h.hand.filter(function (x) { return x !== c; }); return !e.req || (e.req === 'allatk' ? o.every(function (x) { return D.CARDS[x.id].type === 'A'; }) : e.req === 'onlyatk' ? o.every(function (x) { return D.CARDS[x.id].type !== 'A'; }) : e.req === 'emptydraw' ? !h.draw.length : h.en > 0); }
  function limit(h) { var n = 99; alive().forEach(function (e) { var l = FD(e).limit; if (l) n = l[Math.max(0, e.i) % l.length]; }); return n; }
  function canPlay(h, c) { var e = eff(c); if (e.fl.indexOf('u') >= 0 || h.tn.nop || (G.b && h.tn.cards >= limit(h))) return false; if (G.b && !alive().length) return false; if (!req(h, c, e)) return false; return cost(h, c) <= h.en; }
  function play(hi, ci, ti, xs) {   // xs: how much energy goes into an X card, everything if not said
   
    var h = G.hs[hi], c = h.hand[ci], e = eff(c); if (e.type === 'P' && (h.npw = (h.npw || 0) + 1) >= 7) goal('pow7'); var n = xs != null ? xs : cost(h, c), X = e.cost === 'X' ? n : null; h.en -= n; h.tn.nc = null; if (h.tn.nf && e.type === 'A') h.tn.nf = 0; h.hand.splice(ci, 1); fx('play', 'h' + hi, ci, c.id, ti); go(h, c, e, ti, X, n, 0); pump();
  }
  function playFree(h, c, exh, tw) { var e = eff(c); if (e.fl.indexOf('u') >= 0) { if (e.type === 'X') exhaust(h, c); else h.disc.push(c); return; }   // X without energy spent is 0
    if (e.req && !req(h, c, e)) { h.disc.push(c); return; } fx('play', hx(h), -1, c.id); go(h, c, e, e.tgt || e.row ? (alive().length ? G.b.en.indexOf(lowest()) : null) : null, e.cost === 'X' ? 0 : null, 0, exh, tw, 1); }
  // copies are played first, the card itself last; one "play it again" effect per card
  function go(h, c, e, t, X, paid, exh, tw, ain) {   // ain: played by an effect, so its first target is asked for too
   
    var T = h.tn, q = T['tw' + e.type], times = tw || 0, i, fr = function (o) { return Object.assign({ t: t, X: X, c: c, paid: paid, cd: 1, ty: e.type, tg: e.tgt }, o); }; if (e.type === 'A') { if (!/copyatk/.test(JSON.stringify(e.ops))) G.b.la = { c: { id: c.id, u: c.u }, X: X, h: G.hs.indexOf(h) }; } if (!times && q && q.length) times = q.shift(); if (!times && h.pw.echo && /A|S/.test(e.type) && !T.ec) { T.ec = 1; times = 1; }
    if (/A|S/.test(e.type) && !/copylast/.test(JSON.stringify(e.ops))) G.b.lc = { c: { id: c.id, u: c.u }, X: X, cost: Math.max(0, paid), t: t };
    run(h, ownSlime(h, c) ? [['foe', ['raw', 1 + (h.pw.acid || 0)]]] : e.ops.length ? e.ops : [['nop']], fr({ fin: 1, exh: exh, n2: times || ain ? 1 : 0 })); for (i = 0; i < times; i++) run(h, e.ops, fr({ n2: i < times - 1 || ain ? 1 : 0 }));
    if (e.type === 'P') { h.tn.pp = 1; if (own(h, 'feather-urn')) after(h, [['relfx', 'feather-urn'], ['blk', 1]]); if (h.pw.heat) after(h, [['draw', h.pw.heat]]); }
  }
  function finish(h, f) {
    var c = f.c, e = eff(c); delete c.free; delete c.kept; delete c.kp;
    if (e.type === 'P') { /* stays on the table until the fight ends */ } else if (f.exh || e.fl.indexOf('x') >= 0 || (e.type === 'S' && h.pw.corrupt)) exhaust(h, c); else if (e.fl.indexOf('p') >= 0) h.draw.push(c); else h.disc.push(c); check(); if (G.scr !== 'battle') return;
    if (e.type === 'S') alive().forEach(function (x) { if (FD(x).tax && G.b && G.b.turn >= 2 && !h.dead) { fx('hitme', hx(h), 1, 'enraged'); hurtHero(h, 1); } });
  }
  // ---------- the die window: items that change the die come before everything else
  function dieMoves() { var m = []; G.hs.forEach(function (h, i) { if (h.dead) return; h.rel.forEach(function (r) { var k = D.RELICS[r].room; if (k && !h.used[r] ) m.push({ t: 'dm', r: r, h: i }); }); }); if (G.pots.indexOf('fortune-die') >= 0) for (var n = 1; n < 7; n++) if (n !== G.b.die) m.push({ t: 'dm', n: n }); return m; }
  function dieMove(mv) { if (mv.ok) { G.b.dw = 0; return; } if (mv.n) { potBack(G.pots.splice(G.pots.indexOf('fortune-die'), 1)[0]); G.b.die = mv.n; } else { G.hs[mv.h].used[mv.r] = 1; rel(G.hs[mv.h], mv.r); var k = D.RELICS[mv.r].room; G.b.die = k === 'up' ? G.b.die % 6 + 1 : k === 'down' ? (G.b.die + 4) % 6 + 1 : ri(6) + 1; } fx('die', 'p', G.b.die); G.b.dw = dieMoves().length ? 1 : 0; }
  function useMoves(h, i) { return h.rel.filter(function (r) { var d = D.RELICS[r]; return d.use && !h.used[r] && !(d.need === 'lost' && !h.fl.lost) && !(d.need === 'power' && !h.tn.pp); }).map(function (r) { return { t: 'use', h: i, r: r }; }); }
  // ---------- potions: one party belt with room for 3 per hero
  function drawPot() { return G.pk.pop(); } function potBack(id) { if (D.POTIONS[id] && D.POTIONS[id].n) G.pk.unshift(id); }
  function noPot() { return G.hs.every(function (h) { return own(h, 'dry-cork'); }); } function noGold(h) { return own(h, 'green-ghost'); }
  function gainPot() { if (G.pots.length >= G.pslots || noPot()) return null; var p = drawPot(); if (p) G.pots.push(p); return p; }
  function usePot(pi, ti) {
    var id = G.pots.splice(pi, 1)[0], p = D.POTIONS[id], inB = G.scr === 'battle', h = G.hs[inB ? G.b.cur : 0]; potBack(id); fx('pot', hx(h), 0, id);
    if (!inB) { p.ops.forEach(function (o) { if (o[0] === 'heal') { h = G.hs.slice().sort(function (a, b) { return (b.mhp - b.hp) - (a.mhp - a.hp); })[0]; healH(h, o[1]); } if (o[0] === 'pots') for (var i = 0; i < o[1]; i++) gainPot(); }); return; }
    run(h, p.ops, { t: ti != null ? ti : null }); pump();
  }
