// Hollowbough scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  // W763: wait until a drawer has finished sliding in (rAF-based, so turbo timers do not cut the animation short)
  function settle(sel) { return new Promise(function (r) { var last = -1, same = 0, n = 0; (function f() { var e = document.querySelector(sel), t = e ? Math.round(e.getBoundingClientRect().top) : 0; same = t === last ? same + 1 : 0; last = t; if (same >= 6 || ++n > 240) r(); else requestAnimationFrame(f); })(); }); }
  var booted = function () { return typeof G !== 'undefined' && typeof newGame === 'function' && typeof UI !== 'undefined' && typeof render === 'function' && typeof HB !== 'undefined'; };
  var $ = function (s) { return document.querySelector(s); };
  // WCAG contrast of two css colours (rgb/rgba strings); used by the top-line check
  var rgb = function (c) { var m = String(c).match(/[\d.]+/g) || [0, 0, 0]; return m.slice(0, 3).map(Number); };
  var lum = function (c) { var v = rgb(c).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  var contrast = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // a two-player game (you vs one computer), no menus, tips off, waiting at YOUR first turn
  function table(seed) {
    try { GXH.setEnabled(false); } catch (e) { }
    try { GX.close(); } catch (e) { }
    try { localStorage.setItem('hb_hints', '0'); } catch (e) { }   // tips off: no finger, every legal place glows
    UI.seed = seed; UI.opt = { np: 2, level: 'normal', solo: 1 }; newGame('vs'); UI.fingerSeen = true; try { GXH.setEnabled(false); } catch (e) { }
    return GXS.wait(function () { return UI.started && HB.actor(G) === 0 && !UI.animBusy && !UI.cards.length && document.querySelectorAll('#bd .hc').length; }, 15000).then(function () { return new Promise(function (r) { setTimeout(r, 700); }); });
  }
  // the shared menu test's "board" surface (shell/gx-scenario.js): the real play screen right after a game starts, tips on
  GXS.boardOpen = function () {
    if (!booted()) return;
    try { GX.close(); } catch (e) { }
    UI.seed = 51; UI.opt = { np: 2, level: 'normal', solo: 1 }; newGame('vs'); UI.fingerSeen = true;
    try { if (typeof hlpInit === 'function') hlpInit(); GXH.reset(); GXH.setEnabled(true); } catch (e) { }
    return GXS.wait(function () { return UI.started && HB.actor(G) === 0 && !UI.animBusy && !UI.cards.length && document.querySelectorAll('#bd .hc').length; }, 15000).then(function () { return new Promise(function (r) { setTimeout(r, 700); }); });
  };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  var words = function (t) { return String(t).trim().split(/\s+/).filter(Boolean).length; };
  var skin = { kind: 'fn', name: 'painted skin moves no box', fn: function () { if (typeof GXSK === 'undefined') return true; var a = GXSK.audit(); return !a.moved.length || a.moved.slice(0, 2).join(' | '); } };
  // make exactly one hand card playable: it goes first in the hand and you hold exactly its cost
  function oneAffordable() {
    var me = G.players[0], pick = null;
    for (var i = 0; i < me.hand.length && !pick; i++) { var id = me.hand[i], c = cdef(id); if (HB.howOptions && true) { } me.res = { twig: 0, resin: 0, pebble: 0, berry: 0 }; for (var k in c.cost) if (k in me.res) me.res[k] = c.cost[k]; UI.mmc = null; if (myMoves().some(function (m) { return m.type === 'play' && m.card === id; })) pick = id; }
    if (pick == null) throw new Error('no playable hand card for this seed');
    me.hand.splice(me.hand.indexOf(pick), 1); me.hand.unshift(pick); UI.mmc = null; UI.hsx = 0; render();
    return pick;
  }

  GXS.add({
    id: 'hb-hand-chips', name: 'Hand cards: readable, tappable', ask: 'Tap the glowing hand card', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { window.__pick = oneAffordable(); return new Promise(function (r) { setTimeout(r, 600); }); }); },
    checks: [
      { kind: 'visible', sel: '#bd .hc.glow', name: 'playable hand card' },
      { kind: 'text', sel: '#bd .hc .pvc-name', re: /\S/, name: 'card name', minPx: 14 },
      { kind: 'fn', name: 'every hand card: text >= 14 px, name not covered by the next card', fn: function () { var bad = '', cs = [].slice.call(document.querySelectorAll('#bd .hc')); cs.forEach(function (c, i) { [].forEach.call(c.querySelectorAll('.pvc-name,.pvc-ci b,.pvc-pts b'), function (e) { var px = parseFloat(getComputedStyle(e).fontSize); if (px < 14) bad = bad || e.textContent + ' ' + px + 'px'; }); var nx = cs[i + 1], nm = c.querySelector('.pvc-name'), g = document.createRange(); g.selectNodeContents(nm); var a = g.getBoundingClientRect(), n = nx && nx.getBoundingClientRect(); if (n && n.left < a.right - 6 && n.right > a.left && n.top < a.bottom && n.bottom > a.top) bad = bad || 'name covered: ' + c.getAttribute('aria-label'); }); return !bad || bad; } },
      { kind: 'fn', name: 'first card is fully inside the viewport', fn: function () { var e = document.querySelector('#bd .hc'); return inView(e) || 'card off screen'; } },
      { kind: 'fn', name: 'hand row is not under the buttons', fn: function () { var c = document.querySelector('#bd .hc').getBoundingClientRect(), a = [].filter.call(document.querySelectorAll('#acts button, #acts .btn'), GXS.vis).map(function (b) { return b.getBoundingClientRect(); }); var hit = a.filter(function (b) { return b.top < c.bottom - 2 && b.bottom > c.top + 2 && b.left < c.right && b.right > c.left; }); return !hit.length || 'a button covers the hand'; } }
    ]
  });
  GXS.add({
    id: 'hb-board', name: 'Start of game board', ask: 'Is the board clear and filled?', seed: 7, when: booted,
    setup: function () { return table(7); },
    checks: [
      { kind: 'visible', sel: '#bd', name: 'board' },
      { kind: 'fn', name: 'board fills the screen', fn: function () { var r = document.querySelector('#bd').getBoundingClientRect(), f = r.width * r.height / (innerWidth * innerHeight); return f > .55 || 'board only ' + Math.round(f * 100) + '% of the screen'; } },
      { kind: 'visible', sel: '#bd .hc', name: 'hand' },
      { kind: 'visible', sel: '#acts .btn', name: 'Pass / Prepare buttons' },
      { kind: 'fn', name: 'top line has text, >= 12 px', fn: function () { var e = document.querySelector('#prompt'); if (!e || !/\S/.test(e.textContent)) return 'no top line'; var px = parseFloat(getComputedStyle(e).fontSize); return px >= 12 || 'font ' + px; } },
      { kind: 'fn', name: 'top line has contrast >= 3 against the bar', fn: function () { var e = document.querySelector('#prompt'), bar = document.querySelector('.gx-bar'), c = contrast(getComputedStyle(e).color, getComputedStyle(bar).backgroundColor); return c >= 3 || 'contrast ' + c.toFixed(1) + ' (' + getComputedStyle(e).color + ' on ' + getComputedStyle(bar).backgroundColor + ')'; } },
      { kind: 'fn', name: 'no line of text over 8 words on the board', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('#bd *, #prompt'), function (e) { if (e.children.length || !GXS.vis(e)) return; var t = (e.textContent || '').trim(); if (words(t) > 8) bad = bad || '"' + t.slice(0, 40) + '" (' + words(t) + ' words)'; }); return !bad || bad; } },
      skin
    ]
  });

  GXS.add({
    id: 'hb-zoom', name: 'Card zoom', ask: 'Is the big card readable?', seed: 8, when: booted,
    setup: function () { return table(8).then(function () { openZoom('card:' + document.querySelector('#bd .hc').dataset.id); return new Promise(function (r) { setTimeout(r, 600); }); }); },
    checks: [
      { kind: 'visible', sel: '#zoom .zbox svg, #zoom .zbox canvas, #zoom .zbox img, #zoom .zbox .card', name: 'zoomed card' },
      { kind: 'text', sel: '#zoom .zinfo b', re: /\S/, name: 'card name', minPx: 14 },
      { kind: 'text', sel: '#zoom .zinfo p', re: /\S/, name: 'card text', minPx: 13 },
      { kind: 'fn', name: 'zoom is on screen', fn: function () { var e = document.querySelector('#zoom .zbox'), r = e.getBoundingClientRect(); return (r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1) || 'zoom box off screen ' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.right) + ',' + Math.round(r.bottom); } },
      { kind: 'tap', sel: '#zoom .zbox', name: 'tap closes the zoom', state: function () { return !document.getElementById('zoom').hidden; }, expect: function (a, b) { return (a && !b) || 'zoom did not close'; } }
    ]
  });

  GXS.add({
    id: 'hb-tabs', name: 'Panel tabs (phone): Places, Meadow, City, Goals', ask: 'Tap Meadow, then City. Does the panel change?', seed: 9, sizes: 'phone', when: booted, group: 'Board',
    setup: function () { return table(9); },
    checks: [
      { kind: 'visible', sel: '#bd .hc', name: 'hand row' },
      { kind: 'visible', sel: '#bd .pv-tab[data-v="meadow"]', name: 'Meadow tab' },
      { kind: 'tap', sel: '#bd .pv-tab[data-v="meadow"]', name: 'tap Meadow', state: function () { return UI.pvTab; }, expect: function (a, b) { return b === 'meadow' || 'the Meadow tab did nothing'; } },
      { kind: 'visible', sel: '#bd .pv-panel[data-p="meadow"] .mc', name: 'meadow cards' },
      { kind: 'tap', sel: '#bd .pv-tab[data-v="city"]', name: 'tap City', state: function () { return UI.pvTab; }, expect: function (a, b) { return b === 'city' || 'the City tab did nothing'; } },
      { kind: 'visible', sel: '#bd .strip.city .pv-grid', name: 'city grid' }
    ]
  });

  GXS.add({
    id: 'hb-help', name: 'Rules cards', ask: 'Can you read the rules card?', seed: 10, when: booted, group: 'UI',
    setup: function () { return table(10).then(function () { GXH.rules(); return GXS.wait(function () { return $('.gxh-card'); }, 5000); }).then(function () { return new Promise(function (r) { setTimeout(r, 400); }); }); },
    checks: [
      { kind: 'visible', sel: '.gxh-card', name: 'rules card' },
      { kind: 'text', sel: '.gxh-rt', re: /\S/, name: 'card title' },
      { kind: 'text', sel: '.gxh-rx', re: /\S/, name: 'card text' },
      { kind: 'tap', sel: '.gxh-x', name: 'tap Close', state: function () { return !!$('.gxh-card'); }, expect: function (a, b) { return (a === true && b === false) || 'close the card'; } }
    ]
  });

  // painted art wired: every pushed file loads, the resource icons and season wheel on the board are real pictures, not stretched
  var ART = ['icon-berry', 'icon-pebble', 'icon-resin', 'icon-twig', 'ui-season-wheel', 'ui-bubble', 'ui-bubble-tail', 'ui-button-cream', 'ui-button-go', 'ui-button-power', 'ui-drawer-head', 'ui-iconbtn', 'ui-node-boss', 'ui-node-done', 'ui-node-locked', 'ui-node-open', 'ui-panel', 'ui-row', 'ui-topbar'];
  GXS.add({
    id: 'hb-art', name: 'Painted art wired', ask: 'Are the resource icons painted?', seed: 6, when: booted, group: 'UI',
    setup: function () { return table(6).then(function () { return Promise.all(ART.map(function (n) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i.naturalWidth > 0 ? '' : n); }; i.onerror = function () { r(n); }; i.src = 'media/' + n + '.webp'; }); })); }).then(function (a) { window.__artBad = a.filter(Boolean); }); },
    checks: [
      { kind: 'fn', name: 'all 19 painted files load', fn: function () { return !window.__artBad.length || 'did not load: ' + window.__artBad.join(', '); } },
      { kind: 'fn', name: 'painted resource icons show on the board', fn: function () { var n = ['berry', 'pebble', 'resin', 'twig'].filter(function (k) { return document.querySelector('img[src*="icon-' + k + '"]'); }); return n.length >= 3 || 'painted icons on the board: ' + n.join(','); } },
      { kind: 'fn', name: 'painted pictures loaded and not stretched', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('img[src*="icon-"], img[src*="ui-season"]'), function (e) { if (!GXS.vis(e)) return; if (!e.naturalWidth) bad = bad || e.src; var r = e.getBoundingClientRect(); if (e.naturalWidth && r.width > 4 && Math.abs(r.width / r.height - e.naturalWidth / e.naturalHeight) > 0.15) bad = bad || 'stretched ' + e.src; }); return !bad || bad; } },
      skin
    ]
  });

  // UI-BAR rules 1, 4-8 that the shared menu test cannot see (14 Oct 2026)
  var uvis = function (e) { if (e.closest && e.closest('.gx-drawer:not(.on)')) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ulim = function () { return innerWidth >= 1024 ? 16 : 13; };
  var minFont = function (root, lim) { var bad = ''; [].forEach.call(document.querySelectorAll(root + ' *'), function (e) { if (bad || !uvis(e) || ![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && /\S/.test(n.textContent); })) return; var f = parseFloat(getComputedStyle(e).fontSize); if (f < lim - .01 && !e.closest('svg')) bad = (e.className.baseVal || e.className || e.tagName) + ' ' + f + 'px "' + e.textContent.trim().slice(0, 14) + '"'; }); return bad || true; };
  GXS.add({
    id: 'ui-bar', name: 'UI bar: top bar, panels, text size', ask: 'Few buttons, one line, readable text?', seed: 5, when: booted,
    setup: function () { return table(5); },
    checks: [
      { kind: 'fn', name: 'rule 4: top bar has at most 5 buttons', fn: function () { var n = [].filter.call(document.querySelectorAll('.gx-bar button'), uvis).length; return n <= 5 || n + ' buttons'; } },
      { kind: 'fn', name: 'rule 5: one instruction line of 8 words or fewer', fn: function () { var t = (document.getElementById('prompt') || {}).textContent || ''; return words(t) <= 8 || words(t) + ' words'; } },
      { kind: 'fn', name: 'rule 1: board text at least 13/16 px', fn: function () { return minFont('#bd', ulim()); } },
      { kind: 'fn', name: 'rule 8: images keep their natural aspect', fn: function () { var bad = ''; [].forEach.call(document.querySelectorAll('img'), function (m) { if (bad || !uvis(m) || !m.naturalWidth) return; var a = m.naturalWidth / m.naturalHeight, b = m.clientWidth / m.clientHeight, cs = getComputedStyle(m).objectFit; if (cs === 'fill' && Math.abs(a / b - 1) > .04) bad = (m.src || '').slice(-30); }); return bad || true; } }
    ]
  });
  GXS.add({
    id: 'ui-start', name: 'UI bar: start screen', ask: 'One big Play button, simple options?', seed: 5, when: booted,
    setup: function () { try { GX.close(); } catch (e) { } UI.started = false; showStart(); return new Promise(function (r) { setTimeout(r, 600); }); },
    checks: [
      { kind: 'fn', name: 'rule 7: exactly one primary button', fn: function () { var n = [].filter.call(document.querySelectorAll('#start .sbtn.big'), uvis).length; return n === 1 || n + ' primary buttons'; } },
      { kind: 'fn', name: 'rule 7: no character roster, no step list', fn: function () { return !document.querySelector('#start .sgrid, #start ol, #start .seat') || 'roster or list visible'; } },
      { kind: 'fn', name: 'rule 7: options are one style (chips)', fn: function () { var o = [].filter.call(document.querySelectorAll('#start .opts button'), uvis); return (o.length && o.every(function (b) { return b.classList.contains('chipb'); })) || 'mixed option buttons'; } },
      { kind: 'fn', name: 'rule 1: start text at least 13/16 px', fn: function () { return minFont('#start', ulim()); } },
      { kind: 'fn', name: 'rule 7: Continue only with a save', fn: function () { var c = document.querySelector('#start [data-a="loadsave"]'); var has = typeof hasSave === 'function' && hasSave(); return (!!c === !!has) || 'Continue shown without a save'; } }
    ]
  });
  // the Station Yard: its panel with station cards, places, tickets and guests; then the Guest House question
  GXS.add({
    id: 'hb-yard', name: 'Station Yard box', ask: 'Are the station cards and the guest question clear?', seed: 5, when: booted,
    setup: function () {
      return table(5).then(function () { UI.seed = 5; UI.opt = { np: 2, level: 'normal', solo: 1, boxes: { railway: true } }; newGame('vs'); UI.fingerSeen = true; try { GXH.setEnabled(false); } catch (e) { }
        return GXS.wait(function () { return HB.actor(G) === 0 && !UI.animBusy && !UI.cards.length && !G.q; }, 15000); }).then(function () { UI.wPan = 'railway'; UI.pvForce = 'railway'; render(); return new Promise(function (r) { setTimeout(r, 700); }); });
    },
    checks: [
      { kind: 'fn', name: 'the panel shows 3 station cards, 2 places and 2 guests', fn: function () { var b = document.querySelector('.wbox.b-railway'); if (!b) return 'no panel'; var t = b.textContent; return (G.x.railway.st.length === 3 && /Hill Halt/.test(t) && /Guest House/.test(t) && /Guests waiting/.test(t)) || t.slice(0, 200); } }
    ]
  });
  GXS.add({
    id: 'hb-boxes', name: 'Boxes and cards', ask: 'Every box counted, every card shown?', seed: 5, when: booted,
    setup: function () { try { GX.close(); } catch (e) { } try { localStorage.removeItem('hb_boxes2'); } catch (e) { } UI.started = false; showStart(); document.querySelector('#start [data-bx-open]').click(); return new Promise(function (r) { setTimeout(r, 400); }); },
    checks: [
      { kind: 'fn', name: '15 boxes, none short, one not-in list without a switch', fn: function () { var n = document.querySelectorAll('#gxBoxes .bpr').length, m = BXP.missing(), sw = [].map.call(document.querySelectorAll('#gxBoxes .bps'), function (e) { return e.dataset.bpsw; }).join(); return (n === 16 && !m.length && sw === 'river,jubilee,railway,trail,cubs,news,schemers,renown,renownx,allots,founder,morepow,trailx') || n + ' rows; ' + sw + '; ' + m.join(', '); } },
      { kind: 'fn', name: 'real counts per box', fn: function () { var got = ['base', 'river', 'jubilee', 'railway', 'trail', 'cubs', 'news', 'schemers', 'renown', 'renownx', 'allots', 'founder', 'morepow', 'trailx', 'spider', 'none'].map(BXP.total).join(); return got === '92,46,40,80,69,2,6,3,10,10,8,5,4,9,77,0' || got; } },
      { kind: 'fn', name: 'a saved choice of a box that is gone is dropped', fn: function () { localStorage.setItem('hb_boxes2', '{"ridge":true,"fair":true,"river":true}'); var k = JSON.stringify(boxesOn()); document.querySelector('#gxBoxes [data-bpall="on"]').click(); return (k === '{"river":true,"railway":false,"trail":false,"jubilee":false,"cubs":false,"news":false,"schemers":false,"renown":false,"renownx":false,"allots":false,"founder":false,"morepow":false,"trailx":false}' && boxesOn().jubilee) || k; } },
      { kind: 'fn', name: 'a box shows all its cards with pictures', fn: function () { document.querySelector('#gxBoxes [data-bpbox="base"]').click(); var c = document.querySelectorAll('#gxBoxes .bpc'), bare = [].filter.call(c, function (e) { return !e.querySelector('.bpp img, .bpp svg, .bpp .ic'); }).length; return (c.length === 92 && !bare) || c.length + ' cards, ' + bare + ' without picture'; } },
      { kind: 'fn', name: 'every card of every box opens', fn: function () { var bad = []; ['river', 'jubilee', 'railway', 'trail', 'cubs', 'news', 'schemers', 'renown', 'renownx', 'allots', 'founder', 'morepow', 'trailx', 'spider'].forEach(function (b) { document.querySelector('#gxBoxes [data-bpbox="' + b + '"]').click(); if (document.querySelectorAll('#gxBoxes .bpc').length !== BXP.total(b)) bad.push(b); [].forEach.call(document.querySelectorAll('#gxBoxes .bpc'), function (e) { if (/undefined|null|NaN/.test(e.textContent + e.innerHTML.replace(/data:[^"]*/g, ''))) bad.push(b + ':' + e.dataset.bpcard); }); }); document.querySelector('#gxBoxes [data-bpbox="base"]').click(); document.querySelector('#gxBoxes .bpc').click(); return (!bad.length && !!document.querySelector('#gxBoxes .bpbig')) || bad.slice(0, 4).join(' '); } }
    ]
  });
  // The spider: what she did stands on the table, she sits in the meadow, her page tells the rest, and it is my turn
  GXS.add({
    id: 'hb-spider', name: 'Solo against the spider', ask: 'Is it clear what she did and that it is your turn?', seed: 5, when: booted,
    setup: function () {
      return table(5).then(function () { UI.seed = 9; newGame('solo', { spider: { lv: 2, mood: 'spiteful', plots: true } }); UI.fingerSeen = true; try { GXH.setEnabled(false); } catch (e) { }
        for (var n = 0; n < 60 && !(G.x.spider.season === 1 && G.x.spider.slot >= 0 && !G.q); n++) HB.apply(G, HB.AI.choose(G, 0)); UI.mmc = null; UI.wPan = 'spider'; UI.homeTurn = G.turn; UI.pvBack = null; pvSetTab('spider'); render(); return new Promise(function (r) { setTimeout(r, 900); }); });
    },
    checks: [
      { kind: 'fn', name: 'the line says what she did and whose turn it is', fn: function () { var t = (document.querySelector('#rline') || {}).textContent || ''; return /^Gossamer: .+\.$/.test(t) || t || 'empty'; } },
      { kind: 'fn', name: 'her page: last turn, her card, mood and plot', fn: function () { var b = document.querySelector('.wbox.b-spider'), t = b ? b.textContent : ''; return (/Her last turn/.test(t) && /Her card/.test(t) && /Spiteful/.test(t) && /Plot/.test(t) && !/undefined|NaN/.test(t)) || t.slice(0, 300) || 'no page'; } },
      { kind: 'fn', name: 'she sits in the meadow and the cards beside her are marked', fn: function () { return (document.querySelectorAll('.mc.spseat').length === 1 && document.querySelectorAll('.mc.spnear').length >= 3) || document.querySelectorAll('.mc.spseat').length + ' seats, ' + document.querySelectorAll('.mc.spnear').length + ' marked'; } }
    ]
  });
  GXS.add({
    id: 'ui-log', name: 'UI bar: diary panel', ask: 'Is the diary panel readable?', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { document.querySelector('[data-gx="logd"]').click(); return settle('#logd'); }); },
    checks: [
      { kind: 'fn', name: 'rule 1: diary text at least 13/16 px', fn: function () { return minFont('#logd', ulim()); } },
      { kind: 'fn', name: 'rule 6: diary panel fits its content (no tall empty parchment)', fn: function () { var b = document.querySelector('#logd .gx-drawer-body'); return b.scrollHeight - b.clientHeight <= 2 || 'panel scrolls'; } }
    ]
  });
  // Deep in the Mist: my two legends are on the table beside the board, one of them playable (its banner card is in my city)
  GXS.add({
    id: 'hb-mist', name: 'Mist box: my legends', ask: 'Are the legends readable and the playable one glowing?', seed: 5, when: booted,
    setup: function () {
      return table(5).then(function () {
        UI.opt.boxes = { mist: true }; newGame('vs'); UI.fingerSeen = true;
        return GXS.wait(function () { return UI.started && HB.actor(G) === 0 && !UI.animBusy && !UI.cards.length && !!(G.x && G.x.mist) && !G.q; }, 15000);
      }).then(function () {
        G.players[0].res = { twig: 4, resin: 4, pebble: 4, berry: 5 }; UI.mmc = null; UI.wPan = 'mist'; UI.pvForce = 'mist'; render(); return new Promise(function (r) { setTimeout(r, 900); });
      });
    },
    checks: [
      { kind: 'fn', name: 'two legends, at least one glowing', fn: function () { var a = document.querySelectorAll('.b-mist .wland'), g = document.querySelectorAll('.b-mist .wland.glow'); return (a.length === 2 && g.length > 0) || a.length + ' rows, ' + g.length + ' glowing'; } }
    ]
  });
  // Legends of the Wood: the same panel for the first set, both switches on, one tab only
  GXS.add({
    id: 'hb-legends', name: 'Legends: both sets', ask: 'Are my two legends readable, and is one of them glowing?', seed: 5, when: booted,
    setup: function () {
      return table(5).then(function () {
        UI.opt.boxes = { renown: true, renownx: true }; newGame('vs'); UI.fingerSeen = true;
        return GXS.wait(function () { return UI.started && HB.actor(G) === 0 && !UI.animBusy && !UI.cards.length && !!(G.x && G.x.renown) && !G.q; }, 15000);
      }).then(function () {
        var x = G.x.renownx, id = function (k) { for (var i = 0; i < HB.NALL; i++) if (HB.cardKey(i) === k) return i; }, want = [id('rn_tavern'), id('rn_queen')];
        x.spare = x.spare.concat(x.held[0]); x.held = x.held.map(function (h, s) { return s ? h.map(function (i) { return want.indexOf(i) < 0 ? i : x.spare.find(function (j) { return want.indexOf(j) < 0 && HB.cardOf(j).kind === HB.cardOf(i).kind && x.held.every(function (l) { return l.indexOf(j) < 0; }); }); }) : want; });
        x.spare = []; for (var i = 0; i < HB.NALL; i++) if (HB.cardOf(i).leg && !x.held.some(function (h) { return h.indexOf(i) >= 0; })) x.spare.push(i);
        G.players[0].res = { twig: 4, resin: 4, pebble: 4, berry: 5 }; UI.mmc = null; UI.wPan = 'renownx'; UI.pvForce = 'renownx'; render(); return new Promise(function (r) { setTimeout(r, 900); });
      });
    },
    checks: [
      { kind: 'fn', name: 'two legends, one glowing, one tab', fn: function () { var a = document.querySelectorAll('.b-renownx .wland'), g = document.querySelectorAll('.b-renownx .wland.glow'), t = boxTabs().filter(function (b) { return b[1] === 'Legends'; }).length; return (a.length === 2 && g.length === 1 && t === 1 && !HB.checkInvariants(G).length) || a.length + ' rows, ' + g.length + ' glowing, ' + t + ' tabs ' + HB.checkInvariants(G).join(); } }
    ]
  });
  GXS.add({
    id: 'ui-rivals', name: 'UI bar: rivals panel', ask: 'Is the rivals panel readable?', seed: 5, when: booted,
    setup: function () { return table(5).then(function () { document.querySelector('[data-gx="rivald"]').click(); return settle('#rivald'); }); },
    checks: [
      { kind: 'fn', name: 'rule 1: rivals text at least 13/16 px', fn: function () { return minFont('#rivald', ulim()); } },
      { kind: 'fn', name: 'rule 6: rivals panel fits its content (no tall empty parchment)', fn: function () { var b = document.querySelector('#rivald .gx-drawer-body'); return b.scrollHeight - b.clientHeight <= 2 || 'panel scrolls'; } }
    ]
  });
})();
