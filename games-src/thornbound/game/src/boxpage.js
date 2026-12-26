// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every card, tile and side with words, box by box =====================
// book = the published number of different pieces with words or a face of their own (coverage.json). Ids come from the game's tables, never typed.
// The switch of the first expansion is the set-up's own one (xWant / xSet): it turns all its parts; single parts stay under New game.
const BXP = (() => {
  const S = TB.SOLO, X = TB.X1, F = DD.FACTIONS, T = (t, L) => L.map(x => t + ':' + x), idx = L => L.map((_, i) => i);
  const site = k => [].concat(...F.map(f => DD.SITE[f].filter(c => c.kind === k).map(c => c.id)));
  const kc = s => DD.KC.filter(k => k.suit === s).map(k => k.n);
  const GR = {
    base: () => F.map(f => ({ k: f, l: DD.FSHORT[f] + ' cards', ids: T('b:' + f, idx(DD.BASIC)) })).concat(
      { k: 'adv', l: 'Advanced cards', ids: T('a', site('advanced')) }, { k: 'hq', l: 'Headquarters', ids: T('a', site('hq')) },
      { k: 'tac', l: 'Tactics', ids: T('q', [].concat(...F.map(f => DD.TACTICS[f].map(t => t.id)))) }, { k: 'fav', l: 'Favour actions', ids: T('v', Object.keys(DD.FAVOUR).filter(f => f !== 'bramble')) },
      DD.COUNCILS.map(s => ({ k: 'k' + s, l: SUIT_N[s] + ' Kingdom Cards', ids: T('k', kc(s)) })),
      { k: 'loc', l: 'Locations', ids: T('l', idx(DD.LOCS)) }, { k: 'co', l: 'Councils', ids: T('c', DD.COUNCILS) },
      { k: 'sc', l: 'Solo: its cards', ids: T('s', S.CARDS.map(c => c.id)) }, { k: 'se', l: 'Solo: bid tokens', ids: T('e', S.SEEDS) }, { k: 'th', l: 'Solo: threat cards', ids: T('t', S.THORNS.map(t => t.n)) },
      { k: 'gr', l: 'Solo: difficulty sides', ids: [].concat(...S.GRAFTS.map(g => ['g:' + g.n + 'a', 'g:' + g.n + 'b'])) },
      { k: 'wi', l: 'Solo: wish cards', note: 'The printed faces are only partly public. Every known fact is kept; the rest is our own even spread.', ids: T('w', idx(S.WILL)) },
      { k: 'ro', l: 'Solo: plan cards', note: 'The printed faces are only partly public. Every known fact is kept; the rest is our own even spread.', ids: T('r', idx(S.ROOT)) },
      { k: 'op', l: 'Solo: ready-made opponents', ids: T('p', S.PRESETS.filter(p => p.id !== 'plain').map(p => p.id)) }).flat(),
    x1: () => [{ k: 'crew', l: 'Crew of the Sky Ferry', ids: T('x', idx(X.CREW)) }, { k: 'beast', l: 'Great creatures', ids: T('y', Object.keys(X.BEASTS)) },
      { k: 'skc', l: 'Strange Kingdom Cards', ids: T('k', X.KC.map(k => k.n)) }, { k: 'charm', l: 'Boon tokens (charms)', ids: T('h', X.CHARMS.map(c => c.n)) },
      { k: 'night', l: 'Night Location tiles', ids: T('n', idx(DD.LOCS)) }, { k: 'deal', l: 'Trade deal and alliance cards', ids: [].concat(...Object.keys(X.BEASTS).map(f => ['d:' + f, 'd:' + f])) },
      { k: 'tile', l: 'Market card, tower and table tiles', ids: T('o', X.PARTS.map(p => p.id).filter(p => TILE[p])) }],
    x2: () => [], promo: () => []
  };
  const TILE = {
    market: ['Walking Market card', 'Win the Location where it stands: you may visit it. Take all Influence on it, then one Great Road card: a bold text at once, or into one of its 2 spaces with your marker. In Winter it moves on.'],
    light: ['Leaning Light tile', 'Win the Location where it stands: you must climb it. Entrance: 1 boon. Labyrinth: look at 2, keep 1, give 1 away. Pinnacle: pay 1 Influence, take 3, discard 2. You may stop after any floor. Then move it.'],
    table: ['Long Table tile', 'For 3 or 4 players. After the bids everybody may trade, make a binding deal or form an alliance for one Round.']
  };
  const w = () => innerWidth < 900 ? 104 : 216, face = s => TBKit.card(s, w()).outerHTML, emblem = f => TBKit.emblemSVG(FK[f] || f, 90);
  const icon = d => `<svg viewBox="-30 -30 60 60">${d}</svg>`, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const unit = (fac, title, value, ar, art, text, o) => Object.assign({ faction: fac, title, value, cost: null, type: ARCH_TYPE[ar] || 'unit', typeLabel: ARCH_LBL[ar] || 'Card', art, img: art, text }, o || {});
  const words = c => [(c.tr || []).map(t => TRAIT_N[t] || t).join(', '), (c.txt ? [] : c.cm || []).map(m => cap(m.n === 'ambret' ? 'ambush or retreat' : m.n)).join(', ')].filter(Boolean).map(t => t + '.').concat(c.txt || []).join(' ') || 'No special power: it fights with its Strength.';
  const pts = c => [c.v && c.v + ' vote' + (c.v > 1 ? 's' : ''), c.l && c.l + ' lore'].filter(Boolean).join(' · ') || undefined;
  const who = c => `Strength ${c.s}${c.v ? ', ' + c.v + ' vote' + (c.v > 1 ? 's' : '') : ''}${c.l ? ', ' + c.l + ' lore' : ''}`;
  // the board's own medallion of a Location: taken from a map built off screen (the kit keeps the scene to itself)
  let med = null;
  function medal(i) {
    if (!med) { const d = document.createElement('div'), m = TBKit.map({ container: d, locations: DD.LOCIDS.map((l, j) => ({ id: l, name: DD.LOCS[j][1], type: LOC_TYPE[j] })) });
      med = [...d.querySelectorAll('g[clip-path="url(#tbm-pc)"]')].map(g => g.innerHTML); m.destroy(); }
    return `<svg viewBox="-40 -40 80 80"><clipPath id="bpl${i}"><circle r="39"/></clipPath><g clip-path="url(#bpl${i})">${med[i]}</g></svg>`;
  }
  const night = 'Night side: the tile is placed in another Region. ';
  function card(id) {
    const [t, k, j] = id.split(':');
    if (t === 'b') { const c = DD.BASIC[+j], n = DD.BASICNAMES[k][+j], x = words(c); return { n, ty: DD.FSHORT[k] + ', ' + (ARCH_LBL[c.ar] || 'card') + ', ' + who(c), x, face: face(unit(FK[k], n, c.s, c.ar, 'c_' + FK[k] + '_' + j, x, { tag: pts(c) })) }; }
    if (t === 'a') { const f = F.find(x => DD.SITE[x].some(c => c.id === k)), i = DD.SITE[f].findIndex(c => c.id === k), c = DD.SITE[f][i], hq = c.kind === 'hq', x = words(c), art = 'c_' + FK[f] + '_' + (14 + i);
      return { n: c.nm, ty: DD.FSHORT[f] + ', ' + (hq ? 'headquarters' : 'advanced card, ' + who(c)) + (c.lc ? ', costs ' + c.lc + ' Lore' : ''), x, face: face(unit(FK[f], c.nm, hq ? null : c.s, c.ar, art, x, Object.assign({ cost: c.lc || null, tag: pts(c) }, hq ? { type: 'relic', typeLabel: 'HQ' } : {}))) }; }
    if (t === 'q') { const f = F.find(x => DD.TACTICS[x].some(c => c.id === k)), c = DD.TACTICS[f].find(c => c.id === k); return { n: c.nm, ty: 'Tactic of the ' + DD.FSHORT[f] + ', ' + (c.mk ? c.mk + ' uses, once a round' : 'once a game'), pic: emblem(f), x: c.txt }; }
    if (t === 'v') { const c = DD.FAVOUR[k]; return { n: c.nm, ty: "Favour action of the " + DD.FSHORT[k], pic: HP.star(), x: c.txt }; }
    if (t === 'k') { const i = TB.kingdomInfo(+k); return { n: i.name, ty: SUIT_N[i.suit] + ' Kingdom Card, No. ' + k + (+k > 51 ? ', strange' : ''), x: i.text, face: face(kcSpec(+k)) }; }
    if (t === 'l' || t === 'n') { const l = DD.LOCS[+k]; return { n: l[1], ty: t === 'l' ? 'Location' : 'Night Location tile', pic: medal(+k), x: (t === 'n' ? night : '') + 'Pays ' + l[2] + ' Influence.' + (l[3] ? ' ' + l[3] : '') }; }
    if (t === 'c') return { n: DD.COUNCIL_NAMES[k], ty: 'Council', pic: '<img src="media/icon-pledge.webp" alt="">', x: DD.COUNCIL_TXT[k] };
    if (t === 's') { const c = S.CARDS.find(c => c.id === k), x = words(c), tier = ['', 'Twig', 'Leaf', 'Bloom'][c.tier]; return { n: c.nm, ty: S.SHORT + ' card, ' + tier + ', Strength ' + c.s, x, face: face(unit('bramble', c.nm, c.s, c.ar, 'c_bramble_' + c.nm.toLowerCase().replace(/ /g, '_'), x, { tag: tier })) }; }
    if (t === 'e') { const x = 'The Bramble bids with it: Strength ' + k + '.'; return { n: 'Bid token ' + k, ty: 'Solo opponent', x, face: face(unit('bramble', 'Bid seed', +k, '', 'c_bramble_seed_' + k, x, { num: 'No. ' + k })) }; }
    if (t === 't') { const c = S.THORNS[k - 1]; return { n: c.nm, ty: 'Threat card ' + k + ', Bite ' + c.briars + (c.step ? ', ' + c.step : ''), pic: emblem('bramble'), x: c.txt }; }
    if (t === 'g') { const n = parseInt(k, 10), c = S.GRAFTS[n - 1][k.slice(-1)]; return { n: c.nm, ty: 'Difficulty card ' + n + ', ' + (k.slice(-1) === 'a' ? 'easier side' : 'harder side') + ', Bite ' + c.bite, pic: emblem('bramble'), x: c.txt }; }
    const order = c => c.r.map(r => DD.RNAMES[r]).join(', then ');
    if (t === 'w') { const c = S.WILL[+k]; return { n: 'Wish card ' + (+k + 1), ty: 'Solo opponent', pic: emblem('bramble'), x: 'It wants ' + order(c) + '. Arrow ' + (c.a === 'L' ? 'left' : 'right') + '.' + (c.st ? ' It tries to steal.' : '') }; }
    if (t === 'r') { const c = S.ROOT[+k]; return { n: 'Plan card ' + (+k + 1), ty: 'Solo opponent', pic: emblem('bramble'), x: 'Regions: ' + order(c) + '. ' + (c.all ? 'All its Supporters go to the first.' : 'Its Supporters are spread.') + ' The back names ' + DD.RNAMES[c.back] + '.' }; }
    if (t === 'p') { const c = S.PRESETS.find(p => p.id === k); return { n: c.nm, ty: 'Ready-made opponent, Bite ' + c.bite, pic: emblem('bramble'), x: c.txt, y: c.aim ? [['Extra aim', c.aim]] : [] }; }
    if (t === 'x') { const c = X.CREW[+k], x = words(c); return { n: c.nm, ty: 'Crew of the Sky Ferry, ' + who(c), x, face: face(unit('sky', c.nm, c.s, c.ar, 'c_crew_' + k, x, { tag: pts(c), typeLabel: (ARCH_LBL[c.ar] || 'Card') + ' · Ally' })) }; }
    if (t === 'y') { const c = X.BEASTS[k]; return { n: c.nm, ty: 'Great creature of the ' + DD.FSHORT[k] + ', Strength 13', x: c.txt, face: face(unit(FK[k], c.nm, 13, '', 'c_beast_' + FK[k], c.txt, { typeLabel: 'Creature' })) }; }
    if (t === 'h') { const c = X.CHARMS[k - 1]; return { n: c.nm, ty: 'Boon token ' + k, pic: icon(GEM), x: c.txt }; }
    if (t === 'd') return { n: 'Deal card of the ' + DD.FSHORT[k], ty: 'Trade deal and alliance', pic: emblem(k), x: 'A binding deal or an alliance puts your marker on it. A broken deal gives it away. At the end: 0 cards: -6 Influence, 1: -3, 2: 0, 3: +3, 4 or more: +6.' };
    return { n: TILE[k][0], ty: X.PARTS.find(p => p.id === k).nm, pic: k === 'table' ? emblem('nobility') : icon(XICON[k]), x: TILE[k][1] };
  }
  const box = (b, n, d, k, book, o) => Object.assign({ b, n, d, k, book, what: 'cards and tiles', groups: () => GR[b]() }, o || {});
  const B = [box('base', 'Base box', 'Four factions, Kingdom Cards, Locations, Councils and the solo opponent.', null, 297, { p: 'Pieces without words: Influence, Lore and faction markers, Heralds, Supporters, Clash Markers, the Favour disc, the solo board and tile, and ' + S.TROPHIES.length * S.METALS.length + ' solo trophies.' }),
    box('x1', X.NAME, 'The first expansion: seven parts, each with its own switch under New game.', XDONE, 60, { print: 'This switch turns all seven parts. Pick single parts under New game.', p: 'Also the pieces of the ship, creatures, market and tower, the bag and its chips and the trade tokens. Missing: 48 metal Influence tokens, which only look different: our token pictures serve both.' }),
    box('x2', 'Second expansion', 'Announced for 2027: two more factions and more.', null, 0, { say: 'missing: not published yet', inL: 'missing', inT: 'not in the game', p: 'Its cards are not printed yet and their text is not public.' }),
    box('promo', 'Promo cards', 'No promo card with a rule is known.', null, 0, { say: 'none known', inL: 'none', inT: 'nothing to add', p: 'The published lists show only looks: a metal coin and art prints.' })];
  return GXBOX({ boxes: B, card, get: k => xWant().includes(k), put: (k, v) => { const L = xWant().filter(x => x !== k); if (v) L.push(k); xSet(L); }, save: () => {}, title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => { const b = $('#start [data-a="play"]'); if (b) b.click(); } });
})();
