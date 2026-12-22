/* Wildhaven journey (global WHJ): the shared journey kit (shell/gx-journey.js on gx-campaign.js) wired to the 45 scenarios (src/scenarios.js, WH_SCEN).
   Drawn valley (valley.js) -> stop card -> the scenario (goal box in the dock, live progress from WH_SCEN.goal) -> result on the map, my warden walks on.
   Lessons are offered on the stop where their feature opens (LES). Story choices (5) are asked before the first stop after their stop; the zoo
   charter (perks bought with stars) opens from the map header. Save: GXC's own record + localStorage 'wh-journey' {flags, perks, spent, jend}. */
var WHJ = (function () {
  var KEY = 'wh-journey', S = { flags: {}, perks: {}, spent: 0, jend: false }, D = null, CUR = null, ENDED = false, LAST = { won: false, got: [false, false, false] };
  var KINDS = ['animals', 'build', 'cards', 'assoc', 'sponsors'];
  var LES_AT = { l4: 's04', l5: 's06', l6: 's09', l7: 's10', l8: 's12', l10: 's20', l9: 's21' };
  var $ = function (s) { return document.querySelector(s); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') { S = { flags: o.flags || {}, perks: o.perks || {}, spent: o.spent || 0, jend: !!o.jend }; } } catch (e) { } }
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
  // the road: the 45 full games. Lessons are not stops: the stop where something new opens offers its lesson (LES)
  var LES = { s01: 'l1', s02: 'l2', s03: 'l3' }; Object.keys(LES_AT).forEach(function (l) { LES[LES_AT[l]] = l; });
  var HERDS = [['deer', 'goat', 'tortoise'], ['goat', 'tortoise', 'deer', 'flamingo'], ['owl', 'ape', 'tiger', 'deer'], ['giraffe', 'zebra', 'elephant', 'lion', 'croc'], ['penguin', 'bear', 'owl'], ['flamingo', 'elephant', 'giraffe', 'tiger', 'zebra', 'lion']];
  function short2(s) { var m = String(s || '').match(/[^.!?]+[.!?]+/g); return m ? m.slice(0, 2).join('').trim() : String(s || ''); }
  function says(l) { return l ? cast(l.who).name + ': \u201c' + short2(l.text) + '\u201d' : ''; }
  function newOf(c) { var u = (c.unlock || []).filter(function (x) { return x.type === 'feature'; })[0]; return u ? u.text.replace(/^New: /, '') + (/^New: (Cards|Sponsors|Association)$/.test(u.text) ? ' action.' : '.') : ''; }
  function build() {
    var src = JSON.parse(JSON.stringify(window.CAMPAIGN)), out = [], n = [0, 0, 0, 0, 0, 0];
    src.chapters.forEach(function (c) {
      if (c.lesson) return;
      (c.stars || []).forEach(function (s, i) { s.test = { k: 's' + i }; });
      var a = c.act - 1;
      c.herd = c.boss ? 'elephant' : HERDS[a][n[a]++ % HERDS[a].length];
      c.stop = { line: says((c.intro || [])[0]), after: says((c.outro || [])[0]) || 'On to the next stop.', 'new': (c.twist && c.twist.text) || (newOf(c) || 'A new goal.') };
      c.opponent.cast = c.opponent.cast + '@' + c.id;   // the map asks for a figure by this name: who sits there, and at which stop
      out.push(c);
    });
    src.chapters = out; src.title = 'The Wildhaven Journey';
    return src;
  }
  // the figures of the map: my warden, the animal that moved in at a stop I won, Juniper at the next boss, a red flag at later ones
  var ONMAP = false;
  function figure(k) {
    var q = String(k).split('@'), c = q[1] && D.chapters[idx(q[1])], p = prog().ch || {};
    if (!ONMAP || !c) return WH_PLACE.people(q[0]);
    if (p[c.id] && p[c.id].beaten) return WH_PLACE.animal(c.herd);
    var nb = D.chapters.filter(function (x) { return x.boss && !(p[x.id] && p[x.id].beaten); })[0];
    return nb === c ? WH_PLACE.people(q[0]) : WH_PLACE.flag();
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
  function earned() { var p = prog().ch || {}, n = 0; D.chapters.forEach(function (c) { n += (p[c.id] || {}).stars || 0; }); return n; }
  function idx(id) { for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].id === id) return i; return -1; }
  // ---------------------------------------------------------------- start / goal / finish
  function start(def) {
    LAST = { won: false, got: [false, false, false] }; ENDED = false; CUR = def;
    if (def.lesson) {
      WHL.onDone = function (r) { LAST = { won: r.won, got: r.got }; api.fin(); };
      WHL.play(def.lesson, { journey: true }); return;
    }
    var G = WH_SCEN.start(def.id, S.perks, S.flags, { easier: !!def.easy, step: { easy: -1, hard: 1 }[def.level] || 0, seed: (Date.now() % 100000) + 1 });
    WHP.onEnd = function () { check(true); }; WHP.hold = function () { return ENDED || !!EVT; };
    WHP.load(G, { noSave: true, journey: def.id });
  }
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
      if (CUR.twist && CUR.twist.text) b.appendChild(el('span', 'wh-gtw', 'Twist: ' + CUR.twist.text));
    }
    strip(G, r);
    var t = G.pend[G.pend.length - 1];
    if (!ENDED && !G.over && !r.done && WH_SCEN.event(G)) return eventCard(G);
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
  // mid-scenario story event: one card, two real options (the AI waits)
  var EVT = null;
  function eventCard(G) {
    var ev = WH_SCEN.event(G); if (!ev || EVT || document.querySelector('#wh-event')) return;
    EVT = ev;
    var cast = (D && D.cast) || (window.CAMPAIGN && window.CAMPAIGN.cast) || {}, who = cast[ev.who] || { name: '' };
    var w = el('div', ''); w.id = 'wh-event'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', ev.title);
    var c = el('div', 'wh-evcard'); c.style.setProperty('--who', who.color || '#3f8f4e');
    c.appendChild(el('div', 'wh-evk', 'Something happens' + (who.name ? ': ' + who.name : '')));
    c.appendChild(el('h2', '', ev.title)); c.appendChild(el('p', 'wh-evt', ev.text));
    var row = el('div', 'wh-evopts');
    ev.opts.forEach(function (o, i) {
      var b = el('button', 'wh-choice wh-evopt'); b.type = 'button'; b.setAttribute('data-ev', i);
      b.appendChild(el('b', '', o.label)); b.appendChild(el('span', '', o.sub));
      b.onclick = function (e) { if (e) { e.stopPropagation(); e.preventDefault(); } if (EVT !== ev) return; WH_SCEN.choose(WHP.game(), i); EVT = null; w.remove(); try { WHSFX.play('select'); } catch (e) { } WHP.toast(ev.title + ': ' + o.sub); WHP.render(); };
      row.appendChild(b);
    });
    c.appendChild(row); w.appendChild(c); document.body.appendChild(w);
    if (window.WHT && WHT.on && WHT.on()) setTimeout(function () { try { WHP.render(); } catch (e) { } }, 0);   // the table puts the card in its dock at once (never a pop-up over the board)
    try { WHSFX.play('ai'); } catch (e) { }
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
  function quit() { var e0 = $('#wh-event'); if (e0) e0.remove(); EVT = null; var s0 = $('#wh-gstrip'); if (s0) s0.remove(); if (!CUR) return; CUR = null; ENDED = true; WHP.onEnd = null; WHP.hold = null; if (window.WHL) WHL.onDone = null; goalBox(false); }
  function active() { return CUR; }
  function locked() {
    var G = window.WHP && WHP.game();
    if (!CUR || CUR.lesson || !G || !G.scn || !G.scn.feats) return [];
    return KINDS.filter(function (k) { return G.scn.feats.indexOf(k) < 0; });
  }
  function lockWhy(a, short) {
    if (!CUR || CUR.lesson || !D) return null;
    var c = D.chapters.filter(function (x) { return x.feat && [].concat(x.feat).indexOf(a) >= 0; })[0]; if (!c) return null;
    var n = parseInt(c.id.slice(1), 10), nm = (window.WH_NAMES && WH_NAMES.actions && WH_NAMES.actions[a]) || (a.charAt(0).toUpperCase() + a.slice(1));
    if (typeof nm === 'object') nm = nm.name || nm.n || a;
    return short ? 'Stop ' + n : nm + ' opens at stop ' + n + ' of the journey.';
  }
  // ---------------------------------------------------------------- story choices (real decisions, no skip)
  function pendingChoice(id) {
    var i = idx(id), p = prog().ch || {};
    return ((window.CAMPAIGN && CAMPAIGN.choices) || []).filter(function (ch) { return p[ch.after] && p[ch.after].beaten && !S.flags[ch.id] && i > idx(ch.after); })[0] || null;
  }
  function choice(ch) {
    return new Promise(function (done) {
      var ov = el('div', 'wh-jov'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'A choice');
      var cd = el('div', 'wh-jcard wh-jchoice'), c = cast(ch.who);
      cd.appendChild(el('div', 'wh-jk', 'A choice'));
      var hd = el('div', 'wh-jwho'); hd.appendChild(portrait(ch.who, 64, c)); hd.appendChild(el('b', '', c.name)); cd.appendChild(hd);
      cd.appendChild(el('p', 'wh-jtext', ch.text));
      ch.options.forEach(function (o) {
        var b = el('button', 'wh-jopt'); b.type = 'button'; b.setAttribute('data-opt', o.v);
        b.appendChild(el('b', '', o.label)); b.appendChild(el('span', '', o.effect));
        b.onclick = function () { S.flags[ch.id] = o.v; save(); if (ov.parentNode) ov.parentNode.removeChild(ov); done(o.v); };
        cd.appendChild(b);
      });
      cd.appendChild(el('p', 'wh-jnote', 'Both paths can win. Your choice changes the next stops.'));
      ov.appendChild(cd); document.body.appendChild(ov);
      try { cd.querySelector('.wh-jopt').focus(); } catch (e) { }
    });
  }
  // ---------------------------------------------------------------- zoo charter (perks bought with stars)
  function sum(e) {
    var t = [];
    if (e.money) t.push('+' + e.money + ' money'); if (e.appeal) t.push('+' + e.appeal + ' appeal'); if (e.rep) t.push('+' + e.rep + ' reputation');
    if (e.x) t.push('+' + e.x + ' X-token' + (e.x > 1 ? 's' : '')); if (e.helpers) t.push('+' + e.helpers + ' helper'); if (e.keep) t.push('keep ' + e.keep + ' more card');
    (e.up || []).forEach(function (k) { t.push((k.charAt(0).toUpperCase() + k.slice(1)) + ' upgraded'); }); if (e.slotAnimals) t.push('Animals in slot ' + e.slotAnimals);
    return t.join(', ') || 'nothing yet';
  }
  function left() { return Math.max(0, earned() - (S.spent || 0)); }
  function shop() {
    var old = $('.wh-jov.wh-jshop'); if (old) old.parentNode.removeChild(old);
    var ov = el('div', 'wh-jov wh-jshop'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Zoo charter');
    var w = el('div', 'wh-jwin');
    var close = function () { document.removeEventListener('keydown', esc); if (ov.parentNode) ov.parentNode.removeChild(ov); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    var x = el('button', 'wh-jx', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close; w.appendChild(x);
    w.appendChild(el('h3', '', 'Zoo charter'));
    w.appendChild(el('p', 'wh-jbank', 'Stars to spend: ' + left() + ' (earned ' + earned() + ', spent ' + (S.spent || 0) + ')'));
    w.appendChild(el('p', 'wh-jnote', 'Every perk helps at every stop from now on.'));
    var pl = el('div', 'wh-jlist'); w.appendChild(pl);
    (CAMPAIGN.perks || []).forEach(function (pk) {
      var lv = S.perks[pk.id] || 0, max = pk.levels.length, r = el('div', 'wh-jperk');
      var t = el('div', 'wh-jpt2'); t.appendChild(el('b', '', pk.name)); t.appendChild(el('span', '', pk.text));
      t.appendChild(el('small', '', 'Level ' + lv + ' of ' + max));
      var now = {}, nx = {}; now[pk.id] = lv; nx[pk.id] = Math.min(max, lv + 1);
      t.appendChild(el('span', 'wh-jprev', 'Now: ' + sum(WH_SCEN.perkEffects(now)) + (lv < max ? ' · After: ' + sum(WH_SCEN.perkEffects(nx)) : '')));
      r.appendChild(t);
      var b = el('button', 'wh-jbuy'); b.type = 'button'; b.setAttribute('data-perk', pk.id);
      if (lv >= max) { b.textContent = 'Bought'; b.disabled = true; }
      else { var cost = pk.levels[lv].cost; b.textContent = 'Buy for ' + cost + ' stars'; b.disabled = left() < cost; if (b.disabled) b.setAttribute('aria-label', 'Needs ' + cost + ' stars'); b.onclick = function () { if (left() < cost) return; S.perks[pk.id] = lv + 1; S.spent = (S.spent || 0) + cost; save(); close(); shop(); }; }
      r.appendChild(b); pl.appendChild(r);
    });
    ov.appendChild(w); document.body.appendChild(ov);
    try { x.focus(); } catch (e) { }
  }
  // ---------------------------------------------------------------- journey end (after the final boss)
  var open0 = null;
  function journeyEnd() {
    var p = prog().ch || {}, bosses = D.chapters.filter(function (c) { return c.boss; }), beaten = bosses.filter(function (c) { return p[c.id] && p[c.id].beaten; }).length;
    var total = D.chapters.length * 3, E = earned();
    GXSE.result({ won: true, noun: 'Journey', kicker: 'The Wildhaven Journey', title: 'Journey complete', sub: 'Juniper shakes your hand: Wildhaven is the finest park on the river.', art: WHART.url('bg-result') || WHART.url('ui-map'), theme: { acc: '#e0a93b' },
      stars: GXSE.rows([{ text: 'All 6 acts done' }, { text: 'All ' + bosses.length + ' bosses beaten', how: 'Beat every boss (' + beaten + ' of ' + bosses.length + ')' }, { text: 'Most stars', how: 'Earn 80% of all stars' }], [true, beaten === bosses.length, E >= 0.8 * total]),
      score: 'Stars: ' + E + ' of ' + total, extra: 'Title: Wildhaven Champion', next: { last: true }, lastText: 'You finished the Wildhaven Journey.', mapLabel: 'Journey map',
      onMap: function () { api.mapBack(); }, onReplay: function () { api.mapBack(); } });
    // the journey is over: ONE primary (back to the map), no 'replay for more stars' on the finish card
    try { var rp = document.querySelector('#gxse [data-se="replay"]'), mp = document.querySelector('#gxse [data-se="map"]'); if (rp) rp.parentNode.removeChild(rp); if (mp) { mp.className = 'gxse-go'; mp.focus(); } } catch (e) { }
  }
  function hasProgress() { var p = prog().ch || {}; for (var k in p) if (p[k].tries > 0) return true; return false; }
  // ---------------------------------------------------------------- boot
  function boot() {
    if (!window.GXC || !window.WH_SCEN || !window.WHP || !window.CAMPAIGN) return;
    load(); D = build();
    wrapMap();
    GXC.init({ game: 'wildhaven', data: D, journey: Object.assign({ markName: 'star', extra: 'zoo', done: 'Wildhaven is the finest park on the river.', figure: figure, me: function () { return WH_PLACE.people('me'); },
        mark: function (on) { return '<path d="M12 1l3.2 6.3 7 .9-5.2 4.8 1.3 6.8L12 16.5l-6.3 3.3L7 13 1.8 8.2l7-.9z" fill="' + (on ? '#f2b01e' : '#ddd2bb') + '" stroke="' + (on ? '#9a6500' : '#a99c80') + '" stroke-width="1.300" stroke-linejoin="round" transform="translate(1.8 .6) scale(.85)"/>'; },
        beforeStop: function (d) { var ch = pendingChoice(d.id); return ch ? choice(ch) : null; }, showReward: function (u) { return u.type !== 'act' && u.type !== 'portrait' && u.type !== 'title' && u.type !== 'feature'; },
        buttons: function () { var b = el('button', '', 'Charter'); b.type = 'button'; b.id = 'wh-charter'; b.setAttribute('aria-label', 'Zoo charter: perks bought with stars'); b.onclick = function () { api.shop(); }; return [b]; } }, window.WH_PLACE), 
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
  var api = { open: function () { GXC.open(); }, start: start, check: check, locked: locked, lockWhy: lockWhy, active: active, hasProgress: hasProgress, shop: shop, choice: choice,
    journeyEnd: journeyEnd, eventCard: eventCard, quit: quit, state: function () { return S; }, save: save, load: load, last: function () { return LAST; }, data: function () { return D; }, fin: fin, mapBack: function () { open0.call(GXC); }, pendingChoice: pendingChoice, earned: earned };
  return api;
})();
