// roadui.js (window.ROADUI): what the road needs on the campaign screen: the town events with their questions, the short town panel, handing things from hero to hero. Rules: pubcamp.js.
(function () {
  var T = window.WDT, R = window.ROADUI = {};
  R.town = function () {
    var w = el('div', 'townp'), t = CAMP.town, next = T.startText(t.next || []);
    w.innerHTML = '<h3>Town of Wickdeep</h3><p>' + (CAMP.shop.length ? 'The shop is open: tap a hero to buy, sell and hand things over.' : 'The shop opens after the second adventure.') + '</p>' + (t.off ? '<p><b>Today everything costs ' + t.off + ' gold less.</b></p>' : '') + (next ? '<p>Next adventure: ' + esc(next) + '.</p>' : '') + (t.log.length ? '<p class="tlog">Latest: ' + esc(t.log[t.log.length - 1]) + '</p>' : '');
    return w;
  };
  // one card, up to three steps: choose, answer, read what came of it
  R.event = function (e) {
    var ov = el('div', 'tev'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Town event');
    function page(text) { ov.innerHTML = ''; var c = el('div', 'tevc', '<span class="tevk">Town event</span><h3>' + esc(e.n) + '</h3><p>' + esc(text) + '</p>'); ov.appendChild(c); return c; }
    function done(r) {
      if (typeof r === 'string') { toast(r); return; } C.save(CAMP); var c = page(r.say || (r.swings.length ? 'The hammer comes down.' : ''));
      r.swings.forEach(function (x) { c.appendChild(el('p', '', '<b>' + esc(D.HERO[x.cls].n) + '</b> hits for ' + x.v + ': ' + esc(x.fx))); }); if (r.fx && !r.swings.length) c.appendChild(el('p', '', '<b>' + esc(r.fx) + '</b>'));
      c.appendChild(btn('Continue', 'go x', function () { ov.remove(); showCamp(); }, 'evdone'));
    }
    function ask(k, o) {
      if (o.ask) { var c = page(o.ask.q); o.ask.a.forEach(function (a, i) { c.appendChild(btn(a, '', function () { done(T.resolve(CAMP, k, { answer: i })); })); }); return; }
      if (o.pick || o.fx.item) { var d = page(o.pick || 'Who takes it: ' + D.ITEM_BY[o.fx.item].n + '?'); CAMP.party.forEach(function (h, i) { d.appendChild(btn(D.HERO[h.cls].n, '', function () { done(T.resolve(CAMP, k, { hero: i })); })); }); return; }
      done(T.resolve(CAMP, k));
    }
    var c0 = page(e.text); ['a', 'b'].forEach(function (k) { var o = e[k], why = T.need(CAMP, o), b = btn(o.t, k === 'a' ? 'go x' : '', function () { ask(k, o); }, 'ev' + k); if (why) { b.disabled = true; b.insertAdjacentHTML('beforeend', '<small>' + esc(why) + '</small>'); } c0.appendChild(b); });
    $('camp').appendChild(ov);
  };
  // a thing in the backpack: give it to somebody else, for free
  R.give = function (from, id, line, again) {
    CAMP.party.forEach(function (h, j) { if (j === from || h.items.indexOf(id) >= 0) return; var b = btn('Give to ' + D.HERO[h.cls].n, 'giveb', function () { var why = C.moveItem(CAMP, from, j, id); if (why) { toast(why); return; } UI.matSel = null; again(); }); line.appendChild(document.createTextNode(' ')); line.appendChild(b); });
  };
})();
