// ===================== the journey's place: the old mail route over a drawn map with weather, laptop (left to right) and phone (bottom to top) =====================
// Scenery only, no words. Landmarks are drawn by scenery.js; trees, waves and snow are left out where they would touch the route, a stop, a boss or a sign (clear()).
window.FA_PLACE = (function () {
  const F = window.FAS, { p, l, e, at, dk, lt } = F;
  const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // a coast: a smooth closed curve through points; shadow, sand edge, land
  const blob = P => { const N = P.length, q = i => P[(i + N) % N]; return 'M' + P.map((b, i) => { const a = q(i - 1), c = q(i + 1), d = q(i + 2); return (i ? '' : b.join(' ')) + 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]].map(v => v.toFixed(1)).join(' '); }).join('') + 'Z'; };
  const land = (P, top, edge) => { const d = blob(P); return p(d, 'rgba(255,255,255,.28)', 0, ' stroke="rgba(255,255,255,.28)" stroke-width="26" stroke-linejoin="round"') + `<g transform="translate(0 11)">${p(d, dk(edge, .35), 0)}</g>` + p(d, top, 2.4) + `<path d="${d}" fill="none" stroke="${edge}" stroke-width="9" opacity=".75" transform="translate(0 -1)"/>`; };
  const ring = (x, y, a, b, n, w) => { const r = rng(Math.round(x * 7 + y)), o = []; for (let i = 0; i < n; i++) { const t = i / n * 6.283, k = 1 + (r() - .5) * (w || .22); o.push([x + Math.cos(t) * a * k, y + Math.sin(t) * b * k]); } return o; };
  const GR = ['#a9c58a', '#ead6a4'], RAIN = ['#8fae86', '#cdbf96'], ROCK = ['#b9ad95', '#8f8373'], SNOW = ['#eef4f8', '#c3d6e3'], SAND = ['#f0dfb0', '#fff3cf'];
  const rain = (x, y, w, h, n) => { const r = rng(n + 5); let d = ''; for (let i = 0; i < n; i++) { const a = x + r() * w, b = y + r() * h; d += `M${a.toFixed(0)} ${b.toFixed(0)}l-7 20`; } return l(d, 'rgba(235,245,255,.42)', 2.4); };
  const flakes = (x, y, w, h, n) => { const r = rng(n + 9); let s = ''; for (let i = 0; i < n; i++) s += e(x + r() * w, y + r() * h, 2.4 + r() * 2, 2.4 + r() * 2, 'rgba(255,255,255,.85)'); return s; };
  // landmark of every stop: x, y (foot), size
  const MARK = {
    river: k => F.at(-30, 0, 1, F.house('#f3dcae', '#c9563f')) + F.at(8, -6, 1, F.tower('#f1ece0')) + F.at(40, 2, .9, F.house('#cfe0dc', '#4f7d8c')) + F.at(66, 6, .9, F.tree('#e7a9b4')),
    city: () => F.at(-40, 0, 1, F.block(24, 44, '#55718c', 1)) + F.at(-10, -4, 1, F.block(28, 74, '#46607c', 1)) + F.at(24, 0, 1, F.block(26, 54, '#5d7f96', 1)) + F.at(54, 6, 1, F.house('#e8c9a0', '#8a4a4f', 1)),
    volcano: () => F.volcano(), lake: () => e(-34, 2, 44, 13, '#79b7cc', 1.8) + F.at(22, 2, .95, F.lighthouse('#fffaf0', '#2f6f94', 1)) + F.at(62, 4, .9, F.pine()),
    hub: () => F.at(-46, -3, 1, F.tower('#e4e8ea', '#e07a1f', 1)) + F.at(6, -6, 1, F.block(70, 26, '#8fa3b0', 1)) + F.at(-22, 18, .8, F.jet('#e07a1f')) + F.at(42, 22, .8, F.jet('#2f8f86')),
    spires: () => F.at(-44, 0, 1, F.spireHouse('#ead4ae', '#b4503f', 26)) + F.at(-20, -5, 1, F.spireHouse('#f3dfbd', '#c9693f', 46)) + F.at(8, -3, 1.05, F.spireHouse('#e2c69c', '#a5472f', 34)) + F.at(34, 0, 1, F.spireHouse('#f3dfbd', '#b4503f', 52)) + F.at(60, 4, .9, F.house('#ead4ae', '#a5472f')),
    fog: () => MARK.city() + F.at(-8, -10, 1.35, F.cloud('#dfe7ea', .92)) + F.at(44, 10, .9, F.cloud('#eef3f4', .9)), bowl: () => F.bowl('#9b8a78'),
    beach: () => F.at(-34, 0, 1, F.palm()) + F.at(6, -4, 1, F.tower('#e9c79a', '#4a8f98')) + F.at(40, 3, 1.1, F.palm()), snow: () => F.at(-36, 0, 1, F.pine(1)) + F.at(0, -2, 1, F.house('#dfe9ee', '#4f7d9c')) + F.at(34, 2, 1.1, F.pine(1)),
    quiet: () => F.at(-26, 0, 1, p('M-26 0V-22Q0 -44 26 -22V0Z', '#b7c2c4', 2) + p('M-16 0V-18H16V0Z', '#5d6b76', 1.4)) + F.at(30, 0, 1, F.spireHouse('#ead4ae', '#b4503f', 34)) + e(-26, -38, 4.5, 4.5, '#ff5b45', 1.6),
    storm: () => F.at(-17, 0, 1.15, F.block(20, 96, '#4d5f86', 1)) + F.at(20, 0, 1.15, F.block(20, 88, '#56698f', 1)) + F.at(-2, -112, 1.25, F.cloud('#7c86a3', 1)) + F.at(-46, -100, 1, F.bolt()) + F.at(50, -96, .9, F.bolt()),
    hills: () => F.at(-46, 0, 1, F.peak(72, '#93a08f')) + F.at(8, 4, 1, F.peak(98, '#8b97a0')) + F.at(60, 4, .9, F.peak(64, '#93a08f')), kites: () => F.at(-44, 0, 1, F.tree('#e7a9b4')) + F.at(-8, 2, 1.15, F.tree('#f0bcc4')) + F.at(34, 0, .95, F.tree('#e7a9b4')) + F.at(-24, -72, 1, F.kite('#d8563f')) + F.at(16, -90, 1.1, F.kite('#f2c14b')) + F.at(52, -66, .9, F.kite('#2f8f86')),
    tail: () => F.at(-30, 0, 1.05, F.palm()) + F.at(8, -2, 1, F.tower('#e9c79a', 0)) + F.at(8, -96, 1.15, F.cloud('#8f97ab', .96)), ice: () => e(-34, 2, 46, 14, '#d5ecf5', 1.8) + l('M-60 0L-40 5L-26 -4L-8 4', '#9cc4d6', 1.8) + F.at(24, 2, .95, F.lighthouse('#fffaf0', '#2f6f94', 1)) + F.at(60, 4, .9, F.pine(1)),
    bowl2: () => F.bowl('#83786f') + F.at(0, 2, .8, F.strip(70, 7)), white: () => F.at(-30, 0, 1, F.pine(1)) + F.at(4, 0, 1, F.house('#eef3f6', '#7f9db3')) + F.at(36, 2, 1, F.pine(1)) + F.at(10, -44, 1.2, F.cloud('#ffffff', .85)), alley: () => F.at(-19, 0, 1.05, F.block(20, 88, '#3f4d74', 1)) + F.at(17, 0, 1.05, F.block(20, 98, '#495885', 1)) + F.at(0, -108, 1.3, F.cloud('#6b7390', 1)) + F.at(-52, -84, 1.15, F.bolt()) + F.at(36, -98, 1, F.bolt()), top: () => F.spireTop()
  };
  const ORDER = ['river', 'city', 'volcano', 'lake', 'hub', 'spires', 'fog', 'bowl', 'beach', 'snow', 'quiet', 'storm', 'hub', 'hills', 'kites', 'tail', 'ice', 'bowl2', 'white', 'alley', 'top'];

  function field(o) {
    const P = [o.start].concat(o.stops), pts = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let t = 0; t < 1; t += .05) { const u = 1 - t; pts.push([0, 1].map(k => u * u * u * b[k] + 3 * u * u * t * (b[k] + (c[k] - a[k]) / 6) + 3 * u * t * t * (c[k] - (d[k] - b[k]) / 6) + t * t * t * c[k])); } }
    const zones = o.stops.map(s => [s[0] - 62, s[1] - 78, s[0] + 62, s[1] + 62]).concat(o.marks.map(m => [m[0] - 82 * m[2], m[1] - 90 * m[2], m[0] + 82 * m[2], m[1] + 24 * m[2]]), o.signs.map(s => [s[0] - 110, s[1] - 46, s[0] + 110, s[1] + 6]), Object.values(o.boss).map(b => [b[0] - 40, b[1] - b[2], b[0] + 40, b[1] + 10]));
    return (x, y, m) => !pts.some(q => Math.abs(q[0] - x) < m && Math.abs(q[1] - y) < m) && !zones.some(z => x > z[0] && x < z[2] && y > z[1] && y < z[3]);
  }
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  function build(o) {
    if (o.dy) { const m = a => { a[1] += o.dy; }; [o.start].concat(o.stops, o.signs, o.marks, Object.values(o.boss), ...o.lands.map(L => L[0])).forEach(m); o.extra = (o.extra || []).map(x => [x[0] + o.dy, at(0, o.dy, 1, x[1])]); o.weather = at(0, o.dy, 1, o.weather); }   // room for the peak at the top
    const free = field(o); let memo = null;
    o.under = () => memo || (memo = draw()); o.over = () => o.top || ''; return o;
    function draw() {
      const g = o.wide ? ['0', '1', '0', '0'] : ['0', '0', '1', '0'];
      let s = `<defs><linearGradient id="fasea${o.wide}" x1="${g[0]}" x2="${g[1]}" y1="${g[2]}" y2="${g[3]}">${o.sea.map(q => `<stop offset="${q[0]}" stop-color="${q[1]}"/>`).join('')}</linearGradient></defs><rect x="-900" y="-700" width="${o.w + 1800}" height="${o.h + 1400}" fill="url(#fasea${o.wide})"/>`;
      // the grid of a chart, faint
      let d = ''; for (let x = -800; x < o.w + 800; x += o.wide ? 256 : 134) d += `M${x} -700V${o.h + 700}`; for (let y = -600; y < o.h + 700; y += o.wide ? 250 : 180) d += `M-900 ${y}H${o.w + 900}`; s += l(d, 'rgba(255,255,255,.13)', 2);
      const r = rng(41); for (let i = 0; i < o.waves; i++) { const x = -300 + r() * (o.w + 600), y = -100 + r() * (o.h + 200); if (free(x, y, 46) && !o.lands.some(L => inside(L[0], x, y + 10) || inside(L[0], x - 26, y) || inside(L[0], x + 26, y))) s += F.at(x, y, 1, F.wave()); }
      s += o.lands.map(L => land(L[0], L[1][0], L[1][1])).join('') + (o.fields || '');
      const out = o.marks.map((m, i) => [m[1], at(m[0], m[1], m[2], MARK[ORDER[i]]())]);
      // trees where there is room
      o.lands.forEach((L, k) => { if (!L[2]) return; const q = rng(k * 77 + 13), xs = L[0].map(a => a[0]), ys = L[0].map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (let y = y0 + 40; y < y1 - 12; y += o.wide ? 50 : 40) for (let x = x0 + 24; x < x1 - 20; x += o.wide ? 62 : 46) { const X = x + (q() - .5) * 34, Y = y + (q() - .5) * 26, z = q(); if (z < .42 && inside(L[0], X, Y + 14) && inside(L[0], X - 22, Y) && inside(L[0], X + 22, Y) && inside(L[0], X, Y - 26) && free(X, Y - 12, 48)) out.push([Y, at(X, Y, (o.wide ? .95 : .74) * (.8 + q() * .4), L[2] === 'pine' ? F.pine(1) : L[2] === 'rock' ? (z < .25 ? F.peak(44, '#9b8f82') : F.pine()) : L[2] === 'palm' ? F.palm() : z < .3 ? F.tree(z < .08 ? '#e7a9b4' : '#6d9f63') : F.house(['#f3dcae', '#cfe0dc', '#f0c9a4'][Math.floor(q() * 3)], ['#c9563f', '#4f7d8c', '#a5472f'][Math.floor(q() * 3)]))]); } });
      (o.extra || []).forEach(x => out.push(x));
      return s + out.sort((a, b) => a[0] - b[0]).map(a => a[1]).join('') + (o.weather || '');
    }
  }

  // ================= laptop: 2048 x 1000 =================
  const wide = build({
    wide: 1, w: 2048, h: 1000, bleed: '#6fb0bf', waves: 210, start: [40, 965], sea: [[0, '#7dbcc6'], [.3, '#6aa9bd'], [.45, '#5b8ba8'], [.62, '#6493b0'], [.8, '#8fb4cc'], [1, '#c3d8e6']],
    stops: [[150, 880], [372, 838], [520, 690], [330, 585], [140, 440], [330, 300], [560, 215], [790, 300], [640, 455], [860, 560], [700, 720], [880, 880], [1110, 800], [1290, 885], [1430, 745], [1180, 620], [1330, 470], [1130, 330], [1400, 235], [1645, 400], [1775, 712]],
    boss: { 5: [228, 262, 128], 12: [1010, 772, 128], 17: [1048, 296, 128], 20: [1905, 726, 140] },
    signs: [[190, 690], [560, 385], [1420, 610], [1560, 180]],
    marks: [[232, 792, .9], [486, 940, .95], [660, 660, .85], [420, 500, .9], [70, 350, .85], [414, 214, .82], [690, 160, .95], [930, 240, .95], [520, 480, .95], [985, 500, .95], [580, 800, .95], [1000, 950, .8], [1190, 720, .95], [1420, 960, .95], [1570, 700, .95], [1060, 560, .95], [1350, 382, .9], [1010, 195, .95], [1655, 300, .95], [1510, 480, .85], [1905, 560, 1.35]],
    lands: [
      [[[-500, 420], [-60, 210], [110, 215], [300, 150], [500, 160], [540, 250], [430, 370], [500, 470], [470, 590], [620, 580], [770, 640], [690, 780], [600, 880], [600, 980], [420, 1080], [150, 1100], [-500, 1200]], GR, 'town'],
      [ring(700, 168, 150, 62, 9), RAIN, 'town'], [ring(900, 262, 150, 80, 9), ROCK, 'rock'], [ring(560, 482, 110, 44, 8), SAND, 'palm'], [ring(960, 520, 170, 78, 10), SNOW, 'pine'], [ring(640, 790, 120, 50, 8), RAIN, 0], [ring(960, 930, 160, 60, 9), RAIN, 'town'],
      [[[1090, 700], [1200, 650], [1330, 690], [1400, 640], [1560, 620], [1720, 700], [1700, 840], [1560, 1000], [1380, 1100], [1230, 1000], [1130, 880]], GR, 'rock'],
      [ring(1100, 580, 130, 56, 9), SAND, 'palm'], [ring(1280, 440, 150, 78, 9), SNOW, 'pine'], [ring(1050, 215, 150, 82, 9), ROCK, 'rock'],
      [[[1380, 270], [1480, 210], [1640, 250], [1760, 330], [1900, 330], [2100, 400], [2700, 380], [2700, 900], [2050, 880], [1880, 760], [1720, 680], [1640, 540], [1470, 520], [1420, 400]], SNOW, 'pine']],
    extra: [[525, at(752, 528, .95, F.stump())], [860, at(300, 950, .9, F.strip(110, -8))], [140, at(1440, 96, .7, F.cloud('#fff', .9))], [980, at(1650, 960, 1.1, F.cloud('#fff', .85))], [150, at(1240, 118, 1, F.rose())], [70, at(860, 96, 1, F.boat('#d8563f'))], [930, at(760, 940, 1, F.boat('#2f8f86'))]],
    weather: at(120, 120, 1.2, F.cloud('#fff3ea', .95)) + at(330, 70, .9, F.cloud('#ffe6dd', .95)) + at(620, 330, .95, F.cloud('#8793a8', .9)) + rain(560, 350, 130, 60, 16) + at(800, 440, 1, F.cloud('#7c89a1', .92)) + rain(740, 456, 130, 66, 16) + at(790, 640, .95, F.cloud('#7c89a1', .92)) + rain(740, 655, 110, 50, 14) + at(1780, 130, 1.4, F.cloud('#ffffff', .95)) + at(1960, 250, 1.1, F.cloud('#ffffff', .9)) + at(2000, 860, 1.4, F.cloud('#ffffff', .95)) + flakes(1420, 200, 620, 620, 70) + flakes(850, 440, 220, 130, 14)
  });

  // ================= phone: 402 x 2760, bottom to top =================
  const TX = [120, 270, 300, 150, 96, 250, 300, 150, 100, 270, 300, 130, 96, 270, 300, 140, 110, 280, 260, 110, 170], TY = TX.map((_, i) => 2640 - i * 122);
  const tall = build({
    wide: 0, w: 402, h: 2880, dy: 120, bleed: '#6fb0bf', waves: 120, start: [30, 2740], sea: [[0, '#c3d8e6'], [.14, '#a4c4d8'], [.36, '#6493b0'], [.5, '#577f9f'], [.68, '#6aa9bd'], [1, '#7dbcc6']],
    stops: TX.map((x, i) => [x, TY[i]]), boss: { 5: [338, 2022, 104], 12: [214, 1226, 96], 17: [354, 596, 104], 20: [300, 236, 118] },
    signs: [[300, 2736], [96, 1864], [300, 1130], [96, 508]],
    marks: TX.map((x, i) => i === 20 ? [262, 152, .92] : [x > 200 ? 78 : 322, TY[i] + (i === 5 ? 34 : 22), .62]),
    lands: [[[[-300, 2060], [120, 1990], [402, 1968], [700, 2010], [700, 3300], [-300, 3300]], GR, 'town'], [ring(90, 1925, 130, 44, 8), RAIN, 0], [ring(330, 1800, 120, 46, 8), ROCK, 0], [ring(318, 1680, 120, 44, 8), SAND, 0], [ring(80, 1560, 130, 50, 8), SNOW, 0], [ring(74, 1436, 120, 42, 8), RAIN, 0], [ring(330, 1316, 120, 46, 8), RAIN, 0],
      [[[-300, 1200], [60, 1150], [240, 1220], [420, 1180], [700, 1220], [700, 880], [420, 850], [230, 880], [60, 840], [-300, 880]], GR, 'rock'], [ring(326, 820, 120, 44, 8), SAND, 0], [ring(326, 704, 120, 44, 8), SNOW, 0], [ring(76, 574, 140, 50, 8), ROCK, 0], [[[-300, 470], [80, 430], [250, 480], [420, 440], [700, 480], [700, -400], [-300, -400]], SNOW, 'pine']],
    extra: [[1500, at(196, 1500, .6, F.stump())]],
    weather: at(190, 1868, .7, F.cloud('#8793a8', .9)) + rain(140, 1876, 90, 50, 10) + at(212, 1640, .6, F.cloud('#7c89a1', .9)) + rain(170, 1650, 80, 40, 9) + at(206, 1392, .6, F.cloud('#7c89a1', .9)) + at(60, 60, .8, F.cloud('#fff', .95)) + at(350, 20, .7, F.cloud('#fff', .9)) + flakes(0, 20, 402, 440, 50) + at(200, 2440, .55, F.cloud('#fff3ea', .9))
  });
  return { wide, tall, MARK };
})();
