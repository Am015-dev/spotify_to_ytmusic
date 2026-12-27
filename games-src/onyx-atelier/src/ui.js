// Onyx Atelier UI: title, board, jewel pyramid, player strips, card sheet, rival turns, hints, patrons, result, rules. (FLAG: none)
window.GX_WIDE = false;   // Onyx has its own wide layout; the shared zoom pushed my mat off screen for ~1.5 s
var UI = (function () {
  var E = OE, A = OAI, $ = function (s) { return document.querySelector(s); };
  function an(n) { return (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; }
  var NAME = { w: 'Diamond', u: 'Sapphire', g: 'Emerald', r: 'Ruby', k: 'Onyx', v: 'Glass', p: 'Pearl', o: 'Gold' };
  var TIER = ['Ring', 'Brooch', 'Tiara'], ROMAN = ['I', 'II', 'III'];
  var REFILLED = 'Rival got a Favour: you refilled the tray';
  var ABN = { again: 'Encore', token: 'Polish', priv: 'Favour', steal: 'Pinch' };
  var ABT = { again: 'Take another turn right after this one.', token: 'Take one more gem of this colour from the board.', priv: 'Gain a Favour scroll.', steal: 'Take one gem or pearl from your rival.' };
  var PAT = [{ n: 'The Impresario' }, { n: 'The Duchess' }, { n: 'The Banker' }, { n: 'The Countess' }].concat(OG.ROYALS);
  function lim() { return E.lim(U.G); }   // the targets and limits of this game (a journey stop may have its own)
  function how(o, P) { var W = E.goals(P, G()); return o === 'colour' ? W.colour + ' points in ' + NAME[E.bestColour(P).c] : o === 'crowns' ? W.crowns + ' crowns' : W.pts + ' points'; }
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
  function who(p) { return hot() ? 'Player ' + ((G().who ^ p) + 1) : p ? rivalName() : 'You'; }
  function rivalName() { return U.camp ? U.camp.def.opponent.name.split(' ')[0] : 'Rival'; }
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
    h += '</span>' + OART.jewel(c.lvl, c.b, id) + '<span class="md">';
    for (var i = 0; i < c.cr; i++) h += OART.icon('crown');
    if (c.ab) h += OART.icon('ab-' + c.ab);
    h += '</span><span class="cost">';
    ['w', 'u', 'g', 'r', 'k', 'p'].forEach(function (k) { if (c.c[k]) h += cost(k, c.c[k]); });
    return h + '</span>';
  }
  function cardCls(id) { var c = E.card(id); return 'card t' + c.lvl + (c.b ? ' b-' + c.b : ''); }
  function cardLabel(id) { var c = E.card(id); return TIER[c.lvl - 1] + ', ' + (c.b === 'x' ? 'matches a colour' : c.b ? NAME[c.b] : 'no colour') + (c.pts ? ', ' + plural(c.pts, 'point') : '') + (c.cr ? ', ' + plural(c.cr, 'crown') : ''); }
  // ---------- The Glassworks: the workshop cards (mark on top, cost below; on a large one also the piece of glass)
  function glassOn() { return LS('oa_extras') !== '0'; }   // on from the first visit; the old key oa_glass (off by default) is not read any more
  function workMark(s) { var cut = { dye: 2, mix: 1, deep: 3, milk: 1 }[s.k]; return cut ? '<b class="cut">\u2212' + cut + '</b>' + OART.gm(s.a || (s.k === 'milk' ? 'p' : 'x')) : OART.icon('wk-' + s.k); }
  function workHtml(id) { var s = E.SHOP[id], h = '<span class="hd">' + workMark(s) + '</span>' + OART.work(s, s.k in { dye: 1, mix: 1, deep: 1, milk: 1 } ? 0 : s.k in { court: 1, night: 1, hook: 1, spy: 1 } ? 1 : 2, s.a) + '<span class="cost">'; ['v', 'w', 'u', 'g', 'r', 'k', 'p', 'o'].forEach(function (k) { if (s.c[k]) h += cost(k, s.c[k]); }); return h + '</span>'; }
  function workWords(id) { var s = E.SHOP[id], w = OG.WHAT[s.k]; return [w[0], w[1].replace('{a}', { r: 'Rubies', k: 'Onyx' }[s.a] || NAME[s.a] + 's')]; }
  function workRow(id, tail) { var w = workWords(id); return '<div class="card work">' + workHtml(id) + '</div><span class="wt"><b>' + E.SHOP[id].n + '</b><i>' + w[0] + '</i>' + w[1] + (tail || '') + '</span>'; }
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
    if (g.pend) return E.validMoves(g).some(function (m) { return m.cell === i; });
    if (U.tut && U.tut.cells && U.tut.cells.indexOf(i) < 0) return false;
    if (U.mode === 'fav') return t !== 'o';
    if (U.mode === 'res') return false;
    if (t === 'o') return !U.sel.length && canReserve();
    if (U.sel.indexOf(i) >= 0) return false;
    return U.sel.length < 3 && !!runFor(U.sel.concat([i]));
  }

  // ---------- render ----------
  function render() {
    var g = G(); if (!g) return; window.G = g; $('#app').classList.toggle('x2', !!g.x2);
    strip(1); strip(0); pyr(); board(); side(); status(); layout(); winSync(); requestAnimationFrame(layout);
    if (U.tut && U.tut.onRender) U.tut.onRender();
    if (window.OST) { OST.render(); if ($('#obj')) layout(); }
  }
  function strip(p) {
    var g = G(), P = g.pl[p], el = $(p ? '#rival' : '#me'), b = E.bonuses(P), bc = E.bestColour(P), q = g.pend, me = p === 0, h = '', held = E.held(P), LM = { hand: lim().hand, res: E.resLim(P, g) }, W = E.goals(P, g);
    el.classList.toggle('turn', (U.actor === undefined ? g.turn : U.actor) === p && !g.over);   // the mat stays lit until its move has been shown
    h += '<div class="top"><button class="pbtn" data-panel="' + p + '" aria-label="' + (me ? 'Your' : 'Rival') + ' panel: gems, bonuses, kept jewels"><span class="nm">' + who(p) + '</span></button><span class="race">' +
      (W.pts > 90 ? '' : '<span title="Points: ' + W.pts + ' wins" aria-label="' + E.points(P) + ' of ' + W.pts + ' points"><b class="ptd" data-engine="OA_TEST.pts[' + p + ']">' + E.points(P) + '</b><small>/' + W.pts + '</small></span>') +
      '<span title="Crowns: ' + W.crowns + ' wins" aria-label="' + E.crowns(P) + ' of ' + W.crowns + ' crowns">' + OART.icon('crown') + '<b>' + E.crowns(P) + '</b><small>/' + W.crowns + '</small></span>' +
      (W.colour > 90 ? '' : '<span title="Points on jewels of one colour: ' + W.colour + ' wins" aria-label="' + bc.v + ' of ' + W.colour + ' points on ' + NAME[bc.c] + ' jewels">' + OART.gm(bc.c) + '<b>' + bc.v + '</b><small>/' + W.colour + '</small></span>') + '</span>';
    if (me && P.fav) h += '<button class="favb' + (U.mode === 'fav' ? ' on' : '') + '" data-fav="1" aria-label="Use a Favour (' + P.fav + ')">' + OART.icon('scroll') + P.fav + '</button>';
    else h += '<span class="favs" aria-label="Favours held: ' + P.fav + '">' + OART.icon(P.fav ? 'scroll' : 'scroll0') + P.fav + '</span>';
    if (P.roy.length) h += patnHtml(P, P.roy.length);
    h += me ? '<button class="resb' + (human() && !q && !U.sel.length && !U.mode && !(U.tut && U.tut.allow) && E.validMoves(g).some(function (m) { return m.t === 'buy' && m.res !== undefined; }) ? ' glow' : '') + '" id="resbtn"' + (P.res.length ? '' : ' disabled') + ' aria-label="Your kept jewels: ' + P.res.length + ' of ' + LM.res + '">' : '<span class="resb" aria-label="Rival kept jewels: ' + P.res.length + ' of ' + LM.res + '">';
    h += OART.icon('cardi') + P.res.length + '<small>/' + LM.res + '</small>' + (me ? '</button>' : '</span>');
    h += '</div><div class="cols">';
    E.toks(g).forEach(function (c) {
      var bn = b[c] || 0;
      h += '<button class="col' + (P.t[c] || bn ? '' : ' none') + '" data-c="' + c + '" data-p="' + p + '" aria-label="' + NAME[c] + ': ' + P.t[c] + (bn ? ', bonus ' + bn : '') + '">' + OART.gm(c) +
        '<b class="tn" data-engine="G.pl[' + p + '].t.' + c + '">' + P.t[c] + '</b><span class="bnr">' + (c === 'v' && P.shop.length > 3 ? '<i class="wmk">' + OART.icon('wk-back') + '</i><b class="wn">' + P.shop.length + '</b>' : c === 'v' ? P.shop.map(function (s) { return '<i class="wmk' + (P.used[s] ? ' off' : '') + '">' + workMark(E.SHOP[s]).replace(/<b.*<\/b>/, '') + '</i>'; }).join('') : '') + stack(P, c) + '<span class="bn' + (bn ? '' : ' z') + '">+' + bn + '</span></span></button>';
    });
    h += '<span class="tot' + (held >= LM.hand ? ' full' : '') + '" aria-label="' + held + ' of ' + LM.hand + ' tokens held"><b>' + held + '/' + LM.hand + '</b>held<span class="pips" aria-hidden="true">' + pips(P, LM.hand, g) + '</span></span></div>';
    el.innerHTML = h; ringAll(); markAll();
  }
  // PC: the hand as places, full ones with their gem, so the limit can be seen
  function pips(P, n, g) { var a = []; E.toks(g).forEach(function (c) { if (c === 'v' && E.has(P, 'crate')) return; for (var i = 0; i < P.t[c]; i++) a.push(OART.gm(c)); }); while (a.length < n) a.push(''); return a.map(function (x, i) { return '<i' + (i >= n ? ' class="ov"' : '') + '>' + x + '</i>'; }).join(''); }
  // the jewels bought so far, lying under their colour (colourless ones under Gold), each with its points; where they no longer fit, one pile with the sum
  function stack(P, c) {
    var l = P.cards.filter(function (id) { var k = E.colourOf(P, id); return c === 'o' ? !k : k === c; }); if (!l.length) return '';
    var sum = l.reduce(function (n, id) { return n + E.card(id).pts; }, 0);
    return '<span class="stk' + (l.length > 2 ? ' m3' : '') + (l.length > 3 ? ' m4' : '') + '" data-sum="' + (sum || '') + '" aria-label="' + plural(l.length, 'jewel') + ' bought, ' + plural(sum, 'point') + '">' + l.map(function (id) { var k = E.card(id); return '<i class="' + (c === 'o' ? '' : 'b-' + c) + '">' + (k.pts || '') + '</i>'; }).join('') + '</span>';
  }
  // what a sign means, written on the first jewel carrying it that I can buy; it goes with my turn
  var SIGN = { again: 'Extra turn', token: 'Extra gem', priv: 'Favour', steal: 'Steal a gem' };
  function signWord(ab) {
    var g = G(), seen = U.sign; if (!ab || !SIGN[ab] || U.tut) return ''; if (!seen || seen.g !== g.seed) seen = U.sign = { g: g.seed, at: {} };
    if (seen.at[ab] === undefined) seen.at[ab] = g.n;
    return seen.at[ab] === g.n ? '<em class="sgn">' + SIGN[ab] + '</em>' : '';
  }
  function pyr() {
    var g = G(), el = $('#pyr'), h = '';
    var buy = {}, res = {}, q = human() && g.pend, pick = U.mode === 'res' || q && q.h === 'keep', shop = {};
    if (q && (q.h === 'keep' || q.h === 'gift')) E.validMoves(g).forEach(function (m) { if (m.t === 'keep') res[m.deck ? 'd' + m.l : m.l + ':' + m.i] = 1; if (m.t === 'gift') shop[m.deck ? 'd' : m.i] = ' glow'; });
    var calmT = U.sel.length || U.mode === 'fav';   // one step, one lit group: gems in hand or a Favour in use, then the cards rest
    if (human() && !g.pend && !calmT) E.validMoves(g).forEach(function (m) { if (m.t === 'shop' && !pick) shop[m.i] = ' can'; if (m.t === 'buy' && m.res === undefined) buy[m.l + ':' + m.i] = 1; if (m.t === 'reserve') res[m.deck ? 'd' + m.l : m.l + ':' + m.i] = 1; });
    for (var l = 2; l >= 0; l--) {
      h += '<div class="prow" data-l="' + l + '">';
      var dn = g.decks[l].length, rg = pick && res['d' + l];
      h += '<button class="card back k' + (l + 1) + (dn ? '' : ' none') + (rg ? ' glow' : '') + '" data-deck="' + l + '" aria-label="Tier ' + ROMAN[l] + ' deck, ' + dn + ' left"><span class="tier">' + ROMAN[l] + '</span><span class="left">' + dn + '</span></button>';
      g.pyr[l].forEach(function (id, i) {
        if (id === null) { h += '<div class="card empty"></div>'; return; }
        var k = l + ':' + i, cls = cardCls(id) + (pick ? (res[k] ? ' glow' : '') : buy[k] ? ' can' : '');
        if (U.tut && U.tut.card !== undefined && U.tut.card !== id) cls = cls.replace(' can', '').replace(' glow', '');
        h += '<button class="' + cls + '" data-l="' + l + '" data-i="' + i + '" data-id="' + id + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + (buy[k] ? signWord(E.card(id).ab) : '') + '</button>';
      });
      if (g.x2 && l === 2) h += '<span class="wks" aria-label="Workshop cards for sale">' + g.shop.map(function (id, i) { return id === null ? '<div class="card work empty"></div>' : '<button class="card work' + (shop[i] || '') + '" data-shop="' + i + '" aria-label="' + E.SHOP[id].n + '. ' + workWords(id).join(': ') + '">' + workHtml(id) + '</button>'; }).join('') + '</span>';
      if (g.x2 && l === 1) h += '<button class="card back wback' + (g.shopDeck.length ? '' : ' none') + (shop.d || '') + '" data-shopdeck="1" aria-label="Workshop deck, ' + g.shopDeck.length + ' left">' + (window.gxExp && gxExp('workshop-back') ? '<img alt="" src="' + gxExp('workshop-back') + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit">' : OART.icon('wk-back')) + '<span class="left">' + g.shopDeck.length + '</span></button>';
      h += '</div>';
    }
    el.innerHTML = h; markAll();
  }
  function board() {
    var g = G(), el = $('#board'), h = '';
    el.classList.toggle('picking', human() && (U.sel.length > 0 || U.mode === 'fav' || U.mode === 'res' || !!(g.pend && E.validMoves(g).some(function (m) { return m.cell !== undefined; }))));
    g.board.forEach(function (t, i) {
      var gl = cellGlow(i), sel = U.sel.indexOf(i) >= 0 || U.resGold === i;
      h += '<button class="cell' + (gl ? ' glow' : '') + (sel ? ' sel' : '') + '" data-cell="' + i + '" aria-label="' + (t ? NAME[t] : 'Empty space') + ', row ' + (Math.floor(i / 5) + 1) + ', column ' + (i % 5 + 1) + '"' + (t ? '' : ' tabindex="-1"') + '>' + (t ? OART.gm(t) : '') + '</button>';
    });
    el.innerHTML = h; choose(); markAll();
  }
  // a gem to return, to match or to steal: those gems lie on the tray, under the line, so the eye stays (law 1). The mats keep their place
  function canGem(c) { var q = G().pend; return human() && q && (q.h === 'disc' || q.h === 'wild' || q.h === 'steal') && legalMove({ t: q.h, c: c }); }
  function choose() {
    var g = G(), l = E.toks(g).filter(canGem), a = $('#ask'), p = l.length && g.pend.h === 'steal' ? 1 : 0; a.hidden = !l.length;
    a.innerHTML = '<b class="askh">' + (p ? esc(who(1)) + "'s gems" : g.pend && g.pend.h === 'wild' ? 'Your colours' : 'Your own gems') + '</b>' + l.map(function (c) { var n = g.pend.h === 'wild' ? '' : g.pl[p].t[c]; return '<button class="col glow" data-c="' + c + '" data-p="' + p + '" aria-label="' + NAME[c] + (n ? ': ' + n : '') + '">' + OART.gm(c) + (n ? '<b class="tn">' + n + '</b>' : '') + '</button>'; }).join('');
  }
  function side() {
    var g = G(), h = '', P = g.pl[0], i;
    for (i = 0; i < 3; i++) h += OART.icon(i < g.fav ? 'scroll' : 'scroll0');
    var mf = human() && !g.pend && !g.refilled && P.fav > 0 && !(U.tut && U.tut.noFav);
    $('#sfav').innerHTML = mf ? '<button class="sbox' + (U.mode === 'fav' ? ' on' : U.sel.length || U.mode ? '' : ' glow') + '" data-fav="1" aria-label="Use your Favour (' + P.fav + ')">Use your Favour<span class="row">' + OART.icon('scroll') + P.fav + '</span></button>' : '<button class="sbox" data-info="fav" aria-label="Favours left in the supply: ' + g.fav + '. Tap to learn">Favours<span class="row">' + h + '</span></button>';
    $('#spat').innerHTML = '<button class="sbox" data-info="pat" aria-label="Patrons: tap to read them">' + (g.x2 ? 'Patrons <small>' + g.royDeck.length + ' more</small>' : 'Patrons') + '<small class="pi">3 crowns bring you one, 6 crowns another</small>' + '<span class="pats4">' + (g.x2 ? g.royals : [0, 1, 2, 3]).map(function (n) { return '<span class="pat' + (g.royals.indexOf(n) < 0 ? ' gone' : '') + '" data-pt="' + n + '">' + OART.patron(n) + patShort(n) + '</span>'; }).join('') + '</span></button>';
    var on = U.sel.length > 0 && human(), rf = human() && !g.pend && canRefill() && !on && !U.mode;
    h = on || human() && (U.mode === 'res' || U.mode === 'fav') ? '<button class="btn" id="clearbtn">Cancel</button>' :
      '<button class="btn' + (rf && onlyRefill() ? ' pri glow' : '') + '" id="refillbtn"' + (rf ? '' : ' disabled') + '>Refill tray' + (rf && (g.fav > 0 || P.fav > 0) ? '<small class="warn">Rival gets a Favour</small>' : '<small>' + g.bag.length + ' in the bag</small>') + '</button>';
    var run = on && runFor(U.sel), got = on ? U.sel.map(function (s) { return g.board[s]; }) : [], sm = '';
    var many = E.held(P) + got.filter(function (c) { return c !== 'v' || !E.has(P, 'crate'); }).length; if (many > 10) sm = 'Over 10: return ' + (many - 10);
    if (got.length === 3 && got[0] === got[1] && got[1] === got[2] || got.filter(function (x) { return x === 'p'; }).length >= 2) sm = 'Rival gets a Favour';
    var idle = human() && !g.pend && !U.mode && canTakeAny() ? 'Take<small>Pick gems first</small>' : 'Take gems'; h += on ? '<button class="btn pri" id="takebtn"' + (run ? '' : ' disabled') + '>Take<span class="pv">' + got.map(function (c) { return OART.gm(c); }).join('') + '</span>' + (sm ? '<small>' + sm + '</small>' : '') + '</button>' : '<button class="btn" id="takebtn" disabled>' + idle + '</button>';
    var q = human() && g.pend; if (q && (q.opt || q.h === 'bag')) h = '<button class="btn" id="clearbtn"' + (q.opt ? '' : ' disabled') + '>' + (q.h === 'end' ? 'End turn' : 'Done') + '</button>' + (q.h === 'bag' ? '<button class="btn pri" id="takebtn">Draw a token</button>' : q.h === 'end' ? '<button class="btn pri" id="takebtn">Workshop</button>' : '<button class="btn" id="takebtn" disabled>Take gems</button>');
    $('#sact').innerHTML = h; goals(); ringAll(); markAll();
  }
  // PC: the three ways to win, both of us side by side
  function goals() {
    var g = G(), W = E.goals(g.pl[0], g), R = [], el = $('#goal'); if (!el) return;
    function row(ic, n, what, f) { R.push('<div class="gl"><span class="gh2">' + ic + '<b>' + n + '</b> ' + what + '</span>' + [0, 1].map(function (p) { var v = f(g.pl[p]); return '<span class="gb p' + p + '"><em>' + who(p) + '</em><i><u style="width:' + Math.min(100, v / n * 100) + '%"></u></i><b>' + v + '</b></span>'; }).join('') + '</div>'); }
    if (W.pts <= 90) row('', W.pts, 'points', function (P) { return E.points(P); });
    if (W.crowns <= 90) row(OART.icon('crown'), W.crowns, 'crowns', function (P) { return E.crowns(P); });
    if (W.colour <= 90) row('', W.colour, 'points on one colour', function (P) { return E.bestColour(P).v; });
    el.innerHTML = '<h3>' + (R.length > 1 ? 'First to reach one of these wins' : 'First to reach this wins') + '</h3>' + R.join('');
  }
  // the questions of The Glassworks
  var ASK = { tok: function (q) { return q.c === 'o' ? 'Take a Gold' : q.any ? 'Take 2 ' + many(q.c, 2).replace('2 ', '') + ', or any 1' : 'Take one more ' + NAME[q.c] + (q.opt ? ', or Done' : ''); }, fav2: function () { return 'Double seal: take a second token'; },
    many: function (q) { return q.c ? 'Up to ' + q.n + ' more ' + NAME[q.c] + ', or Done' : q.same ? 'Take up to 4 of one kind' : 'Take up to ' + q.n + ' token' + (q.n > 1 ? 's' : ''); }, bag: function (q) { return 'Draw up to ' + q.n + ' from the bag'; },
    keep: function (q) { return q.opt ? 'Keep a second jewel, or Done' : 'Tap a jewel to keep'; }, gift: function () { return 'Take a free workshop card'; }, end: function () { return 'Use your workshop, or End turn'; }, peek: function () { return 'Keep one of these'; } };
  // The Glassworks: a new thing is explained once on this device, on the line, during the turn in which it first matters; a tap on the line opens its rules page
  function news(k, text) {
    var g = G(); if (!g.x2 || (U.news || {})[k] !== g.n && LS('oa_new_' + k)) return '';
    U.news = U.news || {}; U.news[k] = g.n; LS('oa_new_' + k, '1'); U.tip = k; return text;
  }
  // two lines: what to do now (or what is happening), and under it the detail or the rival's last move
  function status() {
    var g = G(), s = '', t = '', q = g.pend; U.tip = null;
    if (U.say) { s = U.say; t = U.sub || ''; }
    else if (g.over) s = g.over.winner === 0 && !hot() ? 'You win!' : who(g.over.winner) + ' wins';
    else if (g.turn === 1 || U.busy) s = rivalName() + ' is thinking';
    else {
      t = U.recap || '';
      if (q && ASK[q.h] && (q.h !== 'tok' || g.x2)) { s = ASK[q.h](q); t = q.roy !== undefined ? 'From ' + PAT[q.roy].n : t; }
      else if (q) { s = q.h === 'wild' ? 'Tap a colour to match' : q.h === 'tok' ? 'Take one more ' + NAME[q.c] : q.h === 'steal' ? "Tap a rival's gem to take" : q.h === 'royal' ? 'Choose a patron' : 'Tap your gems to return ' + q.n; t = (q.h === 'disc' || q.h === 'steal' ? '' : t) || (q.h === 'disc' ? 'You may hold ' + lim().hand + ' at most' : q.h === 'steal' ? 'It goes to your gems' : ''); }
      else if (U.mode === 'fav') { s = 'Favour: tap any gem'; t = 'It is yours, and you still get your turn'; }
      else if (U.mode === 'res') { s = 'Gold: tap a jewel to keep'; t = 'You take the Gold now and pay for the jewel later'; }
      else if (U.sel.length) { s = U.sel.length < 3 && g.board.some(function (x, i) { return U.sel.indexOf(i) < 0 && cellGlow(i); }) ? 'Add a ringed gem, or Take' : 'Tap Take'; t = U.why || U.sel.some(function (c) { return g.board[c] === 'v'; }) && news('glass', 'Glass buys workshop cards. Taking 3 gives your rival a Favour.') || t || lastLine() || gems(U.sel.map(function (c) { return g.board[c]; })); }
      else if (onlyRefill()) s = 'No moves: refill the tray';
      else { s = 'Your turn: take up to 3 in a line, or buy'; t = (g.x2 && g.pl[0].t.v ? news('shop', $('#dock').offsetParent ? 'Your glass buys workshop cards: open the Jewel market.' : 'Your glass buys workshop cards. Tap one to read it.') : g.x2 ? news('glass', 'New: glass on the tray buys the workshop cards in the market.') : '') || t || lastLine() || 'Up to 3 gems in a line'; }
      t = t || lastLine();
    }
    if (U.guide && U.tut && !U.say && !g.over && g.turn === 0 && !U.busy && !g.pend && !U.mode && !U.sel.length) { s = U.guide.say; t = U.guide.sub; }
    $('#status').textContent = s; $('#recap').textContent = t; againBtn(); fitStatus();
  }
  // the one small button beside the line: skip while the rival plays, his turn once more while I think. It keeps its place when it has nothing to say
  function againBtn() {
    var g = G(), b = $('#againbtn'), t = U.next ? 'Next' : U.rival && !g.over ? 'Skip ' + (hot() ? 'ahead' : rivalName()) : human() && last() && !U.tut ? 'Show again' : '';
    b.style.visibility = t ? '' : 'hidden'; if (t && b.textContent !== t) b.textContent = t;
  }
  function fitStatus() { var el = $('#logbtn'); el.classList.remove('long'); if (el.scrollHeight > el.clientHeight + 1) el.classList.add('long');
    // with the stage line above it, a long report of the rival's move drops its last parts (the log has all of them)
    var r = $('#recap'); while ($('#stline') && el.scrollHeight > el.clientHeight + 1 && r.textContent.indexOf(', ') > 0) r.textContent = r.textContent.slice(0, r.textContent.lastIndexOf(', ')); }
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
  function winNeed() { var g = G(); if (!g || g.over) return null; if (U.look) return 'mkt'; if (human() && g.pend && (g.pend.h === 'keep' || g.pend.h === 'gift')) return 'mkt'; if (!human() || g.pend) return null; return U.mode === 'res' || U.tut && U.tut.card !== undefined ? 'mkt' : null; }
  function winSet(w) {
    if (WIN.open === w) return; var o = WIN.open, R = document.documentElement;
    if (o) { var e0 = $(WSEL[o]); WIN.ph[o].parentNode.insertBefore(e0, WIN.ph[o].nextSibling); R.classList.remove('w-' + o); }
    WIN.open = w; $('#win').hidden = !w; R.classList.toggle('win-open', !!w);
    if (w) { var e = $(WSEL[w]); if (!WIN.ph[w]) { WIN.ph[w] = document.createComment(w); e.parentNode.insertBefore(WIN.ph[w], e); } $('#wbody').appendChild(e); R.classList.add('w-' + w); $('#wtitle').textContent = WT[w]; }
    [].forEach.call(document.querySelectorAll('#dock [data-w]'), function (b) { b.setAttribute('aria-pressed', b.dataset.w === w ? 'true' : 'false'); });
  }
  function mustPick() { var g = G(), q = human() && !g.over && g.pend; return human() && !g.over && (q ? q.h === 'keep' || q.h === 'gift' : U.mode === 'res'); }
  // every other table shows the market anyway: there it slides down beside the Gold while a jewel has to be kept (law 1), and back
  function overTray() {
    var w = $('#win'), a = $('#say').getBoundingClientRect(), b = $('#pyr').getBoundingClientRect(), on = WIN.open && !$('#app').classList.contains('drawer');
    w.classList.toggle('over', !!on); w.style.scale = ''; if (!on) { w.style.top = w.style.left = w.style.width = ''; return; }
    if ($('#app').classList.contains('lnd')) { var m = $('#mid').getBoundingClientRect(); w.style.top = Math.round(a.bottom + 2) + 'px'; w.style.left = Math.round(Math.max(2, m.right - 420)) + 'px'; w.style.width = Math.min(innerWidth - 4, 420) + 'px'; }
    else { w.style.top = Math.round(a.bottom + 4) + 'px'; w.style.left = ''; w.style.width = ''; }
    var room = innerHeight - parseFloat(w.style.top) - 4; if (w.offsetHeight > room) w.style.scale = Math.max(.7, room / w.offsetHeight).toFixed(3);
  }
  function winSync() { var g = G(), c = $('#app').classList, ph = !c.contains('wide') && !c.contains('tbl'); c.toggle('drawer', ph); if (!ph) { winSet(g && mustPick() && !c.contains('wide') ? 'mkt' : null); return overTray(); } overTray(); winSet(ph && g && !g.over ? winNeed() || (g.turn === 0 && !U.busy ? WIN.man : null) : null); }
  function winTap(w) { if (WIN.open === w) { WIN.man = null; if (winNeed() === 'mkt' && U.mode === 'res') { U.mode = null; U.resGold = null; } } else WIN.man = w; LS('oa_win', WIN.man || null); render(); }
  function layout() {
    layoutGrid(); fitStatus(); if (WIN.open) overTray();
  }
  function layoutGrid() {
    fixInsets(); var app = $('#app'), wide = innerWidth >= 1000 && innerHeight >= 560, land = innerWidth > innerHeight, st = document.documentElement.style, bar = $('#bar'), x2 = !!(G() && G().x2), W;
    function put(cell, cw, ch, dw, rg) { st.setProperty('--cell', Math.floor(cell) + 'px'); st.setProperty('--cw', Math.floor(cw) + 'px'); st.setProperty('--ch', Math.floor(ch) + 'px'); st.setProperty('--dw', Math.floor(dw) + 'px'); st.setProperty('--rg', Math.floor(rg) + 'px'); st.setProperty('--mh', 3 * Math.floor(ch) + 2 * Math.floor(rg) + 4 + 'px'); if (x2) st.setProperty('--ww', Math.floor(wide ? (2 * cw - 12) / 3 : Math.min(cw, (Math.min(W, 560) - dw - 3 * cw - 38) / 3)) + 'px'); }
    app.classList.toggle('wide', wide); if (wide) app.classList.remove('tbl', 'lnd');
    var home = wide ? $('#say') : $('#side'); if ($('#sact').parentNode !== home) { home.appendChild($('#sact')); home.appendChild($('#sfav')); }   // PC: the buttons stand in the line's own box
    var cs = getComputedStyle(app), H = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); W = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var say = $('#say'), hd = function () { return getComputedStyle(bar).position === 'relative' ? say.offsetHeight : bar.offsetHeight + say.offsetHeight + 5; };
    app.classList.toggle('nar', wide && W < 1100); app.classList.toggle('big', wide && W >= 1500 && innerHeight >= 1000); app.classList.toggle('low', wide && innerHeight < 740); app.classList.remove('tiny'); var free = H - hd() - $('#rival').offsetHeight - $('#me').offsetHeight;
    if (wide) {
      // one stack in the middle: market, line, tray; the two mats left and right of the tray
      var MH = H - say.offsetHeight - 36, chw = Math.min((MH - 20) / 5.5, W * .115), cl = Math.max(40, Math.min(chw * .52, 130)); chw = Math.min(chw, (MH - 20 - 5 * cl) / 3); var cww = Math.min(chw / 1.12, 215), dw = Math.max(60, Math.min(100, cww * .6)), rg = Math.min(14, Math.max(6, (MH - 16 - 3 * chw - 5 * cl) / 2));
      put(cl, cww, chw, dw, rg);
      var pw = 5 * Math.floor(cww) + Math.floor(dw) + 50, bw = 5 * Math.floor(cl) + 14, gp = Math.max(40, (pw - bw) / 2 - 12), mat = Math.min(Math.max(424, W * .207, gp + 212), (W - bw - 24) / 2); st.setProperty('--bw', bw + 'px'); st.setProperty('--gp', Math.floor(gp) + 'px'); st.setProperty('--fl', Math.floor(Math.max(0, mat - gp - 12)) + 'px');
      return;
    }
    var lnd = land && H >= 350 && W >= 640; app.classList.toggle('lnd', lnd);
    if (lnd) {
      app.classList.add('tbl'); app.classList.remove('tiny'); var mh = H - say.offsetHeight - $('#rival').offsetHeight - $('#me').offsetHeight - 15, lc = Math.min(64, (mh - 14) / 5), mw = W - 5 * Math.floor(lc) - 14 - 100 - 12, lw = Math.min((mw - 36 - 25) / 5, (mh - 14) / 3 / 1.1, 88);
      put(lc, lw, Math.min((mh - 14) / 3, lw * 1.36), 36, 5); if (x2) st.setProperty('--ww', Math.floor(Math.min(lw, (mw - 36 - 3 * lw - 26) / 3)) + 'px'); return;
    }
    var html0 = document.documentElement, SIDE = 132, BW = 16, cell = 0, ch = 0, dk = 36, cwMax = Math.min((W - dk - 25) / 5, x2 ? (W - dk - 172) / 3 : 999), fr = free - 22;
    if (!land) for (var c = Math.floor(Math.min((W - SIDE - BW - 8) / 5, 96)); c >= 40; c--) { ch = (fr - 5 * c - BW - 10) / 3; if (ch >= Math.min(76, cwMax * 1.2) || c <= 41 && ch >= (html0.classList.contains('camp') ? 60 : 66)) { cell = c; break; } }
    app.classList.toggle('tbl', !!cell);
    if (cell) { var cw = Math.min(cwMax, ch / 1.14); ch = Math.min(ch, cw * 1.36); put(cell, cw, ch, dk, Math.max(5, Math.min(12, (fr - 5 * cell - BW - 3 * ch) / 3))); }
    else {
      var dh = $('#dock').offsetHeight; if (!land && (fr - dh - BW) / 5 < 38) { app.classList.add('tiny'); dh = $('#dock').offsetHeight; fr = H - hd() - $('#rival').offsetHeight - $('#me').offsetHeight - 22; }
      cw = Math.min((Math.min(W, 540) - 66) / 5, 88); if (x2) cw = Math.min(cw, (Math.min(W, 540) - 218) / 3);
      put(Math.max(30, land ? Math.min((H - hd() - BW - 12) / 5, (W * .52 - 150) / 5) : Math.min((W - SIDE - BW - 8) / 5, (fr - dh - BW) / 5)), cw, cw * 1.22, dk, 7);
      var dr = $('#dock').getBoundingClientRect(); st.setProperty('--dockh', dr.height ? Math.round(innerHeight - dr.top + 4) + 'px' : '0px');
    }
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
      E.toks(b).forEach(function (c) { add(st + ' .col[data-c="' + c + '"]', B.t[c] - A0.t[c]); add(st + ' .col[data-c="' + c + '"] .bn', (ba[c] || 0) !== (bb[c] || 0)); });
      [E.points(B) - E.points(A0), E.crowns(B) - E.crowns(A0), E.bestColour(B).v - E.bestColour(A0).v].forEach(function (d) { add(st + ' .race>span:nth-child(' + n++ + ')', d); });
      add(favSel(p), B.fav - A0.fav);
      var out1 = p && moves.some(function (m) { return m.t === 'buy' && m.res !== undefined && m.t === 'buy'; }), in1 = p && moves.some(function (m) { return m.t === 'reserve'; }); add(st + ' .resb', B.res.length - A0.res.length || (out1 && in1 ? '\u22121 +1' : 0)); add(st + ' .patn', B.roy.length - A0.roy.length);
    });
    add('#sfav .sbox', a.fav !== b.fav); a.royals.forEach(function (n) { if (b.royals.indexOf(n) < 0) add('#spat .pat[data-pt="' + n + '"]', true); });
    moves.forEach(function (m) { if ((m.t === 'buy' || m.t === 'reserve') && m.res === undefined) add(m.deck ? '.card.back[data-deck="' + m.l + '"]' : '.card[data-l="' + m.l + '"][data-i="' + m.i + '"]', m.deck ? -1 : 'new'); if (m.t === 'shop' || m.t === 'gift' && !m.deck) add('.card.work[data-shop="' + m.i + '"]', 'new'); });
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
    var L = rec.lines.slice(); if (L.filter(function (x) { return x === 'went again'; }).length > 1) L = L.reduce(function (o, x) { if (x === 'went again') o.t = 1; else { o.push((o.t ? 'then ' : '') + x); o.t = 0; } return o; }, []);
    var spent = rec.moves.filter(function (m) { return m.t === 'fav'; }).length, his = b.pl[1].fav - a.pl[1].fav + spent, my = b.pl[0].fav - a.pl[0].fav, z = L.pop();
    if (L.join().length + z.length > 72) L = L.map(function (x) { return x.replace(/^(spent a Favour) on .*/, '$1'); });   // the line has three rows at most
    return 'Rival ' + (L.length ? L.join(', ') + (L.length > 1 ? ', ' : ', then ') : '') + z + (his > 0 ? ' and gained a Favour' : '') + (my > 0 ? '; you got a Favour' : my < 0 ? '; it was your Favour' : '');
  }
  function favSel(p) { return seatOf(p) + ' :is(.favs,.favb)'; }
  function setFav(p, n) { var e = document.querySelector(favSel(p)); if (e) e.innerHTML = OART.icon(n || e.tagName === 'BUTTON' ? 'scroll' : 'scroll0') + n; ring(favSel(p), !p); bump(e); }
  function setKept(p, n) { var e = document.querySelector(seatOf(p) + ' .resb'); if (e) e.innerHTML = OART.icon('cardi') + n + '<small>/' + E.resLim(G().pl[p], G()) + '</small>'; ring(seatOf(p) + ' .resb', !p); bump(e); }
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
      card: m.t === 'shop' || m.t === 'gift' ? q(m.deck ? '[data-shopdeck]' : '.card.work[data-shop="' + m.i + '"]') : m.t === 'peek' ? q('.card.back[data-deck="' + g.pend.l + '"]') : m.t === 'buy' || m.t === 'reserve' || m.t === 'keep' ? (m.res !== undefined ? (p ? q('#rival .resb') : $('#resbtn')) : m.deck ? q('.card.back[data-deck="' + m.l + '"]') : q('.card[data-l="' + m.l + '"][data-i="' + m.i + '"]')) : null };
    x.cardR = rectOf(x.card); x.cellR = x.cells.map(rectOf);
    if (hot() && !U.replay) { if (!U.rec || U.rec.g !== g) U.rec = { g: g, before: E.clone(g), moves: [], lines: [], seeds: [] }; U.rec.seeds.push(g.seed); U.rec.moves.push(m); if (m.t !== 'done') U.rec.lines.push(part(m, g, p)); }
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
        var from = m.t === 'steal' ? rectOf(colEl(1 - p, t)) : m.t === 'bag' ? rectOf(bagEl()) : x.cellR[i];
        if (m.t === 'steal') bump(colEl(1 - p, t), -1); else setTimeout(hideGem, i * 170, x.cells[i]);
        if (m.t === 'steal') ring(seatOf(1 - p) + ' .col[data-c="' + t + '"]', !p);
        jobs.push(fly(from, gmH(t), colEl(p, t), 38, 700, i * 170).then(function () { if (dead()) return; bump(colEl(p, t), 1); ring(seatOf(p) + ' .col[data-c="' + t + '"]', !p); SND.clink(1); }));
      });
      await Promise.all(jobs); if (dead()) return;
    }
    if (m.t === 'keep' || m.t === 'peek') { if (x.card && m.t === 'keep' && !m.deck) x.card.style.visibility = 'hidden'; await fly(x.cardR, m.t === 'keep' && !m.deck || !p && !hot() ? bigCard(ev.id) : '<div class="card back k' + (E.card(ev.id).lvl) + '" style="--dw:100%;--ch:100%"></div>', document.querySelector(seat + ' .resb'), x.cardR ? x.cardR.width : 60, 850); if (dead()) return; setKept(p, P.res.length); }
    if (m.t === 'gift') { if (x.card && !m.deck) x.card.style.visibility = 'hidden'; await fly(x.cardR, bigWork(ev.id), colEl(p, 'v'), x.cardR ? Math.max(58, x.cardR.width) : 60, 900); if (dead()) return; SND.buy(); }
    if (m.t === 'end') {   // the glass goes into the bag; then the patron comes, or the deck is opened
      await Promise.all(ev.paid.map(function (k, j) { var e = colEl(p, k); bump(e, -1); return fly(rectOf(e), gmH(k), bagEl(), 32, 650, 110 * j); })); if (dead()) return;
      if (G().pl[p].fav < x.favs[p]) { setFav(p, G().pl[p].fav); await scroll(p, -1, [G().pl[0].fav, G().pl[1].fav], G().fav, dead); if (dead()) return; }
      if (m.roy !== undefined) { SND.win(); await fly(rectOf(document.querySelector('.pat[data-pt="' + m.roy + '"]')), OART.patron(m.roy), document.querySelector(seat + ' .patn') || document.querySelector(seat + ' .race'), 48, 900); if (dead()) return; }
    }
    if (m.t === 'reserve') {
      hideGem(x.cells[0]); await fly(x.cellR[0], gmH('o'), colEl(p, 'o'), 38, 700); if (dead()) return; bump(colEl(p, 'o'), 1); ring(seatOf(p) + ' .col[data-c="o"]', !p); SND.clink(1);
      if (x.card && !m.deck) x.card.style.visibility = 'hidden';
      await fly(x.cardR, m.deck ? '<div class="card back k' + (m.l + 1) + '" style="--dw:100%;--ch:100%"></div>' : bigCard(ev.id), document.querySelector(seat + ' .resb'), x.cardR ? x.cardR.width : 60, 850); if (dead()) return;
      setKept(p, P.res.length);
    }
    if (m.t === 'buy' || m.t === 'shop') {
      var pay = ev.pay.pay, n = 0, lst = []; Object.keys(pay).forEach(function (k) { for (var j = 0; j < pay[k]; j++) lst.push(k); }); for (var o = 0; o < ev.pay.gold; o++) lst.push('o');
      jobs = lst.map(function (k) { var e = colEl(p, k); setTimeout(function () { if (dead()) return; bump(e, -1); if (k === 'o') ring(seatOf(p) + ' .col[data-c="o"]', !p); }, n * 110); return fly(rectOf(e), gmH(k), bagEl(), 32, 650, 110 * n++); });
      if (jobs.length) { SND.clink(2); await Promise.all(jobs); if (dead()) return; }
      if (m.res !== undefined) setKept(p, P.res.length);
      var sh = m.t === 'shop', c = sh ? { b: 'v' } : E.card(ev.id), to = colEl(p, c.b && c.b !== 'x' ? c.b : 'o'); if (m.res === undefined && x.card) x.card.style.visibility = 'hidden';
      await fly(x.cardR, sh ? bigWork(ev.id) : bigCard(ev.id), c.b && c.b !== 'x' ? to : document.querySelector(seat + ' .race'), x.cardR ? Math.max(58, x.cardR.width) : 60, 900); if (dead()) return;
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
    if (ev.again) { caption(p ? 'Encore: the rival goes again' : 'Encore: you go again', G().x2 ? '' : 'From the jewel\'s power'); await hold(1300); if (dead()) return; }
    if (!p) U.say = U.sub = null;   // the rival's caption stays until its step is closed (aiTurn)
    U.actor = p ? 1 : undefined;
  }
  function bigWork(id) { return '<div class="card work" style="--ww:100%;--ch:100%">' + workHtml(id) + '</div>'; }
  function bigCard(id) { return '<div class="' + cardCls(id) + '" style="--cw:100%;--ch:100%">' + cardHtml(id) + '</div>'; }
  function dealt(l, i) { var c = document.querySelector('.card[data-l="' + l + '"][data-i="' + i + '"]'), a = rectOf(document.querySelector('.card.back[data-deck="' + l + '"]')), b = rectOf(c); if (c && a && a.width && b && c.animate && !calm()) c.animate([{ transform: 'translateX(' + (a.left - b.left) + 'px)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.3,.6,.3,1)' }); }
  function after() {
    // one colour to match is no choice: match it, do not ask
    var w = U.G && !U.G.over && U.G.pend && U.G.pend.h === 'wild' && human() && E.validMoves(U.G); if (w && w.length === 1) return act(w[0]);
    var g = G();
    if (g.over) { save(true); setTimeout(result, 900); return; }
    if (g.turn === 1) { if (hot()) passOn(); else aiTurn(); return; }
    if (g.pend && g.pend.h === 'royal') patronPick();
    render(); if (g.pend && g.pend.h === 'end') endSheet(); if (g.pend && g.pend.h === 'peek') peekSheet();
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
  function many(c, n) { return n < 2 ? NAME[c] : n + ' ' + (c === 'r' ? 'Rubies' : c === 'k' || c === 'o' || c === 'v' ? NAME[c] : NAME[c] + 's'); }
  function gems(list) { var a = {}; list.forEach(function (t) { a[t] = (a[t] || 0) + 1; }); return Object.keys(a).map(function (k) { return many(k, a[k]); }).join(', '); }
  // one wording for the caption, the recap and the log: "Rival takes Pearl, 2 Rubies" / "Rival took ..."
  function moveLine(m, g, p, past) {
    var w = p ? 'Rival ' : 'You ', v = function (base, s, ed) { return w + (past ? ed : p ? s : base) + ' '; }, own = p ? 'your ' : "the rival's ";
    if (m.t === 'take') return v('take', 'takes', 'took') + gems(m.cells.map(function (s) { return g.board[s]; }));
    if (m.t === 'buy') { var c = E.card(m.res !== undefined ? g.pl[p].res[m.res] : g.pyr[m.l][m.i]); return v('buy', 'buys', 'bought') + (c.b && c.b !== 'x' ? an(NAME[c.b]) + ' ' + TIER[c.lvl - 1] : an(TIER[c.lvl - 1])) + (c.pts ? ', ' + plural(c.pts, 'point') : ''); }
    if (m.t === 'reserve') return v('keep', 'keeps', 'kept') + (m.deck ? 'a hidden ' : 'a ') + TIER[m.l] + ' and ' + (past ? 'took' : p ? 'takes' : 'take') + ' a Gold';
    if (m.t === 'shop' || m.t === 'gift') return v.apply(null, m.t === 'shop' ? ['buy', 'buys', 'bought'] : ['take', 'takes', 'took']) + (m.deck ? 'the top workshop card' : 'the ' + E.SHOP[g.shop[m.i]].n);
    if (m.t === 'end') return v('use', 'uses', 'used') + 'the ' + E.SHOP[m.id].n + (m.roy !== undefined ? ' for ' + PAT[m.roy].n : '');
    if (m.t === 'keep') return v('keep', 'keeps', 'kept') + (m.deck ? 'a hidden ' : 'a ') + TIER[m.l];
    if (m.t === 'peek') return v('keep', 'keeps', 'kept') + 'one of 3 ' + TIER[g.pend.l] + 's';
    if (m.t === 'many' || m.t === 'fav2') return v('take', 'takes', 'took') + an(NAME[g.board[m.cell]]);
    if (m.t === 'bag') return v('draw', 'draws', 'drew') + 'from the bag';
    if (m.t === 'done') return v('stop', 'stops', 'stopped') + 'there';
    if (m.t === 'refill') return v('refill', 'refills', 'refilled') + 'the tray';
    if (m.t === 'fav') return v('spend', 'spends', 'spent') + 'a Favour on ' + an(NAME[g.board[m.cell]]);
    if (m.t === 'steal') return v('take', 'takes', 'took') + own + NAME[m.c];
    if (m.t === 'tok') return v('take', 'takes', 'took') + 'one more ' + NAME[g.board[m.cell]];
    if (m.t === 'royal') return v('win', 'wins', 'won') + PAT[m.id].n + ', ' + plural(E.royal(m.id).pts, 'point');
    if (m.t === 'disc') return v('return', 'returns', 'returned') + an(NAME[m.c]);
    if (m.t === 'wild') return v('match', 'matches', 'matched') + 'the jewel to ' + NAME[m.c];
    return v('pass', 'passes', 'passed').trim();
  }
  function part(m, g, p) { return m.t === 'reserve' ? 'kept a ' + (m.deck ? 'hidden ' : '') + TIER[m.l] + ' and a Gold' : moveLine(m, g, p, true).replace(/^(Rival|You) /, '').replace(/ the tray$/, '').replace(m.t === 'buy' || m.t === 'royal' ? /, \d+ points?$/ : /$^/, ''); }
  // the second caption line: the result in words
  function detail(m, g, p) {
    if (m.t === 'buy') { var c = E.card(m.res !== undefined ? g.pl[p].res[m.res] : g.pyr[m.l][m.i]), a = []; if (c.b === 'x') a.push('It joins one colour'); else if (c.b) a.push(NAME[c.b] + ' now costs ' + (p ? 'the rival ' : 'you ') + c.n + ' less'); if (c.cr) a.push('+' + plural(c.cr, 'crown')); if (c.ab && a.length < 2) a.push('power: ' + ABN[c.ab]); return a.join(', '); }
    if (m.t === 'shop' || m.t === 'gift' && !m.deck) return workWords(g.shop[m.i])[1];
    if (m.t === 'end') return workWords(m.id)[1];
    if (m.t === 'reserve' || m.t === 'keep' || m.t === 'peek') return (p ? 'Only the rival' : 'Only you') + ' can buy it now';
    if (m.t === 'disc') return '10 tokens is the limit';
    if (m.t === 'steal') return 'Pinch, the jewel\'s power';
    if (m.t === 'tok' && g.pend.roy === undefined) return 'Polish, the jewel\'s power';
    if (g.pend && g.pend.roy !== undefined && m.t !== 'done') return 'From ' + PAT[g.pend.roy].n;
    if (m.t === 'royal') return 'A patron visits: ' + (p ? 'the rival' : 'you') + ' reached ' + (g.pl[p].roy.length ? 6 : 3) + ' crowns';
    if (m.t === 'fav') return 'The scroll goes back to the pile';
    if (m.t === 'take') { var n = E.held(g.pl[p]) + m.cells.length; return p ? 'The rival now holds ' + n : 'You now hold ' + n + '. ' + (n > lim().hand ? 'Return ' + (n - lim().hand) + ' first' : 'Then ' + who(1) + ' plays'); }
    return '';
  }
  // why he takes these gems: the market jewel they bring closest (never one he keeps: that may be secret)
  function aim(m, g) {
    var P = g.pl[1], Q = E.clone(P), best = null; m.cells.forEach(function (s) { Q.t[g.board[s]]++; });
    g.pyr.forEach(function (row) { row.forEach(function (id) { if (id === null) return; var a = E.price(P, id), b = E.price(Q, id); if (a.why || b.short >= a.short) return; var c = E.card(id), v = A.worth(c) / (1 + b.short * .9); if (!best || v > best.v) best = { v: v, c: c, n: b.short }; }); });
    return best && (best.n ? 'Still needs ' + plural(best.n, 'gem') + ' for the ' : 'Now it can buy the ') + (best.c.b && best.c.b !== 'x' ? NAME[best.c.b] + ' ' : '') + TIER[best.c.lvl - 1];
  }
  function reason(m, g, next) {
    return m.t === 'take' && aim(m, g) || (m.t === 'fav' && next && next.t === 'buy' ? 'To pay for a jewel right after' : m.t === 'refill' ? 'To get fresh gems' : m.t === 'wild' ? 'The jewel counts as that colour' : detail(m, g, 1));
  }
  // before the rival moves: say it, ring what it touches, wait long enough to read
  function rivalShow(m, why) {
    var g = G(), q = function (s) { return document.querySelector(s); }, sw = m.t === 'shop' || m.t === 'gift', jw = sw || m.t === 'keep' || (m.t === 'buy' || m.t === 'reserve') && m.res === undefined;
    if (jw) { U.look = 1; winSync(); }
    unring(); caption(moveLine(m, g, 1), why);
    if (m.t === 'fav') ring(favSel(1), false);
    (m.cells || (m.cell !== undefined ? [m.cell] : m.gold !== undefined ? [m.gold] : [])).forEach(function (s) { var e = q('.cell[data-cell="' + s + '"]'); if (e) e.classList.add('rv'); });
    if (m.t === 'steal') { var s = colEl(0, m.c); if (s) s.classList.add('src'); }
    if (m.t === 'disc' || m.t === 'wild') { var d = colEl(1, m.c); if (d) d.classList.add('src'); }
    if (jw) { var c = sw ? q(m.deck ? '[data-shopdeck]' : '.card.work[data-shop="' + m.i + '"]') : m.deck ? q('.card.back[data-deck="' + m.l + '"]') : q('.card[data-l="' + m.l + '"][data-i="' + m.i + '"]'); if (c) c.classList.add('rvp'); }
  }
  var aiRun = 0;
  // plays the given moves on the table, one at a time: point and say why, move, rest. The live turn and Show again both use it
  async function playRival(seq, dead, rec, seeds) {   // seeds: Show again deals the bag exactly as it fell
    for (var i = 0; i < seq.length; i++) {
      if (seeds) G().seed = seeds[i];
      var m = seq[i], quick = m.t === 'refill', ln = part(m, G(), 1);
      if (!U.replay) logMove(m, 1);
      var why = reason(m, G(), seq[i + 1]); rivalShow(m, why);
      await hold(quick ? 350 : SPEED[speed()].point); if (dead()) return;
      if (rec.seeds) rec.seeds.push(G().seed); var ev = doMove(m, why); rec.moves.push(m); if (m.t !== 'done') rec.lines.push(ln); if (ev.again) rec.lines.push('went again');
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
    var run = ++aiRun, rec = { moves: [], lines: [], seeds: [] }; U.busy = U.rival = true; U.recap = null; U.say = U.sub = null; render();
    (async function () {
      var dead = function () { return run !== aiRun; };
      if (!G().n && G().first === 1) { caption('You go second: you start with a Favour', ''); if (await startFav(dead)) await hold(1200); if (dead()) return; U.say = U.sub = null; status(); }
      var before = E.clone(G());
      await hold(600);
      while (!dead() && G() && G().turn === 1 && !G().over) {
        while (window.GXR && GXR.isOpen()) await new Promise(function (r) { setTimeout(r, 300); });   // the rival waits while the rules are read
        if (dead()) return;
        var seq = A.pick(G(), U.level); if (!seq.length) break;
        await playRival(seq, dead, rec);
      }
      if (dead()) return;
      rivalDone(); if (!G().over && rec.moves.length) U.last = { g: G(), before: before, moves: rec.moves, seeds: rec.seeds, line: summary(before, G(), rec), marks: marksOf(before, G(), rec.moves), ghosts: ghostsOf(before, rec.moves, rec.seeds) };
      render(); after();
    })();
  }
  // two people: cover the table, turn it round, and hand over. The last turn stays ringed for the other one, just like a rival's turn
  function passOn() {
    var g = G(), R = U.rec && U.rec.g === g ? U.rec : null; U.rec = null; E.flip(g); g.who = 1 - g.who;
    if (R) { E.flip(R.before); U.last = { g: g, before: R.before, moves: R.moves, seeds: R.seeds, line: summary(R.before, g, R), marks: marksOf(R.before, g, R.moves), ghosts: ghostsOf(R.before, R.moves, R.seeds) }; }
    save(); cover(); render();
  }
  function cover() {
    closeSheet(); var d = document.createElement('div'); d.id = 'pass'; d.className = 'modal'; d.setAttribute('data-lock', '1'); d.setAttribute('role', 'dialog');
    d.innerHTML = '<h2>' + who(0) + '</h2><p>Your turn. Take the device.</p><button class="btn pri" type="button">I am ' + who(0) + '</button>'; document.body.appendChild(d);
    d.querySelector('button').onclick = function () { closeSheet(); after(); };
  }
  // which gem he took from which space, read by playing his moves once more on a copy
  function ghostsOf(before, moves, seeds) {
    var g = E.clone(before), o = {};
    moves.forEach(function (m, i) { g.seed = seeds[i]; (m.cells || [m.cell, m.gold]).forEach(function (s) { if (s !== undefined) o[s] = g.board[s]; }); E.performMove(g, m); });
    Object.keys(o).forEach(function (s) { if (g.board[s]) delete o[s]; }); return o;
  }
  // Show again: his moves on a copy of the table as it was; the live game waits and comes back untouched
  function replay() {
    var L = last(), run; if (!L || !human() || U.tut) return;
    closeSheet(); run = ++aiRun; U.sel = []; U.why = null; U.mode = null; U.resGold = null; U.recap = null; U.replay = U.G; U.busy = U.rival = true; U.G = E.clone(L.before); unring(); render(); caption("Once more: the rival's turn", '');
    var dead = function () { return run !== aiRun; };
    hold(900).then(function () { return dead() ? 0 : playRival(L.moves, dead, { moves: [], lines: [] }, L.seeds); }).then(function () { if (dead()) return; U.G = U.replay; U.replay = null; rivalDone(); render(); });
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
  // a small window opens over the thing it speaks of, never at the far edge
  function beside(d, at) { var w = d.offsetWidth, h = d.offsetHeight; d.style.right = d.style.bottom = 'auto'; d.style.transform = 'none'; d.style.left = Math.round(Math.max(0, Math.min(innerWidth - w, at.left + at.width / 2 - w / 2))) + 'px'; d.style.top = Math.round(Math.max(4, Math.min(innerHeight - h - 4, at.top + at.height / 2 - h / 2))) + 'px'; }
  function zoom(src) {
    var g = G(), P = g.pl[0], shop = src.shop !== undefined, id = shop ? g.shop[src.shop] : src.res !== undefined ? P.res[src.res] : g.pyr[src.l][src.i], c = shop ? E.SHOP[id] : E.card(id), use = {}, best = g.x2 && E.price(P, id, null, null, shop).ok ? null : E.bestUse(P, id, null, shop);
    if (best && E.price(P, id, null, best, shop).ok) use = E.clone(best);   // the workshop steps in by itself when I could not pay otherwise
    var pr = E.price(P, id, null, use, shop), buyM = shop ? { t: 'shop', i: src.shop } : src.res !== undefined ? { t: 'buy', res: src.res } : { t: 'buy', l: src.l, i: src.i };
    var gold = U.resGold !== null ? U.resGold : g.board.indexOf('o');
    var resM = !shop && src.res === undefined && gold >= 0 ? { t: 'reserve', gold: gold, l: src.l, i: src.i } : null;
    var able = function () { if (Object.keys(use).length) buyM.use = use; else delete buyM.use; return human() && !g.pend && legalMove(buyM); }, canBuy = able(), canRes = human() && !g.pend && resM && legalMove(resM);
    if (U.tut && U.tut.allow) { if (canBuy && !U.tut.allow(buyM, true)) canBuy = false; if (canRes && !U.tut.allow(resM, true)) canRes = false; }
    var h = shop ? '<div class="zoom"><div class="card work">' + workHtml(id) + '</div><div class="info"><h3>' + c.n + '</h3><p><b>' + workWords(id)[0] + '.</b> ' + workWords(id)[1] + '</p>' : '<div class="zoom"><div class="' + cardCls(id) + '">' + cardHtml(id) + '</div><div class="info"><h3>' + (c.b && c.b !== 'x' ? NAME[c.b] + ' ' : '') + TIER[c.lvl - 1] + '</h3>';
    if (!shop) { if (c.b === 'x') h += '<p>Joins one of your colours and makes it 1 cheaper.</p>'; else if (c.b) h += '<p>Every jewel you buy later costs ' + c.n + ' ' + NAME[c.b] + ' less.</p>'; else h += '<p>No colour. Worth points only.</p>'; }
    if (c.pts || c.cr) h += '<p>' + [c.pts ? plural(c.pts, 'point') : '', c.cr ? plural(c.cr, 'crown') : ''].filter(Boolean).join(' · ') + '</p>';
    if (c.ab) h += '<p><b>' + ABN[c.ab] + ':</b> ' + ABT[c.ab] + '</p>';
    if (pr.why === 'wild') h += '<p>You need a coloured jewel first.</p>';
    else if (pr.ok || g.x2) h += '<div class="pay" id="paybox"></div><div class="uses" id="uses"></div><div class="goldswap" id="goldswap"></div>';
    else { var bn = E.bonuses(P), nd = {}; Object.keys(c.c).forEach(function (k) { var v = Math.max(0, c.c[k] - (k === 'p' ? 0 : bn[k] || 0)); if (v) nd[k] = v; }); h += '<div class="pay">Costs you ' + chips(nd, 0) + '</div><p>You are short ' + plural(pr.short, 'gem') + ' (gold counts as any).</p>'; }
    h += '</div></div>' + (!U.tut && human() && !g.pend && (canBuy || canRes) ? '<p class="ask">' + (canBuy && canRes ? 'Buy it now, or keep it for later?' : canBuy ? 'Buy it now?' : 'Keep it for later, and take a Gold?') + '</p>' : '') + (U.tut ? '<p class="lsn">' + (c.ab === 'token' ? 'Its power gives one more gem. Tap Buy.' : c.cr ? 'Its crowns count toward a patron. Tap Buy.' : canBuy ? 'Cost is at the bottom. Tap Buy.' : 'Cost is at the bottom of the card.') + '</p>' : '') + '<div class="acts"><button class="btn pri" data-buy' + (canBuy ? '' : ' disabled') + '>Buy</button>';
    if (src.res === undefined && !shop) h += '<button class="btn" data-res' + (canRes ? '' : ' disabled') + '>Keep<small' + (canRes ? '>+1 Gold' : ' class="why">' + (!lim().res ? 'Not at this stop' : P.res.length >= E.resLim(P, g) ? E.resLim(P, g) + ' kept already' : gold < 0 ? 'No gold on the board' : '+1 Gold')) + '</small></button>';
    h += '</div>';
    var from = document.querySelector(shop ? '[data-shop="' + src.shop + '"]' : src.res !== undefined ? '#resbtn' : '#pyr .card[data-l="' + src.l + '"][data-i="' + src.i + '"]'), at = from && from.getBoundingClientRect(), d = sheet(h); d.classList.add('at');
    var b = d.querySelector('[data-buy]'); if (b) b.onclick = function () { act(buyM); };
    // my workshop's discounts: a tap spends one more glass there, another tap after the last takes them back. U.use = what is chosen
    function usable() {
      var o = [], bn = E.bonuses(P), need = function (k) { return (c.c[k] || 0) > (bn[k] || 0); };
      if (g.x2 && !pr.why) P.shop.forEach(function (s) { var S = E.SHOP[s]; if (P.used[s]) return; if (S.k === 'dye' && need(S.a)) o.push([s, S.a, 2, 1]); if (S.k === 'milk' && need('p')) o.push([s, 'p', 1, 1]); if (S.k === 'mix' || S.k === 'deep') E.COLS.forEach(function (k) { if (need(k)) o.push([s, k, S.k === 'mix' ? 1 : 3, S.k === 'mix' ? 1 : 2]); }); });
      return o;
    }
    function count(s, k) { var v = use[s]; return v === undefined ? 0 : typeof v === 'number' ? v : v.split(k).length - 1; }
    function tapUse(s, k) {
      var S = E.SHOP[s], v = use[s], n = S.k === 'mix' ? E.COLS.filter(function (x) { return true; }).map(function (x) { return new Array(count(s, x) + (x === k ? 1 : 0) + 1).join(x); }).join('') : S.k === 'deep' ? k : (v || 0) + 1;
      var tryIt = E.clone(use); tryIt[s] = n; if (v !== n && E.price(P, id, null, tryIt, shop).why !== 'use') { use = tryIt; return; }
      if (S.k === 'mix' && v.split(k).join('')) use[s] = v.split(k).join(''); else delete use[s];
    }
    function paintUse() {
      var u = d.querySelector('#uses'), l = usable(); U.use = use; if (!u) return; pr = E.price(P, id, null, use, shop); swap = {}; paint();
      var have = P.t.v || 0, off = function (x) { return !count(x[0], x[1]) && have < x[3] && !(P.t.o > 0 && x[2] > x[3]); };
      u.innerHTML = l.length ? '<p>' + (l.every(off) ? (have ? 'Not enough glass for your workshop.' : 'You have no glass.') : 'Your workshop: tap to spend glass.') + '</p><div class="gsr">' + l.map(function (x) { var n = count(x[0], x[1]); return '<button class="btn usb' + (n ? ' on' : '') + '"' + (off(x) ? ' disabled' : '') + ' data-use="' + x[0] + ':' + x[1] + '" aria-pressed="' + !!n + '" aria-label="' + E.SHOP[x[0]].n + ': ' + x[3] + ' glass for ' + x[2] + ' ' + NAME[x[1]] + (n ? ', ' + n + ' times' : '') + '">' + (x[3] * Math.max(1, n)) + OART.gm('v') + '<span>\u2212' + (x[2] * Math.max(1, n)) + '</span>' + OART.gm(x[1]) + '</button>'; }).join('') + '</div>' : '';
      [].forEach.call(u.querySelectorAll('[data-use]'), function (e) { e.onclick = function () { var a = e.dataset.use.split(':'); tapUse(+a[0], a[1]); paintUse(); }; });
    }
    // spare gold: tap a gem of the payment to keep it and pay a gold for it, tap again to take that back
    var sw = d.querySelector('#goldswap'), swap = {};
    function paint() {
      var q = Object.keys(swap).length ? E.goldPay(P, pr, swap) : pr, left = P.t.o - q.gold, all = [];
      if (Object.keys(swap).length) buyM.gold = swap; else delete buyM.gold;
      var may = able(); if (U.tut && U.tut.allow && may && !U.tut.allow(buyM, true)) may = false; b.disabled = !may;
      d.querySelector('#paybox').innerHTML = pr.ok ? 'You pay ' + chips(q.pay, q.gold) + (q.gold ? '<small class="gfor">Gold stands in for the gem you ' + (Object.keys(swap).length ? 'keep' : 'lack') + '.</small>' : '') : 'You are short ' + plural(pr.short, 'token') + ' (gold counts as any).';
      if (!may || U.tut || !(P.t.o > pr.gold && Object.keys(pr.pay).length)) { sw.innerHTML = ''; return; }
      Object.keys(pr.pay).forEach(function (k) { for (var n = 0; n < pr.pay[k]; n++) { var on = n < (swap[k] || 0); all.push('<button class="gsw' + (on ? ' on' : '') + '" data-k="' + k + '" data-on="' + (on ? 1 : 0) + '"' + (on || left > 0 ? '' : ' disabled') + ' aria-pressed="' + on + '" aria-label="' + NAME[k] + (on ? ': paid with gold' : ': pay with gold instead') + '">' + OART.gm(on ? 'o' : k) + '</button>'); } });
      sw.innerHTML = '<p>' + (left ? 'Tap a gem to pay gold instead.' : 'No more gold.') + ' You hold ' + P.t.o + ' gold.</p><div class="gsr">' + all.join('') + '</div>';
      [].forEach.call(sw.querySelectorAll('.gsw'), function (e) { e.onclick = function () { var k = e.dataset.k; swap[k] = (swap[k] || 0) + (e.dataset.on === '1' ? -1 : 1); if (!swap[k]) delete swap[k]; paint(); }; });
    }
    U.use = use; if (sw) paintUse();
    var r = d.querySelector('[data-res]'); if (r) r.onclick = function () { act(resM); };
    if (at && at.width) beside(d, at);
  }
  function shopDeckInfo() { var g = G(); sheet('<div class="zoom"><div class="card back wback" style="--dw:90px;--ch:118px">' + OART.icon('wk-back') + '<span class="left">' + g.shopDeck.length + '</span></div><div class="info"><h3>Workshop deck</h3><p>' + g.shopDeck.length + ' left. 3 cards are for sale beside the Tiaras.</p><p>You cannot keep a workshop card with gold.</p></div></div>'); }
  function workPanel(p) { var P = G().pl[p]; sheet('<h2>' + (p ? "Rival's workshop" : 'Your workshop') + '</h2>' + P.shop.map(function (id) { return '<div class="wrow">' + workRow(id, P.used[id] ? ' <em>Used this turn.</em>' : '') + '</div>'; }).join('') + '<p>Each card works once a turn. Gold may stand for glass.</p>', true); }
  // the end of my turn: what my workshop can still do
  function endSheet() {
    var g = G(), P = g.pl[0], mv = E.validMoves(g), ids = []; mv.forEach(function (m) { if (m.t === 'end' && ids.indexOf(m.id) < 0) ids.push(m.id); });
    var d = sheet('<h2 class="lft">End of your turn</h2>' + ids.map(function (id) { return '<button class="wrow btn" data-end="' + id + '">' + workRow(id, E.SHOP[id].k === 'court' ? ' <em>' + (1 + P.roy.length) + ' glass now.</em>' : '') + '</button>'; }).join('') + '<div class="acts"><button class="btn pri" data-done>End turn</button></div>');
    d.querySelector('[data-done]').onclick = function () { act({ t: 'done' }); };
    [].forEach.call(d.querySelectorAll('[data-end]'), function (b) { b.onclick = function () {
      var id = +b.dataset.end, k = E.SHOP[id].k, e; if (k !== 'court' && k !== 'spy') return act({ t: 'end', id: id });
      e = sheet(k === 'court' ? '<h2>Take a patron</h2><div class="pats">' + g.royals.map(function (r) { return patHtml(r, true).replace('data-pick', 'data-royal'); }).join('') + '</div>' :
        '<h2>Which deck?</h2><div class="pats">' + [0, 1, 2].filter(function (l) { return g.decks[l].length; }).map(function (l) { return '<button class="card back glow k' + (l + 1) + '" style="--dw:90px;--ch:118px" data-peek="' + l + '"><span class="tier">' + ROMAN[l] + '</span><span class="left">' + g.decks[l].length + '</span></button>'; }).join('') + '</div>');
      [].forEach.call(e.querySelectorAll('[data-royal],[data-peek]'), function (c) { c.onclick = function () { act(k === 'court' ? { t: 'end', id: id, roy: +c.dataset.royal } : { t: 'end', id: id, l: +c.dataset.peek }); }; });
    }; });
  }
  function peekSheet() {   // the Spyglass: keep one, the other two go under the deck, in either order
    var q = G().pend, flip = false, d = sheet('<h2>Keep one jewel</h2><div class="pats">' + q.ids.map(function (id, k) { return '<button class="' + cardCls(id) + ' glow" style="--cw:104px;--ch:140px" data-top="' + k + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + '</button>'; }).join('') + '</div>' + (q.ids.length > 2 ? '<p style="text-align:center">The other two go under the deck.</p><button class="btn" style="display:block;margin:0 auto" data-swap aria-pressed="false">Left one lies lowest: no</button>' : ''), true);
    d.setAttribute('data-lock', '1'); d.querySelector('[data-close]').remove(); var s = d.querySelector('[data-swap]'); if (s) s.onclick = function () { flip = !flip; s.setAttribute('aria-pressed', flip); s.textContent = 'Left one lies lowest: ' + (flip ? 'yes' : 'no'); };
    [].forEach.call(d.querySelectorAll('[data-top]'), function (b) { b.onclick = function () { var m = { t: 'peek', k: +b.dataset.top }; if (flip) m.f = 1; act(m); }; });
  }
  function deckInfo(l) { var g = G(); sheet('<div class="zoom"><div class="card back k' + (l + 1) + '" style="--ch:118px"><span class="tier">' + ROMAN[l] + '</span><span class="left">' + g.decks[l].length + '</span></div><div class="info"><h3>' + TIER[l] + ' deck</h3><p>' + g.decks[l].length + ' left.</p><p>Tap a gold coin, then this deck, to keep the top jewel unseen.</p></div></div>'); }
  function bar(v, max) { return '<div class="meter"><i style="width:' + Math.min(100, v / max * 100) + '%"></i></div>'; }
  function playerPanel(p) {
    var g = G(), P = g.pl[p], me = p === 0, b = E.bonuses(P), bc = E.bestColour(P), h = '', W = E.goals(P, g);
    h += '<h2>' + who(p) + '</h2><div class="goals">' +
      (W.pts > 90 ? '' : '<div><span>Points</span><b>' + E.points(P) + '/' + W.pts + '</b>' + bar(E.points(P), W.pts) + '</div>') +
      '<div><span>Crowns</span><b>' + E.crowns(P) + '/' + W.crowns + '</b>' + bar(E.crowns(P), W.crowns) + '</div>' +
      (W.colour > 90 ? '' : '<div><span>One colour (' + NAME[bc.c] + ')</span><b>' + bc.v + '/' + W.colour + '</b>' + bar(bc.v, W.colour) + '</div>') + '</div>' +
      '<h3>Gems ' + E.held(P) + '/' + lim().hand + ' · Favours ' + P.fav + '</h3><div class="pcols">';
    E.toks(g).forEach(function (c) { h += '<div class="pc">' + OART.gm(c) + '<b>' + P.t[c] + '</b><span>' + (c === 'p' || c === 'o' || c === 'v' ? '&nbsp;' : '+' + (b[c] || 0) + ' bonus') + '</span></div>'; });
    h += '</div><h3 data-case="' + p + '">Jewels owned: ' + P.cards.length + '</h3><p>Each jewel gives a permanent discount in its colour.</p>';
    h += '<h3>Kept jewels ' + P.res.length + '/' + E.resLim(P, g) + '</h3>';
    if (!P.res.length) h += '<p>None.</p>';
    else if (me) { h += '<div class="pats">'; P.res.forEach(function (id, i) { var c = E.card(id); h += '<button class="' + cardCls(id) + (E.price(P, id).ok && human() ? ' can' : '') + '" style="--cw:70px;--ch:92px" data-r="' + i + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + '</button>'; }); h += '</div><p>Tap a kept jewel to buy it.</p>'; }
    else h += '<p>The rival keeps ' + P.res.length + ' jewel' + (P.res.length === 1 ? '' : 's') + '.</p>';
    if (g.x2 && P.shop.length) h += '<h3>Workshop</h3>' + P.shop.map(function (s) { return '<div class="wrow">' + workRow(s) + '</div>'; }).join('');
    if (P.roy.length) h += '<h3>Patrons</h3><div class="pats">' + P.roy.map(function (i) { return patHtml(i); }).join('') + '</div>';
    var d = sheet(h, true);
    [].forEach.call(d.querySelectorAll('[data-r]'), function (b2) { b2.onclick = function () { zoom({ res: +b2.dataset.r }); }; });
  }
  function logPanel() {
    var L = (U.hist || []).slice(-30).reverse();
    sheet('<h2>Game log</h2>' + (L.length ? '<ol class="log">' + L.map(function (l) { return '<li class="' + (/^(You|Player 1)/.test(l) ? 'y' : 'r') + '">' + esc(l) + '</li>'; }).join('') + '</ol>' : '<p>No moves yet.</p>'), true);
  }
  function infoPanel(k) {
    var x2 = G().x2;
    var T = { fav: '<h2>Favours</h2><p>A Favour lets you take any one gem' + (x2 ? ', pearl or glass' : ' or pearl') + ' (never gold) before your move, and goes back to the supply when used. The second player starts with one.</p><p>You gain one when your rival refills the board, or takes three of one colour' + (x2 ? ', three glass' : '') + ' or two pearls.</p>',
      refill: '<h2>Refill</h2><p>' + (x2 ? 'Fill the empty spaces of the tray from the bag. Your rival gains a Favour. Only possible' : 'Put every token from the bag back on the board. Your rival gains a Favour. Only possible while the bag is not empty, and') + ' before you spend a Favour.</p>' };
    sheet(T[k] || '', true);
  }
  function reserved() {
    var g = G(), P = g.pl[0]; if (!P.res.length) return;
    var h = '<h2>Kept jewels</h2><p style="text-align:center">Tap one to buy it.</p><div class="pats">';
    P.res.forEach(function (id, i) { var c = E.card(id); h += '<button class="' + cardCls(id) + (E.price(P, id).ok && human() ? ' can' : '') + '" style="--cw:70px;--ch:92px" data-r="' + i + '" aria-label="' + esc(cardLabel(id)) + '">' + cardHtml(id) + '</button>'; });
    var d = sheet(h + '</div>', true);
    [].forEach.call(d.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { zoom({ res: +b.dataset.r }); }; });
  }
  function patShort(i) { var R = E.royal(i); return '<span class="pi"><b>' + PAT[i].n.replace('The ', '') + '</b>' + plural(R.pts, 'point') + '<span class="px">' + (R.t ? ', ' + R.t[0].toLowerCase() + R.t.slice(1).replace(/\.$/, '') : R.ab ? ', ' + { again: 'one more turn', token: 'one more gem', priv: 'a Favour', steal: 'steal a gem' }[R.ab] : '') + '</span></span>'; }
  function patHtml(i, btn) { var R = E.royal(i); return '<' + (btn ? 'button' : 'div') + ' class="patc' + (btn ? ' glow' : '') + '" data-pick="' + i + '">' + OART.patron(i) + '<b>' + PAT[i].n + '</b>' + plural(R.pts, 'point') + (R.t ? '<br>' + R.t : R.ab ? '<br>' + ABN[R.ab] + ': ' + ABT[R.ab].replace('.', '') : '') + '</' + (btn ? 'button' : 'div') + '>'; }
  function patronInfo() { var g = G(), h = '<h2>Patrons</h2><p>' + OD.TXT.crowns + '</p><div class="pats">'; g.royals.forEach(function (i) { h += patHtml(i); }); sheet(h + '</div>' + (g.x2 ? '<p>' + g.royDeck.length + ' more wait in the patron deck. Only the Court mirror brings them out.</p>' : ''), true); }
  function patronPick() {
    var g = G(), h = '<h2>Choose a patron</h2><div class="pats">'; g.royals.forEach(function (i) { h += patHtml(i, true); });
    var d = sheet(h + '</div>', true); d.setAttribute('data-lock', '1'); var x = d.querySelector('[data-close]'); if (x) x.remove();
    [].forEach.call(d.querySelectorAll('[data-pick]'), function (b) { b.onclick = function () { act({ t: 'royal', id: +b.dataset.pick }); }; });
  }
  function result() {
    var g = G(); if (!g.over) return; render(); if (U.camp && window.OST) return OST.over(g); var me = g.over.winner === 0, P = g.pl[g.over.winner];
    if (me) SND.win();
    [].forEach.call(document.querySelectorAll('#app .glow'), function (e) { e.classList.remove('glow'); });   // game over: nothing left to tap behind the result
    var d = sheet('<h2>' + (me && !hot() ? 'You win!' : who(g.over.winner) + ' wins') + '</h2><p style="text-align:center" data-case="' + g.over.winner + '">' + who(g.over.winner) + ' reached ' + how(g.over.how, P) + '.</p>' + (function () {
      var row = function (k, f) { return '<tr><th>' + k + '</th><td>' + f(g.pl[0]) + '</td><td>' + f(g.pl[1]) + '</td></tr>'; };
      return '<table class="rtab"><tr><th></th><td>' + who(0) + '</td><td>' + who(1) + '</td></tr>' + row('Points', E.points) + row('Crowns', E.crowns) + row('Jewels', function (p) { return p.cards.length; }) + row('Patrons', function (p) { return p.roy.length; }) + (g.x2 ? row('Workshop', function (p) { return p.shop.length; }) : '') +
        row('Best colour', function (p) { var b = E.bestColour(p); return b.v > 0 ? b.v + ' ' + NAME[b.c] : '0'; }) + '</table>';
    })() + '<div class="acts"><button class="btn pri" data-again>Play again</button><button class="btn" data-menu>Menu</button></div>', true);
    d.querySelector('[data-again]').onclick = function () { closeSheet(); newGame(U.level, 0, undefined, glassOn()); };
    d.querySelector('[data-menu]').onclick = function () { closeSheet(); showTitle(); };
  }
  function rules() { GXR.open(); }
  function menu(set) { set = set === true;   // two pages: the short menu, and behind it the switches and the seldom used doors
    var d;
    if (!set) {
      d = sheet('<h2>Menu</h2>', true);
      d.appendChild(GXM.menuList([['How to play', 'rules'], ['Game log', 'log']].concat(U.tut ? [['Stop the lesson', 'stop']] : [], [['New game', 'new']]), function () { menu(true); }, closeSheet));
    } else d = sheet('<h2>Settings</h2><div class="menul"><button class="btn" data-a="back">Back to the menu</button><button class="btn" data-a="snd">Sound: ' + (U.snd ? 'on' : 'off') + '</button><button class="btn" data-a="speed">Speed: ' + SPEED[speed()].n + '</button><button class="btn" data-a="pats">Patron pictures: ' + (LS('oa_pats') === '2' ? 'second' : 'first') + ' set</button><button class="btn" data-a="bx">Boxes and cards</button><button class="btn" data-a="learn">Learn to play</button>' + (window.OST ? '<button class="btn" data-a="story">Journey map</button>' : '') + '<button class="btn" data-a="title">Title screen</button>' + (window.OTUT && G() && $('#title').hidden ? '<button class="btn" data-a="map">Screen map</button>' : '') + '</div>', true);
    [].forEach.call(d.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { var a = b.dataset.a; closeSheet();
      if (a === 'stop') return window.OTUT && OTUT.end(); if (a === 'new') newGame(U.level, 0, undefined, glassOn()); else if (a === 'log') logPanel(); else if (a === 'back') menu(); else if (a === 'speed') { LS('oa_speed', { calm: 'fast', fast: 'wait', wait: 'calm' }[speed()]); menu(true); } else if (a === 'pats') { LS('oa_pats', LS('oa_pats') === '2' ? '1' : '2'); if (G()) render(); menu(true); } else if (a === 'bx') BXP.open(); else if (a === 'learn') startTut(); else if (a === 'rules') rules(); else if (a === 'map') OTUT.mapOnly(); else if (a === 'snd') { U.snd = !U.snd; LS('oa_snd', U.snd ? '1' : '0'); menu(true); } else if (a === 'title') showTitle(); else if (a === 'story' && window.OST) OST.open(); }; });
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
    else if (m.t === 'shop' || m.t === 'gift') { WIN.man = 'mkt'; render(); mark(m.deck ? '[data-shopdeck]' : '.card.work[data-shop="' + m.i + '"]'); }
    else if (m.t === 'keep') mark(m.deck ? '.card.back[data-deck="' + m.l + '"]' : '.card[data-l="' + m.l + '"][data-i="' + m.i + '"]');
    else if (m.t === 'end' || m.t === 'bag') mark('#takebtn'); else if (m.t === 'done') mark('#clearbtn');
    else if (m.t === 'tok' || m.t === 'many' || m.t === 'fav2') mark('.cell[data-cell="' + m.cell + '"]');
    else if (m.t === 'steal' || m.t === 'disc' || m.t === 'wild') mark('#ask .col[data-c="' + m.c + '"]');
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
    // a jewel touched while the table still moves: finish the move first, then open that jewel, so the tap is never lost
    if (U.busy && t.dataset.l !== undefined && t.classList.contains('card')) { var at = { l: +t.dataset.l, i: +t.dataset.i }; hurry(); setTimeout(function () { if (G() && G().pyr[at.l][at.i] !== null) zoom(at); }, 30); return; }
    if (t.id === 'wx') return winTap(WIN.open);
    if (U.recap && t.closest('#board,#pyr,#me,#side')) U.recap = null;
    if (t.id === 'againbtn') { if (t.dataset.did) { delete t.dataset.did; return; } return U.rival ? pushOn() : replay(); }
    if (t.id === 'lsnbtn') return window.OTUT && OTUT.next();
    if (t.id === 'menubtn') return menu();
    if (U.busy && t.id === 'logbtn') return;   // while the rival plays, a tap on the caption only speeds it up
    if (t.id === 'logbtn' && U.tip) return GXR.open({ glass: 'glass', shop: 'glassuse' }[U.tip]);
    if (t.id === 'logbtn') return logPanel();
    if (t.closest('[data-panel]')) return playerPanel(+t.closest('[data-panel]').dataset.panel);
    if (t.dataset.info === 'pat') return patronInfo();
    if (t.dataset.info) return infoPanel(t.dataset.info);
    if (t.id === 'rulesbtn') return rules();
    if (t.id === 'hintbtn') return hint();
    if (t.id === 'resbtn') return reserved();
    if (t.dataset.shop !== undefined) { if (human() && g.pend && g.pend.h === 'gift') return act({ t: 'gift', i: +t.dataset.shop }); return zoom({ shop: +t.dataset.shop }); }
    if (t.dataset.shopdeck) { if (human() && g.pend && g.pend.h === 'gift') return act({ t: 'gift', deck: true }); return shopDeckInfo(); }
    if (human() && g.pend && g.pend.h === 'keep' && t.classList.contains('card')) return act(t.dataset.deck !== undefined ? { t: 'keep', l: +t.dataset.deck, deck: true } : { t: 'keep', l: +t.dataset.l, i: +t.dataset.i });
    if (t.dataset.deck !== undefined) { if (U.mode === 'res' && human()) return act({ t: 'reserve', gold: U.resGold, l: +t.dataset.deck, deck: true }); return deckInfo(+t.dataset.deck); }
    if (t.dataset.l !== undefined && t.classList.contains('card')) { var l = +t.dataset.l, i = +t.dataset.i; if (U.mode === 'res' && human()) return act({ t: 'reserve', gold: U.resGold, l: l, i: i }); return zoom({ l: l, i: i }); }
    if (t.classList.contains('col') && !t.classList.contains('glow') && !U.busy && !(canGem(t.dataset.c) && +t.dataset.p === (g.pend.h === 'steal' ? 1 : 0))) {   // a piece says what it is
      var pc = +t.dataset.p, k0 = t.dataset.c, bz = E.bonuses(g.pl[pc])[k0] || 0;
      if (k0 === 'v' && g.pl[pc].shop.length) return workPanel(pc);
      U.recap = NAME[k0] + ': ' + (pc ? 'rival has ' : 'you have ') + g.pl[pc].t[k0] + (bz ? ', and pays ' + bz + ' less' : k0 === 'o' ? '. Pays for any gem' : k0 === 'p' ? '. The rare gem' : k0 === 'v' ? '. Buys workshop cards' : ''); if (!pc) U.recap = U.recap.replace('and pays', 'and pay'); status(); return;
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
    if (t.id === 'clearbtn' && q) return act({ t: 'done' });
    if (t.id === 'takebtn' && q) return q.h === 'end' ? endSheet() : act({ t: 'bag' });
    if (t.id === 'clearbtn') { U.why = null; U.sel = []; U.mode = null; U.resGold = null; render(); return; }
    if (t.id === 'takebtn') { var run = runFor(U.sel); if (run) act({ t: 'take', cells: run.slice() }); return; }
    if (t.id === 'refillbtn') { if (U.tut && U.tut.allow && !U.tut.allow({ t: 'refill' })) return; return act({ t: 'refill' }); }
    if (t.dataset.cell !== undefined) {
      var s = +t.dataset.cell, tk = g.board[s], gh = !tk && last() && last().ghosts[s]; if (gh) { U.recap = 'Rival took ' + an(NAME[gh]) + ' from here'; return status(); } if (!tk) return;
      if (q) { if (cellGlow(s)) act({ t: q.h, cell: s }); return; }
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
  function newGame(level, seed, first, x2) {   // x2: with The Glassworks
    stopRival(); U.last = null; U.tut = null; U.guide = null; document.documentElement.classList.remove('lsn-bar'); $('#lsnbtn').hidden = true; U.camp = null; U.hist = []; closeSheet(); if (window.OSTAGE) OSTAGE.bar(null); var c = document.getElementById('coach'); if (c) c.remove();
    U.level = level || U.level; LS('oa_level', U.level);
    seed = seed || (Math.random() * 1e9) | 0;
    U.G = E.newGame(seed, first === undefined ? (Math.random() < .5 ? 0 : 1) : first, !!x2);
    if (hot()) { U.G.who = U.G.first; if (U.G.first) E.flip(U.G); }
    U.sel = []; U.mode = null; U.resGold = null; U.say = U.sub = null; U.recap = null;
    $('#title').hidden = true; render(); save();
    U.rings = []; U.news = null;
    if (U.G.turn === 1) aiTurn(); else {
      toast(hot() ? who(0) + ' goes first. Up to 3 gems in a line' : '20 points, 10 crowns or 10 in a colour wins'); var id = playId, gm = U.G, dead = function () { return id !== playId || U.G !== gm || gm.n > 0; };
      setTimeout(function () { if (!dead() && !U.tut && !instant() && gm.pl[1].fav === 1) { toast((hot() ? who(1) : 'Rival') + ' goes second: starts with a Favour'); startFav(dead); setTimeout(function () { if (!dead() && !U.tut && !U.sel.length) toast('20 points, 10 crowns or 10 in a colour wins'); }, 3200); } }, 700);
    }
  }
  function resume() { try { var s = JSON.parse(LS('oa_save')); U.G = s.G; U.level = s.level || 'normal'; } catch (e) { return newGame(U.level); } $('#title').hidden = true; render(); if (hot() && U.G.turn === 0 && !U.G.over) cover(); else after(); }
  function startTut() { if (window.OTUT) { $('#title').hidden = true; OTUT.start(); } else newGame('easy'); }
  function showTitle() {
    stopRival(); U.last = null; U.say = U.sub = null; closeSheet(); var c = document.getElementById('coach'); if (c) c.remove(); if (window.OSTAGE) OSTAGE.bar(null); U.tut = null; U.guide = null; document.documentElement.classList.remove('lsn-bar'); $('#lsnbtn').hidden = true;
    if (U.camp) { U.camp = null; U.level = LS('oa_level') || U.level; if (window.OST) OST.render(); }
    var t = $('#title'), sv = LS('oa_save'), seen = LS('oa_seen');
    t.innerHTML = '<div class="hero"><h1>Onyx<br>Atelier</h1><div class="sub">A jeweller\'s duel for two</div><div class="still" aria-hidden="true">' + [12, 58, 41].map(function (id) { return '<div class="' + cardCls(id) + '">' + cardHtml(id) + '</div>'; }).join('') + '<div class="gems">' + ['w', 'u', 'g', 'r', 'k', 'p', 'o'].map(function (k) { return OART.gm(k); }).join('') + '</div></div></div><div class="menu">' +
      (sv ? '<button class="btn pri" data-t="cont">Continue</button>' : '') +
      (seen || sv ? '' : '<button class="btn pri" data-t="learn">' + OSTAGE.label() + '<small>New here? Start with this</small></button>') +
      '<button class="btn' + (sv || !seen ? '' : ' pri') + '" data-t="play">Play<small>' + (glassOn() ? 'With 1 extra: The Glassworks' : 'Base box only') + '</small></button>' +
      '<div class="seg" role="group" aria-label="Rival strength, or two people on this device">' + ['easy', 'normal', 'hard', 'two'].map(function (l) { return '<button class="btn" data-lv="' + l + '" aria-pressed="' + (U.level === l) + '">' + (l === 'two' ? '2 people' : l[0].toUpperCase() + l.slice(1)) + '</button>'; }).join('') + '</div>' +
      '<button class="btn" data-bx-open>Boxes and cards<small>The Glassworks: ' + (glassOn() ? 'on' : 'off') + '</small></button>' +
      (window.OST ? '<button class="btn" data-t="story">Journey<small>' + OST.line() + '</small></button>' : '') + '<div class="two">' + (seen || sv ? '<button class="btn" data-t="learn">' + OSTAGE.label() + '</button>' : '') + '<button class="btn" data-t="rules">Rules</button></div></div>';
    t.hidden = false;
    t.onclick = function (e) { var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lv) { U.level = b.dataset.lv; LS('oa_level', U.level); [].forEach.call(t.querySelectorAll('[data-lv]'), function (x) { x.setAttribute('aria-pressed', x === b); }); return; }
      var a = b.dataset.t; if (a === 'cont') resume(); else if (a === 'play') newGame(U.level, 0, undefined, glassOn()); else if (a === 'learn') startTut(); else if (a === 'rules') rules(); else if (a === 'map') OTUT.mapOnly(); else if (a === 'story' && window.OST) OST.open(); };
  }
  function boot() {
    OART.mount(); U.level = LS('oa_level') || 'easy'; U.snd = LS('oa_snd') !== '0';
    document.addEventListener('click', onTap);
    document.addEventListener('pointerdown', function (e) { if (U.busy && !e.target.closest('.modal,#sheet,#scrim,#title,#menubtn')) { var b = e.target.closest('#againbtn'); if (e.target.closest('#pyr .card')) return; if (!b) hurry(); else if (U.rival) { b.dataset.did = 1; pushOn(); } } }, true);   // tap to speed up; Next and Skip act on the press, so the same tap can never also start Show again
    document.addEventListener('pointerdown', function (e) { if (WIN.open && WIN.open !== winNeed() && !e.target.closest('#win,#dock,#sheet,#scrim,.modal,#coach,#title,#obj')) { WIN.man = null; LS('oa_win', null); winSync(); WIN.eat = Date.now(); } }, true);   // tap outside closes the window and does nothing else
    document.addEventListener('click', function (e) { if (WIN.eat && Date.now() - WIN.eat < 600) { WIN.eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = document.querySelector('.modal[data-lock]'); if (!m) closeSheet(); } });
    window.addEventListener('resize', function () { if (U.G) { layout(); requestAnimationFrame(layout); setTimeout(layout, 120); } });   // seats reflow after the board width changes: refit until stable
    if (window.GXS && GXS.on) return;   // a test scenario builds its own state
    showTitle();
  }
  window.OA_X2 = function () { return G() && $('#title').hidden ? !!G().x2 : glassOn(); };   // the rules book follows the game on the table, on the title the switch
  window.OA_PIC = { words: { LS: LS, glassOn: glassOn, tier: TIER, name: NAME, abn: ABN, abt: ABT, pat: PAT, work: workWords, workHtml: workHtml },   // for boxpage.js
    card: function (id) { return '<div class="' + cardCls(id) + '">' + cardHtml(id) + '</div>'; }, pat: patHtml, work: function (id) { var c = E.SHOP[id].c; return '<div class="wrow">' + workRow(id, '<span class="wc">' + ['v', 'w', 'u', 'g', 'r', 'k', 'p', 'o'].filter(function (k) { return c[k]; }).map(function (k) { return cost(k, c[k]); }).join(' ') + '</span>') + '</div>'; } };   // the rules book draws with these
  window.OA_TEST = { E: E, AI: A, U: U, newGame: newGame, act: act, render: render, doMove: doMove, zoom: zoom, closeSheet: closeSheet, showTitle: showTitle, result: result,
    pts: { get 0() { return E.points(U.G.pl[0]); }, get 1() { return E.points(U.G.pl[1]); } } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  return { U: U, render: render, act: act, newGame: newGame, doMove: doMove, after: after, aiTurn: aiTurn, toast: toast, sheet: sheet, closeSheet: closeSheet, showTitle: showTitle, layout: layout, status: status, NAME: NAME, LS: LS, human: human };
})();
