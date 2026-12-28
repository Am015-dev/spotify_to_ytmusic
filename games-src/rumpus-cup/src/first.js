// first.js: "First game: learn in 4 stages". One real cup for four decks. Stage 1, 2 and 3 are its rounds 1, 2 and 3, every one whole: rival, five cards, throwing out, match, trophy. Round 4 is played for the learner, stage 4 goes from round 5 to the final. Only the order of the cards is prepared (rig, deal); every rule is the engine's.
(function () { 'use strict';
var E = RCEngine, K = E.K, A = RCArt, C = RCGuide.card, KEY = 'rumpus-cup-first', NAME = ['', 'One whole round', 'Effects', 'Six places', 'To the final'];
var SETS = ['kitchen', 'orchestra', 'toybox', 'attic', 'garden'], SEED = 11, S0 = function () { return RCGame.S; };
// cards that ask me something in a match: not in the first offers, so that a lesson has no surprise question
var ASKS = /^(peek2|order3|sinkOne|fetch|dropLow|drop2|liftBeginners|liftTwo|liftB|dropTheirs|cut1|cut2)$/;
var id = function (S, c) { return S.G.k[c]; }, me = function (S) { return S.G.p[0]; }, names = function (S) { return RCGame.group(me(S).deck); }, fig = function (i) { return A.fig(i); }, num = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
var OPEN = [null,
  { pic: null, text: ['Win matches and get their trophies: they bring fans. After 7 rounds the two teams with the most fans play the final for the cup.'], goal: 'choose cards that beat your first rival.' },
  { pic: ['regular', 'cymbals', 'turnip'], text: ['Some cards have an effect. It works in one place: attacking, on the raft or on the bench.'], goal: 'take a card with an effect.' },
  { pic: ['dumpling', 'moth', 'gnome'], text: ['Your bench has six places, and the same name shares one. A seventh name finds no place: the match is lost.'], goal: 'take new names, then throw out until six are left.' },
  { pic: ['oven', 'cousin', 'lookout'], text: null, goal: 'be among the best two after round 7, then win the final.' }];
var KIND = { atk: 'works while it attacks', raft: 'works while it stands on the raft', bench: 'works from the bench', got: 'works when it takes the raft', loss: 'works when it is knocked off', now: 'works at once when played' };
function pics(L) { return L.map(fig).join(''); }

// put these cards on top of the pile, in this order, by exchanging places inside it
function rig(S, l, want) { var P = S.G.pile[l], top = P.length - 1; want.forEach(function (w) { var i = -1; for (var j = top; j >= 0; j--) if (id(S, P[j]) === w) { i = j; break; } if (i < 0) return; var x = P[i]; P[i] = P[top]; P[top--] = x; }); }
var EASY = { A: ['dumpling', 'triangle', 'rocker', 'gnome', 'moth', 'dishes', 'jackbox', 'pickle', 'toymaker', 'hanger', 'turnip', 'cymbals', 'sprout', 'pepper', 'pages'], B: ['cello', 'pan', 'barrow', 'top', 'chest', 'fork', 'oven', 'can', 'banner', 'trombone', 'cousin', 'sunflower'] };
function fresh(S, l) { var have = {}; names(S).forEach(function (g) { have[g.n] = 1; }); return EASY[l].filter(function (i) { return !have[K[i].name]; }).slice(0, 10); }
function auto(S, level) { // one round of everybody, me too, played at once
  var G = S.G, r = G.round, k = 0; for (var x; (x = RCTeams.next(G, S.ids, level, -1));) E.act(G, x[0], x[1]);
  for (var s; (s = E.toAct(G).find(function (s) { return G.m.some(function (m) { return m.ask && m.seat[m.ask.side] === s; }); })) != null;) E.act(G, s, RCAi.choose(E.view(G, s), level, r * 900 + ++k)); }

function begin(st) { RCGame.start({ seats: 4, level: 'easy', seed: SEED, sets: SETS, key: KEY, guide: { k: 'first', st: st, card: 'open', told: {}, fast: st > 1 } }); }
function forward(S, st) { while (S.G.round < (st === 4 ? 5 : st)) { RCGame.see(); auto(S, 'easy'); } }
function stage(st) { var S = S0(), g = S.guide; forward(S, st); g.st = st; g.card = 'open'; g.told = {}; g.red = 0; if (st === 4) g.late = JSON.stringify([S.G, S.seen]); RCGame.round(); }
function again() { var S = S0(), g = S.guide, o = JSON.parse(g.late); S.G = o[0]; S.seen = o[1]; g.n = (g.n || 0) + 1; S.G.rng = S.G.rng + g.n * 7919 | 0; g.end = 0; S.done = false; g.card = ''; RCGame.round(); }
function opening(S) { var g = S.guide, o = OPEN[g.st], w = me(S).won, t = o.text || ['You have ' + pl(RCGame.worth(0)[0], 'fan') + '. Round 4 was played for you: ' + (w.some(function (x) { return x.r === 4; }) ? 'won.' : 'lost.') + ' Now the big trophies come.'];
  C({ title: g.st === 1 ? 'The aim' : 'Stage ' + g.st + ' of 4: ' + NAME[g.st], pic: g.st === 1 ? RCAim.strip() : pics(o.pic), text: t, goal: o.goal, btns: [[g.st === 1 ? 'Meet my first rival' : 'Start', function () { g.card = ''; RCGame.save(); RCGame.draw(); }], ['I know this', function () { g.st < 4 ? stage(g.st + 1) : full(); }]] }); }
function full() { RCTitle.prefs.first = 1; RCTitle.keep(); RCGame.forget(KEY); RCTitle.begin(); }
function home() { RCTitle.open(); }

// which of my cards turned the match: a new one first, by how many it knocked off or how many cards it cost them
function hero(S, M) { var best = function (L) { return L.filter(function (n) { return M[n] && (M[n].k || M[n].h > 1); }).sort(function (a, b) { return M[b].k * 2 + M[b].h - M[a].k * 2 - M[a].h; })[0]; }, n = best((S.guide.got || []).map(function (i) { return K[i].name; })) || best(Object.keys(M)); return n && { n: n, id: names(S).concat([]).filter(function (g) { return g.n === n; }).map(function (g) { return g.id; })[0], m: M[n] }; }
function turned(S, T) { var h = hero(S, T.marks); return h && h.id ? { pic: [h.id], t: 'Your <b>' + h.n + '</b> turned it: it ' + [h.m.k ? 'knocked a rival off' : '', h.m.h > 1 ? 'they needed ' + h.m.h + ' cards to push it off' : ''].filter(Boolean).join(', and ').replace(/^they/, 'made it hard: they') + '.' } : { pic: ['goose', 'captain'], t: T.reason }; }
function closing(S) { var g = S.guide, m = RCGame.match(), T = RCMatch.told(), won = m.seat[m.winner] === 0, weak = names(S).filter(function (x) { return T.idle.indexOf(x.n) > -1; }).map(function (x) { return x.id; });
  if (!won || g.st === 3 && !g.red) { var lost = !won; return C({ title: lost ? 'You lost. Round ' + g.st + ' once more' : 'That fits. One more round', pic: pics(lost ? weak.length ? weak : ['beginner', 'regular'] : ['goose', 'dumpling']), text: lost ? [T.reason, T.tip] : ['You never had more than six names. Now take new names until the count turns red.'], goal: lost ? null : 'then throw out until it is green.', btns: [[lost ? 'Choose again for round ' + g.st : 'Next round', function () { if (lost) { S.G = JSON.parse(g.snap); g.n = (g.n || 0) + 1; S.G.rng = S.G.rng + g.n * 104729 | 0; } g.card = ''; RCGame.round(); }]] }); }
  var h = turned(S, T), t = T.short.replace(/^Won: (.)/, function (_, c) { return 'You won: ' + c; });
  C({ title: 'Match won', pic: pics(h.pic) + '<span class="wonc">' + A.cup(m.cup) + '<b>+' + pl(m.cup, 'fan') + '</b><small>You have ' + RCGame.worth(0)[0] + '</small></span>', text: [t, h.t], btns: [[g.st < 3 ? 'Go on: round ' + (g.st + 1) : 'Go on: the big trophies', function () { stage(g.st + 1); }]] }); }
function finish(S) { var G = S.G, p = me(S), won = G.champ === 0, inF = G.final && G.final.indexOf(0) > -1, pos = E.table(G).indexOf(0) + 1, tr = p.won.reduce(function (n, w) { return n + w.f; }, 0);
  var rows = '<table class="gr">' + p.won.map(function (w) { return '<tr><td>Trophy of round ' + w.r + '</td><td>' + w.f + '</td></tr>'; }).join('') + (p.fans ? '<tr><td>Won by your figures</td><td>' + p.fans + '</td></tr>' : '') + '<tr class="s"><td>Your fans, place ' + pos + ' of 4</td><td>' + (tr + p.fans) + '</td></tr></table>';
  RCTitle.prefs.first = 1; RCTitle.keep();
  C({ title: won ? 'Champion! First game finished' : inF ? 'Second place. First game finished' : 'Place ' + pos + '. First game finished', pic: pics(won ? ['captain', 'goose', 'beginner'] : ['beginner', 'regular']), text: [rows, won ? 'Fans brought you into the final, and there you won the cup.' : inF ? 'You were in the final. ' + RCMatch.told().reason : 'The best two in fans play the final. Late trophies bring the most.'], btns: (won ? [] : [['Play from round 5 again', again]]).concat([['Play the full game', full], ['Title', function () { RCGame.forget(KEY); home(); }]]) }); }

RCGuide.kinds.first = {
  round: function (S) { var g = S.guide, G = S.G; if (g.fast) { g.fast = false; forward(S, g.st); if (g.st === 4) g.late = JSON.stringify([G, S.seen]); }
    if (g.st === 1) rig(S, 'A', ['regular', 'dumpling', 'regular', 'gnome', 'regular', 'triangle', 'moth', 'rocker']);
    if (g.st === 2) rig(S, 'A', ['regular', 'cymbals', 'turnip', 'pages', 'moth', 'dumpling', 'triangle', 'gnome', 'rocker', 'pickle']); if (g.st === 3) { rig(S, 'A', fresh(S, 'A')); rig(S, 'B', fresh(S, 'B')); } g.snap = JSON.stringify(G); },
  resume: function (S) { var g = S.guide; if (g.card === 'close') { S.scr = 'after'; RCGame.draw(); closing(S); } },
  deal: function (S, L) { var g = S.guide, d = me(S).d; if (g.st === 4) return; g.got = (d && d.got || []).map(function (c) { return id(S, c); }); var win = function (m) { return m.seat[m.winner] === 0; };
    if (g.st === 1) { if (!g.got.some(function (i) { return K[i].p > 2; })) return; // weak cards get the plain shuffle: the choice decides
      return RCGuide.deal(S, L, function (m, Z) { if (!win(m) || m.ev.length > 70) return false; var M = RCTale.marks(RCTale.flip(m.ev, m.seat.indexOf(0)), function (c) { return Z.k[c]; }); return g.got.some(function (i) { return M[i] && M[i].k && M[i].h > 1; }); }, 600); }
    if (g.st === 3 && names(S).length > 6 && RCGuide.deal(S, L, function (m) { return !win(m) && m.why === 'bench'; }, 400)) return; RCGuide.deal(S, L, win, 600); },
  also: function (S, X, i) { var g = S.guide, e = X.ev[i]; if (g.st === 1 && !i) return 'The match plays itself. Watch your team!'; if (g.st === 1 && e.e === 'sum' && e.side === 0 && e.won && e.got === e.need && !g.told.eq) { g.told.eq = 1; return 'Equal is enough!'; } if (g.st === 1 && e.e === 'raft' && e.side === 0 && !g.told.raft) { g.told.raft = 1; return 'The last one holds the raft. The others lie under it.'; } if (g.st === 3 && e.e === 'nobench' && e.side === 0) return 'No seventh place: the match is lost.'; return ''; },
  line: function (S, t) { var g = S.guide, G = S.G, d = me(S).d, n = names(S).length;
    if (S.scr === 'draft' && d) { var got = d.got || [], last = got.length && id(S, got[got.length - 1]), share = function (c) { var N = K[id(S, c)].name; return me(S).deck.filter(function (x) { return K[id(S, x)].name === N; }).length > 1; }, say = last && (share(got[got.length - 1]) ? K[last].name + ' shares a bench place: still ' + n + ' of 6.' : K[last].on in KIND ? K[last].name + ' ' + KIND[K[last].on] + '.' : K[last].name + ' is plain and strong.');
      if (g.st === 1) { if (d.step === 'pile') return 'Your first rival. Draw five cards, keep two!'; if (d.step === 'pick') return S.look != null ? t : got.length ? 'Good. Take one more.' : 'Which two beat their cards? Touch one.'; if (d.step === 'trim' && !S.sel) return (d.out || []).length ? 'Ready? The match then plays itself.' : 'Pigs are weak. Touch one to throw it out, or go to the raft.'; }
      if (g.st === 2) { if (d.step === 'pick' && S.look != null) return t; if (d.step === 'pick') return got.length ? say + ' Take one more.' : 'Take a card with an effect. Read where it works.'; if (d.step === 'trim' && !S.sel) return got.some(function (c) { return K[id(S, c)].on; }) ? 'Throw out what is weak, then to the raft.' : 'No effect taken. Undo, or go to the raft.'; }
      if (g.st === 3) { if (d.step === 'pick' && S.look != null) return t; if (d.step === 'pile') return 'A: two weaker cards. B: one strong card. Take A now.'; if (d.step === 'pick') return n > 6 ? n + ' names already, and only 6 places.' : 'New names need new places: ' + n + ' of 6 so far.'; if (d.step === 'trim') { if (n > 6) { g.red = Math.max(g.red || 0, n); return n + ' names, 6 places. Throw ' + num[n - 6] + ' out: touch a card.'; } if (g.red && !S.sel) return n + ' of 6. That fits. To the raft!'; } }
      if (g.st === 4 && d.step === 'pile' && G.round === 6) return 'Two from pile B, or one strong one from pile C?'; if (g.st === 4 && d.step === 'pile' && G.round === 7) return 'The last new cards. This trophy brings the most fans.'; }
    if (S.scr === 'cup' && g.st === 4) return 'All fans are open now. ' + (G.final.indexOf(0) > -1 ? 'You are in the final.' : 'The best two play the final.'); return t; },
  draw: function (S) { var g = S.guide; if (g.card === 'open' && document.querySelector('#win').hidden) opening(S); document.body.classList.toggle('red', g.st === 3 && S.scr === 'draft' && names(S).length > 6); if (S.scr === 'champ' && g.st === 4 && !g.end) { g.end = 1; setTimeout(function () { if (S0() === S) finish(S); }, 900); } },
  over: function (S) { if (S.guide.st === 4) return false; S.guide.card = 'close'; S.scr = 'after'; RCGame.save(); RCGame.draw(); closing(S); return true; }
};
window.RCFirst = { begin: function () { begin(1); }, go: function () { RCGame.resume(KEY) || begin(1); }, saved: function () { var o = RCGame.saved(KEY); return o && o.guide && !o.guide.end ? o.guide.st : 0; }, stage: function (n) { begin(n); }, SETS: SETS };
})();
