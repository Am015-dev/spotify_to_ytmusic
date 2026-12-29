/* The first game: one real race, one lap against three easy rivals, with the whole table from the first second. Flags on the way part it in four: each part explains one thing when it matters. */
var FIRST = [
  { n: 1, goal: 15,
    say: function (first, c) { return 'Choose a gear, then lay that many cards. ' + (first ? 'Pass the corner, to the yellow flag ' + (15 - c.pos) + ' ahead. Each speed above the limit costs 1 heat.' : 'They add up to your speed.'); },
    done: function (c) { return ['You are past the first corner', c.stats.spins ? 'You spun on the way: the corner cost more heat than you had.' : c.stats.heat ? 'You have paid ' + c.stats.heat + ' heat so far, ' + c.eng + ' are left.' : 'You paid no heat.', !c.eng ? 'Your engine is empty: stay within the limits. ' + (c.hand.indexOf('H') >= 0 ? 'Gear 1 or 2 puts the Heat card in your hand back.' : 'When a Heat card comes into your hand, gear 1 or 2 puts it back.') : 'Next: spend heat. Faster than a limit is fine as long as you can pay. If you cannot, you spin.']; } },
  { n: 2, goal: 38, at: 16,
    say: function (first, c) { return 'Choose a gear, then lay cards. ' + (!c.eng ? 'No heat left: stay within the limit.' + (c.hand.indexOf('H') >= 0 ? ' Gear 1 or 2 puts your Heat card back.' : '') : first ? 'Drive to the next yellow flag: heat lets you go faster than a limit.' : c.hand.indexOf('H') >= 0 ? (once('H'), heatHere(c)) : 'Heat is there to be spent.'); },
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
    var up = curtain(title, text); await wait(300); if (off()) return; var g = JSON.parse(JSON.stringify(real)), d = g.cars[i], vis = JSON.parse(V);
    if (!spin) { var w = 1e9, tk = T(g), at = d.pos; for (var p = 4; p < tk.N - 9; p++) { var b = 0; for (var q = 1; q < 9; q++) b += Math.abs(Math.sin(tk.at((p + q) * tk.seg).a - tk.at((p + q - 1) * tk.seg).a)); if (nextCorner(p).d > 8 && b < w) { w = b; at = p; } } d.pos = vis[i].p = at; d.pl2.from = at - d.pl2.speed; clear(g, vis, at); }   /* always on the straightest piece, so that the two cases do not look alike */
    if (spin) { var L = T(g).list, k = L.filter(function (q) { return q.idx > d.pos; })[0] || L[L.length - 1], lim = climit(g, k.limit); clear(g, vis, k.idx); d.pos = k.idx - 2; d.pl2.from = d.pos - lim; d.pl2.speed = lim; while (d.eng > 1) { d.eng--; d.disc.push('H'); }
      vis[i].p = d.pos; vis[i].cards = lim > 4 ? [{ x: '4', v: 4 }, { x: String(lim - 4), v: lim - 4 }] : [{ x: String(lim), v: lim }]; }
    vis[i].eng = d.eng; vis[i].sp = d.pl2.speed; top(d, card); vis[i].deck = d.deck.length; stand(g, vis); say(spin ? 'Limit ' + lim + ', speed ' + lim + ', 1 heat left.' : 'Now Boost.'); var nc = nextCorner(d.pos); setTags([cornerTag(cornerAt(nc.p % T(g).N), 'Limit ' + nc.limit + ', ' + plural(nc.d, 'space') + ' ahead', spin ? 'bad' : 'name')]); await up; if (off()) return; $('#shown').className = 'act'; UI.hurry = false; g.pend = { t: 'react', car: i, opts: [], end: true }; await wait(700); await read(); if (off()) return; await pressed('Boost', '1 heat'); if (off()) return;
    var show = function (z) { return playEvents(z.filter(function (e) { return /^(boost|move|spin)$/.test(e.t); }), off); }, ev = fullDo(g, 'boost'), sp0 = ev.findIndex(function (e) { return e.t === 'spin'; }); if (sp0 >= 0) { ev = [ev.slice(0, sp0), ev.slice(sp0)]; } else ev = [ev, []]; while (spin && g.pend && /^(react|slip)$/.test(g.pend.t)) ev[1] = ev[1].concat(g.pend.t === 'slip' ? fullSlip(g, 0) : fullDo(g, 'end'));
    await show(ev[0]); if (off()) return; say(spin ? 'Boost took your last heat, now the corner wants more.' : 'Far from the corner it costs only this 1 heat.'); await read(); if (off()) return; if (spin) await show(ev[1]); if (!off()) await wait(500);
  };
  UI.shown = true; $('#game').classList.add('staged'); setTags([]); once('boost'); UI.newAt = { G: G, r: G.round };
  await act('New: Boost far from a corner', '1 heat turns over one more card. Watch, this does not count.', '3'); if (!off()) await act('The same before a corner', 'Only 1 heat left.', '4', true);
  UI.shown = false; $('#game').classList.remove('staged'); if (off()) { if ($('#shown')) $('#shown').remove(); return; }
  var last = curtain('Your turn', 'Nothing was lost. Boost to get further. ' + (boostCost(real.cars[i], 1).spin ? 'The button says when you would spin.' : 'Here you cannot spin.')); await wait(300); if (off()) return; stand(real, JSON.parse(V)); say(''); setTags([]); await last; if (off()) return; $('#shown').remove(); UI.hurry = false;
}
async function pressed(t, s) {   /* a button of the show goes down by itself: this is what I will tap */
  var box = $('#react'); $('#game').classList.add('asks'); now('ask'); drawMat({ acts: '' }); box.innerHTML = '<span class="btn">' + t + '<small>' + s + '</small></span>'; box.hidden = false; await wait(900); if (box.firstChild) box.firstChild.classList.add('down'); sfx('card'); await wait(500); box.innerHTML = ''; box.hidden = true; $('#game').classList.remove('asks'); now('drive');
}
/* Throwing cards away is shown once too: the cards go and others come, by the engine on a copy with another pile */
async function showSwap(c) {
  var pick = unfit(c), i = c.i, tok = UI.rtok, V = JSON.stringify(UI.vis), far = nextCorner(c.pos).d > 7, off = function () { return UI.rtok !== tok; }, at = function (j) { return $('#hand .cd[data-i="' + j + '"]'); }; if (!pick.length) return;
  UI.shown = true; setTags([]); var up = curtain('New: Swap cards', 'Trade cards that do not suit the road. Watch, this does not count.'); UI.vis = JSON.parse(V); var v = UI.vis[i], h = v.hand = c.hand.slice(), g = JSON.parse(JSON.stringify(G)), r = rng(5); UI.places = null; g.cars[i].deck.sort(function () { return r() - .5; });
  now('throw'); drawMat({ acts: '' }); drawHand({ sel: pick, raise: true }); say(andList(pick.map(function (j) { return h[j]; })) + (pick.length > 1 ? ' are' : ' is') + (far ? ' slow for the straight.' : ' fast for the corner.')); await up; if (off()) return; $('#shown').className = 'act'; await wait(600); await read(); if (off()) return;
  var pile = spot('Discard pile'); say((pick.length > 1 ? 'They go' : 'It goes') + ' to your discard pile.'); for (var k = pick.length - 1; k >= 0; k--) { sfx('card'); var e = at(pick[k]); if (e) e.style.visibility = 'hidden'; await fly(h[pick[k]], e, pile.firstChild, 500); if (off()) return; } await read(); pile.remove(); if (off()) return;
  discardChoice(g, i, pick); v.hand = h.filter(function (x, j) { return pick.indexOf(j) < 0; }); var all = g.cars[i].hand; pile = spot('Draw pile'); drawHand(); say('You draw back to ' + handSize(G) + ', by luck.');
  for (k = v.hand.length; k < all.length; k++) { v.hand = all.slice(0, k + 1); drawHand(); e = at(k); e.style.visibility = 'hidden'; sfx('card'); await fly(all[k], pile.firstChild, e, 500); e.style.visibility = ''; if (off()) return; } await read(); await wait(500); pile.remove(); if (off()) return;
  UI.shown = false; var last = curtain('Your turn', 'Nothing was swapped yet. Tap any cards you want to trade.'); await wait(300); if (off()) return; UI.vis = JSON.parse(V); UI.places = null; drawHand(); say(''); await last; if (!off()) $('#shown').remove();
}
