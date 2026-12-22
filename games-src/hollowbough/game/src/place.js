/* ===== The journey's place: one great tree and the wood around it, spring to winter. Laptop: the seasons lie side by side under the crown, left to right. Phone: I climb the trunk,
   bottom to top. Scenery only, no words. Nothing may cover the road, a stop, a boss or a sign: clear() leaves it out. Every stop won puts a house with a lit window into the tree. ===== */
window.HB_PLACE = (function () {
  const INK = '#3a2417', N = v => Math.round(v * 10) / 10, inf = 1e4;
  const p = (d, f, w, x) => `<path d="${d}" fill="${f || 'none'}" stroke="${INK}" stroke-width="${w || 2.4}" stroke-linejoin="round" stroke-linecap="round"${x || ''}/>`, q = (d, f, x) => `<path d="${d}" fill="${f}"${x || ''}/>`,
    l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"/>`, e = (x, y, a, b, f, w) => `<ellipse cx="${N(x)}" cy="${N(y)}" rx="${N(a)}" ry="${N(b)}" fill="${f}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`,
    g = (x, y, k, s, f) => `<g transform="translate(${N(x)} ${N(y)}) scale(${N((f ? -k : k) * 100) / 100} ${N(k * 100) / 100})">${s}</g>`, use = (id, x, y, k, f) => `<use href="#hbp-${id}" transform="translate(${N(x)} ${N(y)}) scale(${N((f ? -k : k) * 100) / 100} ${N(k * 100) / 100})"/>`;
  const rng = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  /* a cloud of leaves: n bumps round an oval */
  const puff = (x, y, a, b, n, t0) => { let s = ''; const at = i => { const t = (t0 || 0) + i / n * Math.PI * 2; return [x + Math.cos(t) * a, y + Math.sin(t) * b]; }; for (let i = 0; i <= n; i++) { const c = at(i); if (!i) { s = 'M' + N(c[0]) + ' ' + N(c[1]); continue; } const r = Math.hypot(c[0] - at(i - 1)[0], c[1] - at(i - 1)[1]) * .56; s += `A${N(r)} ${N(r)} 0 0 1 ${N(c[0])} ${N(c[1])}`; } return s + 'Z'; };
  const SEA = { sp: ['#f3b9c4', '#dc8fa3', '#fde3e6'], sg: ['#a9cc72', '#84ab52', '#cfe59a'], su: ['#6fa352', '#4e8040', '#9cc878'], sd: ['#5b9150', '#40733d', '#8bbb6c'], au: ['#e08a3a', '#b9622a', '#f7bd6a'], ar: ['#cf5f36', '#a34228', '#ef9864'], ay: ['#e9b445', '#c48a2c', '#fadb88'], wi: ['#eef4f6', '#c3d5de', '#ffffff'], wb: ['#dbe8ee', '#aec5d1', '#f8fcfd'] };
  const leaf = (x, y, a, b, c, n, t0) => { const C = SEA[c]; return p(puff(x, y, a, b, n, t0), C[0], 2.6) + q(`M${N(x + a * .55)} ${N(y - b * .5)}Q${N(x + a * 1.02)} ${N(y + b * .1)} ${N(x + a * .5)} ${N(y + b * .8)}Q${N(x)} ${N(y + b * 1.05)} ${N(x - a * .5)} ${N(y + b * .78)}Q${N(x + a * .6)} ${N(y + b * .6)} ${N(x + a * .55)} ${N(y - b * .5)}Z`, C[1], ' opacity=".55"') + l(`M${N(x - a * .62)} ${N(y - b * .28)}q${N(a * .16)} ${N(-b * .34)} ${N(a * .46)} ${N(-b * .36)}M${N(x - a * .1)} ${N(y + b * .1)}q${N(a * .14)} ${N(-b * .2)} ${N(a * .32)} ${N(-b * .1)}`, C[2], 3); };

  /* ---- things that stand on (0, 0) ---- */
  const sh = (a, b) => e(5, 1, a, b, 'rgba(58,36,23,.18)'), stem = p('M-6 1q3 -14 0 -26h12q-3 12 1 26z', '#8a5f3c');
  const tree = c => sh(27, 7) + stem + leaf(0, -44, 25, 23, c, 8, .3);
  const twin = c => sh(30, 7) + stem + leaf(-10, -38, 19, 17, c, 7, .1) + leaf(9, -52, 21, 20, c, 8, .5);
  const fir = (c, d, s) => sh(19, 6) + p('M-4 1v-14h8v14z', '#7a5233') + p('M-22 -10L-9 -31H-15L-5 -50H-9L0 -72L9 -50H5L15 -31H9L22 -10Q0 -3 -22 -10Z', c) + q('M0 -72L9 -50H5L15 -31H9L22 -10Q14 -7 6 -7Q8 -36 0 -72Z', d) + (s ? p('M0 -72L9 -50Q4 -54 0 -49Q-4 -54 -9 -50ZM-12 -36Q-4 -42 0 -34Q6 -42 12 -36L15 -31H9L-9 -31H-15ZM-17 -17Q-8 -24 -2 -15Q8 -24 17 -17L22 -10Q0 -3 -22 -10Z', '#f6fafb', 1.6) : '');
  const bare = sh(17, 5) + p('M-6 1Q-1 -22 -3 -36L-18 -56L-14 -58L-2 -46L0 -72L5 -72L5 -46L17 -60L21 -57L8 -36Q5 -18 9 1Z', '#8a7565') + l('M-17 -58l6 7M1 -73h4M20 -59l-6 6', '#fff', 4) + l('M-10 -50q-2 -8 -10 -10M13 -54q0 -8 8 -11', INK, 2.2);
  const bush = c => sh(18, 4) + leaf(0, -9, 17, 10, c, 7, .2);
  const flower = (a, b) => l('M-9 0q0 -8 -2 -13M0 1q0 -10 1 -18M9 0q0 -7 3 -11', '#5f8f45', 2.2) + [[-11, -15, a], [1, -20, b], [12, -13, a]].map(f => e(f[0], f[1], 4.6, 4.2, f[2], 1.5) + e(f[0], f[1], 1.5, 1.5, '#f6d45c')).join('');
  const grass = l('M-7 0q-1 -7 -5 -10M0 0v-12M7 0q1 -7 5 -10', '#6d9a48', 2.2);
  const shroom = sh(14, 4) + p('M-4 1v-14h9v14z', '#fbf0da', 2) + p('M-14 -11Q-11 -27 1 -27Q13 -27 15 -11Q0 -5 -14 -11Z', '#cf4a38') + e(-5, -17, 2.8, 2.2, '#fff4e2') + e(4, -21, 2.6, 2, '#fff4e2') + e(9, -14, 2, 1.6, '#fff4e2') + p('M12 1v-8h5v8zM8 -6q1 -9 7 -9q6 0 7 9q-7 3 -14 0z', '#e8a13c', 1.8);
  const stump = sh(21, 6) + p('M-19 2Q-13 -7 -14 -20H14Q13 -7 20 2Q9 -2 5 4Q0 -2 -6 4Q-10 -2 -19 2Z', '#96693f') + e(0, -20, 14, 5.6, '#ecc98f', 2.2) + e(0, -20, 8, 3, 'none', 1.2) + e(0, -20, 3, 1.2, '#b98a55');
  const pump = sh(18, 5) + p('M-16 -9Q-18 -21 -6 -20Q0 -24 6 -20Q18 -21 16 -9Q14 2 0 2Q-14 2 -16 -9Z', '#e58a2e') + l('M-6 -20Q-10 -8 -5 1M6 -20Q10 -8 5 1', '#b9601f', 2) + p('M-2 -21q0 -7 6 -8l2 3q-4 1 -3 5z', '#6b8a3c', 1.8);
  const sheaf = sh(16, 5) + p('M-9 1L-4 -18L-16 -40Q0 -50 16 -40L4 -18L10 1Q0 5 -9 1Z', '#ecc25a') + l('M-9 -40L-1 -18L-5 0M0 -44V0M9 -40L1 -18L5 0', '#b98a2c', 1.8) + l('M-6 -18H6', '#b5452e', 4.5);
  const snowman = sh(20, 5) + e(0, -12, 17, 14, '#fbfdfd', 2.4) + e(0, -35, 12, 11, '#fbfdfd', 2.4) + e(-4, -38, 1.7, 1.9, INK) + e(4, -38, 1.7, 1.9, INK) + p('M0 -35l12 3l-12 2z', '#e58a2e', 1.5) + l('M-10 -26Q0 -21 10 -26', '#b5452e', 5) + p('M-9 -44h18v-3h-4v-9h-11v9h-3z', '#5a4a42', 2) + l('M-16 -18l-12 -9M16 -18l12 -9', '#7a5233', 2.6);
  const fence = l('M-34 -8H34M-34 -17H34', INK, 6.4) + l('M-34 -8H34M-34 -17H34', '#c99a62', 3) + [-28, -9, 10, 29].map(x => p(`M${x - 4} 2V-22L${x} -27L${x + 4} -22V2Z`, '#d9ae75', 2)).join('');
  /* a home in a mound: round door, round window, chimney */
  const mound = (c, d, door) => sh(48, 9) + p('M20 -44V-66H32V-38z', '#b5694a') + p('M-46 2Q-46 -52 0 -54Q46 -52 46 2Z', c) + q('M14 -52Q44 -44 45 1H26Q34 -30 14 -52Z', d) + p('M-20 2V-14A16 16 0 0 1 12 -14V2Z', door) + e(7, -12, 2, 2, '#f1cf62', 1) + l('M-4 -29V1', INK, 1.4) + e(27, -20, 7.5, 7.5, '#ffe08a', 2.2) + l('M27 -27v14M20 -20h14', INK, 1.4);
  const smoke = l('M0 0q-8 -10 2 -18q10 -8 2 -20', 'rgba(255,255,255,.8)', 8);
  const stall = sh(42, 8) + p('M-32 2V-40h5V2zM27 2V-40h5V2z', '#a87443', 2) + p('M-34 -14H34V2H-34z', '#c99a62') + [-24, -14, -4, 6, 16, 26].map((x, i) => e(x - 1, -17, 5, 5, ['#cf4a38', '#e8a13c', '#7fae52'][i % 3], 1.6)).join('') + p('M-40 -36L-30 -58H30L40 -36Z', '#fbf0da') + [-40, -8, 24].map((x, i) => q(`M${x + 1} -37L${[-29, -6, 18][i]} -57h${12}L${x + 16} -37z`, '#cf4a38')).join('') + p('M-40 -36q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0z', '#fbf0da', 2);
  const hives = sh(16, 5) + p('M-12 0V-9h24v9z', '#a87443', 2) + p('M-13 -9Q-16 -20 -9 -28Q0 -38 9 -28Q16 -20 13 -9Z', '#ecc25a') + l('M-13 -16H13M-11 -24H11', '#b98a2c', 2) + e(0, -13, 3.4, 3.4, INK);
  const mill = sh(38, 8) + p('M-26 2L-18 -58H18L26 2Z', '#fbf0da') + q('M6 -57H18L26 1H12Z', '#e4d2a8') + p('M-23 -56Q0 -86 23 -56Z', '#b5694a') + p('M-8 2V-16a8 8 0 0 1 16 0V2Z', '#8a5f3c') + e(0, -36, 5, 6, '#ffe08a', 2) + [0, 90, 180, 270].map(a => `<g transform="translate(0 -60) rotate(${a + 28})">${l('M0 0V-44', INK, 4)}${p('M2 -12H13V-43H2z', '#f6e2b4', 1.8)}${l('M2 -22H13M2 -32H13', INK, 1.2)}</g>`).join('') + e(0, -60, 4, 4, '#8a5f3c', 1.8);
  /* the hut on the winter hill */
  const hut = sh(62, 11) + p('M22 -70V-100H38V-62z', '#8a7f78') + l('M22 -101h16', '#fff', 7) + p('M-46 2V-46H46V2Z', '#a87443') + l('M-46 -14H46M-46 -30H46', '#7a5233', 2) + p('M-16 2V-34h26V2z', '#6b4526') + p('M22 -32h16v16H22z', '#ffe08a') + l('M30 -32v16M22 -24h16', INK, 1.6) + p('M-60 -40Q-40 -78 0 -88Q40 -78 60 -40Q50 -34 42 -42Q32 -34 22 -42Q12 -34 0 -42Q-12 -34 -22 -42Q-32 -34 -42 -42Q-50 -34 -60 -40Z', '#fbfdfd') + q('M10 -84Q42 -74 58 -41Q50 -36 43 -44Q38 -66 10 -84Z', '#cfdfe7') + [[-62, 0], [-54, 0], [-58, -8]].map(a => e(a[0] - 8, a[1] - 4, 6, 6, '#c99a62', 2) + e(a[0] - 8, a[1] - 4, 2.4, 2.4, '#8a5f3c')).join('');
  const cloud = q('M-60 8Q-66 -12 -40 -12Q-34 -34 -8 -28Q10 -44 30 -24Q56 -24 56 -4Q68 10 48 10H-50Q-58 12 -60 8Z', '#ffffff', ' opacity=".85"');
  const SY = { blA: tree('sp'), blB: twin('sp'), grA: tree('sg'), okA: tree('su'), okB: twin('sd'), auA: tree('au'), auB: twin('ar'), auC: tree('ay'), wiA: twin('wi'), firA: fir('#5f8f5a', '#46713e'), firW: fir('#5b8580', '#43686a', 1), bare, bushG: bush('sg'), bushD: bush('su'), bushA: bush('au'), bushW: bush('wb'), flA: flower('#f08aa0', '#fff6e0'), flB: flower('#f3cf4c', '#e8705a'), grass, shroom, stump, pump, sheaf, snowman, fence, moundG: mound('#8fb75c', '#6f9845', '#4f7fa6'), moundS: mound('#6fa352', '#4e8040', '#c8553a'), moundA: mound('#c98f45', '#a56f30', '#5c7540'), smoke, stall, hives, mill, hut, cloud };
  const defs = '<defs>' + Object.keys(SY).map(k => `<g id="hbp-${k}">${SY[k]}</g>`).join('') + '</defs>';

  /* ---- the houses that come back into the tree, one per stop; feet of the floor on (0, 0) ---- */
  const ROOF = ['#c8553a', '#4f7fa6', '#d99a34', '#7a5a8c', '#5f8f55', '#b5694a'];
  function house(i) {
    const c = ROOF[i % 6], w = i % 3, d = shade(c);
    const wall = ['#fbf0da', '#f0d9ae', '#e8c792'][(i * 2) % 3];
    let s = p('M-27 0H27V6H-27z', '#a87443', 2) + l('M-20 6L-8 16M20 6L8 16', INK, 4.4) + l('M-20 6L-8 16M20 6L8 16', '#a87443', 2);
    if (w === 0) s += p('M9 -30V-46H17V-24z', '#b5694a', 2) + p('M-18 0V-24H18V0z', wall) + p('M-25 -21L0 -47L25 -21Z', c) + q('M0 -47L25 -21H12Z', d);
    else if (w === 1) s += p('M-16 0Q-20 -30 0 -32Q20 -30 16 0Z', wall) + p('M-23 -21Q-16 -48 0 -52Q16 -48 23 -21Q0 -29 -23 -21Z', c) + q('M0 -52Q16 -48 23 -21Q16 -24 10 -25Q12 -42 0 -52Z', d) + e(0, -53, 3, 3, '#f1cf62', 1.6);
    else s += p('M-14 0V-36H14V0z', wall) + p('M-20 -33L0 -62L20 -33Z', c) + q('M0 -62L20 -33H9Z', d) + l('M0 -62v-10', INK, 2.4) + p('M0 -72l12 4l-12 4z', '#f1cf62', 1.6);
    return s + p(`M-11 0V-11a5 5 0 0 1 10 0V0z`, '#7a5233', 1.8) + p('M4 -17h9v9h-9z', '#ffe27a', 1.8) + l('M8.500 -17v9M4 -12.500h9', INK, 1.1) + (w === 2 ? p('M-4 -30h8v8h-8z', '#ffe27a', 1.8) : '');
  }
  function shade(c) { const v = [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * .76)); return `rgb(${v})`; }
  /* what I chose after a boss: 8 things, two for each boss */
  const DECO = {
    swing: l('M-12 0V46M12 0V46', '#c9a86a', 3) + p('M-19 44H19V51H-19z', '#c8553a', 2.2),
    bell: l('M0 0V14', INK, 3) + p('M-17 42Q-13 38 -13 26Q-12 13 0 13Q12 13 13 26Q13 38 17 42Z', '#e3b94c') + q('M4 14Q12 16 12 27Q12 38 16 41H8Q10 26 4 14z', '#b98a2c') + e(0, 45, 5, 4, '#8a6a3a', 2),
    lamps: l('M-46 0Q0 34 46 0', INK, 2.4) + [[-32, 9, '#f0785a'], [-12, 16, '#ffe27a'], [10, 16, '#8fd0c4'], [31, 9, '#f3b9c4']].map(a => p(`M${a[0] - 8} ${a[1]}h16l-2 17h-12z`, a[2], 2) + l(`M${a[0] - 5} ${a[1] - 1}h10`, INK, 3)).join(''),
    flags: l('M-50 0Q0 30 50 0', INK, 2.4) + [-38, -20, -2, 16, 34].map((x, i) => p(`M${x - 8} ${N(15 - x * x * .0058)}h15l-8 18z`, ['#c8553a', '#f1cf62', '#4f7fa6', '#fbf0da', '#5f8f55'][i], 1.8)).join(''),
    mill: l('M0 46V8', INK, 7) + l('M0 46V8', '#a87443', 3.4) + [0, 72, 144, 216, 288].map((a, i) => `<g transform="translate(0 6) rotate(${a})">${p('M0 0Q-13 -9 -4 -24Q8 -19 0 0Z', ['#c8553a', '#f1cf62', '#4f7fa6', '#5f8f55', '#fbf0da'][i], 1.8)}</g>`).join('') + e(0, 6, 3.6, 3.6, '#fbf0da', 1.8),
    nest: p('M-24 26Q-20 44 0 44Q20 44 24 26Q0 34 -24 26Z', '#a87443') + l('M-19 32l14 7M-6 34l15 5M8 33l10 -2', '#6b4526', 1.8) + e(-8, 24, 6, 8, '#cfe6ec', 2) + e(6, 24, 6, 8, '#fbf0da', 2) + p('M-27 26Q0 36 27 26L24 32Q0 40 -24 32Z', '#c99a62', 2),
    star: l('M0 0V10', INK, 2.4) + p('M0 8L7 24L24 25L11 36L16 53L0 43L-16 53L-11 36L-24 25L-7 24Z', '#ffd75a') + q('M0 8L7 24L24 25L11 36L16 53L0 43z', '#e8a93a', ' opacity=".6"'),
    drum: l('M-11 0L-15 20M11 0L15 20', INK, 2.4) + p('M-20 20V42Q0 52 20 42V20Z', '#c8553a') + e(0, 20, 20, 7, '#fbf0da', 2.4) + l('M-20 24L-10 45L0 27L10 45L20 24', '#f1cf62', 2.4) };
  const PICK = [['swing', 'bell'], ['lamps', 'flags'], ['mill', 'nest'], ['star', 'drum']];

  /* ---- what must stay free ---- */
  function field(o) {
    const a = [o.start].concat(o.stops), pts = []; for (let i = 0; i < a.length - 1; i++) { const A = a[i - 1] || a[i], b = a[i], c = a[i + 1], d = a[i + 2] || c, m = [0, 1].map(k => b[k] + (c[k] - A[k]) / 6), n = [0, 1].map(k => c[k] - (d[k] - b[k]) / 6); for (let t = 0; t < 1; t += .05) { const u = 1 - t; pts.push([0, 1].map(k => u * u * u * b[k] + 3 * u * u * t * m[k] + 3 * u * t * t * n[k] + t * t * t * c[k])); } }
    const z = o.stops.map(s => [s[0] - o.free * 1.15, s[1] - o.free * 1.35, s[0] + o.free * 1.15, s[1] + o.free * 1.25]).concat(Object.values(o.boss).map(b => [b[0] - b[2] * .42, b[1] - b[2] * 1.02, b[0] + b[2] * .42, b[1] + 8]), o.signs.map(s => [s[0] - (o.wide ? 135 : 92), s[1] - 46, s[0] + (o.wide ? 135 : 92), s[1] + 8]), o.keep);
    return (x0, y0, x1, y1) => !pts.some(t => t[0] > x0 - o.pave && t[0] < x1 + o.pave && t[1] > y0 - o.pave && t[1] < y1 + o.pave) && !z.some(k => x0 < k[2] && x1 > k[0] && y0 < k[3] && y1 > k[1]);
  }
  const HB = { blA: [25, 70], blB: [30, 74], grA: [25, 70], okA: [25, 70], okB: [30, 74], auA: [25, 70], auB: [30, 74], auC: [25, 70], wiA: [30, 74], firA: [21, 74], firW: [21, 74], bare: [21, 76], bushG: [17, 22], bushD: [17, 22], bushA: [17, 22], bushW: [17, 22], flA: [15, 26], flB: [15, 26], grass: [11, 13], shroom: [20, 29], stump: [20, 28], pump: [18, 30], sheaf: [16, 48], snowman: [28, 58], fence: [36, 28], moundG: [48, 68], moundS: [48, 68], moundA: [48, 68], stall: [42, 60], hives: [16, 40], mill: [42, 108], hut: [66, 104] };
  const SEASON = [[['blA', 'blB', 'grA', 'blA', 'firA'], ['flA', 'flB', 'bushG', 'grass']], [['okA', 'okB', 'firA', 'okA'], ['bushD', 'flB', 'shroom', 'stump']], [['auA', 'auB', 'auC', 'auA'], ['pump', 'bushA', 'shroom', 'stump']], [['firW', 'wiA', 'bare', 'firW'], ['bushW', 'firW', 'bushW']]];
  /* a wood: rows from far to near; what does not fit gives way to something smaller, then to nothing. thin: share of places left empty */
  function wood(o, out, b, sx, sy, seed, s, k0, thin) {
    const r = rng(seed), [kinds, small] = SEASON[s]; let n = 0; for (let y = b[1]; y <= b[3]; y += sy, n++) for (let x = b[0] + (n % 2) * sx * .5; x < b[2]; x += sx) {
      const X = x + (r() - .5) * sx * .5, Y = y + (r() - .5) * sy * .4, a = r(), f = r() > .5, k = k0 * (.85 + r() * .35), z = r(), no = r() < (thin || 0); if (o.skip && o.skip(X, Y)) continue;
      for (const [id, kk] of [[no ? null : kinds[Math.floor(a * kinds.length)], k], [z > .75 && no ? null : small[Math.floor(z * small.length)], k * .9]]) { if (!id) continue; const h = HB[id], w = h[0] * kk; if (o.clear(X - w, Y - h[1] * kk, X + w, Y + 6) && !(o.stay || []).some(k => X - w < k[2] && X + w > k[0] && Y - h[1] * kk < k[3] && Y > k[1])) { out.push([Y, use(id, X, Y, kk, f)]); break; } }
    }
  }
  const put = (o, out, id, x, y, k, f) => { const h = HB[id]; if (o.clear(x - h[0] * k, y - h[1] * k, x + h[0] * k, y + 6)) out.push([y, use(id, x, y, k, f)]); };
  const paint = a => a.sort((s, t) => s[0] - t[0]).map(s => s[1]).join('');
  /* the houses won and the things chosen: `won` is a list of true / false per stop, `deco` one name per boss or null */
  const state = () => { try { const P = GXC.progress(), d = JSON.parse(localStorage.getItem('hb_tree') || '{}'); return [window.CAMPAIGN.chapters.map(c => !!(P.ch[c.id] && P.ch[c.id].beaten)), ['c4', 'c7', 'n3', 'n6'].map(k => d[k] || null)]; } catch (x) { return [[], []]; } };
  function city(o, st) { const [won, deco] = st || state(); return o.nests.map((h, i) => won[i] ? g(h[0], h[1], h[2] || o.hk, house(i), i % 2) : '').join('') + o.hang.map((h, i) => deco[i] ? g(h[0], h[1], o.hk * 1.1, DECO[deco[i]]) : '').join(''); }
  function build(o) { o.clear = field(o); let memo = null; o.under = () => (memo || (memo = o.draw(o))) + city(o); o.over = () => ''; return o; }

  /* ---- laptop: seasons side by side, the crown over all of them ---- */
  const wide = build({
    wide: 1, w: 2048, h: 1000, u: 1.15, free: 48, pave: 32, bleed: '#9cc4c4', start: [30, 930], hk: 1.12,
    stops: [[150, 850], [100, 660], [255, 560], [385, 690], [510, 840], [675, 850], [740, 690], [890, 800], [1150, 810], [1300, 700], [1235, 560], [1420, 560], [1550, 690], [1650, 840], [1840, 805], [1900, 640]],
    boss: { 3: [462, 640, 128], 7: [1018, 765, 150], 11: [1520, 560, 136], 15: [2000, 600, 140] }, signs: [[320, 960], [780, 965], [1290, 950], [1810, 960]],
    keep: [[885, 280, 1165, 735], [0, 880, 80, 1000]], quiet: [[1660, 500, 1822, 646], [990, 640, 1042, 706]], stay: [[1660, 520, 1822, 646], [1712, 690, 1778, 756], [278, 780, 382, 856], [-30, 510, 66, 580], [508, 490, 612, 616], [596, 662, 684, 736], [766, 572, 864, 646], [905, 854, 1014, 936], [1336, 724, 1444, 806]],
    nests: [[566, 300], [470, 200], [690, 214], [600, 118], [820, 286], [905, 168], [780, 84], [1010, 66], [1046, 250], [1200, 172], [1150, 330], [1300, 78], [1370, 262], [1500, 170], [1602, 292], [1010, 470, 1.25]],
    hang: [[730, 322], [935, 330], [1255, 340], [1475, 304]],
    draw: o => {
      const out = [], a = -900, z = 2948, r = rng(41);
      let s = defs + `<linearGradient id="hbp-sky" x1="0" x2="1"><stop offset="0" stop-color="#d3ebe6"/><stop offset=".45" stop-color="#bfe3ee"/><stop offset=".68" stop-color="#f7e3b4"/><stop offset="1" stop-color="#c3d3e4"/></linearGradient>` + q(`M${a} -900H${z}V600H${a}z`, '#c9e2ea') + q('M0 -900H2048V600H0z', 'url(#hbp-sky)') + q(`M${a} -900H1V600H${a}z`, '#d3ebe6') + q(`M2047 -900H${z}V600H2047z`, '#c3d3e4');
      for (const c of [[150, 120, 1.2], [330, 40, .8], [1830, 90, 1.2], [1960, 210, .8], [-160, 200, 1.1], [2230, 120, 1.2]]) s += use('cloud', c[0], c[1], c[2]);
      /* far hills, then the ground of the four seasons */
      s += q(`M${a} 430Q-300 330 60 400T760 392V700H${a}z`, '#b9d796') + q('M400 700Q430 430 620 392Q860 350 1080 410V700z', '#93bd74') + q('M980 410Q1240 330 1560 402L1620 700H980z', '#e8c179') + q(`M1390 700Q1430 440 1580 388Q1800 320 2060 372T${z} 360V700z`, '#e3edf2');
      s += p(`M${a} 470Q-200 420 160 452T640 462L560 1900H${a}z`, '#cfe39c', 2.6) + q('M600 461Q820 440 1090 466L1070 1900H520Q640 1300 560 1000Q520 800 610 660Q640 560 600 461z', '#a5cd7b') + q('M1040 463Q1280 436 1560 460Q1600 640 1530 760Q1490 900 1560 1100L1560 1900H1040Q980 1300 1040 1000Q1090 800 1030 640z', '#efcd84') + q(`M1500 459Q1800 420 2100 448T${z} 440V1900H1530Q1590 1300 1500 1040Q1440 880 1530 740Q1580 600 1500 459z`, '#f1f6f8') + l(`M602 467Q820 444 1090 466T1560 459Q1800 420 2100 448T${z} 440`, INK, 2.6);
      /* lights and hollows on the ground */
      for (const c of [[300, 780, 130, 34, '#deedb4'], [-140, 700, 180, 40, '#deedb4'], [620, 760, 90, 26, '#bcdd93'], [840, 900, 130, 30, '#bcdd93'], [1250, 830, 120, 30, '#f7dfa6'], [1390, 640, 100, 26, '#f7dfa6'], [1720, 720, 140, 34, '#dbe7ee'], [1900, 900, 150, 32, '#dbe7ee'], [2240, 760, 200, 40, '#dbe7ee']]) s += e(...c);
      /* the brook of the spring meadow */
      s += p('M-60 505Q60 500 150 480L196 466Q170 500 90 530Q0 560 -40 640Q-120 760 -300 800L-900 830V740L-340 690Q-190 640 -60 505Z', '#8fc7cf', 2.4) + l('M-40 545q24 -12 50 -14M-120 640q20 -22 46 -30M60 506q20 -8 40 -10', '#dff2f2', 3);
      /* the great tree: roots, trunk, boughs */
      const T = '#a3734a', D = '#7d5434', bough = d => l(d, INK, 1) && `<path d="${d}" fill="none" stroke="${INK}" stroke-width="47" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${T}" stroke-width="41" stroke-linecap="round"/>`;
      const back = [[420, 210, 150, 96, 'sp'], [640, 90, 170, 100, 'sg'], [860, 20, 180, 96, 'su'], [1080, -10, 180, 96, 'sd'], [1290, 30, 180, 96, 'au'], [1500, 110, 170, 100, 'ar'], [1650, 230, 140, 92, 'wb']];
      let t = back.map((c, i) => leaf(c[0], c[1], c[2], c[3], c[4], 13, i)).join('');
      t += bough('M985 420Q900 330 760 330Q640 340 540 300') + bough('M1060 420Q1150 330 1290 345Q1430 350 1560 300') + bough('M1000 400Q960 260 860 190') + bough('M1040 400Q1090 260 1220 180');
      t += e(1030, 726, 250, 26, 'rgba(58,36,23,.18)') + p('M930 330Q968 480 926 600Q900 668 812 706Q880 702 912 688Q902 712 880 736Q940 724 968 700Q990 724 984 748Q1022 730 1040 704Q1068 730 1110 742Q1098 716 1100 696Q1150 716 1224 712Q1146 672 1118 600Q1084 480 1120 330Z', T, 3) + q('M1062 330H1120Q1084 480 1118 600Q1146 672 1220 710Q1150 712 1102 690Q1050 600 1062 330Z', D, ' opacity=".55"') + l('M968 380q18 110 -8 220M1006 520q4 70 -8 150M1048 400q-14 120 6 210M940 640q-14 24 -40 38M1080 640q12 24 34 38', D, 3.4);
      /* the Regent's cellar door between the roots, a stair and lit windows in the trunk */
      t += p('M990 706V652a26 26 0 0 1 52 0V704Q1016 712 990 706Z', '#5c3b22') + l('M1016 628V706M990 668H1042', INK, 1.8) + e(1030, 676, 3, 3, '#e3b94c', 1.4) + [[968, 560], [1066, 548]].map(w => e(w[0], w[1], 12, 14, '#ffe08a', 2.4) + l(`M${w[0]} ${w[1] - 14}v28M${w[0] - 12} ${w[1]}h24`, INK, 1.8)).join('') + p('M975 474H1050V480H975z', '#a87443', 2);
      const front = [[372, 290, 96, 62, 'sp'], [520, 330, 92, 50, 'sp'], [455, 160, 116, 66, 'sp'], [600, 200, 104, 60, 'sg'], [700, 300, 88, 50, 'sg'], [735, 150, 110, 64, 'sg'], [650, 40, 110, 62, 'sp'], [860, 262, 100, 56, 'su'], [850, 100, 116, 66, 'su'], [960, 160, 100, 58, 'sd'], [1010, 20, 120, 64, 'su'], [1040, 270, 104, 54, 'sd'], [1130, 140, 104, 60, 'sd'], [1200, 262, 100, 56, 'ay'], [1190, 40, 116, 66, 'ay'], [1300, 170, 110, 62, 'au'], [1390, 80, 104, 60, 'ar'], [1370, 300, 98, 54, 'au'], [1470, 210, 108, 62, 'ar'], [1530, 320, 90, 48, 'wi'], [1600, 160, 100, 60, 'wi'], [1650, 290, 100, 58, 'wi'], [1700, 214, 76, 48, 'wb']];
      t += front.sort((x, y) => x[1] - y[1]).map((c, i) => leaf(c[0], c[1], c[2], c[3], c[4], 11, i * .7)).join('');
      /* blossom, apples and icicles */
      for (let i = 0; i < 46; i++) { const c = front[i % front.length], x = c[0] + (r() - .5) * c[2] * 1.3, y = c[1] + (r() - .5) * c[3] * 1.2; if (c[4] === 'sg') t += e(x, y, 5, 5, '#fbdbe2', 1.4); else if (c[4] === 'su' || c[4] === 'sd') t += e(x, y, 5, 5.4, '#e0553c', 1.5); }
      t += [1560, 1590, 1622, 1660, 1696].map((x, i) => p(`M${x - 5} ${346 - i * 2}h10l-5 ${18 + i % 2 * 9}z`, '#e4f1f6', 1.6)).join('');
      /* petals, leaves and flakes on the way down */
      for (let i = 0; i < 26; i++) { const x = 330 + r() * 260, y = 380 + r() * 400; s += e(x, y, 4, 2.6, '#f3b9c4'); } for (let i = 0; i < 26; i++) { const x = 1160 + r() * 330, y = 400 + r() * 420; s += e(x, y, 4.600, 2.8, i % 2 ? '#d9743a' : '#e9b445'); }
      put(o, out, 'moundG', 330, 850, 1.05); put(o, out, 'moundG', 20, 575, .9, 1); put(o, out, 'mill', 560, 610, 1.12); put(o, out, 'stall', 640, 730, 1.05); put(o, out, 'moundS', 815, 640, 1); put(o, out, 'hives', 590, 940, 1.1); put(o, out, 'moundS', 960, 930, 1.1, 1);
      put(o, out, 'sheaf', 1130, 930, 1.2); put(o, out, 'moundA', 1390, 800, 1.1); put(o, out, 'sheaf', 1350, 470, 1); put(o, out, 'stump', 1450, 690, 1.2); put(o, out, 'stump', 1480, 880, 1.2, 1); put(o, out, 'fence', 1180, 640, 1); put(o, out, 'pump', 1460, 760, 1.1);
      put(o, out, 'hut', 1740, 640, 1.18); put(o, out, 'snowman', 1745, 750, 1.05); put(o, out, 'fence', 200, 730, 1.05); put(o, out, 'fence', 268, 730, 1.05);
      const mid = x => x < 560 ? 0 : x < 1065 ? 1 : x < 1530 ? 2 : 3; [[0, a, 545], [1, 570, 1050], [2, 1075, 1520], [3, 1545, z]].forEach(([k, x0, x1]) => { o.skip = (x, y) => (k === 0 && x < 210 && y < 560 + (x < 0 ? 280 : 0) && x > -900 && y > 480 && x < 120) || Math.abs(x - 1028) < 215 && y < 745; wood(o, out, [x0, 500, x1, 1400], 62, 54, 11 + k * 7, k, 1.02, k === 0 ? .55 : k === 1 ? .4 : k === 2 ? .4 : .35); });
      o.skip = null; s += t; return s + paint(out) + g(1782, 520, 1.1, use('smoke', 0, 0, 1));
    } });

  /* ---- phone: up the trunk, spring at its foot, winter at its top ---- */
  const tall = build({
    wide: 0, w: 402, h: 2400, u: 1, free: 41, pave: 22, bleed: '#b9d796', start: [40, 2376], hk: .86,
    stops: [[112, 2280], [282, 2180], [300, 2040], [118, 1935], [96, 1790], [262, 1680], [306, 1540], [140, 1420], [92, 1275], [252, 1160], [310, 1020], [150, 900], [92, 755], [242, 640], [312, 500], [190, 350]],
    boss: { 3: [226, 1962, 112], 7: [262, 1432, 120], 11: [276, 905, 112], 15: [318, 372, 118] }, signs: [[290, 2352], [296, 1818], [296, 1258], [296, 768]],
    keep: [[120, 60, 330, 250]], stay: [[14, 2148, 84, 2200], [322, 2118, 382, 2166]],
    nests: [[182, 2170], [206, 2096], [44, 2050], [342, 1920], [196, 1890], [52, 1690], [186, 1590], [346, 1420], [204, 1346], [52, 1160], [190, 1070], [346, 905], [196, 838], [50, 640], [186, 540], [210, 196, 1.15]],
    hang: [[340, 1720], [60, 1490], [340, 1110], [64, 440]],
    draw: o => {
      const a = -500, z = 902, out = [], r = rng(43), M = [2010, 1500, 1000, 480];
      let s = defs + `<linearGradient id="hbp-skt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9fb6d3"/><stop offset=".26" stop-color="#d9e4ec"/><stop offset=".36" stop-color="#f3dca8"/><stop offset=".5" stop-color="#f7e6bb"/><stop offset=".6" stop-color="#bfe3ee"/><stop offset=".78" stop-color="#cdeaf0"/><stop offset="1" stop-color="#d9efdf"/></linearGradient>` + q(`M${a} -900H${z}V20H${a}z`, '#9fb6d3') + q(`M${a} 0H${z}V2160H${a}z`, 'url(#hbp-skt)');
      for (const c of [[60, 1720, .7], [350, 1610, .6], [40, 1360, .65], [370, 1080, .6], [30, 960, .6], [40, 560, .6], [372, 700, .6]]) s += use('cloud', c[0], c[1], c[2]);
      for (let i = 0; i < 40; i++) s += e(r() * 402, r() * 640, 2.6 + r() * 2, 2.6 + r() * 2, '#ffffff');
      s += q(`M${a} 2090Q0 2020 160 2070T${z} 2040V3300H${a}z`, '#b9d796') + p(`M${a} 2150Q60 2090 220 2126T${z} 2110V3300H${a}z`, '#cfe39c', 2.6) + e(290, 2290, 130, 30, '#deedb4') + e(70, 2210, 90, 22, '#deedb4');
      /* the trunk, all the way up, and its boughs */
      const T = '#a3734a', D = '#7d5434', bough = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="29" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${T}" stroke-width="24" stroke-linecap="round"/>`, B = [[1880, 0], [1735, 1], [1600, 0], [1480, 1], [1340, 0], [1215, 1], [1085, 0], [960, 1], [820, 0], [700, 1], [560, 0], [430, 1]];
      let t = B.map(b => bough(b[1] ? `M200 ${b[0] + 60}Q300 ${b[0] + 40} 440 ${b[0] - 26}` : `M200 ${b[0] + 60}Q100 ${b[0] + 40} -40 ${b[0] - 26}`)).join('');
      t += e(206, 2206, 190, 22, 'rgba(58,36,23,.18)') + p('M150 240Q128 1300 118 2020Q112 2120 30 2186Q90 2184 122 2166Q124 2190 104 2214Q160 2200 180 2174Q206 2200 246 2212Q236 2188 246 2166Q300 2190 372 2184Q292 2120 284 2020Q276 1300 252 240Q200 214 150 240Z', T, 3) + q('M206 226Q236 228 252 240Q276 1300 284 2020Q292 2120 370 2183Q300 2184 248 2160Q236 1300 206 226Z', D, ' opacity=".5"');
      for (let y = 320; y < 2120; y += 74) { const x = 148 + r() * 90; t += l(`M${N(x)} ${y}q${r() > .5 ? 9 : -9} 26 0 54`, D, 3); }
      /* leaves on both sides, in the colours of the season */
      const C = y => y > 1830 ? ['sp', 'sg', 'sp'] : y > 1310 ? ['su', 'sd', 'su'] : y > 800 ? ['au', 'ar', 'ay'] : ['wi', 'wb', 'wi'], L = [];
      for (let y = 2000, i = 0; y > 300; y -= 43, i++) { const c = C(y), side = i % 2; [[side ? 402 + r() * 16 : -14 - r() * 16, 64 + r() * 14, 40 + r() * 8], [side ? 352 - r() * 16 : 48 + r() * 16, 44 + r() * 10, 27 + r() * 6]].forEach((b, k) => { const X = b[0], Y = y + (k ? -12 : 10); if (o.clear(X - b[1] * .9, Y - b[2] * .8, X + b[1] * .9, Y + b[2] * .8) || X < -4 || X > 406) L.push([Y, leaf(X, Y, b[1], b[2], c[(i + k) % 3], 9, i), X, c[(i + k) % 3], b]); }); if (i % 2) { const w = side ? 1 : 0; L.push([y, leaf(w ? 500 : -98, y, 80, 60, c[1], 10, i), -inf]); } }
      t += L.sort((x, y) => x[0] - y[0]).map(x => x[1]).join('');
      for (const v of L) { if (v[2] === -inf) continue; for (let i = 0; i < 2; i++) { const x = v[2] + (r() - .5) * v[4][1], y = v[0] + (r() - .5) * v[4][2]; if (v[3] === 'sg') t += e(x, y, 3.8, 3.8, '#fbdbe2', 1.2); else if (v[3] === 'su' || v[3] === 'sd') t += e(x, y, 4, 4.400, '#e0553c', 1.3); } }
      /* little windows in the bark */
      for (const w of [[226, 1905], [168, 1720], [222, 1610], [178, 1500], [212, 1385], [170, 1235], [228, 1090], [186, 980], [200, 850], [170, 700], [222, 570], [184, 440]]) if (o.clear(w[0] - 9, w[1] - 11, w[0] + 9, w[1] + 11)) t += e(w[0], w[1], 9, 11, '#ffe08a', 2.2) + l(`M${w[0]} ${w[1] - 11}v22M${w[0] - 9} ${w[1]}h18`, INK, 1.5);
      /* the snow at the top and the hut in the last fork */
      t += leaf(110, 262, 88, 36, 'wi', 10, .4) + leaf(300, 262, 92, 36, 'wb', 10, 1) + p('M60 246Q120 214 206 222Q290 212 346 246Q290 272 206 262Q120 274 60 246Z', '#fbfdfd', 2.6);
      out.push([2200, '']); put(o, out, 'moundG', 48, 2196, .68); put(o, out, 'fence', 356, 2262, .8); put(o, out, 'hives', 210, 2330, .8); put(o, out, 'moundG', 352, 2160, .6, 1);
      wood(o, out, [-60, 2200, 470, 2760], 48, 42, 9, 0, .74, .5);
      return s + t + paint(out) + g(268, 246, .8, '') + use('hut', 118, 240, .62) + use('firW', 316, 242, .8) + use('firW', 60, 246, .62);
    } });
  return { wide, tall, state, city, PICK, deco: n => `<svg viewBox="-54 -6 108 66" aria-hidden="true">${DECO[n]}</svg>`, kit: { defs, use, p, q, l, e, g, leaf, puff, house, DECO, INK } };
})();
