// Sands of Qamar scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof G !== 'undefined' && typeof beginGame === 'function' && typeof render === 'function' && typeof UI !== 'undefined' && typeof shownTotal === 'function' && typeof GX !== 'undefined'; };
  var $ = function (s) { return document.querySelector(s); };
  var idle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var words = function (t) { return String(t).trim().split(/\s+/).filter(Boolean).length; };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  var skin = { kind: 'fn', name: 'painted skin moves no box', fn: function () { if (typeof GXSK === 'undefined') return true; var a = GXSK.audit(); return !a.moved.length || a.moved.slice(0, 2).join(' | '); } };
  // a plain two-player game (you vs one computer), no menus, tips off, waiting at YOUR first bid
  function table(seed) {
    try { GXH.setEnabled(false); } catch (e) { }
    try { GX.close(); } catch (e) { }
    try { if (typeof JR !== 'undefined' && JR.on) jExit(); } catch (e) { }   // a Journey left open by the menu pass hides the bid track (Hadiya bids): play a plain game
    UI.modal = null; UI.setup.np = 2; UI.setup.seats = ['human', 'ai']; UI.setup.lv = ['normal', 'normal']; AIDELAY = 60;
    beginGame(); try { if (UI.modal === 'goal') { UI.modal = null; render(); schedule(); } } catch (e) { } try { GXH.setEnabled(false); GXH.hide(); } catch (e) { }
    return GXS.wait(function () { if (UI.modal && UI.modal !== 'over') { UI.modal = null; render(); schedule(); } return G && G.phase === 'bid' && $('#acts .sp-b.glow') && !UI.modal; }, 20000).then(function () { return idle(1200); });
  }

  GXS.boardOpen = function () { if (!booted()) return; return table(5).then(function () { try { GXH.reset(); GXH.setEnabled(true); GXH.phase(hlpPhase()); } catch (e) { } render(); }); };

  GXS.add({
    id: 'sq-board', name: 'Start of game board', ask: 'Is the bazaar clear and filled?', seed: 5, when: booted,
    setup: function () { return table(5); },
    checks: [
      { kind: 'visible', sel: '#grid', name: 'bazaar grid' },
      { kind: 'fn', name: 'board fills the screen', fn: function () { var r = $('#bd').getBoundingClientRect(), f = r.width * r.height / (innerWidth * innerHeight); return f > .5 || 'board only ' + Math.round(f * 100) + '% of the screen'; } },
      { kind: 'visible', sel: '#acts .sp-b.glow', name: 'first bid spot' },
      { kind: 'text', sel: '#acts .sp-b.glow', re: /\d/, name: 'bid label' },
      { kind: 'text', sel: '#line', re: /\S/, name: 'top line' },
      { kind: 'fn', name: 'every bid spot is on screen', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#acts .sp-b'), function (e) { if (!bad && !inView(e)) bad = 'bid spot ' + (e.getAttribute('aria-label') || '') + ' off screen'; }); return !bad || bad; } },
      { kind: 'eq', name: 'your score', a: function () { return GXS.num('.sch[data-seat="0"] .ss'); }, b: function () { return shownTotal(G.pl[0]); } },
      { kind: 'eq', name: 'rival score', a: function () { return GXS.num('.sch[data-seat="1"] .ss'); }, b: function () { return shownTotal(G.pl[1]); } },
      { kind: 'eq', name: 'your coins', a: function () { return GXS.num('.sch[data-seat="0"] .st:nth-child(1)'); }, b: function () { return G.pl[0].coins; } },
      { kind: 'eq', name: 'your camels', a: function () { return GXS.num('.sch[data-seat="0"] .st:nth-child(2)'); }, b: function () { return G.pl[0].camels; } },
      { kind: 'fn', name: 'no line of text over 8 words on the board', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#table *, #line, #seats *, #acts *'), function (e) { if (e.children.length || !GXS.vis(e)) return; var t = (e.textContent || '').trim(); if (words(t) > 8) bad = bad || '"' + t.slice(0, 40) + '" (' + words(t) + ' words)'; }); return !bad || bad; } },
      skin,
      { kind: 'tap', sel: '#acts .sp-b.glow', name: 'tap a bid spot', state: function () { return JSON.stringify([G.bids.length, G.phase, G.turn, G.bidQueue.length]); }, expect: function (a, b) { return a !== b || 'the bid did nothing'; } }
    ]
  });

  GXS.add({
    id: 'sq-uibar', name: 'UI bar: bar, line, panels, text sizes', ask: 'Is every screen clean and readable?', seed: 10, when: booted, group: 'UI',
    setup: function () { return table(10); },
    checks: [
      { kind: 'fn', name: 'top bar has at most 5 buttons', fn: function () { var n = [].filter.call(document.querySelectorAll('.gx-bar button'), GXS.vis).length; return n <= 5 || n + ' buttons'; } },
      { kind: 'fn', name: 'one instruction line of 8 words or fewer', fn: function () { var t = ($('#line') || {}).innerText || ''; return (words(t) > 0 && words(t) <= 8) || 'line: ' + t; } },
      { kind: 'fn', name: 'at most one primary button on the board', fn: function () { var n = [].filter.call(document.querySelectorAll('.btn.go'), GXS.vis).length; return n <= 1 || n + ' primary buttons'; } },
      { kind: 'fn', name: 'board text >= 13 px (16 px at >= 1024 wide)', fn: function () { var min = innerWidth >= 1024 ? 16 : 13, bad = ''; [].forEach.call(document.querySelectorAll('body *'), function (e) { if (bad || e.children.length || !e.textContent.trim() || !GXS.vis(e) || e.closest('.gx-drawer, svg') || /^Test:/.test(e.textContent.trim())) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f > 0 && f < min - .05) bad = (e.className || e.tagName) + ' ' + f + 'px "' + e.textContent.trim().slice(0, 12) + '"'; }); return !bad || bad; } },
      { kind: 'fn', name: 'no sideways scroll, no seat chip text cut', fn: function () { if (document.documentElement.scrollWidth > innerWidth + 1) return 'page scrolls sideways'; var bad = ''; [].forEach.call(document.querySelectorAll('.sch'), function (c) { if (c.scrollWidth > c.clientWidth + 2) bad = bad || 'seat chip ' + c.scrollWidth + '>' + c.clientWidth; }); return !bad || bad; } },
      { kind: 'fn', name: 'pictures keep their natural shape', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('img'), function (i) { if (bad || !GXS.vis(i) || !i.naturalWidth) return; var r = i.getBoundingClientRect(), q = (r.width / r.height) / (i.naturalWidth / i.naturalHeight); if (Math.abs(q - 1) > .08) bad = (i.className || 'img') + ' ' + q.toFixed(2); }); return !bad || bad; } },
      { kind: 'fn', name: 'diary, players and menu panels fit their content with text >= 13/16 px', fn: function () {
        var min = innerWidth >= 1024 ? 16 : 13, bad = '';
        ['logd', 'plrd', 'menud'].forEach(function (id) { if (bad) return; try { GX.show(id); } catch (e) { return; } var d = $('#' + id), b = d && d.querySelector('.gx-drawer-body'); if (!b) return;
          var last = b.lastElementChild; var empty = last ? b.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom : 0;
          if (id !== 'menud' && b.scrollHeight <= b.clientHeight && empty > 120) bad = id + ' has ' + Math.round(empty) + ' px empty space';
          [].forEach.call(d.querySelectorAll('*'), function (e) { if (bad || e.children.length || !e.textContent.trim() || !GXS.vis(e) || e.closest('svg')) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f > 0 && f < min - .05) bad = id + ': ' + f + 'px "' + e.textContent.trim().slice(0, 12) + '"'; });
          try { GX.close(); } catch (e) { } });
        return !bad || bad; } },
    ]
  });
  GXS.add({
    id: 'sq-zoom', name: 'Djinn card list', ask: 'Are the djinn cards readable?', seed: 6, when: booted,
    setup: function () { return table(6).then(function () { GX.show('djd'); try { renderDjPop(); } catch (e) { } return idle(900); }); },
    checks: [
      { kind: 'visible', sel: '#djd .card.dj', name: 'a djinn card' },
      { kind: 'text', sel: '#djd .card.dj h4', re: /\S/, name: 'djinn name', minPx: 14 },
      { kind: 'text', sel: '#djd .card.dj p', re: /\S/, name: 'djinn power text', minPx: 13 },
      { kind: 'fn', name: 'every shown text >= 12 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#djd .gx-drawer-body *'), function (e) { if (e.children.length || !GXS.vis(e) || !(e.textContent || '').trim()) return; var px = parseFloat(getComputedStyle(e).fontSize); if (px < 12 && !bad) bad = '"' + e.textContent.trim().slice(0, 20) + '" ' + px + 'px'; }); return !bad || bad; } },
      { kind: 'fn', name: 'drawer is on screen', fn: function () { return inView($('#djd')) || 'drawer off screen'; } },
      skin,
      { kind: 'tap', sel: '#djd .gx-x', name: 'tap closes the drawer', state: function () { return GX.open === 'djd'; }, expect: function (a, b) { return (a && !b) || 'drawer did not close'; } }
    ]
  });

GXS.add({
    id: 'sq-feel', name: 'Plates, words and no overlap on the painted board', ask: 'Can you read the numbers on the tiles and the seat counters?', seed: 5, when: booted, group: 'Board',
    setup: function () { return table(5); },
    checks: [
      { kind: 'visible', sel: '#trk', name: 'turn tracker' },
      { kind: 'text', sel: '#trk', re: /Round \d/, name: 'tracker shows the round' },
      { kind: 'fn', name: 'tile cost badges are at least 14 px with a plate', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#grid .tile .tv'), function (e) { if (bad) return; var cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (parseFloat(cs.fontSize) < 14) bad = 'badge font ' + cs.fontSize; else if (r.height < 20) bad = 'badge only ' + Math.round(r.height) + ' px high'; else if (cs.backgroundColor === 'rgba(0, 0, 0, 0)') bad = 'badge has no plate'; }); return !bad || bad; } },
      { kind: 'fn', name: 'seat counters say coins and camels', fn: function () { var t = $('.sch[data-seat="0"]').innerText; return (/coins/.test(t) && /camels/.test(t)) || 'seat chip: ' + t.replace(/\n/g, ' '); } },
      { kind: 'fn', name: 'seat counters name the people', fn: function () { var e = $('.sch[data-seat="0"] .s4'); return (e && /People/.test(e.textContent)) || 'no People count in the seat chip'; } },
      { kind: 'fn', name: 'the title is not cut off', fn: function () { var h = $('.gx-bar h1'); return h.scrollWidth <= h.clientWidth + 1 || 'title cut: ' + h.scrollWidth + ' > ' + h.clientWidth; } },
      { kind: 'fn', name: 'a score toast never covers the instruction line', fn: function () { var l = $('#line').getBoundingClientRect(), bad = ''; [].forEach.call(document.querySelectorAll('.plpop'), function (p) { var r = p.getBoundingClientRect(); if (r.top < l.bottom && r.bottom > l.top && r.left < l.right && r.right > l.left) bad = 'toast over the line'; }); return !bad || bad; } },
      { kind: 'fn', name: 'no tile is see-through', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#grid .tile'), function (e) { if (!bad && parseFloat(getComputedStyle(e).opacity) < 1) bad = 'a tile has opacity ' + getComputedStyle(e).opacity; }); return !bad || bad; } },
    ] });
  GXS.add({
    id: 'sq-take', name: 'Buying two goods: the finger moves on to the next card', ask: 'Does the hint stop pointing at a card you already picked?', seed: 5, when: booted, group: 'Board',
    setup: function () { return table(5); },
    checks: [
      { kind: 'fn', name: 'hint for "take [1,4]" points at card 1, then card 4, then the buy button', fn: function () { var m = { act: 'tile', take: [1, 4] }, keep = UI.mkSel; UI.mkSel = []; var a = fingerEl(m); UI.mkSel = [1]; var b = fingerEl(m); UI.mkSel = [1, 4]; var c = fingerEl(m); UI.mkSel = keep; return (a && a.dataset.mk === '1' && b && b.dataset.mk === '4' && !(c && c.dataset && c.dataset.mk)) || 'hint did not advance: ' + [a, b, c].map(function (e) { return e ? (e.dataset.mk || e.className) : 'null'; }).join(','); } },
    ] });
    GXS.add({
    id: 'sq-chips', name: 'Bid chips and score chips', ask: 'Are the bid numbers big enough?', seed: 7, when: booted, group: 'Board',
    setup: function () { return table(7); },
    checks: [
      { kind: 'text', sel: '#acts .sp-b.glow', re: /\d/, name: 'bid chip number', minPx: 13 },
      { kind: 'fn', name: 'every bid chip number >= 13 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#acts .sp-b'), function (e) { if (bad || !GXS.vis(e)) return; var px = parseFloat(getComputedStyle(e).fontSize); if (px < 13) bad = 'bid chip font ' + px + ' px'; }); return !bad || bad; } },
      { kind: 'visible', sel: '.sch[data-seat="0"] .ss', name: 'your score chip' },
      { kind: 'eq', name: 'your score', a: function () { return GXS.num('.sch[data-seat="0"] .ss'); }, b: function () { return shownTotal(G.pl[0]); } },
      skin
    ]
  });

  GXS.add({
    id: 'sq-help', name: 'Rules cards', ask: 'Can you read the rules card?', seed: 8, when: booted, group: 'UI',
    setup: function () { return table(8).then(function () { GXH.rules(); return GXS.wait(function () { return $('.gxh-card'); }, 5000); }).then(function () { return idle(400); }); },
    checks: [
      { kind: 'visible', sel: '.gxh-card', name: 'rules card' },
      { kind: 'text', sel: '.gxh-rt', re: /\S/, name: 'card title' },
      { kind: 'text', sel: '.gxh-rx', re: /\S/, name: 'card text' },
      { kind: 'tap', sel: '.gxh-x', name: 'tap Close', state: function () { return !!$('.gxh-card'); }, expect: function (a, b) { return (a === true && b === false) || 'close the card'; } }
    ]
  });
  // the result screen: win and lose are both reachable and readable (the game is ended directly: the leader gets 200 coins)
  function ending(seed, win) {
    return table(seed).then(function () { G.pl[win ? 0 : 1].coins += 200; finish(); render(); return GXS.wait(function () { return UI.modal === 'over' && $('#modal .mbox.over'); }, 8000); }).then(function () { return idle(500); });
  }
  [['end-win', true, /You win/], ['end-lose', false, /You lose/]].forEach(function (e) {
    GXS.add({
      id: e[0], name: e[1] ? 'Result screen: you win' : 'Result screen: you lose', ask: 'Is the result clear and readable?', seed: 11, when: booted, group: 'UI',
      setup: function () { return ending(11, e[1]); },
      checks: [
        { kind: 'visible', sel: '#modal .mbox.over', name: 'result box' },
        { kind: 'text', sel: '#modal .mbox.over h2', re: e[2], name: 'headline says who won' },
        { kind: 'fn', name: 'result box fits the screen', fn: function () { return inView($('#modal .mbox.over')) || 'result box off screen'; } },
        { kind: 'fn', name: 'both scores are listed', fn: function () { var t = $('#modal .mbox.over').textContent; return G.pl.every(function (p) { return t.indexOf(String(scoreOf(p).total)) >= 0; }) || 'a total is missing'; } },
        { kind: 'fn', name: 'result text at least 13 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#modal .mbox.over *'), function (x) { if (!bad && !x.children.length && GXS.vis(x) && x.textContent.trim() && parseFloat(getComputedStyle(x).fontSize) < 13) bad = '"' + x.textContent.trim().slice(0, 20) + '" ' + getComputedStyle(x).fontSize; }); return !bad || bad; } },
        { kind: 'visible', sel: '#modal [data-ui="again"]', name: 'Play again button' },
        { kind: 'tap', sel: '#modal [data-ui="again"]', name: 'tap Play again', state: function () { return UI.modal; }, expect: function (a, b) { return a !== b || 'Play again did nothing'; } }
      ]
    });
  });
  // painted plates/glyphs/badges: every wired file loaded, applied to its element, and not stretched out of shape
  var ART = [ // [selector, pseudo, file, max stretch]
    ['.tile.blue', '::after', 'ui-tile-frame-blue', 0], ['.tile:not(.blue)', '::after', 'ui-tile-frame-red', 0],
    ['.tile .tv', '::before', 'ui-badge-gold', 1.6], ['.dcard:not(.th) .dv', '::before', 'ui-badge-cream', 1.6],
    ['.sch .sti', '', 'icon-star', 0], ['.mcard:not(.empty)', '', 'ui-goods-card', 0]
  ];
  var PROBE = [ // transient pieces: built as a probe so their CSS is tested without waiting for the moment
    ['<div class="card dj"><h4>Djinn</h4></div>', '.card.dj h4', '', 'ui-djinn-bar', 0], ['<div id="summon"><b>Name</b></div>', '#summon b', '', 'ui-ribbon', 0],
    ['<div class="stat"><b class="nm">Ann</b></div>', '.stat .nm', '', 'ui-nameplate', 0], ['<div class="gxh-bub gxh-a-bottom"><i class="gxh-arr"></i></div>', '.gxh-arr', '', 'ui-bubble-tail', 0],
    ['<div id="finger"><svg></svg></div>', '#finger', '', 'ui-finger', 0]
  ];
  var GLYPH = ['village', 'sacred', 'oasis', 'small', 'large', 'workshop', 'exchange', 'city', 'lake'];
  function bg(sel, ps) { var e = $(sel); if (!e) return null; var cs = getComputedStyle(e, ps || null); return { e: e, s: cs.backgroundImage + ' ' + cs.borderImageSource + ' ' + cs.getPropertyValue('--gl'), cs: cs }; }
  function loaded(f) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i.naturalWidth > 0 && i); }; i.onerror = function () { r(false); }; i.src = 'media/' + f + '.webp'; }); }
  var artOut = null;
  GXS.add({
    id: 'sq-art', name: 'Painted plates and glyphs', ask: 'Are the painted pieces sharp and in place?', seed: 9, when: booted, group: 'Art',
    setup: function () {
      return table(9).then(function () {
        var h = document.createElement('div'); h.id = 'artprobe'; h.style.cssText = 'position:fixed;left:-999px;top:0;width:200px;visibility:hidden';   /* hidden: the fixed #summon probe must never show 'Name' on the board */ h.innerHTML = PROBE.map(function (p) { return p[0]; }).join(''); document.body.appendChild(h);
        var files = ART.map(function (a) { return a[2]; }).concat(PROBE.map(function (p) { return p[3]; }), GLYPH.map(function (k) { return 'glyph-' + k; }), Object.keys(ITEMS).map(function (k) { return 'item-' + k; }), ['ui-trophy']);
        return Promise.all(files.map(loaded)).then(function (r) { artOut = {}; files.forEach(function (f, i) { artOut[f] = r[i]; }); return idle(300); });
      });
    },
    checks: [
      { kind: 'fn', name: 'painted layer is on', fn: function () { return document.documentElement.classList.contains('sk-pl') || 'html.sk-pl missing'; } },
      { kind: 'fn', name: 'every wired file loads (naturalWidth > 0)', fn: function () { var bad = Object.keys(artOut).filter(function (f) { return !artOut[f]; }); return !bad.length || 'not loaded: ' + bad.join(', '); } },
      { kind: 'fn', name: 'plates, badges, frames use their painting', fn: function () {
        var bad = ''; ART.forEach(function (a) { var b = bg(a[0], a[1]); if (!b) { bad = bad || 'no element ' + a[0]; return; } if (b.s.indexOf(a[2] + '.webp') < 0) bad = bad || a[0] + a[1] + ' lacks ' + a[2]; });
        return !bad || bad; } },
      { kind: 'fn', name: 'every tile kind has its glyph medallion', fn: function () {
        var bad = ''; [].forEach.call(document.querySelectorAll('.tile'), function (t) { var k = (t.className.match(/k-(\w+)/) || [])[1]; var s = getComputedStyle(t, '::before').backgroundImage; if (k && GLYPH.indexOf(k) >= 0 && s.indexOf('glyph-' + k + '.webp') < 0) bad = bad || 'tile ' + k + ' has no glyph'; });
        return !bad || bad; } },
      { kind: 'fn', name: 'transient pieces (djinn bar, ribbon, name plate, bubble tail, finger) are painted', fn: function () {
        var bad = ''; PROBE.forEach(function (p) { var b = bg(p[1], p[2]); if (!b || b.s.indexOf(p[3] + '.webp') < 0) bad = bad || p[1] + ' lacks ' + p[3]; }); return !bad || bad; } },
      { kind: 'fn', name: 'item and trophy pictures replace the emoji', fn: function () { return (itemIc('lamp').indexOf('item-lamp.webp') > 0 && pIc('ui-trophy.webp', 'x').indexOf('ui-trophy.webp') > 0) || 'emoji still shown'; } },
      { kind: 'fn', name: 'plates are not stretched out of shape', fn: function () {
        var bad = ''; ART.forEach(function (a) { if (!a[3]) return; var e = $(a[0]); if (!e) return; var r = e.getBoundingClientRect(), i = artOut[a[2]]; if (!i || !r.width || !r.height) return; var q = (r.width / r.height) / (i.naturalWidth / i.naturalHeight); if (q > a[3] || q < 1 / a[3]) bad = bad || a[0] + ' stretched x' + q.toFixed(2); });
        return !bad || bad; } },
      { kind: 'fn', name: 'labels on the art stay readable (>= 11 px)', fn: function () { var bad = ''; ['.sch .sn', '.tile .tn', '.tile .tv', '.dcard b'].forEach(function (s) { var e = $(s); if (e && parseFloat(getComputedStyle(e).fontSize) < 11 && !bad) bad = s + ' ' + getComputedStyle(e).fontSize; }); return !bad || bad; } },
      skin
    ]
  });

  // ---- Journey stage end / start (shared card shell/gx-stage-end.js): play a real stage, set the purses, let the game end and record it
  var jWait = function (sel) { return new Promise(function (r) { var t0 = Date.now(), k = setInterval(function () { var e = document.querySelector(sel); if ((e && GXS.vis(e)) || Date.now() - t0 > 9000) { clearInterval(k); r(); } }, 100); }); };
  var jEnd = function (id, you, riv, prep) { return function () { try { GXH.setEnabled(false); GXH.hide(); } catch (e) { } if (prep) prep(); jPlay(id); GXSE.close(); UI.modal = null; G.pl[0].coins = you; for (var s = 1; s < G.np; s++) G.pl[s].coins = riv; finish(); render(); return jWait('#gxse .gxse-acts'); }; };
  var jChecks = function (o) { return [
    { kind: 'visible', sel: '#gxse .gxse-card', name: 'the result card' },
    { kind: 'eq', name: 'lit stars = stars earned', a: function () { return document.querySelectorAll('#gxse .gxse-stars li.on').length; }, b: function () { return o.stars; } },
    { kind: 'eq', name: 'stars saved = stars shown', a: function () { return (jS().stars[JR.st.id] || 0) >= o.stars; }, b: function () { return true; } },
    { kind: 'text', sel: '#gxse .gxse-go', re: o.go, name: 'primary button' },
    { kind: 'fn', name: 'one primary button', fn: function () { var n = document.querySelectorAll('#gxse .gxse-go').length; return n === 1 || n + ' primary buttons'; } },
    { kind: 'fn', name: 'every unearned star says how to earn it', fn: function () { var bad = [].filter.call(document.querySelectorAll('#gxse .gxse-stars li.off'), function (li) { return !li.querySelector('small'); }); return !bad.length || bad.length + ' without a how'; } },
    { kind: 'fn', name: 'progress strip marks this stage', fn: function () { return !!document.querySelector('#gxse .gxse-strip li.cur') || 'no current node'; } },
    { kind: 'fn', name: 'no old end window behind', fn: function () { var m = document.getElementById('modal'); return !m || m.hidden || !GXS.vis(m) || 'old window visible'; } },
    { kind: 'fn', name: 'card fits the screen', fn: function () { return inView(document.querySelector('#gxse .gxse-card')) || 'card cut off'; } }
  ].concat(o.more || []); };
  GXS.add({ id: 'sq-jend-win1', name: 'Journey: stage cleared with 1 star', ask: 'Do you see 1 star, how to earn the others, and a big Next stage?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd(1, 60, 55), checks: jChecks({ stars: 1, go: /next stage/i, more: [{ kind: 'tap', sel: '#gxse .gxse-go', name: 'Next stage starts stage 2 with its goal card', state: function () { return JR.st && JR.st.id; }, expect: function (a, b) { return (b === 2 && !!document.querySelector('#gxse.gxse-start')) || 'now on ' + b; } }] }) });
  GXS.add({ id: 'sq-jend-win3', name: 'Journey: stage cleared with 3 stars', ask: 'Do all 3 stars light up?', seed: 5, when: booted, group: 'Journey', setup: jEnd(1, 100, 40), checks: jChecks({ stars: 3, go: /next stage/i }) });
  GXS.add({ id: 'sq-jend-lose', name: 'Journey: stage lost', ask: 'Is Try again the big button, with a tip?', seed: 5, when: booted, group: 'Journey', setup: jEnd(3, 30, 60, function () { var s = jS(); s.stars[1] = s.stars[2] = 1; }),
    checks: jChecks({ stars: 0, go: /try again/i, more: [{ kind: 'text', sel: '#gxse .gxse-hint', re: /\w{4}/, name: 'a tip what to change' }] }) });
  GXS.add({ id: 'sq-jend-locked', name: 'Journey: won but missed the goal (next stage stays locked)', ask: 'Does it say the goal was missed?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd(6, 100, 50, function () { var s = jS(); for (var i = 1; i < 6; i++) s.stars[i] = 1; }), checks: jChecks({ stars: 0, go: /try again/i, more: [{ kind: 'text', sel: '#gxse .gxse-hint', re: /missed the goal/i, name: 'goal missed, what to reach' }] }) });
  GXS.add({ id: 'sq-jend-last', name: 'Journey: last stage beaten', ask: 'Does it say the journey is complete?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd(112, 150, 0, function () { var s = jS(); for (var i = 1; i < 112; i++) s.stars[i] = 3; }), checks: jChecks({ stars: 3, go: /journey map/i, more: [{ kind: 'text', sel: '#gxse .gxse-lock', re: /complete/i, name: 'journey complete line' }] }) });
  GXS.add({ id: 'sq-jstart', name: 'Journey: stage start card', ask: 'Do you know the goal and the 3 stars before you play?', seed: 5, when: booted, group: 'Journey',
    setup: function () { try { GXH.setEnabled(false); GXH.hide(); } catch (e) { } var s = jS(); for (var i = 1; i < 6; i++) s.stars[i] = 2; jPlay(6); return jWait('#gxse .gxse-go'); },
    checks: [{ kind: 'text', sel: '#gxse .gxse-goal', re: /120/, name: 'goal' }, { kind: 'eq', name: '3 stars listed', a: function () { return document.querySelectorAll('#gxse .gxse-stars li').length; }, b: function () { return 3; } },
      { kind: 'fn', name: 'card fits the screen', fn: function () { return inView(document.querySelector('#gxse .gxse-card')) || 'card cut off'; } },
      { kind: 'tap', sel: '#gxse .gxse-go', name: 'Start closes the card and the game waits for you', state: function () { return GXSE.isOpen() + '|' + UI.modal; }, expect: function (a, b) { return b === 'false|null' || 'now ' + b; } }] });
})();
