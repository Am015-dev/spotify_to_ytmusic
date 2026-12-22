// ui19: THE TURN IS MINE. The order of the round as a row of portraits on the table (picking a card shows where I will stand), my turn is
// announced with my face, undo until something is revealed, steps in pieces, I turn my own modifier card, rests and hits show their price,
// ties of the foes are my call, small marks where two heroes fit together. Reads G/D; the rules are in engine.js (G.hands).
(function () {
  var q = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var PH = function () { return matchMedia('(max-width:700px)').matches; };
  var hn = function (f) { return D.HERO[f.cls].n; }, foe = function (t) { return D.MON[t] || D.BOSS[t]; };
  var mine = function () { return !!(G && G.hands && !G.done && !UI.busy && G.ask && !(UI.insp && !UI.insp.lesson)); };
  var P_OF = function (cls) { return window.heroPortrait ? heroPortrait(cls) : ''; };

  // ---------- 1. the order of the round ----------
  // what a foe group can still draw is open knowledge at the table: its 8 cards minus the played ones
  function foeCards(t) { var d = G.md[t], ids = d.draw.length ? d.draw : d.disc; return ids.map(function (i) { return D.MDECK[d.fam][i]; }).sort(function (a, b) { return a.i - b.i; }); }
  function typesSeen() { var o = {}; G.figs.forEach(function (f) { if ((f.kind === 'mon' || f.kind === 'boss') && f.pos && f.hp > 0 && G.md[f.type]) o[f.type] = 1; }); return Object.keys(o); }
  function lead(f) { if (G.sel[f.id]) return f.lrest ? 99 : D.CARD[f.sel[0]].i; var p = UI.sel[f.id] || []; return p.length ? D.CARD[p[0]].i : null; }
  function shown() { var hs = E.liveHeroes(G), f = hs[UI.tab]; return f && !G.sel[f.id] ? f : hs.filter(function (h) { return !G.sel[h.id]; })[0] || hs[0]; }
  function rowList() {
    if (G.phase === 'turns' || G.phase === 'endround') return G.order.map(function (o, i) { return { id: o.id, mt: o.mt, at: o.init, txt: o.init, now: i === G.ti, done: i < G.ti }; }).filter(function (x) { return !x.id || !E.fig(G, x.id).exh || x.now; });
    var L = E.liveHeroes(G).map(function (f) { var l = lead(f); return { id: f.id, at: l == null ? 100 : l, txt: l == null ? '?' : l, me: f === shown(), set: !!G.sel[f.id] }; });
    typesSeen().forEach(function (t) { var c = foeCards(t); if (c.length) L.push({ mt: t, at: (c[Math.floor((c.length - 1) / 2)].i + c[Math.ceil((c.length - 1) / 2)].i) / 2, txt: c[0].i + '\u2013' + c[c.length - 1].i, maybe: 1 }); });
    return L.sort(function (a, b) { return a.at - b.at; });
  }
  var _ro = renderOrder; renderOrder = function () {
    if (!G) return _ro();
    var box = $('order'), L = rowList(); box.innerHTML = ''; box.classList.toggle('many', L.length > 5);
    L.forEach(function (x) {
      var f = x.id && E.fig(G, x.id), b = document.createElement('button'), n = f ? hn(f) : foe(x.mt).n; b.type = 'button';
      b.className = 'ord' + (x.mt ? ' mon' : '') + (x.now ? ' now' : '') + (x.done ? ' done' : '') + (x.me && G.phase === 'select' ? ' me' : '') + (x.maybe ? ' maybe' : ''); if (f) b.style.setProperty('--hc', D.HERO[f.cls].col);
      b.setAttribute('aria-label', n + (x.txt === '?' ? ': no card chosen yet' : ' acts at ' + x.txt) + (x.now ? ', now' : x.done ? ', done' : ''));
      b.appendChild(tileCanvas(f ? figTile(f) : foe(x.mt).tile, x.mt && D.BOSS[x.mt] ? 'rgba(160,30,20,.25)' : ''));
      b.insertAdjacentHTML('beforeend', '<b>' + x.txt + '</b><span>' + esc(n) + '</span>');
      b.addEventListener('click', function (e) { e.stopPropagation(); if (!G || G.done) return; if (UI.busy) { UI.quick = true; return; } if (f) showFig(f); else foeInfo(x.mt); }); box.appendChild(b);
    });
    if (window.renderDesk) renderDesk();
  };
  function foeInfo(t) {
    var d = G.md[t], cur = G.phase === 'turns' && d.cur != null ? D.MDECK[d.fam][d.cur] : null, f = shown(), l = f && G.phase === 'select' ? lead(f) : null, w = function (c) { return '<li' + (l != null && c.i < l ? ' class="fast"' : '') + '><b>' + c.i + '</b> ' + esc(foeWords(t, c)) + '</li>'; };
    showInsp(foe(t).n + (cur ? ' acts at ' + cur.i : ' turns over one of these'), cur ? '<ul class="fcl">' + w(cur) + '</ul>' : '<ul class="fcl">' + foeCards(t).map(w).join('') + '</ul>' + (l != null ? '<p>Red: faster than your ' + l + '.</p>' : ''));
  }
  // where I would stand with the card that leads
  function standLine(f) {
    var l = lead(f); if (l == null) return ''; var a = [], b = [], c = [];
    typesSeen().forEach(function (t) { var cs = foeCards(t), n = cs.filter(function (x) { return x.i < l; }).length / (cs.length || 1); (n >= 0.625 ? a : n <= 0.375 ? b : c).push(foe(t).n); });
    if (!a.length && !b.length && !c.length) return hn(f) + ' acts at ' + l + '.';
    return 'At ' + l + '.' + (a.length ? ' Likely before you: ' + a.join(', ') + '.' : '') + (c.length ? ' Even chance: ' + c.join(', ') + '.' : '') + (b.length ? ' Likely after: ' + b.join(', ') + '.' : '');
  }

  // ---------- 5. two heroes fit together ----------
  function uses(c) { var C = D.CARD[c]; return E.parse(C.top).concat(E.parse(C.bot)).map(function (a) { return a.use && a.use.e; }).filter(Boolean); }
  function makes(c) { var C = D.CARD[c]; return E.parse(C.top).concat(E.parse(C.bot)).map(function (a) { return a.t === 'infuse' && a.e; }).filter(Boolean); }
  function plan(f) { return f.exh || f.lrest ? [] : G.phase === 'select' && !G.sel[f.id] ? UI.sel[f.id] || [] : (f.sel || []).filter(function (c) { return !(G.act && G.act.id === f.id && G.act.used.indexOf(c) >= 0); }); }
  function meets(want, have) { return want.filter(function (e) { return e === 'any' ? have.length : have.indexOf(e) >= 0 || have.indexOf('any') >= 0; })[0]; }
  function fit(f, c) {
    var r = null; E.liveHeroes(G).forEach(function (o) {
      if (o === f || r) return; var p = plan(o), mk = [].concat.apply([], p.map(makes)), us = [].concat.apply([], p.map(uses)), e = meets(uses(c), mk);
      if (e) r = { o: o, t: 'Can use the ' + D.EL_NAME[e === 'any' ? mk[0] : e] + ' that ' + hn(o) + ' can make' }; else if ((e = meets(us, makes(c)))) r = { o: o, t: 'Can make ' + D.EL_NAME[e === 'any' ? makes(c)[0] : e] + ' for ' + hn(o) };
    }); return r;
  }
  function markCards(f) { all('#tray .cd[data-c]').forEach(function (c) { var m = fit(f, c.dataset.c); if (!m) return; var i = document.createElement('i'); i.className = 'fitm'; i.title = m.t; i.style.backgroundImage = 'url(' + P_OF(m.o.cls) + ')'; c.appendChild(i); c.setAttribute('aria-label', (c.getAttribute('aria-label') || D.CARD[c.dataset.c].n) + '. ' + m.t); }); }
  // where I shove a foe or let it stop: a partner's face on the hexes he can strike this round
  function markHexes() {
    var A = mine() && G.ask; if (!A || A.h !== 'push') return;
    E.liveHeroes(G).forEach(function (o) { if (o.id === A.id || o.acted || !o.pos) return; all('#hot .hot').forEach(function (h) { if (E.dist(h.dataset.k, o.pos) !== 1 || h.querySelector('.fitm')) return; var i = document.createElement('i'); i.className = 'fitm'; i.title = 'Next to ' + hn(o) + ', who still acts this round'; i.style.backgroundImage = 'url(' + P_OF(o.cls) + ')'; h.appendChild(i); }); });
  }
  var _rh = renderHot; renderHot = function () { _rh(); markHexes(); };

  // ---------- 2. undo until something is revealed ----------
  var OPEN = /^(atk|door|reveal|mcard|mturn|spawn|treasure|srest|round|endround|over|exh)$/; UI.undo = [];
  var _dm = doMove; doMove = function (mv, auto) {
    UI.snap = G && G.hands && !UI.busy && !G.done ? { g: JSON.stringify(G), rs: G.rs, rest: UI.rest } : null; if (G && G.ask && G.ask.h === 'place') UI.keepFoe = UI.foe;
    _dm(mv, auto); UI.snap = null;
  };
  var _pl = play; play = function (evs, again) {
    if (UI.keepFoe) { UI.foe = UI.keepFoe; UI.keepFoe = null; }
    if (!again && G.hands) { if (!UI.snap || UI.snap.rs !== G.rs || evs.some(function (e) { return OPEN.test(e.e); })) UI.undo = []; else UI.undo.push(UI.snap); }
    UI.aim = null; UI.restA = null; return _pl(evs, again);
  };
  function undo() { var s = UI.undo.pop(); if (!s || UI.busy) return; G = JSON.parse(s.g); UI.rest = s.rest; UI.pick = UI.aim = UI.restA = null; closeInsp(); var hs = E.liveHeroes(G), i = hs.findIndex(function (h) { return !G.sel[h.id]; }); if (G.ask.h === 'sel' && i >= 0) { UI.tab = i; UI.sel = {}; } save(); sfx('tick'); refresh(); }
  window.WDUNDO = undo;
  var _eb = enterBoard; enterBoard = function () { UI.undo = []; UI.aim = UI.restA = null; _eb(); };

  // ---------- 6. prices ----------
  function rounds(h, d) { var r = 0; while (r < 60) { if (h >= 2) { h -= 2; d += 2; r++; } else if (d >= 2) { h += d - 1; d = 0; } else break; } return r; }   // how long the cards last with short rests
  var rw = function (n) { return n + (n === 1 ? ' round' : ' rounds'); };
  function restDock(f) {
    var d = f.disc.length, h = f.hand.length, tr = $('tray'); tr.innerHTML = ''; tr.className = 'restt';
    setPrompt(hn(f) + ': how do you rest?', [{ t: 'Back', fn: function () { UI.restA = null; renderDock(); } }]); $('prompt').textContent = hn(f) + ': how do you rest?';
    [['srb', 'Short rest', ['Lose 1 of ' + d + ' played cards, at random', 'Take ' + (d - 1) + ' back and act this round', 'Cards last ' + rw(rounds(h + d - 1, 0))], { t: 'srest', id: f.id }],
      ['lrbtn', 'Long rest', ['Miss this turn, act last', 'Lose 1 played card that you choose', 'Heal 2, used items are ready again'], { t: 'lrest', id: f.id }]].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'rtile'; b.id = x[0]; b.innerHTML = '<b>' + x[1] + '</b>' + x[2].map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('');
      b.addEventListener('click', function () { UI.sel[f.id] = []; doMove(x[3]); }); tr.appendChild(b);
    });
  }

  // ---------- 3. I aim, I turn my own card ----------
  function bonus(f, k) { var v = 0; (f.armed || []).forEach(function (x) { if (x.k === k) v += x.v; }); f.pers.forEach(function (p) { if (p.k === k && p.n > 0) v += p.v; }); return v; }
  function hit(f, t, a) {
    var base = a.v + bonus(f, 'atk') + (t.cond.poi ? 1 : 0), sh = Math.max(0, E.shieldOf(G, t) - (a.pierce || 0) - bonus(f, 'prc')), adv = !!f.cond.str || !!a.adv || bonus(f, 'adv') > 0, dis = !!f.cond.mud || !!(a.r && E.dist(f.pos, t.pos) === 1);
    return { base: base, sh: sh, mode: adv === dis ? 0 : adv ? 1 : -1 };
  }
  previewHit = function (f, t, a) { if (f.kind !== 'hero') return { txt: '' }; var h = hit(f, t, a), d = Math.max(0, h.base - h.sh); return { txt: d >= t.hp ? 'KO?' : '\u2212' + d, kill: d >= t.hp }; };
  function deckWords(f) {
    var d = f.amd.draw.length ? f.amd.draw : f.amd.disc, up = 0, dn = 0, miss = 0; d.forEach(function (c) { if (c.v === 'null') miss++; else if (c.v === 'x2' || c.v > 0 || c.roll) up++; else if (c.v < 0) dn++; });
    return d.length + ' cards: ' + up + ' better, ' + dn + ' worse, ' + miss + ' miss';
  }
  function aimDock(f) {
    var A = G.ask, tr = $('tray'), key = JSON.stringify([A.ids, G.act.i, G.act.used]); if (UI.aimK !== key) { UI.aimK = key; UI.aim = null; }
    if (!UI.aim && A.ids.length === 1) UI.aim = A.ids[0];
    if (A.ids.indexOf(UI.aim) < 0) UI.aim = null; if (!A.ids.length) return;
    var t = UI.aim && E.fig(G, UI.aim), h = t && hit(f, t, A.a), items = q('#tray>.side'), b = document.createElement('button'), w = document.createElement('div');
    if (!t) { UI.hl = null; setPrompt(hn(f) + ': who do you hit?' + (A.left > 1 ? ' (' + A.left + ' hits)' : ''), [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); return; }
    UI.hl = { a: f.id, t: t.id };
    setPrompt('Turn your card to hit ' + figName(t) + '.', [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]);
    tr.innerHTML = ''; tr.className = 'aimp'; b.type = 'button'; b.id = 'mycard'; b.className = 'mback'; b.innerHTML = '<span>Turn</span>'; b.setAttribute('aria-label', 'Turn your modifier card to hit ' + figName(t)); b.addEventListener('click', turnCard);
    w.className = 'aimt'; w.innerHTML = '<b>Attack ' + h.base + (h.sh ? ' against shield ' + h.sh : '') + '</b><span>' + esc(figName(t)) + ' has ' + t.hp + ' HP</span><span>Your ' + deckWords(f) + '</span>' + (h.mode ? '<span>' + (h.mode > 0 ? 'Advantage: turn 2, the better counts' : 'Disadvantage: turn 2, the worse counts') + '</span>' : '') + (E.dist(f.pos, t.pos) === 1 && back(t) ? '<span class="warn">It hits back for ' + back(t) + '</span>' : '');
    tr.appendChild(b); tr.appendChild(w); if (items) tr.appendChild(items);
  }
  function back(t) { var s = t.kind === 'mon' ? D.monStats(t.type, G.L, t.elite).ret : t.kind === 'boss' ? D.BOSS[t.type].ret : 0; return (s || 0) + (t.rnd.ret || 0); }
  function turnCard() {
    var b = $('mycard'), id = UI.aim; if (!b || UI.busy || !id) return; var r = b.getBoundingClientRect(), c = document.createElement('div'); c.id = 'flipc'; c.innerHTML = '<div class="mback"></div><div class="mface"></div>';
    c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; document.body.appendChild(c); document.body.classList.add('flipping'); sfx('card'); UI.hl = null; doMove({ t: 'tgt', id: id }); setTimeout(function () { c.remove(); document.body.classList.remove('flipping'); }, instant() ? 60 : 2600);
  }

  // ---------- the hand panel for the new questions ----------
  var row = document.createElement('div'); row.id = 'myrow'; row.hidden = true; $('board').appendChild(row);
  var _r0 = renderDock0; renderDock0 = function () {
    if (!mine() && UI.hl && !UI.busy) UI.hl = null;
    row.innerHTML = ''; row.hidden = true; _r0(); if (!mine()) return; var A = G.ask, f = curFig(), left = G.act && G.act.more ? G.act.more.v : 0, steps = left ? ' ' + left + (left > 1 ? ' steps' : ' step') + ' left.' : '';
    if (A.h !== 'target') { UI.hl = null; UI.aim = null; }
    if (A.h === 'sel') { var s = shown(); if (UI.restA === s.id && s.disc.length > 1) return restDock(s); var ln = standLine(s); if (ln) $('prompt').textContent = ln; markCards(s); var rb = $('lrbtn'); if (rb) { var n = rb.cloneNode(true); rb.replaceWith(n); n.addEventListener('click', function () { UI.restA = s.id; renderDock(); }); } swapSlots(s); }
    else if (A.h === 'end') { setPrompt(hn(f) + ':' + (steps || '') + ' Anything else?', [{ t: 'End turn', cls: 'go', id: 'endbtn', fn: function () { doMove({ t: 'endturn' }); } }]); itemsCol(f); }
    else if (A.h === 'srest2') $('prompt').textContent = 'By chance you lose ' + D.CARD[A.pick].n + (E.validMoves(G).length > 1 ? '. Or pay 1 HP for another.' : '.');
    else if (A.h === 'place') { UI.hl = { a: A.m, t: A.foc }; setPrompt(figName(E.fig(G, A.m)) + ' can stop on any lit tile. You decide.', []); if (UI.foeT && !isDeskUI()) foeCard(); }
    else if (A.h === 'mtie') setPrompt('Both foe groups act at ' + G.order[A.at].init + '. Who goes first?', A.ts.map(function (t) { return { t: foe(t).n, fn: function () { doMove({ t: 'mt', mt: t }); } }; }));
    else if (A.h === 'target') { if (!A.ids.length) $('prompt').textContent = hn(f) + ': nobody in reach.' + steps; aimDock(f); }
    else if (A.h === 'push') $('prompt').textContent = (A.dir > 0 ? 'Push ' : 'Pull ') + figName(E.fig(G, A.t)) + ' ' + A.n + ': choose the tile.';
    else if (A.h === 'first') { $('prompt').textContent = hn(f) + ': one top, one bottom, your order.'; markCards(f); }
    else if (A.h === 'second') { var hf = G.act.firstHalf === 'top' ? 'bottom' : 'top'; $('prompt').textContent = hn(f) + ': now a ' + hf + '.' + steps; markCards(f); }
    else if (A.h === 'block' && !UI.b2) { var i0 = q('#tray>.info'), h = f.hand.length, d = f.disc.length, a = rounds(h, d); $('prompt').textContent = hn(f) + ' is hit for ' + A.n + '. Take it, or lose a card?'; var tb = q('#pbtns .btn'); if (tb) tb.textContent = 'Take it: ' + (A.n >= f.hp ? 'knocked out' : 'HP ' + f.hp + ' to ' + (f.hp - A.n)); if (i0) i0.textContent = 'Or lose a card: no damage, ' + rounds(Math.max(0, h - 1), d) + ' rounds of cards left, not ' + a + '.'; }
    // on every step of my turn: an idea, take back, and my items, always in the same corner
    var pb = $('pbtns'), hero = f && f.kind === 'hero' && /^(first|second|move|target|heal|aoe|end|push|consume|summon|recover)$/.test(A.h), ph = PH() || A.h === 'sel', old = $('hintbtn'), side = q('#tray>.side'), add = [];
    if (hero && old) old.remove(); if (hero && A.h !== 'end') add.push(btn('Hint', '', function () { WDGuide.hint(); }, 'hintbtn'));
    if (UI.undo.length && (hero || A.h === 'sel')) add.push(btn('Undo', '', undo, 'undobtn'));
    if (ph) { if (side && hero) add.push(side); add.forEach(function (x) { row.appendChild(x); }); row.hidden = !add.length; } else add.reverse().forEach(function (x) { pb.insertBefore(x, pb.firstChild); });
  };
  // tapping the 2nd slot lets that card lead (the lower or the higher number: my choice)
  function swapSlots(f) { setTimeout(function () { var s = all('#tray .plan .slot'), p = UI.sel[f.id] || []; if (s.length < 2 || p.length < 2) return; s[1].title = 'Tap: this card leads'; s[1].addEventListener('click', function (e) { e.stopPropagation(); UI.sel[f.id] = [p[1], p[0]]; sfx('tick'); renderDock(); renderOrder(); }); }, 0); }
  var _rd = renderDock; renderDock = function () { _rd(); if (G && G.phase === 'select' && !UI.busy) renderOrder(); };

  // ---------- the board ----------
  var _cg = computeGlow; computeGlow = function () {
    _cg(); if (!mine()) return; var A = G.ask;
    if (A.h === 'place') A.hexes.forEach(function (k) { UI.glow[k] = 'mv'; });
    if (G.act && G.act.more && !UI.pick) E.validMoves(G).forEach(function (m) { if (m.t === 'more' && !UI.glow[m.k]) UI.glow[m.k] = 'mv'; });
  };
  var _bt = onBoardTap; onBoardTap = function (k) {
    if (mine()) {
      var A = G.ask, t = E.figAt(G, k);
      if (A.h === 'place' && A.hexes.indexOf(k) >= 0) return doMove({ t: 'hex', k: k });
      if (A.h === 'target' && t && A.ids.indexOf(t.id) >= 0) { if (UI.aim === t.id) return turnCard(); UI.aim = t.id; sfx('tick'); renderDock(); draw(); return; }
      if (!t && G.act && G.act.more && E.validMoves(G).some(function (m) { return m.t === 'more' && m.k === k; })) return doMove({ t: 'more', k: k });
    }
    _bt(k);
  };

  // ---------- my turn is announced with my face; the card I turned shows its number ----------
  var bn = document.createElement('div'); bn.id = 'turnb'; bn.hidden = true; bn.setAttribute('aria-hidden', 'true'); $('board').appendChild(bn);
  var _pe = playEv; playEv = async function (e) {
    if (e.e === 'turn' && !instant() && !UI.replay) {
      var f = E.fig(G, e.id); if (f && f.kind === 'hero') { bn.style.setProperty('--hc', D.HERO[f.cls].col); bn.innerHTML = '<img alt="" src="' + P_OF(f.cls) + '"><b>' + esc(hn(f)) + '</b><span>Your turn</span>'; bn.hidden = false; bn.classList.remove('go'); void bn.offsetWidth; bn.classList.add('go'); setTimeout(function () { bn.hidden = true; }, 1250); }
    }
    if (e.e === 'atk' && $('flipc')) { UI.cap = nm(e.a) + ' turns a card'; var c = $('flipc'), m = modHTML(e.mod[e.mod.length - 1]); q('.mface', c).textContent = m.t; q('.mface', c).className = 'mface ' + m.cls; void c.offsetWidth; c.classList.add('turned'); await sleep(speed(650)); }
    return _pe(e);
  };
})();
