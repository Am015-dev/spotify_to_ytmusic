// first.js: "First game: learn in 4 stages". Stages 1 to 3 are the first rounds of one real cup for two decks, stage 4 is a real table of four from round 6 on. Only the order of the cards is prepared (rig, deal); every rule is the engine's.
(function () { 'use strict';
var E = RCEngine, K = E.K, A = RCArt, C = RCGuide.card, KEY = 'rumpus-cup-first', NAME = ['', 'On the raft', 'New figures', 'Six places', 'A real cup'], AT = ['', 'add up until it is enough', 'one that shares a place, one with an effect', 'throw out until the count is green', 'reach the final and win it'];
var SETS = ['kitchen', 'orchestra', 'toybox', 'attic', 'garden'], FOUR = /*FOUR*/[36,40,52,56,19,23,38,62,33,41]/*END*/, SEED = 11, S0 = function () { return RCGame.S; };
// cards that ask me something in a match: not in the first offers, so that a lesson has no surprise question
var ASKS = /^(peek2|order3|sinkOne|fetch|dropLow|drop2|liftBeginners|liftTwo|liftB|dropTheirs|cut1|cut2)$/;
var id = function (S, c) { return S.G.k[c]; }, me = function (S) { return S.G.p[0]; }, names = function (S) { return RCGame.group(me(S).deck); }, fig = function (i) { return A.fig(i); }, num = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
var OPEN = [null,
  { pic: ['beginner', 'goose', 'captain'], text: ['Two teams, one raft. Whoever stands on it gets knocked into the water.', 'Your team: three Pigs, a Cod, a Goose and the Captain.'], goal: 'add up your cards until they are enough.' },
  { pic: ['regular', 'cymbals', 'turnip'], text: ['New figures join your team. Some have an effect.', 'When it works depends on where they are: attacking, on the raft or on the bench.'], goal: 'take two: one that shares a place, one with an effect.' },
  { pic: ['dumpling', 'moth', 'gnome'], text: ['Your bench has six places. Same name, same place.', 'The seventh name finds no place, and the match is lost.'], goal: 'take new names, then throw out until the count is green.' },
  { pic: ['oven', 'cousin', 'lookout'], text: null, goal: 'reach the final and win it.' }];
var KIND = { atk: 'works while it attacks', raft: 'works while it stands on the raft', bench: 'works from the bench', got: 'works when it takes the raft', loss: 'works when it is knocked off', now: 'works at once when played' };
function pics(L) { return L.map(fig).join(''); }

// put these cards on top of the pile, in this order, by exchanging places inside it
function rig(S, l, want) { var P = S.G.pile[l], top = P.length - 1; want.forEach(function (w) { var i = -1; for (var j = top; j >= 0; j--) if (id(S, P[j]) === w) { i = j; break; } if (i < 0) return; var x = P[i]; P[i] = P[top]; P[top--] = x; }); }
var EASY = { A: ['dumpling', 'triangle', 'rocker', 'gnome', 'moth', 'dishes', 'jackbox', 'pickle', 'toymaker', 'hanger', 'turnip', 'cymbals', 'sprout', 'pepper', 'pages'], B: ['cello', 'pan', 'barrow', 'top', 'chest', 'fork', 'oven', 'can', 'banner', 'trombone', 'cousin', 'sunflower'] };
function fresh(S, l) { var have = {}; names(S).forEach(function (g) { have[g.n] = 1; }); return EASY[l].filter(function (i) { return !have[K[i].name]; }).slice(0, 10); }
function auto(S, level) { // one round of everybody, me too, played at once
  var G = S.G, r = G.round, k = 0; for (var x; (x = RCTeams.next(G, S.ids, level, -1));) E.act(G, x[0], x[1]);
  for (var s; (s = E.toAct(G).find(function (s) { return G.m.some(function (m) { return m.ask && m.seat[m.ask.side] === s; }); })) != null;) E.act(G, s, RCAi.choose(E.view(G, s), level, r * 900 + ++k)); }

function begin(st, n) { var g = { k: 'first', st: st, card: 'open', n: n || 0, told: {} };
  if (st < 4) return RCGame.start({ seats: 2, level: 'easy', seed: SEED, sets: SETS, key: KEY, foe: 'mud', guide: g });
  RCGame.start({ seats: 4, level: 'easy', seed: FOUR[g.n % FOUR.length], sets: SETS, key: KEY, guide: Object.assign(g, { fast: 1 }) }); }
function stage(st) { var S = S0(), g = S.guide; if (st === 4) return begin(4, 0); while (S.G.round < st) auto(S, 'easy'); g.st = st; g.card = 'open'; g.told = {}; RCGame.round(); }
function opening(S) { var g = S.guide, o = OPEN[g.st], t = o.text || ['Every match won brings a trophy, and a trophy brings fans. After round 7 the two teams with the most fans play the final.', 'Five rounds are behind you: you have ' + pl(RCGame.worth(0)[0], 'fan') + '. Three matches to go.'];
  C({ title: 'Stage ' + g.st + ' of 4: ' + NAME[g.st], pic: pics(o.pic), text: t, goal: o.goal, btns: [['Start', function () { g.card = ''; RCGame.save(); if (g.st === 1) RCGame.click(tap('match')); else RCGame.draw(); }], ['I know this', function () { g.st < 4 ? stage(g.st + 1) : full(); }]] }); }
var tap = function (d) { return { target: { closest: function () { return { dataset: { 'do': d } }; } } }; };
function full() { RCTitle.prefs.first = 1; RCTitle.keep(); RCGame.forget(KEY); RCTitle.begin(); }
function home() { RCTitle.open(); }

function closing(S) { var g = S.guide, m = RCGame.match(), T = RCMatch.told(), won = m.seat[m.winner] === 0, ev = m.ev, sd = m.seat.indexOf(0), off = function (s) { return ev.filter(function (e) { return e.e === 'knock' && e.side !== s; }).length; };
  if (!won || g.st === 3 && !g.red) { var lost = !won; return C({ title: lost ? 'Not this time' : 'That fits. One more round', pic: pics(lost ? ['beginner', 'regular'] : ['goose', 'dumpling']), text: lost ? [T.reason, g.st === 3 && m.why === 'bench' ? 'Go back, and throw one name out before the match.' : 'The same round once more?'] : ['You never had more than six names. Now take new names until the count turns red.'], goal: lost ? OPEN[g.st].goal : 'then throw out until it is green.', btns: [[lost ? 'Try this round again' : 'Next round', function () { if (lost) { S.G = JSON.parse(g.snap); } g.card = ''; RCGame.round(); }]] }); }
  var t = g.st === 1 ? ['You win. You knocked them off ' + pl(off(sd), 'time') + ', they got you ' + pl(off(1 - sd), 'time') + '.', '<b>Equal or more</b> knocks them off. Only the <b>last</b> attacker holds the raft. The others go to the <b>bench</b> with it, when it falls.', 'Who has <b>no card left</b> to play loses.'] :
    g.st === 2 ? ['You win the raft again.', '<b>While attacking:</b> only in that attack. <b>On the raft:</b> while it stands there. <b>On the bench:</b> as long as it sits there.', 'Without such a word an effect works at once.'] :
      ['You win. ' + T.reason, '<b>Six names fit.</b> The same name shares its place, so three Pigs need one.', 'You had ' + num[g.red] + ' names. Throwing out is as good as taking.'];
  C({ title: 'Stage ' + g.st + ' done', pic: pics(g.st === 2 ? ['cymbals', 'turnip', 'pages'] : OPEN[g.st].pic), text: t, btns: [['Stage ' + (g.st + 1) + ': ' + NAME[g.st + 1], function () { stage(g.st + 1); }]] }); }
function finish(S) { var G = S.G, p = me(S), won = G.champ === 0, inF = G.final && G.final.indexOf(0) > -1, pos = E.table(G).indexOf(0) + 1, tr = p.won.reduce(function (n, w) { return n + w.f; }, 0);
  var rows = '<table class="gr">' + p.won.map(function (w) { return '<tr><td>Trophy of round ' + w.r + '</td><td>' + w.f + '</td></tr>'; }).join('') + (p.fans ? '<tr><td>Won by your figures</td><td>' + p.fans + '</td></tr>' : '') + '<tr class="s"><td>Your fans, place ' + pos + ' of 4</td><td>' + (tr + p.fans) + '</td></tr></table>';
  RCTitle.prefs.first = 1; RCTitle.keep();
  C({ title: won ? 'Champion! First game finished' : inF ? 'Second place. First game finished' : 'Place ' + pos + '. First game finished', pic: pics(won ? ['captain', 'goose', 'beginner'] : ['beginner', 'regular']), text: [rows, won ? 'Fans brought you into the final, and there you won the cup.' : inF ? 'You were in the final, and lost it. ' + RCMatch.told().reason : 'The best two in fans play the final. Late trophies bring the most.'], btns: (won ? [] : [['Try stage 4 again', function () { begin(4, S.guide.n + 1); }]]).concat([['Play the full game', full], ['Title', function () { RCGame.forget(KEY); home(); }]]) }); }

RCGuide.kinds.first = {
  bar: function (S) { return ['Stage ' + S.guide.st + ' of 4: ' + NAME[S.guide.st], 'Goal: ' + AT[S.guide.st]]; },
  round: function (S) { var g = S.guide, G = S.G; if (g.fast) { delete g.fast; while (G.round < 6) auto(S, 'easy'); }
    if (g.st === 1) { g.snap = JSON.stringify(G); E.act(G, 0, { a: 'pile', l: 'A' }); E.act(G, 0, { a: 'done' }); RCGame.hold(); E.act(G, 0, { a: 'done' }); S.scr = 'rival'; RCGame.save(); RCGame.draw(); RCGame.rivals(); return true; }
    if (g.st === 2) rig(S, 'A', ['regular', 'cymbals', 'turnip', 'pages', 'moth', 'dumpling', 'triangle', 'gnome', 'rocker', 'pickle']); if (g.st === 3) { rig(S, 'A', fresh(S, 'A')); rig(S, 'B', fresh(S, 'B')); } g.snap = JSON.stringify(G); },
  resume: function (S) { var g = S.guide; if (g.card === 'close') { S.scr = 'after'; RCGame.draw(); closing(S); } },
  foe: function (S) { return S.guide.st === 1 || S.guide.st === 3 ? [[1, { a: 'pile', l: 'A' }], [1, { a: 'done' }], [1, { a: 'done' }]] : null; },
  deal: function (S, L) { var g = S.guide; if (g.st === 4) return; var win = function (m) { return m.seat[m.winner] === 0; };
    if (g.st === 1) return RCGuide.deal(S, L, function (m) { var s = m.seat.indexOf(0), mine = m.ev.filter(function (e) { return e.e === 'sum' && e.side === s; }); return win(m) && m.ev.length < 60 && !mine[0].won && mine.filter(function (e) { return e.won; }).length > 2; }, 1500);
    if (names(S).length > 6 && RCGuide.deal(S, L, function (m) { return !win(m) && m.why === 'bench'; }, 400)) return; RCGuide.deal(S, L, win, 1000); },
  // stage 1: I add up myself, three attacks long. Side 0 of X.ev is me
  stop: function (S, X, i) { if (S.guide.st !== 1) return null; var n = 0; for (var k = 0; k < X.ev.length; k++) { var e = X.ev[k]; if (e.side !== 0) continue; if (e.e === 'turn') n++; if (n > 3) return null; if (k > i && (e.e === 'play' && n === 1 && X.ev[k - 1].e === 'turn' || e.e === 'sum')) return k; } return null; },
  wait: function (S, X, k) { var e = X.ev[k]; if (e.e === 'play') return { line: 'The raft holds ' + X.ev[k - 1].need + '. Attack with your top card.', btns: [['Attack', function () { }, 1]] };
    var L = e.cards.map(function (c) { return c.sum; }), sum = L.join(' + ') + (L.length > 1 ? ' = ' + e.got : ''); return { line: L.join(' + ') + ' against ' + e.need + '. Is that enough?', btns: [['One more card', function () { return e.won ? (L.length > 1 ? sum + '. ' : '') + (e.got === e.need ? 'Equal counts too: that is enough.' : e.got + ' is more than ' + e.need + ': enough.') : null; }], ['Enough', function () { return e.won ? null : sum + (L.length > 1 ? '. That is' : ' is') + ' less than ' + e.need + ': one more card.'; }]] }; },
  also: function (S, X, i) { var g = S.guide, e = X.ev[i]; if (g.st === 1 && e.e === 'raft' && e.side === 0 && !g.told.raft) { g.told.raft = 1; return 'The last one holds the raft. The others wait under it.'; } if (g.st === 3 && e.e === 'nobench' && e.side === 0) return 'No seventh place: the match is lost.'; return ''; },
  line: function (S, t) { var g = S.guide, G = S.G, d = me(S).d, n = names(S).length;
    if (S.scr === 'draft' && d) { var got = d.got || [], last = got.length && id(S, got[got.length - 1]), share = function (c) { var N = K[id(S, c)].name; return me(S).deck.filter(function (x) { return K[id(S, x)].name === N; }).length > 1; }, say = last && (share(got[got.length - 1]) ? K[last].name + ' shares a place: still ' + n + ' of 6.' : K[last].on in KIND ? K[last].name + ' ' + KIND[K[last].on] + '.' : K[last].name + ' is plain and strong.');
      if (g.st === 2) { if (d.step === 'pick') return got.length ? say + ' Take one more.' : 'Take one you have already, and one with an effect.'; if (d.step === 'trim' && !S.sel) return got.some(share) && got.some(function (c) { return K[id(S, c)].on; }) ? say + ' Go to the raft.' : 'Undo, and take one that shares a place and one with an effect?'; }
      if (g.st === 3) { if (d.step === 'pile') return 'A: two weaker cards. B: one strong card. Take A now.'; if (d.step === 'pick') return n > 6 ? n + ' names already, and only 6 places.' : 'New names need new places: ' + n + ' of 6 so far.'; if (d.step === 'trim') { if (n > 6) { g.red = Math.max(g.red || 0, n); return n + ' names, 6 places. Throw ' + num[n - 6] + ' out: touch a figure.'; } if (g.red && !S.sel) return n + ' of 6. That fits. To the raft!'; } }
      if (g.st === 4 && d.step === 'pile' && G.round === 6) return 'Two of B, or one strong card of C?'; if (g.st === 4 && d.step === 'pile') return 'The last new cards. This trophy brings the most fans.'; }
    if (S.scr === 'rival' && S.ready && g.st === 4 && !G.final) return 'Your plan names raft and rival. The colour changes nothing.'; if (S.scr === 'cup' && g.st === 4 && !G.final) { var w = RCGame.worth(S.G.p.findIndex(function (p, i) { return i && p.won.length; })); return 'Rivals hide their trophies: ' + w[0] + ' to ' + w[1] + ' means somewhere between.'; }; if (S.scr === 'cup' && g.st === 4) return 'All fans are open now. ' + (G.final.indexOf(0) > -1 ? 'You are in the final.' : 'The best two play the final.'); return t; },
  draw: function (S) { var g = S.guide; if (g.card === 'open' && document.querySelector('#win').hidden) opening(S); document.body.classList.toggle('red', g.st === 3 && S.scr === 'draft' && names(S).length > 6); if (S.scr === 'champ' && g.st === 4 && !g.end) { g.end = 1; setTimeout(function () { if (S0() === S) finish(S); }, 900); } },
  over: function (S) { if (S.guide.st === 4) return false; S.guide.card = 'close'; S.scr = 'after'; RCGame.save(); RCGame.draw(); closing(S); return true; }
};
window.RCFirst = { begin: function () { begin(1, 0); }, go: function () { RCGame.resume(KEY) || begin(1, 0); }, saved: function () { var o = RCGame.saved(KEY); return o && o.guide && !o.guide.end ? o.guide.st : 0; }, tables: function (f) { FOUR = f; }, stage: function (n, i) { begin(n, i); }, SETS: SETS };
})();
