// ui16: word tips on a tap (the 1st / 2nd slot, the piles), never by themselves, and a Glossary section at the top of the Rules window.
// Presentation only.
(function () {
  var KW = [
    ['Initiative', /^\d+$/, 'The big number on a card. Lowest acts first; your turn uses the number of your first card.', '.cd.wc .in'],
    ['Stuck', /Stuck/, 'A stuck figure cannot move on its next turn.'],
    ['Light', /Light/, 'An element. A card that makes Light leaves it strong for this round and next; other cards can use it up for a bonus.'],
    ['Hit back', /Hit back/, 'Any foe that attacks this figure from next to it takes this much damage.'],
    ['Shield', /Shield/, 'Lowers the damage of every attack on this figure by this much, until the round ends.'],
    ['lost / played', /lost/, 'Played cards come back when you rest. A card marked lost is gone for the rest of the scenario.'],
    ['Modifier card', null, 'Every attack flips one card from its 20-card deck: +0, +1, -1, +2, -2, x2 or MISS. It changes the damage, so no hit is certain.'],
    ['Rest', null, 'Instead of 2 cards you may rest: lose 1 played card and get the others back into your hand. Rest when your hand runs low.']
  ];
  window.WD_GLOSSARY = KW;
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
    if (isDesk()) { x = r.left - w - 12; y = r.top; }   // PC: left of the panel, over the table edge
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.addEventListener('click', close);
    clearTimeout(tq); tq = setTimeout(close, 6000);
  }
  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('#tray .plan .slot, #tray .piles'); if (!s) return;
    show(KW.filter(function (k) { return k[0] === (s.classList.contains('piles') ? 'lost / played' : 'Initiative'); })[0], s);
  });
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
  var _b = showBrief; showBrief = function (id) { if (PLACE.scene(function () { showBrief(id); })) return; mark(''); var r = _b.apply(this, arguments); mark('wbrief'); PLACE.brief(id); var pp = $('camp').querySelector(':scope>.panel'); if (pp) pp.classList.add('bl'); return r; };
  var _c = showChoice; showChoice = function () { mark(''); var r = _c.apply(this, arguments); mark('wchoice'); var pc = $('camp').querySelector(':scope>.panel'); if (pc) pc.classList.add('chc'); return r; };
  var _m = showCamp; showCamp = function () { mark(''); return _m.apply(this, arguments); };
})();
