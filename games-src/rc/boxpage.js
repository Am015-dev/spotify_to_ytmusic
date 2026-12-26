// ===================== "Boxes and cards" (shell/gx-boxes.js): every card and piece of each box =====================
// book = the printed number of pieces (coverage.json). Ids come from the game's own tables; MARK() below are the counters and boards the game keeps as numbers, counted by hand from its rules.
// The switches are the title's own (UI.setup.x, saved as swi_x2). BX2 (the kinds of the box that is not built) is written in by build.py from coverage.json.
const BXP = (() => {
  const R = {}, pic = u => `<img src="${u}" alt="">`, icon = n => `media/icon-${n}.webp`, die = s => DFACE(s);
  const G_ = (l, list, o) => Object.assign({ k: l, l, ids: list.map(([id, f]) => { R[id] = f; return id; }) }, o);
  const html = t => `<span>${plain2(t)}</span>`;
  const SIGN = 'These cards have no painting of their own: each shows the sign of its deck or job.';
  // ---- one maker per kind of card ----
  const all = (l, f) => l.flatMap(c => Array(c.cp || 1).fill(f(c)));   // a card printed more than once lies in the pile that often
  const DECKSIGN = { book: 'act-threat', build: 'act-build', gather: 'act-gather', explore: 'act-explore', wreck: 'act-gather' };
  const ev = (c, ty) => ['c:' + c.k, () => ({ n: c.n, ty: ty || (WRECKS.includes(c) ? 'Wreckage card' : 'Morning card, ' + (c.icon === 'book' ? 'book sign' : c.icon + ' sign')), pic: pic(WRECKS.includes(c) ? 'media/back-lifeboat.webp' : icon(DECKSIGN[c.icon] || 'act-threat')), html: html(cardText(c)) })];
  const adv = c => ['c:' + c.k, () => ({ n: c.n, ty: 'Adventure card, ' + c.deck, pic: pic(icon('act-' + c.deck)), html: html(cardText(c)) })];
  const mys = c => ['c:' + c.k, () => ({ n: c.n, ty: 'Mystery card, ' + c.type, pic: c.type === 'trap' ? die('cross') : c.type === 'creature' ? die('paw') : pic('media/back-default.webp'), html: html(cardText(c)) })];
  const hunt = c => ['c:' + c.k, () => ({ n: c.n, ty: 'Story on the hunt', pic: pic(icon('act-hunt')), html: html(cardText(c)) })];
  const ill = c => ['c:' + c.k, () => ({ n: c.n, ty: 'Disease card', pic: pic(icon('res-pfood')), x: 'It works at once: ' + opsText(c.ev.ops) })];
  const SPX = { disc: 'Draw a find after the fight.', wound1: '1 extra wound whatever our weapon.', nomed2: '2 more wounds unless we have Medicine.', shellroof: 'Roof +1 if we have a shelter.', candles2: '2 candles: each is one extra build pawn.', lasting1: '1 more non-perishable food.', alldet1: 'Everybody gets 1 determination.', nomedall1: 'Everybody loses 1 life unless we have Medicine.', treasure1: 'We find a treasure.' };
  const beast = b => ['b:' + b.k, () => ({ n: b.n, ty: 'Animal card', pic: pic(artUrl('beast-' + b.k)), x: `Strength ${b.str}. Our weapon loses ${b.wl}. It gives ${b.food} food${b.fur ? ' and ' + b.fur + ' fur' : ''}. ${BEAST_SP[b.k] ? SPX[BEAST_SP[b.k]] || '' : ''}` })];
  const item = k => ['it:' + k, () => ({ n: ITEMS[k].n, ty: 'Starting item, 2 uses', pic: pic(artOk('item-' + k) ? ART_DIR + 'item-' + k + '.webp' : icon('act-camp')), x: ITEMS[k].x })];
  const invTy = I => I.kind === 'start' ? 'Starting invention' : I.kind === 'glass' ? 'Glass invention' : I.kind === 'home' ? 'Better shelter' : I.kind === 'personal' ? 'Own invention of the ' + CHARS[I.owner].n : 'Invention';
  const inv = (k, ty) => ['v:' + k, () => { const I = INVENTIONS[k]; return { n: I.n, ty: ty || invTy(I), pic: pic(invPic(k)), x: I.x, foot: ['Needs: ' + invNeedPlain(I) + '.'] }; }];
  const sheetInv = scen => Object.entries(SCENARIOS[scen].invs).map(([k, I]) => ['si:' + scen + '.' + k, () => ({ n: I.n, ty: 'Tool of ' + SCENARIOS[scen].n, pic: pic(invPic(k)), x: I.x, foot: ['Needs: ' + invNeedPlain(I) + (I.rp ? `, ${I.rp} rope` : '') + '.'] })]);
  const tile = t => ['t:' + t.no, () => ({ n: `Tile ${t.no}: ${t.terr}`, ty: 'Island tile' + (t.no === SCENARIOS.volcano.startTile ? ', with the volcano side' : ''), pic: pic(`media/hex-${t.terr}.webp`), x: `Sources: ${t.src.map(s => RXW[s].toLowerCase()).join(', ') || 'none'}.${t.beast ? ' An animal joins the hunt.' : ''}${t.disc ? ` Finds: ${t.disc}.` : ''}${t.totem ? ' A totem.' : ''}${t.shelter ? ' A natural shelter.' : ''}` })];
  const space = p => ['sp:' + p, () => ({ n: 'Island space ' + (ISLE10.indexOf(p) + 1), ty: 'Space on the board', pic: pic('media/hex-fog-a.webp'), x: `A tile lies here once it is explored. It borders ${MAP[p].adj.filter(q => ISLE10.includes(q)).length} other spaces.` })];
  const RESPIC = { food: 'res-food', pfood: 'res-pfood', wood: 'res-wood', fur: 'res-fur', weapon: 'res-weapon', pal: 'res-palisade', roof: 'res-roof', det: 'act-rest', morale: 'act-camp', heal: 'act-rest' };
  const sign = ops => { for (const o of ops || []) { const p = RESPIC[o[0] === 'res' ? o[1] : o[0]]; if (p) return icon(p); } return icon('act-explore'); };
  const DSIGN = { fallentree: 'res-wood', goat: 'res-fur', healherbs: 'act-rest', herbs: 'act-camp', leaves: 'res-roof', larvae: 'res-food', machete: 'res-weapon', poison: 'res-weapon', thorns: 'res-palisade', tobacco: 'act-camp', veggies: 'res-food', candles: 'act-build' };
  const find = (k, ty) => ['d:' + k, () => { const d = DISCS[k]; return { n: d.n, ty: ty || 'Find from new land', pic: pic(icon(DSIGN[k] || (/rum|grog|spy|cross/.test(k) ? 'act-rest' : /pistol|sling|totem/.test(k) ? 'res-weapon' : /biscuits|coconuts|salt/.test(k) ? 'res-food' : 'act-explore'))), x: d.x + (d.pot ? ' Only with the Pot.' : '') }; }];
  const copies = (l, f) => l.flatMap(k => Array(DISCS[k].cp || 1).fill(f(k)));
  const scFind = i => ['sf:' + i, () => ({ n: 'Scenario find ' + (i + 1), ty: 'Find whose effect the scenario gives', pic: pic(icon('act-explore')), x: 'What it does depends on the island we play:', y: SCEN_ORDER.filter(s => !SCENARIOS[s].box).map(s => [SCENARIOS[s].n, `${SCENARIOS[s].finds[i].n}. ${SCENARIOS[s].finds[i].x}`]) })];
  const who = k => ['ch:' + k, () => { const c = CHARS[k]; return { n: c.n, ty: `Castaway, ${c.die - 1} life`, pic: pic(facePic(k)), y: c.skills.map(s => [`${s.n} (${s.c} determination)`, s.x]), foot: c.inv && INVENTIONS[c.inv] ? [`Own invention: ${INVENTIONS[c.inv].n}.`] : [] }; }];
  const face = k => ['po:' + k, () => ({ n: CHARS[k].n, ty: 'Portrait', pic: pic(facePic(k)), x: 'The printed sheet has a second side with another portrait. Both sides play the same, and only this one is in the game.' })];
  const DN = { 'build-wound': 'Building: hurt die', 'build-success': 'Building: success die', 'build-adventure': 'Building: surprise die', 'gather-wound': 'Gathering: hurt die', 'gather-success': 'Gathering: success die', 'gather-adventure': 'Gathering: surprise die', 'explore-wound': 'Exploring: hurt die', 'explore-success': 'Exploring: success die', 'explore-adventure': 'Exploring: surprise die', 'weather-rain': 'Weather: rain die', 'weather-winter': 'Weather: winter die', 'weather-animals': 'Weather: animal die' };
  const FW = { wound: 'cross', blank: 'dot', success: 'tick', '?': 'ask' };
  const dice = k => ['di:' + k, () => ({ n: DN[k] || k, ty: 'Die, six sides', pic: die(k === 'weather-animals' ? 'paw' : k === 'weather-winter' ? 'snow' : k === 'weather-rain' ? 'cloud' : FW[DICE[k][0]] || 'tick'), x: 'Sides: ' + DICE[k].join(', ') + '.' })];
  const scen = k => ['sc:' + k, () => { const S = SCENARIOS[k]; return { n: S.n, ty: `Scenario, ${S.rounds} days`, pic: pic(GOALP[k]), x: S.x }; }];
  // counters, boards and tokens without a text of their own: [id, name, how many, what it is here, picture]
  const MARK = (id, n, num, x, p) => Array(num).fill(['mk:' + id, () => ({ n, ty: 'Marker or board', pic: p && p[0] === '<' ? p : pic(p || icon('act-build')), x })]);
  const helper = (id, n, x, p) => ['h:' + id, () => ({ n, ty: 'Helper', pic: pic(p), x })];
  const crew = k => ['cr:' + k, () => ({ n: XCREW[k].n, ty: 'Crew member who comes along', pic: pic(facePic(k)), x: XCREW[k].x })];
  const part = k => ['cp:' + k, () => ({ n: XPARTS[k].n, ty: 'Crew card', pic: pic(k === 'parrot' ? icon('act-rest') : k === 'lookout' ? icon('act-explore') : XFACE(k)), x: XPARTS[k].x })];
  const beachX = k => ['bs:' + k, () => ({ n: XBEACH[k].n, ty: 'Beach search card', pic: pic(k === 'beasts' ? icon('act-hunt') : k === 'biscuits' ? icon('res-food') : k === 'rope' || k === 'knife' ? invPic(k) : k === 'item' ? icon('act-camp') : 'media/hex-beach.webp'), x: k === 'nothing' ? 'Nothing but sand. The card goes back.' : k === 'item' ? 'We find a new starting item.' : k === 'rope' || k === 'knife' ? `We have the ${XBEACH[k].n.slice(2)} without making it.` : k === 'biscuits' ? 'Food that keeps.' : 'Fur, and one more animal for the hunt.' })];
  const BCARD = k => ['be:' + k, () => ({ n: BEACH5[k][0], ty: 'Beach card', pic: pic(k === 'wood' ? icon('res-wood') : k === 'food' ? icon('res-food') : k === 'herb' ? icon('res-pfood') : k === 'talk' ? icon('act-camp') : icon('act-hunt')), x: (k === 'crab' ? 'Alone: ' : 'A pair gives: ') + BEACH5[k][1] + '.' })];
  const trait = (k, T, ty) => ['tr:' + ty + k, () => ({ n: T[k].n, ty, pic: die(ty === 'Trait' ? 'dot' : 'ask'), x: T[k].x, y: T[k].y ? [['But', T[k].y]] : [] })];
  const nat = (k, ty) => ['c:' + k.k, () => ({ n: k.n, ty, pic: pic(ty === 'Plant card' ? 'art/inv-corral.webp' : facePic('naturalist')), html: html(cardText(k)) })];

  const baseScen = () => SCEN_ORDER.filter(k => !SCENARIOS[k].box), boxScen = b => SCEN_ORDER.filter(k => SCENARIOS[k].box === b);
  const invs = f => Object.keys(INVENTIONS).filter(k => f(INVENTIONS[k], k));
  const BASECH = ['carpenter', 'cook', 'explorer', 'soldier'];
  const GR = {
    base: () => [
      G_('Morning cards with a book sign', all(EVENTS.filter(c => c.icon === 'book'), c => ev(c)), { note: SIGN }),
      G_('Morning cards with an adventure sign', all(EVENTS.filter(c => c.icon !== 'book'), c => ev(c))),
      G_('Wreckage cards', all(WRECKS, c => ev(c))),
      G_('Adventure cards: build', all(ADVENTURES.filter(c => c.deck === 'build'), adv)), G_('Adventure cards: gather', all(ADVENTURES.filter(c => c.deck === 'gather'), adv)), G_('Adventure cards: explore', all(ADVENTURES.filter(c => c.deck === 'explore'), adv)),
      G_('Treasures', all(MYSTERIES.filter(c => c.type === 'treasure'), mys)), G_('Traps', all(MYSTERIES.filter(c => c.type === 'trap'), mys)), G_('Creatures', all(MYSTERIES.filter(c => c.type === 'creature'), mys)),
      G_('Animals', BEASTS.map(beast)), G_('Starting items', Object.keys(ITEMS).map(item)),
      G_('Starting inventions', invs(I => I.kind === 'start').map(k => inv(k))), G_('Inventions', invs(I => I.kind === 'normal').map(k => inv(k))),
      G_('Own inventions of the castaways', BASECH.map(c => inv(CHARS[c].inv))),
      G_('Tools on the scenario sheets', baseScen().flatMap(sheetInv)),
      G_('Island tiles', TILES.map(tile)), G_('Island spaces', ISLE10.map(space)),
      G_('Finds', copies(Object.keys(DISCS).filter(k => DISCS[k].sc == null && !DISCS[k].x3 && !DISCS[k].card), k => find(k))),
      G_('Scenario finds', [0, 1, 2, 3].map(scFind)), G_('Castaways', BASECH.map(who)), G_('Portraits', BASECH.map(face)),
      G_('Friday and the dog', [helper('fri', FRIDAY.n, `Helps 1 or 2 castaways. ${FRIDAY.die - 1} life. He needs no food and no shelter.`, facePic('friday')), helper('dog', 'The dog', 'A pawn that only helps on the hunt or when exploring. It comes when one castaway plays alone, and with the easier rules.', icon('act-hunt'))]),
      G_('Action dice', Object.keys(DICE).filter(k => !/^weather/.test(k)).map(dice)), G_('Weather dice', Object.keys(DICE).filter(k => /^weather/.test(k)).map(dice)),
      G_('Scenarios', baseScen().map(scen)),
      G_('Card for four castaways', MARK('tidy', 'Tidying the camp with four', 1, 'With four castaways, tidying the camp gives 2 determination or morale +1. We choose.', icon('act-camp'))),
      G_('Wound marks', ['head', 'arm', 'belly', 'leg'].flatMap(k => MARK('w' + k, `Injury of the ${k}`, 1, 'Marks a castaway. The injury may hurt again when its morning card comes back.', icon('act-rest')))),
      G_('Weather marks', [['rain', 'A rain cloud from a card.'], ['snow', 'A snow cloud from a card.'], ['storm', 'A storm from a card: it breaks the palisade.']].flatMap(([k, x]) => MARK('wx' + k, k[0].toUpperCase() + k.slice(1) + ' mark', 1, x, die(k === 'snow' ? 'snow' : 'cloud')))),
      G_('Surprise marks', ['build', 'gather', 'explore'].flatMap(k => MARK('adv' + k, `Surprise mark: ${k}`, 1, `The next time we ${k}, a surprise card comes too.`, icon('act-' + k))))
    ],
    x1: () => [
      G_('Morning cards for every island', all(XEVENTS.filter(c => c.x === 'sevents'), c => ev(c))),
      G_('Mystery marks', ['mtreasure', 'mtrap', 'mcreature'].flatMap(k => MARK(k, 'Mark: ' + MNAME[k], 2, `Lies on a job or a land. Whoever works there meets ${MNAME[k]}.`, die(k === 'mtrap' ? 'cross' : k === 'mcreature' ? 'paw' : 'ask')))),
      G_('Crew cards', Object.keys(XPARTS).filter(k => XPARTS[k].b === 'crew').map(part)), G_('The Missionary', [who('missionary')]),
      G_('Sack and basket', ['sack', 'basket'].map(k => inv(k, 'Token for who uses the tool; our table shows it without a token'))),
      G_('The Naturalist', [who('naturalist')]), G_('Morning cards of the Naturalist', NATEV.map(c => nat(c, 'Morning card of the Naturalist'))),
      G_('Plant cards', PLANTS.map(c => nat(c, 'Plant card'))),
      G_('Cages, chests and numbers', [].concat(MARK('cage', 'Cage', 4, 'Holds one rare animal. Never more than 4 empty ones.', 'art/inv-corral.webp'), MARK('chest', 'Collection chest', 3, 'Stands on a source. A wood, a fishing and a bird spot under chests fill a set.', CHESTS), MARK('num', 'Red number', 6, 'The table writes these numbers itself.', icon('act-explore')))),
      G_('The ship board and its parts', [].concat(MARK('ship', 'Ship board, two sides', 1, 'The broken ship: what each part costs to repair.', SHIPPIC), Object.keys(PARTS2).flatMap(k => MARK('part' + k, 'Part: ' + PARTS2[k][0], 1, PARTS2[k][3] + ' ' + PARTS2[k][7], icon('act-build'))))),
      G_('Barrels and big trees', MARK('barrel', 'Barrel or big tree', 11, 'Barrels are filled at a river. Big trees are felled for the mast and the guns.', BARREL)),
      G_('Tools of the sea', sheetInv('survey3'), { note: 'Names, prices and effects of these are ours: the printed ones are not public.' }),
      G_('Risk cards at sea', [['ballast', 'Loose ballast'], ['ropes', 'Rotten ropes'], ['crew', 'The crew mutters']].flatMap(([k, n]) => MARK('risk' + k, n, 1, 'On days 3, 6 and 9 one risk card comes and we throw a die: 1 to 3 goes badly, 4 to 6 goes well. What it does is ours.', die('cross')))),
      G_('Encounters at sea', Object.keys(MEET).flatMap(k => MARK('sea' + k, MEET[k][0], MEET[k][1], MEET[k][3], SHIP3))),
      G_('Islets, turn token, ship and die', [].concat(MARK('islet', 'Islet', 3, 'Row there for a tree, 2 wood and 3 food.', 'media/hex-beach.webp'), MARK('turn', 'Turn token', 1, 'The ship turns left or right by chance.', SHIP3), MARK('pawn', 'Ship pawn', 1, 'Shows where the ship is and where it looks.', SHIP3), MARK('d6', 'Six-sided die', 1, 'Thrown for risk cards and other chances.', die('tick')))),
      G_('Tribe table', MARK('tribe', 'Tribe table', 1, `The moods of the tribes, from 0 to 10: ${[0, 2, 4, 7, 9].map(FACE4).join(', ')}. The numbers are ours.`, HUTS)),
      G_('Disease cards', ILLS.map(ill)), G_('Beach cards', Object.keys(BEACH5).flatMap(k => Array(k === 'crab' ? 1 : 2).fill(BCARD(k)))),
      G_('Cabin board', MARK('cabin', 'Cabin board', 1, 'Counts the collection: plants and rare animals 5 points each, chest sets 4, fossils 1.', TENT)),
      G_('Linked scenarios', boxScen('survey').map(scen)),
      G_('Also on these sheets', [].concat(...boxScen('survey').filter(k => k !== 'survey3').map(sheetInv), [inv('mdiary')]), { extra: 1 })
    ],
    x2: () => [],
    x3: () => [
      G_('More finds', Object.keys(DISCS).filter(k => DISCS[k].x3 === 'finds').map(k => find(k, 'New find'))),
      G_('More animals', XBEASTS.map(beast)), G_('Stories on the hunt', all(HADV, hunt)),
      G_('More morning cards', all(XEVENTS.filter(c => c.x === 'events'), c => ev(c))), G_('More mystery cards', all(XMYST, mys)),
      G_('Hunting dog', [helper('hdog', 'Hunting dog', HDOGX, icon('act-hunt'))]),
      G_('Crew, choose one', Object.keys(XCREW).map(crew)), G_('Beach search cards', Object.keys(XBEACH).flatMap(k => Array(XBEACH[k].cp).fill(beachX(k)))),
      G_('Traits', Object.keys(XTRAITS).map(k => trait(k, XTRAITS, 'Trait'))), G_('Secret traits', Object.keys(XSECRETS).map(k => trait(k, XSECRETS, 'Secret trait'))),
      G_('Glass ideas', invs(I => I.kind === 'glass').map(k => inv(k))),
      G_('Herb garden and pen', [].concat(MARK('garden', 'Herb garden', 1, 'Herbs from the plains grow each morning. At step 3 one person gets 1 life back.', icon('res-pfood')), MARK('pen', 'Bird pen', 1, 'With 2 birds in the pen: 1 food every morning.', icon('res-food')))),
      G_('Better shelters', invs(I => I.kind === 'home').map(k => inv(k))),
      G_('Spyglasses', Array(3).fill(find('d_spy', 'Spyglass'))),
      G_('Volcano trail', MARK('trail', 'Volcano trail', 1, 'On The Smoking Mountain, days 1 to 3: climb the volcano, once a day, for 2 mystery cards, weapon +2 or 2 starting items.', 'media/goal-volcano.webp')),
      G_('The Gamer', [who('gamer')]), G_('The Sailor', [who('sailor')]),
      G_('Scenarios', boxScen('isles').map(scen)),
      G_('Also on these sheets', [].concat([inv('sraft'), inv('eshield')], ...boxScen('isles').map(sheetInv), Object.keys(DISCS).filter(k => DISCS[k].card).map(k => find(k, 'Card dug up on The Old Captain’s Chart')), Object.keys(LETTERS).map(n => ['le:' + n, () => ({ n: 'Letter ' + n, ty: 'Letter of the old captain', pic: pic('art/inv-map.webp'), x: LETTERS[n] })])), { extra: 1 })
    ],
    x4: () => []
  };
  const sum2 = BX2.reduce((n, [, c]) => n + c, 0);
  const box = (b, n, d, k, book, o) => Object.assign({ b, n, d, k, book, what: 'cards and pieces', groups: () => GR[b]().filter(g => g.ids.length) }, o);
  const B = [
    box('base', 'The base game', 'The island, its cards, animals, tools, castaways and six scenarios.', null, 371, { p: 'Missing, 5 pieces: scenario sheet 7, which belongs to a film licence, so it is not built; and the second portrait side of the 4 castaway sheets, which plays the same as the first.' }),
    box('x1', 'The Survey Ship', 'Mornings, mystery marks, a ship’s crew and five linked islands.', xOf('ship'), 130, { off: xOf('crew'), p: 'Missing, 5 pieces: the 2 oars and 3 protection tokens of the third island. What they do is in no source we have. The switch turns on the pieces for every island; choose the crew under Change on the title screen, and the five linked islands in the list of islands.' }),
    box('x2', 'The Whispering Dark', 'Not built: a horror mode and its own campaign.', null, sum2, { say: `missing: 0 of ${sum2} cards and pieces`, inL: 'missing', inT: 'not in the game', p: 'Nothing of this box is in the game. Most of its card texts are not public, and we do not invent them. In the box: ' + BX2.map(([w, c]) => `${c} ${w}`).join('; ') + '.' }),
    box('x3', 'The Driftwood Box', 'More cards, two castaways, glass, a crew and five scenarios.', xOf(''), 139, { off: ['crew', 'hdog'], p: 'Missing, 25 pieces: 9 blank cards to write on, which have no rules, and 16 coloured food pieces, which count as plain food. Choose one crew member or the dog under Change on the title screen; its scenarios are in the list of islands.' }),
    box('x4', 'The Thick Logbook', 'A book of scenarios sold on its own.', null, 0, { say: 'missing: its stories are not public', inL: 'missing', inT: 'not in the game', p: 'No public rule text or card list was found, only shop texts. How many pieces it has is not known.' })];
  const put = (k, v) => { const x = UI.setup.x = UI.setup.x || {}; if (v) x[k] = 1; else delete x[k]; };
  const save = () => { UI.setup.chars = UI.setup.chars.filter(c => playable(UI.setup).includes(c)); if (!UI.setup.chars.length) UI.setup.chars = ['carpenter', 'cook']; setMode(UI.setup); try { localStorage.setItem('swi_x2', JSON.stringify(UI.setup.x)); } catch (e) { } };
  const api = GXBOX({ boxes: B, card: id => R[id](), get: k => !!(UI.setup.x || {})[k], put, save, title: () => UI.modal === 'start', render: () => renderModal(), play: () => { const b = $('#modal [data-a="start"]'); if (b) b.click(); } });
  return api;
})();
