// ui8: TABLE PRESENTATION. Portrait ability cards (art window, name, initiative, top/bottom action rows with plain words,
// class emblem), a hand carousel with two plan slots and pile counters, a board camera that always fits the room with margins,
// and richer tokens (initiative above monsters, elite badge, condition icons). Presentation only: reads G/D, never changes rules.
(function () {
  var q = function (s, r) { return (r || document).querySelector(s); };
  var PHONE = function () { return window.matchMedia && window.matchMedia('(max-width:700px)').matches; };
  // ---------- small action icons (row icons; the card art uses the larger game-icons glyphs in ui7) ----------
  var ICO = {
    atk: '<path d="M14 3l7 0 0 7-9 9-3-3 9-9M5 15l4 4M3 21l3-3"/>', move: '<path d="M7 3h5v9l7 3v4H5zM5 19h14"/>',
    jump: '<path d="M4 18c4-10 12-10 16 0M16 14l4 4 1-5"/>', shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    heal: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>', retal: '<path d="M4 20l3-9 3 9 2-14 2 14 3-9 3 9"/>',
    loot: '<circle cx="12" cy="12" r="7"/><path d="M12 8v8"/>', summon: '<path d="M12 3v18M3 12h18"/>',
    star: '<path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.4 9z"/>', lost: '<path d="M5 5l14 14M19 5L5 19"/>',
    other: '<circle cx="12" cy="12" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[k] || ICO.other) + '</svg>'; }
  window.WD_ICO = ico;
  // ---------- per-card art: a glyph picked per card (unique within a hero where the pools allow), tinted by class and element ----------
  var POOL = {
    melee: ['broadsword', 'crossed-swords', 'plain-dagger', 'battle-axe', 'sword-wound', 'winged-sword', 'hammer-drop', 'spinning-sword'],
    ranged: ['pocket-bow', 'high-shot', 'arrow-cluster', 'thrown-daggers', 'spiral-arrow'],
    area: ['explosion-rays', 'whirlwind', 'meteor-impact', 'earth-crack', 'spinning-sword'],
    poi: ['poison-bottle', 'dripping-knife'], wnd: ['bleeding-wound', 'dripping-knife'], stn: ['ringing-bell', 'bell-shield'],
    fire: ['fire-ring', 'burning-embers', 'fire-bowl', 'fire-ray'], ice: ['ice-bolt', 'frozen-orb', 'snowflake-2'], air: ['tornado', 'wind-slap', 'whirlwind'],
    earth: ['rock', 'stone-sphere', 'earth-crack'], light: ['sunbeams', 'beams-aura', 'candlebright'], dark: ['moon', 'night-sky', 'ghost'],
    heal: ['heart-bottle', 'health-increase', 'bubbling-flask', 'aura'], shield: ['checked-shield', 'surrounded-shield', 'shield-reflect', 'bell-shield', 'cracked-shield'],
    retal: ['spiked-armor', 'thorny-vine'], move: ['sprint', 'run', 'boot-stomp', 'stomp'], jump: ['feathered-wing', 'heavy-fall'],
    loot: ['two-coins', 'locked-chest', 'swap-bag'], summon: ['paw', 'wolf-howl', 'ghost'], inv: ['hood', 'cloak-dagger'], str: ['hammer-drop', 'star-swirl'],
    pers: ['magic-swirl', 'star-swirl', 'time-trap'], bless: ['angel-wings', 'beams-aura'], other: ['magic-swirl', 'lantern-flame', 'candle-light']
  };
  var CLS_ART = { warden: ['fire-bowl', 'checked-shield'], ringer: ['ringing-bell', 'bell-shield'], ratter: ['cloak-dagger', 'paw'], lamp: ['lantern-flame', 'candle-light'] };
  function kindOf(a) {
    if (!a) return 'other';
    switch (a.t) {
      case 'atk': if (a.cond && a.cond[0] && POOL[a.cond[0]]) return a.cond[0]; return a.all || a.aoe || a.tg > 1 ? 'area' : a.r ? 'ranged' : 'melee';
      case 'move': return a.jump ? 'jump' : 'move';
      case 'selfc': return a.c === 'inv' ? 'inv' : 'str';
      case 'blessall': return 'bless';
      case 'heal': case 'shield': case 'retal': case 'loot': case 'summon': case 'pers': return a.t;
    }
    return 'other';
  }
  function mainAct(text) { var l = E.parse(text); return l.filter(function (a) { return ['infuse', 'xp', 'lost'].indexOf(a.t) < 0; })[0] || l[0]; }
  function elOf(id) { var c = D.CARD[id], e = null; E.parse(c.top + ',' + c.bot).forEach(function (a) { if (!e && a.t === 'infuse') e = a.e; if (!e && a.use) e = a.use.e; }); return e; }
  var ART = {};
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  (function pickArt() {
    var used = {};
    Object.keys(D.CARD).forEach(function (id) {
      var c = D.CARD[id], u = used[c.hero] = used[c.hero] || {}, el = elOf(id);
      var k = kindOf(mainAct(c.top)), k2 = kindOf(mainAct(c.bot));
      var pool = (POOL[k] || POOL.other).slice(); if (el && (k === 'other' || k === 'pers')) pool = POOL[el].concat(pool);
      if (k === 'melee' || k === 'ranged') pool = pool.concat(CLS_ART[c.hero] || []);
      pool = pool.filter(function (n) { return WD_GI[n]; }); if (!pool.length) pool = ['magic-swirl'];
      var st = hash(id) % pool.length, g = pool[st];
      for (var i = 0; i < pool.length; i++) { var n = pool[(st + i) % pool.length]; if (!u[n]) { g = n; break; } }
      u[g] = 1;
      var p2 = (el ? POOL[el] : POOL[k2] || POOL.other).filter(function (n) { return WD_GI[n] && n !== g; });
      ART[id] = { g: g, g2: p2.length ? p2[hash(id + 'b') % p2.length] : null, el: el };
    });
  })();
  window.WD_CARDART = ART;
  function artHTML(id) {
    var c = D.CARD[id], a = ART[id] || { g: 'magic-swirl' }, H = D.HERO[c.hero] || { col: '#e8a33c' }, ec = a.el ? ELC[a.el] : '#ffe7b0';
    var por = window.WD_DK && WD_DK[(H.tile || '').replace('dk:', '')];
    return '<div class="art" style="--hc:' + H.col + ';--ec:' + ec + '">' + (por ? '<img class="em" alt="" src="' + por + '">' : '') + '<svg viewBox="0 0 512 512" aria-hidden="true"><path class="g1" d="' + WD_GI[a.g] + '"/></svg>' +
      (a.g2 ? '<svg class="g2" viewBox="0 0 512 512" aria-hidden="true"><path d="' + WD_GI[a.g2] + '"/></svg>' : '') + '</div>';
  }
  window.WD_ARTHTML = artHTML;
  // ---------- action rows: icon + value + verb, plain-word modifiers under it ----------
  // the printed area shape as a tiny hex picture (grey = the attacker, red = hexes hit)
  function aoeSvg(name) {
    var S = D.AOE[name]; if (!S) return '';
    var cells = S.h.map(function (o) { return { q: o[0], r: o[1], c: '#d9573f' }; }); if (S.melee) cells.push({ q: 0, r: 0, c: '#8a8378' });
    var pts = cells.map(function (c) { return { x: Math.sqrt(3) * (c.q + c.r / 2), y: 1.5 * c.r, c: c.c }; });
    var x0 = Math.min.apply(null, pts.map(function (p) { return p.x; })) - 1, y0 = Math.min.apply(null, pts.map(function (p) { return p.y; })) - 1.1;
    var w = Math.max.apply(null, pts.map(function (p) { return p.x; })) + 1 - x0, h = Math.max.apply(null, pts.map(function (p) { return p.y; })) + 1.1 - y0;
    var hex = function (p) { var s = ''; for (var i = 0; i < 6; i++) { var t = Math.PI / 180 * (60 * i - 30); s += (p.x + Math.cos(t) * 0.94).toFixed(2) + ',' + (p.y + Math.sin(t) * 0.94).toFixed(2) + ' '; } return '<polygon points="' + s + '" fill="' + p.c + '" stroke="#2a1d12" stroke-width=".12"/>'; };
    return '<svg class="aoe" role="img" aria-label="' + S.n + '" viewBox="' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + '">' + pts.map(hex).join('') + '</svg>';
  }
  window.WD_AOESVG = aoeSvg;
  function mods(a) {
    var m = [];
    if (a.r) m.push('range ' + (a.rrel && a.r > 0 ? '+' : '') + a.r);
    if (a.tg > 1) m.push(a.tg + ' targets'); if (a.all) m.push('all next to you'); if (a.aoe && D.AOE[a.aoe]) m.push('area: ' + D.AOE[a.aoe].n.toLowerCase());
    if (a.pierce) m.push('pierce ' + a.pierce); if (a.push) m.push('push ' + a.push); if (a.pull) m.push('pull ' + a.pull);
    (a.cond || []).forEach(function (c) { m.push(D.COND_NAME[c] || c); });
    if (a.use) m.push('uses ' + D.EL_NAME[a.use.e] + ': ' + bonusText(a.use.b));
    return m;
  }
  var VERB = { move: 'Move', atk: 'Attack', heal: 'Heal', shield: 'Shield', retal: 'Hit back', loot: 'Loot' };
  function rowsHTML(text) {
    var rows = '', tags = '';
    E.parse(text).forEach(function (a) {
      if (a.t === 'infuse') { tags += '<span class="tg tmk" style="--ec:' + ELC[a.e] + '"><i></i>makes ' + esc(D.EL_NAME[a.e]) + '</span>'; return; }
      if (a.t === 'xp') { tags += '<span class="tg xp">' + ico('star') + '+' + a.v + ' XP</span>'; return; }
      if (a.t === 'lost') { tags += '<span class="tg lost">' + ico('lost') + 'lost after use</span>'; return; }
      var k = a.t === 'move' && a.jump ? 'jump' : ICO[a.t] ? a.t : 'other', v = VERB[a.t] && a.v != null, word;
      if (a.t === 'move') word = a.jump ? 'Jump' : 'Move';
      else if (a.t === 'heal') word = 'Heal' + (a.all ? ' all' : '');
      else if (a.t === 'loot') { word = 'Loot'; v = false; a = Object.assign({}, a, { r: 0 }); }
      else word = v ? VERB[a.t] : (actText(a).txt || '');
      var m = a.t === 'loot' ? [actText(a).txt.replace(/^Loot /, '')] : a.t === 'heal' ? (a.r ? ['range ' + a.r] : a.all ? [] : ['yourself']).concat(a.use ? ['uses ' + D.EL_NAME[a.use.e] + ': ' + bonusText(a.use.b)] : []) : a.t === 'shield' && a.r ? ['friends in range ' + a.r] : mods(a);
      rows += '<div class="ar ' + a.t + '"><span class="ai">' + ico(k) + '</span>' + (v ? '<b class="av">' + a.v + '</b>' : '') + '<span class="aw">' + esc(word) + '</span>' +
        (m.length ? '<span class="am">' + esc(m.join(' · ')) + '</span>' : '') + (a.aoe ? aoeSvg(a.aoe) : '') + '</div>';
    });
    return rows + (tags ? '<div class="tgs">' + tags + '</div>' : '');
  }
  window.WD_ROWS = rowsHTML;
  // ---------- the card ----------
  cardEl = function (id, o) {
    o = o || {};
    var c = D.CARD[id], H = D.HERO[c.hero] || { col: '#e8a33c', tile: '' }, el = document.createElement(o.play ? 'div' : 'button');
    if (!o.play) el.type = 'button';
    el.className = 'cd wc' + (o.sel ? ' sel' : '') + (o.play ? ' play' : '') + (o.dim ? ' dis' : '') + (o.lost ? ' lostc' : '');
    el.dataset.c = id; el.style.setProperty('--hc', H.col);
    el.setAttribute('aria-label', c.n + ', initiative ' + c.i + '. Top: ' + halfWords(c.top) + '. Bottom: ' + halfWords(c.bot));
    var half = function (h) {
      var st = o.play ? ' ' + (o.play[h] || 'no') : '', can = o.play && o.play[h] && o.play[h].indexOf('can') === 0;
      return '<div class="half ' + h + st + '" data-h="' + h + '"' + (can ? ' role="button" tabindex="0" aria-label="Play ' + (h === 'top' ? 'top' : 'bottom') + ': ' + esc(halfWords(c[h])) + '"' : '') + '>' + rowsHTML(c[h]) + '</div>';
    };
    el.innerHTML = '<div class="hd"><span class="in" title="Initiative: lower goes first">' + c.i + '</span><div class="nm">' + esc(c.n) + '</div>' +
'</div>' +
      artHTML(id) + half('top') + '<div class="mid">' + (c.lvl === '1' ? '' : '<span class="lv">' + (c.lvl === 'X' ? 'X' : 'L' + c.lvl) + '</span>') + '</div>' + half('bot') +
      (o.ord ? '<span class="ord1" aria-label="played ' + (o.ord === 1 ? 'first' : 'second') + '">' + (o.ord === 1 ? '1st' : '2nd') + '</span>' : '');
    if (o.basic) {
      var b = document.createElement('div'); b.className = 'basic';
      b.innerHTML = '<button type="button" data-b="top" class="' + (o.basic.top ? 'can' : '') + '"' + (o.basic.top ? '' : ' disabled') + ' aria-label="Any card: Attack 2">' + ico('atk') + '<b>2</b></button>' +
        '<button type="button" data-b="bot" class="' + (o.basic.bot ? 'can' : '') + '"' + (o.basic.bot ? '' : ' disabled') + ' aria-label="Any card: Move 2">' + ico('move') + '<b>2</b></button>';
      el.appendChild(b);
    }
    return el;
  };
  var _rh = rulesHTML; rulesHTML = function () { return _rh() + '<h4>Credits</h4><p>Card art icons made by Lorc, available on game-icons.net (CC BY 3.0).</p>'; };
  // long-press (or right-click) a card: a big card face with every word spelled out, in the dock with Close
  document.addEventListener('contextmenu', function (e) {
    var cd = e.target.closest && e.target.closest('#tray .cd'); if (!cd || !D.CARD[cd.dataset.c] || !G) return;
    e.preventDefault(); e.stopImmediatePropagation(); var c = D.CARD[cd.dataset.c];
    showInsp(c.n, '<div class="cdbig">' + cardEl(c.id).outerHTML.replace('<button', '<div').replace(/<\/button>$/, '</div>') + '<div class="cdw"><p><b>Initiative ' + c.i + '</b>: lower numbers act first.</p><p><b>Top:</b> ' + esc(halfWords(c.top)) + '</p><p><b>Bottom:</b> ' + esc(halfWords(c.bot)) + '</p><p class="tsmall">Play the top of one card and the bottom of the other.</p></div></div>');
  }, true);
  // ---------- hand: carousel + two plan slots + piles ----------
  function pilesHTML(f) {
    return '<div class="piles"><span class="pile back" title="Cards in hand"><i></i><b>' + f.hand.length + '</b><em>hand</em></span>' +
      '<span class="pile disc" title="Played (discard)"><i></i><b>' + f.disc.length + '</b><em>played</em></span>' +
      '<span class="pile lostp" title="Lost for this scenario"><i></i><b>' + f.lost.length + '</b><em>lost</em></span></div>';
  }
  var _ds = dockSelect; dockSelect = function () {
    _ds();
    var tray = $('tray'); if (!G || !G.ask || G.ask.h !== 'sel') return;
    var heroes = E.liveHeroes(G), f = heroes[UI.tab] || heroes[0]; if (!f) return;
    var picked = UI.sel[f.id] || [], cards = [].slice.call(tray.querySelectorAll('.cd'));
    var top = document.createElement('div'); top.className = 'planrow';
    var tabs = tray.querySelector('.htabs'); if (tabs) top.appendChild(tabs);
    var plan = document.createElement('div'); plan.className = 'plan';
    [0, 1].forEach(function (i) {
      var c = picked[i], s = document.createElement('div'); s.className = 'slot' + (c ? ' on' : '');
      s.innerHTML = '<span class="sn">' + (i ? '2nd' : '1st') + '</span>' + (c ? '<span class="sc"><b>' + D.CARD[c].i + '</b>' + esc(D.CARD[c].n) + '</span>' : '<span class="sc empty">no card yet</span>');
      plan.appendChild(s);
    });
    top.appendChild(plan); top.insertAdjacentHTML('beforeend', pilesHTML(f));
    var fan = document.createElement('div'); fan.className = 'fan'; fan.setAttribute('aria-label', 'Your hand');
    cards.forEach(function (c) { fan.appendChild(c); });
    tray.innerHTML = ''; tray.className = 'hand3'; tray.appendChild(top); tray.appendChild(fan);
    if (UI.fanFig !== f.id) { UI.fanFig = f.id; UI.fanX = null; }   // another hero's hand starts at its first card, not at the last hero's scroll
    var keep = UI.fanX; if (keep != null) fan.scrollLeft = keep;
    fan.addEventListener('scroll', function () { UI.fanX = fan.scrollLeft; }, { passive: true });
  };
  var _dp = dockPlay; dockPlay = function (f) { _dp(f); var tray = $('tray'); tray.classList.add('playrow'); };
  var _rd8 = renderDock; renderDock = function () {
    _rd8(); var tr = $('tray'); if (tr) tr.classList.remove('hand2'); setTimeout(ringInView, 80);
    var dh = dockOver(); if (CAM.fit && G && Math.abs(dh - (UI.dockH || 0)) > 24) { UI.dockH = dh; fitCam(); draw(); }   // wide screens: the hand overlays the board bottom
  };   // ui5 adds the old 2-row mini-card grid
  // the ringed card (next-action ring, ui5) must be on screen: scroll its row when its centre is outside the row
  // once when a hero's hand opens (per round), and only as far as needed (46 px: clear of the scroll arrows): never move the hand after the player scrolls or picks
  var ringLast = null;
  // the scroll arrows cover 46 px at each edge: a ringed card's centre must be clear of them
  function ringInView() {
    var t = q('#tray .nx-t'); if (!t || !t.offsetWidth) return; var key = (UI.fanFig || '') + ':' + (G ? G.round : '') + ':' + (t.dataset.c || t.getAttribute('aria-label') || ''); if (key === ringLast) return; ringLast = key;
    var sc = t.closest('.fan') || $('tray'), a = sc.getBoundingClientRect(), r = t.getBoundingClientRect(), cx = (r.left + r.right) / 2;
    if (cx < a.left + 46 || cx > a.right - 46) { sc.scrollLeft += r.left < a.left ? r.left - a.left - 46 : r.right - a.right + 46; if (sc.classList.contains('fan')) UI.fanX = sc.scrollLeft; }
  }
  setInterval(ringInView, 500);
  var _st = startScenario; startScenario = function (id, o) { UI.fanX = null; _st(id, o); };
  // ---------- board camera: the whole revealed room fits, with margins, under the top overlays ----------
  function overlayTop() {
    var b = $('board').getBoundingClientRect(), t = 0;
    ['order', 'goalchip', 'coach'].forEach(function (id) { var e = $(id); if (!e || e.hidden || !e.offsetParent) return; var r = e.getBoundingClientRect(); if (r.height && r.top < b.top + b.height * 0.35) t = Math.max(t, r.bottom - b.top); });
    return Math.min(t, BH * 0.3);
  }
  fitCam = function (force) {
    if (!G || (!CAM.fit && !force)) return;
    var ks = Object.keys(G.hex).filter(function (k) { return E.seen(G, k); }); if (!ks.length) return;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    ks.forEach(function (k) { var w = hexWorld(k); x0 = Math.min(x0, w.x); x1 = Math.max(x1, w.x); y0 = Math.min(y0, w.y); y1 = Math.max(y1, w.y); });
    var M = BW < 500 ? 10 : 18, top = overlayTop() + 6, bot = dockOver() + (BW < 500 ? 6 : 12);
    var bw = x1 - x0 + SQ3 + 0.3, bh = y1 - y0 + 2.3;   // hex half-width sqrt3/2, half-height 1, plus wall and HP-bar room
    var aw = BW - 2 * M, ah = BH - top - bot - M;
    var z = Math.min(aw / bw, ah / bh);
    CAM.z = Math.max(12, Math.min(BW >= 800 ? 72 : 60, z));
    CAM.x = (x0 + x1) / 2;
    var cy = (y0 + y1) / 2 + 0.15, yc = top + (BH - top - bot) / 2;
    CAM.y = cy - (yc - BH / 2 - 18) / CAM.z;
  };
  window.WD_ROOMBOX = function () {   // screen box of every revealed hex (tests: the room must sit inside the board)
    var ks = Object.keys(G.hex).filter(function (k) { return E.seen(G, k); }), R = CAM.z, b = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 };
    ks.forEach(function (k) { var s = toScreen(k); b.l = Math.min(b.l, s.x - R * SQ3 / 2); b.r = Math.max(b.r, s.x + R * SQ3 / 2); b.t = Math.min(b.t, s.y - R); b.b = Math.max(b.b, s.y + R); });
    return { l: b.l, r: b.r, t: b.t, b: b.b, w: BW, h: BH, z: R };
  };
  // ---------- tokens: initiative above monsters, elite badge, readable condition icons ----------
  var CC = { poi: ['#7fdc5a', 'P'], wnd: ['#ff4a4a', 'W'], imm: ['#c9a0ff', 'S'], dis: ['#aaaaaa', 'D'], stn: ['#ffd34a', 'Z'], mud: ['#7a8aa8', 'M'], inv: ['#99e0ff', 'H'], str: ['#ff9a3a', '+'], crs: ['#b04ae0', 'C'], bls: ['#fff1a8', 'B'], shd: ['#9ec9ff', 'Sh'], ret: ['#ff7ab0', 'R'] };
  var _df = drawFig; drawFig = function (f) {
    var cond = f.cond, rnd = f.rnd; f.cond = {}; f.rnd = {};   // the base draws tiny squares; we draw labelled badges instead
    try { _df(f); } finally { f.cond = cond; f.rnd = rnd; }
    var R = CAM.z, pos = f.dpos || f.pos; if (!pos || R < 14) return;
    var s = f.dxy || toScreen(pos), big = f.kind === 'boss' ? 1.45 : 1;
    var cs = Object.keys(cond || {}); if (rnd && rnd.shd) cs.push('shd'); if (rnd && rnd.ret) cs.push('ret');
    var br = Math.max(7, R * 0.2), fs = Math.max(9, Math.round(br * 1.05));
    cs.forEach(function (c, i) {
      var d = CC[c] || ['#fff', '?'], x = s.x - R * 0.72 + i * (br * 2 + 1), y = s.y - R * 0.86 * big;
      CX.fillStyle = '#000'; CX.beginPath(); CX.arc(x, y, br + 1.5, 0, 7); CX.fill(); CX.fillStyle = d[0]; CX.beginPath(); CX.arc(x, y, br, 0, 7); CX.fill();
      CX.fillStyle = '#000'; CX.font = '700 ' + fs + 'px Silkscreen,monospace'; CX.textAlign = 'center'; CX.textBaseline = 'middle'; CX.fillText(d[1], x, y + 1);
    });
    if (f.team === 'm' && G.order && (G.phase === 'turns' || G.phase === 'endround')) {
      var o = G.order.filter(function (x) { return x.mt === f.type; })[0];
      if (o) { var ix = s.x, iy = s.y - R * 0.98 * big, w = Math.max(20, R * 0.6); CX.fillStyle = 'rgba(10,8,12,.92)'; CX.strokeStyle = '#ffd98a'; CX.lineWidth = 1.5;
        CX.beginPath(); CX.roundRect ? CX.roundRect(ix - w / 2, iy - w * 0.34, w, w * 0.68, 4) : CX.rect(ix - w / 2, iy - w * 0.34, w, w * 0.68); CX.fill(); CX.stroke();
        CX.fillStyle = '#ffe7b0'; CX.font = '700 ' + Math.max(11, Math.round(w * 0.42)) + 'px Silkscreen,monospace'; CX.textAlign = 'center'; CX.textBaseline = 'middle'; CX.fillText(o.init, ix, iy + 1); }
    }
    if (f.elite) { var ex = s.x + R * 0.62, ey = s.y + R * 0.18, er = Math.max(7, R * 0.2); CX.fillStyle = '#f2c94c'; CX.strokeStyle = '#000'; CX.lineWidth = 2; CX.beginPath();
      for (var j = 0; j < 10; j++) { var ang = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? er * 0.5 : er; CX[j ? 'lineTo' : 'moveTo'](ex + rr * Math.cos(ang), ey + rr * Math.sin(ang)); } CX.closePath(); CX.fill(); CX.stroke(); }
  };
})();
