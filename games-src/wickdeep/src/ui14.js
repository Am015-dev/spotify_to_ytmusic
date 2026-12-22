// ui14: PC "desk" layout (wide screens with a mouse). A tabletop screen: painted tavern table, the dungeon on a stone slab
// in the centre; on its left what you look up (hero sheets, initiative, monsters); on its right all you act with (guide line, main button, cards).
// Phones and touch tablets never get html.desk, so their layout is untouched.
(function () {
  var IMG = window.WD_DESK || {}, root = document.documentElement;
  window.heroPortrait = function (cls) { var k = String(D.HERO[cls].tile || '').replace('dk:', ''); return (window.WD_DK && WD_DK[k]) || ''; };
  function want() { return innerWidth >= 1100 && innerHeight >= 620 && !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches); }
  function apply() {
    var on = want(); if (on === root.classList.contains('desk')) return false;
    root.classList.toggle('desk', on); return true;
  }
  ['table-tavern', 'table-vault-stone'].forEach(function (k) { if (IMG[k]) root.style.setProperty('--' + k, 'url(' + IMG[k] + ')'); });
  apply();
  var main = document.querySelector('.gx-main'), board = $('board');
  var L = document.createElement('aside'); L.id = 'lcol'; L.className = 'dcol'; L.setAttribute('aria-label', 'Hero sheets');
  var R = document.createElement('aside'); R.id = 'rcol'; R.className = 'dcol'; R.setAttribute('aria-label', 'Initiative and monsters');
  main.insertBefore(L, board); main.appendChild(R);
  addEventListener('resize', function () { if (apply()) { setTimeout(function () { resize(); fitCam(true); refresh(); }, 30); } });

  var CI = { poi: '#7fd36b', wnd: '#e0554a', imm: '#c9a26b', dis: '#a6a6a6', stn: '#ffd24a', mud: '#b58cff', inv: '#8fd8ff', str: '#ff9a3c', crs: '#c04ad0', bls: '#ffe9a0' };
  var CG = { poi: 'M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z', wnd: 'M5 19L19 5M8 8l3 3M13 13l3 3', imm: 'M7 7h4v4H7zM13 13h4v4h-4zM11 11l2 2', dis: 'M5 19L19 5M5 5l14 14',
    stn: 'M12 3l2.5 6 6.5.5-5 4.3 1.6 6.2L12 17l-5.6 3 1.6-6.2-5-4.3L9.5 9z', mud: 'M12 12m-2 0a2 2 0 1 0 4 0a5 5 0 1 0-9 1a8 8 0 1 0 14-3', inv: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    str: 'M6 14c0-4 3-7 6-7l2-3 2 3c1 2 0 4-2 4h-2c-2 0-3 2-3 4v4H6z', crs: 'M12 3a7 7 0 0 0-7 7c0 3 2 4 2 6h10c0-2 2-3 2-6a7 7 0 0 0-7-7zM9 11h.01M15 11h.01M9 20h6', bls: 'M12 2v20M5 9h14' };
  window.condIcon = function (c, big) {
    var nm = (D.COND_NAME[c] || c), tip = D.COND_TIP && D.COND_TIP[c] ? D.COND_TIP[c] : '';
    return '<span class="cic' + (big ? ' big' : '') + '" style="--cc:' + (CI[c] || '#ccc') + '" title="' + esc(nm + (tip ? ': ' + tip : '')) + '" aria-label="' + esc(nm) + '">' + artImg('cond', c) + '<i>' + esc(nm) + '</i></span>';
  };
  var SLOT = { head: 'Head', body: 'Body', legs: 'Legs', hand: 'Hand', two: 'Two hands', small: 'Small' };
  function amdCount(f) { var s = UI.view && UI.view.amd && UI.view.amd[f.id]; if (s) return s.draw; var a = f.amd || {}; return (a.draw || a.d || []).length; }
  function heroSheet(f, i, act) {
    var H = D.HERO[f.cls], c = document.createElement('div'), sel = G.sel && G.sel[f.id];
    c.className = 'hsheet' + (act ? ' on' : '') + (f.exh ? ' exh' : ''); c.style.setProperty('--hc', H.col); c.tabIndex = 0; c.setAttribute('role', 'button');
    var ord = (G.order || []).filter(function (o) { return o.id === f.id; })[0];
    var conds = Object.keys(f.cond || {}).filter(function (k) { return f.cond[k]; });
    var items = (f.items || []).map(function (it) { var x = D.ITEM_BY[it.id]; return x ? '<span class="itc ' + it.st + '" title="' + esc(x.n + ' (' + (SLOT[x.slot] || x.slot) + ', ' + (x.use === 'lost' ? 'once per scenario' : 'refreshes on a long rest') + '): ' + x.text) + '">' + artImg('item', it.id) + esc(x.n) + '</span>' : ''; }).join('');
    var act2 = (f.active || []).map(function (a) { var cc = D.CARD[a.c]; return cc ? '<span class="itc act" title="Active card: stays in play">' + esc(cc.n) + '</span>' : ''; }).join('');
    var hp = vf(f.id) ? vf(f.id).hp : f.hp;   // while the board plays a move, HP is the board's (UI.view), not the result's
    var pct = Math.round(100 * Math.max(0, hp) / f.max), lvl = f.lvl || 1;
    c.innerHTML = '<div class="hs-top"><img class="hs-por" alt="" src="' + heroPortrait(f.cls) + '"><div class="hs-id"><b>' + esc(H.n) + '</b><span class="hs-role">Level ' + lvl + ' · ' + esc(H.role) + '</span>' +
      '<span class="hs-hp"><span class="hpb"><span style="width:' + pct + '%"></span></span><em>' + Math.max(0, hp) + '/' + f.max + ' HP</em></span></div>' +
      '<span class="hs-init" title="Initiative this round (low goes first)">' + (ord ? ord.init : sel ? (f.lrest ? 99 : '✓') : '?') + '</span></div>' +
      '<div class="hs-row"><span title="Cards in hand">✋ ' + f.hand.length + '</span><span title="Played pile: back on a rest">Played ' + f.disc.length + '</span><span title="Lost pile: gone for this scenario">Lost ' + f.lost.length + '</span><span title="Attack modifier deck: cards left">Deck ' + amdCount(f) + '</span></div>' +
      '<div class="hs-row"><span title="Experience earned this scenario">XP +' + (f.sxp || 0) + '</span><span title="Coins picked up">Coins ' + (f.coins || 0) + '</span>' + (f.goal ? '<span class="goal" title="Secret goal: ' + esc((D.GOAL_BY[f.goal] || {}).text || '') + '">Secret goal</span>' : '') + '</div>' +
      (conds.length ? '<div class="hs-cond">' + conds.map(function (k) { return condIcon(k); }).join('') + '</div>' : '') +
      ((items || act2) ? '<div class="hs-items">' + act2 + items + '</div>' : '');
    c.addEventListener('click', function () { if (G.ask && G.ask.h === 'sel') { var hs = E.liveHeroes(G), j = hs.indexOf(f); if (j >= 0) { UI.tab = j; renderDock(); } } else showFig(f); });
    return c;
  }
  function renderL() {
    L.innerHTML = ''; if (!G) return;
    var hs = E.liveHeroes(G), act = (G.ask && G.ask.id && E.fig(G, G.ask.id)) || (G.ask && G.ask.h === 'sel' ? hs[UI.tab] || hs[0] : null);
    var h = document.createElement('h3'); h.className = 'dh'; h.textContent = 'Party'; L.appendChild(h);
    G.figs.filter(function (f) { return f.kind === 'hero'; }).forEach(function (f, i) { L.appendChild(heroSheet(f, i, act && act.id === f.id)); });
  }
  function monStatLine(type, elite) {
    var s = D.monStats(type, G.L, elite), t = [];
    if (s.shd) t.push('Shield ' + s.shd); if (s.ret) t.push('Hits back ' + s.ret); if (s.fly) t.push('Flies'); if (s.poi) t.push('Poison'); if (s.mud) t.push('Muddle');
    return '<tr class="' + (elite ? 'elt' : 'nrm') + '"><th>' + (elite ? 'Elite' : 'Normal') + '</th><td>' + s.hp + '</td><td>' + s.mv + '</td><td>' + s.atk + '</td><td>' + (s.rng || '-') + '</td><td class="tr">' + t.join(', ') + '</td></tr>';
  }
  function monCard(type, figs) {
    var boss = !!D.BOSS[type], M = boss ? D.BOSS[type] : D.MON[type], c = document.createElement('div');
    var md = G.md[type], oc = md && window.openFoeCards ? openFoeCards()[type] : null, cur = oc != null ? D.MDECK[md.fam][oc] : null;
    var nowT = G.phase === 'turns' && G.order[G.ti] && G.order[G.ti].mt === type;
    c.className = 'mcard' + (boss ? ' boss' : '') + (nowT ? ' now' : ''); c.tabIndex = 0; c.setAttribute('role', 'button');
    var cv = tileCanvas(M.tile, boss ? 'rgba(160,30,20,.25)' : ''); cv.className = 'mc-art';
    var head = document.createElement('div'); head.className = 'mc-head'; head.appendChild(cv);
    var hn = document.createElement('div'); hn.className = 'mc-n'; hn.innerHTML = '<b>' + esc(M.n) + '</b><span>' + esc(M.tip || '') + '</span>'; head.appendChild(hn);
    c.appendChild(head);
    var body = '';
    if (boss) {
      body += '<table class="mst"><tr><th></th><th>HP</th><th>Move</th><th>Hit</th><th>Range</th></tr><tr class="elt"><th>Boss</th><td>' + figs[0].max + '</td><td>' + M.mv + '</td><td>' + D.bossAtk(type, G.L) + '</td><td>' + (M.rng || '-') + '</td></tr></table>';
      body += '<p class="mc-sp">Immune: ' + M.imm.map(function (k) { return D.COND_NAME[k]; }).join(', ') + '</p>' + M.sp.map(function (s, i) { return '<p class="mc-sp">Special ' + (i + 1) + ': ' + esc(s.text) + '</p>'; }).join('');
    } else body += '<table class="mst"><tr><th></th><th>HP</th><th>Move</th><th>Hit</th><th>Range</th><th></th></tr>' + monStatLine(type, false) + monStatLine(type, true) + '</table>';
    body += '<div class="mc-std">' + figs.map(function (f) { var hp = vf(f.id) ? vf(f.id).hp : f.hp, p = Math.round(100 * Math.max(0, hp) / f.max); return '<span class="std' + (f.elite ? ' elt' : '') + '" title="' + esc(figName(f)) + '"><b>' + (f.num || '') + '</b><span class="hpb"><span style="width:' + p + '%"></span></span><em>' + hp + '</em>' + Object.keys(f.cond || {}).filter(function (k) { return f.cond[k]; }).map(function (k) { return condIcon(k); }).join('') + '</span>'; }).join('') + '</div>';
    if (md) {
      var left = (md.draw || []).length;
      body += cur ? '<div class="mc-ab"><span class="mc-i">' + cur.i + '</span><span>' + esc(monCardText(type, cur)) + (cur.sh ? ' <i title="This deck is shuffled at round end">⟳</i>' : '') + '</span></div>'
        : '<div class="mc-ab hid"><span class="mc-i">?</span><span>Ability card is revealed when the heroes are ready · ' + left + ' left in deck</span></div>';
    }
    c.insertAdjacentHTML('beforeend', body);
    c.addEventListener('click', function () { showFig(E.fig(G, figs[0].id) || figs[0]); });
    return c;
  }
  function renderHead() {
    var hd = $('dkscen'); if (!hd) { hd = document.createElement('div'); hd.id = 'dkscen'; var bar = document.querySelector('.gx-bar'), sp = bar.querySelector('.gx-sp'); bar.insertBefore(hd, sp); }
    var sc = D.SCEN[G.sc]; if (!sc) { hd.innerHTML = ''; return; }
    hd.innerHTML = '<span class="dgk">' + esc(sc.place || 'Wickdeep') + ' · Level ' + G.L + '</span><b>' + esc(sc.n || '') + '</b><span class="dgg">' + esc(E.goal(G).text || goalLine()) + ' <em>' + esc(goalLine()) + '</em></span>' +
      '<span class="dgk" title="Scenario level rules">Trap ' + D.trapDmg(G.L) + ' dmg · Coin ' + D.goldPerCoin(G.L) + 'g · Bonus ' + D.bonusXp(G.L) + ' XP</span>';
  }
  function renderR() {
    R.innerHTML = ''; if (!G) return;
    // initiative track
    var h = document.createElement('h3'); h.className = 'dh'; h.textContent = 'Initiative'; R.appendChild(h);
    var tr = document.createElement('div'); tr.className = 'itrack';
    var turns = G.phase === 'turns' || G.phase === 'endround';
    var list = turns ? G.order : E.liveHeroes(G).map(function (f) { return { id: f.id, init: G.sel[f.id] ? (f.lrest ? 99 : '✓') : '?' }; }).concat(monTypesOnBoard().map(function (t) { var o = openFoeCards()[t]; return { mt: t, init: o != null ? D.MDECK[G.md[t].fam][o].i : '?' }; }));
    list.forEach(function (x, i) {
      var f = x.id ? E.fig(G, x.id) : null, d = document.createElement('div');
      d.className = 'it' + (x.mt ? ' mon' : '') + (turns && i === G.ti ? ' now' : '') + (turns && i < G.ti ? ' done' : '');
      var nm = x.mt ? (D.MON[x.mt] || D.BOSS[x.mt]).n : D.HERO[f.cls].n;
      if (x.mt) { var cv = tileCanvas((D.MON[x.mt] || D.BOSS[x.mt]).tile, D.BOSS[x.mt] ? 'rgba(160,30,20,.25)' : ''); cv.className = 'it-a'; d.appendChild(cv); }
      else { var im = document.createElement('img'); im.className = 'it-a'; im.alt = ''; im.src = heroPortrait(f.cls); d.appendChild(im); }
      d.insertAdjacentHTML('beforeend', '<span class="it-n">' + esc(nm) + '</span><b class="it-i">' + x.init + '</b>');
      tr.appendChild(d);
    });
    R.appendChild(tr);
    // element infusion board
    var eb = document.createElement('div'); eb.className = 'elboard'; eb.setAttribute('aria-label', 'Elements');
    eb.innerHTML = E.EL.map(function (e) { var s = G.el[e]; return '<span class="eb s' + s + '" style="--ec:' + ELC[e] + '" title="' + D.EL_NAME[e] + ': ' + (s === 2 ? 'strong, can be used now' : s === 1 ? 'waning, can still be used, gone at round end' : 'inert. Cards with this element infuse it') + '">' + artImg('el', e) + '<i>' + (s === 2 ? 'Strong' : s === 1 ? 'Waning' : D.EL_NAME[e]) + '</i></span>'; }).join('');
    R.appendChild(eb);
    // monster stat cards
    var ts = monTypesOnBoard();
    if (ts.length) { var h2 = document.createElement('h3'); h2.className = 'dh'; h2.textContent = 'Monsters'; R.appendChild(h2); }
    var foes = foeList();
    ts.forEach(function (t) { R.appendChild(monCard(t, foes.filter(function (f) { return f.type === t; }).sort(function (a, b) { return (a.num || 0) - (b.num || 0); }))); });
    if (!ts.length) { var p = document.createElement('p'); p.className = 'dnote'; p.textContent = 'No monsters in sight. Open a door to reveal the next room.'; R.appendChild(p); }
    // attack modifier decks as physical decks: face-down pile (cards left) + the last card drawn face up
    R.appendChild(amdRow());
  }
  var AMK = {};
  function amdFace(c) {
    if (!c) return '<span class="amf empty" aria-label="no card drawn yet"></span>';
    var v = c.v === 'x2' ? '\u00d72' : c.v === 'null' ? 'MISS' : (c.v >= 0 ? '+' : '\u2212') + Math.abs(c.v);
    var x = (c.roll ? ' \u21bb' : '') + (c.c ? ' ' + (D.COND_NAME[c.c] || c.c) : '') + (c.e ? ' ' + D.EL_NAME[c.e] : '') + (c.heal ? ' heal ' + c.heal : '');
    return '<span class="amf' + (c.bless ? ' bless' : c.curse ? ' curse' : c.v === 'x2' ? ' crit' : c.v === 'null' ? ' miss' : '') + '"><b>' + v + '</b>' + (x ? '<small>' + esc(x.trim()) + '</small>' : '') + '</span>';
  }
  // the decks as the board shows them: while UI.view exists (a move is playing) counts and last card come from the snapshot
  function amdRow() {
    var w = document.createElement('div'); w.className = 'amdrow'; w.setAttribute('aria-label', 'Attack modifier decks');
    var cur = G.act && G.act.id ? E.fig(G, G.act.id) : null, decks = [], sn = UI.view && UI.view.amd;
    E.heroes(G).forEach(function (f) { if (!f.exh) decks.push({ n: D.HERO[f.cls].n, k: f.id, d: f.amd, on: cur === f }); });
    decks.push({ n: 'Monsters', k: 'mon', d: G.mamd, on: !cur });
    w.innerHTML = '<h3 class="dh">Modifier decks</h3>' + decks.map(function (x) {
      var s = sn && sn[x.k], nDraw = s ? s.draw : x.d.draw.length, nDisc = s ? s.disc : x.d.disc.length, resh = s ? s.resh : x.d.resh;
      var last = s ? s.last : (x.d.last || x.d.disc[x.d.disc.length - 1]), key = nDraw + ':' + nDisc;
      return '<div class="amd' + (x.on ? ' on' : '') + '" title="' + esc(x.n) + ': ' + nDraw + ' cards left, ' + nDisc + ' drawn' + (resh ? '; reshuffles at the end of the round' : '') + '">' +
        '<span class="amn">' + esc(x.n) + '</span><span class="amb"><b>' + nDraw + '</b></span>' + amdFace(last).replace('class="amf', 'class="amf' + (AMK[x.n] != null && AMK[x.n] !== key ? ' fresh' : '')) + ((AMK[x.n] = key), '') + (resh ? '<span class="amr" aria-label="reshuffles">\u21ba</span>' : '') + '</div>';
    }).join('');
    return w;
  }
  // the foes a panel may show: while a move plays, the board's (UI.view: a foe stays until its die/exh step); otherwise the live ones in G
  function foeList() {
    if (UI.view) return UI.view.list().filter(function (f) { return (f.kind === 'mon' || f.kind === 'boss') && f.pos && E.seen(G, f.pos); });
    return G.figs.filter(function (f) { return (f.kind === 'mon' || f.kind === 'boss') && f.hp > 0 && f.pos && E.seen(G, f.pos); });
  }
  function monTypesOnBoard() {
    var t = [];
    foeList().forEach(function (f) { if (t.indexOf(f.type) < 0) t.push(f.type); });
    return t;
  }
  var raf = 0;
  function renderNow() { raf = 0; if (!root.classList.contains('desk') || !G) return; try { L.classList.toggle('many', E.liveHeroes(G).length > (innerHeight < 860 ? 1 : 2) && innerHeight < 940); R.classList.toggle('tight', innerHeight < 940); renderHead(); renderL(); renderR(); } catch (e) { console.error(e); } }
  function renderDesk() { if (!raf) raf = requestAnimationFrame(renderNow); }
  window.renderDesk = renderDesk;
  var _rf = refresh; refresh = function () { _rf(); renderDesk(); };
  var _ro = renderOrder; renderOrder = function () { _ro(); renderDesk(); };
  var _rb = renderBar; renderBar = function () { _rb(); renderDesk(); };
  setTimeout(function () { if (root.classList.contains('desk')) { resize(); fitCam(true); renderDesk(); } }, 0);
})();
