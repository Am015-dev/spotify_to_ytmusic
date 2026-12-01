// Wickdeep page, part 6: Monsters window. Every monster type on the board: stats (normal / elite), traits, and this round's
// ability card from its own 8-card deck (revealed once heroes have picked cards), with how many cards are left before a reshuffle.
(function () {
  'use strict';
  function words(text) { return E.parse(text).map(function (a) { var t = actText(a, true); return t.txt || t.tag; }).join(', '); }
  function monHTML() {
    if (!G) return '<p>Start a scenario to see its monsters.</p>';
    var types = {}; G.figs.forEach(function (f) { if (f.pos && (f.kind === 'mon' || f.kind === 'boss')) (types[f.type] = types[f.type] || []).push(f); });
    var ks = Object.keys(types); if (!ks.length) return '<p>No monsters in sight.</p>';
    var shown = G.phase === 'turns' || G.phase === 'endround';
    return ks.map(function (t) {
      var fs = types[t], boss = fs[0].kind === 'boss', d = G.md[t], card = d && d.cur != null ? D.MDECK[d.fam][d.cur] : null, h = '<div class="mcard">';
      if (boss) { var b = D.BOSS[t]; h += '<h4>' + esc(b.n) + ' (boss)</h4><p>HP ' + fs.map(function (f) { return f.hp + '/' + f.max; }).join(', ') + ' · Hit ' + D.bossAtk(t, G.L) + ' · Move ' + b.mv + (b.rng ? ' · Range ' + b.rng : '') + '</p><p>Specials: ' + b.sp.map(function (s) { return esc(s.text); }).join('; ') + '</p>'; }
      else {
        var m = D.MON[t], n = D.monStats(t, G.L, false), e = D.monStats(t, G.L, true), tr = D.monTraits ? D.monTraits(t) : [];
        h += '<h4>' + esc(m.n) + ' ×' + fs.length + '</h4><p>Normal: HP ' + n.hp + ', Hit ' + n.atk + ', Move ' + n.mv + ' · Elite: HP ' + e.hp + ', Hit ' + e.atk + ', Move ' + e.mv + '</p>';
        if (tr.length) h += '<p><b>' + tr.map(esc).join(' · ') + '</b></p>';
        h += '<p>' + esc(m.tip) + '</p>';
      }
      if (card && shown) h += '<p class="mnow">This round, initiative ' + card.i + ': <b>' + esc(card.a.indexOf('sp') === 0 && boss ? D.BOSS[t].sp[+card.a[2] - 1].text : words(card.a)) + '</b>' + (card.sh ? ' (deck reshuffles after this round)' : '') + '</p>';
      else h += '<p class="mnow">Its card is revealed after you pick yours.</p>';
      if (d) h += '<p><small>' + d.draw.length + ' of 8 cards left in its deck.</small></p>';
      return h + '</div>';
    }).join('');
  }
  window.monHTML = monHTML;
  try {
    GX.drawer('mond', 'Monsters', el('div', '', ''), true);
    var prev = GX.onShow;
    GX.onShow = function (id) { if (prev) try { prev(id); } catch (e) { } if (id === 'mond') $('mond').querySelector('.gx-drawer-body').innerHTML = monHTML(); };
  } catch (e) { }
})();
