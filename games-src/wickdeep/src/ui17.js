// ui17: town actions from legacy.js on the campaign map: retirement card (a finished personal quest retires the hero, pick the next
// hero, unlocked classes included), the sanctuary (10 gold = 2 bless cards) and the enhancer (stickers on card halves).
(function () {
  var L = window.WDL, T = window.WDT; if (!L || !T) return;
  function retireCard(i) {
    var h = CAMP.party[i], q = T.QUEST_BY[h.retire];
    var ov = el('div', 'tev'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Retirement');
    var card = el('div', 'tevc', '<span class="tevk">Retirement</span><h3>' + esc(D.HERO[h.cls].n) + ' retires</h3><p>Quest done: <b>' + esc(q ? q.n : '') +
      '</b>. The town gains prosperity, items go back to the shop. Choose who joins the party (level ' + Math.min(9, T.prosLevel(CAMP)) + ', one extra perk):</p>');
    L.classesFor(CAMP, i).forEach(function (cls) {
      var H = D.HERO[cls], b = btn(H.n, H.unlock ? 'go x' : 'x', function () { var r = L.retire(CAMP, i, cls); if (r) { toast(r); return; } C.save(CAMP); ov.remove(); showCamp(); });
      b.insertAdjacentHTML('beforeend', '<small>' + esc(H.role) + ' · ' + H.hand + ' cards' + (H.unlock ? ' · new' : '') + '</small>'); card.appendChild(b);
    });
    ov.appendChild(card); $('camp').appendChild(ov);
  }
  function enhancer(i) {
    var h = CAMP.party[i], ov = el('div', 'tev'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Enhancer');
    var card = el('div', 'tevc enh', '<span class="tevk">Enhancer</span><h3>' + esc(D.HERO[h.cls].n) + ' · ' + h.gold + ' gold</h3><p>A sticker makes one half of a card stronger for good. Pick a card half:</p>');
    card.appendChild(btn('Close', 'go enhx', function () { ov.remove(); showCamp(); }));   // Close first: the list can be taller than the screen
    var list = el('div', 'enhl');
    C.pool(h).forEach(function (id) {
      ['top', 'bot'].forEach(function (half) {
        var opts = L.enhOptions(h, id, half); if (!opts.length) return;
        var row = el('div', 'enhr', '<b>' + esc(D.CARD[id].n) + '</b> <small>' + (half === 'top' ? 'top' : 'bottom') + ': ' + esc(typeof halfWords === 'function' ? halfWords(L.cardText(h, id, half)) : L.cardText(h, id, half)) + '</small>');
        opts.slice(0, 4).forEach(function (k) {
          var cost = L.enhCost(h, id, k), b = btn(L.ENH[k].n + ' ' + cost + 'g', '', function () { var r = L.enhance(CAMP, h, id, half, k); if (r) { toast(r); return; } C.save(CAMP); toast(D.CARD[id].n + ': ' + L.ENH[k].n); ov.remove(); enhancer(i); });
          if (cost > h.gold) b.disabled = true; row.appendChild(b);
        });
        list.appendChild(row);
      });
    });
    card.appendChild(list);
    ov.appendChild(card); $('camp').appendChild(ov);
  }
  var _sc = showCamp; showCamp = function () {
    _sc(); if (!CAMP || $('camp').hidden) return;
    var p = $('camp').querySelector('.townp'); if (!p) return;
    var box = el('div', 'tact', '<h4>Sanctuary and enhancer</h4>');
    CAMP.party.forEach(function (h, i) {
      var row = el('div', 'tactr', '<b>' + esc(D.HERO[h.cls].n) + '</b> <small>' + h.gold + 'g' + (h.bless ? ' · blessed' : '') + '</small>');
      var d = btn('Donate 10g', '', function () { var r = L.donate(CAMP, h); if (r) { toast(r); return; } C.save(CAMP); toast(D.HERO[h.cls].n + ': 2 bless cards next scenario'); showCamp(); });
      if (h.gold < 10 || h.bless) d.disabled = true; row.appendChild(d);
      row.appendChild(btn('Enhance', '', function () { enhancer(i); }));
      box.appendChild(row);
    });
    p.appendChild(box);
    var must = L.mustRetire(CAMP); if (must.length && !document.querySelector('.tev')) retireCard(must[0]);
  };
  if (window.WDUI) WDUI.showCamp = function () { showCamp(); };
})();
// WebKit can leave a drawer's slide-in transition at its start (window "open" but off-screen): if an opened drawer is not on screen
// 450 ms later, snap it into place without the transition.
(function () {
  if (!window.GX || !GX.show) return;
  var _show = GX.show.bind(GX);
  GX.show = function (id) {
    var r = _show(id);
    setTimeout(function () {
      var d = document.getElementById(id); if (!d || !d.classList.contains('on')) return;
      var q = d.getBoundingClientRect(); if (q.top < innerHeight - 40 && q.bottom > 40) return;
      d.style.transition = 'none'; d.style.transform = 'none'; void d.offsetHeight;
      setTimeout(function () { d.style.transition = ''; d.style.transform = ''; }, 50);
    }, 450);
    return r;
  };
})();
