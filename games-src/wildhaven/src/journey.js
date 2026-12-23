/* Wildhaven journey "The Night Visitors" (global WHJ): the shared map (shell/gx-journey.js) and stage (shell/gx-story.js) wired to the 15 stops
   (campaign.json from gen-journey.js, set-up and goals in src/scenarios.js). Drawn valley: valley.js. Words: journey-story.json. Figures and backdrops: stagezoo.js.
   Lessons are offered on the stop where their feature opens (LES). Every stop won brings an animal and its note ("Notes" on the map). The tool box: tickets for every game,
   also a lost one; one tool may come along, each gives something and costs something. Save: GXC's own record + localStorage 'wh-journey' {perks, tool, spent, jend, v}. */
var WHJ = (function () {
  var KEY = 'wh-journey', S = { perks: {}, tool: '', spent: 0, jend: false, v: 2 }, D = null, CUR = null, ENDED = false, LAST = { won: false, got: [false, false, false] };
  var KINDS = ['animals', 'build', 'cards', 'assoc', 'sponsors'];
  var LES_AT = { l3: 's04', l5: 's06', l6: 's09', l7: 's08', l8: 's12', l10: 's16', l9: 's24' };
  var $ = function (s) { return document.querySelector(s); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.v === 2) S = Object.assign({ perks: {}, tool: '', spent: 0, jend: false, v: 2 }, o); } catch (e) { } }   // the old charter is gone: its stars are tickets again
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function cast(who) { return (window.CAMPAIGN && CAMPAIGN.cast && CAMPAIGN.cast[who]) || { name: who || '', color: '#3f8f4e' }; }
  function pic(stem) { return window.WHART ? WHART.url(stem) : null; }
  // the cast key whose picture to draw: who itself, else the cast entry with the same name, else the cast of the chapter whose opponent has that name
  function ptId(who, c) {
    var K = (window.CAMPAIGN && CAMPAIGN.cast) || {}, k, name = c && c.name, op;
    if (who && K[who]) return who;
    if (name) for (k in K) if (K[k] && K[k].name === name) return k;
    if (name && D) { op = D.chapters.filter(function (x) { return x.opponent && x.opponent.name === name && x.opponent.cast; })[0]; if (op) return op.opponent.cast; }
    if (who === 'opponent' && c && c.opponent && c.opponent.cast) return c.opponent.cast;
    return null;
  }
  // the initials circle: only when no picture exists
  function initials(d, c, size) {
    d.style.width = d.style.height = size + 'px'; d.style.background = 'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),' + (c.color || '#3f8f4e'); d.style.backgroundColor = c.color || '#3f8f4e'; d.style.fontSize = Math.max(12, Math.round(size * 0.38)) + 'px';
    d.textContent = String(c.name || '?').split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    return d;
  }
  function portrait(who, size, c) {
    c = c && c.name ? c : cast(who);
    var d = el('div', 'wh-jpt'); d.style.width = d.style.height = size + 'px';
    var id = ptId(who, c), src = id ? pic('pt-' + id) : null;
    if (!src) return initials(d, c, size);
    d.style.background = 'none'; d.style.backgroundColor = 'transparent';
    var im = el('img', 'wh-jpt-img'); im.alt = ''; im.src = src;
    im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); initials(d, c, size); };
    d.appendChild(im);
    return d;
  }
  // ---------------------------------------------------------------- data for the kit (a copy: WH_SCEN reads window.CAMPAIGN as it is)
  // Lessons are not stops: the stop where something new opens offers its lesson (LES)
  var LES = { s01: 'l1' }; Object.keys(LES_AT).forEach(function (l) { LES[LES_AT[l]] = l; });
  function build() {
    var d = JSON.parse(JSON.stringify(window.CAMPAIGN)); d.chapters = d.chapters.filter(function (c) { return !c.lesson; });
    d.chapters.forEach(function (c) { c.stars.forEach(function (s, i) { s.test = { k: 's' + i }; }); c.opponent.cast += '@' + c.id; });   // the map asks for a figure by this name: who sits there, and at which stop
    return d;
  }
  // the figures of the map: my warden, the animal that moved in at a stop I won, Juniper at the bosses, her hat with a hole after the croc
  var ONMAP = false;
  function figure(k) {
    var q = String(k).split('@'), c = q[1] && D.chapters[idx(q[1])], p = prog().ch || {};
    if (!ONMAP || !c) return WH_PLACE.people(q[0]);
    if (p[c.id] && p[c.id].beaten) return WH_PLACE.animal(c.herd);
    return WH_PLACE.people(q[0]);
  }
  function wrapMap() {
    var m0 = GXJ.map, c0 = GXJ.card;
    GXJ.map = function () { ONMAP = true; try { return m0.apply(GXJ, arguments); } finally { ONMAP = false; } };
    GXJ.card = function (c) {   // a new thing opens here: its short lesson is one tap away, never in the way
      c0.call(GXJ, c);
      var id = LES[c.id], l = id && window.WHL && (WHL.lessons || []).filter(function (x) { return x.id === id; })[0], row = document.querySelector('.gxj-card .gxj-row');
      if (!l || !row || !row.firstChild) return;
      var b = el('button', 'gxj-sec', 'Lesson first'); b.type = 'button'; b.setAttribute('data-les', id); b.setAttribute('aria-label', 'Lesson first: ' + l.title);
      b.onclick = function () { GXC.close(); CUR = { id: 'les', lesson: id, back: true }; WHL.onDone = function () { CUR = null; WHL.onDone = null; GXC.open(); }; WHL.play(id, { journey: true }); };
      row.appendChild(b);
    };
  }
  function trueN(a) { return (a || []).filter(Boolean).length; }
  function prog() { try { return GXC.progress(); } catch (e) { return { ch: {} }; } }
  // tickets: every star, also of stops of the old road, and every lost game
  function earned() { var p = prog().ch || {}, n = 0; for (var k in p) n += (p[k].stars || 0) + (p[k].losses || 0); return n; }
  function idx(id) { for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].id === id) return i; return -1; }
  // ---------------------------------------------------------------- start / goal / finish
  function start(def) {
    LAST = { won: false, got: [false, false, false] }; ENDED = false; CUR = def;
    if (def.lesson) {
      WHL.onDone = function (r) { LAST = { won: r.won, got: r.got }; api.fin(); };
      WHL.play(def.lesson, { journey: true }); return;
    }
    var P = {}; if (S.tool && S.perks[S.tool]) P[S.tool] = 1;
    var G = WH_SCEN.start(def.id, P, { easier: !!def.easy, lv: lvl(def.level), seed: (Date.now() % 100000) + 1 });
    WHP.onEnd = function () { check(true); }; WHP.hold = function () { return ENDED; };
    WHP.load(G, { noSave: true, journey: def.id });
  }
  function lvl(l) { return Math.max(0, ['easy', 'medium', 'hard'].indexOf(l || prog().level || 'medium')); }
  function goalBox(show) { var b = $('#wh-goal'); if (b) b.hidden = !show; return b; }
  function check() {
    var G = window.WHP && WHP.game();
    if (!CUR || CUR.lesson || !G || !G.scn || G.scn.id !== CUR.id) { if (!CUR || !CUR.lesson) goalBox(false); return; }
    var r = WH_SCEN.goal(G, CUR.id); if (!r) return;
    var b = goalBox(true);
    if (b) {
      b.innerHTML = '';
      b.appendChild(el('b', 'wh-gk', 'Goal'));
      b.appendChild(el('span', 'wh-gt', CUR.goal.text));
    }
    strip(G, r);
    var t = G.pend[G.pend.length - 1];
    if (ENDED || !(G.over || (t && t.k === 'turn' && t.seat === 0))) return;
    if (r.done || r.lost) { ENDED = true; LAST = { won: !!r.done, got: r.got.slice() }; setTimeout(function () { api.fin(); }, 400); }
  }
  // slim goal strip on the map: one pip row per goal + the round countdown (said once: the dock box keeps only the goal sentence)
  function strip(G, r) {
    var M = $('#wh-map'); if (!M) return;
    var old = $('#wh-gstrip'); if (old) old.remove();
    var items = WH_SCEN.goalItems(G), w = el('div', ''); w.id = 'wh-gstrip'; w.setAttribute('role', 'status');
    items.forEach(function (it) {
      var g = el('span', 'wh-gi' + (it.done ? ' wh-gdone' : ''));
      g.appendChild(el('b', '', it.label));
      if (it.need <= 6) { var pp = el('span', 'wh-pips'); for (var i = 0; i < it.need; i++) pp.appendChild(el('i', i < it.have ? 'on' : '')); g.appendChild(pp); }
      else { var bar = el('span', 'wh-gbar'), f = el('i'); f.style.width = Math.min(100, Math.round(100 * it.have / it.need)) + '%'; bar.appendChild(f); g.appendChild(bar); g.appendChild(el('em', '', Math.min(it.have, it.need) + '/' + it.need)); }
      g.setAttribute('aria-label', it.label + ' ' + it.have + ' of ' + it.need);
      w.appendChild(g);
    });
    var left = Math.max(0, r.lim - r.m.rounds), cd = el('span', 'wh-gcd' + (left <= 2 ? ' wh-glow' : ''), left + (left === 1 ? ' round left' : ' rounds left'));
    w.appendChild(cd);
    M.appendChild(w);
  }
  function fin() {
    var def = CUR; if (!def) return;
    WHP.onEnd = null; WHP.hold = null; CUR = null; goalBox(false); var s1 = $('#wh-gstrip'); if (s1) s1.remove();
    if (LAST.won && def.id === 's45') { S.jend = true; save(); }
    try { WHSFX && WHSFX.play && WHSFX.play(LAST.won ? 'win' : 'lose'); } catch (e) { }
    if (!LAST.won && !def.lesson) {   // the loss card names what was missing, not the goal again
      var G0 = WHP.game(), miss = WH_SCEN.goalItems(G0).filter(function (x) { return !x.done; }).map(function (x) { return x.label + ' ' + x.have + ' of ' + x.need; });
      var ch = (D.chapters || []).filter(function (x) { return x.id === def.id; })[0];
      var tip = miss.length ? 'Missed: ' + miss.join(', ') + '. ' + (miss.some(function (m) { return /homes|animals/.test(m); }) ? 'Check an animal\'s size before you build its fence.' : 'Watch the strip on the map: it shows each goal.') : 'Out of rounds: aim for the goal strip first.';
      if (ch) ch.lose = tip; def.lose = tip;
    }
    GXC.finish(WHP.game(), { won: LAST.won, stars: LAST.won ? trueN(LAST.got) : 0 });
  }
  function quit() { var s0 = $('#wh-gstrip'); if (s0) s0.remove(); if (!CUR) return; CUR = null; ENDED = true; WHP.onEnd = null; WHP.hold = null; if (window.WHL) WHL.onDone = null; goalBox(false); }
  function active() { return CUR; }
  function locked() {
    var G = window.WHP && WHP.game();
    if (!CUR || CUR.lesson || !G || !G.scn || !G.scn.feats) return [];
    return KINDS.filter(function (k) { return G.scn.feats.indexOf(k) < 0; });
  }
  function lockWhy(a, short) {
    if (!CUR || CUR.lesson || !D) return null;
    var c = D.chapters.filter(function (x) { return x.feat && [].concat(x.feat).indexOf(a) >= 0; })[0]; if (!c) return null;
    var n = idx(c.id) + 1, nm = (window.WH_NAMES && WH_NAMES.actions && WH_NAMES.actions[a]) || (a.charAt(0).toUpperCase() + a.slice(1));
    if (typeof nm === 'object') nm = nm.name || nm.n || a;
    return short ? 'Stop ' + n : nm + ' opens at stop ' + n + ' of the journey.';
  }
  // ---------------------------------------------------------------- notes of the night visitors, and the tool box
  function won(c) { var r = (prog().ch || {})[c.id]; return !!(r && r.beaten && !r.passed); }
  function noteHTML(c) { return '<div class="wh-note"><img alt="" src="' + WH_PLACE.animal(c.herd).src + '"><p>\u201c' + c.note + '\u201d</p></div>'; }
  function sheetBtn(t, f, sec) { var b = el('button', sec ? 'gxj-sec' : 'gxj-go', t); b.type = 'button'; b.addEventListener('click', f); return b; }
  function notes() {
    var l = D.chapters.filter(won);
    GXJ.sheet('Notes', '<h3>The notes at the gate</h3><div class="wh-notes">' + (l.length ? l.map(noteHTML).join('') : '<p class="gxj-line">No notes yet. Somebody will come tonight.</p>') + '</div>', [sheetBtn('Close', GXJ.shut)]);
  }
  function left() { return Math.max(0, earned() - (S.spent || 0)); }
  function shop() {
    GXJ.sheet('Tool box', '<h3>Tool box</h3><p class="gxj-line">' + left() + ' tickets. Every star is one, and so is every lost game. One tool comes along; it gives something and costs something.</p><div class="wh-tools"></div>', [sheetBtn('Close', GXJ.shut)]);
    var w = document.querySelector('.wh-tools'); if (!w) return;
    CAMPAIGN.perks.forEach(function (pk) {
      var own = S.perks[pk.id], on = S.tool === pk.id, b = el('button', 'wh-tool' + (on ? ' on' : '')); b.type = 'button'; b.setAttribute('data-perk', pk.id); b.setAttribute('aria-pressed', on);
      b.appendChild(el('b', '', pk.name)); b.appendChild(el('span', '', pk.text)); b.appendChild(el('em', '', on ? 'Comes along' : own ? 'Take along' : pk.cost + ' tickets'));
      b.disabled = !own && left() < pk.cost;
      b.addEventListener('click', function () { if (!own) { S.perks[pk.id] = 1; S.spent = (S.spent || 0) + pk.cost; } S.tool = on ? '' : pk.id; save(); shop(); });
      w.appendChild(b);
    });
  }
  // ---------------------------------------------------------------- journey end (after the final boss)
  var open0 = null;
  function journeyEnd() {
    var p = prog().ch || {}, bosses = D.chapters.filter(function (c) { return c.boss; }), beaten = bosses.filter(function (c) { return p[c.id] && p[c.id].beaten; }).length;
    var total = D.chapters.length * 3, E = D.chapters.reduce(function (n, c) { return n + ((p[c.id] || {}).stars || 0); }, 0);
    GXSE.result({ won: true, noun: 'Journey', kicker: 'The Night Visitors', title: 'Journey complete', sub: 'Two wardens, one valley, and nobody stands at the gate any more.', art: WHART.url('bg-result') || WHART.url('ui-map'), theme: { acc: '#e0a93b' },
      stars: GXSE.rows([{ text: 'All 5 regions done' }, { text: 'All ' + bosses.length + ' bosses beaten', how: 'Beat every boss (' + beaten + ' of ' + bosses.length + ')' }, { text: 'Most stars', how: 'Earn 80% of all stars' }], [true, beaten === bosses.length, E >= 0.8 * total]),
      score: 'Stars: ' + E + ' of ' + total, extra: 'Title: Wildhaven Champion', next: { last: true }, lastText: 'You finished the Wildhaven journey.', mapLabel: 'Journey map',
      onMap: function () { api.mapBack(); }, onReplay: function () { api.mapBack(); } });
    // the journey is over: ONE primary (back to the map), no 'replay for more stars' on the finish card
    try { var rp = document.querySelector('#gxse [data-se="replay"]'), mp = document.querySelector('#gxse [data-se="map"]'); if (rp) rp.parentNode.removeChild(rp); if (mp) { mp.className = 'gxse-go'; mp.focus(); } } catch (e) { }
  }
  function hasProgress() { var p = prog().ch || {}; for (var k in p) if (p[k].tries > 0) return true; return false; }
  // a save of the old road with 45 stops: the new stops up to the furthest one that was won stay open
  function migrate() {
    var k = 'gns-campaign-wildhaven', p; try { p = JSON.parse(localStorage.getItem(k)); } catch (e) { } if (!p || !p.ch || p.road) return;
    var far = 0, id; for (id in p.ch) if (p.ch[id].beaten && /^s\d\d$/.test(id)) far = Math.max(far, +id.slice(1));
    D.chapters.forEach(function (c) { var r = p.ch[c.id]; if (+c.id.slice(1) < far && !(r && r.beaten)) p.ch[c.id] = Object.assign({ tries: 0, losses: 0, best: null }, r, { beaten: true, passed: true, stars: 0 }); });
    p.road = 1; try { localStorage.setItem(k, JSON.stringify(p)); } catch (e) { }
  }
  function how(def, r) { var G = WHP.game(), m = def.boss && G ? WH_SCEN.metrics(G).margin : 99; return m <= 3 ? 'close' : ''; }
  // ---------------------------------------------------------------- boot
  function boot() {
    if (!window.GXC || !window.WH_SCEN || !window.WHP || !window.CAMPAIGN) return;
    load(); D = build(); migrate();
    wrapMap(); var story = WH_STAGE.init({ how: how });
    GXC.init({ game: 'wildhaven', data: D, journey: Object.assign({ markName: 'star', extra: 'zoo', done: 'Two wardens, one valley.', figure: figure, me: function () { return WH_PLACE.people('me'); },
        mark: function (on) { return '<path d="M12 1l3.2 6.3 7 .9-5.2 4.8 1.3 6.8L12 16.5l-6.3 3.3L7 13 1.8 8.2l7-.9z" fill="' + (on ? '#f2b01e' : '#ddd2bb') + '" stroke="' + (on ? '#9a6500' : '#a99c80') + '" stroke-width="1.300" stroke-linejoin="round" transform="translate(1.8 .6) scale(.85)"/>'; },
        beforeStop: story.beforeStop, afterStop: story.afterStop, built: function (d) { return noteHTML(D.chapters[idx(d.id)]); }, face: function (k) { return WH_PLACE.people(String(k).split('@')[0]); },
        whoLine: function (d) { return (d.setup.n > 2 ? 'Three players. ' : d.setup.n < 2 ? 'A game for one. ' : '') + d.opponent.personality; },
        startLine: function (d) { return d.boss ? '' : 'You have ' + (d.goal.lims[lvl(d.level)] + (d.easy ? 4 : 0)) + ' rounds.'; },
        lostLine: function (c) { return c.boss ? c.opponent.taunt : 'The animal waits one more night at the gate.'; }, levelSetup: function (d, l) { d.level = l; }, showReward: function () { return false; },
        buttons: function () { return [['Notes', 'wh-notes', notes], ['Tools', 'wh-charter', function () { api.shop(); }]].map(function (q) { var b = el('button', '', q[0]); b.type = 'button'; b.id = q[1]; b.onclick = q[2]; return b; }); } }, window.WH_PLACE), 
      startChapter: function (d) { api.start(d); }, isWon: function () { return !!LAST.won; },
      metrics: function () { return { won: LAST.won, s0: LAST.got[0], s1: LAST.got[1], s2: LAST.got[2] }; },
      portrait: function (who, size, c) { return portrait(who, size, c); },
      onExit: function () { WHP.title(); },
      scores: function (G) { return WH.score(G); }, seats: function (G) { return G.seats.map(function (s, i) { return { name: s.name, me: i === 0, ai: s.ai }; }); } });
    open0 = GXC.open;
    GXC.open = function () {
      var T = $('#wh-title'); if (T) T.hidden = true;
      if (S.jend) { S.jend = false; save(); return api.journeyEnd(); }
      return open0.apply(GXC, arguments);
    };
    WHP.hooks.render.push(function () { check(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
  var api = { open: function () { GXC.open(); }, start: start, check: check, locked: locked, lockWhy: lockWhy, active: active, hasProgress: hasProgress, shop: shop, notes: notes,
    journeyEnd: journeyEnd, quit: quit, state: function () { return S; }, save: save, load: load, last: function () { return LAST; }, data: function () { return D; }, fin: fin, mapBack: function () { open0.call(GXC); }, earned: earned };
  return api;
})();
