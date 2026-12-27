  // Part of ui.js (same closure, put in by build.py behind ui-screens.js): the table. The heroes play their own adventure on a tavern table: every piece is a thing that lies on it.
  // Pictures: media/tav-<name>.webp, made by tools/tavern/ (list and meaning: ART-BIBLE.md).
  var TV = UI.TV = {};
  var HAVE = {}; (window.MEDIA_PRESENT || []).forEach(function (s) { if (s.indexOf('tav-') === 0) HAVE[s.slice(4)] = 1; });
  var url = function (n) { return 'media/' + (/^exp-/.test(n) ? '' : 'tav-') + n + '.webp'; };
  var pic = TV.pic = function (n, cls) { var i = h('img', 'tvp' + (cls ? ' ' + cls : '')); i.src = url(n); i.alt = ''; i.draggable = false; i.decoding = 'sync'; return i; };
  // one thing for each meaning
  var THING = { gear: XP.gear || XT.FIG.gear, flame: XP.flame || XT.FIG.flame, atk: 'flint', blk: 'walnut', str: 'nail', weak: 'leaf', vuln: 'acorn', poison: 'mushroom', sleep: 'feather', burn: 'ember', nrg: 'ember', coal: 'spent', gold: 'coin', shiv: 'fishbone', mir: 'bead', cube: 'cup', claws: 'burr', spikes: 'burr', L: 'amber', F: 'frost', D: 'sloe', w: 'chili', c: 'lavender' };
  var REL = { 'relic-ember-brand': 'brand', 'relic-whetstone-ring': 'ring', 'pot-healing-draught': 'heal', 'pot-fire-flask': 'fire', 'icon-remove': 'relic-knife-roll' };
  function wide() { return innerWidth >= 1024 && innerWidth > innerHeight; }
  // a named slot of the game as its thing on the table; card pictures and portraits have none and keep their painting
  function tavPic(stem, o) {
    var n = /^(hero|enemy)-/.test(stem) ? stem.replace(/^\w+-/, '') : stem === 'card-back' ? 'back' : stem === 'icon-energy' ? 'ember' : stem;
    if (/^bg-/.test(stem)) { var bd = backdrop(stem); if (o.cls) bd.className += ' ' + o.cls; return bd; }
    if (REL[stem]) n = REL[stem]; if (XP[stem]) return null; if (!HAVE[n]) n = XT.FIG[n]; if (!HAVE[n]) return null;
    var e = h('div', 'art tva' + (o.cls ? ' ' + o.cls : '')); e.setAttribute('data-stem', stem); e.appendChild(pic(n)); return e;
  }
  function IA(stem, k) { var t = /^(hero|enemy|relic)-/.test(stem) ? 0 : THING[k]; if (!t || !HAVE[t]) { var a = A(stem, ''); if (!a.classList.contains('tva')) a.appendChild(svgIc(k)); return a; } var e = h('div', 'art tva'); e.appendChild(pic(t)); return e; }
  function dieEl(n, cls) { var d = h('span', 'ecdie' + (cls ? ' ' + cls : '')); d.innerHTML = dieSvg(n); return d; }
  function dieSvg(n) { return '<img class="tvp" alt="" draggable="false" src="' + url('die' + n) + '">'; }
  // what the screen shows comes first; then, four at a time, the rest in the order a climb meets it, so nothing pops in later
  // the first game of this visit is dealt while the title is read: its seed is fixed, so the three cards of the first choice (and their frames) come before everything else
  UI.seed1 = (Math.random() * 1e9) | 0; UI.first1 = function () { return { heroes: ['w'], acts: 3, bless: 1, gentle: 1, seed: UI.seed1 }; };
  function preload1() {
    ['cardA', 'cardS', 'cardP', 'scorch', 'art', 'slab', 'chalkred', 'plank'].forEach(function (n) { if (!HAVE[n]) return; var i = new Image(); i.fetchPriority = 'high'; i.src = url(n); });
    try { var keep = G(); E.newGame(UI.first1()); var ids = (G().td[0] || {}).ids || []; E.set(keep); ids.forEach(function (id) { cardEl({ id: id, u: 0 }); }); } catch (e) { }
  }
  function preload() {
    var ON = ['^(hide|leather|st-|pawn|slip|slab|parch|tag|plank|art|chalk)', '^(card|scorch|slice|berry|hollow|apple|ember|spent|dish|back|die|pouch|coin)', '^(walnut|flint|acorn|leaf|nail|feather)', '^(cloth|hearth)', '^pot-', '^(?!relic-)', '^relic-'].map(function (r) { return new RegExp(r); }), rank = function (n) { for (var i = 0; i < ON.length; i++) if (ON[i].test(n)) return i; return 9; };
    var L = Object.keys(HAVE).filter(function (n) { return wide() ? !/^(tall\d|leathert|hearth\d)$/.test(n) : !/^(wide\d|leatherw|hearthw\d)$/.test(n); }).sort(function (a, b) { return rank(a) - rank(b); }), next = function () { var n = L.shift(), i; if (!n) return; i = new Image(); i.onload = i.onerror = next; i.src = url(n); };
    for (var k = 0; k < 4; k++) next();
  }
  addEventListener('load', function () { setTimeout(preload, 50); }); setTimeout(preload1, 400);   // 400 ms: the title's own wood comes first

  // an event without a painting is told with things that lie about on this table
  var EVT = { 'three-doors': 'st-v st-v st-v', 'golden-idol': 'sun-idol', 'bone-fire': 'ember fishbone ember', 'ash-library': 'relic-thick-book relic-black-book', 'harvest-table': 'apple relic-soup-bone berry', 'wind-wheel': 'relic-ship-wheel die6', 'kind-pilgrim': 'relic-prayer-beads coin', 'bad-water': 'pot-chaos-draught pot-frost-gas pot-rust-oil', 'toll-gate': 'feather coin feather', 'forge-spirit': 'relic-great-hammer ember', 'sudden-fight': 'cellar-bat flint', 'hungry-floor': 'mire-slug coin', 'talking-skull': 'relic-red-skull', 'tooth-puller': 'nail relic-red-scarf', 'cursed-chest': 'relic-black-book relic-candle-stub', 'sphere-room': 'flint pit-champion', 'silent-forge': 'st-m st-r', 'note-in-wall': 'back relic-split-quill', 'hungry-shade': 'ashen-wraith', 'ash-choir': 'relic-tin-flute relic-hand-bell', 'grave-goods': 'coin relic-gold-tooth coin', beggar: 'cup coin', 'white-tomb': 'relic-ash-urn', 'blood-price-door': 'relic-pain-mark berry', falling: 'feather pebble', 'mask-trader': 'relic-red-scarf relic-twin-mirror', 'masked-gang': 'relic-red-scarf tomb-king', 'stone-face': 'sleeper-statue', 'mind-garden': 'lavender leaf mushroom', 'winding-halls': 'relic-star-map relic-blue-candle', 'secret-door': 'relic-dark-key st-v', 'sensory-stone': 'relic-smooth-stone' };
  function still(id) { var L = (EVT[id] || '').split(' ').filter(function (n) { return HAVE[n]; }); return L.length ? h('div', 'still', null, L.map(function (n) { return pic(n); })) : null; }
  // a choice is laid ON the table: the wood itself comes with it, nothing is darkened. Small choices (a row of buttons) lie over the fight
  function onTable(ov) { if (!ov.classList.contains('ov') || ov.classList.contains('low')) return ov; if (ov.querySelector('.grid,.picks,.items,.rsec')) ov.insertBefore(backdrop(null, 1), ov.firstChild); else { ov.classList.add('few'); var bx = h('div', 'box'); while (ov.firstChild) bx.appendChild(ov.firstChild); ov.appendChild(bx); } return ov; }
  function backdrop(stem, plain) {   // the table; at the campfire we have turned round to the hearth, at the pedlar's a cloth lies on it
    var b = h('div', 'tvbg'), g = G(), at = UI.mode === 'title' || !g ? 'title' : g.scr, k = (at === 'rest' && !plain && HAVE[wide() ? 'hearthw1' : 'hearth1'] ? wide() ? 'hearthw' : 'hearth' : wide() ? 'wide' : 'tall'); (wide() ? [1, 2, 3, 4] : [1, 2]).forEach(function (i) { b.appendChild(pic(k + i)); });
    if (at === 'shop' && !plain && HAVE.cloth) b.appendChild(pic('cloth', 'cloth')); if (!stem) return b;
    // who stands on the table beside it: the heroes on the left, whom they met on the right; the beaten lie down
    var me = g ? g.hs.map(function (x) { return x.k; }) : [], foe = [], L = 0, R = 0; if (at === 'title') { if (UI.sub === 'quick') return b; me = ['w', 's', 'a', 'm']; foe = wide() ? ['gnawer', 'hat-imp', 'gate-colossus'] : []; }
    else if (at === 'reward') { if (!g.rw.treasure) { foe = (UI.lastEn || []).map(function (e) { return e.id; }).slice(0, 3); R = 1; } } else if (at === 'over') { foe = [g.won ? g.boss : g.killer]; R = g.won; L = !g.won; } else if (at === 'shop' || at === 'rest') return b; else if (at === 'event' && g.evn && g.evn.start) foe = [g.boss];
    var crew = function (ids, cls, down) { b.appendChild(h('div', 'tvcrew ' + cls + (down ? ' down' : ''), null, ids.filter(function (i) { return HAVE[i]; }).map(function (i) { var q = pic(i); q.fetchPriority = 'low'; return q; }))); }; crew(me, 'l', L); crew(foe, 'r', R); if (at === 'event' && g.evn && g.evn.start) { var bm = D.ENEMIES[g.boss]; b.lastChild.appendChild(h('div', 'tvslab', null, [h('div', 'nm', bm.name), h('b', 'tvhn', 'the boss')])); } return b;
  }
  function num(n) { return h('span', 'tvn', null, [pic('slice'), h('b', '', String(n))]); }   // a slice of birch carries every number
  // a thing with its number; at a touch it says what it is and what it does now, beside itself
  var IS = { gear: 'Brass wheel', flame: 'Little flame', blk: 'Walnut shell', str: 'Horseshoe nails', weak: 'Wilted leaf', vuln: 'Cracked acorn', poison: 'Mushroom cap', spikes: 'Burr', gold: 'Copper coins', w: 'Red pepper', c: 'Lavender', L: 'Amber', F: 'Clear quartz', D: 'Sloe' };
  function tok(k, n, name, say) {
    var b = h('button', 'tvt k-' + k, null, [pic(THING[k] || k), n == null ? null : num(n)]), P = [{ k: k, s: 'x', say: name + (n == null ? '' : ' ' + n) + ': ' + say }], ttl = IS[k] || name; b.type = 'button'; b.setAttribute('data-k', k); b.setAttribute('aria-label', name + (n == null ? '' : ' ' + n) + ': ' + say); b.tip = { k: k, t: ttl, say: P[0].say };
    on(b, function () { var en = b.closest('.en'), me = b.closest('.lh[data-ch]'); if (me) return UI.busy ? 0 : chDo(+me.getAttribute('data-ch')); if (en && G().b && G().b.ph === 'p' && (UI.sel === 's' || (G().b.pk && G().b.pk.k === 'foe') || (UI.sel >= 0 && needTarget()))) return onEnemy(+en.getAttribute('data-w').slice(1)); UI.explain(P, ttl, b); });
    return b;
  }
  function toks(o, hero, cost) {
    var w = h('div', 'tvts'); if (o.blk) w.appendChild(tok('blk', o.blk, 'Block', 'stops the next ' + o.blk + ' damage. ' + (hero ? cost ? 'Ending the turn now still costs ' + cost + ' HP.' : 'Gone when your next turn starts.' : 'Break it before its HP.')));
    Object.keys(STN).forEach(function (k) { if (o.st[k]) w.appendChild(tok(k, STV(k, o.st[k]), STN[k], STS[k](o.st[k], hero))); });
    if (o.spk) w.appendChild(tok('spikes', o.spk, 'Spikes', 'each attack on it costs you ' + o.spk + ' HP.'));
    if (hero && o.stance !== 'n') w.appendChild(tok(o.stance === 'w' ? 'w' : 'c', null, o.stance === 'w' ? 'Wrath' : 'Calm', o.stance === 'w' ? 'your hits deal 1 more. You take 1 at the end of the turn.' : 'leaving it gives 2 energy.'));
    if (hero) o.orbs.forEach(function (q, i) { var t = tok(q.k, q.k === 'D' ? E.dark(o) : null, ({ L: 'Lightning', F: 'Frost', D: 'Dark' })[q.k], ({ L: '1 damage each turn. Evoked: 2.', F: '1 Block each turn. Evoked: 1.', D: 'waits. Evoked: ' + E.dark(o) + ' damage.' })[q.k]), pk = G().b && G().b.pk; if (pk && pk.k === 'orb' && G().hs[pk.h] === o && G().b.ph === 'p') { t.classList.add('pick'); t.setAttribute('data-ch', i); t.addEventListener('click', function (e) { e.stopImmediatePropagation(); if (!UI.busy) chDo(i); }, true); } w.appendChild(t); });   // "which orb?": the orb itself is the answer
    if (hero) Object.keys(o.pw).filter(function (k) { return PN[k]; }).forEach(function (k) { w.appendChild(powChip(k)); });
    if (hero) xtoks(w, o); if (w.children.length > 4) w.classList.add('many'); return w;
  }
  // health: red berries in a row of hollows cut into the wood; an apple is ten berries
  function hpBox(x, hero) {
    var n = Math.max(0, x.hp), b = h('div', 'tvhp'), i; b.setAttribute('aria-label', n + ' of ' + x.mhp + ' HP');
    if (hero) { b.classList.add('trk'); if (x.mhp > 12) b.classList.add('two'); b.style.setProperty('--m', x.mhp > 12 ? Math.ceil(x.mhp / 2) : x.mhp); for (i = 0; i < x.mhp; i++) b.appendChild(h('i', '', null, [pic('hollow'), i < n ? pic('berry') : null])); }
    else { b.style.setProperty('--m', Math.floor(n / 10) + n % 10 || 1); for (i = 0; i < Math.floor(n / 10); i++) b.appendChild(h('i', 'ten', null, [pic('apple')])); for (i = 0; i < n % 10; i++) b.appendChild(h('i', '', null, [pic('berry')])); }
    return b;
  }
  function slab(name, x, hero, extra) { return h('div', 'tvslab', null, [h('div', 'nm', name), h('b', 'tvhn', null, [document.createTextNode(String(x.hp)), h('i', '', ' HP')]), hpBox(x, hero), extra]); }

  function heroCell(g, b, hh, i, PV, FC) {
    var nm = D.H[hh.k].name.split(' ')[0], me = b.cur === i && b.ph === 'p', p = h('div', 'lh' + (me ? ' act' : '') + (b.ph === 'e' && UI.target === i ? ' aimed' : '') + (hh.dead ? ' dead' : '')); p.setAttribute('data-w', 'h' + i); p.setAttribute('role', 'button'); p.setAttribute('aria-label', nm + ', ' + hh.hp + ' HP, ' + hh.blk + ' Block');
    var ask = b.ph === 'p' && b.pk && b.pk.k === 'hero' && !UI.rolling && E.okPick(i); if (ask) { p.classList.add('glow'); p.setAttribute('data-ch', i); }   // "who gets it?": the figure itself is the answer
    on(p, function () { if (UI.busy) return; if (ask) return chDo(i); if (b.ph === 'p' && !me && !b.pk && !b.dw && E.performMove({ t: 'swap', h: i })) { UI.sel = -1; render(); return; } tellHero(i); });
    p.appendChild(h('div', 'tvfig', null, [h('i', 'tvring'), A('hero-' + hh.k, '', { noph: 1 })])); p.appendChild(toks(hh, 1, FC && FC.tot[i])); p.appendChild(slab(nm + (hh.done && b.ph === 'p' ? ' ✓' : ''), hh, 1));
    if (FC && !hh.dead && (FC.tot[i] || incoming(g, i))) p.appendChild(h('span', 'linc' + (FC.tot[i] ? ' cut' : ''), FC.tot[i] >= hh.hp ? 'would fall' : FC.tot[i] ? '-' + FC.tot[i] + ' HP' + (FC.self[i] ? ' (' + FC.self[i] + ' at turn end)' : '') : 'safe'));   // what the end of this turn costs, all foes together
    if (PV && (PV.blk[i] > 0 || PV.heal[i] > 0)) p.appendChild(h('div', 'w4hb', PV.blk[i] > 0 ? '+' + PV.blk[i] + ' block' : '+' + PV.heal[i] + ' HP')); return p;
  }
  function foeCell(g, b, e, i, tgt, PV, cur, FC) {
    var d = D.ENEMIES[e.id], x = h('div', 'en' + (e.dead ? ' dead' : '') + (tgt && !e.dead ? ' glow' : '') + (d.boss ? ' boss' : '')); x.setAttribute('data-w', 'e' + i);
    x.appendChild(h('div', 'tvfig', null, [h('i', 'tvring'), A('enemy-' + e.id, '', { noph: 1, cls: 'pic' })])); if (!e.dead) { var ib = intentBox(e), L = FC && e.intent && e.intent.atk && FC.by[i]; if (L) { var hit = L.filter(Boolean), lo = Math.min.apply(0, hit), hi = Math.max.apply(0, hit), k1 = L.findIndex(Boolean), own = k1 < 0 || g.hs[k1].row === e.row; ib.appendChild(h('span', 'ip lose' + (hit.length ? '' : ' ok'), !hit.length ? 'Block holds' : g.hs.length === 1 ? 'you -' + hi + ' HP' : hit.length > 1 ? (lo === hi ? 'each -' + hi : '-' + lo + ' to -' + hi) + ' HP' : (own ? '' : D.H[g.hs[k1].k].name.split(' ')[0] + ' ') + '-' + hi + ' HP')); var sa = hit.length && hi > e.intent.atk * (e.intent.hits || 1) && b.en.slice(0, i).filter(function (q) { return !q.dead && q.intent && q.intent.strAll; })[0]; if (sa) ib.appendChild(h('span', 'ip why', D.ENEMIES[sa.id].name + ' gives Strength first')); } x.appendChild(ib); } x.appendChild(toks(e)); x.appendChild(slab(d.name, e));
    if (b.ph === 'e' && UI.actor === i) x.classList.add('acting'); if (UI.rolling === 2 && e.intent && e.intent.die && !e.dead) x.classList.add('told'); if (!e.dead) on(x, function () { onEnemy(i); });
    var pv = PV && PV.en[i]; if (pv && !e.dead && (pv.dmg > 0 || pv.kill)) x.appendChild(h('div', 'w4pv' + (pv.kill ? ' kill' : ''), null, [h('b', '', (PV.rnd ? '~' : '') + '-' + (pv.kill ? pv.dmg : pv.hpLoss)), h('i', '', pv.kill ? 'kills' : pv.stripped ? pv.stripped + ' block off' : (whyMods(cur, cur.hand[UI.sel], e) || 'HP'))])); return x;
  }
  // what belongs to the whole party: the pouch with the relics, the potions, the gold
  function party(g) {
    var w = h('div', 'tvparty'), po = h('div', 'tvpouch', null, [HAVE.pouch ? pic('pouch', 'bag') : null]), r = h('div', 'tvrel'); (g.relics || []).slice().sort(function (x, y) { return (useMove(y) ? 1 : 0) - (useMove(x) ? 1 : 0); }).forEach(function (id) { var R = D.RELICS[id], b = h('button', 'tvr' + (useMove(id) ? ' can' : ''), null, [A('relic-' + id, '', { noph: 1 })]); b.type = 'button'; b.setAttribute('data-r', id); b.setAttribute('aria-label', R.name + ': ' + R.t); on(b, function () { tellRelic(id); }); r.appendChild(b); });
    po.appendChild(r); w.appendChild(po); var pr = potRow(); pr.querySelectorAll('.pot:not(.full)').forEach(function (n) { n.remove(); }); w.appendChild(pr); w.appendChild(tok('gold', g.gold, 'Gold', 'the pedlar takes it.')); xkeys(w, g); return w;
  }
  function tag(g) { return h('div', 'tvfloor', (g.acts > 1 ? 'Act ' + g.act + ' · ' : '') + (g.floor ? 'Floor ' + g.floor + '/' + ((g.F || 9) + 1) : ((g.F || 9) + 1) + ' floors ahead')); }
  function line() { var n = h('div', 'w7now'); n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite'); return n; }

  // "whom?" is answered right above my hand: a slip for every one who can be chosen (foe, hero, orb), with what the card will do to him. The figures on the table answer too.
  // An X card first asks how much energy goes in
  function aims(g, b, cur, tgt, PV) {
    var pk = b.pk, w = h('div', 'whoms'), add = function (key, art, txt, cls, say, fn) { var q = h('button', 'whom' + (cls || ''), null, [art, h('b', '', txt)]); q.type = 'button'; q.setAttribute('data-aim', key); q.setAttribute('aria-label', say); on(q, fn); w.appendChild(q); return q; }, c = !pk && UI.sel >= 0 ? cur.hand[UI.sel] : null;
    if (c && E.eff(c).cost === 'X' && playable(cur, c) && cur.en > 0 && cur.tn.nc == null) { var xs = h('div', 'xs', null, [h('span', '', 'Energy:')]), least = E.eff(c).req === 'x1' ? 1 : 0; for (var x = cur.en; x >= least; x--) (function (x) { var q = h('button', 'btn alt' + ((UI.xs == null ? cur.en : UI.xs) === x ? ' on' : ''), String(x)); q.type = 'button'; q.setAttribute('data-x', x); q.setAttribute('aria-pressed', String((UI.xs == null ? cur.en : UI.xs) === x)); on(q, function () { UI.xs = x === cur.en ? null : x; render(); }); xs.appendChild(q); })(x); w.appendChild(xs); }
    if (tgt) b.en.forEach(function (e, i) {
      if (e.dead || (pk && !E.okPick(i))) return; var v = PV && PV.en[i], left = v ? e.hp - v.hpLoss : e.hp, nm = D.ENEMIES[e.id].name; if (!pk && b.en.filter(function (q) { return !q.dead; }).length < 2) return;
      add('e' + i, A('enemy-' + e.id, '', { noph: 1 }), v && v.kill ? 'falls' : v && v.hpLoss ? e.hp + ' \u2192 ' + left : e.hp + ' HP', v && v.kill ? ' kill' : v && v.hpLoss ? ' hurt' : '', nm + (v && v.kill ? ' falls' : ', ' + left + ' HP after this'), function () { onEnemy(i); });
    });
    if (pk && pk.k === 'hero') g.hs.forEach(function (x, i) { if (E.okPick(i)) add('h' + i, A('hero-' + x.k, '', { noph: 1 }), pk.act === 'blk' ? x.blk + ' \u2192 ' + Math.min(20, x.blk + pk.v) : x.hp + ' HP', '', D.H[x.k].name, function () { if (!UI.busy) chDo(i); }); });
    if (pk && pk.k === 'orb') g.hs[pk.h].orbs.forEach(function (o, i) { if (E.okPick(i)) add('o' + i, pic(THING[o.k] || o.k), ({ L: 'Lightning', F: 'Frost', D: 'Dark' })[o.k], '', 'orb', function () { if (!UI.busy) chDo(i); }); });
    if (pk && /^(foe|hero|orb)$/.test(pk.k) && E.validMoves().some(function (m) { return m.t === 'ch' && m.i === -1; })) { var no = on(h('button', 'btn alt', pk.act === 'shiv' ? 'Let it go' : 'No more'), function () { chDo(-1); }); no.id = 'pk-no'; w.appendChild(no); }
    var n = w.querySelectorAll('.whom').length; if (!w.children.length) return null; if (n > 5) w.classList.add('lots'); return w;
  }
  // the text never climbs over the name: letters shrink until it fits
  function fitText(root) {
    root.querySelectorAll('.card').forEach(function (c) { var cb = c.querySelector('.cb'), ct = c.querySelector('.ct'), cx = c.querySelector('.cx'); if (!cb || !ct) return; var top = c.getBoundingClientRect().top, lim = (cx || ct).getBoundingClientRect().bottom - top - 2; for (var f = parseFloat(getComputedStyle(cb).fontSize); f > 11 && cb.getBoundingClientRect().top - top < lim; f--) { cb.style.setProperty('font-size', (f - 1) + 'px', 'important'); cb.style.setProperty('min-height', '0', 'important'); cb.querySelectorAll('.cl').forEach(function (l) { l.style.setProperty('font-size', 'inherit', 'important'); }); } });
  }
  UI.fitText = fitText;
  function battle() {
    var g = G(), b = g.b, cur = g.hs[b.pk ? b.pk.h : b.cur >= 0 ? b.cur : 0], st = h('div', 'tv'), W = wide(), my = b.ph === 'p'; hud(); st.id = 'stage'; st.setAttribute('data-board', '1'); on(st, function () { if (UI.sel !== -1 && !UI.busy) { UI.sel = -1; render(); } });   // a touch on the bare table puts a lifted card back
    st.appendChild(backdrop()); st.appendChild(party(g)); st.appendChild(tag(g)); var nwp = line(); st.appendChild(nwp);
    if (UI.sel >= 0 && my && !b.pk && !b.dw && g.hs[b.cur] && g.hs[b.cur].hand[UI.sel]) { var kwb = kwBox([g.hs[b.cur].hand[UI.sel]]); if (kwb) st.appendChild(h('div', 'kwf', null, [kwb])); }
    var tgt = my && !b.dw && (b.pk ? b.pk.k === 'foe' : (UI.sel === 's' || UI.sel >= 0) && needTarget()), PV = previewSel(g, b), FC = my && !UI.rolling ? E.previewEnd() : null, many = b.en.length > 3, fk = g.act + ':' + g.floor + ':' + g.at;
    if (!UI.fs || UI.fs.key !== fk) UI.fs = { key: fk, kind: b.kind, hp0: g.hs.reduce(function (a, x) { return a + x.hp; }, 0), mhp: g.hs.reduce(function (a, x) { return a + x.mhp; }, 0), waste: 0, turns: 1, over: 0 }; UI.fs.turns = Math.max(UI.fs.turns, b.turn || 1);
    var foes = []; b.en.forEach(function (e, i) { if (!(e.dead && (!UI.busy || e.splitDone || many))) foes.push([e, foeCell(g, b, e, i, tgt, PV, cur, FC)]); });
    var rows = h('div', 'rows'), solo = g.hs.length === 1, top = solo ? [] : foes.filter(function (q) { return D.ENEMIES[q[0].id].boss; }), nr = 0;
    var add = function (hc, list, cls) { nr++; rows.appendChild(h('div', 'row f' + list.length + (cls || ''), null, [hc, h('div', 'foes', null, list.map(function (q) { return q[1]; }).concat(list.length ? [] : [h('span', 'clear', 'Row clear')]))])); };
    if (top.length) { nr++; rows.appendChild(h('div', 'row top', null, [h('div', 'foes', null, top.map(function (q) { return q[1]; }))])); }
    g.hs.slice().sort(function (p, q) { return p.row - q.row; }).forEach(function (hh) { add(heroCell(g, b, hh, g.hs.indexOf(hh), PV, FC), foes.filter(function (q) { return top.indexOf(q) < 0 && (solo || q[0].row === hh.row); })); });
    rows.style.setProperty('--n', nr); rows.style.setProperty('--k', nr - 1); if (top.length) rows.classList.add('vs'); rows.classList.add('n' + nr); var mf = Math.max.apply(0, [1].concat([].map.call(rows.querySelectorAll('.foes'), function (n) { return n.children.length; }))); rows.style.setProperty('--f', mf); if (mf > 1) rows.classList.add('f' + Math.min(6, mf)); st.appendChild(rows);

    // my edge of the table: embers, both piles, the die, the board that ends my turn
    var tray = h('div', 'tray'), emax = Math.max(cur.en, E.maxEn(cur)), k, any = my && cur.hand.some(function (c) { return E.canPlay(cur, c) && (E.cost(cur, c) <= cur.en || E.eff(c).cost === 'X'); }), en = my ? cur.en : 0;
    var es = h('span', 'tves'); for (k = 0; k < emax; k++) es.appendChild(pic(k < en ? 'ember' : 'spent')); var en0 = on(h('button', 'energy', null, [pic('dish', 'dish'), es, num(en + '/' + emax), h('em', 'enl', 'Energy')]), function () { UI.explain([{ k: 'nrg', s: 'x', say: en + ' glowing embers: ' + en + ' energy left to pay for cards. The number in the corner of a card is its price.' }, { k: 'coal', s: 'x', say: 'Grey coal: spent. All ' + emax + ' glow again next turn.' }], 'Embers', en0); }); en0.type = 'button'; en0.setAttribute('aria-label', 'Energy ' + en + ' of ' + emax); if (emax > 4) en0.classList.add('lots'); tray.appendChild(en0);
    var pile = function (id, cards, lab, ov, txt) { var n = cards.length, s = h('span', 'pl'); for (var q = 0; q < Math.min(4, Math.ceil(n / 3)) || (q === 0 && n > 0); q++) s.appendChild(pic('back')); if (!n) s.classList.add('none'); var pb = on(h('button', 'w485pile ' + ov, null, [s, num(n), h('em', 'enl', txt)]), function () { if (Date.now() < (UI.dealT || 0) || !my || UI.busy) return; UI.ov = ov; render(); }); pb.id = id; pb.type = 'button'; pb.setAttribute('aria-label', lab + ': ' + n + ' cards'); return pb; };
    tray.appendChild(pile('drawpile', cur.draw, 'Draw pile', 'draw', 'Draw'));
    var right = h('div', 'tray r'), endc = h('div', 'endc'), small = h('div', 'small'), extra = function (id, k, n, name, say, fn, sel) { var t = on(h('button', 'tvt k-' + k + (sel ? ' sel' : ''), null, [pic(THING[k]), num(n), h('em', 'enl', name)]), fn); t.id = id; t.type = 'button'; t.title = name; t.setAttribute('aria-label', say); small.appendChild(t); };
    if (my && cur.mir > 0) extra('mir', 'mir', cur.mir, 'Miracle', 'Spend 1 of ' + cur.mir + ' Miracle: +1 energy', function () { if (UI.busy) return; E.performMove({ t: 'mir' }); render(); });
    if (my && cur.shiv > 0) extra('shiv', 'shiv', cur.shiv, 'Shiv', cur.shiv + ' Shivs: throw one', function () { if (UI.busy || b.pk) return; var al = b.en.filter(function (e) { return !e.dead; }); if (al.length === 1) return throwShiv(b.en.indexOf(al[0])); UI.sel = UI.sel === 's' ? -1 : 's'; render(); }, UI.sel === 's');
    if (my && cur.claws > 0) extra('claws', 'claws', cur.claws, 'Red cubes', cur.claws + ' red cubes this fight', function () { UI.explain([{ k: 'claws', s: 'x', say: cur.claws + ' red cubes: you get one each time you play a claw, and each claw hits for that many. They go when the fight ends.' }], 'Red cubes'); });
    if (my && cur.cub > 0) extra('cube', 'cube', cur.cub, 'Spring', 'Spend a cube: 1 energy', function () { if (UI.busy || b.pk) return; E.performMove({ t: 'cube' }); render(); });
    right.appendChild(pile('discpile', cur.disc, 'Discard pile', 'disc', 'Discard'));
    if (b.die) { var db = on(h('button', 'foedie', null, [dieEl(b.die), h('em', 'enl', 'Die')]), function () { UI.explain([{ k: 'unk', s: 'x', say: 'One die for everybody, rolled once each round. It shows ' + b.die + '. It picks the moves of some foes and wakes die relics.' }], 'The die', db); }); db.id = 'foedie'; db.type = 'button'; db.setAttribute('aria-label', 'The die: ' + b.die); endc.appendChild(db); }
    if (my && !UI.rolling) { var eb = on(h('button', 'btn w485end' + (any ? '' : ' pulse'), 'End turn'), endTurn); if (b.pk || b.dw) eb.disabled = true; eb.id = 'end'; eb.type = 'button'; try { if (window.GXT && GXT.active() && !UI.tutFree() && !(GXT.current() || {}).endOk) eb.disabled = true; } catch (e) { } endc.appendChild(eb); }
    else endc.appendChild(h('div', 'w485end w485wait', UI.rolling ? 'Wait' : 'Enemy turn'));
    right.appendChild(endc); if (small.children.length) { if (W) st.appendChild(small); else { tray.insertBefore(small, tray.children[1]); tray.classList.add('x' + small.children.length); } } st.appendChild(tray); st.appendChild(right);

    // the hand: a fan; more cards lie closer together, the lifted one is always whole
    var hand = h('div', 'hand fan'), hc = my && !UI.rolling ? places(cur.hand, g.floor + ':' + b.turn + ':' + b.cur) : [], n = hc.length, vw = document.documentElement.clientWidth, cw = W ? Math.min(236, vw * .125, innerHeight * .205) : Math.min(118, (vw - 8) / 5), room = W ? vw - (vw > 1700 && innerHeight > 880 ? 820 : 590) : vw - 8, two = !W && n > 6, per = two ? Math.ceil(n / 2) : n, cw = W && n > 5 ? Math.min(cw, Math.max(160, room / (n * .95))) : cw, step = n > 1 ? Math.min(cw * (W ? .95 : 1), (room - cw) / (per - 1)) : cw; if (two) hand.classList.add('two');   // phone: seven and more cards lie in two rows, the names of the back row stay readable
    hand.style.setProperty('--cw', Math.floor(cw - (W ? 0 : 2)) + 'px'); hand.style.setProperty('--st', step + 'px');
    hc.forEach(function (c, slot) {   // a played card leaves its place empty, the others lie still (places() in ui.js)
      var i = cur.hand.indexOf(c); if (i < 0) return;
      var ok = E.canPlay(cur, c) && (E.cost(cur, c) <= cur.en || E.eff(c).cost === 'X'), co = { h: cur, str: E.eff(c).type === 'A' ? (cur.st.str || 0) : 0 }, el = cardEl(c, co), back = two && slot < n - per, t = two ? (back ? slot - (n - per - 1) / 2 : slot - (n - per) - (per - 1) / 2) : slot - (n - 1) / 2; if (back) el.classList.add('bk'); el.classList.add(ok ? 'ok' : 'no'); if (UI.sel === i) el.classList.add('sel');
      el.style.setProperty('--x', t * step + 'px'); el.style.setProperty('--r', t * (W ? 2.1 : .7) * Math.min(1, 5 / n) + 'deg'); el.style.setProperty('--y', t * t * (W ? 3.4 : two ? 0 : .8) * Math.min(1, 25 / n / n) + 'px'); el.style.zIndex = UI.sel === i ? 40 : slot + 1;
      if (UI.sel === i) { var full = W ? cw * 1.16 : 166, lim = vw / 2 - full / 2 - 6; el.style.setProperty('--x', Math.max(-lim, Math.min(lim, t * step)) + 'px'); el.style.setProperty('--cw', full + 'px'); }
      el.setAttribute('data-c', i); holdPeek(el, c, co); if (ok) dragPlay(el, i); on(el, function () { if (UI.peeked && Date.now() - UI.peeked < 700) return; onCard(i); }); hand.appendChild(el);
    });
    if (UI.sel >= 0) hand.classList.add('hassel'); st.appendChild(hand);
    var am = my && !b.dw && !UI.rolling ? aims(g, b, cur, tgt, PV) : null; if (am) { if (W) st.appendChild(am); else st.appendChild(h('div', 'whomw', null, [nwp, am])); st.classList.add('aiming'); if (UI.sel >= 0 && am.querySelector('.whom,.xs')) { var sc = hand.querySelector('.card.sel'), mid = sc ? parseFloat(sc.style.getPropertyValue('--x')) : 0; am.style.setProperty('--ax', mid + 'px'); if (!W && Math.abs(mid) > 60) am.classList.add(mid < 0 ? 'l' : 'r'); } }
    if (my && !UI.rolling) { var po = b.dw ? dieWin(g) : b.pk ? pickWin(g) : null; if (po) st.appendChild(onTable(po)); }
    app.appendChild(st); if (!W) hand.querySelectorAll('.cl,.ct').forEach(function (n) { if (/[^\s]{9}/.test(n.textContent)) n.classList.add('tight'); }); fitText(hand); var dk = b.turn + ':' + b.cur; if (my && !UI.rolling && UI.drawKey !== dk && !b.pk && !b.dw) { UI.drawKey = dk; dealIn(hand); }
  }

  // ---- the tower, drawn with charcoal on a hide; small stones lie where the rooms are
  function rng(s) { return function () { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }
  function coal(c, r, p, w, a, k) {   // a charcoal stroke: crumbs along the way, thicker where the hand pressed. c = { d: pixels, w, h }; a crumb is a pixel
    for (var i = 1; i < p.length; i++) { var x = p[i - 1][0] * k, y = p[i - 1][1] * k, dx = p[i][0] * k - x, dy = p[i][1] * k - y, l = Math.hypot(dx, dy), n = Math.ceil(l * 2.6), wob = r() * 9, W = w * k; for (var q = 0; q < n; q++) { var t = q / n, m = t * l / k / 21 + wob, o = (r() + r() - 1) * W * (.72 + .28 * Math.sin(m)) + Math.sin(m * .8) * W * .35, X = x + dx * t - dy / l * o | 0, Y = y + dy * t + dx / l * o | 0; if (X < 0 || Y < 0 || X >= c.w || Y >= c.h) continue; var z = (Y * c.w + X) * 4 + 3; var v = 255 * a * (.45 + .55 * r()); if (v > c.d[z]) c.d[z] = v; if (k > 1 && v > c.d[z + 4]) c.d[z + 4] = v; } }
  }
  function drawTower(cv, w, hh, g, pos) {
    var k = Math.min(2, window.devicePixelRatio || 1), ct = cv.getContext('2d'), r = rng(Math.abs(g.seed | 0) % 99991 + 7), F = g.F || 9; cv.width = w * k; cv.height = hh * k; var im = ct.createImageData(cv.width, cv.height), c = { d: im.data, w: cv.width, h: cv.height }; new Uint32Array(im.data.buffer).fill(0x000d1522);   // all charcoal, nothing visible yet
    var L = w * .035, R = w * .965, T = hh * .045, B = hh * .985, m = Math.max(8, w * .012), bw = (R - L) / 9, pts = [[L, B], [L + m * .6, T + m * 3]];   // the walls, the battlements, a gate
    for (var i = 0; i < 9; i++) { var up = i % 2 ? m * 2.2 : 0; pts.push([L + bw * i + (i ? 0 : 0), T + up], [L + bw * (i + 1), T + up]); } pts.push([R - m * .6, T + m * 3], [R, B]); coal(c, r, pts, w > 600 ? 3.6 : 2.4, .75, k);
    var u0 = w > 600 ? 1 : .62, S = function (p, sw, al) { coal(c, r, p, sw * (w > 600 ? 1 : .7), al, k); }, arch = function (x, y, a, b) { var P = [[x - a, y], [x - a, y - b * .55]]; for (var q = 1; q < 6; q++) P.push([x - a * Math.cos(q * .5236), y - b * .55 - b * .45 * Math.sin(q * .5236)]); P.push([x + a, y - b * .55], [x + a, y]); return P; };
    for (i = 1; i < F + 1; i++) { var fy = B - (B - T - m * 3) * i / (F + 1.4), sd = i % 2 ? L : R, sg = i % 2 ? 1 : -1; S([[L + 2, fy], [L + m * 2.6, fy + 2]], 1.6, .4); S([[R - 2, fy], [R - m * 2.6, fy + 2]], 1.6, .4);   // a ledge for every floor, loopholes and bricks by turns
      S(arch(sd + sg * m * 1.7, fy + m * 3, m * .55, m * 2), 1.8, .5); for (var z = 0; z < 3; z++) { var bx = i % 2 ? R - m * (1 + z % 2) - m * 1.3 : L + m * (.5 + z % 2), by = fy + m * (1.1 + z * .9); S([[bx, by], [bx + m * 1.3, by], [bx + m * 1.3, by + m * .7]], 1, .32); } }
    S(arch(w / 2, B, m * 5.2, m * 5.4), 3, .5); S(arch(w / 2, B, m * 4.2, m * 4.4), 1.4, .35);   // the gate
    [[L + bw * .5, 1], [R - bw * .5, -1]].forEach(function (f) { S([[f[0], T], [f[0], T - m * 3.2]], 2, .6); S([[f[0], T - m * 3.2], [f[0] + f[1] * m * 3, T - m * 2.5], [f[0], T - m * 1.7]], 2, .6); });
    g.map.forEach(function (n) { n.nx.forEach(function (q) { var a = pos(n), b = pos(g.map[q]), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), u = a.s * .44, v = b.s * .44; if (l < u + v) return; var P = [a.x + dx / l * u, a.y + dy / l * u], Z = [b.x - dx / l * v, b.y - dy / l * v], walked = n.vis && g.map[q].vis, open = n.id === g.at; S([P, Z], walked ? 5.6 : open ? 4.2 : 2.6, walked ? 1 : open ? 1 : .8); }); });
    ct.putImageData(im, 0, 0);
  }
  // between fights the heroes may change rows: top row first, a tap moves a hero one row down (the bottom one goes up)
  function rowSwitch(m, g, tools) {
    var b = h('button', 'btn alt tvrowb', 'Rows'); b.id = 'rows'; on(b, function () { UI.rowsOpen = 1; render(); }); tools.appendChild(b); if (!UI.rowsOpen) return;
    var ov = h('div', 'ov'), L = g.hs.filter(function (x) { return !x.dead; }).sort(function (p, q) { return p.row - q.row; }); ov.appendChild(h('h2', '', 'Rows, top to bottom')); ov.appendChild(h('div', 'sub', 'Tap a hero to move one row down.'));
    L.forEach(function (x, i) { var t = h('button', 'btn alt', (i + 1) + '. ' + D.H[x.k].name.split(' ')[0]); on(t, function () { var y = i + 1 < L.length ? L[i + 1] : L[i - 1]; E.performMove({ t: 'rows', h: g.hs.indexOf(x), j: g.hs.indexOf(y) }); E.save(); render(); }); ov.appendChild(t); });
    var d = h('button', 'btn', 'Done'); on(d, function () { UI.rowsOpen = 0; render(); }); ov.appendChild(d); m.appendChild(ov);
  }
  // catch up: at the start of act 2 or later a new hero may join
  function joinBar(tools, g) {
    var bar = h('div', 'seg tvjoin'); bar.id = 'join'; bar.appendChild(h('b', '', 'Add a hero? A partner with their own cards; foes grow too.'));
    heroList(g.xt).forEach(function (k) { if (g.hs.some(function (x) { return x.k === k; })) return; var b = on(h('button', 'on', D.H[k].name.split(' ')[0]), function () { E.performMove({ t: 'join', k: k }); render(); }); b.setAttribute('data-join', k); bar.appendChild(b); }); tools.appendChild(bar);
  }
  function mapScr() {
    var g = G(), m = h('div', 'tv'), W = wide(), rc = E.reachable(), F = g.F || 9; hud(); m.id = 'map'; m.setAttribute('data-board', '1'); m.appendChild(backdrop()); m.appendChild(party(g)); m.appendChild(tag(g)); m.appendChild(line()); var hide = h('div', 'hide', null, [pic(W ? 'leatherw' : 'leathert', 'skin')]), inn = h('div', 'in'), cv, ck; hide.appendChild(inn); m.appendChild(hide); app.appendChild(m);
    if (!W && E.canJoin()) m.classList.add('joins', 'ph'); var w = inn.clientWidth, hh = inn.clientHeight, S = W ? Math.min(70, hh / (F + 1) * .92) : Math.min(46, hh / (F + 1) * .98), foot = W ? .9 : .75;
    var pos = function (n) { return { x: w * (.12 + .76 * n.c / 3), y: hh - (n.f - 1 + foot) * (hh - S * .9) / (F + 1 + foot - .35), s: S * (n.t === 'b' ? 1.35 : 1) }; };
    var M3 = UI.L3 && UI.L3.map(hide, inn), p0 = pos, ink = pos; if (M3) { pos = function (n) { return M3.at(p0(n)); }; ink = function (n) { return M3.ink(p0(n)); }; }   // ?look=3d
    ck = [g.seed, g.act, g.at, w, hh, M3 ? 3 : 0].join(); if (!TV.map || TV.map.ck !== ck) { cv = document.createElement('canvas'); drawTower(cv, w, hh, g, ink); TV.map = { ck: ck, cv: cv }; } inn.appendChild(TV.map.cv); inn.style.setProperty('--s', S + 'px');
    var put = function (e, p) { e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; return e; };
    g.map.forEach(function (n) {
      var p = pos(n), ok = rc.indexOf(n.id) >= 0, hid = n.hid && !n.vis, b = put(h('button', 'node t-' + (hid ? 'v' : n.t) + (ok ? ' glow' : '') + (n.vis ? ' vis' : '') + (g.at === n.id ? ' here' : ''), null, [ok ? h('i', 'tvring') : null, pic('st-' + (hid ? 'v' : n.t)), hid ? h('b', 'tvhid', '?') : nodeIc(n.t)]), p); b.setAttribute('aria-label', (hid ? 'Face down token' : NODEL[n.t]) + ', floor ' + n.f); if (n.burn) { b.classList.add('burn'); b.appendChild(h('span', 'w4ntag hot key', 'Green key')); }
      if (ok) { if (n.c > 2.2 || rc.some(function (q) { var d = g.map[q].c - n.c; return d > 0 && d < 1.6; })) b.classList.add('lft'); b.appendChild(h('span', 'w485nl', hid ? 'Face down' : NODEL[n.t])); if (!hid && NODEHINT[n.t]) b.appendChild(h('span', 'w4ntag', NODEHINT[n.t]()));
        on(b, function () { var go = function () { E.performMove({ t: 'go', n: n.id }); UI.sel = -1; render(); if (G().scr === 'battle') beginBattleUI(); }, enter = function () { if (n.t === 'b' && UI.camp && UI.bossLine && !(window.GXT && GXT.active())) UI.bossLine('pre').then(go); else go(); };
          if (UI.walk) return; if (!moOk()) return enter(); UI.walk = 1; b.classList.add('goal'); m.querySelectorAll('.pawn').forEach(function (q) { put(q, p); }); note('Walking to: ' + (hid ? 'a face down token' : NODEL[n.t]) + '.', 1000); setTimeout(function () { UI.walk = 0; enter(); }, 1000); });
      } else b.disabled = true; inn.appendChild(b);
    });
    var at = g.at >= 0 && g.map[g.at] ? pos(g.map[g.at]) : { x: w / 2, y: hh * .99 }, nh = g.hs.length; g.hs.forEach(function (x, i) { var pw = put(h('div', 'pawn', null, [A('hero-' + x.k, '', { noph: 1 })]), at); pw.style.setProperty('--i', nh === 1 ? -.8 : i - (nh - 1) / 2 + (i >= nh / 2 ? .35 : -.35)); pw.setAttribute('aria-hidden', 'true'); inn.appendChild(pw); });
    m.appendChild(h('div', 'tvleg', null, 'mersvt'.split('').map(function (k) { return h('span', 't-' + k, null, [h('i', '', null, [pic('st-' + k), nodeIc(k)]), h('b', '', NODEL[k])]); })));
    var tools = h('div', 'tvtools'); inn.appendChild(tools); if (g.hs.length > 1) rowSwitch(m, g, tools);
    var beat = g.act > 1 && g.at < 0 && UI.fs && UI.fs.kind === 'b' && !UI.camp;
    if (E.canJoin() && !beat) { joinBar(tools, g); if (!W) m.appendChild(tools); }
    if (g.mods && g.mods.length) { var md = h('button', 'btn alt tvmodb', 'Climb rules'); md.id = 'mods'; on(md, function () { UI.explain(g.mods.map(function (id) { var q = E.MODS.filter(function (x) { return x.id === id; })[0]; return { k: 'str', s: 'intent-debuff', say: q.name + ': ' + q.t }; })); }); tools.appendChild(md); }
    if (beat) {
      var ov = h('div', 'ov beat'), over = function () { UI.fs.kind = ''; }; ov.setAttribute('role', 'dialog'); ov.appendChild(h('h2', '', 'You beat the climb!')); ov.appendChild(h('div', 'sub', 'The boss is down. Act ' + g.act + ' waits above, if you want more. Your climb is saved.'));
      var on1 = h('button', 'btn', 'Go on to Act ' + g.act), stop = h('button', 'btn alt', 'Stop here'); on1.id = 'beat-go'; stop.id = 'beat-stop';
      on(on1, function () { over(); render(); }); on(stop, function () { over(); E.save(); UI.mode = 'title'; UI.sub = ''; render(); }); ov.appendChild(on1); ov.appendChild(stop); m.appendChild(ov);
    }
    if (!W) m.classList.add('ph'); m.appendChild(h('div', 'tvhs', null, g.hs.map(function (x, i) { var s = slab(D.H[x.k].name.split(' ')[0], x, 1); return s; })));
    var QI = (window.EC_STORY || {}).quick; if (QI && UI.hints && !UI.camp && g.at < 0 && !(window.GXT && GXT.active()) && UI.qIntro !== g.seed && UI.say) { UI.qIntro = g.seed; setTimeout(function () { UI.say(QI.intro[Math.abs(g.seed | 0) % QI.intro.length], 4200); }, 200); }
  }
  var rs = 0; addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { var g = G(); if (g && UI.mode === 'game' && !UI.busy && !UI.dragging) render(); }, 120); });
