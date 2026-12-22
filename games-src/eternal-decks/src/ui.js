// Nine Sleepers page: the table is the interface. Absolute layout on a fixed logical table (portrait 400x720 and taller, landscape 1280x720) scaled to fit,
// cards fly between places (FLIP), AI teammates play one move at a time, coach bubbles once per phase (gx-help.js), synth table sounds.
(function () {
  var ED = window.ED, BOT = window.EDBOT, D = document;
  var U = window.EDUI = { why: null, G: null, sel: [], flip: {}, pend: null, busy: false, speed: 1, sound: true, players: 4, anim: true, view: null, cap: null, hl: null, seq: 0 };
  var NAMES = ['You', 'Wren', 'Tamsin', 'Ilse'];
  var COL = { red: '#b8372b', blue: '#2b65a8', green: '#2c8048', yellow: '#946700', purple: '#7a4aa3' };
  var FILL = { red: '#b8372b', blue: '#2b65a8', green: '#2c8048', yellow: '#e2a614', purple: '#7a4aa3' };   // card faces: yellow reads as yellow; text never sits on it
  // owner art slots (ASSET-SLOTS.md): add a file name here to use it instead of the drawn emblem, e.g. ash: 'media/eternal-ash.webp'
  var ART = {};
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var SUIT = {
    red: '<path d="M10 1C12 6 16 8 16 13a6 6 0 0 1-12 0c0-3 2-5 3-7 0 3 1 4 2 4 0-3 0-6 1-9z"/>',
    blue: '<path d="M10 1C13 6 16 9 16 13a6 6 0 0 1-12 0c0-4 3-7 6-12z"/>',
    green: '<path d="M3 17C3 8 9 3 18 2c-1 9-6 15-15 15z"/>',
    yellow: '<circle cx="10" cy="10" r="4.5"/><path d="M10 0v3M10 17v3M0 10h3M17 10h3M3 3l2 2M15 15l2 2M17 3l-2 2M3 17l2-2" stroke="currentColor" stroke-width="2"/>',
    purple: '<path d="M13 2a8 8 0 1 0 5 14A7 7 0 0 1 13 2z"/>'
  };
  var PRISM = '<path d="M10 0l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>';
  var EMB = {
    ash: '<path d="M4 30C10 14 22 8 36 6c-4 4-6 8-6 12 2-1 4-1 6 0-4 2-7 5-8 9 2 0 3 1 4 2-8 1-18 2-28 1z"/>',
    salt: '<path d="M20 4C10 4 4 14 4 24c0 6 4 10 16 12 12-2 16-6 16-12C36 14 30 4 20 4zM20 8v26M12 12l3 22M28 12l-3 22" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    crown: '<path d="M5 30L3 10l9 8 8-13 8 13 9-8-2 20z"/><rect x="5" y="32" width="30" height="4"/>',
    lantern: '<path d="M14 4h12v4H14zM11 8h18l-2 24H13zM15 32h10v4H15z"/><circle cx="20" cy="20" r="5" fill="#fff4c2"/>',
    bones: '<path d="M8 6a3 3 0 1 1 4 4l20 20a3 3 0 1 1-4 4L8 14a3 3 0 1 1 0-8zM32 6a3 3 0 1 0-4 4L8 30a3 3 0 1 0 4 4l20-20a3 3 0 1 0 0-8z"/>',
    brew: '<path d="M6 14h28c0 10-5 18-14 18S6 24 6 14zM10 32l-3 5M30 32l3 5"/><circle cx="15" cy="9" r="3"/><circle cx="23" cy="6" r="2"/><circle cx="26" cy="11" r="2.5"/>',
    mirror: '<ellipse cx="20" cy="15" rx="11" ry="12"/><ellipse cx="20" cy="15" rx="7" ry="8" fill="#dfe9f2"/><path d="M17 26h6l-1 12h-4z"/>',
    maze: '<path d="M6 34C8 20 16 10 32 4c-6 6-9 13-9 20 0 5-3 10-9 12z"/><path d="M12 30c2-6 6-10 12-14" fill="none" stroke="#f3ead7" stroke-width="1.5"/>',
    coil: '<path d="M20 20m-3 0a3 3 0 1 1 6 0a7 7 0 1 1-14 0a11 11 0 1 1 22 0a15 15 0 1 1-30 0" fill="none" stroke="currentColor" stroke-width="3.5"/>'
  };
  var REC_LABEL = { any1: 'Any 1', any2: 'Any 2', any3: 'Any 3', col3: '1 colour', dif3: '3 colours', n19: '1 or 9', pair: 'Pair', trip: 'Triple', r159: '1·5·9' };
  var REC_HELP = { any1: 'Any one card.', any2: 'Any two cards.', any3: 'Any three cards.', col3: 'Three cards of one colour.', dif3: 'Three cards, all different colours.',
    n19: 'One card showing 1 or 9.', pair: 'Two cards with the same number.', trip: 'Three cards with the same number.', r159: 'A 1, a 5 and a 9. Also lights a Star.' };
  var RULE_NAME = { up: 'Up row', down: 'Down row', free: 'Any row' };
  var RULE_HELP = { up: 'Each card must be higher than the one before.', down: 'Each card must be lower than the one before.', free: 'Any order.' };
  function svg(inner, vb, cls) { return '<svg class="' + (cls || '') + '" viewBox="' + (vb || '0 0 20 20') + '" aria-hidden="true">' + inner + '</svg>'; }
  function emblem(id) { return ART[id] ? '<img class="art" alt="" src="' + ART[id] + '">' : svg(EMB[id], '0 0 40 40', 'emb'); }
  var NO = '<circle cx="10" cy="10" r="7.6" fill="none" stroke="#b3261e" stroke-width="3.4"/><path d="M5 5l10 10" stroke="#b3261e" stroke-width="3.4"/>';
  function curseHTML(id) {   // one tag everywhere: a no-entry sign, then what is blocked
    var cu = ED.ETERNALS[id].curse, no = svg(NO, 0, 'no');
    if (cu.n) return '<span class="curse">' + no + cu.n.map(function (n) { return '<b>' + n + '</b>'; }).join('') + '</span>';
    if (cu.prism) return '<span class="curse">' + no + svg(PRISM, 0, 'cs pr') + '</span>';
    return '<span class="curse">' + no + '<i class="dot" style="background:' + COL[cu.c[0]] + '">' + svg(SUIT[cu.c[0]], 0, 'cs') + '</i></span>';
  }
  function curseShort(id) {
    var cu = ED.ETERNALS[id].curse;
    return cu.n ? 'no ' + cu.n.join('s or ') + 's' : cu.prism ? 'no Prism cards' : 'no ' + cu.c[0] + ' cards';
  }
  function curseText(id) {
    var cu = ED.ETERNALS[id].curse;
    if (cu.n) return 'No ' + cu.n.join('s or ') + 's on the Field.';
    if (cu.prism) return 'No Prism cards on the Field.';
    var c = cu.c[0]; return 'No ' + c + ' cards on the Field (two-colour cards with ' + c + ' too).';
  }

  // ---------------------------------------------------------------- layout (logical px)
  function layout(port, W, H) {
    var L = { port: port, W: W, H: H }, three = [0, 1, 2];
    if (port) {
      var ex = Math.max(0, H - 720), a = Math.round(ex * 0.08), g = Math.round(ex * 0.1), y = 44;   // taller phones: bigger cards, wider gaps
      L.btn = [[4, 2], [46, 2], [W - 44, 2]]; L.goal = { x: 92, y: 2, w: 258, h: 40 };
      L.seat = { x: 4, y: y + g / 2, w: 346, h: 62, gap: 4, col: false }; L.fav = { x: 358, y: y + g / 2, s: 38 };
      y += 66 + g; L.board = { x: 2, y: y, w: 396 }; y += 9;
      L.wake = { x: 11, y: y, sw: 32, sh: 48, step: 34, gap: 24 }; y += 54;
      L.ch = 64 + a; L.cw = 50; L.cx = 58; L.cstep = 55; L.plaq = { x: 9, w: 45 };
      L.rows = three.map(function (r) { return { y: y + r * (L.ch + 4), h: L.ch }; }); y += 3 * (L.ch + 4) + 2;
      L.ph = 58 + a; L.river = { y: y, h: L.ph }; L.rstep = 43; L.rw = 40; L.piles = { x: 277, step: 39, w: 34, h: 41 + a };
      y += L.ph + 10; L.board.h = y - L.board.y; y += 6 + g;
      L.gems = { x: 4, y: y, w: 96, h: 38, step: 98.7, perRow: 4, rowStep: 42 }; y += 84 + g;
      L.line = { x: 4, y: y, w: 392, h: 48 }; y += 56 + g;
      var hh = Math.min(128, H - y - 8);
      L.hand = { x: 70, y: y, w: 270, cw: 84, ch: hh, up: 7 }; L.deck = { x: 6, y: y + (hh - 84) / 2, w: 58, h: 84 }; L.stones = { x: 350, y: y + hh / 2 - 48, s: 44, dx: 0, dy: 52 };
    } else {
      L.btn = [[12, 4], [60, 4], [W - 52, 4]]; L.goal = { x: 430, y: 4, w: 420, h: 40 };
      L.seat = { x: 12, y: 50, w: 264, h: 514, gap: 14, col: true };
      L.board = { x: 288, y: 50, w: 704, h: 514 };
      L.wake = { x: 304, y: 64, sw: 50, sh: 64, step: 56, gap: 44 };
      L.ch = 98; L.cw = 84; L.cx = 392; L.cstep = 97; L.plaq = { x: 304, w: 76 };
      L.rows = three.map(function (r) { return { y: 136 + r * 104, h: 98 }; });
      L.ph = 98; L.river = { y: 454, h: 98 }; L.rstep = 78; L.rw = 72; L.piles = { x: 790, step: 65, w: 56, h: 76 };
      L.gems = { x: 1012, y: 62, w: 122, h: 48, step: 130, perRow: 2, rowStep: 56 }; L.tray = { x: 1000, y: 50, w: 268, h: 336 };
      L.fav = { x: 1106, y: 298, s: 56 };
      L.rid = { x: 1000, y: 396, w: 268, h: 37, step: 43.5 };   // Stage C: four Riddle tiles under the tray
      L.line = { x: 288, y: 570, w: 704, h: 34 };
      L.hand = { x: 400, y: 612, w: 480, cw: 78, ch: 104, up: 5 }; L.deck = { x: 300, y: 614, w: 72, h: 98 }; L.stones = { x: 890, y: 642, s: 44, dx: 52, dy: 0 };
    }
    return L;
  }
  function wakeX(k) { return L.wake.x + k * L.wake.step + Math.floor(k / 3) * L.wake.gap; }
  var tb, bd, L, scale = 1;
  function fit() {
    var de = D.documentElement, dk = de.classList.contains('gxst-dock-top') ? parseFloat(getComputedStyle(de).getPropertyValue('--gxst-dock-h')) || 0 : 0;   // a docked lesson band (shell GXST) takes the top
    var vw = innerWidth, vh = innerHeight - dk, port = vh / vw > 1.15;
    var bw = port ? 400 : 1280, bh = port ? Math.max(720, Math.min(860, vh / vw * 400)) : 720;
    scale = Math.min(vw / bw, vh / bh); var W = vw / scale, H = vh / scale;
    var ox = port ? (W - bw) / 2 : (W - bw) / 2, oy = port ? Math.max(0, (H - bh) / 2) : (H - bh) / 2;
    L = layout(port, bw, bh);
    tb.style.width = bw + 'px'; tb.style.height = bh + 'px';
    tb.style.transform = 'translate(' + ox * scale + 'px,' + (oy * scale + dk) + 'px) scale(' + scale + ')';
    var tz = Math.max(1, (vw >= 1024 ? 16.2 : 14.2) / (15 * scale)); tb.style.setProperty('--tz', tz.toFixed(2)); tb.className = (port ? 'port' : 'land') + (tz > 1.1 ? ' tight' : '');  // text >= 14px on screen on phones, >= 16px on PC (UI-BAR 1)
    ['b-menu', 'b-rules', 'b-bulb'].forEach(function (id, i) { var e = D.getElementById(id); if (e) { e.style.left = L.btn[i][0] + 'px'; e.style.top = L.btn[i][1] + 'px'; } });
    bd.style.width = bw + 'px'; bd.style.height = bh + 'px';
  }

  // ---------------------------------------------------------------- legal targets for the current selection
  function myTurn() { var G = U.G; return G && !G.over && G.cur === 0 && !U.busy; }
  function moves() { return myTurn() ? ED.legalMoves(U.G) : []; }
  function hcard(id) { var S = U.G.seats[0]; for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === id) return S.hand[i]; }
  function sameSet(a, b) { return a.length === b.length && a.slice().sort().join() === b.slice().sort().join(); }
  function targets() {
    var T = { rows: {}, river: false, seats: {}, recs: {}, use: false, crown: false, fieldCards: {}, riverCards: false, eternals: {}, plaques: {}, riverStone: false };
    if (U.pend && U.pend.k === 'stone') { [0, 1, 2].forEach(function (r) { T.plaques[r] = 1; }); T.riverStone = true; return T; }
    var M = moves(); if (!M.length) return T;
    if (U.pend) {
      if (U.pend.k === 'wake') U.pend.opts.forEach(function (m) { T.eternals[m.wake] = 1; });
      if (U.pend.k === 'bonus') U.pend.opts.forEach(function (m) { T.plaques[m.bonusRow] = 1; });
      if (U.pend.k === 'gemTo') U.pend.opts.forEach(function (m) { T.eternals['w' + m.to] = 1; });
      return T;
    }
    if (!U.sel.length) return T;
    var c = hcard(U.sel[0]);
    M.forEach(function (m) {
      if (m.t === 'gem' && sameSet(m.cards, U.sel)) T.recs[m.rec] = 1;
      if (U.sel.length > 1) return;
      if (m.card !== c.id) return;
      if (m.t === 'field' && !!m.flip === !!U.flip[c.id]) T.rows[m.row] = 1;
      if (m.t === 'river') T.river = true;
      if (m.t === 'give') T.seats[m.to] = 1;
      if (m.t === 'ab') {
        if (c.ab === 'crown') T.crown = true;
        else if (c.ab === 'brew') T.recs[m.rec] = 1;
        else if (c.ab === 'maze') T.fieldCards[m.row + ':' + m.idx] = 1;
        else if (c.ab === 'coil') T.riverCards = true;
        else T.use = true;
      }
    });
    return T;
  }

  // ---------------------------------------------------------------- drawing
  function pos(x, y, w, h) { return 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; }
  function cardHTML(c, x, y, w, h, o) {
    o = o || {}; var cls = 'card', inner = '', st = pos(x, y, w, h) + ';--w:' + w + 'px', big = h >= 95;
    if (o.back) return '<div class="card back' + (o.cls ? ' ' + o.cls : '') + '" style="' + st + '"' + (o.attr || '') + '>' + svg(PRISM, 0, 'bk') + '</div>';
    if (c.k === 'n') {
      var cols = ED.cardCols(c, o.flip);
      st += ';background:' + (cols.length > 1 ? 'linear-gradient(90deg,' + FILL[cols[0]] + ' 0 50%,' + FILL[cols[1]] + ' 50% 100%)' : FILL[cols[0]]);
      inner = '<b class="num">' + c.n + '</b><span class="suits">' + cols.map(function (k) { return svg(SUIT[k], 0, 'suit s-' + k); }).join('') + '</span>';
    } else if (c.k === 'p') { cls += ' prism'; inner = svg(PRISM, 0, 'pz') + (big && !o.nocap ? '<span class="cap">Prism</span>' : ''); }
    else { cls += ' ab'; inner = '<span class="abe">' + emblem(c.of || c.ab) + '</span>' + (big ? '<span class="cap">' + (c.ab === 'crown' ? 'Crown' : 'Power') + '</span>' : ''); }
    if (o.cls) cls += ' ' + o.cls;
    return '<div class="' + cls + '" style="' + st + '" data-cid="' + c.id + '"' + (o.attr || '') + '>' + inner + '</div>';
  }
  U.cardHTML = cardHTML;
  function stoneHTML(s, k, x, y, size, o) {   // Signal stone: the same glass disc everywhere, coloured and lettered by player
    o = o || {}; return '<i class="stone' + (o.cls ? ' ' + o.cls : '') + '" style="' + pos(x, y, size, size) + ';--w:' + size + 'px;--sc:' + COL[(U.view || U.G).seats[s].color] + '" data-fly="s' + s + '-' + k + '"' + (o.attr || '') + '><b>' + NAMES[s].charAt(0) + '</b>' + (o.n ? '<em>' + o.n + '</em>' : '') + '</i>';
  }
  function eternalHTML(id, x, y, w, h, o) {
    o = o || {};
    return '<div class="eternal' + (o.cls ? ' ' + o.cls : '') + '" style="' + pos(x, y, w, h) + ';--w:' + w + 'px" data-eid="' + id + '" data-fly="e-' + id + '"' + (o.attr || '') + '>' + emblem(id) + (o.noCurse ? '' : curseHTML(id)) + (o.gem ? '<i class="gem"></i>' : '') + '</div>';
  }
  function starIcon(lit, cls) { return '<i class="star' + (lit ? ' lit' : '') + (cls ? ' ' + cls : '') + '">' + svg('<path d="M10 1l2.6 6 6.4.5-5 4.2 1.6 6.3L10 14.6 4.4 18l1.6-6.3-5-4.2 6.4-.5z"/>') + '</i>'; }
  // Stage C: Riddles (C4-C8). Glyphs, which Riddles the selected card would solve, the board / tiles
  var RID_ORDER = ['ladder', 'rainbow', 'twins', 'tide'];
  var RID_GLYPH = {
    ladder: '<path d="M3 17h5v-4h4V9h5V3" fill="none" stroke="currentColor" stroke-width="2.6"/>',
    rainbow: '<path d="M2 16a8 8 0 0 1 16 0M6 16a4 4 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="2.6"/>',
    twins: '<circle cx="6" cy="10" r="4.5"/><circle cx="14" cy="10" r="4.5"/>',
    tide: '<path d="M1 8c3-3 6 3 9 0s6 3 9 0M1 14c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="currentColor" stroke-width="2.4"/>'
  };
  var KEY_ICON = '<circle cx="6" cy="7" r="4"/><path d="M9 9l8 8M14 14l2-2M16 16l2-2" fill="none" stroke="currentColor" stroke-width="2.4"/>';
  function isC() { return U.G && U.G.stage === 'C'; }
  // {ids: {riddleId: 1}, rows: {r: [names]}} for the selected card going to a row that it would finish (C4: tested before the row is cleared)
  function wouldSolve(G, T) {
    var W = { ids: {}, rows: {} };
    if (!isC() || U.sel.length !== 1) return W;
    var c = hcard(U.sel[0]); if (!c) return W;
    Object.keys(T.rows).forEach(function (r) {
      var row = G.rows[+r]; if (ED.openSpaces(row) !== 1) return;
      var hits = ED.puzzleHits(G, row, { card: c, flip: !!U.flip[c.id] }); if (!hits.length) return;
      W.rows[r] = hits.map(function (id) { return ED.PUZZLES[id].name; }); hits.forEach(function (id) { W.ids[id] = 1; });
    });
    return W;
  }
  function ridHTML(G, W) {   // the goal strip shows the four Riddles; wide screens also list them by name
    var g = L.goal, z = L.rid, h = [], keys = G.keys || 0;
    h.push('<div class="ridboard" style="' + pos(g.x, g.y, g.w, g.h) + '" data-what="riddles" aria-label="Riddles: ' + keys + ' of 4 Keys"><b>Keys ' + keys + ' of 4</b>');
    RID_ORDER.forEach(function (id) { h.push('<i class="rid mini' + (G.puz[id] ? ' solved' : '') + (W.ids[id] ? ' would' : '') + '">' + svg(RID_GLYPH[id]) + '</i>'); });
    h.push('</div>'); if (L.port) return h;
    RID_ORDER.forEach(function (id, i) {
      h.push('<div class="rid tile' + (G.puz[id] ? ' solved' : '') + (W.ids[id] ? ' would' : '') + '" style="' + pos(z.x, z.y + i * z.step, z.w, z.h) + '" data-what="riddles" data-rid="' + id + '">' +
        svg(RID_GLYPH[id]) + '<span>' + ED.PUZZLES[id].name + '</span>' + (G.puz[id] ? svg(KEY_ICON, 0, 'key') : '') + '</div>');
    });
    return h;
  }
  // printed mark in an empty space: which way this row runs
  var MARK = { up: '<path d="M5 13l5-6 5 6"/>', down: '<path d="M5 7l5 6 5-6"/>', free: '<circle cx="10" cy="10" r="1.6"/>', river: '<path d="M3 10c2.300-3 4.600 3 7 0s4.600 3 7 0"/>' };
  function mark(k) { return svg(MARK[k], 0, 'mark'); }
  function render() {
    var G = U.view || U.G, T = targets(), h = [], S0 = G.seats[0], ord = [], W = wouldSolve(G, T), k; U.W = W;
    for (var s = 1; s < G.np; s++) ord.push(s);
    // the printed board
    var bz = L.board; h.push('<div class="board" style="' + pos(bz.x, bz.y, bz.w, bz.h) + '"></div>');
    if (L.tray) h.push('<div class="tray" style="' + pos(L.tray.x, L.tray.y, L.tray.w, L.tray.h) + '"></div>');
    // goal strip
    var gz = L.goal, nS = ED.nStars(G);
    if (isC()) h = h.concat(ridHTML(G, W));
    else {
      h.push('<div class="starboard" style="' + pos(gz.x, gz.y, gz.w, gz.h) + '" data-what="stars"><b>Stars ' + nS + ' of 4</b>');
      for (k = 0; k < 4; k++) h.push(starIcon(k < nS, 'goal'));
      h.push('</div>');
    }
    // teammates' mats: name, hand, deck, stones at home
    var zs = L.seat, n0 = ord.length, mw = zs.col ? zs.w : (zs.w - zs.gap * (n0 - 1)) / n0, mh = zs.col ? Math.min(200, (zs.h - zs.gap * (n0 - 1)) / n0) : zs.h;
    ord.forEach(function (s, i) {
      var S = G.seats[s], x = zs.x + (zs.col ? 0 : i * (mw + zs.gap)), y = zs.y + (zs.col ? i * (mh + zs.gap) : 0), P = L.port;
      var reveal = G.reveal >= 0 && G.turn - G.reveal <= 1, cw = P ? 22 : 54, ch = P ? 32 : 78, hy = P ? 25 : Math.max(66, mh / 2 - 30), span = P ? 20 : 54;
      h.push('<div class="seat' + (G.cur === s && !G.over && !U.cap ? ' active' : '') + (T.seats[s] ? ' tgt' : '') + '" style="' + pos(x, y, mw, mh) + ';--sc:' + COL[S.color] + '" data-seat="' + s + '"><span class="sname">' + NAMES[s] + '</span>');
      var hs = S.hand.length, st = hs > 1 ? Math.min(P ? 8 : 27, span / (hs - 1)) : 0;
      S.hand.forEach(function (c, q) { h.push(cardHTML(c, (P ? 5 : 12) + q * (reveal && P ? Math.min(23, 46 / Math.max(1, hs - 1)) : st), hy, cw, ch, { back: !reveal, cls: 'mini' })); });
      if (!(reveal && P)) {
        h.push('<div class="pile' + (S.deck.length ? '' : ' none') + '" style="' + pos(P ? 46 : 128, hy, cw, ch) + ';--n:' + Math.min(4, S.deck.length) + '" data-pile="' + s + '"><span class="pn">' + S.deck.length + '</span></div>');
        var home = S.discs.filter(function (d) { return d == null; }).length, fk = S.discs[0] == null ? 0 : 1;
        if (home) h.push(stoneHTML(s, fk, P ? 71 : 200, P ? 24 : hy + 17, P ? 32 : 44, { n: home > 1 ? home : 0 }));
      }
      h.push('</div>');
    });
    // Favor token with its count
    var fz = L.fav;
    h.push('<i class="favor' + (G.favors ? '' : ' spent') + '" style="' + pos(fz.x, fz.y, fz.s, fz.s) + '" data-what="favor">' + svg('<path d="M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z"/>') + '<em>' + G.favors + '</em></i>');
    h.push('<span class="ptag on-felt" style="left:' + (fz.x - 12) + 'px;top:' + (fz.y + fz.s + 2) + 'px;width:' + (fz.s + 24) + 'px">Favor</span>');
    // waking line + star sources
    var wk = L.wake;
    for (k = 0; k < 9; k++) {
      var w = G.woke[k], x = wakeX(k), tk = w && T.eternals['w' + k];
      if (w) h.push(eternalHTML(w.id, x, wk.y, wk.sw, wk.sh, { gem: !!w.gem, noCurse: !!w.gem, cls: 'woke' + (tk ? ' tgt' : '') + (w.gem ? '' : ' cursed'), attr: ' data-woke="' + k + '"' }));
      else h.push('<div class="slot wk" style="' + pos(x, wk.y, wk.sw, wk.sh) + '" data-what="wake"><b>' + (k + 1) + '</b></div>');
    }
    ['g13', 'g46', 'e9'].forEach(function (id, q) {
      h.push('<div class="src" data-what="src" data-src="' + id + '" style="left:' + (wakeX(q * 3 + 2) + wk.sw + (L.port ? 1 : 6)) + 'px;top:' + (wk.y + wk.sh / 2 - (L.port ? 11 : 14)) + 'px">' + starIcon(G.stars[id]) + '</div>');
    });
    // Field rows
    G.rows.forEach(function (row, r) {
      var y = L.rows[r].y, pl = T.plaques[r];
      h.push('<div class="plaque ' + row.rule + (pl ? ' tgt' : '') + (row.closed ? ' closed' : '') + '" style="' + pos(L.plaq.x, y, L.plaq.w, L.ch) + '" data-plaque="' + r + '"><span class="pic">' +
        svg(row.rule === 'up' ? '<path d="M10 3l7 9h-4v5H7v-5H3z"/>' : row.rule === 'down' ? '<path d="M10 17l7-9h-4V3H7v5H3z"/>' : '<path d="M1 10l5-5v3h8V5l5 5-5 5v-3H6v3z"/>') + (r === 2 ? starIcon(G.stars.lap4, 'mini') : '') + '</span><span class="plbl">' + (row.rule === 'up' ? 'Up' : row.rule === 'down' ? 'Down' : 'Any') + '</span></div>');
      for (var col = 0; col < 6; col++) {
        var x = L.cx + col * L.cstep, ei = col - (6 - row.et.length);
        if (col < row.cards.length) { var X = row.cards[col]; h.push(cardHTML(X.card, x, y, L.cw, L.ch, { flip: X.flip, cls: T.fieldCards[r + ':' + col] ? 'tgt' : '', attr: ' data-fc="' + r + ':' + col + '"' })); }
        else if (ei >= 0) h.push(eternalHTML(row.et[ei], x, y, L.cw, L.ch, { cls: 'sleep' + (U.pend && U.pend.k === 'wake' && T.eternals[row.et[ei]] && U.pend.row === r ? ' tgt' : '') }));
        else h.push('<div class="slot' + (col === row.cards.length && T.rows[r] ? ' tgt' : '') + '" style="' + pos(x, y, L.cw, L.ch) + '" data-row="' + r + '">' + mark(row.rule) + '</div>');
      }
    });
    // River, then its Prisms, the used pile and the crown pile
    var ry = L.river.y, pz = L.piles, nr = Math.max(5, G.river.length), rst = L.rstep * 5 / nr;
    h.push('<div class="riverbed' + (T.river ? ' on' : '') + '" style="' + pos(bz.x + 6, ry - 5, bz.w - 12, L.ph + 9) + '" data-river="1"></div>');
    h.push('<div class="plaque river' + (T.riverStone ? ' tgt' : '') + '" style="' + pos(L.plaq.x, ry, L.plaq.w, L.ph) + '" data-plaque="3"><span class="pic">' + svg('<path d="M1 7c3-3 6 3 9 0s6 3 9 0M1 13c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="currentColor" stroke-width="2.6"/>') + '</span><span class="plbl">River</span></div>');
    for (k = 0; k < nr; k++) {
      var rc = G.river[k], x2 = L.cx + k * rst;
      if (rc) h.push(cardHTML(rc, x2, ry, L.rw, L.ph, { cls: T.riverCards ? 'tgt' : '', attr: T.riverCards ? ' data-coil="1"' : ' data-river="1"' }));
      else h.push('<div class="slot rs' + (T.river && k === G.river.length ? ' tgt' : '') + '" style="' + pos(x2, ry, L.rw, L.ph) + '" data-river="1">' + mark('river') + '</div>');
    }
    var px = function (q) { return pz.x + q * pz.step; }, lbl = function (q, t) { h.push('<span class="ptag" style="left:' + (px(q) - 10) + 'px;top:' + (ry + pz.h) + 'px;width:' + (pz.w + 20) + 'px">' + t + '</span>'); };
    h.push('<div class="lastlight" style="' + pos(px(0), ry, pz.w, pz.h) + '" data-what="bonus">' + svg('<circle cx="10" cy="10" r="6"/>') + '</div>');
    G.bonus.forEach(function (c) { h.push(cardHTML(c, px(0), ry, pz.w, pz.h, { nocap: 1, attr: ' data-what="bonus"' })); });
    if (G.bonus.length) h.push('<em class="cnt" style="left:' + (px(0) + pz.w - 13) + 'px;top:' + (ry - 4) + 'px">' + G.bonus.length + '</em>');
    lbl(0, G.bonus.length ? 'Prism' : 'Last');
    var top = G.discard[G.discard.length - 1];
    h.push('<div class="slot dpile' + (T.use ? ' tgt' : '') + '" style="' + pos(px(1), ry, pz.w, pz.h) + '" data-use="1"></div>');
    if (top) h.push(cardHTML(top, px(1), ry, pz.w, pz.h, { nocap: 1, cls: 'discard mid' + (T.use ? ' tgt' : ''), attr: ' data-use="1"' }));
    lbl(1, 'Used');
    var nc = G.crown.length;
    h.push('<div class="slot cs' + (T.crown ? ' tgt' : '') + (nc ? ' has' : '') + '" style="' + pos(px(2), ry, pz.w, pz.h) + '" data-crown="1" data-what="crown">' + svg(EMB.crown, '0 0 40 40', 'ghost') + '<b>' + nc + '/3</b></div>');
    h.push('<div class="src cr" data-what="src" data-src="crown3" style="left:' + (px(2) + pz.w - 12) + 'px;top:' + (ry - 5) + 'px">' + starIcon(G.stars.crown3, 'mini') + '</div>');
    lbl(2, 'Crown');
    // Signal stones lie on the next free space of the row (or River) they point at
    [0, 1, 2, 3].forEach(function (d) {
      var j = 0, R = d === 3 ? null : G.rows[d], at = R ? Math.min(5, R.cards.length) : Math.min(4, G.river.length), sx = L.cx + at * (R ? L.cstep : L.rstep), sy = (R ? L.rows[d].y + L.ch : ry + L.ph) - 32;
      G.seats.forEach(function (S, s) { S.discs.forEach(function (v, k) { if (v !== d) return; h.push(stoneHTML(s, k, sx - 3 + (j % 2) * 24, sy - Math.floor(j / 2) * 30, 32, { cls: 'placed' })); j++; }); });
    });
    // Gem recipes: paper slips, each with its cut gem until it is made
    G.recipes.forEach(function (rec, i) {
      var g = L.gems, x = g.x + (i % g.perRow) * g.step, y = g.y + Math.floor(i / g.perRow) * g.rowStep, used = G.used[rec];
      h.push('<div class="rec' + (used ? ' used' : '') + (T.recs[rec] ? ' tgt' : '') + '" style="' + pos(x, y, g.w, g.h) + '" data-rec="' + rec + '">' + (used ? svg('<path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3"/>', 0, 'done') : '<i class="gem"></i>') + '<span>' + REC_LABEL[rec] + '</span>' + (rec === 'r159' ? starIcon(G.stars.r159, 'mini') : '') + '</div>');
    });
    // the one line
    h.push('<div class="line' + (U.why ? ' warn' : '') + '" style="' + pos(L.line.x, L.line.y, L.line.w, L.line.h) + '" role="status"><span>' + prompt() + '</span>' + (U.cap ? svg('<path d="M3 4l6 6-6 6M10 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/>', 0, 'ff') : '') + '</div>');
    // my seat: deck, stones, hand
    h.push('<div class="pile mine' + (S0.deck.length ? '' : ' none') + (G.cur === 0 && !G.over ? ' active' : '') + '" style="' + pos(L.deck.x, L.deck.y, L.deck.w, L.deck.h) + ';--n:' + Math.min(6, S0.deck.length) + ';--sc:' + COL[S0.color] + '" data-pile="0"><span class="pn">' + S0.deck.length + '</span></div>');
    S0.discs.forEach(function (d, k) { var q = L.stones; if (d == null) h.push(stoneHTML(0, k, q.x + k * q.dx, q.y + k * q.dy, q.s, { cls: 'mine' + (U.pend && U.pend.k === 'stone' && U.pend.i === k ? ' lift' : ''), attr: ' data-stone="' + k + '"' })); });
    var n = S0.hand.length, hz = L.hand, step = n > 1 ? Math.min(hz.cw + 8, (hz.w - hz.cw) / (n - 1)) : 0, x0 = hz.x + (hz.w - (hz.cw + step * (n - 1))) / 2;
    S0.hand.forEach(function (c, i) {
      var on = U.sel.indexOf(c.id) >= 0;
      h.push(cardHTML(c, x0 + i * step, hz.y - (on ? hz.up : 0), hz.cw, hz.ch, { flip: U.flip[c.id], cls: 'hand' + (on ? ' on' : ''), attr: ' data-hand="' + c.id + '"' }));
    });
    var before = snap();
    bd.innerHTML = h.join('');
    if (U.why) U.why.bad.forEach(function (q) { bd.querySelectorAll(q).forEach(function (e) { e.classList.add('bad'); }); });
    if (U.hl) U.hl.forEach(function (q) { bd.querySelectorAll(q).forEach(function (e) { e.classList.add('hl'); }); });
    U.flew = false; flip(before); clearTimeout(U.tipT);
    if (window.GXH) { if (U.flew && phaseId()) { GXH.phase(null); U.tipT = setTimeout(function () { GXH.phase(phaseId()); }, 720 / U.speed); } else GXH.phase(phaseId()); }   // a tip waits until its piece has landed
  }
  function prompt() {
    var G = U.G; if (G.over) return ''; if (U.why) return U.why.txt; if (U.cap) return U.cap; if (!myTurn()) return G.cur ? NAMES[G.cur] + '’s turn' : '';
    if (U.pend) return { wake: 'Choose the Sleeper to wake', bonus: 'Pick a row: any order from now on', gemTo: 'Give the Gem to a Sleeper', stone: 'Put your stone on a row' }[U.pend.k];
    if (U.sel.length > 1) return 'Tap a glowing Gem recipe';
    if (U.sel.length) { var wn = []; Object.keys(U.W.rows).forEach(function (r) { U.W.rows[r].forEach(function (n) { if (wn.indexOf(n) < 0) wn.push(n); }); }); return wn.length ? 'This row solves ' + wn.join(' and ') + ': a Key!' : 'Tap a glowing spot'; }
    return isC() ? 'Your turn: ' + (G.keys || 0) + ' of 4 Keys' : 'Your turn: tap a card';
  }
  // FLIP: cards, Sleepers and stones travel from where they were; cards that leave the table fly to the used pile
  var calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function key(e) { return e.dataset.cid || e.dataset.fly; }
  function snap() { var o = {}; bd.querySelectorAll('[data-cid],[data-fly]').forEach(function (e) { o[key(e)] = { r: e.getBoundingClientRect(), e: e }; }); return o; }
  function fly(e, dx, dy, back) {
    U.flew = true;
    var t = 'transform ' + (0.65 / U.speed) + 's cubic-bezier(.3,.7,.2,1)', to = 'translate(' + dx + 'px,' + dy + 'px)', z = e.style.zIndex; e.style.zIndex = 20;
    e.style.transition = 'none'; e.style.transform = back ? '' : to;
    requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transition = t; e.style.transform = back ? to : ''; }); });
    setTimeout(function () { if (back) e.remove(); else { e.style.zIndex = z; e.style.transition = ''; } }, 700 / U.speed);
  }
  function flip(before) {
    var from = U.from; U.from = null; if (!U.anim || calm.matches) return; var now = {};
    bd.querySelectorAll('[data-cid],[data-fly]').forEach(function (e) {
      now[key(e)] = 1; var a = before[key(e)] ? before[key(e)].r : e.dataset.cid ? from : null; if (!a) return; var b = e.getBoundingClientRect();
      var dx = (a.left - b.left) / scale, dy = (a.top - b.top) / scale; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      fly(e, dx, dy);
    });
    var dp = bd.querySelector('.dpile').getBoundingClientRect(), used = {}; (U.view || U.G).discard.forEach(function (c) { used[c.id] = 1; });
    Object.keys(before).forEach(function (id) {
      if (now[id] || !used[id] || before[id].e.classList.contains('discard')) return;
      var b = before[id]; b.e.classList.remove('hl', 'tgt'); bd.appendChild(b.e); b.e.style.pointerEvents = 'none'; fly(b.e, (dp.left - b.r.left) / scale, (dp.top - b.r.top) / scale, true);
    });
  }

  // ---------------------------------------------------------------- a turn as a story: one event per frame, each with a caption and its pieces lit
  function cname(c) { return c.k === 'n' ? c.c.join('/') + ' ' + c.n : c.k === 'p' ? 'a Prism' : 'a power card'; }
  function rowName(row) { return RULE_NAME[row.rule]; }
  function frames(A, m, B, s) {
    var F = [], V = A, me = s === 0, who = me ? 'You' : NAMES[s], vb = function (v) { return who + ' ' + (me ? v.replace(/^(\w+?)(s)( |$)/, '$1$3') : v); }, seat = me ? '.pile.mine' : '[data-seat="' + s + '"]';
    var ids = m.cards || [m.card], cs = ids.map(function (id) { return A.seats[s].hand.filter(function (c) { return c.id === id; })[0]; }), c0 = cs[0];
    function step(cap, hl, fn, snd) { V = ED.clone(V); fn(V); F.push({ view: V, cap: cap, hl: hl, snd: snd }); }
    function drop(v) { v.seats[s].hand = v.seats[s].hand.filter(function (c) { return ids.indexOf(c.id) < 0; }); }
    var cid = ids.map(function (id) { return '[data-cid="' + id + '"]'; });
    if (m.t === 'field') step(vb('plays ') + cname(c0) + ' on the ' + rowName(A.rows[m.row]) + '.', cid.concat(seat, '[data-plaque="' + m.row + '"]'), function (v) { drop(v); v.rows[m.row].cards.push({ card: c0, flip: !!m.flip, by: s }); }, 'card');
    else if (m.t === 'river') step(vb('drops ') + cname(c0) + ' in the River.', cid.concat(seat), function (v) { drop(v); v.river.push(c0); }, 'card');
    else if (m.t === 'gem') step(vb('spends ') + cs.map(cname).join(', ') + ' to make the “' + REC_LABEL[m.rec] + '” Gem.', cid.concat(seat, '[data-rec="' + m.rec + '"]'), function (v) { drop(v); v.river = v.river.concat(cs); }, 'card');
    else if (m.t === 'give') step(m.to === 0 ? who + ' gives you ' + cname(c0) + '. One Favor spent.' : vb('gives ') + NAMES[m.to] + (me ? ' ' + cname(c0) : ' a card') + '. One Favor spent.', [seat, '.favor', m.to === 0 ? cid[0] : '[data-seat="' + m.to + '"]'], function (v) { drop(v); v.favors = B.favors; v.seats[m.to].hand.push(c0); }, 'clack');
    else if (m.t === 'ab') {
      var E = ED.ETERNALS[c0.of];
      if (c0.ab === 'crown') step(vb('adds ') + 'a crown: ' + B.crown.length + ' of 3.', [seat, '.slot.cs'], function (v) { drop(v); v.crown.push(c0); }, 'card');
      else if (c0.ab === 'maze') step(vb('swaps ') + 'a power card with ' + cname(A.rows[m.row].cards[m.idx].card) + ' on the ' + rowName(A.rows[m.row]) + '.', cid.concat(seat), function (v) { drop(v); var o = v.rows[m.row].cards[m.idx].card; v.rows[m.row].cards[m.idx] = { card: c0, flip: false, by: s }; v.seats[s].hand.push(o); }, 'card');
      else {
        step(vb('uses ') + E.name + '’s power: ' + E.pow.charAt(0).toLowerCase() + E.pow.slice(1) + '.', cid.concat(seat, c0.ab === 'bones' ? '.favor' : []), function (v) { drop(v); v.discard.push(c0); if (c0.ab === 'bones') v.favors = B.favors; if (c0.ab === 'lantern') v.reveal = B.reveal; }, 'card');
        if (c0.ab === 'mirror') step('A used Prism goes back on the River pile.', ['.cnt', '[data-what="bonus"]'], function (v) { v.bonus = ED.clone(B.bonus); v.discard = ED.clone(B.discard); }, 'card');
        if (c0.ab === 'coil') step(vb('takes ') + m.take.length + ' from the River.', [seat], function (v) { v.river = v.river.filter(function (c) { if (m.take.indexOf(c.id) < 0) return true; v.seats[s].hand.push(c); return false; }); }, 'card');
      }
    }
    B.log.forEach(function (e) {
      if (e.ev === 'puzzle') step(ED.PUZZLES[e.id].name + ' solved: a Key! That is ' + ((V.keys || 0) + 1) + ' of 4.', ['.ridboard', '[data-rid="' + e.id + '"]'], function (v) { v.puz[e.id] = 1; v.keys = (v.keys || 0) + 1; }, 'star');
      if (e.ev === 'wake') step('Row full! ' + ED.ETERNALS[e.id].name + ' wakes: ' + curseShort(e.id) + ' on the rows. ' + (me ? 'You get' : who + ' gets') + ' its 8 cards.', ['[data-woke][data-eid="' + e.id + '"]', seat], function (v) {
        var r = v.rows[e.row]; v.discard = v.discard.concat(r.cards.map(function (x) { return x.card; })); v.rows[e.row] = ED.clone(B.rows[e.row]); v.woke.push({ id: e.id, gem: null, by: s }); v.seats[s].deck = v.seats[s].deck.concat(A.decks[e.id]); }, 'wake');
      if (e.ev === 'closed') step(e.row === 1 ? 'The Down row is done. All Favors come back.' : e.row === 0 ? 'The Up row is done. Another row now takes any order.' : 'The Any row is done.', ['[data-plaque="' + e.row + '"]', e.row === 1 ? '.favor' : '.none'], function (v) { v.rows = ED.clone(B.rows); v.favors = B.favors; }, 'wake');
      if (e.ev === 'gem') step('The Gem covers ' + ED.ETERNALS[A.woke[e.to].id].name + ': its curse stops.', ['[data-woke="' + e.to + '"]', '[data-rec="' + e.rec + '"]'], function (v) { v.used[e.rec] = 1; v.woke[e.to].gem = e.rec; }, 'gem');
      if (e.ev === 'prism') step('The River is full: ' + (me ? 'you take' : who + ' takes') + ' a Prism. ' + (B.bonus.length ? B.bonus.length + ' left.' : 'None left: beware the next one!'), [seat, '[data-what="bonus"]', '.riverbed'], function (v) { var p = v.bonus.pop(); v.seats[s].hand.push(p); v.discard = v.discard.concat(v.river); v.river = []; }, 'gem');
      if (e.ev === 'star') step('A Star lights up: ' + ED.STARS[e.k] + '. ' + (ED.nStars(V) + 1) + (isC() ? ' lit.' : ' of 4!'), ['.starboard', '[data-src="' + e.k + '"]'], function (v) { v.stars[e.k] = 1; }, 'star');
    });
    return F;
  }
  function rectOf(q) { var e = bd.querySelector(q); return e ? e.getBoundingClientRect() : null; }
  // hold a frame; a tap on the table ends it early, an open window pauses it
  function hold(ms) {
    return new Promise(function (ok) {
      var left = ms / U.speed, iv = setInterval(function () { if (D.querySelector('.win-bg')) return; left -= 50; if (left <= 0) done(); }, 50);
      function done() { clearInterval(iv); U.skip = null; ok(); } U.skip = done;
    });
  }
  async function tell(A, m, s, src) {   // returns false when another game replaced this one meanwhile
    var tok = U.seq, B = ED.clone(U.G), F = frames(A, m, B, s);
    for (var i = 0; i < F.length; i++) {
      U.view = F[i].view; U.cap = F[i].cap; U.hl = F[i].hl; U.from = i ? null : src; sfx(F[i].snd); render();
      await hold(s ? 1700 : F.length > 1 ? 1400 : 900); if (tok !== U.seq) return false;
    }
    U.view = U.cap = U.hl = null; U.from = s ? null : rectOf('.pile.mine'); return true;
  }
  function stopTell() { U.seq++; U.view = U.cap = U.hl = null; U.busy = false; if (U.skip) U.skip(); }

  // ---------------------------------------------------------------- input
  function act(m, src) {
    if (!myTurn()) return false;
    var G = U.G, A = ED.clone(G);
    if (isC() && U.pickN) m = Object.assign({}, m, { pick: U.pickN });   // C3: the Star card number the player chose
    if (!ED.play(G, m)) return false;
    U.sel = []; U.pend = null; save();
    var after = function () { U.busy = false; render(); if (U.G.over) setTimeout(endWin, 900 / U.speed); else runAI(); };
    if (!U.anim) { after(); return true; }
    U.busy = true; tell(A, m, 0, src || null).then(function (ok) { if (ok) after(); });
    return true;
  }

  // ---------------------------------------------------------------- refusals: the table says why (never a toast)
  function refuse(txt, bad) {
    U.why = { txt: txt, bad: bad || [] }; clearTimeout(U.whyT); U.whyT = setTimeout(function () { U.why = null; render(); }, 3500); sfx('low'); render();
  }
  function fcSel(r, i) { return '[data-fc="' + r + ':' + i + '"]'; }
  function whyField(c, r) {
    var G = U.G, w = ED.fieldWhy(G, c, r, !!U.flip[c.id]); if (!w) return null;
    var two = c.k === 'n' && c.c.length > 1;
    switch (w.code) {
      case 'closed': return { txt: 'That row is closed', bad: ['[data-plaque="' + r + '"]'] };
      case 'ab': return { txt: 'Power cards cannot go on the Field', bad: [] };
      case 'curse': return { txt: 'Cursed: ' + curseText(G.woke[w.w].id).replace(/ \(.*\)/, '').replace(' on the Field.', ''), bad: ['[data-woke="' + w.w + '"]'] };
      case 'edge': return { txt: two && ED.fieldWhy(G, c, r, !U.flip[c.id]) === null ? 'Turn the card: edges touch' : 'Touching colours must differ', bad: [fcSel(r, w.i)] };
      case 'same': return { txt: 'Same number as its neighbour', bad: [fcSel(r, w.i)] };
      case 'up': return { txt: 'Up row: higher than ' + w.n, bad: [fcSel(r, w.i)] };
      case 'down': return { txt: 'Down row: lower than ' + w.n, bad: [fcSel(r, w.i)] };
    }
  }
  var REC_NEED = { any1: 'one card', any2: 'two cards', any3: 'three cards', col3: 'three of one colour', dif3: 'three different colours', n19: 'a 1 or a 9', pair: 'two of the same number', trip: 'three of the same number', r159: 'a 1, a 5 and a 9' };
  function whyGem(rec, sel) {
    var G = U.G, bad = ['[data-rec="' + rec + '"]']; sel.forEach(function (id) { bad.push('[data-hand="' + id + '"]'); });
    if (G.used[rec]) return { txt: 'That Gem is already made', bad: bad };
    if (!ED.RECIPES[rec] || G.woke.every(function (w) { return w.gem; })) return { txt: G.woke.length ? 'Every awake Sleeper has a Gem' : 'No Sleeper is awake yet', bad: bad };
    return { txt: 'Needs ' + REC_NEED[rec], bad: bad };
  }
  function whyAb(c) {
    var G = U.G;
    if (c.ab === 'mirror' && !G.discard.some(function (x) { return x.k === 'p'; })) return { txt: 'No Prism in the Used pile', bad: ['[data-use="1"]'] };
    if (c.ab === 'coil' && !G.river.length) return { txt: 'The River is empty', bad: ['[data-river="1"]'] };
    if (c.ab === 'maze' && !G.rows.some(function (r) { return r.cards.length; })) return { txt: 'No Field card to swap', bad: [] };
    if (c.ab === 'brew' && G.woke.every(function (w) { return w.gem; })) return { txt: 'Every awake Sleeper has a Gem', bad: [] };
    return { txt: { crown: 'Tap the Crown pile', lantern: 'Tap the Used pile', bones: 'Tap the Used pile', mirror: 'Tap the Used pile', maze: 'Tap a Field card to swap', coil: 'Tap a River card', brew: 'Tap a Gem recipe' }[c.ab] || 'Tap a glowing spot', bad: [] };
  }
  function onTap(e) {
    var t = e.target.closest('[data-hand],[data-row],[data-river],[data-coil],[data-seat],[data-rec],[data-use],[data-crown],[data-fc],[data-eid],[data-plaque],[data-stone],[data-what],[data-pile],#b-menu,#b-rules');
    if (t && U.sel.length) t = t.closest('[data-seat]') || t;   // a picked card goes to the teammate, wherever their mat is tapped
    if (!t && U.busy) { if (U.skip) U.skip(); return; }
    if (!t) { U.why = null; if (U.sel.length || U.pend) { U.sel = U.pend && U.pend.card && (U.pend.k === 'wake' || U.pend.k === 'bonus') ? [U.pend.card] : []; U.pend = null; render(); } else if (document.querySelector('.line.warn')) render(); return; }
    if (t.id === 'b-menu') return menuWin();
    if (t.id === 'b-rules') return rulesWin();
    if (U.busy) { if (U.skip) U.skip(); return; }   // a tap while others play moves on to the next step
    var G = U.G, d = t.dataset, M = moves(), sel = U.sel; U.why = null; clearTimeout(U.whyT);
    if (d.stone != null) { if (G.over) return; U.pend = U.pend && U.pend.k === 'stone' && U.pend.i === +d.stone ? null : { k: 'stone', i: +d.stone }; U.sel = []; sfx('clack'); return render(); }
    if (U.pend && U.pend.k === 'stone') {
      var at = d.plaque != null ? +d.plaque : d.river || d.coil ? 3 : null;
      if (at != null) { ED.setDisc(G, 0, U.pend.i, at); U.pend = null; sfx('clack'); save(); return render(); }
    }
    
    if (U.pend && U.pend.k === 'wake' && d.eid && U.pend.opts.some(function (m) { return m.wake === d.eid; })) return act(U.pend.opts.filter(function (m) { return m.wake === d.eid; })[0], U.pend.src);
    if (U.pend && U.pend.k === 'bonus' && d.plaque != null) { var bm = U.pend.opts.filter(function (m) { return m.bonusRow === +d.plaque; })[0]; if (bm) return act(bm, U.pend.src); }
    if (U.pend && U.pend.k === 'gemTo' && d.woke != null) { var gm = U.pend.opts.filter(function (m) { return m.to === +d.woke; })[0]; if (gm) return act(gm); }
    if (d.hand) {
      if (!myTurn()) return inspectCard(hcard(d.hand));
      U.pend = null;
      var c = hcard(d.hand), i = sel.indexOf(c.id);
      if (i >= 0) {
        if (sel.length === 1 && c.k === 'n' && c.c.length > 1) { U.flip[c.id] = !U.flip[c.id]; sfx('card'); }
        else sel.splice(i, 1);
      } else {
        var grown = sel.concat([c.id]);
        if (sel.length && M.some(function (m) { return m.t === 'gem' && grown.every(function (id) { return m.cards.indexOf(id) >= 0; }); })) U.sel = grown;
        else {
          U.sel = [c.id];
          if (c.k === 'n' && c.c.length > 1) { var f = !!U.flip[c.id]; if (!M.some(function (m) { return m.t === 'field' && m.card === c.id && !!m.flip === f; }) && M.some(function (m) { return m.t === 'field' && m.card === c.id; })) U.flip[c.id] = !f; }
        }
        sfx('tick');
      }
      return render();
    }
    if (U.pend && U.pend.k !== 'stone' && myTurn() && !d.hand) return refuse({ wake: 'Pick a glowing Sleeper', bonus: 'Pick a glowing row', gemTo: 'Pick a glowing Sleeper' }[U.pend.k], []);
    if (!myTurn() || !sel.length) return inspect(t);
    var c0 = hcard(sel[0]), src = tb.querySelector('[data-hand="' + c0.id + '"]'), sr = src && src.getBoundingClientRect();
    var pick = function (f) { return M.filter(function (m) { return m.card === c0.id && f(m); }); };
    if (d.row != null && sel.length === 1) {
      var fm = pick(function (m) { return m.t === 'field' && m.row === +d.row && !!m.flip === !!U.flip[c0.id]; });
      if (fm.length === 1) return act(fm[0], sr);
      if (fm.length > 1) { U.pend = fm[0].wake ? { k: 'wake', opts: fm, row: +d.row, src: sr, card: c0.id } : { k: 'bonus', opts: fm, src: sr, card: c0.id }; U.sel = []; tb.querySelector('[data-hand="' + c0.id + '"]'); sfx('tick'); return render(); }
    }
    if (d.coil && c0.ab === 'coil') {   // R41: take the tapped card and any after it, at most two
      var ri = 0; G.river.forEach(function (x, i) { if (tb.querySelector('[data-cid="' + x.id + '"]') === t) ri = i; });
      var ids = G.river.slice(ri).map(function (x) { return x.id; }), cm = ids.length <= 2 ? pick(function (m) { return m.t === 'ab' && m.take && m.take.length === ids.length && m.take[0] === ids[0]; })[0] : null;
      if (cm) return act(cm); return refuse('Only the last two River cards', []);
    }
    if ((d.river || d.coil) && sel.length === 1) { var rm = pick(function (m) { return m.t === 'river'; })[0]; if (rm) return act(rm, sr); }
    if (d.seat != null && sel.length === 1) { var gv = pick(function (m) { return m.t === 'give' && m.to === +d.seat; })[0]; if (gv) return act(gv, sr); }
    if (d.use && sel.length === 1) { var um = pick(function (m) { return m.t === 'ab'; })[0]; if (um && ['lantern', 'bones', 'mirror'].indexOf(c0.ab) >= 0) return act(um, sr); }
    if (d.crown && c0.ab === 'crown') { var crm = pick(function (m) { return m.t === 'ab'; })[0]; if (crm) return act(crm, sr); }
    if (d.fc && c0.ab === 'maze') { var p = d.fc.split(':'), mm = pick(function (m) { return m.t === 'ab' && m.row === +p[0] && m.idx === +p[1]; })[0]; if (mm) return act(mm, sr); }
    if (d.rec) {
      var opts = c0.ab === 'brew' && sel.length === 1 ? pick(function (m) { return m.t === 'ab' && m.rec === d.rec; }) : M.filter(function (m) { return m.t === 'gem' && m.rec === d.rec && sameSet(m.cards, sel); });
      if (opts.length === 1) return act(opts[0]);
      if (opts.length > 1) { U.pend = { k: 'gemTo', opts: opts }; U.sel = []; sfx('tick'); return render(); }
    }
    // nothing happened: say why on the table
    var c1 = c0, r1 = d.row != null ? +d.row : d.fc ? +d.fc.split(':')[0] : d.plaque != null && +d.plaque < 3 ? +d.plaque : d.eid && t.classList.contains('sleep') ? rowOfSleeper(d.eid) : null, why = null;
    if (sel.length > 1) {
      if (d.rec) why = whyGem(d.rec, sel);
      else if (d.river || d.coil || d.seat != null || r1 != null || d.use || d.crown) why = { txt: d.seat != null ? 'Give one card at a time' : d.river || d.coil ? 'One card goes in the River' : 'Only a Gem takes these cards', bad: [] };
    } else if (c1.k === 'ab') {
      if (d.row != null || d.fc || d.plaque != null || d.eid || d.use || d.crown || d.rec || d.river || d.coil || d.seat != null) why = whyAb(c1);
      if (d.seat != null && !G.favors) why = { txt: 'No Favor left', bad: ['.favor'] };
    } else if (d.rec) why = whyGem(d.rec, sel);
    else if (d.seat != null) why = !G.favors ? { txt: 'No Favor left', bad: ['.favor'] } : null;
    else if (r1 != null) why = whyField(c1, r1);
    else if (d.use || d.crown) why = { txt: 'Only power cards go there', bad: [] };
    if (why) return refuse(why.txt, why.bad);
    inspect(t);
  }
  function rowOfSleeper(id) { var r = -1; U.G.rows.forEach(function (row, i) { if (row.et.indexOf(id) >= 0) r = i; }); return r < 0 ? null : r; }

  // ---------------------------------------------------------------- inspect (tap to read) and windows
  function win(html, cls) {
    closeWin(); if (window.GXH) GXH.hide(); var w = D.createElement('div'); w.className = 'win-bg'; w.innerHTML = '<div class="win ' + (cls || '') + '" role="dialog"><button class="x" aria-label="Close" data-gx-close>' + svg('<path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4"/>') + '</button>' + html + '</div>';
    w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('.x')) closeWin(); });
    D.body.appendChild(w); return w;
  }
  function closeWin() { var w = D.querySelector('.win-bg'); if (w) { w.remove(); if (window.GXH && U.G) GXH.phase(phaseId()); } }
  function zoomCard(c, flip) { return '<div class="zoom">' + cardHTML(c, 0, 0, 150, 210, { flip: flip }).replace('data-cid', 'data-z') + '</div>'; }
  function inspectCard(c, flip) {
    if (!c) return; var t;
    if (c.k === 'n') t = c.c.length > 1 ? 'Two-colour ' + c.n + '. Turn it before you place it: the touching edges count.' : 'A ' + c.c[0] + ' ' + c.n + '.';
    else if (c.k === 'p') t = 'Prism card. On the Field it fits anywhere. In a Gem it is any colour and number.';
    else { var E = ED.ETERNALS[c.of]; t = E.name + ': ' + (c.ab === 'crown' ? 'put it on the Crown stand. The third one lights a Star.' : E.pow + '. Or drop it in the River with no power.'); }
    win(zoomCard(c, flip) + '<p>' + t + '</p>', 'small');
  }
  function inspect(t) {
    var G = U.G, d = t.dataset;
    if (d.cid) { var all = [].concat(G.river, G.discard, G.crown, G.bonus); G.rows.forEach(function (r) { r.cards.forEach(function (x) { all.push(x.card); }); }); G.seats.forEach(function (S) { all = all.concat(S.hand); });
      var c = all.filter(function (x) { return x.id === d.cid; })[0]; if (c && !t.classList.contains('back')) return inspectCard(c); }
    if (d.eid) { var E = ED.ETERNALS[d.eid], w = G.woke.filter(function (x) { return x.id === d.eid; })[0];
      return win('<div class="zoom">' + eternalHTML(d.eid, 0, 0, 150, 210, { gem: w && w.gem }) + '</div><h3>' + E.name + '</h3><p>' + (w ? (w.gem ? 'Awake. A Gem covers its curse.' : 'Awake. Curse: ' + curseText(d.eid)) : 'Asleep. Fill this row to wake it. Its curse then: ' + curseText(d.eid)) + '</p><p>Its 8 cards go to whoever wakes it.</p>', 'small'); }
    if (d.rec) return win('<h3>Gem recipe: ' + REC_LABEL[d.rec] + '</h3><p>' + REC_HELP[d.rec] + '</p><p>' + (G.used[d.rec] ? 'Already used.' : 'Pick the cards in your hand, then tap this.') + '</p>', 'small');
    if (d.plaque != null) { if (+d.plaque === 3) return win('<h3>River</h3><p>Any card can go here. The fifth card brings a River Prism to your hand. When none are left, the Last Light goes out and you all lose.</p>', 'small');
      var row = G.rows[+d.plaque]; return win('<h3>' + RULE_NAME[row.rule] + '</h3><p>' + RULE_HELP[row.rule] + ' Neighbours never share a colour or a number.</p><p>' + (row.closed ? 'Closed after four laps.' : 'Lap ' + (row.lap + 1) + ' of 4.') + (+d.plaque === 2 ? ' Filling its fourth lap lights a Star.' : '') + '</p>', 'small'); }
    if (d.seat != null) { var S = G.seats[+d.seat], rev = G.reveal >= 0 && G.turn - G.reveal <= 1, ws = ['Up row', 'Down row', 'Any row', 'the River'];
      var hc = S.hand.map(function (c) { return cardHTML(c, 0, 0, 56, 80, { back: !rev, nocap: 1, cls: 'seen' }).replace('data-cid', 'data-z'); }).join('');
      var out = S.discs.filter(function (x) { return x != null; }).map(function (x) { return ws[x]; }), st = out.length ? out.join(' and ') + (out.length < 2 ? ', one in hand' : '') : 'both in hand';
      return win('<h3>' + NAMES[+d.seat] + '</h3><div class="hrow">' + hc + '</div><p>' + (rev ? 'Cards shown by Pale Lantern.' : 'Hand hidden: you may not say your cards.') + '</p><p>' + S.deck.length + ' cards in the deck. Signal stones: ' + st + '.</p>', 'small'); }
    if (d.what === 'riddles') return riddlesWin();
    if (d.what === 'src') return win('<h3>Star' + (G.stars[d.src] ? ' lit' : '') + '</h3><p>' + ED.STARS[d.src] + '</p>', 'small');
    if (d.what === 'wake') return win('<h3>Waking line</h3><p>' + G.woke.length + ' of 9 Sleepers awake. Each one you wake lands here. A Gem on it covers its curse.</p>', 'small');
    if (d.pile != null) { var P = G.seats[+d.pile]; return win('<h3>' + (+d.pile ? NAMES[+d.pile] + '’s deck' : 'Your deck') + '</h3><p>' + P.deck.length + ' cards left. You draw back to 3 after each turn. No card on your turn and the game is lost.</p>', 'small'); }
    if (d.what === 'stars') return win('<h3>Stars: ' + ED.nStars(G) + ' of 4</h3><p>' + Object.keys(ED.STARS).map(function (k) { return (G.stars[k] ? 'Lit: ' : '') + ED.STARS[k]; }).join('<br>') + '</p>', 'small');
    if (d.what === 'bonus') return win('<h3>River Prisms: ' + G.bonus.length + '</h3><p>Each full River gives one. Under them waits the Last Light: taking it ends the game.</p>', 'small');
    if (d.what === 'favor') return win('<h3>Favors: ' + G.favors + '</h3><p>Spend one to give a card to a teammate.</p>', 'small');
    if (d.crown || d.what === 'crown') return win('<h3>Crown pile: ' + G.crown.length + ' of 3</h3><p>Crown cards of the Up row Sleepers go here. The third one lights a Star.</p>', 'small');
    if (d.use) return win('<h3>Used cards</h3><p>' + G.discard.length + ' cards. Cleared rows and full Rivers end up here.</p>', 'small');
  }
  // Stage C: the four Riddle cards in full, and the Star card choice (C3)
  function riddlesWin() {
    var G = U.G, left = (G.purple || []).map(function (c) { return c.n; });
    if (U.pickN && left.indexOf(U.pickN) < 0) U.pickN = 0;
    var cards = RID_ORDER.map(function (id) {
      var P = ED.PUZZLES[id];
      return '<div class="ridcard' + (G.puz[id] ? ' solved' : '') + '">' + svg(RID_GLYPH[id], 0, 'rg') + '<div><b>' + P.name + '</b><br>' + P.how + '<br><em>' + (G.puz[id] ? 'Solved: you hold its Key.' : 'Not solved yet.') + '</em></div></div>';
    }).join('');
    var picks = left.map(function (n) { return '<button class="btn sq" data-pick="' + n + '" aria-pressed="' + (U.pickN === n) + '" aria-label="Star card ' + n + '">' + n + '</button>'; }).join('');
    var w = win('<h3>Riddles: ' + (G.keys || 0) + ' of 4 Keys</h3><p>Finish a row with the right cards and its Riddle is solved: you win a Key. Four Keys win the game. Each Riddle is solved once.</p>' + cards +
      '<h3>Star cards</h3><p>Each lit Star gives the player a purple card. Pick the number you want next' + (U.pickN ? ' (now ' + U.pickN + ')' : ' (now the highest left)') + ':</p><div class="picks">' + (picks || 'None left.') + '</div>', 'tall');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pick]'); if (!b) return;
      U.pickN = U.pickN === +b.dataset.pick ? 0 : +b.dataset.pick; lsSet('ed2-pick', U.pickN); riddlesWin();
    });
  }
  function menuWin() {
    var w = win('<h3>Menu</h3><div class="mrow"><span>New game, players</span><span>' + [2, 3, 4].map(function (n) { return '<button class="btn sq" data-new="' + n + '" aria-label="New game, ' + n + ' players">' + n + '</button>'; }).join('') + '</span></div>' +
      '<div class="mrow"><span>Game (next new game)</span><span><button class="btn" data-stage="A" aria-pressed="' + (U.stage !== 'C') + '">Stars</button><button class="btn" data-stage="C" aria-pressed="' + (U.stage === 'C') + '">Riddles</button></span></div>' +
      '<div class="mrow"><span>Teammates’ pace</span><span><button class="btn" data-speed="1" aria-pressed="' + (U.speed === 1) + '">Normal</button><button class="btn" data-speed="2.5" aria-pressed="' + (U.speed > 1) + '">Fast</button></span></div>' +
      '<div class="mrow"><span>Sound</span><span><button class="btn" data-snd="1" aria-pressed="' + U.sound + '">On</button><button class="btn" data-snd="0" aria-pressed="' + !U.sound + '">Off</button></span></div>' +
      (window.GXH ? GXH.settingsHTML({ rowClass: 'mrow', btnClass: 'btn' }) : '') +
      (window.EDJ ? '<div class="mrow"><span>Lessons, Journey</span><span><button class="btn" data-home="1">Title screen</button></span></div>' : ''));
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.stage) { U.stage = b.dataset.stage; lsSet('ed2-stage', U.stage); menuWin(); }
      if (b.dataset.home) { closeWin(); EDJ.home(); return; }
      if (b.dataset.new) { closeWin(); newGame(+b.dataset.new); }
      if (b.dataset.speed) { U.speed = +b.dataset.speed; lsSet('ed2-speed', U.speed); closeWin(); }
      if (b.dataset.snd) { U.sound = b.dataset.snd === '1'; lsSet('ed2-snd', U.sound ? 1 : 0); closeWin(); }
    });
  }
  function rulesWin() {
    var C = isC();
    win('<h3>How to play</h3><div class="rules">' +
      (C ? '<p><b>Goal.</b> Work together. Win 4 Keys before anyone runs out of cards. Each Key comes from solving a Riddle by finishing a row.</p>' +
        '<p><b>Riddles.</b> Ladder: three neighbours that step by one, up or down. Rainbow: all five colours in the row. Twins: two cards with the same number (Any row only). High Tide: four or more number cards, all 5 or higher. One row can solve several. Each Riddle is solved once. Tap the Riddle board to read them.</p>' +
        '<p><b>Stars.</b> Stars no longer win. Each lit Star gives a purple card: choose its number on the Riddle board.</p>' : '<p><b>Goal.</b> Work together. Light 4 Stars before anyone runs out of cards.</p>') +
      '<p><b>Your turn.</b> Use one card: put it on the Field, drop it in the River, use a power card, make a Gem, or give it away. You can never pass. Then draw back to 3 from your own deck.</p>' +
      '<p><b>The Field.</b> Cards go in the leftmost free space. Neighbours never share a colour or a number. Up row: each card higher. Down row: each card lower. Any row: any order. Two-colour cards: tap again to turn them; the touching edges count. Prism cards fit anywhere.</p>' +
      '<p><b>Waking.</b> Fill a row up to the Sleepers and you wake one of them. Its 8 cards go under your deck. Its curse now blocks some cards from the Field, until a Gem covers it. The row empties and grows one space longer.</p>' +
      '<p><b>Gems.</b> Pick hand cards that fit an unused recipe, tap the recipe, then the Sleeper. The cards go to the River.</p>' +
      '<p><b>The River.</b> The fifth card brings you a River Prism. When none are left, the Last Light goes out and you lose.</p>' +
      '<p><b>Favors.</b> Spend one to give a card to a teammate.</p>' +
      '<p><b>Stars.</b> Gem on Sleeper 1-3. Gem on Sleeper 4-6. Ninth Sleeper wakes. The 1-5-9 Gem. Any row filled four times. Third crown on the Crown stand.</p>' +
      '<p><b>Signal stones.</b> You may not say your cards. Put a stone on a row to show where you want to play next. Teammates do the same.</p>' +
      '<p><b>Lose</b> when a player has no card on their turn, or the Last Light goes out.</p></div>', 'tall');
  }
  function endWin() {
    if (window.EDJ && EDJ.onEnd && EDJ.onEnd(U.G)) return;   // lessons and Journey chapters (journey.js)
    var G = U.G, w = win('<h3>' + (G.over === 'win' ? 'You won together' : 'The table goes dark') + '</h3><p>' + (isC() && G.over === 'win' ? 'Four Keys turn. You solved the Riddles together.' : G.why) + '</p><p>' + (isC() ? 'Keys: ' + (G.keys || 0) + ' of 4. Stars lit: ' + ED.nStars(G) + '. ' : 'Stars: ' + ED.nStars(G) + ' of 4. ') + 'Sleepers awake: ' + G.woke.length + ' of 9.</p><button class="btn big" data-again="1">Play again</button>', 'small end');
    sfx(G.over === 'win' ? 'star' : 'low');
    w.querySelector('[data-again]').addEventListener('click', function () { closeWin(); newGame(U.players); });
  }

  // ---------------------------------------------------------------- AI turns
  async function runAI() {
    if (U.busy || U.noAI) return; var tok = U.seq;
    while (U.G && !U.G.over && U.G.cur !== 0 && !U.noAI) {
      var G = U.G, s = G.cur, q = '[data-seat="' + s + '"]'; U.busy = true;
      U.cap = NAMES[s] + '’s turn'; U.hl = [q]; render(); await hold(700); if (tok !== U.seq) return;
      var m = BOT.teamMove(G) || BOT.best(G), A = ED.clone(G), was = G.seats[s].discs.slice();
      ED.play(G, m);
      if (!await tell(A, m, s, rectOf(q))) return;
      BOT.signal(G, s); var at = -1; G.seats[s].discs.forEach(function (d, k) { if (d != null && d !== was[k]) at = d; });
      if (at >= 0 && !G.over) { U.cap = NAMES[s] + '’s stone says: next, the ' + (at === 3 ? 'River' : rowName(G.rows[at])) + '.'; U.hl = ['[data-plaque="' + at + '"]', '.stone.placed[data-fly^="s' + s + '-"]']; sfx('clack'); render(); await hold(1400); if (tok !== U.seq) return; U.cap = U.hl = null; }
    }
    U.busy = false; save(); render();
    if (U.G.over) setTimeout(endWin, 900 / U.speed);
  }

  // ---------------------------------------------------------------- sound (synth tabletop)
  var AC = null;
  function sfx(k) {
    if (!U.sound || U.quiet) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime;
      var tone = function (f, d, type, v, at) { var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + (at || 0)); g.gain.exponentialRampToValueAtTime(v || 0.12, t + (at || 0) + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + (at || 0) + d); o.connect(g); g.connect(AC.destination); o.start(t + (at || 0)); o.stop(t + (at || 0) + d + 0.02); };
      var noise = function (d, v, f) { var b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); fl.type = 'bandpass'; fl.frequency.value = f || 2500; g.gain.value = v || 0.25; s.buffer = b; s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(t); };
      if (k === 'card') noise(0.12, 0.3, 3000);
      else if (k === 'tick') noise(0.04, 0.2, 5000);
      else if (k === 'clack') { tone(900, 0.06, 'square', 0.05); noise(0.05, 0.2, 1800); }
      else if (k === 'gem') { tone(1320, 0.3, 'sine', 0.08); tone(1760, 0.35, 'sine', 0.06, 0.08); }
      else if (k === 'star') [660, 880, 1100, 1320].forEach(function (f, i) { tone(f, 0.45, 'triangle', 0.08, i * 0.09); });
      else if (k === 'wake') { tone(220, 0.6, 'triangle', 0.1); tone(330, 0.6, 'sine', 0.06, 0.1); }
      else if (k === 'low') { tone(196, 0.8, 'triangle', 0.1); tone(147, 0.9, 'sine', 0.08, 0.2); }
    } catch (e) { }
  }

  // ---------------------------------------------------------------- coach bubbles (say once)
  function phaseId() {
    var G = U.G; if (!G || G.over || !myTurn() || D.querySelector('.win-bg')) return null;
    if (U.pend) return U.pend.k === 'wake' ? 'wake' : U.pend.k === 'gemTo' ? 'gemto' : U.pend.k === 'stone' ? null : null;
    if (U.sel.length > 1) return 'gem';
    if (U.sel.length) return isC() && Object.keys(U.W ? U.W.rows : {}).length ? 'solve' : 'place';
    if (isC() && !G.keys && !G.puz.ladder && G.turn < 8) return 'riddle';
    if (G.river.length >= 3) return 'river';
    return 'start';
  }
  function initHelp() {
    if (!window.GXH) return;
    var q = function (s) { return function () { return tb.querySelector(s); }; };
    GXH.init({ game: 'eternal-decks', defaultOn: true, avoid: '.tgt,.hand,.rid,.ridboard,.riverbed,.line,.slot.cs,.lastlight,.dpile,.discard,.rec,.favor,.starboard,.pile.mine',
      steps: {
        riddle: { target: function () { return tb.querySelector('.ridboard') || tb.querySelector('.rid.tile'); }, title: 'Win four Keys', text: 'Finish a row with the right cards to solve a Riddle and win a Key. Tap the Riddles to read them.' },
        solve: { target: function () { return tb.querySelector('.ridboard') || tb.querySelector('.rid.would'); }, title: 'This row solves a Riddle', text: 'Place this card to finish the row. The glowing Riddle is solved and you win a Key.' },
        start: { target: q('.card.hand'), title: 'Light four Stars', text: 'Wake the Sleepers together. Tap a card in your hand to see where it fits.' },
        place: { target: function () { return tb.querySelector('.slot.tgt'); }, title: 'Glowing spots', text: 'Neighbours never share a colour or number. The Up row climbs, the Down row falls.' },
        wake: { target: q('.eternal.tgt'), title: 'Wake a Sleeper', text: 'Its 8 cards go under your deck. Its curse starts now.' },
        gem: { target: q('.rec.tgt'), title: 'Make a Gem', text: 'These cards fit a recipe. Tap it, then give the Gem to a Sleeper.' },
        gemto: { target: q('.eternal.tgt'), title: 'Cover a curse', text: 'The Gem stops that curse. Some Gems also light a Star.' },
        river: { target: q('.riverbed'), title: 'Mind the River', text: 'Five cards bring a Prism. When Prisms run out, the game ends.' }
      },
      rules: [{ phase: 'riddle', title: 'Riddles', text: 'Four Riddles, one Key each. A finished row solves every Riddle it fits.' },
        { phase: 'solve', title: 'Keys', text: 'Four Keys win. Stars still give purple cards.' },
        { title: 'The goal', text: 'Light 4 Stars together before a player has no card on their turn.' },
        { phase: 'place', title: 'Placing', text: 'Leftmost free space. No same colour or number side by side.' },
        { phase: 'gem', title: 'Gems', text: 'Cards that fit a recipe go to the River; the Gem covers a curse.' }] });
    GXH.bulb({ el: '#b-bulb', suggest: function () {
      if (!myTurn() || U.sel.length || U.pend) return null; var m = BOT.best(U.G); if (!m) return null;
      var id = m.card || (m.cards && m.cards[0]); return { target: function () { return tb.querySelector('[data-hand="' + id + '"]'); }, why: m.t === 'field' ? 'This card fits the ' + RULE_NAME[U.G.rows[m.row].rule] + '.' : m.t === 'gem' ? 'These cards can make a Gem.' : m.t === 'river' ? 'This card fits nowhere else today.' : 'This one helps the team most now.' };
    }, rulesFor: phaseId });
  }

  // ---------------------------------------------------------------- game life
  function save() { if (U.nosave) return; try { lsSet('ed2-game', JSON.stringify(U.G)); } catch (e) { } }
  function newGame(np) {
    stopTell();
    U.players = np || U.players; lsSet('ed2-np', U.players);
    U.G = ED.newGame({ seed: (Date.now() % 100000) + 1, players: U.players, stage: U.stage === 'C' ? 'C' : undefined }); U.sel = []; U.pend = null; U.flip = {}; U.why = null; U.pickN = 0; save(); render();
  }
  function boot() {
    D.body.insertAdjacentHTML('afterbegin', '<div id="felt"></div><div id="tb"></div>');
    tb = D.getElementById('tb');
    tb.innerHTML = '<button class="ib" id="b-menu" aria-label="Menu" data-help>' + svg('<path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.2"/>') + '</button>' +
      '<button class="ib" id="b-rules" aria-label="Rules" data-help>' + svg('<path d="M3 3h6a2 2 0 0 1 1 1v13a2 2 0 0 0-1-1H3zM17 3h-6a2 2 0 0 0-1 1v13a2 2 0 0 1 1-1h6z"/>') + '</button>' +
      '<button class="ib" id="b-bulb" aria-label="Hint" data-help></button><div id="bd"></div>';
    bd = D.getElementById('bd'); var app = D.getElementById('app'); if (app) app.remove();
    U.speed = +lsGet('ed2-speed') || 1; U.sound = lsGet('ed2-snd') !== '0'; U.players = +lsGet('ed2-np') || 4; U.stage = lsGet('ed2-stage') === 'C' ? 'C' : 'A';
    fit();
    var old = null; try { old = JSON.parse(lsGet('ed2-game')); } catch (e) { }
    if (old && old.v === 1 && !old.over && old.seats) U.G = old; else U.G = ED.newGame({ seed: (Date.now() % 100000) + 1, players: U.players, stage: U.stage === 'C' ? 'C' : undefined });
    tb.addEventListener('click', onTap); D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeWin(); });
    var relay = function () { fit(); var a = U.anim; U.anim = false; render(); U.anim = a; };
    if (window.GXV) GXV.watch(relay); else addEventListener('resize', relay);
    initHelp(); render(); if (U.G.cur !== 0 && !U.G.over) runAI();
    window.EDREADY = 1;
  }
  U.render = function () { render(); }; U.fit = fit; U.newGame = newGame; U.runAI = runAI; U.act = act; U.targets = targets;
  U.closeWin = closeWin; U.set = function (G) { stopTell(); closeWin(); U.why = null; clearTimeout(U.whyT); U.G = G; U.sel = []; U.pend = null; U.flip = {}; render(); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
