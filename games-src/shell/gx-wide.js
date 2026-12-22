// gx-wide.js: big-PC scale-up for games whose own layout is a narrow card (gate-wide fill < 55% at 2048x1146 / 2560x1440).
// Landscape windows >= 1280 px wide only (phones and tablets never run it). When the play screen's content fills < 45% of the
// window at zoom 1, the root gets CSS `zoom` (real re-layout: text, art and hit targets grow, nothing is a scaled bitmap), the
// largest value in [1, min(2.4, W/1100, H/680)] at which no more content leaves the window, gets cut by an overflow:hidden parent,
// or (controls) overlaps or gets covered than at zoom 1. A game that already fills, or has a full-screen interactive canvas/svg
// board, is left alone. If the game's own JS relayout damages the layout after the zoom, the boost is halved, then switched off
// for that window size. Shell overlays placed from rects (lesson cards, rings) are counter-zoomed. Canvases stay sharp: devicePixelRatio
// reports real dpr x zoom while the zoom is on, and a resize event tells the game to rebuild its backing store.
// Opt out: build-all.py WIDE_OFF (not injected), <html data-gx-wide="off">, window.GX_WIDE = false, or ?wide=0 for a test.
// Debug: window.GXW = {z, why, eval()}; <html data-gx-wide-z="1.52"> while on.
(function () {
  if (window.GXW) return;
  var D = document, H = D.documentElement, z = 1, cap = 9, base = null, fzAt = 0, why = 'init', strike = 0, busy = false, vkey = '';
  var FILLED = .45;   // gate-wide passes at 55%; this estimate runs a little low, so stop well before that
  var SKIP = '[id^=gxdev],[class*=gxdev],#gxscn-tag,#gxlab-bar,[data-gx-skip],script,style,noscript,option,head *';
  var CTRL = 'BUTTON,A,INPUT,SELECT,TEXTAREA,IMG,CANVAS,VIDEO,svg';
  var dprHooked = false;
  function hookDpr() { if (dprHooked) return; dprHooked = true; try { var d = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio') || Object.getOwnPropertyDescriptor(Window.prototype, 'devicePixelRatio');
    if (d && d.get) Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function () { return d.get.call(window) * z; } }); } catch (e) { } }
  function off() { return window.GX_WIDE === false || H.getAttribute('data-gx-wide') === 'off' || /[?&]wide=0\b/.test(location.search); }
  function eligible() { return innerWidth >= 1280 && innerWidth > innerHeight; }
  // engines with the standard zoom model only (rects and pointer coords both in zoomed px): Chromium 128+, Firefox 126+
  var std = (function () {
    if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent)) return false;
    try { var t = D.createElement('div'); t.style.cssText = 'position:absolute;left:-99px;top:0;width:10px;height:10px;zoom:2'; (D.body || H).appendChild(t);
      var ok = Math.round(t.getBoundingClientRect().width) === 20 && t.offsetWidth === 10; t.remove(); return ok; } catch (e) { return false; }
  });
  function vis(e) { return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : !!e.getClientRects().length; }
  // content = controls, media and every element that holds text itself
  function content() {
    var out = [], all = D.body ? D.body.getElementsByTagName('*') : [];
    for (var i = 0; i < all.length; i++) {
      var e = all[i], k = CTRL.indexOf(e.tagName) > -1 && !(e.tagName === 'svg' && e.parentElement && e.parentElement.closest('svg'));
      if (!k) for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) { k = true; break; }
      if (k && !e.closest(SKIP) && !(e.closest('svg') && e.tagName !== 'svg') && vis(e)) out.push(e);
    }
    return out;
  }
  // full-screen canvas / svg board: the game already uses the whole window
  function fullBoard(els) { var W = innerWidth, Hh = innerHeight; for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.tagName !== 'CANVAS' && e.tagName !== 'svg' || getComputedStyle(e).pointerEvents === 'none') continue; var r = e.getBoundingClientRect(); if (r.width >= W * .95 && r.height >= Hh * .9) return true; } return false; }
  // share of a 32x18 grid covered by content, as gate-wide counts it: text lines, controls, media, art backgrounds and opaque
  // panels (a cell counts when 30% of it is covered); full-window layers are ignored
  function fill(els) {
    var W = innerWidth, Hh = innerHeight, GX = 32, GY = 18, cw = W / GX, ch = Hh / GY, g = new Uint8Array(GX * GY);
    function mark(r) { var l = Math.max(0, r.left), t = Math.max(0, r.top), rr = Math.min(W, r.right), b = Math.min(Hh, r.bottom); if (rr - l < 2 || b - t < 2 || (r.width >= W * .95 && r.height >= Hh * .9)) return;
      for (var y = Math.floor(t / ch); y < Math.ceil(b / ch) && y < GY; y++) for (var x = Math.floor(l / cw); x < Math.ceil(rr / cw) && x < GX; x++)
        if ((Math.min(rr, (x + 1) * cw) - Math.max(l, x * cw)) * (Math.min(b, (y + 1) * ch) - Math.max(t, y * ch)) > cw * ch * .3) g[y * GX + x] = 1; }
    for (var i = 0; i < els.length; i++) { var e = els[i];
      if (CTRL.indexOf(e.tagName) < 0) for (var tn = e.firstChild; tn; tn = tn.nextSibling) if (tn.nodeType === 3 && tn.nodeValue.trim()) { var rg = D.createRange(); rg.selectNodeContents(tn); var rs = rg.getClientRects(); for (var q = 0; q < rs.length; q++) mark(rs[q]); } }
    var all = D.body.getElementsByTagName('*');
    for (var k = 0; k < all.length; k++) { var el = all[k]; if (el.closest('svg') && el.tagName !== 'svg') continue;
      var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.bottom < 0 || r.left > W || r.top > Hh) continue;
      var s = getComputedStyle(el), c = s.backgroundColor.match(/[\d.]+/g);
      if (/^(CANVAS|IMG|VIDEO|svg|BUTTON|INPUT|SELECT)$/.test(el.tagName) || s.backgroundImage !== 'none' && !/gradient/.test(s.backgroundImage) || s.borderImageSource !== 'none' || c && c.length >= 3 && (c[3] === undefined || +c[3] > .5)) {
        if (!el.closest(SKIP) && vis(el)) mark(r); } }
    var n = 0; for (var j = 0; j < g.length; j++) n += g[j]; return n / g.length;
  }
  // layout damage, per kind: [outside the window, centre cut by an overflow:hidden/clip parent (scrolling panels are fine),
  // controls overlapping > 12 px, controls covered at their centre]. A zoom is kept only if no kind gets worse than at zoom 1.
  function cut(els) {
    var W = innerWidth, Hh = innerHeight, clip = new Map(), out = 0, cl = 0, ov = 0, cv = 0, ctl = [];
    for (var i = 0; i < els.length; i++) {
      var e = els[i], r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      if (/^(CANVAS|svg|IMG|VIDEO)$/.test(e.tagName) && getComputedStyle(e).pointerEvents === 'none') continue;   // decorative layer
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > Hh + 1) { out++; continue; }
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, c = false;
      for (var p = e.parentElement; p && p !== D.body; p = p.parentElement) {
        var q = clip.get(p); if (q === undefined) { var s = getComputedStyle(p), o = s.overflowX + s.overflowY; q = /hidden|clip/.test(o) && !/auto|scroll/.test(o) ? p.getBoundingClientRect() : null; clip.set(p, q); }
        if (q && (cx < q.left - 1 || cx > q.right + 1 || cy < q.top - 1 || cy > q.bottom + 1)) { cl++; c = true; break; }
      }
      if (c || !/^(BUTTON|INPUT|SELECT|A)$/.test(e.tagName)) continue;
      ctl.push([e, r]); for (var f = .25; f < .8; f += .25) { var h = D.elementFromPoint(r.left + r.width * f, cy); if (h && h !== e && !e.contains(h)) { cv++; break; } }
    }
    for (var a = 0; a < ctl.length; a++) for (var b = a + 1; b < ctl.length; b++) {
      var A = ctl[a][1], B = ctl[b][1]; if (ctl[a][0].contains(ctl[b][0]) || ctl[b][0].contains(ctl[a][0])) continue;
      if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 12 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 12) ov++;
    }
    return [out, cl, ov, cv];
  }
  function worse(d, b) { for (var i = 0; i < d.length; i++) if (d[i] > b[i]) return true; return false; }
  // shell overlays placed in window px from rects (lesson card, rings, pointers, float labels) are counter-zoomed back to 1
  var OVL = '.gxt-cell,.gxt-ring,.gxt-fin,.gxt-top,.gxt-pill,.gxt-end,.gxst-card,.gxst-ring,.gxst-q.gxst-qfix,.gxf-win,.gxf-map,.gxf-ring,.gxf-q.gxf-qfix,.gxh-bub,.gxh-ring,.gxh-finger,.gxh-bulb.gxh-float';
  function css() { if (D.getElementById('gx-wide-css') || !D.head) return; var s = D.createElement('style'); s.id = 'gx-wide-css'; s.textContent = 'html[data-gx-wide-z] :is(' + OVL + '){zoom:var(--gxw-inv,1)}'; D.head.appendChild(s); }
  function set(v) { if (v !== 1) { hookDpr(); css(); } z = v; H.style.zoom = v === 1 ? '' : String(v); if (v === 1) H.style.removeProperty('--gxw-inv'); else H.style.setProperty('--gxw-inv', String(1 / v)); if (v === 1) H.removeAttribute('data-gx-wide-z'); else H.setAttribute('data-gx-wide-z', v.toFixed(2)); }
  function tell() { try { window.dispatchEvent(new Event('resize')); } catch (e) { } }
  // full evaluation, synchronous (one task: the browser paints only the final zoom)
  // transitions off while the zoom is probed, so probing never animates anything (all in one task: nothing is painted)
  function still(on) { if (on) { if (!D.getElementById('gx-wide-still')) { var s = D.createElement('style'); s.id = 'gx-wide-still'; s.textContent = '*,*::before,*::after{transition:none!important}'; (D.head || H).appendChild(s); } }
    else { void H.offsetHeight; getComputedStyle(D.body || H).color; var e = D.getElementById('gx-wide-still'); if (e) e.remove(); } }
  function evaluate() {
    if (busy) return; busy = true; still(true);
    try {
      var old = z; set(1);
      if (off() || !eligible()) { why = off() ? 'off' : 'small'; base = null; if (old !== 1) tell(); return; }
      var els = content(), f = fill(els); seen = els.length; lastF = f;
      if (!els.length) { why = 'empty'; base = null; return; }
      if (fullBoard(els)) { why = 'full-board'; base = null; if (old !== 1) tell(); return; }
      if (f >= FILLED) { why = 'fills ' + Math.round(f * 100) + '%'; base = null; if (old !== 1) tell(); return; }
      var b0 = cut(els), hi = Math.min(2.4, innerWidth / 1100, innerHeight / 680, cap), lo = 1;
      base = { bad: b0, els: els.length };
      if (hi < 1.08) { why = 'no room'; if (old !== 1) tell(); return; }
      set(hi); if (!worse(cut(els), b0)) lo = hi; else for (var k = 0; k < 6; k++) { var m = (lo + hi) / 2; set(m); if (!worse(cut(els), b0)) lo = m; else hi = m; }
      lo = Math.floor(lo * 100) / 100; if (lo < 1.08) lo = 1;
      if (Math.abs(lo - old) < .06 * old && old !== 1 && old <= cap) lo = old;   // hysteresis: no jitter between near values
      set(lo); fzAt = lo > 1 ? fill(els) : 0; why = lo > 1 ? 'on (fill ' + Math.round(f * 100) + '% at 1)' : 'no fit';
      if (lo !== old) { tell(); verify(lo); }
    } finally { still(false); busy = false; }
  }
  // the zoom just changed: the game relayouts on its own (resize handlers, positions computed from rects). If that damages the
  // layout within 0.6 s, halve the boost, then switch off for this window size.
  function verify(at) { [250, 600].forEach(function (ms) { setTimeout(function () {
    if (z !== at || busy || !base) return; var els = content();
    if (worse(cut(els), base.bad)) { shrink(at); evaluate(); } }, ms); }); }
  // damage at zoom `at`: halve the boost; a second hit at the same zoom (or a small boost) switches it off for this window size
  function shrink(at) { cap = strike === at || at < 1.16 ? 1 : 1 + (at - 1) / 2; strike = at; if (cap < 1.08) { cap = 1; why = 'off: damage'; } }
  // The size may change only together with a new screen that the player's own tap opened (looked at 60-950 ms after the tap: panels slide in). Later
  // it is frozen: a page that rescales by itself in the middle of a turn is worse than one that is a little small (owner, 22 Dec).
  // The slow timer only repairs damage (something cut off, twice in a row) and can never enlarge.
  var seen = 0, pend = 0, lastF = 0;
  function newScreen(els) { return Math.abs(els.length - seen) > Math.max(10, seen * .35) || Math.abs(fill(els) - (z === 1 ? lastF : fzAt)) > .22; }
  function look() {
    if (busy || off() || !eligible() || D.visibilityState !== 'visible') return;
    var els = content(); if (!els.length) return;
    if (newScreen(els)) { cap = 9; strike = 0; evaluate(); }
    else if (z !== 1 && base && worse(cut(els), base.bad)) { cap = z; evaluate(); }
  }
  var looks = []; function tapped() { looks.forEach(clearTimeout); looks = [60, 200, 400, 650, 950].map(function (ms) { return setTimeout(look, ms); }); }
  function check() {
    if (busy) return; if (off() || !eligible()) { if (z !== 1) evaluate(); return; }
    if (z === 1 || !base) { pend = 0; return; }
    if (worse(cut(content()), base.bad)) { if (pend) { pend = 0; shrink(z); evaluate(); } else pend = 1; } else pend = 0;
  }
  function resized() { var k = innerWidth + 'x' + innerHeight; if (k === vkey) return; vkey = k; cap = 9; strike = 0; clearTimeout(resized.t); resized.t = setTimeout(evaluate, 150); }
  function start() {
    if (std() === false) { why = 'engine'; return; }
    if (H.style.zoom || getComputedStyle(H).zoom !== '1') { why = 'game zoom'; return; }   // the game zooms the root itself
    vkey = innerWidth + 'x' + innerHeight; if (eligible()) { evaluate(); setTimeout(evaluate, 900); }
    addEventListener('resize', function (e) { if (e.isTrusted) resized(); });
    ['click', 'keyup'].forEach(function (t) { addEventListener(t, function (e) { if (e.isTrusted && (t === 'click' || e.key === 'Enter' || e.key === ' ')) tapped(); }, true); });
    setInterval(function () { if (eligible() || z !== 1) check(); }, 1500);
  }
  window.GXW = { get z() { return z; }, get why() { return why; }, eval: evaluate, damage: function (v) { var o = z; set(v); var r = cut(content()); set(o); return r; } };
  if (D.readyState === 'complete') start(); else addEventListener('load', function () { setTimeout(start, 300); });
})();
