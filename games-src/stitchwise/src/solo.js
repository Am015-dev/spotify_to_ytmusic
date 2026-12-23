// The paper rival (box x3): one person against a deck of 12 cards. G.solo = {lvl, deck, draw, disc, card, mark, why}; seat 1 is the deck. Loaded after engine.js, which calls these only when G.solo is set.
// A card: [budget, filters from top to bottom, income]. t = does not pass your token, b = most buttons, s = most squares, d = furthest from the marker.
// Third column of the comment: photo = read from a public picture, part = budget or filters read, rest ours; no mark = ours (the full list is not public, coverage.json).
var SOLO_CARDS = { plain: [
  [1, 'tbd', 4],   // photo
  [8, 'btd', 0],   // photo
  [4, 'tsd', 0],   // part: income ours
  [3, 'bsd', 1],   // part: budget and income ours
  [0, 'tbd', 5], [0, 'std', 2], [1, 'sbd', 2], [2, 'tsd', 1], [2, 'std', 1], [3, 'sbd', 0], [5, 'tsd', 0], [7, 'std', 0]
], plan: [
  [8, 'sbd', 0],   // photo
  [0, 'tsd', 5], [0, 'std', 3], [1, 'tbd', 3], [1, 'std', 2], [2, 'tsd', 1], [2, 'sbd', 1], [3, 'tsd', 1], [3, 'std', 0], [4, 'sbd', 0], [5, 'std', 0], [7, 'tsd', 0]
] };
var SOLO_BACK = [1, 9, 12, 15, 18]; // spaces before the last one where the 7x7 marker lies, levels 1 to 5
function swShuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(swRand(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function swSoloNew(G, o) { // o = {lvl 1..5, deck 'plain' | 'plan'}
  var d = swShuffle(G, SOLO_CARDS[o.deck].map(function (_, i) { return i; }));
  G.solo = { lvl: o.lvl, deck: o.deck, draw: d.slice(2), disc: d.slice(0, 2), card: null, mark: SW.TRACK - SOLO_BACK[o.lvl - 1], why: '' }; G.btn[1] = 0; G.cur = 0; G.stamp = [1, 0];
}
function swSoloTop(G) { var S = G.solo; return SOLO_CARDS[S.deck][S.draw[S.draw.length - 1]]; } // the next card; its budget is open only with the planning deck
var SOLO_RULE = {
  t: function (G, L) { return L.filter(function (c) { return Math.min(SW.TRACK, G.pos[1] + c.p.time) <= G.pos[0]; }); },
  b: function (G, L) { return swMost(L, function (c) { return c.p.inc; }); }, s: function (G, L) { return swMost(L, function (c) { return c.p.n; }); }, d: function (G, L) { return swMost(L, function (c) { return c.k; }); }
};
function swMost(L, f) { var m = Math.max.apply(null, L.map(f)); return L.filter(function (c) { return f(c) === m; }); }
function swSoloPick(G) { // what the top card does now: {k: place in the offer or -1, pid, used: filters that made the choice smaller}
  var c = swSoloTop(G), used = '', L = swOffer(G).map(function (pid, k) { return { k: k, p: PATCHES[pid] }; }).filter(function (o) { return o.p.cost <= c[0]; });
  if (!L.length) return { k: -1, used: '' };
  c[1].split('').forEach(function (f) { if (L.length < 2) return; var n = SOLO_RULE[f](G, L); if (n.length && n.length < L.length) { L = n; used += f; } }); // a filter that would leave none is skipped
  return { k: L[0].k, pid: L[0].p.id, used: used };
}
function swSoloTurn(G) { // reveal, choose, take or advance, move, discard
  var S = G.solo, c = swSoloTop(G), m = swSoloPick(G), to; S.card = S.draw.pop(); S.why = m.used; G.inc[1] = c[2]; // every gold spot of this turn pays the number of the card
  if (m.k < 0) { to = G.pos[1] + swAdvSteps(G, 1); G.log.push([1, 'adv', 0]); }
  else { var i = (G.start + m.k) % G.ring.length; G.ring.splice(i, 1); G.start = G.ring.length ? i % G.ring.length : 0; G.owned[1].push(m.pid); G.ev.push({ k: 'take', s: 1, pid: m.pid }); to = G.pos[1] + PATCHES[m.pid].time; G.log.push([1, 'buy', m.pid]); }
  swMoveTok(G, 1, to); G.pendQ = 0; // leather it passes is gone from the track and lies unsewn on its pile
  if (S.mark != null && G.pos[1] >= S.mark) { S.mark = null; if (G.bonus === null) { G.bonus = 1; G.ev.push({ k: 'bonus', s: 1 }); } }
  S.disc.push(S.card); if (!S.draw.length) { S.draw = swShuffle(G, S.disc); S.disc = []; }
}
function swSoloPiles(G) { var w = G.owned[1].filter(function (p) { return PATCHES[p].inc; }); return { with: w, without: G.owned[1].filter(function (p) { return !PATCHES[p].inc; }), icons: w.reduce(function (a, p) { return a + PATCHES[p].inc; }, 0) }; }
function swSoloScore(G) { // same shape as swScore; there is no quilt, so nothing is empty
  var l = G.solo.lvl, p = swSoloPiles(G), b = l > 1 ? G.btn[1] : 0, bonus = G.bonus === 1 ? SW.BONUS_PTS : 0, ex = [];
  if ((l === 3 || l === 5) && p.with.length) ex.push(['Patches with buttons', p.with.length]);
  if (l > 3 && p.icons) ex.push(['Buttons on patches', p.icons]);
  return { btn: b, bonus: bonus, empty: 0, pen: 0, ex: ex, total: b + bonus + ex.reduce(function (a, x) { return a + x[1]; }, 0) };
}
