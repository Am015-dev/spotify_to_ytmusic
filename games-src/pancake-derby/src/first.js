// first.js: the first game (PDF): one real, whole game against easy rivals. Each leg is a stage and explains one thing; every action is free from the first turn.
// The dice are fixed by the seed, so that riders, waffles and five legs are sure to come. Bets change no dice.
window.PDF = (function () { 'use strict';
  var W = PDW, KEY = 'pancake-derby-first', SEED = 2150, st = 0;
  var nap = function (t) { return '<div class="nap">' + t + '</div>'; }, row = function (p, t) { return '<div class="pic">' + p + '</div><p>' + t + '</p>'; };
  var S = [null,
    { t: 'Bet on this leg', b: function () { return row(W.img(3), '<b>Most coins win.</b> A leg is five runs: five of the six dice leave the cup.') + row('<span class="tk" style="background:' + W.RACER[3].c + ';font-size:26px;height:44px;min-width:40px">5</span>', '<b>Bet on the pancake</b> you think leads then: +5 for the first bet on it, then 3, 2, 2.') + row('<i class="c1" style="font-size:40px"></i>', '<b>Or shake the cup:</b> one runs. Your coin comes when the leg ends.') + row('<div class="stack">' + W.img(4) + W.img(1) + '</div>', '<b>In a stack the top one leads</b>, and rides along when one below runs. Waffles run backwards.'); }, tip: 'Early bets pay more. Late ones are safer.', know: 'Bets on the leader pay. Second place pays 1, others cost 1.' },
    { t: 'Riders and waffles', b: function () { return row('<div class="stack">' + W.img(4) + W.img(1) + '</div>', '<b>Who lies on top rides along</b>, and counts as ahead of those below.') + row(W.img(5), '<b>The waffles</b>, dark Cocoa and light Butter, share one die and carry riders <b>back</b>. If only one of them has riders, that one always runs. Nobody bets on them.'); }, tip: 'A rider moves when anybody below it moves.', know: 'Riders move for free. A waffle can carry the leader back.' },
    { t: 'Your napkin', b: function () { return row(nap('+1'), '<b>Syrup side:</b> who stops on it slides one further.') + row(nap('\u22121'), '<b>Crumbs side:</b> one back, and underneath the others. For a waffle both are the other way round.') + row('<i class="c1" style="font-size:40px"></i>', 'Either way <b>you get 1 coin</b> each time.'); }, tip: 'Lay it 1 to 3 slices in front of a runner.', know: 'A napkin pays 1 coin a hit and moves the race your way.' },
    { t: 'The whole race', b: function () { return row(W.img(2), 'The race ends when one pancake crosses the finish after 16.') + row('<span class="tk" style="background:#0f716d;font-size:26px;height:44px;min-width:40px">8</span>', '<b>Race bet:</b> lay a finish card on who will be first, or last, of all. The first right card laid pays 8, the next 5, 3, 2, then 1. Wrong: \u22121.'); }, tip: 'Race bets stay hidden until the finish.', know: 'The earlier a right race bet lies, the more it pays.' }];
  async function stage(n) { n = Math.min(4, n); if (n <= st) return; st = n; var a = await PDC.win({ k: 'Stage ' + n + ' of 4', t: S[n].t, b: '<div class="lsn">' + S[n].b() + '</div>', f: [['go', 'Play this leg'], ['know', 'I know this']] }); if (a === 'know') { finished(); PDT.begin(); } return a; }
  // a move touched before its stage: its card comes at the first touch
  var early = {}; async function before(a) { var n = a === 'napkin' ? 3 : 4; if (st >= n || early[n]) return; early[n] = 1; await PDC.win({ k: 'You are early: this is stage ' + n, t: S[n].t, b: '<div class="lsn">' + S[n].b() + '</div>', f: [['go', 'Try it']] }); }
  function finished() { try { localStorage.setItem(KEY, '1'); } catch (e) { } }
  return {
    skip: function () { return st < 3 ? 'napkin bet' : st < 4 ? 'bet' : ''; },   // the rivals wait with what is not explained yet; I am free from the first turn
    before: before, begin: function () { st = 0; early = {}; PDG.begin({ seats: 4, level: 'easy', seed: SEED, first: 1 }); }, stage: stage, finished: finished, fresh: function () { st = 0; },
    now: function () { return st ? '<p><b>Stage ' + st + ' of 4: ' + S[st].t + '.</b> ' + S[st].know + ' ' + S[st].tip + '</p>' : ''; },
    done: function () { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  };
})();
