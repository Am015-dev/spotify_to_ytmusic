// ===================== stagebirds.js: the story's actors, things and backdrops for the shared stage (shell/gx-story.js). The birds are the ones of the
// cards (toon.js), with wings that act: every mood is a face and a pose. My own bird changes with the road: painted, half washed off, brown. =====================
var PP_STAGE = (function () {
  var K = TK, S = SCN, INK = INKC, MOODS = ['oh', 'joy', 'side', 'sad', 'cross', 'flat', 'down', 'shut'];
  var FACE_OF = { oh: 'shock', joy: 'joy', side: 'side', sad: 'sad', cross: 'angry', flat: 'smug', down: 'down', shut: 'shut' };
  // near wing [x, y] and far wing, by mood; no entry = folded
  var POSE = { oh: [[158, 46], [44, 132]], joy: [[164, 58], [38, 118]], cross: [[62, 136], null], down: [[70, 132], null] };
  // what each bird wears on the stage (its big props stay on the card), and its size
  var P = {
    pip: { size: .86 }, ottilie: { size: 1.04, mood: 'proud' }, corvin: { size: 1.08, post: function () { return K.c(63, 66, 17, 'none', ' stroke="#ffcf3f" stroke-width="4"') + K.c(88, 66, 18, 'none', ' stroke="#ffcf3f" stroke-width="4"') + K.l('M106 68 Q124 84 112 104', 2.6); } },
    mags: { size: 1.14, hand: [196, 122], set: { swim: 0, floor: 178, dy: 6, g: '#ffb52e', mood: 'calm' }, post: function () { return K.p('M150 118 Q172 116 180 130 L176 158 Q156 164 138 156 L140 126Z', '#3f8fb5') + K.p('M146 130 L172 132 L168 148 L144 146Z', '#fff8e6') + K.l('M146 130 L158 141 L172 132', 2.6); } },
    tobias: { size: 1.04, hand: [194, 104], post: function () { return K.l('M92 78 L104 108 L128 84', 5, '#7a4b2c') + K.p('M88 104 H122 V128 H88Z', '#4a4358') + K.c(105, 116, 8, '#bfe6f5') + K.p('M94 98 H106 V104 H94Z', '#4a4358'); } },
    delphine: { size: 1.08, glides: true }, barnaby: { size: 1.28 }, flock: { size: 1.1 }
  };
  function phase() { var n = GXStory.now, id = n && n.id, i = CAMPAIGN.chapters.findIndex(function (c) { return c.id === id; }); return id === 'end' || i > 13 ? 2 : id === 'rain' || id === 'r3' || id === 'page' || i > 7 || i === 7 && n.s === 1 ? 1 : 0; }   // the rain comes after stop 8
  // my bird: 0 = painted, with bucket; 1 = the rain has been there; 2 = as it hatched
  function mine(d, ph, map) {
    var bucket = K.p('M150 142 H186 L182 174 H154Z', '#c9c6d4') + K.e(168, 142, 18, 6, '#3f8fe8') + K.n('M156 144 q2 14 5 0 M172 146 q3 18 6 -2Z', '#3f8fe8') + K.l('M150 142 Q168 118 186 142', 3.4);
    if (ph === 0) { if (!map) d.post = bucket; return; }
    var spot = function (at) { return [[-.55, .1], [-.3, .5], [-.05, .15], [.1, .62], [-.45, .62], [.3, .2]].map(function (q) { var a = at(q[0], q[1]); return K.c(a[0], a[1], 3.6, '#7a5230', K.NS); }).join(''); };
    if (ph === 1) {
      d.bodyx = function (at) { var a = at(.25, -.55), b = at(-.35, .55), c = at(.5, .3); return K.n('M' + (a[0] - 20) + ' ' + (a[1] + 6) + ' Q' + a[0] + ' ' + (a[1] - 14) + ' ' + (a[0] + 22) + ' ' + (a[1] + 6) + ' Q' + (a[0] + 8) + ' ' + (a[1] + 20) + ' ' + (a[0] - 4) + ' ' + (a[1] + 12) + 'Z', '#a9794c') + K.e(b[0], b[1], 13, 9, '#a9794c', 20, K.NS) + K.e(c[0], c[1], 8, 12, '#a9794c', 0, K.NS); };
      d.headx = function (x, y, r) { return K.n(K.tf('M-.3 -.94 Q.3 -1.02 .8 -.55 Q.98 -.1 .7 .1 Q.5 -.2 .55 -.5 Q.2 -.5 -.3 -.94Z', x, y, r), '#a9794c') + K.p(K.tf('M.42 .1 Q.6 .36 .42 .5 Q.24 .36 .42 .1Z', x, y, r), '#3f8fe8', ' stroke-width="2.6"'); };
      d.post = map ? '' : K.e(112, 179, 62, 7, '#7db8f2', 0, ' stroke="none"') + bucket; return;
    }
    d.c1 = '#a9794c'; d.c2 = '#805636'; d.c3 = '#f3dfba'; d.c4 = '#a9794c'; d.bodyx = spot; d.post = K.l('M118 175 L134 166', 9) + K.l('M118 175 L134 166', 4.6, '#6a4a3a');   // one toe goes the wrong way
  }
  function draw(who, mood, ph) {
    var d = toonSpec(playerBird(who)), w = P[who] || {}, q = POSE[mood], k; if (!d) return '';
    for (k in w.set || {}) d[k] = w.set[k]; if (d.cap === 1) d.cap = d.c2;
    if (w.mood && !mood) d.mood = w.mood; else d.mood = FACE_OF[mood] || (d.mood === 'glee' || who === 'you' ? 'glee' : d.mood);
    if (d.a !== 'fly') { delete d.arm; delete d.arm2; if (q) { d.arm = q[0]; if (q[1]) d.arm2 = q[1]; } }
    if (who === 'corvin') d.mood = FACE_OF[mood] || 'calm';
    if (w.post) d.post = w.post(); if (who === 'you') mine(d, ph);
    return toonBird(d);
  }
  function ink(s, w) { return '<g stroke="' + INK + '" stroke-width="' + (w || 4.6) + '" stroke-linejoin="round" stroke-linecap="round">' + s + '</g>'; }
  function figure(who) {
    var ph = who === 'you' ? phase() : 0, w = P[who] || {}, one = who !== 'flock';
    return { box: [220, 206], faces: -1, size: w.size || 1, glides: w.glides, moods: MOODS, hand: w.hand || [178, 110],
      svg: function (m) {
        if (one) return ink('<g transform="translate(10 21)">' + draw(who, m, ph) + '</g>');
        return ink([[96, 34, .62], [2, 74, .62], [84, 84, .6]].map(function (q) { return '<g transform="translate(' + q[0] + ' ' + q[1] + ') scale(' + q[2] + ')">' + draw(who, m, 0) + '</g>'; }).join(''));
      } };
  }
  // the bird on the map: the same coats as on the stage
  function onMap(ph) { return svgURL('me' + ph, function () { var d = toonSpec(playerBird('you')); if (ph) { delete d.arm; mine(d, ph, 1); } return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -20 220 208">' + ink(toonBird(d)) + '</svg>'; }); }

  // ---------- things, in a box of 100 x 100
  var T = {
    book: K.p('M8 26 Q30 14 50 26 Q70 14 92 26 V82 Q70 70 50 82 Q30 70 8 82Z', '#c2453c') + K.p('M14 22 Q32 12 50 22 Q68 12 86 22 V74 Q68 64 50 74 Q32 64 14 74Z', '#fff8e6') + K.l('M50 22 V74', 3) + K.l('M22 32 Q32 28 42 32 M22 44 Q32 40 42 44 M58 32 Q68 28 78 32 M58 44 Q68 40 78 44', 3, '#a79bb5'),
    page: K.p('M16 8 H74 L86 22 V92 H16Z', '#fff8e6') + K.n('M34 50 Q30 36 46 36 Q50 28 60 34 Q72 34 68 48 Q74 60 58 62 Q44 68 34 50Z', '#a9794c') + K.l('M46 64 V74 M56 64 L64 72', 3, '#a9794c') + K.l('M28 20 H60 M28 82 H70', 3, '#a79bb5'),
    biscuit: K.c(50, 52, 34, '#e0a75a') + [[38, 40], [60, 38], [48, 58], [66, 60], [36, 66]].map(function (q) { return K.c(q[0], q[1], 4.4, '#7a4b2c', K.NS); }).join(''),
    umbrella: K.l('M50 40 V84 Q50 94 40 92', 5) + K.p('M6 48 Q12 10 50 8 Q88 10 94 48 Q82 38 72 48 Q62 38 50 48 Q38 38 28 48 Q18 38 6 48Z', '#ff8f7a') + K.l('M50 8 Q32 26 28 48 M50 8 Q68 26 72 48', 3),
    brush: K.l('M20 86 L62 38', 10) + K.l('M20 86 L62 38', 4.6, '#b9794a') + K.p('M54 32 L70 46 L84 14 Q70 6 62 12Z', '#ffe2a6') + K.n('M62 26 L74 34 L84 14 Q70 6 62 12Z', '#3f8fe8'),
    shell: K.p('M18 50 L30 40 L40 52 L52 38 L62 52 L74 40 L84 50 Q84 88 51 90 Q18 88 18 50Z', '#fff3d6') + [[34, 64], [52, 60], [66, 70], [46, 78]].map(function (q) { return K.c(q[0], q[1], 5, '#a9794c', K.NS); }).join(''),
    letter: K.p('M8 24 H92 V78 H8Z', '#fff8e6') + K.l('M8 24 L50 56 L92 24', 4) + K.c(50, 58, 9, '#e8463c'),
    photo: K.p('M12 10 H88 V92 H12Z', '#ffffff') + K.p('M20 18 H80 V70 H20Z', '#bfe6f5') + K.p('M58 70 Q50 40 80 34 V70Z', '#3f8fe8') + K.n('M24 60 Q30 50 40 60Z', '#7cc35c'),
    cheese: K.p('M8 60 L70 26 Q90 34 92 60Z', '#ffd966') + K.p('M8 60 H92 V84 H8Z', '#ffcf3f') + K.c(32, 72, 6, '#e0a03c') + K.c(62, 70, 7, '#e0a03c') + K.c(66, 46, 5, '#e0a03c'),
    cards: [-24, 0, 24].map(function (a) { return '<g transform="rotate(' + a + ' 50 92)">' + K.p('M32 20 H68 V72 H32Z', '#fff8e6') + K.c(50, 44, 9, '#ff9a80') + '</g>'; }).join(''),
    smudge: '<g transform="translate(-4 -4) scale(.54)">@</g>'
  };
  function thing(n) { return T[n] && { size: n === 'smudge' ? 1.2 : 1, svg: function () { var s = T[n]; if (n === 'smudge') { var d = toonSpec(playerBird('you')); d.arm = [160, 50]; d.arm2 = [44, 120]; mine(d, 2); d.mood = 'joy'; s = s.replace('@', toonBird(d)); } return ink(s); } }; }

  // ---------- backdrops, 800 x 500, ground line at about 400; seen from the middle outwards on a phone
  function G(c, y) { return S.hill('M-900 ' + y + 'Q-200 ' + (y - 26) + ' 400 ' + y + 'T1700 ' + y + 'V1200H-900Z', c); }
  function sky(c) { return '<g stroke="none"><rect x="-900" y="-700" width="2600" height="1900" fill="' + c + '"/></g>'; }
  function room(wall, floor) { return sky(wall) + '<g stroke="none"><rect x="-900" y="392" width="2600" height="800" fill="' + floor + '"/></g>' + S.L('M-900 392H1700', S.INK, 2) + S.L('M-900 430H1700M-900 476H1700', '#8a6844', 1.4); }
  function woods(y, k, c) { var s = '', i, r = S.rng(33); for (i = 0; i < 16; i++) { var x = -260 + i * 86 + r() * 30, Y = y + r() * 16; s += i % 3 === 0 ? S.birch(x, Y, k, c[0]) : i % 3 === 1 ? S.larch(x, Y, k, S.LARCH[i % 3]) : S.oak(x, Y, k, c[1]); } return s; }
  function pic(x, y, w, h, s) { return S.P('M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'Z', '#a87c50', 'stroke-width="2"') + S.P('M' + (x + 9) + ' ' + (y + 9) + 'h' + (w - 18) + 'v' + (h - 18) + 'h' + (18 - w) + 'Z', '#efe5cd') + (s || ''); }
  function rain() { var d = '', r = S.rng(5), i; for (i = 0; i < 130; i++) { var x = -300 + r() * 1400, y = -100 + r() * 560; d += 'M' + K.f(x) + ' ' + K.f(y) + 'l-7 24'; } return S.L(d, '#5f8f9f', 2.4); }
  function wedge(x, y) { return S.P('M' + x + ' ' + y + 'l34 -18q12 4 14 18z', '#dcb45a') + S.P('M' + x + ' ' + y + 'h48v14h-48z', '#d9a53a') + S.E(x + 16, y + 7, 3, 3, '#a87c30'); }
  function glassCase(x, y) { return S.P('M' + x + ' ' + y + 'h96v120h-96z', '#d6e4e0') + S.L('M' + x + ' ' + (y + 60) + 'h96', S.INK, 2) + wedge(x + 24, y + 42) + wedge(x + 20, y + 102) + S.L('M' + (x + 10) + ' ' + (y + 34) + 'l22 -26M' + (x + 12) + ' ' + (y + 92) + 'l16 -20', '#ffffff', 3) + S.P('M' + (x - 4) + ' ' + (y + 120) + 'h104v14h-104z', '#8a6844'); }
  var B = {
    yard: function () { return sky('#cfe3e6') + S.cloud(240, 90, 1.2) + S.cloud(600, 60, 1) + G('#c3cfa6', 330) + woods(350, 1.1, ['#c5d088', '#9db565']) + G('#b9c987', 372) + S.cabin(420, 388, 2.1) + S.feeder(640, 400, 1.5) + S.feeder(150, 404, 1.3) + S.flower(230, 440, 1.6, '#d9694a') + S.flower(560, 446, 1.6, '#f6efdc'); },
    forest: function () { return sky('#d6e6cf') + G('#c3cfa6', 300) + woods(330, 1.5, ['#c5d088', '#aebf6c']) + G('#aabe74', 366) + S.oak(90, 420, 2.6, '#9db565') + S.oak(724, 424, 2.6, '#aebf6c') + S.feeder(420, 392, 1.9) + S.fern(250, 440, 1.8) + S.fern(590, 446, 1.8) + S.stump(320, 408, 1.2); },
    kitchen: function () { return room('#efe0bd', '#c9a06c') + S.P('M320 110H480V250H320Z', '#a87c50', 'stroke-width="2"') + S.P('M330 120H470V240H330Z', '#cfe3e6') + S.oak(400, 240, .9, '#9db565') + S.L('M400 120V240M330 180H470', '#a87c50', 5) + S.P('M110 170H270V182H110Z', '#8a6844') + S.P('M540 170H700V182H540Z', '#8a6844') + S.P('M130 170q-8 -34 14 -36q24 2 14 36zM176 170v-30h26v30zM222 170q-4 -30 10 -30t12 30zM560 170v-34h24v34zM600 170q-8 -26 14 -28q22 2 12 28zM648 170v-40h22v40z', '#7f8fc4') + S.P('M300 330H500V346H300Z', '#a87c50', 'stroke-width="2"') + S.P('M314 346h14v70h-14zM472 346h14v70h-14z', '#8a6844') + S.P('M372 330q-14 -44 26 -46q42 2 28 46zM424 312q24 -4 26 -24l8 2q-2 32 -34 34zM374 320q-28 0 -24 -22q4 -14 24 -10', '#d9694a', 'stroke-width="2"') + S.P('M388 284q10 -12 22 0z', '#d9694a') + S.E(400, 276, 4, 4, '#dcb45a'); },
    gate: function () { return sky('#cfe3e6') + S.cloud(200, 80, 1.2) + S.hill('M-900 300Q100 120 470 214T1700 230V1200H-900Z', '#c3cfa6') + S.hall(470, 226, .8) + G('#b9c987', 330) + S.wall(-300, 392, 560, 1.4) + S.wall(540, 392, 700, 1.4) + S.P('M262 396V268H292V396ZM508 396V268H538V396Z', '#b9ad97', 'stroke-width="2"') + S.E(277, 260, 17, 12, '#d9bd8a') + S.E(523, 260, 17, 12, '#d9bd8a') + G('#aabe74', 398) + S.oak(70, 410, 1.7, '#9db565') + S.birch(730, 410, 1.8, '#c5d088'); },
    marsh: function () { return sky('#d8e8e4') + S.cloud(560, 70, 1.2) + '<g stroke="none"><rect x="-900" y="230" width="2600" height="1000" fill="#a8cbc8"/></g>' + S.L('M-900 230H1700', S.INK, 1.6) + S.windmill(180, 236, 1) + S.sail(590, 262, 1) + S.hide(400, 330, 1.7) + S.ripple(280, 290, 1.4) + S.ripple(500, 300, 1.4) + S.reed(90, 400, 2, 8) + S.reed(700, 404, 2, 8) + S.reed(250, 392, 1.6, 7) + S.reed(570, 394, 1.6, 7) + S.lily(300, 380, 2, 1) + S.lily(500, 384, 2) + planks(396); },
    storm: function () { return sky('#8fa6ae') + [[180, 60, 2], [420, 40, 2.4], [660, 70, 2.1]].map(function (q) { return S.cloud(q[0], q[1], q[2]).replace(/#fbf5e4/g, '#b4c0c4'); }).join('') + '<g stroke="none"><rect x="-900" y="250" width="2600" height="1000" fill="#7fa3a6"/></g>' + S.L('M-900 250H1700', S.INK, 1.6) + S.hide(400, 340, 1.7) + S.reed(110, 400, 2, 8) + S.reed(690, 404, 2, 8) + S.P('M560 100l-30 70h24l-20 60l54 -80h-26l22 -50z', '#f6dc93', 'stroke-width="2"') + planks(396) + rain(); },
    ferry: function () { return sky('#f1e3c0') + S.E(560, 150, 40, 40, '#f8e0a0') + S.hill('M-900 230Q200 150 520 200T1700 170V400H-900Z', '#c9b9b4') + '<g stroke="none"><rect x="-900" y="250" width="2600" height="1000" fill="#a8cbc8"/></g>' + S.L('M-900 250H1700', S.INK, 1.6) + S.lighthouse(200, 280, 1.2) + S.punt(420, 350, 2.2) + S.ripple(260, 330, 1.4) + S.ripple(600, 310, 1.4) + S.reed(90, 404, 2, 8) + S.reed(720, 404, 1.8, 7) + planks(396); },
    meadow: function () { return sky('#f1e3c0') + S.cloud(230, 80, 1.1) + S.balloon(610, 190, 1) + S.hill('M-900 290Q240 190 500 240T1700 220V1200H-900Z', '#d9bd72') + S.hall(400, 262, .75) + S.hill('M-900 340Q200 290 460 330T1700 320V1200H-900Z', '#cda65a') + S.oak(110, 380, 1.7, S.AUT[0]) + S.oak(700, 384, 1.8, S.AUT[1]) + S.hay(560, 372, 1.4) + G('#bf9150', 392) + S.heather(260, 420, 1.8) + S.heather(520, 440, 1.8) + S.heather(400, 410, 1.4); },
    library: function () { var s = room('#54506a', '#6f5038'), i, j, r = S.rng(8), C = ['#8f4a34', '#5f7f78', '#a87c50', '#7d6577', '#6f7a4a']; [[-160, 300], [560, 400]].forEach(function (q) { s += S.P('M' + q[0] + ' 40H' + (q[0] + q[1]) + 'V392H' + q[0] + 'Z', '#5f4128', 'stroke-width="2"'); for (j = 0; j < 4; j++) { var x = q[0] + 14, y = 116 + j * 86; while (x < q[0] + q[1] - 26) { var w = 10 + r() * 14, h = 48 + r() * 18; s += S.P('M' + K.f(x) + ' ' + y + 'v' + K.f(-h) + 'h' + K.f(w) + 'v' + K.f(h) + 'Z', C[Math.floor(r() * 5)]); x += w + 1; } s += S.P('M' + (q[0] + 6) + ' ' + y + 'H' + (q[0] + q[1] - 6) + 'v9H' + (q[0] + 6) + 'Z', '#7a5a3a'); } });
      return s + S.P('M290 70H470V300H290Z', '#3f4a66', 'stroke-width="2"') + S.E(424, 128, 26, 26, '#f6efdc') + S.L('M380 70V300M290 186H470', '#8a6844', 6) + S.P('M288 330H512V346H288Z', '#a87c50', 'stroke-width="2"') + S.P('M302 346h16v72h-16zM482 346h16v72h-16z', '#8a6844') + S.P('M452 330v-10h26v10zM462 320v-26h6v26z', '#dcb45a') + S.P('M446 296L456 268H474L484 296Z', '#6f7a4a') + S.P('M350 330q24 -14 46 -2q22 -12 44 2z', '#f6efdc'); },
    hall: function () { return room('#e6d3c2', '#b98a5c') + S.P('M250 40H550V392H250Z', '#7d6577', 'stroke-width="2"') + S.P('M272 60H528V392H272Z', '#cfe3e6') + S.hill('M272 300Q360 240 420 270T528 250V392H272Z', '#cda65a') + S.oak(340, 330, .8, S.AUT[0]) + S.oak(470, 324, .8, S.AUT[2]) + S.L('M400 60V392M272 200H528', '#7d6577', 7) + glassCase(110, 250) + glassCase(594, 250) + pic(116, 100, 84, 96, S.E(158, 150, 22, 28, '#a87c50') + S.E(158, 126, 14, 14, '#f6dc93')) + pic(600, 100, 84, 96, S.E(642, 152, 20, 26, '#5f4128') + S.E(642, 128, 13, 13, '#f6efdc')) + S.P('M-900 420H1700V446H-900Z', '#b5452c'); }
  };
  function planks(y) { var s = S.P('M-900 ' + y + 'H1700V900H-900Z', '#b08d5e', 'stroke-width="2"'), i; for (i = -20; i < 40; i++) s += S.L('M' + i * 46 + ' ' + y + 'l' + K.f((i - 8.7) * 9) + ' 120', '#6d4a2e', 2); return s; }
  function backdrop(n) { return B[n] && { box: [800, 500], svg: function () { return S.wrap(B[n]()); } }; }
  var COL = { you: '#2a6cc4', ottilie: '#a35a22', pip: '#c23b32', mags: '#2f6f95', tobias: '#8a5a24', corvin: '#454066', delphine: '#6a4633', barnaby: '#8a4a20', flock: '#5a3f96' };
  function init(hooks) { GXStory.init({ story: window.JSTORY, theme: 'pp-story', figures: figure, things: thing, backdrops: backdrop, colours: COL }); return GXStory.hooks(hooks); }
  return { init: init, onMap: onMap, figure: figure };
})();
