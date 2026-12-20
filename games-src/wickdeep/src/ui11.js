// ui11: TABLE LAYOUT (fix1). Phone: the board is exactly as tall as the room needs at full width, the hand takes the rest
// (3 full cards + a peek and a swipe hint, cards fill the height), one-line hero bar, Go sits in the plan row.
// PC: goal + initiative in the top bar, board fills the space above one fitted card row, plan slots + Go docked right.
// Presentation only: reads G/D, never changes rules.
(function () {
  var q = function (s, r) { return (r || document).querySelector(s); };
  var PH = function () { return matchMedia('(max-width:700px)').matches; };
  var BAR = function () { return q('.gx-bar'); };
  var LSP = function () { return matchMedia('(orientation:landscape) and (max-height:500px) and (hover:none)').matches; };   // a phone held sideways (the hand sits in a side column)
  // goal chip into the top bar (all sizes); initiative order too on wide screens
  function toBar() {
    var bar = BAR(), sp = q('.gx-bar .gx-sp'); if (!bar || !sp) return;
    var want = PH() ? $('board') : bar;   // phone: goal + order share one row on the board's top corners
    ['goalchip', 'order'].forEach(function (id) { var e = $(id); if (e && e.parentNode !== want) { if (want === bar) bar.insertBefore(e, sp); else want.appendChild(e); } });
  }
  // the room's world box (same formula as ui8)
  function roomBox() {
    var ks = Object.keys(G.hex).filter(function (k) { return E.seen(G, k); }); if (!ks.length) return null;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    ks.forEach(function (k) { var w = hexWorld(k); x0 = Math.min(x0, w.x); x1 = Math.max(x1, w.x); y0 = Math.min(y0, w.y); y1 = Math.max(y1, w.y); });
    return { x0: x0, x1: x1, y0: y0, y1: y1, w: x1 - x0 + SQ3 + 0.3, h: y1 - y0 + 2.3 };
  }
  function topRes() {   // board px covered by the coach strip and (phone) the order row
    var b = $('board').getBoundingClientRect(), t = 0;
    ['nstrip', 'order', 'goalchip'].forEach(function (id) { var e = $(id); if (!e || e.hidden || !e.offsetParent || !b.height || !$('board').contains(e)) return; var r = e.getBoundingClientRect(); if (r.height && r.top < b.top + b.height * 0.4) t = Math.max(t, r.bottom - b.top); });
    return t;
  }
  var M = function () { return BW < 500 ? 8 : 12; };
  fitCam = function (force) {
    if (!G || (!CAM.fit && !force)) return;
    var r = roomBox(); if (!r) return;
    var top = topRes() + 4, bot = underDock() + M(), aw = BW - 2 * M(), ah = BH - top - bot;
    var fitZ = Math.min(BW >= 800 ? 96 : 72, aw / r.w, ah / r.h), minZ = BW < 700 ? 22 : 12;   // phones: figures never shrink below a readable size
    CAM.z = Math.max(minZ, fitZ);
    CAM.x = (r.x0 + r.x1) / 2;
    var yc = top + ah / 2;   // screen y of the room centre
    CAM.y = (r.y0 + r.y1) / 2 + 0.15 - (yc - BH / 2) / CAM.z;
    var sb = WD_ROOMBOX(); CAM.y += ((sb.t + sb.b) / 2 - yc) / CAM.z;   // toScreen has its own offsets: centre on the measured box
    var fk = BW < 700 && fitZ < 44 ? figKeys() : [];   // round 4, phones: several open rooms would shrink to a small picture in a dark board: frame the fight (every live figure) instead, cleared rooms may slide out
    if (fk.length) { var fx0 = 1e9, fx1 = -1e9, fy0 = 1e9, fy1 = -1e9; fk.forEach(function (k) { var w = hexWorld(k); fx0 = Math.min(fx0, w.x); fx1 = Math.max(fx1, w.x); fy0 = Math.min(fy0, w.y); fy1 = Math.max(fy1, w.y); });
      var z2 = Math.min(72, aw / (fx1 - fx0 + SQ3 + 1.8), ah / (fy1 - fy0 + 3.4)); if (z2 > fitZ * 1.15) { CAM.z = Math.max(minZ, z2); CAM.x = (fx0 + fx1) / 2; CAM.y = (fy0 + fy1) / 2 - (yc - BH / 2) / CAM.z + 18 / CAM.z; frameFigs(top, bot); return; } }
    if (fitZ < minZ) {   // the open rooms do not fit at that size: centre on the heroes (pan or zoom out to see the rest)
      var hs = E.liveHeroes(G).filter(function (f) { return f.pos; }); if (hs.length) { var cx = 0, cy = 0; hs.forEach(function (f) { var w = hexWorld(f.pos); cx += w.x; cy += w.y; }); CAM.x = cx / hs.length; CAM.y += cy / hs.length - (r.y0 + r.y1) / 2; }
      if (typeof clampCam === 'function') clampCam();
    }
    frameFigs(top, bot);
  };
  // every live figure (heroes and foes, with their badges and HP bars) sits in the free board, never under the hand, the top row or a screen edge:
  // pan only as far as needed, zoom out only when they cannot fit
  function underDock() {   // board px hidden under the hand panel, however it is laid out (overlay on PC, a prompt or played card that grows over the board on phones)
    var d = $('dock'), b = $('board'); if (!d || !b || !d.offsetParent) return dockOver(); var dr = d.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (dr.left >= br.right - 1 || dr.right <= br.left + 1) return dockOver(); return Math.max(dockOver(), Math.min(BH, br.bottom - dr.top));
  }
  function figKeys() { var ks = G.figs.filter(function (f) { return f.pos && f.hp > 0 && E.seen(G, f.pos); }).map(function (f) { return f.pos; }); Object.keys(UI.glow || {}).forEach(function (k) { if (ks.indexOf(k) < 0 && G.hex[k] && E.seen(G, k)) ks.push(k); }); return ks; }   // gate fix: lit hexes (move / target) must be tappable too, so they are framed with the figures
  function figScreenBox(ks) { var b = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }, R = CAM.z; ks.forEach(function (k) { var s = toScreen(k); b.l = Math.min(b.l, s.x - R * 0.95); b.r = Math.max(b.r, s.x + R * 0.95); b.t = Math.min(b.t, s.y - R * 1.15); b.b = Math.max(b.b, s.y + R * 1.05); }); return b; }
  function frameFigs(top, bot) {
    var ks = figKeys(); if (!ks.length) return;
    var m = M(), lo = top, hi = BH - bot, aw = BW - 2 * m, ah = hi - lo; if (ah < 40) return;
    var b = figScreenBox(ks), z = Math.min(CAM.z, CAM.z * aw / (b.r - b.l), CAM.z * ah / (b.b - b.t));
    if (z < CAM.z - 0.5) { CAM.z = Math.max(14, z); b = figScreenBox(ks); }
    var dx = b.r - b.l > aw ? (b.l + b.r) / 2 - BW / 2 : b.l < m ? b.l - m : b.r > BW - m ? b.r - (BW - m) : 0;
    var dy = b.b - b.t > ah ? (b.t + b.b) / 2 - (lo + hi) / 2 : b.t < lo ? b.t - lo : b.b > hi ? b.b - hi : 0;
    CAM.x += dx / CAM.z; CAM.y += dy / CAM.z;
  }
  function figsOff() { if (!G || G.done || !BH) return false; var ks = figKeys(); if (!ks.length) return false; var b = figScreenBox(ks), top = topRes() + 2, hi = BH - underDock() - 2; return b.l < 0 || b.r > BW || b.t < top || b.b > hi; }
  var userAt = 0, pd = null, bd0 = $('board');   // a real pan, pinch or zoom (not a tap to speed turns up): leave the player's view alone for a while
  if (bd0) { bd0.addEventListener('pointerdown', function (e) { pd = { x: e.clientX, y: e.clientY }; }, { passive: true, capture: true });
    bd0.addEventListener('pointermove', function (e) { if (pd && Math.abs(e.clientX - pd.x) + Math.abs(e.clientY - pd.y) > 10) userAt = Date.now(); }, { passive: true, capture: true });
    addEventListener('pointerup', function () { pd = null; }, { passive: true });
    bd0.addEventListener('wheel', function () { userAt = Date.now(); }, { passive: true, capture: true });
    ['zin', 'zout'].forEach(function (id) { var z = $(id); if (z) z.addEventListener('click', function () { userAt = Date.now(); }); }); }
  function keepFigs() { if (Date.now() - userAt > 5000 && figsOff()) { CAM.fit = true; fitCam(true); draw(); } }
  function keepBig() {   // the board grew back (hand shrank) after a coach pan or a squeeze: zoom back in so the room fills the board, unless the player zoomed or panned in the last minute
    if (!G || G.done || !BH || Date.now() - userAt < 60000) return; var c0 = { x: CAM.x, y: CAM.y, z: CAM.z, fit: CAM.fit }; fitCam(true);
    if (CAM.z > c0.z * 1.2 && !figsOff()) { CAM.fit = true; draw(); } else { CAM.x = c0.x; CAM.y = c0.y; CAM.z = c0.z; CAM.fit = c0.fit; }
  }   // the hand grew, a new room, the coach panned: bring every figure back on screen
  // phone: size the dock so the board is just tall enough for the room at full width
  var sizing = false;
  function sizeDock() {
    var dock = $('dock'); if (!dock) return;
    if (!PH() || !G || UI.mode !== 'play') { if (dock.style.height) { dock.style.height = ''; dock.style.maxHeight = ''; } return; }
    var r = roomBox(); if (!r || sizing) return;
    var bar = BAR().getBoundingClientRect(), avail = innerHeight - bar.bottom;
    var need = topRes() + 4 + Math.min(72, (BW - 2 * M()) / r.w) * r.h + M() + 6;
    var minDock = innerHeight < 640 && q('#tray.hand3') && !q('#tray.hand3 .fan.grid') ? Math.min(avail * 0.55, 276 + (parseFloat(getComputedStyle(dock).paddingBottom) || 0))   // short phones while choosing cards: no card pictures, the board keeps room
      : Math.min(avail * 0.62, (innerWidth < innerHeight && q('#tray.hand3 .fan.grid') ? (innerHeight <= 700 ? 244 : 280) : 318) + (parseFloat(getComputedStyle(dock).paddingBottom) || 0));   // small phones picking cards: no hero bar, shorter hand rows (style.css), the board keeps the room
    var dh = Math.round(Math.max(minDock, Math.min(avail * 0.62, avail - need)));
    if (innerWidth < innerHeight && q('#tray.hand3 .fan.grid')) dh = Math.round(minDock);   // r7: picking cards on a phone: the hand takes only what its 2 rows need, the board gets the rest
    if (!q('#tray.hand3')) dh = Math.min(dh, Math.round(avail * 0.5));   // fixall: after Go the board keeps >= half the screen
    var tight = !q('#tray.hand3') && !!q('#tray .cd.play'); dock.classList.toggle('tight', tight); if (tight) { var pc = q('#tray .cd.play'), fit = pc.scrollHeight + dock.offsetHeight - pc.offsetHeight + 2; dh = Math.min(dh, Math.max(Math.round(avail * 0.44), Math.round(fit))); }   // round 4: playing a card: a compact card (no picture), the board gets the room for the whole fight; small phones: never less than the whole card (its basic Attack/Move row was cut at 375x553)
    var tr = $('tray'), hb = $('herobar'), pr = $('promptrow'), empty = tr && !tr.querySelector('.cd, button, [role=button], .inspd, .cdet, .info') && !(pr && pr.querySelector('button:not([hidden])'));   // by content, never by height (a slim dock squeezes its content to 0 px)
    dock.classList.toggle('slim', !!empty);
    if (empty && hb && dock.contains(hb)) dh = Math.round(hb.offsetHeight + 16 + (parseFloat(getComputedStyle(dock).paddingBottom) || 0));   // turns playing out: nothing to tap in the dock, the board gets the room
    var trEmpty = tr && !tr.querySelector('.cd, button, [role=button], .inspd, .cdet, .info, .itm, .mcardv');
    dock.classList.toggle('thin', !empty && !!trEmpty && !q('#tray.hand3'));
    if (!empty && trEmpty && pr && hb && dock.contains(hb)) dh = Math.min(dh, Math.round(Math.max(pr.scrollHeight, 44) + hb.scrollHeight + 22 + (parseFloat(getComputedStyle(dock).paddingBottom) || 0)));   // only a button (Skip, Attack): a slim bar, the board gets the room
    if (q('#tray.hand3 .fan.grid')) dock.classList.remove('slim');
    if (Math.abs(dock.offsetHeight - dh) < 4) return;
    sizing = true; dock.style.height = dock.style.maxHeight = dh + 'px';
    requestAnimationFrame(function () { sizing = false; resize(); });
  }
  // fit the hand: phone = 3 full cards + peek; wide = all cards in one row
  function fitHand() {
    var fan = q('#tray.hand3 .fan'); if (!fan) return;
    var n = fan.querySelectorAll('.cd').length || 1, gap = 6;
    if (PH() || LSP()) {   // phone (either way up): every card whole on screen in 2 rows (compact faces; long-press for every word), no sideways scroll
      fan.style.removeProperty('--fw'); fan.classList.add('grid'); fan.style.setProperty('--cols', Math.max(4, Math.ceil(n / 2))); fan.scrollLeft = 0;
      swipeHint(fan); return;
    }
    var w = fan.clientWidth - 16, cw = Math.floor((w - (n - 1) * gap) / n);
    var fw = Math.max(124, Math.min(150, cw)); fan.style.setProperty('--fw', fw + 'px');   // fixall: >= 124px so ability text stays >= 14px
    // too many for one row: 2 rows of compact cards (name, actions in words; no picture) so every card is whole on screen, no sideways scroll
    var two = n * fw + (n - 1) * gap > w; fan.classList.toggle('grid', two); fan.classList.toggle('grid2', two);
    if (two) { fan.style.setProperty('--cols', Math.ceil(n / 2)); fan.scrollLeft = 0; }
    arrows(fan);
  }
  // PC: when the hand is wider than its row, arrows at both ends scroll it (never under the plan panel)
  function arrows(fan) {
    var tr = $('tray'), mk = function (d) {
      var b = q('.harr.' + d, tr); if (b) return b;
      b = document.createElement('button'); b.type = 'button'; b.className = 'harr ' + d; b.setAttribute('aria-label', d === 'l' ? 'Scroll hand left' : 'Scroll hand right');
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + (d === 'l' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
      b.addEventListener('click', function (e) { e.stopPropagation(); var f = q('#tray.hand3 .fan'); if (f) f.scrollBy({ left: (d === 'l' ? -1 : 1) * f.clientWidth * 0.7, behavior: 'smooth' }); });
      tr.appendChild(b); return b;
    };
    var L = mk('l'), R = mk('r'), fr = fan.getBoundingClientRect(), tb = tr.getBoundingClientRect();
    var upd = function () { L.hidden = fan.scrollLeft < 4; R.hidden = fan.scrollWidth - fan.clientWidth - fan.scrollLeft < 4; };
    L.style.left = (fr.left - tb.left + 2) + 'px'; R.style.left = (fr.right - tb.left - 38) + 'px';
    upd(); if (!fan._ar) { fan._ar = 1; fan.addEventListener('scroll', upd, { passive: true }); }
  }
  function swipeHint(fan) {
    var tr = $('tray'), h = q('.swipe:not(.l)', tr);
    if (!h) { h = document.createElement('button'); h.type = 'button'; h.className = 'swipe'; h.setAttribute('aria-label', 'More cards: scroll the hand'); h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'; h.addEventListener('click', function (e) { e.stopPropagation(); var f = q('#tray.hand3 .fan'); if (f) f.scrollBy({ left: f.clientWidth * 0.7, behavior: 'smooth' }); }); tr.appendChild(h); }
    var hl = q('.swipe.l', tr);
    if (!hl) { hl = document.createElement('button'); hl.type = 'button'; hl.className = 'swipe l'; hl.setAttribute('aria-label', 'Earlier cards: scroll the hand back'); hl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'; hl.addEventListener('click', function (e) { e.stopPropagation(); var f = q('#tray.hand3 .fan'); if (f) f.scrollBy({ left: -f.clientWidth * 0.7, behavior: 'smooth' }); }); tr.appendChild(hl); }
    var upd = function () { var more = fan.scrollWidth - fan.clientWidth - fan.scrollLeft > 8; h.hidden = !more; hl.hidden = fan.scrollLeft < 8; fan.classList.toggle('more', more); };
    upd(); if (!fan._sw) { fan._sw = 1; fan.addEventListener('scroll', upd, { passive: true }); }
  }
  // Go lives in the plan row, glowing only when the plan is complete
  function goInPlan() {
    var go = $('readybtn'), row = q('#tray.hand3 .planrow'); if (!go || !row) return;
    if (go.parentNode !== row) row.appendChild(go);
    var rb = $('lrbtn'); if (rb && rb.parentNode !== row) row.insertBefore(rb, go);
    var hn = $('hintbtn'); if (hn && hn.parentNode !== row) row.insertBefore(hn, rb && rb.parentNode === row ? rb : go);   // quiet guide: Hint sits with Go while picking cards   // the long rest is a choice of card selection: keep it next to Go on every screen
    go.textContent = 'Go'; go.classList.toggle('ready', !go.disabled);
    go.setAttribute('aria-label', go.disabled ? 'Go (pick 2 cards first)' : 'Go: play these 2 cards');
  }
  // zoom buttons step aside (hidden; pinch and drag still zoom) while any figure stands under them, so no monster or hero is covered
  function zoomAside() {
    var zb = $('zoombox'), bd = $('board'); if (!zb || !bd || !G || UI.mode !== 'play') { document.body.classList.remove('zfig'); return; }
    var z = zb.getBoundingClientRect(), b = bd.getBoundingClientRect(), rr = CAM.z * 0.9, hit = false;
    if (z.width) G.figs.forEach(function (f) { if (hit || !f.pos || f.hp <= 0 || !E.seen(G, f.pos)) return; var p = toScreen(f.pos), x = b.left + p.x, y = b.top + p.y;
      if (x + rr > z.left && x - rr < z.right && y + rr > z.top && y - rr < z.bottom) hit = true; });
    if (!hit && z.width) hit = [].some.call(document.querySelectorAll('#hot .hot'), function (h) { var r = h.getBoundingClientRect(); return r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom; });   // a lit hex under the zoom buttons: step them aside too
    document.body.classList.toggle('zfig', hit);
  }
  setInterval(zoomAside, 300);
  // phone toast sits over the board (the dock height changes with the phase; a fixed offset landed on Continue and the cards)
  var _to = toast; toast = function (t) { _to(t); var el = $('toast'), dk = $('dock'); if (!el || !dk || !(PH() || LSP())) return; var bd = $('board'), br = bd && bd.getBoundingClientRect(); var ns = $('nstrip'), nr = ns && ns.offsetParent && ns.getBoundingClientRect(); if (nr && nr.height) { el.style.setProperty('top', Math.round(nr.top) + 'px', 'important'); el.style.setProperty('left', Math.round(nr.left) + 'px', 'important'); el.style.setProperty('transform', 'none', 'important'); el.style.setProperty('min-height', Math.round(nr.height) + 'px', 'important'); el.style.setProperty('width', Math.round(nr.width) + 'px', 'important'); el.style.setProperty('max-width', 'none', 'important'); el.style.setProperty('display', 'flex', 'important'); el.style.alignItems = el.style.justifyContent = 'center'; el.style.boxSizing = 'border-box'; el.style.setProperty('bottom', 'auto', 'important'); el.style.pointerEvents = 'none'; el.style.setProperty('height', 'auto', 'important'); el.style.setProperty('min-height', Math.round(Math.max(nr.height, ns.scrollHeight)) + 'px', 'important'); ns.style.visibility = 'hidden'; clearTimeout(ns._tt); ns._tt = setTimeout(function () { ns.style.visibility = ''; }, 1700); } else if (br && br.height) { el.style.setProperty('top', Math.round(br.top + br.height * 0.3) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); el.style.pointerEvents = 'none'; } };   // over the instruction strip for its 1.6 s (never over a figure, the hand, Go or the zoom buttons); no strip: the board's middle
  var _rd = renderDock; renderDock = function () {
    _rd(); toBar(); goInPlan(); fitHand();
    $('dock').classList.toggle('sel', !!q('#tray.hand3'));
    sizeDock();
  };
  addEventListener('resize', function () { toBar(); fitHand(); setTimeout(sizeDock, 60); });
  var _rs = window.resize; if (typeof _rs === 'function') resize = function () { _rs(); fitHand(); keepFigs(); };
  var _rf2 = refresh; refresh = function () { _rf2(); keepFigs(); };
  if (window.ResizeObserver && $('board')) { var rzq = 0; new ResizeObserver(function () { if (rzq) return; rzq = requestAnimationFrame(function () { rzq = 0; var b = $('board'); if (G && b && (Math.abs(b.clientHeight - BH) > 2 || Math.abs(b.clientWidth - BW) > 2)) resize(); }); }).observe($('board')); }   // the hand grew or shrank (a played card shown, a slim bar): the board re-measures at once, so the room never sits under the hand
  setInterval(function () { if (G && UI.mode === 'play') { toBar(); sizeDock(); } if (G && !G.done) { keepFigs(); keepBig(); } }, 700);
  // the dock is sized when the tray's content changes (cards can arrive after renderDock's own sizing; a slim dock must never hold cards)
  var sdq = 0; if (window.MutationObserver && $('tray')) new MutationObserver(function () { if (sdq) return; sdq = requestAnimationFrame(function () { sdq = 0; if (G && UI.mode === 'play') { fitHand(); sizeDock(); } }); }).observe($('tray'), { childList: true });
  // event plates (the played card, the luck card) sit in a free band of the board, never over a figure, the top row or the hand
  function placePlate(el) {
    if (!el || !G || !BH) return; var h = el.offsetHeight, w = el.offsetWidth; if (!h) return;
    var R = CAM.z, l = BW / 2 - w / 2 - 4, r = BW / 2 + w / 2 + 4, boxes = figKeys().map(function (k) { var p = toScreen(k); return [p.x - R, p.x + R, p.y - R * 1.2, p.y + R * 1.1]; });
    var lo = topRes() + 6, hi = BH - underDock() - h - 8, free = function (y) { return !boxes.some(function (b) { return b[1] > l && b[0] < r && b[3] > y && b[2] < y + h; }); };
    var y = lo; if (!free(lo)) { y = hi; for (var t = lo; t <= hi; t += 8) if (free(t)) { y = t; break; } }
    el.style.top = Math.max(0, Math.round(y)) + 'px';
  }
  if (window.WDFeel && WDFeel.card) { var _wc = WDFeel.card; WDFeel.card = function () { _wc.apply(this, arguments); var cs = document.querySelectorAll('#board .wdcard'); placePlate(cs[cs.length - 1]); }; }
  if ($('modc')) new MutationObserver(function () { var mc = $('modc'); if (!mc.hidden) placePlate(mc); }).observe($('modc'), { childList: true });
  // story banner never sits over an open window
  var mo = new MutationObserver(function () { document.body.classList.toggle('wd-win', !!q('.gx-drawer.on, .gx-drawer.open, #insp:not([hidden])')); });
  mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
})();
