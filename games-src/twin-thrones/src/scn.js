// Twin Thrones scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly. (FLAG: none)
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof TT_TEST !== 'undefined' && TT_TEST.newGame && TT_TEST.E; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function begin(seed, steps) { window.AIDELAY = 0; TT_TEST.newGame('cpu', seed, null, {}); TT_TEST.toPlay(steps || 0); var t = document.getElementById('toast'); if (t) t.style.display = 'none'; }
  GXS.boardOpen = function () { if (booted()) begin(5, 0); };
  GXS.add({
    id: 'tt-board', name: 'Duel: the pyramid', ask: 'Can you see which cards you can take?', seed: 5, when: booted,
    setup: function () { begin(5, 0); return wait(500); },
    checks: [
      { kind: 'visible', sel: '#pyr .card.av', name: 'a takeable card' },
      { kind: 'visible', sel: '#mil', name: 'conflict track' },
      { kind: 'visible', sel: '#s0', name: 'your city' },
      { kind: 'visible', sel: '#instr', name: 'status line' }
    ]
  });
  GXS.add({
    id: 'tt-select', name: 'Card chosen: build or sell', ask: 'Do you see Build, Sell and the cost?', seed: 7, when: booted,
    setup: function () { begin(7, 4); var a = TT_TEST.E.available(TT_TEST.U.G)[0]; TT_TEST.select(a.i); return wait(400); },
    checks: [
      { kind: 'visible', sel: '[data-a="discard"]', name: 'Sell button' },
      { kind: 'visible', sel: '[data-a="build"]', name: 'Build button' },
      { kind: 'visible', sel: '#zoom .zcard .pay', name: 'cost chip' }
    ]
  });
  // W771 HUD diet: at most 8 always-visible HUD items (board = pyramid + war track not counted), no page scroll, text >= 12px phone / 16px pc
  var HUD = ['header.gx-bar button', 'header.gx-bar .ttchip', '.gxst-q:not(header *)', '#instr', '#trk', '#s1', '#s0', '#tokrow', '#bank', '#dock', '.gx-reopen', '#hintbtn:not(#instr #hintbtn)'];
  function shown(e) { var r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]'); }
  GXS.add({
    id: 'tt-hud', name: 'Play screen: only the essentials', ask: 'Is the screen calm: board, your city, scores, one line?', seed: 5, when: booted,
    setup: function () { begin(5, 0); return wait(500); },
    checks: [
      { kind: 'fn', name: 'at most 8 HUD items', fn: function () { var n = [], k = 0; HUD.forEach(function (s) { var c = [].filter.call(document.querySelectorAll(s), shown).length; if (c) { k += c; n.push(s + 'x' + c); } }); return k <= 8 || k + ' items: ' + n.join(' '); } },
      { kind: 'fn', name: 'no page scroll', fn: function () { var d = document.documentElement, b = document.body; return (d.scrollHeight <= innerHeight + 1 && b.scrollHeight <= innerHeight + 1 && d.scrollWidth <= innerWidth + 1) || 'scroll ' + d.scrollHeight + '/' + innerHeight; } },
      { kind: 'fn', name: 'text size', fn: function () { var min = innerWidth < 600 ? 12 : 16, bad = []; [].forEach.call(document.querySelectorAll('.gx-app *'), function (e) { if (!shown(e) || ![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f < min) bad.push((e.id || String(e.className).slice(0, 16) || e.tagName) + ':' + f); }); return !bad.length || bad.length + ' small: ' + bad.slice(0, 6).join(' '); } },
      { kind: 'visible', sel: '#pyr .card.av', name: 'a takeable card' }
    ]
  });
  // one step without a choice is cut (owner, 22 Dec): Play opens on the wonders, a stage change is one tap
  GXS.add({
    id: 'tt-play-start', name: 'Play: the first touch is a choice', ask: 'Can you pick a wonder at once?', seed: 5, when: booted,
    setup: function () { window.AIDELAY = undefined; var s = 1; while (TT_TEST.E.newGame({ seed: s }).firstSeat !== 0) s++; TT_TEST.newGame('cpu', s, null, {}); return wait(2500); },
    checks: [
      { kind: 'fn', name: 'no window to tap away', fn: function () { return !document.querySelector('[data-goalgo]') || 'Got it stands before the first choice'; } },
      { kind: 'tap', sel: '#draft [data-pick]', name: 'a wonder', state: function () { return TT_TEST.U.G.draft.n; }, expect: function (a, b) { return b > a || 'no wonder taken: ' + a + ' ' + b; } }
    ]
  });
  GXS.add({
    id: 'tt-stage-end', name: 'First game: stage done', ask: 'One tap to the next stage?', seed: 5, when: booted,
    setup: function () { TT_TEST.first(2, 5); TT_TEST.U.first.stage = 1; TT_TEST.U.first.opened = true; TT_FG.stageEnd(); return wait(300); },
    checks: [
      { kind: 'visible', sel: '#fgend [data-first-next]', name: 'Start stage 2' },
      { kind: 'visible', sel: '#fgend h3', name: 'card headline' },
      { kind: 'tap', sel: '#fgend [data-first-next]', name: 'Start stage 2', state: function () { return !!document.getElementById('fgend'); }, expect: function (a, b) { return b === false || 'a second card stands after one tap'; } },
      { kind: 'visible', sel: '#pyr .card.av', name: 'a takeable card' }
    ]
  });
  GXS.add({
    id: 'tt-journey', name: 'Journey: the map half way', ask: 'Is it a place you want to travel through?', seed: 5, when: booted,
    setup: function () { var ch = {}; CAMPAIGN.chapters.slice(0, 9).forEach(function (c, i) { ch[c.id] = { beaten: true, stars: 1 + i % 3, tries: 1, losses: 0 }; }); try { localStorage.setItem('gns-campaign-twin-thrones', JSON.stringify({ v: 1, road: 1, ch: ch, unlocked: [] })); } catch (e) { } TT_JOURNEY.open(); return wait(400); },
    checks: [
      { kind: 'visible', sel: '.gxj-call .gxj-go', name: 'Play at the next stop' },
      { kind: 'visible', sel: '.gxj-me', name: 'my figure on the road' },
      { kind: 'fn', name: 'both cities have nine new buildings', fn: function () { return TT_PLACE.grown.n === 9 || 'grown ' + TT_PLACE.grown.n; } }
    ]
  });
  GXS.add({
    id: 'tt-story', name: 'Journey: the opening', ask: 'Do you want to know why we are one behind?', seed: 5, when: booted,
    setup: function () { GXStory.play('open'); return wait(400); },
    checks: [
      { kind: 'visible', sel: '.gxs-text', name: 'the words' },
      { kind: 'visible', sel: '.gxs-actor[data-who="ione"]', name: 'Ione on the stage' },
      { kind: 'visible', sel: '.gxs-skip', name: 'Skip' }
    ]
  });
  GXS.add({
    id: 'tt-boxes', name: 'Boxes and cards: every box counted', ask: 'Can you see all the boxes and open a card?', seed: 5, when: booted,
    setup: function () {
      try { localStorage.removeItem('tt_extras'); } catch (e) { }
      var q = function (s) { return document.querySelector(s); }; q('[data-a="boxes"]') || TT_TEST.newGame('cpu', 5, null, {});
      q('[data-a="boxes"]').click(); var miss = TT_BOXPAGE.missing(), n = TT_BOXPAGE.total('base');
      q('[data-bpsw="x6"]').click(); var off = !TT_BOXPAGE.on('x6') && !TT_BOXPAGE.on('x7'); q('[data-bpsw="x7"]').click(); var on = TT_BOXPAGE.on('x6') && TT_BOXPAGE.on('x7');
      var bad = [].concat.apply([], ['base', 'x3', 'x6', 'x5', 'x1', 'x2', 'x4', 'x7'].map(function (b) { q('[data-bpbox="' + b + '"]').click(); return [].filter.call(document.querySelectorAll('#gxBoxes .bpc'), function (c) { return !c.querySelector('.bpp img, .bpp .bxf'); }).map(function (c) { return c.dataset.bpcard; }); }));
      q('[data-bpbox="base"]').click(); var shownN = document.querySelectorAll('#gxBoxes .bpc').length; q('[data-bpcard]').click();
      window.TT_BX = { miss: miss, n: n, shown: shownN, off: off, on: on, bad: bad }; return wait(500);
    },
    checks: [
      { kind: 'fn', name: 'no box is short', fn: function () { return !TT_BX.miss.length || TT_BX.miss.join('; '); } },
      { kind: 'fn', name: 'the base box shows 95 cards', fn: function () { return (TT_BX.n === 95 && TT_BX.shown === 95) || TT_BX.n + '/' + TT_BX.shown; } },
      { kind: 'fn', name: 'a switch moves, the needing box with it', fn: function () { return TT_BX.off && TT_BX.on; } },
      { kind: 'fn', name: 'every card has its picture', fn: function () { return !TT_BX.bad.length || TT_BX.bad.join(' '); } },
      { kind: 'visible', sel: '.bpbig [data-bpclose]', name: 'a card opens big' }
    ]
  });
  GXS.add({
    id: 'tt-result', name: 'Result: how the duel ended', ask: 'Can you read who won and why?', seed: 3, when: booted,
    setup: function () { begin(3, 0); TT_TEST.forceEnd(0); return wait(300); },
    checks: [
      { kind: 'visible', sel: '[data-again]', name: 'Play again' },
      { kind: 'visible', sel: '#res h2', name: 'headline' }
    ]
  });
})();
