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
      if (boss) { var b = D.BOSS[t]; h += '<h4>' + esc(b.n) + ' (boss)</h4><p>HP ' + fs.map(function (f) { return f.hp + '/' + f.max; }).join(', ') + ' · Hit ' + foeNums(t).atk + ' · Move ' + (foeNums(t).mv == null ? '–' : foeNums(t).mv) + (foeNums(t).shd ? ' · Shield ' + foeNums(t).shd : '') + '</p>' + (b.sp ? '<p>Specials: ' + b.sp.map(function (s) { return esc(s.text); }).join('; ') + '</p>' : ''); }
      else {
        var m = D.MON[t], n = E.foeSheet(G, t, false), e = E.foeSheet(G, t, true), tr = D.statTraits(n), te = D.statTraits(e);
        h += '<h4>' + esc(m.n) + ' ×' + fs.length + '</h4><p>Normal: HP ' + n.hp + ', Hit ' + n.atk + ', Move ' + n.mv + ' · Elite: HP ' + e.hp + ', Hit ' + e.atk + ', Move ' + e.mv + '</p>';
        if (tr.length || te.length) h += '<p><b>' + (tr.join() === te.join() ? tr.map(esc).join(' · ') : 'Normal: ' + (tr.map(esc).join(', ') || '–') + ' · Elite: ' + te.map(esc).join(', ')) + '</b></p>';
        h += '<p>' + esc(D.monTip(t, G.L)) + '</p>';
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
// The foes' ability card once it lies face up: who acts, at which number, what it does, how many HP are left. In the opening rooms it is open
// before I pick (their first rule), later from the moment the cards are turned over. PC: large, at the foot of the hand panel. Phone: a small plate on the board (rooms only).
(function () {
  'use strict';
  var box = document.createElement('div'); box.id = 'foeplan'; box.setAttribute('aria-label', 'What the foes do next');
  var again = document.createElement('button'); again.id = 'again'; again.type = 'button'; again.className = 'btn'; again.textContent = 'Show again'; again.hidden = true;
  again.addEventListener('click', function (e) { e.stopPropagation(); showAgain(); }); $('board').appendChild(again);
  function openCards() {   // {type: card index}; while a move plays, only what the board has turned over so far
    if (UI.view) return UI.open || {};
    var o = {}, turns = G.phase === 'turns' || G.phase === 'endround';
    Object.keys(G.md).forEach(function (t) { var d = G.md[t]; if (turns && d.cur != null) o[t] = d.cur; else if (UI.room && !turns && d.draw.length) o[t] = d.draw[d.draw.length - 1]; });
    return (UI.open = o);
  }
  function render() {
    var F = UI.foe; again.hidden = !(G && F && F.evs.length && !UI.busy && !G.done && UI.mode === 'play' && !(G.ask && /^(block|place)$/.test(G.ask.h)));
    var desk = isDeskUI(), home = desk ? $('dockbody') : $('board'); if (box.parentNode !== home) home.appendChild(box); else if (desk && box !== home.lastElementChild) home.appendChild(box);
    box.innerHTML = ''; box.hidden = true; if (!G || (G.done && !UI.busy) || (!desk && !UI.room) || (window.GXST && GXST.active && GXST.active())) return;
    var op = openCards(), figs = (UI.view ? UI.view.list() : G.figs).filter(function (f) { return (f.kind === 'mon' || f.kind === 'boss') && f.hp > 0 && f.pos && E.seen(G, f.pos); });
    Object.keys(op).forEach(function (t) {
      var fs = figs.filter(function (f) { return f.type === t; }), M = D.MON[t] || D.BOSS[t], mc = D.MDECK[G.md[t].fam][op[t]]; if (!fs.length || !mc) return;
      var c = document.createElement('div'); c.className = 'fp' + (UI.busy && UI.foeT === t ? ' now' : ''); c.appendChild(tileCanvas(M.tile, D.BOSS[t] ? 'rgba(160,30,20,.25)' : ''));
      var w = foeWords(t, mc);
      c.insertAdjacentHTML('beforeend', '<div><b>' + esc(M.n) + '</b><span class="fpi">acts at ' + mc.i + '</span><p>' + esc(w.charAt(0).toUpperCase() + w.slice(1)) + '</p>' +
        (desk ? '<span class="fph">' + fs.map(function (f) { return 'No. ' + f.num + ': ' + Math.max(0, f.hp) + ' HP'; }).join(' &nbsp; ') + '</span>' : '') + '</div>');
      box.appendChild(c);
    });
    box.hidden = !box.children.length;
    if (desk && !box.hidden && UI.mode === 'play' && (home.scrollHeight > home.clientHeight + 2 || [].some.call(document.querySelectorAll('#tray .cd'), function (c) { return c.getBoundingClientRect().bottom > box.getBoundingClientRect().top; }))) box.hidden = true;   // a full hand needs the room: the left column has the same card
  }
  window.renderFoePlan = render; window.openFoeCards = openCards;
  var _rf = refresh; refresh = function () { _rf(); render(); };
  var _rd = renderDock; renderDock = function () { _rd(); render(); };
})();
