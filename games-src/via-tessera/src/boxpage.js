// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: cards, tiles and maps, box by box =====================
// book = the published number of different printed pieces with a face or a rule (coverage.json). Ids come from the game's tables.
// The switches are those of "Maps and options" (UI.opt, saved by saveOpts). Printed counters without a face of their own are named in each box's note.
const BXP = (() => {
  const D = VT.D, L = D.LONE, T = (t, l) => l.map(x => t + ':' + x), flat = l => [].concat(...l), seq = n => [...Array(n).keys()];
  // printed numbers per map (coverage.json): cities, regions, roads, sea lanes or (one number) roads and lanes together
  const PRINT = { small: { c: 26, r: 11, land: 40, sea: 23 }, large: { c: 31, r: 12, land: 44, sea: 35 }, strait: { c: 28, r: 10, land: 37, sea: 33 }, coast: { c: 23, r: 9, land: 34, sea: 24 }, isles: { c: 25, lines: 58 }, seas: { c: 30, lines: 77 }, copper: { c: 30, lines: 71 },
    misty: { c: 23, r: 10 }, rivers: { c: 30, r: 12, forts: 10 }, coasts: { c: 25, r: 10, harbours: 6 }, narrow: { c: 20, r: 8 }, river: { c: 22, squares: 2 }, bull: { c: 20 }, three: { c: 22, r: 9 }, quarters: { c: 25, sites: 5 }, oursea: { c: 30 }, narrowsea: { c: 23 } };
  const WHAT = { c: 'cities', r: 'regions', land: 'roads', sea: 'sea lanes', lines: 'roads and sea lanes', forts: 'forts', harbours: 'harbour towns', squares: 'special squares', sites: 'ship track sites' };
  function counts(id) {
    const m = D.MAPS[id], n = (t) => (m.ROUTES || []).filter(r => r.t === t).length;
    return { c: m.CITIES.filter(c => id === 'small' || id === 'large' || c.L).length, r: m.PROVS.length, land: n('land'), sea: n('sea'), lines: (m.ROUTES || []).length, forts: m.CITIES.filter(c => c.fort).length, harbours: (m.HARB || []).length, squares: m.CITIES.filter(c => c.sq).length, sites: m.CITIES.filter(c => c.site != null).length };
  }
  const mapGaps = () => flat(Object.keys(PRINT).map(id => { const h = counts(id); return Object.keys(PRINT[id]).filter(k => h[k] !== PRINT[id][k]).map(k => D.mapName(id) + ': ' + h[k] + ' of ' + PRINT[id][k] + ' ' + WHAT[k]); }));

  // ---- pictures: the game's own faces ----
  const sp = h => h.replace('<button type="button"', '<span').replace('</button>', '</span>');
  const cardFace = id => sp(cardHTML(id, '', 'tabindex="-1"'));
  const chip = (n, ic, cls) => `<span class="cd"><span class="nm top ${cls || 'own'}">${n}</span>${icon(ic, 'art')}</span>`;
  const tile = id => { const t = D.TILES[id], i = t.role && D.ACTS[t.role] ? D.ACTS[t.role].icon : t.role === 'end' ? 'laurel' : 'scroll'; return `<span class="ft ${t.blue ? 'blue' : 'green'}"><b>${esc(t.n)}</b>${icon(i)}<span>${esc(D.tileK(id, true))}</span></span>`; };
  const svg = (vb, draw) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', 'bxpic'); draw(s); return s.outerHTML; };
  function mapPic(id) {
    const m = D.MAPS[id], by = {}; m.CITIES.forEach(c => by[c.id] = c); const img = mosaic(id);
    return `<svg class="cpic" viewBox="0 0 ${VTART.W} ${VTART.H}">${img ? `<image href="${img}" width="${VTART.W}" height="${VTART.H}" preserveAspectRatio="none"/>` : ''}${(m.ROUTES || []).map(r => `<line x1="${by[r.a].x}" y1="${by[r.a].y}" x2="${by[r.b].x}" y2="${by[r.b].y}" stroke="${r.t === 'sea' ? '#1f5f86' : '#7a4a2a'}" stroke-width="7"/>`).join('')}${m.CITIES.map(c => `<circle cx="${c.x}" cy="${c.y}" r="13" fill="#fdf8ec" stroke="#2b2018" stroke-width="4"/>`).join('')}</svg>`;
  }

  // ---- the lists ----
  const hands = (g, n) => flat(seq(n).map(i => D.HAND(g, i)));
  const solo = () => ({ np: 1, lone: { mode: 'solo', fst: 0 } }), coop = () => ({ np: 2, lone: { mode: 'coop', fst: 0 } });
  const team = () => ({ np: 6, team: true, fst: 0 });
  const seats = D.START_COINS.length;
  const coopHands = () => L.hand(coop(), 0).concat(L.hand(coop(), 1));
  const special = () => [L.GOV].concat([...new Set(coopHands())].filter(id => D.START_HAND.indexOf(id) < 0 && L.HIS.concat(L.HIS2).indexOf(id) < 0 && id !== D.DUO && id !== D.COURIER));
  const tiles = (box, blue) => T('f', Object.keys(D.TILES).filter(k => D.TILES[k].box === box && D.TILES[k].blue === blue));
  const maps = (...ids) => ({ k: 'm', l: 'Maps', ids: T('m', ids) });
  const volc = () => flat(Object.keys(D.MAPS.volcano.VOLC).map(r => seq(4).map(() => 'vr:' + r))).concat(D.VOLC_NEUTRAL.map((t, i) => 'vn:' + i));
  const GR = {
    base: () => [{ k: 's', l: 'Starting cards of the five players', ids: T('c', hands({}, seats)) }]
      .concat(D.DECK_STACKS(seats).map((s, i) => ({ k: 'd' + i, l: 'Market deck ' + ['I', 'II', 'III', 'IV', 'V'][i], ids: T('c', s) })),
        { k: 't', l: 'Tiles', ids: ['T:laurel', 'T:gov'] }, maps('small', 'large'),
        { k: 'k', l: 'City tokens', ids: flat(Object.keys(D.TOKENS).map(a => D.TOKENS[a].map(g => 'k:' + a + ':' + g))) }),
    x1: () => [maps('misty', 'rivers')],
    x2: () => [{ k: 'g', l: 'Salt', ids: ['s:salt'] }, { k: 'sk', l: 'Salt city tokens', ids: T('sk', Object.keys(D.SALT_SWAP)) }, { k: 'fb', l: 'Forum tiles, blue', ids: tiles(1, true) }, { k: 'fg', l: 'Forum tiles, green', ids: tiles(1, false) }, maps('strait', 'coast')],
    x3: () => [maps('coasts', 'narrow')],
    x4: () => [{ k: 'fb', l: 'Forum tiles, blue', ids: tiles(2, true) }, { k: 'fg', l: 'Forum tiles, green', ids: tiles(2, false) }],
    x5: () => [maps('river', 'bull')],
    x6: () => [{ k: 'sc', l: 'Scholar, one per player', ids: seq(seats).map(() => 'c:' + D.SCHOLAR) },
      { k: 'cd', l: 'Card display, the other side', ids: ['cd:wine'] },
      { k: 'two', l: 'Two-in-one market cards', ids: T('c', flat(D.STACKS({ np: seats, venus: true })).filter(id => D.CARDS[id].acts)) },
      { k: 'th', l: 'Team starting cards, six seats', ids: T('c', hands(team(), 6)) },
      { k: 'tm', l: 'Team market cards', ids: T('c', flat(D.STACKS(team()))) }, maps('isles', 'seas', 'copper')],
    x7: () => [{ k: 't', l: 'Fish Master', ids: ['T:fish'] }, { k: 'mk', l: 'Fish market boards', ids: T('mk', Object.keys(D.FMARKET)) }, maps('three'), { k: 'st', l: 'Stalls on those boards', extra: 1, ids: T('st', Object.keys(D.STALLS)) }],
    x8: () => [{ k: 'y', l: 'Alone: your starting cards', ids: T('c', L.hand(solo(), 0)) }, { k: 'h', l: 'Alone: cards of Nemo', ids: T('c', L.HIS) }, { k: 'sm', l: 'Alone: market', ids: T('c', flat(L.stacks(solo()))) },
      { k: 'th', l: 'With a partner: your cards', ids: T('c', coopHands()) }, { k: 'n2', l: 'With a partner: cards of Nemo', ids: T('c', L.HIS2) }, { k: 'tm', l: 'With a partner: market', ids: T('c', flat(L.stacks(coop()))) },
      { k: 'sp', l: 'Special cards', note: 'The cards made only for games with Nemo. They are also in the hands above.', ids: T('c', special()) },
      { k: 'v', l: 'Veto, for two players and Nemo', ids: ['v:veto', 'v:veto'] }, { k: 'di', l: 'Dice', ids: T('die', Object.keys(L.DICE)) }],
    x9: () => [maps('quarters', 'volcano'), { k: 'vo', l: 'Volcano tiles', ids: volc() }],
    x10: () => [maps('oursea', 'narrowsea'), { k: 'bx', l: 'Bonus spaces for carts', ids: T('bx', Object.keys(D.BOXES)) }]
  };

  // ---- one piece ----
  const cost = c => Object.keys(c.cost).map(g => c.cost[g] + ' ' + gn(g, c.cost[g])).join(' and ');
  const rule = c => c.acts ? c.acts.map(a => [D.ACTS[a].n, actRule(a) || D.ACTS[a].what]) : actRule(c.act) && !c.pm ? [['Rule', actRule(c.act)]] : [];
  const DIE = { card: ['Card die', 'Which market card Nemo takes.'], crew: ['Crew die', 'What new piece Nemo gets.'], trade: ['Trader die', 'The good Nemo builds by.'], buy: ['Patron die', 'The good Nemo builds by.'] };
  const FACE = { L: 'cart', S: 'ship', best: 'his best', 1: '1' };
  function card(id) {
    const a = id.split(':'), t = a[0], k = a[1];
    if (t === 'c') {
      const c = D.CARDS[k], gs = c.gods || [c.god], act = c.act === 'spec' ? 'Maker' : c.acts ? 'two roles' : D.ACTS[c.act].n;
      return { n: c.n, ty: (c.deck ? 'Market card, deck ' + ['I', 'II', 'III', 'IV', 'V'][c.deck - 1] : 'Starting card') + ', ' + act + (cost(c) ? '. Costs ' + cost(c) : ''), face: cardFace(+k), x: cardWhat(c),
        y: rule(c).concat(gs.map(g => { const x = D.ALLGODS.filter(y => y.id === g)[0]; return ['Scores for ' + x.n, x.rule]; })) };
    }
    if (t === 'm') {
      const m = D.MAPS[k], h = counts(k), p = PRINT[k], on = Object.keys(p || { c: 0, r: 0, land: 0, sea: 0 }), n = m.np || (k === 'large' ? [3, 5] : [2, 4]);
      return { n: D.mapName(k), ty: 'Map, ' + n[0] + ' to ' + n[1] + ' players', pic: mapPic(k), x: m.t || '', y: [['On this map', on.map(q => h[q] + ' ' + WHAT[q]).join(', ')]].concat(p ? [['Printed', on.map(q => p[q] + ' ' + WHAT[q]).join(', ')]] : []) };
    }
    if (t === 'T') {
      if (k === 'laurel') return { n: 'Laurel', ty: 'End card', face: chip('Laurel', 'laurel'), x: 'The last market card or your 15th house takes it: ' + D.LAUREL_VP + ' points. Everybody else gets one last turn.' };
      if (k === 'gov') return { n: 'Grand Governor', ty: 'Tile', face: chip('Grand', 'crown'), x: 'As Governor you get the bonus good twice, then the tile passes to the right. It also decides ties.' };
      return { n: 'Fish Master', ty: 'Tile', face: chip('Master', 'fish'), x: 'Takes the place of the Grand Governor in games with the fish market. It decides ties.' };
    }
    if (t === 'k') { const g = a[2]; return { n: D.GOOD_NAME[g].replace(/^./, x => x.toUpperCase()) + ' city, letter ' + k, ty: 'City token', face: gIcon(g, 'bxg'), x: 'Makes ' + D.GOOD_NAME[g] + '. A house here costs ' + D.CITY_COIN[g] + ' coins for each house in the city, yours counted, and its goods.' }; }
    if (t === 's') return { n: 'Salt', ty: 'Good', face: gIcon('salt', 'bxg'), x: 'Salt stands for any other good when you pay. It is worth ' + D.PRICE.salt + ' coins at the end.' };
    if (t === 'sk') return { n: 'Salt city, letter ' + k, ty: 'City token', face: gIcon('salt', 'bxg'), x: 'Makes salt. In a game without salt it is a ' + D.GOOD_NAME[D.SALT_SWAP[k]].replace(/s$/, '') + ' city.' };
    if (t === 'f') { const f = D.TILES[k]; return { n: f.n, ty: 'Forum tile, ' + (f.blue ? 'blue: stays all game' : 'green: used once'), face: tile(k), x: D.tileText(k, true), y: [['When', tileWhen(f)]] }; }
    if (t === 'mk') return { n: k === 'coast' ? 'Harbour market' : 'Hillside market', ty: 'Fish market board', face: `<span class="bxst">${D.FMARKET[k].map(s => '<i>' + s.map(x => esc(D.STALLS[x].n)).join(', ') + '</i>').join('')}</span>`, x: k === 'coast' ? 'Ten stalls, one at each step of the way.' : 'Five steps with two stalls each.' };
    if (t === 'st') { const s = D.STALLS[k]; return { n: s.n, ty: 'Market stall, ' + s.f + ' fish', face: `<span class="stall"><span class="fc">${icon('fish').repeat(s.f)}</span><b>${esc(s.n)}</b><span>${esc(s.w)}</span></span>`, x: s.t || s.w }; }
    if (t === 'cd') { const sur = D.WINE_SURCHARGE.map(x => Object.keys(x).map(g => x[g] + ' ' + (g === 'any' ? 'good of your choice' : D.GOOD_NAME[g])).join(' and ') || 'nothing'); return { n: 'Wine display', ty: 'Card display, the other side', face: gIcon('wine', 'bxg'), x: 'Turned over, the display asks for other extra costs. Choose it under Maps and options.', y: [['Extra cost, slot 1 to 7', sur.join('; ') + '.']] }; }
    if (t === 'v') return { n: 'Veto', ty: 'Card for two players and Nemo', face: chip('Veto', 'masks'), x: 'Once a game each player may make Nemo roll a die again.' };
    if (t === 'die') { const f = L.DICE[k].map(v => FACE[v] || D.GOOD_NAME[v] || v); return { n: DIE[k][0], ty: 'Die with six faces', face: `<span class="bxdie">${f.map(v => '<i>' + v + '</i>').join('')}</span>`, x: DIE[k][1], y: [['Faces', f.join(', ')]], foot: ['Three faces are seen in the published pictures, the other three are our best guess.'] }; }
    if (t === 'vr' || t === 'vn') {
      const v = t === 'vr' ? { g: D.MAPS.volcano.VOLC[k] } : D.VOLC_NEUTRAL[k], pv = t === 'vr' && D.MAPS.volcano.PROVS.filter(p => p.id === k)[0], gain = [v.g && '1 ' + (v.g === 'tool' ? 'tool' : D.GOOD_NAME[v.g]), v.c && v.c + (v.c === 1 ? ' coin' : ' coins')].filter(Boolean).join(' and ');
      return { n: pv ? 'Volcano: ' + pv.n : 'Volcano: ' + gain, ty: 'Volcano tile', face: `<span class="bxvo">${svg('-24 -26 48 46', s => volcanoSVG(0, 0, 40, pv ? 2 : 0, s))}${v.g ? gIcon(v.g) : `<b>${v.c} coins</b>`}</span>`, x: 'A Herald draws it: you take ' + gain + '.' + (pv ? ' ' + pv.n + ' moves one stage: first a sign, then no bonus good, then no more houses, then no production.' : ' No region changes.') };
    }
    return { n: 'Space ' + k, ty: 'Bonus space for a cart', face: `<span class="bxsp">${svg('-30 -18 60 36', s => prizePic(k, 0, 0, s))}</span>`, x: 'A cart that moves here may ' + (k === 'L' ? 'give ' : '') + PRIZE[k] + '.' };
  }

  const box = (b, n, d, book, o) => Object.assign({ b, n, d, book, what: 'cards, tiles and maps', inL: 'maps', inT: 'choose a map under Maps and options', groups: GR[b] }, o);
  const B = [box('base', 'Base box', 'Two maps, the starting cards and the market.', 99, { inL: 'always in', inT: 'always on the table', p: `Also: ${D.HOUSES} houses and ${D.START_COLS.length} carts and ships for each of ${seats} players, a storehouse with ${D.SLOTS} spaces, region markers and coins.` }),
    box('x1', 'Two northern maps', 'Misty Isle and River Forts.', 2),
    box('x2', 'Salt and forum', 'Salt, forum tiles and two maps.', 34, { k: ['salt', 'forum'] }),
    box('x3', 'Two western maps', 'Twin Coasts and Narrow Island.', 2),
    box('x4', 'Eight more forum tiles', 'Mixed into the forum.', 8, { k: ['forum8'] }),
    box('x5', 'River and bull maps', 'Great River and Bull Island.', 2),
    box('x6', 'Partners', 'The Scholar, team cards, a seventh patron and three maps.', 79, { k: ['venus'], inT: 'teams: choose In teams on the title at 4 or 6 players', p: 'Also a sixth player colour. The wine side of the card display is chosen under Maps and options.' }),
    box('x7', 'Fish market', 'Fish instead of region markers.', 4, { k: ['fish'], p: '35 fish markers: the game counts fish as a number. The hillside side of the board is chosen under Maps and options.' }),
    box('x8', 'Nemo, the lone rival', 'Alone, with a partner, or as a third player.', 76, { inL: 'on the title', inT: 'choose it on the title at 1 or 2 players' }),
    box('x9', 'City and volcano maps', 'Seven Quarters and the Volcano.', 23, { p: 'The 25 new region markers and the 6 special and no-building markers have no face here: the game keeps them as numbers on each region (1 coin more, stages of the volcano).' }),
    box('x10', 'Ships only maps', 'The Open Sea, big and small side.', 14)];
  const on = k => !!(UI.opt[k] || k === 'fish' && UI.opt.hill);
  const put = (k, v) => { UI.opt[k] = v ? 1 : 0; if (k === 'fish') UI.opt.hill = 0; if (!UI.opt.forum && !UI.opt.forum8) UI.opt.auction = 0; };
  const k = GXBOX({ boxes: B, card, what: 'cards', open: '[data-bx-open]', get: on, put, save: saveOpts, title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) showTitle(); }, play: () => { const b = $('#tvs'); if (b) b.click(); } });
  k.mapGaps = mapGaps;
  return k;
})();
