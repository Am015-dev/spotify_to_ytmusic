/* ===== The journey's place: one town on one belt, drawn for the laptop (left to right) and the phone (bottom to top). Scenery only, no words.
   KK_PLACE.wide / .tall go to the journey kit; KK_PLACE.mine(n, colour) is my own little restaurant with the first n gifts.
   Everything stands on a baseline y; what would hide the belt, a stop, a boss or a sign is left out by clear(). ===== */
window.KK_PLACE = (function () {
  const INK = '#4a2a22', r1 = v => Math.round(v * 10) / 10;
  const S = (d, f, x) => `<path d="${d}" fill="${f}"${x || ''}/>`, P = (a, f, x) => S('M' + a.map(p => p.map(r1).join(' ')).join('L') + 'z', f, x),
    R = (x, y, w, h, f, r, x2) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${f}"${r ? ` rx="${r}"` : ''}${x2 || ''}/>`,
    E = (x, y, a, b, f, x2) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${f}"${x2 || ''}/>`,
    L = (d, c, w, x) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x || ''}/>`,
    N = ' stroke="none"', ink = (s, w) => `<g stroke="${INK}" stroke-width="${w || 2}" stroke-linejoin="round">${s}</g>`, at = (x, y, k, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})">${s}</g>`;
  const rng = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), mix = (c, d, t) => { const a = hex(c), b = hex(d); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t) => mix(c, '#3a1f3a', t), lite = (c, t) => mix(c, '#fff6df', t), shade = (x, y, a, b) => E(x, y, a, b, 'rgba(58,31,40,.2)', N);

  /* ---- small things ---- */
  const lantern = (x, y, k, c) => at(x, y, k, E(0, 0, 20, 20, '#ffd98a', N + ' opacity=".28"') + ink(R(-4, -15, 8, 4, INK) + E(0, 0, 10, 12, c || '#e5553a') + R(-4, 11, 8, 3, INK)) + L('M-9.500 -4H9.500M-9.500 4H9.500', '#ffd98a', 1.4));
  const string = (x0, y0, x1, y1, n, sag, cols) => { let s = L(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`, INK, 2); for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1, y = u * u * y0 + 2 * u * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1; s += lantern(x, y + 9, .52, cols[i % cols.length]); } return s; };
  const flags = (x0, y0, x1, y1, n) => { let s = L(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 22} ${x1} ${y1}`, INK, 2); for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = 1 - t, x = u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1, y = u * u * y0 + 2 * u * t * ((y0 + y1) / 2 + 22) + t * t * y1; s += ink(P([[x - 7, y], [x + 7, y], [x, y + 13]], ['#e5553a', '#f2b437', '#2a97a0', '#5aa83c'][i % 4]), 1.4); } return s; };
  const plate = (x, y, k, food) => at(x, y, k, ink(E(0, 3, 17, 6, '#cdb48b') + E(0, 0, 17, 6, '#fffaf0'), 1.6) + ({ egg: ink(E(0, -4, 10, 4.500, '#fffaf0') + S('M-10 -6q10 -8 20 0v3h-20z', '#f7c948') + R(-2.500, -10, 5, 8, '#3a4a3a'), 1.4), roll: ink([-7, 5].map(v => R(v - 5, -10, 10, 9, '#33463a', 2) + E(v, -10, 5, 2.500, '#fffaf0') + E(v, -10, 2, 1, '#ef7d5a', N)).join(''), 1.3), prawn: ink(S('M-10 -2q-2 -10 9 -10q10 1 8 9q-4 -5 -8 -3q-5 1 -9 4z', '#ef7d5a'), 1.4), bun: ink(S('M-9 -1q-2 -11 9 -12q11 1 9 12z', '#fff1d6'), 1.4), custard: ink(P([[-8, -1], [-6, -11], [6, -11], [8, -1]], '#f7c948') + E(0, -11, 6, 2.500, '#9a4f1c'), 1.4) }[food] || ''));

  /* ---- my own place: 420 wide, ground at y = 0. Every stop won adds one thing ---- */
  const CLOTH = ['#33507f', '#b5342a', '#3f7d4c', '#7a4a86'];
  function mine(n, col) {
    const c = CLOTH[col || 0], has = k => n >= k; let s = shade(215, 4, 245, 16), i = '';
    i += R(40, -170, 345, 170, '#f3d9a6') + R(40, -26, 345, 26, '#c78a55') + R(36, -172, 12, 172, '#7a4630') + R(116, -172, 12, 172, '#7a4630') + R(378, -172, 12, 172, '#7a4630');
    i += R(128, -146, 250, 84, '#7b3b2b') + R(128, -146, 250, 30, '#a2543a', 0, N);
    i += R(56, -122, 54, 122, '#5a3024') + R(62, -60, 42, 54, '#8a5236', 3);
    // inside
    i += R(140, -104, 226, 5, '#d99a5b', 2);
    i += [150, 164, 178].map(x => S(`M${x - 6} -112h12l-2 8h-8z`, '#fffaf0')).join('');
    if (has(8)) i += R(192, -128, 40, 24, '#c78a55', 2) + R(195, -125, 34, 18, '#fbeccb', 0, N) + [0, 1, 2].map(k => L(`M196 ${-121 + k * 6}h32`, INK, 1) + [0, 1, 2, 3].map(j => E(200 + j * 6 + k * 3, -121 + k * 6, 2.500, 2.500, '#e5553a', N)).join('')).join('');
    if (has(14)) i += S('M246 -106q-3 -18 14 -18q17 0 14 18z', '#3f7d6c') + L('M273 -114q9 -1 9 -9M247 -112q-9 -2 -6 -10', INK, 3) + E(260, -125, 3, 3, '#f2b437');
    if (has(15)) i += E(322, -124, 19, 19, '#f2b437') + E(322, -124, 12, 12, '#ffd76b') + L('M314 -132q4 -5 9 -5', '#fff6df', 2.5);
    // counter and belt
    i += R(122, -62, 262, 62, '#b5693c') + [0, 1, 2, 3, 4].map(k => L(`M${166 + k * 44} -56V-4`, '#8a4b2c', 2)).join('') + R(114, -72, 278, 12, '#e0a566', 3);
    const b0 = has(13) ? 122 : 232, bw = 386 - b0; i += R(b0, -86, bw, 14, '#4b4651', 7) + L(`M${b0 + 8} -79H${b0 + bw - 8}`, '#8b8494', 3, ' stroke-dasharray="1 9"');
    s += ink(i, 2.4) + plate(256, -89, .95, 'egg') + (has(13) ? plate(150, -89, .85, 'roll') + plate(200, -89, .85, 'prawn') + plate(300, -89, .85, 'bun') : '');
    if (has(6)) s += ink(R(349, -96, 6, 14, '#e6d3b0') + E(352, -97, 20, 5, '#fffaf0') + (has(10) ? S('M338 -100q14 -20 28 0z', '#f4a7b0') : ''), 2);
    // door
    let d = '';
    if (has(2)) d += R(50, -130, 66, 6, '#7a4630', 3) + [0, 1, 2].map(k => S(`M${54 + k * 19.500} -126h18.500v${46 + (k % 2) * 4}q-9 4 -18.500 0z`, c)).join('') + E(83, -104, 10, 8, '#fff6df', N) + E(83, -104, 5, 4, c, N);
    if (has(3)) d += L('M46 -140h-14v8', INK, 3) + S('M22 -112q1 -20 10 -20t10 20z', '#f2b437') + E(32, -110, 3.500, 3.500, INK);
    if (has(16)) d += P([[96, -20], [120, -20], [116, 0], [100, 0]], '#d9694a') + [[-8, -8], [0, -14], [8, -8], [-3, -4], [5, -3]].map(q => E(108 + q[0], -24 + q[1], 8, 8, '#5aa83c')).join('');
    s += ink(d, 2.2);
    // seats: my one stool, the crate, the bench
    const stool = (x, f) => S(`M${x - 11} 8L${x - 7} -28M${x + 11} 8L${x + 7} -28`, 'none', ' stroke-width="4"') + E(x, -30, 15, 6, f);
    let t = stool(170, '#e5553a');
    if (has(1)) t += R(196, -22, 34, 30, '#d9a05e') + L('M196 -12h34M196 -2h34M202 -22v30M224 -22v30', INK, 1.8);
    if (has(5)) t += R(250, -24, 100, 9, '#2a97a0', 4) + R(250, -46, 100, 14, '#2a97a0', 4) + L('M262 -15V8M338 -15V8M262 -32v8M338 -32v8', INK, 4);
    if (has(10)) t += R(396, -66, 62, 72, '#c78a55', 3) + R(400, -62, 54, 38, '#d9f0f2', 2) + E(414, -30, 9, 4, '#f4a7b0') + E(438, -30, 9, 4, '#f7c948') + L('M400 -42h54', INK, 1.6);
    if (has(12)) t += L('M-40 8V-24M-4 8V-24', INK, 4) + S('M-56 -34h70l4 24q-12 6 -20 0t-20 0t-20 0t-18 0z', '#fffaf0') + E(-21, -34, 35, 8, '#fffaf0') + L('M-52 -16h64', c, 3);
    s += ink(t, 2.2) + (has(12) ? plate(-21, -36, .8, 'custard') : '');
    // roof: a patched cloth on two sticks, later a real one
    let u = '';
    if (has(19)) { u += S('M-2 -166Q40 -176 62 -226H366Q388 -176 430 -166L424 -156H4z', '#2f6470') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => L(`M${76 + k * 34.500} -224Q${70 + k * 35.500} -186 ${38 + k * 44} -160`, '#234c56', 2.5)).join('') + R(56, -236, 316, 13, '#3f8290', 6) + P([[372, -168], [404, -162], [398, -186], [376, -194]], '#e58f6b') + L('M376 -170l22 -18', INK, 2); }
    else u += S('M18 -166L52 -204Q130 -192 214 -206T376 -200L408 -166Q360 -158 312 -166T214 -164T112 -166T18 -166z', '#e8c98f') + R(120, -196, 34, 24, '#d9694a', 2) + P([[262, -198], [300, -194], [294, -172], [258, -176]], '#7fb0a8') + L('M124 -192l6 0M124 -184l6 0M266 -192l6 1', INK, 2);
    if (has(18)) u += R(326, has(19) ? -262 : -226, 8, 28, '#5d5470') + S(`M308 ${has(19) ? -262 : -226}h44l-7 -20h-30z`, '#ffe39a');
    if (has(17)) u += R(300, -160, 78, 13, '#8a5236', 2) + [0, 1, 2, 3, 4, 5].map(k => E(308 + k * 12.500, -164 - (k % 2) * 4, 6.500, 6.500, ['#f4a7b0', '#ffd76b', '#fffaf0'][k % 3])).join('');
    s += ink(u, 2.4);
    if (has(9)) s += string(130, -156, 292, -156, 6, 8, ['#ffd98a', '#f2b437']);
    if (has(7)) s += ink(L('M48 -150Q80 -112 116 -152M54 -144l52 -4M60 -136l44 -2M66 -150l14 22M100 -150l-16 22', '#8a7a5e', 1.8) + E(62, -140, 5, 5, '#7cc0c8') + E(84, -130, 6, 6, '#5fa8a0') + E(104, -142, 5, 5, '#7cc0c8'), 1.6);
    if (has(4)) s += lantern(14, -134, 1.25, '#e5553a');
    if (has(11)) s += ink(R(462, -186, 6, 192, '#7a4630'), 2) + flags(392, -170, 464, -182, 5);
    // the name
    if (has(20)) s += ink(R(138, -214, 154, 46, '#fff1cf', 6) + R(144, -208, 142, 34, '#fffaf0', 3), 3) + `<text x="215" y="-181" text-anchor="middle" font-size="30" font-weight="800" fill="#a32c1c" font-family="inherit">Nearly</text>`;
    return s;
  }

  /* ---- houses of the town ---- */
  const lit = (x, y, w, h) => R(x, y, w, h, '#ffdf95', 1.5) + L(`M${r1(x + w / 2)} ${r1(y)}v${r1(h)}M${r1(x)} ${r1(y + h / 2)}h${r1(w)}`, INK, 1.3);
  const roof = (x, y, w, h, c) => S(`M${r1(x - 9)} ${r1(y + 2)}Q${r1(x + 4)} ${r1(y - h * .3)} ${r1(x + 9)} ${r1(y - h)}H${r1(x + w - 9)}Q${r1(x + w - 4)} ${r1(y - h * .3)} ${r1(x + w + 9)} ${r1(y + 2)}z`, c) + R(x + 5, y - h - 4, w - 10, 5, dark(c, .2), 2);
  function house(x, y, w, h, c, o) {   // a wooden town house: tiled roof, lit windows, a curtain or an awning over the door
    let s = R(x, y - h, w, h, c) + R(x, y - 6, w, 6, dark(c, .4)), g = '';
    if (o.floor) { const m = Math.max(2, Math.round(w / 26)); for (let i = 0; i < m; i++) g += lit(x + w / m * i + w / m * .2, y - h + 9, w / m * .6, 15); g += roof(x - 1, y - h * .5, w + 2, 8, o.roof); }
    g += R(x + w * .12, y - 30, w * .3, 30, dark(c, .55)) + (o.cloth ? [0, 1, 2].map(i => R(x + w * (.1 + i * .115), y - 32, w * .11, 13, o.cloth)).join('') : '') + lit(x + w * .54, y - 27, w * .32, 14);
    s += g + roof(x, y - h, w, o.rh || 17, o.roof);
    return shade(x + w / 2 + 5, y + 2, w * .62, 6) + ink(s, 1.8) + (o.lamp ? lantern(x + w + 2, y - h + 19, .62, o.lamp) : '');
  }
  function stall(x, y, w, c, d) {   // a market stall: striped awning, lamp light, dishes on the board
    let s = shade(x + w / 2, y + 2, w * .6, 6) + ink(R(x + 3, y - 46, 4, 46, '#7a4630') + R(x + w - 7, y - 46, 4, 46, '#7a4630') + R(x + 5, y - 42, w - 10, 24, '#ffd98a', 0, N) + R(x, y - 20, w, 20, '#a9603a') + R(x - 2, y - 24, w + 4, 6, '#e0a566', 2), 1.8), n = 5, g = (w + 10) / n, a = '';
    for (let i = 0; i < n; i++) a += S(`M${r1(x - 5 + i * g)} ${y - 60}h${r1(g)}v14a${r1(g / 2)} 6 0 0 1 ${r1(-g)} 0z`, i % 2 ? '#fffaf0' : c);
    return s + ink(a, 1.6) + plate(x + w * .3, y - 26, .5, d) + plate(x + w * .68, y - 26, .5, d === 'bun' ? 'roll' : 'bun') + lantern(x + w / 2, y - 38, .4, '#ffd98a');
  }
  const tree = (x, y, k, c) => shade(x + 4 * k, y + 1, 16 * k, 5 * k) + ink(R(x - 3 * k, y - 16 * k, 6 * k, 16 * k, '#7a4630') + S(`M${r1(x - 16 * k)} ${r1(y - 18 * k)}q${-8 * k} ${-16 * k} ${8 * k} ${-20 * k}q${8 * k} ${-14 * k} ${18 * k} ${-2 * k}q${14 * k} ${6 * k} ${5 * k} ${20 * k}q${-14 * k} ${9 * k} ${-31 * k} ${2 * k}z`, c || '#5f9a55'), 1.7) + E(x - 3 * k, y - 32 * k, 7 * k, 5 * k, lite(c || '#5f9a55', .3), N);
  const pine = (x, y, k, c) => shade(x + 4 * k, y + 1, 15 * k, 4 * k) + ink(R(x - 2.500 * k, y - 14 * k, 5 * k, 14 * k, '#7a4630') + [[17, 10], [13, 24], [9, 37]].map(q => S(`M${r1(x - q[0] * k)} ${r1(y - q[1] * k)}Q${r1(x - q[0] * .4 * k)} ${r1(y - (q[1] + 6) * k)} ${r1(x)} ${r1(y - (q[1] + 21) * k)}Q${r1(x + q[0] * .4 * k)} ${r1(y - (q[1] + 6) * k)} ${r1(x + q[0] * k)} ${r1(y - q[1] * k)}Q${r1(x)} ${r1(y - (q[1] - 6) * k)} ${r1(x - q[0] * k)} ${r1(y - q[1] * k)}z`, c || '#3f7d5c')).join(''), 1.7);
  const boat = (x, y, k, c) => at(x, y, k, E(0, 5, 46, 7, 'rgba(30,50,90,.25)', N) + ink(S('M-42 -12Q0 -2 46 -16L32 4Q0 10 -30 4z', c) + R(-12, -36, 28, 28, '#f3d9a6') + S('M-18 -34q20 -14 40 0z', '#7a4630') + lit(-5, -28, 14, 11)) + lantern(30, -26, .5, '#e5553a'));
  const sail = (x, y, k) => at(x, y, k, E(0, 4, 24, 5, 'rgba(30,50,90,.25)', N) + ink(S('M-22 -8Q0 -2 24 -10L14 4H-14z', '#b5693c') + S('M0 -56Q24 -34 18 -13H0z', '#fff1cf') + S('M-3 -46Q-20 -28 -15 -13H-3z', '#e5553a')));
  const crate = (x, y, k, f) => at(x, y, k, ink(R(-17, -20, 34, 20, '#d9a05e') + L('M-17 -10h34', INK, 1.6) + (f ? [-9, 0, 9].map(v => S(`M${v - 6} -21q6 -8 12 0q-6 5 -12 0z`, f)).join('') : '')));
  const wave = (x, y) => L(`M${r1(x)} ${r1(y)}q7 -5 14 0t14 0`, '#ffe9c4', 2.4, ' opacity=".6"');
  const light = (x, y, k) => at(x, y, k, E(0, 4, 40, 10, '#8a7a72') + E(0, 0, 36, 9, '#b8a696') + ink([0, 1, 2, 3].map(i => P([[-19 + i * 2.500, -4 - i * 24], [19 - i * 2.500, -4 - i * 24], [16.500 - i * 2.500, -28 - i * 24], [-16.500 + i * 2.500, -28 - i * 24]], i % 2 ? '#fffaf0' : '#d8472c')).join('') + R(-13, -106, 26, 6, '#4b4651') + R(-8, -122, 16, 16, '#ffe39a') + P([[-12, -121], [12, -121], [0, -137]], '#d8472c')) + P([[8, -118], [150, -160], [150, -88]], '#ffe39a', ' opacity=".22"'));
  const steps = (x, y, k) => at(x, y, k, ink([0, 1, 2, 3].map(i => R(-26 + i * 3, -8 - i * 8, 52 - i * 6, 8, i % 2 ? '#cbbfae' : '#b8ab9a', 1)).join(''), 1.5));
  const bamboo = (x, y, k) => at(x, y, k, ink([-10, 0, 9].map((v, i) => R(v - 2.500, -58 - i * 7, 5, 58 + i * 7, ['#7fae55', '#93bd63', '#6d9e4b'][i], 2)).join('') + [[-10, -50], [0, -62], [9, -68], [2, -38]].map(q => S(`M${q[0]} ${q[1]}q12 -8 20 2q-12 4 -20 -2zM${q[0]} ${q[1]}q-12 -7 -18 3q11 3 18 -3z`, '#6d9e4b')).join(''), 1.3));
  /* the tunnel with the parsley knife: the back under the belt, the front over it */
  const tunnel = (x, y, k, front) => at(x, y, k, front ? ink(S('M-78 34V-34Q-78 -108 0 -108T78 -34V34H50V-28Q50 -74 0 -74T-50 -28V34z', '#a99c92') + [[-64, 6], [-64, -28], [-54, -62], [-28, -88], [0, -96], [28, -88], [54, -62], [64, -28], [64, 6]].map(q => E(q[0], q[1], 9, 8, '#c4b8aa')).join(''), 2.4) + [-58, -30, 30, 60].map(v => ink([0, 7, -7].map(q => E(v + q, -104 + Math.abs(v) * .5 + Math.abs(q) * .4, 7, 7, '#5aa83c')).join(''), 1.4)).join('') : ink(S('M-50 34V-28Q-50 -74 0 -74T50 -28V34z', '#33222c'), 2) + ink(P([[-30, -66], [30, -66], [30, -50], [-30, -44]], '#dfe6ea'), 1.8));
  /* the famous Counter: small, quiet, one seat */
  const counter = (x, y, k) => at(x, y, k, shade(4, 4, 104, 14) + ink(R(-86, -84, 172, 84, '#f3e3c0') + R(-92, -8, 184, 12, '#8a7a72') + R(-56, -62, 112, 54, '#8a3a2c') + R(-56, -62, 112, 16, '#b5543a', 0, N) + R(-62, -30, 124, 8, '#e0a566', 2) + R(-62, -22, 124, 20, '#a9603a') + S('M-128 -78Q-92 -90 -74 -138H74Q92 -90 128 -78L118 -70H-118z', '#4a3f63') + [-3, -2, -1, 0, 1, 2, 3].map(i => L(`M${i * 20} -136Q${i * 23} -100 ${i * 31} -74`, '#362d4c', 2)).join('') + R(-80, -147, 160, 12, '#63567f', 5) + E(0, -4, 11, 4, '#e5553a') + L('M-6 -2V10M6 -2V10', INK, 3), 2.4) + lantern(-74, -52, .9, '#ffd98a') + lantern(74, -52, .9, '#ffd98a') + plate(0, -33, .8, 'egg'));

  /* ---- what must stay free ---- */
  function field(o) {
    const p = [o.start].concat(o.stops), pts = [], free = o.free;
    for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, c1 = [0, 1].map(k => b[k] + (c[k] - a[k]) / 6), c2 = [0, 1].map(k => c[k] - (d[k] - b[k]) / 6); for (let t = 0; t < 1; t += .05) { const u = 1 - t; pts.push([0, 1].map(k => u * u * u * b[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * c[k])); } }
    const zones = o.stops.map(s => [s[0] - free * 1.15, s[1] - free * 1.25, s[0] + free * 1.15, s[1] + free * 1.25]).concat(Object.values(o.boss).map(b => [b[0] - b[2] * .5, b[1] - b[2] * .9, b[0] + b[2] * .5, b[1] + 10]), o.signs.map(s => [s[0] - (o.wide ? 125 : 95), s[1] - 46, s[0] + (o.wide ? 125 : 95), s[1] + 8]), o.keep || []);
    const near = (x0, y0, x1, y1, m) => pts.some(q => q[0] > x0 - m && q[0] < x1 + m && q[1] > y0 - m && q[1] < y1 + m);
    return { pts, clear: (x0, y0, x1, y1, m) => !near(x0, y0, x1, y1, m == null ? o.pave : m) && !zones.some(z => x0 < z[2] && x1 > z[0] && y0 < z[3] && y1 > z[1]) };
  }
  function lots(o, b, step, row, seed, make) { const r = rng(seed), out = []; let n = 0; for (let y = b[1]; y <= b[3]; y += row, n++) for (let x = b[0] + (n % 2) * step * .45; x < b[2]; x += step) { const X = x + (r() - .5) * step * .2, Y = y + (r() - .5) * row * .2; for (const t of make(X, Y, [r(), r(), r()])) if (o.f.clear(t.x - 3, t.y - t.h, t.x + t.w + 3, t.y + 5)) { out.push([t.y, t.s]); break; } } return out; }
  /* little lamp posts beside the belt */
  const posts = (o, a, b, c) => { const p = o.f.pts, out = []; for (let i = a; i < b && i < p.length - 1; i += 9) for (const d of [1, -1]) { const q = p[i], n = p[i + 1], l = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1, m = (o.pave + 24) * d, x = q[0] - (n[1] - q[1]) / l * m, y = q[1] + (n[0] - q[0]) / l * m + 14; if (o.f.clear(x - 7, y - 40, x + 7, y, o.pave - 8)) { out.push([y, shade(x + 2, y, 8, 3) + ink(R(x - 2, y - 30, 4, 30, '#7a4630'), 1.4) + lantern(x, y - 36, .62, c)]); break; } } return out; };
  const paint = a => a.sort((p, q) => p[0] - q[0]).map(p => '<g class="t3">' + p[1] + '</g>').join('');   // t3: one thing each, for map3d.js
  const WALL = ['#e8b98a', '#f3d9a6', '#d99a72', '#f0c98a', '#dcae96'], TILE = ['#5b4a6e', '#8a4038', '#3f6f78', '#6b4a3a'], CL = ['#33507f', '#b5342a', '#3f7d4c', '#c9861a'];
  const town = big => (x, y, q) => { const w = 54 + q[1] * 22, c = WALL[Math.floor(q[0] * 5)], o = { roof: TILE[Math.floor(q[2] * 4)], cloth: CL[Math.floor(q[1] * 4)], lamp: q[2] > .45 ? '#e5553a' : null }, mk = (h, f) => ({ x, y, w: w + 10, h: h + 26, s: house(x, y, w, h, c, Object.assign({ floor: f }, o)) }); return [big && q[0] > .3 ? mk(72, 1) : mk(44, 0), mk(44, 0), { x: x + 8, y, w: 36, h: 44, s: tree(x + 26, y, 1, q[0] > .6 ? '#e08a4a' : null) }, { x: x + 10, y, w: 22, h: 28, s: tree(x + 21, y, .62) }]; };
  const FOOD = ['bun', 'roll', 'prawn', 'custard', 'egg'];
  const market = (x, y, q) => { const w = 58 + q[1] * 12, a = AW[Math.floor(q[0] * 5)]; return [{ x: x - 5, y, w: w + 10, h: 64, s: stall(x, y, w, a, FOOD[Math.floor(q[2] * 5)]) }, { x: x + 4, y, w: 36, h: 24, s: crate(x + 22, y, .9, ['#ef7d5a', '#7fae55', '#f2b437'][Math.floor(q[2] * 3)]) }, { x, y: y + 6, w: 24, h: 50, s: shade(x + 14, y + 4, 8, 3) + ink(R(x + 10, y - 28, 4, 32, '#7a4630'), 1.4) + lantern(x + 12, y - 34, .7, a) }]; };
  const AW = ['#d8472c', '#2f8f86', '#c9861a', '#7a4a86', '#3a6fae'];
  const wood = (x, y, q) => [q[2] > .35 ? { x: x + 4, y, w: 36, h: 60, s: pine(x + 22, y, 1 + q[1] * .15, q[0] > .5 ? '#3f7d5c' : '#4f8f63') } : { x: x + 2, y, w: 44, h: 80, s: bamboo(x + 24, y, 1) }, { x: x + 8, y, w: 24, h: 40, s: pine(x + 20, y, .7) }];
  const sky = (id, stops) => `<linearGradient id="${id}" x1="0" x2="${id === 'kkw' ? 1 : 0}" y1="${id === 'kkw' ? 0 : 1}" y2="0">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient>`;
  const cloud = (x, y, k, c) => E(x, y, 60 * k, 11 * k, c, N) + E(x + 26 * k, y - 9 * k, 34 * k, 9 * k, c, N);
  function build(o) { o.f = field(o); let memo = null; o.under = () => (memo || (memo = o.draw(o))) + at(o.me[0], o.me[1], o.me[2], mine(api.gifts(), api.colour())); o.over = () => o.front(o); return o; }

  /* ================= laptop: 2048 x 1000. The evening goes from left to right: gold, sunset, night, first light ================= */
  const wide = () => build({
    wide: 1, w: 2048, h: 1000, u: 1.15, free: 46, pave: 34, bleed: '#d9b483', start: [452, 828], me: [76, 905, .98],
    stops: [[592, 866], [622, 742], [470, 640], [250, 560], [130, 420], [330, 372], [500, 470], [660, 580], [800, 700], [930, 560], [860, 400], [1010, 300], [1180, 380], [1130, 540], [1230, 690], [1490, 760], [1650, 650], [1796, 758], [1912, 566], [1720, 420]],
    signs: [[330, 975], [600, 318], [1080, 210], [1720, 965]],
    boss: { 4: [78, 384, 128], 9: [1010, 520, 130], 14: [1150, 762, 132], 19: [1620, 372, 136] },
    keep: [[10, 650, 560, 915], [1280, 590, 1440, 850], [1660, 130, 1980, 350]],
    front: () => tunnel(1362, 742, 1.02, true),
    draw: o => {
      const f = o.f, out = [], B = -700, Z = 2748; let s = sky('kkw', [[0, '#f7c98a'], [.32, '#f2a184'], [.5, '#8d6a9e'], [.68, '#5a5688'], [.86, '#8f86b4'], [1, '#f0b9a0']]) + R(B, -700, Z - B, 960, 'url(#kkw)') + E(300, 60, 52, 52, '#ffe9b0', N) + E(1120, 70, 34, 34, '#fff6df', N);
      [[120, 120, 1.1, '#fbdcab'], [560, 80, 1, '#f9c3a4'], [800, 140, .8, '#c895b0'], [1420, 90, 1, '#8782b0'], [1950, 70, 1.1, '#f6d0bb']].forEach(c => s += cloud(...c));
      const r = rng(41); for (let i = 0; i < 46; i++) s += E(900 + r() * 760, -40 + r() * 190, 1.8, 1.8, '#fff6df', N);
      // far hills
      s += S('M-700 230Q-300 120 60 210T520 190T900 226T1300 180T1700 120T2100 150T2748 110V400H-700z', '#a77a8c') + S('M-700 262Q-200 190 200 252T760 236T1240 250T1660 190T2748 170V500H-700z', '#7d6388');
      // street quarter (left), water (middle), market quay, hill
      s += R(B, 246, Z - B, 1500, '#5f8fae') + S('M400 246H1000V640Q800 700 720 900V1700H400z', '#7a9fb4', ' opacity=".55"');
      const land = 'M-700 238H150Q300 250 420 290Q470 330 560 350Q640 380 590 440Q640 520 720 560Q770 620 730 680Q800 740 860 790Q880 840 800 880Q760 930 780 1700H-700z';
      s += S(land, '#a86f4a', ' transform="translate(6 20)"') + S(land, '#e2bd88') + S('M-700 300Q0 280 300 310Q440 340 520 420Q480 520 560 640Q700 760 640 1000V1700H-700z', '#ebca98');
      const quay = 'M960 236H1400Q1370 330 1400 440Q1370 560 1340 640Q1380 760 1330 860Q1360 960 1330 1700H1040Q1070 940 1010 860Q1060 800 1040 700Q960 640 830 640Q760 560 780 440Q760 350 880 320Q930 290 960 236z';
      s += S(quay, '#4c3a5a', ' transform="translate(4 24)"') + S(quay, '#8b6f8c') + S('M1000 260H1370Q1330 420 1350 620Q1310 760 1300 1700H1090Q1100 900 1080 760Q1080 640 960 600Q850 560 850 450Q860 380 960 340z', '#9d809a');
      s += S('M1370 236Q1500 200 1660 220T2100 190T2748 210V1700H1330Q1370 960 1340 860Q1390 760 1350 640Q1380 520 1400 440z', '#5f8a66') + [['M1400 840Q1560 800 1740 830T2100 800T2748 830V1700H1350z', '#79a372'], ['M1420 610Q1600 560 1800 600T2748 560V640Q2100 620 1850 660T1410 660z', '#6f9a6c'], ['M1440 400Q1600 340 1800 372T2748 340V410Q2100 390 1850 430T1430 450z', '#7da678']].map(q => S(q[0], q[1])).join('');
      // piers and water life
      s += ink(R(560, 452, 150, 16, '#b5804f', 2) + R(700, 556, 170, 16, '#b5804f', 2) + R(690, 786, 220, 18, '#b5804f', 2) + [580, 620, 660, 720, 780, 840, 710, 760, 810, 870].map((x, i) => R(x, i < 3 ? 468 : i < 6 ? 572 : 804, 7, 18, '#7a4630')).join(''), 1.8);
      const w = rng(9); for (let i = 0; i < 90; i++) { const x = 440 + w() * 620, y = 270 + w() * 720; if (f.clear(x - 4, y - 6, x + 32, y + 6, 60) && x > 560 && x < 1000 && (y < 330 || y > 420)) s += wave(x, y); }
      // things that stand
      const SH = [[290, 400], [350, 545], [440, 585], [560, 700], [680, 715], [790, 840], [880, 790], [1100, 770]], shore = y => { const i = Math.max(1, SH.findIndex(q => q[0] >= y)), a = SH[i - 1], b = SH[i]; return a[1] + (b[1] - a[1]) * Math.max(0, (y - a[0]) / (b[0] - a[0])); };
      out.push(...lots(o, [B, 300, 760, 1090], 74, 62, 5, (x, y, q) => x + 74 > shore(y) ? [] : town(1)(x, y, q)));
      out.push(...lots(o, [870, 296, 1330, 1090], 70, 58, 23, (x, y, q) => (y > 640 && x < 1070) || (x < 930 && y < 360) ? [] : market(x, y, q)));
      out.push(...lots(o, [1410, 262, Z, 1010], 58, 62, 31, wood), ...posts(o, 4, 200, '#e5553a'), ...posts(o, 205, 300, '#f2b437'), ...posts(o, 325, 400, '#ffd98a'));
      out.push([360, boat(640, 372, 1, '#c9566a')], [905, boat(930, 905, 1.15, '#2f8f86')], [300, sail(760, 306, 1)], [420, sail(700, 436, .7)], [960, sail(860, 975, .9)], [290, light(890, 292, .8)]);
      [[600, 800, '#ef7d5a'], [640, 806, '#8fb7c9'], [700, 690, '#ef7d5a'], [600, 452, '#8fb7c9'], [860, 788, '#ef7d5a']].forEach(q => { if (f.clear(q[0] - 18, q[1] - 28, q[0] + 18, q[1])) out.push([q[1], crate(q[0], q[1], .9, q[2])]); });
      out.push([330, counter(1820, 338, 1.18)], [343, steps(1820, 382, 1)], [744, tunnel(1362, 742, 1.02, false)]);
      out.push([10000, string(905, 262, 1130, 246, 8, 16, ['#ffd98a', '#e5553a']) + string(1130, 246, 1360, 272, 8, 16, ['#ffd98a', '#e5553a'])]);
      return s + paint(out);
    }
  });

  /* ================= phone: 402 x 2760, bottom to top ================= */
  const TX = [350, 262, 118, 82, 232, 322, 236, 92, 120, 262, 318, 194, 78, 150, 292, 240, 96, 142, 304, 214], TY = [2566, 2425, 2280, 2155, 2060, 1935, 1815, 1735, 1600, 1500, 1370, 1290, 1175, 1050, 960, 760, 655, 520, 425, 285];
  const tall = () => build({
    wide: 0, w: 402, h: 2760, u: 1, free: 40, pave: 26, bleed: '#d9b483', start: [280, 2651], me: [40, 2700, .62], stops: TX.map((x, i) => [x, TY[i]]),
    signs: [[106, 2490], [92, 1990], [312, 1258], [300, 610]], boss: { 4: [332, 2084, 116], 9: [120, 1470, 112], 14: [172, 938, 118], 19: [84, 300, 120] },
    keep: [[0, 2500, 330, 2760], [150, 790, 402, 900], [90, 40, 330, 215]],
    front: () => tunnel(276, 860, .72, true),
    draw: o => {
      const f = o.f, out = [], B = -400, Z = 802; let s = sky('kkt', [[0, '#8f86b4'], [1, '#f6c3a4']]) + R(B, -700, Z - B, 900, 'url(#kkt)') + E(330, 34, 24, 24, '#fff6df', N) + cloud(70, 60, .8, '#f9dcc8') + cloud(330, 100, .7, '#e8bcb8');
      s += S('M-400 140Q-100 60 120 130T402 110T802 120V400H-400z', '#8a7598') + S('M-400 190Q-60 150 140 196T802 170V960H-400z', '#5f8a66') + [[700, '#79a372'], [560, '#6f9a6c'], [380, '#7da678']].map(q => S(`M-400 ${q[0]}Q-60 ${q[0] - 34} 140 ${q[0]}T802 ${q[0] - 12}V${q[0] + 90}Q300 ${q[0] + 60} 100 ${q[0] + 92}T-400 ${q[0] + 80}z`, q[1])).join('');
      s += S('M-400 900Q-60 870 180 902T802 884V1560H-400z', '#8b6f8c') + S('M-400 930Q-60 900 180 932T802 914V1500H-400z', '#9d809a');
      s += R(B, 1500, Z - B, 700, '#5f8fae') + S('M-400 1470Q-100 1520 120 1476T420 1500T802 1480V1540Q500 1556 330 1530T-400 1546z', '#4c3a5a') + S('M-400 1450Q-100 1500 120 1456T420 1480T802 1460V1514Q500 1534 330 1508T-400 1524z', '#9d809a');
      s += S('M-400 2010Q-100 1970 90 2006T330 1990T802 2010V3600H-400z', '#a86f4a', ' transform="translate(0 -8)"') + S('M-400 2020Q-100 1984 90 2018T330 2004T802 2020V3600H-400z', '#e2bd88') + S('M-400 2100Q-60 2070 160 2104T802 2090V3600H-400z', '#ebca98');
      s += ink(R(250, 1946, 170, 16, '#b5804f', 2) + R(-20, 1748, 150, 16, '#b5804f', 2) + R(60, 1614, 130, 14, '#b5804f', 2) + [270, 320, 370].map(x => R(x, 1962, 7, 18, '#7a4630')).join('') + [10, 60, 110].map(x => R(x, 1764, 7, 18, '#7a4630')).join('') + [74, 164].map(x => R(x, 1628, 7, 16, '#7a4630')).join(''), 1.8);
      const w = rng(9); for (let i = 0; i < 90; i++) { const x = -10 + w() * 400, y = 1555 + w() * 420; if (f.clear(x - 4, y - 6, x + 32, y + 6, 48)) s += wave(x, y); }
      out.push(...lots(o, [-60, 2070, 440, 2560], 70, 70, 5, town(1)), ...lots(o, [-50, 980, 440, 1450], 70, 58, 23, market), ...lots(o, [-60, 250, 440, 880], 54, 58, 31, wood), ...posts(o, 24, 120, '#e5553a'), ...posts(o, 205, 300, '#f2b437'), ...posts(o, 325, 400, '#ffd98a'));
      out.push([1880, boat(110, 1880, .9, '#c9566a')], [1700, boat(330, 1712, .85, '#2f8f86')], [1640, sail(300, 1625, .8)], [1840, sail(30, 1850, .7)], [1680, light(368, 1660, .62)], [1746, crate(24, 1747, .8, '#ef7d5a') + crate(52, 1748, .8, '#8fb7c9')]);
      out.push([205, counter(210, 200, .92)], [214, steps(214, 236, .9)], [862, tunnel(276, 860, .72, false)]);
      out.push([10000, string(-10, 1120, 402, 1110, 9, 20, ['#ffd98a', '#e5553a'])]);
      return s + paint(out);
    }
  });
  const memo = {}, api = { gifts: () => 0, colour: () => 0, mine, plate, lantern, string, flags, house, stall, tree, pine, bamboo, boat, sail, crate, light, steps, tunnel, counter, cloud, wave, sky, ink, at, S, P, R, E, L, N, INK, CLOTH, rng, get wide() { return memo.w || (memo.w = wide()); }, get tall() { return memo.t || (memo.t = tall()); } };
  return api;
})();
