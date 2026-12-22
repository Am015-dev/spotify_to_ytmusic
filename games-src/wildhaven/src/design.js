/* Wildhaven design layer (WHD): turn decisions with a visible best outcome per action card, an advisor line on request,
   a reward beat after each of your actions, the Zoo Level meter, and plain one-line narration of rival turns.
   Pure helpers + DOM beats; no rule changes (previews run the real engine on a clone). */
var WHD = (function () {
  var H = 0;
  function top(g) { return g.pend[g.pend.length - 1]; }
  function legal(g) { var L = WH.legal(g); return window.WH_SCEN ? WH_SCEN.filter(g, L) : L; }
  function nm(id) { return WHR.nm(id); }
  function score(p) { return p.appeal + 2 * Math.min(p.cons, 10) + 3 * Math.max(p.cons - 10, 0); }
  function fitsNow(g) {
    var p = g.pl[H];
    return p.hand.some(function (c) { var a = WH.CARD[c]; if (!a || a.type !== 'animal') return false; try { return WH.homes(g, H, a).length > 0 && WH.animalCost(g, H, a) <= p.money; } catch (e) { return false; } });
  }
  function val(g) {
    var p = g.pl[H], v = p.appeal * 1.6 + p.cons * 3 + p.rep * 0.7 + p.money * 0.2 + p.hand.length * 0.6 + p.zoo.length * 1.5 + p.spons.length * 1.5 + p.partners.length * 1.5 + (p.x || 0) * 0.4;
    if (fitsNow(g)) v += 3;   // a home ready for an animal you hold
    if (window.WH_SCEN && g.scn) WH_SCEN.goalItems(g).forEach(function (it) { v += 3 * Math.min(1, it.have / Math.max(1, it.need)); });
    return v;
  }
  function snap(g) { var p = g.pl[H]; return { appeal: p.appeal, cons: p.cons, rep: p.rep, money: p.money, cards: p.hand.length, zoo: p.zoo.length }; }
  function gains(a, b) {
    var out = [], d;
    if ((d = b.appeal - a.appeal)) out.push((d > 0 ? '+' : '') + d + ' appeal');
    if ((d = b.cons - a.cons)) out.push((d > 0 ? '+' : '') + d + ' conservation');
    if ((d = b.rep - a.rep)) out.push((d > 0 ? '+' : '') + d + ' reputation');
    if ((d = b.cards - a.cards) > 0) out.push('+' + d + ' card' + (d > 1 ? 's' : ''));
    if ((d = b.money - a.money)) out.push((d > 0 ? '+' : '') + d + ' money');
    return out;
  }
  function label(g, m) {
    switch (m.t) {
      case 'animal': return nm(m.c);
      case 'build': return WHR.bldName(m.b);
      case 'sponsor': return nm(m.c);
      case 'sbreak': return 'Take money';
      case 'snap': return nm(g.disp[m.i]);
      case 'draw': case 'pick': return 'New cards';
      case 'task': return m.k === 'rep' ? 'Reputation' : m.k === 'zoo' ? 'Partner zoo' : m.k === 'uni' ? 'University' : m.k === 'proj' ? 'Project' : 'Task';
      case 'donate': return 'Donate';
      default: return WHR.describe(g, m);
    }
  }
  // finish one action greedily on a clone: at each of my sub-decisions take the move with the best value one step ahead
  function bestOf(G, actMv) {
    var g = WH.clone(G), a = snap(g), key = null;
    WH.apply(g, actMv);
    for (var step = 0; step < 6 && !g.over; step++) {
      var t = top(g); if (!t || t.seat !== H || t.k === 'turn') break;
      var L = legal(g); if (!L.length) break;
      var best = L[0], bv = -1e9;
      L.slice(0, 120).forEach(function (m) { try { var c = WH.clone(g); WH.apply(c, m); var v = val(c) + (m.t === 'done' ? -0.01 : 0); if (v > bv) { bv = v; best = m; } } catch (e) { } });
      if (!key && best.t !== 'done') key = best;
      WH.apply(g, best);
    }
    var b = snap(g), gl = gains(a, b).filter(function (x) { return x[0] === '+'; });   // headline: what it brings (costs are in the step itself)
    if (key && key.t === 'build' && !fitsNow(G) && fitsNow(g)) gl.unshift('new home');
    return { key: key, label: key ? label(G, key) : '', gains: gl, v: val(g), placed: b.zoo > a.zoo };
  }
  var cache = { k: '', v: null };
  function actPreview(G) {
    var t = top(G); if (!t || t.seat !== H || t.k !== 'turn' || G.over) return null;
    var k = G.seed + ':' + G.turn + ':' + G.log.length; if (cache.k === k) return cache.v;
    var base = val(G), out = {}, best = null;
    var acts = legal(G).filter(function (m) { return m.t === 'act'; });
    var byA = {}; acts.forEach(function (m) { if (!byA[m.a] || (m.x || 0) < (byA[m.a].x || 0)) byA[m.a] = m; });
    Object.keys(byA).forEach(function (a) {
      try {
        var r = bestOf(G, byA[a]); r.gain = r.v - base;
        if (!r.key) { r.label = a === 'animals' ? 'No animal fits yet' : 'Nothing useful'; r.gain = -1; }
        out[a] = r; if (r.key && (!best || r.gain > out[best].gain)) best = a;
      } catch (e) { }
    });
    var v = { acts: out, best: best, why: best ? why(G, best, out[best]) : '' };
    cache = { k: k, v: v }; return v;
  }
  function why(G, a, r) {
    var p = G.pl[H];
    if (a === 'animals') return 'An animal fits right now. Appeal is points, and it pays you again at every break.';
    if (a === 'build') return fitsNow(G) ? 'A bigger home opens room for your next animals.' : 'None of your animals has a home yet: a fence comes first, then the animal.';
    if (a === 'cards') return p.hand.length < 3 ? 'Your hand is nearly empty: new cards give you choices next turn.' : 'Nothing in your hand fits yet: fresh cards (and the display) give better options.';
    if (a === 'assoc') return 'A free task this turn: ' + (r.label || 'reputation') + ' makes later turns stronger.';
    if (a === 'sponsors') return r.label === 'Take money' ? 'Low on money: this refills your purse and moves the break closer.' : 'A sponsor pays you back every break from now on.';
    return '';
  }

  // ---------------------------------------------------------------- Zoo Level meter
  var STEP = 6;
  function level(p) { var s = score(p); return { lv: 1 + Math.floor(s / STEP), pct: Math.round(100 * (s % STEP) / STEP), s: s }; }
  function meter(G) {
    var p = G.pl[H], L = level(p), w = WHR.el('div', 'wh-zlv'); w.setAttribute('aria-label', 'Zoo level ' + L.lv + ', ' + L.pct + '% to the next');
    w.appendChild(WHR.el('b', '', 'Zoo level ' + L.lv));
    var bar = WHR.el('span', 'wh-zbar'), f = WHR.el('i'); f.style.width = L.pct + '%'; bar.appendChild(f); w.appendChild(bar);
    return w;
  }

  // ---------------------------------------------------------------- reward beat after each of your actions
  function before(G) { return { snap: snap(G), zoo: G.pl[H].zoo.slice(), bld: G.pl[H].bld.length, sp: G.pl[H].spons.length, lv: level(G.pl[H]).lv }; }
  // called by play.js after any of my moves; when my turn is over, show what it brought
  function settle(G, b0) {
    if (!b0) return 0;
    var t = top(G); if (!G.over && t && t.seat === H && t.k !== 'turn') return 0;   // still mid-action
    var p = G.pl[H], a = b0.snap, b = snap(G), newA = p.zoo.filter(function (id) { return b0.zoo.indexOf(id) < 0; });
    var lv = level(p).lv, up = lv > b0.lv, g = gains(a, b).filter(function (x) { return !/money/.test(x) || /^\+/.test(x); });
    var head = '', art = null;
    if (newA.length) { head = nm(newA[0]) + ' moved in!'; art = WHART.url('a-' + newA[0].slice(1)); }
    else if (p.spons.length > b0.sp) head = nm(p.spons[p.spons.length - 1]) + ' joins as a sponsor!';
    else if (p.bld.length > b0.bld) head = WHR.bldName(p.bld[p.bld.length - 1].type) + ' built!';
    else if (g.length) head = 'Done!';
    if (!head && !up) return 0;
    show(head, g.slice(0, 3), art, up ? lv : 0, newA.length > 0);
    return up || newA.length ? 1700 : 1100;
  }
  function show(head, lines, art, lvUp, cheer) {
    if (!WHART.motion()) return;
    var old = document.getElementById('wh-beat'); if (old) old.remove();
    var w = WHR.el('div', 'wh-beat' + (cheer ? ' wh-bcheer' : '')); w.id = 'wh-beat'; w.setAttribute('role', 'status');
    if (art) { var im = WHR.el('img', 'wh-bart'); im.src = art; im.alt = ''; w.appendChild(im); }
    if (head) w.appendChild(WHR.el('b', 'wh-bh', head));
    if (lines.length) w.appendChild(WHR.el('span', 'wh-bl', lines.join(' · ')));
    if (lvUp) w.appendChild(WHR.el('span', 'wh-blv', 'Zoo level ' + lvUp + '!'));
    var M = document.getElementById('wh-map'); (M || document.body).appendChild(w);
    try { WHSFX.play(cheer || lvUp ? 'win' : 'score'); } catch (e) { }
    setTimeout(function () { w.classList.add('wh-bout'); }, cheer || lvUp ? 1400 : 850);
    setTimeout(function () { w.remove(); }, cheer || lvUp ? 1800 : 1200);
  }

  // ---------------------------------------------------------------- rival narration: one plain sentence per rival action
  var CONT = { afr: 'Africa', ame: 'the Americas', asi: 'Asia', aus: 'Australia', eur: 'Europe' };
  function narrate(G, who, ents, lines) {
    var w = ents.map(function (e) { return String(e.what); }), find = function (re) { for (var i = 0; i < w.length; i++) { var m = w[i].match(re); if (m) return m; } return null; };
    var ap = find(/^\+(\d+) appeal/), apS = ap ? ' (+' + ap[1] + ' appeal)' : '', m;
    if ((m = find(/^plays sponsor (.+)/))) return who + ' signed a sponsor: ' + m[1] + '.';
    if ((m = find(/^plays project (.+)/))) return who + ' started the ' + m[1] + ' project.';
    if ((m = find(/^supports (.+)/))) { var c = find(/^\+(\d+) conservation/); return who + ' supported ' + m[1] + (c ? ' (+' + c[1] + ' conservation)' : '') + '.'; }
    if ((m = find(/^plays (.+)/))) return who + ' welcomed a ' + m[1] + apS + '.';
    if ((m = find(/^builds (\S+)/))) { var b = m[1], sz = (b.match(/^enc(\d)/) || [])[1]; return who + ' built ' + (sz ? 'a size ' + sz + ' enclosure' : 'a ' + WHR.bldName(b).toLowerCase()) + '.'; }
    if ((m = find(/^gains a partner zoo \((\w+)\)/))) return who + ' signed a partner zoo in ' + (CONT[m[1]] || m[1]) + '.';
    var rp = find(/^\+(\d+) reputation/), re = ents.filter(function (e) { return /^\+\d+ reputation/.test(String(e.what)); })[0];
    var repS = rp && re && G.pl[re.seat] ? 'reputation ' + (G.pl[re.seat].rep - rp[1]) + ' → ' + G.pl[re.seat].rep : '';
    if ((m = find(/^gains (.+)/))) return who + ' joined ' + m[1] + (repS ? ' (' + repS + ')' : '') + '.';
    if ((m = find(/^snaps (.+)/))) return who + ' took ' + m[1] + ' from the display.';
    if ((m = find(/^draws (\d+)/))) return who + ' drew ' + m[1] + ' card' + (m[1] === '1' ? '' : 's') + '.';
    if (find(/^(takes|draws|keeps) /)) return who + ' took new cards.';
    if ((m = find(/^\+(\d+) money/))) return who + ' collected ' + m[1] + ' money.';
    if (find(/X-token/)) return who + ' rested and saved a bonus token.';
    if ((m = find(/^\+(\d+) reputation/))) return who + ' gained reputation' + (repS ? ' (' + repS.slice(11) + ')' : '') + '.';
    if ((m = find(/^upgrades (\w+)/))) return who + ' upgraded the ' + m[1] + ' card.';
    var l0 = (lines || []).filter(function (x) { return !/ uses /.test(x); })[0];
    return l0 ? l0.replace(/\(.*?\)/g, '').replace(/X-tokens?/g, 'bonus token') + '.' : who + ' took a quiet turn.';
  }
  return { actPreview: actPreview, meter: meter, level: level, score: score, before: before, settle: settle, narrate: narrate, show: show };
})();
