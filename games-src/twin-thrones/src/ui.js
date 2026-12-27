// Twin Thrones UI: title, draft, pyramid, cities, military track, tokens, animations, result. All pictures go through TTA slots. (FLAG: none)
var TT_TEST = {};
(function () {
  var E = TT.E, AI = TT.AI, BY = TT.BYID;
  var U = { hintsOn: (function () { try { return localStorage.getItem('tt_hints') !== '0'; } catch (e) { return true; } })(), G: null, mode: 'cpu', lvl: (function () { try { return localStorage.getItem('tt_lvl') || 'easy'; } catch (e) { return 'easy'; } })(), /* W492: a first game is Easy; your pick is remembered */ ai: [false, true], busy: false, sel: null, seq: 0, logs: [], aiTimer: 0, rest: null, restT: 0, marks: [], lastRival: [], replay: null, rivalRun: 0, skipTo: false };
  var COLN = { brown: 'Raw', grey: 'Goods', blue: 'Civic', green: 'Science', yellow: 'Trade', red: 'War', purple: 'Guild' };
  var RS = { wood: 'W', clay: 'C', stone: 'S', glass: 'G', papyrus: 'P' };
  var AGE = ['', 'I', 'II', 'III'];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function slot(stem, cls) { return '<i class="art' + (cls ? ' ' + cls : '') + '" data-s="' + stem + '"></i>'; }
  function fillArt(root) { root.querySelectorAll('.art[data-s]').forEach(function (el) { TTA.fill(el, el.dataset.s); }); }
  function bgSlot(el, stem) { var u = TTA.url(stem); if (u && el) { el.style.backgroundImage = 'url("' + u + '")'; } }
  function delay() { return typeof window.AIDELAY === 'number' ? window.AIDELAY : 850; }
  function stg() { return U.first ? U.first.stage : 0; }   // first game (first-ui.js): the stage, 1 to 4, else 0
  function tell(c) {   // the first game: which card the link comes from, and guilds in fewer words
    var t = describe(c); if (!stg()) return t;
    if (c.guild && c.guild.coin && !c.guild.per3 && c.guild.cols[0] !== 'wonder') return '1 point and 1 coin per ' + colList(c.guild.cols) + ' card in the city that has more';
    return t.length > 64 ? t.replace(/, free if you own a chain symbol/, '') : t.replace('a chain symbol', TT.CARDS.filter(function (x) { return x.gives === c.from; }).map(function (x) { return x.nm; })[0] || 'its card'); }
  function legal(G) { return E.validMoves(G); }
  function isAI(p) { return U.mode === 'watch' ? true : U.mode === 'cpu' ? p === 1 : false; }
  function name(p) { return U.mode === 'cpu' ? (p === 0 ? 'You' : (U.rivalName || (U.camp ? U.camp.opponent.short || U.camp.opponent.name : 'Rival'))) : U.mode === 'two' ? 'Player ' + (p + 1) : (p === 0 ? 'Gold' : 'Teal') + ' (' + U.lvl + ')'; }
  // FIXED2: every line the player has to read during play is 8 words or fewer (counted like phone-check: words of 2+ letters)
  function wc(t) { return String(t || '').replace(/[^a-zA-Z0-9'\u2019]+/g, ' ').trim().split(' ').filter(function (w) { return /[a-z][a-z]/i.test(w); }).length; }
  function short8(t) {
    t = String(t || ''); if (wc(t) <= 8) return t;
    var parts = t.split(/([.!?:;,]\s+)/), out = '';
    for (var i = 0; i < parts.length; i += 2) { var cand = out + parts[i]; if (wc(cand) > 8) break; out = cand + (parts[i + 1] || ''); }
    out = out.replace(/[\s,;:]+$/, ''); if (out) return /[.!?]$/.test(out) ? out : out + '.';
    var ws = t.split(/\s+/), o = []; for (var j = 0; j < ws.length && wc(o.concat(ws[j]).join(' ')) <= 8; j++) o.push(ws[j]); return o.join(' ').replace(/[,;:]$/, '') + '\u2026';
  }
  function toast(t, ms, help) { var e = $('toast'), b = $('banner'); if (b) b.style.display = 'none'; if (help) e.setAttribute('data-help', '1'); else e.removeAttribute('data-help');
    if (Array.isArray(t)) { e.innerHTML = t.map(function (l) { return '<span style="display:block">' + esc(short8(l)) + '</span>'; }).join(''); } else e.textContent = help ? t : short8(t); e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.style.display = 'none'; }, ms || 1600); }

  // ---------- turn layer: the always-visible instruction line, the turn banner, and step-by-step captions (tap to speed up)
  function whoTag(p) { return isAI(p) ? name(p) + (U.mode === 'cpu' ? "'s turn" : ' plays') : U.mode === 'two' ? name(p) + "'s turn" : 'Your turn'; }
  function setInstr(tag, kind, text, full) { var e = $('instr'); if (!e) return; if (!U.tut && !U.first && !full) text = short8(text); e.dataset.k = kind; e.querySelector('.tg').textContent = tag; e.querySelector('.tx').textContent = text; if (window.TT_BOXUI && G0()) TT_BOXUI.told(); }
  function G0() { return U.G && U.G.x; }
  function clearToast() { var e = $('toast'); if (e) { e.style.display = 'none'; clearTimeout(toast.t); } }
  function banner(text, kind, ms) {
    var b = $('banner'); if (!b) return; var zm = $('zoom'); if ((zm && !zm.hidden) || document.querySelector('.gxt-bub, .gxh-bub')) return; var tt = $('toast'); if (tt && tt.style.display === 'block') return; /* FIXED2: one helper at a time; the instruction line already names whose turn it is */ ms = ms || Math.max(560, delay() * 1.05); b.className = 'k-' + kind; b.textContent = text; b.style.display = 'block'; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = 'bann ' + ms + 'ms ease forwards';
    clearTimeout(banner.t); banner.t = setTimeout(function () { b.style.display = 'none'; }, ms + 30);
  }
  function stepMs() { return U.fast ? 70 : Math.max(60, delay() * (U.tut ? 0.5 : 0.85)); }
  function speed() { try { return localStorage.getItem('tt_speed') || 'calm'; } catch (e) { return 'calm'; } }   // the rival's turn: calm, fast, or wait (for my tap after each move)
  function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function narrate(items, done) {
    var i = 0, seq = U.seq; U.narr = true; U.fast = false; clearTimeout(U.nt);
    function next() {
      clearTimeout(U.nt); if (seq !== U.seq) { U.narr = false; return; }
      if (i >= items.length) { clearRest(); U.narr = false; U.skipNarr = null; if (done) done(); return; }
      var it = items[i++]; setInstr(it.tag, it.kind, it.text); if (it.fn) { try { it.fn.call(it); } catch (e) { console.error(e); } }
      var theirs = U.mode === 'cpu' && !U.tut && !U.first && U.mover === 1; if (theirs && delay() >= 300 && items.length > 1 && !U.skipTo && !$('tapskip')) showPill('tapskip', 'Skip to my turn');
      U.nt = setTimeout(next, delay() >= 300 && !(theirs && U.skipTo) ? Math.max(it.ms || 0, readMs(it.text)) * (U.mode === 'cpu' && !U.tut && !U.first && (it.kind === 'rival' || U.mover === 1) ? (speed() === 'fast' ? 0.45 : 0.65) : 1) : stepMs() + (it.extra || 0));
    }
    U.skipNarr = next; next(); // a tap moves on by ONE step, so nothing is ever skipped unseen
  }
  function readMs(t) { var w = String(t || '').split(/\s+/).length; return Math.max(1250, Math.min(2600, 900 + 90 * w)); } // design pass 2: never under 1.2 s, longer lines stay longer
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function snapState() { var G = U.G; return { draft: G.phase === 'draft', mil: G.mil, loot: JSON.parse(JSON.stringify(G.loot)), pts: [E.score(G, 0).total, E.score(G, 1).total], coins: [G.players[0].coins, G.players[1].coins] }; }
  function shown(k, p) { var G = U.G, d = U.disp; if (d && d[k] != null) return p == null ? d[k] : d[k][p]; return k === 'mil' ? G.mil : k === 'loot' ? G.loot : k === 'coins' ? G.players[p].coins : E.score(G, p).total; }
  function mark(el) { if (!el) return; el.classList.add('tgt'); setTimeout(function () { el.classList.remove('tgt'); }, 1500); }
  function setPts() { [0, 1].forEach(function (q) { var now = E.score(U.G, q).total, d = now - shown('pts', q), e = $('pts' + q); if (U.disp) U.disp.pts[q] = now; if (d && e) { popNum((d > 0 ? '+' : '') + d, e, 'pts'); mark(e); } }); renderScore(); }
  function setCoins(q, n) { if (U.disp) U.disp.coins[q] = n; var b = document.querySelector('#coins' + q + ' b'); if (b) b.textContent = n; $('s' + q).ttHtml = ''; }
  // what a built card gives, in words
  function gives(c) { if (c.col === 'senate') return c.plot ? 'a plotter' : 'a speaker for halls ' + (2 * c.sec + 1) + ' and ' + (2 * c.sec + 2); if (c.sci) return 'a ' + c.sci + ' symbol'; if (c.shields) return plural(c.shields, 'shield'); if (c.prod) { var r = Object.keys(c.prod)[0]; return c.prod[r] + ' ' + r; } if (c.coin) return plural(c.coin, 'coin'); if (c.guild) return 'guild points'; if (c.shrine) return 'shrine points'; if (c.vp) return plural(c.vp, 'point'); if (c.choice) return 'any of ' + c.choice.length + ' resources'; if (c.price) return 'cheaper ' + (c.price.length > 1 ? 'goods' : c.price[0]); return 'coins'; }
  // the plain sentences of one move, in the order they are shown: what happened, why it scored, what moved, what is free now
  function moveItems(G, evs, p, snap, src) {
    var it = [], cpu = U.mode === 'cpu', kindOf = function (q) { return isAI(q) || q === 1 ? 'rival' : 'you'; };
    var who = function (q) { return cpu && q === 0 ? 'You' : name(q); }, verb = function (q, a, b) { return cpu && q === 0 ? a : b; }, tag = who;
    var add = function (q, text, fn, ms) { it.push({ tag: tag(q), kind: kindOf(q), text: text, fn: fn, ms: ms }); };
    evs.forEach(function (ev) {
      var q = ev.p != null ? ev.p : p, w = who(q);
      if (ev.t === 'pick') add(q, w + verb(q, ' take ', ' takes ') + BY[ev.w].nm + '.', function () { SND.play('take'); (src.pick[ev.w] || src.fly)(landAt(q, ev)); }, 1500);
      else if (ev.t === 'build') { var c = BY[ev.id]; add(q, w + verb(q, ' build ', ' builds ') + c.nm + ': ' + gives(c) + '.', function () { SND.play('take'); src.fly(landAt(q, ev), function () { SND.play(ev.paid ? 'coin' : 'build'); payOut(q, ev.paid || 0); setPts(); }); }, 1900); }
      else if (ev.t === 'discard') add(q, w + verb(q, ' sell ', ' sells ') + BY[ev.id].nm + ' for ' + plural(ev.n, 'coin') + '.', function () { SND.play('take'); src.fly(bankEl(), function () { SND.play('coin'); flyCoins(bankEl(), $('coins' + q), ev.n); setCoins(q, shown('coins', q) + ev.n); popNum('+' + ev.n, $('coins' + q)); setPts(); }); }, 1900);
      else if (ev.t === 'wonder') add(q, w + verb(q, ' raise ', ' raises ') + BY[ev.w].nm + ', a wonder.', function () { SND.play('take'); src.fly(landAt(q, ev), function () { SND.play('wonder'); payOut(q, Math.max(0, ev.paid || 0)); setPts(); }); }, 1900);
      else if (ev.t === 'token') add(q, w + verb(q, ' take ', ' takes ') + 'the ' + BY[ev.id].nm + ' token.', function () { SND.play('take'); src.fly(landAt(q, ev), setPts); }, 1900);
      else if (ev.t === 'destroy') add(p, BY[ev.id].nm + ' is thrown away from ' + (cpu && q === 0 ? 'your' : w + "'s") + ' city.', function () { mark($('s' + q)); setPts(); });
      else if (ev.t === 'revive') add(q, w + verb(q, ' rebuild ', ' rebuilds ') + BY[ev.id].nm + ' for free.', function () { mark($('s' + q)); setPts(); });
      else if (ev.t === 'box') add(ev.p, TT_BOXUI.say(ev, who, verb), function () { if (ev.k === 'god' || ev.k === 'gift') SND.play('take'); mark(TT_BOXUI.spot(ev)); [0, 1].forEach(function (z) { setCoins(z, G.players[z].coins); }); TT_BOXUI.row(); setPts(); }, 1800);
      else if (ev.t === 'first') add(ev.who, who(ev.who) + ' will start the new age.');
      else if (ev.t === 'mil') it.push({ tag: 'War', kind: kindOf(p), text: 'The war pawn moves ' + plural(ev.n, 'step') + ' toward ' + (cpu ? (ev.p === 0 ? name(1) : 'you') : name(1 - ev.p)) + '.', fn: function () { var me = this, was = U.disp ? U.disp.mil : null; if (U.disp) U.disp.mil = Math.max(-9, Math.min(9, U.disp.mil + (ev.p === 0 ? 1 : -1) * ev.n)); if (was != null) { var said = [0, 1].map(function (z) { var a = E.milVP({ mil: was }, z), b = E.milVP({ mil: U.disp.mil }, z); return a === b ? '' : (cpu && z === 0 ? 'you' : name(z)) + ' now ' + b + ', was ' + a; }).filter(Boolean); if (said.length) { me.text = 'War points: ' + said.join('; ') + '.'; me.ms = 2200; setInstr(me.tag, me.kind, me.text, true); } } SND.play('pawn'); renderMil(); mark($('pawn')); setTimeout(setPts, 700); }, ms: 1700 });
      else if (ev.t === 'loot') it.push({ tag: 'War', kind: kindOf(p), text: w + verb(q, ' lose ', ' loses ') + plural(ev.n, 'coin') + ' to the war pawn.', fn: function () { SND.play('coin'); if (U.disp) U.disp.loot = null; renderMil(); flyCoins($('coins' + q), bankEl(), ev.n); setCoins(q, Math.max(0, shown('coins', q) - ev.n)); popNum('-' + ev.n, $('coins' + q)); }, ms: 1700 });
    });
    // coins a card or wonder pays, once its other effects have been told
    var act = evs.filter(function (e) { return e.t === 'build' || e.t === 'wonder' || e.t === 'token' || e.t === 'revive'; })[0];
    if (act && snap) {
      var exp = snap.coins[p] - Math.min(act.paid || 0, snap.coins[p]), got = G.players[p].coins - exp;
      if (got > 0) add(p, who(p) + verb(p, ' gain ', ' gains ') + plural(got, 'coin') + '.', function () { SND.play('coin'); flyCoins(bankEl(), $('coins' + p), got); setCoins(p, G.players[p].coins); popNum('+' + got, $('coins' + p)); setPts(); }, 1600);
      var o = 1 - p, og = G.players[o].coins - snap.coins[o] + evs.reduce(function (n, e) { return n + (e.t === 'loot' && e.p === o ? e.n : 0); }, 0);
      if (og > 0) add(o, who(o) + verb(o, ' collect ', ' collects ') + plural(og, 'coin') + ' of that payment.', function () { flyCoins($('coins' + p), $('coins' + o), og); setCoins(o, G.players[o].coins); popNum('+' + og, $('coins' + o)); setPts(); }, 1600);
      var sw = act.t === 'wonder' && BY[act.w].steal; if (sw && og < 0) add(o, who(o) + verb(o, ' lose ', ' loses ') + plural(-og, 'coin') + ' to ' + BY[act.w].nm + '.', function () { setCoins(o, G.players[o].coins); popNum(String(og), $('coins' + o)); }, 1600);
      var pdn = G.pend[0]; if (pdn && pdn.type === 'token' && pdn.from !== 'lib') add(pdn.pl, 'A science pair! ' + (isAI(pdn.pl) ? who(pdn.pl) + ' picks' : 'Pick') + ' a bonus token.');
    }
    var ages = evs.filter(function (e) { return e.t === 'age'; });
    if (U.flips && U.flips.length && !ages.length) it.push({ tag: 'Cards', kind: 'info', text: U.flips.length > 1 ? plural(U.flips.length, 'new card') + ' turn face up.' : 'A new card turns face up.', fn: function () { var f = U.flips; U.flips = null; renderPyr(f); }, ms: 1400 });
    if (stg() && stg() < 4) ages = [];   // the stage window tells it
    ages.forEach(function (ev) { it.push({ tag: 'Age ' + AGE[ev.age], kind: 'info', text: 'Age ' + AGE[ev.age] + ' begins: a fresh pyramid.', fn: function () { U.flips = null; U.hold = null; $('bd').classList.remove('drafting'); renderPyr(); $('pyr').querySelectorAll('.card').forEach(function (e) { e.classList.add('pop'); }); }, ms: 1900 }); });
    if (act && act.t === 'wonder' && !G.over && !G.pend.length && !ages.length && G.turn === p) add(p, who(p) + verb(p, ' get', ' gets') + ' an extra turn.');
    if (U.tut && window.TT_TUTOR && TT_TUTOR.takeReaction) { var rx = TT_TUTOR.takeReaction(); if (rx) it.push({ tag: rx.tag, kind: rx.tag === 'Pell' ? 'rival' : 'info', text: rx.text, extra: 500 }); }
    return it;
  }
  function payOut(q, n) { if (!n || !U.disp) return; flyCoins($('coins' + q), bankEl(), n); setCoins(q, shown('coins', q) - n); popNum('-' + n, $('coins' + q)); }
  function wtx(t) { return String(t).replace(/let you play again/g, 'give an extra turn').replace(/play again/g, 'extra turn'); } // FIXED2: keeps every wonder line at 8 words or fewer
  function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  // the rival's intention, said before it acts (the card is lifted while this shows)
  function intentLine(G, p, m) {
    var tg = name(p);
    if (m.t === 'pick') return tg + ' chooses ' + BY[m.w].nm + '.';
    if (m.t === 'first') return tg + ' decides who starts the age.';
    if (m.t === 'token') return tg + ' studies the bonus tokens.';
    if (m.t === 'destroy') return tg + ' will throw away one of your cards.';
    if (/^(ans|god|plot|prep|lead)$/.test(m.t)) return TT_BOXUI.intent(G, p, m, tg);
    if (m.t === 'revive') return tg + ' looks through the thrown-away cards.';
    var c = BY[G.pyr[m.i].id]; return tg + ' takes ' + c.nm + (m.t === 'build' ? ' to build.' : m.t === 'discard' ? ' to sell.' : ' for a wonder.');
  }

  // ---------- card faces
  var RN = { wood: 'wood', clay: 'clay', stone: 'stone', glass: 'glass', papyrus: 'papyrus' };
  // one printed token per meaning, used on cards, mats, track, buttons and help: the number is printed ON coins, shields and laurels, beside resources
  function tkn(stem, n) { return '<span class="tkn k-' + stem + '">' + slot(stem) + (n != null && n !== '' ? '<b>' + n + '</b>' : '') + '</span>'; }
  function many(stem, n) { return tkn(stem, n > 1 ? n : ''); }
  function costHtml(cost, words) {
    return Object.keys(cost).map(function (k) { return k === 'coin' ? tkn('coin', cost[k]) : many('res-' + k, cost[k]); }).join('') || '<span class="fr">Free</span>'; }
  function costWords(cost) { var t = []; Object.keys(cost).forEach(function (k) { t.push(cost[k] + ' ' + (k === 'coin' ? 'coin' + (cost[k] > 1 ? 's' : '') : RN[k])); }); return t.join(', ') || 'nothing (free)'; }
  function efHtml(c) {
    var h = c.col !== 'senate' ? '' : c.plot ? '<span class="sec pl"><i class="on"></i></span>' : '<span class="sec">' + [0, 1, 2].map(function (k) { return '<i' + (k === c.sec ? ' class="on"' : '') + '></i>'; }).join('') + '</span>';
    if (c.prod) for (var r in c.prod) h += many('res-' + r, c.prod[r]);
    else if (c.choice) h += c.choice.map(function (r) { return tkn('res-' + r); }).join('<i class="or">/</i>');
    else if (c.price) h += c.price.map(function (r) { return tkn('res-' + r); }).join('') + '<i class="or">=</i>' + tkn('coin', 1);
    if (c.shields) h += tkn('icon-shield', c.shields);
    if (c.sci) h += tkn('sci-' + c.sci);
    if (c.coin) h += tkn('coin', '+' + c.coin);
    if (c.perCol || c.perWonder) h += tkn('coin', '+');
    if (c.vp) h += tkn('icon-vp', c.vp);
    if ((c.guild || c.shrine) && !c.vp) h += tkn('icon-vp', '?');
    return h;
  }
  var SUF = ["owners'", "lenders'", "trates'", "cians'", "chants'", "olars'", "ilders'", 'house', 'blower', 'gazers', 'ground', 'arium', 'ecary', 'nade', 'acks', 'enal', 'tain', 'ment', 'ory', 'dens', 'ber', 'side', 'sure', 'toms'];
  function nmHy(nm) { return esc(nm).split(' ').map(function (w) { if (w.length < 7) return w; for (var i = 0; i < SUF.length; i++) { var k = w.toLowerCase().lastIndexOf(SUF[i]); if (k > 2 && k + SUF[i].length === w.length) return w.slice(0, k) + '&shy;' + w.slice(k).replace(/^(lend)(ers')$/, '$1&shy;$2'); } if (w.length < 8) return w; return w.slice(0, w.length - 4) + '&shy;' + w.slice(-4); }).join(' '); }
  function cardHtml(c, cw, tag) {
    // one face everywhere: name, picture, what it gives (top left), the goods it needs (right), its price for me (bottom left)
    var need = Object.keys(c.cost).filter(function (k) { return k !== 'coin'; });
    if (tag == null) tag = c.col === 'senate' ? '' : c.cost.coin ? tkn('coin', c.cost.coin) : need.length ? '' : '<span class="fr">Free</span>';
    return slot(c.stem) + '<div class="nm">' + nmHy(c.nm) + '</div><div class="ef">' + efHtml(c) + '</div>' + (need.length ? '<div class="mat">' + need.map(function (k) { return many('res-' + k, c.cost[k]); }).join('') + '</div>' : '') + (tag ? '<div class="pr">' + tag + '</div>' : '');
  }
  // what YOU would pay for an uncovered card right now
  function priceTag(G, c) {
    var bi = E.buildInfo(G, U.mode === 'two' ? E.sideToAct(G) : 0, c);
    if (bi.chain || bi.coins === 0) return { k: 'free', h: '<span class="fr">Free</span>' };
    return { k: bi.ok ? 'pay' : 'no', h: tkn('coin', bi.coins) };
  }
  function cardEl(c, cw, tag) {
    var d = document.createElement('div'); d.className = 'card face' + (cw < 76 ? ' sm' : ''); d.dataset.col = c.col; d.style.setProperty('--cw', cw + 'px'); d.style.setProperty('--cc', 'var(--c-' + c.col + ')'); d.classList.add('v4'); d.innerHTML = cardHtml(c, cw, tag); fillArt(d); return d;
  }
  var COLN = { brown: 'brown', grey: 'grey', blue: 'blue', green: 'green', yellow: 'yellow', red: 'red', wonder: 'wonder', purple: 'guild', senate: 'hall' };
  function colList(cols) { return cols.map(function (k) { return COLN[k] || k; }).join(' or '); }
  function describe(c) {
    if (c.col === 'senate') return c.plot ? 'place 1 piece in any hall, or draw a plot' : (U.G && U.G.halls ? plural(E.X.voices(U.G, U.mode === 'two' ? E.sideToAct(U.G) || 0 : 0), 'action') + ': ' : '') + 'place in hall ' + (2 * c.sec + 1) + ' or ' + (2 * c.sec + 2) + ', or move a piece';
    var t = []; if (c.prod) for (var r in c.prod) t.push('makes ' + c.prod[r] + ' ' + r);
    if (c.choice) t.push('makes 1 of ' + c.choice.join('/') + ' each turn');
    if (c.price) t.push(c.price.join(' or ') + ' cost' + (c.price.length > 1 ? '' : 's') + ' you only 1 coin each to buy');
    if (c.shields) t.push(c.shields + ' shield' + (c.shields > 1 ? 's' : '')); if (c.sci) t.push('science: ' + c.sci);
    if (c.coin) t.push('+' + c.coin + ' coins');
    if (c.perCol) t.push('+' + c.perCol.coin + ' coin' + (c.perCol.coin > 1 ? 's' : '') + ' per ' + colList(c.perCol.cols) + ' card in your city');
    if (c.perWonder) t.push('+' + c.perWonder + ' coins per wonder you built');
    if (c.guild) {
      var g = c.guild, u = g.cols[0] === 'wonder' ? 'wonder' : colList(g.cols) + ' card';
      if (g.per3) t.push('scores 1 point per 3 coins of the city that has more coins');
      else t.push('scores ' + g.vp + ' point' + (g.vp > 1 ? 's' : '') + ' per ' + u + ' in the city that has more' + (g.coin ? ', and pays ' + g.coin + ' coin per ' + u + ' now' : ''));
    } else if (c.vp) t.push(c.vp + (c.vp === 1 ? ' point' : ' points'));
    if (c.shrine) t.push('5, 12 or 21 points for 1, 2 or 3 great shrines, free with a ' + TT.FAM[c.shrine].nm.toLowerCase() + ' mark');
    if (c.from) t.push('free if you own a chain symbol'); return t.join(', ') || 'a city card';
  }

  // ---------- board skeleton (built once per game so the pawn can slide)
  function buildBoard() {
    var bd = $('bd'); bd.innerHTML = '<div id="instr" data-k="you" data-fa-skip="1" aria-live="polite"><span class="tg"></span><span class="tx"></span><span class="trk" id="trk"></span></div><div class="strip" id="s1"></div><div class="milrow"><div id="mil"></div><div class="tokrow" id="tokrow"></div></div>' + (U.G.x ? '<div id="xbd"><div id="gods" hidden></div><div id="halls" hidden></div><div id="lead" hidden></div></div>' : '') + '<div id="pyr"></div><div id="slip"><span>Choose a card. Its price and what it gives show here.</span></div><div class="strip" id="s0"></div>';
    var m = $('mil'), h = '<div class="cells">';
    for (var i = -9; i <= 9; i++) { var a = Math.abs(i); h += '<div class="c ' + (i === 0 ? 'mid' : i < 0 ? 'rv' : 'yo') + (a === 9 ? ' end' : '') + '"></div>'; }
    h += '</div>'; var pos = function (v) { return 100 * (v + 9.5) / 19; };
    [-6, -3, 3, 6].forEach(function (v) { h += '<span class="tg" id="tg' + v + '" style="left:' + pos(v) + '%">' + (U.G.x && U.G.x.x6 ? '<b class="wmk">' + (Math.abs(v) === 3 ? '+1' : '-1') + '</b>' : tkn('coin', ((U.G.rule && U.G.rule.loot) || [2, 5])[Math.abs(v) === 3 ? 0 : 1])) + '</span>'; });
    var ns = U.G.rule && U.G.rule.noSudden;   // a journey rule: nine steps do not end the game
    h += '<span class="mend l">' + esc((U.camp ? 'Rival' : name(1)) + (ns ? '' : ' wins')) + '</span><span class="mm">War track</span><span class="mend r">' + esc(U.mode === 'cpu' ? (ns ? 'You' : 'You win') : name(0) + ' wins') + '</span><div id="pawn"><svg viewBox="0 0 34 40" width="34" height="40" aria-hidden="true"><ellipse cx="17" cy="36" rx="13" ry="3.5" fill="#000" opacity=".3"/><path d="M17 2a8 8 0 0 1 5 14.200c1 6 3 10 7 13.800v5H5v-5c4-3.800 6-7.800 7-13.800A8 8 0 0 1 17 2z" fill="#f4f0e6" stroke="#2b1d0e" stroke-width="2.200" stroke-linejoin="round"/></svg></div>';
    m.innerHTML = h; fillArt(m); var hb0 = $('hintbtn'); bd.classList.toggle('xg', !!(U.G.x && (U.G.x.x3 || U.G.x.x6 || U.G.x.x5))); bd.classList.toggle('xg2', !!(U.G.x && U.G.x.x3 && U.G.x.x6)); if (hb0) $('instr').appendChild(hb0); bgSlot($('board'), 'table-wood'); bgSlot($('pyr'), 'table-bg'); m.setAttribute('role', 'button'); m.setAttribute('aria-label', 'War track');
  }
  function layoutDims() {
    var P = $('pyr'), W = P.clientWidth, H = P.clientHeight, rows = (U.G.layout || TT.LAYOUT)[U.G.age || 1] || TT.LAYOUT[1], n = rows.length, xm = 0;
    rows.forEach(function (r) { r.xs.forEach(function (x) { xm = Math.max(xm, Math.abs(x)); }); });
    var span = 2 * xm + 1.9, big = W >= 540 /* wide: few rows or a tall screen = bigger cards, never a small pyramid in an empty frame */, w = Math.min(1.9 * W / span, big ? Math.max(124, Math.min(190, 0.8 * H / n)) : 124), maxH = big ? 240 : 186, gap = 2, mode, h, step, nmh = !big ? 32 : w >= 150 ? 28 : w >= 132 ? 24 : 38;
    var flatStep = Math.floor(H / n);
    var flatH = Math.min(flatStep - gap, 1.95 * w, maxH), flatSt = (n > 1 && (flatH + gap) * n > H) ? (H - flatH) / (n - 1) : flatH + gap; /* FIX W611: an overlapped row must keep its name+effect+cost strip (33+22px) clear of the row below */
    if (flatStep >= 76 && flatSt >= 58) { /* W597: every card fully visible: rows sit side by side, no card is covered by the row below */ mode = 'flat'; h = Math.min(flatStep - gap, 1.95 * w, maxH); step = h + gap; if (n > 1 && step * n > H) step = (H - h) / (n - 1); }
    else { /* too many rows for that (Age III on a phone): rows overlap like the table pyramid; what a card gives stays visible, a tap tells the rest */ mode = 'rowm'; h = n > 5 ? Math.min(92, Math.max(56, H - 38 * (n - 1))) : Math.min(92, Math.max(72, H - 54 * (n - 1))); step = (H - h) / Math.max(1, n - 1); if (step > h + gap) step = h + gap; nmh = step < 50 ? 17 : 31; }
    var u = w / 1.9;
    return { big: big, u: u, w: w, h: h, step: step, W: W, H: H, n: n, mode: mode, nmh: nmh, ox: W / 2, oy: Math.max(0, (H - (h + (n - 1) * step)) / 2) };
  }

  // ---------- render
  var COLS = ['brown', 'grey', 'yellow', 'blue', 'green', 'red', 'purple', 'senate'];
  // a narrow tile (phone) shows the two loudest things a wonder does, as signs; a wide one shows the words
  function wsigns(w) {
    var s = []; if (w.again) s.push('<i>&#8635;</i>'); if (w.shields) s.push(tkn('icon-shield', w.shields)); if (w.coin) s.push(tkn('coin', w.coin)); if (w.vp) s.push(tkn('icon-vp', w.vp));
    if (w.destroy) s.push('<i>&#10005;</i>'); if (w.choice) s.push(tkn('res-' + w.choice[0])); return s.slice(0, 2).join('');
  }
  function strip(p) {
    var G = U.G, P = G.players[p], el = $('s' + p), cur = (U.narr && U.mover != null ? U.mover : E.sideToAct(G)) === p;
    el.classList.toggle('act', cur); if (!P) return;
    var noW = P.wonders.length === 0 && G.phase === 'play'; el.classList.toggle('nowon', noW);
    var h = '<div class="plate"><span class="pt">' + (p && U.camp ? TT_JOURNEY.face(U.camp) : slot('portrait-p' + (p + 1))) + '</span><button class="who" data-city="' + p + '" aria-label="' + esc(name(p)) + ': city">' + esc(p === 0 && U.mode === 'cpu' ? 'You' : name(p)) + '</button>';
    h += '<span class="coins" id="coins' + p + '" title="coins">' + tkn('coin') + '<b>' + shown('coins', p) + '</b></span>';
    var chip = $('pts' + p); if (chip) chip.querySelector('.cd').textContent = U.mode === 'cpu' ? (p ? 'Rival' : 'You') : U.mode === 'two' ? 'P' + (p + 1) : (p ? 'Teal' : 'Gold');
    var sci = E.sciCounts(G, p), sk = Object.keys(sci); h += '<span class="scis">' + (sk.length ? tkn('sci-' + sk[sk.length - 1]) + '<em class="sc6">' + sk.length + '/6</em>' : '') + '</span>';
    // a player with no wonders yet (first game) gets no empty wonder slots; the rival's cards then share the plate's line
    if (!noW) { h += '<div class="wrow">'; P.wonders.forEach(function (w) {
      var d = BY[w.id], wc = !w.card && G.built < E.cap(G) && G.phase === 'play' && !isAI(p) ? E.wonderInfo(G, p, w.id).coins : -1; h += '<button class="wt' + (w.card ? ' built' : G.built >= E.cap(G) ? ' dead' : '') + '" data-wonder="' + w.id + '" aria-label="Wonder: ' + esc(d.nm) + (w.card ? ' (built)' : '') + '">' + slot(d.stem) + '<span class="wn">' + esc(d.nm) + '</span><span class="wx">' + esc(cap(wtx(d.text))) + '</span><span class="ws" aria-hidden="true">' + wsigns(d) + '</span>' + (wc >= 0 ? '<span class="wc' + (wc > P.coins ? ' no' : '') + '">' + (wc ? tkn('coin', wc) : '<span class="fr">Free</span>') + '</span>' : '') + '</button>';
    });
    for (var k = P.wonders.length; k < (G.lead && p ? 2 : 4); k++) h += '<span class="wt empty"></span>'; h += '</div>'; }
    if (p === 0 && stg() && !U.first.quiet) h += '<button class="btn alt fgk" data-know="1">I know this</button>';
    h += '</div>';
    // the city: every built card lies there itself, sorted by colour (brown and grey, the goods, share a column)
    var cc = function (id, col, inner) { return '<span class="cc" data-id="' + id + '" data-col="' + col + '">' + inner + '</span>'; };
    h += '<div class="tab" data-city="' + p + '" role="button" aria-label="' + esc(name(p)) + ': cards built">';
    [['brown', 'grey']].concat(COLS.slice(2)).forEach(function (cols) {
      var l = P.cards.filter(function (id) { return cols.indexOf(BY[id].col) >= 0; }); if (!l.length) return;
      h += '<span class="ccol">' + l.map(function (id) { var c = BY[id]; return cc(id, c.col, '<span class="card v4 face mini" data-col="' + c.col + '" style="--cc:var(--c-' + c.col + ')">' + cardHtml(c, 0, (G.tag || {})[id] || '') + '</span>'); }).join('') + '</span>';
    });
    if (G.x) h += TT_BOXUI.city(p);
    if (P.tokens.length) h += '<span class="ccol tks">' + P.tokens.map(function (id) { return cc(id, 'token', slot(BY[id].stem)); }).join('') + '</span>';
    if (!P.cards.length && !P.tokens.length) h += '<span class="emp">' + (p === 0 && U.mode === 'cpu' ? 'Your city: built cards land here' : esc(name(p)) + "'s city") + '</span>';
    h += '</div>';
    if (el.ttHtml === h) return; var w0 = el.querySelector('.who'); el.ttHtml = h; el.innerHTML = h; var w1 = el.querySelector('.who'); if (w0 && w0.outerHTML === w1.outerHTML) w1.replaceWith(w0); fillArt(el); // keep unchanged nodes, so a tap in progress is never lost
  }
  // ---------- score bar: civic / science / war / wonders / coins for both sides, leader marked, danger line, turn tracker
  function sbreak(G, p) { var s = E.score(G, p); return { civ: s.blue + s.yellow + s.guild, sci: s.green + s.token, war: s.mil, won: s.wonder, coin: s.coins, box: (s.gods || 0) + (s.halls || 0) + (s.leader || 0), tot: s.total }; }
  function sideNow() { return E.sideToAct(U.G) || 0; }
  function renderScore() {
    var G = U.G, a = sbreak(G, 0), b = sbreak(G, 1);
    var cur = U.narr && U.mover != null ? U.mover : E.sideToAct(G); [0, 1].forEach(function (p) { var e = $('pts' + p); if (e) { e.classList.toggle('lead', (p ? b.tot > a.tot : a.tot > b.tot)); e.querySelector('b').textContent = shown('pts', p); e.classList.toggle('act', cur === p); } });
    var age = G.phase === 'draft' ? 'Wonder draft<br>pick ' + Math.min(G.draft.pool.length, G.draft.n + 1) + ' of ' + G.draft.pool.length : 'Age ' + AGE[G.age] + ' of III<br>' + G.pyr.filter(function (c) { return !c.taken; }).length + ' cards left';
    var d = '', k = '', sc0 = Object.keys(E.sciCounts(G, 0)).length, sc1 = Object.keys(E.sciCounts(G, 1)).length, toLoss = 9 + G.mil, toWin = 9 - G.mil, held = function (p) { return G.halls ? G.halls.filter(function (H, i) { return E.X.ctl(G, i) === p; }).length : 0; }, me = U.mode === 'two' ? sideNow() : 0, h0 = held(me), h1 = held(1 - me);
    if (G.phase === 'play' && !G.over) {
      if (toLoss <= 4) { d = '&#9888; Pawn ' + toLoss + ' step' + (toLoss === 1 ? '' : 's') + (stg() ? '<br>from your city' : ' from you.<br>Red pushes it back'); k = 'bad'; }
      else if (h1 >= 4) { d = '&#9888; Rival holds<br>' + h1 + ' of 6 halls'; k = 'bad'; }
      else if (sc1 >= 4) { d = '&#9888; Rival has<br>' + sc1 + ' of 6 symbols'; k = 'bad'; }
      else if (toWin <= 4) { d = '&#9733; Pawn ' + toWin + ' step' + (toWin === 1 ? '' : 's') + '<br>from victory'; k = 'ok'; }
      else if (h0 >= 4) { d = '&#9733; You hold<br>' + h0 + ' of 6 halls'; k = 'ok'; }
      else if (sc0 >= 4) { d = '&#9733; You have<br>' + sc0 + ' of 6 symbols'; k = 'ok'; }
    }
    var t = $('trk'); t.className = 'trk' + (k ? ' ' + k : ''); t.innerHTML = d || age; $('instr').dataset.d = k;
  }
  // what a move would do, computed on a copy of the game: points, coins, pawn steps, science
  function preview(G, p, m) {
    var g = E.clone(G); try { E.apply(g, m); } catch (e) { return ''; }
    var t = [], dp = E.score(g, p).total - E.score(G, p).total, dc = g.players[p].coins - G.players[p].coins, dm = (p === 0 ? g.mil - G.mil : G.mil - g.mil);
    if (m.t === 'build') { var cc = BY[G.pyr[m.i].id]; if (cc.prod) { var rk = Object.keys(cc.prod)[0]; t.push('+' + cc.prod[rk] + ' ' + rk + ' each turn'); } else if (cc.choice) t.push('1 of ' + cc.choice.join('/') + ' each turn'); else if (cc.price) t.push('cheaper ' + cc.price.join('/')); if (cc.gives) t.push('chain mark'); }
    if (dp) t.push((dp > 0 ? '+' : '') + dp + ' pts'); if (dc) t.push((dc > 0 ? '+' : '') + dc + ' coins'); if (dm) t.push('pawn ' + (dm > 0 ? '+' : '') + dm);
    var pd = g.pend[0]; if (pd && pd.type === 'token' && pd.from !== 'lib' && pd.pl === p) t.push('science pair: pick a token');
    else { var c0 = E.sciCounts(G, p), c1 = E.sciCounts(g, p), nd = Object.keys(c1).length; Object.keys(c1).forEach(function (k) { if ((c1[k] || 0) > (c0[k] || 0)) t.push('science ' + nd + ' of 6' + (c1[k] === 2 ? ' (pair)' : '')); }); }
    if (g.over && g.winner === p) t.push('wins the game!');
    return t.length ? t.join(' \u00b7 ') : 'no change';
  }
  function moveName(G, m) {
    if (m.t === 'discard') return 'selling ' + BY[G.pyr[m.i].id].nm; if (m.t === 'build') return 'building ' + BY[G.pyr[m.i].id].nm;
    if (m.t === 'wonder') return 'raising ' + BY[m.w].nm; return 'that';
  }
  // FIXED1: the hint (the star on a card + the glowing button in its popup) = the computer's plain one-step best; cached per position
  function hintMove(G) { var k = G.log.length + ':' + G.turn + ':' + G.pend.length + ':' + G.age; if (U.hintK === k && U.hintG === G) return U.hintM; U.hintK = k; U.hintG = G; U.hintM = null; try { U.hintM = AI.pick(G, 'hint', function () { return 0.5; });
    } catch (e) { } return U.hintM; }
  // rating of the move just played: rank by the computer's own evaluation of the position after each legal move
  function rateMove(G, p, m) {
    try {
      var hm = hintMove(G); if (hm && hm.t === m.t && hm.i === m.i && (hm.w || null) === (m.w || null)) return { g: 'good', t: 'Good move: the best choice here.' };
      if (!hm || hm.i == null) return null; var bv = AI.value(G, hm, p), mv = AI.value(G, m, p), best = hm; // FIXED1: rated against the same move the star shows, so the two never disagree
      if (mv == null || bv == null) return null; var d = bv - mv;
      if (d <= 1) return { g: 'good', t: 'Good move: about as good as the star.' };
      if (d <= 3.5) return { g: 'okay', t: 'Okay. Best was ' + moveName(G, best) + '.' };
      return { g: 'poor', t: 'Poor move. Best was ' + moveName(G, best) + '.' };
    } catch (e) { return null; }
  }
  function renderMil() {
    var G = U.G, pw = $('pawn'), mel = $('mil'), sm = shown('mil'); L = shown('loot') || G.loot; pw.style.left = 100 * (sm + 9.5) / 19 + '%'; if (mel) mel.classList.toggle('left', sm < 0);   // the pawn on the left half: the 'War track' label moves right
    [[3, 0], [6, 1]].forEach(function (z) { var a = $('tg' + z[0]), b = $('tg' + (-z[0])); if (a) a.style.visibility = L[0][z[1]] ? 'hidden' : ''; if (b) b.style.visibility = L[1][z[1]] ? 'hidden' : ''; }); if (G.x) TT_BOXUI.track();
  }
  function renderTokens() {
    var h = ''; U.G.tokensUp.forEach(function (t) { var d = BY[t]; var pk = U.G.pend[0] && U.G.pend[0].type === 'token' && U.G.pend[0].from !== 'lib' && canAct(); h += '<button class="tok' + (pk ? ' pickable' : '') + (pk && U.tokArm === t ? ' arm' : '') + '" data-tok="' + t + '" aria-label="' + (pk ? (U.tokArm === t ? 'Tap again to take ' : 'Pick progress token: ') : 'Science bonus: ') + esc(d.nm) + '">' + slot(d.stem) + '</button>'; });
    for (var k = U.G.tokensUp.length; k < 5; k++) h += '<span class="tok gone"></span>';   // a taken bonus leaves its place empty
    $('tokrow').innerHTML = '<span class="tl">Science bonus</span>' + h; fillArt($('tokrow')); if (U.G.x) TT_BOXUI.row();
  }
  function bankEl() { return $('bankp') || $('pyr'); }   // the coin pile printed in the free corner of the pyramid mat: paid coins and sold cards go there
  function renderPyr(flips) {
    if (U.hold) return; // the last card of an age is still being told: the old table stays until the new age is announced
    var G = U.G, P = $('pyr'), d = layoutDims(); P.innerHTML = ''; if (U.pyrRO) U.pyrRO.observe(P); P.classList.toggle('tight', false); P.classList.toggle('vtight', false);
    var av = E.available(G).map(function (c) { return c.i; }), human = canAct(), hintCell = -1, wipe = G.x && human && TT_BOXUI.board(G);
    var bestCell = -1; if (U.hintsOn && U.hintShow && human && G.phase === 'play' && !G.pend.length) { try { var bm = hintMove(G); if (bm && bm.i != null) bestCell = bm.i; } catch (e) { } }
    if (U.camp && U.camp.hints && U.hintShow && human && !U.tut && G.phase === 'play' && !G.pend.length) { try { var hm = hintMove(G); if (hm && hm.i != null) hintCell = hm.i; } catch (e) { } }
    G.pyr.forEach(function (cell) {
      var c = BY[cell.id], e = document.createElement('div');
      e.className = 'card v4 ' + d.mode + (d.w < 76 ? ' sm' : d.w >= 150 ? ' lg' : '') + (d.big && d.h < 126 ? ' low' : '') + (d.h < (d.big ? 104 : 84) ? ' tiny' : '') + ' face'; e.style.setProperty('--nmh', (d.nmh === 17 && d.h >= 66 && av.indexOf(cell.i) >= 0 ? 31 : d.nmh) + 'px');   /* a free card has room for its whole name */ e.dataset.col = c.col; e.id = 'c' + cell.i; e.style.setProperty('--cw', d.w + 'px'); e.style.setProperty('--cc', 'var(--c-' + c.col + ')');
      e.style.width = d.w + 'px'; e.style.height = d.h + 'px'; e.style.left = (d.ox + cell.x * d.u - d.w / 2) + 'px'; e.style.top = (d.oy + cell.r * d.step) + 'px'; e.style.zIndex = cell.r + 1;
      if (d.step < d.h - 8 && G.pyr.some(function (q) { return !q.taken && q.r === cell.r + 1 && q.x < cell.x && cell.x - q.x < 1.9; })) e.classList.add('lap');   // the card on top hides this price
      if (cell.taken) e.classList.add('taken');
      else if (!cell.up || (U.flips && U.flips.indexOf(cell.i) >= 0)) { var bk = backOf(c); e.classList.add('down', 'a' + (G.age || 1)); if (bk) e.classList.add('own', 'b-' + bk.k); e.innerHTML = slot('back-age' + (G.age || 1)) + (bk ? '<div class="bk"><b>' + bk.nm + '</b>' + bk.svg + '</div>' : '<div class="dn">Age ' + AGE[G.age] + '</div>'); e.setAttribute('aria-label', 'Face-down ' + (bk ? bk.nm.toLowerCase() + ' card' : 'card of age ' + AGE[G.age])); if (cell.tk != null) e.insertAdjacentHTML('beforeend', TT_BOXUI.badge(cell)); fillArt(e); }
      else { var open = av.indexOf(cell.i) >= 0, pt = priceTag(G, c); e.innerHTML = cardHtml(c, d.w, pt.h); if (open) e.classList.add('p-' + pt.k); fillArt(e); }
      if (!cell.taken && cell.up && E.covered(G, cell)) e.classList.add('cov'); if (!cell.taken && cell.up) e.setAttribute('aria-label', c.nm + ': ' + tell(c));
      if (flips && flips.indexOf(cell.i) >= 0) e.classList.add('pop');
      if (U.camp && U.camp.hints && human && !U.tut && hintCell === cell.i) e.classList.add('hint');
      if (bestCell === cell.i && !cell.taken && cell.up && !E.covered(G, cell)) { e.classList.add('best'); e.insertAdjacentHTML('beforeend', '<i class="bv" title="Best value">&#9733;</i>'); }
      if (wipe && !cell.taken && TT_BOXUI.mayTap(cell.i)) { e.classList.add('av', 'wipe'); e.tabIndex = 0; if (U.askArm === cell.i) e.classList.add('sel'); }
      if (!cell.taken && av.indexOf(cell.i) >= 0) {
        if (!(U.flips && U.flips.indexOf(cell.i) >= 0)) { e.classList.add('av'); if (!human || G.pend.length && !wipe) e.classList.add('dim'); e.setAttribute('role', 'button'); e.tabIndex = 0; if (U.sel === cell.i) e.classList.add('sel'); }
      }
      P.appendChild(e);
    });
    P.insertAdjacentHTML('afterbegin', '<div id="bankp" class="' + (G.age === 2 ? 'bot' : 'top') + '">' + tkn('coin') + tkn('coin') + tkn('coin') + '<em>Bank</em></div>'); fillArt($('bankp'));
    { var up = G.tokensUp, Ly = (G.layout || TT.LAYOUT)[G.age || 1], rw = Ly[Ly[0].xs.length > Ly[d.n - 1].xs.length ? d.n - 2 : 1].xs, slim = d.n > 5 || (d.step < 82 && d.W / 2 - rw[rw.length - 1] * d.u - d.w / 2 < 98); P.insertAdjacentHTML('afterbegin', '<button id="bonusp" type="button" data-bonus="1" class="' + (G.age === 2 ? 'bot' : 'top') + (slim ? ' slim' : '') + '" aria-label="Science bonuses: ' + up.length + ' left"><span>' + (slim ? up.slice(0, 1) : up).map(function (t) { return slot(BY[t].stem); }).join('') + '</span><em>' + (slim ? up.length : 'Bonus') + '</em></button>'); fillArt($('bonusp')); }
    discardPile(P, d);
    fitNames(P); if (U.hintsOn && !U.first && human && U.G.turn === 0 && G.log.length === 0 && U.sel == null && av.length && !U.fingerDone) {
      var f = document.createElement('div'); f.id = 'finger'; f.textContent = '☝'; var t = $('c' + av[0]); f.style.left = (parseFloat(t.style.left) + d.w / 2 - 10) + 'px'; f.style.top = (parseFloat(t.style.top) + d.h / 2) + 'px'; P.appendChild(f);
    }
    if (U.first) TT_FG.ring();
  }
  // cards with a back of their own in the box: they are told apart while they lie face down
  function backOf(c) { return c.guild ? { k: 'guild', nm: 'Guild', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v12l-7 6-7-6z"/><path d="M12 6l1.500 3.200 3.500.4-2.600 2.300.8 3.500-3.200-1.900-3.200 1.900.8-3.500L7 9.600l3.500-.4z" class="in"/></svg>' } : TT_BOXUI.backOf(c); }
  // the thrown-away cards lie beside the bank; the nearest free spot of the mat that no card of this layout ever covers
  function discardPile(P, d) {
    var G = U.G, w = 44, h = 44, bk = $('bankp'), bo = $('bonusp'), top = P.getBoundingClientRect(), taken = G.pyr.map(function (c) { var l = d.ox + c.x * d.u - d.w / 2, t = d.oy + c.r * d.step; return [l, t, l + d.w, t + d.h]; }), best = null;
    [bk, bo].forEach(function (e) { var r = e && e.getBoundingClientRect(); if (r && r.width) taken.push([r.left - top.left, r.top - top.top, r.right - top.left, r.bottom - top.top]); });
    var b = taken[G.pyr.length] || [0, 0, 0, 0];
    for (var y = 2; y <= d.H - h - 2; y += 4) for (var x = 2; x <= d.W - w - 2; x += 4) {
      var far = Math.abs(x - b[0]) + Math.abs(y - b[1]); if (best && far >= best[2]) continue;
      if (!taken.some(function (r) { return x < r[2] + 1 && x + w > r[0] - 1 && y < r[3] + 1 && y + h > r[1] - 1; })) best = [x, y, far];
    }
    if (!best) return;   // no room: the bank window still opens the pile
    P.insertAdjacentHTML('afterbegin', '<button id="discp" type="button" data-discard="1" aria-label="Thrown-away cards: ' + G.discard.length + '" style="left:' + best[0] + 'px;top:' + best[1] + 'px"><i></i><i></i><b>' + G.discard.length + '</b></button>');
  }
  function showDiscard() {
    var L = U.G.discard.slice().reverse(); peek('<h3>Thrown-away cards</h3>' + (L.length ? '<div class="ref" id="discref"></div>' : '<p>No cards thrown away yet.</p>'));
    L.forEach(function (id) { var w = document.createElement('div'); w.className = 'rc'; w.appendChild(cardEl(BY[id], 104)); $('discref').appendChild(w); });
  }
  function fitNames(root) { root.querySelectorAll('.card.v4 .nm').forEach(function (e) { var o = function () { return e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1; }; if (o()) { e.classList.add('t1'); if (o()) { e.classList.add('t2'); if (o()) e.classList.add('t3'); } } }); }
  function renderDraft() {
    var G = U.G, P = $('pyr'), human = canAct(); P.innerHTML = '';
    // the four wonders of the current group keep fixed places in a 2 by 2 grid; a taken one leaves a dashed empty slot
    var half = G.draft.pool.length / 2, grp = G.draft.n < half ? G.draft.pool.slice(0, half) : G.draft.pool.slice(half);
    var d = document.createElement('div'); d.id = 'draft'; d.dataset.n = G.draft.avail.length; var hw = (human && U.hintsOn && U.hintShow && !U.tut && U.mode === 'cpu') ? hintMove(G) : null; // FIXED1: the star also marks the best wonder in the draft
    grp.forEach(function (id) {
      var w = BY[id], on = G.draft.avail.indexOf(id) >= 0;
      if (!on) { var g = document.createElement('div'); g.className = 'wslot gone'; d.appendChild(g); return; }
      var b = document.createElement('button'); b.className = 'wcard' + (human ? ' go' : '') + (hw && hw.w === id ? ' hint' : ''); b.dataset.pick = id; if (!human) b.disabled = true;
      b.innerHTML = slot(w.stem) + '<div class="wb"><b>' + esc(w.nm) + '</b><small>' + esc(cap(wtx(w.text))) + '</small><div class="costs"><em>Cost</em>' + costHtml(w.cost) + '</div></div>'; d.appendChild(b);
    });
    P.appendChild(d); fillArt(d);
  }
  function canAct() { return !U.busy && U.G && !U.G.over && !isAI(E.sideToAct(U.G)); }
  function dock() { dock0(); if (U.G && $('tokrow')) renderTokens(); placeSheet(); zoomRender(); if (window.TT_FG) TT_FG.ring(); }
  // phone: a choice that waits on you (progress token, who starts, discard, revive) opens as a sheet laid over the pyramid mat,
  // so the board never shrinks and the pyramid, the cities and the dock never overlap. "Hide" folds it to its title bar.
  function placeSheet() {
    var a = document.querySelector('.gx-app'), d = $('dock'), P = $('pyr'); if (!a || !d || !P) return;
    var G = U.G, on = !!(G && !G.over && (G.phase === 'play' || playView()) && G.pend.length && canAct() && !(G.x && TT_BOXUI.board(G))), was = a.classList.contains('ttsheet');
    if (on && !was && window.GX && GX.showDock) GX.showDock();
    a.classList.toggle('ttsheet', on);
    if (on !== was && G && (G.phase === 'play' || playView()) && P.children.length) { if (!on) d.style.cssText = ''; renderPyr(); }
    if (!on) { if (was) d.style.cssText = ''; return; }
    var r = P.getBoundingClientRect(), sw = Math.min(640, r.width); d.style.left = r.left + (r.width - sw) / 2 + 'px'; d.style.width = sw + 'px'; d.style.top = 'auto'; d.style.bottom = Math.max(0, innerHeight - r.bottom) + 'px'; var tr = $('tokrow').getBoundingClientRect(); d.style.maxHeight = r.bottom - Math.max(r.top, tr.height ? tr.bottom + 4 : 0) + 'px'; if (G.pend[0].type === 'first') { d.style.bottom = 'auto'; d.style.top = Math.max(r.top, tr.height ? tr.bottom + 4 : 0) + 'px'; }   // "who starts?" is about the free cards at the foot of the pyramid: it lies at the top, never on them
    // the sheet covers the pyramid only: the war track, both mats and the token row stay in view and tappable; more choices scroll with a fade cue
    var hk = d.querySelector('.picker .arm') || d.querySelector('.picker .hint'); if (hk && hk.scrollIntoView) try { hk.scrollIntoView({ block: 'nearest' }); } catch (e) { } // FIXED1: a long revive list scrolls; the hinted choice is brought into view
  }
  function instr(p, text, full) { if (U.narr) return; setInstr(whoTag(p), isAI(p) ? 'rival' : 'you', text, full); }
  function dock0() {
    var G = U.G, p = E.sideToAct(G), msg = $('msg'), sub = $('sub'), acts = $('acts'), dt = $('dt'); acts.innerHTML = ''; sub.textContent = '';
    if (G.over) { dt.textContent = 'Game over'; msg.textContent = 'Final result'; return; }
    var human = canAct(), pd = G.pend[0];
    dt.textContent = human ? (U.mode === 'two' ? name(p) + ': your move' : 'Your move') : isAI(p) ? name(p) + ' thinks' : 'Wait';
    if (!human && !U.narr && !isAI(p) && U.hold !== 'stage') setInstr('Please wait', 'info', 'One moment...');
    if (pd && human) setTimeout(function () { dt.textContent = msg.textContent; }, 0);
    if (!human) { msg.textContent = U.narr ? 'Turn in progress' : isAI(p) ? name(p) + ' is thinking...' : 'Wait...'; return; }
    var M = E.validMoves(G);
    var hp = (pd && U.hintsOn && U.hintShow && !U.tut && U.mode === 'cpu' && !isAI(p)) ? hintMove(G) : null, hc = function (id) { return hp && (hp.id === id || hp.who === id) ? ' hint' : ''; };
    if (pd && pd.type === 'first') {
      msg.textContent = 'Age ' + AGE[G.age] + ': who starts?'; instr(p, U.first ? TT_FG.line() : 'Choose who plays first in this age.');
      acts.innerHTML = '<button class="btn' + hc(p) + '" data-first="' + p + '">I start</button><button class="btn alt' + hc(1 - p) + '" data-first="' + (1 - p) + '">Rival starts</button>';
    } else if (pd && pd.type === 'token') {
      msg.textContent = 'Bonus token'; instr(p, 'Pick a bonus token: you keep it for the whole game.'); var l = pd.from === 'lib' ? pd.list : G.tokensUp;
      acts.innerHTML = '<div class="picker">' + l.map(function (t) { var d = BY[t]; return '<button class="tk' + (U.tokArm === t ? ' arm' : '') + hc(t) + '" data-token="' + t + '">' + slot(d.stem) + '<b>' + esc(d.nm) + '</b><small class="ds">' + esc(d.text) + '</small>' + (U.tokArm === t ? '<small class="go">Tap again to take it</small>' : '') + '</button>'; }).join('') + '</div>'; fillArt(acts);
    } else if (pd && pd.type === 'destroy') {
      msg.textContent = 'Discard a rival card'; instr(p, 'Pick one rival card to throw away.');
      acts.innerHTML = '<div class="picker">' + pd.list.map(function (t) { var d = BY[t]; return '<button class="tk' + hc(t) + '" data-destroy="' + t + '"><b>' + esc(d.nm) + '</b>' + esc(COLN[d.col]) + '</button>'; }).join('') + '</div>';
    } else if (pd && pd.type === 'revive') {
      msg.textContent = 'Revive a discarded card'; instr(p, 'Pick a thrown-away card to build for free.');
      acts.innerHTML = '<div class="picker">' + G.discard.map(function (t) { var d = BY[t]; return '<button class="tk' + (U.revArm === t ? ' arm' : '') + hc(t) + '" data-revive="' + t + '"><b>' + esc(d.nm) + '</b><small class="ds">' + esc(describe(d)) + '</small>' + (U.revArm === t ? '<small class="go">Tap again to build it free</small>' : '') + '</button>'; }).join('') + '</div>';
    } else if (pd && pd.type === 'ask') {
      TT_BOXUI.ask(p, pd);
    } else if (G.phase === 'draft') {
      msg.textContent = 'Wonder draft'; sub.textContent = ''; instr(p, U.first ? TT_FG.line() : G.lead ? 'Pick two. The leader gets the third.' : 'Pick a wonder. You get 4.');
    } else if (U.sel != null) {
      var cell = G.pyr[U.sel], c = BY[cell.id], bi = E.buildInfo(G, p, c), has = function (t, w) { return M.some(function (m) { return m.t === t && m.i === cell.i && (w == null || m.w === w); }); };
      msg.textContent = c.nm; sub.textContent = describe(c) + '. Cost: ' + (bi.chain ? 'free by chain' : bi.coins + ' coin' + (bi.coins === 1 ? '' : 's') + (bi.trade ? ' (' + bi.trade + ' for trade)' : ''));
      if (!U.first) instr(p, 'Build it, sell it, or raise a wonder.');
    } else {
      msg.textContent = 'Tap a glowing card'; sub.textContent = ''; var tip = TT_BOXUI.tip(p); if (tip) instr(p, tip, true); else instr(p, U.first ? TT_FG.line() : U.hintsOn && U.hintShow ? 'Take a glowing card. The star is good.' : 'Take a glowing card.');
    }
  }
  // ---------- zoom: the tapped card big, every detail, and the three ways to use it
  function chainOwned(G, p, c) { var src = TT.CARDS.filter(function (x) { return x.gives === c.from && G.players[p].cards.indexOf(x.id) >= 0; })[0] || TT.CARDS.filter(function (x) { return x.gives === c.from; })[0]; return src ? src.nm + ' (chain)' : 'its chain card'; }
  function chainLines(c) {
    var l = [];
    if (c.from) { var src = TT.CARDS.filter(function (x) { return x.gives === c.from; })[0]; l.push('Free to build if you own ' + (src ? src.nm : 'its chain card') + '.'); }
    if (c.gives) { var nx = TT.CARDS.filter(function (x) { return x.from === c.gives; }).map(function (x) { return x.nm; }); if (nx.length) l.push('Gives a chain symbol: ' + nx.join(', ') + ' will be free later.'); }
    return l;
  }
  // places on the table where a dragged card can go: your city (build), the bank (sell), your wonders
  function placeRects(z) {
    var p = E.sideToAct(U.G), pad = 3;
    return z.map(function (q) {
      var el = q.m.t === 'build' ? document.querySelector('#s' + p + ' .tab') : q.m.t === 'discard' ? bankEl() : document.querySelector('#s' + p + ' [data-wonder="' + q.m.w + '"]');
      var r = el ? el.getBoundingClientRect() : { left: 10, top: 10, width: 80, height: 44 }, w = Math.max(r.width + 2 * pad, q.m.t === 'wonder' ? 0 : 56), h = Math.max(r.height + 2 * pad, 46);
      return { l: r.left + r.width / 2 - w / 2, t: r.top + r.height / 2 - h / 2, w: w, h: h };
    });
  }
  function placesHtml(z, tag, attr) {
    return placeRects(z).map(function (r, k) {
      var q = z[k], a = attr(q, k);
      return '<' + tag + ' class="place k-' + q.m.t + (q.ok ? ' ok' : ' no') + '" ' + a + ' style="left:' + r.l + 'px;top:' + r.t + 'px;width:' + r.w + 'px;height:' + r.h + 'px"><span class="pl">' + q.h + '</span></' + tag + '>';
    }).join('');
  }
  // tap a card: it lifts, and your mat turns into a card slip: what it is, what it costs you, and the three things you can do with it
  function zoomRender() {
    var z = $('zoom'), G = U.G; if (!z) return;
    if (!G || U.sel == null || G.over || G.phase !== 'play' || G.pend.length || !canAct()) { U.wpick = false; U.ppick = false; if (!z.hidden) { z.hidden = true; z.innerHTML = ''; } return; }
    var p = E.sideToAct(G), cell = G.pyr[U.sel], c = BY[cell.id], bi = E.buildInfo(G, p, c), M = legal(G), gain = E.discardGain(G, p), coins = G.players[p].coins;
    var okB = M.some(function (m) { return m.t === 'build' && m.i === cell.i; }), wz = dropZones(cell.i).filter(function (q) { return q.m.t === 'wonder'; }), wok = wz.filter(function (q) { return q.ok; });
    var sl = $('slip'), tr = (sl.offsetWidth ? sl : $('s' + p)).getBoundingClientRect(), side = innerWidth < 1000 && innerHeight <= 520 && innerWidth > innerHeight, free = bi.chain || !bi.coins;
    if (sl.offsetWidth) { var ib = $('instr').getBoundingClientRect().bottom + 4; tr = new DOMRect(tr.left, ib, tr.width, tr.bottom - ib); }   // laptop: the order line stays in view above the card's buttons
    if (side) { var ir = $('instr').getBoundingClientRect(), mr = $('s0').getBoundingClientRect(); tr = new DOMRect(ir.left, ir.top, ir.width, mr.bottom - ir.top); }   // a phone on its side: the slip takes the whole left column
    var why = free ? (bi.chain ? 'Free: you own ' + chainOwned(G, p, c) + '.' : Object.keys(c.cost).length ? 'Free: your city makes what it needs.' : 'It costs nothing.') : okB ? 'You pay ' + plural(bi.coins, 'coin') + (bi.trade ? ' for what you lack.' : '.') : 'You need ' + plural(bi.coins, 'coin') + '. You have ' + coins + '.';
    if (U.first) why = TT_FG.why(G, c);
    var says = function (t) { return free ? t.replace(/, free if you own a chain symbol/, '') : t; }, full = G.built >= E.cap(G) && G.players[p].wonders.some(function (w) { return !w.card; });
    var hm = (U.hintsOn && U.hintShow && !U.tut && !isAI(p)) ? hintMove(G) : null; if (hm && hm.i !== cell.i) hm = null; // FIXED2: read before the Build button (was declared after it, so Build never glowed)
    var h = '<div class="lift" title="' + esc(cap(describe(c)) + '. ' + why) + '" style="left:' + tr.left + 'px;top:' + tr.top + 'px;width:' + tr.width + 'px;height:' + tr.height + 'px">';
    if (U.ppick) h += TT_BOXUI.plotPick(cell.i) + '</div>';
    else if (U.wpick && wok.length > 1) {
      h += '<div class="zhd"><b>Which wonder?</b></div><div class="zw">' + wok.map(function (q) { var n = E.wonderInfo(G, p, q.m.w).coins; return '<button class="zwb' + (hm && hm.w === q.m.w ? ' hint' : '') + '" data-a="wonder" data-w="' + q.m.w + '">' + (U.first ? '<small>' + esc(wtx(BY[q.m.w].text).split(',')[0] + (/,/.test(BY[q.m.w].text) ? ' +' : '')) + '</small>' : '') + slot(BY[q.m.w].stem) + '<b>' + esc(BY[q.m.w].nm) + '</b>' + (n ? tkn('coin', n) : '<span class="fr">Free</span>') + '</button>'; }).join('') + '</div></div>';
    } else {
      var w0 = wok[0], wi = w0 && E.wonderInfo(G, p, w0.m.w).coins;
      h += '<div class="zhd" style="--cc:var(--c-' + c.col + ')">' + (U.first ? '<span class="zone' + ((c.nm + tell(c) + why).length > 70 ? ' long' : '') + '"><b>' + esc(c.nm) + '.</b> ' + esc(cap(says(tell(c)))) + '. ' + esc(why) + '</span>' : '<b>' + esc(c.nm) + '</b><span>' + esc(cap(says(describe(c)))) + '</span>') + '<div class="zcard"><span class="pay' + (free ? ' fr' : okB ? '' : ' no') + '">' + (free ? 'Free' : tkn('coin', bi.coins)) + '</span></div></div><div class="zb3">';
      h += '<button class="btn zb' + (okB ? '' : ' off') + (hm && hm.t === 'build' ? ' hint' : '') + '" data-a="build"' + (okB ? '' : ' aria-disabled="true" data-why="' + esc(why) + '"') + '>Build<small>' + (free ? 'free' : okB ? 'pay ' + bi.coins + ' of ' + coins : 'need ' + bi.coins + ', have ' + coins) + '</small></button>';
      h += '<button class="btn zb sell' + (hm && hm.t === 'discard' ? ' hint' : '') + '" data-a="discard">Sell<small>+' + plural(gain, 'coin') + '</small></button>';
      h += '<button class="btn zb won' + (w0 ? '' : ' off') + (hm && hm.t === 'wonder' ? ' hint' : '') + '"' + (wok.length > 1 ? ' data-wpick="1"' : ' data-a="wonder"') + (w0 ? ' data-w="' + w0.m.w + '"' : ' aria-disabled="true" data-why="' + (wz.length ? 'No wonder you can afford right now. Sell the card for coins, or build it.' : (full ? 'Only ' + E.cap(G) + ' wonders can be built in a game, and they all stand.' : 'You have no wonders left to build.')) + '"') + '>Wonder<small>' + (wok.length > 1 ? 'choose 1 of ' + wok.length : w0 ? (wi ? 'pay ' + wi + ' of ' + coins : 'free') : wz.length ? 'too costly' : full ? 'all ' + E.cap(G) + ' built' : 'none left') + '</small></button>' + (G.halls ? TT_BOXUI.plotButton(cell.i) : '');
      h += '</div></div>';
    }
    z.innerHTML = h; z.hidden = false; var bn0 = $('banner'); if (bn0) bn0.style.display = 'none'; fillArt(z);
  }
  function liftDust(i) { var u = TTA.url('fx-lift-dust'), e = $('c' + i); if (!u || !e) return; var r = e.getBoundingClientRect(), f = document.createElement('div'); f.className = 'fxa'; f.style.cssText = 'left:' + (r.left + r.width / 2 - 23) + 'px;top:' + (r.bottom - 30) + 'px;background-image:url("' + u + '")'; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1000); }
  function closeZoom() { if (U.sel == null) return; U.sel = null; renderPyr(); dock(); }
  function setClean() { var a = document.querySelector('.gx-app'); if (!a || !U.G) return false; var on = (!(canAct() && U.G.pend.length) || !!U.G.x && TT_BOXUI.board(U.G)) && !U.G.over, was = a.classList.contains('ttclean'); a.classList.toggle('ttclean', on); return on !== was; }
  // a wonder of a box may ask something when it is chosen: then the table shows, not the draft
  function playView() { var G = U.G; return !!(G.x && G.phase === 'draft' && G.pend.length && canAct()); }
  function render(flips) {
    var G = U.G; if (!G) return; setClean();
    strip(0); strip(1); renderMil(); renderTokens(); renderScore();
    $('bd').classList.toggle('drafting', G.phase === 'draft' && !playView() || U.hold === 'draft'); $('bd').classList.toggle('fgcalm', stg() === 1 && !U.first.quiet);   // explained in the next stage: a little quieter
    if (G.phase === 'draft' && !playView()) renderDraft(); else renderPyr(flips);
    dock(); logRender(); drawMarks();
    SND.sync(); if (G.over && !U.narr) showResult();
  }

  // ---------- moves + animation
  function rectOf(id) { var e = $(id); return e ? e.getBoundingClientRect() : null; }
  function flyCard(fromRect, html, to, done, src) {
    if (!fromRect || !to) { if (done) done(); return; } mark(to); if (calm()) { if (done) done(); return; } var soft = to.classList.contains('cc') || to.classList.contains('wt'); if (soft) to.style.opacity = '.25'; var g = document.createElement('div'); g.className = src ? 'card v4 face ghost' + (src.classList.contains('sm') ? ' sm' : '') + ['lg', 'low', 'tiny'].map(function (k) { return src.classList.contains(k) ? ' ' + k : ''; }).join('') : 'card v4 ghost'; g.style.cssText = (src ? src.style.cssText : '') + ';left:' + fromRect.left + 'px;top:' + fromRect.top + 'px;width:' + fromRect.width + 'px;height:' + fromRect.height + 'px;--cw:' + fromRect.width + 'px';
    g.innerHTML = html; fillArt(g); document.body.appendChild(g); var tr = to.getBoundingClientRect(), sc = Math.max(0.25, Math.min(1, tr.height / fromRect.height));
    var dx = tr.left + tr.width / 2 - (fromRect.left + fromRect.width / 2), dy = tr.top + tr.height / 2 - (fromRect.top + fromRect.height / 2), ms = Math.max(60, Math.min(900, delay() + 50)); if (src) g.dataset.col = src.dataset.col;
    var a = g.animate([{ transform: 'translateY(-12px) scale(1.12) rotate(-3deg)', opacity: 1 }, { transform: 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - 30) + 'px) scale(' + (1 + sc) / 2 + ') rotate(4deg)', opacity: 1, offset: 0.6 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 0.9 }], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)' });
    a.onfinish = function () { g.remove(); if (soft) to.style.opacity = ''; if (done) done(); try { to.animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); } catch (e) { } };
  }
  function flyCoins(from, to, n) {
    if (!from || !to || !n || calm()) return; var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), u = TTA.url('coin'); if (!u) return;
    for (var k = 0; k < Math.min(5, n); k++) (function (k) {
      var c = document.createElement('i'); c.className = 'flycoin'; c.style.cssText = 'left:' + (a.left + a.width / 2 - 11) + 'px;top:' + (a.top + a.height / 2 - 11) + 'px;background-image:url("' + u + '")'; document.body.appendChild(c);
      var dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
      var an = c.animate([{ transform: 'none' }, { transform: 'translate(' + dx / 2 + 'px,' + (dy / 2 - 40) + 'px) scale(1.2)', offset: 0.5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }], { duration: Math.max(60, Math.min(700, delay() * 0.8 + 20)), delay: k * 90, easing: 'ease-in-out', fill: 'backwards' });
      an.onfinish = function () { c.remove(); };
    })(k);
  }
  function landAt(p, ev) { var s = $('s' + p); if (!s) return null; if (ev.t === 'wonder' || ev.t === 'pick') return s.querySelector('[data-wonder="' + ev.w + '"]') || s; if (ev.t === 'discard') return bankEl() || s; var e = s.querySelector('[data-id="' + ev.id + '"]') || s.querySelector('.tab'); return e && e.offsetWidth ? e : s.querySelector('.pt') || s; }
  function popNum(txt, near, kind) {
    if (!near) return; var r = near.getBoundingClientRect(), e = document.createElement('div'); e.className = 'pop-n' + (kind ? ' ' + kind : '') + (txt.charAt(0) === '-' ? ' neg' : ''); e.textContent = txt; document.body.appendChild(e);
    e.style.left = Math.max(4, Math.min(innerWidth - e.offsetWidth - 4, r.left + r.width / 2 - e.offsetWidth / 2)) + 'px'; e.style.top = (kind ? r.bottom - 6 : Math.max(4, r.top - 24)) + 'px'; setTimeout(function () { e.remove(); }, 1000);
    document.querySelectorAll('#acts button, #zoom .zb, #dock .gx-ibtn').forEach(function (bt) { var br = bt.getBoundingClientRect(), er = e.getBoundingClientRect(); if (br.width && er.right > br.left && er.left < br.right && er.bottom + 2 > br.top && er.top < br.bottom + 30) e.style.top = Math.max(4, br.top - er.height - 32) + 'px'; });
  }
  function lineOf(ev, G) {
    var nm = function (p) { return name(p); };
    switch (ev.t) {
      case 'pick': return nm(ev.p) + ' takes ' + BY[ev.w].nm;
      case 'build': return nm(ev.p) + ' builds ' + BY[ev.id].nm + (ev.paid ? ' (' + ev.paid + '$)' : ev.chain ? ' (chain)' : '');
      case 'discard': return nm(ev.p) + ' sells ' + BY[ev.id].nm + ' (+' + ev.n + '$)';
      case 'wonder': return nm(ev.p) + ' raises ' + BY[ev.w].nm;
      case 'token': return nm(ev.p) + ' takes ' + BY[ev.id].nm;
      case 'mil': return 'Conflict pawn moves ' + ev.n + ' toward ' + nm(ev.p);
      case 'loot': return nm(ev.p) + ' loses ' + ev.n + ' coins to looting';
      case 'destroy': return BY[ev.id].nm + ' is discarded from ' + nm(ev.p);
      case 'revive': return nm(ev.p) + ' revives ' + BY[ev.id].nm;
      case 'box': return TT_BOXUI.say(ev, nm, function (p, a, b) { return b; });
      case 'age': return 'Age ' + AGE[ev.age] + ' begins';
      case 'first': return nm(ev.who) + ' will start the age';
      case 'end': return 'Game over: ' + ev.reason;
    }
    return '';
  }
  // ---------- the table rests after a rival move until a tap (cpu games only)
  var PILLS = '.gx-bar, .gx-drawer, #peek, #start, #res, #tapskip';
  function clearRest() { clearTimeout(U.restT); U.restT = 0; U.rest = null; ['tapgo', 'tapskip'].forEach(function (id) { var e = $(id); if (e) e.remove(); }); }
  function showPill(id, text) {
    var bd = againHome(); if (!bd) return; var g = document.createElement(id === 'tapgo' ? 'div' : 'button'); g.id = id; g.textContent = text; if (id !== 'tapgo') g.type = 'button'; bd.appendChild(g);
  }
  // the rival's move rests on the table, then the game goes on by itself; a tap hurries it
  function rest(fn) {
    clearRest(); var go = function () { if (U.rest !== go) return; clearRest(); fn(); }, more = isAI(E.sideToAct(U.G)), v = speed();
    U.rest = go; if (more && !U.skipTo) showPill('tapskip', 'Skip to my turn');
    if (U.skipTo || v !== 'wait') { U.restT = setTimeout(go, U.skipTo ? 0 : v === 'fast' ? 500 : U.first ? 1500 : 900); return; }
    showPill('tapgo', 'Tap to go on');
  }
  // what the rival changed stays ringed until I make my move; "Show again" plays his turn once more on a copy of the table
  function againHome() { var l = $('slip'); return l && l.offsetWidth ? l : document.querySelector('#s0 .tab'); }   // the free end of my city row: covers no card
  function marksOf(evs) { return evs.map(function (e) { return e.t === 'build' || e.t === 'revive' ? '#s1 [data-id="' + e.id + '"]' : e.t === 'token' ? '#s1 [data-id="' + e.id + '"]' : e.t === 'discard' ? '#bankp' : e.t === 'wonder' || e.t === 'pick' ? '#s1 [data-wonder="' + e.w + '"]' : e.t === 'mil' ? '#pawn' : e.t === 'loot' ? '#coins' + e.p : ''; }).filter(Boolean); }
  function drawMarks() {
    document.querySelectorAll('.rvnew').forEach(function (e) { e.classList.remove('rvnew'); }); U.marks.forEach(function (q) { var e = document.querySelector(q); if (e) e.classList.add('rvnew'); });
    var on = U.mode === 'cpu' && !U.tut && U.lastRival.length && !U.replay && canAct() && !U.G.pend.length, b = $('again'), h = againHome(); if (!on || !h) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'again'; b.type = 'button'; b.textContent = 'Show again'; b.setAttribute('aria-label', "Show the rival's last turn again"); } if (b.parentNode !== h) h.appendChild(b);
  }
  function replay() {
    var L = U.lastRival; clearTimeout(U.idleT); U.replay = { G: U.G, logs: U.logs, marks: U.marks, hint: U.hintShow, q: L.slice() }; U.logs = U.logs.slice(); U.marks = []; U.sel = null; U.hintShow = false; U.busy = true; U.G = E.clone(L[0].G); render(); replayNext();
  }
  function dropReplay() { var R = U.replay; if (!R) return; U.replay = null; U.hold = null; U.disp = null; U.flips = null; U.G = R.G; U.logs = R.logs; U.marks = R.marks; U.hintShow = R.hint; }
  function replayNext() {
    var x = U.replay.q.shift(), seq = U.seq; if (!x) { dropReplay(); U.busy = false; U.skipTo = false; render(); after(); return; }
    U.busy = true; narrate([intent(U.G, 1, x.m)], function () { if (seq !== U.seq) return; U.busy = false; doMove(x.m); });
  }
  function intent(G, p, m) { return { tag: whoTag(p), kind: 'rival', text: intentLine(G, p, m), ms: 1500, fn: function () { var w = m.i != null ? $('c' + m.i) : m.t === 'pick' ? document.querySelector('[data-pick="' + m.w + '"]') : null; if (w) w.classList.add('aipick'); if (m.t === 'wonder') mark(landAt(p, { t: 'wonder', w: m.w })); } }; }
  function doMove(m) {
    var G = U.G, p = E.sideToAct(G), prevUp = {}, snap = snapState(), srcEl = null, src = { pick: {}, fly: function (to, done) { if (done) done(); } };
    document.querySelectorAll('#draft [data-pick]').forEach(function (e) { var r = e.getBoundingClientRect(), a = slot(BY[e.dataset.pick].stem); src.pick[e.dataset.pick] = function (to) { flyCard(r, a, to); }; });
    if (m.i != null) srcEl = $('c' + m.i); else if (m.t === 'pick') srcEl = document.querySelector('[data-pick="' + m.w + '"]'); else if (m.t === 'token') srcEl = [].filter.call(document.querySelectorAll('#tokrow [data-tok="' + m.id + '"], #acts [data-token="' + m.id + '"] .art'), function (e) { return e.offsetWidth; })[0];
    if (srcEl && srcEl.getBoundingClientRect().width > 4) {
      var pre = srcEl.getBoundingClientRect(), c = m.i != null ? BY[G.pyr[m.i].id] : null, html, own = srcEl; if (c) { var cp = srcEl.cloneNode(true); cp.querySelectorAll('.bv').forEach(function (e) { e.remove(); }); html = cp.innerHTML; } else html = slot(BY[m.w || m.id].stem);
      src.fly = function (to, done) { flyCard(pre, html, to, done, c && own); };   // the card itself flies, with the face it had on the table
    }
    G.pyr.forEach(function (c) { prevUp[c.i] = c.up; });
    if (p === 0) { U.marks = []; U.lastRival = []; } else if (U.mode === 'cpu' && !U.tut && !U.replay && G.phase === 'play') U.lastRival.push({ G: E.clone(G), m: m });
    if (U.first && p === 0) TT_FG.before(G);
    if (m.t === 'build') { G.tag = G.tag || {}; G.tag[G.pyr[m.i].id] = priceTag(G, BY[G.pyr[m.i].id]).h; }   // the price the table showed stays on the card
    var rated = (U.hintsOn && (U.first || U.hintShow) && !U.tut && U.mode === 'cpu' && p === 0 && G.phase === 'play' && !G.pend.length && m.i != null) ? rateMove(G, p, m) : null; var say = U.first && rated && rated.g === 'poor' ? TT_FG.comment(G, m) : ''; if (U.first) rated = null;   // the first game says it in its own words, about this card only, before the rival moves
    if (U.tut && p === 0 && window.TT_TUTOR && TT_TUTOR.beforePlayerMove) TT_TUTOR.beforePlayerMove(G, m);
    E.apply(G, m); U.sel = null; U.wpick = false; U.fingerDone = true; U.seq++; clearRest(); U.hintShow = false; clearTimeout(U.idleT);
    U.busy = true; U.narr = true; U.mover = p; U.disp = snap; U.flips = G.pyr.filter(function (c) { return c.up && !prevUp[c.i] && !c.taken; }).map(function (c) { return c.i; });
    G.ev.forEach(function (ev) { var l = lineOf(ev, G); if (l) { U.logs.push(l); G.log.push(l); } }); if (rated) U.logs.push('Coach: ' + rated.t);
    var evs = G.ev.slice(), items = moveItems(G, evs, p, snap, src); if (p === 1 && U.mode === 'cpu' && !U.tut) U.marks = U.marks.concat(marksOf(evs));
    if (evs.some(function (e) { return e.t === 'age'; })) { U.flips = null; U.hold = snap.draft ? 'draft' : 'age'; if (srcEl) srcEl.style.visibility = 'hidden'; if (snap.draft) document.querySelectorAll('#draft .wcard').forEach(function (e) { e.style.visibility = 'hidden'; }); }
    var end = function () { if (U.first && TT_FG.stageEnd()) return; U.disp = null; U.flips = null; if (U.hold) { U.hold = null; $('bd').classList.remove('drafting'); if (!G.over) renderPyr(); }
      var rv = isAI(p) && !G.over; if (rv) U.rivalRun = evs.some(function (e) { return e.t === 'age'; }) ? 1 : U.rivalRun + 1; var hold = rv && items.length && U.mode === 'cpu' && !U.tut && delay() >= 300;
      if (!hold) U.busy = false; if (G.over) { render(); return; } strip(0); strip(1); renderMil(); drawMarks();
      if (hold) { setInstr(items[0].tag, items[0].kind, items[0].text); rest(function () { U.busy = false; after(); }); return; }
      after(); };
    if (rated && rated.g === 'poor') items.push({ tag: 'Coach', kind: 'info', text: rated.t }); // the line after a weak move only; every rating is in the log
    if (say) items.push({ tag: 'You', kind: 'you', text: say, ms: 1900 });
    render(); dock0Lock(); if (U.tut && window.TT_TUTOR && TT_TUTOR.afterMove) { try { TT_TUTOR.afterMove(G, evs, p, snap, m); } catch (e) { console.error(e); } }
    if (G.over && delay() < 300) { U.narr = false; end(); return; }
    narrate(items, end);
  }
  // Advice comes only from the Hint button. An idle player gets no star and no "best" words: the line just says "Take a glowing card."
  function armIdle() { clearTimeout(U.idleT); }
  function showHint() { clearTimeout(U.idleT); U.hintShow = true; if (!U.G || U.G.over) return; if (U.G.phase !== 'draft') renderPyr(); render0(); }
  function dock0Lock() { $('acts').innerHTML = ''; var z = $('zoom'); if (z && !z.hidden) { z.hidden = true; z.innerHTML = ''; } }
  function after() {
    if (U.replay) { replayNext(); return; }
    var G = U.G; if (U.first && TT_FG.stageEnd()) return; if (G.over) return; var pk = $('peek'); if (pk && pk.querySelector('[data-goalgo]')) pk.hidden = true;   // the game goes on: the goal window is done
    var p = E.sideToAct(G); clearTimeout(U.aiTimer);
    if (G.phase === 'play' && !G.pend.length && U.lastSide !== p) { U.lastSide = p; /* FIXED4: no turn pill; the instruction line names whose turn it is */ }
    if (G.phase === 'play' && G.pend.length && U.lastSide !== p) U.lastSide = p;
    if (isAI(p)) {
      U.busy = true; render0(); var seq = U.seq; 
      U.aiTimer = setTimeout(function () {
        if (seq !== U.seq || U.G !== G) return;
        if ((window.GXR && GXR.isOpen()) || (U.tut && window.TT_TUTOR && TT_TUTOR.holdRival && TT_TUTOR.holdRival())) { U.busy = false; U.aiTimer = setTimeout(function () { if (seq === U.seq && U.G === G) after(); }, 300); return; } // the guided game: the rival waits while a rule bubble is up
        var rng = function () { return E.rnd(G); }, lv = U.first ? 'easy' : U.lvl, m = (U.first && TT_FG.rival(G, rng)) || (U.tut && window.TT_TUTOR && TT_TUTOR.rivalMove && TT_TUTOR.rivalMove(G)) || (U.camp ? AI.pick(G, U.camp.opponent.skill, rng, U.camp.opponent.aiStyle) : AI.pick(G, lv, rng));
        if (!m) { U.busy = false; return; }
        narrate([intent(G, p, m)],
          function () { if (seq !== U.seq || U.G !== G) return; U.busy = false; doMove(m); });
      }, delay() >= 300 ? 300 : stepMs());
    } else { U.rivalRun = 0; U.skipTo = false; U.busy = false; if (U.first) TT_FG.save(G); render0(); armIdle(); if (U.tut && window.TT_TUTOR && TT_TUTOR.onTurn) TT_TUTOR.onTurn(G); }
  }
  // the star on the computer's best pick among the glowing cards (only on your turn)
  function markBest() {
    var P = $('pyr'); if (!P) return; P.querySelectorAll('.bv').forEach(function (e) { e.remove(); }); P.querySelectorAll('.card.best').forEach(function (e) { e.classList.remove('best'); });
    var G = U.G; if (!U.hintsOn || !U.hintShow || !G || G.phase !== 'play' || G.pend.length || !canAct()) return;
    try { var bm = hintMove(G); if (bm && bm.i != null) { var e = $('c' + bm.i); if (e && e.classList.contains('av')) { e.classList.add('best'); e.insertAdjacentHTML('beforeend', '<i class="bv" title="Best value">&#9733;</i>'); } } } catch (er) { }
  }
  function render0() { if (U.G.x && U.G.phase === 'draft' && $('bd').classList.contains('drafting') === playView()) { render(); return; } if (setClean() && U.G.phase !== 'draft') renderPyr(); dock(); renderScore(); markBest(); if (U.G.phase !== 'draft' || playView()) { var P = $('pyr'); P.querySelectorAll('.card.av').forEach(function (e) { e.classList.toggle('dim', !canAct() || U.G.pend.length > 0 && !(U.G.x && TT_BOXUI.board(U.G))); }); } else renderDraft(); strip(0); strip(1); drawMarks(); if (window.TT_FG) TT_FG.ring(); }
  // drop everything that is under way (Undo, I know this)
  function reset() { dropReplay(); U.marks = []; U.lastRival = []; clearTimeout(U.nt); clearTimeout(U.aiTimer); clearTimeout(U.idleT); clearRest(); clearToast(); U.seq++; U.narr = false; U.skipNarr = null; U.busy = false; U.disp = null; U.flips = null; U.hold = null; U.sel = null; U.wpick = false; U.hintShow = false; U.mover = null; U.rivalRun = 0; U.skipTo = false; }

  // ---------- screens
  function showStart() {
    dropReplay(); var s = $('start'); if (window.TT_TUTOR && TT_TUTOR.cancel) TT_TUTOR.cancel(); clearRest(); clearTimeout(U.aiTimer); U.busy = true; U.camp = null; U.first = null; TT_FG.ring(); $('res').hidden = true; s.hidden = false; bgSlot(s, 'table-wood'); $('zoom').hidden = true;
    var lv = U.lvl, prog = '';
    if (window.TT_JOURNEY) prog = TT_JOURNEY.line();
    var sv = TT_FG.saved(), fd = TT_FG.done(), sub = sv ? 'Continue: stage ' + sv.stage + ' of 4' : 'A whole game, explained as you play';
    var seg = '<div class="seg" id="lvls">' + ['easy', 'medium', 'normal', 'hard'].map(function (l) { return '<button class="btn alt' + (l === lv ? ' on' : '') + '" data-lvl="' + l + '" aria-pressed="' + (l === lv) + '">' + l + '</button>'; }).join('') + '</div>';
    s.innerHTML = '<div class="lid" id="lid"><h1>Twin Thrones</h1></div><p>Build the better city. Most points wins.</p>' +
      (fd ? '' : '<button class="btn go big fgo" data-first-go="1" data-a="learn">First game: learn in 4 stages<small>' + sub + '</small></button>') +
      '<button class="btn big ' + (fd ? 'go' : 'alt') + '" data-start="1" data-a="play">Play<small class="boxl">' + esc(TT_BOXUI.label()) + '</small></button>' + seg +
      '<div class="tgrid"><button class="btn alt sm" data-story="1"><b>Journey</b><span>' + esc(prog) + '</span></button>' + (fd ? '<button class="btn alt sm" data-first-go="1"><b>First game: learn in 4 stages</b><span>' + sub + '</span></button>' : '') + '<button class="btn alt sm" data-start="2">Two players</button><button class="btn alt sm" data-solo="1"><b>Play alone</b><span>A very hard paper leader</span></button><button class="btn alt sm" data-start="0">Watch</button><button class="btn alt sm" data-a="boxes"><b>Boxes and cards</b><span class="boxl">' + esc(TT_BOXUI.label()) + '</span></button><button class="btn alt sm" data-gx="rulesd">How to play</button><button class="btn alt sm" data-practise="1">Practise one rule</button><button class="btn alt sm snd" data-snd="1" aria-label="Sound">' + sndLabel() + '</button></div>';
    U.tut = false; SND.sync(); bgSlot($('lid'), 'title-bg');
  }
  function sndLabel() { return 'Sound: ' + (SND.isOn() ? 'on' : 'off'); }
  var FLAVOUR = (window.CAMPAIGN && CAMPAIGN.quick && CAMPAIGN.quick.intro) || ['Two thrones stand empty. Draft your wonders, then out-build the rival.'];
  // mode: cpu, two, watch, or solo (against the paper leader: he sits in the computer's seat). x: the add-on boxes by name, for tests and scenes; without it, the player's choice
  function newGame(mode, seed, camp, x) {
    U.solo = mode === 'solo'; if (U.solo) mode = 'cpu'; x = x || (U.solo ? TT_BOXUI.solo() : TT_BOXUI.chosen());
    try { localStorage.setItem('tt_seen', '1'); } catch (e) { } U.mode = mode; U.ai = [mode === 'watch', mode !== 'two']; if (!U.firstKeep) U.first = null; U.firstKeep = false; U.G = U.firstG || E.newGame({ seed: seed, first: U.tut || U.first ? 0 : undefined, x: camp || U.tut || U.first ? undefined : x, leader: TT_BOXUI.leader(), rule: camp && camp.setup.rule, wonders: camp && camp.setup.wonders }); U.firstG = null; U.camp = camp || null; U.finished = false; U.marks = []; U.lastRival = []; U.replay = null; U.logs = []; U.sel = null; U.fingerDone = false; U.busy = false; U.disp = null; U.flips = null; U.hold = null; U.mover = null; U.wpick = false; U.seq++; clearRest(); U.rivalRun = 0; U.skipTo = false; U.narr = false; U.lastSide = null; clearTimeout(U.nt); if (!U.tut) U.rivalName = U.G.lead ? BY[U.G.lead.id].nm.replace(/^The /, '') : null;
    $('start').hidden = true; $('res').hidden = true; buildBoard(); render();
    var fl = camp ? (camp.goal.type === 'win' ? '' : 'Goal: ' + camp.goal.text + ' ') + camp.stop.new : FLAVOUR[Math.floor(Math.random() * FLAVOUR.length)];
    if (U.tut || U.first) { after(); return; }
    if (!camp && delay() >= 300) { U.busy = true; setInstr('New game', 'info', 'Read the goal, then tap Got it.'); peek(goalHtml() + '<button class="btn" data-goalgo="1">Got it</button>', true, true); return; }
    U.busy = true; narrate([{ tag: 'The duel', kind: 'info', text: fl, extra: camp ? 1500 : 500 }], function () { U.busy = false; after(); });
  }
  // the climax: totals count up row by row (tap anywhere on the table to jump to the end)
  function countUp(r) {
    var cells = [].slice.call(r.querySelectorAll('.cu')), t0 = performance.now(), dur = Math.max(300, delay() * 1.6), seq = U.seq;
    function fin() { cells.forEach(function (c) { c.textContent = c.dataset.n; }); }
    function tick(now) { if (seq !== U.seq) return; var k = Math.min(1, (now - t0) / dur); cells.forEach(function (c) { c.textContent = Math.round(+c.dataset.n * k); }); if (k < 1) requestAnimationFrame(tick); else fin(); }
    var tb = r.querySelector('table'); if (tb) tb.addEventListener('click', fin); requestAnimationFrame(tick);
  }
  function resultLine(G) {
    var me = U.mode === 'cpu', w = G.winner, who = me ? name(1) : '';
    if (w < 0) return 'Neither crown falls. The river city and the hill city share the night.';
    if (!me) return name(w) + ' raises the crown and the other city kneels.';
    if (G.reason === 'military') return w === 0 ? 'Your banners reach their gate. ' + who + ' hands over the keys.' : 'Their banners reach your gate. The city falls before dawn.';
    if (G.reason === 'halls') return w === 0 ? 'Every hall speaks for you. The crown follows.' : 'Every hall speaks for ' + who + '. Break his hold on one next time.';
    if (G.reason === 'science') return w === 0 ? 'Six symbols, one great discovery. The scholars crown you.' : who + "'s scholars solve what yours could not.";
    var sa = G.final ? G.final[0] : E.score(G, 0), sb = G.final ? G.final[1] : E.score(G, 1), LB = { blue: 'civic cards', green: 'science cards', yellow: 'trade cards', guild: 'guilds', wonder: 'wonders', token: 'science bonuses', coins: 'coins', mil: 'war points', gods: 'gods', halls: 'halls', leader: 'the leader bonus' };
    function lead(x, y) { return Object.keys(LB).filter(function (k) { return x[k] > y[k]; }).sort(function (i, j) { return (x[j] - y[j]) - (x[i] - y[i]); }).slice(0, 2).map(function (k) { return LB[k] + ' (+' + (x[k] - y[k]) + ')'; }).join(' and '); }
    var ld = w === 0 ? lead(sa, sb) : lead(sb, sa);   // the WINNER's leads over the loser
    if (G.reason === 'tiebreak') return w === 0 ? 'Level on points, and your civic points decided it, ' + sa.blue + ' to ' + sb.blue + '.' : 'Level on points, and ' + who + "'s civic points decided it, " + sb.blue + ' to ' + sa.blue + '. Civic cards break ties: build more of them.';
    if (w === 0) return 'The crown is yours' + (ld ? ': ' : '.') + (ld ? 'you led on ' + ld + '.' : '');
    return who + ' wins by ' + (sb.total - sa.total) + (ld ? ', ahead on ' + ld + '. Close that gap to turn it around.' : '.');
  }
  function shortWhy(G, a, b) {   // one line, true for each end type: war, science, points, civic tie-break, draw
    var cpu = U.mode === 'cpu';
    if (G.winner < 0) return 'A draw: ' + a.total + ' to ' + b.total + ' points and ' + a.blue + ' civic points each.';
    var w = G.winner === 0 ? a : b, l = G.winner === 0 ? b : a, wn = cpu ? (G.winner === 0 ? 'You' : name(1)) : name(G.winner), win = (cpu && G.winner === 0) ? ' win' : ' wins';
    if (G.reason === 'military') return wn + (cpu && G.winner === 0 ? ' won' : ' won') + ' by war: the pawn reached the capital.';
    if (G.reason === 'science') return wn + ' won by science: six different symbols.';
    if (G.reason === 'halls') return wn + ' won in the Assembly: all six halls.';
    if (G.reason === 'tiebreak') return 'Tie ' + w.total + '-' + l.total + ': ' + wn + win + ' on civic points ' + w.blue + ' to ' + l.blue + '.';
    return wn + ' won ' + w.total + ' to ' + l.total + ' on points.';   // what decided it stands in resultLine below
  }
  function reasonText(G) {
    var mine = U.mode === 'cpu' ? G.winner === 0 : true; return { military: mine ? 'Military supremacy: the conflict pawn reached the rival capital.' : 'Military supremacy: the conflict pawn reached your capital.', science: 'Science supremacy: six different symbols.', halls: 'All six halls.', points: 'Victory on points.', tiebreak: 'Tied on points, won on civic points.', draw: 'A perfect draw.' }[G.reason] || G.reason;
  }
  function showResult() {
    var G = U.G, r = $('res'); if (!r.hidden) return; clearToast(); clearTimeout(U.aiTimer); U.busy = true;
    if (U.camp && window.GXC && GXC.active()) { if (!U.finished) { U.finished = true; if (!U.tut) SND.play(G.winner === 0 ? 'win' : 'lose'); setTimeout(function () { GXC.finish(G); }, 900); } return; }
    r.hidden = false;
    var win = G.winner >= 0 && (U.mode !== 'cpu' || G.winner === 0); if (!U.tut) SND.play(win ? 'win' : 'lose');
    var head = G.winner < 0 ? 'A draw' : U.mode === 'cpu' ? (G.winner === 0 ? 'You win!' : name(1) + ' wins') : name(G.winner) + ' wins!';
    var a = G.final ? G.final[0] : E.score(G, 0), b = G.final ? G.final[1] : E.score(G, 1), wp = G.winner < 0 ? 0 : G.winner;
    // W492: the winner's city first (their board, portrait and best cards), one short reason, the full table folded below
    var top = G.players[wp].cards.map(function (id) { return BY[id]; }).filter(function (c) { return c.col !== 'brown' && c.col !== 'grey'; }).slice(-4).concat(G.players[wp].wonders.filter(function (w) { return w.card; }).map(function (w) { return BY[w.id]; }).slice(0, 2)).slice(-5);
    var h = '<div class="rbx"><div class="rcity" id="rcity"><span class="rpt">' + slot('portrait-p' + (wp + 1)) + '</span><div class="rcards">' + top.map(function (c) { return '<span class="rc">' + slot(c.stem) + '</span>'; }).join('') + '</div></div><h2>' + esc(head) + '</h2>' + (U.first ? '<p class="sm">' + (/^(military|science)$/.test(G.reason) ? 'The game ended early' : 'Stage 4 of 4 done') + '</p>' : '') + '<p class="rwhy">' + esc(shortWhy(G, a, b)) + '</p>';
    h += '<details class="rtab"' + (U.tut || U.first ? ' open' : '') + '><summary>Full score</summary><table><tr><th></th><th>' + esc(U.mode === 'cpu' ? 'You' : name(0)) + '</th><th>' + esc(name(1)) + '</th></tr>';
    [['Civic cards', 'blue'], ['Science', 'green'], ['Trade cards', 'yellow'], [G.x && G.x.x3 ? 'Great shrines' : 'Guilds', 'guild'], ['Gods', 'gods'], ['Halls', 'halls'], ['Leader', 'leader'], ['Wonders', 'wonder'], ['Science bonus', 'token'], ['Coins', 'coins'], ['War', 'mil']].forEach(function (k) { if (!a[k[1]] && !b[k[1]]) return; h += '<tr><td>' + k[0] + (U.first ? '<small class="rwhyrow">' + TT_FG.row(k[1]) + '</small>' : '') + '</td><td class="cu" data-n="' + a[k[1]] + '">0</td><td class="cu" data-n="' + b[k[1]] + '">0</td></tr>'; });
    h += '<tr class="tot"><td>Points</td><td class="cu" data-n="' + a.total + '">0</td><td class="cu" data-n="' + b.total + '">0</td></tr></table></details>' + (G.reason === 'military' || G.reason === 'science' || G.reason === 'halls' ? '<p class="sm">An early ' + ({ military: 'war', science: 'science', halls: 'Assembly' }[G.reason]) + ' win: points do not decide this game.</p>' : G.winner < 0 ? '<p class="sm">A tie: same points and same civic points, so nobody wins.</p>' : '');
    var nudge = ''; if (U.first) TT_FG.finished(); if (!U.tut && !U.camp && !U.first && !U.solo && U.mode === 'cpu' && (U.lvl === 'easy' || U.lvl === 'medium')) { var nx = U.lvl === 'easy' ? 'medium' : 'normal', nk = 'tt_w_' + U.lvl, ew = 0; try { ew = G.winner === 0 ? (+localStorage.getItem(nk) || 0) + 1 : 0; localStorage.setItem(nk, ew); } catch (e) { ew = G.winner === 0 ? 1 : 0; } if (ew >= 2) nudge = '<p class="sm">You beat ' + U.lvl[0].toUpperCase() + U.lvl.slice(1) + ' ' + ew + ' times in a row. Try ' + nx[0].toUpperCase() + nx.slice(1) + '?</p><button class="btn alt" data-trylvl="' + nx + '">Play ' + nx[0].toUpperCase() + nx.slice(1) + '</button>'; }
    h += nudge + '<p class="line">' + esc(resultLine(G)) + '</p>' + (U.first ? '<div class="firstacts"><button class="btn" data-start="1">Play the full game</button></div><button class="btn alt" data-again="1">First game again</button>' : '<button class="btn" data-again="1">Play again</button>') + '<button class="btn alt" data-title="1">Title</button></div>'; r.innerHTML = h; bgSlot($('rcity'), 'city-board-p' + (wp + 1)); fillArt(r); countUp(r); if (U.tut && window.TT_TUTOR && TT_TUTOR.onResult) TT_TUTOR.onResult(G);
  }

  // ---------- drawers
  function logRender() { var b = $('logbox'); b.innerHTML = '<ol>' + U.logs.slice(-80).reverse().map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>'; }
  function cardsRender() {
    var b = $('cardsbox'), xk = JSON.stringify(U.G && U.G.x || {}); if (b.dataset.done === xk) return; b.dataset.done = xk; var h = '';
    [1, 2, 3].forEach(function (a) { h += '<h3>Age ' + AGE[a] + '</h3><div class="ref" id="ref' + a + '"></div>'; }); b.innerHTML = h;
    TT.CARDS.concat(TT.XCARDS.filter(function (c) { return U.G && U.G.x && U.G.x[c.x]; })).forEach(function (c) { var w = document.createElement('div'); w.className = 'rc'; w.appendChild(cardEl(c, 104)); $('ref' + c.age).appendChild(w); });
  }
  function menuRender() {
    var b = $('menubody'); if (!b) return;
    var v = speed();
    GX.short('menud', b, function () { return [['Rules', 'menu:rules'], ['Log', 'menu:log'], ['Boxes and cards', 'menu:boxes'], ['Restart game', 'menu:restart'], ['Leave to the title', 'menu:title']]; }, function () {
      b.innerHTML = '<div class="mrow"><p class="sp">Rival\'s speed</p><div class="seg" role="group" aria-label="Speed">' + [['calm', 'Calm'], ['fast', 'Fast'], ['wait', 'Wait for my tap']].map(function (k) { return '<button class="btn alt' + (v === k[0] ? ' on' : '') + '" data-speed="' + k[0] + '" aria-pressed="' + (v === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div></div><div class="mrow"><button class="btn alt" data-menu="cards">All cards</button><button class="btn alt" data-menu="boxes">Boxes and cards</button><button class="btn alt" data-practise="1">Practise one rule</button><button class="btn alt" data-snd="1">' + sndLabel() + '</button>' + (SND.hasMusic() ? '<button class="btn alt" data-menu="music">Music</button>' : '') + '</div>';
    });
  }
  function showCity(p) {
    var G = U.G; if (!G.players[p].cards.length && !G.players[p].wonders.some(function (w) { return w.card; }) && !G.players[p].tokens.length && !(G.x && TT_BOXUI.cityList(p))) { toast('No cards yet.'); return; }
    var b = $('cityd').querySelector('.gx-drawer-body'), h = '<h3>' + esc(name(p)) + '</h3><div class="ref" id="cityref"></div>'; b.innerHTML = h; var c = $('cityref');
    G.players[p].cards.concat(G.players[p].wonders.filter(function (w) { return w.card; }).map(function (w) { return w.id; })).forEach(function (id) { var w = document.createElement('div'); w.className = 'rc'; w.appendChild(cardEl(BY[id], 104, BY[id].col ? (G.tag || {})[id] : null)); c.appendChild(w); });
    G.players[p].tokens.forEach(function (id) { c.insertAdjacentHTML('beforeend', '<div class="rc tkr">' + slot(BY[id].stem) + '<b>' + esc(BY[id].nm) + '</b><small>' + esc(BY[id].text) + '</small></div>'); }); if (G.x) c.insertAdjacentHTML('beforeend', TT_BOXUI.cityList(p)); fillArt(c); GX.show('cityd');
  }

  function goalHtml() { var c = U.camp, ns = U.G && U.G.rule && U.G.rule.noSudden; return '<h3>How to win</h3><p><b>Win:</b> most points after 3 ages' + (ns ? '.' : U.G && U.G.halls ? ', 9 war steps, 6 science symbols, or all 6 halls.' : ', 9 war steps, or 6 science symbols.') + '</p>' + (c ? '<p><b>This stop:</b> ' + esc((c.goal.type === 'win' ? '' : c.goal.text + ' ') + c.stop.new) + '</p>' : ''); }
  function peek(html, noX, bubble) { var b = $('peek'); if (!b) { b = document.createElement('div'); b.id = 'peek'; document.body.appendChild(b); } b.classList.toggle('pkb', !!bubble); b.innerHTML = '<div class="pk" role="dialog" aria-modal="true">' + html + (noX ? '' : '<button class="btn pkx" data-peekx="1">Close</button>') + '</div>'; b.hidden = false; fillArt(b); if (bubble) { var pk = b.firstChild, ins = $('instr'), r = ins && ins.getBoundingClientRect(); if (r && r.height) { pk.style.top = Math.round(r.bottom + 12) + 'px'; var pw = pk.getBoundingClientRect(); pk.style.setProperty('--ax', Math.max(14, Math.round(r.right - pw.left - 60)) + 'px'); } } }
  function peekScore() {
    var G = U.G, a = sbreak(G, 0), b = sbreak(G, 1), rows = [['Civic and trade cards, guilds', 'civ'], ['Science cards and tokens', 'sci'], ['War: pawn on their side', 'war'], ['Wonders', 'won'], ['Coins (1 point per 3)', 'coin']]; if (G.x) rows.push(['Add-on boxes', 'box']);
    var h = '<h3>How the points add up</h3><table class="pkt"><tr><th></th><th>' + esc(U.mode === 'cpu' ? 'You' : name(0)) + '</th><th>' + esc(name(1)) + '</th></tr>';
    rows.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td' + (a[r[1]] > b[r[1]] ? ' class="lead"' : '') + '>' + a[r[1]] + '</td><td' + (b[r[1]] > a[r[1]] ? ' class="lead"' : '') + '>' + b[r[1]] + '</td></tr>'; });
    peek(h + '<tr class="tt"><td>Total</td><td>' + a.tot + '</td><td>' + b.tot + '</td></tr></table><p>Most points after Age III takes the crown. War or 6 science symbols end it early.</p>');
  }
  function peekItem(id, kind) {
    var d = BY[id], G = U.G, h = '<div class="pkh">' + slot(d.stem, 'pka ' + kind) + '<div><h3>' + esc(d.nm) + '</h3><span class="zt">' + (kind === 'w' ? 'Wonder' : 'Science bonus') + '</span></div></div><p>' + esc(wtx(d.text)) + '</p>';
    if (kind === 'w') { var own = G.players[0].wonders.some(function (w) { return w.id === id; }) ? 0 : 1, w = G.players[own].wonders.filter(function (x) { return x.id === id; })[0]; h += '<p class="zc">' + (w && w.card ? 'Built.' : G.built >= E.cap(G) ? 'Can no longer be built (' + E.cap(G) + ' wonders are up).' : 'Cost: ' + esc(costWords(d.cost)) + '. Build it by tucking any pyramid card under it.') + '</p>'; }
    else h += '<p class="zc">Get one by owning 2 matching science symbols.</p>';
    peek(h);
  }
  // ---------- input
  function step(m) { if (!canAct()) return; doMove(m); }
  document.addEventListener('click', function (ev) { // a tap while the table rests goes on; a glowing card still gets picked
    if (!U.rest || (window.GXR && GXR.isOpen())) return; var t = ev.target; if (!t || !t.closest || t.closest(PILLS)) return;
    var card = t.closest('#pyr .card.av'), go = U.rest; go();
    if (!card) ev.stopPropagation();
  }, true);
  document.addEventListener('keydown', function (e) { // Enter / Space = a tap on empty table
    if (!U.rest || (e.key !== 'Enter' && e.key !== ' ')) return;
    var t = e.target; if (t && t.closest && (t.closest(PILLS) || t.closest('#pyr .card.av'))) return;
    e.preventDefault(); e.stopPropagation(); U.rest();
  }, true);
  document.addEventListener('click', function (ev) {
    var t = ev.target, q = function (s) { return t.closest ? t.closest(s) : null; }, b;
    if (q('#tapskip')) { U.skipTo = true; if (U.rest) U.rest(); else if (U.narr && U.skipNarr) U.skipNarr(); return; }
    if (q('#again')) { if (canAct() && U.lastRival.length) replay(); return; }
    if ((b = q('[data-speed]'))) { try { localStorage.setItem('tt_speed', b.dataset.speed); } catch (e) { } menuRender(); return; }
    if (TT_FG.click(q)) return;
    if (TT_BOXUI.click(q, t)) return;
    if (q('[data-practise]')) { GX.close(); if (window.GXST) GXST.picker(); return; }
    if ((b = q('[data-lvl]'))) { U.lvl = b.dataset.lvl; try { localStorage.setItem('tt_lvl', U.lvl); } catch (e) { } $('lvls').innerHTML = ['easy', 'medium', 'normal', 'hard'].map(function (l) { return '<button class="btn alt' + (l === U.lvl ? ' on' : '') + '" data-lvl="' + l + '" aria-pressed="' + (l === U.lvl) + '">' + l + '</button>'; }).join(''); return; }
    if (q('[data-story]')) { if (window.TT_JOURNEY) TT_JOURNEY.open(); return; }
    if ((b = q('[data-start]'))) { var k = b.dataset.start; var sd = +(new URLSearchParams(location.search).get('seed')) || undefined; $('peek') && ($('peek').hidden = true); newGame(k === 'solo' ? k : k === '1' ? 'cpu' : k === '2' ? 'two' : 'watch', U.seeded ? undefined : sd); U.seeded = true; return; }
    if ((b = q('[data-trylvl]'))) { U.lvl = b.dataset.trylvl; try { localStorage.setItem('tt_lvl', U.lvl); localStorage.setItem('tt_w_easy', '0'); localStorage.setItem('tt_w_medium', '0'); } catch (e) { } newGame(U.solo ? 'solo' : U.mode); return; }
    if ((b = q('[data-again]'))) { newGame(U.solo ? 'solo' : U.mode); return; }
    if (q('[data-title]')) { showStart(); return; }
    if (q('#menubtn')) { GX.show('menud'); return; }
    if ((b = q('#hintbtn')) && U.hintsOn && !U.hintShow && U.G && !U.G.over && !U.tut && canAct()) { showHint(); return; } // FIXED2: Hints = show the best move now; tap again to turn hints off
    if ((b = q('#hintbtn'))) { U.hintsOn = !U.hintsOn; U.hintShow = U.hintsOn; clearTimeout(U.idleT); try { localStorage.setItem('tt_hints', U.hintsOn ? '1' : '0'); } catch (e) { } b.setAttribute('aria-pressed', U.hintsOn); b.classList.toggle('on', U.hintsOn); if (U.G && !U.G.over) { if (U.G.phase !== 'draft') renderPyr(); dock(); markBest(); } return; }
    if (q('[data-menu="cards"]')) { GX.close(); GX.show('cardsd'); return; }
    if (q('[data-menu="log"]')) { GX.close(); GX.show('logd'); return; }
    if (q('[data-menu="title"]')) { GX.close(); showStart(); return; }
    if ((b = q('[data-snd]'))) { SND.setOn(!SND.isOn()); SND.play('coin'); b.textContent = sndLabel(); return; }
    if (q('[data-menu="rules"]')) { GX.close(); GX.show('rulesd'); return; }
    if (q('[data-menu="music"]')) { SND.openPicker(); return; }
    if ((b = q('[data-menu="restart"]'))) {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to restart this game'; setTimeout(function () { b.dataset.sure = ''; b.textContent = 'Restart game'; }, 3000); return; }
      GX.close(); if (U.first) TT_FG.start(); else newGame(U.solo ? 'solo' : U.mode); return;
    }
    if (!U.G) return;
    if (U.narr && U.skipNarr && !q('button') && (q('#instr') || q('#banner') || q('#pyr') || q('#bd'))) { U.skipNarr(); return; }
    if (q('[data-goalgo]')) { $('peek').hidden = true; U.busy = false; after(); return; }
    if ((q('[data-peekx]') || t.id === 'peek') && !$('peek').querySelector('[data-goalgo]')) { $('peek').hidden = true; return; }
    if (q('[data-goal]')) { peek(goalHtml()); return; }
    if ((b = q('[data-score]'))) { if (U.G) peekScore(); return; }
    if ((b = q('#sbar'))) { var a0 = sbreak(U.G, 0), b0 = sbreak(U.G, 1); toast('Civic = cards, Sci = green cards + tokens, War = pawn zone, Won = wonders, Coin = 1 per 3 coins. You ' + a0.tot + ', ' + name(1) + ' ' + b0.tot + '.', 4200, true); return; }
    var fgt = U.first && canAct() && (q('#mil') && !q('button') ? TT_FG.tell('mil') : q('[data-bonus]') || q('[data-tok]') && !U.G.pend.length ? TT_FG.tell('bonus') : null); if (fgt) { setInstr('Your turn', 'you', fgt); return; }
    if (q('#mil') && !q('button')) { peek('<h3>War track</h3><p>Each shield moves the pawn one step toward the other player.</p><p>' + (U.G.x && U.G.x.x6 ? 'At +1 you place a piece in a hall. At -1 you remove a rival piece, then may move one of yours.' : 'Passing a coin space takes that many coins from them.') + ' Reaching the end wins at once.</p><p class="zc">Now: ' + (U.G.mil ? plural(Math.abs(U.G.mil), 'step') + (U.G.mil > 0 ? ' toward ' + esc(name(1)) : ' toward ' + (U.mode === 'cpu' ? 'you' : esc(name(0)))) : 'in the middle') + '.</p>'); return; }
    if (q('[data-discard]')) { showDiscard(); return; }
    if (q('#bankp')) { peek('<h3>Bank</h3><p>Coins you pay go here. Sold cards pay you ' + plural(E.discardGain(U.G, U.mode === 'two' ? E.sideToAct(U.G) : 0), 'coin') + ' right now.</p><button class="btn alt" data-discard="1">Thrown-away cards: ' + U.G.discard.length + '</button>'); return; }
    if (q('[data-bonus]')) { peek('<h3>Science bonuses</h3><p>Two matching science symbols earn you one of these.</p>' + U.G.tokensUp.map(function (t) { return '<div class="bl">' + slot(BY[t].stem) + '<p><b>' + esc(BY[t].nm) + '.</b> ' + esc(BY[t].text) + '</p></div>'; }).join('')); return; }
    if ((b = q('[data-city]'))) { if (U.G) showCity(+b.dataset.city); return; }
    if ((b = q('[data-tok]'))) { var tpd = U.G.pend[0]; if (tpd && tpd.type === 'token' && canAct() && (tpd.from === 'lib' ? tpd.list : U.G.tokensUp).indexOf(b.dataset.tok) >= 0) { var tid = b.dataset.tok; if (!U.tut && U.tokArm !== tid) { U.tokArm = tid; SND.play('tick'); toast([BY[tid].nm + ':', BY[tid].text + '.', 'Tap it again to take it.'], 3200); dock(); return; } if (window.GXT && GXT.act({ type: 'tap', kind: 'token', id: tid }) === false) return; U.tokArm = null; step({ t: 'token', id: tid }); return; } peekItem(b.dataset.tok, 't'); return; }
    if ((b = q('[data-wonder]'))) { peekItem(b.dataset.wonder, 'w'); return; }
    if ((b = q('[data-pick]'))) { if (window.GXT && GXT.act({ type: 'tap', kind: 'pick', id: b.dataset.pick }) === false) return; step({ t: 'pick', w: b.dataset.pick }); return; }
    if ((b = q('[data-first]'))) { if (window.GXT && GXT.act({ type: 'tap', kind: 'first', who: +b.dataset.first }) === false) return; step({ t: 'first', who: +b.dataset.first }); return; }
    if ((b = q('[data-token]'))) { var dt0 = b.dataset.token; if (!U.tut && U.tokArm !== dt0) { U.tokArm = dt0; SND.play('tick'); toast([BY[dt0].nm + ':', BY[dt0].text + '.', 'Tap again to take it.'], 3200); dock(); return; } if (window.GXT && GXT.act({ type: 'tap', kind: 'token', id: dt0 }) === false) return; U.tokArm = null; clearToast(); step({ t: 'token', id: dt0 }); return; }
    if ((b = q('[data-destroy]'))) { if (window.GXT && GXT.act({ type: 'tap', kind: 'destroy' }) === false) return; step({ t: 'destroy', id: b.dataset.destroy }); return; }
    if ((b = q('[data-revive]'))) { var rv = b.dataset.revive; if (!U.tut && U.revArm !== rv) { U.revArm = rv; SND.play('tick'); dock(); return; } if (window.GXT && GXT.act({ type: 'tap', kind: 'revive' }) === false) return; U.revArm = null; step({ t: 'revive', id: rv }); return; }
    if (q('[data-zclose]') || t.id === 'zoom' || (q('#zoom .lift') && !q('button'))) { if (window.GXT && GXT.act({ type: 'tap', kind: 'other' }) === false) return; closeZoom(); return; }
    if (q('[data-wpick]')) { U.wpick = true; zoomRender(); return; }
    if ((b = q('[data-a]'))) { if (b.disabled || U.sel == null) return; if (b.getAttribute('aria-disabled') === 'true') { if (U.first) setInstr('Your turn', 'you', b.dataset.why); else toast(b.dataset.why || 'Not available now.', 3200); return; } var a = b.dataset.a; if (window.GXT && GXT.act({ type: 'tap', kind: 'act', a: a, w: b.dataset.w || null }) === false) return; step(a === 'wonder' ? { t: 'wonder', i: U.sel, w: b.dataset.w } : { t: a, i: U.sel }); return; }
    if ((b = q('.card.av')) && canAct() && !U.G.pend.length && U.G.phase === 'play') {
      var i = +b.id.slice(1); if (window.GXT && GXT.act({ type: 'tap', kind: 'card', i: i }) === false) return;
      U.sel = i; U.wpick = false; U.ppick = false; U.fingerDone = true; SND.play('tick'); renderPyr(); dock(); liftDust(i); return;
    }
  });
  document.addEventListener('click', function (ev) { // a card you cannot take yet: say what it is
    if (U.first) { var cv = ev.target.closest && ev.target.closest('#pyr .card:not(.av):not(.taken)'); if (cv && canAct()) setInstr('Your turn', 'you', 'Take the cards on top of it first.'); return; }
    var b = ev.target.closest && ev.target.closest('#pyr .card.cov:not(.down)'); if (!b || !U.G || U.narr || U.tut) return; var c = BY[U.G.pyr[+b.id.slice(1)].id];
    peek('<div class="pkh">' + slot(c.stem, 'pka c') + '<div><h3>' + esc(c.nm) + '</h3><div class="costs">' + efHtml(c) + '</div></div></div><p>' + esc(cap(describe(c))) + '.</p><p class="zc">Cost: ' + esc(costWords(c.cost)) + '. Take the cards lying on it first.</p>');
  });
  // ---------- drag a glowing card onto Build / Sell / a wonder (tap still opens the big card)
  var DR = null;
  function dropZones(i) {
    var G = U.G, p = E.sideToAct(G), c = BY[G.pyr[i].id], bi = E.buildInfo(G, p, c), M = E.validMoves(G), z = [];
    var ok = function (t, w) { return M.some(function (m) { return m.t === t && m.i === i && (w == null || m.w === w); }); };
    z.push({ m: { t: 'build', i: i }, ok: ok('build'), h: '<b>Build here</b><small>' + (!ok('build') ? 'need ' + plural(bi.coins, 'coin') : bi.chain || !bi.coins ? 'free' : 'pay ' + plural(bi.coins, 'coin')) + '</small>' });
    if (stg() !== 1 || legal(G).some(function (m) { return m.t === 'discard'; })) z.push({ m: { t: 'discard', i: i }, ok: true, h: '<b>Sell</b><small>+' + plural(E.discardGain(G, p), 'coin') + '</small>' });
    G.players[p].wonders.forEach(function (w) { if (w.card || G.built >= E.cap(G)) return; z.push({ m: { t: 'wonder', i: i, w: w.id }, ok: ok('wonder', w.id), h: ok('wonder', w.id) ? (E.wonderInfo(G, p, w.id).coins ? '<b>' + E.wonderInfo(G, p, w.id).coins + '</b><small>' + (E.wonderInfo(G, p, w.id).coins === 1 ? 'coin' : 'coins') + '</small>' : '<b>Free</b>') : '<small>too</small><small>costly</small>' }); });
    return z;
  }
  document.addEventListener('pointerdown', function (ev) {
    var b = ev.target.closest && ev.target.closest('#pyr .card.av'); if (!b || !canAct() || U.G.pend.length || U.G.phase !== 'play' || U.tut) return;
    DR = { i: +b.id.slice(1), el: b, x: ev.clientX, y: ev.clientY, on: false, id: ev.pointerId };
  });
  document.addEventListener('pointermove', function (ev) {
    if (!DR || ev.pointerId !== DR.id) return;
    if (!DR.on) {
      if (Math.abs(ev.clientX - DR.x) + Math.abs(ev.clientY - DR.y) < 10) return;
      DR.on = true; closeZoom(); var r = DR.el.getBoundingClientRect(), g = DR.el.cloneNode(true); g.id = 'dragc'; g.classList.remove('sel'); g.style.cssText += ';position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;z-index:80;pointer-events:none;transform:translateY(-8px) scale(1.18) rotate(-4deg);box-shadow:0 18px 28px rgba(0,0,0,.55)'; document.body.appendChild(g);
      DR.g = g; DR.dx = ev.clientX - r.left; DR.dy = ev.clientY - r.top; DR.el.style.opacity = '.25';
      var t = document.createElement('div'); t.id = 'tray'; DR.z = dropZones(DR.i);
      t.innerHTML = placesHtml(DR.z, 'div', function (q, k) { return 'data-dz="' + k + '"'; }).replace(/class="place/g, 'class="dz place');
      document.body.appendChild(t); DR.t = t; SND.play('tick'); try { navigator.vibrate && navigator.vibrate(6); } catch (e) { }
    }
    ev.preventDefault(); DR.g.style.left = (ev.clientX - DR.dx) + 'px'; DR.g.style.top = (ev.clientY - DR.dy) + 'px';
    var hit = document.elementFromPoint(ev.clientX, ev.clientY), dz = hit && hit.closest && hit.closest('.dz'), k = dz ? +dz.dataset.dz : -1;
    if (k !== DR.k) { DR.t.querySelectorAll('.dz').forEach(function (e) { e.classList.toggle('hov', +e.dataset.dz === k); }); DR.k = k; if (k >= 0 && DR.z[k].ok) { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } } }
  }, { passive: false });
  function endDrag(ev) {
    if (!DR || ev.pointerId !== DR.id) return; var d = DR; DR = null; if (!d.on) return;
    U.dragJust = Date.now(); var k = d.k, z = k >= 0 ? d.z[k] : null;
    d.g.remove(); d.t.remove(); d.el.style.opacity = '';
    if (z && z.ok && ev.type === 'pointerup') { try { navigator.vibrate && navigator.vibrate(20); } catch (e) { } if (window.GXT && GXT.act({ type: 'tap', kind: 'act', a: z.m.t, w: z.m.w || null }) === false) return; U.sel = d.i; step(z.m); }
  }
  document.addEventListener('pointerdown', function () { if (U.idleT && !U.hintShow) armIdle(); }, true); // any touch restarts the 8 s idle clock
  document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
  document.addEventListener('click', function (ev) { if (U.dragJust && Date.now() - U.dragJust < 400) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  document.addEventListener('keydown', function (e) { var pk = $('peek'); if (e.key === 'Escape' && pk && !pk.hidden) { if (pk.querySelector('[data-goalgo]')) { pk.hidden = true; U.busy = false; after(); } else pk.hidden = true; } });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('card') && e.target.classList.contains('av')) { e.preventDefault(); e.target.click(); } });
  window.addEventListener('resize', function () { if (U.G && U.G.phase !== 'draft' && !U.G.over) renderPyr(); });
  if (window.GX) GX.onResize(function () { if (U.G && U.G.phase !== 'draft' && $('pyr').children.length) renderPyr(); });
  var pyrSz = '';
  U.pyrRO = window.ResizeObserver ? new ResizeObserver(function () { var P = $('pyr'); if (!P) return; var k = P.clientWidth + 'x' + P.clientHeight; if (k === pyrSz) return; pyrSz = k; if (U.G && U.G.phase !== 'draft' && P.children.length && !(DR && DR.on)) { renderPyr(); placeSheet(); U.liftCh = 0; zoomRender(); } }) : null;

  // ---------- boot
  function boot() {
    GX.init({ key: 'tt' });
    ['cardsbox','logbox'].forEach(function (i) { $(i).hidden = false; });
    GX.drawer('cardsd', 'All cards', $('cardsbox'), true); GX.drawer('logd', 'Log', $('logbox'));
    var cd = GX.drawer('cityd', 'City', null); var md = document.createElement('div'); md.id = 'menubody'; GX.drawer('menud', 'Menu', md); menuRender();
    var oldShow = GX.onShow; GX.onShow = function (id) { if (id === 'cardsd') cardsRender(); if (id === 'menud') menuRender(); if (oldShow) oldShow(id); };
    var gbg = GX.bg; GX.bg = function (on) { gbg.call(GX, on); var st = $('start'); if (st) st.inert = !!on; document.body.classList.toggle('gxdrawer', !!on); };
    if (window.TT_JOURNEY) TT_JOURNEY.init();
    SND.initMusic(function () { var G = U.G; if (!G || !$('start').hidden) return ['menu', 0]; if (G.over) { var win = G.winner >= 0 && (U.mode !== 'cpu' || G.winner === 0); return [win ? 'victory' : 'defeat', 1]; } return ['age' + (G.age || 1), 0]; });
    var hb = $('hintbtn'); if (hb) { hb.setAttribute('aria-pressed', U.hintsOn); hb.classList.toggle('on', U.hintsOn); }
    showStart();
  }
  window.TT_UI = { zoom: zoomRender, backOf: backOf, esc: esc, slot: slot, tkn: tkn, fillArt: fillArt, peek: peek, plural: plural, cardEl: cardEl, cap: cap, describe: describe, wtx: wtx, instr: instr, step: step, snd: function (k) { SND.play(k); }, hint: function () { return U.hintsOn && U.hintShow && U.mode === 'cpu' && canAct() ? hintMove(U.G) : null; }, after: function () { after(); }, U: U, E: E, BY: BY, $: $, canAct: canAct, newGame: newGame, renderPyr: renderPyr, dock: dock, render: render, showStart: showStart, closeZoom: closeZoom, reset: reset, gives: gives, cities: function () { strip(0); strip(1); renderMil(); renderScore(); } };
  TT_BOXUI.init(TT_UI);
  TT_TEST.U = U; TT_TEST.E = E;
  TT_TEST.forceResult = function (fin, winner, reason) { var G = U.G; U.mode = 'cpu'; U.camp = null; U.tut = false; G.final = fin; G.winner = winner; G.reason = reason; G.over = true; G.pend = []; var r = $('res'); r.hidden = true; showResult(); var q = function (s) { var e = r.querySelector(s); return e ? e.textContent : ''; }; return { line: q('.line'), why: q('.rwhy') }; };
  TT_TEST.forceEnd = function (seat) { var G = U.G; clearTimeout(U.nt); U.narr = false; U.hold = null; U.disp = null; U.seq++; clearRest(); G.over = true; G.winner = seat; G.reason = 'military'; G.pend = []; render(); };
  TT_TEST.newGame = newGame;
  TT_TEST.rest = function () { return !!U.rest; };
  TT_TEST.pop = function (t, k) { popNum(t, $('pts0') || $('s0'), k); };
  TT_TEST.select = function (i) { U.sel = i; renderPyr(); dock(); };
  TT_TEST.toPlay = function (steps) { // test hook: let the AI draft and play on both seats until it is seat 0's turn
    var G = U.G, rng = function () { return E.rnd(G); }, k = 0; clearTimeout(U.aiTimer);
    while (!G.over && (G.phase === 'draft' || E.sideToAct(G) !== 0 || k < (steps || 0)) && k < 400) { E.apply(G, AI.pick(G, 'easy', rng)); k++; if (G.phase === 'play' && !G.pend.length && E.sideToAct(G) === 0 && k >= (steps || 0)) break; }
    clearTimeout(U.nt); U.narr = false; U.seq++; clearRest(); U.busy = false; U.disp = null; U.flips = null; U.hold = null; U.sel = null; U.fingerDone = true; render(); };
  TT.U = U;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
