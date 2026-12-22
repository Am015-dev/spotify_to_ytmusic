/* The first game: one drive in four parts. What a part does not use yet is not on the table. */
var FIRST = [
  { n: 1, hide: { heat: 1, boost: 1, slip: 1, disc: 1 }, opp: 1, track: 'canyon',
    say: function (r) { return r === 1 ? 'Drive to the flag behind the corner. Choose a gear, lay that many cards.' : 'Your cards add up to your speed. Corners have a limit.'; },
    setup: function (G) { solo(G); deal(G, G.cars[0], ['1', '2', '3', '4', '2', '3', '1'], 0); this.goal = 15; },
    done: function (G) { return ['You reached the flag', 'It took ' + plural(G.round - 1, 'turn') + (G.cars[0].stats.spins ? ', with ' + plural(G.cars[0].stats.spins, 'spin') + '.' : ' and you never drove too fast.'), 'Next: heat. It lets you drive faster than the limit.']; } },
  { n: 2, hide: { boost: 1, slip: 1, disc: 1 }, opp: 1, track: 'canyon',
    say: function (r) { return r === 1 ? 'Too fast in a corner? Pay 1 heat per point over.' : G.cars[0].hand.indexOf('H') >= 0 ? 'Heat in your hand is dead. Gear 1 or 2 puts it back.' : 'Heat is there to be spent. Can you go faster?'; },
    setup: function (G) { solo(G); var c = G.cars[0]; c.pos = 27; c.gear = 2; deal(G, c, ['4', '3', 'H', '2', '4', '1', '3'], 5); this.goal = 52; },
    done: function (G) { var s = G.cars[0].stats; return ['You reached the flag', s.spins ? 'You spun: there was not enough heat to pay.' : s.heat ? 'You paid ' + s.heat + ' heat to go faster.' : 'You saved all your heat. Spending some is faster.', 'Next: two rivals, their slipstream, and the boost.']; } },
  { n: 3, hide: { disc: 1 }, opp: 2, track: 'canyon',
    say: function (r) { return r === 1 ? 'Kit and Juno race you to the finish line.' : gapLine() + ' Stop right behind a car to slipstream.'; },
    setup: function (G) { G.noAdr = true; ['Kit Marlow', 'Juno Vega'].forEach(function (n, k) { G.cars[k + 1].name = n; }); G.cars.forEach(function (c, i) { c.pos = i < 2 ? 38 : 37; c.spot = i % 2; c.gear = 2; deal(G, c, null, 6); }); this.goal = 0; },
    done: function (G) { var k = rankList(G).indexOf(0) + 1; return ['You finished ' + ord(k), k === 1 ? 'You were first over the line.' : G.cars[0].eng > 1 ? 'You still had ' + G.cars[0].eng + ' heat. It is worth nothing after the line.' : 'A close race. Every slipstream counts.', 'Next: your first race. Three rivals, all cards, one whole lap.']; } },
  { n: 4, hide: {}, opp: 3, track: 'canyon', sup: true,
    say: function (r) { return r === 1 ? 'One lap, first over the line. New: 0, 5 and Stress cards.' : gapLine() + ' ' + (newRule(G.cars[0]) || 'Choose your gear.'); }, setup: function () { this.goal = 0; } }
];
function noStress(c) { c.hand = c.hand.filter(function (x) { return x !== 'X'; }); c.deck = c.deck.filter(function (x) { return x !== 'X'; }); c.disc = c.disc.filter(function (x) { return x !== 'X'; }); draw(G, c, HAND); }
function solo(G) { G.cars.length = 1; G.cars[0].spot = 0; }
function deal(G, c, hand, eng) {   /* only speed cards and heat; the given hand first */
  var d = []; ['1', '2', '3', '4'].forEach(function (x) { d.push(x, x, x); }); for (var k = eng; k < ENGINE0 && eng; k++) d.push('H');
  c.hand = []; (hand || []).forEach(function (x) { var j = d.indexOf(x); if (j >= 0) c.hand.push(d.splice(j, 1)[0]); }); c.eng = eng; c.disc = []; c.deck = shuffle(G, d); draw(G, c, HAND);
}
FIRST.forEach(function (s) {
  s.after = function (G) {   /* called at the end of a round; true = this part is over */
    var c = G.cars[0]; if (s.hide.heat) { noStress(c); visSync(0); }
    if (s.n === 4) { if (!G.over) return false; lsSet('rr_first', 'done'); UI.stage = null; $('#skipB').hidden = true; showResult(); return true; }
    if (!(s.goal ? c.pos >= s.goal : c.fin || G.over)) return false;
    var d = s.done(G); lsSet('rr_first', String(s.n + 1)); sfx('win'); say(d[0] + '!', 'good');
    sheet('<h2>' + d[0] + '</h2><p>' + d[1] + '</p><p><b>' + d[2] + '</b></p><div class="col"><button class="btn go" id="nextP">Go on</button></div>', true); $('#nextP').onclick = function () { firstGame(s.n + 1); }; return true;
  };
});
function firstAt() { var v = lsGet('rr_first'); return v === 'done' ? 5 : Math.max(1, Math.min(4, +v || 1)); }
function firstGame(n) { var s = FIRST[(n || 1) - 1]; if (!s) { lsSet('rr_first', 'done'); return showTitle(); } lsSet('rr_first', String(s.n)); startGame({ stage: s, track: s.track, laps: 1, hum: 1, opp: s.opp, diff: 'easy', sup: !!s.sup, seed: UI.seedArg != null ? UI.seedArg : undefined }); }
