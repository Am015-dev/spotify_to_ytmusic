// Nine Sleepers scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE moment of Stage A directly. Each differs visibly from the plain board (MISTAKES #28).
(function () {
  if (!window.GXS) return;
  var ready = function () { return !!window.EDREADY && window.EDUI && EDUI.G; };
  var uid = 0, N = function (n, c, c2) { return { id: 'z' + (uid++), k: 'n', n: n, c: c2 ? [c, c2] : [c || 'red'] }; };
  function base(o) {
    o = o || {}; var G = ED.newGame({ seed: o.seed || 11, players: o.players || 4, level: o.level, gentle: o.gentle }); G.cur = 0;
    if (o.hand) G.seats[0].hand = o.hand;
    if (o.rows) o.rows.forEach(function (cs, r) { G.rows[r].cards = cs.map(function (c) { return { card: c, flip: false, by: 1 }; }); });
    if (o.f) o.f(G);
    EDUI.anim = false; EDUI.quiet = true; EDUI.auto = true; EDUI.noAI = !o.ai; EDUI.set(G); return G;
  }
  var G = function () { return EDUI.G; }, idle = function () { return !EDUI.busy; };
  GXS.boardOpen = function () { if (ready()) base(); };

  GXS.add({ id: 'ed-board', name: 'Stage A table', ask: 'Can you see where a card can go?', when: ready,
    setup: function () { base({ hand: [N(2, 'red'), N(5, 'red'), N(4, 'red')] }); },
    checks: [{ kind: 'visible', sel: '.plaque.up', name: 'Up row' }, { kind: 'visible', sel: '.plaque.river', name: 'River' }, { kind: 'visible', sel: '.starboard', name: 'Star board' },
      { kind: 'visible', sel: '.eternal.sleep', name: 'a Sleeper asleep' }, { kind: 'text', sel: '.line', re: /tap a card/i, name: 'one line' },
      { kind: 'tap', sel: '[data-hand]', name: 'lift a card', state: function () { return document.querySelectorAll('.tgt').length; }, expect: function (a, b) { return b > a || 'no glow'; } }] });

  GXS.add({ id: 'ed-hint', name: 'Hint', ask: 'Does the bulb point at one card and say why?', when: ready,
    setup: function () { base({ hand: [N(2, 'red'), N(5, 'red'), N(4, 'red')] }); },
    checks: [{ kind: 'play', name: 'line and ring', snap: function () { return document.querySelectorAll('.card.hand.hl').length + ' ' + document.querySelector('.line').textContent; }, steps: [{ sel: '#b-bulb' }], idle: idle, verify: function (a, b) { return /^[12] .*(fits|River)/.test(b) || b; } }] });

  // Info at any time: every piece opens its sheet, and closing it leaves the game exactly as it was
  var PIECES = ['.eternal.sleep', '.eternal.woke', '[data-rec="pair"]', '[data-plaque="0"]', '.plaque.river', '[data-what="bonus"]', '[data-use]', '.favor', '[data-crown]', '.starboard', '[data-src="g13"]', '.seat', '.pile.mine'];
  function pieces(keep) {
    var bad = [];
    PIECES.forEach(function (q) {
      var e = document.querySelector(q), was = JSON.stringify([G(), EDUI.sel, EDUI.pend, EDUI.cap, EDUI.rest]); if (!e) return bad.push(q + ' not on the table');
      e.dispatchEvent(new MouseEvent('click', { bubbles: true })); var w = document.querySelector('.win.sheet'); if (!w) return bad.push(q + ' no sheet'); if (!/Now:|Win any/.test(w.textContent)) bad.push(q + ' does not say what it means now');
      w.querySelector('.x').click(); if (document.querySelector('.win-bg')) bad.push(q + ' does not close'); if (JSON.stringify([G(), EDUI.sel, EDUI.pend, EDUI.cap, EDUI.rest]) !== was) bad.push(q + ' changed the state');
    });
    return !bad.length || bad.join('; ');
  }
  var awake = function (g) { g.woke = [{ id: 'mirror', gem: null, by: 1 }]; g.rows[2].et = ['maze', 'coil']; g.rows[2].lap = 1; g.decks.mirror = []; };
  GXS.add({ id: 'ed-info', name: 'Info on my turn', ask: 'Tap any piece: does a sheet explain it?', when: ready,
    setup: function () { base({ hand: [N(2, 'red'), N(5, 'blue'), N(4, 'red')], f: awake }); }, checks: [{ kind: 'fn', name: 'every piece, nothing picked', fn: pieces },
      { kind: 'fn', name: 'eight cards on a Sleeper’s sheet', fn: function () { EDUI.sheet.sleeper('coil'); var n = document.querySelectorAll('.win.sheet .hrow .card').length, t = document.querySelector('.win.sheet').textContent; EDUI.closeWin(); return (n === 8 && /green/.test(t) && /River/.test(t)) || n + ' cards'; } }] });
  GXS.add({ id: 'ed-info-picked', name: 'Info with a card picked', ask: 'Is the card still picked after reading a sheet?', when: ready,
    setup: function () { base({ hand: [N(2, 'red'), N(5, 'blue'), N(4, 'red')], f: awake }); EDUI.sel = [G().seats[0].hand[1].id]; EDUI.render(); }, checks: [{ kind: 'fn', name: 'every piece, a card picked', fn: pieces }, { kind: 'visible', sel: '.card.hand.on', name: 'still picked' }] });
  GXS.add({ id: 'ed-info-mate', name: 'Info while a teammate’s move rests', ask: 'Can you read a piece, then go on?', when: ready,
    setup: function () { base({ ai: 1, f: function (g) { awake(g); g.cur = 1; } }); EDUI.auto = false; EDUI.runAI(); return new Promise(function (r) { var n = 0, iv = setInterval(function () { if (EDUI.rest || n++ > 80) { clearInterval(iv); setTimeout(r, 300); } }, 100); }); },
    checks: [{ kind: 'fn', name: 'rests', fn: function () { return EDUI.rest || 'did not rest'; } }, { kind: 'fn', name: 'every piece, during a rest', fn: pieces }, { kind: 'visible', sel: '.line .go', name: 'Go on' },
      { kind: 'play', name: 'one tap goes on', snap: function () { return G().turn; }, steps: [{ sel: '.line .go' }], idle: function () { return EDUI.rest || !EDUI.busy; }, verify: function (a, b) { return b === a + 1 || a + ' -> ' + b; } }] });

  GXS.add({ id: 'ed-place', name: 'Play a card to the Any row', ask: 'Tap a card, then the glowing Any-row space.', when: ready,
    setup: function () { base({ hand: [N(3, 'blue')], rows: [[], [], [N(4, 'red')]] }); },
    checks: [{ kind: 'play', name: 'card lands in the row', snap: function () { return G().rows[2].cards.length; },
      steps: [{ sel: '[data-hand]' }, { sel: '[data-row="2"].tgt' }], idle: idle, verify: function (a, b) { return b === a + 1 || 'row ' + a + ' -> ' + b; } }] });

  GXS.add({ id: 'ed-refuse', name: 'Illegal card refused', ask: 'Does the table say why a card cannot go there?', when: ready,
    setup: function () { base({ hand: [N(3, 'red')], rows: [[N(5, 'blue')], [], []] }); },
    checks: [{ kind: 'play', name: 'row unchanged, reason shown', snap: function () { return { n: G().rows[0].cards.length, warn: !!document.querySelector('.line.warn'), bad: document.querySelectorAll('.bad').length }; },
      steps: [{ sel: '[data-hand]' }, { sel: '[data-row="0"]' }], idle: idle, verify: function (a, b) { return (b.n === a.n && b.warn && b.bad > 0) || JSON.stringify([a, b]); } }] });

  GXS.add({ id: 'ed-wake', name: 'Wake a Sleeper', ask: 'Fill the row, then pick who wakes.', when: ready,
    setup: function () { base({ hand: [N(6, 'green'), N(1, 'yellow')], rows: [[], [], [N(3, 'green'), N(2, 'red'), N(4, 'blue')]] }); },
    checks: [{ kind: 'play', name: 'Sleeper wakes, 8 cards come', snap: function () { return { w: G().woke.length, d: G().seats[0].deck.length + G().seats[0].hand.length }; },
      steps: [{ sel: '[data-hand]' }, { sel: '[data-row="2"].tgt' }, { sel: '.eternal.sleep.tgt' }, { sel: '[data-do]' }], idle: idle,
      verify: function (a, b) { return (b.w === 1 && b.d >= a.d + 7) || JSON.stringify([a, b]); } }] });

  GXS.add({ id: 'ed-gem', name: 'Make a Gem', ask: 'Pick the pair, tap Pair, then the Sleeper.', when: ready,
    setup: function () { base({ hand: [N(7, 'blue'), N(7, 'yellow'), N(2, 'green')], f: function (g) { g.woke = [{ id: 'mirror', gem: null, by: 1 }, { id: 'coil', gem: null, by: 2 }]; g.rows[2].et = ['maze']; } }); },
    checks: [{ kind: 'visible', sel: '.eternal.woke.cursed', name: 'cursed Sleeper' },
      { kind: 'play', name: 'Gem covers a curse', snap: function () { return G().woke.filter(function (w) { return w.gem; }).length; },
      steps: [{ sel: '[data-hand]' }, { sel: function () { return document.querySelectorAll('[data-hand]')[1]; } }, { sel: '[data-rec="pair"].tgt' }, { sel: '.eternal.woke.tgt' }, { sel: '[data-do]' }], idle: idle,
      verify: function (a, b) { return b === a + 1 || 'gems ' + a + ' -> ' + b; } }] });

  GXS.add({ id: 'ed-river', name: 'Fifth River card', ask: 'Drop a card: does a Prism come?', when: ready,
    setup: function () { base({ hand: [N(9, 'purple'), N(3, 'red')], f: function (g) { g.river = [N(1, 'red'), N(2, 'blue'), N(3, 'green'), N(4, 'yellow')]; } }); },
    checks: [{ kind: 'play', name: 'River bonus', snap: function () { return G().bonus.length; },
      steps: [{ sel: '[data-hand]' }, { sel: '.slot.rs.tgt' }], idle: idle, verify: function (a, b) { return b === a - 1 || 'bonus ' + a + ' -> ' + b; } }] });

  GXS.add({ id: 'ed-standard', name: 'Standard: a changing bottom row', ask: 'Can you read the rule of the bottom row?', when: ready,
    setup: function () { base({ level: 'standard', hand: [N(4, 'green'), N(6, 'blue'), N(5, 'yellow')], rows: [[], [], [N(3, 'red')]], f: function (g) { g.rows[2].stack = ['apart', 'ring', 'edges', 'odd']; g.rows[2].rule = 'apart'; } }); },
    checks: [{ kind: 'text', sel: '[data-plaque="2"]', re: /Apart/, name: 'rule name on the row' }, { kind: 'play', name: 'a 4 next to a 3 is refused with the reason', snap: function () { return { n: G().rows[2].cards.length, w: (document.querySelector('.line.warn') || {}).textContent || '' }; },
      steps: [{ sel: '[data-hand]' }, { sel: '[data-row="2"]' }], idle: idle, verify: function (a, b) { return (b.n === 1 && /Apart/.test(b.w)) || JSON.stringify(b); } }] });

  GXS.add({ id: 'ed-top-done', name: 'Top row filled a fourth time', ask: 'Where does the Any card go?', when: ready,
    setup: function () { base({ hand: [N(9, 'red')], rows: [[N(1, 'red'), N(2, 'blue'), N(3, 'red'), N(4, 'blue'), N(5, 'red'), N(6, 'blue')], [N(8, 'green')], []], f: function (g) { g.rows[0].et = []; g.rows[0].lap = 3; } }); },
    checks: [{ kind: 'play', name: 'row stays, Any card lands on the middle row', snap: function () { return G().rows[1].cards.length; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-row="0"].tgt' }, { sel: '[data-plaque="1"].tgt' }], idle: idle,
      verify: function (a, b) { return (b === 2 && G().rows[0].closed && document.querySelectorAll('[data-fc^="0:"]').length === 7) || 'cards ' + b; } }] });

  GXS.add({ id: 'ed-dust', name: 'Dustwrap draws from decks', ask: 'Tap the power card, Used, then three decks.', when: ready,
    setup: function () { base({ hand: [{ id: 'dust-ab', k: 'ab', ab: 'dust', of: 'dust' }, N(2, 'red')] }); },
    checks: [{ kind: 'play', name: 'three cards come', snap: function () { return G().seats[0].hand.length; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-use].tgt' }, { sel: '[data-seat="1"].tgt' }, { sel: '[data-seat="1"].tgt' }, { sel: '[data-seat="2"].tgt' }], idle: idle,
      verify: function (a, b) { return b === 4 || 'hand ' + b; } }] });

  GXS.add({ id: 'ed-give', name: 'Give a card', ask: 'Give your 6 to Wren.', when: ready,
    setup: function () { base({ hand: [N(6, 'red'), N(2, 'red')] }); },
    checks: [{ kind: 'play', name: 'Favor spent, card given', snap: function () { return G().favors; },
      steps: [{ sel: '[data-hand]' }, { sel: '.seat.tgt' }, { sel: '[data-do]' }], idle: idle, verify: function (a, b) { return b === a - 1 || 'favors ' + a + ' -> ' + b; } }] });

  GXS.add({ id: 'ed-ai', name: 'Teammates play', ask: 'Do teammates move one card at a time?', when: ready,
    setup: function () { base({ ai: 1, f: function (g) { g.cur = 1; } }); EDUI.speed = 4; EDUI.runAI(); return new Promise(function (r) { setTimeout(r, 6000); }); },
    checks: [{ kind: 'fn', name: 'back to you', fn: function () { return (G().cur === 0 && G().turn >= 3) || G().over || 'turn ' + G().turn; } }] });

  GXS.add({ id: 'ed-win', name: 'Fourth Star', ask: 'Does the win show?', when: ready,
    setup: function () { base({ hand: [N(1, 'red')], f: function (g) { g.stars = { crown3: 1, g46: 1, lap4: 1 }; g.woke = [{ id: 'mirror', gem: 'x', by: 1 }, { id: 'coil', gem: 'y', by: 1 }]; g.used = { x: 1, y: 1 }; g.woke.push({ id: 'ash', gem: null, by: 2 }); } });
      var c = G().seats[0].hand[0]; EDUI.act({ t: 'gem', rec: 'n19', cards: [c.id], to: 2 }); return new Promise(function (r) { setTimeout(r, 1500); }); },
    checks: [{ kind: 'text', sel: '.win h3', re: /won/i, name: 'win window' }, { kind: 'visible', sel: '[data-again]', name: 'Play again' }] });

  GXS.add({ id: 'ed-lose', name: 'Out of cards', ask: 'Is the loss clear?', when: ready,
    setup: function () { base({ hand: [N(5, 'red')], f: function (g) { g.seats[0].deck = []; g.seats[1].hand = []; g.seats[1].deck = []; } });
      EDUI.act({ t: 'river', card: G().seats[0].hand[0].id }); return new Promise(function (r) { setTimeout(r, 1500); }); },
    checks: [{ kind: 'text', sel: '.win h3', re: /dark/i, name: 'lose window' }] });

  // Lessons (journey.js, shell GXST): the pointer ring sits on the exact target; tapping it through finishes the lesson; off-target taps are held
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var lsOk = function () { return ready() && window.EDJ && window.GXST; };
  GXS.add({ id: 'ed-lesson', name: 'Lesson 1: play a card', ask: 'Follow the bubble: does the lesson end with a card on the Up row?', when: lsOk,
    setup: function () { EDJ.lessons(0); return wait(600); },
    checks: [{ kind: 'fn', name: 'pointer on a hand card, beside it', fn: function () { var r = document.querySelector('.edt-ring'), t = document.querySelector('.edt-tip'); if (!r || !r.dataset.hand) return 'no ring on a hand card'; var a = r.getBoundingClientRect(), b = t.getBoundingClientRect(); return (b.bottom <= a.top + 1 || b.top >= a.bottom - 1 || b.right <= a.left + 1 || b.left >= a.right - 1) || 'bubble covers the card'; } },
      { kind: 'play', name: 'a tap on the River explains it, nothing changes', snap: function () { return G().river.length; }, steps: [{ sel: '.plaque.river' }, { sel: '.win.sheet .x' }], idle: idle, verify: function (a, b) { return (b === a && !document.querySelector('.win-bg')) || 'river changed or sheet open'; } },
      { kind: 'play', name: 'two pointed taps win the lesson', snap: function () { return GXST.state().phase; }, steps: [{ sel: '.edt-ring' }, { sel: '.edt-ring' }], idle: idle, verify: function (a, b) { return (b === 'win' && G().rows[0].cards.length === 2 && G().seats[0].hand.length === 3) || 'phase ' + b; } }] });
  GXS.add({ id: 'ed-lesson-win', name: 'Lesson 5: light the fourth Star', ask: 'Tap both 6s, Pair: do the lessons end in a win?', when: lsOk,
    setup: function () { EDJ.lessons(4); return wait(600); },
    checks: [{ kind: 'play', name: 'pointed taps win the game', snap: function () { return G().over; }, steps: [{ sel: '.edt-ring' }, { sel: '.edt-ring' }, { sel: '.edt-ring' }], idle: idle, verify: function (a, b) { return (b === 'win' && ED.nStars(G()) === 4) || 'over ' + b; } }] });
  GXS.add({ id: 'ed-journey', name: 'Journey chapter 1', ask: 'Does the Journey open a 2-player table with the chapter setup?', when: function () { return ready() && window.GXC && window.EDJ; },
    setup: function () { try { localStorage.removeItem('gns-campaign-eternal-decks'); } catch (e) { } GXC.open(); return wait(500).then(function () { var b = [].filter.call(document.querySelectorAll('.gxc button'), function (x) { return /First Lanterns/.test(x.textContent); })[0]; b && b.click(); return wait(500); })
      .then(function go(n) { n = n || 0; if (EDJ.mode === 'journey' || n > 6) return wait(300); var p = [].filter.call(document.querySelectorAll('.gxc button'), function (x) { return /^(Play|Start|Skip|Next|Begin)/.test(x.textContent.trim()); })[0]; p && p.click(); return wait(500).then(function () { return go(n + 1); }); }); },
    checks: [{ kind: 'fn', name: 'chapter table set up', fn: function () { var g = G(); return (EDJ.mode === 'journey' && !!GXC.active() && g.np === 2 && g.bonus.length === 3 && g.favors === 3 && !g.over) || JSON.stringify({ m: EDJ.mode, np: g.np, b: g.bonus.length }); } },
      { kind: 'fn', name: 'nine chapters, harder setups later', fn: function () { var c = window.CAMPAIGN.chapters; return (c.length === 9 && c[0].setup.gentle && c[6].setup.level === 'standard' && c[8].setup.level === 'expert') || 'curve'; } }] });
})();
