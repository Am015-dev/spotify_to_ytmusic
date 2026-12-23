/* Perch & Plume computer players. Main action: try each candidate on a copy of the game (the copy's deck and dice are re-shuffled,
   so the computer never peeks at hidden cards), finish the turn with the quick sub-choices below, then score the result with value().
   value() = points now + food and cards worth more early + brown engine value over the turns left + the current round goal + bonus cards.
   Levels: easy (noisy, short-sighted: hardly values engines or row strength), normal, hard (goal and bonus aware, plans payments). */
(function (root) {
  'use strict';
  var PP = root.PP || require('./engine.js');
  var B = PP.B, FOODS = PP.FOODS, PURSE = PP.PURSE, XK = (root.PPX || require('./engine-x.js')).K;
  var PWV = { gainF: .75, gainS: .9, cacheS: 1, cacheF: .8, tuckDraw: .95, tuckEgg: 1.1, tuckFood: 1, laySelf: .9, draw1: .6, hunt: .5, huntDie: .45, allFood: .6, allDraw: .4, trade: .5, roam: .15, echo: .8, share: .45, fewest: .45, swap: .3, eggFood: .3, payTuck: .9, sift: .6, layAll: 1.5, layAny: 1 };
  function pwv(k) { return PWV[k] || (XK[k] ? XK[k].v : .5); }   // worth of one use of a power
  function acc0(s) { return s === '*' ? PURSE : s.split('|').concat(['nectar']); }   // nectar pays for anything
  var AIW = { eng: .6, row: .25, kk: 2.5 }, EASY_RND = .23;   // hard's tuned weights (tuned by ai-gate duels)
  function turnsLeft(G, seat) { var t = G.pl[seat].cubes; for (var r = G.round + 1; r < G.rounds; r++) t += G.cubes[r]; return t; }
  function need(G, seat) {   // how much each food is wanted by the birds in hand (missing food weighs more)
    var p = G.pl[seat], w = { grub: .2, seed: .2, fish: .2, berry: .2, rodent: .2, nectar: p.cubes > 1 ? 1 : .3 };
    p.hand.forEach(function (id) { var b = B[id]; b.c.forEach(function (s) { var acc = s === '*' ? FOODS : s.split('|'); acc.forEach(function (f) { if (f in w) w[f] += (b.p + 2) / (acc.length * 4) * (p.food[f] > 0 ? .5 : 1); }); }); });
    return w;
  }
  function cardVal(G, seat, id, T) {   // a bird in hand: its points if we can afford it soon, less if not
    var p = G.pl[seat], b = B[id], miss = 0, f = PP.clone(p.food);
    b.c.forEach(function (s) { var got = acc0(s).find(function (x) { return f[x] > 0; }); if (got) f[got]--; else miss++; });
    var room = [0, 1, 2].some(function (h) { return b.h.indexOf('FGW'[h]) >= 0 && p.board[h].length < 5; });
    if (!room) return 0;
    var pw = PP.power(id), eng = pw.col === 'brown' ? pwv(pw.k) * Math.min(6, T / 4) : pw.col === 'pink' ? .4 * Math.min(5, T / 3) : pw.col === 'white' ? (XK[pw.k] ? XK[pw.k].v : 1.2) : pw.col ? pwv(pw.k) * (pw.col === 'teal' ? G.rounds - G.round : 1) * .7 : 0;
    var v = (b.p + eng) * (miss === 0 ? .55 : miss === 1 ? .35 : .2);
    return Math.min(v, T <= 2 ? .3 : 9);
  }
  function value(G, seat, lvl, known) {
    var p = G.pl[seat], s = PP.scoreOf(G, seat), T = turnsLeft(G, seat), v = s.total, wR = Math.min(1, T / 7);
    if (G.phase === 'over') return v;
    var nd = need(G, seat);
    // food and cards only count as far as the turns left can use them (hoarding scores nothing)
    var fv = []; PURSE.forEach(function (f) { for (var k = 0; k < (p.food[f] || 0); k++) fv.push(.4 + Math.min(.6, nd[f] * .25) / (k + 1)); });
    fv.sort(function (a, b) { return b - a; }).forEach(function (x, k) { v += x * wR * (k < 6 ? 1 : .2); });
    var hv = p.hand.map(function (id) { return known && known.indexOf(id) < 0 ? .9 : cardVal(G, seat, id, T) + .2; }).sort(function (a, b) { return b - a; });
    var kk = Math.max(1, Math.floor(T / (lvl === 'hard' ? AIW.kk : 3.5)));
    hv.forEach(function (x, k) { v += x * wR * (k < kk ? 1 : .12); });
    // brown engine: each row is used about a third of the remaining turns
    PP.birds(p).forEach(function (x) { var pw = PP.power(x.s.id); if (pw.col === 'brown') { var pv = pwv(pw.k); if (pw.k === 'laySelf' && x.s.eggs >= x.b.e) pv = .1; if (pw.k === 'echo' && p.board[x.h].length < 2) pv = .2; v += pv * T * (lvl === 'hard' ? AIW.eng : lvl === 'easy' ? .1 : .3); } if (pw.col === 'pink') v += .35 * Math.min(T, 8); if (pw.col === 'teal') v += pwv(pw.k) * (G.rounds - G.round) * .6; if (pw.col === 'yellow') v += pwv(pw.k) * .8; });
    // row strength: a longer row gives a bigger action
    [0, 1, 2].forEach(function (h) { var y = PP.rowYield(p, h, G); v += (y.n - (h === 1 && !PP.mat2(G) ? 2 : 1)) * T * (lvl === 'hard' ? AIW.row : lvl === 'easy' ? .04 : .12); });
    // round goal (current round, weighted by how close the scoring is)
    if (G.goals[G.round] && lvl === 'hard') { var res = PP.placeGoal(G, G.round); v += (res.pts[seat] || 0) * (lvl === 'hard' ? .9 : .6) * (p.cubes <= 2 ? 1 : .7); }
    // egg room matters while there is time to fill it
    v += Math.min(PP.eggSpace(p), 6) * .08 * wR;
    return v;
  }
  // the hummingbirds: what a step up is worth (points, one more action on a marked step, the round's goal, my bonus cards), what a gift is worth now
  function stepVal(G, seat, g, T) {
    var p = G.pl[seat], i = PP.GROUPS.indexOf(g), n = p.trk.pos[i], v; if (n >= 8) return Math.max.apply(null, PP.GROUPS.map(function (x, k) { return p.trk.pos[k] < 8 ? stepVal(G, seat, x, T) : 0; }));
    v = PP.TRKPTS[n + 1] - PP.TRKPTS[n] + (PP.TRKS[p.trk.side][i].indexOf(n + 1) >= 0 ? 1.7 : 0) + (PP.TRKS[p.trk.side][i].indexOf(n + 2) >= 0 ? .4 : 0); var gl = G.goals[G.round] && PP.GOL[G.goals[G.round]].test; if (gl && gl.t === 'trk' && gl.g === g) v += .8;
    p.bonus.forEach(function (b) { var t = PP.BON[b].test; if (t.t === 'trkOne' && t.g === g) v += .8; if (t.t === 'trkHigh' && n + 1 === 5) v += 1.5; if (t.t === 'trkSpread' && n === Math.min.apply(null, p.trk.pos)) v += .8; }); return v;
  }
  function humVal(G, seat, m, T) {
    if (m.t === 'skip') return .2; var p = G.pl[seat];
    if (m.a === 'out') { var id = p.hm[m.h], l = G.hb.gar[m.g], u = l[l.length - 1]; return Math.max(stepVal(G, seat, B[id].g, T), u ? stepVal(G, seat, B[u].g, T) : 0); }
    if (m.g < 0) return .9; var b = B[G.hb.gar[m.g].slice(-1)[0]], w = b.ben === 'row' ? ['die', 'egg', 'card'][m.h] : b.ben; return { nectar: T > 1 ? 1 : .1, card: T > 2 ? .9 : .2, die: T > 1 ? .9 : .1, egg: PP.eggSpace(p) ? 1.1 : 0, advance: Math.max.apply(null, PP.GROUPS.map(function (g) { return stepVal(G, seat, g, T); })) }[w] + stepVal(G, seat, b.g, T) * .15;
  }
  // the pair map: a token kept back is worth new dice or new birds only when nothing on the table helps
  function spare(G, seat) {
    if (!G.pair || !G.q || (G.q.h !== 'die' && G.q.h !== 'draw')) return null; var m = PP.validMoves(G, seat).filter(function (x) { return x.t === 'spare'; })[0]; if (!m) return null;
    var n = need(G, seat), T = turnsLeft(G, seat); return (m.w === 0 ? !G.feeder.some(function (d) { return PP.dieFoods(d).some(function (f) { return n[f] > .7; }); }) : !G.tray.some(function (id) { return id && cardVal(G, seat, id, T) > 1.2; })) ? m : null;
  }
  function markVal(G, seat, i, T) {
    if (i < 0) return .4; var s = PP.PMAP[i], was = PP.mapGroup(G, seat).length, gl = PP.GOL[G.goals[G.round]], k = gl ? gl.test.k : 'none', c0 = PP.mapCount(G, seat, k), v; G.pair.m[i] = seat; v = PP.mapGroup(G, seat).length - was + (gl ? (PP.mapCount(G, seat, k) - c0) * (k === 'fewBonus' ? -.7 : .6) : 0); G.pair.m[i] = null;
    return v + PP.mapNear(i).filter(function (j) { return G.pair.m[j] == null; }).length * .05 + (s[2] === 'card' ? .8 : s[2] === 'die' ? .8 : s[2] === 'egg' ? PP.eggSpace(G.pl[seat]) ? 1 : 0 : 0);
  }
  // ---------------- quick sub-choices (used for real decisions and inside the look-ahead)
  function sub(G, seat, lvl) {
    var q = G.q, p = G.pl[seat], mv = PP.validMoves(G, seat).filter(function (m) { return m.t !== 'done' && m.t !== 'useall' && m.t !== 'spare'; }), T = turnsLeft(G, seat);
    if (!mv.length) return G.q && /^(die|egg|draw)$/.test(G.q.h) ? { t: 'done' } : null;
    if (lvl === 'easy' && q.h !== 'setup' && q.h !== 'automa' && !/^(mark|hum|step)$/.test(q.h) && !(q.d && q.d.good) && Math.random() < EASY_RND) { var mr = mv.filter(function (m) { return m.t !== 'reroll'; }); if (mr.length) return mr[Math.floor(Math.random() * mr.length)]; }   // easy: a casual player, a quarter of its small choices are a shrug
    switch (q.h) {
      case 'setup': return setup(G, seat);
      case 'automa': return { t: 'auto' };
      case 'die': {
        var nd = need(G, seat);
        if (mv.some(function (m) { return m.t === 'reroll'; }) && G.feeder.length <= 2 && Math.max.apply(null, PP.dieFoods(G.feeder[0]).map(function (f) { return nd[f]; })) < .5) return { t: 'reroll' };
        return best(mv.filter(function (m) { return m.t === 'die'; }), function (m) { return nd[m.f] + Math.random() * .05; });
      }
      case 'egg': {
        var gid = G.goals[G.round], gt = gid && PP.GOL[gid].test;
        return best(mv, function (m) {
          var s = p.board[m.h][m.c], b = B[s.id], v = (b.e - s.eggs) * .05;
          if (gt && ((gt.t === 'eggsIn' && gt.h === m.h) || (gt.t === 'nestEgg' && PP.nestIs(b, gt.n) && s.eggs === 0) || (gt.t === 'eggsNest' && PP.nestIs(b, gt.n)) || (gt.t === 'sets'))) v += 1;
          p.bonus.forEach(function (bid) { var t = PP.BON[bid].test; if (t.t === 'eggs' && s.eggs + 1 >= t.ge) v += .8; });
          if (PP.power(s.id).k === 'laySelf') v -= .2;
          return v + Math.random() * .05;
        });
      }
      case 'draw': {
        var tv = mv.filter(function (m) { return m.t === 'tray'; }).map(function (m) { return { m: m, v: cardVal(G, seat, G.tray[m.i], T) }; }).sort(function (a, b) { return b.v - a.v; });
        if (tv.length && (tv[0].v > 1.3 || !mv.some(function (m) { return m.t === 'deck'; }))) return tv[0].m;
        return mv.find(function (m) { return m.t === 'deck'; }) || mv[0];
      }
      case 'bonus': {
        var yes = mv.filter(function (m) { return m.yes; });
        if (!yes.length) return { t: 'bonus', yes: false };
        if (yes.some(function (m) { return m.f === 'nectar'; }) && (p.cubes <= 1 || (T > 3 && p.hand.length < 3 && q.d.act === 2))) return yes.filter(function (m) { return m.f === 'nectar'; })[0];   // nectar spoils at the end of the round, and spent nectar scores
        if (q.d.also) yes = yes.filter(function (m) { return m.f; }).length ? yes.filter(function (m) { return m.f; }) : yes;
        if (q.d.kind === 'card') { if (p.hand.length < 4 && T > 3) return { t: 'bonus', yes: false }; return best(yes, function (m) { return -cardVal(G, seat, p.hand[m.i], T); }); }
        if (q.d.kind === 'food') { if (yes[0].i != null) return p.hand.length > 5 || T <= 3 ? best(yes, function (m) { return -cardVal(G, seat, p.hand[m.i], T); }) : { t: 'bonus', yes: false }; if (PP.foodN(p) < 5 && T > 3) return { t: 'bonus', yes: false }; var nd2 = need(G, seat); return best(yes, function (m) { return -nd2[m.f]; }); }
        if (q.d.kind === 'egg') { if (p.hand.length > 2 || T < 4 || PP.eggsOn(p) < 3) return { t: 'bonus', yes: false }; return best(yes.filter(function (m) { return m.h != null; }), function (m) { return p.board[m.h][m.c].eggs; }) || { t: 'bonus', yes: false }; }
        return { t: 'bonus', yes: false };
      }
      case 'pwTuck': {
        if (!p.hand.length) return { t: 'skip' };
        var w = best(mv.filter(function (m) { return m.t === 'tuck'; }), function (m) { return -cardVal(G, seat, p.hand[m.i], T); });
        return cardVal(G, seat, p.hand[w.i], T) < 1.6 || p.hand.length > 5 ? w : { t: 'skip' };
      }
      case 'pwMay': {
        if (q.d.good) return { t: 'use' };
        var foes = G.pl.some(function (x, i) { return i !== seat && !x.auto; });
        if (q.d.k === 'payTuck') return { t: p.food[PP.power(q.d.as || q.d.id).x[0]] > 1 || T < 5 || need(G, seat)[PP.power(q.d.as || q.d.id).x[0]] < .7 ? 'use' : 'skip' };
        if (q.d.k === 'fewest' && foes) { var hh = 'FGW'.indexOf(PP.power(q.d.as || q.d.id).x[0]), mn = Math.min.apply(null, G.pl.map(function (x) { return x.auto ? 9 : x.board[hh].length; })); return { t: p.board[hh].length === mn ? 'use' : 'skip' }; }
        return { t: 'use' };
      }
      case 'pwGive': {
        var ng = need(G, seat), gv = best(mv.filter(function (m) { return m.t === 'give' && m.f !== 'nectar'; }), function (m) { return (p.food[m.f] > 1 ? .4 : 0) - ng[m.f]; }), top = Math.max.apply(null, FOODS.map(function (f) { return p.food[f] ? 0 : ng[f]; }));
        return gv && top > ng[gv.f] + .1 ? gv : { t: 'skip' };
      }
      case 'pwGain': { var nn = need(G, seat); return best(mv, function (m) { return nn[m.f]; }); }
      case 'pwStore': return { t: T > 4 && !p.food[q.d.f] && need(G, seat)[q.d.f] > .6 ? 'keepf' : 'store' };
      case 'pwStart': return mv.find(function (m) { return m.s === seat; }) || { t: 'skip' };
      case 'pwPick': return best(mv, function (m) { return cardVal(G, seat, q.d.opts[m.i], T) + B[q.d.opts[m.i]].p * .01; });
      case 'pwMove': return best(mv.filter(function (m) { return m.t === 'move'; }).concat([{ t: 'skip' }]), function (m) { return m.t === 'skip' ? p.board[q.d.h].length - .5 : p.board[m.h].length; });
      case 'pwCopy': return best(mv.filter(function (m) { return m.t === 'copy'; }), function (m) { return pwv(PP.power(q.d.opts[m.i].id).k); });
      case 'hum': return best(mv, function (m) { return humVal(G, seat, m, T) + Math.random() * .05; });
      case 'step': return best(mv, function (m) { return stepVal(G, seat, m.g, T); });
      case 'mark': return best(mv, function (m) { return markVal(G, seat, m.i, T); });
      case 'x': return best(mv, function (m) { return xScore(G, seat, q.d.opts[m.n], q.d, T) + Math.random() * .02; });
      case 'renew': { if (T < 2 || PP.foodN(p) < 5) return { t: 'skip' }; var nr = need(G, seat), few = q.d.h === 0 ? !G.feeder.some(function (d) { return PP.dieFoods(d).some(function (f) { return nr[f] > .7; }); }) : !G.tray.some(function (id) { return id && cardVal(G, seat, id, T) > 1.3; }); return few ? best(mv.filter(function (m) { return m.f; }), function (m) { return -nr[m.f]; }) : { t: 'skip' }; }
      case 'toss': return best(mv, function (m) { return -cardVal(G, seat, p.hand[m.i], T); });
      case 'pwTrade': {
        if (q.d.k === 'eggFood' ? T < 3 || (q.d.n < 2 && PP.foodN(p) > 1) || PP.foodN(p) > 4 : T < 5 || p.hand.length > 4) return { t: 'skip' };
        return best(mv.filter(function (m) { return m.t === 'trade'; }), function (m) { return p.board[m.h][m.c].eggs; }) || { t: 'skip' };
      }
      case 'play2': {
        var pl = mv.filter(function (m) { return m.t === 'play'; });
        return pl.length ? best(pl, function (m) { return B[m.id].p + cardVal(G, seat, m.id, T); }) : { t: 'skip' };
      }
      case 'bonusPick': return best(mv, function (m) { return PP.bonusScore(p, q.d.opts[m.i]).pts + Math.random() * .1; });
    }
    return mv[0];
  }
  // one answer to a question of a box power: q.want says what it is about ('get', 'give', a choice of ways). 0 = as good as saying no
  function xScore(G, seat, o, q, T) {
    var p = G.pl[seat], n = need(G, seat), w = q.want, k = q.k || '';
    if (o.no) return w === 'get' ? -1 : w === 'tray' ? .3 : 0;   // 'push', 'pushw': stopping is 0
    if (w === 'then') return { 0: .5, 1: .6, die: .9, egg: PP.eggSpace(p) ? 1 : -1, card: T > 3 ? 1.1 : .2 }[o.y] || .5;
    if (w === 'store') return o.y ? (T > 4 && PP.foodN(p) < 3 ? .3 : 1) : .6;
    if (w === 'gift') return o.y ? 1 : .4;
    if (w === 'tray') { var fits = G.tray.some(function (id) { return id && cardVal(G, seat, id, T) > 1; }); return fits ? .1 : .5 + o.y * .1; }
    if (w === 'tuckat' || w === 'next') return 1;
    if (w === 'push') return o.no ? 0 : [0, .6, -.2][q.t.v.got.length] == null ? -1 : [0, .6, -.2][q.t.v.got.length];   // one lucky throw: go on; two: keep them
    if (w === 'pushw') return q.sum < 45 ? 1 : -1;
    if (w === 'bank') return o.y ? (T > 2 && n[q.t.x[1]] > .8 ? 1 : 0) : .5;
    if (w === 'swapit') return o.y ? 1.4 - cardVal(G, seat, q.t.v.id, T) : 0;
    if (w === 'eats') return .8 + 2 * PP.countFood(B[o.id], [q.t.x[0]]) - cardVal(G, seat, o.id, T);
    if (w === 'same') return G.feeder.filter(function (d) { return d === G.feeder[o.d]; }).length;
    if (w === 'noeggs') return -1;
    if (w === 'weak' || w === 'fish3') { var wv = PP.bonusScore(p, o.b); return (w === 'weak' ? 2 : 2.4) - wv.pts - wv.n * .4 * Math.min(1, T / 6); }
    if (w === 'keep1') return cardVal(G, seat, o.id, T);
    if (w === 'drop') return cardVal(G, seat, o.id, T) < 1 ? .5 : -.5;
    if (w === 'first') return o.s === seat ? 1 : 0;
    if (w === 'down') return -(PP.TRKPTS[p.trk.pos[PP.GROUPS.indexOf(o.k)]] - PP.TRKPTS[p.trk.pos[PP.GROUPS.indexOf(o.k)] - 1]) + 1.5;
    if (w === 'reset') return o.y ? (G.feeder.some(function (d) { return PP.dieFoods(d).indexOf(q.t.x[0]) >= 0; }) ? 0 : 1) : .5;
    if (w === 'roam') return p.board[o.m].filter(function (s) { return PP.power(s.id).col === 'brown'; }).length > p.board[q.h].filter(function (s) { return PP.power(s.id).col === 'brown'; }).length - 1 ? .5 + p.board[o.m].length * .1 : -1;
    if (w === 'drop1') return .9 - cardVal(G, seat, o.id, T);
    if (w === 'leave') return B[q.id].p < 3 && T > 3 ? 1 : -1;
    if (w === 'bankit') return p.food[o.f] > 1 || T < 5 ? 1 : .7 - n[o.f];
    if (w === 'copy') return pwv(PP.power(o.id).k);
    if (w === 'eggy') return p.board[o.h][o.c].eggs;   // takes the eggs, gives twice as many points
    if (w === 'row') return p.board[o.r].filter(function (s) { return B[s.id].e > 0; }).length;
    if (w === 'mate') return -PP.scoreOf(G, o.s).total / 100;   // gifts go to the one behind
    if (w === 'foe') return PP.scoreOf(G, o.s).total / 100;
    if (w === 'take') return 1 - Math.max.apply(null, PP.dieFoods(G.feeder[o.d]).map(function (f) { return n[f]; }));
    if (o.b) { var v = PP.bonusScore(p, o.b).pts + PP.bonusScore(p, o.b).n * .4; return w === 'give' ? 1 - v : v; }
    if (o.id && o.z) return o.tk ? 1 : w === 'give' ? 3 - cardVal(G, seat, o.id, T) : cardVal(G, seat, o.id, T);
    if (o.id && o.y != null) return w === 'give' ? 1.2 - cardVal(G, seat, o.id, T) * .1 : cardVal(G, seat, o.id, T) + .1;
    if (o.id) return (/play/i.test(k) ? .6 : 1.5) - cardVal(G, seat, o.id, T) + (p.hand.length > 5 ? .5 : 0);
    if (o.f) return w === 'give' ? (/Play/.test(k) ? .9 : /Tuck|Draw|Egg|Bonus|Top/.test(k) ? 1.1 : .7) - n[o.f] * (p.food[o.f] > 1 ? .5 : 1) * (T > 3 ? 1 : .2) : n[o.f];
    if (o.h != null) return w === 'give' ? (/play/i.test(k) ? .8 : .4) - .3 : p.board[o.h][o.c].eggs;
    return 0;
  }
  function best(list, f) { var b = null, bv = -1e9; list.forEach(function (m) { var v = f(m); if (v > bv) { bv = v; b = m; } }); return b; }
  function setup(G, seat) {
    var p = G.pl[seat], off = p.offer, food = { grub: 1, seed: 1, fish: 1, berry: 1, rodent: 1, nectar: PP.hasNec(G) ? 1 : 0 };
    var sc = off.birds.map(function (id, i) { var b = B[id], c = 0, f = PP.clone(food); b.c.forEach(function (s) { var got = acc0(s).find(function (x) { return f[x] > 0; }); if (got) f[got]--; else c += 2; }); var pw = PP.power(id); return { i: i, v: b.p * .4 + (pw.col === 'brown' ? 2.2 : pw.col === 'pink' ? 1.2 : pw.col === 'white' ? 1 : 0) - b.c.length * .6 - c + (b.h.length - 1) * .4 }; }).sort(function (a, b) { return b.v - a.v; });
    var keep = sc.filter(function (x, k) { return k < 3 && (x.v > -1 || k < 1); }).map(function (x) { return x.i; });
    if (keep.length > 3) keep.length = 3;
    var want = { grub: 0, seed: 0, fish: 0, berry: 0, rodent: 0 };
    keep.forEach(function (i) { B[off.birds[i]].c.forEach(function (s) { (s === '*' ? FOODS : s.split('|')).forEach(function (f) { if (f in want) want[f] += 1 / (s === '*' ? 5 : s.split('|').length); }); }); });
    var fk = FOODS.slice().sort(function (a, b) { return want[b] - want[a]; }).slice(0, 5 - keep.length);
    var kb = keep.map(function (i) { return off.birds[i]; }), fake = { board: [[], [], []] };
    kb.forEach(function (id) { var h = 'FGW'.indexOf(B[id].h[0]); fake.board[h].push({ id: id, eggs: 1, cache: 0, tuck: 0 }); });
    var bv = off.bonus.map(function (id) { return PP.bonusScore(fake, id).n; });
    return { t: 'keep', birds: keep, food: fk, bonus: bv[1] > bv[0] ? 1 : 0 };
  }
  // skill 0..3 (a number): this one decision is played at one of the two neighbouring levels by chance, 1.6 = 60% normal, 40% easy
  var SKILL = ['loose', 'easy', 'normal', 'hard'];
  function skillLevel(s) {
    s = Math.max(0, Math.min(3, s)); var lo = Math.floor(s), hi = Math.min(3, lo + 1);
    return Math.random() < s - lo ? SKILL[hi] : SKILL[lo];
  }
  // taste: a bonus on each candidate after its look-ahead (points-like weights; see the table)
  var TASTE = {
    eggs: function (G, seat) { return .3 * PP.eggsOn(G.pl[seat]); },
    goals: function (G, seat) { return G.phase === 'over' || !G.goals[G.round] ? 0 : .8 * PP.placeGoal(G, G.round).pts[seat]; },
    big: function (G, seat) { return .15 * PP.birds(G.pl[seat]).reduce(function (a, x) { return a + x.b.p; }, 0); },
    forest: function (G, seat) { return 7 * G.pl[seat].board[0].length; },
    water: function (G, seat) { return .8 * G.pl[seat].board[2].length; },
    bonus: function (G, seat) { var p = G.pl[seat]; return .4 * p.bonus.reduce(function (a, id) { return a + PP.bonusScore(p, id).pts; }, 0); }
  };
  function tasteOf(G, seat, taste) { return TASTE.hasOwnProperty(taste) ? TASTE[taste](G, seat) : 0; }
  // ---------------- main action by look-ahead
  function finishTurn(G, seat, lvl) {
    var turn = G.turn, guard = 0;
    while (G.phase !== 'over' && G.turn === turn && G.q && guard++ < 200) {   // a shared power also asks the others
      var who = PP.sideToAct(G), m = sub(G, who, lvl); if (!m) break;
      var r = PP.performMove(G, m, who); if (!r.ok) break;
    }
  }
  function scramble(G) {   // hide what the computer cannot know: new dice luck, the deck re-shuffled
    G.rng = (Math.random() * 4294967296) >>> 0;
    PP.shuffle(G, G.deck);
  }
  // per level: look-ahead samples, the value() model it plans with, noise on each estimate, how often it takes a lesser move.
  // 'hint' = the Best badge: an honest one-sample plan that favours points now (the move it shows is the move it rates highest),
  // below normal so a newcomer who follows Best has a real game: easy is close to it, normal and hard value engines and goals.
  // Measured by tests/best-duel.js (200 seeds) and ai-gate.js.
  var LV = {
    hint: { sims: 1, model: 'easy', noise: 0, alt: 0 },      // Best: points-now plan, one sample
    loose: { sims: 1, model: 'easy', noise: 0, alt: .95, spread: 8 },
    easy: { sims: 1, model: 'easy', noise: 0, alt: .1, spread: 2 },
    normal: { sims: 1, model: 'normal', noise: 0, alt: 0 },
    hard: { sims: 4, model: 'hard', noise: 0, alt: 0 }
  };
  try { if (typeof process !== 'undefined' && process.env && process.env.PP_LV) Object.assign(LV, JSON.parse(process.env.PP_LV)); } catch (e) { }
  function choose(G, seat, lvl) {
    var me = G.pl[seat];
    lvl = lvl || me.lvl || 'normal';
    if (lvl !== 'hint' && typeof me.skill === 'number' && isFinite(me.skill)) lvl = skillLevel(me.skill);
    var L = LV[lvl] || LV.normal, mdl = L.model, subLvl = mdl === 'hard' ? 'hard' : (lvl === 'easy' || lvl === 'loose') ? 'easy' : 'normal';
    var sp = spare(G, seat); if (sp) return sp;
    if (G.q) return sub(G, seat, subLvl);
    var mv = PP.validMoves(G, seat).filter(function (m) { return m.t !== 'spare'; }), seen = {}, cands = [];
    mv.forEach(function (m) {
      if (m.t === 'play') { var k = m.id + ':' + m.h + (m.over != null ? 'o' + (B[G.pl[seat].board[m.h][m.over].id].p > 2 ? 9 : '') : ''); if (seen[k] && mdl !== 'hard') return; if (seen[k] >= 2) return; seen[k] = (seen[k] || 0) + 1; }
      cands.push(m);
    });
    var known = G.pl[seat].hand.concat(G.tray.filter(Boolean));
    var scored = cands.map(function (m) {
      var sims = m.t === 'act' ? L.sims + (L.sims > 1 ? 1 : 0) : L.sims, tot = 0;
      for (var k = 0; k < sims; k++) {
        var G2 = PP.clone(G); scramble(G2);
        var r = PP.performMove(G2, m, seat); if (!r.ok) return { m: m, v: -1e9 };
        finishTurn(G2, seat, subLvl);
        tot += value(G2, seat, mdl, known) + (me.taste ? tasteOf(G2, seat, me.taste) : 0);
      }
      return { m: m, v: tot / sims + (L.noise ? (Math.random() - .5) * L.noise : 0) };
    }).sort(function (a, b) { return b.v - a.v; });
    if (L.alt && scored.length > 1 && Math.random() < L.alt) return scored[1 + Math.floor(Math.random() * Math.min(L.spread || 1, scored.length - 1))].m;
    return scored[0].m;
  }
  // why (<= 15 words) for the hint bulb
  function why(G, seat, m) {
    if (!m) return '';
    if (m.t === 'play') return 'Play ' + B[m.id].n + ': ' + B[m.id].p + (B[m.id].p === 1 ? ' point' : ' points') + (PP.power(m.id).col === 'brown' ? ' and a power that repeats.' : '.');
    if (m.t === 'act') return m.a === 'food' ? 'Gather food: your birds in hand need it.' : m.a === 'eggs' ? 'Lay eggs: each egg is a point.' : (PP.validMoves(G, seat).some(function (x) { return x.t === 'play'; }) ? 'Draw cards: a fuller hand gives you better birds to play next turn.' : 'Draw cards: you need more birds to play.');
    if (m.t === 'die') return 'Take ' + m.f + ': a bird in your hand eats it.';
    if (m.t === 'egg') return 'This nest has room and helps your goals.';
    if (m.t === 'tray') return 'This bird fits your food and board.';
    if (m.t === 'toss') return 'You need this bird least.';
    if (m.t === 'deck') return 'Nothing in the tray fits; try the deck.';
    return 'A sensible choice right now.';
  }
  // the Best hint: the strongest player's choice (hard look-ahead: engines, round goal, bonus cards)
  function hint(G, seat) { return choose(G, seat, 'hint'); }
  var AI = { LV: LV, W: AIW, choose: choose, hint: hint, sub: sub, value: value, setup: setup, why: why, turnsLeft: turnsLeft, skillLevel: skillLevel, taste: tasteOf };
  root.PPAI = AI;
  if (typeof module !== 'undefined') module.exports = AI;
})(typeof window !== 'undefined' ? window : globalThis);
