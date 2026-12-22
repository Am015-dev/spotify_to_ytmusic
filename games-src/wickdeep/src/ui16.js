// ui16 (fixall): keyword tips the first time a word shows up in your hand, and a Glossary section at the top of the Rules window.
// Presentation only. Seen words are remembered in localStorage (wd-kw-seen).
(function () {
  var KW = [
    ['Initiative', /^\d+$/, 'The big number on a card. Lowest acts first; your turn uses the number of your first card.', '.cd.wc .in'],
    ['Stuck', /Stuck/, 'A stuck figure cannot move on its next turn.'],
    ['Light', /Light/, 'An element. A card that makes Light leaves it strong for this round and next; other cards can use it up for a bonus.'],
    ['Hit back', /Hit back/, 'Any foe that attacks this figure from next to it takes this much damage.'],
    ['Shield', /Shield/, 'Lowers the damage of every attack on this figure by this much, until the round ends.'],
    ['lost / played', /lost/, 'Played cards come back when you rest. A card marked lost is gone for the rest of the scenario.'],
    // anchored anywhere on the screen (5th field 'doc'), shown once the first time the thing appears
    ['Modifier card', null, 'Every attack flips one card from its 20-card deck: +0, +1, -1, +2, -2, x2 or MISS. It changes the damage, so no hit is certain.', '#modc:not([hidden])', 'doc'],
    ['Rest', null, 'Instead of 2 cards you may rest: lose 1 played card and get the others back into your hand. Rest when your hand runs low.', '#lrbtn', 'doc']
  ];
  window.WD_GLOSSARY = KW;
  var AUTO = { 'Initiative': 1, 'Modifier card': 1, 'Rest': 1 };   // the rest are glossary-only: they are not about the current step
  var seen = {}; try { seen = JSON.parse(localStorage.getItem('wd-kw-seen') || '{}'); } catch (e) { }
  var tip = null, tq = 0;
  function close() { if (tip) { tip.remove(); tip = null; } }
  function show(k, el) {
    close(); var r = el.getBoundingClientRect(); if (!r.width) return;
    tip = document.createElement('div'); tip.className = 'kwtip'; tip.setAttribute('role', 'status');
    tip.innerHTML = '<b>' + esc(k[0]) + '</b> ' + esc(k[2]) + '<span class="kwx">Tap to close</span>';
    document.body.appendChild(tip);
    var w = tip.offsetWidth, h = tip.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - h - 10;
    if (y < 60) y = r.bottom + 10;
    // never on top of the highlighted control: try the other side, then the top of the screen
    var ringEl = document.querySelector('.nx-t'), hits = function (yy) { if (!ringEl) return false; var q = ringEl.getBoundingClientRect(); return !(x + w < q.left || x > q.right || yy + h < q.top || yy > q.bottom); };
    if (hits(y)) { var alt = y < r.top ? r.bottom + 10 : r.top - h - 10; y = !hits(alt) && alt > 56 && alt + h < innerHeight ? alt : Math.round(innerHeight * 0.36); }
    // r6: never cover the hand cards or the Go row: sit in the free band just above them
    var cds = document.querySelectorAll('#tray .cd, #tray .planrow'), ct = 1e9, cb = 0; for (var ci = 0; ci < cds.length; ci++) { var cr = cds[ci].getBoundingClientRect(); if (cr.width) { ct = Math.min(ct, cr.top); cb = Math.max(cb, cr.bottom); } }
    if (ct < 1e9 && y + h > ct && y < cb) { var ay = ct - h - 6; y = ay >= 56 ? ay : Math.max(56, ct - h - 6); }
    ['#zoombox', '#goalchip'].forEach(function (sel) {   // and never over the +/- zoom buttons or the goal chip
      var zb = document.querySelector(sel), zr = zb && zb.getBoundingClientRect();
      if (zr && zr.width && !(x + w < zr.left || x > zr.right || y + h < zr.top || y > zr.bottom)) { if (zr.left - w - 6 >= 8) x = zr.left - w - 6; else if (zr.top - h - 6 >= 56) y = zr.top - h - 6; else y = zr.bottom + 6; }
    });
    var ns = $('nstrip'), nr = ns && ns.getBoundingClientRect(); if (nr && nr.height) { x = innerWidth <= 700 ? 8 : nr.right - w - 8; y = nr.bottom + 4; }   // phones: under the instruction line, where no piece ever stands
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.addEventListener('click', close);
    clearTimeout(tq); tq = setTimeout(close, 6000);
  }
  function picking() { return Object.keys(UI.sel || {}).some(function (id) { return (UI.sel[id] || []).length && !(G.sel && G.sel[id]); }); }
  function scan() {
    if (tip || !window.G || UI.mode !== 'play' || (window.GXS && GXS.on && !window.WD_KWTEST) || (window.GXST && GXST.active && GXST.active())) return;
    if (UI.busy || UI.insp || !G.ask || G.ask.h !== 'sel') return;   // only while you choose cards: never over the fight or a decision
    var tray = $('tray'); if (!tray || !tray.offsetParent) return;
    for (var i = 0; i < KW.length; i++) {
      var k = KW[i]; if (!AUTO[k[0]] || seen[k[0]] || picking()) continue;
      var hit = null;
      if (k[0] === 'Modifier card') hit = UI.modSeen ? $('nstrip') : null;   // explained at the next calm moment, not over the attack
      else if (k[3]) { hit = (k[4] === 'doc' ? document : tray).querySelector(k[3]); if (hit && !hit.getClientRects().length) hit = null; }
      else [].some.call(tray.querySelectorAll('.cd.wc .aw, .cd.wc .tg, .cd.wc .am'), function (e) { var r = e.getBoundingClientRect(); if (k[1].test(e.textContent) && r.right > 0 && r.left < innerWidth) { hit = e; return true; } });
      if (!hit) continue;
      seen[k[0]] = 1; try { localStorage.setItem('wd-kw-seen', JSON.stringify(seen)); } catch (e) { }
      show(k, hit); return;
    }
  }
  var _rd = renderDock; renderDock = function () { _rd(); if (UI.busy || !G || !G.ask || G.ask.h !== 'sel' || picking()) { close(); return; } setTimeout(scan, 900); };   // no tips over a decision prompt
  document.addEventListener('pointerdown', function (e) {
    if (!tip || tip.contains(e.target)) return;
    var r = tip.getBoundingClientRect(), inTip = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    close();
    if (inTip) {   // a tap on the (click-through) tip only closes it: it must not also press what lies under it
      e.preventDefault(); e.stopPropagation();
      var eat = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
      document.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(function () { document.removeEventListener('click', eat, true); }, 600);
    }
  }, true);
  // Glossary at the top of the Rules window (the drawer is built at boot, before this file runs)
  var rb = document.querySelector('#rulesd .gx-drawer-body') || $('rulesd');
  if (rb) { var g = document.createElement('div'); g.innerHTML = '<h4 id="wdgloss">Glossary</h4><dl class="wdgl">' + KW.map(function (k) { return '<dt>' + esc(k[0]) + '</dt><dd>' + esc(k[2]) + '</dd>'; }).join('') +
      Object.keys(D.COND_NAME).filter(function (c) { return c !== 'imm'; }).map(function (c) { return '<dt>' + esc(D.COND_NAME[c]) + '</dt><dd>' + esc(D.COND_TIP[c] || '') + '</dd>'; }).join('') + '</dl>';
    rb.insertBefore(g, rb.firstChild); }
})();
// fixall: layout classes for the briefing (two columns on PC) and the story choice (its own large card)
(function () {
  var mark = function (c) { var s = $('camp'); if (s) { s.classList.remove('wbrief', 'wchoice'); if (c) s.classList.add(c); } };
  var _b = showBrief; showBrief = function () { mark(''); var r = _b.apply(this, arguments); mark('wbrief'); var pp = $('camp').querySelector(':scope>.panel'); if (pp) pp.classList.add('bl'); return r; };
  var _c = showChoice; showChoice = function () { mark(''); var r = _c.apply(this, arguments); mark('wchoice'); var pc = $('camp').querySelector(':scope>.panel'); if (pc) pc.classList.add('chc'); return r; };
  var _m = showCamp; showCamp = function () { mark(''); return _m.apply(this, arguments); };
})();
