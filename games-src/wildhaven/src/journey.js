/* Wildhaven journey (global WHJ): the shared story kit (shell/gx-campaign.js, GXC) wired to the journey scenarios (src/scenarios.js, WH_SCEN).
   Map -> intro scene -> twist/boss card -> start card -> the scenario (goal box in the dock, live progress from WH_SCEN.goal) -> stage-end card.
   Lessons l1-l10 are journey chapters too (c1-c10, placed before the scenario that opens their feature). Story choices (5) are asked before
   the first scenario after their chapter; the zoo charter (perks bought with stars) opens from the map header. Save: GXC's own record +
   localStorage 'wh-journey' {flags, perks, spent, jend}. */
var WHJ = (function () {
  var KEY = 'wh-journey', S = { flags: {}, perks: {}, spent: 0, jend: false }, D = null, CUR = null, STASH = null, ENDED = false, LAST = { won: false, got: [false, false, false] };
  var KINDS = ['animals', 'build', 'cards', 'assoc', 'sponsors'];
  var LES_AT = { l4: 's04', l5: 's06', l6: 's09', l7: 's10', l8: 's12', l10: 's20', l9: 's21' };
  var PAD = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0110 0v3h1.5v11h-13V10zm2 0h6V7a3 3 0 00-6 0z"/></svg>';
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
  function lessonChap(l, base, act) {
    var st = (l.stars || []).map(function (s) { return typeof s === 'string' ? { text: s, how: s } : { text: s.text, want: s.want, how: s.how || s.text }; });
    while (st.length < 3) st.push({ text: ['Finish the lesson', 'Finish it quickly', 'Finish it well'][st.length], how: 'Follow the glowing target' });
    st.forEach(function (s, i) { s.test = { k: 's' + i }; });   // the result card lights the stars the lesson actually gave (metrics s0..s2)
    return { id: base.id, act: act, title: l.title, boss: false, lesson: l.id, intro: base.intro || [{ who: 'guide', text: 'A short lesson: follow the glowing target.' }], outro: base.outro || [],
      opponent: JSON.parse(JSON.stringify(base.opponent)), setup: {}, twist: null, goal: { type: 'custom', text: l.goal }, hints: true, stars: st,
      easier: { maxStars: 2, text: 'Same lesson, take your time.' }, unlock: [] };
  }
  function build() {
    var src = JSON.parse(JSON.stringify(window.CAMPAIGN)), out = [], L = (window.WHL && WHL.lessons) || [], byL = {};
    L.forEach(function (l) { byL[l.id] = l; });
    var c1 = src.chapters.filter(function (c) { return c.lesson; })[0];
    var n = 3;
    src.chapters.forEach(function (c) {
      if (c.lesson) { out.push(byL[c.lesson] ? lessonChap(byL[c.lesson], c, c.act) : c); return; }
      Object.keys(LES_AT).forEach(function (lid) {
        if (LES_AT[lid] !== c.id || !byL[lid]) return;
        n++; out.push(lessonChap(byL[lid], { id: 'c' + n, opponent: c1.opponent, intro: [{ who: 'guide', text: 'Something new opens next. A short lesson first: follow the glowing target.' }] }, c.act));
      });
      (c.stars || []).forEach(function (s, i) { s.test = { k: 's' + i }; });
      out.push(c);
    });
    out.forEach(function (c) { if (c.lesson && out.some(function (o) { return o !== c && !o.lesson && o.title === c.title; })) c.title = 'Lesson: ' + c.title; });
    src.chapters = out;
    return src;
  }
  // one progress store: lessons cleared in the Lessons menu (localStorage 'wh-lessons') count as beaten journey lesson chapters
  function sync() {
    try {
      if (!D || !window.WHL || !window.GXC) return;
      var b = WHL.best(), key = 'gns-campaign-wildhaven', raw = JSON.parse(localStorage.getItem(key) || 'null'), chg = false;
      if (!raw || raw.v !== 1) raw = { v: 1, ch: {}, unlocked: [], last: null };
      raw.ch = raw.ch || {};
      D.chapters.forEach(function (c) {
        var n = c.lesson && b[c.lesson]; if (!n) return;
        var r = raw.ch[c.id] || (raw.ch[c.id] = { beaten: false, stars: 0, best: null, tries: 0, losses: 0, easy: false });
        if (!r.beaten || (r.stars || 0) < n) { r.beaten = true; r.stars = Math.max(r.stars || 0, n); r.tries = Math.max(r.tries || 0, 1); chg = true; }
      });
      if (chg) { localStorage.setItem(key, JSON.stringify(raw)); GXC.load(); }
    } catch (e) { }
  }
  function trueN(a) { return (a || []).filter(Boolean).length; }
  function prog() { try { return GXC.progress(); } catch (e) { return { ch: {} }; } }
  function earned() { var p = prog().ch || {}, n = 0; for (var k in p) n += p[k].stars || 0; return n; }
  function idx(id) { for (var i = 0; i < D.chapters.length; i++) if (D.chapters[i].id === id) return i; return -1; }
  // distinct labels: scenario sNN -> 'Scenario N' (no leading zero), lesson lN -> 'Lesson N' (disc 'LN'). Other chapters keep their text.
  function lbl(c) {
    var L = c && c.lesson && /^l(\d+)$/.exec(c.lesson), m = c && /^s(\d+)$/.exec(c.id);
    if (L) return { disc: 'L' + parseInt(L[1], 10), word: 'Lesson ' + parseInt(L[1], 10) };
    if (m) { var n = String(parseInt(m[1], 10)); return { disc: n, word: 'Scenario ' + n }; }
    return null;
  }
  // rewrite every 'Chapter K' / 'chapter K' (K = 1-based index into D.chapters, the same order the map draws) in a string
  function relabel(s) {
    if (typeof s !== 'string' || !D) return s;
    return s.replace(/\b(Chapter|chapter) (\d+)\b/g, function (m, w, k) {
      var l = lbl(D.chapters[parseInt(k, 10) - 1]);
      if (!l) return m;
      return w === 'Chapter' ? l.word : l.word.charAt(0).toLowerCase() + l.word.slice(1);
    });
  }
  // the map: nodes are drawn in D.chapters order (shell/gx-campaign.js GXC.open), so node i is chapter i
  function labelMap() {
    if (!D) return;
    var nodes = document.querySelectorAll('.gxc-node');
    for (var i = 0; i < nodes.length && i < D.chapters.length; i++) {
      var n = nodes[i], l = lbl(D.chapters[i]);
      if (n.getAttribute('aria-label')) n.setAttribute('aria-label', relabel(n.getAttribute('aria-label')));
      if (!l) continue;
      var t = n.querySelector('.gxc-disc'), first = t && t.firstChild;
      if (first && first.nodeType === 3) first.nodeValue = l.disc;
    }
  }
  // the chapter sheet (tap on a node): header 'Act 1 · Chapter 4' becomes 'Act 1 · Scenario 4'
  function labelSheet() {
    var sm = document.querySelector('.gxc-sheet .gxc-sh-t small');
    if (sm) sm.textContent = relabel(sm.textContent);
  }
  // one count everywhere: a lesson card strips down to the 10 lessons, a scenario card to the 45 scenarios
  function kindStrip(pr) {
    var cur = D.chapters[pr.i], isL = !!cur.lesson, keep = [], ni = 0, pre = (pr.label || '').split(' \u00b7 ');
    pr.nodes.forEach(function (n, k) {
      var ch = D.chapters[k]; if (!ch || !!ch.lesson !== isL) return;
      var m = lbl(ch), num = m ? parseInt(m.disc.replace(/^L/, ''), 10) : n.label;
      keep.push(Object.assign({}, n, { label: n.label === 'B' ? 'B' : String(num) })); if (k === pr.i) ni = keep.length - 1;
    });
    var m0 = lbl(cur), num0 = m0 ? parseInt(m0.disc.replace(/^L/, ''), 10) : ni + 1;
    var out = Object.assign({}, pr, { nodes: keep, i: ni, label: (!isL && pre.length > 1 ? pre[0] + ' \u00b7 ' : '') + (isL ? 'Lesson ' : 'Scenario ') + num0 + ' of ' + keep.length });
    if (isL) out.window = keep.length;
    return out;
  }
  // GXSE cards (start / result): kicker and play label rewrite 'Chapter K'
  function wrapGXSE() {
    var G = window.GXSE; if (!G || G.__wh) return; G.__wh = true;
    var rw = function (o) { if (!CUR && /^Lesson/.test(o.kicker || '')) return o;   // the Lessons list: its own 'Lesson N of 10' strip
      var c = {}; for (var k in o) c[k] = o[k]; ['kicker', 'playLabel', 'title'].forEach(function (f) { if (typeof c[f] === 'string') c[f] = relabel(c[f]); });
      var w = /^(Scenario|Lesson)\b/.exec(c.kicker || ''); if (w && c.noun === 'Chapter') c.noun = w[1];
      if (c.nextLabel === 'Next chapter' && c.next && c.next.id) { var nl = lbl(D.chapters[idx(c.next.id)]); if (nl) c.nextLabel = 'Next ' + nl.word.split(' ')[0].toLowerCase(); }
      ['mapLabel', 'backLabel'].forEach(function (f) { if (c[f] === 'Chapter map') c[f] = 'Journey map'; });
      if (c.progress && typeof c.progress.label === 'string') { c.progress = Object.assign({}, c.progress, { label: relabel(c.progress.label) }); }
      if (c.progress && c.progress.nodes && D && D.chapters[c.progress.i]) c.progress = kindStrip(c.progress);
      if (STASH && /^(Scenario|Lesson|Chapter)\b/.test(c.kicker || '') && c.onPlay) { c.notes = STASH.concat(c.notes || []); STASH = null; }
      return c; };
    var st0 = G.start, rs0 = G.result;
    G.start = function (o) { var c = rw(o); if (/^Chapter\b/.test(o.kicker || '') && /^Lesson\b/.test(c.kicker || '') && typeof c.onPlay === 'function') return c.onPlay(); return st0.call(G, c); };   // owner 19 Dec: a lesson node's card already had Play; no second 'Play lesson N' sheet
    G.result = function (o) { return rs0.call(G, rw(o)); };
  }
  // ---------------------------------------------------------------- start / goal / finish
  function start(def) {
    LAST = { won: false, got: [false, false, false] }; ENDED = false; CUR = def;
    try { localStorage.setItem('wh-last', 'journey'); } catch (e) { }
    if (def.lesson) {
      WHL.onDone = function (r) { LAST = { won: r.won, got: r.got }; api.fin(); };
      WHL.play(def.lesson, { journey: true }); return;
    }
    var G = WH_SCEN.start(def.id, S.perks, S.flags, { easier: !!def.easy, seed: (Date.now() % 100000) + 1 });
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
    return short ? 'Scenario ' + n : nm + ' opens in journey scenario ' + n + '.';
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
      cd.appendChild(el('p', 'wh-jnote', 'Both paths can win. Your choice changes the next scenarios.'));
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
  function left() { return earned() - (S.spent || 0); }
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
    w.appendChild(el('p', 'wh-jnote', 'Every perk helps in every scenario from now on.'));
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
      r.appendChild(b); w.appendChild(r);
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
    load(); D = build(); sync();
    var art = window.WHART && WHART.url('ui-map');
    var bgStart = WHART.url('bg-start'), bgResult = WHART.url('bg-result'), bgTwist = WHART.url('bg-twist');
    GXC.init({ game: 'wildhaven', data: D, stageCard: true, cardTheme: { acc: '#e0a93b' }, startArt: bgStart, endArt: { win: bgResult, lose: bgTwist },
      startChapter: function (d) { api.start(d); }, isWon: function () { return !!LAST.won; },
      metrics: function () { return { won: LAST.won, s0: LAST.got[0], s1: LAST.got[1], s2: LAST.got[2] }; },
      portrait: function (who, size, c) { return portrait(who, size, c); },
      headButtons: function () { var b = el('button', 'gxc-ib', 'Charter'); b.id = 'wh-charter'; b.type = 'button'; b.setAttribute('aria-label', 'Zoo charter: perks bought with stars'); b.onclick = function () { api.shop(); }; return [b]; },
      onExit: function () { WHP.title(); },
      scores: function (G) { return WH.score(G); }, seats: function (G) { return G.seats.map(function (s, i) { return { name: s.name, me: i === 0, ai: s.ai }; }); } });
    open0 = GXC.open;
    GXC.open = function () {
      var T = $('#wh-title'); if (T) T.hidden = true;
      if (S.jend) { S.jend = false; save(); return api.journeyEnd(); }
      sync(); STASH = null;
      var r = open0.apply(GXC, arguments);
      try { document.querySelectorAll('.gxc-lock').forEach(function (l) { l.innerHTML = PAD; }); } catch (e) { }
      try { labelMap(); var ov = document.querySelector('.gxc'); if (ov && !ov.__whl) { ov.__whl = true; ov.addEventListener('click', function () { setTimeout(labelSheet, 0); }, true); } } catch (e) { }
      return r;
    };
    wrapGXSE();
    // fewer taps: a normal chapter's story lines ride on its start card (rival, rule and goal are there already); only bosses keep the story scenes
    var scene0 = GXC.scene;
    GXC.scene = function (lines, opts) {
      var d = opts && opts.def;
      if (d && !d.boss && opts.title) { STASH = (lines || []).slice(0, 2).map(function (l) { var t = typeof l === 'string' ? l : l.text; return t ? cast(l.who).name + ': \u201c' + t + '\u201d' : ''; }).filter(Boolean); return Promise.resolve(); }
      return scene0.apply(GXC, arguments);
    };
    var boss0 = GXC.bossCard;
    GXC.bossCard = function (def) { if (def && !def.boss) return Promise.resolve(true); var r = boss0.apply(GXC, arguments); try { var g = $('.gxc-boss .gxc-btn.go'); if (g) g.textContent = 'Start'; } catch (e) { } return r; };
    var play0 = GXC.play;
    GXC.play = function (id, opt) { var ch = pendingChoice(id); if (ch) return api.choice(ch).then(function () { play0.call(GXC, id, opt); }); return play0.call(GXC, id, opt); };
    WHP.hooks.render.push(function () { check(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
  var api = { open: function () { GXC.open(); }, sync: sync, start: start, check: check, locked: locked, lockWhy: lockWhy, active: active, hasProgress: hasProgress, shop: shop, choice: choice,
    journeyEnd: journeyEnd, eventCard: eventCard, quit: quit, state: function () { return S; }, save: save, load: load, last: function () { return LAST; }, data: function () { return D; }, fin: fin, mapBack: function () { open0.call(GXC); }, pendingChoice: pendingChoice, earned: earned };
  return api;
})();
