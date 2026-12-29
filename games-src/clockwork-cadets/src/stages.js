/* Clockwork Cadets: "First game: learn in 4 stages" and "Practise one rule". The real table with the real rules; a guide only speaks, points and opens the next stage. window.CCStages */
window.CCStages = (function () { 'use strict';
  var E = CC_ENGINE, D = E.D, S = E.see, P = CCPics, W = CCWords, KEY = 'clockwork-first', NAME = ['', 'One card in the line', 'Again, and stronger', 'Beetles', 'The Boiler Heart'], CN = { coal: 'a red card', cam: 'a green card', steel: 'a blue card', spark: 'a yellow card' };
  var T = function () { return CCTable; }, C = function (k) { return D.CARD[k] || {}; }, el = function (k) { return C(k).el; }, walks = function (k) { return C(k).kind === 'move'; }, turns = function (k) { return C(k).kind === 'turn'; }, pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var prefs = {}; try { prefs = JSON.parse(localStorage.getItem('clockwork-learn') || '{}'); } catch (e) { } function keepPrefs() { try { localStorage.setItem('clockwork-learn', JSON.stringify(prefs)); } catch (e) { } }

  /* one card over the table */
  function card(o) {
    CCDock.sheet(o.title, '<div class="lp">' + o.pic + '</div>' + o.text.map(function (t) { return '<p class="big">' + t + '</p>'; }).join('') + (o.goal ? '<p class="goal"><b>Your goal:</b> ' + o.goal + '</p>' : '') + '<div class="btns">' + o.btns.map(function (b, i) { return '<button type="button" class="btn' + (i ? '' : ' main') + '" data-b="' + i + '">' + b[0] + '</button>'; }).join('') + '</div>', { stay: 1, c: 'must lesson' });
    var s = document.querySelector('#sheet'); s.onclick = function (e) { var b = e.target.closest('[data-b]'); if (!b) return; s.onclick = null; CCDock.sheet(null); o.btns[+b.dataset.b][1](); };
  }
  function home() { T().leave(); }
  function mySlots(G) { return G.suits[0].line.map(function (x, j) { return { j: j, k: x.dmg ? null : (S.top(x) || {}).k, n: x.st.length }; }).filter(function (x) { return x.k; }); }

  /* ---------- the first game ---------- */
  /* yard: my pick is first, and round 1 holds a walking and a turning card, round 2 a card of the same colour (tools/first-seeds.js) */
  var YARD = { mission: 0, level: 'easy', cadets: ['okko', 'dorrit'], seed: 397, help: 'guard' }, HEART = [3, 8, 21, 34, 55, 72];
  var OPEN = [null,
    { pic: function () { return P.card('lance', 1) + P.card('drum', 1); }, text: ['Your wind-up suit only does what its line says. The line has 6 slots. One card in a slot is one order.'], goal: 'put a walking card in a slot, and see your suit walk.', go: 'Start' },
    { pic: function () { return P.card('lance', 1) + P.card('lance', 2) + P.card('lance', 3); }, text: ['The cards stay. Every round the whole line runs again, from slot 1 to slot 6.', 'A card of the same colour on top makes it stronger: level 2, then 3.'], goal: 'make one card level 2, and turn before you walk.', go: 'Go on' },
    { pic: function () { return P.icon('heart') + P.beetle() + P.dmg('stuckL'); }, text: ['The glass hearts are full of beetles. When the last heart breaks, the beetles come out.', 'Hit a beetle or walk over it: it falls. A beetle beside your suit bites.'], goal: 'break the hearts, fell 2 beetles, and look at your line with "Show my line".', go: 'Go on' },
    { pic: function () { return P.icon('heart') + P.beetle(); }, text: ['The boiler heart must get onto the pad before its number falls to 0. Each beetle beside the heart takes 1 after the beetles move, and each beetle the heart runs over takes 1.', 'Walk into it and it moves one space on, the way you walk.', 'Pushing it is your job. Dorrit and Fenja clear the way and sometimes push too. All pick from the same cards.'], goal: 'bring the heart onto the pad.', go: 'Play mission 1' }];

  function first(d) {
    d = d || { st: 1, open: 0, r: 0 }; var note = '', X, U = T().U, run = null;
    function save() { T().keep(); }
    function on(st) { d.st = st; d.r0 = U.g ? U.g.G.round : 0; save(); if (st === 4) return heart(); X.turn(U.g.q); }
    function heart() { d.n = (d.n || 0) + 1; d.st = 4; d.open = 3; d.lost = {}; d.push = 0; d.r = 0; d.felled = 0; T().start({ mission: 1, level: 'easy', help: 'guard', cadets: ['okko', 'dorrit', 'fenja'], seed: d.n > HEART.length ? Math.floor(Math.random() * 1e6) + 100 : HEART[d.n - 1] }, KEY, X); }
    function opening() { var o = OPEN[d.st]; d.open = d.st; save(); CCDock.draw(U); card({ title: 'Stage ' + d.st + ' of 4: ' + NAME[d.st], pic: o.pic(), text: o.text, goal: o.goal, btns: [[o.go, function () { T().again(); }]].concat(d.st < 4 ? [['I know this', function () { on(d.st + 1); }]] : []) }); }
    function closing(text) { card({ title: 'Stage ' + d.st + ' done', pic: OPEN[d.st].pic(), text: text, btns: [['Stage ' + (d.st + 1) + ': ' + NAME[d.st + 1], function () { on(d.st + 1); }]] }); }
    /* why it did not work yet, one line */
    function missing(G) { var L = mySlots(G), w = L.filter(function (x) { return walks(x.k); }), t = L.filter(function (x) { return turns(x.k); });
      if (d.st === 1) return !w.length ? 'Your suit did not walk: no walking card lies in your line.' : d.bump ? 'Your suit looks at the edge and cannot walk. Turn it first.' : 'Your suit has not walked yet. Try once more.';
      if (d.st === 2) return !d.lv2 ? 'No level 2 yet: put a card on one of the same colour.' : !t.length ? 'Now a card that turns, in a slot before a walking card.' : !w.length ? 'Now a walking card, in a slot after the turn.' : 'It walked before it turned. The turn must lie in an earlier slot.';
      return ''; }
    X = { keep: function () { return d; }, choose: choose,
      strip: function (G) { var g = d.st === 1 ? (d.walked ? 'Goal reached ✓' : 'Goal: walk') : d.st === 2 ? 'Goal: ' + ([d.lv2 ? '' : 'a level 2 card', d.order ? '' : 'turn first, then walk'].filter(Boolean).join('; ') || 'done') : d.st === 3 ? 'Goal: ' + (G.waves ? 'fell 2 beetles (' + Math.min(2, d.felled || 0) + ')' : 'break ' + pl(G.shards.filter(function (s) { return s.st !== 'gone'; }).length, 'heart') + ', then fell 2 beetles') + (d.shown ? '' : '; Show my line') : ''; return { aim: 'Stage ' + d.st + ' of 4: ' + NAME[d.st], lose: g }; },
      event: function (e) { var me = e.who === 0;
        if (e.e === 'line' && me) { run = { t: false }; d.bump = 0; d.now = 0; } if (e.e === 'bump' && me) d.bump = 1;
        if (e.e === 'turn' && me && D.CARD[e.why] && run) run.t = true;
        if (e.e === 'move' && me && D.CARD[e.why]) { d.walked = (d.walked || 0) + 1; d.now++; if (run && run.t) d.order = 1; if (S.top) { var x = U.act && e.G.suits[0].line[U.act.slot]; if (x && x.st.length > 1) d.w2 = Math.max(d.w2 || 0, x.st.length); } }
        if (e.e === 'put' && me && e.lv > 1) { d.lv2 = 1; d.lvk = e.k; } if ((e.e === 'hit' || e.e === 'trample') && me && d.st === 3) d.felled = (d.felled || 0) + 1; if (e.e === 'kill' && e.gear && !d.gear) d.gear = 1; if (e.e === 'fault' && me && !d.dmg) d.dmg = e.id; if (e.e === 'cover' && me && d.dmgAt === undefined) d.dmgAt = e.slot;
        if (e.e === 'rune' && e.why === 'beetles walk') d.die = e.c; if (e.e === 'shove' && e.whom === 'heart' && me || e.e === 'tow' && e.whom === 'heart' && me) d.push = (d.push || 0) + 1;
        if (e.e === 'heart' && e.n < 0) { d.lost = d.lost || {}; d.lost[e.why] = (d.lost[e.why] || 0) - e.n; } if (e.e === 'new' && d.st === 4) d.came = 1; },
      shown: function () { d.shown = 1; },
      put: function (o, G) { note = ''; if (o.how === 'over') note = 'Another colour throws the old card out. Undo takes it back.'; else if (o.how === 'stack' && !d.said) { d.said = 1; note = 'Same colour on top: level ' + Math.min(3, G.suits[0].line[o.put].st.length + 1) + '.'; } },
      ask: function (q, G, A) { var t = '', s = '', H = q.hand || [], L = mySlots(G), sel = U.sel >= 0 && T().hand(q)[U.sel], pool = q.k === 'pick' ? q.opts.map(function (o) { return o.k; }) : [], got = G.hands[0].concat(L.map(function (x) { return x.k; })), tip = null, one = function (f) { return pool.filter(f)[0]; };
        if (q.k === 'start') t = 'Touch a lit space: your suit starts there.'; if (q.k === 'face' && q.why === 'start') { t = d.st === 4 ? 'Which way do you look first?' : 'It walks the way it looks. Point it into the yard.'; if (d.st === 4) s = 'The heart must go onto the pad marked goal.'; }
        if (q.k === 'pick' && U.sel < 0) { var k = null;
          if (d.st === 1) { if (!got.some(walks) && (k = one(walks))) t = 'Take a card that walks: ' + C(k).name + '.'; else t = 'Take one more card. Any card.'; }
          if (d.st === 2) { var c = !d.lv2 && !G.hands[0].some(function (h) { return L.some(function (x) { return el(x.k) === el(h); }); }) && (one(function (p) { return L.some(function (x) { return x.k === p; }); }) || one(function (p) { return L.some(function (x) { return el(x.k) === el(p); }); })); if (c) { k = c; t = 'Take ' + CN[el(c)] + ': it goes on your ' + C(L.filter(function (x) { return el(x.k) === el(c); })[0].k).name + '.'; } else if (!d.order && !got.some(turns) && (k = one(turns))) t = 'Take a card that turns: ' + C(k).name + '.'; else if (!d.order && !got.some(walks) && (k = one(walks))) t = 'Take a card that walks: ' + C(k).name + '.'; else t = 'Take a card you can use.'; }
          if (d.st === 3) t = G.waves ? 'Take a card. Hits and walking fell beetles.' : 'Take a card. Cards that hit break hearts.'; if (d.st === 4) { t = G.round === 1 ? 'Take a card. You need to walk and to turn.' : 'Take a card.'; s = 'The heart is ' + pl(Math.abs(G.bomb.r - 3) + Math.abs(G.bomb.c - 9), 'space') + ' from the pad.'; if (d.came && !d.runes) note = 'New beetles came out of the free runes. A suit on a rune blocks it.', d.runes = 1; else if (d.gear === 1) { note = '5 beetles make 1 gear. Gears wake up your plans.'; d.gear = 2; } }
          if (k && !d['p' + d.st]) tip = { k: k }; }
        if (q.k === 'pick' && U.sel >= 0 && d.st < 3) d['p' + d.st] = 1;
        if (q.k === 'place' && !U.scrap) { if (U.hold !== null) { if (d.st === 3 && !d.shown) { t = 'Before you lock in: touch Show my line.'; tip = { go: 'Show my line' }; } else t = d.st === 1 ? 'Lock in. Then your line runs.' : ''; }
          else if (!sel) t = d.st === 1 ? 'Touch a card, then a slot. Slot 1 runs first.' : d.st === 2 ? 'Touch a card, then a slot.' : '';
          else { var m = L.filter(function (x) { return el(x.k) === el(sel.k) && x.n < 3; })[0]; if (d.st === 2 && !d.lv2 && m && (sel.k === m.k || H.indexOf(m.k) < 0)) { t = 'Touch slot ' + (m.j + 1) + ': same colour, so level ' + (m.n + 1) + '.'; tip = { slot: m.j }; } else if (d.st === 1) t = C(sel.k).name + ': touch any slot.'; else if (d.st === 2 && !d.order && turns(sel.k)) t = 'Put it in a slot before your walking card.'; else if (d.st === 2 && !d.order && walks(sel.k)) t = L.some(function (x) { return turns(x.k); }) || H.some(turns) ? 'Put it in a slot after your turning card.' : 'Leave a slot free before it: a turning card goes there later.'; } }
        var lastRound = /^Last round/.test(A.sub || ''), picking = q.k === 'pick' || q.k === 'place'; if (t) A.line = t; if (s && !lastRound) A.sub = s; if (note && !sel && picking && !lastRound) A.sub = note; A.tip = tip; },
      turn: function (q) { if (!q) return; var G = U.g.G; if (d.open < d.st) return opening(); if (d.st === 4) { if (q.k === 'pick' && G.round !== d.r) { d.r = G.round; note = ''; T().again(); } return; }
        if (q.k !== 'pick' || G.round === d.r) return; d.r = G.round; note = '';
        if (d.st < 3 && G.waves) { d.r0 = G.round; return closing(['The last glass heart broke early, and the beetles are out. So on to the beetles.', 'Remember: same colour on top is a level more, and a turn belongs before the walk.']); }
        if (d.st === 1 && d.walked) return closing(['Your line ran from slot 1 on, and your suit walked ' + pl(d.walked, 'space') + '. A slot is one order, an empty slot is skipped.', 'Your cards stay where they are.']);
        if (d.st === 2 && (d.lv2 && d.order || G.round - d.r0 > 5)) return closing([d.lvk ? C(d.lvk).name + ' is level 2 now, and it runs every round.' : 'A card on the same colour is one level more.', 'A turn changes where every walk after it goes.'].slice(0, d.order ? 2 : 1));
        if (d.st === 3 && G.waves && !d.told) { d.told = 1; save(); return card({ title: 'What just happened', pic: (d.dmg ? P.dmg(d.dmg) : '') + (d.die ? P.die({ c: d.die }) : '') + P.beetle(), text: [d.dmg ? 'The last heart blew up and hurt every suit. Your damage: <b>' + D.DMG[d.dmg].name + '</b>. ' + (D.DMG[d.dmg].kind === 'fault' || d.dmgAt !== undefined ? 'It covers slot ' + (d.dmgAt + 1) + ' and runs there each round, instead of your card. Scrap a red or a blue card to repair it.' : 'Damage is an odd order for your suit. A red or a blue card, scrapped, repairs what stays.') : 'A beetle beside your suit bites: you draw a damage card, an odd order for your suit.', 'The rune die says which way all beetles walk. In the missions new ones come out of the runes, and a suit on a rune blocks it.'], goal: 'break the hearts, then fell 2 beetles.', btns: [['Go on', function () { T().again(); }]] }); }
        if (d.st === 3 && d.felled > 1 && d.shown) return bye3(); if (d.r0 !== G.round && d.r0 !== undefined) note = missing(G); T().again(); },
      over: function (G) { if (d.st < 4) return bye3(); var w = G.over.win, l = d.lost || {}, b = l.beetles || 0, t = l.trample || 0, face = '<span class="folk">' + G.suits.map(function (s) { return P.face(s.id, { mood: w ? '' : 'hurt' }); }).join('') + '</span>';
        if (w) { prefs.first = true; keepPrefs(); return card({ title: 'First game: finished', pic: face, text: ['The heart stands on the pad after ' + pl(G.round, 'round') + ', with ' + G.bomb.hp + ' left. You moved it ' + pl(d.push || 0, 'time') + ', the team felled ' + pl(G.felled, 'beetle') + '.', 'The journey tells the whole story: ten missions, and a beetle with a crown.'], btns: [['The journey', function () { home(); CCJourney.open(); }], ['Title', home]] }); }
        card({ title: 'The heart burst', pic: face, text: [t > b ? 'It ran over ' + pl(t, 'beetle') + ', and each cost it 1. Clear the way before you push.' : 'Beetles beside it took ' + b + '. Push it on earlier, or hit the beetles beside it.', 'Every cadet bursts a heart or two. The next try has other cards.'], btns: [['Try again', heart], ['Title', home]] }); } };
    function bye3() { closing(['You felled ' + pl(d.felled || 0, 'beetle') + '. A bite is a damage card in your own line, and red or blue cards repair it.', '"Show my line" walks your line in chalk before you lock in. Beetles and partners may still move after it.']); }
    /* the partner in the yard: leaves the hearts and the cards I need to me until stage 3 */
    function choose(g) { var q = g.q; if (d.st > 2) return d.st > 3 ? T().think(g) : CC_AI.choose(g, 'guard', g.G.waves ? 0 : -1); if (q.k === 'pick') { var L = mySlots(g.G), need = L.map(function (x) { return el(x.k); }), i = q.opts.findIndex(function (o) { return need.indexOf(el(o.k)) < 0 && !walks(o.k) && !turns(o.k); }); return i < 0 ? q.opts.length - 1 : i; } return CC_AI.choose(g, 'guard', 0); }
    return X;
  }
  function start() { localStorage.removeItem(KEY); T().start(Object.assign({}, YARD), KEY, first()); }
  function saved() { var s = T().saved(KEY); return s && s.guide ? s.guide : null; }
  function go() { var d = saved(); if (!d) return start(); if (d.open === d.st) d.open = d.st - 1; T().resume(KEY, first(d)); }
  return { card: card, go: go, start: start, saved: saved, prefs: prefs, keepPrefs: keepPrefs, YARD: YARD, HEART: HEART };
})();
