  // Part of engine.js (same closure, put in by build.py at /*PART:engine-ops.js*/): the stack of ops and the choices they ask for.
  // ---------- frames: run(h, ops) puts ops on top of the stack, pump() works it off until it is empty or a choice is open
  // the book: what a card sets off waits until the whole card is done (copies are cards of their own). Outside a card it happens at once
  function cardFrame() { for (var i = G.b ? G.b.stk.length - 1 : -1; i >= 0; i--) if (G.b.stk[i].cd) return G.b.stk[i]; return null; }
  function after(h, ops) { var f = cardFrame(); if (f) (f.tq = f.tq || []).push([G.hs.indexOf(h), ops]); else run(h, ops); }
  function run(h, ops, o) { if (G.b && ops.length) G.b.stk.push(Object.assign({ h: G.hs.indexOf(h), ops: ops, i: 0 }, o || {})); }
  function pump() {
    var g = 0; while (G.scr === 'battle' && G.b && G.b.stk.length && !G.b.pk && !G.b.dw && g++ < 4000) {
      var f = G.b.stk[G.b.stk.length - 1], h = G.hs[f.h];
      if (f.i >= f.ops.length || (h.dead && !f.sys)) { G.b.stk.pop(); if (f.a) endAtk(h, f.a); if (f.cd && f.ty === 'A') h.tn.ox = 0; if (f.fin && G.b) finish(h, f); if (G.scr === 'battle' && f.tq) f.tq.reverse().forEach(function (q) { run(G.hs[q[0]], q[1]); }); continue; }
      if (f.cd && !f.on) {   // a card or a copy begins: "no more cards" stops the later ones, each has its own target, its own Weak and counts as a card
        if (f.n2 && h.tn.nop) { f.i = f.ops.length; continue; } var al = alive(); if (f.n2 && f.tg && al.length > 1 && !f.ta) { f.ta = 1; ask(h, 'foe', 'aim', 1, 1, { op1: f.ops[0], c: f.c }); continue; }
        if (f.n2 && f.tg && al.length === 1) f.t = G.b.en.indexOf(al[0]); f.on = 1; h.tn.cards++; if (f.ty === 'A') h.tn.atk++; f.a = atk0(h);
      }
      var cf = f.sa && !f.a ? cardFrame() : null; ATK = f.a || (cf && cf.a) || null; var o = f.ops[f.i++]; exec(h, o, f); ATK = null; check();
    }
  }
  function endAtk(h, a) {   // a whole card spends one Weak and one Vulnerable per target; the answers of the foes wait until the card is done
    if (!G.b) return; if (!a.any) return; var vt = a.vt; a.any = 0; a.vt = {}; if (a.weak && h.st.weak > 0) h.st.weak--;
    Object.keys(vt).forEach(function (i) { var t = G.b.en[i]; if (vt[i] && t && !t.dead && t.st.vuln > 0) t.st.vuln--; });
    Object.keys(vt).forEach(function (i) { var t = G.b && G.b.en[i], d = t && FD(t), n = !t ? 0 : d.thorn ? Math.min(5, d.thorn + (t.th || 0)) : t.spk > 0 && !t.dead && !a.sh ? t.spk : 0;   // a Shiv is an Attack but no card: thorns answer it, the guard does not
      if (n && !h.dead && G.scr === 'battle') { fx('hitme', hx(h), n, 'spikes'); hurtHero(h, n); } });
    if (a.re && G.b && G.scr === 'battle') { a.re = 0; G.b.die = ri(6) + 1; fx('die', '', G.b.die); alive().forEach(setInt); }
  }
  function ask(h, k, act, min, max, o) { G.b.pk = Object.assign({ h: G.hs.indexOf(h), k: k, act: act, min: min, max: max, n: 0 }, o || {}); }
  function src(p) { var h = G.hs[p.h]; if (p.k === 'foe') return G.b.en; if (p.k === 'hero') return G.hs; if (p.k === 'orb') return h.orbs; if (p.k === 'opt') return p.op; return h[p.k]; }
  function okPick(p, i) {
    var a = src(p), x = a[i]; if (!x) return false; if (p.k === 'foe') return !x.dead && !(p.not && p.not.indexOf(i) >= 0); if (p.k === 'hero') return !x.dead; if (p.k === 'orb') return !(p.act === 'loop' && x.k === 'D') && a.findIndex(function (o) { return o.k === x.k; }) === i; if (p.k === 'opt') return true;
    if (p.act === 'keep') return !x.kp && eff(x).fl.indexOf('t') < 0; if (p.act === 'fetch' && p.to === 'play2') return /A|S/.test(D.CARDS[x.id].type); return true;
  }
  function exec(h, o, f) {
    if (!G.b || G.scr !== 'battle') return;
    var k = o[0], n = o[1], e = f.t != null ? G.b.en[f.t] : null, X = f.X, c = f.c, i, t, many = G.hs.length > 1, card = c ? Object.assign(eff(c), { paid: f.paid }) : null, V = function (v) { return val(v, h, e, X, c); };
    if (e && e.dead && /^(dmg|dmgs|hit|hits|raw|weak|vuln|poison|dblPoison|corpse|wallop|melt)$/.test(k)) return;
    if (k === 'disc' || k === 'redraw' || k === 'dischand') h.tn.ai = 0;   // one discard = one Block, however many cards
    switch (k) {
      case 'dmg': hitEnemy(h, e, V(n), card); break; case 'dmgs': hitEnemy(h, e, n, card, { sm: o[2] }); break;
      case 'hit': for (i = 0; i < n; i++) hitEnemy(h, e, o[2], card); break; case 'hits': for (i = 0, t = cnt(n, h, e, X, c) + (o[3] || 0); i < t; i++) hitEnemy(h, e, o[2], card); break;
      case 'hiteach': if (alive().length) { if (n > 1) run(h, [['hiteach', n - 1, o[2]]], sub(f)); if (alive().length === 1) hitEnemy(h, alive()[0], o[2], card); else ask(h, 'foe', 'op', 1, 1, { op1: ['dmg', o[2]], c: c }); } break;
      case 'dmg2': hitEnemy(h, e, n, card); if (alive().filter(function (x) { return x !== e; }).length) ask(h, 'foe', 'op', 0, 1, { op1: ['dmg', n], c: c, not: [f.t] }); break;
      // one number for the whole row: its first hit may already end the fight
      case 'row': t = V(n); rowOf(e).forEach(function (x) { hitEnemy(h, x, t, card); }); break; case 'rowhits': t = n === 'n' ? o[3] : cnt(n, h, e, X, c) + (o[3] || 0); var rw = rowOf(e); for (i = 0; i < t; i++) rw.forEach(function (x) { hitEnemy(h, x, o[2], card); }); break; case 'all': alive().forEach(function (x) { hitEnemy(h, x, n, card); }); break;
      case 'raw': rawHit(e, n); break; case 'rawat': rawHit(G.b.en[n], o[2]); break; case 'tokat': token(h, G.b.en[n], o[2], o[3]); break; case 'curl': t = G.b.en[n]; if (!t.dead) { t.blk += FD(t).curl; fx('blk', ex(t), FD(t).curl); } break; case 'rise': rise(G.b.en[n]); break; case 'rawrow': rawRow(n, e); break; case 'wallop': t = hitEnemy(h, e, n, card); gain(h, t, 1); break; case 'melt': if (e) e.blk = 0; break;
      case 'judge': if (e && !e.dead && e.hp <= n) { fx('dmg', ex(e), e.hp, '', 0, ''); killE(e); } break;
      case 'shivs': shivHit(h, e, 0); run(h, [['shivn', n - 1, 0]]); break; case 'unload': t = h.shiv; h.shiv = 0; if (t) shivHit(h, e, n); if (G.b) run(h, [['shivn', t - 1, n]]); break;   // every Shiv may take another foe
      case 'shivn': case 'shivx': if (n < 1 || !alive().length) break; if (k === 'shivn' && alive().length === 1) { for (i = 0; i < n; i++) shivHit(h, alive()[0], o[2]); break; } if (n > 1) run(h, [[k, n - 1, o[2]]]); ask(h, 'foe', 'shiv', k === 'shivx' ? 0 : 1, 1, { up: o[2] || 0, op1: ['dmg', 1] }); break;
      case 'copyatk': t = G.b.la; if (t && t.h !== G.hs.indexOf(h) && e) ask(h, 'opt', 'opt', 1, 1, { op: [[['dmg', n]], [['copygo']]], cx: sub(f) }); else hitEnemy(h, e, n, card); break; case 'copygo': t = G.b.la; if (t) run(h, eff(t.c).ops, { t: f.t, X: t.X, c: t.c, sa: 1 }); break; case 'copylast': t = G.b.lc; if (t && t.cost === X) run(h, eff(t.c).ops, { t: G.b.en[t.t] && !G.b.en[t.t].dead ? t.t : alive().length ? G.b.en.indexOf(lowest()) : null, X: t.X, c: t.c, cd: 1, ty: D.CARDS[t.c.id].type }); break;
      case 'blk': gain(h, V(n) + glory(h, card), card); break; case 'blkany': t = V(n) + glory(h, card); if (many) ask(h, 'hero', 'blk', 1, 1, { v: t, cd: card ? 1 : 0 }); else gain(h, t, card); break; case 'blkparty': if (many) aliveHs().forEach(function (x) { gain(x, o[2]); }); else gain(h, n); break; case 'dblblk': gain(h, h.blk); break;
      case 'str': gainStr(h, n); break; case 'strT': gainStr(h, V(n), 1); break; case 'strany': if (many) ask(h, 'hero', 'str', 1, 1, { v: n }); else gainStr(h, n); break; case 'dblStr': gainStr(h, st(h, 'str')); break;
      case 'weak': case 'vuln': case 'poison': token(h, e, k, V(n)); break; case 'allst': alive().forEach(function (x) { token(h, x, n, o[2]); }); break; case 'rowst': rowOf(e).forEach(function (x) { token(h, x, n, o[2]); }); break; case 'rowpoison': rowOf(e).forEach(function (x) { token(h, x, 'poison', n); }); break;
      case 'poisoneach': if (alive().length === 1) token(h, alive()[0], 'poison', n); else { if (n > 1) run(h, [['poisoneach', n - 1]]); ask(h, 'foe', 'op', 1, 1, { op1: ['poison', 1] }); } break; case 'dblPoison': if (e) token(h, e, 'poison', st(e, 'poison') * (n - 1)); break; case 'corpse': if (e) e.corpse = Math.max(e.corpse || 0, n); break;
      case 'foe': if (alive().length && G.b.ph !== 'p') run(h, [n], { t: G.b.en.indexOf(lowest()) }); else if (alive().length === 1) run(h, [n], { t: G.b.en.indexOf(alive()[0]) }); else if (alive().length) ask(h, 'foe', 'op', 1, 1, { op1: n }); break;
      case 'draw': draw(h, V(n)); break; case 'drawto': draw(h, Math.max(0, n - h.hand.length)); break; case 'drawany': if (many) ask(h, 'hero', 'draw', 1, 1, { v: n }); else draw(h, n); break; case 'drawif': t = draw(h, 1)[0]; if (t && D.CARDS[t.id].type === n) run(h, o[2], { c: c }); break;
      case 'redraw': t = h.hand.splice(0); t.forEach(function (x) { toDisc(h, x, 1); }); run(h, [['draw', t.length]]); break; case 'nodraw': h.tn.nod = 1; break;
      case 'nrg': gainEn(h, n); break; case 'nrgany': if (many) ask(h, 'hero', 'nrg', 1, 1, { v: n }); else gainEn(h, n); break; case 'dblnrg': gainEn(h, h.en); break; case 'mir': gainMir(h, V(n)); break; case 'cubes': h.cub = n; break;
      case 'scry': t = Math.min(n, h.draw.length); if (h.pw.nirvana) after(h, [['blk', h.pw.nirvana]]); if (t > 0) G.b.pk = { h: f.h, k: 'scry', n: t }; break;
      case 'heal': healH(h, n); break; case 'healany': if (many) ask(h, 'hero', 'heal', 1, 1, { v: n }); else healH(h, n); break; case 'loss': fx('hitme', hx(h), n, 'price'); loseHp(h, n); break; case 'gold': if (!noGold(h)) { G.gold += n; fx('gold', 'p', n); } break; case 'ghost': h.tn.gh = 1; h.gh = 1; break;
      case 'shiv': for (i = 0, t = 0; i < n; i++) if (held('shiv') < CAP.shiv) h.shiv++; else t++; if (n > t) fx('buff', hx(h), n - t, 'shiv'); if (t) run(h, [['shivx', t, 0]]); break;   // none left: throw it now or let it go
      case 'disc': t = Math.min(o[2], h.hand.length); if (t) ask(h, 'hand', 'disc', Math.min(n, t), t, { per: o[3] }); break; case 'exh': t = Math.min(o[2], h.hand.length); if (t) ask(h, 'hand', 'exh', Math.min(n, t), t, { per: o[3] }); break; case 'ox': h.tn.ox = 1; break; case 'nc': h.tn.nc = n; break; case 'cur': case 'curbuy': case 'curno': courier(h, o); break;
      case 'exhnon': t = h.hand.filter(function (x) { return D.CARDS[x.id].type !== 'A'; }); h.hand = h.hand.filter(function (x) { return D.CARDS[x.id].type === 'A'; }); t.forEach(function (x) { exhaust(h, x); run(h, n); }); break;
      case 'exhhand': t = h.hand.splice(0); t.forEach(function (x) { exhaust(h, x); }); for (i = 0; i < t.length; i++) n.forEach(function (q) { exec(h, q, f); }); break; case 'exhdraw': h.draw.splice(0).forEach(function (x) { exhaust(h, x); }); break; case 'dischand': t = h.hand.filter(function (x) { return eff(x).fl.indexOf('t') < 0; }); h.hand = h.hand.filter(function (x) { return eff(x).fl.indexOf('t') >= 0; }); t.forEach(function (x) { toDisc(h, x, 1); }); break;
      case 'top': t = Math.min(n, h.hand.length); if (t) ask(h, 'hand', 'top', t, t); break; case 'keep': t = h.hand.filter(function (x) { return !x.kp && eff(x).fl.indexOf('t') < 0; }).length; if (t) ask(h, 'hand', 'keep', 0, Math.min(n, t)); break;
      case 'fetch': t = Math.min(o[2], h[n].length); if (o[3] === 'play2') t = h.draw.some(function (x) { return /A|S/.test(D.CARDS[x.id].type); }) ? 1 : 0; if (t) ask(h, n, 'fetch', t, t, { to: o[3] }); break;
      case 'top0back': if (cnt('top0', h)) h.hand.push(h.disc.pop()); break; case 'all0back': t = h.disc.filter(function (x) { return cost0(h, x); }); h.disc = h.disc.filter(function (x) { return !cost0(h, x); }); h.hand = h.hand.concat(t); break; case 'recycle': if (h.hand.length) ask(h, 'hand', 'recycle', 1, 1); break;
      case 'playtop': if (n > 1) run(h, [['playtop', n - 1, o[2]]]); t = topCard(h); if (t) playFree(h, t, o[2]); break;
      case 'daze': addJunk(h, 'dazed', n, 'top'); fx('add', hx(h), n, 'Dazed'); break; case 'add': addJunk(h, n, o[2], o[3]); fx('add', hx(h), o[2], D.CARDS[n].name); break;
      case 'chan': chan(h, n); break; case 'chanX': t = X + (o[2] || 0); if (t > 0) { var ch = []; while (t--) ch.push(['chan', n]); run(h, ch); } break; case 'chandie': chan(h, G.b.die <= 2 ? 'L' : G.b.die <= 4 ? 'F' : 'D'); break;
      case 'evoke': t = V(n); if (!h.orbs.length || t < 1) break; if (cnt('types', h) === 1) evokeN(h, 0, t, o[2]); else ask(h, 'orb', 'evoke', 1, 1, { v: t, re: o[2] }); break; case 'recur': if (h.orbs.length) run(h, [['evoke', 1, 1]]); break;
      case 'remorbs': t = h.orbs.length; h.orbs = []; for (i = 0; i < t; i++) run(h, n); break; case 'evokeall': t = h.orbs.splice(0); t.forEach(function (x) { evokeOne(h, x); run(h, n); }); break;
      case 'stance': setStance(h, n); break; case 'noplay': h.tn.nop = 1; break; case 'handfree': h.hand.forEach(function (x) { x.free = 1; }); break; case 'nextfree': h.tn.nf = 1; break; case 'twice': h.tn['tw' + n] = (h.tn['tw' + n] || []).concat(o[2]); break; case 'blkkeep': h.fl.bk = 1; break;
      case 'clearany': if (many) ask(h, 'hero', 'clear', 1, 1); else { h.st.weak = 0; h.st.vuln = 0; } break; case 'clearself': h.st.weak = 0; h.st.vuln = 0; break; case 'clearall': G.hs.forEach(function (x) { x.st.weak = 0; x.st.vuln = 0; }); break;
      case 'swaprow': if (many) ask(h, 'hero', 'swap', 0, 1); break; case 'choose': ask(h, 'opt', 'opt', 1, 1, { op: o.slice(1), cx: sub(f) }); break; case 'next0': h.tn.nc = 0; break; case 'retort': alive().forEach(function (x) { t = hitsOn(x, h) * n; if (t) rawHit(x, t); }); break;
      case 'if': if (cond(n, h, c)) run(h, o[2], sub(f)); break; case 'ifelse': run(h, cond(n, h, c) ? o[2] : o[3], sub(f)); break; case 'ifdie': if (G.b.die >= n && G.b.die <= o[2]) run(h, o[3], sub(f)); break; case 'ifkill': if (e && e.dead) run(h, n); break; case 'ifnone': if (!cnt(n === 'A' ? 'atkhand' : 'skillhand', h)) run(h, o[2]); break;
      case 'power': t = V(o[2]); h.pw[n] = (h.pw[n] || 0) + t; if (n === 'bomb') h.pw.bombT = 3; if (n === 'echo') h.tn.ec = 1; fx('buff', hx(h), t, 'power'); break; case 'pots': for (i = 0; i < n; i++) gainPot(); break; case 'setdie': break;
      // round machinery
      case 'reset': resetTurn(h); break; case 'hand5': draw(h, 5 + (own(h, 'gale-cloak') ? 1 : 0) + (h.pw.learn || 0)); if (G.b) fx('turn', hx(h), G.b.turn); break; case 'die': G.b.die = G.lucky ? 6 : ri(6) + 1; G.lucky = 0; fx('die', '', G.b.die); G.b.dw = dieMoves().length ? 1 : 0; break; case 'plans': G.b.die = 0; alive().forEach(plan); break; case 'faces': alive().forEach(function (e) { if (e.intent && e.intent.die) setInt(e); }); alive().forEach(function (x) { var cf = FD(x).conf, t = cf && foeHero(x); if (t) t.tn.nc = cf[Math.floor((G.b.die - 1) / 2)]; }); break; case 'facing': facing(h); break; case 'face': face(h, n); break; case 'sot': sot(h); break; case 'dierel': dieRel(h); break; case 'again': again(h, n, o[2]); break; case 'eot': eot(h); break; case 'eot2': eot2(h); break; case 'loop': t = h.orbs.filter(function (q) { return q.k !== 'D'; }); if (n < 1 || !t.length) break; if (n > 1) run(h, [['loop', n - 1]]); if (t.every(function (q) { return q.k === t[0].k; })) orbEnd(h, t[0]); else ask(h, 'orb', 'loop', 1, 1, { v: 0 }); break; case 'ptick': poisonTick(); break; case 'next': h.done = 1; nextTurn(); break; case 'foes': foesTurn(); break;
      default: xop(h, o, f);
    }
  }
  // the last elite: every hero turns to one of the two (two heroes each at most) and feels it at once
  function facing(h) {
    var op = []; alive().forEach(function (e) { var k = FD(e).facing; if (k && G.hs.filter(function (x) { return x.face === k; }).length < 2) op.push([['face', k]]); }); if (op.length === 1 && G.hs.length === 1 && alive().filter(function (e) { return FD(e).facing; }).length === 1) op.push([['face', '-']]);
    if (op.length === 1) run(h, op[0]); else if (op.length) ask(h, 'opt', 'opt', 1, 1, { op: op });
  }
  function face(h, k) { h.face = k; if (k === 'P') { addJunk(h, 'burn', 2, 'disc'); fx('add', hx(h), 2, 'Burn'); return; } if (k !== 'S') return; var e = alive().filter(function (x) { return FD(x).facing === 'S'; })[0]; if (!e) return; if (e.i === 0) h.en = Math.max(0, h.en - 1); else if (e.i === 1) h.tn.nod = 1; else h.fl.zero = 1; }
  function sub(f) { return { t: f.t, X: f.X, c: f.c, sa: 1, paid: f.paid }; }
  function glory(h, card) { return card && h.pw.glory && /-defend$/.test(card.id) ? h.pw.glory : 0; }
  // how many hits this foe is about to land on this hero
  function hitsOn(x, h) { var it = x.intent; if (!it || !it.atk || (it.guard && !(x.blk > 0))) return 0; var me = isBoss(x) || foeHero(x) === h; if (it.face) return h.face === FD(x).facing ? it.hits || 1 : 0; return (it.all || me ? it.hits || 1 : 0) + (it.then && (it.then.all || me) ? 1 : 0); }
  function atk0(h) { return { weak: st(h, 'weak') > 0, vt: {}, any: 0 }; }
  function shivHit(h, e, up) { if (!e || e.dead) return; var k = ATK, at = ATK = atk0(h); at.sh = 1; h.tn.atk++; h.tn.shivs = (h.tn.shivs || 0) + 1; if (h.tn.shivs >= 7) goal('shiv7'); hitEnemy(h, e, 1, null, { shiv: 1, up: up }); ATK = k; endAtk(h, at); check(); }
  function healH(h, n) { if (h.dead) return; var m = own(h, 'pain-mark') ? Math.min(6, h.mhp) : h.mhp, a = Math.min(n, Math.max(0, m - h.hp)); h.hp += a; if (a) fx('heal', hx(h), a); return a; }
  function evokeN(h, i, n, again) { var o = h.orbs.splice(i, 1)[0]; if (again) run(h, [['chan', o.k]]); while (n--) evokeOne(h, o); }
  function topCard(h) { if (!h.draw.length && h.disc.length) { h.draw = shuffle(h.disc); h.disc = []; reshuf(h); } return h.draw.pop(); }
  function choose(i) {
    var p = G.b.pk, h = G.hs[p.h], a = src(p), x;
    if (i < 0) { G.b.pk = null; if (p.k === 'draw') { shuffle(h.draw); reshuf(h); } return; } x = a[i]; p.n++; var end = p.n >= p.max, op = null;
    if (p.act === 'aim') { G.b.pk = null; G.b.stk[G.b.stk.length - 1].t = i; return; } if (p.act === 'shiv') { G.b.pk = null; shivHit(h, x, p.up); return; }
    if (p.act === 'op') { G.b.pk = null; var inC = cardFrame(); run(h, [p.op1], { t: i, c: p.c, a: p.op1[0] === 'dmg' && !inC ? atk0(h) : undefined, sa: inC ? 1 : 0 }); return; }
    if (p.k === 'hero') { G.b.pk = null; if (p.act === 'blk') gain(x, p.v, p.cd && x === h); else if (p.act === 'str') gainStr(x, p.v); else if (p.act === 'draw') draw(x, p.v); else if (p.act === 'nrg') gainEn(x, p.v); else if (p.act === 'heal') healH(x, p.v); else if (p.act === 'clear') { x.st.weak = 0; x.st.vuln = 0; } else if (p.act === 'swap') { var r = x.row; x.row = h.row; h.row = r; alive().forEach(function (e) { if (e.intent) e.intent.tg = G.hs.indexOf(foeHero(e)); }); } return; }
    if (p.k === 'orb') { G.b.pk = null; if (p.act === 'loop') orbEnd(h, h.orbs[i]); else evokeN(h, i, p.v, p.re); return; } if (p.k === 'opt') { G.b.pk = null; run(p.own ? G.hs[p.own[i]] : h, p.op[i], p.cx); return; }
    if (p.act === 'keep') { x.kp = 1; if (end) G.b.pk = null; return; }
    a.splice(i, 1); if (end) G.b.pk = null;
    if (p.act === 'disc') { toDisc(h, x, 1); op = p.per; } else if (p.act === 'exh') { exhaust(h, x); op = p.per; } else if (p.act === 'top') h.draw.push(x); else if (p.act === 'recycle') { var e = eff(x); exhaust(h, x); if (e.cost === 'X') gainEn(h, h.en); else if (e.cost > 0) gainEn(h, e.cost); }
    else if (p.act === 'fetch') { if (p.k === 'draw' && end) { shuffle(h.draw); reshuf(h); } if (p.to === 'top') h.draw.push(x); else if (p.to === 'play2') playFree(h, x, 0, 1); else { if (p.to === 'free') x.free = 1; if (p.to === 'keep') x.kp = 1; h.hand.push(x); } }
    if (op) run(h, op); if (G.b && G.b.pk && !src(p).some(function (y, j) { return okPick(p, j); })) G.b.pk = null;
  }
