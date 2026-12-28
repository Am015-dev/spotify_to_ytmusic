// Nine Sleepers page: the table is the interface. Absolute layout on a fixed logical table (portrait 400x720 and taller, landscape 1280x720) scaled to fit,
// cards fly between places (FLIP), a teammate's move rests until a tap, every piece opens an info sheet at any time (info.js), synth table sounds.
(function () {
  var ED = window.ED, BOT = window.EDBOT, D = document;
  var U = window.EDUI = { why: null, G: null, sel: [], flip: {}, pend: null, busy: false, speed: 1, auto: false, sound: true, players: 2, anim: true, view: null, cap: null, hl: null, seq: 0 };
  var NAMES = ['You', 'Wren', 'Tamsin', 'Ilse'];
  var COL = { red: '#b8372b', blue: '#2b65a8', green: '#2c8048', yellow: '#946700', purple: '#7a4aa3' };
  var FILL = { red: '#b8372b', blue: '#2b65a8', green: '#2c8048', yellow: '#e2a614', purple: '#7a4aa3' };   // card faces: yellow reads as yellow; text never sits on it
  // pictures (ASSET-SLOTS.md): media/sl-<id>-<sleep|grump|happy>.webp from make-pictures.js. A name with an ending is the owner's own picture, used for every mood, e.g. ash: 'media/eternal-ash.webp'
  var ART = {}, SEEN = {};
  'ash salt crown lantern bones brew mirror maze coil fox count dust wind ruff lamp ember snow eye pond clay c1 c2 c3'.split(' ').forEach(function (k) { ART[k] = 'media/sl-' + k; });
  U.show = null;   // null = the whole table; else {rows: [..], wake, stars, gems, river, mates, favor, stones, crown}
  U.me = 0;   // the seat at the bottom: always mine, in Solo the one on turn
  function X() { return U.G && (U.G.stage || U.G.mode || U.G.solo || U.G.plus) ? U.stage : null; }   // later chapters and modes: stages.js
  function shows(k) { return !U.show || !!U.show[k]; }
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
    coil: '<path d="M20 20m-3 0a3 3 0 1 1 6 0a7 7 0 1 1-14 0a11 11 0 1 1 22 0a15 15 0 1 1-30 0" fill="none" stroke="currentColor" stroke-width="3.5"/>',
    fox: '<path d="M20 6c6 5 8 11 8 17l4 7c-4-2-8 0-12 0s-8-2-12 0l4-7c0-6 2-12 8-17z"/><path d="M20 30v6" stroke="currentColor" stroke-width="3"/><circle cx="17" cy="21" r="1.6" fill="#332b40"/><circle cx="23" cy="25" r="1.6" fill="#332b40"/>',
    count: '<path d="M20 12c3-5 9-6 16-5-2 4-3 9-2 14-3-2-6-2-8 1-1-1-3-1-4 2l-2 8-2-8c-1-3-3-3-4-2-2-3-5-3-8-1 1-5 0-10-2-14 7-1 13 0 16 5z"/>',
    wind: '<path d="M8 30c2-8 4-12 9-14l-3-8 6 4 5-5v6c5 3 8 8 8 15h-6l-3-6-6 1-2 7z"/><path d="M20 14C26 4 34 5 38 8c-5 1-6 3-6 5-3-1-4 0-5 2z"/>',
    ruff: '<path d="M20 2l4 6 7-2 1 7 6 4-4 6 2 7-7 1-3 6-6-3-6 3-3-6-7-1 2-7-4-6 6-4 1-7 7 2z"/><circle cx="20" cy="20" r="8" fill="#332b40"/><circle cx="17" cy="19" r="1.8"/><circle cx="23" cy="19" r="1.8"/>',
    lamp: '<path d="M4 24h20c6 0 8-4 12-6-1 7-6 12-13 12v4H12v-4c-5 0-8-3-8-6z"/><path d="M14 22c-4-6 4-8 1-13 7 3 7 8 3 13z"/>',
    ember: '<path d="M20 36c-9 0-13-6-12-13 1-6 6-8 6-15 5 3 6 7 6 11 2-2 3-4 3-7 6 5 9 9 9 14 0 6-5 10-12 10z"/><circle cx="20" cy="28" r="4" fill="#332b40"/>',
    snow: '<path d="M8 36c-3-12 0-26 12-30 12 4 15 18 12 30z"/><path d="M12 18h16v10H12z" fill="#332b40"/><circle cx="16.500" cy="22" r="2"/><circle cx="23.500" cy="22" r="2"/>',
    eye: '<path d="M3 20C9 9 31 9 37 20 31 31 9 31 3 20z"/><circle cx="20" cy="20" r="7" fill="#332b40"/><circle cx="20" cy="20" r="3"/>',
    pond: '<ellipse cx="20" cy="22" rx="14" ry="11"/><path d="M12 22h16M20 12v20M14 14l12 16M26 14L14 30" stroke="#332b40" stroke-width="1.800"/><circle cx="20" cy="8" r="5"/>',
    clay: '<path d="M12 4h16v10H12zM6 16h28v10h-5v10h-7v-7h-4v7h-7V26H6z"/><circle cx="17" cy="9" r="1.600" fill="#332b40"/><circle cx="23" cy="9" r="1.600" fill="#332b40"/>',
    heart: '<path d="M20 35S4 25 4 14a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 11-16 21-16 21z"/>',
    dust: '<path d="M12 6c5-3 11-3 16 0 3 8 3 20 0 28-5 3-11 3-16 0-3-8-3-20 0-28z"/><path d="M10 13l20 4M9 20l22 3M11 28l18 3" stroke="#332b40" stroke-width="2.4"/>'
  };
  ['c1', 'c2', 'c3'].forEach(function (k, i) { EMB[k] = EMB.clay + '<text x="20" y="25" font-size="10" font-weight="700" text-anchor="middle" fill="#332b40">' + (i + 1) + '</text>'; });
  var SKULL = '<path d="M10 2c-5 0-7.500 3.500-7.500 7.500 0 2.500 1 4 2.500 5V18h10v-3.500c1.500-1 2.500-2.500 2.500-5C17.500 5.500 15 2 10 2z"/><circle cx="7" cy="9.500" r="1.900" fill="#2a1d12"/><circle cx="13" cy="9.500" r="1.900" fill="#2a1d12"/><path d="M8.500 15v3M11.500 15v3" stroke="#2a1d12" stroke-width="1.200"/>';
  // what is printed on a row's label
  var DOTS = ['red', 'blue', 'green', 'yellow'].map(function (c, i) { return '<circle cx="' + [5, 15, 15, 5][i] + '" cy="' + [5, 5, 15, 15][i] + '" r="4" fill="' + { red: '#ff8d80', blue: '#8cc0ff', green: '#7fd89a', yellow: '#ffd24d' }[c] + '"/>'; }).join('');
  function rulePic(k) {
    var t = { edges: '1-4<br>8 9', odd: '1 3 5', even: '2 4 6', apart: '4 | 6', mirror: '3 8 3', keep: '1 2 3', mist: '4 4 4', thorn: '1 | 4', fair: '+1 +1' }[k]; if (t) return '<b class="rt">' + t + '</b>';
    return svg({ up: '<path d="M10 3l7 9h-4v5H7v-5H3z"/>', down: '<path d="M10 17l7-9h-4V3H7v5H3z"/>', free: '<path d="M1 10l5-5v3h8V5l5 5-5 5v-3H6v3z"/>', ring: DOTS, lowring: DOTS, stairs: '<path d="M2 17v-4h5V9h5V5h6" fill="none" stroke="currentColor" stroke-width="2.6"/>' }[k]);
  }
  var REC_LABEL = { any2: 'Any 2', any3: 'Any 3', col3: '3 in one colour', dif3: '3 colours', n19: '1 or 9', pair: 'Pair', trip: 'Triple', r159: '1·5·9', b4: 'One 4', b2: 'Any 2' };
  var REC_HELP = { any2: 'Any two cards.', any3: 'Any three cards.', col3: 'Three cards of one colour.', dif3: 'Three cards, all different colours.',
    n19: 'One card showing 1 or 9.', pair: 'Two cards with the same number.', trip: 'Three cards with the same number.', r159: 'A 1, a 5 and a 9. Also lights a Star.' };
  function ruleKey(row) { var k = ED.ruleOf(row); return k === 'ghost' ? row.ghost : k; }
  var GNAME = { keep: 'Keep', mist: 'Mist', thorn: 'Thorn', fair: 'Fair' };
  function ruleShort(row) { var k = ruleKey(row); return GNAME[k] || ED.RULES[k].name; }
  function ruleName(row) { return ruleShort(row) + ' row'; }
  function svg(inner, vb, cls) { return '<svg class="' + (cls || '') + '" viewBox="' + (vb || '0 0 20 20') + '" aria-hidden="true">' + inner + '</svg>'; }
  function artSrc(id, mood) { return !ART[id] ? null : /\.\w+$/.test(ART[id]) ? ART[id] : ART[id] + '-' + (mood || 'sleep') + '.webp'; }
  function emblem(id, mood) {   // the painted Sleeper: asleep, grumpy when woken, happy with a Gem; the drawn sign stands in when the picture does not load
    var s = artSrc(id, mood); return s && SEEN[s] !== 0 ? '<img class="art" alt="" draggable="false" decoding="sync" src="' + s + '" data-em="' + id + '">' : svg(EMB[id], '0 0 40 40', 'emb');
  }
  function preload() { Object.keys(ART).forEach(function (k) { ['sleep', 'grump', 'happy'].forEach(function (m) { var s = artSrc(k, m); if (!SEEN[s]) { SEEN[s] = new Image(); SEEN[s].src = s; } }); }); }
  if (typeof Image !== 'undefined') preload();
  D.addEventListener('error', function (e) { var t = e.target; if (t && t.dataset && t.dataset.em) { SEEN[t.getAttribute('src')] = 0; t.outerHTML = svg(EMB[t.dataset.em], '0 0 40 40', 'emb'); } }, true);
  function endPic(G) { var w = G.woke.map(function (x) { return x.id; }).slice(-3), win = G.over === 'win'; return trio(w.length > 2 ? w : ['brew', 'ash', 'lantern'], win ? 'happy' : 'sleep'); }
  function trio(ids, mood) { return '<div class="trio">' + ids.map(function (id) { return '<span>' + emblem(id, mood) + '</span>'; }).join('') + '</div>'; }   // three pictures over a title or an end
  var NO = '<circle cx="10" cy="10" r="7.6" fill="none" stroke="#b3261e" stroke-width="3.4"/><path d="M5 5l10 10" stroke="#b3261e" stroke-width="3.4"/>';
  function curseHTML(id) {   // one tag everywhere: a no-entry sign, then what is blocked
    var E0 = ED.ETERNALS[id], cu = E0.curse, no = svg(NO, 0, 'no');
    if (E0.help) return '<span class="curse good"><b>' + { two: '1 + 1', colour: 'col ×2', four: 'hand 4', number: '3 3' }[E0.help] + '</b></span>';
    if (!cu.n && !cu.prism && !cu.c) return '<span class="curse once"><b>' + ({ snow: 'deck −1', eye: 'row −2', pond: '✦ −1', clay: 'Gem' }[id] || '+ Gem') + '</b></span>';
    if (cu.n) return '<span class="curse">' + no + cu.n.map(function (n) { return '<b>' + n + '</b>'; }).join('') + '</span>';
    if (cu.prism) return '<span class="curse">' + no + svg(PRISM, 0, 'cs pr') + '</span>';
    return '<span class="curse">' + no + '<i class="dot" style="background:' + COL[cu.c[0]] + '">' + svg(SUIT[cu.c[0]], 0, 'cs') + '</i></span>';
  }
  function curseShort(id) {
    var cu = ED.ETERNALS[id].curse, E1 = ED.ETERNALS[id]; if (!cu.n && !cu.prism && !cu.c) return E1.pow.charAt(0).toLowerCase() + E1.pow.slice(1);
    return cu.n ? 'no ' + cu.n.join('s or ') + 's' : cu.prism ? 'no Prism cards' : 'no ' + cu.c[0] + ' cards';
  }
  function curseText(id) {
    var cu = ED.ETERNALS[id].curse; if (!cu.n && !cu.prism && !cu.c) return ED.ETERNALS[id].pow + '.';
    if (cu.n) return 'No ' + cu.n.join('s or ') + 's on the rows.';
    if (cu.prism) return 'No Prism cards on the rows.';
    var c = cu.c[0]; return 'No ' + c + ' cards on the rows (two-colour cards with ' + c + ' too).';
  }

  // ---------------------------------------------------------------- layout (logical px)
  function layout(port, W, H) {
    var L = { port: port, W: W, H: H }, three = [0, 1, 2], up = U.b3 ? port ? 16 : 30 : 0;   // up: ?look=3d (book3d.js) gives the standing Sleepers more height
    if (port) {
      var ex = Math.max(0, H - 720), a = Math.round(ex * 0.08), g = Math.round(ex * 0.1), y = 44;   // taller phones: bigger cards, wider gaps
      L.btn = [[4, 2], [46, 2], [W - 44, 2]]; L.goal = { x: 92, y: 2, w: 258, h: 40 };
      L.seat = { x: 4, y: y + g / 2, w: 346, h: 45, gap: 4, col: false }; L.fav = { x: 360, y: y + g / 2, s: 29 };
      y += 49 + g; L.board = { x: 2, y: y, w: 396 }; y += 9;
      L.wake = { x: 11, y: y - up / 2, sw: 32, sh: 48 + up * 1.4, step: 34, gap: 24 }; y += 54 + up;
      L.ch = 56 + a; L.cw = 44; L.cx = 58; L.cstep = 47.6; L.plaq = { x: 9, w: 45 };
      L.rows = three.map(function (r) { return { y: y + r * (L.ch + 4), h: L.ch }; }); y += 3 * (L.ch + 4) + 2;
      L.ph = 52 + a; L.river = { y: y, h: L.ph }; L.rstep = 43; L.rw = 40; L.piles = { x: 277, step: 39, w: 34, h: 36 + a };
      y += L.ph + 10; L.board.h = y - L.board.y; y += 4 + g / 2;
      L.line = { x: 4, y: y, w: 392, h: 60 }; y += 63 + g;   // board, order, hand: the three things of a turn touch each other; the chain and the Gems stand below
      var hh = Math.min(112 + a, H - y - 132 - g);
      L.hand = { x: 70, y: y, w: 270, cw: 84, ch: hh, up: 7 }; L.deck = { x: 6, y: y + (hh - 84) / 2, w: 58, h: 84 }; L.stones = { x: 350, y: y + hh / 2 - 38, s: 44, dx: 0, dy: 48 }; y += hh + 14 + g / 2;
      L.chain = { x: 2, y: y, w: 396, h: 24 }; y += 34 + g / 2;
      L.ghead = { x: 4, y: y, w: 66, h: 68 }; L.gems = { x: 74, y: y, w: 78, h: 33, step: 81.4, perRow: 4, rowStep: 35, fx: 4, fy: y };
    } else {
      L.btn = [[12, 4], [60, 4], [W - 52, 4]]; L.goal = { x: 430, y: 4, w: 420, h: 40 };
      L.seat = { x: 12, y: 50, w: 264, h: 514, gap: 14, col: true };
      L.board = { x: 288, y: 50, w: 704, h: 425 + up };
      L.wake = { x: 304, y: 64 - up * .3, sw: 50, sh: 64 + up * 1.25, step: 56, gap: 44 };
      L.ch = 78; L.cw = 74; L.cx = 390; L.cstep = 85; L.plaq = { x: 304, w: 76 };
      L.rows = three.map(function (r) { return { y: 135 + up + r * 82, h: 78 }; });
      L.ph = 80; L.river = { y: 383 + up, h: 80 }; L.rstep = 78; L.rw = 72; L.piles = { x: 790, step: 65, w: 56, h: 62 };
      L.chain = { x: 288, y: 644, w: 704, h: 28 };
      L.ghead = { x: 1008, y: 58, w: 252, h: 30 }; L.gems = { x: 1013, y: 90, w: 118, h: 45, step: 124, perRow: 2, rowStep: 51, fx: 1013, fy: 63 }; L.tray = { x: 1000, y: 50, w: 268, h: 336 };
      L.fav = { x: 1108, y: 303, s: 52 };
      L.line = { x: 288, y: 481, w: 704, h: 38 };
      L.hand = { x: 372, y: 525, w: 370, cw: 74, ch: 100, up: 5 }; L.deck = { x: 296, y: 526, w: 72, h: 98 }; L.stones = { x: 890, y: 555, s: 44, dx: 52, dy: 0 };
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
  function myTurn() { var G = U.G; return G && !G.over && G.cur === U.me && !U.busy; }
  function moves() { var M = myTurn() ? ED.legalMoves(U.G).filter(function (m) { return m.t !== 'pick' && m.t !== 'stop'; }) : []; return U.allow ? M.filter(U.allow) : M; }
  function hcard(id) { var S = U.G.seats[U.me]; for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === id) return S.hand[i]; }
  function turned(m) { return !!(m.flip || m.fd); }   // M4: a card laid face down counts as turned
  function canFd(c) { return U.G && U.G.seats[U.me].gf && moves().some(function (m) { return m.card === c.id && m.fd && !m.stones; }); }
  function faceOf(c) { return U.flip[c.id] && !(c.c && c.c.length > 1) ? { id: c.id, k: 'p' } : c; }
  function sameSet(a, b) { return a.length === b.length && a.slice().sort().join() === b.slice().sort().join(); }
  // Dustwrap (F3): which decks may give the next card, after the ones already tapped
  function drawNext() {
    var got = U.pend.got, cnt = function (a, s) { return a.filter(function (x) { return x === s; }).length; };
    return U.G.seats.map(function (S, s) { return s; }).filter(function (s) { var t = got.concat([s]); return U.pend.opts.some(function (m) { return t.every(function (x) { return cnt(t, x) <= cnt(m.draw, x); }); }); });
  }
  function targets() {
    var T = { rows: {}, river: false, seats: {}, recs: {}, use: false, crown: false, fieldCards: {}, riverCards: false, eternals: {}, plaques: {}, decks: {}, riverStone: false, covers: {}, bstage: false };
    if (U.G.asks && U.G.asks.length) return T;
    if (U.pend && U.pend.k === 'stone') { [0, 1, 2].forEach(function (r) { T.plaques[r] = 1; }); T.riverStone = true; return T; }
    var M = moves(); if (!M.length) return T;
    if (U.pend) {
      if (U.pend.k === 'wake') U.pend.opts.forEach(function (m) { T.eternals[m.wake] = 1; });
      if (U.pend.k === 'bonus') U.pend.opts.forEach(function (m) { T.plaques[m.bonusRow] = 1; });
      if (U.pend.k === 'gemTo') U.pend.opts.forEach(function (m) { T.eternals['w' + m.to] = 1; });
      if (U.pend.k === 'coil') T.riverCards = true;
      if (U.pend.k === 'draw') drawNext().forEach(function (s) { T.decks[s] = 1; });
      return T;
    }
    if (!U.sel.length) return T;
    var c = hcard(U.sel[0]);
    M.forEach(function (m) {
      if (m.t === 'gem' && sameSet(m.cards, U.sel)) { if (m.to === 'B') T.bstage = true; else T.recs[m.rec] = 1; }
      if (U.sel.length > 1) return;
      if (m.card !== c.id) return;
      if (m.stones) return;
      if (m.t === 'field' && turned(m) === !!U.flip[c.id]) T.rows[m.row] = 1;
      if (m.t === 'cover' && turned(m) === !!U.flip[c.id]) T.covers[m.row + ':' + m.idx] = 1;
      if (m.t === 'river') T.river = true;
      if (m.t === 'give') T.seats[m.to] = 1;
      if (m.off) { T.use = true; return; }
      if (m.t === 'ab') {
        if (c.ab === 'crown' && !U.G.stage) T.crown = true;
        else if (c.ab === 'brew' || c.dk === 'trip') T.recs[m.rec] = 1;
        else if (c.ab === 'maze') T.fieldCards[m.row + ':' + m.idx] = 1;
        else if (c.ab === 'coil') T.riverCards = true;
        else T.use = true;
      }
    });
    return T;
  }

  // Law 1: from the hand to the top row is a long way. The places a picked card may go also stand in the line, right above the hand: [words, the piece on the table it stands for]
  function near() {
    if (!myTurn() || U.why || U.rest || (U.tip && !U.pend && U.tipTo == null) || (U.G.asks && U.G.asks.length)) return [];
    var G = U.G, T = targets(), o = [], own = [], p = U.pend, sn = function (id) { return ED.ETERNALS[id].name; };
    if (!U.sel.length && !p) { var gv = U.tip ? U.tipTo : U.clear.give; return gv != null && moves().some(function (m) { return m.t === 'give' && m.to === gv; }) ? [['Give ' + NAMES[gv] + ' a card', 'gift']] : []; }
    if (p && p.k === 'wake') return Object.keys(T.eternals).map(function (id) { var st = U.clear.stops(id); return [emblem(id) + '<span>' + sn(id) + (st ? '<i><em>then </em>' + st + '</i>' : '') + '</span>', '.eternal.sleep.tgt[data-eid="' + id + '"]']; });
    if (p && p.k === 'gemTo') { p.opts.forEach(function (m) { if (typeof m.to === 'string') return o.push(['My own ' + sn(ED.gemAt(G, m.to).id), '[data-own="' + m.to + '"]']); var id = G.woke[m.to].id, st = U.clear.stops(id), ws = m.rec === 'r159' || U.clear.wins(G, m.to);   // what the Gem does there: the curse that ends, and the Star
      var many = p.opts.length > 4, pic = many || p.opts.length < (L.port ? 3 : 4) ? emblem(id, 'grump') : '';   // room for the pictures of two on a phone, three on a laptop
      o.push([pic + '<span>' + (many ? '' : sn(id)) + '<i class="does">' + (st ? st.replace('no ', many ? '' : 'stops ') : 'no curse') + (ws ? p.opts.length > 2 ? ' ' + starIcon(1, 'mini') : ', wins a Star' : '') + '</i></span>', '[data-woke="' + m.to + '"]']); }); return o; }
    if (p && p.k === 'draw') return Object.keys(T.decks).map(function (s) { return [+s === U.me ? 'My deck' : NAMES[s], +s === U.me ? '[data-pile="' + s + '"]' : '[data-seat="' + s + '"]']; });
    if (p && p.k === 'coil') return [];
    var pow = U.sel.length === 1 && /^(ab|dk)$/.test((hcard(U.sel[0]) || {}).k), dry = U.clear.dry(G), give = Object.keys(T.seats);   // a power card: its use comes first, dropping it says so
    var gb = give.length ? [give.length > 1 ? 'Give' : 'Give ' + NAMES[give[0]], give.length > 1 ? 'give' : '[data-seat="' + give[0] + '"]'] : null; if (gb && dry != null) o.push(gb);
    [0, 1, 2].forEach(function (r) { var c = Object.keys(T.covers).filter(function (k) { return +k[0] === r; })[0], n = ruleShort(G.rows[r]);
      if (T.rows[r]) o.push([n, '[data-row="' + r + '"].tgt']); else if (T.plaques[r]) o.push([n, '[data-plaque="' + r + '"]']); if (c) o.push(['Skull, ' + n, '[data-fc="' + c + '"]']); });
    if (Object.keys(T.fieldCards).length) o.push(['Swap with a card', 'swap']);
    if (T.riverCards) o.push(['Take River cards', 'coil']);
    if (T.river && !pow || T.riverStone) o.push(['River', T.riverStone ? '[data-plaque="3"]' : '.riverbed']);
    if (T.crown) o.push(['Crown', '[data-crown]']); if (T.use) o.push([(hcard(U.sel[0]) || {}).k === 'ab' ? 'Use it' : 'Play it', '.dpile']);
    if (pow && Object.keys(T.recs).length > 3) o.push(['Choose the Gem', 'recs', 1]);
    else Object.keys(T.recs).forEach(function (r) { o.push([REC_LABEL[r] || ED.RIVER[r].name.split(':')[0], '[data-rec="' + r + '"]', 1]); }); if (T.bstage) o.push(['Stage Gem', '[data-sx="bstage"]', 1]);
    if (T.river && pow) o.push(['Drop in River', '.riverbed']);
    if (gb && dry == null) o.push(gb);
    return o;
  }
  function nearHTML() { var N = near(); return N.length ? '<span class="near' + (N.length > 5 ? ' many' : '') + '">' + N.map(function (x) { return '<button class="nb' + (x[2] ? ' ng' : '') + '" data-near="' + x[1].replace(/"/g, '&quot;') + '">' + x[0] + '</button>'; }).join('') + '</span>' : ''; }
  function swapWin() {   // Mazehorn: every card on the rows, row by row
    var G = U.G, M = moves().filter(function (m) { return m.t === 'ab' && m.card === U.sel[0]; });
    var w = win('<h3>Take which card?</h3><p>Mazehorn takes its place and counts as a Prism.</p>' + [0, 1, 2].map(function (r) { var L = M.filter(function (m) { return m.row === r; }); return L.length ? '<p><b>' + ruleName(G.rows[r]) + '</b></p><div class="hrow asks">' + L.map(function (m) { return '<button class="askc" data-sw="' + M.indexOf(m) + '">' + cardHTML(G.rows[r].cards[m.idx].card, 0, 0, 48, 68, { cls: 'seen', nocap: 1 }).replace('data-cid', 'data-z') + '</button>'; }).join('') + '</div>' : ''; }).join(''), 'sheet');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-sw]'); if (b) { closeWin(); act(M[+b.dataset.sw]); } });
  }
  function giftWin(to) {   // a teammate is short of cards: choose one of mine
    var G = U.G, M = moves().filter(function (m) { return m.t === 'give' && m.to === to; });
    var w = win('<h3>Give ' + NAMES[to] + ' which card?</h3><p>' + (G.favors ? 'It costs 1 of ' + G.favors + ' Favors and is your whole turn.' : 'It is your whole turn.') + '</p><div class="hrow asks">' + M.map(function (m, i) { return '<button class="askc" data-gc="' + i + '">' + cardHTML(hcard(m.card), 0, 0, 72, 104, { cls: 'seen' }).replace('data-cid', 'data-z') + '</button>'; }).join('') + '</div>', 'small');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-gc]'); if (b) { closeWin(); act(M[+b.dataset.gc]); } });
  }
  function giveWin() {   // whom? with what they have left
    var G = U.G, c = hcard(U.sel[0]), M = moves().filter(function (m) { return m.t === 'give' && m.card === c.id; });
    var w = win('<h3>Give ' + cname(c) + '</h3><p>' + (G.favors ? 'It costs 1 of ' + G.favors + ' Favors and is your whole turn.' : 'It needs no Favor. It is your whole turn.') + '</p><div class="askl">' + M.map(function (m, i) { return '<button class="btn" data-gv="' + i + '">' + NAMES[m.to] + ': ' + ED.cardsLeft(G.seats[m.to]) + ' cards left</button>'; }).join('') + '</div>', 'small');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-gv]'); if (b) { closeWin(); act(M[+b.dataset.gv]); } });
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
    else if (c.k === 'camp') { cls += ' camp'; inner = svg('<path d="M1 10l5-5v3h8V5l5 5-5 5v-3H6v3z"/>', 0, 'pz') + (big ? '<span class="cap">Any</span>' : ''); }
    else if (c.k === 's' || c.k === 'w') { cls += ' skull' + (c.k === 'w' ? ' blank' : ''); if (c.k === 's') st += ';background:' + FILL[c.c[0]]; inner = svg(SKULL, 0, 'sk') + (c.k === 's' ? '<span class="suits">' + svg(SUIT[c.c[0]], 0, 'suit s-' + c.c[0]) + '</span>' : ''); }
    else if (c.k === 'dk') { cls += ' ab dk'; inner = svg(SKULL, 0, 'sk') + (big ? '<span class="cap">' + { trip: 'Gem', pair: 'Gem', shuffle: 'Mix', idle: 'Rests' }[c.dk] + '</span>' : ''); }
    else { cls += ' ab'; inner = '<span class="abe">' + emblem(c.of || c.ab, 'happy') + '</span>' + (big ? '<span class="cap">' + (c.ab === 'crown' ? 'Crown' : c.ab === 'heart' ? 'Favors' : 'Power') + '</span>' : ''); }
    if (o.under && o.under.length) inner += '<i class="und" style="background:' + (FILL[(o.under[0].c || [])[0]] || '#efe6d0') + '"></i>';
    if (o.cls) cls += ' ' + o.cls;
    return '<div class="' + cls + '" style="' + st + '" data-cid="' + c.id + '"' + (o.attr || '') + '>' + inner + '</div>';
  }
  U.cardHTML = cardHTML;
  function stoneHTML(s, k, x, y, size, o) {   // Signal stone: the same glass disc everywhere, coloured and lettered by player
    o = o || {}; return '<i class="stone' + (o.cls ? ' ' + o.cls : '') + '" style="' + pos(x, y, size, size) + ';--w:' + size + 'px;--sc:' + COL[(U.view || U.G).seats[s].color] + '" data-fly="s' + s + '-' + k + '"' + (o.attr || '') + '><b>' + NAMES[s].charAt(0) + '</b>' + (o.n ? '<em>' + o.n + '</em>' : '') + '</i>';
  }
  function eternalHTML(id, x, y, w, h, o) {
    o = o || {};
    return '<div class="eternal' + (o.cls ? ' ' + o.cls : '') + '" style="' + pos(x, y, w, h) + ';--w:' + w + 'px" data-eid="' + id + '" data-fly="e-' + id + '"' + (o.attr || '') + '>' + emblem(id, o.mood || (o.gem ? 'happy' : /woke/.test(o.cls || '') ? 'grump' : 'sleep')) + (o.noCurse ? '' : curseHTML(id)) + (o.gem ? '<i class="gem"></i>' : '') + '</div>';
  }
  function starIcon(lit, cls) { return '<i class="star' + (lit ? ' lit' : '') + (cls ? ' ' + cls : '') + '">' + svg('<path d="M10 1l2.6 6 6.4.5-5 4.2 1.6 6.3L10 14.6 4.4 18l1.6-6.3-5-4.2 6.4-.5z"/>') + '</i>'; }
  // printed mark in an empty space: which way this row runs
  var MARK = { up: '<path d="M5 13l5-6 5 6"/>', down: '<path d="M5 7l5 6 5-6"/>', river: '<path d="M3 10c2.300-3 4.600 3 7 0s4.600 3 7 0"/>' };
  function mark(k) { return svg(MARK[k] || '<circle cx="10" cy="10" r="1.6"/>', 0, 'mark'); }
  function tagHTML(x, y, w) { return '<span class="who" style="left:' + (x + w / 2 - 40) + 'px;top:' + (y - 15) + 'px;background:' + COL[(U.view || U.G).seats[U.tagBy].color] + '">' + NAMES[U.tagBy] + '</span>'; }
  function lay(G) {   // wide table: the Gem box stands at the height of the hand; in the later chapters their own panel has that place
    if (L.port) return; var d = G.stage ? 0 : 230; L.tray.y = 50 + d; L.ghead.y = 58 + d; L.gems.y = 90 + d; L.gems.fy = 63 + d; L.fav.y = 303 + d;
    var two = U.pend && (U.pend.k === 'wake' || U.pend.k === 'gemTo') ? 24 : 0; L.line.h = 38 + two; if (U.b3) { L.line.y = 516; two += 33; } L.hand.y = 525 + two; L.deck.y = 526 + two; L.stones.y = 555 + two; L.chain.y = Math.min(690, 644 + two);   // three long answers: the question stands above them, in the middle
  }
  function render() {
    if (!U.view) U.me = U.G.solo && !U.G.over ? U.G.cur : U.G.solo ? U.me : 0;
    names();
    lay(U.G); var G = U.view || U.G, T = targets(), h = [], S0 = G.seats[U.me], ord = [], k, x5 = X();
    for (var s = 1; s < G.np; s++) ord.push((U.me + s) % G.np);
    // the printed board
    var bz = L.board, r0 = U.show ? U.show.rows[0] : 0, by = shows('wake') ? bz.y : L.rows[r0].y - 9, be = shows('river') ? bz.y + bz.h : L.rows[2].y + L.ch + 9;
    h.push('<div class="board" style="' + pos(bz.x, by, bz.w, be - by) + '"></div>');
    if (U.felt) h.push(U.felt(L, pos, by) || '');   // words on the felt above the board (first game)
    if (L.tray && shows('gems')) h.push('<div class="tray" style="' + pos(L.tray.x, L.tray.y, L.tray.w, L.tray.h) + '"></div>');
    // goal strip
    var gz = L.goal, nS = ED.nStars(G);
    if (x5) h.push(x5.strip(G, L, T, pos));
    else if (shows('stars')) {
      h.push('<div class="starboard" style="' + pos(gz.x, gz.y, gz.w, gz.h) + '" data-what="stars"><b>Stars ' + nS + ' of 4</b>');
      for (k = 0; k < 4; k++) h.push(starIcon(k < nS, 'goal'));
      h.push('</div>');
    }
    // teammates' mats: name, hand, deck, stones at home
    var zs = L.seat, n0 = ord.length, mw = zs.col ? zs.w : (zs.w - zs.gap * (n0 - 1)) / n0, mh = zs.col ? Math.min(200, (zs.h - zs.gap * (n0 - 1)) / n0) : zs.h;
    if (shows('mates')) ord.forEach(function (s, i) {
      var S = G.seats[s], x = zs.x + (zs.col ? 0 : i * (mw + zs.gap)), y = zs.y + (zs.col ? i * (mh + zs.gap) : 0), P = L.port;
      var reveal = G.solo || (G.reveal >= 0 && G.turn - G.reveal <= 1), cw = P ? 22 : 54, ch = P ? 32 : 78, hy = P ? 3.5 : Math.max(66, mh / 2 - 30), span = P ? 20 : 54, wide = mw > 200, hx = !P ? 12 : wide ? 190 : Math.max(58, mw - 82), lf = U.clear.left(S);
      h.push('<div class="seat' + (G.cur === s && !G.over && !U.cap ? ' active' : '') + (T.seats[s] ? ' give' : T.decks[s] ? ' tgt' : '') + '" style="' + pos(x, y, mw, mh) + ';--sc:' + COL[S.color] + '" data-seat="' + s + '"><span class="sname">' + NAMES[s] + '</span><span class="left' + (lf <= U.clear.LOW ? ' low' : '') + (wide ? ' w' : '') + '">' + lf + (lf === 1 ? ' card' : ' cards') + (wide ? ' left' : '') + '</span>');
      var hs = S.hand.length, st = hs > 1 ? Math.min(P ? 8 : 27, span / (hs - 1)) : 0;
      if (!P || wide || reveal) S.hand.forEach(function (c, q) { h.push(cardHTML(c, hx + q * (reveal && P ? Math.min(23, 46 / Math.max(1, hs - 1)) : st), hy, cw, ch, { back: !reveal, cls: 'mini' })); });
      if (!(reveal && P)) {
        if (!P || wide) h.push('<div class="pile' + (S.deck.length ? '' : ' none') + '" style="' + pos(P ? 240 : 128, hy, cw, ch) + ';--n:' + Math.min(4, S.deck.length) + '" data-pile="' + s + '"></div>');
        var home = S.discs.filter(function (d) { return d == null; }).length, fk = S.discs[0] == null ? 0 : 1;
        if (home && shows('stones')) h.push(stoneHTML(s, fk, P ? mw - 38 : 200, P ? 4 : hy + 17, P ? 28 : 44, { cls: 'quiet', n: home > 1 ? home : 0 }));
      }
      h.push('</div>');
    });
    // Favor token with its count
    var fz = L.fav;
    if (shows('favor')) {
      var fq = Object.keys(T.seats).length || G.seats.some(function (S, s) { return s !== U.me && U.clear.left(S) <= 2; }) ? '' : ' quiet';
      h.push('<i class="favor' + fq + (G.favors ? '' : ' spent') + '" style="' + pos(fz.x, fz.y, fz.s, fz.s) + '" data-what="favor">' + svg('<path d="M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z"/>') + '<em>' + G.favors + '</em></i>');
      h.push('<span class="ptag on-felt' + fq + '" style="left:' + (fz.x - 12) + 'px;top:' + (fz.y + fz.s) + 'px;width:' + (fz.s + 24) + 'px">Favor</span>');
    }
    // waking line + star sources
    var wk = L.wake;
    if (shows('wake')) for (k = 0; k < 9; k++) {
      var w = G.woke[k], x = wakeX(k), tk = w && T.eternals['w' + k];
      if (w) h.push(eternalHTML(w.id, x, wk.y, wk.sw, wk.sh, { gem: !!w.gem, noCurse: !!w.gem, cls: 'woke' + (tk ? ' tgt' : '') + (w.gem ? '' : ' cursed'), attr: ' data-woke="' + k + '"' }));
      else h.push('<div class="slot wk" style="' + pos(x, wk.y, wk.sw, wk.sh) + '" data-what="wake"><b>' + (k + 1) + '</b></div>');
    }
    if (shows('wake') && !G.mode && ED.starSet(G).g13) [0, 1, 2].forEach(function (q) { if (G.woke.length > q * 3 + (q === 2 ? 0 : 1) || (q < 2 && G.stars[q ? 'g46' : 'g13'])) return;
      var a = Math.max(q * 3, G.woke.length), x = wakeX(a); h.push('<span class="wcap" style="left:' + (x + 1) + 'px;top:' + (wk.y + wk.sh - 18) + 'px;width:' + (wakeX(q * 3 + 2) + wk.sw - x - 2) + 'px">' + (q < 2 ? (a > q * 3 ? 'a Gem =' : 'one Gem here =') : a > 6 ? 'all 9 =' : 'all 9 awake =') + '</span>'); });
    if (shows('stars') && shows('wake')) ['g13', 'g46', 'e9'].forEach(function (id, q) {
      if (!ED.starSet(G)[id]) return;
      h.push('<div class="src" data-what="src" data-src="' + id + '" style="left:' + (wakeX(q * 3 + 2) + wk.sw + (L.port ? 1 : 6)) + 'px;top:' + (wk.y + wk.sh / 2 - (L.port ? 11 : 14)) + 'px">' + starIcon(G.stars[id]) + '</div>');
    });
    // Field rows
    var put = U.pend && U.pend.k === 'wake' && U.pend.opts[0].bonusRow == null && U.pend.opts[0].t === 'field' ? hcard(U.pend.card) : null;
    G.rows.forEach(function (row, r) {
      if (U.show && U.show.rows.indexOf(r) < 0) return;
      var y = L.rows[r].y, pl = T.plaques[r], stp = row.w > 7 ? L.cstep * 7 / row.w : L.cstep, cw = Math.min(L.cw, stp - 3), rk = ruleKey(row);
      h.push('<div class="plaque ' + row.rule + (pl ? ' tgt' : '') + (row.closed ? ' closed' : '') + '" style="' + pos(L.plaq.x, y, L.plaq.w, L.ch) + '" data-plaque="' + r + '"><span class="pic">' +
        rulePic(rk) + (r === 2 && shows('stars') && (ED.starSet(G).lap4 || (ED.starSet(G).egg && !G.wyrm)) ? starIcon(G.stars.lap4 || G.stars.egg, 'mini') : '') + '</span><span class="plbl">' + ruleShort(row) + (r === 2 && shows('stars') && ED.starSet(G).lap4 && !G.stars.lap4 ? '<em class="laps">' + row.lap + '/4</em>' : '') + '</span></div>');
      for (var col = 0; col < row.w; col++) {
        var x = L.cx + col * stp, ei = col - (row.w - row.et.length), nx = col === row.cards.length, last = nx && T.rows[r] && ED.wouldFill(row), sg = nx && !row.closed && U.clear.sign(G, r);
        if (put && col === row.cards.length && U.pend.row === r) h.push(cardHTML(faceOf(put), x, y, cw, L.ch, { flip: U.flip[put.id] }));   // the card that fills the row lies there while I choose who wakes
        else if (col < row.cards.length) { var X = row.cards[col]; h.push(cardHTML(X.card, x, y, cw, L.ch, { flip: X.flip, under: X.under, cls: T.fieldCards[r + ':' + col] || T.covers[r + ':' + col] ? 'tgt' : '', attr: ' data-fc="' + r + ':' + col + '"' })); if (U.tag === X.card.id) h.push(tagHTML(x, y, cw)); }
        else if (ei >= 0) h.push(eternalHTML(row.et[ei], x, y, cw, L.ch, { noCurse: !shows('wake'), cls: 'sleep' + (G.stage === 'B' && r === 0 ? ' haskey' : '') + (U.pend && U.pend.k === 'wake' && T.eternals[row.et[ei]] && U.pend.row === r ? ' tgt' : T.rows[r] && ED.wouldFill(row) ? ' stir' : '') }));
        else h.push('<div class="slot' + (nx && T.rows[r] ? ' tgt' : '') + (nx && G.seats.some(function (S) { return S.discs.indexOf(r) >= 0; }) ? ' held' : '') + (last ? ' fill' : sg ? sg.dead ? ' dead' : ' sg' : '') + (G.gk && r === 0 && col === row.cards.length ? ' gkat' : '') + '" style="' + pos(x, y, cw, L.ch) + '" data-row="' + r + '">' + (last ? '<span class="say">' + U.clear.fills(G, r) + '</span>' : sg ? '<span class="say">' + sg.html + '</span>' : mark(ED.ruleOf(row))) + '</div>');
      }
      var c1 = U.sel.length === 1 && hcard(U.sel[0]), open = ED.openSpaces(row) - 1, tg = c1 && T.rows[r] && U.clear.tag(G, c1, r, U.flip[c1.id]), cx = L.cx + (row.cards.length + 1) * stp;
      if (tg && open > 0) h.push('<div class="cue' + (open < 2 ? ' one' : open < 3 ? ' two' : '') + (tg.dead ? ' dead' : '') + '" style="' + pos(cx, y + 3, open * stp - 4, L.ch - 6) + '">' + tg.html + '</div>');
    });
    // River, then its Prisms, the used pile and the crown pile
    var ry = L.river.y, pz = L.piles, nr = Math.max(5, G.river.length), rst = L.rstep * 5 / nr, rvc = U.clear.river(G);
    if (shows('river')) {
    h.push('<div class="riverbed' + (T.river ? ' on' : '') + '" style="' + pos(bz.x + 6, ry - 5, bz.w - 12, L.ph + 9) + '" data-river="1"></div>');
    h.push('<div class="plaque river' + (T.riverStone ? ' tgt' : '') + '" style="' + pos(L.plaq.x, ry, L.plaq.w, L.ph) + '" data-plaque="3"><span class="pic">' + svg('<path d="M1 7c3-3 6 3 9 0s6 3 9 0M1 13c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="currentColor" stroke-width="2.6"/>') + '</span><span class="plbl">River</span></div>');
    for (k = 0; k < nr; k++) {
      var rc = G.river[k], x2 = L.cx + k * rst;
      if (rc) h.push(cardHTML(rc, x2, ry, L.rw, L.ph, { cls: T.riverCards ? 'tgt' + (U.pend && U.pend.one === rc.id ? ' on' : '') : '', attr: T.riverCards ? ' data-coil="1"' : ' data-river="1"' }) + (U.tag === rc.id ? tagHTML(x2, ry, L.rw) : ''));
      else h.push('<div class="slot rs' + (T.river && k === G.river.length ? ' tgt' + (rvc.last ? rvc.bad ? ' dead' : ' fill' : '') : '') + '" style="' + pos(x2, ry, L.rw, L.ph) + '" data-river="1">' + (T.river && k === G.river.length && rvc.last ? '<span class="say">' + rvc.html + '</span>' : mark('river')) + '</div>');
    }
    if (T.river && nr - G.river.length > 1) h.push('<div class="cue' + (nr - G.river.length < 3 ? ' one' : '') + (rvc.bad ? ' dead' : '') + '" style="' + pos(L.cx + (G.river.length + 1) * rst, ry + 3, (nr - G.river.length - 1) * rst - 4, L.ph - 6) + '">' + rvc.html + '</div>');
    var px = function (q) { return pz.x + q * pz.step; }, lbl = function (q, t, quiet) { h.push('<span class="ptag' + (quiet ? ' quiet' : '') + '"' + [' data-what="bonus"', ' data-use="1"', x5 && G.stage ? ' data-sx="bonus"' : ' data-what="crown"'][q] + ' style="left:' + (px(q) - (pz.step - pz.w) / 2) + 'px;top:' + (ry + pz.h) + 'px;width:' + pz.step + 'px">' + t + '</span>'); };
    h.push('<div class="lastlight" style="' + pos(px(0), ry, pz.w, pz.h) + '" data-what="bonus">' + svg('<circle cx="10" cy="10" r="6"/>') + '</div>');
    G.bonus.forEach(function (c) { h.push(cardHTML(c, px(0), ry, pz.w, pz.h, { nocap: 1, attr: ' data-what="bonus"' })); });
    if (G.bonus.length) h.push('<em class="cnt" data-what="bonus" style="left:' + (px(0) + pz.w - 13) + 'px;top:' + (ry - 4) + 'px">' + G.bonus.length + '</em>');
    lbl(0, G.bonus.length ? 'Prism' : 'Last');
    var top = G.discard[G.discard.length - 1];
    h.push('<div class="slot dpile' + (T.use ? ' tgt' : ' quiet') + '" style="' + pos(px(1), ry, pz.w, pz.h) + '" data-use="1"></div>');
    if (top) h.push(cardHTML(top, px(1), ry, pz.w, pz.h, { nocap: 1, cls: 'discard mid' + (T.use ? ' tgt' : ' quiet'), attr: ' data-use="1"' }));
    lbl(1, 'Used', !T.use);
    }
    var nc = G.crown.length;
    if (x5 && G.stage) h.push(x5.pile(G, px(2), ry, pz, pos, lbl));
    else if (x5 && G.mode) { }
    else if (shows('crown')) {
    var cq = T.crown || S0.hand.some(function (c) { return c.ab === 'crown'; }) ? '' : ' quiet';
    h.push('<div class="slot cs' + cq + (T.crown ? ' tgt' : '') + (nc ? ' has' : '') + '" style="' + pos(px(2), ry, pz.w, pz.h) + '" data-crown="1" data-what="crown">' + svg(EMB.crown, '0 0 40 40', 'ghost') + '<b>' + nc + '/3</b></div>');
    h.push('<div class="src cr" data-what="src" data-src="crown3" style="left:' + (px(2) + pz.w - 12) + 'px;top:' + (ry - 5) + 'px">' + starIcon(G.stars.crown3, 'mini') + '</div>');
    lbl(2, 'Crown', cq);
    }
    // Signal stones lie on the next free space of the row (or River) they point at
    if (shows('stones')) [0, 1, 2, 3].forEach(function (d) {
      var j = 0, by1 = null, R = d === 3 ? null : G.rows[d], at = R ? Math.min(R.w - 1, R.cards.length) : Math.min(4, G.river.length), sx = L.cx + at * (R ? (R.w > 7 ? L.cstep * 7 / R.w : L.cstep) : L.rstep), sy = (R ? L.rows[d].y + L.ch : ry + L.ph) - 32;
      G.seats.forEach(function (S, s) { S.discs.forEach(function (v, k) { if (v !== d) return; h.push(stoneHTML(s, k, sx - 3 + (j % 2) * 24, sy - Math.floor(j / 2) * 30, 32, { cls: 'placed' })); if (s !== U.me && by1 == null) by1 = s; j++; }); });
      var sp = R ? R.w - R.et.length - R.cards.length - 1 : 4 - G.river.length, sw = R ? (R.w > 7 ? L.cstep * 7 / R.w : L.cstep) : L.rstep;
      if (by1 != null && sp > (L.port ? 1 : 0) && !U.sel.length && (!R || !R.closed)) h.push('<div class="cue plan" style="--sc:' + COL[G.seats[by1].color] + ';' + pos(sx + 27 + (j > 1 ? 24 : 0), sy + 5, sp * sw, 22) + '">' + NAMES[by1] + '’s plan</div>');
    });
    // Gem recipes: paper slips, each with its cut gem until it is made
    if (x5 && x5.recipes(G, L, T, pos, h)) { }
    else if (shows('gems')) { var pay = U.clear.pay(G), gh = L.ghead;
    h.push('<div class="ghead" style="' + pos(gh.x, gh.y, gh.w, gh.h) + '"><span>Pay cards,</span> <span>get a Gem</span><i class="gem"></i></div>');
    G.recipes.forEach(function (rec, i) {
      var g = L.gems, x = g.x + (i % g.perRow) * g.step, y = g.y + Math.floor(i / g.perRow) * g.rowStep, used = G.used[rec];
      h.push('<div class="rec' + (used ? ' used' : pay[rec] ? ' can' : ' idle') + (T.recs[rec] ? ' tgt' : '') + '" style="' + pos(x, y, g.w, g.h) + '" data-rec="' + rec + '">' + (used ? svg('<path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3"/>', 0, 'done') : '') + '<span>' + REC_LABEL[rec] + '</span>' + (rec === 'r159' ? starIcon(G.stars.r159, 'mini') : '') + '</div>');
    }); }
    // the one line
    var said = prompt();   // before the chain: both speak of the same step
    if (!U.show && L.chain) h.push(U.clear.chain(G, pos(L.chain.x, L.chain.y, L.chain.w, L.chain.h)));
    var nb = nearHTML(), can = {}; if (myTurn() && !U.sel.length && !U.pend) moves().forEach(function (m) { (m.cards || [m.card]).forEach(function (id) { can[id] = 1; }); });
    h.push('<div class="line' + (U.why ? ' warn' : '') + (U.rest || U.ask || stageBtn() || said && U.ended === U.G ? ' rest' : '') + (nb ? ' nearby' : '') + (!L.port && U.pend && (U.pend.k === 'wake' || U.pend.k === 'gemTo') ? ' twoline' : '') + '" style="' + pos(L.line.x, L.line.y, L.line.w, L.line.h) + '" role="status"><span>' + said + '</span>' + nb + (U.rest ? '<button class="go" data-go="1">Go on</button>' : stageBtn() ? '<button class="go" data-sb="1">' + stageBtn() + '</button>' : U.ask ? '<button class="go" data-ask="1">Yes</button><button class="go no" data-ask="0">No</button>' : said && U.ended === U.G ? '<button class="go" data-end="1">Result</button>' : '') + '</div>');
    // my seat: deck, stones, hand
    var mylf = U.clear.left(S0);
    h.push('<div class="pile mine' + (mylf <= U.clear.LOW && !G.over ? ' low' : '') + (S0.deck.length ? '' : ' none') + (T.decks[U.me] ? ' tgt' : '') + '" style="' + pos(L.deck.x, L.deck.y, L.deck.w, L.deck.h) + ';--n:' + Math.min(6, S0.deck.length) + ';--sc:' + COL[S0.color] + '" data-pile="' + U.me + '"><span class="pn"><small>' + NAMES[U.me] + '</small>' + mylf + '<small>' + (mylf === 1 ? 'card' : 'cards') + '<br>left</small></span></div>');
    if (x5) h.push(x5.mine(G, L, pos));
    var mute = S0.gf && S0.gf.mute;
    if (shows('stones') && !mute && ED.canStone(G) && !G.solo && S0.discs.some(function (d) { return d == null; })) h.push('<span class="ptag on-felt quiet" style="left:' + (L.stones.x - 8) + 'px;top:' + (L.stones.y - 19) + 'px;width:' + (L.port ? 58 : 112) + 'px">My plan</span>');
    if (shows('stones') && !mute && ED.canStone(G)) S0.discs.forEach(function (d, k) { var q = L.stones; if (d == null) h.push(stoneHTML(0, k, q.x + k * q.dx, q.y + k * q.dy, q.s, { cls: 'mine' + (U.pend && U.pend.k === 'stone' ? U.pend.i === k ? ' lift' : '' : ' quiet'), attr: ' data-stone="' + k + '"' })); });
    var held = S0.hand.filter(function (c) { return c !== put; }), n = held.length, hz = L.hand, hw = Math.max(50, Math.min(hz.cw, (hz.w - 6 * (n - 1)) / Math.max(1, n))), hh = Math.min(hz.ch, Math.round(hw * 1.6)), hy = hz.y + (hz.ch - hh) / 2,
      step = n > 1 ? Math.min(hw + 8, (hz.w - hw) / (n - 1)) : 0, x0 = hz.x + (hz.w - (hw + step * (n - 1))) / 2;   // more cards: smaller, side by side, so every number stays readable
    held.forEach(function (c, i) {
      var on = U.sel.indexOf(c.id) >= 0;
      h.push(cardHTML(faceOf(c), x0 + i * step, hy - (on ? hz.up : 0), hw, hh, { flip: U.flip[c.id], cls: 'hand' + (on ? ' on' : '') + (can[c.id] ? ' can' : ''), attr: ' data-hand="' + c.id + '"' }));
      if (!(U.flip[c.id] && faceOf(c) !== c) && !ED.gift(G, 'yel') && U.clear.blocked(G, c)) h.push('<span class="stop" style="left:' + (x0 + i * step + 2) + 'px;top:' + (hy - (on ? hz.up : 0) - 1) + 'px;width:' + (hw - 4) + 'px">' + (hw > 72 ? 'not on rows' : svg(NO)) + '</span>');
    });
    var before = snap();
    bd.innerHTML = h.join('');
    if (U.why) U.why.bad.forEach(function (q) { bd.querySelectorAll(q).forEach(function (e) { e.classList.add('bad'); }); });
    if (U.hl) U.hl.forEach(function (q) { bd.querySelectorAll(q).forEach(function (e) { e.classList.add('hl'); }); });
    U.flew = false; flip(before);
    var sk = D.getElementById('b-bulb'); if (sk) { var isSkip = !!(U.busy && G.cur !== U.me && G.np > 2); sk.classList.toggle('skip', isSkip); sk.setAttribute('aria-label', isSkip ? 'Skip to my turn' : 'Hint'); sk.innerHTML = isSkip ? 'Skip' : BULB; }
    if (U.onRender) U.onRender();
  }
  function stageBtn() { return myTurn() && !U.why && !U.tip && X() ? X().button(U.G) : null; }   // an open choice, or the end of a two-card turn
  var MINE = NAMES.slice();
  function names() { var so = U.G && U.G.solo; for (var i = 0; i < 4; i++) NAMES[i] = so ? (U.G.story ? 'Clay ' + ['One', 'Two', 'Three', ''][i] : 'Seat ' + (i + 1)) : MINE[i]; }
  // one selected hand card that glows on no row (also not turned): say why it fits no row, then what can be done with it
  function noRowLine() {
    var G = U.G, c = hcard(U.sel[0]); if (!c || ((c.k === 'ab' || c.k === 'dk') && !U.flip[c.id])) return null; c = faceOf(c);
    if (Object.keys(targets().rows).length || Object.keys(targets().covers).length) return null;
    var rows = (U.show && U.show.rows) || [0, 1, 2], open = rows.filter(function (r) { return G.rows[r] && !G.rows[r].closed; });
    var txts = open.map(function (r) { return whyField(c, r); }).filter(Boolean).map(function (w) { return w.txt; });
    var turn = txts.filter(function (t) { return t.indexOf('Turn the card') === 0; })[0];
    if (turn) return turn;   // turning the card makes it fit: that reason stays
    var curse = txts.filter(function (t) { return t.indexOf('Cursed:') === 0; })[0];
    var why = curse || (txts.length && txts.every(function (t) { return t === txts[0]; }) ? txts[0] : 'Fits no row');
    var T = targets(), seat = Object.keys(T.seats)[0], gem = moves().some(function (m) { return m.t === 'gem' && m.cards.indexOf(c.id) >= 0; });
    var can = [T.river && 'River', gem && 'Gem', seat != null && NAMES[+seat]].filter(Boolean);
    if (c.k === 'w') return 'Lay it on a coloured skull';
    if (curse) { var cw = U.clear.blocked(G, c); why = ED.ETERNALS[ED.gemAt(G, cw.w).id].name + ' stops ' + curseShort(ED.gemAt(G, cw.w).id).replace(/^no /, '').replace(' or ', ' and '); }
    return why + '. ' + (can.length ? 'Use ' + can.join(', ').replace(/, ([^,]*)$/, ' or $1') + '.' : 'Pick another card.');
  }
  function prompt() { U.clear.picked = 0; U.clear.give = null;
    var G = U.G; if (U.cap) return U.cap; if (G.over) return U.ended === G ? 'The game is over.' : ''; if (U.why) return U.why.txt; if (U.ask) return 'Teammates’ moves: wait for my tap?'; if (U.tip) return U.tip; if (!myTurn()) return G.cur ? NAMES[G.cur] + '’s turn' : '';
    if (U.pend) return { wake: L.port ? 'Row full! Choose who wakes: 8 new cards for you.' : 'Choose who wakes:', bonus: 'Top row done! Put the Any card on a row', gemTo: 'Tap the Sleeper that gets the Gem: its curse stops.', stone: 'Tap the row you want next, so ' + U.advice.friend(G) + (G.np > 2 ? ' know.' : ' knows.'), coil: 'Tap the second River card', draw: 'Take ' + (U.pend.got ? U.pend.opts[0].draw.length - U.pend.got.length : 3) + ' more: tap a deck' }[U.pend.k];
    if (X() && !U.sel.length) { var xl = X().line(G); if (xl) return xl; }
    var dz = U.sel.length ? U.clear.dry(G) : null; if (dz != null) return U.clear.need(G, dz);   // the warning stays while a card is picked
    if (U.sel.length > 1) { var rks = Object.keys(targets().recs), rk = rks[0]; return rks.length > 1 ? 'These cards pay one of these Gems. Choose it.' : rk ? 'These cards pay the “' + REC_LABEL[rk] + '” Gem. Tap it.' : 'Pick the next card for this Gem.'; }
    if (U.sel.length) { var nr = noRowLine(); if (nr) return nr; var c1 = hcard(U.sel[0]); return U.line && U.line() || (c1 && canFd(c1) ? (U.flip[c1.id] ? 'Play it as a Prism, or tap it to turn it up' : 'Play ' + cname(c1) + ', or tap it to lay it face down') : c1 && (c1.k === 'n' || c1.k === 'p') && U.clear.pick(G, c1, targets(), U.flip[c1.id])) || (c1 && (c1.k === 'ab' || c1.k === 'dk') ? abLine(c1) : 'Tap a glowing place'); }
    return U.line && U.line() || U.clear.line(G);
  }
  // FLIP: cards, Sleepers and stones travel from where they were; cards that leave the table fly to the used pile
  var calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function key(e) { return e.dataset.cid || e.dataset.fly; }
  function snap() { var o = {}; bd.querySelectorAll('[data-cid],[data-fly]').forEach(function (e) { o[key(e)] = { r: e.getBoundingClientRect(), e: e }; }); return o; }
  function fly(e, dx, dy, back) {
    U.flew = true;
    var t = 'transform ' + (0.65 / U.speed) + 's cubic-bezier(.3,.7,.2,1)', to = 'translate(' + dx + 'px,' + dy + 'px)', z = e.style.zIndex, pe = e.style.pointerEvents; e.style.zIndex = 20; if (!e.dataset.hand) e.style.pointerEvents = 'none';   // a card in flight never catches a tap meant for what lies under it
   
    e.style.transition = 'none'; e.style.transform = back ? '' : to;
    requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transition = t; e.style.transform = back ? to : ''; }); });
    setTimeout(function () { if (back) e.remove(); else { e.style.zIndex = z; e.style.pointerEvents = pe; e.style.transition = ''; } }, 700 / U.speed);
  }
  function flip(before) {
    var from = U.from; U.from = null; if (!U.anim || calm.matches) return; var now = {};
    bd.querySelectorAll('[data-cid],[data-fly]').forEach(function (e) {
      now[key(e)] = 1; var a = before[key(e)] ? before[key(e)].r : e.dataset.cid ? from : null; if (!a) return; var b = e.getBoundingClientRect();
      var dx = (a.left - b.left) / scale, dy = (a.top - b.top) / scale; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      fly(e, dx, dy);
    });
    var dq = bd.querySelector('.dpile'), dp = dq ? dq.getBoundingClientRect() : { left: innerWidth + 20, top: bd.querySelector('.board').getBoundingClientRect().top }, used = {}; (U.view || U.G).discard.forEach(function (c) { used[c.id] = 1; });
    Object.keys(before).forEach(function (id) {
      if (now[id] || !used[id] || before[id].e.classList.contains('discard')) return;
      var b = before[id]; b.e.classList.remove('hl', 'tgt'); bd.appendChild(b.e); b.e.style.pointerEvents = 'none'; fly(b.e, (dp.left - b.r.left) / scale, (dp.top - b.r.top) / scale, true);
    });
  }

  // ---------------------------------------------------------------- a turn as a story: one event per frame, each with a caption and its pieces lit
  function cname(c) { return c.k === 'n' ? c.c.join('/') + ' ' + c.n : c.k === 'p' ? 'a Prism' : c.k === 's' ? 'a ' + c.c[0] + ' skull' : c.k === 'w' ? 'a Blank Skull' : 'a power card'; }
  var rowName = ruleName;
  function frames(A, m, B, s) {
    var F = [], V = A, me = s === U.me, who = me ? 'You' : NAMES[s], vb = function (v) { return who + ' ' + (me ? v.replace(/^(\w+?)(s)( |$)/, '$1$3') : v); }, seat = me ? '.pile.mine' : '[data-seat="' + s + '"]';
    var ids = m.cards || [m.card], cs = ids.map(function (id) { return A.seats[s].hand.filter(function (c) { return c.id === id; })[0]; }), c0 = m.fd ? { id: m.card, k: 'p', o: cs[0] } : cs[0];
    function step(cap, hl, fn, snd) { V = ED.clone(V); fn(V); F.push({ view: V, cap: cap, hl: hl, snd: snd }); }
    function drop(v) { v.seats[s].hand = v.seats[s].hand.filter(function (c) { return ids.indexOf(c.id) < 0; }); }
    var cid = ids.map(function (id) { return '[data-cid="' + id + '"]'; });
    if (X() && X().frame(m, A, B, { step: step, vb: vb, who: who, me: me, s: s, seat: seat, cid: cid, c0: c0, drop: drop, cname: cname, rowName: rowName })) { }
    else if (m.off) step(vb('puts ') + 'a power card away.', cid.concat(seat), function (v) { drop(v); v.discard.push(c0); }, 'card');
    else if (m.t === 'field') { var v1 = ED.clone(A); v1.rows[m.row].cards.push({ card: c0, flip: !!m.flip, by: s }); step(vb('plays ') + cname(c0) + ': ' + U.clear.did(v1, m.row), cid.concat(seat, '[data-plaque="' + m.row + '"]'), function (v) { drop(v); v.rows[m.row].cards.push({ card: c0, flip: !!m.flip, by: s }); }, 'card'); }
    else if (m.t === 'river') step(vb('drops ') + cname(c0) + ' in the River: ' + U.clear.dropped(A.river.length + 1, A.bonus.length), cid.concat(seat), function (v) { drop(v); v.river.push(c0); }, 'card');
    else if (m.t === 'gem') step(vb('spends ') + cs.map(cname).join(', ') + ' to make the “' + REC_LABEL[m.rec] + '” Gem.', cid.concat(seat, '[data-rec="' + m.rec + '"]'), function (v) { drop(v); v.river = v.river.concat(cs); }, 'card');
    else if (m.t === 'give') step(m.to === U.me && !me ? who + ' gives you ' + cname(c0) + '. One Favor spent.' : vb('gives ') + NAMES[m.to] + (me ? ' ' + cname(c0) : ' a card') + (B.favors < A.favors ? '. One Favor spent.' : '. No Favor needed.'), [seat, '.favor', m.to === U.me ? cid[0] : '[data-seat="' + m.to + '"]'], function (v) { drop(v); v.favors = B.favors; v.seats[m.to].hand.push(c0); }, 'clack');
    else if (m.t === 'ab') {
      var E = ED.ETERNALS[c0.of];
      if (c0.ab === 'crown') step(vb('adds ') + 'a crown: ' + B.crown.length + ' of 3.', [seat, '.slot.cs'], function (v) { drop(v); v.crown.push(c0); }, 'card');
      else if (c0.ab === 'maze') step(vb('swaps ') + 'a power card with ' + cname(A.rows[m.row].cards[m.idx].card) + ' on the ' + rowName(A.rows[m.row]) + '.', cid.concat(seat), function (v) { drop(v); var o = v.rows[m.row].cards[m.idx].card; v.rows[m.row].cards[m.idx] = { card: c0, flip: false, by: s }; v.seats[s].hand.push(o); }, 'card');
      else {
        step(vb('uses ') + E.name + '’s power: ' + E.pow.charAt(0).toLowerCase() + E.pow.slice(1) + '.', cid.concat(seat, c0.ab === 'bones' ? '.favor' : []), function (v) { drop(v); v.discard.push(c0); if (c0.ab === 'bones') v.favors = B.favors; if (c0.ab === 'lantern') v.reveal = B.reveal; }, 'card');
        if (c0.ab === 'dust') step(vb('draws ') + m.draw.length + ' cards from ' + m.draw.filter(function (x, i) { return m.draw.indexOf(x) === i; }).map(function (x) { return x === s ? (me ? 'your deck' : 'their own deck') : x !== U.me ? NAMES[x] : 'your deck'; }).join(' and ') + '.', [seat], function (v) { m.draw.forEach(function (x) { v.seats[s].hand.push(v.seats[x].deck.shift()); }); }, 'card');
        if (c0.ab === 'mirror') step('A used Prism goes back on the River pile.', ['.cnt', '[data-what="bonus"]'], function (v) { v.bonus = ED.clone(B.bonus); v.discard = ED.clone(B.discard); }, 'card');
        if (c0.ab === 'coil') step(vb('takes ') + m.take.length + ' from the River.', [seat], function (v) { v.river = v.river.filter(function (c) { if (m.take.indexOf(c.id) < 0) return true; v.seats[s].hand.push(c); return false; }); }, 'card');
      }
    }
    B.log.forEach(function (e) {
      if (X() && X().event(e, m, A, B, { step: step, vb: vb, who: who, me: me, s: s, seat: seat, rowName: rowName, cname: cname, V: function () { return V; } })) return;
if (e.ev === 'camp') step('The Any card goes on the ' + rowName(V.rows[e.row]) + ': any order there for this lap.', ['[data-cid="camp"]', '[data-plaque="' + e.row + '"]'], function (v) { v.rows[e.row].cards.push({ card: { id: 'camp', k: 'camp' }, flip: false, by: s }); v.rows[e.row].anyLap = true; }, 'card');
      if (e.ev === 'wake') step('Row full! ' + ED.ETERNALS[e.id].name + ' wakes: ' + curseShort(e.id) + '. ' + (me ? 'You get' : who + ' gets') + ' 8 cards.', ['[data-woke][data-eid="' + e.id + '"]', seat], function (v) {
        var r = v.rows[e.row]; v.discard = v.discard.concat(r.cards.map(function (x) { return x.card; }).filter(function (c) { return c.k !== 'camp'; })); v.rows[e.row] = ED.clone(B.rows[e.row]); v.woke.push({ id: e.id, gem: null, by: s }); v.seats[s].deck = v.seats[s].deck.concat(A.decks[e.id]); }, 'wake'), F[F.length - 1].wake = e.id;
      if (e.ev === 'closed') step(e.row === 1 ? 'The middle row is done. All Favors come back.' : e.row === 0 ? 'The top row is done and stays.' : 'The ' + U.clear.third(B) + ' is done and stays.', ['[data-plaque="' + e.row + '"]', e.row === 1 ? '.favor' : '.none'], function (v) { v.rows[e.row].closed = true; v.rows[e.row].lap = 4; if (e.row === 1) v.favors = B.favors; }, 'wake');
      if (e.ev === 'gem') step('The Gem covers ' + ED.ETERNALS[A.woke[e.to].id].name + ': its curse stops.', ['[data-woke="' + e.to + '"]', '[data-rec="' + e.rec + '"]'], function (v) { v.used[e.rec] = 1; v.woke[e.to].gem = e.rec; }, 'gem');
      if (e.ev === 'prism') step('The River is full: ' + (me ? 'you take' : who + ' takes') + ' a Prism. ' + (B.bonus.length ? B.bonus.length + ' left.' : 'None left: beware the next one!'), [seat, '[data-what="bonus"]', '.riverbed'], function (v) { var p = v.bonus.pop(); v.seats[s].hand.push(p); v.discard = v.discard.concat(v.river); v.river = []; }, 'gem');
      if (e.ev === 'star') step('A Star lights up: ' + U.clear.star(B, e.k) + '.' + (B.stage ? '' : ' ' + (ED.nStars(V) + 1) + ' of 4!'), ['.starboard', '[data-src="' + e.k + '"]'], function (v) { v.stars[e.k] = 1; }, 'star');
    });
    return F;
  }
  function rectOf(q) { var e = bd.querySelector(q); return e ? e.getBoundingClientRect() : null; }
  // the 8 cards of a woken Sleeper travel to the deck of whoever woke it
  function shower(a, to) {
    var b = rectOf(to), o = bd.getBoundingClientRect(); if (!b || !U.anim || calm.matches) return;
    for (var i = 0; i < 8; i++) (function (i) { setTimeout(function () {
      bd.insertAdjacentHTML('beforeend', cardHTML({ id: 'w' }, (a.left - o.left) / scale + i, (a.top - o.top) / scale, 34, 48, { back: true, cls: 'mini' })); var e = bd.lastElementChild; e.style.pointerEvents = 'none'; e.style.zIndex = 30; fly(e, (b.left - a.left) / scale, (b.top - a.top) / scale, true);
    }, 80 * i / U.speed); })(i);
  }
  // hold a frame for ms (a tap ends it early, an open window pauses it); ms = 0: rest until a tap
  function hold(ms) {
    if (U.fast) return Promise.resolve();
    return new Promise(function (ok) {
      var left = ms / U.speed, iv = ms ? setInterval(function () { if (D.querySelector('.win-bg')) return; left -= 50; if (left <= 0) done(); }, 50) : 0;
      function done() { clearInterval(iv); U.skip = null; ok(); } U.skip = done;
    });
  }
  async function tell(A, m, s, src) {   // returns false when another game replaced this one meanwhile
    var tok = U.seq, B = ED.clone(U.G), F = frames(A, m, B, s);
    var other = s !== U.me; if (!F.length) return true;
    if (other) { F[F.length - 1].view.seats[s].discs = B.seats[s].discs; U.tag = m.card || (m.cards && m.cards[0]); U.tagBy = s; if (U.fast) U.missed.push(F.map(function (f) { return f.cap; }).join(' ')); }
    for (var i = 0; i < F.length; i++) {
      var last = i === F.length - 1; U.rest = !!(other && last && !U.auto);
      U.view = F[i].view; U.cap = F[i].cap; U.at = F[i].wake ? 2 : F[i].snd === 'star' ? 4 : /^The Gem/.test(F[i].cap) ? 3 : 0; U.hl = F[i].hl; U.from = i ? null : src; if (!U.fast) { sfx(F[i].snd); var wf = F[i].wake && rectOf('[data-eid="' + F[i].wake + '"]'); render(); if (wf) shower(wf, other ? '[data-seat="' + s + '"]' : '.pile.mine'); }
      await hold(U.rest ? 0 : other ? 1800 : 1500); if (tok !== U.seq) return false;
    }
    U.view = U.cap = U.hl = null; U.at = 0; U.rest = false; U.from = other ? null : rectOf('.pile.mine'); return true;
  }
  function stopTell() { U.seq++; U.at = 0; U.view = U.cap = U.hl = U.tip = U.tag = null; U.rest = U.fast = U.ask = false; U.busy = false; if (U.skip) U.skip(); }

  // ---------------------------------------------------------------- input
  function act(m, src) {
    if (!myTurn()) return false;
    var G = U.G, A = ED.clone(G);
    if (!ED.play(G, m)) return false;
    ED.note(G); U.sel = []; U.pend = null; U.tip = U.hl = U.tag = null; U.ask = false; save(); if (U.onMove) U.onMove(A, m);
    var after = function () { U.busy = false; if (U.onSettled && U.onSettled(A, m)) return; render(); if (U.G.over) setTimeout(endWin, 900 / U.speed); else { if (X()) X().open(); runAI(); } };
    if (!U.anim) { after(); return true; }
    U.busy = true; tell(A, m, U.me, src || null).then(function (ok) { if (ok) after(); });
    return true;
  }

  // ---------------------------------------------------------------- refusals: the table says why (never a toast)
  function refuse(txt, bad) {
    U.why = { txt: txt, bad: bad || [] }; clearTimeout(U.whyT); U.whyT = setTimeout(function () { U.why = null; render(); }, 3500); sfx('low'); render();
  }
  function fcSel(r, i) { return '[data-fc="' + r + ':' + i + '"]'; }
  function whyField(c, r, at) {
    var G = U.G, w = at == null ? ED.fieldWhy(G, c, r, !!U.flip[c.id]) : ED.coverWhy(G, c, r, at, !!U.flip[c.id]); if (!w) return null;
    var two = c.k === 'n' && c.c.length > 1;
    switch (w.code) {
      case 'closed': return { txt: 'That row is closed', bad: ['[data-plaque="' + r + '"]'] };
      case 'ab': return { txt: 'Power cards cannot go on a row', bad: [] };
      case 'curse': if (typeof w.w === 'string') return { txt: 'Cursed: ' + curseText(ED.gemAt(G, w.w).id).replace(/ \(.*\)/, '').replace(' on the rows.', ''), bad: [] };
        return { txt: 'Cursed: ' + curseText(G.woke[w.w].id).replace(/ \(.*\)/, '').replace(' on the rows.', ''), bad: ['[data-woke="' + w.w + '"]'] };
      case 'edge': return { txt: two && ED.fieldWhy(G, c, r, !U.flip[c.id]) === null ? 'Turn the card: edges touch' : 'Touching colours must differ', bad: [fcSel(r, w.i)] };
      case 'same': return { txt: 'Same number as its neighbour', bad: [fcSel(r, w.i)] };
      case 'up': return { txt: w.n > 8 ? 'Nothing is higher: only a Prism fits' : ruleName(G.rows[r]) + ': higher than ' + w.n, bad: [fcSel(r, w.i)] };
      case 'down': return { txt: w.n < 2 ? 'Nothing is lower: only a Prism fits' : 'Down row: lower than ' + w.n, bad: [fcSel(r, w.i)] };
      case 'apart': return { txt: 'Apart row: ' + c.n + ' is one step from ' + w.n, bad: [fcSel(r, w.i)] };
      case 'stairs': return { txt: G.rows[r].cards.length - 1 > ED.tail(G.rows[r]).i ? 'No Prism number links ' + w.n + ' and ' + c.n : 'Stairs row: one step from ' + w.n, bad: [fcSel(r, w.i)] };
      case 'ring': return { txt: 'Ring row: red, blue, green, yellow, red', bad: [fcSel(r, w.i)] };
      case 'edges': return { txt: 'Edges row: only 1 to 4, 8 and 9', bad: ['[data-plaque="' + r + '"]'] };
      case 'odd': return { txt: 'Odd row: only 1, 3, 5, 7, 9', bad: ['[data-plaque="' + r + '"]'] };
      case 'even': return { txt: 'Even row: only 2, 4, 6, 8', bad: ['[data-plaque="' + r + '"]'] };
      case 'mirror': return { txt: 'Mirror row: a ' + w.n + ' again, to match the other end', bad: [fcSel(r, w.i)] };
      case 'skull': return { txt: 'First cover the skull in this row', bad: [fcSel(r, w.i)] };
      case 'first': return { txt: 'Cover the skulls from left to right', bad: [fcSel(r, w.i)] };
      case 'skullcolour': return { txt: 'A skull takes a number of its own colour', bad: [fcSel(r, w.i)] };
      case 'blank': return { txt: 'A Blank Skull goes on a coloured skull', bad: [] };
      case 'skullon': return { txt: 'A skull never covers a skull', bad: [] };
      case 'colour': return { txt: 'This row keeps to one colour', bad: ['[data-plaque="' + r + '"]'] };
      case 'number': return { txt: 'Mist row: only a ' + w.n + ' fits', bad: [fcSel(r, w.i)] };
      case 'near': return { txt: 'Thorn row: at least 3 away from ' + w.n, bad: [fcSel(r, w.i)] };
      case 'low': return { txt: 'Low Ring row: only 1 to 5', bad: ['[data-plaque="' + r + '"]'] };
    }
  }
  function abLine(c) {   // a power card is picked: what it does and where; or why not now
    var w = whyAb(c), p = c.of && ED.ETERNALS[c.of] && c.ab !== 'heart' && c.ab !== 'maze' ? c.ab === 'crown' && !U.G.stage ? 'Three crowns win a Star' : ED.ETERNALS[c.of].pow : ''; return /^Tap/.test(w.txt) && p ? p + '. ' + w.txt.replace('the Used pile', 'Used') + '.' : /^Tap/.test(w.txt) ? w.txt : w.txt + '. Use the River or another card.';
  }
  var REC_NEED = { any2: 'two cards', any3: 'three cards', col3: 'three of one colour', dif3: 'three different colours', n19: 'a 1 or a 9', pair: 'two of the same number', trip: 'three of the same number', r159: 'a 1, a 5 and a 9' };
  function whyAb(c) {
    var G = U.G;
    if (c.ab === 'mirror' && !G.discard.some(function (x) { return x.k === 'p'; })) return { txt: 'No Prism in the Used pile', bad: ['[data-use="1"]'] };
    if (c.ab === 'coil' && !G.river.length) return { txt: 'The River is empty', bad: ['[data-river="1"]'] };
    if (c.ab === 'maze' && !G.rows.some(function (r) { return r.cards.length; })) return { txt: 'No card on the rows to swap', bad: [] };
    if (c.ab === 'dust' && G.seats.every(function (S) { return !S.deck.length; })) return { txt: 'All decks are empty', bad: [] };
    if (c.ab === 'brew' && G.woke.every(function (w) { return w.gem; })) return { txt: 'Every awake Sleeper has a Gem', bad: [] };
    return { txt: c.dk ? (c.dk === 'trip' ? 'Tap the Triple recipe' : 'Tap the Used pile') : { crown: G.stage ? 'Tap the Used pile' : 'Tap the Crown pile', heart: 'Tap the Used pile', lantern: 'Tap the Used pile', bones: 'Tap the Used pile', mirror: 'Tap the Used pile', dust: 'Tap the Used pile', maze: 'Tap a card on a row to swap', coil: 'Tap a River card', brew: 'Tap a Gem recipe' }[c.ab] || 'Tap a glowing spot', bad: [] };
  }
  function onTap(e) {
    var t = e.target.closest('[data-hand],[data-row],[data-river],[data-coil],[data-seat],[data-rec],[data-use],[data-crown],[data-fc],[data-eid],[data-plaque],[data-stone],[data-what],[data-pile],[data-go],[data-own],[data-sx],[data-sb],.line,#b-menu,#b-rules,#b-bulb');
    if (t) t = t.closest('[data-seat]') || t;   // a teammate's mat is one thing, wherever it is tapped
    var ak = e.target.closest('[data-ask]'); if (ak) { U.auto = ak.dataset.ask === '0'; lsSet('ed2-auto', U.auto ? '1' : '0'); if (U.skip) U.skip(); return; }
    if (e.target.closest('[data-end]')) return endWin();
    var nbt = e.target.closest('[data-near]'); if (nbt) { U.pressed = false; if (nbt.dataset.near === 'give') return giveWin(); if (nbt.dataset.near === 'gift') return giftWin(U.clear.give); if (nbt.dataset.near === 'swap') return swapWin(); if (nbt.dataset.near === 'coil') return U.advice.coil(act); if (nbt.dataset.near === 'recs') return U.advice.gems(Object.keys(targets().recs), function (r) { onTap({ target: bd.querySelector('[data-rec="' + r + '"]'), near: 1 }); }); var spot = bd.querySelector(nbt.dataset.near); return spot && onTap({ target: spot, near: 1 }); }
    if (U.pressed) { U.pressed = false; return; }   // that was a long press: its sheet is open
    var sr0 = e.target.closest('.star'); if (sr0 && !sr0.closest('.tgt') && !U.pend && shows('stars') && !U.G.mode) { var so = sr0.closest('[data-src]'); if (!(X() && U.G.stage && sr0.closest('[data-sx]'))) return U.sheet.stars(so ? so.dataset.src : sr0.closest('[data-rec]') ? 'r159' : sr0.closest('[data-plaque]') ? (U.G.stage === 'F' ? 'egg' : 'lap4') : null); }   // any star tells all the ways, done and open
    if (t && t.dataset.sb) return X() && X().press();
    if (t && t.classList.contains('line')) t = null;
    if (!t && U.busy) { if (U.skip) U.skip(); return; }
    if (!t) { U.why = null; if (U.sel.length || U.pend) { U.sel = U.pend && U.pend.card && (U.pend.k === 'wake' || U.pend.k === 'bonus') ? [U.pend.card] : []; U.pend = null; render(); } else if (document.querySelector('.line.warn')) render(); return; }
    if (t.id === 'b-menu') return menuWin();
    if (t.id === 'b-rules') return GXR.open();
    if (t.id === 'b-bulb') { if (U.busy && U.G.np > 2) { U.fast = true; if (U.skip) U.skip(); } else hint(); return; }
    if (t.dataset.own && !(U.pend && U.pend.k === 'gemTo')) return X() && X().sheet('own');
    if (t.dataset.sx && !(t.dataset.sx === 'bstage' && targets().bstage) && !(t.dataset.rec && targets().recs[t.dataset.rec])) return X() && X().sheet(t.dataset.sx);
    if (U.busy) { if (U.info(t)) return; if (U.skip) U.skip(); return; }   // others play: a piece opens its sheet, any other tap goes on
    if (U.tip) U.tip = U.hl = null;
    var G = U.G, d = t.dataset, M = moves(), sel = U.sel; U.why = null; clearTimeout(U.whyT);
    if (d.stone != null) { if (G.over) return; U.pend = U.pend && U.pend.k === 'stone' && U.pend.i === +d.stone ? null : { k: 'stone', i: +d.stone }; U.sel = []; sfx('clack'); return render(); }
    if (U.pend && U.pend.k === 'stone') {
      var at = d.plaque != null ? +d.plaque : d.river || d.coil ? 3 : null;
      if (at != null) { ED.setDisc(G, 0, U.pend.i, at); U.pend = null; sfx('clack'); save(); return render(); }
    }
    
    if (d.sx === 'bstage') { var gB = M.filter(function (m) { return m.t === 'gem' && m.to === 'B' && sameSet(m.cards, sel); })[0]; if (gB) return act(gB); }
    if (U.pend && U.pend.k === 'wake' && d.eid && U.pend.opts.some(function (m) { return m.wake === d.eid; })) {
      var wo = U.pend.opts.filter(function (m) { return m.wake === d.eid; }), own = wo.filter(function (m) { return m.own; })[0], psrc = U.pend.src;
      return U.info(t, { label: 'Wake ' + ED.ETERNALS[d.eid].name, go: function () { act(wo[0], psrc); }, alt: own && { label: 'Wake it at my own place', go: function () { act(own, psrc); } } });
    }
    if (U.pend && U.pend.k === 'bonus' && d.plaque != null) { var bm = U.pend.opts.filter(function (m) { return m.bonusRow === +d.plaque; });
      if (bm.length === 1) return act(bm[0], U.pend.src); if (bm.length) { U.pend = { k: 'wake', opts: bm, row: +d.plaque, src: U.pend.src, card: U.pend.card }; return render(); } }
    if (U.pend && U.pend.k === 'draw' && (d.seat != null || d.pile != null)) { var ds = +(d.seat != null ? d.seat : d.pile);
      if (drawNext().indexOf(ds) < 0) return refuse('That deck has no more cards', []); U.pend.got.push(ds); sfx('card');
      var dm = U.pend.opts[0].draw.length === U.pend.got.length && U.pend.opts.filter(function (m) { return m.draw.join() === U.pend.got.slice().sort().join(); })[0]; if (dm) return act(dm, U.pend.src); return render(); }
    if (U.pend && U.pend.k === 'coil' && d.coil) { if (d.cid === 'kprism') return refuse('That Prism stays in the River', []); if (d.cid === U.pend.one) { U.pend = null; return render(); } var cg = [U.pend.one, d.cid];   // R41: always two
      return act(U.pend.opts.filter(function (m) { return m.take.length === cg.length && cg.every(function (id) { return m.take.indexOf(id) >= 0; }); })[0]); }
    if (U.pend && U.pend.k === 'gemTo' && d.woke != null) { var gm = U.pend.opts.filter(function (m) { return m.to === +d.woke; })[0]; if (gm) return U.info(t, { label: 'Give the Gem to ' + ED.ETERNALS[d.eid].name, go: function () { act(gm); } }); }
    if (U.pend && U.pend.k === 'gemTo' && d.own) { var go1 = U.pend.opts.filter(function (m) { return m.to === d.own; })[0]; if (go1) return act(go1); }
    if (d.hand) {
      if (!myTurn()) return U.info(t);
      U.pend = null;
      var c = hcard(d.hand), i = sel.indexOf(c.id);
      if (i >= 0) {
        if (sel.length === 1 && ((c.k === 'n' && c.c.length > 1) || canFd(c))) { U.flip[c.id] = !U.flip[c.id]; sfx('card'); }
        else sel.splice(i, 1);
      } else {
        var grown = sel.concat([c.id]);
        if (sel.length && M.some(function (m) { return m.t === 'gem' && grown.every(function (id) { return m.cards.indexOf(id) >= 0; }); })) U.sel = grown;
        else {
          U.sel = [c.id];
          var fp = function (m) { return (m.t === 'field' || m.t === 'cover') && m.card === c.id; };
          if (c.k === 'n' && c.c.length > 1) { var f = !!U.flip[c.id]; if (!M.some(function (m) { return fp(m) && !!m.flip === f; }) && M.some(fp)) U.flip[c.id] = !f; }
        }
        sfx('tick');
      }
      return render();
    }
    if (U.pend && U.pend.k !== 'stone' && myTurn() && !d.hand) return U.info(t) || refuse({ wake: 'Pick a glowing Sleeper', bonus: 'Pick a glowing row', gemTo: 'Pick a glowing Sleeper', draw: 'Tap a glowing deck', coil: 'Tap a glowing River card' }[U.pend.k], []);
    if (!myTurn() || !sel.length) { if (!U.info(t) && (d.row != null) && myTurn()) refuse('Pick a card from your hand first', []); return; }
    var c0 = hcard(sel[0]), src = tb.querySelector('[data-hand="' + c0.id + '"]'), sr = src && src.getBoundingClientRect();
    var pick = function (f) { return M.filter(function (m) { return m.card === c0.id && f(m); }); };
    if (d.row != null && sel.length === 1) {
      var fm = pick(function (m) { return m.t === 'field' && !m.stones && m.row === +d.row && turned(m) === !!U.flip[c0.id]; });
      if (fm.length === 1) return act(fm[0], sr);
      if (fm.length > 1) { U.pend = fm[0].wake && fm[0].bonusRow == null ? { k: 'wake', opts: fm, row: +d.row, src: sr, card: c0.id } : { k: 'bonus', opts: fm, src: sr, card: c0.id }; U.sel = []; tb.querySelector('[data-hand="' + c0.id + '"]'); sfx('tick'); return render(); }
    }
    if (d.coil && c0.ab === 'coil' && d.cid === 'kprism') return refuse('That Prism stays in the River', []);
    if (d.coil && c0.ab === 'coil') {   // R41: any one or two River cards
      var cm = pick(function (m) { return m.t === 'ab'; }); if (cm.length === 1) return act(cm[0]);
      U.pend = { k: 'coil', opts: cm, one: d.cid, card: c0.id }; U.sel = []; sfx('tick'); return render();
    }
    if ((d.river || d.coil) && sel.length === 1) { var rm = pick(function (m) { return m.t === 'river'; })[0]; if (rm && c0.ab === 'coil' && !e.near && targets().riverCards) return refuse('Tap a River card to take it, or “Drop in River”', []); if (rm) return act(rm, sr); }
    if (d.seat != null && sel.length === 1) { var gv = pick(function (m) { return m.t === 'give' && m.to === +d.seat; })[0]; if (gv) return U.info(t, { label: 'Give ' + NAMES[+d.seat] + ' ' + cname(c0) + (G.favors ? ' (costs 1 Favor)' : ''), go: function () { act(gv, sr); } }); }
    if (d.use && sel.length === 1) { var pu = pick(function (m) { return m.off; })[0]; if (pu) return act(pu, sr); }
    if (d.use && sel.length === 1 && c0.ab === 'dust') { var dr = pick(function (m) { return m.t === 'ab'; }); if (dr.length) { U.pend = { k: 'draw', opts: dr, got: [], src: sr, card: c0.id }; U.sel = []; sfx('tick'); return render(); } }
    if (d.use && sel.length === 1) { var um = pick(function (m) { return m.t === 'ab'; })[0]; if (um && (['lantern', 'bones', 'mirror', 'heart'].indexOf(c0.ab) >= 0 || c0.dk === 'shuffle' || (c0.ab === 'crown' && G.stage))) return act(um, sr); }
    if (d.crown && c0.ab === 'crown') { var crm = pick(function (m) { return m.t === 'ab'; })[0]; if (crm) return act(crm, sr); }
    if (d.fc && sel.length === 1 && c0.ab !== 'maze') {   // D6: on a skull
      var q0 = d.fc.split(':'), cv = pick(function (m) { return m.t === 'cover' && m.row === +q0[0] && m.idx === +q0[1] && turned(m) === !!U.flip[c0.id]; });
      if (cv.length === 1) return act(cv[0], sr);
      if (cv.length > 1) { U.pend = cv[0].wake && cv[0].bonusRow == null ? { k: 'wake', opts: cv, row: +q0[0], src: sr, card: c0.id } : { k: 'bonus', opts: cv, src: sr, card: c0.id }; U.sel = []; sfx('tick'); return render(); }
      var sc = U.G.rows[+q0[0]].cards[+q0[1]]; if (sc && ED.isSkull(sc.card) && c0.k !== 'ab' && c0.k !== 'dk') { var cy = whyField(c0, +q0[0], +q0[1]); if (cy) return refuse(cy.txt, cy.bad); }
    }
    if (d.fc && c0.ab === 'maze') { var p = d.fc.split(':'), mm = pick(function (m) { return m.t === 'ab' && m.row === +p[0] && m.idx === +p[1]; })[0]; if (mm) return act(mm, sr); }
    if (d.rec) {
      var opts = (c0.ab === 'brew' || c0.dk === 'trip') && sel.length === 1 ? pick(function (m) { return m.t === 'ab' && m.rec === d.rec; }) : M.filter(function (m) { return m.t === 'gem' && m.rec === d.rec && sameSet(m.cards, sel); });
      if (opts.length === 1) return act(opts[0]);
      if (opts.length > 1) { U.pend = { k: 'gemTo', opts: opts }; U.sel = []; sfx('tick'); return render(); }
    }
    // not a place for this card: a piece opens its sheet (the card stays picked), a free space says why
    if (U.info(t)) return;
    if (sel.length > 1) return refuse('Only a Gem takes these cards', []);
    if (c0.k === 'ab' || c0.k === 'dk') { var wa = whyAb(c0); return refuse(wa.txt, wa.bad); }
    var why = d.row != null ? whyField(c0, +d.row) : null; if (why) refuse(why.txt, why.bad);
  }
  // ---------------------------------------------------------------- inspect (tap to read) and windows
  function win(html, cls) {
    closeWin(); var w = D.createElement('div'); w.className = 'win-bg'; w.innerHTML = '<div class="win ' + (cls || '') + '" role="dialog" aria-modal="true"><button class="x" aria-label="Close" data-gx-close>' + svg('<path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4"/>') + '</button>' + html + '</div>';
    w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('.x')) closeWin(); });
    D.body.appendChild(w); return w;
  }
  function closeWin() { var w = D.querySelector('.win-bg'); if (w) w.remove(); }
  // hold a finger on anything for its sheet, whatever is picked
  function longPress() {
    var tm, x, y;
    tb.addEventListener('pointerdown', function (e) { var t = e.target; x = e.clientX; y = e.clientY; U.pressed = false; clearTimeout(tm); tm = setTimeout(function () { if (!D.querySelector('.win-bg')) U.pressed = !!U.info(t.closest('[data-seat]') || t.closest('[data-hand],[data-eid],[data-rec],[data-plaque],[data-what],[data-pile],[data-use],[data-crown],[data-cid]') || t, null, true); }, 550); });
    ['pointerup', 'pointercancel'].forEach(function (k) { D.addEventListener(k, function () { clearTimeout(tm); }); });
    tb.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 12) clearTimeout(tm); });
    tb.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  // one suggestion, on the line and ringed on the table
  function hint(mv) {
    if (!myTurn() || (U.G.asks && U.G.asks.length)) return; if ((U.G.seats[U.me].gf || {}).nohint) { U.tip = 'Your title gives no hints.'; return render(); } U.G.hint = 1; var m = mv || (U.first && U.first.stage ? U.first.advice(U.G) : BOT.hint(U.G)); if (!m) return; U.tipTo = null;
    if (U.pend) { var pt = U.advice.pend(U.G, m); if (!pt) return; U.tip = pt[0]; U.hl = pt[1]; return render(); }
    var ids = m.cards || [m.card], c = hcard(ids[0]); U.sel = []; if (m.t === 'field' && m.flip) U.flip[c.id] = true;
    if (m.t === 'st' || m.t === 'store' || m.t === 'extra' || m.stones) { U.tip = 'Tap Stones: ' + U.story.say(m) + '.'; U.hl = ['.sdraw']; return render(); }
    if (m.t === 'draw' || m.t === 'cover') { U.tip = m.t === 'draw' ? 'Draw a card with a signal stone.' : cname(c) + ' covers the skull.'; U.hl = m.t === 'draw' ? ['.sdraw'] : ['[data-fc="' + m.row + ':' + m.idx + '"]', '[data-hand="' + c.id + '"]']; U.tip = U.tip.charAt(0).toUpperCase() + U.tip.slice(1); if (m.flip) U.flip[c.id] = true; return render(); }
    U.tip = U.advice.say(U.G, m, c); if (m.t === 'give') U.tipTo = m.to;
    U.hl = ids.map(function (id) { return '[data-hand="' + id + '"]'; }).concat(m.t === 'field' ? ['[data-plaque="' + m.row + '"]'] : m.t === 'gem' ? ['[data-rec="' + m.rec + '"]'] : m.t === 'river' ? ['.plaque.river'] : m.t === 'give' ? ['[data-seat="' + m.to + '"]'] : []); render();
  }
  U.hint = hint;
  function menuWin(set) {   // two pages: the short menu, and behind it the choices
    if (!set) {
      var m = win('<h3>Menu</h3>');
      m.querySelector('.win').appendChild(GXM.menuList([['How to play', function () { closeWin(); GXR.open(); }], ['Practise one rule', practiseWin], ['New game', function () { closeWin(); newGame(U.players); }, true]].concat(window.EDJ ? [['Leave to the title screen', function () { closeWin(); EDJ.home(); }]] : []), function () { menuWin(true); }, closeWin));
      return;
    }
    var w = win('<h3>Settings</h3><button class="btn" data-back="1">Back to the menu</button><div class="mrow"><span>New game, same level: players</span><span>' + [2, 3, 4].map(function (n) { return '<button class="btn sq" data-new="' + n + '" aria-label="New game, ' + n + ' players">' + n + '</button>'; }).join('') + '</span></div>' +
'<div class="mrow"><span>Teammates’ moves</span><span><button class="btn" data-auto="0" aria-pressed="' + !U.auto + '">I tap</button><button class="btn" data-auto="1" aria-pressed="' + !!U.auto + '">On their own</button></span></div>' +
      '<div class="mrow"><span>Sound</span><span><button class="btn" data-snd="1" aria-pressed="' + U.sound + '">On</button><button class="btn" data-snd="0" aria-pressed="' + !U.sound + '">Off</button></span></div>' +
      '<div class="mrow"><span>Every card, box by box</span><span><button class="btn" data-bx-open>Boxes and cards</button></span></div>' +
      (window.EDJ ? '<div class="mrow"><span>First game, Journey</span><span><button class="btn" data-home="1">Title screen</button></span></div>' : ''));
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.home) { closeWin(); EDJ.home(); return; }
      if (b.dataset.back) return menuWin();
      if (b.dataset.new) { closeWin(); newGame(+b.dataset.new); }
      if (b.dataset.auto) { U.auto = b.dataset.auto === '1'; lsSet('ed2-auto', b.dataset.auto); menuWin(true); if (U.auto && U.rest && U.skip) U.skip(); }
      if (b.dataset.snd) { U.sound = b.dataset.snd === '1'; lsSet('ed2-snd', U.sound ? 1 : 0); menuWin(true); }
    });
  }
  function practiseWin() {
    var w = win('<h3>Practise one rule</h3><div class="picks">' + U.first.list.map(function (n, i) { return '<button class="btn" data-pr="' + i + '">' + n + '</button>'; }).join('') + '</div>');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-pr]'); if (b) { closeWin(); U.first.start(+b.dataset.pr); } });
  }
  U.whyOver = function (G) { return G.why.replace('A player had no card left on their turn', G.cur !== U.me || G.solo ? NAMES[G.cur] + ' had no card left on their turn' : 'You had no card left on your turn').replace('A player had no card they', (G.cur ? NAMES[G.cur] : 'You') + ' had no card they'); };
  U.wonList = function (G) { return '<ul class="slist">' + Object.keys(G.stars).map(function (k) { return '<li>' + starIcon(1) + '<span>' + U.clear.star(G, k) + '</span></li>'; }).join('') + '</ul>'; };
  function endWin() {
    if (!U.G.over) return; U.ended = U.G; render();   // the line keeps a way back to this window
    if (window.EDJ && EDJ.onEnd && EDJ.onEnd(U.G)) return;   // the first game and Journey chapters
    if (X()) return X().end(U.G);
    var G = U.G, w = win(endPic(G) + '<h3>' + (G.over === 'win' ? 'You won together' : 'The table goes dark') + '</h3><p>' + U.whyOver(G) + '</p>' + (U.clear.helped(G) ? '<p><b>' + U.clear.helped(G) + '</b></p>' : '') + U.record(G) + '<p>Stars: ' + ED.nStars(G) + ' of 4. ' + 'Sleepers awake: ' + G.woke.length + ' of 9.</p>' + U.wonList(G) + '<button class="btn big" data-again="1">Play again</button>' + (window.EDJ ? '<button class="btn big sec" data-ttl="1">Title screen</button>' : ''), 'small end');
    sfx(G.over === 'win' ? 'star' : 'low'); if (window.EDJ) w.querySelector('[data-ttl]').addEventListener('click', function () { closeWin(); EDJ.home(); });
    w.querySelector('[data-again]').addEventListener('click', function () { closeWin(); newGame(U.players); });
  }

  // ---------------------------------------------------------------- AI turns
  async function runAI() {
    if (U.busy || U.noAI || (U.G && U.G.solo)) return; var tok = U.seq; U.missed = [];
    while (U.G && !U.G.over && U.G.cur !== 0 && !U.noAI) {
      while (window.GXR && GXR.isOpen()) await new Promise(function (r) { setTimeout(r, 300); });   // teammates wait while the rules are read
      if (tok !== U.seq) return;
      var G = U.G, s = G.cur, q = '[data-seat="' + s + '"]'; U.busy = true;
      U.cap = NAMES[s] + '’s turn'; U.hl = [q]; U.tag = null; if (!U.fast) render(); await hold(600); if (tok !== U.seq) return;
      var m = U.first && U.first.stage ? EDFD.wren(G) : BOT.teamMove(G) || BOT.best(G), A = ED.clone(G); ED.play(G, m); BOT.stone(G, s); ED.note(G);
      if (!await tell(A, m, s, rectOf(q))) return;
      if (!U.fast && !U.auto && !(U.first && U.first.stage) && !G.over && G.cur === 0 && G.turn >= 3 * G.np && !lsGet('ed2-asked') && !X()) {   // asked once, between Wren's move and mine
        lsSet('ed2-asked', '1'); U.ask = true; render(); await hold(0); U.ask = false; if (tok !== U.seq) return;
      }
    }
    var missed = U.fast ? U.missed : []; U.fast = false; U.busy = false; U.tag = null; save(); render();
    if (U.G.over) return void setTimeout(endWin, 900 / U.speed);
    if (U.onSettled) U.onSettled();
    if (missed.length) win('<h3>While you skipped</h3><p>' + missed.join('</p><p>') + '</p>', 'small');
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

  // ---------------------------------------------------------------- game life
  function save() { if (U.nosave) return; try { lsSet('ed2-game', JSON.stringify(U.G)); } catch (e) { } }
  // F3s: my Bright Sleeper; the teammates take what goes well with it
  function brights(np) { var m = U.bright, r = [0, 1, 2, 3].filter(function (c) { return c !== m; }); return m == null || !(m >= 0) ? undefined : np === 2 ? [m, m === 2 ? 3 : 2] : np === 3 ? [m].concat(m === 3 ? [0, 2] : [1, 2, 0].filter(function (c) { return c !== m; }).slice(0, 2)) : [m].concat(r); }
  // the game chosen on the title screen: chapter, level, Dusk version, mode
  U.opts = function () {
    var st = U.stageId || 'A', md = U.mode || '', dusk = U.plus && st !== 'F' && md !== 'practice';
    return { seed: (Date.now() % 100000) + 1, players: U.players, level: U.level, gentle: U.gentle && !dusk && /[ABF]/.test(st) && md !== 'practice', stage: md === 'practice' ? undefined : st, plus: dusk || undefined, mode: md || undefined, bright: st === 'F' ? brights(md === 'solo' ? 3 : U.players) : undefined, dkdeck: U.dkdeck && lsGet('ed2-wonF') ? [0] : undefined, title: !md && U.titleId || undefined, goal: !md && !dusk && U.goalId || undefined };
  };
  function newGame(np) {
    stopTell();
    U.players = np || U.players; lsSet('ed2-np', U.players);
    U.G = ED.newGame(U.opts()); U.sel = []; U.pend = null; U.flip = {}; U.why = null; save(); render();
  }
  var BULB = svg('<path d="M10 2a6 6 0 0 1 3.500 10.900V15h-7v-2.100A6 6 0 0 1 10 2zM7 16h6v2H7z"/>');
  function boot() {
    BOT.PLAN.ms = 700;   // a slow phone thinks a little less, never longer
    D.body.insertAdjacentHTML('afterbegin', '<div id="felt"></div><div id="tb"></div>');
    tb = D.getElementById('tb');
    tb.innerHTML = '<button class="ib" id="b-menu" aria-label="Menu" data-help>' + svg('<path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.2"/>') + '</button>' +
      '<button class="ib" id="b-rules" aria-label="Rules" data-help>' + svg('<path d="M3 3h6a2 2 0 0 1 1 1v13a2 2 0 0 0-1-1H3zM17 3h-6a2 2 0 0 0-1 1v13a2 2 0 0 1 1-1h6z"/>') + '</button>' +
      '<button class="ib" id="b-bulb" aria-label="Hint">' + BULB + '</button><div id="bd"></div>';
    bd = D.getElementById('bd'); var app = D.getElementById('app'); if (app) app.remove();
    U.auto = lsGet('ed2-auto') === '1'; U.sound = lsGet('ed2-snd') !== '0'; U.players = +lsGet('ed2-np') || 2; U.level = lsGet('ed2-level') || 'beginner'; U.gentle = lsGet('ed2-gentle') === '1'; U.stageId = lsGet('ed2-stage') || 'A'; U.plus = lsGet('ed2-plus') === '1'; U.mode = lsGet('ed2-mode') || ''; U.dkdeck = lsGet('ed2-dkdeck') === '1'; U.bright = lsGet('ed2-bright') ? +lsGet('ed2-bright') : 2;
    fit();
    var old = null; try { old = JSON.parse(lsGet('ed2-game')); } catch (e) { }
    if (old && old.v === 2 && !old.over && old.seats) U.G = old; else U.G = ED.newGame(U.opts());
    tb.addEventListener('click', onTap); D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeWin(); });
    var relay = function () { fit(); var a = U.anim; U.anim = false; render(); U.anim = a; };
    if (window.GXV) GXV.watch(relay); else addEventListener('resize', relay);
    longPress(); render(); if (U.G.cur !== 0 && !U.G.over) runAI();
    window.EDREADY = 1;
  }
  U.h = { trio: trio, endPic: endPic, svg: svg, svgPrism: PRISM, emblem: emblem, cardHTML: cardHTML, eternalHTML: eternalHTML, starIcon: starIcon, rulePic: rulePic, ruleName: ruleName, curseText: curseText, cname: cname, win: win, closeWin: closeWin, shows: shows, hcard: hcard, moves: moves, sameSet: sameSet, NAMES: NAMES, REC_LABEL: REC_LABEL, REC_HELP: REC_HELP, REC_NEED: REC_NEED, sfx: sfx, frames: frames, curseShort: curseShort, endWin: endWin, myTurn: myTurn, FILL: FILL, COL: COL, SUIT: SUIT, EMB: EMB, SKULL: SKULL, ruleKey: ruleKey, GNAME: GNAME, pos: function (a, b, c, d) { return pos(a, b, c, d); } };
  U.saveGame = save; U.render = function () { render(); }; U.fit = fit; U.newGame = newGame; U.runAI = runAI; U.act = act; U.targets = targets;
  U.closeWin = closeWin; U.set = function (G) { stopTell(); closeWin(); U.why = null; clearTimeout(U.whyT); U.G = G; U.sel = []; U.pend = null; U.flip = {}; render(); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
