/* "Boxes and cards" (shell/gx-boxes.js): every circuit, card and token of each box, from the game's own tables. The switches are those of "Your race" (UI.set.exp). */
var BXP = (function () {
  var cache;
  function deck() {   /* the start deck of one car, as the game deals it */
    if (!cache) { var c = newGame({ track: 'canyon', n: 2, humans: 1, seed: 1 }).cars[0]; cache = c.deck.concat(c.hand, c.disc).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(); }
    return cache;
  }
  var pre = function (p, a) { return a.map(function (x) { return p + ':' + x; }); }, inB = function (b) { return function (x) { return (x.exp || 0) === b; }; };
  var circuits = function (b) { return { k: 'tr', l: 'Circuits', ids: pre('tr', Object.keys(TRACKDEFS).filter(function (k) { var d = TRACKDEFS[k]; return d.full && !d.hidden && (d.exp || 0) === b; })) }; };
  var garage = function (k, l, b, adv) { return { k: k, l: l, ids: pre('c', GARAGE.filter(function (g) { return (g[3] || 0) === b && (adv == null || (g[0] > 17) === adv); }).map(function (g) { return 'u:g' + g[0]; })) }; };
  var sponsors = function (b) { return { k: 'sp', l: 'Sponsor cards', ids: pre('c', SPONSOR.filter(function (q) { return (q[4] || 0) === b; }).map(function (q) { return 'u:' + q[0]; })) }; };
  var events = function (b) { return { k: 'ev', l: 'Event cards', ids: pre('e', EVENTS.filter(inB(b)).map(function (e) { return e.id; })) }; };
  var symbols = function (b) { return { k: 'sy', l: 'Card symbols', extra: 1, note: 'What the little signs on the cards mean.', ids: pre('sy', SYMBOLS.filter(function (y) { return (y[5] || 0) === b; }).map(function (y) { return y[0]; })) }; };
  var GR = {
    0: function () {
      var d = deck(), own = d.filter(function (x) { return !upgId(x) && x !== 'H' && x !== 'X'; });
      return [circuits(0), { k: 'sc', l: 'Speed cards', note: 'Three of each for every car.', ids: pre('c', own) }, { k: 'st', l: 'Start, stress and heat cards', ids: pre('c', START_UPG.map(function (u) { return 'u:' + u; }).concat(d.filter(function (x) { return x === 'X' || x === 'H'; }))) },
        garage('gr', 'Regular garage cards', 0, false), garage('ga', 'Advanced garage cards', 0, true), sponsors(0),
        { k: 'w', l: 'Weather tokens', ids: pre('w', Object.keys(WEATHERS)) }, { k: 'r', l: 'Road signs', note: 'Two of each in the box.', ids: pre('r', Object.keys(ROADS)) },
        { k: 'l', l: 'Automated rival cards', ids: pre('l', LEGEND_CARDS.map(function (x, i) { return i; })) }, events(0), symbols(0)];
    },
    4: function () {
      var rows = []; RIVAL_PACK.forEach(function (p, i) { RIVAL_ROWS.forEach(function (r, k) { rows.push(i * 12 + k); }); });
      return [{ k: 'rc', l: 'Automated rival cards', ids: pre('rc', rows) }, { k: 'ab', l: 'Ability cards', note: 'The same pair of tricks can stand on more than one card.', ids: pre('ab', rows) }, sponsors(4)];
    }
  };
  [1, 2, 3].forEach(function (b) { GR[b] = function () { return [circuits(b), garage('ga', 'Advanced garage cards', b), sponsors(b), events(b), symbols(b)]; }; });

  var dot = function (col) { return '<i style="display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid var(--ink);background:' + COLS[col].hex + '"></i> '; };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var chips = function (rows) { return '<span class="bprv">' + rows.map(function (r, col) { return '<span>' + dot(col) + cap(COLS[col].id) + ' <b>' + r + '</b></span>'; }).join('') + '</span>'; };
  function trackPic(id) {   /* the circuit as the game builds it, corner lines marked */
    var t = TK[id], pts = t.dense.map(function (p) { return p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' '), m = t.list.map(function (k) { var q = t.at(k.idx * t.seg); return '<path d="M0-62V62" stroke="#ffd35a" stroke-width="30" transform="translate(' + q.x.toFixed(0) + ' ' + q.y.toFixed(0) + ') rotate(' + (q.a * 57.2958).toFixed(0) + ')"/>'; }).join(''), s = t.at(0);
    return '<svg viewBox="80 0 1900 1210" aria-hidden="true"><polygon points="' + pts + '" fill="none" stroke="#2a2140" stroke-width="100" stroke-linejoin="round"/><polygon points="' + pts + '" fill="none" stroke="#8d82a0" stroke-width="64" stroke-linejoin="round"/>' + m + '<path d="M0-62V62" stroke="#fff" stroke-width="44" stroke-dasharray="20 12" transform="translate(' + s.x.toFixed(0) + ' ' + s.y.toFixed(0) + ') rotate(' + (s.a * 57.2958).toFixed(0) + ')"/></svg>';
  }
  var SIGN = { high: ['#23694a', '+1'], low: ['#b3271a', '-1'], over: ['#2a2140', 'Oil'], slip: ['#1f7f8c', 'Slip +1'], boost: ['#23694a', 'Free boost'], sky: ['#5a4a92', 'Weather'] };
  var corners = function (press) { return andList(press.map(cornerName)) || 'none'; };
  var fc = function (x) { return '<span class="bpcd">' + x.map(function (c) { return card(c); }).join('') + '</span>'; };
  function info(id) {
    var i = id.indexOf(':'), t = id.slice(0, i), k = id.slice(i + 1), u = upgId(k);
    if (t === 'c') {
      if (!u) return { n: k === 'H' ? 'Heat card' : k === 'X' ? 'Stress card' : 'Speed card ' + k, ty: k === 'H' ? 'Heat' : k === 'X' ? 'Stress' : 'Speed', face: card(k), x: cardText(k) };
      var c = UPG[u], sp = c.spon, from = c.start ? 'Start card' : sp ? 'Sponsor card, one use, ' + SPONSOR_COPIES + ' in the box' : (c.adv ? 'Advanced' : 'Regular') + ' garage card ' + c.no + ', ' + GARAGE_COPIES + ' in the box';
      return { n: c.name, ty: from, face: card(c.hot ? 'H' : k), x: c.txt, y: c.start || c.hot ? [] : SYMBOLS.filter(function (y) { return c[y[0]]; }).map(function (y) { return [y[1], symText(y[0], c[y[0]], 1) + (y[3] ? ' Must be done.' : '')]; }) };
    }
    if (t === 'tr') {
      var d = TRACKDEFS[k], trk = TK[k], legs = d.legs || [];
      var y = [['Corners', trk.list.map(function (q, n) { return cornerName(n) + ' limit ' + q.limit; }).join(', ') + '.'], ['Rival lines', legs.join(', ') + ' spaces before the corners.']];
      if (d.flood) y.push(['Water', 'Start your turn on it: every gear down costs 1 heat more.']); if (d.tunnel) y.push(['Tunnels', 'Inside, no card leaves your hand for the discard.']);
      if (d.gravel) y.push(['Gravel', 'End your turn on it: 1 heat, if you have one. Often only the outside lane has it.']); if (d.chic) y.push(['Blue signs', 'Two lines close together. Pay for each. They share one road sign.']);
      if (d.eng || d.x) y.push(['Your car', (d.eng || ENGINE0) + ' heat and ' + (d.x || 3) + ' stress on this circuit.']);
      if (k === 'cactus') y.push(['Missing', 'The 5 press letters on this circuit card are not public. The one event here uses corner C.']);
      return { n: d.name, ty: 'Circuit, ' + d.N + ' spaces, ' + plural(d.laps, 'lap'), pic: trackPic(k), x: d.blurb, y: y };
    }
    if (t === 'w') { var w = WEATHERS[k], s = w.set, cards = s.x ? ['X'] : s.deck || s.disc ? ['H', 'H', 'H'] : ['H']; return { n: w.name, ty: 'Weather token', face: fc(cards), x: w.txt, y: Object.keys(w.zone).map(function (z) { return ['In a Weather Zone', ZONETXT[z]]; }) }; }
    if (t === 'r') { var r = ROADS[k], g = SIGN[k]; return { n: r.name, ty: 'Road sign, ' + (r.sector ? 'for the stretch after a corner' : 'at a corner'), pic: '<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M100 70V106" stroke="#4b3626" stroke-width="8"/><rect x="8" y="14" width="184" height="64" rx="12" fill="' + g[0] + '" stroke="#fffaf0" stroke-width="6"/><text x="100" y="58" text-anchor="middle" font-size="34" font-weight="700" fill="#fffaf0">' + g[1] + '</text></svg>', x: r.txt }; }
    if (t === 'l') return { n: 'Rival card ' + (+k + 1), ty: 'Automated rivals, base box', html: chips(LEGEND_CARDS[k].map(function (q) { return q[0] + ' · ' + q[1]; })), x: 'Each colour reads its own pair: the corner number it takes past the yellow line, and its top speed.' };
    if (t === 'rc') {
      var p = Math.floor(k / 12), row = RIVAL_ROWS[k % 12];
      return { n: cap(RIVAL_PACK[p]) + ' rival card ' + (k % 12 + 1), ty: 'Automated rivals, rivals box', html: chips(row.map(function (v) { return v + (RIVAL_STARS[p].indexOf(v) >= 0 ? ' ★' : ''); })), x: 'Each colour reads its own top speed. Corner number: 0 under 11, 1 under 15, 2 under 19, else 3. A star allows the trick (not at level 1).' };
    }
    if (t === 'ab') { var a = abilityCard(+k); return { n: 'Ability card ' + (+k + 1), ty: ABILITIES[a[0]][0] + ' and ' + ABILITIES[a[1]][0], html: abilityFace(+k, true) }; }
    if (t === 'e') {
      var e = EVENTS.filter(function (x) { return x.id === k; })[0];
      return { n: e.name, ty: 'Event, season ' + e.season + ', race ' + e.race, pic: trackPic(e.track), x: e.txt, y: [['Circuit', TRACKDEFS[e.track].name + '.'], ['Sponsor cards at the start', String(e.spon) + '.'], ['Press at corner', corners(e.press) + '.']] };
    }
    var q = SYMBOLS.filter(function (y) { return y[0] === k; })[0], art = window.gxExp && gxExp('icon-' + k);
    return { n: q[1], ty: 'Card symbol', pic: art ? '<img alt="" src="' + art + '">' : '', x: q[2].replace(/#/g, 'n').replace('(s)', 's') + (q[3] ? ' Must be done.' : '') };
  }

  var box = function (n, name, d, book, more) { return Object.assign({ b: typeof n === 'number' ? (n ? 'x' + n : 'base') : n, n: name, d: d, book: book, what: 'cards and pieces', groups: function () { return GR[n]().filter(function (g) { return g.ids.length; }); } }, more); };
  var extraCar = function (b, heat) { return 'Also in this box: 1 car with mat and gear stick, 12 speed, 3 start, ' + heat + ' heat and ' + EXP_STRESS[b] + ' stress cards (the same faces as in the base box), 2 circuit cards and a score pad.'; };
  var B = [
    box(0, 'Base box', 'Four circuits, the garage, weather, road signs, automated rivals and three seasons.', 97, { p: 'Also in this box: 6 cars with mats and gear sticks, 72 speed, 18 start, 37 stress and 48 heat cards (copies of the faces above), 4 circuit cards (shown with their circuits), 2 press markers, a score pad and 2 mats for seasons and rivals.' }),
    box(1, 'Rain box', 'Water on the road, deep cooling and a fourth season.', 13, { k: ['1'], p: extraCar(1, 15), print: 'Missing: the 5 press letters of the Cactus Bend circuit card (not public).' }),
    box(2, 'Tunnel box', 'Dark road, draft and a fifth season.', 13, { k: ['2'], p: extraCar(2, 9) }),
    box(3, 'Gravel box', 'Stones, slipstream again and a sixth season.', 13, { k: ['3'], p: extraCar(3, 15) }),
    box(4, 'Rivals box', 'Automated rivals with tricks, and new sponsors.', 75, { k: ['4'], p: 'The 12 rival marker cards have no card here: the names of the two arch-rivals stand in the race info and on their page.', print: 'The list of the rival and ability cards is not public: the numbers and shares not seen in photos are ours.' }),
    box('promo', 'Promo circuits and cards', 'Small give-aways.', 0, { say: 'missing: not public', inL: 'missing', inT: 'not in the game', groups: function () { return []; }, p: 'No list of these circuits and cards is public, so they are not in the game.' })
  ];
  var has = function (n) { return (UI.set.exp || []).indexOf(+n) >= 0; };
  return GXBOX({ boxes: B, card: info, open: '[data-bx-open]', tilesL: '', get: has,
    put: function (n, v) { var a = (UI.set.exp || []).filter(function (x) { return x !== +n; }); if (v) a.push(+n); UI.set.exp = a.sort(); boxFix(); }, save: setSave,
    title: function () { return !$('#title').hidden; }, render: function () { if (!$('#title').hidden && $('#modal').hidden) showTitle(); }, play: function () { startGame(); } });
})();
