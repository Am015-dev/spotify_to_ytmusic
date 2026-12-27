// Rampart & Vine scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  GXS.labPos = "r";   // the LAB button sits top-right here: the player name is top-left
  var booted = function () { return typeof G !== 'undefined' && typeof beginGame === 'function' && typeof render === 'function' && typeof UI !== 'undefined' && typeof onGlow === 'function'; };
  var $ = function (s) { return document.querySelector(s); };
  var idle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var words = function (t) { return String(t).trim().split(/\s+/).filter(Boolean).length; };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  var skin = { kind: 'fn', name: 'painted skin moves no box', fn: function () { if (typeof GXSK === 'undefined') return true; var a = GXSK.audit(); return !a.moved.length || a.moved.slice(0, 2).join(' | '); } };
  // a plain two-player game (you vs one computer), no menus, tips off, waiting at YOUR first tile
  function table(seed) {
    try { GXH.setEnabled(false); } catch (e) { }
    var m = $('#modal'); if (m) m.innerHTML = '';
    AIDELAY = 60; beginGame({ np: 2, seats: ['human', 'ai'], lv: ['normal', 'normal'], ex: {}, seed: seed });
    try { GXH.setEnabled(false); GXH.hide(); } catch (e) { }
    return GXS.wait(function () { return G && G.step === 'place' && myTurn('place') && document.querySelectorAll('#world .glow').length && !UI.tw; }, 12000).then(function () { return idle(1000); });
  }

  // 'board' surface of ?scn=menu: the real play screen right after a game starts, tutorial tips on
  GXS.boardOpen = function () {
    if (!booted()) return;
    AIDELAY = 60; beginGame({ np: 2, seats: ['human', 'ai'], lv: ['normal', 'normal'], ex: {}, seed: 51 });
    try { GXH.reset(); GXH.setEnabled(true); } catch (e) { }
    return GXS.wait(function () { return G && G.step === 'place' && document.querySelectorAll('#world .glow').length; }, 12000).then(function () { return idle(800); });
  };

  GXS.add({
    id: 'rv-board', name: 'Start of game board', ask: 'Is the table clear with glowing spots?', seed: 7, when: booted,
    setup: function () { return table(7); },
    checks: [
      { kind: 'visible', sel: '#board', name: 'board' },
      { kind: 'fn', name: 'board fills the screen', fn: function () { var r = $('#board').getBoundingClientRect(), f = r.width * r.height / (innerWidth * innerHeight); return f > .55 || 'board only ' + Math.round(f * 100) + '% of the screen'; } },
      { kind: 'visible', sel: '#htile', name: 'your tile (tap to turn)' },
      { kind: 'text', sel: '#status', re: /place/i, name: 'top line' },
      { kind: 'fn', name: 'whose turn (banner)', fn: function () { var e = $('#status .tn'); if (!e || !/\S/.test(e.textContent)) return 'no turn heading'; var g = document.createRange(); g.selectNodeContents(e); var r = g.getBoundingClientRect(), px = parseFloat(getComputedStyle(e).fontSize); return (r.width > 20 && r.height > 10 && r.top >= 0 && r.bottom <= innerHeight && px >= 14) || 'heading ' + Math.round(r.width) + 'x' + Math.round(r.height) + ', ' + px + 'px'; } },
      { kind: 'fn', name: 'a glowing spot is on screen', fn: function () { var g = [].filter.call(document.querySelectorAll('#world .glow'), function (e) { return GXS.vis(e) && inView(e); }); return g.length > 0 || 'no glowing spot visible'; } },
      { kind: 'eq', name: 'your score', a: function () { return GXS.num('#seats .seat[data-i="0"] b'); }, b: function () { return G.pl[0].score; } },
      { kind: 'eq', name: 'rival score', a: function () { return GXS.num('#seats .seat[data-i="1"] b'); }, b: function () { return G.pl[1].score; } },
      { kind: 'eq', name: 'your followers left', a: function () { return GXS.num('#seats .seat[data-i="0"] .fl'); }, b: function () { return G.pl[0].sup.f; } },
      { kind: 'eq', name: 'tiles left', a: function () { return GXS.num('#left b'); }, b: function () { return G.stack.length; } },
      { kind: 'fn', name: 'no line of text over 8 words on the board', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#board *, #status, #seats *, #hand *'), function (e) { if (e.children.length || !GXS.vis(e)) return; var t = (e.textContent || '').trim(); if (words(t) > 8) bad = bad || '"' + t.slice(0, 40) + '" (' + words(t) + ' words)'; }); return !bad || bad; } },
      skin,
      { kind: 'tap', sel: '#htile', name: 'tap turns the tile', state: function () { return UI.rot; }, expect: function (a, b) { return a !== b || 'the tile did not turn'; } }
    ]
  });

  GXS.add({
    id: 'rv-together', name: 'Together against the fog', ask: 'Are points, ghosts and tiles left clear?', seed: 4, when: booted,
    setup: function () {
      return table(4).then(function () { beginGame({ np: 3, seats: ['human', 'ai', 'ai'], lv: ['hard', 'hard', 'hard'], ex: { co: 3 }, seed: 4 }); try { GXH.setEnabled(false); GXH.hide(); } catch (e) { }
        return GXS.wait(function () { return G.co && G.step === 'place' && myTurn('place') && document.querySelectorAll('#world .glow').length && !UI.tw; }, 12000).then(function () { return idle(900); }); });
    },
    checks: [
      { kind: 'visible', sel: '#sheet .cobar', name: 'target bar' },
      { kind: 'fn', name: 'level, points, ghosts and pile', fn: function () { var t = document.querySelector('.cobar').getAttribute('aria-label'), n = [].map.call(document.querySelectorAll('.cobar .con b'), function (e) { return e.textContent; }).join(' '); return (t === 'Level 3: 0 of 100 points, 12 ghosts left' && n === '0 12 19') || t + ' | ' + n; } },
      { kind: 'fn', name: 'three ghosts on the start tile', fn: function () { return [].map.call(document.querySelectorAll('.npc.coghost b'), function (e) { return e.textContent; }).sort().join() === '1,2' || 'other ghosts'; } }
    ]
  });

  GXS.add({
    id: 'rv-zoom', name: 'Tile zoom: place a follower', ask: 'Is the zoomed tile and its spots clear?', seed: 8, when: booted,
    setup: function () {
      return table(8).then(function () {
        var g = UI.legal.filter(function (x) { return x.r === UI.rot; })[0] || UI.legal[0]; UI.rot = g.r; onGlow(g.x, g.y);
        return GXS.wait(function () { return G.step === 'fig' && myTurn('fig') && document.querySelector('#ov .fglow') && !UI.tw; }, 12000);
      }).then(function () { return idle(900); });
    },
    checks: [
      { kind: 'visible', sel: '#ov .fglow', name: 'follower spot' },
      { kind: 'fn', name: 'the new tile is zoomed (>= 140 px wide) and on screen', fn: function () { var t = $('#world .tl.last') || $('#world .tl:last-child'); if (!t) return 'no tile'; var r = t.getBoundingClientRect(); return (r.width >= 140 && r.left >= -2 && r.right <= innerWidth + 2) || 'tile ' + Math.round(r.width) + 'px wide, ' + Math.round(r.left) + '..' + Math.round(r.right); } },
      { kind: 'fn', name: 'every follower spot is >= 28 px and on screen', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#ov .fglow'), function (e) { var r = e.getBoundingClientRect(); if (!bad && (r.width < 28 || r.height < 28)) bad = 'spot ' + Math.round(r.width) + 'x' + Math.round(r.height); else if (!bad && !inView(e)) bad = 'spot off screen'; }); return !bad || bad; } },
      { kind: 'text', sel: '#status', re: /follower/i, name: 'top line', minPx: 12 },
      { kind: 'text', sel: '#hskip', re: /skip/i, name: 'Skip button' },
      skin,
      { kind: 'tap', sel: '#hskip', name: 'tap Skip ends the zoom step', state: function () { return G.step + ':' + G.turn; }, expect: function (a, b) { return a !== b || 'Skip did nothing'; } }
    ]
  });

  GXS.add({
    id: 'rv-help', name: 'Help: how this works', ask: 'Can you read the help cards?', seed: 9, when: booted, group: 'UI',
    setup: function () { return table(9).then(function () { GXH.rules(null); return GXS.wait(function () { return document.querySelector('.gxh-rules .gxh-card'); }, 5000); }).then(function () { return idle(400); }); },
    checks: [
      { kind: 'visible', sel: '.gxh-rules .gxh-card', name: 'help card' },
      { kind: 'text', sel: '.gxh-rules .gxh-rt', re: /\S/, name: 'card title' },
      { kind: 'text', sel: '.gxh-rules .gxh-rx', re: /\S/, name: 'card text' },
      { kind: 'visible', sel: '.gxh-rules .gxh-x', name: 'Close button' },
      { kind: 'tap', sel: '.gxh-rules .gxh-x', name: 'tap Close', state: function () { return !!document.querySelector('.gxh-rules'); }, expect: function (a, b) { return (a && !b) || 'help did not close'; } }
    ]
  });

  GXS.add({
    id: 'rv-buttons', name: 'Painted buttons keep their labels', ask: 'Are the buttons readable?', seed: 10, when: booted, group: 'Board',
    setup: function () { return table(10); },
    checks: [
      { kind: 'fn', name: 'every visible button label >= 12 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('button'), function (b) { if (bad || !GXS.vis(b) || !(b.textContent || '').trim()) return; var px = parseFloat(getComputedStyle(b).fontSize); if (px < 12) bad = '"' + b.textContent.trim().slice(0, 20) + '" ' + px + 'px'; }); return !bad || bad; } },
      skin
    ]
  });


  // painted art wired: every piece colour + the row and bubble-tail plates load; followers show in their seat colour, not stretched
  var ART = ['piece-meeple', 'piece-champ', 'piece-mason', 'piece-hog'].reduce(function (a, n) { return a.concat(['red', 'blue', 'yellow', 'green'].map(function (c) { return n + '-' + c; })); }, ['ui-row', 'ui-bubble-tail']);
  GXS.add({
    id: 'rv-art', name: 'Painted pieces, rows and bubble tail', ask: 'Are the pieces painted and coloured?', seed: 11, when: booted, group: 'UI',
    setup: function () { return table(11).then(function () { var d = document.createElement('div'); d.id = 'rvprobe'; d.style.cssText = 'position:fixed;left:-300px;top:0;visibility:hidden;pointer-events:none;opacity:0;z-index:-1'; d.innerHTML = '<div class="gxh-bub gxh-a-bottom"><i class="gxh-arr"></i></div><div class="menu"><button>x</button></div>'; document.body.appendChild(d); return Promise.all(ART.map(function (n) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i.naturalWidth > 0 ? '' : n); }; i.onerror = function () { r(n); }; i.src = 'media/' + n + '.webp'; }); })); }).then(function (a) { window.__artBad = a.filter(Boolean); }); },
    checks: [
      { kind: 'fn', name: 'all 18 painted files load', fn: function () { return !window.__artBad.length || 'did not load: ' + window.__artBad.join(', '); } },
      { kind: 'fn', name: 'menu rows are painted', fn: function () { return /ui-row/.test(getComputedStyle(document.querySelector('#rvprobe .menu button')).backgroundImage) || 'menu row not painted'; } },
      { kind: 'fn', name: 'coach bubble tail is painted', fn: function () { return /ui-bubble-tail/.test(getComputedStyle(document.querySelector('#rvprobe .gxh-arr')).backgroundImage) || 'tail not painted'; } },
      { kind: 'fn', name: 'painted followers loaded, not stretched', fn: function () { var bad = '', n = 0; [].forEach.call(document.querySelectorAll('img[src*="piece-"]'), function (e) { if (!GXS.vis(e)) return; n++; if (!e.naturalWidth) bad = bad || e.src; var r = e.getBoundingClientRect(); if (e.naturalWidth && r.width > 4 && getComputedStyle(e).objectFit === 'fill' && Math.abs(r.width / r.height - e.naturalWidth / e.naturalHeight) > 0.2) bad = bad || 'stretched ' + e.src; }); return (!bad && n > 0) || bad || 'no painted follower on the board'; } }
    ]
  });


  // UI-BAR rules 4-8 that the shared menu test cannot see (14 Oct 2026)
  var vis = function (e) { var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var lim = function () { return innerWidth >= 1024 ? 16 : 13; };
  var minFont = function (root) { var bad = ''; [].forEach.call(document.querySelectorAll(root + ' *'), function (e) { if (bad || e.children.length || !vis(e) || !/\S/.test(e.textContent)) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f > 0 && f < lim() - 0.01) bad = f + 'px "' + e.textContent.trim().slice(0, 14) + '" in ' + (e.id || e.className); }); return bad || true; };
  GXS.add({
    id: 'ui-bar', name: 'UI bar: top bar, one line, images', ask: 'Few buttons, one line, readable text?', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { try { GXH.setEnabled(true); GXH.reset(); } catch (e) { } return idle(900); }); },
    checks: [
      { kind: 'fn', name: 'rule 4: top bar has at most 5 buttons', fn: function () { var n = [].filter.call(document.querySelectorAll('#top button'), vis).length; return n <= 5 || n + ' buttons'; } },
      { kind: 'fn', name: 'rule 5: board line is 8 words or fewer', fn: function () { var t = ($('#status') || {}).textContent || ''; return words(t) <= 8 || words(t) + ' words'; } },
      { kind: 'fn', name: 'rule 5: coach tip is 8 words or fewer and not a repeat', fn: function () { var x = $('.gxh-tx'), t = $('.gxh-tt'); if (!x || !vis(x)) return true; var st = ($('#status').textContent || '').trim().toLowerCase(); return words(x.textContent) > 8 ? words(x.textContent) + ' words in tip' : (t && t.textContent.trim().toLowerCase() === st) ? 'tip title repeats the status line' : true; } },
      { kind: 'fn', name: 'rule 1: top bar, status and tip text at least 13/16 px', fn: function () { var a = minFont('#top'); if (a !== true) return a; var s = parseFloat(getComputedStyle($('#status')).fontSize); if (s < lim() - 0.01) return 'status ' + s + 'px'; return minFont('.gxh-bub'); } },
      { kind: 'fn', name: 'rule 8: wide screens zoom the valley (cells >= 120 px)', fn: function () { if (innerWidth < 1024) return true; var c = UI.view.s * 100; return c >= 120 || 'cell ' + Math.round(c) + 'px'; } },
      { kind: 'fn', name: 'rule 8: hand tray hugs its content on wide screens', fn: function () { if (innerWidth < 1024) return true; var h = $('#hand').getBoundingClientRect(); return h.width <= innerWidth * 0.5 || 'tray ' + Math.round(h.width) + 'px of ' + innerWidth; } },
      { kind: 'fn', name: 'rule 1: every text node on the board at least 13/16 px', fn: function () { return minFont('#main') === true ? minFont('#top') : minFont('#main'); } },
      { kind: 'fn', name: 'rule 8: images keep their natural aspect', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('img'), function (m) { if (bad || !vis(m) || !m.naturalWidth) return; var a = m.naturalWidth / m.naturalHeight, r = m.getBoundingClientRect(), b = r.width / r.height; if (Math.abs(a - b) / a > 0.15 && getComputedStyle(m).objectFit === 'fill') bad = m.src.split('/').pop() + ' ' + b.toFixed(2) + ' vs ' + a.toFixed(2); }); return bad || true; } }
    ]
  });
  GXS.add({
    id: 'ui-start', name: 'UI bar: start screen', ask: 'One big Play button, simple options?', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { showStart(); return idle(600); }); },
    checks: [
      { kind: 'fn', name: 'rule 7: exactly one big primary button', fn: function () { var n = [].filter.call(document.querySelectorAll('#modal .btn.big'), vis).length; return n === 1 || n + ' primary buttons'; } },
      { kind: 'fn', name: 'rule 7: no character roster', fn: function () { return ![].some.call(document.querySelectorAll('#modal .seat'), vis) || 'roster visible'; } },
      { kind: 'fn', name: 'rule 7: Continue only with a save', fn: function () { var c = $('#modal [data-a=cont]'); return (!!c === !!savedGame()) || 'Continue shown without a save'; } },
      { kind: 'fn', name: 'rule 1: start text at least 13/16 px', fn: function () { return minFont('#modal'); } },
      { kind: 'fn', name: 'rule 7: start card fits without scrolling', fn: function () { var m = $('#modal .card'); return m.scrollHeight - m.clientHeight <= 2 || 'start card scrolls'; } }
    ]
  });
  GXS.add({
    id: 'ui-menu', name: 'UI bar: menu drawer', ask: 'Do menu labels sit inside their art, readable?', seed: 5, when: booted,
    setup: function () {
      return table(5).then(function () { [].forEach.call(document.querySelectorAll('#world .glow'), function (g) { g.remove(); }); openMenu(); document.querySelector('#menu [data-gx-page=settings]').click(); window.__rowArt = []; var rows = [].slice.call(document.querySelectorAll('#menu button:not(.opt)')); return Promise.all(rows.map(function (b, i) { return new Promise(function (res) { var u = (/url\("?([^")]+)"?\)/.exec(getComputedStyle(b).backgroundImage) || [])[1]; if (!u) { window.__rowArt[i] = null; return res(); } var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext('2d'); x.drawImage(im, 0, 0); var d = x.getImageData(0, 0, c.width, c.height).data, l = c.width, r = 0; for (var yy = 0; yy < c.height; yy++) for (var xx = 0; xx < c.width; xx++) if (d[(yy * c.width + xx) * 4 + 3] > 40) { if (xx < l) l = xx; if (xx > r) r = xx; } window.__rowArt[i] = { l: l / c.width, r: (r + 1) / c.width }; res(); }; im.onerror = function () { window.__rowArt[i] = null; res(); }; im.src = u; }); })).then(function () { return idle(300); }); });
    },
    checks: [
      { kind: 'fn', name: 'rule 1: every text node in the drawer at least 13/16 px', fn: function () { return minFont('#menu'); } },
      { kind: 'fn', name: 'rule 2: each menu label sits inside its row art with 12 px inset', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#menu button:not(.opt)'), function (b, i) { var a = window.__rowArt[i]; if (bad || !a) return; var R = b.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(b); var t = rg.getBoundingClientRect(); var al = R.left + a.l * R.width, ar = R.left + a.r * R.width; if (t.left < al + 12 || t.right > ar - 12) bad = '"' + b.textContent.trim().slice(0, 14) + '" text ' + Math.round(t.left) + '-' + Math.round(t.right) + ' art ' + Math.round(al) + '-' + Math.round(ar); }); return bad || true; } },
      { kind: 'fn', name: 'rule 3: tips switches use the same button style as the start screen', fn: function () { var o = [].filter.call(document.querySelectorAll('#menu [data-gxh]'), vis); return (o.length && o.every(function (b) { return b.classList.contains('opt'); })) || 'tips chips are a different style'; } }
    ]
  });
})();
;(function () {
  if (!window.GXS) return;
  GXS.add({
    id: 'rv-boxes', name: 'Boxes and cards', ask: 'Is every box listed with its count?', seed: 12, group: 'UI', when: function () { return typeof BXP !== 'undefined' && typeof showStart === 'function'; },
    setup: function () { showStart(); document.querySelector('#modal [data-a="boxes"]').click(); },
    checks: [
      { kind: 'fn', name: 'only the known gaps', fn: function () { var m = BXP.missing(), want = ['Base box 112 of 117', 'Taverns and basilicas 32 of 33', 'Merchants and masons 56 of 57', 'Watch keeps and hostages 48 of 49', 'Shrines, sieges and blank tiles 10 of 12', 'Gliders 9 of 10', 'Royal messengers 14 of 15', 'River crossings by ferry 16 of 17', 'Buried silver-and-gold 25 of 26', 'The two spellcasters 10 of 11', 'Toll thieves 14 of 15'];
        var got = m.map(function (s) { return s.replace(/ tiles and pieces$/, ''); }); return got.join('; ') === want.join('; ') || got.join('; '); } },
      { kind: 'fn', name: 'a switch moves', fn: function () { BXP.open('x7'); var a = BXP.on('x7'); document.querySelector('#gxBoxes [data-bpsw="x7"]').click(); var b = BXP.on('x7'); document.querySelector('#gxBoxes [data-bpsw="x7"]').click(); return (a !== b && BXP.on('x7') === a) || 'switch stuck'; } },
      { kind: 'fn', name: 'the base box shows its real number', fn: function () { document.querySelector('#gxBoxes [data-bpbox="base"]').click(); var t = document.querySelector('#gxBoxes .bph').textContent; return /112 of 117/.test(t) || t; } },
      { kind: 'fn', name: 'every card has a picture and text', fn: function () { var bad = [], n = 0; document.querySelectorAll('#gxBoxes [data-bpbox]').forEach(function (x) { var id = x.getAttribute('data-bpbox'); document.querySelector('#gxBoxes [data-bpbox="' + id + '"]').click(); document.querySelectorAll('#gxBoxes .bpc').forEach(function (c) { n++; if (!c.querySelector('.bpp svg,.bpp img') || c.querySelector('.bpt').textContent.length < 20 || /undefined|NaN/.test(c.querySelector('.bpt').textContent)) bad.push(id + ' ' + c.getAttribute('data-bpcard')); }); }); document.querySelector('#gxBoxes [data-bpbox="base"]').click(); return (n > 100 && !bad.length) || n + ' cards, bad: ' + bad.slice(0, 5).join(', '); } },
      { kind: 'fn', name: 'a card opens big', fn: function () { document.querySelector('#gxBoxes [data-bpcard]').click(); return !!document.querySelector('#gxBoxes .bpbig') || 'no big card'; } }
    ]
  });
})();
