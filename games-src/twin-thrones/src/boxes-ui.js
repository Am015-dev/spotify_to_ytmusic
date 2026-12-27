// Twin Thrones add-on boxes on the table: the switches, the god board, the questions, what a rival did, the first-time lines and the rules pages. ui.js calls these hooks only when a box is on. (FLAG: G.x)
var TT_BOXUI = (function () {
  var UI, U, E, BY, $, X, KEY = 'tt_extras';
  function init(ui) { UI = ui; U = UI.U; E = UI.E; BY = UI.BY; $ = UI.$; X = E.X; }
  function esc(s) { return UI.esc(s); } function slot(s, c) { return UI.slot(s, c); }
  function coin(n) { return UI.tkn('coin', n); }

  // ---- the switches: every add-on box is on until the player turns it off; remembered on this device (the old key tt_boxes meant "off by default" and is not read)
  var LIST = Object.keys(TT.BOXES).filter(function (k) { return !TT.BOXES[k].alone; });   // Playing Alone is a way to play: its own button on the title
  function chosen() { var o = null, x = {}; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } var fresh = !o && firstDone(); LIST.forEach(function (k) { if (!fresh && (!o || o[k])) x[k] = 1; }); return x; }
  function firstDone() { try { return localStorage.getItem('tt_first_done') === '1'; } catch (e) { return false; } }
  function keep(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) { } }
  // the leader's leaflet knows only the base game: gods and halls need a rival who chooses
  function solo() { var x = chosen(); ['x3', 'x6', 'x7'].forEach(function (k) { delete x[k]; }); x.x5 = 1; return x; }
  function names(x) { return LIST.filter(function (k) { return x[k]; }).map(function (k) { return TT.BOXES[k].nm; }); }
  function label() { var n = names(chosen()).length; return !n ? 'Base box only' : 'With ' + (n === LIST.length ? 'all ' : '') + n + ' extra' + (n > 1 ? 's' : ''); }
  function flip(k) { var x = chosen(), b = TT.BOXES[k]; if (x[k]) delete x[k]; else { x[k] = 1; if (b.needs) x[b.needs] = 1; } LIST.forEach(function (j) { var n = TT.BOXES[j].needs; if (n && !x[n]) delete x[j]; }); keep(x); }
  function all(on) { var x = {}; if (on) LIST.forEach(function (k) { x[k] = 1; }); keep(x); }
  function leader() { var v; try { v = localStorage.getItem('tt_leader'); } catch (e) { } return BY[v] && BY[v].signs ? v : ''; }
  function leaders() { var v = leader(); return '<div class="lds" role="group" aria-label="Leader">' + [{ id: '', nm: 'Any leader' }].concat(TT.LEADERS).map(function (l) { return '<button class="btn alt' + (v === l.id ? ' on' : '') + '" data-leader="' + l.id + '" aria-pressed="' + (v === l.id) + '">' + esc(l.nm) + '</button>'; }).join('') + '</div>'; }
  function panel() {
    var x = chosen(), L = names(x), full = L.length === LIST.length;
    UI.peek('<h3>Extras</h3><p>' + (L.length ? 'With ' + L.length + ' extra' + (L.length > 1 ? 's' : '') + ': ' + esc(L.join(', ')) + '.' : 'Base box only.') + '</p><div class="bxa"><button class="btn alt' + (L.length ? '' : ' on') + '" data-boxall="0" aria-pressed="' + !L.length + '">Base box only</button><button class="btn alt' + (full ? ' on' : '') + '" data-boxall="1" aria-pressed="' + full + '">All extras</button></div><div class="bxs">' + LIST.map(function (k) { var b = TT.BOXES[k]; return '<button class="bx' + (x[k] ? ' on' : '') + '" data-box="' + k + '" role="switch" aria-checked="' + !!x[k] + '"><b>' + esc(b.nm) + '</b><span>' + esc(b.sum) + '</span><i>' + (x[k] ? 'On' : 'Off') + '</i></button>'; }).join('') + '</div>');
  }
  function soloPanel() {
    var L = names(solo()); UI.peek('<h3>Play alone</h3><p>A leader who plays by cards. <b>Very hard:</b> he wins about 19 games of 20. Try war or science.</p>' + leaders() + '<button class="btn sgo" data-start="solo">Play against him</button><p>' + (L.length ? 'With ' + esc(L.join(', ')) + '. ' : '') + 'The High Gods and The Assembly stay in the box: they need a rival who chooses.</p>');
  }
  // the add-on boxes of the game on the table; on the title, the ones switched on. The rules book follows this
  function mix() { return U && U.G && $('start').hidden ? U.G.x || {} : chosen(); }

  // painted box pictures (media/exp-*.webp) when the file is there: the two boards, the barrier, the god backs
  function exp(n) { return window.gxExp && gxExp(n); }
  function backdrop(el, n) { var u = exp(n); if (u) el.style.background = 'url(' + u + ') center/cover'; }
  // ---- the god board
  function seat() { return U.mode === 'two' ? E.sideToAct(U.G) || 0 : 0; }
  function mayCall() { return mayAct(); }
  function row() {
    halls(); tab(); leadRow(); var G = U.G, el = $('gods'); if (!el) return; if (!G.x.x3 && G.x.x6 && G.phase === 'draft') { var hh = '<button class="gsee" data-see="1"><b>See Age I and the halls</b></button>'; el.hidden = false; if (el.ttHtml !== hh) { el.ttHtml = hh; el.innerHTML = hh; } return; } el.hidden = !G.x || !G.x.x3; backdrop(el, 'board-gods'); if (el.hidden) return; var p = seat(), h = '';
    if (G.phase === 'draft') {
      h = '<button class="gsee" data-see="1"><span>' + G.pyr.filter(function (c) { return c.tk; }).map(function (c) { return slot('mark-' + c.tk); }).join('') + '</span><b>' + (G.halls ? 'See Age I and the halls' : 'See Age I and its marks') + '</b></button>';
    } else {
      var M = mayCall() ? E.validMoves(G).filter(function (m) { return m.t === 'god'; }) : [], q = G.pend[0], put = q && q.type === 'ask' && q.k === 'place' && UI.canAct() && U.askPick, hint = UI.hint();
      G.gods.place.forEach(function (id, i) {
        var n = TT.PLACES[i][p], d = id && BY[id], up = G.gods.up, can = M.some(function (m) { return m.g === i; }), fam = d && d.fam; if (id && up) n = X.godPrice(G, p, i);
        h += '<button class="gp' + (can ? ' can' : '') + (!id ? ' free' : up ? '' : ' down') + (put && !id ? ' put' : '') + (hint && hint.t === 'god' && hint.g === i && U.hintShow ? ' hint' : '') + '" data-gp="' + i + '" aria-label="' + (!id ? 'Empty god place' : up ? esc(d.nm) : 'Face-down ' + TT.FAM[fam].nm + ' god') + ', costs ' + n + '">' +
          (id ? up ? slot(d.stem) + '<span class="gn">' + esc(d.nm.replace(/^The /, '')) + '</span>' : slot((exp('back-' + fam) ? 'back-' : 'mark-') + fam) : '') + '<span class="gc">' + coin(n) + '</span></button>';
      });
      if (h) h = '<p class="gpnote">Price to call a god</p>' + h;
    }
    if (el.ttHtml === h) return; el.ttHtml = h; el.innerHTML = h; UI.fillArt(el);
  }
  function godWindow(i) {
    var G = U.G, id = G.gods.place[i], p = seat(), o = 1 - p;
    if (!id) { UI.peek('<h3>Empty god place</h3><p>A god here costs you ' + TT.PLACES[i][p] + ' coins and the rival ' + TT.PLACES[i][o] + '.</p>'); return; }
    if (!G.gods.up) { UI.peek('<h3>A ' + TT.FAM[BY[id].fam].nm.toLowerCase() + ' god</h3><p>Face down until Age II.</p><p class="zc">From then on: ' + X.godPrice(G, p, i) + ' coins for you, ' + X.godPrice(G, o, i) + ' for the rival.</p>'); return; }
    var d = BY[id], n = X.godPrice(G, p, i), M = mayCall() ? E.validMoves(G).filter(function (m) { return m.t === 'god' && m.g === i; }) : [], arch = d.arch && G.gods.arch.length ? '<div class="two">' + G.gods.arch.map(function (t) { return '<div class="bl">' + slot(BY[t].stem) + '<p><b>' + esc(BY[t].nm) + '.</b> ' + esc(BY[t].text) + '</p></div>'; }).join('') + '</div>' : '';
    UI.peek('<div class="pkh">' + slot(d.stem, 'pka g') + '<div><h3>' + esc(d.nm) + '</h3><span class="zt">' + (d.door ? 'Every family' : TT.FAM[d.fam].nm + ' god') + '</span></div></div><p>' + esc(d.text) + '.</p>' + arch + '<p class="zc">' + n + ' coins for you, ' + X.godPrice(G, o, i) + ' for the rival. It takes your whole turn, and no card.</p>' +
      M.map(function (m) { var s = (m.use || []).reduce(function (a, b) { return a + b; }, 0), c = Math.max(0, n - s); return '<button class="btn" data-callgod="' + i + '" data-use="' + (m.use || []).join() + '">Call: pay ' + UI.plural(c, 'coin') + (s ? ' and ' + (m.use.length > 1 ? 'gifts' : 'gift') + ' ' + m.use.join(' + ') : '') + '</button>'; }).join('') +
      (!M.length && mayCall() ? '<p class="zc">You have ' + E.purse(G, p) + '. That is not enough.</p>' : ''));
  }
  // ---- the leader's place: who he is, and the decision card he played last
  function sign(k) { return k ? '<svg class="lsg" viewBox="0 0 24 24" role="img" aria-label="' + (k === 'ring' ? 'Circle' : 'Triangle') + '"><path d="' + (k === 'ring' ? 'M12 3a9 9 0 1 0 .01 0z' : 'M12 3l10 18H2z') + '" fill="#f2c230" stroke="#2b1d0e" stroke-width="2.500" stroke-linejoin="round"/></svg>' : ''; }
  function swatch(c) { return '<i class="ecol" style="--cc:var(--c-' + (c === 'own' ? BY[U.G.lead.id].col : c) + ')"></i>'; }
  function decision(i) { var d = TT.DECISIONS[i]; return '<span class="dcs"><b class="arr">' + (d.from === 'right' ? '\u2190' : '\u2192') + '</b>' + d.cols.map(swatch).join('') + sign(d.sign) + '</span>'; }
  function leadRow() {
    var G = U.G, el = $('lead'); if (!el) return; el.hidden = !G.lead; if (el.hidden) return; var l = BY[G.lead.id], h = '<button class="ldr" data-lead="1">' + slot(l.stem) + '<span><b>' + esc(l.nm) + '</b><span class="he">' + swatch('own') + l.signs.map(sign).join('') + '</span></span></button><button class="ldc" data-lead="1" aria-label="The last decision card">' + (G.lead.last == null ? '<span class="dcs">Decision cards: 12</span>' : decision(G.lead.last)) + '</button>';
    if (el.ttHtml === h) return; el.ttHtml = h; el.innerHTML = h; UI.fillArt(el);
  }
  function leadWindow() {
    var G = U.G, l = BY[G.lead.id], d = TT.DECISIONS[G.lead.last], cn = function (c) { c = c === 'own' ? l.col : c; return { purple: 'guild' }[c] || c; };
    UI.peek('<div class="pkh">' + slot(l.stem, 'pka g') + '<div><h3>' + esc(l.nm) + '</h3></div></div><p>Pays nothing and builds one card a turn, as the decision card says. Favourite colour: ' + cn('own') + '.' + (l.late ? ' Scores 5 points more if Age III is played to its end.' : '') + '</p>' + (l.signs.length ? '<p class="he">' + l.signs.map(sign).join('') + '</p><p>This sign on a decision card gives another turn.</p>' : '<p>Never gets another turn.</p>') +
      (d ? '<h3>The last card</h3><p>' + decision(G.lead.last) + '</p><p class="zc">Looks from your ' + d.from + ' for ' + d.cols.map(cn).join(', then ') + '. None free: the first free card on that side.</p>' : ''));
  }
  // both boxes on a phone: one row at a time, so the pyramid stays readable. A question brings its own row
  function tab() {
    var G = U.G, b = $('xbd'), q = G.pend[0]; if (!b || !(G.x.x3 && G.x.x6)) return; var k = G.pend.length + ':' + (q && q.k);
    if (q && q.type === 'ask' && UI.canAct() && U.tabQ !== k) { if (q.k === 'place') U.tab = 'gods'; else if (/^(speak|hall|edict)/.test(q.k)) U.tab = 'halls'; } U.tabQ = k;
    b.dataset.tab = U.tab = U.tab || 'gods'; var t = $('xtab'); if (!t) { t = document.createElement('button'); t.id = 'xtab'; t.dataset.xtab = 1; b.appendChild(t); }
    var other = U.tab === 'gods' ? 'halls' : 'gods'; t.setAttribute('aria-label', 'Show the ' + other); if (t.dataset.k !== other) { t.dataset.k = other; t.innerHTML = slot(other === 'halls' ? 'c-left' : 'd-door') + '<b>' + (other === 'halls' ? 'Halls' : 'Gods') + '</b>'; UI.fillArt(t); }
  }
  // ---- the six halls: pieces of both cities, the edict, the points. Tap one to read it
  var NUM = ['1', '2', '3', '4', '5', '6'];
  function icon(e) { return e.ic.map(function (k) { return k.slice(0, 4) === 'col-' ? '<i class="ecol" style="--cc:var(--c-' + k.slice(4) + ')"></i>' : k === 'cut' ? '<b class="ecut">-1</b>' : k === 'more' ? '<b class="ecut">+2</b>' : k === 'again' ? '<b class="ecut">&#8635;</b>' : k === 'link' ? '<svg class="elk" viewBox="0 0 40 20" aria-hidden="true"><g fill="none" stroke="#2b1d0e" stroke-width="4"><rect x="3" y="4" width="20" height="12" rx="6"/><rect x="17" y="4" width="20" height="12" rx="6"/></g></svg>' : UI.tkn(k); }).join(''); }
  function halls() {
    var G = U.G, el = $('halls'); if (!el) return; el.hidden = !G.halls; if (el.hidden) return; backdrop(el, 'board-assembly'); var q = G.pend[0], me = seat(), V = q && q.type === 'ask' && UI.canAct() ? E.validMoves(G).map(function (m) { return m.v; }) : [], h = '';
    G.halls.forEach(function (H, i) {
      var c = X.ctl(G, i), t = V.indexOf('put:' + i) >= 0 ? 'put:' + i : V.indexOf('out:' + i) >= 0 ? 'out:' + i : V.indexOf('to:' + i) >= 0 ? 'to:' + i : '';
      h += '<button class="hl' + (c === me ? ' mine' : c >= 0 ? ' his' : '') + (t ? ' put' : '') + '" data-hall="' + i + '"' + (t ? ' data-go="' + t + '"' : '') + ' aria-label="Hall ' + NUM[i] + ', ' + UI.plural(TT.HALLVP[i], 'point') + '. You ' + H.n[me] + ', rival ' + H.n[1 - me] + '. ' + H.ed.map(function (e) { return e.up ? BY[e.id].text : 'Hidden edict'; }).join('. ') + '">' +
        '<span class="he">' + (H.ed.length ? H.ed.map(function (e) { return e.up ? icon(BY[e.id]) : '<b class="hq">?</b>'; }).join('') : '') + '</span><span class="hn"><b class="m">' + H.n[me] + '</b>' + UI.tkn('icon-vp', TT.HALLVP[i]) + '<b class="r">' + H.n[1 - me] + '</b></span></button>';
    });
    if (el.ttHtml === h) return; el.ttHtml = h; el.innerHTML = h; UI.fillArt(el);
  }
  function hallWindow(i) {
    var G = U.G, H = G.halls[i], me = seat(), c = X.ctl(G, i);
    UI.peek('<h3>Hall ' + NUM[i] + ': ' + UI.plural(TT.HALLVP[i], 'point') + '</h3><p>' + (c < 0 ? 'Nobody holds it.' : c === me ? 'You hold it.' : 'The rival holds it.') + ' You have ' + H.n[me] + ' here, the rival ' + H.n[1 - me] + '.</p>' +
      (H.ed.length ? H.ed.map(function (e) { return '<div class="bl"><span class="he big">' + (e.up ? icon(BY[e.id]) : '<b class="hq">?</b>') + '</span><p>' + (e.up ? esc(BY[e.id].text) : 'A hidden edict. It turns up when a piece enters') + '.</p></div>'; }).join('') : '<p>No edict lies here any more.</p>') +
      '<p class="zc">The edict works for whoever has more pieces here. All six halls win the game. Pieces left: you ' + G.players[me].pieces + ', the rival ' + G.players[1 - me].pieces + '.</p>');
  }
  function plotWindow(id) {
    var G = U.G, d = BY[id], p = seat(), own = G.players[p].plots.filter(function (q) { return q.id === id; })[0], use = mayAct() && E.validMoves(G).some(function (m) { return m.t === 'plot' && m.id === id; });
    UI.peek('<div class="pkh">' + slot(d.stem, 'pka g') + '<div><h3>' + esc(d.nm) + '</h3><span class="zt">Plot</span></div></div><p>' + esc(d.text) + '.</p><p class="zc">' + (own && own.done || !own ? 'Used.' : own.card ? use ? 'Ready. Using it costs nothing, and you still take your turn.' : 'Ready. Use it at the start of a turn, one a turn.' : 'Not ready. Choose a card and tap Plot to lay it under this one.') + '</p>' + (use ? '<button class="btn" data-doplot="' + id + '">Use it now</button>' : ''));
  }
  // the fourth use of a card: under a plot
  function plotButton(i) {
    var G = U.G, L = G.halls ? E.validMoves(G).filter(function (m) { return m.t === 'prep' && m.i === i; }) : []; if (!L.length) return '';
    return '<button class="btn zb plo"' + (L.length > 1 ? ' data-ppick="1"' : ' data-prep="' + L[0].id + '"') + '>Plot<small>' + (L.length > 1 ? 'choose 1 of ' + L.length : 'lay it under') + '</small></button>';
  }
  function plotPick(i) { return '<div class="zhd"><b>Under which plot?</b></div><div class="zw">' + E.validMoves(U.G).filter(function (m) { return m.t === 'prep' && m.i === i; }).map(function (m) { return '<button class="zwb" data-prep="' + m.id + '">' + slot(BY[m.id].stem) + '<b>' + esc(BY[m.id].nm) + '</b></button>'; }).join('') + '</div>'; }
  function mayAct() { var G = U.G; return UI.canAct() && G.phase === 'play' && !G.pend.length; }
  // the first pyramid while the wonders are chosen
  function seeAge() {
    var G = U.G, xm = 0, n = 0; G.pyr.forEach(function (c) { xm = Math.max(xm, Math.abs(c.x)); n = Math.max(n, c.r); }); var W = Math.min(innerWidth - 72, 700), u = W / (2 * xm + 2), w = u * 1.9, h = Math.max(74, w * 1.15);
    UI.peek('<h3>Age I</h3><p>' + (G.gods ? 'Free a marked card and you choose a god of that family.' : 'These cards wait after the wonders are chosen.') + '</p><div id="seep" style="position:relative;width:' + W + 'px;height:' + h * (n * .72 + 1) + 'px"></div>');
    document.querySelector('#peek .pk').style.maxWidth = (W + 36) + 'px';
    G.pyr.forEach(function (c) { var e; if (c.up) e = UI.cardEl(BY[c.id], w); else { e = document.createElement('div'); e.className = 'card v4 down a1'; var bo = UI.backOf(BY[c.id]); if (bo) e.classList.add('own', 'b-' + bo.k); e.innerHTML = slot('back-age1') + (bo ? '<div class="bk">' + bo.svg + '</div>' : '') + badge(c); UI.fillArt(e); } e.style.cssText += ';position:absolute;width:' + w + 'px;height:' + h + 'px;left:' + (W / 2 + c.x * u - w / 2) + 'px;top:' + c.r * h * .72 + 'px;z-index:' + c.r; $('seep').appendChild(e); });
    UI.fitNames($('seep'));
    if (G.halls) $('seep').insertAdjacentHTML('afterend', '<h3>The halls</h3>' + G.halls.map(function (H, i) { var e = H.ed[0]; return '<div class="bl"><span class="he big">' + (e.up ? icon(BY[e.id]) : '<b class="hq">?</b>') + '</span><p><b>Hall ' + NUM[i] + ', ' + UI.plural(TT.HALLVP[i], 'point') + '.</b> ' + (e.up ? esc(BY[e.id].text) : 'Hidden edict') + '.</p></div>'; }).join('')); UI.fillArt($('peek'));
  }
  function badge(c) { return c.tk == null ? '' : '<span class="ptk">' + (typeof c.tk === 'number' ? slot('gift-' + c.tk) + '<b>-' + c.tk + '</b>' : slot('mark-' + c.tk)) + '</span>'; }

  // ---- what a city holds from the boxes
  function city(p) {
    var G = U.G, P = G.players[p], h = '', it = function (id, inner) { return '<button class="xi" data-xi="' + id + '" aria-label="' + esc((BY[id] || {}).nm || id) + '">' + inner + '</button>'; };
    if (G.x.x3) {
      P.gods.forEach(function (id) { h += it(id, slot(BY[id].stem) + (id === 'd-hoard' ? '<b>' + P.hoard + '</b>' : '')); });
      P.marks.forEach(function (f) { h += it('mark-' + f, slot('mark-' + f)); }); P.gifts.forEach(function (n) { h += it('gift-' + n, slot('gift-' + n) + '<b>-' + n + '</b>'); });
    }
    if (G.halls) P.plots.forEach(function (q) {
      var open = q.done || (U.mode === 'two' ? E.sideToAct(G) === p : U.mode === 'cpu' && p === 0); h += open ? '<button class="xi pl' + (q.done ? ' used' : q.card ? ' ready' : '') + '" data-plot="' + q.id + '" aria-label="Plot: ' + esc(BY[q.id].nm) + (q.done ? ', used' : q.card ? ', ready' : '') + '">' + slot(BY[q.id].stem) + '</button>' : '<button class="xi pl' + (q.card ? ' ready' : '') + '" data-xi="plotback" aria-label="Secret plot' + (q.card ? ', ready' : '') + '">' + slot('plotback') + '</button>';
    });
    return h ? '<span class="xcol" style="--n:' + (h.match(/<button/g).length - (h.match(/ used"/g) || []).length) + '">' + h + '</span>' : '';
  }
  // the same in the city window, with words
  function cityList(p) {
    var G = U.G, P = G.players[p], it = function (stem, nm, t) { return '<div class="rc tkr">' + slot(stem) + '<b>' + esc(nm) + '</b><small>' + esc(t) + '</small></div>'; }, mine = U.mode === 'two' ? E.sideToAct(G) === p : U.mode === 'cpu' && p === 0;
    return (P.gods || []).map(function (id) { return it(BY[id].stem, BY[id].nm, BY[id].text); }).join('') + (P.marks || []).map(function (f) { return it('mark-' + f, TT.FAM[f].nm + ' mark', 'Builds its great shrine free'); }).join('') + (P.gifts || []).map(function (n) { return it('gift-' + n, 'Gift', n + ' coins off a god'); }).join('') +
      (P.plots || []).map(function (q) { return q.done || mine ? it(BY[q.id].stem, BY[q.id].nm, (q.done ? 'Used. ' : q.card ? 'Ready. ' : '') + BY[q.id].text) : it('plotback', 'Secret plot', q.card ? 'Ready' : 'Not ready'); }).join('');
  }
  function thing(id) {
    var k = id.split('-'), d = BY[id];
    if (id === 'plotback') { UI.peek('<h3>A secret plot</h3><p>With a card under it, it is ready to be used at the start of a turn.</p>'); return; }
    if (k[0] === 'mark') { UI.peek('<h3>' + TT.FAM[k[1]].nm + ' mark</h3><p>Builds the great shrine of this family free in Age III. You keep the mark.</p>'); return; }
    if (k[0] === 'gift') { UI.peek('<h3>Gift</h3><p>Once: ' + k[1] + ' coins off the price of a god.</p>'); return; }
    UI.peek('<div class="pkh">' + slot(d.stem, 'pka g') + '<div><h3>' + esc(d.nm) + '</h3></div></div><p>' + esc(d.text) + '.</p>');
  }

  // ---- the questions. t: the title, s: the line under it, y(v): [picture, name, words] of an answer. board: the answers are tapped on the table
  var steps = function (v) { return v === 0 ? 'Middle' : Math.abs(v) + (v > 0 ? ' toward ' : ' from ') + (v > 0 ? 'rival' : 'you'); };
  var card = function (v) { var c = BY[v]; return [c.stem, c.nm, UI.cap(UI.describe(c))]; }, wonder = function (v) { return [BY[v].stem, BY[v].nm, UI.cap(UI.wtx(BY[v].text))]; }, god = function (v) { return [BY[v].stem, BY[v].nm, BY[v].text]; };
  var marker = function (v) { return ['coin', (v.slice(-1) === '1' ? '5' : '2') + ' coins', 'Marker on ' + (v[0] === '0' ? 'the rival\'s' : 'your') + ' side']; };
  var bonus = function (v) { return [BY[v].stem, BY[v].nm, BY[v].text]; }, plotA = function (v) { return v === 'stop' ? [null, 'No, not now', ''] : [BY[v].stem, BY[v].nm, BY[v].text]; };
  var about = function (i) { var G = U.G, H = G.halls[i], me = seat(), c = X.ctl(G, i), e = H.ed[0]; return UI.plural(TT.HALLVP[i], 'point') + '. ' + (c < 0 ? 'Nobody holds it' : c === me ? 'You hold it' : 'Rival holds it') + ', ' + H.n[me] + ' to ' + H.n[1 - me] + '.' + (e ? ' ' + (e.up ? BY[e.id].text : 'Hidden edict') + '.' : ''); };
  var hall = function (v) { var k = v.split(':'), t = k[1] && k[1].split('>'); return [null, v === 'stop' ? 'Done' : k[0] === 'mv' ? 'Move ' + NUM[+t[0]] + ' \u2192 ' + NUM[+t[1]] : (k[0] === 'put' ? 'Place in ' : k[0] === 'out' ? 'Remove from ' : 'To hall ') + NUM[+k[1]], v === 'stop' ? '' : about(+(k[0] === 'mv' ? t[1] : k[1]))]; };
  var ASK = {
    speak: { t: 'Your speaker acts', s: function (q) { return UI.plural(q.n, 'action') + ' left. Place a piece.'; }, y: hall, grid: 1, quick: 1 },
    hallput: { t: 'Place a piece', s: 'Pick a hall number for your piece.', y: hall, grid: 1, quick: 1 }, hallout: { t: 'Remove a rival piece', s: 'Pick a hall: remove one rival piece.', y: hall, grid: 1, quick: 1 }, hallmove: { t: 'Move a piece', s: 'Move a piece one hall, or stop.', y: hall, grid: 1, quick: 1 },
    plotter: { t: 'Your plotter acts', s: 'Place a piece, or draw two plots.', y: function (v) { return v === 'hall' ? ['icon-vp', 'Place a piece', 'In any hall'] : ['plotback', 'Draw plots', 'See two, keep one']; }, quick: 1 },
    plotkeep: { t: 'Keep one plot', s: 'Keep one plot. The other goes back.', y: bonus },
    plotnow: { t: 'Use a plot now?', s: 'Use a plot now, or keep it.', y: plotA },
    burnblue: { t: 'Throw away a blue card', s: 'Pick a rival blue card to throw away.', y: card }, burnyellow: { t: 'Throw away a yellow card', s: 'Pick a rival yellow card to throw away.', y: card },
    lock: { t: 'Lock away a bonus', s: 'Pick a bonus to lock away.', y: bonus },
    back: { t: 'Build from the far row', s: 'Pick a card to build free.', y: function (v, q, G) { return card(G.pyr[v].id); } }, raid: { t: 'Build from the box', s: 'Pick a left out card. Build it free.', y: card },
    lots: { t: 'Three cards were left out', s: 'Build one free.', y: card }, lotsout: { t: 'Throw one away', s: 'Throw one away. The rival builds the other.', y: card }, echo: { t: 'Which plot again?', s: 'Pick a used plot to use again.', y: plotA },
    uproar: { t: 'Throw away a free card', s: 'Tap a card that nothing covers.', board: 1 }, uproar2: { t: 'Throw away one more?', s: 'Pick one more card, or stop here.', y: function (v, q, G) { return v === 'stop' ? [null, 'Stop here', ''] : card(G.pyr[v].id); } },
    swap: { t: 'Take a card', s: 'Take a card. Then give the same colour.', y: card }, swapgive: { t: 'Give a card', s: 'Give the rival one of these cards.', y: card },
    edict: { t: 'Move an edict', s: 'Pick an edict to move.', y: function (v, q, G) { var h = 0, up = 1; G.halls.forEach(function (H, i) { H.ed.forEach(function (e) { if (e.id === v) { h = i; up = e.up; } }); }); return [null, 'Hall ' + NUM[h], up ? BY[v].text : 'Hidden edict']; } }, edictto: { t: 'To which hall?', s: 'Pick a hall for the edict.', y: hall, grid: 1, quick: 1 },
    wreck: { t: 'Wreck a wonder', s: 'Pick a rival wonder to wreck.', y: wonder },
    place: { t: 'Choose a god', s: 'Pick a god, then a place for it.' },
    copy: { t: 'Copy a symbol', s: 'Pick a rival symbol to copy.', y: card },
    take: { t: 'Take a card', s: 'Take a card into your city.', y: card },
    sweep: { t: 'Throw away any card', s: 'Tap any card of the pyramid.', board: 1 },
    unmake: { t: 'Undo a wonder', s: 'Pick a wonder to undo.', y: wonder },
    mend: { t: 'Raise a wonder free', s: 'Pick a wonder to raise free.', y: wonder }, mendcard: { t: 'Under which card?', s: 'Pick a card to put under it.', y: card },
    claim: { t: 'Take a rival wonder', s: 'Take a wonder. You can raise it later.', y: wonder },
    guard: { t: 'Place the barrier', s: 'Place the barrier. It stops the pawn once.', y: function (v) { return [null, steps(v), '']; }, grid: 1 },
    lootout: { t: 'Remove a war marker', s: 'Remove a war marker from the game.', y: marker }, lootuse: { t: 'Use a war marker', s: 'Pick a marker to use now.', y: marker },
    door: { t: 'Call one of these free', s: 'Call one god free. The others go back.', y: god }, house: { t: 'Call one of these free', s: 'Call one god free. The others go back.', y: god },
    family: { t: 'Look at one family', s: 'Pick a family. Then call one god free.', y: function (v) { return ['mark-' + v, TT.FAM[v].nm, '']; } },
    order: { t: 'Which god goes on top?', s: 'Put one god on top.', y: god }
  };
  function board(G) { var q = G && G.pend[0]; return !!(q && q.type === 'ask' && ASK[q.k].board); }
  // on the table: may this card be the answer
  function mayTap(i) { return E.validMoves(U.G).some(function (m) { return m.v === i; }); }
  function ask(p, q) {
    var G = U.G, a = ASK[q.k], V = E.validMoves(G).map(function (m) { return m.v; }), acts = $('acts'), hp = U.hintShow && UI.hint(), hv = hp && hp.t === 'ans' ? hp.v : null, h = ''; $('msg').textContent = a.t; UI.instr(p, typeof a.s === 'function' ? a.s(q) : a.s);
    if (a.board) { acts.innerHTML = ''; return; }
    if (q.k === 'place') {
      var gods = V.map(function (v) { return v.split('@')[0]; }).filter(function (x, i, L) { return L.indexOf(x) === i; }), at = V.filter(function (v) { return v.split('@')[0] === gods[0]; }).map(function (v) { return +v.split('@')[1]; }); if (gods.indexOf(U.askPick) < 0) U.askPick = hv ? hv.split('@')[0] : gods[0];
      h = '<div class="picker">' + gods.map(function (id) { var y = god(id); return '<button class="tk' + (U.askPick === id ? ' arm' : '') + '" data-askpick="' + id + '">' + slot(y[0]) + '<b>' + esc(y[1]) + '</b><small class="ds">' + esc(y[2]) + '</small></button>'; }).join('') + '</div><p class="askp">Your price in Age II:</p><div class="ats">' + at.map(function (i) { return '<button class="btn' + (hv === U.askPick + '@' + i ? ' hint' : ' alt') + '" data-ans="' + i + '" data-at="1" aria-label="Place at price ' + TT.PLACES[i][p] + '">' + coin(TT.PLACES[i][p]) + '<small>rival ' + TT.PLACES[i][1 - p] + '</small></button>'; }).join('') + '</div>';
    } else if (q.k === 'plotkeep') {
      if (q.two.indexOf(U.askPick) < 0) U.askPick = hv ? hv.split('@')[0] : q.two[0];
      h = '<div class="picker">' + q.two.map(function (id) { var y = bonus(id); return '<button class="tk' + (U.askPick === id ? ' arm' : '') + '" data-askpick="' + id + '">' + slot(y[0]) + '<b>' + esc(y[1]) + '</b><small class="ds">' + esc(y[2]) + '</small></button>'; }).join('') + '</div><p class="askp">Keep it. The other goes:</p><div class="ats">' + [['top', 'On top'], ['bottom', 'To the bottom']].map(function (w) { return '<button class="btn' + (hv === U.askPick + '@' + w[0] ? ' hint' : ' alt') + '" data-ans="' + w[0] + '" data-at="1">' + w[1] + '</button>'; }).join('') + '</div>';
    } else h = '<div class="' + (a.grid ? 'askg' : 'picker') + '">' + V.map(function (v, i) { var y = a.y(v, q, G), on = U.askArm === i; return '<button class="' + (a.grid ? 'btn alt' : 'tk') + (on ? ' arm' : '') + (hv === v ? ' hint' : '') + '" data-ans="' + i + '">' + (y[0] ? slot(y[0]) : '') + '<b>' + esc(y[1]) + '</b>' + (y[2] ? '<small class="ds">' + esc(y[2]) + '</small>' : '') + (on ? '<small class="go">Tap again to choose it</small>' : '') + '</button>'; }).join('') + '</div>';
    acts.innerHTML = h; UI.fillArt(acts); row();
  }
  function answer(i, at) {
    var G = U.G, V = E.validMoves(G), v; if (at) { v = U.askPick + '@' + i; U.askPick = null; UI.step({ t: 'ans', v: v }); return; }
    if (U.askArm !== i && !(G.pend[0] && ASK[G.pend[0].k].quick)) { U.askArm = i; UI.snd('tick'); UI.dock(); return; } U.askArm = null; UI.step(V[i]);
  }
  // a tap on the table; true = it was ours
  function click(q, t) {
    var b;
    if (q('[data-boxes]')) { panel(); return true; }
    if (!U.G && (q('[data-peekx]') || t.id === 'peek')) { $('peek').hidden = true; return true; }   // on the title there is no game yet
    if (q('[data-solo]')) { soloPanel(); return true; }
    if ((b = q('[data-boxall]'))) all(b.dataset.boxall === '1'); else if ((b = q('[data-box]'))) flip(b.dataset.box);
    if (b) { panel(); [].forEach.call(document.querySelectorAll('.boxl'), function (l) { l.textContent = label(); }); return true; }
    if ((b = q('[data-leader]'))) { try { localStorage.setItem('tt_leader', b.dataset.leader); } catch (e) { } soloPanel(); return true; }
    if (!U.G || !U.G.x) return false; var G = U.G;
    if (q('#instr') && !q('button') && !U.narr && tipPage()) { GXR.open(tipPage()); return true; }
    if ((b = q('[data-callgod]'))) { $('peek').hidden = true; if (mayCall()) { var use = b.dataset.use ? b.dataset.use.split(',').map(Number) : null; UI.step(use ? { t: 'god', g: +b.dataset.callgod, use: use } : { t: 'god', g: +b.dataset.callgod }); } return true; }
    if ((b = q('[data-askpick]'))) { U.askPick = b.dataset.askpick; UI.snd('tick'); UI.dock(); return true; }
    if ((b = q('[data-ans]'))) { if (UI.canAct()) answer(b.dataset.at ? b.dataset.ans : +b.dataset.ans, b.dataset.at); return true; }
    if ((b = q('[data-hall]'))) { if (b.dataset.go && UI.canAct()) { U.askArm = null; UI.step({ t: 'ans', v: b.dataset.go }); } else hallWindow(+b.dataset.hall); return true; }
    if ((b = q('[data-doplot]'))) { $('peek').hidden = true; if (mayAct()) UI.step({ t: 'plot', id: b.dataset.doplot }); return true; }
    if ((b = q('[data-plot]'))) { plotWindow(b.dataset.plot); return true; }
    if ((b = q('[data-prep]'))) { if (mayAct() && U.sel != null) { U.ppick = false; UI.step({ t: 'prep', i: U.sel, id: b.dataset.prep }); } return true; }
    if (q('[data-ppick]')) { U.ppick = true; UI.zoom(); return true; }
    if (q('[data-lead]')) { leadWindow(); return true; }
    if (q('[data-xtab]')) { U.tab = U.tab === 'gods' ? 'halls' : 'gods'; row(); return true; }
    if (q('[data-see]')) { seeAge(); return true; }
    if ((b = q('[data-gp]'))) { var i = +b.dataset.gp, k = G.pend[0]; if (k && k.k === 'place' && UI.canAct() && !G.gods.place[i]) answer(i, 1); else godWindow(i); return true; }
    if ((b = q('[data-xi]'))) { thing(b.dataset.xi); return true; }
    if (board(G) && UI.canAct() && (b = q('#pyr .card.wipe'))) { var c = +b.id.slice(1); if (U.askArm !== c) { U.askArm = c; UI.snd('tick'); UI.renderPyr(); UI.instr(E.sideToAct(G), 'Tap it again to throw it away.'); return true; } U.askArm = null; UI.step({ t: 'ans', v: c }); return true; }
    return false;
  }

  // ---- telling a move
  function say(e, who, verb) {
    var c = e.id && BY[e.id], w = e.w && BY[e.w], me = who(e.p), v = function (a, b) { return ' ' + verb(e.p, a, b) + ' '; };
    switch (e.k) {
      case 'mark': return me + v('take', 'takes') + 'a ' + TT.FAM[e.fam].nm.toLowerCase() + ' mark.';
      case 'gift': return me + v('take', 'takes') + 'a gift: ' + e.n + ' coins off a god.';
      case 'placed': return me + v('place', 'places') + 'a ' + TT.FAM[e.fam].nm.toLowerCase() + ' god, face down.';
      case 'god': return me + v('call', 'calls') + c.nm + (e.free ? ', free.' : '.');
      case 'copy': return me + v('copy', 'copies') + 'the symbol of ' + c.nm + '.';
      case 'take': return me + v('take', 'takes') + c.nm + ' from ' + verb(e.p, 'the rival\'s city', U.mode === 'two' ? 'the other city' : 'your city') + '.';
      case 'sweep': return c ? c.nm + ' is thrown away.' : 'A face-down card is thrown away.';
      case 'unmake': return w.nm + ' is undone.';
      case 'claim': return me + v('take', 'takes') + 'the wonder ' + w.nm + '.';
      case 'guard': return 'A barrier stands on the war track.';
      case 'held': return 'The barrier stops the war pawn and is gone.';
      case 'lootout': return 'A war marker leaves the game.';
      case 'marker': return e.i ? 'War marker: remove a piece, then move one.' : 'War marker: place a piece.';
      case 'put': return me + v('place', 'places') + 'a piece in hall ' + NUM[e.h] + '.';
      case 'out': return me + v('remove', 'removes') + 'a piece from hall ' + NUM[e.h] + '.';
      case 'move': return me + v('move', 'moves') + 'a piece to hall ' + NUM[e.h] + '.';
      case 'control': return me + v('hold', 'holds') + 'hall ' + NUM[e.h] + ' now.';
      case 'edictup': return 'The edict of hall ' + NUM[e.h] + ' turns up.';
      case 'echo': return me + v('repeat', 'repeats') + BY[e.id].nm + '.';
      case 'edictpay': return me + v('gain', 'gains') + UI.plural(e.n, 'coin') + ' by edict.';
      case 'edictmove': return 'An edict moves to hall ' + NUM[e.h] + '.';
      case 'plots': return me + v('draw', 'draws') + (e.n > 1 ? 'two secret plots.' : 'a secret plot.');
      case 'prep': return me + v('lay', 'lays') + 'a card under a plot.';
      case 'plot': return me + v('use', 'uses') + BY[e.id].nm + ', a plot.';
      case 'squeeze': return me + v('take', 'takes') + UI.plural(e.n, 'coin') + ' from ' + (verb(1 - e.p, 'you', 'the rival')) + '.';
      case 'skim': return me + v('gain', 'gains') + UI.plural(e.n, 'coin') + '. The other city loses ' + e.m + '.';
      case 'lock': return c ? c.nm + ' is locked away.' : 'A boxed bonus is locked away.';
      case 'free': return me + v('build', 'builds') + c.nm + ', free.';
      case 'swap': return c.nm + ' and ' + BY[e.give].nm + ' change cities.';
      case 'wreck': return w.nm + ' leaves the game.';
      case 'leadagain': return 'The sign matches: ' + me + ' ' + verb(e.p, 'take', 'takes') + ' another turn.';
      case 'siege': return 'The push costs ' + (verb(1 - e.p, 'you', 'the rival')) + ' ' + UI.plural(e.n, 'coin') + '.';
    }
    return '';
  }
  // where the eye should go
  function spot(e) { return e.h != null ? document.querySelector('[data-hall="' + e.h + '"]') : e.k === 'god' && e.g != null || e.k === 'placed' ? document.querySelector('[data-gp="' + e.g + '"]') : e.k === 'guard' || e.k === 'held' || e.k === 'lootout' ? $('mil') : $('s' + e.p); }
  function intent(G, p, m, nm) {
    if (m.t === 'god') return nm + ' calls on ' + BY[G.gods.place[m.g]].nm + '.';
    if (m.t === 'lead') { var d = TT.DECISIONS[m.d], own = BY[G.lead.id].col, c = BY[G.pyr[m.i].id], hit = d.cols.some(function (k) { return (k === 'own' ? own : k) === c.col; }), el = document.querySelector('#lead .ldc'); if (el) el.innerHTML = decision(m.d); return nm + (hit ? ': ' + (c.col === 'purple' ? 'guild' : c.col) + ' from the ' + d.from + '.' : ': first card from the ' + d.from + '.'); }
    if (m.t === 'plot') return nm + ' uses a secret plot.'; if (m.t === 'prep') return nm + ' lays a card under a plot.';
    return nm + ' thinks about it.';
  }
  function track() { var G = U.G, m = $('mil'), b = $('guard'); if (!m) return; if (G.guard == null) { if (b) b.remove(); return; } if (!b) { b = document.createElement('i'); b.id = 'guard'; b.setAttribute('aria-label', 'Barrier'); m.appendChild(b); } var bu = exp('barrier'); if (bu) { b.style.background = 'url(' + bu + ') center/contain no-repeat'; b.style.border = '0'; b.style.width = '26px'; b.style.marginLeft = '-13px'; } b.style.left = 100 * (G.guard + 9.5) / 19 + '%'; }

  // ---- a new thing is explained once on this device: at most 12 words on the line, for the turn in which it first matters. A tap on the line opens its page
  var TIPS = [
    ['x5', 'x5turn', function (G) { return G.lead; }, 'The leader builds free, by his cards. Take a card.'],
    ['marks', 'x3', function (G) { return G.x.x3 && G.age === 1 && G.pyr.some(function (c) { return c.tk; }); }, 'Take a glowing card. Marks bring you gods.'],
    ['ready', 'x6plots', function (G, P) { return P.plots && P.plots.some(function (q) { return q.card && !q.done; }); }, 'Your plot is ready: tap it in your city to use it.'],
    ['plot', 'x6plots', function (G, P) { return P.plots && P.plots.some(function (q) { return !q.card && !q.done; }); }, 'You have a secret plot. Lay any free card under it.'],
    ['halls', 'x6cards', function (G) { return G.halls && E.validMoves(G).some(function (m) { return m.i != null && BY[G.pyr[m.i].id].col === 'senate'; }); }, 'Take a card. Speakers put pieces in halls.'],
    ['call', 'x3call', function (G) { return G.x.x3 && G.gods.up && E.validMoves(G).some(function (m) { return m.t === 'god'; }); }, 'Take a card, or call a god: tap one for its price.'],
    ['shrine', 'x3shrine', function (G) { return G.x.x3 && G.age === 3; }, 'Take a card. One shrine gives 5, three 21.']
  ], shown = { G: null, n: -1, tip: null };
  function moment(G) { return G.age * 100 + G.pyr.filter(function (c) { return c.taken; }).length; }
  function tip(p) {
    var G = U.G; if (!G.x || G.phase !== 'play' || G.pend.length || U.tut || U.first || U.camp) { shown.tip = null; return ''; }
    if (shown.G === G && shown.n === moment(G)) return shown.tip ? shown.tip[3] : '';
    shown = { G: G, n: moment(G), tip: null };
    for (var i = 0; i < TIPS.length; i++) { var t = TIPS[i], k = 'tt_new_' + t[0], seen; try { seen = localStorage.getItem(k); } catch (e) { seen = 1; } if (seen || !t[2](G, G.players[p])) continue; shown.tip = t; return t[3]; }
    return '';
  }
  var tipT = 0, tipOn = '';
  function told() {   // called each time the line is written
    var t = shown.tip, el = $('instr'); if (!t || !el || el.textContent.indexOf(t[3]) < 0) { clearTimeout(tipT); tipOn = ''; return; }
    if (tipOn === t[0]) return; tipOn = t[0]; clearTimeout(tipT);
    tipT = setTimeout(function () { tipOn = ''; if (el.textContent.indexOf(t[3]) >= 0) try { localStorage.setItem('tt_new_' + t[0], '1'); } catch (e) { } }, 2500);
  }
  function tipPage() { return shown.tip && shown.G === U.G && shown.n === moment(U.G) ? shown.tip[1] : ''; }

  // ---- the pages of the rules book (rules.js), 90 words at most; only those of the boxes in play
  function pages() {
    var pic = function (stem) { return function () { return TTA.url(stem); }; }, row = function (stem, b, t) { return ['row', pic(stem), b, t]; }, L = function (t) { return ['line', t]; };
    var gods2 = function (id, title, L, a, b) { return { id: id, title: title, blocks: L.slice(a, b).map(function (g) { return row(g.stem, g.nm, g.text + '.'); }) }; };
    var gods = function (id, title, a, b) { return { id: id, title: title, blocks: TT.GODS.slice(a, b).map(function (g) { return row(g.stem, g.nm, g.text + '.'); }) }; };
    var x = mix(); return [
      { id: 'x3', title: 'Box: The High Gods', blocks: [        row('mark-war', 'Family marks', 'Five of ten lie on hidden cards of Age I before the wonders are chosen.'),
        ['step', 'Free such a card and you take its mark first.'], ['step', 'Look at the top two gods of that family. Put one face down on an empty place.'], ['step', 'The other goes back on top. Then the card turns.'],
        row('d-door', 'Age II', 'The Open Door fills the last place and all gods are shown.')] },
      { id: 'x3call', title: 'Calling a god', blocks: [L('From Age II you may call a god <b>instead of taking a card</b>.'),
        ['table', [['Place', '1', '2', '3', '4', '5', '6'], ['You pay', '3', '4', '5', '6', '7', '8'], ['The rival', '8', '7', '6', '5', '4', '3']]],
        row('gift-3', 'Gifts', 'Three lie on hidden cards of Age II, worth 2, 3 and 4 coins off a god. Each works once and gives no change.'),
        L('The Open Door costs double. A god may be called even when it can do nothing.')] },
      { id: 'x3shrine', title: 'Great shrines', blocks: [row('s-civic', 'No guilds', 'Three of five great shrines are in Age III instead.'), ['table', [['Shrines you own', 'Points'], ['1', '5'], ['2', '12'], ['3', '21']]],
        row('mark-civic', 'Your mark', 'Builds the shrine of its family free, like a chain. You keep the mark.'),
        L('Two more wonders and three more tokens join the draw. Still only 7 wonders: the eighth leaves the game, even if one is undone later. One player may own more than four.')] },
      gods('x3learn', 'Gods of learning and trade', 0, 6), gods('x3civic', 'Gods of civic life and works', 6, 12), gods('x3war', 'Gods of war, and the Door', 12, 16),
      { id: 'x6', title: 'Box: The Assembly', blocks: [row('c-left', 'Six halls', 'Each has an edict and points: 1, 2, 3, 3, 2, 1. You have 12 pieces.'), L('More pieces than the rival: the hall is yours, its edict works for you and you score its points. A tie: nobody holds it.'), ['step', 'Halls 1, 3 and 5 show their edict. The others turn up when a piece enters.'], row('icon-vp', 'All six halls', 'Hold them all and win at once.')] },
      { id: 'x6cards', title: 'Speakers and plotters', blocks: [L('13 of these cards lie in larger pyramids. Each costs 1 coin for every one you already own.'), row('c-middle', 'Speaker', '1 action, 2 with two blue cards, 3 with four. An action places a piece in the two halls shown, or moves one a hall to the side.'), row('c-plot', 'Plotter', 'Place a piece in any hall, or see two plots and keep one. The other goes on top or to the bottom.'), L('You may sell them or put them under a wonder too. A thrown-away one may be rebuilt.')] },
      { id: 'x6plots', title: 'Plots', blocks: [row('plotback', 'Get ready', 'Lay any free card under a plot. That is your turn, and it costs nothing.'), row('p-rising', 'Use it', 'At the start of a later turn, one plot a turn. Then you take your turn as usual.'), row('p-raid', 'Left-out cards', 'Raid the Box shows 3 cards in Age I, 6 in Age II, 9 in Age III.'), row('p-back', 'Back Door', 'Never builds a speaker or plotter.')] },
      { id: 'x6war', title: 'War with the Assembly', blocks: [row('icon-shield', 'War markers', 'The rival loses no coins. At the first you place a piece. At the second you remove a rival piece, then may move one of yours.'), row('icon-shield', 'The war edict', 'Holding it is 1 shield: the pawn moves 1 step. Lose the hall and it moves 1 back. If the rival takes it over, 2 back.'), ].concat(x.x3 ? [L('First a plot if you like, then a card or a god.')] : []) },
      gods2('x6list1', 'All plots 1', TT.PLOTS, 0, 6), gods2('x6list2', 'All plots 2', TT.PLOTS, 6, 12), gods2('x6list3', 'All plots 3', TT.PLOTS.filter(function (q) { return x[q.x]; }), 12, 17),
      { id: 'x6ed1', title: 'All edicts 1', blocks: TT.EDICTS.slice(0, 6).map(function (e) { return ['line', e.text + '.']; }) }, { id: 'x6ed2', title: 'All edicts 2', blocks: TT.EDICTS.slice(6, 11).map(function (e) { return ['line', e.text + '.']; }) }, { id: 'x6ed3', title: 'All edicts 3', blocks: TT.EDICTS.slice(11).map(function (e) { return ['line', e.text + '.']; }) },
      { id: 'x5', title: 'Box: Playing Alone', blocks: [L('A leader plays by cards. No gods or halls with him.'), row('coin', 'Coins', 'You start with 7, the leader with none, but with one or two bonus tokens.'), ['step', 'Three wonders lie open. Take two, the leader gets the third. Do it twice.'], L('The leader\u2019s wonders stand from the start. Only their shields, coins and token count, and their points at the end.'), L('The leader opens Age I, and starts later ages when the choice is his.'), ['note', 'He is very strong on points. Look for a win by war or science.']] },
      { id: 'x5turn', title: 'The leader\u2019s turn', blocks: [['step', 'A decision card shows a side and three colours.'], ['step', 'Looking from that side, the leader builds the first free card of the first colour, else of the second, else of the third.'], ['step', 'No match: the first free card on that side.'], L('He never pays. Guilds are looked for in Age III only.'), L('If the sign on the card is his, he takes another turn. For a science pair he takes the bonus token on that side.'), ['note', 'Sides are seen from your chair. Of two cards at the same spot, the nearer one comes first.']] },
      { id: 'x5who', title: 'The five leaders', blocks: TT.LEADERS.map(function (l) { return row(l.stem, l.nm, 'Wants ' + (l.col === 'purple' ? 'guilds' : l.col + ' cards') + '. Sign: ' + (l.signs.map(function (s) { return s === 'ring' ? 'circle' : 'triangle'; }).join(' and ') || 'none') + '. Starts with ' + l.tokens.map(function (t) { return BY[t].nm; }).join(' and ') + (l.late ? '. 5 points at the end of Age III' : '') + '.'); }) },
      { id: 'x1', title: 'Single card: World Fair', blocks: [row('w-worldfair', 'One more wonder', 'It joins the draw. 2 points.'), L('When you raise it, build any card of the far row free, even if other cards still cover it.')] },
      { id: 'x2', title: 'Single card: Harbour Torch', blocks: [row('w-torch', 'One more wonder', 'It joins the draw. 5 points.'), ['step', 'Look at the three cards of this age that were left out.'], ['step', 'Build one free.'], ['step', 'Throw one away. The rival builds the last one free.']] },
      { id: 'x7', title: 'Single card: The Echo', blocks: [row('p-echo', 'One more plot', 'It joins the plots of The Assembly.'), L('It does again what any used plot did, yours or the rival\u2019s. With no used plot it does nothing.')] },
      { id: 'x4', title: 'Two new pictures', blocks: [row('w-sky-tomb-b', 'Sky Tomb', 'Another picture, the same wonder.'), row('w-archive-of-dust-b', 'Archive of Dust', 'Another picture, the same wonder.'), L('They take the place of the first pictures while the switch is on.')] },
      { id: 'x3fine', title: 'Gods: the fine points', blocks: [row('d-hoard', 'The Hoard Keeper', 'His coins cannot be lost. They are spent after your own.'), row('d-sentinel', 'The barrier', 'Stops the pawn before its space, once. It may stand on a capital.'), row('d-sapper', 'War markers', 'The one you use always works against the rival, whichever side it lay on.'), row('d-star', 'Symbols of gods', 'They count for a pair and for six different ones.'), row('d-sweeper', 'The Sweeper', 'A gift or mark lying on the card is yours.')] }
    ].filter(function (p) { var k = p.id.slice(0, 2); return x[k] || k === 'x5' && !$('start').hidden; });
  }
  function backOf(c) { return c.col === 'senate' ? { k: 'senate', nm: 'Hall', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20a10 10 0 0 1 20 0h-5a5 5 0 0 0-10 0z"/><circle cx="12" cy="5" r="3"/></svg>' } : c.shrine ? { k: 'shrine', nm: 'Shrine', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-6 10 6zM4 10h3v8H4zM10.500 10h3v8h-3zM17 10h3v8h-3zM2 19h20v3H2z"/></svg>' } : null; }
  return { flip: flip, sign: sign, icon: icon, leader: leader, cityList: cityList, mayTap: mayTap, plotButton: plotButton, plotPick: plotPick, ASK: ASK, init: init, chosen: chosen, label: label, row: row, city: city, ask: ask, board: board, click: click, say: say, spot: spot, intent: intent, track: track, told: told, tip: tip, mix: mix, solo: solo, pages: pages, badge: badge, backOf: backOf };
})();
