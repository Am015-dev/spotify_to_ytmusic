// Eternal Decks scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE moment directly. Each opens its own screen or window (MISTAKES #28).
(function () {
  if (!window.GXS) return;
  var booted = function () { return !!window.EDREADY && window.EDUI && EDUI.M; };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function meta(level, acts) { var M = ED.newMeta(); M.level = level; M.embers = ED.D.LEVEL_EMBERS(level); M.actsOpen = acts || 1; M.tut = 1; M.seen = { intro: 1 }; return M; }
  // a run at the first fight with a fixed hand (Strike, Strike, Guard, Bash, Guard)
  function fight(o) {
    o = o || {}; var U = EDUI; U.M = meta(o.level || 0, o.acts); U.turbo = true;
    U.R = ED.newRun(U.M, o.hero || 'K', 0, o.seed || 7, { tut: !!o.tut, noBless: true });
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
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 11, { noBless: true }); U.render(); return wait(300); },
    checks: [{ kind: 'fn', name: '3 reachable rooms glow', fn: function () { return document.querySelectorAll('.node.can').length === 3 || 'can ' + document.querySelectorAll('.node.can').length; } },
      { kind: 'visible', sel: '.node.boss', name: 'boss at the top' },
      { kind: 'play', name: 'enter a room', snap: function () { return { f: EDUI.R.floor }; }, steps: [{ sel: '.node.can' }], idle: idle, verify: function (b, a) { return a.f === 1 || 'floor ' + a.f; } }] });
  GXS.add({ id: 'ed-shop', name: 'Shop', ask: 'Buy something from Pip', seed: 12, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 12, { noBless: true }); U.R.gold = 400; U.R.pos = { r: 3, i: 0 }; ED.openShop(U.R); U.render(); return wait(300); },
    checks: [{ kind: 'play', name: 'buy a card', snap: function () { return { g: EDUI.R.gold, n: EDUI.R.deck.length }; }, steps: [{ sel: '[data-sc]' }], idle: idle,
      verify: function (b, a) { return (a.n === b.n + 1 && a.g < b.g) || ('gold ' + b.g + '->' + a.g); } }],
    mut: [{ name: 'free cards', js: 'EDUI.R.shop.cards.forEach(function(c){c.cost=0})' }] });
  GXS.add({ id: 'ed-event', name: 'Event', ask: 'Read the event, pick an option', seed: 13, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 13, { noBless: true }); U.R.pos = { r: 3, i: 0 }; U.R.event = 'spring'; U.R.screen = 'event'; U.R.hp = 40; U.render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '.evart', name: 'event picture' },
      { kind: 'play', name: 'soak heals 20', snap: function () { return { hp: EDUI.R.hp }; }, steps: [{ sel: '[data-o="0"]' }], idle: idle, verify: function (b, a) { return a.hp === b.hp + 20 || ('hp ' + b.hp + '->' + a.hp); } }] });
  GXS.add({ id: 'ed-relic', name: 'Relics window', ask: 'Can you read your relics?', seed: 14, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 14, { noBless: true }); ['anchor', 'lantern', 'gem7'].forEach(function (id) { ED.gainRelic(U.R, id); }); U.R.ev = []; U.render(); (document.querySelector('#b-relics') || document.querySelector('#b-deck')).click(); return wait(300); },   // phone: relics sit at the top of the deck window
    checks: [{ kind: 'fn', name: '4 relics listed', fn: function () { return document.querySelectorAll('#win .li').length === 4 || 'li ' + document.querySelectorAll('#win .li').length; } },
      { kind: 'tap', sel: '#win .x', name: 'close X', state: function () { return document.querySelector('#win').classList.contains('on'); }, expect: function (b, a) { return b && !a; } }] });
  GXS.add({ id: 'ed-over', name: 'Game over', ask: 'Is the run end clear?', seed: 15, when: booted,
    setup: function () { fight({ hand: ['k_strike'], enc: ['duckbill'] }); var R = EDUI.R; R.hp = 3; R.c.en[0].intent = 1; ED.endTurn(R); R.ev = []; EDUI.render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#stage-end', name: 'stage card' }, { kind: 'fn', name: 'one star', fn: function () { return document.querySelectorAll('.stars svg path').length === 3 && /resets/.test(document.querySelector('#stage-end').textContent) || 'bad'; } },
      { kind: 'visible', sel: '#b-keep', name: 'Keep it forever' }] });
  GXS.add({ id: 'ed-win', name: 'Victory', ask: 'Does the win feel earned?', seed: 16, when: booted,
    setup: function () { var U = EDUI; U.M = meta(15, 3); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 16, { acts: 1, noBless: true }); var R = U.R; R.pos = { r: 10, i: 0 }; R.floor = 11; R.stats.bosses = 1; R.stats.kills = 14; R.map.rows[10][0].done = 1; R.screen = 'victory'; R.result = 'won'; U.render(); return wait(300); },
    checks: [{ kind: 'text', sel: '#stage-end .h1', re: /broken/, name: 'victory title' }, { kind: 'fn', name: '3 stars lit', fn: function () { return document.querySelectorAll('.stars svg[viewBox] path[fill="#ffd36b"], .stars svg[fill="#ffd36b"]').length === 3 || 'lit ' + document.querySelectorAll('.stars svg[fill="#ffd36b"]').length; } }] });
  GXS.add({ id: 'ed-end', name: 'Journey end: Eternal card', ask: 'Keep a card, start the next run', seed: 17, when: booted,
    setup: function () { var U = EDUI; U.M = meta(2); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 17, { noBless: true }); U.R.deck.push(ED.inst(U.R, 'k_bludgeon', 1)); U.R.screen = 'over'; U.R.result = 'lost'; U.R.floor = 6; U.R.stats.floors = 6; U.render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#et-slot .card', name: 'Eternal card' },
      { kind: 'play', name: 'Keep stores the Eternal card, then the stage card', snap: function () { return { v: EDUI.M.vault.K.length, runs: EDUI.M.runs }; }, steps: [{ sel: '#b-keep' }], idle: idle,
        verify: function (b, a) { return (a.v === b.v + 1 && a.runs === b.runs + 1 && EDUI.M.vault.K[EDUI.M.vault.K.length - 1].id === 'k_bludgeon' && !!document.querySelector('#gxse .gxse-go')) || ('vault ' + b.v + '->' + a.v); } }],
    mut: [{ name: 'vault not saved', js: 'var f=ED.finishRun;ED.finishRun=function(M,R){return f(M,R,-1)}' }] });
  GXS.add({ id: 'ed-stage', name: 'Shared stage card after a run', ask: 'Stars, Embers and one big button?', seed: 20, when: booted,
    setup: function () { var U = EDUI; U.M = meta(2); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 20, { noBless: true }); U.R.screen = 'over'; U.R.result = 'lost'; U.R.floor = 9; U.R.stats.floors = 9; U.R.stats.bosses = 0; U.render(); document.querySelector('#b-keep').click(); return wait(400); },
    checks: [{ kind: 'visible', sel: '#gxse .gxse-go', name: 'Try again' }, { kind: 'fn', name: '3 star rows', fn: function () { return document.querySelectorAll('#gxse .gxse-stars li, #gxse [class*=star]').length >= 3 || 'stars'; } },
      { kind: 'play', name: 'Try again starts a new run', snap: function () { return { r: !!EDUI.R }; }, steps: [{ sel: '#gxse .gxse-go' }], idle: idle, verify: function (b, a) { return (!b.r && a.r) || 'no new run'; } }] });
  GXS.add({ id: 'ed-bless', name: 'Opening blessing', ask: 'Pick a gift to start the run', seed: 21, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 21); U.R.bless = [0, 3, 6]; U.render(); return wait(300); },
    checks: [{ kind: 'play', name: '+10 max HP', snap: function () { return { m: EDUI.R.maxhp }; }, steps: [{ sel: '[data-b="0"]' }], idle: idle, verify: function (b, a) { return (a.m === b.m + 10 && EDUI.R.screen === 'map') || ('maxhp ' + b.m + '->' + a.m); } }],
    mut: [{ name: 'blessing ignored', js: 'ED.bless=function(){return false}' }] });
  GXS.add({ id: 'ed-potion', name: 'Throw a potion', ask: 'Tap the potion, throw it at the foe', seed: 22, when: booted,
    setup: function () { fight({ level: 4, hand: ['k_guard'], enc: ['duckbill'] }); EDUI.R.potions = ['p_fire', null, null]; EDUI.render(); return wait(300); },
    checks: [{ kind: 'play', name: 'Fire Flask deals 20', snap: function () { var e = EDUI.R.c.en[0]; return { hp: e.hp, p: EDUI.R.potions[0] }; }, steps: [{ sel: '#belt .pot.full' }, { sel: '[data-use="0"]' }], idle: idle,
      verify: function (b, a) { return (b.hp - a.hp === 20 && !a.p) || ('hp ' + b.hp + '->' + a.hp); } }],
    mut: [{ name: 'potion dead', js: 'ED.usePotion=function(){return false}' }] });
  GXS.add({ id: 'ed-choose', name: 'Pick a card to exhaust', ask: 'Burning Pact: pick the Wound', seed: 23, when: booted,
    setup: function () { fight({ hand: ['k_pact', 'wound', 'k_strike'], enc: ['duckbill'] }); var R = EDUI.R; ED.playCard(R, 0, null); R.ev = []; EDUI.render(); return wait(300); },
    checks: [{ kind: 'text', sel: '#prompt', re: /exhaust/i, name: 'pick prompt' },
      { kind: 'play', name: 'Wound exhausted, 2 cards drawn', snap: function () { return { x: EDUI.R.c.exh.length, h: EDUI.R.c.hand.length }; }, steps: [{ sel: '#hand .card.pickable[data-i="0"]' }], idle: idle,
        verify: function (b, a) { return (a.x === b.x + 1 && a.h === b.h + 1 && EDUI.R.c.exh.some(function (c) { return c.id === 'wound'; })) || ('exh ' + b.x + '->' + a.x + ' hand ' + b.h + '->' + a.h); } }],
    mut: [{ name: 'choose dead', js: 'ED.choose=function(){return false}' }] });
  GXS.add({ id: 'ed-bossrelic', name: 'Boss relic choice', ask: 'Take one of three boss relics', seed: 24, when: booted,
    setup: function () { var U = EDUI; U.M = meta(6, 3); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 24, { noBless: true, acts: 3 }); var R = U.R; R.pos = { r: 10, i: 0 }; R.floor = 11; R.screen = 'reward'; R.reward = { gold: 0, cards: null, relic: null, potion: null, boss: ['b_crown', 'b_tome', 'b_idol'], kind: 'b' }; U.render(); return wait(300); },
    checks: [{ kind: 'fn', name: '3 boss relics', fn: function () { return document.querySelectorAll('[data-br]').length === 3 || 'n'; } },
      { kind: 'play', name: 'Stone Heart +25 max HP', snap: function () { return { m: EDUI.R.maxhp }; }, steps: [{ sel: '[data-br="2"]' }], idle: idle, verify: function (b, a) { return a.m === b.m + 25 || ('maxhp ' + b.m + '->' + a.m); } }] });
  GXS.add({ id: 'ed-coach', name: 'Rules taught where they matter', ask: 'Does a bubble explain the map?', seed: 25, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.coachOn = true; U.R = ED.newRun(U.M, 'K', 0, 25, { noBless: true }); U.render(); return wait(300); },
    checks: [{ kind: 'text', sel: '.bub.coach', re: /map|path|room/i, name: 'map rule bubble' },
      { kind: 'play', name: 'tapping a room marks the rule learned', snap: function () { return { s: !!EDUI.M.seen.co_map }; }, steps: [{ sel: '.node.can' }], idle: idle, verify: function (b, a) { return (!b.s && a.s) || 'not learned'; } }] });
  GXS.add({ id: 'ed-rules', name: 'Every rule listed', ask: 'Is every rule in How to play?', seed: 26, when: booted,
    setup: function () { var U = EDUI; U.M = meta(0); U.turbo = true; U.R = null; U.render(); document.querySelector('#b-rules').click(); return wait(300); },
    checks: [{ kind: 'fn', name: 'all rules', fn: function () { var t = document.querySelector('#win .wb').textContent; return ED.D.RULES.every(function (r) { return t.indexOf(r[1]) >= 0; }) || 'missing'; } }] });
  GXS.add({ id: 'ed-zoom', name: 'Deck window', ask: 'Can you read your whole deck?', seed: 18, when: booted,
    setup: function () { var U = EDUI; U.M = meta(4); U.turbo = true; U.R = ED.newRun(U.M, 'K', 0, 18, { noBless: true }); U.render(); document.querySelector('#b-deck').click(); return wait(300); },
    checks: [{ kind: 'fn', name: '9 cards in the window', fn: function () { return document.querySelectorAll('#win .card').length === EDUI.R.deck.length || 'cards ' + document.querySelectorAll('#win .card').length; } }] });
  GXS.add({ id: 'ed-help', name: 'How to play', ask: 'Are the rules short and clear?', seed: 19, when: booted,
    setup: function () { var U = EDUI; U.M = meta(0); U.turbo = true; U.R = null; U.render(); document.querySelector('#b-rules').click(); return wait(300); },
    checks: [{ kind: 'text', sel: '#win .wb', re: /Climb/, name: 'rules text' }, { kind: 'fn', name: 'Eternal card rule listed', fn: function () { return /The Eternal card/.test(document.querySelector('#win .wb').textContent) || 'missing'; } }] });
})();
