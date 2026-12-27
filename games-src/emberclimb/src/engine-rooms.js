  // Part of engine.js (same closure, put in by build.py at /*PART:engine-rooms.js*/): rewards, unlocks, events, shop, rest, leaving a room.
  // ---------- after a fight
  function reveal(k, n, up) { var out = [], gd = 0; while (n-- > 0 && gd++ < 20) { if (!G.rd[k].length) break; var id = G.rd[k].pop(); if (id === 'ticket') { G.rd[k].unshift(id); if (G.rr[k].length) out.push(G.rr[k].pop()); } else out.push(id); } return out; }   // a Gilded Token turns into the top rare card
  function rares(k, n) { var out = []; while (n-- > 0 && G.rr[k].length) out.push(G.rr[k].pop()); return out; }
  function putBack(k, ids) { (ids || []).forEach(function (id) { var d = D.CARDS[id]; if (d.hero === 'n') G.cl.unshift(id); else (d.rar === 'r' ? G.rr : G.rd)[d.hero].unshift(id); }); }
  function spent(h, r) { h.rel.splice(h.rel.indexOf(r), 1); G.relics.splice(G.relics.indexOf(r), 1); G.rk.unshift(r); delete G.ch[r]; }   // a used-up relic goes under the deck
  function addCard(h, id, u) { var t = D.CARDS[id].type, gone = []; h.rel.forEach(function (r) { var d = D.RELICS[r]; if (d.egg === t && !u && canUp({ id: id })) { var l = G.ch[r] == null ? d.n : G.ch[r]; if (l > 0) { G.ch[r] = l - 1; u = 1; if (l === 1) gone.push(r); } } }); gone.forEach(function (r) { spent(h, r); }); var c = mk(id, u); h.deck.push(c); return c; }
  function addCurse(h) { if (own(h, 'good-knot')) return null; var id = G.cd.pop(); if (!id) return null; h.deck.push(mk(id)); return id; }
  function pay(h, n) { if (h.dead) return; h.hp = Math.max(0, h.hp - n); if (!h.hp) { G.lastHit = G.evn && !G.evn.start ? 'ev:' + G.evn.id : 'self'; killHero(h); } }   // HP paid outside a fight; a fallen hero pays no more
  function dropCard(h, i) { var c = h.deck.splice(i, 1)[0], d = D.CARDS[c.id]; if (d.once && d.once.hp) pay(h, -d.once.hp); if (d.rar === 'k') G.cd.unshift(c.id); return c; }
  function canUp(c) { var d = D.CARDS[c.id]; return !c.u && d.up && Object.keys(d.up).length > 0; }
  function canRem(c) { return D.CARDS[c.id].rar !== 'a'; }
  function winBattle() {
    if (pendingSplit()) { var sp = G.b.en.filter(function (e) { return e.dead && FD(e).split && !e.splitDone; })[0]; if (sp && !sp.splitSaid) { sp.splitSaid = 1; fx('splitsoon', ex(sp), FD(sp).split.length * aliveHs().length, sp.id); } return; }
    var hpEnd = G.hs.reduce(function (t, h) { return t + h.hp; }, 0), b = G.b, kind = b.kind, a = G.act, n = G.hs.length, vint = [], up0 = kind === 'e' && G.act >= 2 ? 1 : 0, gold = 0, cards = {}, up = 0, pots = [], relics = null, nrel = n, last = kind === 'b' && !b.xr && (a >= Math.min(G.acts, 4) || (G.asc >= 13 && a === 3 && !G.dbl));
    G.hs.forEach(function (h) { h.deck.forEach(function (c) { if (c.tu) { delete c.u; c.u = 0; delete c.tu; } delete c.free; delete c.kept; delete c.kp; }); });
    aliveHs().forEach(function (h) { var i = G.hs.indexOf(h), r = kind === 'm' ? b.rw[h.row] || b.rw[0] : null, g = kind === 'm' ? r.g : kind === 'e' ? D.ENC.eg[a] : b.xr ? 0 : G.asc >= 10 ? 2 : D.ENC.bg; h.rel.forEach(function (q) { var c = D.RELICS[q].ec; if (!c) return; if (c.heal) healH(h, c.heal); if (c.gold) g += c.gold; if (c.pot && !noPot()) pots.push(drawPot()); }); if (own(h, 'soup-bone') && h.hp < 4) healH(h, 4 - h.hp); if (!noGold(h)) gold += g; if (r && r.p && !noPot()) pots.push(drawPot()); if (last || (r && !r.c)) return; var rare = kind === 'b' && !b.xr;
      if (kind === 'm' && M('old')) { relics = (relics || []).concat(G.rk.splice(-1)); vint.push(i); return; }
      if (M('turn') && !rare) { G.td.push({ h: i, k: 'xform' }); return; } if (M('many')) { G.td.push({ h: i, k: 'deck', rare: rare ? 1 : 0, up: up0, picks: [] }); return; }
      cards[i] = rare ? rares(h.k, 3) : reveal(h.k, 3); });
    goals(b, kind, a); if (M('bleed')) aliveHs().forEach(function (h) { loseHp(h, 1); }); if (G.scr === 'over') return;
    if (M('shift')) aliveHs().forEach(function (h) { var c = h.deck.filter(function (x) { return D.CARDS[x.id].type !== 'C' && canRem(x); }); if (!c.length) return; var x = c[ri(c.length)]; h.deck.splice(h.deck.indexOf(x), 1); var id = reveal(h.k, 1)[0]; if (id) { addCard(h, id); G.msg = D.CARDS[x.id].name + ' became ' + D.CARDS[id].name + '.'; } });
    if (vint.length) nrel = vint.length; if (kind === 'e') { up = up0; relics = G.rk.splice(-n); if (b.burn) { G.keys.e = 1; } } if (kind === 'b' && !last) { relics = b.xr ? G.rk.splice(-n) : G.bk.splice(-(n === 1 ? 3 : n + 1)); }
    if (kind === 'b') { G.bw = (G.bw || 0) + 1; if (!b.xr) G.top = a; } G.gold += gold; G.rw = { gold: gold, cards: cards, up: up, pots: pots.filter(Boolean), relics: relics, boss: kind === 'b' && !b.xr ? 1 : 0, took: {}, nrel: nrel, key: b.burn ? 'e' : '' }; if (vint.length) { G.rw.to = vint; G.rw.vint = 1; } Object.defineProperty(G.rw, 'hpEnd', { value: hpEnd, configurable: true });   /* for the fight rating only: not saved */ ATK = null; G.scr = 'reward'; G.b = null; resetCombat(); openTd();
  }
  // the unlock sheet: 1 box per boss beaten + 1 for every hero, own boxes first (1, 3, 4), then colourless (3), then the finale (5)
  var BOX = [1, 4, 8];
  function boxes(log, g) {
    log = JSON.parse(JSON.stringify(log || {})); log.b = log.b || {}; var n = (g.bw || 0) + 1;
    g.hs.forEach(function (h) { for (var i = 0; i < n; i++) { if ((log.b[h.k] | 0) < 8) log.b[h.k] = (log.b[h.k] | 0) + 1; else if ((log.c | 0) < 3) log.c = (log.c | 0) + 1; else if ((log.f | 0) < 5) log.f = (log.f | 0) + 1; } });
    if ((g.top | 0) >= (g.hs.length > 1 ? 2 : 3) && (g.asc | 0) >= (log.asc | 0)) log.asc = Math.min(13, (g.asc | 0) + 1); return log;
  }
  function lockOf(log) { log = log || {}; var o = { c: (log.c | 0) >= 3, f: (log.f | 0) >= 5 }; ['w', 's', 'a', 'm'].forEach(function (k) { var x = (log.b || {})[k] | 0; o[k] = BOX.filter(function (q) { return x >= q; }).length; }); return o; }
  function gainRelic(id, hi) {
    if (!id || has(id)) return ''; var h = G.hs[hi || 0], d = D.RELICS[id]; h.rel.push(id); G.relics.push(id); fx('relic', hx(h), 0, id); if (d.cap && h.hp > d.cap) h.hp = d.cap; var say = d.now ? grant(hi || 0, Object.assign({}, d.now)) : ''; if (d.now && d.rar === 'c') spent(h, id); return say;
  }
  // ---------- gifts and prices outside fights: relics, blessings, events. Choices wait in G.td
  function grant(hi, d) {
    var h = G.hs[hi], say = [], nm = function (id) { return D.CARDS[id].name; }, td = function (o) { G.td.push(Object.assign({ h: hi }, o)); }, i, x, k = h.k; if (h.dead) return '';
    if (d.gold) { x = d.gold > 0 && noGold(h) ? 0 : Math.max(-G.gold, d.gold); G.gold += x; say.push((x >= 0 ? '+' : '') + x + ' gold.'); } if (d.allgold) { say.push('-' + G.gold + ' gold.'); G.gold = 0; }
    if (d.full) { x = healH(h, 99) || 0; say.push('+' + x + ' HP.'); } if (d.heal) { x = healH(h, d.heal) || 0; say.push('+' + x + ' HP.'); } if (d.hp) { x = -d.hp + (d.hpp ? (G.evn.ch || []).filter(function (c) { return c === 0; }).length - 1 : 0); say.push('-' + x + ' HP.'); pay(h, x); if (h.dead) return say.join(' '); }
    if (d.giverelic) { x = myRel(h); d = Object.assign({}, d, { lose: x[ri(x.length)] }); }
    if (d.lose) { x = d.lose; if (D.RELICS[x]) { h.rel.splice(h.rel.indexOf(x), 1); G.relics.splice(G.relics.indexOf(x), 1); G.rk.unshift(x); if (G.evn) G.evn.sold = D.RELICS[x].p; } else { G.pots.splice(G.pots.indexOf(x), 1); potBack(x); } say.push('Gave ' + (D.RELICS[x] || D.POTIONS[x]).name + '.'); }
    if (d.price && !noGold(h)) { G.gold += G.evn.sold || 0; say.push('+' + (G.evn.sold || 0) + ' gold.'); }
    if (d.trade) { x = G.hs[d.trade[2]]; G.rk.splice(G.rk.indexOf(d.trade[0]), 1); G.relics.push(d.trade[0]); x.rel.splice(x.rel.indexOf(d.trade[1]), 1, d.trade[0]); h.rel.push(d.trade[1]); say.push('Swapped ' + D.RELICS[d.trade[0]].name + ' for ' + D.RELICS[d.trade[1]].name + '.'); }
    for (i = 0; i < (d.relic || 0); i++) { x = G.rk.pop(); if (x) { say.push('Relic: ' + D.RELICS[x].name + ' (' + D.RELICS[x].t + ')'); if (G.evn) (G.evn.gr = G.evn.gr || []).push(x); gainRelic(x, hi); } } for (i = 0; i < (d.curse || 0); i++) { x = addCurse(h); say.push(x ? 'Curse: ' + nm(x) + '.' : 'The Good Knot takes the Curse.'); if (x && G.evn) (G.evn.got = G.evn.got || []).push(x); }
    for (i = 0; i < (d.pot || 0); i++) { x = gainPot(); say.push(x ? 'Potion: ' + D.POTIONS[x].name + '.' : 'No room for a potion.'); } for (i = 0; i < (d.rnd || 0); i++) { x = reveal(k, 1)[0]; if (x) { addCard(h, x); say.push('Gained ' + nm(x) + '.'); if (G.evn) (G.evn.got = G.evn.got || []).push(x); } } if (d.rnd1r) { x = rares(k, 1)[0]; if (x) { addCard(h, x); say.push('Gained ' + nm(x) + '.'); if (G.evn) (G.evn.got = G.evn.got || []).push(x); } }
    if (d.rupg) { x = shuffle(h.deck.filter(canUp)).slice(0, d.rupg); x.forEach(function (c) { c.u = 1; say.push('Upgraded ' + nm(c.id) + '.'); }); }
    if (d.decurse) { x = h.deck.filter(function (c) { return D.CARDS[c.id].type === 'C' && canRem(c); }); x.forEach(function (c) { dropCard(h, h.deck.indexOf(c)); }); say.push(x.length ? x.length + ' Curse' + (x.length > 1 ? 's' : '') + ' gone.' : 'You had no Curse.'); }
    [[d.upgs, 'strike'], [d.upgd, 'defend']].forEach(function (q) { var c = q[0] && h.deck.filter(function (y) { return y.id === k + '-' + q[1] && !y.u; })[0]; if (c) { c.u = 1; say.push(nm(c.id) + ' is now ' + nm(c.id) + '+.'); } });
    if (d.rems) { x = h.deck.filter(function (c) { return c.id === k + '-strike'; })[0]; if (x) { h.deck.splice(h.deck.indexOf(x), 1); say.push('Removed ' + nm(x.id) + '.'); } }
    for (i = 0; i < (d.card || 0); i++) td(cardTd()); for (i = 0; i < (d.ucard || 0); i++) td(cardTd(1)); if (d.lib) td({ k: 'card', n: 5 }); if (d.rare) td(M('many') ? { k: 'deck', rare: 1, picks: [] } : { k: 'rare', n: 3 }); if (d.rare5) td({ k: 'rare', n: 5 }); for (i = 0; i < (d.cless || 0); i++) td({ k: 'cless' }); for (i = 0; i < (d.upg || 0); i++) td({ k: 'upg', flt: d.flt }); for (i = 0; i < (d.rem || 0); i++) td({ k: 'rem', bon: d.bon }); if (d.remu) td({ k: 'rem', ur: 1 }); if (d.fall) td({ k: 'rem', only: shuffle(h.deck.slice()).slice(0, 3).map(function (c) { return c.uid; }) }); if (d.ocard) { if (!G.rd[d.ocard]) { G.rd[d.ocard] = pool(d.ocard, 0); G.rr[d.ocard] = pool(d.ocard, 1); } td({ k: 'card', from: d.ocard }); } if (d.swapc != null) td({ k: 'give', to: d.swapc }); for (i = 0; i < (d.xform || 0); i++) td({ k: 'xform' });
    if (G.evn && (d.fight || d.shop || d.fly)) G.evn.nx = d.fight || (d.shop ? 'shop' : 'fly'); openTd(); return say.join(' ');
  }
  function openTd() {   // the first waiting choice lays its cards on the table; choices with nothing to choose fall away
    while (G.td.length) { var t = G.td[0], h = G.hs[t.h]; if (t.ids || t.k === 'deck') return; if (t.k === 'card') t.ids = reveal(t.from || h.k, t.n || 3); else if (t.k === 'rare') t.ids = rares(h.k, t.n); else if (t.k === 'cless') t.ids = G.cl.splice(-3); if (t.ids ? t.ids.length : h.deck.some(function (c) { return tdOk(t, c); })) return; G.td.shift(); }
  }
  function tdOk(t, c) { var d = D.CARDS[c.id]; return t.k === 'upg' ? canUp(c) && (!t.flt || d.type === t.flt) : t.k === 'rem' ? canRem(c) && !(t.only && t.only.indexOf(c.uid) < 0) && !(t.ur && !/^[ur]$/.test(d.rar)) : t.k === 'give' ? canRem(c) : d.type !== 'C' && canRem(c); }
  function doTd(mv) {
    if (G.td[0].k === 'deck' && !G.td[0].ids) { pickDeck(G.td[0], mv.i); openTd(); if (!G.td.length && G.evn) evNext(); return; }
    var t = G.td.shift(), h = G.hs[t.h], nm = function (id) { return D.CARDS[id].name; }, s = '', note = function (x) { if (G.evn) (G.evn.out = G.evn.out || []).push(x); };
    if (t.ids) { if (mv.i >= 0) { addCard(h, t.ids[mv.i], t.up); s = 'Gained ' + nm(t.ids[mv.i]) + '.'; if (G.evn) (G.evn.got = G.evn.got || []).push(t.ids[mv.i]); } putBack(h.k, t.ids.filter(function (x, i) { return i !== mv.i; })); }
    else if (mv.i >= 0) { var c = h.deck[mv.i]; if (t.k === 'upg') { c.u = 1; s = 'Upgraded ' + nm(c.id) + '.'; } else if (t.k === 'rem') { dropCard(h, mv.i); s = 'Removed ' + nm(c.id) + '.'; if (t.bon) { var bd = D.CARDS[c.id], bh = bd.rar === 'u' ? healH(h, 3) : bd.rar === 'r' ? healH(h, 99) : 0; if (bh) s += ' +' + bh + ' HP.'; if (bd.type === 'C') { pay(h, 1); s += ' -1 HP.'; } if (h.dead) return; } }
      else if (t.k === 'give') { if (t.got == null) G.td.unshift({ k: 'give', h: t.to, to: t.h, got: c.uid }); else { var q = G.hs[t.to], gi = q.deck.map(function (y) { return y.uid; }).indexOf(t.got), gc = q.deck[gi]; q.deck[gi] = c; h.deck[mv.i] = gc; s = 'Swapped ' + nm(gc.id) + ' and ' + nm(c.id) + '.'; } } else { h.deck.splice(mv.i, 1); var id = reveal(h.k, 1)[0]; if (id) { addCard(h, id); s = 'Transformed ' + nm(c.id) + ' into ' + nm(id) + '.'; if (G.evn) (G.evn.got = G.evn.got || []).push(id); } } }
    if (s) note(s); openTd(); if (!G.td.length && G.evn) evNext();
  }
  // ---------- rooms
  function enterNode(id) {
    G.hs.forEach(function (h) { h.used = {}; });
    var n = G.map[id]; if (G.at >= 0 && !G.fly && G.map[G.at].nx.indexOf(id) < 0) { G.ch['feather-boots'] = (G.ch['feather-boots'] == null ? 3 : G.ch['feather-boots']) - 1; if (!G.ch['feather-boots']) spent(G.hs.filter(function (h) { return own(h, 'feather-boots'); })[0], 'feather-boots'); } G.fly = 0; n.vis = 1; delete n.hid; G.at = id; G.floor = n.f;
    if (n.t === 'm' || n.t === 'e' || n.t === 'b') startBattle(n.t, { burn: n.burn }); else if (n.t === 'r') { G.rest = { todo: aliveHs().map(function (h) { return G.hs.indexOf(h); }) }; G.scr = 'rest'; }
    else if (n.t === 't') { G.rw = { gold: 0, cards: {}, pots: [], relics: G.rk.splice(-G.hs.length), took: {}, treasure: 1, nrel: G.hs.length }; G.scr = 'reward'; } else if (n.t === 's') genShop(); else { var ed = G.ed[G.act], ev, t = 0; if (!ed || !ed.length) ed = G.ed[G.act] = evDeck(G.act); do { ev = ed.pop(); ed.unshift(ev); } while (/!$/.test(ev) && !G.evs && t++ < 20); G.evs = 1; aliveHs().forEach(function (h) { if (own(h, 'spore-jar') && !noGold(h)) { G.gold += 2; rel(h, 'spore-jar'); fx('gold', 'p', 2); } }); openEv(ev.replace('!', '')); }
  }
  function openEv(id) { G.evn = { id: id, who: 0, res: null, out: [], ch: [] }; G.scr = 'event'; evTurn(); }
  function myRel(h) { return h.rel.filter(function (r) { return D.RELICS[r].rar === 'c'; }); }
  function evTurn() { var e = G.evn, h = G.hs[e.who], r = h && myRel(h); if (h) e.rr = r.length ? r[ri(r.length)] : null; }   // one card draws a relic of yours before you choose
  function evNext() {
    var e = G.evn; if (e.sub) return; if (e.start) { if (e.phase !== 2) return; e.who++; if (e.who < e.bl.length) { bless(); return; } e.res = e.out.join(' ') || 'Good luck.'; return; }
    if (!e.act) return; e.act = 0; e.who++; while (e.who < G.hs.length && G.hs[e.who].dead) e.who++; if (e.who >= G.hs.length || e.nx || D.EVENTS[e.id].party) e.res = e.out.join(' ') || (e.nx ? { fly: 'Take any higher room.', shop: 'The wares are on the table.' }[e.nx] || 'They draw their blades.' : 'Nothing changed.'); else evTurn();
  }
  function bless() { var e = G.evn, b = D.BLESS[e.bl[e.who]], s; e.phase = 1; s = grant(e.who, b.red.do); if (s) e.out.push(s); }   // the red gift first, then one of three
  function evOpts() {
    var e = G.evn, h = G.hs[e.who], out = []; if (e.sub) return e.sub; if (e.start) return D.BLESS[e.bl[e.who]].o;
    D.EVENTS[e.id].o.forEach(function (o, i) {
      var add = function (x) { out.push(Object.assign({}, o, { b: i }, x || {})); };
      if (o.others) G.hs.forEach(function (x, j) { if (x !== h && !x.dead) add({ t: o.t + ' ' + D.H[x.k].name.split(' ')[0], to: j, 'do': o.need ? {} : { swapc: j }, ask: o.need ? 'relic' : 0 }); });
      else if (o.oc) Object.keys(D.H).forEach(function (k) { if (k !== h.k && !D.H[k].box) add({ t: o.t + ' ' + D.H[k].role.split(' ')[1], 'do': { ocard: k } }); });
      else if (o.rr) { if (e.rr) add({ t: o.t + ' ' + D.RELICS[e.rr].name + ': another relic', 'do': { lose: e.rr, relic: 1 } }); } else if (o.need !== 'stuck' || evOk(o)) add();
    }); return out;
  }
  function evOk(o) {
    var e = G.evn, h = G.hs[e.who], c = o.need; if (!e.start && !e.sub && D.EVENTS[e.id].uniq && e.ch && e.ch.indexOf(o.b) >= 0) return false; if (o.to != null && o.ask && !myRel(G.hs[o.to]).length) return false;
    return !c || (c === 'gold' ? G.gold >= o.cost : c === 'relic' ? myRel(h).length > 0 : c === 'pot' ? G.pots.length > 0 : c === 'ur' ? h.deck.some(function (x) { return tdOk({ k: 'rem', ur: 1 }, x); }) : c === 'mask' ? has('red-scarf') : c === 'stuck' ? !D.EVENTS[e.id].o.some(function (x) { return x.need !== 'stuck' && evOk(x); }) : true);
  }
  // o.ask / o.after: one button per thing that can be given; with one thing only it is given at once
  function gives(what, h, f) { var a = what === 'pot' ? G.pots.filter(function (x, i, b) { return b.indexOf(x) === i; }) : myRel(h); return a.map(function (id) { return Object.assign({ t: 'Give ' + (what === 'pot' ? D.POTIONS : D.RELICS)[id].name }, f(id)); }); }
  function evOpt(i) {
    var e = G.evn, o = dieChange(Object.assign({}, evOpts()[i])), h = G.hs[e.who], s, who = !e.start && D.EVENTS[e.id].party ? aliveHs().map(function (x) { return G.hs.indexOf(x); }) : [e.who], give = function (d) { who.forEach(function (j) { if (G.scr !== 'event') return; s = grant(j, d); if (s) e.out.push(s); }); };
    if (o.ask) {
      var L = gives(o.ask, h, function (id) { return Object.assign({}, o, { ask: 0, need: 0, t: 'Give ' + (o.ask === 'pot' ? D.POTIONS : D.RELICS)[id].name, pre: { lose: id } }, o.to != null ? { back: o.to, to: null, gave: id } : {}); }); if (L.length > 1) { e.sub = L; return; } o = L[0];
    }
    e.sub = null; e.act = 1; if (e.start) e.phase = 2; else if (o.b != null) e.ch = (e.ch || []).concat(o.b); G.lastHit = 'self';
    if (o.cost) { G.gold -= o.cost; e.out.push('-' + o.cost + ' gold.'); } if (o.pre) give(o.pre);
    if (o.back != null) { e.sub = gives('relic', G.hs[o.back], function (id) { return { t: D.H[G.hs[o.back].k].name.split(' ')[0] + ' gives ' + D.RELICS[id].name, 'do': { trade: [o.gave, id, o.back] } }; }); return; }
    if (G.scr !== 'event') return; give(o['do'] || {});
    if (o.roll && G.scr === 'event') { var v = o.dv || ri(6) + 1, dc = dieSub(o, v); if (dc.length > 1 && !o.dk) { fx('die', 'p', v); e.roll = v; e.sub = dc; return; } var d = o.roll[v - 1], n0 = e.out.length; fx('die', 'p', v); e.roll = v; if (d.one) { s = grant(poorest(), d.one); if (s) e.out.push(s); } else if (d.more) e.sub = [o, { t: 'Leave', 'do': {} }]; else give(d); e.out.splice(n0, 0, 'Rolled ' + v + (e.out.length > n0 ? ':' : ': nothing.')); }
    if (G.scr !== 'event') return; if (o.after) { L = gives(o.after, h, function (id) { return { 'do': { lose: id } }; }); if (L.length) e.sub = L; }
    if (o.two) e.sub = D.EVENTS[e.id].o.filter(function (x, j) { return j !== o.b; }).map(function (x) { return Object.assign({}, x, { two: 0 }); }).concat({ t: 'Enough', 'do': {} });
    if (!G.td.length) evNext();
  }
  // what may change a die at an event: the once-a-room relics and the Fortune Die. The first line keeps the number
  function dieSub(o, v) {
    var out = [], add = function (t, x) { out.push(Object.assign({}, o, { t: t, b: null, cost: 0, pre: 0, 'do': {}, need: 0, ask: 0, dv: v }, x)); }; add('Keep the ' + v, { dk: 1 });
    G.hs.forEach(function (h, i) { if (!h.dead) h.rel.forEach(function (r) { var k = D.RELICS[r].room; if (k && !(h.used || {})[r]) add(D.RELICS[r].name + (k === 'reroll' ? ': roll again' : ': make it ' + (k === 'up' ? v % 6 + 1 : (v + 4) % 6 + 1)), { dr: r, dh: i }); }); });
    if (G.pots.indexOf('fortune-die') >= 0) for (var n = 1; n < 7; n++) if (n !== v) add(D.POTIONS['fortune-die'].name + ': make it ' + n, { dn: n }); return out;
  }
  function dieChange(o) {
    if (o.dn) { potBack(G.pots.splice(G.pots.indexOf('fortune-die'), 1)[0]); o.dv = o.dn; } else if (o.dr) { var h = G.hs[o.dh], k = D.RELICS[o.dr].room; (h.used = h.used || {})[o.dr] = 1; rel(h, o.dr); o.dv = k === 'up' ? o.dv % 6 + 1 : k === 'down' ? (o.dv + 4) % 6 + 1 : ri(6) + 1; } delete o.dn; delete o.dr; return o;
  }
  function poorest() { var b = 0; G.hs.forEach(function (h, i) { if (!h.dead && (G.hs[b].dead || h.rel.length < G.hs[b].rel.length)) b = i; }); return b; }   // "one player": the hero with the fewest relics
  function genShop(who) {
    var it = [], P = { c: 2, u: 3, r: 6 }; aliveHs().forEach(function (h) { if (who && who.indexOf(G.hs.indexOf(h)) < 0) return; reveal(h.k, 3).forEach(function (id) { it.push({ t: 'card', id: id, h: G.hs.indexOf(h), p: P[D.CARDS[id].rar], sold: 0 }); }); }); G.cl.splice(-3).forEach(function (id) { it.push({ t: 'card', id: id, p: P[D.CARDS[id].rar], sold: 0 }); });
    [topRelic(), topRelic(), topRelic()].filter(Boolean).forEach(function (r, j) { it.push({ t: 'relic', id: r, p: D.RELICS[r].p - (j ? 0 : 1), sold: 0 }); }); for (var j = 0; j < 3; j++) { var p = drawPot(); if (p) it.push({ t: 'pot', id: p, p: D.POTIONS[p].p, sold: 0 }); }
    G.shop = { items: it, rm: G.asc >= 8 ? 4 : 3, removed: 0, remh: who ? G.hs.map(function (h, i) { return i; }).filter(function (i) { return who.indexOf(i) < 0; }) : [], who: who ? who[0] : 0 }; G.scr = 'shop';
  }
  function leaveNode() {
    var e = G.evn, r = G.rw, s = G.shop, bossRoom = G.at >= 0 && G.map[G.at].t === 'b'; if (e && e.start) { G.evn = null; G.scr = 'map'; return; }
    if (r) { Object.keys(r.cards).forEach(function (hi) { if (!r.took['c' + hi]) putBack(G.hs[hi].k, r.cards[hi]); }); (r.relics || []).forEach(function (id, i) { if (!r.took['r' + i]) (D.RELICS[id].rar === 'b' ? G.bk : G.rk).unshift(id); }); r.pots.forEach(function (p, i) { if (!r.took['p' + i]) potBack(p); }); } if (s) s.items.forEach(function (x) { if (x.sold) return; if (x.t === 'card') putBack(null, [x.id]); else if (x.t === 'relic') G.rk.unshift(x.id); else potBack(x.id); });
    if (e && !e.start && M('cruel')) { aliveHs().forEach(function (h) { G.lastHit = 'ev:' + e.id; loseHp(h, 2); }); if (G.scr === 'over') return; }
    G.rw = null; G.shop = null; G.evn = null; G.rest = null; G.scr = 'map'; if (e && e.nx) { if (e.nx === 'shop') genShop(); else if (e.nx === 'fly') G.fly = 1; else if (e.nx === 'b1') { var b1 = D.ENC.b[1]; startBattle('b', { id: b1[ri(3)], xr: 1 }); } else startBattle(e.nx); return; }
    if (bossRoom && (r || !e)) {
      if (G.asc >= 13 && G.act === 3 && !G.dbl) { G.dbl = 1; var ob = bossPool(3).filter(function (x) { return x !== G.boss; }); G.boss = ob[ri(ob.length)]; startBattle('b'); return; }
      if (G.act < G.acts && !G.hs.some(function (h) { return h.dead; }) && !(G.act === 3 && G.k4 && !allKeys())) { G.act++; G.hs.forEach(function (h) { if (G.asc >= 6) healH(h, 4); else healH(h, 99); }); startAct(); return; } G.scr = 'over'; G.won = 1;
    }
  }
  function allKeys() { return G.keys.r && G.keys.s && G.keys.e; }
