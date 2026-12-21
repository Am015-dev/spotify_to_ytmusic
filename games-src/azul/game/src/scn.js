// Sunglaze scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  // under the test runner (webdriver) the software 3D renderer would make every page crawl: the game falls back to its flat board, the dock and board-first layer are the same
  try { if (navigator.webdriver && GXS.on && !/[?&]gl=1/.test(location.search)) { var gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/i.test(String(t)) ? null : gc.apply(this, arguments); }; var ce = console.error; console.error = function (m) { if (/WebGLRenderer/.test(String(m))) return; return ce.apply(console, arguments); }; } } catch (e) { }
  var booted = function () { return typeof G !== 'undefined' && typeof beginGame === 'function' && typeof refresh === 'function' && typeof UI !== 'undefined' && typeof BF !== 'undefined' && typeof bfDraw === 'function'; };
  var $ = function (s) { return document.querySelector(s); };
  var idle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var words = function (t) { return String(t).trim().split(/\s+/).filter(Boolean).length; };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  var skin = { kind: 'fn', name: 'painted skin moves no box', fn: function () { if (typeof GXSK === 'undefined') return true; var a = GXSK.audit(); return !a.moved.length || a.moved.slice(0, 2).join(' | '); } };
  // a plain two-player game (you vs one computer), no menus or story card, tips off, waiting at YOUR first grab.
  // Phone: the board-first layer (#bf); wide screen: the 3D table with the side panel (the checks pick the right one).
  var ph = function () { return !!BF.on; };
  var pick = function (a, b) { return ph() ? a : b; };
  function table(seed) {
    try { GXH.setEnabled(false); } catch (e) { }
    try { GX.close(); } catch (e) { }
    UI.modal = null; UI.setup.np = 2; UI.setup.seats = ['human', 'ai']; AIDELAY = 60;
    beginGame(); UI.modal = null; refresh(); try { GXH.setEnabled(false); GXH.hide(); } catch (e) { }
    return GXS.wait(function () { return G && G.phase === 'offer' && G.cur === 0 && (BF.on ? $('.bf-k .bf-t') && !BF.busy : $('#dockbody .pk')); }, 20000).then(function () { return idle(1500); });
  }
  // the shared menu test's "board" surface (shell/gx-scenario.js): the play screen right after a game starts, tutorial tips on
  GXS.boardOpen = function () { if (!booted()) return; try { GXH.setEnabled(true); } catch (e) { } try { GX.close(); } catch (e) { } UI.modal = null; UI.setup.np = 2; UI.setup.seats = ['human', 'ai']; AIDELAY = 60; beginGame(); UI.modal = null; refresh(); try { GXH.setEnabled(true); } catch (e) { } return GXS.wait(function () { return G && G.phase === 'offer' && G.cur === 0 && (BF.on ? $('.bf-k .bf-t') && !BF.busy : $('#dockbody .pk')); }, 20000).then(function () { return idle(800); }); };
  var scoreOf = function (i) { return ph() ? GXS.num('[data-bfsc="' + i + '"]') : +([].slice.call($('#dockbody').textContent.match(/★(\d+)/g) || [])[i] || '').replace(/\D/g, ''); };

  GXS.add({
    id: 'sg-board', name: 'Start of game board', ask: 'Are the workshops and your rack clear?', seed: 5, when: booted,
    setup: function () { return table(5); },
    checks: [
      { kind: 'visible', get sel() { return pick('#bf', '#map2d'); }, name: 'board' },
      { kind: 'fn', name: 'board fills the screen', fn: function () { var r = $(pick('#bf', '#map2d')).getBoundingClientRect(), f = r.width * r.height / (innerWidth * innerHeight); return f > .5 || 'board only ' + Math.round(f * 100) + '% of the screen'; } },
      { kind: 'visible', get sel() { return pick('.bf-k .bf-t', '#dockbody .pk'); }, name: 'a tile to grab' },
      { kind: 'text', get sel() { return pick('.bf-say', '#dockt'); }, re: /\S/, name: 'top line' },
      { kind: 'fn', name: 'line asks for a colour while a colour fits', fn: function () { if (!ph() || G.cur !== 0 || UI.sel) return true; var t = $('.bf-say').textContent; return /tap a colour/.test(t) || 'line says "' + t + '"'; } },
      { kind: 'fn', name: 'line says nothing fits only when every rack is shut', fn: function () {
        if (!ph() || G.cur !== 0 || UI.sel) return true; var p = G.pl[0], keep = p.lines, tip = BF.tip; BF.tip = '';
        p.lines = [0, 1, 2, 3, 4].map(function (r) { return Array(r + 1).fill(r); }); var shut = bfHintHTML(BF.disp, p);
        p.lines[4] = []; var one = bfHintHTML(BF.disp, p); p.lines = keep; BF.tip = tip;
        return (/Nothing fits/.test(shut) && !/Nothing fits/.test(one)) || 'all shut: ' + /Nothing fits/.test(shut) + ', one open: ' + /Nothing fits/.test(one); } },
      { kind: 'visible', get sel() { return pick('.bf-me .bf-rack', '#dockbody'); }, name: 'your rack / the pick list' },
      { kind: 'fn', name: 'every workshop and your whole rack are on screen', fn: function () { if (!ph()) return true; var bad = ''; [].forEach.call(document.querySelectorAll('.bf-k, .bf-me'), function (e) { if (!bad && !inView(e)) bad = (e.className || 'item') + ' off screen'; }); return !bad || bad; } },
      { kind: 'eq', name: 'your score', a: function () { return scoreOf(0); }, b: function () { return G.pl[0].score; } },
      { kind: 'eq', name: 'rival score', a: function () { return scoreOf(1); }, b: function () { return G.pl[1].score; } },
      { kind: 'eq', name: 'tiles in the first workshop', a: function () { return ph() ? document.querySelectorAll('.bf-k[data-bfsrc="0"] .bf-t').length : [].filter.call(document.querySelectorAll('#dockbody .pk'), function (e) { return JSON.parse(e.dataset.pick).src === 0; }).reduce(function (n, e) { return n + +/\d+/.exec(e.getAttribute('aria-label'))[0]; }, 0); }, b: function () { return G.fac[0].length; } },
      { kind: 'fn', name: 'no line of text over 8 words on the board', fn: function () { if (!ph()) return true; var bad = ''; [].forEach.call(document.querySelectorAll('#bf *'), function (e) { if (e.children.length || !GXS.vis(e)) return; var t = (e.textContent || '').trim(); if (words(t) > 8) bad = bad || '"' + t.slice(0, 40) + '" (' + words(t) + ' words)'; }); return !bad || bad; } },
      skin,
      { kind: 'tap', get sel() { return pick('.bf-k[data-bfsrc="0"] .bf-t', '#dockbody .pk'); }, name: 'tap a tile', state: function () { return JSON.stringify([G.logN, G.cur, UI.sel]); }, expect: function (a, b) { return a !== b || 'the tile tap did nothing'; } }
    ]
  });

  GXS.add({
    id: 'sg-zoom', name: 'Board / tile list zoom', ask: 'Is the rival board readable?', seed: 6, when: booted,
    setup: function () { return table(6).then(function () { if (ph()) { BF.peek = 1; bfDraw(); } else GX.show('refd'); return idle(900); }); },
    checks: [
      { kind: 'visible', get sel() { return pick('.bf-peek', '#refd .gx-drawer-body'); }, name: 'zoomed board / list' },
      { kind: 'fn', name: 'rival name is readable (>= 14 px)', fn: function () { var e = $(pick('.bf-peek .bf-ph b', '#refd h2')); if (!e) return 'no title'; var px = parseFloat(getComputedStyle(e).fontSize); return (/\S/.test(e.textContent) && px >= 14) || 'font ' + px + 'px'; } },
      { kind: 'eq', name: 'rival score on the card', a: function () { return ph() ? GXS.num('.bf-peek .bf-ph span') : G.pl[1].score; }, b: function () { return G.pl[1].score; } },
      { kind: 'fn', name: 'every shown text >= 12 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll(pick('.bf-peek *', '#refd .gx-drawer-body *')), function (e) { if (e.children.length || !GXS.vis(e) || !(e.textContent || '').trim()) return; var px = parseFloat(getComputedStyle(e).fontSize); if (px < 12 && !bad) bad = '"' + e.textContent.trim().slice(0, 20) + '" ' + px + 'px'; }); return !bad || bad; } },
      { kind: 'fn', name: 'zoom is on screen', fn: function () { return inView($(pick('.bf-peek', '#refd'))) || 'zoom off screen'; } },
      skin,
      { kind: 'tap', get sel() { return pick('.bf-peek [data-bf=close]', '#refd .gx-x'); }, name: 'tap closes the zoom', state: function () { return ph() ? BF.peek : GX.open; }, expect: function (a, b) { return (a != null && b == null) || 'zoom did not close'; } }
    ]
  });

  GXS.add({
    id: 'sg-help', name: 'Help: how this works', ask: 'Can you read the help cards?', seed: 7, when: booted, group: 'UI',
    setup: function () { return table(7).then(function () { GXH.rules(null); return GXS.wait(function () { return document.querySelector('.gxh-rules .gxh-card'); }, 5000); }).then(function () { return idle(400); }); },
    checks: [
      { kind: 'visible', sel: '.gxh-rules .gxh-card', name: 'help card' },
      { kind: 'text', sel: '.gxh-rules .gxh-rt', re: /\S/, name: 'card title' },
      { kind: 'text', sel: '.gxh-rules .gxh-rx', re: /\S/, name: 'card text' },
      { kind: 'visible', sel: '.gxh-rules .gxh-x', name: 'Close button' },
      { kind: 'tap', sel: '.gxh-rules .gxh-x', name: 'tap Close', state: function () { return !!document.querySelector('.gxh-rules'); }, expect: function (a, b) { return (a && !b) || 'help did not close'; } }
    ]
  });

  GXS.add({
    id: 'sg-buttons', name: 'Painted buttons keep their labels', ask: 'Are the buttons readable?', seed: 8, when: booted, group: 'Board',
    setup: function () { return table(8); },
    checks: [
      { kind: 'fn', name: 'every visible button label >= 12 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('button'), function (b) { if (bad || !GXS.vis(b) || !(b.textContent || '').trim()) return; var px = parseFloat(getComputedStyle(b).fontSize); if (px < 12) bad = '"' + b.textContent.trim().slice(0, 20) + '" ' + px + 'px'; }); return !bad || bad; } },
      skin
    ]
  });

  // painted art wired: each plate is painted on the element, its skin switch is on, the element visible
  function art(name, sel, file, pseudo, cls) { return { kind: 'fn', name: name, fn: function () { var e = document.querySelector(sel); if (!e) return 'missing ' + sel; var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return 'not visible'; var c = getComputedStyle(e, pseudo || null); if ((c.backgroundImage + ' ' + c.borderImageSource).indexOf(file) < 0) return file + ' not painted'; if (cls && GXSK.classes().indexOf(cls) < 0) return cls + ' not loaded'; return true; } }; }
  GXS.add({
    id: 'sg-art', name: 'Painted art: rack trays, tail, rows', ask: 'Do the racks look like wooden trays?', seed: 5, sizes: 'phone', when: booted,
    setup: function () {
      return table(5).then(function () {
        var b = document.createElement('div'); b.className = 'gxh-bub on gxh-a-bottom'; b.id = 'arttail'; b.style.cssText = 'left:16px;top:70px';
        b.innerHTML = '<i class="gxh-arr"></i><div class="gxh-tx">Tap a colour</div>'; document.body.appendChild(b);
        var d = document.createElement('section'); d.className = 'gx-drawer'; d.id = 'artdrawer'; d.style.cssText = 'position:fixed;left:-300px;top:0;width:280px;visibility:hidden';
        d.innerHTML = '<div class="gx-row"><div class="gx-row-l">Sound</div><div class="gx-row-k"><button>On</button></div></div>'; document.body.appendChild(d);
        return idle(500);
      });
    },
    checks: [
      art('rack tray painted', '.bf-me .bf-rack:not(:has(>.bf-c.no))', 'ui-rack-frame-c', '::before', 'sk-rackf'),
      art('bubble tail painted', '#arttail .gxh-arr', 'ui-bubble-tail', null, 'sk-tail'),
      { kind: 'text', sel: '#arttail .gxh-tx', re: /colour/i, name: 'bubble text readable' },
      { kind: 'fn', name: 'settings row strip painted', fn: function () { var c = getComputedStyle(document.querySelector('#artdrawer .gx-row'), '::before'); return (c.borderImageSource.indexOf('ui-row-c') >= 0 && GXSK.classes().indexOf('sk-row') >= 0) || 'ui-row-c not painted'; } }
    ]
  });

  // UI-BAR rules 4-8 that the shared menu test cannot see (14 Oct 2026)
  var vis = function (e) { if (e.closest && e.closest('details:not([open])') && !e.matches('summary')) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var minFont = function (root, lim) { var bad = ''; [].forEach.call(document.querySelectorAll(root + ' *'), function (e) { if (bad || e.children.length || !vis(e) || !/\S/.test(e.textContent)) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f < lim - .01) bad = (e.className || e.tagName) + ' ' + f + 'px'; }); return bad || true; };
  var lim = function () { return innerWidth >= 1024 ? 16 : 13; };
  GXS.add({
    id: 'ui-bar', name: 'UI bar: top bar, dock, images', ask: 'Few buttons, one line, readable text?', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { return idle(300); }); },
    checks: [
      { kind: 'fn', name: 'rule 4: top bar has at most 5 buttons', fn: function () { var n = [].filter.call(document.querySelectorAll('.gx-bar button'), vis).length; return n <= 5 || n + ' buttons'; } },
      { kind: 'fn', name: 'rule 5: one instruction line of 8 words or fewer', fn: function () { if (ph()) return true; var t = (document.getElementById('dockt') || {}).textContent || ''; return words(t) <= 8 || 'dock line has ' + words(t) + ' words'; } },
      { kind: 'fn', name: 'rule 1: dock text at least 13/16 px', fn: function () { return ph() ? true : minFont('.gx-dock', lim()); } },
      { kind: 'fn', name: 'rule 6: dock has no empty parchment', fn: function () { if (ph()) return true; var d = $('.gx-dock'), b = $('#dockbody'); return d.scrollHeight - d.clientHeight <= 2 || 'dock overflows'; } },
      { kind: 'fn', name: 'rule 8: images keep their natural aspect', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('img'), function (m) { if (bad || !vis(m) || !m.naturalWidth) return; var a = m.naturalWidth / m.naturalHeight, b = m.clientWidth / m.clientHeight, cs = getComputedStyle(m).objectFit; if (cs === 'fill' && Math.abs(a / b - 1) > .04) bad = (m.src || '').slice(-30); }); return bad || true; } }
    ]
  });
  GXS.add({
    id: 'ui-start', name: 'UI bar: start screen', ask: 'One big Begin button, simple options?', seed: 5, when: booted,
    setup: function () { try { GX.close(); } catch (e) { } UI.modal = 'start'; render(); return idle(600); },
    checks: [
      { kind: 'fn', name: 'rule 7: exactly one primary button', fn: function () { var n = [].filter.call(document.querySelectorAll('#modal .bigb'), vis).length; return n === 1 || n + ' primary buttons'; } },
      { kind: 'fn', name: 'rule 7: no character roster', fn: function () { return ![].some.call(document.querySelectorAll('#modal .seat'), vis) || 'roster visible'; } },
      { kind: 'fn', name: 'rule 1: start text at least 13/16 px', fn: function () { return minFont('#modal', lim()); } },
      { kind: 'fn', name: 'rule 7: start fits without scrolling', fn: function () { var m = $('#modal .mbox'); return m.scrollHeight - m.clientHeight <= 2 || 'start card scrolls'; } }
    ]
  });

  // 3D board text (drawn into textures, invisible to DOM checks): on-screen pixel height and containment, computed from the layout scale (14 Oct 2026)
  GXS.add({
    id: 'ui-3d', name: 'UI bar: 3D board labels', ask: 'Can you read the board labels?', seed: 5, sizes: 'pc', when: booted,
    setup: function () { return table(5).then(function () { return idle(300); }); },
    checks: [
      { kind: 'fn', name: 'board labels at least 13/16 px on screen', fn: function () { var b = $('.gx-board'); if (!b || !b.clientWidth || typeof computeLayout !== 'function') return true; var sc = computeLayout(b.clientWidth, b.clientHeight).sc; var f = 1.09 * sc, px = LBLPX * f / 100, bag = 58 * 5.2 * f / 512, lm = innerWidth >= 1024 ? 16 : 13; return (px >= lm && bag >= lm) || 'board labels ' + px.toFixed(1) + 'px, sack label ' + bag.toFixed(1) + 'px at scale ' + sc.toFixed(1); } },
      { kind: 'fn', name: 'board labels stay inside the board', fn: function () { var c = document.createElement('canvas').getContext('2d'); c.font = 'italic 700 ' + LBLPX + 'px Georgia'; var X = function (v) { return (v + BW / 2) * 100; }; var r = X(.45) + c.measureText('unmarked mosaic').width, l = X(-5.8) + c.measureText('drying racks').width; return (r <= BW * 100 - 60 && l <= X(-.45)) || 'label runs out of its area (' + Math.round(r) + ' / ' + Math.round(l) + ')'; } },
      { kind: 'fn', name: 'no scoring note drawn on the boards', fn: function () { return !/extra tiles go|at the end:/.test(String(paintBoard)) || 'scoring note still in paintBoard'; } },
      { kind: 'fn', name: 'no mesh is missing the texture its siblings have', fn: function () { if (!V3.on || !V3.scene) return true; var g = {}; V3.scene.traverse(function (m) { if (!m.isMesh || !m.visible) return; [].concat(m.material).forEach(function (mt) { if (!mt || mt.type === 'ShaderMaterial') return; var k = m.geometry.type + '|' + mt.type; var o = g[k] = g[k] || { y: 0, n: 0 }; if (mt.map) o.y++; else o.n++; if (mt.map && mt.map.image && !(mt.map.image.width > 0)) o.f = 1; }); }); var bad = Object.keys(g).filter(function (k) { return g[k].f || (g[k].y > 3 && g[k].n > 0 && g[k].n < 2 && /^ExtrudeGeometry\|MeshPhysical/.test(k)); }); return !bad.length || 'texture missing: ' + bad.join(', '); } }
    ]
  });

  // the Guide controls, tapped for real through the Menu drawer (14 Oct 2026: "Guide does not work")
  GXS.add({
    id: 'sg-guide', name: 'Guide on, Lessons open', ask: 'Does Guide do something you can see?', seed: 5, sizes: 'pc', when: booted,
    setup: function () {
      return table(5).then(function () {
        UI.coach = false; render();
        GXS.click('[data-gx="menud"]'); return idle(500);
      }).then(function () { GXS.click('#coachbtn'); return idle(500); }).then(function () {
        window.__coachSeen = { coach: UI.coach, open: GX.open, label: $('#coachbtn').textContent, note: !!document.querySelector('.gx-dock .small, .coach') };
        GXS.click('[data-gx="menud"]'); return idle(400);
      }).then(function () { GXS.click('#tutbtn'); return GXS.wait(function () { var s = GXST.state(); return s && s.open && s.phase === 'picker'; }, 8000); }).then(function () { window.__lsn = { n: document.querySelectorAll('.gxst-pick').length, count: GXST.state().count }; GXST.close(); return idle(500); });
    },
    checks: [
      { kind: 'fn', name: 'Guide button turns the guide on and closes the Menu', fn: function () { var c = window.__coachSeen || {}; return (c.coach === true && c.open === null) || 'coach ' + c.coach + ', drawer ' + c.open; } },
      { kind: 'fn', name: 'Guide button says on/off', fn: function () { return /Guide: on/.test((window.__coachSeen || {}).label) || (window.__coachSeen || {}).label; } },
      { kind: 'fn', name: 'Lessons button opens the lesson list', fn: function () { var l = window.__lsn || {}; return (l.n >= 6 && l.n === l.count) || 'lesson list shows ' + l.n; } }
    ]
  });

  // ---- Journey stage end / start (shared card shell/gx-stage-end.js). Each one plays a real level, sets the final scores, lets the
  // game's own end-of-level code record and show the card.
  var jWait = function (sel) { return new Promise(function (r) { var t0 = Date.now(), k = setInterval(function () { var e = document.querySelector(sel); if ((e && GXS.vis(e)) || Date.now() - t0 > 9000) { clearInterval(k); r(); } }, 100); }); };
  var jFill = function (upto) { var st = questState(), T = QUEST.table(); for (var i = 0; i < T.length && T[i].id !== upto; i++) st.stars[T[i].id] = 3; };
  var jEnd = function (id, you, riv, prep) { return function () { try { localStorage.removeItem('sgz_quest1'); } catch (e) {} if (prep) prep(); questPlay(id); G.pl[0].score = you; for (var s = 1; s < G.np; s++) G.pl[s].score = riv; finish(); refresh(); return jWait('#gxse .gxse-acts'); }; };
  var jChecks = function (o) { return [
    { kind: 'visible', sel: '#gxse .gxse-card', name: 'the result card' },
    { kind: 'eq', name: 'lit stars = stars earned', a: function () { return document.querySelectorAll('#gxse .gxse-stars li.on').length; }, b: function () { return o.stars; } },
    { kind: 'text', sel: '#gxse .gxse-go', re: o.go, name: 'primary button' },
    { kind: 'fn', name: 'one primary button', fn: function () { var n = document.querySelectorAll('#gxse .gxse-go').length; return n === 1 || n + ' primary buttons'; } },
    { kind: 'fn', name: 'every unearned star says how to earn it', fn: function () { var bad = [].filter.call(document.querySelectorAll('#gxse .gxse-stars li.off'), function (li) { return !li.querySelector('small'); }); return !bad.length || bad.length + ' without a how'; } },
    { kind: 'fn', name: 'progress strip marks this level', fn: function () { return !!document.querySelector('#gxse .gxse-strip li.cur') || 'no current node'; } },
    { kind: 'fn', name: 'buttons >= 44px', fn: function () { var bad = [].filter.call(document.querySelectorAll('#gxse button'), function (b) { var r = b.getBoundingClientRect(); return r.height < 44; }); return !bad.length || bad.length + ' small'; } },
    { kind: 'fn', name: 'card fits the screen', fn: function () { return inView(document.querySelector('#gxse .gxse-card')) || 'card cut off'; } }
  ].concat(o.more || []); };
  GXS.add({ id: 'sg-jend-win1', name: 'Journey: level won with 1 star', ask: 'Do you see 1 star, why the others are dim, and a big Next level?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd('1-1', 12, 10), checks: jChecks({ stars: 1, go: /next level/i, more: [{ kind: 'tap', sel: '#gxse .gxse-go', name: 'Next level starts level 1-2 with its goal card', state: function () { return G.quest; }, expect: function (a, b) { return (b === '1-2' && !!document.querySelector('#gxse.gxse-start')) || 'now on ' + b; } }] }) });
  GXS.add({ id: 'sg-jend-win3', name: 'Journey: level won with 3 stars', ask: 'Do all 3 stars light up with a coin count-up?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd('1-1', 40, 10), checks: jChecks({ stars: 3, go: /next level/i }) });
  GXS.add({ id: 'sg-jend-lose', name: 'Journey: level lost', ask: 'Is Try again the big button, with a tip what to change?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd('1-3', 9, 20), checks: jChecks({ stars: 0, go: /try again/i, more: [{ kind: 'text', sel: '#gxse .gxse-hint', re: /\w{4}/, name: 'a tip what to change' }] }) });
  GXS.add({ id: 'sg-jend-locked', name: 'Journey: next level locked (boss gate)', ask: 'Does it say what opens the boss?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd('1-25', 30, 10, function () { jFill('1-25'); var st = questState(); for (var k in st.stars) if (/^1-/.test(k)) st.stars[k] = 1; }),
    checks: jChecks({ stars: 3, go: /journey map/i, more: [{ kind: 'text', sel: '#gxse .gxse-lock', re: /collect 70 stars/i, name: 'what unlocks the boss' }] }) });
  GXS.add({ id: 'sg-jend-last', name: 'Journey: last level beaten', ask: 'Does it say the journey is complete?', seed: 5, when: booted, group: 'Journey',
    setup: jEnd('8-B', 60, 10, function () { jFill('8-B'); }), checks: jChecks({ stars: 3, go: /journey map/i, more: [{ kind: 'text', sel: '#gxse .gxse-lock', re: /complete/i, name: 'journey complete line' }] }) });
  GXS.add({ id: 'sg-jstart', name: 'Journey: level start card', ask: 'Do you know the goal and the 3 stars before you play?', seed: 5, when: booted, group: 'Journey',
    setup: function () { try { localStorage.removeItem('sgz_quest1'); } catch (e) {} jFill('1-4'); questPlay('1-4', true); return jWait('#gxse .gxse-go'); },
    checks: [{ kind: 'text', sel: '#gxse .gxse-goal', re: /win/i, name: 'goal' }, { kind: 'eq', name: '3 stars listed', a: function () { return document.querySelectorAll('#gxse .gxse-stars li').length; }, b: function () { return 3; } },
      { kind: 'fn', name: 'card fits the screen', fn: function () { return inView(document.querySelector('#gxse .gxse-card')) || 'card cut off'; } },
      { kind: 'tap', sel: '#gxse .gxse-go', name: 'Play closes the card', state: function () { return GXSE.isOpen(); }, expect: function (a, b) { return (a && !b) || 'card still open'; } }] });
  GXS.add({ id: 'sg-jmap', name: 'Journey map: current level ringed, stars per level', ask: 'Can you see where you are and your stars?', seed: 5, when: booted, group: 'Journey',
    setup: function () { try { localStorage.removeItem('sgz_quest1'); } catch (e) {} var st = questState(); st.stars['1-1'] = 3; st.stars['1-2'] = 2; st.stars['1-3'] = 1; questOpen(); return jWait('#qx .qn.cur'); },
    checks: [{ kind: 'visible', sel: '#qx .qn.cur', name: 'current level ringed' }, { kind: 'eq', name: 'ringed level is 1-4', a: function () { return document.querySelector('#qx .qn.cur').dataset.v; }, b: function () { return '1-4'; } },
      { kind: 'eq', name: 'stars shown per level', a: function () { return document.querySelectorAll('#qx .qn.done .qs i.on').length; }, b: function () { return 6; } }] });
})();
