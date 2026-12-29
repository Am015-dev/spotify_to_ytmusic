/* The first game: one real race, one lap against three easy rivals, with the whole table from the first second. Flags on the way part it in four: each part explains one thing when it matters. */
var FIRST = [
  { n: 1, goal: 15,
    say: function (first) { return 'Choose a gear, then lay that many cards. ' + (first ? 'Drive to the yellow flag. A corner costs 1 heat for every speed above its limit.' : 'They add up to your speed.'); },
    done: function (c) { return ['You are past the first corner', c.stats.spins ? 'You spun on the way: the corner cost more heat than you had.' : c.stats.heat ? 'You paid ' + c.stats.heat + ' heat.' : 'You paid no heat.', !c.eng ? 'Your engine is empty: stay within the limits. ' + (c.hand.indexOf('H') >= 0 ? 'Gear 1 or 2 puts the Heat card in your hand back.' : 'When a Heat card comes into your hand, gear 1 or 2 puts it back.') : 'Next: spend heat. Faster than a limit is fine as long as you can pay.']; } },
  { n: 2, goal: 38, at: 16,
    say: function (first, c) { return 'Choose a gear, then lay cards. ' + (!c.eng ? 'No heat left: stay within the limit.' + (c.hand.indexOf('H') >= 0 ? ' Gear 1 or 2 puts your Heat card back.' : '') : first ? 'Drive to the next yellow flag: heat lets you go faster than a limit.' : c.hand.indexOf('H') >= 0 ? (once('H'), 'Gear 1 or 2 puts the heat in your hand back.') : 'Heat is there to be spent.'); },
    done: function (c) { return ['You are through the hairpin', c.stats.spins ? 'A spin costs all your heat and about a turn.' : 'You have paid ' + c.stats.heat + ' heat so far, ' + c.eng + ' are left.', 'Next: slipstream. Stop beside or right behind a car and you may go 2 spaces further.']; } },
  { n: 3, goal: 54, at: 39,
    say: function (first) { return 'Choose a gear, then lay cards. ' + (first ? 'Stop beside or right behind a car: then you may drive 2 further for free.' : gapLine()); },
    done: function (c) { return ['One corner to go', c.stats.slips ? 'You used ' + plural(c.stats.slips, 'slipstream') + '.' : 'No slipstream yet: look where the others stand.', 'Next: the finish. Heat you still have is worth nothing after the line.']; } },
  { n: 4, goal: 0, at: 55,
    say: function (first) { return 'Choose a gear, then lay cards. ' + (first ? 'First over the line wins.' : gapLine()); } }
];
FIRST.forEach(function (s) {
  s.setup = function (G) { if (s.at) G.cars.forEach(function (c, i) { c.pos = s.at + [0, 2, 1, -1][i]; c.spot = 0; c.gear = 2; }); };   /* only when somebody comes back later: the race goes on from this flag */
  s.after = function (G) {   /* called at the end of a round; true = something else is on the screen now */
    var c = G.cars[0], nx = s;
    if (G.over) { lsSet('rr_first', 'done'); UI.stage = null; $('#skipB').hidden = true; showResult(); return true; }
    if (c.fin) return false; while (nx.goal && c.pos >= nx.goal) nx = FIRST[nx.n]; if (nx === s) return false;
    var d = s.done(c); sfx('win'); say(d[0] + '!', 'good');
    sheet('<h2>' + d[0] + '</h2><p>You are ' + ord(rankList(G).indexOf(0) + 1) + ' of ' + G.cars.length + '. ' + d[1] + '</p><p><b>' + d[2] + '</b></p><div class="col"><button class="btn go" id="nextP">Drive on</button></div>', true); $('#nextP').onclick = function () { closeModal(); toStage(nx.n); }; return true;
  };
});
function toStage(n) {   /* the same race goes on, only the words change. After the last part it is an ordinary race */
  UI.stage = FIRST[n - 1] || null; UI.stRound = G.round; lsSet('rr_first', UI.stage ? String(n) : 'done'); $('#skipB').hidden = !UI.stage; MAP.tags = []; buildMap(); planFor(needPlans(G)[0]);
}
function firstAt() { var v = lsGet('rr_first'); return v === 'done' ? 5 : Math.max(1, Math.min(4, +v || 1)); }
function firstGame(n) { var s = FIRST[(n || 1) - 1]; lsSet('rr_first', String(s.n)); startGame({ stage: s, track: 'canyon', laps: 1, hum: 1, opp: 3, diff: 'easy', seed: UI.seedArg != null ? UI.seedArg : undefined }); }
