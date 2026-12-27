/* Wildhaven, the shared middle of the table (global WHM): reputation track, display with "your reach", helper board, partner zoos,
   universities, donation, conservation projects, break track, and each player's X-tokens and helpers. Drawn from the game state only.
   Laptop: it lies in the left column under the rivals' zoos, always in view. Phone: the first thing in the "Table" window.
   Every part answers a tap with one sentence in the board's own line. */
var WHM = (function () {
  'use strict';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var COL = ['#2f6ca3', '#b93d2a', '#8a5c08', '#2f7642'], line = '';
  var UNI = { u1: 'Hand limit 5, 1 rep.', u2: '2 research', u3: '1 research, 2 rep.' };
  function icon(k) { var u = window.WHART && WHART.icon(k); if (!u) return null; var i = el('img', 'whm-ic'); i.src = u; i.alt = ''; return i; }
  function iname(k) { return (window.WH_NAMES && WH_NAMES.icons && WH_NAMES.icons[k]) || k; }
  function meeple(s, k) { var m = el('i', 'whm-mp' + (k ? ' ' + k : '')); if (s != null) m.style.setProperty('--sc', COL[s]); return m; }
  function part(tag, cls, say) { var e = el(tag, cls); if (say) e.setAttribute('data-m', say); if (tag === 'button') e.type = 'button'; return e; }
  function who(G, s) { return s === WHP.seat() ? 'you' : (G.seats[s] && G.seats[s].name) || 'a rival'; }
  // what a project counts, in words: [the thing, how many I have now or null]
  function wants(G, seat, pr) {
    var have = pr.kind === 'release' ? null : WH.API.projCount(G, seat, pr, WH.icons(G, seat));
    var w = { kinds: 'different animal kinds', lands: 'different continents', small: 'small animals', large: 'large animals' }[pr.icon] || iname(pr.icon) + (pr.kind === 'base' ? ' icons' : '');
    return [w, have];
  }
  function show(feat, G) { return !window.WHT || !WHT.feat || WHT.feat(G, feat); }
  function board(G, seat, P) {
    P = P || {};
    var p = G.pl[seat], b = el('section', 'whm'), D = WH.DATA, i, s; b.setAttribute('aria-label', 'The shared table'); b.setAttribute('data-n', G.n);
    var max = WH.folderMax(p);
    // reputation + display
    if (show('cards', G)) {
      if (show('assoc', G)) {
        var rt = part('button', 'whm-rep', 'Reputation: the further you are, the more display cards you may reach. Helpers and some cards move it.');
        rt.appendChild(el('b', '', 'Reputation'));
        var tr = el('span', 'whm-reptr'); for (i = 1; i <= D.maxRep; i++) { var c = el('span', 'whm-rc' + (i > 9 ? ' whm-far' : '')); c.appendChild(el('small', '', String(i))); for (s = 0; s < G.n; s++) if (G.pl[s].rep === i) c.appendChild(meeple(s, 'whm-disc')); tr.appendChild(c); }
        rt.appendChild(tr); b.appendChild(rt);
      }
      var d = el('div', 'whm-disp');
      G.disp.forEach(function (id, j) {
        var near = j < max, x = part('button', 'whm-card' + (near ? '' : ' whm-out') + (j === max && max > 0 ? ' whm-rope' : '')); x.setAttribute('data-md', j);
        if (id) { x.appendChild(WHT.cardFace(id)); x.setAttribute('aria-label', 'Display card ' + (j + 1) + ': ' + WHR.nm(id) + (near ? ', in your reach' : ', out of your reach')); }
        x.appendChild(el('i', 'whm-num', String(j + 1))); d.appendChild(x);
      });
      b.appendChild(d);
      b.appendChild(el('p', 'whm-reach', 'You reach ' + (max >= 6 ? 'all six cards' : 'card' + (max > 1 ? 's 1 to ' + max : ' 1')) + '. Deck: ' + G.deck.length + ' cards.'));
    }
    // helper board
    if (show('assoc', G)) {
      var h = el('div', 'whm-tasks'), T = [
        ['rep', 'Reputation', 'Send a helper with Association at strength 2: 2 reputation.'],
        ['zoo', 'Partner zoo', 'Send a helper at strength 3: take a partner zoo. Its animals cost 3 less.'],
        ['uni', 'University', 'Send a helper at strength 4: take a university.'],
        ['proj', 'Project', 'Send a helper at strength 5: support a conservation project below.']];
      T.forEach(function (t) {
        var x = part('button', 'whm-task whm-t-' + t[0], t[2]), hd = el('span', 'whm-th'); hd.appendChild(el('b', '', t[1])); hd.appendChild(el('i', 'whm-str', String(D.taskCost[t[0]]))); x.appendChild(hd);
        var st = el('span', 'whm-stand'), any = 0; for (s = 0; s < G.n; s++) for (i = 0; i < ((G.tasks[t[0]] || {})[s] || 0); i++) { st.appendChild(meeple(s)); any++; }
        if (!any) st.appendChild(meeple(null, 'whm-hole')); x.appendChild(st);
        var it = el('span', 'whm-items');
        if (t[0] === 'rep') it.appendChild(el('span', '', '+2'));
        if (t[0] === 'zoo') ['afr', 'ame', 'asi', 'aus', 'eur'].forEach(function (k) { it.appendChild(el('span', 'whm-zoo' + (G.zoosAv.indexOf(k) < 0 ? ' whm-gone' : ''), iname(k))); });
        if (t[0] === 'uni') D.unis.concat(D.sea.schools.filter(function (u) { return G.unisAv.indexOf(u.id) >= 0; })).forEach(function (u) { var z = el('span', 'whm-uni' + (G.unisAv.indexOf(u.id) < 0 ? ' whm-gone' : ''), UNI[u.id] || u.name); it.appendChild(z); });
        if (t[0] === 'proj') it.appendChild(el('span', '', 'see below'));
        x.appendChild(it); h.appendChild(x);
      });
      b.appendChild(h);
    }
    // projects
    if (show('conservation', G) || !G.scn) {
      var pj = el('div', 'whm-projs');
      WH.API.projectsInPlay(G).forEach(function (pid) {
        var pr = WH.CARD[pid], w = wants(G, seat, pr), sl = G.slots[pid] || [];
        var x = part('button', 'whm-proj'); x.setAttribute('data-mz', pid); var hd = el('span', 'whm-ph2'), ic = icon(pr.icon); if (ic) hd.appendChild(ic); hd.appendChild(el('b', '', WHR.nm(pid))); x.appendChild(hd);
        x.appendChild(el('span', 'whm-want', pr.kind === 'release' ? 'one leaves your zoo: ' + w[0] : 'count ' + w[0] + ': you ' + w[1]));
        var lv = el('span', 'whm-lvs');
        pr.slots.forEach(function (q, j) {
          var l = el('span', 'whm-lv' + (sl[j] === -1 ? ' whm-shut' : sl[j] != null ? ' whm-took' : w[1] != null && w[1] >= q.need && sl.indexOf(seat) < 0 ? ' whm-open' : '')); if (sl[j] != null && sl[j] >= 0) l.style.setProperty('--sc', COL[sl[j]]);
          l.appendChild(el('small', '', pr.kind === 'release' ? 'size ' + q.need + (q.need === 4 ? '+' : q.need === 2 ? '-' : '') : String(q.need))); var g = el('b', '', '+' + q.cp); g.appendChild(WHR.ic('cons')); l.appendChild(g); lv.appendChild(l);
        });
        x.appendChild(lv); pj.appendChild(x);
      });
      b.appendChild(pj);
    }
    // break track + donation
    var low = el('div', 'whm-low');
    if (G.brkMax && show('break', G)) {
      var left = G.brkMax - G.brk, bk = part('button', 'whm-brk', 'Break track: Cards moves it 2, taking money with Sponsors moves it too. At the end every zoo is paid and keeps 3 cards.');
      bk.appendChild(el('b', '', left > 0 ? 'Break in ' + left : 'Break now')); var bt = el('span', 'whm-brt'); for (i = 0; i <= G.brkMax; i++) { var q = el('i', i === G.brkMax ? 'whm-gate' : i < G.brk ? 'whm-past' : ''); if (i === G.brk) q.className += ' whm-now'; bt.appendChild(q); } bk.appendChild(bt); low.appendChild(bk);
    }
    if (show('assoc', G)) { var dn = part('button', 'whm-don', 'Donation: with an upgraded Association card you may also pay this for 1 conservation. The price rises each time.'); dn.appendChild(el('b', '', 'Donation')); var dv = el('span'); dv.appendChild(document.createTextNode(WH.donationCost(G) + ' ')); dv.appendChild(WHR.ic('money')); dn.appendChild(dv); low.appendChild(dn); }
    if (low.childNodes.length) b.appendChild(low);
    // everybody's tokens
    if (show('assoc', G)) {
      var pls = el('div', 'whm-pls');
      for (s = 0; s < G.n; s++) {
        var o = G.pl[s], r = part('button', 'whm-pl', (s === seat ? 'You have ' : who(G, s) + ' has ') + o.x + ' X-tokens and ' + o.wFree + ' of ' + o.wTotal + ' helpers free. Each X-token makes one action 1 stronger.'); r.style.setProperty('--sc', COL[s]);
        r.appendChild(el('b', '', s === seat ? 'You' : who(G, s))); var hs = el('span', 'whm-hs'); for (i = 0; i < 4; i++) hs.appendChild(meeple(i < o.wFree ? s : null, i < o.wFree ? '' : i < o.wTotal ? 'whm-away' : 'whm-hole')); r.appendChild(hs);
        var xs = el('span', 'whm-xs', o.x + ' '); xs.appendChild(WHR.ic('x')); r.appendChild(xs); pls.appendChild(r);
      }
      b.appendChild(pls);
    }
    var ln = el('p', 'whm-line', line || 'Tap any part to see what it does.'); ln.setAttribute('aria-live', 'polite'); b.appendChild(ln);
    b.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-m],[data-md],[data-mz]'); if (!t) return; ev.stopPropagation();
      if (t.hasAttribute('data-md')) { var j = +t.getAttribute('data-md'); WHT.liftDisp(j); return; }
      if (t.hasAttribute('data-mz')) { WHP.zoom(t.getAttribute('data-mz')); return; }
      line = t.getAttribute('data-m'); ln.textContent = line; clearTimeout(board.t); board.t = setTimeout(function () { line = ''; }, 6000);
    });
    return b;
  }
  // the race: one printed track for everybody. Appeal walks right, conservation walks left (2 spaces each, 3 above ten); when a zoo's two
  // markers meet the game ends, and who is furthest past wins. Only in a full game (scenarios and the short game have their own goal).
  function race(G) {
    var b = el('div', 'whm-race'), me = WHP.seat(), ph = innerWidth < 720;
    var hd = el('div', 'whm-racehd wht-st-appeal'), a = el('span', 'wht-stlab'), c = el('span', 'wht-stlab');
    a.appendChild(WHR.ic('appeal')); a.appendChild(document.createTextNode('Appeal')); c.appendChild(document.createTextNode('Conservation')); c.appendChild(WHR.ic('cons'));
    hd.appendChild(a); hd.appendChild(el('b', 'whm-aim', ph || innerHeight < 520 ? 'meets' : G.solo ? 'Goal: your two markers meet before the last turn' : innerWidth < 1700 ? 'Two markers meet: the game ends' : 'The game ends when a zoo\'s two markers meet. Furthest past wins.')); hd.appendChild(c); b.appendChild(hd);
    G.pl.forEach(function (p, s) {
      var end = p.meet || 114, vp = WH.vp(G, s), ap = Math.max(0, p.appeal), at = Math.max(0, Math.min(end, end - (vp + end - p.appeal)));
      var r = el('div', 'wht-strack wht-st-appeal whm-lane'); r.style.setProperty('--sc', COL[s]);
      r.setAttribute('aria-label', (s === me ? 'You' : who(G, s)) + ': appeal ' + p.appeal + ', conservation ' + p.cons + ', ' + (vp < 0 ? -vp + ' spaces until they meet' : 'they have met, score ' + vp));
      r.appendChild(el('b', 'whm-lname', s === me ? 'You' : who(G, s).split(' ').pop()));
      var cs = el('div', 'wht-stcells'); cs.setAttribute('data-rk', 'race-' + s); cs.style.setProperty('--n', end + 1);
      for (var i = 0; i <= end; i++) cs.appendChild(el('i', 'wht-stc' + (i <= ap && ap ? ' whm-ga' : '') + (i >= at && at < end ? ' whm-gc' : '') + (i % 10 === 0 && i ? ' whm-ten' : '')));
      var aI = Math.min(end, ap), passed = at < aI;   // the gap in spaces is at - aI: the markers sit that far apart, pushed apart by half a marker each (touching at met)
      [['appeal', aI, p.appeal], ['cons', at, p.cons]].forEach(function (k) { var m = el('b', 'wht-stmk wht-mk' + s + ' whm-mk-' + k[0], String(k[2])); m.style.setProperty('--i', k[1]); if (passed) m.classList.add('whm-passed'); else if (at === aI) m.classList.add('whm-met'); m.setAttribute('data-k', 'mk-' + k[0] + '-' + s); cs.appendChild(m); });
      r.appendChild(cs); r.appendChild(el('span', 'whm-gap', vp < 0 ? -vp + ' to go' : vp ? vp + ' past' : 'met')); b.appendChild(r);
    });
    return b;
  }
  // my final scoring cards, face up for me only: what is counted, how many I have, the four steps
  function goals(G) {
    var me = WHP.seat(), b = el('div', 'whm-goals' + (G.pl[me].finals.length > 2 ? ' whm-many' : ''));
    G.pl[me].finals.forEach(function (id) {
      var f = WH.API.FINAL[id], n = WH.finalCount(G, me, id), v = WH.finalPoints(G, me, id), c = el('div', 'whm-goal');
      c.appendChild(el('b', '', f.name)); c.appendChild(el('span', 'whm-gtx', f.text + (n == null ? '' : ': ' + n)));
      var st = el('span', 'whm-steps');
      if (n == null) { var o = el('i', v ? 'whm-hit' : '', 'now +' + v); o.appendChild(WHR.ic('cons')); st.appendChild(o); }
      else f.th.forEach(function (t, i) { var o = el('i', n >= t ? 'whm-hit' : ''); o.appendChild(el('small', '', String(t))); o.appendChild(document.createTextNode('+' + (i + 1))); o.appendChild(WHR.ic('cons')); st.appendChild(o); });
      c.appendChild(st); b.appendChild(c);
    });
    b.setAttribute('aria-label', 'Your secret goals'); return b;
  }
  function goalsWin() {
    var G = WHP.game(), w = el('div', 'whm-goalwin'); w.appendChild(goals(G));
    w.appendChild(el('p', '', G.pl[WHP.seat()].finals.length > 1 ? 'Only you see these. When somebody reaches 10 conservation, everybody puts one away. The one you keep pays conservation at the end.' : 'Only you see this. It pays conservation at the end.'));
    WHP.openWin('Your secret goals', w);
  }
  function full(G) { return !G.scn && !G.roundLim && !(window.WHL && WHL.cur && WHL.cur()); }
  /* what is printed on the edges of a zoo map: 7 bonuses on the left (a project support takes one marker away and pays it),
     on the right the spaces for partner zoos, universities and helpers. Laptop: beside the map; phone: a tap on the zoo's name. */
  function tokIcon(code) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 36 37'); s.setAttribute('aria-hidden', 'true'); s.appendChild(WHR.bonusG(code, 17, 17)); return s; }
  function edgeData(G, seat) {
    var p = G.pl[seat], m = WH.MAP.info(p.map).m, inc = /^i(?!con)|^tuck2$/, ord = ['1st', '2nd', '3rd', '4th'];
    var row = function (code, used, lab) { var b = code && WHR.BONUS[code]; return { code: code, used: used, lab: lab || '', name: b ? b[1] : '', text: b ? b[2] : 'Nothing extra.' }; };
    var L = p.left.map(function (c, i) { var r = row(c, p.leftUsed[i]); r.inc = inc.test(c); return r; });
    return [
      { h: 'Now and every break', k: 'inc', rows: L.filter(function (r) { return r.inc; }), say: 'Support a project: take one marker away and gain what lies under it, now and again in every break.' },
      { h: 'Once', k: 'once', rows: L.filter(function (r) { return !r.inc; }), say: 'Support a project: take one marker away and gain this once.' },
      { h: 'Partner zoos', k: 'zoo', rows: [null].concat(m.zooBonus).map(function (c, i) { return row(c, p.partners.length > i, ord[i]); }), say: 'Each new partner zoo covers the next space and pays what is printed there.' },
      { h: 'Universities', k: 'uni', rows: [null].concat(m.uniBonus).map(function (c, i) { return row(c, p.unis.length > i, ord[i]); }), say: 'Each new university covers the next space and pays what is printed there.' },
      { h: 'Helpers', k: 'help', rows: (Array.isArray(m.helperBonus) ? m.helperBonus : [null, null, m.helperBonus]).map(function (c, i) { var two = Array.isArray(c), r = row(two ? c[0] : c, p.wTotal > i + 1, ord[i + 1]); if (two) { r.name += ' and ' + WHR.BONUS[c[1]][1].toLowerCase(); r.text += ' ' + WHR.BONUS[c[1]][2]; } return r; }), say: 'You start with one helper and can wake three more.' }]
      .concat(m.pairBonus ? [{ h: 'Zoo and university', k: 'pair', rows: m.pairBonus.map(function (c, i) { return row(c, (p.pairs || 0) > i, (i + 1) + ' + ' + (i + 1)); }), say: 'Paid as soon as you have that many partner zoos and as many universities.' }] : []);
  }
  function edge(G, seat, box, svg) {   // laptop: into the free board left and right of the map
    [].slice.call(box.querySelectorAll('.whm-edge')).forEach(function (e) { e.remove(); });
    if (!full(G)) return;
    var b = box.getBoundingClientRect(), s = svg.getBoundingClientRect(), w = Math.floor((b.width - Math.min(s.width, s.height * svg.viewBox.baseVal.width / svg.viewBox.baseVal.height)) / 2) - 8; if (w < 92) return;
    var D = edgeData(G, seat);
    [[D[0], D[1]].concat(D.slice(5)), D.slice(2, 5)].forEach(function (g, side) {
      var c = el('button', 'whm-edge whm-edge' + side); c.type = 'button'; c.style.width = Math.min(w, 132) + 'px'; c.setAttribute('aria-label', side ? 'Spaces for partner zoos, universities and helpers' : 'Bonuses for supporting projects');
      g.forEach(function (x) {
        var d = el('span', 'whm-eg whm-eg-' + x.k); d.appendChild(el('b', '', x.h)); var r = el('span', 'whm-er');
        x.rows.forEach(function (q) { var i = el('i', 'whm-et' + (q.used ? ' whm-eu' : '')); if (q.code) i.appendChild(tokIcon(q.code)); else i.appendChild(el('small', '', q.lab.slice(0, 1))); if (side === 0 && x.k !== 'pair' && !q.used) i.appendChild(el('u')); if ((side || x.k === 'pair') && q.used) i.appendChild(el('em', '', '\u2713')); r.appendChild(i); });
        d.appendChild(r); c.appendChild(d);
      });
      c.onclick = function (e) { e.stopPropagation(); edgeWin(G, seat); }; box.appendChild(c);
    });
  }
  function edgeWin(G, seat) {
    var w = el('div', 'whm-ew'), mi = WHR.mapInfo(G.pl[seat].map); w.appendChild(el('p', 'whm-ewt', mi.name + '. ' + mi.text));
    edgeData(G, seat).forEach(function (x) {
      w.appendChild(el('h3', '', x.h)); w.appendChild(el('p', 'whm-ews', x.say));
      x.rows.forEach(function (q) { if (!q.code) return; var r = el('div', 'whm-ewr' + (q.used ? ' whm-eu' : '')); r.appendChild(tokIcon(q.code)); var tx = el('span'); tx.appendChild(el('b', '', (q.lab ? q.lab + ': ' : '') + q.name)); tx.appendChild(document.createTextNode(' ' + q.text + (q.used ? ' (taken)' : ''))); r.appendChild(tx); w.appendChild(r); });
    });
    WHP.openWin('The edges of this zoo', w);
  }
  return { edge: edge, edgeWin: edgeWin, board: board, race: race, goals: goals, goalsWin: goalsWin, full: full };
})();
