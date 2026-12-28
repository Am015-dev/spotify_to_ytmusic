// first.js: the first game (PDF): one real, whole game against easy rivals. Each leg is a stage and explains one thing; every action is free from the first turn.
// The dice are fixed by the seed, so that riders, waffles and five legs are sure to come. Bets change no dice.
window.PDF = (function () { 'use strict';
  var W = PDW, $ = function (s) { return document.querySelector(s); }, KEY = 'pancake-derby-first', SEED = 2150, st = 0, acts = 0;
  var nap = function (t) { return '<div class="nap">' + t + '</div>'; }, row = function (p, t) { return '<div class="pic">' + p + '</div><p>' + t + '</p>'; };
  var S = [null,
    { t: 'Bet on this leg', b: function () { return row(W.img(3), '<b>Most coins win.</b> A leg lasts until five dice are out of the cup.') + row('<span class="tk" style="background:' + W.RACER[3].c + ';font-size:26px;height:44px;min-width:40px">5</span>', '<b>Take a ticket</b> for the pancake you think leads then: 5 coins for the first who bets on it.') + row('<i class="c1" style="font-size:40px"></i>', '<b>Or shake the cup:</b> one pancake runs, and you get 1 coin.'); }, tip: 'Early tickets pay more. Late ones are safer.', know: 'A ticket pays if its pancake leads. Second place pays 1, others cost 1.' },
    { t: 'Riders and waffles', b: function () { return row('<div class="stack">' + W.img(4) + W.img(1) + '</div>', '<b>Who lies on top rides along</b>, and counts as ahead of those below.') + row(W.img(5), '<b>Waffles run backwards</b> and carry their riders back with them.'); }, tip: 'A rider moves when anybody below it moves.', know: 'Riders move for free. A waffle can carry the leader back.' },
    { t: 'Your napkin', b: function () { return row(nap('+1'), '<b>Syrup side:</b> who stops on it slides one further.') + row(nap('\u22121'), '<b>Crumbs side:</b> one back, and underneath the others.') + row('<i class="c1" style="font-size:40px"></i>', 'Either way <b>you get 1 coin</b> each time.'); }, tip: 'A napkin 1 to 3 slices ahead is hit most.', know: 'A napkin pays 1 coin a hit and moves the race your way.' },
    { t: 'The whole race', b: function () { return row(W.img(2), 'The race ends when one pancake crosses the finish after 16.') + row('<span class="tk" style="background:#0f716d;font-size:26px;height:44px;min-width:40px">8</span>', '<b>Race bet:</b> lay a finish card on who will be first, or last, of all. Right cards pay 8, 5, 3, 2 in order. Wrong: \u22121.'); }, tip: 'Race bets stay hidden until the finish.', know: 'The earlier a right race bet lies, the more it pays.' }];
  async function stage(n) { n = Math.min(4, n); if (n <= st) return bar(); st = n; acts = 0; bar(); var a = await PDC.win({ k: 'Stage ' + n + ' of 4', t: S[n].t, b: '<div class="lsn">' + S[n].b() + '</div>', f: [['go', 'Play this leg']] }); return a; }
  function bar() { $('#bar').hidden = false; $('#bar b').textContent = 'Stage ' + st + ' of 4: ' + S[st].t; }
  function finished() { try { localStorage.setItem(KEY, '1'); } catch (e) { } $('#bar').hidden = true; }
  return {
    begin: function () { st = 0; PDG.begin({ seats: 4, level: 'easy', seed: SEED, first: 1 }); }, stage: stage, finished: finished, fresh: function () { st = 0; },
    tip: function () { return acts++ === 0 ? S[st].tip : ''; },
    count: function (ev, over) { return { k: 'Stage ' + st + ' of 4', more: '<p><b>You know now:</b> ' + S[st].know + '</p>' }; },
    done: function () { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  };
})();
