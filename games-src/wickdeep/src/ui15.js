// ui15: TOWN panel on the campaign map (town.js rules): prosperity, reputation, shop prices, personal quests,
// and the town event card that waits after each won scenario (two choices, effects shown before you pick).
(function () {
  var T = window.WDT; if (!T) return;
  function pct(v, a, b) { return Math.max(0, Math.min(100, Math.round(100 * (v - a) / Math.max(1, b - a)))); }
  function panel() {
    T.init(CAMP); if (CAMP.road) return ROADUI.town(); var t = CAMP.town, pl = T.prosLevel(CAMP), lo = T.PROS[pl - 1], hi = T.PROS[pl] || lo + 10, d = T.discount(CAMP);
    var w = el('div', 'townp');
    var qs = CAMP.party.map(function (h) {
      var q = T.questProgress(CAMP, h); if (!q.q) return '';
      return '<div class="tq" title="Personal quest. ' + esc(T.QUEST_REWARD) + '"><b>' + esc(D.HERO[h.cls].n) + '</b> <i>' + esc(q.q.n) + '</i><span>' + esc(q.q.text) + '</span><span class="tqb"><span style="width:' + pct(q.v, 0, q.q.goal) + '%"></span></span><em>' + q.v + '/' + q.q.goal + (h.qdone ? ' · ' + h.qdone + ' done' : '') + '</em></div>';
    }).join('');
    w.innerHTML = '<h3>Town of Wickdeep</h3><div class="tstats">' +
      '<span class="ts" title="Prosperity grows with every won scenario (+2 for a boss), finished quests and some town events. New heroes may start at the town\'s level. The shop gets new things after adventures 9 and 15."><b>Prosperity ' + pl + '</b><span class="tqb"><span style="width:' + pct(t.pros, lo, hi) + '%"></span></span><em>' + t.pros + (T.PROS[pl] ? '/' + hi : '') + '</em></span>' +
      '<span class="ts" title="Reputation comes from town event choices. Every 3 points take 1 gold off each item in the shop; a bad name costs extra. Some event choices need a good name."><b>Reputation ' + (t.rep > 0 ? '+' : '') + t.rep + '</b><em>' + T.repName(t.rep) + ' · shop ' + (d > 0 ? d + ' gold off' : d < 0 ? (-d) + ' gold extra' : 'full price') + '</em></span></div>' +
      '<h4>Personal quests</h4>' + qs + (t.log.length ? '<p class="tlog">Latest: ' + esc(t.log[t.log.length - 1]) + '</p>' : '');
    return w;
  }
  function eventCard() {
    var e = T.EVENT_BY[CAMP.town.pending]; if (!e) return; if (D.PUB_EVENT_BY[e.id]) { ROADUI.event(e); return; }
    var ov = el('div', 'tev'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Town event');
    var card = el('div', 'tevc', '<span class="tevk">Town event</span><h3>' + esc(e.n) + '</h3><p>' + esc(e.text) + '</p>');
    ['a', 'b'].forEach(function (k) {
      var o = e[k], why = T.need(CAMP, o), b = btn(o.t, k === 'a' ? 'go x' : '', function () {
        var r = T.resolve(CAMP, k); if (r) { toast(r); return; } C.save(CAMP); toast(e.n + ': ' + T.fxText(o.fx)); ov.remove(); UI.townFocus = 1; showCamp();
      });
      b.insertAdjacentHTML('beforeend', '<small>' + esc(T.fxText(o.fx) || 'no effect') + (why ? ' · ' + esc(why) : '') + '</small>');
      if (why) b.disabled = true; card.appendChild(b);
    });
    ov.appendChild(card); $('camp').appendChild(ov);
  }
  var _sc = showCamp; showCamp = function () {
    _sc(); if (!CAMP || $('camp').hidden) return;
    var s = $('camp'), party = s.querySelector('.party'), p = panel();
    if (party && party.nextSibling && innerWidth >= 700) s.insertBefore(p, party.nextSibling); else s.appendChild(p);
    if (UI.townFocus && innerWidth < 700) { var mu = btn('Back to the map', 'go mapup', function () { var n = s.querySelector('.node.open.cur') || s.querySelector('.node.open'); mu.remove(); if (n) n.scrollIntoView({ block: 'center' }); else s.scrollTop = 0; }); mu.style.marginTop = '12px'; p.appendChild(mu); }   // phone: the town panel scrolls into view after an event; one tap back to the next scenario
    if (UI.townFocus) { UI.townFocus = 0; setTimeout(function () { try { p.scrollIntoView({ block: 'center' }); } catch (e) { } }, 80); }
    eventCard();
  };
  if (window.WDUI) WDUI.showCamp = function () { showCamp(); };
})();
