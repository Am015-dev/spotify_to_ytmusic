// ===================== the journey's drawings: landmarks, people and things as SVG text. Used by the map (place.js) and the scenes (cockpit talk) =====================
// Landmarks stand on their baseline: origin = middle of the foot, about 100 wide at k = 1. People stand in a box of 120 x 184, feet at y 176.
window.FAS = (function () {
  const INK = '#1d2b3e', n = v => Math.round(v * 10) / 10;
  const p = (d, f, w, x) => `<path d="${d}" fill="${f || 'none'}"${w === 0 ? '' : ` stroke="${INK}" stroke-width="${w || 1.8}" stroke-linejoin="round" stroke-linecap="round"`}${x || ''}/>`;
  const l = (d, c, w, x) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 1.8}" stroke-linejoin="round" stroke-linecap="round"${x || ''}/>`;
  const e = (x, y, a, b, f, w) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const r = (x, y, w, h, f, q, s) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${q || 0}" fill="${f}"${s === 0 ? '' : ` stroke="${INK}" stroke-width="${s || 1.8}"`}/>`;
  const at = (x, y, k, s, f) => `<g transform="translate(${n(x)} ${n(y)}) scale(${f ? -k : k} ${k})">${s}</g>`;
  const mix = (a, b, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), q = h(b); return '#' + h(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dk = (c, t) => mix(c, INK, t == null ? .22 : t), lt = (c, t) => mix(c, '#ffffff', t == null ? .3 : t);
  const sh = (a, b) => e(3, 1, a, b, 'rgba(20,35,55,.2)');

  // ---- landmarks
  const tree = (c) => sh(13, 4) + p('M-2.5 0V-12H2.5V0Z', '#7d5a43') + p('M0 -42C13 -42 17 -30 13 -21C15 -10 6 -8 0 -9C-7 -8 -15 -11 -13 -21C-17 -31 -12 -42 0 -42Z', c || '#6d9f63') + e(-4, -31, 5, 5, lt(c || '#6d9f63'));
  const pine = (snow) => sh(12, 4) + p('M-2 0V-9H2V0Z', '#7d5a43') + p('M-14 -8H14L7 -20H11L0 -44L-11 -20H-7Z', '#3f7a66') + (snow ? p('M-6 -31L0 -44L6 -31Q0 -27 -6 -31Z', '#f7fbff', 1.2) : '');
  const palm = () => sh(14, 4) + p('M-3 0Q2 -22 8 -40L12 -39Q7 -20 4 0Z', '#a8764b') + ['M10 -40Q-6 -50 -16 -36Q-4 -42 10 -38Z', 'M10 -40Q2 -58 -10 -56Q2 -50 10 -38Z', 'M10 -40Q22 -58 32 -50Q20 -48 10 -38Z', 'M10 -40Q28 -44 34 -30Q22 -38 10 -38Z'].map(d => p(d, '#4f9a63', 1.5)).join('');
  const house = (c, f, lit) => sh(17, 5) + r(-14, -20, 28, 20, c) + p('M-18 -19L0 -34L18 -19Z', f) + r(-3.5, -11, 7, 11, dk(f), 0, 1.2) + [-10, 6].map(x => r(x, -15, 5, 6, lit ? '#ffd873' : '#dff0f5', 0, 1.1)).join('');
  const spireHouse = (c, f, h) => sh(12, 4) + r(-9, -h, 18, h, c) + p(`M-12 ${-h}L0 ${-h - 30}L12 ${-h}Z`, f) + r(-2.5, -h + 6, 5, 8, '#ffd873', 2, 1.1);
  const block = (w, h, c, lit) => { let s = sh(w * .6, 5) + r(-w / 2, -h, w, h, c) + p(`M${w / 2} 0V${-h}l6 -5V-5Z`, dk(c)) + p(`M${-w / 2} ${-h}l6 -5H${w / 2 + 6}l-6 5Z`, lt(c)); for (let y = 7; y < h - 8; y += 10) for (let x = -w / 2 + 5; x < w / 2 - 6; x += 9) s += r(x, -h + y, 4.5, 5, (x * 3 + y * 7 + h) % 5 < 2.4 && lit ? '#ffd873' : lit ? dk(c, .5) : '#e6f3f6', 0, 0); return s; };
  const tower = (c, top, glow) => sh(15, 5) + p('M-8 0L-5.5 -46H5.5L8 0Z', c) + p('M-12 -46H12L9 -60H-9Z', glow ? '#ffd873' : '#bfe3ea') + l('M-3.5 -47L-3 -59M3.5 -47L3 -59', INK, 1.4) + (top === 0 ? '' : p('M-13 -60H13L8 -67H-8Z', top || '#d8563f') + l('M0 -67V-78', INK, 1.6) + e(0, -79, 2.4, 2.4, '#ff8a5c', 1.2));
  const lighthouse = (a, b, lit) => (lit ? p('M0 -73L-74 -92V-52Z', 'rgba(255,226,130,.5)', 0) : '') + e(0, 0, 30, 9, '#8d95a1', 1.8) + p('M-10 -2L-6.5 -62H6.5L10 -2Z', a) + p('M-9.1 -17H9.1L8.3 -31H-8.3Z', b, 1.4) + p('M-7.6 -44H7.6L7 -55H-7Z', b, 1.4) + r(-10, -65, 20, 4, INK, 1, 0) + r(-6.5, -78, 13, 13, '#ffe08a') + p('M-9 -78H9L0 -88Z', b);
  const volcano = () => sh(76, 10) + p('M-84 0Q-46 -18 -20 -78Q0 -84 20 -78Q44 -20 84 0Z', '#7b6c80', 2.2) + p('M-32 -54Q-24 -68 -20 -78Q0 -84 20 -78Q25 -66 33 -54Q24 -46 16 -55Q8 -44 0 -54Q-9 -44 -17 -55Q-24 -46 -32 -54Z', '#fbfdff') + e(0, -79, 19, 5, '#54465a', 1.8) + p('M-6 -84C-20 -90 -14 -106 -2 -102C2 -116 22 -110 18 -98C30 -92 18 -80 6 -84Z', '#efe9ef');
  const peak = (h, c, s) => p(`M-${h * .62} 0L-${h * .2} -${h * .72}L0 -${h}L${h * .24} -${h * .66}L${h * .62} 0Z`, c, 2.2) + p(`M0 -${h}L${h * .24} -${h * .66}L${h * .62} 0H${h * .1}L-${h * .04} -${h * .5}Z`, dk(c, .2), 0) + p(`M-${h * .2} -${h * .72}L0 -${h}L${h * .24} -${h * .66}L${h * .12} -${h * (s || .6)}L${h * .03} -${h * .7}L-${h * .1} -${h * (s || .6)}Z`, '#fbfdff', 1.6) + p(`M-${h * .62} 0L-${h * .2} -${h * .72}L0 -${h}L${h * .24} -${h * .66}L${h * .62} 0`, 'none', 2.2);
  const bowl = (c) => at(-46, -8, 1, peak(74, c)) + at(44, -8, 1, peak(84, dk(c, .1))) + e(0, 0, 58, 17, '#93a873', 2) + at(-62, 8, .8, peak(46, lt(c, .12))) + at(60, 9, .8, peak(50, c));
  const strip = (w, a) => `<g transform="rotate(${a || 0})">` + p(`M${-w / 2} 6L${-w / 2 + 8} -5H${w / 2 + 8}L${w / 2} 6Z`, '#59606c') + l(`M${-w / 2 + 12} .5H${w / 2 - 4}`, '#fff', 1.8, ' stroke-dasharray="8 6"') + '</g>';
  const jet = (c) => p('M-30 -9Q-30 -3 -20 -3H22Q33 -4 34 -9Q32 -15 20 -16H-20L-30 -27H-35L-31 -11Z', '#f7f8f5') + p('M-20 -16L-30 -27H-35L-31 -11Z', c) + p('M-6 -8L-16 3H-8L10 -8Z', '#dfe5e6') + l('M-16 -11.5H16', '#33556f', 2.6, ' stroke-dasharray=".1 5"') + p('M24 -15Q31 -13 32 -11H23Z', '#33556f', 1);
  const cloud = (c, o) => `<g opacity="${o || 1}">` + p('M-44 6C-62 6 -60 -14 -42 -13C-40 -30 -14 -34 -6 -21C6 -34 32 -28 32 -13C52 -16 58 6 38 6Z', c || '#ffffff', 0) + l('M-30 0Q-20 5 -10 0M6 1Q16 6 26 0', 'rgba(60,85,115,.22)', 2.4) + '</g>';
  const bolt = () => p('M6 0L-9 24H0L-7 48L15 17H5L14 0Z', '#ffd447', 1.8);
  const kite = (c) => l('M0 12Q8 24 0 34T2 52', '#fff', 1.6) + p('M0 -14L11 0L0 14L-11 0Z', c) + l('M0 -14V14M-11 0H11', INK, 1);
  const stump = () => e(0, 2, 16, 5, 'rgba(255,255,255,.7)') + p('M-9 2L-8 -9L-3 -5L2 -11L8 -6L9 2Z', '#cf4a3a');
  const spireTop = () => // Cloudspire: the highest place on the map, one lit window
    at(-78, 0, 1, peak(120, '#8ba0b8')) + at(84, 2, 1, peak(108, '#7f95ae')) + at(0, 0, 1, peak(214, '#7288a4', .66)) + p('M-46 -76Q0 -90 50 -74L44 -64Q0 -76 -42 -66Z', '#e7eef4') + at(24, -76, .74, tower('#f1ece0', '#33496b', 1));
  const rose = () => '<g opacity=".8">' + `<circle r="50" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>` + p('M0 -64L10 -10L0 0L-10 -10Z', '#fff', 0) + p('M0 64L10 10L0 0L-10 10ZM-64 0L-10 -10L0 0L-10 10ZM64 0L10 -10L0 0L10 10Z', 'rgba(255,255,255,.6)', 0) + p('M0 -64L0 0L-10 -10Z', '#d8563f', 0) + '</g>';
  const boat = (c) => p('M0 -34V-6H20Z', '#fffaf0') + p('M-3 -28V-6H-16Z', c) + p('M-22 -5H24L16 6H-15Z', '#a5683f') + l('M-32 9q8 -5 16 0t16 0t16 0t16 0', 'rgba(255,255,255,.7)', 2.4);
  const wave = () => l('M-14 0q7 -6 14 0t14 0', 'rgba(255,255,255,.55)', 2.4);

  // ---- people: [skin, hair, hair style, hat, coat, coat style, trousers, extra]
  const WHO = {
    ines: ['#c98f63', '#5a4334', 'bun', 'cap:#2f6fd0:#f2c14b', '#2f5fae', 'jacket', '#24344f', 'set'], ravi: ['#6f4632', '#241c1c', 'short', 'cap:#e07a1f:#fff4e2', '#e07a1f', 'jacket', '#3a4454', 'set'],
    voss: ['#eebf9f', '#c9ced4', 'bun', 'peak:#22355a', '#22355a', 'uniform', '#1b2943', ''], pell: ['#f0cba8', '#7b4a35', 'side', 'bowler:#5d4a78', '#6b3f8c', 'suit', '#4a3a5e', 'glasses'],
    kade: ['#eec5a5', '#e4e8ea', 'swept', '', '#5b7fa6', 'collar', '#34465c', 'set'], molly: ['#f0c8a6', '#a65a34', 'curls', '', '#d98aa6', 'parka', '#3e5f73', 'set'],
    nell: ['#f3d5bd', '#231f2c', 'bob', '', '#4a5a8c', 'cardigan', '#2c3354', 'glasses set'], teo: ['#c98f63', '#4b3226', 'short', '', '#c4572e', 'shirt', '#4a3a33', 'set'],
    orla: ['#eec09a', '#efe9df', 'curls', 'wester:#e8b93e', '#e8b93e', 'parka', '#3d5f6d', ''], dex: ['#8a5a3e', '#1f1a20', 'short', '', '#2f8f86', 'vest', '#28373f', 'set glasses'],
    gunnar: ['#dba883', '#77685a', 'beard', 'beanie:#3f6f63', '#7a6a4a', 'parka', '#4a4033', ''], finn: ['#f3d0b3', '#d9863c', 'short', 'beanie:#d8563f', '#e9eef2', 'parka', '#35536e', ''],
    mags: ['#a9704c', '#2a2024', 'curls', 'band:#d8563f', '#3f6fa0', 'overall', '#3f6fa0', ''], tess: ['#eec5a5', '#8a5cc0', 'wild', '', '#3a3553', 'cardigan', '#262238', 'set'], sol: ['#9c6440', '#f0ebe2', 'beard', '', '#f3dca2', 'shirt', '#2fa39a', '']
  };
  const HAIR = {
    bun: c => p('M36 46C32 20 88 20 84 46L86 56H80L76 40Q60 34 44 40L40 56H34Z', c) + e(60, 17, 10, 8, c, 2), short: c => p('M35 46C31 18 89 18 85 46L80 50Q80 38 72 34Q58 40 44 35Q40 40 40 50Z', c), side: c => p('M34 52C30 26 46 22 60 22S90 26 86 52L80 50Q80 40 74 36L48 36Q41 40 40 50Z', c), swept: c => p('M34 48C30 24 48 14 66 18C84 16 92 32 86 50L80 48Q80 36 70 33Q54 32 40 42L39 50Z', c),
    curls: c => ['37 44 10', '42 31 11', '55 23 11', '69 24 11', '80 33 11', '84 46 9'].map(q => { q = q.split(' '); return e(+q[0], +q[1], +q[2], +q[2], c, 2); }).join('') + p('M40 44C40 26 80 26 80 44Q60 32 40 44Z', c, 0), bob: c => p('M32 66C28 16 92 16 88 66H76L78 42Q60 34 42 42L44 66Z', c), wild: c => p('M34 52L25 44L33 40L25 28L38 29L38 15L50 22L60 10L69 21L82 15L82 29L95 29L87 40L95 45L86 52L79 44Q60 32 41 44Z', c), beard: c => p('M36 46C34 22 86 22 84 46L79 44Q60 34 41 44Z', c)
  };
  const HAT = {
    cap: (c, d) => p('M35 38C35 12 85 12 85 38Z', c) + p('M31 41Q60 28 89 41Q90 47 85 46Q60 36 35 46Q30 47 31 41Z', d) + e(60, 26, 9, 5.5, d, 1.6), peak: c => p('M33 32C28 16 44 11 60 11S92 16 87 32Z', c) + r(36, 30, 48, 8, '#e9b83c', 2) + p('M38 38H82Q80 46 60 46T38 38Z', dk(c, .5)) + p('M60 17L63 22L69 21L60 28L51 21L57 22Z', '#e9b83c', 1.2),
    bowler: c => p('M40 34C40 8 80 8 80 34Z', c) + p('M31 35Q60 27 89 35Q88 41 60 39T31 35Z', dk(c, .12)) + l('M40 31Q60 26 80 31', '#e9b83c', 3), wester: c => p('M40 32C40 10 80 10 80 32Z', c) + p('M28 42Q34 30 60 29T92 42Q60 34 28 42Z', dk(c, .1)), beanie: c => p('M37 36C35 10 85 10 83 36Z', c) + r(34, 32, 52, 9, lt(c, .25), 4) + e(60, 12, 5, 5, lt(c, .4), 1.8), band: c => p('M36 38Q60 24 84 38L83 44Q60 31 37 44Z', c) + p('M83 38L95 31L93 44Z', c)
  };
  const MOUTH = { '': 'M53 65Q60 71 67 65', sad: 'M54 69Q60 63 66 69', sly: 'M53 66Q62 71 68 62', flat: 'M54 67H66', cross: 'M54 68Q60 65 66 68' };
  function person(who, mood) {
    const d = WHO[who], sk = d[0], c = d[4], st = d[5], x = d[7]; mood = mood || '';
    let s = e(60, 177, 32, 5, 'rgba(20,35,55,.22)') + p('M43 132H59V169H42Z', d[6]) + p('M61 132H77L78 169H61Z', d[6]) + p('M38 176Q38 166 48 166H59V176Z', '#33291f') + p('M82 176Q82 166 72 166H61V176Z', '#33291f');
    s += p('M37 90Q60 78 83 90Q90 116 86 142Q60 150 34 142Q30 116 37 90Z', st === 'shirt' ? c : st === 'overall' ? '#f2e6d0' : c, 2.4);
    if (st === 'jacket') s += p('M50 84L60 98L70 84L66 80H54Z', '#fff9ee') + p('M57 92H63L65 112L60 118L55 112Z', dk(c, .35), 1.4) + l('M60 118V144', INK, 1.8) + p('M35 104Q33 98 37 91L44 88L42 104Z', '#fff9ee', 1.6) + p('M85 104Q87 98 83 91L76 88L78 104Z', '#fff9ee', 1.6);
    if (st === 'uniform' || st === 'suit') s += p('M50 84L60 104L70 84L66 80H54Z', '#fff9ee') + p('M57 90H63L64 106L60 111L56 106Z', st === 'suit' ? '#e9b83c' : '#151d2c', 1.4) + l('M60 110V146', INK, 1.8) + e(55, 122, 2, 2, '#e9b83c', 1) + e(55, 133, 2, 2, '#e9b83c', 1) + (st === 'uniform' ? l('M38 95L47 91M82 95L73 91', '#e9b83c', 4) : r(69, 108, 9, 7, '#fff9ee', 1, 1.2));
    if (st === 'collar') s += l('M60 98V146', '#e07a1f', 2.4) + p('M36 88L42 64Q50 78 60 80Q70 78 78 64L84 88Q60 100 36 88Z', lt(c, .1), 2.2);
    if (st === 'parka') s += l('M60 96V146', INK, 1.8) + p('M38 88Q60 74 82 88Q84 97 76 97Q60 90 44 97Q36 97 38 88Z', who === 'finn' ? '#c9d6e0' : '#f6ead4', 2) + r(40, 122, 14, 12, lt(c, .15), 2, 1.4) + r(66, 122, 14, 12, lt(c, .15), 2, 1.4);
    if (st === 'cardigan') s += p('M50 84L60 116L70 84L66 80H54Z', who === 'tess' ? '#f2c14b' : '#f3d9b1') + l('M60 116V146', INK, 1.8);
    if (st === 'shirt') s += p('M50 83L60 95L70 83L66 80H54Z', sk) + l('M60 95V146', INK, 1.6) + (who === 'sol' ? ['44 108', '74 104', '48 130', '76 130'].map(q => { q = q.split(' '); return e(+q[0], +q[1], 4, 3, '#e8743b', 0); }).join('') : '');
    if (st === 'vest') s += p('M44 87L56 146H34Q30 116 37 90ZM76 87L64 146H86Q90 116 83 90Z', '#f2c14b', 2) + l('M35 118H50M70 118H85', '#fff', 4);
    if (st === 'overall') s += p('M44 104H76V146Q60 150 44 146Z', c) + l('M46 104L42 87M74 104L78 87', c, 5) + r(52, 114, 16, 11, lt(c, .2), 2, 1.4);
    s += r(53, 72, 14, 12, dk(sk, .12), 4, 0);
    if (d[2] === 'bob' || d[2] === 'bun') s += '';
    s += e(35, 53, 5, 7, sk, 2) + e(85, 53, 5, 7, sk, 2) + e(60, 50, 26, 27, sk, 2.4) + e(45, 61, 5.5, 4, 'rgba(232,95,85,.38)') + e(75, 61, 5.5, 4, 'rgba(232,95,85,.38)');
    if (d[2] === 'beard') s += p('M35 52Q36 88 60 94Q84 88 85 52Q80 62 70 60Q60 55 50 60Q40 62 35 52Z', d[1], 2.2);
    s += (HAIR[d[2]] || (() => ''))(d[1]);
    // the face
    const wide = mood === 'oh' ? 1.25 : 1; s += [49, 71].map(q => mood === 'sly' && q === 71 ? l('M66 52Q71 48 76 52', INK, 2.6) : e(q, 52, 3.4 * wide, 4.4 * wide, INK) + e(q + 1.1, 50.4, 1.2, 1.4, '#fff')).join('');
    const B = { cross: 'M43 42L54 46M77 42L66 46', sad: 'M43 45L53 41M77 45L67 41', oh: 'M43 41Q49 37 54 40M77 41Q71 37 66 40', sly: 'M43 45H54M66 43Q71 39 77 42' }[mood] || 'M43 44Q49 41 54 43M77 44Q71 41 66 43'; s += l(B, dk(d[1] === '#efe9df' || d[1] === '#e4e8ea' || d[1] === '#f0ebe2' || d[1] === '#c9ced4' ? '#8b8f94' : d[1], .3), 2.6) + l('M59 56Q57 60 61 60', dk(sk, .45), 1.8);
    s += mood === 'oh' ? e(60, 68, 4, 5, '#7c2b30', 1.8) : l(MOUTH[mood], d[2] === 'beard' ? '#7c2b30' : INK, 2.4);
    if (/glasses/.test(x)) s += `<g fill="rgba(255,255,255,.25)" stroke="${INK}" stroke-width="2.2"><circle cx="49" cy="52" r="9"/><circle cx="71" cy="52" r="9"/></g>` + l('M58 51Q60 49 62 51', INK, 2);
    if (d[3]) { const h = d[3].split(':'); s += HAT[h[0]](h[1], h[2]); }
    if (/set/.test(x)) s += (d[3] ? '' : l('M34 48C32 14 88 14 86 48', INK, 5) + l('M34 48C32 14 88 14 86 48', '#5f7488', 2)) + r(28, 44, 11, 19, '#47586b', 5, 2) + r(81, 44, 11, 19, '#47586b', 5, 2) + l('M86 62Q84 74 70 73', INK, 2.4) + e(69, 73, 3.4, 2.6, INK);
    return s;
  }
  function arm(who) { const d = WHO[who], c = d[5] === 'overall' ? '#f2e6d0' : d[5] === 'jacket' ? '#fff9ee' : d[4]; return e(20, 49, 6.5, 7, d[0], 2.2) + p('M13 12Q20 6 27 12L26 42H14Z', c, 2.2) + (d[5] === 'uniform' ? l('M15 35H25M15 39H25', '#e9b83c', 2) : ''); }
  // the old radio, a figure of its own in the same box
  const radio = () => e(60, 177, 42, 5, 'rgba(20,35,55,.22)') + l('M34 176L40 160M86 176L80 160', INK, 5) + l('M82 84L98 48', INK, 3) + e(98, 47, 3, 3, '#d8563f', 1.6) + r(18, 82, 84, 80, '#a5683f', 12, 2.8) + r(25, 89, 70, 66, '#c98a57', 8, 1.6) + r(32, 95, 56, 17, '#ffe39a', 4, 2) + l('M38 105V101M46 105V99M54 105V101M62 105V99M70 105V101M78 105V99', INK, 1.4) + l('M58 97V110', '#d8432f', 2.6) + `<circle cx="60" cy="133" r="16" fill="#5a3a28" stroke="${INK}" stroke-width="2"/>` + l('M49 127H71M46 133H74M49 139H71', '#d8a675', 2.4) + e(34, 146, 5, 5, '#f6ead4', 1.8) + e(86, 146, 5, 5, '#f6ead4', 1.8);
  // ---- things to hold: box of 100
  const THING = {
    form: () => r(18, 10, 64, 82, '#9a6a44', 5, 3) + r(25, 20, 50, 66, '#fffaf0', 2, 2) + r(38, 5, 24, 13, '#c9d2d8', 4, 2.4) + l('M32 36H66M32 48H68M32 60H58', '#8494a3', 4) + l('M50 72L57 80L72 62', '#d8432f', 5), mug: () => p('M70 36Q94 34 90 56Q88 72 68 70', 'none', 7) + p('M18 26H72V76Q70 88 45 88T18 76Z', '#e07a1f', 3.4) + e(45, 27, 27, 7, '#4b2f20', 3) + l('M34 16Q28 8 35 1M50 16Q44 8 51 1', 'rgba(255,255,255,.85)', 4),
    can: () => p('M20 30H72L82 42V90H20Z', '#d8432f', 3.4) + p('M30 30V16H60V30', 'none', 6) + p('M72 30L90 14L96 20L82 40Z', '#f2c14b', 3) + l('M34 48L66 78M66 48L34 78', '#a02c20', 5), book: () => p('M12 18H80Q88 18 88 26V84H20Q12 84 12 76Z', '#2f5fae', 3.4) + p('M20 74H88V84H20Q13 79 20 74Z', '#fffaf0', 2.6) + r(28, 32, 42, 18, '#f2c14b', 3, 2.4), letter: () => r(8, 24, 84, 56, '#fffaf0', 3, 3.4) + l('M10 27L50 56L90 27', INK, 3) + e(50, 58, 8, 8, '#d8432f', 2.4),
    broom: () => p('M46 -40H54V54H46Z', '#c98a57', 3) + p('M32 54H68L78 96H22Z', '#f2c14b', 3.4) + l('M38 62L33 92M50 62V94M62 62L67 92', '#a87a1e', 3), wrench: () => p('M20 90L10 80L50 40Q42 18 62 8L62 26L74 32L88 20Q96 40 78 50Q70 54 60 50Z', '#c2ccd4', 3.4), aerial: () => l('M50 98V20', INK, 6) + l('M22 24H78M30 40H70M36 56H64', INK, 6) + l('M22 24H78M30 40H70M36 56H64', '#d3dbe1', 2.6) + e(50, 14, 6, 6, '#ffd447', 3), towel: () => p('M14 14H86V82Q50 92 14 82Z', '#fffaf0', 3.4) + l('M15 30H85M15 44H85M15 70H85', '#e8743b', 6), page: () => p('M18 8H82V84L72 92L62 84L50 94L38 84L28 92L18 84Z', '#fdf3d8', 3.2) + l('M30 26H70M30 40H70M30 54H56', '#8494a3', 4)
  };
  const svg = (inner, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${inner}</svg>`;
  const memo = {}, uri = (k, f) => memo[k] || (memo[k] = 'data:image/svg+xml,' + encodeURIComponent(f()));
  // a person as one picture for the map and the cards
  const picture = who => ({ src: uri('p:' + who, () => svg('<g transform="translate(-14 -4)">' + (who === 'tape' ? radio() : at(18, 80, 1, `<g transform="rotate(14 20 12)">${arm(who)}</g>`) + person(who) + at(66, 80, 1, `<g transform="rotate(-14 20 12)">${arm(who)}</g>`)) + '</g>', 92, 184)), ar: .5 });
  return { INK, n, p, l, e, r, at, mix, dk, lt, tree, pine, palm, house, spireHouse, block, tower, lighthouse, volcano, peak, bowl, strip, jet, cloud, bolt, kite, stump, spireTop, rose, boat, wave, WHO, person, arm, radio, THING, svg, uri, picture };
})();
