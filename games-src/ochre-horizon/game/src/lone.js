// Box x11, the lone rival: a second seat without hand, purse or production. It turns over one card a turn; the card's tags move its tracks, the tracks do things.
// State G.lone {lvl, pos, hi (furthest space ever: what lies there works once), act (this generation's cards), pile, bdrop, gone, fl, store, co, own (what lies on its company)}.
// It sits at G.pl[1] with bot: true, its credits are P.mc, its projects P.played. engine.js asks MORE.bot at the few places where a seat like that is different.
(function (root) {
  var OH = root.OH || (typeof module !== 'undefined' ? require('./engine.js') : null), D = root.OH_LONE || (typeof module !== 'undefined' ? require('./lone-data.js') : null);
  var CARDS = OH.CARDS, CORPS = OH.CORPS, SEEN = {};
  Object.keys(D.BONUS).forEach(function (k) { CARDS[k] = Object.assign({ id: k, type: 'event', bonus: true, cost: 0, tags: [], play: [] }, D.BONUS[k]); });
  Object.keys(D.CORP).forEach(function (k) { CORPS[k] = Object.assign({ id: k, lone: true, flavor: '', start: [], }, D.CORP[k], { tags: D.CORP[k].tags || [], mc: D.CORP[k].mc || 0 }); });
  CORPS.l00 = { id: 'l00', lone: true, name: 'The lone rival', tags: [], mc: 0, start: [], text: 'It has no company.', pic: 'dusk|obelisk@0,1.2|' };
  function board(key, i) { var id = key + i; if (!SEEN[id]) { var o = {}; D.BOARD[key][i][1].split(' ').forEach(function (x) { var m = x.match(/^(\d+)(.*)$/); o[m[1]] = m[2]; }); SEEN[id] = o; } return SEEN[id]; }
  OH.more(function (E) {
    var MAP = OH.MAP, Q = 1;
    function G() { return OH.G; } function me() { return G().pl[Q]; } function my() { return G().lone; }
    function key() { var g = G(); return g.x.x10 || !D.BOARD[MAP.id] ? 'base' : MAP.id; }   // no board was published for the wide plain: it uses the base one (ours)
    function n() { return G().x.x3 ? 8 : 7; }
    function top(i) { return i === 7 ? 12 : 18; }
    function say(s) { E.log(Q, me().name + ' ' + s); }
    function trackOf(tag) { for (var i = 0; i < n(); i++) if (D.BOARD[key()][i][0].indexOf(tag) >= 0) return i; return -1; }
    function at(tag) { var i = trackOf(tag); return i < 0 ? 0 : my().pos[i]; }
    function low(skip) { var b = -1; for (var i = 0; i < (skip ? 7 : n()); i++) if (b < 0 || my().pos[i] < my().pos[b]) b = i; return b; }
    function high(open) { var b = -1; for (var i = 0; i < n(); i++) if (!(open && my().pos[i] >= top(i)) && (b < 0 || my().pos[i] > my().pos[b])) b = i; return b; }
    function co(k) { return my().co === k; }
    function data() { return D.CORP[my().co] || {}; }
    function soft() { return /easy|gentle/.test(my().lvl); }   // gentle is ours: easy, and one project less in every generation
    function pay(k) {   // it gets credits (or loses them, never below 0)
      var P = me(); if (k < 0) k = -Math.min(P.mc, -k); if (!k) return 0; P.mc += k; E.ev({ k: 'gain', p: Q, r: 'mc', n: k });
      if (k > 0 && co('l06') && my().pos[0] < 18) { my().own += k; while (my().own >= 10) { my().own -= 10; advance(0); } }
      return k;
    }
    function fail(why) { pay(why === 'plain' && co('l44') ? 10 : soft() ? 3 : 5); if (co('l26')) float(1); }
    function rate(k) { E.rate(Q, k); }
    function float(k) { var g = G(); if (!(g.x.x3 || g.out && OH.outTile('floater'))) return; my().fl += k; }
    function turnCard() { var id = E.draw(1)[0]; if (id) G().discard.push(id); return id; }
    // ---------- tracks ----------
    function advance(i, quiet) {
      var L = my(), g = G(); if (i < 0 || g.over) return false; if (L.pos[i] >= top(i)) { if (!quiet) fail(); return false; }
      var s = ++L.pos[i], fresh = s > L.hi[i], b = board(key(), i)[s]; L.hi[i] = Math.max(L.hi[i], s); E.ev({ k: 'track', p: Q, i: i, v: s });
      if (co('l04') && (i === 0 || i === 2)) pay(2); if (co('l09') && i === 5) pay(2); if (co('l20') && i === 0) L.own++;
      var skip = fresh && cube(i, s); if (fresh && b && !skip) icon(b, i);
      if (co('l29') && fresh && (s === 5 || s === 12)) advance(i, true); if (i === 4 && s >= 9) L.ship2 = true; return true;
    }
    function cube(i, s) {   // marks of its company on that space; true: the mark works instead of the space
      var a = data().at || {}, no = false; Object.keys(a).forEach(function (k) {
        if (!a[k].split(' ').some(function (x) { var y = x.split(':'); return +y[0] === i + 1 && y[1].split(',').indexOf('' + s) >= 0; })) return;
        if (k === 'five') pay(5); if (k === 'least') advance(low()); if (k === 'space') advance(1); if (k === 'plant') advance(6); if (k === 'event') advance(2); if (k === 'T') warm(1); if (k === 'O') tile('ocean'); if (k === 'card') project(); if (k === 'bonus') bonus();
        if (k === 'cardNoIcon') { no = true; project(); }
        if (k === 'tagT') { var id = turnCard(), t = id && CARDS[id].tags[0]; if (t) advance(trackOf(t)); warm(1); }
        if (k === 'white' || k === 'black') { var o = my().own = my().own || { white: 0, black: 0 }; o[k]++; if (o.white && o.black) { o.white--; o.black--; warm(1); } }
      }); return no;
    }
    function icon(b, i) {
      var c = b[0], g = G(); if (b === '+') { if (!soft()) advance(i); } else if (c === '>') advance(trackOf(b.slice(1))); else if (c === 'R') rate(+b.slice(1)); else if (c === 'M') goal() || fail(); else if (c === 'A') prize() || fail();
      else if (c === 'T') warm(b.length) || fail(); else if (c === 'G') tile('greenery') || fail(); else if (c === 'O') tile('ocean') || fail(); else if (c === 'C') tile('city') || fail(); else if (c === 'Z') { if (g.x.x3) sister() || fail(); } else if (c === 'F') float(+b.slice(1)); else if (c === 'L') { if (g.out) settle(); }
    }
    // ---------- the planet ----------
    function lazy() { var L = my(); if (!co('l36') || !L.own) return false; L.own = 0; rate(1); pay(6); return true; }   // one company skips the first step of a generation
    function warm(k) { var g = G(), ok = false; for (var j = 0; j < k && g.temp < OH.TEMP_MAX; j++) { ok = true; if (lazy()) continue; g.temp += 2; me().warm = (me().warm || 0) + 1; rate(1); E.ev({ k: 'temp', p: Q, v: g.temp }); var z = MAP.LIM.t[g.temp]; if (z === 'heat' || z === 'plant') pay(2); if (z === 'sea') tile('ocean') || fail(); } return ok; }
    function air(k) { var g = G(), ok = false; for (var j = 0; j < k && g.oxy < OH.OXY_MAX; j++) { ok = true; if (lazy()) continue; g.oxy++; rate(1); E.ev({ k: 'oxy', p: Q, v: g.oxy }); var z = MAP.LIM.o[g.oxy]; if (z === 'temp') warm(1) || fail(); if (z === 'card') pay(2); } return ok; }
    function sister() {
      var g = G(); if (g.sister >= OH.SIS_MAX) return false; if (lazy()) return true; g.sister += g.sister < 30 ? 2 : 1; rate(MAP.LIM.z[g.sister] === 'tr' ? 2 : 1); E.ev({ k: 'sister', p: Q, v: g.sister }); if (MAP.LIM.z[g.sister] === 'card') pay(2); if (MAP.LIM.z[g.sister] === 'outpost' && g.out) settle();
      OH.effects(0).forEach(function (x) { if (x.e.e === 'onStep' && !x.e.own) E.queueOps(0, x.e.do, x.src); }); if (co('l28')) pay(2); return true;
    }
    function near(s, f) { return E.sp(s).adj.filter(function (a) { return G().tiles[a] && f(G().tiles[a]); }).length; }
    function special(s) {   // a space that sells something: can it pay, is there something to get
      var b = E.sp(s).bonus[0], g = G(), P = me(); return b === 'pole' && g.oceans < OH.OCEAN_MAX && P.mc >= 6 ? 6 : b === 'warm' && g.temp < OH.TEMP_MAX && P.mc >= 4 ? 4 : b === 'post' && g.out && OH.settleable(Q).length && P.mc >= 5 ? 5 : 0; }
    function gifts(s) { return E.sp(s).bonus.reduce(function (k, b) { return k + (/^(pole|warm|post)$/.test(b) ? special(s) ? 2.5 : 0 : b === 'dele' ? G().co ? 1 : 0 : 1); }, 0); }
    function why(rule, s) {
      var S = E.sp(s), last = MAP.order[MAP.order.length - 1], rows = E.sp(last).row, sea = function (T) { return T.t === 'ocean'; };
      switch (rule) {
        case 'sea': return near(s, sea); case 'gift': return gifts(s); case 'rim': return gifts(s) + (S.adj.length < 6 ? 1 : 0); case 'edge': return S.adj.length < 6 ? 1 : 0;
        case 'fire': return gifts(s) + (S.volcanic || S.adj.some(function (a) { return E.sp(a).volcanic; }) ? 1 : 0); case 'south2': return S.row > rows - 2 ? 1 : 0; case 'south4': return S.row > rows - 4 ? 1 : 0; case 'odd': return near(s, function (T) { return T.t === 'special'; }) ? 1 : 0;
      } return 0;
    }
    // the best of these spaces: its own rule for the kind of tile, the map's rules in order, then the price of a turned card counts through what is left
    function best(l, t) {
      var o0 = function (s, o) { return near(s, function (T) { return T.t === 'city' && T.o === o; }); }, tests = [t === 'greenery' ? function (s) { return o0(s, Q) - o0(s, 0); } : t === 'city' ? function (s) { return near(s, function (T) { return T.t === 'greenery'; }); } : function () { return 0; }].concat(D.TIE[key()].map(function (r) { return function (s) { return why(r, s); }; }));
      tests.forEach(function (f) { var v = l.map(f), m = Math.max.apply(null, v); l = l.filter(function (s, i) { return v[i] === m; }); }); return l.length > 1 ? byPrice(l) : l[0];
    }
    function byPrice(l) { var id = turnCard(), c = id ? CARDS[id].cost : 1; return l[(c + l.length - 1) % l.length]; }
    function region(k) { return function (s) { var S = E.sp(s), sea = near(s, function (T) { return T.t === 'ocean'; }); return !k || k === 'south' && S.row > 4 || k === 'shore' && sea > 0 || k === 'dry' && !sea || k === 'edge' && S.adj.length < 6 || k === 'odd' && near(s, function (T) { return T.t === 'special'; }) > 0; }; }
    function tile(t, filter, quiet) {   // -> true when it was placed. quiet: no oxygen (last gardens)
      var g = G(), l; if (t === 'ocean' && g.oceans >= OH.OCEAN_MAX) return false; l = OH.legalSpaces(Q, t); if (filter) l = l.filter(filter); if (co('l18')) { var mine = l.filter(function (s) { return g.claims[s] === Q; }); if (mine.length && t !== 'ocean') l = mine; } if (!l.length) return false;
      if (t === 'ocean' && lazy()) return true; put(t, best(l, t)); if (t === 'greenery' && !quiet) air(1); return true;
    }
    function put(t, s, src) {
      var g = G(), S = E.sp(s), sold = special(s), was = g.claims[s]; g.tiles[s] = { t: t, o: t === 'ocean' ? -1 : Q }; if (src) g.tiles[s].card = src; if (was !== undefined) delete g.claims[s]; if (was === Q) pay(3);
      var got = S.bonus.filter(function (b) { return b === 'dele' ? g.co : !/^(pole|warm|post)$/.test(b); }).length + near(s, function (T) { return T.t === 'ocean'; }) * (co('l35') ? 3 : 2); E.ev({ k: 'tile', p: Q, s: s, t: t, gains: got ? [got + 'mc'] : [] }); if (got) { me().mc += got; if (co('l06')) { me().mc -= got; pay(got); } }
      say('placed ' + (t === 'ocean' ? 'an ocean' : t === 'special' ? 'a tile of its own' : 'a ' + t) + '.'); if (t === 'ocean') { g.oceans++; me().seas = (me().seas || 0) + 1; rate(1); }
      if (sold) { pay(-sold); if (S.bonus[0] === 'pole') tile('ocean'); if (S.bonus[0] === 'warm') warm(1); if (S.bonus[0] === 'post') settle(); }
      E.watchTile(Q, t, S, []); if (t === 'city' && co('l10')) advance(2);
    }
    function wet() { if (!co('l35')) return; my().own = my().own ? 0 : 1; if (!my().own) advance(0); }
    function borders(s) { if (!co('l22')) return; var T = G().tiles[s]; if (!T || T.o < 0) return; my().own += near(s, function (U) { return U.o >= 0 && U.o !== T.o; }); while (my().own >= 4) { my().own -= 4; advance(high(true), true); } }
    function hub() { var g = G(), l = MAP.order.filter(function (s) { var S = E.sp(s); return !g.tiles[s] && (g.camp || {})[s] === undefined && g.claims[s] !== 0 && !S.ocean && !S.reserved && S.adj.length === 6 && S.adj.every(function (a) { return !g.tiles[a] && !E.sp(a).ocean && !E.sp(a).reserved; }); }); if (!l.length) return false; put('special', best(l, ''), 'hub'); return true; }
    // ---------- goals and prizes ----------
    function laid(f) { return me().played.filter(function (id) { return f(CARDS[id]); }).length; }
    function value(w) {   // a number in the words of lone-data.js
      var L = my(), p = L.pos, P = me(), all7 = p.slice(0, 7), srt = all7.slice().sort(function (a, b) { return b - a; }), add = 0, m = w.match(/^(.*?)([+-]\d)$/); if (m) { w = m[1]; add = +m[2]; }
      var v = { be: p[0] + p[2], maxbs: Math.max(p[0], p[1]), bp: p[0] + p[4], top2: 2 * srt[0], low2: 2 * (n() > 7 ? L.pos.slice(0, 8).sort(function (a, b) { return a - b; })[1] : srt[6]), maxsci: at('science') + at('space'), kinds3: L.pos.slice(0, n()).filter(function (x) { return x >= 3; }).length, 'mc/5': Math.floor(P.mc / 5), 'mc/7': Math.floor(P.mc / 7), tr: Math.max(0, P.tr - 15), five: 5, homes: OH.cities(Q) + OH.outposts(Q),
        green: laid(function (c) { return c.type === 'auto'; }), dear: laid(function (c) { return c.cost >= 20; }), cheap: laid(function (c) { return c.cost <= 10; }), plain: laid(function (c) { return !c.tags.length && c.type !== 'event'; }) }[w];
      return Math.max(0, (v === undefined ? at(w) : v) + add);
    }
    function goalNow(k, need) {   // [what it has, what it needs] for a goal it counts in its own way
      var L = my(), p = L.pos, a7 = p.slice(0, 7), z = n() > 7, w = (G().x.x10 ? D.GOAL10 : D.GOAL)[k], every = function (x) { return [Math.min.apply(null, a7), x]; }, srt = a7.slice().sort(function (a, b) { return b - a; }), m;
      if (!w) return null; if (w === 'seven3') return [p.slice(0, n()).filter(function (x) { return x >= 3; }).length, 7]; if (w === 'fl7') return [L.fl, 7]; if (w === 'gone3') return [L.gone, 3]; if (w === 'farmer') return [Math.max(at('microbe'), at('plant')), 6]; if (w === 'best16') return [srt[0] + srt[1] + srt[2], 16]; if (w === 'any10') return [Math.max.apply(null, p), 10];
      if (w === 'trader') return [Math.min(at('power'), at('earth'), z ? p[7] : 9), 2]; if (w === 'trader3') return [Math.min(at('plant'), at('earth'), z ? p[7] : 9), 2]; if (w === 'worlds') return [at('jovian') + (z ? p[7] : 0), 5]; if (w === 'worlds2') return [[at('power'), at('earth'), z ? p[7] : 0].filter(function (x) { return x >= 3; }).length, 2];
      if (w === 'engineer10') return [at('earth') + at('power'), 10]; if (w === 'bs7' || w === 'bs9') return [p[0] + p[1], +w.slice(2)]; if (w === 'jov6') return [at('jovian'), 6]; if (w === 'vp5') return [laid(function (c) { return c.vp && !(c.vp < 0); }), 5]; if (w === 'dear3') return [value('dear'), 3];
      if (w === 'trio') return [(OH.cities(Q) ? 1 : 0) + (OH.greeneries(Q) ? 1 : 0) + (p[0] >= 5 ? 1 : 0), 3]; if (/^laid/.test(w)) return [laid(function (c) { return c.type !== 'event'; }), +w.slice(4)]; if (/^every/.test(w)) return every(+w.slice(5)); if (/^mc/.test(w)) return [me().mc, +w.slice(2)];
      m = w.match(/^([a-z]+)(\d+)$/); return [m[1] === 'b' ? p[0] : at({ sci: 'science' }[m[1]] || m[1]), +m[2]];
    }
    function metric(m, list) {   // the number that is shown and compared for a goal or prize; null: count it like anybody's
      var g = MAP.MILESTONES.filter(function (x) { return x.m === m; })[0], a = MAP.AWARDS.filter(function (x) { return x.m === m; })[0], w;
      if (list === 'prize') { w = a && D.PRIZE[a.k]; if (!w) return null; var v = w[0] === 'own' ? null : value(w[0]); return v; }
      w = g && goalNow(g.k); return w ? w[0] >= w[1] ? g.need : Math.min(g.need - 1, Math.floor(w[0] * g.need / w[1])) : null;
    }
    function prizeEdge() { return (soft() ? -5 : 0) + (co('l42') ? 2 : 0); }
    function mine0(m) { var P = G().pl[0], a = OH.awardMetric(0, m); return m === 'heat' ? a + P.energy + P.prod.heat : m === 'stStock' ? a + P.prod.steel + P.prod.ti : m === 'steelEnergy' ? a + P.prod.steel + P.prod.energy : a; }   // of stocks it counts what you will have next generation
    function goals() { return MAP.MILESTONES.filter(function (m) { return G().milestones[m.k] === undefined && OH.mileMetric(Q, m.m) >= m.need; }); }
    function goal() {
      var g = G(), l = Object.keys(g.milestones).length >= 3 ? [] : goals(), b; if (!l.length) return false;
      b = l.map(function (m, i) { var h = OH.mileMetric(0, m.m); return { m: m, v: h >= m.need ? 2 : h / m.need - (m.k === 'float' ? 1 : 0), i: i }; }).sort(function (x, y) { return y.v - x.v || x.i - y.i; })[0].m;
      if (b.cost) pay(-12); g.milestones[b.k] = Q; E.ev({ k: 'mile', p: Q, m: b.k }); say('claimed the ' + b.name + ' milestone.'); return true;
    }
    function prize() {
      var g = G(), b = null, bv = 0; if (g.awards.length >= 3) return false;
      MAP.AWARDS.forEach(function (a) { if (g.awards.indexOf(a.k) >= 0) return; var d = OH.awardMetric(Q, a.m) - mine0(a.m); if (d > bv) { bv = d; b = a; } }); if (!b) return false;
      g.awards.push(b.k); E.ev({ k: 'award', p: Q, a: b.k }); say('funded the ' + b.name + ' award.'); return true;
    }
    // ---------- projects ----------
    function project(id) {
      id = id || E.draw(1)[0]; if (!id) return; var c = CARDS[id], P = me(), L = my(), tags = c.tags.slice(); if (c.type === 'event') tags.push('event'); P.played.push(id); E.ev({ k: 'play', p: Q, id: id }); say('played ' + c.name + '.');
      tags.forEach(function (t) { if (t === 'Zohra' && n() < 8) return; advance(t === 'wild' ? low() : trackOf(t)); tagWatch(t); }); if (!tags.length) fail('plain');
      if (co('l01') && c.cost >= 20) pay(4); if (co('l05') && c.req) pay(2); if (co('l17') && c.vp && !(c.vp < 0)) pay(3); if (co('l21') && c.tags.indexOf('science') >= 0) rate(1); if (co('l44') && tags.length === 1) pay(1); if (co('l45') && tags.length > 1) L.own++;
      if (co('l25') && c.type === 'active' && c.action) { float(1); L.own++; } E.watch(Q, id); E.openTiles();
    }
    function tagWatch(t) { var L = my(); if (co('l08') && t === 'jovian') advance(2); if (co('l31') && /^(plant|animal)$/.test(t)) pay(2); if (co('l24') && t === 'microbe') pay(4); if (co('l40') && /^(plant|microbe|animal)$/.test(t)) L.own++; }
    function humanPlayed(id) {   // companies that watch what you lay down
      var c = CARDS[id], k = function (t) { return c.tags.filter(function (x) { return x === t; }).length; }, i;
      if (co('l08') && k('jovian')) advance(2); if (co('l21') && k('microbe')) pay(-4 * k('microbe'));
      if (co('l24')) for (i = 0; i < k('microbe'); i++) { pay(2); E.queueOps(0, [{ op: 'choose', opts: [[{ op: 'gain', r: 'mc', n: 2 }], [{ op: 'addres', n: 1, to: 'played' }]] }], 'site', id); }
    }
    function find(f) { var g = G(), miss = [], lim = g.deck.length + g.discard.length, id; while (lim-- > 0) { id = E.draw(1)[0]; if (!id) break; if (f(CARDS[id])) { g.discard = g.discard.concat(miss); return id; } miss.push(id); } g.discard = g.discard.concat(miss); return null; }
    var FIND = { green: function (c) { return c.type === 'auto'; }, dear: function (c) { return c.cost >= 20; }, cheap: function (c) { return c.cost <= 10; }, need: function (c) { return !!c.req; }, plain: function (c) { return !c.tags.length && c.type !== 'event'; } };
    // ---------- bonus cards ----------
    function nextBonus() { var L = my(); if (!L.pile.length) { L.pile = E.shuffle(L.bdrop); L.bdrop = []; } return L.pile.pop(); }
    function bonus(id) {
      id = id || nextBonus(); if (!id) return; if (!CARDS[id].bonus) { project(id); return; } var L = my(); say('turned over ' + CARDS[id].name + '.'); E.ev({ k: 'play', p: Q, id: id });
      var r = BON[id](id); if (r === 'gone') { L.gone++; return; } if (r === 'back') { L.pile.push(id); L.pile = E.shuffle(L.pile); return; } if (gens().indexOf(id) < 0) L.bdrop.push(id);
    }
    function gens() { var g = G(), l = []; if (g.x.x3) l.push('lb16'); if (g.co && (my().out || []).indexOf('lb21') < 0) l.push('lb21'); if (g.out && g.gen > 1) { l.push('lb19'); if (my().ship2) l.push('lb20'); } if (data().gen && !(data().gen === 'lb04' && my().spent4)) l.push(data().gen); return l; }
    function close(v, steps, unit) { return steps.some(function (x) { var d = (x - v) / unit; return d >= 1 && d <= 2; }); }
    function push(sis, keep) {   // the gifts that are near: warmth, oxygen, (Zohra), a hole between oceans
      var g = G(), T = Object.keys(MAP.LIM.t).map(Number).concat(OH.TEMP_MAX), O = Object.keys(MAP.LIM.o).map(Number).concat(OH.OXY_MAX);
      if (close(g.temp, T, 2)) { warm(2); return 'gone'; } if (close(g.oxy, O, 1)) { tile('greenery') || air(1); air(1); return 'gone'; }
      if (sis) { if (close(g.sister, Object.keys(MAP.LIM.z).map(Number).concat(OH.SIS_MAX), 2)) { sister(); sister(); return 'kept'; } }
      else if (g.oceans < OH.OCEAN_MAX && tile('ocean', function (s) { return near(s, function (T) { return T.t === 'ocean'; }) >= 2; })) return 'gone';
      return null;
    }
    function furthest(gov) {   // the planet track with most steps to go: oxygen, oceans, warmth when equal
      var g = G(), v = [[OH.OXY_MAX - g.oxy, 'oxy'], [OH.OCEAN_MAX - g.oceans, 'ocean'], [(OH.TEMP_MAX - g.temp) / 2, 'temp']], m = v.reduce(function (a, b) { return b[0] > a[0] ? b : a; }); if (!m[0]) return;
      if (!gov) { m[1] === 'oxy' ? air(1) : m[1] === 'ocean' ? tile('ocean') : warm(1); return; }
      if (m[1] === 'ocean') { var s = best(OH.legalSpaces(Q, 'ocean'), 'ocean'); g.tiles[s] = { t: 'ocean', o: -1 }; g.oceans++; E.ev({ k: 'tile', p: -1, s: s, t: 'ocean', gains: [] }); E.watchTile(Q, 'ocean', E.sp(s)); } else if (m[1] === 'temp') { g.temp += 2; E.ev({ k: 'temp', p: -1, v: g.temp }); } else { g.oxy++; E.ev({ k: 'oxy', p: -1, v: g.oxy }); }
    }
    function safe(k) { return E.has(0, 'protect') || k === 'plant' && E.has(0, 'protectPlants'); }
    function bite() {   // you lose an animal or a microbe, the most valuable one
      var P = G().pl[0], l = Object.keys(P.res).filter(function (id) { var c = OH.card(id); return P.res[id] > 0 && /^(animal|microbe)$/.test(c.res) && !c.safe; }), w = function (id) { var v = OH.card(id).vp; return v && v.per === 'res' ? (v.n || 1) / (v.every || 1) : 0; };
      if (safe('animal') || !l.length) return false; l.sort(function (a, b) { return w(b) - w(a); }); P.res[l[0]]--; E.ev({ k: 'loot', p: 0, id: l[0], n: 1, by: Q }); E.hurt(Q, 0, { op: 'rcard' }); say('made you lose 1 ' + OH.card(l[0]).res + '.'); return true;
    }
    function contest(id) {
      var g = G(), again = function () { var x = nextBonus(); if (x && x !== id) bonus(x); }; if (me().mc < 5 || !g.awards.length) { again(); return; }
      var l = MAP.AWARDS.map(function (a, i) { return { a: a, i: i, d: OH.awardMetric(0, a.m) - OH.awardMetric(Q, a.m) }; }).filter(function (x) { return g.awards.indexOf(x.a.k) >= 0; }).sort(function (x, y) { return (y.d >= 0) - (x.d >= 0) || Math.abs(x.d) - Math.abs(y.d) || x.i - y.i; });
      for (var i = 0; i < l.length; i++) if (help((D.PRIZE[l[i].a.k] || ['', ''])[1])) { pay(-5); return; } again();
    }
    function help(h) {
      var a = h.split(':'), p = my().pos, two = function (x, y, more) { return more ? p[x] >= p[y] ? x : y : p[y] < p[x] ? y : x; }, id; if (!h) return false; if (h[0] === '>') return advance(trackOf(h.slice(1)), true); if (h === 'R2') { rate(2); return true; } if (h === 'bite') return bite();
      if (a[0] === 'G') return tile('greenery', region(a[1])); if (a[0] === 'C') return tile('city', region(a[1])); if (a[0] === 'find') { id = find(FIND[a[1]]); if (!id) return false; if (a[1] === 'need' || a[1] === 'plain') pay(5); project(id); return true; }
      return advance({ lessBE: two(0, 2), moreBS: two(0, 1, true), lessBP: two(0, 4), most: high(true), least: low(true) }[h], true);
    }
    function delegate(few) {
      var g = G(), K = Object.keys(MAP.PARTY), c = g.co, k, nQ = function (x) { return c.par[x].n[Q] || 0; }, n0 = function (x) { return c.par[x].n[0] || 0; }, lead = function (x) { var y = c.par[x]; return y.lead === Q ? false : Object.keys(y.n).every(function (o) { return +o === Q || y.n[o] < nQ(x) + 1; }); }, dom = function (x) { return c.dom === x || OH.size(x) + 1 > OH.size(c.dom); }; if (!me().del) return false;
      var pick = function (f) { var l = K.filter(f); return l.length ? least(l) : null; }, least = function (l) { [few ? nQ : n0, few ? n0 : nQ].forEach(function (f) { var m = Math.min.apply(null, l.map(f)); l = l.filter(function (x) { return f(x) === m; }); }); var at0 = K.indexOf(c.dom); return l.sort(function (x, y) { return (K.indexOf(x) - at0 + 5) % 6 - (K.indexOf(y) - at0 + 5) % 6; })[0]; };
      k = few ? least(K) : pick(function (x) { return lead(x) && dom(x); }) || pick(lead) || pick(function (x) { return c.par[x].lead === Q && c.dom !== x && dom(x); }) || least(K); OH.send(Q, k); return true;
    }
    // ---------- outposts ----------
    var LINK = { power: 'power', steel: 'building', plant: 'plant', heat: 'earth', credit: 'event', cards: 'science', ti: 'space', microbe: 'microbe', animal: 'animal' };
    function store(k, m) { var L = my(); if (k === 'sea') { rate(1); return; } if (k === 'floater') { float(m); return; } L.store[k] = (L.store[k] || 0) + m; while (L.store[k] >= 5) { L.store[k] -= 5; advance(k === 'credit' ? 2 : trackOf(LINK[k]), true); } }
    function settle() {
      var l = OH.settleable(Q), k; if (!l.length) return false; k = l.length > 1 ? byPrice(l) : l[0]; var t = OH.outTile(k); t.own.push(Q); t.at = Math.max(t.at, t.own.length); E.ev({ k: 'settle', p: Q, o: k }); say('settled on ' + MAP.OUT[k].name + '.');
      if (k === 'sea') tile('ocean') || fail(); else store(k, 2); settled(); OH.effects(0).forEach(function (x) { if (x.e.e === 'onSettle') E.queueOps(0, x.e.do, x.src); }); return true;
    }
    function settled() { if (co('l33')) advance(low()); }
    function ship() {
      var g = G(), l = (g.out || []).filter(function (t) { return !t.shut && t.ship < 0; }), m, k, own; if (!l.length || me().mc < 1) return; m = Math.max.apply(null, l.map(function (t) { return t.at; })); l = l.filter(function (t) { return t.at === m; }); own = l.filter(function (t) { return t.own.indexOf(Q) >= 0; }); if (own.length) l = own;
      k = l.length > 1 ? byPrice(l) : l[0]; pay(-1); me().ships = my().ship2 ? 2 : 1; k.ship = Q; E.ev({ k: 'trade', p: Q, o: k.k }); say('traded with ' + MAP.OUT[k.k].name + '.'); if (k.k === 'sea') rate(1); else store(k.k, k.own.indexOf(Q) >= 0 ? 3 : 2);
      k.own.forEach(function (o) { if (o === 0) E.queueOps(0, MAP.OUT[k.k].bonus, 'out:' + k.k); }); k.at = k.own.length;
    }
    // which bonus card does what. 'gone': out of the game, 'back': into the pile again
    var BON = {
      lb01: function () { var P = G().pl[0], k = Math.min(5, P.plant); if (safe('plant')) return 'gone'; if (k) { E.fewer(0, 'plant', k); P.eaten = true; E.hurt(Q, 0, { op: 'rres', r: 'plant' }); } return k >= 3 ? 'gone' : ''; },
      lb02: function () { bite(); if (G().x.x3 || G().out) { pay(2); float(1); } else pay(5); },
      lb03: function () { project(); },
      lb04: function () { if (goal() || G().gen >= 6 && prize()) { my().spent4 = true; return 'gone'; } pay(5); },
      lb05: function () { return tile('city', function (s) { return near(s, function (T) { return T.t === 'ocean' || T.t === 'greenery'; }) >= 2; }) ? 'gone' : ''; },
      lb06: function () { var r = push(false); if (r) return r; furthest(); }, lb15: function () { var r = push(true); if (r) return r; furthest(); }, lb25: function () { push(false); },
      lb07: function () { if (hub()) return 'gone'; project(); }, lb08: contest,
      lb16: function () { var g = G(); if (g.gen % 2 === 0 || g.sister >= OH.SIS_MAX) furthest(true); else { g.sister += g.sister < 30 ? 2 : 1; E.ev({ k: 'sister', p: -1, v: g.sister }); OH.effects(0).forEach(function (x) { if (x.e.e === 'onStep' && !x.e.own) E.queueOps(0, x.e.do, x.src); }); if (co('l28')) pay(2); } },
      lb17: function () { if (BON.lb05() === 'gone') return 'gone'; if (OH.outposts(Q) <= 1) settle(); }, lb18: function () { settle(); var x = nextBonus(); if (x) my().bdrop.push(x); }, lb19: ship, lb20: ship,
      lb21: function () { delegate(); if (me().del && me().mc >= 5) { var c = turnCard(); if (c && CARDS[c].cost % 3 === 0) { pay(-5); delegate(); } } },
      lb22: function () { flagIt(); }, lb23: function () { if (my().own) { my().own = 0; tile('greenery') || fail(); } else my().own = 1; }, lb24: function () { var k = Math.min(3, my().own); if (k) { my().own -= k; pay(k); } else advance(trackOf('power'), true); },
      lb26: function () { sister(); advance(7, true); furthest(); },
      lb27: function () { if (tile('city', function (s) { return near(s, function (T) { return T.t === 'greenery' && T.o === 0; }) > 0; })) { pay(-5); return; } var id = me().played.filter(function (x) { return (CARDS[x].play || []).some(function (o) { return o.op === 'tile' && o.t === 'special'; }); })[0], l = OH.legalSpaces(Q, 'special').filter(function (s) { return near(s, function (T) { return T.t === 'city' && T.o === 0; }) > 0; }); if (id && l.length) { put('special', best(l, ''), id); me().played.splice(me().played.indexOf(id), 1); G().discard.push(id); pay(-3); return; } pay(3); return 'back'; },
      lb28: function () { advance(low(), true); pay(-4); }, lb29: function () { for (var i = 0; i < 2; i++) if (!delegate(true)) pay(2); },
      lb30: function () { var l = E.draw(Math.max(2, at('power'))), w = function (id) { var c = CARDS[id]; return (c.tags.indexOf('science') >= 0 ? 1e4 : 0) + c.cost * 10 + c.tags.length; }; l.sort(function (a, b) { return w(b) - w(a); }); l.slice(2).forEach(function (id) { G().discard.push(id); }); l.slice(0, 2).forEach(function (id) { project(id); }); return 'gone'; },
      lb31: function () { rate(1); }, lb32: function () { if (G().gen % 2) pay(my().pos[low()]); else { var h = high(); advance(low(), true); if (my().pos[h] > 0) my().pos[h]--; } }
    };
    function flagIt() { var g = G(), l = OH.legalSpaces(Q, 'claim'), m; if (!l.length) return; m = Math.max.apply(null, l.map(function (s) { return why('gift', s) + 10 * why('sea', s); })); l = l.filter(function (s) { return why('gift', s) + 10 * why('sea', s) === m; }); var s = l.length > 1 ? byPrice(l) : l[0]; g.claims[s] = Q; E.ev({ k: 'claim', p: Q, s: s }); }
    // ---------- a generation ----------
    function keep(l) { var w = data().want; if (!w) return function () { return 0; }; return function (id) { var c = CARDS[id]; return w[0] === 'dear' ? c.cost : w[0] === 'many' ? c.tags.length + (c.type === 'event' ? 1 : 0) : w.reduce(function (s, t, i) { return s + (c.tags.filter(function (x) { return x === t; }).length + (t === 'event' && c.type === 'event' ? 1 : 0)) * Math.pow(10, w.length - i); }, 0); }; }
    function deck(cards) {   // this generation's cards: the projects, a bonus card, and those that come every time
      var L = my(), k = L.pile.length || L.bdrop.length ? nextBonus() : null; L.act = cards.slice(); if (k && !(G().gen === 1 && data().noBonus)) L.act.push(k); else if (k) L.pile.push(k); if (data().noBonus && G().gen > 1) { var k2 = nextBonus(); if (k2) L.act.push(k2); }
      L.act = L.act.concat(gens()); L.turned = 0; before(); L.act = E.shuffle(L.act);
    }
    function before() {   // what its company does before anybody acts
      var L = my(), g = G(); if (co('l36')) L.own = 1; if (co('l38')) L.act = L.act.concat(E.draw(g.gen >= 9 ? 2 : 1)); if (co('l40') && L.own >= 5) { L.own -= 5; advance(6, true); } if (co('l45') && L.own >= 10) { L.own -= 10; tile('city'); rate(1); }
      if (co('l42')) { if (g.gen > 1 && (g.gen < 6 || g.gen > 9)) goal(); else if (g.gen > 5) prize(); }
      if (co('l32')) { var pr = L.act.filter(function (id) { return !CARDS[id].bonus; }); if (pr.length) { var w = pr.sort(function (a, b) { return CARDS[a].tags.length - CARDS[b].tags.length; })[0]; L.act.splice(L.act.indexOf(w), 1); g.discard.push(w); } }
    }
    function floats(cards) { var L = my(), shut = G().milestones.float !== undefined || Object.keys(G().milestones).length >= 3 || !G().x.x3; if (shut && L.fl >= 5) { L.fl -= 5; if (co('l34')) warm(1); return cards.concat(E.draw(1)); } return cards; }
    function found(want) {   // after you have a company it takes one too, and gets its first cards
      var g = G(), L = my(), P = me(), l = Object.keys(D.CORP).filter(function (k) { return (D.CORP[k].need || []).every(function (b) { return b.split('|').some(function (x) { return g.x[x]; }); }); });
      L.co = want === true ? l[Math.floor(E.rnd() * l.length)] : D.CORP[want] ? want : null; P.corp = L.co || 'l00'; L.own = 0; var C = data(), drop = function (k) { L.pile = L.pile.filter(function (x) { return x !== k; }); }; L.out = C.out || []; L.out.forEach(drop);
      if (C.mc) pay(C.mc); if (C.tr) P.tr += C.tr; if (C.into) L.pile.push(C.into); (C.seed || []).forEach(function (t) { var id = find(function (c) { return c.tags.indexOf(t) >= 0; }); if (id) L.pile.push(id); }); L.pile = E.shuffle(L.pile); if (C.last) L.pile.unshift(C.last); if (C.gen === 'lb04') drop('lb04');
      if (co('l43')) L.own = { white: 0, black: 0 }; if (co('l35')) L.own = 1; if (co('l36')) L.own = 1; if (C.fl) L.fl += C.fl; if (co('l40')) L.own = 2;
      if (co('l10')) tile('city'); if (co('l18')) flagIt(); if (co('l22')) { tile('greenery'); L.own = 1; drop('lb07'); hub(); } if (co('l33')) settle(); if (co('l30') && g.outLeft && g.outLeft.length) { var k = g.outLeft.splice(Math.floor(E.rnd() * g.outLeft.length), 1)[0]; g.out.push({ k: k, at: 1, own: [], ship: -1, shut: false }); }
      (C.tags || []).forEach(function (t) { advance(trackOf(t)); tagWatch(t); if (co('l21') && t === 'science') rate(1); }); if (L.co) say('founded ' + C.name + '.');
      deck(E.draw((L.lvl === 'brutal' ? 4 : L.lvl === 'gentle' ? 2 : 3) + (OH.openersOn() ? 3 : 0) + (C.extra || 0)));
    }
    function limit() { return OH.openersOn() ? 18 : 20; }
    function rateOf() { return Math.max(1, Math.min(8, limit() - G().gen)); }   // credits for a point: 8 up to generation 12, then one less each time
    return {
      count: function () { var L = my(); return !L ? 0 : L.act.concat(L.pile, L.bdrop).filter(function (id) { return !CARDS[id].bonus; }).length; },
      bot: {
        born: function (o) {
          var g = G(), P = me(), want = o.x11 === true ? 'normal' : o.x11; g.x.x11 = want; P.bot = true; P.name = 'The lone rival'; P.corp = 'l00'; g.deck = P.offer.cards.concat(g.deck); if (P.offer.openers) g.openDeck = P.offer.openers.concat(g.openDeck); P.offer = null; P.openers = []; if (g.co) { P.tr = 10; P.lobby = false; }
          var pile = ['lb01', 'lb02', 'lb03', 'lb04', g.out ? 'lb17' : 'lb05', g.x.x3 ? 'lb15' : 'lb06', 'lb07', 'lb08'].concat(g.out ? ['lb18'] : []); if (g.out) g.out.forEach(function (t) { t.shut = false; });
          g.lone = { lvl: want, pos: [0, 0, 0, 0, 0, 0, 0, 0], hi: [0, 0, 0, 0, 0, 0, 0, 0], act: [], pile: E.shuffle(pile), bdrop: [], gone: 0, fl: 0, store: {}, co: null, own: 0, want: o.rival === undefined ? false : o.rival };
        },
        found: function () { found(my().want); }, limit: limit, rateOf: rateOf, humanPlayed: humanPlayed, store: store, settled: function () { settled(); }, tower: function () { if (me().mc >= 2) { pay(-2); advance(low(), true); } }, sisterStep: function () { if (co('l28')) pay(2); }, city: function () { if (co('l10')) pay(2); }, wet: wet, borders: borders,
        research: function () { var L = my(); if (co('l26') || co('l34')) float(1); deck(floats(E.draw(L.lvl === 'brutal' ? 4 : L.lvl === 'gentle' ? 2 : 3))); },
        pick: function (l) { var w = keep(l), v = l.map(w), m = Math.max.apply(null, v), b = l.filter(function (x, i) { return v[i] === m; }); return b[Math.floor(E.rnd() * b.length)]; },
        drafted: function (l) { l = l.slice(); var L = my(), w = keep(l); if (co('l26') || co('l34')) float(1); if (L.lvl === 'gentle') G().discard.push(l.shift()); if (L.lvl !== 'brutal') { var v = l.map(w), m = Math.min.apply(null, v), b = l.filter(function (x, i) { return v[i] === m; }), shut = floats([]); if (shut.length) l = l.concat(shut).slice(0, 5); else { var x = b[Math.floor(E.rnd() * b.length)]; l = l.filter(function (y) { return y !== x; }); G().discard.push(x); } } deck(l); },
        turn: function () {   // one card, or the turn is over for it
          var L = my(), g = G(), id, have = Object.keys(g.milestones).filter(function (k) { return g.milestones[k] === Q; }).length;
          if (!L.turned++ && /hard|brutal/.test(L.lvl) && me().mc >= 8 && have < 3 && goals().length >= 3 - have && goal()) pay(-8);
          id = L.act.pop(); L.last = id; if (CARDS[id].bonus) bonus(id); else project(id); if (co('l07') && CARDS[id].bonus) return;
        },
        last: function () { for (var i = 0; i < 7; i++) if (board(key(), i)[my().pos[i] + 1] === 'G' && my().hi[i] <= my().pos[i]) { if (tile('greenery', null, true)) my().hi[i] = ++my().pos[i]; else fail(); } },
        metric: metric, edge: prizeEdge,
        tag: function (t) { var v = at(t); return t === 'wild' ? 0 : t === 'jovian' ? Math.floor(v / 2) : v; },
        can: function (o) { var i = { steel: 0, ti: 1, mc: 2, energy: 4, heat: 5, plant: 6 }[o.r]; return o.op === 'rprod' ? my().pos[i] >= o.n : me().mc > 0; },
        hit: function (p, o) {   // your cards against it: credits stand for everything, a lost production is a step back
          var k; if (o.op === 'rprod') { var i = { steel: 0, ti: 1, mc: 2, energy: 4, heat: 5, plant: 6 }[o.r]; my().pos[i] = Math.max(0, my().pos[i] - o.n); E.ev({ k: 'track', p: Q, i: i, v: my().pos[i], down: true }); say('went ' + o.n + ' back on a track.'); return; }
          k = Math.min(o.n, me().mc); me().mc -= k; E.ev({ k: 'gain', p: Q, r: 'mc', n: -k, by: p }); say('lost ' + k + ' credits.'); if (o.op === 'steal') E.more(p, o.r, k); return k;
        },
        points: function (s) {   // hub, credits and (hard) its projects' points lie under cards
          var g = G(), P = me(), L = my(); for (var t in g.tiles) if (g.tiles[t].card === 'hub') s.cards += E.sp(t).adj.filter(function (a) { return !g.tiles[a] || g.tiles[a].o !== 0; }).length; s.cards += Math.floor(P.mc / rateOf()); if (/hard|brutal/.test(L.lvl)) s.cards += laid(function (c) { return c.vp && !(c.vp < 0); }); if (co('l25')) s.cards += L.own;
        },
        // for the table: its eight tracks as they lie there
        tracks: function () { var o = []; for (var i = 0; i < n(); i++) o.push({ tags: D.BOARD[key()][i][0], at: my().pos[i], hi: my().hi[i], top: top(i), on: board(key(), i) }); return o; }
      }
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
