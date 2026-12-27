// The coach. In the first game (G.coach) one short line beside the thing it speaks of, the first time that thing matters, at most two a turn, 12 words at most; it never blocks.
// In every game a token says once by itself what it is, the first time it lies on the table. Texts: src/story.js (EC_STORY.coach). UI.say = the speech card of the story.
(function () {
  var E = EC.E, ST = window.EC_STORY || {}, CO = ST.coach || { rules: {}, good: {}, poor: {} };
  function g() { return E.G(); }
  function $(s) { return document.querySelector(s); }
  var C = UI.coach = { on: false, seen: {}, q: [], last: {}, reset: function () { C.seen = {}; C.q = []; C.last = {}; C.turn = ''; } };
  // ---- speech card: portrait + one line; tap it to dismiss; sits at the top, away from the hand and End turn
  UI.say = function (text, ms, who) {
    var old = $('.ec-say'); if (!text) { if (old) old.remove(); return null; }
    var gs = g(); if (gs && gs.scr === 'over') return null;   // no coach line over the result / game-over screen
    // one message at a time: a bubble that has not been on screen long enough is never replaced; the new line waits its turn
    var tw = document.querySelector('.toast');   // a toast still being read is never removed: the bubble waits (R1: relic toast cut after 250 ms)
    if ((old && Date.now() < (+old.getAttribute('data-until') || 0)) || (tw && Date.now() < (+tw.getAttribute('data-until') || 0))) return null;
    if (old) old.remove(); if (tw) tw.remove();
    var c = (ST.cast || {})[who || 'guide'] || { name: 'Ashgrove, your guide', emoji: '', color: '#a8431f' }, d = document.createElement('div'); d.className = 'ec-say'; d.setAttribute('role', 'status'); if (gs) d.setAttribute('data-scr', gs.scr || '');
    var pic = window.EC_A ? EC_A('cast-' + (who || 'guide'), c.emoji || '', { kind: 'portrait', ph: c.color || '#a8431f' }) : document.createElement('div'); d.appendChild(pic);
    var t = document.createElement('div'), b = document.createElement('b'), sp = document.createElement('span'); b.textContent = c.name; sp.textContent = text; t.appendChild(b); t.appendChild(sp); d.appendChild(t);
    d.addEventListener('click', function (e) { e.stopPropagation(); d.remove(); });
    var dur = UI.readMs ? UI.readMs(text, ms) : (ms || 5200); d.setAttribute('data-until', String(Date.now() + dur)); document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, dur); return sp;
  };
  // ---- one line beside a thing (sel); it moves with the thing when the table is laid again and leaves with it
  var T = null;
  function drop() { if (T) T.d.remove(); T = null; ring(); }
  function ring() { [].forEach.call(document.querySelectorAll('.ecpoint'), function (n) { n.classList.remove('ecpoint'); }); var el = T && $(T.sel); if (el) el.classList.add('ecpoint'); }
  function place() { if (!T) return; var el = $(T.sel); if (!el || !el.getBoundingClientRect().width || $('.itip') || $('.ec-potpop') || $('.w4boss')) return drop(); UI.besides(T.d, el); ring(); if (g().scr === 'battle') clearOf(T.d, el);
    if (el.classList.contains('t-rm') && innerWidth < 700) { var r = el.getBoundingClientRect(); if (r.left < 20) { T.d.style.left = r.right + 4 + 'px'; T.d.style.maxWidth = innerWidth - r.right - 10 + 'px'; T.d.style.top = r.top + 'px'; T.d.style.bottom = 'auto'; } } }   // phone shop: the last row is empty beside "Remove a card", so no ware is covered
  function show(sel, title, text) {
    drop(); var d = document.createElement('div'), s = document.createElement('span'); d.className = 'ectip'; d.setAttribute('role', 'status'); if (title) { var b = document.createElement('b'); b.textContent = title; d.appendChild(b); } s.textContent = text; d.appendChild(s);
    if (!title) { var tb = document.createElement('b'); tb.textContent = 'Tip'; d.insertBefore(tb, s); } document.body.appendChild(d); T = { d: d, sel: sel, end: Date.now() + UI.readMs(text) + 2000 }; place();
  }
  // in a fight the bubble takes the freest place near its thing: figures, plans, energy and End turn stay in sight
  function clearOf(d, el) {
    var vw = document.documentElement.clientWidth, w = d.offsetWidth, hh = d.offsetHeight, a = el.getBoundingClientRect(), best = null;
    var R = [el].concat([].slice.call(document.querySelectorAll('.lh .tvfig, .lh .tvslab, .en .tvfig, .en .tvslab, .intent, .energy, #end, .hand .card, .w7now'))).map(function (n) { var r = n.getBoundingClientRect(), mine = n === el || el.contains(n) || n.contains(el); return { l: r.left, t: r.top, r: r.right, b: r.bottom, k: n === el ? 40 : mine ? 4 : n.classList.contains('intent') ? 5 : n.id === 'end' || n.classList.contains('energy') ? 3 : n.classList.contains('card') ? 5 : 1 }; });
    for (var y = 42; y <= innerHeight - hh - 4; y += 6) [6, (vw - w) / 2, vw - w - 6, a.left + a.width / 2 - w / 2, a.left - w - 8, a.right + 8].forEach(function (x) {
      x = Math.max(6, Math.min(vw - w - 6, x)); var cost = R.reduce(function (s, r) { return s + r.k * Math.max(0, Math.min(x + w, r.r) - Math.max(x, r.l)) * Math.max(0, Math.min(y + hh, r.b) - Math.max(y, r.t)); }, 0) * 100 + Math.hypot(x + w / 2 - a.left - a.width / 2, y + hh / 2 - a.top - a.height / 2); if (!best || cost < best.c) best = { c: cost, x: x, y: y }; });
    if (best) { d.style.transform = 'none'; d.style.left = Math.round(best.x) + 'px'; d.style.top = Math.round(best.y) + 'px'; d.style.bottom = 'auto'; }
  }
  document.addEventListener('pointerdown', drop, true);   // it lies loose on the table: the next touch goes through it and takes it away
  UI.tipShown = function () { return T && T.d.textContent; };
  var r0 = UI.render; UI.render = function () { var o = r0.apply(this, arguments); place(); return o; };
  // where each line stands
  var CARD = function (f) { return function () { var G = g(), h = G.b && G.hs[Math.max(0, G.b.cur)], n = -1; if (h) h.hand.some(function (c, i) { if (f(E.eff(c), c)) { n = i; return true; } }); return n < 0 ? '' : '.hand .card[data-c="' + n + '"]'; }; };
  var op = function (e, k) { return (e.ops || []).some(function (o) { return o[0] === k; }); };
  var AT = { aim: '.tvcrew.r', bless: '.opts', map: '.node.glow', intent: '.en:not(.dead) .intent', energy: '.energy', attack: CARD(function (e) { return e.type === 'A' && e.tgt; }), block: CARD(function (e) { return op(e, 'blk') || op(e, 'blkany'); }), endturn: '#end', target: '.en:not(.dead) .tvfig', vuln: '.en .k-vuln', weak: '.k-weak', poison: '.k-poison', strength: '.lh .k-str', power: CARD(function (e) { return e.type === 'P'; }), exhaust: CARD(function (e) { return e.fl.indexOf('x') >= 0; }), die: '#foedie', junk: CARD(function (e) { return e.type === 'X'; }), piles: '#drawpile', potion: '.pot.full', reward: '.rwact', gold: '.k-gold', relic: '.tvrel', rest: '#rest-smith', shop: '.item.t-rm', event: '.opts', elite: '.en:not(.dead) .tvfig', boss: '.en.boss .tvfig', split: '.en:not(.dead) .tvfig', lose: '.lh .tvslab', laststand: '.en.boss .tvfig', shiv: '#shiv', orbs: '.lh .k-L, .lh .k-F, .lh .k-D', stance: '.lh .k-w, .lh .k-c' };
  function rule(k, text) {
    var G = g(), key = [G.scr, G.at, G.b && G.b.turn].join(), sel = typeof AT[k] === 'function' ? AT[k]() : AT[k]; if (T || C.seen[k] || !CO.rules[k] || !sel || !$(sel)) return false;
    if (C.turn !== key) { C.turn = key; C.n = 0; } if (C.n >= 2) return false; C.n++; C.seen[k] = 1; if (G.coach) G.seen = Object.keys(C.seen); show(sel, '', CO.rules[k]); return true;
  }
  UI.coachOn = function () { var G = g(); return !!(G && G.coach && UI.mode === 'game'); };
  UI.tutFree = function () { return false; };
  // the order of this list is the order of learning: how I win, what I do, what it costs, what they do to me, then the rest when it comes up
  function tick() {
    var G = g(), b = G.b, h = G.hs[0]; if (!C.seen.aim && G.seen) G.seen.forEach(function (k) { C.seen[k] = 1; });
    if (G.scr === 'event' && G.evn.start) return !G.td.length && (rule('aim') || rule('bless'));
    if (G.scr === 'map') return rule('map') || (G.relics.length > 2 && rule('relic')) || (G.gold > 4 && rule('gold'));
    if (/^(reward|shop)$/.test(G.scr)) return; if (/^(rest|event)$/.test(G.scr)) return rule(G.scr); if (G.scr !== 'battle' || !b || b.ph !== 'p' || UI.busy) return;
    if (b.die) CO.rules.die = 'Die shows ' + b.die + '. It picks foe moves and wakes relics.';   // the newcomer could not read the roll
    var al = b.en.filter(function (e) { return !e.dead; }), up = h.hand.some(function (c) { return E.canPlay(h, c) && (E.cost(h, c) <= h.en || E.eff(c).cost === 'X'); });
    return rule('intent') || rule('energy') || (UI.sel < 0 && rule('attack')) || (al.some(function (e) { return e.intent && e.intent.atk; }) && rule('block')) || (!up && rule('endturn')) || rule('die') || rule('potion') || rule('exhaust') || (b.kind === 'b' && rule('boss')) || (b.kind === 'e' && rule('elite')) || rule('vuln') || rule('weak') || rule('poison') || rule('strength') || (al.length > 1 && rule('target')) || (h.hp * 3 < h.mhp && rule('lose')) || (b.turn > 1 && (rule('power') || rule('junk') || (h.draw.length > C.lastDraw && rule('piles')))) || (b.en.some(function (e) { return e.spawn; }) && rule('split')) || (C.lastDraw = h.draw.length, false);
  }
  // hero tricks and tokens, in every game, once on this device
  function once(k) { try { if (localStorage.getItem('ec-tip-' + k) === '1') return false; localStorage.setItem('ec-tip-' + k, '1'); return true; } catch (e) { return false; } }
  function tips() {
    var G = g(), b = G.b; if (G.scr !== 'battle' || !b || b.ph !== 'p' || UI.busy || b.pk || b.dw || UI.sel >= 0) return;
    (!C.seen.apple && $('.en .tvhp i.ten') && once('apple') && (show('.en .tvhp', '', 'An apple is 10 HP, a berry is 1.'), true)) || ['shiv', 'orbs', 'stance'].some(function (k) { return !C.seen[k] && $(AT[k]) && once(k) && (show(AT[k], '', CO.rules[k]), true); }) || (b.kind === 'b' && G.hs.length > 1 && G.lastStand && once('laststand') && (show(AT.laststand, '', CO.rules.laststand), true)) ||
      [].some.call(document.querySelectorAll('.rows .tvt'), function (n) { var t = n.tip, w = n.closest('[data-w]'); if (!t || !w || C.seen[({ str: 'strength' })[t.k] || t.k] || !once('tok-' + t.k)) return false; show('[data-w="' + w.getAttribute('data-w') + '"] .k-' + t.k, t.t, t.say); return true; });
  }
  setInterval(function () {
    if (T && Date.now() > T.end) drop(); var G = g(); C.on = UI.coachOn(); if (!G || UI.mode !== 'game' || G.scr === 'over' || T || window.EC_NOSAVE || UI.ov || $('.ecstg,.itip,.ec-potpop,.ec-say,.gx-drawer.on,#gxr:not([hidden]),.w4boss,.gxst-card') || (/[?&]scn=/.test(location.search) && !/[?&]tips=1/.test(location.search))) return;
    if (!(C.on && tick())) tips();
  }, 400);
  // after a good or a poor play (ui.js calls this), only while learning
  UI.coachReact = function (kind, info) { if (!C.on || T || g().scr !== 'battle' || g().b.pk) return;   // a word about the last blow never lies on the reward
    var k = kind + ':' + info, t = CO[kind][info]; if (!t || C.last[k]) return; C.last[k] = 1; show(kind === 'good' && info !== 'blocked' ? '.w7now' : '.lh .tvslab', '', t); };
})();
