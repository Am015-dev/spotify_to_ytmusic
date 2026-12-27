// stages.js: the first game on the page: four visible stages, their cards, the taught lines, "I know this", going on later. Rules and deal: first.js.
// Everything it remembers is G.first, so undo and saving carry it. Without G.first nothing here does anything.
var FG = (function () {
  var F = VTFIRST, NAME = [0, 'Houses', 'Cards', 'Cards back', 'The end'], GOAL = [0, 'build a house', 'buy a card', 'play the Herald', 'beat the rival'], now = null;
  var LATER = { merc: 2, sen: 2, dipl: 3, trib: 3 };   // the stage that explains a starting card
  function st() { return G && G.first ? G.first.stage : 0; }
  function mine() { return G && G.first && G.phase === 'play' && !UI.busy && VT.sideToAct(G) === 0; }
  function act(i) { return D.CARDS[G.pl[0].hand[i]].act; }
  function hand(a) { return G.pl[0].hand.findIndex(function (id) { return D.CARDS[id].act === a; }); }
  function cardEl(a) { return [].filter.call(document.querySelectorAll('#hand .cd[data-i]'), function (e) { return act(+e.getAttribute('data-i')) === a; })[0]; }
  function canBuy() { return G.disp.some(function (x, s) { return x != null && VT.canBuyCard(G, 0, s, false); }); }
  function total(i) { return VT.score(G, i).total; }
  function pts(n) { return word(n, 'point', 'points'); }

  // ---------- keeping, starting, going on ----------
  function save() { if (G.phase === 'play') LS.set('first', JSON.stringify(G)); }
  function saved() { try { var g = JSON.parse(LS.get('first')); return g && g.first && g.phase === 'play' ? g : null; } catch (e) { return null; } }
  function done() { return LS.get('first_done') === '1'; }
  function titleText() { var g = saved(); return g ? 'Go on: first game, stage ' + g.first.stage + ' of ' + F.STAGES : 'First game: learn in ' + F.STAGES + ' stages'; }
  function go() { var g = saved() || F.newGame(); VT.useMap(g.map); UI.fast = false; UI.hints = true; startGame('vs', { G: g, seed: g.seed, opt: {}, np: 2, map: g.map, lvl: 'easy' }); if (mine()) turn(); }
  function full() { $('#result').hidden = true; UI.fast = false; startGame('vs', { lvl: 'easy', np: 2, map: 'small', opt: {} }); setTimeout(function () { if ($('#ptrow')) banner('Your points from each patron, big. The rival’s, small', '#ptrow'); }, 900); }

  // ---------- the cards between two stages: a slip over my hand, the map stays in view ----------
  function slip(title, html, btns) {
    var c = $('#stcard'); if (!c) { c = document.createElement('div'); c.id = 'stcard'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-labelledby', 'stcardh'); document.body.appendChild(c); }
    c.innerHTML = '<div class="panel"><h2 id="stcardh">' + title + '</h2>' + html + '<div class="stbtns">' + btns.map(function (b, i) { return '<button type="button" class="btn' + (i ? ' alt' : '') + '" data-b="' + i + '">' + b[0] + '</button>'; }).join('') + '</div></div>';
    c.hidden = false; hideNote(); showFinger(null); $('#banner').classList.remove('on');
    c.querySelectorAll('[data-b]').forEach(function (b) { b.onclick = function () { c.hidden = true; btns[+b.getAttribute('data-b')][1](); }; }); c.querySelector('[data-b]').focus({ preventScroll: true });
  }
  function isOpen() { var c = $('#stcard'); return !!c && !c.hidden; }
  function ul(l) { return '<ul>' + l.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  // one patron in my own numbers: what I built x the cards that count it
  function sum() {
    var by = VT.score(G, 0).by, w = { eagle: 'houses', sickle: 'regions', wing: 'kinds of goods' }, k = ['eagle', 'sickle', 'wing'].sort(function (a, b) { return by[b].pts - by[a].pts; })[0], b = by[k], v = k === 'wing' ? b.each / 2 : b.each, one = { eagle: 'house', sickle: 'region', wing: 'kind of good' }[k];
    return '<p class="stsum"><span><b>' + v + '</b>' + (v === 1 ? one : w[k]) + (k === 'wing' ? ', 2 each' : '') + '</span><i>×</i><span><b>' + b.n + '</b>' + icon(godIcon(k)) + godName(k) + (b.n === 1 ? ' card' : ' cards') + '</span><i>=</i><span><b>' + b.pts + '</b>' + (b.pts === 1 ? 'point' : 'points') + '</span></p>';
  }
  function openCard() {
    var s = st(), left = F.left(G), b = [], end = G.ender >= 0, own = G.pl[0].houses.map(function (c) { return VT.CITY[c]; }); if (own.length) fitPoints(own);
    if (s === 1) b = ['Most points wins. Houses and cards give them.', 'Your turn: play one card and do what it says.', 'Then the rival plays one card.'];
    if (s === 2) b = ['Points are what you built, times the cards that count it.', 'A new card counts your houses once more.', 'A new house counts for all your cards.'];
    if (s === 3) b = ['A played card stays in your pile.', 'The Herald takes the whole pile back into your hand.', 'He may also add a cart or ship: more steps, more houses.'];
    if (s === 4) b = end ? [esc(G.pl[G.ender].name + ' ' + G.why) + ': 7 extra points.', 'Everybody else has one last turn. This is yours.'] : ['The game ends when the last market card is bought, or with a 15th house.', 'Whoever does that gets 7 points. The other has one last turn.', 'This first game is short: ' + word(left, 'market card stays', 'market cards stay') + ', the rest go away. A full game sells all 15.'];
    slip('Stage ' + s + ' of ' + F.STAGES + ': ' + NAME[s], (s === 2 ? sum() : '') + ul(b) + '<p class="stgoal">Your goal: ' + GOAL[s] + '.</p>', [['Start', function () { G.first.open = 0; save(); render(); }]]);
  }
  function verdict() {
    var a = total(0), b = total(1), x = F.parts(G, 0), y = F.parts(G, 1), up = a >= b, W = { house: 'houses and the cards that count them', piece: 'carts and ships', wealth: 'goods and coins', laurel: 'the 7 points for ending the game' };
    if (a === b) return 'You both have ' + pts(a) + '.';
    var k = Object.keys(x).sort(function (i, j) { return ((x[j] - y[j]) - (x[i] - y[i])) * (up ? 1 : -1); })[0], d = Math.abs(x[k] - y[k]);
    return (up ? 'You lead ' + a + ' to ' + b : 'The rival leads ' + b + ' to ' + a) + (d >= 3 ? ', most of it from ' + W[k] + ' (+' + d + ').' : '.');
  }
  function did() {
    var f = G.first, p = G.pl[0], h = p.houses.length - f.h0, v = VT.patronValues(G, 0), l = [], old = f.ids.slice(), fresh = p.hand.concat(p.disc).filter(function (id) { var i = old.indexOf(id); if (i >= 0) old.splice(i, 1); return i < 0; });
    var cp = fresh.reduce(function (a, id) { return a + worth(id, v); }, 0), hp = F.parts(G, 0).house - f.a.house;
    if (f.stage === 1) l.push(h ? 'You built ' + word(h, 'house', 'houses') + '. Points from houses: +' + hp + '.' : 'No house yet. You still can: they give most points.');
    else { l.push(fresh.length ? 'You bought ' + word(fresh.length, 'card', 'cards') + '. ' + (fresh.length > 1 ? 'They score ' : 'It scores ') + pts(cp) + ', and more with each house.' : f.stage === 2 ? 'No new card yet. You still can: each one counts your houses again.' : ''); if (h) l.push('You built ' + word(h, 'house', 'houses') + '.'); }
    if (f.stage === 3) l.push(f.herald ? 'The Herald gave you your cards back.' : 'Your pile still waits for the Herald.', word(VT.onBoard(p), 'cart or ship', 'carts and ships') + ' on the map: that many steps for a Builder.');
    var w = F.parts(G, 0).wealth - f.a.wealth; if (w < 0) l.push('What you spent cost ' + pts(-w) + ': the Hearth counts goods and coins.');
    return l.filter(Boolean);
  }
  function worth(id, v) { var c = D.CARDS[id]; return c.act === 'spec' ? v.owl[c.spec] || 0 : v[c.god]; }
  function stageEnd() {
    var s = st(), to = G.ender >= 0 ? F.STAGES : s + 1, next = function (n) { return function () { F.next(G, n); UI.undo = []; save(); render(); openCard(); }; };
    slip('Stage ' + s + ' done', ul(did()) + '<p><b>' + verdict() + '</b></p><p class="stgoal">Next: stage ' + to + ' of ' + F.STAGES + ', ' + NAME[to] + '.</p>', [['Go on', next(to)]].concat(to < F.STAGES ? [['I know this: skip stage ' + to, next(to + 1)]] : []));
  }
  function turn() { if (!mine() || G.pend) return; if (F.over(G)) stageEnd(); else if (G.first.open) openCard(); }
  function know() {
    if (!mine()) return; if (G.pend || G.drop && G.drop.length) { banner('First finish this card', '#stknow'); return; }
    F.next(G, st() + 1); UI.undo = []; UI.sel = null; save(); render(); openCard();
  }

  // ---------- the one line: a rule when it first matters. k = said once; el = the thing it is about; t empty = the normal line stays ----------
  function due() {
    if (!mine() || isOpen() || UI.sheet || G.drop && G.drop.length) return null;
    var f = G.first, t = f.told, s = f.stage, p = G.pl[0], pd = G.pend, m = UI.hint, tg = m && hintTarget(), tax = taxSum();
    var once = function (k, x, el) { return t[k] ? null : { k: k, t: x, el: el }; }, play = function (a, x) { return hand(a) < 0 || t['play-' + a] ? null : { t: x, el: cardEl(a) }; };
    if (!pd) {
      if (UI.sel != null) return !t['play-' + act(UI.sel)] ? { el: $('#acts .btn.glow') } : null;
      if (G.ender === 1) return { t: 'Last turn: play what gives you points now.' };
      if (s === 1) return play('arch', 'Tap the Builder: houses bring most of your points.') || (p.houses.length ? play('pref', 'Tap the Governor: your houses make goods to pay with.') : null);
      if (s === 2) return F.cards(G, 0) === f.c0 && canBuy() && play('sen', 'Tap the Patron: a new card counts your houses again.') || play('merc', 'Tap the Trader: 3 coins, and swap goods you can spare.');
      if (s === 3) {
        if (VT.copyMoves(G, 0).length && f.t0 === G.turn && play('dipl')) { var d = G.pl[1].disc; return play('dipl', 'The Envoy copies the rival’s last card: now the ' + D.CARDS[d[d.length - 1]].n + '.'); }
        if (!f.herald && p.disc.length > 3 && (!t.pile || t.pile === G.turn || p.hand.length < 4)) { t.pile = G.turn; return play('trib', 'Few good cards left? The Herald brings all ' + p.disc.length + ' back.'); }   // said once, and again when the hand is nearly empty
        return f.herald ? { t: 'Your turn: all your cards are back. Pick one.' } : null;
      }
      var left = F.left(G);
      if (left && hand('sen') < 0 && hand('cons') < 0) return { t: 'To buy you need your Patron: the Herald brings him back.', el: t.back ? null : cardEl('trib') };
      if (left && !canBuy()) return { t: word(left, 'market card', 'market cards') + ' left. You lack goods: produce or trade.' };
      return { t: left === 1 ? 'Buy the last market card: 7 extra points, then it ends.' : left + ' market cards left. The last one gives 7 extra points.', el: canBuy() && hand('sen') >= 0 && !t.s4 ? cardEl('sen') : null };
    }
    if (pd.h === 'arch-move') {
      if (m && m.t === 'mv') { var ct = p.cols[m.k].t === 'L' ? 'cart' : 'ship'; return UI.selCol == null ? once('mv', 'Tap the lit ' + ct + ': you have ' + word(pd.steps, 'step', 'steps') + ' to share.', tg) : once('mv', 'Tap a stop with +: from there you can build.', tg); }
      return m && m.t === 'mdone' && VT.nearCities(G, 0).some(function (c) { return VT.canBuild(G, 0, c); }) ? once('mdone', 'Now tap Build. A house costs goods and coins.', tg) : null;
    }
    if (pd.h === 'arch-build') { if (m && m.t === 'build') return t.b1 ? once('b2', 'Build here too, or tap Done.', tg) : once('b1', 'Tap a lit city: the sign shows the price.', tg); return null; }
    if (pd.h === 'pref') {
      if (UI.selProv) return t.prov ? null : { el: $('#acts .btn') };
      if (!t.prov && m && m.t === 'prov') return once('prov', 'Tap this region: its houses make goods, you get one extra.', tg);
      return tax >= 4 ? once('tax', 'Or take taxes: ' + tax + ' coins, and used regions are ready again.', $('#acts .tax')) : null;
    }
    if (pd.h === 'trib') return VT.heraldSpots(G, 0).length ? once('col', 'Add a cart or ship: one more step for every Builder.', $('#acts .btn')) : null;
    if (pd.h === 'colo') return once('col2', 'New cart or ship: tap a city. Costs 1 grain, 1 tool.', tg);
    return null;
  }
  function target() {
    var e = now && UI.hints && !isOpen() && now.el && now.el.isConnected ? now.el : null, b = $('#banner'), hit = function () { return ovl(e.getBoundingClientRect(), b.getBoundingClientRect()) > 0; };
    if (e && b.classList.contains('on') && hit()) { b.classList.toggle('low'); if (hit()) b.classList.remove('on'); }   // the last result never covers the thing pointed at
    return e;
  }
  function prompt() {
    var bar = $('#stbar'), on = st(); document.body.classList.toggle('first', !!on); document.body.setAttribute('data-first', on);
    if (!on || G.phase !== 'play') { if (bar) bar.remove(); now = null; return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'stbar'; $('.prow').insertBefore(bar, $('.prow').firstChild); bar.onclick = function (e) { if (e.target.id === 'stknow') know(); }; }
    bar.innerHTML = '<span><b>Stage ' + on + ' of ' + F.STAGES + ': ' + NAME[on] + '</b><i>' + (F.met(G) ? '\u2713 Goal done, play on' : 'Goal: ' + GOAL[on]) + '</i></span>' + (on < F.STAGES && mine() ? '<button type="button" id="stknow" aria-label="I know this: go to the next stage">I know this</button>' : '');
    var row = $('#ptrow'); if (row) row.remove();
    document.querySelectorAll('#hand .cd[data-i]').forEach(function (e) { e.classList.toggle('fglater', mine() && LATER[act(+e.getAttribute('data-i'))] > on && !e.classList.contains('sel')); });
    document.body.style.setProperty('--lowb', freeBox().bot + 8 + 'px'); now = due();
    if (now && now.t) say(now.t);
    else if (mine() && !G.pend && UI.sel != null && LATER[act(UI.sel)] > on) $('#prompt').insertAdjacentHTML('beforeend', '<small>Stage ' + LATER[act(UI.sel)] + ' explains it.</small>');
    setTimeout(placeFinger, 40);
  }

  // ---------- a tap that is not allowed gets its reason ----------
  function no(node) {
    if (!mine() || !G.pend) return; var c = node.getAttribute && node.getAttribute('data-c'), h = G.pend.h, p = G.pl[0], x = '';
    if (node.getAttribute && node.getAttribute('data-p')) x = 'It has produced. Taxes make it ready again';
    else if (c && !G.city[c]) x = 'Nobody builds in ' + VT.CITY[c].n;
    else if (c && h === 'arch-build') {
      if (G.city[c].h.indexOf(0) >= 0) x = 'You have a house here. One per city';
      else if (VT.nearCities(G, 0).indexOf(c) < 0) x = 'No cart or ship of yours stands beside it';
      else { var q = VT.buildCost(G, 0, c), l = Object.keys(q.goods).filter(function (g) { return p.goods[g] < q.goods[g]; }).map(function (g) { return (q.goods[g] - p.goods[g]) + ' ' + gn(g, 1); }); if (p.coins < q.coins) l.push(word(q.coins - p.coins, 'coin', 'coins')); x = 'You still need ' + l.join(' and '); }
    } else if (c && h === 'colo') x = G.city[c].h.indexOf(0) < 0 ? 'Only in Caput or a city with your house' : 'You need 1 grain and 1 tool';
    if (x) banner(x, node.querySelector('.disc') || node.querySelector('.mk') || node);
  }
  document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('#hand .cd'); if (c && mine() && G.pend) banner('One card a turn. First finish this one', c); });

  // ---------- the sheets ----------
  function sheet(title) {
    if (!mine()) return; var l = $('#sheet .lead'), v = VT.patronValues(G, 0);
    if (title === 'Trade' && l) l.textContent = 'Sell what you have most of. Buy what houses and cards cost.';
    if (title === 'Buy a card' && l) l.innerHTML += ' <b>+</b> is what it scores for you now.';
    if (title === 'Buy a card' || title === 'Market') document.querySelectorAll('#sheet .mc .cd[data-s]').forEach(function (b) { var s = +b.getAttribute('data-s'), n = worth(G.disp[s], v); if (G.pend && G.pend.h === 'buy' && VT.canBuyCard(G, 0, s, G.pend.consul)) { var c = VT.clone(G), a = total(0); VT.performMove(c, { t: 'buy', s: s }); n = VT.score(c, 0).total - a; }   // net: the goods you pay count for the Hearth
      b.parentNode.insertAdjacentHTML('beforeend', '<div class="fgplus">' + (n < 0 ? '\u2212' : '+') + pts(Math.abs(n)) + '</div>'); });
  }

  // ---------- the result, row by row ----------
  var WHY = { hearth: '1 for every 10 coins of goods and money', eagle: '1 for each house, not in brick cities', sickle: '1 for each region with your house', wing: '2 for each kind of good your houses make', shield: '2 for each cart and ship on the map', owl: 'Maker cards: houses in cities of their good', laurel: 'for ending the game' };
  function why(k) { return st() && WHY[k] ? '<small class="fgwhy">' + WHY[k] + '</small>' : ''; }
  function result(r) {
    var x = F.parts(G, 0); LS.set('first', ''); LS.set('first_done', '1');
    r.querySelector('h2').insertAdjacentHTML('afterend', '<p><b>Stage 4 of 4 done.</b> ' + verdict().replace(/lead(s?) /, 'finish$1 ').replace('finishs', 'finishes') + '</p><p>In brackets: your cards × what each one pays. Houses gave you ' + x.house + ', carts and ships ' + x.piece + ', goods and coins ' + x.wealth + '.</p>');
    r.querySelector('#ragain').id = 'rfull'; r.querySelector('#rfull').textContent = 'Play the full game';
    r.querySelector('.panel').insertAdjacentHTML('beforeend', '<button type="button" class="btn alt" id="ragain">First game again</button>');
    r.querySelector('#rfull').onclick = full; r.classList.add('firstres');
    setTimeout(function () { $('#ragain').onclick = function () { r.hidden = true; go(); }; }, 0);
  }

  // ---------- hooks ----------
  var _p = renderPrompt; renderPrompt = function () { _p(); prompt(); };
  var _b = bump; bump = function (n) { _b(n); no(n); };
  var _s = openSheet; openSheet = function (t) { _s.apply(this, arguments); sheet(t); };
  var _m = move; move = function (m) {
    if (!mine()) return _m(m);
    var f = G.first, a = m.t === 'play' ? act(m.i) : '', g = G; if (now && now.k && G.pend) f.told[now.k] = 1;   // before the move: the next line is another one
    _m(m); if (g !== G) return; if (a) { f.told['play-' + a] = 1; if (a === 'trib') f.herald = 1; if (f.stage === F.STAGES) f.told.s4 = 1; save(); }
  };
  VTUI.move = move;
  return { save: save, saved: saved, done: done, go: go, full: full, titleText: titleText, turn: turn, target: target, why: why, result: result, isOpen: isOpen, line: function () { return now; } };
})();
