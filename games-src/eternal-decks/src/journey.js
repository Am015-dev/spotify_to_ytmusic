// Nine Sleepers: title screen, five guided lessons (shell GXST) and the Journey (shell GXC, campaign.json).
// The lesson pointer (bubble + ring) sits next to the exact card or space to tap; taps elsewhere on the table are held back,
// and the lesson card's close button needs a second tap, so a lesson cannot be skipped by accident.
(function () {
  var U = window.EDUI, D = document; if (!U || !window.ED) return;
  var Q = new URLSearchParams(location.search), SCN = !!Q.get('scn');
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var EDJ = window.EDJ = { mode: null };
  var uid = 0, N = function (n, c, c2) { return { id: 'L' + (uid++), k: 'n', n: n, c: c2 ? [c, c2] : [c] }; };
  var $ = function (s) { return D.querySelector(s); };

  // ------------------------------------------------------------ lessons
  function table(o) {   // a tiny real position: 2 players, your turn, teammates wait
    var G = ED.newGame({ seed: 7, players: 2 }); G.cur = 0;
    G.seats[0].hand = o.hand; G.seats[0].deck = o.deck || [N(8, 'purple'), N(3, 'purple')];
    (o.rows || []).forEach(function (cs, r) { G.rows[r].cards = cs.map(function (c) { return { card: c, flip: false, by: 1 }; }); });
    if (o.f) o.f(G);
    U.anim = true; U.noAI = true; U.set(G); U.render(); return G;
  }
  var G = function () { return U.G; }, sel = function () { return U.sel || []; }, pend = function () { return U.pend; };
  var hand = function (id) { return '[data-hand="' + id + '"]'; };
  var L1, L2, L3, L4, L5;
  var LESSONS = [
    { id: 'play', title: 'Play a card', rule: 'The Up row climbs: each card higher than the last. After your one card you draw back to 3.',
      goal: 'Put a card on the Up row (the arrow pointing up).',
      setup: function () { var a = N(2, 'blue'), b = N(7, 'green'), c = N(5, 'yellow'); L1 = { b: b }; table({ hand: [a, b, c], rows: [[N(4, 'yellow')], [], []], deck: [N(8, 'red'), N(3, 'purple')] }); },
      step: function () {
        if (!sel().length) return { t: hand(L1.b.id), say: 'Your hand. The Up row needs a card higher than 4. Tap the 7.' };
        if (sel()[0] !== L1.b.id) return { t: hand(L1.b.id), say: 'That one cannot climb past 4 here. Tap the 7.' };
        return { t: '[data-row="0"].tgt', say: 'It glows where it fits. 7 is higher than 4: tap the space.' };
      },
      allow: '[data-hand],[data-row="0"]',
      success: function () { return G().rows[0].cards.length === 2; },
      hints: ['Higher than 4, and not yellow like the 4.', { say: 'Tap the 7, then the glowing space.', target: function () { return $(hand(L1.b.id)); } }],
      debrief: 'One card per turn, then you draw from your own deck back to 3. Look: a new card came into your hand.' },
    { id: 'neigh', title: 'Neighbours differ', rule: 'Side by side, two cards never share a colour or a number. The Down row goes down.',
      goal: 'Put a card next to the blue 7 on the Down row (the arrow pointing down).',
      setup: function () { var a = N(5, 'blue'), b = N(7, 'red'), c = N(4, 'green'); L2 = { ok: c }; table({ hand: [a, b, c], rows: [[], [N(7, 'blue')], []] }); },
      step: function () {
        if (!sel().length) return { t: '[data-fc="1:0"]', say: 'The Down row goes down. Which card can sit next to this blue 7? Pick one from your hand.' };
        if (sel()[0] !== L2.ok.id) return { t: '[data-row="1"]', say: 'Try it on the Down row: the table will say why it does or does not fit.' };
        return { t: '[data-row="1"].tgt', say: 'Green 4: lower than 7, different colour, different number. Tap the space.' };
      },
      allow: '[data-hand],[data-row="1"]',
      success: function () { return G().rows[1].cards.length === 2; },
      hints: ['Lower than 7. Not blue. Not a 7.', { say: 'The green 4 is the only one that fits.', target: function () { return $(hand(L2.ok.id)); } }],
      debrief: 'Blue 5 shares the colour, red 7 shares the number. Only the green 4 was lower and different.' },
    { id: 'wake', title: 'Wake a Sleeper', rule: 'Filling the last open space of a row wakes one Sleeper of that row. Its 8 cards go under your deck; its curse starts.',
      goal: 'Fill the last space of the Any row (the triangle) and wake a Sleeper.',
      setup: function () { var a = N(8, 'green'), b = N(5, 'yellow'), c = N(6, 'red'); L3 = { a: a }; table({ hand: [a, b, c], rows: [[], [], [N(3, 'yellow'), N(2, 'red'), N(5, 'blue')]] }); },
      step: function () {
        if (pend() && pend().k === 'wake') return { t: '.eternal.tgt', say: 'Choose who wakes. Its curse will block some cards. Your hand is red and yellow: Deepcoil only blocks green.' };
        if (!sel().length) return { t: '[data-row="2"]', say: 'One space left before the Sleepers. Pick a card that fits next to the blue 5.' };
        if (!$('[data-row="2"].tgt')) return { t: '[data-row="2"]', say: 'Not that one: it shares the number 5 with its neighbour. Pick another card.' };
        return { t: '[data-row="2"].tgt', say: 'The Any row takes any order. Tap the last space.' };
      },
      allow: '[data-hand],[data-row="2"],.eternal',
      success: function () { return G().woke.length === 1; },
      hints: ['The 5 yellow shares the number 5. The 8 or the 6 fit.', { say: 'Tap a card, then the last space of the Any row.', target: function () { return $('[data-row="2"]'); } }],
      debrief: 'You woke a Sleeper: its 8 cards went under your deck, so you will draw them later. Its curse is now on, until a Gem covers it.' },
    { id: 'gem', title: 'Cover a curse', rule: 'Cards that fit a recipe become a Gem. The Gem covers a curse, and a Gem on Sleeper 1-3 lights a Star.',
      goal: 'Make the "1 or 9" Gem and give it to Ashwing.',
      setup: function () { var a = N(9, 'red'), b = N(1, 'blue'), c = N(3, 'green'); L4 = { a: a }; table({ hand: [a, N(6, 'blue'), c], f: function (g) { g.woke = [{ id: 'ash', gem: null, by: 0 }]; g.rows[0].et = ['salt', 'crown']; g.rows[0].lap = 1; g.decks.ash = []; } }); },
      step: function () {
        if (pend() && pend().k === 'gemTo') return { t: '[data-woke="0"]', say: 'Give the Gem to Ashwing. Its curse (no 1s) stops, and a Star lights.' };
        if (!sel().length || sel()[0] !== L4.a.id) return { t: hand(L4.a.id), say: 'Ashwing is awake and cursed: no 1s on the Field. A Gem stops that. Tap the 9.' };
        return { t: '[data-rec="n19"]', say: 'Recipes glow when your cards fit them. Tap "1 or 9".' };
      },
      allow: '[data-hand],[data-rec],[data-woke]',
      success: function () { return !!(G().woke[0] && G().woke[0].gem) && ED.nStars(G()) >= 1; },
      hints: ['Recipes are the paper slips with a blue gem. Your 9 fits one of them.', { say: 'Tap the 9, then "1 or 9", then Ashwing.', target: function () { return $(hand(L4.a.id)); } }],
      debrief: 'The 9 went to the River, the Gem covers Ashwing and the first Star is lit. Each recipe works once.' },
    { id: 'win', title: 'Light the fourth Star', rule: 'Four Stars win together. A Gem on Sleeper 4-6 is one of the six ways to light a Star.',
      goal: 'Three Stars shine. Make the Pair Gem for Pale Lantern to light the fourth.',
      setup: function () { var a = N(6, 'red'), b = N(6, 'blue'); L5 = { a: a, b: b };
        table({ hand: [a, b, N(2, 'green')], f: function (g) {
          g.woke = [{ id: 'ash', gem: 'any2', by: 0 }, { id: 'salt', gem: 'n19', by: 1 }, { id: 'mirror', gem: 'col3', by: 0 }, { id: 'lantern', gem: null, by: 1 }];
          g.used = { any2: 1, n19: 1, col3: 1 }; g.stars = { g13: 1, lap4: 2, crown3: 3 }; g.rows[0].et = ['crown']; g.rows[0].lap = 2; g.rows[1].et = ['bones', 'brew']; g.rows[1].lap = 1; g.rows[2].et = ['maze', 'coil']; g.rows[2].lap = 1;
          ['ash', 'salt', 'mirror', 'lantern'].forEach(function (k) { g.decks[k] = []; }); } }); },
      step: function () {
        if (pend() && pend().k === 'gemTo') return { t: '[data-woke="3"]', say: 'Pale Lantern is the 4th Sleeper awake. Its Gem lights the 4th Star.' };
        if (!sel().length) return { t: hand(L5.a.id), say: 'A Gem can take several cards. Tap the red 6.' };
        if (sel().length === 1) return { t: hand(sel()[0] === L5.a.id ? L5.b.id : L5.a.id), say: 'Now the other 6: two of the same number make a Pair.' };
        return { t: '[data-rec="pair"]', say: 'Tap "Pair".' };
      },
      allow: '[data-hand],[data-rec],[data-woke]',
      success: function () { return G().over === 'win'; },
      hints: ['Two cards with the same number.', { say: 'Tap both 6s, then Pair, then Pale Lantern.', target: function () { return $(hand(L5.a.id)); } }],
      debrief: 'Four Stars: you win together. A real game is the same moves, with three teammates and a River that runs out.' }
  ];
  function lesson() { var s = window.GXST && GXST.active && GXST.active(); if (!s || EDJ.mode !== 'lesson') return null; for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === s.id) return LESSONS[i]; return null; }
  function playing() { var st = window.GXST && GXST.state(); return !!(lesson() && st && st.phase === 'play'); }

  // pointer: bubble with an arrow next to the target + a ring on the target
  var tip, ringEl, lastSay = '', nudge = 0;
  function tipEl() { if (!tip) { tip = D.createElement('div'); tip.className = 'edt-tip'; tip.setAttribute('role', 'status'); tip.innerHTML = '<p></p><i></i>'; D.body.appendChild(tip); } return tip; }
  function place(el, say) {
    var t = tipEl(); t.querySelector('p').textContent = say; t.style.display = 'block';
    var r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, tw = t.offsetWidth, th = t.offsetHeight, g = 14, x, y, side;
    var room = { top: r.top, bottom: H - r.bottom, left: r.left, right: W - r.right };
    if (room.top >= th + g + 8) side = 'top'; else if (room.bottom >= th + g + 8) side = 'bottom'; else side = room.right > room.left ? 'right' : 'left';
    if (side === 'top' || side === 'bottom') { x = r.left + r.width / 2 - tw / 2; y = side === 'top' ? r.top - th - g : r.bottom + g; }
    else { y = r.top + r.height / 2 - th / 2; x = side === 'right' ? r.right + g : r.left - tw - g; }
    x = Math.max(8, Math.min(W - tw - 8, x)); y = Math.max(8, Math.min(H - th - 8, y));
    t.style.left = x + 'px'; t.style.top = y + 'px'; t.dataset.side = side;
    var a = t.querySelector('i');   // arrow tip touches the target's edge
    if (side === 'top' || side === 'bottom') { a.style.left = Math.max(14, Math.min(tw - 14, r.left + r.width / 2 - x)) + 'px'; a.style.top = ''; }
    else { a.style.top = Math.max(14, Math.min(th - 14, r.top + r.height / 2 - y)) + 'px'; a.style.left = ''; }
  }
  function tick() {
    var on = playing(); D.body.classList.toggle('edt', !!lesson());
    if (ringEl && (!on || !ringEl.isConnected)) { ringEl.classList.remove('edt-ring'); ringEl = null; }
    if (on && U.busy) { if (ringEl) ringEl.classList.remove('edt-ring'); ringEl = null; on = false; }   // the last tap is still playing out
    if (D.querySelector('.win-bg')) on = false;   // an open sheet is read in peace
    if (!on) { if (tip) tip.style.display = 'none'; return; }
    if (Date.now() - (EDJ.armed || 0) < 3000) { var xb = [].filter.call(D.querySelectorAll('.gxst-ib'), function (b) { return b.textContent === '×'; })[0]; if (xb) { place(xb, 'Leave this lesson? Tap × again.'); return; } }
    var st = lesson().step(), el = st && st.t && $(st.t);
    if (!el) { if (tip) tip.style.display = 'none'; return; }
    if (ringEl !== el) { if (ringEl) ringEl.classList.remove('edt-ring'); ringEl = el; el.classList.add('edt-ring'); }
    lastSay = st.say; place(el, st.say);
    tip.classList.toggle('nudge', Date.now() - nudge < 600);
  }
  setInterval(tick, 150);
  // taps outside the lesson's target are held back (they would only lead the player away)
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var x = t.closest('.gxst-ib');
    if (x && x.textContent === '×' && playing()) {   // leave only on a second tap
      if (Date.now() - (EDJ.armed || 0) > 3000) { EDJ.armed = Date.now(); e.stopPropagation(); e.preventDefault(); place(x, 'Leave this lesson? Tap × again.'); tipEl().classList.add('nudge'); return; }
      return;
    }
    if (!playing() || !t.closest('#tb')) return;
    var L = lesson(); if (t.closest(L.allow) || t.closest('#b-rules,.eternal,.seat,.rec,.plaque,.favor,[data-what],[data-use],[data-crown],[data-pile]')) return;   // info is open at any time
    e.stopPropagation(); e.preventDefault(); nudge = Date.now();
  }, true);
  var stash = null;
  function startLessons(i) {
    if (!window.GXST) return;
    if (EDJ.mode !== 'lesson') stash = ls.get('ed2-game');
    hideTitle(); EDJ.mode = 'lesson'; GXST.start(i || 0);
  }
  function endLessons() {
    if (EDJ.mode !== 'lesson') return; EDJ.mode = null; EDJ.armed = 0; U.noAI = false;
    if (stash) ls.set('ed2-game', stash); var old = null; try { old = JSON.parse(stash); } catch (e) { }
    U.set(old && old.v === 2 && !old.over && old.seats ? old : ED.newGame({ seed: (Date.now() % 100000) + 1, players: U.players, level: U.level, gentle: U.gentle }));
    showTitle();
  }
  if (window.GXST) {
    GXST.init({ game: 'eternal-decks', scenarios: LESSONS, noBtn: true, goalAlways: true, dock: innerWidth < 600 ? 'top' : undefined, dockMax: 600,
      settled: function () { return !U.busy; }, keepClear: ['.edt-ring', '.edt-tip', '.tgt', '#b-menu', '#b-rules', '#b-bulb'] });
    addEventListener('gxst', function (e) {
      var d = e.detail || {};
      if (d.type === 'win' && d.id === 'win') ls.set('ed2-learned', '1');
      if (d.type === 'close') endLessons();
    });
  }

  // ------------------------------------------------------------ journey
  var CA = window.CAMPAIGN;
  function chapterSeed() { return (Date.now() % 100000) + 1; }
  if (window.GXC && CA) GXC.init({
    game: 'eternal-decks', data: CA,
    startChapter: function (def) {
      var s = def.setup || {}; EDJ.mode = 'journey'; U.nosave = true; U.noAI = false; hideTitle();
      var g = ED.newGame({ seed: chapterSeed(), players: s.players || 2, prisms: s.prisms, favors: s.favors, level: s.level, gentle: s.gentle });
      U.set(g); if (g.cur !== 0) U.runAI();
    },
    isWon: function (g) { return g.over === 'win'; },
    metrics: function (g) { return { won: g.over === 'win', stars: ED.nStars(g), turns: g.turn + 1, prisms: g.bonus.length }; },
    onExit: function () { EDJ.mode = null; U.nosave = false; showTitle(); },
    scores: function (g) { return [ED.nStars(g)]; }, seats: function (g) { return g.seats.map(function (s, i) { return { name: i ? 'Teammate ' + i : 'You', me: !i }; }); }
  });
  // the kit's map score button opens a Rewards sheet that throws in shell/gx-campaign.js (rewards(): 'o' undefined); show the list here instead
  D.addEventListener('click', function (e) {
    var sc = e.target.closest && e.target.closest('.gxc-score'); if (!sc || !window.GXC) return;
    e.stopPropagation(); e.preventDefault();
    var u = GXC.unlocked(), w = D.createElement('div'); w.className = 'win-bg edj-rw';
    w.innerHTML = '<div class="win small" role="dialog"><h3>Rewards</h3>' + (u.length ? '<ul>' + u.map(function (x) { return '<li>' + x.text + '</li>'; }).join('') + '</ul><p>Tables and card backs are chosen on the title screen.</p>' : '<p>Win chapters to unlock titles, table felts and card backs.</p>') + '<button type="button" class="edj-b sec small" data-x>Close</button></div>';
    w.style.zIndex = 80; D.body.appendChild(w); w.addEventListener('click', function (ev) { if (ev.target === w || ev.target.closest('[data-x]')) w.remove(); });
  }, true);
  EDJ.onEnd = function (g) {   // ui.js endWin: lessons judge themselves; journey games report to the campaign kit
    if (EDJ.mode === 'lesson') return true;
    if (EDJ.mode === 'journey' && window.GXC && GXC.active()) { var r = GXC.finish(g); EDJ.mode = null; U.nosave = false; if (r && r.then) r.then(function () { }); return true; }
    return false;
  };

  // ------------------------------------------------------------ title screen and rewards
  var REWARD = { table: { felt: 'Felt', moss: 'Moss', ember: 'Ember', dusk: 'Dusk' }, cardback: { plain: 'Plain', tide: 'Tide', night: 'Night', gold: 'Gold' } };
  function owned(type) { var out = [type === 'table' ? 'felt' : 'plain']; if (window.GXC && CA) GXC.unlocked().forEach(function (u) { if (u.type === type && out.indexOf(u.id) < 0) out.push(u.id); }); return out; }
  function skin() { D.body.dataset.felt = ls.get('ed2-felt') || 'felt'; D.body.dataset.back = ls.get('ed2-back') || 'plain'; }
  var TT;
  function seg(name, opts, cur) { return '<span class="edj-seg" role="group" aria-label="' + name + '">' + opts.map(function (o) { return '<button type="button" data-' + name + '="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur)) + '">' + o[1] + '</button>'; }).join('') + '</span>'; }
  function showTitle() {
    if (SCN) return; skin(); U.noAI = true;
    if (!TT) { TT = D.createElement('div'); TT.className = 'edj'; D.body.appendChild(TT); TT.addEventListener('click', onTitle); }
    var learned = ls.get('ed2-learned') === '1', g = U.G, cont = g && !g.over && g.turn > 0 && !EDJ.mode;
    var np = U.players || 4, tables = owned('table'), backs = owned('cardback');
    var learn = '<button type="button" class="edj-b ' + (learned ? 'sec' : 'pri') + '" data-go="learn">' + (learned ? 'Lessons' : 'Learn to play') + '<small>5 short guided lessons</small></button>';
    var jour = '<button type="button" class="edj-b ' + (learned ? 'pri' : 'sec') + '" data-go="journey">Journey<small>9 nights, each harder, with rewards</small></button>';
    TT.innerHTML = '<div class="edj-in"><div class="edj-hero"><div class="edj-fan" aria-hidden="true">' + [N(4, 'blue'), N(7, 'red'), N(9, 'yellow')].map(function (c) { return U.cardHTML(c, 0, 0, 84, 116, { cls: 'fan' }).replace('data-cid', 'data-z'); }).join('') + '</div>' +
      '<h1>Nine Sleepers</h1><p class="edj-tag">Wake them together. A cooperative card game.</p></div><div class="edj-go">' +
      (learned ? jour + learn : learn + jour) +
      '<div class="edj-row"><span>Quick game</span>' + seg('np', [[2, '2'], [3, '3'], [4, '4']], np) + '</div><div class="edj-row">' + seg('lv', [['beginner', 'Beginner'], ['standard', 'Standard'], ['expert', 'Expert']], U.level) + '</div><div class="edj-row">' + seg('gentle', [['0', 'Real rows'], ['1', 'Gentle: 1 shorter']], U.gentle ? 1 : 0) + '<button type="button" class="edj-b sec small" data-go="quick">Play</button></div>' +
      (cont ? '<div class="edj-row"><button type="button" class="edj-b sec small wide" data-go="continue">Continue the game in progress</button></div>' : '') +
      (tables.length > 1 ? '<div class="edj-row"><span>Table</span>' + seg('felt', tables.map(function (k) { return [k, REWARD.table[k] || k]; }), D.body.dataset.felt) + '</div>' : '') +
      (backs.length > 1 ? '<div class="edj-row"><span>Card back</span>' + seg('back', backs.map(function (k) { return [k, REWARD.cardback[k] || k]; }), D.body.dataset.back) + '</div>' : '') +
      '</div></div>';
    TT.style.display = 'grid'; EDJ.title = true; D.body.classList.add('edj-on');
  }
  function hideTitle() { if (TT) TT.style.display = 'none'; EDJ.title = false; U.noAI = false; D.body.classList.remove('edj-on'); }
  function onTitle(e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.np) { U.players = +d.np; ls.set('ed2-np', U.players); return showTitle(); }
    if (d.lv) { U.level = d.lv; ls.set('ed2-level', d.lv); return showTitle(); }
    if (d.gentle) { U.gentle = d.gentle === '1'; ls.set('ed2-gentle', d.gentle); return showTitle(); }
    if (d.felt) { ls.set('ed2-felt', d.felt); return showTitle(); }
    if (d.back) { ls.set('ed2-back', d.back); return showTitle(); }
    if (d.go === 'learn') return startLessons(0);
    if (d.go === 'journey') { hideTitle(); U.noAI = true; return GXC.open(); }
    if (d.go === 'quick') { hideTitle(); U.newGame(U.players); if (U.G.cur !== 0) U.runAI(); return; }
    if (d.go === 'continue') { hideTitle(); if (U.G.cur !== 0) U.runAI(); }
  }
  EDJ.home = function () { if (window.GXST && GXST.state().open) GXST.close(); if (window.GXC && GXC.active()) { EDJ.mode = null; U.nosave = false; } showTitle(); };
  EDJ.lessons = startLessons; EDJ.LESSONS = LESSONS;
  skin();
  if (!SCN) { U.noAI = true; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', showTitle); else setTimeout(showTitle, 0); }
})();
