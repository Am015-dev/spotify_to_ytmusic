// play.js: one game at the table (PDG). engine.js decides everything; this file plays its events one after the other, asks the rivals and takes my touches.
window.PDG = (function () { 'use strict';
  var E = PancakeDerby, W = PDW, D = PDD, $ = function (s) { return document.querySelector(s); }, KEY = 'pancake-derby-game-v1', G = null, cfg = null, sum = [], gen = 0, my = false, busy = false, seen = [], told = 0, quiet = 0, undo = null;
  function store(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.v === 1 && s.G.phase === 'play' ? s : null; } catch (e) { return null; } }
  function save() { if (G.phase === 'play') store({ G: G, cfg: cfg, sum: sum }); else store(null); }
  var alive = function (g) { if (g !== gen) throw 'left'; };
  async function rest(ms, g) { await TB.wait(ms / 1000); alive(g); }
  function pop(t, p, cls) { document.querySelectorAll('.pop').forEach(function (o) { o.remove(); }); var e = document.createElement('b'); e.className = 'pop ' + (cls || ''); e.textContent = t; $('#pops').appendChild(e); var h = e.offsetWidth / 2 + 8; e.style.left = Math.max(h, Math.min(innerWidth - h, p[0])) + 'px'; e.style.top = Math.max(40, p[1]) + 'px'; setTimeout(function () { e.remove(); }, 1500); }
  function beside() { var a = TB.at(16), b = TB.at(8); return [(a[0] + b[0]) / 2, a[1] + (b[1] - a[1]) * .62]; }   // every bubble comes in the same place, the free middle of the pan, one after the other
  function mid(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function place(s) { return mid(s ? document.querySelector('[data-seat="' + s + '"]') || $('#seats') : $('[data-seat="0"]')); }
  function fly(from, to, html) { var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = html; $('#pops').appendChild(e); var f = function (p, k) { return 'translate(' + (p[0] - 24) + 'px,' + (p[1] - 29) + 'px) scale(' + k + ')'; }, ms = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 430 / TB.speed; if (!e.animate) { e.remove(); return Promise.resolve(); } return e.animate([{ transform: f(from, 1) }, { transform: f([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 30], 1.15), offset: .5 }, { transform: f(to, .6) }], { duration: ms, easing: 'ease-in-out' }).finished.then(function () { e.remove(); }, function () { e.remove(); }); }
  function lead(T) { return E.rank(T)[0]; }

  // ---- the events of one action, one after the other ----
  async function show(ev, was, g) {
    var H = JSON.parse(JSON.stringify(was)), s = was.turn, me = s === 0, last = 0, before = lead(was.track); // H: the table as far as it was shown
    var tell = D.line; H.turn = s;
    for (var e of ev) {
      if (e.e === 'legend') break; if (e.e === 'move') last = e.who; if (e.e === 'napkin') { e.back = last > 4; e.alone = !H.track[e.at - 1]; } var t = W.say(e);
      if (e.e === 'ticket') { tell(t); var a = mid(document.querySelector('[data-slip="' + e.c + '"]') || $('#row1')); if (!me) a = TB.head(e.c); PDS.play('slip'); H.tickets[e.c]++; D.did(s, 'bet', W.img(e.c) + '+' + e.v); var f = fly(a, place(s), W.img(e.c) + e.v); if (me) await f; else await rest(180, g); alive(g); H.p[s].tickets.push({ c: e.c, v: e.v }); D.draw(H, false); if (me) backs(H); }
      else if (e.e === 'lay') { tell(t); D.did(s, 'napkin', '<span>on ' + e.at + '</span>'); H.p[s].nap = { at: e.at, side: e.side }; await TB.lay(s, e.at, e.side); D.draw(H, false); }
      else if (e.e === 'bet') { tell(t); D.did(s, 'race bet', '<span>on the ' + e.on + '</span>'); H[e.on].push({ s: s }); if (me) H.p[0].hand = G.p[0].hand.slice(); await TB.bet(e.on, s); D.draw(H, false); }
      else if (e.e === 'partner') { tell(t); D.did(s, 'partner', W.who(e.with)); H.p[s].mate = e.with; H.p[e.with].mate = s; PDS.play('bell'); D.draw(H, false); }
      else if (e.e === 'shake') { tell(W.say({ e: 'cup', seat: s })); D.did(s, 'shakes', ''); await TB.shake(e); alive(g); tell(t); H.p[s].shakes++; if (e.die < 5) D.did(s, 'shook', W.img(e.die) + '<span>' + e.n + '</span>'); H.out.push({ d: e.die, n: e.n, light: e.face === 'light' }); D.draw(H, false); await rest(700, g); }
      else if (e.e === 'waffle') { tell(t); var own = e.face === 'light' ? 6 : 5, sh = ev.find(function (q) { return q.e === 'shake'; }); D.did(s, 'shook', W.img(e.who) + '<span>' + sh.n + ' back</span>'); await TB.point(own); alive(g); if (own !== e.who) { pop('Not ' + W.R(own) + ': ' + W.R(e.who) + (e.why === 'carries' ? ' has riders.' : ' is on top.'), beside()); await rest(900, g); await TB.point(e.who); alive(g); } else if (!told) pop('Waffles run back. No bets on them.', beside()); told = 1; await rest(700, g); }
      else if (e.e === 'move') { if (e.why === 'die' && ev.some(function (q) { return q.e === 'cross' && q.way === 'finish'; })) { document.body.dataset.fin = '0'; tell(t = 'Watch the line: this may be it!'); await TB.near(16, 1.7); alive(g); } if (e.why === 'die' && e.carries.length && !document.body.dataset.fin) tell(W.say({ e: 'carry', who: e.who, carries: e.carries })); await TB.move(e); alive(g); if (e.why === 'crumbs' && was.track) { var u = TB.track().find(function (q) { return q.indexOf(e.who) >= 0; }); if (u && u.length > e.carries.length + 1) { pop('under the pile', beside(TB.head(e.who))); await rest(900, g); } } H.track = TB.track(); D.draw(H, false); }
      else if (e.e === 'napkin') { tell(t); var p = TB.at(e.at, .8); p = beside(p); pop(e.owner ? W.P(e.owner) + '\u2019s napkin: +1' : 'Your napkin: +1', p, 'good'); await rest(550, g); await fly(p, place(e.owner), '<i class="c1"></i>+1'); alive(g); }
      else if (e.e === 'pay' && e.why === 'napkin') { H.p[e.seat].coins = e.coins; PDS.play('coin'); D.draw(H, false); document.querySelector('[data-seat="' + e.seat + '"]').classList.add('hit'); }
      else if (e.e === 'cross') { tell(t); PDS.play('bell'); var f = lead(H.track); if (e.way !== 'finish') { await rest(1100, g); continue; } document.body.dataset.fin = '1'; TB.mood((function (o) { o[f] = 'up'; return o; })({})); await TB.near(17, 2.3); alive(g); PDS.play('win'); TB.party(17, W.RACER[f].c); var c = document.createElement('div'); c.className = 'champ'; c.innerHTML = W.img(f) + '<b>' + W.R(f) + ' wins the race!</b>' + (f !== e.who ? '<small>It sits on top of ' + W.R(e.who) + ', so it is ahead.</small>' : ''); $('#pops').appendChild(c); try { await rest(2600, g); } finally { c.remove(); } await TB.near(17, 1); }
      alive(g);
    }
    if (ev.some(function (e) { return e.e === 'shake'; })) { await TB.keep(); alive(g); var l = lead(H.track); if (l !== before) { TB.mood((function (o) { o[l] = 'up'; o[before] = 'down'; return o; })({})); if (!ev.some(function (e) { return e.e === 'cross'; })) { var q = H.track.find(function (q) { return q.indexOf(l) >= 0; }), under = q.slice(0, q.indexOf(l)).replace(/[56]/g, '').slice(-1), mineToo = H.p[0].tickets.some(function (t) { return t.c === l; }); pop(W.R(l) + ' leads now' + (under ? ', on ' + W.R(+under) : '') + (mineToo ? ': your bet' : ''), beside(TB.head(l)), mineToo ? 'good' : ''); } } }
  }
  function lastRun(ev) { var s = ev.find(function (e) { return e.e === 'shake'; }), m = ev.find(function (e) { return e.e === 'move'; }); return s && m ? 'Leg over. Last run: ' + W.R(m.who) + ' ' + s.n : ''; }
  function backs(H) { TB.mine(H.p[0].tickets.map(function (t) { return t.c; })); }   // my racers glow at their feet
  async function act(x) {
    var g = gen, was = JSON.parse(JSON.stringify(G)), me = G.turn === 0; if (me) D.did(); my = false; busy = true; TB.light([]); if (me) TB.speed = PDT.speed(); D.set('act');
    quiet = x.a === 'shake' ? 0 : quiet + 1; var ev = E.act(G, x); ev.forEach(function (e) { if (e.e === 'pay') sum[e.seat][{ leg: 'ticket', napkin: 'nap', bet: 'race' }[e.why]] += e.n; if (e.e === 'pay' && e.why === 'napkin') sum[e.seat].leg = (sum[e.seat].leg || 0) + e.n; }); if (me) seen = []; seen.push({ ev: ev, was: was }); save(); D.draw(was, false);
    try {
      await show(ev, was, g); if (me && x.a === 'ticket') { undo = was; D.undo(true); await rest(1600, g); undo = null; D.undo(false); } if (!me) await rest(x.a === 'shake' ? 900 : x.a === 'ticket' ? 220 : 450, g);
      var L = ev.find(function (e) { return e.e === 'legend'; });
      if (L) { await count(ev, g); if (G.phase === 'over') return; }
      next(g);
    } catch (e) { if (e !== 'left') throw e; }
  }
  async function count(ev, g) {
    var over = G.phase === 'over', q0 = seen.length && seen[seen.length - 1], ran = q0 ? q0.was.out.map(function (o) { return o.d; }).concat(ev.filter(function (e) { return e.e === 'shake'; }).map(function (e) { return e.die; })) : [], stay = ran.length === 5 && !over ? [0, 1, 2, 3, 4, 5].find(function (d) { return ran.indexOf(d) < 0; }) : null, m = {}, L = ev.find(function (e) { return e.e === 'legend'; });
    m[L.rank[0]] = 'up'; m[L.rank[4]] = 'down'; TB.mood(m); D.line('Count your coins: ' + (over ? 'the race' : 'the leg') + ' is over.'); if (!over) PDS.play('bell'); await rest(over ? 200 : 1300, g); $('#pops').innerHTML = '';
    var H = JSON.parse(JSON.stringify(G)); if (q0) H.p.forEach(function (p, i) { p.coins = q0.was.p[i].coins; }); ev.forEach(function (e) { if (e.e === 'pay' && e.why !== 'bet') H.p[e.seat].coins = e.coins; }); D.draw(H, false); await PDC.leg(ev, H, { k: over ? 'Race over: ' + W.R(L.rank[0]) + ' wins' : lastRun(ev), nap: sum.map(function (q) { return q.leg || 0; }), go: over ? 'Open the race bets' : 'Next leg', open: over ? '' : D.laid(), stay: stay, old: q0 ? E.rank(q0.was.track) : null, dry: q0 && q0.was.p[0].nap && !sum[0].leg }); alive(g); seen = []; sum.forEach(function (q) { q.leg = 0; }); if (!over) save();
    if (over) { delete document.body.dataset.fin; await PDC.open(ev, G, function (ms) { return TB.wait(ms / 1000); }); alive(g); D.draw(G, false); var first = cfg.first; if (first) PDF.finished(); var a = await PDC.end(G, sum, first); alive(g); a === 'again' ? PDT.begin(first ? null : cfg) : PDT.open(); return; }
    TB.newleg(); D.did(); TB.mood({}); TB.mine(); D.draw(G, false); if (cfg.first) { await PDF.stage(G.leg); alive(g); } if (cfg.first && G.leg === 5) { D.line('Watch the race: all lessons are done.'); await rest(1500, g); } if (G.turn) { D.line('Watch ' + W.P(G.turn) + ' begin this leg.'); await rest(1100, g); }
  }
  function next(g) { alive(g); busy = false; D.draw(G, G.turn === 0); G.turn === 0 ? mine() : rival(g); }
  function mine() { my = true; TB.speed = PDT.speed(); D.set('act'); D.again(seen.some(function (q) { return q.was.turn !== 0; })); D.draw(G, true); D.line(D.ask()); PDS.play('turn'); }
  // the rivals' moves since my turn once more, on the table; nothing of the game changes
  async function again() { var g = gen; my = false; D.set('act'); TB.light([]); TB.ghost(); try { for (var q of seen.filter(function (q) { return q.was.turn !== 0; })) { D.draw(q.was, false); TB.sync(q.was); await rest(350, g); await show(q.ev, q.was, g); await rest(800, g); } } catch (e) { if (e !== 'left') throw e; return; } TB.sync(G); backs(G); next(g); }
  async function rival(g) {
    var s = G.turn; var q0 = seen[seen.length - 1]; D.line(cfg.first && G.leg < 4 && q0 && q0.was.turn === 0 && q0.ev[0].e === 'shake' ? 'Watch ' + W.P(s) + ' use what you shook.' : 'Wait for ' + W.P(s) + '.'); var t = performance.now(), x = await PDBrain.choose(E.view(G, s), cfg.level, cfg.first ? quiet >= 3 ? 'ticket napkin bet partner' : PDF.skip() : ''); if (g !== gen) return; var left = (x.a === 'ticket' ? 60 : 350) - (performance.now() - t); try { if (left > 0) await rest(left, g); } catch (e) { return; } if (!E.legal(G).length) return; act(x);
  }

  // ---- my touches ----
  function mode(m, o) { D.set(m, o); TB.ghost(m === 'napkin' && o && o.at, 'syrup'); TB.light(m === 'napkin' ? o && o.at ? [o.at] : E.legal(G).filter(function (x) { return x.a === 'napkin' && x.side === 'syrup'; }).map(function (x) { return x.at; }) : m === 'ticket' || m === 'race' && o && o.c != null ? [G.track.findIndex(function (s) { return s && s.indexOf(o.c) >= 0; })] : []); TB.mood(m === 'ticket' ? (function (q) { q[o.c] = 'up'; return q; })({}) : {}); D.draw(G, true); D.line(D.ask()); }
  function touch(b) {
    var d = b.dataset, u = D.u; PDS.wake();
    if (d.a === 'undo') return takeBack(); if (d.seat) return seat(+d.seat); if (!d.a && d.slip == null && d.at == null && d.hand == null && d.mate == null) return;
    if (!my) { if (busy || G && G.turn !== 0) hurry(); return; }
    if (d.slip != null) return G.tickets[+d.slip] < E.VAL.length ? act({ a: 'ticket', c: +d.slip }) : ticket(+d.slip);
    if (d.at != null) return spot(+d.at); if (d.hand != null) { PDS.play('tap'); return mode('race', { on: u.on, c: +d.hand }); } if (d.mate != null) { PDS.play('tap'); return mode('partner', { s: +d.mate }); }
    PDS.play('tap'); switch (d.a) {
      case 'back': return u.mode === 'ticket' ? mode(u.from || 'bet') : u.mode === 'napkin' && u.at ? mode('napkin') : u.mode === 'race' && u.on ? mode('race', u.c != null ? { on: u.on } : {}) : u.mode === 'partner' && u.s ? mode('partner') : mode('act'); case 'bet': return mode('bet'); case 'again': return again(); case 'take': return act({ a: 'ticket', c: u.c }); case 'shake': return act({ a: 'shake' }); case 'napkin': case 'race': return cfg.first ? PDF.before(d.a).then(function (x) { if (my && x === 'go') mode(d.a); }) : mode(d.a); case 'syrup': case 'crumbs': return act({ a: 'napkin', at: u.at, side: d.a });
      case 'first': case 'last': return mode('race', { on: d.a }); case 'lay': return act({ a: 'bet', on: u.on, c: u.c }); case 'pair': return act({ a: 'partner', s: u.s });
      case 'partner': return mode('partner'); }
  }
  function takeBack() { if (!undo) return; gen++; G = undo; undo = null; seen = []; quiet = 0; save(); D.undo(false); D.did(); PDS.play('tap'); TB.sync(G); backs(G); next(gen); }   // nobody has moved since, so nothing was learned from it
  function ticket(c, from) { if (G.tickets[c] >= E.VAL.length) return D.no('Pick another: ' + W.R(c) + ' is sold out.'); PDS.play('tap'); mode('ticket', { c: c, from: from }); }
  function spot(i) { if (E.legal(G).some(function (x) { return x.a === 'napkin' && x.at === i; })) { PDS.play('cloth'); return mode('napkin', { at: i }); }
    D.no(i === 1 ? 'Keep slice 1 free.' : G.track[i] ? 'Pick another: a racer stands there.' : 'Pick another: napkins never lie together.'); }
  function hurry() { TB.speed = PDT.speed() * 3; }
  function seat(s) { if (PDC.isOpen()) return; var p = G.p[s], t = p.tickets; PDC.win({ x: 1, k: t.length || p.shakes ? 'This leg would pay ' + W.signed(D.worth(p, E.rank(G.track))) + ' now' : '', t: W.P(s) + ': ' + W.coin(p.coins), b: '<div class="sum"><div class="r">' + W.who(s) + 'Bets<div class="it">' + (t.length ? t.map(function (t) { return '<span>' + W.img(t.c) + t.v + '</span>'; }).join('') : 'none') + '</div></div><div class="r"><i></i>Shakes<div class="it">' + p.shakes + '</div></div><div class="r"><i></i>Napkin<div class="it">' + (p.nap ? p.nap.side + ' on ' + p.nap.at : 'not laid') + '</div></div><div class="r"><i></i>Race<div class="it">' + (s ? (5 - p.hand.length) + ' of 5 race bets, hidden' : D.laid() || 'no race bet') + '</div></div></div>' + (p.mate != null ? '<p>Partner this leg: ' + W.P(p.mate) + '.</p>' : ''), f: [['x', 'Back to the table']] }); }
  var drag = null;
  function wire() {
    $('#dock').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) touch(b); }); $('#seats').addEventListener('click', function (e) { var b = e.target.closest('[data-seat]'); if (b) touch(b); }); $('#spots').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { e.stopPropagation(); touch(b); } });
    $('#board').addEventListener('click', function (e) { if (document.body.dataset.scr !== 'play' || !G) return; PDS.wake(); if (!my) return hurry(); var i = TB.pick(e.clientX, e.clientY); if (D.u.mode === 'napkin') return i && !D.u.at && spot(i); if (/act|bet|ticket/.test(D.u.mode)) { var w = TB.who(e.clientX, e.clientY); if (w > 4) return D.no((function () { var a = E.inner.waffle(G.track, true), b = E.inner.waffle(G.track, false); return a[0] === b[0] ? 'Watch ' + W.R(+a[0]) + ' run next: ' + (a[1] === 'carries' ? 'it has riders.' : 'it\u2019s on top.') : 'Watch the die: dark Cocoa, light Butter.'; })()); if (w >= 0) return ticket(w, 'act'); if (D.u.mode === 'act' && TB.onCup(e.clientX, e.clientY)) return act({ a: 'shake' }); } });
    // the napkin can also be pulled onto its slice
    $('#dock').addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-a="napkin"]'); drag = my && b ? { x: e.clientX, y: e.clientY } : null; });
    addEventListener('pointermove', function (e) { if (!drag || !my) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return; drag.on = 1; mode('napkin'); drag.el = document.createElement('div'); drag.el.className = 'fly nap'; $('#pops').appendChild(drag.el); } drag.el.style.transform = 'translate(' + (e.clientX - 28) + 'px,' + (e.clientY - 50) + 'px)'; });
    var drop = function (e) { if (!drag) return; var d = drag; drag = null; if (!d.on) return; d.el.remove(); var i = TB.pick(e.clientX, e.clientY - 22); if (i && my) spot(i); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && my && D.u.mode !== 'act' && !PDC.isOpen()) mode('act'); });
  }
  function begin(o) { stop(); cfg = o; G = E.newGame({ seats: o.seats, seed: o.seed }); sum = G.p.map(function () { return { ticket: 0, nap: 0, race: 0 }; }); save(); table(); }
  function resume() { var s = saved(); if (!s) return; stop(); G = s.G; cfg = s.cfg; sum = s.sum; table(); }
  async function table() { var g = gen; document.body.dataset.scr = 'play'; D.set('act'); D.line(''); D.draw(G, false); TB.sync(G); backs(G); TB.speed = PDT.speed(); if (cfg.first) { await PDF.stage(Math.min(4, G.leg)); if (g !== gen) return; } next(g); }
  function stop() { delete document.body.dataset.fin; gen++; undo = null; D.undo(false); seen = []; my = false; busy = false; PDC.shut('left'); TB.drop(); TB.light([]); TB.ghost(); TB.mine(); }
  return { begin: begin, resume: resume, stop: stop, saved: saved, wire: wire, G: function () { return G; }, cfg: function () { return cfg; }, mine: function () { return my && !PDC.isOpen(); } };
})();
