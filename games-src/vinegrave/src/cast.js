/* The people of the journey and the things they hold, drawn like the pawns and helpers of the table (pics.js). Words: journey-story.json.
   CAST.person(id, mood) one figure on a box of 120 x 190, feet at y 184 · CAST.arm(id) one arm, shoulder at 0 0, hand at 0 46 · CAST.thing(id) box 100 · CAST.figure(id) -> {src, ar} for the map */
const CAST = (() => {
  const { C, c, E, e, R, r, P, p, L, T, star } = PIC.el, K = '#4b3626', cream = '#fff6e0', gold = '#f2bb3b', red = '#dc5844', wood = '#bd8650', dwood = '#855732', steel = '#dbe2e6', blue = '#4a9ad6', stone = '#c9c3b2';
  // skin, coat, dark side of the coat, sleeve, head (what is behind the face, what is in front), extra on the coat
  const WHO = {
    you: { skin: '#f3dfae', coat: '#2bb3a6', dark: '#1c7f76', front: P('M30 44Q32 14 60 14T90 44Q60 54 30 44Z', '#2bb3a6') + E(60, 42, 44, 9, '#1c7f76') + P('M34 40Q36 12 60 12T86 40Q60 48 34 40Z', '#2bb3a6'), extra: P('M34 98Q60 112 86 98L84 108Q60 122 36 108Z', gold, 2.4) },
    pell: { skin: '#e9b98c', coat: '#5b8f4e', dark: '#37643a', front: P('M30 62Q32 104 60 106Q88 104 90 62Q82 78 60 76Q38 78 30 62Z', '#f4f0e6') + E(60, 40, 46, 9, '#a3653a') + P('M36 38Q38 10 60 14Q82 10 84 38Q60 46 36 38Z', '#a3653a') + L('M37 34Q60 42 83 34', '#5e3820', 4), mouth: 82, extra: L('M44 104L60 130L76 104', dwood, 3) + C(60, 134, 9, gold, 2.6) + P('M60 128L63 135H57Z', red, 1.4) },
    tamsin: { skin: '#f0c79a', coat: '#f0a63a', dark: '#b1741a', back: P('M28 50Q18 90 30 108L42 100Q34 78 40 58ZM92 50Q102 90 90 108L78 100Q86 78 80 58Z', '#c4512c'), front: P('M29 52Q28 18 60 18Q92 18 91 52Q76 34 60 36Q44 34 29 52Z', '#c4512c') + P('M34 24Q60 6 86 24L82 32Q60 20 38 32Z', '#35ab9f'), extra: R(44, 118, 32, 26, '#a3653a', 4) + L('M50 126H70', cream, 3) },
    okoro: { skin: '#9a6238', coat: '#8a63b5', dark: '#5d3f86', front: [[32, 40], [40, 26], [54, 18], [68, 18], [80, 26], [88, 40]].map(q => C(q[0], q[1], 11, '#d8d2c8', 2.6)).join('') + L('M50 60H70', K, 3), glasses: 1, extra: P('M48 98H72L60 122Z', cream, 2.4) + P('M60 104L50 98V112ZM60 104L70 98V112Z', red, 2.2) },
    mira: { skin: '#d9a06f', coat: '#e0668a', dark: '#a03c5e', back: P('M28 48Q22 86 36 92H84Q98 86 92 48Z', '#2e2320'), front: P('M29 56Q26 18 60 18Q94 18 91 56Q84 40 60 40Q38 40 29 56Z', '#2e2320') + P('M32 26Q46 2 82 12Q94 18 88 28Q60 20 32 26Z', '#4a6fb5') + C(66, 9, 4, gold, 2), extra: P('M36 100Q60 112 84 100V112Q60 124 36 112Z', '#f6e3b4', 2.4) },
    quell: { skin: '#e9b98c', coat: '#2d5f9a', dark: '#1d3f6b', back: P('M30 48Q14 72 24 100Q34 104 40 94Q32 72 38 52ZM90 48Q106 72 96 100Q86 104 80 94Q88 72 82 52Z', '#b8482e'), front: P('M30 50Q34 34 60 36Q86 34 90 50L88 38H32Z', '#b8482e') + P('M16 40Q24 8 60 8T104 40Q82 30 60 32T16 40Z', '#24344f') + L('M20 38Q40 28 60 30T100 38', gold, 3.6) + C(60, 20, 6, gold, 2.4), extra: [112, 128, 144].map(y => C(50, y, 4, gold, 2) + C(70, y, 4, gold, 2)).join('') + L('M36 100Q60 110 84 100', gold, 4) },
    sal: { skin: '#f0d0aa', coat: '#8a9a3c', dark: '#5b6824', slim: .84, front: P('M34 40Q36 16 60 12Q84 16 86 40Q60 48 34 40Z', '#5b6824') + P('M24 42Q60 26 96 42Q60 54 24 42Z', '#5b6824') + P('M82 32Q98 14 92 -4Q78 8 76 28Z', red, 2.4), extra: L('M40 104L80 152', dwood, 6) },
    lowe: { skin: '#f0d0aa', coat: '#6f8a4a', dark: '#48602c', slim: .84, front: P('M34 40Q36 16 60 12Q84 16 86 40Q60 48 34 40Z', '#48602c') + P('M24 42Q60 26 96 42Q60 54 24 42Z', '#48602c') + P('M38 32Q22 14 28 -4Q42 8 44 28Z', blue, 2.4), extra: L('M80 104L40 152', dwood, 6) },
    vane: { skin: '#f5d3ae', coat: '#a93a4a', dark: '#6e1f2e', front: R(36, -8, 48, 44, '#2f2a35', 4) + R(36, 22, 48, 9, '#a93a4a', 0, 2.4) + E(60, 37, 42, 8, '#2f2a35') + P('M60 73Q46 66 36 76Q48 82 60 76Q72 82 84 76Q74 66 60 73Z', '#2e2320', 2) + C(74, 59, 9, 'none', 2.6) + L('M83 62Q90 80 84 96', K, 1.8), mouth: 84, extra: P('M46 96H74L60 130Z', cream, 2.4) + star(60, 108, 7, 3, 5, gold, 1.8) },
    clerk: { skin: '#f0c79a', coat: '#8b93a0', dark: '#5b6370', slim: .92, front: P('M30 50Q30 20 60 20Q90 20 90 50Q76 38 60 38Q44 38 30 50Z', '#6b4a2f') + P('M26 46Q60 26 94 46L98 54Q60 40 22 54Z', '#58bd90', 2.6), glasses: 1, extra: P('M55 98H65L68 130L60 138L52 130Z', '#2f8a63', 2.4) },
    juno: { skin: '#c98a5c', coat: '#dc5844', dark: '#a93a2c', back: C(60, 12, 14, '#d8d2c8'), front: P('M29 56Q28 20 60 20Q92 20 91 56Q80 36 60 38Q40 36 29 56Z', '#d8d2c8'), extra: P('M40 104H80L88 164Q60 172 32 164Z', cream, 2.6) + L('M44 134H76', '#e3d3b6', 3) },
    eater: { skin: '#e2b184', coat: '#c9a36a', dark: '#8f6f3c', wide: 1.12, front: P('M28 60Q26 116 60 118Q94 116 92 60Q84 80 60 78Q36 80 28 60Z', '#b8763a') + P('M29 48Q30 18 60 18Q90 18 91 48Q74 34 60 38Q46 34 29 48Z', '#b8763a') + L('M44 16L38 6M60 15V4M76 16L82 6', '#b8763a', 5), mouth: 84, extra: P('M42 116Q60 126 78 116L74 148L60 156L46 148Z', cream, 2.4) + C(56, 132, 3, '#ea8f3f', 0) },
    warden: { beast: 'old-warden' }, cat: { beast: 'temple-cat' }
  };
  function face(w, mood) {
    const m = mood || '', y = 59, dy = m === 'sad' ? 1 : 0, my = w.mouth || 74, eye = x => m === 'sly' && x > 60 ? L(`M${x - 5} ${y}H${x + 5}`, K, 3.4) : m === 'oh' ? C(x, y, 5.4, '#fff', 2.2) + c(x, y, 2.6, K) : c(x, y + dy, 3.7, K);
    const brow = m === 'cross' ? L('M42 47L54 52M78 47L66 52', K, 3) : m === 'sad' ? L('M42 53L53 47M78 53L67 47', K, 2.8) : m === 'oh' ? L('M43 47Q49 42 54 46M66 46Q71 42 77 47', K, 2.6) : m === 'sly' ? L('M43 51H54M66 48Q72 43 78 47', K, 2.8) : '';
    const mouth = m === 'oh' ? E(60, my, 4.4, 5.6, '#8e3a34', 2.2) : m === 'sad' ? L(`M52 ${my + 3}Q60 ${my - 4} 68 ${my + 3}`, K, 3) : m === 'cross' ? L(`M52 ${my + 1}Q60 ${my - 2} 68 ${my + 1}`, K, 3) : m === 'flat' ? L(`M53 ${my}H67`, K, 3) : m === 'sly' ? L(`M52 ${my}Q62 ${my + 6} 69 ${my - 3}`, K, 3) : L(`M51 ${my - 1}Q60 ${my + 8} 69 ${my - 1}`, K, 3);
    return (w.glasses ? C(48, 59, 10, 'none', 2.6) + C(72, 59, 10, 'none', 2.6) + L('M58 59H62', K, 2.6) : '') + eye(48) + eye(72) + brow + mouth + p('M38 68a5 3.4 0 1 0 10 0a5 3.4 0 1 0 -10 0M72 68a5 3.4 0 1 0 10 0a5 3.4 0 1 0 -10 0', '#e8735a', .28);
  }
  const inner = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  function person(id, mood) {
    const w = WHO[id] || WHO.you; if (w.beast) return beast(w.beast, id, mood);
    const k = (w.slim || 1) * (w.wide || 1), body = P('M42 164H56V182H36Q36 172 42 170ZM78 164H64V182H84Q84 172 78 170Z', dwood) + P('M60 88Q88 90 92 118L102 168Q60 184 18 168L28 118Q32 90 60 88Z', w.dark) + P('M60 88Q84 90 88 116L96 164Q58 178 18 168L28 118Q32 90 60 88Z', w.coat, 2.4) + p('M38 104Q32 118 28 160L36 163Q38 122 46 100Z', '#fff', .2) + (w.extra || '');
    return (k === 1 ? body : T(`translate(${60 - 60 * k} 0) scale(${k} 1)`, body)) + (w.back || '') + E(60, 58, 31, 32, w.skin) + face(w, mood) + w.front + (w.mouth ? L(`M53 ${w.mouth}Q60 ${w.mouth + (mood === 'sad' ? -5 : 5)} 67 ${w.mouth}`, K, 2.8) : '');
  }
  function beast(b, id, mood) {
    const head = inner(PIC.guard(b));
    if (id === 'warden') return P('M22 182L28 84H92L98 182Z', '#8fa08c') + L('M30 116H90M27 148H93M60 84V116M46 116V148M76 116V148M60 148V182', '#6f8070', 3) + T('translate(6 -6) scale(1.08)', head) + (mood === 'oh' ? C(42, 51, 8, '#7be3d3', 2) + C(78, 51, 8, '#7be3d3', 2) : '');
    return L('M92 168Q118 160 108 132', K, 13) + L('M92 168Q118 160 108 132', '#e9b466', 8) + P('M34 182Q22 120 44 104H78Q98 120 88 182Z', '#e9b466') + P('M42 182V166M60 182V168M78 182V166', 'none', 2.6) + T('translate(6 18) scale(1.08)', head) + P('M40 112Q60 122 82 112L74 146L60 152L47 146Z', cream, 2.4) + c(60, 130, 3.4, '#ea8f3f');
  }
  function arm(id) { const w = WHO[id] || WHO.you; return w.beast === 'temple-cat' ? '' : C(0, 44, 8, w.beast ? '#8fa08c' : w.skin, 2.6) + P('M-8 0Q0 -8 8 0L9 38Q0 42 -9 38Z', w.beast ? '#7c8d7a' : w.coat, 2.6); }
  // the supper set that is found along the road, and the other things people hold
  const TH = {
    cup: P('M22 34H70V62Q70 84 46 84T22 62Z', '#fff6e0') + L('M70 42Q90 42 88 56T68 68', K, 11) + L('M70 42Q90 42 88 56T68 68', cream, 5) + L('M24 50H68', blue, 5) + L('M36 26Q30 18 38 10M54 26Q48 18 56 10', '#b9a98c', 3),
    bowl: P('M10 42H90Q88 82 62 86H38Q12 82 10 42Z', '#f2a65a') + E(50, 42, 40, 10, '#fbd9a5') + L('M18 58Q50 72 82 58', cream, 5),
    spoon: L('M44 48L78 88', K, 12) + L('M44 48L78 88', steel, 7) + T('rotate(-40 34 32)', E(34, 32, 16, 24, steel) + e(30, 28, 6, 12, '#fff', .7)),
    fork: L('M50 46V92', K, 12) + L('M50 46V92', steel, 7) + P('M28 8H36V34H45V8H55V34H64V8H72V40Q70 56 50 56T28 40Z', steel),
    napkin: C(50, 52, 34, gold) + C(50, 52, 19, cream) + L('M24 38Q32 24 46 22', '#fff', 4) + star(50, 18, 9, 4, 5, red, 2),
    salt: P('M28 34H72L80 88H20Z', '#fff6e0') + P('M28 34Q30 10 50 10T72 34Z', steel) + c(42, 22, 2.6, K) + c(50, 18, 2.6, K) + c(58, 22, 2.6, K) + L('M56 52Q44 46 42 56T54 64T46 74Q42 74 40 70', blue, 5),
    pepper: P('M28 34H72L80 88H20Z', '#8d6a4a') + P('M28 34Q30 10 50 10T72 34Z', steel) + c(42, 22, 2.6, K) + c(50, 18, 2.6, K) + c(58, 22, 2.6, K) + L('M44 76V50H54Q60 50 60 57T54 64H44', cream, 5),
    ladle: L('M66 10Q78 4 78 16L58 62', K, 12) + L('M66 10Q78 4 78 16L58 62', steel, 7) + P('M12 58H68Q68 90 40 90T12 58Z', steel) + E(40, 58, 28, 7, '#b9c4ca', 2.4),
    plate: E(50, 52, 44, 36, '#fff6e0') + E(50, 50, 29, 22, '#f4e6cc', 2.4) + [[50, 21], [82, 40], [82, 64], [50, 82], [18, 64], [18, 40]].map(q => c(q[0], q[1], 4, red)).join(''),
    jug: P('M28 14H66L60 34Q80 52 72 88H22Q14 52 34 34Z', '#bfe0ea') + L('M70 44Q94 44 86 66T72 78', K, 11) + L('M70 44Q94 44 86 66T72 78', '#bfe0ea', 5) + e(47, 60, 12, 12, '#fff', .7),
    teapot: P('M22 46Q22 86 50 88T78 46Q50 34 22 46Z', '#58bd90') + P('M76 54L96 38L92 60L76 72Z', '#58bd90') + L('M24 52Q4 48 8 64T26 74', K, 10) + L('M24 52Q4 48 8 64T26 74', '#58bd90', 5) + P('M30 42Q50 26 70 42Q50 48 30 42Z', '#7fd4ad') + C(50, 28, 6, gold, 2.4),
    sieve: P('M10 40H78Q76 78 44 80T10 40Z', steel) + L('M78 40H98', K, 11) + L('M78 40H96', wood, 6) + [[26, 52], [40, 52], [54, 52], [66, 50], [34, 64], [48, 64], [60, 62]].map(q => c(q[0], q[1], 3, K)).join(''),
    butter: P('M6 70H94L86 84H14Z', '#fff6e0') + P('M20 70V48L32 38H82V58L72 70Z', '#ffe07a') + L('M20 48H72V70M72 48L82 38', K, 2.4),
    lid: P('M8 70Q12 32 50 30T92 70Z', '#dc5844') + P('M4 70H96V80H4Z', '#a93a2c') + C(50, 24, 9, gold) + L('M24 56Q30 42 44 40', '#fff', 4),
    pot: P('M12 42H88V74Q88 90 70 90H30Q12 90 12 74Z', '#dc5844') + E(50, 42, 38, 9, '#8d2f24') + e(50, 43, 31, 6, '#f2a65a') + L('M12 54H2V66H12M88 54H98V66H88', K, 5) + L('M38 28Q32 18 40 8M58 28Q52 18 60 8', '#b9a98c', 3) + L('M22 58V74', '#fff', 4),
    label: P('M8 34L26 20H92V72H26L8 58Z', cream) + C(22, 46, 5, '#fff', 2.4) + L('M36 36H80M36 47H80M36 58H64', K, 3.4),
    map: P('M8 22L36 12L64 22L92 12V78L64 88L36 78L8 88Z', '#f6e3b4') + L('M36 12V78M64 22V88', '#c9a05f', 2.6) + L('M18 70Q30 50 46 56T78 32', red, 4) + L('M72 24L84 38M84 24L72 38', red, 4),
    lamp: R(28, 78, 44, 12, dwood, 3) + P('M32 34H68L74 78H26Z', '#ffe89a') + P('M26 34L50 12L74 34Z', '#56606c') + L('M50 12V4', K, 4) + P('M50 40Q64 58 50 72Q36 58 50 40Z', '#ea8f3f', 2.4),
    paint: P('M16 36H76V82Q46 94 16 82Z', steel) + E(46, 36, 30, 9, '#559c48') + p('M24 40V58Q28 64 32 58V44Z', '#559c48') + L('M70 30L94 4', K, 9) + L('M70 30L94 4', wood, 5)
  };
  const thing = id => TH[id] || '', ids = Object.keys(WHO), box = (vb, x) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${x}</svg>`, memo = {};
  const stand = id => { const a = arm(id); return T('translate(28 108) rotate(14)', a) + person(id) + T('translate(92 108) rotate(-14)', a); };
  // for the map and the cards: one cut-out picture; the twins stand together
  function figure(id) {
    if (memo[id]) return memo[id]; const two = id === 'sallow', w = two ? 200 : 128;
    return memo[id] = { src: 'data:image/svg+xml,' + encodeURIComponent(box(`${two ? 0 : -4} -10 ${w} 200`, two ? stand('sal') + T('translate(80 0)', stand('lowe')) : stand(id))), ar: w / 200 };
  }
  return { person, arm, thing, figure, ids, things: Object.keys(TH), box };
})();
/* The backdrops of the stage: 200 x 100, the ground from y 78. A phone shows only the middle third, so what matters stands there */
CAST.backs = (() => {
  const { c, e, R, r, P, p, L, T } = PIC.el, k = PIC.pack, K = '#4b3626', ink = (x, y, z, s) => `<g transform="translate(${x} ${y}) scale(${z})" stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
  const pic = (svg, x, foot, w, q) => svg.replace('<svg class="pi ', `<svg overflow="visible" x="${x - w / 2}" y="${foot - w * (q || 1)}" width="${w}" height="${w * (q || 1)}" class="`);
  const sky = (a, b) => `<defs><linearGradient id="bk${a.slice(1)}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-20" y="-120" width="240" height="122" fill="${a}"/><rect x="-20" width="240" height="70" fill="url(#bk${a.slice(1)})"/>`;
  const ground = (y, f, side) => p(`M-20 ${y}Q40 ${y - 3} 100 ${y}T220 ${y - 1}V120H-20Z`, f) + (side ? L(`M-20 ${y}Q40 ${y - 3} 100 ${y}T220 ${y - 1}`, side, .8) : ''), lamp = (x, y) => [16, 10, 5].map((q, i) => c(x, y, q, '#ffe28a', [.22, .32, .6][i])).join('') + c(x, y, 2, '#fffbe0');
  const hill = (x, top, w, f) => p(`M${x - w} 82Q${x - w * .45} 78 ${x - w * .2} ${top + 6}Q${x} ${top - 6} ${x + w * .2} ${top + 6}Q${x + w * .45} 78 ${x + w} 82Z`, f), tree = (x, y, z, f) => ink(x, y, z, k.tree(0, 0, 1, f)), palm = (x, y, z) => ink(x, y, z, k.palm(0, 0, 1)), fern = (x, y, z, f) => ink(x, y, z, k.fern(0, 0, 1, f)), cloud = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${p('M-60 20Q-82 -4 -52 -16Q-46 -44 -12 -34Q12 -58 36 -30Q70 -32 64 0Q78 20 52 20Z', '#fff')}</g>`;
  const S = {
    beach: () => sky('#a9dcf0', '#eaf6ee') + cloud(70, 12, .14) + cloud(138, 20, .1) + r(-20, 58, 240, 30, '#6dbbdc') + hill(112, 42, 60, '#6cab58') + pic(PIC.temple(), 112, 43, 17, .805) + lamp(112, 34.5) + ground(76, '#f7e6b4', '#d3b273') + palm(26, 80, .62) + palm(172, 80, .7) + palm(70, 77, .3) + pic(PIC.obj('tent'), 148, 81, 27) + pic(PIC.obj('crate'), 52, 82, 9) + fern(92, 79, .2),
    night: () => sky('#4a5a9a', '#c8a2c0') + [[62, 8], [74, 26], [130, 14], [142, 28], [110, 6], [40, 22], [164, 20], [88, 14]].map(q => c(q[0], q[1], .8, '#fff6d0')).join('') + r(-20, 58, 240, 30, '#4f7fae') + hill(100, 44, 66, '#3f6d5c') + pic(PIC.temple(), 100, 45, 22, .805) + lamp(100, 34) + ground(76, '#dcc497', '#a98a5c') + palm(24, 80, .62) + palm(176, 80, .7) + pic(PIC.obj('tent'), 150, 81, 27) + pic(PIC.obj('kettle'), 60, 81, 9),
    jungle: () => sky('#c9ead2', '#eaf6dc') + [8, 34, 60, 84, 108, 132, 158, 186].map((x, i) => tree(x, 66 + i % 3 * 2, .62, '#86bd79')).join('') + ground(68, '#8cc26a') + [2, 44, 78, 122, 150, 194].map((x, i) => tree(x, 76, .5 + i % 2 * .16, ['#559c48', '#3f8145'][i % 2])).join('') + ground(76, '#9ccc72', '#6f9f4a') + pic(PIC.site('hollow-tree'), 104, 80, 34, .768) + palm(20, 82, .7) + palm(182, 82, .66) + fern(64, 81, .34, '#559c48') + fern(136, 81, .3, '#37743f'),
    shore: () => sky('#a9dcf0', '#fbeed6') + cloud(84, 14, .12) + r(-20, 56, 240, 30, '#6dbbdc') + hill(116, 36, 56, '#6cab58') + pic(PIC.temple(), 116, 37, 15, .805) + lamp(116, 29.5) + ground(74, '#efc58d', '#bd8a55') + pic(PIC.site('broken-arch'), 84, 79, 26, .768) + tree(24, 80, .7, '#e2a04a') + tree(176, 80, .74, '#cf7a4a') + tree(140, 77, .4, '#e2a04a') + ink(110, 80, .8, L('M0 0V-24', '#855732', 5) + P('M-16 -24H12L20 -17L12 -10H-16Z', '#bd8650') + L('M-9 -17H9', '#fff6e0', 2.6)),
    hill: () => sky('#a9dcf0', '#eaf6ee') + cloud(44, 14, .14) + cloud(152, 10, .12) + p('M-20 90Q50 40 100 34Q150 40 220 90Z', '#6cab58') + pic(PIC.temple(), 100, 72, 58, .805) + lamp(100, 43) + ground(76, '#b1d584', '#7fa85a') + tree(28, 80, .7, '#7cbb56') + tree(174, 80, .76, '#559c48') + fern(68, 80, .28, '#4f9150') + fern(132, 80, .3, '#4f9150'),
    kitchen: () => r(-20, -120, 240, 220, '#f1dcb4') + [0, 1, 2, 3, 4, 5, 6].map(y => L(`M-20 ${y * 11}H220`, '#dfc391', .7) + Array.from({ length: 13 }, (_, x) => L(`M${x * 18 - 10 + y % 2 * 9} ${y * 11}V${y * 11 + 11}`, '#dfc391', .7)).join('')).join('') + r(-20, 76, 240, 40, '#bd8650') + [80, 86, 93].map(y => L(`M-20 ${y}H220`, '#a06f3e', .8)).join('')
      + `<g stroke="${K}" stroke-width="1" stroke-linejoin="round">` + P('M84 40V14Q100 2 116 14V40Z', '#5b6aa8', 1) + c(108, 16, 1, '#fff6d0') + c(92, 22, .8, '#fff6d0') + R(81, 40, 38, 3, '#855732', 1, 1) + R(120, 44, 46, 32, '#c9c3b2', 2, 1) + P('M132 76V62Q143 54 154 62V76Z', '#4b3626', 1) + '</g>' + p('M137 76Q143 60 149 76Z', '#ea8f3f') + pic(CASTPIC('pot'), 143, 45, 18) + lamp(100, 33) + pic(CASTPIC('lamp'), 100, 41, 11)
      + `<g stroke="${K}" stroke-width="1" stroke-linejoin="round">` + R(28, 36, 40, 3, '#855732', 1, 1) + R(28, 54, 40, 3, '#855732', 1, 1) + '</g>' + ['cup', 'jug', 'bowl'].map((t, i) => pic(CASTPIC(t), 35 + i * 13, 36, 10)).join('') + ['salt', 'plate', 'teapot'].map((t, i) => pic(CASTPIC(t), 35 + i * 13, 54, 10)).join('')
  };
  function CASTPIC(t) { return CAST.box('0 0 100 96', CAST.thing(t)).replace('<svg ', '<svg class="pi " '); }
  return n => S[n] ? { box: [200, 100], svg: S[n]() } : null;
})();
