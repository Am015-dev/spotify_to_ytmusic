// ===================== "Boxes and cards" (shell/gx-boxes.js): every card and tile, box by box =====================
// the small packs and the legends borrow paintings the same way
const SMALL = ['CUBS', 'NEWS', 'SCHEMERS', 'RENOWN'].flatMap(k => HB[k] ? HB[k].cards : []);
if (typeof HB_ART !== 'undefined') for (const c of SMALL) HB_ART[c.key] = HB_ART[c.pic];
Object.assign(PV_DOES, Object.fromEntries(SMALL.map(c => [c.key, c.does])));
// One entry per box of coverage.json. Ids and counts come from the data tables. The switches are those of the title (boxesOn, key hb_boxes2).
// Only printed content is offered (OFFER in ui6.js); `book` is the published box's number of different pieces with a text.
// the Station Yard borrows paintings and short lines the game already has
const ARTAS = { forest_twig_stack: 'forest_bumper_bramble', forest_resin_shed: 'forest_sapwell_copse', forest_signpost: 'forest_echoing_meadow', bev_full_house: 'bev_elders_council', bev_high_flags: 'bev_harvest_gathering' };
if (HB.RAILWAY) { HB.RAILWAY.sevs.forEach(e => { ARTAS[e.key] = 'sev_toll_holiday'; }); HB.RAILWAY.cards.forEach(c => { ARTAS[c.key] = c.pic; });
  if (typeof HB_ART !== 'undefined') for (const k in ARTAS) HB_ART[k] = HB_ART[ARTAS[k]]; Object.assign(PV_DOES, Object.fromEntries(HB.RAILWAY.cards.map(c => [c.key, c.does])));
  Object.assign(FIC, { forest_twig_stack: [['twig', 4]], forest_resin_shed: [['twig', 2], ['resin', 1]], forest_signpost: [['copy', '']] }); PV_SPECIAL.forest_signpost = ['Copy a forest place', 'even a taken one', 'copy']; }
const BXP = (() => {
  const REG = {}, D = HB.DATA;
  const grp = (k, l, t, list, mk) => ({ k, l, ids: list.map(e => { const id = t + ':' + e.key; REG[id] = () => mk(e); return id; }) });
  const cid = k => { for (let i = 0; i < HB.NALL; i++) if (HB.cardKey(i) === k) return i; throw new Error('no card ' + k); };
  const own = e => !e.x, ofBox = x => e => e.x === x, cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const art = k => '<img alt="" src="' + HBKit.paintedHref(k) + '">', icon = k => ic(k, 120).outerHTML;
  const nameOf = k => { const c = D.cards.concat(...HB.EXTRA.map(e => e.cards)).find(x => x.key.replace(/_/g, '') === String(k).replace(/_/g, '')); return c ? c.name : ''; };
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const deck = c => ({ n: c.name, ty: cap(c.type) + ' ' + (c.kind === 'critter' ? 'critter' : 'building') + (c.unique ? ', unique' : ', common'), face: cardEl(cid(c.key), 104).outerHTML, x: c.text,
    foot: ['Costs ' + costText(c.cost) + '.', pl(c.pts, 'point') + ', a ' + c.color + ' card.', c.leg ? 'Free if you give up ' + nameOf(c.as) + '. 1 copy, never in the deck.' : pl(c.copies, 'copy').replace('copys', 'copies') + ' in the deck.'].concat(c.linked && nameOf(c.linked) ? ['Goes with ' + nameOf(c.linked) + '.'] : []) });
  const cards = (l, list) => grp('c', l, 'c', list, deck);
  const tile = (ty, pic, extra) => e => Object.assign({ n: e.name, ty, pic: pic(e), x: e.text }, extra ? extra(e) : {});
  const place = (l, list, ty, pic) => grp(ty, l, ty, list, tile(ty, pic));
  const forest = list => place('Forest places', list, 'Forest place', e => art(e.key));
  const events = (k, l, list, ty) => grp(k, l, k, list, tile(ty, e => art(e.like || e.key), e => { const req = (e.req || []).map(nameOf).filter(Boolean); return { ty: ty + (e.pts ? ', ' + pl(e.pts, 'point') : ''), y: req.length ? [['Needs', req.join(' and ') + ' in your city']] : [] }; }));
  const promises = list => grp('pr', 'Promises', 'pr', list, tile('Secret promise', () => icon('flag')));
  const W = HB.WATER, R = HB.RIDGE, RX = HB.RIDGEX, F = HB.FAIR, J = HB.JUBILEE, L = HB.RAILS, Q = HB.FOG, M = HB.PLANS;
  const ledges = list => grp('lg', 'Ledges', 'lg', list, tile('Ledge', e => art('ledge_' + e.key), e => ({ ty: e.high ? 'Ledge, step 3 or 4' : 'Ledge, step 1 or 2' })));
  const songs = list => grp('so', 'Songs', 'so', list, tile('Song of the bell', () => icon('star')));
  const GR = {
    base: () => [cards('Deck cards', D.cards),
      grp('bp', 'Basic places', 'bp', D.basic, tile('Basic place', e => art(e.key))), forest(D.forest.filter(own)),
      grp('hv', 'Haven', 'hv', [D.haven], tile('Basic place, shared', () => art('cranny_market'))),
      grp('jr', 'Journey spots', 'jr', D.journey.map(j => Object.assign({ key: j.points }, j)), j => ({ n: D.journeyName + ': ' + j.points + ' points', ty: 'Journey spot' + (j.shared ? ', shared' : ''), pic: icon('road'), x: 'Autumn only. Discard ' + j.discard + ' cards; the worker stays there and scores ' + j.points + ' points.' })),
      events('bv', 'Basic events', D.basicEvents.filter(own), 'Basic event'), events('sv', 'Special events', D.specialEvents.filter(own), 'Special event')],
    lodgers: () => [cards('Cards', HB.LODGERS.cards)],
    players: () => [cards('Cards', HB.PLAYERS.cards)],
    plans: () => [grp('pn', 'Plans', 'pn', M.plans, tile('Plan, everybody gets 2', e => art('plan_' + e.key)))],
    river: () => [cards('Cards', HB.RIVER.cards), grp('rs', 'River cards', 'rs', HB.RIVER.dests, tile('River card', () => icon('road'))),
      grp('rk', 'Keepsakes', 'rk', HB.RIVER.keeps, tile('Keepsake, 1 pearl', () => icon('star'), e => ({ x: e.now, y: [['At the end', e.end]] }))),
      grp('rw', 'Great works', 'rw', HB.RIVER.works, tile('Great work', () => icon('flag'), e => ({ x: e.pts + ' points. Costs ' + costText(e.cost) + ', ' + e.pearl + ' pearls and ' + e.drop + ' cards.' }))),
      forest(HB.RIVER.forest), events('sv', 'Special events', HB.RIVER.events, 'Special event')],
    riverx: () => [], trailx: () => [grp('fi', 'Find cards', 'fi', HB.TRAILX.finds, tile('Find card', e => art(e.pic), e => ({ ty: e.kind === 'beast' ? 'Great beast' : 'Find, ' + HB.TRAIL.areas[e.area] })))],
    cubs: () => [cards('Cards', HB.CUBS.cards)], news: () => [cards('Cards', HB.NEWS.cards)], schemers: () => [cards('Cards', HB.SCHEMERS.cards)],
    water: () => [cards('Cards', W.cards), grp('la', 'Landings', 'la', W.landings, tile('Landing', e => art('land_' + e.key))),
      grp('fl', 'Floats', 'fl', W.floats, e => ({ n: e.name, ty: 'Float of the parade', pic: art('float_' + e.key), x: W.parts.map(p => p.name + ': ' + pl(p.lantern, 'lantern') + ' and ' + p.goods + ' ' + rname(e.good, p.goods) + ', ' + pl(p.pts, 'point')).join('. ') + '.' })),
      promises(W.promises.filter(own))],
    waterx: () => [promises(W.promises.filter(ofBox('waterx'))), forest(D.forest.filter(ofBox('waterx'))), events('sv', 'Special events', D.specialEvents.filter(ofBox('waterx')), 'Special event')],
    jubilee: () => [events('bv', 'Basic event', J.basic, 'Basic event'), events('sv', 'Special events', J.special, 'Special event'), grp('jf', 'Forest places', 'jf', J.forest, tile('Forest place', e => art(e.like))),
      grp('rb', 'Ribbon prizes', 'rb', J.ribbons, tile('Ribbon prize, 1 drawn each game', () => icon('star'))), grp('mk', 'Market stalls', 'mk', J.tokens, tile('Market token', () => art('contest_full_basket'))), grp('pw', 'Powers', 'pw', J.powers.filter(own), tile('Power, keep 1 of 2', () => icon('paw')))],
    fair: () => [cards('Cards', F.cards), grp('ct', 'Contests', 'ct', F.contests, tile('Contest', e => art('contest_' + e.key))), grp('ta', 'Talents', 'ta', F.talents, tile('Talent, keep 1 of 2', () => icon('paw')))],
    trail: () => [grp('we', 'Weather', 'we', [].concat(...HB.TRAIL.weather), tile('Weather of a season', () => icon('flag'))), grp('fi', 'Find cards', 'fi', HB.TRAIL.finds.filter(own), tile('Find card', e => art(e.pic), e => ({ ty: e.kind === 'beast' ? 'Great beast' : 'Find, ' + HB.TRAIL.areas[e.area] }))), grp('mt', 'Map tiles', 'mt', HB.TRAIL.maps, tile('Map tile', () => icon('road')))],
    ridge: () => [cards('Cards', R.cards), ledges(R.ledges.filter(own)), grp('sk', 'Skies', 'sk', R.skies, tile('Sky of a season', e => icon(e.get ? Object.keys(e.get)[0] : 'flag'))), songs(R.songs.filter(own))],
    ridgex: () => [grp('be', 'Great beasts', 'be', RX.beasts, tile('Great beast', e => art('beast_' + e.key))), ledges(R.ledges.filter(ofBox('ridgex'))), songs(R.songs.filter(ofBox('ridgex')))],
    rails: () => [cards('Cards', L.cards), grp('st', 'Stations', 'st', L.stations, tile('Station', e => art('station_' + e.key))), grp('pa', 'Parcels', 'pa', L.parcels, tile('Parcel', () => icon('road'), e => ({ ty: 'Parcel for station ' + (e.to + 1) })))],
    renown: () => [cards('Legends', HB.RENOWN.cards)], renownx: () => [cards('Legends', HB.RENOWNX.cards)], allots: () => [cards('Allotments', HB.ALLOTS.cards)], founder: () => [cards('Founder cards', HB.FOUNDER.cards)],
    morepow: () => [grp('pw', 'Powers', 'pw', HB.MOREPOW.powers, tile('Power, keep 1 of 2', () => icon('paw')))],
    spider: () => { const Z = HB.SPIDER, fig = () => spFig(110, true), t = (k, l, list, ty, x) => grp(k, l, k, list, e => Object.assign({ n: e.name, ty, pic: fig(), x: e.text }, x ? x(e) : {}));
      return [t('ta', 'Turn cards', Z.acts.map((a, i) => Object.assign({ name: ['Winter', 'Spring', 'Summer', 'Autumn'][a.s] + ' card ' + a.key[1], text: Z.words(a) }, a)), 'Turn card', a => ({ ty: 'Turn card, ' + (a.river ? 'only with The River Deep' : a.w ? 'needs a spiderling' : a.n ? 'she goes herself' : 'no worker') })),
        t('sl', 'Scoring cards', Z.levels.map((x, i) => Object.assign({ key: 'l' + i, i }, x)), 'Level', x => ({ ty: 'Level ' + x.i, x: 'Where a card says "her level" she takes ' + x.i + '. A special event scores ' + x.special + '. ' + (x.zero ? 'Each card worth 0 scores ' + x.zero + ' more. ' : '') + (x.purple ? 'Each purple card, legend and station card scores ' + x.purple + ' more. ' : '') + 'A played keepsake scores ' + x.keep + '. ' + (x.i ? 'At most ' + x.i + (x.i === 1 ? ' guest counts. ' : ' guests count. ') : 'Guests do not count. ') + 'All else counts as printed.' })),
        t('sm', 'Moods', Z.moods, 'Mood, 1 a game'), t('sn', 'Long plans', Z.plans, 'Long plan, the whole game'), t('st', 'Plots', Z.plots, '', q => ({ ty: q.once ? 'Plot, hits once' : 'Plot, for a season' }))]; },
    mist: () => [cards('Cards', HB.MIST.cards)],
    fog: () => [cards('Cards', Q.cards), grp('wo', 'Wonders', 'wo', Q.wonders, tile('Wonder', e => art('wonder_' + e.key), e => ({ ty: 'Wonder, costs ' + pl(e.price, 'wisp') })))],
    railway: () => [cards('Cards', HB.RAILWAY.cards), forest(HB.RAILWAY.forest), events('bv', 'Basic events', HB.RAILWAY.bevs, 'Basic event'), events('sv', 'Special events', HB.RAILWAY.sevs, 'Special event'),
      grp('wr', 'Wagon rewards, 3 of each', 'wr', HB.RAILWAY.cars, tile('Wagon reward, 3 tiles', () => icon('road'))), grp('gu', 'Guests', 'gu', HB.RAILWAY.guests, tile('Guest', () => icon('paw'))), grp('yp', 'Powers', 'yp', HB.RAILWAY.powers, tile('Power, 1 each', () => icon('paw')))],
    none: () => [], promos: () => [cards('Cards', HB.PROMOS.cards)]
  };
  const box = (b, n, d, book, p, o) => Object.assign({ b, n, d, k: GR[b] && b !== 'base' && b !== 'none' ? [b] : null, book, what: 'cards and tiles', p, groups: () => GR[b]().filter(g => g.ids.length) }, o || {});
  // Printed boxes a player cannot start: one short list under the playable ones, no switch. Old saves with them still play on (data and engine stay).
  const NOTIN = ['Collector table pieces: not in the game yet (no cards, no rules)'];
  const B = [
    box('base', 'Base box', 'The deck, the places and the events.', 92, 'Also: workers in 4 colours (6 each), the four kinds of goods, point and occupied tokens, the die of the solo rival and the board. All drawn on the screen.'),
    box('river', 'The River Deep', 'The river box as printed, in our words. On for a new player.', 46, 'All 46 printed cards and tiles work: 8 new deck cards (20 copies), 12 river cards, 12 keepsakes, 4 great works, 6 special events, 4 forest places. The 14 extras of the collector edition (4 keepsakes, 4 forest places, 6 events) are among them. New paintings are still to come.', { say: '46 of 46 printed cards and tiles' }),
    box('jubilee', 'The Jubilee', 'The jubilee box as printed, in our own words and pictures. On for a new player, and always with 5 or 6 players.', 40, '5 and 6 players: start hands 5 5 6 6 7 7, hand limit 7, no new worker in spring, a special event for each player. Who passes discards the hand. When deck and discards are empty you draw from the meadow. Alone: Cranky, Glitzy, Hasty, Lucky and Squatty make the rival harder (title, under More). The boards are drawn on the screen. Pictures for the new places, events and powers still need painting.', { say: '40 of 40 printed pieces with a text' }),
    box('railway', 'The Station Yard', 'The railway box as printed, in our words. Not with the river or the mountain box.', 80, 'All printed cards, tiles and powers work, the 18 wagon tiles (6 kinds) too. New paintings are still to come.', { say: '92 of 92 printed cards and tiles' }),
    box('trail', 'The Mountain Trail', 'The mountain box as printed, in our words. Not with the river or the station box.', 69, 'All 12 weather cards, 33 finds and 24 map tiles work. New paintings are still to come.', { say: '69 of 69 printed cards and tiles' }),
    box('cubs', 'The Little Ones', 'The give-away cubs as printed.', 2, 'Both cards work: 6 copies in the deck.'),
    box('news', 'Fairground News', 'The fairground news cards as printed.', 6, 'All 6 different cards work: 15 copies in the deck.'),
    box('schemers', 'The Old Schemer', 'The three schemer cards as printed.', 3, 'All 3 work.'),
    box('renown', 'Legends of the Wood', 'The first 10 renowned cards as printed. Everybody gets a building and a critter.', 10, 'All 10 work. New paintings are still to come.', { say: '10 of 10 printed cards' }),
    box('renownx', 'More Legends', 'The 10 later renowned cards as printed. Alone, or mixed with the first 10.', 10, 'All 10 work. New paintings are still to come.', { say: '10 of 10 printed cards' }),
    box('allots', 'Allotments of the Year', 'The 8 new allotments as printed. They replace the plain ones.', 8, 'All 8 work. New paintings are still to come.', { say: '8 of 8 printed cards' }),
    box('founder', 'Tansy the Founder', 'The 5 founder cards as printed. Strong cards for players who know the game.', 5, 'All 5 work: one copy each in the deck. New paintings are still to come.', { say: '5 of 5 printed cards' }),
    box('morepow', 'Four More Powers', 'Four powers of the misty wood box as printed. They join the powers of The Jubilee and need that box.', 4, 'All 4 work.', { say: '4 of 4 printed powers' }),
    box('trailx', 'More Finds', 'The 9 extra finds of the mountain box as printed, 3 of them great beasts. They need The Mountain Trail.', 9, 'All 9 work. New paintings are still to come.', { say: '9 of 9 printed cards' }),
    Object.assign(box('spider', 'The Spider', 'The rival of the misty wood box as printed, against you alone or two players. Start her on the title under More, with or without other boxes.', 79, 'Also hers: her den, her figure, 8 spiderlings, 14 webs and 2 season tokens, all drawn on the screen. Moods, plans and plots go with the base box only, and plans and plots with one person only, as printed. Two players: two people on one screen, or you and the computer. Paintings are still to come.', { say: '79 of 79 printed cards', inL: 'under More', inT: 'a game for 1 or 2, on the title under More' }), { k: null }),
    box('none', 'Not in the game', NOTIN.join('\n'), 0, '', { say: 'these cannot be played', inL: 'missing', inT: 'not in the game' })
  ];
  const total = b => b.groups().reduce((s, g) => s + g.ids.length, 0);
  const save = () => {};
  return GXBOX({ boxes: B, card: id => REG[id] ? REG[id]() : (B.forEach(b => b.groups()), REG[id]()), open: '[data-bx-open]', get: k => !!boxesOn()[k],
    put: (k, v) => { const o = boxesOn(); o[k] = v; try { localStorage.setItem('hb_boxes2', JSON.stringify(oneBig(o, k))); } catch (e) { } }, save,
    title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => { const b = $('#start [data-a="play"]'); if (b) b.click(); } });
})();
