/* Wildmark extras, box x3 "Waymarks" and x4 "Far Waymarks": 45 more tiles, 5 starting triads, the waymark cards, their set-up, moves, points and the
   computer's choice. Rules and sources: EXPANSIONS.md. State: G.way = {cards: {land: [letters]}, left: {land: pieces}, same}, seat.way = {land: letter}, cell.way = land. */
(function () {
  var W = window.WM, L = { M: 'peak', F: 'forest', P: 'meadow', W: 'marsh', R: 'river' }, N = { b: 'bear', e: 'elk', s: 'salmon', h: 'hawk', f: 'fox' }, nb = W.nb, TN = W.TER_NAME;
  // The printed 45: MP4bs = four edges peak, two meadow; MPWbsf = three lands, two edges each, named clockwise; PPsef = one land, three animals; a star = keystone
  function tile(code) {
    var m = /^([MFPWR]+)(4?)([beshf]+)(\*?)$/.exec(code), o = { t: m[1].split('').map(function (c) { return L[c]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }), a: m[3].split('').map(function (c) { return N[c]; }) };
    if (o.t.length === 3) o.t = [o.t[0], o.t[2], o.t[1]];   // edge numbers of the engine run the other way round
    if (m[2]) o.n = 4; if (m[4]) o.key = true; return o;
  }
  W.TILES2 = ('WP4sf PR4sb PW4eh FR4es RW4sf MF4eb MW4bf FM4fh MP4bs FP4fh FW4bh WF4ef WR4bf WM4es RM4bh PF4eb RP4hs PM4sh MR4ef RF4eh ' +   // 4 + 2
    'PRMbfh PRFseh WFMbes WPMbsf WRFefh ' +   // three lands
    'PPsef RRbhs WWfhs FFbef MMbeh ' +   // one land, three animals
    'PRWs* RFMb* PFMe* MFRb* MFPe* FWPf* WRPs* MRWh* PWFf* WRMh* ' +   // keystones, three lands
    'MMb* PPf* RRs* FFe* WWh*').split(' ').map(function (c, i) { return Object.assign({ id: 85 + i }, tile(c)); });   // keystones, one land
  W.STARTERS2 = [['RRb*', 'MWfbh', 'PFes'], ['WWs*', 'MPsbf', 'RFeh'], ['MMh*', 'PRfbh', 'WFes'], ['PPe*', 'MFheb', 'RWfs'], ['FFf*', 'PWshf', 'MRbe']].map(function (s) { return s.map(function (c, i) { var t = tile(c); if (i === 1) t.r = 1; return t; }); });
  // the animals of cards A, B, C (one each) and D (two)
  var ANI = { peak: ['hawk', 'bear', 'elk', 'fox salmon'], forest: ['bear', 'elk', 'fox', 'salmon hawk'], meadow: ['elk', 'fox', 'salmon', 'bear hawk'], marsh: ['fox', 'salmon', 'hawk', 'bear elk'], river: ['salmon', 'hawk', 'bear', 'elk fox'] };
  W.WAYS = 'ABCDEFGHIJKL'.split('');
  var ON = { P2: ['peak', 'forest', 'river'], P3: ['forest', 'meadow'] };   // the lands whose printed P2 and P3 card has been seen
  W.wayOffered = function (t, c) { return !ON[c] || ON[c].indexOf(t) >= 0; };
  W.WAY_PIECE = { peak: 'Lone rock', forest: 'Old giant', meadow: 'Golden tuft', marsh: 'Reed island', river: 'Great fall' };
  var pl = { bear: 'bears', elk: 'elk', salmon: 'salmon', hawk: 'hawks', fox: 'foxes' };
  W.wayInfo = function (t, c) {   // {title, rule} of a card
    var n = TN[t].toLowerCase(), i = 'ABCD'.indexOf(c), a = i < 0 ? [] : ANI[t][i].split(' ');
    if (i >= 0) return { title: a.map(function (x) { return W.ANI_NAME[x]; }).join(' and '), rule: '1 point for each of your ' + a.map(function (x) { return pl[x]; }).join(' and ') + ' on ' + n + '.', ani: a };
    return { E: { title: 'Many guests', rule: '1 point for each kind of animal in your largest ' + n + '.' }, F: { title: 'Full keystones', rule: '3 points for every two ' + n + ' keystones with an animal.' },
      G: { title: 'Scattered', rule: '1 point for each separate ' + n + ' area.' }, H: { title: 'Small places', rule: '2 points for each ' + n + ' area of 2 or more tiles.' },
      I: { title: 'Two areas', rule: 'Your two largest ' + n + ' areas count together.' }, J: { title: 'Wider land', rule: 'Your largest ' + n + ' counts 2 tiles more.' },
      K: { title: 'All in one', rule: '6 points, less 1 for each separate ' + n + ' area.' }, L: { title: 'Good place', rule: '3 points.' },
      P1: { peak: { title: 'Wayfarer', rule: '1 point for each of your waymarks, this one too.' }, forest: { title: 'Acorn tree', rule: 'Take 3 acorns now.' }, marsh: { title: 'Rich marsh', rule: '4 points.' }, river: { title: 'Acorn store', rule: '1 point for every 2 acorns at the end.' } }[t],
      P2: { title: 'In pairs', rule: '1 point for every two animals of a kind on ' + n + '.' }, P3: { title: 'Wide land', rule: 'Largest ' + n + ' of 5, 6, 8, 10, 12 tiles: 1, 2, 3, 4, 5 points.' } }[c];
  };
  function big(gs) { return gs.reduce(function (m, g) { return Math.max(m, g.length); }, 0); }
  W.wayMore = function (env, t, c) {   // what a card adds to the land itself (and to its bonus)
    if (W.curLim === 2) return 0; if (c === 'J') return 2; if (c !== 'I') return 0;
    var z = W.landGroups(env, t).map(function (g) { return g.length; }).sort(function (a, b) { return b - a; }); return z[1] || 0;
  };
  W.wayPts = function (env, t, c, acorns, way) {   // the points of a card of its own
    var i = 'ABCD'.indexOf(c), on = {}, sum = 0, k;
    if (i >= 0 || c === 'P2') { for (k in env) if (env[k].tok && env[k].t.indexOf(t) >= 0) on[env[k].tok] = (on[env[k].tok] || 0) + 1; }
    if (i >= 0) return ANI[t][i].split(' ').reduce(function (n, a) { return n + (on[a] || 0); }, 0);
    if (c === 'P2') { for (k in on) sum += on[k] >> 1; return sum; }
    if (c === 'L') return 3; if (c === 'I' || c === 'J') return 0;
    if (c === 'F') { for (k in env) if (env[k].key && env[k].tok && env[k].t.indexOf(t) >= 0) sum++; return 3 * (sum >> 1); }
    if (c === 'P1') return t === 'marsh' ? 4 : t === 'peak' ? Object.keys(way).length : t === 'river' ? (acorns || 0) >> 1 : 0;
    var gs = W.landGroups(env, t), m = big(gs);
    if (c === 'E') return gs.reduce(function (n, g) { if (g.length < m) return n; var o = {}; g.forEach(function (x) { if (env[x].tok) o[env[x].tok] = 1; }); return Math.max(n, Object.keys(o).length); }, 0);
    if (c === 'G') return gs.length; if (c === 'H') return 2 * gs.filter(function (g) { return g.length > 1; }).length; if (c === 'K') return Math.max(0, 6 - gs.length);
    return m >= 12 ? 5 : m >= 10 ? 4 : m >= 8 ? 3 : m >= 6 ? 2 : m >= 5 ? 1 : 0;   // P3
  };
  // ---- set-up: cards on the table, then one keystone each, the last seat picks first
  W.waySetup = function (G, o) {
    var np = G.np, way = G.way = { cards: {}, left: {} }, sc = o.scen && W.SCEN[o.scen - 1].way;
    W.TER.forEach(function (t, i) {
      var deck = W.WAYS.concat(G.x.far ? (t === 'meadow' ? ['P2', 'P3'] : ['P1', 'P2', 'P3']).filter(function (c) { return W.wayOffered(t, c); }) : []);
      for (var j = deck.length - 1; j > 0; j--) { var r = Math.floor(W.rnd(G) * (j + 1)), x = deck[j]; deck[j] = deck[r]; deck[r] = x; }
      way.cards[t] = sc ? sc[i].split('/') : deck.slice(0, G.solo ? 2 : np); way.left[t] = np;
    });
    if (sc) way.same = 1; G.seats.forEach(function (s) { s.way = {}; });
    G.keys = []; for (var q = G.supply.length - 1; q >= 0 && G.keys.length < np; q--) if (G.supply[q].key) G.keys.push(G.supply.splice(q, 1)[0]);
    G.cur = np - 1; G.stage = 'key'; if (G.solo) { G.hold = { tile: G.keys.pop(), first: true }; G.stage = 'tile'; }
  };
  W.wayKeyDone = function (G, deal) {
    G.hold = null; if (G.cur > 0) { G.cur--; G.stage = 'key'; return; }
    delete G.keys; for (var i = G.supply.length - 1; i > 0; i--) { var j = Math.floor(W.rnd(G) * (i + 1)), x = G.supply[i]; G.supply[i] = G.supply[j]; G.supply[j] = x; }
    G.stage = 'pick'; deal(G);
  };
  // ---- the waymark on the tile just laid: open lands of this moment
  W.wayLands = function (G) {
    if (!G.way || G.stage !== 'tok') return []; var s = G.seats[G.cur], c = G.hold.at, x = s.env[c]; if (x.way || x.tok) return [];
    return x.t.filter(function (t) { return !s.way[t] && G.way.left[t] > 0 && G.way.cards[t].length && W.landGroups(s.env, t).some(function (g) { return g.length >= 5 && g.indexOf(c) >= 0; }); });
  };
  W.wayMoves = function (G) { var o = []; W.wayLands(G).forEach(function (t) { G.way.cards[t].forEach(function (c) { o.push({ t: 'way', ter: t, card: c }); }); }); return o; };
  W.wayTake = function (G, m) {
    if (W.wayLands(G).indexOf(m.ter) < 0 || G.way.cards[m.ter].indexOf(m.card) < 0) throw new Error('no waymark here');
    var s = G.seats[G.cur]; s.env[G.hold.at].way = m.ter; s.way[m.ter] = m.card; G.way.left[m.ter]--; if (!G.way.same) G.way.cards[m.ter].splice(G.way.cards[m.ter].indexOf(m.card), 1);
    if (m.card === 'P1' && m.ter === 'forest') { var n = Math.min(3, G.acornPool); s.acorns += n; G.acornPool -= n; }
    G.log.push(s.name + ' set a waymark on ' + TN[m.ter].toLowerCase() + ': ' + W.wayInfo(m.ter, m.card).title + '.'); G.logN++;
  };
  // ---- computer: what a card is worth now and probably at the end, against the tile it closes
  W.wayWorth = function (G, seat, t, c) {
    var s = G.seats[seat], left = G.turns - s.done, w = Object.assign({}, s.way), v; w[t] = c;
    v = W.wayPts(s.env, t, c, s.acorns, w) + W.wayMore(s.env, t, c); if (c === 'P1' && t === 'forest') v = 3;
    var gr = { A: 0.13, B: 0.13, C: 0.13, D: 0.16, E: 0.08, F: 0.12, G: 0.04, H: 0.05, I: 0.05, K: -0.05, P2: 0.12, P3: 0.12 }[c] || (c === 'P1' && t === 'peak' ? 0.12 : 0);
    return v + gr * left;
  };
  W.wayChoose = function (G, plan) {
    var ms = W.wayMoves(G); if (!ms.length) return null; var s = G.seats[G.cur], left = G.turns - s.done, best = null, at = G.hold.at;
    ms.forEach(function (m) { var v = W.wayWorth(G, G.cur, m.ter, m.card); if (!best || v > best.v) best = { m: m, v: v }; });
    var cost = left > 1 ? 1.4 : 0; if (s.env[at].key && left > 1) cost += 1;
    if (plan && plan.tokC === at) { var here = W.gainTok(s.env, at, G.hold.tok), else1 = 0; W.tokSpots(s.env, G.hold.tok).forEach(function (c) { if (c !== at) else1 = Math.max(else1, W.gainTok(s.env, c, G.hold.tok)); }); cost += Math.max(0, here - else1) + (s.env[at].key ? 1 : 0); }
    return best.v - cost > (left > 6 ? 1.2 : 0) ? best.m : null;
  };
})();
