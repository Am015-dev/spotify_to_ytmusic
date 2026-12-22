/* Phone turn screen (owner 21 Dec: "unplayable on phone"). Loaded last; portrait or < 900 px only, the PC table is untouched.
   The map fills the screen. ONE sheet at the bottom (#phSheet) holds the one line and ONE thing: the actions, the dice, the cards, or the
   question on the table. Tap a choice = the map glides to its place and the sheet says what it does; the gold button does it.
   The camera is computed from the map data (the phone board is flat), never measured: WebKit reports old boxes during a transform.
   Presentation only: every move is a legal move from validMoves(G), played through T2.play / T2.tapRegion. */
var PH = { on: false, tab: null, pick: null, fkey: '' };
PH.want = function () { return true; };   // one table for every screen (owner 22 Dec): wide = the sheet stands at the right
PH.wide = function () { return innerWidth > innerHeight; };   // a phone on its side: the sheet stands at the right
PH.cap1 = function (s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
PH.sync = function () {   // move the table's own parts into the sheet (phone) or back to the grid (PC)
  var on = T2.active() && PH.want(), app = document.getElementById('app'); if (!app || !document.getElementById('t2tray')) return;
  var parts = ['t2mat', 'phTabs', 'twActs', 't2tray'], tabs = T2.el('phTabs', 'div', app); T2.el('twActs', 'div', app);
  if (on !== PH.on || (on && !document.getElementById('phSheet'))) {
    PH.on = on; document.body.classList.toggle('gwp', on); PH.pick = null; PH.fkey = '';
    var sh = T2.el('phSheet', 'div', app); sh.setAttribute('data-tbl-chrome', '1');
    parts.forEach(function (id) { var e = document.getElementById(id); if (e) (on ? sh : app).appendChild(e); });
    if (!on) { document.getElementById('twActs').removeAttribute('data-mode'); tabs.innerHTML = ''; PH.mark(null); }
  }
};
// ---------------------------------------------------------------- the camera, from map data
PH.avg = function () { if (!PH._avg) { var s = 0; REGIONS.forEach(function (r) { var b = PH.box([r.id]); s += Math.sqrt((b.r - b.l) * (b.b - b.t)); }); PH._avg = s / REGIONS.length; } return PH._avg; };
PH.box = function (rids) { var u = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }; rids.forEach(function (id) { (REG[id].poly || [[REG[id].x, REG[id].y]]).forEach(function (q) { u.l = Math.min(u.l, q[0]); u.r = Math.max(u.r, q[0]); u.t = Math.min(u.t, q[1]); u.b = Math.max(u.b, q[1]); }); }); return u; };
PH.view = function () {   // the part of the map nothing covers
  var top = document.getElementById('t2rim'), sh = document.getElementById('phSheet'), W = innerWidth, H = document.getElementById('board').clientHeight || innerHeight, s = sh.getBoundingClientRect(), side = PH.wide();
  var t = Math.max(0, top.getBoundingClientRect().bottom), r = side ? s.left : W, b = side ? H : Math.max(t + 120, s.top);
  return { l: 0, t: t, r: r, b: b, w: r, h: b - t, cx: r / 2, cy: (t + b) / 2 };
};
PH.minK = function () { var V = PH.view(); return PH.wide() ? Math.min(V.w / MAPW, V.h / MAPH) : Math.max(V.w / MAPW, V.h * .6 / MAPH); };   // computer: the whole map fits; phone: the land spans the screen
PH.clamp = function (c) {
  var V = PH.view(), mw = MAPW * c.k, mh = MAPH * c.k;
  c.tx = mw <= V.w ? V.cx - mw / 2 : Math.min(V.l, Math.max(V.r - mw, c.tx)); c.ty = mh <= V.h ? V.t : Math.min(V.t, Math.max(V.b - mh, c.ty)); return c;
};
PH.read = function () { return PH.wide() ? PH.minK() : 96 / PH.avg(); };   // the zoom where a region is about two fingers wide (computer: the whole map, it never moves by itself)
PH.cam = function (rids, share, kMin, kMax) {   // kMin >= the zoom where the map spans the view
  rids = (rids || []).filter(function (r) { return REG[r]; }); if (!rids.length) return null;
  var V = PH.view(), u = PH.box(rids), k = Math.max(kMin, Math.min(kMax, V.w * share / (u.r - u.l), V.h * share / (u.b - u.t)));
  var up = 20;   // the figures stand up out of their regions
  return PH.clamp({ k: k, tx: V.cx - (u.l + u.r) / 2 * k, ty: V.cy + up - (u.t + u.b) / 2 * k });
};
PH.look = function (rids, share) {
  if (rids.every(function (r) { return DIR.where(r) !== 'off'; })) return;   // the map holds still unless the place is out of view
  var cam = PH.cam(rids, share || .7, Math.max(PH.minK(), PH.read() * .62), PH.wide() ? PH.minK() : PH.read() * 1.25); if (!cam) return;
  DIR.closeDecide(); DIR.glide(cam, 380, 'look', function () { DIR.openDecide(); }); PH.mark(PH.marked);   // the outline and name are sized for the zoom it lands on
};
PH.follow = function () {   // a new question or a new choice: the map goes to where it happens (once; after that the player may drag it away)
  if (!PH.on || !DIR.on() || !DIR.ready || DIR.busy() || !(T2.myTurn() || SIMPLE.pending)) return;
  var key = [PH.state(), SIMPLE.pending, PH.pick && PH.pick.id].join('|'); if (key === PH.fkey) return; PH.fkey = key;
  if (T2.sel >= 0 && !PH.pick && !T2.from) return;   // a lifted die: its uses are listed, the board holds still
  var p = PH.pick && PH.pick.o, r = p ? (p.rids || []).concat(p.from || []) : DIR.homeRids(); if (r.length && (p || r.length <= 6)) PH.look(r, p ? .6 : .8);
};
PH.state = function () { return G ? [G.turn, G.phase, G.log.length, G.pend && G.pend.h, G.pend && JSON.stringify(G.pend.d || '').length, T2.from, T2.sel, T2.split ? 1 : 0, (G.used[T2.me()] || []).join('')].join(':') : ''; };
// ---------------------------------------------------------------- the choices
PH.CTA = { attack: 'Attack', lattack: 'Attack', sortie: 'Attack', amove: 'March', lmove: 'March', cmove: 'Walk', chide: 'Hide', dip: 'Levy', card: 'Play it', recruit: 'Raise troops', draw: 'Draw', minion: 'Call', hero: 'Call', csep: 'Send', charmove: 'Move', nzmove: 'Fly', pass: 'Wait', declare: 'Rest here', road: 'Enter' };
PH.act = function (o, k) {   // one row of the action list, with its place on the map and its whole consequence
  var m = o.m, me = T2.me(), L = SIMPLE.label(o), risk = Math.round(riskOfMove(G) * 100), r = { id: 'a' + k + o.t, t: o.t, f: o.f, s: PH.cap1(L[1]) + '.', cta: PH.CTA[m.a] || 'Do it', rids: [], go: function () { TW.go(k); } };
  if (o.atk) { r.rids = [o.atk.to]; r.from = [m.from || o.atk.from]; r.atk = 1; r.s = 'Your ' + o.atk.ua + ' troops against ' + o.atk.ud + '. You may lose some.'; var b = o.s.split(': ')[1] || ''; r.tag = b; r.s = PH.cap1(b) + ': ' + r.s.charAt(0).toLowerCase() + r.s.slice(1); }
  else if (o.mv) { r.rids = [o.mv.to]; r.from = [o.mv.from]; r.s = 'The army leaves ' + rn(o.mv.from) + ' for ' + rn(o.mv.to) + '.'; }
  else if (m.a === 'dip') { r.rids = [T2.capOf(m.n)]; r.s = G.pol[m.n].s <= 1 ? 'They go to war: their armies can now march and attack.' : 'One step nearer war: ' + G.pol[m.n].s + ' steps to go. At war their armies can fight.'; }
  else if (m.a === 'recruit') r.rids = recruitSpots(G, me, 'r').concat(recruitSpots(G, me, 'e')).filter(function (x, i, a) { return a.indexOf(x) === i; });
  else if (m.a === 'cmove') { r.rids = [G.F.loc]; r.t = G.F.road >= 0 ? 'Climb the road' : r.t; r.tag = risk + '% risk'; r.s = 'One step nearer the Furnace. The Watch finds it ' + risk + ' times in 100' + (risk ? ', and that adds corruption.' : '.'); }
  else if (m.a === 'card') { r.card = m.c; r.s = CARD[m.c].text; }
  else if (m.a === 'charmove') r.rids = [G.C[COMPANIONS.concat(['queen', 'kindled']).filter(function (c) { return isOnMap(G, c) && charTargets(G, c).length; })[0]]];
  else if (o.rid || m.to) r.rids = [o.rid || m.to];
  if (/^(recruit|charmove|nzmove)$/.test(m.a)) r.now = 1;   // the place is asked next: no page in between
  r.rids = r.rids.filter(function (x) { return REG[x]; }); return r;
};
PH.of = function (m, extra) { var L = SIMPLE.label({ m: m }); return Object.assign({ id: 'm' + JSON.stringify(m), t: L[0], s: L[1] ? PH.cap1(L[1]) + '.' : '', cta: PH.CTA[m.t] || (m.t === 'absorb' || m.t === 'taint' ? 'Accept' : 'Do it'), rids: L[2] && REG[L[2]] ? [L[2]] : [], go: function () { T2.play(m); } }, extra || {}); };
PH.WORD = { from: ['Army at '], go: ['To '], atk: ['Attack ', 'Attack', 'Both sides roll dice. You may lose troops.'], rec: ['Troops at '], nat: [''], hero: ['Hero at '] };
PH.roadAfter = function (m) { var c = aiClone(G); return DIR.on2(c, function () { performMove(c, m); var t = SIMPLE.track(); return 'Relic road ' + Math.max(0, t.w) + ' of ' + t.n; }) || ''; };
PH.choices = function () {   // the question on the table (relic step, a move in progress, a battle, a found relic) as buttons
  var tg = T2.tg || {}, P = SIMPLE.pending, p = G.pend, out = [], now = function (t, f, gold) { out.push({ id: t, t: t, s: '', now: 1, gold: gold, go: f }); }, cards = Object.keys(tg.card || {}).length;
  if (tg.bdice) now(tg.bdice.cont ? 'Continue' : cards ? 'Roll without a card' : 'Roll the battle dice', function () { if (tg.bdice.cont) SIMPLE.act('cont'); else T2.play(tg.bdice.m); }, 1);
  if (tg.wbox) now('Continue', function () { SIMPLE.act('cont'); }, 1);
  if (P || !T2.myTurn()) return out;
  if (G.phase === 'company' && !p) {
    var n = 0; validMoves(G).forEach(function (m) {
      if (m.t === 'cdone') out.unshift({ id: 'cdone', t: 'Start turn ' + G.turn, s: 'The relic stays hidden', now: 1, gold: 1, go: function () { T2.play(m); } });
      else if (m.t === 'declare') { if (n++ < 6) { var o = PH.of(m); o.t = 'Rest at ' + rn(m.to); var heal = dawnHold(G, m.to) && G.F.taint > 0; o.s = (heal ? 'Heals 1 corruption, but the Watch then knows where it is.' : 'The relic moves there for real. The Watch then knows where it is.'); out.push(o); } }
      else if (m.t === 'guide') out.push(PH.of(m, { t: 'Let ' + CHARS[m.c].short + ' guide', s: 'Now ' + CHARS[G.F.guide].short + ' guides the relic. With ' + CHARS[m.c].short + ': ' + CHARS[m.c].guide, cta: 'Change guide', rids: REG[G.F.loc] ? [G.F.loc] : [] }));
      else out.push(PH.of(m));
    }); return out;
  }
  if (p && p.h === 'damage') return validMoves(G).map(function (m) { return PH.of(m); });
  if (T2.split) return T2.split.map(function (m) { var k = units(m.u); return { id: 'sp' + k + JSON.stringify(m.u), t: k + (k === 1 ? ' troop marches' : ' troops march'), s: '', now: 1, go: function () { T2.play(m); } }; });
  (tg.btok || []).forEach(function (o) { var L = SIMPLE.label({ m: o.m }), named = L[0] !== o.m.t; out.push({ id: 'b' + JSON.stringify(o.m), t: named ? L[0] : o.w, s: named ? PH.cap1(L[1]) : '', now: 1, go: function () { T2.play(o.m); } }); });
  if (tg.taint) out.push(PH.of(tg.taint.m));
  Object.keys(tg.r || {}).forEach(function (rid) {
    var a = tg.r[rid], x = a.filter(function (q) { return q.kind === 'atk'; })[0] || a[0], w = PH.WORD[x.kind] || PH.WORD.go;
    var ret = x.m.t === 'retreat';
    out.push({ id: 'r' + rid, place: 1, now: x.kind !== 'atk', t: (ret ? 'Retreat to ' : w[0]) + rn(rid), s: ret ? 'The army lives, but this region is lost.' : x.kind === 'atk' ? w[2] : p && p.h === 'reveal' ? PH.roadAfter(x.m) : '', cta: w[1], rids: [rid], from: T2.from ? [T2.from] : [], atk: x.kind === 'atk', go: function () { T2.tapRegion(rid); } });
  });
  if (T2.from) now('Another army', function () { T2.from = null; render(); });
  if (tg.die) now('Done', function () { T2.play(tg.die.m); }, !Object.keys(tg.r || {}).length || p && /^[al]move$/.test(p.h));   // something still to place: Done is not the gold one
  return out;
};
// ---------------------------------------------------------------- the sheet
PH.mode = function () {
  if (!G || G.win && !DIR.cur) return 'wait'; if (DIR.cur) return 'shot'; var P = SIMPLE.pending;
  if (P === 'roll' || (T2.huntNow && T2.huntNow())) return 'tray';
  if (TW.mine()) return T2.sel >= 0 || T2.lamp ? 'dice' : PH.tab || 'dice';
  return PH.choices().length || Object.keys((T2.tg || {}).card || {}).length ? 'ask' : 'wait';
};
PH.face = function (cid, sub) {
  var c = CARD[cid], img = window.CARDART && CARDART[cid] && CARDIMG[CARDART[cid]];
  return '<button type="button" class="phcard' + (c.deck[0] === 'G' ? ' g' : '') + '" data-c="' + cid + '"><i' + (img ? ' style="background-image:url(' + img + ')"' : '') + '></i><b>' + T2.esc(c.n) + '</b><em>' + sub + '</em></button>';
};
PH.left = function () { var me = T2.me(); return G.dice[me].filter(function (f, i) { return !G.used[me][i] && T2.faceInPlay(f); }).length; };   // early chapters set some faces aside
PH.playable = function (cid) { return validMoves(G).filter(function (x) { return x.t === 'die' && x.a === 'card' && x.c === cid; })[0]; };
PH.good = function (o) { return 'Good now: ' + (o.mv ? 'more troops at ' + rn(o.mv.to) : o.s); };   // the first two turns: one move, and why
PH.fate = function () { return { id: 'fate', t: 'Read your fate card', now: 1, gold: 1, s: '', go: function () { var f = document.getElementById('t2fate'); if (f) f.click(); } }; };
PH.paint = function () {
  var el = document.getElementById('twActs'), tabs = document.getElementById('phTabs'), sh = document.getElementById('phSheet'), me = T2.me(), h = '', th = '', md = PH.mode(), list = [], old = el.querySelector('.phgrid, .phhand'), sc = old ? [old.scrollLeft, old.scrollTop] : null;
  var st = PH.state(); if (PH.st !== st) { PH.st = st; PH.pick = null; }
  var mine = TW.mine(), hand = T2.has('cards') && G.hand[me] || [];
  var tip = mine && md === 'dice' && T2.sel < 0 && !T2.lamp && G.turn <= 2;   // the first two turns offer one good move under the dice
  TW.rows = mine && (md === 'acts' || T2.sel >= 0 && md === 'dice' || tip) ? TW.opts() : [];
  if (mine && md === 'dice') {
    list = TW.rows.map(PH.act); var tg0 = T2.tg || {};
    if (tip) { var b0 = TW.rows.reduce(function (b, o, i, a) { return o.v > a[b].v ? i : b; }, 0); list = list.length ? [Object.assign(list[b0], { gold: 1, tag: PH.good(TW.rows[b0]) })] : []; }
    if (T2.sel >= 0 && tg0.dish) list.push({ id: 'dish', t: 'Set this die aside', now: 1, s: '', go: function () { var d = document.getElementById('t2dish'); if (d) d.click(); } });
    if (T2.sel < 0 && tg0.die) list = [{ id: 'die', t: 'Set a die aside', now: 1, gold: 1, s: 'No die has a use now', go: function () { T2.play(tg0.die.m); } }];
    else if (T2.sel < 0 && T2.fateOk()) list = [PH.fate()];
  }
  if (md === 'acts') {
    list = TW.rows.map(PH.act); var tg = T2.tg || {};
    if (G.turn <= 2 && TW.rows.length > 1) { var bi = TW.rows.reduce(function (b, o, i, a) { return o.v > a[b].v ? i : b; }, 0); list[bi].tag = PH.good(TW.rows[bi]); }   // the first two turns only, like the PC's pulse
    if (tg.seat) list.push(PH.of(tg.seat.m, { s: 'Let the rival act first. You keep your dice for later.' }));
    if (!TW.rows.length && tg.die) list.push({ id: 'die', t: 'Set a die aside', now: 1, gold: 1, s: 'It has no use now', go: function () { T2.play(tg.die.m); } });
    if (T2.fateOk()) list.unshift(PH.fate());
  } else if (md === 'ask') list = PH.choices();
  PH.list = list; if (PH.pick) { var again = list.filter(function (o) { return o.id === PH.pick.id; })[0]; PH.pick = again ? { id: again.id, o: again } : null; }
  if (mine && !PH.pick && T2.sel < 0 && !T2.lamp) {
    var tb = function (k, t, n) { return '<button type="button" role="tab" data-tab="' + k + '" aria-selected="' + (md === k) + '">' + t + (n == null ? '' : ' <i>' + n + '</i>') + '</button>'; };
    th = (md === 'dice' ? tb('acts', 'All moves') : tb('dice', 'Back to dice')) + (T2.has('cards') && md !== 'cards' ? tb('cards', 'Cards', hand.length) : '');
  }
  if (PH.pick) {
    var o = PH.pick.o, art = o.card && window.CARDART && CARDIMG[CARDART[o.card]];
    h = '<div class="phone1">' + (art ? '<i class="phart" style="background-image:url(' + art + ')"></i>' : '') + '<div><h3>' + T2.esc(o.t) + '</h3><p>' + T2.esc(o.s) + '</p></div></div>'
      + '<div class="phgo"><button type="button" class="phback">Back</button><button type="button" class="phdo" id="phDo">' + T2.esc(o.cta || 'Do it') + '</button></div>';
  } else if (md === 'cards') {
    h = '<div class="phhand">' + (hand.map(function (c) { return PH.face(c, PH.playable(c) ? 'Can play now' : 'Keep for later'); }).join('') || '<p class="phnone">No cards yet. Each turn you draw some.</p>') + '</div>';
  } else if (T2.lamp && !list.length) h = '';
  else if (list.length) {
    var gold = list.filter(function (x) { return x.gold; }), rest = list.filter(function (x) { return !x.gold; });
    var btn = function (x) { return '<button type="button" class="twr' + (x.gold ? ' gold' : '') + (x.atk ? ' atk' : '') + '" data-k="' + list.indexOf(x) + '"' + (x.rids && x.rids[0] ? ' data-rid="' + x.rids[0] + '"' : '') + '>' + (x.f ? T2.dieHtml(x.f, 'twd', '', 22) : '') + '<span class="twt"><b>' + T2.esc(x.t) + '</b>' + (x.tag || (x.now && x.s) ? '<em>' + T2.esc(x.tag || x.s) + '</em>' : '') + '</span></button>'; };
    var cards = md === 'ask' ? Object.keys((T2.tg || {}).card || {}) : [];
    if (cards.length) h += '<div class="phhand">' + cards.map(function (c) { return PH.face(c, T2.tg.card[c].discard ? 'Discard' : 'Play in battle'); }).join('') + '</div>';
    h += gold.map(btn).join('') + (rest.length ? '<div class="phgrid' + (rest.length === 1 ? ' one' : '') + '">' + rest.map(btn).join('') + '</div>' : '');
  } else if (md === 'ask') h = '<div class="phhand">' + Object.keys(T2.tg.card).map(function (c) { return PH.face(c, T2.tg.card[c].discard ? 'Discard' : 'Play'); }).join('') + '</div>';
  sh.setAttribute('data-mode', PH.pick ? 'pick' : md); el.hidden = !h; tabs.hidden = !th;
  if (tabs._h !== th) { tabs._h = th; tabs.innerHTML = th; tabs.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { PH.tab = b.getAttribute('data-tab'); T2.sfx('knock'); render(); }; }); }
  if (el._h !== h) {
    el._h = h; el.innerHTML = h; var nw = el.querySelector('.phgrid, .phhand'); if (nw && sc) { nw.scrollLeft = sc[0]; nw.scrollTop = sc[1]; }
  }
  el.querySelectorAll('.twr').forEach(function (b) { b.onclick = function () { var x = PH.list[+b.getAttribute('data-k')]; if (!x) return; if (x.now) { x.go(); return; } PH.pick = { id: x.id, o: x }; T2.sfx('lift'); render(); }; });
  el.querySelectorAll('.phcard').forEach(function (b) { b.onclick = function () { T2.sfx('card'); T2.cardZoom(b.getAttribute('data-c')); }; });
  var bk = el.querySelector('.phback'), go = el.querySelector('.phdo'); if (bk) bk.onclick = function () { PH.pick = null; T2.sfx('knock'); render(); }; if (go) go.onclick = function () { var x = PH.pick && PH.pick.o; PH.pick = null; if (x) x.go(); };
  document.querySelectorAll('#t2tray .t2d[data-i]').forEach(function (d) { d.setAttribute('data-w', DICE.word(G.dice[me][+d.getAttribute('data-i')])); });
  PH.size(); PH.mat();
  var cup = document.getElementById('t2cup'); if (cup && T2.huntNow()) { var hn = T2.huntN(); cup.textContent = hn ? 'Search with ' + hn + (hn === 1 ? ' die' : ' dice') : 'Send no dice'; }
  var dish = document.getElementById('t2dish'); if (dish && T2.sel >= 0) { dish.textContent = 'Set this die aside'; dish.classList.add('phsec'); }
  var mk = PH.pick ? PH.pick.o : T2.split && T2.split.length ? { rids: [T2.split[0].to], from: [T2.split[0].from] } : DIR.cur ? PH.shotMk : null;
  document.body.classList.toggle('phpick', !!mk && !DIR.cur); PH.mark(mk);
};
PH.mark = function (o) {   // the chosen place: outlined, named, with an arrow from the army that goes there
  PH.marked = o; var L = TB.layer('gwP'); if (!L) return; var h = '', k = MV.k || 1, fs = 15 / k;
  var name = function (rid) { var r = REG[rid], n = rn(rid), w = n.length * 8.1 + 14, b = PH.box([rid]); return '<g transform="translate(' + r.x + ',' + (b.b - fs * .9) + ') scale(' + 1 / k + ')"><rect x="' + -w / 2 + '" y="-11" width="' + w + '" height="22" rx="5"/><text y="5" font-size="15">' + T2.esc(n) + '</text></g>'; };
  if (o) {
    var fr = (o.from || [])[0], to = (o.rids || [])[0]; if (fr && to && fr !== to) { var a = REG[fr], c = REG[to], d = Math.hypot(c.x - a.x, c.y - a.y) || 1, ux = (c.x - a.x) / d, uy = (c.y - a.y) / d, s = 15 / k, ex = c.x - ux * s, ey = c.y - uy * s; h += '<path class="way" style="stroke-width:' + 5 / k + '" d="M' + a.x + ',' + a.y + 'L' + ex + ',' + ey + '"/><path class="tip" d="M' + (c.x + ux * s) + ',' + (c.y + uy * s) + 'L' + (ex - uy * s * .8) + ',' + (ey + ux * s * .8) + 'L' + (ex + uy * s * .8) + ',' + (ey - ux * s * .8) + 'Z"/>'; }
    h += (o.rids || []).map(function (r) { return '<path class="spot' + (o.atk ? ' atk' : '') + '" style="stroke-width:' + 5 / k + '" d="' + polyD(REG[r].poly) + '"/>'; }).join('');
    h += (o.rids || []).concat(o.from || []).map(name).join('');
  }
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
  var on = o ? (o.rids || []).concat(o.from || []) : []; document.querySelectorAll('#gwN .nm').forEach(function (e) { e.classList.toggle('dup', on.indexOf(e.getAttribute('data-rid')) >= 0); });   // one name per place
};
// ---------------------------------------------------------------- the board's own print: a name under every town, a small map of the whole war
PH.names = function (kk) {   // text keeps its size at every zoom; a name that would touch another one waits until you zoom in (strongholds first)
  var L = TB.layer('gwN', 'dyn'); if (!L || !G || DIR.moving && !kk && L._k) return; var k = kk || MV.k || 1, goal = {}, h = '', put = [], fs = 15 / k; T2.goals().forEach(function (o) { goal[o.rid] = o.ok ? 'ok' : 'no'; });
  var key = k.toFixed(3) + JSON.stringify(goal); if (L._k === key) return; L._k = key;
  var rank = function (r) { return goal[r.id] ? 0 : r.set === 'strong' ? 1 : r.set === 'city' ? 2 : 3; };
  REGIONS.filter(function (r) { return r.set || goal[r.id]; }).sort(function (a, b) { return rank(a) - rank(b); }).forEach(function (r) {
    var n = rn(r.id), g = goal[r.id], w = n.length * fs * .53 + fs * (g ? 1.9 : .8), x = r.x, y = r.y + 8 + 32 * Math.max(1, .84 / k), q = { l: x - w / 2, r: x + w / 2, t: y - fs * .8, b: y + fs * .8 };
    if (put.some(function (p) { return q.l < p.r && q.r > p.l && q.t < p.b && q.b > p.t; })) return; put.push(q);
    w *= k; h += '<g class="nm' + (g ? ' goal ' + g : '') + '" data-rid="' + r.id + '" transform="translate(' + x + ',' + y + ') scale(' + 1 / k + ')"><rect x="' + -w / 2 + '" y="' + -10.2 + '" width="' + w + '" height="' + 20.4 + '" rx="' + 3.75 + '"/>'
      + (g ? '<path transform="translate(' + (-w / 2 + 11) + ',0)" d="M0,-6.5L1.9,-2.2 6.5,-1.9 3,1.2 4.1,5.8 0,3.3 -4.1,5.8 -3,1.2 -6.5,-1.9 -1.9,-2.2Z"/>' : '') + '<text x="' + (g ? 7.5 : 0) + '" y="' + 5 + '" font-size="15">' + T2.esc(n) + '</text></g>';
  }); L.innerHTML = h; if (!DIR.moving) PH.cut();
};
PH.size = function () { var sh = document.getElementById('phSheet'); if (!sh) return; if (!sh._ro) { sh._ro = 1; try { new ResizeObserver(PH.size).observe(sh); } catch (e) { } } document.body.style.setProperty('--shh', Math.round(PH.wide() ? 0 : sh.offsetHeight) + 'px'); document.body.style.setProperty('--shw', Math.round(PH.wide() ? sh.offsetWidth : 0) + 'px'); };
PH.mat = function () {   // a computer has room for the rival's side of the table: its dice, its last moves, what your dice faces do
  var e = T2.el('phSide', 'div', document.getElementById('phSheet')), big = PH.wide() && innerWidth >= 900 && innerHeight >= 600, rv = other(T2.me()), L = big ? TW.log() : [], h = ''; e.hidden = !big; if (!big) return;
  var ds = (DIR.cur && DIR.cur.roll ? [] : G.dice[rv] || []).map(function (f, i) { return T2.dieHtml(f, 'r' + (G.used[rv][i] ? ' used' : ''), '', 24); }).join('');
  h = '<h3>' + T2.esc(T2.rival()) + '</h3>' + (ds ? '<p class="phsd">' + ds + '</p>' : DIR.cur && DIR.cur.roll ? '' : '<p>Has not rolled yet.</p>') + (G.hb.g ? '<p>Dice hunting the relic: ' + G.hb.g + '</p>' : '') + (L.length ? '<ul>' + L.map(function (x) { return '<li>' + T2.esc(x) + '</li>'; }).join('') + '</ul>' : '') + (innerHeight >= 740 ? '<h3>What your dice do</h3>' + (FACES[T2.me()] || []).filter(function (f, k, a) { return a.indexOf(f) === k; }).map(function (f) { return '<p class="phfd">' + T2.dieHtml(f, '', '', 22) + '<span><b>' + T2.esc(DICE.word(f)) + '</b> ' + T2.esc(DICE.short(T2.me(), f)) + '</span></p>'; }).join('') : '');
  if (e._h !== h) { e._h = h; e.innerHTML = h; }
};
PH.cut = function () {   // a name or a troop count the edge of the view would cut in half is not printed
  var V = PH.view(); document.querySelectorAll('#gwN .nm, #dyn .plq').forEach(function (e) { e.classList.remove('cut'); var q = e.getBoundingClientRect(); e.classList.toggle('cut', q.left < V.l || q.right > V.r || q.top < V.t - 4 || q.bottom > V.b + 4); });
};
PH.mini = function () {   // where am I on the board? the whole map in the corner, the part you see framed; tap = whole board / back
  if (!PH.on || !G) return; var e = T2.el('phMini', 'button', document.getElementById('app')), own = { D: '', G: '', N: '' }, key = '';
  if (!e._w) { e._w = 1; e.type = 'button'; e.setAttribute('aria-label', 'Small map: tap to see the whole board'); e.onclick = function () { if (DIR.busy()) return; var V = PH.view(), k0 = PH.minK(); if (MV.k > k0 * 1.05) DIR.glide(PH.clamp({ k: k0, tx: 0, ty: MV.ty * k0 / MV.k }), 420, 'whole'); else DIR.home(false, 'mini'); }; }
  REGIONS.forEach(function (r) { var c = r.nat ? controller(G, r.id) : null; c = c === 'D' || c === 'G' ? c : 'N'; own[c] += polyD(r.poly); key += c; }); key += G.F.loc + G.F.road;
  if (e._k !== key) { e._k = key; var p = TB.coPos(G); e.innerHTML = '<svg viewBox="0 0 1000 1400" aria-hidden="true"><path d="' + own.N + '" fill="#c9bb8e"/><path d="' + own.D + '" fill="#3f69b0"/><path d="' + own.G + '" fill="#a83a30"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="46" fill="#ffd24a" stroke="#1b130c" stroke-width="16"/><rect id="phVw" fill="none" stroke="#fff" stroke-width="26"/></svg>'; }
  PH.frame();
};
PH.frame = function () { var q = document.getElementById('phVw'); if (!q || !PH.on) return; document.getElementById('phMini').classList.toggle('whole', PH.wide() && MV.k < PH.minK() * 1.05); var V = PH.view(), a = Math.max(13, (V.l - MV.tx) / MV.k), b = Math.max(13, (V.t - MV.ty) / MV.k); q.setAttribute('x', a); q.setAttribute('y', b); q.setAttribute('width', Math.max(0, Math.min(987, (V.r - MV.tx) / MV.k) - a)); q.setAttribute('height', Math.max(0, Math.min(1387, (V.b - MV.ty) / MV.k) - b)); };
PH.shot = function () {   // the rival's move in the sheet: the die it spends, and the card it plays with its words
  var s = DIR.cur, sh = document.getElementById('phSheet'); if (!sh) return; PH.foot(); var e = T2.el('phShot', 'div', sh), h = ''; if (s && s.card && CARD[s.card]) { var c = CARD[s.card], img = window.CARDART && CARDART[s.card] && CARDIMG[CARDART[s.card]]; h = (img ? '<i class="phart" style="background-image:url(' + img + ')"></i>' : '') ; }
  var w = [s && s.card && CARD[s.card] ? CARD[s.card].text : '', s && s.note ? s.card && CARD[s.card] ? s.note.replace(CARD[s.card].text, '').trim() : s.note : ''].filter(Boolean); if (w.length) h += '<p>' + T2.esc(w.join(' ')) + '</p>';   // the card's words, then which numbers changed and what it means for you
  if (s && s.die) h = '<span class="phdie">' + T2.dieHtml(s.die, s.side === T2.me() ? '' : 'r', '', 26) + '<em>' + T2.esc(DICE.word(s.die)) + '</em></span>' + h;
  if (e._h !== h) { e._h = h; e.innerHTML = h; } e.hidden = !h;
};
PH.foot = function () {   // the table edge while a move lies there: tap anywhere to go on
  var e = T2.el('phFoot', 'div', document.getElementById('phSheet')), s = DIR.cur, h = '<span>Tap to go on</span>' + (s && !s.roll && (s.kind === 'mine' || s.side !== T2.me()) && s.side !== 'replay' ? '<button type="button" id="phSkip">Skip to my turn</button>' : '');
  if (e._h !== h) { e._h = h; e.innerHTML = h; var b = document.getElementById('phSkip'); if (b) b.onclick = function (v) { v.stopPropagation(); DIR.skipTurn(); }; }
};
// ---------------------------------------------------------------- the war table: a full page that answers "how do I win, what threatens me, what can I use"
PH.war = function () {
  var me = T2.me(), rv = other(me), t = SIMPLE.track(), mx = window.TAINT_MAX || 12, D = me === 'D', gn = T2.goalNum(), sc = G.scn && G.scn.goal, need = function (s) { return (window.VPWIN && VPWIN[s]) || (s === 'D' ? 4 : 10); };
  var bar = function (w, v, n, c) { return '<div class="wb ' + c + '"><b>' + T2.esc(w) + '</b><span>' + v + ' of ' + n + '</span><i><u style="width:' + Math.min(100, v / n * 100) + '%"></u></i></div>'; };
  var road = ['Relic reaches the Furnace', Math.max(0, t.w), t.n], tnt = ['Corruption fills up', G.F.taint, mx], vp = function (s) { return [s === me ? 'Your city points' : T2.rival() + ' city points', vpOf(G, s), need(s)]; };
  var win = sc ? '<p>' + T2.esc((window.ARC && ARC.goalLine && ARC.goalLine(G)) || sc.text) + '</p>' + bar(gn.w, gn.have, gn.need, 'good') : (D ? [road, vp('D')] : [tnt, vp('G')]).map(function (x) { return bar(x[0], x[1], x[2], 'good'); }).join('');
  var lose = (sc ? (D ? [tnt] : [road]) : D ? [tnt, vp('G')] : [road, vp('D')]).map(function (x) { return bar(x[0], x[1], x[2], 'bad'); }).join('');
  var spot = function (rid, a, b) { return '<button type="button" class="wr" data-go="' + rid + '"><b>' + T2.esc(a) + '</b><span>' + T2.esc(b) + '</span></button>'; };
  var th = []; try { th = ADV.threats().slice(0, 3); } catch (e) { }
  var dang = (D && G.F.road < 0 ? '<p>' + (G.hb.g ? 'The Watch has ' + G.hb.g + (G.hb.g === 1 ? ' die' : ' dice') + ' out. A relic step is found <b>' + Math.round(riskOfMove(G) * 100) + ' times in 100</b>.' : 'No Watch dice are out: a relic step is safe now.') + '</p>' : '')
    + (th.length ? '<p>Cities the enemy can overrun:</p>' + th.map(function (x) { return spot(x.rid, rn(x.rid), x.foe + ' enemies beside ' + x.mine + ' of yours'); }).join('') : '<p>No city of yours is outnumbered.</p>');
  var ds = (G.dice[rv] || []).filter(function (f, i) { return !G.used[rv][i]; }), did = TW.log();
  var foe = '<p>' + (!(G.dice[rv] || []).length ? 'Dice not rolled yet, ' : ds.length + (ds.length === 1 ? ' die' : ' dice') + ' left to act, ') + G.hand[rv].length + ' cards in hand.</p>' + (ds.length ? '<p class="wdice">' + ds.map(function (f) { return '<span>' + T2.dieHtml(f, 'r', '', 20) + T2.esc(DICE.word(f)) + '</span>'; }).join('') + '</p>' : '') + (did.length ? '<ul>' + did.map(function (x) { return '<li>' + T2.esc(x) + '</li>'; }).join('') + '</ul>' : '');
  var ns = NAT_ORDER.filter(function (n) { return natSide(n) === me; }).sort(function (a, b) { return G.pol[a].s - G.pol[b].s; });
  var nat = '<p>Only nations at war can attack. Levy brings one a step closer.</p>' + ns.map(function (n) { var p = G.pol[n]; return spot(T2.capOf(n), NATIONS[n].n, p.s === 0 ? 'At war' : p.s + (p.s === 1 ? ' step' : ' steps') + ' from war' + (p.a ? '' : ', still asleep')); }).join('');
  var sec = function (t2, x) { return '<section><h3>' + t2 + '</h3>' + x + '</section>'; };
  T2.zoom('<div class="scard phwar"><h2>The war, turn ' + G.turn + (G.scn && G.scn.lim ? ' of ' + G.scn.lim : '') + '</h2><div class="wscroll">' + sec('You win when', win) + sec('You lose when', lose) + sec('Threats now', dang) + sec(T2.rival(), foe) + sec('Your nations', nat) + '<p class="wend"><button type="button" class="zbtn" id="phRules">Read the rules</button></p></div></div>', null);
  var z = document.getElementById('t2zoom'); z.classList.add('phfull'); z.setAttribute('aria-label', 'The war');
  z.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var r = b.getAttribute('data-go'); T2.zoomClose(); if (REG[r]) { PH.look([r], .5); T2.rings = {}; T2.rings[r] = Date.now() + 2400; T2.paint(); } }; });
  document.getElementById('phRules').onclick = function (e) { e.stopPropagation(); T2.zoomClose(); if (window.BOOK) BOOK.open(T2.PAGE[T2.STEPS[T2.phase().i][0]] || 'turn'); };
};
PH.explain = function (k) {
  if (k !== 'goal') return T2.trackZoom(k);
  var g = T2.goalNum(), D = T2.me() === 'D';
  T2.zoom('<div class="scard"><h3>' + T2.esc(g.w) + ': ' + g.have + ' of ' + g.need + '</h3><p>' + T2.esc(G.scn && G.scn.goal ? (window.ARC && ARC.goalLine && ARC.goalLine(G)) || G.scn.goal.text : 'Take enemy towns and strongholds. A town gives 1 point, a stronghold 2. ' + g.need + ' points win the war' + (D ? ', even if the relic never gets home.' : '.')) + '</p></div>', null);
};
// ---------------------------------------------------------------- the guided first round on a phone
PH.steps = [
  { id: 'start', sel: '#twActs .gold', say: function () { return T2.me() === 'D' ? 'You are the Empire. Carry the relic to the Furnace to win' : 'You are the Night Court. Corrupt the relic before the Furnace'; }, done: function () { return G.phase !== 'company'; } },
  { id: 'roll', sel: '#t2roll', say: 'Each die is one action. Roll them', done: function () { return G.phase === 'act' && SIMPLE.pending !== 'roll'; } },
  { id: 'list', sel: '#t2tray .t2d, #twActs .twr', say: 'Tap a die, then choose what it does', done: function (g) { return !!PH.pick || TW.usedN() > g.u0; } },
  { id: 'do', sel: '#phDo', say: 'Read the risk, then tap gold to do it', done: function (g) { return TW.usedN() > g.u0 && !(G.pend && human(sideToAct(G))); } },
  { id: 'rival', sel: '#t2say', say: 'Now the rival uses one die', done: function () { return TW.mine() && !DIR.busy(); } },
  { id: 'goal', sel: '#t2rim', say: function () { return T2.me() === 'D' ? 'Your turn, alone. Road full wins, corruption full loses' : 'Your turn, alone. Corruption full wins, road full loses'; }, next: 1, last: 1, free: 1 }
];
// ---------------------------------------------------------------- wiring: each table function keeps its PC behaviour when PH.on is false
(function () {
  if (!window.T2 || !window.DIR || !window.TW) return;
  var wrap = function (o, k, f) { var old = o[k]; o[k] = function () { return PH.on ? f.apply(this, [old, this].concat([].slice.call(arguments))) : old.apply(this, arguments); }; };
  wrap(MV, 'fit', function () { MV.minK = PH.minK(); if (!(MV.k >= MV.minK && MV.k <= MV.maxK)) MV.k = Math.max(MV.minK, PH.read()); MV.clamp(); MV.apply(); MV.labels(); });
  wrap(MV, 'minfix', function () { return false; });
  wrap(MV, 'vars', function (_o, _t, s) {   // a piece never gets smaller than about 44 px wide with a 15 px number on it
    var m = document.getElementById('map'), k = MV.k, ts = Math.max(1, .84 / k) * (s > .95 ? 1 : s); if (!m) return;
    [['--ik', (1 / k).toFixed(3)], ['--lf', (12.5 / k).toFixed(2)], ['--ts', ts.toFixed(3)], ['--tc', ts.toFixed(3)], ['--hr', (24 * ts).toFixed(1) + 'px'], ['--hro', (24 * ts).toFixed(1) + 'px'], ['--hrc', (20 * ts).toFixed(1) + 'px']].forEach(function (v) { m.style.setProperty(v[0], v[1]); });
  });
  wrap(MV, 'labels', function () { PH.names(); });
  var ed = MV.edge; MV.edge = function () { var r = ed.apply(this, arguments); if (PH.on) PH.cut(); return r; };
  var ap = MV.apply; MV.apply = function () { var r = ap.apply(this, arguments); PH.frame(); return r; };
  var gl = DIR.glide; DIR.glide = function (cam) { if (PH.on && cam) { PH.names(Math.min(MV.k, cam.k)); document.querySelectorAll('#map .cut').forEach(function (e) { e.classList.remove('cut'); }); } return gl.apply(this, arguments); };   // names never shrink under 15 px while the camera travels
  var rw = DIR.raw; DIR.raw = function () { rw.apply(this, arguments); PH.frame(); };
  var ac = DIR.act; DIR.act = function (s, rids) {   // the rival's move is drawn like yours: the place outlined and named, an arrow from where it comes
    var mv = (s.moves || [])[s.moves ? s.moves.length - 1 : 0], to = mv ? mv.to : s.to; PH.shotMk = PH.on && REG[to] && !s.battle2 ? { rids: [to], from: mv ? [mv.from] : [], atk: s.kind === 'attack' } : null; if (PH.on) PH.mark(PH.shotMk);
    return ac.apply(this, arguments);
  };
  var dn = DIR.done; DIR.done = function (s) { if (DIR.cur === s && PH.shotMk) { PH.shotMk = null; PH.mark(null); } return dn.apply(this, arguments); };
  var sc = DIR.setCap; DIR.setCap = function () { var r = sc.apply(this, arguments); if (PH.on) PH.shot(); return r; };
  var gt = TW.guide.tick; TW.guide.tick = function () {   // the guide speaks from the sheet, in place of the line; it never covers the board
    gt.apply(this, arguments); if (!PH.on) return; var c = document.getElementById('twCoach'), sh = document.getElementById('phSheet'); if (c && sh && c.parentNode !== sh) sh.insertBefore(c, sh.firstChild);
    if (c) c.hidden = !TW.guide.on || DIR.busy() || !(T2.myTurn() || SIMPLE.pending === 'roll') || !!(G && G.pend) || !!SIMPLE.pending && SIMPLE.pending !== 'roll';   // a question or a result on the table speaks for itself
  };
  wrap(MV, 'clamp', function () { PH.clamp(MV); });
  wrap(DIR, 'view', PH.view);
  wrap(DIR, 'ctr', function (_o, _t, rid) { var r = REG[rid]; if (!r) return null; var b = PH.box([rid]); return { x: MV.tx + (b.l + b.r) / 2 * MV.k, y: MV.ty + (b.t + b.b) / 2 * MV.k, s: Math.sqrt((b.r - b.l) * (b.b - b.t)) * MV.k }; });
  wrap(DIR, 'where', function (_o, _t, rid, V) { var p = DIR.ctr(rid); V = V || PH.view(); if (!p) return 'none'; if (p.x < V.l || p.x > V.r || p.y < V.t || p.y > V.b) return 'off'; return p.x > V.l + V.w * .07 && p.x < V.r - V.w * .07 && p.y > V.t + V.h * .07 && p.y < V.b - V.h * .07 ? 'c70' : 'edge'; });
  wrap(DIR, 'kRead', PH.read); wrap(DIR, 'kWhole', PH.minK);
  wrap(DIR, 'kMax', function () { return PH.read() * (PH.wide() ? 1 : 1.25); });
  wrap(DIR, 'fit', function (_o, _t, rids, share, kMin, kMax) { rids = (rids || []).filter(function (r) { return REG[r]; }); var c = PH.cam(rids, Math.max(share, .62), Math.max(PH.minK(), PH.read() * .55), Math.max(kMin, kMax)); if (!c) return null; var V = PH.view(); c.ok = rids.every(function (r) { var b = PH.box([r]), x = c.tx + (b.l + b.r) / 2 * c.k, y = c.ty + (b.t + b.b) / 2 * c.k; return x > V.l && x < V.r && y > V.t && y < V.b; }); return c; });
  wrap(DIR, 'homeRids', function (old) {
    if (SIMPLE.pending === 'round' && SIMPLE.roundNow && SIMPLE.roundNow()) return [SIMPLE.roundNow().to]; if (SIMPLE.pending === 'hunt' && REG[G.F.loc]) return [G.F.loc];
    if (T2.split && T2.split.length) return [T2.split[0].from, T2.split[0].to];
    var ks = T2.myTurn() && T2.tg && Object.keys(T2.tg.r || {}); return ks && ks.length && G.phase !== 'company' ? ks.concat(T2.from || []) : old();
  });
  wrap(DIR, 'homeCam', function () { return PH.cam(DIR.homeRids(), .8, Math.max(PH.minK(), PH.read() * .62), PH.wide() ? PH.minK() : PH.read()); });
  wrap(DIR, 'nudge', function () { }); wrap(DIR, 'repin', function () { }); wrap(T2, 'headroom', function () { }); wrap(T2, 'keepIn', function () { }); wrap(T2, 'camGuard', function () { });
  var fa = T2.fitAll; T2.fitAll = function () {
    PH.sync(); if (!PH.on) return fa.apply(this, arguments);
    if (!DIR.ready && !DIR.readyT) DIR.readyT = setTimeout(function () { DIR.ready = true; DIR.readyT = 0; try { T2.paint(); } catch (e) { } }, 700);
    T2.topExtra = 0; T2.wholeCam = null; MV.kf = 1; MV.fit(); if (!DIR.busy() && !DIR.moving && !(DIR.on() && DIR.dec)) { T2.tg = T2.targets(); DIR.home(true); } T2.allK = MV.k;
  };
  var fl = TB.flat; TB.flat = function () { return PH.want() || fl.apply(this, arguments); };
  var tp = TW.paint; TW.paint = function () { if (!PH.on) return tp.apply(this, arguments); if (G && T2.active()) PH.paint(); };
  var pt = T2.paint; T2.paint = function () { T2.build(); PH.sync(); var r = pt.apply(this, arguments); if (PH.on) { document.body.classList.toggle('meG', T2.me() === 'G'); PH.names(); PH.mini(); PH.follow(); } return r; };
  var rd = render; render = function () { var r = rd.apply(this, arguments); if (PH.on && !T2.active()) PH.sync(); return r; };
  wrap(T2, 'tapRegion', function (old, _t, rid) { var o = PH.pick && PH.pick.o; if (o && (o.rids || []).length === 1 && o.rids[0] === rid) { PH.pick = null; o.go(); return true; } return old.call(T2, rid); });   // the marked place on the map is the gold button too
  wrap(T2, 'statusZoom', PH.war);
  wrap(T2, 'cardZoom', function (_o, _t, cid) {   // reading a card never plays it by accident: the button does
    var tg = T2.tg && T2.tg.card[cid], m = tg ? tg.m : TW.mine() && PH.playable(cid), h = cardHtml(cid);
    T2.zoom(h + (m ? '<button type="button" class="phdo" id="phPlay">' + (tg && tg.discard ? 'Discard this card' : tg && tg.battle ? 'Play it in this battle' : 'Play it (uses 1 die)') + '</button>' : ''), null);
    var b = document.getElementById('phPlay'); if (b) b.onclick = function (e) { e.stopPropagation(); T2.play(m); };
  });
  wrap(T2, 'rimHtml', function () {
    var t = SIMPLE.track(), g = T2.goalNum(), tg = T2.tg || {}, mx = window.TAINT_MAX || 12;
    var one = function (id, c, w, v, n, lit, pawn) { return '<span class="t2tr ' + c + (lit ? ' tgt' : '') + '" id="' + id + '" role="button" tabindex="0" aria-label="' + T2.esc(w) + ' ' + v + ' of ' + n + ': tap to read"><em>' + T2.esc(w) + '</em><b class="tn">' + v + '/' + n + '</b><span class="phbar"><u style="width:' + Math.min(100, v / n * 100) + '%"></u>' + (pawn ? '<i class="pawn" style="left:' + Math.min(100, v / n * 100) + '%"></i>' : '') + '</span></span>'; };
    return one('t2road', 'road', 'Relic road', Math.max(0, t.w), t.n, tg.road, 1) + one('t2corr', 'corr', 'Corruption', G.F.taint, mx, tg.taint) + one('t2goal', 'goal', g.w === 'Points' ? 'City points' : g.w, g.have, g.need);
  });
  var wd = T2.wireDom; T2.wireDom = function () { wd.apply(this, arguments); if (!PH.on) return; var tg = T2.tg || {}; [['t2road', 'road', tg.road], ['t2corr', 'corr', tg.taint], ['t2goal', 'goal']].forEach(function (x) { var e = document.getElementById(x[0]); if (e && !x[2]) e.onclick = function (ev) { ev.stopPropagation(); T2.sfx('card'); PH.explain(x[1]); }; }); };
  wrap(T2, 'caption', function (old) {
    if (DIR.cap && DIR.on()) return DIR.cap; if (SIMPLE.pending === 'roll') return 'The dice decide what you can do'; if (SIMPLE.pending === 'round' || SIMPLE.pending === 'hunt') return old.call(T2).replace(/: tap .*$/, ''); if (!T2.myTurn() || SIMPLE.pending || G.win) return old.call(T2);
    if (PH.pick) return G.phase === 'act' && !G.pend ? 'Do this? It uses one of your dice' : PH.pick.o.place ? 'Is this the place you want?' : 'Sure? Gold confirms, Back returns';
    if (G.pend && G.pend.h === 'reveal') return 'The Watch saw it. Choose where it really stands';
    if (G.pend && G.pend.h === 'damage') return 'Found! Who takes the ' + ((G.pend.d && G.pend.d.dmg) || 0) + ' corruption?';
    if (G.phase === 'company' && !G.pend) return Object.keys(T2.tg.r).length ? 'New turn: start, or rest the relic' : 'New turn: tap the gold button';
    if (TW.mine() && T2.sel < 0 && !T2.lamp) { var n = PH.left(), md = PH.mode(); return md === 'dice' ? 'Your turn: tap a die to use it' : md === 'cards' ? 'Your cards: tap one to read it' : 'Every move, ' + n + (n === 1 ? ' die left' : ' dice left'); }
    if (TW.mine() && T2.sel >= 0 && !T2.from) return DICE.word(G.dice[T2.me()][T2.sel]) + ' die: choose what it does';
    if (T2.split) return 'How many troops march?';
    return old.call(T2);
  });
  wrap(T2, 'place', function (_o, _t, el, rid) {   // battle and Watch dice sit beside their region, inside the free map
    if (!REG[rid]) return; var V = PH.view(), b = PH.box([rid]), w = el.offsetWidth || 150, h = el.offsetHeight || 90, y = MV.ty + b.b * MV.k + 8; if (y + h > V.b - 8) y = MV.ty + b.t * MV.k - h - 8;
    el.style.left = Math.round(Math.max(8, Math.min(V.r - w - 8, MV.tx + (b.l + b.r) / 2 * MV.k - w / 2))) + 'px'; el.style.top = Math.round(Math.max(V.t + 8, Math.min(V.b - h - 8, y))) + 'px';
  });
  var pc = TW.guide.steps, gb = TW.guide.begin; TW.guide.begin = function () { TW.guide.steps = PH.want() ? PH.steps : pc; return gb.apply(this, arguments); };
  wrap(TW, 'place', function (_o, _t, r, cw, ch) {
    var s = document.getElementById('phSheet').getBoundingClientRect(), inS = r.left >= s.left - 1 && r.top >= s.top - 1; if (inS) return PH.wide() ? [Math.round(s.left - cw - 10), Math.round(Math.max(70, Math.min(innerHeight - ch - 8, r.top)))] : [Math.round((innerWidth - cw) / 2), Math.round(s.top - ch - 10)];   // beside the sheet, never over its words
    var y = r.top > innerHeight / 2 ? r.top - ch - 12 : r.bottom + 12; return [Math.round(Math.max(8, Math.min(innerWidth - cw - 8, r.left + r.width / 2 - cw / 2))), Math.round(Math.max(8, Math.min(innerHeight - ch - 8, y)))]; });
  var sg = startGame; startGame = function () { PH.tab = null; PH.pick = null; PH.fkey = ''; return sg.apply(this, arguments); };
})();
