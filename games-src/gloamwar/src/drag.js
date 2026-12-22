/* Basileia: dice are dragged onto the table (TABLETOP-SPEC, ONE-GAME.md). Hold a die from your tray, carry it over a glowing place (a region,
   an army, the relic, a deck, a card, the dish); while you hold it there the board shows a ghost of the result and the mat's line says it;
   let go to commit (the same legal move a tap makes; taps still work). Hunt phase as the Night Court: drag dark dice into the Watch box on
   the road plaque, then the cup rolls. The rival's actions: a dark die flies from its seat to where it acts. Loaded after tab2.js. */
(function () {
  'use strict';
  if (!window.T2) return;
  var DR = T2.drag = { on: null };
  // ------------------------------------------------ what a dropped die does there (the ghost preview's words)
  var rn = function (r) { return REG[r] ? REG[r].n : ''; };
  DR.what = function (t) {
    if (!t) return '';
    var tg = T2.tg || { r: {} };
    if (t.k === 'relic') { var m = tg.relic && tg.relic.m; return m && m.a === 'chide' ? 'Drop: hide the relic again' : m && m.t === 'cdone' ? 'Drop: the relic walks on in secret' : 'Drop: the relic walks one step'; }
    if (t.k === 'dish') return 'Drop: set this die aside';
    if (t.k === 'deck') return 'Drop: draw a card from this deck';
    if (t.k === 'card') return 'Drop: play this card';
    if (t.k === 'wbox') return 'Drop: this die joins the Watch';
    if (t.k === 'r') {
      var a = (tg.r[t.rid] || [])[0], kind = (tg.r[t.rid] || []).some(function (x) { return x.kind === 'atk'; }) ? 'atk' : a && a.kind;
      if (kind === 'atk') return 'Drop: attack ' + rn(t.rid);
      if (kind === 'from') return 'Drop: pick up the army at ' + rn(t.rid);
      if (kind === 'rec') return 'Drop: raise troops at ' + rn(t.rid);
      if (kind === 'nat') return 'Drop: stir the nation of ' + rn(t.rid);
      if (kind === 'hero') return 'Drop: move the hero to ' + rn(t.rid);
      return T2.from ? 'Drop: march into ' + rn(t.rid) : 'Drop: act at ' + rn(t.rid);
    }
    return '';
  };
  // ------------------------------------------------ the target under the finger
  DR.hit = function (x, y) {
    var els = document.elementsFromPoint(x, y), tg = T2.tg || { r: {}, deck: {}, card: {} };
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.closest('#t2drag')) continue;
      if (e.closest('#t2wbox') && DR.on && DR.on.hunt) return { k: 'wbox', el: e.closest('#t2wbox') };
      if (e.closest('#company') && tg.relic) return { k: 'relic', el: e.closest('#company') };
      if (e.closest('#t2dish') && (tg.dish || tg.die)) return { k: 'dish', el: e.closest('#t2dish') };
      var d = e.closest('.t2deck[data-d]'); if (d && tg.deck[d.getAttribute('data-d')]) return { k: 'deck', el: d, d: d.getAttribute('data-d') };
      var c = e.closest('#t2tray .t2card[data-c]'); if (c && tg.card[c.getAttribute('data-c')]) return { k: 'card', el: c, c: c.getAttribute('data-c') };
      var tp = e.getAttribute && e.getAttribute('data-tap'); if (tp && tp.indexOf('r:') === 0 && tg.r[tp.slice(2)]) return { k: 'r', el: e, rid: tp.slice(2) };
      var tk = e.closest('#dyn .tok'); if (tk) { var r = tk.getAttribute('data-rid') || (tk.getAttribute('data-tap') || '').split(':')[1]; if (r && tg.r[r]) return { k: 'r', el: tk, rid: r }; }
      var rg = e.closest('[id^="rg-"]'); if (rg && tg.r[rg.id.slice(3)]) return { k: 'r', el: rg, rid: rg.id.slice(3) };
    }
    return null;
  };
  DR.key = function (t) { return t ? t.k + (t.rid || t.d || t.c || '') : ''; };
  // ------------------------------------------------ ghost of the result on the board while the die is held over a target
  DR.ghost = function (t) {
    var gp = document.getElementById('t2gprev'); if (!gp) { gp = document.createElement('div'); gp.id = 't2gprev'; gp.setAttribute('data-tbl', '1'); document.body.appendChild(gp); }
    if (!t) { gp.className = ''; gp.innerHTML = ''; return; }
    var q = t.el.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, tg = T2.tg || { r: {} }, html = '', cls = 'on';
    var me = T2.me(), fig = function (c) { return '<svg viewBox="0 0 20 24" width="26" height="30"><path d="M4 23h12l-2-9a4 4 0 1 0-8 0z" fill="' + c + '" stroke="#1a0d04" stroke-width="1.2"/></svg>'; }, col = me === 'D' ? '#2f5fc4' : '#b0261e';
    if (t.k === 'r') {
      var kind = (tg.r[t.rid] || []).some(function (x) { return x.kind === 'atk'; }) ? 'atk' : ((tg.r[t.rid] || [])[0] || {}).kind;
      if (kind === 'rec') html = fig(col) + fig(col);
      else if (kind === 'atk') { html = '<b class="gx">⚔</b>'; cls += ' atk'; }
      else if (kind === 'from') { html = ''; cls += ' lift'; }
      else if (T2.from) { var f = document.getElementById('rg-' + T2.from), fq = f && f.getBoundingClientRect(); html = fig(col) + fig(col); if (fq) DR.arrow(fq.left + fq.width / 2, fq.top + fq.height / 2, cx, cy); }
      else html = fig(col);
    } else if (t.k === 'relic') { var pawn = document.querySelector('#t2road .pawn'); if (pawn) { var pq = pawn.getBoundingClientRect(); cx = pq.left + pq.width / 2 + pq.width * 1.2; cy = pq.top + pq.height / 2; } html = '<i class="gpawn"></i>'; }
    else if (t.k === 'deck') html = '<i class="gcard"></i>';
    else if (t.k === 'wbox') html = '';
    gp.className = cls; gp.style.left = cx + 'px'; gp.style.top = cy + 'px'; gp.innerHTML = html;
  };
  DR.arrow = function (x1, y1, x2, y2) {
    var a = document.getElementById('t2garr'); if (!a) { a = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); a.id = 't2garr'; a.setAttribute('data-tbl', '1'); document.body.appendChild(a); }
    if (x1 == null) { a.innerHTML = ''; return; }
    a.innerHTML = '<defs><marker id="t2gam" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd76a"/></marker></defs><path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#ffd76a" stroke-width="4" stroke-dasharray="8 6" marker-end="url(#t2gam)"/>';
  };
  DR.clear = function () { DR.ghost(null); DR.arrow(null); var f = document.getElementById('t2drag'); if (f) f.remove(); document.querySelectorAll('.t2hov').forEach(function (e) { e.classList.remove('t2hov'); }); };
  DR.say = function (txt) { var s = document.getElementById('t2say'); if (s && txt) s.textContent = txt; };
  // ------------------------------------------------ the drag itself
  DR.start = function (ev, src, o) {
    if (ev.button > 0) return;
    var x0 = ev.clientX, y0 = ev.clientY, moved = false, cur = null;
    var move = function (e) {
      if (!moved) {
        if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 9) return;
        moved = true; DR.on = o; src._lp = Date.now();
        if (o.die != null && T2.sel !== o.die) { T2.sel = o.die; T2.from = null; T2.res = null; T2.sfx('lift'); render(); }
        var f = document.createElement('div'); f.id = 't2drag'; f.setAttribute('data-tbl', '1'); f.innerHTML = o.html; document.body.appendChild(f);
      }
      e.preventDefault();
      var f2 = document.getElementById('t2drag'); if (f2) { f2.style.left = e.clientX + 'px'; f2.style.top = e.clientY + 'px'; }
      var t = DR.hit(e.clientX, e.clientY);
      if (DR.key(t) !== DR.key(cur)) {
        document.querySelectorAll('.t2hov').forEach(function (x) { x.classList.remove('t2hov'); });
        DR.arrow(null); cur = t; DR.ghost(t);
        if (t) { t.el.classList && t.el.classList.add('t2hov'); DR.say(DR.what(t)); T2.sfx('tick'); } else DR.say(o.hunt ? 'Watch: drop dice in the Watch box' : 'Carry the die to a glowing place');
      }
    };
    var up = function (e) {
      window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true);
      if (!moved) return;
      src._t = Date.now();   // swallow the click that follows
      var t = DR.hit(e.clientX, e.clientY); DR.clear(); DR.on = null;
      if (!t) { T2.sfx('knock'); render(); return; }
      DR.drop(t, o);
    };
    window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  };
  DR.drop = function (t, o) {
    var tg = T2.tg || {};
    if (o.hunt) { if (t.k === 'wbox') T2.huntAdd(1); return; }
    if (t.k === 'relic' && tg.relic) return T2.all() ? TN.relic() : T2.play(tg.relic.m);
    if (t.k === 'dish') { var dm = tg.dish || tg.die; if (dm) return T2.play(dm.m); }
    if (t.k === 'deck' && tg.deck[t.d]) return T2.all() ? TN.deck(t.d) : T2.play(tg.deck[t.d].m);
    if (t.k === 'card' && tg.card[t.c]) return T2.play(tg.card[t.c].m);
    if (t.k === 'r') return T2.tapRegion(t.rid);
  };
  // ------------------------------------------------ the Watch box (hunt phase): dice the Night Court sends to find the relic
  T2.hunt = { turn: -1, n: 0 };
  T2.huntRange = function () { try { return huntRange(G); } catch (e) { return [0, 0]; } };
  T2.huntNow = function () { return !!(G && !G.win && G.phase === 'hunt' && T2.myTurn() && !G.pend && !SIMPLE.pending); };
  T2.huntN = function () { if (T2.hunt.turn !== G.turn) { var hr = T2.huntRange(); T2.hunt = { turn: G.turn, n: hr[0] }; } return T2.hunt.n; };
  T2.huntAdd = function (d) { if (!DR.on && T2.huntT && Date.now() - T2.huntT < 300) return; T2.huntT = Date.now();   // one touch is one die: the redrawn tray lies under the same finger
    var hr = T2.huntRange(), n = T2.huntN() + d; if (n < hr[0] || n > hr[1]) { T2.shake('#t2wbox'); T2.sfx('knock'); return; } T2.hunt.n = n; T2.sfx('clack'); render(); };
  T2.huntGo = function () { var n = T2.huntN(), m = validMoves(G).filter(function (x) { return x.t === 'hunt' && x.n === n; })[0]; if (m) { T2.rolling = true; T2.sfx('rattle'); T2.play(m); } };
  // ------------------------------------------------ rival dice: a dark die flies from the rival seat to where it acted
  DR.fly = function (rid) {
    if (!T2.fx() || T2.bs) return; var seat = document.getElementById('t2say'), g = document.getElementById('rg-' + rid); if (!seat || !g) return;
    var a = seat.getBoundingClientRect(), b = g.getBoundingClientRect(); if (!b.width) return;
    var f = document.createElement('div'); f.className = 't2fly ' + (T2.me() === 'D' ? 'g' : 'd'); f.setAttribute('data-tbl', '1'); f.style.left = (a.left + a.width / 2) + 'px'; f.style.top = (a.top + a.height / 2) + 'px';
    document.body.appendChild(f); void f.offsetWidth; f.style.transform = 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) rotate(200deg)';
    setTimeout(function () { f.style.opacity = '0'; }, 700); setTimeout(function () { f.remove(); }, 1100);
  };
  var _track = T2.track;
  T2.track = function () {
    var before = Object.assign({}, T2.rings), riv = G && !G.win && !T2.myTurn() && !SIMPLE.pending;
    _track.apply(this, arguments);
    var hb = G && G.hb ? G.hb.g + '/' + G.hb.d : ''; if (DR.hb != null && hb !== DR.hb && hb !== '0/0') { T2.wbT = Date.now() + 1600; T2.sfx('clack'); } DR.hb = hb;   // dice dropped into the Watch box: the box flashes
    if (riv) { var nw = Object.keys(T2.rings).filter(function (r) { return !before[r]; }); if (nw.length) DR.fly(nw[0]); }
  };
  // ------------------------------------------------ wiring (after every paint)
  var _wire = T2.wireDom;
  T2.wireDom = function () {
    _wire.apply(this, arguments);
    var tray = document.getElementById('t2tray'); if (!tray) return;
    tray.querySelectorAll('.t2d[data-i]').forEach(function (d) {
      if (!d.classList.contains('can') && !d.classList.contains('up')) return;
      var i = +d.getAttribute('data-i');
      d.addEventListener('pointerdown', function (ev) { DR.start(ev, d, { die: i, html: d.outerHTML.replace(/ (pulse|can|up|roll)/g, '') }); });
    });
    tray.querySelectorAll('.t2hd').forEach(function (d) {
      d.addEventListener('pointerdown', function (ev) { DR.start(ev, d, { hunt: 1, html: d.outerHTML }); });
      d.onclick = function (e) { if (d._t && Date.now() - d._t < 450) return; e.stopPropagation(); T2.huntAdd(1); };
      d.addEventListener('pointerdown', function (ev) { d._pd = [ev.clientX, ev.clientY]; }); d.addEventListener('pointerup', function (ev) { var p = d._pd; d._pd = null; if (p && Math.abs(ev.clientX - p[0]) + Math.abs(ev.clientY - p[1]) < 10 && !(d._t && Date.now() - d._t < 450)) { d._t = Date.now(); T2.huntAdd(1); } });   // a touch tap: the drag start can swallow the click
    });
    var wb = document.getElementById('t2wbox'); if (wb && T2.huntNow()) wb.onclick = function (e) { e.stopPropagation(); T2.huntAdd(T2.huntN() > T2.huntRange()[0] ? -1 : 1); };   /* tap the box: one die back out (an empty box takes one in) */
  };
})();
