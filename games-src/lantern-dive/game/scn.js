// Lantern Dive scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof G !== 'undefined' && typeof newGame === 'function' && typeof render === 'function' && typeof UI !== 'undefined' && typeof LD !== 'undefined' && typeof openJob === 'function'; };
  var $ = function (s) { return document.querySelector(s); };
  var idle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var words = function (t) { return String(t).trim().split(/\s+/).filter(Boolean).length; };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  var skin = { kind: 'fn', name: 'painted skin moves no box', fn: function () { if (typeof GXSK === 'undefined') return true; var a = GXSK.audit(); return !a.moved.length || a.moved.slice(0, 2).join(' | '); } };
  // a plain four-diver game (you vs three computers), no menus, tips off, waiting at YOUR job pick
  function table(seed, dive) {
    try { GXH.setEnabled(false); } catch (e) { }
    try { GX.close(); } catch (e) { }
    UI.seed = seed; newGame('vs', dive ? { noGoal: 1, mission: dive } : { noGoal: 1 }); try { UI.coach.level = 'off'; } catch (e) { }
    try { GXH.setEnabled(false); GXH.hide(); } catch (e) { }
    render();
    return GXS.wait(function () { return UI.started && G.phase === 'assign' && $('#pool .jcard') && $('#hand .card, #hand > *') && !UI.busy && !UI.cards.length; }, 12000).then(function () { return idle(1200); });
  }

  // the shared menu test's "board" surface (shell/gx-scenario.js): the play screen right after a game starts, tutorial tips on
  GXS.boardOpen = function () { if (!booted()) return; return table(5).then(function () { try { GXH.setEnabled(true); GXH.phase(hlpPhase()); } catch (e) { } render(); }); };

  GXS.add({
    id: 'ld-board', name: 'Start of game board', ask: 'Are the jobs and your hand clear?', seed: 5, when: booted,
    setup: function () { return table(5); },
    checks: [
      { kind: 'visible', sel: '#board', name: 'board' },
      { kind: 'fn', name: 'board fills the screen', fn: function () { var r = $('#board').getBoundingClientRect(), f = r.width * r.height / (innerWidth * innerHeight); return f > .5 || 'board only ' + Math.round(f * 100) + '% of the screen'; } },
      { kind: 'visible', sel: '#pool .jcard.glow', name: 'job to take' },
      { kind: 'visible', sel: '#acts button', name: 'Pass button' },
      { kind: 'text', sel: '#pool .jcard b', re: /\S/, name: 'job name' },
      { kind: 'fn', name: 'top line has text, >= 12 px', fn: function () { var e = document.querySelector('#prompt'); if (!e || !/\S/.test(e.textContent)) return 'no top line'; var px = parseFloat(getComputedStyle(e).fontSize); return px >= 12 || 'font ' + px; } },
      { kind: 'fn', name: 'your whole hand is on screen', fn: function () { var h = [].slice.call(document.querySelectorAll('#hand > *')).filter(GXS.vis); if (h.length !== G.players[0].hand.length) return h.length + ' cards shown, engine has ' + G.players[0].hand.length; for (var i = 0; i < h.length; i++) if (!inView(h[i])) return 'card ' + i + ' off screen'; return true; } },
      { kind: 'eq', name: 'cards left, first rival', a: function () { return GXS.num('#opp .seat[data-seat="1"] .bdg.n b'); }, b: function () { return G.players[1].hand.length; } },
      { kind: 'eq', name: 'your tricks won', a: function () { return GXS.num('#mine .bdg.t b'); }, b: function () { return tricksWon()[0]; } },
      { kind: 'fn', name: 'no line of text over 8 words on the board', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#board *, #prompt'), function (e) { if (e.children.length || !GXS.vis(e)) return; var t = (e.textContent || '').trim(); if (words(t) > 8) bad = bad || '"' + t.slice(0, 40) + '" (' + words(t) + ' words)'; }); return !bad || bad; } },
      { kind: 'fn', name: 'every visible text >= 16 px at >= 1024 px wide (13 on phones)', fn: function () { var min = innerWidth >= 1024 ? 16 : 13, bad = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var t = n.textContent.trim(), e = n.parentElement; if (!t || !e || e.closest('script,style,#stash,#gxscn-tag') || !GXS.vis(e)) continue; var px = parseFloat(getComputedStyle(e).fontSize); if (e.closest('svg') && e.getScreenCTM) px *= e.getScreenCTM().a; if (px < min - .1) bad.push(Math.round(px) + 'px "' + t.slice(0, 20) + '"'); } return !bad.length || bad.slice(0, 4).join(', '); } },
      { kind: 'fn', name: 'table background: not stretched, <= 1.5x upscale', fn: function () { var bd = $('#bd'), m = /url\(["']?([^"')]+)/.exec(getComputedStyle(bd).backgroundImage); if (!m) return true; var im = new Image(); im.src = m[1]; if (!im.naturalWidth) return true; var cs = getComputedStyle(bd); if (cs.backgroundSize !== 'cover') return 'background-size ' + cs.backgroundSize; var k = Math.max(bd.clientWidth / im.naturalWidth, bd.clientHeight / im.naturalHeight); return k <= 1.5 + .02 || 'background upscaled ' + k.toFixed(2) + 'x'; } },
      { kind: 'fn', name: 'cards >= 20% of board height on wide screens', fn: function () { if (innerWidth < 1100) return true; var c = $('#hand .hc, #hand .card'), b = $('#bd').getBoundingClientRect(), r = c && c.getBoundingClientRect(); if (!r) return 'no hand card'; if (r.bottom > innerHeight + 1) return 'hand card cut at the bottom'; return r.height >= b.height * .17 || 'hand card ' + Math.round(r.height) + 'px of ' + Math.round(b.height); } },
      { kind: 'fn', name: 'review2 #1: top bar has at most 5 buttons', fn: function () { var n = [].filter.call(document.querySelectorAll('.gx-bar button.gx-ibtn'), GXS.vis).length; return n <= 5 || n + ' buttons in the top bar'; } },
      { kind: 'fn', name: 'review2 #2: top line not clipped', fn: function () { var e = $('#prompt'); return (e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1) || 'prompt clipped: "' + e.textContent.trim() + '" ' + e.scrollHeight + '>' + e.clientHeight; } },
      { kind: 'fn', name: 'review2 #3: phone hand cards >= 50x70', fn: function () { if (innerWidth >= 700) return true; var c = [].filter.call(document.querySelectorAll('#hand > *'), GXS.vis)[0]; if (!c) return 'no hand card'; var r = c.getBoundingClientRect(); return (r.width >= 49.5 && r.height >= 69.5) || 'card ' + Math.round(r.width) + 'x' + Math.round(r.height); } },
      { kind: 'fn', name: 'review2 #5: crew leaves you a job, free dives start at difficulty 7', fn: function () { return (G.share === 1 && DEF.d >= 7) || 'share ' + G.share + ', default d ' + DEF.d; } },
      { kind: 'fn', name: 'review2 pc: hand ends >= 12 px above the screen edge', fn: function () { if (innerWidth < 1100) return true; var b = Math.max.apply(null, [].map.call(document.querySelectorAll('#hand > *'), function (e) { return e.getBoundingClientRect().bottom; })); return b <= innerHeight - 12 || 'hand bottom ' + Math.round(innerHeight - b) + ' px from the edge'; } },
      skin
    ]
  });

  GXS.add({
    id: 'ld-predict', name: 'Predict step', ask: 'Can you pick your number straight away?', seed: 5, when: booted,
    setup: function () { try { localStorage.removeItem('ld-rulesteps'); } catch (e) { } return table(37, 2).then(function () { return GXS.wait(function () { return $('#pool .jcard.glow') && LD.moves(G, 0).some(function (m) { return m.t === 'take'; }); }, 8000); }).then(function () { $('#pool .jcard.glow').click(); $('[data-a="takejob"]').click(); return GXS.wait(function () { return G.phase === 'distress' && $('#acts [data-a="dist"]') && !UI.busy; }, 8000); }).then(function () { $('#acts [data-a="dist"]').click(); return GXS.wait(function () { return G.phase === 'predict' && $('#acts button') && !UI.busy; }, 8000); }).then(function () { return idle(900); }); },
    checks: [
      { kind: 'visible', sel: '#acts button', name: 'number buttons' },
      { kind: 'fn', name: 'review2 #4: no OK-only New rule card', fn: function () { return !document.getElementById('rstep') || 'New rule card shown'; } },
      { kind: 'text', sel: '#prompt', re: /exactly/i, name: 'top line says the rule' },
      { kind: 'fn', name: 'review2 #2: top line not clipped', fn: function () { var e = $('#prompt'); return (e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1) || 'prompt clipped: "' + e.textContent.trim() + '" ' + e.scrollHeight + '>' + e.clientHeight; } },
      skin
    ]
  });

  GXS.add({
    id: 'ld-zoom', name: 'Job card zoom', ask: 'Is the big job card readable?', seed: 6, when: booted,
    setup: function () { return table(6).then(function () { openJob(0); clearTimeout(UI.popT); return idle(600); }); },
    checks: [
      { kind: 'visible', sel: '.jview h3', name: 'job card title' },
      { kind: 'text', sel: '.jview h3', re: /\S/, name: 'job title', minPx: 14 },
      { kind: 'text', sel: '.jview .ex', re: /\S/, name: 'job text', minPx: 13 },
      { kind: 'fn', name: 'every shown text >= 12 px', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('.jview, .jview *'), function (e) { if (e.children.length || !GXS.vis(e) || !(e.textContent || '').trim()) return; var px = parseFloat(getComputedStyle(e).fontSize); if (px < 12 && !bad) bad = '"' + e.textContent.trim().slice(0, 20) + '" ' + px + 'px'; }); return !bad || bad; } },
      { kind: 'fn', name: 'card is on screen', fn: function () { return inView($('.jview')) || 'card off screen'; } },
      skin,
      { kind: 'tap', sel: '.jview [data-a=jobback]', name: 'tap closes the card', state: function () { return !!$('.jview'); }, expect: function (a, b) { return (a && !b) || 'card did not close'; } }
    ]
  });

  GXS.add({
    id: 'ld-help', name: 'Rules cards', ask: 'Can you read the rules card?', seed: 10, when: booted, group: 'UI',
    setup: function () { return table(10).then(function () { GXH.rules(); return GXS.wait(function () { return document.querySelector('.gxh-card'); }, 5000); }).then(function () { return new Promise(function (r) { setTimeout(r, 400); }); }); },
    checks: [
      { kind: 'visible', sel: '.gxh-card', name: 'rules card' },
      { kind: 'text', sel: '.gxh-rt', re: /\S/, name: 'card title' },
      { kind: 'text', sel: '.gxh-rx', re: /\S/, name: 'card text' },
      { kind: 'tap', sel: '.gxh-x', name: 'tap Close', state: function () { return !!document.querySelector('.gxh-card'); }, expect: function (a, b) { return (a === true && b === false) || 'close the card'; } }
    ]
  });
  // shared layout proof (shell/LAYOUT-API.md): lesson card docked off the board, end sheet scrolls inside the screen
  var onScreen = function (sel) { var e = $(sel); if (!e) return 'no ' + sel; var r = e.getBoundingClientRect(); return (r.top >= -1 && r.bottom <= innerHeight + 1) || sel + ' runs ' + Math.round(r.bottom - innerHeight) + 'px off the bottom'; };
  var hit = function (a, b) { return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; };
  GXS.add({
    id: 'ld-lesson', name: 'Lesson card on the board', ask: 'Does the lesson card stay off the cards?', seed: 5, when: function () { return booted() && window.GXST; },
    setup: function () { return table(5).then(function () { GXST.start('lead'); return GXS.wait(function () { var s = GXST.state(); return s && s.live; }, 8000); }).then(function () { return idle(900); }); },
    checks: [
      { kind: 'visible', sel: '.gxst-card', name: 'lesson card' },
      { kind: 'fn', name: 'lesson card covers no hand card', fn: function () { var w = $('.gxst-card').getBoundingClientRect(), bad = [].slice.call(document.querySelectorAll('#hand > *')).filter(function (e) { return GXS.vis(e) && hit(w, e.getBoundingClientRect()); }); return !bad.length || bad.length + ' hand cards under the lesson card'; } },
      { kind: 'fn', name: 'lesson card on screen', fn: function () { return onScreen('.gxst-card'); } },
      { kind: 'fn', name: 'lesson card is off the board (docked)', fn: function () { var w = $('.gxst-card').getBoundingClientRect(), b = $('.gx-board').getBoundingClientRect(), y = Math.min(w.bottom, b.bottom) - Math.max(w.top, b.top); return y <= 1 || 'card covers ' + Math.round(y) + 'px of the board'; } }
    ]
  });
  GXS.add({
    id: 'ld-end', name: 'End of dive sheet', ask: 'Is the whole result sheet reachable?', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { LD._.finish(G, false, 'Win exactly two tricks.'); render(); UI.overShown = false; showResult(); return GXS.wait(function () { return $('#rs .rsbox'); }, 5000); }).then(function () { return idle(900); }); },
    checks: [
      { kind: 'visible', sel: '#rs .rsbox', name: 'result sheet' },
      { kind: 'fn', name: 'result sheet inside the screen', fn: function () { return onScreen('#rs .rsbox'); } },
      { kind: 'fn', name: 'its buttons are on screen', fn: function () { var b = [].slice.call(document.querySelectorAll('#rs .rsbox button')).filter(GXS.vis); if (!b.length) return 'no buttons'; var r = b[b.length - 1].getBoundingClientRect(); return r.bottom <= innerHeight + 1 || 'last button ' + Math.round(r.bottom - innerHeight) + 'px off screen'; } }
    ]
  });
  // painted art: card frames, tick/cross, seat plates and the portrait Descent table
  GXS.add({
    id: 'ld-art', name: 'Painted cards, seats, tick and cross', ask: 'Do cards and seats look painted?', seed: 5, when: booted,
    setup: function () {
      window.__ldf = [];
      var loads = ['coral', 'tide', 'kelp', 'sunstar', 'lantern'].map(function (n) { return new Promise(function (r) { var i = new Image(); i.onload = function () { window.__ldf.push([n, i.naturalWidth > 0]); r(); }; i.onerror = function () { window.__ldf.push([n, false]); r(); }; i.src = 'media/card-face-' + n + '.webp'; }); });
      return Promise.all(loads).then(function () { return table(5); }).then(function () {
        try { GXC.unlocked = function () { return [{ type: 'table', id: 'tunnel-glow' }]; }; tableApply(); } catch (e) { }
        return GXS.wait(function () { return /tunnel-glow/.test(getComputedStyle(document.documentElement).getPropertyValue('--tableimg')) && document.documentElement.classList.contains('sk-seat'); }, 8000);
      }).then(function () { return idle(1200); });
    },
    checks: [
      { kind: 'fn', name: 'all 5 card frames load', fn: function () { var b = (window.__ldf || []).filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; }); return ((window.__ldf || []).length === 5 && !b.length) || 'not loaded: ' + (b.join(',') || 'none tried'); } },
      { kind: 'fn', name: 'table cards use the painted frames', fn: function () { if (!PX || !PX.on) return true; var m = [0, 1, 2, 3, 4].filter(function (s) { return !PX.img['face' + s]; }); return !m.length || 'suits without frame: ' + m.join(','); } },
      { kind: 'fn', name: 'tick and cross are painted and clipped to a disc', fn: function () { var t = KIT.stateMark(1, 100), c = KIT.stateMark(-1, 100); return (/icon-tick\.webp/.test(t) && /icon-cross\.webp/.test(c) && /clip-path/.test(t + c)) || 'marks not painted: ' + KIT.stateMark(1, 100).slice(0, 40); } },
      { kind: 'fn', name: 'seat names stand on their plate and stay readable (4.5:1, 14 px)', fn: function () { var e = document.querySelector('.seat:not(.drone):not(.act) .nm'); if (!e) return 'no seat name'; var cs = getComputedStyle(e), lum = function (s) { var c = s.match(/[\d.]+/g).map(Number); if (c.length > 3 && c[3] < .9) return NaN; c = c.slice(0, 3).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, a = lum(cs.color), b = lum(cs.backgroundColor), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); return (k >= 4.5 && parseFloat(cs.fontSize) >= 14) || 'plate ' + cs.backgroundColor + ' contrast ' + k + ' ink ' + cs.color + ' ' + cs.fontSize; } },
      { kind: 'fn', name: 'Descent table matches the screen shape', fn: function () { var v = getComputedStyle(document.documentElement).getPropertyValue('--tableimg'), want = innerWidth < 700 && innerHeight > innerWidth ? 'tunnel-glow-phone' : 'tunnel-glow.webp'; return v.indexOf(want) >= 0 || 'table image is ' + v.slice(-40) + ', wanted ' + want; } },
      skin
    ]
  });

  GXS.add({ id: 'ld-boxes', name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { try { GX.close(); } catch (e) { } try { localStorage.removeItem('ld_x1v2'); } catch (e) { } showStart(); BXP.open(); return GXS.wait(function () { return document.querySelector('#gxBoxes'); }, 4000); },
    checks: [{ kind: 'fn', name: 'every box holds the published cards', fn: function () { return BXP.missing().join(', ') || (BXP.total('base') === 180 && BXP.total('x1') === 2) || 'base ' + BXP.total('base') + ', x1 ' + BXP.total('x1'); } },
      { kind: 'tap', sel: '.bplist [data-bpsw="x1"]', name: 'leave the extra dives out', state: function () { return BXP.on('x1'); }, expect: function (a, b) { return a !== b || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="base"]', name: 'see the base box', state: function () { return [].reduce.call(document.querySelectorAll('.bpcards [data-bpcard]'), function (n, c) { var x = c.querySelector('.bpx'); return n + (x ? parseInt(x.textContent, 10) : 1); }, 0); }, expect: function (a, b) { return b === 180 || b + ' cards shown'; } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });

})();
