// ui11: TABLE LAYOUT. The board keeps ONE size and place in every step of a turn; only the content of the hand panel changes.
// Phone: hand panel of a fixed height under the board (style.css .gx-dock). PC desk: one panel right of the board with the guide line,
// the main button and the cards. The camera shows the whole open map when it is readable; otherwise it stands still and pans only
// when something you need is off the screen. Presentation only: reads G/D, never changes rules.
(function () {
  var q = function (s, r) { return (r || document).querySelector(s); };
  var PH = function () { return matchMedia('(max-width:700px)').matches; };
  var BAR = function () { return q('.gx-bar'); };
  var LSP = function () { return matchMedia('(orientation:landscape) and (max-height:500px) and (hover:none)').matches; };   // a phone held sideways (the hand sits in a side column)
  // goal chip into the top bar (all sizes); initiative order too on wide screens
  function toBar() {
    var bar = BAR(), sp = q('.gx-bar .gx-sp'); if (!bar || !sp) return;
    var want = PH() ? $('board') : bar;   // phone: the goal sits in the board's corner; the order of the round lies on the board at every size
    ['goalchip', 'order'].forEach(function (id) { var e = $(id); var w = id === 'order' ? $('board') : want; if (e && e.parentNode !== w) { if (w === bar) bar.insertBefore(e, sp); else w.appendChild(e); } });
    var ns = $('nstrip'), db = $('dockbody'), home = isDesk() ? db : $('board'); if (ns && ns.parentNode !== home) home.insertBefore(ns, isDesk() ? db.firstChild : null);   // PC: the guide line heads the hand panel
  }
  // the room's world box (same formula as ui8)
  function roomBox() {
    var ks = Object.keys(G.hex).filter(function (k) { return E.seen(G, k); }); if (!ks.length) return null;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    ks.forEach(function (k) { var w = hexWorld(k); x0 = Math.min(x0, w.x); x1 = Math.max(x1, w.x); y0 = Math.min(y0, w.y); y1 = Math.max(y1, w.y); });
    return { x0: x0, x1: x1, y0: y0, y1: y1, w: x1 - x0 + SQ3 + 0.3, h: y1 - y0 + 2.3 };
  }
  function inLesson() { return !!(window.GXST && GXST.active && GXST.active()); }
  // the line stands on the side of the map where my heroes begin, the whole adventure long
  var side = { k: '', up: false };
  function lineUp() { if (!isDesk() || !G || !G.starts || !G.starts.length) return side.up; var k = G.sc; if (side.k !== k) { var ys = Object.keys(G.hex).map(function (h) { return hexWorld(h).y; }), m = G.starts.reduce(function (a, h) { return a + hexWorld(h).y; }, 0) / G.starts.length; side = { k: k, up: m < (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2 }; } return side.up; }
  function topRes() {   // board px kept free for the guide line (or the lesson card) and the order row: a fixed number, so a longer sentence never moves the map
    if (isDesk()) return 104 + (lineUp() ? 66 : 0); if (PH()) return (inLesson() ? 118 : 0) + 48;
    var b = $('board').getBoundingClientRect(), t = 0;
    ['nstrip', 'order', 'goalchip'].forEach(function (id) { var e = $(id); if (!e || e.hidden || !e.offsetParent || !b.height || !$('board').contains(e)) return; var r = e.getBoundingClientRect(); if (r.height && r.top < b.top + b.height * 0.4) t = Math.max(t, r.bottom - b.top); });
    return t;
  }
  function botRes() { return isDesk() ? lineUp() ? 0 : 84 : PH() ? (G.hands ? 46 : 0) + (inLesson() ? 0 : 44) : 0; }   // and below the map: the line, my small buttons
  // PC: what is answered on the board (a tile, a foe) is asked on the board: the line, its buttons and my modifier card stand under the map. Everything about cards stays over the cards
  var bs = document.createElement('div'), bl = document.createElement('div'); bs.id = 'bstrip'; bl.id = 'bline'; bs.hidden = true; bs.appendChild(bl); $('board').appendChild(bs);
  window.WDSEAT = function () {
    var ns = $('nstrip'), pb = $('pbtns'), on = isDesk() && !!G && !G.done && !UI.busy && !UI.insp && UI.mode === 'play' && !!G.ask && !ns.hidden && /^(start|move|target|place|push|summon|heal|cmd|cmdtgt|cmdhex|aoe|dig|end)$/.test(UI.walk === G.ask ? 'move' : G.ask.h), home = on ? bs : $('promptrow');
    if (bl.textContent !== ns.textContent) bl.textContent = ns.textContent; if (bs.hidden === on) bs.hidden = !on; bs.classList.toggle('up', lineUp()); ns.style.visibility = on ? 'hidden' : ''; if (pb.parentNode !== home) home.appendChild(pb);
    var c = q('#tray #mycard'), t = q('#tray .aimt'); if (c && on || !UI.aim || !on) bs.querySelectorAll('#mycard,.aimt').forEach(function (e) { e.remove(); }); if (c && on) { bs.insertBefore(c, pb); if (t) bs.insertBefore(t, pb); }
  };
  var M = function () { return BW < 500 ? 8 : 12; };
  var ZROOM = 20.5, ZMIN = 23, held = '';   // hex radius. ZROOM: the whole open map shows as long as a piece stays 32 px
  fitCam = function (force) {
    if (!G || (!CAM.fit && !force)) return;
    var r = roomBox(); if (!r) return;
    var dk = isDesk(), top = topRes() + 4, bot = underDock() + M() + botRes(), aw = dk ? BW * 0.92 : BW - 2 * M(), ah = dk ? (BH - top - botRes()) * 0.97 : BH - top - bot, yc = dk ? top + (BH - top - botRes()) / 2 : top + ah / 2, cap = BW >= 800 || dk ? 84 : 60;
    var key = [G.sc, Object.keys(G.rev || {}).join(), BW, BH, top].join('|'), z = Math.min(cap, aw / r.w, ah / r.h), off = (yc - BH / 2 - 18);
    if (z >= ZROOM) { CAM.z = z; CAM.x = (r.x0 + r.x1) / 2; CAM.y = (r.y0 + r.y1) / 2 - off / z; held = key; return; }
    // the open rooms do not fit at a readable size: one zoom for this map, and a pan only when the actor or a lit hex is off the screen
    z = Math.max(ZMIN, Math.min(30, aw / r.w, ah / r.h * 1.3)); var same = held === key && Math.abs(CAM.z - z) < 0.01;
    if (same && !figsOff()) return;
    var ks = needKeys(); if (!ks.length) return; var fits = function (l) { var b = keyBox(l); return b.w * z <= aw && b.h * z <= ah; };
    ks = ks.concat(nearKeys(ks[0])).reduce(function (l, k) { return l.indexOf(k) < 0 && (!l.length || fits(l.concat(k))) ? l.concat(k) : l; }, []);   // one pan brings in all that fits, so the next steps need none
    var b = keyBox(ks), hw = aw / 2 / z, hh = ah / 2 / z, y = CAM.y + off / z, x = CAM.x, near = function (v, lo, hi) { return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); };
    x = r.w <= 2 * hw ? (r.x0 + r.x1) / 2 : near(same ? x : (b.x0 + b.x1) / 2, (b.x0 + b.x1) / 2 + b.w / 2 - hw, (b.x0 + b.x1) / 2 - b.w / 2 + hw);
    y = near(same ? y : (b.y0 + b.y1) / 2, (b.y0 + b.y1) / 2 + b.h / 2 - hh, (b.y0 + b.y1) / 2 - b.h / 2 + hh);
    CAM.z = z; CAM.x = x; CAM.y = y - off / z; held = key;
  };
  function head3() { return window.WD3 && WD3.on && WD3.on() && PH() ? .7 : 0; }   // a standing figure reaches higher than a badge: its head stays below the faces of the round
  function keyBox(ks) { var b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }; ks.forEach(function (k) { var w = hexWorld(k); b.x0 = Math.min(b.x0, w.x); b.x1 = Math.max(b.x1, w.x); b.y0 = Math.min(b.y0, w.y); b.y1 = Math.max(b.y1, w.y); }); b.y0 -= head3(); b.w = b.x1 - b.x0 + SQ3 + 0.3; b.h = b.y1 - b.y0 + 2.5; return b; }
  function needKeys() {
    if (UI.busy && UI.focus && UI.focus.length) return UI.focus.slice();
    var hs = E.liveHeroes(G).filter(function (f) { return f.pos; }), a = (G.ask && E.fig(G, G.ask.h === 'place' ? G.ask.m : G.ask.id)) || (G.ask && G.ask.h === 'sel' && hs[UI.tab]) || hs[0], ks = a && a.pos ? [a.pos] : [];
    if (ks.length && G.ask && (G.ask.h === 'first' || G.ask.h === 'second')) nearKeys(ks[0]).forEach(function (k) { var f = E.figAt(G, k); if (f && f.team === 'm' && ks.indexOf(k) < 0 && E.dist(ks[0], k) <= 4) ks.push(k); });   // who I could hit is in view before I choose, so aiming never moves the map
    Object.keys(UI.glow || {}).forEach(function (k) { if (ks.indexOf(k) < 0 && G.hex[k] && E.seen(G, k)) ks.push(k); }); return ks;
  }
  function nearKeys(from) { return figKeys().sort(function (a, b) { return E.dist(from, a) - E.dist(from, b); }); }
  // the camera glides, it never cuts: run fn (which moves CAM), then travel there from the old view
  var gl = 0;
  function glide(fn) {
    var a = { x: CAM.x, y: CAM.y, z: CAM.z }, h0 = BH; fn(); var b = { x: CAM.x, y: CAM.y, z: CAM.z }; a.y += (BH - h0) / 2 / a.z; var id = ++gl;
    if (instant() || calm() || !G || Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) / 10 < 0.05) return Promise.resolve();
    CAM.x = a.x; CAM.y = a.y; CAM.z = a.z; drawNow(); UI.gliding = 1; var t0 = performance.now(), ms = UI.quick ? 120 : 320;
    return new Promise(function (res) { (function f() { if (id !== gl) return res(); UI.gliding = 1; var q = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - q, 3); CAM.x = a.x + (b.x - a.x) * e; CAM.y = a.y + (b.y - a.y) * e; CAM.z = a.z + (b.z - a.z) * e; draw(); if (q < 1) requestAnimationFrame(f); else { gl++; UI.gliding = 0; res(); } })(); });
  }
  window.camShow = function () { if (!CAM.fit && !figsOff()) return Promise.resolve(); return glide(function () { CAM.fit = true; fitCam(true); }); };
  // every live figure (heroes and foes, with their badges and HP bars) sits in the free board, never under the hand, the top row or a screen edge:
  // pan only as far as needed, zoom out only when they cannot fit
  function underDock() {   // board px hidden under the hand panel, however it is laid out (overlay on PC, a prompt or played card that grows over the board on phones)
    var d = $('dock'), b = $('board'); if (!d || !b || !d.offsetParent) return dockOver(); var dr = d.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (dr.left >= br.right - 1 || dr.right <= br.left + 1) return dockOver(); return Math.max(dockOver(), Math.min(BH, br.bottom - dr.top));
  }
  function figKeys() { var ks = G.figs.filter(function (f) { return f.pos && f.hp > 0 && E.seen(G, f.pos); }).map(function (f) { return f.pos; }); return ks; }
  function figScreenBox(ks) { var b = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }, R = CAM.z; ks.forEach(function (k) { var s = toScreen(k); b.l = Math.min(b.l, s.x - R * 0.95); b.r = Math.max(b.r, s.x + R * 0.95); b.t = Math.min(b.t, s.y - R * 1.15); b.b = Math.max(b.b, s.y + R * 1.05); }); b.t -= head3() * R; return b; }
  function figsOff() { if (!G || G.done || !BH) return false; var ks = needKeys(); if (!ks.length) return false; var b = figScreenBox(ks), top = topRes() + 2, hi = BH - underDock() - 2 - botRes(); return b.l < 0 || b.r > BW || b.t < top || b.b > hi; }
  var userAt = 0, pd = null, bd0 = $('board');   // a real pan, pinch or zoom (not a tap to speed turns up): leave the player's view alone for a while
  if (bd0) { bd0.addEventListener('pointerdown', function (e) { pd = { x: e.clientX, y: e.clientY }; }, { passive: true, capture: true });
    bd0.addEventListener('pointermove', function (e) { if (pd && Math.abs(e.clientX - pd.x) + Math.abs(e.clientY - pd.y) > 10) userAt = Date.now(); }, { passive: true, capture: true });
    addEventListener('pointerup', function () { pd = null; }, { passive: true });
    bd0.addEventListener('wheel', function () { userAt = Date.now(); }, { passive: true, capture: true });
    ['zin', 'zout'].forEach(function (id) { var z = $(id); if (z) z.addEventListener('click', function () { userAt = Date.now(); }); }); }
  function keepFigs() { if (G && !G.done && !UI.busy && Date.now() - userAt > 5000) camShow(); }   // the player's own pan or zoom stays until something needed is off the screen
  // which kind of step the hand panel shows (style.css lays each out inside the same fixed panel)
  function dockMode() {
    var dock = $('dock'); if (!dock) return;
    dock.classList.toggle('sel', !!q('#tray .planrow'));
    dock.classList.toggle('askd', !!q('#tray>.info, #tray>.inspd'));
  }
  // choosing one card out of several (lose one, take one back): the same grid of whole cards as the hand, never a row that runs off the edge
  function pickGrid() {
    var tr = $('tray'), cs = tr ? [].filter.call(tr.children, function (c) { return c.classList.contains('cd') && !c.classList.contains('play'); }) : []; if (!cs.length) return;
    var fan = document.createElement('div'); fan.className = 'fan'; tr.insertBefore(fan, cs[0]); cs.forEach(function (c) { fan.appendChild(c); });
    tr.className = 'hand3 pick1';
  }
  // fit the hand: phone = 3 full cards + peek; wide = all cards in one row
  function fitHand() {
    var fan = q('#tray.hand3 .fan'); if (!fan) return;
    var n = fan.querySelectorAll('.cd').length || 1, gap = 6;
    if (PH() || LSP()) {   // phone (either way up): every card whole on screen in 2 rows (compact faces; long-press for every word), no sideways scroll
      fan.style.removeProperty('--fw'); fan.classList.add('grid'); fan.style.setProperty('--cols', Math.min(5, Math.max(4, Math.ceil(n / 2)))); fan.scrollLeft = 0;
      [].forEach.call(fan.querySelectorAll('.nm'), function (nm) { var i = nm.parentNode.querySelector('.in'); if (i && i.parentNode !== nm) nm.insertBefore(i, nm.firstChild); var o = nm.closest('.cd').querySelector('.ord1'); if (o) o.textContent = o.textContent.charAt(0); });   // number and name are one heading of two lines
      swipeHint(fan); WDHAND.arc(fan); return;
    }
    if (isDesk()) {   // whole cards in rows beside the board; the picture goes when the rows would not fit the panel's height
      var cols = Math.min(fan.clientWidth < 480 ? 3 : n > 6 ? 4 : 3, Math.max(3, n)), db = $('dockbody'), fp = $('foeplan'), room = db.getBoundingClientRect().bottom - fan.getBoundingClientRect().top - 8 - (fp && fp.parentNode === db ? fp.offsetHeight + 12 : 0);
      fan.className = 'fan dk' + (room / Math.ceil(n / cols) < (cols === 4 ? 246 : 262) ? ' slimc' : ''); fan.style.setProperty('--cols', cols); fan.style.setProperty('--art', Math.round(Math.max(50, Math.min(170, room / Math.ceil(n / cols) - 200))) + 'px');
      // the cards tell how tall they really are: smaller pictures until the last row stands in the panel, no pictures when that is not enough
      for (var t = 0, over; t < 3 && (over = fan.getBoundingClientRect().top + fan.scrollHeight - db.getBoundingClientRect().bottom + 8) > 0 && !fan.classList.contains('slimc'); t++) { var art = parseInt(fan.style.getPropertyValue('--art'), 10) - Math.ceil(over / Math.ceil(n / cols)); if (art < 34) fan.classList.add('slimc'); else fan.style.setProperty('--art', art + 'px'); }
      WDHAND.arc(fan); return;
    }
    fan.classList.remove('dk', 'slimc');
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
  // the strip's real height, for what has to stand above it (table.css)
  if (window.ResizeObserver && $('nstrip')) new ResizeObserver(function () { var h = $('nstrip').offsetHeight; if (h) document.documentElement.style.setProperty('--nsh', h + 'px'); }).observe($('nstrip'));
  // phone toast sits over the board (the dock height changes with the phase; a fixed offset landed on Continue and the cards)
  var _to = toast; toast = function (t) { if (UI.busy && UI.cap) return; _to(t); var el = $('toast'), dk = $('dock'); if (!el || !dk || !(PH() || LSP() || isDesk())) return; var bd = $('board'), br = bd && bd.getBoundingClientRect(); var ns = $('nstrip'), nr = ns && ns.offsetParent && ns.getBoundingClientRect(); if (nr && nr.height) { el.style.setProperty('top', Math.round(nr.top) + 'px', 'important'); el.style.setProperty('left', Math.round(nr.left) + 'px', 'important'); el.style.setProperty('transform', 'none', 'important'); el.style.setProperty('min-height', Math.round(nr.height) + 'px', 'important'); el.style.setProperty('width', Math.round(nr.width) + 'px', 'important'); el.style.setProperty('max-width', 'none', 'important'); el.style.setProperty('display', 'flex', 'important'); el.style.alignItems = el.style.justifyContent = 'center'; el.style.boxSizing = 'border-box'; el.style.setProperty('bottom', 'auto', 'important'); el.style.pointerEvents = 'none'; el.style.setProperty('height', 'auto', 'important'); el.style.setProperty('min-height', Math.round(Math.max(nr.height, ns.scrollHeight)) + 'px', 'important'); el.classList.add('strip'); }   /* table.css hides the instruction while the note stands */ else if (br && br.height) { el.classList.remove('strip'); el.style.setProperty('top', Math.round(br.top + br.height * 0.3) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); el.style.pointerEvents = 'none'; } };   // over the instruction strip for its 1.6 s (never over a figure, the hand, Go or the zoom buttons); no strip: the board's middle
  var _rd = renderDock; renderDock = function () {
    _rd(); WDSEAT(); toBar(); goInPlan(); pickGrid(); dockMode(); fitHand(); if (window.renderFoePlan && isDesk()) renderFoePlan();
  };
  addEventListener('resize', function () { toBar(); fitHand(); });
  var _rs = window.resize; if (typeof _rs === 'function') resize = function () { glide(_rs); fitHand(); };
  var _rf2 = refresh; refresh = function () { _rf2(); keepFigs(); };
  if (window.ResizeObserver && $('board')) { var rzq = 0; new ResizeObserver(function () { if (rzq) return; rzq = requestAnimationFrame(function () { rzq = 0; var b = $('board'); if (G && b && (Math.abs(b.clientHeight - BH) > 2 || Math.abs(b.clientWidth - BW) > 2)) resize(); }); }).observe($('board')); }   // the hand grew or shrank (a played card shown, a slim bar): the board re-measures at once, so the room never sits under the hand
  setInterval(function () { if (G && UI.mode === 'play') { toBar(); dockMode(); } if (G && !G.done) { if (figsOff()) keepFigs(); } }, 700);
  // event plates (the played card, the luck card) sit in a free band of the board, never over a figure, the top row or the hand
  function placePlate(el) {
    if (!el || !G || !BH) return; var h = el.offsetHeight, w = el.offsetWidth; if (!h) return;
    var R = CAM.z, l = BW / 2 - w / 2 - 4, r = BW / 2 + w / 2 + 4, boxes = figKeys().map(function (k) { var p = toScreen(k); return [p.x - R, p.x + R, p.y - R * 1.2, p.y + R * 1.1]; });
    var ns = $('nstrip'), foot = PH() && ns && !ns.hidden ? ns.offsetHeight : 0;   // the phone's message strip lies over the board's foot
    var lo = topRes() + 6, hi = BH - underDock() - foot - h - 8, hit = function (y) { return boxes.reduce(function (n, b) { return n + (b[1] > l && b[0] < r ? Math.max(0, Math.min(b[3], y + h) - Math.max(b[2], y)) : 0); }, 0); };
    var y = lo, best = hit(lo); for (var t = lo; t <= hi && best > 0; t += 8) { var ht = hit(t); if (ht < best) { best = ht; y = t; } }   // the highest free band; none free = the one that hides least
    el.style.top = Math.max(0, Math.round(y)) + 'px';
  }
  if (window.WDFeel && WDFeel.card) { var _wc = WDFeel.card; WDFeel.card = function () { _wc.apply(this, arguments); var cs = document.querySelectorAll('#board .wdcard'); placePlate(cs[cs.length - 1]); }; }
  if ($('modc')) new MutationObserver(function () { var mc = $('modc'); if (!mc.hidden) placePlate(mc); }).observe($('modc'), { childList: true });
  // story banner never sits over an open window
  var mo = new MutationObserver(function () { document.body.classList.toggle('wd-win', !!q('.gx-drawer.on, .gx-drawer.open, #insp:not([hidden])')); });
  mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
})();
