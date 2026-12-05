/* Wildhaven lessons (global WHL): real positions, one glowing target per step, a bubble next to that target that says what the tap
   teaches, then what was learned. Lessons 1-3 teach Build and Animals (M1). Each lesson ends on the shared stage-end card (GXSE)
   with 3 stars and ONE big Next button. Progress: localStorage 'wh-lessons' = {id: best stars}. Campaign data: campaign.json (GXC). */
var WHL = (function () {
  'use strict';
  var KEY = 'wh-lessons', cur = null, si = 0, learned = '', turns = 0, startBld = 0, startZoo = 0, startGot = 0, ended = false;
  var $ = function (s) { return document.querySelector(s); };
  function top(G) { return G.pend[G.pend.length - 1]; }
  function setSlot(G, s, kind, n) { var p = G.pl[s]; p.slots.splice(p.slots.indexOf(kind), 1); p.slots.splice(n - 1, 0, kind); }
  function base(seed) {
    var G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: seed, map: 'A' });
    while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]);
    var p = G.pl[0]; p.hand.forEach(function (c) { G.disc.push(c); }); p.hand = [];
    return G;
  }
  function give(G, id) { [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); }); G.disp = G.disp.map(function (c) { return c === id ? null : c; }); G.pl[1].hand = G.pl[1].hand.filter(function (c) { return c !== id; }); G.pl[0].hand.push(id); }
  function gotN(G) { return Object.keys(G.pl[0].got || {}).length; }
  function ui() { return WHP.ui() || {}; }
  function legalHex(pref) {
    var all = [].slice.call(document.querySelectorAll('#wh-map .wh-hex.wh-legal'));
    if (pref) { var b = all.filter(pref)[0]; if (b) return b; }
    return all[0] || null;
  }
  var bonusCell = function (e) { var I = WH.MAP.info('A'); var c = I.cells[e.getAttribute('data-cell')]; return c && c.bonus; };
  var L = [
    { id: 'l1', title: 'A Place to Live', goal: 'Build an enclosure',
      setup: function () { var G = base(21); setSlot(G, 0, 'build', 3); G.pl[0].money = 25; return G; },
      stars: [{ text: 'Enclosure built', want: 'Build an enclosure', how: 'Build any enclosure' }, { text: 'Bonus space covered', want: 'Cover a bonus space', how: 'Build over a round bonus badge' }, { text: 'Size 3 enclosure', want: 'Build size 3', how: 'Pick the size 3 enclosure' }],
      got: function (G) { var b = G.pl[0].bld.slice(startBld); return [b.some(function (x) { return /^enc/.test(x.type); }), gotN(G) > startGot, b.some(function (x) { return x.type === 'enc3'; })]; },
      done: function (G) { return G.pl[0].bld.slice(startBld).some(function (x) { return /^enc/.test(x.type); }); },
      steps: [
        { t: '[data-act="build"]', say: 'Build sits in slot 3, so its strength is 3. Tap it.', ok: function (G) { return ui().act === 'build' || top(G).k === 'build'; }, learn: 'A card does as much as its slot number.' },
        { t: '#wh-go', say: 'Used cards go back to slot 1 and the others slide up, getting stronger. Use Build.', ok: function (G) { return top(G).k === 'build'; }, learn: 'Using a card makes the others stronger next turn.' },
        { t: '[data-bld="enc3"]', say: 'A size 3 enclosure fits animals up to size 3. It costs 2 money per space.', ok: function (G) { return ui().bld === 'enc3' || G.pl[0].bld.length > startBld; }, learn: 'Bigger enclosures hold bigger animals.' },
        { t: function () { return legalHex(bonusCell); }, say: 'New buildings must touch your zoo. Cover a round badge to win its bonus.', ok: function (G) { return !!ui().mv || G.pl[0].bld.length > startBld; }, learn: 'Badges under a building pay out once.' },
        { t: '#wh-go', say: 'The green line shows the result before you commit. Build it.', ok: function (G) { return G.pl[0].bld.length > startBld; }, learn: 'Previews show the cost first.' }
      ] },
    { id: 'l2', title: 'First Arrival', goal: 'Place an animal',
      setup: function () { var G = base(22); var p = G.pl[0]; p.bld[1].occ = false; setSlot(G, 0, 'animals', 2); p.money = 25; give(G, 'a450'); return G; },
      stars: [{ text: 'Animal placed', want: 'Place an animal', how: 'Place any animal' }, { text: '4 appeal gained', want: 'Gain 4 appeal', how: 'Place an animal worth 4 appeal' }, { text: '10 money kept', want: 'Keep 10 money', how: 'Spend less on animals' }],
      got: function (G) { var p = G.pl[0]; return [p.zoo.length > startZoo, p.appeal >= 4, p.money >= 10]; },
      done: function (G) { return G.pl[0].zoo.length > startZoo; },
      steps: [
        { t: '[data-act="animals"]', say: 'Animals at strength 2 lets you play one animal from your hand. Tap it.', ok: function (G) { return ui().act === 'animals' || top(G).k === 'animals'; }, learn: 'Low strength: one animal from your hand.' },
        { t: '#wh-go', say: 'Send the card to work. It goes back to slot 1 afterwards.', ok: function (G) { return top(G).k === 'animals'; }, learn: 'Every action card cycles back to slot 1.' },
        { t: '[data-hand="a450"]', say: 'Lit cards fit an empty enclosure and you can pay their cost (top right coin).', ok: function (G) { return !!ui().card || G.pl[0].zoo.length > startZoo; }, learn: 'Cost is paid in money; size must fit.' },
        { t: function () { return legalHex(); }, say: 'The wombat is size 2, so it fits your size 3 enclosure.', ok: function (G) { return !!ui().mv || G.pl[0].zoo.length > startZoo; }, learn: 'One animal fills one enclosure.' },
        { t: '#wh-go', say: 'Appeal draws visitors: they pay money at every break. Place it.', ok: function (G) { return G.pl[0].zoo.length > startZoo; }, learn: 'Appeal = income and score.' }
      ] },
    { id: 'l3', title: 'Opening Week', goal: 'Place 2 animals within 8 turns',
      setup: function () { var G = base(23); var p = G.pl[0]; p.money = 30; give(G, 'a450'); give(G, 'a405'); give(G, 'a439'); return G; },
      stars: [{ text: '2 animals placed', want: '2 animals in 8 turns', how: 'Place 2 animals within 8 turns' }, { text: 'Within 6 turns', want: 'Within 6 turns', how: 'Be quicker: build big enough first' }, { text: '8 appeal', want: 'Reach 8 appeal', how: 'Pick animals with more appeal' }],
      got: function (G) { var p = G.pl[0]; return [p.zoo.length >= 2, p.zoo.length >= 2 && turns <= 6, p.appeal >= 8]; },
      done: function (G) { return G.pl[0].zoo.length >= 2; },
      fail: function (G) { return turns >= 8 && G.pl[0].zoo.length < 2; },
      steps: [] }
  ];
  function best() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveBest(id, n) { var b = best(); if (!(b[id] >= n)) b[id] = n; try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } }
  function idx(id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return -1; }
  function start() { var b = best(); for (var i = 0; i < L.length; i++) if (!b[L[i].id]) return play(L[i].id); WHP.newGame({}); }
  function play(id) {
    var l = L[idx(id)] || L[0]; cur = l; si = 0; learned = ''; turns = 0; ended = false;
    var G = l.setup(); startBld = G.pl[0].bld.length; startZoo = G.pl[0].zoo.length; startGot = gotN(G);
    WHP.onEnd = function () { finish(false); };
    WHP.hold = function () { var g = WHP.game(); return !!(cur && g && (ended || cur.done(g))); };
    WHP.load(G, { noSave: true, lesson: l.id });
    if (window.GXSE && GXSE.start && !window.WH_TURBO && !(window.GXS && GXS.on)) {
      hide();
      GXSE.start({ kicker: 'Lesson ' + (idx(l.id) + 1) + ' of ' + L.length, title: l.title, goal: l.goal, notes: [], stars: GXSE.rows(l.stars, []), progress: prog(idx(l.id)), theme: { acc: '#e0a93b' }, art: WHART.url('ui-map'), onPlay: function () { WHP.render(); }, onBack: function () { WHL.quit(); WHP.title(); } });
    }
  }
  function prog(i) { var b = best(); return { label: 'Lessons', i: i, nodes: L.map(function (x, k) { return { label: String(k + 1), stars: b[x.id] || 0, state: k === i ? 'cur' : b[x.id] ? 'done' : 'open' }; }) }; }
  function finish(timeUp) {
    if (!cur || ended) return; ended = true;
    var G = WHP.game(), l = cur, i = idx(l.id), got = l.got(G), won = got[0] && !timeUp, n = got.filter(Boolean).length;
    if (won) saveBest(l.id, n);
    hide();
    WHP.onEnd = null; WHP.hold = null; cur = null;
    if (!window.GXSE) { WHP.toast(won ? 'Lesson complete' : 'Try again'); return; }
    var ids = L.map(function (x) { return x.id; });
    GXSE.result({ won: won, noun: 'Lesson', kicker: 'Lesson ' + (i + 1), title: won ? l.title + ': done' : 'Not yet', stars: GXSE.rows(l.stars, won ? got : [false, false, false]), progress: prog(i),
      next: GXSE.next(ids, i, function () { return true; }), hint: won ? '' : 'Build big enough first, then fill it with Animals.',
      onNext: function () { if (i + 1 < L.length) play(L[i + 1].id); else WHP.newGame({}); }, onReplay: function () { play(l.id); }, onRetry: function () { play(l.id); }, onMap: function () { WHP.title(); } });
  }
  // ---------------------------------------------------------------- coach bubble next to its target
  function target() {
    var s = cur && cur.steps[si];
    if (s) { var t = typeof s.t === 'function' ? s.t() : $(s.t); return { el: t, say: s.say }; }
    if (!cur) return null;
    var P = WHP.plan(), e = null;
    if (P.primary && !$('#wh-go').disabled) e = $('#wh-go');
    if (!e) e = $('#wh-map .wh-hex.wh-legal') || $('.wh-act.wh-ok') || $('.wh-card.wh-ok') || $('.wh-chip.wh-ok') || $('.wh-choice');
    return { el: e, say: (P.prompt || '') + (cur.id === 'l3' ? ' (turn ' + Math.min(turns + 1, 8) + ' of 8)' : '') };
  }
  function hide() { var c = $('#wh-coach'); if (c) c.hidden = true; }
  function place() {
    var c = $('#wh-coach'); if (!c) return;
    var G = WHP.game(); if (!cur || !G || ended || (WHP.state().ai) || document.body.classList.contains('gxse-open')) return hide();
    var tg = target(); if (!tg || !tg.el) return hide();
    c.innerHTML = '';
    if (learned) { var lb = document.createElement('div'); lb.className = 'wh-learn'; lb.textContent = 'Learned: ' + learned; c.appendChild(lb); }
    var p = document.createElement('div'); p.className = 'wh-say'; p.textContent = tg.say; c.appendChild(p);
    c.hidden = false;
    document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); });
    tg.el.classList.add('wh-coach-t');
    if (tg.el.closest && tg.el.closest('.wh-chips,#wh-hand')) try { tg.el.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { }
    var r = tg.el.getBoundingClientRect(), W = innerWidth, H = innerHeight, bw = Math.min(300, W - 24);
    c.style.width = bw + 'px';
    var bh = c.offsetHeight, x, y, side;
    if (r.top - bh - 14 > 50) { side = 'up'; y = r.top - bh - 12; x = r.left + r.width / 2 - bw / 2; }
    else if (r.bottom + bh + 14 < H) { side = 'down'; y = r.bottom + 12; x = r.left + r.width / 2 - bw / 2; }
    else if (r.left - bw - 14 > 0) { side = 'left'; x = r.left - bw - 12; y = r.top + r.height / 2 - bh / 2; }
    else { side = 'right'; x = r.right + 12; y = r.top + r.height / 2 - bh / 2; }
    x = Math.max(8, Math.min(W - bw - 8, x)); y = Math.max(50, Math.min(H - bh - 8, y));
    c.className = 'wh-coach-' + side;
    c.style.left = x + 'px'; c.style.top = y + 'px';
    var ax = Math.max(14, Math.min(bw - 14, r.left + r.width / 2 - x)), ay = Math.max(14, Math.min(bh - 14, r.top + r.height / 2 - y));
    c.style.setProperty('--ax', ax + 'px'); c.style.setProperty('--ay', ay + 'px');
  }
  function check() {
    if (!cur || ended) return;
    var G = WHP.game(), s = cur.steps[si];
    while (s && s.ok(G)) { learned = s.learn; si++; s = cur.steps[si]; }
    if (cur.done(G)) { setTimeout(function () { finish(false); }, 350); return; }
    if (cur.fail && cur.fail(G)) { setTimeout(function () { finish(true); }, 350); return; }
  }
  function boot() {
    WHP.hooks.render.push(function () { if (!cur) { hide(); document.querySelectorAll('.wh-coach-t').forEach(function (e) { e.classList.remove('wh-coach-t'); }); return; } check(); setTimeout(place, 30); });
    WHP.hooks.act.push(function (G, mv, s) { if (cur && s === 0 && (mv.t === 'act' || mv.t === 'xtok')) turns++; });
    addEventListener('resize', function () { setTimeout(place, 160); });
    try { if (window.GXC && window.CAMPAIGN && CAMPAIGN.chapters) GXC.init({ game: 'wildhaven', data: window.CAMPAIGN, startChapter: function (ch) { play(ch.lesson || 'l1'); }, isWon: function () { return true; } }); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  function quit() { cur = null; ended = true; WHP.onEnd = null; WHP.hold = null; hide(); }
  return { quit: quit, start: start, play: play, lessons: L, cur: function () { return cur; }, step: function () { return si; }, finish: finish, best: best, turns: function () { return turns; } };
})();
