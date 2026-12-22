/* ===== The people of the journey as standing cut-outs, drawn after their painted portraits (media/camp-*.webp), and the things they hold.
   KK_FIG.svg(id, {mood, pose, hold}) -> SVG string, viewBox -30 -10 280 340 (28 -10 164 340 when it only stands), feet at y = 322 · KK_FIG.src(id, o) -> the same as an image address
   KK_FIG.head(id) -> a round portrait · KK_FIG.stage(id), KK_FIG.things(name) -> the same for the story stage · KK_FIG.thing(name) -> SVG in a 100 x 100 box (hand at 50, 60) · KK_FIG.ar = width / height of the standing one ===== */
window.KK_FIG = (function () {
  const INK = '#4a2a22', S = (d, f, x) => `<path d="${d}" fill="${f}"${x || ''}/>`, L = (d, w, c) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 3}" stroke-linecap="round"/>`,
    E = (x, y, a, b, f, x2) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${x2 || ''}/>`, R = (x, y, w, h, f, r, x2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r || 0}"${x2 || ''}/>`, N = ' stroke="none"';
  // k: height, w: body width, skin, top, sleeve, apron, legs, shoe
  const WHO = {
    mina: { k: 1, w: 74, skin: '#f4cba6', top: '#b3562f', apron: '#f6ead0', legs: '#4a3d57', shoe: '#7a4630' },
    suzu: { k: .97, w: 78, skin: '#efc7a2', top: '#33456f', apron: '#8b8f9c', legs: '#2a385a', shoe: '#c78a55', robe: 1 },
    pip: { k: .8, w: 72, skin: '#fbd6b4', top: '#fffaf0', apron: '#e5553a', legs: '#4f6f9a', shoe: '#a9603a', check: 1 },
    kofi: { k: 1.07, w: 78, skin: '#8a5534', top: '#7d8148', apron: '#e9d3a6', legs: '#4a4a5c', shoe: '#33222c' },
    odile: { k: 1, w: 100, skin: '#f7cfae', top: '#fffaf0', apron: null, legs: '#5d5470', shoe: '#33222c', coat: 1 },
    taro: { k: 1.05, w: 76, skin: '#f0c49c', top: '#2f3d56', apron: '#f1e2c2', legs: '#3a3a48', shoe: '#7a4630', towel: 1 },
    ume: { k: .82, w: 80, skin: '#f3cdaa', top: '#8a5a92', apron: null, legs: '#5a4668', shoe: '#c78a55', robe: 1 }
  };
  WHO.you = WHO.mina;
  // ---- head, centre (110, 84), about 84 wide; back = behind the face
  const HAIR = {
    mina: { back: S('M64 84Q58 34 110 32T156 84Q160 118 150 128H70Q60 118 64 84z', '#2c2430') + [[66, -1], [154, 1]].map(q => [0, 1, 2, 3].map(i => E(q[0] + q[1] * (2 + i), 124 + i * 15, 9.500 - i, 9.500, '#2c2430')).join('') + R(q[0] - 5 + q[1] * 5, 176, 10, 6, '#d8472c', 2)).join(''),
      front: S('M69 78Q74 48 110 46T151 78Q136 62 122 60Q100 74 69 78z', '#2c2430') + S('M66 66Q74 34 110 32T154 66Q136 46 110 46T66 66z', '#c5362a') + [[80, 50], [96, 41], [114, 39], [131, 44], [143, 54]].map(q => E(q[0], q[1], 2.600, 2.600, '#ffd76b', N)).join('') },
    suzu: { back: E(110, 26, 21, 17, '#8d8792') + L('M84 12L136 34M136 10L88 36', 4, '#8a4b2c') + S('M66 86Q60 38 110 36T154 86Q156 104 146 110H74Q64 104 66 86z', '#8d8792'), front: S('M68 82Q70 46 110 44T152 82Q146 62 118 56Q92 60 68 82z', '#a39da8') + L('M96 48Q82 56 76 70M124 48Q140 56 145 70', 2, '#6f6876') },
    pip: { back: S('M66 88Q58 108 68 118Q80 112 78 96zM154 88Q162 108 152 118Q140 112 142 96z', '#c9683a') + S('M68 76H152V98H68z', '#c9683a'), front: S('M68 78Q76 88 84 74Q92 88 102 74Q112 86 122 74Q132 88 152 78L150 62H70z', '#d9783f') + S('M66 68Q66 30 110 30T154 68z', '#4f9a4c') + S('M62 72Q64 60 104 60T176 74Q172 80 150 76T62 72z', '#3f7d3f') + E(110, 30, 5, 4, '#3f7d3f') },
    kofi: { back: S('M70 70H150V96H70z', '#2c2024'), front: S('M66 66Q66 28 110 28T154 66z', '#cdb58a') + S('M44 72Q48 58 116 58T156 70Q150 76 128 74T44 72z', '#b2996d') + E(110, 28, 5, 4, '#b2996d') + L('M110 30V56M88 34Q82 44 82 58M132 34Q138 44 138 58', 1.600) },
    odile: { back: S('M66 88Q60 56 110 54T154 88Q160 108 148 114H72Q60 108 66 88z', '#7a4a30'), front: S('M70 74Q80 60 110 60T150 74L150 58H70z', '#7a4a30') + S('M72 60V36Q48 30 58 8Q74 -10 92 0Q110 -16 130 0Q152 -8 162 10Q170 32 148 36V60Q110 50 72 60z', '#fffaf0') + L('M92 24V48M110 20V46M128 24V48', 2, '#d9c9ae') },
    taro: { back: S('M68 84L58 56L70 58L64 34L82 42L86 18L102 34L114 12L122 32L142 20L140 42L160 38L150 58L162 62L152 86z', '#26232e'), front: S('M68 66L76 48L86 56L96 44L108 56L120 44L132 56L142 48L152 66z', '#26232e') + S('M66 62Q110 50 154 62V75Q110 63 66 75z', '#fffaf0') + S('M152 62l20 -10l-4 13l12 8l-28 2z', '#fffaf0') },
    ume: { back: E(66, 88, 13, 16, '#f6f1ea') + E(154, 88, 13, 16, '#f6f1ea'), front: L('M98 48q12 -7 24 0', 2, '#c9976f') }
  };
  function face(id, m) {
    const old = id === 'suzu' || id === 'ume', sh = { laugh: 1, happy: 1 }[m]; let s = '';
    const eye = x => sh ? L(`M${x - 7} 92q7 -9 14 0`, 3.600) : m === 'sad' ? E(x, 92, 5, 6.500, '#2c1a20', N) + E(x + 1.800, 89.500, 1.800, 2.200, '#fff', N) + L(`M${x - 8} 87q8 -5 16 0`, 2) : old && m !== 'oh' ? L(`M${x - 7} 91q7 5 14 0`, 3.600) + E(x, 93, 3.600, 3, '#2c1a20', N) : E(x, 91, m === 'oh' ? 7 : 5.600, m === 'oh' ? 8.500 : m === 'flat' || m === 'cross' ? 5 : 7.500, '#2c1a20', N) + E(x + 2, 88, 2.200, 2.600, '#fff', N) + (m === 'flat' ? L(`M${x - 8} 85h16`, 3) : '');
    s += eye(93) + eye(127);
    const by = m === 'oh' ? 72 : 76, bc = id === 'ume' ? '#fffaf0' : id === 'suzu' ? '#6f6876' : id === 'pip' ? '#b05a2c' : '#3a2428', bw = id === 'ume' ? 7 : 3.600;
    s += m === 'cross' ? L(`M84 ${by - 1}L101 ${by + 6}M136 ${by - 1}L119 ${by + 6}`, bw, bc) : m === 'sad' ? L(`M84 ${by + 5}L100 ${by - 2}M136 ${by + 5}L120 ${by - 2}`, bw, bc) : m === 'sly' ? L(`M84 ${by + 3}q8 -3 16 1M120 ${by - 3}q8 -6 16 0`, bw, bc) : L(`M84 ${by + 1}q8 -6 16 0M120 ${by + 1}q8 -6 16 0`, bw, bc);
    if (id === 'ume') s += L('M84 78q-6 4 -7 12M136 78q6 4 7 12', 6, '#fffaf0') + `<circle cx="93" cy="92" r="12" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="127" cy="92" r="12" fill="none" stroke="${INK}" stroke-width="2.4"/>` + L('M105 91q5 -3 10 0', 2.400);
    s += E(82, 104, 8, 5, '#e8705a', N + ` opacity="${id === 'odile' ? .75 : id === 'kofi' ? .35 : .42}"`) + E(138, 104, 8, 5, '#e8705a', N + ` opacity="${id === 'odile' ? .75 : id === 'kofi' ? .35 : .42}"`) + L('M108 100q3 3 6 0', 2.600);
    if (id === 'pip') s += [[80, 100], [87, 103], [83, 107], [133, 103], [140, 100], [137, 107]].map(q => E(q[0], q[1], 1.500, 1.500, '#b8622f', N)).join('');
    if (id === 'suzu') s += L('M74 90q-3 5 -1 9M146 90q3 5 1 9M92 112q-3 3 -2 7M128 112q3 3 2 7', 1.600, '#b98a6a');
    if (id === 'ume') s += `<g stroke="${INK}" stroke-width="3">` + S('M88 108Q110 100 132 108Q142 126 124 144Q110 160 96 144Q78 126 88 108z', '#fffaf0') + '</g>';
    const y = id === 'ume' ? 117 : 111;
    return s + (m === 'oh' ? E(110, y + 4, 6.500, 8, '#7a2a2a', ` stroke="${INK}" stroke-width="2"`) : m === 'sad' ? L(`M100 ${y + 7}q10 -8 20 0`, 3.200) : m === 'cross' ? L(`M100 ${y + 5}q10 -5 20 0`, 3.200) : m === 'flat' ? L(`M101 ${y + 3}h18`, 3.200) : m === 'sly' ? L(`M100 ${y + 3}q12 7 21 -3`, 3.200) : m === 'laugh' ? S(`M95 ${y - 1}h30q-2 17 -15 17t-15 -17z`, '#7a2a2a', ` stroke="${INK}" stroke-width="2.4"`) + E(110, y + 12, 7, 3.500, '#f08a7a', N) : L(`M99 ${y}q11 11 22 0`, 3.200));
  }
  // ---- arms: [turn of the left arm, turn of the right arm] in degrees outwards from hanging down
  const POSE = { down: [10, 10], point: [10, 78], back: [78, 10], hips: [38, 38], cheer: [152, 152], wave: [10, 148], shrug: [58, 58], hold: [10, 62], nod: [10, 10], jump: [120, 120], shake: [24, 24], hide: [-14, -14], laugh: [30, 30] };
  const THING = {
    note: S('M28 28L74 24L77 58L30 62z', '#fffaf0') + L('M37 39l28 -2.500M38 49l17 -1.500', 3.400, '#a32c1c'), paper: S('M26 14H74V60l-8 -5l-8 5l-8 -5l-8 5l-8 -5l-8 5z', '#fffaf0') + L('M34 26h32M34 36h26', 3), egg: dish('M30 40q20 -20 40 0v6H30z', '#f7c948', '#fffaf0') + R(46, 30, 9, 19, '#3a4a3a', 1), bitten: dish('M30 40q10 -10 20 -10q-2 8 6 9q2 8 10 7H30z', '#f7c948', '#fffaf0') + R(40, 31, 8, 18, '#3a4a3a', 1),
    custard: S('M34 58L38 28H62L66 58z', '#f7c948') + E(50, 28, 12, 5, '#9a4f1c'), paste: dish('M32 46q2 -22 18 -26q16 6 18 26z', '#7fbf4f'), gold: E(50, 40, 34, 34, '#f2b437') + E(50, 40, 22, 22, '#ffd76b') + L('M36 28q6 -8 15 -8', 4, '#fff6df'), halfhat: S('M24 56Q24 22 54 20V56z', '#4f9a4c') + S('M54 20l5 9l-7 9l7 9l-5 9z', '#fffaf0'),
    sticks: L('M30 70L62 12M42 72L74 16', 6, '#a9603a'), crate: R(20, 24, 60, 42, '#d9a05e', 3) + L('M20 38h60M20 52h60M32 24v42M68 24v42', 2.400), curtain: R(14, 14, 72, 7, '#7a4630', 3) + [0, 1, 2].map(i => S(`M${18 + i * 22} 21h21v${38 + i % 2 * 5}q-10 5 -21 0z`, '#33507f')).join('') + E(50, 40, 9, 8, '#fff6df', N), bell: S('M26 60Q28 20 50 20T74 60z', '#f2b437') + E(50, 63, 7, 6, INK) + R(45, 12, 10, 9, '#7a4630', 2),
    lantern: E(50, 42, 24, 27, '#e5553a') + R(41, 9, 18, 8, INK, 2) + R(41, 67, 18, 7, INK, 2) + L('M28 32h44M27 44h46M30 56h40', 2.400, '#ffd98a'), bench: R(8, 30, 84, 13, '#2a97a0', 5) + R(8, 52, 84, 10, '#2a97a0', 4) + L('M18 43v9M82 43v9M18 62v14M82 62v14', 5), stand: R(46, 44, 8, 22, '#e6d3b0') + E(50, 42, 32, 8, '#fffaf0') + E(50, 68, 16, 5, '#e6d3b0'), net: L('M16 20Q50 74 84 20M22 32Q50 48 78 32M34 24L44 58M66 24L56 58M50 26V60', 3, '#8a7a5e') + E(28, 44, 9, 9, '#7cc0c8') + E(56, 60, 10, 10, '#5fa8a0'),
    abacus: R(14, 20, 72, 46, '#c78a55', 4) + R(20, 26, 60, 34, '#fbeccb', 0, N) + [34, 43, 52].map((y, j) => L(`M20 ${y}h60`, 2) + [0, 1, 2, 3].map(i => E(28 + i * 10 + j * 5, y, 4.500, 4.500, '#e5553a', N)).join('')).join(''), lamps: L('M8 22Q50 48 92 22', 3) + [22, 41, 60, 79].map((x, i) => E(x, [36, 44, 44, 35][i], 7, 9, i % 2 ? '#e5553a' : '#ffd76b')).join(''), flags: L('M8 24Q50 44 92 24', 3) + [18, 36, 54, 72].map((x, i) => S(`M${x} ${[29, 34, 34, 30][i]}h16l-8 20z`, ['#e5553a', '#f2b437', '#2a97a0', '#5aa83c'][i])).join(''),
    cloth: S('M16 30H84L88 60q-10 6 -19 0t-19 0t-19 0t-19 0z', '#fffaf0') + L('M18 48h64', 4, '#b5342a'), belt: R(8, 38, 84, 18, '#4b4651', 9) + L('M18 47H84', 4, '#8b8494') + E(34, 36, 13, 5, '#fffaf0') + E(66, 36, 13, 5, '#fffaf0'), teapot: S('M26 60q-6 -34 24 -34t24 34z', '#3f7d6c') + L('M74 40q14 -2 13 -14M27 36q-15 0 -10 18', 5) + E(50, 24, 5, 5, '#f2b437'), parsley: S('M32 46H68L63 74H37z', '#d9694a') + [[36, 36], [50, 24], [64, 36], [44, 42], [58, 42]].map(q => E(q[0], q[1], 12, 11, '#5aa83c')).join(''),
    flowers: R(16, 46, 68, 22, '#8a5236', 3) + [24, 37, 50, 63, 76].map((x, i) => E(x, 40 - i % 2 * 9, 9, 9, ['#f4a7b0', '#ffd76b', '#fffaf0'][i % 3]) + E(x, 40 - i % 2 * 9, 3, 3, '#c9861a', N)).join(''), buslamp: S('M20 52H80L68 24H32z', '#ffe39a') + R(44, 12, 12, 13, '#5d5470', 2) + E(50, 54, 12, 6, '#fffaf0'), roof: S('M4 60Q22 50 30 22H70Q78 50 96 60z', '#2f6470') + L('M42 24L34 58M50 24V58M58 24L66 58', 2.400), sign: R(4, 18, 92, 46, '#fff1cf', 6) + '<text x="50" y="50" text-anchor="middle" font-size="25" font-weight="800" fill="#a32c1c" stroke="none">Nearly</text>'
  };
  function dish(d, f, rice) { return E(50, 56, 34, 9, '#fffaf0') + (rice ? R(31, 44, 36, 11, rice, 5) : '') + S(d, f); }
  const thing = n => `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${THING[n] || ''}</g>`;
  function arm(w, side, turn, hold) {   // side -1 left, 1 right; the hand is 72 below the shoulder
    const x = 110 + side * (w.w / 2 - 7), y = 158, wide = w.robe ? 15 : 11;
    return `<g transform="translate(${x} ${y}) rotate(${-side * turn})">` + S(`M${-wide + 1} -4Q0 -16 ${wide - 1} -4L${wide + (w.robe ? 5 : 0)} 50Q0 57 ${-wide - (w.robe ? 5 : 0)} 50z`, w.top) + E(0, 62, 10, 11, w.skin) + '</g>' + (hold ? `<g transform="translate(${(x + side * Math.sin(turn / 57.3) * 66 - 50).toFixed(1)} ${(y + Math.cos(turn / 57.3) * 66 - 62).toFixed(1)})">${thing(hold)}</g>` : '');
  }
  function body(w) {
    const a = 110 - w.w / 2, b = 110 + w.w / 2; let s = '';
    s += w.robe ? S(`M${a + 4} 228L${a - 4} 312H${b + 4}L${b - 4} 228z`, w.legs) + E(94, 316, 15, 7, w.shoe) + E(126, 316, 15, 7, w.shoe) : S(`M${a + 6} 226V308H106V244H114V308H${b - 6}V226z`, w.legs) + E(a + 20, 314, 20, 9, w.shoe) + E(b - 20, 314, 20, 9, w.shoe);
    s += S(`M${a + 2} 156Q110 128 ${b - 2} 156L${b + 5} 240Q110 254 ${a - 5} 240z`, w.top) + R(100, 128, 20, 20, w.skin, 6);
    if (w.robe) s += S('M92 140L112 178L128 140L120 138L110 156L100 138z', '#fffaf0') + R(a, 196, w.w, 17, w.apron ? '#6f7382' : '#f2b437', 3) + (w.apron ? S(`M${a + 10} 212H${b - 10}L${b - 6} 286Q110 294 ${a + 6} 286z`, w.apron) : '');
    else if (w.coat) s += L('M110 150V244', 2.400, '#d9c9ae') + [168, 190, 212].map(y => E(97, y, 3.600, 3.600, '#8b8494', N) + E(123, y, 3.600, 3.600, '#8b8494', N)).join('') + S('M88 142Q110 158 132 142L128 154L114 158L122 176L110 168L98 176L106 158L92 154z', '#d0342a');
    else {
      s += S('M96 138L110 154L124 138L132 148L112 164H108L88 148z', w.top === '#2f3d56' ? w.top : '#fffaf0') + S(`M${a + 13} 176H${b - 13}V206L${b} 212V276Q110 286 ${a} 276V212L${a + 13} 206z`, w.apron) + L(`M${a + 14} 176L${a + 18} 150M${b - 14} 176L${b - 18} 150`, 5, w.check ? '#e5553a' : '#d9c193');
      if (w.check) for (let i = 0; i < 4; i++) s += L(`M${a + 6 + i * 20} ${i % 3 ? 180 : 214}V272`, 5, '#fff1e2') + (i < 3 ? L(`M${a + (i ? 3 : 16)} ${188 + i * 32}H${b - (i ? 3 : 16)}`, 5, '#fff1e2') : '');
      else s += L(`M${a + 18} 232h${w.w - 36}v24h${36 - w.w}z`, 2.400);
      if (w.towel) s += S(`M${b - 24} 146h20l4 54h-22z`, '#fffaf0') + L(`M${b - 22} 188h22`, 3, '#33507f');
    }
    return s;
  }
  const headOf = (id, w, m) => HAIR[id].back + (E(69, 92, 7, 10, w.skin) + E(151, 92, 7, 10, w.skin)) + S('M70 82Q70 48 110 48T150 82Q152 128 110 132Q68 128 70 82z', w.skin) + `</g>${face(id, m)}<g stroke="${INK}" stroke-width="3.200" stroke-linejoin="round">` + HAIR[id].front;
  function inner(id, o) {
    o = o || {}; id = id === 'you' ? 'mina' : id; const w = WHO[id], p = POSE[o.pose || (o.hold ? 'hold' : 'down')] || POSE.down, big = o.hold && p[1] < 50 ? 62 : p[1];
    return `<g transform="translate(${110 - 110 * w.k} ${322 - 322 * w.k}) scale(${w.k})"><g stroke="${INK}" stroke-width="3.200" stroke-linejoin="round">${arm(w, -1, p[0])}${body(w)}${headOf(id, w, o.mood || '')}${arm(w, 1, big, o.hold)}</g></g>`;
  }
  const wrap = (s, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${s}</svg>`, memo = {}, uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);
  // the same person for the story stage (shell/gx-story.js): the arms are parts of their own there
  const G0 = `<g stroke="${INK}" stroke-width="3.200" stroke-linejoin="round">`;
  function stage(id) {
    const w = WHO[id], x = side => 82 + side * (w.w / 2 - 7);
    return { box: [164, 340], size: w.k * 1.1, moods: ['oh', 'sad', 'cross', 'sly', 'flat', 'happy', 'laugh'], svg: m => `<g transform="translate(-28 10)">${G0}${body(w)}${headOf(id, w, m)}</g></g>`,
      arms: { box: [48, 92], pivot: [24, 16], hand: [24, 78], at: [[x(-1), 168], [x(1), 168]], svg: G0 + `<g transform="translate(24 16)">${S(`M${w.robe ? -14 : -10} -4Q0 -16 ${w.robe ? 14 : 10} -4L${w.robe ? 20 : 11} 50Q0 57 ${w.robe ? -20 : -11} 50z`, w.top)}${E(0, 62, 10, 11, w.skin)}</g></g>` } };
  }
  const api = {
    stage, things: name => THING[name] && { box: [100, 80], size: name === 'sign' || name === 'roof' || name === 'bench' ? 1.5 : 1.15, svg: thing(name) },
    ar: 164 / 340, WHO, inner, thing, POSE,
    svg: (id, o) => wrap(inner(id, o), o ? '-30 -10 280 340' : '28 -10 164 340'),
    src: (id, o) => { const k = id + JSON.stringify(o || 0); return memo[k] || (memo[k] = uri(api.svg(id, o))); },
    head: id => memo['h' + id] || (memo['h' + id] = uri(wrap(`<defs><clipPath id="c"><circle cx="110" cy="84" r="74"/></clipPath></defs><circle cx="110" cy="84" r="74" fill="#e9c79a"/><g clip-path="url(#c)"><g stroke="${INK}" stroke-width="3.200" stroke-linejoin="round">${body(WHO[id])}${headOf(id, WHO[id], '')}</g></g>`, '34 8 152 152')))
  };
  return api;
})();
