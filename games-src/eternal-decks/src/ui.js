/* Eternal Decks page: screens, hand, tap/drag play with preview numbers, enemy intents, animations, synth sound, tutorial, run end.
   State lives in the engine (ED); this file only draws it and turns taps into ED calls. Test hooks: window.EDUI, UI.turbo (no fx). */
(function () {
  'use strict';
  var D = ED.D, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var Q = new URLSearchParams(location.search);
  var U = window.EDUI = { M: null, R: null, sel: null, busy: false, hero: 'K', asc: 0, tutStep: 0, log: [],
    turbo: Q.has('turbo') || !!window.__fakeClock || (window.GXS && GXS.on), coachOn: Q.has('coach'), fast: false, sound: true, music: true };
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function save() { lsSet('ed-meta', U.M); lsSet('ed-run', U.R && U.R.screen !== 'over' && U.R.screen !== 'victory' ? U.R : null); lsSet('ed-opts', { fast: U.fast, sound: U.sound, music: U.music }); }
  U.save = save;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(k) { return 'url(media/' + k + '.webp)'; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, (U.turbo || U.fast) ? Math.min(ms, 20) : ms); }); }
  U.wait = wait;
  // ---------- icons (inline svg, no emoji)
  var IC = {
    deck: '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="11" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v13"/></svg>',
    relic: '<svg viewBox="0 0 24 24"><path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 18 3-18"/></svg>',
    rules: '<svg viewBox="0 0 24 24"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
    atk: '<svg viewBox="0 0 24 24" fill="#ff8a7a" stroke="#000" stroke-width="1"><path d="M14 3l7 0 0 7-10 10-3-3-2 2-3-3 2-2-3-3z"/></svg>',
    blk: '<svg viewBox="0 0 24 24" fill="#7fb3e8" stroke="#000" stroke-width="1"><path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z"/></svg>',
    buf: '<svg viewBox="0 0 24 24" fill="#9be37f" stroke="#000" stroke-width="1"><path d="M12 3l7 8h-4v9H9v-9H5z"/></svg>',
    dbf: '<svg viewBox="0 0 24 24" fill="#c38be0" stroke="#000" stroke-width="1"><circle cx="12" cy="10" r="7"/><circle cx="9.5" cy="10" r="1.6" fill="#000"/><circle cx="14.5" cy="10" r="1.6" fill="#000"/><path d="M9 17v4h6v-4" /></svg>',
    star: '<svg viewBox="0 0 24 24" fill="#ffd36b" stroke="#7a4a10" stroke-width="1"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.8 5.7 21.5l1.7-7.2L2 9.6 9 9z"/></svg>',
    staroff: '<svg viewBox="0 0 24 24" fill="#3a2a1c" stroke="#7a5a30" stroke-width="1"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.8 5.7 21.5l1.7-7.2L2 9.6 9 9z"/></svg>',
    heart: '<svg class="ico" viewBox="0 0 24 24" fill="#e2574a" stroke="#000" stroke-width="1"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/></svg>',
    coin: '<svg class="ico" viewBox="0 0 24 24" fill="#e8b64c" stroke="#6b4a10" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" fill="none"/></svg>'
  };
  var STC = { might: '#c0392b', grit: '#2f6fae', guard: '#2f6fae', armor: '#4b6a8a', spikes: '#7a5a2a', fury: '#c0392b', regen: '#2f8a4a', shell: '#5a6b7a', enrage: '#a3271c',
    venom: '#3f8f2a', burn: '#d0641a', dazed: '#8a7a2a', exposed: '#b0303a', frail: '#5d6a7c' };
  // one glyph per status, white on its colour disc, so a token reads without its name (tap explains it)
  var STG = {
    might: '<path d="M6 18l9-9M13 5l6 6M15 3l6 6-2 2-6-6z" />', fury: '<path d="M12 3c3 4 4 6 2 9 2 0 3-2 3-3 2 3 1 8-5 8s-7-4-5-7c0 2 1 3 2 3-1-3 1-6 3-10z"/><path d="M12 13v5M10 15l2-2 2 2"/>',
    grit: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 8v7M8.5 11.5h7"/>', guard: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><rect x="9" y="10" width="6" height="5"/><path d="M10 10V8a2 2 0 0 1 4 0v2"/>',
    armor: '<path d="M6 5h12v6c0 5-3 8-6 10-3-2-6-5-6-10z"/><path d="M6 10h12M12 5v16"/>', spikes: '<path d="M3 20l3-8 3 8 3-12 3 12 3-8 3 8z"/>',
    regen: '<path d="M12 20s-7-4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6-7 10-7 10z"/><path d="M12 9v6M9 12h6"/>', shell: '<path d="M4 16a8 8 0 0 1 16 0z"/><path d="M12 8v8M8 10l2 6M16 10l-2 6"/>',
    enrage: '<path d="M5 8l5 3M19 8l-5 3"/><circle cx="12" cy="13" r="8"/><path d="M8 17h8"/>',
    venom: '<path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/><path d="M10 15a2 2 0 0 0 2 2"/>', burn: '<path d="M12 3c3 4 5 6 3 10 2 0 3-2 3-3 2 3 1 10-6 10S5 16 7 12c0 2 1 3 2 3-1-4 1-8 3-12z"/>',
    dazed: '<path d="M12 12m-1 0a1 1 0 1 0 2 0a3 3 0 1 0-6 0a5 5 0 1 0 10 0a7 7 0 1 0-14 0"/>', exposed: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M13 5l-3 6 4 2-3 7"/>',
    frail: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M5 14l14-6"/>'
  };
  function stIcon(s) { var d = D.STATUS[s], c = STC[s] || (d && d.k === 'd' ? '#9a3a4a' : '#3a7a5a'); return '<svg viewBox="0 0 24 24" class="sti"><circle cx="12" cy="12" r="11.5" fill="' + c + '" stroke="rgba(0,0,0,.6)"/><g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(3.6 3.6) scale(.7)">' + (STG[s] || '<path d="M12 4l2.4 5 5.6.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.6-.8z"/>') + '</g></svg>'; }

  // ---------- sound (synth) + music slots
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } return AC; }
  function tone(f, d, type, vol, slide) {
    if (!U.sound || U.turbo) return; var a = ac(); if (!a) return;
    try { var o = a.createOscillator(), g = a.createGain(); o.type = type || 'square'; o.frequency.value = f; if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + d);
      g.gain.value = vol || 0.06; g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) { }
  }
  var SFX = { card: function () { tone(520, .08, 'triangle', .05, 760); }, hit: function () { tone(160, .14, 'sawtooth', .07, 60); }, blk: function () { tone(330, .12, 'triangle', .06, 440); },
    heal: function () { tone(600, .2, 'sine', .05, 900); }, win: function () { [523, 659, 784].forEach(function (f, i) { setTimeout(function () { tone(f, .22, 'triangle', .06); }, i * 110); }); },
    lose: function () { tone(300, .5, 'sawtooth', .06, 90); }, buy: function () { tone(880, .1, 'square', .04, 1320); }, turn: function () { tone(240, .1, 'triangle', .04, 300); } };
  U.sfx = SFX;
  var MUS = null;
  function music(which) {
    if (U.turbo) return;
    try {
      if (!U.music) { if (MUS) MUS.pause(); return; }
      var src = 'music/' + which + '.mp3';
      if (MUS && MUS.dataset.src === src) { if (MUS.paused) MUS.play().catch(function () { }); return; }
      if (MUS) MUS.pause();
      MUS = new Audio(src); MUS.dataset.src = src; MUS.loop = true; MUS.volume = 0.25; MUS.play().catch(function () { });
    } catch (e) { }
  }

  // ---------- card face
  var TYPE = { atk: 'Attack', skl: 'Skill', pow: 'Power', sts: 'Status', cur: 'Curse' };
  function cardHTML(c, extra) {
    var d = D.CARDS[c.id], cost = ED.costOf(c), unp = ED.unplayable(c);
    var lines = ED.cardLines(c).filter(function (l) { return l !== 'Unplayable' || true; });
    return '<div class="card t-' + d.type + (c.up ? ' up' : '') + (c.et ? ' et' : '') + (extra || '') + '" data-u="' + c.u + '">' +
      '<div class="cost' + (unp ? ' x' : '') + '">' + cost + '</div><div class="nm">' + esc(d.name) + (c.up ? '+' : '') + '</div>' +
      '<div class="art" style="background-image:' + img(d.art) + '"></div><div class="band">' + TYPE[d.type] + '</div>' +
      '<div class="tx">' + lines.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div></div>';
  }
  U.cardHTML = cardHTML;

  // ---------- windows (X >= 44px, tap outside closes)
  function win(title, html, onClose) {
    var w = $('#win'); w.innerHTML = '<div class="w" role="dialog" aria-modal="true"><div class="wh"><div class="h1">' + esc(title) + '</div><button class="x" aria-label="Close">X</button></div><div class="wb">' + html + '</div></div>';
    w.classList.add('on'); U.winClose = onClose || null;
    $('.x', w).onclick = closeWin;
    w.onclick = function (e) { if (e.target === w) closeWin(); };
    return $('.wb', w);
  }
  function closeWin() { var w = $('#win'); w.classList.remove('on'); w.innerHTML = ''; var f = U.winClose; U.winClose = null; if (f) f(); }
  U.win = win; U.closeWin = closeWin;
  function deckWin(list, title, onPick, filter) {
    var b = win(title, '<div class="grid">' + list.map(function (c, i) { var ok = !filter || filter(c); return cardHTML(c, ok ? (onPick ? ' pickable' : '') : ' no').replace('data-u=', 'data-i="' + i + '" data-u='); }).join('') + '</div>' + (list.length ? '' : '<p>Empty.</p>'));
    if (onPick) $$('.card', b).forEach(function (e) { e.onclick = function () { var i = +e.dataset.i; if (filter && !filter(list[i])) return; onPick(i); }; });
  }
  U.deckWin = deckWin;

  // ---------- top bar
  function topBar() {
    var R = U.R, t = $('#top');
    if (!R) { t.innerHTML = '<div class="stat h1" style="font-family:var(--fh)">Eternal Decks</div><div class="sp"></div><button class="ib" id="b-rules" aria-label="Rules">' + IC.rules + '</button><button class="ib" id="b-menu" aria-label="Menu">' + IC.menu + '</button>'; }
    else t.innerHTML = '<div class="stat hpb">' + IC.heart + '<span id="t-hp" data-engine="EDUI.R.hp">' + R.hp + '</span>/' + R.maxhp + '</div><div class="stat gold">' + IC.coin + '<span id="t-gold">' + R.gold + '</span></div>' +
      '<div class="stat floor">Act ' + R.act + ' &middot; ' + R.floor + '/' + (ED.FLOORS + 1) + '</div><div class="sp"></div>' +
      '<button class="ib" id="b-deck" aria-label="Deck">' + IC.deck + '</button>' + (R.feats.relics && innerWidth >= 500 ? '<button class="ib" id="b-relics" aria-label="Relics">' + IC.relic + '</button>' : '') +
      '<button class="ib" id="b-rules" aria-label="Rules">' + IC.rules + '</button><button class="ib" id="b-menu" aria-label="Menu">' + IC.menu + '</button>';
    var on = function (id, f) { var e = $('#' + id); if (e) e.onclick = f; };
    on('b-deck', function () {   // phone: relics live in the deck window (keeps the top bar to 3 icons)
      var R = U.R; deckWin(R.deck, 'Your deck (' + R.deck.length + ')');
      if (R.feats.relics && innerWidth < 500) $('#win .wb').insertAdjacentHTML('afterbegin', '<h3 class="h1" style="margin:0 0 4px">Relics</h3>' + (R.relics.map(function (id) { var r = D.RELICS[id]; return '<div class="li"><div class="relic" style="background-image:' + img(r.art) + '"></div><div><b>' + esc(r.name) + '</b><br>' + esc(r.d) + '</div></div>'; }).join('') || '<p>No relics yet.</p>') + '<h3 class="h1" style="margin:14px 0 4px">Cards</h3>');
    });
    on('b-relics', relicsWin); on('b-rules', rulesWin); on('b-menu', menuWin);
  }
  function relicsWin() {
    var R = U.R; win('Relics', R.relics.map(function (id) { var r = D.RELICS[id]; return '<div class="li"><div class="relic" style="background-image:' + img(r.art) + '"></div><div><b>' + esc(r.name) + '</b><br>' + esc(r.d) + '</div></div>'; }).join('') || '<p>No relics yet.</p>');
  }
  function rulesWin() {
    var st = Object.keys(D.STATUS).map(function (k) { var x = D.STATUS[k]; return '<div class="li"><svg class="ico" viewBox="0 0 24 24" style="width:22px;height:22px">' + stIcon(k).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg><div><b>' + x.n + '</b>: ' + esc(x.d) + '</div></div>'; }).join('');
    var seen = U.M.seen || {};
    win('How to play', '<div class="li"><div><b>Goal.</b> Climb each act\'s map and beat its boss. Win the last act you have open to break the loop.</div></div>' +
      '<div class="li"><div><b>A turn.</b> You get 3 Energy and draw 5 cards. Play cards, then End turn. Foes then do what their intent showed.</div></div>' +
      '<h3 class="h1" style="margin:14px 0 4px">Every rule</h3>' +
      D.RULES.map(function (r) { return '<div class="li"><div style="width:22px">' + (seen['co_' + r[0]] ? IC.star : IC.staroff) + '</div><div><b>' + esc(r[1]) + '.</b> ' + esc(r[2]) + '</div></div>'; }).join('') +
      '<h3 class="h1" style="margin:14px 0 4px">Card words</h3>' +
      '<div class="li"><div><b>Exhaust</b>: gone until the fight ends. <b>Innate</b>: always in your first hand. <b>Retain</b>: not discarded at turn end. <b>Ethereal</b>: exhausted if still in hand at turn end. <b>Unplayable</b>: cannot be played.</div></div>' +
      '<h3 class="h1" style="margin:14px 0 4px">Statuses</h3>' + st +
      '<p style="font-size:14px;color:var(--ink2)">A star marks a rule the game has already shown you.</p>');
  }
  function menuWin() {
    var M = U.M;
    var b = win('Menu', '<div class="toggle">Sound <span class="seg"><button data-o="sound" class="' + (U.sound ? 'on' : '') + '">On</button><button data-o="sound" data-off="1" class="' + (!U.sound ? 'on' : '') + '">Off</button></span></div>' +
      '<div class="toggle">Music <span class="seg"><button data-o="music" class="' + (U.music ? 'on' : '') + '">On</button><button data-o="music" data-off="1" class="' + (!U.music ? 'on' : '') + '">Off</button></span></div>' +
      '<div class="toggle">Fast animations <span class="seg"><button data-o="fast" class="' + (U.fast ? 'on' : '') + '">On</button><button data-o="fast" data-off="1" class="' + (!U.fast ? 'on' : '') + '">Off</button></span></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="m-prog">Progress</button><button class="btn" id="m-ach">Achievements</button><button class="btn" id="m-log">Battle log</button>' +
      (window.GXC ? '<button class="btn" id="m-story">Story chapters</button>' : '') + (U.R ? '<button class="btn" id="m-quit">Abandon run</button>' : '') + '</div>');
    $$('.seg button', b).forEach(function (e) { e.onclick = function () { U[e.dataset.o] = !e.dataset.off; document.body.classList.toggle('fast', U.fast); save(); if (e.dataset.o === 'music') music(U.R && U.R.screen === 'combat' ? 'fight' : 'main'); menuWin(); }; });
    var on = function (id, f) { var e = $('#' + id, b); if (e) e.onclick = f; };
    on('m-prog', progressWin); on('m-ach', achWin);
    on('m-log', function () { win('Battle log', '<div class="loglines">' + (U.log.slice(-40).reverse().map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') || 'Nothing yet.') + '</div>'); });
    on('m-story', function () { closeWin(); GXC.open(); });
    on('m-quit', function () { closeWin(); U.R.result = 'lost'; U.R.screen = 'over'; render(); });
  }
  function progressWin() {
    var M = U.M, next = D.LEVEL_EMBERS(M.level + 1), cur = D.LEVEL_EMBERS(M.level);
    var nu = D.UNLOCKS.filter(function (u) { return u.lvl > M.level; })[0];
    win('Progress', '<div class="li"><div><b>Level ' + M.level + '</b>. Embers ' + M.embers + ' of ' + next + ' for the next level.</div></div>' +
      '<div class="emb"><i style="width:' + Math.round(100 * (M.embers - cur) / Math.max(1, next - cur)) + '%"></i></div>' +
      (nu ? '<div class="li"><div>Next unlock at level ' + nu.lvl + ': ' + esc(nu.t) + '</div></div>' : '') +
      '<div class="li"><div>Runs ' + M.runs + '. Wins ' + M.wins + '.</div></div>' +
      '<div class="li"><div>Foes beaten ' + M.stats.kills + '. Elites ' + M.stats.elites + '. Bosses ' + M.stats.bosses + '. Cards played ' + M.stats.cards + '.</div></div>' +
      ['K', 'R', 'M', 'T'].map(function (h) { var H = D.HEROES[h], v = M.vault[h]; return '<div class="li"><div class="relic" style="background-image:' + img(H.art) + '"></div><div><b>' + H.name + '</b>. Ascension ' + (M.asc[h] || 0) + '. Eternal cards: ' + (v.length ? v.map(function (c) { return D.CARDS[c.id].name + (c.up ? '+' : ''); }).join(', ') : 'none yet') + '</div></div>'; }).join(''));
  }
  function achWin() { var M = U.M; win('Achievements', D.ACH.map(function (a) { return '<div class="li" style="opacity:' + (M.ach[a.id] ? 1 : .55) + '"><div style="width:28px">' + (M.ach[a.id] ? IC.star : IC.staroff) + '</div><div><b>' + a.n + '</b>: ' + esc(a.d) + '</div></div>'; }).join('')); }

  // ---------- render dispatch
  function render() {
    var R = U.R;
    document.body.classList.toggle('fast', U.fast);
    topBar();
    if (!R) { title(); coach(); return; }
    var s = R.screen;
    if (s === 'map') mapScr(); else if (s === 'combat') combat(); else if (s === 'reward') reward(); else if (s === 'rest') rest();
    else if (s === 'shop') shop(); else if (s === 'event') eventScr(); else if (s === 'pick') pickScr(); else if (s === 'bless') blessScr(); else if (s === 'over' || s === 'victory') stageEnd();
    save(); coach();
  }
  U.render = render;

  // ---------- title
  // title: full-bleed scene, one hero at a time (arrows), its starting deck and Eternal cards, one lit button
  function title() {
    var M = U.M, hs = ED.heroes(M), saved = lsGet('ed-run'), all = ['K', 'R', 'M', 'T'];
    if (hs.indexOf(U.hero) < 0) U.hero = hs[0];
    var showH = U.showH && all.indexOf(U.showH) >= 0 ? U.showH : U.hero, H = D.HEROES[showH], ok = hs.indexOf(showH) >= 0;
    var ascMax = M.asc[U.hero] || 0; if (U.asc > ascMax) U.asc = ascMax;
    var cnt = {}; H.deck.forEach(function (id) { cnt[id] = (cnt[id] || 0) + 1; });
    var deckTxt = Object.keys(cnt).map(function (id) { return cnt[id] + ' ' + D.CARDS[id].name; }).join(', ');
    var v = (M.vault[showH] || []).slice(-ED.slots(M)), un = D.UNLOCKS.filter(function (u) { return u.f === 'hero_' + showH; })[0];
    var et = v.length ? '<div class="etrow">' + v.slice(-2).map(function (c) { return cardHTML({ id: c.id, up: c.up, et: 1, u: 0 }, ' inline mini'); }).join('') + '</div>'
      : '<div class="etnone">None yet. Finish a run to keep one.</div>';
    var nav = '<button class="ib arr" id="h-prev" aria-label="Previous hero"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>';
    var navR = '<button class="ib arr" id="h-next" aria-label="Next hero"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
    $('#main').innerHTML = '<div class="scr" id="title"><div class="tbg"></div><div class="center"><div class="logo">ETERNAL<br>DECKS</div><div class="tag">Every run keeps one card forever.</div>' + '<div class="tag" id="lvl">Level ' + M.level + ' &middot; ' + M.embers + ' Embers</div>' +
      '<div class="hpanel' + (ok ? '' : ' lock') + '"><div class="hrow">' + nav + '<div class="hpic" style="background-image:' + img(H.art) + '"></div>' + navR + '</div>' +
      '<div class="hname">' + esc(H.name) + '</div><div class="htitle">' + esc(H.title) + (ok ? (H.blurb ? ' &middot; ' + esc(H.blurb) : '') : ' &middot; unlocks at level ' + (un ? un.lvl : '?')) + '</div>' +
      '<div class="hdeck"><b>Starts with</b> ' + esc(deckTxt) + '</div><div class="h1 eth">Eternal cards</div>' + et + '</div>' +
      (ascMax > 0 && ok ? '<div class="row"><span>Ascension</span><span class="seg">' + Array.apply(null, Array(ascMax + 1)).map(function (_, i) { return '<button data-a="' + i + '" class="' + (U.asc === i ? 'on' : '') + '">' + i + '</button>'; }).join('') + '</span></div>' : '') +
      '<button class="btn pri glow" id="b-start"' + (ok || saved ? '' : ' disabled') + '>' + (saved ? 'Continue run' : 'Start run') + '</button>' + (saved ? '<button class="btn" id="b-new">New run</button>' : '') + '</div></div>';
    var step = function (d) { var i = all.indexOf(showH); U.showH = all[(i + d + all.length) % all.length]; if (hs.indexOf(U.showH) >= 0) U.hero = U.showH; title(); };
    $('#h-prev').onclick = function () { step(-1); }; $('#h-next').onclick = function () { step(1); };
    $$('[data-a]').forEach(function (e) { e.onclick = function () { U.asc = +e.dataset.a; title(); }; });
    $('#b-start').onclick = function () { ac(); if (saved) { U.R = saved; render(); } else if (ok) newRun(); };
    if (saved) $('#b-new').onclick = function () { lsSet('ed-run', null); if (ok) newRun(); else { U.showH = U.hero; title(); } };
  }
  function newRun(opt) {
    opt = opt || {};
    var M = U.M, tut = !M.tut;
    U.R = ED.newRun(M, opt.hero || U.hero, opt.asc != null ? opt.asc : U.asc, opt.seed || (Date.now() >>> 0), { tut: tut, acts: opt.acts });
    U.tutStep = 0; U.log = [];
    var first = !M.seen.intro;
    M.seen.intro = 1;
    var go = function () { render(); music('main'); };
    if (first && !U.turbo) scene([['morwen', 'The Archivist tore the Eternal Deck apart.'], ['morwen', 'Its pages hide in the loop below. Fetch them.'], ['archivist', 'Every run you fall, I write you out again.'], ['morwen', 'But each run, one page stays with you. Forever.']], go);
    else go();
  }
  U.newRun = newRun;
  // story scene: portrait + one line, tap anywhere to continue, Skip button
  function scene(lines, done) {
    var i = 0, ov = document.createElement('div'); ov.className = 'center'; ov.style.cssText = 'position:fixed;z-index:72;background:rgba(6,4,3,.9)';
    document.body.appendChild(ov); var mn = $('#main'), tp = $('#top'); mn.inert = tp.inert = true; $$('.glow', mn).forEach(function (e) { e.classList.remove('glow'); });   // the page behind a story card is not tappable and nothing there glows
    function show() {
      if (i >= lines.length) { ov.remove(); mn.inert = tp.inert = false; if (done) done(); return; }
      var c = D.CAST[lines[i][0]];
      ov.innerHTML = '<div class="who panel"><div class="pic" style="background-image:' + img(c.art) + '"></div><div><div class="h1" style="color:#ffe2a0">' + esc(c.name) + '</div><div class="say">' + esc(lines[i][1]) + '</div></div></div><div class="row"><button class="btn pri glow" id="sc-next">Continue</button><button class="btn" id="sc-skip">Skip</button></div>';
      $('#sc-next', ov).onclick = function () { i++; show(); }; $('#sc-skip', ov).onclick = function () { i = lines.length; show(); };
    }
    show();
  }
  U.scene = scene;

  // ---------- opening blessing (Old Morwen)
  function blessScr() {
    var R = U.R;
    $('#main').innerHTML = '<div class="scr"><div class="center"><div class="who panel"><div class="pic" style="background-image:' + img('dk-camp-morwen') + '"></div><div><div class="h1" style="color:#ffe2a0">Old Morwen</div><div class="say">Before you climb, take a gift.</div></div></div>' +
      '<div class="row" style="flex-direction:column">' + R.bless.map(function (b, i) { return '<button class="btn opt bless-opt glow" data-b="' + i + '">' + esc(D.BLESS[b][1]) + '</button>'; }).join('') + '</div></div></div>';
    $$('[data-b]').forEach(function (e) { e.onclick = function () { ED.bless(R, +e.dataset.b); drain(); render(); }; });
  }
  // potion belt: 3 slots; tap one for Drink / Throw / Discard
  function beltHTML() {
    var R = U.R; if (!R || !R.feats.relics) return '';
    return '<div id="belt">' + R.potions.map(function (id, i) { var P = id && D.POTIONS[id]; return '<button class="pot' + (P ? ' full' : '') + '" data-pot="' + i + '" aria-label="' + (P ? esc(P.name) : 'Empty potion slot') + '" style="' + (P ? 'background-image:' + img(P.art) : '') + '"></button>'; }).join('') + '</div>';
  }
  function bindBelt() { $$('[data-pot]').forEach(function (e) { e.onclick = function (ev) { ev.stopPropagation(); potionWin(+e.dataset.pot); }; }); }
  function potionWin(slot) {
    var R = U.R, id = R.potions[slot]; if (!id) { win('Potion slot', '<p>Empty. Fights, chests and shops give potions. You can hold 3.</p>'); return; }
    var P = D.POTIONS[id], can = ED.canUsePotion(R, slot), fight = R.screen === 'combat';
    var btns = '';
    if (can && P.tgt && fight) btns = R.c.en.map(function (e, j) { return e.hp > 0 ? '<button class="btn pri" data-use="' + j + '">Throw at ' + esc(D.ENEMIES[e.id].name) + '</button>' : ''; }).join('');
    else if (can) btns = '<button class="btn pri" data-use="-1">Drink</button>';
    var b = win(P.name, '<div class="li"><div class="relic" style="background-image:' + img(P.art) + '"></div><div>' + esc(P.d) + '</div></div>' + (can ? '' : '<p>' + (fight ? 'Finish your pick first.' : 'Only works in a fight.') + '</p>') + '<div class="row" style="margin-top:12px">' + btns + '<button class="btn" data-drop="1">Discard</button></div>');
    $$('[data-use]', b).forEach(function (e) { e.onclick = function () { var j = +e.dataset.use; closeWin(); ED.usePotion(R, slot, j < 0 ? null : j); SFX.heal(); var ev = R.ev; R.ev = []; if (R.screen === 'combat' || ev.some(function (x) { return x.k === 'win'; })) after(ev, false); else render(); }; });
    $('[data-drop]', b).onclick = function () { ED.dropPotion(R, slot); closeWin(); render(); };
  }
  function statusWin(k, n) { var x = D.STATUS[k] || { n: k, d: '' }; win(x.n + ' ' + n, '<div class="li"><svg class="ico" viewBox="0 0 24 24" style="width:26px;height:26px">' + stIcon(k).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg><div>' + esc(x.d) + '</div></div>'); }

  // ---------- map
  var NODE_NAME = { fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', treasure: 'Chest', boss: 'Boss' };
  // room icons: white glyph on a coloured disc, one shape per room type (no emoji)
  var NODE_SVG = {
    fight: '<path d="M4 4l11 11M20 4L9 15" stroke-width="2.6"/><path d="M12 18l6-6M6 12l6 6" stroke-width="2.2"/><path d="M16.5 16.5l3.5 3.5M7.5 16.5L4 20" stroke-width="3"/>',
    elite: '<path d="M4 4l3 5M20 4l-3 5"/><path d="M6 13a6 6 0 0 1 12 0v3l-2 3H8l-2-3z"/><circle cx="9.5" cy="13.5" r="1.4" fill="#fff"/><circle cx="14.5" cy="13.5" r="1.4" fill="#fff"/><path d="M10 19v-2M14 19v-2"/>',
    rest: '<path d="M12 3c3 4 4 6 2 9 2 0 3-2 3-3 2 3 1 7-5 7s-7-4-5-7c0 2 1 3 2 3-1-3 1-6 3-9z"/><path d="M4 21l16-3M4 18l16 3"/>',
    shop: '<path d="M8 7h8l3 4v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7z"/><path d="M9 7l-1-3h8l-1 3"/><path d="M12 11v7M10 13h3a1.5 1.5 0 0 1 0 3h-2"/>',
    event: '<path d="M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v1"/><circle cx="12" cy="19" r="1.2" fill="#fff"/>',
    treasure: '<path d="M3 10h18v9H3z"/><path d="M3 10a9 5 0 0 1 18 0"/><path d="M10 10v4h4v-4"/>'
  };
  var NODE_COL = { fight: '#9c3b2b', elite: '#6a2457', rest: '#2f7040', shop: '#9a7417', event: '#2d5788', treasure: '#a8651c' };
  function nodeIco(t, sz) { return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + NODE_SVG[t] + '</svg>'; }
  function mapScr() {
    var R = U.R, rows = R.map.rows, ch = ED.choices(R), can = {}; ch.forEach(function (c) { can[c.r + ',' + c.i] = 1; });
    var boss = D.ENEMIES[R.map.boss];
    var H = D.HEROES[R.hero], M = U.M, nu = D.UNLOCKS.filter(function (u) { return u.lvl > M.level; })[0];
    var side = '<div id="lpanel"><div class="lp-hero" style="background-image:' + img(H.art) + '"></div><div class="h1">' + esc(H.name) + '</div><div class="loglines"><div>HP ' + R.hp + ' of ' + R.maxhp + '</div><div>' + R.deck.length + ' cards in your deck</div></div>' +
      (R.feats.relics ? '<div class="h1">Relics</div><div class="relgrid">' + R.relics.map(function (id) { return '<span class="relic" title="' + esc(D.RELICS[id].name + ': ' + D.RELICS[id].d) + '" style="background-image:' + img(D.RELICS[id].art) + '"></span>'; }).join('') + '</div>' : '') + '</div>';
    var types = Object.keys(NODE_SVG).filter(function (t) { return t === 'fight' || t === 'rest' || R.feats[{ elite: 'relics', treasure: 'relics', shop: 'shop', event: 'events' }[t]]; });
    var legend = '<div id="rpanel"><div class="h1">Rooms</div><div class="loglines">' + types.map(function (t) { return '<div class="li" style="padding:4px 0"><span class="mleg" style="background:' + NODE_COL[t] + '">' + nodeIco(t, 26) + '</span>' + NODE_NAME[t] + '</div>'; }).join('') + '</div>' +
      (nu ? '<div class="h1">Next unlock</div><div class="loglines"><div>Level ' + nu.lvl + ': ' + esc(nu.t) + '</div></div>' : '') + '</div>';
    var actName = ['', 'The Cellar Loop', 'The Drowned Stacks', 'The Archive'][R.act];
    $('#main').innerHTML = '<div id="stage" style="position:absolute;inset:0">' + side + '<div id="center" style="position:relative"><div id="map"><div class="mhead"><div class="banner"><span class="h1">Act ' + R.act + ': ' + esc(actName) + '</span></div><div class="sub" id="prompt">Pick your next room</div>' + beltHTML() + '</div><div id="mapbox"><div id="sheet"><svg class="lines"></svg></div></div></div></div>' + legend + '</div>';
    var box = $('#mapbox'), sheet = $('#sheet'), n = rows.length, bw = box.clientWidth, bh = box.clientHeight;
    // phone: fit the whole act in the box (rooms 44-56px); only a very short screen scrolls
    var TOP = 250, fitGap = (bh - TOP) / (n - 2), horiz = bw > bh * 1.15, NS = horiz ? Math.max(40, Math.min(60, Math.floor((bw - 240) / (n - 2) - 8))) : Math.max(44, Math.min(56, Math.floor(fitGap - 6))), BS = NS + 36;   // rooms never wider than their spacing; the boss and its name get their own band on top
    var SW = bw, SH = horiz || fitGap - 6 >= 44 ? bh : TOP + (n - 2) * 52;
    sheet.style.width = SW + 'px'; sheet.style.height = SH + 'px';
    var pos = function (r, i) {
      var lat = 0.2 + 0.6 * rows[r][i].x;
      if (horiz) return { x: r === n - 1 ? SW - 82 : 70 + (SW - 240) * r / (n - 2), y: r === n - 1 ? SH / 2 : lat * SH };
      return { x: r === n - 1 ? SW / 2 : lat * SW, y: r === n - 1 ? 84 : SH - 70 - (SH - TOP) * r / (n - 2) };
    };
    var svg = '';
    rows.forEach(function (row, r) { row.forEach(function (nd, i) { nd.nx.forEach(function (j) { var a = pos(r, i), b = pos(r + 1, j); var lit = (R.pos && R.pos.r === r && R.pos.i === i) || (!R.pos && r === -1); svg += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (lit ? '#b8741a' : '#5a3e22') + '" stroke-width="' + (lit ? 5 : 3) + '" stroke-linecap="round" stroke-dasharray="' + (lit ? '' : '2 9') + '" opacity="' + (nd.done || lit ? .95 : .55) + '"/>'; }); }); });
    $('svg', sheet).innerHTML = svg;
    var html = '';
    rows.forEach(function (row, r) {
      row.forEach(function (nd, i) {
        var p = pos(r, i), k = r + ',' + i, here = R.pos && R.pos.r === r && R.pos.i === i, isB = nd.t === 'boss';
        var sz = isB ? BS : NS, inner = isB ? '' : nodeIco(nd.t, Math.round(sz * .58));
        var lb = isB ? esc(boss.name) : can[k] ? NODE_NAME[nd.t] : '';
        html += '<button data-t="' + nd.t + '" class="node' + (isB ? ' boss' : '') + (nd.done && !here ? ' done' : '') + (here ? ' here' : '') + (can[k] ? ' can tgt' : ' far') + '" data-r="' + r + '" data-i="' + i + '" aria-label="' + NODE_NAME[nd.t] + '" style="left:' + p.x + 'px;top:' + p.y + 'px;width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;' + (isB ? 'background-image:' + img(boss.art) : 'background-color:' + NODE_COL[nd.t]) + '">' + inner + (lb ? '<span class="lb' + (can[k] ? ' go' : '') + '">' + lb + '</span>' : '') + '</button>';
      });
    });
    sheet.insertAdjacentHTML('beforeend', html);
    // scroll the reachable rooms into view (phone)
    var first = $('.node.can', sheet) || $('.node.here', sheet);
    if (first && !horiz) box.scrollTop = Math.max(0, parseFloat(first.style.top) - bh * 0.6);
    // short screen: the boss room stays pinned at the top of the view while the map scrolls
    var bn = $('.node.boss', sheet); if (bn && SH > bh) { var bx0 = bn.style.left, pin = function () { var t = box.scrollTop + BS / 2 + 6, on = t > 84; bn.style.top = (on ? t : 84) + 'px'; bn.style.left = on ? (SW - BS / 2 - 4) + 'px' : bx0; bn.classList.toggle('pinned', on); }; box.addEventListener('scroll', pin); pin(); }
    bindBelt();
    $$('.node', sheet).forEach(function (e) { e.onclick = function () { if (!e.classList.contains('can')) { flashPrompt(NODE_NAME[rows[+e.dataset.r][+e.dataset.i].t] + ': not reachable yet'); return; } go(+e.dataset.r, +e.dataset.i); }; });
    function go(r, i) {
      ED.goNode(R, r, i); drain();
      if (R.screen === 'combat') { music('fight'); var bossN = R.c.kind === 'b'; if (bossN && !U.turbo && !U.M.seen['boss' + R.map.boss]) { U.M.seen['boss' + R.map.boss] = 1; var e = D.ENEMIES[R.map.boss]; return bossIntro(e, render); } }
      render();
    }
  }
  function bossIntro(e, done) {
    var ov = document.createElement('div'); ov.className = 'center'; ov.style.cssText = 'position:fixed;z-index:72;background:rgba(6,4,3,.92)';
    ov.innerHTML = '<div class="h1" style="font-size:16px;color:#ff9b8f">BOSS</div><div class="evart" style="background-image:' + img(e.art) + ';aspect-ratio:1;width:min(60vw,240px)"></div><div class="h1" style="font-size:26px;color:#ffe2a0">' + esc(e.name) + '</div><div class="tag">' + e.hp[0] + ' HP. Watch its intents.</div><button class="btn pri glow" id="bi-go">Fight</button>';
    document.body.appendChild(ov); var mn = $('#main'); mn.inert = true; $('#bi-go', ov).onclick = function () { ov.remove(); mn.inert = false; done(); };
  }
  function flashPrompt(t) { var p = $('#prompt'); if (p) { p.textContent = t; } }

  // ---------- combat
  var TUT = [   // first fight: one lit action per step; each tap teaches one rule
    { card: 'bash', say: 'Shield Bash: 8 damage. Exposes the foe.' },
    { foe: 1, say: 'Tap the foe. Exposed foes take 50% more.' },
    { card: 'strike', say: 'Strike deals 6. Exposed makes it 9.' },
    { foe: 1, say: 'Hit it while it is Exposed.' },
    { end: 1, say: 'Out of energy. Foes now do their intent.' },
    { card: 'guard', say: 'The sword shows its attack. Guard blocks 5.' },
    { free: 1, say: 'Spend your Energy. Then end the turn.' }
  ];
  function tutOn() { return U.R && U.R.tut && U.R.screen === 'combat' && U.tutStep < TUT.length - 1; }
  function tutCardOk(c) {
    if (!tutOn()) return true; var st = TUT[U.tutStep], d = D.CARDS[c.id];
    if (st.card === 'bash') return /_bash$|_dart$|_kindle$|_sand$/.test(c.id);
    if (st.card === 'strike') return d.rar === 's' && d.type === 'atk' && !/_bash|_dart|_kindle/.test(c.id);
    if (st.card === 'guard') return d.type === 'skl' && d.rar === 's' && !/_sand/.test(c.id);
    return false;
  }
  function combat() {
    var R = U.R, C = R.c, H = D.HEROES[R.hero];
    topBar();
    var wide = innerWidth >= 1000, narrow = innerWidth < 700;   // phone: the Gone pile folds into Discard so the prompt keeps its width
    $('#main').innerHTML = '<div id="stage" data-board>' +
      '<div id="center"><div id="field"' + ((C.en.concat([C.pl]).some(function (x) { return x.st && Object.keys(x.st).some(function (k) { return x.st[k]; }); })) ? ' class="hasst"' : '') + '><div id="hero"' + (Object.keys(C.pl.st).filter(function (k) { return C.pl.st[k]; }).length > 2 ? ' class="many"' : '') + '><div class="pic" style="background-image:' + img(H.art) + '"></div><div class="nm">' + esc(H.name.split(' ')[0]) + '</div><div class="bar"><i style="width:' + (100 * R.hp / R.maxhp) + '%"></i><b>' + R.hp + '/' + R.maxhp + '</b></div>' + (C.pl.blk ? '<div class="blk" title="Block" aria-label="Block ' + C.pl.blk + '" data-engine="EDUI.R.c.pl.blk">' + C.pl.blk + '</div>' : '') + '<div class="sts">' + stsHTML(C.pl.st) + '</div></div>' +
      '<div id="foes"' + (C.en.length > 1 ? ' class="multi"' : '') + '>' + C.en.map(function (e, j) { return foeHTML(e, j); }).join('') + '</div>' + (wide ? '' : beltHTML()) + '</div>' +
      '<div id="dock"><div class="drow"><div class="gem' + (C.energy ? '' : ' zero') + '" id="energy" data-engine="EDUI.R.c.energy" aria-label="Energy ' + C.energy + '">' + C.energy + pipsHTML(C) + '</div><button class="pile" id="p-draw">Draw<b>' + C.draw.length + '</b></button><div id="prompt"></div><button class="pile" id="p-disc">Discard<b>' + C.disc.length + '</b>' + (C.exh.length && narrow ? '<i class="gone">+' + C.exh.length + ' gone</i>' : '') + '</button>' + (C.exh.length && !narrow ? '<button class="pile" id="p-exh">Gone<b>' + C.exh.length + '</b></button>' : '') + '<button class="endb" id="b-end">End turn</button></div><div id="hand"></div></div></div>' +
      '<div id="rpanel">' + (wide && beltHTML() ? '<div class="h1">Potions</div>' + beltHTML() : '') + (R.feats.relics ? '<div class="h1">Relics</div><div class="relgrid">' + R.relics.map(function (id) { return '<button class="relic" data-rel="' + id + '" aria-label="' + esc(D.RELICS[id].name) + '" style="background-image:' + img(D.RELICS[id].art) + '"></button>'; }).join('') + '</div>' : '') +
      (R.deck.some(function (c) { return c.et; }) ? '<div class="h1">Eternal cards</div><div class="etl">' + R.deck.filter(function (c) { return c.et; }).map(function (c) { return esc(D.CARDS[c.id].name) + (c.up ? '+' : ''); }).join('<br>') + '</div>' : '') +
      '<div class="h1">Deck</div><div class="loglines"><div>' + R.deck.length + ' cards. Exhausted ' + C.exh.length + '.</div></div><div class="h1">Last events</div><div class="loglines" id="loglines"></div></div></div>';
    if (wide) $('#loglines').innerHTML = U.log.slice(-8).reverse().map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('');
    $$('[data-rel]').forEach(function (e) { e.onclick = function () { var r = D.RELICS[e.dataset.rel]; win(r.name, '<div class="li"><div class="relic" style="background-image:' + img(r.art) + '"></div><div>' + esc(r.d) + '</div></div>'); }; });
    $('#p-draw').onclick = function () { deckWin(C.draw.slice().sort(function (a, b) { return a.id < b.id ? -1 : 1; }), 'Draw pile (' + C.draw.length + ')'); };
    $('#p-disc').onclick = function () {
      if (!(narrow && C.exh.length)) return deckWin(C.disc, 'Discard pile (' + C.disc.length + ')');
      var grid = function (l) { return '<div class="grid">' + l.map(function (c) { return cardHTML(c, ''); }).join('') + '</div>' + (l.length ? '' : '<p>Empty.</p>'); };
      win('Discard ' + C.disc.length + ' \u00b7 Gone ' + C.exh.length, grid(C.disc) + '<h3 class="h1" style="margin:14px 0 4px">Gone until this fight ends</h3>' + grid(C.exh));
    };
    var pe = $('#p-exh'); if (pe) pe.onclick = function () { deckWin(C.exh, 'Exhausted this fight (' + C.exh.length + ')'); };
    bindBelt();
    $$('.st[data-st]').forEach(function (e) { e.onclick = function (ev) { ev.stopPropagation(); statusWin(e.dataset.st, e.dataset.n); }; });
    $('#b-end').onclick = endTurn;
    $$('.foe').forEach(function (e) { e.onclick = function () { tapFoe(+e.dataset.j); }; });
    $('#hero').onclick = tapHero;
    $('#field').addEventListener('click', function (ev) { if (ev.target.id === 'field' || ev.target.id === 'foes') { if (U.sel != null && !needsT()) playSel(null); else { U.sel = null; layout(); } } });
    layout();
  }
  // Energy tokens ringed round the gem: full ones are what you can still spend this turn
  function pipsHTML(C) { var mx = Math.max(C.energyMax || 3, C.energy), h = ''; for (var i = 0; i < mx; i++) { var a = (-90 + (i - (mx - 1) / 2) * 34) * Math.PI / 180; h += '<i class="pip' + (i < C.energy ? ' on' : '') + '" style="left:calc(50% + ' + (Math.cos(a) * 50).toFixed(1) + '% - 6px);top:calc(50% + ' + (Math.sin(a) * 50).toFixed(1) + '% - 6px)"></i>'; } return h; }
  function stsHTML(st) { return Object.keys(st).filter(function (k) { return st[k]; }).map(function (k) { var s = D.STATUS[k] || { n: k, k: 'b' }; return '<span class="st ' + s.k + '" data-st="' + k + '" data-n="' + st[k] + '" title="' + esc(s.n + ': ' + s.d) + '" aria-label="' + esc(s.n + ' ' + st[k]) + '">' + stIcon(k) + '<span class="sn">' + esc(s.n) + ' </span>' + st[k] + '</span>'; }).join(''); }
  function foeHTML(e, j) {
    var E = D.ENEMIES[e.id], it = ED.intent(U.R, j);
    var ih = '';
    if (it) { var k = it.kinds; ih = '<div class="intent' + (it.a ? ' atk' : '') + '" title="' + esc(it.n) + '">' + (it.a ? IC.atk + '<span>' + it.a + (it.x > 1 ? 'x' + it.x : '') + '</span>' : '') + (k.indexOf('blk') >= 0 ? IC.blk + (it.a ? '' : '<span>' + it.b + '</span>') : '') + (k.indexOf('buf') >= 0 ? IC.buf : '') + (k.indexOf('dbf') >= 0 ? IC.dbf : '') + '</div>'; }
    else ih = '<div class="intent" style="visibility:hidden"></div>';
    return '<div class="foe' + (e.hp <= 0 ? ' dead' : '') + (Object.keys(e.st || {}).filter(function (k) { return e.st[k]; }).length > 2 ? ' many' : '') + '" data-j="' + j + '">' + ih + '<div class="pic" style="background-image:' + img(E.art) + '"></div><div class="nm">' + esc(E.name) + '</div><div class="bar"><i style="width:' + (100 * e.hp / e.max) + '%"></i><b data-engine="EDUI.R.c.en[' + j + '].hp">' + e.hp + '</b></div>' + (e.blk ? '<div class="blk" title="Block" aria-label="Block ' + e.blk + '">' + e.blk + '</div>' : '') + '<div class="sts">' + stsHTML(e.st) + '</div></div>';
  }
  function needsT() { var R = U.R; return U.sel != null && R.c.hand[U.sel] && ED.needsTarget(R.c.hand[U.sel]); }
  // place hand cards in a fan; mark playable/selected; targets glow; preview numbers
  function layout() {
    var R = U.R; if (!R || R.screen !== 'combat') return;
    var C = R.c, hand = $('#hand'); if (!hand) return;
    var W = hand.clientWidth, n = C.hand.length, gap = 8;
    var portrait = innerHeight > innerWidth && innerWidth < 700, wide = innerWidth >= 1000;
    var per = portrait ? (n <= 6 ? 3 : Math.ceil(n / 2)) : Math.max(n, 1), rows = portrait && n > 3 ? 2 : 1;
    var big = wide && innerWidth >= 1600 && innerHeight >= 900, maxW = big ? 200 : wide ? 168 : portrait ? 140 : 96, cw = Math.min(maxW, Math.floor((W - gap * (per - 1)) / per));
    var step = cw + gap; if (wide && cw < 150) { cw = 150; step = n > 1 ? (W - cw) / (n - 1) : cw; }  // PC: cards stay >= 150px, overlap a little in a big hand
    var ch = wide ? Math.round(Math.min(cw * 1.42, big ? 284 : 236)) : portrait ? Math.max(innerHeight < 620 ? 116 : 138, Math.min(innerHeight < 620 ? 124 : 162, Math.round(cw * 1.2))) : Math.round(cw * 1.42);
    hand.style.setProperty('--cw', cw + 'px'); hand.style.setProperty('--ch', ch + 'px');
    var fanRoom = portrait ? 8 : Math.round(Math.pow((per - 1) / 2, 2) * 3 + cw / 2 * Math.sin(2 * Math.PI / 180)) + 6;   // the arc dips the outer cards
    hand.style.height = (portrait ? 2 * ch + gap : ch) + 12 + fanRoom + 'px';
    var anyPlay = false, pend = C.pend;
    hand.innerHTML = C.hand.map(function (c, i) {
      if (pend) { var okc = ED.canChoose(R, i); return cardHTML(c, okc ? ' pickable' : ' no').replace('data-u=', 'data-i="' + i + '" data-u='); }
      var ok = ED.canPlay(R, i) && tutCardOk(c) && !U.busy; if (ok) anyPlay = true;
      return cardHTML(c, (ok ? ' playable' : ' no') + (U.sel === i ? ' sel' : '') + (/Innate|Retain|Fades/.test(ED.cardLines(c).join(' ')) ? ' kw' : '')).replace('data-u=', 'data-i="' + i + '" data-u=');
    }).join('');
    $$('.card', hand).forEach(function (e, i) {
      var row = Math.floor(i / per), col = i % per, inRow = Math.min(per, n - row * per);
      var x0 = Math.max(0, (W - ((inRow - 1) * step + cw)) / 2), sel = U.sel === i;
      // a held hand: cards fan along an arc (PC one arc, phone a gentle arc per row); the picked card stands straight and lifts
      var off = col - (inRow - 1) / 2, arc = portrait ? 0 : Math.min(1, 2 / Math.max(1, (inRow - 1) / 2)), rot = sel ? 0 : off * arc, dy = sel || portrait ? 0 : Math.round(off * off * 3);   // phone rows stay level so they never touch
      e.style.left = (x0 + col * step) + 'px'; e.style.top = (8 + row * (ch + gap) + dy - (sel ? 12 : 0)) + 'px'; e.style.zIndex = sel ? 30 : 10 + i;
      e.style.transform = rot ? 'rotate(' + rot.toFixed(1) + 'deg)' : ''; e.style.transformOrigin = '50% 100%';
      bindCard(e, i);
    });
    void rows;
    // targets and previews
    $$('.foe').forEach(function (e) { e.classList.remove('tgt'); var pv = $('.pv', e); if (pv) pv.remove(); });
    $('#hero').classList.remove('tgt'); var hp = $('#hero .pv'); if (hp) hp.remove();
    var st = tutOn() ? TUT[U.tutStep] : null;
    if (U.sel != null) {
      var c = C.hand[U.sel];
      if (ED.needsTarget(c)) $$('.foe').forEach(function (e) { var j = +e.dataset.j; if (C.en[j].hp > 0) e.classList.add('tgt'); });
      else $('#hero').classList.add('tgt');
      showPreview();
    }
    var end = $('#b-end'); end.classList.toggle('glow', !pend && !!((!anyPlay && U.sel == null && !U.busy) || (st && st.end))); end.disabled = !!(U.busy || pend || (st && !st.end));
    var p = $('#prompt');
    if (U.busy) p.textContent = 'Foes are acting';
    else if (st && (st.card || st.end || st.free) && U.sel == null) p.textContent = st.free ? 'Spend Energy, then end turn' : st.end ? 'End your turn' : 'Play the lit card';
    else if (pend) p.textContent = { disc: 'Pick a card to discard', exh: 'Pick a card to exhaust', up: 'Pick a card to upgrade' }[pend.op];
    else if (U.sel != null) p.textContent = needsT() ? (dragOn ? 'Drop it on a foe' : 'Tap a foe to play it') : 'Tap your hero to play it';
    else p.textContent = anyPlay ? 'Tap or drag a lit card' : 'No Energy left. End turn';
    tutBubble(); coach();
  }
  U.layout = layout;
  function showPreview() {
    var R = U.R, C = R.c, c = C.hand[U.sel]; if (!c) return;
    var targets = ED.needsTarget(c) ? C.en.map(function (e, j) { return e.hp > 0 ? j : -1; }).filter(function (j) { return j >= 0; }) : [null];
    if (ED.needsTarget(c)) targets.forEach(function (j) { var pr = ED.preview(R, U.sel, j), en = pr.en[j]; if (en.dmg > 0 || en.dead) $('.foe[data-j="' + j + '"]').insertAdjacentHTML('beforeend', '<div class="pv' + (en.dead ? ' kill' : '') + '">' + (en.dead ? 'KO' : '-' + en.dmg) + '</div>'); });
    else {
      var pr = ED.preview(R, U.sel, null);
      pr.en.forEach(function (en, j) { if (C.en[j].hp > 0 && (en.dmg > 0 || en.dead)) $('.foe[data-j="' + j + '"]').insertAdjacentHTML('beforeend', '<div class="pv' + (en.dead ? ' kill' : '') + '">' + (en.dead ? 'KO' : '-' + en.dmg) + '</div>'); });
      if (pr.blk > C.pl.blk) $('#hero').insertAdjacentHTML('beforeend', '<div class="pv blkp">+' + (pr.blk - C.pl.blk) + ' Block</div>');
      else if (pr.hp > R.hp) $('#hero').insertAdjacentHTML('beforeend', '<div class="pv blkp">+' + (pr.hp - R.hp) + ' HP</div>');
    }
  }
  // tap / drag
  var dragOn = false;
  function bindCard(e, i) {
    var sx = 0, sy = 0, down = false, moved = false;
    e.onpointerdown = function (ev) { if (U.busy) return; down = true; moved = false; sx = ev.clientX; sy = ev.clientY; try { e.setPointerCapture(ev.pointerId); } catch (x) { } };
    e.onpointermove = function (ev) {
      if (!down) return; var dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) > 14) { if (!canSel(i)) { down = false; return; } moved = true; dragOn = true; if (U.sel !== i) { U.sel = i; layout(); e = $('#hand .card[data-i="' + i + '"]'); } e.classList.add('drag'); bindCard(e, i); }
      if (moved) { var el = $('#hand .card[data-i="' + i + '"]'); if (el) { el.classList.add('drag'); el.style.transform = 'translate(' + dx + 'px,' + (dy + 34) + 'px) scale(1.05)'; } hoverAt(ev.clientX, ev.clientY); }
    };
    e.onpointerup = function (ev) {
      if (!down) return; down = false;
      if (moved) { dragOn = false; var t = dropTarget(ev.clientX, ev.clientY); if (t !== undefined) { playSel(t); return; } U.sel = null; layout(); return; }
      tapCard(i);
    };
    e.onpointercancel = function () { down = false; if (moved) { dragOn = false; U.sel = null; layout(); } };
  }
  function canSel(i) { var R = U.R, c = R.c.hand[i]; if (R.c.pend) return false; return c && ED.canPlay(R, i) && tutCardOk(c) && !U.busy; }
  function hoverAt() { }
  function dropTarget(x, y) {
    var el = document.elementFromPoint(x, y), f = el && el.closest && el.closest('.foe');
    if (needsT()) return f && !f.classList.contains('dead') ? +f.dataset.j : (U.R.c.en.filter(function (e) { return e.hp > 0; }).length === 1 && y < $('#dock').getBoundingClientRect().top ? U.R.c.en.findIndex(function (e) { return e.hp > 0; }) : undefined);
    return y < $('#dock').getBoundingClientRect().top ? null : undefined;
  }
  function tapCard(i) {
    if (U.busy) return;
    var R = U.R, c = R.c.hand[i];
    if (R.c.pend) { if (ED.choose(R, i)) { SFX.card(); var ev = R.ev; R.ev = []; after(ev, false); } return; }
    if (!canSel(i)) { var p = $('#prompt'); if (p && c) p.textContent = ED.unplayable(c) ? 'This card cannot be played' : (ED.costOf(c) > R.c.energy ? 'Not enough Energy' : 'Play the lit card first'); return; }
    if (U.sel === i) {
      var alive = R.c.en.filter(function (e) { return e.hp > 0; });
      if (!ED.needsTarget(c)) return playSel(null);
      if (alive.length === 1 && !tutOn()) return playSel(R.c.en.indexOf(alive[0]));
      U.sel = null; layout(); return;
    }
    U.sel = i; SFX.card(); if (tutOn() && TUT[U.tutStep].card) U.tutStep++;
    layout();
  }
  function tapFoe(j) { if (U.busy) return; if (U.sel != null && needsT() && U.R.c.en[j].hp > 0) playSel(j); else if (U.sel != null && !needsT()) playSel(null); else { var e = U.R.c.en[j], it = ED.intent(U.R, j); if (it) flashPrompt(D.ENEMIES[e.id].name + ': ' + it.n + (it.a ? ' for ' + it.a + (it.x > 1 ? ' x' + it.x : '') : '')); } }
  function tapHero() { if (U.busy) return; if (U.sel != null && !needsT()) playSel(null); }
  function playSel(j) {
    var R = U.R, i = U.sel; if (i == null) return;
    var c = R.c.hand[i], from = $('#hand .card[data-i="' + i + '"]'), fr = from ? from.getBoundingClientRect() : null;
    var to = j != null ? $('.foe[data-j="' + j + '"] .pic') : $('#hero .pic'), tr = to ? to.getBoundingClientRect() : null;
    if (!ED.playCard(R, i, j)) { U.sel = null; layout(); return; }
    U.sel = null; SFX.card();
    U.log.push('You play ' + D.CARDS[c.id].name + '.');
    if (tutOn() && TUT[U.tutStep].foe) U.tutStep++;
    if (tutOn() && TUT[U.tutStep].card === 'strike' && R.c && R.c.energy < 1) U.tutStep = 4;
    if (fr && tr && !U.turbo && !U.fast) { var g = from.cloneNode(true); g.className += ' fly'; g.style.left = fr.left + 'px'; g.style.top = fr.top + 'px'; g.style.transform = ''; document.body.appendChild(g); requestAnimationFrame(function () { g.style.transform = 'translate(' + (tr.left + tr.width / 2 - fr.left - fr.width / 2) + 'px,' + (tr.top + tr.height / 2 - fr.top - fr.height / 2) + 'px) scale(.4)'; g.style.opacity = '0.2'; }); setTimeout(function () { g.remove(); }, 240); }
    var evs = R.ev; R.ev = [];
    after(evs, false);
  }
  // after any engine step: redraw, then float numbers and flashes over the new frame
  function after(evs, enemyPhase) {
    var R = U.R;
    if (R.screen !== 'combat') {
      var won = R.screen === 'reward' || R.screen === 'victory' || (R.screen === 'map' && R.c == null);
      if (R.c && R.c.kind) logEvents(evs);
      floats(evs);
      if (R.tut && won) { U.M.tut = 1; R.tut = false; ['energy', 'play', 'intent', 'block', 'endturn', 'status'].forEach(function (k) { U.M.seen['co_' + k] = 1; }); }
      setTimeout(function () { if (R.screen === 'reward' || R.screen === 'victory') SFX.win(); if (R.screen === 'over') SFX.lose(); render(); }, U.turbo ? 0 : 420);
      return;
    }
    combat(); floats(evs); logEvents(evs);
  }
  function logEvents(evs) { evs.forEach(function (e) { if (e.k === 'enemy') { var en = U.R.c && U.R.c.en[e.j]; if (en) U.log.push(D.ENEMIES[en.id].name + ' uses ' + e.n + '.'); } if (e.k === 'die') { var x = U.R.c && U.R.c.en[+e.who.slice(1)]; if (x) U.log.push(D.ENEMIES[x.id].name + ' is beaten.'); } }); }
  function whoEl(w) { return w === 'p' ? $('#hero') : $('.foe[data-j="' + w.slice(1) + '"]'); }
  function floats(evs, el0) {
    if (U.turbo) return;
    var off = {};
    evs.forEach(function (e) {
      var el = e.who ? whoEl(e.who) : null; if (!el) return;
      var r = el.getBoundingClientRect(), k = e.who, o = off[k] = (off[k] || 0) + 1;
      var t = null, cls = '';
      if (e.k === 'dmg') { if (e.n > 0) { t = '-' + e.n; cls = 'dmg'; SFX.hit(); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); if (e.n >= 15 || e.who === 'p') { $('#main').classList.remove('shake'); void $('#main').offsetWidth; $('#main').classList.add('shake'); } } else if (e.b) { t = 'Blocked'; cls = 'blk'; SFX.blk(); } }
      else if (e.k === 'blk') { t = '+' + e.n; cls = 'blk'; SFX.blk(); }
      else if (e.k === 'heal') { t = '+' + e.n; cls = 'heal'; SFX.heal(); }
      else if (e.k === 'st') { var s = D.STATUS[e.s]; t = (e.n > 0 ? '+' : '') + e.n + ' ' + (s ? s.n : e.s); cls = 'st'; }
      if (!t) return;
      var f = document.createElement('div'); f.className = 'float ' + cls; f.textContent = t;
      f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height * 0.3 + (o - 1) * 22) + 'px'; f.style.animationDelay = ((o - 1) * 0.07) + 's';
      document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1000);
    });
  }
  async function endTurn() {
    var R = U.R; if (U.busy || R.screen !== 'combat') return;
    if (tutOn() && !TUT[U.tutStep].end && !TUT[U.tutStep].free) return;
    U.sel = null; U.busy = true; layout();
    var hp0 = R.hp; ED.endTurn(R);
    var evs = R.ev; R.ev = [];
    // play the enemy phase one foe at a time
    var chunks = [], cur = [];
    evs.forEach(function (e) { if (e.k === 'enemy' && cur.length) { chunks.push(cur); cur = []; } cur.push(e); if (e.k === 'turn') { chunks.push(cur); cur = []; } });
    if (cur.length) chunks.push(cur);
    for (var q = 0; q < chunks.length; q++) {
      var ch = chunks[q], en = ch.filter(function (e) { return e.k === 'enemy'; })[0];
      if (en && !U.turbo) { var fe = $('.foe[data-j="' + en.j + '"]'); if (fe) { fe.classList.remove('lunge'); void fe.offsetWidth; fe.classList.add('lunge'); } await wait(160); }
      if (R.screen !== 'combat') break;
      floats(ch); logEvents(ch);
      if (!U.turbo) await wait(en ? 240 : 80);
    }
    U.busy = false; SFX.turn();
    if (R.tut && U.tutStep === 4) U.tutStep = 5;
    if (R.screen !== 'combat') { after([], true); return; }
    combat();
    void hp0;
  }
  U.endTurn = endTurn;
  function drain() { U.R.ev = []; }
  // tutorial bubble beside the lit target (never covering it)
  function tutBubble() {
    var old = $('.bub'); if (old) old.remove();
    if (!tutOn() || U.busy) return;
    var st = TUT[U.tutStep], target = null;
    if (st.card) target = $$('#hand .card.playable')[0];
    else if (st.foe) target = $$('.foe.tgt')[0] || $$('.foe')[0];
    else if (st.end) target = $('#b-end');
    else if (st.free) return;
    if (!target) return;
    placeBubble(target, '', st.say, '');
  }

  // ---------- coach: every rule in D.RULES, shown once beside its target the first time it matters (no extra taps: your next real tap marks it learned)
  var COACH = [
    ['energy', 'combat', '#energy'], ['play', 'combat', '#hand .card.playable'], ['intent', 'combat', '.foe .intent'],
    ['block', 'combat', '#hand .card.t-skl.playable', function (R) { return R.c.en.some(function (e, j) { var it = ED.intent(R, j); return it && it.a; }); }],
    ['endturn', 'combat', '#b-end.glow'], ['draw', 'combat', '#p-draw', function (R) { return R.c.turn >= 2; }],
    ['shuffle', 'combat', '#p-draw', function (R) { return R.c.draw.length <= 2 && R.c.disc.length > 0; }],
    ['types', 'combat', '#hand .card.t-pow, #hand .card.t-skl', function (R) { return R.c.turn >= 2; }], ['exhaust', 'combat', '#p-exh, #p-disc .gone'], ['power', 'combat', '#hand .card.t-pow'],
    ['status', 'combat', '.st[data-st]'], ['choose', 'combat', '#hand .card.pickable', function (R) { return !!R.c.pend; }], ['keywords', 'combat', '#hand .card.kw'],
    ['hand', 'combat', '#hand', function (R) { return R.c.hand.length >= 9; }],
    ['reward', 'reward', '.cards .card'], ['gold', 'reward', '#r-gold'], ['bless', 'bless', '.bless-opt'],
    ['map', 'map', '.node.can'], ['rooms', 'map', '.node[data-t="rest"], .node[data-t="shop"], .node[data-t="event"], .node[data-t="treasure"]'], ['elite', 'map', '.node[data-t="elite"]'],
    ['boss', 'map', '.node.boss', function () { return !!U.M.seen.co_map; }], ['hp', 'map', '#t-hp', function (R) { return R.hp < R.maxhp; }],
    ['potion', 'any', '#belt .pot.full'], ['relic', 'map', '#b-relics, #b-deck', function (R) { return R.relics.length > 0; }],
    ['rest', 'rest', '#rs-heal'], ['upgrade', 'any', '#rs-up, .card.up'], ['shop', 'shop', '[data-sc]'], ['event', 'event', '[data-o]'],
    ['eternal', 'end', '#et-slot .card'], ['embers', 'title', '#lvl', function () { return U.M.runs > 0; }], ['ascension', 'title', '[data-a]']
  ];
  U.COACH = COACH;
  function coachVis(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; }
  function coach() {
    var old = $('.bub.coach'); if (old) old.remove(); U.coachId = null;
    if ((U.turbo && !U.coachOn) || tutOn() || $('#win.on') || document.body.classList.contains('gxse-open')) return;
    var R = U.R, scr = !R ? 'title' : (R.screen === 'over' || R.screen === 'victory') ? 'end' : R.screen, seen = U.M.seen;
    var RULE = {}; D.RULES.forEach(function (r) { RULE[r[0]] = r; });
    for (var i = 0; i < COACH.length; i++) {
      var c = COACH[i]; if (seen['co_' + c[0]]) continue;
      if (c[1] !== 'any' && c[1] !== scr) continue;
      if (c[1] === 'any' && !R) continue;
      try { if (c[3] && !c[3](R)) continue; } catch (e) { continue; }
      var ts = $$(c[2]).filter(coachVis); if (!ts.length) continue;
      U.coachId = c[0]; var bb = null, pl = $('#prompt');
      for (var ti = 0; ti < ts.length; ti++) { if (bb) bb.remove(); bb = placeBubble(ts[ti], RULE[c[0]][1], RULE[c[0]][2], 'coach'); if (!bb.covers) break; }   // the first matching target with a free spot
      if (bb.covers && ts.length > 1) { bb.remove(); bb = placeBubble(ts[0], RULE[c[0]][1], RULE[c[0]][2], 'coach'); }
      if (bb.covers && pl && coachVis(pl) && !pl.closest('.drow') && pl.parentElement.clientWidth >= 250) { bb.remove(); pl.textContent = RULE[c[0]][1] + ': ' + RULE[c[0]][2]; pl.classList.add('coachline'); }   // no free spot: the rule goes on the one prompt line instead
      else if (bb.covers) { bb.remove(); U.coachId = null; continue; }   // still no free spot: teach it later, when it fits
      return;
    }
  }
  U.coach = coach;
  document.addEventListener('pointerup', function () { if (U.coachId) { U.M.seen['co_' + U.coachId] = 1; U.coachId = null; save(); setTimeout(function () { if (!$('.bub.coach')) coach(); }, 60); } }, true);
  // a bubble beside its target, arrow touching it, never covering it
  function placeBubble(target, head, text, cls) {
    var r = target.getBoundingClientRect(), b = document.createElement('div'); b.className = 'bub ' + (cls || ''); b.setAttribute('data-help', '1');
    b.innerHTML = (head ? '<b>' + esc(head) + '</b>' : '') + esc(text); document.body.appendChild(b);
    var bw = b.offsetWidth, bh = b.offsetHeight, W = innerWidth, H = innerHeight, cx = Math.max(8, Math.min(W - bw - 8, r.left + r.width / 2 - bw / 2)), cy = Math.max(8, Math.min(H - bh - 8, r.top + r.height / 2 - bh / 2));
    // candidates: above, below, right, left; keep the one that fits and covers the fewest other tappable things (the choices stay visible)
    var cand = [{ k: 'up', x: cx, y: r.top - bh - 12, ok: r.top > bh + 20 }, { k: 'down', x: cx, y: r.bottom + 12, ok: H - r.bottom > bh + 20 }];
    // beside the target: a narrower bubble is fine when the side has at least 170px
    [['right', W - r.right - 20], ['left', r.left - 20]].forEach(function (sd) {
      var w = Math.min(bw, sd[1]); if (w < 170) return;
      b.style.maxWidth = w + 'px'; var w2 = b.offsetWidth, h2 = b.offsetHeight; b.style.maxWidth = '';
      if (w2 > sd[1]) return;
      cand.push({ k: sd[0], x: sd[0] === 'right' ? r.right + 12 : r.left - w2 - 12, y: Math.max(8, Math.min(H - h2 - 8, r.top + r.height / 2 - h2 / 2)), ok: h2 < H - 16, mw: w, bw: w2, bh: h2 });
    });
    var CHOICE = '.card.playable, .card.pickable, .node.can, .foe.tgt, #hero.tgt, .chip.glow, .glow, .btn.pri, [data-o], [data-b], #r-skip, #pk-skip';
    var taps = $$('button, .card, .chip, .node.can, .foe, #hero, #prompt').filter(function (e) { return e !== target && !target.contains(e) && (!e.contains(target) || e.matches(CHOICE)) && coachVis(e) && !e.closest('#win'); }).map(function (e) { var q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, w: e.matches(CHOICE) ? 100 : 1 }; });
    var cover = function (c) { var cw = c.bw || bw, chh = c.bh || bh, n = 0; taps.forEach(function (t) { if (Math.min(t.r, c.x + cw + 6) - Math.max(t.l, c.x - 6) > 0 && Math.min(t.b, c.y + chh + 6) - Math.max(t.t, c.y - 6) > 0) n += t.w; }); return n; };
    var best = null; cand.forEach(function (c, i) { if (!c.ok) return; c.cv = cover(c); c.n = c.cv * 10 + i; if (!best || c.n < best.n) best = c; });
    if (!best) best = { k: r.right + bw + 16 < W ? 'right' : 'left', x: r.right + bw + 16 < W ? r.right + 12 : Math.max(8, r.left - bw - 12), y: cy, cv: 100 };
    if (best.mw) b.style.maxWidth = best.mw + 'px';
    b.classList.add(best.k); b.style.left = best.x + 'px'; b.style.top = best.y + 'px';
    if (best.k === 'up' || best.k === 'down') b.style.setProperty('--ax', Math.max(14, Math.min(bw - 14, r.left + r.width / 2 - best.x)) + 'px');
    b.covers = (best.cv || 0) >= 100;   // every spot hides a choice
    return b;
  }


  // ---------- reward
  function reward() {
    var R = U.R, rw = R.reward, k = rw.kind;
    if (rw.boss) {
      $('#main').innerHTML = '<div class="scr"><div class="center"><div class="h1" style="font-size:26px;color:#ffe2a0">Boss beaten!</div><div id="prompt" style="font-size:16px">Take one boss relic</div>' +
        rw.boss.map(function (id, i) { var r = D.RELICS[id]; return '<button class="chip glow opt" data-br="' + i + '"><span class="pic" style="background-image:' + img(r.art) + '"></span><span><b>' + esc(r.name) + '</b><br>' + esc(r.d) + '</span></button>'; }).join('') + '<button class="btn" id="br-skip">Take none</button></div></div>';
      $$('[data-br]').forEach(function (e) { e.onclick = function () { ED.takeBossRelic(R, +e.dataset.br); SFX.buy(); drain(); render(); }; });
      $('#br-skip').onclick = function () { rw.boss = null; render(); };
      return;
    }
    var head = k === 'treasure' ? 'A chest!' : k === 'b' ? 'Boss beaten!' : k === 'e' ? 'Elite beaten!' : 'Fight won!';
    $('#main').innerHTML = '<div class="scr"><div class="center"><div class="h1" style="font-size:26px;color:#ffe2a0">' + head + '</div>' +
      '<div class="row">' + (rw.gold ? '<button class="chip glow" id="r-gold"><span class="pic" style="background-image:' + img('sa-icon-coin') + '"></span>+' + rw.gold + ' gold</button>' : '') +
      (rw.potion ? '<button class="chip glow" id="r-pot"><span class="pic" style="background-image:' + img(D.POTIONS[rw.potion].art) + '"></span>' + esc(D.POTIONS[rw.potion].name) + (R.potions.indexOf(null) < 0 ? ' (belt full)' : '') + '</button>' : '') +
      (rw.relic ? '<button class="chip glow" id="r-relic"><span class="pic" style="background-image:' + img(D.RELICS[rw.relic].art) + '"></span>' + esc(D.RELICS[rw.relic].name) + ': ' + esc(D.RELICS[rw.relic].d) + '</button>' : '') + '</div>' +
      (rw.cards ? '<div id="prompt" style="font-size:16px">Take one card for your deck</div><div class="cards">' + rw.cards.map(function (c, i) { return cardHTML({ id: c.id, up: c.up, u: 'r' + i }, ' pickable').replace('data-u=', 'data-i="' + i + '" data-u='); }).join('') + '</div><button class="btn" id="r-skip">Skip card</button>' : '<button class="btn pri glow" id="r-skip">Continue</button>') + '</div></div>';
    var g = $('#r-gold'); if (g) g.onclick = function () { ED.takeGold(R); SFX.buy(); drain(); reward(); topBar(); };
    var rp = $('#r-pot'); if (rp) rp.onclick = function () { if (ED.takePotion(R)) { SFX.buy(); drain(); reward(); } else win('Potion belt full', '<p>Drink or discard a potion first (tap it in the belt).</p>' + beltHTML()); bindBelt(); };
    var rl = $('#r-relic'); if (rl) rl.onclick = function () { ED.takeRelic(R); SFX.buy(); drain(); reward(); topBar(); };
    $$('.cards .card').forEach(function (e) { e.onclick = function () { ED.pickCard(R, +e.dataset.i); SFX.card(); drain(); afterNodeUI(); }; });
    $('#r-skip').onclick = function () { ED.pickCard(R, -1); drain(); afterNodeUI(); };
  }
  function afterNodeUI() {
    var R = U.R;
    if (R.screen === 'map' && R.floor === 0 && R.act > 1 && !U.M.seen['act' + R.act]) {
      U.M.seen['act' + R.act] = 1;
      var lines = R.act === 2 ? [['morwen', 'Below the cellar lie the Drowned Stacks.'], ['archivist', 'You tore one page from me. I have thousands.']] : [['morwen', 'The Archive. The Archivist waits at the top.'], ['archivist', 'Come, then. I will write your ending.']];
      return scene(lines, render);
    }
    render();
  }

  // ---------- rest
  function rest() {
    var R = U.R, heal = ED.restHeal(R), canUp = R.feats.upgrades && R.deck.some(ED.canUpgrade);
    $('#main').innerHTML = '<div class="scr"><div class="center"><div class="who panel"><div class="pic" style="background-image:' + img('dk-camp-wrenna') + '"></div><div><div class="h1" style="color:#ffe2a0">Wrenna\'s camp</div><div class="say">Sit by the fire, or sharpen a card.</div></div></div>' +
      '<div class="row">' + (ED.relicPassive(R, 'norest') ? '<button class="btn" id="rs-heal" disabled>Sand Glass: no healing</button>' : '<button class="btn pri glow" id="rs-heal">Rest: heal ' + heal + '</button>') + (canUp ? '<button class="btn pri" id="rs-up">Upgrade a card</button>' : '') + '</div></div></div>';
    $('#rs-heal').onclick = function () { ED.rest(R, 'heal'); SFX.heal(); drain(); render(); };
    var u = $('#rs-up'); if (u) u.onclick = function () { deckWin(R.deck.map(function (c) { return ED.canUpgrade(c) ? { u: c.u, id: c.id, up: 1, et: c.et } : c; }), 'Upgrade which card? (shown upgraded)', function (i) { closeWin(); ED.rest(R, 'up', i); drain(); render(); }, function (c) { return ED.canUpgrade(R.deck.filter(function (x) { return x.u === c.u; })[0]); }); };
  }
  // ---------- shop
  function shop() {
    var R = U.R, S = R.shop;
    $('#main').innerHTML = '<div class="scr"><div class="center" style="justify-content:flex-start"><div class="who"><div class="pic" style="background-image:' + img('dk-camp-pip') + '"></div><div><div class="h1" style="color:#ffe2a0">Pip\'s shop</div><div class="say">Tap to buy. Gold: ' + R.gold + '</div></div></div>' +
      '<div class="cards">' + S.cards.map(function (c, i) { return '<div class="' + (c.sold ? 'sold' : '') + '">' + cardHTML({ id: c.id, up: 0, u: 's' + i }, !c.sold && R.gold >= c.cost ? ' pickable' : ' no').replace('data-u=', 'data-sc="' + i + '" data-u=') + '<div class="price' + (R.gold >= c.cost ? '' : ' no') + '">' + c.cost + ' gold</div></div>'; }).join('') + '</div>' +
      '<div class="row">' + S.relics.map(function (r, i) { var d = D.RELICS[r.id]; return '<button class="chip' + (r.sold ? ' sold' : R.gold >= r.cost ? ' glow' : '') + '" data-sr="' + i + '"><span class="pic" style="background-image:' + img(d.art) + '"></span>' + esc(d.name) + ' &middot; ' + r.cost + 'g</button>'; }).join('') +
      (S.potions || []).map(function (q, i) { var P = D.POTIONS[q.id]; return '<button class="chip' + (q.sold ? ' sold' : R.gold >= q.cost ? ' glow' : '') + '" data-sp="' + i + '"><span class="pic" style="background-image:' + img(P.art) + '"></span>' + esc(P.name) + ' &middot; ' + q.cost + 'g</button>'; }).join('') +
      '<button class="chip' + (S.removed ? ' sold' : '') + '" id="s-rem"><span class="pic" style="background-image:' + img('dk-shinhammer') + '"></span>Remove a card &middot; ' + S.remove + 'g</button></div>' +
      '<button class="btn pri glow" id="s-leave">Leave shop</button></div></div>';
    $$('[data-sc]').forEach(function (e) { e.onclick = function () { if (ED.buy(R, 'card', +e.dataset.sc)) { SFX.buy(); drain(); topBar(); shop(); } }; });
    $$('[data-sr]').forEach(function (e) { e.onclick = function () { if (ED.buy(R, 'relic', +e.dataset.sr)) { SFX.buy(); drain(); topBar(); shop(); } else win(D.RELICS[S.relics[+e.dataset.sr].id].name, esc(D.RELICS[S.relics[+e.dataset.sr].id].d) + '<p>Not enough gold.</p>'); }; });
    $$('[data-sp]').forEach(function (e) { e.onclick = function () { var q = S.potions[+e.dataset.sp]; if (ED.buy(R, 'potion', +e.dataset.sp)) { SFX.buy(); drain(); topBar(); shop(); } else win(D.POTIONS[q.id].name, esc(D.POTIONS[q.id].d) + '<p>' + (R.potions.indexOf(null) < 0 ? 'Your potion belt is full.' : 'Not enough gold.') + '</p>'); }; });
    $('#s-rem').onclick = function () { if (S.removed || R.gold < S.remove) return; deckWin(R.deck, 'Remove which card?', function (i) { closeWin(); ED.buy(R, 'remove', 0, i); SFX.buy(); drain(); topBar(); shop(); }); };
    $('#s-leave').onclick = function () { ED.leaveShop(R); drain(); render(); };
  }
  // ---------- event
  // one line of consequences per event option, from the same ops the engine runs (good in green, bad in red)
  function evConseq(ops) {
    var out = [], up = 0;
    String(ops || '').split(';').filter(Boolean).forEach(function (x) {
      var p = x.trim().split(' '), k = p[0], a = p[1], n = +a;
      if (k === 'gold') out.push(n > 0 ? ['g', '+' + n + ' gold'] : ['b', n + ' gold']);
      else if (k === 'hp') out.push(n > 0 ? ['g', 'Heal ' + n] : ['b', 'Lose ' + (-n) + ' HP']);
      else if (k === 'maxhp') out.push(['g', '+' + n + ' Max HP']);
      else if (k === 'relic') out.push(['g', 'Gain a relic']);
      else if (k === 'card') out.push(['g', a === 'rare' ? 'Gain a rare card' : 'Gain a random card']);
      else if (k === 'curse') out.push(['b', 'Curse: ' + (D.CARDS[a] ? D.CARDS[a].name : a)]);
      else if (k === 'uncurse') out.push(['g', 'Remove a curse']);
      else if (k === 'potion') out.push(['g', 'Gain a potion']);
      else if (k === 'gamble') out.push(['n', 'Coin flip: win or lose ' + n + ' gold']);
      else if (k === 'remove') out.push(['g', 'Remove a card']);
      else if (k === 'dupe') out.push(['g', 'Copy a card']);
      else if (k === 'upgrade') up++;
    });
    if (up) out.unshift(['g', up > 1 ? 'Upgrade ' + up + ' cards' : 'Upgrade a card']);
    if (!out.length) out.push(['n', 'Nothing happens']);
    return out.map(function (o) { return '<span class="cq ' + o[0] + '">' + esc(o[1]) + '</span>'; }).join('<span class="cq n"> &middot; </span>');
  }
  function eventScr() {
    var R = U.R, ev = D.EVENTS.filter(function (e) { return e.id === R.event; })[0], c = D.CAST[ev.who];
    $('#main').innerHTML = '<div class="scr" id="event"><div class="center"><div class="evart big" style="background-image:' + img(ev.art) + '"><div class="evtitle h1">' + esc(ev.title) + '</div></div>' +
      '<div class="who"><div class="pic" style="background-image:' + img(c.art) + ';width:64px;height:64px"></div><div class="say">' + esc(ev.text) + '</div></div>' +
      ev.opts.map(function (o, i) { var ok = !o.need || R.gold >= o.need; return '<button class="btn opt evopt" data-o="' + i + '"' + (ok ? '' : ' disabled') + '><span class="ot">' + esc(o.t) + '</span><span class="oc">' + (ok ? evConseq(o.ops) : '<span class="cq b">Needs ' + o.need + ' gold</span>') + '</span></button>'; }).join('') + '</div></div>';
    $$('[data-o]').forEach(function (e) { e.onclick = function () { ED.eventOpt(R, +e.dataset.o); drain(); render(); }; });
  }
  function pickScr() {
    var R = U.R, op = R.pend.op, t = { remove: 'Remove which card?', upgrade: 'Upgrade which card?', dupe: 'Copy which card?' }[op];
    $('#main').innerHTML = '<div class="scr"><div class="center"><div class="h1" style="font-size:22px;color:#ffe2a0">' + t + '</div><div class="grid" id="pk">' + R.deck.map(function (c, i) { var ok = ED.pickable(R, c); return cardHTML(c, ok ? ' pickable' : ' no').replace('data-u=', 'data-i="' + i + '" data-u='); }).join('') + '</div><button class="btn" id="pk-skip">Skip</button></div></div>';
    $$('#pk .card').forEach(function (e) { e.onclick = function () { if (ED.pickDeck(R, +e.dataset.i)) { drain(); render(); } }; });
    $('#pk-skip').onclick = function () { ED.pickDeck(R, -1); drain(); render(); };
  }

  // ---------- run end: keep one card forever, then the shared stage card (shell/gx-stage-end.js)
  function stageEnd() {
    var R = U.R, won = R.screen === 'victory', stars = ED.stars(R);
    if (U.etPick == null || U.etRun !== R.seed) { U.etRun = R.seed; U.etPick = EDBOT.eternalPick(R); }
    var c = R.deck[U.etPick];
    $('#main').innerHTML = '<div class="scr"><div class="center"><div class="stage panel" id="stage-end">' +
      '<div class="h1" style="font-size:30px;color:' + (won ? '#ffe2a0' : '#ff9b8f') + '">' + (won ? 'The loop is broken!' : 'The loop resets') + '</div>' +
      '<div class="stars">' + [0, 1, 2].map(function (i) { return i < stars ? IC.star : IC.staroff; }).join('') + '</div>' +
      '<div style="font-size:16px">Act ' + R.act + ', floor ' + R.floor + '. ' + R.stats.kills + ' foes beaten.</div>' +
      '<div class="tag">One card stays in your deck forever. Tap it to change.</div>' +
      '<div id="et-slot">' + (c ? cardHTML(c, ' inline pickable') : '<i>No card to keep.</i>') + '</div>' +
      '<button class="btn pri glow" id="b-keep">' + (c ? 'Keep it forever' : 'Continue') + '</button></div></div></div>';
    var slot = $('#et-slot .card'); if (slot) slot.onclick = function () { var ch = ED.eternalChoices(R); deckWin(ch.map(function (i) { return R.deck[i]; }), 'Keep which card forever?', function (k) { U.etPick = ch[k]; closeWin(); stageEnd(); }); };
    $('#b-keep').onclick = function () {
      var res = ED.finishRun(U.M, R, U.etPick); U.etPick = null;
      var chap = window.GXC && GXC.active && GXC.active();
      U.R = null; lsSet('ed-run', null); save();
      var unl = res.newUnlocks.map(function (u) { return u.t; }).concat(res.ach.map(function (x) { var y = D.ACH.filter(function (z) { return z.id === x; })[0]; return 'Achievement: ' + y.n; }));
      var next = function () { if (chap) { try { GXC.finish({ R: R }); } catch (e) { } } newRun({ hero: R.hero, asc: R.asc }); };
      var home = function () { if (chap) { try { GXC.finish({ R: R }); } catch (e) { } } render(); };
      if (!window.GXSE) { home(); return; }
      var M = U.M, kept = c ? D.CARDS[c.id].name + (c.up ? '+' : '') : '';
      GXSE.result({ won: won, noun: 'Run', title: won ? 'The loop is broken!' : 'The loop resets', kicker: D.HEROES[R.hero].name, art: 'media/dk-table-vault-stone.webp', theme: { acc: '#e8b64c' },
        stars: GXSE.rows([{ text: 'Finished a run', how: 'Finish a run' }, { text: 'Beat a boss', how: 'Beat an act boss' }, { text: 'Won with over half HP', how: 'Win the run with more than half your HP' }], [true, R.stats.bosses > 0, won && R.hp * 2 > R.maxhp]),
        score: 'Act ' + R.act + ', floor ' + R.floor + '. ' + R.stats.kills + ' foes beaten.' + (kept ? ' Kept forever: ' + kept + '.' : ''),
        reward: [{ n: res.embers, label: 'Embers' }], extra: unl.length ? 'New: ' + unl.join('. ') : '',
        progress: { label: 'Acts', i: R.act - 1, nodes: [1, 2, 3].map(function (a) { return { label: String(a), state: a < R.act || (won && a === R.act) ? 'done' : a === R.act ? 'cur' : a <= M.actsOpen ? 'open' : 'lock' }; }) },
        next: { id: 'run' }, nextLabel: 'Next run', onNext: next, onReplay: next, onRetry: next, mapLabel: 'Title screen', onMap: home,
        hint: won ? '' : 'Rest when HP is low and skip weak cards: a thin deck draws its best cards.' });
      if (!chap) render();
    };
  }

  // ---------- campaign (story chapters: shared gx-campaign kit)
  function initCampaign() {
    if (!window.GXC || !window.CAMPAIGN) return;
    try {
      GXC.init({ game: 'eternal-decks', data: window.CAMPAIGN,
        startChapter: function (def) { var s = def.setup || {}; newRun({ acts: s.acts || 1, asc: s.asc || 0, hero: s.hero && ED.heroes(U.M).indexOf(s.hero) >= 0 ? s.hero : U.hero }); },
        isWon: function (G) { return G && G.R && G.R.result === 'won'; },
        metrics: function (G) { var R = G && G.R; return { won: !!(R && R.result === 'won'), score: R ? R.stats.kills : 0, margin: R ? R.hp : 0, rounds: R ? R.stats.turns : 0 }; },
        portrait: function (who) { var c = D.CAST[who]; return c ? 'media/' + c.art + '.webp' : null; },
        onExit: function () { render(); } });
    } catch (e) { }
  }

  // ---------- boot
  function boot() {
    U.M = lsGet('ed-meta') || ED.newMeta();
    U.M.actsOpen = 3;   // older saves: every run is three acts now
    var o = lsGet('ed-opts'); if (o) { U.fast = !!o.fast; U.sound = o.sound !== false; U.music = o.music !== false; }
    document.body.innerHTML = '<div id="app"><div id="top"></div><div id="main"></div></div><div id="win"></div>';
    initCampaign();
    render();
    addEventListener('resize', function () { if (U.R && U.R.screen === 'combat') combat(); else if (U.R && U.R.screen === 'map') mapScr(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') closeWin(); if (e.key === 'e' && U.R && U.R.screen === 'combat') endTurn(); });
    window.EDREADY = true;
  }
  U.boot = boot;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
