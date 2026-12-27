// ui2: placement ghost (drag, rotate, flip, clean snap), moves, income moment, computer turns, game flow
function curPatch() { if (!G || UI.sel < 0) return null; var id = swOffer(G)[UI.sel]; return id == null ? null : swPriced(G, viewSeat(), PATCHES[id]); }
function curCells() { var p = curPatch(); return p ? p.or[UI.o] : null; }
function bbox(c) { var w = 0, ht = 0; c.forEach(function (q) { if (q[0] > w) w = q[0]; if (q[1] > ht) ht = q[1]; }); return [w + 1, ht + 1]; }
function ghostOk() { var c = curCells(); return !!c && swFits(G.board[viewSeat()], c, UI.gx, UI.gy); }
function clampG() { var c = curCells(); if (!c) return; var b = bbox(c); UI.gx = Math.max(0, Math.min(9 - b[0], UI.gx)); UI.gy = Math.max(0, Math.min(9 - b[1], UI.gy)); }
function drawGhost() { try { markLanding(); } catch (e) { }
  var old = $('#ghost'); if (old) old.remove(); var q = $('#quilt'), p = curPatch(); if (q && G.pend && !G.over && !UI.busy && !T2 && isHuman(swWho(G))) $$('.qc', q).forEach(function (e, i) { if (swPendOk(G, viewSeat(), i, G.pend.tool)) e.classList.add('tgt'); }); /* the free patch: every square it may lie on is lit */ if (!q || !p || G.over || G.pend) return; clampG(); var c = curCells(), b = bbox(c), ok = ghostOk(), set = {}; c.forEach(function (x) { set[x[0] + ',' + x[1]] = 1; });
  var cs = UI.cs, g = h('div#ghost.' + (ok ? 'ok' : 'bad'), { style: 'left:' + UI.gx * cs + 'px;top:' + UI.gy * cs + 'px;grid-template-columns:repeat(' + b[0] + ',' + cs + 'px);grid-template-rows:repeat(' + b[1] + ',' + cs + 'px);--pc:' + pcol(p.id), 'aria-hidden': 'true' });
  var fab = artHas(fabricStem(p.id)) ? 'url(media/' + fabricStem(p.id) + '.webp)' : '', fsz = Math.max(b[0], b[1]) * cs;   // W491 fix: the ghost shows the patch's fabric, not a flat block
  for (var y = 0; y < b[1]; y++) for (var x = 0; x < b[0]; x++) { var gc = h('div.gc' + (set[x + ',' + y] ? '' : '.hid')); if (fab && set[x + ',' + y]) { gc.style.backgroundImage = fab; gc.style.backgroundSize = fsz + 'px ' + fsz + 'px'; gc.style.backgroundPosition = (-x * cs) + 'px ' + (-y * cs) + 'px'; } g.appendChild(gc); }
  if (FAB) FAB.ghost(g); q.appendChild(g); sewBtn();
  // W470: legal squares glow (every square some legal spot of this turn of the patch would cover)
  var bd = G.board[viewSeat()], lg = {}; for (var yy = 0; yy + b[1] <= 9; yy++) for (var xx = 0; xx + b[0] <= 9; xx++) if (swFits(bd, c, xx, yy)) c.forEach(function (q2) { lg[(yy + q2[1]) * 9 + xx + q2[0]] = 1; });
  Array.prototype.forEach.call(q.querySelectorAll('.qc'), function (e, i) { e.classList.toggle('lg', !!lg[i]); }); if (window.QUILT3D) QUILT3D.touch();
}
function sewBtn() { // Sew it on stands at the patch, only while it fits there: under it, or above it near the lower edge
  var q = $('#quilt'), old = $('[data-a=sew]'), c = curCells(); if (old) old.remove(); if (!q || !c || G.over || G.pend || !ghostOk()) return; var b = bbox(c), cs = UI.cs, e = h('button.btn.go', { type: 'button', 'data-a': 'sew' }, 'Sew it on'); q.appendChild(e);
  var w = e.offsetWidth, ht = e.offsetHeight, y = (UI.gy + b[1]) * cs + 6; if (y + ht > 9 * cs) y = UI.gy * cs - ht - 6; e.style.left = Math.max(0, Math.min(9 * cs - w, (UI.gx + b[0] / 2) * cs - w / 2)) + 'px'; e.style.top = y + 'px';
}
function bestPlacement(pid, seat) { return aiBestPlace(G.board[seat], PATCHES[pid], G.rule ? { G: G, s: seat } : undefined); }
function selectOffer(k) { if (!t2Allow('offer', k)) return; if (UI.cdAt && Date.now() - UI.cdAt < 500) return; /* W484: the click that ends a card drag */ if (UI.coach) setTimeout(function () { if (UI.sel >= 0) coachSay('pick', null, true); }, 0);
  var s = swWho(G); if (G.over || UI.busy || !isHuman(s) || G.pend) return; var pid = swOffer(G)[k], p = pid == null ? null : swPriced(G, s, PATCHES[pid]); if (pid == null) return;
  if (!tutAct({ what: 'offer', k: k })) return;
  if (UI.sel === k) { showPatch(pid); return; }
  if (G.btn[s] < p.cost) { sfx('bad'); toast('You need ' + (p.cost - G.btn[s]) + ' more button' + (p.cost - G.btn[s] === 1 ? '' : 's') + ' for ' + p.name + '. Advance to earn some.'); UI.sel = -1; render(); showPatchSoft(pid, k); var ob = $$('#offers .offer')[k]; if (ob) { ob.classList.add('nope'); setTimeout(function () { ob.className = ob.className.replace(' nope', ''); }, 500); } return; }
  if (!swPlacements(G.board[s], p).length) { sfx('bad'); toast(p.name + ' does not fit anywhere on your quilt.'); return; }
  UI.sel = k; sfx('pick'); UI.o = 0; var b = bbox(p.or[0]); UI.gx = Math.floor((9 - b[0]) / 2); UI.gy = Math.floor((9 - b[1]) / 2); /* in the middle, unturned: finding the place IS the game (M4); a good spot only behind the hint */
  render();
}
function showPatchSoft(pid, k) { var dt = $('#detail'); var p = PATCHES[pid]; if (dt) dt.innerHTML = '<b>' + p.name + '</b>: tap again to read it.'; UI.softK = k; }
function cancelSel() { if (!t2Allow('cancel')) return; UI.sel = -1; render(); }
function xform(f) { var p = curPatch(), c = curCells(); if (!p) return; var b0 = bbox(c), cx = UI.gx + b0[0] / 2, cy = UI.gy + b0[1] / 2, n = swNorm(c.map(f)), k = JSON.stringify(n), idx = -1; p.or.forEach(function (o, i) { if (JSON.stringify(o) === k) idx = i; }); if (idx < 0) return; UI.o = idx; var b = bbox(n); UI.gx = Math.round(cx - b[0] / 2); UI.gy = Math.round(cy - b[1] / 2); clampG(); sfx('rot'); }
function rotate() { if (!t2Allow('rot') || !tutAct({ what: 'rot' })) return; xform(function (q) { return [-q[1], q[0]]; }); snapNear(true); drawGhost(); renderDockLight(); }
function onGhost(ev) { var c = cellAt(ev), cc = curCells(); return !!c && !!cc && cc.some(function (q) { return q[0] + UI.gx === c[0] && q[1] + UI.gy === c[1]; }); }
function flip() { if (!t2Allow('flip') || !tutAct({ what: 'flip' })) return; xform(function (q) { return [-q[0], q[1]]; }); snapNear(true); drawGhost(); renderDockLight(); }
function placeLine(ok) { return ok ? 'It fits here. Sew it on, or try another place' : 'No room here: drag, rotate or flip it'; }
function renderDockLight() { var ok = ghostOk(), pr = $('#prompt'); sewBtn(); if (UI.sel >= 0 && pr && !UI.coach && !UI.hints && !T2) pr.textContent = placeLine(ok); if (window.QUILT3D) QUILT3D.touch(); }
function showSpot() { var p = curPatch(); if (!p || T2) return; var b = bestPlacement(p.id, viewSeat()); UI.o = b[0]; UI.gx = b[1]; UI.gy = b[2]; sfx('pick'); render(); }   // hint, on request only
function snapNear(soft) { // a near miss slides one square into place; the patch never turns or travels by itself
  var s = viewSeat(), p = curPatch(); if (!p) return false; if (soft && T2) return ghostOk(); /* tutorial: the player drags it in */ if (ghostOk()) return true; var best = null, bd = 1e9;
  var pl = swPlacements(G.board[s], p).filter(function (q) { return q[0] === UI.o; });
  pl.forEach(function (q) { var d = Math.abs(q[1] - UI.gx) + Math.abs(q[2] - UI.gy); if (d < bd) { bd = d; best = q; } });
  if (best && bd <= 1) { UI.o = best[0]; UI.gx = best[1]; UI.gy = best[2]; return true; } return false;
}
// pointer: press/drag anywhere on the quilt moves the patch; lift snaps it to the nearest square that fits
function cellAt(ev) { var q = $('#quilt'); if (!q) return null; if (window.QUILT3D && QUILT3D.on) return QUILT3D.cellAt(ev); var r = q.getBoundingClientRect(), cs = UI.cs, x = ev.clientX - r.left - q.clientLeft, y = ev.clientY - r.top - q.clientTop; return [Math.floor(x / cs), Math.floor(y / cs)]; }
var DR = { on: false, moved: false };
function bindQuilt() {
  var bd = $('#bd'); if (bd._b) return; bd._b = 1;
  bd.addEventListener('pointerdown', function (ev) { if (ev.target.closest && ev.target.closest('[data-a=sew]')) return; try { if (UI.coach && UI.coach.line) { UI.coach.line = ''; coachRender(); } } catch (e) { } /* W470: any board touch closes Aunt Wren */ var q = ev.target.closest && ev.target.closest('#quilt'); if (!q) return; if (G && G.pend && isHuman(swWho(G)) && !UI.busy) { var c = cellAt(ev); if (c && c[0] >= 0 && c[0] < 9 && c[1] >= 0 && c[1] < 9 && swPendOk(G, viewSeat(), c[1] * 9 + c[0], G.pend.tool)) doLeather(c[0], c[1]); return; }
    if (UI.sel < 0 || UI.busy) { var c2 = cellAt(ev), pid = c2 && G.board[viewSeat()][c2[1] * 9 + c2[0]]; if (pid >= 0 && pid < 99) showPatch(pid); return; }
    DR.on = true; DR.moved = false; DR.touch = ev.pointerType === 'touch'; DR.x = ev.clientX; DR.y = ev.clientY; try { q.setPointerCapture(ev.pointerId); } catch (e) { } ev.preventDefault(); });
  bd.addEventListener('pointermove', function (ev) { if (!DR.on || !DR.moved && Math.abs(ev.clientX - DR.x) + Math.abs(ev.clientY - DR.y) < 6) return; DR.moved = true; dragTo(ev); });
  var up = function (ev) { if (!DR.on) return; DR.on = false; if (!DR.moved && ev.type === 'pointerup') { if (onGhost(ev) && !T2) return rotate(); /* a tap on the patch turns it where it lies */ DR.touch = false; dragTo(ev); /* a tap beside it lays it there */ } var ok = ghostOk(); if (!ok) { snapNear(false); drawGhost(); } tutAct({ what: 'drop', valid: ghostOk() }); renderDockLight(); sfx('tick'); try { if (ghostOk() && navigator.vibrate) navigator.vibrate(12); } catch (e) { } };
  bd.addEventListener('pointerup', up); bd.addEventListener('pointercancel', up);
}
/* W484: drag a patch straight from its card onto the quilt (the benchmark app's first-turn gesture); a plain tap still selects */
var CD = null;
document.addEventListener('pointerdown', function (ev) { var b = ev.target.closest && ev.target.closest('#offers .offer.can'); CD = b && !UI.tutorial && UI.sel < 0 ? { k: +b.dataset.k, x: ev.clientX, y: ev.clientY, on: false } : null; });
document.addEventListener('pointermove', function (ev) { if (!CD) return; if (!CD.on) { if (Math.abs(ev.clientX - CD.x) + Math.abs(ev.clientY - CD.y) < 14) return; selectOffer(CD.k); if (UI.sel !== CD.k) { CD = null; return; } CD.on = true; DR.touch = ev.pointerType === 'touch'; } dragTo(ev); ev.preventDefault(); }, { passive: false });
var cdUp = function () { if (!CD) return; var was = CD.on; CD = null; if (!was) return; UI.cdAt = Date.now(); if (!ghostOk()) { snapNear(false); drawGhost(); } renderDockLight(); render(); sfx('tick'); try { if (ghostOk() && navigator.vibrate) navigator.vibrate(12); } catch (e) { } };
document.addEventListener('pointerup', cdUp); document.addEventListener('pointercancel', cdUp);
function dragTo(ev) { var c = cellAt(ev), cc = curCells(); if (!c || !cc) return; var b = bbox(cc); UI.gx = c[0] - Math.floor(b[0] / 2); UI.gy = c[1] - Math.floor(b[1] / 2) - (DR.touch ? 2 : 0); clampG(); var g = $('#ghost'); if (g) { var cs = UI.cs; g.style.left = UI.gx * cs + 'px'; g.style.top = UI.gy * cs + 'px'; var ok = ghostOk(); g.classList.toggle('ok', ok); g.classList.toggle('bad', !ok); } renderDockLight(); var sw = $('[data-a=sew]'); if (sw && (DR.moved || CD && CD.on)) sw.remove(); /* not under the finger while the patch moves */ }
document.addEventListener('keydown', function (e) { if (!G || UI.sel < 0 || GX.open || !UI.started) return; var k = e.key; if (k === 'r' || k === 'R') { rotate(); e.preventDefault(); } else if (k === 'f' || k === 'F') { flip(); e.preventDefault(); } else if (k === 'Enter') { confirmSew(); e.preventDefault(); } else if (k === 'Escape') { cancelSel(); } else if (k.indexOf('Arrow') === 0) { UI.gx += k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; UI.gy += k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0; clampG(); drawGhost(); e.preventDefault(); } });
// ---------- moves
function confirmSew() { if (UI.sel < 0 || UI.busy) return; if (!t2Allow('sew')) return; if (T2 && !ghostOk()) { sfx('bad'); return; } if (!ghostOk()) { snapNear(false); drawGhost(); if (!ghostOk()) { sfx('bad'); return; } } if (!tutAct({ what: 'buy', k: UI.sel })) return; var m = { t: 'buy', k: UI.sel, o: UI.o, x: UI.gx, y: UI.gy }; UI.sel = -1; act(m); }
function doAdvance() { if (UI.busy || G.over || G.pend || !isHuman(swWho(G))) return; if (!t2Allow('adv')) return; if (!tutAct({ what: 'adv' })) return; UI.sel = -1; act({ t: 'adv' }); }
function doLeather(x, y) { if (UI.busy || !t2Allow('leather', y * 9 + x) || !tutAct({ what: 'leather' })) return; UI.leaAt = Date.now(); act({ t: 'leather', x: x, y: y }); }
function act(m) {
  if (!G || G.over) return; if (isHuman(swWho(G)) && UI.mode !== 'hot' && (m.t === 'buy' || m.t === 'adv')) { try { UI.rate = rateMove(m); } catch (e) { UI.rate = ''; } } if (isHuman(swWho(G))) { UI.flavor = ''; UI.news = ''; var tb = $('#turnban'); if (tb) tb.classList.remove('on'); } var s = swWho(G), before = { pos: G.pos.slice(), btn: G.btn.slice(), bonus: G.bonus };
  var r = swApply(G, m); if (!r.ok) { sfx('bad'); toast('That move is not allowed (' + r.why + ').'); render(); return; }
  var evs = G.ev.slice(), rv = UI.mode !== 'hot' && !isHuman(s); if (rv) { UI.peek = s; UI.rvCells = {}; evs.forEach(function (e) { if (e.k === 'place') { e.cells.forEach(function (c) { UI.rvCells[s + ':' + (c[1] * 9 + c[0])] = 1; }); } if (e.k === 'move') { var n = SW.BTN_SPOTS.filter(function (b) { return b > e.from && b <= e.to; }).length * G.inc[s]; if (n) UI.cap += ', +' + n + ' income'; } }); UI.cap += XT.news(evs, s); } else UI.news = XT.news(evs, s) || UI.news; evs.forEach(function (e) { if (e.k === 'place') e.cells.forEach(function (c) { UI.newCells[e.s + ':' + (c[1] * 9 + c[0])] = 1; }); });
  UI.busy++; saveGame(); render(); playEvents(evs, before, function () { var fin = function () { UI.peek = -1; UI.cap = ''; UI.rvCells = null; UI.busy--; afterMove(); }; /* AIDELAY < 100 = automated tests */ if (rv && amt(1) && AIDELAY >= 100 && (UI.rvTaps || 0) < 2) { UI.rvTaps = (UI.rvTaps || 0) + 1; rest(fin); } else if (rv && amt(1)) later(sp(150), fin); else fin(); });
}
function rest(cb) { // the rival's move stays on the table until I tap anywhere
  endRest(); var pr = $('#prompt'); if (pr) pr.textContent = ''; var c = h('button#rvrest', { type: 'button' }, h('b', UI.cap), h('span', 'Tap to go on')); document.body.appendChild(c); UI.rest = { cb: cb, seq: UI.seq }; placeRest(); document.documentElement.classList.add('rvrest');
}
function placeRest() { var c = $('#rvrest'); if (!c) return; var a = $('#say').getBoundingClientRect(), r = { left: a.left, top: a.top, height: a.height, width: UI.wide ? $('#dock').getBoundingClientRect().right - a.left : a.width }; c.style.left = r.left + r.width / 2 + 'px'; c.style.width = r.width + 'px'; c.style.top = r.top + 'px'; c.style.minHeight = r.height + 'px'; }   // what the rival did stands where my line stands; again after a turn of the phone
function endRest() { UI.rest = null; var c = $('#rvrest'); if (c) c.remove(); document.documentElement.classList.remove('rvrest'); }
document.addEventListener('click', function (e) { var r = UI.rest; if (!r || (e.target.closest && e.target.closest('.gx-bar, .gx-drawer, .gxr'))) return; e.preventDefault(); e.stopImmediatePropagation(); endRest(); if (r.seq === UI.seq) r.cb(); }, true);
function patchCell(seat, cells) { var q = seat === viewSeat() ? $('#quilt') : $('.oppq[data-seat="' + seat + '"]'), c = cells[cells.length >> 1]; return q && c ? q.querySelectorAll('.qc')[c[1] * 9 + c[0]] : $('#quilt'); }
function floatText(txt, el, color, wide) { var mm = String(txt).match(/^[+\u2212-]?\d+(?: pts| buttons?)?/); if (!mm) return; txt = mm[0]; /* W470: only a short number flies */ var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }; var f = h('div.flt' + (wide ? '.r' : ''), txt); f.style.left = (wide ? Math.max(120, Math.min(innerWidth - 120, r.left + r.width / 2)) : r.left + r.width / 2 - 18) + 'px'; var hb = $('.gx-bar'), hbB = hb ? hb.getBoundingClientRect().bottom : 0; f.style.top = Math.max(r.top + r.height / 2 - 10, hbB + 54) + 'px'; /* R16: the pop rises at most 46 px, so it never reaches the Rules/Menu buttons */ if (color) f.style.color = color; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1800); }
function playEvents(evs, before, done) {
  var t = 0, step = evs.length && evs[0].s != null && !isHuman(evs[0].s) && UI.mode !== 'hot' ? sp(210) : amt(380), spots = 0; if (!step) { evs.forEach(function (e) { if (e.k === 'bonus') toast(nameOf(e.s) + ' completed a ' + SW.BONUS_SIZE + '\u00D7' + SW.BONUS_SIZE + ' square: +' + SW.BONUS_PTS + ' bonus!'); }); return done(); }
  evs.forEach(function (e) {
    if (e.k === 'place') { later(t, function () { sfx('place'); if (e.cost != null) floatText('+' + (e.cells.length * 2) + ' pts: ' + e.cells.length + ' squares covered, \u2212' + e.cost + ' button' + (e.cost === 1 ? '' : 's'), patchCell(e.s, e.cells), '#ffe9a0', true); else floatText('Free 1\u00D71 patch', patchCell(e.s, e.cells), '#ffe9a0', true); var q = $('#quilt'), c0 = e.cells[0]; if (q && c0) { var r = q.getBoundingClientRect(); fxImg('fx-stitch', r.left + q.clientLeft + (c0[0] + .5) * UI.cs, r.top + q.clientTop + (c0[1] + .5) * UI.cs, UI.cs * 1.6); } }); t += step * 1.2; }
    if (e.k === 'take') { later(t, function () { sfx('place'); }); t += step * 1.2; }
    if (e.k === 'move') {
      var from = e.from, to = e.to; SW.BTN_SPOTS.forEach(function (b) { if (b > from && b <= to) { spots++; var tt = t + step * .6 * spots, seat = e.s, inc = G.inc[seat]; if (inc > 0) later(tt, function () { incomeMoment(seat, b, inc, spots); }); } });
      if (e.gain) later(t, function () { sfx('adv'); floatText('+' + e.gain + ' button' + (e.gain === 1 ? '' : 's') + ' for advancing', (document.documentElement.classList.contains('lap') ? $('.tc[data-i="' + e.to + '"]') : $('.pstrip[data-seat="' + e.s + '"]')) || null, '#ffe9a0', true); }); t += step * .8 + step * .6 * spots;
    }
    if (e.k === 'bonus') { later(t, function () { sfx('bonus'); toast(nameOf(e.s) + ' completed a ' + SW.BONUS_SIZE + '\u00D7' + SW.BONUS_SIZE + ' square: +' + SW.BONUS_PTS + ' bonus!', 2800); }); t += step; }
  });
  later(t + step * .5, done);
}
function incomeMoment(seat, spot, inc, i) { // coins fly from the button spot to the buttons counter
  var cell = $('.tc[data-i="' + spot + '"]'), tgt = $('.nb[data-seat="' + seat + '"]'); if (!cell || !tgt) return; var a = cell.getBoundingClientRect(), b = tgt.getBoundingClientRect();
  for (var k = 0; k < Math.min(inc, 6); k++) { (function (k) { setTimeout(function () { sfx('coin', k); var c = h('div.coin'); if (XT.box()) c.style.cssText = 'border:0;box-shadow:none;background:url(' + artUrl('box-button') + ') center/contain no-repeat'; c.style.left = (a.left + a.width / 2 - 9) + 'px'; c.style.top = (a.top + a.height / 2 - 9) + 'px'; c.style.setProperty('--dx', (b.left + b.width / 2 - a.left - a.width / 2) + 'px'); c.style.setProperty('--dy', (b.top - a.top) + 'px'); document.body.appendChild(c); setTimeout(function () { c.remove(); tgt.classList.remove('bump'); void tgt.offsetWidth; tgt.classList.add('bump'); }, 800); }, k * 90); })(k); }
  floatText('+' + inc + ' button' + (inc === 1 ? '' : 's') + ': gold spot income', cell, '#ffe9a0', true); fxImg('fx-sparkle', a.left + a.width / 2, a.top + a.height / 2, 44);
}
function fxImg(stem, x, y, size) { var i = artImg(stem, 'fx'); if (!i) return; i.style.cssText = 'position:fixed;z-index:60;pointer-events:none;width:' + size + 'px;height:' + size + 'px;left:' + (x - size / 2) + 'px;top:' + (y - size / 2) + 'px;animation:flt 1s ease-out forwards'; document.body.appendChild(i); setTimeout(function () { i.remove(); }, 1100); }
function afterMove() { JY.told(); if (G && !G.over && isHuman(swWho(G))) { UI.rvPrev = -1; UI.rvTaps = 0; } if (UI.coach) coachCheck(); render(); if (UI.mode === 'hot' && !G.over && !G.pend) toast(nameOf(swWho(G)) + ', your turn'); schedule(); }
function sp(ms) { return amt(UI.fast ? ms * .3 : ms); }
function banner(txt, sub, opp) { var b = $('#turnban'); if (!b) { b = h('div#turnban'); document.body.appendChild(b); } return; var ms = amt(4000); if (!ms) return; b.className = opp ? 'opp' : ''; b.textContent = txt; if (sub) b.appendChild(h('small', sub)); void b.offsetWidth; b.classList.add('on'); clearTimeout(banner.t); banner.t = setTimeout(function () { b.classList.remove('on'); }, ms); }
function turnCheck() { // banner + plain line when the turn changes (or stays: the player further back plays again)
  if (!G || G.over || G.pend) return; var w = swWho(G), hum = isHuman(w), hot = UI.mode === 'hot', nm = hot ? nameOf(w) + '\u2019s turn' : hum ? 'Your turn' : nameOf(w) + '\u2019s turn', again = w === UI.lastWho, prev = UI.again;
  if (hum) UI.fast = false;
  UI.again = hum && again ? (hot ? nameOf(w) + ' is still behind on the track, so plays again' : 'Still behind: play again') : '';
  if (!again) { banner(nm, UI.lastWho >= 0 ? (hum ? 'You are behind now' : nameOf(w) + ' is behind now') : '', !hum && !hot); } else banner(hum ? (hot ? nameOf(w) + ' again' : 'Your turn again') : nameOf(w) + ' plays again', '', !hum && !hot);
  if (UI.coach) { if (!hum && !hot) coachSay('who_next'); if (UI.again) coachSay('again'); else if (!hum && again && !hot) coachSay('again_opp'); }
  UI.lastWho = w; renderDock();
}
// nothing to buy, to sew or to use: the only move is Advance. It is made by itself after a moment to read (a tap is faster)
function onlyAdv(g) { var m = swMoves(g, true); return m.length === 1 && m[0].t === 'adv'; }
function autoAdv() { return UI.mode !== 'hot' && !UI.tutorial && !UI.coach && !T2 && AIDELAY >= 100 && onlyAdv(G); }   // AIDELAY < 100 = automated tests
function waitAdv() {
  if (!autoAdv()) return; var t = G.turns;
  UI.tm.adv = later(3200, function go() { if (!G || G.turns !== t || !isHuman(swWho(G)) || !autoAdv()) return; if (UI.busy || UI.goal || GX.open || window.GXR && GXR.isOpen()) { UI.tm.adv = later(1500, go); return; } doAdvance(); });
}
function schedule() {
  clearTimeout(UI.tm.ai); clearTimeout(UI.tm.adv); if (!G) return; if (G.over) { return later(amt(500), finish); }
  turnCheck();
  var s = swWho(G); if (UI.tutorial && !UI.tutAi) return; if (isHuman(s)) { if (typeof hlpPhaseUpdate === 'function') hlpPhaseUpdate(); waitAdv(); return; }
  if (UI.goal || window.GXR && GXR.isOpen()) return; UI.tm.ai = later(Math.max(80, Math.min(AIDELAY, sp(150))), aiStep); /* R1: about 2 s per rival move, tap to skip */
}
function aiStep() { // the rival's turn, one visible step at a time (caption, flash, then the move on their quilt)
  if (window.GXR && GXR.isOpen()) return;   // the rules book is open: it goes on when the book closes
  if (!G || G.over || UI.busy || UI.goal) return; var s = swWho(G); if (isHuman(s)) return; UI.fast = UI.fast || UI.rvPrev === s; UI.rvPrev = s; /* R2: a rival's 2nd move in a row plays at speed */ var m = UI.tutorial && !G.pend ? { t: 'adv' } : aiMove(G, UI.tutorial ? 'simple' : lvlOf(s), rngUI), nm = nameOf(s);
  if (!amt(1)) return act(m);
  var pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  if (m.t === 'auto') { var a = swSoloPick(G), bud = swSoloTop(G)[0]; UI.peek = s; UI.cap = a.k < 0 ? nm + ' can pay ' + bud + ': advances ' + swAdvSteps(G, s) : nm + ' takes ' + PATCHES[a.pid].name + ', moves ' + PATCHES[a.pid].time; render(); var f = a.k >= 0 && $$('#offers .offer')[a.k]; if (f) f.classList.add('flash'); sfx('pick'); UI.busy++; later(sp(420), function () { UI.busy--; act(m); }); }
  else if (m.t === 'buy') { var p = swPriced(G, s, PATCHES[swOffer(G)[m.k]]); UI.cap = nm + ' buys ' + p.name + ' for ' + pl(p.cost, 'button'); UI.peek = s; render(); var o = $$('#offers .offer')[m.k]; if (o) o.classList.add('flash'); sfx('pick'); UI.busy++;
    later(sp(420), function () { UI.peek = s; UI.cap = nm + ' buys ' + p.name + ': pays ' + p.cost + ', moves ' + p.time; UI.busy--; act(m); }); }
  else if (m.t === 'adv') { var st = swAdvSteps(G, s); UI.cap = nm + ' advances ' + st + ' for ' + pl(st, 'button'); renderDock(); UI.busy++; later(sp(320), function () { UI.busy--; act(m); }); }
  else if (m.t === 'tool') { var tn = JY && JY.toolName ? JY.toolName(G.tool && G.tool[s] || '') : 'a tool'; UI.cap = nm + ' uses the ' + tn.toLowerCase(); UI.peek = s; render(); UI.busy++; later(sp(450), function () { UI.busy--; act(m); }); }   // journey stops: a tool from the bag
  else { UI.peek = s; UI.cap = nm + ' sews a free 1\u00D71 patch'; render(); UI.busy++; later(sp(450), function () { UI.busy--; act(m); }); }
}
document.addEventListener('pointerdown', function () { if (G && !G.over && !isHuman(swWho(G))) UI.fast = true; }, true);
// ---------- start / finish
// the two result pictures are painted ahead, but not while the game is starting (1.5 s on a slow phone): one at a time, a few seconds later.
// Every cloth texture seeds itself, so the order they are painted in does not change them.
function warmResults() { ['result-win', 'result-lose'].forEach(function (k, i) { setTimeout(function () { try { if (artHas(k)) artImg(k); } catch (e) { } }, 6000 + i * 3000); }); }
function newGame(mode, o) { if (mode !== 'tutorial' && T2) t2Clear(); warmResults();
  o = o || {}; endRest(); UI.rvTaps = 0; UI.rvCells = null; UI.seq++; clearTimeout(UI.tm.ai); UI.mode = mode === 'story' || mode === 'tutorial' ? 'vs' : mode; UI.tutorial = mode === 'tutorial'; UI.camp = (mode === 'story' && o.camp) || null; UI.sel = -1; UI.busy = 0; UI.newCells = {}; UI.lastWho = -1; UI.rate = ''; UI.again = ''; UI.news = ''; UI.peek = -1; UI.cap = ''; UI.fast = false; UI.coach = null; if (window.GXCOACH && !o.coach) GXCOACH.running = false; var QS = ((window.CAMPAIGN || {}).story || {}).quick; UI.flavor = mode === 'vs' && !o.camp && !o.coach && QS && QS.intro ? QS.intro[o.lvl || UI.lvl] || '' : ''; UI.lvl = o.lvl || UI.lvl;
  var seed = o.seed != null ? o.seed : (Math.random() * 1e9) | 0; rngUI = swRng(seed + 17); UI.seed = seed;
  var xo = XT.opts(mode, o);
  G = swNew({ five: xo.five, solo: xo.solo, seed: seed, first: o.first != null ? o.first : (UI.mode === 'hot' || UI.tutorial || UI.camp ? 0 : seed % 2), ring: o.ring, rule: o.rule, tool: o.tool });   // journey stops pass their rule and tool; undefined puts the normal values back
  UI.names = UI.mode === 'hot' ? ['Player 1', 'Player 2'] : ['You', UI.camp ? UI.camp.opponent.name : (xo.solo ? XT.name() : o.name || ({ easy: 'Poppy', normal: 'Marden', hard: 'Aurelia' }[UI.lvl] || 'Computer'))];
  if (UI.camp && UI.camp.twist) applyTwist(UI.camp.twist); if (o.setup) o.setup(G);
  UI.started = true; $('#start').hidden = true; $('#rs').hidden = true; try { clearTimeout(toast.t); $('#toast').classList.remove('on'); } catch (e) { } AIDELAY = GX.aiDelay(700); try { GX.close(); } catch (e) { }
  if (!UI.tutorial && !UI.camp && o.save !== false) saveGame();
  render(); if (!UI.tutorial) schedule(); try { if (typeof hlpPhaseUpdate === 'function') hlpPhaseUpdate(); } catch (e) { } return G;
}
function applyTwist(t) {
  if (t.id === 'boss-buttons') G.btn[1] += t.param || 0;
  else if (t.id === 'torn-squares') { var c = [[0, 0], [8, 8], [4, 4], [8, 0], [0, 8]]; for (var i = 0; i < (t.param || 0); i++) G.board[0][c[i][1] * 9 + c[i][0]] = 99; }
  else if (t.id === 'boss-patched') { var d = [[0, 0], [8, 8], [0, 8], [8, 0]]; for (var j = 0; j < (t.param || 0); j++) G.board[1][d[j][1] * 9 + d[j][0]] = 100; }
}
function saveGame() { if (UI.camp) return JY.saveNow(); try { if (UI.tutorial || UI.camp || !G || G.over) { if (G && G.over) localStorage.removeItem('sw_save'); return; } localStorage.setItem('sw_save', JSON.stringify({ G: G, mode: UI.mode, lvl: UI.lvl, names: UI.names, coach: UI.coach || null })); if (window.GNS && GNS.saved) GNS.saved('stitchwise', true); } catch (e) { } }
function loadGame() { try { var s = JSON.parse(localStorage.getItem('sw_save')); if (!s || !s.G || s.G.over) return false; G = s.G; UI.mode = s.mode; UI.lvl = s.lvl; UI.names = s.names; UI.coach = s.coach || null; UI.flavor = ''; UI.camp = null; UI.tutorial = false; UI.started = true; UI.sel = -1; UI.busy = 0; rngUI = swRng((G.seed || 1) + G.turns); $('#start').hidden = true; AIDELAY = GX.aiDelay(700); render(); schedule(); return true; } catch (e) { return false; } }
function hasSave() { try { var s = JSON.parse(localStorage.getItem('sw_save')); return !!(s && s.G && !s.G.over); } catch (e) { return false; } }
function metrics(g) { var a = swScore(g, 0), b = swScore(g, 1); return { won: swWinner(g) === 0, score: a.total, margin: a.total - b.total, empty: a.empty, bonus: g.bonus === 0 ? 1 : 0, income: g.inc[0], turns: g.turns }; }
function finish() {
  if (T2 && G && G.over) return t2Final();   // W491: the guided first game ends on its own score card
  if (!G || !G.over || UI.finished === G) return; UI.finished = G; try { localStorage.removeItem('sw_save'); if (window.GNS && GNS.saved) GNS.saved('stitchwise', false); } catch (e) { }
  var w = swWinner(G);
  if (UI.camp && typeof UI.camp.jy === 'number') return JY.end(G);   // a journey stop has its own end card (journey-ui.js)
  if (!UI.tutorial) { try { if (window.GNS && GNS.result) GNS.result({ game: 'stitchwise', mode: UI.mode === 'hot' ? 'hot' : 'vs', level: G.solo ? 'paper ' + G.solo.lvl : UI.lvl, seats: [{ name: 'You', me: true }, { name: UI.names[1], ai: UI.mode === 'hot' ? undefined : G.solo ? 'paper ' + G.solo.lvl : UI.lvl }], winner: w, scores: [swScore(G, 0).total, swScore(G, 1).total], turns: G.turns }); } catch (e) { } }
  showResult();
}
