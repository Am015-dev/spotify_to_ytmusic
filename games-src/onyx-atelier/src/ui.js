// Onyx Atelier UI: title, board, jewel pyramid, player strips, card sheet, rival turns, hints, patrons, result, rules. (FLAG: none)
window.GX_WIDE = false;   // Onyx has its own wide layout; the shared zoom pushed my mat off screen for ~1.5 s
var UI = (function () {
  var E = OE, A = OAI, $ = function (s) { return document.querySelector(s); };
  function an(n) { return (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; }
  var NAME = { w: 'Diamond', u: 'Sapphire', g: 'Emerald', r: 'Ruby', k: 'Onyx', p: 'Pearl', o: 'Gold' };
  var TIER = ['Ring', 'Brooch', 'Tiara'], ROMAN = ['I', 'II', 'III'];
  var REFILLED = 'Rival got a Favour: you refilled the tray';
  var ABN = { again: 'Encore', token: 'Polish', priv: 'Favour', steal: 'Pinch' };
  var ABT = { again: 'Take another turn right after this one.', token: 'Take one more gem of this colour from the board.', priv: 'Gain a Favour scroll.', steal: 'Take one gem or pearl from your rival.' };
  var PAT = [{ n: 'The Impresario' }, { n: 'The Duchess' }, { n: 'The Banker' }, { n: 'The Countess' }];
  function lim() { return E.lim(U.G); }   // the targets and limits of this game (a journey stop may have its own)
  function how(o, P) { var W = lim().win; return o === 'colour' ? W.colour + ' points in ' + NAME[E.bestColour(P).c] : o === 'crowns' ? W.crowns + ' crowns' : W.pts + ' points'; }
  var U = { G: null, sel: [], mode: null, resGold: null, busy: false, level: 'normal', tut: null, snd: true };
  var LS = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  // ---------- pacing: every step is awaited, so two things never happen at once; a tap while pieces move finishes the current step
  var waitDone = null, flights = [], playId = 0;
  function instant() { return window.AIDELAY === 0; }
  function calm() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function hold(ms) { ms = U.skip ? 0 : aiMs(ms); return new Promise(function (r) { if (!ms) return r(); function done() { clearTimeout(t); if (waitDone === done) waitDone = null; r(); } var t = setTimeout(done, ms); waitDone = done; }); }
  var SPEED = { calm: { n: 'Calm', point: 1500, rest: 1500 }, fast: { n: 'Fast', point: 600, rest: 700 }, wait: { n: 'Wait for my tap', point: 1500, rest: 350 } };   // Menu > Speed: how the rival's turn plays
  function speed() { var k = LS('oa_speed'); return SPEED[k] ? k : 'calm'; }
  function tapWait() { return new Promise(function (r) { if (U.skip || typeof window.AIDELAY === 'number') return r(); U.next = true; status(); waitDone = function () { waitDone = null; U.next = false; status(); r(); }; }); }   // 'wait' speed only: the next tap goes on
  function hurry() { flights.slice().forEach(function (f) { f(); }); if (waitDone) waitDone(); }
  function aiMs(ms) { return typeof window.AIDELAY === 'number' ? Math.min(ms, window.AIDELAY) : ms; }
  function G() { return U.G; }
  function human() { var g = G(); return g && !g.over && g.turn === 0 && !U.busy; }
  // two people on one device: whoever holds it sits at the bottom; between turns the table is covered and turned round (E.flip). G.who = the person holding it
  function hot() { return U.level === 'two' && !U.camp && !U.tut; }
  function who(p) { return hot() ? 'Player ' + ((G().who ^ p) + 1) : p ? 'Rival' : 'You'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  // ---------- sound: short synth clinks (Web Audio, no files) ----------
  var ctx = null;
  function tone(f, t, d, v, type) { if (!U.snd) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); var o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t; o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v || .12, s + .01); g.gain.exponentialRampToValueAtTime(.0005, s + d); o.connect(g); g.connect(ctx.destination); o.start(s); o.stop(s + d + .05); } catch (e) { } }
  var SND = { clink: function (n) { for (var i = 0; i < (n || 1); i++) { tone(2100 + i * 230, i * .07, .25, .07); tone(3150 + i * 300, i * .07 + .01, .18, .04); } },
    buy: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .06, .5, .08, 'triangle'); }); },
    tap: function () { tone(1400, 0, .06, .05); }, win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * .12, .9, .09, 'triangle'); }); },
    bad: function () { tone(220, 0, .2, .06, 'square'); } };
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { } }

  // ---------- pieces ----------
  function cost(c, n) { return '<i class="cst">' + OART.gm(c) + '<b>' + n + '</b></i>'; }
  function cardHtml(id) {
    var c = E.card(id), h = '<span class="hd">';
    if (c.pts) h += '<span class="ptd pt">' + c.pts + '</span>';
    if (c.b) { if (c.n === 2) h += OART.gm(c.b, 'bg2'); h += OART.gm(c.b, 'bg'); }
    h += '</span>' + OART.jewel(c.lvl, c.b) + '<span class="md">';
    for (var i = 0; i < c.cr; i++) h += OART.icon('crown');
    if (c.ab) h += OART.icon('ab-' + c.ab);
    h += '</span><span class="cost">';
    ['w', 'u', 'g', 'r', 'k', 'p'].forEach(function (k) { if (c.c[k]) h += cost(k, c.c[k]); });
    return h + '</span>';
  }
  function cardCls(id) { var c = E.card(id); return 'card t' + c.lvl + (c.b ? ' b-' + c.b : ''); }
  function cardLabel(id) { var c = E.card(id); return TIER[c.lvl - 1] + ', ' + (c.b === 'x' ? 'matches a colour' : c.b ? NAME[c.b] : 'no colour') + (c.pts ? ', ' + plural(c.pts, 'point') : '') + (c.cr ? ', ' + plural(c.cr, 'crown') : ''); }
  function costWords(pay, gold) { var a = []; Object.keys(pay).forEach(function (k) { a.push(pay[k] + ' ' + NAME[k]); }); if (gold) a.push(gold + ' Gold'); return a.length ? a.join(', ') : 'nothing'; }
  function chips(pay, gold) { var h = ''; Object.keys(pay).forEach(function (k) { if (pay[k]) h += cost(k, pay[k]); }); if (gold) h += cost('o', gold); return h || 'nothing'; }

  // ---------- selection rules (taking up to 3 gems in a line) ----------
  function runFor(cells) { var s = cells.slice().sort(function (a, b) { return a - b; }).join(','); var L = E.lines(); for (var i = 0; i < L.length; i++) { if (L[i].length === cells.length && L[i].slice().sort(function (a, b) { return a - b; }).join(',') === s && L[i].every(function (x) { var t = G().board[x]; return t && t !== 'o'; })) return L[i]; } return null; }
  function legalMove(m) { return E.legal(G(), m); }
  function canTakeAny() { return E.validMoves(G()).some(function (m) { return m.t === 'take'; }); }
  function canReserve() { return E.validMoves(G()).some(function (m) { return m.t === 'reserve'; }); }
  function canRefill() { return E.validMoves(G()).some(function (m) { return m.t === 'refill'; }); }
  function onlyRefill() { var v = E.validMoves(G()); return v.length && v.every(function (m) { return m.t === 'refill' || m.t === 'fav'; }) && v.some(function (m) { return m.t === 'refill'; }); }
  function cellGlow(i) {
    var g = G(), t = g.board[i]; if (!t || !human()) return false;
    if (g.pend) return g.pend.h === 'tok' && t === g.pend.c;
    if (U.tut && U.tut.cells && U.tut.cells.indexOf(i) < 0) return false;
    if (U.mode === 'fav') return t !== 'o';
    if (U.mode === 'res') return false;
    if (t === 'o') return !U.sel.length && canReserve();
    if (U.sel.indexOf(i) >= 0) return false;
    return U.sel.length < 3 && !!runFor(U.sel.concat([i]));
  }

  // ---------- render ----------
  function render() {
    var g = G(); if (!g) return; window.G = g;
    strip(1); strip(0); pyr(); board(); side(); status(); layout(); winSync(); requestAnimationFrame(layout);
    if (U.tut && U.tut.onRender) U.tut.onRender();
    if (window.OST) { OST.render(); if ($('#obj')) layout(); }
  }
  function strip(p) {
    var g = G(), P = g.pl[p], el = $(p ? '#rival' : '#me'), b = E.bonuses(P), bc = E.bestColour(P), q = g.pend, me = p === 0, h = '', held = E.tokens(P), LM = lim(), W = LM.win;
    el.classList.toggle('turn', (U.actor === undefined ? g.turn : U.actor) === p && !g.over);   // the mat stays lit until its move has been shown
    h += '<div class="top"><button class="pbtn" data-panel="' + p + '" aria-label="' + (me ? 'Your' : 'Rival') + ' panel: gems, bonuses, kept jewels"><span class="nm">' + who(p) + '</span></button><span class="race">' +
      (W.pts > 90 ? '' : '<span title="Points: ' + W.pts + ' wins" aria-label="' + E.points(P) + ' of ' + W.pts + ' points"><b class="ptd" data-engine="OA_TEST.pts[' + p + ']">' + E.points(P) + '</b><small>/' + W.pts + '</small></span>') +
      '<span title="Crowns: ' + W.crowns + ' wins" aria-label="' + E.crowns(P) + ' of ' + W.crowns + ' crowns">' + OART.icon('crown') + '<b>' + E.crowns(P) + '</b><small>/' + W.crowns + '</small></span>' +
      (W.colour > 90 ? '' : '<span title="Points on jewels of one colour: ' + W.colour + ' wins" aria-label="' + bc.v + ' of ' + W.colour + ' points on ' + NAME[bc.c] + ' jewels">' + OART.gm(bc.c) + '<b>' + bc.v + '</b><small>/' + W.colour + '</small></span>') + '</span>';
    if (me && P.fav) h += '<button class="favb' + (human() && !q && !g.refilled && !(U.tut && U.tut.noFav) ? ' glow' : '') + (U.mode === 'fav' ? ' on' : '') + '" data-fav="1" aria-label="Use a Favour (' + P.fav + ')">' + OART.icon('scroll') + P.fav + '</button>';
    else h += '<span class="favs" aria-label="Favours held: ' + P.fav + '">' + OART.icon(P.fav ? 'scroll' : 'scroll0') + P.fav + '</span>';
    if (P.roy.length) h += patnHtml(P, P.roy.length);
    h += me ? '<button class="resb" id="resbtn"' + (P.res.length ? '' : ' disabled') + ' aria-label="Your kept jewels: ' + P.res.length + ' of ' + LM.res + '">' : '<span class="resb" aria-label="Rival kept jewels: ' + P.res.length + ' of ' + LM.res + '">';
    h += OART.icon('cardi') + P.res.length + '<small>/' + LM.res + '</small>' + (me ? '</button>' : '</span>');
    h += '</div><div class="cols">';
    E.TOK.forEach(function (c) {
      var gl = false;
      if (q && g.turn === 0 && !U.busy) {
        if (me && q.h === 'disc' && P.t[c] > 0) gl = true;
        if (me && q.h === 'wild' && c !== 'p' && c !== 'o' && P.cards.some(function (id) { return E.card(id).b === c; })) gl = true;
        if (!me && q.h === 'steal' && c !== 'o' && P.t[c] > 0) gl = true;
      }
      var bn = b[c] || 0;
      h += '<button class="col' + (gl ? ' glow' : '') + (P.t[c] || bn ? '' : ' none') + '" data-c="' + c + '" data-p="' + p + '" aria-label="' + NAME[c] + ': ' + P.t[c] + (bn ? ', bonus ' + bn : '') + '">' + OART.gm(c) +
        '<b class="tn" data-engine="G.pl[' + p + '].t.' + c + '">' + P.t[c] + '</b><span class="bnr">' + stack(P, c) + '<span class="bn' + (bn ? '' : ' z') + '">+' + bn + '</span></span></button>';
    });
    h += '<span class="tot' + (held >= LM.hand ? ' full' : '') + '" aria-label="' + held + ' of ' + LM.hand + ' tokens held"><b>' + held + '/' + LM.hand + '</b>held</span></div>';
    el.innerHTML = h; ringAll(); markAll();
  }
  // the jewels bought so far, lying under their colour (colourless ones under Gold), each with its points; where they no longer fit, one pile with the sum
  function stack(P, c) {
    var l = P.cards.filter(function (id) { var k = E.colourOf(P, id); return c === 'o' ? !k : k === c; }); if (!l.length) return '';
    var sum = l.reduce(function (n, id) { return n + E.card(id).pts; }, 0);
    return '<span class="stk' + (l.length > 2 ? ' m3' : '') + (l.length > 4 ? ' m5' : '') + '" data-sum="' + (sum || '') + '" aria-label="' + plural(l.length, 'jewel') + ' bought, ' + plural(sum, 'point') + '">' + l.map(function (id) { var k = E.card(id); return '<i class="' + (c === 'o' ? '' : 'b-' + c) + '">' + (k.pts || '') + '</i>'; }).join('') + '</span>';
  }
  function pyr() {
    var g = G(), el = $('#pyr'), h = '';
    var buy = {}, res = {}; if (human() && !g.pend) E.validMoves(g).forEach(function (m) { if (m.t === 'buy' && m.res === undefined) buy[m.l + ':' + m.i] = 1; if (m.t === 'reserve') res[m.deck ? 'd' + m.l : m.l + ':' + m.i] = 1; });
    for (var l = 2; l >= 0; l--) {
      h += '<div class="prow" data-l="' + l + '">';
      var dn = g.decks[l].length, rg = U.mode === 'res' && res['d' + l];
      h += '<button class="card back k' + (l + 1) + (dn ? '' : ' none') + (rg ? ' glow' : '') + '" data-deck="' + l + '" aria-label="Tier ' + ROMAN[l] + ' deck, ' + dn + ' left"><span class="tier">' + ROMAN[l] + '</span><span class="left">' + dn + '</span></button>';
      g.pyr[l].forEach(function (id, i) {
        if (id === null) { h += '<div class="card empty"></div>'; return; }
        var k = l + ':' + i, cls = cardCls(id) + (U.mode === 'res' ? (res[k] ? ' glow' : '') : buy[k] ? ' can' : '');
        if (U.tut && U.tut.card !== undefined && U.tut.card !== id) cls = cls.replace(' can', '').replace(' glow', '');
        h += '<button class="' + cls + '" data-l="' + l + '" data-i="' + i + '" data-id="' + id + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + '</button>';
      });
      h += '</div>';
    }
    el.innerHTML = h; markAll();
  }
  function board() {
    var g = G(), el = $('#board'), h = '';
    el.classList.toggle('picking', human() && (U.sel.length > 0 || U.mode === 'fav' || U.mode === 'res' || !!(g.pend && g.pend.h === 'tok')));
    g.board.forEach(function (t, i) {
      var gl = cellGlow(i), sel = U.sel.indexOf(i) >= 0 || U.resGold === i;
      h += '<button class="cell' + (gl ? ' glow' : '') + (sel ? ' sel' : '') + '" data-cell="' + i + '" aria-label="' + (t ? NAME[t] : 'Empty space') + ', row ' + (Math.floor(i / 5) + 1) + ', column ' + (i % 5 + 1) + '"' + (t ? '' : ' tabindex="-1"') + '>' + (t ? OART.gm(t) : '') + '</button>';
    });
    el.innerHTML = h; markAll();
  }
  function side() {
    var g = G(), h = '', P = g.pl[0], i;
    for (i = 0; i < 3; i++) h += OART.icon(i < g.fav ? 'scroll' : 'scroll0');
    $('#sfav').innerHTML = '<button class="sbox" data-info="fav" aria-label="Favours left in the supply: ' + g.fav + '. Tap to learn">Favours<span class="row">' + h + '</span></button>';
    $('#spat').innerHTML = '<button class="sbox" data-info="pat" aria-label="Patrons: tap to read them">Patrons<span class="pats4">' + [0, 1, 2, 3].map(function (n) { return '<span class="pat' + (g.royals.indexOf(n) < 0 ? ' gone' : '') + '" data-pt="' + n + '">' + OART.patron(n) + '</span>'; }).join('') + '</span></button>';
    var on = U.sel.length > 0 && human(), rf = human() && !g.pend && canRefill() && !on && !U.mode;
    h = on || human() && (U.mode === 'res' || U.mode === 'fav') ? '<button class="btn" id="clearbtn">Cancel</button>' :
      '<button class="btn' + (rf && onlyRefill() ? ' pri glow' : '') + '" id="refillbtn"' + (rf ? '' : ' disabled') + '>Refill tray' + (rf && (g.fav > 0 || P.fav > 0) ? '<small class="warn">Rival gets a Favour</small>' : '<small>' + g.bag.length + ' in the bag</small>') + '</button>';
    var run = on && runFor(U.sel), got = on ? U.sel.map(function (s) { return g.board[s]; }) : [], sm = '';
    if (E.tokens(P) + got.length > 10) sm = 'Over 10: return ' + (E.tokens(P) + got.length - 10);
    if (got.length === 3 && got[0] === got[1] && got[1] === got[2] || got.filter(function (x) { return x === 'p'; }).length >= 2) sm = 'Rival gets a Favour';
    h += on ? '<button class="btn pri" id="takebtn"' + (run ? '' : ' disabled') + '>Take<span class="pv">' + got.map(function (c) { return OART.gm(c); }).join('') + '</span>' + (sm ? '<small>' + sm + '</small>' : '') + '</button>' : '<button class="btn" id="takebtn" disabled>Take gems</button>';
    $('#sact').innerHTML = h; ringAll(); markAll();
  }
  // two lines: what to do now (or what is happening), and under it the detail or the rival's last move
  function status() {
    var g = G(), s = '', t = '', q = g.pend;
    if (U.say) { s = U.say; t = U.sub || ''; }
    else if (g.over) s = g.over.winner === 0 && !hot() ? 'You win!' : who(g.over.winner) + ' wins';
    else if (g.turn === 1 || U.busy) s = 'Rival is thinking';
    else {
      t = U.recap || '';
      if (q) { s = q.h === 'wild' ? 'Tap a colour to match' : q.h === 'tok' ? 'Take one more ' + NAME[q.c] : q.h === 'steal' ? "Tap a rival's gem to take" : q.h === 'royal' ? 'Choose a patron' : 'Tap your gems to return ' + q.n; t = t || (q.h === 'disc' ? 'You may hold ' + lim().hand + ' at most' : q.h === 'steal' ? 'It is the row at the top' : ''); }
      else if (U.mode === 'fav') { s = 'Favour: tap any gem'; t = 'It is yours, and you still get your turn'; }
      else if (U.mode === 'res') { s = 'Gold: tap a jewel to keep'; t = 'You buy it later'; }
      else if (U.sel.length) { s = U.sel.length < 3 ? 'Add a ringed gem, or Take' : 'Tap Take'; t = U.why || t || lastLine() || gems(U.sel.map(function (c) { return g.board[c]; })); }
      else if (onlyRefill()) s = 'No moves: refill the tray';
      else { s = 'Your turn: take gems or buy'; t = t || lastLine() || 'Up to 3 gems in a line'; }
      t = t || lastLine();
    }
    if (U.guide && U.tut && !U.say && !g.over && g.turn === 0 && !U.busy && !g.pend && !U.mode && !U.sel.length) { s = U.guide.say; t = U.guide.sub; }
    $('#status').textContent = s; $('#recap').textContent = t; againBtn(); fitStatus();
  }
  // the one small button beside the line: skip while the rival plays, his turn once more while I think. It keeps its place when it has nothing to say
  function againBtn() {
    var g = G(), b = $('#againbtn'), t = U.next ? 'Next' : U.rival && !g.over ? 'Skip' : human() && last() && !U.tut ? 'Show again' : '';
    b.style.visibility = t ? '' : 'hidden'; if (t && b.textContent !== t) b.textContent = t;
  }
  function fitStatus() { var el = $('#logbtn'); el.classList.remove('long'); if (el.scrollHeight > el.clientHeight + 1) el.classList.add('long'); }
  // iOS can place the page below the status bar and still report the inset (a 62 px empty band): keep only the part the viewport reaches (orch/IPHONE-BAND.md)
  function fixInsets() {
    var pr = document.createElement('div'); pr.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(pr);
    var cs = getComputedStyle(pr), t = parseFloat(cs.paddingTop) || 0, b = parseFloat(cs.paddingBottom) || 0; pr.remove();
    var land = innerWidth > innerHeight, sh = land ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height), out = Math.max(0, sh - innerHeight), st = document.documentElement.style;
    st.setProperty('--sat', Math.max(0, t - out) + 'px'); st.setProperty('--sab', Math.max(0, b - Math.max(0, out - t)) + 'px');
  }
  // short screens only: the market opens as a drawer (by itself when a jewel must be picked, or when the rival touches one)
  var WIN = { open: null, man: null, ph: {} }, WSEL = { mkt: '#pyr' }, WT = { mkt: 'Jewel market' };
  try { WIN.man = LS('oa_win') === 'mkt' ? 'mkt' : null; } catch (e) { }
  function winNeed() { var g = G(); if (!g || g.over) return null; if (U.look) return 'mkt'; if (!human() || g.pend) return null; return U.mode === 'res' || U.tut && U.tut.card !== undefined ? 'mkt' : null; }
  function winSet(w) {
    if (WIN.open === w) return; var o = WIN.open, R = document.documentElement;
    if (o) { var e0 = $(WSEL[o]); WIN.ph[o].parentNode.insertBefore(e0, WIN.ph[o].nextSibling); R.classList.remove('w-' + o); }
    WIN.open = w; $('#win').hidden = !w; R.classList.toggle('win-open', !!w);
    if (w) { var e = $(WSEL[w]); if (!WIN.ph[w]) { WIN.ph[w] = document.createComment(w); e.parentNode.insertBefore(WIN.ph[w], e); } $('#wbody').appendChild(e); R.classList.add('w-' + w); $('#wtitle').textContent = WT[w]; }
    [].forEach.call(document.querySelectorAll('#dock [data-w]'), function (b) { b.setAttribute('aria-pressed', b.dataset.w === w ? 'true' : 'false'); });
  }
  function winSync() { var g = G(), c = $('#app').classList, ph = !c.contains('wide') && !c.contains('tbl'); winSet(ph && g && !g.over ? winNeed() || (g.turn === 0 && !U.busy ? WIN.man : null) : null); }
  function winTap(w) { if (WIN.open === w) { WIN.man = null; if (winNeed() === 'mkt' && U.mode === 'res') { U.mode = null; U.resGold = null; } } else WIN.man = w; LS('oa_win', WIN.man || null); render(); }
  function layout() {
    layoutGrid(); fitStatus();
  }
  function layoutGrid() {
    fixInsets(); var app = $('#app'), wide = innerWidth >= 1000 && innerHeight >= 560, land = innerWidth > innerHeight, st = document.documentElement.style, bar = $('#bar'), ob = $('#obj');
    function put(cell, cw, ch, dw, rg) { st.setProperty('--cell', Math.floor(cell) + 'px'); st.setProperty('--cw', Math.floor(cw) + 'px'); st.setProperty('--ch', Math.floor(ch) + 'px'); st.setProperty('--dw', Math.floor(dw) + 'px'); st.setProperty('--rg', Math.floor(rg) + 'px'); }
    app.classList.toggle('wide', wide); if (wide) app.classList.remove('tbl');
    var cs = getComputedStyle(app), H = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), W = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var free = H - bar.offsetHeight - $('#rival').offsetHeight - $('#me').offsetHeight;
    app.classList.toggle('nar', wide && W < 1100); app.classList.toggle('big', wide && W >= 1500 && innerHeight >= 1000); app.classList.toggle('low', wide && innerHeight < 740); app.classList.remove('tiny'); free = H - bar.offsetHeight - $('#rival').offsetHeight - $('#me').offsetHeight;
    if (wide) {
      var MH = free - 34, sw = Math.max(150, Math.min(260, W * .125)), dw = Math.max(64, Math.min(130, W * .05)); st.setProperty('--sw', Math.floor(sw) + 'px');
      var chw = Math.min((MH - 28) / 3, 330), cww = Math.min(chw / 1.24, (W * .56 - dw - 45) / 5), cl = Math.min((MH - 18) / 5, (W - 5 * cww - dw - 45 - sw - 60) / 5, 170);
      put(cl, cww, Math.min(chw, cww * 1.5), dw, Math.min(40, (MH - 3 * Math.min(chw, cww * 1.5)) / 2.2));
      if (ob) { ob.style.top = Math.round(bar.getBoundingClientRect().top + 6) + 'px'; ob.style.left = '76px'; ob.style.transform = 'none'; ob.style.maxWidth = '30vw'; } return;
    }
    var SIDE = 132, BW = 16, cell = 0, ch = 0, dk = 36, cwMax = (W - dk - 25) / 5, fr = free - 22;
    if (!land) for (var c = Math.floor(Math.min((W - SIDE - BW - 8) / 5, 96)); c >= 40; c--) { ch = (fr - 5 * c - BW - 10) / 3; if (ch >= Math.min(76, cwMax * 1.2) || c <= 41 && ch >= 66) { cell = c; break; } }
    app.classList.toggle('tbl', !!cell);
    if (cell) { var cw = Math.min(cwMax, ch / 1.14); ch = Math.min(ch, cw * 1.36); put(cell, cw, ch, dk, Math.max(5, Math.min(12, (fr - 5 * cell - BW - 3 * ch) / 3))); }
    else {
      var dh = $('#dock').offsetHeight; if (!land && (fr - dh - BW) / 5 < 38) { app.classList.add('tiny'); dh = $('#dock').offsetHeight; fr = H - bar.offsetHeight - $('#rival').offsetHeight - $('#me').offsetHeight - 22; }
      cw = Math.min((Math.min(W, 540) - 66) / 5, 88);
      put(Math.max(30, land ? Math.min((H - bar.offsetHeight - BW - 12) / 5, (W * .52 - 150) / 5) : Math.min((W - SIDE - BW - 8) / 5, (fr - dh - BW) / 5)), cw, cw * 1.22, dk, 7);
      var dr = $('#dock').getBoundingClientRect(); st.setProperty('--dockh', dr.height ? Math.round(innerHeight - dr.top + 4) + 'px' : '0px');
    }
    if (ob) { ob.style.top = Math.round(bar.getBoundingClientRect().top + $('#logbtn').offsetHeight) + 'px'; ob.style.left = ''; ob.style.transform = ''; ob.style.maxWidth = ''; }   // the goal card has its own strip in the bar
  }

  // ---------- fx ----------
  function rectOf(el) { return el ? el.getBoundingClientRect() : null; }
  // a piece travels from a place on the table to another; resolves when it lands
  function fly(fromR, html, toEl, w, ms, late) {
    var to = rectOf(toEl); if (instant() || U.skip || !fromR || !fromR.width || !to || !to.width) return Promise.resolve();
    return new Promise(function (res) {
      var d = document.createElement('div'), h = html.indexOf('card') > 0 && fromR.height ? w * fromR.height / fromR.width : w, x = fromR.left + fromR.width / 2, y = fromR.top + fromR.height / 2, dx = to.left + to.width / 2 - x, dy = to.top + to.height / 2 - y, end = Math.min(1, Math.max(.4, 34 / w)), over = false, an = null, tm;
      d.className = 'fly'; d.style.cssText = 'left:' + (x - w / 2) + 'px;top:' + (y - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px'; d.innerHTML = html; document.body.appendChild(d);
      function done() { if (over) return; over = true; clearTimeout(tm); flights.splice(flights.indexOf(done), 1); try { if (an) an.cancel(); } catch (e) { } d.remove(); res(); }
      flights.push(done); tm = setTimeout(done, (late || 0) + (ms || 650) + 60);
      if (!calm() && d.animate) an = d.animate([{ transform: 'none' }, { transform: 'translate(' + dx * .12 + 'px,' + (dy * .12 - 16) + 'px) scale(1.12)', offset: .22 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + end + ')' }], { duration: ms || 650, delay: late || 0, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
    });
  }
  function bump(el, n) { if (!el) return; if (n !== undefined) { var b = el.querySelector('.tn') || el; b.textContent = Math.max(0, +b.textContent + n); } el.classList.remove('none'); if (!calm() && el.animate && !instant()) el.animate([{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); }
  function toast(t) { U.recap = t; status(); }
  // a changed count: set the number where the piece landed (or left) and ring it until the step is closed
  function seatOf(p) { return p ? '#rival' : '#me'; }
  function ring(sel, mine) { (U.rings = U.rings || []).push([sel, mine]); ringAll(); }
  function ringAll() { (U.rings || []).forEach(function (r) { var e = document.querySelector(r[0]); if (e) e.classList.add('got', r[1] ? 'mine' : 'theirs'); }); }
  function unring() { U.rings = []; [].forEach.call(document.querySelectorAll('.got,.cell.rv'), function (e) { e.classList.remove('got', 'mine', 'theirs', 'rv'); }); [].forEach.call(document.querySelectorAll('.dl,.gh'), function (e) { e.remove(); }); }

  // ---------- after the rival's turn: everything he changed stays ringed, with the difference on it, until my first move
  function last() { return U.last && U.last.g === U.G ? U.last : null; }
  function lastLine() { var L = last(); return L ? L.line : ''; }
  function marksOf(a, b, moves) {
    var out = [], add = function (sel, d) { if (d) out.push([sel, typeof d === 'number' ? (d > 0 ? '+' : '\u2212') + Math.abs(d) : d === true ? '' : d]); };
    [1, 0].forEach(function (p) {
      var A0 = a.pl[p], B = b.pl[p], st = seatOf(p), ba = E.bonuses(A0), bb = E.bonuses(B), n = 1;
      E.TOK.forEach(function (c) { add(st + ' .col[data-c="' + c + '"]', B.t[c] - A0.t[c]); add(st + ' .col[data-c="' + c + '"] .bn', (ba[c] || 0) !== (bb[c] || 0)); });
      [E.points(B) - E.points(A0), E.crowns(B) - E.crowns(A0), E.bestColour(B).v - E.bestColour(A0).v].forEach(function (d) { add(st + ' .race>span:nth-child(' + n++ + ')', d); });
      add(favSel(p), B.fav - A0.fav);
      var out1 = p && moves.some(function (m) { return m.t === 'buy' && m.res !== undefined; }), in1 = p && moves.some(function (m) { return m.t === 'reserve'; }); add(st + ' .resb', B.res.length - A0.res.length || (out1 && in1 ? '\u22121 +1' : 0)); add(st + ' .patn', B.roy.length - A0.roy.length);
    });
    add('#sfav .sbox', a.fav !== b.fav); a.royals.forEach(function (n) { if (b.royals.indexOf(n) < 0) add('#spat .pat[data-pt="' + n + '"]', true); });
    moves.forEach(function (m) { if ((m.t === 'buy' || m.t === 'reserve') && m.res === undefined) add(m.deck ? '.card.back[data-deck="' + m.l + '"]' : '.card[data-l="' + m.l + '"][data-i="' + m.i + '"]', m.deck ? -1 : 'new'); });
    return out;
  }
  function markAll() {
    var L = last(), kept = U.kept && U.kept === U.G && !U.busy; if (!L && !kept) return; [].forEach.call(document.querySelectorAll('.dl'), function (e) { e.remove(); });
    if (kept) { var f = document.querySelector(favSel(1)); if (f) { f.classList.add('got', 'theirs'); f.insertAdjacentHTML('beforeend', '<i class="dl">+1</i>'); } }
    if (!L) return;
    L.marks.forEach(function (k) { var e = document.querySelector(k[0]); if (!e) return; e.classList.add('got', 'theirs'); if (k[1]) e.insertAdjacentHTML('beforeend', '<i class="dl">' + k[1] + '</i>'); });
    Object.keys(L.ghosts).forEach(function (s) { var e = document.querySelector('.cell[data-cell="' + s + '"]'); if (e && !G().board[s]) { e.classList.add('rv'); if (!e.firstChild) e.innerHTML = '<span class="gh">' + OART.gm(L.ghosts[s]) + '</span>'; } });
  }
  // his whole turn in one line, past tense
  function summary(a, b, rec) {
    var L = rec.lines.slice(), spent = rec.moves.filter(function (m) { return m.t === 'fav'; }).length, his = b.pl[1].fav - a.pl[1].fav + spent, my = b.pl[0].fav - a.pl[0].fav, z = L.pop();
    if (L.join().length + z.length > 72) L = L.map(function (x) { return x.replace(/^(spent a Favour) on .*/, '$1'); });   // the line has three rows at most
    return 'Rival ' + (L.length ? L.join(', ') + (L.length > 1 ? ', ' : ', then ') : '') + z + (his > 0 ? ' and gained a Favour' : '') + (my > 0 ? '; you got a Favour' : my < 0 ? '; it was your Favour' : '');
  }
  function favSel(p) { return seatOf(p) + ' :is(.favs,.favb)'; }
  function setFav(p, n) { var e = document.querySelector(favSel(p)); if (e) e.innerHTML = OART.icon(n || e.tagName === 'BUTTON' ? 'scroll' : 'scroll0') + n; ring(favSel(p), !p); bump(e); }
  function setKept(p, n) { var e = document.querySelector(seatOf(p) + ' .resb'); if (e) e.innerHTML = OART.icon('cardi') + n + '<small>/' + lim().res + '</small>'; ring(seatOf(p) + ' .resb', !p); bump(e); }
  function setPile(n) { var e = document.querySelector('#sfav .row'), h = ''; for (var i = 0; i < 3; i++) h += OART.icon(i < n ? 'scroll' : 'scroll0'); if (e) e.innerHTML = h; }
  function patnHtml(P, n) { return '<span class="patn" aria-label="Patrons won: ' + n + '">' + OART.patron(P.roy[0]) + n + '</span>'; }
  // one Favour travels between the pile and a mat (from / to: 0 you, 1 rival, -1 the pile); the counts change as it leaves and lands
  async function scroll(from, to, favs, pile, dead) {
    var a = from < 0 ? '#sfav .row' : favSel(from), b = to < 0 ? '#sfav .row' : favSel(to);
    if (from >= 0) setFav(from, favs[from]); else { setPile(pile); ring('#sfav .sbox', !to); }
    await fly(rectOf(document.querySelector(a)), OART.icon('scroll'), document.querySelector(b), 36, 800); if (dead()) return;
    if (to >= 0) setFav(to, favs[to]); else { setPile(pile); ring('#sfav .sbox', !from); }
    SND.clink(1);
  }
  // the player who goes second starts with a Favour: show it arrive
  async function startFav(dead) {
    var g = G(), s = 1 - g.first; if (instant() || U.tut || g.n || g.pl[s].fav !== 1) return false;
    var f = [g.pl[0].fav, g.pl[1].fav]; f[s] = 0; setFav(s, 0); f[s] = 1; setPile(g.fav + 1);
    await scroll(-1, s, f, g.fav, dead); return !dead();
  }
  function bagEl() { return $('#refillbtn') || $('#clearbtn'); }
  function colEl(p, c) { return document.querySelector((p ? '#rival' : '#me') + ' .col[data-c="' + c + '"]'); }

  // ---------- doing a move (both sides): the engine applies it at once, then the table shows it (U.anim resolves when it has)
  function doMove(m, why) {
    var g = G(), p = g.turn, line = moveLine(m, g, p), dt = why || detail(m, g, p), q = function (s) { return document.querySelector(s); };
    var x = { cells: (m.cells || (m.cell !== undefined ? [m.cell] : m.gold !== undefined ? [m.gold] : [])).map(function (s) { return q('.cell[data-cell="' + s + '"]'); }), board: g.board.slice(), favs: [g.pl[0].fav, g.pl[1].fav], line: line, detail: dt,
      card: m.t === 'buy' || m.t === 'reserve' ? (m.res !== undefined ? (p ? q('#rival .resb') : $('#resbtn')) : m.deck ? q('.card.back[data-deck="' + m.l + '"]') : q('.card[data-l="' + m.l + '"][data-i="' + m.i + '"]')) : null };
    x.cardR = rectOf(x.card); x.cellR = x.cells.map(rectOf);
    if (hot() && !U.replay) { if (!U.rec || U.rec.g !== g) U.rec = { g: g, before: E.clone(g), moves: [], lines: [] }; U.rec.moves.push(m); U.rec.lines.push(part(m, g, p)); }
    var ev = E.performMove(g, m), id = ++playId; if (ev.again && U.rec && U.rec.g === g) U.rec.lines.push('went again'); U.actor = undefined;
    U.sel = []; U.why = null; U.mode = null; U.resGold = null; if (p === 0) { U.recap = null; U.last = null; U.kept = m.t === 'refill' && ev.fav ? g : null; if (U.kept && instant()) U.recap = REFILLED; }
    if (instant()) { U.say = U.sub = null; U.look = null; render(); U.anim = Promise.resolve(); }
    else { U.anim = show(m, ev, p, x, function () { return id !== playId; }); U.anim.catch(function () { render(); }); }
    save();
    if (U.tut && U.tut.onMove && !U.replay) U.tut.onMove(m, ev);
    return ev;
  }
  function caption(s, t) { U.say = s; U.sub = t || ''; status(); }
  function hideGem(cell) { var s = cell && cell.querySelector('.gm'); if (s) s.style.visibility = 'hidden'; }
  async function show(m, ev, p, x, dead) {
    var P = G().pl[p], seat = p ? '#rival' : '#me', quick = p && m.t === 'refill', beat = !p ? 800 : quick ? 300 : SPEED[speed()].rest, gmH = OART.gm, jobs = [];
    unring(); U.actor = p; caption(x.line, x.detail); if (!p) { board(); side(); $('#board').classList.remove('picking'); x.cells = x.cells.map(function (c) { return c && document.querySelector('.cell[data-cell="' + c.dataset.cell + '"]'); }); x.cells.forEach(function (c, i) { if (c) { var t = x.board[+c.dataset.cell]; if (t && !c.querySelector('.gm')) c.insertAdjacentHTML('beforeend', gmH(t)); } }); }
    var F = [G().pl[0].fav, G().pl[1].fav];
    if (m.t === 'fav') {   // the spent scroll goes back to the pile before the gem travels
      setFav(p, x.favs[p]); setPile(G().fav - 1); await scroll(p, -1, F, G().fav, dead); if (dead()) return;
      await hold(500); if (dead()) return;
    }
    if (ev.got) {
      [].concat(ev.got).forEach(function (t, i) {
        var from = m.t === 'steal' ? rectOf(colEl(1 - p, t)) : x.cellR[i];
        if (m.t === 'steal') bump(colEl(1 - p, t), -1); else setTimeout(hideGem, i * 170, x.cells[i]);
        if (m.t === 'steal') ring(seatOf(1 - p) + ' .col[data-c="' + t + '"]', !p);
        jobs.push(fly(from, gmH(t), colEl(p, t), 38, 700, i * 170).then(function () { if (dead()) return; bump(colEl(p, t), 1); ring(seatOf(p) + ' .col[data-c="' + t + '"]', !p); SND.clink(1); }));
      });
      await Promise.all(jobs); if (dead()) return;
    }
    if (m.t === 'reserve') {
      hideGem(x.cells[0]); await fly(x.cellR[0], gmH('o'), colEl(p, 'o'), 38, 700); if (dead()) return; bump(colEl(p, 'o'), 1); ring(seatOf(p) + ' .col[data-c="o"]', !p); SND.clink(1);
      if (x.card && !m.deck) x.card.style.visibility = 'hidden';
      await fly(x.cardR, m.deck ? '<div class="card back k' + (m.l + 1) + '" style="--dw:100%;--ch:100%"></div>' : bigCard(ev.id), document.querySelector(seat + ' .resb'), x.cardR ? x.cardR.width : 60, 850); if (dead()) return;
      setKept(p, P.res.length);
    }
    if (m.t === 'buy') {
      var pay = ev.pay.pay, n = 0, lst = []; Object.keys(pay).forEach(function (k) { for (var j = 0; j < pay[k]; j++) lst.push(k); }); for (var o = 0; o < ev.pay.gold; o++) lst.push('o');
      jobs = lst.map(function (k) { var e = colEl(p, k); setTimeout(function () { if (dead()) return; bump(e, -1); if (k === 'o') ring(seatOf(p) + ' .col[data-c="o"]', !p); }, n * 110); return fly(rectOf(e), gmH(k), bagEl(), 32, 650, 110 * n++); });
      if (jobs.length) { SND.clink(2); await Promise.all(jobs); if (dead()) return; }
      if (m.res !== undefined) setKept(p, P.res.length);
      var c = E.card(ev.id), to = colEl(p, c.b && c.b !== 'x' ? c.b : 'o'); if (m.res === undefined && x.card) x.card.style.visibility = 'hidden';
      await fly(x.cardR, bigCard(ev.id), c.b && c.b !== 'x' ? to : document.querySelector(seat + ' .race'), x.cardR ? Math.max(58, x.cardR.width) : 60, 900); if (dead()) return;
      SND.buy(); buzz(18);
    }
    if (m.t === 'disc') { await fly(rectOf(colEl(p, m.c)), gmH(m.c), bagEl(), 36, 650); if (dead()) return; }
    if (m.t === 'royal') {
      SND.win(); var had = document.querySelector(seat + ' .patn'); if (!had) document.querySelector(seat + ' .race').insertAdjacentHTML('afterend', patnHtml(P, 0));
      var pn = document.querySelector(seat + ' .patn'); if (!had) pn.style.visibility = 'hidden';
      await fly(rectOf(document.querySelector('.pat[data-pt="' + m.id + '"]')), OART.patron(m.id), pn, 48, 900); if (dead()) return;
      pn.outerHTML = patnHtml(P, P.roy.length); ring(seat + ' .patn', !p); bump(document.querySelector(seat + ' .patn'));
    }
    if (m.t === 'refill') {   // the bag drops its gems one after another, along the spiral
      board(); var br = rectOf(bagEl()), k = 0; SND.clink(3);
      await Promise.all(OD.SPIRAL.filter(function (s) { return !x.board[s] && G().board[s]; }).map(function (s) { var cell = document.querySelector('.cell[data-cell="' + s + '"]'), sv = cell.querySelector('.gm'), w = Math.min(40, rectOf(cell).width * .78); sv.style.visibility = 'hidden'; return fly(br, gmH(G().board[s]), cell, w, quick ? 320 : 480, (quick ? 25 : 60) * k++).then(function () { sv.style.visibility = ''; }); })); if (dead()) return;
    }
    // a scroll changes hands: its own step, after the gems have landed
    U.look = null; var note = '';
    for (var s = 0; s < 2; s++) if (F[s] > x.favs[s]) {
      var who = p ? 'The rival' : 'You', why = m.t === 'refill' ? who + ' refilled the tray' : ev.fav ? who + (ev.got.length === 3 && ev.got[0] === ev.got[1] && ev.got[1] === ev.got[2] ? ' took 3 alike' : ' took 2 pearls') : m.t === 'royal' ? "From the patron's power" : "From the jewel's power";
      var title = s ? 'Rival gets a Favour' : 'You get a Favour', from = F[1 - s] < x.favs[1 - s] ? 1 - s : -1;
      caption(title, why); setFav(s, x.favs[s]); if (from >= 0) setFav(from, x.favs[from]); else setPile(G().fav + 1);
      await scroll(from, s, F, G().fav, dead); if (dead()) return;
      await hold(quick ? 500 : 1200); if (dead()) return;
      note = title + ': ' + why.charAt(0).toLowerCase() + why.slice(1);
      caption(x.line, note);
    }
    render();
    if ((m.t === 'buy' || m.t === 'reserve') && m.res === undefined && !m.deck) dealt(m.l, m.i);
    if (p) {   // leave the result ringed: where the pieces came from and where they are now
      x.cells.forEach(function (c) { var e = c && document.querySelector('.cell[data-cell="' + c.dataset.cell + '"]'); if (e) e.classList.add('rv'); });
      var cb = m.t === 'buy' ? E.colourOf(P, ev.id) : null; [].concat(ev.got || [], m.t === 'reserve' ? ['o'] : [], cb || [], m.t === 'wild' || m.t === 'disc' ? [m.c] : []).forEach(function (k) { var e = colEl(1, k); if (e) e.classList.add('src'); });
    }
    bump(document.querySelector(seat + (m.t === 'buy' || m.t === 'royal' ? ' .race' : ' .tot')));
    await hold(beat); if (dead()) return;
    if (ev.again) { caption(p ? 'Encore: the rival goes again' : 'Encore: you go again', 'From the jewel\'s power'); await hold(1300); if (dead()) return; }
    if (!p) U.say = U.sub = null;   // the rival's caption stays until its step is closed (aiTurn)
    U.actor = p ? 1 : undefined;
  }
  function bigCard(id) { return '<div class="' + cardCls(id) + '" style="--cw:100%;--ch:100%">' + cardHtml(id) + '</div>'; }
  function dealt(l, i) { var c = document.querySelector('.card[data-l="' + l + '"][data-i="' + i + '"]'), a = rectOf(document.querySelector('.card.back[data-deck="' + l + '"]')), b = rectOf(c); if (c && a && a.width && b && c.animate && !calm()) c.animate([{ transform: 'translateX(' + (a.left - b.left) + 'px)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.3,.6,.3,1)' }); }
  function after() {
    var g = G();
    if (g.over) { save(true); setTimeout(result, 900); return; }
    if (g.turn === 1) { if (hot()) passOn(); else aiTurn(); return; }
    if (g.pend && g.pend.h === 'royal') patronPick();
    render();
  }
  function act(m) {
    if (!human() || !legalMove(m)) { SND.bad(); return; } if (U.tut && U.tut.allow && !U.tut.allow(m)) { SND.bad(); return; }
    closeSheet(); logMove(m, 0); if (WIN.man) { WIN.man = null; LS('oa_win', null); }
    if (instant()) { doMove(m); after(); return; }
    var g = G(); U.busy = true; if ((m.t === 'buy' || m.t === 'reserve') && m.res === undefined) U.look = 1; winSync();
    doMove(m); var id = playId, fin = function () { if (id !== playId || G() !== g) return; U.busy = false; U.look = null; U.say = U.sub = null; unring(); if (U.kept === g) U.recap = REFILLED; after(); };
    U.anim.then(fin, fin);
  }
  function logMove(m, p) { try { (U.hist = U.hist || []).push(moveLine(m, G(), p, true).replace(/^(You|Rival)/, who(p))); if (U.hist.length > 60) U.hist.shift(); } catch (e) { } }

  // ---------- the rival ----------
  function many(c, n) { return n < 2 ? NAME[c] : n + ' ' + (c === 'r' ? 'Rubies' : c === 'k' || c === 'o' ? NAME[c] : NAME[c] + 's'); }
  function gems(list) { var a = {}; list.forEach(function (t) { a[t] = (a[t] || 0) + 1; }); return Object.keys(a).map(function (k) { return many(k, a[k]); }).join(', '); }
  // one wording for the caption, the recap and the log: "Rival takes Pearl, 2 Rubies" / "Rival took ..."
  function moveLine(m, g, p, past) {
    var w = p ? 'Rival ' : 'You ', v = function (base, s, ed) { return w + (past ? ed : p ? s : base) + ' '; }, own = p ? 'your ' : "the rival's ";
    if (m.t === 'take') return v('take', 'takes', 'took') + gems(m.cells.map(function (s) { return g.board[s]; }));
    if (m.t === 'buy') { var c = E.card(m.res !== undefined ? g.pl[p].res[m.res] : g.pyr[m.l][m.i]); return v('buy', 'buys', 'bought') + (c.b && c.b !== 'x' ? an(NAME[c.b]) + ' ' + TIER[c.lvl - 1] : an(TIER[c.lvl - 1])) + (c.pts ? ', ' + plural(c.pts, 'point') : ''); }
    if (m.t === 'reserve') return v('keep', 'keeps', 'kept') + (m.deck ? 'a hidden ' : 'a ') + TIER[m.l] + ' and ' + (past ? 'took' : p ? 'takes' : 'take') + ' a Gold';
    if (m.t === 'refill') return v('refill', 'refills', 'refilled') + 'the tray';
    if (m.t === 'fav') return v('spend', 'spends', 'spent') + 'a Favour on ' + an(NAME[g.board[m.cell]]);
    if (m.t === 'steal') return v('take', 'takes', 'took') + own + NAME[m.c];
    if (m.t === 'tok') return v('take', 'takes', 'took') + 'one more ' + NAME[g.board[m.cell]];
    if (m.t === 'royal') return v('win', 'wins', 'won') + PAT[m.id].n + ', ' + plural(OD.ROYALS[m.id].pts, 'point');
    if (m.t === 'disc') return v('return', 'returns', 'returned') + an(NAME[m.c]);
    if (m.t === 'wild') return v('match', 'matches', 'matched') + 'the jewel to ' + NAME[m.c];
    return v('pass', 'passes', 'passed').trim();
  }
  function part(m, g, p) { return m.t === 'reserve' ? 'kept a ' + (m.deck ? 'hidden ' : '') + TIER[m.l] + ' and a Gold' : moveLine(m, g, p, true).replace(/^(Rival|You) /, '').replace(/ the tray$/, '').replace(m.t === 'buy' || m.t === 'royal' ? /, \d+ points?$/ : /$^/, ''); }
  // the second caption line: the result in words
  function detail(m, g, p) {
    if (m.t === 'buy') { var c = E.card(m.res !== undefined ? g.pl[p].res[m.res] : g.pyr[m.l][m.i]), a = []; if (c.b === 'x') a.push('It joins one colour'); else if (c.b) a.push(NAME[c.b] + ' now costs ' + (p ? 'the rival ' : 'you ') + c.n + ' less'); if (c.cr) a.push('+' + plural(c.cr, 'crown')); if (c.ab && a.length < 2) a.push('power: ' + ABN[c.ab]); return a.join(', '); }
    if (m.t === 'reserve') return (p ? 'Only the rival' : 'Only you') + ' can buy it now';
    if (m.t === 'disc') return '10 tokens is the limit';
    if (m.t === 'steal') return 'Pinch, the jewel\'s power';
    if (m.t === 'tok') return 'Polish, the jewel\'s power';
    if (m.t === 'royal') return 'A patron visits: ' + (p ? 'the rival' : 'you') + ' reached ' + (g.pl[p].roy.length ? 6 : 3) + ' crowns';
    if (m.t === 'fav') return 'The scroll goes back to the pile';
    if (m.t === 'take') { var n = E.tokens(g.pl[p]) + m.cells.length; return (p ? 'The rival now holds ' : 'You now hold ') + n; }
    return '';
  }
  // why he takes these gems: the market jewel they bring closest (never one he keeps: that may be secret)
  function aim(m, g) {
    var P = g.pl[1], Q = E.clone(P), best = null; m.cells.forEach(function (s) { Q.t[g.board[s]]++; });
    g.pyr.forEach(function (row) { row.forEach(function (id) { if (id === null) return; var a = E.price(P, id), b = E.price(Q, id); if (a.why || b.short >= a.short) return; var c = E.card(id), v = A.worth(c) / (1 + b.short * .9); if (!best || v > best.v) best = { v: v, c: c, n: b.short }; }); });
    return best && (best.n ? 'Now ' + best.n + ' short of the ' : 'Now it can buy the ') + (best.c.b && best.c.b !== 'x' ? NAME[best.c.b] + ' ' : '') + TIER[best.c.lvl - 1];
  }
  function reason(m, g, next) {
    return m.t === 'take' && aim(m, g) || (m.t === 'fav' && next && next.t === 'buy' ? 'To pay for a jewel right after' : m.t === 'refill' ? 'To get fresh gems' : m.t === 'wild' ? 'The jewel counts as that colour' : detail(m, g, 1));
  }
  // before the rival moves: say it, ring what it touches, wait long enough to read
  function rivalShow(m, why) {
    var g = G(), q = function (s) { return document.querySelector(s); }, jw = (m.t === 'buy' || m.t === 'reserve') && m.res === undefined;
    if (jw) { U.look = 1; winSync(); }
    unring(); caption(moveLine(m, g, 1), why);
    if (m.t === 'fav') ring(favSel(1), false);
    (m.cells || (m.cell !== undefined ? [m.cell] : m.gold !== undefined ? [m.gold] : [])).forEach(function (s) { var e = q('.cell[data-cell="' + s + '"]'); if (e) e.classList.add('rv'); });
    if (m.t === 'steal') { var s = colEl(0, m.c); if (s) s.classList.add('src'); }
    if (m.t === 'disc' || m.t === 'wild') { var d = colEl(1, m.c); if (d) d.classList.add('src'); }
    if (jw) { var c = m.deck ? q('.card.back[data-deck="' + m.l + '"]') : q('.card[data-l="' + m.l + '"][data-i="' + m.i + '"]'); if (c) c.classList.add('rvp'); }
  }
  var aiRun = 0;
  // plays the given moves on the table, one at a time: point and say why, move, rest. The live turn and Show again both use it
  async function playRival(seq, dead, rec) {
    for (var i = 0; i < seq.length; i++) {
      var m = seq[i], quick = m.t === 'refill', ln = part(m, G(), 1);
      if (!U.replay) logMove(m, 1);
      var why = reason(m, G(), seq[i + 1]); rivalShow(m, why);
      await hold(quick ? 350 : SPEED[speed()].point); if (dead()) return;
      var ev = doMove(m, why); rec.moves.push(m); rec.lines.push(ln); if (ev.again) rec.lines.push('went again');
      await U.anim; if (dead()) return;
      if (speed() === 'wait' && !quick) { await tapWait(); if (dead()) return; }
      U.actor = undefined;
    }
  }
  function pushOn() { if (!U.next) U.skip = true; hurry(); }   // the bar button while he plays: Next, or Skip
  function rivalDone() { U.busy = U.rival = U.skip = false; U.look = null; U.actor = undefined; U.say = U.sub = null; unring(); }
  // stops a running rival turn or replay (new game, title): the live game comes back first
  function stopRival() { aiRun++; playId++; hurry(); if (U.replay) { U.G = U.replay; U.replay = null; } U.next = false; rivalDone(); }
  function aiTurn() {
    var run = ++aiRun, rec = { moves: [], lines: [] }; U.busy = U.rival = true; U.recap = null; U.say = U.sub = null; render();
    (async function () {
      var dead = function () { return run !== aiRun; };
      if (!G().n && G().first === 1) { caption('You go second: you start with a Favour', ''); if (await startFav(dead)) await hold(1200); if (dead()) return; U.say = U.sub = null; status(); }
      var before = E.clone(G());
      await hold(600);
      while (!dead() && G() && G().turn === 1 && !G().over) {
        var seq = A.pick(G(), U.level); if (!seq.length) break;
        await playRival(seq, dead, rec);
      }
      if (dead()) return;
      rivalDone(); if (!G().over && rec.moves.length) U.last = { g: G(), before: before, moves: rec.moves, line: summary(before, G(), rec), marks: marksOf(before, G(), rec.moves), ghosts: ghostsOf(before, rec.moves) };
      render(); after();
    })();
  }
  // two people: cover the table, turn it round, and hand over. The last turn stays ringed for the other one, just like a rival's turn
  function passOn() {
    var g = G(), R = U.rec && U.rec.g === g ? U.rec : null; U.rec = null; E.flip(g); g.who = 1 - g.who;
    if (R) { E.flip(R.before); U.last = { g: g, before: R.before, moves: R.moves, line: summary(R.before, g, R), marks: marksOf(R.before, g, R.moves), ghosts: ghostsOf(R.before, R.moves) }; }
    save(); cover(); render();
  }
  function cover() {
    closeSheet(); var d = document.createElement('div'); d.id = 'pass'; d.className = 'modal'; d.setAttribute('data-lock', '1'); d.setAttribute('role', 'dialog');
    d.innerHTML = '<h2>' + who(0) + '</h2><p>Your turn. Take the device.</p><button class="btn pri" type="button">I am ' + who(0) + '</button>'; document.body.appendChild(d);
    d.querySelector('button').onclick = function () { closeSheet(); after(); };
  }
  // which gem he took from which space, read by playing his moves once more on a copy
  function ghostsOf(before, moves) {
    var g = E.clone(before), o = {};
    moves.forEach(function (m) { (m.cells || [m.cell, m.gold]).forEach(function (s) { if (s !== undefined) o[s] = g.board[s]; }); E.performMove(g, m); });
    Object.keys(o).forEach(function (s) { if (g.board[s]) delete o[s]; }); return o;
  }
  // Show again: his moves on a copy of the table as it was; the live game waits and comes back untouched
  function replay() {
    var L = last(), run; if (!L || !human() || U.tut) return;
    closeSheet(); run = ++aiRun; U.sel = []; U.why = null; U.mode = null; U.resGold = null; U.recap = null; U.replay = U.G; U.busy = U.rival = true; U.G = E.clone(L.before); unring(); render(); caption("Once more: the rival's turn", '');
    var dead = function () { return run !== aiRun; };
    hold(900).then(function () { return dead() ? 0 : playRival(L.moves, dead, { moves: [], lines: [] }); }).then(function () { if (dead()) return; U.G = U.replay; U.replay = null; rivalDone(); render(); });
  }

  // ---------- sheets / modals ----------
  function closeSheet() { document.documentElement.classList.remove('sheet'); ['#sheet', '#scrim', '.modal'].forEach(function (s) { var e = document.querySelectorAll(s); [].forEach.call(e, function (x) { x.remove(); }); }); }
  function sheet(html, modal) {
    closeSheet(); document.documentElement.classList.add('sheet'); var s = document.createElement('div'); s.id = 'scrim'; document.body.appendChild(s);
    var d = document.createElement('div'); if (modal) d.className = 'modal'; else d.id = 'sheet';
    d.setAttribute('role', 'dialog'); d.innerHTML = '<button class="ib x" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' + html;
    s.appendChild(d);   // the panel lives in the full-screen layer that blocks the table
    s.addEventListener('click', function (e) { if (e.target === s && !d.hasAttribute('data-lock')) closeSheet(); });
    return d;
  }
  function zoom(src) {
    var g = G(), P = g.pl[0], id = src.res !== undefined ? P.res[src.res] : g.pyr[src.l][src.i], c = E.card(id), pr = E.price(P, id);
    var buyM = src.res !== undefined ? { t: 'buy', res: src.res } : { t: 'buy', l: src.l, i: src.i };
    var gold = U.resGold !== null ? U.resGold : g.board.indexOf('o');
    var resM = src.res === undefined && gold >= 0 ? { t: 'reserve', gold: gold, l: src.l, i: src.i } : null;
    var canBuy = human() && !g.pend && legalMove(buyM), canRes = human() && !g.pend && resM && legalMove(resM);
    if (U.tut && U.tut.allow) { if (canBuy && !U.tut.allow(buyM)) canBuy = false; if (canRes && !U.tut.allow(resM)) canRes = false; }
    var h = '<div class="zoom"><div class="' + cardCls(id) + '">' + cardHtml(id) + '</div><div class="info"><h3>' + (c.b && c.b !== 'x' ? NAME[c.b] + ' ' : '') + TIER[c.lvl - 1] + '</h3>';
    if (c.b === 'x') h += '<p>Joins one of your colours and makes it 1 cheaper.</p>'; else if (c.b) h += '<p>Every jewel you buy later costs ' + c.n + ' ' + NAME[c.b] + ' less.</p>'; else h += '<p>No colour. Worth points only.</p>';
    if (c.pts || c.cr) h += '<p>' + [c.pts ? plural(c.pts, 'point') : '', c.cr ? plural(c.cr, 'crown') : ''].filter(Boolean).join(' · ') + '</p>';
    if (c.ab) h += '<p><b>' + ABN[c.ab] + ':</b> ' + ABT[c.ab] + '</p>';
    if (pr.why === 'wild') h += '<p>You need a coloured jewel first.</p>';
    else if (pr.ok) h += '<div class="pay" id="paybox">You pay ' + chips(pr.pay, pr.gold) + '</div>' + (canBuy && !U.tut && P.t.o > pr.gold && Object.keys(pr.pay).length ? '<div class="goldswap" id="goldswap"></div>' : '');
    else { var bn = E.bonuses(P), nd = {}; Object.keys(c.c).forEach(function (k) { var v = Math.max(0, c.c[k] - (k === 'p' ? 0 : bn[k] || 0)); if (v) nd[k] = v; }); h += '<div class="pay">Costs you ' + chips(nd, 0) + '</div><p>You are short ' + plural(pr.short, 'gem') + ' (gold counts as any).</p>'; }
    h += '</div></div>' + (U.tut ? '<p class="lsn">' + (c.ab === 'token' ? 'Its power gives one more gem. Tap Buy.' : c.cr ? 'Its crowns count toward a patron. Tap Buy.' : canBuy ? 'Cost is at the bottom. Tap Buy.' : 'Cost is at the bottom of the card.') + '</p>' : '') + '<div class="acts"><button class="btn pri" data-buy' + (canBuy ? '' : ' disabled') + '>Buy</button>';
    if (src.res === undefined) h += '<button class="btn" data-res' + (canRes ? '' : ' disabled') + '>Keep<small' + (canRes ? '>+1 Gold' : ' class="why">' + (!lim().res ? 'Not at this stop' : P.res.length >= lim().res ? lim().res + ' kept already' : gold < 0 ? 'No gold on the board' : '+1 Gold')) + '</small></button>';
    h += '</div>';
    var d = sheet(h);
    var b = d.querySelector('[data-buy]'); if (b) b.onclick = function () { act(buyM); };
    // spare gold: tap a gem of the payment to keep it and pay a gold for it, tap again to take that back
    var sw = d.querySelector('#goldswap'), use = {};
    function paint() {
      var q = Object.keys(use).length ? E.goldPay(P, pr, use) : pr, left = P.t.o - q.gold, all = [];
      if (Object.keys(use).length) buyM.gold = use; else delete buyM.gold;
      d.querySelector('#paybox').innerHTML = 'You pay ' + chips(q.pay, q.gold);
      Object.keys(pr.pay).forEach(function (k) { for (var n = 0; n < pr.pay[k]; n++) { var on = n < (use[k] || 0); all.push('<button class="gsw' + (on ? ' on' : '') + '" data-k="' + k + '" data-on="' + (on ? 1 : 0) + '"' + (on || left > 0 ? '' : ' disabled') + ' aria-pressed="' + on + '" aria-label="' + NAME[k] + (on ? ': paid with gold' : ': pay with gold instead') + '">' + OART.gm(on ? 'o' : k) + '</button>'); } });
      sw.innerHTML = '<p>' + (left ? 'Tap a gem to pay gold instead.' : 'No more gold.') + ' You hold ' + P.t.o + ' gold.</p><div class="gsr">' + all.join('') + '</div>';
      [].forEach.call(sw.querySelectorAll('.gsw'), function (e) { e.onclick = function () { var k = e.dataset.k; use[k] = (use[k] || 0) + (e.dataset.on === '1' ? -1 : 1); if (!use[k]) delete use[k]; paint(); }; });
    }
    if (sw) paint();
    var r = d.querySelector('[data-res]'); if (r) r.onclick = function () { act(resM); };
  }
  function deckInfo(l) { var g = G(); sheet('<div class="zoom"><div class="card back k' + (l + 1) + '" style="--ch:118px"><span class="tier">' + ROMAN[l] + '</span><span class="left">' + g.decks[l].length + '</span></div><div class="info"><h3>' + TIER[l] + ' deck</h3><p>' + g.decks[l].length + ' left.</p><p>Tap a gold coin, then this deck, to keep the top jewel unseen.</p></div></div>'); }
  function bar(v, max) { return '<div class="meter"><i style="width:' + Math.min(100, v / max * 100) + '%"></i></div>'; }
  function playerPanel(p) {
    var g = G(), P = g.pl[p], me = p === 0, b = E.bonuses(P), bc = E.bestColour(P), h = '', W = lim().win;
    h += '<h2>' + who(p) + '</h2><div class="goals">' +
      (W.pts > 90 ? '' : '<div><span>Points</span><b>' + E.points(P) + '/' + W.pts + '</b>' + bar(E.points(P), W.pts) + '</div>') +
      '<div><span>Crowns</span><b>' + E.crowns(P) + '/' + W.crowns + '</b>' + bar(E.crowns(P), W.crowns) + '</div>' +
      (W.colour > 90 ? '' : '<div><span>One colour (' + NAME[bc.c] + ')</span><b>' + bc.v + '/' + W.colour + '</b>' + bar(bc.v, W.colour) + '</div>') + '</div>' +
      '<h3>Gems ' + E.tokens(P) + '/' + lim().hand + ' · Favours ' + P.fav + '</h3><div class="pcols">';
    E.TOK.forEach(function (c) { h += '<div class="pc">' + OART.gm(c) + '<b>' + P.t[c] + '</b><span>' + (c === 'p' || c === 'o' ? '&nbsp;' : '+' + (b[c] || 0) + ' bonus') + '</span></div>'; });
    h += '</div><h3>Jewels owned: ' + P.cards.length + '</h3><p>Each jewel gives a permanent discount in its colour.</p>';
    h += '<h3>Kept jewels ' + P.res.length + '/' + lim().res + '</h3>';
    if (!P.res.length) h += '<p>None.</p>';
    else if (me) { h += '<div class="pats">'; P.res.forEach(function (id, i) { var c = E.card(id); h += '<button class="' + cardCls(id) + (E.price(P, id).ok && human() ? ' can' : '') + '" style="--cw:70px;--ch:92px" data-r="' + i + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + '</button>'; }); h += '</div><p>Tap a kept jewel to buy it.</p>'; }
    else h += '<p>The rival keeps ' + P.res.length + ' jewel' + (P.res.length === 1 ? '' : 's') + '.</p>';
    if (P.roy.length) h += '<h3>Patrons</h3><div class="pats">' + P.roy.map(function (i) { return patHtml(i); }).join('') + '</div>';
    var d = sheet(h, true);
    [].forEach.call(d.querySelectorAll('[data-r]'), function (b2) { b2.onclick = function () { zoom({ res: +b2.dataset.r }); }; });
  }
  function logPanel() {
    var L = (U.hist || []).slice(-30).reverse();
    sheet('<h2>Game log</h2>' + (L.length ? '<ol class="log">' + L.map(function (l) { return '<li class="' + (/^(You|Player 1)/.test(l) ? 'y' : 'r') + '">' + esc(l) + '</li>'; }).join('') + '</ol>' : '<p>No moves yet.</p>'), true);
  }
  function infoPanel(k) {
    var T = { fav: '<h2>Favours</h2><p>A Favour lets you take any one gem or pearl (never gold) before your move, and goes back to the supply when used. The second player starts with one.</p><p>You gain one when your rival refills the board, or takes three of one colour or two pearls.</p>',
      refill: '<h2>Refill</h2><p>Put every token from the bag back on the board. Your rival gains a Favour. Only possible while the bag is not empty, and before you spend a Favour.</p>' };
    sheet(T[k] || '', true);
  }
  function reserved() {
    var g = G(), P = g.pl[0]; if (!P.res.length) return;
    var h = '<h2>Kept jewels</h2><p style="text-align:center">Tap one to buy it.</p><div class="pats">';
    P.res.forEach(function (id, i) { var c = E.card(id); h += '<button class="' + cardCls(id) + (E.price(P, id).ok && human() ? ' can' : '') + '" style="--cw:70px;--ch:92px" data-r="' + i + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + '</button>'; });
    var d = sheet(h + '</div>', true);
    [].forEach.call(d.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { zoom({ res: +b.dataset.r }); }; });
  }
  function patHtml(i, btn) { var R = OD.ROYALS[i]; return '<' + (btn ? 'button' : 'div') + ' class="patc' + (btn ? ' glow' : '') + '" data-pick="' + i + '">' + OART.patron(i) + '<b>' + PAT[i].n + '</b>' + R.pts + ' points' + (R.ab ? '<br>' + ABN[R.ab] + ': ' + ABT[R.ab].replace('.', '') : '') + '</' + (btn ? 'button' : 'div') + '>'; }
  function patronInfo() { var g = G(), h = '<h2>Patrons</h2><p>' + OD.TXT.crowns + '</p><div class="pats">'; g.royals.forEach(function (i) { h += patHtml(i); }); sheet(h + '</div>', true); }
  function patronPick() {
    var g = G(), h = '<h2>Choose a patron</h2><div class="pats">'; g.royals.forEach(function (i) { h += patHtml(i, true); });
    var d = sheet(h + '</div>', true); d.setAttribute('data-lock', '1'); var x = d.querySelector('[data-close]'); if (x) x.remove();
    [].forEach.call(d.querySelectorAll('[data-pick]'), function (b) { b.onclick = function () { act({ t: 'royal', id: +b.dataset.pick }); }; });
  }
  function result() {
    var g = G(); if (!g.over) return; render(); if (U.camp && window.OST) return OST.over(g); var me = g.over.winner === 0, P = g.pl[g.over.winner];
    if (me) SND.win();
    [].forEach.call(document.querySelectorAll('#app .glow'), function (e) { e.classList.remove('glow'); });   // game over: nothing left to tap behind the result
    var d = sheet('<h2>' + (me && !hot() ? 'You win!' : who(g.over.winner) + ' wins') + '</h2><p style="text-align:center">' + who(g.over.winner) + ' reached ' + how(g.over.how, P) + '.</p>' + (function () {
      var row = function (k, f) { return '<tr><th>' + k + '</th><td>' + f(g.pl[0]) + '</td><td>' + f(g.pl[1]) + '</td></tr>'; };
      return '<table class="rtab"><tr><th></th><td>' + who(0) + '</td><td>' + who(1) + '</td></tr>' + row('Points', E.points) + row('Crowns', E.crowns) + row('Jewels', function (p) { return p.cards.length; }) + row('Patrons', function (p) { return p.roy.length; }) +
        row('Best colour', function (p) { var b = E.bestColour(p); return b.v > 0 ? b.v + ' ' + NAME[b.c] : '0'; }) + '</table>';
    })() + '<div class="acts"><button class="btn pri" data-again>Play again</button><button class="btn" data-menu>Menu</button></div>', true);
    d.querySelector('[data-again]').onclick = function () { closeSheet(); newGame(U.level); };
    d.querySelector('[data-menu]').onclick = function () { closeSheet(); showTitle(); };
  }
  function rules() {
    var X = OD.TXT;
    var h = '<h2>How to play</h2>' + (window.OTUT && G() && $('#title').hidden ? '<button class="btn mapb" data-mapbtn>Screen map: what each part is</button>' : '') + '<h3>How you win</h3><p>' + X.win + '</p>' +
      '<h3>Your turn</h3><p>' + X.order + '</p><ul><li>' + X.fav + '</li><li>' + X.refill + '</li>' +
      '<li>' + X.take + '</li><li>' + X.takeFav + '</li><li>' + X.keep + '</li><li>' + X.buy + '</li><li>' + X.bonus + '</li><li>' + X.limit + '</li>' +
      '<li>The game ends the moment you reach a goal at the end of your own turn, so there are no ties. You can keep at most 3 jewels. If the bag is empty and nothing else is possible you pass.</li><li>If you can do nothing else, you must refill. Gold only comes from keeping a jewel. A Favour you spend goes back to the supply.</li></ul>' +
      '<h3>Jewel powers</h3><p>' + X.power + '</p><ul><li><b>Encore:</b> take another turn.</li><li><b>Polish:</b> take a gem of that colour from the board.</li><li><b>Favour:</b> gain a Favour.</li><li><b>Pinch:</b> take a gem or pearl from your rival.</li><li><b>Matching jewel</b> (rainbow gem): you need a coloured jewel to buy it; it joins one colour you own.</li></ul>' +
      '<h3>Crowns and patrons</h3><p>' + X.crowns + '</p>' +
      '<h3>The tokens</h3><div class="tokens">' + E.TOK.map(function (k) { return '<span>' + OART.gm(k) + NAME[k] + '</span>'; }).join('') + '</div><h3>Everything in the box</h3><p>25 board spaces. 4 each of Diamond, Sapphire, Emerald, Ruby, Onyx. 2 Pearls, 3 Gold. 3 Favours. 4 Patrons. 67 jewels: 30 Rings, 24 Brooches, 13 Tiaras.</p><h3>What is ours</h3><p>Every rule and card of the box is in. Ours: names, pictures, texts, the journey and the rules of its stops (they hold for both sides), and the way the refill path turns, which we could not check.</p><div class="pats">' + [0, 1, 2, 3].map(function (i) { return patHtml(i); }).join('') + '</div>';
    [1, 2, 3].forEach(function (l) { h += '<h3>' + TIER[l - 1] + 's (' + OD.CARDS.filter(function (c) { return c.lvl === l; }).length + ')</h3><div class="ref">'; OD.CARDS.forEach(function (c) { if (c.lvl === l) h += '<div class="' + cardCls(c.id) + '" role="img" aria-label="' + esc(cardLabel(c.id)) + '">' + cardHtml(c.id) + '</div>'; }); h += '</div>'; });
    h += '<h3>Credits</h3><p>Game design adapted; names, art and code original. Fonts: Cinzel and Alegreya Sans (SIL Open Font License). All art drawn in code.</p>';
    var d = sheet(h, true), mb = d.querySelector('[data-mapbtn]'); if (mb) mb.onclick = function () { closeSheet(); OTUT.mapOnly(); };
  }
  function menu(set) { set = set === true;   // two pages: the short menu, and behind it the switches and the seldom used doors
    var d;
    if (!set) {
      d = sheet('<h2>Menu</h2>', true);
      d.appendChild(GXM.menuList([['How to play', 'rules'], ['Game log', 'log']].concat(U.tut ? [['Stop the lesson', 'stop']] : [], [['New game', 'new']]), function () { menu(true); }, closeSheet));
    } else d = sheet('<h2>Settings</h2><div class="menul"><button class="btn" data-a="back">Back to the menu</button><button class="btn" data-a="snd">Sound: ' + (U.snd ? 'on' : 'off') + '</button><button class="btn" data-a="speed">Speed: ' + SPEED[speed()].n + '</button><button class="btn" data-a="learn">Learn to play</button>' + (window.OST ? '<button class="btn" data-a="story">Journey map</button>' : '') + '<button class="btn" data-a="title">Title screen</button></div>', true);
    [].forEach.call(d.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { var a = b.dataset.a; closeSheet();
      if (a === 'stop') return window.OTUT && OTUT.end(); if (a === 'new') newGame(U.level); else if (a === 'log') logPanel(); else if (a === 'back') menu(); else if (a === 'speed') { LS('oa_speed', { calm: 'fast', fast: 'wait', wait: 'calm' }[speed()]); menu(true); } else if (a === 'learn') startTut(); else if (a === 'rules') rules(); else if (a === 'snd') { U.snd = !U.snd; LS('oa_snd', U.snd ? '1' : '0'); menu(true); } else if (a === 'title') showTitle(); else if (a === 'story' && window.OST) OST.open(); }; });
  }

  // ---------- hint (same evaluation as the normal rival) ----------
  function hint() {
    if (!human()) return; var g = G(), seq = A.hint(g), m = seq[0]; if (!m) return;
    U.sel = []; U.mode = null; U.resGold = null;
    if (m.t === 'take') { U.sel = m.cells.slice(); render(); }
    else if (m.t === 'fav') { U.mode = 'fav'; render(); mark('.cell[data-cell="' + m.cell + '"]'); }
    else if (m.t === 'buy') { if (m.res === undefined) WIN.man = 'mkt'; render(); if (m.res !== undefined) mark('#resbtn'); else mark('.card[data-l="' + m.l + '"][data-i="' + m.i + '"]'); }
    else if (m.t === 'reserve') { U.resGold = m.gold; U.mode = 'res'; render(); mark(m.deck ? '.card.back[data-deck="' + m.l + '"]' : '.card[data-l="' + m.l + '"][data-i="' + m.i + '"]'); }
    else if (m.t === 'refill') { render(); mark('#refillbtn'); }
    else if (m.t === 'tok') mark('.cell[data-cell="' + m.cell + '"]');
    else if (m.t === 'steal' || m.t === 'disc' || m.t === 'wild') mark((m.t === 'steal' ? '#rival' : '#me') + ' .col[data-c="' + m.c + '"]');
    else if (m.t === 'royal') mark('[data-pick="' + m.id + '"]');
    U.say = 'Hint'; U.sub = A.hintText(g, m, true); status(); U.say = U.sub = null;
  }
  function mark(sel) { var e = document.querySelector(sel); if (e) { e.classList.remove('hint'); void e.offsetWidth; e.classList.add('hint'); } }

  // ---------- input ----------
  function onTap(e) {
    var t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.hasAttribute('data-close')) { closeSheet(); return; }
    if (t.closest('#sheet,.modal,#title,#coach')) return;
    var g = G(); if (!g) return;
    if (t.dataset.w) return winTap(t.dataset.w);
    if (t.id === 'wx') return winTap(WIN.open);
    if (U.recap && t.closest('#board,#pyr,#me,#side')) U.recap = null;
    if (t.id === 'againbtn') { if (t.dataset.did) { delete t.dataset.did; return; } return U.rival ? pushOn() : replay(); }
    if (t.id === 'lsnbtn') return window.OTUT && OTUT.next();
    if (t.id === 'menubtn') return menu();
    if (U.busy && t.id === 'logbtn') return;   // while the rival plays, a tap on the caption only speeds it up
    if (t.id === 'logbtn') return logPanel();
    if (t.closest('[data-panel]')) return playerPanel(+t.closest('[data-panel]').dataset.panel);
    if (t.dataset.info === 'pat') return patronInfo();
    if (t.dataset.info) return infoPanel(t.dataset.info);
    if (t.id === 'rulesbtn') return rules();
    if (t.id === 'hintbtn') return hint();
    if (t.id === 'resbtn') return reserved();
    if (t.dataset.deck !== undefined) { if (U.mode === 'res' && human()) return act({ t: 'reserve', gold: U.resGold, l: +t.dataset.deck, deck: true }); return deckInfo(+t.dataset.deck); }
    if (t.dataset.l !== undefined && t.classList.contains('card')) { var l = +t.dataset.l, i = +t.dataset.i; if (U.mode === 'res' && human()) return act({ t: 'reserve', gold: U.resGold, l: l, i: i }); return zoom({ l: l, i: i }); }
    if (t.classList.contains('col') && !t.classList.contains('glow') && !U.busy) {   // a piece says what it is
      var pc = +t.dataset.p, k0 = t.dataset.c, bz = E.bonuses(g.pl[pc])[k0] || 0;
      U.recap = NAME[k0] + ': ' + (pc ? 'rival has ' : 'you have ') + g.pl[pc].t[k0] + (bz ? ', and pays ' + bz + ' less' : k0 === 'o' ? '. Pays for any gem' : k0 === 'p' ? '. The rare gem' : ''); if (!pc) U.recap = U.recap.replace('and pays', 'and pay'); status(); return;
    }
    if (!human()) return;
    var q = g.pend;
    if (t.classList.contains('col')) {
      var c = t.dataset.c;
      if (q && q.h === 'disc') return act({ t: 'disc', c: c });
      if (q && q.h === 'wild') return act({ t: 'wild', c: c });
      if (q && q.h === 'steal') return act({ t: 'steal', c: c });
      return;
    }
    if (t.dataset.fav) { if (U.tut && U.tut.noFav) return; U.sel = []; U.resGold = null; U.mode = U.mode === 'fav' ? null : 'fav'; SND.tap(); render(); return; }
    if (t.id === 'clearbtn') { U.why = null; U.sel = []; U.mode = null; U.resGold = null; render(); return; }
    if (t.id === 'takebtn') { var run = runFor(U.sel); if (run) act({ t: 'take', cells: run.slice() }); return; }
    if (t.id === 'refillbtn') { if (U.tut && U.tut.allow && !U.tut.allow({ t: 'refill' })) return; return act({ t: 'refill' }); }
    if (t.dataset.cell !== undefined) {
      var s = +t.dataset.cell, tk = g.board[s], gh = !tk && last() && last().ghosts[s]; if (gh) { U.recap = 'Rival took ' + an(NAME[gh]) + ' from here'; return status(); } if (!tk) return;
      if (q) { if (q.h === 'tok') act({ t: 'tok', cell: s }); return; }
      if (U.mode === 'fav') { if (tk !== 'o') act({ t: 'fav', cell: s }); return; }
      if (U.sel.length && U.sel.indexOf(s) < 0 && !cellGlow(s)) { SND.bad(); U.why = tk === 'o' ? 'Gold is never in a line. Cancel to keep a jewel' : U.sel.length > 2 ? '3 is the most. Tap one to drop it' : 'Not in one straight line. Cancel to restart'; status(); return; }
      U.why = null;
      if (tk === 'o') { if (!canReserve()) { SND.bad(); return; } U.sel = []; if (U.mode === 'res' && U.resGold === s) { U.mode = null; U.resGold = null; } else { U.mode = 'res'; U.resGold = s; } SND.tap(); render(); return; }
      if (U.mode === 'res') { U.mode = null; U.resGold = null; }
      var k = U.sel.indexOf(s);
      if (k >= 0) { U.sel.splice(k, 1); if (U.sel.length && !runFor(U.sel)) U.sel = []; }
      else if (cellGlow(s)) U.sel.push(s);
      else if (runFor([s])) U.sel = [s];   // nothing chosen yet
      else { SND.bad(); U.recap = NAME[tk] + ' cannot be taken now'; status(); return; }
      SND.tap(); buzz(8); render();
    }
  }

  // ---------- game flow ----------
  function save(clear) { if (U.replay || U.tut || U.camp || (window.GXS && GXS.on)) return; if (clear) LS('oa_save', null); else LS('oa_save', JSON.stringify({ G: U.G, level: U.level })); }
  function newGame(level, seed, first) {
    stopRival(); U.last = null; U.tut = null; U.guide = null; document.documentElement.classList.remove('lsn-bar'); $('#lsnbtn').hidden = true; U.camp = null; U.hist = []; closeSheet(); var c = document.getElementById('coach'); if (c) c.remove();
    U.level = level || U.level; LS('oa_level', U.level);
    seed = seed || (Math.random() * 1e9) | 0;
    U.G = E.newGame(seed, first === undefined ? (Math.random() < .5 ? 0 : 1) : first);
    if (hot()) { U.G.who = U.G.first; if (U.G.first) E.flip(U.G); }
    U.sel = []; U.mode = null; U.resGold = null; U.say = U.sub = null; U.recap = null;
    $('#title').hidden = true; render(); save();
    U.rings = [];
    if (U.G.turn === 1) aiTurn(); else {
      toast(hot() ? who(0) + ' goes first. Up to 3 gems in a line' : 'You go first. Up to 3 gems in a line'); var id = playId, gm = U.G, dead = function () { return id !== playId || U.G !== gm || gm.n > 0; };
      setTimeout(function () { if (!dead() && !U.tut && !instant() && gm.pl[1].fav === 1) { toast((hot() ? who(1) : 'Rival') + ' goes second: starts with a Favour'); startFav(dead); } }, 700);
    }
  }
  function resume() { try { var s = JSON.parse(LS('oa_save')); U.G = s.G; U.level = s.level || 'normal'; } catch (e) { return newGame(U.level); } $('#title').hidden = true; render(); if (hot() && U.G.turn === 0 && !U.G.over) cover(); else after(); }
  function startTut() { if (window.OTUT) { $('#title').hidden = true; OTUT.start(); } else newGame('easy'); }
  function showTitle() {
    stopRival(); U.last = null; U.say = U.sub = null; closeSheet(); var c = document.getElementById('coach'); if (c) c.remove(); U.tut = null; U.guide = null; document.documentElement.classList.remove('lsn-bar'); $('#lsnbtn').hidden = true;
    if (U.camp) { U.camp = null; U.level = LS('oa_level') || U.level; if (window.OST) OST.render(); }
    var t = $('#title'), sv = LS('oa_save'), seen = LS('oa_seen');
    t.innerHTML = '<div class="hero"><h1>Onyx<br>Atelier</h1><div class="sub">A jeweller\'s duel for two</div><div class="still" aria-hidden="true">' + [12, 58, 41].map(function (id) { return '<div class="' + cardCls(id) + '">' + cardHtml(id) + '</div>'; }).join('') + '<div class="gems">' + ['w', 'u', 'g', 'r', 'k', 'p', 'o'].map(function (k) { return OART.gm(k); }).join('') + '</div></div></div><div class="menu">' +
      (sv ? '<button class="btn pri" data-t="cont">Continue</button>' : '') +
      (seen || sv ? '' : '<button class="btn pri" data-t="learn">Learn to play<small>New here? Start with this</small></button>') +
      '<button class="btn' + (sv || !seen ? '' : ' pri') + '" data-t="play">Play</button>' +
      '<div class="seg" role="group" aria-label="Rival strength, or two people on this device">' + ['easy', 'normal', 'hard', 'two'].map(function (l) { return '<button class="btn" data-lv="' + l + '" aria-pressed="' + (U.level === l) + '">' + (l === 'two' ? '2 people' : l[0].toUpperCase() + l.slice(1)) + '</button>'; }).join('') + '</div>' +
      (window.OST ? '<button class="btn" data-t="story">Journey<small>' + OST.line() + '</small></button>' : '') + '<div class="two">' + (seen || sv ? '<button class="btn" data-t="learn">Learn to play</button>' : '') + '<button class="btn" data-t="rules">Rules</button></div></div>';
    t.hidden = false;
    t.onclick = function (e) { var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lv) { U.level = b.dataset.lv; LS('oa_level', U.level); [].forEach.call(t.querySelectorAll('[data-lv]'), function (x) { x.setAttribute('aria-pressed', x === b); }); return; }
      var a = b.dataset.t; if (a === 'cont') resume(); else if (a === 'play') newGame(U.level); else if (a === 'learn') startTut(); else if (a === 'rules') rules(); else if (a === 'story' && window.OST) OST.open(); };
  }
  function boot() {
    OART.mount(); U.level = LS('oa_level') || 'easy'; U.snd = LS('oa_snd') !== '0';
    document.addEventListener('click', onTap);
    document.addEventListener('pointerdown', function (e) { if (U.busy && !e.target.closest('.modal,#sheet,#scrim,#title,#menubtn')) { var b = e.target.closest('#againbtn'); if (!b) hurry(); else if (U.rival) { b.dataset.did = 1; pushOn(); } } }, true);   // tap to speed up; Next and Skip act on the press, so the same tap can never also start Show again
    document.addEventListener('pointerdown', function (e) { if (WIN.open && WIN.open !== winNeed() && !e.target.closest('#win,#dock,#sheet,#scrim,.modal,#coach,#title,#obj')) { WIN.man = null; LS('oa_win', null); winSync(); WIN.eat = Date.now(); } }, true);   // tap outside closes the window and does nothing else
    document.addEventListener('click', function (e) { if (WIN.eat && Date.now() - WIN.eat < 600) { WIN.eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = document.querySelector('.modal[data-lock]'); if (!m) closeSheet(); } });
    window.addEventListener('resize', function () { if (U.G) { layout(); requestAnimationFrame(layout); setTimeout(layout, 120); } });   // seats reflow after the board width changes: refit until stable
    if (window.GXS && GXS.on) return;   // a test scenario builds its own state
    showTitle();
  }
  window.OA_TEST = { E: E, AI: A, U: U, newGame: newGame, act: act, render: render, doMove: doMove, zoom: zoom, closeSheet: closeSheet, showTitle: showTitle, result: result,
    pts: { get 0() { return E.points(U.G.pl[0]); }, get 1() { return E.points(U.G.pl[1]); } } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  return { U: U, render: render, act: act, newGame: newGame, doMove: doMove, after: after, aiTurn: aiTurn, toast: toast, sheet: sheet, closeSheet: closeSheet, showTitle: showTitle, layout: layout, status: status, NAME: NAME, LS: LS, human: human };
})();
