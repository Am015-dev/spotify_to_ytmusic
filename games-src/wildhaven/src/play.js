/* Wildhaven controller (global WHP): game loop, the human decision -> board mapping (plan), AI turns one move at a time with a
   banner and ONE Continue button, previews before commit, score pops, windows, title, save. Rules live only in the engine (WH). */
var WHP = (function () {
  'use strict';
  var G = null, U = {}, P = {}, undo = null, aiPause = 0, aiCarry = [], aiCarryE = [], aiCells = null, turnB = null, lastAct = null, aiWait = null, skipAI = false, opts = {}, H = 0, booted = false, timer = null, lastLog = 0;
  var $ = function (s) { return document.querySelector(s); };
  var el = function (t, c, x) { return WHR.el(t, c, x); };
  var turbo = function () { return !!window.WH_TURBO; };
  var quiet = function () { return !WHART.motion(); };
  var table = function () { return !!(window.WHT && WHT.on()); };   // tabletop mode: no toasts, banners, pops or ceremony cards (src/table.js)
  function tapMode() { try { return (localStorage.getItem('wh-speed') || 'tap') === 'tap'; } catch (e) { return true; } }
  function speed() { try { return localStorage.getItem('wh-speed') || 'normal'; } catch (e) { return 'normal'; } }
  function sfx(n) { try { if (window.WHSFX) WHSFX.play(n); } catch (e) { } }
  function top() { return G && G.pend[G.pend.length - 1]; }
  function isAI(s) { return !!(G.seats[s] && G.seats[s].ai); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function seatName(s) { return (G.seats[s] && G.seats[s].name) || (s === H ? 'You' : 'Rival'); }
  function narrow() { return innerWidth < 720 || (innerWidth < 1000 && innerHeight > innerWidth); }
  var STATS = ['appeal', 'cons', 'money', 'rep', 'x'];
  // plain labels for diff numbers: [singular, plural]
  var LAB = { appeal: ['appeal', 'appeal'], cons: ['conservation', 'conservation'], rep: ['reputation', 'reputation'], x: ['X-token', 'X-tokens'],
    hand: ['card', 'cards'], wFree: ['helper free', 'helpers free'], partners: ['partner zoo', 'partner zoos'], unis: ['university', 'universities'], money: ['money', 'money'] };
  // named map bonus kinds (engine bonus codes) for "covers bonus: ..."
  function BONL(k) { return ({ x3: '3 X-tokens', card3: '3 cards', enc3: 'free enclosure' })[k] || ((WHR.BONUS[k] || [0, k])[1]).toLowerCase(); }
  function snap(g, s) {
    var p = g.pl[s], o = {}; STATS.forEach(function (k) { o[k] = p[k]; });
    o.hand = p.hand.length; o.wFree = p.wFree; o.partners = p.partners.length; o.unis = p.unis.length; o.brk = g.brk;
    o.got = Object.keys(p.got || {}).filter(function (k) { return p.got[k]; });
    return o;
  }
  function sgn(n) { return (n > 0 ? '+' : '') + n; }
  // "+2 appeal, -1 money": only the keys that changed, numbers from before/after snapshots
  function diffText(a, b, keys) {
    var out = [];
    (keys || STATS).forEach(function (k) { var d = b[k] - a[k]; if (d) out.push(sgn(d) + ' ' + LAB[k][Math.abs(d) === 1 ? 0 : 1]); });
    return out.join(', ');
  }
  // exact preview: run the move on a copy of the game and read the human's numbers from the copy (max 2 lines)
  function previewLines(mv) {
    try {
      var s = WH.toMove(G), g = WH.clone(G), a = snap(G, s), L0 = g.log.length, pe = g.pend[g.pend.length - 1] || {};
      WH.apply(g, mv);
      var b = snap(g, s), dm = b.money - a.money, out = [], p = g.pl[s], nw = g.log.slice(L0).filter(function (e) { return e.seat === s; });
      var nx = g.pend[g.pend.length - 1] || {};
      var folders = 'display slots 1-' + WH.folderMax(p) + ' are in reach (your reputation)';
      switch (mv.t) {
        case 'build': {
          var I = WH.MAP.info(p.map), bon = [];
          b.got.forEach(function (k) { if (a.got.indexOf(k) < 0) bon.push(BONL(I.cells[k].bonus)); });
          out.push('Covers ' + mv.cells.length + (mv.cells.length === 1 ? ' space' : ' spaces') + ', money ' + sgn(dm) + ' (left ' + b.money + ')');
          var ex = diffText(a, b, ['appeal', 'cons', 'rep', 'x']);
          out.push((bon.length ? 'covers bonus: ' + bon.join(', ') : 'no map bonus covered') + (ex ? ' - ' + ex : ''));
          break;
        }
        case 'animal': {
          out.push((diffText(a, b, ['appeal', 'cons', 'rep']) || 'no points gained') + ', money left ' + b.money);
          var ab = nw.filter(function (e) { return !/^plays|^paid/.test(e.what) && !/^[+-]?\d+ (appeal|conservation|reputation|money)/.test(e.what); }).map(function (e) { return e.what; });
          if (ab.length) out.push('ability: ' + ab.join(', '));
          break;
        }
        case 'task': {
          var rew = nx.k === 'leftTok' ? [nx.cp ? sgn(nx.cp) + ' ' + LAB.cons[1] : '', nx.rp ? sgn(nx.rp) + ' ' + LAB.rep[1] : '', 'a bonus from your left edge'].filter(Boolean).join(', ') : '', now = diffText(a, b, ['appeal', 'cons', 'rep', 'partners', 'unis']);
          out.push([now, rew].filter(Boolean).join(', ') || 'no points now');
          out.push('helpers used ' + (a.wFree - b.wFree) + ', money ' + sgn(dm) + ' (left ' + b.money + ')');
          break;
        }
        case 'donate': {
          out.push('Donation costs ' + (-dm) + ' money: ' + (diffText(a, b, ['cons']) || 'no conservation'));
          out.push('money left ' + b.money);
          break;
        }
        case 'sponsor': {
          var sp = WH.CARD[mv.c] || {};
          out.push('Now: ' + (diffText(a, b, ['appeal', 'cons', 'rep', 'x']) || 'no points now'));
          out.push('level ' + sp.lvl + ', money ' + sgn(dm) + ' (left ' + b.money + ')');
          break;
        }
        case 'sbreak': {
          out.push('Money ' + sgn(dm) + ' (left ' + b.money + ')');
          out.push(g.brkMax ? 'break moves ' + sgn(b.brk - a.brk) + ' to ' + b.brk + '/' + g.brkMax : 'no break track in solo');
          break;
        }
        case 'draw': {
          var dn = b.hand - a.hand;
          out.push('Draws ' + dn + ' card' + (dn === 1 ? '' : 's') + ', hand ' + b.hand + (pe.drop ? ', then discard ' + pe.drop : ''));
          out.push(folders);
          break;
        }
        case 'pick': {
          out.push('Then take up to ' + pe.draw + ' card' + (pe.draw === 1 ? '' : 's') + ' from the deck or display' + (pe.drop ? ', discard ' + pe.drop : ''));
          out.push(folders);
          break;
        }
        case 'snap': {
          out.push('Kept ' + WHR.nm(G.disp[mv.i]) + ' from the display, hand ' + b.hand);
          out.push(folders);
          break;
        }
        default: return [];
      }
      return out.filter(function (x) { return x; });
    } catch (err) { return []; }
  }
  function preview(mv) { return previewLines(mv).join(' · '); }
  // one line: what the chosen action can do at its current strength (engine tables, no guesses)
  function strengthLine(a, n, side) {
    var k = Math.min(Math.max(n, 1), 5) - 1, t;
    if (a === 'animals') return 'Up to ' + WH.API.ANIM_TBL[side][k] + ' animal(s) into your enclosures';
    if (a === 'build') return 'Build spaces up to size ' + n;
    if (a === 'cards') { t = WH.API.CARDS_TBL[side][k]; return side === 2 ? 'Take up to ' + t[0] + ' card(s) from the display or deck, then discard ' + t[1] : 'Draw ' + t[0] + ' card(s), then discard ' + t[1]; }
    if (a === 'assoc') return 'Tasks worth up to ' + n + ' in total';
    if (a === 'sponsors') return 'Play a sponsor up to level ' + (side === 2 ? n + 1 : n) + ', or take money';
    return '';
  }

  // ------------------------------------------------------------------ plan: what the current decision lights up
  function suggestKeep(n) {
    var f = (G.scn && G.scn.feats) || null;
    if ((f && f.indexOf('cards') < 0) || (G.scn && /^s0[1-3]$/.test(G.scn.id))) {   // early scenarios (and the first three journey tables): standard animals with no rock/water that fit a size 1-3 fence, cheapest first
      var t0 = top(), km = WH.legal(G).filter(function (m) { return m.t === 'keep'; }).map(function (m) { return m.c; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
      var sc = function (c) { var a = WH.CARD[c] || {}; if (a.type !== 'animal') return -20; if (!a.std || a.rock || a.water || Object.keys(a.req || {}).length) return -10; return 20 - a.size * 2 - a.cost / 3 + (a.ap || 0); };
      km.sort(function (x, y) { return sc(y) - sc(x); }); if (t0 && km.length >= n) return km.slice(0, n);
    }
    var hand = WH.legal(G).filter(function (m) { return m.t === 'keep'; }).map(function (m) { return m.c; }).filter(function (c, i, a) { return a.indexOf(c) === i; }), kept = (top().kept || []), best = null, bv = -1e9;
    if (hand.length < n) return null;
    (function go(i, pick) {   // every set of n cards: what can really move in with the money we start with counts most
      if (pick.length === n) { var v = handValue(kept.concat(pick)); if (v > bv) { bv = v; best = pick.slice(); } return; }
      for (var j = i; j <= hand.length - (n - pick.length); j++) go(j + 1, pick.concat(hand[j]));
    })(0, []);
    return best;
  }
  // the animals of a hand that can move in first: condition met now, card and pen (2 money a space) paid from the starting money; pens already standing are free
  function firstIn(ids) {
    var p = G.pl[H], money = p.money, out = [], free = p.bld.filter(function (b) { return /^enc/.test(b.type) && !b.occ && !b.blocked; }).map(function (b) { return b.cells.length; });
    ids.map(function (c) { return WH.CARD[c]; }).filter(function (a) { return a && a.type === 'animal' && a.std && WH.reqOk(G, H, a); })
      .sort(function (a, b) { return (a.cost + 2 * a.size) - (b.cost + 2 * b.size); }).forEach(function (a) {
        var f = a.rock || a.water ? -1 : free.findIndex(function (z) { return z >= a.size; }), c = WH.animalCost(G, H, a, 0) + (f >= 0 ? 0 : 2 * a.size);
        if (c > money) return; money -= c; if (f >= 0) free.splice(f, 1); out.push(a.id);
      });
    return out;
  }
  function handValue(ids) {
    var fi = firstIn(ids), v = 0;
    ids.forEach(function (c) { var a = WH.CARD[c]; var later = a.req && (a.req.a2 || a.req.s2) && !(a.type === 'animal' ? WH.reqOk(G, H, a) : WH.sponsorOk(G, H, a)); if (later) return;   // needs an upgraded card: not in the first turns
      if (a.type === 'animal') v += fi.indexOf(c) >= 0 ? 6 + (a.ap || 0) + 2 * (a.cp || 0) + (a.rp || 0) : WH.reqOk(G, H, a) ? 2 + (a.ap || 0) * 0.2 : (a.ap || 0) * 0.05; else if (a.type === 'sponsor') v += a.lvl <= 3 && WH.sponsorOk(G, H, a) ? 4 : 1.5; else v += 1.5; });
    return v;
  }
  function pickWhy(ids) {   // one line: why these cards
    var f = firstIn(ids).slice(0, narrow() ? 1 : 2).map(WHR.nm);
    return f.length ? f.join(' and ') + ' can move in first. Tap Keep' : 'Picked what you can use soonest. Tap Keep';
  }
  function dispWhy(i) {   // why this display card cannot be taken or played now
    var t = top(); if (!t || !G.disp[i] || isAI(t.seat)) return '';
    var p = G.pl[t.seat], k = t.k, max = WH.folderMax(p);
    var far = 'Out of reach: this is card ' + (i + 1) + ', your reputation reaches card ' + (max > 1 ? '1 to ' + max : '1') + '.';
    if (k === 'cards') return 'Taking a display card needs Cards at strength ' + (t.alt === 3 ? (t.side === 2 ? 2 : 3) : (t.side === 2 ? 3 : 5)) + '.';
    if ((k === 'animals' || k === 'sponsors') && t.side !== 2) return 'Only an upgraded (II) ' + WHR.actName(k) + ' card plays from the display.';
    if (i + 1 > max) return far;
    if (k === 'animals') return animalWhy(G.disp[i]) || 'It has no home you can afford now.';
    if (k === 'sponsors') return sponsorWhy(G.disp[i]) || '';
    return k === 'turn' ? '' : 'This step cannot take that card.';
  }
  function slotChange(mv, seat) {   // each card whose strength the move changes: old → new
    var p = G.pl[seat], o = p.slots.filter(function (a) { return a !== mv.a; });
    if (mv.to === 5) o.push(mv.a); else o.unshift(mv.a);
    var out = o.map(function (a, i) { var was = WH.strength(G, seat, a), now = i + 1 + was - (p.slots.indexOf(a) + 1); return was === now ? '' : (a === 'assoc' ? 'Assoc.' : WHR.actName(a)) + ' ' + was + '\u2192' + now; }).filter(Boolean);
    return out.length ? out.join(', ') : 'No strength changes';
  }
  function act0() {   // after applying moves directly (suggested keep): same follow-up as act() without a new move
    U = { mapWhole: U.mapWhole }; sfx('card'); toast('Hand kept'); save();
    hooks.act.forEach(function (f) { try { f(G, { t: 'keep' }, H); } catch (e) { console.error(e); } });
    render(); runAI();
  }
  function plan() {
    var P = { hex: {}, hand: {}, disp: {}, acts: {}, alt: [], choices: [], step: 1 };
    if (!G) return P;
    if (aiWait) { P.step = 3; P.prompt = aiWait.who + "'s move"; P.sub = narrow() || aiWait.plain ? '' : aiWait.text; P.primary = { label: 'Tap to continue', fn: aiWait.go }; P.changed = aiWait.cells; P.actor = aiWait.seat;
      P.alt = [{ label: 'Skip to my turn', fn: function () { skipAI = true; aiWait.go(); } }]; if (aiWait.tap) P.next = function () { aiWait.go(); }; return P; }
    if (G.over) { P.step = 3; P.prompt = 'The game is over'; P.primary = { label: 'See the result', fn: showEnd }; return P; }
    var t = top(); if (!t) return P;
    if (isAI(t.seat)) { P.step = 3; P.prompt = seatName(t.seat) + ' is playing'; P.primary = { label: 'Continue', fn: runAI }; return P; }
    var L = WH.legal(G); if (opts.journey && window.WH_SCEN && t.seat === 0) L = WH_SCEN.filter(G, L);
    var used = [], p = G.pl[t.seat], k = t.k;
    var use = function (m) { used.push(m); };
    var setMv = function (m, n, i, c) { U.mv = m; U.turn = n ? { n: n, i: i + 1, c: c } : null; sfx('select'); render(); };   // n = ways the piece can lie over the tapped space c
    var dk = L.filter(function (m) { return m.t === 'dock'; });   // trade dock map: sell 1 hand card a turn, whatever step is open
    if (dk.length) {
      L = L.filter(function (m) { return m.t !== 'dock'; });
      if (U.dock || k === 'dockLast') {
        dk.forEach(function (m) { P.hand[m.c] = function () { act(m); }; });
        P.dock = true; P.prompt = k === 'dockLast' ? 'A break follows: sell one card first for 3 money?' : 'Trade dock: tap a card to sell it for 3 money'; P.step = 1;
        P.alt.push({ label: k === 'dockLast' ? 'Keep all cards' : 'Do not sell', fn: function () { if (k === 'dockLast') act({ t: 'skip' }); else { U.dock = 0; sfx('tap'); render(); } } });
        return P;
      }
    }
    // before the action: put a card away for 1 strength more (Show Ring), use a kept bonus tile
    var pe = L.filter(function (m) { return m.t === 'pep'; }), kt = L.filter(function (m) { return m.t === 'saved'; });
    if (pe.length || kt.length) {
      L = L.filter(function (m) { return m.t !== 'pep' && m.t !== 'saved'; });
      var back = function () { P.alt.push({ label: 'Not now', fn: function () { U.pep = 0; sfx('tap'); render(); } }); P.step = 1; return P; };
      if (U.pep && pe.length) { pe.forEach(function (m) { P.hand[m.c] = function () { act(m); }; }); P.dock = true; P.prompt = 'Tap the card to put away: your action gets 1 stronger'; return back(); }
      if (!U.act && !U.xpick) {
        var ring = pe.length ? { label: 'Put away a card', sub: 'Your action gets 1 stronger.', fn: function () { U.pep = 1; sfx('select'); render(); } } : null;
        var open1 = function () { sfx('select'); WH_PUI.tilesWin(kt.map(function (m) { var q = WHR.describe(G, m).split(': '); return { label: q[0], sub: q[1][0].toUpperCase() + q[1].slice(1) + '.', fn: function () { act(m); } }; }).concat(ring || [])); };
        P.alt.push(!kt.length ? ring : { label: ring ? 'Extra help' : kt.length > 1 ? 'Kept tiles' : 'Kept tile', fn: open1 });   // one button: the row stays one row on a phone
      }
    }
    var dockAlt = function () { if (dk.length && !U.act) P.alt.push({ label: 'Sell a card', fn: function () { U.dock = 1; sfx('select'); render(); } }); };
    var by = function (f) { return L.filter(f); };
    var multi = function (ms, need, tt, lab) {   // tap to toggle up to need cards, one confirm applies them in order
      U.picks = (U.picks || []).filter(function (c) { return ms.some(function (m) { return m.c === c; }); });
      ms.forEach(function (m) { if (P.hand[m.c]) return; P.hand[m.c] = function () { var i = U.picks.indexOf(m.c); if (i >= 0) U.picks.splice(i, 1); else if (U.picks.length < need) U.picks.push(m.c); sfx('select'); render(); }; });
      P.kept = U.picks.slice(); P.dimOthers = false; P.pickDrop = tt === 'drop';
      if (U.picks.length === need) P.primary = { label: lab(need), fn: function () { var cs = U.picks.slice(), b0 = brkSnap(); if (window.WH_ORACLE) { cs.forEach(function (c) { WH_ORACLE({ t: tt, c: c }); }); return; } cs.forEach(function (c) { var m = WH.legal(G).filter(function (x) { return x.t === tt && x.c === c; })[0]; if (m) WH.apply(G, m); }); U = { mapWhole: U.mapWhole }; undo = null; autoDone(); beat(); sfx('card'); save(); hooks.act.forEach(function (f) { try { f(G, { t: tt }, H); } catch (e) { console.error(e); } }); breakCard(b0); render(); runAI(); } };
      else P.sub2 = U.picks.length + ' of ' + need + ' picked';
    };
    P.why = t.why || '';
    if (undo && k !== 'turn' && !isAI(t.seat)) P.undoFn = function () { var a = undo.a; G = undo.G; undo = null; U = { act: a, mapWhole: U.mapWhole }; sfx('tap'); save(); render(); };
    if (undo && k !== 'turn' && !isAI(t.seat) && !narrow()) P.alt.push({ label: 'Back', fn: function () { var a = undo.a; G = undo.G; undo = null; U = { act: a, mapWhole: U.mapWhole }; sfx('tap'); save(); render(); } });
    if (k === 'keep') {
      P.step = 0; P.kept = t.kept || [];
      var left = (t.n || 4) - P.kept.length, km = by(function (m) { return m.t === 'keep'; });
      var sug = !G.scn || U.keepOwn || left <= 0 ? null : suggestKeep(left);   // journey: promised cards stay kept, the rest is suggested; a normal game marks nothing by itself
      km.forEach(use);
      if (sug) {   // first-time friendly: one suggested starting hand (AI pick), one tap; picking your own is opt-in
        P.only = P.kept.concat(sug);
        P.prompt = 'Your starting hand';
        P.sub = P.keepWhy = pickWhy(sug);
        P.primary = { label: 'Start with ' + (left === 1 ? 'this card' : 'these ' + left + ' cards'), fn: function () { if (window.WH_ORACLE) { sug.forEach(function (c) { WH_ORACLE({ t: 'keep', c: c }); }); return; } sug.forEach(function (c) { var m = WH.legal(G).filter(function (x) { return x.t === 'keep' && x.c === c; })[0]; if (m) WH.apply(G, m); }); act0(); } };
        P.alt.push({ label: 'Choose my own', fn: function () { U.keepOwn = 1; render(); } });
      } else {
        multi(km, left, 'keep', function (n) { return n === 1 ? 'Keep this one' : 'Keep these ' + n; });
        P.prompt = 'Pick ' + left + ' cards to keep';
        var np = (U.picks || []).length;
        P.keepWhy = U.sug && U.sug === (U.picks || []).join() ? pickWhy(U.picks) : np ? np + ' of ' + left + ' picked' + (np === left ? ': tap Keep' : ': tap ' + (left - np) + ' more hand card' + (left - np > 1 ? 's' : '')) : 'Tap ' + left + ' of your ' + km.length + ' hand cards to keep';
        if (!G.scn) P.alt.push({ label: 'Suggest', fn: function () { U.picks = suggestKeep(left) || []; U.sug = U.picks.join(); sfx('select'); render(); } });   // advice only when asked; the row keeps its place, so the map keeps its size
        P.sub = 'Tap to pick, tap again to put back.';
      }
    } else if (k === 'turn') {
      var actsM = by(function (m) { return m.t === 'act'; });
      // lessons reveal features step by step: locked action cards are not lit (never empties the list, so no stall)
      var lk = (opts.lesson && window.WHL && WHL.locked) ? WHL.locked() : [];
      if (opts.journey && window.WHJ && WHJ.locked) lk = WHJ.locked();
      var open = actsM.filter(function (m) { return lk.indexOf(m.a) < 0; });
      if (open.length) { P.locked = lk; actsM.forEach(function (m) { if (lk.indexOf(m.a) >= 0) use(m); }); actsM = open; }
      var xtm = by(function (m) { return m.t === 'xtok'; }); xtm.forEach(use);
      if (U.xpick && xtm.length) {   // X-token turn: take 1 X-token, the card you tap moves to slot 1, turn ends
        xtm.forEach(function (m) { P.acts[m.a] = 1; }); P.xpick = true; U.act = null;
        P.prompt = 'Tap the card to move to slot 1';
        P.alt.push({ label: 'Cancel the X-token turn', fn: function () { U.xpick = false; sfx('tap'); render(); } });
        return P;
      }
      U.xpick = false;
      actsM.forEach(function (m) { use(m); P.acts[m.a] = 1; });
      if (xtm.length && !U.act) P.alt.push({ label: 'Take an X-token instead', fn: function () { U.xpick = true; sfx('select'); render(); } });
      dockAlt();
      P.step = U.act ? 2 : 0;
      if (U.act && !P.acts[U.act]) U.act = null;
      if (!U.act) { P.prompt = 'Pick an action card'; P.sub = 'Each card shows its best move right now.';
        if (false && window.WHD && !isAI(t.seat)) { P.apv = WHD.actPreview(G); if (P.apv && P.apv.best) { if (U.why) P.sub = 'Advisor: ' + WHR.actName(P.apv.best) + '. ' + P.apv.why; else P.alt.push({ label: 'Advisor: why that one?', fn: function () { U.why = 1; sfx('tap'); render(); } }); } } }
      else {
        var mine = actsM.filter(function (m) { return m.a === U.act; }), xs = mine.map(function (m) { return m.x || 0; }), maxX = Math.max.apply(null, xs), minX = Math.min.apply(null, xs);
        U.x = Math.max(minX, Math.min(U.x || 0, maxX));
        var n = WH.strength(G, t.seat, U.act) + U.x, mv = { t: 'act', a: U.act, x: U.x };
        P.selAct = U.act; P.prompt = WHR.actName(U.act) + ' at strength ' + n;
        var sd = p.up[U.act] && !p.upNext[U.act] ? 2 : 1, av = p.alt && p.alt[U.act];
        if (U.x) P.sum = (n - U.x) + ' + ' + U.x + ' = ' + n;
        P.sub = strengthLine(U.act, U.act === 'build' && av === 3 ? n + 1 : n, sd);
        if (av) { var ac = WH.DATA.wing.alts.filter(function (a) { return a.kind === U.act && a.v === av; })[0]; if (U.act === 'cards' && av === 1) P.sub = P.sub.replace(/, then discard \d+/, ''); P.sub = ac.name + ': ' + ac.text + ' ' + P.sub; }
        if (maxX > minX) P.xstep = { x: U.x, max: maxX, min: minX };
        if (minX > 0) P.sub += ' (needs ' + minX + ' X-token' + (minX > 1 ? 's' : '') + ')';
        P.primary = { label: 'Use ' + WHR.actName(U.act) + ' (' + n + ')', fn: function () { act(mv); } };
        var xt = L.filter(function (m) { return m.t === 'xtok' && m.a === U.act; })[0];
        if (xt) P.alt.push({ label: 'Take an X-token instead', fn: function () { act(xt); } });
      }
    } else if (k === 'animals') {
      var am = by(function (m) { return m.t === 'animal'; }); am.forEach(use);
      var key = function (m) { return m.c + '|' + m.from; };
      am.forEach(function (m) { var kk = key(m); var f = function () { U.card = kk; U.mv = null; var c = am.filter(function (x) { return key(x) === kk; }); if (c.length === 1) U.mv = c[0]; sfx('select'); render(); }; if (m.from === 'hand') P.hand[m.c] = f; else P.disp[m.from] = f; });
      if (U.card) {
        var cand = am.filter(function (m) { return key(m) === U.card; });
        if (!cand.length) U.card = null;
        cand.slice().reverse().forEach(function (m) { (m.put ? m.put.map(function (q) { return q[0]; }) : [m.home]).forEach(function (h) { if (p.bld[h]) p.bld[h].cells.forEach(function (c) { P.hex[c] = function () { setMv(m); }; }); }); });   // the whole animal in one building comes first in the list, so its tap wins
        cand.forEach(function (m) { if (m.put) P.alt.push({ label: m.put.map(function (q, i) { var w = { tank5: 'big', tank2: 'small', s279: 'passage' }[p.bld[q[0]].type]; return (i ? w : w[0].toUpperCase() + w.slice(1)) + (m.put.length > 2 ? '' : ' ') + q[1]; }).join(', '), fn: function () { act(m); } }); });
        var cid = U.card ? U.card.split('|')[0] : null, fr = U.card ? U.card.split('|')[1] : null;
        if (fr === 'hand') P.selCard = cid; else if (fr != null) P.selDisp = +fr;
      }
      if (U.mv && U.mv.t === 'animal') { P.ghost = U.mv.put ? [].concat.apply([], U.mv.put.map(function (q) { return p.bld[q[0]].cells; })) : U.mv.home != null && p.bld[U.mv.home] ? p.bld[U.mv.home].cells : []; P.primary = { label: 'Place ' + WHR.nm(U.mv.c) + (U.mv.put ? ' (' + U.mv.put.map(function (q) { return q[1]; }).join(' + ') + ')' : ''), fn: function () { act(U.mv); } }; P.step = 2; P.prompt = 'Place it here?'; }
      else if (U.card) { P.prompt = 'Tap a glowing enclosure'; }
      else { P.prompt = am.length ? 'Pick an animal to place' : 'No animal fits right now'; P.sub = am.length ? 'Lit cards fit an empty enclosure you can afford.' : 'Build an enclosure first, or finish.'; }
      P.showDisp = am.some(function (m) { return m.from !== 'hand'; }) && !am.some(function (m) { return m.from === 'hand'; });
    } else if (k === 'shift' || k === 'grow') {   // tap the building (shift) or the space it grows onto
      var tm = by(function (m) { return m.t === k; }), at = {};
      tm.forEach(function (m) { use(m); (k === 'shift' ? p.bld[m.i].cells : [m.cell]).forEach(function (c) { (at[c] = at[c] || []).push(m); }); });
      Object.keys(at).forEach(function (c) { P.hex[c] = function () { var l = at[c], i = U.mv ? l.findIndex(function (x) { return same(x, U.mv); }) : -1; if (k === 'shift') act(l[0]); else setMv(l[(i + 1) % l.length]); }; });
      if (U.mv && U.mv.t === 'grow') { P.ghost = p.bld[U.mv.i].cells.concat(U.mv.cell); P.step = 2; P.prompt = 'Enlarge it like this?'; P.primary = { label: 'Enlarge', fn: function () { act(U.mv); } }; }
      else { P.prompt = k === 'shift' ? 'Tap a building to move it' : 'Tap a space to enlarge an enclosure'; P.sub = t.why; }
    } else if (k === 'build' || k === 'freeBuild' || k === 'relocate') {
      var bm = by(function (m) { return m.t === 'build'; }); bm.forEach(use);
      var kind = function (m) { return m.b + (m.xb ? '+' : ''); };   // the alternate Build card's extra kiosk or pavilion is a choice of its own
      var types = []; bm.forEach(function (m) { if (types.indexOf(kind(m)) < 0) types.push(kind(m)); });
      if (types.length === 1) U.bld = types[0];
      if (U.bld && types.indexOf(U.bld) < 0) U.bld = null;
      var bn = function (b) { return (b.slice(-1) === '+' ? 'Extra ' : '') + WHR.bldName(b.replace('+', '')); };
      P.chips = types.map(function (b) { var bd = WH.DATA.buildings[b.replace('+', '')] || {}; return { b: b, label: bn(b), cost: k !== 'build' ? 0 : bd.cost + (b.slice(-1) === '+' ? (t.side === 2 ? 2 : 3) : 0), size: bd.size, sel: U.bld === b, fn: function () { if (U.bld === b) { if (types.length > 1) { U.bld = null; U.mv = null; sfx('select'); render(); } else if (window.WHT && WHT.say) WHT.say(bn(b) + ' is picked: tap a lit space'); else toast(bn(b) + ' is picked: tap a lit space'); return; } U.bld = b; U.mv = null; sfx('select'); render(); } }; });
      if (U.bld) {
        var bmm = bm.filter(function (m) { return kind(m) === U.bld; });
        bmm.forEach(function (m) { m.cells.forEach(function (c) { P.hex[c] = function () { var cs = bmm.filter(function (x) { return x.cells.indexOf(c) >= 0; }); var i = U.mv && kind(U.mv) === U.bld && U.mv.cells.indexOf(c) >= 0 ? (cs.findIndex(function (x) { return same(x, U.mv); }) + 1) % cs.length : 0; setMv(cs[i], cs.length, i, c); }; }); });
      }
      if (U.mv && U.mv.t === 'build') { P.ghost = U.mv.cells; P.step = 2; P.turn = U.turn; P.prompt = k === 'relocate' ? 'Move it here? Tap again to turn it' : 'Build here? Tap again to turn it'; P.primary = { label: (k === 'relocate' ? 'Move ' : 'Build ') + bn(kind(U.mv)), fn: function () { act(U.mv); } }; }
      else { P.prompt = U.bld ? 'Tap a glowing space' : (types.length ? 'Pick a building' : 'Nothing more to build'); P.sub = t.left != null ? 'Size left this action: ' + t.left + (t.alt === 4 ? '. Rock or water: ' + (t.side === 2 ? '+2' : '-2') + ' money a space' : '') : ''; }
    } else if (k === 'sponsors' || k === 'okapi') {
      var sm = by(function (m) { return m.t === 'sponsor'; }); sm.forEach(use);
      var skey = function (m) { return m.c + '|' + m.from; };
      sm.forEach(function (m) { var kk = skey(m); var f = function () { U.card = kk; var c = sm.filter(function (x) { return skey(x) === kk; }); U.mv = c.length === 1 ? c[0] : (c[0].cells ? null : c[0]); sfx('select'); render(); }; if (m.from === 'hand') P.hand[m.c] = f; else P.disp[m.from] = f; });
      if (U.card) {
        var sc = sm.filter(function (m) { return skey(m) === U.card; });
        sc.forEach(function (m) { (m.cells || []).forEach(function (c) { P.hex[c] = function () { var cs = sc.filter(function (x) { return (x.cells || []).indexOf(c) >= 0; }); var i = U.mv && U.mv.cells && U.mv.cells.indexOf(c) >= 0 ? (cs.findIndex(function (x) { return same(x, U.mv); }) + 1) % cs.length : 0; setMv(cs[i], cs.length, i, c); }; }); });
        if (U.card.split('|')[1] === 'hand') P.selCard = U.card.split('|')[0];
      }
      if (U.mv && U.mv.t === 'sponsor') { P.ghost = U.mv.cells || []; P.turn = U.mv.cells && U.turn; P.step = 2; P.prompt = 'Play this sponsor?'; P.primary = { label: 'Play ' + WHR.nm(U.mv.c), fn: function () { act(U.mv); } }; }
      else P.prompt = U.card ? 'Tap a glowing space' : (sm.length ? 'Pick a sponsor card' : 'No sponsor you can play');
    } else if (k === 'cards') {
      // draw (side I) / pick (side II): one primary button, previewed; snap: tap a lit display card, then confirm
      by(function (m) { return m.t === 'draw' || m.t === 'pick'; }).forEach(function (m) { use(m); P.primary = { label: m.t === 'draw' ? 'Draw from the deck' : 'Take cards', fn: function () { act(m); } }; P.preview = previewLines(m); });
      by(function (m) { return m.t === 'snap'; }).forEach(function (m) { use(m); P.disp[m.i] = function () { setMv(m); }; });
      if (U.mv && U.mv.t === 'snap') {
        var cm = L.filter(function (m) { return same(m, U.mv); })[0];
        if (cm) { P.primary = { label: 'Take ' + WHR.nm(G.disp[cm.i]), fn: function () { act(cm); } }; P.selDisp = cm.i; P.preview = previewLines(cm); }
        else U.mv = null;
      }
      P.showDisp = by(function (m) { return m.t === 'snap'; }).length > 0;
      P.prompt = P.showDisp ? 'Take a lit card or draw' : 'Draw new cards';
    } else if (/^(drop|handLimit|sell|pouch|cave|spDrop)$/.test(k)) {
      var dm = by(function (m) { return m.c && (m.t === 'drop' || m.t === 'sell' || m.t === 'tuck' || m.t === 'cave'); }); dm.forEach(use);
      var needD = k === 'drop' ? (t.n || 1) : k === 'handLimit' ? Math.max(1, WH.over(G, t.seat)) : 1;
      if (needD > 1 && dm.every(function (m) { return m.t === 'drop'; })) { multi(dm, needD, 'drop', function (n) { return 'Discard these ' + n; }); P.prompt = 'Discard ' + needD + ' cards'; P.sub = k === 'handLimit' ? 'You may keep ' + p.handLimit + ' after the break.' : ''; }
      else {
        dm.forEach(function (m) { P.hand[m.c] = function () { if (U.mv && same(U.mv, m)) { toast(WHR.describe(G, m)); act(m); } else setMv(m); }; });   // tap to pick, tap again to confirm (no extra button)
        if (U.mv && P.hand[U.mv.c]) { P.selCard = U.mv.c; P.sub2 = 'tap it again'; P.step = 2; }
        P.prompt = k === 'cave' ? 'Store a card in the cave?' : k === 'sell' ? 'Sell cards? 4 money a card' : k === 'pouch' ? 'Tuck a card under this animal' : 'Pick a card to discard';
        if (k === 'pouch') P.sub = 'Tucked cards are gone from your hand and score for this animal.';
      }
      P.dimOthers = true;
    } else if (k === 'dig' && U.dighand) {   // Rummage: the hand side of the same choice
      by(function (m) { return m.t === 'digHand'; }).forEach(function (m) { use(m); P.hand[m.c] = function () { act(m); }; });
      by(function (m) { return m.t === 'digDisp'; }).forEach(use);
      P.prompt = 'Swap a hand card'; P.alt.push({ label: 'Show the display', fn: function () { U.dighand = 0; sfx('select'); render(); } });
    } else if (/^(take|snap|dig|smallSnap|spTake)$/.test(k)) {
      if (k === 'dig') { var dh = by(function (m) { return m.t === 'digHand'; }); dh.forEach(use); if (dh.length) P.alt.push({ label: 'Swap a hand card', fn: function () { U.dighand = 1; sfx('select'); render(); } }); }
      L.forEach(function (m) {
        var i = m.t === 'take' ? m.from : (m.t === 'snap' || m.t === 'digDisp') ? m.i : null;
        if (typeof i === 'number') { use(m); P.disp[i] = function () { act(m); }; }
        else if (m.t === 'take' && m.from === 'deck') { use(m); P.primary = { label: 'Take from the deck', fn: function () { act(m); } }; }
      });
      P.showDisp = true; P.prompt = k === 'dig' ? 'Discard a display card' : k === 'spTake' ? 'Take a lit sponsor' : 'Take a lit card';
    } else {
      // every other decision: a plain list of choices with their previews
      L.forEach(function (m) { use(m); P.choices.push({ label: WHR.describe(G, m), card: m.t === 'keepOf' ? m.c : null, sub: m.t === 'upgrade' ? 'II: ' + (p.alt && p.alt[m.a] ? WH.DATA.wing.alts.filter(function (a) { return a.kind === m.a && a.v === p.alt[m.a]; })[0].short2 : WHR.UPWORDS[m.a]) : m.t === 'slot' ? slotChange(m, t.seat) : (previewLines(m)[0] || ''), note: taskNote(m), fn: function () { act(m); } }); });
      P.prompt = k === 'altPick' || k === 'altKeep' ? (k === 'altPick' ? 'Draft action cards: keep 2, Side II needs upgrade' : 'Keep ' + (2 - Object.keys(p.alt).length) + ' action cards; Side II needs upgrade') : k === 'assoc' ? 'Pick an association task' : k === 'keepOf' ? (L.length > 1 ? 'Keep ' + t.keep + ' of these ' + L.length + ' cards' : 'Keep this card') : k === 'finalDrop' ? '10 conservation reached: drop one secret goal' : k === 'tile' ? t.at + ' conservation reached: pick a bonus tile' : (t.why ? 'Bonus: ' + t.why : 'Make a choice');
      if (k === 'assoc') P.sub = 'Helpers free: ' + p.wFree;
    }
    L.forEach(function (m) { if (used.indexOf(m) < 0) { var lab = WHR.describe(G, m); if (m.t === 'sbreak') lab += ': ' + preview(m); P.alt.push({ label: lab, fn: function () { act(m); } }); } });
    if (k !== 'turn') dockAlt();
    if (!P.primary && L.length === 1 && used.indexOf(L[0]) < 0 && !dk.length) { var only = L[0]; P.primary = { label: WHR.describe(G, only), fn: function () { act(only); } }; P.alt = []; }
    if (P.undoFn && !table() && (opts.lesson || (P.chips ? P.chips.length : 0) + Math.min(P.choices.length, 6) + Object.keys(P.hand).length + Object.keys(P.disp).length + (P.primary ? 1 : 0) + P.alt.length >= 6)) P.undoFn = null;   // Back only where it fits the 6-control budget (never in lessons)
    if (P.primary && U.mv) P.preview = previewLines(U.mv);
    else if (P.primary && k === 'turn' && U.act) P.preview = '';
    return P;
  }

  // ------------------------------------------------------------------ render
  function render() {
    if (!G) return;
    P = plan();
    if (window.WH_ORACLE) return;   // legality oracle: plan only
    var c = narrow();
    document.body.classList.toggle('wh-narrow', c);
    var L = $('#wh-left'); L.innerHTML = '';
    L.appendChild(WHR.hud(G, H));          // three big stats + slim break meter (phone and PC)
    if (window.WHD) { var zl = WHD.meter(G); if (c) { zl.classList.add('wh-zlv-ph'); var hh = L.querySelector('.wh-hud'); (hh || L).appendChild(zl); } else L.appendChild(zl); }
    if (!c) { L.appendChild(WHR.tracks(G, H, false)); for (var s = 0; s < G.n; s++) if (s !== H) L.appendChild(WHR.opp(G, s)); }
    else { var hb = L.querySelector('.wh-hud'), zb = el('button', 'wh-sheetbtn', 'Zoo'); zb.id = 'wh-sheetbtn'; zb.type = 'button'; zb.setAttribute('aria-label', 'Zoo sheet: all your numbers, rivals and the display'); zb.onclick = sheetWin; hb.insertBefore(zb, hb.querySelector('.wh-brk')); }
    var needHand = Object.keys(P.hand).length > 0 || (P.showDisp && c) || !!(top() && top().k === 'keep');
    document.body.classList.toggle('wh-handshut', c && !needHand && !U.handOpen);
    var dockB = $('#wh-dock'), bot = $('#wh-bottom'), A0 = $('#wh-acts'), H0 = $('#wh-hand');
    if (c && A0.parentNode !== dockB) { dockB.insertBefore(H0, $('#wh-prompt')); dockB.insertBefore(A0, H0); }
    if (!c && A0.parentNode !== bot) { bot.appendChild(A0); bot.appendChild(H0); }
    var ph = phase(c, needHand); document.body.setAttribute('data-ph', ph);
    document.body.classList.toggle('wh-keepsug', !!P.only);
    var lc = window.WHL && WHL.cur && WHL.cur(); document.body.classList.toggle('wh-early', !!(opts.lesson && lc && /^l[1-3]$/.test(lc.id)));   // lessons 1-3: only what they teach
    document.body.classList.toggle('wh-keepstep', !!(top() && /^(keep|drop|handLimit|sell|pouch|cave)$/.test(top().k) && top().seat === H && !aiWait));   // PC: card-picking steps get the full bottom row for the hand
    var M = $('#wh-map'); M.innerHTML = ''; var ms = aiWait && aiWait.seat !== H ? aiWait.seat : H; M.appendChild(WHR.map(G, ms, P)); document.body.classList.toggle('wh-rivview', ms !== H); 
    if (ms !== H) {   // the rival's zoo: own frame, name plate and score, so it never reads as yours
      var pl = el('div', 'wh-rplate'), ini = el('span', 'wh-rpi', seatName(ms).slice(0, 1)); pl.appendChild(ini);
      var tx = el('span', 'wh-rpt'); tx.appendChild(el('b', '', seatName(ms) + "'s zoo")); tx.appendChild(el('small', '', 'Score ' + WHD.score(G.pl[ms]) + ' · you ' + WHD.score(G.pl[H]))); pl.appendChild(tx); M.appendChild(pl);
      if (aiWait && aiWait.plain) { var nr = el('div', 'wh-rnarr', aiWait.text); nr.setAttribute('role', 'status'); M.appendChild(nr); }
    }
    M.onclick = function (e) { nameTag(e, ms); };
    var A = $('#wh-acts'); A.innerHTML = ''; A.appendChild(WHR.acts(G, H, Object.assign({}, P, { dock: c })));
    var Hd = $('#wh-hand'); Hd.innerHTML = '';
    if (c) {   // phone: the hand is a drawer; its button sits in the HUD row and opens the hand inside the dock
      var nh = G.pl[H].hand.length, hb2 = L.querySelector('.wh-hud'), ht = el('button', 'wh-handtog' + (U.handOpen ? ' wh-on' : '')); ht.type = 'button'; ht.id = 'wh-handtog';
      ht.innerHTML = WHR.IC.card; ht.appendChild(el('b', '', String(nh)));
      ht.setAttribute('aria-label', nh ? (U.handOpen ? 'Hide your hand' : 'Show your hand: ' + nh + ' card' + (nh === 1 ? '' : 's')) : 'No cards in hand');
      ht.disabled = !nh || (needHand && !U.handOpen); ht.onclick = function () { U.handOpen = !U.handOpen; render(); }; hb2.insertBefore(ht, hb2.querySelector('#wh-sheetbtn'));
    }
    if (!c || !document.body.classList.contains('wh-handshut')) Hd.appendChild(WHR.hand(G, H, Object.assign({}, P, { showDisp: P.showDisp && c, dock: c })));
    if (!c) fanHand(Hd);
    var R = $('#wh-rail'); R.innerHTML = ''; R.appendChild(WHR.rail(P));
    var pr = $('#wh-prompt'); pr.innerHTML = '';
    if (c && ph !== 'act' && ph !== 'ai' && lastAct && top() && top().k !== 'turn' && top().seat === H) {   // chip: the action in use (the other action cards are hidden)
      var chip = el(P.undoFn ? 'button' : 'span', 'wh-ctxa' + (P.undoFn ? ' wh-undo' : '')), ai2 = WHART.url && WHART.url({ animals: 'ui-act-animals', build: 'ui-act-build', cards: 'ui-act-cards', assoc: 'ui-act-association', sponsors: 'ui-act-sponsors' }[lastAct.a]);
      if (ai2) { var ci = el('img'); ci.src = ai2; ci.alt = ''; chip.appendChild(ci); }
      chip.appendChild(el('span', '', WHR.actName(lastAct.a) + ' ' + lastAct.n)); if (P.undoFn) { chip.type = 'button'; chip.onclick = P.undoFn; chip.setAttribute('aria-label', 'Back: pick another action'); chip.appendChild(el('span', 'wh-undox', 'Back')); } pr.appendChild(chip);
    }
    pr.appendChild(el('b', 'wh-pline', (P.prompt || '') + (P.sub2 ? ' (' + P.sub2 + ')' : '')));
    var cancel = c && (U.bld || U.card || (U.handOpen && ph === 'hand' && !needHand)) ? function () { if (U.handOpen && !U.bld && !U.card) U.handOpen = false; U.bld = null; U.card = null; U.mv = null; sfx('tap'); render(); } : null;
    if (cancel) { var cx = el('button', 'wh-sec wh-cancel', U.handOpen && !U.bld && !U.card ? 'Close' : 'Back'); cx.type = 'button'; cx.id = 'wh-cancel'; cx.onclick = cancel; pr.appendChild(cx); }
    if (P.sub) pr.appendChild(el('span', 'wh-psub', P.sub));
    if (P.preview && P.preview.length) { var pv = el('div', 'wh-prev'); P.preview.slice(0, 2).forEach(function (t) { var ln = el('span', '', t); ln.style.display = 'block'; pv.appendChild(ln); }); pr.appendChild(pv); }
    var ctl = $('#wh-ctl'); if (!ctl) { ctl = el('div'); ctl.id = 'wh-ctl'; $('#wh-go').parentNode.insertBefore(ctl, $('#wh-go')); }
    ctl.innerHTML = '';
    if (P.xstep) {
      var xs = el('div', 'wh-xstep'); xs.appendChild(el('span', '', 'X-tokens: ' + P.xstep.x));
      var mi = el('button', 'wh-xb', '-'); mi.type = 'button'; mi.setAttribute('aria-label', 'One X-token less'); mi.disabled = P.xstep.x <= P.xstep.min; mi.onclick = function () { U.x--; render(); };
      var pl = el('button', 'wh-xb', '+'); pl.type = 'button'; pl.setAttribute('aria-label', 'One X-token more'); pl.disabled = P.xstep.x >= P.xstep.max; pl.onclick = function () { U.x++; sfx('tap'); render(); };
      xs.appendChild(mi); xs.appendChild(pl); ctl.appendChild(xs);
    }
    if (P.chips) {
      var ch = el('div', 'wh-chips');
      P.chips.forEach(function (x) {
        var b = el('button', 'wh-chip' + (x.sel ? ' wh-sel' : ' wh-ok')); b.type = 'button'; b.setAttribute('data-bld', x.b); if (!x.sel) b.setAttribute('data-legal', '1');
        var u = WHART.bld(x.b); if (u) { var im = el('img'); im.src = u; im.alt = ''; b.appendChild(im); }
        b.appendChild(el('span', 'wh-chn', x.label)); var cc = el('span', 'wh-chc'), m1 = el('span'), z1 = el('span'); m1.appendChild(WHR.ic('money')); m1.appendChild(document.createTextNode(String(x.cost))); z1.appendChild(WHR.ic('hexz')); z1.appendChild(document.createTextNode(String(x.size))); cc.appendChild(m1); cc.appendChild(z1); b.appendChild(cc);
        b.setAttribute('aria-label', x.label + ': ' + x.cost + ' money, size ' + x.size);
        b.onclick = x.fn; ch.appendChild(b);
      });
      ctl.appendChild(ch);
    }
    if (P.choices.length) {
      var cl = el('div', 'wh-choices');
      // phone, more than 6 options: pick the kind first (Partner zoo / University / ...), then one of its options (max 6 targets a step)
      var grp = {}, order = []; P.choices.forEach(function (x, i) { var k = x.label.indexOf(':') > 0 ? x.label.split(':')[0] : x.label; if (!grp[k]) { grp[k] = []; order.push(k); } grp[k].push(i); });
      order.sort(function (a, b) { return (/^Support/.test(b) ? 1 : 0) - (/^Support/.test(a) ? 1 : 0); });   // conservation (the points) first, never below the fold
      var grouped = c && P.choices.length > 6 && order.length < P.choices.length && order.length <= 6;
      if (grouped && U.grp && !grp[U.grp]) U.grp = null;
      var mk = function (x, i) { var b = el('button', 'wh-choice'); b.type = 'button'; b.setAttribute('data-choice', i); b.appendChild(el('b', '', x.label)); if (x.sub) b.appendChild(el('span', '', x.sub)); b.onclick = x.fn; cl.appendChild(b); };
      if (!grouped) P.choices.forEach(mk);
      else if (U.grp) { grp[U.grp].slice(0, 5).forEach(function (i) { mk(P.choices[i], i); }); var bk = el('button', 'wh-choice wh-cback'); bk.type = 'button'; bk.appendChild(el('b', '', 'Back')); bk.appendChild(el('span', '', 'Other tasks')); bk.onclick = function () { U.grp = null; sfx('tap'); render(); }; cl.insertBefore(bk, cl.firstChild); }
      else order.forEach(function (k) { var ix = grp[k]; if (ix.length === 1) return mk(P.choices[ix[0]], ix[0]); var b = el('button', 'wh-choice wh-cgrp'); b.type = 'button'; b.setAttribute('data-group', k); b.appendChild(el('b', '', k)); b.appendChild(el('span', '', ix.length + ' choices')); b.onclick = function () { U.grp = k; sfx('select'); render(); }; cl.appendChild(b); });
      ctl.appendChild(cl);
    }
    var go = $('#wh-go'); go.className = 'wh-primary' + (P.primary ? ' wh-pulse' : ''); go.setAttribute('data-gx-primary', '');
    go.textContent = P.primary ? P.primary.label : Object.keys(P.acts).length ? 'Pick a glowing action card' : P.chips && !U.bld ? 'Pick a building' : Object.keys(P.hex).length ? 'Tap a glowing space' : Object.keys(P.hand).length ? 'Tap a glowing card' : Object.keys(P.disp).length ? 'Pick a glowing display card' : P.choices.length ? 'Pick one option' : aiWait ? seatName(aiWait.seat) + ' is playing' : 'Wait';
    go.disabled = !P.primary;
    if (c && P.primary && P.preview && P.preview.length && P.preview[0].length <= 36 && document.body.getAttribute('data-ph') !== 'act') { go.appendChild(el('small', 'wh-gosub', P.preview[0])); }   // phone: what you get rides on the button (one element, not a second line)
    var alt = $('#wh-alt'); alt.innerHTML = '';
    P.alt.forEach(function (x, i) { var b = el('button', 'wh-sec', x.label); b.type = 'button'; b.setAttribute('data-alt', i); b.onclick = x.fn; alt.appendChild(b); });
    var lg = $('#wh-log'); if (!lg) { lg = el('ul'); lg.id = 'wh-log'; alt.parentNode.insertBefore(lg, $('#wh-disp')); }
    lg.innerHTML = ''; G.log.slice(-3).forEach(function (e) { lg.appendChild(el('li', '', WHR.logLine(G, e))); });
    var dp = $('#wh-disp'); dp.innerHTML = '';
    if (!c) { dp.appendChild(el('h3', '', 'Display')); dp.appendChild(WHR.disp(G, P)); }
    var bs = $('#barstat'); if (bs) bs.textContent = 'Round ' + (Math.min(Math.floor(G.turn / G.n) + 1, G.roundLim || 1e9)) + (G.roundLim ? ' of ' + G.roundLim : '') + (c && G.brkMax ? ' · Break ' + G.brk + '/' + G.brkMax : '');
    $('.gx-dt') && ($('.gx-dt').textContent = aiWait ? seatName(aiWait.seat) + "'s turn" : G.over ? 'Game over' : (top() && isAI(top().seat) ? seatName(top().seat) + "'s turn" : 'Your turn'));
    if (P.primary || P.choices.length) try { GX.showDock(); } catch (e) { }
    try { var app = document.querySelector('.gx-app'); document.body.classList.toggle('wh-many', c && P.choices.length > 2); } catch (e) { }
    hooks.render.forEach(function (f) { try { f(G, P); } catch (e) { console.error(e); } });
    try { fitMap(); } catch (e) { console.error(e); }
    setTimeout(wordTip, 30);
  }
  // phone step: what the one dock shows (act = the 5 action cards, pick = building cards, place = slim bar, hand, choice)
  function phase(c, needHand) {
    if (!c) return '';
    if (aiWait || (top() && isAI(top().seat))) return 'ai';
    var hex = Object.keys(P.hex).length > 0;
    if (U.handOpen && !U.act) return 'hand';
    if (Object.keys(P.acts).length || (top() && top().k === 'turn')) return 'act';
    if (U.handOpen) return 'hand';
    if (P.chips && !U.bld) return 'pick';
    if (hex && (U.bld || U.card || U.mv)) return 'place';
    if (needHand || U.handOpen) return 'hand';
    if (hex) return 'place';
    if (P.choices.length) return 'choice';
    return 'other';
  }
  // phone map: fill the map box (zoomed so the hexes fill its height), centred on what to tap; drag to pan, button for the whole map
  var mapPan = { key: '', x: null };
  function fitMap() {
    if (table()) return;
    var M = $('#wh-map'), s = M && M.querySelector('svg.wh-mapsvg'); if (!s) return;
    var f = (s.getAttribute('data-vb') || s.getAttribute('viewBox')).split(' ').map(Number); s.setAttribute('data-vb', f.join(' '));
    var r = s.getBoundingClientRect(), whole = !narrow() || U.mapWhole || !r.width || !r.height;
    var vw = f[3] * r.width / r.height;
    if (!narrow()) return;
    var wb = el('button', 'wh-mapwhole' + (U.mapWhole ? ' wh-on' : '')); wb.type = 'button'; wb.id = 'wh-mapwhole'; wb.setAttribute('aria-label', U.mapWhole ? 'Zoom in on the map' : 'Show the whole map');
    wb.innerHTML = U.mapWhole ? '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/></svg>' : '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    wb.onclick = function () { U.mapWhole = !U.mapWhole; render(); }; M.appendChild(wb);
    if (whole || vw >= f[2] - 1) { s.setAttribute('viewBox', f.join(' ')); return; }
    var lit = [].slice.call(s.querySelectorAll('.wh-hex.wh-legal, .wh-hex.wh-ghost, .wh-hex.wh-coach-t'));
    if (!lit.length) lit = [].slice.call(s.querySelectorAll('.wh-bld'));
    var key = lit.map(function (e) { return e.getAttribute('data-cell') || e.getAttribute('data-cx'); }).join(',');
    if (key !== mapPan.key) { mapPan.key = key; mapPan.x = null; }
    var cx = f[0] + f[2] / 2;
    if (lit.length) { var a = 1e9, b = -1e9; lit.forEach(function (e) { try { var bb = e.getBBox(); a = Math.min(a, bb.x); b = Math.max(b, bb.x + bb.width); } catch (x) { } }); if (b > a) cx = (a + b) / 2; }
    if (lit.length && b - a > vw) {   // targets wider than the zoomed view: stay zoomed (big hexes) on the densest band of targets; drag or the whole-map button shows the rest
      var xs = lit.map(function (e) { try { var bb = e.getBBox(); return bb.x + bb.width / 2; } catch (x) { return cx; } }).sort(function (p, q) { return p - q; }), best = 0;
      xs.forEach(function (x) { var n = xs.filter(function (y) { return y >= x && y <= x + vw * 0.8; }).length; if (n > best) { best = n; cx = x + vw * 0.4; } });
    }
    var x0 = mapPan.x != null ? mapPan.x : cx - vw / 2;
    x0 = Math.max(f[0], Math.min(f[0] + f[2] - vw, x0)); mapPan.x0 = x0; mapPan.vw = vw; mapPan.f = f;
    s.setAttribute('viewBox', x0.toFixed(1) + ' ' + f[1] + ' ' + vw.toFixed(1) + ' ' + f[3]);
    if (!M.__pan) { M.__pan = 1; panOn(M); }
  }
  function panOn(M) {
    var d = null, moved = false;
    M.addEventListener('pointerdown', function (e) { if (!mapPan.f || U.mapWhole || !narrow()) return; d = { x: e.clientX, x0: mapPan.x0, w: M.querySelector('svg.wh-mapsvg').getBoundingClientRect().width }; moved = false; });
    M.addEventListener('pointermove', function (e) {
      if (!d) return; var dx = e.clientX - d.x; if (!moved && Math.abs(dx) < 10) return; moved = true;
      var s = M.querySelector('svg.wh-mapsvg'), f = mapPan.f; if (!s) return;
      var x0 = Math.max(f[0], Math.min(f[0] + f[2] - mapPan.vw, d.x0 - dx * mapPan.vw / d.w)); mapPan.x = mapPan.x0 = x0;
      s.setAttribute('viewBox', x0.toFixed(1) + ' ' + f[1] + ' ' + mapPan.vw.toFixed(1) + ' ' + f[3]);
    });
    var up = function () { d = null; setTimeout(function () { moved = false; }, 0); };
    M.addEventListener('pointerup', up); M.addEventListener('pointercancel', up);
    M.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  // ------------------------------------------------------------------ acting
  function act(mv) {
    if (window.WH_ORACLE) { WH_ORACLE(mv); return; }   // tests/oracle.js: record, do not apply
    if (!G || G.over) return;
    var L = WH.legal(G), ok = L.some(function (m) { return same(m, mv); });
    if (!ok) { sfx('error'); return; }
    var s = WH.toMove(G), before = snap(G, H);
    if (mv.t === 'act' && s === H) lastAct = { a: mv.a, n: WH.strength(G, H, mv.a) };
    if ((mv.t === 'act' || mv.t === 'xtok') && s === H && window.WHD) turnB = WHD.before(G);
    var b0 = brkSnap();
    WH.apply(G, mv); undo = null;
    var keep = { mapWhole: U.mapWhole }; U = keep;
    autoDone();
    breakCard(b0); beat();
    var after = snap(G, H);
    sfx(mv.t === 'build' ? 'build' : mv.t === 'animal' ? 'place' : mv.t === 'act' ? 'tap' : after.money > before.money ? 'coin' : 'card');
    pops(before, after);
    save();
    hooks.act.forEach(function (f) { try { f(G, mv, s); } catch (e) { console.error(e); } });
    render();
    runAI();
  }
  function autoDone() {   // nothing left but 'Finish': finish it (no pointless tap)
    for (var j = 0; j < 12 && !G.over; j++) { var t1 = top(); if (!t1 || t1.k !== 'handLimit' || isAI(t1.seat) || !G.roundLim || G.turn < (G.roundLim - 1) * G.n) break; var L1 = WH.legal(G).filter(function (m) { return m.t === 'drop'; }); if (!L1.length) break; WH.apply(G, L1[0]); }   // the game ends at this break: no pointless discard
    for (var i = 0; i < 4 && !G.over; i++) { var t = top(); if (!t || isAI(t.seat) || t.k === 'turn') return; var L = WH.legal(G); if (L.length === 1 && L[0].t === 'done') WH.apply(G, L[0]); else return; }
  }
  function fanHand(Hd) {   // PC: every hand card visible, fanned to fit the row (hover or select lifts one)
    var row = Hd.querySelector('.wh-handrow'); if (!row) return;
    var cs = [].slice.call(row.querySelectorAll(':scope > .wh-card')), n = cs.length; if (n < 2) return;
    var avail = Hd.clientWidth - 12, cw = cs[0].offsetWidth; if (!cw || n * cw + (n - 1) * 8 <= avail) return;
    var lit = function (e) { return e.classList.contains('wh-ok') || e.classList.contains('wh-sel'); }, v = 0, u = 0;   // a playable card is never covered: the next card starts after it
    cs.forEach(function (e, i) { if (i) { if (lit(cs[i - 1])) v++; else u++; } });
    var step = u ? Math.max(28, cw + (avail - n * cw - v * 6) / u) : cw + 6;
    row.classList.add('wh-fan'); row.style.gap = '0px';
    cs.forEach(function (e, i) { if (i) e.style.marginLeft = (lit(cs[i - 1]) ? 6 : step - cw) + 'px'; e.style.zIndex = String(i + 1); });
  }
  var tagT = null, endAfter = false;
  function nameTag(e, seat) {   // tap an animal (an occupied enclosure that is not a target) to see who lives there
    var h = e.target.closest && e.target.closest('.wh-hex'); if (!h || h.classList.contains('wh-legal')) return;
    var k = h.getAttribute('data-cell'), b = G.pl[seat].bld.filter(function (x) { return x.cells.indexOf(k) >= 0 && x.an && x.an.length; })[0]; if (!b) return;
    var old = $('#wh-ntag'); if (old) old.remove();
    var t = el('div', 'wh-ntag', b.an.map(function (id) { var a = WH.CARD[id] || {}; return WHR.nm(id) + (a.ap ? ' (+' + a.ap + ' appeal)' : ''); }).join(', ')); t.id = 'wh-ntag';
    document.body.appendChild(t); var r = h.getBoundingClientRect(), w = t.offsetWidth;
    t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = Math.max(8, r.top - t.offsetHeight - 6) + 'px';
    clearTimeout(tagT); tagT = setTimeout(function () { t.remove(); }, 2200);
  }
  function beat() {   // my turn is over: show what it brought, and the rival waits until the beat has played
    if (!turnB || !window.WHD) return;
    var t = top(); if (!G.over && t && t.seat === H && t.k !== 'turn') return;
    if (table()) { turnB = null; if (!quiet() && !turbo()) aiPause = Math.max(aiPause, Date.now() + 900); return; }
    var ms = WHD.settle(G, turnB); turnB = null;
    if (ms && !quiet() && !turbo()) aiPause = Math.max(aiPause, Date.now() + ms);
  }
  function brkSnap() { return { n: G.breaks || 0, m: G.pl.map(function (p) { return p.money; }), ap: G.pl.map(function (p) { return p.appeal; }) }; }
  var brkPend = null;
  function breakCard(b0) {   // shown once the break has paid out (after any hand-limit discards), with the money each zoo earned
    if (b0 && (G.breaks || 0) > b0.n && !brkPend) brkPend = b0;
    if (!brkPend || G.pend.some(function (e) { return /^(break|handLimit|breakReset|income)$/.test(e.k); })) return;
    b0 = brkPend; brkPend = null;
    if (turbo() || G.over) return;
    if (table()) { payDay(); return; }
    if (quiet()) return;
    ceremony(b0);
  }
  // the break on the table: who filled the track, what every zoo was paid and for what. One stop, the income of the whole game.
  function payDay() {
    var i = G.log.length - 1; while (i >= 0 && !/^break \d+$/.test(G.log[i].what)) i--;
    if (i < 0) return;
    var trig = G.log[i].seat, L = G.log.slice(i + 1), old = $('#wh-brkpay'); if (old) old.remove();
    var NAME = { 'appeal income': 'for your appeal', 'kiosk income': 'kiosks', 'garden kitchen': 'garden kitchen', 'kiosk lane': 'kiosk lane', 'uncovered income space': 'map' };
    var w = el('div'), c = el('div', 'wh-paycard'); w.id = 'wh-brkpay'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Break');
    c.appendChild(el('h2', '', 'Break ' + G.breaks + (G.n > 1 ? ': every zoo is paid' : ': your zoo is paid')));
    for (var s = 0; s < G.n; s++) {
      var part = {}, sum = 0, more = [];
      L.forEach(function (e) {
        if (e.seat !== s || /^(discards|draws)/.test(e.what)) return; var m = /^([+-]\d+) money$/.exec(e.what);
        if (m) { var k = NAME[e.why] || 'sponsors'; part[k] = (part[k] || 0) + +m[1]; sum += +m[1]; } else if (/^\+\d+ (conservation|appeal|reputation|X-token)$/.test(e.what)) more.push(e.what);
      });
      var row = el('div', 'wh-payrow wh-pay' + s), l = el('div', 'wh-payl');
      l.appendChild(el('b', '', s === H ? 'You' : seatName(s))); l.appendChild(el('span', '', Object.keys(part).map(function (k) { return k + ' ' + part[k]; }).concat(more).join(', ')));
      var r = el('div', 'wh-paysum'); r.appendChild(WHR.ic('money')); r.appendChild(el('b', '', '+' + sum)); row.appendChild(l); row.appendChild(r); c.appendChild(row);
    }
    c.appendChild(el('p', '', 'All helpers are back.' + (G.solo ? '' : ' ' + (trig === H ? 'You' : seatName(trig)) + ' filled the break track: +1 X-token.') + (WHF.on(G) && G.fg.stage < 3 ? ' More appeal, more money. The track starts again.' : '')));
    var go = el('button', 'wh-primary', 'Go on'); go.type = 'button'; go.id = 'wh-paygo'; go.setAttribute('data-gx-primary', '');
    w.onclick = function () { if (!w.isConnected) return; w.remove(); aiPause = 0; sfx('select'); render(); runAI(); };
    c.appendChild(go); w.appendChild(c); document.body.appendChild(w); sfx('coin'); aiPause = Date.now() + 864e5; try { go.focus({ preventScroll: true }); } catch (e) { }
  }
  // Closing time: the high point of the loop. Gates close, each resident is lit as its visitors pay, income and appeal count up,
  // a you-vs-rival bar, one review line, then ONE big 'Next season' button (the rival waits for it).
  function ceremony(b0) {
    var old = $('#wh-break'); if (old) old.remove();
    var w = el('div'); w.id = 'wh-break'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Closing time');
    var c = el('div', 'wh-brkcard'), p = G.pl[H], earn = p.money - b0.m[H];
    c.appendChild(el('div', 'wh-brkk', 'Break ' + G.breaks + (G.brkMax ? '' : '')));
    var gate = el('div', 'wh-gate'); gate.appendChild(el('i', 'wh-gl')); gate.appendChild(el('i', 'wh-gr')); c.appendChild(gate);
    c.appendChild(el('h2', '', 'Closing time!'));
    var res = p.bld.filter(function (x) { return x.occ && x.an && x.an.length; });
    var row = el('div', 'wh-brkres');
    if (!res.length) row.appendChild(el('p', 'wh-brks', 'No residents yet: visitors came for the fences. Animals bring the crowds.'));
    var ids = []; res.forEach(function (x) { x.an.forEach(function (id) { ids.push(id); }); });
    ids.slice(0, 6).forEach(function (id, i) {
      var a = WH.CARD[id] || {}, f = el('figure', 'wh-brka'); f.style.animationDelay = (0.45 + i * 0.35) + 's';
      var u = WHART.url('a-' + id.slice(1)); if (u) { var im = el('img'); im.src = u; im.alt = ''; f.appendChild(im); }
      f.appendChild(el('figcaption', '', WHR.nm(id)));
      if (a.ap) f.appendChild(el('em', '', '+' + a.ap));
      row.appendChild(f);
    });
    c.appendChild(row);
    var tally = el('div', 'wh-brkt2');
    var mk = function (k, lab, v) { var d = el('div', 'wh-tl wh-tl-' + k); d.appendChild(WHR.ic(k)); d.appendChild(el('span', '', lab)); var n = el('b', '', '0'); d.appendChild(n); tally.appendChild(d); return { n: n, v: v }; };
    var cnt = [mk('money', 'Income', earn), mk('appeal', 'Appeal', p.appeal)];
    c.appendChild(tally);
    var t0 = Date.now() + 450 + Math.min(6, ids.length) * 350;
    setTimeout(function tick() { var f = Math.max(0, Math.min(1, (Date.now() - t0) / 1000)); cnt.forEach(function (x) { x.n.textContent = (x === cnt[0] && x.v > 0 ? '+' : '') + Math.round(x.v * f); }); if (f < 1 && w.isConnected) requestAnimationFrame(tick); else if (w.isConnected) sfx('coin'); }, 30);
    if (G.n > 1) {   // you vs the strongest rival
      var rs = 1; for (var q = 1; q < G.n; q++) if (WHD.score(G.pl[q]) > WHD.score(G.pl[rs])) rs = q;
      var me = WHD.score(p), rv = WHD.score(G.pl[rs]), tot = Math.max(1, me + rv);
      var cmp = el('div', 'wh-cmp'); var lab = el('div', 'wh-cmpl'); lab.appendChild(el('b', '', 'You ' + me)); lab.appendChild(el('b', '', seatName(rs) + ' ' + rv)); cmp.appendChild(lab);
      var bar = el('div', 'wh-cmpb'), fm = el('i', 'wh-cme'), fr = el('i', 'wh-cmr'); fm.style.width = Math.round(100 * me / tot) + '%'; fr.style.width = Math.round(100 * rv / tot) + '%'; bar.appendChild(fm); bar.appendChild(fr); cmp.appendChild(bar);
      c.appendChild(cmp);
      var star = ids.length ? WHR.nm(ids[ids.length - 1]) : null;
      var line = me >= rv + 3 ? (star ? '"The ' + star + ' stole the show. Best day out in town!"' : '"Big, bold and busy. Best day out in town!"')
        : me > rv - 3 ? (star ? '"Come for the ' + star + ', stay for the picnic. Neck and neck with ' + seatName(rs) + '."' : '"Neck and neck with ' + seatName(rs) + '. Who will blink first?"')
        : '"' + seatName(rs) + '\'s zoo had the crowds today. ' + (ids.length ? 'More animals, please!' : 'Where are the animals?') + '"';
      var tail = ['', ' Queues at the gate!', ' Families stayed till closing.', ' Even the pigeons came back.'][G.breaks % 4]; if (me >= rv + 3) line = line.replace(/"$/, tail + '"');
      c.appendChild(el('p', 'wh-review', line)); c.appendChild(el('small', 'wh-revby', 'The Wildhaven Gazette'));
    }
    var go = el('button', 'wh-primary wh-pulse', 'Next season'); go.type = 'button'; go.id = 'wh-brkgo'; go.setAttribute('data-gx-primary', '');
    go.onclick = function () { w.remove(); aiPause = 0; sfx('select'); render(); if (endAfter || G.over) { endAfter = false; showEnd(); } else runAI(); };
    c.appendChild(go); w.appendChild(c); document.body.appendChild(w);
    sfx('coin'); setTimeout(function () { sfx('coin'); }, 500);
    aiPause = Date.now() + 864e5;
  }
  var humanLast = false, aiPre = false, aiShots = 0, aiT0 = 0, aiAct = '';   // director: every rival step stays in view >= 1.2 s; a long turn shortens its later steps, it never hides one
  function runAI() {
    clearTimeout(timer); aiPre = false;   // the timer that would have ended the pause is gone: the pause is over too
    if (window.GXR && GXR.isOpen()) { timer = setTimeout(runAI, 400); return; }   // the rival waits while the rules book is open
    if (!G) return;
    if (G.over) { render(); showEnd(); return; }
    if (aiPause && Date.now() < aiPause && !turbo()) { timer = setTimeout(runAI, aiPause - Date.now()); return; }
    var t = top(); if (!t || !isAI(t.seat)) { if (aiWait || skipAI) U.handOpen = false; aiWait = null; skipAI = false; humanLast = true; aiShots = 0; aiT0 = 0; render(); return; }
    if (humanLast && table() && !turbo() && !skipAI && t.k !== 'keep') { humanLast = false; aiPre = true; render(); timer = setTimeout(function () { aiPre = false; runAI(); }, 1300); return; }   // your move stays in view a moment before the rival starts
    humanLast = false;
    if (WHP.hold && WHP.hold()) { render(); return; }
    var s = t.seat, n0 = G.log.length, b0 = snap(G, H);
    var mv = WHAI.choose(G, G.seats[s].ai), k0 = brkSnap(), str = mv.t === 'act' ? WH.strength(G, s, mv.a) + (mv.x || 0) : 0; WH.apply(G, mv);
    if (mv.t === 'act' || mv.t === 'xtok') aiAct = mv.a;
    pops(b0, snap(G, H)); breakCard(k0);
    if (G.over) { aiWait = null; hideBanner(); render(); showEnd(); return; }
    var ents = aiCarryE.concat(G.log.slice(n0)); aiCarryE = [];
    var lines = aiCarry.concat(G.log.slice(n0).map(function (e) { return WHR.logLine(G, e); })); aiCarry = [];
    if (!lines.length || t.k === 'keep') { timer = setTimeout(runAI, 0); return; }
    var pick = mv.t === 'act' && table() && !turbo() && !skipAI && !aiShots;   // the card the rival picks is its own step, then comes the result
    if (mv.t === 'act' && !pick && top() && top().seat === s && !G.over) { aiCarry = lines.map(function (l) { return l.replace(/^(\S+ )uses /, '$1uses '); }); aiCarryE = ents; timer = setTimeout(runAI, 0); return; }   // the action pick rides on its result: one stop per rival action
    if (!pick && table() && !turbo() && !skipAI && tapMode() && top() && top().seat === s && top().k !== 'turn') { aiCarry = lines; aiCarryE = ents; if (mv.cells) aiCells = mv.cells; else if (mv.t === 'animal' && G.pl[s].bld[mv.home]) aiCells = G.pl[s].bld[mv.home].cells; timer = setTimeout(runAI, 0); return; }   // the small steps of one action are told together: a rival turn is two taps (its card, what came of it)
    var cells = mv.cells || (mv.t === 'animal' && G.pl[s].bld[mv.home] ? G.pl[s].bld[mv.home].cells : aiCells || []); aiCells = null;
    sfx('ai');
    aiWait = { seat: s, who: seatName(s), text: pick ? seatName(s) + ' plays ' + WHR.actName(mv.a) + ', strength ' + str + '.' : window.WHD ? WHD.narrate(G, seatName(s), ents, lines) : lines.slice(0, 3).join('. '), plain: !!window.WHD, cells: cells, go: function () { aiWait = null; hideBanner(); runAI(); } };
    showBanner(aiWait);
    save();
    render();
    var sp = speed();
    if (table() && !turbo() && !skipAI && tapMode()) { aiWait.tap = true; render(); return; }   // no timer: each rival step waits for your tap
    if (table() && !turbo() && !skipAI) { if (!aiT0) aiT0 = Date.now(); aiShots++; var ms = WHT.shotMs ? WHT.shotMs(mv) : WHT.aiDelay(); if (ms && (aiShots > 4 || Date.now() - aiT0 + ms > 9000)) ms = 1200; timer = setTimeout(aiWait.go, ms); return; }
    if (turbo() || sp === 'instant' || skipAI) timer = setTimeout(aiWait.go, 0);
    else if (sp === 'slow') timer = setTimeout(aiWait.go, 2200);
    else if (sp === 'fast') timer = setTimeout(aiWait.go, 1200);
    else if (sp === 'normal') timer = setTimeout(aiWait.go, 3200);
  }
  function showBanner(w) {
    if (table()) return;
    var b = $('#wh-banner'); b.innerHTML = '';
    if (w.seat !== H) b.appendChild(el('small', 'wh-bkick', w.who + "'s zoo"));
    if (w.plain) { b.hidden = true; return; }   // told once, on the rival's map (render)
    b.appendChild(el('b', '', w.who)); b.appendChild(el('span', '', ' ' + w.text.replace(new RegExp('^' + w.who + ' '), '').split('. ' + w.who + ' ').join(', then ').replace(/ \([^)]*(action|Animals|Build|Cards|Association|Sponsors)[^)]*\)/g, '')));
    b.hidden = false;
  }
  function hideBanner() { var b = $('#wh-banner'); if (b) b.hidden = true; }
  function pops(a, b) {
    if (quiet() || table()) return;
    var host = $('#wh-pop');
    STATS.forEach(function (k, i) {
      var d = b[k] - a[k]; if (!d) return;
      var t = document.querySelector('.wh-s-' + k + ' .wh-sv'); if (!t) return;
      var r = t.getBoundingClientRect(), e = el('span', 'wh-popn wh-pc-' + k, (d > 0 ? '+' : '') + d);
      e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = (r.top - 4 - i * 2) + 'px';
      host.appendChild(e); setTimeout(function () { e.remove(); }, 900);
    });
    if (b.appeal > a.appeal || b.cons > a.cons) sfx('score');
  }
  var toastT = null;
  function toast(msg) {
    if (table()) return;
    var t = $('#wh-toast'); if (!t) { t = el('div'); t.id = 'wh-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, Math.max(1600, Math.min(5000, msg.length * 55)));
  }

  // ------------------------------------------------------------------ windows
  function openWin(title, body, wide) {
    var id = wide ? 'whwide' : 'whw';
    var old = document.getElementById(id); if (old) { old.classList.remove('wht-lifted', 'wht-atmkt'); [].forEach.call(old.querySelectorAll('.wht-foot'), function (f) { f.remove(); }); }
    var d = GX.drawer(id, title, body, wide); d.classList.add('wh-drawer');
    GX.show(id); return d;
  }
  // keywords (abilities, icons, tracks) that appear on a card, each with its glossary line
  function cardWords(id) {
    var c = WH.CARD[id] || {}, N = window.WH_NAMES || {}, txt = ' ' + (c.text || '') + ' ', out = [], seen = {};
    var add = function (t) { if (!t || seen[t]) return; var d = window.WHW && WHW.define ? WHW.define(t) : ''; if (d) { seen[t] = 1; out.push([t, d]); } };
    Object.keys(N.abilityText || {}).forEach(function (t) { if (txt.indexOf(t) >= 0) add(t); });
    (c.icons || []).forEach(function (k) { add((N.icons && N.icons[k]) || k); });
    ['Appeal', 'Conservation', 'Reputation', 'X-token', 'Break', 'Strength'].forEach(function (t) { if (new RegExp('\\b' + t, 'i').test(txt) || (t === 'Appeal' && c.ap) || (t === 'Conservation' && c.cp) || (t === 'Reputation' && c.rp)) add(t); });
    return out;
  }
  function zoom(id) {
    // the needs list only for a card still to be had: in my hand or on the display. A card already played (mine or a rival's) has none
    var mine = !!(G && G.pl[H] && (G.pl[H].hand.indexOf(id) >= 0 || G.disp.indexOf(id) >= 0));
    var w = el('div', 'wh-zoom'); w.appendChild(WHR.card(id, { big: true, G: G, seat: H, noInfo: true, needs: mine }));
    var ws = cardWords(id);
    if (ws.length) { var dl = el('dl', 'wh-zwords'); dl.appendChild(el('div', 'wh-zwh', 'Words on this card'));
      ws.forEach(function (x) { dl.appendChild(el('dt', '', x[0])); dl.appendChild(el('dd', '', x[1])); }); w.appendChild(dl); }
    openWin(WHR.nm(id), w);
  }
  // first time an ability word is visible in your hand or the display: one tip bubble next to that card
  function wordTip() {
    var old = $('#wh-tip'); if (old) { if (G && old.getAttribute('data-at') === String(G.log.length) + ':' + G.turn) return; old.remove(); }
    if (!G || G.over || ((window.WH_TURBO || (window.GXS && GXS.on)) && !window.WH_TIPS)) return;
    var co = document.getElementById('wh-coach'); if ((co && !co.hidden) || (window.WHL && WHL.cur()) || aiWait) return;   // one bubble at a time: lessons coach, the tip waits
    var seen; try { seen = JSON.parse(localStorage.getItem('wh-words-seen') || '{}') || {}; } catch (e) { seen = {}; }
    var cards = [].slice.call(document.querySelectorAll('[data-hand].wh-sel, [data-disp].wh-sel'));   // only the cards this step is about
    for (var i = 0; i < cards.length; i++) {
      var ce = cards[i], zq = ce.querySelector('[data-zoom]'), id = ce.getAttribute('data-hand') || (zq && zq.getAttribute('data-zoom'));
      if (!id || !WH.CARD[id]) continue;
      var ws = cardWords(id).filter(function (x) { return (window.WH_NAMES.abilityText || {})[x[0]] && !seen[x[0]]; });
      if (!ws.length) continue;
      var r = ce.getBoundingClientRect(); if (!r.width) continue;
      seen[ws[0][0]] = 1; try { localStorage.setItem('wh-words-seen', JSON.stringify(seen)); } catch (e) { }
      var tip = el('div', 'wh-tip'); tip.id = 'wh-tip'; tip.setAttribute('role', 'note'); tip.setAttribute('data-at', G.log.length + ':' + G.turn);
      var b = el('p', ''); b.appendChild(el('b', '', 'New word: ' + ws[0][0])); b.appendChild(document.createTextNode(' ' + ws[0][1])); tip.appendChild(b);
      var x = el('button', 'wh-tipx', ''); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6"/></svg>';
      x.onclick = function (ev) { ev.stopPropagation(); tip.remove(); }; tip.appendChild(x);
      document.body.appendChild(tip);
      var tw = Math.min(300, innerWidth - 24), th = tip.offsetHeight, top = r.top - th - 10;
      if (top < 8) top = Math.min(r.bottom + 10, innerHeight - th - 8);
      if (!narrow() && ce.closest('#wh-bottom')) { tip.style.width = tw + 'px'; th = tip.offsetHeight; top = $('#wh-bottom').getBoundingClientRect().top - th - 10; }   // PC: above the hand row, never over it
      if (narrow()) { tip.style.width = tw + 'px'; th = tip.offsetHeight; top = $('#wh-left').getBoundingClientRect().bottom + 8; }   // phone: under the HUD, never over the dock's choices
      tip.style.width = tw + 'px'; tip.style.left = Math.max(12, Math.min(innerWidth - tw - 12, r.left + r.width / 2 - tw / 2)) + 'px'; tip.style.top = Math.max(8, top) + 'px';
      return;
    }
  }
  function oppWin(s) {
    var w = el('div', 'wh-oppwin'); w.appendChild(WHR.tracks(G, s, false)); var m = el('div', 'wh-oppmap'); m.appendChild(WHR.map(G, s, {})); w.appendChild(m);
    var z = el('p', 'wh-oppz', 'Animals: ' + (G.pl[s].zoo.map(WHR.nm).join(', ') || 'none yet') + '. Sponsors: ' + (G.pl[s].spons.map(WHR.nm).join(', ') || 'none') + '. Cards in hand: ' + G.pl[s].hand.length + '.');
    w.appendChild(z); openWin(seatName(s) + "'s zoo", w, true);
  }
  function dispWin() { var w = el('div', 'wh-dispwin'); w.appendChild(WHR.disp(G, P)); openWin('Display', w, true); }
  function countUp(root) {
    [].forEach.call(root.querySelectorAll('[data-to]'), function (e) {
      var to = +e.getAttribute('data-to'); if (!WHART.motion()) { e.textContent = String(to); return; }
      var from = to - Math.min(60, Math.abs(to)) * (to < 0 ? -1 : 1), t0 = performance.now();
      (function f(t) { var k = Math.min(1, (t - t0) / 900); e.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); })(t0);
    });
  }
  function sheetWin() {
    var w = el('div', 'wh-sheet'); w.appendChild(WHR.tracks(G, H, false));
    for (var s = 0; s < G.n; s++) if (s !== H) w.appendChild(WHR.opp(G, s));
    w.appendChild(el('h3', '', 'Display')); w.appendChild(WHR.disp(G, P));
    openWin('Zoo sheet', w);
  }
  function showEnd() {
    if (!G || !G.over) return;
    if ($('#wh-break')) { endAfter = true; return; }   // the last break's ceremony first, then the result
    if (!opts.lesson && !opts.noSave) try { localStorage.setItem('wh-finished', '1'); } catch (e) { }
    if (WHP.onEnd) { var f = WHP.onEnd; return f(G); }
    var sc = WH.score(G), w = el('div', 'wh-result'), won = G.solo ? G.winner === 0 : (G.winner === H || (Array.isArray(G.winner) && G.winner.indexOf(H) >= 0));
    w.appendChild(el('h3', 'wh-rtitle', G.solo ? (won ? 'You won the solo game' : 'Not yet: the zoo needs a score of 0') : won ? 'You win' : seatName(Array.isArray(G.winner) ? G.winner[0] : G.winner) + ' wins'));
    if (G.solo) w.appendChild(el('p', 'wh-rsolo', 'Your score ' + sc[H] + ' against the target 0 (' + (won ? 'reached' : (0 - sc[H]) + ' short') + ').'));
    var ch = G.solo && G.chal, sum = ch ? ch.total + sc[H] : 0;
    if (ch) w.appendChild(el('p', 'wh-rsolo', 'Challenge, game ' + ch.game + ' of 3. All scores together: ' + sum + (ch.game < 3 ? '. After three games you need 0 or more.' : sum >= 0 ? '. Challenge passed!' : '. You needed 0 or more.')));
    var bk = function (p) { return p.endBk || { appeal: p.appeal, consBefore: p.cons, finalId: p.finals[0], finalCP: 0, sponsorCons: 0, sponsorAppeal: 0, cons: p.cons, vp: sc[p.seat] }; };
    var cpts = function (c) { return 2 * Math.min(c, 10) + 3 * Math.max(c - 10, 0); };
    // big scores (count up), one per player, winner first
    var order = G.pl.map(function (p, s2) { return s2; }).sort(function (x, y) { return bk(G.pl[y]).vp - bk(G.pl[x]).vp; });
    var big = el('div', 'wh-rbig');
    order.forEach(function (s2) { var b = bk(G.pl[s2]), c = el('div', 'wh-rsc' + (s2 === H ? ' wh-me' : '')); c.appendChild(el('small', '', seatName(s2)));
      var pts = b.appeal + cpts(b.cons), shown = G.roundLim ? pts : b.vp;   // short game: plain points (appeal + conservation points), highest wins
      var n = el('b', '', String(shown)); n.setAttribute('data-to', shown); c.appendChild(n); c.appendChild(el('span', '', G.roundLim ? 'appeal + conservation points' : b.appeal + ' appeal + ' + cpts(b.cons) + ' from conservation - ' + (G.pl[s2].meet || 114) + ' finish line')); big.appendChild(c); });
    w.appendChild(big);
    // highlights strip: what you built
    var me = G.pl[H], hl = el('div', 'wh-rhl');
    [[me.zoo.length, 'animals'], [me.bld.filter(function (x) { return !x.printed && !x.blocked; }).length, 'buildings'], [me.appeal, 'appeal'], [me.cons, 'conservation'], [me.spons.length, 'sponsors']].forEach(function (x) { var c = el('div'); c.appendChild(el('b', '', String(x[0]))); c.appendChild(el('span', '', x[1])); hl.appendChild(c); });
    w.appendChild(hl);
    var tb = el('table', 'wh-rtab'), hr = el('tr'); hr.appendChild(el('th', '', ''));
    G.pl.forEach(function (p, s2) { hr.appendChild(el('th', '', seatName(s2))); }); tb.appendChild(hr);
    var rows = [
      ['Appeal', function (b) { return b.appeal - b.sponsorAppeal; }],
      ['Conservation before the end', function (b) { return b.consBefore; }],
      ['Final scoring card', function (b) { return (b.finalIds || [b.finalId]).filter(Boolean).map(WHR.nm).join(', ') + ' ' + '+' + b.finalCP; }],
      ['Sponsor end effects', function (b) { var t = []; if (b.sponsorCons) t.push('+' + b.sponsorCons + ' cons'); if (b.sponsorAppeal) t.push('+' + b.sponsorAppeal + ' appeal'); return t.join(', ') || '0'; }],
      ['Total conservation', function (b) { return b.cons; }],
      ['Conservation points', function (b) { return cpts(b.cons); }],
      ['Appeal + conservation points', function (b) { return b.appeal + cpts(b.cons); }],
      ['Finish line', function () { return String(G.pl[0].meet || 114); }],
      ['Final score', function (b) { return b.vp; }]
    ];
    if (G.roundLim) rows = rows.filter(function (rw) { return !/^(Finish line|Final score)$/.test(rw[0]); });
    rows.forEach(function (rw, ri) {
      var r = el('tr', ri === rows.length - 1 ? 'wh-rtot' : ''); r.appendChild(el('th', '', rw[0]));
      G.pl.forEach(function (p) { r.appendChild(el('td', '', String(rw[1](bk(p))))); }); tb.appendChild(r);
    });
    var det = el('details', 'wh-rdet'); det.appendChild(el('summary', '', 'How the score is counted'));
    var wrap = el('div', 'wh-rwrap'); wrap.appendChild(tb); det.appendChild(wrap);
    det.appendChild(el('p', 'wh-rnote', G.roundLim ? 'Points = appeal + conservation points (2 each up to 10, then 3 each). Most points after the last round wins.' : 'Final score = appeal + conservation points (2 each up to 10, then 3 each) - the finish line (' + (G.pl[0].meet || 114) + ').'));
    w.appendChild(det);
    setTimeout(function () { countUp(w); }, 60);
    var again = el('button', 'wh-primary wh-pulse', ch ? (ch.game < 3 ? 'Game ' + (ch.game + 1) + ' of 3' : 'New challenge') : 'Play again'); again.type = 'button';
    var tt = el('button', 'wh-sec', 'Title'); tt.type = 'button'; tt.onclick = function () { GX.close(); title(); };
    w.appendChild(again); w.appendChild(tt);
    sfx(won ? 'win' : 'lose');
    // full screen, story first: who keeps the land, then the numbers; no close button (Play again or Title)
    var old = $('#wh-final'); if (old) old.remove();
    var ov = el('div'); ov.id = 'wh-final'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Result');
    var cd = el('div', 'wh-fcard gx-endsheet' + (won ? ' wh-fwon' : ''));
    var riv = G.n > 1 ? seatName(order.filter(function (q) { return q !== H; })[0]) : '';
    cd.appendChild(el('div', 'wh-fk', G.solo ? 'Solo game' : 'Ribbon Day'));
    var rt0 = w.querySelector('.wh-rtitle'); cd.appendChild(el('h2', 'wh-rtitle', G.solo ? (rt0 ? rt0.textContent : '') : won ? 'Wildhaven wins the ribbon!' : riv + ' takes the ribbon'));
    var star = me.zoo.length ? WHR.nm(me.zoo[me.zoo.length - 1]) : '';
    cd.appendChild(el('p', 'wh-fstory', won ? 'The town keeps your land.' + (star ? ' Children queue for the ' + star + '.' : '') + (riv ? ' ' + riv + ' tips her hat: "Next year."' : '')
      : (riv ? riv + '\'s zoo came further this time. Warden Ada: "We plan better and go again."' : 'Warden Ada: "More animals, sooner. We go again."')));
    if (rt0) rt0.remove(); cd.appendChild(w);
    ov.appendChild(cd); document.body.appendChild(ov); if (window.WH3 && WH3.end) WH3.end(ov, G, H);   // ?look=3d: my finished zoo beside the score
    again.onclick = function () { ov.remove(); if (!ch) return newGame(Object.assign({}, opts, { coach: 0 })); if (ch.level) quick.lvl = ch.level; playWin(ch.game < 3 ? { game: ch.game + 1, total: sum, maps: ch.maps, box: WH.leftover(G) } : null); };
    tt.onclick = function () { ov.remove(); title(); };
    if (WHF.on(G)) WHF.end(w, again, fullGame);
  }

  // ------------------------------------------------------------------ title, games, save
  function save() { if (opts.noSave || !G) return; try { localStorage.setItem('wh-save', WH.serialize(G)); } catch (e) { } }
  function hasSave() { try { var s = localStorage.getItem('wh-save'); return !!s && !WH.deserialize(s).over; } catch (e) { return false; } }   // a finished game is nothing to continue
  function finished() { try { var s = localStorage.getItem('wh-save'); return !!localStorage.getItem('wh-finished') || !!(s && WH.deserialize(s).over); } catch (e) { return false; } }
  function firstGame() { newGame({ sets: {}, rivals: 1, level: 'easy', first: 0, map: 'A', maps: dealMaps('A', 1, {}), coach: 1, seed: 365, stages: 1 }); }   // a newcomer's start: one real game in four stages (first.js), always the deal of the tutorial film (film/SCRIPT.md)
  function fullGame() { newGame({ sets: {}, rivals: 1, level: 'easy', first: 'random', map: 'A', maps: dealMaps('A', 1, {}) }); }
  var quick = { n: 1, lvl: 'normal', len: 0, how: null, map: null, deal: null };   // real rules by default: the game ends when the tracks meet (REAL-GAME-DIFF.md); the 18-round house rule is no longer offered
  // the boxes a player can switch on: printed content only. Every one is on from the first visit; what the player switches off is remembered (new key: an old "off" was only the old default)
  var EXTRA = [['guests', 'Guests'], ['maps', 'New maps'], ['redrawn', 'Redrawn maps'], ['pack', 'Five plots'], ['wing', 'Sea Wing']];
  function offered(o) { var k = {}; EXTRA.forEach(function (x) { if (o && o[x[0]]) k[x[0]] = 1; }); return k; }   // a saved choice of a box that is gone is dropped
  function allSets() { return { guests: 1, maps: 1, redrawn: 1, pack: 1, wing: 1 }; }
  function saveSets() { try { localStorage.setItem('wh-extras', JSON.stringify(quick.sets)); } catch (e) { } }
  function extraWord(on) { var n = EXTRA.filter(function (x) { return on[x[0]]; }).length; return n ? 'with ' + n + ' extra' + (n > 1 ? 's' : '') : 'base box only'; }
  quick.sets = allSets(); delete quick.sets.wing;   // Sea Wing starts with a draft of other action cards: a player turns it on when they know the game
  try { var xs = JSON.parse(localStorage.getItem('wh-extras')); if (xs) quick.sets = offered(xs); } catch (e) { }
  var boxes = { get: function (k) { return !!quick.sets[k]; }, put: function (k, v) { if (v) quick.sets[k] = 1; else delete quick.sets[k]; }, save: saveSets };   // the same choice as in the New game window (boxpage.js)
  var SOLO = 'Solo: no rivals. 6 rounds of 7, 6, 5, 4, 3 and 2 turns with a break after each of the first five. You start with some appeal (less on Hard). You win with a score of 0 or more.';
  /* start screen: the drawn scene (animals walking to the gate), big title, Play = the full real game
     (playbook 3.5c; Continue lies above it while a game is saved), two tiles (Journey, Practise one rule), settings in a window */
  function title() {
    var T = $('#wh-title'); T.innerHTML = ''; T.style.zIndex = ''; T.className = 'ovl wh-start';
    var tall = innerHeight > innerWidth, W0 = tall ? 900 : 1600, H0 = tall ? 1620 : 900, sc = el('div', 'art' + (tall ? ' wh-tall' : '')); sc.setAttribute('role', 'img'); sc.setAttribute('aria-label', 'The animals walk to the zoo gate');
    sc.appendChild(WHART.img(tall ? 'bg-title-tall' : 'bg-title', 'wh-tland', ''));
    WH_WORLD.walk[tall ? 1 : 0].forEach(function (q, i) { var b = WHART.box(q[0]), w = q[3] * b[2] / b[3], m = WHART.img('c-' + q[0], 'wh-twalk' + (q[4] ? ' wh-tflip' : ''), ''); m.style.cssText = 'left:' + (q[1] - w / 2) / W0 * 100 + '%;top:' + (q[2] - q[3]) / H0 * 100 + '%;width:' + w / W0 * 100 + '%;--i:' + i; sc.appendChild(m); });
    T.appendChild(sc);
    document.body.classList.add('wh-titleon'); try { WHSFX.ambient(false); } catch (e) { }
    T.appendChild(el('div', 'shade'));
    var gear = el('button', 'wh-gear'); gear.type = 'button'; gear.id = 'wh-gear'; gear.setAttribute('aria-label', 'Settings');
    gear.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg><span>Settings</span>';   // owner 19 Dec: an unlabeled sun
    gear.onclick = function () { T.style.zIndex = '40'; var m = $('#menubtn'); if (m) m.click(); };
    T.appendChild(gear);
    var box = el('div', 'wh-tbox');
    var sg = el('div', 'wh-tsign'); sg.appendChild(el('h1', 'ttl', (window.WH_NAMES && WH_NAMES.game) || 'Wildhaven')); sg.appendChild(el('p', 'tag', 'Build a zoo. Save the wild.')); box.appendChild(sg);
    var cont = hasSave(), big = el('div', 'wh-bigs'), go = function () { T.hidden = true; document.body.classList.remove('wh-titleon'); };
    if (cont) {
      var ct = el('button', 'wh-primary wh-big wh-pulse', 'Continue'); ct.id = 'wh-cont'; ct.type = 'button'; ct.setAttribute('data-gx-primary', '');
      if (WHF.saved()) ct.appendChild(el('small', 'wh-withx', WHF.saved()));
      ct.onclick = function () { sfx('select'); go(); load(WH.deserialize(localStorage.getItem('wh-save')), {}); };
      big.appendChild(ct);
    }
    var fresh = !finished();   // never finished a game: "First game" leads, Play waits below it
    if (fresh) {
      var fg = el('button', 'wh-primary wh-big' + (cont ? ' wh-big2' : ' wh-pulse'), 'First game'); fg.id = 'wh-first'; fg.type = 'button'; if (!cont) fg.setAttribute('data-gx-primary', '');
      fg.appendChild(el('small', 'wh-withx', 'Learn in 4 stages'));
      fg.onclick = function () { sfx('select'); go(); firstGame(); };
      big.appendChild(fg);
      var wt = el('button', 'wh-primary wh-big wh-big2 wh-watch', 'Watch how to play'); wt.id = 'wh-watch'; wt.type = 'button'; wt.appendChild(el('small', 'wh-withx', '2 short films')); wt.onclick = function () { sfx('tap'); WHV.open(); }; big.appendChild(wt);
    }
    var st = el('button', 'wh-primary wh-big' + (cont || fresh ? ' wh-big2' : ' wh-pulse'), 'Play'); st.id = 'wh-start'; st.type = 'button'; if (!cont && !fresh) st.setAttribute('data-gx-primary', '');
    if (cont) st.textContent = 'Play a new game';
    st.appendChild(el('small', 'wh-withx', extraWord(quick.sets)));
    st.onclick = function () { sfx('select'); playWin(); };
    big.appendChild(st); box.appendChild(big);
    var tiles = el('div', 'wh-tiles');
    var tile = function (id, name, line, icon, fn) {
      var b = el('button', 'wh-tile'); b.type = 'button'; b.id = id; var i = el('span', 'wh-tic'); i.innerHTML = icon; i.setAttribute('aria-hidden', 'true'); b.appendChild(i);
      b.appendChild(el('b', '', name)); b.appendChild(el('small', '', line)); b.onclick = function () { sfx('tap'); fn(); }; tiles.appendChild(b);
    };
    tile('wh-journey', 'Journey', '15 stops, one story', '<svg viewBox="0 0 24 24"><path d="M4 19c3-6 6 2 9-4s5-6 7-9" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="3 3"/><circle cx="20" cy="6" r="2.4" fill="currentColor"/><circle cx="4" cy="19" r="2" fill="currentColor"/></svg>', function () { go(); if (window.WHJ) WHJ.open(); else newGame({}); });
    tile('wh-lessons', 'Practise one rule', 'Short lessons', '<svg viewBox="0 0 24 24"><path d="M3 8l9-4 9 4-9 4zM7 10v5c3 2 7 2 10 0v-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>', function () { if (window.WHL && WHL.listWin) WHL.listWin(); });
    box.appendChild(tiles);
    var bx = el('button', 'wh-boxbtn', 'Boxes and cards'); bx.type = 'button'; bx.setAttribute('data-a', 'boxes'); box.appendChild(bx);
    T.appendChild(box); T.hidden = false;
  }
  function playWin(ch) {   // the real game: rivals, level, zoo map. ch = the next game of a running solo challenge: only the map is left to choose
    var T = $('#wh-title'); if (T && !T.hidden) T.style.zIndex = '40';
    var w = el('div', 'wh-quick'), op = el('div', 'wh-qopts'); w.appendChild(op);
    if (ch) { quick.n = 0; quick.how = 'deal'; op.hidden = true; }
    var sl = el('p', 'wh-solo', SOLO), three = seg('Solo', [[0, 'One game'], [1, '3 in a row']], quick.three || 0, function (v) { quick.three = v; }), att = seg('Attack cards', [[0, 'As printed'], [1, 'Friendly']], quick.friendly || 0, function (v) { quick.friendly = v; });
    att.title = 'Friendly: cards that attack other zoos have their solo effect instead'; three.title = 'Used cards, maps and bonus tiles stay out of the next game; all three scores together must reach 0';
    var who1 = function () { sl.hidden = three.hidden = quick.n !== 0; att.hidden = quick.n === 0; }; who1();
    op.appendChild(seg('Rivals', [[0, 'Solo'], [1, '1'], [2, '2'], [3, '3']], quick.n, function (v) { quick.n = v; who1(); if (quick.how === 'row') cards(); }));
    op.appendChild(seg('Level', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], quick.lvl, function (v) { quick.lvl = v; }));
    if (ch) { quick.sets = offered(ch.sets); if (Object.keys(ch.sets || {}).length > Object.keys(quick.sets).length) ch.box = null; }   // a challenge from before a box left the game goes on with a fresh deck
    var xl = el('p', 'wh-solo wh-xline'), xa = el('div', 'wh-seg'), xb = el('div', 'wh-seg'), bt = function (box, label, f) { var b = el('button', '', label); b.type = 'button'; b.onclick = f; box.appendChild(b); return b; }, press = function (b, on) { b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    [[xa, 'Play with'], [xb, 'Extra boxes']].forEach(function (q) { q[0].setAttribute('role', 'group'); q[0].setAttribute('aria-label', q[1]); q[0].appendChild(el('span', '', q[1])); });
    var setX = function (sets) { var pick = function (q) { return [q.maps, q.redrawn, q.pack].join(); }, m = pick(quick.sets); quick.sets = sets; saveSets(); showX(); if (m !== pick(sets)) { pool(); quick.deal = shuffled(ADV).slice(0, 2); row = null; cards(); } };
    var none = bt(xa, 'Base box only', function () { setX({}); }), all = bt(xa, 'All extras', function () { setX(allSets()); });
    var one = EXTRA.map(function (it) { return bt(xb, it[1], function () { var o = Object.assign({}, quick.sets); if (o[it[0]]) delete o[it[0]]; else o[it[0]] = 1; setX(o); }); });   // any of them together
    var showX = function () {
      var on = EXTRA.filter(function (x) { return quick.sets[x[0]]; }).map(function (x) { return x[1]; }), w = extraWord(quick.sets);
      xl.textContent = w[0].toUpperCase() + w.slice(1) + (on.length ? ': ' + on.join(', ') : '') + '.'; press(none, !on.length); press(all, on.length === EXTRA.length); one.forEach(function (b, i) { press(b, !!quick.sets[EXTRA[i][0]]); });
    }; showX();
    op.insertBefore(xa, op.firstChild); op.insertBefore(xl, op.firstChild); op.appendChild(xb);
    op.appendChild(el('p', 'wh-solo', 'Guests: 3 zoo cards. New maps: 2 maps. Redrawn maps: 8 maps. Five plots: 5 maps. Sea Wing: sea animals, tanks, schools and other action cards.'));
    op.appendChild(sl); op.appendChild(three); op.appendChild(att);
    // the zoo map: dealt two and keep one (the real setup), any of the ten, or the first-game map for everybody
    var ADV, ALL, pool = function () { ALL = allMaps(quick.sets).map(function (m) { return m.id; }); ADV = allMaps(quick.sets).filter(function (m) { return m.ability; }).map(function (m) { return m.id; }); }; pool();
    var mapBox = quick.sets.maps || quick.sets.redrawn || quick.sets.own || quick.sets.pack;
    if (!quick.how) { quick.how = mapBox ? 'deal' : 'first'; try { if (localStorage.getItem('wh-played')) quick.how = 'deal'; } catch (e) { } }   // the book: the basic map for a first game; with a map box switched on, its maps are dealt
    if (!quick.deal || ch) quick.deal = shuffled(ch ? ADV.filter(function (m) { return ch.maps.indexOf(m) < 0; }) : ADV).slice(0, 2);
    var mw = el('div', 'wh-mappick'), box = el('div', 'wh-mapcards');
    var row = null, note = el('p', 'wh-solo');   // players + 1 maps on the table: whoever plays last picks first
    var layRow = function () {
      var n = quick.n + 1, first = quick.len ? 0 : Math.floor(Math.random() * n), left = shuffled(ADV).slice(0, n + 1), order = WH.mapOrder(n, first), said = [];
      row = { first: first, maps: [], left: left, after: order.slice(order.indexOf(0) + 1) };
      order.slice(0, order.indexOf(0)).forEach(function (s) { row.maps[s] = left.splice(Math.floor(Math.random() * left.length), 1)[0]; said.push(RIVALS[s - 1] + ' took ' + WHR.mapInfo(row.maps[s]).name); });
      note.textContent = (said.length ? said.join('. ') + '. ' : 'You play last, so you pick first. ') + 'Tap your map.';
    };
    var cards = function () {
      if (quick.how === 'row' && !quick.n) quick.how = 'deal';
      if (quick.how === 'row') { if (!row || row.n !== quick.n || row.len !== quick.len) { layRow(); row.n = quick.n; row.len = quick.len; } } else row = null;
      note.hidden = !row;
      var ids = row ? row.left : quick.how === 'deal' ? quick.deal : quick.how === 'pick' ? ALL : ['A'];
      if (ids.indexOf(quick.map) < 0) quick.map = ids[0];
      box.innerHTML = ''; box.className = 'wh-mapcards wh-mc-' + quick.how;
      ids.forEach(function (id) {
        var i = WHR.mapInfo(id), b = el('button', 'wh-mapcard' + (id === quick.map ? ' on' : '')); b.type = 'button'; b.setAttribute('data-map', id); b.setAttribute('aria-pressed', id === quick.map ? 'true' : 'false');
        var pic = el('span', 'wh-mcpic'); pic.appendChild(WHR.mapPreview(id)); b.appendChild(pic);
        b.appendChild(el('b', '', i.name)); b.appendChild(el('span', 'wh-mctx', i.text));
        b.onclick = function () { quick.map = id; sfx('select'); [].forEach.call(box.children, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); };
        box.appendChild(b);
      });
    };
    mw.appendChild(seg('Zoo map', [['first', 'Basic'], ['deal', 'Deal two'], ['row', 'Shared row'], ['pick', 'All']], quick.how, function (v) { quick.how = v; cards(); }));
    mw.appendChild(note); mw.appendChild(box); cards();
    if (innerWidth < 720) [mw, xl, xa].forEach(function (e) { op.insertBefore(e, xb); }); else w.appendChild(mw);   // phone: rivals, level and map above Start; the extra boxes after them
    op.appendChild(el('p', 'wh-solo', 'The game ends when somebody\'s appeal and conservation markers meet.'));
    var qb = el('button', 'wh-primary', ch ? 'Start game ' + ch.game + ' of 3' : 'Start game'); qb.id = 'wh-qstart'; qb.type = 'button';
    qb.onclick = function () { var cg = quick.n || !(ch || quick.three) ? null : { game: ch ? ch.game : 1, total: ch ? ch.total : 0, maps: (ch ? ch.maps : []).concat(quick.how === 'deal' ? quick.deal : [quick.map]), box: ch ? ch.box : null, sets: quick.sets }; try { GX.close(); } catch (e) { } T.hidden = true; document.body.classList.remove('wh-titleon'); quick.deal = null; quick.how = quick.how === 'first' ? 'deal' : quick.how; try { localStorage.setItem('wh-played', '1'); } catch (e) { } if (row) { row.maps[0] = quick.map; var rest = row.left.filter(function (m) { return m !== quick.map; }); row.after.forEach(function (s) { row.maps[s] = rest.splice(Math.floor(Math.random() * rest.length), 1)[0]; }); }
      newGame({ sets: quick.sets, chal: cg, friendly: quick.n && quick.friendly, first: row ? row.first : quick.len ? 0 : 'random', rivals: quick.n, level: quick.lvl, roundLim: quick.n ? quick.len : 0, maps: row ? row.maps : dealMaps(quick.map, quick.n, quick.sets) }); };
    w.appendChild(qb);
    openWin(ch ? 'Solo challenge, game ' + ch.game + ' of 3' : 'New game', w, true);
  }
  function printedNote(kind, i) { var c = (WH.MAP.info(G.pl[H].map).m[kind] || [])[i]; return c ? 'also ' + WHR.BONUS[c][1].toLowerCase() : ''; }   // what my map prints under the next partner zoo or university
  function taskNote(m) {   // what a partner zoo or a university is worth to me, on its button (facts, no advice)
    if (m.t !== 'task' && m.t !== 'zoo' && m.t !== 'uni') return '';
    if (m.k === 'proj') { var pr = WH.CARD[m.p], lv = pr.slots[m.slot];
      if (pr.kind === 'release') return m.animal ? WHR.nm(m.animal) + ' LEAVES your zoo, -' + WH.CARD[m.animal].ap + ' appeal, +' + lv.cp + ' conservation' : '';
      return lv ? WHR.projLines(pr)[0].replace(/:$/, '') + ' (needs ' + lv.need + '), +' + lv.cp + ' conservation' : ''; }
    if (m.c && (m.k === 'zoo' || m.t === 'zoo')) { var zb = printedNote('zooBonus', G.pl[H].partners.length - 1), n = G.pl[H].hand.filter(function (id) { return (WH.CARD[id].cont || []).indexOf(m.c) >= 0 && WH.CARD[id].type === 'animal'; }).length; return [n ? n + (n > 1 ? ' hand animals' : ' hand animal') : '', zb].filter(Boolean).join(', '); }
    var u = m.u && WH.API.uniOf(m.u);
    return u ? [u.cat ? '1 ' + WHR.iconName(u.cat) + ' icon and the next card of that kind' : '', u.hand ? 'hand limit ' + u.hand : '', u.sci ? '+' + u.sci + ' Research' : '', u.rp ? '+' + u.rp + ' reputation' : '', printedNote('uniBonus', G.pl[H].unis.length - 1)].filter(Boolean).join(', ') : '';
  }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function allMaps(sets) { sets = sets || {}; return WH.DATA.maps.concat(sets.maps ? WH.DATA.printedMaps : [], sets.redrawn ? WH.DATA.redrawnMaps : [], sets.pack ? WH.DATA.packMaps : [], sets.own ? WH.DATA.newMaps.concat(WH.DATA.plotMaps) : []); }
  function dealMaps(mine, rivals, sets) {   // beginner map: everybody plays it; advanced map: every rival has another one of its own
    var m = allMaps(sets).filter(function (x) { return x.id === mine; })[0], out = [mine];
    var pool = m.ability ? shuffled(allMaps(sets).filter(function (x) { return x.ability && x.id !== mine; }).map(function (x) { return x.id; })) : [mine, mine, mine];
    return out.concat(pool.slice(0, rivals));
  }
  function seg(label, items, cur, f) {
    var g = el('div', 'wh-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); g.appendChild(el('span', '', label));
    items.forEach(function (it) { var b = el('button', it[0] === cur ? 'on' : '', it[1]); b.type = 'button'; b.setAttribute('aria-pressed', it[0] === cur ? 'true' : 'false'); b.onclick = function () { [].forEach.call(g.querySelectorAll('button'), function (x) { x.className = ''; x.setAttribute('aria-pressed', 'false'); }); b.className = 'on'; b.setAttribute('aria-pressed', 'true'); f(it[0]); }; g.appendChild(b); });
    return g;
  }
  var RIVALS = ['Juniper', 'Captain Sorrel', 'Mr Fenn'];
  function newGame(o) {
    o = o || {};
    var n = (o.rivals == null ? 1 : o.rivals) + 1, seats = [{ ai: null, name: 'You' }];
    for (var i = 1; i < n; i++) seats.push({ ai: o.level || 'easy', name: RIVALS[i - 1] });
    var go = { players: n, seats: seats, seed: o.seed || (Date.now() % 100000) + 1, map: o.map || 'A' }; if (o.first != null) go.first = o.first === 'random' ? Math.floor(Math.random() * n) : o.first; if (o.maps) go.maps = o.maps; if (o.meet) go.meet = o.meet; if (o.roundLim) go.roundLim = o.roundLim;
    if (n === 1) go.solo = o.level || 'easy'; if (o.friendly) go.friendly = true; if (o.sets) go.sets = o.sets; if (o.chal && o.chal.box) go.box = o.chal.box;
    var g = WH.newGame(go); if (o.coach) g.coach = 1; if (o.chal) g.chal = { game: o.chal.game, total: o.chal.total, maps: o.chal.maps, level: o.level, sets: o.chal.sets }; if (o.stages) WHF.start(g);
    load(g, o);
  }
  function load(g, o) {
    if (!(o && (o.journey || o.lesson)) && window.WHJ && WHJ.quit) WHJ.quit();
    document.body.classList.remove('wh-titleon'); try { WHSFX.ambient(true); } catch (e) { }
    opts = o || {}; G = g; window.G = G; U = {}; aiWait = null; aiPre = humanLast = false; brkPend = null; hideBanner(); clearTimeout(timer); aiPause = 0; turnB = null; aiCarry = []; aiCarryE = []; aiCells = null; ['#wh-break', '#wh-brkpay', '#wh-beat', '#wh-event', '#wh-final'].forEach(function (q) { var e = $(q); if (e) e.remove(); });
    var T = $('#wh-title'); if (T) T.hidden = true;
    try { GX.close(); } catch (e) { }
    render(); runAI();
  }

  // ------------------------------------------------------------------ events (one delegated listener)
  function onClick(ev) {
    var t = ev.target; if (!t.closest) return;
    var z = t.closest('[data-zoom]'); if (z) { ev.stopPropagation(); ev.preventDefault(); zoom(z.getAttribute('data-zoom')); return; }
    if (!G) return;
    var o = t.closest('[data-opp]'); if (o) { oppWin(+o.getAttribute('data-opp')); return; }
    if (t.closest('#wh-dispbtn')) { dispWin(); return; }
    if (t.closest('#wh-go')) { if (P.primary) P.primary.fn(); return; }
    var a = t.closest('[data-act]'); if (a && !t.closest('.wh-oppwin')) { var k = a.getAttribute('data-act'); if (P.acts[k]) { tapAct(k); } else { if (P.locked && P.locked.indexOf(k) >= 0) toast(WHR.lockWhy(k)); else if (top() && top().k === 'turn' && !isAI(top().seat) && !aiWait) toast(noUse(k)); nudge(); } return; }
    var h = t.closest('[data-hand]'); if (h) { var hid = h.getAttribute('data-hand'), f = P.hand[hid]; if (f) f(); else { var tk = top(); if (tk && tk.k === 'animals' && tk.seat === H) { var ww = animalWhy(hid); if (ww) { toast(ww); return; } } zoom(hid); } return; }
    var d = t.closest('[data-disp]'); if (d) { var i = +d.getAttribute('data-disp'), g = P.disp[i]; if (g) { if (GX.open) GX.close(); g(); } else zoom(G.disp[i]); return; }
    var x = t.closest('.wh-hex'); if (x && !t.closest('.wh-oppwin')) { var hf = P.hex[x.getAttribute('data-cell')]; if (hf) hf(); else if (Object.keys(P.hex).length) nudge(); return; }
  }
  function tapAct(k) {
    if (U.xpick) { var xm = WH.legal(G).filter(function (m) { return m.t === 'xtok' && m.a === k; })[0]; U.xpick = false; if (xm) act(xm); else render(); return; }
    if (U.act === k) { if (narrow()) { U.act = null; sfx('select'); render(); } return; }
    var L = WH.legal(G).filter(function (m) { return m.t === 'act' && m.a === k; });
    var xs = L.map(function (m) { return m.x || 0; }), minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    if (!L.length || maxX > minX) { U.act = k; U.x = 0; sfx('select'); render(); return; }   // X-tokens can raise strength: pick it first
    var mv = L.filter(function (m) { return (m.x || 0) === minX; })[0];
    var back = { G: WH.clone(G), a: k }; act(mv); undo = (G.breaks === back.G.breaks && G.pl[H].hand.length === back.G.pl[H].hand.length && G.deck.length === back.G.deck.length && !G.over) ? back : null;   // no Back once hidden cards were seen
    render();
  }
  function animalWhy(id) {   // the first reason this hand animal cannot go in now, in plain words
    var a = WH.CARD[id]; if (!a || a.type !== 'animal') return '';
    var N = window.WH_NAMES || {}, p = G.pl[H], cost = WH.animalCost(G, H, a);
    if (!WH.reqOk(G, H, a)) { var ic = WH.icons(G, H), miss = [];
      Object.keys(a.req || {}).forEach(function (k) { var need = a.req[k], have = k === 'pz' ? WH.zoosFor(G, H, id) : k === 'rep' ? p.rep : (ic[k] || 0);
        if (have < need) miss.push(need + ' ' + (k === 'pz' ? 'partner zoo of its continent (' + ((N.icons && N.icons[a.cont[0]]) || '') + ')' : k === 'rep' ? 'reputation' : k === 'appeal' ? 'appeal' : k === 'a2' || k === 's2' ? 'upgraded action' : ((N.icons && N.icons[k]) || k) + ' icon') + (need > 1 && k !== 'rep' && k !== 'appeal' ? 's' : '') + ' (you have ' + have + ')'); });
      if (miss.length) return WHR.nm(id) + ' needs ' + miss.join(' and ') + '.'; }
    var SPH = { pz: ['Petting Yard', 'petting'], rh: ['Reptile House', 'reptile'], av: ['Large Aviary', 'aviary'], aq: a.size > 2 ? ['Big Tank', 'tank5'] : ['Small Tank', 'tank2'] }, sp0 = !a.std && a.sp && a.sp[0] && SPH[a.sp[0].t];
    if (sp0 && !WH.homes(G, H, a).length) { var bd = WH.DATA.buildings[sp0[1]] || {}; return WHR.nm(id) + ' lives in a ' + sp0[0] + ', not an enclosure (Build: ' + (bd.cost != null ? bd.cost + ' money' : 'a ' + sp0[0]) + ').'; }
    if (!WH.homes(G, H, a).length) return WHR.nm(id) + ' needs an empty enclosure of size ' + a.size + (a.rock ? ' next to ' + a.rock + ' rock' : '') + (a.water ? (a.rock ? ' and ' : ' next to ') + a.water + ' water' : '') + '.';
    if (cost > p.money) return WHR.nm(id) + ' costs ' + cost + ' money (you have ' + p.money + ').';
    return '';
  }
  function sponsorWhy(id) {   // the first reason this hand card cannot be played on the Sponsors step
    var sp = WH.CARD[id], e = top(); if (!sp) return '';
    if (sp.type !== 'sponsor') return 'This is not a sponsor card.';
    var N = window.WH_NAMES || {}, p = G.pl[H], q = sp.req || {}, ic = WH.icons(G, H), miss = [];
    if (e && e.left != null && sp.lvl > e.left) return WHR.nm(id) + ' needs strength ' + sp.lvl + ': this card gives ' + e.left + '.';
    if (q.s2 && !p.up.sponsors) return WHR.nm(id) + ' needs your Sponsors card upgraded.';
    if (q.maxAppeal && p.appeal > WH.limit(G, q.maxAppeal)) return WHR.nm(id) + ' may only be played up to ' + WH.limit(G, q.maxAppeal) + ' appeal (you have ' + p.appeal + ').';
    Object.keys(q).forEach(function (k) { if (k === 's2' || k === 'maxAppeal') return; var have = k === 'pz' ? p.partners.length : k === 'rep' ? p.rep : (ic[k] || 0);
      if (have < q[k]) miss.push(q[k] + ' ' + (k === 'pz' ? 'partner zoo' : k === 'rep' ? 'reputation' : k === 'appeal' ? 'appeal' : ((N.icons && N.icons[k]) || k) + ' icon') + ' (you have ' + have + ')'); });
    if (miss.length) return WHR.nm(id) + ' needs ' + miss.join(' and ') + '.';
    if (sp.bld && !WH.legalPlacements(G, H, sp.id, { sponsor: sp.id }).length) return WHR.nm(id) + ' needs room for its building on your map.';
    return '';
  }
  function noUse(k) {   // why an unlit action is unlit, in the honest order: its own strength, then a helper, then the best card
    var p = G.pl[H], act = WHR.actName(k), need = k === 'assoc' || (k === 'animals' && !p.up.animals) ? 2 : 1;
    if (WH.strength(G, H, k) + (p.x || 0) < need) return act + ' needs strength ' + need + ': it grows while you play other actions.';
    if (k === 'assoc' && !p.wFree) return act + ': no helper is free. They come back at the break.';
    if (k === 'animals') { var hs = p.hand.filter(function (c) { return WH.CARD[c] && WH.CARD[c].type === 'animal'; }); if (!hs.length) return 'Animals: no animal card in your hand. Cards draws more.';
      var far = function (c) { var a = WH.CARD[c]; return WH.reqOk(G, H, a) ? (WH.homes(G, H, a).length ? 2 : 1) : 0; };
      var w = animalWhy(hs.slice().sort(function (x, y) { return far(y) - far(x); })[0]); if (w) return w; }   // only the card that gets furthest
    var why = { animals: 'no animal fits an empty enclosure you can afford', build: 'no building fits or you lack money', sponsors: 'no sponsor fits', cards: 'nothing to draw', assoc: 'no task you can do at this strength' }[k] || 'nothing to do with it now';
    return act + ': ' + why + '.';
  }
  function nudge() { sfx('error'); var g = $('#wh-go'); if (g) { g.classList.remove('wh-shake'); void g.offsetWidth; g.classList.add('wh-shake'); } }
  var hooks = { render: [], act: [] };
  function boot() {
    if (booted) return; booted = true;
    try { GX.init({ key: 'wh' }); } catch (e) { }
    document.addEventListener('click', onClick);
    document.addEventListener('wheel', function (e) { var r = e.target.closest && e.target.closest('.wh-handrow'); if (!r || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || r.scrollWidth <= r.clientWidth + 2) return; r.scrollLeft += e.deltaY; e.preventDefault(); }, { passive: false });   // PC: the mouse wheel scrolls card rows sideways
    var rz = null; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(render, 120); });
    if (!(window.GXS && GXS.on)) title();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  return {
    tapAct: function (k) { tapAct(k); }, newGame: newGame, firstGame: firstGame, load: load, act: act, ceremony: function (b0) { ceremony(b0 || brkSnap()); },
    dispWhy: dispWhy, sponsorWhy: sponsorWhy, animalWhy: animalWhy, noUse: noUse, rivalLook: function (s) { var e = G.log.filter(function (x) { return x.seat === s; }).slice(-3); aiWait = { seat: s, who: seatName(s), text: WHD.narrate(G, seatName(s), e, []), plain: true, cells: [], go: function () { aiWait = null; render(); } }; render(); }, render: render, title: title, openWin: openWin, zoom: zoom, oppWin: oppWin, showEnd: showEnd, runAI: runAI, cardWords: cardWords, wordTip: wordTip, preview: preview, toast: toast, hooks: hooks,
    plan: function () { return P; }, state: function () { return { U: U, step: P.step, prompt: P.prompt, ai: !!aiWait, aiPre: aiPre, aiText: aiWait ? String(aiWait.text || '') : '', aiAct: aiWait ? aiAct : '', aiTap: !!(aiWait && aiWait.tap) }; }, idle: function () { return !aiWait && !!G && (G.over || !isAI(top().seat)); },
    boxes: boxes,
    mix: function () { var T = $('#wh-title'); return !G || T && !T.hidden ? (quick.sets.own ? Object.assign({ sea: 1 }, quick.sets) : quick.sets) : G.sets || {}; },   // the extra boxes of the game on the table, on the title the switches
    sheetWin: function () { sheetWin(); }, game: function () { return G; }, seat: function () { return H; }, ui: function () { return U; }, set: function (u) { U = u || {}; render(); }, onEnd: null, hold: null, opts: function () { return opts; }
  };
})();
