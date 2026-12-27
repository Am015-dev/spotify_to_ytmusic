/* The questions cards, guides and champions ask, on the table: which button says what, which place is lit. Everything else of a decision is drawn by tab2.js, desk.js and battle.js;
   this file only wraps them (loaded after troops.js). Rules: effects.js. */
(function () {
  var own = /^(htab|gsep|gshow|tq|cbq|eopt|epick|eplay|gboth|sp|keep|tok|htrust|gvlay|gvdrop|gvagain|gvmore)$/, old = { label: SIMPLE.label, tg: T2.targets, pend: T2.pendTg, btl: T2.battleTg, chips: PH.chips, say: PH.say, why: PH.why, tap: T2.tapRegion, play: T2.play, kind: T2.kindOf, row: TR.heroRow, march: TR.march };
  var eff = function () { return G && G.pend && G.pend.h === 'effect' ? G.pend.d : null; };
  SIMPLE.label = function (o) {
    var m = o.m, c = m.c && CARD[m.c], ku = G && (G.sg && SUI.label(m) || G.gv && GUI.label(m) || G.sp && KUI.label(m) || G.pp && PPL.label(m)); if (ku) return ku;
    if (m.t === 'htab') return ['Use ' + c.n, c.tab === 'mail' ? 'another tile is drawn instead' : 'the tile is 1 weaker', null]; if (m.t === 'eplay') return ['Play ' + c.n, 'costs no die', null]; if (own.test(m.t)) return [m.w, '', m.rid || null];
    if (m.a === 'cult') return m.k === 'all' ? ['Raise the Cult', '1 skutatos in each of its towns', 'corvel'] : ['Arm the tower', '2 skutatoi become cataphracts', 'corvel']; if (m.a === 'dropt') return ['End ' + c.n, m.lamp ? 'costs this die and a Lamp' : UI.side === 'G' ? 'costs this die and 2 cards' : 'costs this die', null];
    if (m.a === 'dip' && m.h) return ['Call ' + NATIONS[m.n].n, CHARS[m.h].short + ' may use any die', null];
    return old.label(o);
  };
  T2.kindOf = function (m) { return m.a === 'cult' ? 'raise' : m.a === 'dropt' || KUI.extra(m) || PPL.extra(m) || GUI.extra(m) || m.a === 'bomb' ? 'skip' : old.kind(m); };
  T2.targets = function () {   // a lifted die: what a champion adds, and cards on the table it can end
    var tg = old.tg.call(T2), me = T2.me(); if (!G || G.pend || G.phase !== 'act' || T2.sel < 0 || T2.lamp || T2.from || !T2.myTurn() || SIMPLE.pending || T2.auto()) return tg; var f = G.dice[me][T2.sel];
    validMoves(G).forEach(function (m) { if (m.t !== 'die' || m.i !== T2.sel || f === 'W' && m.as && m.as !== T2.as && !T2.all()) return; if (m.a === 'cult' && (tg.kind === 'raise' || T2.all()) || m.a === 'dropt' || KUI.extra(m) || PPL.extra(m) || GUI.extra(m) || m.a === 'bomb') { var L = SIMPLE.label({ m: m }); tg.btok.push({ m: m, w: L[0], s: L[1], ico: m.a === 'cult' ? 'army' : 'event' }); } });
    return tg;
  };
  var sepx = function (d) { return d && d.cur && d.cur.o === 'sepx' ? d.cur : null; };
  T2.pendTg = function (tg, ms, p) {
    var d = eff(), op = sepx(d);
    if (p.h === 'sep' && p.d.cs) { ms.forEach(function (m) { T2.addR(tg, m.to, m, 'go'); }); return tg; }   // the one who leaves is already named
    if (op) {   // a companion or a whole group, beside the Relic or on the map: the lit figures go together
      var cs = G.F.road < 0 ? companions(G) : [], map = op.map ? compOnMap(G) : []; if (!cs.length || T2.cm && map.indexOf(T2.cm) >= 0) { if (!T2.cm || map.indexOf(T2.cm) < 0) T2.cm = map.length === 1 ? map[0] : null; } else T2.cm = null;
      if (T2.cm) { var g = TR.heroes(map.filter(function (c) { return G.C[c] === G.C[T2.cm]; }), [T2.cm]); sepxTo(G, op, g, G.C[g[0]]).forEach(function (r) { if (r !== G.C[g[0]]) T2.addR(tg, r, { t: 'cm', c: g[0], cs: g.slice(), to: r }, 'go'); }); }
      else if (cs.length && T2.side !== 'map') { var h = TR.heroes(cs, [cs.filter(function (c) { return c !== G.F.guide; })[0] || cs[0]]); sepxTo(G, op, h, 'F').forEach(function (r) { T2.addR(tg, r, { t: 'sep', cs: h.slice(), to: r }, 'go'); }); }
      else map.forEach(function (c) { T2.addR(tg, G.C[c], { t: 'pickcm', c: c }, 'from'); });
      if (cs.length && map.length && !T2.cm) tg.swap = T2.side === 'map' ? 'Somebody beside the Relic' : 'A companion on the map'; return tg;
    }
    var one = null, rest = ms.filter(function (m) { return !own.test(m.t); }), mine = ms.filter(function (m) { return own.test(m.t); }), kinds = [];
    if (d) { rest.forEach(function (m) { if (m.t === 'erec' && kinds.indexOf(m.k) < 0) kinds.push(m.k); }); one = kinds.length > 1 && rest.every(function (m) { return m.t !== 'erec' || m.rid === rest[0].rid; }) ? rest.filter(function (m) { return m.t === 'erec'; }) : null;   // one place, two kinds of troops: one tap says which
      if (one) { one.forEach(function (m) { T2.addR(tg, m.rid, m, 'rec'); }); rest = rest.filter(function (m) { return m.t !== 'erec'; }); kinds = []; }
      if (kinds.length > 1) { if (kinds.indexOf(T2.recK) < 0) T2.recK = kinds.indexOf('e') >= 0 ? 'e' : kinds[0]; rest = rest.filter(function (m) { return m.t !== 'erec' || m.k === T2.recK; }); } if (rest.some(function (m) { return m.t === 'cm'; })) T2.cm = rest.filter(function (m) { return m.t === 'cm'; })[0].c; }
    var btok = tg.btok.length, rk = T2.recK; tg = old.pend.call(T2, tg, rest, p); if (d) { T2.recK = rk; tg.btok.length = btok; tg.recK = kinds.length > 1 ? ['r', 'e', 'l'].filter(function (k) { return kinds.indexOf(k) >= 0; }) : []; }
    if (one) one.forEach(function (m) { tg.btok.push({ m: m, w: { r: 'A skutatos', e: 'A cataphract' }[m.k], s: 'joins at ' + rn(m.rid) + (m.k === 'e' ? ', takes 2 hits' : ''), ico: 'army' }); });
    if (T2.epr && !mine.some(function (m) { return m.rid === T2.epr; })) T2.epr = null;
    mine.forEach(function (m) { if (m.rid && !T2.epr) { T2.addR(tg, m.rid, m, 'go'); return; } if (m.rid && m.rid !== T2.epr) return; var L = SIMPLE.label({ m: m }); tg.btok.push({ m: m, w: L[0], s: L[1], ico: 'event' }); });
    return tg;
  };
  T2.battleTg = function (tg, ms) { tg = old.btl.call(T2, tg, ms); ms.forEach(function (m) { if (m.t === 'cbq' || m.t === 'deed') tg.btok.push({ m: m, w: m.w, ico: 'event' }); }); return tg; };
  T2.BPRICE.cbq = function (B, n, o) { return { t: o.m.w, s: '' }; };
  T2.tapRegion = function (rid) {
    var a = (T2.tg && T2.tg.r[rid]) || []; if (G.pend && a.length && a[0].m.t === 'eopt') { if (a.length > 1) { T2.epr = rid; T2.sfx('lift'); render(); } else T2.play(a[0].m); return true; } return old.tap.call(T2, rid); };
  T2.play = function (m, it) { T2.epr = null; T2.side = null; return old.play.call(T2, m, it); };
  TR.heroRow = function () { if (!sepx(eff()) || !T2.myTurn() || SIMPLE.pending || !TR.hl || TR.hl.length < 2 || T2.side === 'map' && !T2.cm) return old.row(); return TR.hl.map(function (c) { return { c: c, k: 'hero', on: TR.hs.indexOf(c) >= 0 }; }); };
  TR.march = function () {   // a march ordered by a card: any part of the army may go
    var sp = T2.split, d = eff(); if (!sp || !sp.length || !d) return old.march(); var m = sp[0], key = ['c', G.turn, G.log.length, m.from, m.to].join(); if (TR.key === key) return TR.cur; TR.key = key;
    var s = G.pend.side, a = partFor(G, G.A[m.from], m.to), cs = charsAt(G, m.from, s).filter(function (c) { return CHARS[c].lv > 0; });
    return TR.cur = { from: m.from, to: m.to, f: TR.figs(a, cs).concat(TR.ppl(m.from, m.to)), ok: function (u, c) { return cardMarchOK(G, { from: m.from, to: m.to, u: u, cs: c }); }, go: function (u, c) { var o = TR.cur, p = o && TR.pp(o); T2.play(Object.assign({ t: 'mv', from: m.from, to: m.to, u: u, cs: c }, p ? { pp: p } : {})); } };
  };
  PH.clear = function (q) {   // a finger here meets the map: in view, and not beside one of the round buttons that float over it
    var V = PH.view(); if (q[0] < V.l + 12 || q[0] > V.r - 12 || q[1] < V.t + 12 || q[1] > V.b - 8) return false; return ![].some.call(document.querySelectorAll('#app button'), function (e) { var r = e.getBoundingClientRect(); return r.width && r.top < V.b - 4 && r.bottom > V.t && q[0] > r.left - 26 && q[0] < r.right + 26 && q[1] > r.top - 26 && q[1] < r.bottom + 26; });
  };
  var seen = function (tg) {   // a question whose lit places are all out of sight brings the nearest of them to the middle, once
    var rs = Object.keys(tg.r || {}), on = function () { return T2.myTurn() && !SIMPLE.pending && G.pend && !(G.pend.d && G.pend.d.n > 0) && !PH.pick; }; if (!rs.length || !on()) return; var k = [G.turn, G.log.length, eff() ? eff().i : T2.sel, tg.kind, rs.length, T2.cm, T2.from].join(); if (seen.k === k || PH.wide()) return;
    setTimeout(function () { if (seen.k === k || !on() || DIR.busy() || !MV.k) return; seen.k = k; var V = PH.view(), at = function (r) { return [MV.tx + REG[r].x * MV.k, MV.ty + REG[r].y * MV.k]; }, c = [(V.l + V.r) / 2, (V.t + V.b) / 2]; if (rs.some(function (r) { var q = at(r); return PH.clear(q); })) return;
      rs.sort(function (a, b) { var p = at(a), q = at(b); return Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(q[0] - c[0], q[1] - c[1]); }); var cam = PH.cam(rs.slice(0, 1), .5, Math.max(PH.minK(), PH.read() * .82), PH.read() * 1.25); if (cam) { DIR.closeDecide(); DIR.glide(cam, 380, 'look', function () { DIR.openDecide(); }); } }, 600);
  };
  PH.chips = function () { var o = askChips.call(PH); if (G && G.pp) o = PPL.chips(o); if (G && G.gv) o = GUI.chips(o); if (G && G.sp) o = KUI.chips(o); return fold(o); };
  var list = function (h, p, x) {
    T2.sfx('knock'); T2.zoom('<div class="scard dkwin stq kpq"><h3>' + h + '</h3><p>' + p + '</p><div class="strow two">' + x.map(function (e, i) { return '<button type="button" class="stb" data-q="' + i + '"><b>' + e.t + '</b><small>' + e.s + '</small></button>'; }).join('') + '</div></div>', null);
    var z = document.getElementById('t2zoom'); z.onclick = function (ev) { var b = ev.target.closest('[data-q]'); if (b) { ev.stopPropagation(); z.onclick = null; T2.zoomClose(); x[+b.dataset.q].go(); } };
  };
  var fold = function (o) {   // the phone: orders of one die that have no place on the map stand in one low row, so that cards, heroes and nations stay in reach below
    if (PH.wide() || !G) return o; var eng = o.filter(function (e) { return e.id === 'kt' || e.id === 'kc'; });
    if (eng.length === 2) { var on = eng[0].on ? eng[0] : eng[1].on ? eng[1] : null; return o.filter(function (e) { return eng.indexOf(e) < 0; }).concat({ id: 'eng', t: on ? on.t : 'A siege engine', s: on ? on.s : 'Tower or catapult', on: !!on, go: function () { list('Which engine?', 'It is built at a siege of yours.', eng); } }); }
    var dr = G.pend && G.pend.h === 'gvdrop'; if (!dr && (G.pend || G.phase !== 'act' || T2.sel < 0 || !T2.all())) return o; var x = o.filter(function (e) { return e.id !== 'aside'; }); if (dr ? x.length < 5 : !x.length || x.length === o.length) return o; if (x.length === 1) { x[0].s = ''; return o; }
    return o.filter(function (e) { return e.id === 'aside'; }).concat({ id: 'more', t: dr ? 'Put one die away' : 'Special orders', s: '', gold: dr, go: function () { list(dr ? 'Which die goes?' : 'Special orders', dr ? 'It is out for this round. You keep the others.' : 'What else this die can do.', x); } });
  };
  var askChips = function () {
    var p = G && G.pend, zz = seen(T2.tg || {}), mine = p && T2.myTurn() && !SIMPLE.pending && !T2.auto() && !PH.pick && !T2.split, tg = T2.tg || {}, out;
    if (mine && p.h === 'damage') { var ms = validMoves(G), x = ms.filter(function (m) { return own.test(m.t); }), rest = ms.filter(function (m) { return !own.test(m.t); }), v = validMoves; if (!x.length) return old.chips.call(PH); validMoves = function () { return rest; }; try { out = old.chips.call(PH); } finally { validMoves = v; } return x.map(function (m) { var L = SIMPLE.label({ m: m }); return PH.of(m, L[0], L[1] ? PH.cap1(L[1]) : ''); }).concat(out); }
    if (p || !mine && !(tg.btok || []).length) { out = old.chips.call(PH); if (mine && eff()) { out.forEach(function (o) { var k = /^k([rel])$/.exec(o.id || ''); if (k) { o.t = { r: 'A skutatos', e: 'A cataphract', l: 'A strategos' }[k[1]]; o.s = { r: 'Foot soldier', e: 'Armoured, takes 2 hits', l: 'Rolls misses again' }[k[1]]; } if (o.id === 'done') o.t = G.pend.d.cur.o === 'maskgo' ? 'They stay here' : 'No more'; }); if (mine && eff() && G.pend.d.cur.o === 'maskgo') out = out.filter(function (o) { return o.id !== 'other'; });   // only one army may go
        if (tg.swap) out.push({ id: 'swap', t: tg.swap, quiet: 1, go: function () { T2.side = T2.side === 'map' ? null : 'map'; T2.sfx('knock'); render(); } }); if (T2.epr) out.push({ id: 'epr', t: 'Another place', quiet: 1, go: function () { T2.epr = null; T2.sfx('knock'); render(); } }); } return out; }
    out = old.chips.call(PH); if (T2.sel >= 0) (tg.btok || []).slice(0, G.pp || G.gv || G.sg ? 7 : G.sp ? 4 : 2).forEach(function (o) { out.push(PH.of(o.m, o.w, PH.cap1(o.s || ''))); }); return out;
  };
  var ASK = { sepx: 'Touch who goes, then tap a lit place', rec: 'Tap a lit place: they gather there', polpick: 'Which nation wakes? Tap a lit capital', eagles: 'Which army do the eagles strike?', roost: 'Where do the Wraiths flee to?', upgrade: 'Which nation arms a cataphract?', hitroll: 'Tap the army that is struck', songs: 'Tap the army that hears them', attack: 'Tap a lit army, then whom it attacks', forge: 'Tap where a cataphract is armed', crow: 'Which nation loses heart?', loseone: 'You lose one figure of this nation: tap where', frost: 'Where is the Relic driven to?', strike: 'What do the Wraiths do?', eyes: 'Which die goes to the Watch?', command: 'What does the Marshal order?', wretchgo: 'The Wretch knows a way', freecard: 'You may play one more character card', legion: 'Tap where the drowned legion rises', flee: 'You must flee: tap where to', leave: 'Who leaves the Relic?', drawafter: 'Which deck do you draw from?', follow: 'Who joins them? Tap a town', pay: 'Choose a card to give up' };
  PH.say = function (o0) {
    var p = G && G.pend, B, k; if (p && T2.myTurn() && !SIMPLE.pending && !T2.auto() && !(DIR.cap && DIR.on()) && !PH.pick && !T2.split) {
      if (k = p.h === 'effect' && p.d.cur && { mask: 'Tap the army the rider joins', maskgo: T2.from ? 'Tap where they march or attack' : 'Tap it to march or attack' }[p.d.cur.o]) return k;
      if (G.gv && (k = GUI.say(p))) return k; if (G.sp && (k = KUI.say(p))) return k; if (G.pp && (k = PPL.say(p))) return k; if (p.h === 'tileq') return { staff: 'A watch tile is to be drawn', crows: 'The Watch is about to roll', thing: 'The Relic walks through ' + rn(AT.mine), sorrow: 'What does the Empire lose?' }[p.d.k];
      if (p.h === 'sep' && p.d.cs) return CHARS[p.d.cs[0]].short + ' leaves the Relic. Tap where to';
      if (p.h === 'damage') return (p.d.dmg ? 'Watch tile: ' + p.d.dmg + ' corruption' : 'Watch tile: ' + tileName(p.d.t)) + (p.d.reveal ? ', and the Relic is seen' : ''); 
      if (p.h === 'effect' && p.d.cur) { k = p.d.cur.o; if (k === 'lured') return 'The Relic calls ' + CHARS[p.d.cur.c].short + '. Corruption, or a life?'; if (k === 'leave') return (p.d.cur.n - p.d.got.length) + ' must leave the Relic. Who?'; if (k === 'pay') return 'Give up ' + (p.d.cur.type === 'A' ? 'an army' : 'a character') + ' card'; if (k === 'far' || k === 'ride' || k === 'woses' || k === 'fleet') return T2.from ? 'Tap where they go' : 'Tap the army that goes'; if (ASK[k]) return ASK[k]; }
    } return old.say.call(PH, o0);
  };
  window.cbSay = function (B) { var q = B.q; return q ? { white: 'The Kindled raises his lamp', scouts: 'You slip away before the throw. Where to?', words: 'Whose name do you speak?', dread: 'How much leadership do you spend?', mighty: 'Who strikes the blow?', relent: 'Take hits yourself for a better throw?', blade: 'Your blade finds a minion', fate: 'Whom does the blow remove?', death: 'Somebody may fall to save the others', breath: 'Whom does the wound take?', onslaught: 'Take hits yourself to hit back?', gvcapt: 'Your warlord can lead in place of your card', gvstop: 'Give up your card to cancel his?', doom: 'Despair: spend markers on your 1s?', deedfall: 'A sacrifice: who falls for 2 hits less?' }[q.k] || CB[q.k].t : ''; };
})();
