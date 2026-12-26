// ===================== "Boxes and cards" (shell/gx-boxes.js): every card, hero card and watch tile with a text, box by box =====================
// book = the printed number of different pieces (coverage.json). The switches are those of "Players and boxes" (seats.js, localStorage gw-table).
const BXP = (() => {
  const W = (n, a, b) => n + ' ' + (n === 1 ? a : b), sum = l => l.reduce((a, b) => a + b, 0);
  const G1 = (k, l, ids) => ({ k, l, ids });
  const xc = (box, f) => XCARDS.filter(c => c.x === box && (!f || f(c))).map(c => c.id);
  const side = (ids, s) => ids.filter(id => CARD[id].deck[0] === s);
  const two = (k, what, ids) => [G1(k + 'd', what + ', Empire', side(ids, 'D')), G1(k + 'g', what + ', Night Court', side(ids, 'G'))];
  const deck = (d, t) => CARDS.filter(c => c.deck === d && (!t || c.type === t)).map(c => c.id);
  const H = l => l.map(c => 'h:' + c);
  // watch tiles: one id per kind, listed as often as it lies in the cup
  const TILE = t => `t:${t.v}_${t.r ? 1 : 0}`;
  const specials = () => Object.keys(HUNT_SPECIAL).filter(k => !HUNT_SPECIAL[k].x).map(k => 's:' + k);
  const GR = {
    base: () => [G1('dc', 'Empire hero deck', deck('DC')), G1('da', 'Empire war deck: army cards', deck('DS', 'A')), G1('dm', 'Empire war deck: levy cards', deck('DS', 'M')),
      G1('gc', 'Court hero deck', deck('GC')), G1('ga', 'Court war deck: army cards', deck('GS', 'A')), G1('gm', 'Court war deck: levy cards', deck('GS', 'M')),
      G1('hero', 'Heroes, their raised forms and the last guide', H(COMPANIONS.concat(['queen', 'kindled', 'wretch']))), G1('champ', 'Champions of the Court', H(MINIONS)),
      G1('tile', 'Standard watch tiles', HUNT_STD.map(TILE)), G1('spec', 'Special watch tiles', specials())],
    oak: () => [G1('hero', 'Hero card', H(['oak']))],
    keepers: () => [G1('new', 'Two keepers and the tamed wretch', H(['abbot', 'abbess', 'tame'])), G1('forms', 'Other forms of the seven heroes', Object.keys(FORMTEXT).map(k => 'f:' + k)),
      G1('lc', 'New lesser champions', H(['below', 'vardas'])), G1('forms2', 'Other forms of two champions', Object.keys(FORMC).map(k => 'o:' + k))]
      .concat(two('ev', 'Event cards', xc('keepers', c => c.deck !== 'GX')), G1('back', 'The card that comes back', xc('keepers', c => c.deck === 'GX')),
        // no table in the game: 2 wretch tiles go into the cup at the start, 2 more with the card He Knows a Way
        G1('tile', 'Watch tiles of the tamed wretch', ['s:tame', 's:tame', 's:tame', 's:tame'])),
    peoples: () => two('pp', 'Cards of the peoples', PCARDS.map(c => c.id)).concat(two('call', 'Call cards', Object.keys(CALL)), two('rep', 'Event cards that replace', xc('peoples'))),
    joke: () => two('j', 'The joke card', ['p-dp21', 'p-gp21']),
    smithy: () => two('rep', 'Cards that replace', xc('smithy')).concat(G1('smith', 'Other forms of the smith', ['f:smith', 'f:smith2']),
      G1('map', 'Map and city tiles', ['m:three', 'm:walls'].concat(Object.keys(XMAP.towns).map(r => 'm:' + r)))),
    gov: () => [G1('up', 'Governors, awake', Object.keys(GOV).map(n => 'g:' + n)), G1('bad', 'Governors, lost to the Court', Object.keys(GOV).map(n => 'b:' + n)),
      G1('war', 'Dark warlords', H(CAPT)), G1('tile', 'Watch tiles with a crown', ['w:1', 'w:2'])].concat(two('ev', 'Event cards', xc('gov'))),
    glass: () => two('ev', 'Card', xc('glass')),
    siege: () => [G1('deed', 'Card of the brave deed', ['deed'])]
  };
  const DECK = { DC: 'Empire hero deck', DS: 'Empire war deck', GC: 'Court hero deck', GS: 'Court war deck', DP: 'Empire deck of the peoples', GP: 'Court deck of the peoples', GX: 'comes to the table by itself', DZ: 'Empire call card', GZ: 'Court call card' };
  const tilePic = t => `<span class="bpbt">${tileHtml(t)}</span>`;
  const bld = (kind, col) => `<svg viewBox="-48 -58 96 78" aria-hidden="true">${plateSvg(kind, 0, 0, col).replace(/<g class="(crack|fire)">.*?<\/g>/g, '')}</svg>`;
  const hero = (k, name, ty, x, y) => ({ n: name, ty, pic: `<span class="bpbt">${PH.tok(k, '')}</span>`, x, y });
  const stat = c => `level ${c.lv === 99 ? 'beyond counting' : c.lv}, leadership ${c.ld}`;
  const tileCard = (t, name, ty, x) => ({ n: name, ty, pic: tilePic(t), x });
  const tileWords = t => (t.v === 'eye' ? 'Corruption rises by the number of Watch dice that found the Relic.' : t.v === 'die' ? 'Roll a die: corruption rises by that much.' : t.v < 0 ? 'Corruption falls by ' + -t.v + '.' : t.v === 0 ? 'No harm.' : 'Corruption rises by ' + t.v + '.') + (t.r ? ' The Relic is revealed.' : '') + (t.stop ? ' On the Furnace Road it also stops the step.' : '');
  function card(id) {
    if (id === 'deed') { const p = XBOX.siege.pages[0].blocks, i = p.findIndex(b => b[0] === 'heading' && /Brave deeds/.test(b[1])); return { n: 'Brave deed', ty: 'Card of the besieged Empire', pic: bld('strong', '#5b2a6e'), x: p[i + 1][1], y: [['The die', p[i + 2][1]]] }; }
    const t = id[1] === ':' ? id[0] : '', k = id.slice(2);
    if (t === 'h') { const c = CHARS[k]; return hero(k, c.n, (c.side === 'G' ? 'Court champion' : 'Hero') + ', ' + stat(c), c.out || c.guide, c.out && c.guide ? [['As guide', c.guide]] : []); }
    if (t === 'f') { if (k === 'smith' || k === 'smith2') { const a = k === 'smith2'; return hero('brokk', a ? FORMTEXT.brokk.n + ', in the smithy war' : CHARS.brokk.n + ', in the smithy war', 'Other form of the smith' + (a ? ', with the council of the keepers' : ''), (a ? FORMTEXT.brokk.out : CHARS.brokk.out) + ' In this war his home is ' + REG.ironreach.n + ' or ' + REG.westdelve.n + ' instead of ' + REG.hammerdeep.n + '.'); } return hero(k, FORMTEXT[k].n, 'Other form of ' + CHARS[k].short, FORMTEXT[k].out); }
    if (t === 'o') { const c = k === 'chief' ? 'marshal' : 'voice'; return hero(c, FORMC[k].n, 'Other form of ' + CHARS[c].short, FORMC[k].out); }
    if (t === 't') { const [v, r] = k.split('_'), o = HUNT_STD.find(x => TILE(x) === id); return tileCard(o, tileName(o), 'Watch tile', tileWords(o)); }
    if (t === 's') { const h = HUNT_SPECIAL[k], o = Object.assign({ sp: k }, h); return tileCard(o, h.n, 'Special watch tile of the ' + (h.side === 'D' ? 'Empire' : 'Court'), tileWords(o) + (k === 'tame' ? ' The tame wretch joins the Relic as guide if it walks alone.' : '')); }
    if (t === 'w') return tileCard({ v: +k, r: 0 }, 'Crown tile ' + k, 'Watch tile with a crown', 'Corruption rises by ' + k + '. A crown tile in a governor\'s pile counts for the Court.');
    if (t === 'g') { const c = CHARS[GOV[k].c]; return hero(GOV[k].c, c.n, 'Governor, ' + stat(c) + ', strength ' + GOV[k].res, c.out); }
    if (t === 'b') { const c = CHARS[GOV[k].c]; return hero(GOV[k].c, c.short + ', lost to the Court', 'Governor, corrupted', GVLOST[k](), [['To free him', 'a hero of his nation beside him and an Envoy die.']]); }
    if (t === 'm') { if (k === 'three') return { n: 'Tile for three regions', ty: 'Lies on the map', pic: bld('city', '#8a5a2b'), x: REG.hammerdeep.n + ' is a stronghold of the Throne, ' + REG.brightwater.n + ' a fortification without a nation, ' + REG.ironreach.n + ' a city of the Smiths.' }; if (k === 'walls') return { n: 'Walls of the fallen stronghold', ty: 'Stand on ' + REG.hammerdeep.n, pic: bld('strong', '#7a1e1e'), x: REG.hammerdeep.n + ' is a stronghold of the Throne: 2 points for the Empire, none for the Court.' }; return { n: REG[k].n, ty: 'City tile, if you like', pic: bld('city', '#5b2a6e'), x: REG[k].n + ' counts as a city: 1 point for the Court.' }; }
    const c = CARD[id], pic = CARDART[id] && CARDIMG[CARDART[id]];
    return { n: c.n, ty: (c.call ? '' : TYPE_NAME[c.type] + ' card, ') + DECK[c.deck] + (c.tab ? ', stays on the table' : ''), pic: pic ? `<span class="bpcp" data-c="${id}"><i style="background-image:url(${pic})"></i></span>` : '', x: c.text,
      y: c.cb && c.cb.text && !c.call ? [['In battle, ' + c.cb.t + ' (goes at ' + c.cb.i + ')', c.cb.text]] : [] };
  }
  const n = (nat, i) => sum(Object.keys(SETUP).map(r => SETUP[r][nat] ? SETUP[r][nat][i] : 0)) + REINF[nat][i];
  const tot = (s, i) => sum(NAT_ORDER.filter(k => NATIONS[k].side === s).map(k => n(k, i)));
  const box = (b, name, d, k, book, o) => Object.assign({ b, n: name, d, k, book, what: 'cards and tiles', groups: () => GR[b]().filter(g => g.ids.length) }, o || {});
  const BOXES_ = () => [
    box('base', 'Base box', 'The war of the Empire and the Night Court. Boxes count in the full war only.', null, 133, { p: `${REGIONS.length} regions, ${NAT_ORDER.length} nations. Empire: ${tot('D', 0)} skutatoi, ${tot('D', 1)} cataphracts, ${tot('D', 2)} strategoi. Court: ${tot('G', 0)} foot, ${tot('G', 1)} elites, ${tot('G', 2)} riders. Dice: ${DICEMAX.D} Empire, ${DICEMAX.G} Court, 5 for battle. The 3 boxes for very large armies are not needed: a region's badge counts every figure.` }),
    box('oak', XBOX.oak.n, XBOX.oak.line + '.', ['oak'], 1, { p: 'His figure stands on the map.' }),
    box('keepers', XBOX.keepers.n, XBOX.keepers.line + '.', ['keepers', 'council'], 32, { p: '8 figures, 5 special dice, 3 lamps with their keepers, 2 tokens and the marker of the thing below.' }),
    box('peoples', XBOX.peoples.n, XBOX.peoples.line + '.', ['peoples'], 62, { off: ['joke'], what: 'cards', p: 'Missing: the second card of the old oak (only two of its lines are public). On 10 of these cards the printed die sign is not public; the game gives each the face that fits it. Also in the box: 6 peoples of 8 figures each and 2 dice.' }),
    box('joke', XBOX.peoples.opts[0].n, 'Two joke cards. One can end the war. Needs the hidden peoples.', ['joke'], 2),
    box('smithy', XBOX.smithy.n, XBOX.smithy.line.replace(/\.?$/, '.'), ['smithy', 'towns'], 12),
    box('gov', XBOX.gov.n, XBOX.gov.line + '.', ['gov'], 34, { off: ['contest'], p: 'Missing: 9 of 10 event cards of the Empire and 8 of 9 of the Court. Their words are not public, so the old cards stay. Also in the box: 13 figures, 5 governor tokens, 2 dice, the board of corruption and a stronghold tile.' }),
    box('glass', XBOX.glass.n, XBOX.glass.line + '.', ['glass'], 2),
    box('siege', XBOX.siege.n, XBOX.siege.line + '.', ['siege'], 7, { what: 'cards and tokens', p: 'Missing: 2 event cards, the event card and hero card of the small set and 2 friendship tokens. Their words are not public. Also in the box: ' + SGMAX + ' siege towers, ' + SGMAX + ' catapults, ' + SGDOOM + ' despair markers and 3 dice of the brave deed.' })];
  const total = b => sum(GR[b]().map(g => g.ids.length));
  // the switches: the same choice as "Players and boxes"; an option brings its box with it
  const parent = k => Object.keys(XBOX).find(b => (XBOX[b].opts || []).some(q => q.k === k));
  let allOn = false;   // "All expansions" leaves the joke as it is, like "All extras"
  const put = (k, v) => {
    if (v && allOn && k === 'joke') return;
    const o = SEATS.opt(), x = o.x;
    if (v) { x[k] = 1; const p = parent(k); if (p) x[p] = 1; } else { delete x[k]; ((XBOX[k] || {}).opts || []).forEach(q => delete x[q.k]); }
    ls('gw-table', { v: 2, mp: o.mp, seat: o.seat, x });
  };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#gxBoxes [data-bpall="on"]')) { allOn = true; setTimeout(() => { allOn = false; }, 0); } }, true);
  const title = () => $('#title').classList.contains('on');
  const api = GXBOX({ boxes: BOXES_(), card, open: '[data-bx-open]', get: k => !!SEATS.opt().x[k], put, save: () => {}, title, render: () => { if (title()) FG.title(); }, play: () => startWar(null) });
  return { open: api.open, missing: api.missing, total };
})();
