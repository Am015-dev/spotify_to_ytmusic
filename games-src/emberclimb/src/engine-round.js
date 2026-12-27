  // Part of engine.js (same closure, put in by build.py at /*PART:engine-round.js*/): foes and their moves, the round from first card to last foe.
  // ---------- battle flow
  // id, id@version, or id+ = the next card of that name in the Summons deck (null when none is left)
  function mkEnemy(id, row) {
    var v = null, m, S = G.sup = G.sup || {}; if (id === 'imps') { S.imps = S.imps || shuffle(D.IMPS.slice()); id = S.imps.pop(); if (!id) return null; if (id === 'mad-imp') v = 's'; }   // the summon card holds 5 HP, the encounter card 4
    m = id.split('@'); if (m[1]) { id = m[0]; v = m[1]; } else if (/\+$/.test(id)) { id = id.slice(0, -1); S[id] = S[id] || shuffle(D.ENEMIES[id].sup.slice()); v = S[id].pop(); if (!v) return null; }
    var d = D.ENEMIES[id], A = ascv(d) || {}, hp = v ? d.vr[v].hp || d.hp : A.hp || d.hp, k = G.hs.length; hp = typeof hp === 'number' ? hp * (d.pp ? k : 1) : hp[k - 1]; if (G.ehp !== 100) hp = Math.max(1, Math.round(hp * G.ehp / 100));
    var e = { id: id, hp: hp, mhp: hp, blk: d.b0 || 0, st: {}, i: -1, intent: null, dead: 0, spk: 0, row: row || 0, mode: 0 }; if (v) e.v = v; if (d.beat) e.beat = d.beat; return e;
  }
  function ascv(d) { var r = null; (d.A || []).forEach(function (a) { if (G.asc >= a.min) r = a; }); return r; }
  function patOf(e) { var d = FD(e), A = ascv(d) || {}; if (e.mode && d.pat2) return A.pat2 || d.pat2; return e.v ? d.vr[e.v].pat || d.pat : A.pat || d.pat; }
  // moves the cube one step (one-time steps are not met again), then reads the move
  function plan(e) {
    var d = FD(e), pat = patOf(e), n = 0; if (d.hide && e.mode && e.i + 1 >= pat.length) { e.mode = 0; e.spk = 0; e.i = -1; e.sp = null; pat = patOf(e); }
    do e.i = (e.i + 1) % pat.length; while (pat[e.i].g && e.sp && e.sp.indexOf(e.i) >= 0 && n++ < 9);
    if (d.needsum && e.i === pat.length - 1 && !alive().some(function (x) { return x.sm; })) e.i = 0; if (pat[e.i].g) e.sp = (e.sp || []).concat(e.i); setInt(e);
  }
  function setInt(e) {
    var d = FD(e), pat = patOf(e), step = pat[e.i % pat.length], dn = 0; if (step.die) { dn = G.b.die || 1; if (!G.b.die) { e.intent = { die: 1, wait: 1, tg: G.hs.indexOf(foeHero(e)) }; if (d.faint) e.faint = G.b.turn % 2 === 0 ? 1 : 0; return; } var L = step.die.length; step = step.die[Math.floor((dn - 1) * L / 6)]; }
    e.intent = JSON.parse(JSON.stringify(step)); if (dn) e.intent.die = dn; var h = foeHero(e); e.intent.tg = h ? G.hs.indexOf(h) : 0; if (d.faint) e.faint = G.b.turn % 2 === 0 ? 1 : 0;
  }
  function pendingSplit() { return !!(G.b && G.b.en.some(function (e) { return e.dead && ((FD(e).split && !e.splitDone) || e.late); })); }
  function doSplits() {
    G.b.en.slice().forEach(function (e) { var d = FD(e), k = 0; if (e.late) { rise(e); return; } if (!e.dead || !d.split || e.splitDone) return; e.splitDone = 1; aliveHs().forEach(function (h) { d.split.forEach(function (id) { var s = mkEnemy(id, h.row); if (!s) return; s.spawn = 1; k++; if (s.id === 'bile-blob' && (ascv(d) || {}).blobStr) addSt(s, 'str', 1); G.b.en.push(s); }); }); fx('split', ex(e), k, e.id); });
  }
  function startBattle(kind, o) {
    shards(); o = o || {}; var en = [], n = G.hs.length, rw = [], a = Math.min(3, G.act), add = function (ids, r) { ids.forEach(function (id) { var m = mkEnemy(id, r); if (m) en.push(m); }); }; resetCombat(); G.sup = {}; G.b0first = 0;
    if (G.tutHp && G.tutHp[G.floor]) G.ehp = G.tutHp[G.floor];
    if (G.tutEnc && G.tutEnc[G.floor]) { add(G.tutEnc[G.floor], 0); rw = [{ g: 1, c: 1 }]; }
    else if (kind === 'm') {
      G.b0first = G.fights === 0 && G.act === 1 ? 1 : 0; var fd = G.b0first ? shuffle(D.ENC.first.slice()) : null;
      for (var r = 0; r < n; r++) { var cd; if (fd) cd = fd[r]; else { if (!G.enc[a] || !G.enc[a].length) G.enc[a] = encDeck(a); cd = D.ENC[a].concat(D.ENC[a + 'a'])[G.enc[a].pop()]; } rw.push(cd); add(n === 1 && cd.solo ? cd.f.slice(0, cd.solo) : cd.f, r); }
    } else if (kind === 'e') {
      var id = o.id || (G.act === 4 ? 'ember-shield' : null); if (!id) { if (!G.enc['e' + a] || !G.enc['e' + a].length) G.enc['e' + a] = shuffle(D.ENC.e[a].slice()); id = G.enc['e' + a].pop(); } var d = D.ENEMIES[id];
      if (d.rowsum) for (var q = 0; q < n; q++) add(d.rowsum, q); if (d.fill) for (var s = 0; s < 3 * n - 1; s++) add([d.fill[s % 2]], Math.floor(s / 3)); if (d.with) add([d.with], 0); add([id], n - 1);
    } else { var bd = D.ENEMIES[o.id || G.boss]; if (bd.start) for (var z = 0; z < n; z++) for (var y = 0; y < bd.start[1]; y++) add([bd.start[0]], z); add([o.id || G.boss], 0); if (bd.pair) add([bd.pair], 0); }
    G.b = { en: en, turn: 0, ph: 'p', cur: 0, kind: kind, die: 0, pk: null, dw: 0, stk: [], rw: rw, xr: o.xr || 0, burn: o.burn || 0 }; G.scr = 'battle'; G.fights++;
    G.hs.forEach(function (h) { if (h.dead) return; h.deck.forEach(function (c) { delete c.free; delete c.kept; delete c.kp; }); h.draw = shuffle(h.deck.slice()); if (o.burn) { addJunk(h, 'burn', 2, 'top'); shuffle(h.draw); } });
    beginRound(); pump();
  }
  function beginRound() {
    var b = G.b, ops = []; b.turn++; b.ph = 'p'; b.cur = -1; b.la = null; b.lc = null; if (pendingSplit()) doSplits(); if (alive().some(function (e) { return FD(e).regrow; })) b.en.forEach(function (e) { if (e.dead && FD(e).regrow) back(e, FD(e).regrow, 'grows back'); });
    var seq = G.seq && G.hs.length > 1; b.on = {}; G.hs.forEach(function (h, i) { if (h.dead) return; h.done = 0; if (!seq) clearBlk(h); });
    if (seq) { b.stk.push({ h: 0, ops: [['plans']].concat(turnOps(seatOrder()[0], 1), [['go']]), i: 0, sys: 1 }); return; }
    aliveHs().forEach(function (h) { ops.push(['as', G.hs.indexOf(h), [['reset']].concat(h.pw.foresight ? [['scry', h.pw.foresight]] : [], [['hand5']])]); }); ops.push(['plans'], ['die'], ['faces']); aliveHs().forEach(function (h) { ops.push(['as', G.hs.indexOf(h), [['sot'], ['dierel']]]); }); aliveHs().forEach(function (h) { h.face = 0; if (alive().some(function (e) { return FD(e).facing; })) ops.push(['as', G.hs.indexOf(h), [['facing']]]); }); ops.push(['go']);
    b.stk.push({ h: 0, ops: ops, i: 0, sys: 1 });
  }
  function clearBlk(h) { if (G.b.turn > 1 && !h.pw.barricade) { if (h.fl.bk === 1) h.fl.bk = 2; else h.blk = 0; } }
  // optional rule, sequential turns: the bottom row starts, then the rows above; block, cards, energy and triggers happen on your own turn, the die is rolled in the first turn of the round only
  function seatOrder() { return aliveHs().sort(function (a, b) { return b.row - a.row; }); }
  function turnOps(h, first) {
    var i = G.hs.indexOf(h); G.b.on[i] = 1; h.face = 0;
    return [['as', i, [['unblk'], ['reset']].concat(h.pw.foresight ? [['scry', h.pw.foresight]] : [], [['hand5']])]].concat(first ? [['die'], ['faces']] : [], [['as', i, [['sot'], ['dierel']]]], alive().some(function (e) { return FD(e).facing; }) ? [['as', i, [['facing']]]] : []);
  }
  var exec0 = exec; exec = function (h, o, f) { if (o[0] === 'unblk') clearBlk(h); else if (o[0] === 'as') { if (!G.hs[o[1]].dead) run(G.hs[o[1]], o[2]); } else if (o[0] === 'go') { nextTurn(); } else exec0(h, o, f); };
  function resetTurn(h) {
    h.fl.zero = 0;
    var left = own(h, 'frozen-milk') && G.b.turn > 1 ? h.en : 0, boss = 0; h.rel.forEach(function (r) { boss += D.RELICS[r].en || 0; }); h.en = Math.min(CAP.en, 3 + boss + (h.pw.fusion || 0) + left); h.tn = tn0(); h.rl = 0; h.gh = 0; if (own(h, 'pain-mark') && h.hp > 6) h.hp = 6;
  }
  // start of the turn after the die: powers first, then (round 1) the start-of-fight relics
  function sot(h) {
    var p = h.pw, o = []; if (p.ritual) o.push(['str', p.ritual]); if (p.blades) o.push(['shiv', p.blades]); if (p.noxious) o.push(['foe', ['poison', p.noxious]]); if (p.noxrow) o.push(['rowpoison', p.noxrow]); if (p.study && h.stance === 'c') o.push(['draw', p.study]); if (p.tools) o.push(['draw', p.tools], ['disc', p.tools, p.tools]);
    if (p.storm) for (var i = 0; i < p.storm; i++) o.push(['chan', 'L']); if (p.deva) o.push(['mir', p.deva]); if (p.devotion) { o.push(['mir', 1], ['draw', 1]); if (!--p.devotion) delete p.devotion; } if (p.mayhem) o.push(['playtop', p.mayhem, 0]); if (p.wraith && h.wr) { if (!--p.wraith) delete p.wraith; } h.wr = p.wraith ? 1 : 0; xsot(h, o);
    if (G.b.turn === 1) h.rel.forEach(function (r) { var d = D.RELICS[r]; if (d.sc) { o.push(['relfx', r]); o = o.concat(d.sc); } }); run(h, o.map(function (x) { return x; }));
  }
  var exec1 = exec; exec = function (h, o, f) { if (o[0] === 'relfx') rel(h, o[1]); else if (o[0] === 'bombs') { alive().forEach(function (e) { rawHit(e, o[1]); }); if (h.pw) { delete h.pw.bomb; delete h.pw.bombT; } } else exec1(h, o, f); };
  function dieRows(r) { var d = D.RELICS[r]; return d.alt || (d.die ? [d.die] : []); }
  function dieRel(h) { var o = [], n = G.b.die; h.rel.forEach(function (r) { dieRows(r).forEach(function (x) { if (x.faces.indexOf(n) >= 0) { o.push(['relfx', r]); if (x.again) o.push(['again', r, x]); else o = o.concat(x.do); } }); }); run(h, o); }
  // trigger a die relic of any hero, whatever its number (or, with 2, a row that has a 2); its owner gets the effect
  function again(h, r, row) {
    var op = [], own = [], me = G.hs.indexOf(h); if (row.or) { op.push(row.or); own.push(me); }
    aliveHs().forEach(function (x) { x.rel.forEach(function (q) { dieRows(q).forEach(function (y) { if (y.again || (q === r && !(row.again === 1 && !row.or)) || (row.again === 2 && y.faces.indexOf(2) < 0)) return; op.push([['relfx', q]].concat(y.do)); own.push(G.hs.indexOf(x)); }); }); });
    if (op.length === 1) run(G.hs[own[0]], op[0]); else if (op.length) ask(h, 'opt', 'opt', row.or ? 1 : 0, 1, { op: op, own: own, rel: 1 });
  }
  // the peddler's friend: the top potion or relic, to buy or to put away
  function courier(h, o) {
    var k = o[1], id = o[2], hi = G.hs.indexOf(h); if (!k) { ask(h, 'opt', 'opt', 0, 1, { op: [[['cur', 'p']], [['cur', 'r']]] }); return; }
    if (o[0] === 'cur') { id = k === 'p' ? drawPot() : topRelic(); if (!id) return; var c = (k === 'p' ? D.POTIONS : D.RELICS)[id], can = G.gold >= c.p && !(k === 'p' && (G.pots.length >= G.pslots || own(h, 'dry-cork'))); ask(h, 'opt', 'opt', 1, 1, { op: (can ? [[['curbuy', k, id]]] : []).concat([[['curno', k, id]]]) }); return; }
    if (o[0] === 'curno') { if (k === 'p') potBack(id); else G.rk.unshift(id); return; } if (k === 'p') { G.gold -= D.POTIONS[id].p; G.pots.push(id); } else { G.gold -= D.RELICS[id].p; gainRelic(id, hi); }
  }
  function topRelic() { var id = G.rk.pop(); if (id === 'lucky-coin') { G.rk.unshift(id); id = G.rk.pop(); } return id; }   // the coin is never for sale
  function nextTurn() {
    var c = -1; G.hs.forEach(function (h, i) { if (c < 0 && !h.dead && !h.done) c = i; });
    if (G.seq && G.hs.length > 1) { var w = seatOrder().filter(function (h) { return !h.done; })[0]; c = w ? G.hs.indexOf(w) : -1; if (c >= 0 && !G.b.on[c]) { G.b.cur = -1; G.b.stk.push({ h: 0, ops: turnOps(w).concat([['go']]), i: 0, sys: 1 }); return; } }
    if (c >= 0) { G.b.cur = c; return; } if (!seqOn()) return endAll(); poisonTick(); if (G.scr === 'battle') foesTurn(); }
  function seqOn() { return G.seq && G.hs.length > 1; }
  // the shared end of the turn. The players choose the order of their end-of-turn effects: whatever can end the fight (orbs, Powers, Poison) comes before what hurts them (Wrath, Burn)
  function endAll() {
    if (G.b.ending) return; G.b.ending = 1; G.b.cur = -1; var A = aliveHs().map(function (h) { return G.hs.indexOf(h); }), as = function (f) { return A.map(function (i) { return ['as', i, f(G.hs[i])]; }); };
    G.b.stk.push({ h: 0, sys: 1, i: 0, ops: as(function (h) { return (h.pw.plans ? [['keep', h.pw.plans]] : []).concat([['eot']]); }).concat([['ptick']], as(function () { return [['eot2']]; }), [['foes']]) });
  }
  function foesTurn() { alive().forEach(function (e) { if (e.beat) aliveHs().forEach(function (h) { if (G.scr !== 'battle') return; fx('hitme', hx(h), e.beat, 'beat'); hurtHero(h, e.beat); }); }); if (G.scr !== 'battle') return; G.b.ph = 'e'; G.b.cur = -1; G.b.ending = 0; order(); }
  function eot(h) {
    var p = h.pw, o = [], k; if (own(h, 'dull-rock') && !h.blk) { rel(h, 'dull-rock'); gain(h, 1); } h.orbs.slice().forEach(function (x) { orbEnd(h, x); }); if (p.loop && h.orbs.length) { o.push(['loop', p.loop]); }
    if (G.scr !== 'battle') return; if (p.metal) gain(h, p.metal); if (p.water && h.stance === 'c') gain(h, p.water); powUses(h).forEach(function (k) { o = o.concat(powOps(h, k)); }); if (p.omega) o.push(aim(['rawrow', p.omega])); if (p.flair && !h.hand.length) o.push(aim(['rawrow', p.flair])); if (p.bomb && !--p.bombT) o.push(['bombs', p.bomb]);
    if (G.scr !== 'battle') return; h.rel.forEach(function (r) { if (D.RELICS[r].eot) { rel(h, r); o = o.concat(D.RELICS[r].eot); } }); run(h, o);
  }
  // Powers that work once a turn when their hero wants (the end of the turn does what is left), and end-of-turn damage: the player aims
  function aim(op) { return op[0] === 'rawrow' && rowsUp() < 2 ? op : ['foe', op]; }
  function powUses(h) { return ['combust', 'hymn'].filter(function (k) { return h.pw[k] && !h.tn['p' + k]; }); }
  function powOps(h, k) { h.tn['p' + k] = 1; return [aim(k === 'combust' ? ['rawrow', h.pw.combust] : ['raw', h.pw.hymn * (h.stance === 'w' ? 2 : 1)])]; }
  function eot2(h) {
    var hi = hx(h); if (h.stance === 'w') { fx('hitme', hi, 1, 'wrath'); hurtHero(h, 1); }
    h.hand.slice().forEach(function (c) { var q = D.CARDS[c.id].eot; if (q && c.id === 'burn' && h.k === 'f' && G.scr === 'battle') { run(h, [['flame', 1]]); return; } if (!q || h.dead || G.scr !== 'battle' || (q.few && h.hand.length > q.few)) return; if (q.blk) h.blk = Math.max(0, h.blk - q.blk); if (q.dmg) { fx('hitme', hi, q.dmg, 'burn'); hurtHero(h, q.dmg); } if (q.hp) { fx('hitme', hi, q.hp, 'price'); loseHp(h, q.hp); } if (q.weak) addSt(h, 'weak', q.weak); if (q.vuln) addSt(h, 'vuln', q.vuln); }); if (G.scr !== 'battle') return;
    var keep = []; h.hand.splice(0).forEach(function (c) { var fl = eff(c).fl; delete c.free; delete c.kept; if (c.kp || fl.indexOf('t') >= 0) { delete c.kp; c.kept = 1; keep.push(c); } else if (fl.indexOf('e') >= 0) exhaust(h, c); else h.disc.push(c); }); if (G.scr !== 'battle') return; h.hand = keep.concat(h.hand); if (h.sT) { h.st.str = Math.max(0, st(h, 'str') - h.sT); h.sT = 0; }
  }
  function poisonTick() { alive().forEach(function (e) { var p = st(e, 'poison'); if (G.scr === 'battle' && !e.dead && p > 0) foeLose(e, p, p, 0, '', 'poison'); }); check(); }   // end of the heroes' turn: 1 HP per token, Block does not help, tokens stay
  // foes act row by row, highest row first; "acts last" and bosses at the end
  function order() { var b = G.b; b.en.forEach(function (e) { if (!e.dead && !FD(e).keepBlk) e.blk = 0; }); b.ord = []; b.en.forEach(function (e, i) { if (e.dead) return; b.ord.push(i); if (twoPart(e)) b.ord.push(1000 + i); }); b.ord.sort(function (x, y) { var w = function (q) { var e = b.en[q % 1000]; return (isBoss(e) ? 2000 : 0) + (q >= 1000 || (e.intent && e.intent.last && !twoPart(e)) ? 1000 : 0) + e.row * 100 + (FD(e).elite ? 50 : 0); }; return w(x) - w(y) || x % 1000 - y % 1000; }); b.oi = 0; b.ei = b.ord.length ? b.ord[0] % 1000 : b.en.length; }
  function twoPart(e) { var it = e.intent; return !!(it && it.last && it.atk && (it.vuln || it.weak)); }   // it hits in its row's turn, its token lands at the very end
  function step() {   // one foe acts per call; true while the foes' turn goes on
    if (!G.b || G.b.ph !== 'e') return false; var b = G.b; if (b.oi >= b.ord.length) { finishRound(); return false; }
    var q = b.ord[b.oi++], e = b.en[q % 1000], it = e.intent, two = twoPart(e); b.ei = b.oi < b.ord.length ? b.ord[b.oi] % 1000 : b.en.length; if (!e.dead) { if (two) { e.intent = Object.assign({}, it); if (q >= 1000) ['atk', 'then', 'hits', 'str', 'blk', 'add', 'add2'].forEach(function (k) { delete e.intent[k]; }); else { delete e.intent.weak; delete e.intent.vuln; } } act(e); e.intent = it; } if (G.b && G.b.stk.length) pump(); check(); return G.scr === 'battle';
  }
  function act(e) {
    var it = e.intent, d = FD(e), h = foeHero(e), ei = ex(e); if (!it || !h) return; var tgs = it.all ? aliveHs() : [h], hi = hx(h); G.lastHit = e.id;
    if (it.idle) { fx('act', ei, 0, 'idle', G.hs.indexOf(h), it.say); return; }
    if (it.guard) { if (e.blk > 0) e.blk = 0; else { e.mode = 1; e.i = -1; e.spk = d.hide || 1; fx('act', ei, 0, 'cast', G.hs.indexOf(h)); fx('buff', ei, e.spk, 'spikes'); return; } }   // mode shift: Block still up = it attacks; Block broken = no attack, it turns defensive
    fx('act', ei, 0, it.atk ? 'atk' : 'cast', G.hs.indexOf(h)); if (it.spikes) { e.spk = it.spikes; fx('buff', ei, it.spikes, 'spikes'); } else if (!d.hide) e.spk = 0;
    if (it.atk) {
      var weak = st(e, 'weak') > 0, seq = [], T; for (var q = 0; q < (it.hits || 1); q++) seq.push([it.atk, it.all]); if (it.then) seq.push([it.then.atk, it.then.all]);
      T = it.face ? aliveHs().filter(function (t) { return t.face === d.facing; }) : it.all || (it.then && it.then.all) ? aliveHs() : [h];
      T.forEach(function (t) {
        var vul = st(t, 'vuln') > 0, pl = [], sum = 0; if (st(e, 'str')) pl.push('+' + st(e, 'str') + ' Strength'); var add = d.powers && !e.mode ? Object.keys(t.pw).length : 0; if (add) pl.push('+' + add + ' your Powers');
        seq.forEach(function (x) {
          if (t.dead || e.dead || G.scr !== 'battle' || !(x[1] || it.face || t === h)) return; var n = hitCalc(x[0] + st(e, 'str') + add, weak, vul), a = Math.min(t.blk, n); fx('hitme', hx(t), n, a === n ? 'blocked' : st(e, 'str') > 0 ? 'str' : '', a, why(x[0], pl, weak, vul)); sum += n - a; hurtHero(t, n);
        });
        if (G.scr !== 'battle') return; if (sum && d.dazeHurt) { addJunk(t, 'dazed', 1, 'top'); fx('add', hx(t), 1, 'Dazed'); } if (vul && t.st.vuln > 0) t.st.vuln--;
      });
      if (G.scr !== 'battle') return; if (T.length && weak && e.st.weak > 0) e.st.weak--;
    }
    // the card reads from top to bottom: the hit first, then Block, Strength, tokens and cards
    if (it.clr) { e.st.weak = 0; e.st.vuln = 0; } if (it.blk) { var bk = it.blk * (it.blkH ? G.hs.length : 1); e.blk += bk; fx('blk', ei, bk); } if (it.blkAll) alive().forEach(function (x) { x.blk += it.blkAll; fx('blk', ex(x), it.blkAll); });
    if (it.blkFor) { var fr = alive().filter(function (x) { return x.id === it.blkFor[0] && (x.row === e.row || isBoss(x)); })[0]; if (fr) { fr.blk += it.blkFor[1]; fx('blk', ex(fr), it.blkFor[1]); } }
    if (it.revive) G.b.en.forEach(function (x) { if (x.dead && !x.gone && D.IMPS.indexOf(x.id) >= 0) back(x, x.mhp, 'is back'); }); if (it.heal) { var q0 = e.hp; e.hp = Math.min(e.mhp, e.hp + it.heal); if (e.hp > q0) fx('heal', ei, e.hp - q0); }
    if (it.str) { addSt(e, 'str', it.str); fx('buff', ei, it.str, 'str'); } if (it.strAll) alive().forEach(function (x) { addSt(x, 'str', it.strAll); fx('buff', ex(x), it.strAll, 'str'); }); if (it.healAll) alive().forEach(function (x) { x.hp = Math.min(x.mhp, x.hp + it.healAll); }); if (it.thorns) e.th = (e.th || 0) + it.thorns; if (it.beat) { e.beat = Math.min(G.asc >= 11 ? 5 : 3, (e.beat || 0) + it.beat); e.wd = 1; }
    tgs.forEach(function (t) { if (t.dead) return; ['weak', 'vuln'].forEach(function (k) { if (it[k]) { addSt(t, k, it[k]); fx('debuff', hx(t), it[k], k); } }); (it.add2 || (it.add ? [it.add] : [])).forEach(function (a) { addJunk(t, a[0], a[1], a[2] === 'mix' || a[0] === 'dazed' ? 'top' : 'disc'); if (a[2] === 'mix') { shuffle(t.draw); reshuf(t); } fx('add', hx(t), a[1], D.CARDS[a[0]].name); }); });
    if (it.steal && G.gold > 0) { var s = Math.min(G.gold, it.steal); G.gold -= s; fx('gold', hi, -s); }
    var join = function (id, row) { var s = mkEnemy(id, row); if (!s) return null; G.b.en.push(s); fx('split', ex(s), 1, e.id); return s; };
    if (it.sum) aliveHs().forEach(function (x) { var c = alive().filter(function (y) { return y.sm === it.sum[0] && y.row === x.row; }).length; for (; c < it.sum[1]; c++) join(it.sum[0], x.row).sm = it.sum[0]; }); if (it.call) join(it.call + '+', e.row);
    if (it.boom || it.leave) { e.hp = 0; e.dead = 1; e.h0 = 1; if (it.leave) e.gone = 1; fx('kill', ei, 0, it.leave ? 'gone' : ''); }
  }
  function finishRound() {
    beginRound(); pump();
  }
  function back(e, hp, say) { e.dead = 0; e.hp = hp; e.st = {}; e.blk = 0; e.i = -1; e.sp = null; e.curled = 0; fx('rise', ex(e), hp, say); }
  function settle() { var n = 0; while (G.b && G.b.ph === 'e' && n++ < 200) step(); }
