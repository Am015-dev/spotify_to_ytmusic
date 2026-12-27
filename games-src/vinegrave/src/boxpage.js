// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every card, place, guardian, idol, helper and leader, box by box =====================
// book = the published number of different pieces with a text (coverage.json). The switches are those of the title (UI.prefs.box, boxes.js); a box may turn more than one.
const BXP = (() => {
  const LD = L => [].concat(...L.map(k => V.LEAD[k].deck.filter(c => V.CARDS[c].lead))), T = (t, L) => L.map(x => t + ':' + x), X4 = V.X4, X5 = V.X5, X7 = V.X7, X8 = V.X8;
  const G1 = (items, arts, sites, guards, idols, helps, lead) => [{ k: 'i', l: 'Items', ids: T('c', items) }, { k: 'a', l: 'Artifacts', ids: T('c', arts) }, { k: 's', l: 'Ruins', ids: T('s', sites) }, { k: 'g', l: 'Guardians', ids: T('g', guards) }, { k: 'd', l: 'Idols', ids: T('d', idols) }, { k: 'h', l: 'Helpers', ids: T('h', helps) },
    { k: 'l', l: 'Leaders', ids: T('l', lead || []) }, { k: 'lc', l: 'Cards of the leaders', ids: T('c', LD(lead || [])) }];
  const GR = {
    base: () => G1(V.ITEMS, V.ARTS, V.S1.concat(V.S2), V.GUARDS, V.IDOLS, V.HELPERS).concat({ k: 'p', l: 'Camp sites', ids: T('p', V.CAMP.map(c => c.id)) }, { k: 'b', l: 'Starting cards and Dread', extra: 1, note: 'Everybody starts with six cards: two for coins, two for compasses and two Dread. 19 more Dread cards wait beside the board.', ids: T('c', ['grant', 'grant2', 'trail', 'trail2', 'dread']) }),
    x4: () => G1(X4.ITEMS, X4.ARTS.concat('twin-idols2'), X4.S1.concat(X4.S2), X4.GUARDS, X4.IDOLS, X4.HELPERS.concat('h-digger2'), V.LEADS),
    x5: () => G1(X5.ITEMS, X5.ARTS, X5.S1.concat(X5.S2), X5.GUARDS, X5.IDOLS, X5.HELPERS.concat('h-rusty'), V.LEADS5.filter(k => !V.LEAD[k].plain)).concat({ k: 'e', l: 'Encounters', ids: T('e', Object.keys(V.ENC)) }, { k: 'pl', l: 'Two simple starts', extra: 1, note: 'No own rules, only two good items in the deck from the start.', ids: T('l', V.LEADS5.filter(k => V.LEAD[k].plain)) }),
    x7: () => G1([], [], X7.S1.concat(X7.S2), X7.GUARDS, X7.IDOLS, X7.HELPERS),
    x1: () => [], x3: () => [{ k: 'w', l: 'What the crew wants', ids: T('w', V.GOALS.map(g => g.id)) }, { k: 'f', l: 'Fierce crew tiles', ids: T('f', Object.keys(TPIC)) }], x2: () => G1(V.PROMO.ITEMS, V.PROMO.ARTS, [], [], [], []), x8: () => G1(X8.ITEMS, X8.ARTS, X8.S1.concat(X8.S2), [], [], [])
  };
  const W = (n, a, b) => n + ' ' + (n === 1 ? a : b), dot = t => cap1(t).replace(/\.?$/, '.');
  const signs = c => `<span class="bpsg">${c.cost && c.cost < 90 ? costHTML(c) : ''}${c.tr.map(x => ic(x)).join('')}${c.vp ? `<b>${String(c.vp).replace('-', '−')}</b>${ic('star')}` : ''}</span>`;
  function card(id) {
    const t = id[0], k = id.slice(2);
    if (t === 'c') { const c = V.CARDS[k], ty = { item: 'Item', art: 'Artifact', fear: 'Dread' }[c.t] || 'Starting card'; return { n: c.name, ty: (c.lead ? 'Leader card, ' : '') + (c.lead ? ty.toLowerCase() : ty) + (c.t === 'item' && c.cost ? ', costs ' + W(c.cost, 'coin', 'coins') : c.t === 'art' && c.cost ? ', costs ' + W(c.cost, 'compass', 'compasses') + (c.mix ? ' or coins' : '') : '') + (c.free ? ', free to play' : ''), pic: PIC.obj(k), html: signs(c), x: c.text, foot: ['For travel it pays: ' + list(c.tr.map(x => V.TNAME[x])) + '.', c.vp ? W(c.vp, 'point', 'points') + ' at the end.' : ''].filter(Boolean) }; }
    if (t === 's') { const s = V.SITE[k]; return { n: s.name, ty: (s.lvl === 2 ? 'Deep ruin' : 'Ruin') + ', found for ' + V.DISC[s.lvl] + ' compasses', pic: PIC.site(k), x: 'Dig: ' + dot(V.siteText(s)) }; }
    if (t === 'p') { const c = V.CAMP.find(x => x.id === k); return { n: c.name, ty: 'Camp site, always open', pic: PIC.site(k), x: 'Dig: gain ' + dot(V.resText(c.rew)).replace(/^./, x => x.toLowerCase()), foot: ['Travel: ' + c.cost.map(x => V.TNAME[x]).join(' + ') + '.'] }; }
    if (t === 'g') { const g = V.GUARD[k]; return { n: g.name, ty: 'Guardian, 5 points', pic: PIC.guard(k), x: g.text, y: [['To beat it', dot(gWords(g))]] }; }
    if (t === 'd') return { n: V.IDOL[k].name, ty: 'Idol, 3 points', pic: PIC.idol(k), x: 'When you find it: ' + dot(V.opText(V.IDOL[k].gift)).replace(/^./, x => x.toLowerCase()) };
    if (t === 'h') { const h = V.HELP[k]; return { n: helpName(k), ty: 'Helper, ' + (h.main ? 'a main action' : 'free, once a round'), pic: PIC.help(h.job), y: [['Silver', dot(V.opText(h.s))], ['Gold', dot(V.opText(h.g))]] }; }
    if (t === 'l') { const l = V.LEAD[k]; return { n: l.name, ty: 'Leader, ' + W(l.ex, 'explorer', 'explorers'), pic: PIC.leader(k), x: l.say, y: l.blue.length ? [['Own gift of an idol', dot(l.blue.map(V.opText).join('; or: '))]] : [] }; }
    if (t === 'e') { const e = V.ENC[k]; return { n: e.name, ty: 'Encounter, deck ' + e.deck + (e.deck === 6 ? ', only in the story' : ''), pic: PIC.enc(k), y: [['Now', dot(V.opText(e.l))], ['Or later' + (e.free ? ', free' : ''), dot(V.opText(e.r))]] }; }
    if (t === 'w') { const g = V.GOALS.find(x => x.id === k); return { n: g.name, ty: 'Goal of the crew', pic: WPIC[k](), x: 'The crew scores for ' + g.say + ', unless you were first.' }; }
    return { n: VG.rvOf(k).name, ty: 'Fierce crew tile', pic: TPIC[k](), x: 'The strongest of its three sides: calm, bold and fierce. From level 5 on.' };
  }
  const box = (b, n, d, k, book, o) => Object.assign({ b, n, d, k, book, what: 'cards and tiles', groups: () => GR[b]().filter(g => g.ids.length) }, o || {});
  const B = [box('base', 'Base box', 'The island, two shores, items, artifacts, ruins and guardians.', null, 139),
    box('x4', 'Leaders and two temples', 'Six leaders with their own cards, new finds, two harder climbs.', ['x4', 'lead', 'red'], 81, { p: 'The Ape stairs and the ember climb: choose them under Rivals and island. The Red moon makes the stall move faster.' }),
    box('x5', 'The second story', 'Encounters, two leaders, two more climbs and a story in six chapters.', ['x5', 'lead5'], 121, { p: 'Two climbs, a waterfall, cogs and newspapers. The story is for one player or for two together: two people on one screen, or you and a computer partner. All 12 chapter cards and both message birds are in.' }),
    box('x7', 'Night and day temples', 'A new island with two sides, guardians, helpers and idols.', ['x7'], 26, { p: 'The night temple and the day temple with their own camps, 24 temple tiles, dark tablets and lanterns. Choose the island under Rivals and island.' }),
    box('x1', 'The lost scholar', 'A story in four chapters for one player.', ['saga1'], 0, { say: '4 chapters, 47 story cards', p: 'Four chapters, played alone. All 47 story cards do what the printed ones do; their names and words are ours. You meet them in the story.' }),
    box('x3', 'Two add-ons for playing alone', 'What the crew wants, and a fiercer crew.', null, 10, { inL: 'play alone', inT: 'choose them under Rivals and island, Alone' }),
    box('x2', 'Four single cards', 'Given away in 2021 and 2024.', ['promo'], 4, { p: 'Alone, Listening Stones copies one of three random items and artifacts the rival crew has taken. The stories use their own cards only.' }),
    box('x8', 'Later cards', 'Thirty artifacts, twenty items and three ruins. Off until you turn it on.', ['x8'], 53, { p: 'The cards join the decks and the ruins their stacks, beside any other box. The newer side of the Hollow Tree, a coin better, takes the place of the old one.' })];
  return GXBOX({ boxes: B, card, open: '[data-bx-open]', get: k => k === 'saga1' ? !!BOXES().saga1 : !!BOXES()[k], put: (k, v) => { BOXES()[k] = v; }, save: savePrefs, title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) showTitle(); }, play: () => { const b = $('#start [data-a="start"]'); if (b) b.click(); } });
})();
