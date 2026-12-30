// Nine Sleepers scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE moment of Stage A directly. Each differs visibly from the plain board (MISTAKES #28).
(function () {
  if (!window.GXS) return;
  if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Grandstander');   // this game's own title face, inlined by build.py; the check still proves that it loads
  var ready = function () { return !!window.EDREADY && window.EDUI && EDUI.G; };
  var uid = 0, N = function (n, c, c2) { return { id: 'z' + (uid++), k: 'n', n: n, c: c2 ? [c, c2] : [c || 'red'] }; };
  function base(o) {
    o = o || {}; var G = ED.newGame({ seed: o.seed || 11, players: o.players || 4, level: o.level, gentle: o.gentle, stage: o.stage, plus: o.plus, mode: o.mode }); G.cur = 0;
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
      { kind: 'fn', name: 'small labels at 4.5:1 or more', fn: function () {
        var rgb = function (s) { return (s.match(/[\d.]+/g) || []).map(Number); }, L = function (c) { return [.2126, .7152, .0722].reduce(function (t, k, i) { var v = c[i] / 255; return t + k * (v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); }, 0); };
        var bad = [].filter.call(document.querySelectorAll('#bd .ptag, #bd .plbl'), function (e) {
          var op = 1, bg, a, c; for (a = e; a; a = a.parentElement) { var cs = getComputedStyle(a); op *= +cs.opacity; c = rgb(cs.backgroundColor); if (!bg && (c.length === 3 || c[3] > .8)) bg = c; }
          if (!bg || !e.textContent.trim()) return false; var fg = rgb(getComputedStyle(e).color), m = [0, 1, 2].map(function (i) { return fg[i] * op + bg[i] * (1 - op); }), x = L(m), y = L(bg);
          return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) < 4.5; }).map(function (e) { return e.textContent; });
        return !bad.length || 'faint: ' + bad.join(', '); } },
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
  GXS.add({ id: 'ed-boxes', name: 'Boxes and cards', ask: 'Is every card of every box listed, with its picture?', when: function () { return ready() && window.EDBX; }, setup: function () { base({ hand: [N(2, 'red'), N(5, 'red'), N(4, 'red')] }); EDBX.open(); return wait(200); },
    checks: [{ kind: 'fn', name: 'every box holds its printed number', fn: function () { return !EDBX.missing().length || EDBX.missing().join('; '); } },
      { kind: 'fn', name: '365 pieces, each with a name, a text and a picture', fn: function () { var n = 0, bad = []; ['base-a', 'base-b', 'base-c', 'base-d', 'base-e', 'base-f', 'base-plus', 'base-modes'].forEach(function (b) { n += EDBX.total(b); document.querySelector('[data-bpbox="' + b + '"]').click(); document.querySelectorAll('#gxBoxes .bpc').forEach(function (c) { if (!c.querySelector('.bpf .edbx *') || /undefined|NaN|\[object/.test(c.textContent) || !c.querySelector('.bpt b').textContent || c.querySelector('.bpt').children.length < 3) bad.push(c.dataset.bpcard); }); }); return n === 365 && !bad.length || n + ' pieces; ' + bad.slice(0, 8).join(); } },
      { kind: 'fn', name: 'chapter D: 59 pieces and a card opens big', fn: function () { document.querySelector('[data-bpbox="base-d"]').click(); if (EDBX.total('base-d') !== 59) return EDBX.total('base-d'); document.querySelector('#gxBoxes .bpc').click(); var big = document.querySelector('#gxBoxes .bpbig'); if (!big || !big.querySelector('.eternal')) return 'no big card'; big.querySelector('[data-bpclose]').click(); return !document.querySelector('#gxBoxes .bpbig') || 'stays open'; } },
      { kind: 'fn', name: 'back to the table', fn: function () { EDBX.close(); return !document.querySelector('#gxBoxes') || 'open'; } }] });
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
      steps: [{ sel: '[data-hand]' }, { sel: '.seat.give' }, { sel: '[data-do]' }], idle: idle, verify: function (a, b) { return b === a - 1 || 'favors ' + a + ' -> ' + b; } }] });

  GXS.add({ id: 'ed-ai', name: 'Teammates play', ask: 'Do teammates move one card at a time?', when: ready,
    setup: function () { base({ ai: 1, f: function (g) { g.cur = 1; } }); EDUI.speed = 4; EDUI.runAI(); return new Promise(function (r) { setTimeout(r, 6000); }); },
    checks: [{ kind: 'fn', name: 'back to you', fn: function () { return (G().cur === 0 && G().turn >= 3) || G().over || 'turn ' + G().turn; } }] });

  GXS.add({ id: 'ed-mate-ends', name: 'A teammate’s move ends the game', ask: 'Is the last move told, and does Go on lead to the result?', when: ready,
    setup: function () { base({ players: 2, ai: 1, f: function (g) { g.cur = 1; g.bonus = []; g.river = [N(1), N(2), N(3), N(4)]; g.seats[1].hand = [N(6)]; g.seats[1].deck = []; g.rows.forEach(function (r) { r.closed = true; }); } }); EDUI.auto = false; EDUI.anim = true; EDUI.speed = 4; EDUI.runAI(); return new Promise(function (r) { setTimeout(r, 3000); }); },
    checks: [{ kind: 'visible', sel: '.line [data-go]', name: 'Go on' }, { kind: 'play', name: 'the end window', snap: function () { return !!document.querySelector('.win.end'); }, steps: [{ sel: '.line [data-go]' }], idle: function () { return !!document.querySelector('.win.end'); }, verify: function (a, b) { return !a && b || 'no end window'; } }] });
  GXS.add({ id: 'ed-dry', name: 'Wren has no card, I picked one', ask: 'Does the warning stay?', when: ready,
    setup: function () { base({ players: 2, hand: [N(6, 'red'), N(2, 'blue')], f: function (g) { g.seats[1].hand = []; g.seats[1].deck = []; } }); EDUI.sel = [G().seats[0].hand[0].id]; EDUI.render(); },
    checks: [{ kind: 'text', sel: '.line', re: /no card left. Give one/, name: 'the warning' }, { kind: 'text', sel: '.near .nb', re: /^Give/, name: 'Give is the first button' }] });

  // later chapters (STAGES.md)
  var K = function (c) { return { id: 'z' + (uid++), k: 's', c: [c] }; }, two = { players: 2 }, say = function (re) { return { kind: 'text', sel: '.line', re: re, name: 'the one line' }; };
  GXS.add({ id: 'ed-b-board', name: 'Ghost Quarter', ask: 'Do you see the Keys, the Stage card and the rule of the top row?', when: ready,
    setup: function () { base({ stage: 'B', players: 2, f: function (g) { g.rows[0].ghost = 'keep'; } }); },
    checks: [{ kind: 'fn', name: 'four Sleepers with Keys', fn: function () { var n = document.querySelectorAll('.eternal.haskey').length; return n === 4 || n + ' Keys'; } }, { kind: 'visible', sel: '[data-sx="bstage"]', name: 'Stage card' }, { kind: 'text', sel: '[data-plaque="0"]', re: /Keep/, name: 'rule name' }, say(/holds the Keys/),
      { kind: 'tap', sel: '[data-hand]', name: 'lift a card', state: function () { return document.querySelectorAll('.tgt').length; }, expect: function (a, b) { return b > a || a + ' to ' + b; } }] });
  GXS.add({ id: 'ed-b-pick', name: 'A Star brings a card', ask: 'Is it clear that you choose a purple card?', when: ready,
    setup: function () { base({ stage: 'B', players: 2, f: function (g) { g.asks = [{ k: 'star' }]; } }); }, checks: [say(/Choose a purple card/),
      { kind: 'play', name: 'the card comes to the hand', snap: function () { return G().purple.length; }, steps: [{ sel: '[data-sb]' }, { sel: '[data-ak="6"]' }], idle: idle, verify: function (a, b) { return b === a - 1 || a + ' to ' + b; } }] });
  GXS.add({ id: 'ed-b-two', name: 'Two cards at the Fair', ask: 'Is it clear that a second card may follow?', when: ready,
    setup: function () { base({ stage: 'B', players: 2, hand: [N(2, 'red'), N(5, 'blue'), N(4, 'red')], f: function (g) { g.rows[0].ghost = 'fair'; } }); },
    checks: [{ kind: 'play', name: 'first card, then Stop here', snap: function () { return [G().cur, !!G().half, G().rows[2].cards.length].join(); }, steps: [{ sel: '[data-hand]' }, { sel: '[data-row="2"].tgt' }], idle: idle, verify: function (a, b) { return b === '0,true,1' || b; } },
      { kind: 'play', name: 'Stop ends the turn', snap: function () { return G().cur; }, steps: [{ sel: '[data-sb]' }], idle: idle, verify: function (a, b) { return b === 1 || b; } }] });
  GXS.add({ id: 'ed-c-puzzle', name: 'Mirror Maze: the last card of a puzzle', ask: 'Do you see which card finishes the puzzle?', when: ready,
    setup: function () { base({ stage: 'C', players: 2, hand: [N(5, 'red'), N(5, 'blue'), N(4, 'blue')], rows: [[N(3, 'red')], [N(7, 'red')], []], f: function (g) { g.puz = { level: 0, stacks: [[0, 0, 0, 0], [1, 1, 1, 1]] }; g.rows[2].rule = 'free'; } }); },
    checks: [{ kind: 'fn', name: 'two open puzzles', fn: function () { return document.querySelectorAll('[data-sx="puzzle"] .puz').length === 2 || 'not two'; } }, { kind: 'play', name: 'a Key', snap: function () { return G().keys; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-row="2"].tgt' }], idle: idle, verify: function (a, b) { return b === 1 || b; } }] });
  GXS.add({ id: 'ed-d-cover', name: 'The Doorkeeper: cover a skull', ask: 'Where does the red 6 hurt the Doorkeeper?', when: ready,
    setup: function () { base({ stage: 'D', players: 2, hand: [N(6, 'red'), N(2, 'blue'), K('green')], rows: [[], [], [N(1, 'blue'), K('red')]] }); },
    checks: [{ kind: 'visible', sel: '[data-sx="gk"]', name: 'the Doorkeeper’s strength' }, { kind: 'play', name: 'damage and a Key', snap: function () { return G().keys; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-fc="2:1"].tgt' }], idle: idle, verify: function (a, b) { return b === 1 || b; } }] });
  GXS.add({ id: 'ed-e-tasks', name: 'The Hush: tasks', ask: 'Can you read your own tasks?', when: ready,
    setup: function () { base({ stage: 'E', players: 3 }); }, checks: [{ kind: 'fn', name: 'three tasks, no stones yet', fn: function () { return document.querySelectorAll('[data-sx="tasks"] .stask').length === 3 && !document.querySelector('.stone.mine') || 'wrong'; } },
      { kind: 'tap', sel: '[data-sx="tasks"]', name: 'the sheet explains them', state: function () { return (document.querySelector('.win') || {}).textContent || ''; }, expect: function (a, b) { return /Hidden until/.test(b) || b.slice(0, 40); } }] });
  GXS.add({ id: 'ed-f-own', name: 'The Old Egg: wake at your own place', ask: 'Do you see that you may keep its curse to yourself?', when: ready,
    setup: function () { base({ stage: 'F', players: 2, hand: [N(9, 'green'), N(2, 'red')], rows: [[N(1, 'red'), N(3, 'blue'), N(4, 'red')], [], []] }); EDUI.G.seats[0].help = 'none'; },
    checks: [{ kind: 'play', name: 'my stone lies there', snap: function () { return Object.keys(G().stones).length; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-row="0"].tgt' }, { sel: '.eternal.sleep.tgt' }, { sel: '[data-alt]' }], idle: idle, verify: function (a, b) { return b === 1 || b; } }] });
  GXS.add({ id: 'ed-solo', name: 'Solo: draw with a stone', ask: 'Do you see whose hand you hold?', when: ready,
    setup: function () { base({ mode: 'solo' }); }, checks: [say(/Seat 1/), { kind: 'play', name: 'one more card', snap: function () { return G().seats[0].hand.length; }, steps: [{ sel: '.sdraw' }, { sel: '[data-dr="0"]' }], idle: idle, verify: function (a, b) { return b === a + 1 || b; } }] });

  GXS.add({ id: 'ed-near', name: 'Places above the hand', ask: 'Is it clear where the picked card may go, without looking up?', when: ready,
    setup: function () { base({ hand: [N(6, 'red'), N(2, 'red')] }); },
    checks: [{ kind: 'fn', name: 'my cards are lit', fn: function () { var n = document.querySelectorAll('.card.hand.can').length; return n === 2 || n + ' lit'; } },
      { kind: 'play', name: 'a place in the line plays the card', snap: function () { return G().rows[2].cards.length; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-near^="[data-row=\\"2"]' }], idle: idle, verify: function (a, b) { return b === a + 1 || 'row ' + b; } }] });
  GXS.add({ id: 'ed-title', name: 'A title: face down as a Prism', ask: 'Do you see how a blue 4 becomes a Prism?', when: ready,
    setup: function () { base({ players: 2, hand: [N(4, 'blue'), N(2, 'red')] }); G().seats[0].gf = { fdblue: 1 }; EDUI.render(); },
    checks: [{ kind: 'play', name: 'tap again to lay it face down', snap: function () { var c = G().rows[0].cards; return (c[c.length - 1] || { card: {} }).card.k; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-hand]' }, { sel: '[data-row="0"].tgt' }], idle: idle, verify: function (a, b) { return b === 'p' || b; } }] });
  GXS.add({ id: 'ed-story', name: 'Solo story: stones', ask: 'Do you see what this seat can do with its stones?', when: ready,
    setup: function () { base({ mode: 'story' }); },
    checks: [say(/Clay One/), { kind: 'play', name: 'a stone draws a card', snap: function () { return G().seats[0].st; }, steps: [{ sel: '.sdraw' }, { sel: '.win [data-mv]' }], idle: idle, verify: function (a, b) { return b === a - 1 || a + ' to ' + b; } }] });
  GXS.add({ id: 'ed-win', name: 'Fourth Star', ask: 'Does the win show?', when: ready,
    setup: function () { base({ hand: [N(1, 'red')], f: function (g) { g.stars = { crown3: 1, g46: 1, lap4: 1 }; g.woke = [{ id: 'mirror', gem: 'x', by: 1 }, { id: 'coil', gem: 'y', by: 1 }]; g.used = { x: 1, y: 1 }; g.woke.push({ id: 'ash', gem: null, by: 2 }); } });
      var c = G().seats[0].hand[0]; EDUI.act({ t: 'gem', rec: 'n19', cards: [c.id], to: 2 }); return new Promise(function (r) { setTimeout(r, 1500); }); },
    checks: [{ kind: 'text', sel: '.win h3', re: /won/i, name: 'win window' }, { kind: 'visible', sel: '[data-again]', name: 'Play again' }] });

  GXS.add({ id: 'ed-lose', name: 'Out of cards', ask: 'Is the loss clear?', when: ready,
    setup: function () { base({ hand: [N(5, 'red')], f: function (g) { g.seats[0].deck = []; g.seats[1].hand = []; g.seats[1].deck = []; } });
      EDUI.act({ t: 'river', card: G().seats[0].hand[0].id }); return new Promise(function (r) { setTimeout(r, 1500); }); },
    checks: [{ kind: 'text', sel: '.win h3', re: /dark/i, name: 'lose window' }] });

  // First game (first.js): real taps through each stage, free choice, the whole table from the first second (playbook 2.3)
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var F = function () { return EDUI.first; }, fOk = function () { return ready() && window.EDJ && F(); };
  function clean() { try { localStorage.removeItem('ed2-first2'); } catch (e) { } EDUI.anim = false; EDUI.quiet = true; EDUI.auto = true; EDUI.noAI = true; F().open(); document.querySelector('[data-card="play"]').click(); }
  var on = function (q) { return !!document.querySelector('#bd ' + q); };
  var ALL = ['.riverbed', '.rec', '.seat', '.favor', '.stone', '.slot.cs', '.wk,#bd .woke', '[data-plaque="0"]', '[data-plaque="1"]', '[data-plaque="2"]', '.src', '.starboard'];
  function whole() { var x = ALL.filter(function (q) { return !on(q); }); return G().np === 2 && !x.length && !ED.checkInvariants(G()).length || 'missing: ' + x.join(' ') + ' ' + ED.checkInvariants(G()).join(); }
  function playTo(stage) {   // any legal move for both of us, never the clever one, until the stage card of `stage` shows
    for (var n = 0; n < 200 && !(F().card && F().card.end && F().stage === stage); n++) {
      if (F().card) { document.querySelector('[data-card]').click(); continue; } if (G().over) return 'over in stage ' + F().stage;
      if (G().cur) { var W = EDBOT.teamMove(G()) || EDBOT.best(G()); ED.play(G(), W); if (!EDUI.onSettled()) EDUI.render(); continue; }
      var M = EDUI.h.moves(), m = M[(n * 7) % M.length], gem = M.filter(function (x) { return x.t === 'gem'; })[0], wk = M.filter(function (x) { return x.wake; })[0]; if (!m) return 'no move in stage ' + F().stage;
      EDUI.act(!G().woke.some(function (w) { return w.gem; }) && gem || wk || (F().stage < 3 ? EDBOT.best(G()) : m));
    }
    return F().card && F().card.end && F().stage === stage || 'stage ' + F().stage + ' after 200 moves';
  }
  var next = { kind: 'play', name: 'Go on', snap: function () { return F().stage; }, steps: [{ sel: '[data-card="next"]' }, { sel: '[data-card="play"]' }], idle: idle };
  function go(n) { return Object.assign({}, next, { verify: function (a, b) { return b === n || 'stage ' + b; } }); }
  GXS.add({ id: 'ed-first-1', name: 'First game, stage 1', ask: 'The whole table: is the aim clear, and what to do first?', when: fOk, setup: function () { clean(); return wait(300); },
    checks: [{ kind: 'text', sel: '#bd', re: /Together, win 4 stars before anyone runs out/i, name: 'the aim' }, { kind: 'fn', name: 'the whole real table', fn: whole },
      { kind: 'fn', name: 'everything that wins a Star is lit', fn: function () { var n = document.querySelectorAll('#bd .aim').length; return n >= 6 || n + ' lit'; } },
      { kind: 'fn', name: 'a real choice', fn: function () { var c = {}, M = EDUI.h.moves(); M.forEach(function (m) { c[m.card] = 1; }); return Object.keys(c).length >= 3 && M.length >= 6 || Object.keys(c).length + ' cards, ' + M.length + ' moves'; } },
      { kind: 'play', name: 'a card lands', snap: function () { return G().rows[2].cards.length; }, steps: [{ sel: '[data-hand]' }, { sel: '[data-row="2"].tgt' }], idle: idle, verify: function (a, b) { return b === 1 || 'row ' + b; } }, { kind: 'visible', sel: '[data-undo]', name: 'Undo' },
      { kind: 'play', name: 'Undo takes it back', snap: function () { return G().rows[2].cards.length; }, steps: [{ sel: '[data-undo]' }], idle: idle, verify: function (a, b) { return b === 0 || 'row ' + b; } }] });
  GXS.add({ id: 'ed-first-2', name: 'First game, stage 2', ask: 'Do you see whose curse is on?', when: fOk, setup: function () { clean(); EDUI.t1 = playTo(1); return wait(200); },
    checks: [{ kind: 'fn', name: 'stage 1 ends with a waking', fn: function () { return EDUI.t1 === true && G().woke.length === 1 && G().seats[G().woke[0].by].deck.length >= 8 || EDUI.t1; } }, { kind: 'text', sel: '.scard', re: /done[^]*woke[^]*8 cards[^]*Next: Stage 2 of 4/, name: 'stage card says why' },
      go(2), { kind: 'fn', name: 'the whole real table', fn: whole }, { kind: 'fn', name: 'the curse is on the table', fn: function () { return on('.eternal.woke.cursed') || 'no curse'; } }] });
  GXS.add({ id: 'ed-first-3', name: 'First game, stage 3', ask: 'Do you see what a Gem and the River are for?', when: fOk, setup: function () { clean(); EDUI.t1 = playTo(2); return wait(200); },
    checks: [{ kind: 'fn', name: 'stage 2 ends', fn: function () { return EDUI.t1; } }, go(3), { kind: 'fn', name: 'the whole real table', fn: whole }] });
  GXS.add({ id: 'ed-first-4', name: 'First game, I know this', ask: 'Does it only stop the explaining?', when: fOk, setup: function () { clean(); EDUI.t1 = playTo(1); EDUI.was = JSON.stringify(G()); return wait(200); },
    checks: [{ kind: 'fn', name: 'stage 1 ends', fn: function () { return EDUI.t1; } }, { kind: 'play', name: 'I know this', snap: function () { return F().stage; }, steps: [{ sel: '[data-card="know"]' }], idle: idle, verify: function (a, b) { return b === 4 && F().saved() === 4 && (JSON.stringify(G()) === EDUI.was || G().turn > JSON.parse(EDUI.was).turn) || 'stage ' + b; } }, { kind: 'fn', name: 'the whole real table', fn: whole }] });
  GXS.add({ id: 'ed-practise', name: 'Practise one rule', ask: 'Does the right card end the exercise, and is my game back afterwards?', when: fOk, setup: function () { base({ hand: [N(2, 'red'), N(5, 'blue'), N(4, 'red')] }); EDUI.was = JSON.stringify(G()); F().start(0); return wait(200); },
    checks: [{ kind: 'play', name: 'green 4 fits beside blue 7', snap: function () { return G().rows[2].cards.length; }, steps: [{ sel: function () { return document.querySelectorAll('[data-hand]')[2]; } }, { sel: '[data-row="2"].tgt' }], idle: idle, verify: function (a, b) { return (b === 2 && !!F().card) || 'row ' + b; } },
      { kind: 'fn', name: 'back to the same game', fn: function () { document.querySelector('[data-card="close"]').click(); return JSON.stringify(G()) === EDUI.was || 'game changed'; } }] });
  GXS.add({ id: 'ed-journey', name: 'Journey stop 1', ask: 'Does the Journey open a 2-player practice table with Wren?', when: function () { return ready() && window.GXC && window.EDJ && window.GXJ; },
    setup: function () { try { localStorage.removeItem('gns-campaign-eternal-decks'); } catch (e) { } GXC.open(); return wait(300).then(function () { document.querySelector('.gxj-call .gxj-go').click(); return wait(200); }).then(function () { document.querySelector('.gxj-row .gxj-go').click(); return wait(300); })
      .then(function () { var s = document.querySelector('.gxs-skip'); if (s) s.click(); return wait(400); }).then(function () { var s = document.querySelector('.gxs-skip'); if (s) s.click(); return wait(400); }); },
    checks: [{ kind: 'fn', name: 'stop 1 is set up', fn: function () { var g = G(); return (EDJ.mode === 'journey' && !!GXC.active() && g.np === 2 && g.mode === 'practice' && !g.over) || JSON.stringify({ m: EDJ.mode, np: g.np, mode: g.mode }); } },
      { kind: 'fn', name: '18 stops, old nights keep their ids', fn: function () { var c = window.CAMPAIGN.chapters.map(function (x) { return x.id; }); return (c.length === 18 && [1, 2, 3, 4, 5, 6, 7, 8, 9].every(function (n) { return c.indexOf('c' + n) >= 0; }) && c[17] === 'c9') || c.join(); } }] });
})();
