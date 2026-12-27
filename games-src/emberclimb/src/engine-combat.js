  // Part of engine.js (same closure, put in by build.py at /*PART:engine-combat.js*/): tokens, Block, HP loss, hits, orbs, stances, numbers that depend on the table.
  // ---------- combat helpers
  function alive() { return G.b ? G.b.en.filter(function (e) { return !e.dead; }) : []; }
  function aliveHs() { return G.hs.filter(function (h) { return !h.dead; }); }
  function rowH(r) { return G.hs.filter(function (h) { return h.row === r; })[0]; }
  function foeHero(e) { var n = G.hs.length, h = rowH(e.row % n); if (h && !h.dead) return h; for (var d = 1; d < n; d++) { h = rowH(e.row % n + d); if (h && !h.dead) return h; } for (d = 1; d < n; d++) { h = rowH(e.row % n - d); if (h && !h.dead) return h; } return aliveHs()[0]; }   // a fallen hero's foes turn to the next row
  function rowOf(e) { return alive().filter(function (t) { return isBoss(t) || (e && !isBoss(e) ? t.row === e.row : t.row === bestRow()); }); }
  function bestRow() { var s = {}, b = 0, n = -1; alive().forEach(function (e) { if (!isBoss(e)) s[e.row] = (s[e.row] || 0) + 1; }); Object.keys(s).forEach(function (r) { if (s[r] > n) { n = s[r]; b = +r; } }); return b; }
  function st(o, k) { return o.st[k] || 0; }
  function addSt(o, k, n) {
    if (!(n > 0)) return; o.st[k] = (o.st[k] || 0) + n; if ((k === 'vuln' || k === 'weak') && o.st[k] > CAP.deb) o.st[k] = CAP.deb; if (k === 'str' && o.k && o.st[k] > CAP.str) o.st[k] = CAP.str;
  }
  // a hero puts tokens on a foe (Weak, Vulnerable, Poison): the powers that watch it
  function token(h, e, k, n) {
    if (!e || e.dead || !(n > 0) || (k === 'weak' && FD(e).wall && !e.wd)) return; if (k === 'poison') { var t = 0; alive().forEach(function (x) { t += st(x, 'poison'); }); n = Math.min(n, CAP.poison - t); if (n <= 0) return; e.st.poison = st(e, 'poison') + n; if (t + n >= CAP.poison) goal('poison30'); } else { t = st(e, k); addSt(e, k, n); n = st(e, k) - t; if (n <= 0) return; }
    fx('debuff', ex(e), n, k); if (h.pw.distract && !h.tn.dis) { h.tn.dis = 1; after(h, [['blk', h.pw.distract]]); } if (h.pw.cruel) after(h, [['rawat', G.b.en.indexOf(e), h.pw.cruel * n]]);
  }
  function gain(h, n, card) {
    if (!(n > 0) || h.dead) return; if (card && h.pw.footwork) n += h.pw.footwork; var b0 = h.blk; h.blk = Math.min(CAP.blk, h.blk + n); if (h.blk >= CAP.blk) goal('blk20'); fx('blk', hx(h), n); if (h.pw.jugg && h.blk > b0) after(h, [['foe', ['raw', h.pw.jugg]]]);
  }
  function gainEn(h, n) { h.en = Math.max(h.en, Math.min(CAP.en, h.en + n)); fx('buff', hx(h), n, 'nrg'); }
  // tokens taken from another character follow their rules and share one limit: the Shiv and Miracle tokens are one supply for the whole table, as Poison is
  function held(k) { return G.hs.reduce(function (a, x) { return a + (x[k] || 0); }, 0); }
  function gainMir(h, n) { h.mir += Math.max(0, Math.min(n, CAP.mir - held('mir'))); fx('buff', hx(h), n, 'mir'); }
  function gainStr(h, n, temp) { var s0 = st(h, 'str'); addSt(h, 'str', n); if (st(h, 'str') >= CAP.str) goal('str8'); if (temp) h.sT += st(h, 'str') - s0; fx('buff', hx(h), n, 'str'); }
  function draw(h, n) {
    if (h.tn.nod) return []; var got = [];
    for (var i = 0; i < n; i++) {
      if (!h.draw.length) { if (!h.disc.length) break; h.draw = shuffle(h.disc); h.disc = []; reshuf(h); if (G.scr !== 'battle') return got; }
      var c = h.draw.pop(), d = D.CARDS[c.id]; h.hand.push(c); got.push(c); if (c.id === 'slimed' && h.en > 0 && alive().some(function (e) { return FD(e)['void'] && e.mode; })) { h.en--; h.hand.pop(); exhaust(h, c); continue; }
      if (d.type === 'X' || d.type === 'C') { if (h.pw.scar && d.type === 'X') after(h, [['draw', h.pw.scar]]); if (h.pw.firebreath) after(h, [aim(['rawrow', h.pw.firebreath])]); if (d.type === 'C' && own(h, 'hex-doll')) after(h, [['relfx', 'hex-doll'], ['strT', 1]]); }
    }
    return got;
  }
  function reshuf(h) { fx('shuf', hx(h), 0); if (own(h, 'red-skull') && !h.fl.rs) { h.fl.rs = 1; after(h, [['relfx', 'red-skull'], ['str', 1]]); } if (h.pw.cuts) after(h, [aim(['rawrow', h.pw.cuts])]); }
  function rel(h, id) { fx('rel', hx(h), 0, id); }
  function exhaust(h, c) {
    if (D.CARDS[c.id].type !== 'X') h.exh.push(c); var e = eff(c);   // Dazed, Burn and Slimed go back to their own decks, not to the Exhaust pile
    if (h.pw.nopain) after(h, [['blk', h.pw.nopain]]); if (h.pw.darkbond) after(h, [['draw', h.pw.darkbond]]); if (h.pw.pyredance) after(h, [aim(['rawrow', h.pw.pyredance])]); if (e.ox) after(h, e.ox);
  }
  function toDisc(h, c, byCard) { h.disc.push(c); if (!byCard) return; h.tn.disc++; var e = eff(c); if (h.pw.afterimg && !h.tn.ai) { h.tn.ai = 1; after(h, [['blk', h.pw.afterimg]]); } if (e.od) { if (e.fl.indexOf('x') >= 0) { h.disc.pop(); exhaust(h, c); } after(h, e.od); } }
  // the box holds 10 Daze and 36 two-sided Status cards (Burn on one side, Slime on the other): with none left the effect is ignored
  function junkLeft(id) { var k = id === 'dazed' ? ['dazed'] : ['burn', 'slimed'], n = 0; G.hs.forEach(function (h) { [h.draw, h.hand, h.disc].forEach(function (a) { (a || []).forEach(function (c) { if (k.indexOf(c.id) >= 0) n++; }); }); }); return (id === 'dazed' ? CAP.daze : CAP.status) - n; }
  function addJunk(h, id, n, where) { for (var i = 0; i < n; i++) { if (/^(dazed|burn|slimed)$/.test(id) && junkLeft(id) < 1) return; var c = mk(id); if (where === 'top') h.draw.push(c); else if (where === 'hand') h.hand.push(c); else h.disc.push(c); } }
  function loseHp(h, n, why) {   // HP loss after Block: caps, shields and the sprite in the jar
    if (n <= 0 || h.dead) return 0; if (h.pw.buffer) { h.pw.buffer--; if (!h.pw.buffer) delete h.pw.buffer; fx('buff', hx(h), 1, 'buffer'); return 0; }
    if (h.pw.wraith || h.tn.gh) { n = Math.min(n, Math.max(0, 1 - (h.rl || 0))); if (n <= 0) return 0; } h.rl = (h.rl || 0) + n;
    h.hp -= n; h.fl.lost = 1; fx('hp', hx(h), n); if (h.hp <= 0) { h.hp = 0; killHero(h, why); } return n;
  }
  function hurtHero(h, n, ignoreBlk) { if (n <= 0 || h.dead) return 0; if (!ignoreBlk) { var a = Math.min(h.blk, n); h.blk -= a; n -= a; } return loseHp(h, n); }
  function killHero(h) {
    var fi = G.pots.indexOf('bottled-fairy'); if (fi >= 0) { potBack(G.pots.splice(fi, 1)[0]); h.hp = Math.min(2, h.mhp); fx('revive', hx(h), h.hp); return; }
    h.dead = 1; h.hand = []; fx('dead', hx(h), 0);
    if (G.lastStand && G.b && G.b.kind === 'b' && aliveHs().length) { if (G.b.cur === G.hs.indexOf(h) && G.b.ph === 'p') { h.done = 1; if (!G.b.ending) nextTurn(); } return; }   // optional rule: the others fight on
    G.killer = G.lastHit || 'self'; G.killIn = G.b ? G.b.kind : ''; G.scr = 'over'; G.won = 0; G.b = null; G.td = []; ATK = null;
  }
  // one hit: base + Strength + Wrath, then Weak -1 (floor 0), then Vulnerable x2; a Weak attacker on a Vulnerable target: neither applies
  function why(base, plus, weak, vul) { var p = plus.slice(); if (weak && vul) p.push('Weak and Vulnerable cancel'); else { if (weak) p.push('-1 Weak'); if (vul) p.push('doubled by Vulnerable'); } return p.length ? [Math.max(0, base)].concat(p).join(', ') : ''; }
  function hitCalc(d, weak, vul) { if (!(weak && vul)) { if (weak) d -= 1; d = Math.max(0, d); if (vul) d *= 2; } return Math.max(0, d); }
  function plusses(h, card, o) {
    var p = [], s = st(h, 'str'), t = 0, add = function (n, w) { if (n) { t += n; p.push((n > 0 ? '+' : '') + n + ' ' + w); } }; o = o || {};
    add(s * (o.sm || 1), 'Strength'); if (h.stance === 'w') add(1 + (h.pw.fury || 0), 'Wrath'); if (o.shiv) { add(h.pw.keen || 0, 'Keen Edge'); add(o.up || 0, 'Empty the Coat'); }
    if (h.tn.ox && card) add(1, 'Red Ox'); if (card && /-strike$/.test(card.id) && D.CARDS[card.id].rar === 's') { if (own(h, 'straw-man')) add(1, 'Straw Man'); add(h.pw.glory || 0, 'Moment of Glory'); add(h.pw.blade || 0, 'Blade of Light'); } if (own(h, 'wrist-blade') && (o.shiv || (card && card.paid === 0))) add(1, 'Wrist Blade');
    return { n: t, p: p };
  }
  function hitEnemy(h, e, base, card, o) {
    if (!e || e.dead || !G.b || G.scr !== 'battle') return 0; var ei = G.b.en.indexOf(e), d = FD(e);
    var weak = ATK ? ATK.weak : st(h, 'weak') > 0, vul; if (ATK) { ATK.any = 1; if (ATK.vt[ei] == null) ATK.vt[ei] = st(e, 'vuln') > 0; vul = ATK.vt[ei]; } else vul = st(e, 'vuln') > 0;
    var pl = plusses(h, card, o); if (d.soft) { pl.n++; pl.p.push('+1 it is slow'); } var n = h.fl.zero ? 0 : hitCalc(base + pl.n, weak, vul), y = h.fl.zero ? 'the shield stops all your damage' : why(base, pl.p, weak, vul); if (d.fly && n > 1) { n = 1; y = 'it flies: 1 at most'; }
    var a = Math.min(e.blk, n), real = n - a; e.blk -= a;
    real = foeLose(e, real, n, a, y, a > 0 && real === 0 ? 'blocked' : st(h, 'str') > 0 ? 'str' : '', 1); if (h.pw.envenom && !e.dead) after(h, [['tokat', ei, 'poison', h.pw.envenom]]); return real;   // per hit, blocked or not
  }
  // a foe loses HP: walls, half-gone foes, curl, rage, death and rebirth. Returns the HP lost
  function foeLose(e, real, n, a, y, x, hit) {
    if (e.hp <= 0) return 0;   // a boss that will rise when this card is done: the rest of the card is wasted
    var d = FD(e); if (e.faint) { real = 0; y = 'it is half gone'; } if (d.wall && !e.wd) { var w = Math.round((ascv(d) || d).wall * G.hs.length * (G.ehp || 100) / 100); if (e.hp - real < w) { real = Math.max(0, e.hp - w); y = 'its shell holds'; } }
    fx('dmg', ex(e), n, x || '', a, y); if (real <= 0) return 0;
    real = Math.min(real, e.hp); e.hp -= real; if (d.shift) { var sh = foeHero(e); if (sh) gain(sh, real); if (G.scr !== 'battle' || e.dead) return real; } if (e.hp <= 0) killE(e); else { if (d.curl && !e.curled) { e.curled = 1; after(G.hs[0], [['curl', G.b.en.indexOf(e)]]); } if (hit && d.react && ATK) ATK.re = 1; if (hit && d.rage) { addSt(e, 'str', 1); fx('buff', ex(e), 1, 'str'); } } return real;
  }
  function rawHit(e, n) { if (!e || e.dead || !(n > 0) || G.scr !== 'battle' || (G.b.cur >= 0 && G.hs[G.b.cur].fl.zero && G.b.ph === 'p')) return; var a = Math.min(e.blk, n); e.blk -= a; foeLose(e, n - a, n, a, '', ''); check(); }   // damage that is not a hit: orbs, powers, potions
  function rawRow(n, e) { rowOf(e).forEach(function (t) { rawHit(t, n); }); }
  // the second life of a boss: at once, or (late) as a new card at the start of the next round
  function rise(e) {
    var d = FD(e), v = ascv(d) || {}, h0 = d.heal0; e.hp = (v.h0 || h0.hp) * (d.pp ? G.hs.length : 1); if (G.ehp !== 100) e.hp = Math.max(1, Math.round(e.hp * G.ehp / 100)); e.mhp = Math.max(e.hp, h0.late ? e.hp : e.mhp); if (h0.late) { e.st = {}; e.blk = 0; if (v.powStr) addSt(e, 'str', Math.max.apply(null, G.hs.map(function (h) { return Object.keys(h.pw).length; }))); }
    if (h0.clr) { e.st.vuln = 0; e.st.weak = 0; } if (h0.str) addSt(e, 'str', h0.str); e.dead = 0; e.late = 0; if (d.pat2) { e.mode = 1; e.i = -1; e.sp = null; plan(e); } fx('rise', ex(e), e.hp, h0.say);
  }
  function killE(e) {
    var d = FD(e), h0 = d.heal0; e.hp = 0;
    if (h0 && !e.h0) { e.h0 = 1; if (h0.late) { e.dead = 1; e.late = 1; fx('rise', ex(e), 0, 'falls, but something stirs'); return; } if (cardFrame()) after(G.hs[0], [['rise', G.b.en.indexOf(e)]]); else rise(e); return; }
    e.dead = 1; if (e.id === 'fading-giant') goal('giant'); fx('kill', ex(e), 0); if (d.deathVuln) { var h = foeHero(e); if (h) { addSt(h, 'vuln', d.deathVuln); fx('debuff', hx(h), d.deathVuln, 'vuln'); } }
    alive().forEach(function (x) { if (FD(x).fury === e.id && x.row === e.row && !x.mode) { x.mode = 1; x.i = -1; addSt(x, 'str', 1); fx('buff', ex(x), 1, 'str'); plan(x); } }); if (e.corpse) { var n = e.corpse, r = e.row; e.corpse = 0; alive().forEach(function (t) { if (t.row === r || isBoss(t)) rawHit(t, n); }); }
  }
  function lowest() { return alive().filter(function (e, i, a) { return e.hp > 0 || a.length === 1; }).sort(function (a, b) { return a.hp + a.blk - b.hp - b.blk; })[0]; }
  function check() { if (G.scr === 'battle' && G.b && !alive().length) winBattle(); }
  // ---------- orbs: Lightning 1 at the end of the turn, 2 evoked; Frost 1 and 1 Block; Dark 3 evoked, +1 per Power in play
  function slots(h) { return (h.k === 'a' ? 3 : own(h, 'prism-shard') ? 2 : 0) + (h.pw.slots || 0); }
  // a card of the Automaton's orbs or the Monk's stances in another hero's deck brings the special relic
  function borrows(h, c) { var d = D.CARDS[c.id]; return d.hero !== h.k && (d.hero === 'a' && /"(chan|chanX|chandie|storm)"/.test(JSON.stringify([d.ops, d.up])) || d.hero === 'm' && /"stance"/.test(JSON.stringify([d.ops, d.up]))); }
  function shards() { G.hs.forEach(function (h) { if (!own(h, 'prism-shard') && h.deck.some(function (c) { return borrows(h, c); })) { h.rel.push('prism-shard'); fx('relic', hx(h), 0, 'prism-shard'); } }); }
  function chan(h, k) {
    var n = 0; G.hs.forEach(function (x) { x.orbs.forEach(function (o) { if (o.k === k) n++; }); });
    if (slots(h) < 1) return; if (h.orbs.length >= slots(h)) { run(h, [['evoke', 1], ['chan', k]]); return; } if (n >= CAP.orb[k]) return; h.orbs.push({ k: k, v: k === 'D' ? darkV(h) : 0 }); fx('orb', hx(h), 0, k);
  }
  function darkV(h) { return 3 + Object.keys(h.pw).length + (h.pw.evokeup || 0) + (h.pw.darkup || 0); }
  function evokeOne(h, o) {
    var up = h.pw.evokeup || 0; fx('evoke', hx(h), 0, o.k);
    if (o.k === 'F') gain(h, 1 + up); else if (o.k === 'L' && h.pw.electro) rawRow(2 + up); else if (alive().length === 1) rawHit(alive()[0], o.k === 'L' ? 2 + up : darkV(h)); else if (alive().length) run(h, [['foe', ['raw', o.k === 'L' ? 2 + up : darkV(h)]]]);
  }
  function orbEnd(h, o) { if (o.k === 'F') gain(h, 1 + (h.pw.orbeot || 0)); else if (o.k === 'L' && alive().length) { var n = 1 + (h.pw.orbeot || 0) + (h.pw.staticd || 0); if (h.pw.electro) rawRow(n); else if (alive().length === 1) rawHit(alive()[0], n); else run(h, [['foe', ['raw', n]]]); } }   // end of turn: the player aims, as in the book
  function setStance(h, s) {
    if (h.stance === s) return; if (h.stance === 'c') gainEn(h, 2); h.stance = s; h.tn.sw = 1; fx('stance', hx(h), 0, s);
    if (h.pw.mental) after(h, [['blk', h.pw.mental]]); if (s === 'w' && h.pw.rush && !h.tn.ru) { h.tn.ru = 1; after(h, [['draw', h.pw.rush]]); }
  }
  // ---------- numbers that depend on the table
  function val(v, h, e, X, c) { if (typeof v === 'number') return v; return (v.n || 0) + (v.m == null ? 1 : v.m) * cnt(v.k, h, e, X, c); }
  function cost0(h, c) { var e = eff(c); return e.fl.indexOf('u') < 0 && e.cost !== 'X' && cost(h, c) === 0; }
  function cnt(k, h, e, X, c) {
    var top = h.disc[h.disc.length - 1], T = function (t) { return h.hand.filter(function (x) { return D.CARDS[x.id].type === t; }).length; }, O = function (t) { return h.orbs.filter(function (o) { return o.k === t; }).length; };
    switch (k) {
      case 'blk': return h.blk; case 'exh': return h.exh.length; case 'atkhand': return T('A'); case 'skillhand': return T('S'); case 'strikes': return h.hand.filter(function (x) { return D.CARDS[x.id].strike; }).length; case 'shivyes': return h.shiv > 0 ? 1 : 0;
      case 'full': return e && e.hp === e.mhp ? 1 : 0; case 'poisoned': return e && st(e, 'poison') ? 1 : 0; case 'wptok': return e ? st(e, 'weak') + st(e, 'poison') : 0; case 'orbs': return h.orbs.length; case 'types': return (O('L') ? 1 : 0) + (O('F') ? 1 : 0) + (O('D') ? 1 : 0); case 'turn1': return G.b.turn === 1 ? 1 : 0; case 'rich': return G.gold >= 10 ? 1 : 0; case 'foes': return alive().filter(function (x) { return hitsOn(x, h); }).length; case 'frost': return O('F'); case 'light': return O('L');
      case 'gear': return h.gear | 0; case 'flame': return h.flm | 0; case 'claws': return h.claws | 0; case 'slimes': return h.hand.filter(function (x) { return x.id === 'slimed'; }).length; case 'mir': return h.mir; case 'x': return X || 0; case 'top0': return top && cost0(h, top) ? 1 : 0; case 'wrath': return h.stance === 'w' ? 1 : 0; case 'switched': return h.tn.sw ? 1 : 0; case 'ret': return c && c.kept ? 1 : 0; case 'othert': return h.hand.filter(function (x) { return eff(x).fl.indexOf('t') >= 0; }).length; case 'hand': return h.hand.length; case 'atk': return Math.max(0, h.tn.atk - 1);
    } return 0;
  }
  function cond(k, h, c) { return ({ shiv: h.shiv > 0, disc: h.tn.disc > 0, wrath: h.stance === 'w', calm: h.stance === 'c', ret: !!(c && c.kept), switched: h.tn.sw > 0, first: h.tn.cards === 1, orbs3: h.orbs.length >= 3, top0: !!cnt('top0', h), flames3: (h.flm | 0) >= 3, cursed: h.deck.some(function (x) { return D.CARDS[x.id].type === 'C'; }) })[k]; }
