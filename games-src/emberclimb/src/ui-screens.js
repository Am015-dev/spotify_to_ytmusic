  // Part of ui.js (same closure, put in by build.py at /*PART:ui-screens.js*/): the setup screen, the options and unlock sheet, the shop, events, the result screen.
  function quick() {
    var s = h('div', 'pick'), hs = h('div', 'heroes'), O = opts(); s.id = 'title'; UI.acts = UI.acts || 3; UI.diff = UI.diff || diffDefault();
    s.appendChild(A('bg-title', '', { cls: 'bg' })); s.appendChild(h('h1', '', 'Who climbs tonight?'));
    ['w', 's', 'a', 'm'].forEach(function (k) {
      var H = D.H[k], sel = UI.pick.indexOf(k) >= 0, b = h('button', 'hero' + (sel ? ' sel' : ''), null, [h('i', 'tvring'), A('hero-' + k), h('b', '', H.name.split(' ')[0]), h('em', '', H.role)]); b.setAttribute('data-hero', k); b.setAttribute('aria-pressed', String(sel));
      on(b, function () { var i = UI.pick.indexOf(k); if (i >= 0) { if (UI.pick.length > 1) UI.pick.splice(i, 1); } else UI.pick.push(k); UI.lastPick = k; render(); }); hs.appendChild(b);
    });
    s.appendChild(hs); var lp = UI.lastPick && UI.pick.indexOf(UI.lastPick) >= 0 ? UI.lastPick : UI.pick[UI.pick.length - 1];
    s.appendChild(h('div', 'refline', null, [h('b', '', D.H[lp].name.split(' ')[0] + ': '), document.createTextNode(D.H[lp].mech)]));
    s.appendChild(h('div', 'refline w8hint', UI.pick.length > 1 ? UI.pick.length + ' heroes, a row each. One at 0 HP ends the climb.' : 'Alone. Tap more heroes for 2, 3 or 4.'));
    // how hard, said honestly: measured with a computer player as strong as a beginner (rules-notes.md)
    var dg = h('div', 'diffs'); dg.setAttribute('role', 'group'); dg.setAttribute('aria-label', 'Difficulty');
    [['g', 'Easy', 'For a first climb: double HP, weaker foes, 3 healing potions.', 'In test games: act 1 won in 9 of 10 climbs, the whole climb in about 5 of 10.'], ['t', 'Real rules', 'The table game, number for number.', 'Hard. In test games: act 1 won in 4 of 10 climbs, the whole climb almost never.']].forEach(function (o) { var on1 = UI.diff === o[0], b = on(h('button', 'dif' + (on1 ? ' on' : ''), null, [h('b', '', (on1 ? '\u2713 ' : '') + o[1]), h('span', '', o[2]), h('i', '', o[3])]), function () { UI.diff = o[0]; try { localStorage.setItem('ec-diff2', o[0]); } catch (e) { } render(); }); b.setAttribute('data-diff', o[0]); b.setAttribute('aria-pressed', String(on1)); dg.appendChild(b); });
    s.appendChild(dg);
    var ob = on(h('button', 'btn alt optb', null, [h('b', '', [({ 1: 'Short: act 1 only', 3: 'Full climb: 3 acts', 4: '3 acts and the finale' })[UI.acts], 'Ascension ' + O.asc, O.ls ? 'Last Stand' : '', O.sq ? 'one hero at a time' : '', O.sa > 1 ? 'start in act ' + O.sa : '', O.md === 1 ? 'daily climb' : O.md === 2 ? 'custom run' : '', O.cr ? 'choose relics' : '', O.lk ? 'unlock as you go' : ''].filter(Boolean).join(', ')), h('span', '', 'Change')]), function () { UI.ov = 'opts'; render(); }); ob.id = 'opts';
    var row = h('div', 'row'); row.appendChild(on(h('button', 'btn alt', 'Back'), function () { UI.sub = ''; render(); })); row.appendChild(ob); var go = on(h('button', 'btn', UI.pick.length > 1 ? 'Start with ' + UI.pick.length + ' heroes' : 'Start climb'), start); go.id = 'play'; row.appendChild(go);
    s.appendChild(row); tscr.appendChild(s); if (UI.ov === 'opts') tscr.appendChild(onTable(optSheet()));
  }
  // options of a new climb: remembered on this device. Everything is open by default; "Unlock as you go" is the box as sold
  var ASC = ['The normal climb.', 'Harder elites.', 'Every hero has 1 HP less.', 'Harder events join the deck.', 'Room for 2 potions per hero, not 3.', 'Every deck starts with a Curse.', 'After a boss you heal 4, not all.', 'Harder fights join the deck.', 'Removing a card costs 4 gold.', 'Every hero starts 1 HP down.', 'Harder bosses.', 'A harder finale.', 'Elites hit even harder.', 'Two bosses at the end of act 3.'];
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || '{}') || {}; localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return {}; }
  function opts() { var o = store('ec-opts'), L = E.lockOf(store('ec-log')); return { asc: o.lk ? Math.min(o.asc | 0, store('ec-log').asc | 0) : o.asc | 0, ls: o.ls | 0, sq: o.sq | 0, sa: Math.max(1, o.sa | 0), md: o.md | 0, mm: o.mm || [], cr: o.cr | 0, lk: o.lk | 0, L: L }; }
  function setOpt(k, v) { var o = store('ec-opts'); o[k] = v; store('ec-opts', o); render(); }
  function optSheet() {
    var O = opts(), log = store('ec-log'), top = log.asc | 0, ov = h('div', 'ov optsh'), x = on(h('button', 'x', '\u2715'), function () { UI.ov = null; render(); }); x.setAttribute('aria-label', 'Close'); ov.appendChild(h('h2', '', 'Options', [x]));
    var ln = h('div', 'rsec'), seg = h('div', 'seg'); ln.appendChild(h('b', '', 'How long')); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Climb length');
    [[3, 'Full climb: 3 acts'], [4, '3 acts + finale'], [1, 'Short: 1 act']].forEach(function (o) { var b = on(h('button', UI.acts === o[0] ? 'on' : '', o[1]), function () { UI.acts = o[0]; render(); }); b.setAttribute('data-acts', o[0]); b.setAttribute('aria-pressed', String(UI.acts === o[0])); seg.appendChild(b); }); ln.appendChild(seg); ln.appendChild(h('p', '', 'You may stop after any act.')); ov.appendChild(ln);
    var a = h('div', 'rsec'); a.appendChild(h('b', '', 'Ascension: how hard')); a.appendChild(h('p', '', 'Each level adds its line to all lines above it. ' + (top ? 'You have earned level ' + top + '.' : 'Beat the act 2 boss (solo: act 3) to earn level 1.'))); var l = h('div', 'ascl');
    ASC.forEach(function (t, i) { var lk = O.lk && i > top, b = on(h('button', (i === O.asc ? 'on' : i && i < O.asc ? 'inc' : '') + (lk ? ' lk' : ''), null, [h('b', '', String(i)), h('span', '', t), h('i', '', lk ? 'locked' : i && i <= top ? 'earned' : '')]), function () { if (!lk) setOpt('asc', i); }); b.setAttribute('data-asc', i); b.setAttribute('aria-pressed', String(i === O.asc)); if (lk) b.disabled = true; l.appendChild(b); }); a.appendChild(l); ov.appendChild(a);
    var v = h('div', 'rsec'); v.appendChild(h('b', '', 'Table options')); [['ls', 'Last Stand', '2 to 4 heroes: in a boss fight the others fight on when one falls. The climb ends after that boss.'], ['sq', 'One hero at a time', '2 to 4 heroes: each plays a whole turn, from the bottom row up, instead of all together.'], ['cr', 'Choose your relic', '2 to 4 heroes: elite and treasure relics are laid out and each hero picks one.'], ['lk', 'Unlock as you go', 'Off: all 381 cards are in from the first game. On: 9 cards per hero, the 22 colourless cards and the finale start locked.']].forEach(function (q) { var on1 = !!O[q[0]], b = on(h('button', 'optt' + (on1 ? ' on' : ''), null, [h('b', '', q[1]), h('span', '', q[2]), h('i', '', on1 ? 'On' : 'Off')]), function () { setOpt(q[0], on1 ? 0 : 1); }); b.setAttribute('data-opt', q[0]); b.setAttribute('aria-pressed', String(on1)); v.appendChild(b); }); ov.appendChild(v);
    var pickRow = function (title, note, list, cur, set) { var sec = h('div', 'rsec'), sg = h('div', 'seg'); sec.appendChild(h('b', '', title)); list.forEach(function (q) { var b = on(h('button', cur === q[0] ? 'on' : '', q[1]), function () { set(q[0]); }); b.setAttribute('aria-pressed', String(cur === q[0])); b.setAttribute('data-pick', title + q[0]); sg.appendChild(b); }); sec.appendChild(sg); sec.appendChild(h('p', '', note)); ov.appendChild(sec); return sec; };
    pickRow('Start', 'Quick start: in act 2 or later you first collect the gold, cards, relics and upgrades of the table, one at a time.', [[1, 'Act 1'], [2, 'Act 2'], [3, 'Act 3'], [4, 'Finale']], O.sa, function (n) { setOpt('sa', n); });
    var mds = pickRow('Climb rules', ['The normal rules.', 'Two rolls of the die: one rule from each list of six.', 'Choose any of the rules below.'][O.md], [[0, 'Normal'], [1, 'Daily climb'], [2, 'Custom run']], O.md, function (n) { setOpt('md', n); });
    if (O.md === 2) E.MODS.forEach(function (m) { var sel = O.mm.indexOf(m.id) >= 0, b = on(h('button', 'optt' + (sel ? ' on' : ''), null, [h('b', '', m.name), h('span', '', m.t), h('i', '', sel ? '\u2713' : '')]), function () { setOpt('mm', sel ? O.mm.filter(function (x) { return x !== m.id; }) : O.mm.concat(m.id)); }); b.setAttribute('data-mod', m.id); b.setAttribute('aria-pressed', String(sel)); mds.appendChild(b); });
    var gl = store('ec-goals'), gs = h('div', 'rsec'); gs.appendChild(h('b', '', 'Goals: ' + E.GOALS.filter(function (q) { return gl[q.id]; }).length + ' of ' + E.GOALS.length)); E.GOALS.forEach(function (q) { var done = !!gl[q.id], b = on(h('button', 'optt' + (done ? ' on' : ''), null, [h('b', '', q.name), h('span', '', q.t), h('i', '', done ? '\u2713' : '')]), function () { if (!q.self) return; gl[q.id] = done ? 0 : 1; store('ec-goals', gl); render(); }); b.setAttribute('data-goal', q.id); b.setAttribute('aria-pressed', String(done)); if (!q.self) b.disabled = true; gs.appendChild(b); }); ov.appendChild(gs);
    var u = h('div', 'rsec'); u.appendChild(h('b', '', 'Unlock sheet')); u.appendChild(h('p', '', 'After every climb each hero ticks 1 box, and 1 more per boss beaten.')); var row = function (n, c, gr, w) { var bx = h('span', 'bxs'), k = 0; gr.forEach(function (m, j) { for (var i = 0; i < m; i++) bx.appendChild(h('i', k++ < c ? 'on' : '', k <= c ? '\u2713' : '')); bx.appendChild(h('em', '', c >= k ? '\u2713' : w || String(j + 1))); }); u.appendChild(h('div', 'bxr', null, [h('span', '', n), bx])); };
    ['w', 's', 'a', 'm'].forEach(function (k) { row(D.H[k].name.split(' ')[0], (log.b || {})[k] | 0, [1, 3, 4]); }); row('Colourless', log.c | 0, [3], '22 cards'); row('Finale', log.f | 0, [5], 'act 4'); ov.appendChild(u);
    ov.appendChild(on(h('button', 'btn', 'Done'), function () { UI.ov = null; render(); })); return ov;
  }
  function tick() { var g = G(); if (!g || g.tk || UI.camp || window.EC_NOSAVE || !(g.acts > 0) || g.fl) return null; g.tk = 1; var b = store('ec-log'), n = E.boxes(b, g); store('ec-log', n); E.save(); return { a: b, n: n }; }
  function resultScr(r, done) {
    var g = G(); try { hud(); } catch (e) { }   // R1: the top-bar HP must match the result (0 when fallen)
    if (g.won && (g.floor >= g.F) && !UI.camp && !window.EC_NOSAVE) { try { localStorage.setItem('ec-won1', '1'); } catch (e) { } }   // first full win: Tabletop becomes the default (unless the player picked)
    var s = h('div', 'over res'); s.appendChild(A(g.won ? 'bg-victory' : 'bg-defeat', '', { cls: 'bg panelbg', kind: 'bg' }));
    s.appendChild(h('h1', '', g.won ? ((g.F || 9) >= 9 ? 'SUMMIT!' : 'CLIMB WON!') : 'FALLEN'));
    var bossId = g.boss, kid = g.won ? bossId : g.killer, kd = kid && D.ENEMIES[kid];
    var cause = h('div', 'cause');
    if (kd && (!g.won || g.floor >= g.F)) cause.appendChild(A('enemy-' + kid, '', { ph: '#6a3a2a', cls: 'cause-art' }));
    var full = g.floor >= g.F; if (g.won && !full) { kd = null; }
    cause.appendChild(h('div', 'sub', g.won ? (full ? 'Final boss down: ' + (D.ENEMIES[bossId] ? D.ENEMIES[bossId].name : 'the tower boss') + '.' : 'The guided fight is won.') : (kd ? 'Felled by ' + kd.name + (g.killIn === 'b' ? (kd.boss ? ' (boss)' : ' (boss fight)') : g.killIn === 'e' ? ' (elite)' : '') + '.' : 'Your own cards finished you.')));
    s.appendChild(cause);
    var QS = (window.EC_STORY || {}).quick; if (QS && !UI.camp && !window.EC_NOSAVE) s.appendChild(h('div', 'storyline', g.won ? QS.won : QS.lost));
    var tot = g.hs.reduce(function (a, x) { return a + x.deck.length; }, 0);
    var tk = tick(); if (tk) s.appendChild(h('div', 'refline', '+' + ((g.bw || 0) + 1) + ' box' + (g.bw ? 'es' : '') + ' on the unlock sheet' + (g.hs.length > 1 ? ' for each hero' : '') + '.' + ((tk.n.asc | 0) > (tk.a.asc | 0) ? ' Ascension ' + tk.n.asc + ' earned.' : '')));
    if (g.gentle) s.appendChild(h('div', 'refline', 'Played on Easy. The real rules are waiting.'));
    s.appendChild(h('div', 'chip rstat', 'Floors ' + Math.min(g.floor, g.F + 1) + ' / ' + (g.F + 1) + '  ·  Deck ' + tot + '  ·  Relics ' + g.relics.length + '  ·  Gold ' + g.gold));
    if (r) {
      var sr = h('div', 'rstars'); for (var i = 0; i < 3; i++) sr.appendChild(h('span', i < r.stars ? 'on' : '', '★'));
      s.appendChild(h('div', 'storyline', null, [sr, h('span', '', (r.def.title || 'Story') + (r.won ? ' · best ' + (r.best || r.stars) + ' of ' + (r.def.maxStars || 3) + ' stars' : ' · not cleared yet'))]));
      (r.def.stars || []).forEach(function (st, i) { s.appendChild(h('div', 'rstar' + (i < r.stars ? ' on' : ''), (i < r.stars ? '★ ' : '☆ ') + st.text)); });
      (r.unlocks || []).forEach(function (u) { s.appendChild(h('div', 'runl', 'Unlocked: ' + u.text)); });
    }
    var dk = h('div', 'rsec'); dk.appendChild(h('b', '', 'Final deck (tap a card)'));
    var gr = h('div', 'rgrid'); g.hs.forEach(function (x) { var seen = {}, order = []; x.deck.forEach(function (c) { var k = c.id + (c.u ? '+' : ''); if (!seen[k]) { seen[k] = { c: c, n: 0 }; order.push(k); } seen[k].n++; }); order.forEach(function (k) { var o = seen[k], t = on(h('button', 'rcard t-' + E.eff(o.c).type, null, [A(o.c.id, '', { cls: 'rart', kind: 'card', noph: 1 }), h('span', '', E.eff(o.c).name), h('i', '', o.n > 1 ? '×' + o.n : '')]), function () { bigCard(o.c); }); t.setAttribute('aria-label', 'View ' + E.eff(o.c).name); gr.appendChild(t); }); });
    dk.appendChild(gr); s.appendChild(dk);
    var rl = h('div', 'rsec'); rl.appendChild(h('b', '', 'Relics (tap for text)'));
    var rr = h('div', 'rrow'); g.relics.forEach(function (id) { var t = on(h('button', 'rrel', null, [A('relic-' + id, '✦', { ph: '#8a6a2a' })]), function () { UI.explain([{ k: 'str', s: 'relic-' + id, say: D.RELICS[id].name + ': ' + D.RELICS[id].t }]); }); t.setAttribute('aria-label', D.RELICS[id].name + ': ' + D.RELICS[id].t); t.title = D.RELICS[id].name + ': ' + D.RELICS[id].t; rr.appendChild(t); });
    rl.appendChild(rr); s.appendChild(rl);
    var bt = h('div', 'rbtns');
    var again = on(h('button', 'btn', 'Play again'), function () { done('again'); }); again.id = 'again'; bt.appendChild(again);
    if (r) { var mp = on(h('button', 'btn alt', 'Story map'), function () { done('map'); }); mp.id = 'rmap'; bt.appendChild(mp); }
    if (r && r.won) { var nx = on(h('button', 'btn', 'Next chapter'), function () { done('next'); }); nx.id = 'rnext'; bt.insertBefore(nx, bt.firstChild); }
    var tt = on(h('button', 'btn alt', 'Title'), function () { done('title'); }); tt.id = 'rtitle'; bt.appendChild(tt);
    var sc = h('div', 'rscroll'); Array.prototype.slice.call(s.children).forEach(function (n) { if (!n.classList.contains('bg')) sc.appendChild(n); }); s.appendChild(sc);   // the deck scrolls inside rscroll, never under Play again / Title
    s.appendChild(bt); app.appendChild(s);
  }
  function shop() {
    var g = G(), s = h('div', 'reward'); s.appendChild(A('bg-shop', '', { cls: 'bg', kind: 'bg' }));
    s.appendChild(h('h2', '', 'Wayside Market')); s.appendChild(host('cast-merchant', 'The first relic is 1 gold cheaper. Cards cost 2, 3 or 6.'));
    if (g.hs.length > 1) { var wr = h('div', 'seg'); g.hs.forEach(function (x, i) { var wb = on(h('button', (g.shop.who || 0) === i ? 'on' : '', D.H[x.k].name.split(' ')[0]), function () { g.shop.who = i; render(); }); wb.setAttribute('aria-pressed', String((g.shop.who || 0) === i)); wr.appendChild(wb); }); s.appendChild(h('div', 'togo', null, [h('div', 'sub', 'Relics and colourless cards go to:'), wr])); }
    var it = h('div', 'items');
    g.shop.items.forEach(function (x, i) {
      var nm = x.t === 'card' ? D.CARDS[x.id].name : x.t === 'relic' ? D.RELICS[x.id].name : D.POTIONS[x.id].name;
      var art = x.t === 'card' ? A(x.id, nm, { ph: TONE[D.CARDS[x.id].hero] }) : x.t === 'relic' ? A('relic-' + x.id, nm, { ph: '#8a6a2a' }) : A('pot-' + x.id, nm, { ph: '#5a8a5a' });
      var ds = x.t === 'card' ? E.lines(E.eff({ id: x.id, u: 0 })).join(' ') : x.t === 'relic' ? D.RELICS[x.id].t : D.POTIONS[x.id].t, ty = x.t === 'card' ? ({ A: 'Attack', S: 'Skill', P: 'Power' })[D.CARDS[x.id].type] || 'Card' : x.t === 'relic' ? 'Relic' : 'Potion';
      var b = h('button', 'item shoptile t-' + x.t + (x.sold ? ' sold' : '') + (g.gold < x.p ? ' poor' : ''), null, [art, h('b', 'stn', nm), h('i', 'sty', ty + (x.t === 'card' ? ' · ' + (D.CARDS[x.id].hero === 'n' ? 'colourless' : D.H[D.CARDS[x.id].hero].name.split(' ')[0]) + ({ c: '', u: ' · uncommon', r: ' · rare' })[D.CARDS[x.id].rar] : '')), h('span', 'sds', x.sold ? 'Sold' : ds), h('span', 'price', x.p + ' gold')]); b.setAttribute('aria-label', nm + ', ' + ty + ', ' + ds + ', ' + x.p + ' gold');
      if (UI.shopSel === i) b.classList.add('picked');
      on(b, function () { UI.shopSel = UI.shopSel === i ? -1 : i; render(); }); it.appendChild(b);
    });
    var rm = on(h('button', 'item shoptile t-rm' + (g.shop.removed ? ' sold' : ''), null, [A('icon-remove', '✂', { ph: '#7a3a3a' }), h('b', 'stn', 'Remove a card'), h('i', 'sty', 'Service'), h('span', 'sds', g.shop.removed ? 'Done' : 'Take one card out of your deck.'), h('span', 'price', g.shop.rm + ' gold')]), function () { if (g.gold < g.shop.rm) { toast('Not enough gold'); return; } UI.ov = 'remove'; render(); });
    it.appendChild(rm); s.appendChild(it);
    var sx = g.shop.items[UI.shopSel], dt = null; if (!sx || sx.sold) it.insertBefore(h('div', 'sub say1', 'You have ' + g.gold + ' gold. Tap a ware to see it.'), it.children[wide() ? 5 : 8] || null);   // in the middle of the wares, never far from any of them
    else {
      var nm2 = sx.t === 'card' ? D.CARDS[sx.id].name : sx.t === 'relic' ? D.RELICS[sx.id].name : D.POTIONS[sx.id].name, un = function () { UI.shopSel = -1; render(); }, xb = on(h('button', 'itip-x', '\u2715'), un); dt = h('div', 'shopdet'); dt.setAttribute('role', 'dialog'); xb.setAttribute('aria-label', 'Close'); dt.appendChild(xb);
      if (sx.t === 'card') { dt.appendChild(cardEl({ id: sx.id, u: 0 })); var ks = kwBox([{ id: sx.id, u: 0 }]); if (ks) dt.appendChild(ks); }
      else { dt.appendChild(A((sx.t === 'relic' ? 'relic-' : 'pot-') + sx.id, '', { cls: 'big' })); dt.appendChild(h('b', '', nm2)); dt.appendChild(h('span', '', sx.t === 'relic' ? D.RELICS[sx.id].t : D.POTIONS[sx.id].t)); }
      var poor = g.gold < sx.p, bb = on(h('button', 'btn' + (poor ? ' alt' : ''), poor ? 'You have ' + g.gold + ' of ' + sx.p + ' gold' : 'Buy for ' + sx.p + ' of your ' + g.gold + ' gold'), function () { if (!E.performMove({ t: 'buy', i: UI.shopSel })) toast(g.gold < sx.p ? 'Not enough gold' : 'No room'); else UI.shopSel = -1; render(); }); bb.id = 'buy'; if (poor) bb.disabled = true;
      dt.appendChild(bb); s.appendChild(dt);
    } var slv = on(h('button', 'btn', 'Leave'), function () { UI.shopSel = -1; E.performMove({ t: 'leave' }); render(); }); slv.id = 'shop-leave'; slv.classList.add('shopleave'); var sh2 = s.querySelector('h2'); if (sh2 && sh2.after) sh2.after(slv); else s.appendChild(slv);
    hud(); app.appendChild(s); if (dt) { var pk = s.querySelector('.item.picked'); besides(dt, pk); var ra = dt.getBoundingClientRect(), rb = pk.getBoundingClientRect(); dt.classList.add(ra.top + ra.height / 2 > rb.top + rb.height / 2 ? 'dn' : 'up'); }   // Buy lies on the side of the slip that touches the ware
  }
  function event() {
    var g = G(), en = g.evn, st1 = !!en.start, ev = st1 ? { name: 'A blessing', q: en.res ? 'Climb well.' : 'First a gift: ' + D.BLESS[en.bl[en.who]].red.t + '. Now choose one of three.' } : D.EVENTS[en.id], s = h('div', 'reward'); s.appendChild(A('bg-event', '', { cls: 'bg', kind: 'bg' }));
    s.appendChild(h('h2', '', ev.name)); s.appendChild(host('cast-teller', ev.q)); var got = en.got && en.got.length ? en.got : null, gr = en.gr && en.gr.length ? en.gr : null;
    var tb = !(en.res && (got || gr)) && !(st1 || (window.MEDIA_PRESENT || []).indexOf('event-' + en.id) >= 0) && still(en.id); if (tb) s.appendChild(tb); else if (!(en.res && (got || gr)) && ((window.MEDIA_PRESENT || []).indexOf('event-' + en.id) >= 0 || st1 || ev.img)) s.appendChild(A(st1 ? 'event-first-ember' : 'event-' + en.id, '', { cls: 'evart', ph: '#4a3a5a', kind: 'card' })); if (en.roll) s.appendChild(dieEl(en.roll, 'mid'));
    if (en.res) { if (got || gr) { var pks = h('div', 'picks evgot'); (got || []).forEach(function (id) { pks.appendChild(cardEl({ id: id, u: 0 })); }); (gr || []).forEach(function (id) { pks.appendChild(h('div', 'item', null, [A('relic-' + id, '', { ph: '#8a6a2a' }), h('b', '', D.RELICS[id].name), h('span', '', D.RELICS[id].t)])); }); s.appendChild(pks); } s.appendChild(h('div', 'sub evres', en.res)); }
    if (st1 && !en.res) s.insertBefore(aimSlip(g), s.children[2]);
    if (en.res || !E.evOpts().some(E.evOk)) { var evl = on(h('button', 'btn', en.nx ? ({ m: 'Fight', e: 'Fight the elite', b1: 'Fight the boss', shop: 'See the wares', fly: 'Choose a room' })[en.nx] : 'Continue'), function () { E.performMove({ t: 'leave' }); render(); if (G().scr === 'battle') beginBattleUI(); }); evl.id = 'ev-leave'; s.appendChild(h('div', 'evgo', null, [h('div', 'sub say1', 'Tap ' + evl.textContent + '.'), evl])); }
    else { s.appendChild(h('div', 'sub say1', (g.hs.length > 1 ? D.H[g.hs[en.who].k].name.split(' ')[0] + ': t' : 'T') + 'ap one answer.' + (E.evOpts().some(function (x) { return x.cost || /gold/i.test(x.t); }) ? ' You have ' + g.gold + ' gold.' : ''))); var o = h('div', 'opts'); E.evOpts().forEach(function (x, i) { var b = on(h('button', 'btn alt', x.t), function () { E.performMove({ t: 'opt', i: i }); render(); }); if (!E.evOk(x)) { b.disabled = true; b.appendChild(h('i', 'need', ({ gold: 'Not enough gold', relic: 'You have no relic to give', pot: 'You have no potion', ur: 'No uncommon or rare card', mask: 'Nobody has the Red Scarf' })[x.need] || 'Taken already')); } o.appendChild(b); }); s.appendChild(o); }
    hud(); app.appendChild(s);
  }
