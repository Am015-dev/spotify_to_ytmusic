// Wickdeep: a helper that plays heroes (used for the hint and for the automated test games). Monsters use the rules' own AI in engine.js.
(function (g) {
  'use strict';
  var D = g.WDD, E = g.WD, W = g.WDR;
  function foes(G, f) { var l = G.figs.filter(function (o) { return o.team !== f.team && o.pos && (o.kind !== 'obj' || f.team === 'h'); }); return f.team === 'h' ? W.pub.wise(G, l) : l; }
  function nearestFoeDist(G, f, k) { var best = 99; foes(G, f).forEach(function (o) { var d = E.dist(k || f.pos, o.pos, G); if (d < best) best = d; }); return best; }
  // goal hexes the party should head for when no monster is in sight
  function goalHexes(G) {
    var gl = W.pub.aim(G), out = [], shut = {}; Object.keys(G.hex).forEach(function (k) { var o = G.hex[k].ob; if (o && o.t === 'gate' && !o.open && E.seen(G, k)) shut[o.id] = 1; });
    var bars = Object.keys(G.hex).some(function (k) { return G.hex[k].lock; });
    Object.keys(G.hex).forEach(function (k) {
      var h = G.hex[k]; if (!E.seen(G, k)) return;
      if (h.plate && bars) out.push(k);
      if ((gl.t === 'escape' || gl.t === 'reach') && h.ex) out.push(k);
      if (gl.t === 'loot' && h.tr) out.push(k);
      if (h.ob && W.usable(G, k) && ((gl.t === 'light' && h.ob.t === 'candle') || (gl.t === 'free' && h.ob.t === 'cage') || (h.ob.t === 'lever' && shut[h.ob.link]) || (gl.t === 'pull' && h.ob.id))) out.push(k);
      if (gl.t === 'look' && h.lot || gl.t === 'pull' && h.ob && h.ob.stand && !h.ob.cool) out.push(k);
      if (gl.t === 'protect' && G.figs.some(function (f) { return f.ally && f.pos === k; })) out.push(k);
      if (h.t === 'door' && !h.open && !h.lock) out.push(k);
    });
    return out;
  }
  function spots(l) { return l.map(function (o) { return o.pos; }).concat(l.filter(function (o) { return o.pos2; }).map(function (o) { return o.pos2; })); }   // every space they stand on
  // nobody to fight in sight (R.wise: nobody worth it): the round is for walking
  // is a friend who can still walk here more than two rounds behind this door?
  function behind(G, f, k) { var F = field(G, [k]); return E.liveHeroes(G).some(function (o) { return o !== f && o.pos && F[o.pos] > 6; }); }
  function calm(G) { return !foes(G, { team: 'h' }).length; }
  // on an empty floor: what the hero walks to, in words ('' while there is somebody to fight)
  function toward(G, f) {
    if (!f || !f.pos || !calm(G)) return ''; var F = field(G, [f.pos]), k = goalHexes(G).filter(function (x) { return F[x] != null; }).sort(function (a, b) { return F[a] - F[b]; })[0], h = k && G.hex[k]; if (!h) return '';
    return h.t === 'door' ? 'the door' : h.tr ? 'the chest' : h.ex ? 'the exit' : h.plate ? 'the floor plate' : h.lot ? 'the crate' : h.ob ? 'the ' + (D.OB_NAME[h.ob.t] || 'way on').toLowerCase() : '';
  }
  // walking distance from a set of hexes (walls and pillars respected, doors passable)
  function field(G, targets) {
    var F = {}, q = targets.slice(); targets.forEach(function (k) { F[k] = 0; });
    for (var i = 0; i < q.length; i++) { var k = q[i]; W.steps(G, k, 1).forEach(function (n) { var h = G.hex[n]; if (!h || F[n] != null || !E.stand(h) || !E.seen(G, n)) return; F[n] = F[k] + 1; q.push(n); }); }
    return F;
  }
  // what one lasting use is worth, per kind (craft.js): v = its number
  var LAST = { atk: 0.7, hit: 0.9, htw: 1.4, cla: 0.6, wal: 0.5, agn: 0.5, sp2: 0.5, ow: 0.7, kb: 0.4, kh: 0.4, en2: 0.6, enh: 0.4, mov: 0.25, mvx: 0.6, pal: 0.7, lnk: 1, tgv: 0.9 };
  function lasting(G, f, a, near) {
    switch (a.k) {
      case 'fav': case 'fv2': return f.clap && (a.k === 'fav' || f.clap.k === 2) ? 0 : 11; case 'spk': return near <= 3 ? 3 + E.shieldOf(G, f) * 2 : 2; case 'mch': return 7; case 'shd': return a.v * Math.min(a.n, 6) * 0.7; case 'ret': return a.v * a.n * 0.7;
      case 'end': return near <= 3 ? 6 : 2; case 'tcr': return 5; case 'mst': return 4; case 'psn': return 0.5; case 'any': return 1;
    }
    return (a.k === 'htw' || a.k === 'end' ? 1 : a.v) * a.n * (LAST[a.k] || 0.5);
  }
  var CV = { stn: 2.6, dis: 2, imm: 1.3, mud: 1, poi: 1, wnd: 1.2, crs: 1.2, str: 1.6, bls: 1.4, inv: 1.5 };
  function condValue(l) { return (l || []).reduce(function (s, c) { return s + (CV[c] || 0.8); }, 0); }
  // worth: what the card is good for in a fight, wherever the hero stands now (which one to lose)
  function halfValue(G, f, text, isTop, worth) {
    var v = 0, acts = E.parse(text), near = nearestFoeDist(G, f), walk = near === 99 && !worth, hurt = f.max - f.hp, mv = 0;
    var dig = acts.some(function (a) { return a.t === 'dig'; }) && f.pos ? E.digHexes(G, f, acts.filter(function (a) { return a.t === 'dig'; })[0].v).length : 0;
    acts.forEach(function (a) { if (a.t === 'move') mv = a.v; }); if (worth) near = Math.min(near, 2);
    acts.forEach(function (a) {
      if (a.ifd && !dig || a.ifgo || a.ifkill && !(f.rnd.kill > 0) || a.ifdoor) return; if (a.need && !E.can(G, a.need.e)) return;
      var w = 0;
      switch (a.t) {
        case 'atk': { var reachD = (a.r || a.reach || a.within || 1) + (f.cond.imm ? 0 : mv), can = near <= reachD + 2; w = (Math.max(a.v, a.charge ? 3 : 0) + 1) * (a.tg || 1) * (a.all || a.aoe ? 1.6 : 1) * (can ? 1 : 0.15) + (can ? condValue(a.cond) + (a.ring || 0) + (a.push || a.pull ? 0.3 : 0) : 0) + (a.fetch && f.clap && !f.clap.in ? 2.5 : 0) + (a.when && a.when.c === 'clap' && f.clap && f.clap.on ? 2 : 0) + (a.r && f.clap && f.clap.in && can ? 2 : 0); break; }
        case 'aff': {
          if (a.friend) { w = condValue(a.cond) + (a.shd || 0) + (a.full ? 6 : 0) - a.v * 1.5; if ((a.cond || []).indexOf('poi') >= 0) w = a.other ? w : -0.5; break; }
          if (a.same || a.at) { w = (condValue(a.cond) + a.v) * 0.8; break; } var rr = (a.r || 1) + mv, ok = near <= rr; w = ok ? (a.v * 1.1 + condValue(a.cond) + (a.push || a.pull ? 0.4 : 0)) * (a.all ? 1.5 : a.tg || 1) : 0.2; if (a.both) w *= 0.4; break;
        }
        case 'call': w = f.clap && !f.clap.in ? 2.5 : 0; break;
        case 'give': case 'force': { var cf = f.pos && !a.same && !a.onlast ? E.cmdFigs(G, f, a).length : 0; w = cf ? a.v + 1.2 + condValue(a.cond) - (a.pay || 0) : near <= (a.r || 1) + 3 ? 0.8 : 0.1; if (a.all) w *= 1.3; break; }
        case 'gmove': w = 0.8; break; case 'fmove': w = near <= (a.r || 1) ? 1.6 : 0.1; break;
        case 'dig': w = dig ? 0.6 : 0; break;
        case 'mktrap': w = near <= (a.r || 1) + 2 ? 1.5 : 0.3; break; case 'mtrap': w = 0.3; break; case 'token': w = near <= 4 ? 4 : 2; break; case 'mbless': w = -1.5; break;
        case 'rnd': w = { dis: near <= 3 ? 1.6 : 0.3, atk: 1.2, matk: 1.2, dbl: 3, xshd: near <= 2 ? 3 : 0.5, imm: 1.2, bait: -2 }[a.k] || 0; break;
        case 'turn': w = a.k === 'grant' ? 1.5 : 1; break;
        case 'move': w = a.v * (walk ? 2 : near > 1 ? 0.8 : 0.25) + (a.jump ? 0.5 : 0) + (a.by ? 1.5 : 0); break;
        case 'heal': w = Math.min(a.v, a.r ? Math.max(hurt, 2) : hurt) * (a.all ? 1.5 : 1.1) + condValue(a.cond) * 0.3; break;
        case 'shield': w = a.v * (near <= 4 ? 1.4 + (f.pers.some(function (p) { return p.k === 'spk'; }) ? 1 : 0) : 0.3); break;
        case 'retal': w = a.v * (near <= 3 ? 1.2 : 0.2); break;
        case 'pers': w = lasting(G, f, a, near) * (walk ? 0.2 : 1); break;
        case 'summon': w = walk ? 1 : 5; break; case 'blessall': w = 2; break; case 'loot': w = 0.5; break; case 'xp': w = a.v * 0.25; break;
        case 'lost': w = walk ? -12 : -(f.hand.length + f.disc.length > 6 ? 2.5 : 4); break;
        case 'infuse': w = 0.4; break; case 'selfc': w = a.c === 'crs' ? -1 : 1.5; break; case 'recover': w = f.disc.length ? 2 : 0; break;
      }
      if (a.use && E.can(G, a.use.e)) w += 1.2; if (a.use2 && E.can(G, a.use2.e)) w += 1.2; v += w;
    });
    return v;
  }
  function pairValue(G, f, a, b) {
    var A = D.CARD[a], B = D.CARD[b];
    var v1 = Math.max(halfValue(G, f, A.top, 1), 2.5) + Math.max(halfValue(G, f, B.bot, 0), 1.6);
    var v2 = Math.max(halfValue(G, f, B.top, 1), 2.5) + Math.max(halfValue(G, f, A.bot, 0), 1.6);
    var near = nearestFoeDist(G, f), ini = Math.min(A.i, B.i);
    return Math.max(v1, v2) + (near <= 3 ? (50 - ini) * 0.01 : 0);
  }
  // a thing next to the hero worth using now, or null
  function useNow(G, f) {
    var gl = W.pub.aim(G), fs = foes(G, f).filter(function (o) { return o.kind !== 'obj'; }), best = null, bv = 0;
    W.uses(G, f).forEach(function (k) {
      var o = G.hex[k].ob, v = 0, d = E.nb(f.pos).indexOf(k), nr = function (n) { return fs.filter(function (m) { return E.dist(m.pos, k) <= n; }).length; };
      if (o.t === 'candle') { v = gl.t === 'light' ? 9 : 3; if (gl.t === 'light') { var dark = Object.keys(G.hex).filter(function (x) { var c = G.hex[x].ob; return c && c.t === 'candle' && !(c.lit > 0); }).length; v = dark ? 9 : 0; } }
      else if (o.t === 'cage') v = 8;
      else if (o.id === 'sluice') v = fs.length > 1 ? 0 : 9;
      else if (o.t === 'lever') { var sh = Object.keys(G.hex).some(function (x) { var c = G.hex[x].ob; return c && c.t === 'gate' && c.id === o.link && !c.open; }); v = (o.link && sh ? 6 : 0) + (o.water && G.water > 0 ? 4 : 0); }
      else if (o.t === 'barrel') { var p = W.rollPath(G, f.pos, k), t = p.hit && E.fig(G, p.hit); v = t && t.team === 'm' ? 5 : 0; }
      else if (o.t === 'shelf') { var b = E.figAt(G, E.nb(k)[d]); v = b && b.team === 'm' ? 5 : 0; }
      else if (o.t === 'bell') v = nr(2) >= 2 ? 5 : 0;
      else if (o.t === 'altar') { var h = E.liveHeroes(G).filter(function (x) { return x.pos && E.dist(x.pos, k) <= 3; }).reduce(function (a, x) { return a + Math.min(3, x.max - x.hp); }, 0); v = h >= 4 ? h : 0; }
      if (v > bv) { bv = v; best = { t: 'use', k: k }; }
    });
    return best;
  }
  function choose(G, lvl) {
    var mv = E.validMoves(G); if (!mv.length) return null;
    var A = G.ask, f = A.id ? E.fig(G, A.id) : null;
    var im = mv.filter(function (m) { return m.t === 'item'; });
    for (var ii = 0; ii < im.length; ii++) {
      var it = D.ITEM_BY[f.items[im[ii].i].id], near = nearestFoeDist(G, f);
      if (it.k === 'run') {
        if (/^h/.test(it.v) && !/r5/.test(it.v) && f.hp * 2 <= f.max || /^h.*r5/.test(it.v) && E.liveHeroes(G).some(function (x) { return x.hp * 2 <= x.max; })) return im[ii];
        if (it.v === 'rec:1' && f.hand.length <= 3 && f.disc.length >= 2) return im[ii];
        if (A.h === 'first' && near <= 3 && /^s1|^d0 bls|^self:str/.test(it.v)) return im[ii];
        if (/^give/.test(it.v) && E.cmdFigs(G, f, E.parse(it.v)[0]).length) return im[ii];
      }
      if (/^(adv|atk|cnd|pll|swp|evo)$/.test(it.k) && (A.h === 'target' || A.h === 'aoe') && A.ids !== undefined && A.ids.length) return im[ii];
      if (it.k === 'hst') return im[ii];
      if (/^(mov|jmp|hop)$/.test(it.k) && A.h === 'move' && near > 1 && near < 99 && !(it.k === 'jmp' && A.jump)) return im[ii];
    }
    var fin = mv.filter(function (m) { return m.t === 'finish'; })[0]; if (fin && A.h !== 'target') return fin;
    switch (A.h) {
      case 'sel': {
        // one hero at a time
        var hid = mv[0].id, h = E.fig(G, hid), mine = mv.filter(function (m) { return m.id === hid; });
        var lr = mine.filter(function (m) { return m.t === 'lrest'; })[0];
        if (calm(G)) { var must = mine.filter(function (m) { return m.t === 'srest'; })[0]; if (h.hand.length < 2 && (lr || must)) return must && (!lr || h.hp * 2 >= h.max) ? must : lr; lr = null; }   // cards are the clock: on an empty floor only an empty hand rests
        if (lr && (h.hand.length < 2 || (h.hand.length <= 3 && h.disc.length >= 3 && h.hp * 2 < h.max) || (h.hand.length <= 2 && h.disc.length >= 4))) return lr;
        var sr = mine.filter(function (m) { return m.t === 'srest'; })[0]; if (sr && !calm(G) && h.hand.length <= 2 && h.hand.length + h.disc.length >= 3) return sr;
        var best = null, bv = -1e9;
        mine.forEach(function (m) { if (m.t !== 'sel') return; var v = pairValue(G, h, m.cards[0], m.cards[1]); if (v > bv) { bv = v; best = m; } });
        return best || mine[0];
      }
      case 'first': case 'second': {
        var un = useNow(G, f); if (un) return un;
        var best2 = null, bv2 = -1e9;
        mv.forEach(function (m) {
          if (m.t !== 'half') return;
          var c = D.CARD[m.c], text = m.basic ? (m.h === 'top' ? 'a2' : 'm2') : (m.h === 'top' ? c.top : c.bot);
          var v = halfValue(G, f, text, m.h === 'top');
          if (A.h === 'first') { var other = f.sel.filter(function (x) { return x !== m.c; })[0], oc = D.CARD[other]; v += Math.max(halfValue(G, f, m.h === 'top' ? oc.bot : oc.top, m.h !== 'top'), 1.6); }
          if (m.basic) v -= 0.3;
          // prefer moving before attacking when nothing is in reach
          if (A.h === 'first' && /^m|^j/.test(text) && nearestFoeDist(G, f) > 1) v += 0.6;
          // an attack that leads the half is wasted if nobody can be hit from here: move first instead
          var lead = E.parse(text)[0]; if (lead && lead.t === 'atk' && !lead.aoe && !lead.all && !E.attackTargets(G, f, lead).length) v -= A.h === 'first' ? 6 : 2;
          if (v > bv2) { bv2 = v; best2 = m; }
        });
        return best2;
      }
      case 'move': {
        var act = G.act.q.slice(G.act.i + 1), atk = act.filter(function (a) { return a.t === 'atk'; })[0];
        var range = atk ? (atk.r || 1) : 1, fs = foes(G, f), gl = goalHexes(G);
        var bestK = null, bs = -1e9, FF = field(G, spots(fs)), GF = field(G, gl);
        A.hexes.forEach(function (k) {
          var s = 0, d = FF[k] != null ? FF[k] : 99;
          if (atk && fs.some(function (o) { return E.dist(k, W.at(G, k, o), G) <= range && E.los(G, k, W.at(G, k, o)); })) s += 100 - (range > 1 && d === 1 ? 30 : 0);
          var sc = { goal: W.pub.aim(G) }, wk = /light|free/.test(sc.goal.t) || /look|pull/.test(sc.goal.t) && fs.length < 3;
          if (wk) { var g2 = GF[k] != null ? GF[k] : 99; if (g2 < 99) s -= g2 * 6; if (g2 <= 1) s += 60; }
          if (sc.goal.t === 'escape' || sc.goal.t === 'reach') { var gd = GF[k] != null ? GF[k] : 99; if (gd < 99) s -= gd * 6; if (G.hex[k].ex) s += 60; }
          if (sc.goal.t === 'loot' && G.hex[k].tr || sc.goal.t === 'look' && G.hex[k].lot) s += 80;
          if (sc.goal.t === 'escort' && G.hex[k].ex) s -= 40;   // keep the exits free for the ally
          if (sc.goal.t === 'survive' && fs.length && d < 99) s += Math.min(d, 5) * 5 - (atk && d <= range ? 0 : 0); else if (fs.length && d < 99) s -= d * 3; else { var gdd = GF[k] != null ? GF[k] : 99; s -= gdd * 4; }
          if (!fs.length && G.hex[k].t === 'door' && !G.hex[k].open && behind(G, f, k)) s -= 6;   // stand before the door until the last friend is close
          if (G.hex[k].coin) s += 2; if (f.clap && f.clap.at === k) s += 12;
          var hx = G.hex[k]; if (hx.web) s -= 9; if (G.devil && G.devil.k === k) s -= 12; if (W.wet(G, hx)) s -= 4; if (hx.cur != null) s -= 3; if (sc.goal.t !== 'light' && D.SCEN[G.sc].reg === 'wax' && W.lit(G, k)) s += 4; if (hx.ob && hx.ob.t === 'note' && !hx.ob.read) s += 1;
          if (G.hex[k].t === 'trap') s -= 25; if (G.hex[k].t === 'haz') s -= 8;
          if (f.hp <= 3 && fs.length && d <= 1) s -= 10;
          if (s > bs) { bs = s; bestK = k; }
        });
        // stay put if moving makes things worse and nothing to chase
        return bestK ? { t: 'hex', k: bestK } : { t: 'skip' };
      }
      case 'target': {
        var a = A.a, bestT = null, bt = -1e9, wise = foes(G, f);
        if (!A.ids.length) { var go = mv.filter(function (m) { if (m.t !== 'more') return false; var p = f.pos; f.pos = m.k; var n = E.attackTargets(G, f, a).length; f.pos = p; return n && !/trap|haz/.test(G.hex[m.k].t); })[0]; return go || { t: 'skip' }; }
        A.ids.forEach(function (id) { var o = E.fig(G, id), dmg = a.v - E.shieldOf(G, o) + (o.cond.poi ? 1 : 0); var s = (dmg >= o.hp ? 50 : 0) - o.hp + (o.kind === 'boss' ? 5 : 0) + (o.prey ? 9 : 0) + (o.kind === 'obj' ? 8 : 0) + (o.elite ? 2 : 0) + ((a.when && a.when.c === 'clap' || a.fetch) && f.clap && f.clap.on === id ? 6 : 0) - (o.rnd.thorn || 0) * 3; if (wise.indexOf(o) < 0) s -= 200; if (s > bt) { bt = s; bestT = id; } });
        if (bt < -100 && D.SCEN[G.sc].drink && mv.some(function (m) { return m.t === 'skip'; })) return { t: 'skip' };
        // throw the Clapper at a foe that survives the plain hit: it then rides on that foe for the follow-up cards
        if (mv.some(function (m) { return m.t === 'clap'; })) { var to = E.fig(G, bestT); if (to.kind !== 'obj' && to.hp > a.v - E.shieldOf(G, to)) return { t: 'clap' }; }
        return { t: 'tgt', id: bestT };
      }
      case 'cmd': case 'cmdtgt': {   // who acts, or who gets it: friends who need it, foes that fall or hit hardest
        var ca = A.a, give = A.h === 'cmd' && (ca.t === 'give' || ca.t === 'gmove') || ca.friend, bc = A.ids[0], bcs = -1e9, bad = (ca.cond || []).indexOf('poi') >= 0;
        A.ids.forEach(function (id) {
          var o = E.fig(G, id), s;
          if (give) s = (o.kind === 'hero' ? 3 : 1) + (ca.full ? (o.max - o.hp) * 2 : 0) - (ca.pay && o.hp <= ca.pay ? 50 : 0) + (bad ? o.hp : 0) + (nearestFoeDist(G, o) <= 3 ? 2 : 0); else s = (o.hp <= (ca.v || 0) - E.shieldOf(G, o) ? 20 : 0) - o.hp - E.shieldOf(G, o) * 2;
          if (!give && !ca.v && ca.t === 'aff') s = o.hp + (o.elite ? 3 : 0) + (o.kind === 'boss' ? 4 : 0) - (o.cond[(ca.cond || [])[0]] ? 20 : 0);
          if (A.h === 'cmd' && (ca.t === 'give' || ca.t === 'force')) E.cmdTargets(G, o, ca).forEach(function (x) { s += x.hp <= ca.v ? 4 : 1; });
          if (s > bcs) { bcs = s; bc = id; }
        });
        if (ca.friend && (ca.cond || []).join() === 'poi' && E.fig(G, bc).hp <= 3) return { t: 'skip' }; if (ca.pay && E.fig(G, bc).hp <= ca.pay) return { t: 'skip' };
        return { t: 'tgt', id: bc };
      }
      case 'cmdhex': {
        var ch = A.a, hb = null, hs = -1e9;
        if (ch.t === 'gmove') { var gm = E.fig(G, ch.who), F1 = field(G, foes(G, gm).map(function (o) { return o.pos; })); A.hexes.forEach(function (k) { var s = -(F1[k] == null ? 50 : F1[k]) - (/trap|haz/.test(G.hex[k].t) ? 30 : 0); if (s > hs) { hs = s; hb = k; } }); return (F1[gm.pos] || 99) <= -hs ? { t: 'skip' } : { t: 'hex', k: hb }; }
        if (ch.t === 'fmove') {   // into a trap, else next to another foe (so a forced hit can follow), else away from us
          var wm = E.fig(G, ch.who); A.hexes.forEach(function (k) { var h = G.hex[k], s = h.t === 'trap' ? 20 : h.t === 'haz' ? 8 : 0; if (G.figs.some(function (o) { return o !== wm && o.team === 'm' && o.pos && E.dist(o.pos, k) === 1; })) s += 3; E.liveHeroes(G).forEach(function (o) { s += Math.min(4, E.dist(o.pos, k)) * 0.5; }); if (s > hs) { hs = s; hb = k; } });
          return { t: 'hex', k: hb };
        }
        A.hexes.forEach(function (k) { var s = 0; G.figs.forEach(function (o) { if (!o.pos || o.kind === 'obj' || o === f) return; var d = E.dist(o.pos, k); s += (o.team === 'm' ? 1 : -1.5) * (d === 0 ? 3 : d === 1 ? 2 : d === 2 ? 0.7 : 0); }); if (s > hs) { hs = s; hb = k; } });
        return hs > 0 || ch.t === 'token' ? { t: 'hex', k: hb } : { t: 'skip' };
      }
      case 'infel': { var used = {}; f.hand.concat(f.disc).forEach(function (c) { var C = D.CARD[c]; (C.top + ' ' + C.bot).replace(/[CN]:(\w+)/g, function (m, e) { used[e] = (used[e] || 0) + 1; }); }); return mv.slice().sort(function (x, y) { var w = function (m) { return (used[m.e] || 0) * (A.evo ? -1 : 1) - (G.el[m.e] ? 1 : 0); }; return w(y) - w(x); })[0]; }
      case 'haste': return mv.slice().sort(function (x, y) { return halfValue(G, f, D.CARD[y.c].bot, 0) - halfValue(G, f, D.CARD[x.c].bot, 0); })[0];
      case 'guard': return mv[1];
      case 'dig': { var db = A.hexes[0], ds = -1; A.hexes.forEach(function (k) { var n = foes(G, f).filter(function (o) { return E.dist(o.pos, k) === 1; }).length; if (n > ds) { ds = n; db = k; } }); return { t: 'hex', k: db }; }
      case 'heal': { var bh = null, br = 2; A.ids.forEach(function (id) { var o = E.fig(G, id), r = o.hp / o.max; if (r < br) { br = r; bh = id; } }); if (bh && br >= 1 && (A.a.cond || []).indexOf('poi') >= 0) return { t: 'skip' }; return { t: 'tgt', id: bh }; }
      case 'summon': { var bk = null, bd = 99; A.hexes.forEach(function (k) { var d = nearestFoeDist(G, f, k); if (d < bd) { bd = d; bk = k; } }); return { t: 'hex', k: bk || A.hexes[0] }; }
      case 'recover': return mv[0];
      case 'lrest': { var low = null, lv = 1e9; f.disc.forEach(function (c) { var C = D.CARD[c], v = halfValue(G, f, C.top, 1, 1) + halfValue(G, f, C.bot, 0, 1); if (v < lv) { lv = v; low = c; } }); return { t: 'lose', c: low }; }
      case 'srest': return (A.must || f.hand.length <= 2) ? { t: 'srest' } : { t: 'nosrest' };
      case 'srest2': return { t: 'srest' };
      case 'push': { var pk = A.hexes.filter(function (k) { return G.hex[k].t === 'pit' && E.fig(G, A.t).team === 'm'; })[0] || A.hexes.filter(function (k) { return G.hex[k].t === 'trap' || G.hex[k].t === 'haz'; })[0]; return { t: 'hex', k: pk || A.hexes[0] }; }
      case 'stunned': return { t: 'ok' };
      case 'end': return { t: 'endturn' };
      case 'place': case 'mtie': return mv[0];
      case 'block': {
        var arm = mv.filter(function (m) { return m.t === 'item' && D.ITEM_BY[f.items[m.i].id].use === 'spent'; })[0];
        if (arm && A.n >= 2) return arm;   // spent armour comes back on a long rest: use it on a real hit
        var left = f.hand.length + f.disc.length;
        if (left <= 2 || (A.n < f.hp && !(A.n >= 5 && left >= 8))) return { t: 'take' };
        var b2s = mv.filter(function (m) { return m.t === 'block2'; }), val = function (c) { var C = D.CARD[c]; return halfValue(G, f, C.top, 1, 1) + halfValue(G, f, C.bot, 0, 1); };
        var cheap2 = b2s.sort(function (x, y) { return val(x.cs[0]) + val(x.cs[1]) - val(y.cs[0]) - val(y.cs[1]); })[0];
        if (cheap2 && f.hand.length >= 3) return cheap2;
        var okc = mv.filter(function (m) { return m.t === 'block'; }).map(function (m) { return m.c; });
        var cheap = null, cv = 1e9; okc.forEach(function (c) { var C = D.CARD[c], v = halfValue(G, f, C.top, 1, 1) + halfValue(G, f, C.bot, 0, 1); if (v < cv) { cv = v; cheap = c; } });
        return (okc.length >= 2 && cheap) ? { t: 'block', c: cheap } : (cheap2 || { t: 'take' });
      }
    }
    return mv[0];
  }
  // the Hint button: the planner's answer (plan.js), thought about for less than a second. id = the hero who picks cards
  function plan(G, id) {
    var m = g.WDPLAN && g.WDPLAN.choose(G, { ms: 700, id: id }) || choose(G), walk = function (c) { return E.parse(D.CARD[c].bot).reduce(function (n, a) { return n + (a.t === 'move' ? a.v : 0); }, 0); };
    return m && m.t === 'sel' && calm(G) ? Object.assign({}, m, { cards: m.cards.slice().sort(function (a, b) { return walk(b) - walk(a); }) }) : m;   // on an empty floor the card that walks is named first
  }
  g.WDAI = { choose: choose, plan: plan, halfValue: halfValue, pairValue: pairValue, foes: foes, field: field, spots: spots, goalHexes: goalHexes, calm: calm, toward: toward, behind: behind };
})(typeof window !== 'undefined' ? window : globalThis);
