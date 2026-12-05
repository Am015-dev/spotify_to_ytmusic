// Eternal Decks scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE moment directly. Each opens its own screen or window (MISTAKES #28).
(function () {
  if (!window.GXS) return;
  var booted = function () { return !!window.EDREADY && window.EDUI && EDUI.M; };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function meta(level, acts) { var M = ED.newMeta(); M.level = level; M.embers = ED.D.LEVEL_EMBERS(level); M.actsOpen = acts || 1; M.tut = 1; M.seen = { intro: 1 }; return M; }
  // a run at the first fight with a fixed hand (Strike, Strike, Guard, Bash, Guard)
  function fight(o) {
    o = o || {}; var U = EDUI; U.M = meta(o.level || 0, o.acts); U.turbo = true;
    U.R = ED.newRun(U.M, o.hero || 'K', 0, o.seed || 7, { tut: !!o.tut });
    if (o.tut) { U.M.tut = 0; U.R.tut = true; U.tutStep = 0; }
    ED.goNode(U.R, 0, 0); U.R.ev = [];
    if (o.enc) { U.R.c.en = []; o.enc.forEach(function (id, j) { var E = ED.D.ENEMIES[id], hp = E.hp[1]; U.R.c.en.push({ id: id, hp: hp, max: hp, blk: 0, st: {}, mi: 0, intent: 0, last: [], k: j }); }); }
    if (o.hand) { var C = U.R.c; C.draw = C.draw.concat(C.hand); C.hand = o.hand.map(function (id) { return ED.inst(U.R, id, 0); }); }
    U.sel = null; U.render();
  }
  function ss(k) { return EDUI.R && EDUI.R.screen === k; }
  var idle = function () { return !EDUI.busy; };
  GXS.boardOpen = function () { if (!booted()) return; fight({ hand: ['k_strike', 'k_strike', 'k_guard', 'k_bash', 'k_guard'], enc: ['gnawers'] }); };

  GXS.add({ id: 'ed-board', name: 'First fight', ask: 'Is the first fight clear?', seed: 5, when: booted,
    setup: function () { fight({ tut: true }); return wait(300); },
    checks: [{ kind: 'visible', sel: '#hero', name: 'your hero' }, { kind: 'visible', sel: '.foe', name: 'a foe' }, { kind: 'visible', sel: '#b-end', name: 'End turn' },
      { kind: 'fn', name: 'one lit card (tutorial)', fn: function () { var n = document.querySelectorAll('#hand .card.playable').length; return n === 1 || 'lit cards ' + n; } },
      { kind: 'fn', name: 'bubble next to it', fn: function () { return !!document.querySelector('.bub') || 'no bubble'; } }] });
  GXS.add({ id: 'ed-hand', name: 'Hand of cards', ask: 'Can you read every card?', seed: 6, when: booted,
    setup: function () { fight({ hand: ['k_strike', 'k_bash', 'k_guard', 'k_cleave', 'k_shrug', 'k_rally'], enc: ['slugs'] }); return wait(300); },
    checks: [{ kind: 'fn', name: '6 card faces with art', fn: function () { var c = document.querySelectorAll('#hand .card .art'); return c.length === 6 || 'cards ' + c.length; } },
      { kind: 'text', sel: '#hand .card:last-child .tx', re: /Block|Might/, name: 'card text' },
      { kind: 'eq', name: 'energy shown', a: function () { return GXS.num('#energy'); }, b: function () { return EDUI.R.c.energy; } }] });
  GXS.add({ id: 'ed-play', name: 'Play a card', ask: 'Tap Strike, then the foe', seed: 7, when: booted,
    setup: function () { fight({ hand: ['k_strike', 'k_guard', 'k_guard', 'k_guard', 'k_guard'], enc: ['duckbill'] }); return wait(300); },
    checks: [{ kind: 'play', name: 'Strike hits for 6', snap: function () { var e = EDUI.R.c.en[0]; return { hp: e.hp + e.blk, en: EDUI.R.c.energy }; },
      steps: [{ sel: '#hand .card.playable', until: function () { return EDUI.sel != null; }, max: 2 }, { sel: '.foe.tgt' }], idle: idle,
      verify: function (b, a) { return (b.hp - a.hp === 6 && b.en - a.en === 1) || ('hp ' + b.hp + '->' + a.hp + ' en ' + b.en + '->' + a.en); } }],
    mut: [{ name: 'strike deals 0', js: 'ED.D.CARDS.k_strike.ops="dmg 0"' }, { name: 'play is dead', js: 'ED.playCard=function(){return false}' }] });
  GXS.add({ id: 'ed-preview', name: 'Damage preview', ask: 'Does the foe show -9 before you commit?', seed: 8, when: booted,
    setup: function () { fight({ hand: ['k_strike', 'k_guard'], enc: ['duckbill'] }); EDUI.R.c.en[0].st.exposed = 2; EDUI.render(); EDUI.sel = 0; EDUI.layout(); return wait(200); },
    checks: [{ kind: 'text', sel: '.foe .pv', re: /-9/, name: 'preview -9 on the foe' }],
    mut: [{ name: 'exposed off', js: 'EDUI.R.c.en[0].st={};EDUI.layout()' }] });
  GXS.add({ id: 'ed-intent', name: 'Enemy intent', ask: 'Can you see what the foe will do?', seed: 9, when: booted,
    setup: function () { fight({ hand: ['k_guard', 'k_guard', 'k_guard'], enc: ['duckbill', 'rat'] }); EDUI.R.c.en[0].intent = 1; EDUI.R.c.en[1].intent = 0; EDUI.render(); return wait(200); },
    checks: [{ kind: 'text', sel: '.foe[data-j="0"] .intent', re: /10/, name: 'attack 10 shown' },
      { kind: 'play', name: 'end turn: foes act on intent', snap: function () { return { hp: EDUI.R.hp, turn: EDUI.R.c.turn }; }, steps: [{ sel: '#b-end' }], idle: idle,
        verify: function (b, a) { return (a.turn === b.turn + 1 && b.hp - a.hp === 15) || ('hp ' + b.hp + '->' + a.hp + ' turn ' + a.turn); } }],
    mut: [{ name: 'smash 0', js: 'ED.D.ENEMIES.duckbill.moves[1].a=0' }] });
  GXS.add({ id: 'ed-reward', name: 'Pick a reward card', ask: 'Pick one card after a fight', seed: 10, when: booted,
    setup: function () { fight({ hand: ['k_bludgeon'], enc: ['rat'] }); var R = EDUI.R; R.energy = 3; R.c.energy = 3; R.c.en[0].hp = 5; ED.playCard(R, 0, 0); R.ev = []; EDUI.render(); return wait(300); },
    checks: [{ kind: 'play', name: 'take the first card', snap: function () { return { n: EDUI.R.deck.length, gold: EDUI.R.gold }; }, steps: [{ sel: '.cards .card' }], idle: idle,
      verify: function (b, a) { return (a.n === b.n + 1 && a.gold > b.gold) || ('deck ' + b.n + '->' + a.n + ' gold ' + b.gold + '->' + a.gold); } }],
    mut: [{ name: 'pick ignored', js: 'ED.pickCard=function(){return false}' }] });
  GXS.add({ id: 'ed-map', name: 'Run map', ask: 'Is your next room clear?', seed: 11, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 11); U.render(); return wait(300); },
    checks: [{ kind: 'fn', name: '3 reachable rooms glow', fn: function () { return document.querySelectorAll('.node.can').length === 3 || 'can ' + document.querySelectorAll('.node.can').length; } },
      { kind: 'visible', sel: '.node.boss', name: 'boss at the top' },
      { kind: 'play', name: 'enter a room', snap: function () { return { f: EDUI.R.floor }; }, steps: [{ sel: '.node.can' }], idle: idle, verify: function (b, a) { return a.f === 1 || 'floor ' + a.f; } }] });
  GXS.add({ id: 'ed-shop', name: 'Shop', ask: 'Buy something from Pip', seed: 12, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 12); U.R.gold = 400; U.R.pos = { r: 3, i: 0 }; ED.openShop(U.R); U.render(); return wait(300); },
    checks: [{ kind: 'play', name: 'buy a card', snap: function () { return { g: EDUI.R.gold, n: EDUI.R.deck.length }; }, steps: [{ sel: '[data-sc]' }], idle: idle,
      verify: function (b, a) { return (a.n === b.n + 1 && a.g < b.g) || ('gold ' + b.g + '->' + a.g); } }],
    mut: [{ name: 'free cards', js: 'EDUI.R.shop.cards.forEach(function(c){c.cost=0})' }] });
  GXS.add({ id: 'ed-event', name: 'Event', ask: 'Read the event, pick an option', seed: 13, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 13); U.R.pos = { r: 3, i: 0 }; U.R.event = 'spring'; U.R.screen = 'event'; U.R.hp = 40; U.render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '.evart', name: 'event picture' },
      { kind: 'play', name: 'soak heals 20', snap: function () { return { hp: EDUI.R.hp }; }, steps: [{ sel: '[data-o="0"]' }], idle: idle, verify: function (b, a) { return a.hp === b.hp + 20 || ('hp ' + b.hp + '->' + a.hp); } }] });
  GXS.add({ id: 'ed-relic', name: 'Relics window', ask: 'Can you read your relics?', seed: 14, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 14); ['anchor', 'lantern', 'gem7'].forEach(function (id) { ED.gainRelic(U.R, id); }); U.R.ev = []; U.render(); document.querySelector('#b-relics').click(); return wait(300); },
    checks: [{ kind: 'fn', name: '4 relics listed', fn: function () { return document.querySelectorAll('#win .li').length === 4 || 'li ' + document.querySelectorAll('#win .li').length; } },
      { kind: 'tap', sel: '#win .x', name: 'close X', state: function () { return document.querySelector('#win').classList.contains('on'); }, expect: function (b, a) { return b && !a; } }] });
  GXS.add({ id: 'ed-over', name: 'Game over', ask: 'Is the run end clear?', seed: 15, when: booted,
    setup: function () { fight({ hand: ['k_strike'], enc: ['duckbill'] }); var R = EDUI.R; R.hp = 3; R.c.en[0].intent = 1; ED.endTurn(R); R.ev = []; EDUI.render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#stage-end', name: 'stage card' }, { kind: 'fn', name: 'one star', fn: function () { return document.querySelectorAll('.stars svg path').length === 3 && /resets/.test(document.querySelector('#stage-end').textContent) || 'bad'; } },
      { kind: 'visible', sel: '#b-next', name: 'Next run' }] });
  GXS.add({ id: 'ed-win', name: 'Victory', ask: 'Does the win feel earned?', seed: 16, when: booted,
    setup: function () { var U = EDUI; U.M = meta(15, 3); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 16, { acts: 1 }); var R = U.R; R.pos = { r: 10, i: 0 }; R.floor = 11; R.stats.bosses = 1; R.stats.kills = 14; R.map.rows[10][0].done = 1; R.screen = 'victory'; R.result = 'won'; U.render(); return wait(300); },
    checks: [{ kind: 'text', sel: '#stage-end .h1', re: /broken/, name: 'victory title' }, { kind: 'fn', name: '3 stars lit', fn: function () { return document.querySelectorAll('.stars svg[viewBox] path[fill="#ffd36b"], .stars svg[fill="#ffd36b"]').length === 3 || 'lit ' + document.querySelectorAll('.stars svg[fill="#ffd36b"]').length; } }] });
  GXS.add({ id: 'ed-end', name: 'Journey end: Eternal card', ask: 'Keep a card, start the next run', seed: 17, when: booted,
    setup: function () { var U = EDUI; U.M = meta(2); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 17); U.R.deck.push(ED.inst(U.R, 'k_bludgeon', 1)); U.R.screen = 'over'; U.R.result = 'lost'; U.R.floor = 6; U.render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#et-slot .card', name: 'Eternal card' },
      { kind: 'play', name: 'Next run stores the Eternal card', snap: function () { return { v: EDUI.M.vault.K.length, runs: EDUI.M.runs }; }, steps: [{ sel: '#b-next' }], idle: idle,
        verify: function (b, a) { return (a.v === b.v + 1 && a.runs === b.runs + 1 && EDUI.M.vault.K[EDUI.M.vault.K.length - 1].id === 'k_bludgeon') || ('vault ' + b.v + '->' + a.v); } }],
    mut: [{ name: 'vault not saved', js: 'var f=ED.finishRun;ED.finishRun=function(M,R){return f(M,R,-1)}' }] });
  GXS.add({ id: 'ed-zoom', name: 'Deck window', ask: 'Can you read your whole deck?', seed: 18, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 18); U.render(); document.querySelector('#b-deck').click(); return wait(300); },
    checks: [{ kind: 'fn', name: '9 cards in the window', fn: function () { return document.querySelectorAll('#win .card').length === EDUI.R.deck.length || 'cards ' + document.querySelectorAll('#win .card').length; } }] });
  GXS.add({ id: 'ed-help', name: 'How to play', ask: 'Are the rules short and clear?', seed: 19, when: booted,
    setup: function () { var U = EDUI; U.M = meta(0); U.turbo = true; U.R = null; U.render(); document.querySelector('#b-rules').click(); return wait(300); },
    checks: [{ kind: 'text', sel: '#win .wb', re: /Eternal Deck/, name: 'rules text' }] });
})();
