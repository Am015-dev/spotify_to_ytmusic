// ===================== "Boxes and cards" (shell/gx-boxes.js): every card and piece of each box =====================
// book = the printed number of pieces (coverage.json). Ids come from the game's own tables; MARK() below are the counters and boards the game keeps as numbers, counted by hand from its rules.
// The switches are the title's own (UI.setup.x, saved as swi_x2).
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
  const sheetInv = scen => Object.entries(sheetOf(scen).invs).map(([k, I]) => ['si:' + scen + '.' + k, () => ({ n: I.n, ty: 'Tool of ' + sheetOf(scen).n, pic: pic(invPic(k)), x: I.x, foot: ['Needs: ' + invNeedPlain(I) + (I.rp ? `, ${I.rp} rope` : '') + '.'] })]);
  const tile = t => ['t:' + t.no, () => ({ n: `Tile ${t.no}: ${t.terr}`, ty: 'Island tile' + (t.no === 10 ? ', with the volcano side' : ''), pic: pic(`media/hex-${t.terr}.webp`), x: `Sources: ${t.src.map(s => RXW[s].toLowerCase()).join(', ') || 'none'}.${t.beast ? ' An animal joins the hunt.' : ''}${t.disc ? ` Finds: ${t.disc}.` : ''}${t.totem ? ' A totem.' : ''}${t.shelter ? ' A natural shelter.' : ''}` })];
  const space = p => ['sp:' + p, () => ({ n: 'Island space ' + (ISLE10.indexOf(p) + 1), ty: 'Space on the board', pic: pic('media/hex-fog-a.webp'), x: `A tile lies here once it is explored. It borders ${MAP[p].adj.filter(q => ISLE10.includes(q)).length} other spaces.` })];
  const RESPIC = { food: 'res-food', pfood: 'res-pfood', wood: 'res-wood', fur: 'res-fur', weapon: 'res-weapon', pal: 'res-palisade', roof: 'res-roof', det: 'act-rest', morale: 'act-camp', heal: 'act-rest' };
  const sign = ops => { for (const o of ops || []) { const p = RESPIC[o[0] === 'res' ? o[1] : o[0]]; if (p) return icon(p); } return icon('act-explore'); };
  const DSIGN = { fallentree: 'res-wood', goat: 'res-fur', healherbs: 'act-rest', herbs: 'act-camp', leaves: 'res-roof', larvae: 'res-food', machete: 'res-weapon', poison: 'res-weapon', thorns: 'res-palisade', tobacco: 'act-camp', veggies: 'res-food', candles: 'act-build' };
  const find = (k, ty) => ['d:' + k, () => { const d = DISCS[k]; return { n: d.n, ty: ty || 'Find from new land', pic: pic(icon(DSIGN[k] || (/rum|grog|spy|cross/.test(k) ? 'act-rest' : /pistol|sling|totem/.test(k) ? 'res-weapon' : /biscuits|coconuts|salt/.test(k) ? 'res-food' : 'act-explore'))), x: d.x + (d.pot ? ' Only with the Pot.' : '') }; }];
  const copies = (l, f) => l.flatMap(k => Array(DISCS[k].cp || 1).fill(f(k)));
  const scFind = i => ['sf:' + i, () => ({ n: 'Scenario find ' + (i + 1), ty: 'Find whose effect the scenario gives', pic: pic(icon('act-explore')), x: 'What it does depends on the island we play:', y: SCEN_ORDER.filter(s => !sheetOf(s).box).map(s => [sheetOf(s).n, `${sheetOf(s).finds[i].n}. ${sheetOf(s).finds[i].x}`]) })];
  const who = k => ['ch:' + k, () => { const c = CHARS[k]; return { n: c.n, ty: `Castaway, ${c.die - 1} life${c.x3 === 'dark' ? ` and ${MINDMAX} mind` : ''}`, pic: pic(facePic(k)), y: c.skills.map(s => [`${s.n} (${s.c} determination)`, s.x]), foot: c.inv && INVENTIONS[c.inv] ? [`Own invention: ${INVENTIONS[c.inv].n}.`] : [] }; }];
  // ---- the Whispering Dark ----
  const MKP = { trap: die('cross'), creature: die('paw'), mbeast: die('paw'), curse: die('ask'), spell: pic('media/camp-whisper.webp'), clue: pic('art/inv-map.webp') }, MKN = { mbeast: 'magic beast', clue: 'find in the temple' };
  const dk = (c, ty, p) => ['c:' + c.k, () => ({ n: c.n, ty, pic: p || pic(icon(DECKSIGN[c.deck || c.icon] || 'act-gather')), html: html(c.type === 'clue' && ZPLAN[c.k.replace('q_', 'z')] ? ZPLAN[c.k.replace('q_', 'z')].x : cardText(c)) })];
  const two = k => ['dc:' + k, () => { const c = CHARS[k]; return { n: c.n, ty: 'Castaway card, two sides', pic: pic(facePic(k)), y: c.skills.map(s => [`${s.n} (${s.c} determination)`, s.x]).concat([['As a helper, once a day for 1 mind', DHELP[k]]]) }; }];
  const helpC = k => ['dh:' + k, () => ({ n: DCREW[k].n, ty: 'Helper who joins on the linked islands', pic: pic(facePic(k)), x: DHELP[k] + ' Each time costs 1 mind.' })];
  const cultC = c => ['be:' + c.k, () => ({ n: c.n, ty: 'Cultist, hides among the animals', pic: die('paw'), x: cultText(c) })];
  // the table's own round signs (table.css) as pictures
  const rx = k => { const i = document.createElement('i'); i.className = 'rx'; i.dataset.r = k; document.body.append(i); const u = getComputedStyle(i).backgroundImage.replace(/^url\("?|"?\)$/g, '').replace(/\\"/g, '"'); i.remove(); return `<img src="${u.replace(/"/g, '&quot;')}" alt="">`; };
  const land = t => ['nl:' + t.no + (t.sym ? 'c' : ''), () => ({ n: TERRW[t.terr], ty: t.sym ? 'New land of the city' : 'New land of the temple', pic: pic('media/hex-' + ({ dark: 'hills', thorns: 'plains', silence: 'mountains', gate: 'river' }[t.terr] || t.terr) + '.webp'), x: [t.src.length ? 'Gives ' + t.src.map(s => SRCN[s]).join(' and ') + '.' : 'Gives nothing.', DCOSTW[t.terr], t.totem ? 'A totem.' : '', t.beast ? 'Animal tracks.' : '', t.disc ? `Finds: ${t.disc}.` : '', t.shelter ? 'A cave.' : '', t.cult ? 'A cultist joins the hunt.' : '', t.myst ? 'Draw 1 mystery card.' : '', t.sym ? 'Signs: ' + t.sym.join(', ') + '.' : ''].filter(Boolean).join(' ') })];
  const face = (k, s) => ['po:' + k + s, () => ({ n: CHARS[k].n, ty: `Portrait, side ${s + 1} of the sheet`, pic: pic(s ? XFACE(k + '2') : `media/camp-${k}.webp`), x: 'Both sides play the same. Choose the side under Change on the title screen.' })];
  const DN = { 'build-wound': 'Building: hurt die', 'build-success': 'Building: success die', 'build-adventure': 'Building: surprise die', 'gather-wound': 'Gathering: hurt die', 'gather-success': 'Gathering: success die', 'gather-adventure': 'Gathering: surprise die', 'explore-wound': 'Exploring: hurt die', 'explore-success': 'Exploring: success die', 'explore-adventure': 'Exploring: surprise die', 'weather-rain': 'Weather: rain die', 'weather-winter': 'Weather: winter die', 'weather-animals': 'Weather: animal die' };
  const FW = { wound: 'cross', blank: 'dot', success: 'tick', '?': 'ask' };
  const dice = k => ['di:' + k, () => ({ n: DN[k] || k, ty: 'Die, six sides', pic: die(k === 'weather-animals' ? 'paw' : k === 'weather-winter' ? 'snow' : k === 'weather-rain' ? 'cloud' : FW[DICE[k][0]] || 'tick'), x: 'Sides: ' + DICE[k].join(', ') + '.' })];
  const scen = k => ['sc:' + k, () => { const S = sheetOf(k), t = taleOf(k); return { n: S.n, ty: `Scenario, ${S.rounds} days`, pic: pic(GOALP[k]), x: S.x, y: [['Goal', t[1]], ['Special', t[2]]].concat(S.box === 'log' || S.box === 'dark' ? S.finds.map(f => ['Find: ' + f.n, f.x]) : []) }; }];
  // counters, boards and tokens without a text of their own: [id, name, how many, what it is here, picture]
  const MARK = (id, n, num, x, p) => Array(num).fill(['mk:' + id, () => ({ n, ty: 'Marker or board', pic: p && p[0] === '<' ? p : pic(p || icon('act-build')), x })]);
  const helper = (id, n, x, p) => ['h:' + id, () => ({ n, ty: 'Helper', pic: pic(p), x })];
  const crew = k => ['cr:' + k, () => ({ n: XCREW[k].n, ty: 'Crew member who comes along', pic: pic(facePic(k)), x: XCREW[k].x })];
  const part = k => ['cp:' + k, () => ({ n: XPARTS[k].n, ty: 'Crew card', pic: pic(k === 'parrot' ? icon('act-rest') : k === 'lookout' ? icon('act-explore') : XFACE(k)), x: XPARTS[k].x })];
  const beachX = k => ['bs:' + k, () => ({ n: XBEACH[k].n, ty: 'Beach search card', pic: pic(k === 'beasts' ? icon('act-hunt') : k === 'biscuits' ? icon('res-food') : k === 'rope' || k === 'knife' ? invPic(k) : k === 'item' ? icon('act-camp') : 'media/hex-beach.webp'), x: k === 'nothing' ? 'Nothing but sand. The card goes back.' : k === 'item' ? 'We find a new starting item.' : k === 'rope' || k === 'knife' ? `We have the ${XBEACH[k].n.slice(2)} without making it.` : k === 'biscuits' ? 'Food that keeps.' : 'Fur, and one more animal for the hunt.' })];
  const BCARD = k => ['be:' + k, () => ({ n: BEACH5[k][0], ty: 'Beach card', pic: pic(k === 'wood' ? icon('res-wood') : k === 'food' ? icon('res-food') : k === 'herb' ? icon('res-pfood') : k === 'talk' ? icon('act-camp') : icon('act-hunt')), x: (k === 'crab' ? 'Alone: ' : 'A pair gives: ') + BEACH5[k][1] + '.' })];
  const trait = (k, T, ty) => ['tr:' + ty + k, () => ({ n: T[k].n, ty, pic: die(ty === 'Trait' ? 'dot' : 'ask'), x: T[k].x, y: T[k].y ? [['But', T[k].y]] : [] })];
  const nat = (k, ty) => ['c:' + k.k, () => ({ n: k.n, ty, pic: pic(ty === 'Plant card' ? 'art/inv-corral.webp' : facePic('naturalist')), html: html(cardText(k)) })];

  const baseScen = () => SCEN_ORDER.filter(k => !sheetOf(k).box), boxScen = b => SCEN_ORDER.filter(k => sheetOf(k).box === b);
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
      G_('Scenario finds', [0, 1, 2, 3].map(scFind)), G_('Castaways', BASECH.map(who)), G_('Portraits', BASECH.flatMap(k => [face(k, 0), face(k, 1)])),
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
      G_('The Naturalist', [who('naturalist')]), G_('Morning cards of the Naturalist', NATEV.map(c => nat(c, 'Morning card of the Naturalist, book sign'))),
      G_('Plant cards', PLANTS.map(c => nat(c, 'Plant card'))),
      G_('Cages, chests and numbers', [].concat(MARK('cage', 'Cage', 4, 'Holds one rare animal. Never more than 4 empty ones.', 'art/inv-corral.webp'), MARK('chest', 'Collection chest', 3, 'Stands on a source. A wood, a fishing and a bird spot under chests fill a set.', CHESTS), MARK('num', 'Red number', 6, 'The table writes these numbers itself.', icon('act-explore')))),
      G_('The ship board and its parts', [].concat(MARK('ship', 'Ship board, two sides', 1, 'The broken ship: what each part costs to repair.', SHIPPIC), Object.keys(PARTS2).flatMap(k => MARK('part' + k, 'Part: ' + PARTS2[k][0], 1, PARTS2[k][3] + ' ' + PARTS2[k][7], icon('act-build'))))),
      G_('Barrels and big trees', MARK('barrel', 'Barrel or big tree', 11, 'Barrels are filled at a river. Big trees are felled for the mast and the guns.', BARREL)),
      G_('Oars and protection marks', [].concat(MARK('oar', 'Oar', 2, 'Stops one chance turn of the ship.', 'art/inv-raft.webp'), [['nest6', 'an exploring'], ['chest6', 'a gathering'], ['kit6', 'a building']].flatMap(([k, t]) => MARK('grd' + k, `Protection mark: ${invs6[k].n}`, 1, `Once a day ${t} job throws no “?” die.`, icon('act-camp'))))),
      G_('Tools of the sea', Object.keys(invs6).map(k => ['st:' + k, () => { const I = invs6[k], c = CARD6[I.part]; return { n: I.n, ty: 'Tool of the sea, two sides', pic: pic(icon('act-build')), x: I.x, y: [['Costs', [I.r.wood && '1 wood', I.r.food && '1 food', I.rp && '1 rope', I.tree && '1 big tree'].filter(Boolean).join(' and ')], ['When the part is damaged', `Every morning: ${c[0]}. The job “${c[2]}” ends it: 1 pawn${c[1].wood ? ' and 1 wood' : c[1].food ? ' and 1 food' : c[3] === 'rope' ? ' and 1 rope' : c[3] ? ', weapon 1' : ''}. It gives 1 determination, and the part is safe once.`]] }; }])),
      G_('Risk cards at sea', ['build', 'gather', 'explore'].map(k => ['rk:' + k, () => ({ n: `Risk card: ${k}`, ty: 'Risk card, with the six-sided die', pic: pic(icon('act-' + k)), x: RISK6[k].map((t, i) => `${i + 1}: ${t}`).join('. ') + '.' })])),
      G_('Tokens on the sea', Object.keys(MEET6).flatMap(k => MARK('sea' + k, MEET6[k][0], MEET6[k][1], `${MEET6[k][2][0].toUpperCase() + MEET6[k][2].slice(1)}. ${MEET6[k][3] ? `The ${CHARS[MEET6[k][3]].n} can stop it for 2 determination.` : 'Nobody can stop it.'} It holds the ship until we clear it.`, die(k === 'god' ? 'ask' : 'cross')))),
      G_('Islets, turn token, ship and die', [].concat(MARK('islet', 'Islet', 3, 'A big tree, 2 wood and 3 food, one job each. In the evening we turn over a find, and the islet is used up.', 'media/hex-beach.webp'), MARK('turn', 'Turn token', 1, 'Thrown like a coin: the ship turns left or right.', '<svg viewBox="0 0 48 48"><path d="M24 8a16 16 0 1 1-15 11" fill="none" stroke="#43342a" stroke-width="5"/><path d="M4 22l6-12 8 9z" fill="#43342a"/></svg>'), MARK('pawn6', 'Ship', 1, 'Shows where the ship is and which way it looks.', SHIP3), MARK('d6', 'Six-sided die', 1, 'For the damage of the sea, the risk cards, the steps of the tribes and the days of the fever.', die('dot')))),
      G_('Table of the tribes', MARK('tribes', 'Table of the tribes', 1, FOLK7.map((f, i) => `${TRIBES[f[0]][0]} want ${TRIBES[f[0]][1]}: ${top7(i) + 1} steps of mood, start at ${mid7(i)}`).join('. ') + '. Furious, angry, calm, friendly, best friends.', HUTS)),
      G_('Sickness cards', ILLS.map(ill)),
      G_('Beach cards', [].concat(...Object.keys(BEACH5).map(k => MARK('beach' + k, 'Beach card: ' + BEACH5[k], k === 'reed' ? 1 : 2, k === 'reed' ? 'The odd one: it has no pair.' : 'A pair is worth 2 knowledge.', 'media/hex-beach.webp')))),
      G_('Cabin board', MARK('cabin', 'Cabin board', 1, 'Counts the collection: plants and rare animals 5 points each, chest sets 4, fossils 1. It also counts soundings and secrets of the tribes.', TENT)),
      G_('Linked scenarios', boxScen('survey').filter(k => SCEN_ORDER.includes(k)).map(scen)),
      G_('Also on these sheets', [].concat(...boxScen('survey').filter(k => SCEN_ORDER.includes(k)).map(sheetInv), [inv('mdiary')]), { extra: 1 })
    ],
    x2: () => [
      G_('Castaways with a helper side', DOWN.map(two)), G_('Surprise cards', all(DADV, c => dk(c, 'Surprise card, ' + c.deck))),
      G_('Madness cards', all(DMAD, c => dk(c, `Madness card, ${c.deck}: only when the ${DCREW[c.own].n} is mad`))),
      G_('Morning cards of the horror mode', all(DMORN, c => dk(c, 'Horror morning card, ' + (c.icon === 'book' ? 'book sign' : c.icon + ' sign')))),
      G_('Morning cards of the linked islands', all(DCEV, c => dk(c, `Morning card of linked island ${c.isle}`))),
      G_('Mystery cards', all(DMYS.concat(CLUES), c => dk(c, 'Mystery card, ' + (MKN[c.type] || c.type), MKP[c.type]))),
      G_('Cultists', all(DCULT, cultC)), G_('Conditions', Object.keys(DCOND).map(k => ['co:' + k, () => ({ n: DCOND[k].n, ty: 'Condition, at most one each', pic: rx('mind'), x: DCOND[k].x })])),
      G_('Equipment', Object.keys(DGEAR).flatMap(k => Array(DGEAR[k].cp).fill(['ge:' + k, () => ({ n: DGEAR[k].n, ty: 'Equipment' + (DGEAR[k].uses ? `, ${DGEAR[k].uses} use${DGEAR[k].uses > 1 ? 's' : ''}` : ''), pic: pic(icon(DGEAR[k].gun || k === 'ammo' || k === 'bush' ? 'res-weapon' : k === 'tins' || k === 'stove' ? 'res-pfood' : k === 'tent' ? 'res-shelter' : /kit/.test(k) ? 'act-build' : k === 'glasses' ? 'act-explore' : 'act-rest')), x: DGEAR[k].x })]))),
      G_('Wreckage cards', all(DWRECK, c => dk(c, 'Wreckage card', pic('media/back-lifeboat.webp')))), G_('Islanders', ['n_priest', 'n_spear'].map(helpC)),
      G_('The guide', [helper('guide', 'The guide, two sides', `Takes the place of Friday. ${FRIDAY.die - 1} life, 2 pawns with one or two castaways, else 1. With one castaway, when he would die he comes back hurt: a breakdown comes, and for two days he can do less. With two or more, he is dead for good.`, facePic('d_guide'))]),
      G_('New ideas', invs(I => I.kind === 'dark').map(k => inv(k))), G_('Lair cards', LAIRC.map(k => ['la:' + k, () => ({ n: 'Sign of the lair: ' + k, ty: 'Lair card', pic: rx('eye'), x: 'Three of the five signs lie hidden. The land in the city that has all three is the lair.' })])),
      G_('Prisoner cards', Object.keys(RUN12).map(k => ['pr:' + k, () => ({ n: RUN12[k].n, ty: RUN12[k].str ? 'Prisoner card' : 'Prisoner card, a trace', pic: RUN12[k].str ? die('paw') : pic(icon('act-explore')), x: (RUN12[k].str ? `Strength ${RUN12[k].str}.${RUN12[k].wl ? ` Weapon -${RUN12[k].wl}.` : ''} ` : '') + (RUN12[k].x || '') })])),
      G_('New lands, side with the temple', TEMPLE.concat(GATE).map(land)), G_('The other side of these lands: the city', CITY.map(land), { extra: 1 }),
      G_('Stickers for the dice', ['build', 'gather', 'explore'].map(t => ['ds:' + t, () => ({ n: `Hurt die of ${JOBW[t]}`, ty: 'Sticker on a blank side', pic: rx('mind'), x: 'Costs 1 mind. White paint stops it.' })]).concat([['ds:red', () => ({ n: 'Animal die', ty: 'Sticker on a blank side', pic: die('paw'), x: 'A magic beast comes to the camp: strength 3 against our magic weapon. Not with help switched on; on the linked islands from island 4.' })], ['ds:x', () => ({ n: 'Spare sticker', ty: 'Sticker, the same as on the hurt dice', pic: rx('mind'), x: 'The fifth sticker of the sheet. The picture in the book and the dice we saw have one on each die.' })]])),
      G_('Marks and pieces', [].concat(...[['madness', 'Madness mark', 3, 'Lies on building, gathering or exploring. The next to lead that job loses 1 mind.', 'mind'], ['num', 'Number', 3, 'Marks a land that has something to tell.', 'dot'], ['find', 'New find', 4, 'What it does depends on the island we play.', 'chest'], ['xst', 'Extra stone', 3, 'On building: the next stone building costs 1 more. On a land: the stone there gives 1 more.', 'stone'], ['brk', 'Breakdown', 1, 'Before supper we lose 2 things from our stores.', 'mind'], ['md', 'Magic danger', 6, 'On the hunt: the next cultist is 1 stronger. On a land: with magic weapon 0 each job costs 1 mind.', 'mdang'], ['pt', 'White paint', 6, 'Stops 1 lost mind from a die or a madness mark.', 'paint'], ['am', 'Stone amulet', 4, 'Some cards and people ask for one.', 'amulet'], ['to', 'Torch', 8, 'A job in a dark chamber burns one.', 'torch'], ['st', 'Stone', 8, 'For amulets, the spiral spear and some islands.', 'stone'], ['de', 'Delusion mark', 4, 'On a castaway. Some cards hurt its owner more.', 'eye'], ['dt', 'Determination', 16, 'The same as in the base game.', 'det']].map(([k, n, c, x, r]) => MARK('dk' + k, n, c, x, rx(r))))),
      G_('Linked islands', [1, 2, 3, 4, 5].map(n => scen('dark' + n))), G_('More islands', ['runaways', 'jaws'].map(scen)),
      G_('The diary', MARK('diary', 'Diary of the linked islands', 1, `${Object.keys(DIARY).length} pages. New land, villages and allies tell us which page to read; some pages let us choose.`, 'media/camp-log.webp')),
      G_('Also on these sheets', ['runaways', 'jaws', 'dark1', 'dark2', 'dark4'].flatMap(sheetInv), { extra: 1 })
    ],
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
      G_('Wooden food pieces', [].concat(MARK('ffish', 'Food piece: fish', 8, 'Counts as 1 food. Only the look differs. Tap Food on the table to see the pieces we have.', '<svg viewBox="0 0 48 48"><path d="M5 24c8-12 22-12 30-2l8-7c-1 6-1 12 0 18l-8-7c-8 10-22 10-30-2z" fill="#7fb7b5" stroke="#43342a" stroke-width="2.500" stroke-linejoin="round"/><path d="M9 27c7 6 16 6 23-1" fill="none" stroke="#e8f3ef" stroke-width="3"/><path d="M18 17c3 4 3 10 0 14" fill="none" stroke="#43342a" stroke-width="2"/><circle cx="12.500" cy="22" r="1.800" fill="#43342a"/></svg>'), MARK('fparrot', 'Food piece: parrot', 8, 'Counts as 1 food. Only the look differs. Tap Food on the table to see the pieces we have.', '<svg viewBox="0 0 48 48"><path d="M17 9c8-5 16 0 16 9 0 10-5 14-9 17l-5 9-3-1 2-10c-6-5-7-17-1-24z" fill="#5c9a52" stroke="#43342a" stroke-width="2.500" stroke-linejoin="round"/><path d="M29 17c4 4 3 12-4 17-2-6-1-12 4-17z" fill="#d8a23c" stroke="#43342a" stroke-width="2"/><path d="M17 10c-5 0-7 4-6 9 2-1 4-1 5-3" fill="#d8a23c" stroke="#43342a" stroke-width="2.200" stroke-linejoin="round"/><circle cx="20.500" cy="13" r="1.900" fill="#43342a"/></svg>'))),
      G_('The Gamer', [who('gamer')]), G_('The Sailor', [who('sailor')]),
      G_('Scenarios', boxScen('isles').map(scen)),
      G_('Also on these sheets', [].concat([inv('sraft'), inv('eshield')], ...boxScen('isles').map(sheetInv), Object.keys(DISCS).filter(k => DISCS[k].card).map(k => find(k, 'Card dug up on The Old Captain’s Chart')), Object.keys(LETTERS).map(n => ['le:' + n, () => ({ n: 'Letter ' + n, ty: 'Letter of the old captain', pic: pic('art/inv-map.webp'), x: LETTERS[n] })])), { extra: 1 })
    ],
    x4: () => [
      G_('Stories we have from the other boxes', baseScen().concat(boxScen('isles')).map(scen)),
      ...LEVELS.slice(0, 4).flatMap(([v, t]) => [G_(`${t}: the same islands, played differently`, boxScen('log').filter(k => sheetOf(k).base && taleOf(k)[0] === v).map(scen)), G_(`${t}: new stories`, boxScen('log').filter(k => !sheetOf(k).base && taleOf(k)[0] === v).map(scen))]),
      G_('Tools on these sheets', boxScen('log').filter(k => !sheetOf(k).base).flatMap(sheetInv), { extra: 1 })
    ]
  };
  const LOGGAP = 'Choose a story under Change on the title screen. Not in the game yet: the hardest sheet of Yesterday and Today, because our scan does not show three of its signs; and 3 stories of a film licence, which stay out.';
  const box = (b, n, d, k, book, o) => Object.assign({ b, n, d, k, book, what: 'cards and pieces', groups: () => GR[b]().filter(g => g.ids.length) }, o);
  const B = [
    box('base', 'The base game', 'The island, its cards, animals, tools, castaways and six scenarios.', null, 371, { p: 'Missing, 1 piece: scenario sheet 7, which belongs to a film licence, so it is not built.' }),
    box('x1', 'The Survey Ship', 'Mornings, mystery marks, a ship’s crew and five linked islands.', xOf('ship'), 130, { off: xOf('crew'), p: 'Everything of this box is in the game. The switch turns on the pieces for every island; choose the crew under Change on the title screen, and the five islands in the list of islands.' }),
    box('x2', 'The Whispering Dark', 'A horror mode: mind, cultists, helpers, two more islands and five linked ones. Switching it on switches the other boxes off.', xOf('dark'), 354, { p: 'Off until you switch it on; it replaces the other extras. Missing, 7 pieces: 1 madness card (exploring, of the Novelist), 1 morning card of the horror mode and 1 prisoner card, because our source does not show them; and 4 painted signs, because no card we have says what they do.' }),
    box('x3', 'The Driftwood Box', 'More cards, two castaways, glass, a crew and five scenarios.', xOf(''), 139, { off: ['crew', 'hdog'], p: 'Missing, 9 pieces: the blank cards, 3 morning cards and 6 surprise cards with nothing printed on them. The box leaves them to your pen. Choose one crew member or the dog under Change on the title screen; its scenarios are in the list of islands.' }),
    box('x4', 'The Thick Logbook', 'Easier and harder sheets of our islands, and new stories.', null, 52, { what: 'stories', inL: 'in the list', inT: 'in the list of stories on the title', p: LOGGAP })];
  let moved = {};   // what one tap has switched: the Whispering Dark goes alone, so it wins only when it was the one tapped
  const put = (k, v) => { const x = UI.setup.x = UI.setup.x || {}; moved[k] = v; if (v) x[k] = 1; else delete x[k]; };
  const save = () => { const m = Object.keys(moved), D = moved.dark; moved = {}; if (m.length === 1 && m[0] === 'dark') { UI.setup.x = D ? {} : { dark: 1 }; setX('dark'); return; } if (UI.setup.x.dark) { delete UI.setup.x.dark; if (SCENARIOS[UI.setup.scen].dark) UI.setup.scen = 'marooned'; } UI.setup.chars = UI.setup.chars.filter(c => playable(UI.setup).includes(c)); if (!UI.setup.chars.length) UI.setup.chars = ['carpenter', 'cook']; setMode(UI.setup); try { localStorage.setItem('swi_x2', JSON.stringify(UI.setup.x)); } catch (e) { } };
  const api = GXBOX({ boxes: B, card: id => R[id](), get: k => !!(UI.setup.x || {})[k], put, save, title: () => UI.modal === 'start', render: () => renderModal(), play: () => { const b = $('#modal [data-a="start"]'); if (b) b.click(); } });
  return api;
})();
