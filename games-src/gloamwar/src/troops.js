/* Who goes: the figures of an army (or the heroes of a group) lie in a row, a touch leaves one behind. Used when an army marches, attacks with a rearguard,
   moves in after a battle, and when heroes leave the relic or walk together. Any part the rules allow can be chosen. Loaded after desk.js. */
var TR = { cur: null, key: '', hs: [], hkey: '' };
TR.figs = function (a, cs) {   // one entry per figure: leaders and heroes last
  var L = []; natsIn(a).forEach(function (n) { [['r', 0, 'reg'], ['e', 1, 'elite']].forEach(function (k) { for (var i = 0; i < a[n][k[1]]; i++) L.push({ n: n, i: k[1], k: k[2], on: 1 }); }); });
  natsIn(a).forEach(function (n) { for (var i = 0; i < a[n][2]; i++) L.push({ n: n, i: 2, k: 'lead', on: 1 }); }); (cs || []).forEach(function (c) { L.push({ c: c, k: 'hero', on: 1 }); }); return L;
};
TR.ppl = function (from, to) {   // figures of the peoples who may go along
  var L = []; if (G.pp && T2.me() === 'G') ['ships', 'hills', 'spiders'].forEach(function (k) { if (k === 'ships' && !shipOK(to)) return; for (var i = 0; i < Math.min(ppHere(G, k, from), ppCap(k) - ppHere(G, k, to)); i++) L.push({ p: k, k: 'hero', on: 1 }); }); return L;
};
TR.pp = function (o) { var u = null; o.f.forEach(function (f) { if (f.p) { u = u || {}; u[f.p] = (u[f.p] || 0) + (f.on ? 1 : 0); } }); return u;
};
TR.many = function (a, cs) { return units(a) > 1 || leaders(a) + (cs || []).length > 0 && units(a) > 0; };
TR.u = function (o) { var u = {}; o.f.forEach(function (f) { if (f.on && f.n) { (u[f.n] = u[f.n] || [0, 0, 0])[f.i]++; } }); return u; };
TR.cs = function (o) { return o.f.filter(function (f) { return f.on && f.c; }).map(function (f) { return f.c; }); };
TR.word = function (f) { return f.p ? PEOPLE[f.p].n : f.c ? CHARS[f.c].short : ['Foot soldier', 'Rider', f.n === 'pt' ? 'Lamp Wraith' : 'Leader'][f.i] + ', ' + NATIONS[f.n].short; };
TR.pic = function (f) {
  if (f.p) return '<svg viewBox="-24 -62 48 68" aria-hidden="true"><ellipse cy="1" rx="17" ry="5" fill="#7a4a1e"/>' + (window.PC && PC.leader ? '<use href="#fg-lead-' + f.p + '"/>' : icoPath(PEOPLE[f.p].icon, 0, -26, 40, '#7a1e1e')) + '</svg>';
  var side = f.c ? CHARS[f.c].side || 'D' : natSide(f.n), p = f.c ? { t: side === 'G' ? 'minion' : 'hero', c: side === 'G' ? '#8a1c1c' : '#e9e4d6' } : TB.pieces(side, (function () { var x = {}; x[f.n] = [f.i === 0 ? 1 : 0, f.i === 1 ? 1 : 0, f.i === 2 ? 1 : 0]; return x; })()).all[0];
  return '<svg viewBox="-24 -62 48 68" aria-hidden="true"><ellipse cy="1" rx="17" ry="5" fill="' + SIDECOL[side] + '"/><use href="#fg-' + p.t + '" style="color:' + p.c + '"/>' + (f.i === 1 ? '<path d="M-5,-51l5,-8l5,8l-5,6z" fill="#ffcf3f" stroke="#1b130c" stroke-width="1.4"/>' : '') + '</svg>';
};
TR.html = function (F, names) { return F.map(function (f, i) { return '<button type="button" class="trf' + (f.on ? ' on' : '') + '" data-tf="' + i + '" aria-pressed="' + !!f.on + '" aria-label="' + T2.esc(TR.word(f)) + (f.on ? ', goes' : ', stays') + '">' + TR.pic(f) + (names && f.c ? '<b>' + T2.esc(CHARS[f.c].short) + '</b>' : '') + '</button>'; }).join(''); };
// ---------------------------------------------------------------- an army marches: the row lies above the choices at my edge
TR.march = function () {
  var sp = T2.split; if (!sp || !sp.length || !G.pend || G.pend.h !== 'amove') { TR.cur = null; TR.key = ''; return null; }
  var m = sp[0], d = G.pend.d, s = G.pend.side, key = [G.turn, G.log.length, m.from, m.to].join(); if (TR.key === key) return TR.cur; TR.key = key;
  var a = partFor(G, free4(G, m.from, d), m.to), cs = charsAt(G, m.from, s).filter(function (c) { return CHARS[c].lv > 0; });
  return TR.cur = { from: m.from, to: m.to, f: TR.figs(a, cs).concat(TR.ppl(m.from, m.to)), ok: function (u, c) { return okMarch(G, s, { from: m.from, to: m.to, u: u, cs: c }, d); }, go: function (u, c) { var o = TR.cur, p = o && TR.pp(o); T2.play(Object.assign({ t: 'mv', from: m.from, to: m.to, u: u, cs: c }, p ? { pp: p } : {})); } };
};
TR.why = function (o, u, cs) {   // why this part may not go
  if (!units(u)) return 'At least one troop must go'; var th = armyAt(G, o.to, T2.me()) ? units(G.A[o.to]) : 0; if (th + units(u) > 10) return 'Only 10 may stand in ' + rn(o.to) + ', ' + th + ' are there: leave ' + (th + units(u) - 10) + ' behind'; var rest = subArmy(G.A[o.from] || {}, u); if (T2.me() === 'D' && !units(rest) && leaders(rest)) return 'A strategos cannot stay alone';
  var d = G.pend && G.pend.d; return d && d.lead && !leaders(u) && !(cs || []).length ? 'This die needs a strategos or a hero with them' : 'This group may not go there together: leave somebody behind';
};
TR.fit = function (o) {   // the first choice is one that may go: all of them, else as many as the place holds, else without this or that hero
  o.fit = 1; var ok = function () { return o.ok(TR.u(o), TR.cs(o)); }, F = o.f, i, k; if (ok()) return;
  for (i = 0; i < F.length; i++) if (F[i].n && F[i].i < 2) { F[i].on = 0; if (units(TR.u(o)) && ok()) return; } F.forEach(function (f) { f.on = 1; });
  for (i = 0; i < F.length; i++) { F[i].on = 0; if (units(TR.u(o)) && ok()) return; F[i].on = 1; }
};
TR.cnt = function (n, all, l) {   // the figures I see are the troops and their leaders: both are counted
  return (n === all ? (n === 1 ? 'The one troop' : 'All ' + n + ' troops') : n + ' of ' + all + ' troops') + (l ? ' and ' + l + (l === 1 ? ' leader' : ' leaders') : '');
};
TR.chips = function () {
  var o = TR.march(); if (!o) return []; if (!o.fit) TR.fit(o); var u = TR.u(o), cs = TR.cs(o), n = units(u), all = units(G.A[o.from]), ok = o.ok(u, cs), rest = all - n;
  return [{ id: 'trgo', t: TR.cnt(n, all, leaders(u) + cs.length) + ' march', s: ok ? rest ? rest + (rest === 1 ? ' stays' : ' stay') + ' in ' + rn(o.from) : rn(o.from) + (REG[o.from].set ? ' is left empty' : ' is free again') : TR.why(o, u, cs), gold: 1, go: function () { if (ok) o.go(u, cs); else T2.sfx('knock'); } },
    { id: 'trno', t: 'Another place', s: '', quiet: 1, go: function () { T2.split = null; TR.key = ''; T2.sfx('knock'); render(); } }];
};
// ---------------------------------------------------------------- heroes: who leaves the relic, who walks together
TR.heroes = function (list, first) { var key = [G.turn, G.log.length, list.join()].join(); if (TR.hkey !== key) { TR.hkey = key; TR.hs = first.slice(); } TR.hs = TR.hs.filter(function (c) { return list.indexOf(c) >= 0; }); TR.hl = list; return TR.hs; };
TR.heroRow = function () { return G.pend && (G.pend.h === 'sep' || G.pend.h === 'charmove' && T2.me() === 'D') && T2.myTurn() && !SIMPLE.pending && TR.hl && TR.hl.length > 1 ? TR.hl.map(function (c) { return { c: c, k: 'hero', on: TR.hs.indexOf(c) >= 0 }; }) : null; };
TR.names = function (cs) { return cs.map(function (c) { return CHARS[c].short; }).join(', ').replace(/, ([^,]*)$/, ' and $1'); };
// the row at my edge
TR.paint = function (sh) {
  var e = T2.el('dkTroop', 'div', sh), o = T2.split && TR.march(), hr = !o && TR.heroRow(), F = o ? o.f : hr, h = F && !DIR.cur && TR.on() ? TR.html(F, !!hr) : ''; e.hidden = !h; document.body.classList.toggle('trow', !!h);
  if (e._h !== h) { e._h = h; e.innerHTML = h; }
  e.querySelectorAll('[data-tf]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var f = F[+b.getAttribute('data-tf')]; T2.sfx('knock'); if (o) f.on = f.on ? 0 : 1; else { var i = TR.hs.indexOf(f.c); if (i < 0) TR.hs.push(f.c); else if (TR.hs.length > 1) TR.hs.splice(i, 1); } render(); }; });
};
TR.on = function () { return !!(G && !G.win && T2.myTurn()); };
// ---------------------------------------------------------------- in a battle: who attacks, who moves in. A sheet over the field
TR.sheet = function (t, line, a, cs, ok, word, go) {
  var F = TR.figs(a, cs), draw = function () {
    var o = { f: F, from: '' }, u = TR.u(o), c = TR.cs(o), n = units(u), good = n > 0 && ok(u, c);
    T2.zoom('<div class="scard trsheet"><h3>' + T2.esc(t) + '</h3><p>' + T2.esc(line) + '</p><div class="trl">' + TR.html(F) + '</div><button type="button" class="phdo" id="trOk"' + (good ? '' : ' disabled') + '>' + T2.esc(good ? word(n, units(a) - n) : n ? 'They need a strategos or a hero' : 'At least one troop') + '</button></div>', null);
    document.querySelectorAll('#t2zoom [data-tf]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var f = F[+b.getAttribute('data-tf')]; f.on = f.on ? 0 : 1; T2.sfx('knock'); draw(); }; });
    document.getElementById('trOk').onclick = function (e) { e.stopPropagation(); T2.zoomClose(); go(u, c); };
  }; draw();
};
TR.guard = function () {   // before the battle: a rearguard stays out of it
  var o = PH.pick.o, p = o.pre, me = T2.me(), at = p.siege || p.sortie ? p.to : p.from, all = atWarPart(G, (p.sortie ? G.IN : G.A)[at]), hs = charsAt(G, at, me), lead = o.m && o.m.a === 'lattack' || G.pend && G.pend.d && G.pend.d.lead;
  TR.sheet('Who fights?', 'A touch leaves a figure in ' + rn(at) + ' as rearguard. The rearguard cannot fall and does not move in.', all, hs, function (u, c) { return (!lead || leaders(u) || c.length) && (me === 'G' || leaders(u) === leaders(all) || units(u) < units(all)); }, function (n, r) { return r ? n + ' fight, ' + r + (r === 1 ? ' stays' : ' stay') : 'All ' + n + ' fight'; }, function (u, c) {
    var full = units(u) === units(all) && leaders(u) === leaders(all) && c.length === hs.length; o.u = full ? null : u; o.ucs = c; o.pre = Object.assign({}, p, { rear: full ? {} : subArmy(all, u), rearC: full ? [] : hs.filter(function (x) { return c.indexOf(x) < 0; }) }); T2.sfx('lift'); render(); });
};
TR.some = function (B) {   // after the battle: only some move in
  var a = G.A[B.from], hs = charsAt(G, B.from, B.as).filter(function (c) { return CHARS[c].lv > 0 && B.rearC.indexOf(c) < 0; }), r0 = units(B.rear || {});
  TR.sheet('Who moves in?', 'A touch leaves a figure in ' + rn(B.from) + '.', a, hs, function (u) { return B.as === 'G' || leaders(u) === leaders(a) || units(u) < units(a) || r0 > 0; }, function (n, r) { return r ? n + (n === 1 ? ' moves in, ' : ' move in, ') + r + (r === 1 ? ' stays' : ' stay') : 'All ' + n + ' move in'; }, function (u, c) { T2.play({ t: 'adv', u: u, cs: c }); });
};
