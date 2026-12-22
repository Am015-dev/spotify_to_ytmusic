// ui10: STORY LAYER (text in story.js). Title intro panels (once, skippable), briefing dialogue, non-blocking banners when a door
// opens or a boss appears, outro with a choice (gold, XP or the next step on the map), ending panels, act lines on the map.
// The intro/ending dialog is role=dialog with its Next button as .x, so the next-action ring (ui5) points at it.
(function () {
  var S = window.WD_STORY; if (!S) return;
  var IKEY = 'wickdeep-intro-v1';
  function seen() { try { return !!localStorage.getItem(IKEY); } catch (e) { return true; } }
  function art(k) {
    if (k === 'title' || k === 'end-win') return '<div class="sart bg" style="background-image:var(--wd-' + k + ')"></div>';
    return window.WD_DK && WD_DK[k] ? '<div class="sart"><img alt="" src="' + WD_DK[k] + '"></div>' : '';
  }
  function who(s) {
    var c = S.cast[s]; if (c) return { n: c.n, img: WD_DK[c.art] };
    var cls = s, party = (G && G.figs ? G.figs.filter(function (f) { return f.kind === 'hero'; }).map(function (f) { return f.cls; }) : (CAMP ? CAMP.party.map(function (h) { return h.cls; }) : []));
    if (party.length && party.indexOf(cls) < 0) cls = party[0];
    var H = D.HERO[cls] || D.HERO.warden; return { n: H.n, img: WD_DK[(H.tile || '').replace('dk:', '')] };
  }
  function dlg(beat, cls) {
    var w = who(beat.s), lines = [].concat(beat.l).slice(0, 3);
    return '<div class="sdlg ' + (cls || '') + '">' + (w.img ? '<img class="spor" alt="" src="' + w.img + '">' : '') + '<div><b>' + esc(w.n) + '</b>' + lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div></div>';
  }
  function entry(id) { return S.get(id) || (id < 100 ? S.defaults : null); }
  // ---------- panels dialog (intro / ending) ----------
  var box = document.createElement('div'); box.id = 'story'; box.className = 'ov'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Story'); box.hidden = true; document.body.appendChild(box);
  function panels(list, done, label) {
    var i = 0;
    function paint() {
      var p = list[i];
      var bg = p.bg === '--wd-title' && innerWidth < 700 ? '--wd-title-phone' : p.bg; box.style.setProperty('--sbg', bg ? 'var(' + bg + ')' : 'none'); box.classList.toggle('sfull', !!p.bg);   // fixall: full-bleed backdrop, different per slide
      box.innerHTML = '<div class="spanel">' + (p.bg && /^(title|end-win)$/.test(p.art) ? '' : art(p.art)) + '<div class="stext">' + p.l.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>' +
        '<div class="sdots">' + list.map(function (_, j) { return '<i class="' + (j === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="sbtns"><button type="button" class="btn" id="storyskip">Skip</button><button type="button" class="btn go x" id="storynext">' + (i < list.length - 1 ? (i === 0 && label === 'Begin' ? 'Begin story' : 'Next') : label) + '</button></div></div>';
      $('storynext').addEventListener('click', function () { if (++i < list.length) paint(); else end(); });
      $('storyskip').addEventListener('click', end);
    }
    function end() { box.hidden = true; box.innerHTML = ''; done(); }
    box.hidden = false; paint();
  }
  window.WD_STORYUI = { intro: function (done) { $('start').hidden = true; panels(S.intro, done || function () { _title(); }, 'Begin'); }, ending: function (done) { panels(S.ending, done || function () {}, 'Finish'); } };
  function maybeIntro() {
    if (seen() || (window.GXS && GXS.on) || $('start').hidden) return;
    $('start').hidden = true;
    panels(S.intro, function () { try { localStorage.setItem(IKEY, '1'); } catch (e) { } _title(); }, 'Begin');
  }
  var _title = showTitle; showTitle = function () { _title(); maybeIntro(); };
  maybeIntro();   // boot (ui3) already showed the title before this file loaded
  // ---------- briefing: who speaks, 2-3 lines, then the goal ----------
  var _brief = showBrief; showBrief = function (id) {
    _brief(id);
    var e = entry(id), p = q('#camp .panel'); if (!e || !p) return;
    while (p.firstChild && p.firstChild.tagName === 'P') p.removeChild(p.firstChild);   // scenario intro lines live in the Table window
    p.insertAdjacentHTML('afterbegin', [].concat(e.brief || S.defaults.brief).map(function (b) { return dlg(b, 'brief'); }).join(''));
  };
  function q(s) { return document.querySelector(s); }
  // ---------- banners (never block: no taps, fade out) ----------
  var ban = document.createElement('div'); ban.id = 'sbanner'; ban.setAttribute('role', 'status'); ban.hidden = true; document.body.appendChild(ban);
  function banner(html) { ban.innerHTML = html; ban.hidden = false; ban.classList.remove('off'); clearTimeout(banner.t); banner.t = setTimeout(function () { ban.classList.add('off'); banner.t = setTimeout(function () { ban.hidden = true; }, 500); }, 2200); }
  window.WD_BANNER = banner;
  var TR = { sc: null };
  var _ref = refresh; refresh = function () {
    _ref();
    if (!G || UI.room || UI.tut || G.done) return; var e = entry(G.sc); if (!e) return;
    var rooms = Object.keys(G.rev || {}).filter(function (r) { return G.rev[r]; }).length, boss = G.figs.some(function (f) { return f.kind === 'boss' && f.pos && f.hp > 0 && E.seen(G, f.pos); });
    if (TR.sc !== G.sc + ':' + G.rs) { TR = { sc: G.sc + ':' + G.rs, rooms: rooms, boss: boss, dn: 0 };
      if (G.round <= 1) banner('<b>' + esc((S.acts[D.SCEN[G.sc].act] || {}).place || 'Wickdeep') + '</b> · ' + esc(D.SCEN[G.sc].n)); return; }
    if (rooms > TR.rooms) { TR.rooms = rooms; var dl = e.doors ? e.doors[TR.dn++] : e.door; banner(esc(dl || S.defaults.door)); }
    if (boss && !TR.boss) { TR.boss = true; if (e.boss) banner(dlg({ s: e.boss.s, l: [e.boss.l] }, 'mini')); }
  };
  // ---------- outro + choice on the result screen ----------
  var _res = showResult; showResult = function () {
    var id = G && G.sc, won = G && G.done && G.done.won, tut = UI.tut || UI.room;
    _res();
    if (!won || tut || !$('rs') || $('rs').hidden || q('#rs .sout')) return; var e = entry(id); if (!e) return;   // shown once: a second showResult call keeps the first outro
    var sub = q('#rs .sub'), wrap = document.createElement('div'); wrap.className = 'sout';
    wrap.innerHTML = [].concat(e.outro || S.defaults.outro).map(function (b) { return dlg(b, 'outro'); }).join('');
    var pick = { i: 0 };
    if (e.choice) {
      var row = document.createElement('div'); row.className = 'schoice'; row.innerHTML = '<p class="sq">Your choice:</p>';
      e.choice.forEach(function (c, i) {
        var b = btn(c.t + (c.fx.gold ? ' (+' + c.fx.gold + ' gold each)' : c.fx.xp ? ' (+' + c.fx.xp + ' XP each)' : c.fx.path ? ' (next: ' + D.SCEN[c.fx.path].n + ')' : ''), i === 0 ? 'on' : '', function () { pick.i = i; row.querySelectorAll('.btn').forEach(function (x, j) { x.classList.toggle('on', j === i); }); });
        b.dataset.choice = i; row.appendChild(b);
      });
      wrap.appendChild(row);
    }
    if (sub) { sub.hidden = true; sub.parentNode.insertBefore(wrap, sub.nextSibling); }
    var nx = $('rsnext'), applied = false;
    if (nx) nx.addEventListener('click', function () {
      if (applied) return; applied = true;
      CAMP.story = CAMP.story || {}; CAMP.story[id] = pick.i;
      var c = e.choice && e.choice[pick.i];
      if (c) { if (c.fx.flag && window.WDS) WDS.setFlag(CAMP, c.fx.flag); if (c.fx.gold) CAMP.party.forEach(function (h) { h.gold += c.fx.gold; }); if (c.fx.xp) CAMP.party.forEach(function (h) { h.xp += c.fx.xp; }); if (c.fx.path) CAMP.story.next = c.fx.path; if (c.after) toast(c.after); }
      if (C.finished(CAMP) && !CAMP.story.ended) { CAMP.story.ended = 1; UI.showEnd = true; }
      C.save(CAMP);
    }, true);
  };
  // ---------- campaign map: act lines, the story's next step, ending once ----------
  var _camp = showCamp; showCamp = function () {
    if (UI.showEnd) { UI.showEnd = false; _camp(); $('camp').hidden = true; panels(S.ending, function () { showCamp(); }, 'Finish'); return; }
    _camp();
    var s = $('camp'), acts = s.querySelectorAll('.chap');
    acts.forEach(function (c, i) { var a = S.acts[i + 1]; if (a) c.insertAdjacentHTML('afterend', '<p class="sact">' + esc(a.l) + '</p>'); });
    var nx = CAMP.story && CAMP.story.next;
    s.querySelectorAll('.node.open').forEach(function (b) {
      var id = +b.querySelector('.no').textContent; if (id === nx) { b.classList.add('spath'); b.insertAdjacentHTML('beforeend', '<span class="stag">your path</span>'); }
    });
  };
})();
