/* Basileia: Phone Edition table (TABLETOP-SPEC.md). The table is the interface: board with the relic road and the Corruption track on its
   edges, the Court's seat (its dice + the Watch mat) at the far edge, your seat (3 card slots, 3 ivory dice, the gold hourglass) at the
   near edge. Two icons (Menu, Rules). No overlays: everything that happens is a die rolling, a piece moving, a ring on a changed place.
   Rules live in pe-rules.js (PE); this file only draws and animates. Classic Edition = the old full game, Menu > Classic Edition. */
(function () {
  'use strict';
  if (typeof PE === 'undefined') return;
  var Q = new URLSearchParams(location.search), SCN = Q.get('scn');
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var scnPE = SCN && /^pe-/.test(SCN);
  if (SCN && !scnPE) return;   // the classic scenarios test the classic game
  if (window.CAMPAIGN && CAMPAIGN.chapters) PE.STORY = CAMPAIGN.chapters.map(function (c) { return { title: c.title, opponent: c.opponent && c.opponent.name, intro: c.intro || [], outro: c.outro || [] }; });
  var CAST = (window.NAMES && NAMES.cast) || {};
  var SAVE = 'gwpe1';
  var save = (function () { try { return JSON.parse(LS.get(SAVE) || '{}'); } catch (e) { return {}; } })();
  save.top = save.top || 1; save.won = save.won || {}; save.level = save.level || 'normal'; save.speed = save.speed || 'normal'; save.snd = save.snd !== false; save.tut = save.tut || {};
  function store() { try { var o = JSON.parse(JSON.stringify(save)); o.cur = S && !S.win ? S : null; LS.set(SAVE, JSON.stringify(o)); } catch (e) { } }
  var FX = Q.get('fx') === '1' || (!SCN && Q.get('fx') !== '0');   // animations: on for players, off in scenario tests unless ?fx=1
  var ms = function (n) { return FX ? (save.speed === 'fast' ? n * 0.55 : n) : 0; };
  var wait = function (n) { return new Promise(function (r) { var t = ms(n); if (!t) r(); else setTimeout(r, t); }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var NS = 'http://www.w3.org/2000/svg';
  var S = null, U = { lift: null, busy: false, hand: false, rings: {}, drag: null };
  window.PEUI = U;

  // ---------- sound: synthesized tabletop sounds ----------
  var AC = null;
  function snd(kind) {
    if (!save.snd || !FX) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime;
      var burst = function (at, dur, f, g) { var n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); n.buffer = b; var bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; var gn = AC.createGain(); gn.gain.value = g; n.connect(bp); bp.connect(gn); gn.connect(AC.destination); n.start(t + at); };
      if (kind === 'roll') for (var k = 0; k < 7; k++) burst(k * 0.09 + Math.random() * 0.04, 0.05, 1800 + Math.random() * 1500, 0.5);
      else if (kind === 'knock') burst(0, 0.09, 260, 1.2);
      else if (kind === 'clack') burst(0, 0.04, 2600, 0.7);
      else if (kind === 'clash') { burst(0, 0.12, 3200, 0.6); burst(0.08, 0.1, 1400, 0.6); }
      else if (kind === 'horn') { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(196, t); o.frequency.linearRampToValueAtTime(220, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + 0.1); g.gain.linearRampToValueAtTime(0.0001, t + 0.9); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 1); }
    } catch (e) { }
  }

  // ---------- pictures: die faces, figures, card art (inline SVG) ----------
  var FACE = {
    B: '<path d="M30 14v74" stroke="#3b2414" stroke-width="6" stroke-linecap="round"/><path d="M33 16h40l-9 14 9 14H33z" fill="#8a2433" stroke="#3b2414" stroke-width="3.5" stroke-linejoin="round"/><circle cx="50" cy="30" r="5" fill="#e8c35a"/>',
    S: '<path d="M50 12l32 10v24c0 22-14 34-32 42-18-8-32-20-32-42V22z" fill="#2f5d8a" stroke="#1d2a3a" stroke-width="4" stroke-linejoin="round"/><path d="M50 24v56M28 44h44" stroke="#e8c35a" stroke-width="6" stroke-linecap="round"/>',
    L: '<path d="M18 62c0-8 14-10 32-10s32 2 32 10-14 16-32 16-32-8-32-16z" fill="#c48a2c" stroke="#5a3a12" stroke-width="4"/><path d="M82 60c8-2 10 6 4 10" fill="none" stroke="#5a3a12" stroke-width="4"/><path d="M38 52c-6-12 6-22 4-34 10 8 16 18 8 34z" fill="#f29a2e" stroke="#9a4a10" stroke-width="3"/><path d="M42 50c-2-6 2-10 2-16 4 6 6 10 2 16z" fill="#ffe08a"/>',
    E: '<path d="M10 50c14-20 26-28 40-28s26 8 40 28c-14 20-26 28-40 28S24 70 10 50z" fill="#d9e4d0" stroke="#1a2420" stroke-width="4"/><circle cx="50" cy="50" r="15" fill="#5f8f6f" stroke="#1a2420" stroke-width="3"/><circle cx="50" cy="50" r="7" fill="#101614"/>'
  };
  var SKULL = '<path d="M50 16c-20 0-32 14-32 30 0 10 6 16 10 18v12h44V64c4-2 10-8 10-18 0-16-12-30-32-30z" fill="#efe6d2" stroke="#2a1c12" stroke-width="4"/><circle cx="38" cy="46" r="7" fill="#2a1c12"/><circle cx="62" cy="46" r="7" fill="#2a1c12"/><path d="M44 66h12M50 60v16" stroke="#2a1c12" stroke-width="3"/>';
  function pips(v) { var P = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]], 7: [[28, 24], [72, 24], [28, 50], [50, 50], [72, 50], [28, 76], [72, 76]] }; return (P[v] || P[6]).map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8.5"/>'; }).join(''); }
  var dieSvg = function (inner, cls) { return '<svg viewBox="0 0 100 100" class="' + (cls || '') + '" aria-hidden="true">' + inner + '</svg>'; };
  var COL = { E: '#7b3f8c', Eh: '#e0b848', N: '#2c3634', Nh: '#86b79c', X: '#8f877a', Xh: '#d8cdb6' };
  function figSvg(kind, side, x, y, sc) {   // a painted miniature on a round base
    var c = COL[side] || COL.X, h = COL[side + 'h'] || COL.Xh, s = sc || 1, g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    g += '<ellipse cx="0" cy="0.6" rx="3.3" ry="1.3" fill="#1d1510" opacity=".55"/><ellipse cx="0" cy="0" rx="3" ry="1.1" fill="#3d2d20" stroke="#120c08" stroke-width=".3"/>';
    if (kind === 'h') g += '<path d="M-3.6-.6c.2-2.2 1.4-3.2 3.4-3.2h2.4l1.6-2.2.9.5-.5 2.6c.6.8.6 2 .2 2.3H2.6v-.4h-.5v.4H-1.6v-.4h-.6v.4z" fill="' + c + '" stroke="#100a06" stroke-width=".35"/><path d="M-.6-3.8l.2-3.1c0-.9.6-1.4 1.3-1.4s1.2.6 1.1 1.4l-.3 3.1z" fill="' + c + '" stroke="#100a06" stroke-width=".35"/><circle cx=".9" cy="-8.9" r="1" fill="' + h + '" stroke="#100a06" stroke-width=".3"/><path d="M3.4-9.6L-1.4-1.6" stroke="#2a1c10" stroke-width=".45"/>';
    else if (kind === 'boss') g += '<path d="M-2.4 0l.6-6.4c.1-1.2.9-1.8 1.8-1.8s1.7.6 1.8 1.8L2.4 0z" fill="' + c + '" stroke="#100a06" stroke-width=".4"/><circle cx="0" cy="-9.4" r="1.6" fill="#d8d0c0" stroke="#100a06" stroke-width=".35"/><path d="M-1.6-10.6l.5-1.6.6 1 .5-1.4.5 1.4.6-1 .5 1.6z" fill="#c9a23a" stroke="#100a06" stroke-width=".25"/><path d="M-3.4-4.6h6.8" stroke="' + h + '" stroke-width=".8"/>';
    else g += '<path d="M-1.6 0l.4-4.6c.1-.9.6-1.3 1.2-1.3s1.1.4 1.2 1.3L1.6 0z" fill="' + c + '" stroke="#100a06" stroke-width=".35"/><circle cx="0" cy="-6.9" r="1.2" fill="' + h + '" stroke="#100a06" stroke-width=".3"/><path d="M2.4-9.6V-.4" stroke="#2a1c10" stroke-width=".4"/><path d="M-2.6-4.2a1.5 1.8 0 1 0 0 .1z" fill="' + h + '" stroke="#100a06" stroke-width=".3"/>';
    return g + '</g>';
  }
  var CARDART = {
    fire: '<rect width="100" height="70" fill="#20304a"/><path d="M0 52c14-4 22 2 34-2s18-8 30-4 22 6 36 2v22H0z" fill="#1a2436"/><path d="M30 50c-2-14 14-18 10-34 14 10 22 22 14 36z" fill="#f08a24"/><path d="M38 50c0-8 6-10 6-18 6 8 8 12 4 18z" fill="#ffe08a"/><path d="M60 46l26-14" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/>',
    varan: '<rect width="100" height="70" fill="#5a2c1c"/><path d="M0 56h100v14H0z" fill="#3a1c12"/>' + '<g transform="scale(1.4) translate(14 4)">' + '</g>',
    bless: '<rect width="100" height="70" fill="#e9d9a8"/><circle cx="50" cy="30" r="20" fill="#f6e7a6" stroke="#c49a2c" stroke-width="3"/><path d="M50 16v30M40 26h20" stroke="#8a5a14" stroke-width="5" stroke-linecap="round"/>'
  };
  CARDART.varan = '<rect width="100" height="70" fill="#5a2c1c"/><path d="M0 56h100v14H0z" fill="#3a1c12"/><g transform="translate(0 6) scale(4.6)">' + figSvg('h', 'E', 7, 11, 1) + figSvg('h', 'E', 14, 11, 1) + '</g>';

  // ---------- the DOM ----------
  var root = el('div', 'pe'); root.id = 'pe';
  root.innerHTML =
    '<div id="pe-top"><button class="pe-ic" id="pe-menu" type="button" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
    '<span class="pe-chap" id="pe-chap"></span>' +
    '<button class="pe-ic" id="pe-rules" type="button" aria-label="Rulebook"><svg viewBox="0 0 24 24"><path d="M5 4h6c1 0 1 1 1 1v15s0-1-1-1H5zM19 4h-6c-1 0-1 1-1 1v15s0-1 1-1h6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button></div>' +
    '<div id="pe-far"><div id="pe-watch" class="pe-mat" aria-label="The Watch mat"><b class="pe-matt">Watch<small>skull = +1 Corruption</small></b><div id="pe-wdice"></div></div><div id="pe-ctray" class="pe-mat" aria-label="Night Court dice"><b class="pe-matt">Night Court</b><div id="pe-cdice"></div></div></div>' +
    '<div id="pe-wrap" data-board>' +
      '<div id="pe-rounds" aria-label="Rounds: night falls after the last"></div><div id="pe-mid"><div id="pe-road" class="pe-track" aria-label="The relic road" data-tgt="road"></div><div id="pe-bwrap"><svg id="pe-board" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet"></svg></div><div id="pe-corr" class="pe-track" aria-label="Corruption" data-tgt="corr"></div></div>' +
      '<div id="pe-near"><div id="pe-say" aria-live="polite"></div></div>' +
    '</div>' +
    '<div id="pe-seat"><div id="pe-cards" aria-label="Your cards"></div><div id="pe-tray" aria-label="Your dice"></div><button type="button" id="pe-done" aria-label="Done"><svg viewBox="0 0 60 80"><path d="M10 6h40M10 74h40" stroke="#6a4312" stroke-width="6" stroke-linecap="round"/><path d="M14 8c0 20 14 22 14 32S14 52 14 72h32c0-20-14-22-14-32S46 28 46 8z" fill="#f3e3b0" stroke="#8a5a14" stroke-width="3"/><path class="pe-sand1" d="M20 14h20c-2 10-10 14-10 20-0-6-8-10-10-20z" fill="#d9a43a"/><path class="pe-sand2" d="M18 70c2-10 12-12 12-18 0 6 10 8 12 18z" fill="#d9a43a"/></svg></button></div>' +
    '<div id="pe-hand" aria-hidden="true"><svg viewBox="0 0 40 48"><path d="M14 4c2-2 5-1 5 2v14l2-1c2-1 4 0 4 2l2-1c2-1 4 0 4 2l2-1c2 0 3 1 3 3v10c0 7-5 12-12 12h-2c-5 0-8-2-11-6L4 30c-1-2 0-4 2-4 2-1 3 0 5 2l3 3V6z" fill="#fff8ec" stroke="#3a2a1a" stroke-width="2"/></svg></div>' +
    '<div id="pe-win" class="pe-scrim" hidden><div class="pe-window" role="dialog" aria-modal="true"><button class="pe-x" type="button" aria-label="Close">×</button><div class="pe-wbody"></div></div></div>';
  document.body.appendChild(root);
  document.body.classList.add('pe-on');
  var B = $('#pe-board'), defs = '<defs><filter id="pe-paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .22  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>' +
    '<filter id="pe-ink"><feTurbulence type="turbulence" baseFrequency=".25" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="1.4"/></filter>' +
    '<pattern id="pe-fog" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="4" height="4" fill="#3b332b"/><path d="M0 0v4" stroke="#2c261f" stroke-width="1.6"/></pattern></defs>';

  // ---------- drawing the board ----------
  var BD = PE.BOARD, SY = 1.18, CELLS = BD.cells.map(function (c) { return c.map(function (q) { return [q[0], q[1] * SY]; }); }), poly = function (pts) { return pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' '); };
  function centroid(i) { var c = CELLS[i], x = 0, y = 0; c.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / c.length * 0.4 + BD.seeds[i][0] * 0.6, y / c.length * 0.4 + BD.seeds[i][1] * SY * 0.6]; }
  var CEN = BD.seeds.map(function (_, i) { return centroid(i); });
  U.cen = CEN;
  function fillOf(i) { if (!PE.lit(S, i)) return 'url(#pe-fog)'; var o = S.p[i].o; return o === 'E' ? '#d9bfe0' : o === 'N' ? '#98a59e' : '#eadcbc'; }
  function drawBoard() {
    var c = PE.ch(S), h = defs + '<rect width="100" height="' + 140 * SY + '" fill="#e2d2ad"/><g id="pe-land" filter="url(#pe-paper)">';
    for (var i = 0; i < 14; i++) h += '<polygon class="pe-prov' + (PE.lit(S, i) ? '' : ' dark') + '" data-p="' + i + '" points="' + poly(CELLS[i]) + '" fill="' + fillOf(i) + '"/>';
    h += '</g><g id="pe-edges" filter="url(#pe-ink)" pointer-events="none">';
    for (i = 0; i < 14; i++) h += '<polygon points="' + poly(CELLS[i]) + '" fill="none" stroke="#4a3622" stroke-width=".55" stroke-linejoin="round"/>';
    h += '</g><g id="pe-tg" pointer-events="none"></g><g id="pe-deco" pointer-events="none">';
    // the road drawn across the map (the stations are on the road track beside the board)
    var path = PE.ROAD.filter(function (p, k, a) { return a.indexOf(p) === k; }).map(function (p) { return CEN[p]; });
    h += '<path d="M' + path.map(function (p) { return p[0].toFixed(1) + ' ' + (p[1] + 6).toFixed(1); }).join(' L') + '" fill="none" stroke="#a07a3a" stroke-width="1.3" stroke-dasharray="2.2 1.6" opacity=".7"/>';
    // the capital dome and the Furnace
    var cp = CEN[0], fu = CEN[12];
    h += '<g transform="translate(' + (cp[0] + 9) + ' ' + (cp[1] + 2) + ')"><path d="M-4 0v-3a4 4 0 0 1 8 0V0z" fill="#e3b13e" stroke="#5a3a10" stroke-width=".4"/><path d="M0-7v-2" stroke="#5a3a10" stroke-width=".5"/><rect x="-5" y="0" width="10" height="2" fill="#c4932c" stroke="#5a3a10" stroke-width=".4"/></g>';
    h += '<g transform="translate(' + (fu[0] + 9) + ' ' + (fu[1] + 2) + ')"><path d="M-4 2l1-7h6l1 7z" fill="#4a2a1a" stroke="#1a0c06" stroke-width=".4"/><path d="M-1.6-1c-.6-2 1-3 .6-5 2 1.4 2.4 3 1.6 5z" fill="#f08a24"/></g>';
    // nation banners
    c.allies.concat(c.foes).forEach(function (k) { var nat = PE.NATIONS[k], p = CEN[nat.p], col = nat.side === 'E' ? '#b8862c' : '#4f7a64'; h += '<g class="pe-nat" transform="translate(' + (p[0] - 9.5) + ' ' + (p[1] - 1) + ')"><path d="M0 4V-7" stroke="#2a1c10" stroke-width=".6"/><path d="M0-7h5l-1.5 2 1.5 2H0z" fill="' + col + '" stroke="#2a1c10" stroke-width=".3"/></g>'; });
    h += '</g><g id="pe-figs" pointer-events="none"></g><g id="pe-pd"></g><g id="pe-fx" pointer-events="none"></g><g id="pe-rings" pointer-events="none"></g>';
    B.innerHTML = defs + '<g id="pe-world">' + h.slice(defs.length) + '</g><g id="pe-names" pointer-events="none"></g>';
    fit();
  }
  function fit() {   // the SVG works in screen pixels (so printed names are real 13-15 px text); the map sits in a scaled group. Small chapters frame only the provinces in play.
    var box = $('#pe-bwrap').getBoundingClientRect(), W = Math.max(50, box.width), H = Math.max(50, box.height), c = PE.ch(S);
    var xs = [], ys = []; c.lit.forEach(function (i) { CELLS[i].forEach(function (q) { xs.push(q[0]); ys.push(q[1]); }); });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.max(0, Math.min.apply(0, ys) - 4), y1 = Math.max.apply(0, ys);
    var k = Math.min(W / (x1 - x0), H / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2 - x0 * k, oy = (H - (y1 - y0) * k) / 2 - y0 * k;
    B.setAttribute('viewBox', '0 0 ' + W + ' ' + H); $('#pe-world').setAttribute('transform', 'matrix(' + k + ' 0 0 ' + k + ' ' + ox + ' ' + oy + ')');
    U.k = k; var fs = innerWidth >= 820 ? 16 : 13, nh = '';
    for (var i = 0; i < 14; i++) { if (!PE.lit(S, i)) continue; nh += '<text class="pe-name" x="' + (CEN[i][0] * k + ox).toFixed(1) + '" y="' + ((CEN[i][1] + 9.3) * k + oy).toFixed(1) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + BD.names[i] + '</text>'; }
    $('#pe-names').innerHTML = nh;
  }
  function drawFigs() {
    var h = '';
    for (var i = 0; i < 14; i++) {
      var p = S.p[i], poly2 = B.querySelector('polygon[data-p="' + i + '"]'); if (poly2) poly2.setAttribute('fill', fillOf(i));
      if (!PE.lit(S, i)) continue;
      var list = []; if (p.boss) list.push('boss'); for (var k = 0; k < p.h; k++) list.push('h'); for (k = 0; k < p.f; k++) list.push('f');
      var side = p.o || 'X', c = CEN[i], off = [[0, 0], [-6, 1.5], [6, 1.5]];
      list.slice(0, 3).forEach(function (kind, j) { h += figSvg(kind, side, c[0] + off[j][0], c[1] + 3 + off[j][1], kind === 'boss' ? 1.25 : 1); });
      for (k = 0; k < p.sh; k++) h += '<g transform="translate(' + (c[0] + 9 + k * 0) + ' ' + (c[1] - 3 + k * 5) + ')"><path d="M0-2.6l2.4.8v1.6c0 1.8-1 2.8-2.4 3.4-1.4-.6-2.4-1.6-2.4-3.4v-1.6z" fill="#2f5d8a" stroke="#101820" stroke-width=".35"/><path d="M0-1.8v4M-1.6 0h3.2" stroke="#e8c35a" stroke-width=".55"/></g>';
    }
    $('#pe-figs').innerHTML = h;
    var tg = '';
    Object.keys(U.rings).forEach(function (k) { var c = CEN[k]; tg += '<polygon class="pe-ring" points="' + poly(CELLS[k]) + '"/>'; });
    $('#pe-rings').innerHTML = tg;
  }
  function ring(i) { U.rings[i] = 1; setTimeout(function () { delete U.rings[i]; var r = B.querySelectorAll('.pe-ring'); if (r.length) drawFigs(); }, FX ? 2000 : 0); }

  // ---------- tracks: the relic road, Corruption, rounds, Watch mat ----------
  function drawTracks() {
    var c = PE.ch(S), r = '', k;
    for (k = PE.ROAD_END; k >= 0; k--) {
      var o = S.p[PE.ROAD[k]].o, cls = 'pe-st' + (k === PE.ROAD_END ? ' end' : '') + (k === 0 ? ' start' : '') + (o === 'N' ? ' n' : o === 'E' ? ' e' : '');
      r += '<div class="' + cls + '" data-k="' + k + '">' + (k === PE.ROAD_END ? '<svg viewBox="0 0 20 20"><path d="M4 18l2-12h8l2 12z" fill="#4a2a1a"/><path d="M8 12c-1-3 2-4 1-8 3 2 4 5 2 8z" fill="#f08a24"/></svg>' : '<i>' + k + '</i>') + '</div>';
    }
    r += '<div class="pe-relic" id="pe-relic" style="--k:' + S.relic + '"><svg viewBox="0 0 30 40"><circle cx="15" cy="8" r="5" fill="#f2d9b0" stroke="#3a2412" stroke-width="1.6"/><path d="M7 36l3-20h10l3 20z" fill="#7b3f8c" stroke="#3a2412" stroke-width="1.6"/><rect x="9" y="20" width="12" height="9" rx="2" fill="#e3b13e" stroke="#5a3a10" stroke-width="1.4"/></svg></div>';
    $('#pe-road').innerHTML = r;
    var cr = '<b class="pe-big" id="pe-cn">' + S.corr + '</b>';
    for (k = 8; k >= 1; k--) cr += '<div class="pe-cs' + (k <= S.corr ? ' on' : '') + (k >= 6 ? ' hot' : '') + (k === 8 ? ' end' : '') + '">' + (k === 8 ? dieSvg(SKULL) : '') + '</div>';
    cr += '<div id="pe-held" aria-label="Provinces held, rounds held"></div>';
    $('#pe-corr').innerHTML = cr;
    var own = PE.owned(S, 'E'); $('#pe-held').innerHTML = '<i class="pe-hf"></i><b>' + own + '/' + c.hold + '</b>' + [0, 1, 2].map(function (j) { return '<u class="' + (j < S.hold ? 'on' : '') + '"></u>'; }).join(''); $('#pe-held').classList.toggle('ok', own >= c.hold);
    var rd = ''; for (k = 1; k <= S.rounds; k++) rd += '<i class="' + (k < S.round ? 'past' : k === S.round ? 'now' : '') + '"></i>';
    $('#pe-rounds').innerHTML = rd;
    var wn = PE.watchDice(S, Math.min(S.relic + 1, PE.ROAD_END)), wd = '';
    for (k = 0; k < wn; k++) wd += '<span class="pe-wd' + (k >= c.watch ? ' x' : '') + '">' + dieSvg(SKULL) + '</span>';
    for (k = 0; k < S.eyes; k++) wd += '<span class="pe-wd eye" aria-label="Court eye: +1 Watch die">' + dieSvg(FACE.E) + '</span>';
    $('#pe-wdice').innerHTML = wd;
  }
  // ---------- seats: your tray, card slots, the Court's tray ----------
  function dieHtml(f, i, side) { return '<button type="button" class="pe-die ' + side + '" data-i="' + i + '" aria-label="' + (f ? PE.FACES[f] + ' die' : 'Die') + '">' + (f ? dieSvg(FACE[f]) : dieSvg('<circle cx="50" cy="50" r="9" fill="#5a4630"/>')) + '</button>'; }
  function drawSeat() {
    var me = S.turn === 'E' && !S.win, dice = S.dice.E, t = '';
    root.classList.toggle('turnE', me); root.classList.toggle('turnN', S.turn === 'N' && !S.win);
    if (me && S.phase === 'roll') { for (var i = 0; i < 3; i++) t += dieHtml(null, i, 'E idle'); }
    else if (me) dice.forEach(function (f, i) { var placed = U.busy || S.plan.some(function (m) { return m.i === i; }); t += placed ? '<span class="pe-slot"></span>' : dieHtml(f, i, 'E' + (U.lift === i ? ' up' : '') + (PE.targets(S, f).length ? ' live' : ' dead')); });
    $('#pe-tray').innerHTML = t;
    $('#pe-tray').classList.toggle('pulse', me && S.phase === 'roll' && !U.busy);
    var allPlaced = me && S.phase === 'place' && !PE.unplaced(S).some(function (i) { return PE.targets(S, dice[i]).length; });
    $('#pe-done').classList.toggle('pulse', allPlaced && !U.busy);
    $('#pe-done').disabled = !(me && S.phase === 'place');
    var c = PE.ch(S), cd = '';
    ['fire', 'varan', 'bless'].forEach(function (k) {
      var have = c.cards.indexOf(k) >= 0, used = S.cardsUsed.indexOf(k) >= 0 || S.plan.some(function (m) { return m.k === k; });
      if (!c.cards.length) return;
      cd += have ? '<button type="button" class="pe-card' + (used ? ' used' : '') + (U.lift === k ? ' up' : '') + '" data-card="' + k + '" aria-label="' + PE.CARDS[k].n + '"><svg viewBox="0 0 100 70">' + CARDART[k] + '</svg><b>' + PE.CARDS[k].n.replace('Call the ', '').replace('Patriarch\'s ', '') + '</b></button>' : '<span class="pe-cslot" aria-hidden="true"></span>';
    });
    $('#pe-cards').innerHTML = cd;
    // placed dice and cards sit on their targets
    var pd = '';
    S.plan.forEach(function (m, j) {
      var face = FACE[m.k] ? dieSvg(FACE[m.k]) : null;
      if (typeof m.t === 'number') { var cc = CEN[m.t]; var dk = S.turn === 'N'; var same = S.plan.slice(0, j).filter(function (x) { return x.t === m.t; }).length; pd += '<g class="pe-pdie' + (dk ? ' n' : '') + '" data-t="' + m.t + '" data-pi="' + (m.i >= 0 ? m.i : m.k) + '" transform="translate(' + (cc[0] - 12 + same * 8) + ' ' + (cc[1] - 17) + ') scale(.8)"><rect width="9" height="9" rx="1.6" fill="' + (dk ? '#2c3634' : m.i >= 0 ? '#f6efdf' : '#e9d29a') + '" stroke="' + (dk ? '#86b79c' : '#3a2a1a') + '" stroke-width=".5"/>' + (face ? '<svg x=".7" y=".7" width="7.6" height="7.6" viewBox="0 0 100 100">' + FACE[m.k] + '</svg>' : '<path d="M4.5 1.6l.9 2 2.1.2-1.6 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.6-1.4 2.1-.2z" fill="#8a5a14"/>') + '</g>'; if (m.from >= 0) { var a = CEN[m.from], b = CEN[m.t]; pd += '<path class="pe-arrow" d="M' + a[0] + ' ' + a[1] + ' Q' + ((a[0] + b[0]) / 2 + 4) + ' ' + ((a[1] + b[1]) / 2) + ' ' + (b[0] + (a[0] - b[0]) * 0.25) + ' ' + (b[1] + (a[1] - b[1]) * 0.25) + '"/>'; } }
    });
    $('#pe-pd').innerHTML = pd;
    var offB = S.plan.filter(function (m) { return typeof m.t !== 'number'; }), ro = '';
    $('#pe-road').querySelectorAll('.pe-pd').forEach(function (e) { e.remove(); }); $('#pe-corr').querySelectorAll('.pe-pd').forEach(function (e) { e.remove(); }); $('#pe-watch').querySelectorAll('.pe-pd').forEach(function (e) { e.remove(); });
    offB.forEach(function (m) { var box = m.t === 'road' ? $('#pe-road') : m.t === 'corr' ? $('#pe-corr') : $('#pe-watch'); var d = el('button', 'pe-pd', FACE[m.k] ? dieSvg(FACE[m.k]) : '<svg viewBox="0 0 100 70">' + CARDART[m.k] + '</svg>'); d.type = 'button'; d.dataset.pi = m.i >= 0 ? m.i : m.k; d.dataset.t = m.t; d.setAttribute('aria-label', 'Take the die back'); box.appendChild(d); });
  }
  function drawCourt(dice, placedN) {
    var h = ''; (dice || []).forEach(function (f, i) { h += i < (placedN || 0) ? '<span class="pe-slot n"></span>' : dieHtml(f, i, 'N'); }); $('#pe-cdice').innerHTML = h;
  }
  function drawTargets() {
    var g = $('#pe-tg'), h = '', k = U.lift; root.querySelectorAll('.pe-tgt').forEach(function (e) { e.classList.remove('pe-tgt'); });
    if (k == null || S.turn !== 'E') { g.innerHTML = ''; return; }
    var f = typeof k === 'string' ? k : S.dice.E[k], tg = PE.targets(S, f);
    tg.forEach(function (t) {
      if (typeof t === 'number') { h += '<polygon class="pe-glow" points="' + poly(CELLS[t]) + '"/>'; var pg = B.querySelector('polygon.pe-prov[data-p="' + t + '"]'); if (pg) pg.classList.add('pe-tgt'); }
      else { var box = t === 'road' ? $('#pe-road') : t === 'corr' ? $('#pe-corr') : null; if (box) box.classList.add('pe-tgt'); }
    });
    g.innerHTML = h;
  }
  function say(t) { var s = $('#pe-say'); s.textContent = t || ''; s.classList.toggle('on', !!t); }
  function render() {
    if (!S) return;
    $('#pe-chap').textContent = S.ch + ' · ' + (PE.ch(S).title || '');
    if (!U.busy) { document.querySelectorAll('.pe-walk,.pe-fly').forEach(function (x) { x.remove(); }); var fxl = $('#pe-fx'); if (fxl) fxl.querySelectorAll('g').forEach(function (x) { x.remove(); }); }
    drawFigs(); drawTracks(); drawSeat(); drawTargets();
    if (!(S.turn === 'N' && U.busy)) drawCourt(S.turn === 'N' ? S.dice.N : [], 0);
    root.dataset.phase = S.win ? 'over' : S.turn === 'E' ? S.phase : 'rival';
    if (!U.drag) say(hint());
  }
  var LIFT = { B: 'March: +1 figure, or attack next door', S: 'Fortify: +1 shield, or Corruption -1', L: 'Relic: one step up the road', fire: 'Greek Fire: burn 2 enemy figures', varan: 'Varangians: +2 Cataphracts', bless: 'Blessing: Corruption -2' };
  function hint() {   // the one quiet line: only when you have a choice to make (max 8 words)
    if (S && S.win && !U.busy) return $('#pe-win').hidden ? 'Tap your seat to see the result' : '';
    if (!S || S.win || S.turn !== 'E' || U.busy) return '';
    if (S.phase === 'roll') return 'Your turn: tap your dice to roll';
    if (U.note) return U.note;
    if (U.lift != null) return LIFT[typeof U.lift === 'string' ? U.lift : S.dice.E[U.lift]] || '';
    if (S.phase === 'place') return 'Tap the hourglass to end your turn';
    return '';
  }
  U.render = render;

  // ---------- input: tap or drag a die; tap a glowing target ----------
  function shake(e) { if (!e) return; e.classList.remove('pe-shake'); void e.offsetWidth; e.classList.add('pe-shake'); }
  function lift(k) { U.lift = U.lift === k ? null : k; if (U.lift != null) snd('clack'); render(); }
  function tgtAt(x, y) {
    var e = document.elementFromPoint(x, y); if (!e) return null;
    var pd = e.closest && e.closest('.pe-pdie,.pe-pd'); if (pd) { var tt = pd.getAttribute('data-t'); return tt == null ? null : /^\d+$/.test(tt) ? +tt : tt; }
    var p = e.closest && e.closest('[data-p]'); if (p && B.contains(p)) return +p.dataset.p;
    var t = e.closest && e.closest('[data-tgt]'); if (t) return t.dataset.tgt;
    var w = e.closest && e.closest('#pe-watch'); if (w) return 'watch';
    return null;
  }
  function tryPlace(t) {
    var k = U.lift; if (k == null || t == null) return false;
    var f0 = typeof k === 'string' ? k : S.dice.E[k], pv0 = PE.targets(S, f0).indexOf(t) >= 0 ? PE.preview(S, f0, t) : null;
    var ok = PE.place(S, k, t);
    if (ok && pv0) { U.note = pv0.line; clearTimeout(U.noteT); U.noteT = setTimeout(function () { U.note = ''; if (S && !U.drag) say(hint()); }, FX ? 1800 : 0); }
    if (ok) { U.lift = nextLive(f0); snd('knock'); say(''); render(); if (U.onPlace) U.onPlace(); return true; }
    return false;
  }
  function nextLive(face) { var live = PE.unplaced(S).filter(function (j) { return PE.targets(S, S.dice.E[j]).length; }), same = live.filter(function (j) { return S.dice.E[j] === face; }); var i = same.length ? same[0] : live[0]; return i == null ? null : i; }   // the next die comes to your hand by itself
  U.nextLive = function () { return nextLive(); };
  function note(t, long) { U.note = t; clearTimeout(U.noteT); say(t); U.noteT = setTimeout(function () { U.note = ''; if (S && !U.drag) say(hint()); }, FX ? (long ? 7000 : 2600) : 0); }
  function whyNot(k, t) {   // one short reason when a tap cannot place the die there
    var f = typeof k === 'string' ? k : S.dice.E[k];
    if (t == null) return '';
    if (typeof t !== 'number') return f === 'L' ? '' : 'That die does not go there';
    var p = S.p[t]; if (!PE.lit(S, t)) return 'That land is not in play';
    if (f === 'B' && p.o === 'E') return 'That province is full (3 figures)';
    if (f === 'B') return PE.BOARD.adj[t].some(function (j) { return S.p[j].o === 'E'; }) ? 'Attack needs 2+ figures next door' : 'Too far: attack only next door';
    if (f === 'S') return p.o === 'E' ? 'Already 2 shields there' : 'Shields go on your own land';
    if (f === 'L') return 'The relic die goes on the road';
    return 'Not there';
  }
  function myTurn() { return S && !S.win && S.turn === 'E' && !U.busy; }
  root.addEventListener('click', function (ev) {
    var e = ev.target;
    if (e.closest('#pe-menu')) return openMenu();
    if (e.closest('#pe-rules')) return openRules();
    if (e.closest('#pe-chap')) return openCard(false);
    if (e.closest('#pe-win')) { if (e.closest('.pe-x') || e === $('#pe-win')) closeWin(); return; }
    if (U.dragged) { U.dragged = false; return; }
    if (S && S.win && (e.closest('#pe-seat') || e.closest('#pe-board'))) return result();
    if (!myTurn()) { if (S && !S.win && (e.closest('#pe-tray') || e.closest('#pe-board'))) shake(e.closest('.pe-die') || $('#pe-tray')); return; }
    var pd = U.lift == null && e.closest('.pe-pdie,.pe-pd'); if (pd) { var pi = pd.dataset.pi; PE.unplace(S, /^\d+$/.test(pi) ? +pi : pi); U.lift = /^\d+$/.test(pi) ? +pi : nextLive(); snd('clack'); render(); return; }
    if (e.closest('#pe-done')) return done();
    if (S.phase === 'roll') { if (e.closest('#pe-tray') || e.closest('#pe-seat')) return roll(); return shake($('#pe-tray')); }
    var d = e.closest('.pe-die.E'); if (d) { var i = +d.dataset.i; if (!PE.targets(S, S.dice.E[i]).length) return shake(d); return lift(i); }
    var cd = e.closest('.pe-card'); if (cd) { if (cd.classList.contains('used') || !PE.targets(S, cd.dataset.card).length) return shake(cd); return lift(cd.dataset.card); }
    var t = tgtAt(ev.clientX, ev.clientY);
    if (U.lift == null && t != null && S.phase === 'place') { note(PE.unplaced(S).length ? 'Pick a die first' : 'Tap the hourglass to end your turn'); return; }
    if (U.lift != null) { if (!tryPlace(t)) { shake(e.closest('[data-p]') ? B : e); var wn = whyNot(U.lift, t); if (wn) note(wn); } return; }
  });
  // drag: press on a die, move, release over a target
  root.addEventListener('pointerdown', function (ev) {
    if (!myTurn() || S.phase !== 'place') return;
    var d = ev.target.closest('.pe-die.E,.pe-card'); if (!d || d.classList.contains('used')) return;
    var k = d.classList.contains('pe-card') ? d.dataset.card : +d.dataset.i, f = typeof k === 'string' ? k : S.dice.E[k];
    if (!PE.targets(S, f).length) return;
    U.drag = { k: k, x0: ev.clientX, y0: ev.clientY, el: d, ghost: null, on: false, id: ev.pointerId };
  });
  window.addEventListener('pointermove', function (ev) {
    var g = U.drag; if (!g) return;
    if (!g.on && Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) > 9) {
      g.on = true; U.lift = g.k; render(); g.ghost = g.el.cloneNode(true); g.ghost.className += ' pe-ghost'; document.body.appendChild(g.ghost);
    }
    if (!g.on) return;
    g.ghost.style.left = ev.clientX + 'px'; g.ghost.style.top = ev.clientY + 'px';
    g.ghost.style.display = 'none'; var t = tgtAt(ev.clientX, ev.clientY); g.ghost.style.display = '';
    var f = typeof g.k === 'string' ? g.k : S.dice.E[g.k];
    if (t != null && PE.targets(S, f).indexOf(t) >= 0) { var pv = PE.preview(S, f, t); say(pv.line); hover(t, pv); } else { say(LIFT[f] || ''); hover(null); }
  });
  window.addEventListener('pointerup', function (ev) {
    var g = U.drag; U.drag = null; if (!g || !g.on) return;
    U.dragged = true; setTimeout(function () { U.dragged = false; }, 50);
    if (g.ghost) g.ghost.remove(); hover(null);
    var t = tgtAt(ev.clientX, ev.clientY);
    if (!tryPlace(t)) { U.lift = null; say(''); render(); }
  });
  function hover(t, pv) {   // ghost preview: the source arrow and a ghost figure on the target
    var fx = $('#pe-fx'); fx.querySelectorAll('.pe-hov').forEach(function (e) { e.remove(); });
    if (t == null || typeof t !== 'number') return;
    var h = '<polygon class="pe-hov pe-hovp" points="' + poly(CELLS[t]) + '"/>', c = CEN[t];
    if (pv && pv.from >= 0) { var a = CEN[pv.from]; h += '<path class="pe-hov pe-arrow2" d="M' + a[0] + ' ' + a[1] + ' L' + (c[0] + (a[0] - c[0]) * 0.2) + ' ' + (c[1] + (a[1] - c[1]) * 0.2) + '"/>'; }
    else h += '<g class="pe-hov" opacity=".55">' + figSvg('f', 'E', c[0] + 9, c[1] + 6, 1) + '</g>';
    fx.insertAdjacentHTML('beforeend', h);
  }

  // ---------- the turn ----------
  function tumble(sel, faces, side) {   // dice tumble in their tray, then settle
    var box = $(sel); box.innerHTML = faces.map(function (f, i) { return dieHtml(f, i, side + ' roll'); }).join('');
    snd('roll');
    if (!FX) return Promise.resolve();
    var n = 0, keys = side === 'E' ? 'BSL' : 'BSE', iv = setInterval(function () { box.querySelectorAll('.pe-die').forEach(function (d) { d.innerHTML = dieSvg(FACE[keys[Math.floor(Math.random() * 3)]]); }); if (++n > 8) clearInterval(iv); }, 120);
    return wait(1250).then(function () { clearInterval(iv); });
  }
  function roll() {
    if (!myTurn() || S.phase !== 'roll') return;
    U.busy = true; $('#pe-tray').classList.remove('pulse');
    var force = teachRoll(); PE.roll(S, force);
    return tumble('#pe-tray', S.dice.E, 'E').then(function () { U.busy = false; U.lift = nextLive(); render(); if (U.onRoll) U.onRoll(); });
  }
  U.roll = roll;
  function done() {
    if (!myTurn() || S.phase !== 'place') return;
    var left = PE.unplaced(S).filter(function (i) { return PE.targets(S, S.dice.E[i]).length; }).length;
    if (left && !(U.skipAsk && Date.now() - U.skipAsk < 8000)) { U.skipAsk = Date.now(); note(left + (left > 1 ? ' dice' : ' die') + ' unused: tap again to skip', true); $('#pe-tray').querySelectorAll('.pe-die.live').forEach(shake); return; }
    U.skipAsk = 0;
    U.lift = null; U.busy = true; say(''); render(); snd('knock');
    return playPlan('E').then(function () { return endOf('E'); }).then(function () { if (!S.win) return rival(); }).then(function () { U.busy = false; store(); render(); if (S.win) return result(); if (U.onRound) U.onRound(); });
  }
  U.done = done;
  function playPlan(side) {   // resolve the placed dice one at a time
    function next() { if (!S.plan.length || S.win) return Promise.resolve(); var m = S.plan[0], ev = PE.resolveNext(S); return animate(ev, side, m).then(next); }
    return next();
  }
  function endOf(side) { var ev = PE.finish(S); return animate(ev, side); }
  function rival() {
    U.busy = true; render();
    PE.roll(S); var faces = S.dice.N.slice();
    return wait(500).then(function () { return tumble('#pe-cdice', faces, 'N'); }).then(function () {
      PE.autoPlan(S, S.ai, 'court'); var plan = S.plan.slice(), placed = 0, p = Promise.resolve(); S.plan = [];
      plan.forEach(function (m) {
        p = p.then(function () {
          if (S.win) return;
          return flyCourtDie(m, placed).then(function () { placed++; markUsed(m.i); S.plan = [m]; var ev = PE.resolveNext(S); ev.forEach(function (x) { if (x.t === 'battle' || x.t === 'walk') U.lastHit = x; }); return animate(ev, 'N', m).then(function () { return wait(900); }); });
        });
      });
      return p.then(function () { return endOf('N'); });
    });
  }
  function markUsed(i) { var d = $('#pe-cdice').querySelectorAll('.pe-die')[i]; if (d) d.classList.add('spent'); }
  function rectOf(t) {
    if (typeof t === 'number') { var m = $('#pe-world').getScreenCTM(); if (!m) return null; var c = CEN[t], pt = B.createSVGPoint(); pt.x = c[0]; pt.y = c[1]; var q = pt.matrixTransform(m); return { x: q.x, y: q.y }; }
    var e = t === 'road' ? $('#pe-relic') : t === 'corr' ? $('#pe-cn') : $('#pe-watch'); if (!e) return null; var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function flyCourtDie(m, k) {
    if (!FX) return Promise.resolve();
    var src = $('#pe-cdice').querySelectorAll('.pe-die')[m.i], to = rectOf(m.t); if (!src || !to) return wait(300);
    var r = src.getBoundingClientRect(), g = src.cloneNode(true); g.className = 'pe-die N pe-fly'; g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(g);
    src.classList.add('spent');
    return wait(120).then(function () { g.style.left = to.x + 'px'; g.style.top = to.y + 'px'; g.style.transform = 'translate(-50%,-50%) scale(.6)'; return wait(800); }).then(function () { snd('knock'); g.remove(); });
  }
  // ---------- animating events (physical feedback only) ----------
  function animate(evs, side) {
    var p = Promise.resolve();
    evs.forEach(function (e) { p = p.then(function () { return anim1(e, side); }); });
    return p.then(function () { render(); });
  }
  function glide(from, to, n, sd) {   // ghost figures walk from one province to another
    if (!FX) return Promise.resolve();
    var a = CEN[from], b = CEN[to], fx = $('#pe-fx'), g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pe-walk');
    g.innerHTML = Array.apply(null, Array(Math.max(1, n))).map(function (_, j) { return figSvg('f', sd, j * 4 - (n - 1) * 2, 3, 1); }).join('');
    g.style.transform = 'translate(' + a[0] + 'px,' + a[1] + 'px)'; fx.appendChild(g);
    return wait(30).then(function () { g.style.transform = 'translate(' + b[0] + 'px,' + b[1] + 'px)'; return wait(650); }).then(function () { g.remove(); });
  }
  function battleDice(e) {   // the combat dice lie on the table beside the province for a moment
    if (!FX) return Promise.resolve();
    var c = CEN[e.p], fx = $('#pe-fx'), g = document.createElementNS(NS, 'g'), h = '', na = e.a.length, nd = e.d.length, pairs = Math.min(na, nd);
    var x0 = Math.max(3, Math.min(97 - Math.max(na, nd) * 7.4, c[0] - Math.max(na, nd) * 3.7)), y0 = Math.max(4, c[1] - 17);
    var row = function (vals, kinds, y, side, isA) { vals.forEach(function (v, j) { var won = j < pairs && (isA ? v >= e.d[j] : e.a[j] < v); h += '<g class="pe-cd' + (j < pairs ? (won ? ' won' : ' lost') : ' idle') + '" transform="translate(' + (x0 + j * 7.4) + ' ' + y + ')"><rect width="6.4" height="6.4" rx="1.2" fill="' + (side === 'E' ? '#f6efdf' : side === 'N' ? '#2c3634' : '#b8b0a2') + '" stroke="' + (kinds[j] === 'h' || kinds[j] === 'boss' ? '#d9a93a' : '#1a120c') + '" stroke-width="' + (kinds[j] === 'h' || kinds[j] === 'boss' ? '.8' : '.4') + '"/><svg width="6.4" height="6.4" viewBox="0 0 100 100" fill="' + (side === 'N' ? '#e8efe6' : '#1a120c') + '">' + pips(v) + '</svg></g>'; }); };
    var defSide = e.was || 'X';
    row(e.a, e.aKind, y0, e.side, true); row(e.d, e.dKind, y0 + 7.6, defSide, false);
    var chip = function (sd, y) { return '<rect x="' + (x0 - 5.2) + '" y="' + (y + 0.6) + '" width="3.2" height="5.2" rx=".8" fill="' + (sd === 'E' ? '#b07ac0' : sd === 'N' ? '#86b79c' : '#b8b0a2') + '" stroke="#1a120c" stroke-width=".3"/>'; };
    h = chip(e.side, y0) + chip(defSide, y0 + 7.6) + h;
    var mine = e.side === 'E', nm = BD.names[e.p];
    say(e.taken ? (mine ? 'You take ' + nm : 'The Court takes ' + nm) : (mine ? 'Attack on ' + nm + ' fails' : nm + ' holds'));
    var bw = (Math.max(na, nd) * 7.4 + 1.4) * 1.7, cx = Math.max(bw / 2 + 1, Math.min(99 - bw / 2, x0 + bw / 3.4)), cy = Math.max(16, y0 + 8);
    g.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') scale(1.7) translate(' + -(x0 + bw / 3.4) + ' ' + -(y0 + 8) + ')');
    g.innerHTML = '<rect x="' + (x0 - 6.4) + '" y="' + (y0 - 1.4) + '" width="' + (Math.max(na, nd) * 7.4 + 6.4) + '" height="16.6" rx="2" fill="#2a1c12" opacity=".72"/>' + h;
    fx.appendChild(g); snd('roll');
    return wait(FX && S.turn === 'N' ? 2300 : 1500).then(function () { snd('clash'); g.classList.add('done'); return wait(450); }).then(function () { g.remove(); });
  }
  function anim1(e, side) {
    var t = e.t;
    if (t === 'muster' || t === 'shield' || t === 'varan' || t === 'fire') { ring(e.p); drawFigs(); snd(t === 'fire' ? 'clash' : 'clack'); return wait(t === 'fire' ? 700 : 450); }
    if (t === 'walk') return glide(e.from, e.p, e.n, e.side).then(function () { ring(e.p); ring(e.from); drawFigs(); drawTracks(); return wait(250); });
    if (t === 'battle') return glide(e.from, e.p, Math.min(3, e.a.length), e.side).then(function () { return battleDice(e); }).then(function () { ring(e.p); ring(e.from); drawFigs(); drawTracks(); return wait(300); });
    if (t === 'relic') { var r = $('#pe-relic'); if (r) r.style.setProperty('--k', e.to); snd('knock'); return wait(650); }
    if (t === 'watch') return watchRoll(e);
    if (t === 'cleanse') { drawTracks(); var cn = $('#pe-cn'); if (cn) { cn.classList.remove('flash'); void cn.offsetWidth; cn.classList.add('flash'); } return wait(500); }
    if (t === 'eye') { drawTracks(); var w = $('#pe-watch'); if (w) { w.classList.remove('flash'); void w.offsetWidth; w.classList.add('flash'); } return wait(450); }
    if (t === 'fizzle') return wait(200);
    if (t === 'round') { drawTracks(); return wait(200); }
    return Promise.resolve();
  }
  function watchRoll(e) {
    var box = $('#pe-wdice'); box.innerHTML = e.dice.map(function (v) { return '<span class="pe-wd roll">' + dieSvg('<rect x="6" y="6" width="88" height="88" rx="16" fill="#e9e1cf"/>' + pips(v)) + '</span>'; }).join(''); snd('roll');
    return wait(900).then(function () {
      box.innerHTML = e.dice.map(function (v) { var sk = v <= e.skull; return '<span class="pe-wd ' + (sk ? 'skull' : 'blank') + '">' + (sk ? dieSvg(SKULL) : dieSvg('<rect x="6" y="6" width="88" height="88" rx="16" fill="#e9e1cf"/>' + pips(v))) + '</span>'; }).join('');
      if (e.skulls) { say('Watch: ' + e.skulls + (e.skulls > 1 ? ' skulls' : ' skull') + ', Corruption +' + e.skulls + (e.slip ? ', relic slips back' : '')); drawTracks(); box.innerHTML = e.dice.map(function (v) { var sk = v <= e.skull; return '<span class="pe-wd ' + (sk ? 'skull' : 'blank') + '">' + (sk ? dieSvg(SKULL) : dieSvg('<rect x="6" y="6" width="88" height="88" rx="16" fill="#e9e1cf"/>' + pips(v))) + '</span>'; }).join(''); var cn = $('#pe-cn'); if (cn) { cn.classList.remove('flash'); void cn.offsetWidth; cn.classList.add('flash'); } }
      if (!e.skulls) say('Watch: no skull');
      return wait(e.skulls ? 1500 : 800);
    }).then(function () { if (e.slip) { var r = $('#pe-relic'); if (r) r.style.setProperty('--k', e.relic); snd('horn'); return wait(700); } });
  }

  // ---------- teaching: scripted rolls + ghost hand on the first rounds (no popups) ----------
  function teaching() { if (!S || S.win) return false; var intro = { 1: 2, 4: 1, 5: 1, 6: 1, 8: 1, 12: 1, 20: 1 }[S.ch]; return !!intro && S.round <= intro && !save.tut[S.ch]; }
  function teachRoll() { if (!teaching()) return null; if (S.ch === 1) return S.round === 1 ? ['B', 'L', 'B'] : ['L', 'B', 'L']; if (S.ch === 4) return ['S', 'B', 'L']; if (S.ch === 8) return null; return null; }
  function handTarget() {   // what the hand shows now: the tray, a die and where it goes, or the hourglass
    if (S.phase === 'roll') return { a: $('#pe-tray') };
    var c = PE.clone(S); c.plan = S.plan.slice(); PE.autoPlan(c, 'hard', 'balanced');
    var m = c.plan.filter(function (x) { return x.i >= 0 && !S.plan.some(function (y) { return y.i === x.i; }); })[0];
    if (m) { var d = $('#pe-tray').querySelector('.pe-die[data-i="' + m.i + '"]'); return d ? { a: d, b: m.t } : null; }
    return { a: $('#pe-done') };
  }
  var handT = 0;
  function handLoop() {
    var h = $('#pe-hand'); clearTimeout(handT);
    if (!FX || !teaching() || S.turn !== 'E' || U.busy || U.drag || !$('#pe-win').hidden) { h.classList.remove('on'); handT = setTimeout(handLoop, 900); return; }
    var tg = handTarget(); if (!tg || !tg.a) { handT = setTimeout(handLoop, 900); return; }
    var r = tg.a.getBoundingClientRect(); h.classList.add('on'); h.classList.remove('press');
    h.style.transition = 'none'; h.style.left = (r.left + r.width / 2) + 'px'; h.style.top = (r.top + r.height / 2) + 'px';
    setTimeout(function () { h.classList.add('press'); }, 350);
    if (tg.b != null) { var to = rectOf(tg.b); setTimeout(function () { if (!to) return; h.style.transition = 'left .9s ease-in-out, top .9s ease-in-out'; h.style.left = to.x + 'px'; h.style.top = to.y + 'px'; }, 650); setTimeout(function () { h.classList.remove('press'); }, 1650); }
    else setTimeout(function () { h.classList.remove('press'); }, 800);
    handT = setTimeout(handLoop, 2600);
  }

  // ---------- windows: scenario card, rulebook, menu, chapters, result ----------
  function openWin(html, cls) { var w = $('#pe-win'); w.hidden = false; w.className = 'pe-scrim ' + (cls || ''); $('.pe-wbody', w).innerHTML = html; return $('.pe-wbody', w); }
  function closeWin() { var w = $('#pe-win'); w.hidden = true; if (U.afterClose) { var f = U.afterClose; U.afterClose = null; f(); } }
  U.closeWin = closeWin;
  function goalHtml(c) {
    return '<div class="pe-goals"><div class="pe-goal"><span class="pe-gi">' + dieSvg(FACE.L) + '</span><span>Carry the relic up the road to the <b>Furnace</b> (8 steps)</span></div>' +
      '<div class="pe-goal"><span class="pe-gi">' + dieSvg(FACE.B) + '</span><span>or hold <b>' + c.hold + '</b> provinces at the end of <b>3</b> rounds in a row</span></div>' +
      (c.boss != null ? '<div class="pe-goal"><span class="pe-gi">' + '<svg viewBox="0 0 20 20">' + figSvg('boss', 'N', 10, 17, 1.2) + '</svg></span><span>or take <b>' + BD.names[c.boss] + '</b> from the champion</span></div>' : '') +
      '<div class="pe-goal bad"><span class="pe-gi">' + dieSvg(SKULL) + '</span><span>Lose if the capital falls, Corruption reaches 8, or ' + S.rounds + ' rounds pass</span></div></div>';
  }
  var NEWPART = { 1: 'March dice and Relic dice.', 4: 'New: the Fortify die (a shield, or Corruption -1).', 5: 'New: Cataphracts. March on a full province turns a Skutatos into a horseman (+1 in battle).', 6: 'New card: Greek Fire.', 8: 'New: the Court\'s Watch die adds a die to the Watch mat.', 10: 'New card: Call the Varangians.', 12: 'New: allied banners. Hold a banner province to use its power.', 14: 'New card: Patriarch\'s Blessing.', 16: 'New: Court banners with their own powers.', 20: 'New: a Court champion (3 dice in battle).' };
  function openCard(start) {
    var c = PE.ch(S), who = (c.intro || []).filter(function (l) { return l.who !== 'narrator' && CAST[l.who]; }).slice(0, 2).map(function (l) { return '<p class="pe-line"><b>' + (CAST[l.who] || l.who) + ':</b> ' + l.text + '</p>'; }).join('');
    var nat = c.allies.concat(c.foes).map(function (k) { var n = PE.NATIONS[k]; return '<p class="pe-nat-l"><b>' + n.n + '</b> (' + BD.names[n.p] + '): ' + n.pow + '</p>'; }).join('');
    var b = openWin('<div class="pe-scard"><p class="pe-kick">Chapter ' + c.n + ' of ' + PE.NCH + ' · vs ' + (c.opponent || 'the Night Court') + '</p><h2>' + (c.title || '') + '</h2>' + who + goalHtml(c) +
      (c.twist ? '<p class="pe-twist"><b>This time:</b> ' + PE.TWISTS[c.twist] + '</p>' : '') + (NEWPART[c.n] ? '<p class="pe-new">' + NEWPART[c.n] + '</p>' : '') + nat +
      '<button type="button" class="pe-btn pri" id="pe-go">' + (start ? 'To the table' : 'Back to the table') + '</button></div>', 'card');
    $('#pe-go', b).onclick = closeWin;
  }
  U.openCard = openCard;
  var RULES = [
    ['Roll', 'Tap your tray: 3 dice roll. Each face is a picture.', '<g transform="translate(6 10)">' + [0, 1, 2].map(function (j) { return '<g transform="translate(' + j * 30 + ' ' + (j % 2) * 4 + ') rotate(' + (j * 14 - 12) + ' 12 12)"><rect width="24" height="24" rx="5" fill="#f6efdf" stroke="#3a2a1a"/><svg x="2" y="2" width="20" height="20" viewBox="0 0 100 100">' + FACE['BLS'[j]] + '</svg></g>'; }).join('') + '</g>'],
    ['Place', 'Drag each die onto the board. March on your land = +1 figure. March next door = attack.', '<rect x="4" y="6" width="44" height="34" rx="4" fill="#d9bfe0" stroke="#4a3622"/><rect x="52" y="6" width="44" height="34" rx="4" fill="#98a59e" stroke="#4a3622"/>' + figSvg('f', 'E', 20, 30, 1.8) + figSvg('f', 'E', 32, 30, 1.8) + figSvg('f', 'N', 74, 30, 1.8) + '<path d="M34 16 Q50 4 66 16" fill="none" stroke="#8a2433" stroke-width="2.4" marker-end="url(#ar)"/>'],
    ['Battle', 'One die per figure. Highest against highest; the lower die loses a figure. Ties: attacker.', '<g transform="translate(18 6)">' + [5, 3].map(function (v, j) { return '<g transform="translate(' + j * 18 + ' 0)"><rect width="15" height="15" rx="3" fill="#f6efdf" stroke="#3a2a1a"/><svg width="15" height="15" viewBox="0 0 100 100">' + pips(v) + '</svg></g>'; }).join('') + '<g transform="translate(0 20)"><rect width="15" height="15" rx="3" fill="#2c3634" stroke="#3a2a1a"/><svg width="15" height="15" viewBox="0 0 100 100" fill="#e8efe6">' + pips(4) + '</svg></g><path d="M18 22l4-12" stroke="#2a6a2a" stroke-width="2"/>' + figSvg('f', 'N', 52, 30, 1.6) + '<path d="M46 20l12 10M58 20l-12 10" stroke="#8a2433" stroke-width="2.4"/></g>'],
    ['Relic', 'A Relic die moves the relic 1 step. Then the Watch rolls: each skull = Corruption +1.', '<g transform="translate(8 8)"><svg width="26" height="26" viewBox="0 0 100 100">' + FACE.L + '</svg><path d="M32 13h14" stroke="#3a2a1a" stroke-width="2"/>' + [0, 1, 2].map(function (j) { return '<g transform="translate(' + (50 + j * 15) + ' 4)"><rect width="13" height="13" rx="3" fill="#e9e1cf" stroke="#3a2a1a"/>' + (j === 1 ? '<svg width="13" height="13" viewBox="0 0 100 100">' + SKULL + '</svg>' : '<svg width="13" height="13" viewBox="0 0 100 100">' + pips(j + 3) + '</svg>') + '</g>'; }).join('') + '</g>'],
    ['Fortify', 'A shield adds a defending die. Or put it on Corruption: -1.', '<g transform="translate(10 6)"><svg width="30" height="30" viewBox="0 0 100 100">' + FACE.S + '</svg><path d="M36 16h10" stroke="#3a2a1a" stroke-width="2"/><rect x="50" y="6" width="16" height="16" rx="3" fill="#2c3634"/><svg x="50" y="6" width="16" height="16" viewBox="0 0 100 100" fill="#e8efe6">' + pips(3) + '</svg><rect x="74" y="4" width="14" height="22" rx="3" fill="#efe3c6" stroke="#5a1a14"/><path d="M77 15h8" stroke="#8a1a14" stroke-width="2.4"/></g>'],
    ['Win', 'Relic reaches the Furnace, or you hold enough provinces 3 rounds. Lose: capital falls, Corruption 8, or time runs out.', '<g transform="translate(8 4)"><svg width="30" height="34" viewBox="0 0 20 20"><path d="M4 18l2-12h8l2 12z" fill="#4a2a1a"/><path d="M8 12c-1-3 2-4 1-8 3 2 4 5 2 8z" fill="#f08a24"/></svg><svg x="44" y="2" width="30" height="30" viewBox="0 0 100 100">' + SKULL + '</svg><g transform="translate(76 4)">' + [0, 1, 2, 3].map(function (j) { return '<rect x="' + (j % 2) * 8 + '" y="' + Math.floor(j / 2) * 13 + '" width="6" height="11" rx="1.5" fill="#8a1a14"/>'; }).join('') + '</g></g>']
  ];
  function openRules() {
    openWin('<h2>Rulebook</h2><div class="pe-rules">' + RULES.map(function (r, i) { return '<figure class="pe-rule"><svg viewBox="0 0 100 46"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a2433"/></marker></defs>' + r[2] + '</svg><figcaption><b>' + (i + 1) + '. ' + r[0] + '</b> ' + r[1] + '</figcaption></figure>'; }).join('') + '</div><p class="pe-small">Your turn: roll, place, press the hourglass. Then the Night Court does the same. You can take a die back until you press the hourglass.</p>', 'rules');
  }
  U.openRules = openRules;
  function openMenu() {
    var b = openWin('<h2>Menu</h2><div class="pe-mlist"><button type="button" class="pe-btn" data-m="chap">Chapters</button><button type="button" class="pe-btn" data-m="card">This chapter\'s card</button><button type="button" class="pe-btn" data-m="restart">Restart chapter</button><button type="button" class="pe-btn" data-m="rules">Rulebook</button>' +
      '<div class="pe-seg"><span>Rival</span>' + ['easy', 'normal', 'hard'].map(function (l) { return '<button type="button" class="pe-btn sm' + (save.level === l ? ' on' : '') + '" data-lv="' + l + '">' + l[0].toUpperCase() + l.slice(1) + '</button>'; }).join('') + '</div>' +
      '<div class="pe-seg"><span>Speed</span>' + ['normal', 'fast'].map(function (l) { return '<button type="button" class="pe-btn sm' + (save.speed === l ? ' on' : '') + '" data-sp="' + l + '">' + l[0].toUpperCase() + l.slice(1) + '</button>'; }).join('') + '</div>' +
      '<div class="pe-seg"><span>Sound</span><button type="button" class="pe-btn sm' + (save.snd ? ' on' : '') + '" data-snd="1">On</button><button type="button" class="pe-btn sm' + (!save.snd ? ' on' : '') + '" data-snd="0">Off</button></div>' +
      '<button type="button" class="pe-btn" data-m="classic">Classic Edition (the full war game)</button></div>', 'menu');
    b.onclick = function (ev) {
      var e = ev.target.closest('button'); if (!e) return;
      if (e.dataset.lv) { save.level = e.dataset.lv; store(); return openMenu(); }
      if (e.dataset.sp) { save.speed = e.dataset.sp; store(); return openMenu(); }
      if (e.dataset.snd) { save.snd = e.dataset.snd === '1'; store(); return openMenu(); }
      var m = e.dataset.m;
      if (m === 'chap') return openChapters();
      if (m === 'card') return openCard(false);
      if (m === 'rules') return openRules();
      if (m === 'restart') { closeWin(); return start(S.ch); }
      if (m === 'classic') return toClassic();
    };
  }
  U.openMenu = openMenu;
  function openChapters() {
    var h = '<h2>Chapters</h2><div class="pe-chaps">';
    for (var n = 1; n <= PE.NCH; n++) { var st = PE.STORY && PE.STORY[n - 1], open = n <= save.top; h += '<button type="button" class="pe-ch' + (save.won[n] ? ' won' : '') + (S && S.ch === n ? ' cur' : '') + '" data-n="' + n + '"' + (open ? '' : ' disabled') + '><b>' + n + '</b><span>' + (open ? (st ? st.title : '') : 'Locked') + '</span></button>'; }
    var b = openWin(h + '</div>', 'chaps');
    b.onclick = function (ev) { var e = ev.target.closest('.pe-ch'); if (!e || e.disabled) return; closeWin(); start(+e.dataset.n); };
  }
  function result() {
    var lh = U.lastHit, capWhy = lh && lh.p === 0 ? 'The Court marched ' + (lh.a ? lh.a.length : lh.n) + ' figures into Chrysopolis' + (lh.d ? ' against ' + lh.d.length + ' defending dice.' : ', which stood empty.') : 'The capital fell.';
    var win = S.win === 'E', c = PE.ch(S), why = { relic: 'The relic reached the Furnace.', hold: 'You held the land for three rounds.', boss: 'The champion fell.', capital: capWhy + (c.n >= 4 ? ' Keep 2+ figures and shields at home.' : ' Keep 2+ figures at home.'), corruption: 'Corruption reached 8.', night: 'Night fell: out of rounds.' }[S.why] || '';
    if (win) { save.won[S.ch] = 1; save.top = Math.max(save.top, Math.min(PE.NCH, S.ch + 1)); if (teachingDone()) save.tut[S.ch] = 1; }
    store(); snd(win ? 'horn' : 'knock');
    var out = win && PE.STORY && PE.STORY[S.ch - 1] && (PE.STORY[S.ch - 1].outro || [])[0];
    var b = openWin('<div class="pe-res ' + (win ? 'win' : 'loss') + '"><h2>' + (win ? 'Victory' : 'Defeat') + '</h2><p class="pe-why">' + why + '</p>' + (out ? '<p class="pe-line"><b>' + (CAST[out.who] || out.who) + ':</b> ' + out.text + '</p>' : '') +
      '<div class="pe-row">' + (win && S.ch < PE.NCH ? '<button type="button" class="pe-btn pri" data-r="next">Next chapter</button>' : '') + '<button type="button" class="pe-btn' + (win ? '' : ' pri') + '" data-r="retry">' + (win ? 'Play again' : 'Try again') + '</button><button type="button" class="pe-btn" data-r="chap">Chapters</button></div></div>', 'result');
    b.onclick = function (ev) { var e = ev.target.closest('button'); if (!e) return; var r = e.dataset.r; if (r === 'next') { closeWin(); start(S.ch + 1); } else if (r === 'retry') { closeWin(); start(S.ch); } else if (r === 'chap') openChapters(); };
  }
  U.result = result;
  function teachingDone() { return true; }
  function toClassic() { LS.set('gwpe_ed', 'classic'); closeWin(); root.hidden = true; document.body.classList.remove('pe-on'); addBack(); }
  function addBack() {   // a way back from the classic title
    var t = document.getElementById('title'); if (!t || document.getElementById('peBack')) return;
    var row = el('div', 'trow'); row.innerHTML = '<button class="btn big" id="peBack" type="button">Phone Edition</button>'; t.insertBefore(row, t.querySelector('.qrow'));
    row.firstChild.onclick = function () { LS.set('gwpe_ed', 'pe'); root.hidden = false; document.body.classList.add('pe-on'); if (!S) start(save.top); else render(); };
  }

  // ---------- start ----------
  function start(n, seed) {
    S = PE.newGame(n, { seed: seed == null ? (Date.now() & 0x7fffffff) : seed, level: save.level });
    U.lift = null; U.busy = false; U.rings = {}; drawBoard(); render(); store();
    if (!SCN) openCard(true);
    return S;
  }
  U.start = start;
  U.state = function () { return S; };
  U.setState = function (s) { S = s; drawBoard(); render(); };
  function boot() {
    if (!scnPE && LS.get('gwpe_ed') === 'classic') { root.hidden = true; document.body.classList.remove('pe-on'); addBack(); return; }
    if (save.cur && save.cur.ch && !SCN) { S = save.cur; drawBoard(); render(); if (S.turn === 'N' && !S.win) { U.busy = true; rival().then(function () { U.busy = false; store(); render(); if (S.win) result(); }); } }
    else start(scnPE ? 1 : save.top, scnPE ? 7 : null);
    handLoop();
    addBack();
  }
  window.addEventListener('resize', function () { if (S) { fit(); render(); } });
  boot();
})();
