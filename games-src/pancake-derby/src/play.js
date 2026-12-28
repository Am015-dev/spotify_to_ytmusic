// play.js: one game at the table (PDG). engine.js decides everything; this file plays its events one after the other, asks the rivals and takes my touches.
window.PDG = (function () { 'use strict';
  var E = PancakeDerby, W = PDW, D = PDD, $ = function (s) { return document.querySelector(s); }, KEY = 'pancake-derby-game-v1', G = null, cfg = null, sum = [], gen = 0, my = false, said = '', busy = false, seen = [];
  function store(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.v === 1 && s.G.phase === 'play' ? s : null; } catch (e) { return null; } }
  function save() { if (G.phase === 'play') store({ G: G, cfg: cfg, sum: sum }); else store(null); }
  var alive = function (g) { if (g !== gen) throw 'left'; };
  async function rest(ms, g) { await TB.wait(ms / 1000); alive(g); }
  function pop(t, p, cls) { var e = document.createElement('b'); e.className = 'pop ' + (cls || ''); e.textContent = t; $('#pops').appendChild(e); var h = e.offsetWidth / 2 + 8; e.style.left = Math.max(h, Math.min(innerWidth - h, p[0])) + 'px'; e.style.top = Math.max(40, p[1]) + 'px'; setTimeout(function () { e.remove(); }, 1500); }
  function mid(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function place(s) { return mid(s ? document.querySelector('[data-seat="' + s + '"]') || $('#seats') : $('#coins')); }
  function fly(from, to, html) { var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = html; $('#pops').appendChild(e); var f = function (p, k) { return 'translate(' + (p[0] - 24) + 'px,' + (p[1] - 29) + 'px) scale(' + k + ')'; }, ms = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 430 / TB.speed; if (!e.animate) { e.remove(); return Promise.resolve(); } return e.animate([{ transform: f(from, 1) }, { transform: f([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 30], 1.15), offset: .5 }, { transform: f(to, .6) }], { duration: ms, easing: 'ease-in-out' }).finished.then(function () { e.remove(); }, function () { e.remove(); }); }
  function lead(T) { return E.rank(T)[0]; }

  // ---- the events of one action, one after the other ----
  async function show(ev, was, g) {
    var H = JSON.parse(JSON.stringify(was)), s = was.turn, me = s === 0, before = lead(was.track); // H: the table as far as it was shown
    var tell = function (t) { said = t; D.line(me ? '' : 'Wait for your turn.', t); }; H.turn = s;
    for (var e of ev) {
      if (e.e === 'legend') break; var t = W.say(e);
      if (e.e === 'ticket') { tell(t); var a = mid(document.querySelector('[data-slip="' + e.c + '"]') || $('#row1')); PDS.play('slip'); H.tickets[e.c]++; await fly(a, me ? a : place(s), W.img(e.c) + e.v); alive(g); H.p[s].tickets.push({ c: e.c, v: e.v }); D.last(s, ''); D.draw(H, false); }
      else if (e.e === 'lay') { tell(t); H.p[s].nap = { at: e.at, side: e.side }; D.last(s, 'napkin'); await TB.lay(s, e.at, e.side); D.draw(H, false); }
      else if (e.e === 'bet') { tell(t); H[e.on].push({ s: s }); if (me) H.p[0].hand = G.p[0].hand.slice(); D.last(s, 'race bet'); await TB.bet(e.on, s); D.draw(H, false); }
      else if (e.e === 'partner') { tell(t); H.p[s].mate = e.with; H.p[e.with].mate = s; PDS.play('bell'); D.draw(H, false); }
      else if (e.e === 'shake') { tell(v(s) + ' the cup\u2026'); D.last(s, ''); await TB.shake(e); alive(g); tell(t); H.p[s].shakes++; H.out.push({ d: e.die, n: e.n, light: e.face === 'light' }); D.draw(H, false); await rest(e.die === 5 ? 700 : 500, g); }
      else if (e.e === 'waffle') { tell(t); await rest(1000, g); }
      else if (e.e === 'move') { if (e.why === 'die' && e.carries.length) tell(W.R(e.who) + ' carries ' + e.carries.map(W.R).join(' and ') + '.'); await TB.move(e); alive(g); H.track = TB.track(); D.draw(H, false); }
      else if (e.e === 'napkin') { tell(t); var p = TB.at(e.at, .8); p[0] += p[0] < innerWidth / 2 ? 84 : -84; pop('+1 coin', p, 'good'); await rest(650, g); }
      else if (e.e === 'pay' && e.why === 'napkin') { H.p[e.seat].coins = e.coins; PDS.play('coin'); D.draw(H, false); var q = document.querySelector('[data-seat="' + e.seat + '"]') || $('#coins'); q.classList.add('hit'); }
      else if (e.e === 'cross') { tell(t); PDS.play('bell'); await rest(1100, g); }
      alive(g);
    }
    if (ev.some(function (e) { return e.e === 'shake'; })) { await TB.keep(); alive(g); var l = lead(H.track); if (l !== before) { TB.mood((function (o) { o[l] = 'up'; o[before] = 'down'; return o; })({})); if (!ev.some(function (e) { return e.e === 'cross'; })) { said = W.R(l) + ' leads now.'; D.line(me ? '' : 'Wait for your turn.', said); var mineToo = H.p[0].tickets.some(function (t) { return t.c === l; }); pop(W.R(l) + (mineToo ? ' leads: yours!' : ' leads!'), TB.head(l), mineToo ? 'good' : ''); } } }
  }
  var v = function (s) { return s ? W.P(s) + ' shakes' : 'You shake'; };
  async function act(x) {
    var g = gen, was = JSON.parse(JSON.stringify(G)), me = G.turn === 0; my = false; busy = true; $('#sign').classList.remove('can'); TB.light([]); if (me) TB.speed = PDT.speed(); D.set('act');
    var ev = E.act(G, x); ev.forEach(function (e) { if (e.e === 'pay') sum[e.seat][{ leg: 'ticket', napkin: 'nap', bet: 'race' }[e.why]] += e.n; if (e.e === 'pay' && e.why === 'napkin') sum[e.seat].leg = (sum[e.seat].leg || 0) + e.n; }); if (me) seen = []; seen.push({ ev: ev, was: was }); save(); D.draw(was, false);
    try {
      await show(ev, was, g); if (!me) await rest(x.a === 'shake' ? 900 : 1100, g);
      var L = ev.find(function (e) { return e.e === 'legend'; });
      if (L) { await count(ev, g); if (G.phase === 'over') return; }
      next(g);
    } catch (e) { if (e !== 'left') throw e; }
  }
  async function count(ev, g) {
    var over = G.phase === 'over', o = cfg.first ? PDF.count(ev, over) : {}, m = {}, L = ev.find(function (e) { return e.e === 'legend'; });
    m[L.rank[0]] = 'up'; m[L.rank[4]] = 'down'; TB.mood(m); D.line('', over ? 'The race is over.' : 'Five dice are out: the leg is over.'); PDS.play('bell'); await rest(1300, g);
    var H = JSON.parse(JSON.stringify(G)); await PDC.leg(ev, H, { k: o.k, more: o.more, nap: sum.map(function (q) { return q.leg || 0; }), go: over ? 'Open the race bets' : 'Next leg' }); alive(g); D.last(); said = ''; seen = []; sum.forEach(function (q) { q.leg = 0; }); if (!over) save();
    if (over) { await PDC.open(ev, G, function (ms) { return TB.wait(ms / 1000); }); alive(g); D.draw(G, false); var first = cfg.first; if (first) PDF.finished(); var a = await PDC.end(G, sum, first); alive(g); a === 'again' ? PDT.begin(first ? null : cfg) : PDT.open(); return; }
    TB.newleg(); TB.mood({}); D.draw(G, false); if (cfg.first) { await PDF.stage(G.leg); alive(g); }
  }
  function next(g) { alive(g); busy = false; D.draw(G, G.turn === 0); G.turn === 0 ? mine() : rival(g); }
  function mine() { my = true; TB.speed = PDT.speed(); D.set('act'); D.draw(G, true); D.line(D.ask(), cfg.first && PDF.tip(G) || said); PDS.play('turn'); $('#sign').classList.toggle('can', seen.some(function (q) { return q.was.turn !== 0; })); }
  // the rivals' moves since my turn once more, on the table; nothing of the game changes
  async function again() { var g = gen, keep = said; my = false; $('#sign').classList.remove('can'); TB.light([]); TB.ghost(); try { for (var q of seen.filter(function (q) { return q.was.turn !== 0; })) { D.draw(q.was, false); TB.sync(q.was); await rest(350, g); await show(q.ev, q.was, g); await rest(800, g); } } catch (e) { if (e !== 'left') throw e; return; } said = keep; TB.sync(G); next(g); }
  async function rival(g) {
    var s = G.turn; D.line('Wait: ' + W.P(s) + ' is choosing.'); var t = performance.now(), x = await PDBrain.choose(E.view(G, s), cfg.level); if (g !== gen) return; var left = 350 - (performance.now() - t); try { if (left > 0) await rest(left, g); } catch (e) { return; } if (!E.legal(G).length) return; act(x);
  }

  // ---- my touches ----
  function mode(m, o) { D.set(m, o); TB.ghost(m === 'napkin' && o && o.at, 'syrup'); TB.light(m === 'napkin' ? E.legal(G).filter(function (x) { return x.a === 'napkin' && x.side === 'syrup'; }).map(function (x) { return x.at; }) : []); D.draw(G, true); D.line(D.ask()); }
  function touch(b) {
    var d = b.dataset, u = D.u; PDS.wake();
    if (d.seat) return seat(+d.seat); if (!d.a && d.slip == null && d.at == null && d.hand == null && d.mate == null) return;
    if (!my) { if (busy || G && G.turn !== 0) hurry(); return; }
    if (d.slip != null) { var c = +d.slip; if (G.tickets[c] >= E.VAL.length) return D.no('No ' + W.R(c) + ' ticket is left.'); if (u.mode === 'ticket' && u.c === c) return act({ a: 'ticket', c: c }); PDS.play('tap'); return mode('ticket', { c: c }); }
    if (d.at != null) return spot(+d.at); if (d.hand != null) { PDS.play('tap'); return mode('race', { c: +d.hand }); } if (d.mate != null) { PDS.play('tap'); return mode('partner', { s: +d.mate }); }
    PDS.play('tap'); switch (d.a) {
      case 'back': return mode('act'); case 'again': return again(); case 'take': return act({ a: 'ticket', c: u.c }); case 'shake': return act({ a: 'shake' }); case 'napkin': return mode('napkin'); case 'syrup': case 'crumbs': return act({ a: 'napkin', at: u.at, side: d.a });
      case 'race': return G.p[0].hand.length ? mode('race') : D.no('All your finish cards are laid.'); case 'first': case 'last': return act({ a: 'bet', on: d.a, c: u.c }); case 'pair': return act({ a: 'partner', s: u.s });
      case 'partner': return E.legal(G).some(function (x) { return x.a === 'partner'; }) ? mode('partner') : D.no('No free partner this leg.'); }
  }
  function spot(i) { if (E.legal(G).some(function (x) { return x.a === 'napkin' && x.at === i; })) { PDS.play('cloth'); return mode('napkin', { at: i }); }
    D.no(i === 1 ? 'Slice 1 must stay free.' : G.track[i] ? 'A racer stands there.' : 'Too close to another napkin.'); }
  function hurry() { TB.speed = PDT.speed() * 3; }
  function seat(s) { if (PDC.isOpen()) return; var p = G.p[s], t = p.tickets; PDC.win({ x: 1, t: W.P(s) + ': ' + W.coin(p.coins), b: '<div class="sum"><div class="r"><i style="background:' + W.SEAT[s].c + '">' + W.P(s)[0] + '</i>Tickets<div class="it">' + (t.length ? t.map(function (t) { return '<span>' + W.img(t.c) + t.v + '</span>'; }).join('') : 'none') + '</div></div><div class="r"><i></i>Shakes<div class="it">' + p.shakes + '</div></div><div class="r"><i></i>Napkin<div class="it">' + (p.nap ? p.nap.side + ' on ' + p.nap.at : 'not laid') + '</div></div><div class="r"><i></i>Race<div class="it">' + (5 - p.hand.length) + ' of 5 cards laid</div></div></div>' + (p.mate != null ? '<p>Partner this leg: ' + W.P(p.mate) + '.</p>' : ''), f: [['x', 'Back to the table']] }); }
  var drag = null;
  function wire() {
    $('#dock').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) touch(b); }); $('#seats').addEventListener('click', function (e) { var b = e.target.closest('[data-seat]'); if (b) touch(b); });
    $('#board').addEventListener('click', function (e) { if (document.body.dataset.scr !== 'play' || !G) return; PDS.wake(); if (!my) return hurry(); if (TB.onCup(e.clientX, e.clientY) && D.u.mode !== 'napkin') return act({ a: 'shake' }); var i = TB.pick(e.clientX, e.clientY); if (D.u.mode === 'napkin') return i && spot(i); D.no('Touch a slip, the cup or a button.'); });
    // the napkin can also be pulled onto its slice
    $('#dock').addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-a="napkin"]'); drag = my && b ? { x: e.clientX, y: e.clientY } : null; });
    addEventListener('pointermove', function (e) { if (!drag || !my) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return; drag.on = 1; mode('napkin'); drag.el = document.createElement('div'); drag.el.className = 'fly nap'; $('#pops').appendChild(drag.el); } drag.el.style.transform = 'translate(' + (e.clientX - 28) + 'px,' + (e.clientY - 50) + 'px)'; });
    var drop = function (e) { if (!drag) return; var d = drag; drag = null; if (!d.on) return; d.el.remove(); var i = TB.pick(e.clientX, e.clientY - 22); if (i && my) spot(i); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && my && D.u.mode !== 'act' && !PDC.isOpen()) mode('act'); });
  }
  function begin(o) { stop(); cfg = o; G = E.newGame({ seats: o.seats, seed: o.seed }); sum = G.p.map(function () { return { ticket: 0, nap: 0, race: 0 }; }); save(); table(); }
  function resume() { var s = saved(); if (!s) return; stop(); G = s.G; cfg = s.cfg; sum = s.sum; table(); }
  async function table() { var g = gen; document.body.dataset.scr = 'play'; said = ''; D.last(); D.set('act'); D.draw(G, false); TB.sync(G); $('#bar').hidden = true; TB.speed = PDT.speed(); if (cfg.first) { await PDF.stage(Math.min(4, G.leg)); if (g !== gen) return; } else D.line('', 'Most coins at the end win.'); next(g); }
  function stop() { gen++; seen = []; $('#sign').classList.remove('can'); my = false; busy = false; PDC.shut('left'); TB.drop(); TB.light([]); TB.ghost(); }
  return { begin: begin, resume: resume, stop: stop, saved: saved, wire: wire, G: function () { return G; }, cfg: function () { return cfg; }, mine: function () { return my && !PDC.isOpen(); } };
})();
