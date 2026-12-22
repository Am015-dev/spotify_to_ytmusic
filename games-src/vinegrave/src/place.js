/* The journey's place: the whole island as one picture, laptop (left to right) and phone (bottom to top), in the drawing style of pics.js. Scenery only, no words.
   What stands somewhere asks clear() first, so nothing hides the road, a stop, a boss or a sign. The cloth with the finds is the only part that changes (CAST.things). */
const VG_PLACE = (() => {
  const e = PIC.el, k = PIC.pack, K = '#4b3626', F = v => v.toFixed(1), rng = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const g = (x, y, z, s, w) => `<g transform="translate(${F(x)} ${F(y)}) scale(${F(z * 100) / 100})" stroke="${K}" stroke-width="${w || 2.6}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
  const shade = (x, y, a, b) => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(a)}" ry="${F(b)}" fill="#4b3626" opacity=".18"/>`;
  const put = (svg, x, foot, w, q) => shade(x, foot - 3, w * .42, w * .07) + svg.replace('<svg class="pi ', `<svg overflow="visible" x="${F(x - w / 2)}" y="${F(foot - w * (q || 1))}" width="${F(w)}" height="${F(w * (q || 1))}" class="`);
  const SITE = .768, wave = (x, y, z) => `<path d="M${F(x)} ${F(y)}q${F(9 * z)} ${F(-7 * z)} ${F(18 * z)} 0t${F(18 * z)} 0" fill="none" stroke="#fff" stroke-width="${F(2.6 * z)}" stroke-linecap="round" opacity=".7"/>`;
  const cloud = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${e.p('M-60 20Q-82 -4 -52 -16Q-46 -44 -12 -34Q12 -58 36 -30Q70 -32 64 0Q78 20 52 20Z', '#fff')}${e.p('M-60 20Q-70 8 -60 0Q-20 14 66 6Q74 20 52 20Z', '#e3f1f6')}</g>`;
  const rock = (x, y, z) => g(x, y, z, e.P('M-30 0L-24 -26L-4 -40L18 -30L32 0Z', '#c9c3b2') + e.p('M-4 -40L18 -30L32 0H8Z', '#989180'));
  // a closed soft outline through points
  const soft = a => { const n = a.length, at = i => a[(i + n) % n]; let d = `M${F((at(-1)[0] + a[0][0]) / 2)} ${F((at(-1)[1] + a[0][1]) / 2)}`; a.forEach((q, i) => { const m = at(i + 1); d += `Q${q[0]} ${q[1]} ${F((q[0] + m[0]) / 2)} ${F((q[1] + m[1]) / 2)}`; }); return d + 'Z'; };
  const inside = (a, x, y) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) c = !c; return c; };
  const land = (a, top, side, h) => `<path d="${soft(a)}" fill="${side}" stroke="${K}" stroke-opacity=".45" stroke-width="3" transform="translate(0 ${h})"/><path d="${soft(a)}" fill="#d8f0f0" opacity=".55" transform="translate(0 ${h * 1.9})" style="mix-blend-mode:normal"/>`.replace(/(.*)(<path d=.*?opacity="\.55".*)/s, '$2$1') + `<path d="${soft(a)}" fill="${top}" stroke="${K}" stroke-opacity=".45" stroke-width="3"/>`;
  function field(o) {   // what must stay free: the road, the stops with their plates, the bosses, the signs
    const pts = [o.start].concat(o.stops), way = []; GXJ.segs(pts).forEach(q => { for (let t = 0; t < 1; t += .06) { const u = 1 - t; way.push([0, 1].map(i => u * u * u * q[0][i] + 3 * u * u * t * q[1][i] + 3 * u * t * t * q[2][i] + t * t * t * q[3][i])); } });
    const box = o.keep.concat(Object.values(o.boss).map(b => [b[0] - b[2] * .5, b[1] - b[2] * 1.02, b[0] + b[2] * .5, b[1] + 12]), o.signs.map(q => [q[0] - o.sw, q[1] - 52, q[0] + o.sw, q[1] + 8]), o.stops.map(q => [q[0] - 50 * o.u, q[1] - 80 * o.u, q[0] + 50 * o.u, q[1] + 60 * o.u]));
    return { clear: (x, y, r, up) => !way.some(q => Math.abs(q[0] - x) < r + o.road && q[1] > y - (up || r) - o.road && q[1] < y + o.road + 4) && !box.some(b => x + r > b[0] && x - r < b[2] && y > b[1] && y - (up || r) < b[3]) };
  }
  // plants on a loose grid: test(x, y) says what grows there
  function grow(o, out, x0, y0, x1, y1, dx, dy, seed, z, test) {
    const r = rng(seed); for (let y = y0; y < y1; y += dy) for (let x = x0; x < x1; x += dx) { const X = x + r() * dx * .9, Y = y + r() * dy * .9, q = r(), s = z * (.8 + r() * .45), f = test(X, Y, q); if (f && o.f.clear(X, Y, 24 * s, 50 * s)) out.push([Y, g(X, Y, s, f)]); }
  }
  const tree = c => k.tree(0, 0, 1, c), palm = () => k.palm(0, 0, 1), fern = c => k.fern(0, 0, 1, c);
  const jungle = q => q < .56 ? tree(['#3f8145', '#559c48', '#6cab58'][Math.floor(q * 5.3)]) : q < .78 ? palm() : fern(q < .9 ? '#559c48' : '#37743f');
  const beach = q => q < .3 ? palm() : q < .42 ? fern('#7cbb56') : q < .47 ? e.P('M-14 0Q-12 -20 0 -22T14 0Q0 8 -14 0Z', '#f2a0ad') + e.L('M-6 -2L-5 -14M0 0V-17M6 -2L5 -14', '#c46a80', 2) : '';
  const far = q => q < .3 ? tree('#e2a04a') : q < .5 ? tree('#cf7a4a') : q < .62 ? palm() : q < .74 ? fern('#a9b84e') : q < .82 ? e.P('M-20 0L-16 -18L-2 -27L13 -20L22 0Z', '#d7a583') + e.p('M-2 -27L13 -20L22 0H6Z', '#b27c5c') : '';
  const alpine = q => q < .42 ? tree('#7cbb56') : q < .56 ? tree('#559c48') : q < .74 ? fern('#4f9150') : q < .8 ? e.P('M-16 0L-12 -15L0 -22L12 -14L18 0Z', '#c9c3b2') : '';
  const paint = a => a.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('');
  const dome = (cx, top, bot, w, c, z) => { let d = `M${cx - w * 2.4} ${bot}`; for (let x = -2.4; x <= 2.41; x += .15) d += `L${F(cx + x * w)} ${F(bot - (bot - top) * Math.exp(-x * x) + Math.sin(x * 9 + top) * 4)}`; return `<path d="${d}V${z}H${cx - w * 2.4}Z" fill="${c}" stroke="${K}" stroke-opacity=".4" stroke-width="3"/>`; };
  // the lamp: a warm ring round the temple's door, the one thing on the map that is always lit
  const temple = (x, foot, w) => [300, 210, 130].map((r, i) => `<circle cx="${x}" cy="${F(foot - w * .52)}" r="${F(r * w / 300)}" fill="#ffe28a" opacity="${[.2, .28, .4][i]}"/>`).join('') + put(PIC.temple(), x, foot, w, .805) + `<circle cx="${x}" cy="${F(foot - w * .49)}" r="${F(w * .055)}" fill="#fffbe0"/><circle cx="${x}" cy="${F(foot - w * .49)}" r="${F(w * .11)}" fill="#ffe28a" opacity=".6"/>`;
  // the cloth on the beach: a dent for every piece of the supper set, filled as they are found
  function cloth(o) {
    const [x, y, w] = o.cloth, have = campFinds(), h = w * .62, all = window.CAMPAIGN.chapters.map(c => c.unlock[0].id); let s = shade(x, y + h * .52, w * .52, h * .1) + g(x, y, w / 200, e.P('M-92 -54Q0 -64 92 -54Q104 0 96 58Q0 70 -96 58Q-104 0 -92 -54Z', '#fff6e0') + [-60, -20, 20, 60].map(v => e.p(`M${v - 9} -58H${v + 9}L${v * 1.04 + 9} 62H${v * 1.04 - 9}Z`, '#dc5844', .28)).join('') + [-32, 8, 44].map(v => e.p(`M-98 ${v - 8}H98V${v + 8}H-98Z`, '#dc5844', .22)).join(''));
    all.forEach((id, i) => { const c = i % 5, r = Math.floor(i / 5), z = w * .165, X = x + (c - 2) * w * .185, Y = y + (r - 1) * h * .31; s += have.includes(id) ? `<g transform="translate(${F(X - z / 2)} ${F(Y - z / 2)}) scale(${F(z)}) scale(.01)" stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${CAST.thing(id)}</g>` : `<ellipse cx="${F(X)}" cy="${F(Y)}" rx="${F(z * .3)}" ry="${F(z * .22)}" fill="#c9a98a" opacity=".5"/>`; });
    return s;
  }
  function build(o) { o.f = field(o); let memo; o.under = () => (memo = memo || o.draw(o)) + cloth(o); o.over = () => ''; return o; }
  const queue = (L, z) => L.map(([id, x, y]) => [y, put(PIC.guard(id), x, y, z)]);

  // ================= laptop: 2048 x 1000 =================
  const A1 = [[-300, 330], [60, 285], [320, 215], [610, 200], [800, 250], [868, 400], [840, 560], [742, 650], [800, 760], [810, 900], [700, 1010], [420, 1120], [-300, 1120]], J1 = [[-300, 660], [60, 640], [140, 610], [330, 590], [560, 610], [720, 560], [800, 420], [760, 290], [600, 235], [340, 250], [80, 320], [-300, 360]];
  const A2 = [[968, 380], [1090, 300], [1260, 285], [1420, 340], [1540, 520], [1700, 700], [1620, 930], [1400, 1000], [1130, 985], [985, 900], [935, 720], [920, 540]];
  const wide = build({ w: 2048, h: 1000, u: 1.1, road: 30, sw: 130, bleed: '#6dbbdc', start: [62, 930],
    stops: [[170, 850], [335, 895], [500, 830], [400, 700], [225, 690], [130, 545], [290, 425], [470, 505], [640, 400], [1062, 480], [1120, 650], [1290, 790], [1480, 715], [1655, 600], [1800, 440]],
    signs: [[180, 996], [690, 600], [1290, 560], [1800, 770]], boss: { 5: [262, 590, 128], 8: [545, 350, 138], 11: [1135, 880, 138], 14: [1945, 470, 146] }, cloth: [680, 800, 190], keep: [[575, 720, 790, 880], [0, 850, 130, 1000], [1660, 60, 1940, 330]],
    draw: o => {
      const out = [], r = rng(31); let s = `<defs><linearGradient id="vgs" x2="0" y2="1"><stop stop-color="#a9dcf0"/><stop offset="1" stop-color="#eaf6ee"/></linearGradient></defs><rect x="-900" y="-700" width="3900" height="860" fill="#a9dcf0"/><rect x="-900" y="0" width="3900" height="162" fill="url(#vgs)"/><rect x="-900" y="160" width="3900" height="1700" fill="#6dbbdc"/><rect x="-900" y="160" width="3900" height="16" fill="#93d1e6"/>`;
      s += `<circle cx="250" cy="72" r="66" fill="#ffe28a" opacity=".35"/><circle cx="250" cy="72" r="46" fill="#ffe28a"/>` + cloud(470, 74, .9) + cloud(1010, 60, 1.1) + cloud(1390, 96, .8) + cloud(60, 120, .7) + [[900, 1], [1240, .7]].map(a => g(a[0], 166, a[1], e.P('M-90 0Q-70 -36 -36 -30Q-10 -70 26 -34Q66 -34 90 0Z', '#86b9a2'))).join('');
      for (let i = 0; i < 120; i++) { const x = r() * 2300 - 100, y = 200 + r() * 830; if (!inside(A1, x, y - 20) && !inside(A2, x, y - 20) && y < 1000) s += wave(x, y, .9 + r() * .4); }
      s += land(A1, '#f7e6b4', '#d3b273', 16) + `<path d="${soft(J1)}" fill="#9ccc72" stroke="${K}" stroke-opacity=".3" stroke-width="2.5"/>`;
      s += dome(1800, 262, 560, 170, '#4f9150', 1100) + dome(1800, 385, 860, 250, '#6cab58', 1200) + dome(1800, 540, 1300, 300, '#8cc26a', 1400) + land(A2, '#efc58d', '#bd8a55', 16) + dome(1860, 660, 1120, 330, '#b1d584', 1500);
      s += [[1330, 420, 70, 20], [1250, 900, 90, 20], [1030, 760, 50, 16]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="#e0ab6d"/>`).join('');
      out.push([318, temple(1800, 318, 270)]);
      out.push([360, put(PIC.hidden(1, 1), 130, 420, 130, SITE)], [640, put(PIC.site('c-road'), 545, 690, 130, SITE)], [300, put(PIC.site('hollow-tree'), 400, 330, 128, SITE)], [330, put(PIC.hidden(1, 4), 745, 345, 118, SITE)], [505, put(PIC.site('statue-row'), 735, 520, 122, SITE)]);
      out.push([790, put(PIC.obj('tent'), 55, 800, 150)], [990, put(PIC.obj('dinghy'), 60, 1000, 120)], [905, put(PIC.obj('crate'), 590, 955, 62)], [570, put(PIC.site('c-wreck'), 905, 960, 130, SITE)], [640, put(PIC.obj('dinghy'), 878, 660, 84)]);
      out.push([400, put(PIC.site('broken-arch'), 1200, 400, 136, SITE)], [640, put(PIC.site('snake-ford'), 1000, 610, 110, SITE)], [900, put(PIC.site('lava-stair'), 1330, 945, 134, SITE)], [450, put(PIC.site('sunken-well'), 1390, 480, 112, SITE)], [700, put(PIC.site('star-pool'), 1920, 640, 130, SITE)], [655, put(PIC.site('echo-pit'), 1285, 655, 104, SITE)], [980, put(PIC.site('thorn-palace'), 1640, 950, 140, SITE)]);
      out.push(...queue([['thunder-toad', 1580, 800], ['stone-ape', 1740, 660], ['glass-moth', 1700, 480], ['rootback-boar', 1420, 650]], 74));
      const shore = (x, y) => inside(A1, x, y + 12) && inside(A1, x, y - 6);
      grow(o, out, -120, 262, 860, 640, 56, 40, 7, 1, (x, y, q) => inside(J1, x, y) && shore(x, y) && jungle(q)); grow(o, out, -80, 640, 800, 1060, 88, 62, 5, 1.1, (x, y, q) => !inside(J1, x, y) && shore(x, y) && beach(q));
      grow(o, out, 930, 310, 1640, 990, 66, 50, 13, .95, (x, y, q) => inside(A2, x, y + 14) && inside(A2, x, y - 8) && (x < 1440 || y < 640 && x < 1500) && far(q));
      const hillY = x => 1120 - 460 * Math.exp(-Math.pow((x - 1860) / 330, 2)), h2 = x => 860 - 475 * Math.exp(-Math.pow((x - 1800) / 250, 2)), h1 = x => 560 - 298 * Math.exp(-Math.pow((x - 1800) / 170, 2));
      grow(o, out, 1500, 290, 2200, 1080, 60, 46, 19, .9, (x, y, q) => (y > h1(x) + 14 && y < 520 || y > h2(x) + 14 || y > hillY(x) + 14) && !(inside(A2, x, y) && y < hillY(x)) && alpine(q));
      return s + rock(955, 690, 1) + rock(900, 330, .8) + paint(out);
    } });

  // ================= phone: 402 x 2260, bottom to top =================
  const TX = [120, 285, 300, 175, 80, 112, 272, 306, 185, 108, 92, 226, 312, 205, 112], TY = [2130, 2012, 1886, 1768, 1650, 1526, 1408, 1284, 1164, 940, 818, 700, 582, 462, 344];
  const B1 = [[-160, 1190], [40, 1100], [220, 1062], [420, 1090], [560, 1180], [560, 2500], [-160, 2500]], G1 = [[-160, 1750], [60, 1720], [230, 1700], [560, 1640], [560, 1200], [400, 1120], [210, 1090], [30, 1130], [-160, 1210]], B2 = [[-160, 640], [560, 640], [560, 930], [400, 990], [230, 1010], [60, 996], [-160, 1000]];
  const tall = build({ w: 402, h: 2260, u: 1, road: 22, sw: 88, bleed: '#6dbbdc', start: [36, 2205], stops: TX.map((x, i) => [x, TY[i]]),
    signs: [[290, 2246], [92, 1330], [298, 870], [92, 520]], boss: { 5: [240, 1590, 108], 8: [78, 1215, 112], 11: [336, 790, 112], 14: [312, 372, 118] }, cloth: [306, 2136, 150], keep: [[222, 2080, 390, 2196], [0, 2170, 80, 2260], [80, 30, 330, 262]],
    draw: o => {
      const out = [], r = rng(17); let s = `<defs><linearGradient id="vgt" x2="0" y2="1"><stop stop-color="#a9dcf0"/><stop offset="1" stop-color="#eaf6ee"/></linearGradient></defs><rect x="-300" y="-500" width="1000" height="700" fill="#a9dcf0"/><rect x="-300" y="0" width="1000" height="202" fill="url(#vgt)"/><rect x="-300" y="200" width="1000" height="2700" fill="#6dbbdc"/>` + cloud(60, 60, .6) + cloud(350, 96, .55) + `<circle cx="352" cy="40" r="24" fill="#ffe28a"/>`;
      s += dome(205, 218, 430, 120, '#4f9150', 900) + dome(205, 310, 640, 210, '#6cab58', 900) + dome(170, 440, 800, 330, '#8cc26a', 900) + land(B2, '#efc58d', '#bd8a55', 14) + dome(230, 545, 700, 300, '#b1d584', 720) + `<path d="M-300 660Q-100 690 60 652T300 666T700 650V790H-300Z" fill="#efc58d"/><path d="M-300 660Q-100 690 60 652T300 666T700 650" fill="none" stroke="${K}" stroke-opacity=".35" stroke-width="2.5"/>`;
      s += land(B1, '#f7e6b4', '#d3b273', 14) + `<path d="${soft(G1)}" fill="#9ccc72" stroke="${K}" stroke-opacity=".3" stroke-width="2.5"/>`;
      for (let i = 0; i < 16; i++) { const x = r() * 380, y = 1026 + r() * 56; if (o.f.clear(x + 16, y, 20)) s += wave(x, y, .8); }
      out.push([240, temple(205, 252, 168)], [1060, put(PIC.obj('dinghy'), 262, 1078, 58)], [2250, put(PIC.obj('dinghy'), 46, 2262, 74)], [2060, put(PIC.obj('tent'), 52, 2062, 88)], [1950, put(PIC.site('c-cliff'), 160, 1950, 92, SITE)], [1700, put(PIC.site('c-road'), 320, 1772, 88, SITE)], [1440, put(PIC.hidden(1, 1), 60, 1440, 92, SITE)], [1500, put(PIC.site('hollow-tree'), 350, 1500, 78, SITE)], [1180, put(PIC.hidden(1, 4), 340, 1186, 84, SITE)]);
      out.push([960, put(PIC.site('broken-arch'), 250, 965, 90, SITE)], [740, put(PIC.site('sunken-well'), 52, 720, 78, SITE)], [600, put(PIC.site('star-pool'), 160, 612, 88, SITE)], [450, put(PIC.site('sky-altar'), 330, 480, 78, SITE)], [905, put(PIC.site('lava-stair'), 196, 868, 76, SITE)]);
      out.push(...queue([['thunder-toad', 236, 610], ['stone-ape', 292, 512], ['glass-moth', 56, 450]], 44));
      grow(o, out, -20, 1110, 430, 1740, 46, 34, 7, .76, (x, y, q) => inside(G1, x, y) && inside(B1, x, y - 6) && jungle(q)); grow(o, out, -20, 1720, 430, 2260, 62, 46, 5, .82, (x, y, q) => !inside(G1, x, y) && beach(q));
      grow(o, out, -20, 660, 430, 1000, 50, 38, 13, .74, (x, y, q) => inside(B2, x, y + 10) && far(q)); grow(o, out, -20, 250, 430, 650, 46, 36, 19, .68, (x, y, q) => (y > 640 - 330 * Math.exp(-Math.pow((x - 205) / 210, 2)) + 10 || y > 430 - 212 * Math.exp(-Math.pow((x - 205) / 120, 2)) + 10) && alpine(q));
      return s + paint(out);
    } });
  return { wide, tall };
})();
