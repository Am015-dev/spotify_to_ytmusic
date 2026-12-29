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
    sheet('<h2>' + d[0] + '</h2><p>You are ' + ord(rankList(G).indexOf(0) + 1) + ' of ' + G.cars.length + ', ' + (total(G) - c.pos) + ' spaces from the finish. ' + d[1] + '</p><p><b>' + d[2] + '</b></p><div class="col"><button class="btn go" id="nextP">Drive on</button></div>', true); $('#nextP').onclick = function () { closeModal(); toStage(nx.n); }; return true;
  };
});
function toStage(n) {   /* the same race goes on, only the words change. After the last part it is an ordinary race */
  UI.stage = FIRST[n - 1] || null; UI.stRound = G.round; lsSet('rr_first', UI.stage ? String(n) : 'done'); $('#skipB').hidden = !UI.stage; MAP.tags = []; buildMap(); planFor(needPlans(G)[0]);
}
function firstAt() { var v = lsGet('rr_first'); return v === 'done' ? 5 : Math.max(1, Math.min(4, +v || 1)); }
function firstGame(n) { var s = FIRST[(n || 1) - 1]; lsSet('rr_first', String(s.n)); startGame({ stage: s, track: 'canyon', laps: 1, hum: 1, opp: 3, diff: 'easy', seed: UI.seedArg != null ? UI.seedArg : undefined }); }

/* Boost is shown once before it is offered: the engine plays it on a copy of the race, first here on the road ahead, then with too little heat before a corner. Nothing of it counts */
function curtain(t, s) { var e = $('#shown'); if (!e) { $('#mapw').insertAdjacentHTML('beforeend', '<div id="shown"></div>'); e = $('#shown'); } e.innerHTML = '<div><b>' + t + '</b><p>' + s + '</p></div>'; e.className = 'on'; return wait(700 + 260 * (t + ' ' + s).split(' ').length); }
async function showBoost(c) {
  var real = G, tok = UI.rtok, V = JSON.stringify(UI.vis), i = c.i, off = function () { return UI.rtok !== tok; };
  var stand = function (g, vis) { G = window.G = g; UI.vis = vis; G.cars.forEach(function (q) { placeCar(q.i); }); if (window.R3 && R3.cam) R3.cam.H = 0; lookAtMe(true); drawMat({ acts: '' }); drawHand(); ranks(); };
  var top = function (d, x) { [d.deck, d.disc, d.hand].some(function (a) { var j = a.indexOf(x); if (j >= 0) d.deck.push(a.splice(j, 1)[0]); return j >= 0; }); };
  var clear = function (g, vis, p) { g.cars.forEach(function (o, n) { if (n !== i) o.pos = vis[n].p = Math.max(0, p - 14 - n * 2); }); };
  var act = async function (title, text, card, spin) {
    await curtain(title, text); if (off()) return; var g = JSON.parse(JSON.stringify(real)), d = g.cars[i], vis = JSON.parse(V);
    if (!spin && nextCorner(d.pos).d < 8) { var C = T(g).list, w = 0; C.forEach(function (q, n) { if (n && q.idx - C[n - 1].idx > w) { w = q.idx - C[n - 1].idx; d.pos = C[n - 1].idx + 1; } }); vis[i].p = d.pos; d.pl2.from = d.pos - d.pl2.speed; clear(g, vis, d.pos); }   /* no room here: shown on the longest straight */
    if (spin) { var L = T(g).list, k = L.filter(function (q) { return q.idx > d.pos; })[0] || L[L.length - 1], lim = climit(g, k.limit); clear(g, vis, k.idx); d.pos = k.idx - 2; d.pl2.from = d.pos - lim; d.pl2.speed = lim; while (d.eng > 1) { d.eng--; d.disc.push('H'); }
      vis[i].p = d.pos; vis[i].cards = lim > 4 ? [{ x: '4', v: 4 }, { x: String(lim - 4), v: lim - 4 }] : [{ x: String(lim), v: lim }]; }
    vis[i].eng = d.eng; vis[i].sp = d.pl2.speed; top(d, card); vis[i].deck = d.deck.length; stand(g, vis); $('#shown').className = 'act'; say(spin ? 'Limit ' + lim + ', speed ' + lim + ', 1 heat left.' : 'Speed ' + d.pl2.speed + '. Now Boost.'); UI.hurry = false; g.pend = { t: 'react', car: i, opts: [], end: true }; await wait(700); if (off()) return;
    var ev = fullDo(g, 'boost'); if (spin && g.pend) { ev = ev.concat(fullDo(g, 'end')); if (g.pend && g.pend.t === 'slip') ev = ev.concat(fullSlip(g, 0)); }
    await playEvents(ev.filter(function (e) { return /^(boost|move|spin)$/.test(e.t); }), off); if (!off()) await wait(700);
  };
  UI.shown = true; setTags([]); once('boost'); UI.newAt = { G: G, r: G.round };
  await act('New: Boost', '1 heat turns over one more card. Watch, this does not count.', '3'); if (!off()) await act('The same before a corner', 'Only 1 heat left.', '4', true);
  UI.shown = false; if (off()) { if ($('#shown')) $('#shown').remove(); return; }
  await curtain('Your turn', boostCost(c, 1).spin ? 'You may boost now. The button says when you would spin.' : 'You may boost now. The corner is far enough away.'); if (off()) return; stand(real, JSON.parse(V)); say(''); setTags([]); $('#shown').remove(); UI.hurry = false;
}
