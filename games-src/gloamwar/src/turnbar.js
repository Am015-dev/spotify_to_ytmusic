/* Turn bar and action list (owner 19 Dec: "it's not a game: select a dice, there is no strategy").
   The map stays the screen. Beside it (PC) or along its bottom edge (phone) ONE list of every meaningful action this turn, each with
   its consequence (attack odds, Watch risk, what a levy does), and the rival's last moves. Tap a row = do exactly that action.
   The dice still work the board way: lift a die and its targets glow; the list then shows only that die's uses.
   The one sentence on the mat becomes the turn banner: 'Your turn: 2 of 4 dice left. Choose an action'. Loaded after tab2.js. */
var TW = { rows: [] };
TW.me = function () { return T2.me(); };
TW.left = function (s) { return G.dice[s].filter(function (f, k) { return !G.used[s][k]; }).length; };
TW.mine = function () { return !!(G && !G.win && G.phase === 'act' && !G.pend && !SIMPLE.pending && T2.myTurn()); };
TW.odds = function (r) { return r >= 1.5 ? 'likely win' : r >= 1.05 ? 'even fight' : r >= 0.7 ? 'long shot' : 'hopeless'; };
TW.key = function (m, o) {   // one row per distinct action: per nation for a levy, per card, per attack target
  if (m.a === 'dip') return 'dip' + m.n; if (m.a === 'card') return 'card' + m.c;
  if (o.atk) return 'atk' + o.atk.to; if (m.a === 'lmove' || m.a === 'amove') return 'march'; return m.a;
};
TW.opts = function () {
  var s = TW.me(), allow = SIMPLE.cats(), best = {}, per = {};
  var ms = validMoves(G).filter(function (m) { return m.t === 'die' && m.a !== 'skip' && T2.inPlayMove(m) && (T2.sel < 0 || m.i === T2.sel); });
  AI._memo = {};
  ms.forEach(function (m) {
    var c = sCat(m); if (!allow[c]) return; var o = { m: m, c: c }, v;
    if (m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie') { o.atk = sAtk(s, m); if (!o.atk) return; }
    try { v = scoreTop(G, s, m, 'hard'); } catch (e) { v = -9; } if (m.as) v -= 0.01; o.v = v;
    var k = TW.key(m, o); if (!best[k] || v > best[k].v) best[k] = o;
  });
  var ord = SIMPLE.CAT_ORD, list = Object.keys(best).map(function (k) { return best[k]; }).filter(function (o) { return o.v > -3; });
  list.sort(function (a, b) { return b.v - a.v; });   // the strongest levy and card of each kind survive the cut; the shown order is neutral (below)
  if (T2.sel < 0) list = list.filter(function (o) { var k = o.m.a === 'dip' ? 'dip' : o.c === 'card' ? 'card' : ''; if (!k || !per[k]) { per[k] = 1; return true; } return false; }).slice(0, 7);   // one levy, one card: room for every kind
  list.sort(function (a, b) { return (ord.indexOf(a.c) - ord.indexOf(b.c)) || (a.m.i - b.m.i); });
  list.forEach(function (o) {
    if ((o.m.a === 'amove' || o.m.a === 'lmove') && !o.mv) o.mv = sMarch(s, o.m);
    var L = SIMPLE.label(o); o.t = L[0]; o.s = TW.say(o, L[1]); o.rid = L[2];
    if (o.atk) { var b = battleOdds(G, s, o.m.from || o.atk.from, o.atk.to); o.s = 'your ' + o.atk.ua + ' vs ' + o.atk.ud + ': ' + TW.odds(b ? b.r : o.atk.ua / Math.max(1, o.atk.ud)); }
    if (o.mv) o.rid = o.mv.to;
    o.f = G.dice[s][o.m.i];
  });
  return list;
};
TW.say = function (o, d) {   // the consequence in at most 8 words (UI-BAR 5)
  var m = o.m, F = G.F;
  switch (m.a) {
    case 'cmove': return F.road >= 0 ? 'one step up; the Watch rolls' : '+1 step; Watch finds it ' + Math.round(riskOfMove(G) * 100) + '%';
    case 'chide': return 'hidden again, safe to walk';
    case 'amove': case 'lmove': return o.mv ? 'from ' + rn(o.mv.from) + ' to ' + rn(o.mv.to) : 'move up to two armies';
    case 'dip': return G.pol[m.n].s <= 1 ? 'it goes to war' : 'one step nearer war';
    case 'recruit': return 'new troops in your cities';
    case 'draw': return 'one more card in hand';
    case 'minion': case 'hero': return '+1 action die from now on';
    case 'csep': return 'wakes a nation, leaves the relic';
    case 'charmove': return 'heroes lead your armies';
    case 'card': return String(CARD[m.c].text || '').split('. ')[0].split(/\s+/).slice(0, 7).join(' ').replace(/[,;:.]$/, '');
  }
  return String(d || '').split(/\s+/).slice(0, 8).join(' ').replace(/[,;:]$/, '');
};
TW.log = function () {   // the rival's last 3 moves in the player's words
  var rv = other(TW.me()), out = [];
  for (var i = G.log.length - 1; i >= 0 && out.length < 3; i--) { var e = G.log[i]; if (e.s !== rv) continue; var t = ''; try { t = T2.sum1(e); } catch (x) { } if (t && out.indexOf(t) < 0) out.push(t); }
  return out;
};
TW.go = function (k) {
  var o = TW.rows[k]; if (!o || !TW.mine()) return;
  var c0 = SIMPLE.choose; SIMPLE.choose = function (x) { SIMPLE.choose = c0; x.atk = o.atk; x.mv = o.mv; x.c = o.c; c0(x); };
  try { T2.play(o.m, o.atk ? { from: o.m.from, to: o.atk.to } : o.mv ? { from: o.mv.from, to: o.mv.to } : null); } finally { SIMPLE.choose = c0; }
};
TW.wide = function () { return !(window.PH && PH.on) && innerWidth >= 900 && innerWidth >= innerHeight; };
TW.facesHtml = function () { var me = TW.me(), fs = (FACES[me] || []).filter(function (f, k, a) { return a.indexOf(f) === k; });
  return '<div class="twfs"><p>Your dice faces</p><ul>' + fs.map(function (f) { return '<li>' + T2.dieHtml(f, 'twd', '', 28) + '<span><b>' + T2.esc(DICE.word(f)) + '</b>: ' + T2.esc(DICE.short(me, f)) + '</span></li>'; }).join('') + '</ul></div>'; };
TW.howHtml = function (open) {   // wide PC: the turn's six steps in one cheat-sheet, so the right column is never mostly empty
  if (!window.T2 || !T2.STEPS || !G) return '';
  var cur = -1; try { cur = T2.phase().i; } catch (e) { }
  /* M1/N1: same on every state: collapsed to one line while the action list fills the column (and always after turn 1); open only where it is the one thing that fills an otherwise empty column */
  return '<details class="twhow"' + (open ? ' open' : '') + '><summary>How a turn goes</summary><ol>' + T2.STEPS.map(function (st, k) { return '<li' + (k === cur ? ' class="now"' : '') + '><b>' + T2.esc(st[3]) + '</b>: ' + T2.esc(T2.STEXT[st[0]] || '') + '</li>'; }).join('') + '</ol></details>';
};
TW.paint = function () {
  var app = document.getElementById('app'); if (!app) return;
  var el = T2.el('twActs', 'div', app); el.setAttribute('data-tbl-chrome', '1');
  if (!T2.active() || !G || G.win) { el.hidden = true; return; }
  var mine = TW.mine(), me = TW.me(), h = '';
  TW.rows = mine ? TW.opts() : [];
  var hand = T2.has('cards') && G.hand && G.hand[me] || [];   // N2: the player's hand is always a visible row of cards (tap one to read it)
  if (hand.length && !document.querySelector('#t2tray .t2hand .t2card')) h += '<div class="twhand"><span class="twhl">Hand: ' + hand.length + (hand.length === 1 ? ' card' : ' cards') + '</span>' + hand.map(function (cid) { return '<button type="button" class="twhc' + (CARD[cid].deck[0] === 'G' ? ' g' : '') + '" data-c="' + cid + '">' + T2.esc(CARD[cid].n) + '</button>'; }).join('') + '</div>';
  if (mine) {
    h += '<p class="twh">' + (T2.sel >= 0 ? DICE.word(G.dice[me][T2.sel]) + ' die: its actions' : 'Choose an action') + (TW.rows.length > 1 ? '<i class="twsw"> · swipe ›</i>' : '') + '</p>';
    h += '<div class="twgrid">' + TW.rows.map(function (o, k) {
      return '<button type="button" class="twr" data-k="' + k + '"' + (o.rid ? ' data-rid="' + o.rid + '"' : '') + '>' + T2.dieHtml(o.f, 'twd', '', 26) +
        '<span class="twt"><b>' + T2.esc(o.t) + '</b><em>' + T2.esc(o.s) + '</em></span></button>';
    }).join('') + '</div>';
    if (!TW.rows.length) h += '<p class="twn">No useful action: set a die aside or pass</p>';
  } else if (TW.wide() && G.phase === 'company' && !G.pend && !SIMPLE.pending && T2.myTurn()) {   // critic 7: the relic step fills the column with its real choices (same rows as the action list)
    var dc = null; try { dc = SIMPLE.decide(); } catch (e) { }
    var nd = 0; TW.crows = (dc && dc.opts || []).map(function (o) { var L = SIMPLE.label(o); return { o: o, t: L[0], s: L[1], rid: L[2], x: / and /.test(L[1]) ? 0 : 1 }; })
      .sort(function (a, b) { return (a.o.m.t === 'declare') - (b.o.m.t === 'declare') || a.x - b.x; }).filter(function (c) { return c.o.m.t !== 'declare' || nd++ < 3; });   // the best three cities (one that heals or wakes first); the rest glow on the map
    if (TW.crows.length) h += '<p class="twh">Your relic</p>' + TW.crows.map(function (c, k) {
      return '<button type="button" class="twr twc" data-ck="' + k + '"' + (c.rid ? ' data-rid="' + c.rid + '"' : '') + '><span class="twt"><b>' + T2.esc(c.t) + '</b><em>' + T2.esc(c.s) + '</em></span></button>'; }).join('');
  } else if (!SIMPLE.pending && G.phase === 'act' && !human(sideToAct(G))) h += '<p class="twh">' + T2.rival() + ' is moving</p>';
  var lg = TW.wide() ? TW.log() : [];
  if (lg.length) h += '<p class="twh">' + T2.rival() + ' last did</p><ol class="twl">' + lg.map(function (t) { return '<li>' + T2.esc(t) + '</li>'; }).join('') + '</ol>';
  if (TW.wide()) h += TW.howHtml(false);   // critic 7: collapsed in every state
  if (h && TW.wide() && !T2.wide3()) h += TW.facesHtml();   // G3: what each of your die faces does fills the column's free bottom (wide PC: the left column, T2.side)
  el.innerHTML = h; el.hidden = !h;
  if (!TW.wide()) { var bd = document.getElementById('board'), r = bd && bd.getBoundingClientRect(); el.style.bottom = r ? Math.max(0, innerHeight - r.bottom) + 'px' : ''; el.style.top = '';
    var eh = el.hidden ? 0 : el.offsetHeight; if (Math.abs(eh - (TW.lastH || 0)) > 8) { TW.lastH = eh; try { if (!T2.userCam || Date.now() - T2.userCam > 20000) T2.fitAll(); } catch (e) { } } }   // critic 7: the taller two-row strip never covers the map's foot
  else {   // PC: the free part of the side column, under the tray's own contents (rival dice, hand, your dice)
    var lo = 0; [].forEach.call(document.querySelectorAll('#t2tray > *, #t2mat'), function (c) { var q = c.getBoundingClientRect(); if (q.height) lo = Math.max(lo, q.bottom); });
    el.style.bottom = ''; el.style.top = lo ? Math.round(lo + 6) + 'px' : '';
    var fsb = el.querySelector('.twfs'); if (fsb && el.scrollHeight > el.clientHeight + 1) fsb.remove();   var hw = el.querySelector('.twhow'); if (hw && el.scrollHeight > el.clientHeight + 1) hw.remove();   // no room: the actions come first
  }
  [].forEach.call(el.querySelectorAll('.twhc'), function (b) { b.onclick = function () { T2.cardZoom(b.getAttribute('data-c')); }; });
  TW.cue();
  [].forEach.call(el.querySelectorAll('.twr'), function (b) {
    b.onclick = b.hasAttribute('data-ck') ? function () { var c = TW.crows[+b.getAttribute('data-ck')]; if (c && G.phase === 'company') SIMPLE.choose(c.o); } : function () { TW.go(+b.getAttribute('data-k')); };
    b.onmouseenter = b.onfocus = function () { TW.peek(b.getAttribute('data-rid')); };
    b.onmouseleave = b.onblur = function () { TW.peek(null); };
  });
};
TW.cue = function () {   // critic 7 (UI-BAR 10): on PC the relic step's one line sits beside the hero, not 1000px away in the column
  var on = TW.wide() && !TW.guide.on && G && !G.win && G.phase === 'company' && !G.pend && !SIMPLE.pending && T2.myTurn(), co = document.getElementById('company'), q = co && co.getBoundingClientRect();
  var c = document.getElementById('twCue'); document.body.classList.toggle('twcue', !!(on && q && q.width));
  if (!on || !q || !q.width) { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('div'); c.id = 'twCue'; c.setAttribute('role', 'status'); c.setAttribute('data-tbl-chrome', '1'); document.getElementById('app').appendChild(c); }
  var t = T2.say || ''; if (c._t !== t) { c._t = t; c.innerHTML = '<p>' + T2.esc(t) + '</p>'; }
  var p = TW.place(q, c.offsetWidth, c.offsetHeight); if (p) { c.style.left = p[0] + 'px'; c.style.top = p[1] + 'px'; }
};
TW.peek = function (rid) {   // preview: the row's region rings on the map before you commit
  document.querySelectorAll('.twpeek').forEach(function (e) { e.classList.remove('twpeek'); });
  if (!rid) return; var p = document.querySelector('#regions [data-r="' + rid + '"], [data-rid="' + rid + '"]:not(.twr)'); if (p) p.classList.add('twpeek');
};
// the one sentence on the mat is the turn banner while it is your move and nothing is lifted
(function () {
  if (!window.T2) return;
  var cap = T2.caption; T2.caption = function () {
    var s = cap.apply(this, arguments);
    try { if (TW.mine() && T2.sel < 0 && !T2.from && !T2.lamp) { var me = TW.me(); return 'Your turn: ' + TW.left(me) + ' of ' + G.dice[me].length + ' dice left'; } } catch (e) { }
    return s;
  };
  var paint = T2.paint; T2.paint = function () { paint.apply(this, arguments); try { TW.paint(); } catch (e) { } };
  addEventListener('resize', function () { try { if (T2.active()) TW.paint(); } catch (e) { } });
})();
// ---------------------------------------------------------------- Start = the board game; the first one is a guided round
TW.start = function () {
  try { localStorage.setItem('gw-played', '1'); } catch (e) { }
  var first = true; try { first = !localStorage.getItem('gw-guide1'); } catch (e) { }
  startGame({ side: UI.side || 'D', level: UI.level || 'normal' }); if (first) TW.guide.begin();
};
/* the guided first round: each step points at the real thing it names; action steps advance when you do them, look steps have Next.
   Texts stay <= 8 words (UI-BAR 5). TW.guide.state() -> {on, i, id, target, ptr} for tests. */
TW.guide = { on: false, i: 0 };
TW.guide.steps = [
  { id: 'start', sel: '#company', say: 'Tap your relic to begin the turn', done: function () { return G.phase !== 'company'; } },
  { id: 'roll', sel: '#t2roll', say: 'Roll your action dice: tap the tray', done: function () { return G.phase === 'act'; } },
  { id: 'banner', sel: '.t2say', say: 'Your turn, and how many dice are left', next: 1 },
  { id: 'dice', sel: '#t2tray .t2dd .t2d', say: 'Each die you roll is one action', next: 1 },
  { id: 'list', sel: '#twActs .twr', say: 'Every action you can take, with its cost', next: 1 },
  { id: 'act', sel: '#twActs .twr, #t2tray .tgt, #t2tray .t2tok', say: 'Tap an action to spend a die', done: function (g) { return TW.usedN() > g.u0 && !(G.pend && human(sideToAct(G))); } },
  { id: 'rival', sel: '.t2say', say: 'The rival answers: one die at a time', done: function () { return TW.mine(); } },
  { id: 'map', sel: '#t2tray .t2dd .t2d', say: 'Or lift a die, then tap the map', done: function (g) { return TW.usedN() > g.u1 || G.turn > g.t0; } },
  { id: 'goal', sel: '#company, #t2road, .t2say', say: 'Walk the relic home, or take cities', next: 1, last: 1, free: 1 }
];
TW.usedN = function () { var s = TW.me(); return G && G.used[s] ? G.used[s].filter(function (x) { return x; }).length : 0; };
TW.guide.begin = function () { var g = TW.guide; g.on = true; g.i = 0; g.t0 = null; g.u0 = 0; g.u1 = 0; g.tick(); };
TW.guide.end = function () { var g = TW.guide; g.on = false; try { localStorage.setItem('gw-guide1', '1'); } catch (e) { } ['twCoach', 'twPtr'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); };
TW.guide.go = function () { var g = TW.guide; if (g.steps[g.i].last) return g.end(); g.i++; g.u0 = g.u1 = TW.usedN(); g.tick(); };
TW.guide.target = function () {
  var st = TW.guide.steps[TW.guide.i], ok = function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  var parts = st.sel.split(','); for (var k = 0; k < parts.length; k++) { var e = [].filter.call(document.querySelectorAll(parts[k]), ok)[0]; if (e) return e; }   // the first part that is on screen wins
  return null;
};
TW.guide.tick = function () {
  var g = TW.guide; clearTimeout(g.to); if (!g.on) return;
  if (!G || G.win || !T2.active()) { g.to = setTimeout(g.tick, 400); return; }
  if (G.pend && G.pend.h === 'discard') { ['twCoach', 'twPtr'].forEach(function (id) { var e = document.getElementById(id); if (e) e.hidden = true; }); g.to = setTimeout(g.tick, 300); return; }   // one instruction at a time: the mat says "discard one glowing card"
  var cEl = document.getElementById('twCoach'); if (cEl) cEl.hidden = false;
  if (g.t0 == null) g.t0 = G.turn;
  if (g.i > 0 && g.steps[g.i].next && !g.steps[g.i].free && !TW.mine()) { g.to = setTimeout(g.tick, 300); return; }   // look steps wait for your free die (the rival may still be rolling)
  var st = g.steps[g.i];
  if (st.done && st.done(g)) { g.go(); return; }
  var t = g.target(), app = document.getElementById('app');
  var c = T2.el('twCoach', 'div', app), p = T2.el('twPtr', 'div', app); c.setAttribute('role', 'status');
  c.innerHTML = '<p>' + T2.esc(typeof st.say === 'function' ? st.say() : st.say) + '</p><span class="twcb">' + (st.next ? '<button type="button" class="twnx">' + (st.last ? 'Play on' : 'Next') + '</button>' : '') +
    '<button type="button" class="twsk">Skip guide</button></span>';
  c.querySelector('.twsk').onclick = g.end; var nx = c.querySelector('.twnx'); if (nx) nx.onclick = g.go;
  c.setAttribute('data-step', st.id); p.hidden = !t;
  if (t) {   // the pointer sits on the named thing; the card sits beside it, inside the screen, never on top of it
    var r = t.getBoundingClientRect(), cw = c.offsetWidth, ch = c.offsetHeight, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    p.style.left = Math.round(cx - 22) + 'px'; p.style.top = Math.round(cy - 22) + 'px'; p.setAttribute('data-for', st.id);
    var pos = TW.place(r, cw, ch); c.style.left = pos[0] + 'px'; c.style.top = pos[1] + 'px';
  }
  g.to = setTimeout(g.tick, 350);
};
TW.place = function (r, cw, ch) {   // the coach card goes where it hides neither the named thing nor anything that glows or can be tapped now
  var W = innerWidth, H = innerHeight, cl = function (v, a, b) { return Math.round(Math.max(a, Math.min(b, v))); }, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  var R = function (sel) { return [].map.call(document.querySelectorAll(sel), function (e) { return e.getBoundingClientRect(); }).filter(function (q) { return q.width > 0; }); };
  var hard = R('#t2top button, .t2turn, #t2rim > *, .t2say, #twActs .twr, #twActs .twhc, #t2tray .t2d, #t2tray .t2card, #t2tray .tgt, #t2tray button, #company'), soft = R('.pulse, .tgt, .t2pulse');
  var hero = R('#company'), avoid = [r].concat(hero, hard, soft), wt = function (k) { return k <= hero.length ? 400 : k <= hero.length + hard.length ? 40 : 1; };   // G3: the hero is never covered either   // the named thing, then buttons and tracks, then glowing map regions
  var bd = (document.getElementById('board') || document.body).getBoundingClientRect();
  var cand = [[cx - cw / 2, r.bottom + 12], [cx - cw / 2, r.top - ch - 12], [r.left - cw - 16, cy - ch / 2], [r.right + 16, cy - ch / 2],
    [bd.left + (bd.width - cw) / 2, bd.top + 36], [bd.left + (bd.width - cw) / 2, bd.top + bd.height / 2 - ch / 2], [bd.left + (bd.width - cw) / 2, bd.bottom - ch - 12], [bd.left + 12, bd.top + 36], [bd.right - cw - 12, bd.bottom - ch - 12]];
  var tw = document.getElementById('twActs'), twr = tw && !tw.hidden && tw.getBoundingClientRect(); if (twr && twr.height && twr.top > cy - 200) cand.push([cx - cw / 2, twr.top - ch - 10]);   // phone: just above the action strip, next to a target at the table edge
  var best = null, bo = 1e12;
  cand.forEach(function (p) {
    var x = cl(p[0], TW.wide() ? Math.round(W * .5) : 8, W - cw - 8),   // PC: the card stays on the right half (Next / Skip never jump sides)
        y = cl(p[1], 8, H - ch - 8), o = 0;
    avoid.forEach(function (q, k) { var a = Math.max(0, Math.min(x + cw, q.right) - Math.max(x, q.left)) * Math.max(0, Math.min(y + ch, q.bottom) - Math.max(y, q.top)); o += a * wt(k); });
    o += Math.hypot(x + cw / 2 - cx, y + ch / 2 - cy) * 150;   // G3 (UI-BAR 10): the card stays next to what it names
    if (o < bo) { bo = o; best = [x, y]; }
  });
  return best;
};
TW.guide.state = function () {
  var g = TW.guide, st = g.steps[g.i], t = g.on && g.target(), p = document.getElementById('twPtr'), pr = p && !p.hidden && p.getBoundingClientRect(), tr = t && t.getBoundingClientRect();
  var hit = !!(pr && tr && pr.left + pr.width / 2 >= tr.left - 1 && pr.left + pr.width / 2 <= tr.right + 1 && pr.top + pr.height / 2 >= tr.top - 1 && pr.top + pr.height / 2 <= tr.bottom + 1);
  return { on: g.on, i: g.i, id: st && st.id, say: st && st.say, target: !!t, ptrOnTarget: hit };
};
addEventListener('load', function () {
  startMain = TW.start; var sb = document.getElementById('startB'); if (sb) sb.onclick = TW.start;
  var row = sb && sb.parentNode; if (row && !document.getElementById('chapB')) {   // the story chapters stay one tap away
    var b = document.createElement('button'); b.type = 'button'; b.id = 'chapB'; b.className = 'btn big'; b.textContent = 'Chapters';
    b.onclick = function () { try { localStorage.setItem('gw-played', '1'); } catch (e) { } if (window.CAMP && CAMP.open) CAMP.open(); }; row.appendChild(b);
    var l = document.createElement('button'); l.type = 'button'; l.id = 'learnB'; l.className = 'btn big'; l.textContent = 'Learn to play';
    l.onclick = function () { TW.start(); if (!TW.guide.on) TW.guide.begin(); }; row.insertBefore(l, b);
  }
});
