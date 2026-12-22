// ui9: THE TABLE window (top-bar "Table"): the components of the table game, each one tap away and never on the main screen.
// Tabs: Scenario card (goal, progress, round, special rules), Hero mats (class, level, HP, XP bar, hand/played/lost, items, conditions),
// Modifier decks (deck/discard, last drawn, what is left), Element board (strong/waning/inert + which cards in hand make or use each),
// Items. Presentation only: reads G / CAMP / D.
(function () {
  var TABS = [['sc', 'Scenario'], ['mons', 'Monsters'], ['heroes', 'Heroes'], ['decks', 'Decks'], ['els', 'Elements'], ['items', 'Items']];
  var ST = { 2: 'strong', 1: 'waning', 0: 'inert' };
  function por(tile) { var k = (tile || '').replace('dk:', ''); return window.WD_DK && WD_DK[k] ? '<img class="tpor" alt="" src="' + WD_DK[k] + '">' : ''; }
  function bar(v, max, col) { return '<span class="tbar"><span style="width:' + Math.round(100 * Math.max(0, Math.min(1, max ? v / max : 0))) + '%;background:' + col + '"></span></span>'; }
  function modTxt(m) { return m.v === 'x2' ? 'x2' : m.v === 'null' ? 'MISS' : m.v === 'bless' ? 'Bless x2' : m.v === 'curse' ? 'Curse MISS' : (m.v > 0 ? '+' : m.v < 0 ? '−' : '+') + Math.abs(m.v); }
  function deckHTML(name, d) {
    if (!d) return '';
    var cnt = {}; d.draw.forEach(function (m) { var t = modTxt(m); cnt[t] = (cnt[t] || 0) + 1; });
    var last = d.disc.length ? d.disc[d.disc.length - 1] : null;
    return '<div class="tdeck"><div class="tdh"><b>' + esc(name) + '</b><span>' + d.draw.length + ' in deck · ' + d.disc.length + ' drawn' + (d.resh ? ' · reshuffles at round end' : '') + '</span></div>' +
      '<div class="tdrow"><span class="mdk back"><b>' + d.draw.length + '</b></span><span class="mdk' + (last ? ' ' + (last.v === 'x2' ? 'crit' : last.v === 'null' ? 'miss' : last.v > 0 ? 'good' : last.v < 0 ? 'bad' : '') : ' none') + '"><b>' + (last ? esc(modTxt(last)) : '–') + '</b><em>last</em></span>' +
      '<span class="tleft">' + Object.keys(cnt).sort().map(function (k) { return '<i>' + esc(k) + ' ×' + cnt[k] + '</i>'; }).join('') + '</span></div></div>';
  }
  function camp(f) { return CAMP && CAMP.party ? CAMP.party.filter(function (p) { return p.cls === f.cls; })[0] : null; }
  function scHTML() {
    var sc = D.SCEN[G.sc], g = E.goal(G), mons = {};
    G.figs.forEach(function (f) { if (f.hp > 0 && (f.kind === 'mon' || f.kind === 'boss')) mons[f.type] = (mons[f.type] || 0) + (f.pos ? 1 : 0); });
    var ST8 = window.WD_STORY && WD_STORY.get(G.sc);
    return '<div class="tsc"><h4>' + esc(sc.n || 'Scenario') + '</h4><p class="tgoal"><b>Goal:</b> ' + esc(g.text || goalLine()) + '</p><p><b>Now:</b> ' + esc(goalLine()) + ' · Round ' + G.round + (g.t === 'survive' ? ' of ' + g.n : '') + '</p>' +
      '<p><b>Danger level:</b> ' + G.L + ' (trap damage ' + D.trapDmg(G.L) + ', coin worth ' + D.goldPerCoin(G.L) + ' gold, bonus XP ' + D.bonusXp(G.L) + ')</p>' +
      (sc.rules ? '<p><b>Special rule:</b> ' + esc(sc.rules) + '</p>' : '') + ((sc.intro || []).length ? '<p class="tintro">' + sc.intro.map(esc).join(' ') + '</p>' : '') +
      (ST8 && ST8.brief && !(sc.intro || []).length ? (function (bl) { return bl.length ? '<p class="tintro">' + bl.map(esc).join(' ') + '</p>' : ''; })([].concat(ST8.brief).reduce(function (a, b) { return a.concat((b && b.l) || []); }, [])) : '') +   // brief: one block or a list of blocks
      '<p><b>Rooms open:</b> ' + Object.keys(G.rev || {}).filter(function (r) { return G.rev[r]; }).length + ' of ' + (G.rooms ? Object.keys(G.rooms).length || G.rooms : '?') + '</p></div>';
  }
  function heroesHTML() {
    return G.figs.filter(function (f) { return f.kind === 'hero'; }).map(function (f) {
      var H = D.HERO[f.cls], p = camp(f), xp = (p ? p.xp : 0) + (f.sxp || 0), lv = f.lvl || 1, nx = D.XP_LEVEL[lv] || D.XP_LEVEL[D.XP_LEVEL.length - 1], pv = D.XP_LEVEL[lv - 1] || 0;
      var cs = Object.keys(f.cond || {}).map(function (c) { return D.COND_NAME[c] || c; });
      var its = (f.items || []).map(function (it) { var I = D.ITEM_BY[it.id] || { n: it.id, slot: '?' }; return '<i class="' + (it.st === 'ok' ? '' : 'used') + '">' + artImg('item', it.id) + esc(I.n) + ' <small>' + esc(I.slot) + (it.st === 'ok' ? '' : ', used') + '</small></i>'; }).join('');
      return '<div class="tmat" style="--hc:' + H.col + '">' + por(H.tile) + '<div class="tmb"><div class="tmh"><b>' + esc(H.n) + '</b><span>Level ' + lv + (f.exh ? ' · exhausted' : f.hp <= 0 ? ' · knocked out' : '') + '</span></div>' +
        '<p class="trole">' + esc(H.role) + '</p>' +
        '<div class="tst"><span>HP ' + Math.max(0, f.hp) + '/' + f.max + '</span>' + bar(f.hp, f.max, '#7fc46a') + '</div>' +
        '<div class="tst"><span>XP ' + xp + (lv < 9 ? ' / ' + nx : '') + '</span>' + bar(xp - pv, nx - pv, '#e8c27a') + '</div>' +
        '<div class="tpl"><span class="pile back"><i></i><b>' + f.hand.length + '</b><em>hand</em></span><span class="pile disc"><i></i><b>' + f.disc.length + '</b><em>played</em></span><span class="pile lostp"><i></i><b>' + f.lost.length + '</b><em>lost</em></span>' +
        '<span class="tcoin"><b>' + (f.coins || 0) + '</b> coins' + (p ? ' · ' + p.gold + ' gold' : '') + '</span></div>' +
        (cs.length ? '<p><b>Conditions:</b> ' + cs.map(esc).join(', ') + '</p>' : '') +
        '<div class="titems">' + (its || '<i class="none">No items</i>') + '</div>' +
        (f.lost.length ? '<p class="tsmall"><b>Lost:</b> ' + f.lost.map(function (c) { return esc(D.CARD[c].n); }).join(', ') + '</p>' : '') + '</div></div>';
    }).join('');
  }
  function decksHTML() {
    return G.figs.filter(function (f) { return f.kind === 'hero'; }).map(function (f) { return deckHTML(D.HERO[f.cls].n, f.amd); }).join('') + deckHTML('Monsters', G.mamd) +
      '<p class="tsmall">Every attack draws one card. x2 doubles, MISS deals nothing; both reshuffle the deck at the end of the round. Bless and curse cards leave after they are drawn.</p>';
  }
  function elsHTML() {
    var make = {}, use = {};
    E.liveHeroes(G).forEach(function (f) { f.hand.forEach(function (c) { E.parse(D.CARD[c].top + ',' + D.CARD[c].bot).forEach(function (a) { if (a.t === 'infuse') (make[a.e] = make[a.e] || []).push(D.CARD[c].n); if (a.use) (use[a.use.e] = use[a.use.e] || []).push(D.CARD[c].n); }); }); });
    return '<div class="telb">' + E.EL.map(function (e) {
      var s = G.el[e] || 0;
      return '<div class="tel s' + s + '" style="--ec:' + ELC[e] + '"><span class="tei">' + artImg('el', e) + '</span><b>' + esc(D.EL_NAME[e]) + '</b><span class="tes">' + ST[s] + '</span>' +
        '<p class="tsmall">' + (make[e] ? 'Made by: ' + make[e].map(esc).join(', ') : 'No card in hand makes it') + (use[e] ? '<br>Used by: ' + use[e].map(esc).join(', ') : '') + '</p></div>';
    }).join('') + '</div><p class="tsmall">A card that makes an element sets it strong at the end of that turn. It wanes each round end, then goes inert. Using it (strong or waning) gives that card its bonus and spends it.</p>';
  }
  function itemsHTML() {
    return G.figs.filter(function (f) { return f.kind === 'hero'; }).map(function (f) {
      var H = D.HERO[f.cls];
      return '<div class="tdeck"><div class="tdh"><b>' + esc(H.n) + '</b></div>' + ((f.items || []).length ? f.items.map(function (it) { var I = D.ITEM_BY[it.id] || { n: it.id, text: '', slot: '', use: '' };
        return '<p><b>' + esc(I.n) + '</b> <small>(' + esc(I.slot) + ', ' + esc(I.use) + (it.st === 'ok' ? ', ready' : ', used') + ')</small>: ' + esc(I.text) + '</p>'; }).join('') : '<p class="tsmall">No items yet. Buy them on the campaign map.</p>') + '</div>';
    }).join('');
  }
  function bodyHTML() {
    if (!G) return '<p>Start a scenario to see the table.</p>';
    var t = UI.ttab || 'sc', f = { sc: scHTML, mons: function () { return window.monHTML ? monHTML() : ''; }, heroes: heroesHTML, decks: decksHTML, els: elsHTML, items: itemsHTML }[t];
    return '<div class="ttabs" role="tablist">' + TABS.map(function (x) { return '<button type="button" role="tab" class="ttab' + (x[0] === t ? ' on' : '') + '" aria-selected="' + (x[0] === t) + '"' + (x[0] === t ? ' disabled' : '') + ' data-tt="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="tbody">' + f() + '</div>';
  }
  function paint() { var d = $('tabled'); if (d) d.querySelector('.gx-drawer-body').innerHTML = bodyHTML(); }
  window.WD_TABLE = { open: function (t) { UI.ttab = t || UI.ttab || 'sc'; GX.show('tabled'); paint(); }, html: bodyHTML };
  try {
    GX.drawer('tabled', 'Table', el('div', '', ''), true);
    var prev = GX.onShow; GX.onShow = function (id) { if (prev) try { prev(id); } catch (e) { } if (id === 'tabled') paint(); };
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tt]'); if (!b) return; UI.ttab = b.dataset.tt; paint(); });
  } catch (e) { }
  // monster stat card on tap: portrait, normal / elite numbers at this danger level, how it picks its target
  var _sf = showFig; showFig = function (f) {
    if (f.kind !== 'mon' && f.kind !== 'boss') return _sf(f);
    var m = f.kind === 'mon' ? D.MON[f.type] : D.BOSS[f.type], head = '<div class="mstat">' + por(m.tile);
    if (f.kind === 'mon') { var n = D.monStats(f.type, G.L, false), e = D.monStats(f.type, G.L, true);
      head += '<table><tr><th></th><th>HP</th><th>Move</th><th>Attack</th><th>Range</th></tr>' + [['Normal', n, !f.elite], ['Elite', e, f.elite]].map(function (r) { return '<tr class="' + (r[2] ? 'on' : '') + '"><th>' + r[0] + '</th><td>' + r[1].hp + '</td><td>' + r[1].mv + '</td><td>' + r[1].atk + '</td><td>' + (r[1].rng || '–') + '</td></tr>'; }).join('') + '</table>'; }
    head += '</div><p class="tsmall">Focus: the hero it can reach with the fewest moves; ties go to the closest, then the lowest initiative. Danger level ' + G.L + '.</p>';
    var si = showInsp; showInsp = function (t, h) { si(t, head + h); }; try { _sf(f); } finally { showInsp = si; }
  };
  // the top-bar element chips and the goal chip open their component in the Table window
  document.addEventListener('click', function (e) {
    if (!G) return; var b = e.target.closest && e.target.closest('#els [data-el], #goalchip'); if (!b) return;
    e.stopImmediatePropagation(); closeInsp(); WD_TABLE.open(b.id === 'goalchip' ? 'sc' : 'els');
  }, true);
})();
